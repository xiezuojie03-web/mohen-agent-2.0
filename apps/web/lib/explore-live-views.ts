// EXP-006 / EXP-009 / EXP-011 / EXP-013 / EXP-030 / EXP-031（Batch-14 A18 增量）：
// Live 探索只读视图模型（纯函数，无 IO）。
// 输入只来自既有只读接口 GET /api/explore/search 与 GET /api/explore/spatial 的真实响应；
// 不新增 API、不新增 Schema/写入、不调用 Research Agent 或 Provider，
// 不补造年份/证据，不推断历史关系、差异或因果；无依据处显示 UNKNOWN / 未记录。

import { classifyRelationEdge } from "./relation-edge-evidence";

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

// ── 时间精度（EXP-009：确年 / 约年 / 朝代或区间 / 未知 / 无着录）────────────────

const PRECISION_LABELS: Record<string, string> = {
  exact: "确年",
  EXACT: "确年",
  circa: "约年",
  CIRCA: "约年",
  approximate: "约年",
  APPROXIMATE: "约年",
  dynasty: "朝代",
  DYNASTY: "朝代",
  range: "区间",
  interval: "区间",
  RANGE: "区间",
  INTERVAL: "区间",
};

/** 时间精度人文化：未识别的令牌一律按「未知」呈现，不补造精度。 */
export function describeTimePrecision(token: string, year: number | null): string {
  const raw = (token ?? "").trim();
  if (!raw || raw.toLowerCase() === "unknown" || raw === "UNKNOWN") {
    if (year != null) return "年份有记录 · 精度未登记（未知）";
    return "无着录";
  }
  const label = PRECISION_LABELS[raw] ?? PRECISION_LABELS[raw.toLowerCase()];
  if (label) return label;
  return "未知";
}

// ── 时间投影（EXP-006 / EXP-009 复用既有 spatial / compare 只读响应中的 timeline）──

export interface LiveTimelineEvent {
  entity: string;
  changeType: string;
  afterState: string;
  dynasty: string;
  year: number | null;
  precision: string;
  precisionLabel: string;
  /** 有据变化才形成节点；无变化证据只作年代标签。 */
  nodeKind: "change" | "era_label";
}

export interface LiveTimelineView {
  kind: "absent" | "empty" | "present";
  title: string;
  events: LiveTimelineEvent[];
}

/** 时间投影只表达事件发生；其它时间口径在摘要中未提供，不推断补造。 */
export const LIVE_TIMELINE_BOUNDARY =
  "时间投影只表达「事件发生」这一口径；资料记载、拍摄、刊行、当代观察与资格有效时间未在本摘要中提供，不推断补造。";

export function deriveLiveTimelineView(value: unknown): LiveTimelineView {
  const record = asRecord(value);
  if (!record) return { kind: "absent", title: "", events: [] };
  const title = asString(record.title) || "时间投影";
  const rawEvents = Array.isArray(record.events) ? record.events : [];
  const events: LiveTimelineEvent[] = [];
  for (const raw of rawEvents) {
    const item = asRecord(raw);
    if (!item) continue;
    const entity = asString(item.entity);
    if (!entity) continue;
    const changeType = asString(item.change_type) || asString(item.changeType);
    const afterState = asString(item.after_state) || asString(item.afterState);
    const dynasty = asString(item.dynasty);
    const year = typeof item.year === "number" && Number.isFinite(item.year) ? item.year : null;
    const precision = asString(item.precision) || "unknown";
    events.push({
      entity,
      changeType,
      afterState,
      dynasty,
      year,
      precision,
      precisionLabel: describeTimePrecision(precision, year),
      nodeKind: changeType || afterState ? "change" : "era_label",
    });
  }
  if (events.length === 0) return { kind: "empty", title, events: [] };
  return { kind: "present", title, events };
}

// ── 关系边逐边证据（EXP-030 FE：四态 / 冲突并存 / 逐边证据状态）──────────────

export type RelationEvidenceState = "VERIFIED" | "PARTIAL" | "UNVERIFIED_STRING_EDGE" | "ABSENT";

const RELATION_STATE_LABELS: Record<RelationEvidenceState, string> = {
  VERIFIED: "已核验（逐边证据齐全）",
  PARTIAL: "部分字段（仍有缺项）",
  UNVERIFIED_STRING_EDGE: "未知（未验证字符串边）",
  ABSENT: "无记录",
};

export interface LiveRelationEdgeView {
  text: string;
  a: string;
  pred: string;
  b: string;
  state: RelationEvidenceState;
  stateLabel: string;
  isVerified: false;
  missingFieldCount: number;
  /** 冲突并存字段在既有摘要中未提供，不推断为「无冲突」。 */
  conflictCoexistence: "NOT_PROVIDED";
}

export function describeRelationState(state: RelationEvidenceState): string {
  return RELATION_STATE_LABELS[state];
}

