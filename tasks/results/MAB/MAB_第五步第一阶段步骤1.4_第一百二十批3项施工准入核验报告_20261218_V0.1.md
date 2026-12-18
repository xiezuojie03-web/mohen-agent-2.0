# MAB第五步第一阶段步骤1.4｜第一百二十批 PER-008、PER-010、PER-011 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`40182665fd3683ab444ac2989544de675a8ef20f`
- 执行依据：PLAN V4.85 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：PER-008｜继续体验总览；PER-010｜恢复WATCH体验；PER-011｜恢复Studio相关体验
- 步骤1.4计数：131/308 → 134/308
- 策略总表原始行序下一项：PER-018｜札记创建与编辑

## 1. 本批结论

| 能力 | 独立结论 | 当前准入边界 |
|---|---|---|
| PER-008 继续体验总览 | `ADMIT_B_DEPENDENT_ON_INTEREST_AND_JOURNEY_STC04` | 准入统一ResumeItem索引/API/Registry；等待兴趣和Journey能力完成后实施。 |
| PER-010 恢复WATCH体验 | `HOLD_WATCH_SOURCE_CHECKPOINT_NOT_READY_API081` | WATCH源适配器保持HOLD；API-081未满足Checkpoint/Owner/Revision/device/rights合同。 |
| PER-011 恢复Studio相关体验 | `ADMIT_B_DEPENDENT_ON_STUDIO_CHECKPOINT_OWNER_AND_REVISION_STC04` | 准入条件式Studio源适配器；必须先通过Owner/Project/Revision/Checkpoint/Receipt验证。 |

三项共享PER-008唯一Resume索引/Registry；PER-009/010/011只负责各自源模块适配，不允许建立三套Resume表、API或状态机。源模块拥有Checkpoint及业务状态，Personal Space只存引用、最小摘要、ReturnAnchor和RecoveryAttempt。

## 2. 权威设计依据

