// WP-G1-06 / STD-R14：研究缺口的结构化投影与关闭/重开判定（纯函数，无数据库访问）。
//
// 只投影既有真源：ResearchTask checkpoint（decision.gaps / knowledgeRoute /
// missingRequirements）与 ResearchEvent。不新建 Gap 表、不新建任务系统。
// 关闭规则：原缺失条件被新的合格结果（G5 L5 或 Owner/Project G0—G4 正式 Gate）回读满足，
// 且精确引用仍为当前有效引用时才可关闭；仅缺省、文本删除、空结果或 U1 接受都不关闭。
// 引用变化、资格失效或条件复现时重新打开。
import { createHash } from "node:crypto";

export type GapKind =
  | "DECISION_GAP"
  | "QUALIFICATION_GAP"
  | "SOURCE_GAP"
  | "COVERAGE_GAP"
  | "RETRIEVAL_HOLD"
  | "PREREQUISITE_HOLD"
  | "SOURCE_UNAVAILABLE"
  | "EXECUTION_HOLD";

export type GapStatus = "OPEN" | "RESOLVED";

/** 缺口原始来源类别：聚合后仍可回溯，不再只剩一段文本。 */
export type GapSourceCategory =
  | "missing_requirement"
  | "execution_hold"
  | "degraded_read"
  | "knowledge_route"
  | "decision_review"
  | "risk_guard"
  | "discovery"
  | "read_back";

export interface ResearchGapEvidenceRef {
  kind: "QUALIFIED_L5_REF" | "FORMAL_GATE_REF" | "READ_BACK";
  ref: string;
  layer?: string;
  detail?: string;
}

export interface ResearchGapHistoryEntry {
  gap_id: string;
  event: "opened" | "closed" | "reopened";
  at: string;
  actor: string;
  basis: string;
  affected_refs: string[];
  evidence?: ResearchGapEvidenceRef[];
  /** 记录每次状态变化的前后状态（ABSENT 表示此前不存在该缺口）。 */
  from_status?: GapStatus | "ABSENT";
  to_status?: GapStatus;
}

export interface ResearchGapItem {
  gap_id: string;
  kind: GapKind;
  statement: string;
  missing_condition: string;
  blocking: boolean;
  responsibility: string;
  next_action: string;
  affected_refs: string[];
  status: GapStatus;
  close_evidence: ResearchGapEvidenceRef[];
  /** 缺口原始来源类别（回溯用）。 */
  source_category?: GapSourceCategory;
  opened_at?: string;
  closed_at?: string;
  reopened_at?: string;
  /** 本缺口的自身状态历史（与顶层 history 投影一致，便于逐项回查）。 */
  history?: ResearchGapHistoryEntry[];
}

export interface ResearchGapProjection {
  schema: "mohen.studio-research-gaps.v1";
  gaps: ResearchGapItem[];
  history: ResearchGapHistoryEntry[];
}

export interface KnowledgeRouteLike {
  disposition?: string;
  next_action?: string;
  reason?: string;
  should_discover_sources?: boolean;
  may_reuse_l5?: boolean;
  may_reuse_formal?: boolean;
  coverage?: Record<string, unknown>;
}

export const KNOWLEDGE_ROUTE_GAP_TEXT: Record<string, string> = {
  QUALIFICATION_REQUIRED:
    "项目内已有来源或研究候选，但尚未证明本次用途所需独立资格；先定向核验，不重新获取。",
  PROJECT_SOURCE_GAP_CONFIRMED:
    "当前Project的Owner/Project授权正式知识检索已完整、未截断且没有合格来源；仅确认项目范围缺口，可以启动受控D00来源发现，不代表跨Project共享库已完整检索。",
  SOURCE_GAP_UNCONFIRMED:
    "当前项目和G5读模型未查到可直接引用的知识，但合法共享L0—L4尚未完成检索，不能判定全库缺来源。",
  HOLD: "知识检索范围或当前资格未能可靠核对，暂停来源调度。",
  SOURCE_GAP_CONFIRMED: "已完成授权范围检索且确认缺少来源，可以启动受控D00来源发现。",
  QUALIFIED_INPUT_AVAILABLE:
    "现有正式L0/L1已获本次项目用途的独立资格；只评估下一必要D阶段，不能重做D00或省略读取/权利前提。",
};

