# 墨痕 MoHen 2.0｜MAB第五步第一阶段步骤1.4｜第二百一十一批 AST-013 同意反馈资产准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 执行依据：PLAN V5.82 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 起始 main HEAD：`e57c27dddbbce5a4c42af5a622f5d0e8053dd4d4`
- 策略总表原始行：288；单项独立核验。
- 分类继承：第5类“工程实现缺陷，但设计依据完整”；本批准入状态为 `HOLD_B3_SECOND_PASS_CONTRACT_CROSS_CHECK_AND_FORMAL_INDEPENDENT_REVIEWER_PENDING`。
- 本批结论：只读准入核验完成；不准入A/B/C实际施工，不授权代码、API、Schema、数据库、权限、Runtime或生产操作。

## 一、原始顺序与设计依据

1. 第209批AST-015为原始行286，第210批AST-001为原始行287；本批严格承接策略总表原始行288 AST-013。不得按能力ID数字顺序重排。
2. 策略总表AST-013分类为第5类，第四步II-2矩阵原始行60（Blob `f9822bbd4ebcf3f0114fe118a06c1cb22baa7e9a`）判定B3设计依据完整；该矩阵保留第二步FE/BE/DATA证据及E2E未验证状态。
3. 当前B3 V1.42 Blob SHA：`7a82f6410396a44193484311eafc095c3b4c95ee`。本能力的直接依据是§19.2.1—§19.2.11（KNO-008/L7参与记录），并结合§3.3 Studio工作面边界、§7—§8证据/验收层级。策略表原有`B3-CL-STUDIO-001`与`B3-CL-ACC-001`保留为共享条款引用，不将其表述为AST-013能力专属条款ID。
4. KALC Blob SHA：`ea96bd0c5519e2f2dd0470f67daf841489ea44d7`；§1、§10—§12、§16、§19明确13类Studio资产、consented_feedback主动同意/可撤回、三维状态、九动作权利词典及研究复用与资格分离。SECURITY_ACCESS_CONTRACT Blob SHA：`98839d2246689c31f6afcf36870119ff75db1802`；§12.2明确PersonalDataGrant为个人数据读取/处理授权唯一Owner、默认DENY，不能替代内容权利或Gate资格。

## 二、当前 main 代码直接核验

### FE：存在明确缺口

- `apps/web/app/studio/desk/ProjectNotebook.tsx` Blob SHA `b3c4b3b30293cf81ecb64b5ec0c8d98ca9538e04`：资产类型选择器仅含research_brief、reading_note、evidence_note、humanistic_insight、relation_hypothesis、spacetime_candidate、research_collection，不含consented_feedback；未提供主动参与提交、逐项同意、可见性/署名选择、历史同意状态及撤回工作流。
- `apps/web/app/studio/StudioWorkbench.tsx` Blob SHA `68369dce2026a6d193e994c1450b97eb5f8b9007`：未发现参与反馈/同意/撤回业务入口。
- 步骤1.2第十一批路径定位报告AST-013段已记录Studio/Personal Space无独立参与反馈/撤回工作面；本次直接回读ProjectNotebook和StudioWorkbench，未发现可替代该入口的现有FE能力。
- 结论：FE不能以通用文本资产表单或Agent建议替代用户主动参与与明确同意。

### BE：有基础守卫和撤回能力，但不等于完整L7合同

- `packages/data-access/src/studio-asset-repository.mjs` Blob SHA `ba22cff59f0da30ebebe5cf904586230bcbdc65b`：
  - `saveRevision`（L268—337）允许consented_feedback；`requireConsentedFeedback`只校验consent=true、withdrawal_allowed=true、非空文本及长度限制。
  - 创建时默认content_state=WORKING、access_state=RESTRICTED、freshness_state=UNKNOWN_DEPENDENCY、validation=UNASSESSED；当前保存入口未接收/校验完整consent_snapshot、terms_hash、purpose/scope/allowed_actions、完整内容权利证据和Reviewer决定。
  - `withdrawFeedback`（L342—390）可对精确当前Revision执行Owner范围撤回，CAS/幂等创建不可变终态修订，九动作denied、ARCHIVED/REVOKED/STALE及CONSENT_WITHDRAWN HOLD，并对历史正文脱敏。此能力应继承，不重复建设。
  - 未发现Reviewer受控复核写入方法，也未发现撤回后对L8候选、D00来源候选、Agent上下文/消费者及下游资格的完整失效传播。
- `apps/web/app/api/studio/assets/route.ts` Blob SHA `3e2720d3648262b4fb322f1cfd5ffd7c409220b8`复用通用资产Route；`apps/web/app/api/studio/assets/withdraw/route.ts` Blob SHA `710523328c0b907aa0dab9c11c9b59a785b35f56`只负责精确资产修订撤回，不构成独立参与审核/下游传播闭环。
- `packages/experience-engine/src/participation-feedback.mjs` Blob SHA `e39a614ae6e754ff8837d2fcb310052008140bcb`仅提供toParticipationEvent、participationToLivingTrace和livingTraceToD01SourceLead纯函数；显式consent=true后返回candidate，不负责事件持久化、撤回账本或失效传播。不得把纯函数转换能力记作Live参与业务闭环。

