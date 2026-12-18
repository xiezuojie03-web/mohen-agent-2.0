# MAB第五步第一阶段步骤1.4｜第一百三十二批 STD-B04/B05/B06 三项准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`6d6df50ab3145838a0ac2f32223f08dd2497df05`
- 执行依据：PLAN V4.97 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 本批：STD-B04｜成本与范围约束；STD-B05｜委托保存与修订；STD-B06｜委托确认与启动
- 步骤1.4计数：149/308 → 152/308
- 策略总表原始行序下一项：STD-R01｜研究时间线

## 1. 共同结论与代码文件冲突控制

三项均有明确B3设计依据和当前main工程差异，准入B线，但不得拆成三个并行窗口反复修改同一组文件。建立共享实现包：

**`STUDIO_U0_BRIEF_PIPELINE_01`**

共享文件唯一修改责任组：
- `apps/web/app/studio/StudioWorkbench.tsx`：唯一U0委托表单与约束/修订/确认交互。
- `apps/web/app/api/studio/research-tasks/route.ts`：唯一ResearchTask/Brief创建入口与字段校验。
- `apps/web/lib/studio-research.ts`：Brief payload、预算约束、Revision绑定、确认后启动。
- `apps/web/app/api/studio/assets/route.ts`：复用现有不可变AssetRevision写入与历史读取；不新建第二资产API。
- `apps/web/lib/studio/tool-ledger.ts`：复用现有预算账本，不另建账本。

**唯一实施顺序：STD-B01 → STD-B04 → STD-B05 → STD-B06。** 先形成语义Brief字段，再加入成本/范围约束，再加入不可变修订，最后加入U0确认/启动门。共享文件由同一实施包串行修改，禁止不同能力窗口并行改写。三项能力仍分别保留独立策略行、准入结论和验收标准。

同时修订第一百三十一批B01边界：B01只负责问题/主题/对象/时空/比较/成果/受众/验收等语义字段；来源选择与权利执行归STD-B03，成本/时间/研究范围约束归STD-B04，委托修订归STD-B05，U0确认/启动门归STD-B06。此前B01报告将预算字段纳入结构化Brief的描述已在原报告中更正，避免重复落点。

## 2. 共同设计依据

- B3 V1.42 Blob `7a82f6410396a44193484311eafc095c3b4c95ee`，稳定条款`B3-CL-STUDIO-001`、`B3-CL-ACC-001`，定位第3.3节、第5.2节、附录C.2及第5.1节。
- Studio研究创作与作品交付技术规范V1.1 Blob `41784ec473d35c2e3ada2b451c1a37562a17993c` §9.1—§9.6：U0—U4决策关口、结构化委托、成本/范围约束、Brief版本、用户确认、失败回退与真实Receipt要求。
- 现有M5 Project/ResearchTask/ResearchEvent/StudyAssetReceipt、不可变research_brief AssetRevision、CAS与tool-ledger为唯一真源；本批不新增表、第二任务引擎、第二Brief库、第二预算账本或新的专业Gate。

## 3. STD-B04｜成本与范围约束

**准入：** `ADMIT_B_LINE_USER_CONSTRAINTS_AND_BUDGET_PREFLIGHT`。

### 当前main工程证据

- `apps/web/app/api/studio/research-tasks/route.ts` Blob `3f525a7497bc1ac3ff3adea8deac8a291ae24311`：当前POST解析prompt/topic/work_id/project_id/idempotency_key，调用`createResearchTask(..., undefined, binding)`，没有用户预算上限/时间/范围约束字段。
- `apps/web/lib/studio-research.ts` Blob `f0cdf9f3537be2b035af1b469ffbae58a1333a29`：调用`createBudget(budgetCeiling)`，并将budgetSpent/reserved/ceiling写入checkpoint；Brief payload尚无用户约束快照。
- `apps/web/lib/studio/tool-ledger.ts` Blob `78ad4ea758ef6690de5afe0ae7dce04cb2ab3e05`：已有`createBudget`、`remainingBudget`、`reserve`、`settle`、`release`及预算不足HOLD，不需要新账本。

### 准入任务范围

