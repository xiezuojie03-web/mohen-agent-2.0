# MAB第五步第一阶段步骤1.4｜第七十五批 KNO-016 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0
- 分支：main
- 起始HEAD：7aeb9b0a9fbb1695aac1bd0afde0930a8ce04338
- 执行依据：PLAN V4.38 §4.2；TASK_EXECUTION_PROTOCOL V0.5
- 能力：KNO-016｜关系主张管理
- 批次类型：单项独立施工准入核验（设计依据继承；不新增A/B/C任务）
- 步骤1.4计数：81/308 → 82/308
- 策略总表原始行序下一项：KNO-017｜时间主张管理

## 1. 核验结论

**KEEP_INHERIT_NO_NEW_TASK_PRESERVE_ENGINEERING_PRODUCTION_HOLD**

KNO-016按第五批C分类及策略总表保持第1类“设计依据完整”。B3 V1.42 §19.10/§19.14已完整规定RelationClaim Anchor/Revision、主体客体精确Revision、谓词词典/方向/角色、时间空间范围、Evidence/G2快照、来源独立性、支持/反驳/语境化、认识状态、撤回及G3/D04/D05消费者边界。本批不重复补充B3，不新增A线设计任务，也不单独派发B线工程整改任务。

**关系对象和关系字符串存在，不等于逐边关系事实已验证。** 当前关系摘要仍以普通字符串表达，`relation-edge-evidence.ts`明确将所有字符串边分类为`UNVERIFIED_STRING_EDGE`，缺少来源/Evidence、端点typed refs与Revision、关系类型/方向、来源归属、认识/冲突状态及权利/资格快照时不得显示为已验证关系。关系详情API继续返回423，要求合格投影就绪后才可消费。前序生产观察为89条`world.relation_claims`、97条`world.claim_revisions`，89条关系主张的time_scope/space_scope均为空对象，`world.claim_evidence_links`仅7条且全部为supports；该数据是前序审计快照，本批未重新查询实时生产数据库。EvidenceBridge允许按精确ClaimRevision建立私有候选链接并返回UNASSESSED，但不等于关系裁决、来源独立性评估或G3资格闭环。测试只覆盖字符串边失败关闭，不构成关系创建/修订/反证/撤回的生产E2E，E2E保持NOT_VERIFIED。

## 2. 设计依据与权威边界