- 第四步II-2批次63项能力级B3设计依据矩阵V1.0，Blob `f9822bbd4ebcf3f0114fe118a06c1cb22baa7e9a` CSV-row-17—19：三项均为第5类；FE未实现/部分实现，BE/DATA部分实现，E2E无法验证；85触发状态待核、G229保留。
- B3 V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee` §11.7.10—§11.7.11.6：定义ResumeItem、CheckpointRef、RecoveryContext、RecoveryAttempt、统一API、Registry适配器及恢复前重核Owner/资格/rights。
- API_TOOL_CONTRACT，Blob `f21fdd2c134726bda7adfae4b25fd6a183438942` §10.4：TaskReceipt必须引用checkpoint ref及结果/执行回执；§10.6：WATCH API-081必须有Owner/Revision/device/session scope、chapter/segment、playhead单位、expected_version/idempotency及当前rights/qualification校验；现有API-081仍ENGINEERING_HOLD/NOT_VERIFIED。
- PERSISTENCE_BINDING_CONTRACT，Blob `ba9b1ef96a94f10086bb63821dce52d900ac598b` §6.2：EXP对象及事件由Experience源模块拥有；§6.4：WatchSession唯一作用域和历史行隔离；§6.5：Checkpoint/恢复投影与迁移应用状态未验证时不得推断。
- EXPERIENCE_CONTRACT，Blob `9d001366ffaf8a262abc7883cc5885e0e15bc495` §9.3—§9.4/§10.3：TaskReceipt不替代源Checkpoint；跨面恢复必须显式触发并携精确TypedRef/Revision、purpose/scope、rights/qualification refs和ReturnAnchor，目标端重新核权。
- SECURITY_ACCESS_CONTRACT，Blob `98839d2246689c31f6afcf36870119ff75db1802` §12.1—§12.5：默认DENY、Owner/Project/Grant/consumer/purpose/scope、撤权后阻断恢复。

## 3. 当前main工程证据

### 3.1 Personal Resume总览（PER-008）

- `apps/web/app/personal/components/LiveRegionPanels.tsx`，Blob `7fea4790cae1d43b03c117cc7186879fe2fe7328` L108-L145：LiveResumePanel明确HOLD；无可恢复列表。
- `apps/web/lib/personal-space.ts`，Blob `644e69a3ec579e47c6456db2db24d00a51e37561`：resume service NOT_CONNECTED。
- 当前main没有Personal ResumeItem/RecoveryAttempt API/Repository；现有PersonalSave的BOOKMARK/READ_LATER/FOLLOW不是源模块Checkpoint，不能直接转换成ResumeItem。

### 3.2 WATCH源（PER-010）

- `apps/web/app/api/watch/sessions/route.ts`，Blob `bacbfd73ff4af3a0118d7ab9e1aca0a85075d8f7`：POST/GET按当前登录用户写入/读取work_id、revision_id、playhead；只通过listPublished()核当前发布指针，没有完整watch consumer G5/rights撤权校验，也没有device/session scope、chapter/segment、playhead_unit、expected_version或idempotency。
- 初始迁移`supabase/migrations/202610280950_watch_sessions.sql`，Blob `7d422bab498a70b5f4cbc468d8e2c1cd0c4d8b71`：只有work_id主键和playhead。
- `supabase/migrations/202611020900_kad1_watch_revision_isolation.sql`，Blob `0ad5228266f5226aa89341801e0cce014c15b945`：文件头明确`DESIGN TARGET, NOT APPLIED`；不能把owner/revision隔离目标视为已部署。
- PERSISTENCE_BINDING §6.4和API_TOOL §10.6明确要求补齐Owner/Revision/device scope、chapter/segment、playhead单位、expected_version/idempotency、rights/qualification；API-081当前保持ENGINEERING_HOLD/NOT_VERIFIED。

### 3.3 Studio源（PER-011）

- `supabase/migrations/202610280920_research_tasks.sql`，Blob `1facb2b48a7bc5c22eb72acd17d32f5f6e930d60`：初始research_tasks含checkpoint JSONB，research_events为任务事件表；初始迁移未包含owner_user_id。
- `apps/web/lib/studio-research.ts`，Blob `f0cdf9f3537be2b035af1b469ffbae58a1333a29`：任务checkpoint持久化；resumeResearchTask对原checkpoint做CAS，写入resume_claim_ref/retry_requires_reconciliation并继续处理；特殊理解恢复路径核本人Owner和ACTIVE Project。
- `apps/web/lib/studio/tool-ledger.ts`，Blob `78ad4ea758ef6690de5afe0ae7dce04cb2ab3e05`：StudyAssetReceipt写入独立study_asset_receipts，checkpoint/工具回执由Studio源服务持有。
- `apps/web/app/api/studio/research-tasks/[id]/resume/route.ts`，Blob `888a91a9211c00ef780db2b4dc89206d20c937a9`：使用`guardRoute(params,"public.research_tasks")`；该守卫调用canAccess，允许Operator例外；普通恢复响应只返回`ok/recovered`，没有Personal Resume所需typed CheckpointRef/Revision/Receipt/ReturnAnchor。
- `apps/web/app/api/studio/research-tasks/[id]/status/route.ts`，Blob `1f46a2efbd5b45e49bdc5ab61ef4ff535824a545`：按canAccess读取任务状态，非Personal Resume严格Owner-only适配器。
- 当前Studio项目/任务/WorkRevision与Personal Membership/Grant分别存在，但Personal没有将其关联为权限感知Resume候选的服务。初始迁移与当前代码字段不一致，实际PG/迁移应用状态仍须验证。

## 4. PER-008｜继续体验总览

**结论：** `ADMIT_B_DEPENDENT_ON_INTEREST_AND_JOURNEY_STC04`

1. 在PER-004—PER-007兴趣能力及PER-012—PER-016 Journey能力完成后，建立统一Personal ResumeItem索引、GET/POST列表、单项读取/更新/删除和recover逻辑操作。
2. 建立一个source registry，统一`resolveCheckpoint`、`authorizeRecovery`、`buildRecoveryContext`、`recordRecoveryAttempt`适配器合同；每个来源由源模块提供TypedRef、精确Revision、CheckpointRef和合法ReturnAnchor。
3. ResumeItem只存源引用、最小摘要/下一步、权限/资格快照和RecoveryAttempt；不复制EXP/Studio/WATCH源正文、任务状态、播放媒体或事件历史。
4. 只有已验证的源适配器才能产生可恢复条目；缺适配器、Checkpoint缺失、Revision失效、rights/qualification撤回时显示SOURCE_NOT_READY/RECOVERY_BLOCKED。
5. READ_LATER/BOOKMARK只是个人保存关系，不自动等于Checkpoint或ResumeItem；不能用浏览历史、Demo数据或猜测的task ID创建可恢复项。
6. PER-009/010/011分别负责EXP/WATCH/Studio源适配器；不得创建三套Resume API/表。

## 5. PER-010｜恢复WATCH体验

**结论：** `HOLD_WATCH_SOURCE_CHECKPOINT_NOT_READY_API081`

1. 保留现有WatchSession/PersonalSave真源，不创建Personal副本。
2. 当前playhead读写缺少device/session scope、chapter/segment、playhead_unit、expected_version/idempotency和完整watch consumer G5/rights撤权重核，不能作为Personal Resume Checkpoint。
3. KAD1迁移是DESIGN TARGET NOT APPLIED；在真实Schema/迁移应用状态、Owner/Revision/device隔离、历史LEGACY_UNATTRIBUTED处理及rights/qualification全部通过前，WATCH adapter保持HOLD。
4. 通过后只需让Resume registry引用精确WatchSession/CheckpointRef和ReturnAnchor；不复制媒体或播放正文。

## 6. PER-011｜恢复Studio相关体验

**结论：** `ADMIT_B_DEPENDENT_ON_STUDIO_CHECKPOINT_OWNER_AND_REVISION_STC04`

1. 在PER-008唯一Resume registry中增加Studio adapter，引用Studio ResearchTask/Checkpoint/StudyAssetReceipt和精确WorkRevision；Personal Resume只保存引用、最小摘要、ReturnAnchor和RecoveryAttempt。
2. 现有research_tasks.checkpoint JSONB、research_events、study_asset_receipts可作为源Checkpoint/Receipt候选；不得复制任务prompt、研究结果或Project数据。
3. 启用前必须核验当前Schema/迁移应用状态，确认owner_user_id/Project绑定；适配器必须严格Owner-only，核ACTIVE Project Membership/Grant、WorkRevision、checkpoint event/receipt identity、当前任务状态及恢复结果。
4. 不得直接把允许Operator例外的现有guardRoute当作Personal Owner授权；不得把普通`{ok:true}`响应当作TaskReceipt或恢复成功回执。
5. 通过上述门槛后，复用源模块已有resumeResearchTask/CAS/Receipt，不新建第二套Studio任务Checkpoint真源；若无法证明精确Checkpoint/Revision/Receipt，则显示SOURCE_NOT_READY/RECOVERY_BLOCKED。

## 7. 生产证据状态与限制

- PER-008、PER-010、PER-011第三步85均为`TRIGGER_UNDETERMINED_KEEP_NOT_VERIFIED`；没有能力ID级历史Production证据，不等于事件未发生。
- 三项G229均为`G_HOLD_RETAINED`/`KEEP_G_HOLD_NO_RELEASE`；跨域关系、来源范围和能力级证据未闭合，不得解除。
- 本批不制造生产行为/事件/数据，不以当前测试/Demo替代历史触发，不重复生产测试。
- 仅本地隔离PG/Live实现范围；不应用生产Migration，不改生产Schema/RLS/GRANT，不访问生产DB/Storage，不执行生产HTTP/Runtime，不部署。

## 8. 最终结论与下一项

- PER-008准入B线依赖任务；PER-010 WATCH adapter保持HOLD；PER-011 Studio adapter为条件式B线准入。
- 三项共享一个Resume索引/Registry；源模块拥有Checkpoint；Personal Space只保存引用与最小恢复摘要。
- 步骤1.4累计134/308；下一项严格按策略总表原始行序为PER-018｜札记创建与编辑。
