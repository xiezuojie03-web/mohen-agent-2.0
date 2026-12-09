import { NextRequest, NextResponse } from "next/server";
import { OPERATOR_COOKIE, isOperator } from "../../../../lib/auth";
import { listKnowledgeAssets, listKnowledgeKindCounts, qualificationLabel } from "../../../../lib/admin-knowledge-assets";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/admin/knowledge —— 知识链资产治理（运营只读）
//   · 不带 kind：返回全部知识类型的存量与资格覆盖
//   · 带 kind  ：返回该类型的分页资产（含从未签发的对象——入库即可见）
export async function GET(req: NextRequest) {
  if (!(await isOperator(req.cookies.get(OPERATOR_COOKIE)?.value))) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }
  const sp = req.nextUrl.searchParams;
  const kind = sp.get("kind");
  if (!kind) {
    const kinds = await listKnowledgeKindCounts();
    return NextResponse.json({ ok: true, kinds }, { headers: { "cache-control": "no-store" } });
  }
  try {
    const res = await listKnowledgeAssets({
      kind,
      q: sp.get("q") ?? undefined,
      limit: Number(sp.get("limit") ?? 20),
      offset: Number(sp.get("offset") ?? 0),
    });
    return NextResponse.json({
      ok: true,
      kind,
      total: res.total,
      rows: res.rows.map((r) => ({ ...r, qualificationLabel: qualificationLabel(r.qualification) })),
    }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    const reason = e instanceof Error ? e.message : "list_failed";
    return NextResponse.json({ ok: false, reason }, { status: reason === "unknown_kind" ? 400 : 503 });
  }
}
