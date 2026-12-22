"use client";

// 唯一全局墨痕的 Live 任务运行态（客户端）——STC06-HOST-20261222。
// 职责边界：
//   - 只调用既有 M5/Host 面向 Route（research-tasks、projects、status、events），不另建任务/回执/消息真源；
//   - 任何新任务必须经 preview → 用户确认后才 POST；拒绝/未确认/超时不会误启动；
//   - 幂等键在重试期间保持不变；结果未知时不盲目换键，靠同一 key 对账既有任务；
//   - 刷新/断连/切面只保留同一任务的一份订阅；注销/换账号/无权时清理私有投影。
import type { AgentMessage, Proposal, TaskReceipt, WorkfaceContext, WorkfaceId } from "./types";
import {
  LIVE_ENDPOINTS,
  buildLiveProjectBody,
  buildLiveResearchTaskBody,
  deriveLiveTaskView,
  isLiveUuid,
  liveDelegationBlockReason,
  livePreviewProposal,
  newLiveIdempotencyKey,
  type LiveTaskEventsPayload,
  type LiveTaskStatusPayload,
} from "./live-task";
import { publishHostTaskSync } from "./host-task-sync";

export type LiveTaskPhase = "idle" | "preview" | "sending" | "polling" | "settled" | "error";

export interface LiveTaskSnapshot {
  phase: LiveTaskPhase;
  pendingProposal: Proposal | null;
  receipt: TaskReceipt | null;
  messages: AgentMessage[];
  taskId: string | null;
  error: string | null;
  /** 最近一次成功读取任务状态的时间（ISO）；仅供 UI 显示，不参与授权。 */
  lastReadAt: string | null;
}

const IDLE_SNAPSHOT: LiveTaskSnapshot = {
  phase: "idle",
  pendingProposal: null,
  receipt: null,
  messages: [],
  taskId: null,
  error: null,
  lastReadAt: null,
};

interface PendingDelegation {
  text: string;
  surface: WorkfaceId;
  projectId: string | null;
  newProjectId: string;
  idempotencyKey: string;
}

export interface LiveTaskStoreOptions {
  fetchImpl?: (input: string, init?: RequestInit) => Promise<Response>;
  uuid?: () => string;
  /** 轮询间隔（毫秒）；<= 0 时不自动轮询（仅手动/恢复刷新）。 */
  pollIntervalMs?: number;
  /** 常规请求超时（毫秒）；状态/事件/项目入口等短请求。 */
  requestTimeoutMs?: number;
  /**
   * 研究委托创建请求超时（毫秒）。既有 M5 研究任务在该 Route 内同步执行模型理解与检索，
   * 生产实测单次可达数十秒；沿用 20s 会把已完成任务误报为「结果未知」并丢失回执。
   */
  createTimeoutMs?: number;
  now?: () => string;
}

type Listener = () => void;

export interface LiveTaskStore {
  getSnapshot(): LiveTaskSnapshot;
  subscribe(listener: Listener): () => void;
  previewSubmission(input: { text: string; context: WorkfaceContext | null; surface: WorkfaceId | null }): {
    ok: boolean;
    reason?: "project_required" | "busy" | "empty";
  };
  confirmPending(accept: boolean): Promise<{ ok: boolean; reason?: string; taskId?: string }>;
  refresh(): Promise<void>;
  adoptTask(taskId: string, surface?: WorkfaceId): void;
  clear(options?: { error?: string | null }): void;
  dismissError(): void;
  dispose(): void;
}

const LIVE_ERROR_TEXT: Record<string, string> = {
  prompt_required: "委托内容不能为空。",
  prompt_too_long: "委托内容过长（超过 2000 字），请缩短后再提交。",
  project_id_required: "缺少本人研究项目绑定，无法创建研究委托。",
  project_not_found: "研究项目不存在或不属于当前账号。",
  project_forbidden: "当前账号无权在该项目发起研究委托。",
  idempotency_key_required: "委托标识缺失，已拒绝发送。",
  STUDIO_RESEARCH_TASK_IDEMPOTENCY_CONFLICT: "同一委托标识已用于不同请求；请重新发起并确认。",
  STUDIO_PROJECT_IDEMPOTENCY_CONFLICT: "项目标识冲突；请重新发起并确认。",
  STUDIO_PROJECT_TITLE_INVALID: "研究底稿标题无效，请调整后重试。",
  STUDIO_SCOPE_INVALID: "研究底稿范围无效。",
  login_required: "登录状态已失效，请重新登录后再试。",
};

