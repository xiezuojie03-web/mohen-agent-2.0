# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百七十四批STD-D06/D07两项设计准入核验报告

> **顺序纠偏｜本文件为预审记录，不构成正式步骤1.4完成。** 本报告原记录STD-D06/D07（策略表原始行178/179），但在执行时提前于原始行171—177的STD-R05、STD-C01、STD-C04、STD-C07、STD-C11、STD-D01、STD-D04，违反唯一策略总表原始行序。现已清空D06/D07在唯一策略总表中的四个步骤1.4登记字段，不计入步骤1.4完成数量；本报告仅保留为预审证据，不得作为正式准入或B线施工依据。待前序七项完成后，必须按当时main重新核验D06/D07，再正式登记。详见：`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百七十四批顺序纠偏记录_20261218_V0.1.md`。

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0；分支：main
- 执行计划：PLAN V5.41 §4.2第一阶段步骤1.4
- 起始main HEAD：15e2bacf11f1a5abca062a61c42eea2105ccded2
- 批次：第一百七十四批；按策略总表原始行序核验STD-D06（178）、STD-D07（179）。
- 批次性质：只读施工准入核验。两项均为第4类“设计依据部分覆盖”，本批只准入A线定点设计补充；不准入B线代码/数据施工。未修改B3、专业合同、应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime、生产数据或部署；未运行测试/E2E/生产操作。

## 一、断点与历史追溯

- PLAN V5.41与CURRENT确认步骤1.4累计232/308；最近完成第一百七十三批STD-D02/D03/D05。
- 39项历史断档矩阵第十批列出STD-D06/D07；两项均无正式步骤1.4报告，策略表四个准入字段为空。
- 本批严格按策略表原始行178—179执行；两项的设计缺口不同，分别判断，不把后端数据链已存在等同Studio设计完整。
- 本批完成后步骤1.4累计234/308；39项历史断档已补核验30项，剩余9项；策略表四字段全空能力由76项降为74项，其中9项属于剩余断档，另65项位于MOH-001及之后。

## 二、固定入口与来源Blob SHA

| 来源 | Blob SHA | 本批用途 |
|---|---|---|
| PLAN.md | b4f89e8f282633c0680f363f6b80a718b4d7a8fc | V5.41；步骤1.4范围、顺序及分类方法 |
| CURRENT.md | 148758f216052f36a2be0f4956755cbf2195a9ba | 本批起始断点 |
| AUTHORITY_INDEX.md | bbc4748db9ba8c634764cc3c7b62fe96d754cf27 | 权威导航 |
| progress.md | 5dd20cf261c962c3781c6f6ea48dd19d393988cc | 第十批历史与前序进度 |
| 唯一308项策略总表 | c6d90dd0da1a5d127b1d8f8bf4941e1f66975e3b | 原始行178—179；准入字段原为空 |
| 39项历史追溯矩阵 | 6a3bd69f7802cde3ebb1dd81c3be77464c33ffb2 | 第十批D06/D07 |
| 第二步工程审计矩阵 | af0ac32e5f0c4933ac72cd8998d7d656a8775c10 | FE/BE/DATA/E2E原始证据 |
| 第四步I-2 B3反向审查矩阵 | bdd530df8c8b7b4b175137dae7d7359f1bee4f26 | 第4类设计覆盖边界及D06历史结论修正 |
| B3全平台工程施工图册V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee | B3-CL-STUDIO-001、§3.3 Studio、§3.4 Admin、§3.6 WATCH |
| Studio研究创作与作品交付技术规范V1.2 | 41784ec473d35c2e3ada2b451c1a37562a17993c | §6跨面交接、§9.5交付边界；Studio向Admin单向交接精确Revision |
| Admin治理对象权限与审核发布技术规范V1.1 | 8d450b80587941fea26168f36cf63142d85b8a8a | §3—§5角色、决策与审核发布边界 |
| KALC D00—D05 | ea96bd0c5519e2f2dd0470f67daf841489ea44d7 | §7/11不可变修订、EditorialDecision、PublishedPointer及撤回语义 |

## 三、当前main工程证据

