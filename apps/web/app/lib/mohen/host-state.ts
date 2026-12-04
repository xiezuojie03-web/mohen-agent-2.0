// G-05 宿主状态载体（纯 TS）：只承载，不产生。
// 真实 ContextEnvelope / TaskReceipt 由专业授权门 P1-02 之后的 Runtime 接线产生；
// 本模块载体字段在接线前恒为 null / DISCONNECTED，绝不自行构造事件或回执，
// 也不另建第二套任务状态机（真实状态复用体验合同 §9.3 的 TaskReceipt 层级）。
export type HostConnection = "DISCONNECTED";

export interface ContextEnvelopeCarrier {
  taskId: string | null;
  taskPhase: string | null;
  summary: string | null;
}

export interface TaskReceiptCarrier {
  receiptId: string | null;
  state: string | null;
}

export interface HostState {
  connection: HostConnection;
  envelope: ContextEnvelopeCarrier;
  receipt: TaskReceiptCarrier;
}

export function createInitialHostState(): HostState {
  return {
    connection: "DISCONNECTED",
    envelope: { taskId: null, taskPhase: null, summary: null },
    receipt: { receiptId: null, state: null },
  };
}
