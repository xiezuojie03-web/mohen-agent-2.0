import { NextResponse } from "next/server";
import { submitOwnedWork } from "../../../../../../lib/publication";
import { guardRoute } from "../../../../../../lib/guard";
import { getSession } from "../../../../../../lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// POST /api/studio/works/:id/submissions —— 提交审核（对齐 FA-022-01）
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  // REV-G1-01-01：投稿写入按对象 Owner 放行；旧 roles[] operator 不再跨 Owner 投稿。
  const denied = await guardRoute(params, "publication.works", true);
  if (denied) return denied;
  const { id } = await params;
  let revisionId: string | undefined;
  try {
    const body = await req.text();
    if (body.trim()) {
      const parsed = JSON.parse(body);
      if (!parsed || typeof parsed.revision_id !== "string" || !parsed.revision_id) {
        return NextResponse.json({ ok: false, reason: "revision_required" }, { status: 400 });
      }
      revisionId = parsed.revision_id;
    }
  } catch { return NextResponse.json({ ok: false, reason: "bad_request" }, { status: 400 }); }
  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false, reason: "login_required" }, { status: 401 });
  try {
    // 逐请求绑定可信主体=作品 Owner、同 Owner 的 ACTIVE 项目与精确修订；失败关闭且不写。
    const result = await submitOwnedWork(id, revisionId, session.uid);
    const status = result.ok ? 200
      : result.reason === "forbidden" ? 403
      : result.reason === "revision_required" ? 400
      : result.reason === "project_binding_required" || result.reason === "revision_not_bound" ? 409
      : 409;
    return NextResponse.json(result, { status });
  } catch {
    return NextResponse.json({ ok: false, reason: "submission_unavailable" }, { status: 503 });
  }
}
