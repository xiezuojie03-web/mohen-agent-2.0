// apps/web/lib/admin-submissions.ts — Batch-09 / API §15.1 投稿队列、详情与决定的冻结对象绑定
//
// 只读投影：API-009 列表与 API-010 详情都按 SubmissionSnapshot / 已投稿 revision 的精确引用返回，
// 不回退 getLatestRevision、不以 200/null 冒充缺失，不签发资格、不写任何表。
// 决定写入仍由既有 /api/governance/gates/decisions → formalDecide → publication.decide_editorial
// 在写入前重新核同一快照、主体、版本与当前资格。
import { queryRows } from "@mohen/data-access";

const UUID_RE = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

function canonicalUuid(value: unknown): string | null {
  return typeof value === "string" && UUID_RE.test(value.trim()) ? value.trim().toLowerCase() : null;
}

function readJsonArray(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  }
  return [];
}

export type AdminSubmissionSourceType = "studio_snapshot" | "legacy_submission";
export type AdminSubmissionSourceFilter = "all" | "formal" | "legacy";

export interface AdminSubmissionListItem {
  work_id: string;
  revision_id: string;
  title: string;
  revision_no: string;
  created_at: string;
  content: string;
  source_type: AdminSubmissionSourceType;
  formal: boolean;
  submission_id: string | null;
  submission_bound: boolean;
  submission_content_hash: string | null;
  revision_status: string | null;
}

export interface AdminSubmissionDecision {
  decision_id: string | null;
  decision: string;
  notes: string | null;
  created_at: string | null;
  operator_id: string | null;
  content_hash: string | null;
  artifact_revision: string | null;
  knowledge_gate_audit_id: string | null;
  submission_snapshot_id: string | null;
  rights_gaps: string[];
}

export interface AdminSubmissionDetail {
  ok: true;
  source_type: AdminSubmissionSourceType;
  formal: boolean;
  work_id: string;
  revision_id: string;
  revision_no: string;
  title: string;
  content: string;
  created_at: string;
  submission_id: string | null;
  submission_bound: boolean;
  submission: {
    snapshot_id: string;
    work_id: string;
    revision_id: string;
    revision_no: string;
    content_hash: string | null;
    artifact_revision: string | null;
    knowledge_gate_audit_id: string | null;
    submitted_by: string | null;
    created_at: string;
  } | null;
  revision: {
    revision_id: string;
    work_id: string;
    revision_no: string;
    title: string;
    description: string | null;
    status: string | null;
    content: string;
    created_at: string;
  };
  decision: AdminSubmissionDecision | null;
  approvable: boolean;
  actions: string[];
  note: string;
}

export type AdminSubmissionListResult =
  | { ok: true; items: AdminSubmissionListItem[]; submissions: AdminSubmissionListItem[]; source: AdminSubmissionSourceFilter; page: { limit: number; has_more: boolean; next_cursor: string | null } }
  | { ok: false; status: number; reason: string };

export type AdminSubmissionDetailResult =
  | AdminSubmissionDetail
  | { ok: false; status: number; reason: string };

type CursorKey = { created_at: string; work_id: string; revision_id: string };
type CursorPayload = { v: 1; scope: string; source: AdminSubmissionSourceFilter; after: CursorKey };

