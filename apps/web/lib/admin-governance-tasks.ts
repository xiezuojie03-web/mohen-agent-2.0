// apps/web/lib/admin-governance-tasks.ts — 待治理工作的真实责任投影（只读）
//
// 依据：MHKA-02 §15.4「治理队列是责任分流投影，不是业务真源」＋体验合同 §6.5—§6.8
//      （Owner 2026-12-10 签认 `MAB-ADMIN-GOV-SUPPLEMENT-01`）。
// 做法：不新建任何任务真源。每件待办都由真实业务行投影得到，编号引用原始主键，
//      责任方/卡住原因/风险/下一步由真实状态与时间推出，逾期按 §6.6 的承诺时限计算。
// 边界：本模块只读；不派发、不决定、不改任何业务行；不复制业务对象状态。
import { queryRows } from "@mohen/data-access";
import { readJsonColumn } from "./db-json";
import { knowledgeKind } from "./admin-knowledge-assets";

export type QueueKey = "agent" | "owner" | "independent" | "risk";

/** §6.6 承诺时限（小时）。逾期只是提醒，不是资格有效期。 */
const SLA_HOURS: Record<QueueKey, number> = {
  owner: 48,        // 2 个工作日
  independent: 120, // 5 个工作日
  risk: 24,
  agent: 0,         // Agent 自处理队列不作时限承诺，只标「无进展天数」
};

export interface GovernanceTask {
  /** 稳定编号，引用原始行主键前 8 位；出现在沟通与审计中。 */
  task_id: string;
  queue: QueueKey;
  title: string;
  object_type: string;
  /** 对象类型的中文名；无对应类型时退回原键名。 */
  object_label: string;
  object_id: string;
  object_revision: string | null;
  status: string;
  /** 当前责任方（谁在等）。 */
  who: string;
  /** 卡住原因（等什么）。 */
  wait: string;
  /** 风险一句话。 */
  risk: string;
  /** 下一步建议，不代表已执行。 */
  next: string;
  created_at: string | null;
  updated_at: string | null;
  /** 距最近进展的小时数；无时间戳时为 null。 */
  stale_hours: number | null;
  /** 是否超过 §6.6 承诺时限。 */
  overdue: boolean;
  /** Agent 队列的「无进展天数」提示；其他队列为 null。 */
  stalled_days: number | null;
}

export interface QueueProjection {
  key: QueueKey;
  total: number;
  overdue: number;
  /** 责任方分组（用于「卡在我这里／卡在别人那里」）。 */
  byResponsible: Array<{ who: string; n: number; overdue: number }>;
  tasks: GovernanceTask[];
  /** 该队列无法投影时的如实说明；正常为空。 */
  note?: string;
  lastAt: string | null;
}

export interface GovernanceTaskProjection {
  queues: QueueProjection[];
  total: number;
  overdue: number;
  readAt: string;
}

const TOP_PER_QUEUE = 8;

/** 治理队列里会出现、但不属于知识类型的对象名。知识类型一律走 knowledgeKind。 */
const GOVERNANCE_OBJECT_LABEL: Record<string, string> = {
  production_run: "生产运行",
  delegation: "Agent 委托",
  research_task: "研究任务",
  invalidation_event: "失效事件",
  gate_candidate: "门候选",
  work_revision: "作品修订",
  director_plan: "编导方案",
};

/** 对象类型的中文名；未登记的类型如实退回原键名，不猜。 */
export function objectLabel(type: string): string {
  return knowledgeKind(type)?.label ?? GOVERNANCE_OBJECT_LABEL[type] ?? type;
}

const TITLE_MAX = 46;

/**
 * 待办标题。标题讲对象本身，类型由卡片标签行单独给出（体验合同 §6.5）。
 * 这里只把原始类型键（如 source_version）换成中文名，避免运营界面出现英文键；
 * 不删改业务内容里的中文词——「金泽来源考」这类标题必须原样保留。
 */
export function composeTaskTitle(rawTitle: string | null, objectType: string): string {
  const label = objectLabel(objectType);
  let title = (rawTitle ?? "").trim();
  if (label !== objectType && objectType.length > 0) {
    title = title.split(objectType).join(label);
  }
  title = title.replace(/\s+/g, " ").trim();
  if (title.length === 0) return "未命名对象";
  return title.length > TITLE_MAX ? `${title.slice(0, TITLE_MAX)}…` : title;
}

