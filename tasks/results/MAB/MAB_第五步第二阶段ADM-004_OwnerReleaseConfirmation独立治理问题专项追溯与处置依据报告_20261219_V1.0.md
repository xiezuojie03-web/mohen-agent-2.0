# MAB第五步第二阶段｜ADM-004 OwnerReleaseConfirmation独立治理问题专项追溯与处置依据报告

版本：V1.0｜日期：2026-12-19（UTC+8）
项目：xiezuojie03-web/mohen-agent-2.0｜分支：main
本轮起始HEAD：`5adc6e3e3c7b374f2912b12372c2294d9aacfe5f`
唯一施工计划：PLAN V6.18 §4.2—§4.3
任务性质：G2范围核对中的ADM-004定点专项；设计依据充分性判断与工程定点整改依据编制；非实际施工、非代码整改、非生产验收。

> 本报告是首批G1/G2工作包报告V0.1中ADM-004事项的后续专项结论。它只更新ADM-004，不改变WP-G1-01、WP-G1G2-02中其他能力的既有结论，不启动其他G2/G3工作。

## 1. 最终结论摘要

**ADM-004最终判断：现有main代码与已连接Supabase数据库均未显示独立OwnerReleaseConfirmation真源；现有Owner相关对象不能等同该终签；正式发布数据库函数也未强制核验Owner终签。工程缺口已确认，不再把整个问题仅标为SOURCE_UNRESOLVED。**

1. **设计依据：部分充分。** B3 V1.42、Admin规范V1.1、API_TOOL_CONTRACT及SECURITY_ACCESS_CONTRACT已定义Owner终签独立于Reviewer/Gate/Operator、精确作品修订和投稿快照、身份授权及通用决策审计字段。足以确认独立记录的必要性与技术底线；但对Owner终签适用范围、与Reviewer/Gate的准确顺序、Owner=Creator例外的具体触发条件及决定结果语义存在未闭合/表达不一致，不能据此擅自冻结完整发布状态机。
2. **工程现状：缺失已确认。** 当前Admin页面没有Owner终签操作/回执；相关服务与Route未发现独立OwnerReleaseConfirmation读写；实际Supabase Schema没有专用对象或函数；正式发布函数publish_exact_revision不检查Owner终签。
3. **既有对象：只能部分复用。** WorkRevision、SubmissionSnapshot、Reviewer/Editorial Decision、Gate、PublicationSnapshot、PublishedPointer均可继续复用；control.owner_reviews、control.work_publication_decisions、publication.editorial_decisions、control.governance_actions均不满足OwnerReleaseConfirmation独立语义。
4. **处置分类：** A不成立（不是单纯已有独立真源但未接入）；B成立（通用Owner审核/动作对象存在但语义及绑定不足）；C成立（设计适用条件和流程语义需要最小补充）；D成立（独立持久化决定及正式发布门禁缺失）；E仅保留有限范围（外部/未索引来源及迁移账本来源归因仍有NOT_VERIFIED，不抵销已确认的工程缺口）。
5. **工作包归属：** 不另建独立G2工作包。将ADM-004作为WP-G1G2-02的独立子项/定点补充，单独保留Owner终签的对象、责任、验收判据和HOLD；不得与STD-D07、ADM-006的Reviewer决定合并。
6. **工程处置：** 形成独立OwnerReleaseConfirmation持久化决定/Receipt及正式发布门禁的整改依据；具体物理表、Route、Migration和接口形态由STC-03本地执行方在后续获授权施工时，根据完整实现检查确定。本报告不预设新增表，不修改任何工程对象。

## 2. 范围、基线与执行边界

- 范围仅为ADM-004 OwnerReleaseConfirmation独立治理责任、真实工程实现、设计依据充分性和定点整改依据。
- GitHub main起始HEAD为`5adc6e3e3c7b374f2912b12372c2294d9aacfe5f`；PLAN V6.18 Blob `a9f4cfe10455f661015f7b7612c52122dbd5aac2`。
- 入口文件Blob：AGENTS `17de0608cfc2bc7a02c58dc2a0d6ea71dc660a0c`；AUTHORITY_INDEX `c3e6192717dded2b508d42bf641f0c54881353cd`；TASK_EXECUTION_PROTOCOL `de0c191c44877294e09977efef06fb0512f97a41`；CURRENT `aaf01c4e6ba56195d968c3e1efec0ff5277788a1`。
- 首批工作包报告：`tasks/results/MAB/MAB_第五步第二阶段G1_G2共享对象首批定点工作包编制与ADM004真源追溯报告_20261219_V0.1.md`。
- 本轮连接Supabase项目mohen-cloud（ref `fwrhxddcpkibsnmddcfl`，ACTIVE_HEALTHY，PostgreSQL 17.11.0.002），仅执行Schema、函数、迁移账本、权限元数据和计数查询；未读取或导出个人业务正文。
- 未修改应用代码、数据库、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据、环境变量或部署；未运行测试、E2E或生产操作；未创建STC-06任务号/派工单。

