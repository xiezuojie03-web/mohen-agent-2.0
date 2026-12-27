import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  LIVE_COMPARE_BOUNDARY,
  LIVE_COMPARE_DIMENSIONS,
  LIVE_TIMELINE_BOUNDARY,
  buildLiveCompare,
  deriveLiveRelationEdges,
  deriveLiveTimelineView,
  describeEpistemic,
  describeRelationState,
  describeTimePrecision,
  groupLiveMaterials,
  liveMaterialStatus,
  liveMaterialStatusLine,
  toCompareSide,
  type LiveSearchMaterialLike,
} from "../../apps/web/lib/explore-live-views";

// STC-06 Batch-14 A18 增量：EXP 证据、空间与失效（EXP-006/009/011/013/030/031）FE 只读视图模型。
// 只验证诚实呈现：无依据不补造年份/证据、关系字符串不升格、口径不一致标 INCOMPARABLE、
// 逐条状态缺字段如实标注；不新增 API/Schema/写入，不调用 Research Agent/Provider。

const repoRoot = process.cwd();

function material(overrides: Partial<LiveSearchMaterialLike> = {}): LiveSearchMaterialLike {
  return {
    id: "m1",
    kind: "claim",
    snippet: "万安桥是金泽现存最长的石拱桥",
    sourceRef: "source:jz-gazetteer#p12",
    epistemic: "FACT_EVIDENCED",
    year: 1680,
    ...overrides,
  };
}

describe("EXP-009 时间精度表达", () => {
  it("确年 / 约年 / 朝代 / 区间 / 未知 / 无着录 分别如实人文化", () => {
    assert.equal(describeTimePrecision("exact", 1680), "确年");
    assert.equal(describeTimePrecision("circa", 1680), "约年");
    assert.equal(describeTimePrecision("CIRCA", null), "约年");
    assert.equal(describeTimePrecision("dynasty", null), "朝代");
    assert.equal(describeTimePrecision("range", null), "区间");
    assert.equal(describeTimePrecision("unknown", null), "无着录");
    assert.equal(describeTimePrecision("unknown", 1680), "年份有记录 · 精度未登记（未知）");
    assert.equal(describeTimePrecision("", null), "无着录");
    assert.equal(describeTimePrecision("something-new", null), "未知");
  });
});

describe("EXP-006 / EXP-009 时间投影视图", () => {
  it("timeline 缺失或空事件如实为 absent / empty，不补造年份", () => {
    assert.deepEqual(deriveLiveTimelineView(null), { kind: "absent", title: "", events: [] });
    assert.deepEqual(deriveLiveTimelineView(undefined), { kind: "absent", title: "", events: [] });
    assert.equal(deriveLiveTimelineView({ title: "金泽时间", events: [] }).kind, "empty");
  });

  it("有据变化形成节点；无变化证据只作年代标签；非数值年份不推断", () => {
    const view = deriveLiveTimelineView({
      title: "水道变迁",
      events: [
        { entity: "万安桥", change_type: "rebuild", after_state: "石拱桥", dynasty: "清", year: 1680, precision: "circa" },
        { entity: "金泽镇", change_type: "", after_state: "", dynasty: "明", year: "万历年间", precision: "dynasty" },
        { entity: "", change_type: "x", after_state: "y" },
      ],
    });
    assert.equal(view.kind, "present");
    assert.equal(view.title, "水道变迁");
    assert.equal(view.events.length, 2);
    assert.equal(view.events[0].nodeKind, "change");
    assert.equal(view.events[0].year, 1680);
    assert.equal(view.events[0].precisionLabel, "约年");
    assert.equal(view.events[1].nodeKind, "era_label");
    assert.equal(view.events[1].year, null);
    assert.equal(view.events[1].precisionLabel, "朝代");
  });

  it("时间投影边界声明区分口径（事件发生 vs 记载/拍摄/刊行/当代观察/资格有效时间）", () => {
    assert.match(LIVE_TIMELINE_BOUNDARY, /事件发生/);
    assert.match(LIVE_TIMELINE_BOUNDARY, /资料记载、拍摄、刊行、当代观察与资格有效时间/);
    assert.match(LIVE_TIMELINE_BOUNDARY, /不推断补造/);
  });
});

