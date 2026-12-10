// apps/web/lib/admin-governance-tasks.ts — 待治理工作的真实责任投影（只读）
//
// 依据：MHKA-02 §15.4「治理队列是责任分流投影，不是业务真源」＋体验合同 §6.5—§6.8
//      （Owner 2026-12-10 签认 `MAB-ADMIN-GOV-SUPPLEMENT-01`）。
// 做法：不新建任何任务真源。每件待办都由真实业务行投影得到，编号引用原始主键，
//      责任方/卡住原因/风险/下一步由真实状态与时间推出，逾期按 §6.6 的承诺时限计算。
// 边界：本模块只读业务对象状态；写动作只追加到 control.governance_actions（动作账本），
//      不改任何源业务行的状态列，也不代任何责任主体决定。
import { queryRows } from "@mohen/data-access";
import { readJsonColumn } from "./db-json";
import { knowledgeKind } from "./admin-knowledge-assets";
import { ownerEmailConfigured } from "./admin-access-governance";
import {
  classifyReReview,
  RE_REVIEW_SPECS,
  reReviewSpec,
  type ReReviewQueue,
  type ReReviewType,
} from "./admin-re-review-specs";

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
  /** §6.7 复核工作面名称；只有复审任务有值。 */
  review_workface?: string | null;
  /** §6.7 允许的决定；只读展示，不代表已执行，也不代表系统会代为决定。 */
  allowed_decisions?: string[];
  /** §6.7 明确禁止的做法。 */
  forbidden?: string | null;
  /** 复审类别原始取值，便于与审计记录对照。 */
  review_type?: ReReviewType | null;
  /**
   * 可记录治理动作的真实源行；未登记来源的任务为 null。
   * 有值时界面可派发/观察/回执/记录复审决定——只写动作账本，不改源对象状态。
   */
  action_target?: { source_table: string; source_id: string } | null;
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
  /** 五类复审变化的真实投影（§6.7／§6.7.1）。 */
  reReview: ReReviewProjection;
}

export interface ReReviewBucket {
  type: ReReviewType;
  label: string;
  workface: string;
  queue: ReReviewQueue;
  allowed: string[];
  forbidden: string;
  /** 当前进入队列的件数（真实，可为 0）。 */
  n: number;
}

export interface ReReviewProjection {
  /** 进入队列的复审任务数。 */
  tasks: number;
  /** 已声明五类复审条件、且当前有效的长期资格数（尚未触发，不算任务）。 */
  declaredLongTerm: number;
  /** 五类（＋类别未判定）的固定对照与各自件数；为 0 也照常列出，避免「有数据时看不到」。 */
  buckets: ReReviewBucket[];
  /** 诚实说明：哪些类别当下没有自动触发源。 */
  note: string;
}

/** §6.7 每个类别的责任措辞：谁在等、卡在哪、风险、下一步。 */
const RE_REVIEW_RESPONSIBILITY: Record<ReReviewType, { who: string; wait: string; risk: string; next: string }> = {
  content_changed: {
    who: "独立审核者 / 专业 Gate",
    wait: "签发之后内容已变，当前内容未获签",
    risk: "按旧资格消费即用错版本",
    next: "对当前内容重新提交候选并独立签发；不得沿用旧签",
  },
  dependency_changed: {
    who: "独立审核者 / 专业 Gate",
    wait: "上游依赖已变，等待资产影响复核",
    risk: "未复核就复用会把授权扩到未获准的依赖",
    next: "核验受影响用途后只限制或整体复核；不宣称影响闭包已全",
  },
  rights_or_scope_changed: {
    who: "Owner + 墨痕协作",
    wait: "权利或作用域已变，等待处置",
    risk: "默认复用即越过原授权范围",
    next: "补许可，或限制/停止公开；不自动恢复资格",
  },
  purpose_or_consumer_changed: {
    who: "Owner",
    wait: "用途或消费方已变，等待 Owner 决定",
    risk: "扩大原授权范围即越权",
    next: "按实际用途决定授予研究用途或拒绝公开传播",
  },
  policy_version_changed: {
    who: "墨痕（授权范围内）",
    wait: "政策版本已变，等待按新规则重检",
    risk: "静默沿用旧结论会让旧规则继续生效",
    next: "按新规则重检；维持旧结论须登记理由",
  },
  undetermined: {
    who: "Owner + 墨痕协作",
    wait: "资格已失效，但复审类别未判定（依赖／权利作用域／用途／政策之一）",
    risk: "类别未判定时按任何一类处理都可能误判",
    next: "先查明具体是哪一类变化，再按该类允许的决定处理",
  },
};

