// Batch-19 / WP-G3-05（WAT-012 PARTIAL_ADMIT_B_WATCH_EXP_HANDOFF_AND_RETURN_RESTORE）：
// C-03 WATCH→EXP 最小交接与 EXP→WATCH 原章节返回恢复契约。
// 仅复用既有 public.explore_sessions.origin_snapshot（不新增表/列/迁移/第二 Envelope/事件账本），
// 每次创建、目标端读取与返回恢复均在服务端重核 listWatchEligible() 当前发布指针、精确 Revision、章节边界与 rights/G5。
// URL、TypedRef、handoff_key 与 receipt 均不是授权凭证；不传观看进度或私有研究正文。

import { safeReturnAnchor } from "./watch-entry";

export const WATCH_HANDOFF_ORIGIN_SCHEMA_VERSION = 1 as const;
export const WATCH_HANDOFF_SOURCE_SURFACE = "WATCH" as const;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface WatchHandoffOrigin {
  schemaVersion: typeof WATCH_HANDOFF_ORIGIN_SCHEMA_VERSION;
  sourceSurface: typeof WATCH_HANDOFF_SOURCE_SURFACE;
  work_id: string;
  revision_id: string;
  chapter: number;
  chapterRef: string;
  return_anchor: string;
  handoff_key: string;
  director_timecode_ms?: number;
}

export interface WatchHandoffOriginInput {
  workId: string;
  revisionId: string;
  chapter: number;
  beatCount: number;
  directorTimecodeMs?: number | null;
  returnAnchor?: string | null;
}

export type WatchOriginFailureStatus =
  | "ORIGIN_INVALID_OR_UNSUPPORTED"
  | "SESSION_ARCHIVED"
  | "REVISION_SUPERSEDED"
  | "SOURCE_REVOKED_OR_UNQUALIFIED"
  | "CHAPTER_INVALID";

export type WatchOriginCheckStatus = "ORIGIN_VERIFIED" | WatchOriginFailureStatus;

export interface WatchOriginVerification {
  checked: true;
  sourceSurface: typeof WATCH_HANDOFF_SOURCE_SURFACE;
  sessionId: string;
  eligible: boolean;
  origin_available: boolean;
  status: WatchOriginCheckStatus;
  work_id: string | null;
  revision_id: string | null;
  chapter: number | null;
  return_anchor: string | null;
  watch_href: string | null;
  title: string | null;
  reason: string | null;
  receipt: {
    kind: "C03_ORIGIN_CHECK";
    status: "ORIGIN_VERIFIED" | "REJECTED";
    work_id: string | null;
    revision_id: string | null;
    chapter: number | null;
    verified_at: string;
  };
}

export interface EligibleWorkLike {
  work_id: string;
  revision_id: string;
  title?: string | null;
  content?: unknown;
}