describe("EXP-030 关系边逐边证据状态", () => {
  it("字符串关系边一律 UNVERIFIED_STRING_EDGE / 未知，缺 8 项逐边证据，冲突并存字段不推断", () => {
    const edges = deriveLiveRelationEdges(["万安桥—sister_bridge_with—普济桥", "粗糙字符串", 42]);
    assert.equal(edges.length, 2);
    for (const edge of edges) {
      assert.equal(edge.state, "UNVERIFIED_STRING_EDGE");
      assert.equal(edge.isVerified, false);
      assert.equal(edge.missingFieldCount, 8);
      assert.equal(edge.conflictCoexistence, "NOT_PROVIDED");
      assert.equal(edge.stateLabel, "未知（未验证字符串边）");
    }
    assert.equal(edges[0].a, "万安桥");
    assert.equal(edges[0].pred, "sister_bridge_with");
    assert.equal(edges[0].b, "普济桥");
    assert.deepEqual(deriveLiveRelationEdges(null), []);
  });

  it("四态人文化不出现「已核验」误写", () => {
    assert.equal(describeRelationState("UNVERIFIED_STRING_EDGE"), "未知（未验证字符串边）");
    assert.equal(describeRelationState("ABSENT"), "无记录");
    assert.equal(describeRelationState("PARTIAL"), "部分字段（仍有缺项）");
    assert.equal(describeRelationState("VERIFIED"), "已核验（逐边证据齐全）");
  });
});

describe("EXP-013 发现与解释分组", () => {
  it("材料 / 解释尚待证实 / 着录分歧（冲突并存）/ 缺证问题 / 今日联系 分组且空组省略", () => {
    const groups = groupLiveMaterials([
      material({ id: "a", kind: "claim", epistemic: "FACT_EVIDENCED" }),
      material({ id: "b", kind: "claim", epistemic: "SUPPORTED_CANDIDATE" }),
      material({ id: "c", kind: "relation", epistemic: "CONFLICTED" }),
      material({ id: "d", kind: "claim", epistemic: "OPEN_QUESTION" }),
      material({ id: "e", kind: "present", epistemic: "SUPPORTED_CANDIDATE" }),
      material({ id: "f", kind: "evidence", epistemic: "RESEARCH_LEAD" }),
    ]);
    assert.deepEqual(
      groups.map((g) => g.key),
      ["materials", "pending_explanation", "conflicted", "gap_questions", "present"],
    );
    assert.deepEqual(groups[0].items.map((i) => i.id), ["a"]);
    assert.deepEqual(groups[1].items.map((i) => i.id), ["b", "f"]);
    assert.deepEqual(groups[2].items.map((i) => i.id), ["c"]);
    assert.deepEqual(groups[3].items.map((i) => i.id), ["d"]);
    assert.deepEqual(groups[4].items.map((i) => i.id), ["e"]);
    assert.equal(groups[2].label, "着录分歧（冲突并存）");
    assert.match(groups[4].note, /不是对历史关系的推断，也不是因果结论/);
    assert.equal(groupLiveMaterials([]).length, 0);
  });
});

