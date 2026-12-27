import { NextResponse } from "next/server";
import { queryRows } from "@mohen/data-access";
import { reviseBeat } from "../../../../../../../lib/studio-director";
import { guardRoute } from "../../../../../../../lib/guard";
import { getSession } from "../../../../../../../lib/session";
import { readJsonColumn } from "../../../../../../../lib/db-json";
import { revisionNumber } from "../../../../../../../lib/kad1-policy.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function privateJson(body: unknown, init: {status?: number} = {}) {
  return NextResponse.json(body, {...init, headers: {"Cache-Control": "no-store"}});
}

const REVISION_UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

type RevisionBeat = { title?: unknown; narration?: unknown };

function beatBodyText(beats: unknown): string {
  if (!Array.isArray(beats)) return "";
  const lines: string[] = [];
  for (const raw of beats) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) continue;
    const beat = raw as RevisionBeat;
    const title = typeof beat.title === "string" ? beat.title.trim() : "";
    const narration = typeof beat.narration === "string" ? beat.narration.trim() : "";
    if (title) lines.push(title);
    if (narration) lines.push(narration);
  }
  return lines.join("\n");
}

// GET /api/studio/works/:id/revisions/:rev —— 精确单修订只读（API-044；仅作品 Owner 本人）
// 复用既有 publication.work_revisions 唯一正文真源，不新建第二个正文表；异主/不存在/非法标识一律拒绝。
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string; rev: string }> }
) {
  const denied = await guardRoute(params, "publication.works", true);
  if (denied) { denied.headers.set("Cache-Control", "no-store"); return denied; }
  const session = await getSession();
  if (!session) return privateJson({ ok: false, reason: "login_required" }, { status: 401 });
  const { id, rev } = await params;
  const byNo = revisionNumber(rev);
  const byId = REVISION_UUID.test(rev) ? rev.toLowerCase() : null;
  if (byNo === null && !byId) return privateJson({ ok: false, reason: "invalid_revision" }, { status: 400 });
  try {
    const rows = await queryRows(
      `select r.revision_id::text as revision_id, r.revision_no, r.title, r.status, r.content,
              r.created_at::text as created_at, d.brief as plan_brief
         from publication.work_revisions r
         join publication.works w on w.work_id = r.work_id
         left join public.director_plans d
           on d.plan_id::text = r.content->'director_source'->>'plan_id'
        where r.work_id=:'wid'::uuid and w.owner_user_id=:'uid'::uuid
          and ${byNo !== null ? "r.revision_no=:'rev'" : "r.revision_id=:'rev'::uuid"}
        limit 1`,
      byNo !== null ? { wid: id, uid: session.uid, rev: byNo } : { wid: id, uid: session.uid, rev: byId }
    );
    if (!rows.length) return privateJson({ ok: false, reason: "revision_not_found" }, { status: 404 });
    const row = rows[0];
    const content = readJsonColumn<Record<string, unknown>>(row.content, {});
    const beats = Array.isArray(content.beats) ? content.beats : [];
    const bodyText = beatBodyText(beats)
      || (typeof content.body_text === "string" ? content.body_text : "")
      || (typeof content.description === "string" ? content.description : "");
    const rawSource = content.director_source;
    const source = rawSource && typeof rawSource === "object" && !Array.isArray(rawSource)
      ? rawSource as Record<string, unknown> : null;
    const directorSource = source ? {
      planId: typeof source.plan_id === "string" ? source.plan_id : null,
      selected: source.selected === "A" || source.selected === "B" ? source.selected : null,
      projectId: typeof source.project_id === "string" ? source.project_id : null,
      rootTaskRef: typeof source.root_task_ref === "string" ? source.root_task_ref : null,
      researchSnapshotHash: typeof source.research_snapshot_hash === "string" ? source.research_snapshot_hash : null,
      delegationId: typeof source.delegation_id === "string" ? source.delegation_id : null,
    } : null;
    const plan = content.plan && typeof content.plan === "object" && !Array.isArray(content.plan)
      ? content.plan : null;
    return privateJson({
      ok: true,
      work_id: id,
      revision: {
        revisionId: String(row.revision_id),
        revisionNo: Number(row.revision_no),
        title: String(row.title ?? ""),
        status: typeof row.status === "string" ? row.status : "draft",
        bodyText,
        beats,
        savedAt: typeof row.created_at === "string" ? row.created_at : "",
        directorSource,
        plan,
        brief: typeof content.brief === "string" && content.brief
          ? content.brief
          : typeof row.plan_brief === "string" ? row.plan_brief : "",
      },
    });
  } catch {
    return privateJson({ ok: false, reason: "revision_unavailable" }, { status: 503 });
  }
}

// POST /api/studio/works/:id/revisions/:rev —— 局部改稿（CAS 校验 expected revision no）
// STC-06 Batch-08：写入按对象 Owner 放行，并把可信主体交给服务逐请求绑定（旧 operator 旁路已收紧）。
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string; rev: string }> }
) {
  const denied = await guardRoute(params, "publication.works", true);
  if (denied) { denied.headers.set("Cache-Control", "no-store"); return denied; }
  const session = await getSession();
  if (!session) return privateJson({ ok: false, reason: "login_required" }, { status: 401 });
  const { id, rev } = await params;
  let beat_diff: unknown;
  try {
    const body = (await req.json()) as { beat_diff?: unknown };
    beat_diff = body.beat_diff;
  } catch {
    return privateJson({ ok: false, reason: "bad_request" }, { status: 400 });
  }
  if (!Array.isArray(beat_diff)) {
    return privateJson({ ok: false, reason: "beat_diff_required" }, { status: 400 });
  }
  const expected = revisionNumber(rev);
  if (expected === null) {
    return privateJson({ ok: false, reason: "invalid_revision" }, { status: 400 });
  }
  let result;
  try { result = await reviseBeat(
    id,
    expected,
    beat_diff as Array<{ index: number; patch: Record<string, unknown> }>,
    session.uid
  ); } catch (error) {
    if (error instanceof Error && error.message === "invalid_beat_diff")
      return privateJson({ ok: false, reason: "invalid_beat_diff" }, { status: 400 });
    throw error;
  }
  if (!result) return privateJson({ ok: false, reason: "no_revision" }, { status: 404 });
  if (result.forbidden) return privateJson({ ok: false, reason: "forbidden" }, { status: 403 });
  if (result.conflict) {
    return privateJson({ ok: false, reason: "version_conflict", revision_no: result.revisionNo }, { status: 409 });
  }
  return privateJson({ ok: true, revision_id: result.revisionId, revision_no: result.revisionNo });
}
