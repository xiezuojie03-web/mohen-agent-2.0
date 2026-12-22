// STC-06 H-04 / API-081 观看进度（public.watch_sessions）纯函数边界：
// Route 请求解析与客户端恢复投影共用，便于单测锁定字段白名单、Owner 覆盖拒绝与错误映射。
export const WATCH_PROGRESS_DEFAULT_SCOPE = "default";
export const WATCH_PROGRESS_DEVICE_RE = /^[A-Za-z0-9_-]{1,64}$/;
export const WATCH_PROGRESS_UNITS = ["CHAPTER_INDEX", "MEDIA_SECONDS"] as const;
export const WATCH_PROGRESS_CHAPTER_MAX = 128;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const OWNER_OVERRIDE_KEYS = ["owner_user_id", "ownerUserId", "principal_id", "principalId", "user_id", "userId"];

export type WatchProgressParse<T> = { ok: true; value: T } | { ok: false; status: number; reason: string };

export type WatchSessionAction = "SAVE_POSITION" | "END_SESSION";
export const WATCH_SESSION_ACTIONS: readonly WatchSessionAction[] = ["SAVE_POSITION", "END_SESSION"] as const;

export interface WatchProgressSaveInput {
  action: WatchSessionAction;
  workId: string;
  revisionId: string;
  chapterRef: string | null;
  playhead: number;
  playheadUnit: string;
  deviceScope: string;
  expectedVersion: number | null;
  idempotencyKey: string | null;
}

