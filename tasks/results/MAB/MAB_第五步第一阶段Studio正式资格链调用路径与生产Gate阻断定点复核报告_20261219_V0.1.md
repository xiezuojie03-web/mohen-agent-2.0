# MAB第五步第一阶段｜Studio正式资格链调用路径与生产Gate阻断定点复核报告

版本：V0.1｜日期：2026-12-19（UTC+8）  
仓库/分支：xiezuojie03-web/mohen-agent-2.0 / main  
代码审查基线HEAD：1f8781bac4e8c76080c82ecc1edc84a3b5e0a0a7  
生产部署：dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM / 7c301d1496083bfec0f6b0be48b0950047ce1bb1  
任务性质：继续StudioWorkbench共享对象的真实投稿/资格链定点核验；只读，不重做步骤1.1—1.4，不启动第二阶段。

## 1. 本批范围与源码基线

本批追踪Studio作品从提交到正式资格链的真实调用路径，核对应用是否实际调用私有DirectorPlan、WorkRevision和SubmissionSnapshot数据库函数，并将代码与生产Schema、函数定义、RLS和GRANT交叉验证。

关键源码Blob：

| 文件 | Blob SHA |
|---|---|
| apps/web/app/api/works/[id]/submit/route.ts | 09b70e8d4bc0418a1f58e5a6133f4b96125ac3d0 |
| apps/web/lib/publication.ts | 324e529f98f4d121082eba9b9b2f0e34ff9d9a83 |
| apps/web/lib/studio-formal-qualification.ts | ea73ec13506f85a076c0ed4a31bf7d6dfd8ec3bf |
| apps/web/lib/formal-publication-chain.ts | 4962b42216ca79705d8a575953745875937ab527 |
| apps/web/lib/studio-director.ts | 9255fb5db8b26596b04df3bdd04be5a323684db3 |
| supabase/migrations/20261114120000_mab_m5_director_plan.sql | a012162b537c806a440b27587eac65dddfdcd7df |

以上四个投稿/资格链关键应用文件在最近READY生产部署SHA 7c301d1... 下读取的Blob SHA与当前main一致。故本批调用链不仅存在于main，也与可确认的最近READY生产部署源码一致。

## 2. 当前真实投稿调用链

### 2.1 HTTP入口

POST /api/works/{id}/submit：
1. 要求有效Session；
2. 通过canAccess("publication.works", id, session.uid, isOperatorSession(session))核验Owner/Operator；
3. 读取指定revision_id；
4. 调用submitWork(workId, revisionId, session.uid)。

这条API入口有应用层Owner/Operator核验；但其后数据库操作主要走通用queryRows，不是Project/Asset专用事务的SET LOCAL ROLE + Session Token路径。

### 2.2 Studio资格准备

submitWork先调用ensureStudioWorkQualification(revisionId)。该函数：

1. 从publication.work_revisions和publication.works读取精确正文、项目绑定；
2. 从正文的director_source.plan_id识别Studio Plan；没有该绑定的Legacy Revision沿用旧投稿路径；
3. 从public.director_plans读取Plan并核对project_id；
4. 核验项目生产Run、当前G4、合格world_projection及已核验原件；
5. 若studio.director_plans尚无该plan_id，直接通过queryRows INSERT私有Plan封套；
6. 调用control.artifact_revision_for('director_plan', planId)取得Plan内容哈希；
7. 哈希存在时才提交/复用Plan G5；
8. Plan G5通过后，直接INSERT studio.work_revisions封套，明确设置formal_revision_id = revision_id；
9. 调用control.artifact_revision_for('work_revision', revisionId)取得正文修订哈希，再提交/复用Work G5。

因此，当前应用并不是调用studio.persist_private_director_plan或studio.persist_private_work_revision完成封套写入，而是在ensureStudioWorkQualification内直接SQL写入两张Studio表。两个SECURITY DEFINER函数在当前应用链中未发现调用点。

### 2.3 正式快照

