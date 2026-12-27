import { NextRequest, NextResponse } from "next/server";
import { OPERATOR_COOKIE, getSessionUser, signDatabaseSessionToken } from "../../../../../../lib/auth";
import { getUserDetail } from "../../../../../../lib/admin-user-detail";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * GET /api/admin/users/:id/detail —— 用户聚合详情投影（只读，A18 ADM-019）
 * 准入：ADMIT_B_LINE_READ_ONLY_USER_DETAIL_PROJECTION_REUSE_IDENTITY_ACCESS_SOURCES;
 *       NO_NEW_SCHEMA_OR_WRITES; E2E_NOT_VERIFIED。
 * 权限：运营与审核可读（与 identity 各表 RLS 读策略一致）；未登录/无角色一律 403。
 * 边界：只读，不写任何行；撤销入口只在响应里指向既有授权动作路由，本路由不提供写动作。
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const noStore = { "cache-control": "no-store" };
  const deny = (reason: string, status: number) =>
    NextResponse.json({ ok: false, reason }, { status, headers: noStore });

  const session = await getSessionUser(req.cookies.get(OPERATOR_COOKIE)?.value);
  if (!session) return deny("forbidden", 403);
  if (!session.r.includes("operator") && !session.r.includes("reviewer")) return deny("forbidden", 403);

  const { id } = await params;
  if (typeof id !== "string" || !UUID_RE.test(id)) return deny("invalid_user_id", 400);

  try {
    const detail = await getUserDetail(signDatabaseSessionToken(session), id);
    if (!detail) return deny("not_found", 404);
    return NextResponse.json({ ok: true, detail }, { headers: noStore });
  } catch {
    return deny("detail_unavailable", 503);
  }
}
