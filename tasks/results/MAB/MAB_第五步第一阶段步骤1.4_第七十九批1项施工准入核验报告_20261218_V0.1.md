# MAB第五步第一阶段步骤1.4｜第七十九批 KNO-020 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`
- 分支：`main`
- 起始HEAD：`0fae894f7f6a68a67763f12a762b7dcb9e5f8627`
- 执行依据：PLAN V4.42 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：KNO-020｜版本化资产身份
- 批次类型：单项独立施工准入核验（B线定点工程整改准入）
- 步骤1.4计数：85/308 → 86/308
- 策略总表原始行序下一项：KNO-026｜研究读取与公开消费分离

## 1. 核验结论

**ADMIT_B_TARGETED_REMEDIATION_FE_BE_DATA_E2E_NOT_VERIFIED**

KNO-020按既有能力级分类为第5类“工程实现缺陷，但设计依据完整”。B3 V1.42第3.3节（原§11.5.4）、第5章（原§13.4）及第4章（原§19.15.2），结合KALC §4—§7及M5-01/S-03，已明确稳定Asset身份、不可变AssetRevision、revision_no/supersedes、content_hash、精确来源/依赖引用、权限/权利快照、CAS/幂等、长期存储与独立资格边界。本项不新增A线设计任务，不建立第二资产库、第二Revision系统或第二依赖图。

当前Studio资产存在真实Head/Revision、CAS/幂等与哈希实现，但FE/BE/DATA均为部分实现；外部payload引用的读回/校验链及跨知识对象版本治理覆盖尚未证实，E2E没有真实执行回执。因此准入**限定范围的B线FE/BE/DATA定点整改要求**，E2E列为整改后独立验证，不把E2E NOT_VERIFIED等同于未实现或生产失败。

## 2. 设计依据与真源边界

