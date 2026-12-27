# 02｜迁移来源、运行身份与数据库权限

STC-00／DB、安全、Runtime。先离线对账、只读核实实际连接角色。来源核查时禁止补登记、重跑、回滚、发起 Run 或改权限。必要整改按工作协议§6和B3 §18.6另行过专业门，在同一轮连续执行，先做隔离演练、备份还原及哈希核对，留回滚路径。

**本卡依赖**　先只读核连接身份与迁移来源。06/07/09只引用既有同源证据，缺必验依据时记录具体阶段并停卡，不预做后卡。引用01反例，向03交权限与运行基线，不同时开卡。

**主责能力（1）**　DLG-007

**[已有实现与余项](README.md#reuse)**　继承迁移账57条、H-09七表RLS对齐与原隔离证据，先比迁移原文和目标库实况。production-execute 路由存在，独立运行身份与令牌拒绝另查，不重放迁移。

**整卡准出**　核Schema、运行身份、RLS、函数最小权限、M5阶段责任和回执交接（06/07/09分别提供源端证据），验证备份还原、实际角色正反例与回滚。业务签发仍归原专业。 不补造迁移账。D00独立服务权限只阻断该部署及下游，03管部署包，06管原任务恢复。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## 本卡施工速查

**动工边界**　原 A 线设计范围 DLG-007。[按本卡筛准入](Sources.md#scope-filter)，后续明确授权仅覆盖对应动作；未列项也须核原限制。

**源端与消费端分验**　先比对当前实际角色、来源和租约；同一任务以有效租约正常推进一次，再测过期持有人、重复投递和未知回执，后两者先对账。不得为验证新合同批量接管历史 Run。具体阶段的业务签发不能由运行身份代签。

先核下表对应的现有回执，仍有差额才动工。左列定位原范围、代码与验收，右列核设计增量、限制和明细。中列是重点用例，整卡准出仍覆盖全部适用项。按 [专业合同索引](Sources.md#contracts) 取对应条款。

| 工作包 | 核差动作与预期结果 | 设计与明细 |
|---|---|---|
| [WP-G7-01](#wp-g7-01-scope) · 迁移来源 | 按目标对象比对迁移、ledger 和实际 Catalog，留差异及恢复校验。来源不明不得补造登记或重放。 | [部署](../../../../specs/OPERATIONS_DEPLOYMENT.md) · [持久化](../../../../specs/data-production/PERSISTENCE_BINDING_CONTRACT.md) · [逐项验法](#wp-g7-01-delta) |
| [WP-G7-03](#wp-g7-03-scope) · 数据库权限 | 以实际最低运行角色读写获准对象，再换异主核 RLS、函数权限及拒写，附角色与回滚证据。高权成功不代替低权。 | [权限 §14](../../../../specs/SECURITY_ACCESS_CONTRACT.md) · [持久化](../../../../specs/data-production/PERSISTENCE_BINDING_CONTRACT.md) · [逐项验法](#wp-g7-03-delta) |
| [WP-G7-05](#wp-g7-05-scope) · 运行交接 | 按 Run、阶段、租约核一次合法接收，过期租约或重复交接不得二次执行。留阶段及接收回执，旧停滞 Run 不自动重启。 | [运行架构 §5—7](../../../../specs/SYSTEM_RUNTIME_ARCHITECTURE.md) · [阶段交接 §11.8.4](../../../../specs/data-production/MoHen_Data_Production_Protocol.md) · [逐项验法](#wp-g7-05-delta) |

## WP-G7-01 · REV-G7-01-01 至 05

**A18现行增量**：同卡末节 “A18 WP-G7-01 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g7-01-scope"></a>

**施工承接**　共用工程保障。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

**独立交付**　交付迁移来源、账本与实际结构差异给07/08/12。仅核来源，禁止补造账本。

**配合**　STD-C01 → [WP-G1-02](Batch-07.md#wp-g1-02-scope)，STD-C11 → [WP-G1-08](Batch-08.md#wp-g1-08-scope)，STD-C06 → [WP-G1-10](Batch-08.md#wp-g1-10-scope)，XWK-018 → [WP-G6-07](Batch-12.md#wp-g6-07-scope)，STD-D04 → [WP-G1-08](Batch-08.md#wp-g1-08-scope)。只交本包对应动作的证据。

**原整改与关联范围**　STD-C01 STD-C06 STD-C11 STD-D04 XWK-018

- 依据见 B3 AUTH-02@6769、§11.7.8。
- 定位 `supabase/migrations/20261123120000_mab_m5_st05_st07_project_and_body_authority.sql` → `supabase/migrations/20261208121000_personal_02_grant_and_audit.sql` → `supabase/migrations/20261208122000_personal_03_personal_objects.sql`
- 按本卡附列十个文件精确版本比对 ledger、实际对象、执行人及审计。历史分母 126（14位84、12位41、3位1），生产 ledger 50，匹配19、仅文件107、仅登记31。
- **验收**　每项分列来源与效果。仅文件不等于待执行，七个 M5 与三个 Personal 来源未证继续 UNRESOLVED_SOURCE。逐对象复核最新 ledger。来源未清的对象不执行相关生产迁移或回滚，不阻断其他已满足条件的整改。
- [整改原件](../MAB_第五步第二阶段WP-G7-01_Migration目录账本与生产Schema来源对账报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G7-01_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G7-05 · REV-G7-05-01 至 07

**A18现行增量**：同卡末节 “A18 WP-G7-05 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g7-05-scope"></a>

**施工承接**　主核 1 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 核补充范围｜DLG-007

**配合**　DLG-008 → [WP-G1-04](Batch-01.md#wp-g1-04-scope)，DLG-009 → [WP-G1G2-02](Batch-09.md#wp-g1g2-02-scope)，MOH-014 → [WP-G4-04](Batch-04.md#wp-g4-04-scope)。只交本包对应动作的证据。

**原整改与关联范围**　DLG-007 DLG-008 DLG-009 MOH-014

- 依据见 B3 §13.5、§13.6.1、§13.8。
- 定位 `apps/web/app/api/internal/production-execute/route.ts` → `pipelines/data-production/orchestrator/cloud-production-server.mjs` → `pipelines/data-production/orchestrator/cloud-production-runtime.mjs` → `packages/data-access/src/node-pg-client.mjs` → `pipelines/data-production/orchestrator/cloud-execution-readiness.mjs` → `packages/data-access/src/producer-identity.mjs` → `packages/data-access/src/private-worker-pool.mjs` → `packages/data-access/src/gate-service-connection.mjs`
- 搜索 `holdRun` L51、`claimCloudProductionRun` L15。
- claimCloudProductionRun 与 holdRun 经 queryRows/pgQueryRows 写 control.production_runs。将受控状态写入与 Web 只读查询分开，逐一确认 Producer、Worker、Gate 与控制身份及子进程环境白名单。
- **验收**　隔离验证只读通道拒写，专用身份只能执行允许的状态转换，重复认领无二次执行。runtime_verified=false、Gate NOT_VERIFIED 不能靠配置存在变为通过。
- [整改原件](../MAB_第五步第二阶段WP-G7-05_Runtime身份连接工厂与CloudExecutor生产核验报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G7-05_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G7-03 · REV-G7-03-01 至 06

**A18现行增量**：同卡末节 “A18 WP-G7-03 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g7-03-scope"></a>

**施工承接**　共用工程保障。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

**独立交付**　向07/08交实际执行角色与函数ACL正反例，不能用迁移存在代替有效权限。

**配合**　STD-C01 → [WP-G1-02](Batch-07.md#wp-g1-02-scope)，STD-C11 → [WP-G1-08](Batch-08.md#wp-g1-08-scope)，STD-C06 → [WP-G1-10](Batch-08.md#wp-g1-10-scope)，STD-D04 → [WP-G1-08](Batch-08.md#wp-g1-08-scope)。只交本包对应动作的证据。

**原整改与关联范围**　STD-C01 STD-C06 STD-C11 STD-D04

- 依据见 B3 §13.5.1、AUTH-02@6769、SEC §12。
- 定位 `apps/web/lib/studio-director.ts` → `apps/web/app/api/studio/works/[id]/revisions/route.ts` → `apps/web/lib/formal-publication-chain.ts` → `supabase/migrations/20261123120000_mab_m5_st05_st07_project_and_body_authority.sql`
- 搜索 `formalSubmit` L102。
- 逐项核 studio 下 director_plans、work_revisions、submission_snapshots、execution_controls、execution_control_events。区分直写与函数调用。查 apply_execution_control、persist_private_director_plan、persist_private_submission_snapshot、persist_private_work_revision、private_work_rights_summary。
- **验收**　逐角色列 USAGE、表权限、RLS/FORCE、Policy、函数 Owner/search_path/EXECUTE 与可信 Actor。拒绝越项目、伪造主体与宽泛执行。五函数仓内定义未定位，历史生产快照不能替代当前证据。
- [整改原件](../MAB_第五步第二阶段WP-G7-03_RLS_GRANT_Policy与SECURITY_DEFINER函数ACL定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G7-03_AI辅助独立技术复核记录_20261221_V0.1.md)

### 仅核以下迁移来源

在 `supabase/migrations/` 下按文件名精确匹配。

- `20261114120000_mab_m5_director_plan.sql`
- `20261114150000_mab_m5_st07_work_revision.sql`
- `20261114180000_mab_m5_st08_submission_snapshot.sql`
- `20261114190000_mab_m5_st09_editorial_publish_withdraw.sql`
- `20261123120000_mab_m5_st05_st07_project_and_body_authority.sql`
- `20261123130000_mab_m5_director_plan_formal_body_authority.sql`
- `20261210150000_grant_gate_authority_studio_work_revision_read.sql`
- `20261208120000_personal_01_identity_principal_mapping.sql`
- `20261208121000_personal_02_grant_and_audit.sql`
- `20261208122000_personal_03_personal_objects.sql`

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-10、R-12。

## A18审计后现行工程定点依据（W6b；原卡承接增量）

本节承接唯一综合审计§12.14—12.15及原308策略表a18_现行字段，原WP/主责/顺序、已验正证与准入纪律不变。下列精确单元按原责任落位，每ID仅此一主记录，其余为配合/共享、保留或检验，不是新施工计划或根因计数。若有冲突，仅按现行正式专业合同、A17收窄、真实差额核定。先看本卡直接适用段和原角色/授权。原旧实现状态只作形成时证据。

<a id="wp-g7-01-delta"></a>

### A18 WP-G7-01 定点工程依据

**现行主核：0项。** 原独立共用保障，非零义务。 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：原Migration来源保障，W1/W4b/Persistence的目标字段与真实Catalog逐差；不因新版设计重跑迁移或伪造登记，备份恢复/ledger真实非秘密证据、函数/角色按受影响对象。

<details>
<summary>展开 WP-G7-01 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接2条；不是2个新工程任务）**：

- **RC-REVIEW-17**（原E4候选；配合WP-G7-05/WP-G1G2-02/WP-G6-01）：迁移账缺对应来源、现存治理对象与迁移契约差额；不可重放；验法：各缺账版本核实际部署/源迁移及后续状态；先只读来源对账，证明应补账还是差异后才整改；A17 E4候选仅历史来源：迁移账与当前对象源不一致，不能回放历史DDL；需原迁移来源/真实Catalog对账；已有两轮隔离恢复保留。
- **RC-REVIEW-32.a**（原POS；配合WP-G3-02/WP-G7-05）：WATCH两次迁移、2旧行隔离、148/152表隔离还原已证；验法：保留证据，不重放迁移或重新追缺。

**历史问题现行处置**（先读每行首句，原记录仅用于定位，不以旧状态开工）：
- MH-A07-E4-001 仅对当前差异核迁移来源；已证 WATCH 不重跑。 原记录（仅追溯） · E4_CANDIDATE_AND_VERIFIED_SLICES：继承WATCH迁移及隔离恢复；其余来源差额按实际账/迁移原文，不能从旧快照外推或盲重放；验收：生产schema可由权威迁移来源重建；每个差异有明确来源、环境、应用状态、备份和回滚证据；源RC-REVIEW-17/RC-SHARED-07.

</details>

[回到 WP-G7-01 施工范围与验收](#wp-g7-01-scope) · [统一准出](README.md#card-close)

<a id="wp-g7-03-delta"></a>

### A18 WP-G7-03 定点工程依据

**现行主核：0项。** 原独立共用保障，非零义务。 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W1角色隔离/实际最低ACL，W2—W5各域新约束均按真实Catalog、RLS/role、SECURITY DEFINER及低权正反例、实际回滚；未证权限不得打开，原保障无主核也需验。

<details>
<summary>展开 WP-G7-03 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接2条；不是2个新工程任务）**：

- **WP-G7-03-S6-01**（原HOLD）：四个历史Owner-only函数重新授权前内部Actor绑定需定点证明；不能以app_runtime已apply替代；验法：不扩大当前授权；设计/工程明确Actor绑定后方决定regrant。
- **RC-SHARED-06**（原E2候选；配合WP-G7-05/WP-G5-02）：EXP会话表RLS/ACL缺双层完整隔离；真实连接身份未知；验法：核精确实际角色和策略范围、本人/异主数据层拒绝；不以Owner HTTP替代库层；H10保持；A17 E2静态差额/运行待证：EXP Owner-only应用已有，实际RLS/ACL与运行角色分层独立核；无证明不声称泄露，最小低权运行验收。

</details>

[回到 WP-G7-03 施工范围与验收](#wp-g7-03-scope) · [统一准出](README.md#card-close)

<a id="wp-g7-05-delta"></a>

### A18 WP-G7-05 定点工程依据

**现行主核：1项。** DLG-007 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W1a SAD运行/Lease/资格内容绑定及W2a D00—D05阶段握手、W2b1真实method/目标consumer；68陈旧Run不能自动重启，非秘密运行身份/真实账本/回执/费用/重试对账，只有合法scope执行。

<details>
<summary>展开 WP-G7-05 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接6条；不是6个新工程任务）**：

- **RC-SHARED-10.a**（原D3；配合WP-G1G2-02/WP-G5-05/WP-G4-04）：陈旧Run租约、心跳、过期终态及恢复/对账政策不完整；验法：明确Run状态机、超时/租约/终态、幂等恢复及风险路由；现行W1a §12.3 / SAD Lease / Gate V3.2 / 具体设计已补；实际授权/角色/运行/资格仍独立HOLD，不重放。
- **RC-REVIEW-16**（原E5）：实际部署连接角色和传递权限矩阵未证；验法：脱敏实际连接身份、角色/事务/策略正负矩阵，保持现有Owner/Studio/Control/WATCH正证；不推泄露。
- **S02-FINAL-06.a**（原E2候选）：projects runtime ACL S/I但标题更新路由使用UPDATE，当前实际角色不清；验法：核部署实际角色和精确事务、合理最小UPDATE范围，正常Owner标题更新及异主拒绝；不推当前生产失败；A17 E2候选精确权限：TITLE UPDATE调用存在与ACL S/I证据冲突，实际应用连接角色当前不可推断；本地非秘密实际角色核验，若缺UPDATE需最小授权或专用端口设计。
- **RC-REVIEW-32.b**（原E5）：其余PITR/原地回滚/权限/Storage恢复尚未证；验法：分别核真实可恢复范围与回滚演练，禁止恢复历史孤儿；不把隔离148/152当全库。
- **DLG-007-S6-01**（原D2/D3；配合WP-G1-04/WP-G1-05/WP-G1G2-02/WP-G4-04）：D2/D3；验法：逐阶段定义精确对象/权利/接口/状态/成功失败Receipt、阶段责任/恢复条件与上下游映射；合并相邻共同义务，不以单次Run替代全覆盖；现行W2a §12.5 / AGENT_PRO KAD6.2 / Protocol §11.8.4 / 仅补精确委托/恢复、计划、源/Reader绑定；原已明确义务保留E。
- **S03-FINAL-02**（原HOLD；配合WP-G1-06/WP-G1-09）：Registry local-only不授权生产dispatch；另有动态授权历史，勿一概否定；验法：按正式授权/环境隔离，不能从registry推出生产所有授权不存在。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：RC-SHARED-10.b→WP-G1G2-02；GL-012-S6-01→WP-G4-05；G03-FINAL-03→WP-G4-05；RC-SHARED-06→WP-G7-03；RC-REVIEW-30→WP-G3-03；RC-REVIEW-17→WP-G7-01；RC-REVIEW-32.a→WP-G7-01；P-02-FR4.a→WP-G6-01。

**历史45范围指针**（撤回/父项/候选不重复派工）：
- MH-A02-D2-001 以现行 SAD V2.1 取代旧未落位判断；02核运行约束，业务端由原卡验。 原记录（仅追溯） · D2_CONFIRMED：SYSTEM_RUNTIME_ARCHITECTURE文件仍DESIGN_TARGET_NOT_APPLIED；A18归位统一施工级SAD/边界并引用现有专业合同，不重建设计已明的局部；验收：形成覆盖六面、对象、状态、API/Agent、权限、异常、部署、测试及验收的可施工系统基线，并由A16逐项确认其覆盖范围；源SYSTEM_RUNTIME_ARCHITECTURE.
- MH-A06-D3-001 只查当前接口的明确增量，按 API 专项条款处理，02不重写85项合同。 原记录（仅追溯） · D3_CANDIDATE_API_SCOPE：按85 API具体合同义务终核；缺字段/语义才列D3，Route存在不能推出授权；验收：逐行指出缺失字段/语义及对应设计落点；已明确的API不得重复归D3；源API_CURRENT_OBLIGATIONS/RC-REVIEW-16/RC-REVIEW-29.a/G07-FINAL-01.
- MH-A06-E5-001 02交角色与事务证据，各接口主卡测请求，20核覆盖。 原记录（仅追溯） · E5_VERIFICATION_ONLY：保留静态与真实切片，按适用85 API传递授权、DB角色、幂等、错误、回执验收，不为凑数重跑；验收：85项适用API逐项完成POS/NEG/AUTH、DB角色、撤权和真实运行验证；缺失设计先退回D3；源RC-REVIEW-16/RC-REVIEW-14.
- MH-A11-D3-001 沿 SAD 既定租约状态机核实现，不自定超时或接管政策。 原记录（仅追溯） · D3_RUNTIME_CONFIRMED：陈旧Run租约、心跳、终态、接管及对账施工规则不足；另有Admin历史委托投影，与Run不混；验收：明确状态机、租约、心跳、超时、幂等恢复、人工接管、审计与失败关闭，并有测试；源RC-SHARED-10.a.
- MH-A11-E4-001 核实际连接用途及池参数，回执只记脱敏结果。 原记录（仅追溯） · E4_CANDIDATE_RETAIN：已核运行规范6543推荐及5432运维用途；实际runtime配置未证，明确后续脱敏对照与目标，不读密钥，不阻断审计；验收：当前生产运行连接串与连接池参数脱敏核验；与Runbook一致并完成并发/错误/恢复验证；源RUNTIME_POOLER_CONFIG_CANDIDATE.
- MH-A11-E4-002 按当前 Run 逐条对账，旧数量不作重启名单。 原记录（仅追溯） · E4_AND_D3_SEPARATE：68陈旧RUNNING无finished_at原查询为时点事实；清理与恢复须有正式租约/终态设计，历史累积原因保留候选，不重新查个资；验收：每条RUNNING均有有效任务/阶段/租约或明确终态；过期记录按批准策略处理且可审计；源RC-SHARED-10.a.
- MH-A11-E5-001 核同环境依赖与恢复，03另核部署包。 原记录（仅追溯） · E5_RUNTIME_SCOPED：各依赖局部探针有效；部署来源、DB角色、Storage字节、Provider记账与回滚真实验收各自区分；验收：关键依赖、配置、部署来源、回滚、故障与恢复均有当前证据；不得以单次READY代替全范围验证；源RC-REVIEW-16/RC-REVIEW-39.a/RC-REVIEW-14.

**API原逐ID核验入口**（同一服务只做一次；源handler兼容、真实角色/对象/负例；未准入不运行）：
- API-003 GET /api/admin/jobs（P/E3/E5）：最近50 Run，不是完整租约/归属/事件治理；A-01/MH-A11-D3-001/E4-002；运行回执及队列；原动作 API-003→FA-061-01。 [查路由](../../../../apps/web/app/api/admin/jobs/route.ts)

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-061-01 查看异常任务及执行回执 [P/E3]：A-01/MH-A11-D3/E4、API003；关联API-003。

</details>

[回到 WP-G7-05 施工范围与验收](#wp-g7-05-scope) · [统一准出](README.md#card-close)
