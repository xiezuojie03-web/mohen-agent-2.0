// G-05 宿主状态载体（纯 TS）：只承载，不产生。
// 真实 ContextEnvelope / TaskReceipt 由专业授权门 P1-02 之后的 Runtime 接线产生；
// Live 接线前恒为 NOT_CONNECTED 且 envelope/receipt 为 null，绝不自行构造事件或回执，
// 也不另建第二套任务状态机（真实状态复用体验合同 §9.3 的 TaskReceipt 层级）。
// DEMO 模式由本地确定性 DemoMohenAdapter 驱动，所有产出带 simulated 标记。
import type {
  CheckpointRef,
  ContextEnvelopeV1,
  MohenConnection,
  MohenVisibleState,
  TaskReceipt,
  TaskReceiptState,
  WorkfaceId,
} from "./types";
import { visibleStateForReceipt } from "./demo/DemoMohenAdapter";

export type HostConnection = MohenConnection;

/** 面板呈现方式：浮动浮层（低干扰）或与工作舞台并列（桌面协作）。 */
export type HostPresentation = "overlay" | "docked";

/** 支持并列协作的工作面（B3 §11.2：EXP/Studio/WATCH 桌面端并列；HOME/Admin/Personal 低干扰）。 */
export const DOCKED_SURFACES: ReadonlySet<WorkfaceId> = new Set<WorkfaceId>(["exp", "studio", "watch"]);

export function isDockedSurface(surface: WorkfaceId | null): boolean {
  return surface != null && DOCKED_SURFACES.has(surface);
}

export interface HostState {
  mode: "LIVE" | "DEMO";
  connection: HostConnection;
  visibleState: MohenVisibleState;
  envelope: ContextEnvelopeV1 | null;
  receipt: TaskReceipt | null;
  checkpoint: CheckpointRef | null;
  activeSurface: WorkfaceId | null;
  lastError: string | null;
}

export function createInitialHostState(): HostState {
  return {
    mode: "LIVE",
    connection: "NOT_CONNECTED",
    visibleState: "QUIET",
    envelope: null,
    receipt: null,
    checkpoint: null,
    activeSurface: null,
    lastError: null,
  };
}

/**
 * 可见状态推导（§11.2 十态 + 诚实连接态，纯函数便于测试）。
 * 顺序即优先级：
 *   1. 用户主动展开 → OPEN（浮动）或 COLLABORATING（并列）。
 *   2. 有 TaskReceipt（Demo 模拟或 Live 真实研究回执）→ 按回执状态派生。
 *   3. Live 无任务 → QUIET（不伪造 RUNNING/COMPLETED）。
 *   4. Demo 轻提示 → HINT（仅由主动提示开关 autoHint 控制；MOH-005/PD-03：静音只控制音频输出，
 *      不关闭视觉提示）。
 */
export function computeMohenVisibleState(input: {
  mode: "LIVE" | "DEMO";
  open: boolean;
  presentation: HostPresentation;
  taskState: TaskReceiptState | null;
  /** 仅音频输出静音（MOH-005）；不影响视觉轻提示。 */
  muted: boolean;
  autoHint: boolean;
  hint: string | null;
}): MohenVisibleState {
  if (input.open) {
    return input.presentation === "docked" ? "COLLABORATING" : "OPEN";
  }
  if (input.taskState) return visibleStateForReceipt(input.taskState);
  if (input.mode === "LIVE") return "QUIET";
  if (input.autoHint && input.hint) return "HINT";
  return "QUIET";
}
