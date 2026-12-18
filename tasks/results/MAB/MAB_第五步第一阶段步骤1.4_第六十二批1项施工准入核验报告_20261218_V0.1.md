# MAB第五步第一阶段步骤1.4｜第六十二批 DLG-003 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0
- 分支：main
- 起始HEAD：14eb62459c77cb8f63f8ad44b6ff9699229a6e3b
- 执行依据：PLAN V4.25 §4.2；TASK_EXECUTION_PROTOCOL V0.5
- 能力：DLG-003｜D02材料理解
- 批次类型：单项独立核验（A线设计依据补充）
- 步骤1.4计数：68/308 → 69/308
- 策略总表原始行序下一项：DLG-007｜阶段责任与交接

## 1. 核验结论

**PARTIAL_ADMIT_A_D02_STAGE_SPECIFIC_CONTRACT_MAPPING_ONLY**

DLG-003保留第四步既定第4类“设计依据部分覆盖”。准入A线定点补充DLG-003自身的D02输入/输出、责任、事件/Receipt、材料观察与证据锚点、认识边界、G2资格、失败回退/恢复、终态及D02→D03交接映射。

本次不重写P2，不重建KNO-003，也不新增第二套Evidence/ReadingUnit模型。B3 §19.7与P2现行专业合同已经覆盖L1/L2分层、H01—H25专业阅读、材料观察、话语声音/陈述性质/时间层次、来源锚点、证据版本、G2独立资格和D02→D03交接；缺口是这些合同尚未逐项映射为DLG-003这一独立阶段能力的输入输出、责任、Receipt、恢复及验收闭环。

**不准入：** B线代码/API/Schema/Migration/RLS/GRANT/Storage变更；生产历史数据修复或回填；真实材料读取、Runtime、Provider、费用、部署及生产Gate启用。当前生产G2、178条MaterialEvidence结构关联缺口及真实D02→D03 E2E继续HOLD/NOT_VERIFIED。

## 2. 本项来源与前序分类

- 唯一策略总表：tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv，Blob ce0622d2068b54af93b5866f113659a9afa46f7e；DLG-003原始行序及四个步骤1.4字段此前为空。
- 第四步第五批C分类：tasks/results/MAB/MAB_第四步全平台补充_第五批C_联合能力映射与B3七类分类_20261215_V1.0.md，Blob d8c323319925dca6554a87a22e3d4657b68a6186，#L115；维持第4类设计依据部分覆盖。
- DLG/KNO跨阶段关系：tasks/results/MAB/MAB_第四步全平台补充_第三批B_领域09_DLG与KNO跨阶段关联审查_20261214_V1.0.md，Blob 4fa46acb2bf511ec95ec38b119eeb4f0c1d4e94d。DLG-003是D02阶段能力；KNO-001—003为其上游/关联知识能力，不能合并ID或相互替代。
- 第五步第一批6项来源核查报告：tasks/results/MAB/MAB_第五步第一阶段第一批6项B3来源核查与施工准入核验报告_20261216_V0.1.md，Blob f90131cb2022d767432ffe97bb1fe4983f83be1d，§2已确认P2与B3来源；本批继承，不重复做来源审查。

## 3. 当前有效设计依据

- 唯一B3 V1.42：tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md，Blob 7a82f6410396a44193484311eafc095c3b4c95ee；重点§9 S-03、§19.7 KNO-003、§19.21。
- P2 D02统一文献理解与证据化观察机制：specs/data-production/standards/d02/主规_P2_D02统一文献理解与证据化观察机制.md，Blob a4c8f8a175e69e7d43fb5bcb555210e251c1cbb9。
- P2 H01—H25专业分类与阅读方法：specs/data-production/standards/d02/规范_P2_H01-H25历史材料专业分类与阅读方法.md，Blob eabe59e10a683eb5a11938e08044be24a2810283。
- P2复合、嵌套文献与转引依赖阅读：specs/data-production/standards/d02/规范_P2_复合嵌套文献与转引依赖阅读.md，Blob 592b256efd10712c6b7628ed9ec99f5ac594039c。
- P2新L2证据化观察与L1关联持久化：specs/data-production/standards/d02/契约_P2_新L2证据化观察与L1关联持久化.md，Blob b749f5dd6cd908ee0d2fb6fd024d965aa0201e94。
- P2新G2独立资格与D02→D03交接：specs/data-production/standards/d02/契约_P2_新G2独立资格与D02-D03交接.md，Blob 433ad47cc51c26deb1d9a7a95f303a5f8844592f。
- G0—G5机器Gate合同：specs/data-production/gates/G0-G5_MACHINE_GATE_CONTRACT_V3.0.md，Blob 46b3d5a5eb0dc162b1c4c1ca88cb8fb53004c192。

