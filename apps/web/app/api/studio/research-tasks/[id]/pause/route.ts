import { NextResponse } from "next/server";
import { pauseResearchTask } from "../../../../../../lib/studio-research";
import { guardRoute } from "../../../../../../lib/guard";
import { getSession } from "../../../../../../lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const privateJson = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "cache-control": "private, no-store" } });

// POST /api/studio/research-tasks/:id/pause —— 用户主动暂停（与系统 HOLD 分离）
// WP-G1-04：按对象 Owner 放行、逐层绑定 Task→Project→主体，安全 Checkpoint 边界持久化并留事件回执。
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardRoute(params, "public.research_tasks", true);
  if (denied) { denied.headers.set("cache-control", "private, no-store"); return denied; }
  const { id } = await params;
  const session = await getSession();
  if (!session) return privateJson({ ok: false, reason: "login_required" }, 401);
  try {
    const result = await pauseResearchTask(id, session.uid);
    if (result.ok) return privateJson({ ok: true, user_state: result.userState, replayed: result.replayed });
    const status = result.reason === "task_not_accessible" ? 403
      : result.reason === "task_not_hold" || result.reason === "task_stopped" || result.reason === "task_state_conflict" ? 409
      : 400;
    return privateJson({ ok: false, reason: result.reason }, status);
  } catch {
    return privateJson({ ok: false, reason: "user_pause_unavailable" }, 503);
  }
}
