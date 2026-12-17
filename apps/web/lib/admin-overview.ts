// apps/web/lib/admin-overview.ts — 管理平台首页与签核总览的真实数据（只读）
//
// 目的：让运营者一眼看到「墨痕现在有什么」，而不是只看到队列与提示语。
// 所有数字都来自库内真实行与真实审计；不签发、不改行、不把演示投影混进来。
import { queryRows } from "@mohen/data-access";
import { readJsonColumn } from "./db-json";
import { listKnowledgeKindCounts, knowledgeKind } from "./admin-knowledge-assets";
import { listWorkInventory } from "./work-qualification-status";
import { projectGovernanceTasks, type QueueProjection, type ReReviewProjection } from "./admin-governance-tasks";
import { listWeeklyGovernanceView, type WeeklyGovernanceView } from "./admin-weekly-view";

/** 账号分类：真实运营 / 测试账号 / 机器评审 / 探针账号。 */
export type AccountClass = "real" | "test" | "machine" | "probe";

export function classifyAccount(email: string, roles: string[]): AccountClass {
  const e = email.toLowerCase();
  if (e.endsWith("@mohen.local")) return "machine";
  if (e.endsWith("@mohen.test")) return "test";
  if (e.endsWith("@example.invalid")) return "probe";
  if (roles.includes("operator") || roles.includes("reviewer")) return "real";
  return "real";
}

export interface AccountRow {
  user_id: string; email: string; username: string; roles: string[];
  status: string; created_at: string; class: AccountClass;
}

export async function listAccounts(): Promise<AccountRow[]> {
  const rows = await queryRows(
    `select user_id::text as user_id, email, username, array_to_string(roles, ',') as roles,
            status, created_at::text as created_at
       from public.users order by created_at desc limit 500`
  ) as unknown as Array<{ user_id: string; email: string; username: string; roles: string; status: string; created_at: string }>;
  return rows.map((r) => {
    const roles = String(r.roles || "").split(",").filter(Boolean);
    return {
      user_id: r.user_id, email: r.email, username: r.username ?? "",
      roles, status: r.status, created_at: r.created_at,
      class: classifyAccount(r.email, roles),
    };
  });
}

export interface AdminRiskDisposition {
  disposition: string;
  n: number;
  lastAt: string | null;
}

/** 风险项：只读 control.invalidation_events（P08 精准失效），不派发、不重审、不改状态。 */
export interface AdminRisk {
  invalidationTotal: number;
  blocked: number;
  unknownDependency: number;
  lastAt: string | null;
  byDisposition: AdminRiskDisposition[];
}

/** 近期决策：直接取签发真源最近若干行，用于总览上的时间序，不复制 Receipt。 */
export interface RecentDecision {
  gate_code: string;
  object_type: string;
  object_label: string;
  object_id: string;
  result: string;
  decision_origin: string;
  signer_kind: "machine" | "human" | "unknown";
  current: boolean;
  at: string | null;
}

export interface AdminOverview {
  users: { total: number; active: number; real: number; test: number; machine: number; probe: number };
  works: {
    total: number; published: number; watchable: number;
    needsResign: number; neverQualified: number; unpublished: number;
  };
  knowledge: { kinds: number; rows: number; validObjects: number; notCurrent: number };
  gates: {
    audits: number; current: number; independent: number; legacyUntrusted: number;
    machineSigned: number; ownerSigned: number;
  };
  candidates: { submitted: number; consumed: number; hold: number };
  risk: AdminRisk;
  recent: RecentDecision[];
  /** 四类主队列的真实责任投影（体验合同 §6.5—§6.8）；队列是投影，不是业务真源。 */
  queues: QueueProjection[];
  /** 投影样本内超过承诺时限的待办数；如实标注为样本，不做全量断言。 */
  overdueTasks: number;
  /** 五类复审变化到复核工作面/主队列/决定的固定对照与真实件数（体验合同 §6.7／§6.7.1）。 */
  reReview: ReReviewProjection;
  /** 负责人周视角：新进／关闭／平均停留／积压趋势／按责任方分组（体验合同 §6.9）。 */
  weekly: WeeklyGovernanceView;
  readAt: string;
}

/** 布尔归一：node-pg 返回真布尔，psql 适配器返回 "t"/"f"，两条路径都要能读。 */
function isTrue(value: unknown): boolean {
  return value === true || value === "t" || value === "true";
}

