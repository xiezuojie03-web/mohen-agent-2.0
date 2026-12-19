# MAB第五步第一阶段剩余证据缺口｜Studio共享工程对象首批调用链与生产RLS复核报告

版本：V0.1｜日期：2026-12-19（UTC+8）
仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
只读审查HEAD：`73f6866f221aa1945f6859f03dc51795beb14cdd`
任务性质：承接MAB第五步第一阶段独立验收HOLD项的定点续接；不是重新执行步骤1.1—1.4，不是第二阶段实际施工授权。

## 1. 本批范围与边界

本批选择78个共享工程落点中的首个高覆盖对象：`apps/web/app/studio/StudioWorkbench.tsx`。该文件由32项能力共同引用，属于一个共享工程对象，不得拆成32个并行修改任务。

本批只做当前main源码、API/Service/Repository/Migration与Supabase生产Schema/权限的只读交叉核验。未修改代码、数据库、Migration、RLS/GRANT、Storage、Runtime、Provider、生产数据或部署；未改变308项策略总表和步骤1.4准入状态。

依据：
- 唯一308项策略表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，Blob `667919444f71a622766de50f74715f88b40b5e72`。
- 共享工程落点初筛：`tasks/results/MAB/MAB_308项能力共享工程落点聚合初筛_20261219_V0.1.md`。
- 既有调用链复核：`tasks/results/MAB/MAB_第二阶段共享工程对象APIServiceRepositorySchema调用链复核报告_20261219_V0.1.md`。
- 当前Mapping关系：`tasks/results/MAB/MAB_当前69项B3Mapping与第四步历史60项Mapping关系独立复核报告_20261219_V0.3.md`。
- 当前衔接矩阵：`tasks/results/MAB/MAB_第五步第一阶段独立验收_308项能力第二阶段施工衔接矩阵_20261219_V0.7.csv`，Blob `2362d553e057c1ce0e4df10ea2ce1512710828eb`。

## 2. StudioWorkbench共享能力集合

策略表聚合引用的32项能力ID：

`DLG-008、DLG-009、STD-003、STD-004、STD-008、STD-I01、STD-I05、STD-C02、STD-C03、STD-C05、STD-C14、STD-C01、STD-C07、STD-C11、STD-D01、STD-002、STD-005、STD-B01、STD-B02、STD-B03、STD-B04、STD-B06、STD-R01、STD-R10、STD-R12、STD-R13、STD-R14、STD-I09、STD-C09、STD-C13、STD-R15、STD-R16`

32项是能力追溯集合，不是32个独立施工对象。本批尚未逐项完成全部32项的验收判据闭环，不能将“文件和入口存在”升级为32项能力全部实现。

## 3. 当前main真实调用链

### 3.1 UI入口与API

`StudioWorkbench.tsx` 当前Blob SHA：`68369dce2026a6d193e994c1450b97eb5f8b9007`，2706行。

已从当前源码确认的主要调用入口：

| UI行为 | 当前API入口 | 当前main确认 |
|---|---|---|
| 项目底稿读取/创建/改名 | GET/POST/PATCH `/api/studio/projects` | 存在 |
| 研究任务列表/创建 | GET `/api/studio/tasks`；POST `/api/studio/research-tasks` | 存在 |
| 研究任务状态/恢复 | GET `/api/studio/research-tasks/{id}/status`；POST `/resume` | 存在 |
| 来源选择 | GET/POST `/api/studio/research-tasks/{id}/source-selection` | 存在；不是无ID的顶层source-selection路由 |
| 来源获取 | GET/POST `/api/studio/research-tasks/{id}/source-acquisition` | 存在；按任务ID与Owner核验 |
| 私有原件列表 | GET `/api/studio/attachments?project_id=...` | 存在 |
| 正式生产申请/状态 | POST/GET `/api/studio/research-tasks/{id}/production` | 存在；D00—D05仍受专业授权与原件绑定限制 |
| 外部处理授权 | POST `/api/studio/dispatch-authorizations` | 存在 |
| DirectorPlan创建/选择/面板 | POST `/api/studio/director-plans`、`/{id}/select`、`/{id}/panels` | 存在 |
| 媒资候选 | GET `/api/studio/works/{id}/media-candidates` | 存在 |
| WorkRevision写入/恢复 | POST `/api/studio/works/{id}/revisions`、`/restore` | 存在；Live修订历史/恢复仍受H-08限制 |
| 作品创建/提交 | POST `/api/works`、`/api/works/{id}/submit` | 存在；提交不等于审核、Gate或发布通过 |

本批纠正一个路径定位风险：来源选择/获取的真实Route位于`research-tasks/[id]/source-selection`与`research-tasks/[id]/source-acquisition`，不能使用不带任务ID的顶层路径作为工程落点。

### 3.2 Project、Research与来源链

