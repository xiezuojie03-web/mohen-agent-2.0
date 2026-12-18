# MAB第五步第一阶段步骤1.4｜第七十二批 KNO-013 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0
- 分支：main
- 起始HEAD：b90c8da61811efca929e6740cfda06a2709f75a7
- 执行依据：PLAN V4.35 §4.2；TASK_EXECUTION_PROTOCOL V0.5
- 能力：KNO-013｜认识状态管理
- 批次类型：单项独立施工准入核验（设计依据继承；不新增A/B/C任务）
- 步骤1.4计数：78/308 → 79/308
- 策略总表原始行序下一项：KNO-014｜文化实体管理

## 1. 核验结论

**KEEP_INHERIT_NO_NEW_TASK_PRESERVE_ENGINEERING_PRODUCTION_HOLD**

KNO-013按第五批C分类及策略总表保持第1类“设计依据完整”。B3 V1.42 §19.17/§19.18已完整规定ClaimRevision级认识状态、六种状态语义、合法转换、证据/范围/Reviewer依据、旧Revision保留、状态事件及API/FE/Agent统一表达，并明确Epistemic Status、Maturity、Gate Eligibility、Workflow Status四轴分离。本批不重复补充B3，不新增A线设计任务，也不单独派发B线工程整改任务。

**存在局部状态表达不等于建立统一认识状态管理。** 当前空间证据服务只在空间Claim展示模型中把缺失认识状态标记为`NOT_RECORDED`，并将`epistemic_status`列入缺失物理字段；Admin知识链资产目录展示对象、maturity和资格状态，但没有ClaimRevision六状态的统一编辑、筛选、状态转换及审计闭环。当前M5私有主张写入函数生成的`assertion_payload_json`不含`epistemic_status`，也未发现统一受控状态转换服务。前序生产观察记录97条ClaimRevision均未见该键、106条实体均为candidate、identity_decisions为0；该数据是既有审计快照，本批没有重新查询实时生产数据库。相关测试文件存在，但未覆盖当前ClaimRevision六状态完整转换及真实生产闭环，本批也未运行测试。因此FE/BE/DATA仍为部分实现，E2E保持NOT_VERIFIED。

## 2. 设计依据与权威边界