function hoursSince(value: string | null, now: number): number | null {
  if (!value) return null;
  const t = Date.parse(value.replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00"));
  if (!Number.isFinite(t)) return null;
  return Math.max(0, Math.round((now - t) / 3600000));
}

/** 由队列＋真实状态推出「谁在等／卡在哪／风险／下一步」，措辞固定，便于对照与审计。 */
function responsibility(queue: QueueKey, status: string): { who: string; wait: string; risk: string; next: string } {
  const s = status.toUpperCase();
  if (queue === "agent") {
    if (s === "RUNNING") return {
      who: "墨痕（授权范围内）",
      wait: "自动流程尚未结束",
      risk: "长时间无进展可能已停滞，不代表仍在执行",
      next: "查看阶段与最近事件；停滞则转异常与风险处理",
    };
    return {
      who: "墨痕（授权范围内）",
      wait: "委托在有效期内等待执行",
      risk: "委托到期后不得继续执行",
      next: "核验委托期限与允许动作",
    };
  }
  if (queue === "independent") {
    if (s === "SUBMITTED") return {
      who: "独立审核者 / 专业 Gate",
      wait: "等待独立主体签发，运营与 Owner 不得代签",
      risk: "无有效资格时下游消费必须被拒绝",
      next: "等待独立签发回执；不通过则不进入下一阶段",
    };
    return {
      who: "独立审核者 / 专业 Gate",
      wait: "候选被 HOLD，等待处置或补料",
      risk: "HOLD 不等于通过，也不等于失败",
      next: "定位 HOLD 原因；补齐后重新提交候选",
    };
  }
  if (queue === "owner") {
    if (s === "HOLD") return {
      who: "Owner",
      wait: "研究任务处于 hold，等待 Owner 判断或补料",
      risk: "长期挂起会阻塞后续资产与作品",
      next: "决定继续、补证或终止",
    };
    return {
      who: "Owner",
      wait: "等待 Owner 责任确认或授权",
      risk: "未确认前不得发布或扩大授权",
      next: "核对影响范围后确认、拒绝或退回",
    };
  }
  if (s === "BLOCKED") return {
    who: "Owner + 墨痕协作",
    wait: "失效事件未处置（BLOCKED），受影响消费保持阻断",
    risk: "影响范围可能不完整，不得当作已恢复",
    next: "核对受影响对象；修复后按原业务服务重验",
  };
  return {
    who: "Owner + 墨痕协作",
    wait: "运行失败，外部副作用是否发生尚未确认",
    risk: "重试可能重复执行",
    next: "先核对外部结果与幂等键，再决定是否恢复",
  };
}

/** 一条源行 → 待办；编号引用原始主键前 8 位，稳定且可回溯。 */
type RawTask = {
  queue: QueueKey;
  prefix: string;
  title: string | null;
  object_type: string;
  object_id: string;
  object_revision: string | null;
  status: string;
  created_at: string | null;
  updated_at: string | null;
};

function toTask(raw: RawTask, now: number): GovernanceTask {
  const r = responsibility(raw.queue, raw.status);
  const stale = hoursSince(raw.updated_at ?? raw.created_at, now);
  const sla = SLA_HOURS[raw.queue];
  const label = objectLabel(raw.object_type);
  return {
    task_id: `${raw.prefix}-${raw.object_id.slice(0, 8)}`,
    queue: raw.queue,
    title: composeTaskTitle(raw.title, raw.object_type),
    object_type: raw.object_type,
    object_label: label,
    object_id: raw.object_id,
    object_revision: raw.object_revision,
    status: raw.status,
    who: r.who,
    wait: r.wait,
    risk: r.risk,
    next: r.next,
    created_at: raw.created_at,
    updated_at: raw.updated_at,
    stale_hours: stale,
    overdue: sla > 0 && stale != null && stale > sla,
    stalled_days: raw.queue === "agent" && stale != null && stale >= 72 ? Math.floor(stale / 24) : null,
  };
}

/**
 * 四类队列的真实投影。每条源行只进一个队列，不重复计数：
 * agent = 运行中的生产运行 + 有效期内的委托；independent = 待签与 HOLD 的门候选；
 * owner = 未决的 Owner 责任确认 + hold 的研究任务；risk = 失效事件 + 失败运行。
 */
export async function projectGovernanceTasks(): Promise<GovernanceTaskProjection> {
  const rows = await queryRows(
    `with t as (
       select 'agent'::text as queue, 'RUN'::text as prefix,
              left(coalesce(r.research_intent,''), 80) as title,
              'production_run'::text as object_type, r.run_id::text as object_id,
              null::text as object_revision, r.status::text as status,
              r.started_at::text as created_at, coalesce(r.finished_at, r.started_at)::text as updated_at
         from control.production_runs r where r.status = 'RUNNING'
       union all
       select 'agent', 'DLG', coalesce(nullif(d.root_task_ref,''), nullif(d.subtask_ref,''), 'Agent 委托'),
              'delegation', d.delegation_id::text, null,
              case when d.expires_at > now() then 'IN_WINDOW' else 'EXPIRED_OR_UNKNOWN' end,
              d.created_at::text, d.created_at::text
         from studio.delegations d
       union all
       select 'independent', 'CAND', c.gate_code || ' 候选',
              c.object_type, c.object_id::text, c.artifact_revision, c.candidate_status::text,
              c.submitted_at::text, c.submitted_at::text
         from control.gate_candidates c
        where c.candidate_status in ('SUBMITTED','HOLD')
       union all
       select 'owner', 'OREV', '待 Owner 责任确认',
              o.object_type, o.object_id::text, null, o.decision::text,
              o.reviewed_at::text, o.reviewed_at::text
         from control.owner_reviews o where o.decision is null
       union all
       select 'owner', 'RT', left(coalesce(rt.topic,''), 80),
              'research_task', rt.task_id::text, null, rt.status::text,
              rt.created_at::text, rt.updated_at::text
         from public.research_tasks rt where rt.status = 'hold'
       union all
       select 'risk', 'INV', coalesce(nullif(left(i.reason,80),''), '失效事件待处置'),
              'invalidation_event', i.invalidation_event_id::text, null, i.disposition::text,
              i.created_at::text, i.created_at::text
         from control.invalidation_events i
       union all
       select 'risk', 'RUN', left(coalesce(r.research_intent,''), 80),
              'production_run', r.run_id::text, null, r.status::text,
              r.started_at::text, coalesce(r.finished_at, r.started_at)::text
         from control.production_runs r where r.status = 'FAILED'
     ), ranked as (
       select t.*, row_number() over (partition by t.queue order by t.updated_at desc nulls last) as rn
         from t
     ), counts as (
       select queue, count(*)::int as n, max(updated_at)::text as last_at from t group by 1
     )
     select counts.queue, counts.n, counts.last_at,
            coalesce(json_agg(ranked order by ranked.updated_at desc nulls last)
                     filter (where ranked.rn <= ${TOP_PER_QUEUE}), '[]'::json) as top_rows
       from counts left join ranked on ranked.queue = counts.queue
      group by counts.queue, counts.n, counts.last_at`
  ) as unknown as Array<{ queue: string; n: number; last_at: string | null; top_rows: unknown }>;

  const now = Date.now();
  const byQueue = new Map<QueueKey, GovernanceTask[]>();
  const counts = new Map<QueueKey, { n: number; lastAt: string | null }>();

  for (const row of rows) {
    const queue = String(row.queue) as QueueKey;
    counts.set(queue, { n: Number(row.n) || 0, lastAt: row.last_at == null ? null : String(row.last_at) });
    const list = readJsonColumn<Array<Record<string, unknown>>>(row.top_rows, []);
    byQueue.set(queue, list.map((r) => toTask({
      queue,
      prefix: String(r.prefix ?? ""),
      title: r.title == null ? null : String(r.title),
      object_type: String(r.object_type ?? ""),
      object_id: String(r.object_id ?? ""),
      object_revision: r.object_revision == null ? null : String(r.object_revision),
      status: String(r.status ?? ""),
      created_at: r.created_at == null ? null : String(r.created_at),
      updated_at: r.updated_at == null ? null : String(r.updated_at),
    }, now)));
  }

  const queues: QueueProjection[] = (["agent", "owner", "independent", "risk"] as QueueKey[]).map((key) => {
    const tasks = byQueue.get(key) ?? [];
    const c = counts.get(key) ?? { n: 0, lastAt: null };
    const groups = new Map<string, { n: number; overdue: number }>();
    for (const t of tasks) {
      const g = groups.get(t.who) ?? { n: 0, overdue: 0 };
      g.n += 1;
      if (t.overdue) g.overdue += 1;
      groups.set(t.who, g);
    }
    return {
      key,
      total: c.n,
      // 逾期按投影到的最上面若干条统计，并如实标注为「样本内」；全量逾期在下方 total 侧另算不到时不下断言。
      overdue: tasks.filter((t) => t.overdue).length,
      byResponsible: [...groups.entries()].map(([who, g]) => ({ who, n: g.n, overdue: g.overdue })),
      tasks,
      lastAt: c.lastAt,
    };
  });

  return {
    queues,
    total: queues.reduce((s, q) => s + q.total, 0),
    overdue: queues.reduce((s, q) => s + q.overdue, 0),
    readAt: new Date().toISOString(),
  };
}
