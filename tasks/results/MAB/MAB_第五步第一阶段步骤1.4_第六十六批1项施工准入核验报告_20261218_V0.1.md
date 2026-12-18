# MAB第五步第一阶段步骤1.4｜第六十六批 DLG-004 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0
- 分支：main
- 起始HEAD：096f797898b4c99b322c9bbc8ee71db87f7c7913
- 执行依据：PLAN V4.29 §4.2；TASK_EXECUTION_PROTOCOL V0.5
- 能力：DLG-004｜D03历史世界建构
- 批次类型：单项独立核验（A线设计依据补充）
- 步骤1.4计数：72/308 → 73/308
- 策略总表原始行序下一项：DLG-005｜D04人文发现

## 1. 核验结论

**PARTIAL_ADMIT_A_D03_STAGE_SPECIFIC_CONTRACT_MAPPING_ONLY**

DLG-004保留第四步既定第4类“设计依据部分覆盖”。P3 D03主规、W01—W10专业方法、L3持久化/G3独立资格/D04交接契约和B3 V1.42 §19.19/§19.21/§9 S-03均已存在；本项不重写P3或重复KNO-004。缺口是这些专业合同尚未逐项映射为DLG-004独立能力的D03阶段输入资格、方法执行边界、L3输出/Revision、来源与依赖、事件/Receipt、责任、失败恢复、终态及D03→D04交接验收。

**准入范围：** A线定点补齐D03能力级字段/流程/Receipt/责任/失败回退/恢复/终态及D03→D04映射；复用现有P3/B3，不新增专业模型或物理Schema。

**不准入：** N01—N06 AI抽取器代码施工、DDL/Migration/Schema、G3生产签发、真实历史资料生产建构、GIS误差校准、PG/并发验证、Runtime、Provider、费用、部署或生产权限操作。当前Adapter明确N01—N06尚未实现；P3目标物理结构及真实G3/PG运行仍工程待验。

## 2. 本项来源与有效设计依据

- 唯一策略总表：tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv，Blob d5193e6cba21a970883dfcc2c791e1c54e66e863；DLG-004原始行序及四个步骤1.4字段此前为空。
- 第四步第五批C分类：tasks/results/MAB/MAB_第四步全平台补充_第五批C_联合能力映射与B3七类分类_20261215_V1.0.md，Blob d8c323319925dca6554a87a22e3d4657b68a6186，#L116；维持第4类设计依据部分覆盖。
- 唯一B3 V1.42：tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md，Blob 7a82f6410396a44193484311eafc095c3b4c95ee；§9 S-03、§19.19 KNO-004、§19.21。
- P3 D03职责与研究边界：specs/data-production/standards/d03/主规_P3_D03职责与研究边界.md，Blob e06cb0ccbe4d7ad43b59fdd56a22498f02e4368f。
- P3 L3持久化/独立G3/D04交接：specs/data-production/standards/d03/契约_P3_L3持久化_独立G3与D04交接.md，Blob 2334d7ab1dae217370fd909b7069bfd935ea2db0。
- P3 W01—W10历史世界建构专业方法：specs/data-production/standards/d03/规范_P3_W01-W10历史世界建构专业方法.md，Blob 68ee5ae30abc7f4f6a61375cdd699208b5a31234。

## 3. DLG-004阶段能力级映射（A线设计增量）

以下是既有P3/B3合同到DLG-004的能力级映射，不是新建物理Schema或新的十步流水线。W01—W10是可交织、可回退的专业方法循环，不是十个串行Gate；G3不属于W方法。

