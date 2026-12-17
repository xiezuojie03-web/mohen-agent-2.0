import { NextResponse } from "next/server";
import { createPersonalGrantRepository, getNodePgPool } from "@mohen/data-access";
import { signDatabaseSessionToken } from "../../../../../../lib/auth";
import { getSession } from "../../../../../../lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// G2 本人可见的最小授权/消费审计（B3 V1.15 §11.7.3.4/§11.7.7.3）。
// 只返回事件类型、用途、动作、引用与时间，不返回任何被读取内容。
const NO_STORE = {
  "Cache-Control": "private, no-store, max-age=0",
  Pragma: "no-cache",
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET(_req: Request, { params }: { params: Promise<{ grantId: string }> }) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, reason: "AUTH_REQUIRED", reason_code: "AUTH_REQUIRED" }, {
      status: 401, headers: NO_STORE,
    });
  }
  const { grantId } = await params;
  if (!UUID.test(grantId)) {
    return NextResponse.json({ ok: false, reason: "RESOURCE_NOT_FOUND", reason_code: "RESOURCE_NOT_FOUND" }, {
      status: 404, headers: NO_STORE,
    });
  }

  try {
    const repository = createPersonalGrantRepository(getNodePgPool());
    const events = await repository.listEvents(signDatabaseSessionToken(session), grantId);
    return NextResponse.json({ ok: true, events }, { headers: NO_STORE });
  } catch {
    return NextResponse.json({
      ok: false, reason: "PERSONAL_SERVICE_UNAVAILABLE", reason_code: "PERSONAL_SERVICE_UNAVAILABLE",
    }, { status: 503, headers: NO_STORE });
  }
}
