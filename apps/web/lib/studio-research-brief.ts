// WP-G1-03 / STD-B01 + STD-B04 + STD-R05：Studio 结构化委托与用户约束快照（纯函数）。
//
// 规则：
// - 字段缺失一律显式记为 not_specified，由界面提示用户补充；绝不用自由文本猜测补齐。
// - 用户确认值与系统默认值分开记录（source=user / system_default）。
// - 预算上限不得超过系统默认预算政策（DEFAULT_BUDGET_CEILING）；不由客户端增加预算。
// - canonical 指纹进入服务端 request_hash；字段或约束变化即产生新的请求身份，
//   同一幂等键下不同内容会被拒绝，不能借旧确认。
export const STUDIO_RESEARCH_BRIEF_SCHEMA = "mohen.studio-research-brief.v2" as const;

/** 与 apps/web/lib/studio/tool-ledger.ts 的 DEFAULT_BUDGET_CEILING 保持一致（单测核对）。 */
export const MAX_USER_BUDGET_CEILING = 16;

export const EXTERNAL_PROCESSING_VALUES = ["allowed", "local_only"] as const;
export type ExternalProcessing = (typeof EXTERNAL_PROCESSING_VALUES)[number];

export const STRUCTURED_BRIEF_FIELD_KEYS = [
  "objects",
  "temporal_scope",
  "spatial_scope",
  "comparison_dimensions",
  "output_form",
  "audience",
  "expression_goal",
  "acceptance_criteria",
] as const;
export type StructuredBriefFieldKey = (typeof STRUCTURED_BRIEF_FIELD_KEYS)[number];

export type BriefFieldState<T = string | string[] | null> = {
  value: T;
  state: "user_specified" | "not_specified";
};

export interface ResearchConstraints {
  budget_ceiling: { value: number | null; source: "user" | "system_default" };
  time_limit: { value: string | null; source: "user" | "system_default" };
  research_scope: { value: string | null; source: "user" | "system_default" };
  external_processing: { value: ExternalProcessing; source: "user" | "system_default" };
}

export interface NormalizedResearchBrief {
  schema: typeof STUDIO_RESEARCH_BRIEF_SCHEMA;
  question: { value: string; state: "user_specified" };
  topic: { value: string; state: "user_specified" | "system_default" };
  fields: {
    objects: BriefFieldState<string[] | null>;
    temporal_scope: BriefFieldState<string | null>;
    spatial_scope: BriefFieldState<string | null>;
    comparison_dimensions: BriefFieldState<string[] | null>;
    output_form: BriefFieldState<string | null>;
    audience: BriefFieldState<string | null>;
    expression_goal: BriefFieldState<string | null>;
    acceptance_criteria: BriefFieldState<string | null>;
  };
  constraints: ResearchConstraints;
  missing_fields: string[];
  missing_constraints: string[];
}

export interface BriefNormalizationIssue {
  field: string;
  code: "missing" | "invalid_type" | "too_long" | "above_policy" | "out_of_range" | "not_allowed";
}

export type NormalizeBriefResult =
  | { ok: true; brief: NormalizedResearchBrief }
  | { ok: false; missing: string[]; issues: BriefNormalizationIssue[] };

const MAX_FIELD_TEXT = 500;
const MAX_ACCEPTANCE_TEXT = 1000;
const MAX_LIST_ITEMS = 20;
const MAX_LIST_ITEM_TEXT = 120;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function readText(
  raw: unknown,
  field: string,
  maxLength: number,
  issues: BriefNormalizationIssue[]
): BriefFieldState<string | null> {
  if (raw === undefined || raw === null) return { value: null, state: "not_specified" };
  if (typeof raw !== "string") {
    issues.push({ field, code: "invalid_type" });
    return { value: null, state: "not_specified" };
  }
  const trimmed = raw.trim();
  if (!trimmed) return { value: null, state: "not_specified" };
  if (trimmed.length > maxLength) {
    issues.push({ field, code: "too_long" });
    return { value: null, state: "not_specified" };
  }
  return { value: trimmed, state: "user_specified" };
}

