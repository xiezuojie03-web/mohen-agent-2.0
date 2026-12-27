import { NextResponse } from "next/server";
import { forkWorkRevision } from "../../../../../../lib/publication";
import { guardRoute } from "../../../../../../lib/guard";
import { getSession } from "../../../../../../lib/session";
import { verifyStudioWorkActor } from "../../../../../../lib/studio-object-authorization";
import { parseForkRevisionParams } from "../../../../../../lib/studio-revision-params";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function privateJson(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

// POST /api/studio/works/:id/fork —— 从已发布/精确修订开新草稿（STD-C13 / STD-C09，对齐 FA-038-01）
// 与 restore 同一严格契约：显式 expected_revision_no（CAS）与 operation_id（幂等键）；
// 逐请求绑定可信主体=作品 Owner + 同 Owner ACTIVE 项目 + 精确来源修订；不回改历史修订。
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
  const parsedParams = parseForkRevisionParams(input);
  if (!parsedParams.ok) return privateJson({ ok: false, reason: parsedParams.reason }, 400);
  const binding = await verifyStudioWorkActor(id, session.uid, parsedParams.sourceRevisionId);
  if (!binding.ok) {
    const status = binding.reason === "revision_not_bound" || binding.reason === "project_binding_required" ? 409 : 403;
    return privateJson({ ok: false, reason: binding.reason }, status);
  }
  const result = await forkWorkRevision(binding.workId, {
    sourceRevisionId: parsedParams.sourceRevisionId,
    expectedRevisionNo: parsedParams.expectedRevisionNo,
    operationId: parsedParams.operationId,
  });
  if (!result.ok) {
    const status = result.reason === "no_revision" ? 404 :
      result.reason === "version_conflict" || result.reason === "idempotency_conflict" ? 409 :
      result.reason === "source_unavailable" ? 503 : 400;
    return privateJson({ ok: false, reason: result.reason, revision_no: result.revisionNo }, status);
  }
  return privateJson({
    ok: true, revision_id: result.revisionId, revision_no: result.revisionNo,
    work_id: binding.workId, source_revision_id: parsedParams.sourceRevisionId ?? null,
  });
}
