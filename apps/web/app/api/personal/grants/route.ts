import { NextResponse } from "next/server";
import { createPersonalGrantRepository, getNodePgPool } from "@mohen/data-access";
import { signDatabaseSessionToken } from "../../../../lib/auth";
import { getSession } from "../../../../lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// G2 PersonalDataGrant（B3 V1.15 §11.7.7.3）。Owner 只来自可信 Session，不接受请求体覆盖。
const NO_STORE = {
  "Cache-Control": "private, no-store, max-age=0",
  Pragma: "no-cache",
};

const GRANTEE_TYPES = new Set(["AGENT", "INTERNAL_SERVICE", "HUMAN_DELEGATE"]);
const SCOPE_MODES = new Set(["EXACT_RESOURCE", "CATEGORY"]);
const ALLOWED_ACTIONS = new Set(["READ", "SUMMARIZE", "INFER_CANDIDATE", "PROPOSE_CHANGE"]);
const SCOPED_KEYS = new Set([
  "data_categories",
  "source_types",
  "resource_refs",
  "include_user_authored_content",
]);
const FORBIDDEN_OWNER_KEYS = ["principal_id", "owner_user_id", "principalId", "ownerUserId"];

const ERROR_STATUS: Record<string, number> = {
  PURPOSE_NOT_ALLOWED: 422,
  ACTION_NOT_ALLOWED: 422,
  TYPED_REF_INVALID: 422,
  GRANT_DENIED: 403,
  GRANT_EXPIRED: 403,
  GRANT_REVOKED: 403,
  PRINCIPAL_MISMATCH: 403,
  RESOURCE_NOT_FOUND: 404,
  VERSION_CONFLICT: 409,
};

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

function fail(reason: string, status: number) {
  return json({ ok: false, reason, reason_code: reason }, status);
}

async function authed() {
  const session = await getSession();
  if (!session) return null;
  return signDatabaseSessionToken(session);
}

function validateScope(scopeMode: string, dataScope: Record<string, unknown>): string | null {
  const keys = Object.keys(dataScope);
  if (keys.some((key) => !SCOPED_KEYS.has(key))) return "TYPED_REF_INVALID";
  for (const key of keys) {
    if (key === "include_user_authored_content") {
      if (typeof dataScope[key] !== "boolean") return "TYPED_REF_INVALID";
    } else if (!Array.isArray(dataScope[key])) {
      return "TYPED_REF_INVALID";
    }
  }
  const refs = (dataScope.resource_refs as unknown[] | undefined) ?? [];
  const categories = (dataScope.data_categories as unknown[] | undefined) ?? [];
  const sourceTypes = (dataScope.source_types as unknown[] | undefined) ?? [];
  // 空数组不解释为通配符：不存在"全部个人数据"隐式范围（§11.7.3.1）。
  if (scopeMode === "EXACT_RESOURCE" && refs.length === 0) return "TYPED_REF_INVALID";
  if (scopeMode === "CATEGORY" && categories.length === 0 && sourceTypes.length === 0) {
    return "TYPED_REF_INVALID";
  }
  return null;
}

// GET /api/personal/grants —— 本人 Grant 摘要
export async function GET() {
  const token = await authed();
  if (!token) return fail("AUTH_REQUIRED", 401);
  try {
    const repository = createPersonalGrantRepository(getNodePgPool());
    const grants = await repository.list(token);
    return json({ ok: true, grants });
  } catch {
    return fail("PERSONAL_SERVICE_UNAVAILABLE", 503);
  }
}

// POST /api/personal/grants —— 创建 REQUESTED 申请，不直接激活
export async function POST(req: Request) {
  const token = await authed();
  if (!token) return fail("AUTH_REQUIRED", 401);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("TYPED_REF_INVALID", 422);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return fail("TYPED_REF_INVALID", 422);
  const input = body as Record<string, unknown>;

  // PDM-03：客户端不得提交或覆盖 Owner。
  if (FORBIDDEN_OWNER_KEYS.some((key) => input[key] !== undefined)) {
    return fail("PRINCIPAL_MISMATCH", 403);
  }

  const granteeType = typeof input.grantee_type === "string" ? input.grantee_type : "";
  const granteeRef = typeof input.grantee_ref === "string" ? input.grantee_ref.trim() : "";
  const scopeMode = typeof input.scope_mode === "string" ? input.scope_mode : "";
  const purposeCode = typeof input.purpose_code === "string" ? input.purpose_code.trim() : "";
  const consentBasis = typeof input.consent_basis === "string" ? input.consent_basis.trim() : "";
  const policyVersion = typeof input.policy_version === "string" ? input.policy_version.trim() : "";
  const actions = Array.isArray(input.allowed_actions) ? input.allowed_actions : [];

  if (!GRANTEE_TYPES.has(granteeType) || !granteeRef) return fail("GRANT_DENIED", 403);
  if (!SCOPE_MODES.has(scopeMode) || !purposeCode || !consentBasis || !policyVersion) {
    return fail("PURPOSE_NOT_ALLOWED", 422);
  }
  if (actions.length === 0 || actions.some((a) => typeof a !== "string" || !ALLOWED_ACTIONS.has(a))) {
    return fail("ACTION_NOT_ALLOWED", 422);
  }
  if (!input.data_scope || typeof input.data_scope !== "object" || Array.isArray(input.data_scope)) {
    return fail("TYPED_REF_INVALID", 422);
  }
  const scopeIssue = validateScope(scopeMode, input.data_scope as Record<string, unknown>);
  if (scopeIssue) return fail(scopeIssue, 422);

  let requestedExpiresAt: string | null = null;
  if (input.requested_expires_at !== undefined && input.requested_expires_at !== null) {
    if (typeof input.requested_expires_at !== "string" || !Number.isFinite(Date.parse(input.requested_expires_at))) {
      return fail("PURPOSE_NOT_ALLOWED", 422);
    }
    requestedExpiresAt = input.requested_expires_at;
  }

  try {
    const repository = createPersonalGrantRepository(getNodePgPool());
    const grant = await repository.createRequest(token, {
      granteeType,
      granteeRef,
      scopeMode,
      dataScope: input.data_scope as Record<string, unknown>,
      purposeCode,
      allowedActions: Array.from(new Set(actions as string[])),
      consentBasis,
      policyVersion,
      requestedExpiresAt,
    });
    return json({ ok: true, grant, receipt: "COMMITTED" }, 201);
  } catch (error) {
    const reason = error instanceof Error ? error.message : "PERSONAL_SERVICE_UNAVAILABLE";
    return fail(reason, ERROR_STATUS[reason] ?? 503);
  }
}
