# M5→PDW Live-first生产能力接续审查报告

- 报告编号：MAB-M5-PDW-LIVE-CONTINUITY-01
- 版本：V1.0
- 审查日期：2026-12-08
- 审查性质：独立工程事实审查；代码、API、数据模型、Supabase云端只读状态与CI证据交叉核验
- 审查基线：main；PLAN V1.73；B3 V1.16；PDW-00—06签收成果及PDW-06 R4
- 权威关系：本报告是M5→PDW能力接续证据，不替代PLAN、B3、MHKA-00—05或PDW签收设计；具体施工以PLAN V1.73和B3 V1.16为准。
- 变更边界：本次未修改应用代码、数据库、迁移、RLS/GRANT、Storage、Runtime配置、云端账户或部署；Supabase查询均为只读。

---

## 1. 独立审查结论

**M5既有生产创作能力仍存在于当前main代码和云端数据库中，不应推倒重建；PDW新体验只完成了部分真实服务接续，其他工作面仍采用DemoSession/本地Fixture，或在Live路径中显示诚实空态/HOLD。**

本次审查确认：

1. M5已有真实项目、研究任务、研究事件、资产、导演方案、作品、作品修订、发布指针及D00—D05生产运行记录。它们不是Demo数据。
2. Studio默认Live路径已经调用M5真实API，支持真实项目、研究任务、作品创建/修订、提交和部分生产触发；WATCH也有真实已发布作品读取路径。不是整个PDW都没有接入Live。
3. 但D00—D05真实执行、研究导演、资格签发、正式投稿/发布均受Registry、原件权利、独立Gate、执行授权、RLS/GRANT及环境配置等条件约束；当前云端没有足够证据证明这条链仍可持续执行。
4. HOME、EXP、Admin部分治理队列、Personal Space、全局MoHen Host仍存在明显Live接续缺口。若干工作面在Live路径中主动不调用现有API，直接呈现空态/HOLD；不能把这些缺口解释成“M5没有能力”。
5. 既有PLAN/B3曾把Demo UI与Live服务分成不同施工/验收路径，并将Live接线保留HOLD。执行方按图施工时自然会优先补齐Demo，而不会主动接续M5生产链。这是Demo反复成为交付重点的主要上游原因；PDW签收设计本身没有要求先建设Demo产品。

**因此，工程方向应是M5生产能力优先继承、PDW新体验适配、真实测试环境验证；只有经证据确认缺失的能力才允许新增。**

## 2. 云端真实业务数据证据

审查时对当前Supabase项目执行只读SQL。以下为2026-12-08查询结果：

| 业务对象 | 记录数 | 记录时间范围/说明 |
|---|---:|---|
| Studio项目（studio.projects） | 17 | 2026-11-07至2026-11-18 |
| 研究任务（public.research_tasks） | 44 | 2026-10-28至2026-11-18；39 DONE、5 HOLD |
| 研究事件（public.research_events） | 331 | 2026-10-28至2026-11-22 |
| 资产主记录（studio.asset_heads） | 112 | 2026-11-07至2026-11-19 |
| 资产修订（studio.asset_revisions） | 113 | 真实持久化记录 |
| 导演方案（public.director_plans） | 21 | 真实业务表 |
| Studio导演方案封套（studio.director_plans） | 3 | 真实持久化记录 |
| 作品（publication.works） | 16 | 2026-10-28至2026-11-12 |
| 作品修订（publication.work_revisions） | 24 | 2026-10-28至2026-11-12 |
| 已发布指针（publication.published_pointers） | 6 | 真实发布指针记录 |
| D00—D05生产运行（control.production_runs） | 146 | 2026-10-17至2026-11-21 |
| Gate审计（control.gate_audits） | 811 | 其中100条为independent_gate，711条为legacy_untrusted |

生产运行状态：13 PASS、49 HOLD、16 FAILED、68 RUNNING。68条RUNNING记录均为历史遗留状态，最早开始于2026-11-07，最晚开始于2026-11-13；不能当作当前仍在正常执行的任务。独立Gate记录最新时间为2026-11-22；研究事件最新时间为2026-11-22。**当前云端数据库有真实业务资产，但审查未发现2026-11-22之后的持续生产活动证据。**

Gate审计中的711条legacy_untrusted不能作为当前有效资格签发证据；代码中的正式资格链只消费符合条件的independent_gate记录。

## 3. M5→PDW能力接续矩阵

