// STC-06 Batch-07 A18 / WP-G1-02：H2 导演七项取舍（D1—D7）的结构化合同与 A/B 同维比较。
// 定义取自 specs/experience-ui/H1_H2_H3_AND_COMPONENTS_CONTRACT.md §2 与 §5（A18-W2b2）。
// 纯函数、无 IO：供服务端候选校验/提示装配与前端同维比较共用，不引入第二真源。
export const DIRECTOR_DECISION_DEFS = [
  { code: "D1", name: "作品承诺与发现选择", field: "promise/audience" },
  { code: "D2", name: "入口与钩子", field: "opening" },
  { code: "D3", name: "展开与揭示顺序", field: "reveal sequence" },
  { code: "D4", name: "情绪与节奏", field: "rhythm" },
  { code: "D5", name: "表现与声画调度", field: "visual/audio intent" },
  { code: "D6", name: "收束", field: "closure" },
  { code: "D7", name: "方案比较与修改", field: "comparison/revision reason" },
] as const;

export type DirectorDecisionCode = "D1" | "D2" | "D3" | "D4" | "D5" | "D6" | "D7";
export const DIRECTOR_DECISION_CODES: readonly DirectorDecisionCode[] = DIRECTOR_DECISION_DEFS.map((d) => d.code);
export const DIRECTOR_DECISION_UNKNOWN = "UNKNOWN";

/** 单方案一项导演取舍。适用时 choice/basis 必填；不适用（N/A）时 choice 必须为空串并给出 basis 说明。 */
export interface DirectorDecision {
  code: DirectorDecisionCode;
  applicable: boolean;
  choice: string;
  /** 依据：必须引用具体 H1 发现/限制或真实材料；未知写 UNKNOWN，不猜补。 */
  basis: string;
  /** 代价；未知/无写 UNKNOWN。 */
  cost: string;
  /** 风险；未知/无写 UNKNOWN。 */
  risk: string;
  /** 适用范围/不适用范围。 */
  scope: string;
}

const nonempty = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;
const codeSet = new Set<string>(DIRECTOR_DECISION_CODES);

/** 严格结构校验并规范化顺序为 D1—D7；任何缺项、重复、空项或非布尔适用性都返回 null。 */
export function normalizeDirectorDecisions(value: unknown): DirectorDecision[] | null {
  if (!Array.isArray(value) || value.length !== DIRECTOR_DECISION_CODES.length) return null;
  const byCode = new Map<string, DirectorDecision>();
  for (const raw of value) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const item = raw as Record<string, unknown>;
    if (typeof item.code !== "string" || !codeSet.has(item.code)) return null;
    if (byCode.has(item.code)) return null;
    if (typeof item.applicable !== "boolean") return null;
    if (!nonempty(item.basis) || !nonempty(item.cost) || !nonempty(item.risk) || !nonempty(item.scope)) return null;
    if (item.applicable) {
      if (!nonempty(item.choice)) return null;
    } else if (typeof item.choice !== "string" || item.choice.trim().length > 0) {
      // 不适用项不得夹带取舍内容；理由只能写在 basis。
      return null;
    }
    byCode.set(item.code, {
      code: item.code as DirectorDecisionCode,
      applicable: item.applicable,
      choice: item.applicable ? String(item.choice).trim() : "",
      basis: String(item.basis).trim(),
      cost: String(item.cost).trim(),
      risk: String(item.risk).trim(),
      scope: String(item.scope).trim(),
    });
  }
  if (byCode.size !== DIRECTOR_DECISION_CODES.length) return null;
  return DIRECTOR_DECISION_CODES.map((code) => byCode.get(code)!);
}

export interface DirectorComparisonRow {
  code: DirectorDecisionCode;
  name: string;
  field: string;
  a: DirectorDecision | null;
  b: DirectorDecision | null;
  applicable_a: boolean | null;
  applicable_b: boolean | null;
  differs: boolean;
  unknown_a: string[];
  unknown_b: string[];
}

const FIELDS = ["choice", "basis", "cost", "risk", "scope"] as const;

function unknownFields(decision: DirectorDecision | null): string[] {
  if (!decision) return [...FIELDS];
  return FIELDS.filter((field) => {
    if (field === "choice" && !decision.applicable) return false;
    const text = decision[field].trim().toUpperCase();
    return text === "" || text === DIRECTOR_DECISION_UNKNOWN;
  });
}

function sameDecision(a: DirectorDecision | null, b: DirectorDecision | null): boolean {
  // 两侧都缺失结构化取舍时同属 UNKNOWN，不标为差异；单侧缺失标为差异。
  if (!a && !b) return true;
  if (!a || !b) return false;
  return a.applicable === b.applicable &&
    a.choice.trim() === b.choice.trim() &&
    a.basis.trim() === b.basis.trim() &&
    a.cost.trim() === b.cost.trim() &&
    a.risk.trim() === b.risk.trim() &&
    a.scope.trim() === b.scope.trim();
}

/**
 * A/B 同维比较：逐 D1—D7 并列两方案的结构化取舍、差异与未知字段。
 * 未提供结构化取舍的方案其列一律为 null（显示为 UNKNOWN，不以自由文本冒充结构）。
 */
export function compareDirectorDecisions(
  a: readonly DirectorDecision[] | undefined | null,
  b: readonly DirectorDecision[] | undefined | null,
): DirectorComparisonRow[] {
  const normA = normalizeDirectorDecisions(a) ?? null;
  const normB = normalizeDirectorDecisions(b) ?? null;
  return DIRECTOR_DECISION_DEFS.map((def) => {
    const rowA = normA?.find((item) => item.code === def.code) ?? null;
    const rowB = normB?.find((item) => item.code === def.code) ?? null;
    return {
      code: def.code,
      name: def.name,
      field: def.field,
      a: rowA,
      b: rowB,
      applicable_a: rowA ? rowA.applicable : null,
      applicable_b: rowB ? rowB.applicable : null,
      differs: !sameDecision(rowA, rowB),
      unknown_a: unknownFields(rowA),
      unknown_b: unknownFields(rowB),
    };
  });
}
