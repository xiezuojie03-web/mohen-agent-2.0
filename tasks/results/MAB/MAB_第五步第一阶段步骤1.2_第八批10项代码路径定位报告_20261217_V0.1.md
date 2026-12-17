# MAB第五步第一阶段步骤1.2｜第八批10项代码路径定位报告

- 日期：2026-12-17（UTC+8）
- 版本：V0.1
- 状态：BATCH_8_10_OF_121_PATHS_LOCATED_WITH_REMAINING_GAPS
- 唯一施工计划：PLAN V3.60 §4.2第一阶段步骤1.2
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 本批起始HEAD：`59c5d6e659803b66d5eb0de8cf0779d8dd6eb1d1`
- 策略总表写入前Blob SHA：`cceaffa6708aaf04249cd0fe5d737e9caf3015ab`

## 1. 本批范围

按策略总表待定位记录原行序完成第八批10项：STD-R10、STD-R11、STD-R12、ADM-007、ADM-019、ADM-024、ADM-027、ADM-028、ADM-026、ADM-029。累计80/121，剩余41项。

## 2. 逐项直接路径证据

| 能力ID | 能力 | FE直接路径 | BE直接路径 | DATA/边界路径 |
|---|---|---|---|---|
| STD-R10 | 研究观察与笔记 | `StudioWorkbench.tsx#L2006-L2028`展示来源/范围/反证，无观察笔记编辑器 | `api/studio/research-read#L14-L31`；`studio-research-read.ts#L132-L205`自动保存reading_note | asset_heads/revisions支持reading_note/evidence_note；自动笔记UNASSESSED且interpretation未执行 |
| STD-R11 | 证据与反证对照 | `StudioWorkbench.tsx#L2006-L2028,L2621-L2628`仅提示范围/反证/缺口 | `evidence-bridge-repository.mjs#L12-L40`；未定位冲突对照读服务 | read_unit_evidence_links与claim_evidence_links支持supports/contradicts/contextualizes；M2 bridge候选迁移 |
| STD-R12 | 研究资产分类查看 | `StudioWorkbench.tsx#L45-L50,L2667-L2676`抽屉明确未接入只读投影 | `api/studio/assets#L48-L80`；`studio-asset-repository.mjs#L5-L6,L123-L171` | asset_heads/asset_revisions有13类资产、修订/检索/历史/use events |
| ADM-007 | 作品版本比较 | `AdminWorkbench.tsx#L1620-L1624`明确双精确Revision正文差异服务未接通 | 未定位Admin双revision比较API/服务 | `publication.work_revisions`保存不可变多版本，migration#L16-L36 |
| ADM-019 | 用户详情 | Admin用户工作面为账号列表/启停，无单用户聚合详情 | `api/admin/users#L8-L16`；`admin-overview.ts#L24-L43`；access-governance#L20-L22为全局权限治理 | Account/Principal/Membership/Grant/Invite/AccessRequest/Event分表，无UserDetail projection |
| ADM-024 | 质量问题追踪 | `QualityGovernance.tsx#L288-L297`；`AdminWorkbench.tsx#L2175-L2189`明确Finding/人工处置读模型NOT_CONNECTED | `api/admin/quality-governance#L17-L40`；`admin-quality-governance.ts#L174-L205`只读CheckRun | check_runs/rules/gate_audits存在；独立Finding及人工处置状态迁移未证实 |
| ADM-027 | 异常诊断与恢复 | `ExecutionReadiness.tsx#L21-L115`只读探针/HOLD/运行计数；`GovernanceTaskActions.tsx#L103-L108`仅记账 | `api/admin/metrics#L10-L35`；`api/admin/jobs#L8-L16`；`admin-platform-runtime.ts#L81-L180` | production_runs/invalidation_events/governance_actions存在；无Incident/RecoveryAttempt/恢复结果模型 |
| ADM-028 | 治理动作确认 | `GovernanceTaskActions.tsx#L34-L100,L103-L155`理由后直接提交，无二次确认/影响预览 | `api/admin/governance/actions#L40-L96`角色/白名单/理由/版本/幂等校验 | `control.governance_actions#L116-L138`保存动作和effect_state；无ActionConfirmation/ImpactPreview记录 |
| ADM-026 | 平台运行观察 | `ExecutionReadiness.tsx#L47-L115`配置/数据库探针/未接入HOLD/任务计数 | `api/admin/metrics#L10-L35`；`api/admin/jobs#L8-L16`；`admin-platform-runtime.ts#L81-L180` | 数据库select1为唯一真实健康探针；其他未接服务HOLD |
| ADM-029 | 四类治理队列分流 | `AdminWorkbench.tsx#L920-L940,L1153-L1203`四队列/primary_queue；Agent Runtime ledger NOT_CONNECTED | `admin-governance-tasks.ts#L406-L480`由生产运行/委托/Gate候选/Owner review/研究任务/失效事件实时投影 | 不另建队列真源；Agent task-bound生命周期/外部回执/完成失败事件账本缺失 |

## 3. 本批源码Blob核验