## 3. 权威设计依据核验

### 3.1 已经明确且可以继承的规则

**B3 V1.42：**
- §11.6.4 P1将治理链表达为精确WorkRevision → SubmissionSnapshot → OwnerReleaseConfirmation → ReviewerDecision/Gate → PublishedPointer，并将当前状态判为PARTIAL，明确OwnerReleaseConfirmation独立服务未证实。
- §11.6.4明确Owner、Reviewer、Gate Authority、Operator、Agent和系统执行身份必须分离；Owner=Creator的人文终签例外不等于Reviewer/Gate PASS。
- §11.6.5将作品/发布、专业资格、Owner决策和用户身份分别指向既有真源，并明确OwnerReleaseConfirmation独立记录未证实。
- §11.6.6的STC03-A03/A04差距矩阵明确：Reviewer/Operator部分发布链存在，OwnerReleaseConfirmation独立服务未证实；作品治理需对齐WorkRevision、SubmissionSnapshot、ReviewerDecision、Owner确认和PublishedPointer。
- B3来源：`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`。

**Admin治理对象权限与审核发布技术规范V1.1：**
- §4要求决策精确关联WorkRevision/SubmissionSnapshot，并记录发起主体、决策主体、时间、理由、结果和后续动作。
- §5明确Owner Release Confirmation与ReviewerDecision分离，发布前核对精确修订、必要条件和正式发布指针。
- §9.4明确ReviewerDecision、Owner Release Confirmation、AssetReviewDecision、Professional Gate Decision是不同决定类型；Owner自创作品走独立Owner Release Confirmation路径，不生成伪造ReviewerDecision；Owner不得绕过硬性独立审核或专业Gate。
- §9.5明确Owner Release Confirmation服务当前未实现或未证实，验收须核对精确WorkRevision、快照、责任身份、授权依据、权利/Gate、发布指针和审计。
- 来源：`tasks/implementation/PDW/唯一设计初稿交付包/技术规范/Admin/Admin治理对象权限与审核发布技术规范_V1.1.md`，Blob `8d450b80587941fea26168f36cf63142d85b8a8a`。

**通用专业合同与Owner正式裁决：**
- API_TOOL_CONTRACT §10.5规定每个决策记录应有Actor、authority_ref、target object@revision、decision、reason、evidence_refs、policy_version、idempotency_key和时间；队列状态不得替代业务决定，Owner发布责任确认不得等同ReviewerDecision。
- SECURITY_ACCESS_CONTRACT §12.3要求Owner Release Confirmation身份单独校验；治理授权需结合Principal/Account、活跃会话、对象Owner、Project范围和GovernanceGrant判断，不能由UI或Agent建议代替服务端授权。
- Owner正式决策`MAB_Owner专项产品决策与岗位权责账户治理机制裁决_20261216_V0.1.md`明确当前账户是Owner账户、可兼任Creator/Operator，但不能因此代替独立Reviewer或专业Gate。

### 3.2 设计依据尚未充分闭合的部分

现有权威文件对OwnerReleaseConfirmation的独立性和对象链已有明确要求，但存在以下需要澄清的业务规则：

1. **适用范围表达不完全一致：** B3 §11.6.4 P1把OwnerReleaseConfirmation列入发布链；Admin规范§9.3则写为Reviewer审核（适用时）/Owner自创作品发布责任确认。当前无法确认Owner终签是所有作品发布的强制节点，还是仅在Owner自创作品路径触发。
2. **与Reviewer/Gate的准确顺序：** B3链条表达Owner终签先于Reviewer/Gate；Admin规范§9.3采用条件性并列表达；§9.4又规定Owner不能绕过硬性独立审核和专业Gate。不能自行推断某一节点可替代另一节点。
3. **Owner=Creator例外边界：** 已明确Owner可对本人承担责任的作品走独立Owner责任确认，且不得生成虚假ReviewerDecision；但没有完整冻结触发条件、是否仍需Reviewer、适用Gate条件和拒绝/暂缓后的状态效果。
4. **决定结果语义：** 当前合同未完整冻结Owner终签允许的决定代码、拒绝/暂缓/退回后的业务效果、重提条件及是否存在撤销/失效机制。不得自行发明状态或转换。