function readList(raw: unknown, field: string, issues: BriefNormalizationIssue[]): BriefFieldState<string[] | null> {
  if (raw === undefined || raw === null) return { value: null, state: "not_specified" };
  const items = typeof raw === "string" ? [raw] : raw;
  if (!Array.isArray(items)) {
    issues.push({ field, code: "invalid_type" });
    return { value: null, state: "not_specified" };
  }
  const cleaned: string[] = [];
  for (const item of items) {
    if (typeof item !== "string") {
      issues.push({ field, code: "invalid_type" });
      return { value: null, state: "not_specified" };
    }
    const trimmed = item.trim();
    if (!trimmed) continue;
    if (trimmed.length > MAX_LIST_ITEM_TEXT) {
      issues.push({ field, code: "too_long" });
      return { value: null, state: "not_specified" };
    }
    if (!cleaned.includes(trimmed)) cleaned.push(trimmed);
  }
  if (!cleaned.length) return { value: null, state: "not_specified" };
  if (cleaned.length > MAX_LIST_ITEMS) {
    issues.push({ field, code: "out_of_range" });
    return { value: null, state: "not_specified" };
  }
  return { value: cleaned, state: "user_specified" };
}

/** 稳定键序序列化：同一语义内容始终得到同一字符串，用于请求指纹与草稿比对。 */
export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return "[" + value.map((item) => stableStringify(item)).join(",") + "]";
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  return "{" + keys.map((key) => JSON.stringify(key) + ":" + stableStringify(record[key])).join(",") + "}";
}