function signerKind(identity: string | null): "machine" | "human" | "unknown" {
  if (identity == null || identity === "") return "unknown";
  return identity.startsWith("mohen_gate_signer") ? "machine" : "human";
}

/** 首页总览：作品、知识资产、签核、账号四个面各给真实数字。 */
export async function getAdminOverview(): Promise<AdminOverview> {
  // 账号/签发/候选三面合并成一次往返：同一批聚合，分开查只会多付三次连接与往返。
  // 「当前有效」只统计有内容指纹的签发行——没有指纹的历史行本就不可为当前有效，
  // 对其调用判定函数既改变不了结果，又让 711 行白跑一遍。
  const [agg, kindCounts, inventory, governance, weekly] = await Promise.all([
    queryRows(
      `with u as (
         select count(*)::int as total,
                count(*) filter (where status = 'active')::int as active,
                count(*) filter (where email like '%@example.invalid')::int as probe,
                count(*) filter (where email like '%@mohen.test')::int as test,
                count(*) filter (where email like '%@mohen.local')::int as machine
           from public.users
       ), g as (
         select count(*)::int as audits,
                count(*) filter (where artifact_revision is not null
                                   and control.current_qualification_is_valid(gate_audit_id))::int as current,
                count(*) filter (where decision_origin = 'independent_gate')::int as independent,
                count(*) filter (where decision_origin = 'legacy_untrusted')::int as legacy,
                count(*) filter (where reviewer_db_identity like 'mohen_gate_signer_m5_machine%')::int as machine_signed,
                count(*) filter (where reviewer_db_identity like '%owner%')::int as owner_signed
           from control.gate_audits
       ), c as (
         select count(*) filter (where candidate_status = 'SUBMITTED')::int as submitted,
                count(*) filter (where candidate_status = 'CONSUMED')::int as consumed,
                count(*) filter (where candidate_status = 'HOLD')::int as hold
           from control.gate_candidates
       ), inv as (
         select count(*)::int as inv_total,
                count(*) filter (where disposition = 'BLOCKED')::int as inv_blocked,
                count(*) filter (where unknown_dependency)::int as inv_unknown_dep,
                max(created_at)::text as inv_last_at
           from control.invalidation_events
       ), disp as (
         select json_agg(d) as rows from (
           select disposition, count(*)::int as n, max(created_at)::text as last_at
             from control.invalidation_events group by 1 order by 2 desc
         ) d
       ), recent as (
         select json_agg(r) as rows from (
           select ga.gate_code, ga.object_type, ga.object_id::text as object_id, ga.result,
                  ga.decision_origin, ga.reviewer_db_identity as signer_identity,
                  control.current_qualification_is_valid(ga.gate_audit_id) as current,
                  coalesce(ga.signed_at, ga.checked_at)::text as at
             from control.gate_audits ga
            order by coalesce(ga.signed_at, ga.checked_at) desc nulls last
            limit 6
         ) r
       )
       select u.*, g.*, c.*, inv.*, disp.rows as disp_rows, recent.rows as recent_rows
         from u, g, c, inv, disp, recent`
    ) as unknown as Promise<Array<{
      total: number; active: number; probe: number; test: number; machine: number;
      audits: number; current: number; independent: number; legacy: number;
      machine_signed: number; owner_signed: number;
      submitted: number; consumed: number; hold: number;
      inv_total: number; inv_blocked: number; inv_unknown_dep: number; inv_last_at: string | null;
      disp_rows: unknown;
      recent_rows: unknown;
    }>>,
    listKnowledgeKindCounts(),
    listWorkInventory(),
    projectGovernanceTasks(),
    listWeeklyGovernanceView(),
  ]);

  const u = agg[0] ?? {
    total: 0, active: 0, probe: 0, test: 0, machine: 0,
    audits: 0, current: 0, independent: 0, legacy: 0,
    machine_signed: 0, owner_signed: 0, submitted: 0, consumed: 0, hold: 0,
    inv_total: 0, inv_blocked: 0, inv_unknown_dep: 0, inv_last_at: null,
    disp_rows: null, recent_rows: null,
  };

  const published = inventory.filter((w) => w.published);
  const knowledgeRows = kindCounts.reduce((sum, k) => sum + k.total, 0);
  const knowledgeValid = kindCounts.reduce((sum, k) => sum + k.validObjects, 0);

  return {
    users: {
      total: Number(u.total), active: Number(u.active),
      real: Number(u.total) - Number(u.probe) - Number(u.test) - Number(u.machine),
      test: Number(u.test), machine: Number(u.machine), probe: Number(u.probe),
    },
    works: {
      total: inventory.length,
      published: published.length,
      watchable: published.filter((w) => w.state === "current").length,
      needsResign: published.filter((w) => w.state === "content_changed" || w.state === "upstream_changed").length,
      neverQualified: published.filter((w) => w.state === "never_qualified" || w.state === "rights_blocked").length,
      unpublished: inventory.filter((w) => !w.published).length,
    },
    knowledge: {
      kinds: kindCounts.length, rows: knowledgeRows, validObjects: knowledgeValid,
      notCurrent: Math.max(0, knowledgeRows - knowledgeValid),
    },
    gates: {
      audits: Number(u.audits), current: Number(u.current),
      independent: Number(u.independent), legacyUntrusted: Number(u.legacy),
      machineSigned: Number(u.machine_signed), ownerSigned: Number(u.owner_signed),
    },
    candidates: {
      submitted: Number(u.submitted) || 0,
      consumed: Number(u.consumed) || 0,
      hold: Number(u.hold) || 0,
    },
    risk: {
      invalidationTotal: Number(u.inv_total) || 0,
      blocked: Number(u.inv_blocked) || 0,
      unknownDependency: Number(u.inv_unknown_dep) || 0,
      lastAt: u.inv_last_at == null ? null : String(u.inv_last_at),
      byDisposition: readJsonColumn<Array<{ disposition: string; n: number | string; last_at: string | null }>>(u.disp_rows, []).map((d) => ({
        disposition: String(d.disposition),
        n: Number(d.n) || 0,
        lastAt: d.last_at == null ? null : String(d.last_at),
      })),
    },
    recent: readJsonColumn<Array<{
      gate_code: string; object_type: string; object_id: string; result: string;
      decision_origin: string; signer_identity: string | null; current: unknown; at: string | null;
    }>>(u.recent_rows, []).map((r) => ({
      gate_code: String(r.gate_code),
      object_type: String(r.object_type),
      object_label: knowledgeKind(String(r.object_type))?.label ?? String(r.object_type),
      object_id: String(r.object_id),
      result: String(r.result),
      decision_origin: String(r.decision_origin),
      signer_kind: signerKind(r.signer_identity == null ? null : String(r.signer_identity)),
      current: r.current === true || r.current === "t",
      at: r.at == null ? null : String(r.at),
    })),
    queues: governance.queues,
    overdueTasks: governance.overdue,
    reReview: governance.reReview,
    weekly,
    readAt: new Date().toISOString(),
  };
}

