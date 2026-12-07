import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { toDemoWorkViewModel, toLiveWorkViewModel } from "../../apps/web/app/lib/watch/watch-view-model";
import {
  createInitialWatchDemoSnapshot,
  WATCH_DEMO_WORKS,
  WATCH_DEMO_SCHEMA_VERSION,
} from "../../apps/web/app/lib/watch/watch-demo-fixtures";

// STC-05 W-01：WATCH Demo 夹具与视图模型纯投影。
// 验证：Demo 夹具结构（3 作品 × ≥2 章、demo: 命名空间）、视图模型字段投影不编造资格。

describe("STC-05 WATCH demo fixtures", () => {
  it("ships at least 3 curated demo works, each with at least 2 chapters", () => {
    assert.ok(WATCH_DEMO_WORKS.length >= 3);
    for (const work of WATCH_DEMO_WORKS) {
      assert.ok(work.chapters.length >= 2, `${work.title} should have >=2 chapters`);
    }
  });

  it("uses demo: namespaces only and marks demo schema version", () => {
    assert.equal(WATCH_DEMO_SCHEMA_VERSION, 1);
    for (const work of WATCH_DEMO_WORKS) {
      assert.ok(work.workId.startsWith("demo:"), "work id must be demo: namespace");
      assert.ok(work.revision.startsWith("demo:"), "revision must be demo: namespace");
      for (const chapter of work.chapters) {
        assert.ok(chapter.id.startsWith("demo:"), "chapter id must be demo: namespace");
      }
    }
  });

  it("creates an empty initial snapshot with no open work", () => {
    const snapshot = createInitialWatchDemoSnapshot();
    assert.equal(snapshot.schemaVersion, 1);
    assert.equal(snapshot.openWorkId, null);
    assert.equal(snapshot.openRevision, null);
    assert.equal(snapshot.chapter, 0);
    assert.equal(snapshot.filter, null);
  });
});

describe("STC-05 WATCH view model", () => {
  it("projects a demo work card without inventing qualification", () => {
    const vm = toDemoWorkViewModel(WATCH_DEMO_WORKS[0]);
    assert.equal(vm.workId, WATCH_DEMO_WORKS[0].workId);
    assert.equal(vm.revision, WATCH_DEMO_WORKS[0].revision);
    assert.equal(vm.title, WATCH_DEMO_WORKS[0].title);
    assert.equal(vm.chapterCount, WATCH_DEMO_WORKS[0].chapters.length);
    assert.equal(vm.demo, true);
    assert.ok(vm.subtitle.length > 0);
  });

  it("projects a live published work with honest version identity", () => {
    const vm = toLiveWorkViewModel({
      work_id: "11111111-1111-4111-8111-111111111111",
      revision_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      title: "金泽桥梁志",
      description: "沿桥而记。",
      revision_no: "3",
      published_at: "2026-11-01",
      content: "{}",
      source_schema: "studio",
    });
    assert.equal(vm.workId, "11111111-1111-4111-8111-111111111111");
    assert.equal(vm.revision, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa");
    assert.equal(vm.title, "金泽桥梁志");
    assert.equal(vm.revisionLabel, "版本 3");
    assert.equal(vm.demo, false);
    assert.equal(vm.subtitle, "Studio 作品 · 已发布");
  });
});
