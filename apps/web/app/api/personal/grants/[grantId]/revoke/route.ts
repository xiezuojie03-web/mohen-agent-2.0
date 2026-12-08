import { NextResponse } from "next/server";
import { createPersonalGrantRepository, getNodePgPool } from "@mohen/data-access";
import { signDatabaseSessionToken } from "../../../../../../lib/auth";
import { getSession } from "../../../../../../lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// G2 撤回（B3 V1.15 §11.7.3.3/§11.7.7.3）：撤回必须先使后续消费失效，再返回成功回执。
const NO_STORE = {
  "Cache-Control": "private, no-store, max-age=0",
  Pragma: "no-cache",
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

function fail(reason: string, status: number) {
  return json({ ok: false, reason, reason_code: reason }, status);
}

export async function POST(req: Request, { params }: { params: Promise<{ grantId: string }> }) {
  const session = await getSession();
  if (!session) return fail("AUTH_REQUIRED", 401);

  const { grantId } = await params;
  if (!UUID.test(grantId)) return fail("RESOURCE_NOT_FOUND", 404);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("PURPOSE_NOT_ALLOWED", 422);
  }
  const input = (body ?? {}) as Record<string, unknown>;
  if (input.principal_id !== undefined || input.owner_user_id !== undefined) {
    return fail("PRINCIPAL_MISMATCH", 403);
  }
  const reason = typeof input.reason === "string" ? input.reason.trim() : "";
  const expectedVersion = Number(input.expected_version);
  if (!reason) return fail("PURPOSE_NOT_ALLOWED", 422);
  if (!Number.isInteger(expectedVersion) || expectedVersion < 1) return fail("VERSION_CONFLICT", 409);

  try {
    const repository = createPersonalGrantRepository(getNodePgPool());
    const result = await repository.revoke(signDatabaseSessionToken(session), grantId, {
      reason,
      expectedVersion,
    });
    return json({ ok: true, grant: result, receipt: "COMMITTED" });
  } catch (error) {
    const code = error instanceof Error ? error.message : "PERSONAL_SERVICE_UNAVAILABLE";
    const status = code === "VERSION_CONFLICT" ? 409
      : code === "RESOURCE_NOT_FOUND" ? 404
      : code === "GRANT_REVOKED" || code === "GRANT_DENIED" || code === "GRANT_EXPIRED" || code === "PRINCIPAL_MISMATCH" ? 403
      : code === "PURPOSE_NOT_ALLOWED" ? 422
      : 503;
    return fail(code, status);
  }
}
