import { NextResponse } from "next/server";
import { queryRows } from "@mohen/data-access";
import { commitWorkRevision } from "../../../../../../lib/studio-director";
import { guardRoute } from "../../../../../../lib/guard";
import { getSession } from "../../../../../../lib/session";
import { readJsonColumn } from "../../../../../../lib/db-json";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function privateJson(body: unknown, init: { status?: number } = {}) {
  return NextResponse.json(body, { ...init, headers: { "Cache-Control": "no-store" } });
}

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

// GET /api/studio/works/:id/revisions —— 当前 Work 的不可变修订历史（仅作品 Owner 本人）
// H-08：只读既有真源 publication.work_revisions，不新建正文表；私有正文与草稿不外泄。
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardRoute(params, "publication.works");
  if (denied) {
    denied.headers.set("Cache-Control", "no-store");
    return denied;
  }
  const session = await getSession();
  if (!session) return privateJson({ ok: false, reason: "login_required" }, { status: 401 });
  const { id } = await params;
  try {
    const owned = await queryRows(
      "select work_id::text as work_id from publication.works where work_id=:'wid' and owner_user_id=:'uid'",
      { wid: id, uid: session.uid }
    );
    if (!owned.length) return privateJson({ ok: false, reason: "forbidden" }, { status: 403 });
    const rows = await queryRows(
      `select r.revision_id::text as revision_id, r.revision_no, r.title, r.status, r.content,
              r.created_at::text as created_at,
              d.brief as plan_brief
         from publication.work_revisions r
         left join public.director_plans d
           on d.plan_id::text = r.content->'director_source'->>'plan_id'
        where r.work_id=:'wid'
        order by r.revision_no desc limit 50`,
      { wid: id }
    );
    const revisions = rows.map((row) => {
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
      return {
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
      };
    }).reverse();
    return privateJson({ ok: true, work_id: id, revisions });
  } catch {
    return privateJson({ ok: false, reason: "revision_history_unavailable" }, { status: 503 });
  }
}

// POST /api/studio/works/:id/revisions —— 保存不可变 WorkRevision（E1-3，对齐候选 works/:id/revisions）
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardRoute(params, "publication.works");
  if (denied) return denied;
  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false, reason: "login_required" }, { status: 401 });
  const { id } = await params;
  let plan_id: unknown;
  let expected_revision_no: unknown;
  let rights_acknowledged: unknown;
  try {
    const body = (await req.json()) as { plan_id?: unknown; expected_revision_no?: unknown; rights_acknowledged?: unknown };
    plan_id = body.plan_id;
    expected_revision_no = body.expected_revision_no;
    rights_acknowledged = body.rights_acknowledged;
  } catch {
    return NextResponse.json({ ok: false, reason: "bad_request" }, { status: 400 });
  }
  if (typeof plan_id !== "string") {
    return NextResponse.json({ ok: false, reason: "plan_id_required" }, { status: 400 });
  }
  if (expected_revision_no !== undefined && (!Number.isInteger(expected_revision_no) || (expected_revision_no as number) < 0)) {
    return NextResponse.json({ ok: false, reason: "invalid_expected_revision_no" }, { status: 400 });
  }
  const rev = await commitWorkRevision(id, plan_id, expected_revision_no as number | undefined,
    { ...(rights_acknowledged === true ? { rightsAcknowledged: true } : {}), actorUserId: session.uid });
  if (!rev) {
    return NextResponse.json({ ok: false, reason: "no_selected_plan" }, { status: 400 });
  }
  if (rev.conflict) {
    return NextResponse.json({ ok: false, reason: "version_conflict", revision_no: rev.revisionNo }, { status: 409 });
  }
  return NextResponse.json({ ok: true, ...rev });
}
