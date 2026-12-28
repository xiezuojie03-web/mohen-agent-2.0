import { NextRequest, NextResponse } from "next/server";
import { OPERATOR_COOKIE, getSessionUser } from "../../../../../lib/auth";
import { readAdminSubmissionDetail } from "../../../../../lib/admin-submissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// API-010 GET /api/admin/submissions/:id —— 投稿审阅详情（对齐 FA-053-02 / API §15.1）
// 保留 work_id 路径语义；正式项按精确 revision_id + submission_id 沿 SubmissionSnapshot 绑定，
// 历史项只读取唯一可验证的已投稿版本；禁止 200/null 与 getLatestRevision 回退。
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionUser(req.cookies.get(OPERATOR_COOKIE)?.value);
  if (!session) {
    return NextResponse.json({ ok: false, reason: "login_required" }, { status: 401, headers: { "cache-control": "no-store" } });
  }
  if (!session.r.includes("operator")) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403, headers: { "cache-control": "no-store" } });
  }
  const { id } = await params;
  const sp = req.nextUrl.searchParams;
  const result = await readAdminSubmissionDetail({
    workId: id,
    revisionId: sp.get("revision_id"),
    submissionId: sp.get("submission_id"),
  });
  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        reason: result.reason,
        ...(result.reason === "binding_mismatch" || result.reason === "ambiguous_submission_refs" ? { requery_required: true } : {}),
      },
      { status: result.status, headers: { "cache-control": "no-store" } }
    );
  }
  return NextResponse.json(result, { headers: { "cache-control": "no-store" } });
}
