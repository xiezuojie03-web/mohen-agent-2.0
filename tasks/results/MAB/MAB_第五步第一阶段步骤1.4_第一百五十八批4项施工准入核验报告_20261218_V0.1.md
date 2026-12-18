# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百五十八批 ADM-004/005/006/008 四项施工准入核验报告

> 日期：2026-12-18（UTC+8）｜仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`
> 本批按唯一策略总表原始行序执行。四项均属于作品治理/发布工作区，共用Admin作品治理视图、正式出版链、发布指针和WATCH资格真源；各项独立裁决。

## 一、任务与基线

- 唯一施工依据：PLAN V5.23 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5。
- 起始main HEAD：`4aa92ff902352c141f2c1fa772156641a6d65f11`。
- 能力：ADM-004｜作品治理入口；ADM-005｜作品列表；ADM-006｜作品审核；ADM-008｜发布与撤回控制。
- 计数：184/308 → 188/308。
- 设计来源：B3 V1.42 Blob `7a82f6410396a44193484311eafc095c3b4c95ee`；Admin屏幕级施工补充V1.0 Blob `adf2b93171b418bdfec640851cbcc23637a21012`；API_TOOL_CONTRACT §10.5 Blob `f21fdd2c134726bda7adfae4b25fd6a183438942`；KALC §19.1/§19.4由formal-publication-chain.ts明确引用。
- 共享FE：`apps/web/app/admin/AdminWorkbench.tsx` Blob `ec6ff6b5bdac92bdab8c5a3023021f30188b2586`。
- 正式出版链：`apps/web/lib/formal-publication-chain.ts` Blob `4962b42216ca79705d8a575953745875937ab527`；`apps/web/lib/publication.ts` Blob `324e529f98f4d121082eba9b9b2f0e34ff9d9a83`；ST-09 migration Blob `713820ed6b845d60d668ac2adc359c397f4ce8df`。

## 二、共享责任边界

Admin屏幕补充§3.3将作品治理分为作品身份、内容与版本、投稿快照、知识资产引用、Finding/质检、发布前置、责任决定、治理时间线；明确Reviewer、Owner责任确认、专业Gate、权利和Operator发布不能混为一项。Owner自创作品必须有独立责任确认路径，不得生成虚假ReviewerDecision。

API_TOOL_CONTRACT §10.5将ReviewerDecision、OwnerReleaseConfirmation、AssetReviewDecision、ImpactAssessment列为不同治理操作。EditorialDecision不是OwnerReleaseConfirmation；EditorialDecision不构成知识Gate；Operator Publish必须重新校验G5与逐动作媒体权利。

## 三、ADM-004｜作品治理入口

- **设计：完整。** B3/Admin屏幕补充§3.3和API_TOOL §10.5已区分作品身份/Revision、投稿快照、责任决定、ReviewerDecision、OwnerReleaseConfirmation、Gate与Operator Publish。
- **FE：部分实现。** AdminWorkbench L1564-L1618已有作品治理分层；L1692明确“OwnerReleaseConfirmation独立记录未证实”，Owner自创作品须走独立责任确认路径，不能生成虚假ReviewerDecision。
- **BE：部分实现。** `formal-publication-chain.ts`已有formalSubmit/formalDecide/formalPublish/formalWithdraw；Admin治理任务动作API只追加GovernanceAction，不改源对象。未发现专属OwnerReleaseConfirmation route/service。
- **DATA：部分实现。** publication.editorial_decisions、publication_snapshots、published_pointers、withdrawals分别记录EditorialDecision、PublicationSnapshot、发布指针和撤回；它们不能替代OwnerReleaseConfirmation。治理动作源表白名单出现control.owner_reviews不等于已证实OwnerReleaseConfirmation独立真源。
- **E2E：无法验证。** 未取得Owner自创作品独立责任确认、Owner跨范围/高风险审批、精确Revision、G5/权利重验与发布回执完整链路。
- **结论：** `HOLD_OWNER_RELEASE_CONFIRMATION_SOURCE_AND_PERSISTENCE_UNVERIFIED; NO_NEW_SCHEMA_OR_TASK`。当前不准入新A/B/C施工；先确认OwnerReleaseConfirmation的精确真源、Revision绑定、授权责任与审计Receipt。不得新建表或将EditorialDecision/G5/GovernanceAction冒充Owner确认。

## 四、ADM-005｜作品列表

- **设计：部分覆盖。** Admin屏幕补充§3.4及现有B3定义作品治理/列表工作区，但缺少该能力自己的列表视图、字段、筛选、排序、分页/游标、权限和空态/错误合同。
- **FE：部分实现。** AdminWorkbench L1822-L1848已有全部作品只读清单，显示title、published/未发布、work_id、revision数、latest_status、pointer数和reason；无列表筛选、排序、分页及视图间稳定返回锚点。
- **BE：部分实现。** `/api/admin/works/inventory` Blob `364d36e8ac9d87170913a3762faa7523d597590c`返回全部作品清单；`/api/admin/works/qualification` Blob `6a4012a360893762e3fa28a907f841335f250157`返回已发布作品观看资格；`/api/admin/publications` Blob `4704373c011f4c4ab3f5c9a302b7262bdc260c84`返回已发布作品。三个列表的范围/字段/筛选语义尚未形成统一列表合同。
- **DATA：部分实现。** publication.works/work_revisions/published_pointers及资格审计可支撑现有列表，但列表所需Creator/项目、精确Revision、快照、撤回状态及权限范围未全部投影。
- **E2E：无法验证。** 未取得真实Operator在各列表视图按筛选/排序/分页读取全量作品，并核对精确Revision、资格状态、权限和返回锚点的E2E。
- **结论：** `PARTIAL_ADMIT_A_WORK_LIST_CONTRACT_SUPPLEMENT_ONLY; HOLD_B_LINE_UNTIL_A_REVIEW`。仅准入A线设计补充，明确视图范围、字段、筛选/排序/分页、权限、状态、空态/错误及返回锚点；完成独立复核后再决定B线。当前不准入代码施工。

## 五、ADM-006｜作品审核

- **设计：完整。** B3/KALC与Admin屏幕补充§3.3/API_TOOL §10.5区分投稿冻结、EditorialDecision、Publish、G5与权利。
- **FE：部分实现。** AdminWorkbench L1400-L1560有投稿队列、已通过/退修/拒绝tab；但操作入口没有区分正式Studio Revision的EditorialDecision与Publish。
- **BE：部分实现。** `/api/admin/submissions/[id]/decision` Blob `92990033134d2f11bf3a1c88493a103a41ee890d`：approve直接调用publishWork，reject调用legacy rejectWork。formal-publication-chain.ts已有formalDecide(workId,revisionId,decision,operatorId,notes)，但该路由未调用。publication.ts的formal publish分支直接调用formalPublish，而ST-09的publish_exact_revision要求该精确Revision已有APPROVED EditorialDecision；因此正式对象的审核决策路径未接通，且正式拒绝不能走legacy work_revisions更新。
- **DATA：部分实现。** ST-09 migration已定义append-only publication.editorial_decisions、精确Revision/投稿快照绑定、非Creator自审限制、当前G5和媒体权利重验；publish_exact_revision要求先有APPROVED决策。无需再建第二EditorialDecision表。
- **E2E：无法验证。** 未取得正式Studio作品按精确Revision完成APPROVED/CHANGES_REQUESTED/REJECTED，再独立Publish且重新校验G5/权利的真实端到端回执。
- **结论：** `ADMIT_B_LINE_FORMAL_EDITORIAL_DECISION_ROUTE_WIRING_TO_FORMALDECIDE; KEEP_PUBLISH_SEPARATE`。准入B线将现有formalDecide接入正式Studio Revision审核路由，记录不可变EditorialDecision；审核决定与后续Publish分离，Publish仍走formalPublish并重验G5/权利。保留legacy兼容路径，不新建第二出版链，不代签专业Gate或Owner确认。

## 六、ADM-008｜发布与撤回控制

- **设计：完整。** B3/KALC与ST-09定义唯一PublishedPointer、精确Revision、发布前重验G5/媒体权利、撤回即失效、历史快照保留。
- **FE：已实现。** AdminWorkbench L1750-L1819有已发布列表、精确Revision观看入口和下架撤回；定时发布/下架历史数据源如实标NOT_RUN。
- **BE：已实现。** `/api/admin/publications`支持发布和显式run_due；`/api/admin/publications/[id]/unpublish`调用unpublishWork；formal-publication-chain.ts已有formalPublish/formalWithdraw。
- **DATA：已实现。** publication.published_pointers为唯一发布真值；ST-09的PublicationSnapshot/withdrawals append-only，撤回同事务移除公开指针；WATCH按精确指针消费。
- **E2E：未验证。** 生产真实作品同一Revision从独立审核、Owner责任确认、G5/权利重验、发布、WATCH消费、撤回、历史失效的完整闭环尚未运行；第三步86项状态与85/79/G229限制继续。
- **结论：** `KEEP_PRODUCTION_EVIDENCE_HOLD_NO_NEW_TASK`。不重复施工，不触发生产发布/撤回，不以代码存在或隔离库验证替代真实生产E2E。

## 七、统一限制与下一项

- 本批只读准入核验；未修改应用源码、数据库、Schema、权限、生产数据或部署。
- ADM-004不把EditorialDecision、G5或GovernanceAction冒充OwnerReleaseConfirmation；未确认真源前不新建持久化。
- ADM-005只准入A线列表合同补充，未独立复核前不进入B线。
- ADM-006只准入formalDecide路由接通，Publish仍为独立动作；不代签G0—G5或Owner责任确认。
- ADM-008维持生产证据HOLD，不重复执行或生产操作。
- 85项历史触发继续NOT_VERIFIED；G229继续G_HOLD_RETAINED；79项关系既有限制及E00待核实继续。
- 计数：188/308。
- 下一项：`ADM-009`，按唯一策略总表原始行序继续。
- 报告路径：`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百五十八批4项施工准入核验报告_20261218_V0.1.md`。
