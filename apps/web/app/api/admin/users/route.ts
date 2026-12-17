import { NextRequest, NextResponse } from "next/server";
import { OPERATOR_COOKIE, isOperator } from "../../../../lib/auth";
import { listAccounts } from "../../../../lib/admin-overview";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// API-011 GET /api/admin/users —— 用户列表（对齐 FA-060-01）
// 账号按类如实标注：真实运营 / 测试账号（@mohen.test）/ 机器评审（@mohen.local）/ 探针（@example.invalid）。
export async function GET(req: NextRequest) {
  if (!(await isOperator(req.cookies.get(OPERATOR_COOKIE)?.value))) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }
  const users = await listAccounts();
  return NextResponse.json({ ok: true, users });
}