**设计充分性结论：DESIGN_PARTIAL_WITH_OWNER_DECISION_HOLD。** 已有设计足以指导独立记录必须存在、必须绑定精确作品修订/快照、必须由真实Owner身份作出、必须与Reviewer/Gate/Operator分离；不足以无歧义地冻结所有发布路径的强制门禁条件。需要最小设计增量，但不需要重做Admin设计或重画全流程。

### 3.3 必要设计增量及权威文件位置

建议在B3 §11.6.4—§11.6.5及Admin规范§9.3—§9.5增加一个ADM-004专属补充条款，至少明确：
- OwnerReleaseConfirmation的触发条件及适用作品范围；
- 它与ReviewerDecision、专业Gate、Operator发布的先后关系及不可替代关系；
- Owner=Creator时允许和禁止的行为，以及独立Reviewer/Gate仍适用的条件；
- 决定结果代码、拒绝/暂缓/退回效果、失效条件和再次确认规则；
- 精确WorkRevision与SubmissionSnapshot绑定及版本变化后的失效规则。

技术字段不另造一套平行标准，继承API_TOOL_CONTRACT §10.5的Actor、authority_ref、target object@revision、decision、reason、evidence_refs、policy_version、idempotency_key和时间，并显式将submission_snapshot_id纳入对象绑定；Receipt必须可追溯且不可被后续状态覆盖。

本报告只形成上述增量建议和待Owner决定事项，不擅自修改B3或Admin规范，不替Owner作出尚未确认的产品规则决定。相关发布门禁在适用范围/顺序未确认前不得被工程实现者自行扩大或缩小。

## 4. 工程真源有边界追溯

### 4.1 GitHub main源码与调用链

本轮以main递归树（3970个路径）定位Admin、governance、publication、studio和Supabase迁移相关对象，并直接读取以下关键源码；不把GitHub代码搜索API返回的incomplete结果当作全仓不存在证明。

| 文件/对象 | Blob SHA | 已核验事实 |
|---|---|---|
| `apps/web/app/admin/AdminWorkbench.tsx` | `ec6ff6b5bdac92bdab8c5a3023021f30188b2586` | 治理总览明确把OwnerReleaseConfirmation独立记录标为未接入/HOLD；作品治理区明确未证实独立记录；没有对应终签操作/回执调用。 |
| `apps/web/lib/admin-governance-tasks.ts` | `2aa6f680d31f068c4d495a4101b1e071475d7633` | Owner队列从control.owner_reviews中读取decision IS NULL记录；仅投影object_type/object_id/decision/reviewed_at，Revision字段为空；不是Owner终签写入服务。 |
| `apps/web/lib/admin-workspaces.ts` | `f44fdc6a4ed6c02d6bad80b0b0be3a3f35516fb2` | Owner队列sourceTables列出control.owner_reviews和control.work_publication_decisions；同一文件也明确Owner Release Confirmation独立记录未证实。队列配置不是业务写入证明。 |
| `apps/web/app/api/admin/governance/actions/route.ts` | `5b743beb997aee8a69d5569e4101ff20ecc176e4` | 接受的源对象包含control.owner_reviews，但动作种类为DISPATCH/OBSERVE/RECEIPT/REREVIEW_DECISION；是通用治理动作记录入口，不是Owner发布终签。 |
| `apps/web/lib/formal-publication-chain.ts` | `4962b42216ca79705d8a575953745875937ab527` | 有formalSubmit、formalDecide、formalPublish、formalWithdraw和待审读取；没有OwnerReleaseConfirmation读写或Receipt服务。 |
| `apps/web/lib/gate-review.ts` | `287b7a3a363892150454408e225d6b4a51103859` | signWorkPublication是Reviewer决定适配，只接受approved/rejected；formal对象调用formalDecide，legacy对象写control.work_publication_decisions。 |
| `apps/web/app/api/governance/gates/decisions/route.ts` | `9a62d5dbb80a61467c3ce78c791025b41481ab3d` | API-062校验Reviewer身份并调用signWorkPublication；不是Owner终签入口。 |
| `apps/web/app/api/admin/submissions/[id]/decision/route.ts` | `92990033134d2f11bf3a1c88493a103a41ee890d` | API-055为Operator兼容入口，不是Reviewer UI调用的API-062，也不是Owner终签入口。 |
| `apps/web/lib/publication.ts` | `324e529f98f4d121082eba9b9b2f0e34ff9d9a83` | Legacy发布路径检查control.work_publication_decisions的approved决定；formal路径调用formalPublish；未见OwnerReleaseConfirmation前置检查。 |

