// STC-04 P-01/P-02/P-03（体验合同§7 / B3 V1.72 §3.6/§11.7.11）：个人空间五区域、A—H 个人对象责任与诚实服务状态。
// P-03 个人体验合同（§11.7.11）已接入真实 Personal API 与 Repository；P-03 六表已应用生产并纳入导出/删除
// （迁移 20261222140000 / 20261222170000）。继续体验 Resume 已启用个人旅程 JOURNEY 与观看 WATCH 来源
// （WATCH 恢复前经 WATCH 正式 Checkpoint 服务重核，不直连观看表）；探索 EXP、创作 Studio 来源适配器与
// Agent 候选生成仍为 HOLD/未启用。
// 五区结构、领域常量与 DTO 投影保持纯函数（不混 React/网络/DB），供 Live 面板与测试共用。
export const PERSONAL_REGION_KEYS = ["overview", "interest", "continue", "journey", "control"] as const;
export type PersonalRegionKey = (typeof PERSONAL_REGION_KEYS)[number];

export interface PersonalRegion {
  key: PersonalRegionKey;
  label: string;
  description: string;
}

export const PERSONAL_REGIONS: PersonalRegion[] = [
  {
    key: "overview",
    label: "探索概览",
    description: "个人兴趣脉络、继续体验与旅程的总览入口，只汇总真实接入的服务状态。",
  },
  {
    key: "interest",
    label: "兴趣脉络",
    description: "只有你确认的兴趣才会在这里形成脉络；点击与停留不等于兴趣。",
  },
  {
    key: "continue",
    label: "继续体验",
    description: "从精确源对象与修订恢复体验；目标端重新核验对象、主体、权限、权利与资格。",
  },
  {
    key: "journey",
    label: "我的旅程",
    description: "你的探索、创作与观看旅程记录；只记录真实发生的行为。",
  },
  {
    key: "control",
    label: "个人资料与控制",
    description: "账户身份展示、个人数据授权与撤回控制。",
  },
];

// §7.2 A—H 是逻辑责任分组，不等于八张表；Personal Space 只保存个人记录、源业务 typed refs
// 和必要恢复摘要，不复制 EXP 正式会话/证据/路径、Studio 项目资产、作品正文、WATCH 资格/权利、
// Admin 治理记录或 D/L/G 真源。
export type PersonalDomainCode = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H";

export interface PersonalDomain {
  code: PersonalDomainCode;
  name: string;
  note: string;
}

export const PERSONAL_DOMAINS: PersonalDomain[] = [
  { code: "A", name: "身份与控制", note: "Principal 与 Account 分离；等级、Membership、Grant 与账户状态分别表达。" },
  { code: "B", name: "兴趣脉络", note: "兴趣必须由用户确认；Agent 候选不等于正式兴趣。" },
  { code: "C", name: "体验与收藏", note: "只记录个人关系与引用，不复制 EXP 正式会话或作品正文。" },
  { code: "D", name: "恢复与Resume", note: "关联源对象/修订、Checkpoint 与返回锚点；失效对象不得自动复活。" },
  { code: "E", name: "个人旅程", note: "个人旅程只记录真实发生的行为。" },
  { code: "F", name: "成长与里程碑", note: "成长与里程碑按真实达成记录。" },
  { code: "G", name: "收藏、专题集与札记", note: "只记录用户明确动作；不建立第二套个人数据系统。" },
  { code: "H", name: "Agent建议、个人数据授权与撤回", note: "Agent 只提供建议；PersonalDataGrant 默认 DENY，授权限定主体、受托方、数据范围、用途、动作与期限，可撤回。" },
];

export type PersonalServiceStatus = "CONNECTED" | "PARTIAL" | "HOLD";

export interface PersonalServiceState {
  key: string;
  label: string;
  holdId: string;
  note: string;
  status: PersonalServiceStatus;
}

export const PERSONAL_SERVICES: PersonalServiceState[] = [
  {
    key: "interest",
    label: "兴趣脉络服务",
    status: "CONNECTED",
    holdId: "P-03·Agent候选生成关闭（G2 链路未通过）",
    note: "已接通真实服务（P-03）：你主动写下的表达形成正式兴趣主题；候选标为「推测·待确认」，只有经你确认（ACCEPT）才在同一事务成为正式兴趣；点击、停留与观看不会被当作兴趣。",
  },
  {
    key: "resume",
    label: "继续体验（Resume）",
    status: "PARTIAL",
    holdId: "P-03·EXP/STUDIO 来源适配器未启用",
    note: "已接入真实 Resume 索引与恢复核验（P-03）：只保存源 TypedRef、精确 Revision、Checkpoint 引用与合法站内返回锚点；个人旅程 JOURNEY 与观看 WATCH 来源已启用（观看恢复前经 WATCH 正式 Checkpoint 服务重核本人、作品修订、设备作用域与发布资格，不直连观看表），探索 EXP、创作 Studio 显示「来源暂不可恢复」；恢复前逐次重核主体与精确 Revision。",
  },
  {
    key: "journey",
    label: "个人旅程记录",
    status: "CONNECTED",
    holdId: "P-03",
    note: "已接通真实服务（P-03）：用户主导创建、编辑、分支、阶段、暂停/恢复/归档；候选节点与确认节点分离，候选节点不自动成为正式节点；不记录隐式行为。",
  },
  {
    key: "favorites",
    label: "收藏、专题集与札记",
    status: "CONNECTED",
    holdId: "H-14/H-15",
    note: "已接通真实个人服务（G2）：只记录你的明确动作，不复制作品正文与观看进度；无记录时显示空态。",
  },
  {
    key: "grant",
    label: "PersonalDataGrant 授权与撤回",
    status: "PARTIAL",
    holdId: "H-09/H-10/H-14",
    note: "默认 DENY；授权限定主体、受托方、数据范围、用途、动作与期限，可撤回；撤权后阻止后续读取、推断、外传与缓存复用；激活端点保持 HOLD（XWK-014 有效授权未证前 503 不算成功）。",
  },
  {
    key: "export",
    label: "导出、删除与撤回",
    status: "CONNECTED",
    holdId: "H-14",
    note: "已接通真实服务（PER-022/PER-023 · PD-02/PD-08）：本人自选类别导出 ZIP+Manifest、默认 7 天私有可撤销下载与到期清理；删除先撤 Grant 再按依赖清理 Personal 自有数据，LegalHold/备份周期/最小审计分别列示；P-03 六个个人体验表已纳入导出与删除（迁移 20261222170000）。",
  },
];