Plan G5与Work G5均取得后，submitWork再调用getFormalRevision。只有当studio.work_revisions.formal_revision_id = revision_id时，才识别为正式封套。

随后formalSubmit调用：

studio.persist_private_submission_snapshot(snapshot_id, revision_id, project_id, submitted_by)

该函数负责精确修订与项目绑定、只能提交作品最新修订、当前G5 PASS及artifact_revision未变化、原件身份/校验状态/机器读取与保留权利，以及冻结不可变SubmissionSnapshot。

所以，三个私有数据库函数中：
- persist_private_director_plan：当前应用未发现调用；应用实际直接INSERT；
- persist_private_work_revision：当前应用未发现调用；应用实际直接INSERT并设置formal_revision_id；
- persist_private_submission_snapshot：当前应用存在正式调用路径，由formalSubmit调用。

## 3. 生产Gate阻断：DirectorPlan artifact_revision返回NULL

### 3.1 当前生产函数实际映射

生产control.artifact_revision_for(text,uuid)为SECURITY DEFINER，Owner为mohen_gate_authority。其当前函数定义将director_plan映射到public.director_plans(plan_id)，而不是studio.director_plans(plan_id)。

生产实际权限事实：
- public.director_plans：RLS ON、Policy数量0；
- mohen_gate_authority：有SELECT表级GRANT，但无BYPASSRLS；
- 因RLS开启且没有Policy，Gate Authority虽有表级SELECT，实际不能读取任何行；
- 对现存public plan_id进行control.artifact_revision_for('director_plan', plan_id)只读调用，函数返回NULL。

这不是单纯的GRANT缺失，而是表级GRANT存在、RLS行策略缺失，导致SECURITY DEFINER函数仍无法读取行。

### 3.2 当前应用的确定性阻断点

ensureStudioWorkQualification在插入studio.director_plans封套后，立即调用artifactRevisionFor("director_plan", planId)。若返回NULL，函数直接返回plan_artifact_revision_unavailable，不再进入Plan G5、Work封套写入和Work G5。

当前生产函数仍映射public，且Gate Authority对public.director_plans受RLS无Policy阻断；同时public/studio两表当前plan_id交集为0。因此，对达到前置Run/G4/Projection/Original条件的Studio投稿，当前代码在Plan artifact_revision步骤无法通过，正式资格链不能完成。

由于ensureStudioWorkQualification不是一个跨全部步骤的数据库事务，若已先插入Studio Plan封套，随后artifact_revision失败，该封套写入不会随函数返回而自动回滚。不能据此推断现有3行studio.director_plans均由该路径产生，但必须检查其UNASSESSED/孤立状态和后续重试语义。

### 3.3 与当前main Migration的差异

当前main文件20261114120000_mab_m5_director_plan.sql拟：
- 将control.artifact_revision_for('director_plan')映射到studio.director_plans；
- 启用studio.director_plans RLS；
- 创建Gate Authority SELECT Policy；
- GRANT Gate Authority SELECT；
- 由Studio私有Plan承接H1/H2/H3资格对象。

但生产migration ledger没有20261114120000；生产实际函数仍映射public，studio.director_plans仍RLS OFF，Gate Authority对studio.director_plans没有SELECT。故该Migration的预期变更没有在生产完整生效。不得直接重跑Migration或补Grant；应先核对实际执行来源、迁移差异和回退条件。

## 4. WorkRevision正式封套的实际状态

### 4.1 当前应用直接插入路径

ensureStudioWorkQualification在Plan G5通过后直接INSERT studio.work_revisions，并设置formal_revision_id = revision_id。这与formal-publication-chain.ts的getFormalRevision条件一致；因此这条应用路径设计上可以把publication.work_revisions作为唯一正文，把studio.work_revisions作为资格/发布封套，而不是复制第二份正文真源。

### 4.2 当前生产数据

| 对象 | 行数 | formal_revision_id非空 |
|---|---:|---:|
| publication.work_revisions | 26 | 不适用 |
| studio.work_revisions | 5 | 0 |

