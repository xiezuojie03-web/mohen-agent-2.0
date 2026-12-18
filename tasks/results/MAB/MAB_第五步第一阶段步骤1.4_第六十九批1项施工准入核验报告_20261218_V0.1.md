# MAB第五步第一阶段步骤1.4｜第六十九批 KNO-008 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0
- 分支：main
- 起始HEAD：968b50b990b27b70c44222d42fb18da580f811ea
- 执行依据：PLAN V4.32 §4.2；TASK_EXECUTION_PROTOCOL V0.5
- 能力：KNO-008｜L7参与记录
- 批次类型：单项独立核验（B线工程整改候选；专业复核未签）
- 步骤1.4计数：75/308 → 76/308
- 策略总表原始行序下一项：KNO-009｜L8活态文化新痕迹

## 1. 核验结论

**HOLD_FORMAL_INDEPENDENT_REVIEWER_PENDING_KEEP_B_REMEDIATION_REQUIREMENT**

KNO-008当前分类为第5类“工程实现缺陷、设计依据完整”，B线整改范围已经明确；但B3 V1.42 §19.2.11的设计修订状态仍为DESIGN_TARGET_REVISED / SECOND_PASS_CONTRACT_CROSS_CHECK_REQUIRED / FORMAL_INDEPENDENT_REVIEWER_PENDING。PLAN §4.2步骤1.4要求核验专业复核，且B3明确正式Reviewer签署前不得标记独立复核PASS。因此本批**不释放B线工程施工**，保留B线候选整改要求，等待正式独立Reviewer完成第二轮合同交叉核对并签署后，再对本项重新判定准入。

本结论不是重新判定设计缺项，也不是否认B3已形成的完整L7合同；是严格区分“设计合同已形成”“正式独立复核未签”“工程施工尚未准入”三个状态。

## 2. 现有设计依据与Owner边界

- 唯一策略总表：tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv，Blob 26a55c60edf54b6c2e5a8d28d819eb72415bfa44；KNO-008当前为第5类，B线候选；正式Reviewer签署仍PENDING。
- 唯一B3 V1.42：tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md，Blob 7a82f6410396a44193484311eafc095c3b4c95ee，§19.2（L7参与记录）；其中§19.2.11明确第二轮交叉核对及正式Reviewer待签。
- Owner正式决策：MAB-OWNER-PD-20261216-01，tasks/results/MAB/MAB_Owner专项产品决策与岗位权责账户治理机制裁决_20261216_V0.1.md，Blob 6f556dd6dba9ce815373b47a8d5ec3e0b48ca25b；本项在既有产品政策内执行，不新增Owner决策。
- 既有唯一权利动作词典：packages/data-access/src/rights-actions.mjs，Blob 2b83bb95632da5decb016542dfe9dfb032e58eb2；九动作、四种取值，缺失/unknown/restricted/denied均不得放行。
- 既有StudioAssetRevision持久化基线：supabase/migrations/20261102105810_mab_studio_assets.sql，Blob 09dff5192c36fee5648c5006c923f428f3e0fac3；Studio asset_kind已包含consented_feedback，使用不可变asset_revisions，不新建L7专用Schema/Participation表/Consent表。

## 3. 当前main直接代码与数据证据

### 3.1 FE：没有L7 Live参与工作面

- Personal Space页面与组件存在，但个人演示子树apps/web/app/lib/personal/demo-personal-session.ts，Blob 403edd18f28bc7dd1e5d9a17ced4f8f55f1fb293明确只使用统一DemoSession/sessionStorage；不可作为Live L7参与入口或生产持久化证据。
- 当前没有针对OBSERVATION、RECORD、CONTRIBUTION、WALK、ORAL_HISTORY、CURATION_INTENT六类L7主动参与的Live提交/查看/同意预览/审核状态/撤回工作流界面。
- L6 Trail、播放、浏览、收藏、SAVE_INSIGHT及Personal Demo均不得改名或推断为L7参与记录。

### 3.2 BE：存在通用Studio Asset与撤回能力，但L7业务闭环缺失

- packages/experience-engine/src/participation-feedback.mjs，Blob e39a614ae6e754ff8837d2fcb310052008140bcb：只有toParticipationEvent、participationToLivingTrace、livingTraceToD01SourceLead纯函数；同意仅为布尔参数，不执行身份、条款版本、动作权利、Reviewer或持久化。
- packages/data-access/src/studio-asset-repository.mjs，Blob ba22cff59f0da30ebebe5cf904586230bcbdc65b：支持consented_feedback asset kind及StudioAssetRevision不可变版本；requireConsentedFeedback只校验consent=true、withdrawal_allowed=true、非空文本且不超过10000字符，没有完整consent_snapshot/terms_hash/purpose/scope/allowed_actions/visibility/attribution验证。
- apps/web/app/api/studio/assets/route.ts，Blob 3e2720d3648262b4fb322f1cfd5ffd7c409220b8：是Owner私有Studio Asset通用读写入口，不是完整L7参与审核服务。
- apps/web/app/api/studio/assets/withdraw/route.ts，Blob 710523328c0b907aa0dab9c11c9b59a785b35f56：已有Owner对精确consented_feedback Revision的撤回API；withdrawFeedback创建不可变、幂等、CAS终态修订并将九动作全部denied，但尚未接通Reviewer审核和P08下游失效传播。
- 当前未发现recordConsentedFeedbackReview及按asset/project/purpose/action范围验证的Reviewer受控写入Route；不能用Owner写入或全局Operator角色代替。

