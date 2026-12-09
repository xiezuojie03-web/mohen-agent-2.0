// STC-06 本地备份：Owner 2026-12-09 裁决「原件暂留本地、不购买云端存储」后的唯一备份方案。
//
// 做什么：
//   1) 对生产库做**只读** pg_dump（仅自管 Schema + 迁移账本），存为快照；
//   2) 把本机私有原件目录整体复制进同一快照（原件是唯一副本，必须与库一起备）；
//   3) 生成 manifest.json：dump 与每个原件文件的 sha256/字节数，并核对库内登记覆盖率；
//   4) 按保留份数清理旧快照。
// 不做什么：不写生产、不改 RLS/GRANT/Storage、不上传云端、不删原件。
//
// 用法：
//   node scripts/local-backup.mjs [--out <目录>] [--keep <份数>] [--originals <目录>]
// 建议：把 --out 指向另一块磁盘或移动硬盘；只落在同一块盘上不能防盘损。
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BIN = process.env.MOHEN_PSQL_PATH ? path.dirname(process.env.MOHEN_PSQL_PATH) : "D:\\MoHen\\tools\\PostgreSQL\\18\\bin";
const PG_DUMP = path.join(BIN, "pg_dump.exe");
const PSQL = path.join(BIN, "psql.exe");
const SCHEMAS = ["control", "evidence", "identity", "mab_backup", "meaning", "personal",
  "public", "publication", "read_model", "source", "studio", "world"];
const LEDGER_SCHEMA = "supabase_migrations";

const ARGS = process.argv.slice(2);
const arg = (name, fallback = null) => {
  const i = ARGS.indexOf(`--${name}`);
  return i >= 0 ? ARGS[i + 1] : fallback;
};
const OUT_ROOT = path.resolve(arg("out", path.join(ROOT, ".mohen", "backup", "snapshots")));
const KEEP = Number(arg("keep", "7"));
// 原件来源可有多处：工位私有原件目录 + 从云端桶只读缓存下来的对象目录。
// 同一 key 只取第一份（按来源顺序），避免重复计入。
const ORIGINALS_DIRS = [
  path.resolve(arg("originals", process.env.MOHEN_ORIGINALS_DIR ?? "D:\\MoHen\\data\\private_originals")),
  path.resolve(arg("cache", path.join(ROOT, ".mohen", "backup", "storage"))),
];
const STAMP = new Date().toISOString().replace(/[-:.Z]/g, "").slice(0, 14);
const SNAP = path.join(OUT_ROOT, STAMP);

const sha256 = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
function spawn(bin, args, env) {
  const r = spawnSync(bin, args, { encoding: "buffer", env: { ...process.env, ...env } });
  if (r.status !== 0) throw new Error(`${path.basename(bin)}_FAILED(${r.status}): ${(r.stderr ?? Buffer.alloc(0)).toString("utf8").slice(0, 2000)}`);
  return (r.stdout ?? Buffer.alloc(0)).toString("utf8");
}

const prodUrl = (process.env.MOHEN_PROD_DB_URL ?? fs.readFileSync(path.join(ROOT, ".secrets", "supabase-db-url.txt"), "utf8")).trim();
if (!prodUrl) throw new Error("PROD_DATABASE_URL_REQUIRED");
const dumpUrl = /[?&]sslmode=/.test(prodUrl) ? prodUrl : prodUrl + (prodUrl.includes("?") ? "&" : "?") + "sslmode=verify-full";
const caPath = process.env.MOHEN_PROD_CA ?? path.join(ROOT, ".secrets", "supabase-ca", "prod-ca-2021.crt");

fs.mkdirSync(SNAP, { recursive: true });
const manifest = {
  schema: "mohen.local-backup-manifest.v1",
  created_at: new Date().toISOString(),
  policy: "Owner 2026-12-09 裁决：原件保留本地，不购买云端存储；本快照是本机备份方案",
  snapshot: STAMP,
  database: null,
  originals: null,
  coverage: null,
  warnings: [],
};

