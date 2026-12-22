// STC-04 P-01/P-02/P-03（体验合同§7 / B3图册V1.4 §3.6）：个人空间五区域、A—H 个人对象责任与诚实服务状态。
// 本轮只交付页面结构与诚实空态：不新增 Schema/Route/API、不读取私有数据、不伪造兴趣/进度/收藏；
// 真实个人服务与 PersonalDataGrant 在 H-09/H-10/H-14/H-15 未关闭前保持未接入。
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

export interface PersonalServiceState {
  key: string;
  label: string;
  holdId: string;
  note: string;
}

export const PERSONAL_SERVICES: PersonalServiceState[] = [
  {
    key: "interest",
    label: "兴趣脉络服务",
    holdId: "H-14/H-15",
    note: "尚未接入；点击、停留与观看不会被当作兴趣。",
  },
  {
    key: "resume",
    label: "继续体验（Resume）",
    holdId: "H-14",
    note: "尚未接入；恢复须关联精确源对象与修订，目标端重新核验权限与资格。",
  },
  {
    key: "journey",
    label: "个人旅程记录",
    holdId: "H-14",
    note: "尚未接入；不记录隐式行为，不拼凑推断旅程。",
  },
  {
    key: "favorites",
    label: "收藏、专题集与札记",
    holdId: "H-14/H-15",
    note: "已接通真实个人服务（G2）：只记录你的明确动作，不复制作品正文与观看进度；无记录时显示空态。",
  },
  {
    key: "grant",
    label: "PersonalDataGrant 授权与撤回",
    holdId: "H-09/H-10/H-14",
    note: "默认 DENY；授权限定主体、受托方、数据范围、用途、动作与期限，可撤回；撤权后阻止后续读取、推断、外传与缓存复用。",
  },
  {
    key: "export",
    label: "导出、删除与撤回",
    holdId: "H-14",
    note: "已接通真实服务（PER-022/PER-023 · PD-02/PD-08）：本人自选类别导出 ZIP+Manifest、默认 7 天私有可撤销下载与到期清理；删除先撤 Grant 再按依赖清理 Personal 自有数据，LegalHold/备份周期/最小审计分别列示。",
  },
];

export type PersonalRegionStatus = "NOT_CONNECTED";

export interface PersonalRegionState {
  status: PersonalRegionStatus;
  holdId: string;
  note: string;
}

const REGION_NOTES: Record<PersonalRegionKey, { holdId: string; note: string }> = {
  overview: {
    holdId: "H-14/H-15",
    note: "探索概览只汇总真实接入的个人数据：收藏、专题集与札记来自你自己的明确动作；个人数据导出与删除（PER-022/PER-023）已接通真实服务；兴趣脉络、继续体验与我的旅程仍未接入，这里不展示任何伪造的兴趣、进度或收藏。",
  },
  interest: {
    holdId: "H-14/H-15",
    note: "兴趣脉络尚未接入。兴趣必须由你确认才会记录；点击、停留与观看不会被当作兴趣。",
  },
  continue: {
    holdId: "H-14",
    note: "继续体验尚未接入。恢复将关联精确源对象与修订，并在目标端重新核验对象、主体、权限、权利与资格。",
  },
  journey: {
    holdId: "H-14",
    note: "我的旅程尚未接入。这里不会用推断行为拼凑旅程记录。",
  },
  control: {
    holdId: "H-09/H-10/H-14",
    note: "个人资料与控制：已接入账户身份展示、账号级偏好、PersonalDataGrant 默认 DENY 与撤权、个人数据导出与删除（PER-022/PER-023，范围预览/二次确认/回执）。兴趣、继续体验、旅程与账户注销仍未接入。",
  },
};

// 纯派生：当前无任何个人领域服务接入（H-09/H-10/H-14/H-15 未关闭），所有区域诚实呈现未接入空态。
export function derivePersonalRegionState(region: PersonalRegionKey): PersonalRegionState {
  const entry = REGION_NOTES[region];
  return { status: "NOT_CONNECTED", holdId: entry.holdId, note: entry.note };
}