**关键调用关系：**
- Studio精确投稿 → formalSubmit → studio.persist_private_submission_snapshot → SubmissionSnapshot。
- Reviewer审核 → API-062 → signWorkPublication → formalDecide → publication.decide_editorial → publication.editorial_decisions。
- Operator发布 → formalPublish → publication.publish_exact_revision → PublicationSnapshot/PublishedPointer；Legacy路径由publication.ts读取control.work_publication_decisions。
- Owner队列 → admin-governance-tasks只读投影control.owner_reviews；未找到它与正式发布链之间的OwnerReleaseConfirmation写入、读取、Receipt或门禁连接。

### 4.2 数据库对象语义对照

| 对象 | 真实语义/结构 | 是否等价OwnerReleaseConfirmation |
|---|---|---|
| `control.owner_reviews` | run_id、stage、object_type、object_id、decision、note、reviewed_at；没有revision_id、submission_snapshot_id、actor_user_id、authority_ref、policy_version或idempotency_key；当前0行。 | **否。** 通用Owner审核记录/队列源，不具备作品精确版本和投稿快照绑定，也没有独立终签Receipt。 |
| `control.work_publication_decisions` | work_id、revision_id、decision、reviewer、note、reviewed_at；当前8行。 | **否。** 旧作品Reviewer决定。 |
| `publication.editorial_decisions` | work_id、revision_id、submission_snapshot_id、decision、operator_id、operator_role、content_hash、artifact_revision、G5审计引用、rights快照、notes、idempotency_key；当前5行。 | **否。** 正式编辑/Reviewer决定，不是Owner决定。 |
| `control.governance_actions` | 通用DISPATCH/OBSERVE/RECEIPT/REREVIEW_DECISION动作账本，含source_id/object_revision/actor/reason/evidence/idempotency；当前0行。 | **否。** 动作/审计账本不等于Owner终签业务决定，且没有SubmissionSnapshot绑定。 |
| `publication.publication_snapshots` / `publication.published_pointers` | Operator发布快照和当前发布指针；当前分别3行、6行。 | **否。** 发布结果真源不能倒推前置Owner授权。 |

### 4.3 Supabase实际只读核验

项目：mohen-cloud / `fwrhxddcpkibsnmddcfl`；状态ACTIVE_HEALTHY；PostgreSQL 17.11.0.002。读取范围包括所有非系统Schema的表清单及列、相关函数定义、策略/GRANT元数据、迁移账本和相关表计数。

**实际计数：** control.owner_reviews 0；control.work_publication_decisions 8；studio.submission_snapshots 5；publication.editorial_decisions 5；publication.publication_snapshots 3；publication.published_pointers 6。

**对象与函数：**
- 在实际Schema中未发现OwnerReleaseConfirmation专用表、视图或其他专用持久化对象；在相关业务Schema函数清单中未发现OwnerReleaseConfirmation专用读写函数。
- identity.current_actor_is_owner()存在，但它是Owner身份判断辅助函数，不是OwnerReleaseConfirmation决定服务或Receipt。
- control.record_governance_action()允许合格Owner参与通用治理动作记录，但仅写control.governance_actions；动作类型不包含OwnerReleaseConfirmation，不会写入Owner发布决定，也不检查SubmissionSnapshot。
- 实际publication.decide_editorial()绑定work_id/revision_id/submission_snapshot_id、当前G5和权利，并写publication.editorial_decisions；其主体字段为operator_id/operator_role，不是独立Owner确认。
- 实际publication.publish_exact_revision()检查精确WorkRevision、SubmissionSnapshot、最新APPROVED editorial decision、Operator、当前G5和公开展示权利；函数体没有OwnerReleaseConfirmation查询或门禁条件。