// 1) 只读导出
const dumpFile = path.join(SNAP, "database.dump");
const schemaArgs = [...SCHEMAS, LEDGER_SCHEMA].flatMap(s => ["--schema=" + s]);
spawn(PG_DUMP, ["--dbname=" + dumpUrl, "--format=custom", "--compress=6", "--no-owner",
  "--no-privileges", "--no-acl", ...schemaArgs, "--file=" + dumpFile], { PGSSLROOTCERT: caPath });
const dumpBytes = fs.readFileSync(dumpFile);
manifest.database = { format: "pg_dump custom", schemas: SCHEMAS.length + 1, bytes: dumpBytes.length, sha256: sha256(dumpBytes) };

// 2) 原件目录整体复制（多来源按 key 去重）
const originalsDir = path.join(SNAP, "originals");
function collect(dir, rel = "", acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, e.name);
    const key = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) collect(abs, key, acc);
    else if (e.isFile()) acc.push({ abs, key });
  }
  return acc;
}
const byKey = new Map();
const sourcesUsed = [];
for (const dir of ORIGINALS_DIRS) {
  if (!fs.existsSync(dir)) continue;
  let added = 0;
  for (const entry of collect(dir)) {
    if (byKey.has(entry.key)) continue;
    byKey.set(entry.key, { ...entry, source: dir });
    added++;
  }
  sourcesUsed.push({ dir: dir.replaceAll("\\", "/"), added, present: true });
}
const files = [...byKey.values()];
let copied = 0, copiedBytes = 0;
const perFile = [];
for (const f of files) {
  const bytes = fs.readFileSync(f.abs);
  const dest = path.join(originalsDir, ...f.key.split("/"));
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, bytes);
  const record = { key: f.key, bytes: bytes.length, sha256: sha256(bytes) };
  perFile.push(record);
  if (fs.readFileSync(dest).equals(bytes)) { copied++; copiedBytes += bytes.length; }
  else manifest.warnings.push(`COPY_VERIFY_FAILED ${f.key}`);
}
manifest.originals = { sources: sourcesUsed, files: copied, bytes: copiedBytes, sha256: perFile };

// 3) 库内登记覆盖率（只读查询）
function query(sql) {
  const out = spawn(PSQL, ["--dbname=" + dumpUrl, "-t", "-A", "-F", "|", "-c", sql], { PGSSLROOTCERT: caPath });
  return out.split(/\r?\n/).filter(Boolean).map(line => line.split("|").map(c => c.replace(/\r$/, "")));
}
const rows = query("select storage_key||'|'||byte_size||'|'||sha256 from studio.private_originals where state='STORED_VERIFIED'");
const localByKey = new Map(perFile.map(f => [f.key, f]));
const present = [], absent = [], mismatch = [];
for (const r of rows) {
  const [key, size, sha] = r;
  const f = localByKey.get(key);
  if (!f) absent.push(key);
  else if (f.sha256 === sha && f.bytes === Number(size)) present.push(key);
  else mismatch.push(key);
}
manifest.coverage = {
  registered_stored_verified: rows.length,
  covered_byte_identical: present.length,
  absent_locally: absent.length,
  mismatch: mismatch.length,
  absent_sample: absent.slice(0, 5),
  note: "absent_locally 表示库内登记为已存储、但本机原件目录里没有该文件；这类原件字节当前不可恢复。",
};
if (absent.length) manifest.warnings.push(`ORIGINALS_ABSENT_LOCALLY=${absent.length}`);

fs.writeFileSync(path.join(SNAP, "manifest.json"), JSON.stringify(manifest, null, 2));

// 4) 清理旧快照
const snapshots = fs.readdirSync(OUT_ROOT).filter(n => /^\d{14}$/.test(n)).sort();
const removed = [];
while (snapshots.length > KEEP) {
  const old = snapshots.shift();
  fs.rmSync(path.join(OUT_ROOT, old), { recursive: true, force: true });
  removed.push(old);
}

console.log(JSON.stringify({
  status: manifest.warnings.length ? "LOCAL_BACKUP_OK_WITH_WARNINGS" : "LOCAL_BACKUP_OK",
  snapshot: SNAP.replaceAll("\\", "/"),
  database: manifest.database,
  originals: { files: manifest.originals.files, bytes: manifest.originals.bytes },
  coverage: manifest.coverage,
  pruned: removed,
  warnings: manifest.warnings,
}, null, 2));
