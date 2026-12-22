# 02｜迁移来源、运行身份与数据库权限

STC-00／DB、安全、Runtime。先离线对账、只读核实实际连接角色。来源核查时禁止补登记、重跑、回滚、发起 Run 或改权限。必要整改按工作协议§6和B3 §18.6另行过专业门，在同一轮连续执行，先做隔离演练、备份还原及哈希核对，留回滚路径。

**依赖与并行**　先只读核连接身份与迁移来源。与01反例、03清单可并行。

**主责能力（1）**　DLG-007

**[已有实现与余项](README.md#reuse)**　继承迁移账57条、H-09七表RLS对齐与原隔离证据，先比迁移原文和目标库实况。production-execute 路由存在，独立运行身份与令牌拒绝另查，不重放迁移。

**整卡准出**　核Schema、运行身份、RLS、函数最小权限、M5阶段责任和回执交接（06/07/09分别提供源端证据），验证备份还原、实际角色正反例与回滚。业务签发仍归原专业。 不补造迁移账。D00独立服务权限只阻断该部署及下游，03管部署包，06管原任务恢复。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## WP-G7-01 · REV-G7-01-01 至 05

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
