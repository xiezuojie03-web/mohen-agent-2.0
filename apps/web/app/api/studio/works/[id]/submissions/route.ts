import { NextResponse } from "next/server";
import { guardRoute } from "../../../../../../lib/guard";
import { getSession } from "../../../../../../lib/session";
import {
  parseStudioSubmissionRequest,
  readWorkSubmissionState,
  submitStudioWork,
} from "../../../../../../lib/studio-submission";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function privateJson(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });
}

// POST /api/studio/works/:id/submissions —— 受控投稿（API §13 / STD-D03·D04，FA-022-01）
// 唯一 Owner-scoped 入口：精确 revision_id + 服务端预检摘要 preflight_digest + 用户显式确认
// + idempotency_key 全部必填；服务端重新核验身份/项目/版本/权利/资格并冻结 SubmissionSnapshot。
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardRoute(params, "publication.works", true);
  if (denied) { denied.headers.set("cache-control", "no-store"); return denied; }
  const session = await getSession();
  if (!session) return privateJson({ ok: false, reason: "login_required" }, 401);
  const { id } = await params;

  let input: Record<string, unknown> = {};
  try {
    const raw = await req.text();
    if (raw.length > 4096) return privateJson({ ok: false, reason: "bad_request" }, 400);
    if (!raw.trim()) return privateJson({ ok: false, reason: "revision_id_required" }, 400);
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || Array.isArray(parsed) || typeof parsed !== "object") return privateJson({ ok: false, reason: "bad_request" }, 400);
    input = parsed as Record<string, unknown>;
  } catch {
    return privateJson({ ok: false, reason: "bad_request" }, 400);
  }

  const request = parseStudioSubmissionRequest(input);
  if (!request.ok) return privateJson({ ok: false, reason: request.reason }, 400);

  try {
    const result = await submitStudioWork({
      workId: id,
      actorUserId: session.uid,
      revisionId: request.revisionId,
      preflightDigest: request.preflightDigest,
      idempotencyKey: request.idempotencyKey,
    });
    if (!result.ok) {
      const body: Record<string, unknown> = { ok: false, reason: result.reason };
      if (result.detail) body.detail = result.detail;
      if (result.blocking) body.blocking = result.blocking;
      if (result.current_preflight_digest) body.current_preflight_digest = result.current_preflight_digest;
      if (result.latest_revision_no !== undefined) body.latest_revision_no = result.latest_revision_no;
      return privateJson(body, result.status);
    }
    return privateJson({
      ok: true,
      work_id: result.work_id,
      revision_id: result.revision_id,
      revision_no: result.revision_no,
      status: "submitted",
      state: result.state,
      formal: result.formal,
      replayed: result.replayed,
      preflight_digest: result.preflight_digest,
      idempotency_key: result.idempotency_key,
      submission: result.submission,
      note: "投稿已受理并冻结精确修订的投稿快照；裁审、独立 Gate 与公开发布是后续独立环节，受理不等于通过或发布。",
    });
  } catch {
    return privateJson({ ok: false, reason: "submission_unavailable" }, 503);
  }
}

// GET /api/studio/works/:id/submissions —— 本人投稿与编辑裁决只读投影（FA-020/02-06）
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardRoute(params, "publication.works", true);
  if (denied) { denied.headers.set("cache-control", "no-store"); return denied; }
  const session = await getSession();
  if (!session) return privateJson({ ok: false, reason: "login_required" }, 401);
  const { id } = await params;
  try {
    const state = await readWorkSubmissionState({ workId: id, actorUserId: session.uid });
    if (!state.ok) return privateJson({ ok: false, reason: state.reason }, state.status);
    return privateJson(state);
  } catch {
    return privateJson({ ok: false, reason: "submission_state_unavailable" }, 503);
  }
}
