import { NextRequest, NextResponse } from "next/server";
import { OPERATOR_COOKIE, isOperator } from "../../../../../lib/auth";
import { gateAuditSummary, listGateAudits } from "../../../../../lib/admin-overview";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/admin/governance/audits —— 签核总览（运营只读）
// 列出全部门审计：门、对象、签发来源（独立签发 / 历史无身份）、签发身份（机器 / 人工）、
// 消费方、签署时间、是否随内容变化失效。筛选：gate / origin / consumer / current。
export async function GET(req: NextRequest) {
  if (!(await isOperator(req.cookies.get(OPERATOR_COOKIE)?.value))) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }
  const sp = req.nextUrl.searchParams;
  // 聚合与筛选/分页无关，只在 summary=1 时计算，翻页与筛选不再重复付出聚合代价。
  const [page, summary] = await Promise.all([
    listGateAudits({
      gate: sp.get("gate") ?? undefined,
      origin: sp.get("origin") ?? undefined,
      consumer: sp.get("consumer") ?? undefined,
      onlyCurrent: sp.get("current") === "1",
      limit: Number(sp.get("limit") ?? 30),
      offset: Number(sp.get("offset") ?? 0),
    }),
    sp.get("summary") === "1" ? gateAuditSummary() : Promise.resolve(undefined),
  ]);
  return NextResponse.json({ ok: true, total: page.total, rows: page.rows, summary },
    { headers: { "cache-control": "no-store" } });
}