**迁移账本限制：** Supabase当前迁移账本共50条。仓库中的`20261114150000_mab_m5_st07_work_revision.sql`、`20261114180000_mab_m5_st08_submission_snapshot.sql`、`20261114190000_mab_m5_st09_editorial_publish_withdraw.sql`未以相同版本号出现在当前账本；但对应的Studio修订、SubmissionSnapshot、EditorialDecision等对象实际存在。故只能确认当前Schema事实，不能仅凭该账本准确归因这些对象由哪次迁移/同步写入。此项标记MIGRATION_PROVENANCE_NOT_VERIFIED，不推断对象不存在，也不尝试修复账本。

### 4.4 证据交叉核验结果

1. 设计层要求独立OwnerReleaseConfirmation；Admin页面把它标为未接入；相关服务没有专用实现；实际数据库没有独立对象/函数。四层证据一致指向独立终签未形成真实闭环。
2. control.owner_reviews虽是Owner队列来源，但其表结构没有精确Revision/SubmissionSnapshot绑定；当前0行；Admin代码只把它读作待办投影。它不能作为已存在的等价真源。
3. control.work_publication_decisions与publication.editorial_decisions是Reviewer/编辑决定；publication.publication_snapshots和published_pointers是Operator发布结果；control.governance_actions是通用动作账本。均不能代替Owner终签。
4. 正式发布数据库函数缺少Owner终签前置条件，是已确认的发布门禁缺口，而非仅页面状态投影缺口。
5. API-062以Reviewer身份进入，但formal决定适配/数据库记录使用operator_id及operator_role=editorial_operator；此处的Reviewer/Operator身份映射需由STC-03在同一职责分离整改中核验，不能将该记录解释为Owner决定。

## 5. 工程缺口分类与处置结论

| 分类 | 判断 | 证据与解释 |
|---|---|---|
| A 已有独立真源、仅未接入 | 不成立 | 当前main相关服务/Route与实际数据库均未发现独立OwnerReleaseConfirmation真源。 |
| B 既有对象存在但语义/绑定不满足 | 成立 | control.owner_reviews、governance_actions等只能承载通用Owner待办/动作；缺精确投稿快照、独立决定身份和完整Receipt。 |
| C 设计依据不充分 | 成立（有限） | 独立责任、对象链和通用字段已有；适用范围、流程顺序、Owner=Creator触发条件及结果语义需最小补充。 |
| D 工程实现缺失 | 成立 | 专用持久化决定、读写服务/Route/UI及publish_exact_revision门禁缺失。 |
| E 证据不足 | 有限保留 | 迁移账本来源归因、未索引/外部存储及真实Owner端到端运行回执仍NOT_VERIFIED；不改变D已确认结论。 |

## 6. 定点整改依据（供后续STC-06原专业责任方使用）

### 6.1 整改目标

在不重建M5、不复制作品/修订/投稿快照/Reviewer/Gate/发布指针的前提下，补齐独立OwnerReleaseConfirmation决定及其可追溯Receipt，并在正式发布链中按Owner最终确认的适用规则实施服务端门禁。

### 6.2 必须复用与禁止重复创建

- 复用publication.works / publication.work_revisions作为作品与正式正文真源；复用studio.work_revisions作为既有Studio封套/关联；复用studio.submission_snapshots作为精确投稿快照。
- 复用publication.editorial_decisions作为正式Reviewer/编辑决定；复用control.gate_audits及既有G4/G5资格真源；复用publication.publication_snapshots、publication.published_pointers、publication.withdrawals作为发布/撤回真源。
- 不把control.owner_reviews改名或直接冒充OwnerReleaseConfirmation；不把control.work_publication_decisions、publication.editorial_decisions、G5、control.governance_actions或Operator发布动作作为Owner终签。
- 不创建第二Work/WorkRevision、第二SubmissionSnapshot、第二ReviewerDecision、第二PublishedPointer或平行发布状态机。

### 6.3 需要补齐的工程落点