当前两表revision_id交集0、work_id交集0；studio现有5行的formal_revision_id全部为NULL。因而现有5行均不满足getFormalRevision的正式封套识别条件。

生产control.artifact_revision_for('work_revision')：
- 对publication正文修订可返回有效哈希；
- 对当前5条studio修订返回NULL，因为它们formal_revision_id均为NULL。

因此，当前数据库中尚无已验证的publication正文—studio正式封套一对一关联实例。

### 4.3 私有WorkRevision数据库函数的潜在缺陷

生产studio.persist_private_work_revision：
- Owner=postgres；
- SECURITY DEFINER；
- ACL为NULL；
- 具备studio schema USAGE的mohen_app_runtime与mohen_gate_authority可执行；
- 函数插入studio.work_revisions时没有设置formal_revision_id；
- 返回值又调用control.artifact_revision_for('work_revision', p_revision_id)。

该函数若被直接调用，插入的studio行没有formal_revision_id，也没有对应publication正文行时，artifact_revision将为NULL。它与当前应用直接INSERT并设置formal_revision_id的路径不一致。该函数目前未发现应用调用点，不能把它视为当前正式写入路径。

## 5. 私有数据库函数的权限与身份边界

生产三个函数：
- studio.persist_private_director_plan
- studio.persist_private_work_revision
- studio.persist_private_submission_snapshot

共同事实：
- Owner均为postgres；
- 均为SECURITY DEFINER；
- proacl均为NULL；
- mohen_app_runtime和mohen_gate_authority均有EXECUTE；
- 两角色均有studio schema USAGE；
- mohen_app_runtime和mohen_gate_authority均为NOLOGIN、无BYPASSRLS。

ACL NULL意味着函数仍沿用默认PUBLIC EXECUTE权限；当前schema USAGE限制了普通anon/authenticated/service_role直接经studio schema调用，但这不是显式最小化函数ACL的证明。

函数体身份校验：
- persist_private_director_plan核验项目存在且ACTIVE，但未在函数内核验调用者是项目Owner；agent_context/projection只做存在性检查，未在函数内证明与同一project绑定。
- persist_private_work_revision核验项目ACTIVE、Plan项目绑定、G5 PASS current及CAS，但没有将p_creator_id与当前登录用户核对，也未在函数内核验调用者Owner。
- persist_private_submission_snapshot核验精确修订、项目、最新版本、G5、原件及权利，但p_submitted_by没有在函数内与当前Actor/项目Owner核对。

当前HTTP提交入口有Owner/Operator应用层核验；但这些SECURITY DEFINER函数本身没有完整的数据库Actor/Owner边界。由于实际Vercel DATABASE_URL登录角色尚未验证，不能将API层校验等同于所有数据库调用路径的安全保证。函数在任何新API/Worker中接入前，必须先补齐Actor/Owner、Project Scope、引用归属和最小EXECUTE权限。

## 6. 本批能力级结论

| 对象/能力 | 判断 | 证据 |
|---|---|---|
| Studio投稿入口Owner校验 | 已验证应用层存在 | submit Route调用canAccess |
| Studio正式资格链 | 部分实现、生产阻断 | ensureStudioWorkQualification存在，但Plan artifact_revision返回NULL |
| public/studio DirectorPlan | 生命周期未闭合 | production函数映射public；main Migration拟切换studio但未应用；两表无plan_id交集 |
| Studio WorkRevision封套 | 设计路径存在，生产实例未形成 | 当前5行formal_revision_id全NULL；应用路径在Plan G5后才插入 |
| persist_private_director_plan | 未被当前应用调用 | 当前应用由ensureStudioWorkQualification直接INSERT |
| persist_private_work_revision | 未被当前应用调用，函数自身formal_revision_id缺失 | 函数返回artifact_revision可能为NULL |
| persist_private_submission_snapshot | 当前应用存在调用路径 | formalSubmit调用；但上游Plan G5当前无法完成 |
| Gate Authority读取DirectorPlan | 生产实际失败 | SELECT GRANT存在，但RLS ON/0 Policy，artifact_revision_for返回NULL |
| Vercel通用DB登录角色 | NOT_VERIFIED | 无活动连接可归因，DATABASE_URL实际角色未确认 |