/** 规范化结构化委托。`legacyQuestion` 只用于既有仅提交 prompt 的入口：只把同一语义字段 question 落位，其余保持 not_specified。 */
export function normalizeResearchBrief(
  input: unknown,
  options: { legacyQuestion?: string; resolvedTopic?: string } = {}
): NormalizeBriefResult {
  const issues: BriefNormalizationIssue[] = [];
  const missing: string[] = [];
  let source: Record<string, unknown>;
  if (input === undefined || input === null) {
    if (typeof options.legacyQuestion === "string" && options.legacyQuestion.trim()) {
      source = { question: options.legacyQuestion };
    } else {
      return { ok: false, missing: ["question"], issues: [{ field: "question", code: "missing" }] };
    }
  } else if (!isPlainObject(input)) {
    return { ok: false, missing: [], issues: [{ field: "brief", code: "invalid_type" }] };
  } else {
    source = input;
  }

  const rawQuestion = source.question;
  let question = "";
  if (rawQuestion === undefined || rawQuestion === null) {
    issues.push({ field: "question", code: "missing" });
    missing.push("question");
  } else if (typeof rawQuestion !== "string") {
    issues.push({ field: "question", code: "invalid_type" });
  } else {
    question = rawQuestion.trim();
    if (!question) {
      issues.push({ field: "question", code: "missing" });
      missing.push("question");
    } else if (question.length > 2000) {
      issues.push({ field: "question", code: "too_long" });
    }
  }

  let topic: { value: string; state: "user_specified" | "system_default" } = {
    value: options.resolvedTopic ?? "generic",
    state: "system_default",
  };
  if (typeof source.topic === "string" && source.topic.trim()) {
    const trimmedTopic = source.topic.trim();
    if (trimmedTopic.length > 40) issues.push({ field: "topic", code: "too_long" });
    else topic = { value: options.resolvedTopic ?? trimmedTopic, state: "user_specified" };
  } else if (source.topic !== undefined && source.topic !== null && typeof source.topic !== "string") {
    issues.push({ field: "topic", code: "invalid_type" });
  }

  const fields = {
    objects: readList(source.objects, "objects", issues),
    temporal_scope: readText(source.temporal_scope, "temporal_scope", MAX_FIELD_TEXT, issues),
    spatial_scope: readText(source.spatial_scope, "spatial_scope", MAX_FIELD_TEXT, issues),
    comparison_dimensions: readList(source.comparison_dimensions, "comparison_dimensions", issues),
    output_form: readText(source.output_form, "output_form", MAX_FIELD_TEXT, issues),
    audience: readText(source.audience, "audience", MAX_FIELD_TEXT, issues),
    expression_goal: readText(source.expression_goal, "expression_goal", MAX_FIELD_TEXT, issues),
    acceptance_criteria: readText(source.acceptance_criteria, "acceptance_criteria", MAX_ACCEPTANCE_TEXT, issues),
  };

  const rawConstraints = source.constraints;
  const constraintInput: Record<string, unknown> = {};
  if (rawConstraints !== undefined && rawConstraints !== null) {
    if (!isPlainObject(rawConstraints)) issues.push({ field: "constraints", code: "invalid_type" });
    else Object.assign(constraintInput, rawConstraints);
  }

  let budgetCeiling: ResearchConstraints["budget_ceiling"] = { value: null, source: "system_default" };
  if (constraintInput.budget_ceiling !== undefined && constraintInput.budget_ceiling !== null) {
    const rawBudget = constraintInput.budget_ceiling;
    if (typeof rawBudget !== "number" || !Number.isFinite(rawBudget)) {
      issues.push({ field: "constraints.budget_ceiling", code: "invalid_type" });
    } else if (!Number.isInteger(rawBudget) || rawBudget < 1) {
      issues.push({ field: "constraints.budget_ceiling", code: "out_of_range" });
    } else if (rawBudget > MAX_USER_BUDGET_CEILING) {
      issues.push({ field: "constraints.budget_ceiling", code: "above_policy" });
    } else {
      budgetCeiling = { value: rawBudget, source: "user" };
    }
  }

  const timeLimit = readConstraintText(constraintInput.time_limit, "constraints.time_limit", 120, issues) as {
    value: string | null;
    source: "user" | "system_default";
  };
  const researchScope = readConstraintText(constraintInput.research_scope, "constraints.research_scope", 200, issues) as {
    value: string | null;
    source: "user" | "system_default";
  };

  let externalProcessing: ResearchConstraints["external_processing"] = { value: "allowed", source: "system_default" };
  if (constraintInput.external_processing !== undefined && constraintInput.external_processing !== null) {
    const rawExternal = constraintInput.external_processing;
    if (typeof rawExternal !== "string" || !(EXTERNAL_PROCESSING_VALUES as readonly string[]).includes(rawExternal)) {
      issues.push({ field: "constraints.external_processing", code: "not_allowed" });
    } else {
      externalProcessing = { value: rawExternal as ExternalProcessing, source: "user" };
    }
  }

  if (issues.length) return { ok: false, missing, issues };

  const constraints: ResearchConstraints = {
    budget_ceiling: budgetCeiling,
    time_limit: timeLimit,
    research_scope: researchScope,
    external_processing: externalProcessing,
  };

  const missingFields = STRUCTURED_BRIEF_FIELD_KEYS.filter((key) => fields[key].state === "not_specified");
  const missingConstraints = (["budget_ceiling", "time_limit", "research_scope", "external_processing"] as const)
    .filter((key) => constraints[key].source === "system_default")
    .map((key) => `constraints.${key}`);

  return {
    ok: true,
    brief: {
      schema: STUDIO_RESEARCH_BRIEF_SCHEMA,
      question: { value: question, state: "user_specified" },
      topic,
      fields,
      constraints,
      missing_fields: [...missingFields],
      missing_constraints: missingConstraints,
    },
  };
}

function readConstraintText(
  raw: unknown,
  field: string,
  maxLength: number,
  issues: BriefNormalizationIssue[]
): { value: string | null; source: "user" | "system_default" } {
  if (raw === undefined || raw === null) return { value: null, source: "system_default" };
  if (typeof raw !== "string") {
    issues.push({ field, code: "invalid_type" });
    return { value: null, source: "system_default" };
  }
  const trimmed = raw.trim();
  if (!trimmed) return { value: null, source: "system_default" };
  if (trimmed.length > maxLength) {
    issues.push({ field, code: "too_long" });
    return { value: null, source: "system_default" };
  }
  return { value: trimmed, source: "user" };
}

/** 客户端/服务端共用的草稿比对键：字段或约束任一变化都会换键，使旧确认失效。 */
export function researchBriefFingerprint(brief: NormalizedResearchBrief | null | undefined): string {
  if (!brief) return "";
  return stableStringify({
    question: brief.question.value,
    topic: brief.topic.value,
    fields: brief.fields,
    constraints: brief.constraints,
  });
}