1. **持久化决定/Receipt：** 当前证据支持需要一个独立、追加式、不可覆盖的OwnerReleaseConfirmation持久化记录。若本地执行方在完整检查中找到等价的既有持久化服务，应复用；否则由STC-03提出专用对象实现。此处确认的是独立持久化能力缺口，不预设物理表名、Schema或Migration形态。
2. **服务端身份与授权：** 由服务端会话派生真实Owner主体；校验Account/Principal、当前Owner权责、对象Owner/Project范围及授权有效性。客户端不得自报owner_user_id或authority_ref。Owner=Creator可以履行其Owner责任，但不能签Reviewer/Gate。
3. **精确绑定：** 每条确认必须绑定work_id、revision_id及submission_snapshot_id；核对快照确属该作品和该Revision，内容哈希/版本一致。Revision变化后旧确认不得自动继承给新版本。
4. **决定与审计字段：** 继承API_TOOL_CONTRACT §10.5的actor、authority_ref、target object@revision、decision、reason、evidence_refs、policy_version、idempotency_key、timestamp；额外显式关联SubmissionSnapshot。回执必须能从作品、Revision和Snapshot双向追溯。
5. **发布门禁：** 在Owner适用范围和流程顺序经Owner确认后，将有效OwnerReleaseConfirmation检查纳入服务端正式发布事务；不能只在Admin UI隐藏/显示按钮。Owner确认缺失、身份错误、对象/快照不一致、版本失效或授权过期时按确定规则失败关闭。
6. **读写接线：** 补齐Admin作品治理中的Owner确认详情、操作入口、当前状态、回执和刷新读取；Owner队列只作任务发现/投影，不成为第二业务真源。所有成功状态必须来自真实服务端回执。
7. **角色映射：** 单独核验API-062 Reviewer身份到publication.editorial_decisions.operator_id/operator_role的映射；确保Reviewer、Owner、Gate Authority、Operator、Creator职责与数据库审计记录一致。

### 6.4 验收判据

**正向场景：**
- 有效Owner对适用的精确作品Revision及SubmissionSnapshot作出确认，服务端保存不可变记录并返回可追溯Receipt；刷新后能从作品/Revision/快照回读同一记录。
- Owner=Creator时，若适用规则允许其履行Owner责任确认，应记录为OwnerReleaseConfirmation，不生成ReviewerDecision；适用的独立Reviewer/Gate仍按原合同独立处理。
- 同一幂等请求重放返回同一回执，不产生重复决定或重复发布副作用。

**负向场景：**
- 非Owner、Creator自审、Reviewer、Operator、Agent或未授权主体不能冒充Owner终签。
- work_id/revision_id/submission_snapshot_id任一不匹配、快照哈希不一致、Revision已变化、Owner授权失效时拒绝或保持HOLD。
- 缺少适用的Owner确认时，发布服务端门禁拒绝发布；但具体适用条件必须先由设计补充确认，不得由工程实现者推断。
- Owner确认不能使Reviewer/Gate自动通过；Reviewer决定、专业Gate和Operator发布仍分别验证。
- 并发确认、重复请求、网络超时/未知结果须按幂等键和原始Receipt对账；不得重复产生不可逆动作。
- 任何决策均保留Actor、Authority、精确对象/快照、理由、证据、策略版本和时间；不可被后续修改覆盖。

**依赖与责任：**
- 原专业责任：STC-03（Admin治理对象、身份/决策服务、正式发布源端）；STC-06负责后续全平台集成与最终验收，不改变原专业归属。
- 上游：WorkRevision、SubmissionSnapshot、Owner Account/Principal/Authority及当前授权。
- 并行独立条件：ReviewerDecision、G4/G5资格、权利/用途检查。
- 下游：Operator发布、PublicationSnapshot、唯一PublishedPointer、WATCH消费。
- 本报告不创建STC任务号或施工队列；本地执行方接手完整MAB交付后，按STC-06既有体系建立实际任务。

## 7. WP-G1G2-02影响及工作包归属

ADM-004与WP-G1G2-02共享同一WorkRevision → SubmissionSnapshot → ReviewerDecision → OwnerReleaseConfirmation → Gate → PublishedPointer对象链，原专业责任同为STC-03。拆成另一个独立G2工作包会重复分析同一共享对象链，并容易形成两套状态投影。

**处置：将ADM-004作为WP-G1G2-02的独立子项补充，而不是新建独立工作包。**

补充后必须保持以下分项验收：
- STD-D07：作品修订、投稿、审核、发布/撤回状态区分；
- ADM-006：Reviewer退回修改链路；
- ADM-004：OwnerReleaseConfirmation独立决定、精确Revision/Snapshot绑定及发布门禁。

三项共享对象和依赖可交叉引用，但不得合并决定类型或共用同一责任回执。WP-G1G2-02原有结论不被本报告重做或覆盖。

## 8. HOLD / NOT_VERIFIED及后续核验要求

