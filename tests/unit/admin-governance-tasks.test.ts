// 待治理工作的标题与类型名规则（体验合同 §6.5「任务身份与责任信息」）。
// 这两条规则曾被真实运营界面打穿过两次：标题里带类型名、标签行再补一次，
// 运营读到「来源版本 … 来源版本」与「source_version 来源版本」。这里钉住行为。
import { describe, expect, it } from "vitest";
import { composeTaskTitle, objectLabel } from "../../apps/web/lib/admin-governance-tasks";
import {
  classifyReReview,
  DECLARABLE_RE_REVIEW_TYPES,
  RE_REVIEW_SPECS,
  reReviewSpec,
} from "../../apps/web/lib/admin-re-review-specs";

describe("对象类型中文名", () => {
  it("知识类型沿用知识台账的既有名称", () => {
    expect(objectLabel("source_version")).toBe("来源版本");
    expect(objectLabel("material_evidence")).toBe("材料证据");
  });

  it("治理队列自有对象也有中文名，不把英文键丢给运营", () => {
    expect(objectLabel("production_run")).toBe("生产运行");
    expect(objectLabel("delegation")).toBe("Agent 委托");
    expect(objectLabel("research_task")).toBe("研究任务");
    expect(objectLabel("invalidation_event")).toBe("失效事件");
    expect(objectLabel("work_revision")).toBe("作品修订");
  });

  it("未登记的类型如实退回原键名，不编造名称", () => {
    expect(objectLabel("some_future_type")).toBe("some_future_type");
  });
});

describe("待办标题", () => {
  it("标题只讲对象本身时原样保留", () => {
    expect(composeTaskTitle("G0 候选", "source_version")).toBe("G0 候选");
    expect(composeTaskTitle("jinze", "research_task")).toBe("jinze");
  });

  it("标题里带原始类型键时换成中文名，不再出现英文键", () => {
    const title = composeTaskTitle("G0 候选 · source_version", "source_version");
    expect(title).not.toContain("source_version");
    expect(title).toBe("G0 候选 · 来源版本");
  });

  it("不改写业务内容里的中文词，避免把真实标题改坏", () => {
    // 「来源」既是类型名也是真实内容用词，标题里的出处必须留着。
    expect(composeTaskTitle("金泽来源考", "source")).toBe("金泽来源考");
    expect(composeTaskTitle("来源撤权导致资格失效", "invalidation_event")).toBe("来源撤权导致资格失效");
  });

  it("空标题如实标注，不伪装成业务对象", () => {
    expect(composeTaskTitle(null, "source")).toBe("未命名对象");
    expect(composeTaskTitle("   ", "source")).toBe("未命名对象");
  });

  it("过长标题截断并标出省略，长度上限固定", () => {
    const title = composeTaskTitle("甲".repeat(60), "source");
    expect(title.endsWith("…")).toBe(true);
    expect(title.length).toBe(47);
  });
});

describe("五类复审变化到队列与决定的对照（体验合同 §6.7／§6.7.1）", () => {
  it("对照表与合同原文一致，不自行放宽或收紧", () => {
    const byType = new Map(RE_REVIEW_SPECS.map((s) => [s.type, s]));
    expect(byType.get("content_changed")).toMatchObject({
      workface: "作品复核",
      queue: "independent",
      allowed: ["要求补证", "驳回修订", "限制公开范围", "观察"],
      forbidden: "由系统自动判合格",
    });
    expect(byType.get("dependency_changed")).toMatchObject({
      workface: "资产影响复核",
      queue: "independent",
      allowed: ["只限制受影响用途", "整体复核"],
      forbidden: "宣称已完成全量影响闭包",
    });
    expect(byType.get("rights_or_scope_changed")).toMatchObject({
      workface: "异常与风险处理",
      queue: "risk",
      allowed: ["补许可", "限制公开", "停止公开"],
    });
    expect(byType.get("purpose_or_consumer_changed")).toMatchObject({
      workface: "用途分级",
      queue: "owner",
      allowed: ["授予研究用途", "拒绝公开传播"],
      forbidden: "扩大原授权范围",
    });
    expect(byType.get("policy_version_changed")).toMatchObject({
      workface: "质控重跑",
      queue: "agent",
      allowed: ["按新规则重检", "维持旧结论并登记理由"],
      forbidden: "静默沿用旧结论",
    });
  });

  it("只归属到四类主队列，不新增第五个队列", () => {
    for (const s of RE_REVIEW_SPECS) {
      expect(["agent", "owner", "independent", "risk"]).toContain(s.queue);
    }
  });

  it("能证的只有内容变化；证不出来的标类别未判定，不冒充某一类", () => {
    expect(classifyReReview(true, false)).toBe("content_changed");
    expect(classifyReReview(false, false)).toBe("undetermined");
    // 仍有效没有复审任务。
    expect(classifyReReview(true, true)).toBeNull();
    // 历史行没有内容指纹：无从判定，不得冒充任何一类。
    expect(classifyReReview(null, false)).toBeNull();
  });

  it("类别未判定进入风险队列，并写明未查明不得按某一类处理", () => {
    const undetermined = reReviewSpec("undetermined");
    expect(undetermined.queue).toBe("risk");
    expect(undetermined.forbidden).toContain("未查明类别");
  });

  it("可声明的复审条件只有五类，不含「类别未判定」", () => {
    expect(DECLARABLE_RE_REVIEW_TYPES).toHaveLength(5);
    expect(DECLARABLE_RE_REVIEW_TYPES).not.toContain("undetermined");
  });
});
