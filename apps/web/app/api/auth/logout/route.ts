import { NextRequest, NextResponse } from "next/server";
import { OPERATOR_COOKIE, sessionCookieOptions, revocableSessionsEnabled, revokeSessionToken } from "../../../../lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  // GL-012：server_revoked 如实表达服务端 token 撤销是否发生；flag 关闭或
  // Migration 未生效时只清除当前浏览器 cookie，不冒充全设备/全 Session 撤销。
  const revocationEnabled = revocableSessionsEnabled();
  if (revocationEnabled) {
    try { await revokeSessionToken(request.cookies.get(OPERATOR_COOKIE)?.value); }
    catch { return NextResponse.json({ok:false,reason:"session_revocation_unavailable"},
      {status:503,headers:{"cache-control":"no-store"}}); }
  }
  const res = NextResponse.json({ ok: true, server_revoked: revocationEnabled }, {headers:{"cache-control":"no-store"}});
  res.cookies.set(OPERATOR_COOKIE, "", sessionCookieOptions(0));
  return res;
}
