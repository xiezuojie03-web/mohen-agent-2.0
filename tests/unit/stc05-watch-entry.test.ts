import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  MAX_RETURN_ANCHOR_LENGTH,
  WATCH_ENTRY_FROM_LABELS,
  buildWatchHref,
  parseWatchEntry,
} from "../../apps/web/lib/watch-entry";

// STC-05 C-02/C-03：WATCH typed ref 入口契约（导航引用 ≠ 授权凭证）。
// 验证：严格参数校验、来源白名单、返回锚点安全过滤、章节边界与 href 构建。

const WORK_A = "11111111-1111-4111-8111-111111111111";
const WORK_B = "22222222-2222-4222-8222-222222222222";

describe("STC-05 watch entry params", () => {
  it("parses a valid typed entry with source and return anchor", () => {
    const entry = parseWatchEntry({
      work: WORK_A,
      revision: WORK_B,
      from: "home",
      return: "/",
      chapter: "3",
    });
    assert.deepEqual(entry, { workId: WORK_A, revisionId: WORK_B, from: "home", returnAnchor: "/", chapter: 3 });
  });

  it("lowercases ids and drops empty values", () => {
    const entry = parseWatchEntry({ work: WORK_A.toUpperCase(), revision: "  ", from: "" });
    assert.equal(entry.workId, WORK_A);
    assert.equal(entry.revisionId, null);
    assert.equal(entry.from, null);
    assert.equal(entry.returnAnchor, null);
    assert.equal(entry.chapter, null);
  });

  it("rejects non-uuid work/revision references outright", () => {
    for (const raw of ["fixture-work", "1;drop table", "../../etc/passwd", WORK_A + "x"]) {
      const entry = parseWatchEntry({ work: raw });
      assert.equal(entry.workId, null, `should reject ${raw}`);
    }
  });

  it("rejects unknown source labels", () => {
    for (const from of ["admin", "studio", "javascript:alert(1)", "home/../x"]) {
      const entry = parseWatchEntry({ work: WORK_A, from });
      assert.equal(entry.from, null, `should reject from=${from}`);
    }
  });

  it("only accepts same-origin relative return anchors without control characters", () => {
    for (const raw of [
      "https://evil.example/x",
      "//evil.example/x",
      "/\\evil",
      "/ok\u0000bad",
      "/ok\\bad",
      "/" + "a".repeat(MAX_RETURN_ANCHOR_LENGTH + 1),
      "not-a-path",
    ]) {
      const entry = parseWatchEntry({ work: WORK_A, return: raw });
      assert.equal(entry.returnAnchor, null, `should reject return=${JSON.stringify(raw)}`);
    }
    for (const raw of ["/", "/explore?topic=abc", "/%E9%A6%96%E9%A1%B5"]) {
      const entry = parseWatchEntry({ work: WORK_A, return: raw });
      assert.equal(entry.returnAnchor, raw);
    }
  });

  it("clamps chapter to a sane non-negative integer or drops it", () => {
    assert.equal(parseWatchEntry({ chapter: "0" }).chapter, 0);
    assert.equal(parseWatchEntry({ chapter: "12" }).chapter, 12);
    assert.equal(parseWatchEntry({ chapter: "100000" }).chapter, 100000);
    for (const raw of ["-1", "100001", "1.5", "abc", "1e3"]) {
      assert.equal(parseWatchEntry({ chapter: raw }).chapter, null, `should drop chapter=${raw}`);
    }
  });

  it("builds and round-trips a typed href", () => {
    const href = buildWatchHref({ work_id: WORK_A, revision_id: WORK_B }, { from: "search", returnAnchor: "/explore", chapter: 4 });
    assert.equal(href, `/watch?work=${WORK_A}&revision=${WORK_B}&from=search&return=%2Fexplore&chapter=4`);
    const url = new URL(href, "http://127.0.0.1:3000");
    const entry = parseWatchEntry(Object.fromEntries(url.searchParams.entries()));
    assert.equal(entry.workId, WORK_A);
    assert.equal(entry.revisionId, WORK_B);
    assert.equal(entry.from, "search");
    assert.equal(entry.returnAnchor, "/explore");
    assert.equal(entry.chapter, 4);
  });

  it("exposes the three contract source labels", () => {
    assert.deepEqual(WATCH_ENTRY_FROM_LABELS, { home: "来自首页", search: "来自搜索", explore: "来自探索" });
  });
});
