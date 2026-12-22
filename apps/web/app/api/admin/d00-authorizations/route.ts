import { NextResponse } from "next/server";
import { getSession, hasRole } from "../../../../lib/session";
import { listD00AuthorizationQueue, sweepExpiredD00Authorizations } from "../../../../lib/studio-d00-authorization";
import { d00RegistryPolicy } from "../../../../lib/studio-production";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/admin/d00-authorizations —— D00 首次执行授权待决队列与近期记录（operator/reviewer 只读）
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false, reason: "login_required" }, { status: 401 });
  if (!hasRole(session, "operator") && !hasRole(session, "reviewer")) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }
  try {
    await sweepExpiredD00Authorizations();
    const queue = await listD00AuthorizationQueue();
    const policy = d00RegistryPolicy();
    const response = NextResponse.json({
      ok: true,
      pending: queue.pending,
      recent: queue.recent,
      required_conditions: policy?.requiredConditions ?? [],
      registry_digest: policy?.registryDigest ?? null,
      can_decide: hasRole(session, "operator"),
    });
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch {
    return NextResponse.json({ ok: false, reason: "d00_authorization_queue_unavailable" }, { status: 503 });
  }
}
