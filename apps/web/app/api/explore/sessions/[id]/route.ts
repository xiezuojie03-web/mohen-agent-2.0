import { NextResponse } from "next/server";
import { queryRows, queryValue, run } from "@mohen/data-access";
import { isOwnedBy } from "../../../../../lib/ownership";
import { getSession } from "../../../../../lib/session";
import { listWatchEligible } from "../../../../../lib/publication";
import {
  buildWatchOriginVerification,
  parseWatchHandoffOrigin,
} from "../../../../../lib/watch-explore-handoff";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// X-03：EXP 私有会话默认 Owner-only；Operator 例外须具名 Grant（SECURITY §12，未实现即默认拒绝）。

// API-016 GET /api/explore/sessions/:id —— 探索会话（对齐 FA-039-02）
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, reason: "login_required" }, { status: 401 });
  }
  const { id } = await params;
  const allowed = await isOwnedBy("public.explore_sessions", id, session.uid);
  if (!allowed) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }
  const rows = await queryRows(
    "select session_id::text as session_id, intent, title, archived, origin_snapshot, created_at::text as created_at " +
      "from public.explore_sessions where session_id = :'id'",
    { id }
  );
  if (!rows.length) {
    return NextResponse.json({ ok: false, reason: "not_found" }, { status: 404 });
  }
  // Batch-19 / WAT-012：EXP 目标端展示 WATCH 来源上下文前，由服务端重核当前发布指针/精确 Revision/章节/资格。
  // 仅在携带非空来源快照时计算；session 原有字段结构不变，不返回 owner_user_id，不把快照当作已恢复焦点。
  const row = rows[0] as { session_id?: unknown; origin_snapshot?: unknown; archived?: unknown };
  let originRaw: unknown = row.origin_snapshot;
  if (typeof originRaw === "string") {
    try { originRaw = JSON.parse(originRaw); } catch { originRaw = null; }
  }
  const hasOriginObject = originRaw !== null && typeof originRaw === "object" && !Array.isArray(originRaw) && Object.keys(originRaw).length > 0;
  let originVerification = null;
  if (hasOriginObject) {
    const shape = parseWatchHandoffOrigin(originRaw);
    const archived = row.archived === true || row.archived === "true";
    let eligibleWorks: Awaited<ReturnType<typeof listWatchEligible>> | undefined;
    if (!archived && shape.ok) {
      try {
        eligibleWorks = await listWatchEligible();
      } catch {
        eligibleWorks = [];
      }
    }
    originVerification = buildWatchOriginVerification({
      sessionId: String(rows[0].session_id ?? id),
      archived,
      originRaw,
      eligibleWorks,
    });
  }
  return NextResponse.json(
    { ok: true, session: rows[0], origin_verification: originVerification },
    { headers: { "cache-control": "private, no-store" } },
  );
}

// API-X03 PATCH /api/explore/sessions/:id —— 重命名/归档（对齐 FA-X-020）
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, reason: "login_required" }, { status: 401 });
  }
  const { id } = await params;
  const allowed = await isOwnedBy("public.explore_sessions", id, session.uid);
  if (!allowed) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }

  let title: unknown;
  let archived: unknown;
  try {
    const body = (await req.json()) as { title?: unknown; archived?: unknown };
    title = body.title;
    archived = body.archived;
  } catch {
    return NextResponse.json({ ok: false, reason: "bad_request" }, { status: 400 });
  }

  const exists = await queryValue(
    "select session_id::text from public.explore_sessions where session_id = :'id'",
    { id }
  );
  if (!exists) {
    return NextResponse.json({ ok: false, reason: "not_found" }, { status: 404 });
  }

  const hasTitle = typeof title === "string" && title.trim().length > 0;
  const hasArchived = typeof archived === "boolean";
  if (!hasTitle && !hasArchived) {
    return NextResponse.json({ ok: false, reason: "nothing_to_update" }, { status: 400 });
  }

  if (hasTitle) {
    await run("update public.explore_sessions set title = :'title' where session_id = :'id'", {
      id,
      title: String(title).trim().slice(0, 120),
    });
  }
  if (hasArchived) {
    await run("update public.explore_sessions set archived = :'archived' where session_id = :'id'", {
      id,
      archived: archived ? "true" : "false",
    });
  }
  return NextResponse.json({
    ok: true,
    session_id: id,
    title: hasTitle ? String(title).trim().slice(0, 120) : undefined,
    archived: hasArchived ? archived : undefined,
  });
}
