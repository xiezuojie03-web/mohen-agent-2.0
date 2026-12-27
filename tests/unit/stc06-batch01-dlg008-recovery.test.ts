// STC-06 Batch-01 / WP-G1-04-S6-01：DLG-008 失败回到责任阶段与同 Run 恢复投影。
// 隔离纯函数测试：只验证投影逻辑，不访问生产、不触发 Runner/Gate/费用。
import { describe, expect, it } from "vitest";
import {
  computeDlg008ResumeStage,
  projectDlg008FailureNavigation,
  DLG008_STAGE_RESPONSIBILITY,
} from "../../apps/web/lib/studio-dlg008-recovery";

describe("DLG-008 精确下一阶段（同 Run 恢复边界）", () => {
  it("D00 未取得当前 G0 资格时不给 D01—D05 续跑（不可凭空从 D01 起跳）", () => {
    expect(computeDlg008ResumeStage([])).toBeNull();
    expect(computeDlg008ResumeStage(new Set())).toBeNull();
  });

  it.each([
    [["D00"], "D01"],
    [["D00", "D01"], "D02"],
    [["D00", "D01", "D02"], "D03"],
    [["D00", "D01", "D02", "D03"], "D04"],
    [["D00", "D01", "D02", "D03", "D04"], "D05"],
  ] as const)("已合格 %j → 精确下一阶段 %s（不越级、不提前）", (qualified, expected) => {
    expect(computeDlg008ResumeStage(qualified)).toBe(expected);
  });

  it("D00—D05 全部取得当前资格后无可续跑阶段", () => {
    expect(computeDlg008ResumeStage(["D00", "D01", "D02", "D03", "D04", "D05"])).toBeNull();
  });

  it("资格链出现缺口时只从缺口处续，不跳过未合格阶段", () => {
    // D02 已合格但 D01 未合格：只能从 D01 继续，不能越过 D01。
    expect(computeDlg008ResumeStage(["D00", "D02"])).toBe("D01");
    // D03 已合格但 D02 未合格：只能从 D02 继续。
    expect(computeDlg008ResumeStage(["D00", "D01", "D03"])).toBe("D02");
  });

  it("旧实现（取前置门非 CURRENT 的第一段）会给出高一阶段的错误建议，本用例固定正确口径", () => {
    // qualified={D00}: 旧逻辑返回 D02；正确值必须是 D01。
    expect(computeDlg008ResumeStage(["D00"])).not.toBe("D02");
    expect(computeDlg008ResumeStage(["D00"])).toBe("D01");
    // qualified={D00,D01}: 旧逻辑返回 D03；正确值必须是 D02。
    expect(computeDlg008ResumeStage(["D00", "D01"])).not.toBe("D03");
    expect(computeDlg008ResumeStage(["D00", "D01"])).toBe("D02");
  });
});