- 唯一施工计划：PLAN V4.35 §4.2第一阶段步骤1.4；本批仅作逐项准入核验。
- 唯一策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，执行前Blob `995967a78dbe80030c4c45efbef5f5b6d1c7d609`；KNO-013为第1类、`INHERIT_READY_NO_DESIGN_REPEAT`。
- 第五批C分类：`tasks/results/MAB/MAB_第四步全平台补充_第五批C_联合能力映射与B3七类分类_20261215_V1.0.md`，Blob `d8c323319925dca6554a87a22e3d4657b68a6186`，#L99。
- 步骤1.3复核：`tasks/results/MAB/MAB_第五步第一阶段步骤1.3_308项策略总表复核报告_20261217_V0.1.md`，Blob `190440fa469f6a9dedc4bbe4c522f54621afb8a7`，#L77。
- 唯一B3：`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`，V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`，§19.17/§19.18。
- KNO-011—013职责边界：KNO-011负责来源/版本/原件/依赖回溯；KNO-012负责支持/反驳/语境化、来源独立性与竞争主张；KNO-013负责精确ClaimRevision在特定证据范围内的认识状态。三者互相依赖但不能互相替代。
- 策略表既有关系记录79已由第四步反向审查确认并按规则继承；本批不重复第四步关系审查。Mapping未建立/待核实不得推定无依赖。

## 3. 当前main代码与数据证据

### 3.1 FE：对象/资格目录存在，六状态产品表达未形成

- `apps/web/app/admin/KnowledgeChainAssets.tsx`，Blob `4a0711522a17c2bab1cc4319d91fc85174997c8e`：知识链资产治理为运营只读视图，呈现资产类型、条目、资格与审计信息；资格状态为valid/stale/unsigned，不等于认识状态。
- `apps/web/lib/admin-knowledge-assets.ts`，Blob `2f3e70a796237235b797a3bc7ad8f2b93bdbc569`：`claim_revision`条目的展示元数据为subject_kind、revision_no、claim_family_id及producer_method_id/version；未读取或映射ClaimRevision的六种epistemic状态。
- 因此，当前定位到的Admin知识链路径不能证明六状态统一呈现、编辑、筛选、状态理由/范围显示及Revision历史审计已完成；本结论限于本批核验的产品路径。

### 3.2 BE：空间专用NOT_RECORDED回退，不是统一状态服务

- `packages/data-access/src/historical-space-evidence-repository.mjs`，Blob `ac6a24c522a231838e02b7d6fce70d7095c6ddbb`：`MISSING_PHYSICAL_FIELDS`明确包含`epistemic_status`；`classifyHistoricalSpaceEvidence`仅在空间Claim展示模型中将缺失值标为`epistemicStatus: NOT_RECORDED`，并将几何、空间关系及资格分别标记为未验证。
- 该服务是只读空间证据服务，不执行ClaimRevision六状态转换、Reviewer授权、理由/规则版本写入或影响闭包；`NOT_RECORDED`不能被解释为CANDIDATE或UNRESOLVED。
- `apps/web/lib/admin-knowledge-assets.ts`为资产读取/资格聚合，不是认识状态规则服务。当前未发现统一的claim.epistemic.review/retract/restore受控服务闭环。

### 3.3 DATA：ClaimRevision写入没有认识状态字段/事件闭环证据

- `supabase/migrations/20261122190000_artifact_revision_claim_revision.sql`，Blob `7d099590ef74e2c91eedbf3d274814202005859d`：`studio.persist_private_world_claim`写入的`assertion_payload_json`包含project_id、assertion、evidence_ids、method、qualification、request_digest、original_id等；未包含`epistemic_status`。写入流程校验support_type与Evidence绑定，不等于认识状态转换。
- `supabase/migrations/20261107240000_mab_m5_claim_revision_artifact_read_policy.sql`，Blob `f6ff17b87fee075522b48a38046b59504aadc52d`，只增加ClaimRevision只读RLS策略；`20261114210000_mab_m5_claim_revision_artifact_revision.sql`，Blob `68610fcf5667686c292cd1f5a73330f7377b7fac`，补充artifact_revision映射。上述定向核验迁移未增加六状态物理字段/受控转换事件。
- 策略表继承的前序生产观察：`world.claim_revisions`共97条，97条均有`assertion_payload_json`但未见`epistemic_status`键；其中8条`asserted_time_json`非空；106条`world.entities`均为candidate，`world.identity_decisions`为0；`meaning.findings`58条有maturity及counter_view等结构。该观察属于前序生产审计快照，本批未重新查询或更新其统计时点。

### 3.4 E2E：现有测试不等于六状态闭环验收

- `tests/data-production/world-meaning-adapter.test.mjs`，Blob `0d25f3adb7a84f4c15804c0f120d87a570e60b7d`：覆盖D03/D04 Adapter的HOLD/PASS及方法输入，不覆盖ClaimRevision六状态合法/非法转换、Reviewer Grant或生产状态历史。
- `tests/legacy/data/knowledge-weave.test.ts`，Blob `4775bf2e8ff01b2be43d1071f303371d5416b0f0`：旧`discovery_candidates.epistemic_status`测试枚举为candidate/legend/research/unresolved，属于Legacy discovery candidate模型，不等同于B3规定的ClaimRevision六状态。
- 本批未运行测试、未连接生产数据库；没有取得六状态转换、双主体权限、状态理由/证据快照、撤回/恢复及D04/D05/Agent消费者一致性的E2E回执。E2E保持`NOT_VERIFIED`。

## 4. 依赖、准入范围与限制

- **设计：** B3 V1.42 §19.17/§19.18完整；不新增A线设计补充。
- **工程：** 继承现有空间专用NOT_RECORDED表达、Admin只读资产目录、ClaimRevision/资格读取及既有M5写入路径；不新增B线整改任务，不新建第二套Claim/Revision/Identity/Gate真源。
- **状态边界：** Epistemic Status、Maturity、Gate Eligibility、Workflow Status及Entity身份/事件阶段/空间验证状态继续分离；任何单一字段或布尔值不得替代六状态合同。
- **生产：** 97条ClaimRevision无epistemic_status的历史观察及其他生产统计保持原始审计快照；不据此推断本批实时生产状态，不自动回填状态。
- **关系与依赖：** 继承已确认关系记录；Mapping未建立仍为待核实，不得推定无依赖；不重复第四步审查。
- **Gate与授权：** 不签发G3，不解除G229=`G_HOLD_RETAINED`及其他既有HOLD/NOT_VERIFIED；生产字段回填、状态迁移、Reviewer签发、数据库/Migration/RLS/GRANT/Storage/Runtime/Provider/费用/部署均不在本批授权内。
- **Owner：** 不新增Owner决策；本报告不是正式独立Reviewer或专业Gate签署。

## 5. 最终准入结论

**KEEP_INHERIT_NO_NEW_TASK_PRESERVE_ENGINEERING_PRODUCTION_HOLD**

继承既有完整设计依据和现有部分实现；不重复补图、不新增A/B/C施工任务。将ClaimRevision六状态、四轴分离、受控状态转换、Reviewer授权/审计、生产物理映射及FE/API/Agent一致表达作为既有工程/生产差异继续保留，等待其既定处理主线与专项授权。

## 6. 自检

- [x] 按策略总表原始行序核对KNO-013，未跳项；下一项为KNO-014。
- [x] 核对B3 V1.42 §19.17/§19.18，不重复设计。
- [x] 直接读取当前main的空间证据服务、Admin资产目录、ClaimRevision写入迁移及相关测试文件并记录Blob SHA。
- [x] 区分空间专用NOT_RECORDED、Legacy discovery epistemic_status与当前ClaimRevision六状态合同。
- [x] 不将前序生产审计快照解释为本批实时数据库查询，不把测试定义解释为测试PASS。
- [x] 未运行测试，未连接/写入生产数据库，未修改代码、Migration、权限、Storage、Runtime、Provider或部署。