/** 面向界面的待补充字段提示（只列未填项，不自动填值）。 */
export const STRUCTURED_BRIEF_FIELD_LABELS: Record<StructuredBriefFieldKey, string> = {
  objects: "研究对象",
  temporal_scope: "时间范围",
  spatial_scope: "空间范围",
  comparison_dimensions: "比较维度",
  output_form: "成果形式",
  audience: "目标受众",
  expression_goal: "表达目标",
  acceptance_criteria: "验收预期",
};

export const RESEARCH_CONSTRAINT_LABELS: Record<keyof ResearchConstraints, string> = {
  budget_ceiling: "预算上限",
  time_limit: "时间限制",
  research_scope: "研究范围",
  external_processing: "外部处理限制",
};

/** Studio 表单字段与服务端 Brief 快照的双向映射（含 topic，确保重开后草稿指纹与服务端一致）。 */
export type BriefMetaState = {
  topic: string;
  objects: string;
  temporal_scope: string;
  spatial_scope: string;
  comparison_dimensions: string;
  output_form: string;
  audience: string;
  expression_goal: string;
  acceptance_criteria: string;
  budget_ceiling: string;
  time_limit: string;
  research_scope: string;
  external_processing: "allowed" | "local_only";
};

export const EMPTY_BRIEF_META: BriefMetaState = {
  topic: "", objects: "", temporal_scope: "", spatial_scope: "", comparison_dimensions: "",
  output_form: "", audience: "", expression_goal: "", acceptance_criteria: "",
  budget_ceiling: "", time_limit: "", research_scope: "", external_processing: "allowed",
};

function briefListFromInput(text: string): string[] | undefined {
  const items = text.split(/[,，、;；\n]+/).map((item) => item.trim()).filter(Boolean);
  return items.length ? items : undefined;
}

function briefBudgetFromInput(text: string): number | undefined {
  const trimmed = text.trim();
  if (!trimmed) return undefined;
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : Number.NaN;
}

/** 表单 → 结构化 Brief 原始输入（只搬用户输入；空字段保持缺省，不代填）。 */
export function rawBriefFromForm(question: string, meta: BriefMetaState) {
  return {
    question,
    topic: meta.topic || undefined,
    objects: briefListFromInput(meta.objects),
    temporal_scope: meta.temporal_scope,
    spatial_scope: meta.spatial_scope,
    comparison_dimensions: briefListFromInput(meta.comparison_dimensions),
    output_form: meta.output_form,
    audience: meta.audience,
    expression_goal: meta.expression_goal,
    acceptance_criteria: meta.acceptance_criteria,
    constraints: {
      budget_ceiling: briefBudgetFromInput(meta.budget_ceiling),
      time_limit: meta.time_limit,
      research_scope: meta.research_scope,
      external_processing: meta.external_processing,
    },
  };
}

export function briefMetaFromNormalized(brief: NormalizedResearchBrief): BriefMetaState {
  const list = (value: string | string[] | null): string => {
    if (Array.isArray(value)) return value.join("、");
    return value ?? "";
  };
  const constraints: ResearchConstraints = brief.constraints;
  return {
    topic: brief.topic.value,
    objects: list(brief.fields.objects.value),
    temporal_scope: brief.fields.temporal_scope.value ?? "",
    spatial_scope: brief.fields.spatial_scope.value ?? "",
    comparison_dimensions: list(brief.fields.comparison_dimensions.value),
    output_form: brief.fields.output_form.value ?? "",
    audience: brief.fields.audience.value ?? "",
    expression_goal: brief.fields.expression_goal.value ?? "",
    acceptance_criteria: brief.fields.acceptance_criteria.value ?? "",
    budget_ceiling: constraints.budget_ceiling.value === null ? "" : String(constraints.budget_ceiling.value),
    time_limit: constraints.time_limit.value ?? "",
    research_scope: constraints.research_scope.value ?? "",
    external_processing: constraints.external_processing.value,
  };
}
