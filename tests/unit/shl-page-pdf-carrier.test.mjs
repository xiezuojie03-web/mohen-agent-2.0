import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { extractDctJpeg } from "../../tools/lib/shl-page-pdf.mjs";

// C02 影像PDF 的最小载体合同：按 /Length 原样取出 DCTDecode 影像流，
// 不重新编码；任何无法证明"取出的字节就是发布方影像字节"的情况必须拒绝。
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0xff, 0xd9]);

function pdfWithObjects(objects, { eol = "\n" } = {}) {
  const parts = [Buffer.from(`%PDF-1.7${eol}`, "latin1")];
  objects.forEach((body, index) => {
    parts.push(Buffer.from(`${index + 1} 0 obj${eol}${body.prefix}`, "latin1"));
    parts.push(Buffer.from(`stream${eol}`, "latin1"));
    parts.push(body.stream);
    parts.push(Buffer.from(`${eol}endstream${eol}endobj${eol}`, "latin1"));
  });
  parts.push(Buffer.from(`%%EOF${eol}`, "latin1"));
  return Buffer.concat(parts);
}

const dctObject = (stream, length = stream.length) => ({
  prefix: `<< /Type /XObject /Subtype /Image /Width 1 /Height 1 /Filter /DCTDecode /Length ${length} >>`,
  stream,
});

describe("C02 影像PDF 载体", () => {
  it("按 /Length 原样取出 DCT 影像，字节与发布方一致", () => {
    const pdf = pdfWithObjects([dctObject(JPEG)]);
    const result = extractDctJpeg(pdf);
    expect(result.candidates).toBe(1);
    expect(Buffer.compare(result.jpeg, JPEG)).toBe(0);
    expect(createHash("sha256").update(result.jpeg).digest("hex"))
      .toBe(createHash("sha256").update(JPEG).digest("hex"));
    expect(result.jpeg.subarray(0, 3).toString("hex")).toBe("ffd8ff");
  });

  it("CRLF 分隔的 stream 同样按字节直通", () => {
    const pdf = pdfWithObjects([dctObject(JPEG)], { eol: "\r\n" });
    expect(Buffer.compare(extractDctJpeg(pdf).jpeg, JPEG)).toBe(0);
  });

  it("同页多个 DCT 候选时取最大者并如实报告候选数", () => {
    const small = Buffer.concat([JPEG.subarray(0, JPEG.length - 2), Buffer.from([0xff, 0xd9])]);
    const pdf = pdfWithObjects([dctObject(small), dctObject(JPEG)]);
    const result = extractDctJpeg(pdf);
    expect(result.candidates).toBe(2);
    expect(Buffer.compare(result.jpeg, JPEG)).toBe(0);
  });

  it("没有 DCT 影像（如整页文字层/Flate）时拒绝，不冒充影像页", () => {
    const pdf = pdfWithObjects([{ prefix: "<< /Filter /FlateDecode /Length 3 >>", stream: Buffer.from("abc") }]);
    expect(() => extractDctJpeg(pdf)).toThrow(/SHL_PAGE_NO_DCT_IMAGE/);
  });

  it("间接 /Length（N 0 R）无法证明字节边界时拒绝", () => {
    const pdf = pdfWithObjects([{
      prefix: "<< /Type /XObject /Subtype /Image /Filter /DCTDecode /Length 5 0 R >>",
      stream: JPEG,
    }]);
    expect(() => extractDctJpeg(pdf)).toThrow(/SHL_PAGE_NO_DCT_IMAGE/);
  });

  it("声明长度与实际不符或开头不是 JPEG 魔数时拒绝", () => {
    const wrongLength = pdfWithObjects([dctObject(JPEG, JPEG.length + 16)]);
    expect(() => extractDctJpeg(wrongLength)).toThrow(/SHL_PAGE_NO_DCT_IMAGE/);
    const notJpeg = pdfWithObjects([dctObject(Buffer.from("not-a-jpeg-stream"))]);
    expect(() => extractDctJpeg(notJpeg)).toThrow(/SHL_PAGE_NO_DCT_IMAGE/);
  });

  it("整册多页容器（候选数以百计）拒绝，避免把某页影像冒充指定页", () => {
    const objects = Array.from({ length: 17 }, () => dctObject(JPEG));
    expect(() => extractDctJpeg(pdfWithObjects(objects))).toThrow(/SHL_PAGE_MULTI_PAGE_CONTAINER/);
  });
});