### DATA：复用底座存在，完整参与语义尚未落地

- `supabase/migrations/20261102105810_mab_studio_assets.sql` Blob SHA `09dff5192c36fee5648c5006c923f428f3e0fac3`已定义studio.asset_heads/asset_revisions、不可变Revision、通用payload、rights_by_action、permission_scope、content/access/freshness及validation字段；不需要另建L7专用Schema/Participation/Consent表。
- 当前Repository创建consented_feedback时没有把B3要求的完整同意快照、范围/用途、九动作权利和审核结果写入相应结构；撤回时才写入终态权利/状态。现有物理字段存在不等于完整数据合同已实现。
- B3 §19.2.7—§19.2.9要求继续复用StudioAssetRevisionV1，保存精确Revision、同意/权利/范围和审计引用；不新建并行真源。

## 三、独立复核状态冲突与准入判断

- B3 V1.42 §19.2.11当前明示：`DESIGN_TARGET_REVISED / SECOND_PASS_CONTRACT_CROSS_CHECK_REQUIRED / FORMAL_INDEPENDENT_REVIEWER_PENDING`；并要求正式Reviewer签署前不得标记独立复核PASS。
- 策略总表AST-013的source_lineage则记载“第二轮独立复核完成；正式独立Reviewer签署PENDING”。两处对第二轮合同交叉核对是否完成的描述不一致。
- 未取得可核验的正式独立Reviewer签署记录，也未发现B3 §19.2.11已更新为完成状态。B3是当前唯一工程施工图册，不能由策略表摘要覆盖其正文状态。
- 因此本批只形成差异清单和阻断结论：`HOLD_B3_SECOND_PASS_CONTRACT_CROSS_CHECK_AND_FORMAL_INDEPENDENT_REVIEWER_PENDING`。不能据第5类分类直接释放B线实际施工。

## 四、待独立复核的候选差异范围（不是本批准入范围）

正式复核完成后，才可按B3原合同重新判断是否释放以下范围：

1. FE：具体对象/研究/地点/体验上下文中的主动参与入口；提交预览；私人保存、研究使用、公开展示、署名/匿名、Provider外传分别明确选择；提交回执、Personal Space历史记录、撤回影响预览与真实回执。
2. BE：完整consent_snapshot/terms_hash、用途/范围/允许动作和内容权利守卫；独立Reviewer的project-scoped GovernanceGrant及不可变复核Revision；撤回后新请求、缓存、Agent上下文、L8/D00候选和下游依赖的可追踪失效。不得复用Owner写入Route代替Reviewer。
3. DATA：继续复用StudioAssetRevisionV1和既有Migration字段；不新增Participation/Consent/LivingTrace/SourceLead平行表；仅在现有对象合同范围内补齐必要payload、权限/状态、审计及失效引用。
4. 用户贡献只能成为研究线索候选，不自动成为Source、Evidence、Entity、Claim或Truth；匿名公共投稿不在当前Owner Project权限模型内，不得扩大范围。

## 五、证据限制与执行边界

- E2E：`NOT_VERIFIED`。策略表所列`tests/e2e/mab-m5-feedback-consent.spec.ts`仅为测试合同定位，本批未执行；不得据此标记PASS。
- 85项历史触发：`NOT_VERIFIED / TRIGGER_UNDETERMINED`；G229：`G_HOLD_RETAINED`；A_G=G。未找到证据不等于事件未发生。
- 本批未运行测试/CI/构建；未连接生产数据库；未执行Migration/RLS/GRANT/Storage/Runtime/Provider/费用/部署；未写入任何用户同意、参与事件、撤回或生产数据。
- 不修改B3、MHKA、专业合同或已签收PDW成果；不解除HOLD/DEFER/NOT_VERIFIED/NOT_RUN/G-HOLD。

## 六、策略总表与状态同步

- 仅填写AST-013原始行288的四个步骤1.4字段；将current_B3_V1_42_location从泛化位置纠正为`§19.2.1—§19.2.11；§3.3；§7—§8`。共享稳定条款ID保留，不伪造能力专属ID。
- 本批准入结果为HOLD，但步骤1.4只读核验已形成正式结果，累计287/308；策略总表21项四字段全空，下一项AST-014（原始行289）。
- PLAN当前状态段、CURRENT、AUTHORITY_INDEX及progress同步；本批不改变其他能力的原始分类、第二步FE/BE/DATA历史记录、85项触发或G229状态。
- 本批文件采用单一原子Git提交并逐文件回读；提交SHA由Git历史确定，不在本报告自引用。
