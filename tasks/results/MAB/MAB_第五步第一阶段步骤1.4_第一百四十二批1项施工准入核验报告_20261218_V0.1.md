# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百四十二批 STD-R11 证据与反证对照施工准入核验报告

> 日期：2026-12-18（UTC+8）
> 仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`
> 本报告为施工准入核验，不代表历史争议已裁决或G1/G5通过。

## 一、任务与基线

- **唯一施工依据：** PLAN V5.07 §4.2第一阶段步骤1.4；本批状态同步后更新为V5.08，仅更新进度、断点和下一项。
- **执行协议：** `tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md` V0.5。
- **起始main HEAD：** `68ce2493a04f6f825cbdd908ca066aa1904ff237`。
- **能力：** `STD-R11｜证据与反证对照`；唯一策略表原始行序下一项为`STD-R12｜研究资产分类查看`。
- **计数：** 161/308 → 162/308；第一百四十二批。

## 二、设计依据

- **B3稳定条款：** `B3-CL-STUDIO-001`、`B3-CL-ACC-001`；B3 V1.42当前定位第3.3节、第5.2节、附录C.2、第5.1节。
- **专业合同：** AGENT_CONTRACT、AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT、API_TOOL_CONTRACT §10.4、DATA_CONTRACT、SECURITY_ACCESS_CONTRACT §12、PERSISTENCE_BINDING_CONTRACT、KALC。
- **证据关系：** `world.claim_evidence_links`以精确`claim_revision_id`绑定Evidence及`support_type`；既有关系类型为supports、contradicts、contextualizes。`evidence.read_unit_evidence_links`保存ReadUnit到原件Locator/Quote/哈希核验链。
- **第二步工程审计：** V5.04矩阵STD-R11行135；第四步独立复核行870；第四步II-2矩阵CSV-row-40，Blob `f9822bbd4ebcf3f0114fe118a06c1cb22baa7e9a`。
- **生产数据观察：** 第四步独立复核抽样中`world.claim_evidence_links`仅7条，全部`support_type=supports`，未见contradicts/contextualizes样本。这说明当前生产样本尚未证明反证关系已形成，不代表不存在反证。

## 三、当前main工程事实

### 3.1 FE｜部分实现

- `apps/web/app/studio/StudioWorkbench.tsx` Blob `68369dce2026a6d193e994c1450b97eb5f8b9007`：材料卡展示snippet、sourceRef、year及反证/限制提示；缺口列表单独呈现。当前提示“墨痕未报出反证；不等于不存在”是正确的认识边界，但不是逐条支持/反证比较界面。
- 该区域目前渲染`delegation.materials`材料，不是正式`ClaimRevision`对象；没有精确claim_revision_id、relation link、证据对照组或来源冲突裁决过程，不能把材料卡误称为已完成的Claim-Evidence审查。

### 3.2 BE｜部分实现

- `packages/data-access/src/evidence-bridge-repository.mjs` Blob `fe5de842b9c0fb24dcb10b2ff237e89e633494dd`：写入方法支持read_unit_evidence_links与claim_evidence_links，`linkClaim`可绑定精确ClaimRevision及supports/contradicts/contextualizes；当前没有Studio聚合比较读模型。
- `packages/data-access/src/lineage-read-repository.mjs` Blob `48a29a8e45e06256e470d350d447e54e1acc77e4`及`packages/agent-runtime/src/evidence-on-demand.mjs` Blob `9388f91cb9f3aa3c0ecc244f0dacbda8362d8d18`只负责G5已发布证据指针，不应用于私有候选证据比较。
- STD-R09准入的私有候选Evidence只读回溯链是本项前置；本项只负责在同一ClaimRevision下组织关系和比较，不重复创建证据读取系统。

### 3.3 DATA｜底层关系存在，聚合视图缺失

- Migration `supabase/migrations/20261102145410_mab_m2_evidence_bridge.sql` Blob `2026eee38c139d2befc22904e12b7d1726b1a65f`已支持精确ClaimRevision、Evidence及support_type关系写入；没有独立冲突组/比较结论表。
- `world.claim_evidence_links`已有关系类型和note；`evidence.read_unit_evidence_links`保存原件定位与核验链。缺少同一ClaimRevision的聚合查询、来源冲突和时空适用边界的组织层。
- 不新增比较表；可以通过精确ClaimRevision聚合既有关系，比较结论如需保存，使用现有`relation_hypothesis`或其他合适的不可变AssetRevision，并保持UNASSESSED。

### 3.4 E2E｜无法验证

- `tests/data-production/evidence-bridge.integration.mjs` Blob `b4d00920a1f522e6c4e1b32bc54a9e2c4552f2e2`包含合成证据桥接和关系绑定路径；本批未运行。
- 没有真实Owner在Studio同一Claim下查看支持/反驳材料、核对来源冲突和时空范围并回读原件的E2E回执；保持`NOT_VERIFIED`。

## 四、施工准入结论

### 4.1 准入

**准入B线：基于精确ClaimRevision的证据—反证并列比较视图与聚合读模型。**

1. 复用`world.claim_evidence_links`、`evidence.read_unit_evidence_links`及STD-R09私有候选Evidence读取链；按精确`claim_revision_id`聚合所有Evidence，不跨Revision混合。
2. 支持证据、反证、语境化材料必须分栏/分组展示；不能把contextualizes归为支持或反对，也不能将缺失关系默认为supports。
3. 每条证据显示原件/来源版本、ReadUnit/Locator/Quote、来源时间与空间适用范围、方法/来源状态、权利状态、认识资格及未知字段；字段缺失明确显示unknown。
4. 展示来源冲突、时空范围不一致、材料适用边界和未解决问题；不同历史时期、不同地域、不同版本不能被合并成一个无条件结论。
5. 当前Studio材料卡只有材料引用，不是ClaimRevision；只有存在真实ClaimRevision和证据关联时才显示“主张对照”。否则显示为材料/观察，不能伪造Claim。
6. 比较结论只能作为未评估的研究说明/关系假说保存，保留来源引用和Revision；不自动判定哪条证据正确，不生成置信度分数或事实裁决。
7. “没有找到反证”必须显示为检索/证据范围内的观察，不能表述为“没有反证”；没有反证关系不代表已经排除反证。

### 4.2 不准入/保持HOLD

- 不新增证据、冲突组、反证、比较结论数据库表或Migration/Schema/RLS/GRANT；不改变既有Evidence Bridge关系定义。
- 不自动裁决冲突、不按来源声誉/年代/数量给证据打分、不自动生成事实结论或G1/G2/G5 PASS。
- 不将私有候选证据并入G5 Evidence on Demand；不绕过STD-R09 Owner/Project读取、rights_by_action和Locator核验。
- 扫描页Evidence Bridge尚未支持时，不伪造扫描页反证链接；保持HOLD并明确显示定位缺口。
- 生产样本7条claim_evidence_links全部为supports，不据此补造contradicts/contextualizes记录；85项NOT_VERIFIED、G229 G_HOLD_RETAINED及历史HOLD/DEFER继续继承。

### 4.3 Owner决策边界

- 同一ClaimRevision的证据并列、关系区分和适用范围呈现属于B3已定义产品行为，不新增Owner产品决策。
- 如需自动裁决历史争议、发布事实结论、改变Gate/权利规则、跨Project共享或新增证据评分体系，必须另行专项授权。

## 五、整改完成验收标准

1. 每个对照面板绑定真实ClaimRevision；每条Evidence关系能回读原件Locator、ReadUnit、SourceVersion、RawItem和来源身份。
2. supports/contradicts/contextualizes严格分开；不存在的关系显示空缺/未知，不能自动补关系。
3. 多来源在时间、空间、版本、方法、来源状态或适用范围上存在冲突时，冲突并列显示，不自动抹平。
4. “未发现反证”与“没有反证”在界面和导出文本中严格区分；搜索范围、来源范围和时间范围可见。
5. ClaimRevision更新后新旧Revision分别显示各自证据关系；历史关联不被覆盖。
6. 私有候选证据保持UNASSESSED；比较说明不自动晋级Claim/Evidence/Gate。
7. 真实隔离环境完成支持、反驳、语境化、多来源冲突、缺失反证、Locator失效、跨Owner/Project拒绝及Revision隔离测试；本批未运行。

## 六、本批执行记录与下一项

- 本批只读施工准入核验；没有修改源码、Migration、数据库、RLS/GRANT、生产证据或read_model，没有运行测试、Gate或部署。
- **准入状态：** `ADMIT_B_LINE_CLAIM_REVISION_EVIDENCE_COUNTEREVIDENCE_COMPARISON; KEEP_RELATION_TYPES_SEPARATE; HOLD_AUTOMATIC_VERDICT_SCORING_AND_G5_PROMOTION; KEEP_85_NOT_VERIFIED; KEEP_G229_G_HOLD`。
- **计数：** 162/308。
- **下一项：** `STD-R12｜研究资产分类查看`（唯一策略总表原始行序下一行）。
- **报告路径：** `tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百四十二批1项施工准入核验报告_20261218_V0.1.md`。