- 唯一施工计划：PLAN V4.42 §4.2第一阶段步骤1.4；本批只进行施工准入，不实施代码/数据库整改。
- 唯一策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，执行前Blob `7638aca031c790c951eb551eeaf267bbc5e801ea`；KNO-020第5类，`ENGINEERING_DIFFERENCE_SPECIFIED_READY_FOR_REMEDIATION_REQUIREMENT`。
- 唯一B3：`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`，V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`；第3.3节（原§11.5.4）、第5章（原§13.4）、第4章（原§19.15.2）。
- 专业合同：`specs/KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT.md`，Blob `ea96bd0c5519e2f2dd0470f67daf841489ea44d7`，§4—§7。
- 能力映射：策略总表记录`Mapping:S-03`；不将其他对象的Revision模型误认为Studio AssetRevision，也不将Mapping未指明的其他跨域依赖推定为不存在。
- KALC明确研究/创作资产、正式知识、作品有独立状态机；Studio资产复用现有`studio.asset_heads`/`studio.asset_revisions`，正式知识沿D00—D05/G0—G5，作品沿WorkRevision/PublicationSnapshot。对象版本可以通过TypedRef及依赖边桥接，不复制为第二版本真源。
- B3 §19.15.2明确三类图不得混同：来源/证据谱系、领域修订依赖图、Gate资格依赖快照；Studio AssetRevision与WorkRevision继续使用各自真源。

## 3. 当前main工程证据

### 3.1 FE：有Studio资产版本检视，但尚未证明全链版本管理

- `apps/web/app/admin/KnowledgeAssetInspector.tsx`，Blob `dbfa76f0589dff5d9e8bbdd07e584744b6b81464`：通过现有`/api/studio/assets`按当前Owner项目读取资产、修订历史、选定Revision、使用事件和来源/依赖引用；界面可查看版本身份及部分治理状态。当前组件类型未显式呈现`content_hash`和`payload_storage_ref`，选定内容预览调用`assetPayloadPreview(selected.payload)`，不能据此证明外部payload已读回、验Hash。
- `apps/web/app/admin/KnowledgeChainAssets.tsx`，Blob `4a0711522a17c2bab1cc4319d91fc85174997c8e`：跨D/L/G知识链只读浏览，展示对象与资格/修订信息；它不是Studio资产编辑/Revision管理入口，也不应合并或取代Studio真源。
- 既有FE为部分实现。整改应在现有入口中补齐当前Head/精确Revision、hash、内嵌/外部payload状态、来源/依赖引用与权利/资格限制的真实可见性；不另造一套资产管理UI，不将所有L0—L8对象强行合并为Studio资产类型。

### 3.2 BE：Studio资产已有CAS/不可变修订，但外部payload读取链未证实

- `packages/data-access/src/studio-asset-repository.mjs`，Blob `ba22cff59f0da30ebebe5cf904586230bcbdc65b`：
  - 现有`asset_heads.current_revision_id`、`asset_revisions.revision_no`、`supersedes_revision_id`、`content_hash`、`source_refs`、`dependency_refs`；
  - `saveRevision`校验Project/Owner作用域、来源/依赖引用、expectedRevisionId、幂等键与内容Hash，追加新Revision并CAS更新Head；
  - `listAssetRevisions`读取不可变历史；`assetReferenceReport`解析来源/依赖引用及消费记录；缺失依赖不得当作可安全复用。
- `supabase/migrations/20261102105810_mab_studio_assets.sql`，Blob `09dff5192c36cba73b1fabc8254ab900501c070`：既有`studio.asset_revisions`同时定义`payload`与`payload_storage_ref`，二者互斥，并有`content_hash`、引用数组、不可变触发器、复合外键及Head指针约束。
- 当前Repository读取`r.*`并返回Revision行，但代码未显式引用或解析`payload_storage_ref`；保存路径写入`payload`，未证明外部对象读取、字节长度/Hash复核和缺失/损坏时fail-closed的完整服务链。该证据说明需要定点整改，不足以断言现有外部对象已经损坏。
- 现有Studio Repository不等于所有`world.*`、`read_model.*`、WorkRevision和Publication对象的统一版本服务；这些对象继续使用各自唯一真源，通过TypedRef/依赖边建立精确关系。

### 3.3 DATA：生产快照显示Head/Revision存在，但外部payload和依赖完整性需核验

继承前序第三步生产数据快照（本批未实时查询生产数据库）：

- `studio.asset_heads`：137条；137个Head均有有效`current_revision_id`。
- `studio.asset_revisions`：138条；138条均有`content_hash`。
- Payload：47条内嵌`payload`，91条使用外部`payload_storage_ref`。
- `dependency_refs`：前序快照仅1条有非空记录。

上述数量只能证明该历史快照中记录与字段分布，不能证明外部Storage对象当前可读取、Hash/字节数匹配，也不能仅凭非空依赖记录数量推断其余资产均应有依赖。必须逐项区分“确无依赖”“未登记”“无法解析/未知”，不能把空数组默认解释为安全或无依赖。

### 3.4 E2E与运行证据

- `tests/unit/mab-hp11-knowledge-inspector-contract.test.ts`，Blob `4548d64487815c5c410d1ce70be5b055d8fb4eea`：存在私有资产展示、精确Revision选择、来源/依赖字段、权利/验证状态等单元契约测试。
- 单元测试资产不等于真实Studio API/DB/Storage运行，也未证明创建Revision、外部payload读回/Hash校验、CAS并发、跨Owner隔离、恢复及完整E2E。KALC §13所列真实正反验收仍不得从测试文件存在推断PASS。
- 本批未运行测试、未访问生产数据库/Storage；E2E保持`NOT_VERIFIED`。

## 4. B线定点整改准入范围

**FE-1｜现有Studio资产版本检视补强**
- 复用`KnowledgeAssetInspector.tsx`及现有API，明确显示AssetHead当前指针、精确Revision身份/序号/前序修订、content_hash、payload存储模式及可读状态。
- 外部payload未能受控读回或Hash未验证时显示UNKNOWN/HOLD，不显示空正文或伪造内容。
- 明确呈现source_refs/dependency_refs的解析结果、缺项/未知、rights_by_action、permission_scope、freshness、validation与使用事件。
- 保持Studio项目Owner隔离；不把Admin只读知识链视图当成Studio版本管理或资格签发入口。

**BE-1｜现有Repository外部payload与精确Revision读回**
- 在`studio-asset-repository.mjs`及其既有受控服务边界内补齐`payload_storage_ref`解析/读取；校验对象存在性、字节数与content_hash，区分缺失、损坏、权限拒绝和未知。
- 保留AssetHead/AssetRevision、CAS、幂等、不可变修订和Owner/Project ACL；不得通过客户端Storage Key或裸URL读取私有对象。
- 对source_refs/dependency_refs保持TypedRef与精确Revision解析；未知依赖必须返回UNKNOWN_DEPENDENCY/BLOCKED，不得默认为安全。
- 不新增第二资产Repository、第二Revision账本或替代D/L/G、WorkRevision、Publication真源。

**DATA-1｜既有资产记录与外部payload完整性核验**
- 对历史快照中的91条外部payload引用按授权隔离样本核验Storage对象、字节数、Hash、Owner/Project和Revision归属；对47条内嵌payload核验Hash重算口径。
- 逐条核验137个Head与138个Revision关系；对dependency_refs按证据判断已登记、确无依赖、缺失或未知。
- 只允许证据充分的定点修复建议；不按同名、最新Revision或猜测批量补齐依赖，不在本准入批次执行回填/迁移/生产写入。

**E2E-1｜整改后独立验收（本批不宣称通过）**
- 隔离真实服务验证：创建新Revision、CAS并发冲突、幂等重放、旧Revision不可变、Head指针、inline/external payload读回及Hash错误、缺失对象fail-closed、TypedRef/依赖解析、Owner/Project越权拒绝、权利撤回与重新读取。
- 验证刷新/重新登录后精确Revision恢复；正式知识G资格、作品发布资格不由Studio资产保存自动产生。
- E2E证据须记录真实账户、API、数据库/Storage读回、Revision、审计与终态；测试Fixture/Mock不替代真实链路。

## 5. 准入边界与未决限制

- 本批仅释放上述B线定点整改要求，不是代码施工授权；本轮未修改代码、API、Schema/Migration、RLS/GRANT、Storage或生产数据。
- 既有Migration已定义`payload_storage_ref`字段；是否需新增Migration必须由实际Catalog/生产Schema核验后判断，当前不预设新增迁移。
- Studio资产版本与world.claim_revisions、WorkRevision、PublicationSnapshot继续分属各自真源；world.dependency_edges记录领域版本依赖，Gate dependency_snapshot记录资格依赖，两者不互相替代。
- 生产数据快照未实时复查；91条外部payload不等于91条坏记录，1条非空dependency_refs也不证明其余记录缺失依赖。
- 79项关系保持第四步确认的关系结论及生产证据HOLD；85项历史触发保持NOT_VERIFIED；G229及相关专业Gate/生产限制不变。
- 不授权生产DB/Storage读取或写入、Migration、权限变更、批量回填、Runtime、Provider、费用、发布或部署。
- 不新增Owner决策；专业合同、Reviewer与G0—G5独立职责不由本报告代签。

## 6. 最终准入结论

**ADMIT_B_TARGETED_REMEDIATION_FE_BE_DATA_E2E_NOT_VERIFIED**

B3设计依据完整；允许按FE-1、BE-1、DATA-1范围开展后续隔离环境定点整改，E2E-1作为整改后独立验收。不得扩展为统一替代L0—L8/Studio/Work/Publication真源的第二资产系统；不得把历史生产快照当作实时验证；不得据单元测试或代码存在宣称E2E/生产PASS。

## 7. 自检

- [x] 策略总表原始顺序：KNO-019完成后为KNO-020；下一项KNO-026。
- [x] 继承第5类分类与B3 V1.42，不重复设计审查。
- [x] 读取当前main Repository、Migration、Studio资产检视、Admin知识链视图和单元测试。
- [x] 区分Studio AssetRevision、world ClaimRevision、WorkRevision/PublicationSnapshot三类真源。
- [x] 区分来源/证据谱系、领域Revision依赖、Gate资格依赖三类关系。
- [x] 137/138、47/91、1条dependency_refs仅作为前序生产快照，未伪称本批实时查询。
- [x] 明确FE/BE/DATA定点范围及整改后E2E验收；未将E2E NOT_VERIFIED误判为未实现/生产失败。
- [x] 未运行测试、未修改代码/Schema/权限/Storage/生产数据，未执行Migration/回填/部署。
