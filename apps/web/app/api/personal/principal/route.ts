import { NextResponse } from "next/server";
import { createPersonalIdentityRepository, getNodePgPool } from "@mohen/data-access";
import { signDatabaseSessionToken } from "../../../../lib/auth";
import { getSession } from "../../../../lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// G1 Principal 映射（B3 V1.15 §11.7.7.1）。
// 不接受 principal_id / owner_user_id 参数：Owner 只来自可信服务端 Session → Account → Principal。
const NO_STORE = {
  "Cache-Control": "private, no-store, max-age=0",
  Pragma: "no-cache",
};

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

function fail(reason: string, reasonCode: string, status: number) {
  return json({ ok: false, reason, reason_code: reasonCode }, status);
}

export async function GET() {
  const session = await getSession();
  if (!session) return fail("authentication_required", "AUTH_REQUIRED", 401);

  let identity;
  try {
    const repository = createPersonalIdentityRepository(getNodePgPool());
    identity = await repository.ensurePrincipal(signDatabaseSessionToken(session));
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "IDENTITY_NOT_READY") {
      return fail("identity_not_ready", "IDENTITY_NOT_READY", 503);
    }
    if (message === "PRINCIPAL_MISMATCH") {
      return fail("principal_mismatch", "PRINCIPAL_MISMATCH", 403);
    }
    return fail("personal_service_unavailable", "PERSONAL_SERVICE_UNAVAILABLE", 503);
  }

  // 主体非 ACTIVE（SUSPENDED / CLOSED）不得继续个人域读写；只返回最小状态说明。
  if (identity.principalStatus !== "ACTIVE") {
    return fail("principal_not_active", "PRINCIPAL_MISMATCH", 403);
  }

  return json({
    ok: true,
    principal_id: identity.principalId,
    principal_status: identity.principalStatus,
    link_status: identity.linkStatus,
    row_version: identity.rowVersion,
    created: identity.created,
    verified_at: identity.verifiedAt,
  });
}
