# MAB第五步第一阶段步骤1.4｜第六十四批 DLG-008 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0
- 分支：main
- 起始HEAD：aa8efd81fb3a37ac66c9c230125f215a4fb3478c
- 执行依据：PLAN V4.27 §4.2；TASK_EXECUTION_PROTOCOL V0.5
- 能力：DLG-008｜失败回到责任阶段
- 批次类型：单项独立核验（B线工程缺陷定点整改准入）
- 步骤1.4计数：70/308 → 71/308
- 策略总表原始行序下一项：DLG-009｜生产候选与正式成果分离

## 1. 核验结论

**ADMIT_B_TARGETED_REMEDIATION_FE_BE_DATA_E2E_NOT_VERIFIED**

DLG-008保留第四步既定第5类“工程实现缺陷，但设计依据完整”。B3 V1.42 §9 S-03及第5章（原§13.6.1）已规定失败回到责任阶段、异常回退与恢复责任；本项不再补写设计依据，直接准入按FE/BE/DATA真实差异开展定点工程整改。

**准入范围：** 补齐失败归属阶段、责任阶段导航/补证入口、阶段专属恢复编排、恢复前资格/依赖重验、重试/对账、恢复前后事件与Checkpoint历史。复用既有D00—D05唯一Runner/Registry、ResearchTask/Event/Checkpoint、ProductionRun、Stage resume authorizer/grant journal、GateAudit及ExecutionReceipt。

**不准入：** 新建第二Runner/Registry/任务引擎/恢复服务或并行失败表；绕过G0—G5、跨Stage跳转、盲目重试、额外预算未授权、Provider未知结果未对账；任何生产Runtime、真实数据、Provider、费用、部署或生产权限操作。E2E当前为NOT_VERIFIED，不得推断为未实现或生产失败。

## 2. 本项来源与设计依据

- 唯一策略总表：tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv，Blob 6058c32d758ec1fbcbc48599694fc2c2bf72454d；DLG-008原始行序及四个步骤1.4字段此前为空。
- 第四步第五批C分类：tasks/results/MAB/MAB_第四步全平台补充_第五批C_联合能力映射与B3七类分类_20261215_V1.0.md，Blob d8c323319925dca6554a87a22e3d4657b68a6186，#L120；确认第5类工程实现缺陷、设计依据完整。
- 第二步第五批10项代码路径定位报告：tasks/results/MAB/MAB_第五步第一阶段步骤1.2_第五批10项代码路径定位报告_20261217_V0.1.md，Blob 49e340a2738b1befbf34e7126f20b872981f0fa5，DLG-008小节；10/10项已定位，DLG-008 FE/BE/DATA均部分实现，E2E无法验证。
- 唯一B3 V1.42：tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md，Blob 7a82f6410396a44193484311eafc095c3b4c95ee；§9 S-03、§13.6.1及第5章Mapping S-03。
- 唯一M5阶段合同：pipelines/data-production/orchestrator/contracts.mjs，Blob c57fea72897044d97fdcde8ca89030d315bf3e76；阶段顺序、Layer、Gate、Input/Output及handoff校验已定义。

## 3. 当前main直接代码与数据证据

### 3.1 FE：状态展示存在，责任阶段修复入口不完整

- apps/web/app/studio/StudioWorkbench.tsx，Blob 68369dce2026a6d193e994c1450b97eb5f8b9007，#L774-L790：研究任务HOLD时调用resume接口；对预算/前置条件/已执行步骤的恢复限制给出不同提示。
- 同文件#L1956-L1968：生产阶段仅在服务端给出resumeFromStage或D01 eligible时显示受控续跑按钮；前置Gate不是CURRENT时提示无可续跑阶段。
- 当前缺口：Studio可显示HOLD/错误/当前阶段并查看事件；用户可在部分来源/读取阶段修正输入。但D03/D04抽取器缺失、D05分面未就绪等HOLD没有对应的可执行补证动作；失败发生阶段与应返回的责任阶段没有统一可操作导航/补证入口。

### 3.2 BE：有局部恢复能力，缺统一stage-specific correction/retry orchestration

