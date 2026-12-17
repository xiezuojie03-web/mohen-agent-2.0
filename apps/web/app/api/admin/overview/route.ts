import { NextRequest, NextResponse } from "next/server";
import { OPERATOR_COOKIE, isOperator } from "../../../../lib/auth";
import { getAdminOverview } from "../../../../lib/admin-overview";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/admin/overview —— 平台首页真实总览（运营只读）
// 作品、知识资产、签核、账号四个面的真实数字，用于回答「墨痕现在有什么」。
export async function GET(req: NextRequest) {
  if (!(await isOperator(req.cookies.get(OPERATOR_COOKIE)?.value))) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }
  const overview = await getAdminOverview();
  return NextResponse.json({ ok: true, overview }, { headers: { "cache-control": "no-store" } });
}