/** 既有关系摘要只给「甲—谓词—乙」字符串，缺逐边证据字段 → 一律 UNKNOWN，不升格为事实。 */
export function deriveLiveRelationEdges(relations: unknown): LiveRelationEdgeView[] {
  if (!Array.isArray(relations)) return [];
  const edges: LiveRelationEdgeView[] = [];
  for (const raw of relations) {
    const text = asString(raw);
    if (!text) continue;
    const classified = classifyRelationEdge(text);
    if (!classified) {
      edges.push({
        text,
        a: text,
        pred: "",
        b: "",
        state: "UNVERIFIED_STRING_EDGE",
        stateLabel: RELATION_STATE_LABELS.UNVERIFIED_STRING_EDGE,
        isVerified: false,
        missingFieldCount: 8,
        conflictCoexistence: "NOT_PROVIDED",
      });
      continue;
    }
    edges.push({
      text,
      a: classified.a,
      pred: classified.pred,
      b: classified.b,
      state: "UNVERIFIED_STRING_EDGE",
      stateLabel: RELATION_STATE_LABELS.UNVERIFIED_STRING_EDGE,
      isVerified: false,
      missingFieldCount: classified.missingFields.length,
      conflictCoexistence: "NOT_PROVIDED",
    });
  }
  return edges;
}

// ── 检索材料分组（EXP-013：材料 / 解释尚待证实 / 缺证问题 / 今日联系，另列着录分歧）──

export interface LiveSearchMaterialLike {
  id: string;
  kind: string;
  snippet: string;
  sourceRef: string;
  epistemic: string;
  year: number | null;
}

export type LiveMaterialGroupKey =
  | "materials"
  | "pending_explanation"
  | "conflicted"
  | "gap_questions"
  | "present";

export interface LiveMaterialGroup<T extends LiveSearchMaterialLike = LiveSearchMaterialLike> {
  key: LiveMaterialGroupKey;
  label: string;
  note: string;
  items: T[];
}

const GROUP_LABELS: Record<LiveMaterialGroupKey, { label: string; note: string }> = {
  materials: {
    label: "材料",
    note: "只呈现通过 G5 独立资格校验的已发布成果；材料本身不等于已证实结论。",
  },
  pending_explanation: {
    label: "解释尚待证实",
    note: "仅有候选解释或研究线索，尚未达到「有据可依」；不冒充已证实结论。",
  },
  conflicted: {
    label: "着录分歧（冲突并存）",
    note: "同一问题的着录并存展示，不以任一版本覆盖另一版本，也不擅自择一。",
  },
  gap_questions: {
    label: "缺证问题",
    note: "明确登记为未决问题：缺少证据，不按相似内容补证。",
  },
  present: {
    label: "今日联系",
    note: "只来自 G5 合格的当代观察与今联系投影；不是对历史关系的推断，也不是因果结论。",
  },
};

const GROUP_ORDER: LiveMaterialGroupKey[] = [
  "materials",
  "pending_explanation",
  "conflicted",
  "gap_questions",
  "present",
];

function classifyMaterialGroup(kind: string, epistemic: string): LiveMaterialGroupKey {
  if (kind === "present") return "present";
  if (epistemic === "OPEN_QUESTION") return "gap_questions";
  if (epistemic === "CONFLICTED") return "conflicted";
  if (epistemic === "SUPPORTED_CANDIDATE" || epistemic === "RESEARCH_LEAD" || epistemic === "UNSUPPORTED") {
    return "pending_explanation";
  }
  return "materials";
}

export function groupLiveMaterials<T extends LiveSearchMaterialLike>(materials: T[]): LiveMaterialGroup<T>[] {
  const buckets: Record<LiveMaterialGroupKey, T[]> = {
    materials: [],
    pending_explanation: [],
    conflicted: [],
    gap_questions: [],
    present: [],
  };
  for (const material of materials) {
    buckets[classifyMaterialGroup(material.kind, material.epistemic)].push(material);
  }
  const groups: LiveMaterialGroup<T>[] = [];
  for (const key of GROUP_ORDER) {
    if (buckets[key].length === 0) continue;
    groups.push({ key, label: GROUP_LABELS[key].label, note: GROUP_LABELS[key].note, items: buckets[key] });
  }
  return groups;
}

// ── 逐条结果状态（EXP-031 FE）───────────────────────────────────────────────

export interface LiveMaterialStatusView {
  qualification: string;
  source: string;
  revision: string;
  rights: string;
  invalidation: string;
}

