// STC-04 W-05（B3图册V1.4 §3.6 / 体验合同§7.3—§7.4）：个人行为服务契约模块。
// 定义收藏/札记/Resume 等个人行为接入真实服务时必须满足的语义约束：
// 只记录用户明确动作、引用精确源对象@修订、PersonalDataGrant 默认 DENY、WATCH 个人关系端点按 STC-05 接线。
// 本轮不新增个人 API/表/权限；derive 在任一依赖服务未接入时诚实返回 NOT_CONNECTED，不冒充接线。
export const PERSONAL_BEHAVIOR_KINDS = ["favorite", "note", "resume", "journey", "interest-confirm"] as const;
export type PersonalBehaviorKind = (typeof PERSONAL_BEHAVIOR_KINDS)[number];

export interface PersonalBehaviorContract {
  kind: PersonalBehaviorKind;
  label: string;
  explicitUserActionRequired: true;
  typedRefAndExactRevision: boolean;
  grantSemantics: "PERSONAL_DATA_GRANT_DEFAULT_DENY";
  watchEndpoint: "NOT_CONNECTED" | "CONNECTED";
}

export const PERSONAL_BEHAVIOR_CONTRACTS: PersonalBehaviorContract[] = [
  {
    kind: "favorite",
    label: "收藏",
    explicitUserActionRequired: true,
    typedRefAndExactRevision: true,
    grantSemantics: "PERSONAL_DATA_GRANT_DEFAULT_DENY",
    watchEndpoint: "NOT_CONNECTED",
  },
  {
    kind: "note",
    label: "札记",
    explicitUserActionRequired: true,
    typedRefAndExactRevision: true,
    grantSemantics: "PERSONAL_DATA_GRANT_DEFAULT_DENY",
    watchEndpoint: "NOT_CONNECTED",
  },
  {
    kind: "resume",
    label: "继续体验（Resume）",
    explicitUserActionRequired: true,
    typedRefAndExactRevision: true,
    grantSemantics: "PERSONAL_DATA_GRANT_DEFAULT_DENY",
    watchEndpoint: "NOT_CONNECTED",
  },
  {
    kind: "journey",
    label: "旅程记录",
    explicitUserActionRequired: true,
    typedRefAndExactRevision: true,
    grantSemantics: "PERSONAL_DATA_GRANT_DEFAULT_DENY",
    watchEndpoint: "NOT_CONNECTED",
  },
  {
    kind: "interest-confirm",
    label: "兴趣确认",
    explicitUserActionRequired: true,
    typedRefAndExactRevision: false,
    grantSemantics: "PERSONAL_DATA_GRANT_DEFAULT_DENY",
    watchEndpoint: "NOT_CONNECTED",
  },
];

export interface PersonalBehaviorWiringInput {
  personalServiceConnected: boolean;
  grantServiceConnected: boolean;
  watchEndpointConnected: boolean;
}

export type PersonalBehaviorWiring =
  | { connected: false; watchEndpoint: "NOT_CONNECTED"; missing: string[] }
  | { connected: true; watchEndpoint: "CONNECTED"; missing: [] };

// 纯派生接线状态：个人行为服务、PersonalDataGrant 服务与 WATCH 个人关系端点全部真实接入才算接通。
export function derivePersonalBehaviorWiring(input: PersonalBehaviorWiringInput): PersonalBehaviorWiring {
  const missing: string[] = [];
  if (!input.personalServiceConnected) missing.push("personalService(H-14/H-15)");
  if (!input.grantServiceConnected) missing.push("personalDataGrant(H-09/H-10)");
  if (!input.watchEndpointConnected) missing.push("watchEndpoint(STC-05)");
  if (missing.length === 0) return { connected: true, watchEndpoint: "CONNECTED", missing: [] };
  return { connected: false, watchEndpoint: "NOT_CONNECTED", missing };
}