/** 可以由「合格知识回读结果」满足并关闭的知识路由缺口类别。 */
export const ROUTE_SATISFIABLE_GAP_KINDS: GapKind[] = [
  "QUALIFICATION_GAP",
  "SOURCE_GAP",
  "COVERAGE_GAP",
  "RETRIEVAL_HOLD",
];

/**
 * 可由合格回读证据关闭的全部缺口类别。
 * DECISION_GAP 只有在缺口本身绑定精确对象/修订且证据引用与之匹配时才可关闭，
 * 不因文本消失、缺省或 U1 接受而关闭。
 */
export const SATISFIABLE_GAP_KINDS: GapKind[] = [...ROUTE_SATISFIABLE_GAP_KINDS, "DECISION_GAP"];

/**
 * 单个缺口的关闭证据匹配（STD-R14）：
 *  - 缺口有 affected_refs 时，只接受 ref 精确命中这些引用的证据；
 *  - DECISION_GAP 必须有对象绑定才可关闭；
 *  - 无对象绑定的路由级缺口可用本次整组合格回读证据关闭。
 */
export function gapClosureEvidence(
  gap: Pick<ResearchGapItem, "kind" | "affected_refs">,
  evidence: ResearchGapEvidenceRef[]
): ResearchGapEvidenceRef[] {
  if (!evidence.length) return [];
  if (gap.affected_refs.length > 0) {
    const matched = evidence.filter((item) => gap.affected_refs.includes(item.ref));
    return matched.map((item) => ({ ...item }));
  }
  if (gap.kind === "DECISION_GAP") return [];
  return evidence.map((item) => ({ ...item }));
}

const ROUTE_GAP_KIND: Record<string, { kind: GapKind; responsibility: string; blocking: boolean }> = {
  QUALIFICATION_REQUIRED: { kind: "QUALIFICATION_GAP", responsibility: "qualification", blocking: true },
  PROJECT_SOURCE_GAP_CONFIRMED: { kind: "SOURCE_GAP", responsibility: "source_discovery", blocking: false },
  SOURCE_GAP_CONFIRMED: { kind: "SOURCE_GAP", responsibility: "source_discovery", blocking: false },
  SOURCE_GAP_UNCONFIRMED: { kind: "COVERAGE_GAP", responsibility: "qualification", blocking: true },
  HOLD: { kind: "RETRIEVAL_HOLD", responsibility: "system", blocking: true },
};

const MISSING_REQUIREMENT_PROJECTION: Record<
  string,
  { statement: string; next_action: string; responsibility: string }
