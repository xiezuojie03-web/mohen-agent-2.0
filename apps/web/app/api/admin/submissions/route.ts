import { NextRequest, NextResponse } from "next/server";
import { OPERATOR_COOKIE, getSessionUser } from "../../../../lib/auth";
import { listAdminSubmissionQueue } from "../../../../lib/admin-submissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// API-009 GET /api/admin/submissions —— 投稿审核队列（对齐 FA-053-01 / API §15.1）
// 合并 Studio 冻结投稿快照与历史已投稿修订：保留 work_id、revision_id 与旧列表字段，
// 增加来源类型与真实 submission_id；按提交时间倒序与稳定唯一引用排序分页。
export async function GET(req: NextRequest) {
  const session = await getSessionUser(req.cookies.get(OPERATOR_COOKIE)?.value);
  if (!session) {
    return NextResponse.json({ ok: false, reason: "login_required" }, { status: 401, headers: { "cache-control": "no-store" } });
  }
  if (!session.r.includes("operator")) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403, headers: { "cache-control": "no-store" } });
  }
  const sp = req.nextUrl.searchParams;
  const result = await listAdminSubmissionQueue({
    actorUserId: session.uid,
    limit: sp.get("limit"),
    cursor: sp.get("cursor"),
    source: sp.get("source"),
  });
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, reason: result.reason, ...(result.reason === "cursor_reset_required" ? { requery_required: true } : {}) },
      { status: result.status, headers: { "cache-control": "no-store" } }
    );
  }
  return NextResponse.json(result, { headers: { "cache-control": "no-store" } });
}