| 映射项 | DLG-004承接的既有对象/字段 | 阶段责任与验收含义 |
|---|---|---|
| 输入与上游资格 | RootTask/ProductionRun/Project；当前独立G2 GateAudit/qualification_current；精确MaterialEvidence evidence_id/revision、L2 ReadingUnit、L1 ReadUnit/原件定位、SourceVersion/RawItem、input fingerprint、dependency snapshot、purpose/consumer/scope | D03启动和提交前均重核同一当前G2 PASS及其精确evidence_id/版本/范围；G2失效、来源/原义/定位有误即HOLD并请求D01/D02责任域补正，不得在D03改写L2。 |
| W方法与方法计划 | W01—W10 method IDs/versions、实际调用子集、方法/工具/配置版本、输入/输出digest、研究单元与回退触发 | 以待核查世界主张为中心，从任意W方法进入；记录实际调用、相互调用、跳转、回退和停止原因；方法执行成功不等于G3 PASS。 |
| 世界对象与主张输出 | L3 world entities/events/relation_claims/changes/historical_space_claims/visual_objects、world.claim_revisions（目标）、identity_decisions、event_participations、claim_evidence_links、provenance_assessments、conflicts、dependency_edges/world_decision_events（目标） | 输出不可变候选/修订，记录对象身份、时间/空间、事件阶段、关系谓词、状态变化、支持/反证、来源谱系、竞争解释及认识状态；旧版保留，不覆盖D02原始观察。 |
| 证据与依赖 | evidence snapshot、claim revision、evidence links（supports/contradicts/contextualizes）、source group、witness independence、dependency edges、W10 impact closure | 每条世界主张可回到精确L2/L1来源；同源转引不计独立见证；身份拆分、时空改判、来源失效只使真实受影响对象×用途×范围失效。 |
| G3独立用途资格 | 新G3 audit/current eligibility、gate generation、claim_revision_id、purpose、allowed_scope、input_fingerprint、ruleset_version、upstream G2 snapshot、validity window | 七用途各自独立签发，不相互继承；PASS/HOLD/REJECT/REVOKED均追加审计；W方法、Adapter、Producer、Owner不得自签G3。 |
| 事件与Receipt | RootTask/ProductionRun/stage/job_id/attempt、input/output digest、typed refs/revisions、W method versions、dependency snapshot、G2/G3 audit refs、ResearchEvent/ExecutionReceipt/Checkpoint refs | 记录候选创建、方法调用、依赖变化、回退、候选提交、G3裁决、D04交接；Receipt证明执行可追溯，不是G3资格。事件名只作语义映射，不新增事件表。 |
| 责任 | D03 Stage Owner/Producer、W方法执行器/Agent、独立G3 Reviewer、上游D02 Owner、下游D04 Consumer | Producer负责L3候选；独立G3 Reviewer按对象修订×用途×范围×上游快照审核；Agent/Adapter不签G3；D04不得回写L3事实。 |
| 失败与恢复 | G2无效、来源/原义/锚点纠错、身份合并/拆分、时间/空间互斥、事件/关系/变化谓词越界、见证不独立/反证、W10一致性冲突、权利/依赖变更 | 回到最早失效专业前提：来源原义/锚点回D01/D02；身份回W01；时间/空间回W02/W03；事件/关系/状态回W04/W05/W06；主张范围回W07；来源独立性/竞争解释回W08/W09；影响闭包回W10。保留旧版本/审计，不做全量清空。 |
| 终态与D04交接 | world claim candidate/revision、当前G3 audit/eligibility、claim/evidence/dependency snapshot、purpose/scope、rule/method versions、D04 A01—A12 consumer request | 候选默认UNASSESSED；G3资格独立PASS/HOLD/REJECT/REVOKED；仅当前G3 PASS且精确绑定claim revision、证据快照、purpose/scope、fingerprint和规则版本时可交D04；D04仅消费匹配世界判断，不改写事实。 |

## 4. G3七用途与能力边界

| G3 purpose | 最低必要条件 | 不得外推 |
|---|---|---|
| world.explain_bounded | 身份/时间/主张/证据范围可审，有争议时明示双方 | 现代定位、无争议解释 |
| world.show_original_region | 原资产/许可、L1区域可逆定位、L2描述对应 | 高清下载、历史身份属实 |
| world.map_anchor_link | 可证明图面对应、历史有效期及空间歧义 | 全局配准、现代导航 |
| world.map_registered_overlay | S01/S02真实参数、控制点、误差、局部/全局有效界、权利 | 全图所有位置精确 |
| world.reconstruct_bounded | 几何推理分段依据、替代候选、重建说明 | 历史原貌确证 |
| world.change_compare | 同一对象、可比较状态属性、两端时间证据、未知区间 | 变化原因、连续动画 |
| world.relation_explain | 角色、方向、有效期、原文活动证据 | 仅同页共现推导关系或行动者路线 |

