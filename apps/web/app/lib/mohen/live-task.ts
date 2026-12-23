// 全局墨痕 Live 任务接线（B3 §13.6.1，STC06-HOST-20261222）。
// 只做「既有 M5 研究任务」的最小投影与请求构造，不新建任务/回执/消息真源：
//   - 创建委托复用 POST /api/studio/research-tasks（请求字段沿用当前 Route）；
//   - 状态/事件/回执读取复用 GET /api/studio/research-tasks/{id}/status|events；
//   - 项目绑定复用 POST /api/studio/projects（仅 Studio 工作面、经用户确认后）。
// ContextEnvelope 不是权限凭据；服务端从可信 Session 重新派生身份与范围。
import {
  EXPERIENCE_ACTION_TYPES,
  WORKFACE_LABELS,
  type AgentMessage,
  type CheckpointRef,
  type ExecutionReceiptRef,
  type Proposal,
  type TaskReceipt,
  type TaskReceiptState,
  type TypedRefV1,
  type WorkfaceContext,
  type WorkfaceId,
} from "./types";

export const LIVE_ENDPOINTS = {
  projects: "/api/studio/projects",
  createResearchTask: "/api/studio/research-tasks",
  taskStatus: (taskId: string) => `/api/studio/research-tasks/${encodeURIComponent(taskId)}/status`,
  taskEvents: (taskId: string) => `/api/studio/research-tasks/${encodeURIComponent(taskId)}/events`,
} as const;

/** 研究委托 topic 与 Studio 页面既有表单一致（server 端 resolveTopic 解析）。 */
export const LIVE_RESEARCH_TOPIC = "generic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isLiveUuid(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value);
}

