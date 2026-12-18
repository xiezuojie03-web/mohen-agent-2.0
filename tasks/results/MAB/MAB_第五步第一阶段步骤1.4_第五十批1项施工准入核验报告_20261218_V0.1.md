# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第五十批EXP-031施工准入核验报告

- **能力：** EXP-031｜资料或资格失效降级
- **批次：** 第五十批，跨层复杂能力单项核验
- **核验日期：** 2026-12-18（UTC+8）
- **启动计划：** PLAN V4.13 §4.2第一阶段步骤1.4
- **执行协议：** TASK_EXECUTION_PROTOCOL V0.5
- **核验基线main HEAD：** 7ca0ce22933fcad9462942addbbad389a139e241
- **B3 V1.42 Blob：** 7a82f6410396a44193484311eafc095c3b4c95ee
- **策略总表基线Blob：** 183d73f77f56f59e7d3001a6d1a2845d79a9e9fe
- **第四步II-1能力级B3矩阵Blob：** ac7a7a588f87de50ee4d0dd74717068da0b1c2bc

## 1. 启动与继承核验

1. 从main最新HEAD 7ca0ce22933fcad9462942addbbad389a139e241启动；PLAN V4.13、AUTHORITY_INDEX、TASK_EXECUTION_PROTOCOL V0.5和CURRENT断点已核对。AGENTS及协议Blob与前序批次相同，未发生变更。
2. 步骤1.4真实累计55/308；第四十九批EXP-012/EXP-014已完成；策略总表原始行序下一项为EXP-031。
3. EXP-031属于跨层失效/资格降级能力，按复杂独立能力单项执行。
4. 继承第二步FE/BE/DATA差异审计、第三步86/G229生产状态、第四步II-1 B3反向审查和步骤1.2路径定位；不重复308项全量审计，不把WATCH或其他工作面的实现当成EXP实现。

## 2. B3 V1.42精确依据与Mapping裁定

唯一设计依据为B3 V1.42（Blob 7a82f6410396a44193484311eafc095c3b4c95ee）。

本能力不是单一页面或单一数据对象，而是跨来源、修订、权利、依赖、资格和消费用途的失效闭包能力。因此不伪造一个单一Mapping ID。本批将其现行设计依据定位为：

- **§1.1：** 全平台来源、对象、修订、依赖、资格和消费的共同不变量。
- **§3.2 X-01/X-02：** X-01逐边来源/证据/端点修订/权利资格快照；X-02会话及EvidenceContext恢复后重新核权。它们是本能力的EXP依赖，不等于EXP-031单独拥有X-01或X-02 Mapping。
- **§7.1 H-01/H-12：** 独立Gate Reviewer/资格运行及EXP状态持久化的保留HOLD。
- **§7.3：** 工程实施边界；不得把设计合同当作已运行的Gate或生产资格。
- **§11.4.8—§11.4.10：** EXP与全局MoHen协作、证据/时空/关系及跨工作面交接；来源/资格变化后重新核验，不恢复失效EvidenceContext。
- **§19.14—§19.15：** 跨域数据、版本、证据、资格、依赖闭包和定点失效；未知依赖不能当作空集合，先阻断受影响消费，再独立复审。

**Mapping登记：** CROSS_CUTTING_NO_SINGLE_MAPPING。当前B3 V1.42位置由原策略表笼统的“§3.2、§1.1、§7.1、§7.3”补充为以上可核对条款。历史B3 V1.39 locator只保留追溯用途。

## 3. 专业合同核对

- **G0—G5独立资格与机器Gate合同V3.1 §0—§5：** 资格绑定artifact@revision、gate、purpose、scope、consumer、rule_version、dependency_snapshot、reviewer和effective_time；五态UNASSESSED/PASS/HOLD/REJECT/REVOKED与active/stale/expired/blocked/revoked活动投影分离。来源撤权、证据修订、身份拆分、规则变更、到期或依赖未知触发精准失效；先阻断受影响消费，再独立复审；无效资格不能由Producer自签。合同首页明确实际Gate运行仍HOLD。
- **EXPERIENCE_CONTRACT §9.1—§9.4：** EvidenceContext保留source/claim/evidence/conflict/epistemic/rights/qualification及精确修订快照；来源修订、权利变化或资格撤销后旧上下文失效，恢复/消费时重新核权。
- **API_TOOL_CONTRACT §10.3—§10.4：** API只负责传输、校验、授权和当前资格检查；不得自行签发Gate或把缓存资格当作当前资格。
- **PERSISTENCE_BINDING_CONTRACT §3—§4、§6.2/§6.5：** 依赖、版本、权利、资格、失效事件及恢复投影必须映射真实Schema；先复用既有source/evidence/world/meaning/read_model/control；未知依赖BLOCKED；不得猜DDL或建立第二套真源。
- **SECURITY_ACCESS_CONTRACT §12.4—§12.5：** 当前Owner、Session、purpose/scope和consumer授权每次重新核验；登录、旧快照或可猜测引用不构成许可。
- **KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT §11/§13：** 工作资产content/access/freshness三维状态分离；正式G资格由G0—G5独立签发；ApplyInvalidation/Revalidate按精确消费者集合或未知依赖BLOCKED，先Guard后异步重审；D05负责qualified_consumer_projection+invalidation。
- **MHKA-03 §1.1/§7.1/§7.3：** 资格对象、消费者Guard、跨层依赖和实际施工边界。

