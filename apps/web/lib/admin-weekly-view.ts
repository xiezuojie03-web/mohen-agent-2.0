// apps/web/lib/admin-weekly-view.ts — 负责人周视角（体验合同 §6.9）
//
// 依据：`specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` §6.9
//      「在『今天要处理什么』之外，提供按周的管理视角：新进、关闭、平均停留时长、
//        积压趋势、按责任方分组（Owner / 独立审核 / 专业 Gate / Agent）。
//        数字用于发现问题，不作为 KPI：不得生成个人处理量排行、绩效评分或以处理数量驱动优先级。」
// 做法：只用真实时间字段回放每周进出，不新造事件表。某组分不出「关闭时间」时，
//      如实写「不可算」，不用 0 冒充——周视角的价值在于看见积压与停留，不在于填满表格。
import { queryRows } from "@mohen/data-access";

const WEEKS = 8;
const WEEK_MS = 7 * 24 * 3600 * 1000;

export interface WeekBucket {
  /** 周一（UTC）yyyy-mm-dd。 */
  weekStart: string;
  label: string;
  newCount: number;
  closedCount: number;
  /** 该周末仍未关闭的件数（积压趋势）。 */
  backlogEnd: number;
  /** 只在「进出时间都真实存在」的已关闭项上计算；样本为 0 时 null，不用 0 冒充。 */
  avgDwellHours: number | null;
  dwellSampleSize: number;
}

export interface ResponsibleWeekly {
  group: string;
  label: string;
  /** 统计口径：进出时间分别取自哪个真实字段。 */
  basis: string;
  /** 该组当前算不出来的项，如实列出。 */
  gaps: string[];
  weeks: WeekBucket[];
  totals: { newCount: number; closedCount: number; backlogEnd: number; avgDwellHours: number | null };
}

export interface WeeklyGovernanceView {
  weeks: string[];
  groups: ResponsibleWeekly[];
  readAt: string;
  note: string;
}

interface Item {
  enteredAt: number | null;
  closedAt: number | null;
}

/** Postgres `::text` 会给出 `+00`／`+08` 两位偏移，`Date.parse` 不认，这里显式归一。 */
function parseTs(value: unknown): number | null {
  if (value == null) return null;
  const raw = String(value).trim();
  if (!raw) return null;
  const iso = raw.replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00");
  const t = Date.parse(iso.endsWith("Z") || /[+-]\d{2}:\d{2}$/.test(iso) ? iso : `${iso}Z`);
  return Number.isFinite(t) ? t : null;
}

function mondayOf(ms: number): number {
  const d = new Date(ms);
  const day = (d.getUTCDay() + 6) % 7; // 周一=0
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day);
}