/**
 * 五类复审变化的真实投影：从 `control.gate_audits` 取有内容指纹的签发行，
 * 用与「治理记录」同一套判定（`current_qualification_is_valid` ＋ 内容指纹比对）分类。
 * 只读：不重签、不判定、不改任何业务行。
 */
export async function projectReReviewTasks(): Promise<{ tasks: GovernanceTask[]; summary: ReReviewProjection }> {
  const rows = await queryRows(
    // 只看每个对象在该门的**最新**签发：更早的审计行可能已被新签发取代，
    // 那是历史而不是待办；把取代行算成复审任务会凭空造出工作。
    `with ranked as (
       select g.gate_audit_id::text as audit_id, g.gate_code, g.object_type, g.object_id::text as object_id,
              g.artifact_revision, g.long_term_basis,
              coalesce(g.signed_at, g.checked_at)::text as at,
              case when g.artifact_revision is null then null
                   else (g.artifact_revision is distinct from control.artifact_revision_for(g.object_type, g.object_id))
              end as content_moved,
              control.current_qualification_is_valid(g.gate_audit_id) as current,
              row_number() over (partition by g.gate_code, g.object_type, g.object_id
                                 order by coalesce(g.signed_at, g.checked_at) desc nulls last, g.gate_audit_id) as rn
         from control.gate_audits g
        where g.artifact_revision is not null
     )
     select ranked.* from ranked where ranked.rn = 1
      order by ranked.at desc nulls last`
  ) as unknown as Array<Record<string, unknown>>;

  const now = Date.now();
  const tasks: GovernanceTask[] = [];
  const counts = new Map<ReReviewType, number>();
  let declaredLongTerm = 0;

  for (const row of rows) {
    const current = row.current === true || row.current === "t";
    const contentMoved = row.content_moved == null ? null : row.content_moved === true || row.content_moved === "t";
    const objectType = String(row.object_type ?? "");

    if (current) {
      // 仍然有效：只有长期资格声明了复审条件才计入「已声明、尚未触发」。
      const basis = readJsonColumn<Record<string, unknown> | null>(row.long_term_basis, null);
      const declared = basis == null ? [] : basis["re_review_on"];
      if (Array.isArray(declared) && declared.length > 0) declaredLongTerm += 1;
      continue;
    }

    const type = classifyReReview(contentMoved, current);
    if (!type) continue; // 历史行无内容指纹：无从判定，不冒充任何一类

    const spec = reReviewSpec(type);
    const r = RE_REVIEW_RESPONSIBILITY[type];
    const at = row.at == null ? null : String(row.at);
    counts.set(type, (counts.get(type) ?? 0) + 1);
    tasks.push({
      task_id: `RRV-${String(row.audit_id).slice(0, 8)}`,
      queue: spec.queue as QueueKey,
      title: composeTaskTitle(`${String(row.gate_code)} 资格复审 · ${spec.label}`, objectType),
      object_type: objectType,
      object_label: objectLabel(objectType),
      object_id: String(row.object_id ?? ""),
      object_revision: row.artifact_revision == null ? null : String(row.artifact_revision),
      status: "须复审",
      who: r.who,
      wait: r.wait,
      risk: r.risk,
      next: r.next,
      created_at: at,
      updated_at: at,
      // 复审任务没有「在队列里等了多久」的历史，不按签发时间伪造承诺时限。
      stale_hours: null,
      overdue: false,
      stalled_days: null,
      review_workface: spec.workface,
      allowed_decisions: spec.allowed,
      forbidden: spec.forbidden,
      review_type: type,
      // 复审决定记到该门的那条签发行上：源行是真实审计行，不是任务编号。
      action_target: { source_table: "control.gate_audits", source_id: String(row.audit_id) },
    });
  }

  const buckets: ReReviewBucket[] = RE_REVIEW_SPECS.map((s) => ({
    type: s.type,
    label: s.label,
    workface: s.workface,
    queue: s.queue,
    allowed: s.allowed,
    forbidden: s.forbidden,
    n: counts.get(s.type) ?? 0,
  }));

  return {
    tasks,
    summary: {
      tasks: tasks.length,
      declaredLongTerm,
      buckets,
      note:
        "只看每个对象在该门的最新签发：被新签发取代的旧审计行是历史，不算待办。" +
        "内容变化由「签发时的内容指纹与当前内容比对」自动判定；依赖、权利或作用域、用途或消费方、政策版本四类目前没有自动触发源" +
        "（长期资格只声明复审条件，系统不会自行判定它们已发生），因此现有失效行里除内容变化外一律标「类别未判定」并进入异常与风险处理队列。" +
        `已声明五类复审条件且仍有效的长期资格 ${declaredLongTerm} 条，尚未触发者不计任务。`,
    },
  };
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
  source_table: string | null;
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
    // 没有登记来源表就如实留空：界面据此不显示写动作，不猜表名。
    action_target: raw.source_table == null ? null : { source_table: raw.source_table, source_id: raw.object_id },
  };
}