七用途分别审核；有效资格按claim revision×purpose×scope×input fingerprint×rule version绑定。任何依赖版本变化先使受影响用途不可消费，再定向重审；旧审计保留。

## 5. L3目标持久化与工程状态边界

1. P3契约对旧world八表逐列静态审计，并提出claim revisions、身份决策、事件参与、见证谱系、依赖边/决策事件和新代际G3审计/当前资格投影等目标扩展；这些是已裁决的逻辑/目标结构，不等于当前生产PG Schema已部署。
2. P3明确缺少当前运行库pg_catalog快照、真实旧依赖/引用基数、迁移锁与数据量、并发/性能/回滚、真实L2/G2输入和G3独立运行证据；不得由旧V2 baseline SQL或示例schema推定已实施。
3. 当前D03 adapter按W01—W10路由，但N01—N06 AI抽取作业尚未实现；未注入context.extractWorldClaim即EXTRACTION_NOT_IMPLEMENTED→HOLD。D03 executor只是Stage Executor薄包装。
4. d03-g2-qualification要求当前独立G2 PASS精确绑定本次evidence_id；d03-resume-input从持久化Run scope及当前G2/MaterialEvidence重建输入，不信任Producer自报digest。
5. 现有测试为合成/隔离测试，覆盖G2资格、D03输出摘要与resume输入等局部合同；不证明真实材料抽取、真实G3签署、完整L3持久化/失效事务或D03→D04 Live E2E。

## 6. 逐项验收条件

1. DLG-004逐项回指B3 §19.19/§19.21/§9 S-03及P3字段，不与KNO-004合并。
2. 输入精确绑定RootTask/ProductionRun、当前G2资格、evidence_id/revision、L2/L1锚点、来源版本、purpose/scope和依赖快照。
3. W01—W10按世界主张组织为联合循环，记录实际方法版本、证据、反证、竞争解释、回退和停止条件；不得把十法变十个Gate。
4. L3候选/修订、对象、claim-evidence、来源谱系、冲突和依赖均可版本化回溯；不覆盖L2或旧L3历史。
5. G3七用途独立审查，资格绑定精确claim revision、证据快照、规则、范围和上游G2；不由Adapter/Producer/Owner代签。
6. 失败触发、最早责任W/上游Stage、受影响依赖闭包、恢复动作、旧版本保留及新G3复核完整。
7. D04只消费当前G3 PASS的匹配claim revision/用途/范围/快照；不将解释写回D03事实。
8. N01—N06真实抽取、目标Schema/PG、G3生产签署、真实历史数据与D03→D04 Live E2E继续HOLD/NOT_VERIFIED，须另行授权验证。

## 7. 准入范围与限制

**准入范围：** A线D03能力级输入资格、W01—W10执行边界、L3输出/Revision/依赖、G3七用途、事件/Receipt、责任、失败恢复、终态及D03→D04交接映射补充；复用P3/B3。

**保持限制：**
- 不重写P3专业方法或L3/G3目标设计；不新增第二套世界主张、证据、事件或Gate模型。
- 不把W方法执行、候选写入或G2 PASS视为G3 PASS；不把D04人文解释写入L3。
- 不执行N01—N06 AI抽取器、Schema/Migration/PG、真实历史资料生产、GIS校准、Runtime/Provider/部署。
- 第三步79项关系确认但生产身份/真实HTTP/Runtime/完整业务回执仍HOLD；未来真实触发按原时间边界重新进入第三步定点验证。
- 本报告不等于A线补充后的独立复核、B线施工许可、工程实现或生产验收。

## 8. 自检

- [x] 按策略总表原始行序确认DLG-004为第六十六批唯一能力；下一项DLG-005。
- [x] 明确P3设计完成与工程/生产未验收的边界。
- [x] 逐项映射D03输入、W方法、L3、G3、事件/Receipt、责任、回退、终态及D04交接。
- [x] 区分七种G3用途；不将方法、候选或G2写成G3 PASS。
- [x] 未修改代码、数据库、权限、Runtime、Provider或部署。
