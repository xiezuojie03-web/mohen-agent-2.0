import { NextRequest, NextResponse } from "next/server";
import { OPERATOR_COOKIE, getSessionUser, signDatabaseSessionToken } from "../../../../../lib/auth";
import {
  getCrossDomainAuditIndex,
  getMigrationEventIndex,
  getQualityReportIndex,
} from "../../../../../lib/admin-governance-records";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/admin/governance/records —— 治理记录区的三块统一索引（H-13 遗留补齐）
// 分别是：跨域统一审计索引、质检报告聚合、迁移事件索引。全部只读，全部直读各域真源，
// 缺源或读不到就如实说明，不合并责任、不用演示数据补位。
// 可用 ?index=audit|quality|migration 只取一块，减少单次开销。
export async function GET(req: NextRequest) {
  const token = req.cookies.get(OPERATOR_COOKIE)?.value;
  const session = await getSessionUser(token);
  if (!session || (!session.r.includes("operator") && !session.r.includes("reviewer"))) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }
  const sess = signDatabaseSessionToken(session);
  const which = req.nextUrl.searchParams.get("index");

  if (which === "audit") {
    const audit = await getCrossDomainAuditIndex(sess);
    return NextResponse.json({ ok: true, audit }, { headers: { "cache-control": "no-store" } });
  }
  if (which === "quality") {
    const quality = await getQualityReportIndex(sess);
    return NextResponse.json({ ok: true, quality }, { headers: { "cache-control": "no-store" } });
  }
  if (which === "migration") {
    const migration = await getMigrationEventIndex();
    return NextResponse.json({ ok: true, migration }, { headers: { "cache-control": "no-store" } });
  }

  const [audit, quality, migration] = await Promise.all([
    getCrossDomainAuditIndex(sess),
    getQualityReportIndex(sess),
    getMigrationEventIndex(),
  ]);
  return NextResponse.json(
    { ok: true, audit, quality, migration, readAt: new Date().toISOString() },
    { headers: { "cache-control": "no-store" } }
  );
}
