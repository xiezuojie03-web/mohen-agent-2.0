// 治理动作与质控规则的边界（体验合同 §6.4／§6.7／§6.8）。
// 三条曾被真实需求逼出来的纪律，这里钉死：
// 1) 管理台只记录动作，不代任何责任主体决定——映射表不得出现 DB 不认的动作或决定码；
// 2) 允许决定与记录动作是两件事：对不上的类别宁可显示「没有可记录的决定码」，也不自造；
// 3) 「已记录」不能被说成「已处理」。
import { afterEach, describe, expect, it } from "vitest";
import {
  EFFECT_STATE_LABELS,
  GOVERNANCE_ACTION_LABELS,
  REREVIEW_DECISION_CODES,
} from "../../apps/web/lib/admin-governance-tasks";
import { RE_REVIEW_SPECS } from "../../apps/web/lib/admin-re-review-specs";
import { ownerEmailConfigured } from "../../apps/web/lib/admin-access-governance";

describe("治理动作类型与 DB 约束一致", () => {
  it("只有四类动作，与 control.governance_actions 的 check 约束同集合", () => {
    expect(Object.keys(GOVERNANCE_ACTION_LABELS).sort()).toEqual(
      ["DISPATCH", "OBSERVE", "RECEIPT", "REREVIEW_DECISION"].sort()
    );
  });

  it("每类动作都有中文措辞，不把英文键丢给运营", () => {
    for (const text of Object.values(GOVERNANCE_ACTION_LABELS)) {
      expect(text.length).toBeGreaterThan(1);
      expect(/[A-Z_]{4,}/.test(text)).toBe(false);
    }
  });
});

describe("复审决定码只能来自 DB 白名单", () => {
  it("五个决定码与 DB 函数校验的一致", () => {
    expect(Object.keys(REREVIEW_DECISION_CODES).sort()).toEqual(
      ["observe", "reject_revision", "request_evidence", "restrict_publication", "stop_publication"].sort()
    );
  });

  it("「观察」只记录，不改变对象状态", () => {
    expect(REREVIEW_DECISION_CODES.observe).toBe("观察");
  });

  it("允许决定与决定码对不上时不伪造决定码（依赖变化类当前无对应码）", () => {
    const labels = new Set(Object.values(REREVIEW_DECISION_CODES));
    const dependency = RE_REVIEW_SPECS.find((s) => s.type === "dependency_changed");
    expect(dependency).toBeTruthy();
    // 这一类的允许决定是「只限制受影响用途 / 整体复核」，DB 没有对应码：
    // 界面据此必须显示「没有可记录的决定码」，不得把「只限制受影响用途」硬映射成限制公开范围。
    const mapped = dependency!.allowed.filter((a) => labels.has(a));
    expect(mapped).toEqual([]);
  });

  it("内容变化类里能与决定码对上的仍是四项，不含自造项", () => {
    const labels = new Set(Object.values(REREVIEW_DECISION_CODES));
    const content = RE_REVIEW_SPECS.find((s) => s.type === "content_changed");
    expect(content!.allowed.filter((a) => labels.has(a)).sort()).toEqual(
      ["观察", "要求补证", "驳回修订", "限制公开范围"].sort()
    );
  });
});

describe("业务效果状态不许说成已处理", () => {
  it("三态齐全，与 DB 的 effect_state 值一致", () => {
    expect(Object.keys(EFFECT_STATE_LABELS).sort()).toEqual(
      ["RECORDED", "RECORDED_NOT_ROUTED", "ROUTED"].sort()
    );
  });

  it("未落地状态必须写明「未落地」，不得写「已处理」", () => {
    const text = EFFECT_STATE_LABELS.RECORDED_NOT_ROUTED;
    expect(text).toContain("未落地");
    expect(text).not.toContain("已处理");
    expect(text).not.toContain("已生效");
  });
});

describe("Owner 身份未配置时失败关闭", () => {
  const saved = process.env.OWNER_EMAIL;
  afterEach(() => {
    if (saved === undefined) delete process.env.OWNER_EMAIL;
    else process.env.OWNER_EMAIL = saved;
  });

  it("未配置 OWNER_EMAIL 返回空串，调用方必须当作「没有 Owner」", () => {
    delete process.env.OWNER_EMAIL;
    expect(ownerEmailConfigured()).toBe("");
  });

  it("配置后归一为小写去空白，避免大小写不同被当成两个 Owner", () => {
    process.env.OWNER_EMAIL = "  Owner@MoHen.Test ";
    expect(ownerEmailConfigured()).toBe("owner@mohen.test");
  });
});
