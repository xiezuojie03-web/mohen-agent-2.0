# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百六十一批 ADM-026/029 两项施工准入核验报告

> 日期：2026-12-18（UTC+8）｜仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`
> 两项同属Admin运营可观测与治理队列工作区，复用AdminWorkbench、平台运行源表、治理任务源表及API_TOOL治理合同；各项独立裁决。

## 一、任务与基线

- 唯一施工依据：PLAN V5.26 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5。
- 起始main HEAD：`c176d78921c3be228e156547fd5a969de7b1bc03`。
- 能力：ADM-026｜平台运行观察；ADM-029｜四类治理队列分流。
- 计数：193/308 → 195/308。
- 设计来源：B3 V1.42 Blob `7a82f6410396a44193484311eafc095c3b4c95ee`；第二步工程审计矩阵V5.04及第三步86项/229项G_HOLD矩阵；API_TOOL_CONTRACT §10.5 Blob `f21fdd2c134726bda7adfae4b25fd6a183438942`。

## 二、ADM-026｜平台运行观察

- **设计：完整。** 平台运行页明确区分Configuration Readiness、Runtime/Service Health、ProductionRun/Runner/Receipt三层；要求异常对象、状态、更新时间、来源和错误/恢复信息。
- **FE：部分实现。** `ExecutionReadiness.tsx` Blob `09d51ada64edd977d6609878c38f27d63c6a189a` L21-L52提供运行面/刷新/错误提示；L54-L115分开展示配置检查、数据库探针、未接入服务HOLD、production_runs计数。异常以聚合计数和部分探针错误为主，缺逐条异常记录列表/筛选。
- **BE：部分实现。** `/api/admin/metrics` Blob `e01690d1cd9e9566e8941429030381f4552881dc`调用`buildPlatformRuntime`；`/api/admin/jobs` Blob `05ff6efa2fc974fdc9f2fb4307e806e919b87c89`读取任务；`admin-platform-runtime.ts` Blob `d6a918946f5db85d16142aec41a86e9dec70a1b5`执行数据库探针、production_runs和迁移账本读取，并显式区分NOT_CONNECTED/HOLD。
- **DATA：部分实现。** publication.works、published_pointers、public.assets、public.research_tasks、control.production_runs及迁移账本提供运行事实；探针结果按读取生成，未形成统一持久化异常档案。
- **E2E：无法验证。** 未取得真实Operator从异常对象定位、逐项诊断、选择授权恢复路径、核验源对象状态和最终Receipt的生产E2E。
- **结论：** `PARTIAL_ADMIT_B_READ_ONLY_RUNTIME_EXCEPTION_DIAGNOSTIC_PROJECTION; HOLD_NEW_INCIDENT_STORE_AND_RECOVERY`。准入基于现有真源的只读异常详情/筛选和允许的下一步指引；不新增Incident/RecoveryAttempt，不自动恢复，不将配置/探针/计数冒充服务健康或任务成功。

## 三、ADM-029｜四类治理队列分流

- **设计：完整。** B3 V1.42与API_TOOL §10.5明确Agent自动处理、Owner待决策、独立专业审核、风险例外四类唯一主队列；primary_queue是责任分流投影，不是业务对象状态，不能增加第五队列。
- **FE：部分实现。** `AdminWorkbench.tsx` Blob `ec6ff6b5bdac92bdab8c5a3023021f30188b2586` L1153-L1203固定呈现四队列入口与primary_queue；L920-L940明确Agent task-bound ledger未接入，转派和真实执行仍HOLD，部分Owner/风险队列只读。
- **BE：部分实现。** `admin-governance-tasks.ts` Blob `d7a6a8a5d1f6c8b5b1f4d9f7f0b7a0b0`（如路径/Blob发生变化，以当前main实际文件为准）从production_runs、studio.delegations、gate_candidates、owner_reviews、research_tasks、invalidation_events投影四类任务；缺Agent task-bound生命周期/外部回执，部分队列动作未接续。
- **DATA：部分实现。** 各域源表提供真实业务状态；队列分类/计数由查询实时推导，没有另建队列事实表；Agent执行事件账本缺失。
- **E2E：无法验证。** 未取得Agent任务从自动处理到Owner/独立审核/风险例外跨队列交接、领取/暂停/恢复/关闭和外部回执的完整真实E2E。
- **结论：** `PARTIAL_ADMIT_B_FOUR_QUEUE_SOURCE_PROJECTION_AND_EXISTING_ACTION_ROUTING; HOLD_AGENT_TASK_BOUND_EVENT_PERSISTENCE`。准入四类队列的真实源投影与既有动作路由；不新增第五队列、Queue表、Runner/Registry或平行Agent任务引擎；Agent task-bound事件账本和新Schema保持HOLD。

## 四、本批统一限制与下一项

- 本批只读准入核验；未修改应用源码、数据库、Schema、权限、生产数据或部署，未运行测试。
- ADM-026不新增Incident/RecoveryAttempt或恢复服务；未接入服务健康必须显示NOT_CONNECTED/HOLD。
- ADM-029不新增Queue事实表、第五队列、第二Runner/Registry或平行任务引擎；primary_queue不是业务对象状态，Agent建议不是Owner/Reviewer决定。
- 85项历史触发继续NOT_VERIFIED；G229继续G_HOLD_RETAINED；79项关系既有限制及E00待核实继续。
- 计数：195/308。
- 下一项：`ADM-030`，按唯一策略总表原始行序继续。
- 报告路径：`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百六十一批2项施工准入核验报告_20261218_V0.1.md`。