| 能力域 | M5既有真实能力/证据 | PDW当前接续情况 | 分类与结论 |
|---|---|---|---|
| 项目与研究任务 | studio.projects、public.research_tasks、research_events；/api/studio/projects、/api/studio/research-tasks；真实Session和Project作用域 | Studio默认Live路径已调用真实API；创建研究任务与研究Brief是独立真实写入，不自动触发D链生产 | **INHERIT_AS_IS + ADAPT_TO_PDW**。保留M5真源，不重建Project/Task核心 |
| 研究理解与知识检索 | lib/mohen-agent/research.ts、/api/mohen/ask、/api/explore/search；真实检索/研究前置检查 | Studio研究任务路径可执行真实研究服务；全局MoHen Host Live不调用/api/mohen/*，普通输入明确未发送 | **ADAPT_TO_PDW + BLOCKED_BY_RUNTIME/AUTHORITY**。接入既有服务，不另造Demo Agent |
| D00—D05生产执行 | pipelines/data-production/run.mjs、Registry、Runner、studio-production.ts；control.production_runs有146条记录 | 生产触发代码存在，但productionBlocker要求ACTIVE_AUTHORIZED Registry、六项Job启用、私有原件精确绑定、私有Evidence Adapter、上传/权利回执，以及云执行器/本地执行授权 | **BLOCKED_BY_AUTHORITY_OR_ENVIRONMENT**，不是能力不存在。不得绕过原件、权利、Gate和执行授权 |
| 导演方案 | /api/studio/director-plans、studio-director.ts、真实LLM调用与数据库持久化；public.director_plans有21条、studio.director_plans有3条 | Studio Live路径可创建/选择真实方案；外部处理授权、预算、项目绑定和来源资格未满足时必须HOLD | **INHERIT_AS_IS + ADAPT_TO_PDW**；仅补接UI和真实授权，不重建方案引擎 |
| 作品创建与修订 | POST /api/works；createWorkDraft；POST /api/studio/works/:id/revisions；publication.works有16条、publication.work_revisions有24条 | Studio Live路径有真实创建/修订入口；S-04历史读取/恢复在Live UI中明确H-08 HOLD。当前Live修订POST合同要求plan_id，UI历史编辑保存路径提交body_text；该路径在Live未开放前不可用，解锁前必须修正接口合同 | **INHERIT_AS_IS + ADAPT_TO_PDW**。保留M5 Work/Revision真源，修正S-04接续合同 |
| 资格、投稿与正式发布 | ensureStudioWorkQualification要求Project绑定、production_run、当前G4/G5 independent_gate、合格Projection、已核验原件及rights；formalSubmit/Decide/Publish调用数据库正式函数 | 正式业务链代码存在；缺任一资格即失败关闭。数据库安全和迁移历史不支持当前直接向测试账户开放 | **BLOCKED_BY_AUTHORITY_OR_SCHEMA**。不得用Demo投稿/发布替代 |
| Admin审核与发布 | /api/works/submitted、/api/works/decided、/api/governance/gates/pending、/api/admin/publications及正式决策/发布API | 基础审核、发布、用户管理有真实API接线；A-02治理任务投影及A-05/A-07/A-08资产审核、质检、审计索引仍是Demo Fixture/只读模拟投影 | **INHERIT_AS_IS + ADAPT_TO_PDW**。继承现有真实审核发布；新队列按真实治理源适配 |
| HOME发现 | readHomeDiscoveryFeedAction读取G5 read model | HomeDiscoveryStage调用真实读取动作，但随后强制Live卡片为空；代码注释明确当前没有合格逐卡typed ref | **ADAPT_TO_PDW / QUALIFICATION_HOLD**。需要把M5合格读模型转换为R4逐卡typed refs，不应另建Demo内容源 |
| EXP探索 | /api/explore/sessions、search及entities/relations/spatial相关API存在 | ExploreWorkbench Live分支不调用这些API，直接呈现Live诚实空态；H-12/H-13会话、路径持久化和Agent建议保持HOLD | **ADAPT_TO_PDW + BLOCKED_BY_AUTHORITY**。先核对现有API和会话模型，再接入真实探索路径 |
| WATCH消费 | /api/works/published调用listWatchEligible；作品精确Revision和PublishedPointer真实读取 | WatchLiveGallery已接真实已发布目录和精确Revision；进度保存/继续观看W-02/W-03仍未接入，W-04 Storage撤权未验证 | **INHERIT_AS_IS + ADAPT_TO_PDW**。作品消费已部分接通，不应再用Demo目录替代；进度和媒资按专业门补齐 |
| Personal Space | G1—G3 API路由和迁移文件已在main；principal、saves、collections、notes、grants等服务代码存在 | PersonalSpaceWorkbench Live只读取/api/auth/me，未调用个人域CRUD API；云端G1—G3迁移未登记为已应用，CI隔离DB预检也未覆盖 | **PDW新增能力已编码但未完成环境接续**。不是M5原有能力缺失；需先完成迁移、RLS/GRANT和UI调用接线 |
| 全局MoHen Host | M5研究服务与/api/mohen/ask存在；Agent Runtime/Runner代码存在 | MohenHost Live明确不调用/api/mohen/*，输入只留在页面、不发送、不产生任务/Receipt；DemoAdapter负责模拟建议和回执 | **ADAPT_TO_PDW + BLOCKED_BY_RUNTIME/AUTHORITY**。必须接续真实Runtime，不得把DemoAdapter扩展成产品Agent |

## 4. 关键代码事实

### 4.1 Studio不是Demo-only

- apps/web/app/studio/page.tsx：默认Studio入口要求真实登录；Demo是独立显式模式，不是默认真实业务路径。
- apps/web/app/api/studio/research-tasks/route.ts：从真实Session推导Actor和Project，调用createResearchTask，创建/复用真实研究任务与私有Brief；注释明确研究任务创建与正式D链生产分离，正式生产须由Creator单独决定。
- apps/web/app/api/studio/research-tasks/[id]/production/route.ts：真实D链触发入口，要求任务DONE、Project绑定、Owner私有原件、source registration、精确hash/Revision/上传回执。
- apps/web/lib/studio-production.ts：productionBlocker在Registry、Job、私有Adapter、原件绑定和执行授权任一缺失时失败关闭。
- apps/web/lib/studio-formal-qualification.ts：提交前构建DirectorPlan与WorkRevision资格封套，要求当前G4/G5、ProductionRun、合格Projection和已核验原件。
- apps/web/lib/formal-publication-chain.ts：formalSubmit、formalDecide、formalPublish使用真实数据库正式函数；发布精确Revision并更新PublishedPointer。
- apps/web/app/api/works/route.ts与apps/web/lib/publication.ts：真实创建Project绑定作品和首个修订。

结论：M5研究、创作、版本、投稿、审核和发布代码仍在。真正的问题是这些链路尚未被新PDW界面完整串成可供Owner使用的Live体验，且真实执行环境与资格安全门未通过。

### 4.2 PDW工作面Live接续断点

- HOME：apps/web/app/components/HomeDiscoveryStage.tsx读取真实G5摘要后仍将liveCards设为空；缺的是逐卡typed-ref/资格映射。
- EXP：apps/web/app/explore/ExploreWorkbench.tsx的Live分支不调用已有/api/explore会话/检索服务，直接显示H-12/H-13空态。
- Admin：apps/web/app/admin/AdminWorkbench.tsx的基础审核和发布使用真实API；治理任务、资产审核、质检、审计索引仍从DemoSession/Fixture恢复。
- WATCH：apps/web/app/watch/WatchGallery.tsx的Live分支真实读取/api/works/published；但播放进度只存在当前页面内，W-02/W-03未持久化。
- Personal：apps/web/app/personal/PersonalSpaceWorkbench.tsx Live只调用/api/auth/me，其他区域显示未接入；尽管/api/personal/*服务路由已经存在。
- 全局MoHen：apps/web/app/components/MohenHost.tsx明确不调用/api/mohen/*，Live输入不发送、不执行；M5 Agent/研究服务没有接入新的全局Host。

### 4.3 Demo模式的真实身份

DemoSession使用独立DemoActor和sessionStorage，Demo请求不进入真实API/DB/Provider。DemoModeBanner只在DemoSession存在时显示。它可以保留为测试夹具/设计演示工具，但不应成为用户产品入口、产品交付阶段或Live能力缺口的替代。

## 5. 云端安全、迁移与运行阻断

### 5.1 RLS安全阻断

Supabase安全检查发现10张业务表未启用RLS，且被API角色暴露。包括：

- studio.work_revisions
- studio.director_plans
- studio.submission_snapshots
- studio.execution_controls
- studio.execution_control_events
- control.artifact_content_columns
- publication.editorial_decisions
- publication.publication_snapshots
- publication.publication_schedules
- publication.withdrawals

这是测试账户和真实个人数据开放前的硬阻断。不能通过给测试账户发一个普通账号、继续使用服务端高权限绕过，或直接把当前生产库当LIVE_TEST来规避。必须先核实表级Owner/Project作用域、RLS策略、GRANT、函数权限、服务端调用身份和负向测试；本次未修改任何权限。

### 5.2 迁移历史与实际Schema不一致

main中存在以下M5正式链迁移文件：20261114120000_mab_m5_director_plan.sql、20261114150000_mab_m5_st07_work_revision.sql、20261114180000_mab_m5_st08_submission_snapshot.sql、20261114190000_mab_m5_st09_editorial_publish_withdraw.sql、20261123120000_mab_m5_st05_st07_project_and_body_authority.sql、20261123130000_mab_m5_director_plan_formal_body_authority.sql。当前Supabase已应用迁移历史未列出上述版本，而对应部分业务表在数据库中存在且部分RLS未启用。必须查清这些表的实际DDL、触发器、函数、策略和迁移来源；不得盲目重放迁移或用本地mohen_dev状态代替云端事实。

### 5.3 生产运行状态与独立Gate证据

control.production_runs共有146条记录：13 PASS、49 HOLD、16 FAILED、68 RUNNING。68条RUNNING均为11月历史记录，必须在后续运行治理中查清是否属于未终结的历史任务、是否存在可安全终结的状态；不得直接批量改写。

control.gate_audits共有811条，其中100条independent_gate、711条legacy_untrusted。正式资格链只可依赖当前有效的independent_gate记录；legacy_untrusted不能作为G4/G5通过证据。

### 5.4 当前CI阻断

当前main最新CI run 48059662555为FAILURE。typecheck、505条单元测试和K3 traceability（85 APIs、152 actions、62 modules、5 screens）通过；失败于guard:isolated-db-fixtures。原因是以下三条Personal迁移未纳入scripts/test-k3-db.mjs和scripts/test-mab-http.mjs隔离链，也未登记UNCHAINED适用性：
- 20261208120000_personal_01_identity_principal_mapping.sql
- 20261208121000_personal_02_grant_and_audit.sql
- 20261208122000_personal_03_personal_objects.sql

Production Build和Auth Coverage在该门失败后未执行。此项是Personal新能力的工程验证阻断，不是M5原有Studio生产能力不存在的证据。

## 6. 根因归属

| 层次 | 结论 |
|---|---|
| PDW签收设计研究 | 没有要求先建设Demo产品；R4静态样例只是体验设计表达 |
| PLAN/B3旧施工依据 | **主要根因。** 明确将Demo UI与Live服务分开推进，要求Demo验收，同时把真实Runtime/DB/权限/数据服务保留为后续HOLD |
| 本地执行 | 主要按图执行了Demo分支，没有把M5已有生产服务接续列为首要工程责任；但不应把问题简单归咎于执行方 |
| 当前代码 | DemoSession/Fixture已形成完整并行分支；Studio、WATCH部分Live真实接入；HOME、EXP、Admin部分、Personal、MoHen Host存在真实接线缺口 |
| 当前云端环境 | RLS关闭、迁移历史不一致、执行Registry/Adapter/授权条件未满足、生产运行记录长期未更新，阻止安全开放真实体验 |

## 7. 后续施工结论

1. **KEEP：** M5 Project、ResearchTask/Event、Source/Original、D00—D05 Runner、DirectorPlan、Work/WorkRevision、正式投稿/审核/发布、PublishedPointer和WATCH合格作品读取。除非后续证据证明具体对象已退役，不得重建同类系统。
2. **ADAPT：** Studio新界面调用既有M5 API；HOME把合格G5读模型映射为逐卡typed refs；EXP接入现有探索API/会话模型；Admin将真实治理队列接入R4四队列；WATCH补齐进度/继续观看；Personal接入G1—G3 API；全局MoHen Host接续既有真实Runtime。
3. **BLOCKED：** D00—D05真实执行、正式资格/发布、Personal Live数据、WATCH进度/Storage、Agent Runtime及所有RLS/GRANT未验证能力。每项HOLD必须给出具体依赖和解除证据，不得以Demo流程代替。
4. **ADD：** 只新增经接续审查确认确实缺失的PDW专属能力，以及安全隔离的LIVE_TEST环境。测试账户必须通过真实认证，连接真实服务和持久化测试数据库；可预置少量真实测试项目、原件、研究任务和作品，不要求内容库先丰富。
5. **禁止：** 不建设Demo产品；不因新UI未调用而重建M5；不将本地Fixture、固定JSON或DemoSession作为产品体验；不在当前RLS安全问题未解决时直接向现有云端生产库开放测试账户；不擅自重放迁移或修改生产权限/Runtime。

## 8. STC-06准入判断

M5→PDW能力接续审查已完成，主要能力缺口均已归类，不再存在“因为看不到Live界面就默认M5能力不存在”的未解释断点。Owner已授权按“依据清理→M5接续审查→重新定义STC-06”顺序执行。

**STC-06可进入Live-first实施准备，但Owner真实测试账户体验尚未具备安全云端环境。** 在LIVE_TEST环境及其RLS/GRANT、迁移一致性、真实Runtime/Provider执行条件完成前，不得宣布LIVE_TEST可用、不得开放测试账户、不得宣称STC-06真实端到端通过。生产DB/生产RLS/GRANT/Storage/Runtime/部署仍需各自专业授权。

本报告不授权任何生产数据库、权限、Storage、Runtime、付费Provider、生产迁移或部署操作。
