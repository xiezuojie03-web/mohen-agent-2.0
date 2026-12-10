// apps/web/lib/admin-governance-records.ts — 治理记录工作区的三块统一索引
//
// 依据：B3 §11.6.6 治理记录区（六门签发直读已接通，跨域统一审计索引、质检报告聚合、
//      迁移事件索引仍缺，属 H-13 遗留）；体验合同 §6.9「治理记录按域可查、不合并责任」。
// 做法：不新建任何索引表，也不做影子副本。每块索引都从各域真实业务真源直读后合并；
//      读不到就报读不到，缺源就报缺源，绝不用演示数据补位。
// 边界：三块索引都是只读。合并的是「记录」，不是「责任」——各域结论仍由各域主体作出。
import { queryRows, queryValue } from "@mohen/data-access";
import { explainDbError } from "./db-error";

export interface CrossDomainAuditEntry {
  /** 域编码：gate 门签发 / invalidation 失效 / access 权限变更 / action 治理动作。 */
  domain: string;
  domain_label: string;
  /** 该域看到的动作或结论（原文，不改写）。 */
  event: string;
  /** 作出该记录的主体；历史行无身份时如实写明，不猜。 */
  actor: string;
  object_type: string;
  object_id: string;
  /** 该域自己的状态码（结果、处置、效果状态等），不跨域解释。 */
  state: string | null;
  at: string | null;
  ref: string;
}

export interface CrossDomainAuditIndex {
  entries: CrossDomainAuditEntry[];
  counts: Record<string, number>;
  note: string;
}

const DOMAIN_LABELS: Record<string, string> = {
  gate: "六门签发",
  invalidation: "失效事件",
  access: "用户与权限变更",
  action: "治理动作",
};

/**
 * 跨域统一审计索引：把四个域的追加式记录按时间合并成一条时间线。
 * 只有「会话令牌 → 跨域读」这一步是统一的；结论、责任与状态码仍各自独立，不互相推断。
 */
export async function getCrossDomainAuditIndex(token: string, limit = 60): Promise<CrossDomainAuditIndex> {
  const safeLimit = Math.max(1, Math.min(200, Math.trunc(limit)));
  const rows = await queryRows(
    `with context as materialized (select set_config('mohen.session_token', :'token', true) as t)
     select * from (
       select 'gate'::text as domain,
              g.gate_code || ' ' || coalesce(g.result::text, '') as event,
              coalesce(ru.email, g.reviewer_db_identity, '历史行无签发身份') as actor,
              g.object_type, g.object_id::text as object_id,
              coalesce(g.decision_origin::text, '未标注来源') as state,
              coalesce(g.signed_at, g.checked_at)::text as at,
              g.gate_audit_id::text as ref
         from control.gate_audits g
         cross join context
         left join public.users ru on ru.user_id = g.reviewer_user_id
       union all
       select 'invalidation',
              coalesce(nullif(left(i.reason, 80), ''), '失效事件'),
              coalesce(ru.email, i.reviewer_db_identity, '未登记处置身份'),
              'invalidation_event', i.invalidation_event_id::text,
              i.disposition::text,
              i.created_at::text,
              i.invalidation_event_id::text
         from control.invalidation_events i
         cross join context
         left join public.users ru on ru.user_id = i.reviewer_user_id
       union all
       select 'access', e.event_type,
              coalesce(au.email, '系统'),
              'access_event', e.event_id::text,
              e.actor_role,
              e.occurred_at::text,
              e.event_id::text
         from identity.access_events e
         cross join context
         left join public.users au on au.user_id = e.actor_user_id
       union all
       select 'action', a.action_kind || coalesce(' · ' || a.decision_code, ''),
              coalesce(au.email, '未登记主体'),
              a.source_table, a.source_id::text,
              a.effect_state,
              a.occurred_at::text,
              a.action_id::text
         from control.governance_actions a
         cross join context
         left join public.users au on au.user_id = a.actor_user_id
     ) merged
     order by merged.at desc nulls last
     limit ${safeLimit}`,
    { token }
  ) as unknown as CrossDomainAuditEntry[];

  const counts: Record<string, number> = {};
  for (const row of rows) {
    const key = String(row.domain);
    counts[key] = (counts[key] ?? 0) + 1;
  }

  return {
    entries: rows.map((r) => ({ ...r, domain_label: DOMAIN_LABELS[r.domain] ?? r.domain })),
    counts,
    note:
      `最近 ${safeLimit} 条按时间合并；这里合并的是记录，不是责任：` +
      "门签发的结论仍由独立签发服务作出，权限变更由权限治理函数作出，治理动作只代表管理台记录了某次动作。" +
      "每个域的件数按本页显示条数统计，全量请在各自工作区查看。",
  };
}

