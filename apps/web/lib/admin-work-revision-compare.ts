// apps/web/lib/admin-work-revision-compare.ts — ADM-007 精确双修订比较（只读）
//
// 唯一正文真源为 Publication 正文表：正式修订读 studio.work_revisions；
// 历史修订只读 publication.work_revisions。每条修订只从其中一张真源整行读取，
// 绝不拼接两表字段或 Studio 页面封套，并把 source_table 如实回传。
// 只读、不新建比较结果表、不修改任何行；跨 Work、非法修订标识、缺修订一律失败关闭。
import { queryRows } from "@mohen/data-access";
import { readJsonColumn } from "./db-json";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface RevisionCompareSide {
  source_table: "studio.work_revisions" | "publication.work_revisions";
  work_id: string;
  revision_id: string;
  revision_no: string;
  title: string | null;
  status: string | null;
  qualification: string | null;
  content_hash: string | null;
  created_at: string;
  beat_count: number;
  /** 来自唯一正文真源 content.beats 的稳定摘要，不含页面封套字段。 */
  beats: Array<Record<string, unknown>>;
  provenance_refs: string[];
  media: Array<Record<string, unknown>>;
  rights_acknowledged: boolean | null;
  director_source: Record<string, unknown> | null;
  source_and_rights_refs: unknown;
  depends_on_director_plan: string | null;
}

export interface RevisionCompareDiff {
  title_changed: boolean;
  content_hash_changed: boolean;
  qualification_changed: boolean;
  director_plan_changed: boolean;
  beats: { added: number[]; removed: number[]; changed: number[]; unchanged_count: number };
  provenance_refs: { base_only: string[]; target_only: string[]; identical: boolean };
  media: { base_only: string[]; target_only: string[]; identical: boolean };
  rights_acknowledged: { base: boolean | null; target: boolean | null; changed: boolean };
}

function stable(value: unknown): string {
  try { return JSON.stringify(value) ?? ""; } catch { return String(value); }
}

function objectArray(value: unknown): Array<Record<string, unknown>> {
  return Array.isArray(value)
    ? value.filter((x): x is Record<string, unknown> => Boolean(x) && typeof x === "object" && !Array.isArray(x))
    : [];
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.map((x) => String(x)) : [];
}

function refKeys(media: Array<Record<string, unknown>>): string[] {
  return media.map((m) => String(m.asset_id ?? m.original_id ?? m.ref ?? stable(m))).sort();
}

/** 纯函数差异计算：固定下标对齐 beats，逐项比较正文内容、来源引用与媒体引用。 */
export function diffRevisionSides(base: RevisionCompareSide, target: RevisionCompareSide): RevisionCompareDiff {
  const added: number[] = [];
  const removed: number[] = [];
  const changed: number[] = [];
  let unchangedCount = 0;
  const max = Math.max(base.beats.length, target.beats.length);
  for (let i = 0; i < max; i++) {
    const b = base.beats[i];
    const t = target.beats[i];
    if (!b) added.push(i);
    else if (!t) removed.push(i);
    else if (stable(b) !== stable(t)) changed.push(i);
    else unchangedCount++;
  }
  const baseRefs = new Set(base.provenance_refs);
  const targetRefs = new Set(target.provenance_refs);
  const baseMedia = refKeys(base.media);
  const targetMedia = refKeys(target.media);
  return {
    title_changed: base.title !== target.title,
    content_hash_changed: base.content_hash !== target.content_hash,
    qualification_changed: base.qualification !== target.qualification,
    director_plan_changed: base.depends_on_director_plan !== target.depends_on_director_plan,
    beats: { added, removed, changed, unchanged_count: unchangedCount },
    provenance_refs: {
      base_only: [...baseRefs].filter((x) => !targetRefs.has(x)).sort(),
      target_only: [...targetRefs].filter((x) => !baseRefs.has(x)).sort(),
      identical: stable([...baseRefs].sort()) === stable([...targetRefs].sort()),
    },
    media: {
      base_only: baseMedia.filter((x) => !targetMedia.includes(x)),
      target_only: targetMedia.filter((x) => !baseMedia.includes(x)),
      identical: stable(baseMedia) === stable(targetMedia),
    },
    rights_acknowledged: {
      base: base.rights_acknowledged,
      target: target.rights_acknowledged,
      changed: base.rights_acknowledged !== target.rights_acknowledged,
    },
  };
}