export interface GateAuditRow {
  audit_id: string;
  gate_code: string;
  object_type: string;
  /** 对象类型的中文名（与知识资产治理同一套类型定义）；无对应类型时退回原键名。 */
  object_label: string;
  object_id: string;
  result: string;
  decision_origin: string;
  consumer: string | null;
  signed_at: string | null;
  signer_identity: string | null;
  signer_email: string | null;
  /** machine = 机器签发身份；human = 人工身份；unknown = 历史无身份记录。 */
  signer_kind: "machine" | "human" | "unknown";
  current: boolean;
  /** true 才表示「签发的内容已与当前内容不同」；历史行没有内容指纹，这里为 null（无从判断）。 */
  content_moved: boolean | null;
  /** 长期资格：签发时未设到期日，只写长期依据与复审条件（失效由内容/依赖变化触发）。 */
  long_term: boolean;
  /** 显式到期日；长期资格为 null。到期本身不再单独致失效。 */
  valid_until: string | null;
  /** 非当前有效的可读原因：内容已变 / 其他（依赖、撤权、绑定失效等）。 */
  invalid_reason: "content_changed" | "other" | null;
  /** 签署时间；历史行没有签署时间，退化为该审计行的记录时间（checked_at）。 */
  recorded_at: string | null;
  bound_work_title: string | null;
}

export interface GateAuditPage { total: number; rows: GateAuditRow[] }

