> **状态：首批增量复核历史记录。** StudioWorkbench关联32项能力的最新逐项能力级调用链审查已由同目录V0.2报告补充并取代本报告的汇总状态；本报告保留首批原始证据，不作为32项能力当前状态的唯一依据。

# MAB第五步第一阶段｜StudioWorkbench共享对象能力级调用链与生产边界增量复核报告

版本：V0.1｜日期：2026-12-19（UTC+8）  
仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`  
代码审查基线HEAD：`1f8781bac4e8c76080c82ecc1edc84a3b5e0a0a7`  
生产项目：Supabase `mohen-cloud` / `fwrhxddcpkibsnmddcfl`  
任务性质：承接第一阶段既有证据缺口的定点增量复核；不重做步骤1.1—1.4，不启动第二阶段。

## 1. 本批范围、输入与安全边界

本批继续核验StudioWorkbench共享对象，不按32个能力ID拆成32个重复任务。复核对象包括StudioWorkbench UI、API Route、StudioDirector、Project/Asset Repository、事务边界、WorkRevision写入与恢复路径、Supabase生产表结构/权限、Vercel生产部署指针及Migration账本。

32项关联能力ID（保持原策略表顺序）：

`DLG-008、DLG-009、STD-003、STD-004、STD-008、STD-I01、STD-I05、STD-C02、STD-C03、STD-C05、STD-C14、STD-C01、STD-C07、STD-C11、STD-D01、STD-002、STD-005、STD-B01、STD-B02、STD-B03、STD-B04、STD-B06、STD-R01、STD-R10、STD-R12、STD-R13、STD-R14、STD-I09、STD-C09、STD-C13、STD-R15、STD-R16`。

本批完成的是32项能力共同工程对象的深度调用链核验，并对其中已发现的能力级断点形成直接证据；**不是32项能力全部通过验收**。本批未执行E2E，不把API存在、类型定义、Mock/Demo或历史测试描述视为生产PASS。

安全边界：仅只读读取GitHub、Vercel元数据及Supabase生产Schema/权限/账本；没有修改应用代码、生产数据库、Migration、RLS、GRANT、生产数据、Runtime或部署。

## 2. 代码与生产部署基线

### 2.1 当前main代码

| 文件 | 当前main Blob SHA |
|---|---|
| `apps/web/app/studio/StudioWorkbench.tsx` | `68369dce2026a6d193e994c1450b97eb5f8b9007` |
| `apps/web/lib/studio-director.ts` | `9255fb5db8b26596b04df3bdd04be5a323684db3` |
| `packages/data-access/src/studio-asset-repository.mjs` | `ba22cff59f0da30ebebe5cf904586230bcbdc65b` |
| `packages/data-access/src/app-transaction.mjs` | `bd3b494ab58471d633a97f43a131475f8d3235b5` |
| `packages/data-access/src/node-pg-client.mjs` | `824a9f79e5cacf6825b015fd108c5337406281cd` |
| `apps/web/app/api/studio/works/[id]/revisions/route.ts` | `2d52f4f321306aba0dc551bb84f5ecc8c5f84a31` |
| `apps/web/app/api/studio/works/[id]/restore/route.ts` | `6e89f402b9bd97db463806a1b101b1938bffdd0a` |
| `apps/web/app/api/studio/director-plans/[id]/select/route.ts` | `02551f77467466d0ee0797e1e4d0f7fbd8115f09` |
| `apps/web/lib/guard.ts` | `d97bb1ff003c0cce2c334b7183ba7d9479678d9d` |
| `apps/web/lib/ownership.ts` | `0c6645b473ff2281bd07820ea1c0450dd9c8dffb` |

### 2.2 Vercel生产部署

Vercel项目 `mohen-agent-2-0` 当前可确认的最近READY生产部署为：

- Deployment：`dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM`
- 部署Git SHA：`7c301d1496083bfec0f6b0be48b0950047ce1bb1`
- Alias：`mohen-agent-2-0.vercel.app`
- 状态：READY / production

Vercel最近一次生产部署记录中存在更新提交的CANCELED部署；不能把CANCELED部署当成已上线版本。对本批涉及的StudioWorkbench、StudioDirector、Projects Route、node-pg-client四个关键文件，以生产部署SHA读取后，Blob SHA与当前main对应文件相同。因此本批关键调用链的源码与当前main一致；这不等于全仓所有生产文件均已逐项比对。

Vercel运行日志近30分钟查询没有返回日志；这不证明没有请求，也不能据此确认运行时数据库身份。部署环境变量清单存在多条专用数据库URL变量，但本批没有读取或输出任何连接串/密钥值。

## 3. StudioWorkbench能力级调用链核验

### 3.1 Project与专用Repository事务

当前Project Route（`apps/web/app/api/studio/projects/route.ts`）读取Session后调用`studioAssetStore()`，Project创建/改名均通过签名数据库Session Token进入`studio-asset-repository.mjs`。

专用事务`createAppTransaction`的实际顺序为：

1. BEGIN；
2. `SET LOCAL ROLE mohen_app_runtime`；
3. 设置事务级`mohen.session_token`；
4. 调用`control.current_app_user_id()`派生当前用户；
5. 执行Repository操作；
6. 成功COMMIT，异常ROLLBACK。

Project列表显式按`owner_user_id = control.current_app_user_id()`过滤；创建时Owner由数据库会话派生；改名要求项目ID与当前Owner匹配。此专用私有Repository路径的身份/事务边界有直接代码证据。

但不能把该结论外推到StudioDirector、Ownership Guard、Publication等使用通用`queryRows/run`的路径。通用路径通过`DATABASE_URL`直连Node PG，本身没有统一执行`SET LOCAL ROLE mohen_app_runtime`或设置`mohen.session_token`。

### 3.2 ResearchTask与恢复状态

ResearchTask创建Route要求有效登录、project_id和idempotency_key，服务端先通过Project Repository确认项目归属，再调用`createResearchTask`。StudioWorkbench的恢复路径读取任务列表、任务状态和checkpoint，并核对checkpoint中的project_id与当前项目一致；未通过当前材料读取复核的历史材料不会自动作为合格知识恢复。

当前任务状态在StudioWorkbench中被收窄为`done | hold`；恢复Route只允许`status === hold`，并拒绝由客户端增加预算。已确认存在“继续原HOLD任务”和一次受控理解恢复路径。

但本批没有发现完整的用户暂停/停止状态机及对应服务端状态转换、Receipt和恢复语义。不能把HOLD恢复等同于用户可控的暂停/停止能力。

### 3.3 结构化研究委托与U0

当前`POST /api/studio/research-tasks`接受的核心字段为prompt、topic、project_id、idempotency_key（以及可选work_id）；StudioWorkbench的研究范围面板中，时间范围、空间范围、比较维度、来源偏好/权利限制、成果类型、目标受众、表达目标、验收预期、预算限制等仍明确显示“未记录”。

当前创建入口由用户提交问题后直接创建/恢复ResearchTask并进入研究服务；本批没有找到独立的U0“结构化委托确认”持久事件或Receipt。因此：
- 有Project、prompt、task及brief持久化，不等于结构化研究委托完成；
- 有任务创建，不等于U0已被用户确认；
- 不能把缺失字段由Agent推断后视为用户确认。

### 3.4 知识资产与13类资产抽屉

`studio-asset-repository.mjs`确有13类资产Repository能力，具备项目绑定、来源/依赖引用解析、幂等键、revision CAS、撤回反馈的不可变终态版本，以及按动作计算消费资格等服务端逻辑。通用`saveRevision`明确拒绝将`director_plan`、`media_selection`、`work_revision`当作普通资产写入，要求走各自的规范化绑定路径。

但StudioWorkbench资产抽屉的当前实现明确说明：13类知识资产的真源读取尚未接入本工作面，因此不列出资产条目；研究材料、导演方案、作品修订分别留在各自入口。由此可确认Repository存在，但Studio工作面的资产总览/浏览/选择/使用闭环未实现。不能用API存在认定STD-R12/STD-R16/STD-C14等能力已在Studio前端交付。

### 3.5 DirectorPlan创建、选择与四面板

当前UI→API链：

- `POST /api/studio/director-plans`创建A/B方案；
- `POST /api/studio/director-plans/{id}/select`选择A/B并生成节拍；
- `POST /api/studio/director-plans/{id}/panels`生成作品四面板。

Select/Panels Route先执行`guardRoute`，再读取Session；带delegation_id时通过`grantForStudioLlm`校验项目、来源及动作预算。Ownership Guard显式查询`owner_user_id`，不是只凭前端传入的plan_id授权。

StudioDirector实际写入的是`public.director_plans`。其中存在project_id、owner_user_id、delegation_id、root_task_ref、research_snapshot_hash、research_source_refs等字段。WorkRevision生成时又要求Plan与Work的project_id均非空且相等，并核对Plan Owner与Work Owner等于当前Actor。

上述是可验证的应用调用链；但其通用数据库查询/写入仍通过`queryRows/run`，没有专用Repository事务中的SET LOCAL ROLE。

### 3.6 WorkRevision写入、历史与恢复的真实断点

本批确认三个直接接口不一致：

1. **编辑新版本请求字段不匹配。** StudioWorkbench的`saveNewRevision`发送`{ body_text }`；当前`POST /api/studio/works/{id}/revisions`要求`plan_id`，可选`expected_revision_no`和`rights_acknowledged`。当前UI编辑请求缺少plan_id，会被Route以`plan_id_required`拒绝。
2. **恢复请求字段不匹配。** StudioWorkbench发送`{ revision_id }`；当前`/restore` Route只接受`source_revision_id`、`expected_revision_no`、`operation_id`，未知字段会被拒绝。两端契约不一致。
3. **Live历史读取未接通。** StudioWorkbench在非Demo模式明确把修订历史/恢复设为H-08 HOLD；对应`revisions/route.ts`当前只导出POST，没有GET实现。Demo投影不能作为Live生产证据。

另确认`commitWorkRevision`当前写入`publication.work_revisions`，并未在该调用函数内写入`studio.work_revisions`。生产只读计数：

- `publication.work_revisions`：26行；
- `studio.work_revisions`：5行；
- revision_id交集：0；
- work_id交集：0；
- 两表之间未发现Trigger。

因此正文修订与Studio正式修订封套在生产中是两套无交集数据；当前Studio保存调用链没有证明二者自动关联。不能把“publication.work_revisions写入成功”当作“studio.work_revisions正式封套完成”。

### 3.7 32项能力的本批结论分组

| 能力组 | 关联能力ID | 本批证据判断 |
|---|---|---|
| 工作面/项目/任务骨架 | STD-002、STD-003、STD-004、STD-005 | UI与Project/Task入口存在；专用Project事务有身份和Owner证据；材料/资产抽屉仍不完整；E2E未验证 |
| 结构化委托/研究生命周期 | STD-B01、STD-B02、STD-B03、STD-B04、STD-B06、STD-008、DLG-008、STD-R15 | Task/brief/来源选择及HOLD恢复路径存在；结构化委托字段和独立U0确认未证实；用户暂停/停止状态机未证实 |
| 知识发现/解释/决策 | STD-I01、STD-I05、STD-I09、STD-R01、STD-R10、STD-R13、STD-R14 | 有部分研究、来源和引用链；完整知识总览、替代解释比较、独立U2决策Receipt、结构化Gap Register及逐动作权利展示未形成完整闭环 |
| 资产持久化/复用 | STD-R12、STD-R16、STD-C14 | 13类Repository、引用校验和revision机制存在；Studio资产抽屉明确未接入，不能认定前端能力完成 |
| DirectorPlan/创作/交付 | STD-C01、STD-C02、STD-C03、STD-C05、STD-C07、STD-C11、STD-C09、STD-C13、STD-D01、DLG-009 | A/B Plan、选择、Panels和部分WorkRevision服务存在；双表关系、私有Plan调用、Revision封套关联、Live历史读取、编辑/恢复请求契约均未闭合；交付预检UI不能替代服务端Gate验收 |

本表是本批共享对象的能力级证据分组，不替代唯一308项策略总表，不改变其状态字段。所有未运行的E2E仍保持NOT_VERIFIED；接口契约冲突按工程整改问题记录。

## 4. DirectorPlan双表与生产Schema关系

### 4.1 生产对象事实

只读查询得到：

| 对象 | 行数 | project_id非空 | 主要职责字段 |
|---|---:|---:|---|
| `public.director_plans` | 21 | 2 | brief/topic、plan_a/plan_b、facts、selected、beats、finding、owner_user_id、project_id、delegation_id、root_task_ref、research_snapshot_hash、research_source_refs |
| `studio.director_plans` | 3 | 3 | title/method、H1 discovery refs、H2 decisions、H3 beats、alternative_plans、media_refs、上游依赖数组、qualification、payload |

两表plan_id交集为0；无跨表同步Trigger。

约束结构也不同：
- `public.director_plans`的project_id外键指向`studio.projects`，delegation_id指向`studio.delegations`，owner_user_id指向`public.users`；root_task_ref为文本引用。
- `studio.director_plans`的project_id指向`studio.projects`，没有owner_user_id、delegation_id或root_task_ref列，采用H1/H2/H3与上游对象依赖模型。

### 4.2 私有持久化函数的真实状态

生产存在`studio.persist_private_director_plan`：
- SECURITY DEFINER；
- 实际Owner为`postgres`；
- `proacl`为NULL（不是Migration中预期的显式REVOKE/GRANT ACL）；
- `mohen_app_runtime`与`mohen_gate_authority`具有studio schema USAGE并可执行该函数；anon/authenticated/service_role没有studio schema USAGE，因此不能仅凭EXECUTE属性推断其可通过Schema调用；
- 当前已核对的StudioWorkbench→API→StudioDirector→Repository调用链未发现该函数的调用点。

函数体校验项目存在且ACTIVE，但未验证当前Actor是否为项目Owner；agent_context与projection校验也未在函数内证明与同一project绑定。因为函数以postgres为SECURITY DEFINER Owner，未来接入任何应用调用前必须先补齐Actor/Project Owner授权、全部上游引用的项目边界和最小执行权限。当前没有调用路径，不据此宣称已发生跨项目写入。

### 4.3 DirectorPlan结论

目前应用使用`public.director_plans`作为Studio UI导演方案；`studio.director_plans`及私有持久化函数是另一套H1/H2/H3私有对象模型。两者没有plan_id关联、没有Trigger同步、没有当前UI调用路径。**双表是否有意分层属于Owner/专业架构选择；两表当前未形成可验证的生命周期衔接属于技术事实。** 不合并、不删除、不回填，不擅自指定任一表为最终唯一真源。

## 5. Supabase生产安全边界复核

### 5.1 角色事实

生产角色探针结果：

| 角色 | LOGIN | BYPASSRLS | INHERIT | 说明 |
|---|---:|---:|---:|---|
| `mohen_m5_worker_login` | true | false | false | 是`mohen_app_runtime`成员，但默认不继承该角色权限 |
| `mohen_app_runtime` | false | false | true | 专用非登录应用角色 |
| `mohen_gate_authority` | false | false | false | 专用非登录Gate角色 |
| `service_role` | false | true | true | BYPASSRLS |
| `postgres` | true | true | true | 管理角色 |

`pg_stat_activity`检查时没有观察到上述worker/app_runtime/gate/service角色的活动连接。Supabase MCP的SQL会话以postgres执行，不能代表Vercel应用连接身份。

### 5.2 11张RLS关闭业务表

生产实际RLS OFF的11张目标表：

1. `control.artifact_content_columns`
2. `control.consumption_blocks`
3. `publication.editorial_decisions`
4. `publication.publication_schedules`
5. `publication.publication_snapshots`
6. `publication.withdrawals`
7. `studio.director_plans`
8. `studio.execution_control_events`
9. `studio.execution_controls`
10. `studio.submission_snapshots`
11. `studio.work_revisions`

其中9张有Policy定义、2张无Policy定义；由于RLS均未启用，已定义Policy不执行。对这些11张表，anon/authenticated/service_role/mohen_app_runtime没有直接表级CRUD权限；但mohen_gate_authority实际权限并非“只有两项SELECT”：

- SELECT：`control.artifact_content_columns`、`publication.work_revisions`、`studio.work_revisions`；
- DELETE/INSERT/REFERENCES/SELECT/TRIGGER/TRUNCATE/UPDATE：`control.consumption_blocks`，且这7项权限的`is_grantable=YES`。

Gate Authority无LOGIN、无BYPASSRLS；这些GRANT不等于匿名访问，但其DML是否仅用于受控Gate路径，仍需专业核验。

### 5.3 RLS ON但0 Policy的public表

`public.director_plans`、`public.explore_sessions`、`public.watch_sessions`均为RLS ON且0 Policy。权限探针显示anon、authenticated、service_role在这些表上有广泛表级权限（不止SELECT）。anon/authenticated在RLS ON且无Policy时不能据此读取行；service_role具有BYPASSRLS，不能将其视为受RLS保护。

另发现`mohen_gate_authority`对`public.director_plans`有SELECT权限，但该表RLS ON/0 Policy；Gate Authority无BYPASSRLS，因此GRANT并未形成有效行读取。生产实际`control.artifact_revision_for(text,uuid)`为SECURITY DEFINER、Owner=`mohen_gate_authority`，其`director_plan`映射仍指向`public.director_plans`；以现存public plan_id进行只读调用，函数返回NULL。该结果与RLS ON/0 Policy相符：表级SELECT GRANT不等于函数能读到行。当前main的`20261114120000_mab_m5_director_plan.sql`已将该映射改为`studio.director_plans`并定义Gate Authority Policy/SELECT，但生产实际函数仍是public映射、studio表RLS OFF且Gate Authority无studio.director_plans SELECT，进一步证明该Migration定义未在生产完整生效。不得直接补Grant或启用RLS。

### 5.4 运行时数据库连接身份仍未验证

- `node-pg-client.mjs`及通用`queryRows/run`路径读取`DATABASE_URL`，未统一`SET LOCAL ROLE mohen_app_runtime`。
- 专用Project/Asset Repository事务会显式SET LOCAL ROLE；这与通用SQL路径不是同一安全边界。
- 若通用连接实际使用`mohen_m5_worker_login`，由于该角色NOINHERIT，必须显式SET ROLE后才取得app_runtime权限；若实际连接使用postgres/service_role，则具备BYPASSRLS风险。
- 本批没有从Vercel环境变量元数据、活动数据库连接或运行时日志证明生产`DATABASE_URL`的实际登录角色。

结论：**Vercel实际连接角色、BYPASSRLS及通用queryRows/run的生产权限边界仍为NOT_VERIFIED，是第一阶段安全验收阻断项。**

## 6. Migration账本与实际Schema对账

生产migration ledger最新登记版本为`20261209140000`。当前main存在但生产账本未登记的文件至少包括：

- `20261114120000_mab_m5_director_plan.sql`
- `20261210150000_grant_gate_authority_studio_work_revision_read.sql`

对`20261114120000`：
- 文件定义要求`studio.director_plans`启用RLS；
- 文件同时将`control.artifact_revision_for('director_plan')`从生产现有的`public.director_plans`映射切换为`studio.director_plans`；
- 要求给`mohen_app_runtime`表级CRUD、给`mohen_gate_authority` SELECT；
- 要求对`studio.persist_private_director_plan`撤销PUBLIC/anon/authenticated/service_role等执行权限，并只授予app_runtime；
- 生产实际却是RLS OFF、app_runtime/gate无该表直接权限、函数Owner为postgres且ACL NULL；Gate Authority对该表无SELECT。
- 表和函数在生产存在，说明不能简单认定“整个Migration从未执行”；但生产实际状态与当前Migration文件定义不一致，且账本无登记。

对`20261210150000`：文件不在生产账本，但生产已有Gate Authority对`studio.work_revisions` SELECT及studio schema USAGE，属于“效果存在但账本未登记”的差异线索。

Migration文件存在不等于生产已执行；生产对象存在也不等于对应Migration完整应用。不得盲目重跑、补登记或补Grant。需DB Owner逐项核实执行来源、当前Schema差异、回退条件和账本修复方式。

## 7. 结论分类与对第一阶段的影响

| 项目 | 当前判断 | 第一阶段影响 |
|---|---|---|
| Project/Asset专用事务身份边界 | 已验证（仅该专用路径） | 可作为正向证据，不外推至通用SQL |
| StudioResearch结构化委托/U0 | 部分验证/证据不足 | 相关能力不通过 |
| 用户暂停/停止状态机 | 未验证 | 相关能力不通过 |
| 13类资产Repository | 已验证服务存在；Studio UI未接入 | 前端能力部分验证 |
| DirectorPlan public/studio双表 | 技术事实已核实；设计选择Owner待决 | 相关能力HOLD |
| persist_private_director_plan调用与权限 | 未发现当前调用；postgres Owner/SECURITY DEFINER/ACL NULL；生产artifact_revision_for仍映射public且Gate读取被RLS无Policy阻断 | 不得接入，需安全/DB专业整改 |
| WorkRevision写入/编辑/恢复 | 部分服务存在；UI/API契约冲突；Studio封套无交集 | 相关能力HOLD/工程整改 |
| 11张RLS关闭表 | 已验证RLS OFF | 数据库安全验收HOLD |
| Gate Authority实际GRANT | control.consumption_blocks七项权限均带GRANT OPTION；另有三表SELECT及public.director_plans SELECT，但public表RLS无Policy使Gate读不到行 | 需逐表最小权限与函数可见性复核 |
| Vercel实际DB连接角色 | NOT_VERIFIED | 生产运行时安全边界HOLD |
| Migration账本与实际Schema | 已验证存在未登记/状态不一致项 | DB Owner对账阻断 |

## 8. Owner与专业责任方待决

### 8.1 技术事实（无需Owner重新选择）
1. 当前Studio UI实际使用public.director_plans；未发现调用studio.persist_private_director_plan。
2. public/studio DirectorPlan两表plan_id交集0；两表没有同步Trigger。
3. publication.work_revisions 26行、studio.work_revisions 5行，revision_id/work_id交集均为0；当前commitWorkRevision只写publication表。
4. 11张目标业务表RLS OFF；Gate Authority实际拥有control.consumption_blocks DML和多项SELECT。
5. 通用queryRows/run没有统一SET LOCAL ROLE；实际Vercel DATABASE_URL登录角色尚未证实。
6. 两个Migration文件与生产账本/实际Schema存在差异。
7. StudioWorkBench编辑/恢复请求字段与当前API契约不一致，Live修订历史未接通。

### 8.2 需要Owner/专业责任方选择
1. Public UI DirectorPlan与Studio私有DirectorPlan是否有意分层；如有，确定稳定关联键、版本绑定、资格传递和生命周期；如无，先制定迁移/回退方案。
2. WorkRevision正文表与Studio正式封套是否应为一对一、延迟关联或其他明确模型；明确唯一Revision真源及提交/回读责任。
3. Gate Authority对consumption_blocks的直接DML是否为有意授权，还是应收敛为受控函数调用；确定最小权限边界。
4. Vercel应用通用SQL连接应使用哪个非BYPASSRLS登录角色，如何统一进入app_runtime；由DB/Security责任方提出方案。
5. 11张RLS关闭表及3张RLS ON/0 Policy public表的Policy、GRANT、负向测试和迁移修复方案。此项需要Security/DB Owner确认，不能由本报告直接执行。

## 9. 下一批任务与边界

下一批按当前PLAN顺序继续，不重复本报告已核实的入口：

1. 完成StudioWorkbench 32项能力的剩余能力级证据映射，重点补齐ResearchTask生命周期、知识资产/引用、H1/H2/H3、WorkRevision、投稿预检的Service→Repository→Schema→STC责任→验收判据。
2. 对`studio.persist_private_director_plan`与`control.artifact_revision_for`做调用方/函数权限/项目边界定点核验；当前生产artifact_revision_for映射public且在RLS无Policy下返回NULL，main Migration拟切换studio但未生效，需确认该版本漂移对Gate资格/Receipt的实际影响。
3. 核对studio/public WorkRevision对象的写入来源、回读路径、生命周期和正式封套关系；不做数据修复。
4. 继续Vercel实际DB登录角色的可验证性调查；若无活动连接/可安全读取的部署身份材料，保持NOT_VERIFIED并列入Owner/DB专业阻断，不猜测。
5. 继续生产Migration ledger与main迁移文件逐项对账；不得重跑迁移。
6. StudioWorkbench剩余能力闭合后，再继续其他共享工程落点；不得按32个ID重复审查同一文件。

本报告只增加证据与纠错，不改变唯一308项策略表、不改变MAB第一阶段定义、不启动第二阶段实际施工。所有代码/Schema/RLS/GRANT/Migration/Runtime/生产数据/部署修改均须另行专项授权；本地工程整改如获准，统一回归STC-06既有施工体系。