> = {
  REAL_PROVIDER_UNAVAILABLE: {
    statement: "研究模型尚未接通",
    next_action: "CONFIGURE_RESEARCH_MODEL_AND_RETRY",
    responsibility: "system",
  },
  SOURCE_ACQUISITION_UNAVAILABLE: {
    statement: "合法来源获取服务尚未接通",
    next_action: "CONFIGURE_SOURCE_ACQUISITION",
    responsibility: "system",
  },
  AGENT_QUALIFICATION_CONTEXT_REQUIRED: {
    statement: "当前研究用途的知识读取资格尚未配置",
    next_action: "CONFIGURE_RESEARCH_QUALIFICATION_CONTEXT",
    responsibility: "qualification",
  },
  PERSISTENT_TOOL_LEDGER_REQUIRED: {
    statement: "需要持久研究委托与预算核准",
    next_action: "ESTABLISH_PERSISTENT_TOOL_LEDGER",
    responsibility: "owner",
  },
  PROVIDER_UNDERSTANDING_NOT_VERIFIED: {
    statement: "研究模型未返回可核实的理解结果",
    next_action: "RECHECK_PROVIDER_AND_RETRY",
    responsibility: "system",
  },
  SOURCE_OR_QUALIFICATION_UNAVAILABLE: {
    statement: "来源获取或当前知识资格服务暂时不可用，有限结果已保留",
    next_action: "RETRY_AUTHORIZED_READ",
    responsibility: "system",
  },
  STUDIO_KNOWLEDGE_READ_NOT_AUTHORIZED_OR_UNAVAILABLE: {
    statement: "当前项目私有知识读取未获授权或暂不可用",
    next_action: "RECHECK_PROJECT_READ_AUTHORIZATION",
    responsibility: "qualification",
  },
  FORMAL_G0_G4_READ_NOT_AUTHORIZED_OR_UNAVAILABLE: {
    statement: "当前项目 G0—G4 正式知识读取未获授权或暂不可用",
    next_action: "RECHECK_FORMAL_READ_AUTHORIZATION",
    responsibility: "qualification",
  },
  STUDIO_PROJECT_READ_CONTEXT_REQUIRED: {
    statement: "缺少当前研究项目读取上下文",
    next_action: "SELECT_OWNED_ACTIVE_PROJECT",
    responsibility: "project",
  },
  U0_CONFIRMATION_RECEIPT_FAILED: {
    statement: "U0 确认回执未能持久化，研究未启动",
    next_action: "RETRY_U0_CONFIRMATION_ON_SAME_TASK",
    responsibility: "system",
  },
  RESEARCH_BRIEF_ASSET_PERSISTENCE_FAILED: {
    statement: "研究委托底稿未能保存，研究未启动",
    next_action: "RETRY_BRIEF_PERSISTENCE_ON_SAME_TASK",
    responsibility: "system",
  },
  RESEARCH_BRIEF_BINDING_UNVERIFIED: {
    statement: "研究委托底稿保存后读回核对失败，研究未启动",
    next_action: "RECHECK_BRIEF_BINDING_ON_SAME_TASK",
    responsibility: "system",
  },
  LOCAL_ONLY_EXTERNAL_PROCESSING_BLOCKED: {
    statement: "委托限定本地处理：理解与润色都需要外部模型，已拒绝外发，未启动研究也未扣费",
    next_action: "SETTLE_UNDERSTANDING_LOCALLY_OR_CHANGE_EXTERNAL_PROCESSING_CONSTRAINT",
    responsibility: "owner",
  },
};

const EXECUTION_HOLD_PROJECTION: Record<
  string,
  { statement: string; next_action: string; responsibility: string }
> = {
  budget: {
    statement: "研究预算不足，已在执行前暂停",
    next_action: "AUTHORIZE_BUDGET_OR_ADJUST_SCOPE",
    responsibility: "owner",
  },
  execution_uncertain: {
    statement: "外部工具执行结果不确定，已保留预留，未盲目重试",
    next_action: "RECONCILE_UNCERTAIN_TOOL_RECEIPT",
    responsibility: "system",
  },
  receipt_uncertain: {
    statement: "外部工具回执写入不确定，已保留预留，需先对账",
    next_action: "RECONCILE_UNCERTAIN_TOOL_RECEIPT",
    responsibility: "system",
  },
};

export function gapIdFor(kind: string, statement: string): string {
  return "rg_" + createHash("sha256").update(`${kind}|${statement}`).digest("hex").slice(0, 16);
}

export function knowledgeRouteGapText(route: KnowledgeRouteLike | undefined): string | null {
  if (!route) return null;
  if (route.may_reuse_l5 || route.may_reuse_formal) return null;
  const disposition = typeof route.disposition === "string" ? route.disposition : "";
  if (disposition === "REUSE_QUALIFIED" || disposition === "REUSE_FORMAL_QUALIFIED") return null;
  return KNOWLEDGE_ROUTE_GAP_TEXT[disposition] ?? null;
}

/** 结构化委托评审缺口：保留来源类别、缺失条件与精确影响对象。 */
export interface DecisionGapInput {
  statement: string;
  source?: GapSourceCategory;
  missing_condition?: string;
  affected_refs?: string[];
  blocking?: boolean;
  responsibility?: string;
  next_action?: string;
}

export interface GapCandidateInput {
  decisionGaps?: Array<string | DecisionGapInput>;
  knowledgeRoute?: KnowledgeRouteLike;
  missingRequirements?: string[];
  degraded?: boolean;
  executionHoldReason?: string;
  affectedRefs?: string[];
}

