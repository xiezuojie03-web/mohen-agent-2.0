// C02 影像PDF：从发布方单页 PDF 中按 /Length 原样取出 DCTDecode 影像流。
// 字节直通，不重新编码、不改变像素；取出结果就是发布方影像字节。
// 这里只做抽取与拒绝判定，不碰数据库、存储或网络，便于独立测试。
const DCT_FILTER = /\/Filter\s*\/DCTDecode/g;
const DIRECT_LENGTH = /\/Length\s+(\d+)(?!\s+0\s+R)/;
// 单页 PDF 的合理候选上限；超过即视为整册容器（见下方拒绝分支）。
export const MAX_PAGE_CANDIDATES = 16;

export function extractDctJpeg(buf) {
  const latin = Buffer.from(buf).toString("latin1");
  const found = [];
  DCT_FILTER.lastIndex = 0;
  let match = DCT_FILTER.exec(latin);
  while (match) {
    const at = match.index;
    // 字典范围：向前找最近的 "N 0 obj"，向后找字典结束的 ">>stream"。
    const objStart = latin.lastIndexOf(" obj", at) >= 0 ? latin.lastIndexOf(" obj", at) : 0;
    const streamAt = latin.indexOf("stream", at);
    // `/Length` 可能出现在 `/Filter` 之后，必须在整段字典里找。
    const lengthMatch = streamAt > 0 ? DIRECT_LENGTH.exec(latin.slice(objStart, streamAt)) : null;
    if (lengthMatch) {
      let dataStart = streamAt + 6;
      if (latin[dataStart] === "\r" && latin[dataStart + 1] === "\n") dataStart += 2;
      else if (latin[dataStart] === "\n") dataStart += 1;
      const length = Number(lengthMatch[1]);
      const data = buf.subarray(dataStart, dataStart + length);
      // 必须同时满足：声明长度可取到、JPEG 头 FFD8FF、结尾 EOI FFD9。
      // 少一条就说明取出的字节不保证是发布方影像本身（可能夹带结构文本），按失败处理。
      if (data.length === length && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff &&
          data[length - 2] === 0xff && data[length - 1] === 0xd9) {
        found.push({ offset: dataStart, bytes: data });
      }
    }
    match = DCT_FILTER.exec(latin);
  }
  if (found.length === 0) throw new Error("SHL_PAGE_NO_DCT_IMAGE");
  // 整册多页 PDF 里会有成百上千个 DCT 影像；此时"取最大者"无法证明它属于哪一页，
  // 会把印页号与 PDF 物理页混为一谈。超过单页容器的合理候选数就拒绝，要求调用方
  // 先按页拆分成单页 PDF（发布方 pdf/stream 即按页返回）。
  if (found.length > MAX_PAGE_CANDIDATES) {
    throw new Error(`SHL_PAGE_MULTI_PAGE_CONTAINER:${found.length}`);
  }
  // 单页 PDF 允许多个候选（缩略图/掩膜等），取最大者并显式报告候选数。
  found.sort((a, b) => b.bytes.length - a.bytes.length);
  return { jpeg: found[0].bytes, candidates: found.length, offset: found[0].offset };
}