## 4. 当前main工程实现核验

### 4.1 FE｜部分实现

- **ExploreWorkbench**（apps/web/app/explore/ExploreWorkbench.tsx，Blob d03155de1620c57046b149f6f838a516daabc015）：Live检索消费当前合格材料并显示通用degraded/empty/error状态；未形成逐项失效事件、失效原因、受影响依赖路径、替代来源及恢复记录的统一结果层。受影响结果被当前G5过滤时，用户不能从EXP界面区分“没有结果”与“原结果已失效”。
- **ExploreSpatialPanel**（Blob 50b5ff8e79a948e87df7735fb3931af10a8293c3）：空间证据面板已有局部source version、spatial applicability、rights、qualification状态显示；这是空间证据局部状态，不等于跨EXP结果的通用失效降级能力。
- **public evidence API**在资格上下文缺失时失败关闭；这避免未授权读取，但不提供EXP逐项失效解释和合法剩余项继续体验。

结论：存在当前资格状态/空间证据状态的局部呈现，但缺少EXP通用的逐项降级、无关合法项保留、替代与恢复路径。FE部分实现。

### 4.2 BE｜部分实现

- **P08 invalidation**（packages/data-access/src/invalidation.mjs，Blob 18c2d46f8e22b0fb7bdd10b3a222ae48a235a99a）是纯函数，能计算dependency closure和受影响发布修订/consumer范围；函数本身无IO，不写Gate决定、不写失效事件、不更新当前资格。
- **G5读取**（qualification-read-context、work-qualification-reader、work-qualification-status）可以读取当前资格、consumer/purpose/scope及权利/来源版本条件；EXP search只返回当前G5允许的材料。它没有把每条被过滤结果的失效原因和影响闭包作为EXP可消费的逐项状态返回。
- **admin invalidation request**（apps/web/app/api/admin/assets/[id]/invalidation-requests/route.ts）调用gate-revoke兼容入口；当前gate-revoke（apps/web/lib/gate-revoke.ts）返回INDEPENDENT_GATE_REVOCATION_REQUIRED，invalidatedGates=0。它不是成功撤销服务。
- **WATCH**（apps/web/app/api/watch/sessions/route.ts）有自己的当前作品/修订/G5重验路径；WATCH的重新核验不等于EXP结果列表已接入失效事件。
- **G0—G5合同**首页明确实际Gate运行仍HOLD，Reviewer身份、规则版本和真实运行证据未达到可宣称GATE_ACTIVE的条件。

结论：存在资格读取、纯失效计算和WATCH重验基础；缺少独立Reviewer驱动的实际撤销/事件闭环及EXP逐项结果投影。BE部分实现。

### 4.3 DATA｜部分实现

- **control.invalidation_events**迁移（supabase/migrations/202610170800_invalidation_events.sql，Blob 274f3ce277e9d199e128584867e316a5f5224ba0）建立失效事件数据结构，记录变更依赖、受影响发布修订、purpose/scope/consumer、dependency paths、disposition及unknown_dependency。
- 当前仓库存在dependency_edges、qualification_current及相关审计/资格读取基础；但表存在不等于事件已有真实写入、Reviewer签发、消费Guard更新和EXP状态投影。
- **maintain-qualification-current**脚本（scripts/maintain-qualification-current.mjs）处理过期资格当前投影，不等于依赖闭包计算、独立撤销审查和EXP逐项恢复。
- 当前EXP会话/结果模型没有保存完整的失效事件、受影响对象、替代来源、重新核验Receipt及合法剩余结果状态。
- 不得创建第二依赖图或第二套资格真源；应先映射现有control/world/source/evidence及G0—G5权威数据。

结论：失效事件表、依赖和资格数据基础存在，但实际写入、独立审核、下游消费和EXP结果级闭环尚未证明。DATA部分实现；生产DB状态NOT_VERIFIED。

### 4.4 E2E｜NOT_VERIFIED

tests/e2e/mab-m5-watch-revalidation.spec.ts（Blob 9ec5bb37a34a13cd73dc54142d176348bd0e0823）覆盖WATCH当前资格重验、失效后清除已加载内容、服务失败重试、页面焦点/周期重验等源码场景。它属于WATCH，不是EXP；本批没有运行该测试，也没有取得EXP结果失效/降级/合法剩余项继续的Live E2E回执。