## 4. 现有实现与真实缺口

### 4.1 FE/BE/DATA/E2E分层判断

| 层 | 当前证据 | 本次判断 |
|---|---|---|
| FE | Studio可展示研究材料、research leads、材料类别、研究判断/缺口及来源/证据抽屉；材料读取遇HOLD会显示不可用而非伪造材料。逐条陈述、上下文、支持/反驳范围、观察修订及待确认状态的完整D02工作台尚不完整。 | 部分实现；不得把研究材料列表或来源抽屉等同完整D02专业观察工作台。 |
| BE | private-evidence-stage已有observeMaterial、L1 ReadUnit精确读取上下文、G1当前审计核验、SourceVersion/RawItem/原件SHA绑定、材料观察候选持久化及G2候选提交路径。 | 局部链路存在；当前读取输入限定C01 text/plain，生成依赖generateMaterialObservation注入；不可证明H01—H25全方法已接通。 |
| DATA | material_evidence、reading_units、read_unit_evidence_links、material_mentions、reading_unit_dependencies等是P2目标逻辑对象；既有material_evidence与reading_units/evidence_links存在部分结构。B3记录178条MaterialEvidence中仅11条具备三项结构关联、167条缺关联、1条Source ID冲突。 | 结构与目标设计部分存在；不得将目标逻辑对象当作已部署Schema，也不得自动补链或改写历史记录。 |
| E2E | 已有private-material-generation、D02/G2 stage-output及候选持久化测试。 | 测试定义局部候选和Gate摘要合同；本批未运行测试，未取得真实H01—H25材料观察、证据范围绑定、独立G2签署及D02→D03生产回执。 |

直接代码/测试证据（当前main）：

- pipelines/data-production/workers/private-evidence-stage.mjs，Blob e2ef35a2e713ba790a1079bf31fc92432dd7508a。
- pipelines/data-production/workers/private-material-generation.mjs，Blob cd721c44ead5456482a41abc54dcf99f3a275db6；当前生成提示词/校验逻辑聚焦H05地方志观察，不能代表H01—H25全覆盖。
- pipelines/data-production/executors/d02-material-understanding.mjs，Blob 091c40fc768aa34414f3ff48b778da469d357a51，仅包装通用Stage Executor。
- pipelines/data-production/orchestrator/d02-g1-qualification.mjs，Blob a2f48cd4133c859d020f313ef9f0d38b03ca4255，针对D02续跑核验当前独立G1和精确ReadUnit；不等于G2已签发。
- pipelines/data-production/orchestrator/d02-resume-input.mjs，Blob 03d5212e3e1e29a25b27094bafe9982d8ec971a8，按持久化事实重建D02续跑输入，缺失或歧义时失败关闭。
- pipelines/data-production/adapters/c04-observation-contract.mjs，Blob cb429e565e919918a5f143f96564e74aa718b715，是C04视觉观察形状与边界合同，不是完整D02 H类阅读实现。
- tests/data-production/private-material-generation.test.mjs，Blob a9e3cb499108a77cacefe2fac45b77fab79b523e。
- tests/data-production/gate-d02-g2-stage-output.test.mjs，Blob 54e39332ace7d6e75e7300cd1ddedc1e0fd10d3c。

### 4.2 必须保留的语义边界

