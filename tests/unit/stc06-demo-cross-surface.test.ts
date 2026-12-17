import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { parseWatchEntry } from "../../apps/web/lib/watch-entry";
import {
  ALL_WATCH_DEMO_WORKS,
  findWatchDemoWork,
} from "../../apps/web/app/lib/watch/watch-demo-fixtures";
import {
  DEMO_WATCH_LINKS,
  linkForExpObject,
  linkForHomeSubject,
  linkForWatchWork,
} from "../../apps/web/app/lib/watch/watch-demo-links";
import {
  readDemoCatalogue,
  resolveDemoEntry,
} from "../../apps/web/app/lib/watch/watch-demo-catalogue";

// STC-06-R（本次批次 id 见任务授权 MAB-STC-06-R-01）
// 施工依据：B3 V1.15 §11.9.3（C-02—C-05 Demo 端连接工程事实）+ PLAN V1.72 §7.2 STC-06。
// 覆盖：Demo typed ref 入口契约、关系边身份一致性、目标端发布投影重验（NOT_PUBLISHED / REVISION_STALE）。

describe("STC-06 demo cross-surface contracts", () => {
  it("accepts demo-namespace work refs but rejects malformed ones", () => {
    const ok = parseWatchEntry({ work: "demo:work/home-shanghai-maps", revision: "demo:revision/1", from: "home" });
    assert.equal(ok.workId, "demo:work/home-shanghai-maps");
    assert.equal(ok.revisionId, "demo:revision/1");

    for (const raw of ["demo:work/", "demo:work/a b", "demo:revision/1", "demo:work/a/../b"]) {
      assert.equal(parseWatchEntry({ work: raw }).workId, null, `should reject work=${raw}`);
    }
    for (const raw of ["demo:revision/", "demo:revision/a b", "demo:work/x"]) {
      assert.equal(
        parseWatchEntry({ work: "demo:work/home-shanghai-maps", revision: raw }).revisionId,
        null,
        `should reject revision=${raw}`,
      );
    }
  });

  it("keeps every relation edge pointed at an existing demo work and exact revision", () => {
    for (const link of DEMO_WATCH_LINKS) {
      const work = ALL_WATCH_DEMO_WORKS.find((w) => w.workId === link.workId);
      assert.ok(work, `edge points at unknown demo work ${link.workId}`);
      assert.equal(work!.revision, link.revision, `revision drift on ${link.workId}`);
      assert.ok(link.chapter >= 0 && link.chapter < Math.max(1, work!.chapters.length), "chapter out of range");
      if (link.homeSubjectRef) {
        assert.equal(
          work!.sourceSubjectRef,
          link.homeSubjectRef,
          `HOME 身份链不一致：${link.workId}`,
        );
      }
    }
  });

  it("only exposes a HOME entry for works that declare a HOME subject identity", () => {
    assert.equal(linkForHomeSubject("demo:home-item/shanghai")?.workId, "demo:work/home-shanghai-maps");
    assert.equal(linkForHomeSubject("demo:home-item/canal"), null);
    // 反向：作品侧必须有同一条边，不允许单向虚构。
    assert.equal(linkForWatchWork("demo:work/home-shanghai-maps")?.homeSubjectRef, "demo:home-item/shanghai");
    assert.equal(linkForHomeSubject(null), null);
  });

  it("only exposes an EXP entry for works that declare an EXP relation edge", () => {
    assert.equal(linkForExpObject("demo:entity/wanan-bridge")?.workId, "demo:work/jinze-bridges-chronicle");
    assert.equal(linkForExpObject("demo:entity/puji-bridge"), null);
    assert.equal(linkForWatchWork("demo:work/home-shanghai-maps")?.expObjectRef, null);
  });

  it("rejects a revision that is no longer the published one instead of following the newest", () => {
    assert.equal(findWatchDemoWork("demo:work/jinze-bridges-chronicle", "demo:revision/1"), null);
    assert.ok(findWatchDemoWork("demo:work/jinze-bridges-chronicle", "demo:revision/3"));
  });

  it("resolves entries against the demo publication projection", () => {
    assert.equal(resolveDemoEntry(null, null, null).status, "NO_ENTRY");
    assert.equal(resolveDemoEntry("demo:work/nope", "demo:revision/1", 0).status, "NOT_PUBLISHED");
    assert.equal(resolveDemoEntry("demo:work/jinze-bridges-chronicle", "demo:revision/1", 0).status, "REVISION_STALE");

    const ok = resolveDemoEntry("demo:work/jinze-bridges-chronicle", "demo:revision/3", 1);
    assert.equal(ok.status, "OK");
    if (ok.status === "OK") {
      assert.equal(ok.work.workId, "demo:work/jinze-bridges-chronicle");
      assert.equal(ok.chapter, 1);
    }
    // 越界章节被夹到有效范围，不产生空洞阅读状态。
    const clamped = resolveDemoEntry("demo:work/jinze-bridges-chronicle", "demo:revision/3", 99);
    assert.equal(clamped.status, "OK");
    if (clamped.status === "OK") {
      assert.equal(clamped.chapter, clamped.work.chapters.length - 1);
    }
  });

  it("keeps the demo world backed only by published projections (5 fixtures without admin state)", () => {
    const catalogue = readDemoCatalogue();
    assert.equal(catalogue.length, ALL_WATCH_DEMO_WORKS.length);
    assert.ok(catalogue.every((entry) => entry.fromFixture));
  });
});
