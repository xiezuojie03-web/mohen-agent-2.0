import { NextResponse } from "next/server";
import { getDirectorPlan, getWorkPanels } from "../../../../../../lib/studio-director";
import { grantForStudioLlm } from "../../../../../../lib/studio/dispatch-grant";
import { guardRoute } from "../../../../../../lib/guard";
import { getSession } from "../../../../../../lib/session";
import { signDatabaseSessionToken } from "../../../../../../lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// API-X01 POST /api/studio/director-plans/:id/panels —— 生成作品四面板
// （故事结构 / 画面风格 / 配音旁白 / 背景音乐）
// M5 批次 G：带 delegation_id 时走受控 dispatcher 正道（grant，来源取 plan 行服务端绑定）。
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardRoute(params, "public.director_plans");
  if (denied) return denied;
  const { id } = await params;
  let delegationId: unknown;
  try {
    delegationId = ((await req.json()) as { delegation_id?: unknown }).delegation_id;
  } catch {
    delegationId = undefined;
  }
  let auth: unknown;
  if (typeof delegationId === "string" && delegationId) {
    const session = await getSession();
    if (!session) return NextResponse.json({ ok: false, reason: "login_required" }, { status: 401 });
    const row = await getDirectorPlan(id);
    if (!row || typeof row.project_id !== "string")
      return NextResponse.json({ok:false,state:"HOLD",reason:"director_plan_project_binding_missing"},
        {status:409,headers:{"Cache-Control":"no-store"}});
    const sids = typeof row.source_ids === "string" ? JSON.parse(row.source_ids) : row.source_ids;
    const sourceIds = Array.isArray(sids) ? sids.filter((s: unknown) => typeof s === "string") : [];
    const outcome = await grantForStudioLlm({
      // Provider 调用最坏 30s 后再以该令牌写回执；默认 30s 令牌会过期，按既有 300s 先例放宽。
      delegationId, projectId: row.project_id, sessionToken: signDatabaseSessionToken(session, 300_000),
      actions: ["llm_work_panels"], sourceIds, maxCalls: 1,
    });
    if (!("grant" in outcome))
      return NextResponse.json({ ok: false, state: "HOLD", reason: outcome.reason },
        { status: 409, headers: { "Cache-Control": "no-store" } });
    auth = outcome.grant;
  }
  const panels = await getWorkPanels(id, auth);
  if (!panels) {
    // 区分「方案未选定/无分镜」与「已选定但四面板生成失败」，避免把后者误报为前者。
    const row = await getDirectorPlan(id);
    const rawBeats = row?.beats;
    let beatCount = 0;
    if (Array.isArray(rawBeats)) beatCount = rawBeats.length;
    else if (typeof rawBeats === "string") {
      try {
        const parsedBeats = JSON.parse(rawBeats);
        beatCount = Array.isArray(parsedBeats) ? parsedBeats.length : 0;
      } catch {
        beatCount = 0;
      }
    }
    const ready = Boolean(row?.selected) && beatCount > 0;
    return NextResponse.json({ ok: false, reason: ready ? "panels_generation_failed" : "plan_not_selected_or_no_beats" });
  }
  return NextResponse.json({ ok: true, panels });
}
