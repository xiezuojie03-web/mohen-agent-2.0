import { NextRequest, NextResponse } from "next/server";
import { OPERATOR_COOKIE, isOperator } from "../../../../../lib/auth";
import { getKnowledgeAsset, qualificationLabel } from "../../../../../lib/admin-knowledge-assets";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/admin/knowledge/asset?kind=&id= —— 单条知识资产详情（运营只读）
// 返回原始字段全文与全部门审计；资格是否随内容变化失效逐条标明。
export async function GET(req: NextRequest) {
  if (!(await isOperator(req.cookies.get(OPERATOR_COOKIE)?.value))) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }
  const kind = req.nextUrl.searchParams.get("kind") ?? "";
  const id = req.nextUrl.searchParams.get("id") ?? "";
  if (!kind || !id) return NextResponse.json({ ok: false, reason: "kind_and_id_required" }, { status: 400 });
  const asset = await getKnowledgeAsset(kind, id);
  if (!asset) return NextResponse.json({ ok: false, reason: "asset_not_found" }, { status: 404 });
  return NextResponse.json({
    ok: true,
    asset: { ...asset, qualificationLabel: qualificationLabel(asset.qualification) },
  }, { headers: { "cache-control": "no-store" } });
}
