import { NextResponse } from "next/server";
import { listWatchEligible } from "../../../../../../lib/publication";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// API-030 GET /api/public/works/:id/share —— 分享链接（核验公开资格后生成）
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const works = await listWatchEligible();
  const found = works.find((w) => w.work_id === id);
  if (!found) {
    return NextResponse.json({ ok: false, shareable: false, reason: "not_published" }, { status: 404, headers: { "cache-control": "no-store" } });
  }
  // 与 parseWatchEntry 参数名一致并绑定精确修订（旧 `work_id=` 不被入口解析，且缺 revision）。
  const shareParams = new URLSearchParams({ work: found.work_id, revision: found.revision_id });
  return NextResponse.json({
    ok: true,
    shareable: true,
    share_url: `/watch?${shareParams.toString()}`,
    revision_no: found.revision_no,
    title: found.title,
  }, { headers: { "cache-control": "no-store" } });
}