1. L1 read_unit_id是D01技术读取片段；L2 reading_unit_id是D02作品内部卷/篇/条目/嵌套阅读单元；不得混名、共表或仅凭相同字符串关联。
2. MaterialEvidence是某来源在精确范围内“说了什么/显示了什么”的不可变观察版本，不是D03世界实体、历史事实或因果结论。
3. source_voice、assertion_kind、literal_reading、normalized_text、research_proposition、temporal/spatial_applicability、dependency refs及uncertainty必须分开表达；转引/同源副本不能伪装独立见证。
4. H主类属于文献工作单元的专业阅读路径；允许H-UNRESOLVED及局部HOLD，不按载体类型强制分类。
5. G2只评价材料观察质量；Producer/Agent/Owner不得自签G2。D03只消费当前G2 PASS的精确证据版本、用途与范围。

## 5. DLG-003能力级补充映射（A线设计增量）

以下是对现有P2/B3合同的能力级映射，不是新增物理Schema、证据表或独立状态机。字段名是语义映射；物理列、FK、索引和事务必须沿用既有持久化合同及后续统一Schema授权。

| 映射项 | DLG-003承接的既有对象/字段 | 阶段责任与验收含义 |
|---|---|---|
| 输入与资格 | RootTask/ProductionRun、Source/SourceVersion/RawItem、L1 ReadRun/ReadUnit、当前G0/G1 decision/revision/rule/input fingerprint、method/version、purpose/scope、consumer、dependency snapshot | D02启动与提交观察前均重核上游资格、原件版本、定位、方法、用途/范围与依赖；不从静态PASS缓存或用户自填输入恢复。 |
| 阅读单元与分类 | L2 reading_units、parent/child、unit_path、unit_kind、H01—H25主/次类别候选、taxonomy version、classification basis/status | 以文献工作单元而非文件容器判类；嵌套/复合单元逐项记录；无法判类允许H-UNRESOLVED和局部HOLD。 |
| 材料观察输出 | MaterialEvidence evidence_id/revision、source_voice/voice_basis、assertion_kind、literal_reading、normalized_text、research_proposition、temporal/spatial_applicability、uncertainty | 仅记录材料原貌及其话语/陈述范围；原文与整理文本分栏；不把观察升级为世界实体、历史事实或因果。 |
| L1精确关联 | ReadUnitEvidenceLink、read_run_id、L1 read_unit_id、selected_extent、extent_order、G1 decision、locator schema version | 每条Evidence的每个引用片段都必须精确回指一个或多个L1 ReadUnit及获准范围；跨页/跨帧按有序片段记录；不得整篇OCR复制到L2。 |
| 转引与依赖 | reading_unit_dependencies、quotes/recopies/translation/edited_from/unknown_dependency、certainty、basis | 保存嵌套、转引、翻译、转载、编辑与未知依赖；不把同源副本计作独立历史见证；依赖不明不得填空集合。 |
| 事件与Receipt | RootTask/ProductionRun/stage/capability_id/attempt、input/output digest、Evidence/ReadingUnit/Link refs、G1/G2 decisions、manifest hash、method/taxonomy/rule versions | 追加式记录分类、观察、链接、候选提交、独立G2裁决和D03交接；Receipt只证明阶段执行与证据链可追溯，不是G2 PASS。 |
| 责任 | D02 Stage Owner/Producer、独立G2 Reviewer、上游G0/G1 Reviewer、D03 Consumer | Producer负责观察候选；独立G2 Reviewer签发用途/范围资格；G0/G1 Reviewer职责不由D02替代；D03消费时再次核验。 |
| 失败/恢复 | Source ID冲突、版本/RawItem/ReadUnit缺失、L1/L2混淆、跨页漏段、G1撤权、指纹漂移、超范围引文、声源未知、转引依赖不明、H分类未决、并发修订、审计断链 | 按责任域HOLD/REJECT；恢复前重核G0/G1、来源/原件版本、L1定位、用途/范围、方法/分类/规则版本与依赖；修订追加新Evidence版本，不覆写原件或旧审计。 |
| 终态与D03交接 | MaterialEvidence revision、当前G2 decision、allowed purpose/scope/extent、manifest hash、D03最小交接包 | Observation候选保持UNASSESSED；G2 PASS/HOLD/REJECT/REVOKED独立记录；仅当前G2 PASS绑定精确证据版本和范围后可交接D03。 |

### 5.1 逻辑事件顺序（不新建事件表/API）

