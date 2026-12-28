import { NextResponse } from "next/server";
import { submitWork } from "../../../../../lib/publication";
import { canAccess } from "../../../../../lib/ownership";
import { getSession, isOperatorSession } from "../../../../../lib/session";
import { verifyStudioWorkActor } from "../../../../../lib/studio-object-authorization";
import {
  isStudioOwnedWork,
  parseStudioSubmissionRequest,
  submitStudioWork,
} from "../../../../../lib/studio-submission";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function privateJson(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });
}

// 投稿（旧兼容入口）：仅作品 Owner 本人可提交审核。
// 02-05：对绑定工作室项目的 Studio 作品，本入口不再允许旧 operator 标签旁路，
// 也不允许空体默认为 latest——请求体必须与 POST /api/studio/works/:id/submissions
// 相同（revision_id + preflight_digest + idempotency_key + confirmed:true），并走同一
// 受控投稿逻辑（Owner + ACTIVE 项目 + 精确修订 + 服务端重新预检 + 快照回执）。
// 未绑定工作室项目的历史 editorial 作品保持原兼容路径不变。
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) {
    return privateJson({ ok: false, reason: "login_required" }, 401);
  }
  const { id } = await params;

  let studioOwned = false;
  try {
    studioOwned = await isStudioOwnedWork(id);
  } catch {
    return privateJson({ ok: false, reason: "submission_unavailable" }, 503);
  }

  if (studioOwned) {
    // 先核对象 Owner/ACTIVE 项目绑定（先于解析请求体，异主/operator 一律 403）。
    const binding = await verifyStudioWorkActor(id, session.uid);
    if (!binding.ok) {
      return privateJson(
        { ok: false, reason: binding.reason },
        binding.reason === "forbidden" ? 403 : 409
      );
    }
    let input: Record<string, unknown> = {};
    try {
      const raw = await req.text();
      if (raw.length > 4096) return privateJson({ ok: false, reason: "bad_request" }, 400);
      if (!raw.trim()) return privateJson({ ok: false, reason: "revision_id_required" }, 400);
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || Array.isArray(parsed) || typeof parsed !== "object") {
        return privateJson({ ok: false, reason: "bad_request" }, 400);
      }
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

  // 历史 editorial 作品（未绑定 studio.projects）兼容路径。
  const allowed = await canAccess("publication.works", id, session.uid, isOperatorSession(session));
  if (!allowed) {
    return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
  }
  let revisionId: string | undefined;
  try {
    const body = await req.text();
    if (body.trim()) {
      const parsed = JSON.parse(body);
      if (!parsed || typeof parsed.revision_id !== "string" || !parsed.revision_id) {
        return NextResponse.json({ ok: false, reason: "revision_required" }, { status: 400 });
      }
      revisionId = parsed.revision_id;
    }
  } catch { return NextResponse.json({ ok: false, reason: "bad_request" }, { status: 400 }); }
  try {
    const result = await submitWork(id, revisionId, session.uid);
    return NextResponse.json(result, { status: result.ok ? 200 : result.reason === "revision_required" ? 400 : 409 });
  } catch {
    return NextResponse.json({ ok: false, reason: "submission_unavailable" }, { status: 503 });
  }
}