function toSide(row: Record<string, unknown>, sourceTable: RevisionCompareSide["source_table"]): RevisionCompareSide {
  const content = readJsonColumn<Record<string, unknown>>(row.content, {});
  const beats = objectArray(content.beats);
  const media = objectArray(content.media);
  const rights = content.rights_acknowledged;
  const directorSource = content.director_source;
  return {
    source_table: sourceTable,
    work_id: String(row.work_id),
    revision_id: String(row.revision_id),
    revision_no: String(row.revision_no),
    title: row.title == null ? null : String(row.title),
    status: row.status == null ? null : String(row.status),
    qualification: row.qualification == null ? null : String(row.qualification),
    content_hash: row.content_hash == null ? null : String(row.content_hash),
    created_at: String(row.created_at),
    beat_count: beats.length,
    beats,
    provenance_refs: stringArray(content.provenanceRefs ?? content.provenance_refs),
    media,
    rights_acknowledged: typeof rights === "boolean" ? rights : null,
    director_source: directorSource && typeof directorSource === "object" && !Array.isArray(directorSource)
      ? (directorSource as Record<string, unknown>) : null,
    source_and_rights_refs: readJsonColumn<unknown>(row.source_and_rights_refs, null),
    depends_on_director_plan: row.depends_on_director_plan == null ? null : String(row.depends_on_director_plan),
  };
}

export type CompareResult =
  | {
      ok: true;
      schema: "mohen.admin-work-revision-compare.v1";
      source: "publication_revision_truth_tables";
      work_id: string;
      base: RevisionCompareSide;
      target: RevisionCompareSide;
      diff: RevisionCompareDiff;
    }
  | { ok: false; status: 400 | 404; reason: string };

/** 服务端精确读取同一 Work 的两个修订并生成结构化差异。 */
export async function compareExactWorkRevisions(input: {
  work_id: unknown;
  base_revision_id: unknown;
  target_revision_id: unknown;
}): Promise<CompareResult> {
  const { work_id, base_revision_id, target_revision_id } = input;
  if (![work_id, base_revision_id, target_revision_id].every((x) => typeof x === "string" && UUID.test(x))) {
    return { ok: false, status: 400, reason: "invalid_revision_selector" };
  }
  if (base_revision_id === target_revision_id) {
    return { ok: false, status: 400, reason: "identical_revision_selector" };
  }
  const params = { wid: work_id as string, base: base_revision_id as string, target: target_revision_id as string };
  const byId = new Map<string, RevisionCompareSide>();

  // 1) 正式 Studio 修订真源（含 qualification / content_hash / 权利引用 / 导演方案绑定）
  const formalRows = await queryRows(
    `select work_id::text as work_id, revision_id::text as revision_id,
            revision_no::text as revision_no, title, publication_status as status, qualification,
            content_hash, created_at::text as created_at, content::text as content,
            source_and_rights_refs::text as source_and_rights_refs,
            depends_on_director_plan::text as depends_on_director_plan
       from studio.work_revisions
      where work_id = :'wid'::uuid
        and revision_id in (:'base'::uuid, :'target'::uuid)`,
    params
  );
  for (const r of formalRows as Array<Record<string, unknown>>) {
    byId.set(String(r.revision_id), toSide(r, "studio.work_revisions"));
  }

  // 2) 历史 Publication 修订真源：仅为不在正式表中的精确修订补读整行，不拼接字段
  const missing = [base_revision_id, target_revision_id].filter((id) => !byId.has(id as string));
  if (missing.length) {
    const legacyRows = await queryRows(
      `select work_id::text as work_id, revision_id::text as revision_id,
              revision_no::text as revision_no, title, status,
              created_at::text as created_at, content::text as content
         from publication.work_revisions
        where work_id = :'wid'::uuid
          and revision_id in (:'base'::uuid, :'target'::uuid)`,
      params
    );
    for (const r of legacyRows as Array<Record<string, unknown>>) {
      const id = String(r.revision_id);
      if (missing.includes(id)) byId.set(id, toSide(r, "publication.work_revisions"));
    }
  }

  const base = byId.get(base_revision_id as string);
  const target = byId.get(target_revision_id as string);
  if (!base || !target) {
    return { ok: false, status: 404, reason: "revision_work_mismatch_or_not_found" };
  }
  return {
    ok: true,
    schema: "mohen.admin-work-revision-compare.v1",
    source: "publication_revision_truth_tables",
    work_id: work_id as string,
    base,
    target,
    diff: diffRevisionSides(base, target),
  };
}