export function createLiveTaskStore(options: LiveTaskStoreOptions = {}): LiveTaskStore {
  const fetchImpl: (input: string, init?: RequestInit) => Promise<Response> =
    options.fetchImpl ?? ((input, init) => globalThis.fetch(input, init));
  const uuid = options.uuid ?? newLiveIdempotencyKey;
  const pollIntervalMs = options.pollIntervalMs ?? 2500;
  const requestTimeoutMs = options.requestTimeoutMs ?? 30000;
  const createTimeoutMs = options.createTimeoutMs ?? 150000;
  const now = options.now ?? (() => new Date().toISOString());

  let snapshot: LiveTaskSnapshot = { ...IDLE_SNAPSHOT };
  let pending: PendingDelegation | null = null;
  let taskSurface: WorkfaceId = "studio";
  /** 当前跟踪任务所属的本人项目（仅用于工作面情境同步；不作为授权依据）。 */
  let lastProjectId: string | null = null;
  let timer: ReturnType<typeof setInterval> | null = null;
  let disposed = false;
  let refreshing = false;
  let sending = false;
  const listeners = new Set<Listener>();

  function emit(next: Partial<LiveTaskSnapshot>) {
    snapshot = { ...snapshot, ...next };
    for (const listener of [...listeners]) {
      try {
        listener();
      } catch {
        // 单一订阅者异常不影响其他工作面重读。
      }
    }
  }

  function stopPolling() {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  }

  function ensurePolling() {
    if (timer !== null || pollIntervalMs <= 0 || disposed) return;
    timer = setInterval(() => {
      void refresh();
    }, pollIntervalMs);
  }

  async function requestJson(
    input: string,
    init?: RequestInit,
    timeoutMs: number = requestTimeoutMs,
  ): Promise<{ ok: boolean; status: number; body: unknown } | { unknown: true }> {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timeout = controller && timeoutMs > 0
      ? setTimeout(() => controller.abort(), timeoutMs)
      : null;
    try {
      const response = await fetchImpl(input, {
        ...init,
        cache: "no-store",
        signal: controller?.signal,
      });
      let body: unknown = null;
      try {
        body = await response.json();
      } catch {
        body = null;
      }
      return { ok: response.ok, status: response.status, body };
    } catch {
      return { unknown: true };
    } finally {
      if (timeout !== null) clearTimeout(timeout);
    }
  }

  function clearPending() {
    pending = null;
  }

  function clearSessionBoundState(error: string | null) {
    stopPolling();
    clearPending();
    emit({
      ...IDLE_SNAPSHOT,
      phase: error ? "error" : "idle",
      error,
    });
  }

  function reasonOf(body: unknown): string {
    if (body && typeof body === "object" && !Array.isArray(body)) {
      const reason = (body as { reason?: unknown }).reason;
      if (typeof reason === "string") return reason;
    }
    return "";
  }

  async function refresh(): Promise<void> {
    if (disposed || refreshing || !snapshot.taskId) return;
    const taskId = snapshot.taskId;
    refreshing = true;
    try {
      const statusResult = await requestJson(LIVE_ENDPOINTS.taskStatus(taskId), {
        method: "GET",
        headers: { accept: "application/json" },
      });
      if ("unknown" in statusResult) {
        emit({ error: "暂时无法读取任务进展（网络或服务不可用）；已保留最后一次真实回执，恢复后会自动重新核对。" });
        return;
      }
      if (statusResult.status === 401) {
        clearSessionBoundState("登录状态已失效，已停止读取任务并清除本页面上的私有任务回执。");
        return;
      }
      if (statusResult.status === 403 || statusResult.status === 404) {
        clearSessionBoundState("任务不存在，或当前账号无权读取该任务；已清除本页面上的私有任务回执。");
        return;
      }
      if (!statusResult.ok) {
        emit({ error: "任务状态暂时无法读取；已保留最后一次真实回执，稍后会重新核对。" });
        return;
      }
      const statusBody = statusResult.body as LiveTaskStatusPayload | null;
      if (!statusBody || statusBody.ok !== true) {
        emit({ error: "任务状态响应无效；已保留最后一次真实回执。" });
        return;
      }

      let eventsBody: LiveTaskEventsPayload | null = null;
      const eventsResult = await requestJson(LIVE_ENDPOINTS.taskEvents(taskId), {
        method: "GET",
        headers: { accept: "application/json" },
      });
      if (!("unknown" in eventsResult) && eventsResult.ok) {
        eventsBody = eventsResult.body as LiveTaskEventsPayload;
      }

      const derived = deriveLiveTaskView({
        taskId,
        surface: taskSurface,
        status: statusBody,
        events: eventsBody,
      });
      if (!derived) {
        emit({ error: "任务回执与当前委托不一致或无效，未更新面板。" });
        return;
      }
      const taskStatus = typeof (statusBody.task as { status?: unknown } | undefined)?.status === "string"
        ? String((statusBody.task as { status?: unknown }).status)
        : "";
      const terminal = taskStatus === "done" || taskStatus === "hold";
      if (terminal) stopPolling();
      else ensurePolling();
      emit({
        taskId,
        receipt: derived.receipt,
        messages: derived.messages,
        phase: terminal ? "settled" : "polling",
        error: null,
        lastReadAt: now(),
      });
      if (terminal) {
        publishHostTaskSync({
          surface: taskSurface,
          taskId,
          projectId: lastProjectId,
          text: "",
          state: "settled",
          receiptState: derived.receipt.state,
        });
      }
    } finally {
      refreshing = false;
    }
  }

  function previewSubmission(input: {
    text: string;
    context: WorkfaceContext | null;
    surface: WorkfaceId | null;
  }): { ok: boolean; reason?: "project_required" | "busy" | "empty" } {
    if (disposed) return { ok: false, reason: "busy" };
    if (sending || snapshot.phase === "sending") return { ok: false, reason: "busy" };
    const text = input.text.trim();
    if (!text) return { ok: false, reason: "empty" };
    const blocked = liveDelegationBlockReason(input.context, input.surface);
    if (blocked) {
      emit({
        error: blocked,
        ...(snapshot.taskId || snapshot.pendingProposal ? {} : { phase: "error" as const }),
      });
      return { ok: false, reason: "project_required" };
    }
    const surface = input.surface as WorkfaceId;
    const boundProject = input.context?.projectRef;
    const projectId = boundProject && isLiveUuid(boundProject.id) ? boundProject.id : null;

    if (
      pending &&
      pending.text === text &&
      pending.surface === surface &&
      pending.projectId === projectId
    ) {
      // 同一委托重复预览：保留同一幂等键，不重复建任务或计费。
    } else {
      clearPending();
      pending = {
        text,
        surface,
        projectId,
        newProjectId: projectId ?? uuid(),
        idempotencyKey: uuid(),
      };
      // 新委托生成新幂等键；仅新键写入 pending，重试（结果未知）沿用原键。
    }
    emit({
      pendingProposal: livePreviewProposal({ text, surface, projectId }),
      phase: "preview",
      error: null,
    });
    return { ok: true };
  }

  async function confirmPending(accept: boolean): Promise<{ ok: boolean; reason?: string; taskId?: string }> {
    if (disposed) return { ok: false, reason: "disposed" };
    const current = pending;
    if (!current) return { ok: false, reason: "no_pending" };
    if (!accept) {
      clearPending();
      emit({ pendingProposal: null, phase: snapshot.taskId ? snapshot.phase : "idle", error: null });
      return { ok: true };
    }
    if (sending || snapshot.phase === "sending") return { ok: false, reason: "busy" };
    sending = true;
    emit({ phase: "sending", error: null });
    try {
      let projectId = current.projectId;
      if (!projectId) {
        const projectBody = buildLiveProjectBody({ text: current.text, projectId: current.newProjectId });
        const projectResult = await requestJson(LIVE_ENDPOINTS.projects, {
          method: "POST",
          headers: { "content-type": "application/json", accept: "application/json" },
          body: JSON.stringify(projectBody),
        });
        if ("unknown" in projectResult) {
          emit({
            phase: "error",
            error: "提交结果未知（网络中断或超时）。再次确认会沿用同一委托标识核对，不会重复创建任务或计费（也不会重复创建项目）。",
          });
          return { ok: false, reason: "unknown_commit" };
        }
        if (projectResult.status === 401) {
          clearSessionBoundState("登录状态已失效，请重新登录后再试。");
          return { ok: false, reason: "login_required" };
        }
        const projectBodyResp = projectResult.body && typeof projectResult.body === "object"
          ? (projectResult.body as { ok?: unknown; reason?: unknown; project?: { project_id?: unknown } })
          : null;
        const createdId = projectBodyResp?.project?.project_id;
        if (!projectResult.ok || projectBodyResp?.ok !== true || typeof createdId !== "string" || !isLiveUuid(createdId)) {          const reason = typeof projectBodyResp?.reason === "string" ? projectBodyResp.reason : "";
          const known = LIVE_ERROR_TEXT[reason];
          if (known || (projectResult.status >= 400 && projectResult.status < 500)) {
            clearPending();
            emit({
              pendingProposal: null,
              phase: snapshot.taskId ? snapshot.phase : "error",
              error: known ?? `研究底稿创建被拒绝（${reason || "请求无效"}），未创建研究任务。`,
            });
            return { ok: false, reason: reason || "project_create_failed" };
          }
          emit({
            phase: "error",
            error: "提交结果未知（服务暂不可用）。再次确认会沿用同一标识核对，不会重复创建任务或计费（也不会重复创建项目）。",
          });
          return { ok: false, reason: "project_create_unknown" };
        }
        projectId = createdId;
        if (pending) pending = { ...pending, projectId };
      }

      const body = buildLiveResearchTaskBody({
        text: current.text,
        projectId,
        idempotencyKey: current.idempotencyKey,
      });
      const createResult = await requestJson(LIVE_ENDPOINTS.createResearchTask, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify(body),
      }, createTimeoutMs);
      if ("unknown" in createResult) {
        emit({
          phase: "error",
          error: "提交结果未知（网络中断、超时或服务暂不可用）。原委托未丢失：再次点击「确认执行」会用同一委托标识向服务核对，不会重复创建任务或计费（也不会重复创建项目）。",
        });
        return { ok: false, reason: "unknown_commit" };
      }
      if (createResult.status === 401) {
        clearSessionBoundState("登录状态已失效，请重新登录后再试。");
        return { ok: false, reason: "login_required" };
      }
      const bodyResp = createResult.body && typeof createResult.body === "object"
        ? (createResult.body as { ok?: unknown; reason?: unknown; task_id?: unknown })
        : null;
      if (createResult.ok && bodyResp?.ok === true && isLiveUuid(bodyResp.task_id)) {
        const taskId = bodyResp.task_id;
        clearPending();
        stopPolling();
        taskSurface = current.surface;
        lastProjectId = projectId;
        emit({
          pendingProposal: null,
          taskId,
          receipt: null,
          messages: [],
          phase: "polling",
          error: null,
        });
        publishHostTaskSync({
          surface: current.surface,
          taskId,
          projectId,
          text: current.text,
          state: "created",
        });
        await refresh();
        ensurePolling();
        return { ok: true, taskId };
      }
      const reason = typeof bodyResp?.reason === "string" ? bodyResp.reason : "";
      const known = LIVE_ERROR_TEXT[reason];
      if (known || (createResult.status >= 400 && createResult.status < 500)) {
        clearPending();
        emit({
          pendingProposal: null,
          phase: snapshot.taskId ? snapshot.phase : "error",
          error: known ?? `研究委托被拒绝（${reason || "请求无效"}），未创建任务。`,
        });
        return { ok: false, reason: reason || "create_rejected" };
      }
      emit({
        phase: "error",
        error: "提交结果未知（服务暂不可用）。原委托未丢失：再次点击「确认执行」会用同一委托标识向服务核对，不会重复创建任务或计费（也不会重复创建项目）。",
      });
      return { ok: false, reason: "unknown_commit" };
    } catch {
      emit({
        phase: "error",
        error: "提交结果未知。原委托未丢失：再次点击「确认执行」会用同一委托标识向服务核对，不会重复创建任务或计费（也不会重复创建项目）。",
      });
      return { ok: false, reason: "unknown_commit" };
    } finally {
      sending = false;
    }
  }

  function adoptTask(taskId: string, surface?: WorkfaceId) {
    if (disposed || !isLiveUuid(taskId)) return;
    if (snapshot.taskId === taskId) return;
    // 不覆盖正在跟踪的另一条任务；只有当前没有任务时才接管来自工作面的真实任务引用。
    if (snapshot.taskId) return;
    stopPolling();
    clearPending();
    taskSurface = surface ?? "studio";
    emit({
      taskId,
      pendingProposal: null,
      receipt: null,
      messages: [],
      phase: "polling",
      error: null,
    });
    void refresh().then(() => {
      if (snapshot.taskId === taskId && snapshot.phase === "polling") ensurePolling();
    });
  }

  function clear(clearOptions: { error?: string | null } = {}) {
    stopPolling();
    clearPending();
    emit({
      ...IDLE_SNAPSHOT,
      phase: clearOptions.error ? "error" : "idle",
      error: clearOptions.error ?? null,
    });
  }

  function dismissError() {
    if (snapshot.error === null) return;
    emit({ error: null });
  }

  function dispose() {
    disposed = true;
    stopPolling();
    clearPending();
    listeners.clear();
  }

  return {
    getSnapshot: () => snapshot,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    previewSubmission,
    confirmPending,
    refresh,
    adoptTask,
    clear,
    dismissError,
    dispose,
  };
}

let singleton: LiveTaskStore | null = null;

/** 浏览器内唯一 Host 的 Live 任务实例（SSR 不触发定时器，安全）。 */
export function getLiveHostTaskStore(): LiveTaskStore {
  if (!singleton) singleton = createLiveTaskStore();
  return singleton;
}

/** 六工作面适配器 subscribeTaskState 的真实订阅入口（同一任务仅一份有效订阅）。 */
export function subscribeLiveTaskState(listener: Listener): () => void {
  return getLiveHostTaskStore().subscribe(listener);
}