- apps/web/app/api/studio/research-tasks/[id]/resume/route.ts，Blob 888a91a9211c00ef780db2b4dc89206d20c937a9，#L10-L56：仅允许task.status=hold；额外预算必须另行授权；调用resumeResearchTask，非法状态409。
- apps/web/lib/studio-research.ts，Blob f0cdf9f3537be2b035af1b469ffbae58a1333a29，#L583-L668：按持久Checkpoint恢复；未知Provider/Receipt结果置retry_requires_reconciliation，先对账而非盲目重跑；当前只覆盖有限研究前置步骤/已核验零花费路径。
- pipelines/data-production/orchestrator/d03-resume-authorizer.mjs，Blob c9981703fc67edcae0db154939b285f701446d0a；D04为3007f92716271188f977cbc9303d93182f801a77；D05为2f012abab9594e1827782fd297ec3b82c3cacdd4：各阶段独立签发一次性续跑授权，并要求前序当前独立G2/G3/G4资格与精确Run/Input匹配。
- D03/D04/D05独立续跑Journal：d03-resume-journal.mjs Blob 1d328392aedbaa42890316a14082f24139ec9927；d04-resume-journal.mjs Blob 440099614e5b27ef3866fdb39218de96e0202223；d05-resume-journal.mjs Blob 4059d6c2bf8f9b17ccb3033a3e7fe52a7c97da6b。
- 当前缺口：研究任务resume与D00—D05生产续跑分属不同入口；虽有阶段专属授权器，但没有统一将失败原因映射到责任阶段、生成可执行补证动作、按原Root/Run/Checkpoint恢复并记录恢复前后状态的编排。核心抽取/发布依赖缺失时仍会继续HOLD，不能仅因有resume接口宣称可恢复。

### 3.3 DATA：局部状态与授权日志存在，统一失败/恢复历史链不完整

- 已有research_tasks.status/checkpoint、research_events、study_asset_receipts；ProductionRun持久化current_stage与有限terminal摘要；GateAudit记录独立资格；D03/D04/D05各有独立resume_grant_journal。
- 对应迁移：supabase/migrations/20261122180000_d03_resume_grant_journal.sql Blob 8a17e1cb572a2d8a0949b9fadbc8f697b2be36a4；D04 20261122210000_d04_resume_grant_journal.sql Blob 2f04998c000382acf306cef373d91fec5e05d7f2；D05 20261122230000_d05_resume_grant_journal.sql Blob e05abe5f47af42eed29a3a3b0911726cf1b6a43c。
- 当前缺口：未形成统一失败对象、责任阶段、补证任务、重试次数、恢复前后状态与handoff history的可查询数据链。应优先复用并扩展现有ResearchEvent/Checkpoint/ProductionRun终态与GateAudit/Stage resume journal；若确需新物理结构，须另行按Schema/Migration授权，不属于本批。

### 3.4 E2E：NOT_VERIFIED

- 已有测试：tests/unit/studio-task-status-revalidation.test.ts Blob b3b8d7bffeec6ff84384b469acbd31994e0998ab；D03 resume authorizer/input/issue测试分别位于tests/data-production/d03-resume-authorizer.test.mjs（5a7d865a7bb48ca3189a60e51e2268ec88a7ea58）、d03-resume-input.test.mjs（cf719bafe22ad5a6a1ac96fe8b146a342d14095c）、d03-resume-issue.test.mjs（131c6ee355574fcd2bd37a3737384a7bb6b475cf）；D04/D05有对应授权/输入/签发测试；tests/data-production/private-runner-stage-handoff.test.mjs Blob 97a13b56dc01e0a2e0e0113f08904063569d2c9d及private-stage-authorization-handoff.test.mjs Blob 35136cee38a20c90b18be2c01bd65a909dcec749。
- 这些测试定义状态重验、阶段授权、单次nonce与无独立Gate时HOLD等局部合同；本批未运行测试，也未取得真实生产“失败→回到责任阶段→补证→重试→成功/继续HOLD”的端到端执行日志。

## 4. B线定点整改准入清单