| 文件 | Blob SHA | 核验事实 |
|---|---|---|
| apps/web/app/studio/StudioWorkbench.tsx | 68369dce2026a6d193e994c1450b97eb5f8b9007 | L2510—L2549只显示本次提交中的submitMsg/预检及通用结果；没有读取并呈现已提交、待审、批准、退回、拒绝、发布、撤回的运营回执和理由 |
| apps/web/lib/formal-publication-chain.ts | 4962b42216ca79705d8a575953745875937ab527 | L101—L174冻结SubmissionSnapshot并记录APPROVED/CHANGES_REQUESTED/REJECTED；L182—L258执行精确修订发布与撤回 |
| apps/web/app/api/admin/submissions/[id]/route.ts | 8b9562f5aa20a5dcd7be8db5fa5f9fe7de68c4a0 | Admin有独立审核详情读取入口；Studio尚无对应结果回读/呈现闭环 |
| apps/web/app/api/admin/submissions/[id]/decision/route.ts | 92990033134d2f11bf3a1c88493a103a41ee890d | Admin决策入口；运营角色与Creator分离 |
| apps/web/app/api/studio/works/[id]/submissions/route.ts | fe9d3e3b412e0415b5f2406a7410a499ed2f80d9 | Studio投稿API提交精确revision_id |
| apps/web/app/watch/components/WatchWorkCard.tsx | e59bca81eda02a1365317dce0209df02d9374be6 | WATCH只消费Published作品ViewModel，卡片资格标签仅展示，不授予访问权限 |
| apps/web/lib/publication.ts | 324e529f98f4d121082eba9b9b2f0e34ff9d9a83 | 精确修订投稿、发布、撤回服务 |
| supabase/migrations/20261114180000_mab_m5_st08_submission_snapshot.sql | 18bb2477bb0290c96b8940bf63455508d1328aea | studio.submission_snapshots append-only冻结快照 |
| supabase/migrations/20261114190000_mab_m5_st09_editorial_publish_withdraw.sql | 713820ed6b845d60d668ac2adc359c397f4ce8df | publication.editorial_decisions、publication_snapshots、published_pointers、withdrawals独立真源；迁移文件存在不证明生产已应用 |

## 四、逐项分类与A线准入结论

### STD-D06｜交付结果回执

**分类：第4类——设计依据部分覆盖。** 不调整第四步分类，不将其改为第5类。

**已覆盖设计：**
- B3 Studio交付阶段E规定精确Revision预检、用户授权提交、SubmissionSnapshot和交Admin。
- Admin侧定义ReviewerDecision、Owner Release Confirmation、Operator发布/撤回及审计。
- Admin审核通过不等于发布；知识资格、媒体权利、运营决定各自独立。
- Studio专业规范明确向Admin单向交接精确修订。

**真实设计缺项：**
- 没有明确Studio如何读取并呈现Admin审核结果、退回/拒绝理由、发布/撤回决定及其精确Revision。
- 缺少提交后状态、决定主体/角色、决定时间、理由、下一步动作、权限失败、刷新恢复、空/未知状态的完整Studio回执合同。
- 后端SubmissionSnapshot/EditorialDecision/PublicationSnapshot/Withdrawal存在，不代表Studio回执体验已设计完整。

**A线准入结论：** ADMIT_A_DESIGN_ONLY_LIMITED。

**准入范围：** 定点补充B3设计，定义Studio对Admin审核结果的只读回执合同，覆盖SubmissionSnapshot、ReviewerDecision/CHANGES_REQUESTED/REJECTED、Owner Release Confirmation、Operator发布/撤回及精确WorkRevision关联；明确状态、主体/角色、时间、理由、下一步动作、权限失败、刷新恢复与空/未知状态。复用现有ST-08/ST-09正式回执真源，不新增状态表或第二套决策真源。

**B线限制：** B线FE/BE/DATA工程施工不准入；须待B3定点补充、专业一致性复核和独立复核完成后另行判断。G229 G_HOLD；A_G待核实；E2E NOT_VERIFIED。

### STD-D07｜发布状态与作品状态区分

**分类：第4类——设计依据部分覆盖。** 不调整第四步分类，不将其改为第5类。

**已覆盖设计：**
- B3已明确Studio U4授权提交精确WorkRevision并产生SubmissionSnapshot，不等于Admin审核、G0—G5签发或PublishedPointer更新。
- Admin分别记录ReviewerDecision、Owner Release Confirmation与Operator发布/撤回。
- WATCH按WorkRevision状态、当前PublishedPointer、G5及rights分别判定可消费性；KALC定义Draft、Submitted/Pending Review、Published、Withdrawn/Revoked、Revision Stale、Unknown/Expired等行为。
- publication.work_revisions、publication.publication_snapshots、publication.published_pointers、publication.withdrawals及服务端发布/撤回链已存在。