function baseItem(
  kind: GapKind,
  statement: string,
  extra: {
    missing_condition?: string;
    blocking: boolean;
    responsibility: string;
    next_action: string;
    affected_refs?: string[];
    source_category?: GapSourceCategory;
  }
): ResearchGapItem {
  return {
    gap_id: gapIdFor(kind, statement),
    kind,
    statement,
    missing_condition: extra.missing_condition ?? statement,
    blocking: extra.blocking,
    responsibility: extra.responsibility,
    next_action: extra.next_action,
    affected_refs: [...new Set(extra.affected_refs ?? [])],
    status: "OPEN",
    close_evidence: [],
    ...(extra.source_category ? { source_category: extra.source_category } : {}),
    history: [],
  };
}

/** 从当前研究结果投影缺口候选（全部为 OPEN，尚未与历史合并）。 */
export function buildGapCandidates(input: GapCandidateInput): ResearchGapItem[] {
  const items = new Map<string, ResearchGapItem>();
  const refs = input.affectedRefs ?? [];
  const add = (item: ResearchGapItem) => {
    if (!items.has(item.gap_id)) items.set(item.gap_id, item);
  };

  for (const requirement of input.missingRequirements ?? []) {
    const code = String(requirement);
    const mapped = MISSING_REQUIREMENT_PROJECTION[code] ?? {
      statement: `该执行前提尚未满足（${code.slice(0, 80)}）`,
      next_action: "SATISFY_PREREQUISITE",
      responsibility: "system",
    };
    add(
      baseItem("PREREQUISITE_HOLD", mapped.statement, {
        missing_condition: `前置条件 ${code} 未满足`,
        blocking: true,
        responsibility: mapped.responsibility,
        next_action: mapped.next_action,
        affected_refs: refs,
        source_category: "missing_requirement",
      })
    );
  }

  if (input.executionHoldReason) {
    const mapped = EXECUTION_HOLD_PROJECTION[input.executionHoldReason] ?? {
      statement: `执行暂停（${input.executionHoldReason.slice(0, 80)}）`,
      next_action: "REVIEW_EXECUTION_HOLD",
      responsibility: "system",
    };
    add(
      baseItem("EXECUTION_HOLD", mapped.statement, {
        missing_condition: `执行前提 ${input.executionHoldReason} 未解决`,
        blocking: true,
        responsibility: mapped.responsibility,
        next_action: mapped.next_action,
        affected_refs: refs,
        source_category: "execution_hold",
      })
    );
  }

  if (input.degraded) {
    add(
      baseItem("SOURCE_UNAVAILABLE", "暂时查不到库里的材料", {
        missing_condition: "知识读取服务暂不可用，未能完成当前授权范围检索",
        blocking: true,
        responsibility: "system",
        next_action: "RETRY_AUTHORIZED_READ",
        affected_refs: refs,
        source_category: "degraded_read",
      })
    );
  }

  const route = input.knowledgeRoute;
  const routeText = knowledgeRouteGapText(route);
  if (route && routeText) {
    const mapped = ROUTE_GAP_KIND[String(route.disposition)] ?? {
      kind: "RETRIEVAL_HOLD" as GapKind,
      responsibility: "system",
      blocking: true,
    };
    add(
      baseItem(mapped.kind, routeText, {
        missing_condition: `知识路由未达到可复用状态（${String(route.disposition)}：${String(route.reason ?? "UNKNOWN")}）`,
        blocking: mapped.blocking,
        responsibility: mapped.responsibility,
        next_action: typeof route.next_action === "string" && route.next_action ? route.next_action : "REVIEW_KNOWLEDGE_ROUTE",
        affected_refs: refs,
        source_category: "knowledge_route",
      })
    );
  }

  for (const raw of input.decisionGaps ?? []) {
    const entry: DecisionGapInput = typeof raw === "string" ? { statement: raw } : raw;
    const statement = String(entry?.statement ?? "").trim();
    if (!statement) continue;
    const source = entry.source ?? "decision_review";
    add(
      baseItem("DECISION_GAP", statement, {
        missing_condition: typeof entry.missing_condition === "string" && entry.missing_condition.trim()
          ? entry.missing_condition.trim() : statement,
        blocking: typeof entry.blocking === "boolean" ? entry.blocking : false,
        responsibility: entry.responsibility ?? "research",
        next_action: entry.next_action ?? "ADDRESS_WITH_QUALIFIED_EVIDENCE",
        affected_refs: Array.isArray(entry.affected_refs) ? entry.affected_refs : refs,
        source_category: source,
      })
    );
  }

  return [...items.values()];
}

