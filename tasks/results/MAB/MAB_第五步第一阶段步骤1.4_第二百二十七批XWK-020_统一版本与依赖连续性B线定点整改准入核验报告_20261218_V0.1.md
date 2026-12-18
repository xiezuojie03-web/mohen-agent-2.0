# MAB第五步第一阶段步骤1.4｜第二百二十七批 XWK-020 统一版本与依赖连续性B线定点整改准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库/分支：xiezuojie03-web/mohen-agent-2.0 / main
- 起始main HEAD：ece01aca2225bc3409f56810364a602eef70d175
- 唯一施工计划：PLAN V5.98 §4.2第一阶段步骤1.4
- 执行协议：TASK_EXECUTION_PROTOCOL V0.5；AUTHORITY_INDEX §4.4
- 策略总表：tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv，写入前Blob SHA 95cc90dbaf7b4c75ea206550831d2872cb39f42f
- B3唯一施工图：V1.42，Blob 7a82f6410396a44193484311eafc095c3b4c95ee

## 1. 本批对象与顺序
- 严格承接第二百二十六批XWK-019（策略总表原始行303）。
- 本批唯一对象：XWK-020｜统一版本与依赖连续性（策略总表原始行304）。
- 下一项按原始策略行序为XWK-008（原始行305）；不得按能力ID数字顺序重排。
- 本批只准入B线定点整改要求，不实施代码、Schema、Migration、RLS/GRANT、生产回填或部署变更。

## 2. B3 V1.42完整设计依据
B3 V1.42 §3.7 C-04及第4章原§19.15.2—§19.15.7明确：
1. 必须区分三类依赖图：来源/证据谱系、领域修订依赖、Gate资格依赖快照；三者不可混用。
2. world.dependency_edges是领域修订依赖真源；Studio asset_revisions与Publication WorkRevision继续各自版本真源，通过TypedRef和dependency_edges显式桥接，不复制Studio/Publication表为第二版本系统。
3. 依赖边两端必须绑定精确对象Revision，并包含dependency_kind、direction、purpose_scope、extent_scope、impact_kind、basis_ref、source_snapshot/input_fingerprint及edge_status等信息。
4. 旧无Revision边须隔离为LEGACY_UNPINNED，不猜测补齐；无可信反向索引/未知依赖必须BLOCKED。
5. 失效计算器只计算影响并请求独立G5重审，不得自行签发或恢复资格。

## 3. 当前main直接工程证据

| 层 | 当前main路径与Blob SHA | 核验事实 |
|---|---|---|
| FE｜Studio资产 | apps/web/app/studio/StudioWorkbench.tsx 68369dce2026a6d193e994c1450b97eb5f8b9007 | 可查看资产当前/历史修订、引用及选定版本。 |
| FE｜WATCH | apps/web/app/watch/WatchGallery.tsx 51ba93eb8ba40059a040885e0b1949223c2c60a9 | 入口使用精确work/revision。 |
| FE｜Personal | apps/web/app/personal/PersonalSpaceWorkbench.tsx c9028c9c460d20bc3581cd1ec7f433fffce2feff | Personal TypedRef保存精确source_revision。 |
| BE｜Studio资产 | packages/data-access/src/studio-asset-repository.mjs ba22cff59f0da30ebebe5cf904586230bcbdc65b | asset head/revision/hash、source_refs/dependency_refs与CAS/idempotency存在。 |
| BE｜G5资格 | packages/data-access/src/work-qualification-reader.mjs dd4e631208edcfdb624d11c7c8bde7949bc8449e | G5按精确WorkRevision/内容/用途/范围/权利绑定。 |
| BE｜失效 | packages/data-access/src/invalidation.mjs 18c2d46f8e22b0fb7bdd10b3a222ae48a235a99a | reverse dependency index与精准失效闭包存在；未知依赖BLOCKED。 |
| DATA｜依赖边 | supabase/migrations/202610170700_dependency_edges_align.sql f269eb30680c3c46dc9a82b282a254b16729c4af | from/to_claim_revision_id列和索引已定义；不代表生产已回填。 |

## 4. 生产证据与工程差异（继承第三步只读审计）
- publication.work_revisions 26条、published_pointers 6条。
- studio.asset_revisions 138条，仅1条有dependency_refs。
- world.dependency_edges 964条，from_claim_revision_id/to_claim_revision_id两端Revision列均为空。
- 对象级引用/版本身份存在，但跨域修订级依赖索引尚未形成；不能证明上游修订变化后完整识别并阻断所有下游消费。
- 86保持NOT_VERIFIED；79保持RELATION_CONFIRMED_PRODUCTION_EVIDENCE_HOLD；E2E未取得跨域失效闭包真实运行日志。
- 本批沿用第三步只读审计结果，不重新查询或修改生产库。

## 5. B线定点整改要求
1. 复用world.dependency_edges作为唯一领域修订依赖真源；Studio asset_revisions与Publication WorkRevision保持各自版本真源，通过TypedRef/精确Revision桥接。
2. 来源/证据谱系、领域修订依赖、Gate资格依赖快照三类图分离；不得用Gate快照代替领域依赖边，也不得新建第二来源图/依赖图。
3. 补齐跨域边的from/to精确Revision、dependency_kind、purpose_scope、extent_scope、impact_kind、basis_ref、source_snapshot/input_fingerprint、edge_status。
4. invalidation reverse index按精确版本计算影响闭包；未知依赖/无可信反向边BLOCKED；失效器只请求独立G5重审，不签发资格。
5. 旧无版本边隔离为LEGACY_UNPINNED，不猜测回填；先完成真实Schema/迁移账/备份/回滚预检。
6. 完成隔离PG迁移、约束/RLS/回滚、Studio/Publication/World三域上游Revision变更影响闭包、缺边/循环/重复/未知依赖测试。
7. 生产迁移、回填、权限和部署须独立授权。

## 6. 准入结论与限制
- 分类保持第5类｜工程实现缺陷，但设计依据完整。
- 准入：BLINE_ADMIT_REVISION_DEPENDENCY_CONTINUITY_REQUIREMENTS_ONLY。
- 仅准入B线定点整改要求；不授权生产Migration/回填/Schema/RLS/GRANT/部署实施。
- 生产138条Studio revisions仅1条含dependency_refs；964条world dependency edges两端Revision全空；86 NOT_VERIFIED、79生产证据HOLD、E2E NOT_VERIFIED保持。
- 本批未执行生产查询、数据库、迁移、回填、测试、CI或部署。

## 7. 本批结果
- 步骤1.4正式累计：303/308（含准入HOLD/部分准入结果）。
- 四字段全空：4项；部分写入：0。
- 当前下一项：XWK-008（策略总表原始行305）。
- 本批不代表统一版本依赖连续性已实现或通过生产验收，不解除任何HOLD/DEFER/NOT_VERIFIED。
