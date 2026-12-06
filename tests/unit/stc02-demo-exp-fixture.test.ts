import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  DEMO_HOME_OBJECTS,
  DEMO_JINZE_OBJECTS,
  DEMO_EXPLORATION_START_REF,
  demoFocusFor,
  demoObjectByRef,
  demoObjectsForSurface,
  proposeDemoCandidates,
  resolveDemoEntryRef,
  selectDemoSurface,
} from "../../apps/web/app/lib/exploration/demo-exploration-repository";
import { buildDemoHomeCards } from "../../apps/web/lib/home-card";
import { createExplorationModel } from "../../apps/web/lib/exploration-model";

// STC-02 C-01/EXP Demo Fixture 身份合同（B3 §11.3.4 / §11.4.7）：
// HOME 27 项与 EXP 对象使用同一 subjectRef/revision（身份可继承），
// 入场对象解析不静默替换、不跨模式转换、证据引用必须与对象一致；
// Surface 选择由对象/证据/意图决定，不伪造不可用表达。

describe("stc02 demo EXP fixture identity", () => {
  it("manifest 覆盖 HOME 27 项与金泽 4 项，subjectRef 全局唯一", () => {
    assert.equal(DEMO_HOME_OBJECTS.length, 27);
    assert.equal(DEMO_JINZE_OBJECTS.length, 4);
    const refs = demoObjectsForSurface().map((object) => object.subjectRef);
    assert.equal(new Set(refs).size, refs.length);
    assert.ok(refs.every((ref) => ref.startsWith("demo:")));
  });

  it("HOME 卡片 objectRef 与 EXP 对象身份完全一致（含修订与证据引用）", () => {
    const cards = buildDemoHomeCards();
    assert.equal(cards.length, 27);
    for (const card of cards) {
      const object = demoObjectByRef(card.objectRef.id);
      assert.ok(object, `EXP 缺少 HOME 对象：${card.objectRef.id}`);
      assert.equal(object?.label, card.title);
      assert.equal(object?.sourceRevision, card.objectRef.revision);
      assert.deepEqual(object?.evidenceRefs, card.evidenceRefs);
      assert.equal(object?.question, card.question);
      // 焦点快照携带同一对象身份，不以下标或标题替代
      const focus = demoFocusFor(object!);
      assert.equal(focus.subjectRef, card.objectRef.id);
      assert.equal(focus.sourceRevision, card.objectRef.revision);
    }
  });

  it("自由探索起点对象存在于 manifest 中", () => {
    assert.ok(demoObjectByRef(DEMO_EXPLORATION_START_REF));
  });
});

describe("stc02 demo EXP entry resolution (C-01)", () => {
  it("合法 demo 引用解析为同一对象，标记 ORIGIN_RESOLVED", () => {
    const object = DEMO_HOME_OBJECTS[0];
    const resolved = resolveDemoEntryRef(
      { dataMode: "DEMO", type: "entity", id: object.subjectRef, revision: object.sourceRevision },
      object.evidenceRefs,
    );
    assert.equal(resolved.ok, true);
    assert.equal(resolved.status, "ORIGIN_RESOLVED");
    assert.equal(resolved.object?.subjectRef, object.subjectRef);
  });

  it("未知对象、缺少命名空间、跨模式引用一律拒绝且不替换为相似对象", () => {
    assert.equal(resolveDemoEntryRef({ dataMode: "DEMO", type: "entity", id: "demo:home-item/not-exist" }).ok, false);
    assert.equal(resolveDemoEntryRef({ dataMode: "DEMO", type: "entity", id: "vase" }).ok, false);
    const crossMode = resolveDemoEntryRef({ dataMode: "LIVE", type: "entity", id: "entity/uuid-1" });
    assert.equal(crossMode.ok, false);
    assert.equal(crossMode.object, null);
    assert.match(String(crossMode.reason), /跨模式/);
  });

  it("修订失效或证据引用不一致时保持诚实 HOLD", () => {
    const object = DEMO_HOME_OBJECTS[0];
    const staleRevision = resolveDemoEntryRef({
      dataMode: "DEMO",
      type: "entity",
      id: object.subjectRef,
      revision: "demo:revision/999",
    });
    assert.equal(staleRevision.ok, false);
    assert.match(String(staleRevision.reason), /修订/);
    const wrongEvidence = resolveDemoEntryRef(
      { dataMode: "DEMO", type: "entity", id: object.subjectRef },
      ["demo:evidence/other"],
    );
    assert.equal(wrongEvidence.ok, false);
    assert.match(String(wrongEvidence.reason), /证据引用/);
  });
});

describe("stc02 demo EXP candidates and surfaces", () => {
  it("当前对象候选来自策展线索，且不超过 3 条", () => {
    const object = demoObjectByRef(DEMO_EXPLORATION_START_REF)!;
    const model = createExplorationModel({ sessionId: "s", intent: null, createdAt: "now" });
    const state = { ...model, focus: demoFocusFor(object) };
    const candidates = proposeDemoCandidates(state);
    assert.ok(candidates.length > 0 && candidates.length <= 3);
    for (const candidate of candidates) {
      assert.ok(object.connections.includes(candidate.targetRef));
      assert.ok(candidate.summary.length > 0);
      assert.equal(candidate.alreadyProposed, false);
    }
  });

  it("意图驱动 Surface：时间/未知关键词切换主视觉，不可用表达退回未知", () => {
    const object = DEMO_HOME_OBJECTS[0];
    assert.equal(selectDemoSurface(object, "这个对象的年代是何时？").kind, "time");
    assert.equal(selectDemoSurface(object, "哪些还没证实？").kind, "unknown");
    const noSpatial = { ...object, availableSurfaces: ["object", "time"] as never };
    const fallback = selectDemoSurface(noSpatial as never, "它在什么位置？");
    assert.equal(fallback.kind, "unknown");
    assert.deepEqual(fallback.unavailable, ["spatial"]);
    // 无对象时不生成替代场景
    assert.equal(selectDemoSurface(null, "看关系").kind, "unknown");
  });

  it("每个 HOME 对象的可用 Surface 都包含对象观察，地图类首固定为空间表达", () => {
    for (const object of DEMO_HOME_OBJECTS) {
      assert.ok(object.availableSurfaces.includes("object"));
    }
    const mapObject = DEMO_HOME_OBJECTS.find((object) => object.kindLabel.startsWith("舆图"));
    if (mapObject) assert.equal(mapObject.preferredSurface, "spatial");
  });
});