describe("DLG-008 失败责任阶段导航投影", () => {
  const failedD02 = {
    status: "HOLD",
    current_stage: "D02",
    terminal: {
      stage: "D02", gate_code: "G2", disposition: "HOLD",
      reason_code: "PRIVATE_D02_DELEGATION_SCOPE_INVALID", verification_error: null,
    },
  };

  it("RUNNING / PASS / 空读取不生成失败导航（不把运行中或已通过当失败）", () => {
    expect(projectDlg008FailureNavigation({
      production: { status: "RUNNING", current_stage: "D02", terminal: null }, qualifiedStages: [],
    })).toBeNull();
    expect(projectDlg008FailureNavigation({
      production: { status: "PASS", current_stage: "D05", terminal: { stage: "D05", gate_code: "G5", disposition: "PASS" } },
      qualifiedStages: ["D00", "D01", "D02", "D03", "D04", "D05"],
    })).toBeNull();
    expect(projectDlg008FailureNavigation({ production: null, qualifiedStages: ["D00"] })).toBeNull();
  });

  it("D02 失败且 D00/D01 当前合格：责任 D02/G2，可从 D02 同 Run 续跑", () => {
    const nav = projectDlg008FailureNavigation({ production: failedD02, qualifiedStages: ["D00", "D01"] });
    expect(nav).not.toBeNull();
    expect(nav!.stage).toBe("D02");
    expect(nav!.gate).toBe("G2");
    expect(nav!.responsibility).toBe(DLG008_STAGE_RESPONSIBILITY.D02);
    expect(nav!.reason_code).toBe("PRIVATE_D02_DELEGATION_SCOPE_INVALID");
    expect(nav!.missing_dependency).toContain("D02");
    expect(nav!.missing_dependency).toContain("G2");
    expect(nav!.remediation.resumable).toBe(true);
    expect(nav!.remediation.from_stage).toBe("D02");
    expect(nav!.remediation.blocked_reason).toBeNull();
    expect(nav!.recheck_conditions).toContain("G2");
  });

  it("D02 失败但 D01 尚未合格：不可从 D02 强续，只能从精确下一阶段 D01 继续", () => {
    const nav = projectDlg008FailureNavigation({ production: failedD02, qualifiedStages: ["D00"] });
    expect(nav!.remediation.resumable).toBe(false);
    expect(nav!.remediation.from_stage).toBe("D01");
    expect(nav!.remediation.blocked_reason).toBe("STAGE_NOT_NEXT");
    expect(nav!.missing_dependency).toContain("D01");
  });

  it("D00 失败且无任何当前 G0：不给 D01 续跑，要求走 D00 执行授权路径", () => {
    const nav = projectDlg008FailureNavigation({
      production: {
        status: "HOLD", current_stage: "D00",
        terminal: { stage: "D00", gate_code: "G0", disposition: "HOLD", reason_code: "CLOUD_DISPATCH_UNCLAIMED" },
      },
      qualifiedStages: [],
    });
    expect(nav!.remediation.resumable).toBe(false);
    expect(nav!.remediation.from_stage).toBeNull();
    expect(nav!.remediation.blocked_reason).toBe("D00_G0_NOT_CURRENT");
    expect(nav!.recheck_conditions).toContain("G0");
  });

  it("全部阶段已合格后的终态不再给出可续跑阶段（不凭空制造恢复入口）", () => {
    const nav = projectDlg008FailureNavigation({
      production: {
        status: "HOLD", current_stage: "D05",
        terminal: { stage: "D05", gate_code: "G5", disposition: "HOLD", reason_code: "INDEPENDENT_GATE_HOLD" },
      },
      qualifiedStages: ["D00", "D01", "D02", "D03", "D04", "D05"],
    });
    expect(nav!.remediation.resumable).toBe(false);
    expect(nav!.remediation.from_stage).toBeNull();
    expect(nav!.remediation.blocked_reason).toBe("NO_RESUMABLE_STAGE");
  });

  it("终态缺原因码时如实留空，不编造 PASS 或原因", () => {
    const nav = projectDlg008FailureNavigation({
      production: { status: "HOLD", current_stage: "D03", terminal: { stage: "D03", gate_code: null, disposition: "HOLD" } },
      qualifiedStages: ["D00", "D01", "D02"],
    });
    expect(nav!.reason_code).toBeNull();
    expect(nav!.verification_error).toBeNull();
    expect(nav!.gate).toBe("G3");
    expect(nav!.remediation.resumable).toBe(true);
    expect(nav!.remediation.from_stage).toBe("D03");
  });

  it("无终态时回落到 current_stage；阶段不可识别时不投影（不猜测失败阶段）", () => {
    const nav = projectDlg008FailureNavigation({
      production: { status: "FAILED", current_stage: "D01", terminal: null },
      qualifiedStages: ["D00"],
    });
    expect(nav!.stage).toBe("D01");
    expect(nav!.gate).toBe("G1");
    expect(nav!.disposition).toBe("FAILED");
    expect(projectDlg008FailureNavigation({
      production: { status: "HOLD", current_stage: "X99", terminal: { stage: "X99" } },
      qualifiedStages: ["D00"],
    })).toBeNull();
  });
});
