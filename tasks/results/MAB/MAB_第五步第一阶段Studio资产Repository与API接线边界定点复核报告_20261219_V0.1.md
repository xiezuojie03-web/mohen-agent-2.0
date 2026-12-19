# MAB第五步第一阶段｜Studio资产Repository与API接线边界定点复核报告

日期：2026-12-19（UTC+8）
仓库：`xiezuojie03-web/mohen-agent-2.0` / `main`
审查基线HEAD：`f0a79309396b2802ae957b7f1761fd851c68dedb`
范围：对StudioWorkbench 32项能力中的资产持久化/复用组（STD-R12、STD-R16、STD-C14）补充核对Repository、API Route、事务身份与UI调用关系。只读，不修改代码/数据库/权限/部署，不执行第二阶段施工。

## 1. 结论

**不能把“Studio资产能力完全没有API”作为结论。** 当前main已存在13类资产Repository及Studio Assets API Route，且Route通过带Owner身份的事务调用Repository；但StudioWorkbench UI没有调用该API，资产抽屉明确显示“本工作面当前未接入该只读投影”。因此当前状态应拆分为：

- Repository：存在，支持13类资产类型、不可变Revision、引用解析、UseEvent与撤回等数据能力；
- API：存在，提供私有资产列表/浏览/历史/引用/使用记录/修订读取及保存、撤回入口；
- 事务身份：使用session token，显式`SET LOCAL ROLE mohen_app_runtime`，设置`mohen.session_token`并读取`control.current_app_user_id()`；
- StudioWorkbench UI：未调用`/api/studio/assets`，资产抽屉没有接入该只读投影；
- 生产验证：本次未执行真实用户端到端资产浏览/选择/复用；隔离集成测试不等于生产PASS。

因此STD-R12、STD-R16、STD-C14不能因Repository/API存在而标记Studio前端能力完成，也不能把资产抽屉简单归为“后端没有API”。

## 2. 当前main源码证据

| 文件 | Blob SHA | 证据 |
|---|---|---|
| `apps/web/app/api/studio/assets/route.ts` | `3e2720d3648262b4fb322f1cfd5ffd7c409220b8` | GET支持私有列表、browse、history、references、use_events、revision读取；POST保存资产修订 |
| `apps/web/app/api/studio/assets/withdraw/route.ts` | `710523328c0b907aa0dab9c11c9b59a785b35f56` | Owner授权撤回consented_feedback精确修订 |
| `packages/data-access/src/studio-asset-repository.mjs` | `ba22cff59f0da30ebebe5cf904586230bcbdc65b` | 13类kind、引用解析、rights action、不可变Revision与UseEvent |
| `packages/data-access/src/app-transaction.mjs` | `bd3b494ab58471d633a97f43a131475f8d3235b5` | begin→SET LOCAL ROLE mohen_app_runtime→设置session token→current_app_user_id→业务操作→commit |
| `apps/web/app/studio/StudioWorkbench.tsx` | `68369dce2026a6d193e994c1450b97eb5f8b9007` | UI源码不包含`/api/studio/assets`调用；资产抽屉明确声明未接入只读投影 |

## 3. API与Repository的真实范围

### 3.1 GET读取

`GET /api/studio/assets`要求有效Session，设置`cache-control: no-store`，并根据query参数提供：
- `project_id`：列出项目资产；
- `browse=1`：按kind、关键词、cursor、limit浏览；
- `history=1`：读取指定project+asset历史修订；
- `references=1`：读取精确revision的引用报告；
- `use_events=1`：读取指定revision使用事件；
- `revision_id`：读取指定asset_id对应的精确Revision。

GET注释与实现使用Owner RLS和精确Project/Asset绑定；调用链通过`studioAssetStore`和`signDatabaseSessionToken(session)`进入Repository。

### 3.2 POST写入与撤回

- POST只接受`origin_kind=human`或未提供该字段；使用project_id、asset_id、asset_kind、expected_revision_id、idempotency_key、payload、source_refs、dependency_refs保存修订。
- Withdraw Route针对已授权Owner的consented_feedback精确Revision，形成终态不可变修订，不冒充正式G决策。
- Repository的13类资产包含research_brief、source_anchor、reading_note、evidence_note、spacetime_candidate、relation_hypothesis、humanistic_insight、research_collection、director_plan、media_selection、work_revision、citation_snapshot、consented_feedback。
- director_plan/work_revision的正式正文仍在既有正文真源；AssetRepository不应创建第二套canonical body。

### 3.3 事务身份

`createAppTransaction`在同一事务中：
1. BEGIN；
2. SET LOCAL ROLE mohen_app_runtime；
3. 设置事务级`mohen.session_token`；
4. 调用`control.current_app_user_id()`取得当前用户；
5. 执行业务操作；
6. COMMIT；失败则ROLLBACK。

这与通用`queryRows/run`直接复用DATABASE_URL的身份路径不同。不能把Studio Assets专用事务已显式切换app_runtime的事实外推到StudioDirector、投稿资格链或其他通用SQL路径。

## 4. UI未接线证据

- 当前`StudioWorkbench.tsx`源码中不存在`/api/studio/assets`调用。
- 资产抽屉显示13类知识资产应从`studio.asset_heads / asset_revisions`读取，但明确写明“本工作面当前未接入该只读投影”，因此不列出任何资产条目。
- 研究材料、导演方案、作品修订分别留在各自入口，未形成Studio资产总览、浏览、选择、使用和引用回溯的统一体验。

## 5. 测试证据边界

`tests/data-production/studio-asset-repository.integration.mjs` Blob SHA `fd498932e875287ae28e8eee99625bde33ff6301`：
- 测试启动要求`MOHEN_TEST_DATABASE`匹配`mohen_k3_*test`，且只能使用受限本地TCP/隔离socket；
- 使用合成用户、合成项目和TEST_ONLY来源；
- 覆盖Owner隔离、不可变Revision、幂等、CAS、引用校验、UseEvent及撤回边界；
- 这是隔离数据库集成测试，不是Vercel生产真实用户E2E，也不证明StudioWorkbench UI已调用API。

## 6. 结论分类与后续边界

| 层级 | 结论 | 验收状态 |
|---|---|---|
| Repository | 13类资产持久化/复用基础存在 | 代码存在；仍需专业能力级验收 |
| API Route | 私有读取/浏览/历史/引用/UseEvent/保存/撤回入口存在 | API存在；未证明真实生产E2E |
| 事务身份 | Owner session token + app_runtime事务边界明确 | 代码合同存在；运行时生产身份另行验证 |
| StudioWorkbench UI | 未调用Assets API，抽屉未接线 | 工程缺口，不能PASS |
| 生产体验 | 未取得真实用户浏览/选择/复用E2E | NOT_VERIFIED |

本报告只细化共享工程对象证据，不修改308项唯一策略总表，不改变分类/A-B-C/步骤1.4准入，不授权接线或修改代码。若后续需要实施，应将Studio资产抽屉接线作为STC-06既有专业任务，由原STC责任方完成，按真实用户、真实Project/Owner、实际资产Revision与引用/权利限制验收；不得用Demo或孤立API测试代替。

**第一阶段仍HOLD；第二阶段仍NOT_READY。**
