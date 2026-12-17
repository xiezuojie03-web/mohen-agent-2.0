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