- 唯一施工计划：PLAN V4.38 §4.2第一阶段步骤1.4；本批仅作逐项准入核验。
- 唯一策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，执行前Blob `83f35babef56c67331799b8aeebb8b54fee24d86`；KNO-016为第1类、`INHERIT_READY_NO_DESIGN_REPEAT`。
- 第五批C分类：`tasks/results/MAB/MAB_第四步全平台补充_第五批C_联合能力映射与B3七类分类_20261215_V1.0.md`，Blob `d8c323319925dca6554a87a22e3d4657b68a6186`，#L102。
- 步骤1.3复核：`tasks/results/MAB/MAB_第五步第一阶段步骤1.3_308项策略总表复核报告_20261217_V0.1.md`，Blob `190440fa469f6a9dedc4bbe4c522f54621afb8a7`，#L80。
- 唯一B3：`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`，V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`，§19.10/§19.14。
- 依赖边界：KNO-016复用KNO-014 EntityRevision、KNO-003 MaterialEvidence/G2、KNO-012支持/反驳/语境化及KNO-013认识状态；不以字符串相似、同年、同地或材料共现推断关系。Mapping未建立/待核实不得推定无依赖。
- 策略表既有关系记录79已由第四步反向审查确认并按规则继承；不重复第四步关系审查。

## 3. 当前main代码与数据证据

### 3.1 FE：关系边如实降级，完整关系治理界面未形成

- `apps/web/lib/relation-edge-evidence.ts`，Blob `7ddb9164301ff8e2d09d37541d36c6bd51cd7620`：当前关系摘要只有“甲—谓词—乙”字符串；代码要求source_id、evidence_id、两端typed refs/Revision、relation_type、provenance ownership、epistemic/conflict status及rights/qualification snapshot，缺失时统一标为`UNVERIFIED_STRING_EDGE`，`isVerified=false`。
- `apps/web/app/admin/KnowledgeChainAssets.tsx`，Blob `4a0711522a17c2bab1cc4319d91fc85174997c8e`及`apps/web/lib/admin-knowledge-assets.ts`，Blob `2f3e70a796237235b797a3bc7ad8f2b93bdbc569`：Admin可检视关系主张/主张修订及门审计，但属于只读资产目录；未形成关系编辑、证据裁决、来源独立性、修订历史与撤回的完整工作界面。
- `apps/web/app/api/explore/relations/[id]/route.ts`，Blob `21db75c8aa492735b655703634525693939e8cca`：关系详情GET固定返回423 `qualified_projection_required`，投影生产方就绪前不降级读取World原始行；本批路径清单未发现集合Route。

### 3.2 BE：私有候选Evidence链接存在，不是关系审查服务

- `packages/data-access/src/evidence-bridge-repository.mjs`，Blob `fe5de842b9c0fb24dcb10b2ff237e89e633494dd`：`linkClaim`支持精确ClaimRevision与Evidence候选绑定，并接受supports/contradicts/contextualizes；返回资格为`UNASSESSED`。其职责是私有原件/证据候选连接，不负责关系语义裁决、端点Revision验证、Reviewer Grant、来源独立性评估或G3签发。
- `packages/data-access/src/read-model-repository.mjs`，Blob `16fd61ef442d403a47f525ad303f5252e696d078`：仅按consumer/purpose/scope读取G5合格读模型；不构成RelationClaim创建/修订/审查服务。
- `relation-edge-evidence.ts`是字符串边防误判纯函数，不是RelationClaim领域服务；它明确拒绝将未携带逐边证据的字符串作为已验证关系。

### 3.3 DATA：关系和修订记录存在，时空/证据/资格快照不足

- 前序生产观察：`world.relation_claims`为89条，`world.claim_revisions`为97条；89条关系主张的`time_scope`和`space_scope`均为空对象；`world.claim_evidence_links`仅7条且全部为supports。以上作为前序审计快照继承，本批未重新查询。
- `supabase/migrations/20261102145410_mab_m2_evidence_bridge.sql`，Blob `2026eee38c139d2befc22904e12b7d1726b1a65f`：为ClaimEvidenceLink增加claim_revision_id并建立Revision级唯一索引，支持精确Revision链接；候选迁移不证明生产中已有完整来源独立性、时空范围、资格快照及冲突闭环。
- `supabase/migrations/202610160500_world_meaning_m3.sql`，Blob `16d2c205c39364ee4eb59b18588fd6ffdc1d8f00`：定义dependency_edges与provenance_assessments基础表；表定义存在不等于真实关系样本已完成依赖/来源独立性评估。
- B3 §19.10.5要求诊断90条历史无upstream_refs记录并按`LEGACY_UNPINNED`处理；该数量作为B3既有设计记录，本批未重新执行生产核验，不自动升级旧链接。

### 3.4 E2E：只证明字符串边不冒充已验证关系

- `tests/unit/stc02-relation-edge-evidence.test.ts`，Blob `218da3c438ce665785cbe25ea0de2c6502eb3882`：覆盖字符串解析、畸形输入拒绝和`UNVERIFIED_STRING_EDGE`标记；不覆盖RelationClaim创建/修订、端点Revision、证据绑定、反证、来源独立性、撤回或G3传播。
- `tests/data-production/world-meaning-adapter.test.mjs`，Blob `0d25f3adb7a84f4c15804c0f120d87a570e60b7d`：覆盖D03/D04 Adapter方法合同，不构成关系业务闭环E2E。
- 本批未运行测试、未连接生产数据库；没有取得关系创建/修订/反证绑定/失效传播的真实E2E回执。E2E保持`NOT_VERIFIED`。

## 4. 依赖、准入范围与限制

- **设计：** B3 V1.42 §19.10/§19.14完整；不新增A线设计补充。
- **工程：** 继承关系主张/ClaimRevision基础对象、私有Evidence候选桥接、G5只读读模型及字符串边失败关闭；不新增B线整改任务，不新建第二RelationClaim/Evidence/Provenance/Gate真源。
- **关系语义：** 方向、逆关系、角色、适用范围、对称/传递、多值和排除条件必须来自版本化关系词典；同年/同地/共现/同作者不自动构成关系；主体/客体须绑定EntityRevision或显式typed object_value。
- **证据：** 关系修订需精确MaterialEvidence Revision、ReadUnit、G2用途/范围、来源组及支持/反驳/语境化；旧无Revision链接保持LEGACY_UNPINNED，不自动升级。
- **生产：** 89条关系time/space为空、97条ClaimRevision、7条全supports链接为前序审计快照；本批未重新查询，不补写时空/来源/关系或资格。
- **依赖：** 继承KNO-014/KNO-003/KNO-012/KNO-013相关合同；Mapping未建立仍为待核实，不得推定无依赖；不重复第四步审查。
- **Gate与授权：** 不签发G2/G3，不解除G229=`G_HOLD_RETAINED`及其他既有HOLD/NOT_VERIFIED；关系写入/撤回、Schema/Migration/RLS/GRANT、Storage、Runtime、Provider、费用、部署均不在本批授权内。
- **Owner：** 不新增Owner决策；本报告不是正式独立Reviewer或专业Gate签署。

## 5. 最终准入结论

**KEEP_INHERIT_NO_NEW_TASK_PRESERVE_ENGINEERING_PRODUCTION_HOLD**

继承既有完整设计依据和当前部分实现；不重复补图、不新增A/B/C施工任务。将逐边Evidence/端点Revision、方向/谓词词典、时空范围、来源独立性、支持/反证/语境化、认识状态、Reviewer审查、撤回与G3用途资格作为既有工程/生产差异继续保留，等待其既定处理主线与专项授权。

## 6. 自检

- [x] 按策略总表原始行序核对KNO-016，未跳项；下一项为KNO-017。
- [x] 核对B3 V1.42 §19.10/§19.14，不重复设计。
- [x] 直接读取当前main的关系边分类器、单元测试、EvidenceBridge、G5读模型Repository、Admin资产路径及关系详情Route并记录Blob SHA。
- [x] 区分RelationClaim Anchor/Revision、字符串关系摘要、私有候选Evidence链接与G5合格读模型。
- [x] 不将7条supports链接解释为完整关系证据覆盖，不将测试定义解释为生产E2E PASS。
- [x] 未运行测试，未连接/写入生产数据库，未修改代码、Migration、权限、Storage、Runtime、Provider或部署。