1. **OWNER_DECISION_HOLD：** Owner终签究竟适用于全部发布还是Owner自创作品路径、与Reviewer/Gate的准确顺序、Owner=Creator的具体触发/例外条件、决定结果代码及拒绝/暂缓效果，需补充权威设计后才能冻结发布门禁。
2. **MIGRATION_PROVENANCE_NOT_VERIFIED：** 相关ST-07/08/09源Migration版本号未出现在当前Supabase迁移账本，但对应数据库对象存在；后续本地执行方核对Schema迁移来源与部署记录，不据此重放或修复迁移。
3. **RUNTIME_NOT_VERIFIED：** 本轮只读Schema/函数/元数据核验，没有使用真实Owner账户完成Owner确认、发布阻断/放行、回执持久化和刷新回读；未运行测试/E2E。
4. **SOURCE_SCOPE_LIMIT：** 已对main全仓树定位相关路径，并直接读取关键Admin、治理、Reviewer、发布服务/API及迁移；GitHub代码搜索结果标记incomplete，因此不对任何仓库外或未索引的外部服务作绝对不存在声明。若STC-06接手时发现新的原始服务/数据源，先按语义、精确绑定、身份、Receipt和发布门禁标准判断等价性。
5. **SECURITY_ADVISORY（相邻风险，不扩展ADM-004整改范围）：** Supabase只读工具对11张表返回RLS_DISABLED critical advisory，其中包含studio.work_revisions、studio.submission_snapshots、publication.editorial_decisions、publication.publication_snapshots、publication.withdrawals等。本轮没有修改RLS/GRANT。相关表的直接GRANT只读检查未发现anon/authenticated直接表级授权记录，故不能仅凭该advisory断言这些表当前可被匿名访问；但RLS关闭仍是需由安全专业责任方独立核验的纵深防御问题。

**RLS advisory所附SQL仅供安全责任方审查，未执行；启用RLS前必须先设计并验证策略，不能直接盲目执行：**

```sql
ALTER TABLE "publication"."publication_schedules" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "studio"."work_revisions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "studio"."director_plans" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "control"."artifact_content_columns" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "studio"."submission_snapshots" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "studio"."execution_controls" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "studio"."execution_control_events" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "publication"."editorial_decisions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "publication"."publication_snapshots" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "publication"."withdrawals" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "control"."consumption_blocks" ENABLE ROW LEVEL SECURITY;
```

## 9. 本次收口及G2后续边界

**本次专项完成：**
- 已明确设计依据为部分充分，并列出最小设计增量和必须保留的Owner产品决定项。
- 已通过GitHub main源码和实际Supabase只读Schema/函数/迁移账本核验，确认独立OwnerReleaseConfirmation持久化能力及正式发布门禁存在工程缺口。
- 已区分control.owner_reviews、control.work_publication_decisions、publication.editorial_decisions、control.governance_actions和Operator发布记录的真实语义。
- 已形成可供WP-G1G2-02继承的独立ADM-004工程定点整改依据、原STC责任、依赖和验收判据。
- 未修改代码、数据库、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据或部署；未创建STC-06施工任务。

**G2范围中与ADM-004有关的剩余事项：**
- MAB设计层面：本专项已完成；唯一未闭合的是第8节列明的Owner产品规则澄清和证据限制，不能由技术执行方自行决定。
- 本地工程实施层面：待完整MAB第二、第三阶段交付后，由本地执行方按STC-06既有体系、原STC-03责任施工；本报告不提前派工。
- 真实运行验收层面：Owner确认、Reviewer/Gate独立性、发布门禁、Receipt和刷新回读须在获授权的后续工程批次中实测。
- 本报告不启动其他G2能力、G3工作包、第二阶段全局汇总或第三阶段独立复核。

**最终状态：ADM-004专项追溯与处置依据编制完成；工程缺口已确认；设计适用条件保留OWNER_DECISION_HOLD；真实运行保持NOT_VERIFIED。到此停止。**

## 10. 2026-12-20现行治理复核结论（取代此前Owner待决及默认工程缺口判断）

本节是本专项当前有效结论，优先于此前第1、3、6、8、9节中将OwnerReleaseConfirmation列为当前必需发布门禁、将Owner=Creator视为默认触发条件、或要求Owner决定流程技术细节的表述。此前结论是2026-12-19在Owner/管理岗位关系统一治理前形成的历史审查快照，现按最新权威修正。

