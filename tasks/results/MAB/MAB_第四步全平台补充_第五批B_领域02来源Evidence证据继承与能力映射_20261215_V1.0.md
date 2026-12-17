# MAB第四步全平台补充第五批B｜领域02来源/Evidence证据继承与能力映射审查

- 版本：V1.0；日期：2026-12-15（UTC+8）
- 仓库/分支：xiezuojie03-web/mohen-agent-2.0 / main
- 审查状态：`DOMAIN_02_EVIDENCE_INHERITANCE_COMPLETE_WITH_ID_BASELINE_HOLD`
- 本报告继承第三步领域02已完成的只读核查；不触发读取任务、不写入Evidence、不修复关联。

## 1. 权威证据来源

- MAB PLAN V3.28，Blob `4c9139ff780fe10e0b035b5fc226c280727de99b`。
- 生产差异台账 V0.26，Blob `491ffa5c939522717ebbbe02367b89428daa973b`，§28。
- 308项矩阵 V5.04，Blob `af0ac32e5f0c4933ac72cd8998d7d656a8775c10`。
- 能力清单 V1.1，Blob `e804c27136bc7e4c394e6b2800116c0a9ee06fcf`。
- B3 V1.39，Blob `9765a49514d01fb382b7129dd12a47f2a2044e4b`。

## 2. 第三步领域02证据继承

数据项目为候选Supabase项目 `mohen-cloud / fwrhxddcpkibsnmddcfl`。Vercel生产应用到该数据库的连接映射未证实；台账§28明确本节数据库行证据为D/HOLD，不升级为P。

### 2.1 来源与版本

| 对象 | 数量 | 关系核查 |
|---|---:|---|
| source.sources | 57 | 57条均有来源定位字段；46条provenance_status仍为candidate |
| source.source_versions | 134 | SourceVersion无法关联Sources为0 |
| source.raw_items | 194 | RawItem无法关联SourceVersion为0 |

父子记录无孤立引用只证明登记关系，不证明来源URI可访问、原件字节存在、内容一致或权利许可有效。

### 2.2 ReadRun与ReadUnit

| 核查项 | 数量 | 结论 |
|---|---:|---|
| ReadRuns | 28 | 27 done、1 completed |
| 有production_run_id | 27 | 均能找到对应production_run |
| 无production_run_id | 1 | 同时缺raw_item、G0、engine、version |
| 无upstream_g0_decision_id | 28 | 全部缺少G0决策关联；是否对各方法强制须按合同核实 |
| 无raw_item_id | 17 | 不将所有空值一律推断为执行失败 |
| Source ReadUnits | 263 | 均关联ReadRun |
| Evidence ReadingUnits | 53 | SourceVersion/RawItem目标未见孤立引用；与对应RawItem版本未发现不一致 |

唯一completed但无生产运行关联的ReadRun：`b0a11000-0000-4000-8000-000000000006`；其RawItem、G0、production_run、engine、version均为空。不得仅凭completed状态认定来源链通过。

### 2.3 MaterialEvidence追溯

| 核查项 | 数量 |
|---|---:|
| MaterialEvidence总数 | 178 |
| 同时具备source_version_id、raw_item_id、reading_unit_id | 11 |
| 其中source_id与SourceVersion一致 | 10 |
| 其中source_id与SourceVersion冲突 | 1 |
| 其余缺少三项结构化关系 | 167 |
| 非空SourceVersion/RawItem/ReadingUnit孤立目标 | 0 |

唯一Source ID冲突记录：
- evidence_id：`0eede244-8066-409a-9c06-02867c8e4ce8`
- evidence.source_id：`09b78c7e-e1a3-4c01-90b4-cfa39ffff7b9`
- SourceVersion.source_id：`b0a11000-0000-4000-8000-000000000004`
- source_version_id：`b0a11000-0000-4000-8000-000000000005`
- raw_item_id：`b0a11000-0000-4000-8000-000000000015`
- reading_unit_id：`2eaa9549-6faa-4a97-a0a9-da6683963a06`

locator、literal_reading、normalized_text或research_proposition非空，不能替代三项结构化关联。

## 3. 正反向能力定位

- KNO-001/002/003：分别承担L0来源/原件、L1读取、L2材料理解/Evidence主责；当前B3 §19.1/§19.5/§19.7。
- DLG-001/002/003：分别对应D00/D01/D02阶段能力；当前B3通过对应KNO章节和§19.21提供阶段联系，但独立DLG字段、Receipt和回退索引仍部分覆盖。
- KNO-011：来源可回溯，B3 §19.15/§19.18；设计依据完整，生产谱系仍HOLD。
- KNO-012/013：证据/反证及认识状态，B3 §19.16/§19.17/§19.18；不得将supports记录等同于无反证或G2/G3资格。
- KNO-014—019：实体、事件、关系、时间、空间和视觉材料主张依赖精确来源/Evidence版本；其设计章节已在B3 §19.6、§19.9—§19.14形成。
- KNO-020/021/022/023/024/026及DLG-004—009：作为修订、依赖、撤权、发布和下游消费的依赖/交叉影响，不与上游KNO/DLG重复计数。
- GAT-001—003、AST-002/004/012及相关EXP/ADM/STD/PER/WAT/MOH/XWK能力按能力定义列为资格、资产、工作流或体验依赖；无精确能力级Mapping时保留证据不足，不猜配。

## 4. 当前分类与生产边界

KNO-001—003当前B3设计依据完整；DLG-001—003为设计依据部分覆盖。KNO-011—019相关设计补充章节已写入B3 V1.39；KNO-020为工程实现缺陷但设计依据完整；KNO-021部分覆盖。候选数据库记录不改变这些设计分类，也不构成生产运行PASS。

## 5. 第五步影响

本批未发现超出既有20项KNO设计补充范围的新设计依据缺项。来源/Evidence缺关联、1条Source ID冲突、ReadRun上下文不完整及Storage字节不明，属于既有设计成果的工程/生产验收证据输入，不自动扩大第五步。KNO-001/002/003既有B3章节须在正式独立Reviewer复核中继续核验；本批不改B3或第五步清单。

## 6. 本报告结论

领域02证据继承与可识别能力映射完成；数据库证据全部保留D/HOLD边界。由于能力清单、矩阵和表3仅能读取到254个唯一能力ID，另有54项STD声明数量缺失，尚不能证明所有308项能力的正向扫描完整。
