import { NextResponse } from "next/server";
import { getSession, hasRole } from "../../../../../../lib/session";
import { revokeD00Authorization } from "../../../../../../lib/studio-d00-authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// POST /api/admin/d00-authorizations/:id/revoke —— 撤权已批准但尚未被权威消费的执行授权
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false, reason: "login_required" }, { status: 401 });
  if (!hasRole(session, "operator")) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }
  const { id } = await params;
  if (!UUID.test(id)) return NextResponse.json({ ok: false, reason: "authorization_id_invalid" }, { status: 400 });
  let body: Record<string, unknown>;
  try {
    const raw = await req.json();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw Error();
    body = raw as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, reason: "bad_request" }, { status: 400 });
  }
  const rawReason = body.reason;
  if (typeof rawReason !== "string" || !rawReason.trim() || rawReason.length > 500) {
    return NextResponse.json({ ok: false, reason: "authorization_reason_required" }, { status: 400 });
  }
  try {
    const result = await revokeD00Authorization({
      authorizationId: id, actorUserId: session.uid, reason: rawReason.trim(),
    });
    if (!result.ok) {
      const status = result.reason === "authorization_not_found" ? 404 : 409;
      return NextResponse.json({ ok: false, reason: result.reason }, { status });
    }
    return NextResponse.json({ ok: true, authorization: result.authorization });
  } catch {
    return NextResponse.json({ ok: false, reason: "authorization_revoke_unavailable" }, { status: 503 });
  }
}