结论：EXP E2E保持NOT_VERIFIED。不能把WATCH测试源码或纯函数单测推断为EXP闭环通过。

## 5. 失效与降级的正确语义

1. G5资格失效是指定artifact@revision、purpose、scope、consumer和依赖快照的消费资格失效，不等于历史主张自动为假。
2. 失效必须按依赖闭包精准定位；未知依赖不能视为空集合。无法证明影响边界时，对不明范围BLOCKED，但不能无证全局清空无关合法分面。
3. 先Guard阻断受影响消费，再独立Reviewer复审；旧PASS、旧EvidenceContext、缓存、短URL或旧Checkpoint不得复活撤权许可。
4. 用户应能看见受影响对象、失效原因、来源/修订、资格状态、适用用途、时间、替代资料或补证路径；其余当前合法结果仍可继续使用。
5. 重新恢复必须取得新的有效资格/来源修订及Receipt；不能把“服务恢复”或“重新检索到材料”视为资格恢复。
6. Gate资格、认识状态、权利动作、作品发布审核是不同状态，不得合并为一个approved/valid布尔值。

## 6. 第二阶段B线定点整改准入

**部分准入FE/BE/DATA逐结果失效降级整改要求；实际独立Gate撤销与生产传播继续HOLD。**

- **FE：** 对每项结果显示当前资格、来源修订、权利动作、失效/过期/阻断原因、影响范围和重新核验状态；精准隐藏/阻断受影响项，保留无关合法项；提供替代资料、补证或重新核验入口。禁止以全局清空掩盖局部失效。
- **BE：** 每次EXP读取重新核对当前G5、source revision、rights、purpose/scope/consumer和dependency snapshot；把独立Reviewer签发的失效结果、P08精确影响闭包和当前资格投影返回给EXP。未具备独立Reviewer服务时保持HOLD，不调用兼容stub冒充撤销。
- **DATA：** 先映射现有control.invalidation_events、dependency_edges、qualification_current、source/evidence revisions及审计记录；证明缺口后再提出最小补充，不建第二依赖图/资格真源。失效事件追加写，保留原因、来源、修订、影响对象、用途范围、未知依赖和Receipt。
- **E2E：** 后续授权测试至少覆盖单项撤权而其他合法结果保留、来源修订、权利撤销、G5过期、未知依赖、跨Owner、缓存/短URL不复活、重新核验后恢复、Reviewer服务不可用失败关闭。
- **Gate条件：** H-01独立Gate Reviewer/真实资格运行未关闭前，不准入实际Gate撤销和生产传播；G229 G_HOLD_RETAINED、86 NOT_VERIFIED、D-02 DEFER保持。

本批准入是工程整改要求准入，不授权本批直接修改代码、API、数据库、Migration、RLS/GRANT、Storage、生产数据、Runtime、Provider、费用或部署。

## 7. 独立准入结论

**PARTIAL_ADMIT_B_FE_BE_DATA_RESULT_LEVEL_DEGRADATION_REMEDIATION_REQUIREMENTS; HOLD_INDEPENDENT_GATE_REVOCATION_AND_PRODUCTION_INVALIDATION_EXECUTION; KEEP_86_NOT_VERIFIED; KEEP_G229_G_HOLD; KEEP_EXP_E2E_NOT_VERIFIED**

- **准入：** FE/BE/DATA逐结果失效降级及精准依赖影响表达整改要求。
- **保持HOLD：** 独立Gate Reviewer签发、真实Gate撤销、失效事件生产写入/传播、EXP Live E2E。
- **保持限制：** G229 G_HOLD_RETAINED；86 NOT_VERIFIED；D-02 DEFER；H-01/H-12/H-18原限制不变。
- **Owner：** 无新增产品决策；实际Gate撤销需要专业Gate Reviewer及相关专业Owner专项授权。

## 8. 本批执行与下一项

1. 本批只读核验；未运行测试，未查询生产DB/Runtime，未执行revokeGate或任何生产失效操作。
2. 策略总表EXP-031当前B3定位修正为跨层、无单一Mapping，并补充B3 V1.42精确条款及现行专业合同章节。
3. 步骤1.4累计由55/308更新为56/308。
4. 按策略总表原始行序，下一项为EXP-005｜视觉舞台呈现；EXP-006在其后。不得按能力ID大小排序。
5. 本批耗时未取得可靠起止计时数据，不虚报具体分钟数。

## 9. Git同步与回读

- **提交前main HEAD：** 7ca0ce22933fcad9462942addbbad389a139e241
- **本批一次原子提交：** 报告、策略表EXP-031行、progress、CURRENT、PLAN及AUTHORITY_INDEX。
- **回读：** 核对六个文件Blob SHA、EXP-031四个步骤1.4字段、B3跨层定位、56/308、下一项EXP-005、G229/86/HOLD/E2E限制及状态镜像一致性。
- **提交SHA：** 不写入本报告或progress自身；通过Git提交历史和commit对象核验。
