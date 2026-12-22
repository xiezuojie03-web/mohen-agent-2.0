import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { decideWatchRestore, resolveRestoredChapter } from "../../apps/web/lib/watch-progress";

// STC-06 Batch-17 / WAT-010：观看进度恢复响应晚于用户手动切章时，不得覆盖当前章节。
const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

describe("STC-06 WAT-010 迟到恢复不覆盖手动切章", () => {
  it("decideWatchRestore: 无手动选择时恢复并提示", () => {
    const decision = decideWatchRestore(2, { hasEntryChapter: false, manuallySelected: false });
    expect(decision.applyChapter).toBe(2);
    expect(decision.notice).toBe("已恢复上次观看进度：第 3 章。");
    expect(decision.skippedManual).toBe(false);
  });

  it("decideWatchRestore: 用户已手动切章时保留当前章节并如实提示", () => {
    const decision = decideWatchRestore(4, { hasEntryChapter: false, manuallySelected: true });
    expect(decision.applyChapter).toBeNull();
    expect(decision.skippedManual).toBe(true);
    expect(decision.notice).toContain("已保留你刚选择的章节");
    expect(decision.notice).toContain("第 5 章");
  });

  it("decideWatchRestore: URL 指定章节入口不覆盖，且无进度时不提示", () => {
    expect(decideWatchRestore(1, { hasEntryChapter: true, manuallySelected: false })).toEqual({
      applyChapter: null,
      notice: null,
      skippedManual: false,
    });
    expect(decideWatchRestore(null, { manuallySelected: true })).toEqual({
      applyChapter: null,
      notice: null,
      skippedManual: false,
    });
  });

  it("不同设备作用域同一载荷恢复为同一章节索引（保持既有解析语义）", () => {
    const payload = { ok: true, playhead: 3, chapter_ref: "3", playhead_unit: "CHAPTER_INDEX", device_scope: "default", row_version: 9 };
    expect(resolveRestoredChapter(payload, 4)).toBe(3);
    expect(resolveRestoredChapter(payload, 3)).toBeNull();
  });

  it("WatchGallery 记录手动切章并在恢复时采用 decideWatchRestore", () => {
    const gallery = src("apps/web/app/watch/WatchGallery.tsx");
    expect(gallery).toContain("decideWatchRestore");
    expect(gallery).toContain("manualChapterRef");
    expect(gallery).toContain("manuallySelected: manualChapterRef.current");
    expect(gallery).toMatch(/async function goTo\(i: number\) \{\s*manualChapterRef\.current = true;/);
    expect(gallery).toMatch(/async function togglePlay\(\) \{\s*manualChapterRef\.current = true;/);
    expect(gallery).toContain('setProgressState("ready")');
  });
});
