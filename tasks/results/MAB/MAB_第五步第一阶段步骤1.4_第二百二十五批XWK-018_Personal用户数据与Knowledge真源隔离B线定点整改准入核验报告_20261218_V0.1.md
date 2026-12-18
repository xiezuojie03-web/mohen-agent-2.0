# MAB第五步第一阶段步骤1.4｜第二百二十五批 XWK-018 Personal用户数据与Knowledge真源隔离B线定点整改准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库/分支：xiezuojie03-web/mohen-agent-2.0 / main
- 起始main HEAD：5392d7c85432328afab9b46903b2c4ea02652676
- 唯一施工计划：PLAN V5.96 §4.2第一阶段步骤1.4
- 执行协议：TASK_EXECUTION_PROTOCOL V0.5；AUTHORITY_INDEX §4.4
- 策略总表：tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv，写入前Blob SHA e9a5037d138e9355a733d846b5601c2be55c5d68
- B3唯一施工图：V1.42，Blob 7a82f6410396a44193484311eafc095c3b4c95ee

## 1. 本批对象与顺序
- 严格承接第二百二十四批XWK-017（策略总表原始行301）。
- 本批唯一对象：XWK-018｜用户数据与知识真源分离（策略总表原始行302）。
- 下一项按原始策略行序为XWK-019（原始行303）；不得按能力ID数字顺序重排。
- 本批只准入B线定点整改要求；不执行生产数据库、Schema、Migration、RLS/GRANT、数据修复、备份或部署操作。

## 2. B3 V1.42直接设计依据
- B3-CL-ACC-001及§3.5 Personal Space、§5.1数据真源边界、§11.7.4.1—.7明确Personal对象与world知识/证据真源分表、分Repository、分Owner作用域。
- PersonalSave/Collection/ActionNote仅保存受控TypedRef及精确source_revision；源模块负责source_type/source_id/revision存在性与权限校验；未登记来源默认拒绝。
- Principal/Owner只能由可信Session解析，客户端不得覆盖；ProjectMembership/Grant/purpose/grantee/consumer/rights逐次重验；无授权默认DENY。
- 删除Personal关系不得删除业务知识真源；个人札记/收藏不得写回world.*。
- §11.7.11.4—.5及SECURITY/KALC/MHKA-03进一步定义隔离、访问、撤权与生命周期约束。设计依据完整，保持第5类。

## 3. 当前main工程证据
| 层 | 当前main路径与Blob SHA | 核验事实 |
|---|---|---|
| FE | apps/web/app/personal/PersonalSpaceWorkbench.tsx c9028c9c460d20bc3581cd1ec7f433fffce2feff | 独立读取Principal、Save、Collection、ActionNote、Tag、Grant；兴趣/Resume/Journey仍HOLD。 |
| BE | packages/data-access/src/personal-objects-repository.mjs ec51fbb6d084a3d3e49928978c55ec4bf94a8121 | 写入personal.personal_saves等个人域对象；Principal从可信Session/DB上下文取得；不写world知识真源。 |
| BE | apps/web/lib/personal-api.ts dab1d3f3224b5761745cd582a53c092a687d0020 | DB token来自可信Session；no-store；拒绝客户端Owner override；TypedRef/Revision/幂等/错误码边界存在。 |
| DATA | supabase/migrations/20261208122000_personal_03_personal_objects.sql 726f47421163edf363959e5bc9df0ef78dc84fbc | typed_ref_registry只登记work_revision；source_type未注册或source_revision不精确即拒绝；仅操作personal schema。 |

## 4. 生产证据与工程差异（继承第三步只读审计）
- 生产Personal数据独立存于personal/identity：saves 3、collections 8、action_notes 7、tags 8、collection_items 1、write_receipts 12。
- typed_ref_registry仅登记work_revision；grant_purpose_registry/grant_grantee_registry均0，personal_data_grants/grant_events为0；未授权来源默认DENY。
- 三份Personal迁移未出现在生产migration ledger，但对应表和数据已存在；迁移登记与真实Schema来源不一致，必须先只读查明，不可直接重放迁移。
- 未发现Personal专属备份/还原证据；E2E测试定义存在，但未取得Live个人数据读写后world真源保持不变的真实生产执行回执。
- 以上数据沿用第三步只读审计记录；本批不重新查询或修改生产库。

## 5. B线定点整改要求
1. 先只读核对生产migration ledger、真实Schema/列/约束/RLS/GRANT、现存Personal表与数据、备份/还原及所有调用方；解释迁移缺席但表/数据已存在的来源。
2. Personal API/Repository所有写入只作用personal schema，Owner只由可信Session解析；客户端Principal/Owner字段一律拒绝。
3. typed_ref_registry只登记经源模块验证的source_type；source_id@source_revision必须精确存在；未登记来源默认拒绝，不用latest/更新时间替代Revision。
4. Grant/purpose/grantee/consumer/rights逐次重验；注册表为空时默认DENY，不制造授权样本。
5. 个人关系删除不删除world知识真源；world知识更新/失效不伪造Personal对象；个人对象保持来源引用与状态，不复制知识正文。
6. 在独立授权与隔离PG中完成迁移来源归档/最小修复、RLS/GRANT/约束/回滚、跨Owner/错Revision/无Grant/撤权拒绝、备份恢复和真实E2E验证。
7. 任何生产迁移、数据修复、权限或备份操作须Persistence/DB/Security/M5独立授权。

## 6. 准入结论与限制
- 分类保持第5类｜工程实现缺陷，但设计依据完整。
- 准入：BLINE_ADMIT_PERSONAL_WORLD_SOURCE_ISOLATION_REQUIREMENTS_ONLY。
- 仅准入B线定点整改要求；不授权生产DB/Schema/Migration/RLS/GRANT/数据/备份/部署操作。
- 三份Personal迁移账本缺席、Grant注册表为空、无Personal专属备份/还原证据；E2E NOT_VERIFIED；G229 G_HOLD、A_G=G、H-09/H-10/H-14/H-15保持。
- 本批未执行生产查询、测试、CI、数据库或权限变更。

## 7. 本批结果
- 步骤1.4正式累计：301/308（含准入HOLD/部分准入结果）。
- 四字段全空：6项；部分写入：0。
- 当前下一项：XWK-019（策略总表原始行303）。
- 本批不代表Personal数据隔离已通过生产验收，不解除任何HOLD/DEFER/NOT_VERIFIED。
