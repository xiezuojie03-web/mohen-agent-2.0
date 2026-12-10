// JSON 列读取的两种适配器差异（psql --csv 把 NULL 渲染成空串）。
// 这条曾把 /api/admin/overview 打成 500：empty aggregate → "" → JSON.parse("") 抛
// 「Unexpected end of JSON input」。这里钉住「空串＝没有行」与「畸形 JSON 仍要报错」。
import { describe, expect, it } from "vitest";
import { readJsonColumn } from "../../apps/web/lib/db-json";

describe("readJsonColumn", () => {
  it("node-pg 的 null 与 psql 的空串都取 fallback", () => {
    expect(readJsonColumn(null, [])).toEqual([]);
    expect(readJsonColumn(undefined, [])).toEqual([]);
    expect(readJsonColumn("", [])).toEqual([]);
    expect(readJsonColumn("   ", [])).toEqual([]);
    expect(readJsonColumn("", null)).toBeNull();
  });

  it("合法 JSON 文本正常解析，已解码的值原样返回", () => {
    expect(readJsonColumn('[{"a":1}]', [])).toEqual([{ a: 1 }]);
    expect(readJsonColumn({ a: 1 }, [])).toEqual({ a: 1 });
    expect(readJsonColumn([1, 2], [])).toEqual([1, 2]);
  });

  it("非空但畸形的 JSON 仍然抛错，不把坏数据吞成空", () => {
    expect(() => readJsonColumn("[{\"a\":", [])).toThrow();
    expect(() => readJsonColumn("not-json", [])).toThrow();
  });
});
