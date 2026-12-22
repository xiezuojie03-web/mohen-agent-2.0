import { NextResponse } from "next/server";
import { createWatchSessionRepository, getNodePgPool } from "@mohen/data-access";
import { getSession } from "../../../../lib/session";
import { personalTokenOf } from "../../../../lib/personal-api";
import { listWatchEligible } from "../../../../lib/publication";
import {
  isWatchEligibleRevision,
  parseWatchSessionQuery,
  parseWatchSessionSaveInput,
  watchSessionErrorResponse,
} from "../../../../lib/watch-progress";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// API-081 POST/GET /api/watch/sessions —— 观看进度（H-04 / WAT-017 / WAT-019 / STC-06）
// 作用域：本人（可信 Session → 数据库会话 token → control.current_app_user_id()）+ 精确 work_id + 精确 revision_id + device_scope。
// 每次读写在 Route 层先经 listWatchEligible() 逐请求重核当前 WATCH consumer 资格/权利/撤权状态，
// 未发布/撤回/资格失效一律 404 not_published；不信任客户端 Owner，不接受 owner 覆盖字段。
// 动作：默认 SAVE_POSITION（仅 ACTIVE Session）；显式 END_SESSION 同事务保存最终位置、写 ended_at/session_state=ENDED/
// exit_reason=USER_END（completion_state 保持 NOT_MARKED）并写幂等回执；ENDED 不可被 SAVE_POSITION 复活，
// 用户再次明确继续（expected_version=0）时新建 ACTIVE Session。MARK_COMPLETE 当前未授权，不接受。
// 历史缺 Owner/Revision 的行已隔离到 public.watch_sessions_legacy_unattributed，不参与读取/恢复。
const NO_STORE = {
  "Cache-Control": "private, no-store, max-age=0",
  Pragma: "no-cache",
};

function fail(reason: string, status: number) {
  return NextResponse.json({ ok: false, reason }, { status, headers: NO_STORE });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return fail("login_required", 401);
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await req.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return fail("bad_request", 400);
    body = parsed as Record<string, unknown>;
  } catch {
    return fail("bad_request", 400);
  }
  const input = parseWatchSessionSaveInput(body, req.headers.get("idempotency-key"));
  if (!input.ok) return fail(input.reason, input.status);
  const value = input.value;
  try {
    const eligible = isWatchEligibleRevision(await listWatchEligible(), value.workId, value.revisionId);
    if (!eligible) return fail("not_published", 404);
    const repository = createWatchSessionRepository(getNodePgPool());
    const result = await repository.saveProgress(personalTokenOf(session), {
      action: value.action,
      workId: value.workId,
      revisionId: value.revisionId,
      chapterRef: value.chapterRef,
      playhead: value.playhead,
      playheadUnit: value.playheadUnit,
      deviceScope: value.deviceScope,
      expectedVersion: value.expectedVersion,
      idempotencyKey: value.idempotencyKey,
    });
    const item = result.item;
    if (!item && result.replay) {
      // 幂等回执回放：回执不保存当前 playhead/chapter_ref，仅返回原动作结果版本与最小状态。
      const snapshot = result.replay;
      return NextResponse.json(
        {
          ok: true,
          action: result.action ?? value.action,
          work_id: snapshot.work_id ?? value.workId,
          revision_id: snapshot.revision_id ?? value.revisionId,
          playhead: null,
          chapter_ref: null,
          playhead_unit: null,
          device_scope: snapshot.device_scope ?? value.deviceScope,
          row_version: result.rowVersion,
          session_state: snapshot.session_state ?? "ACTIVE",
          ended_at: snapshot.ended_at ?? null,
          completion_state: snapshot.completion_state ?? "NOT_MARKED",
          exit_reason: snapshot.exit_reason ?? null,
          already_ended: result.alreadyEnded === true,
          replayed: true,
          replayed_without_progress: true,
          updated_at: null,
        },
        { status: 200, headers: NO_STORE },
      );
    }
    if (!item) return fail("watch_service_unavailable", 503);
    return NextResponse.json(
      {
        ok: true,
        action: result.action ?? value.action,
        work_id: value.workId,
        revision_id: value.revisionId,
        playhead: item.playhead,
        chapter_ref: item.chapterRef,
        playhead_unit: item.playheadUnit,
        device_scope: item.deviceScope,
        row_version: result.rowVersion,
        session_state: item.sessionState ?? "ACTIVE",
        ended_at: item.endedAt ?? null,
        completion_state: item.completionState ?? "NOT_MARKED",
        exit_reason: item.exitReason ?? null,
        already_ended: result.alreadyEnded === true,
        replayed: result.replayed,
        updated_at: item.updatedAt,
      },
      { status: 200, headers: NO_STORE },
    );
  } catch (error) {
    const mapped = watchSessionErrorResponse(error);
    return fail(mapped.reason, mapped.status);
  }
}

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return fail("login_required", 401);
  const parsed = parseWatchSessionQuery(new URL(req.url).searchParams);
  if (!parsed.ok) return fail(parsed.reason, parsed.status);
  const value = parsed.value;
  try {
    const eligible = isWatchEligibleRevision(await listWatchEligible(), value.workId, value.revisionId);
    if (!eligible) return fail("not_published", 404);
    const repository = createWatchSessionRepository(getNodePgPool());
    const { item } = await repository.readProgress(personalTokenOf(session), {
      workId: value.workId,
      revisionId: value.revisionId,
      deviceScope: value.deviceScope,
    });
    return NextResponse.json(
      {
        ok: true,
        work_id: value.workId,
        revision_id: value.revisionId,
        playhead: item?.playhead ?? null,
        chapter_ref: item?.chapterRef ?? null,
        playhead_unit: item?.playheadUnit ?? null,
        device_scope: value.deviceScope,
        row_version: item?.rowVersion ?? null,
        session_state: item?.sessionState ?? null,
        ended_at: item?.endedAt ?? null,
        completion_state: item?.completionState ?? null,
        exit_reason: item?.exitReason ?? null,
        updated_at: item?.updatedAt ?? null,
      },
      { status: 200, headers: NO_STORE },
    );
  } catch (error) {
    const mapped = watchSessionErrorResponse(error);
    return fail(mapped.reason, mapped.status);
  }
}