本批结论：Studio正式资格链存在明确生产阻断，不能认定M5 Studio创作→资格→投稿快照链已在生产闭环。该结论不等于Legacy作品投稿链全部失效；两条路径必须区分。

## 7. Owner与专业责任方待决

### 7.1 已确认的技术事实
1. 当前生产artifact_revision_for把director_plan映射public，Gate Authority读不到RLS无Policy的public.director_plans行，函数返回NULL。
2. 当前main 20261114120000 Migration拟改为studio映射并启用Gate Policy，但生产账本和Schema未反映该变化。
3. Studio提交路径通过ensureStudioWorkQualification直接写入私有Plan/Work封套，不调用persist_private_director_plan/persist_private_work_revision。
4. 当前5条studio.work_revisions均无formal_revision_id，不能被getFormalRevision识别。
5. persist_private_work_revision没有设置formal_revision_id；若被直接使用，返回的work_revision artifact_revision无法由现有formal映射保证。
6. persist_private_submission_snapshot有正式调用路径，但依赖上游Plan/Work G5及artifact_revision有效。
7. 三个SECURITY DEFINER函数均由postgres拥有、ACL NULL，且函数体缺少完整Actor/Owner核验。

### 7.2 需要Owner/专业责任方决定
1. Studio私有DirectorPlan是否作为正式资格真源；若是，是否确认采用main Migration拟定的studio映射、RLS Policy和最小Grant，还是采用其他经过验证的方案。
2. 正文与封套的一对一关联键、正式修订版本生命周期及旧数据处理规则。
3. 应用直接INSERT与SECURITY DEFINER函数二选一还是分层使用；统一后必须只有一个可验证写入路径。
4. SECURITY DEFINER函数的Owner、EXECUTE授权、Actor/Owner/Project Scope校验应如何收敛。
5. 生产数据库通用连接角色如何与app_runtime/Gate Authority职责匹配。

以上属于设计/权限治理决策；本批只报告事实，不替Owner选择，不执行Migration、RLS、GRANT或数据修复。

## 8. 下一批工作

1. 对ensureStudioWorkQualification中Plan封套INSERT后的失败路径、幂等/孤立行恢复、重试和事务边界做能力级核验。
2. 对生产Gate Authority的artifact_revision_for及G5候选/审计链，追踪其调用方、RLS可见性和Receipt依赖；不通过调用写函数验证。
3. 继续核对Studio WorkRevision正式封套与投稿快照的读写、资格、撤回、发布生命周期。
4. 对三个SECURITY DEFINER函数完成调用方/ACL/Owner/项目边界审查，并与当前应用直接SQL路径做差异矩阵。
5. 继续确认Vercel实际DATABASE_URL登录角色；若无法从只读生产证据确认，保持NOT_VERIFIED。
6. 本批未执行任何生产写操作；后续任何修复均需另行专项授权，实际施工回归STC-06既有体系。

本报告不改变MAB第一阶段定义，不更新308项策略状态，不启动第二阶段实际工程施工。


## 9. 连接角色拓扑补充：通用DATABASE_URL与Machine Signer共用连接池

### 9.1 当前源码的连接复用事实

生产部署源码中的packages/data-access/src/node-pg-client.mjs只读取process.env.DATABASE_URL创建单一Node PG Pool：
- queryRows/queryValue/pgRun均使用该Pool；
- createAppTransaction从该Pool取连接并SET LOCAL ROLE mohen_app_runtime；
- studio-formal-qualification.ts中的machineDecide也从同一个getNodePgPool取连接，并SET ROLE mohen_gate_signer_m5_machine；
- machineDecide没有读取MOHEN_GATE_MACHINE_DATABASE_URL，也没有创建独立的机器签发连接池。

