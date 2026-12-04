// A-01—A-04（B3图册V1.4 §3.5 / 体验合同§6）：Admin 八工作区、四类主队列、六条治理路径与决策身份。
// 只定义导航/呈现结构；不新增治理真源、表、Route、RLS 或权限。
export interface AdminWorkspace {
  key: string;
  label: string;
  legacy: string[];
  kind: "live" | "partial" | "hold";
  holdId?: string;
}

export const ADMIN_WORKSPACES: AdminWorkspace[] = [
  { key: "overview", label: "治理总览", legacy: ["运行概览"], kind: "live" },
  { key: "tasks", label: "待治理工作", legacy: ["资格审核"], kind: "partial" },
  { key: "works", label: "作品治理", legacy: ["作品审核", "发布管理"], kind: "live" },
  { key: "knowledge", label: "知识资产治理", legacy: ["知识资产"], kind: "live" },
  { key: "users", label: "用户与权限治理", legacy: ["用户管理", "权限与撤权"], kind: "partial" },
  { key: "quality", label: "质控与治理规则", legacy: [], kind: "hold", holdId: "H-13" },
  { key: "records", label: "治理记录", legacy: [], kind: "hold", holdId: "H-13" },
  { key: "platform", label: "平台运行", legacy: ["数据统计", "系统设置"], kind: "live" },
];

export const LEGACY_ADMIN_ENTRIES = [
  "运行概览",
  "资格审核",
  "作品审核",
  "发布管理",
  "知识资产",
  "权限与撤权",
  "用户管理",
  "数据统计",
  "系统设置",
] as const;

export interface GovernanceQueue {
  key: string;
  label: string;
  live: boolean;
  holdId?: string;
  note: string;
}

export const GOVERNANCE_QUEUES: GovernanceQueue[] = [
  {
    key: "agent",
    label: "Agent自动处理队列",
    live: false,
    holdId: "H-13",
    note: "Agent 自动治理任务服务尚未接入（H-13/HOLD）；未创建任何治理真源。",
  },
  {
    key: "owner",
    label: "Owner待决策队列",
    live: false,
    holdId: "H-13",
    note: "Owner 决策队列服务尚未接入（H-13/HOLD）；Owner 终签不以其它身份代替。",
  },
  {
    key: "independent",
    label: "独立审核/专业Gate等待队列",
    live: true,
    note: "独立审核者签核队列已接入；专业 Gate 独立签发闭环仍未接入（H-01/HOLD），不代签。",
  },
  {
    key: "risk",
    label: "异常与风险处理队列",
    live: false,
    holdId: "H-13",
    note: "异常与风险治理队列服务尚未接入（H-13/HOLD）；异常状态不得伪装为完成。",
  },
];

export type PathStatus = "live" | "partial" | "hold";

export interface GovernancePath {
  no: number;
  title: string;
  status: PathStatus;
  note: string;
}

export const GOVERNANCE_PATHS: GovernancePath[] = [
  {
    no: 1,
    title: "Studio提交精确WorkRevision → 冻结SubmissionSnapshot → 机器预检 → Reviewer/Owner责任确认 → Operator发布 → 精确PublishedPointer进入WATCH",
    status: "partial",
    note: "Studio提交、独立Reviewer签核与Operator发布已接通；Owner责任确认与WATCH消费指针由后续批次验收。",
  },
  {
    no: 2,
    title: "Reviewer要求修改/拒绝 → 记录精确修订和理由 → Studio创建新WorkRevision → 新快照/质检/复审",
    status: "live",
    note: "「待修改/已拒绝」裁决与Studio重新提交已接通。",
  },
  {
    no: 3,
    title: "Asset/AssetRevision治理 → 来源/权利/依赖预检 → 资产审核 → 专业Gate独立核资格",
    status: "hold",
    note: "独立专业Gate签发闭环未接入（H-01/HOLD）；此处不做资产代签。",
  },
  {
    no: 4,
    title: "资产/来源/权利/资格变化 → 依赖影响分析 → 受影响作品复核 → 修订/复审/限制/撤回",
    status: "hold",
    note: "依赖影响分析与受影响作品复核服务未接入（H-13）。",
  },
  {
    no: 5,
    title: "用户/项目权限请求 → 核验主体/账户/项目/动作/用途/期限 → Owner授权或拒绝 → 更新Membership/Grant/Session和审计 → 到期/撤销失效",
    status: "hold",
    note: "Membership/Grant/Invite领域服务未接入（H-14）；现有账号启停是既有Operator路径，不等价授权服务。",
  },
  {
    no: 6,
    title: "从对象/任务/审计进入 → 检索精确版本和事件 → 展示执行主体、授权依据、决定、前后状态及后续任务",
    status: "hold",
    note: "统一审计索引未接入（H-13）；分域审计保留在原业务真源。",
  },
];

export interface DecisionIdentity {
  role: string;
  note: string;
}

export const DECISION_IDENTITIES: DecisionIdentity[] = [
  { role: "Creator", note: "创作并提交精确WorkRevision；不能自审自签。" },
  { role: "Reviewer", note: "独立审核者签核「知识引用+媒体权利」；与运营分权，不能互相代签。" },
  { role: "Operator", note: "前置满足后执行发布/下架；不能代签资格。" },
  { role: "Owner", note: "终签独立记录；当前独立终签服务未接入（HOLD），不等于Reviewer/Gate通过。" },
  { role: "专业Gate", note: "G0—G5独立资格签发；当前独立签发闭环未接入（H-01/HOLD）。" },
  { role: "Agent", note: "只提供建议与预检，不签发任何决策。" },
];

export const PATH_STATUS_LABELS: Record<PathStatus, string> = {
  live: "已接通",
  partial: "部分接通",
  hold: "未接入HOLD",
};
