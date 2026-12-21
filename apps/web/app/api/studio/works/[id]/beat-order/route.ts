import { NextResponse } from "next/server";
import { reorderBeats } from "../../../../../../lib/studio-director";
import { guardRoute } from "../../../../../../lib/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// POST /api/studio/works/:id/beat-order —— 管理分镜章节顺序（对齐 FA-025-02，重排即新修订 CAS）
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  // REV-G1-01-01：排序写入按对象 Owner 放行；旧 roles[] operator 不再跨 Owner 写入。
  const denied = await guardRoute(params, "publication.works", true);
  if (denied) return denied;
  const { id } = await params;
  let expected_revision_no: unknown;
  let order: unknown;
  try {
    const body = (await req.json()) as { expected_revision_no?: unknown; order?: unknown };
    expected_revision_no = body.expected_revision_no;
    order = body.order;
  } catch {
    return NextResponse.json({ ok: false, reason: "bad_request" }, { status: 400 });
  }
  if (!Number.isInteger(Number(expected_revision_no)) || !Array.isArray(order)) {
    return NextResponse.json({ ok: false, reason: "expected_revision_no_and_order_required" }, { status: 400 });
  }
  const result = await reorderBeats(id, Number(expected_revision_no), order.map(Number));
  if (!result) return NextResponse.json({ ok: false, reason: "no_revision_or_invalid_order" }, { status: 400 });
  if (result.conflict) return NextResponse.json({ ok: false, reason: "version_conflict", revision_no: result.revisionNo }, { status: 409 });
  return NextResponse.json({ ok: true, revision_id: result.revisionId, revision_no: result.revisionNo });
}
