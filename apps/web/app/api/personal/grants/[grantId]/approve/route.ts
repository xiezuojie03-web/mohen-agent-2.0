import { NextResponse } from "next/server";
import { getSession } from "../../../../../../lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// G2 激活端点（B3 V1.15 §11.7.7.3）。
//
// 保持 HOLD：授权粒度与默认期限属 §11.7.9.2 待Owner签认的产品语义。未签认前按
// PLAN V1.72 §12.3 保守执行——默认DENY、不激活Grant、不推断永久授权。
// 数据库侧状态机（personal.activate_personal_data_grant）已在本地隔离环境验证，
// 但本端点不得在产品语义签认前开放，也不得以默认30天代替Owner裁决。
const NO_STORE = {
  "Cache-Control": "private, no-store, max-age=0",
  Pragma: "no-cache",
};

export async function POST() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, reason: "AUTH_REQUIRED", reason_code: "AUTH_REQUIRED" }, {
      status: 401, headers: NO_STORE,
    });
  }
  return NextResponse.json({
    ok: false,
    reason: "grant_activation_hold",
    reason_code: "GRANT_ACTIVATION_HOLD",
    hold_reason: "Owner 尚未签认授权粒度与默认期限（B3 V1.15 §11.7.9.2 第2项）",
  }, { status: 503, headers: NO_STORE });
}
