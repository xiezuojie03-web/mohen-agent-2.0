import { NextRequest, NextResponse } from "next/server";
import { OPERATOR_COOKIE, isOperator } from "../../../../../lib/auth";
import { listPublishedWorkQualification, qualificationLabel } from "../../../../../lib/work-qualification-status";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/admin/works/qualification —— 已发布作品的观看资格现状（运营视角，只读）
//
// 回答「这部作品现在能不能被观看、若不能卡在哪一层」。判定只依据内容/依赖指纹：
// 内容一变就失效须重签，内容不变就一直有效，不存在按日历到期。
export async function GET(req: NextRequest) {
  if (!(await isOperator(req.cookies.get(OPERATOR_COOKIE)?.value))) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }
  const works = await listPublishedWorkQualification();
  return NextResponse.json({
    ok: true,
    works: works.map((w) => ({ ...w, label: qualificationLabel(w.state) })),
  }, { headers: { "cache-control": "no-store" } });
}
