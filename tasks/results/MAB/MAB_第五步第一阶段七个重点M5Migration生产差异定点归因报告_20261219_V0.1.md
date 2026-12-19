# MAB第五步第一阶段｜七个重点M5 Migration生产差异定点归因

版本：V0.1｜日期：2026-12-19（UTC+8）
仓库：\`xiezuojie03-web/mohen-agent-2.0\`｜分支：\`main\`
依据：PLAN V6.15 §4.2—§4.3.0；Migration目录与生产账本全量对账V0.1；StudioWorkbench 32项能力级调用链V0.2；Studio私有持久化函数ACL追加报告V0.1；本轮main Migration原文与Supabase生产只读回读。
范围固定为PLAN及既有报告明确点名的7个M5 Migration，不扩展为84个Migration逐文件重审。只读核验；不执行Migration、DDL/DML、GRANT/REVOKE、Secret读取、配置修改或部署。

## 1. 执行摘要

七个重点Migration在生产\`supabase_migrations.schema_migrations\`中均无同版本登记。生产Schema中存在部分对应对象、Policy、函数和权限效果，但存在明确差异，不能把“对象存在”当成“Migration已按原文件完整执行”。

本轮逐文件读取了main原始SQL，记录Blob SHA、预期设计效果，并与生产ledger、RLS、Policy及角色表权限进行定点对照。结论分为：

- **有相符效果但执行来源未证：** \`20261210150000\`对\`mohen_gate_authority\`授予\`studio.work_revisions SELECT\`，生产当前可观察到该SELECT权限，但版本未登记。可能由该Migration或等效SQL产生，不能确认来源。
- **存在对象/Policy但关键执行效果不符：** \`20261114120000\`、\`20261114150000\`、\`20261114180000\`、\`20261114190000\`。生产相应表有部分Policy定义，但RLS为OFF；若表RLS关闭，Policy不生效。部分Migration预期的角色直接表权限在当前生产快照中也不存在。
- **后续权威迁移有生产效果，但历史来源未闭合：** \`20261123120000\`、\`20261123130000\`。当前\`artifact_revision_for('director_plan')\`按后续设计应读取\`public.director_plans\`；生产有Gate Authority对public正文表的SELECT，但该表RLS ON/0 Policy，既有定点探针返回NULL。两版本仍无ledger登记，不能确认具体执行来源。
- **安全函数ACL差异继续成立：** \`20261114120000\`、\`20261114150000\`预期对私有持久化函数撤销默认执行权并仅授权app_runtime；生产对应两个函数为postgres Owner、SECURITY DEFINER、\`proacl=NULL\`（默认ACL），与最小权限意图不符。既有报告还确认非业务身份存在函数执行权，未授权本轮修复。

**总体归因：7/7未登记；当前证据支持至少存在生产Schema/权限漂移或等效手工执行的可能，但不足以把每个版本归类为“已执行未登记”。** 七个版本的最终来源类别均保持\`UNRESOLVED_SOURCE\`，并记录可验证的当前效果差异；禁止补登记、重跑或回滚。

## 2. 七个版本逐项对照

### 2.1 \`20261114120000_mab_m5_director_plan.sql\`

- main Blob SHA：\`a012162b537c806a440b27587eac65dddfdcd7df\`。
- 预期：创建\`studio.director_plans\`；启用RLS；建立app_runtime ALL与Gate Authority SELECT Policy；撤销PUBLIC/其他角色直接权限，仅向app_runtime授予SELECT/INSERT/UPDATE/DELETE、向Gate Authority授予SELECT；\`persist_private_director_plan\`为SECURITY DEFINER并仅授予app_runtime EXECUTE；\`artifact_revision_for\`初始将director_plan映射到studio表。
- 生产：\`studio.director_plans\`存在，RLS OFF，2条Policy定义存在但不生效；当前\`mohen_app_runtime\`与\`mohen_gate_authority\`对该表无直接SELECT/INSERT/UPDATE/DELETE权限；\`public.director_plans\`后续已成为正式正文权威。
- 生产函数：\`studio.persist_private_director_plan\`为postgres Owner、SECURITY DEFINER、ACL NULL，与原Migration的REVOKE PUBLIC/GRANT app_runtime意图不一致。
- 判断：对象存在不证明该Migration已按原文执行；RLS、权限、函数ACL均有差异。后续\`20261123130000\`改变director_plan指纹权威，不得按本版本早期studio映射认定当前目标。
- 状态：\`NOT_REGISTERED + EFFECT_DRIFT + SOURCE_UNRESOLVED\`。

### 2.2 \`20261114150000_mab_m5_st07_work_revision.sql\`

- main Blob SHA：\`d269d95fe441d4c9652ad3a3b9ed3aaf59013540\`。
- 预期：创建私有资格/引用层\`studio.work_revisions\`；启用RLS；建立app_runtime ALL与Gate Authority SELECT Policy；app_runtime具表CRUD，Gate Authority具SELECT；持久化函数撤销PUBLIC执行权并仅授予app_runtime。
- 生产：表存在，RLS OFF，2条Policy定义存在但不生效；当前app_runtime无该表直接CRUD；Gate Authority有SELECT（与后续\`20261210150000\`目标相符，但来源未证）。
- 生产函数：\`studio.persist_private_work_revision\`为postgres Owner、SECURITY DEFINER、ACL NULL，与最小权限意图不符。
- 语义：后续\`20261123120000\`将publication.work_revisions确认为正式正文，studio表是资格/引用封套；不能把studio表视为第二正文权威。
- 判断：RLS/Policy/角色权限/函数ACL与原Migration不一致；Gate SELECT虽存在，不能证明本版本执行。
- 状态：\`NOT_REGISTERED + EFFECT_DRIFT + SOURCE_UNRESOLVED\`。

### 2.3 \`20261114180000_mab_m5_st08_submission_snapshot.sql\`

- main Blob SHA：\`18bb2477bb0290c96b8940bf63455508d1328aea\`。
- 预期：创建append-only\`studio.submission_snapshots\`；启用RLS；app_runtime ALL/限定读写Policy及Gate Authority SELECT Policy；撤销其他角色权限，仅授予app_runtime SELECT/INSERT和Gate Authority SELECT；建立不可变触发器及持久化快照函数。
- 生产：表存在，RLS OFF，2条Policy定义存在但不生效；当前app_runtime和Gate Authority均无直接表SELECT/INSERT/UPDATE/DELETE权限。
- 生产样本与历史无隔离保护脚本fixture匹配的事实继续按ST08/ST09生产数据报告处理，不能作为当前真实UI/业务PASS。
- 判断：表与Policy定义存在，但RLS及直接权限状态与原文件意图明显不一致；函数/触发器的来源和生产行为不能仅凭对象存在归因。
- 状态：\`NOT_REGISTERED + EFFECT_DRIFT + SOURCE_UNRESOLVED\`。

### 2.4 \`20261114190000_mab_m5_st09_editorial_publish_withdraw.sql\`

- main Blob SHA：\`713820ed6b845d60d668ac2adc359c397f4ce8df\`。
- 预期：创建append-only\`publication.editorial_decisions\`、\`publication.publication_snapshots\`及\`publication.withdrawals\`；各表启用RLS，建立app_runtime/operator只读Policy，撤销广泛权限并授予app_runtime与editorial_operator SELECT；发布/核签/撤回函数限定EXECUTE角色。
- 生产：
  - \`publication.editorial_decisions\`存在，RLS OFF，2条Policy定义存在但不生效；app_runtime与editorial_operator当前无直接SELECT权限。
  - \`publication.publication_snapshots\`存在，RLS OFF，2条Policy定义存在但不生效；app_runtime与editorial_operator当前无直接SELECT权限。
  - \`publication.withdrawals\`存在，RLS OFF，2条Policy定义存在但不生效；app_runtime与editorial_operator当前无直接SELECT权限。
  - \`publication.published_pointers\`为RLS ON并有public SELECT Policy；当前所查角色均无直接表权限，具体公开消费路径另受其自身策略/函数合同约束。
- 判断：RLS、Policy和直接权限状态与原Migration设计不一致；对象存在不能证明Migration已按原文件执行。正式UI运营核签/发布链是否实际调用，仍以StudioWorkbench调用链报告为准，不在本报告重做。
- 状态：\`NOT_REGISTERED + EFFECT_DRIFT + SOURCE_UNRESOLVED\`。

### 2.5 \`20261123120000_mab_m5_st05_st07_project_and_body_authority.sql\`

- main Blob SHA：\`1673db8ede4333e5990a5ab6ef9b857745baf5c\`。
- 预期：将\`public.director_plans\`作为正式DirectorPlan正文、\`publication.work_revisions\`作为正式WorkRevision正文；studio层保留封套/引用语义；为WorkRevision封套建立\`formal_revision_id\`关联；调整\`artifact_revision_for\`以读取publication正式正文和studio封套引用；授予Gate Authority读取publication正文的最小权限。
- 生产：此前已确认public DirectorPlan 21行、studio DirectorPlan 3行，plan_id交集0；publication WorkRevision 26行、studio WorkRevision 5行，revision_id交集0、studio formal_revision_id 0/5非空。生产Gate Authority具publication.work_revisions SELECT；\`artifact_revision_for\`当前版本已按后续director_plan权威迁移进一步变更。
- 判断：部分设计效果/权限存在，但对象配对关系没有形成；不能据此认定本Migration按原文执行，也不能把当前零交集归因于单一Migration。版本未登记。
- 状态：\`NOT_REGISTERED + PARTIAL_EFFECT_WITH_RELATION_GAP + SOURCE_UNRESOLVED\`。

### 2.6 \`20261123130000_mab_m5_director_plan_formal_body_authority.sql\`

- main Blob SHA：\`e9ed9b8c7bda25fb4ab29ff990426281d4c58a71\`。
- 预期：把\`artifact_revision_for('director_plan')\`从studio封套映射调整为\`public.director_plans\`正式正文；授予Gate Authority读取public正文和\`control.artifact_content_columns\`所需的最小权限。
- 生产：Gate Authority对\`public.director_plans\`及\`control.artifact_content_columns\`有SELECT；public表RLS ON/0 Policy；既有抽样调用\`artifact_revision_for\`对现存plan_id返回NULL，说明GRANT不等于RLS下可读。
- 判断：函数权威映射/部分GRANT与后续设计一致，但Gate资格链仍被RLS/Policy阻断；版本未登记，执行来源未证。
- 状态：\`NOT_REGISTERED + PARTIAL_EFFECT_WITH_RLS_BLOCK + SOURCE_UNRESOLVED\`。

### 2.7 \`20261210150000_grant_gate_authority_studio_work_revision_read.sql\`

- main Blob SHA：\`270eefd38c16a223c737ea344605a6c603e5a99e\`。
- 预期：为Gate Authority补充studio Schema USAGE及\`studio.work_revisions SELECT\`，以便SECURITY DEFINER资格指纹函数读取封套并解析正式正文。
- 生产：Gate Authority当前对\`studio.work_revisions\`具SELECT，studio Schema USAGE此前已确认；版本仍未登记。
- 判断：生产效果与Migration目标一致，但不能确认由此版本、其他等效SQL或后续修复产生。该授权不能解除DirectorPlan public表RLS/Policy阻断，也不能证明studio封套与publication正文已建立配对。
- 状态：\`NOT_REGISTERED + MATCHING_EFFECT_SOURCE_UNRESOLVED\`。

## 3. 交叉结论

1. 七个版本全部未登记是确定事实；当前Schema对象、Policy、GRANT和函数存在是另一组事实。两者不能互相替代。
2. 生产RLS关闭但Policy定义存在，说明策略文本并不生效；不能以“有Policy”标记安全PASS。
3. 表级GRANT与RLS行策略是两个独立门槛；\`public.director_plans\`的Gate Authority SELECT不能克服RLS ON/0 Policy。
4. 后续正文权威已明确：\`public.director_plans\`为正式DirectorPlan正文；\`publication.work_revisions\`为正式WorkRevision正文；\`studio.*\`为私有资格/引用封套。不得合并两层对象，也不得把两层对象零交集视为可忽略。
5. 私有持久化函数生产Owner/SECURITY DEFINER/ACL状态与早期Migration最小权限意图不一致，Actor/Owner约束另有既有证据缺口。
6. 这些结果对StudioWorkbench 32项能力、DirectorPlan/WorkRevision双对象配对、Gate资格链、正式投稿/运营核签链形成实际阻断；不能把Migration审查结果直接折算为能力实现PASS。

## 4. 有界后续动作

本报告不扩展为84个Migration再次全量扫描。下一步仅允许：
1. DB Owner依据Git提交/部署/数据库审计记录，对上述7个版本的执行来源作最终归因；现有证据不足时保留\`UNRESOLVED_SOURCE\`。
2. 对当前RLS、Policy、GRANT、函数ACL及DirectorPlan/WorkRevision对象配对形成一个聚合STC-06专业施工输入；不得按7个Migration拆成7次重复施工。
3. 任何Migration补登记、重跑、DDL、RLS/GRANT/REVOKE、函数替换和数据回填均须DB/Security Owner专项授权、隔离验证和回退方案；本报告不授权实施。

## 5. 第一阶段/第二阶段影响

- 七个Migration来源归因仍有DB Owner历史证据待决；生产差异已明确，不再重复读取同一组Migration原文和当前表权限快照。
- 第一阶段继续HOLD；第二阶段继续NOT_READY。
- 此项进入PLAN V6.15 §4.3.0第9项Migration账本全量对账的定点补充，不扩大原有84/50/65/31全量差异清单。
- MAB第二阶段实际施工仍回归STC-06任务管理，由原STC专业责任方执行；本轮没有进行任何生产变更。
