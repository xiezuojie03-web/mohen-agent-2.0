// 研究任务的服务端最小可执行动作投影（B3 §13.6.1 映射规则）。
// 只根据服务端已持久化的状态/回执推导，不由前端按钮推断；不提供没有真实服务支持的动作。
export interface ResearchTaskViewInput {
  status?: unknown;
  checkpoint?: unknown;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function parseCheckpoint(raw: unknown): Record<string, unknown> {
  if (typeof raw === "string") {
    try {
      return asRecord(JSON.parse(raw));
    } catch {
      return {};
    }
  }
  return asRecord(raw);
}

export type ResearchUserState = "PAUSED" | "STOPPED";

/** 用户主动 PAUSE/STOP（与系统 HOLD 分离；来自 checkpoint.userState，不由前端按钮推断）。 */
export function readResearchUserState(checkpoint: unknown): ResearchUserState | null {
  const state = parseCheckpoint(checkpoint).userState;
  return state === "PAUSED" || state === "STOPPED" ? state : null;
}

export function computeResearchNextAllowedActions(
  task: ResearchTaskViewInput,
  receipts: unknown,
): string[] {
  const status = typeof task.status === "string" ? task.status : "";
  const checkpoint = parseCheckpoint(task.checkpoint);
  const materialHold = asRecord(checkpoint.materialRead).state === "HOLD";

  if (status === "done") {
    if (materialHold) return ["return_anchor"];
    const hasDecision =
      checkpoint.decision != null &&
      typeof checkpoint.decision === "object" &&
      !Array.isArray(checkpoint.decision);
    const settled = Array.isArray(receipts) && receipts.some((item) => {
      const row = asRecord(item);
      return row.kind === "checkpoint" && row.status === "settled";
    });
    if (hasDecision && settled) return ["open_result", "return_anchor"];
    return ["return_anchor"];
  }
  if (status === "hold") return ["return_anchor"];
  // running 或未知状态：不提供任何可能触发副作用/费用的动作。
  return [];
}