**真实设计缺项：**
- Studio没有完整展示同一作品的草稿/提交/审核/公开/撤回状态与独立PublishedPointer的对应关系。
- 缺少Studio/Admin/WATCH可共同实现的状态矩阵、精确Revision指针、状态变化来源/主体/时间、刷新恢复和WATCH可消费条件。
- 已有状态语义分布在B3多个章节和专业合同中，但Studio读模型合同未形成单一可实现投影。

**A线准入结论：** ADMIT_A_DESIGN_ONLY_LIMITED。

**准入范围：** 定点补充B3设计，定义Studio/Admin/WATCH统一状态投影和状态矩阵，严格分离WorkRevision状态、SubmissionSnapshot/ReviewerDecision、Owner Release Confirmation、当前PublishedPointer、Withdrawal/Revocation、G5资格及当前媒资权利；明确Draft/Submitted/Pending Review/Changes Requested/Approved/Published/Withdrawn/Revoked/Stale/Unknown等状态映射、主体责任、精确Revision指针、刷新恢复和WATCH可消费条件。复用现有publication状态机及唯一published pointer，不新增状态表或第二发布指针。

**B线限制：** B线FE/BE/DATA工程施工不准入；须待B3定点补充、Studio/Admin/WATCH专业一致性复核和独立复核完成后另行判断。G229 G_HOLD；A_G待核实；E2E NOT_VERIFIED。

## 五、策略总表登记

仅更新STD-D06/D07两项各自四个步骤1.4字段，共8个单元格。308项数据记录、39列、原始顺序、分类、FE/BE/DATA/E2E、来源和依赖等其他字段保持不变。

| 能力 | 步骤1.4准入状态 | A线准入范围 | B线限制 |
|---|---|---|---|
| STD-D06 | ADMIT_A_DESIGN_ONLY_LIMITED; HOLD_B_ENGINEERING_PENDING_DESIGN_REVIEW_AND_STAGE_C_AUTHORIZATION; KEEP_G229_G_HOLD | Studio对Admin审核/退修/拒绝/发布/撤回的只读结果回执合同 | B线待B3定点补充、专业复核及独立复核 |
| STD-D07 | ADMIT_A_DESIGN_ONLY_LIMITED; HOLD_B_ENGINEERING_PENDING_DESIGN_REVIEW_AND_STAGE_C_AUTHORIZATION; KEEP_G229_G_HOLD | Studio/Admin/WATCH作品状态、审核状态、发布指针和撤回状态矩阵 | B线待B3定点补充、跨工作面专业复核及独立复核 |

本批不修改B3正文；只登记A线设计补充准入。B线未准入，不得将“已准入A线”表述为可开始代码施工。

## 六、顺序与限制

- 本批顺序：STD-D06（178）→ STD-D07（179）。
- 下一项：STD-R05（策略总表原始行173）。
- 本批后步骤1.4累计234/308；39项历史断档已补核验30项，剩余9项；策略表74项四字段全空，其中9项为剩余断档，另65项位于MOH-001及之后。
- 两项A_G依赖均未建立可验证关系；保持待核实，不得认定无依赖。
- G229 G_HOLD保留；E2E无法验证；不解除HOLD/DEFER/NOT_VERIFIED/NOT_RUN或专业Gate限制。
- 本轮未修改B3/专业合同/应用代码/数据库/Migration/RLS/GRANT/Storage/Runtime/生产数据/环境变量/部署；未运行测试/E2E/生产操作；无新增Owner裁决事项。

## 七、提交与回读

- 本批写入：本报告、策略总表D06/D07八字段、progress、CURRENT、PLAN V5.42、AUTHORITY_INDEX。
- 同一main原子提交；提交后回读报告、CSV、progress、CURRENT、PLAN及AUTHORITY_INDEX。
- 回读核对：308项数据记录、39列、原始行序不变；两项8字段完整；步骤1.4累计234/308；断档30/39、剩余9；74项四字段全空；下一项STD-R05。
- 本报告不自引用提交SHA；提交SHA通过Git历史核验。


## 顺序纠偏补充（2026-12-18）

本报告保留了当时D06/D07的设计缺口分析，但因原始行序错误，不再作为正式步骤1.4报告。策略总表对应四字段已清空；正式施工断点恢复为STD-R05（原始行171）。待原始行171—177七项完成后，重新核验D06/D07。纠偏记录：`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百七十四批顺序纠偏记录_20261218_V0.1.md`。
