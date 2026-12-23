import { NextRequest, NextResponse } from "next/server";
import { OPERATOR_COOKIE, isOperator } from "../../../../../lib/auth";
import { compareExactWorkRevisions } from "../../../../../lib/admin-work-revision-compare";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/admin/works/compare —— ADM-007 精确双修订比较（只读，唯一正文真源）
// Query: work_id, base_revision_id, target_revision_id（均须同一 Work 的精确 UUID）。
export async function GET(req: NextRequest) {
  if (!(await isOperator(req.cookies.get(OPERATOR_COOKIE)?.value))) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }
  const sp = req.nextUrl.searchParams;
  const result = await compareExactWorkRevisions({
    work_id: sp.get("work_id"),
    base_revision_id: sp.get("base_revision_id"),
    target_revision_id: sp.get("target_revision_id"),
  });
  if (!result.ok) {
    return NextResponse.json({ ok: false, reason: result.reason }, { status: result.status });
  }
  return NextResponse.json(result, { headers: { "cache-control": "no-store" } });
}
