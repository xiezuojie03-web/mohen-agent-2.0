import { NextResponse } from "next/server";
import { guardRoute } from "../../../../../../lib/guard";
import { getSession } from "../../../../../../lib/session";
import { signDatabaseSessionToken } from "../../../../../../lib/auth";
import { readStudioRecognition } from "../../../../../../lib/studio-recognition";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const privateJson = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "cache-control": "private, no-store" } });

// WP-G1-09 / STD-I01—I10：认识阶段只读投影（I01—I08、I10）。
// 逐请求绑定 Task→Project→Owner；只读取既有真源，不写库、不调用 Provider。
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardRoute(params, "public.research_tasks", true);
  if (denied) {
    denied.headers.set("cache-control", "private, no-store");
    return denied;
  }
  const { id } = await params;
  const session = await getSession();
  if (!session) return privateJson({ ok: false, reason: "login_required" }, 401);
  const url = new URL(req.url);
  const planId = url.searchParams.get("plan_id");
  try {
    const result = await readStudioRecognition({
      taskId: id,
      actorUserId: session.uid,
      sessionToken: signDatabaseSessionToken(session),
      planId,
    });
    if (!result.ok) {
      const status = result.reason === "task_not_accessible" ? 403
        : result.reason === "recognition_unavailable" ? 503 : 409;
      return privateJson({ ok: false, reason: result.reason }, status);
    }
    return privateJson({ ok: true, recognition: result.recognition });
  } catch {
    return privateJson({ ok: false, reason: "recognition_unavailable" }, 503);
  }
}