/** 逐条结果状态：检索只返回当前 G5 合格结果；未在摘要中提供的字段如实标注，不推断。 */
export function liveMaterialStatus(material: LiveSearchMaterialLike): LiveMaterialStatusView {
  return {
    qualification: "当前 G5 合格（检索仅返回通过 G5 独立资格校验的已发布成果）",
    source: material.sourceRef.trim() || "未在摘要中提供",
    revision: "未在摘要中提供",
    rights: "未在摘要中提供",
    invalidation: "未触发单条失效降级（失效传播仍 HOLD，不推断为已失效或已核销）",
  };
}

export function liveMaterialStatusLine(material: LiveSearchMaterialLike): string {
  const s = liveMaterialStatus(material);
  return `资格：${s.qualification} · 来源：${s.source} · 修订：${s.revision} · 权利：${s.rights} · 失效：${s.invalidation}`;
}

// ── 并置对照（EXP-011 FE 有限适配：仅页面内存，复用既有只读数据）────────────

export type LiveCompareDimension = "time" | "source" | "epistemic";

export const LIVE_COMPARE_DIMENSIONS: { key: LiveCompareDimension; label: string }[] = [
  { key: "time", label: "时间" },
  { key: "source", label: "来源" },
  { key: "epistemic", label: "认识档位" },
];

const EPISTEMIC_VIEW_LABELS: Record<string, string> = {
  FACT_EVIDENCED: "有据可依",
  SUPPORTED_CANDIDATE: "有据候选",
  CONFLICTED: "着录分歧",
  RESEARCH_LEAD: "研究线索",
  UNSUPPORTED: "无支撑",
  OPEN_QUESTION: "未决问题",
  UNKNOWN: "认识档位未登记",
};

export function describeEpistemic(token: string): string {
  return EPISTEMIC_VIEW_LABELS[token] ?? (token || "认识档位未登记");
}

export interface LiveCompareSide {
  ref: string;
  label: string;
  sourceRef: string;
  epistemic: string;
  year: number | null;
}

export interface LiveCompareSideView {
  side: LiveCompareSide;
  value: string | null;
  missingReason: string | null;
}

export interface LiveCompareView {
  dimension: LiveCompareDimension;
  dimensionLabel: string;
  a: LiveCompareSideView;
  b: LiveCompareSideView;
  verdict: "COMPARABLE" | "INCOMPARABLE";
  verdictText: string;
  boundary: string;
}

export const LIVE_COMPARE_BOUNDARY =
  "对照只在页面内存中临时存在（ComparisonSet 仅内存、不持久化）；跨对象比较查询、对齐与差异生成服务未获准入，本页不新增该能力；并置呈现不暗示因果，口径不一致一律标 INCOMPARABLE。";

export function toCompareSide(material: LiveSearchMaterialLike): LiveCompareSide {
  const label = material.snippet.length > 60 ? `${material.snippet.slice(0, 60)}…` : material.snippet;
  return {
    ref: `${material.kind || "material"}:${material.id}`,
    label,
    sourceRef: material.sourceRef,
    epistemic: material.epistemic,
    year: material.year,
  };
}

function sideValue(side: LiveCompareSide, dimension: LiveCompareDimension): LiveCompareSideView {
  if (dimension === "time") {
    if (side.year == null) {
      return { side, value: null, missingReason: "该侧没有登记年份（未知/无着录），不能按时间对照。" };
    }
    return { side, value: String(side.year), missingReason: null };
  }
  if (dimension === "source") {
    if (!side.sourceRef.trim()) {
      return { side, value: null, missingReason: "该侧没有标注来源（无着录），不能按来源对照。" };
    }
    return { side, value: side.sourceRef.trim(), missingReason: null };
  }
  if (!side.epistemic.trim()) {
    return { side, value: null, missingReason: "该侧没有登记认识档位，不能按认识档位对照。" };
  }
  return { side, value: describeEpistemic(side.epistemic), missingReason: null };
}

export function buildLiveCompare(
  sideA: LiveCompareSide,
  sideB: LiveCompareSide,
  dimension: LiveCompareDimension,
): LiveCompareView {
  const dimensionLabel = LIVE_COMPARE_DIMENSIONS.find((d) => d.key === dimension)?.label ?? dimension;
  const a = sideValue(sideA, dimension);
  const b = sideValue(sideB, dimension);
  if (a.value != null && b.value != null) {
    return {
      dimension,
      dimensionLabel,
      a,
      b,
      verdict: "COMPARABLE",
      verdictText: `两侧都提供了「${dimensionLabel}」：${a.value} ↔ ${b.value}（仅并列呈现，不推断差异或因果）。`,
      boundary: LIVE_COMPARE_BOUNDARY,
    };
  }
  const reasons = [a.missingReason, b.missingReason].filter((r): r is string => Boolean(r));
  return {
    dimension,
    dimensionLabel,
    a,
    b,
    verdict: "INCOMPARABLE",
    verdictText: `INCOMPARABLE：${reasons.join(" ")}`,
    boundary: LIVE_COMPARE_BOUNDARY,
  };
}