/**
 * 四类队列的真实投影。每条源行只进一个队列，不重复计数：
 * agent = 运行中的生产运行 + 有效期内的委托；independent = 待签与 HOLD 的门候选；
 * owner = 未决的 Owner 责任确认 + hold 的研究任务；risk = 失效事件 + 失败运行。
 */
export async function projectGovernanceTasks(): Promise<GovernanceTaskProjection> {
  const [rows, reReview] = await Promise.all([
    queryRows(
    `with t as (
       select 'agent'::text as queue, 'RUN'::text as prefix,
              left(coalesce(r.research_intent,''), 80) as title,
              'production_run'::text as object_type, r.run_id::text as object_id,
              'control.production_runs'::text as source_table,
              null::text as object_revision, r.status::text as status,
              r.started_at::text as created_at, coalesce(r.finished_at, r.started_at)::text as updated_at
         from control.production_runs r where r.status = 'RUNNING'
       union all
       select 'agent', 'DLG', coalesce(nullif(d.root_task_ref,''), nullif(d.subtask_ref,''), 'Agent 委托'),
              'delegation', d.delegation_id::text, 'studio.delegations',
              null,
              case when d.expires_at > now() then 'IN_WINDOW' else 'EXPIRED_OR_UNKNOWN' end,
              d.created_at::text, d.created_at::text
         from studio.delegations d
       union all
       select 'independent', 'CAND', c.gate_code || ' 候选',
              c.object_type, c.object_id::text, 'control.gate_candidates', c.artifact_revision,
              c.candidate_status::text, c.submitted_at::text, c.submitted_at::text
         from control.gate_candidates c
        where c.candidate_status in ('SUBMITTED','HOLD')
       union all
       select 'owner', 'OREV', '待 Owner 责任确认',
              o.object_type, o.object_id::text, 'control.owner_reviews', null, o.decision::text,
              o.reviewed_at::text, o.reviewed_at::text
         from control.owner_reviews o where o.decision is null
       union all
       select 'owner', 'RT', left(coalesce(rt.topic,''), 80),
              'research_task', rt.task_id::text, 'public.research_tasks', null, rt.status::text,
              rt.created_at::text, rt.updated_at::text
         from public.research_tasks rt where rt.status = 'hold'
       union all
       select 'risk', 'INV', coalesce(nullif(left(i.reason,80),''), '失效事件待处置'),
              'invalidation_event', i.invalidation_event_id::text, 'control.invalidation_events', null,
              i.disposition::text, i.created_at::text, i.created_at::text
         from control.invalidation_events i
       union all
       select 'risk', 'RUN', left(coalesce(r.research_intent,''), 80),
              'production_run', r.run_id::text, 'control.production_runs', null, r.status::text,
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
    ) as unknown as Promise<Array<{ queue: string; n: number; last_at: string | null; top_rows: unknown }>>,
    projectReReviewTasks(),
  ]);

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
      source_table: r.source_table == null ? null : String(r.source_table),
      object_revision: r.object_revision == null ? null : String(r.object_revision),
      status: String(r.status ?? ""),
      created_at: r.created_at == null ? null : String(r.created_at),
      updated_at: r.updated_at == null ? null : String(r.updated_at),
    }, now)));
  }

  const queues: QueueProjection[] = (["agent", "owner", "independent", "risk"] as QueueKey[]).map((key) => {
    const c = counts.get(key) ?? { n: 0, lastAt: null };
    const extra = reReview.tasks.filter((t) => t.queue === key);
    // 复审任务与源表投影合并后按最近进展倒序，仍只列前 TOP_PER_QUEUE 件；total 是真实总数。
    const tasks = [...(byQueue.get(key) ?? []), ...extra]
      .sort((a, b) => String(b.updated_at ?? "").localeCompare(String(a.updated_at ?? "")))
      .slice(0, TOP_PER_QUEUE);
    const groups = new Map<string, { n: number; overdue: number }>();
    for (const t of tasks) {
      const g = groups.get(t.who) ?? { n: 0, overdue: 0 };
      g.n += 1;
      if (t.overdue) g.overdue += 1;
      groups.set(t.who, g);
    }
    const lastAt = [c.lastAt, extra[0]?.updated_at ?? null]
      .filter((v): v is string => v != null)
      .sort((a, b) => b.localeCompare(a))[0] ?? null;
    return {
      key,
      total: c.n + extra.length,
      // 逾期按投影到的最上面若干条统计，并如实标注为「样本内」；全量逾期在下方 total 侧另算不到时不下断言。
      overdue: tasks.filter((t) => t.overdue).length,
      byResponsible: [...groups.entries()].map(([who, g]) => ({ who, n: g.n, overdue: g.overdue })),
      tasks,
      lastAt,
    };
  });

  return {
    queues,
    total: queues.reduce((s, q) => s + q.total, 0),
    overdue: queues.reduce((s, q) => s + q.overdue, 0),
    readAt: new Date().toISOString(),
    reReview: reReview.summary,
  };
}

// ---------- 治理动作账本：只记真实做过的动作，不代任何责任主体决定 ----------

export type GovernanceActionKind = "DISPATCH" | "OBSERVE" | "RECEIPT" | "REREVIEW_DECISION";

export const GOVERNANCE_ACTION_LABELS: Record<string, string> = {
  DISPATCH: "派发责任",
  OBSERVE: "观察",
  RECEIPT: "回执",
  REREVIEW_DECISION: "复审决定",
};

/** 与 DB 函数允许的复审决定码一一对应；措辞取自 §6.7 允许的决定。 */
export const REREVIEW_DECISION_CODES: Record<string, string> = {
  observe: "观察",
  request_evidence: "要求补证",
  reject_revision: "驳回修订",
  restrict_publication: "限制公开范围",
  stop_publication: "停止公开",
};

/** 业务效果状态：只有 RECORDED 是「已记录且无待办效果」，其余须如实显示未落地。 */
export const EFFECT_STATE_LABELS: Record<string, string> = {
  RECORDED: "已记录",
  ROUTED: "已记录并已派发到责任方",
  RECORDED_NOT_ROUTED: "已记录，业务效果未落地",
};

export interface GovernanceActionRow {
  action_id: string;
  action_kind: string;
  task_ref: string;
  source_table: string;
  source_id: string;
  object_revision: string | null;
  actor_email: string | null;
  actor_role: string;
  decision_code: string | null;
  reason: string;
  effect_state: string;
  effect_note: string | null;
  occurred_at: string | null;
}

/** 动作账本的最近记录（运营/审核可读；RLS 要求会话令牌，故 cross join context）。 */
export async function listGovernanceActions(token: string, limit = 60): Promise<GovernanceActionRow[]> {
  const rows = await queryRows(
    `with context as materialized (select set_config('mohen.session_token', :'token', true) as t)
     select a.action_id::text as action_id, a.action_kind, a.task_ref, a.source_table,
            a.source_id::text as source_id, a.object_revision, u.email as actor_email, a.actor_role,
            a.decision_code, a.reason, a.effect_state, a.effect_note, a.occurred_at::text as occurred_at
       from control.governance_actions a
       cross join context
       left join public.users u on u.user_id = a.actor_user_id
      order by a.occurred_at desc limit ${Math.max(1, Math.min(200, Math.trunc(limit)))}`,
    { token }
  );
  return rows as unknown as GovernanceActionRow[];
}

export interface GovernanceActionResult {
  ok: boolean;
  reason: string;
  /** 真实业务效果状态；读不到时为 null（例如调用方不是运营/审核，读不了动作账本）。 */
  effectState: string | null;
}

/**
 * 记录一次治理动作。DB 侧自己判定身份、白名单源表与决定码，返回稳定文本码。
 * 返回的 effect_state 从动作账本读回，避免界面把「已记录」说成「已处理」。
 */
export async function recordGovernanceAction(input: {
  token: string; actor: string; taskRef: string; sourceTable: string; sourceId: string;
  objectRevision: string | null; actionKind: GovernanceActionKind; decisionCode: string | null;
  reason: string; evidenceRefs: string[]; expectedVersion: string | null; idempotencyKey: string;
}): Promise<GovernanceActionResult> {
  const rows = await queryRows(
    `with context as materialized (
       select set_config('mohen.session_token', :'token', true) as t,
              set_config('mohen.owner_email', :'ownerEmail', true) as o)
     select control.record_governance_action(:'actor'::uuid, :'taskRef', :'sourceTable', :'sourceId'::uuid,
            :'objectRevision', :'kind', :'decision', :'reason', :'evidence'::jsonb,
            :'expectedVersion', :'key') as reason
       from context`,
    {
      token: input.token, ownerEmail: ownerEmailConfigured(), actor: input.actor, taskRef: input.taskRef,
      sourceTable: input.sourceTable, sourceId: input.sourceId, objectRevision: input.objectRevision,
      kind: input.actionKind, decision: input.decisionCode, reason: input.reason,
      evidence: JSON.stringify(input.evidenceRefs ?? []), expectedVersion: input.expectedVersion,
      key: input.idempotencyKey,
    }
  );
  const reason = String((rows[0] as { reason?: unknown })?.reason ?? "").trim() || "unavailable";
  if (reason !== "ok") return { ok: false, reason, effectState: null };

  // 业务效果状态单独读回：不能在同一条语句里用不相关子查询取，
  // 那种写法会被规划成 InitPlan 在写入之前执行，永远读不到刚写的行。
  let effectState: string | null = null;
  try {
    const effect = await queryRows(
      `with context as materialized (select set_config('mohen.session_token', :'token', true) as t)
       select a.effect_state from control.governance_actions a
         cross join context
        where a.idempotency_key = :'key' limit 1`,
      { token: input.token, key: input.idempotencyKey }
    );
    const value = (effect[0] as { effect_state?: unknown })?.effect_state;
    effectState = value == null ? null : String(value);
  } catch {
    // 读不回就不宣称效果（例如调用方没有运营/审核读权限）；写入本身已由上面的函数确认。
    effectState = null;
  }
  return { ok: true, reason, effectState };
}
