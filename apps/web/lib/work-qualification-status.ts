// apps/web/lib/work-qualification-status.ts — 已发布作品的观看资格现状（只读）
//
// 目的：作品从 WATCH 消失时，界面必须能直接说出「为什么」，而不是让运营在日历、
// 缓存、权限之间猜。资格只按内容/依赖指纹判定：
//   · 作品正文或它引用的知识对象内容一变，签名即失效（须按新内容重新签发）；
//   · 内容不变、签发身份仍在、权利未过期，就一直是有效的——不存在按日历到期。
//
// 本模块不签发任何 Gate、不改任何行。它只是把 control.gate_audits 的真实状态
// 翻译成一句可读的结论：现在能否被观看，若不能，卡在哪一层。
import { queryRows, workContentDigest } from "@mohen/data-access";
import { readJsonColumn } from "./db-json";

/** WATCH 消费器认可的 G5 对象族（与 work-qualification-reader 的 KINDS 一致；
 *  以字面量写在 SQL 中，避免数组参数在 psql/pg 两种驱动下的转义差异）。 */

export type WorkQualificationState =
  | "current"          // 当前有效，可被观看
  | "content_changed"  // 作品正文或绑定指纹与签发时不一致
  | "upstream_changed" // 上游知识对象内容已变，下游连带失效
  | "identity_broken"  // 签发身份/策略已失效（撤权、停用）
  | "never_qualified"  // 从未取得观看资格
  | "rights_blocked";  // 媒体权利或权利确认缺失

export interface WorkQualificationStatus {
  work_id: string;
  revision_id: string;
  state: WorkQualificationState;
  /** 面向运营的一句中文结论。 */
  reason: string;
  /** 定位到的失效层（如 "G4/finding"），无则为 null。 */
  failing_layer: string | null;
  /** 最近一次观看资格签发时间。 */
  signed_at: string | null;
}

const LABEL: Record<WorkQualificationState, string> = {
  current: "资格有效",
  content_changed: "内容已变·须重签",
  upstream_changed: "上游内容已变·须重跑知识链后重签",
  identity_broken: "签发身份或策略失效",
  never_qualified: "从未取得观看资格",
  rights_blocked: "媒体权利未确认",
};

export function qualificationLabel(state: WorkQualificationState): string {
  return LABEL[state] ?? state;
}

const CHAIN_SQL = `
with recursive deps(id) as (
  select :'audit'::uuid union
  select (d.value->>'gate_audit_id')::uuid from deps x
   join control.gate_audits a on a.gate_audit_id = x.id
   join control.gate_candidates c on c.candidate_id = a.candidate_id
   cross join lateral jsonb_array_elements(c.dependency_snapshot) d
)
select a.gate_code, a.object_type,
  (a.artifact_revision = control.artifact_revision_for(a.object_type, a.object_id)) as self_content_ok,
  (q.gate_audit_id is not null) as has_current_row,
  (u.status = 'active') as reviewer_active,
  (p.enabled is true) as policy_enabled,
  (select coalesce(bool_and(parent.qualification_digest is not distinct from d.value->>'qualification_digest'
                            and parent.artifact_revision is not distinct from d.value->>'artifact_revision'), true)
     from jsonb_array_elements(c.dependency_snapshot) d
     left join control.gate_audits parent on parent.gate_audit_id = (d.value->>'gate_audit_id')::uuid) as deps_match
from deps x
 join control.gate_audits a on a.gate_audit_id = x.id
 left join control.gate_candidates c on c.candidate_id = a.candidate_id
 left join control.qualification_current q on q.gate_audit_id = a.gate_audit_id
 left join public.users u on u.user_id = a.reviewer_user_id
 left join control.gate_policy_versions p on p.gate_code = a.gate_code and p.rule_version = a.rule_version
order by a.gate_code, a.object_type`;

type ChainRow = {
  gate_code: string; object_type: string;
  self_content_ok: boolean | null; has_current_row: boolean | null;
  reviewer_active: boolean | null; policy_enabled: boolean | null; deps_match: boolean | null;
};

