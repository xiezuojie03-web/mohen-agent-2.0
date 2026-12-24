import { NextResponse } from "next/server";
import { queryRows } from "@mohen/data-access";
import { guardRoute } from "../../../../../../lib/guard";
import { listWatchEligible } from "../../../../../../lib/publication";
import {
  buildWatchOriginVerification,
  parseWatchHandoffOrigin,
} from "../../../../../../lib/watch-explore-handoff";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// POST /api/explore/sessions/:id/return —— 返回 WATCH 原位置（有合法 OriginSnapshot 且当前资格重核通过才返回）
// Batch-19 / WAT-012：验证 session Owner（guardRoute ownerOnly）、会话状态（未归档）、
// 当前 PublishedPointer/listWatchEligible 精确 Revision、章节边界与 ReturnAnchor；
// 资格撤销/Revision 推进/会话归档时不静默切换新修订，返回 origin_available=false 与明确原因。
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardRoute(params, "public.explore_sessions", true);
  if (denied) return denied;
  const { id } = await params;
  const rows = await queryRows(
    "select origin_snapshot::text as origin_snapshot, archived from public.explore_sessions where session_id = :'id'",
    { id },
  );
  if (!rows.length) {
    return NextResponse.json({ ok: false, reason: "session_not_found" }, { status: 404 });
  }

  const row = rows[0] as { origin_snapshot?: unknown; archived?: unknown };
  let originRaw: unknown = row.origin_snapshot ?? null;
  if (typeof originRaw === "string") {
    try {
      originRaw = JSON.parse(originRaw);
    } catch {
      originRaw = null;
    }
  }
  const archived = row.archived === true || row.archived === "true";
  const shape = parseWatchHandoffOrigin(originRaw);
  let eligibleWorks: Awaited<ReturnType<typeof listWatchEligible>> | undefined;
  if (!archived && shape.ok) {
    try {
      eligibleWorks = await listWatchEligible();
    } catch {
      return NextResponse.json(
        {
          ok: true,
          session_id: id,
          origin_available: false,
          status: "WATCH_ELIGIBILITY_UNAVAILABLE",
          origin: null,
          watch_href: null,
          reason: "当前作品消费资格服务不可用，按失败关闭不恢复来源位置。",
        },
        { headers: { "cache-control": "private, no-store" } },
      );
    }
  }
  const verification = buildWatchOriginVerification({
    sessionId: id,
    archived,
    originRaw,
    eligibleWorks,
  });

  return NextResponse.json(
    {
      ok: true,
      session_id: id,
      origin_available: verification.origin_available,
      status: verification.origin_available ? "RESTORE_READY" : verification.status,
      origin: verification.origin_available
        ? {
            work_id: verification.work_id,
            revision_id: verification.revision_id,
            chapter: verification.chapter,
            return_anchor: verification.return_anchor,
          }
        : null,
      watch_href: verification.watch_href,
      reason: verification.reason,
      receipt: verification.receipt,
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}
