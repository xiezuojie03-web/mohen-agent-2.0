# MAB第五步第一阶段步骤1.4｜策略总表元数据列语义修复记录

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 修复前main HEAD：`03f5a25cbad8a5c2fc33df4c74a2c01fc9e291a7`
- 对象：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`
- 本记录不构成新的308项能力批次，不改变步骤1.4完成数、能力分类或准入结论。

## 一、发现的问题

在完成第二百零八批后，按策略总表CSV真实表头逐列复核发现，前序批次写入时将部分代码路径/工程证据说明写入了`evidence_gap_type`列，并将部分章节/描述写入了`current_B3_stable_clause_id`列。列数、CSV引号和记录行没有错位；四个步骤1.4字段（`step1_4_admission_status`、`step1_4_admitted_scope`、`step1_4_hold_or_limit`、`step1_4_report_locator`）也没有发生列偏移，但元数据列内容语义不符合表头。

## 二、修复范围

逐项修复AST-003、AST-004、AST-005、AST-006、AST-007、AST-008、AST-010、AST-012、AST-009、AST-011共10行：

1. `code_path_locator_status`（列30）保留原值，不改动；
2. `evidence_gap_type`（列31）按各行最近一批施工前的原始策略总表版本恢复原值；C线AST-004/AST-012恢复为空值；
3. `current_B3_stable_clause_id`（列32）恢复原始占位/空值，不把一般Studio章节、S-03/S-04 Mapping或视觉参数条款误写成能力级稳定条款ID；
4. `current_B3_V1_42_location`（列33）改为当前B3 V1.42可回查章节及对应KALC/专业合同定位；
5. `current_B3_current_version`（列34）统一保持V1.42。

本次不擅自把B3-CL-UX-001、B3-CL-STUDIO-001或S-03/S-04 Mapping认定为上述各能力的专属稳定条款ID。B3稳定索引0.4说明稳定条款ID、Mapping/KNO业务ID和章节定位是不同层次，不能混用。

## 三、步骤1.4字段保护核验

- 修复前逐行读取并校验上述10项的四个步骤1.4字段均非空；
- 修复操作只写CSV列31—34，不触碰列35—38；
- 原始批次报告、策略准入结论、FE/BE/DATA/E2E状态、生产限制、86/G229/A_G/E00状态均不改变；
- 本记录提交后将逐行回读10项，验证列30—34语义、列35—38完整性及CSV字段总数39。

## 四、修复来源

每行的列31/32原始值均从对应批次提交前的main HEAD读取恢复：
- AST-003：`d5da9d9cd52db85a19f51178f69be1313756a78f`
- AST-004：`c7f6b3f09319ff01afb33b573277afe3a1c1f6c6`
- AST-005：`ff11463ffa76f925c2dd5a3f251186f4914e62df`
- AST-006/007/008：`3c242979eff5f6aa0a175dbdf5ecb36b31ebf286`
- AST-010：`b61712967d6a672694be8b6525a296d6d26bd5e3`
- AST-012：`7bdcf6bb9627a34cd6c36242d3fb19c5a7ee448f`
- AST-009：`cf4f8a2670f02699e1e3d95df8f6354a69d97d4a`
- AST-011：`b7b1475598fd73c1be53369e59c5bc8f703c2cd6`

## 五、相关批次报告文本补正

- AST-003报告将B3-CL-STUDIO-001明确限定为Studio总体体验边界，不作为AST-003能力专属稳定条款ID。
- AST-009/AST-011报告撤销错误的B3-CL-UX-001能力映射表述，改以B3 V1.42 §3.3 S-04和KALC §10/§16作为当前能力级章节/专业合同定位；B3-CL-UX-001仅指全局视觉参数，不适用于导演方案/作品修订能力专属Mapping。
- 上述文本补正不改变策略表列35—38四个步骤1.4字段、准入结论或完成计数。

## 六、状态

- 正式步骤1.4累计仍为284/308；
- 当前下一项仍为AST-015（策略总表原始行286）；
- 四字段空白仍为24项，部分写入行0；
- 不改变任何能力的A/B/C分类、工程准入范围、86项状态、G229 HOLD或E2E状态；
- 不执行代码、Schema、数据库、Runtime、Production或部署操作。