/** 单部作品：按 WATCH 消费器的真实判据复核，并给出卡点。 */
export async function getWorkQualificationStatus(
  workId: string,
  revisionId: string,
  content: unknown
): Promise<WorkQualificationStatus> {
  const base: WorkQualificationStatus = {
    work_id: workId, revision_id: revisionId, state: "never_qualified",
    reason: LABEL.never_qualified, failing_layer: null, signed_at: null,
  };

  const body = content && typeof content === "object" ? (content as Record<string, unknown>) : {};
  const media = Array.isArray(body.media) ? body.media : [];
  const rightsProblem = !media.length && body.rights_acknowledged !== true
    ? "本作无媒体，但未声明「不含第三方媒体」（rights_acknowledged）"
    : media.some((m) => !m || typeof m !== "object"
        || (m as Record<string, unknown>).rights_status !== "cleared"
        || typeof (m as Record<string, unknown>).license !== "string"
        || !String((m as Record<string, unknown>).license).trim())
      ? "媒体权利未逐项 cleared 或缺少许可依据"
      : null;

  const g5 = await queryRows(
    `select g.gate_audit_id::text as id, g.object_type,
            g.details->'work_revision_binding'->>'content_sha256' as bound_digest,
            g.signed_at::text as signed_at,
            control.current_qualification_is_valid(g.gate_audit_id) as is_current
       from control.gate_audits g
      where g.gate_code = 'G5' and g.consumer = 'watch'
        and g.object_type in ('world_projection', 'agent_context', 'story_seed',
                              'discovery_path', 'map_timeline_projection', 'evidence_pointer')
        and g.details->'work_revision_binding'->>'work_id' = :'wid'
      order by g.signed_at desc limit 1`,
    { wid: workId }
  ) as unknown as Array<{ id: string; object_type: string; bound_digest: string | null; signed_at: string; is_current: boolean }>;

  const latest = g5[0];
  if (!latest) {
    return {
      ...base,
      state: "never_qualified",
      reason: rightsProblem
        ? `该版本从未取得观看资格（无独立签发的 G5 观看资格）；另有权利问题：${rightsProblem}`
        : "该版本从未取得观看资格（无独立签发的 G5 观看资格）",
    };
  }
  const stamped: WorkQualificationStatus = { ...base, signed_at: latest.signed_at };
  if (rightsProblem) {
    return { ...stamped, state: "rights_blocked", reason: rightsProblem };
  }

  if (typeof latest.bound_digest === "string" && latest.bound_digest !== workContentDigest(body)) {
    return { ...stamped, state: "content_changed", reason: "作品正文在签发之后被改写，须按当前正文重新签发" };
  }
  if (latest.is_current === true) {
    return { ...stamped, state: "current", reason: LABEL.current };
  }

  const chain = await queryRows(CHAIN_SQL, { audit: latest.id }) as unknown as ChainRow[];
  const contentBreak = chain.find((n) => n.self_content_ok !== true);
  if (contentBreak) {
    return {
      ...stamped, state: contentBreak.object_type === latest.object_type ? "content_changed" : "upstream_changed",
      reason: contentBreak.object_type === latest.object_type
        ? "本作绑定的知识对象内容在签发之后被改写，须按当前内容重新签发"
        : `上游 ${contentBreak.gate_code}/${contentBreak.object_type} 的内容已变，下游资格连带失效；须按新内容重跑该层并重签`,
      failing_layer: `${contentBreak.gate_code}/${contentBreak.object_type}`,
    };
  }
  const identityBreak = chain.find((n) => n.has_current_row !== true || n.reviewer_active === false || n.policy_enabled === false);
  if (identityBreak) {
    return {
      ...stamped, state: "identity_broken",
      reason: `签发身份或策略已失效（${identityBreak.gate_code}/${identityBreak.object_type}）`,
      failing_layer: `${identityBreak.gate_code}/${identityBreak.object_type}`,
    };
  }
  const depBreak = chain.find((n) => n.deps_match === false);
  if (depBreak) {
    return {
      ...stamped, state: "upstream_changed",
      reason: `依赖链上的签发摘要发生变化（${depBreak.gate_code}/${depBreak.object_type}），下游资格连带失效`,
      failing_layer: `${depBreak.gate_code}/${depBreak.object_type}`,
    };
  }
  return { ...stamped, state: "identity_broken", reason: "资格未通过当前性校验，但未定位到单一原因" };
}

