/**
 * PER-022 / PD-02 导出 ZIP 容器（无外部依赖，存储法 method 0）。
 *
 * 依据：B3 §11.7.13（导出包采用 ZIP 容器，按数据类型使用 Markdown/JSON/CSV 及合法原始格式）。
 * 约束：只写标准本地文件头/中央目录/EOCD；文件名 UTF-8（通用标志位 0x0800）；
 * 不引入压缩依赖（压缩不是数据权利必需项），以确定性 CRC-32 与时间戳保证可复验。
 */

const LOCAL_SIG = 0x04034b50;
const CENTRAL_SIG = 0x02014b50;
const EOCD_SIG = 0x06054b50;
const FLAG_UTF8 = 0x0800;
const MAX_U32 = 0xffffffff;
const MAX_U16 = 0xffff;

let crcTable = null;
function getCrcTable() {
  if (crcTable) return crcTable;
  crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    crcTable[n] = c >>> 0;
  }
  return crcTable;
}

/** 标准 CRC-32（IEEE 802.3，多项式 0xEDB88320）。 */
export function crc32(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input);
  const table = getCrcTable();
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function dosDateTime(date) {
  const d = date instanceof Date && !Number.isNaN(date.getTime()) ? date : new Date(0);
  const year = Math.max(1980, Math.min(2107, d.getUTCFullYear()));
  const dosDate = ((year - 1980) << 9) | ((d.getUTCMonth() + 1) << 5) | d.getUTCDate();
  const dosTime = (d.getUTCHours() << 11) | (d.getUTCMinutes() << 5) | Math.floor(d.getUTCSeconds() / 2);
  return { dosDate: dosDate & 0xffff, dosTime: dosTime & 0xffff };
}

function assertEntryPath(name) {
  if (typeof name !== 'string' || name.length === 0) throw new Error('EXPORT_PATH_INVALID');
  if (name.startsWith('/') || name.includes('\\') || name.endsWith('/')) throw new Error('EXPORT_PATH_INVALID');
  const parts = name.split('/');
  if (parts.some((part) => part.length === 0 || part === '.' || part === '..')) throw new Error('EXPORT_PATH_INVALID');
  if (/[\u0000-\u001f]/.test(name)) throw new Error('EXPORT_PATH_INVALID');
}

/**
 * 生成存储法 ZIP。
 * @param {Array<{path: string, data: Buffer|Uint8Array|string}>} entries
 * @param {{mtime?: Date}} [options]
 * @returns {Buffer}
 */
export function buildZip(entries, options = {}) {
  if (!Array.isArray(entries) || entries.length === 0) throw new Error('EXPORT_EMPTY_PACKAGE');
  if (entries.length > MAX_U16) throw new Error('EXPORT_PACKAGE_TOO_LARGE');
  const { dosDate, dosTime } = dosDateTime(options.mtime ?? new Date());
  const seen = new Set();
  const files = entries.map((entry) => {
    assertEntryPath(entry.path);
    if (seen.has(entry.path)) throw new Error('EXPORT_PATH_DUPLICATE');
    seen.add(entry.path);
    const data = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(entry.data ?? '');
    if (data.length > MAX_U32) throw new Error('EXPORT_PACKAGE_TOO_LARGE');
    const name = Buffer.from(entry.path, 'utf8');
    if (name.length > MAX_U16) throw new Error('EXPORT_PATH_INVALID');
    return { name, data, crc: crc32(data), offset: 0 };
  });

  let localSize = 0;
  for (const file of files) localSize += 30 + file.name.length + file.data.length;
  let centralSize = 0;
  for (const file of files) centralSize += 46 + file.name.length;
  const totalSize = localSize + centralSize + 22;
  if (totalSize > MAX_U32) throw new Error('EXPORT_PACKAGE_TOO_LARGE');

  const out = Buffer.alloc(totalSize);
  let offset = 0;
  for (const file of files) {
    file.offset = offset;
    out.writeUInt32LE(LOCAL_SIG, offset); offset += 4;
    out.writeUInt16LE(20, offset); offset += 2;
    out.writeUInt16LE(FLAG_UTF8, offset); offset += 2;
    out.writeUInt16LE(0, offset); offset += 2;
    out.writeUInt16LE(dosTime, offset); offset += 2;
    out.writeUInt16LE(dosDate, offset); offset += 2;
    out.writeUInt32LE(file.crc, offset); offset += 4;
    out.writeUInt32LE(file.data.length, offset); offset += 4;
    out.writeUInt32LE(file.data.length, offset); offset += 4;
    out.writeUInt16LE(file.name.length, offset); offset += 2;
    out.writeUInt16LE(0, offset); offset += 2;
    file.name.copy(out, offset); offset += file.name.length;
    file.data.copy(out, offset); offset += file.data.length;
  }

  const centralOffset = offset;
  for (const file of files) {
    out.writeUInt32LE(CENTRAL_SIG, offset); offset += 4;
    out.writeUInt16LE(20, offset); offset += 2;
    out.writeUInt16LE(20, offset); offset += 2;
    out.writeUInt16LE(FLAG_UTF8, offset); offset += 2;
    out.writeUInt16LE(0, offset); offset += 2;
    out.writeUInt16LE(dosTime, offset); offset += 2;
    out.writeUInt16LE(dosDate, offset); offset += 2;
    out.writeUInt32LE(file.crc, offset); offset += 4;
    out.writeUInt32LE(file.data.length, offset); offset += 4;
    out.writeUInt32LE(file.data.length, offset); offset += 4;
    out.writeUInt16LE(file.name.length, offset); offset += 2;
    out.writeUInt16LE(0, offset); offset += 2;
    out.writeUInt16LE(0, offset); offset += 2;
    out.writeUInt16LE(0, offset); offset += 2;
    out.writeUInt16LE(0, offset); offset += 2;
    out.writeUInt32LE(0, offset); offset += 4;
    out.writeUInt32LE(file.offset, offset); offset += 4;
    file.name.copy(out, offset); offset += file.name.length;
  }
  const centralEnd = offset;

  out.writeUInt32LE(EOCD_SIG, offset); offset += 4;
  out.writeUInt16LE(0, offset); offset += 2;
  out.writeUInt16LE(0, offset); offset += 2;
  out.writeUInt16LE(files.length, offset); offset += 2;
  out.writeUInt16LE(files.length, offset); offset += 2;
  out.writeUInt32LE(centralEnd - centralOffset, offset); offset += 4;
  out.writeUInt32LE(centralOffset, offset); offset += 4;
  out.writeUInt16LE(0, offset);
  return out;
}