describe("EXP-031 逐条结果状态", () => {
  it("缺字段如实标注「未在摘要中提供」，失效不推断传播", () => {
    const status = liveMaterialStatus(material({ sourceRef: "" }));
    assert.match(status.qualification, /当前 G5 合格/);
    assert.equal(status.source, "未在摘要中提供");
    assert.equal(status.revision, "未在摘要中提供");
    assert.equal(status.rights, "未在摘要中提供");
    assert.match(status.invalidation, /未触发单条失效降级/);
    assert.match(status.invalidation, /HOLD/);
    const line = liveMaterialStatusLine(material());
    assert.match(line, /资格：当前 G5 合格/);
    assert.match(line, /来源：source:jz-gazetteer#p12/);
    assert.match(line, /修订：未在摘要中提供/);
    assert.match(line, /权利：未在摘要中提供/);
  });
});

describe("EXP-011 并置对照（页面内存、仅复用既有只读字段）", () => {
  it("两侧同口径 → COMPARABLE，仅并列呈现不推断差异或因果", () => {
    const a = toCompareSide(material({ id: "a", year: 1680 }));
    const b = toCompareSide(material({ id: "b", year: 1911 }));
    assert.equal(a.ref, "claim:a");
    const view = buildLiveCompare(a, b, "time");
    assert.equal(view.verdict, "COMPARABLE");
    assert.equal(view.dimensionLabel, "时间");
    assert.match(view.verdictText, /1680 ↔ 1911/);
    assert.match(view.verdictText, /不推断差异或因果/);
    assert.match(view.boundary, /INCOMPARABLE/);
    assert.match(view.boundary, /不新增该能力/);
  });

  it("一侧缺年份 / 缺来源 → INCOMPARABLE 并给出原因", () => {
    const a = toCompareSide(material({ id: "a", year: 1680 }));
    const b = toCompareSide(material({ id: "b", year: null }));
    const timeView = buildLiveCompare(a, b, "time");
    assert.equal(timeView.verdict, "INCOMPARABLE");
    assert.match(timeView.verdictText, /^INCOMPARABLE/);
    assert.equal(timeView.b.missingReason, "该侧没有登记年份（未知/无着录），不能按时间对照。");

    const sourceView = buildLiveCompare(
      toCompareSide(material({ id: "a", sourceRef: "s:1" })),
      toCompareSide(material({ id: "b", sourceRef: " " })),
      "source",
    );
    assert.equal(sourceView.verdict, "INCOMPARABLE");
    assert.equal(sourceView.b.value, null);

    const epistemicView = buildLiveCompare(
      toCompareSide(material({ id: "a", epistemic: "FACT_EVIDENCED" })),
      toCompareSide(material({ id: "b", epistemic: "CONFLICTED" })),
      "epistemic",
    );
    assert.equal(epistemicView.verdict, "COMPARABLE");
    assert.equal(epistemicView.a.value, "有据可依");
    assert.equal(epistemicView.b.value, "着录分歧");
  });

  it("维度表固定三项、边界显式、长摘要裁剪且认识档位有默认文案", () => {
    assert.deepEqual(LIVE_COMPARE_DIMENSIONS.map((d) => d.key), ["time", "source", "epistemic"]);
    assert.match(LIVE_COMPARE_BOUNDARY, /ComparisonSet 仅内存/);
    const long = toCompareSide(material({ snippet: "长".repeat(200) }));
    assert.equal(long.label.length, 61);
    assert.equal(describeEpistemic(""), "认识档位未登记");
    assert.equal(describeEpistemic("UNKNOWN"), "认识档位未登记");
  });
});

describe("ExploreWorkbench LIVE 源码契约（不新增 API/写入/第二真源）", () => {
  const src = readFileSync(`${repoRoot}/apps/web/app/explore/ExploreWorkbench.tsx`, "utf8");

  it("只读取既有 search / spatial / 会话元数据三个只读入口，不新增加载 compare 或详情接口", () => {
    assert.match(src, /fetch\(spatialEvidenceUrl\(origin\.topicKey\)/);
    assert.match(src, /\/api\/explore\/search\?q=\$\{encodeURIComponent\(query\)\}/);
    assert.doesNotMatch(src, /\/api\/explore\/spatial\/compare/);
    assert.doesNotMatch(src, /fetch\([^)]*\/api\/explore\/(entities|relations|events)/);
    assert.doesNotMatch(src, /method:\s*"(POST|PUT|PATCH|DELETE)"/);
    assert.doesNotMatch(src, /X-05|discoveryRecord|discovery_record/);
  });

  it("舞台分组渲染 + 逐条状态 + 并置对照入口，并保留 423 与不补造声明", () => {
    assert.match(src, /groupLiveMaterials\(liveSearch\.materials\)/);
    assert.match(src, /aria-label=\{`结果分组：\$\{group\.label\}`\}/);
    assert.match(src, /liveMaterialStatusLine\(material\)/);
    assert.match(src, /aria-label="并置对照"/);
    assert.match(src, /LIVE COMPARE · 并置对照（EXP-011 有限适配）/);
    assert.match(src, /两侧都选好后才会给出对照结论；不足两侧时不给结论，也不自动配对。/);
    assert.match(src, /function LiveCompareResult\(/);
  });

  it("证据抽屉呈现时间投影与关系边证据状态（复用既有 spatial 响应字段）", () => {
    assert.match(src, /deriveLiveTimelineView\(record\?\.timeline\)/);
    assert.match(src, /deriveLiveRelationEdges\(record\?\.relations\)/);
    assert.match(src, /aria-label="时间投影（只读）"/);
    assert.match(src, /aria-label="关系边证据状态（只读）"/);
    assert.match(src, /有据变化节点/);
    assert.match(src, /年代标签（无变化证据）/);
    assert.match(src, /关系详情接口（\/api\/explore\/relations\/:id）在合格关系投影就绪前仍返回 423/);
    assert.match(src, /当前响应没有时间投影（timeline 为空）：不补造年份、不推断年代变化。/);
    assert.match(src, /当前响应没有关系摘要（relations 为空）：不补造关系边。/);
  });
});
