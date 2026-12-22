// 墨痕全局协作类型合同（B3 V1.5 §13.1 / EXPERIENCE §9.3 / AGENT §7 / AGENT_PRO 回执层级）
// 语义Owner划分（不得混同）：
//   ContextEnvelope + TaskReceipt           → EXPERIENCE_CONTRACT（体验合同）
//   Agent Context Projection                 → AGENT_CONTRACT（从ContextEnvelope按权限过滤后的最小投影）
//   DelegationEnvelope / ExecutionReceipt / Checkpoint → AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT
//   API 传输                                 → API_TOOL_CONTRACT
// 本模块只承载前端类型与本地Demo运行状态；不是权限凭据，不拥有上述真源。

export const WORKFACE_IDS = ["home", "exp", "studio", "watch", "personal", "admin"] as const;
export type WorkfaceId = (typeof WORKFACE_IDS)[number];

export const WORKFACE_LABELS: Record<WorkfaceId, string> = {
  home: "首页 HOME",
  exp: "探索 EXP",
  studio: "创作 Studio",
  watch: "观看 WATCH",
  personal: "个人空间 Personal Space",
  admin: "运营管理 Admin",
};

/** 四种数据模式（B3 §12.1）：LIVE/DEMO/MOCK/PREVIEW。 */
export type DataMode = "LIVE" | "DEMO" | "MOCK" | "PREVIEW";

/** 统一TypedRef（B3 §13.1）：不允许裸字符串作为跨工作面对象引用。 */
export interface TypedRefV1 {
  dataMode: DataMode;
  /** 必须来自注册类型表（如 project / work_revision / entity / exploration_session…）。 */
  type: string;
  /** DEMO 必须使用 demo: 命名空间；LIVE 必须符合该类型主键格式。 */
  id: string;
  /** 可修订对象必填。 */
  revision?: string;
  sourceSurface?: WorkfaceId;
}

/** ReturnAnchorV1（B3 §13.1）：仅允许站内安全路径；不构成权限或资格。 */
export interface ReturnAnchorV1 {
  surface: WorkfaceId;
  path: string;
  viewKey?: string;
  cardId?: string;
  cursor?: string;
  scrollOffset?: number;
  selectedRef?: TypedRefV1;
  panelState?: "open" | "closed";
}

/** ContextEnvelopeV1（B3 §13.1 逐字段）：只携带最小必要上下文；不是权限Token。 */
export interface ContextEnvelopeV1 {
  schemaVersion: 1;
  envelopeId: string;
  correlationId: string;
  sourceSurface: WorkfaceId;
  targetSurface: WorkfaceId;
  actorRef: TypedRefV1;
  sessionRef?: TypedRefV1;
  intent: string;
  purpose: string;
  scope: string[];
  objectRefs: TypedRefV1[];
  sourceRefs: TypedRefV1[];
  evidenceRefs: TypedRefV1[];
  returnAnchor: ReturnAnchorV1;
  contextVersion: number;
  expiresAt: string;
  invalidatedAt: string | null;
}

/** TaskReceipt 状态（EXPERIENCE §9.3 十二态，逐字保留）。 */
export const TASK_RECEIPT_STATES = [
  "DRAFT",
  "AWAITING_USER_CONFIRMATION",
  "QUEUED",
  "RUNNING",
  "WAITING_INPUT",
  "BLOCKED",
  "PARTIAL",
  "COMPLETED",
  "STOPPED",
  "CANCELLED",
  "FAILED",
  "AUTHORIZATION_REVOKED",
] as const;
export type TaskReceiptState = (typeof TASK_RECEIPT_STATES)[number];

/** ExecutionReceipt 引用（AGENT_PRO 对象）：不得与 TaskReceipt 混同。 */
export interface ExecutionReceiptRef {
  receiptId: string;
  kind: "m5_execution" | "demo_execution";
  ref: string;
  state: string;
  /** Demo 回执必须持续标记；不得显示成正式执行结果。 */
  simulated: boolean;
}

/** Checkpoint 引用（AGENT_PRO 对象）：断点恢复信息，不代表任务完成。 */
export interface CheckpointRef {
  checkpointId: string;
  kind: "m5_checkpoint" | "demo_checkpoint";
  ref: string;
  simulated: boolean;
}