export interface WatchProgressTarget {
  workId: string;
  revisionId: string;
  deviceScope: string;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function hasWatchOwnerOverride(input: Record<string, unknown>): boolean {
  return OWNER_OVERRIDE_KEYS.some((key) => input[key] !== undefined);
}

export function validWatchPlayhead(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

export function parseDeviceScopeValue(raw: unknown): { ok: true; value: string } | { ok: false } {
  if (raw === undefined || raw === null || raw === "") return { ok: true, value: WATCH_PROGRESS_DEFAULT_SCOPE };
  const value = String(raw).trim();
  if (!WATCH_PROGRESS_DEVICE_RE.test(value)) return { ok: false };
  return { ok: true, value };
}

/** POST /api/watch/sessions 输入解析（保持旧字段 work_id/revision_id/playhead 兼容，新增字段全部显式可选）。 */
export function parseWatchSessionSaveInput(
  input: Record<string, unknown>,
  headerIdempotencyKey?: string | null,
): WatchProgressParse<WatchProgressSaveInput> {
  if (hasWatchOwnerOverride(input)) return { ok: false, status: 403, reason: "PRINCIPAL_MISMATCH" };
  const rawAction = input.action === undefined || input.action === null || input.action === ""
    ? "SAVE_POSITION"
    : String(input.action);
  if (!(WATCH_SESSION_ACTIONS as readonly string[]).includes(rawAction)) {
    // MARK_COMPLETE 当前未获产品授权，不开放；其它未知动作一律拒绝。
    return { ok: false, status: 400, reason: "ACTION_NOT_ALLOWED" };
  }
  const action = rawAction as WatchSessionAction;
  const workId = typeof input.work_id === "string" ? input.work_id.trim() : "";
  const revisionId = typeof input.revision_id === "string" ? input.revision_id.trim() : "";
  if (!workId || !revisionId || !validWatchPlayhead(input.playhead)) {
    return { ok: false, status: 400, reason: "work_revision_playhead_required" };
  }
  let chapterRef: string | null = null;
  if (input.chapter_ref !== undefined && input.chapter_ref !== null) {
    if (typeof input.chapter_ref !== "string") return { ok: false, status: 400, reason: "TYPED_REF_INVALID" };
    const trimmed = input.chapter_ref.trim();
    if (trimmed.length < 1 || trimmed.length > WATCH_PROGRESS_CHAPTER_MAX) {
      return { ok: false, status: 400, reason: "TYPED_REF_INVALID" };
    }
    chapterRef = trimmed;
  }
  const playheadUnit = input.playhead_unit === undefined || input.playhead_unit === null
    ? "CHAPTER_INDEX"
    : String(input.playhead_unit);
  if (!(WATCH_PROGRESS_UNITS as readonly string[]).includes(playheadUnit)) {
    return { ok: false, status: 400, reason: "TYPED_REF_INVALID" };
  }
  const device = parseDeviceScopeValue(input.device_scope);
  if (!device.ok) return { ok: false, status: 400, reason: "TYPED_REF_INVALID" };
  let expectedVersion: number | null = null;
  if (input.expected_version !== undefined && input.expected_version !== null) {
    const parsed = Number(input.expected_version);
    if (!Number.isInteger(parsed) || parsed < 0) return { ok: false, status: 409, reason: "VERSION_CONFLICT" };
    expectedVersion = parsed;
  }
  const rawKey = (typeof headerIdempotencyKey === "string" && headerIdempotencyKey.trim())
    ? headerIdempotencyKey.trim()
    : (typeof input.idempotency_key === "string" ? input.idempotency_key.trim() : "");
  let idempotencyKey: string | null = null;
  if (rawKey) {
    if (!UUID_RE.test(rawKey)) return { ok: false, status: 400, reason: "TYPED_REF_INVALID" };
    idempotencyKey = rawKey;
  }
  if (action === "END_SESSION") {
    if (expectedVersion === null) return { ok: false, status: 400, reason: "VERSION_REQUIRED" };
    if (!idempotencyKey) return { ok: false, status: 400, reason: "IDEMPOTENCY_KEY_REQUIRED" };
  }
  return {
    ok: true,
    value: {
      action,
      workId,
      revisionId,
      chapterRef,
      playhead: input.playhead,
      playheadUnit,
      deviceScope: device.value,
      expectedVersion,
      idempotencyKey,
    },
  };
}

/** GET /api/watch/sessions 查询解析（work_id/revision_id 必填，device_scope 可选默认 default）。 */
export function parseWatchSessionQuery(searchParams: URLSearchParams): WatchProgressParse<WatchProgressTarget> {
  const workId = (searchParams.get("work_id") ?? "").trim();
  const revisionId = (searchParams.get("revision_id") ?? "").trim();
  if (!workId || !revisionId) return { ok: false, status: 400, reason: "work_revision_required" };
  const device = parseDeviceScopeValue(searchParams.get("device_scope"));
  if (!device.ok) return { ok: false, status: 400, reason: "TYPED_REF_INVALID" };
  return { ok: true, value: { workId, revisionId, deviceScope: device.value } };
}

/** 逐请求核验：精确 work_id + revision_id 必须在当前 listWatchEligible() 合格目录内。 */
export function isWatchEligibleRevision(
  works: Array<{ work_id: string; revision_id: string }>,
  workId: string,
  revisionId: string,
): boolean {
  return works.some((work) => work.work_id === workId && work.revision_id === revisionId);
}

/** 仓储错误到 HTTP 状态/原因码的映射（保持旧 401 login_required 语义兼容）。 */
export function watchSessionErrorResponse(error: unknown): { status: number; reason: string } {
  const message = error instanceof Error ? error.message : "";
  if (message === "VERSION_CONFLICT") return { status: 409, reason: "VERSION_CONFLICT" };
  if (message === "IDEMPOTENCY_KEY_REUSED") return { status: 409, reason: "IDEMPOTENCY_KEY_REUSED" };
  if (message === "SESSION_ENDED") return { status: 409, reason: "SESSION_ENDED" };
  if (message === "TYPED_REF_INVALID") return { status: 400, reason: "TYPED_REF_INVALID" };
  if (message === "ACTION_NOT_ALLOWED") return { status: 400, reason: "ACTION_NOT_ALLOWED" };
  if (message === "VERSION_REQUIRED") return { status: 400, reason: "VERSION_REQUIRED" };
  if (message === "IDEMPOTENCY_KEY_REQUIRED") return { status: 400, reason: "IDEMPOTENCY_KEY_REQUIRED" };
  if (message === "WATCH_IDENTITY_SESSION_REQUIRED") return { status: 401, reason: "login_required" };
  return { status: 503, reason: "watch_service_unavailable" };
}

/** 从 GET /api/watch/sessions 响应恢复章节序号：仅 CHAPTER_INDEX 且落在当前作品章节范围内才恢复。 */
export function resolveRestoredChapter(payload: unknown, beatCount: number): number | null {
  if (!isPlainObject(payload) || payload.ok !== true) return null;
  if (!Number.isInteger(beatCount) || beatCount <= 0) return null;
  if (payload.playhead === null || payload.playhead === undefined) return null;
  const unit = payload.playhead_unit === undefined || payload.playhead_unit === null
    ? "CHAPTER_INDEX"
    : String(payload.playhead_unit);
  if (unit !== "CHAPTER_INDEX") return null;
  const index = Number(payload.playhead);
  if (!Number.isInteger(index) || index < 0 || index >= beatCount) return null;
  return index;
}

// WAT-010：恢复响应可能晚于用户手动切章（首屏需核验身份/资格），
// 用户已主动选择章节时保留当前章节，不用较早保存的进度覆盖，并如实提示。
export interface WatchRestoreDecision {
  applyChapter: number | null;
  notice: string | null;
  skippedManual: boolean;
}

export function decideWatchRestore(
  restored: number | null,
  options: { hasEntryChapter?: boolean; manuallySelected?: boolean } = {},
): WatchRestoreDecision {
  if (options.hasEntryChapter) return { applyChapter: null, notice: null, skippedManual: false };
  if (restored === null) return { applyChapter: null, notice: null, skippedManual: false };
  if (options.manuallySelected) {
    return {
      applyChapter: null,
      notice: `已保留你刚选择的章节，未用上次观看进度（第 ${restored + 1} 章）覆盖。`,
      skippedManual: true,
    };
  }
  return { applyChapter: restored, notice: `已恢复上次观看进度：第 ${restored + 1} 章。`, skippedManual: false };
}

export interface WatchProgressMeta {
  expectedVersion?: number | null;
  idempotencyKey?: string | null;
}

/** 构造保存请求体：仅发送精确修订、章节序号与设备作用域，不发送任何 Owner 字段。 */
export function buildWatchProgressPayload(
  workId: string,
  revisionId: string,
  chapterIndex: number,
  deviceScope = WATCH_PROGRESS_DEFAULT_SCOPE,
  meta?: WatchProgressMeta,
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    work_id: workId,
    revision_id: revisionId,
    chapter_ref: String(chapterIndex),
    playhead: chapterIndex,
    playhead_unit: "CHAPTER_INDEX",
    device_scope: deviceScope,
  };
  if (meta && meta.expectedVersion !== undefined && meta.expectedVersion !== null) {
    payload.expected_version = meta.expectedVersion;
  }
  if (meta && typeof meta.idempotencyKey === "string" && meta.idempotencyKey) {
    payload.idempotency_key = meta.idempotencyKey;
  }
  return payload;
}

/** 构造 END_SESSION 请求体（WAT-019）：显式结束本次体验，原子保存最终位置；必须带版本与幂等键。 */
export function buildWatchSessionEndPayload(
  workId: string,
  revisionId: string,
  chapterIndex: number,
  options: { expectedVersion: number; idempotencyKey: string; deviceScope?: string },
): Record<string, unknown> {
  return {
    action: "END_SESSION",
    ...buildWatchProgressPayload(workId, revisionId, chapterIndex, options.deviceScope ?? WATCH_PROGRESS_DEFAULT_SCOPE, {
      expectedVersion: options.expectedVersion,
      idempotencyKey: options.idempotencyKey,
    }),
  };
}

/** 客户端幂等键生成（仅用于本人写请求去重，不是身份凭证）。 */
export function newWatchIdempotencyKey(): string {
  const cryptoObj = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (cryptoObj && typeof cryptoObj.randomUUID === "function") return cryptoObj.randomUUID();
  return "00000000-0000-4000-8000-" + Date.now().toString(16).padStart(12, "0").slice(-12);
}