/** 生成一次性幂等键（UUID）。同一请求体重试时必须复用同一键。 */
export function newLiveIdempotencyKey(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") return globalThis.crypto.randomUUID();
  // 仅用于测试/旧环境回退；格式保持 UUID，服务端按普通 UUID 校验。
  const hex = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20)}`;
}

export function truncateLiveText(text: string, limit: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= limit) return clean;
  return `${clean.slice(0, Math.max(1, limit - 1))}…`;
}

/**
 * 当前工作面是否具备合法委托情境。
 * 不在前端猜测项目、不借用其他工作面权限：只有 Studio 工作面可按既有项目入口
 * 在用户确认后建立项目；其他工作面必须有本人项目绑定（当前适配器未提供时拒绝）。
 */
export function liveDelegationBlockReason(
  context: WorkfaceContext | null,
  surface: WorkfaceId | null,
): string | null {
  if (!surface || !context) {
    return "当前页面还没有向墨痕提供工作面情境，暂不能提交研究委托。";
  }
  const projectRef = context.projectRef;
  if (
    projectRef &&
    projectRef.dataMode === "LIVE" &&
    projectRef.type === "project" &&
    isLiveUuid(projectRef.id)
  ) {
    return null;
  }
  if (surface === "studio") return null;
  return `当前工作面（${WORKFACE_LABELS[surface]}）没有绑定本人的研究项目；请先到 Studio 选择或新建研究项目。墨痕不会猜测项目，也不会借用其他工作面的权限。`;
}

export function livePreviewProposal(input: {
  text: string;
  surface: WorkfaceId;
  projectId: string | null;
}): Proposal {
  const summary = truncateLiveText(input.text, 80);
  const impactScope = [
    input.projectId
      ? `在本人研究项目 ${input.projectId} 内创建研究委托`
      : "在 Studio 建立本次研究底稿（项目）并绑定为本人所有",
    "调用既有 M5 研究任务与受控研究模型/检索（受预算与既有外发同意边界约束）",
    "写入研究任务、事件与回执记录（不复用演示数据，不产生第二任务引擎）",
  ];
  return {
    proposalId: `live:confirm:${input.surface}`,
    title: "确认提交真实研究委托",
    summary: `将就「${summary}」提交一条真实研究任务；未经你确认不会发送或计费。`,
    impactScope,
    requiresConfirmation: true,
  };
}

/** 构造既有 POST /api/studio/research-tasks 请求体（最小字段，沿用当前 Route）。 */
export function buildLiveResearchTaskBody(input: {
  text: string;
  projectId: string;
  idempotencyKey: string;
}): { prompt: string; topic: string; project_id: string; idempotency_key: string } {
  if (!input.text.trim()) throw new Error("LIVE_PROMPT_REQUIRED");
  if (!isLiveUuid(input.projectId)) throw new Error("LIVE_PROJECT_ID_REQUIRED");
  if (!isLiveUuid(input.idempotencyKey)) throw new Error("LIVE_IDEMPOTENCY_KEY_REQUIRED");
  return {
    prompt: input.text.trim(),
    topic: LIVE_RESEARCH_TOPIC,
    project_id: input.projectId,
    idempotency_key: input.idempotencyKey,
  };
}

/** 新建研究项目的请求体（与 StudioWorkbench.ensureProject 既有语义一致）。 */
export function buildLiveProjectBody(input: { text: string; projectId: string }): {
  project_id: string;
  title: string;
  scope: { auto_created: true };
} {
  if (!isLiveUuid(input.projectId)) throw new Error("LIVE_PROJECT_ID_REQUIRED");
  const title = truncateLiveText(input.text, 40) || "未命名创作";
  return { project_id: input.projectId, title, scope: { auto_created: true } };
}

export interface LiveTaskStatusTask {
  task_id?: unknown;
  topic?: unknown;
  prompt?: unknown;
  status?: unknown;
  checkpoint?: unknown;
  created_at?: unknown;
  updated_at?: unknown;
}

export interface LiveTaskReceiptRow {
  receipt_id?: unknown;
  kind?: unknown;
  stage?: unknown;
  tool_id?: unknown;
  cost?: unknown;
  status?: unknown;
  created_at?: unknown;
}

export interface LiveTaskStatusPayload {
  ok?: unknown;
  reason?: unknown;
  task?: LiveTaskStatusTask | null;
  receipts?: unknown;
  next_allowed_actions?: unknown;
  user_state?: unknown;
}

export interface LiveTaskEventRow {
  id?: unknown;
  stage?: unknown;
  event?: unknown;
  payload?: unknown;
  created_at?: unknown;
}

export interface LiveTaskEventsPayload {
  ok?: unknown;
  events?: unknown;
}

export interface LiveTaskDerivedView {
  receipt: TaskReceipt;
  messages: AgentMessage[];
}

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as UnknownRecord) : {};
}

function parseCheckpoint(raw: unknown): UnknownRecord {
  if (typeof raw === "string") {
    try {
      return asRecord(JSON.parse(raw));
    } catch {
      return {};
    }
  }
  return asRecord(raw);
}

function stringPayload(payload: unknown): UnknownRecord {
  if (typeof payload === "string") {
    try {
      return asRecord(JSON.parse(payload));
    } catch {
      return {};
    }
  }
  return asRecord(payload);
}

const HOLD_REASON_TEXT: Record<string, string> = {
  brief_asset_pending: "研究底稿尚未保存，任务停在起始检查点。",
  brief_asset_persistence_failed: "研究底稿保存失败，任务已暂停。",
  brief_asset_persistence_unavailable: "研究底稿暂存服务不可用，任务已暂停。",
  research_prerequisites: "研究前提尚未满足，任务已暂停。",
  budget: "研究预算不足或超出上限，任务已暂停。",
  execution_uncertain: "外部执行结果尚未确认，需先对账，不能直接重试。",
  receipt_uncertain: "执行回执未能确认写入，需先对账，不能直接重试。",
  research_failed_review_required: "研究执行失败或结果未知，需人工核对后再决定。",
  reconciliation_required: "存在未对账的执行/费用记录，必须先对账。",
  resume_step_checkpoint_required: "当前检查点不满足续跑条件。",
};

const MISSING_REQUIREMENT_TEXT: Record<string, string> = {
  REAL_PROVIDER_UNAVAILABLE: "研究模型尚未接通",
  SOURCE_ACQUISITION_UNAVAILABLE: "合法来源获取服务尚未接通",
  AGENT_QUALIFICATION_CONTEXT_REQUIRED: "当前研究用途的知识读取资格尚未配置",
  PERSISTENT_TOOL_LEDGER_REQUIRED: "需要持久研究委托与预算核准",
  PROVIDER_UNDERSTANDING_NOT_VERIFIED: "研究模型未返回可核实的理解结果",
  SOURCE_OR_QUALIFICATION_UNAVAILABLE: "来源获取或当前知识资格服务暂时不可用",
  STUDIO_PROJECT_READ_CONTEXT_REQUIRED: "缺少项目读取上下文",
};

const MATERIAL_HOLD_TEXT: Record<string, string> = {
  UNREVALIDATED_RESEARCH_RESULT: "研究结果尚未经过当前材料复核",
  CURRENT_MATERIAL_AUTHORITY_UNAVAILABLE: "当前材料读取资格不可用",
  MATERIAL_REVOKED_OR_CHANGED: "部分材料已被撤回或内容已变化",
  MATERIAL_BASIS_REQUIRED: "结果缺少可核验的材料依据",
  QUALIFICATION_CONTEXT_REQUIRED: "知识读取资格上下文未配置",
  QUALIFIED_READ_UNAVAILABLE: "合格知识读取服务暂不可用",
  INVALID_MATERIAL_REFERENCE: "材料引用无效",
  PROJECT_READ_CONTEXT_REQUIRED: "缺少项目读取上下文",
};

function describeHold(checkpoint: UnknownRecord): string {
  const holdReason = typeof checkpoint.holdReason === "string" ? checkpoint.holdReason : "";
  const parts: string[] = [];
  const base = HOLD_REASON_TEXT[holdReason];
  if (base) parts.push(base);
  else if (holdReason) parts.push(`任务暂停（${holdReason}）。`);
  else parts.push("任务已暂停，等待前提条件满足。");

  const materialRead = asRecord(checkpoint.materialRead);
  if (materialRead.state === "HOLD") {
    const reason = typeof materialRead.reason === "string" ? materialRead.reason : "";
    const text = MATERIAL_HOLD_TEXT[reason];
    if (text) parts.push(`材料状态：${text}。`);
  }
  const missing = Array.isArray(checkpoint.missingRequirements)
    ? checkpoint.missingRequirements.filter((item): item is string => typeof item === "string")
    : [];
  if (missing.length > 0) {
    const described = missing.map((code) => MISSING_REQUIREMENT_TEXT[code] ?? code);
    parts.push(`缺少前提：${described.join("、")}。`);
  }
  const settlement = checkpoint.settlement;
  if (typeof settlement === "string" && settlement) parts.push(`结算：${settlement}`);
  return parts.join(" ");
}

function describeEvent(event: LiveTaskEventRow): string | null {
  const name = typeof event.event === "string" ? event.event : "";
  const payload = stringPayload(event.payload);
  const prompt = typeof payload.prompt === "string" ? truncateLiveText(payload.prompt, 48) : "";
  switch (name) {
    case "task_created":
      return prompt ? `委托已受理并保存：${prompt}` : "委托已受理并保存。";
    case "brief_asset_saved":
      return "研究底稿已保存为不可变资产。";
    case "research_started":
      return "研究任务开始：理解委托并检索合格材料。";
    case "retrieved": {
      const materials = typeof payload.materials === "number" ? payload.materials : null;
      return materials === null ? "已完成材料检索。" : `已检索材料 ${materials} 条。`;
    }
    case "research_done":
      return typeof payload.verdict === "string" ? `研究返回结果（${payload.verdict}）。` : "研究返回结果。";
    case "prerequisites_hold":
      return "研究前提未满足，任务转入 HOLD。";
    case "budget_hold":
      return "预算不足，任务转入 HOLD。";
    case "budget_hold_resumed":
      return "预算补充后已恢复。";
    case "message_appended":
      return "已追加新的研究追问。";
    case "resumed":
      return "已从持久检查点恢复原任务。";
    case "user_paused":
      return "你已暂停该研究任务；恢复前不会继续执行，也不会自动重启。";
    case "user_stopped":
      return "你已停止该研究任务；它不会自动重启，历史、回执与检查点保留。";
    case "production_resume_dispatched":
      return "已派发受控生产续跑。";
    case "production_resume_failed":
      return "受控生产续跑派发失败。";
    default:
      return name ? `事件：${name}` : null;
  }
}

function isSettledJobReceipt(receipt: LiveTaskReceiptRow): boolean {
  return receipt.kind === "checkpoint" && receipt.status === "settled";
}

function receiptRows(value: unknown): LiveTaskReceiptRow[] {
  if (!Array.isArray(value)) return [];
  const rows: LiveTaskReceiptRow[] = [];
  for (const item of value) {
    const row = asRecord(item);
    if (typeof row.receipt_id === "string" && isLiveUuid(row.receipt_id)) {
      rows.push(row as LiveTaskReceiptRow);
    }
  }
  return rows;
}

function eventRows(value: unknown): LiveTaskEventRow[] {
  if (!Array.isArray(value)) return [];
  const rows: LiveTaskEventRow[] = [];
  for (const item of value) {
    const row = asRecord(item);
    if (typeof row.id === "string" || typeof row.event === "string") rows.push(row as LiveTaskEventRow);
  }
  return rows;
}

function serverAllowedActions(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const allowed = new Set<string>(EXPERIENCE_ACTION_TYPES);
  return value.filter((item): item is string => typeof item === "string" && allowed.has(item));
}

function briefResultRefs(checkpoint: UnknownRecord): TypedRefV1[] {
  const studio = asRecord(checkpoint.studio);
  const brief = asRecord(studio.brief_asset_ref);
  const assetId = brief.asset_id;
  const revisionId = brief.revision_id;
  if (!isLiveUuid(assetId) || !isLiveUuid(revisionId)) return [];
  return [
    {
      dataMode: "LIVE",
      type: "research_brief",
      id: assetId,
      revision: revisionId,
      sourceSurface: "studio",
    },
  ];
}

function materialCount(checkpoint: UnknownRecord): number | null {
  const decision = asRecord(checkpoint.decision);
  if (!Array.isArray(decision.materials)) return null;
  return decision.materials.length;
}

/**
 * 把既有研究任务状态/事件/回执投影成面板 TaskReceipt（§13.6.1 映射规则）。
 * 只读真实字段；未知或冲突状态落到 BLOCKED 并保留原因，绝不推断完成。
 */
export function deriveLiveTaskView(input: {
  taskId: string;
  surface: WorkfaceId;
  status: LiveTaskStatusPayload | null;
  events?: LiveTaskEventsPayload | null;
}): LiveTaskDerivedView | null {
  if (!isLiveUuid(input.taskId)) return null;
  const status = input.status;
  if (!status || status.ok !== true) return null;
  const task = asRecord(status.task);
  const returnedId = task.task_id;
  if (typeof returnedId !== "string" || returnedId !== input.taskId) return null;

  const checkpoint = parseCheckpoint(task.checkpoint);
  const receipts = receiptRows(status.receipts);
  const rawStatus = typeof task.status === "string" ? task.status : "";
  const materialRead = asRecord(checkpoint.materialRead);
  const materialHold = materialRead.state === "HOLD";
  const hasDecision = checkpoint.decision != null && typeof checkpoint.decision === "object" && !Array.isArray(checkpoint.decision);
  const degraded = checkpoint.degraded === true;
  const prompt = typeof task.prompt === "string" ? task.prompt : "";

  const rawUserState = checkpoint.userState ?? status.user_state;
  const userState = rawUserState === "STOPPED" || rawUserState === "PAUSED" ? rawUserState : null;

  let state: TaskReceiptState;
  let progress: string | undefined;
  let blockedReason: string | undefined;

  if (userState === "STOPPED") {
    state = "STOPPED";
    progress = "你已停止该研究任务；它不会自动重启，历史、回执与检查点保留。";
  } else if (userState === "PAUSED") {
    state = "WAITING_INPUT";
    progress = "你已暂停该研究任务；恢复前不会继续执行，也不会自动重启。";
  } else if (rawStatus === "running") {
    state = "RUNNING";
    progress = "任务正在由既有 M5 研究链执行。";
  } else if (rawStatus === "hold") {
    if (materialHold) {
      state = "WAITING_INPUT";
      progress = describeHold(checkpoint);
    } else {
      state = "BLOCKED";
      blockedReason = describeHold(checkpoint);
    }
  } else if (rawStatus === "done") {
    if (materialHold) {
      state = "WAITING_INPUT";
      progress = `原委托已完成查找，但材料仍待核验：${describeHold(checkpoint)} 可在 Studio 选择来源或补充原件后再读回结果。`;
    } else if (hasDecision) {
      const materials = materialCount(checkpoint);
      const settledReceipt = receipts.some(isSettledJobReceipt);
      if (settledReceipt) {
        state = "COMPLETED";
        progress = `研究结果已返回：${materials ?? "若干"} 条可读材料${degraded ? "（降级）" : ""}。`;
      } else {
        state = "PARTIAL";
        progress = `研究结果已保存（${materials ?? "若干"} 条材料），但执行回执尚未核实，暂不标记完成。`;
      }
    } else {
      state = "BLOCKED";
      blockedReason = "任务已结束，但没有可回读的研究结果。";
    }
  } else {
    state = "BLOCKED";
    blockedReason = `未知任务状态：${rawStatus || "未返回"}`;
  }

  const checkpointRows = receipts.filter((row) => row.kind === "checkpoint");
  const checkpointRow = checkpointRows.length > 0 ? checkpointRows[checkpointRows.length - 1] : null;
  const checkpointRef: CheckpointRef | null = checkpointRow
    ? {
        checkpointId: String(checkpointRow.receipt_id),
        kind: "m5_checkpoint",
        ref: `study_asset_receipts/${String(checkpointRow.receipt_id)}`,
        simulated: false,
      }
    : null;

  // 研究任务当前不产生 studio.execution_receipts；不得把研究事件或 HTTP 响应当作执行回执。
  const executionReceiptRefs: ExecutionReceiptRef[] = [];

  const createdAt = typeof task.created_at === "string" && task.created_at
    ? task.created_at
    : new Date(0).toISOString();
  const updatedAt = typeof task.updated_at === "string" && task.updated_at
    ? task.updated_at
    : createdAt;

  const receipt: TaskReceipt = {
    schemaVersion: 1,
    taskId: input.taskId,
    surface: input.surface,
    state,
    title: prompt ? `研究委托：${truncateLiveText(prompt, 48)}` : `研究任务 ${input.taskId.slice(0, 8)}`,
    progress,
    blockedReason,
    nextAllowedActions: serverAllowedActions(status.next_allowed_actions),
    executionReceiptRefs,
    checkpointRef,
    resultRefs: briefResultRefs(checkpoint),
    simulated: false,
    createdAt,
    updatedAt,
  };

  const messages: AgentMessage[] = [];
  if (prompt.trim()) {
    messages.push({
      id: `user:${input.taskId}`,
      role: "user",
      kind: "text",
      text: prompt,
      simulated: false,
      createdAt,
    });
  }
  for (const event of eventRows(input.events?.events)) {
    const text = describeEvent(event);
    if (!text) continue;
    const eventName = typeof event.event === "string" ? event.event : "";
    messages.push({
      id: typeof event.id === "string" ? `event:${event.id}` : `event:${messages.length}`,
      role: "mohen",
      kind: eventName === "research_done" ? "receipt" : "text",
      text,
      simulated: false,
      createdAt: typeof event.created_at === "string" ? event.created_at : createdAt,
    });
  }

  return { receipt, messages: messages.slice(-12) };
}
