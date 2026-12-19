# MAB第五步第一阶段｜Vercel部署环境变量与Supabase生产连接身份增量复核

版本：V0.1｜日期：2026-12-19（UTC+8）
仓库：\`xiezuojie03-web/mohen-agent-2.0\`｜分支：\`main\`
依据：PLAN V6.15；CURRENT 2026-12-19；StudioWorkbench 32项能力调用链报告V0.2；Migration目录与生产账本对账报告V0.1；Owner待决事项清单V0.7。
范围：Vercel项目级生产环境变量元数据、生产部署状态、近期运行日志，以及Supabase生产数据库当前连接/角色/关键Migration对象状态。只读核验；不读取或解密任何Secret，不执行DDL、DML、GRANT/REVOKE、Migration、部署或配置修改。

## 1. 结论摘要

1. **Vercel实际数据库登录角色仍为NOT_VERIFIED。** 项目环境变量元数据中未发现名为\`DATABASE_URL\`的项目级变量；发现三个生产目标的专用数据库连接变量：\`MOHEN_PRIVATE_WORKER_DATABASE_URL\`、\`MOHEN_PRODUCER_DATABASE_URL\`、\`MOHEN_GATE_MACHINE_DATABASE_URL\`。均为加密值，本轮未解密。仅凭变量名称不能推断连接用户名、角色成员关系或BYPASSRLS。
2. **当前生产部署不是最新main。** Vercel项目\`mohen-agent-2-0\`（\`prj_nzfi9XWLJKuIMxWGKmYUrNpcyLtV\`）最新生产部署记录为CANCELED，绑定SHA \`8b4c1b145b1a674bcab83fb20fd44fb49845aa59\`；当前可确认的最近READY生产部署为\`dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM\`，绑定SHA \`7c301d1496083bfec0f6b0be48b0950047ce1bb1\`。不能将该部署的运行状态当作当前main最新代码的生产运行证据。
3. **本次连接快照未观察到Vercel应用会话。** Supabase \`pg_stat_activity\`可见的连接为Supabase内部角色/管理连接；没有观察到\`mohen_m5_worker_login\`、\`mohen_d01_attestor_login\`、\`mohen_gate_signer_m5_machine\`或\`mohen_app_runtime\`活动会话。Vercel最近50分钟运行日志无记录。该结果仅说明本次观测窗口没有应用连接证据，不证明历史上从未连接。
4. **7个重点M5 Migration版本仍全部未登记。** 对\`20261114120000\`、\`20261114150000\`、\`20261114180000\`、\`20261114190000\`、\`20261123120000\`、\`20261123130000\`、\`20261210150000\`进行生产ledger定点回读，均为\`NOT_REGISTERED\`。生产Schema中存在部分对应对象/效果，但不能据此归因于这些main文件已按原文件执行。
5. **关键生产状态与迁移设计存在需继续追溯的差异。** \`studio.director_plans\`、\`studio.work_revisions\`、\`studio.submission_snapshots\`在生产均为RLS OFF，但存在Policy定义；\`publication.editorial_decisions\`、\`publication.publication_snapshots\`同样RLS OFF且有Policy定义。Policy存在不等于生效。此前已确认的Gate Authority读取、DirectorPlan正文/封套配对及SECURITY DEFINER函数ACL问题继续保持HOLD。

## 2. Vercel项目与环境变量元数据

- 项目：\`mohen-agent-2-0\`；项目ID：\`prj_nzfi9XWLJKuIMxWGKmYUrNpcyLtV\`；Team：\`team_hUpVPUMnytgHi0OOs5YVc4NF\`。
- 项目环境变量列表返回101项，\`hiddenProductionEnvCount=0\`；对生产目标变量名进行筛选，未发现项目级\`DATABASE_URL\`。
- 已发现的数据库连接变量（只记录名称，不读取值）：
  - \`MOHEN_PRIVATE_WORKER_DATABASE_URL\`（production）
  - \`MOHEN_PRODUCER_DATABASE_URL\`（production）
  - \`MOHEN_GATE_MACHINE_DATABASE_URL\`（production）
- 另有对应数据库密码类变量，但本轮不读取其值，也不以变量存在推断运行时实际选用。
- 环境变量元数据不能证明当前READY部署实际注入了哪一变量，也不能证明运行时连接池最终登录角色。

## 3. 部署与运行证据

| 项目 | 观测结果 | 证据边界 |
|---|---|---|
| 最新生产部署记录 | \`dpl_41dApgTtswCV55gGoR63p3nUTavJ\`，CANCELED，SHA \`8b4c1b145b1a674bcab83fb20fd44fb49845aa59\` | 不是可运行部署 |
| 最近可确认READY生产部署 | \`dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM\`，READY，SHA \`7c301d1496083bfec0f6b0be48b0950047ce1bb1\` | 早于当前main审查基线 |
| 最近50分钟Vercel运行日志 | 无记录 | 不能证明部署没有历史请求 |
| Supabase当前连接快照 | 未观察到墨痕应用登录角色会话 | 单一时点快照，不代表完整历史连接审计 |

因此，当前无法通过Vercel项目元数据、近期运行日志或Supabase即时连接快照确认实际生产应用连接用户名、角色成员关系及BYPASSRLS。不得用\`postgres\`、\`supabase_admin\`等管理角色的存在推断应用使用了这些角色。

## 4. Supabase生产角色快照

本次只读查询确认以下角色属性：

| 角色 | LOGIN | BYPASSRLS | INHERIT |
|---|---:|---:|---:|
| \`mohen_app_runtime\` | false | false | true |
| \`mohen_m5_worker_login\` | true | false | false |
| \`mohen_d01_attestor_login\` | true | false | true |
| \`mohen_gate_authority\` | false | false | false |
| \`mohen_gate_signer_m5_machine\` | true | false | true |
| \`postgres\` | true | true | true |
| \`supabase_admin\` | true | true | true |

该表是数据库角色目录快照，不是Vercel连接身份映射。此前已核实的角色成员关系、通用queryRows/run与专用事务使用不同身份路径的风险判断继续有效；本轮不重复完整枚举成员关系。

## 5. 七个重点Migration与生产Schema增量回读

### 5.1 生产ledger

下列七个main Migration版本在生产ledger均无同版本登记：

- \`20261114120000_mab_m5_director_plan.sql\`
- \`20261114150000_mab_m5_st07_work_revision.sql\`
- \`20261114180000_mab_m5_st08_submission_snapshot.sql\`
- \`20261114190000_mab_m5_st09_editorial_publish_withdraw.sql\`
- \`20261123120000_mab_m5_st05_st07_project_and_body_authority.sql\`
- \`20261123130000_mab_m5_director_plan_formal_body_authority.sql\`
- \`20261210150000_grant_gate_authority_studio_work_revision_read.sql\`

### 5.2 生产对象与策略快照

| 对象 | RLS | Policy观察 | 当前含义 |
|---|---|---|---|
| \`public.director_plans\` | ON | 0条 | Gate Authority有SELECT GRANT仍不能替代有效Policy；此前抽样指纹读取返回NULL |
| \`studio.director_plans\` | OFF | 2条 | Policy定义存在但不生效 |
| \`studio.work_revisions\` | OFF | 2条 | Policy定义存在但不生效 |
| \`studio.submission_snapshots\` | OFF | 2条 | Policy定义存在但不生效 |
| \`publication.work_revisions\` | ON | 本次未纳入Policy清单复核 | 继续沿用既有报告结论，不扩展推断 |
| \`publication.editorial_decisions\` | OFF | 2条 | Policy定义存在但不生效 |
| \`publication.publication_snapshots\` | OFF | 2条 | Policy定义存在但不生效 |

本轮同时回读：
- \`control.artifact_revision_for(text,uuid)\`为SECURITY DEFINER，Owner为\`mohen_gate_authority\`；当前ACL包含该Owner、\`mohen_producer\`、\`mohen_gate_signer\`、\`postgres\`、\`mohen_app_runtime\`。
- \`studio.persist_private_director_plan\`与\`studio.persist_private_work_revision\`均为postgres Owner、SECURITY DEFINER、生产\`proacl=NULL\`。按PostgreSQL默认函数ACL语义，NULL表示采用默认ACL；其可执行权风险继续按既有Owner待决清单处理，不在本轮修改。
- \`control.artifact_content_columns\`中可见\`director_plan\`正式正文列及\`formal_work_revision\`登记列；这只能证明当前登记内容存在，不证明其由哪一个未登记Migration产生。

**重要判断：** 七个Migration版本未登记，与部分Schema对象/权限/函数效果存在，是两个独立事实。当前证据不能区分“已执行但未登记”“由其他版本/手工SQL产生”“被后续迁移替代”或“生产漂移”。不补登记、不重跑、不回滚、不以当前对象存在替代历史来源追溯。

## 6. 对第一阶段和后续任务的影响

- Vercel实际数据库登录角色及BYPASSRLS仍为NOT_VERIFIED；不解除当前生产身份HOLD。
- Migration目录/ledger/Schema三者的来源关系仍未闭合；七个M5重点版本的历史执行来源需要继续追溯。
- Studio正式资格链、DirectorPlan/WorkRevision双对象关系、RLS/Policy、SECURITY DEFINER ACL与Actor/Owner边界均维持既有HOLD，不因本轮查询自动解除。
- 既有StudioWorkbench 32项能力结论（0 VERIFIED、25 PARTIAL、5 UNVERIFIED、2 HOLD）不变；不重做32项调用链审查。
- 第一阶段仍HOLD，第二阶段仍NOT_READY；本轮不构成第二阶段准入或施工授权。

## 7. 下一步定点任务

1. 对照当前main源码中数据库连接工厂、各专用连接变量及通用queryRows/run调用点，建立“代码入口→环境变量名→连接池→SET ROLE/登录角色→实际业务调用”的静态链；不得读取或输出Secret。
2. 若静态链仍不能证明实际部署选用哪个连接，继续保持NOT_VERIFIED；需要通过已授权、无敏感值输出的运行时身份观测补证，不以解密Secret作为默认手段。
3. 对七个重点Migration按SQL内容、Git历史、生产对象/函数/Policy/GRANT及ledger证据做逐文件来源归因；优先处理M5/ST08/ST09和Gate Authority相关版本。当前对象与历史来源未闭合前，不执行补登记或重跑。
4. 再处理其余65个未登记文件与31个ledger-only版本，按业务域和等效变更分组，不机械重复扫描全部文件。
5. 其他共享工程对象、11领域交接精度、Mapping未闭合关系和批次顺序偏差继续按PLAN V6.15顺序定点处理。

**本报告只记录增量证据，不改变第一阶段HOLD或第二阶段NOT_READY，不授权任何生产变更。**