- Projects Route调用`studioAssetStore()`，进入`createStudioAssetRepository`。
- `packages/data-access/src/app-transaction.mjs`的事务边界执行`SET LOCAL ROLE mohen_app_runtime`，设置签名Session Token，并通过`control.current_app_user_id()`确定当前用户。
- `studio-asset-repository.mjs`项目列表查询另有明确`owner_user_id = control.current_app_user_id()`条件；创建/改名均在签名数据库会话中执行。
- ResearchTask创建Route要求登录、有效project_id与idempotency_key；来源选择/获取Route均使用Session和`canAccess(public.research_tasks,...)`做Owner/Operator访问判断。
- Source Acquisition还核验任务、项目Owner、项目ACTIVE状态及研究任务完成状态；不能仅凭前端候选按钮认定原件已绑定或可进入D00。
- 以上Project/Asset私有Repository路径使用专门的app transaction；不能据此推定其他通用`queryRows/run`调用也自动采用相同数据库角色边界。

### 3.3 DirectorPlan链与双表问题

当前Studio UI的DirectorPlan服务`apps/web/lib/studio-director.ts`使用`public.director_plans`，写入project_id、delegation_id、root_task_ref、research_snapshot_hash和research_source_refs；Select/Panels路由先通过`guardRoute`对`public.director_plans`进行登录及Owner/Operator检查。

生产数据库同时存在：
- `public.director_plans`：21行，RLS开启，0条Policy；
- `studio.director_plans`：3行，RLS关闭，存在Policy定义；
- 两表plan_id交集：0；public独有21；studio独有3。
- 当前main存在`studio.persist_private_director_plan` SECURITY DEFINER函数；当前仓库代码搜索未找到该函数的调用点；两表也没有直接同步Trigger。

这不能直接判定为重复数据错误：B3/既有设计可能把Public UI DirectorPlan与Studio私有生产/资格对象作为不同层。但当前没有可验证的plan_id映射、版本绑定或服务调用链证明两者如何衔接。故标记为**STC-03 / M5 Gate / DB专业责任待确认**：
1. 明确public与studio两类对象是否是有意分层；
2. 如是分层，补足稳定关联键、Revision/资格传递和回读证据；
3. 如不是分层，先形成迁移与回退方案，再由专业Owner授权；本批不合并、不删除、不回填。

### 3.4 WorkRevision与提交链

- `publication.work_revisions`是作品正文/Revision真源。
- `studio.work_revisions`是正式Studio Revision封套/关联层，不得与正文表合并。
- Studio Revision Route通过`guardRoute(publication.works)`核验资源归属，再调用`commitWorkRevision`；正文写入包含revision_no CAS条件。
- Formal Publication Adapter读取`studio.work_revisions`、`studio.submission_snapshots`、`publication.editorial_decisions`、`publication.published_pointers`、`publication.publication_snapshots`及`publication.withdrawals`。
- 投稿快照、编辑裁决、Owner终签、G5资格、PublishedPointer和撤回记录是不同对象与责任，不得以一次POST成功代替完整发布链。
- Live UI对修订历史/恢复仍显示H-08 HOLD；Demo路径不能作为Live生产能力证据。

## 4. Supabase生产只读核验

项目：`mohen-cloud`；Project Ref：`fwrhxddcpkibsnmddcfl`；PostgreSQL 17.11；状态ACTIVE_HEALTHY。

### 4.1 全Schema RLS状态

对全部非系统Schema进行表级检查，共返回177张表。除Supabase平台管理的auth/vault/realtime及迁移账本对象外，发现11张墨痕业务表未启用RLS：

| 表 | RLS | 当前Policy定义 |
|---|---|---|
| `studio.work_revisions` | OFF | 2 |
| `studio.director_plans` | OFF | 2 |
| `studio.submission_snapshots` | OFF | 2 |
| `studio.execution_controls` | OFF | 2 |
| `studio.execution_control_events` | OFF | 2 |
| `publication.editorial_decisions` | OFF | 2 |
| `publication.publication_snapshots` | OFF | 2 |
| `publication.withdrawals` | OFF | 2 |
| `publication.publication_schedules` | OFF | 0 |
| `control.artifact_content_columns` | OFF | 1 |
| `control.consumption_blocks` | OFF | 0 |

9张表虽有Policy定义，但RLS关闭时Policy不执行；2张表没有Policy定义。Supabase Security Advisor将这11张表列为CRITICAL。此告警成立，属于数据库纵深防御缺口。

**直接权限探针的限定结论：** 对上述11张表逐表检查anon、authenticated、service_role、mohen_app_runtime及mohen_gate_authority权限：
- anon/authenticated：未发现直接表级SELECT/INSERT/UPDATE/DELETE权限；
- service_role：未发现上述表的直接表级权限；
- mohen_app_runtime：未发现上述表的直接表级权限；
- mohen_gate_authority：仅对`control.artifact_content_columns`与`studio.work_revisions`发现SELECT权限。
因此，当前证据**不支持**“任何持anon key者可直接读写上述11张表”的断言；但RLS关闭仍是Critical纵深防御缺口，不能据此判定安全问题已解决。Gate Authority的两项SELECT范围也需要按实际资格/对象读取路径验证。