export type PersonalRegionStatus = "CONNECTED" | "PARTIAL" | "NOT_CONNECTED";

export interface PersonalRegionState {
  status: PersonalRegionStatus;
  holdId: string;
  note: string;
}

const REGION_NOTES: Record<PersonalRegionKey, PersonalRegionState> = {
  overview: {
    status: "PARTIAL",
    holdId: "P-03·EXP/STUDIO 来源适配器未启用",
    note: "探索概览只汇总真实接入的个人数据：收藏、专题集与札记来自你的明确动作；兴趣脉络、继续体验与我的旅程自 P-03 起接入真实个人服务（继续体验已启用个人旅程与观看 WATCH 来源，探索/创作来源暂不可恢复）；账号级偏好与导出/删除已接通，P-03 六表已纳入导出/删除；不展示任何伪造的兴趣、进度或收藏。",
  },
  interest: {
    status: "CONNECTED",
    holdId: "P-03·Agent候选生成关闭（G2 链路未通过）",
    note: "兴趣脉络已接入真实服务（P-03）。兴趣必须由你确认：只有你明确表达或确认才会记录；点击、停留与观看不会被当作兴趣；候选须标注依据，只有你确认后才成为正式兴趣。",
  },
  continue: {
    status: "PARTIAL",
    holdId: "P-03·EXP/STUDIO 来源适配器未启用",
    note: "继续体验已接入真实 Resume 索引与恢复核验（P-03）：恢复关联精确源对象与修订，并在目标端重新核验对象、主体、权限、权利与资格；已启用个人旅程 JOURNEY 与观看 WATCH 来源（观看来源恢复前经 WATCH 正式 Checkpoint 服务重核），探索 EXP、创作 Studio 来源暂不可恢复。",
  },
  journey: {
    status: "CONNECTED",
    holdId: "P-03",
    note: "我的旅程已接入真实服务（P-03）：由你主导创建与整理，候选节点不自动成为正式节点；不会用推断行为拼凑旅程记录。",
  },
  control: {
    status: "PARTIAL",
    holdId: "H-09/H-10/H-14",
    note: "个人资料与控制：已接入账户身份展示、账号级偏好（MOH-005）、PersonalDataGrant 默认 DENY 与撤权、个人数据导出与删除（PER-022/PER-023，含 P-03 六表）；个人数据授权激活保持 HOLD，账户注销仍未接入。",
  },
};

// 纯派生：按当前真实接入状态返回区域描述（不再把所有区域一律标为未接入）。
export function derivePersonalRegionState(region: PersonalRegionKey): PersonalRegionState {
  return { ...REGION_NOTES[region] };
}

// ---------- P-03 Live DTO 投影（与 personal-experience-repository 响应字段一致） ----------
export interface PersonalInterestExpressionView {
  text: string;
  expression_kind: string;
  added_at?: string;
}

export interface PersonalInterestTopicView {
  id: string;
  title: string;
  description: string | null;
  topicStatus: string;
  expressions: PersonalInterestExpressionView[];
  evidenceRefs: unknown[];
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface PersonalInterestRelationView {
  id: string;
  fromTopicId: string;
  toTopicId: string;
  relationType: string;
  relationNote: string | null;
  evidenceRefs: unknown[];
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface PersonalInterestCandidateView {
  id: string;
  proposedTitle: string;
  explanation: string;
  evidenceRefs: unknown[];
  candidateSource: string;
  candidateStatus: string;
  createdByActorRef: string;
  acceptedTopicId: string | null;
  candidateVersion: number;
  createdAt: string;
  updatedAt: string;
  decidedAt: string | null;
}

export interface PersonalResumeItemView {
  id: string;
  sourceSurface: string;
  sourceType: string;
  sourceId: string;
  sourceRevision: string;
  checkpointRef: Record<string, unknown>;
  focusRef: Record<string, unknown> | null;
  recoverySummary: string;
  nextStep: string | null;
  returnAnchor: Record<string, unknown>;
  resumeStatus: string;
  lastRecoveredAt: string | null;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface PersonalJourneyNodeView {
  node_id: string;
  title: string;
  summary?: string | null;
  stage?: string | null;
  branch_id?: string | null;
  parent_node_id?: string | null;
  checkpoint_ref?: unknown;
  confirmed?: boolean;
}

export interface PersonalJourneyStateView {
  confirmed_nodes: PersonalJourneyNodeView[];
  candidate_nodes: PersonalJourneyNodeView[];
  edges: Array<Record<string, unknown>>;
  branches: Array<Record<string, unknown>>;
  stages: Array<Record<string, unknown>>;
  unresolved_questions: string[];
  current_branch_id: string | null;
}

export interface PersonalJourneyView {
  id: string;
  title: string;
  goal: string | null;
  description: string | null;
  journeyStatus: string;
  journeyState: PersonalJourneyStateView;
  rowVersion: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}
