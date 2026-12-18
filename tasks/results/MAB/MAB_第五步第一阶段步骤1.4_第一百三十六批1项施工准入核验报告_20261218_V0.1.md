# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百三十六批 STD-R04 研究计划与任务拆解施工准入核验报告

> 日期：2026-12-18（UTC+8）
> 仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`
> 本报告只完成施工准入核验，不代表节点执行、Provider调用或生产验收。

## 一、任务与基线

- **唯一施工依据：** PLAN V5.01 §4.2第一阶段步骤1.4；本批状态同步后更新为V5.02，仅更新实际进度、断点和下一项。
- **执行协议：** `tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md` V0.5。
- **起始main HEAD：** `846d82450bfbc2a3ee35db548cdbafd02628d136`。
- **能力：** `STD-R04｜研究计划与任务拆解`；唯一策略表原始行序中，本项之后的下一行是`STD-R06｜研究任务状态管理`，严格按原行序执行，不按ID数字自行补排。
- **本批前后计数：** 155/308 → 156/308；第一百三十六批。
- **本批前入口文件Blob：** B3 `7a82f6410396a44193484311eafc095c3b4c95ee`；唯一策略表 `1a3d407655cc3cf7df95f776e2b06cfc8005d3e0`；第二步工程矩阵V5.04 `af0ac32e5f0c4933ac72cd8998d7d656a8775c10`。

## 二、设计依据

- **B3稳定条款：** `B3-CL-STUDIO-001`、`B3-CL-ACC-001`；B3 V1.42当前定位：第3.3节、第5.2节、附录C.2、第5.1节。
- **Studio产品边界：** B3 §3.3规定唯一Studio舞台、既有Project/ResearchTask/Delegation/ExecutionControl/ExecutionReceipt/Checkpoint与D00-D05、L0-L5、G0-G5生产链；不得新建第二项目、任务、导演计划或Provider回执系统。
- **任务/回执分层：** B3 §5.2及§13.6.1规定TaskReceipt是产品层用户可观察任务回执，ExecutionReceipt是专业执行/Provider回执，Checkpoint是精确恢复引用，三者不得合并；TaskReceipt的taskId必须等于真实ResearchTask/既有专业任务ID，不能由Host或客户端随机生成正式TaskID。
- **执行授权边界：** B3 §13.6.1要求复用POST `/api/studio/research-tasks`、状态/事件Route、既有Delegation/ExecutionReceipt/Checkpoint；只有研究任务、Project、原件/来源、预算、D/L/G及Production Gate满足时，才可调用既有production入口。Provider成功不能替代用户任务完成。
- **第二步审计：** `tasks/results/MAB/308项全平台能力工程实现逐项审计矩阵_20261212_V0.1.md` V5.04，STD-R04对应行128及独立复核行889；第四步II-2矩阵对应CSV-row-34。
- **设计结论：** B3设计完整，属于第5类工程实现缺陷，不重开B3、不归为设计缺项。

## 三、当前main工程事实

### 3.1 FE｜已实现

- `apps/web/app/studio/desk/ResearchPlan.tsx` Blob `594cb10fb2f63aeeee2206f3592090ec29091aaf`：提供研究问题输入、计划保存、读取、失败恢复、撤销委托和总体状态显示；UI明确提示“研究计划已保存，尚未执行”。节点目前只展示类别/依赖顺序，没有节点级真实Task/Checkpoint/Receipt状态。
- `apps/web/app/studio/desk/ProjectNotebook.tsx` Blob `b3c4b3b30293cf81ecb64b5ec0c8d98ca9538e04`：将ResearchPlan接入Owner项目资料台，计划资产从普通笔记列表中过滤。

### 3.2 BE｜部分实现

- `apps/web/lib/studio-plans.ts` Blob `bb6e1d9b0c26c6f4dc872c512f4f37459892232f`：创建五节点DAG（reuse→delegate→receive-delegate→production→receive-production），校验Project来源Revision，保存不可变research_brief并创建Delegation。
- 该保存函数把`budget.amount`固定为0，`execution_authorized=false`，`transferRightsDecision.external_processing=DENIED`，`allowedActions=['prepare_candidate']`，返回HOLD及四项缺失前提：`CURRENT_SOURCE_QUALIFICATION`、`TRANSFER_AUTHORIZATION`、`VERIFIED_BUDGET`、`INDEPENDENT_GATE`。这属于明确的草案/授权边界，不是工程缺陷，不得为了“让计划执行”而删除。
- `root_task_ref`由`ResearchPlan.tsx`客户端`crypto.randomUUID()`生成，传入`createStudioPlan`成为`root_task_id`及Delegation的`rootTaskRef`；保存路径没有创建或核验对应的真实`ResearchTask.task_id`，也没有传入Delegation Repository可选的`rootTaskId`绑定校验。因此目前不能把该UUID当成真实ResearchTask。
- `apps/web/app/api/studio/plans/route.ts` Blob `cfce0362a01a7b63af8057c61a5a508096f8c0e4`：GET只为计划资产附加Delegation总体ExecutionControl状态；POST保存/恢复计划并回读总体control，没有返回节点级任务映射或节点级Checkpoint/Receipt。
- `packages/agent-runtime/src/studio-plan.mjs` Blob `d6a30908d6472b3f9bbf0b0acdb08501f6764a48`：`createStudioPlan`、`createStudioPlanCheckpoint`和`nextStudioPlanNodes`均为纯数据/只读分类；文件明确不接Runner、网络、Gate或账本。`READY`表示可向既有授权Runner提出请求，不代表执行许可。

### 3.3 DATA｜部分实现

- `packages/data-access/src/studio-delegation-repository.mjs` Blob `bfeaf023a66b5cd8fa7a75ed4aaffdef371f4671`：已持久化Project级Delegation、request_hash/idempotency_key，并提供HOLD/候选ExecutionReceipt追加写入；`saveDelegation`支持可选`rootTaskId`，会验证真实ResearchTask的Owner与Project绑定，但当前`saveStudioResearchPlan`没有传入该字段。
- `packages/data-access/src/studio-execution-repository.mjs` Blob `44be6b6cc54ad1d2a1b9b353bba934963926f001`：已有GET/REVOKE/CLAIM/CHECKPOINT控制接口；但当前计划Web路由只读取control状态，浏览器控制Route只允许REVOKE，明确不允许浏览器领取Worker租约或伪造完成Checkpoint。
- `apps/web/app/api/studio/delegations/[id]/route.ts` Blob `a2b51f806882f653dc365e56bf4f39cc800ae6b7`可读取Delegation及其ExecutionReceipt；但ResearchPlan界面/`/api/studio/plans`没有把这些真实回执映射回DAG节点。
- 当前Delegation使用`subtaskRef='plan-root'`，不是五个DAG节点的实际子任务引用；现有计划Checkpoint纯函数没有被证明接入持久化节点执行链。计划/委托记录存在，不等于节点已执行或有真实完成回执。

### 3.4 E2E｜无法验证

- `tests/e2e/mab-m4-plan.spec.ts` Blob `d30f5160320ae826d806365df9ad59db75c62d14`顶部`test.skip`要求`MOHEN_E2E_ISOLATED=1`，并限定本地合成HTTP环境。
- 测试源码覆盖计划保存、丢失应答恢复、撤销、跨Owner隔离及ST-01研究委托HOLD；没有证明五个计划节点逐项绑定真实ResearchTask、真实Worker执行、Checkpoint恢复和节点级ExecutionReceipt。
- 本批没有实际执行该测试，也没有真实Owner LIVE_TEST执行日志；E2E保持`NOT_VERIFIED`。

## 四、施工准入结论

### 4.1 准入

**准入B线后端/数据定点整改：计划节点与既有M5真实任务、状态及回执绑定。**

1. 保留现有`ResearchPlan` UI、不可变`research_brief`、五节点DAG和Delegation；不重建计划系统。
2. 正式Root必须绑定真实`ResearchTask.task_id`或既有M5专业任务ID，并通过服务端Session、Owner、Project、来源Revision校验。不能把客户端随机UUID、`rootTaskRef`或计划Hash伪装成真实Task ID。
3. 为每个DAG节点建立稳定的`node_id → existing Task/Delegation/ExecutionControl/Checkpoint/Receipt`映射；在现有Checkpoint/任务事件中保存计划Hash、节点依赖、输入指纹、当前状态和精确回执引用。不得新建节点任务表或Receipt表。
4. 节点状态由服务端可信Checkpoint、真实Task状态/事件和ExecutionReceipt派生；ResearchPlan UI展示真实节点状态、阻断原因、最近回执及恢复状态。不得由前端本地状态或静态DAG推断完成。
5. 复用现有POST `/api/studio/research-tasks`、状态/事件Route、Delegation/ExecutionControl/ExecutionReceipt/Checkpoint和既有Production入口；保持幂等、CAS/版本、租约、撤销、丢失应答对账及不确定结果恢复。
6. `TaskReceipt`只表示产品层任务进展；`ExecutionReceipt`只引用真实M5专业执行记录；Checkpoint只引用真实持久化恢复点。三者不能互相代替。
7. `nextStudioPlanNodes`只作为可信服务端只读准入分类器；`READY`不能直接触发执行，必须再次通过现有Registry、Method、Transfer、Budget、Qualification和独立Gate。

### 4.2 不准入/保持HOLD

- 不准入任何自动执行、外部Provider调用、外发、扣费、生产Runner、ProductionRun、D/L/G生产阶段或Gate签发。
- 当前`execution_authorized=false`、预算0、`external_processing=DENIED`及四项缺失前提继续保持；不得为达成节点完成率而修改。
- 不新增计划/任务/Receipt/Checkpoint表，不新增Schema/Migration/RLS/GRANT/Storage，不做生产数据库、Runtime、部署或真实Provider操作。
- 节点执行真实E2E验证需先有隔离LIVE_TEST环境和相应授权；本批不运行测试。
- 85项`NOT_VERIFIED`、G229 `G_HOLD_RETAINED`、既有HOLD/DEFER及A-G未闭合依赖全部继承。

### 4.3 Owner决策边界

- 本批窄范围接线不需要新增Owner产品决策；计划草案、人工确认、授权前HOLD和M5唯一任务链已有明确设计依据。
- 如需开放外部处理、增加预算/费用、启用新的Provider/Runner、改变独立Gate职责或扩大Project/Membership权限，必须另行取得Owner及相应专业专项授权。

## 五、整改完成验收标准

1. 每份计划绑定真实Project、Owner及ResearchTask/既有专业任务ID；随机UUID只可作为幂等请求/内部相关性标识，不能作为虚构Task。
2. 每个DAG节点有稳定node_id、依赖、输入Hash和真实M5对象引用；重读计划能重建相同节点图和当前节点状态。
3. 每个已完成节点均可回溯真实Task/ExecutionControl/Checkpoint及ExecutionReceipt；没有真实回执不得显示COMPLETED。
4. 丢失应答、重复请求、撤销、租约过期、未知执行结果、Checkpoint过期/指纹变化均走既有幂等、对账和HOLD路径。
5. Owner/Project隔离正反例通过；跨Owner/跨Project不能读取、领取、写入或撤销。
6. 前端节点状态与服务端持久化回执一致；TaskReceipt、ExecutionReceipt、Checkpoint语义分离。
7. 在真实隔离LIVE_TEST环境执行定向API/DB/浏览器测试；Fixture/Mock只证明测试逻辑，不能代替真实节点执行或生产验收。

## 六、本批执行记录与下一项

- 本批只读施工准入核验；没有修改应用源码、数据库、Migration、RLS/GRANT或生产配置，没有执行节点、Provider、Runner、费用、Gate、部署或测试。
- **准入状态：** `ADMIT_B_LINE_REAL_RESEARCH_TASK_BINDING_AND_NODE_RECEIPT_PROJECTION; HOLD_NODE_EXECUTION_EXTERNAL_PROVIDER_BUDGET_REGISTRY_GATE_AND_PRODUCTION_RUNTIME; KEEP_85_NOT_VERIFIED; KEEP_G229_G_HOLD`。
- **计数：** 156/308。
- **下一项：** `STD-R06｜研究任务状态管理`（唯一策略表原始行序的下一行）。
- **报告路径：** `tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百三十六批1项施工准入核验报告_20261218_V0.1.md`。
