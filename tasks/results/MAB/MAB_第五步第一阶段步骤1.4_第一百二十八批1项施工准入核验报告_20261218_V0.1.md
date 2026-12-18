# MAB第五步第一阶段步骤1.4｜第一百二十八批 STD-007 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`2aa72066d4f8a79bfc53242eac24a477e452f1dd`
- 执行依据：PLAN V4.93 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：STD-007｜研究进展与状态
- 步骤1.4计数：143/308 → 144/308
- 策略总表原始行序下一项：STD-009｜研究与作品双输出

## 1. 核验结论

**HOLD_CLASSIFICATION_AND_WORKSTREAM_INCONSISTENCY_NO_A_B_ADMISSION; KEEP_85_NOT_VERIFIED; KEEP_79_RELATION_HOLD**

现有B3 V1.42、Studio技术规范及专业合同已定义ResearchTimeline、ResearchTask/Event/Status、Checkpoint、Receipt、ResearchRecoveryPanel及研究/生产状态分轴；当前main也存在状态读取、Checkpoint恢复和Production readback路径。因此，本项没有依据再做一轮A线重复补图。

但唯一施工策略总表当前仍将STD-007标为第4类“设计依据部分覆盖”，责任主线为A；同一行的specific_execution_task又明确写“**不安排A线补图**”，并指出需由步骤1.3复核是否应改为第5类。该行的策略成熟度也标记为“设计覆盖已确认、步骤1.3重分类候选”。这构成正式分类字段、责任主线与具体任务之间的未闭合冲突。

步骤1.3已完成308/308。步骤1.4不应越权静默重写步骤1.3分类，也不能在当前矛盾未消除时释放A/B任务。因此本批保持准入HOLD，等待对该能力行进行正式、可追溯的分类字段与责任主线一致性修正；不改变PLAN步骤或重开全量步骤1.3。

## 2. 设计依据核验

- B3 V1.42 Blob `7a82f6410396a44193484311eafc095c3b4c95ee`，稳定条款`B3-CL-STUDIO-001`，定位第3.3节（Studio研究阶段B）；`B3-CL-RUNTIME-001`定位第2.2、3.7、5.2、6.1节及附录A。
- Studio技术规范`Studio研究创作与作品交付技术规范_V1.1.md` Blob `41784ec473d35c2e3ada2b451c1a37562a17993c`：§9.1定义五阶段及U0—U4用户决策；§9.4明确ResearchTimeline（task/event/status）和ResearchRecoveryPanel；§9.6要求真实状态、Checkpoint/恢复、异常及未持久化状态诚实表达。
- `specs/API_TOOL_CONTRACT.md` §10.4（Blob `f21fdd2c134726bda7adfae4b25fd6a183438942`）规定TaskReceipt由有权服务端随状态变化写入版本化回执；`PERSISTENCE_BINDING_CONTRACT.md`及KALC规定复用既有ResearchTask/Event/Checkpoint/ExecutionReceipt与作品修订真源。
- 第四步第四批D分类表Blob `a362b9ddabc580e8e6243928c00ab9c1575f0e5a`将STD-007列为第4类，理由是B3 §9 S-01/S-04、§11.5覆盖工作流及状态承接，但与生产Run/Event的完整证据索引未闭合。
- 第四步第五批C报告Blob `d8c323319925dca6554a87a22e3d4657b68a6186` L68继承第4类。当前策略行则确认设计覆盖已完成，并将其标记为步骤1.3重分类候选。现有证据支持“不重复补图”，但不足以由步骤1.4自行改写既有正式分类。

## 3. 当前main工程证据（只读）

- `apps/web/app/api/studio/research-tasks/[id]/status/route.ts` Blob `1f46a2efbd5b45e49bdc5ab61ef4ff535824a545`：GET先校验登录Session和对象访问权限，再读取ResearchTask状态。
- `apps/web/app/api/studio/research-tasks/[id]/production/route.ts` Blob `178c077363a5a2b86b86186e800d012658d04f6f`：生产请求要求Owner访问、任务done、项目Checkpoint绑定及原件选择，并按D00—D05逐阶段处理；Route存在不代表真实生产请求/回执已发生。
- `apps/web/lib/studio-research-read.ts` Blob `e1fa8bdf23076e275fff129212e2561fb200581c`：读取项目私有资产/原件、资格与使用事件，形成研究材料及缺口摘要；不能替代ResearchTask完整运行链。
- `apps/web/app/studio/StudioWorkbench.tsx` Blob `68369dce2026a6d193e994c1450b97eb5f8b9007`：重开项目时重新读取任务列表、状态Route和Checkpoint，并执行项目绑定校验；生产状态另行读取。
- 上述源码证明现有读取/恢复代码路径，不证明生产端到端状态时间线、刷新恢复和最终Receipt已经通过。

## 4. 生产触发与依赖状态

- 第二步至第四步承接判定批次4A1报告Blob `ceaa77d2862eeeda78cee796d1c8ca4499271921`将STD-007列为条件触发第三步生产验证（Ⅲ）。生产任务实际运行、状态更新/恢复或终态回执发生时，才核验真实Session/Owner、request/run/Gate/Task/Event/Receipt关联、Checkpoint读回和终态。
- 第三步85项历史触发状态仍为`TRIGGER_UNDETERMINED_KEEP_NOT_VERIFIED`；79项跨阶段关系仍为`RELATION_CONFIRMED_PRODUCTION_EVIDENCE_HOLD`。已确认关系不等于生产链通过。
- 未取得本轮真实生产任务从创建、事件更新、刷新恢复到终态Receipt的完整回执；不制造生产行为，不执行生产读取/HTTP/Runtime测试。

## 5. 准入处置与限制

1. 不安排A线重复补图；保留现有B3与Studio专业规范，不新增第二套ResearchTask/Event/Receipt/Checkpoint定义。
2. 当前不准入A/B工程任务，直至STD-007策略行的主分类、责任主线与specific_execution_task经正式、可追溯修正并保持一致。
3. 分类修正应限定STD-007单项，说明设计覆盖判断、FE/BE/DATA实际差异、是否存在B线工程任务及其依赖；不得重开全量步骤1.3或改变PLAN执行步骤。
4. 85 NOT_VERIFIED与79 RELATION_CONFIRMED_PRODUCTION_EVIDENCE_HOLD继续保持；G229继续G_HOLD_RETAINED。
5. 不修改B3、应用代码、Schema/Migration/RLS/GRANT、生产数据、Runtime或部署。

## 6. 下一项

步骤1.4累计144/308。按唯一策略总表原始行序，下一项为**STD-009｜研究与作品双输出**。STD-007保持分类/主线冲突HOLD，不重复补图、不提前实施。
