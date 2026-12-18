# MAB第五步第一阶段步骤1.4｜第二百二十批 XWK-010 Personal→来源工作面 Resume 分类纠偏与Checkpoint适配器B线准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 起始main HEAD：`39732f96a0da426b6db3d8fd7499f5b8e01816e3`
- 唯一施工计划：PLAN V5.91 §4.2第一阶段步骤1.4
- 执行协议：TASK_EXECUTION_PROTOCOL V0.5；AUTHORITY_INDEX §4.4
- 策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，写入前Blob SHA `360469979f45bf6e1dbe3b6946a693464c83b3ab`
- B3唯一施工图：V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`

## 1. 本批对象与顺序
- 严格承接第二百一十九批XWK-007（策略总表原始行296）。
- 本批唯一对象：XWK-010｜Personal Space→来源工作面（策略总表原始行297）。
- 下一项按原始策略行序为XWK-012（原始行298）；不得按能力ID数字顺序重排。
- 本批只做分类证据校准与B线施工准入要求，不实施代码、API、Schema、Migration、RLS/GRANT、Storage、Runtime、生产数据或部署变更。

## 2. 当前B3 V1.42直接设计依据

### 2.1 P-03不是只有主题相似，而是直接Resume合同
当前B3 V1.42 §11.7.1正式定义P-03｜兴趣证据、Resume、Journey、收藏与札记，并明确其责任归STC-04；C-05仅为WATCH↔Personal端到端连接，不能替代P-03通用Resume。

§11.7.11.2—.6已提供完整工程合同：
- 数据模型：`personal.resume_items`含principal_id、source_surface、source_type/source_id/source_revision、checkpoint_ref、focus_ref、recovery_summary、next_step、return_anchor、resume_status、last_recovered_at、row_version及生命周期字段；Resume只存源Checkpoint引用/精确Revision/最小摘要，不复制源模块业务状态。
- API：GET/POST /api/personal/resume；GET/PATCH/DELETE /api/personal/resume/[resumeItemId]；POST /api/personal/resume/[resumeItemId]/recover。创建必须含source_surface、TypedRef精确Revision、checkpoint_ref、focus_ref、recovery_summary、next_step、return_anchor；恢复返回READY或BLOCKED及reason/ReturnAnchor。
- Repository/API/Registry：明确目标文件packages/data-access/src/personal-experience-repository.mjs、apps/web/lib/personal-experience-api.ts、apps/web/lib/personal-resume-source-registry.ts；复用现有personal-api.ts、createAppTransaction、identity.current_app_principal_id()及personal.write_receipts，不改写G1—G3。
- 源模块Checkpoint适配器：resolveCheckpoint、authorizeRecovery、buildRecoveryContext、recordRecoveryAttempt；每次恢复重验Owner/Principal、Project/Membership、Grant、consumer/purpose/scope、Revision、资格、rights和撤权。
- 安全与生命周期：匿名/跨Owner/伪造Owner/Grant撤回/Revision失效等拒绝；源失效保留个人记录但阻断恢复；幂等、CAS、UNKNOWN_COMMIT_RESULT及Receipt均有定义。
- 施工顺序与验收：先只读预检、再本地隔离PG、再Repository/API/Registry/Live ViewModel、最后单元/隔离PG/HTTP/浏览器测试；不得在本地施工阶段应用生产库。

### 2.2 分类纠偏
第四步2026-12-15分类文件第130行将XWK-010列为第7类，理由是未完成能力级B3条款/关系定位。当前B3 V1.42已存在P-03直接Resume合同及§11.7.11.2—.6完整模型/API/源适配器/权限/验收设计，故原第7类“设计依据不足”的理由已过时。

按分类标准V0.5，第5类适用于设计依据完整但工程实现缺失。本项Live Resume当前未接通，且B3明确列出待新增Repository/API/Registry与resume_items目标模型，故纠正为第5类。注意：C-05仅覆盖WATCH↔Personal，不作为本项通用Resume的替代设计依据。

分类统计调整为36/3/0/42/174/15/38；步骤1.3历史统计36/3/0/41/172/15/41保留。

## 3. 当前main工程证据

| 层 | 当前main路径与Blob SHA | 核验事实 |
|---|---|---|
| FE | `apps/web/app/personal/PersonalSpaceWorkbench.tsx` `c9028c9c460d20bc3581cd1ec7f433fffce2feff` | Live顺序读取principal/saves/collections/action-notes/tags/grants；没有Resume服务读取。 |
| FE | `apps/web/app/personal/components/LiveRegionPanels.tsx` `7fea4790cae1d43b03c117cc7186879fe2fe7328` | LiveResumePanel明确显示服务未接入HOLD；要求TypedRef/精确Revision/Checkpoint/下一步/目标工作面/ReturnAnchor及目标端重新核权，不伪造恢复项。 |
| BE既有 | `apps/web/app/api/personal/saves/route.ts` `4ef4208d9227bad5106061dbf11199247a14a8c0` | 仅为G3 PersonalSave；可信Session、拒绝Owner override、解析TypedRef、精确Revision、幂等Receipt。 |
| BE既有 | `apps/web/lib/personal-api.ts` `dab1d3f3224b5761745cd582a53c092a687d0020` | 可复用Session→Principal/no-store/TypedRef/错误映射边界。 |
| BE既有 | `packages/data-access/src/personal-objects-repository.mjs` `ec51fbb6d084a3d3e49928978c55ec4bf94a8121` | G1—G3 Personal对象Repository存在；不包含Resume索引/Checkpoint Registry。 |
| DATA既有 | `supabase/migrations/20261208122000_personal_03_personal_objects.sql` `726f47421163edf363959e5bc9df0ef78dc84fbc` | G3 typed_ref_registry/saves/collections/action_notes/tags；没有personal.resume_items。 |

B3定义的P-03目标文件当前main不存在：`apps/web/app/api/personal/resume/route.ts`、`apps/web/app/api/personal/resume/[resumeItemId]/recover/route.ts`、`packages/data-access/src/personal-experience-repository.mjs`、`apps/web/lib/personal-experience-api.ts`、`apps/web/lib/personal-resume-source-registry.ts`均经当前main定点读取返回NOT_FOUND。该事实与LiveResumePanel HOLD一致，不推断为生产失败。

## 4. B线定点整改要求

1. 只针对XWK-010补齐Resume索引与恢复服务；不扩展到兴趣、Journey或Agent候选。
2. 按B3 §11.7.11.2实现`personal.resume_items`及必要追加事件；按§11.7.11.3建立Repository/API/SourceRegistry，复用G1—G3身份、Principal、事务、幂等Receipt和CAS。
3. Resume记录必须含source_surface、source_type/source_id/source_revision、checkpoint_ref、focus_ref、recovery_summary、next_step、return_anchor；不复制源正文、EXP Trail或WATCH playhead。
4. Registry必须实现resolveCheckpoint、authorizeRecovery、buildRecoveryContext、recordRecoveryAttempt；每次恢复逐项重验Owner/Principal/Project/Membership/Grant/consumer/purpose/scope/Revision/G5/rights/撤权。
5. 仅启用已由当前源码与隔离测试证明有Checkpoint读取/恢复服务的来源：
   - HOME卡片、浏览历史、浏览器URL不是Checkpoint；
   - Studio仅在M5已有Checkpoint/TaskReceipt可授权解析时启用；
   - EXP仅在正式Session/Checkpoint服务通过后启用；
   - WATCH待STC-05 API-081/Watch服务通过后启用，禁止直连public.watch_sessions。
6. 缺适配器/资格/权利时返回SOURCE_NOT_READY/BLOCKED，不伪造成功；撤权或Revision失效后不恢复旧内容。
7. 新Migration只在隔离PG实施并完成RLS/GRANT/约束/回滚测试；生产Schema/权限/Runtime仍需独立专业授权。

## 5. 准入结论与限制
- 分类：第7类→第5类（依据当前B3 V1.42直接P-03合同纠偏）。
- 准入：`BLINE_ADMIT_PERSONAL_RESUME_SERVICE_AND_CHECKPOINT_ADAPTER_REQUIREMENTS_ONLY`。
- 仅准入Resume服务/数据模型/API/Repository/Registry/逐源Checkpoint适配器的定点整改要求；不授权代码、Schema/Migration、RLS/GRANT、Runtime、生产数据、Provider或部署实施。
- G229保持G_HOLD_RETAINED；A_G=G；H-09/H-10/H-14/H-15保持；所有未通过源适配器验证的来源继续BLOCKED/SOURCE_NOT_READY。
- 本批未运行测试、CI、构建、隔离PG或生产请求。

## 6. 本批结果
- 步骤1.4正式累计：296/308（含准入HOLD/部分准入结果）。
- 四字段全空：11项；部分写入：0。
- 当前下一项：XWK-012（策略总表原始行298）。
- 本批不代表Live Personal Resume已实现，不解除任何HOLD/DEFER/NOT_VERIFIED。
