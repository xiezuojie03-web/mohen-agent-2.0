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
  // 请求／核验／Owner 决定／撤权／到期处置／邀请六个动作已接通函数与界面，本机隔离库已验证；
  // 生产迁移未应用（须单独授权），因此本环境如实按 partial 呈现。
  { key: "users", label: "用户与权限治理", legacy: ["用户管理", "权限与撤权"], kind: "partial" },
  // 规则／机审范围／升级规则可读、可由 Owner 签发；机器检查记录只读（界面无写权限）。
  { key: "quality", label: "质控与治理规则", legacy: [], kind: "partial", holdId: "H-13" },
  // 六门签发直读 + 跨域统一审计索引 + 质检报告聚合 + 迁移账本索引均已接通；账本不可读时如实报读不到。
  { key: "records", label: "治理记录", legacy: [], kind: "partial", holdId: "H-13" },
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

export type QueueState = "live" | "partial" | "not_connected";

export interface GovernanceQueue {
  key: string;
  label: string;
  /** 旧字段：是否存在已接通的 Live 读取路径。 */
  live: boolean;
  /** B3 §11.6.2：四队列的真实状态，与 live 分开表达（部分接通不等于接通）。 */
  state: QueueState;
  /** B3 §11.6.2「真实数据来源」：可追溯的原始表；不复制决定真源。 */
  sourceTables: string[];
  /** 任务进入该队列的业务条件。 */
  entryCondition: string;
  /** 该队列允许的动作边界。 */
  actionBoundary: string;
  holdId?: string;
  note: string;
}

export const QUEUE_STATE_LABELS: Record<QueueState, string> = {
  live: "已接通",
  partial: "部分接通",
  not_connected: "未接入HOLD",
};