function ymd(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

function md(ms: number): string {
  return new Date(ms).toISOString().slice(5, 10);
}

/** 纯函数：把一组「进/出时间」回放成按周的序列；便于单测，不读库。 */
export function buildWeeks(items: Item[], now: number, weekCount = WEEKS): WeekBucket[] {
  const thisMonday = mondayOf(now);
  const starts: number[] = [];
  for (let i = weekCount - 1; i >= 0; i -= 1) starts.push(thisMonday - i * WEEK_MS);

  return starts.map((ws) => {
    const we = ws + WEEK_MS;
    let newCount = 0;
    let closedCount = 0;
    let backlogEnd = 0;
    let dwellSum = 0;
    let dwellN = 0;
    for (const it of items) {
      if (it.enteredAt != null && it.enteredAt >= ws && it.enteredAt < we) newCount += 1;
      if (it.closedAt != null && it.closedAt >= ws && it.closedAt < we) closedCount += 1;
      if (it.enteredAt != null && it.enteredAt < we && (it.closedAt == null || it.closedAt >= we)) backlogEnd += 1;
      if (it.enteredAt != null && it.closedAt != null && it.closedAt >= ws && it.closedAt < we) {
        dwellSum += it.closedAt - it.enteredAt;
        dwellN += 1;
      }
    }
    return {
      weekStart: ymd(ws),
      label: `${md(ws)}~${md(we - 1)}`,
      newCount,
      closedCount,
      backlogEnd,
      avgDwellHours: dwellN > 0 ? Math.round(dwellSum / dwellN / 3600000) : null,
      dwellSampleSize: dwellN,
    };
  });
}

function totalsOf(weeks: WeekBucket[]): ResponsibleWeekly["totals"] {
  const dwellWeeks = weeks.filter((w) => w.dwellSampleSize > 0);
  const dwellSum = dwellWeeks.reduce((s, w) => s + (w.avgDwellHours ?? 0) * w.dwellSampleSize, 0);
  const dwellN = dwellWeeks.reduce((s, w) => s + w.dwellSampleSize, 0);
  return {
    newCount: weeks.reduce((s, w) => s + w.newCount, 0),
    closedCount: weeks.reduce((s, w) => s + w.closedCount, 0),
    backlogEnd: weeks.length ? weeks[weeks.length - 1].backlogEnd : 0,
    avgDwellHours: dwellN > 0 ? Math.round(dwellSum / dwellN) : null,
  };
}

/**
 * 四组责任方的周视角。每组只用真实字段：能算就算，算不出来就写 gaps，
 * 不推断、不估算、不把缺失时间当 0。
 */
export async function listWeeklyGovernanceView(now = Date.now()): Promise<WeeklyGovernanceView> {
  const [runs, candidates, tasks, invalidations] = await Promise.all([
    queryRows(
      `select r.status::text as status, r.started_at::text as started_at, r.finished_at::text as finished_at
         from control.production_runs r`
    ) as unknown as Promise<Array<Record<string, unknown>>>,
    queryRows(
      `select c.submitted_at::text as submitted_at,
              (select min(coalesce(a.signed_at, a.checked_at))
                 from control.gate_audits a
                where a.candidate_id = c.candidate_id)::text as signed_at
         from control.gate_candidates c
        where c.submitted_at is not null`
    ) as unknown as Promise<Array<Record<string, unknown>>>,
    queryRows(
      `select t.status::text as status, t.created_at::text as created_at, t.updated_at::text as updated_at
         from public.research_tasks t`
    ) as unknown as Promise<Array<Record<string, unknown>>>,
    queryRows(
      `select i.disposition::text as disposition, i.created_at::text as created_at
         from control.invalidation_events i`
    ) as unknown as Promise<Array<Record<string, unknown>>>,
  ]);

  const groups: ResponsibleWeekly[] = [];

  // Agent：生产运行。进出时间都真实存在。
  const runItems: Item[] = runs.map((r) => ({
    enteredAt: parseTs(r.started_at),
    closedAt: parseTs(r.finished_at),
  }));
  groups.push({
    group: "agent",
    label: "Agent（生产运行）",
    basis: "进入＝control.production_runs.started_at；关闭＝finished_at 有值即视为已结束。",
    gaps: runs.some((r) => String(r.status) === "RUNNING" && parseTs(r.finished_at) == null)
      ? ["仍有标记 RUNNING 且无结束时间的运行：它们计入积压，但停留时长未开始计。"]
      : [],
    weeks: buildWeeks(runItems, now),
    totals: totalsOf(buildWeeks(runItems, now)),
  });

  // 独立审核 / 专业 Gate：门候选。关闭时间取该候选对应审计的签发时间。
  const candItems: Item[] = candidates.map((c) => ({
    enteredAt: parseTs(c.submitted_at),
    closedAt: parseTs(c.signed_at),
  }));
  const candWeeks = buildWeeks(candItems, now);
  groups.push({
    group: "independent",
    label: "独立审核 / 专业 Gate（门候选）",
    basis: "进入＝control.gate_candidates.submitted_at；关闭＝该候选对应 gate_audits 的最早签发时间（signed_at／checked_at）。",
    gaps: candidates.some((c) => parseTs(c.signed_at) == null)
      ? ["存在已提交但尚无审计记录的候选：计入积压，停留未结束。"]
      : [],
    weeks: candWeeks,
    totals: totalsOf(candWeeks),
  });

  // Owner：研究任务。关闭时间只能用 updated_at 近似，如实标注。
  const taskItems: Item[] = tasks.map((t) => ({
    enteredAt: parseTs(t.created_at),
    closedAt: String(t.status) === "hold" ? null : parseTs(t.updated_at),
  }));
  const taskWeeks = buildWeeks(taskItems, now);
  groups.push({
    group: "owner",
    label: "Owner（研究任务）",
    basis: "进入＝public.research_tasks.created_at；关闭＝状态不再是 hold 时的最后一次更新（updated_at）。",
    gaps: [
      "research_tasks 没有记录状态变更时间，关闭时间只能用 updated_at 近似，可能与其它字段更新混同——本组停留时长按近似值标注，不作为精确指标。",
    ],
    weeks: taskWeeks,
    totals: totalsOf(taskWeeks),
  });

  // 异常与风险：失效事件。没有处置时间字段，只给新进与积压。
  const invItems: Item[] = invalidations.map((i) => ({
    enteredAt: parseTs(i.created_at),
    closedAt: null,
  }));
  const invWeeks = buildWeeks(invItems, now);
  groups.push({
    group: "risk",
    label: "异常与风险（失效事件）",
    basis: "进入＝control.invalidation_events.created_at；关闭＝无处置时间字段，故不统计关闭与停留。",
    gaps: [
      "control.invalidation_events 只有 disposition 当前值、没有处置时间：关闭件数与平均停留不可算，需在处置时补记时间（属后续施工，不在此推断）。",
    ],
    weeks: invWeeks,
    totals: totalsOf(invWeeks),
  });

  return {
    weeks: buildWeeks([], now).map((w) => w.label),
    groups,
    readAt: new Date(now).toISOString(),
    note:
      "只回放真实时间字段，不新增事件表、不估算缺失时间。数字用于发现问题：不生成个人处理量排行、不做绩效评分、不以处理数量驱动优先级（§6.9）。",
  };
}