function encodeCursor(payload: CursorPayload): string {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

function decodeCursor(cursor: string): CursorPayload | null {
  if (!/^[A-Za-z0-9_-]{8,2048}$/.test(cursor)) return null;
  try {
    const raw = Buffer.from(cursor, "base64url").toString("utf8");
    const parsed = JSON.parse(raw) as Partial<CursorPayload>;
    if (!parsed || parsed.v !== 1 || typeof parsed.scope !== "string"
      || (parsed.source !== "all" && parsed.source !== "formal" && parsed.source !== "legacy")
      || !parsed.after || typeof parsed.after !== "object"
      || typeof parsed.after.created_at !== "string"
      || typeof parsed.after.work_id !== "string" || typeof parsed.after.revision_id !== "string") return null;
    return parsed as CursorPayload;
  } catch { return null; }
}

function compareItems(a: AdminSubmissionListItem, b: AdminSubmissionListItem): number {
  // 按提交时间倒序，再按稳定唯一引用排序（API §15.1）。
  const ta = String(a.created_at ?? "");
  const tb = String(b.created_at ?? "");
  if (ta !== tb) return ta < tb ? 1 : -1;
  if (a.work_id !== b.work_id) return a.work_id < b.work_id ? -1 : 1;
  if (a.revision_id !== b.revision_id) return a.revision_id < b.revision_id ? -1 : 1;
  const sa = a.submission_id ?? "";
  const sb = b.submission_id ?? "";
  return sa < sb ? -1 : sa > sb ? 1 : 0;
}

function isAfterCursor(item: AdminSubmissionListItem, key: CursorKey): boolean {
  const ta = String(item.created_at ?? "");
  if (ta !== key.created_at) return ta < key.created_at;
  if (item.work_id !== key.work_id) return item.work_id > key.work_id;
  if (item.revision_id !== key.revision_id) return item.revision_id > key.revision_id;
  // 精确游标项本身不得再次包含在续页中。
  return false;
}

async function loadAllQueueItems(source: AdminSubmissionSourceFilter): Promise<{ formal: AdminSubmissionListItem[]; legacy: AdminSubmissionListItem[] }> {
  let formal: AdminSubmissionListItem[] = [];
  let legacy: AdminSubmissionListItem[] = [];
  if (source !== "legacy") {
    const rows = await queryRows(
      `select ss.snapshot_id::text as submission_id, ss.work_id::text as work_id,
              ss.revision_id::text as revision_id, ss.revision_no::text as revision_no,
              ss.created_at::text as created_at, ss.content_hash as submission_content_hash,
              coalesce(w.title, pr.title) as title, pr.content::text as content, pr.status as revision_status
         from studio.submission_snapshots ss
         join publication.work_revisions pr
           on pr.revision_id = ss.revision_id and pr.work_id = ss.work_id
         left join publication.works w on w.work_id = ss.work_id
        where not exists (
          select 1 from publication.editorial_decisions d
           where d.revision_id = ss.revision_id
        )
        order by ss.created_at desc, ss.work_id asc, ss.revision_id asc`
    );
    formal = rows.map((r) => ({
      work_id: String(r.work_id),
      revision_id: String(r.revision_id),
      title: String(r.title ?? ""),
      revision_no: String(r.revision_no ?? ""),
      created_at: String(r.created_at ?? ""),
      content: String(r.content ?? "{}"),
      source_type: "studio_snapshot" as const,
      formal: true,
      submission_id: r.submission_id ? String(r.submission_id) : null,
      submission_bound: Boolean(r.submission_id),
      submission_content_hash: r.submission_content_hash ? String(r.submission_content_hash) : null,
      revision_status: r.revision_status ? String(r.revision_status) : null,
    }));
  }
  if (source !== "formal") {
    const rows = await queryRows(
      `select w.work_id::text as work_id, pr.revision_id::text as revision_id,
              pr.title as title, pr.revision_no::text as revision_no,
              pr.content::text as content, pr.created_at::text as created_at, pr.status as revision_status
         from publication.work_revisions pr
         join publication.works w on w.work_id = pr.work_id
        where pr.status = 'submitted'
          and pr.revision_id not in (
            select revision_id from studio.work_revisions where formal_revision_id = revision_id
          )
        order by pr.created_at desc, w.work_id asc, pr.revision_id asc`
    );
    legacy = rows.map((r) => ({
      work_id: String(r.work_id),
      revision_id: String(r.revision_id),
      title: String(r.title ?? ""),
      revision_no: String(r.revision_no ?? ""),
      created_at: String(r.created_at ?? ""),
      content: String(r.content ?? "{}"),
      source_type: "legacy_submission" as const,
      formal: false,
      submission_id: null,
      submission_bound: false,
      submission_content_hash: null,
      revision_status: r.revision_status ? String(r.revision_status) : null,
    }));
  }
  return { formal, legacy };
}

/** API-009 列表：冻结投稿 + 历史已投稿修订；按提交时间倒序与稳定唯一引用排序分页。 */
export async function listAdminSubmissionQueue(input: {
  actorUserId: string;
  limit?: number | string | null;
  cursor?: string | null;
  source?: string | null;
}): Promise<AdminSubmissionListResult> {
  const rawLimit = input.limit;
  let limit = 20;
  if (rawLimit !== undefined && rawLimit !== null && rawLimit !== "") {
    const n = typeof rawLimit === "number" ? rawLimit : Number(String(rawLimit).trim());
    if (!Number.isInteger(n) || n < 1 || n > 50) return { ok: false, status: 400, reason: "invalid_limit" };
    limit = n;
  }
  const rawSource = input.source === undefined || input.source === null || input.source === ""
    ? "all" : String(input.source).trim().toLowerCase();
  if (rawSource !== "all" && rawSource !== "formal" && rawSource !== "legacy") {
    return { ok: false, status: 400, reason: "invalid_source" };
  }
  const source = rawSource as AdminSubmissionSourceFilter;
  const scope = `operator:${input.actorUserId}`;
  let cursorKey: CursorKey | null = null;
  if (typeof input.cursor === "string" && input.cursor.trim()) {
    const decoded = decodeCursor(input.cursor.trim());
    if (!decoded) return { ok: false, status: 400, reason: "invalid_cursor" };
    if (decoded.scope !== scope || decoded.source !== source) {
      return { ok: false, status: 409, reason: "cursor_reset_required" };
    }
    cursorKey = decoded.after;
  }
  try {
    const { formal, legacy } = await loadAllQueueItems(source);
    const merged = [...formal, ...legacy].sort(compareItems);
    const filtered = cursorKey ? merged.filter((item) => isAfterCursor(item, cursorKey as CursorKey)) : merged;
    const pageItems = filtered.slice(0, limit);
    const hasMore = filtered.length > limit;
    const last = pageItems[pageItems.length - 1];
    const next_cursor = hasMore && last
      ? encodeCursor({ v: 1, scope, source, after: { created_at: last.created_at, work_id: last.work_id, revision_id: last.revision_id } })
      : null;
    return {
      ok: true,
      items: pageItems,
      submissions: pageItems,
      source,
      page: { limit, has_more: hasMore, next_cursor },
    };
  } catch {
    return { ok: false, status: 503, reason: "submissions_unavailable" };
  }
}

type FormalRow = {
  submission_id: string | null; work_id: string; revision_id: string; revision_no: string | number | null;
  created_at: string | null; content_hash: string | null; artifact_revision: string | null;
  knowledge_gate_audit_id: string | null; submitted_by: string | null;
  title: string | null; revision_title: string | null; revision_description: string | null;
  revision_status: string | null; revision_created_at: string | null; content: string | null;
};

type LegacyRow = {
  work_id: string; revision_id: string; revision_no: string | number | null; title: string | null;
  description: string | null; status: string | null; content: string | null; created_at: string | null;
};

function mapFormalDecision(value: unknown): AdminSubmissionDecision | null {
  const row = (() => {
    if (!value) return null;
    if (typeof value === "string") {
      try { return JSON.parse(value) as Record<string, unknown>; } catch { return null; }
    }
    return typeof value === "object" ? value as Record<string, unknown> : null;
  })();
  if (!row || !row.decision) return null;
  return {
    decision_id: row.decision_id ? String(row.decision_id) : null,
    decision: String(row.decision),
    notes: row.notes === null || row.notes === undefined ? null : String(row.notes),
    created_at: row.created_at === null || row.created_at === undefined ? null : String(row.created_at),
    operator_id: row.operator_id === null || row.operator_id === undefined ? null : String(row.operator_id),
    content_hash: row.content_hash === null || row.content_hash === undefined ? null : String(row.content_hash),
    artifact_revision: row.artifact_revision === null || row.artifact_revision === undefined ? null : String(row.artifact_revision),
    knowledge_gate_audit_id: row.knowledge_gate_audit_id === null || row.knowledge_gate_audit_id === undefined
      ? null : String(row.knowledge_gate_audit_id),
    submission_snapshot_id: row.submission_snapshot_id === null || row.submission_snapshot_id === undefined
      ? null : String(row.submission_snapshot_id),
    rights_gaps: readJsonArray(row.rights_gaps).map((g) =>
      g && typeof g === "object" && "code" in g ? String((g as { code: unknown }).code) : String(g)),
  };
}

function mapLegacyDecision(value: unknown): AdminSubmissionDecision | null {
  const row = (() => {
    if (!value) return null;
    if (typeof value === "string") {
      try { return JSON.parse(value) as Record<string, unknown>; } catch { return null; }
    }
    return typeof value === "object" ? value as Record<string, unknown> : null;
  })();
  if (!row || !row.decision) return null;
  return {
    decision_id: null,
    decision: String(row.decision),
    notes: row.note === null || row.note === undefined ? null : String(row.note),
    created_at: row.reviewed_at === null || row.reviewed_at === undefined ? null : String(row.reviewed_at),
    operator_id: row.reviewer === null || row.reviewer === undefined ? null : String(row.reviewer),
    content_hash: null,
    artifact_revision: null,
    knowledge_gate_audit_id: null,
    submission_snapshot_id: null,
    rights_gaps: [],
  };
}

const DETAIL_NOTE = "只读投稿详情：按精确 Work / Revision / SubmissionSnapshot 绑定返回；本页不签发资格、不改变任何决定或发布指针。已裁决对象不再显示为可批准。";

/** API-010 详情：保留 work_id 路径语义；正式项沿 SubmissionSnapshot 精确修订，历史项只读唯一可验证的已投稿版本。 */
export async function readAdminSubmissionDetail(input: {
  workId: string;
  revisionId?: string | null;
  submissionId?: string | null;
}): Promise<AdminSubmissionDetailResult> {
  const workId = canonicalUuid(input.workId);
  if (!workId) return { ok: false, status: 400, reason: "invalid_work_id" };
  const rawRevision = input.revisionId === undefined || input.revisionId === null || input.revisionId === ""
    ? null : String(input.revisionId).trim();
  const rawSubmission = input.submissionId === undefined || input.submissionId === null || input.submissionId === ""
    ? null : String(input.submissionId).trim();
  const revisionId = rawRevision === null ? null : canonicalUuid(rawRevision);
  if (rawRevision !== null && !revisionId) return { ok: false, status: 400, reason: "invalid_revision_id" };
  const submissionId = rawSubmission === null ? null : canonicalUuid(rawSubmission);
  if (rawSubmission !== null && !submissionId) return { ok: false, status: 400, reason: "invalid_submission_id" };

  try {
    const workRows = await queryRows(
      "select 1 as ok from publication.works where work_id = :'wid'::uuid",
      { wid: workId }
    );
    if (!workRows.length) return { ok: false, status: 404, reason: "not_found" };

    const formalRows = (await queryRows(
      `select ss.snapshot_id::text as submission_id, ss.work_id::text as work_id,
              ss.revision_id::text as revision_id, ss.revision_no,
              ss.created_at::text as created_at, ss.content_hash, ss.artifact_revision,
              ss.knowledge_gate_audit_id::text as knowledge_gate_audit_id, ss.submitted_by,
              coalesce(w.title, pr.title) as title, pr.title as revision_title,
              pr.description as revision_description, pr.status as revision_status,
              pr.created_at::text as revision_created_at, pr.content::text as content
         from studio.submission_snapshots ss
         join publication.work_revisions pr
           on pr.revision_id = ss.revision_id and pr.work_id = ss.work_id
         left join publication.works w on w.work_id = ss.work_id
        where ss.work_id = :'wid'::uuid
        order by ss.revision_no desc, ss.created_at desc`,
      { wid: workId }
    )) as unknown as FormalRow[];

    if (formalRows.length > 0) {
      let matches = formalRows;
      if (revisionId) matches = matches.filter((r) => String(r.revision_id).toLowerCase() === revisionId);
      if (submissionId) matches = matches.filter((r) => String(r.submission_id ?? "").toLowerCase() === submissionId);
      if ((!revisionId && !submissionId)) {
        if (matches.length > 1) return { ok: false, status: 409, reason: "ambiguous_submission_refs" };
      } else if (matches.length !== 1) {
        return { ok: false, status: 409, reason: "binding_mismatch" };
      }
      const row = matches[0];
      const decisionRows = (await queryRows(
        `select d.decision_id::text as decision_id, d.decision, d.notes, d.created_at::text as created_at,
                d.operator_id, d.content_hash, d.artifact_revision,
                d.knowledge_gate_audit_id::text as knowledge_gate_audit_id,
                d.submission_snapshot_id::text as submission_snapshot_id,
                coalesce(d.rights_gaps, '[]'::jsonb)::text as rights_gaps
           from publication.editorial_decisions d
          where d.revision_id = :'rid'::uuid
          order by d.created_at desc limit 1`,
        { rid: String(row.revision_id) }
      )) as unknown as Array<Record<string, unknown>>;
      const decision = mapFormalDecision(decisionRows[0] ?? null);
      const approvable = decision === null;
      return {
        ok: true,
        source_type: "studio_snapshot",
        formal: true,
        work_id: workId,
        revision_id: String(row.revision_id),
        revision_no: String(row.revision_no ?? ""),
        title: String(row.revision_title ?? row.title ?? ""),
        content: String(row.content ?? "{}"),
        created_at: String(row.created_at ?? ""),
        submission_id: row.submission_id ? String(row.submission_id) : null,
        submission_bound: Boolean(row.submission_id),
        submission: {
          snapshot_id: String(row.submission_id ?? ""),
          work_id: workId,
          revision_id: String(row.revision_id),
          revision_no: String(row.revision_no ?? ""),
          content_hash: row.content_hash ? String(row.content_hash) : null,
          artifact_revision: row.artifact_revision ? String(row.artifact_revision) : null,
          knowledge_gate_audit_id: row.knowledge_gate_audit_id ? String(row.knowledge_gate_audit_id) : null,
          submitted_by: row.submitted_by ? String(row.submitted_by) : null,
          created_at: String(row.created_at ?? ""),
        },
        revision: {
          revision_id: String(row.revision_id),
          work_id: workId,
          revision_no: String(row.revision_no ?? ""),
          title: String(row.revision_title ?? row.title ?? ""),
          description: row.revision_description === null || row.revision_description === undefined
            ? null : String(row.revision_description),
          status: row.revision_status ? String(row.revision_status) : null,
          content: String(row.content ?? "{}"),
          created_at: String(row.revision_created_at ?? row.created_at ?? ""),
        },
        decision,
        approvable,
        actions: approvable ? ["approved", "changes_requested", "rejected"] : [],
        note: DETAIL_NOTE,
      };
    }

    // 工作无任何正式快照时，才按历史已投稿修订处理；历史项不伪造正式快照。
    if (submissionId) return { ok: false, status: 409, reason: "binding_mismatch" };
    const legacyRows = (await queryRows(
      `select w.work_id::text as work_id, pr.revision_id::text as revision_id,
              pr.revision_no, pr.title, pr.description, pr.status,
              pr.content::text as content, pr.created_at::text as created_at
         from publication.work_revisions pr
         join publication.works w on w.work_id = pr.work_id
        where pr.work_id = :'wid'::uuid and pr.status = 'submitted'
        order by pr.revision_no desc limit 20`,
      { wid: workId }
    )) as unknown as LegacyRow[];
    if (legacyRows.length === 0) return { ok: false, status: 404, reason: "not_found" };
    let legacyMatches = legacyRows;
    if (revisionId) legacyMatches = legacyMatches.filter((r) => String(r.revision_id).toLowerCase() === revisionId);
    if (legacyMatches.length === 0) return { ok: false, status: 409, reason: "binding_mismatch" };
    if (legacyMatches.length > 1) return { ok: false, status: 409, reason: "ambiguous_submission_refs" };
    const row = legacyMatches[0];
    const legacyDecisionRows = (await queryRows(
      `select decision, reviewer, note, reviewed_at::text as reviewed_at
         from control.work_publication_decisions
        where work_id = :'wid'::uuid and revision_id = :'rid'::uuid
        order by reviewed_at desc limit 1`,
      { wid: workId, rid: String(row.revision_id) }
    )) as unknown as Array<Record<string, unknown>>;
    const decision = mapLegacyDecision(legacyDecisionRows[0] ?? null);
    const approvable = decision === null;
    return {
      ok: true,
      source_type: "legacy_submission",
      formal: false,
      work_id: workId,
      revision_id: String(row.revision_id),
      revision_no: String(row.revision_no ?? ""),
      title: String(row.title ?? ""),
      content: String(row.content ?? "{}"),
      created_at: String(row.created_at ?? ""),
      submission_id: null,
      submission_bound: false,
      submission: null,
      revision: {
        revision_id: String(row.revision_id),
        work_id: workId,
        revision_no: String(row.revision_no ?? ""),
        title: String(row.title ?? ""),
        description: row.description === null || row.description === undefined ? null : String(row.description),
        status: row.status ? String(row.status) : null,
        content: String(row.content ?? "{}"),
        created_at: String(row.created_at ?? ""),
      },
      decision,
      approvable,
      actions: approvable ? ["approved", "changes_requested", "rejected"] : [],
      note: DETAIL_NOTE,
    };
  } catch {
    return { ok: false, status: 503, reason: "submission_detail_unavailable" };
  }
}