- `apps/web/app/studio/StudioWorkbench.tsx` — `68369dce2026a6d193e994c1450b97eb5f8b9007`
- `apps/web/app/api/studio/research-read/route.ts` — `eced1a98e9b53e3d9787fe58fb59cbcd9d75d444`
- `apps/web/lib/studio-research-read.ts` — `e1fa8bdf23076e275fff129212e2561fb200581c`
- `packages/data-access/src/evidence-bridge-repository.mjs` — `fe5de842b9c0fb24dcb10b2ff237e89e633494dd`
- `packages/data-access/src/lineage-read-repository.mjs` — `48a29a8e45e06256e470d350d447e54e1acc77e4`
- `supabase/migrations/20261102145410_mab_m2_evidence_bridge.sql` — `2026eee38c139d2befc22904e12b7d1726b1a65f`
- `apps/web/app/api/studio/assets/route.ts` — `3e2720d3648262b4fb322f1cfd5ffd7c409220b8`
- `packages/data-access/src/studio-asset-repository.mjs` — `ba22cff59f0da30ebebe5cf904586230bcbdc65b`
- `supabase/migrations/20261102105810_mab_studio_assets.sql` — `09dff5192c36fee5648c5006c923f428f3e0fac3`
- `apps/web/app/admin/AdminWorkbench.tsx` — `ec6ff6b5bdac92bdab8c5a3023021f30188b2586`
- `apps/web/app/admin/QualityGovernance.tsx` — `b15f8f8a3333dd78d25a87d09a5b90b66861c616`
- `apps/web/app/admin/GovernanceTaskActions.tsx` — `13d5087e5528d2c96d9492f3ae024fbbe244b56f`
- `apps/web/app/admin/ExecutionReadiness.tsx` — `09d51ada64edd977d6609878c38f27d63c6a189a`
- `apps/web/lib/admin-governance-tasks.ts` — `2aa6f680d31f068c4d495a4101b1e071475d7633`
- `apps/web/lib/admin-platform-runtime.ts` — `d6a918946f5db85d16142aec41a86e9dec70a1b5`
- `apps/web/lib/admin-quality-governance.ts` — `6cfdda943b385a3bfe738f0b4dc36234b5b100aa`
- `apps/web/app/api/admin/quality-governance/route.ts` — `33406bfbb880422560cf670eb37e95f3d1c3a9cb`
- `apps/web/app/api/admin/users/route.ts` — `4131fd45574a4e91d9c8c84fc8696cc11ab27d98`
- `apps/web/app/api/admin/access-governance/route.ts` — `6554733091dda93908a6226344f96dd581950d22`
- `apps/web/lib/admin-overview.ts` — `d0ddf17b2e8a7331a00a34e36adb74e60e47c982`
- `apps/web/app/api/admin/governance/actions/route.ts` — `5b743beb997aee8a69d5569e4101ff20ecc176e4`
- `apps/web/app/api/admin/metrics/route.ts` — `e01690d1cd9e9566e8941429030381f4552881dc`
- `apps/web/app/api/admin/jobs/route.ts` — `05ff6efa2fc974fdc9f2fb4307e806e919b87c89`
- `supabase/migrations/202610280900_publication_work_revisions.sql` — `f0397b2f231eee90c0ed8c3c2a5b3680817653e7`
- `supabase/migrations/20261211110000_admin_13_quality_rules_and_actions.sql` — `d3b42b0914013d2a0fdd012df256ca6f1a701963`

## 4. 定位结论与保留缺口

1. **10/10项均已定位直接仓库路径。** 策略总表对应10行更新为`REPO_PATH_LOCATED`，FE/BE/DATA证据字段及来源谱系增加本报告指针。
2. STD-R10：POST研究读取服务可自动保存受限阅读笔记，但未接入用户手动创建/编辑/修订观察笔记；自动笔记不含人工解释，也未获资格。
3. STD-R11：底层证据关系支持supports/contradicts/contextualizes并可绑定精确claim revision；Studio尚未提供同一主张支持证据/反证/冲突/适用范围的对照工作流。
4. STD-R12：底层13类资产API支持检索、分页、修订历史和使用事件，但Studio资产抽屉明确未接入投影；API能力不等于工作面可用。
5. ADM-007：作品有不可变多修订数据，但Admin UI明确没有双精确Revision差异服务。
6. ADM-019：Admin列出Account并有全局Access Governance；没有聚合Account↔Principal↔项目/授权/申请/审计的用户详情投影，不把Account冒充自然人Principal。
7. ADM-024：质量规则、批准机审范围和CheckRun可读；Finding独立读模型及人工处置回执仍HOLD。
8. ADM-027：平台运行页只读数据库真实往返、生产运行计数和迁移账本；没有异常诊断/恢复执行服务，治理动作账本记录不代表源对象恢复。
9. ADM-028：动作API有角色/白名单/理由/版本/幂等校验；UI没有统一二次确认/影响预览/确认快照，动作效果可能是RECORDED_NOT_ROUTED。
10. ADM-026：数据库健康有真实select1探针；未接服务明确HOLD，任务状态按RUNNING/HOLD/FAILED/PASS统计，不把配置或未知服务显示健康。
11. ADM-029：四类队列由真实业务源表实时投影，不复制任务真源；Agent Runtime task-bound事件账本未接，队列投影不代表Agent真实自动处理。
12. Admin质量/治理迁移标注本地隔离环境，生产应用须逐项授权；本批没有应用任何迁移或变更Owner/Gate权限。

## 5. 执行边界

- 仅读取当前main相关Studio/Admin组件、API、Repository、迁移和只读投影。
- 未修改应用代码、API、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据或部署。
- 未执行功能测试、生产验证或治理动作。
- 下一批继续按策略总表待定位记录原行序，每批最多10项。
