import { NextResponse } from "next/server";
import { queryRows } from "@mohen/data-access";
import { forkWorkRevision } from "../../../../../../lib/publication";
import { guardRoute } from "../../../../../../lib/guard";
import { getSession } from "../../../../../../lib/session";
import { verifyStudioWorkActor } from "../../../../../../lib/studio-object-authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const KEYS = ["action", "revision_id", "source_revision_id", "expected_revision_no", "operation_id"];

function privateJson(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

// POST /api/studio/works/:id/rewrite-decisions —— 局部改稿的独立用户决定（STD-C10 / STD-C08，对齐 FA-021-02）
// 采纳 = 保留精确当前修订；放弃 = 以精确上一版为来源、按 CAS 与幂等键开新草稿（不回改不可变历史）。
// 旧实现把 forkWorkRevision 的返回对象当 revision_id（ok:false 也 truthy → 200），
// 且不绑定上一版/CAS/幂等键；现逐项显式校验并失败关闭，响应一律 no-store。
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardRoute(params, "publication.works", true);
  if (denied) { denied.headers.set("Cache-Control", "no-store"); return denied; }
  const { id } = await params;
  const session = await getSession();
  if (!session) return privateJson({ ok: false, reason: "login_required" }, 401);

  let input: Record<string, unknown> = {};
  try {
    const raw = await req.text();
    if (raw.length > 4096) return privateJson({ ok: false, reason: "bad_request" }, 400);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || Array.isArray(parsed) || typeof parsed !== "object") throw Error("invalid_body");
      input = parsed as Record<string, unknown>;
    }
  } catch {
    return privateJson({ ok: false, reason: "bad_request" }, 400);
  }
  if (Object.keys(input).some((key) => !KEYS.includes(key))) {
    return privateJson({ ok: false, reason: "bad_request" }, 400);
  }
  const action = input.action;
  if (action !== "accept" && action !== "reject") {
    return privateJson({ ok: false, reason: "invalid_action" }, 400);
  }
  // 决定必须绑定精确修订，不接受隐式“最新版”猜测。
  if (typeof input.revision_id !== "string" || !input.revision_id.trim()) {
    return privateJson({ ok: false, reason: "revision_id_required" }, 400);
  }
  const revisionId = input.revision_id.trim().toLowerCase();
  if (!UUID.test(revisionId)) return privateJson({ ok: false, reason: "invalid_revision_id" }, 400);

  let sourceRevisionId = "";
  let operationId = "";
  let expectedRevisionNo: number | undefined;
  if (input.expected_revision_no !== undefined) {
    if (typeof input.expected_revision_no !== "number" || !Number.isInteger(input.expected_revision_no)
      || input.expected_revision_no < 0) {
      return privateJson({ ok: false, reason: "invalid_expected_revision_no" }, 400);
    }
    expectedRevisionNo = input.expected_revision_no;
  }
  if (action === "reject") {
    // 放弃必须显式给出回退到的精确上一版、CAS 期望版本与幂等操作键。
    if (typeof input.source_revision_id !== "string" || !input.source_revision_id.trim()) {
      return privateJson({ ok: false, reason: "source_revision_id_required" }, 400);
    }
    sourceRevisionId = input.source_revision_id.trim().toLowerCase();
    if (!UUID.test(sourceRevisionId) || sourceRevisionId === revisionId) {
      return privateJson({ ok: false, reason: "invalid_source_revision_id" }, 400);
    }
    if (expectedRevisionNo === undefined) {
      return privateJson({ ok: false, reason: "expected_revision_no_required" }, 400);
    }
    if (typeof input.operation_id !== "string" || !input.operation_id.trim()) {
      return privateJson({ ok: false, reason: "operation_id_required" }, 400);
    }
    operationId = input.operation_id.trim().toLowerCase();
    if (!UUID.test(operationId)) return privateJson({ ok: false, reason: "invalid_operation_id" }, 400);
  } else if (input.source_revision_id !== undefined || input.operation_id !== undefined) {
    return privateJson({ ok: false, reason: "bad_request" }, 400);
  }

  // 逐请求绑定「作品 Owner + 同 Owner ACTIVE 项目 + 精确修订」；失败关闭且不写。
  const binding = await verifyStudioWorkActor(id, session.uid, revisionId);
  if (!binding.ok) {
    const status = binding.reason === "revision_not_bound" ? 409
      : binding.reason === "project_binding_required" ? 409 : 403;
    return privateJson({ ok: false, reason: binding.reason }, status);
  }
  try {
    const rows = await queryRows(
      `select revision_id::text as revision_id, revision_no
         from publication.work_revisions
        where work_id=:'wid'::uuid and revision_id=:'rid'::uuid`,
      { wid: binding.workId, rid: revisionId }
    );
    const head = await queryRows(
      `select revision_id::text as revision_id, revision_no
         from publication.work_revisions where work_id=:'wid'::uuid
        order by revision_no desc limit 1`,
      { wid: binding.workId }
    );
    if (!rows.length) return privateJson({ ok: false, reason: "no_revision" }, 404);
    const exact = rows[0];
    const currentNo = head.length ? Number(head[0].revision_no) : 0;
    const isCurrent = head.length > 0 && String(head[0].revision_id) === revisionId;
    if (expectedRevisionNo !== undefined && expectedRevisionNo !== currentNo) {
      return privateJson({ ok: false, reason: "version_conflict", revision_no: currentNo }, 409);
    }
    if (!isCurrent) {
      return privateJson({ ok: false, reason: "revision_not_current", revision_no: currentNo }, 409);
    }
    if (action === "accept") {
      return privateJson({
        ok: true, decision: "accept", kept: true,
        work_id: binding.workId, revision_id: revisionId, revision_no: Number(exact.revision_no),
      });
    }
    const source = await queryRows(
      `select revision_id::text as revision_id, revision_no
         from publication.work_revisions
        where work_id=:'wid'::uuid and revision_id=:'src'::uuid`,
      { wid: binding.workId, src: sourceRevisionId }
    );
    if (!source.length) return privateJson({ ok: false, reason: "source_revision_not_found" }, 409);
    const forked = await forkWorkRevision(binding.workId, {
      sourceRevisionId,
      expectedRevisionNo,
      operationId,
    });
    if (!forked.ok) {
      const status = forked.reason === "no_revision" ? 404
        : forked.reason === "version_conflict" || forked.reason === "idempotency_conflict" ? 409
        : forked.reason === "source_unavailable" ? 503 : 400;
      return privateJson({
        ok: false, reason: forked.reason,
        ...(forked.revisionNo !== undefined ? { revision_no: forked.revisionNo } : {}),
      }, status);
    }
    return privateJson({
      ok: true, decision: "reject", kept: false,
      work_id: binding.workId, rejected_revision_id: revisionId, source_revision_id: sourceRevisionId,
      revision_id: forked.revisionId, revision_no: forked.revisionNo,
    });
  } catch {
    return privateJson({ ok: false, reason: "rewrite_decision_unavailable" }, 503);
  }
}
