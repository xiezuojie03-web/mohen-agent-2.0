import { NextResponse } from "next/server";
import { guardRoute } from "../../../../../../lib/guard";
import { getSession } from "../../../../../../lib/session";
import { studioDeliveryPreflight } from "../../../../../../lib/studio-delivery-preflight";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function privateJson(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });
}

// GET /api/studio/works/:id/preflight?revision_id= —— STD-D02 交付预检服务端投影（只读）
// 只投影当前状态与阻断原因，不签发/解除 Gate，不写任何行，不替代发布资格。
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardRoute(params, "publication.works", true);
  if (denied) {
    denied.headers.set("cache-control", "no-store");
    return denied;
  }
  const session = await getSession();
  if (!session) return privateJson({ ok: false, reason: "login_required" }, 401);
  const { id } = await params;
  const revisionId = new URL(req.url).searchParams.get("revision_id") ?? undefined;
  try {
    const result = await studioDeliveryPreflight({ workId: id, actorUserId: session.uid, revisionId });
    if (!result.ok) {
      const status = result.reason === "forbidden" ? 403
        : result.reason === "invalid_revision" ? 400
        : result.reason === "revision_not_found" ? 404
        : result.reason === "preflight_unavailable" ? 503
        : 409;
      return privateJson({ ok: false, reason: result.reason }, status);
    }
    return privateJson(result);
  } catch {
    return privateJson({ ok: false, reason: "preflight_unavailable" }, 503);
  }
}