/** 签核总览：全部门审计（含机器签发与历史无身份记录），可按门/来源/消费方/是否有效筛。 */
export async function listGateAudits(input: {
  gate?: string; origin?: string; consumer?: string; onlyCurrent?: boolean;
  limit?: number; offset?: number;
}): Promise<GateAuditPage> {
  const where: string[] = [];
  const params: Record<string, string | number> = {};
  if (input.gate) { where.push(`g.gate_code = :'gate'`); params.gate = input.gate; }
  if (input.origin) { where.push(`g.decision_origin = :'origin'`); params.origin = input.origin; }
  if (input.consumer) { where.push(`g.consumer = :'consumer'`); params.consumer = input.consumer; }
  if (input.onlyCurrent) where.push(`control.current_qualification_is_valid(g.gate_audit_id)`);
  const clause = where.length ? `where ${where.join(" and ")}` : "";
  const limit = Math.min(Math.max(Number(input.limit ?? 30), 1), 100);
  const offset = Math.max(Number(input.offset ?? 0), 0);

  const rows = await queryRows(
    `select g.gate_audit_id::text as audit_id, g.gate_code, g.object_type, g.object_id::text as object_id,
            g.result, g.decision_origin, g.consumer, g.signed_at::text as signed_at,
            coalesce(g.signed_at, g.checked_at)::text as recorded_at,
            g.reviewer_db_identity as signer_identity, u.email as signer_email,
            control.current_qualification_is_valid(g.gate_audit_id) as current,
            case when g.artifact_revision is null then null
                 else (g.artifact_revision is distinct from control.artifact_revision_for(g.object_type, g.object_id))
            end as content_moved,
            (g.long_term_basis is not null) as long_term,
            g.valid_until::text as valid_until,
            g.details->'work_revision_binding'->>'title' as bound_work_title
       from control.gate_audits g
       left join public.users u on u.user_id = g.reviewer_user_id
       ${clause}
      order by coalesce(g.signed_at, g.checked_at) desc nulls last
      limit :'limit' offset :'offset'`,
    { ...params, limit, offset }
  ) as unknown as Array<Record<string, unknown>>;

  const totalRow = await queryRows(
    `select count(*)::int as n from control.gate_audits g ${clause}`, params
  ) as unknown as Array<{ n: number }>;

  return {
    total: Number(totalRow[0]?.n ?? 0),
    rows: rows.map((r) => {
      const identity = r.signer_identity == null ? null : String(r.signer_identity);
      const objectType = String(r.object_type);
      const current = isTrue(r.current);
      const contentMoved = r.content_moved == null ? null : isTrue(r.content_moved);
      const rawUntil = r.valid_until == null ? null : String(r.valid_until);
      return {
        audit_id: String(r.audit_id),
        gate_code: String(r.gate_code),
        object_type: objectType,
        object_label: knowledgeKind(objectType)?.label ?? objectType,
        object_id: String(r.object_id),
        result: String(r.result),
        decision_origin: String(r.decision_origin),
        consumer: r.consumer == null ? null : String(r.consumer),
        signed_at: r.signed_at == null ? null : String(r.signed_at),
        signer_identity: identity,
        signer_email: r.signer_email == null ? null : String(r.signer_email),
        signer_kind: identity == null ? "unknown" : identity.startsWith("mohen_gate_signer") ? "machine" : "human",
        current,
        content_moved: contentMoved,
        long_term: isTrue(r.long_term),
        // 长期资格在投影里用 infinity 哨兵表示，这里还原成「无到期日」。
        valid_until: rawUntil == null || rawUntil.startsWith("infinity") ? null : rawUntil,
        invalid_reason: current ? null : contentMoved === true ? "content_changed" : "other",
        recorded_at: r.recorded_at == null ? null : String(r.recorded_at),
        bound_work_title: r.bound_work_title == null ? null : String(r.bound_work_title),
      };
    }),
  };
}

/** 签核按门/来源聚合（用于总览与筛选提示）。 */
export async function gateAuditSummary(): Promise<Array<{
  gate_code: string; decision_origin: string; consumer: string | null; n: number; current: number;
}>> {
  const rows = await queryRows(
    `select gate_code, decision_origin, consumer, count(*)::int as n,
            count(*) filter (where artifact_revision is not null
                               and control.current_qualification_is_valid(gate_audit_id))::int as current
       from control.gate_audits group by 1,2,3 order by 1, 4 desc`
  ) as unknown as Array<{ gate_code: string; decision_origin: string; consumer: string | null; n: number; current: number }>;
  return rows.map((r) => ({ ...r, n: Number(r.n), current: Number(r.current) }));
}
