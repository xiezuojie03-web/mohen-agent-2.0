import { NextResponse } from "next/server";
import { getSession, hasRole } from "../../../../../../lib/session";
import { listD00AuthorizationEvents, readD00Authorization } from "../../../../../../lib/studio-d00-authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// GET /api/admin/d00-authorizations/:id/events —— 授权决定与消费回执（只追加）
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false, reason: "login_required" }, { status: 401 });
  if (!hasRole(session, "operator") && !hasRole(session, "reviewer")) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }
  const { id } = await params;
  if (!UUID.test(id)) return NextResponse.json({ ok: false, reason: "authorization_id_invalid" }, { status: 400 });
  try {
    const authorization = await readD00Authorization(id);
    if (!authorization) return NextResponse.json({ ok: false, reason: "authorization_not_found" }, { status: 404 });
    const events = await listD00AuthorizationEvents(id);
    const response = NextResponse.json({ ok: true, authorization, events });
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch {
    return NextResponse.json({ ok: false, reason: "authorization_events_unavailable" }, { status: 503 });
  }
}