Vercel项目环境变量元数据中存在MOHEN_PRIVATE_WORKER_DATABASE_URL、MOHEN_PRODUCER_DATABASE_URL、MOHEN_GATE_MACHINE_DATABASE_URL等专用变量名；本批没有读取任何连接串/密钥值。当前被审查的Node PG连接工厂没有使用上述专用变量。

### 9.2 生产LOGIN角色拓扑

生产全部LOGIN角色与关键权限探针显示：

| LOGIN角色 | BYPASSRLS | app_runtime成员 | machine_signer成员 | 关键可见性 |
|---|---:|---:|---:|---|
| mohen_m5_worker_login | false | true（NOINHERIT） | false | 默认不继承app_runtime；无public/publication/studio/control schema USAGE |
| mohen_d01_attestor_login | false | false | true | 可读部分Gate/Studio对象；无publication、public及studio.projects访问 |
| mohen_m5_producer_login | false | false | false | 仅有mohen_producer成员关系，缺少上述应用数据表访问 |
| mohen_gate_signer_m5_machine | false | false | true（自身） | 可执行机器签发函数，但缺少应用正文/Project表访问 |
| postgres | true | true | true | 对所需Schema/表可见，并可切换两种角色 |
| supabase_admin | true | true（超级用户） | true（超级用户） | 超级用户，可切换两种角色 |

另有supabase_etl_admin、supabase_read_only_user具BYPASSRLS，但不具machine_signer成员关系；前者属于ETL管理角色，后者为只读角色，均不能替代当前代码所需的双角色切换。

mohen_app_runtime自身虽有studio/control schema USAGE，但没有public/publication schema USAGE，也没有control.production_runs和control.gate_audits的SELECT。它不能单独执行ensureStudioWorkQualification中全部通用queryRows查询。mohen_m5_worker_login的NOINHERIT意味着即使它是app_runtime成员，普通queryRows也不会自动继承该角色；只有显式SET ROLE的专用事务才取得app_runtime权限。

### 9.3 对Vercel运行时身份的判断

当前源码将通用应用SQL、Project/Asset专用事务及Machine Signer切换都绑定到同一个DATABASE_URL连接池。按生产现有LOGIN角色与权限拓扑：
- mohen_m5_worker_login可以切换app_runtime，但不能切换machine_signer，且通用queryRows默认不切换app_runtime；
- mohen_d01_attestor_login可以切换machine_signer，但不能切换app_runtime，且缺少public/publication正文访问；
- 现有其他专用登录角色也不具备完整的应用数据访问与Machine Signer双重能力；
- 在已枚举的LOGIN角色中，只有postgres或supabase_admin能够同时满足当前代码所需的两种角色切换和广泛应用表访问。

因此，若生产MOHEN_GATE_MACHINE_SIGNING_ENABLED=true且当前Machine Signer代码路径实际运行，当前单一DATABASE_URL设计在现有角色拓扑下高度依赖postgres/supabase_admin级连接；若DATABASE_URL使用专用低权限worker/attestor角色，则相应通用查询或SET ROLE步骤会失败关闭。若Machine Signer未启用，Studio资格链也会因machine_signing_isolation_required失败关闭。

本批未读取Vercel DATABASE_URL的秘密值，pg_stat_activity也未观察到可归因于Vercel的连接；所以实际配置的登录用户名仍标记NOT_VERIFIED。上述是由源码连接复用和生产角色权限矩阵支持的高置信架构推断，不冒充运行时直接观测。

### 9.4 验收影响

