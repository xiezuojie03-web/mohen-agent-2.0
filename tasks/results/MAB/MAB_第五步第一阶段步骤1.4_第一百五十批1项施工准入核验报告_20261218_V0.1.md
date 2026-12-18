# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百五十批 STD-D08 交付后继续研究施工准入核验报告

> 日期：2026-12-18（UTC+8）｜仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`  
> 本报告为准入核验，不表示交付后继续研究的真实Live闭环已实现。

## 一、任务与基线

- 唯一施工依据：PLAN V5.15 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5。
- 起始main HEAD：`d4e5282d638eb82c26ff83aad75216ad21f8c913`。
- 能力：`STD-D08｜交付后继续研究`；原始策略表上一项STD-C13已完成，本项第150批；下一项`STD-R15｜研究暂停、继续和补证`。
- 计数：169/308 → 170/308。

## 二、设计依据与A线补充

- B3 V1.42：B3-CL-STUDIO-001、B3-CL-RUNTIME-001、B3-CL-ACC-001；§11.5.11.3 B/E、§11.5.11.4五阶段/M5映射、§11.5.11.7；KALC、EXPERIENCE_CONTRACT、AGENT_CONTRACT、PERSISTENCE_BINDING_CONTRACT。
- B3明确研究阶段可继续/补充/暂停/恢复；交付阶段可返回研究补证。B3尚未完整定义“已交付精确WorkRevision→同Project新ResearchTask”的父子关系、上下文快照、回执与旧交付保护，因此补充A线最小语义契约。
- **补充契约：** 用户从精确已交付WorkRevision发起继续研究；创建同一Project下的新ResearchTask和新brief，显式保存origin WorkRevision/RevisionNo/ContentHash、来源与权利引用、DirectorPlan/研究快照、证据边界及未解决缺口摘要。新研究只产生新的ResearchTask/Event/AssetRevision；旧WorkRevision与PublishedPointer保持不变。后续是否将新发现纳入作品必须由用户另行确认并创建新WorkRevision，不得自动覆盖旧交付。
- 新任务必须重新执行当前Session、Owner/Project、SourceVersion、rights、资格和U1确认；旧任务的U1/U2/G0-G5不自动继承。

## 三、当前main工程事实

### FE｜部分实现/未接入

- `StudioWorkbench.tsx` Blob `68369dce2026a6d193e994c1450b97eb5f8b9007`资产抽屉明确说明13类资产只读投影尚未接入，不列出资产条目。
- 当前Studio没有从精确已交付WorkRevision创建后续ResearchTask的可见入口、上下文摘要和创建回执。
- `WatchResumeCard.tsx` Blob `31d4abf33d004078fcaee8e0f46171754a738e5e`的“继续体验”仅针对当前DemoSession内观看过的作品/章节；注释明确Live观看进度仍HOLD，且与Personal Space Resume不同。它不是交付后继续研究。
- 现有`continueResearch/resume`行为是恢复同一个HOLD ResearchTask，不是从已交付作品发起一个新的研究任务；两者不能混淆。

### BE｜有新任务创建能力，但无交付续研编排

- `POST /api/studio/research-tasks` Blob `3f525a7497bc1ac3ff3adea8deac8a291ae24311`可创建新ResearchTask，要求project_id与idempotency_key，work_id可选；若提供work_id，仅调用`canAccess("publication.works", workId,...)`，不绑定精确M5 WorkRevision。
- `createResearchTask()`位于`apps/web/lib/studio-research.ts` Blob `f0cdf9f3537be2b035af1b469ffbae58a1333a29`，request_hash包含owner/project/prompt/topic/work_id/projectScope；checkpoint保存work_id与Studio brief refs，但没有origin_work_revision_id、origin_revision_no、origin_content_hash、parent delivery context或已交付证据边界快照。
- `POST /api/studio/research-tasks/[id]/resume` Blob `888a91a9211c00ef780db2b4dc89206d20c937a9`仅恢复同一个HOLD任务，不创建新的子任务。
- `POST/GET /api/studio/assets` Blob `3e2720d3648262b4fb322f1cfd5ffd7c409220b8`具备项目资产读取/保存入口，但没有交付版本到新研究任务的完整编排。
- `createResearchTask`先持久化research_brief，ST-04正式生产仍需Creator显式决定；该职责边界应保留。

### DATA｜基础载体存在，续研关系缺失

- `public.research_tasks.checkpoint JSONB`和`public.research_events`可保存新任务的来源上下文与事件；taskId采用idempotencyKey，request_hash防止重放参数漂移。
- `studio.projects`与`studio.asset_heads/asset_revisions`支持项目隔离、不可变资产Revision、source_refs、dependency_refs、origin_task_id和origin_task_snapshot；可承载新研究brief及后续证据资产。
- M5 `studio.work_revisions`保存精确WorkRevision、content_hash、source_and_rights_refs、DirectorPlan依赖和G5资格；但现有research task创建接口没有将其精确revision绑定到新任务。
- 当前数据模型可用现有JSONB/typed refs表达continuation origin，不需要新增parent_task列或新Project/Task表；但必须保持旧交付WorkRevision/PublishedPointer不变。

### E2E｜无法验证

- `tests/data-production/studio-assets.integration.mjs` Blob `933d59ebf60b86598a5ecb6a7fcaabde819a4272`覆盖私有AssetRevision/Owner隔离；`tests/unit/studio-research-read.test.ts`、`tests/integration/research-resume.integration.ts`覆盖研究读取/任务恢复。
- 未发现“从精确已交付WorkRevision创建同Project新ResearchTask、继承来源/证据边界引用、创建新brief、保留旧交付指针、后续新WorkRevision”的端到端证据。本批未运行测试，保持NOT_VERIFIED。

## 四、施工准入结论

**准入A线补充续研上下文契约 + B线FE/BE接入现有ResearchTask/Asset/Event体系；不新增Schema。**

1. 交付页对精确WorkRevision显示“继续研究”；动作必须由用户明确发起，并展示将继承的项目、交付版本、研究快照、来源/权利引用、证据边界和未解决缺口摘要。
2. 服务端从M5唯一WorkRevision真源读取精确origin revision，校验Owner/Project、交付状态、Revision身份及当前访问权；客户端不得自行声明交付版本或证据范围。
3. 扩展现有`POST /api/studio/research-tasks`或等价受控入口，保存origin_work_revision_id、revision_no、content_hash、source_and_rights_refs、research_snapshot_hash、DirectorPlan ref、gap/evidence boundary refs到checkpoint/brief asset；request_hash/idempotency必须包含origin revision。
4. 创建新的ResearchTask、research_brief AssetRevision和continuation-created事件；新任务与旧任务独立，使用同一Project，不创建平行Project。
5. 新研究新增的Source/SourceVersion/Claim/Evidence等写为新AssetRevision/ResearchEvent，精确引用原WorkRevision；不得覆盖旧WorkRevision或PublishedPointer。
6. 新研究完成后，只有用户另行审查、确认并走现有认识/创作流程，才可生成新的WorkRevision；不自动合并、不自动提交、不自动发布。
7. U1、U2、G0-G5、Rights、SourceVersion和专业资格全部重新按当前状态核验；旧许可/旧PASS仅为历史证据，不是当前授权。
8. FE显示新任务TaskReceipt、原交付来源链接和当前合法下一步；Watch“继续体验”与Resume已有HOLD任务保持独立。

## 五、不准入与限制

- 不把Watch继续观看、DemoSession Resume或Resume同一HOLD任务当作交付后续研。
- 不自动改写旧作品、旧WorkRevision、SubmissionSnapshot或PublishedPointer；不把新发现自动变成已确认史实。
- 不创建第二Project/ResearchTask/Asset真源，不新增Schema/Migration/列；复用现有checkpoint、research_events和AssetRevision。
- 不以旧work_id代替精确WorkRevision；不因旧来源曾可用而跳过当前rights/SourceVersion检查。
- 本批不执行测试、生产查询/写入、Gate、Runtime、Provider或部署；85 NOT_VERIFIED、G229 G_HOLD_RETAINED及其他HOLD/DEFER继续。

## 六、本批记录与下一项

- 本批为只读准入核验；未修改源码、Migration、数据库、权限或交付数据。
- 准入状态：`ADMIT_A_LINE_POST_DELIVERY_CONTINUATION_CONTRACT_AND_B_LINE_REUSE_EXISTING_TASK_ASSET_EVENTS; NO_NEW_SCHEMA; KEEP_E2E_NOT_VERIFIED; KEEP_85_NOT_VERIFIED; KEEP_G229_G_HOLD`。
- 计数：170/308。
- 下一项：`STD-R15｜研究暂停、继续和补证`（唯一策略表原始顺序）。
- 报告路径：`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百五十批1项施工准入核验报告_20261218_V0.1.md`。