// ---------- P-03 兴趣脉络 / 继续体验 / 我的旅程 领域常量（B3 V1.72 §11.7.11） ----------
export const PERSONAL_INTEREST_TOPIC_STATUSES = ["ACTIVE", "SUPPRESSED", "ARCHIVED"] as const;
export const PERSONAL_CANDIDATE_SOURCES = ["QUALIFIED_EVIDENCE", "AGENT_SUGGESTION"] as const;
export const PERSONAL_CANDIDATE_STATUSES = [
  "PENDING", "ACCEPTED", "REJECTED", "HIDDEN", "WITHDRAWN", "EXPIRED",
] as const;
export const PERSONAL_CANDIDATE_DECISIONS = ["ACCEPT", "REJECT", "HIDE", "WITHDRAW"] as const;
export const PERSONAL_RESUME_SOURCE_SURFACES = ["EXP", "WATCH", "STUDIO", "JOURNEY"] as const;
export const PERSONAL_RESUME_READY_SURFACES = ["JOURNEY", "WATCH"] as const;
export const PERSONAL_RESUME_STATUSES = ["ACTIVE", "PAUSED", "COMPLETED", "SOURCE_INVALID"] as const;
export const PERSONAL_JOURNEY_STATUSES = ["DRAFT", "IN_PROGRESS", "PAUSED", "ARCHIVED"] as const;
export const PERSONAL_JOURNEY_EDGE_TYPES = ["FOLLOWS", "RELATED_TO"] as const;
export const PERSONAL_JOURNEY_COMMANDS = [
  "ADD_NODE", "MOVE_NODE", "REMOVE_NODE", "ADD_EDGE", "REMOVE_EDGE",
  "CREATE_BRANCH", "SWITCH_BRANCH", "SET_STAGE",
  "PAUSE", "RESUME", "ARCHIVE", "REOPEN",
  "ACCEPT_CANDIDATE", "REJECT_CANDIDATE",
] as const;
export type PersonalCandidateDecision = (typeof PERSONAL_CANDIDATE_DECISIONS)[number];
export type PersonalResumeSourceSurface = (typeof PERSONAL_RESUME_SOURCE_SURFACES)[number];
export type PersonalJourneyCommand = (typeof PERSONAL_JOURNEY_COMMANDS)[number];

// 兴趣来源必须可区分：主动表达/整理、合格行为证据与 Agent 候选不可混同。
export interface PersonalInterestSourceDescriptor {
  key: "EXPRESSION" | "ORGANIZE" | "EVIDENCE" | "CANDIDATE";
  label: string;
  note: string;
  formalWithoutUserConfirmation: boolean;
}

export const PERSONAL_INTEREST_SOURCE_DESCRIPTORS: PersonalInterestSourceDescriptor[] = [
  {
    key: "EXPRESSION",
    label: "主动表达",
    note: "你明确写下的关注，直接形成正式兴趣主题（POST /api/personal/interests）。",
    formalWithoutUserConfirmation: false,
  },
  {
    key: "ORGANIZE",
    label: "主动整理",
    note: "你主动收藏、归类或写下札记时留下的明确动作；不根据次数自动升级为兴趣。",
    formalWithoutUserConfirmation: false,
  },
  {
    key: "EVIDENCE",
    label: "合格行为证据",
    note: "只有在满足证据标准、可核验 TypedRef 时才作为依据；点击、曝光、停留与观看不单独立项。",
    formalWithoutUserConfirmation: false,
  },
  {
    key: "CANDIDATE",
    label: "Agent 候选",
    note: "标为「推测 · 待确认」；只有经你确认（ACCEPT）才在同一事务成为正式兴趣。",
    formalWithoutUserConfirmation: false,
  },
];

// G2 消费链未通过前关闭 Agent 候选生成（§11.7.11.5）；候选只陈列、由用户决定，绝不自动生成或自动转正。
export const AGENT_CANDIDATE_GENERATION_CLOSED_REASON = "AGENT_CANDIDATE_GENERATION_CLOSED_UNTIL_G2_CONSUMPTION_CHAIN";

export function isAgentCandidateGenerationOpen(grantConsumptionChainVerified: boolean): boolean {
  return grantConsumptionChainVerified === true;
}

export function describeResumeSourceSurface(surface: string): { ready: boolean; label: string; note: string } {
  switch (surface) {
    case "JOURNEY":
      return {
        ready: true,
        label: "个人旅程",
        note: "个人旅程来源已启用：恢复前重查主体与精确 Revision。",
      };
    case "EXP":
      return { ready: false, label: "探索 EXP", note: "探索正式 Session/Checkpoint 服务未通过；来源暂不可恢复。" };
    case "WATCH":
      return {
        ready: true,
        label: "观看 WATCH",
        note: "观看来源已启用：恢复前经 WATCH 正式 Checkpoint 服务重核本人、精确作品修订、设备作用域与当前发布资格；不直连 watch_sessions。",
      };
    case "STUDIO":
      return { ready: false, label: "创作 Studio", note: "M5 Checkpoint/TaskReceipt 尚不可授权解析；来源暂不可恢复。" };
    default:
      return { ready: false, label: surface, note: "未登记来源适配器；来源暂不可恢复。" };
  }
}
