# MAB第五步第二阶段｜共享工程对象与API/Service/Repository/Schema调用链复核

版本：V0.1（只读工程依赖审查，不是施工授权）  
日期：2026-12-19（UTC+8）  
仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`  
审查HEAD：`1502391ef9eed07367446481c430ef92fc77f00f`  
唯一策略表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，Blob SHA `dcc6aa12325091e3e28dfcc3f28fafdaf6a34d31`  
共享落点聚合报告：`tasks/results/MAB/MAB_308项能力共享工程落点聚合初筛_20261219_V0.1.md`（142路径/78共享路径）

## 1. 审查结论

本轮不只检查“文件是否存在”，而是对高覆盖共享落点读取当前main源码，沿UI→API→Service→Repository→Schema/权限真源追踪。发现以下必须在第二阶段按共享工程对象聚合、不得拆成单能力独立施工的依赖：

1. Studio创建/研究/编导/作品修订/媒资/提交，跨StudioWorkbench、多个API Route、studio-research、studio-director、studio-asset-repository、publication/formal-publication-chain及多个Schema。
2. Admin审核/发布/撤回与Studio作品修订共享publication和control真源，存在Legacy/正式链双路径，Reviewer/Owner/Operator职责必须分离。
3. HOME、EXP、WATCH共同消费read_model/G5资格与证据；跨工作面不能复制读模型、PublishedPointer或Host。
4. Personal LiveRegionPanels当前由纯派生状态函数呈现NOT_CONNECTED，不能作为真实Personal服务完成证据。
5. Evidence Bridge Repository存在文本类型限制和未实现读取分支，不能仅凭文件存在视为完整。
6. Schema/RLS/GRANT由专业Migration与Security责任方执行；本轮不实施任何变更。

## 2. Studio/作品创作链｜STC-03主责，STC-05负责跨面端到端

### 2.1 UI与API入口

`apps/web/app/studio/StudioWorkbench.tsx` Blob SHA `68369dce2026a6d193e994c1450b97eb5f8b9007`：

- L241—303：`/api/studio/projects`、`/api/studio/tasks`、`/api/studio/research-tasks/{id}/status`
- L326、L836、L877：`/api/studio/research-tasks/{id}/production`
- L462—513：`source-selection`、`source-acquisition`
- L548：`/api/studio/attachments`
- L587：`/api/studio/works/{id}/media-candidates`
- L610—657：`/api/studio/works/{id}/revisions`、`restore`
- L690、L776—836：研究任务创建、resume、status与production
- L940：`/api/studio/dispatch-authorizations`
- L983—1047：`director-plans`、`select`、`panels`
- L1120—1186：`/api/works`、作品Revision、`/api/works/{id}/submit`

同一UI同时引入Agent Runtime、Studio creation、UGate、MohenHost Adapter和Demo分支。不得把StudioWorkbench中的每个能力ID分别派成互相修改同一组件的独立任务。

### 2.2 Service/Repository与数据真源

| 层级 | 当前main对象 | Blob SHA | 已确认依赖 |
|---|---|---|---|
| Research Service | `apps/web/lib/studio-research.ts` | `f0cdf9f3537be2b035af1b469ffbae58a1333a29` | `@mohen/data-access`、runResearch、triggerProduction、Agent Runtime、studioAssetStore、tool-ledger、ResearchPrerequisiteHold |
| Director Service | `apps/web/lib/studio-director.ts` | `9255fb5db8b26596b04df3bdd04be5a323684db3` | `public.director_plans`、`studio.projects`、`studio.delegations`、`publication.work_revisions`、CAS beat排序 |
| Asset Service | `apps/web/lib/studio-assets.ts` | `9e8d3378554833c881e1e4f5e31cc275a0b2e937` | createStudioAssetRepository + Node PG Pool |
| Asset Repository | `packages/data-access/src/studio-asset-repository.mjs` | `ba22cff59f0da30ebebe5cf904586230bcbdc65b` | `studio.projects`、`studio.asset_heads`、`studio.asset_revisions`、`studio.delegations`、`studio.execution_receipts`、`studio.asset_links`、`studio.use_events` |
| Publication Service | `apps/web/lib/publication.ts` | `324e529f98f4d121082eba9b9b2f0e34ff9d9a83` | `publication.works`、`publication.work_revisions`、`publication.published_pointers`、`publication.publication_schedules`、`control.work_publication_decisions`、`publication.editorial_decisions` |
| Formal Publication Adapter | `apps/web/lib/formal-publication-chain.ts` | `4962b42216ca79705d8a575953745875937ab527` | `studio.work_revisions`、`studio.submission_snapshots`、`publication.editorial_decisions`、`publication.published_pointers`及数据库正式函数 |

### 2.3 必须保持分离的双Revision模型

- `studio.work_revisions`：M5正式Studio Revision/审核Envelope，含project、director plan、CAS、资格和artifact revision等绑定；Migration `supabase/migrations/20261114150000_mab_m5_st07_work_revision.sql` Blob `d269d95fe441d4c9652ad3a3b9ed3aaf59013540`。
- `publication.work_revisions`：既有作品正文/Legacy出版链数据。正式链通过`formal_revision_id`关联Studio Envelope；不得把两者合并成一张表，也不得把Legacy revision当作正式Studio revision。
- `publication.published_pointers`：唯一发布指针；正式WATCH消费还要核验`publication.publication_snapshots`、`publication.withdrawals`、`studio.work_revisions`及G5资格。

当前源码同时保留Legacy与formal分支。第二阶段任务必须精确说明能力使用哪条链，不能用“Revision已存在”作为完整实现结论。

### 2.4 媒资与权限边界

- `media-candidates` Route返回REGISTERED_CANDIDATES；`media-selection` Route当前固定HOLD。候选查询不等于用户已选择/已持久化。
- Studio资产Migration `20261102105810_mab_studio_assets.sql` Blob `09dff5192c36fee5648c5006c923f428f3e0fac3`建立studio资产/委托/Receipt/链接/使用事件表，并设置RLS、REVOKE/GRANT及Owner policies。
- Migration包含不可变Revision/Receipt/UseEvent约束；任何修改必须由STC-03业务Owner与DB/Persistence/Security专业责任方共同定义和验收。
- 本轮未运行Migration、未改Schema、RLS、GRANT或生产数据。

## 3. Admin治理/审核/发布链｜STC-03源端，STC-05跨面验收

### 3.1 UI与API

`apps/web/app/admin/AdminWorkbench.tsx` Blob SHA `ec6ff6b5bdac92bdab8c5a3023021f30188b2586`：

- L262—388：`/api/auth/me`、`/api/works/submitted`、`/api/works/decided`、`/api/governance/gates/pending`、`/api/admin/users`、`/api/admin/publications`、qualification/inventory/overview。
- L435—508：unpublish、login/logout、`/api/governance/gates/decisions`、`/api/works/{id}/publish`。
- L582—605：Reviewer身份由服务端Session派生；决策理由当前未被既有Gate Decisions接口接收，不写入真源。
- L627：跨域AuditEvent索引未接入，不伪造历史决策记录。
- L1690—1713：OwnerReleaseConfirmation独立记录未证；Reviewer、Owner责任确认、专业Gate与Operator发布必须分离。

`KnowledgeChainAssets.tsx` Blob SHA `4a0711522a17c2bab1cc4319d91fc85174997c8e`通过`/api/admin/knowledge`和`/api/admin/knowledge/asset`读取知识资产。

### 3.2 API/Service/权限真源

| 对象 | Blob SHA | 依赖 |
|---|---|---|
| `apps/web/lib/auth.ts` | `1d774d82cbe3fd8919125783f417d4663281b5f8` | Session/角色、`public.users`、`control.web_session_revocations` |
| `apps/web/lib/ownership.ts` | `0c6645b473ff2281bd07820ea1c0450dd9c8dffb` | 统一对象Owner判断：publication.works、research_tasks、explore_sessions、director_plans、conversations |
| `apps/web/lib/gate-review.ts` | `287b7a3a363892150454408e225d6b4a51103859` | Reviewer验证、`control.work_publication_decisions`、formalDecide |
| `apps/web/lib/work-publish-qualification.ts` | `144fd429667c0b5a119623386b531054d8ba5ea8` | G5独立资格与Consumer资格读取 |
| `apps/web/lib/admin-knowledge-assets.ts` | `2f3e70a796237235b797a3bc7ad8f2b93bdbc569` | `control.gate_audits`、知识资产读模型 |
| `apps/web/lib/work-qualification-status.ts` | `e1b662414be109796c443b88e89f50294b1b64ab` | `control.gate_audits`、`publication.published_pointers`、Revision与Qualification链 |

**关键双路径风险：** Legacy `gate-review.ts`使用`control.work_publication_decisions`；正式链`formal-publication-chain.ts`使用`publication.editorial_decisions`与`publication.decide_editorial`。不能把两者当成同一决策真源，也不能把Legacy接口返回成功等同正式Studio Revision链闭合。

**准入影响：** ADM-004的OwnerReleaseConfirmation独立真源/服务/Receipt未证，继续HOLD；ADM-006的formalDecide/API-055调用链分离属于B线定点整改准备；发布动作不等于G5或Owner确认。当前不执行发布/撤回/角色权限变更。

## 4. EXP/HOME/WATCH/Personal/Global共享读模型与跨面边界

### 4.1 EXP｜STC-02

`apps/web/app/explore/ExploreWorkbench.tsx` Blob `d03155de1620c57046b149f6f838a516daabc015`，L167调用`/api/explore/search`，L218调用`/api/explore/spatial`；同时存在Demo分支。当前Live只可按实际Route能力认定，不把Demo分支当成真实实现。Explore对象/关系/事件未接通的接口仍按原HOLD处理。

### 4.2 HOME｜STC-01

`apps/web/app/components/HomeDiscoveryStage.tsx` Blob `76833f4e1f0047ea182af0cc3b24fb3372cfef12`，L178调用`readHomeDiscoveryFeedAction`。  
`apps/web/app/actions/home-feed.ts` Blob `8530ecca4e37a4ca5c92b4a720326f0cd592b9cb`读取`readProductionRelationSummary`；当前只返回摘要，typed refs仍为空集合。  
`apps/web/lib/read-model-bridge.ts` Blob `020b40af3123211432e81959641cc57f832bfc07`读取`read_model.world_projections`、`story_seeds`、`evidence_pointers`、`map_timeline_projections`，每一类均受G5 visual_stage current qualification约束。不得用本地Demo数据替代Live证据。

### 4.3 WATCH｜STC-05

`apps/web/app/watch/WatchGallery.tsx` Blob `51ba93eb8ba40059a040885e0b1949223c2c60a9`，L162读取`/api/works/published`；媒体经`/api/works/media/{assetId}`，视图模型调用`toLiveWorkViewModel`。  
`apps/web/lib/publication-watch-sql.mjs` Blob `898f6b86dd4abeeb226f122328d9f48e677bce1c`核验PublishedPointer、正式Publication Snapshot、Studio Revision、withdrawals与G5 qualification。WATCH是消费端，不得复制Studio/Admin/Personal源端服务。

### 4.4 Personal｜STC-04

`apps/web/app/personal/components/LiveRegionPanels.tsx` Blob `7fea4790cae1d43b03c117cc7186879fe2fe7328`，L45/L110/L148分别调用`derivePersonalRegionState`。  
`apps/web/lib/personal-space.ts` Blob `644e69a3ec579e47c6456db2db24d00a51e37561`明确真实个人服务与PersonalDataGrant在H-09/H-10/H-14/H-15未关闭前保持未接入；兴趣/继续体验/旅程/导出删除撤回均未接入，当前区域纯派生返回NOT_CONNECTED；收藏/专题集/札记另有真实明确动作服务。  
**影响：** LiveRegionPanels不能被认定为真实Personal服务完成；相关能力按现有HOLD/NOT_CONNECTED继续隔离。

### 4.5 Global Host｜STC-01

`apps/web/app/components/GlobalNav.tsx` Blob `445599b78908d0cf774965cbf38b7e2e8548e3f5`，L71/L165/L192/L215/L238/L259调用session、search、notifications、logout；依赖唯一MohenHost与host-context。B3 §11.2明确STC-01提供全局Host，工作面只提供Adapter。不得由EXP/Studio/WATCH各自复制Host或全局导航。

## 5. 共享工程对象与依赖聚合结论

| 共享对象/真源 | 共同消费者 | 主责专业 | 依赖与风险 |
|---|---|---|---|
| `studio.work_revisions` / `publication.work_revisions` | Studio、Admin、WATCH | STC-03源端；STC-05消费 | 两种Revision模型必须保持区分；formal/legacy双路径 |
| `publication.published_pointers` | Admin、WATCH | STC-03提供发布源；STC-05端到端 | 唯一指针，必须绑定精确Revision/G5/rights/withdrawal |
| `publication.editorial_decisions` / `control.work_publication_decisions` | Admin、Publication | STC-03 | 正式/Legacy审核决定真源不同；不得混用 |
| `control.gate_audits` / qualification_current | HOME、EXP、Studio、Admin、WATCH | 各源端专业；资格签发由专业Gate | G0—G5不可由UI或MAB解除 |
| `read_model.*` | HOME、EXP、Studio、WATCH | 各消费专业按B3/KAD授权 | 必须按topic/run/consumer资格取数，不复制第二读模型 |
| `studio.projects` / `studio.asset_*` | Studio、Admin、Evidence | STC-03业务Owner + DB/Security专业Owner | RLS/GRANT、不可变Revision/Receipt、Owner绑定 |
| `public.users` / `control.web_session_revocations` / ownership | Global、Studio、Admin、EXP | STC-01全局身份底座；各STC对象Owner | Session/角色/对象Owner是跨面共同依赖 |
| `PersonalDataGrant` | Personal、WATCH跨面 | STC-04源端；STC-05消费 | 默认DENY；当前未接通，不能绕过 |
| Evidence Bridge Repository | KNO/EXP/Studio等 | 按真实调用方和证据真源确认 | text/plain限制、BRIDGE_READER_NOT_IMPLEMENTED；需独立核验调用方与授权 |

## 6. STC-06承接建议与首批准备顺序

1. **先统一Studio/Admin Publication真源边界（STC-03）。** 以StudioWorkbench→Studio APIs→studio-research/studio-director/studio-assets→Revision/Publication/Decision Schema为一个跨层依赖组，逐项分开Legacy/formal Revision、Owner/Reviewer/Operator和G5。
2. **同步准备WATCH消费契约（STC-05）。** 对PublishedPointer、精确Revision、PublicationSnapshot、rights、withdrawal、WATCH媒体读取与资格重验做端到端依赖映射；不复制源端服务。
3. **再核验EXP/HOME读模型契约（STC-02/STC-01）。** 明确G5 visual_stage的真实数据、topic/run边界、TypedRef、空态和Demo隔离。
4. **Personal保持独立隔离（STC-04/STC-05）。** 对未接通服务保留HOLD；先补设计/授权和数据真源，不以LiveRegionPanels静态投影作为工程完成。
5. **全局Session/Host/Ownership（STC-01）作为共用前置依赖。** 不允许各工作面重复实现身份、Host、Owner校验。
6. **DB/Persistence/Security/Storage/Runtime专业任务**必须在上面业务契约和共享对象确定后，映射原专业批次及Owner权限；本报告不授权执行。

每个正式施工任务必须具备：能力ID集合、共享工程对象、精确文件/Blob/行段、API契约、Service/Repository、Schema/Migration/RLS/GRANT、身份/Owner/Project/Revision、前置依赖、原STC专业批次、STC-06集成责任、测试和真实完成证据。

## 7. 当前限制

- 本报告只读取当前main源码和Migration，不修改任何代码、数据库或生产环境。
- 代码路径存在不等于能力完成；Demo、NOT_CONNECTED、HOLD Route、未持久化理由、未接入OwnerReleaseConfirmation均不能记为PASS。
- 共享文件引用数量不能直接等同于施工任务数量；同一文件需先按A/B/C、能力准入和真实调用链拆出边界。
- STC-06任务映射仍是准备建议，不是独立MAB施工队列。
- 第一阶段仍HOLD，第二阶段整体仍NOT_READY。

**结论：已把主要共享UI/API/Service/Repository/Schema/权限依赖提升到调用链层面；仍需将全部78个共享路径和308项能力逐项完成能力ID—调用链—专业责任—验收证据闭环。**
