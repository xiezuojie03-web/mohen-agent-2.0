import { NextResponse } from "next/server";
import { queryRows, queryValue, run } from "@mohen/data-access";
import { getSession } from "../../../../lib/session";
import { listWatchEligible } from "../../../../lib/publication";
import {
  parseWatchHandoffOrigin,
  verifyWatchHandoffEligibility,
} from "../../../../lib/watch-explore-handoff";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// API-058 POST /api/explore/sessions —— 新建探索会话（零作品可探索，Origin 可选，对齐 FA-006-01）
// P0-1（2026-10-29）：必须登录；会话归属当前用户。
// Batch-19 / WAT-012（B 线定点准入）：非空 origin 仅准入 C-03 WATCH 来源快照——
// 服务端重核当前 PublishedPointer/listWatchEligible 精确 Revision/章节边界与安全 ReturnAnchor，
// 以 handoff_key 在本人未归档会话内幂等去重，复用 origin_snapshot 不新增表/列。
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, reason: "login_required" }, { status: 401 });
  }

  let intent: unknown;
  let origin: unknown;
  try {
    const body = (await req.json()) as { intent?: unknown; origin?: unknown };
    intent = body.intent;
    origin = body.origin;
  } catch {
    return NextResponse.json({ ok: false, reason: "bad_request" }, { status: 400 });
  }

  const hasOrigin =
    origin !== undefined && origin !== null &&
    (typeof origin !== "object" || Array.isArray(origin) || Object.keys(origin).length > 0);

  if (hasOrigin) {
    const shape = parseWatchHandoffOrigin(origin);
    if (!shape.ok) {
      return NextResponse.json(
        { ok: false, reason: "ORIGIN_INVALID", detail: shape.reason },
        { status: 422, headers: { "cache-control": "private, no-store" } },
      );
    }
    let eligibleWorks: Awaited<ReturnType<typeof listWatchEligible>>;
    try {
      eligibleWorks = await listWatchEligible();
    } catch {
      return NextResponse.json(
        { ok: false, reason: "WATCH_ELIGIBILITY_UNAVAILABLE", detail: "当前作品消费资格服务不可用，按失败关闭拒绝写入交接会话。" },
        { status: 503, headers: { "cache-control": "private, no-store" } },
      );
    }
    const check = verifyWatchHandoffEligibility(shape.origin, eligibleWorks);
    if (!check.ok) {
      return NextResponse.json(
        { ok: false, reason: check.status, detail: check.reason, origin_available: false },
        { status: 409, headers: { "cache-control": "private, no-store" } },
      );
    }
    const normalizedOrigin = shape.origin;
    const existing = await queryRows(
      "select session_id::text as session_id from public.explore_sessions " +
        "where owner_user_id = :'owner' and archived = false and origin_snapshot->>'handoff_key' = :'handoffKey' " +
        "order by created_at desc limit 1",
      { owner: session.uid, handoffKey: normalizedOrigin.handoff_key },
    );
    if (existing.length > 0 && existing[0].session_id) {
      return NextResponse.json(
        {
          ok: true,
          session_id: existing[0].session_id,
          replayed: true,
          receipt: "WATCH_HANDOFF_REPLAYED",
          origin: normalizedOrigin,
        },
        { status: 200, headers: { "cache-control": "private, no-store" } },
      );
    }
    const sessionId = await queryValue("select gen_random_uuid()::text");
    await run(
      "insert into public.explore_sessions (session_id, intent, origin_snapshot, owner_user_id) values (:'id', :'intent', :'origin'::jsonb, :'owner')",
      {
        id: sessionId!,
        intent: typeof intent === "string" ? intent.slice(0, 2000) : null,
        origin: JSON.stringify(normalizedOrigin),
        owner: session.uid,
      },
    );
    return NextResponse.json(
      {
        ok: true,
        session_id: sessionId,
        replayed: false,
        receipt: "WATCH_HANDOFF_RECORDED",
        origin: normalizedOrigin,
      },
      { status: 200, headers: { "cache-control": "private, no-store" } },
    );
  }

  const sessionId = await queryValue("select gen_random_uuid()::text");
  await run(
    "insert into public.explore_sessions (session_id, intent, origin_snapshot, owner_user_id) values (:'id', :'intent', :'origin'::jsonb, :'owner')",
    {
      id: sessionId!,
      intent: typeof intent === "string" ? intent.slice(0, 2000) : null,
      origin: JSON.stringify(origin ?? {}),
      owner: session.uid,
    },
  );
  return NextResponse.json({ ok: true, session_id: sessionId });
}