D02_REQUEST_ACCEPTED → D02_G0_G1_RECHECKED → D02_READING_UNIT_CLASSIFIED → D02_OBSERVATION_CREATED → D02_L1_EVIDENCE_LINKED → D02_DEPENDENCY_RECORDED → D02_CANDIDATE_SUBMITTED → D02_G2_REVIEW_REQUESTED → D02_G2_DECIDED → D02_D03_HANDOFF_ELIGIBLE

事件名仅作能力级语义映射，必须复用现有M5 Task/Event/ExecutionReceipt和Gate候选/审计，不构成新增事件表或服务。

### 5.2 DLG-003终态边界

- UNASSESSED/CANDIDATE_SUBMITTED：材料观察和证据引用已保存，等待独立G2；不得供D03作为已合格证据消费。
- HOLD：材料身份、声源、定位、范围、依赖或质量不足；保留观察和缺项，允许局部恢复。
- REJECT：伪造原文/来源、伪称已核原书、伪造独立来源或故意越权时封禁本次候选，保留审计。
- REVOKED：上游G0/G1、来源权利、输入版本/指纹或依赖变更使原G2资格失效；旧审计留存但不得继续消费。
- D03_HANDOFF_ELIGIBLE：仅当前独立G2 PASS绑定同一Evidence revision、input fingerprint、purpose/scope、G0/G1快照和依赖时成立；D03消费时再次核验。
- D02材料观察与G2 PASS均不证明历史陈述真实；实体身份、时空、关系和因果由D03负责。

## 6. 逐项验收条件

1. DLG-003逐项回指唯一B3 §19.7及P2字段，不与KNO-003合并或重复定义证据模型。
2. L1/L2身份严格分离；Evidence、ReadingUnit、ReadUnitEvidenceLink及依赖关系精确关联。
3. H01—H25分类、嵌套/转引、话语声音、陈述类型、时间层次、原文/整理文本及不确定性均可追溯；H-UNRESOLVED可合法保留。
4. 输入与提交前核验G0/G1、SourceVersion/RawItem/ReadUnit、方法/分类/规则版本、用途/范围和依赖快照。
5. Evidence修订追加新版本；旧链接和G2资格不自动继承；跨页/跨帧片段有序且不漏段。
6. 事件/Receipt追加式、幂等并绑定RootTask/ProductionRun、候选版本与指纹；Receipt不得替代G2。
7. G2由独立Reviewer按精确证据版本、用途与范围签发；D02→D03包完整且消费时重验。
8. 178条历史MaterialEvidence结构差异不在本批自动修复；真实生产G2、完整H类覆盖及Live E2E继续HOLD/NOT_VERIFIED。

## 7. 准入范围与限制

**准入范围：** A线D02阶段能力字段/流程/Receipt/责任/来源锚点/认识边界/G2/失败恢复/终态及D02→D03映射补充；复用B3 §19.7、P2 H01—H25、L2持久化及G2合同。

**保持限制：**
- 不新增第二套MaterialEvidence/ReadingUnit/ReadUnit链接模型、Runner/Registry、Gate、Receipt服务、API、物理Schema或Migration。
- 不改变G0/G1/G2独立Reviewer和权限边界；不以Owner/Producer/Agent代签专业Gate。
- 不自动修复178条历史MaterialEvidence，不回填167条缺关联，不擅自解决1条Source ID冲突。
- 不执行真实材料读取，不访问生产DB/Storage/Runtime/Provider，不产生费用，不部署。
- 86 PASS只在原范围有效；79项关系确认但生产证据HOLD；生产G2与D02→D03完整E2E继续HOLD/NOT_VERIFIED。
- 本报告不等于A线补充后的独立复核、B线施工许可、能力实现或生产验收。

## 8. 自检

- [x] 按策略总表原始行序确认DLG-003为第六十二批唯一能力；下一项DLG-007。
- [x] 逐项区分DLG-003与KNO-003；继承P2/B3，不重复建设L2证据模型。
- [x] 对FE/BE/DATA/E2E分别标注已有范围和未验证边界。
- [x] 没有把候选观察、Receipt、合成测试或历史隔离记录写成G2/生产PASS。
- [x] 未修改应用代码、数据库、权限、Storage、Runtime、Provider或部署。