/** 用户可理解的任务回执投影（EXPERIENCE §9.3 TaskReceipt 语义）。 */
export interface TaskReceipt {
  schemaVersion: 1;
  taskId: string;
  surface: WorkfaceId;
  state: TaskReceiptState;
  title: string;
  /** 当前进展摘要。 */
  progress?: string;
  /** BLOCKED 时：明确阻塞原因、责任和解除条件。 */
  blockedReason?: string;
  nextAllowedActions: string[];
  executionReceiptRefs: ExecutionReceiptRef[];
  checkpointRef: CheckpointRef | null;
  resultRefs: TypedRefV1[];
  /** Demo/Mock 回执必须持续标记；无回执不得显示为完成。 */
  simulated: boolean;
  createdAt: string;
  updatedAt: string;
}

/** 面板消息（Demo 使用确定性Mock；Live 接线前不产生消息）。 */
export interface AgentMessage {
  id: string;
  role: "user" | "mohen";
  kind: "text" | "suggestion" | "confirmation_request" | "receipt" | "result" | "error";
  text: string;
  simulated: boolean;
  createdAt: string;
}

/** Agent 建议：不得把建议自动变成用户决定。 */
export interface Proposal {
  proposalId: string;
  title: string;
  summary: string;
  /** 影响范围：提交/发布/授权/分享/撤回/付费执行/个人兴趣确认等必须显示。 */
  impactScope: string[];
  requiresConfirmation: boolean;
}

/** 允许的体验动作（EXPERIENCE §3 合法语义Action 的受控子集，供确认/任务控制使用）。 */
export const EXPERIENCE_ACTION_TYPES = [
  "confirm",
  "reject",
  "open_result",
  "return_anchor",
  "continue",
  "pause",
  "resume",
  "cancel",
  "retry",
] as const;
export type ExperienceActionType = (typeof EXPERIENCE_ACTION_TYPES)[number];

/** MoHen 可见状态（B3 §11.2 十态）。 */
export const MOHEN_VISIBLE_STATES = [
  "QUIET",
  "HINT",
  "OPEN",
  "COLLABORATING",
  "WAITING_CONFIRMATION",
  "RUNNING",
  "WAITING_INPUT",
  "BLOCKED",
  "RESULT",
  "ERROR",
] as const;
export type MohenVisibleState = (typeof MOHEN_VISIBLE_STATES)[number];

/**
 * 连接状态（§11.2 诚实态）：
 * 没有Runtime事件时必须是 NOT_CONNECTED/HOLD，不得显示 RUNNING 或 COMPLETED。
 * DEMO_ADAPTER 只代表本地确定性Mock适配器，不代表真实Agent Runtime或Provider已运行。
 * LIVE_TASK 表示已接入既有 M5 研究任务 Route（STC06-HOST-20261222）；不等同任何单次任务成功。
 */
export type MohenConnection = "NOT_CONNECTED" | "HOLD" | "DEMO_ADAPTER" | "LIVE_TASK";

/** 工作面提供给唯一宿主的最小情境（C-06：工作面只供最小情境，不建第二任务真源）。 */
export interface WorkfaceContext {
  surface: WorkfaceId;
  label: string;
  typedObjectRefs: TypedRefV1[];
  /** 当前焦点的来源引用（与 ContextEnvelopeV1.sourceRefs 同义；不含原件字节）。 */
  sourceRefs?: TypedRefV1[];
  /** 当前焦点的证据引用（与 ContextEnvelopeV1.evidenceRefs 同义）。 */
  evidenceRefs?: TypedRefV1[];
  projectRef?: TypedRefV1;
  taskRef?: TypedRefV1;
  intent?: string;
  purpose?: string;
  scope?: string[];
  returnAnchor: ReturnAnchorV1;
  updatedAt: string;
}

/** DemoActor（B3 §12.2）：不映射public.users，不获得真实权限。 */
export const DEMO_ACTOR_ROLES = [
  "demo:owner",
  "demo:creator",
  "demo:reviewer",
  "demo:operator",
  "demo:reader",
] as const;
export type DemoActorRole = (typeof DEMO_ACTOR_ROLES)[number];

/** 演示交接记录：仅在DemoSession内保存，用于跨面继承与来源线索展示。 */
export interface DemoHandoffRecord {
  at: string;
  envelope: ContextEnvelopeV1;
}
