// apps/web/lib/admin-re-review-specs.ts — 五类复审变化的固定对照（纯数据，无依赖）
//
// 依据：`specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` §6.7
//      （五类复审变化 → 进入队列 → 允许决定 → 不得）与 §6.7.1
//      （复核工作面到四类主队列的归属）；`MHKA-03:55`「按依赖精准失效」。
// 边界：本模块只有对照表与判定规则，不读库、不判定资格、不产生决定。

export type ReReviewQueue = "agent" | "owner" | "independent" | "risk";

export type ReReviewType =
  | "content_changed"
  | "dependency_changed"
  | "rights_or_scope_changed"
  | "purpose_or_consumer_changed"
  | "policy_version_changed"
  /** 已确认失效，但现有记录无法判定是哪一类（不假装已判定）。 */
  | "undetermined";

export interface ReReviewSpec {
  type: ReReviewType;
  label: string;
  /** §6.7「进入队列」列的复核工作面名称。 */
  workface: string;
  /** §6.7.1：该工作面按下述归属进入四类主队列之一，不新增第五个队列。 */
  queue: ReReviewQueue;
  /** §6.7「允许决定」列原文。 */
  allowed: string[];
  /** §6.7「不得」列原文。 */
  forbidden: string;
}

export const RE_REVIEW_SPECS: ReReviewSpec[] = [
  {
    type: "content_changed",
    label: "内容变化",
    workface: "作品复核",
    queue: "independent",
    allowed: ["要求补证", "驳回修订", "限制公开范围", "观察"],
    forbidden: "由系统自动判合格",
  },
  {
    type: "dependency_changed",
    label: "依赖变化",
    workface: "资产影响复核",
    queue: "independent",
    allowed: ["只限制受影响用途", "整体复核"],
    forbidden: "宣称已完成全量影响闭包",
  },
  {
    type: "rights_or_scope_changed",
    label: "权利或作用域变化",
    workface: "异常与风险处理",
    queue: "risk",
    allowed: ["补许可", "限制公开", "停止公开"],
    forbidden: "默认允许复用",
  },
  {
    type: "purpose_or_consumer_changed",
    label: "用途或消费方变化",
    workface: "用途分级",
    queue: "owner",
    allowed: ["授予研究用途", "拒绝公开传播"],
    forbidden: "扩大原授权范围",
  },
  {
    type: "policy_version_changed",
    label: "政策版本变化",
    workface: "质控重跑",
    queue: "agent",
    allowed: ["按新规则重检", "维持旧结论并登记理由"],
    forbidden: "静默沿用旧结论",
  },
  {
    type: "undetermined",
    label: "类别未判定",
    workface: "异常与风险处理",
    queue: "risk",
    allowed: ["补许可", "限制公开", "停止公开"],
    forbidden: "默认允许复用；未查明类别即按某一类处理",
  },
];

const SPEC_BY_TYPE = new Map<ReReviewType, ReReviewSpec>(RE_REVIEW_SPECS.map((s) => [s.type, s]));

export function reReviewSpec(type: ReReviewType): ReReviewSpec {
  const spec = SPEC_BY_TYPE.get(type);
  if (!spec) throw new Error(`unknown re-review type: ${type}`);
  return spec;
}

/**
 * 由「是否当前有效」与「内容指纹是否移动」判定复审类别。
 * - 仍有效 → 无复审任务；
 * - 内容指纹已移动 → 内容变化（可证）；
 * - 已失效但内容未移动 → 依赖/权利作用域/用途/政策之一，现有记录无法区分，标 `undetermined`；
 * - 历史行没有内容指纹（`null`）→ 无从判定，不作为复审任务，也不冒充任何一类。
 */
export function classifyReReview(contentMoved: boolean | null, current: boolean): ReReviewType | null {
  if (current) return null;
  if (contentMoved === true) return "content_changed";
  if (contentMoved === false) return "undetermined";
  return null;
}

/** 已声明但尚未触发的复审条件（长期资格 `re_review_on` 只接受这五个取值）。 */
export const DECLARABLE_RE_REVIEW_TYPES: ReReviewType[] = [
  "content_changed",
  "dependency_changed",
  "rights_or_scope_changed",
  "purpose_or_consumer_changed",
  "policy_version_changed",
];