export interface RouteEvidenceInput {
  qualifiedL5Refs?: string[];
  formalRefs?: Array<{ layer: string; gate: string; objectId: string; revision: string }>;
}

/** 当前合格回读结果作为关闭证据（精确引用）；空引用不得作为关闭证据。 */
export function gapCloseEvidenceForRoute(input: RouteEvidenceInput = {}): ResearchGapEvidenceRef[] {
  const evidence: ResearchGapEvidenceRef[] = [];
  for (const ref of input.qualifiedL5Refs ?? []) {
    if (typeof ref === "string" && ref.trim()) {
      evidence.push({ kind: "QUALIFIED_L5_REF", ref: ref.trim(), layer: "L5" });
    }
  }
  for (const item of input.formalRefs ?? []) {
    if (!item || typeof item !== "object") continue;
    const layer = typeof item.layer === "string" ? item.layer.trim() : "";
    const gate = typeof item.gate === "string" ? item.gate.trim() : "";
    const objectId = typeof item.objectId === "string" ? item.objectId.trim() : "";
    const revision = typeof item.revision === "string" ? item.revision.trim() : "";
    if (!layer || !gate || !objectId || !revision) continue;
    evidence.push({
      kind: "FORMAL_GATE_REF",
      ref: `${layer}:${objectId}@${revision}`,
      layer,
      detail: `${gate} 当前有效`,
    });
  }
  return evidence;
}

export interface ReadBackEvidenceInput {
  taskId: string;
  /** 回读所绑定对象的不可变引用（如 brief 资产@修订、checkpoint 键）。 */
  revisionRef: string;
  actor: string;
  at: string;
  detail?: string;
}

/** READ_BACK 证据生成路径（STD-R14）：已持久化结果按精确引用回读，作为可关闭/重开的依据之一。 */
export function gapReadBackEvidence(input: ReadBackEvidenceInput): ResearchGapEvidenceRef {
  const ref = `READ_BACK:${input.taskId}:${input.revisionRef}`;
  return {
    kind: "READ_BACK",
    ref,
    detail: input.detail ?? `${input.actor} 于 ${input.at} 回读已持久化结果 ${input.revisionRef}`,
  };
}

export interface ReconcileGapOptions {
  at: string;
  actor: string;
  affectedRefs?: string[];
  /** 可满足的知识路由缺口类别与当前可用的合格引用（来自 G5 L5 或 Owner/Project G0—G4）。 */
  satisfied?: { kinds: GapKind[]; evidence: ResearchGapEvidenceRef[] };
  /** 当前仍有效的精确引用集合；已关闭缺口的关闭证据不在其中则重开。 */
  validRefs?: string[];
}

/**
 * 合并历史投影与本次候选：新缺口记录 opened；条件被合格结果满足且有闭合证据才 closed；
 * 已关闭缺口复发或闭合引用失效则 reopened。每次状态变化都写入 history，供上层追加 ResearchEvent。
 */
