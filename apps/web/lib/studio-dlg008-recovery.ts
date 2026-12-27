// WP-G1-04 / DLG-008：失败回到责任阶段与同 Run/同 Root 恢复投影（纯函数，无副作用）。
// 依据：WP-G1-04 定点整改依据 §4.2、§5（G1-04-D 失败责任阶段导航、G1-04-E 阶段恢复）、
// 验收判据 6—8；B3 §11.5.11.3/7。只根据服务端已持久化的 Run/Gate 资格与终态推导，
// 不由前端按钮推断，不伪造 PASS，不把系统 HOLD 当作可跳过的用户暂停。

export type Dlg008Stage = "D00" | "D01" | "D02" | "D03" | "D04" | "D05";
export type Dlg008ResumeStage = "D01" | "D02" | "D03" | "D04" | "D05";

export const DLG008_STAGE_ORDER: readonly Dlg008Stage[] = ["D00", "D01", "D02", "D03", "D04", "D05"];

// 阶段 → 独立门。G(n) 由 D0n 阶段的独立门签发；回复必须重新核验该门为 CURRENT。
export const DLG008_STAGE_GATE: Record<Dlg008Stage, string> = {
  D00: "G0", D01: "G1", D02: "G2", D03: "G3", D04: "G4", D05: "G5",
};

// 失败责任节点（原 StudioWorkbench 文案，保留既有称呼，不新增产品语义）。
export const DLG008_STAGE_RESPONSIBILITY: Record<Dlg008Stage, string> = {
  D00: "D00 原件接收（来源版本 / G0）",
  D01: "D01 来源读取（G1）",
  D02: "D02 材料证据（G2）",
  D03: "D03 关系与主张（G3）",
  D04: "D04 发现与判断（G4）",
  D05: "D05 知识资格与发布准备（G5 独立签发）",
};

const isStage = (value: unknown): value is Dlg008Stage =>
  typeof value === "string" && (DLG008_STAGE_ORDER as readonly string[]).includes(value);

/**
 * 精确下一阶段：D01—D05 中「前置阶段已取得当前独立资格、本阶段尚未取得」的第一个阶段。
 * D00 尚未合格、或 D00—D05 全部已合格时返回 null（D00 走 D00 执行授权路径，不在此续跑）。
 * 不允许越过尚未合格的阶段（链式前缀判定，不跳级）。
 */
export function computeDlg008ResumeStage(qualifiedStages: Iterable<string>): Dlg008ResumeStage | null {
  const qualified = qualifiedStages instanceof Set || Array.isArray(qualifiedStages)
    ? new Set<string>(qualifiedStages as Iterable<string>)
    : new Set<string>(qualifiedStages);
  let nextIndex = 0;
  while (nextIndex < DLG008_STAGE_ORDER.length && qualified.has(DLG008_STAGE_ORDER[nextIndex])) nextIndex += 1;
  // D00 未取得当前 G0 资格：没有可续跑的 D0n（不可凭空从 D01 起跳）。
  if (nextIndex === 0) return null;
  // D00—D05 全部取得当前资格：本运行已无可续跑阶段。
  if (nextIndex >= DLG008_STAGE_ORDER.length) return null;
  return DLG008_STAGE_ORDER[nextIndex] as Dlg008ResumeStage;
}

export interface Dlg008ProductionReadback {
  status?: unknown;
  current_stage?: unknown;
  terminal?: {
    stage?: unknown;
    gate_code?: unknown;
    disposition?: unknown;
    reason_code?: unknown;
    verification_error?: unknown;
  } | null;
}

export interface Dlg008FailureNavigation {
  stage: Dlg008Stage;
  gate: string;
  disposition: string;
  reason_code: string | null;
  verification_error: string | null;
  responsibility: string;
  missing_dependency: string;
  remediation: {
    resumable: boolean;
    from_stage: Dlg008ResumeStage | null;
    action: string;
    blocked_reason: string | null;
  };
  recheck_conditions: string;
}

