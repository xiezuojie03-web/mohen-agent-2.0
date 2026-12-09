import { NextRequest, NextResponse } from "next/server";
import { queryRows } from "@mohen/data-access";
import { OPERATOR_COOKIE, getSessionUser } from "../../../../../lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// API-0xx POST /api/admin/publications/test-mode —— 体验发布开关（Owner 2026-12-10 裁决）
//
// 开发/体验期需要运营负责人能把已有作品放出来看、放出来操作；但「签发」是专业结论，
// 运营不得代签。因此这里只切换**体验发布标记**，不做任何 Gate 签发：
//   · test_mode=true 的指针不构成独立 G5 资格、不构成专业结论；
//   · 只有在应用开关 MOHEN_ALLOW_TEST_PUBLICATIONS=true 时才会被 WATCH 读取；
//   · 界面对这类作品一律标注「体验发布」；
//   · 对外运作时：清除 test_mode 或关闭开关，即回到严格真实运作，无需改代码。
export async function POST(req: NextRequest) {
  const session = await getSessionUser(req.cookies.get(OPERATOR_COOKIE)?.value);
  if (!session || !session.r.includes("operator")) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }
  // 对外运作期一律拒绝体验发布，避免开关漏关时误放内容。
  if (process.env.MOHEN_LIVE_OPERATION === "true") {
    return NextResponse.json({ ok: false, reason: "live_operation_requires_real_qualification" }, { status: 409 });
  }
  let body: { work_id?: unknown; enabled?: unknown };
  try {
    body = (await req.json()) as { work_id?: unknown; enabled?: unknown };
  } catch {
    return NextResponse.json({ ok: false, reason: "bad_request" }, { status: 400 });
  }
  const workId = typeof body.work_id === "string" ? body.work_id.trim() : "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(workId)) {
    return NextResponse.json({ ok: false, reason: "work_id_required" }, { status: 400 });
  }
  if (typeof body.enabled !== "boolean") {
    return NextResponse.json({ ok: false, reason: "enabled_required" }, { status: 400 });
  }
  try {
    const rows = await queryRows(
      `update publication.published_pointers
          set test_mode = :'enabled'::boolean
        where work_id = :'wid'::uuid
        returning work_id::text as work_id, test_mode`,
      { wid: workId, enabled: String(body.enabled) }
    ) as unknown as Array<{ work_id: string; test_mode: boolean }>;
    if (!rows.length) {
      return NextResponse.json({ ok: false, reason: "no_published_pointer" }, { status: 404 });
    }
    return NextResponse.json({
      ok: true,
      work_id: rows[0].work_id,
      test_mode: rows[0].test_mode,
      note: rows[0].test_mode
        ? "已标记为体验发布：不构成独立 G5 资格、不构成专业结论，仅在体验开关开启时可读。"
        : "已取消体验发布标记。",
    }, { headers: { "cache-control": "no-store" } });
  } catch {
    return NextResponse.json({ ok: false, reason: "test_mode_update_failed" }, { status: 503 });
  }
}