| 层 | 准入整改任务 | 完成标准 |
|---|---|---|
| FE-1 | Studio将失败发生阶段、责任阶段、HOLD原因、missing requirement、recheck condition、当前Gate/依赖状态分开呈现；提供返回责任阶段的导航锚点。 | 用户能识别“哪里失败、谁负责、回哪一阶段、缺什么”；不将当前显示阶段误当责任阶段。 |
| FE-2 | 对服务端明确允许的补证/修正/续跑动作提供阶段对应入口；无可执行动作时显示明确阻断原因，不显示无效重试按钮。 | D03/D04/D05缺少抽取器/投影依赖时，UI显示真实未就绪原因和允许的下一动作，不伪造恢复能力。 |
| BE-1 | 在现有M5 orchestrator与Stage resume authorizer链上统一失败归属和resume dispatch；输入绑定同一RootTask/ProductionRun、失败Stage、责任Stage、精确TypedRefs/Revision、当前Gate和依赖快照。 | 只能回到合同允许的责任Stage；不新建Runner/Registry，不允许跳Stage或越权执行。 |
| BE-2 | 对每次恢复重新核验当前上游Gate、输入/输出digest、原件/权利、依赖、Checkpoint、Registry与一次性Grant；保持D01—D05各自独立授权器。 | 资格/输入/权限变化时BLOCK/HOLD；Grant单次消费；旧PASS/旧Checkpoint不得直接复活。 |
| BE-3 | 统一错误分类与动作返回：failure_stage、responsible_stage、reason_code、missing_requirement、recheck_condition、allowed_actions、checkpoint_ref、attempt/idempotency信息；复用现有错误语义和API边界。 | FE仅按服务端allowed_actions展示；同一幂等请求重放原结果，不同请求体冲突；未知Provider/Receipt结果先对账。 |
| DATA-1 | 将失败/恢复前后状态、责任Stage、补证引用、attempt、Gate/Grant refs、输入digest、Checkpoint、事件及handoff history追加到现有ResearchEvent/Checkpoint/ProductionRun/GateAudit/Journal关联链。 | 可按Root/Run/Stage回放完整失败与恢复历史；不覆盖旧事件/旧Revision，不新建平行失败表。 |
| DATA-2 | 明确跨ResearchTask与ProductionRun的Root/Project绑定及Checkpoint/Receipt/StageResult关联。 | 同一Root/Run连续恢复；Task done不等于ProductionRun完成；ExecutionReceipt不等于Gate PASS。 |
| E2E-1 | 建立隔离环境的Stage失败→责任Stage导航→补证→资格重验→恢复→终态/再次HOLD旅程测试。 | 覆盖D00/D01/D02与D03/D04/D05不同失败责任域、Gate撤权/过期、Grant过期/已消费、幂等冲突、未知Provider结果及预算不足。 |

## 5. 强制边界与验收

1. D00—D05唯一Stage顺序、L0—L5唯一写入层和G0—G5独立资格保持；非PASS不进入下一Stage。
2. 失败发生Stage与责任/补证Stage可不同；回退只由当前合同允许的责任关系决定，不允许任意跳转。
3. 恢复前重新核验Project/Owner/Membership/Authority/Grant、当前Gate、TypedRef/Revision、input digest、依赖快照、预算和一次性Grant。
4. 同一idempotency key/请求体返回原Run/Receipt；同Key不同请求体冲突；未知执行结果必须对账，不重复产生资产或费用。
5. Run状态、Stage候选状态、Gate资格、ResearchTask状态、审批状态和交接资格分离；TaskReceipt仅投影真实持久化事实。
6. D03/D04/D05已有resume authorizer/journal必须复用，不得重建；Producer/Agent/Owner不能代签G0—G5。
7. DATA恢复历史可按Root/Run/Stage完整回放；若需Schema/Migration，必须另行授权。
8. E2E未取得真实运行证据前继续NOT_VERIFIED；不得将局部测试、代码存在或API返回200写为生产PASS。

## 6. 准入结论与限制

**准入：** B线FE/BE/DATA定点工程整改，按上表FE-1/2、BE-1/2/3、DATA-1/2执行；E2E-1列为整改后的必要验证项，但本批不声称已验证。

**限制：** 不改B3设计依据、不新增任务引擎/Runner/Registry/失败表、不改变G0—G5独立Reviewer、不扩大Owner权责、不自动增加预算、不执行生产Runtime/数据库/Provider/部署。

## 7. 自检

- [x] 确认设计依据完整，继承第五批C分类，不重复补设计。
- [x] FE/BE/DATA分别定位当前main直接代码/数据路径并界定差异。
- [x] E2E未验证明确保持NOT_VERIFIED，未推断未实现或生产失败。
- [x] B线准入只覆盖可定位的工程缺陷，未授权生产运行或Schema变更。
- [x] 下一项按策略总表原始行序为DLG-009。