另发现：
- `public.director_plans`、`public.explore_sessions`、`public.watch_sessions`均为RLS ON、Policy数量0，同时anon/authenticated具有SELECT表权限。RLS开启且无Policy时普通角色默认不能通过RLS读取行；该GRANT/Policy配置仍须安全专业复核，不能视为已通过。
- `studio.projects`及Studio资产、委托、回执等表RLS ON且存在Owner/相关策略；不应笼统表述为整个Studio没有RLS。

### 4.2 运行时数据库身份尚未闭合

- `packages/data-access/src/app-transaction.mjs`的专用私有Repository事务会显式SET LOCAL ROLE mohen_app_runtime并验证签名Session。
- 通用`queryRows/run`在serverless环境通过`DATABASE_URL`直连Node PG；该通用路径本身没有SET LOCAL ROLE或设置mohen.session_token。
- StudioDirector、Ownership Guard、Formal Publication Adapter使用通用`queryRows/run`。这些调用依赖API层Session/Owner/Operator检查，但不能把它们等同于数据库RLS保护。
- 本次`pg_stat_activity`未观察到Vercel应用连接，无法从活动连接确认部署`DATABASE_URL`实际登录角色。故运行时数据库身份及其BYPASSRLS/表权限仍为NOT_VERIFIED。

后续必须由部署/DB专业责任方核实实际连接角色、角色成员关系、BYPASSRLS、Schema USAGE、表GRANT和API负向测试；不得凭代码注释或本地环境推断生产连接身份。

### 4.3 Migration账本与Schema漂移

生产迁移账本最新登记版本为`20261209140000`。当前main包含较新的Migration文件，例如`20261210150000_grant_gate_authority_studio_work_revision_read.sql`，但账本未登记该版本；其预期的Gate Authority对`studio.work_revisions` SELECT权限在当前生产权限探针中已经存在。

此外，`studio.director_plans`表及`studio.persist_private_director_plan`函数在生产存在，但对应Migration未出现在当前生产迁移账本。说明生产Schema/权限事实与迁移账本并非完全同一条可重放历史。不得据此直接重跑Migration；需先由DB Owner核对手工应用、迁移登记和当前Schema差异。

## 5. 本批结论与阻断

| 事项 | 本批结论 | 对后续准入的影响 |
|---|---|---|
| StudioWorkbench入口及主要API | 当前main存在，关键路由路径已核实 | 只证明入口/调用存在，不等于32项能力全部完成 |
| Project/Asset私有Repository | app transaction、签名Session及Owner派生路径已核实 | 不能外推到通用queryRows/run |
| DirectorPlan双表关系 | 21/3行、0共同plan_id；关系链未闭合 | Studio共享对象组保持HOLD，等待STC-03/M5 Gate/DB专业确认 |
| WorkRevision双层模型 | 正文与封套分离，符合既有设计边界 | 仍须完成权限/生产回执和端到端闭环 |
| 11张业务表RLS | 生产RLS OFF，Advisor CRITICAL | 数据库安全验收HOLD；本批未执行DDL |
| 通用DB连接角色 | 未能从活动连接确认部署登录身份 | 运行时权限边界NOT_VERIFIED |
| Migration账本 | 最新登记20261209140000，存在Schema/账本漂移线索 | DB Owner需核对，不可盲目重跑 |

**本批阶段结论：** StudioWorkbench首批共享工程对象完成入口、主要API及关键服务/数据库边界的定点复核；32项能力的逐项调用链与验收判据仍未全部闭合。该结果不能作为78个共享路径全部完成的证明。第一阶段继续HOLD，第二阶段整体继续NOT_READY；不启动实际工程施工。

## 6. 下一续接任务

1. 继续StudioWorkbench共享对象的剩余能力ID定点映射，重点完成32项能力到实际handler、Service、Repository、Schema、STC专业责任和验收判据的逐项闭环；不得重复已经核实的入口。
2. 对DirectorPlan双表关系，由STC-03/M5 Gate/DB专业责任方确认Public UI Plan与Studio私有Plan的对象关系、映射键、资格传递和唯一性边界。
3. 对11张RLS关闭业务表及3张RLS开启但无Policy且具有anon/authenticated SELECT GRANT的public表，完成实际运行时连接角色、权限矩阵和负向测试核验；在Owner/专业授权前不修改数据库。
4. 继续其他77个共享路径，按真实调用链分批核验，不按能力ID并行拆任务。
5. Mapping 2项完全未验证边、7项额外引用、历史独有21项及未引用8个Mapping ID仍按V0.3报告定点处理；不重做65/60项或87项全量分析。
6. 第三步11领域P03/P04/P05/P08/P09/P10/P11继续回到原始生产发现与能力ID，不以范围级引用冒充能力级证据。

本报告不改变MAB第五步阶段门、不改变308项唯一策略总表，不授予任何代码、Schema、RLS/GRANT、生产数据、Runtime、Provider或部署操作权限。