- 为用户提供独立的成本上限、时间限制、研究范围边界和外部处理限制输入；不重复B01语义Brief字段。
- 服务端校验约束，写入现有research_brief payload及ResearchTask checkpoint/request_hash；任务继续/恢复时读取同一约束快照。
- 将用户预算上限传入既有`createBudget`，执行前以既有ledger进行预占/结算/释放；超限或未知成本按既有HOLD/不确定状态处理。
- 不新增预算表/账本，不改工具单价，不在本任务中触发生产Provider/D00—D05，不修改生产DB/Migration/RLS/GRANT/部署。

## 4. STD-B05｜委托保存与修订

**准入：** `ADMIT_B_LINE_IMMUTABLE_BRIEF_REVISION_AND_TASK_BINDING`。

### 当前main工程证据

- `apps/web/app/api/studio/assets/route.ts` Blob `3e2720d3648262b4fb322f1cfd5ffd7c409220b8`：GET支持精确Revision读取/历史列表；POST调用既有`saveRevision`，接收`expected_revision_id`和`idempotency_key`。
- `apps/web/lib/studio-research.ts` Blob `f0cdf9f3537be2b035af1b469ffbae58a1333a29`：创建不可变Brief首版并将revision ref写入ResearchTask checkpoint；未见工作台修订委托的完整交互及任务绑定最新Brief Revision的闭环。
- `StudioWorkbench.tsx`当前可恢复项目与任务，但没有完整的Brief修订/历史版本/确认版本交互。

### 准入任务范围

- 在既有Brief资产上新增修订交互；每次编辑创建新AssetRevision，使用expected_revision_id与idempotency_key进行CAS/幂等控制。
- 显示修订历史、当前版本和冲突原因；禁止覆盖旧Revision。
- ResearchTask checkpoint只绑定精确的当前BriefRevision；修改Brief后，先前U0确认失效（由STD-B06实施）。
- 复用现有assets API/AssetRevision，不建第二版本库，不新增Schema/Migration。

## 5. STD-B06｜委托确认与启动

**准入：** `ADMIT_B_LINE_EXPLICIT_U0_CONFIRMATION_AND_START_GATE`。

### 当前main工程证据

- `apps/web/lib/studio-research.ts` Blob `f0cdf9f3537be2b035af1b469ffbae58a1333a29`：现有流程保存Brief后，直接写入`research_started`事件并调用`runResearch`；未见独立的U0确认事件/Receipt与精确BriefRevision确认绑定。
- `apps/web/app/api/studio/research-tasks/route.ts` Blob `3f525a7497bc1ac3ff3adea8deac8a291ae24311`：当前POST一次性创建/复用任务、保存Brief并进入研究理解流程。
- 已有`research_events`与`study_asset_receipts`，可以复用作为用户确认事件和持久回执载体；不需要新建第二Gate/Receipt体系。

### 准入任务范围

- 用户在查看已持久化的精确BriefRevision后，明确执行U0确认；服务端追加确认事件/回执，绑定Owner、Project、BriefRevision、确认时间和幂等键。
- 只有确认回执成功后，才启动现有研究理解路径；不能将打开页面、切换阶段、未保存输入或Demo保存视为U0。
- Brief Revision变化后，旧确认失效，必须针对新Revision重新确认。
- U0是用户对委托问题/范围/成果预期的确认，不是G0—G5专业资格签发，也不等于正式D00—D05生产授权；不接入全局Host Live Runtime。

## 6. 共享实施包验收与边界

- B01语义字段、B04约束、B05修订、B06确认门各自有独立测试，但共享文件由一个实施包串行改动、一次集成回归；禁止多个窗口并行修改上述五个文件。
- 同一Project/Owner/ResearchTask/BriefAsset贯穿；幂等重试不得重复创建任务、BriefRevision或确认事件。
- 修改Brief后必须绑定最新Revision并重置旧U0确认；未确认不得进入研究理解；预算约束在所有恢复/继续时保持一致。
- 不新增DB表/列/Migration/RLS/GRANT/Storage，不修改工具价格，不执行生产Provider/Runtime/HTTP测试，不部署；先完成本地代码与隔离测试、回读和独立复核，再按原计划进入后续验收。
- 85项历史触发状态NOT_VERIFIED，G229 G_HOLD_RETAINED保持；本批B线准入不解除任何生产HOLD。

## 7. 下一项

步骤1.4累计152/308。按唯一策略总表原始行序，下一项为**STD-R01｜研究时间线**。