### 10.1 现行政策核验

已对照并读取：
- MHKA-00 §2.1：Owner保留项目所有权、管理授权边界、任命/授权及重大治理事项；日常审核、发布、撤回可由获授权管理人员执行。
- SECURITY_ACCESS_CONTRACT §14.2—§14.3：普通作品审核、专业Gate、发布/撤回与Owner明确保留事项分别履责；OwnerReleaseConfirmation仅在有效政策明确保留Owner责任的事项中触发，不是普遍发布前置条件。
- MHKA-02 §15.4、B3 V1.46 §11.6.4 P1、Admin技术规范V1.5 §5/§9.3—§9.5：均采用条件性Owner决定表达，普通内容审核/发布由获授权管理人员依规则执行。
- Owner正式决策MAB_Owner专项产品决策与岗位权责账户治理机制裁决_20261216_V0.1及2026-12-20治理整合成果：没有建立“Owner作为Creator即必须额外终签”的普遍规则。

当前已核验的有效政策没有指定任何具体作品发布场景必须额外触发OwnerReleaseConfirmation。不能把“Owner保留最高治理权”扩张解释为“所有发布均须Owner终签”，也不能由Owner=Creator自动推导额外终签；Creator仍不得自审，Reviewer/Gate/Operator各自履行原有独立职责。

### 10.2 当前工程判断

此前确认的事实仍然成立：截至2026-12-19专项只读快照，未发现OwnerReleaseConfirmation独立服务、专用真源/Receipt或发布函数门禁。但在当前没有政策触发场景的前提下，这不再构成当前普通发布链的工程缺陷或必须整改项。不应为了补齐一个尚无适用政策的条件性机制而新增数据库对象、Route、Receipt或发布阻断逻辑。

control.owner_reviews仍是通用Owner队列投影，不等于OwnerReleaseConfirmation；ReviewerDecision、GateDecision和Operator发布也不得伪装成Owner决定。若未来有效政策正式保留某一具体Owner决定，届时按精确WorkRevision/SubmissionSnapshot、真实Owner身份/授权、决定回执和发布门禁要求开展限定范围设计及工程实施。

### 10.3 O-02至O-05处置

原O-02至O-05涉及Owner终签适用范围、与Reviewer/Gate/Operator顺序、Owner=Creator例外及决定结果语义。这些内容中，流程职责与技术合同应由专业架构依据现行Owner/管理权限/Reviewer/Gate/Operator规则作出判断；已完成判断为：
- 普通发布链：机器前置检查 → 独立Reviewer（按政策适用）→ 专业Gate（按资格/用途适用）→ 获授权Operator发布；审核与发布可按现行政策由同一非作者管理人员分别执行、分别留痕。
- OwnerReleaseConfirmation不在普通发布链默认插入；仅当未来有效政策明确保留某个具体Owner决定时，作为该场景的独立决定，不替代Reviewer/Gate/Operator。
- Owner=Creator仍不得审核自己的作品；不因Owner身份自动触发额外终签，也不得绕过适用Reviewer/Gate。
- 当前未定义OwnerReleaseConfirmation的通用结果代码/状态机，因为当前没有已批准触发场景；不应为未触发机制预先设计一套发布状态机。

O-02至O-05不再是当前Owner待决事项，OWNER_DECISION_HOLD解除。这不是替Owner制定未来保留政策；如Owner未来决定新增具体保留事项，政策本身仍由Owner作出，技术实现由专业责任方据此设计。

### 10.4 当前准出与限制

- ADM-004：READY_WITH_LIMITATIONS（条件性机制已明确）；当前无政策触发场景，无需创建OwnerReleaseConfirmation服务/Receipt/发布门禁。未来新增有效政策时按政策定点补充。
- 原Owner终签服务缺失不再作为当前工程HOLD；历史Schema/迁移账本来源归因及旧快照真实运行状态仅在未来触发具体政策时再判断是否相关，不自动转为当前发布限制。
- ADM-008真实发布/撤回E2E、ADM-031真实Gate签发/撤销E2E及WP-G1-08双Revision/生产映射限制均保持原状态，不受本次判断影响。
- 本次未修改业务代码、数据库、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据、Provider或部署；未启动第三阶段或STC-06施工。

最终处置：ADM-004当前专业设计/治理判断闭环；不再要求Owner回答技术问题；条件性Owner保留机制保留，当前不触发、不施工。