export function reconcileResearchGapProjection(
  previous: ResearchGapProjection | undefined,
  candidates: ResearchGapItem[],
  options: ReconcileGapOptions
): { projection: ResearchGapProjection; events: ResearchGapHistoryEntry[] } {
  const history: ResearchGapHistoryEntry[] = Array.isArray(previous?.history) ? [...previous!.history] : [];
  const events: ResearchGapHistoryEntry[] = [];
  const candidateById = new Map(candidates.map((item) => [item.gap_id, item]));
  const previousById = new Map((previous?.gaps ?? []).map((item) => [item.gap_id, item]));
  const evidence = options.satisfied?.evidence ?? [];
  const satisfiedKinds = new Set(options.satisfied?.kinds ?? []);
  const validRefs = options.validRefs ? new Set(options.validRefs) : null;
  const out: ResearchGapItem[] = [];
  const itemHistory = new Map<string, ResearchGapHistoryEntry[]>();
  for (const prior of previous?.gaps ?? []) {
    if (Array.isArray(prior.history)) itemHistory.set(prior.gap_id, [...prior.history]);
  }
  const record = (entry: ResearchGapHistoryEntry) => {
    history.push(entry);
    events.push(entry);
    const list = itemHistory.get(entry.gap_id) ?? [];
    list.push(entry);
    itemHistory.set(entry.gap_id, list);
  };
  const withHistory = (item: ResearchGapItem): ResearchGapItem => ({
    ...item, history: [...(itemHistory.get(item.gap_id) ?? [])],
  });

  for (const prior of previous?.gaps ?? []) {
    const next = candidateById.get(prior.gap_id);
    if (prior.status === "OPEN") {
      if (next) {
        out.push(withHistory({ ...prior, ...next, opened_at: prior.opened_at, close_evidence: [] }));
        continue;
      }
      const matched = satisfiedKinds.has(prior.kind) ? gapClosureEvidence(prior, evidence) : [];
      if (matched.length) {
        const closed: ResearchGapItem = {
          ...prior,
          status: "RESOLVED",
          close_evidence: matched,
          closed_at: options.at,
        };
        record({
          gap_id: closed.gap_id,
          event: "closed",
          at: options.at,
          actor: options.actor,
          basis: "MISSING_CONDITION_SATISFIED_BY_CURRENT_QUALIFIED_READ",
          affected_refs: closed.affected_refs,
          evidence: matched,
          from_status: "OPEN",
          to_status: "RESOLVED",
        });
        out.push(withHistory(closed));
      } else {
        // 没有匹配本缺口精确对象的合格证据就没有关闭；条件是否不再出现不等于已满足。
        out.push(withHistory(prior));
      }
      continue;
    }
    // 既往 RESOLVED：复发条件缺口或闭合引用失效都必须重开。
    const evidenceLost =
      validRefs !== null &&
      prior.close_evidence.length > 0 &&
      prior.close_evidence.some((ref) => !validRefs.has(ref.ref));
    if (next || evidenceLost) {
      const reopened: ResearchGapItem = {
        ...prior,
        ...(next ? { ...next, close_evidence: [] } : { close_evidence: [] }),
        status: "OPEN",
        reopened_at: options.at,
      };
      record({
        gap_id: reopened.gap_id,
        event: "reopened",
        at: options.at,
        actor: options.actor,
        basis: next ? "MISSING_CONDITION_RECURRED" : "CLOSING_REFERENCE_NO_LONGER_CURRENT",
        affected_refs: reopened.affected_refs,
        evidence: prior.close_evidence.map((ref) => ({ ...ref })),
        from_status: "RESOLVED",
        to_status: "OPEN",
      });
      out.push(withHistory(reopened));
    } else {
      out.push(withHistory(prior));
    }
  }

  for (const candidate of candidates) {
    if (previousById.has(candidate.gap_id)) continue;
    const opened: ResearchGapItem = { ...candidate, opened_at: options.at };
    record({
      gap_id: opened.gap_id,
      event: "opened",
      at: options.at,
      actor: options.actor,
      basis: "OBSERVED_IN_CURRENT_RESEARCH_RESULT",
      affected_refs: opened.affected_refs,
      from_status: "ABSENT",
      to_status: "OPEN",
    });
    out.push(withHistory(opened));
  }

  const affected = options.affectedRefs ?? [];
  if (affected.length) {
    for (const item of out) {
      if (item.status === "OPEN" && !item.affected_refs.length) item.affected_refs = [...new Set(affected)];
    }
  }

  return { projection: { schema: "mohen.studio-research-gaps.v1", gaps: out, history }, events };
}

export function readResearchGapProjection(value: unknown): ResearchGapProjection | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const record = value as Record<string, unknown>;
  if (record.schema !== "mohen.studio-research-gaps.v1" || !Array.isArray(record.gaps)) return undefined;
  return {
    schema: "mohen.studio-research-gaps.v1",
    gaps: record.gaps as ResearchGapItem[],
    history: Array.isArray(record.history) ? (record.history as ResearchGapHistoryEntry[]) : [],
  };
}