export const GOVERNANCE_QUEUES: GovernanceQueue[] = [
  {
    key: "agent",
    label: "Agent自动处理队列",
    live: false,
    // 读投影与派发／回执已接通，真正执行仍在 Agent 运行服务 → 部分接通，H-13 仍挂着。
    state: "partial",
    sourceTables: [
      "control.production_runs",
      "public.research_tasks",
      "studio.delegations",
      "studio.execution_controls",
      "studio.execution_control_events",
    ],
    entryCondition: "存在可由既有确定性自动流程继续处理的活动任务。",
    actionBoundary: "Agent 只执行已授权白名单；阻塞、超时、失败必须转风险或等待 Owner，不能自动作产品决定。",
    holdId: "H-13",
    note: "责任投影已接通：运行中的生产运行与有效期内的 Agent 委托。派发与回执已接通，只追加到治理动作账本、不改源对象状态；转派仍属 H-13／HOLD，管理台不代签、不代转派。未创建任何治理真源。",
  },
  {
    key: "owner",
    label: "Owner待决策队列",
    live: false,
    // 读投影与动作记录已接通，确认／拒绝／退回仍在原业务服务 → 部分接通，H-13 仍挂着。
    state: "partial",
    sourceTables: ["control.owner_reviews", "control.work_publication_decisions"],
    entryCondition: "记录中明确要求 Owner 作出产品/治理责任决定。",
    actionBoundary: "Owner 确认/拒绝/退回；不能代替 Reviewer 或 Gate 签发资格。",
    holdId: "H-13",
    note: "责任投影已接通：未决的 Owner 责任确认与 hold 状态的研究任务。Owner 对研究任务的处置已可按动作账本记录并如实标注业务效果是否落地；owner_reviews 的确认/拒绝/退回仍由原业务服务执行，管理台不代签。源表 control.owner_reviews 当前为 0 行，已知为空须如实显示为空，不得填样例。",
  },
  {
    key: "independent",
    label: "独立审核/专业Gate等待队列",
    live: true,
    state: "partial",
    sourceTables: [
      "control.gate_candidates",
      "control.gate_reviewer_bindings",
      "control.gate_audits",
      "control.qualification_current",
    ],
    entryCondition: "需要独立 Reviewer 或专业 Gate 主体签核。",
    actionBoundary: "Reviewer/Gate 按各自权限签发；Operator/Owner/Agent 不得代签。",
    note: "独立审核者签核队列已接入；G0—G5 独立签发在生产已真实运行（109 条独立签发，其中机器评审身份 101 条），可在「治理记录」逐条查看。签发动作仍只由独立签发服务执行，管理界面不代签。",
  },
  {
    key: "risk",
    label: "异常与风险处理队列",
    live: false,
    // 读投影与观察／回执已接通，处置与恢复仍在原业务服务 → 部分接通，H-13 仍挂着。
    state: "partial",
    sourceTables: ["control.invalidation_events"],
    entryCondition: "出现撤销、失效、冲突、未知结果或安全异常，以及被阻断/撤销的生产、资格、权利与发布对象。",
    actionBoundary: "先阻断并展示影响；修复后按原业务服务重验，不得自动恢复资格。",
    holdId: "H-13",
    note: "责任投影已接通：失效事件与失败的生产运行。观察与回执已接通并写入动作账本；真正的处置与恢复必须在原业务服务执行，管理台不代签、不代处置，异常状态不得伪装为完成。",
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
    note: "Asset/AssetRevision 治理与资产审核前端流程未接入（H-01 资产侧）；G0—G5 专业 Gate 本体已在生产真实签发，但目前没有资产级对象进入该链。此处不做代签。",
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
    status: "partial",
    note: "Membership/Grant/Invite 领域函数与界面已接通：请求、核验、Owner 决定、撤权、到期处置、邀请六段均在本机隔离库验证通过（授权动作要求会话身份＋服务端注入的 Owner 邮箱＋角色形态三者一致）。生产库迁移尚未应用（须单独授权），因此本环境按部分接通呈现；账号启停仍是既有 Operator 路径，不等价于授权服务。",
  },
  {
    no: 6,
    title: "从对象/任务/审计进入 → 检索精确版本和事件 → 展示执行主体、授权依据、决定、前后状态及后续任务",
    status: "partial",
    note: "四块已接通：六门签发直读 control.gate_audits（含机器签发与历史无身份行）、跨域统一审计索引（门签发／失效／权限变更／治理动作四域按时间合并）、质检报告聚合（全量按检查项计数）、迁移账本索引。「治理记录」合并的是记录不是责任；迁移账本对当前角色不可读时如实报读不到，不显示成 0 条迁移。",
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
  { role: "Owner", note: "终签独立记录；Owner 身份签发已存在于签发真源（可在「治理记录」按身份查），专用 Owner 终签服务未单独接入，不等于 Reviewer/Gate 通过。" },
  { role: "专业Gate", note: "G0—G5 独立资格签发已在生产真实运行（109 条独立签发，机器评审身份 101 条、Owner 身份 7 条），只由独立签发服务签发，管理界面不代签。" },
  { role: "Agent", note: "只提供建议与预检，不签发任何决策。" },
];

export const PATH_STATUS_LABELS: Record<PathStatus, string> = {
  live: "已接通",
  partial: "部分接通",
  hold: "未接入HOLD",
};

// B3 V1.21 §11.6.13 / 《Admin屏幕级施工图补充》§3.2—§3.8：
// 每个工作区的模块阅读顺序是施工合同的一部分，不得由工程按通用面板自行堆叠。
// 这里只声明「顺序 + 该步在本页的真实状态 + 落点」，不新增治理真源、Route 或权限。
export type ZoneState = "live" | "partial" | "hold" | "not_connected" | "empty";

export interface WorkspaceZoneStep {
  label: string;
  state: ZoneState;
  note: string;
}

export const ZONE_STATE_LABELS: Record<ZoneState, string> = {
  live: "已接通",
  partial: "部分接通",
  hold: "HOLD",
  not_connected: "未接入",
  // 《Admin屏幕级施工图补充》§5：成功读取且真实为空，必须与未接入分开表达。
  empty: "真实为空",
};

export const WORKSPACE_ZONES: Record<string, { title: string; steps: WorkspaceZoneStep[] }> = {
  tasks: {
    title: "阅读顺序（§3.2）：队列筛选 → 任务列表 → 任务详情 → 证据与责任 → 迁移历史 → 允许动作",
    steps: [
      { label: "四类固定队列入口／筛选", state: "live", note: "四类主队列固定入口；切换只改当前队列，不复制任务。" },
      { label: "当前队列真实任务列表", state: "live", note: "来自生产运行、委托、门候选、失效事件的责任投影。" },
      { label: "选中任务详情", state: "partial", note: "卡片内展开；统一 GovernanceTask 与迁移事件账本仍属 H-13。" },
      { label: "对象、证据、责任、等待原因、风险", state: "live", note: "每件标注谁在等／卡在哪／风险／下一步／时间线。" },
      { label: "允许的下一步动作与确认反馈", state: "partial", note: "派发／观察／回执／复审决定只写治理动作账本，不改源对象状态。" },
    ],
  },
  works: {
    title: "阅读顺序（§3.3）：作品身份 → 内容与版本 → 投稿快照 → 引用知识资产 → Finding/质检 → 发布前置 → 责任决定 → 治理时间线",
    steps: [
      { label: "作品身份（Work／Creator／项目／精确 Revision）", state: "live", note: "作品审核队列读取真实投稿与精确修订。" },
      { label: "内容与版本（章节预览、版本比较）", state: "live", note: "Beat 预览与精确双修订正文比较均已接通，逐条整行读 Publication 真源；跨 Work/缺修订失败关闭。" },
      { label: "投稿快照（snapshot ID／冻结时间／内容哈希）", state: "partial", note: "已裁决行直读 snapshot ID／冻结时间／内容哈希／产物修订；当时 Gate 与权利快照全文未展开。" },
      { label: "引用知识资产（精确 AssetRevision／来源／权利）", state: "not_connected", note: "作品→资产引用读取未接入；不显示为「无引用」。" },
      { label: "Finding 与质检", state: "not_connected", note: "Finding 聚合属 H-13，本页不显示虚构评分。" },
      { label: "发布前置条件（逐项）", state: "partial", note: "逐项陈述；Reviewer、专业 Gate、媒体权利与 Operator 发布分列，已裁决行回读逐动作 rights_gaps。" },
      { label: "责任决定（Reviewer／Owner 责任确认／Operator 发布）", state: "partial", note: "Reviewer 决定（含退回修改与持久化理由回读）与 Operator 发布已接通；Owner Release Confirmation 条件性机制无触发政策、未设默认终签。" },
      { label: "治理时间线", state: "partial", note: "只显示真实提交时间与当前状态；跨域审计索引见「治理记录」。" },
    ],
  },
  knowledge: {
    title: "阅读顺序（§3.4）：资产身份 → 内容/原件 → 来源链 → 证据链 → 主张与解释 → 认识状态 → 权利矩阵 → 依赖/回链 → 版本历史 → 影响分析 → 人工审核/存档",
    steps: [
      { label: "资产身份与 AssetRevision", state: "live", note: "私有资产 Inspector 与合格公开投影均直读真源。" },
      { label: "内容与原件", state: "partial", note: "原件登记与字节可得性按真实读取；读不到时标不可读而非空。" },
      { label: "来源链 / 证据链", state: "partial", note: "来源与证据对象可回查；关系词表未实施，不把原型词汇当约束。" },
      { label: "主张与解释 / 认识状态", state: "partial", note: "认识状态按真实 epistemic 呈现；完整 Claim 图未接入。" },
      { label: "权利矩阵（按动作／purpose／范围）", state: "not_connected", note: "权利矩阵服务未接入；未知权利不得显示为允许。" },
      { label: "依赖与回链", state: "partial", note: "UseEvent 片段可见，但不完整影响闭包。" },
      { label: "影响分析", state: "not_connected", note: "ImpactAssessment 未实现；不以空列表表示「没有影响」。" },
      { label: "人工审核／存档决定", state: "not_connected", note: "AssetReviewDecision/Archive 未实现，只显示真实缺口。" },
    ],
  },
  users: {
    title: "阅读顺序（§3.5）：Principal → Account/Session → User Level → Project Membership → Governance Grant → Invite/Access Request",
    steps: [
      { label: "Principal（自然人/系统主体）", state: "partial", note: "身份映射存在；不是 Account，二者不得混用。" },
      { label: "Account 与 Session", state: "live", note: "账户、角色与状态操作为真实能力。" },
      { label: "User Level", state: "partial", note: "等级与能力范围按账户字段读取；不等同项目权限。" },
      { label: "Project Membership", state: "partial", note: "独立成员关系模型已建；生产迁移已应用，界面按 partial 呈现。" },
      { label: "Governance Grant（域／对象／动作／purpose／scope／期限）", state: "partial", note: "授权、到期处置与撤销走 definer 函数并留审计。" },
      { label: "Invite / Access Request", state: "partial", note: "申请、核验、Owner 决定、邀请与事件均已接通；不得以账户启停冒充。" },
    ],
  },
  quality: {
    title: "阅读顺序（§3.6）：检查范围 → CheckRun → QualityReport → Finding → 规则/RuleVersion → 人工处置与复核",
    steps: [
      { label: "检查范围", state: "partial", note: "规则与机审批准范围可读；覆盖率不可算时标不可算。" },
      { label: "CheckRun", state: "partial", note: "记录只授机器执行身份写，运营不能自证通过。" },
      { label: "QualityReport 与 Finding", state: "partial", note: "报告聚合真实条数；机器 Finding 与人工处置分开。" },
      { label: "规则与 RuleVersion", state: "partial", note: "Owner 可签发/退休规则；具体检查项口径待 Owner 签认。" },
      { label: "人工处置与复核", state: "partial", note: "追加处置写治理动作账本；没有持久化回执不显示成功。" },
    ],
  },
  records: {
    title: "阅读顺序（§3.7）：筛选条件 → 跨域事件时间线 → 事件详情 → 原始真源回查",
    steps: [
      { label: "筛选条件", state: "live", note: "按门／来源／消费方／当前有效筛选签发记录。" },
      { label: "跨域事件时间线", state: "partial", note: "四域索引为只读投影；统一 AuditEvent 真源未建。" },
      { label: "事件详情（Actor／授权／对象 Revision／前后状态／原因）", state: "partial", note: "可回查的字段按真实记录给出，缺项标未记录。" },
      { label: "原始真源回查", state: "live", note: "六门签发直读 control.gate_audits；不以索引替代决定。" },
    ],
  },
  platform: {
    title: "阅读顺序（§3.8）：配置就绪 → 服务真实探活 → 任务执行与回执",
    steps: [
      { label: "配置就绪（CONFIGURATION ONLY）", state: "live", note: "只说明配置项在；永不当成服务健康。" },
      { label: "服务真实探活（HEALTH）", state: "partial", note: "仅数据库一次真实往返；其余服务无探活来源。" },
      { label: "任务执行与回执（ProductionRun/Runner/Receipt）", state: "partial", note: "按生产表真实计数；读不到时标 UNREADABLE，不显示 0。" },
    ],
  },
};