/**
 * 把真实生产终态（非 RUNNING / 非 PASS）投影为责任阶段、门、缺失依赖、补正动作与重新核验条件。
 * 无终态或无阶段证据时返回 null，不以任何猜测冒充失败原因。
 */
export function projectDlg008FailureNavigation(input: {
  production: Dlg008ProductionReadback | null | undefined;
  qualifiedStages: Iterable<string>;
  d00AuthorizationStatus?: string | null;
}): Dlg008FailureNavigation | null {
  const production = input.production;
  if (!production || typeof production !== "object") return null;
  const status = typeof production.status === "string" ? production.status : "";
  if (status === "RUNNING" || status === "PASS") return null;
  const terminal = production.terminal && typeof production.terminal === "object" ? production.terminal : null;
  const rawStage = terminal?.stage ?? production.current_stage;
  if (!isStage(rawStage)) return null;
  const stage: Dlg008Stage = rawStage;
  const gate = typeof terminal?.gate_code === "string" && terminal.gate_code
    ? terminal.gate_code
    : DLG008_STAGE_GATE[stage];
  const disposition = typeof terminal?.disposition === "string" && terminal.disposition
    ? terminal.disposition
    : status || "未确认";
  const reasonCode = typeof terminal?.reason_code === "string" && terminal.reason_code ? terminal.reason_code : null;
  const verificationError = typeof terminal?.verification_error === "string" && terminal.verification_error
    ? terminal.verification_error
    : null;
  const qualified = new Set<string>(input.qualifiedStages as Iterable<string>);
  const resumeStage = computeDlg008ResumeStage(qualified);
  const d00Qualified = qualified.has("D00");

  let missingDependency: string;
  if (resumeStage === stage) {
    missingDependency = `阶段 ${stage} 的独立门（${gate}）当前不是 CURRENT 合格；该门重新签发前不能推进下一阶段。`;
  } else if (!d00Qualified) {
    missingDependency = "D00 尚未取得当前 G0 独立资格：同 Run 不可跳过 D00。";
  } else if (resumeStage === null) {
    missingDependency = "本运行已无可续跑阶段（已到 D05 或前置门不是 CURRENT）。";
  } else {
    missingDependency = `当前可续跑的精确阶段是 ${resumeStage}，不是 ${stage}；不得越级或跳阶段。`;
  }

  let remediation: Dlg008FailureNavigation["remediation"];
  if (resumeStage === stage) {
    remediation = {
      resumable: true,
      from_stage: resumeStage,
      action: `补正该失败原因后，从 ${stage} 继续本次运行（复用本次预算，不新建任务/运行）。`,
      blocked_reason: null,
    };
  } else if (!d00Qualified) {
    remediation = {
      resumable: false,
      from_stage: null,
      action: "先按 D00 执行授权路径重新申请并完成原件接收；取得 G0 后才可继续 D01。",
      blocked_reason: "D00_G0_NOT_CURRENT",
    };
  } else if (resumeStage === null) {
    remediation = {
      resumable: false,
      from_stage: null,
      action: "本运行已无可续跑阶段；补正后如需继续，须按新的授权重新发起。",
      blocked_reason: "NO_RESUMABLE_STAGE",
    };
  } else {
    remediation = {
      resumable: false,
      from_stage: resumeStage,
      action: `该阶段当前不可续跑；请从 ${resumeStage} 继续。`,
      blocked_reason: "STAGE_NOT_NEXT",
    };
  }

  return {
    stage,
    gate,
    disposition,
    reason_code: reasonCode,
    verification_error: verificationError,
    responsibility: DLG008_STAGE_RESPONSIBILITY[stage],
    missing_dependency: missingDependency,
    remediation,
    recheck_conditions: `补正后须由独立门重新签发 ${gate} 为 CURRENT，并只推进精确下一阶段；不得越过 G0—G5、不得重复结算。`,
  };
}
