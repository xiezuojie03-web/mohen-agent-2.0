import { NextRequest, NextResponse } from "next/server";
import { OPERATOR_COOKIE, isOperator } from "../../../../../lib/auth";
import { listWorkInventory } from "../../../../../lib/work-qualification-status";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/admin/works/inventory —— 全部作品清单（含草稿与未发布，运营只读）
//
// 库里每一部作品都要能被运营看到：已发布的给出资格结论与卡点，未发布的如实标注
// 「未发布 / 不进 WATCH」。本接口不发布、不签发、不改任何行。
export async function GET(req: NextRequest) {
  if (!(await isOperator(req.cookies.get(OPERATOR_COOKIE)?.value))) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }
  const works = await listWorkInventory();
  return NextResponse.json({ ok: true, works }, { headers: { "cache-control": "no-store" } });
}
