# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百六十三批 ADM-001/002/003 三项施工准入核验报告

> 日期：2026-12-18（UTC+8）｜仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`
> 三项同属Admin治理总览、队列与任务轨迹工作区，共用AdminWorkbench、admin-overview、admin-governance-tasks、GovernanceLedger/RecordsIndex及治理动作API；逐项独立裁决。严格复用前序ADM-026运行诊断与ADM-029四队列源投影，不重复建设。

## 一、任务与基线

- 唯一施工依据：PLAN V5.28 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5。
- 起始main HEAD：`f5f5d2b06f5b271f4dad3af8dda406ad9ba02e78`。
- 能力：ADM-001｜治理总览；ADM-002｜待治理工作队列；ADM-003｜任务治理与迁移轨迹。
- 计数：197/308 → 200/308。
- 专业设计来源：MOHEN_PRODUCT_EXPERIENCE_CONTRACT §6；API_TOOL_CONTRACT §10.5；SECURITY_ACCESS_CONTRACT §12.3；PERSISTENCE_BINDING_CONTRACT §6.5；B3 V1.42 B3-CL-ACC-001 §3.4/§5.2/§7.2/§5.1/附录C.2。
- 当前工程证据：
  - AdminWorkbench Blob `ec6ff6b5bdac92bdab8c5a3023021f30188b2586`
  - /api/admin/overview Blob `962403cee69a6fb076912659c95889106dfd4b13`
  - admin-overview.ts Blob `d0ddf17b2e8a7331a00a34e36adb74e60e47c982`
  - admin-governance-tasks.ts Blob `2aa6f680d31f068c4d495a4101b1e071475d7633`
  - GovernanceLedger.tsx Blob `01b38c31d5b4cf98d6f3edb7a4f1e09674a442e4`
  - GovernanceRecordsIndex.tsx Blob `a7415416c3ff7331e2716b64c7913d19f260fe30`
  - /api/admin/governance/actions Blob `5b743beb997aee8a69d5569e4101ff20ecc176e4`

## 二、ADM-001｜治理总览

- **设计：完整。** 产品体验、API/权限与持久化合同明确总览应展示Owner待决事项、风险、四类队列、近期决定、存量与Agent运行摘要；不将摘要投影当业务真源。
- **FE：部分实现。** AdminWorkbench L772-L1115已有Owner待决、风险、近期签发、作品/知识/账号存量和周视角；Owner队列缺投影时显示NOT_CONNECTED，Agent task-bound Runtime事件明确未接入。
- **BE：部分实现。** /api/admin/overview要求Operator授权并调用getAdminOverview；admin-overview.ts聚合作品、知识资产、签发、账号、风险、队列与周视角，并调用projectGovernanceTasks；Agent task-bound ledger及Owner待决源投影缺失。
- **DATA：部分实现。** 复用public.users、control.gate_audits、gate_candidates、invalidation_events、production_runs、public.research_tasks及作品/知识资产源表；没有独立总览事实表，部分Owner/Agent责任源未接入。
- **E2E：无法验证。** 未取得真实Operator完整核对Owner/Agent/风险/四队列/签发/存量数据的生产E2E。
- **结论：** `PARTIAL_ADMIT_B_OVERVIEW_INTEGRATION_REUSE_ADM026_ADM029; NO_NEW_SOURCE_TABLE`。准入只读总览整合；复用ADM-026运行诊断与ADM-029四队列投影，Owner/Agent来源缺失必须显示NOT_CONNECTED，不造数、不建新总览真源。

## 三、ADM-002｜待治理工作队列

- **设计：完整。** 四类主队列、primary_queue、责任主体、允许动作、队列状态与业务状态分离均有明确合同。
- **FE：部分实现。** AdminWorkbench L1146-L1265固定展示Agent/Owner/Independent/Risk四类主队列、真实计数、对象/修订、责任、等待、风险、下一步、时间线和允许动作；Agent task-bound事件未接入，Owner来源缺失时NOT_CONNECTED。
- **BE：部分实现。** admin-governance-tasks.ts定义四类QueueKey，并从production_runs/有效委托、gate_candidates、owner_reviews/research_tasks HOLD、invalidation_events/FAILED runs投影；/api/admin/overview提供只读投影，/api/admin/governance/actions记录允许的治理动作。统一Agent task-bound生命周期/外部回执未接通。
- **DATA：部分实现。** 队列项引用源表主键/修订，不复制业务真源；队列是派生投影，无独立队列事实表；Agent事件和部分Owner待决对象没有完整持久化队列项。
- **E2E：无法验证。** 未取得四类队列从进入、领取、动作、跨队列接续、源对象变化到终态回执的完整真实E2E。
- **结论：** `PARTIAL_ADMIT_B_FOUR_QUEUE_WORKBENCH_INTEGRATION_REUSE_ADM029; HOLD_AGENT_TASK_BOUND_LEDGER`。准入四类队列工作台的详情与动作整合，复用ADM-029已准入的源投影/动作路由；不新增第五队列、Queue事实表、第二Runner/Registry或Agent任务引擎。

## 四、ADM-003｜任务治理与迁移轨迹

- **设计：完整。** API_TOOL §10.5与PERSISTENCE_BINDING §6.5要求治理决定、源对象状态、Agent执行、外部副作用、失败/重试及审计回执各自有来源和关联，不可合并成虚假单一事件。
- **FE：部分实现。** GovernanceLedger.tsx提供签核记录筛选/分页；GovernanceRecordsIndex.tsx提供跨域Audit/Quality/Migration索引；AdminWorkbench展示任务卡时间和近期决策，但未形成所有治理任务的完整状态迁移时间线。
- **BE：部分实现。** /api/admin/governance/records、/api/admin/governance/audits、/api/admin/governance/actions分别读取跨域索引、Gate签核审计和受控治理动作；各源独立，没有统一任务事件服务串联所有状态变化、失败/重试/外部副作用。
- **DATA：部分实现。** control.gate_audits、invalidation_events、production_runs、governance_actions及各域Access/Quality/Migration事件保留部分轨迹；Agent task-bound event ledger尚未接入。
- **E2E：无法验证。** 未取得同一真实任务从创建、派发、决策、执行、失败/重试、跨队列转交到外部副作用及终态Receipt的完整生产轨迹。
- **结论：** `PARTIAL_ADMIT_B_READ_ONLY_CROSS_DOMAIN_TASK_TIMELINE_FROM_EXISTING_SOURCES; HOLD_NEW_EVENT_LEDGER`。准入既有事件源的只读聚合；缺失的before/after、外部副作用或Receipt明确标UNKNOWN/NOT_CONNECTED，不新增统一事件账本。

## 五、统一限制与下一项

- 三项只准入FE/BE只读整合；不修改源业务对象、不新建总览表、Queue事实表、TaskEvent/AgentEvent账本或第二审计服务。
- ADM-001/002复用ADM-026与ADM-029，不重复施工其底层运行/队列源；ADM-003只读聚合既有事件，不推断因果关系或缺失回执。
- 不新增第五队列、第二Runner/Registry或Agent任务引擎；OwnerReleaseConfirmation和Agent task-bound事件缺失时明确NOT_CONNECTED。
- 85项历史触发继续NOT_VERIFIED；G229继续G_HOLD_RETAINED；79项关系既有限制及E00待核实继续。
- 计数：200/308。
- 下一项：`ADM-010`，按唯一策略总表原始行序继续。
- 报告路径：`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百六十三批3项施工准入核验报告_20261218_V0.1.md`。