### 3.3 DATA：StudioAssetRevision底座存在，L7同意/审核/撤回闭环不完整

- studio.asset_heads.asset_kind包含consented_feedback；studio.asset_revisions已有asset_id/revision_id/revision_no/supersedes_revision_id/content_hash/source_refs/dependency_refs/rights_by_action/permission_scope/validation/idempotency_key等通用字段，可作为唯一Revision真源。
- 迁移默认rights_by_action仍是旧六动作示例；packages/data-access/src/rights-actions.mjs已有九动作规范词典。saveRevision当前没有要求并验证九动作全量ConsentSnapshot；withdrawFeedback撤回修订会将九动作全部denied。
- Personal Principal/Grant/Audit底座存在，但PersonalDataGrant、ParticipationConsent、ContentRights三层不可互相替代；不得为KNO-008另建第二Grant/Consent/Participation数据真源。
- 目前没有完整ConsentVersion/terms_hash/ConsentReceipt、Reviewer Grant/Decision/Audit、撤回P08 invalidation_events及下游影响闭包的L7关联持久化与可回读链。

### 3.4 E2E：无法验证

- 已有Studio Asset Repository/Route、Personal Space及M5 feedback-consent测试定义；本批未运行测试，也未取得两个真实用户隔离、完整同意、九动作负例、Reviewer对象授权、撤回后Agent/缓存/公开投影阻断及D00/G0隔离的真实E2E日志。
- G229=G_HOLD_RETAINED保持；不因本项设计合同形成或步骤1.4核验而解除任何第三步生产HOLD。

## 4. B线候选整改范围（当前不释放施工）

正式Reviewer签署后，按B3 §19.2执行以下定点整改；当前仅登记范围，不授权实施：

| 层 | 候选整改要求 | 必须验收 |
|---|---|---|
| FE-1 | 在具体对象/研究/地点/体验上下文提供六类主动参与入口；定位/音视频/身份等不得自动采集。 | 用户主动触发；明确展示对象Revision、提交内容、用途/范围、可见性、署名、审核、保留与撤回。 |
| FE-2 | Personal Space展示本人提交、精确同意版本、审核结果、公开状态与撤回回执。 | 只读本人授权记录；无Demo数据冒充Live；无公开贡献者社交功能。 |
| BE-1 | 扩展现有saveRevision守卫，验证consent_version、terms_hash、purpose、scope、allowed_actions九动作、visibility、attribution、rights evidence及服务端Principal。 | consent_snapshot嵌入不可变payload并由content_hash绑定；默认PRIVATE；无明确授权失败关闭。 |
| BE-2 | 增加受控Reviewer写入方法/Route，复用identity.governance_grants，按Project/asset_kind/asset_id/participation_review/动作范围授权。 | Reviewer与提交者/Owner/Operator分离；只创建新Revision；记录decision/reason/evidence/rule_version；Reviewer不签G0—G5。 |
| BE-3 | 将撤回终态Revision接入既有P08精准失效闭包。 | 先阻断受影响消费，再触发下游D00候选、读取、Evidence、Agent上下文和公开投影定向重审；未知依赖BLOCKED；旧审计保留。 |
| DATA-1 | 复用consented_feedback与StudioAssetRevisionV1扩展payload/permission_scope/rights_by_action/validation/provenance。 | 不新增L7 Participation/Consent/Event专表；ConsentSnapshot、ContentRights、PersonalDataGrant分层。 |
| DATA-2 | 复用现有Revision、幂等键、CAS、事件/审计与P08 invalidation_events。 | 提交/审核/撤回可按Principal、Project、asset/revision、ConsentReceipt、Reviewer Grant、correlation_id回放。 |
| E2E-1 | 两个真实认证用户的正负向、审核、撤回和下游失效旅程。 | A不能读取/改写/撤回B；无/过期/错范围同意拒绝；未授权Provider/公开/下载/再分发拒绝；撤回后新消费阻断；L8仅进入D00候选，G0独立裁决。 |

## 5. 准入判断与解锁条件

**当前状态：HOLD_FORMAL_INDEPENDENT_REVIEWER_PENDING。**

解锁条件：

1. 正式独立Reviewer完成B3 V1.42 §19.2第二轮合同交叉核对，逐项审查ParticipationRecord、ConsentSnapshot、九动作权利、Reviewer对象授权、withdrawFeedback/P08传播、D00/G0隔离及负例。
2. Reviewer以独立身份正式签署结论；不能由本项Producer、Owner或Operator代签。
3. 将正式签署及未决项写回权威记录后，重新执行KNO-008步骤1.4准入判断；只有专业复核条件满足后，才可释放B线FE/BE/DATA定点施工。
4. 不新增Owner决策；若未来要求跨Owner公共投稿或超出现有Owner-only Project模型，须另行提交Owner决策。

**保持限制：** 不实施代码/数据库/权限/Storage/Provider/部署；不新增L7专用表、Consent表或平行API；不把L7状态写成L0 Source、L2 Evidence、L3 Claim或Truth；KNO-009只可作为D00候选输入，必须独立G0准入。

## 6. 自检

- [x] 复核B3当前§19.2，不沿用历史旧分类。
- [x] 识别B线工程缺陷，但未将正式独立Reviewer待签误写成PASS。
- [x] 对照当前main区分纯函数、通用Studio Asset、撤回API、持久化与缺失的L7业务闭环。
- [x] 保留Owner-only Project边界及G229=G_HOLD_RETAINED。
- [x] 未修改应用代码、数据库、权限、Storage、Runtime、Provider或部署。