export function isUuidRef(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

function isValidChapter(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 100_000;
}

export function buildWatchCanonicalHref(workId: string, revisionId: string, chapter: number): string {
  return `/watch?work=${encodeURIComponent(workId)}&revision=${encodeURIComponent(revisionId)}&chapter=${chapter}`;
}

/** 仅接受精确 pathname === "/watch" 的同源安全锚点；且锚点若声明 work/revision 必须与快照一致。 */
export function safeWatchHandoffReturnAnchor(raw: unknown, workId: string, revisionId: string): string | null {
  if (typeof raw !== "string") return null;
  const safe = safeReturnAnchor(raw);
  if (!safe) return null;
  const pathname = safe.split(/[?#]/, 1)[0] ?? "";
  if (pathname !== "/watch") return null;
  const queryIndex = safe.indexOf("?");
  if (queryIndex < 0) return safe;
  const searchParams = new URLSearchParams(safe.slice(queryIndex + 1).split("#", 1)[0] ?? "");
  const anchorWork = searchParams.get("work");
  const anchorRevision = searchParams.get("revision");
  if (anchorWork && anchorWork.toLowerCase() !== workId.toLowerCase()) return null;
  if (anchorRevision && anchorRevision.toLowerCase() !== revisionId.toLowerCase()) return null;
  return safe;
}

function buildHandoffKey(workId: string, revisionId: string, chapter: number, returnAnchor: string): string {
  return `WATCH:${workId.toLowerCase()}:${revisionId.toLowerCase()}:${chapter}:${returnAnchor}`;
}

export function buildWatchHandoffOrigin(
  input: WatchHandoffOriginInput,
): { ok: true; origin: WatchHandoffOrigin } | { ok: false; reason: string } {
  if (!isUuidRef(input.workId) || !isUuidRef(input.revisionId)) {
    return { ok: false, reason: "WATCH 交接只接受精确 UUID WorkRevision TypedRef，拒绝 DemoRef 或非 UUID 引用。" };
  }
  if (!isValidChapter(input.chapter) || !Number.isInteger(input.beatCount) || input.beatCount <= 0 || input.chapter >= input.beatCount) {
    return { ok: false, reason: "交接章节不在当前作品有效章节范围内，已拒绝发起。" };
  }
  if (input.directorTimecodeMs != null && (typeof input.directorTimecodeMs !== "number" || !Number.isFinite(input.directorTimecodeMs) || input.directorTimecodeMs < 0)) {
    return { ok: false, reason: "导演时码非法，已拒绝发起交接。" };
  }
  const workId = input.workId.toLowerCase();
  const revisionId = input.revisionId.toLowerCase();
  const defaultAnchor = buildWatchCanonicalHref(workId, revisionId, input.chapter);
  const returnAnchor = safeWatchHandoffReturnAnchor(input.returnAnchor ?? defaultAnchor, workId, revisionId);
  if (!returnAnchor) {
    return { ok: false, reason: "返回锚点未通过站内 /watch 安全检查，已拒绝发起。" };
  }
  const origin: WatchHandoffOrigin = {
    schemaVersion: WATCH_HANDOFF_ORIGIN_SCHEMA_VERSION,
    sourceSurface: WATCH_HANDOFF_SOURCE_SURFACE,
    work_id: workId,
    revision_id: revisionId,
    chapter: input.chapter,
    chapterRef: String(input.chapter),
    return_anchor: returnAnchor,
    handoff_key: buildHandoffKey(workId, revisionId, input.chapter, returnAnchor),
    ...(input.directorTimecodeMs != null ? { director_timecode_ms: input.directorTimecodeMs } : {}),
  };
  return { ok: true, origin };
}

export function parseWatchHandoffOrigin(
  raw: unknown,
): { ok: true; origin: WatchHandoffOrigin } | { ok: false; reason: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, reason: "origin_snapshot 不是对象。" };
  }
  const record = raw as Record<string, unknown>;
  if (record.sourceSurface !== WATCH_HANDOFF_SOURCE_SURFACE) {
    return { ok: false, reason: "origin_snapshot.sourceSurface 不是 WATCH。" };
  }
  if (!isUuidRef(record.work_id) || !isUuidRef(record.revision_id)) {
    return { ok: false, reason: "origin_snapshot 缺少精确 work_id/revision_id UUID。" };
  }
  const workId = record.work_id.toLowerCase();
  const revisionId = record.revision_id.toLowerCase();
  const chapter = record.chapter ?? (typeof record.chapterRef === "string" && /^\d+$/.test(record.chapterRef) ? Number.parseInt(record.chapterRef, 10) : null);
  if (!isValidChapter(chapter)) {
    return { ok: false, reason: "origin_snapshot.chapter 非法。" };
  }
  const returnAnchor = safeWatchHandoffReturnAnchor(record.return_anchor, workId, revisionId);
  if (!returnAnchor) {
    return { ok: false, reason: "origin_snapshot.return_anchor 不安全或与 work/revision 不一致。" };
  }
  const directorTimecodeMs = record.director_timecode_ms;
  if (directorTimecodeMs != null && (typeof directorTimecodeMs !== "number" || !Number.isFinite(directorTimecodeMs) || directorTimecodeMs < 0)) {
    return { ok: false, reason: "origin_snapshot.director_timecode_ms 非法。" };
  }
  const origin: WatchHandoffOrigin = {
    schemaVersion: WATCH_HANDOFF_ORIGIN_SCHEMA_VERSION,
    sourceSurface: WATCH_HANDOFF_SOURCE_SURFACE,
    work_id: workId,
    revision_id: revisionId,
    chapter,
    chapterRef: String(chapter),
    return_anchor: returnAnchor,
    handoff_key: buildHandoffKey(workId, revisionId, chapter, returnAnchor),
    ...(directorTimecodeMs != null ? { director_timecode_ms: directorTimecodeMs } : {}),
  };
  return { ok: true, origin };
}

export function countWorkBeats(content: unknown): number {
  try {
    const parsed = typeof content === "string" ? JSON.parse(content) : content;
    if (!parsed || typeof parsed !== "object") return 0;
    const beats = (parsed as { beats?: unknown }).beats;
    return Array.isArray(beats) ? beats.length : 0;
  } catch {
    return 0;
  }
}

export type WatchEligibilityResult =
  | { ok: true; title: string | null; beatCount: number; watchHref: string }
  | { ok: false; status: Exclude<WatchOriginFailureStatus, "ORIGIN_INVALID_OR_UNSUPPORTED" | "SESSION_ARCHIVED">; reason: string };

export function verifyWatchHandoffEligibility(
  origin: WatchHandoffOrigin,
  eligibleWorks: readonly EligibleWorkLike[],
): WatchEligibilityResult {
  const exact = eligibleWorks.find(
    (work) => work.work_id.toLowerCase() === origin.work_id.toLowerCase() && work.revision_id.toLowerCase() === origin.revision_id.toLowerCase(),
  );
  if (!exact) {
    const sameWorkOtherRevision = eligibleWorks.some((work) => work.work_id.toLowerCase() === origin.work_id.toLowerCase());
    if (sameWorkOtherRevision) {
      return {
        ok: false,
        status: "REVISION_SUPERSEDED",
        reason: "发布指针已指向其他修订；按合同不静默切换新 Revision，仅可恢复原精确修订或明确拒绝。",
      };
    }
    return {
      ok: false,
      status: "SOURCE_REVOKED_OR_UNQUALIFIED",
      reason: "指定作品已撤回或当前 WATCH 消费资格（发布指针/G5/rights）已失效。",
    };
  }
  const beatCount = countWorkBeats(exact.content);
  if (beatCount <= 0 || origin.chapter >= beatCount) {
    return { ok: false, status: "CHAPTER_INVALID", reason: "来源快照中的章节在当前精确修订中已不存在，拒绝恢复。" };
  }
  return {
    ok: true,
    title: typeof exact.title === "string" && exact.title.trim() ? exact.title.trim() : null,
    beatCount,
    watchHref: buildWatchCanonicalHref(origin.work_id, origin.revision_id, origin.chapter),
  };
}

/** 服务端统一重核入口：归档状态 → OriginSnapshot 形状/锚点 → 当前发布资格/精确修订/章节边界。 */
export function buildWatchOriginVerification(input: {
  sessionId: string;
  archived?: unknown;
  originRaw: unknown;
  eligibleWorks?: readonly EligibleWorkLike[];
  nowIso?: string;
}): WatchOriginVerification {
  const verifiedAt = input.nowIso ?? new Date().toISOString();
  const shape = parseWatchHandoffOrigin(input.originRaw);
  const base = {
    checked: true as const,
    sourceSurface: WATCH_HANDOFF_SOURCE_SURFACE,
    sessionId: input.sessionId,
  };
  const makeRejected = (
    status: WatchOriginFailureStatus,
    reason: string,
    ids?: { workId: string | null; revisionId: string | null; chapter: number | null; returnAnchor?: string | null },
  ): WatchOriginVerification => ({
    ...base,
    eligible: false,
    origin_available: false,
    status,
    work_id: ids?.workId ?? null,
    revision_id: ids?.revisionId ?? null,
    chapter: ids?.chapter ?? null,
    return_anchor: null,
    watch_href: null,
    title: null,
    reason,
    receipt: {
      kind: "C03_ORIGIN_CHECK",
      status: "REJECTED",
      work_id: ids?.workId ?? null,
      revision_id: ids?.revisionId ?? null,
      chapter: ids?.chapter ?? null,
      verified_at: verifiedAt,
    },
  });

  if (input.archived === true) {
    return makeRejected("SESSION_ARCHIVED", "探索会话已归档，不再作为可返回恢复的活跃交接会话。", {
      workId: shape.ok ? shape.origin.work_id : null,
      revisionId: shape.ok ? shape.origin.revision_id : null,
      chapter: shape.ok ? shape.origin.chapter : null,
    });
  }
  if (!shape.ok) {
    return makeRejected("ORIGIN_INVALID_OR_UNSUPPORTED", shape.reason);
  }
  const origin = shape.origin;
  const check = verifyWatchHandoffEligibility(origin, input.eligibleWorks ?? []);
  if (!check.ok) {
    return makeRejected(check.status, check.reason, {
      workId: origin.work_id,
      revisionId: origin.revision_id,
      chapter: origin.chapter,
    });
  }
  return {
    ...base,
    eligible: true,
    origin_available: true,
    status: "ORIGIN_VERIFIED",
    work_id: origin.work_id,
    revision_id: origin.revision_id,
    chapter: origin.chapter,
    return_anchor: origin.return_anchor,
    watch_href: check.watchHref,
    title: check.title,
    reason: null,
    receipt: {
      kind: "C03_ORIGIN_CHECK",
      status: "ORIGIN_VERIFIED",
      work_id: origin.work_id,
      revision_id: origin.revision_id,
      chapter: origin.chapter,
      verified_at: verifiedAt,
    },
  };
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function asNullableString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

/** 客户端白名单解析服务端 GET 响应中的 origin_verification；丢弃一切额外字段并复核 watch_href。 */
export function parseWatchOriginVerification(payload: unknown): WatchOriginVerification | null {
  const record = asRecord(payload);
  const verification = record ? asRecord(record.origin_verification) : null;
  if (!verification || verification.checked !== true || verification.sourceSurface !== WATCH_HANDOFF_SOURCE_SURFACE) return null;
  if (typeof verification.sessionId !== "string" || typeof verification.status !== "string" || typeof verification.eligible !== "boolean") return null;
  const status = verification.status as WatchOriginCheckStatus;
  const allowedStatuses: WatchOriginCheckStatus[] = [
    "ORIGIN_VERIFIED",
    "ORIGIN_INVALID_OR_UNSUPPORTED",
    "SESSION_ARCHIVED",
    "REVISION_SUPERSEDED",
    "SOURCE_REVOKED_OR_UNQUALIFIED",
    "CHAPTER_INVALID",
  ];
  if (!allowedStatuses.includes(status)) return null;
  const workId = asNullableString(verification.work_id);
  const revisionId = asNullableString(verification.revision_id);
  const chapter = isValidChapter(verification.chapter) ? verification.chapter : null;
  let watchHref: string | null = null;
  if (verification.eligible && workId && revisionId && chapter != null && status === "ORIGIN_VERIFIED") {
    const expectedHref = buildWatchCanonicalHref(workId.toLowerCase(), revisionId.toLowerCase(), chapter);
    const candidate = safeWatchHandoffReturnAnchor(verification.watch_href, workId, revisionId);
    if (candidate === expectedHref) watchHref = expectedHref;
  }
  if (!watchHref) {
    // 未通过资格重核时客户端绝不持有可导航到该作品的恢复地址。
    return {
      checked: true,
      sourceSurface: "WATCH",
      sessionId: verification.sessionId,
      eligible: false,
      origin_available: false,
      status: status === "ORIGIN_VERIFIED" ? "SOURCE_REVOKED_OR_UNQUALIFIED" : status,
      work_id: workId,
      revision_id: revisionId,
      chapter,
      return_anchor: null,
      watch_href: null,
      title: null,
      reason: asNullableString(verification.reason) ?? "来源重核未通过。",
      receipt: { kind: "C03_ORIGIN_CHECK", status: "REJECTED", work_id: workId, revision_id: revisionId, chapter, verified_at: "" },
    };
  }
  return {
    checked: true,
    sourceSurface: "WATCH",
    sessionId: verification.sessionId,
    eligible: true,
    origin_available: true,
    status: "ORIGIN_VERIFIED",
    work_id: workId,
    revision_id: revisionId,
    chapter,
    return_anchor: asNullableString(verification.return_anchor),
    watch_href: watchHref,
    title: asNullableString(verification.title),
    reason: null,
    receipt: { kind: "C03_ORIGIN_CHECK", status: "ORIGIN_VERIFIED", work_id: workId, revision_id: revisionId, chapter, verified_at: "" },
  };
}

/** 构造 EXP 目标端深链（URL 与 session_id 并存；目标端以服务端会话与资格重核为准，URL 不作权限凭证）。 */
export function buildWatchExploreEntryHref(origin: WatchHandoffOrigin, sessionId: string): string {
  const params = new URLSearchParams();
  params.set("from", "watch");
  params.set("session_id", sessionId);
  params.set("object", origin.work_id);
  params.set("objectType", "work");
  params.set("revision", origin.revision_id);
  params.set("chapter", String(origin.chapter));
  params.set("return", origin.return_anchor);
  return `/explore?${params.toString()}`;
}

export type StartWatchExploreHandoffResult =
  | { ok: true; sessionId: string; replayed: boolean; href: string }
  | { ok: false; code: string; message: string };

type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

/** 用户明确点击后由 WATCH 发起：服务端重核资格并写入 origin_snapshot（幂等），成功后导航到 EXP。 */
export async function startWatchExploreHandoff(
  input: WatchHandoffOriginInput & { intent?: string | null },
  fetchImpl?: FetchLike,
): Promise<StartWatchExploreHandoffResult> {
  const built = buildWatchHandoffOrigin(input);
  if (!built.ok) return { ok: false, code: "ORIGIN_INVALID", message: built.reason };
  const doFetch: FetchLike = fetchImpl ?? ((url, init) => fetch(url, init));
  try {
    const response = await doFetch("/api/explore/sessions", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      cache: "no-store",
      body: JSON.stringify({
        intent: typeof input.intent === "string" && input.intent.trim() ? input.intent.trim().slice(0, 300) : `继续探索作品第 ${built.origin.chapter + 1} 章`,
        origin: built.origin,
      }),
    });
    let payload: Record<string, unknown> | null = null;
    try {
      payload = asRecord(await response.json());
    } catch {
      payload = null;
    }
    if (response.status === 401) {
      return { ok: false, code: "login_required", message: "请先登录后再从 WATCH 交接到 EXP；未创建会话，仍停留在当前作品与章节。" };
    }
    if (!response.ok || !payload || payload.ok !== true || !isUuidRef(payload.session_id)) {
      const reasonCode = typeof payload?.reason === "string" ? payload.reason : `HTTP_${response.status}`;
      const detail = typeof payload?.detail === "string" ? payload.detail : null;
      return {
        ok: false,
        code: reasonCode,
        message: `交接未通过服务端重核（${reasonCode}）${detail ? `：${detail}` : ""}。未离开原作品与原章节。`,
      };
    }
    const sessionId = payload.session_id as string;
    return {
      ok: true,
      sessionId,
      replayed: payload.replayed === true,
      href: buildWatchExploreEntryHref(built.origin, sessionId),
    };
  } catch {
    return { ok: false, code: "network_error", message: "交接请求网络异常或超时；未离开当前作品与原章节。" };
  }
}

export type RequestWatchSessionReturnResult =
  | { ok: true; watchHref: string }
  | { ok: false; status: string; message: string };

/** EXP→WATCH 返回：调用既有 Owner-only /return 端点，由服务端重核 session 状态与当前发布资格后取得恢复地址。 */
export async function requestWatchSessionReturn(
  sessionId: string,
  fetchImpl?: FetchLike,
): Promise<RequestWatchSessionReturnResult> {
  if (!isUuidRef(sessionId)) return { ok: false, status: "SESSION_ID_INVALID", message: "会话引用格式非法，已拒绝返回交接。" };
  const doFetch: FetchLike = fetchImpl ?? ((url, init) => fetch(url, init));
  try {
    const response = await doFetch(`/api/explore/sessions/${encodeURIComponent(sessionId)}/return`, {
      method: "POST",
      headers: { accept: "application/json" },
      cache: "no-store",
    });
    let payload: Record<string, unknown> | null = null;
    try {
      payload = asRecord(await response.json());
    } catch {
      payload = null;
    }
    if (response.status === 401) return { ok: false, status: "login_required", message: "当前登录状态已失效（401），无法恢复私有交接会话。" };
    if (response.status === 403) return { ok: false, status: "forbidden", message: "当前账号无权访问该交接会话（403），不恢复来源位置。" };
    if (!response.ok || !payload) return { ok: false, status: "unavailable", message: "返回重核服务暂不可用，未跳转到其他作品或章节。" };
    if (payload.origin_available !== true || payload.status !== "RESTORE_READY") {
      const status = typeof payload.status === "string" ? payload.status : "ORIGIN_UNAVAILABLE";
      const reason = typeof payload.reason === "string" ? payload.reason : "来源已撤回、修订已变化或会话已失效，不恢复旧位置。";
      return { ok: false, status, message: `${reason}（${status}）` };
    }
    const candidate = asNullableString(payload.watch_href);
    const safe = candidate ? safeReturnAnchor(candidate) : null;
    if (!safe || safe.split(/[?#]/, 1)[0] !== "/watch") {
      return { ok: false, status: "RETURN_ANCHOR_INVALID", message: "服务端返回地址未通过安全检查，已拒绝跳转。" };
    }
    return { ok: true, watchHref: safe };
  } catch {
    return { ok: false, status: "network_error", message: "返回重核网络异常，未离开当前探索页面。" };
  }
}
