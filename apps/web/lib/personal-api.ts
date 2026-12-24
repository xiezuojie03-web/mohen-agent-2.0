import { NextResponse } from "next/server";
import { signDatabaseSessionToken } from "./auth";
import type { Session } from "./session";

// G3 个人对象 API 公共边界（B3 V1.15 §11.7.7.2/§11.7.7.5）。
// Owner 只来自可信 Session；私有响应一律 no-store；错误码按设计矩阵映射。

const NO_STORE = {
  "Cache-Control": "private, no-store, max-age=0",
  Pragma: "no-cache",
};

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const REASON_STATUS: Record<string, number> = {
  AUTH_REQUIRED: 401,
  PRINCIPAL_MISMATCH: 403,
  GRANT_DENIED: 403,
  GRANT_EXPIRED: 403,
  GRANT_REVOKED: 403,
  SOURCE_FORBIDDEN: 403,
  RESOURCE_NOT_FOUND: 404,
  VERSION_CONFLICT: 409,
  IDEMPOTENCY_KEY_REUSED: 409,
  SOURCE_REVISION_INVALID: 409,
  TYPED_REF_INVALID: 422,
  PURPOSE_NOT_ALLOWED: 422,
  ACTION_NOT_ALLOWED: 422,
  PREFERENCE_NOT_ALLOWED: 422,
  PREVIEW_MISMATCH: 409,
  CONFIRMATION_REQUIRED: 422,
  EXPORT_EXPIRED: 410,
  EXPORT_REVOKED: 410,
  EXPORT_PURGED: 410,
  DOWNLOAD_TOKEN_INVALID: 403,
  EXPORT_GENERATION_FAILED: 500,
  EXPORT_TOO_LARGE: 413,
  EXPORT_INTEGRITY_INVALID: 500,
  PERSONAL_HOLD_BLOCKED: 409,
  DELETION_FAILED: 503,
  IDENTITY_NOT_READY: 503,
  PERSONAL_SERVICE_UNAVAILABLE: 503,
  // P-03（B3 §11.7.11.3）：兴趣/继续体验/旅程错误码映射。
  SOURCE_NOT_READY: 409,
  RECOVERY_BLOCKED: 409,
  CANDIDATE_NOT_PENDING: 409,
  JOURNEY_INVALID_TRANSITION: 409,
  CHECKPOINT_INVALID: 422,
  RETURN_ANCHOR_INVALID: 422,
  // G6 Studio→Personal（B3 §11.7.14）：撤权/不可见按 404 防枚举，权利未显式允许 403，源修订变更 409。
  SOURCE_NOT_VISIBLE: 404,
  SOURCE_RIGHTS_NOT_ALLOWED: 403,
  SOURCE_REVISION_CHANGED: 409,
};

export function personalJson(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

export function personalFail(reason: string) {
  const status = REASON_STATUS[reason] ?? 503;
  return personalJson({ ok: false, reason, reason_code: reason }, status);
}

export function failureOf(error: unknown) {
  const reason = error instanceof Error ? error.message : "PERSONAL_SERVICE_UNAVAILABLE";
  return personalFail(REASON_STATUS[reason] ? reason : "PERSONAL_SERVICE_UNAVAILABLE");
}

/**
 * Route 级边界：只有可信 Session 才能签发数据库会话令牌（PDM-03：Owner 不接受任何客户端提交）。
 * 调用方必须先 `await getSession()` 判空返回 AUTH_REQUIRED，再调用本函数。
 */
export function personalTokenOf(session: Session): string {
  return signDatabaseSessionToken(session);
}

export async function readObject(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) return null;
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

/** PDM-03：请求体不得提交或覆盖 Owner。 */
export function hasOwnerOverride(input: Record<string, unknown>): boolean {
  return ["principal_id", "owner_user_id", "principalId", "ownerUserId"].some((key) => input[key] !== undefined);
}

/** typed ref 结构校验：source_type/source_id/source_revision 齐备且为字符串。 */
export function parseTypedRef(value: unknown): { sourceType: string; sourceId: string; sourceRevision: string } | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const ref = value as Record<string, unknown>;
  const sourceType = typeof ref.source_type === "string" ? ref.source_type.trim() : "";
  const sourceId = typeof ref.source_id === "string" ? ref.source_id.trim() : "";
  const sourceRevision = typeof ref.source_revision === "string" ? ref.source_revision.trim() : "";
  if (!sourceType || !sourceId || !sourceRevision) return null;
  return { sourceType, sourceId, sourceRevision };
}

/** 幂等键优先取请求头，其次请求体；返回原始字符串，是否合法由调用方判定。 */
export function idempotencyKeyOf(req: Request, input: Record<string, unknown>): string | null {
  const header = req.headers.get("idempotency-key");
  if (header) return header;
  return typeof input.idempotency_key === "string" ? input.idempotency_key : null;
}

export function parseExpectedVersion(input: Record<string, unknown>): number | null {
  const value = Number(input.expected_version);
  return Number.isInteger(value) && value >= 1 ? value : null;
}