export interface QualityIndexGroup {
  /** machine = 机器检查记录；read = 读质量检查。 */
  kind: string;
  kind_label: string;
  code: string;
  result: string | null;
  n: number;
  last_at: string | null;
}

export interface QualityReportIndex {
  groups: QualityIndexGroup[];
  machineTotal: number;
  readTotal: number;
  failed: number;
  unknown: number;
  /** 读质量检查读不到时的真实原因；能读到时为 null。 */
  readNote: string | null;
  note: string;
}

/**
 * 质检报告聚合：机器检查记录与读质量检查按「检查项 + 结果」全量计数（不受列表 60 条上限影响），
 * 让「有多少件没过、多少件结果未知」能被看见，而不是只能翻最近若干条。
 */
export async function getQualityReportIndex(token: string): Promise<QualityReportIndex> {
  const machineRows = await queryRows(
    `with context as materialized (select set_config('mohen.session_token', :'token', true) as t)
     select 'machine'::text as kind, c.check_code as code, c.result::text as result,
            count(*)::int as n, max(c.occurred_at)::text as last_at
       from control.check_runs c cross join context
      group by 1, 2, 3`,
    { token }
  ) as unknown as QualityIndexGroup[];

  // 读质量检查在 source schema：最小权限角色可能没有使用权，读不到就如实标注。
  let readNote: string | null = null;
  let readRows: QualityIndexGroup[] = [];
  try {
    readRows = await queryRows(
      `select 'read'::text as kind, q.metric as code, q.result::text as result,
              count(*)::int as n, max(q.created_at)::text as last_at
         from source.read_quality_checks q
        group by 1, 2, 3`
    ) as unknown as QualityIndexGroup[];
  } catch (e) {
    readNote = `读质量检查不可读：${explainDbError(e)}`;
  }

  const rows = [...machineRows, ...readRows];
  let machineTotal = 0;
  let readTotal = 0;
  let failed = 0;
  let unknown = 0;
  for (const g of rows) {
    const n = Number(g.n) || 0;
    const result = String(g.result ?? "").toUpperCase();
    if (g.kind === "machine") machineTotal += n;
    else readTotal += n;
    if (result === "FAIL" || result === "FAILED") failed += n;
    if (result === "UNKNOWN" || result === "PENDING" || result === "") unknown += n;
  }

  return {
    groups: rows
      .map((g) => ({
        ...g,
        kind_label: g.kind === "machine" ? "机器检查" : "读质量检查",
        n: Number(g.n) || 0,
      }))
      .sort((a, b) => (a.kind + a.code + String(a.result)).localeCompare(b.kind + b.code + String(b.result))),
    machineTotal,
    readTotal,
    failed,
    unknown,
    readNote,
    note:
      "按检查项与结果全量计数，不受列表上限影响；机器检查的判定不是人工决定，失败项须由责任主体处置。" +
      "读质量检查来自既有读路径真源，只读。",
  };
}

export interface MigrationEventEntry {
  version: string;
  name: string | null;
  applied_at: string | null;
}

export interface MigrationEventIndex {
  available: boolean;
  entries: MigrationEventEntry[];
  note: string;
}

/**
 * 迁移事件索引：本库实际应用的迁移（`supabase_migrations.schema_migrations`）。
 * 该账本不一定对应用角色可见；读不到就说读不到，不假装「没有迁移」。
 */
export async function getMigrationEventIndex(limit = 40): Promise<MigrationEventIndex> {
  const safeLimit = Math.max(1, Math.min(200, Math.trunc(limit)));
  try {
    const rows = await queryRows(
      `select version::text as version, name, coalesce(inserted_at, '')::text as applied_at
         from supabase_migrations.schema_migrations
        order by version desc limit ${safeLimit}`
    ) as unknown as MigrationEventEntry[];
    const total = Number(await queryValue("select count(*)::int from supabase_migrations.schema_migrations") ?? 0);
    return {
      available: true,
      entries: rows.map((r) => ({ ...r, applied_at: r.applied_at === "" ? null : r.applied_at })),
      note:
        `本库迁移账本 ${total} 条，此处列最近 ${safeLimit} 条。` +
        "账本只说明「本库应用过哪些迁移」，是否与 supabase/migrations 目录一致需单独比对；" +
        "本索引不判断迁移内容，也不代表任何业务能力已验收。",
    };
  } catch (e) {
    return {
      available: false,
      entries: [],
      note: `迁移账本不可读：${explainDbError(e)}因此本页不给出迁移件数，也不把读不到当作没有迁移。`,
    };
  }
}