/** 所有已发布作品的资格现状（运营视角）。 */
export async function listPublishedWorkQualification(): Promise<WorkQualificationStatus[]> {
  const pointers = await queryRows(
    `select p.work_id::text as work_id,
            coalesce(p.studio_revision_id, p.revision_id)::text as revision_id,
            r.content::text as content
       from publication.published_pointers p
       left join publication.work_revisions r
              on r.revision_id = coalesce(p.studio_revision_id, p.revision_id)
      order by p.published_at desc`
  ) as unknown as Array<{ work_id: string; revision_id: string; content: string | null }>;

  const out: WorkQualificationStatus[] = [];
  for (const p of pointers) {
    let content: unknown = {};
    try { content = readJsonColumn<Record<string, unknown>>(p.content, {}); } catch { content = {}; }
    out.push(await getWorkQualificationStatus(p.work_id, p.revision_id, content));
  }
  return out;
}

export interface WorkInventoryItem {
  work_id: string;
  title: string;
  creator: string | null;
  created_at: string;
  revisions: number;
  latest_status: string | null;
  pointers: number;
  /** 已发布作品给资格结论；未发布给「未发布」事实。 */
  published: boolean;
  state: WorkQualificationState | "unpublished";
  label: string;
  reason: string;
  failing_layer: string | null;
  signed_at: string | null;
}

/** 全部作品清单（含草稿与未发布）：把库里每一部作品都摆到运营面前。 */
export async function listWorkInventory(): Promise<WorkInventoryItem[]> {
  const works = await queryRows(
    `select w.work_id::text as work_id, w.title, w.creator, w.created_at::text as created_at,
            (select count(*)::int from publication.work_revisions r where r.work_id = w.work_id) as revisions,
            (select r.status from publication.work_revisions r
              where r.work_id = w.work_id order by r.revision_no desc limit 1) as latest_status,
            (select count(*)::int from publication.published_pointers p where p.work_id = w.work_id) as pointers,
            (select r.revision_id::text from publication.work_revisions r
              where r.work_id = w.work_id order by r.revision_no desc limit 1) as latest_revision_id,
            (select r.content::text from publication.work_revisions r
              where r.work_id = w.work_id order by r.revision_no desc limit 1) as content
       from publication.works w
      order by w.created_at desc`
  ) as unknown as Array<{
    work_id: string; title: string; creator: string | null; created_at: string;
    revisions: number; latest_status: string | null; pointers: number;
    latest_revision_id: string | null; content: string | null;
  }>;

  // 判定逐部独立：并发取，避免 N 部作品串行等 N 轮往返（管理台总览会一次问全部作品）。
  return Promise.all(works.map(async (w) => {
    const base = {
      work_id: w.work_id, title: w.title ?? "", creator: w.creator ?? null,
      created_at: w.created_at, revisions: Number(w.revisions),
      latest_status: w.latest_status ?? null, pointers: Number(w.pointers),
    };
    if (Number(w.pointers) > 0) {
      let content: unknown = {};
      try { content = readJsonColumn<Record<string, unknown>>(w.content, {}); } catch { content = {}; }
      const status = await getWorkQualificationStatus(w.work_id, w.latest_revision_id ?? "", content);
      return { ...base, published: true, ...status, label: qualificationLabel(status.state) } as WorkInventoryItem;
    }
    return {
      ...base, published: false, state: "unpublished",
      label: "未发布",
      reason: `尚无发布指针；最新修订状态 ${w.latest_status ?? "无"}。未发布作品不进 WATCH，不构成产品内容。`,
      failing_layer: null, signed_at: null,
    } as WorkInventoryItem;
  }));
}
