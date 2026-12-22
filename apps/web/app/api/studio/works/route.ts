import { NextResponse } from "next/server";
import { listWorks } from "../../../../lib/publication";
import { getSession } from "../../../../lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/studio/works —— 当前用户的作品列表（P0-1：按 owner 过滤，不再返回全站作品）
// 可选 ?project_id= 仅筛本人项目下绑定作品；非本人/不存在项目只返回空列表，不泄露归属。
export async function GET(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, reason: "login_required" }, { status: 401 });
  }
  const url = new URL(req.url);
  const projectId = url.searchParams.get("project_id") ?? undefined;
  if (projectId !== undefined && !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(projectId)) {
    return NextResponse.json({ ok: false, reason: "invalid_project_id" }, { status: 400 });
  }
  const works = await listWorks(session.uid, projectId);
  return NextResponse.json({ ok: true, works }, { headers: { "cache-control": "no-store" } });
}