这项发现把“Vercel实际数据库角色待验证”进一步收敛为明确的架构问题：
1. 不能把Project/Asset专用事务的SET LOCAL ROLE app_runtime安全边界外推到通用queryRows/run。
2. 当前同一个DATABASE_URL同时承担业务查询与机器签发角色切换，未体现Producer/Attestor连接隔离。
3. 若最终确认使用postgres/supabase_admin，则业务访问实际依赖BYPASSRLS管理连接；RLS关闭表及RLS ON/0 Policy表的纵深防御风险不能被应用层guard掩盖。
4. Vercel已配置的专用MOHEN_GATE_MACHINE_DATABASE_URL没有在本批审查的Node PG连接工厂中被使用，需确认是否为配置遗留或代码接线缺失。

第一阶段安全验收保持HOLD。Owner/DB/Security责任方需明确Producer、App Runtime、Gate Attestor各自连接池及角色切换合同；不得在本轮修改环境变量、连接串、GRANT或部署。


## 10. ensureStudioWorkQualification失败、幂等与事务边界补充

### 10.1 不是一个原子事务

ensureStudioWorkQualification使用通用queryRows逐条执行SQL；该函数没有把“Plan封套插入→Plan artifact_revision→Plan G5→Work封套插入→Work artifact_revision→Work G5”包在同一个BEGIN/COMMIT事务中。

因此：
- Plan封套INSERT成功、artifact_revision返回NULL时，Plan行已经独立提交，不会随函数返回失败自动回滚；
- Plan G5成功、Work封套INSERT后Work G5失败时，Work封套也可能留下；
- 机器签发未开启、签发失败或后续依赖失败，都可能在前序步骤已经写入后终止。

### 10.2 Retry只按ID判断存在，不校验绑定一致性

当前Plan幂等检查只有：

SELECT 1 FROM studio.director_plans WHERE plan_id = ...

存在即跳过INSERT；没有同时核对project_id、title、method_version、H1/H2/H3、qualification、payload或Owner/来源绑定。

当前Work幂等检查只有：

SELECT 1 FROM studio.work_revisions WHERE revision_id = ...

存在即跳过INSERT；没有同时核对work_id、project_id、creator_id、depends_on_director_plan、content_hash、formal_revision_id和revision_no。

因此，失败后的重试不会自动修复或证明已有封套正确；如果已有行绑定错误或内容过期，当前逻辑也不会更新或拒绝。需专门设计孤立行识别、绑定复核、重试和回滚规则，不能直接删除或覆盖生产行。

### 10.3 H1/H2/H3与上游引用的能力级完整性不足

当前直接INSERT路径的私有Plan封套：
- H1 discovery refs直接取最新G4 audit的object_id；
- H2只写入director_ab_choice及selectedSide；
- H3写入通用kind=beats/source=commitWorkRevision；
- alternative_plans只写plan_a/plan_b两个标签；
- method_version使用硬编码source-sha256:mab-m5-isolated；
- story_seed和agent_context依赖数组为空，projection依赖取同项目最近3条G5投影；
- 原件集合取项目内全部STORED_VERIFIED且rights_declared的原件，而非逐项核对当前作品/Plan实际引用。

函数虽读取public.director_plans的delegation_id、root_task_ref和research_snapshot_hash，但本段后续私有封套构造没有逐项验证这些引用与当前G4/Projection/Original证据的精确对应关系。该路径目前不能作为完整H1/H2/H3能力链通过验收。

### 10.4 对第一阶段的判断

1. 当前资格链有明确的Plan artifact_revision生产Gate阻断；
2. 失败后可能留下已提交的UNASSESSED Plan/Work封套；
3. 重试仅按ID跳过，不验证既有对象的Project/Owner/Content绑定；
4. 当前直接INSERT路径没有使用已存在的私有持久化函数，且与函数的校验合同不同；
5. 资格链写入的H1/H2/H3和上游证据引用仍不足以证明32项关联能力的完整专业实现。

因此，这不是单一RLS补丁即可解决的问题；需要先由Owner/架构/DB/Security责任方确认唯一写入路径、封套真源、幂等与事务边界，再形成STC-06内的定点工程整改任务。本批不执行任何生产数据修复或函数调用。
