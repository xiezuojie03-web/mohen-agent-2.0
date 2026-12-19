> **状态：历史基线，当前关系状态已由40项Mapping V0.2定点收敛报告取代。** 本报告中的69项/63验证/4部分/2无边、历史60项55/5及8个未建立直接边均为本次定点收敛前的统计；当前请以同目录MAB_40项MappingV1.39至B3V1.42增量与308能力关系独立复核报告_20261219_V0.2.md及矩阵V0.8为准。

# MAB第五步｜当前B3 Mapping与第四步历史Mapping关系独立复核报告

版本：V0.3  
日期：2026-12-19（UTC+8）  
仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`  
B3 V1.42 Blob SHA：`7a82f6410396a44193484311eafc095c3b4c95ee`  
当前308项衔接矩阵：`tasks/results/MAB/MAB_第五步第一阶段独立验收_308项能力第二阶段施工衔接矩阵_20261219_V0.7.csv`，Blob SHA `2362d553e057c1ce0e4df10ea2ce1512710828eb`  
唯一策略表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，Blob SHA `667919444f71a622766de50f74715f88b40b5e72`

## 1. 复核口径

分别比较能力ID层、Mapping ID层和独立关系证据。策略表/矩阵中出现Mapping ID不自动证明能力ID—Mapping ID边；历史边在当前B3未显式引用，也不自动等于废弃。

本版在V0.2基础上，继续回查B3 V1.42 §3.3 S-03（13类Studio资产）、§11.5.2 AssetTypeShelf，以及当前`studio-asset-repository.mjs`的13类asset kind枚举。将AST-001/002/013/014的S-03映射补入唯一策略表的B3定位，并在矩阵中完成能力级边复核；AST-003/004/005/006/007/008/010/012的S-03边也由能力名称与代码kind精确对应确认。该补充不改变七类分类、A/B/C或步骤1.4准入状态。

## 2. 能力ID层统计

| 集合 | 数量 |
|---|---:|
| 当前与历史均有Mapping | 39 |
| 仅当前B3有Mapping引用 | 30 |
| 仅第四步历史有Mapping关系 | 21 |
| 当前引用能力总数 | 69 |
| 历史关系能力总数 | 60 |

### 2.1 当前/历史共有能力

| 能力ID | 当前/历史Mapping | 独立关系状态 |
|---|---|---|
| DLG-001 | S-03 / S-03 | VERIFIED_EDGE_PRESENT |
| DLG-002 | S-03 / S-03 | VERIFIED_EDGE_PRESENT |
| DLG-003 | S-03 / S-03 | VERIFIED_EDGE_PRESENT |
| DLG-007 | S-03 / S-03 | VERIFIED_EDGE_PRESENT |
| DLG-008 | S-03; M5-01; M5-03 / S-03 | VERIFIED_EDGE_PLUS_UNVERIFIED_OR_NEW_MAPPING_REFS |
| DLG-009 | M5-01 / M5-01 | VERIFIED_EDGE_PRESENT |
| DLG-004 | S-03 / S-03 | VERIFIED_EDGE_PRESENT |
| DLG-005 | S-03 / S-03 | VERIFIED_EDGE_PRESENT |
| DLG-006 | C-04; M5-01 / S-03;C-04;M5-01 | VERIFIED_EDGE_PRESENT |
| KNO-020 | M5-01; S-03 / S-03;S-04 | VERIFIED_EDGE_PRESENT |
| KNO-001 | S-03 / S-03 | VERIFIED_EDGE_PRESENT |
| KNO-002 | S-03 / S-03 | VERIFIED_EDGE_PRESENT |
| KNO-003 | S-03 / S-03 | VERIFIED_EDGE_PRESENT |
| KNO-006 | M5-01 / S-03;M5-01 | VERIFIED_EDGE_PRESENT |
| KNO-007 | M5-01 / S-03;M5-01 | VERIFIED_EDGE_PRESENT |
| KNO-011 | S-03 / S-03 | VERIFIED_EDGE_PRESENT |
| KNO-021 | M5-01; S-03 / S-03;S-04;M5-01 | VERIFIED_EDGE_PRESENT |
| KNO-022 | M5-01; S-03 / S-03;M5-01 | VERIFIED_EDGE_PRESENT |
| KNO-025 | M5-01 / S-03;M5-01 | VERIFIED_EDGE_PRESENT |
| KNO-023 | S-03 / S-03 | VERIFIED_EDGE_PRESENT |
| WAT-001 | W-01; C-04; M5-01 / W-01;C-04;M5-01 | VERIFIED_EDGE_PRESENT |
| WAT-004 | W-01; C-04; M5-01 / W-01;C-04;M5-01 | VERIFIED_EDGE_PRESENT |
| WAT-017 | W-02 / W-02 | VERIFIED_EDGE_PRESENT |
| WAT-005 | W-01; C-04; M5-01 / W-01;C-04;M5-01 | VERIFIED_EDGE_PRESENT |
| WAT-011 | W-01; C-04 / W-01 | VERIFIED_EDGE_PRESENT |
| STD-C01 | S-03; S-04 / AUTH-02;S-03;S-04 | VERIFIED_EDGE_PRESENT |
| STD-C11 | S-04 / AUTH-02;S-03;S-04 | VERIFIED_EDGE_PRESENT |
| STD-D04 | S-03; S-04 / AUTH-02;S-03;S-04 | VERIFIED_EDGE_PRESENT |
| STD-D06 | A-03; C-04; M5-01 / S-04;C-04;M5-01 | VERIFIED_EDGE_PRESENT |
| STD-D07 | C-04; M5-01 / S-03;S-04;C-04;M5-01 | VERIFIED_EDGE_PRESENT |
| STD-C06 | S-04 / AUTH-02;S-03;S-04 | VERIFIED_EDGE_PRESENT |
| ADM-004 | A-01; A-04; C-04 / A-03;C-04 | VERIFIED_EDGE_PLUS_UNVERIFIED_OR_NEW_MAPPING_REFS |
| ADM-006 | A-03; C-04 / A-03;C-04 | VERIFIED_EDGE_PRESENT |
| ADM-008 | A-03; C-04 / A-03;C-04 | VERIFIED_EDGE_PRESENT |
| ADM-012 | A-02; C-04 / A-04 | VERIFIED_EDGE_PLUS_UNVERIFIED_OR_NEW_MAPPING_REFS |
| ADM-031 | A-03; C-04 / A-03;C-04 | VERIFIED_EDGE_PRESENT |
| XWK-015 | W-03; C-04 / W-03 | VERIFIED_EDGE_PRESENT |
| XWK-017 | W-01; C-04 / W-01;C-04;M5-01 | VERIFIED_EDGE_PRESENT |
| XWK-020 | C-04; S-03 / M5-01 | VERIFIED_EDGE_PRESENT |

39项中36项`VERIFIED_EDGE_PRESENT`；3项`VERIFIED_EDGE_PLUS_UNVERIFIED_OR_NEW_MAPPING_REFS`（DLG-008、ADM-004、ADM-012）。

### 2.2 仅当前B3有Mapping引用

| 能力ID | 当前B3 Mapping | 独立关系状态 | 复核依据 |
|---|---|---|---|
| GL-001 | G-01; G-03 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.1 G-01 root shell + §3.1 G-03 global navigation; capability is global brand/product entry. |
| GL-003 | G-03; G-04; G-05; C-06 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.1 G-03/G-04/G-05 and §3.7 C-06; current workface context and unique Host/Envelope. |
| GL-004 | G-03 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.1 G-03 explicitly covers desktop/mobile global navigation. |
| EXP-017 | X-02 | UNVERIFIED_MAPPING_REFERENCE_ONLY | 无能力级可验证边；继续保持未验证 |
| EXP-030 | X-01 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.2 X-01 explicitly defines relation/evidence/uncertainty and UNKNOWN/DEFER boundaries. |
| EXP-032 | X-02 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.2 X-02 explicitly includes Trail/Branch/Transition/Checkpoint and recovery semantics. |
| EXP-031 | X-01; X-02; H-01 | VERIFIED_EDGE_PLUS_UNVERIFIED_OR_NEW_MAPPING_REFS | B3 V1.42 §3.2 X-01/X-02 cover evidence/qualification invalidation and safe degradation; H-01 additional reference not independently confirmed for this capability. |
| AST-002 | S-03 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.3 S-03（13类Studio资产）+ §11.5.2 AssetTypeShelf；studio-asset-repository.mjs L5-L6枚举source_anchor；能力名称“来源锚点资产”与kind精确对应。此边确认不改变第7类证据不足状态。 |
| AST-003 | S-03 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.3 S-03（13类Studio资产）+ §11.5.2 AssetTypeShelf；studio-asset-repository.mjs L5-L6枚举reading_note；与能力名称精确对应。 |
| AST-004 | S-03 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.3 S-03（13类Studio资产）+ §11.5.2 AssetTypeShelf；studio-asset-repository.mjs L5-L6枚举evidence_note；与能力名称精确对应。此边确认不改变第7类证据不足状态。 |
| AST-005 | S-03 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.3 S-03（13类Studio资产）+ §11.5.2 AssetTypeShelf；studio-asset-repository.mjs L5-L6枚举spacetime_candidate；与能力名称精确对应。 |
| AST-006 | S-03 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.3 S-03（13类Studio资产）+ §11.5.2 AssetTypeShelf；studio-asset-repository.mjs L5-L6枚举relation_hypothesis；与能力名称精确对应。 |
| AST-007 | S-03 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.3 S-03（13类Studio资产）+ §11.5.2 AssetTypeShelf；studio-asset-repository.mjs L5-L6枚举humanistic_insight；与能力名称精确对应。 |
| AST-008 | S-03 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.3 S-03（13类Studio资产）+ §11.5.2 AssetTypeShelf；studio-asset-repository.mjs L5-L6枚举research_collection；与能力名称精确对应。 |
| AST-010 | S-03 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.3 S-03（13类Studio资产）+ §11.5.2 AssetTypeShelf；studio-asset-repository.mjs L5-L6枚举media_selection；与能力名称精确对应。此边确认不改变当前API HOLD。 |
| AST-012 | S-03 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.3 S-03（13类Studio资产）+ §11.5.2 AssetTypeShelf；studio-asset-repository.mjs L5-L6枚举citation_snapshot；与能力名称精确对应。此边确认不改变第7类证据不足状态。 |
| AST-009 | S-04 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.3 S-04 explicitly covers DirectorPlan, research Snapshot, source refs and CAS. |
| AST-011 | S-04 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.3 S-04 explicitly covers WorkRevision, CAS, immutable revision and recovery. |
| AST-015 | S-03; S-04 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.3 S-03/S-04 define the single research production chain and separate DirectorPlan/WorkRevision source-of-truth boundaries. |
| AST-001 | S-03 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.3 S-03（13类Studio资产）+ §11.5.2 AssetTypeShelf；studio-asset-repository.mjs L5-L6枚举research_brief；能力名称“研究委托资产”与kind精确对应。 |
| AST-013 | S-03 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.3 S-03（13类Studio资产）+ §11.5.2 AssetTypeShelf；studio-asset-repository.mjs L5-L6枚举consented_feedback；与能力名称精确对应。 |
| AST-014 | S-03 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.3 S-03及§11.5.2定义Studio AssetRevision/UseEvent生命周期；studio-asset-repository.mjs L89-L140/L297-L331/L351-L398读写asset_heads、asset_revisions、use_events；对应资产版本与复用能力。 |
| XWK-001 | C-01 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.7 C-01 is the explicit HOME→EXP handoff. |
| XWK-002 | C-02 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.7 C-02 is the explicit HOME→WATCH handoff. |
| XWK-005 | C-03; G-05; W-01 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.7 C-03 is the explicit EXP↔WATCH handoff; §3.6 W-01 and G-05 are its source/receipt dependencies. |
| XWK-006 | C-04 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.7 C-04 explicitly defines Studio→Admin→WATCH; it covers the Studio-to-WATCH source-to-consumer chain. |
| XWK-007 | C-05 | UNVERIFIED_MAPPING_REFERENCE_ONLY | 无能力级可验证边；继续保持未验证 |
| XWK-010 | P-03; C-05 | VERIFIED_EDGE_PLUS_UNVERIFIED_OR_NEW_MAPPING_REFS | B3 V1.42 §3.5 P-03 directly covers Personal Resume/Journey and source-module Checkpoint return; additional C-05 reference is cross-face scope and not independently confirmed for Personal→source workface. |
| XWK-008 | C-03; C-02; C-05 | VERIFIED_EDGE_PLUS_UNVERIFIED_OR_NEW_MAPPING_REFS | B3 V1.42 §3.7 C-03 directly covers WATCH↔EXP; additional C-02/C-05 references are not independently established for WATCH→EXP. |
| XWK-009 | C-05; W-05 | VERIFIED_EDGE_PLUS_UNVERIFIED_OR_NEW_MAPPING_REFS | B3 V1.42 §3.7 C-05 directly covers WATCH↔Personal; additional W-05 reference requires separate scope confirmation. |

当前新增30项：24项`VERIFIED_EDGE_PRESENT`，4项`VERIFIED_EDGE_PLUS_UNVERIFIED_OR_NEW_MAPPING_REFS`，2项仍无可验证能力级边（EXP-017、XWK-007）。

### 2.3 仅第四步历史有Mapping关系

| 能力ID | 历史Mapping | 独立关系状态 |
|---|---|---|
| GL-005 | G-07 | VERIFIED_EDGE_PRESENT |
| GL-014 | AUTH-01;S-02 | VERIFIED_EDGE_PRESENT |
| HOM-001 | G-02 | VERIFIED_EDGE_PRESENT |
| HOM-002 | G-02 | VERIFIED_EDGE_PRESENT |
| KNO-004 | S-03 | VERIFIED_EDGE_PRESENT |
| KNO-005 | S-03 | VERIFIED_EDGE_PRESENT |
| WAT-021 | W-01;M5-01 | VERIFIED_EDGE_PRESENT |
| WAT-006 | W-02 | VERIFIED_EDGE_PRESENT |
| WAT-010 | W-02;W-03 | VERIFIED_EDGE_PRESENT |
| STD-C07 | S-04 | VERIFIED_EDGE_PRESENT |
| STD-D01 | S-03;S-04;C-04;M5-01 | VERIFIED_EDGE_PRESENT |
| STD-007 | S-04;S-01 | VERIFIED_EDGE_PLUS_UNVERIFIED_OR_NEW_MAPPING_REFS |
| STD-009 | S-04;C-04;S-01 | VERIFIED_EDGE_PLUS_UNVERIFIED_OR_NEW_MAPPING_REFS |
| ADM-005 | A-03;C-04 | VERIFIED_EDGE_PRESENT |
| ADM-009 | A-04 | VERIFIED_EDGE_PRESENT |
| ADM-011 | A-04 | VERIFIED_EDGE_PRESENT |
| ADM-018 | AUTH-01;A-04;S-02 | VERIFIED_EDGE_PRESENT |
| ADM-021 | AUTH-01;A-04;S-02 | VERIFIED_EDGE_PRESENT |
| ADM-030 | AUTH-01;A-03;A-04 | VERIFIED_EDGE_PRESENT |
| XWK-014 | AUTH-01;AUTH-02;S-02 | VERIFIED_EDGE_PRESENT |
| XWK-016 | AUTH-01;AUTH-02;S-02 | VERIFIED_EDGE_PRESENT |

21项中19项`VERIFIED_EDGE_PRESENT`；2项（STD-007、STD-009）含额外未验证引用。历史独有边不得未经专业/Owner处置删除。

## 3. 当前/历史Mapping关系状态

| 范围 | 完全已验证 | 已验证边+未验证额外引用 | 无已验证边 | 至少有一条已验证边 |
|---|---:|---:|---:|---:|
| 当前69项 | 60 | 7 | 2 | 67/69 |
| 历史60项 | 55 | 5 | 0 | 60/60 |

当前69项的构成为：共有39项（36完全已验证、3部分已验证）+当前独有30项（24完全已验证、4部分已验证、2无已验证边）。历史60项的构成为：共有39项+历史独有21项。

## 4. Mapping ID集合层

B3 V1.42 §6.1定义40个Mapping ID：

`A-01、A-02、A-03、A-04、AUTH-01、AUTH-02、C-01、C-02、C-03、C-04、C-05、C-06、G-01、G-02、G-03、G-04、G-05、G-06、G-07、H-01、H-02、M5-01、M5-02、M5-03、P-01、P-02、P-03、S-01、S-02、S-03、S-04、W-01、W-02、W-03、W-04、W-05、X-01、X-02、X-03、X-04`

- 当前策略表/矩阵引用26个：`A-01、A-02、A-03、A-04、C-01、C-02、C-03、C-04、C-05、C-06、G-01、G-03、G-04、G-05、H-01、M5-01、M5-03、P-03、S-03、S-04、W-01、W-02、W-03、W-05、X-01、X-02`
- 第四步历史引用15个：`A-03、A-04、AUTH-01、AUTH-02、C-04、G-02、G-07、M5-01、S-01、S-02、S-03、S-04、W-01、W-02、W-03`
- 两者交集9个：`A-03、A-04、C-04、M5-01、S-03、S-04、W-01、W-02、W-03`
- 当前新增17个：`A-01、A-02、C-01、C-02、C-03、C-05、C-06、G-01、G-03、G-04、G-05、H-01、M5-03、P-03、W-05、X-01、X-02`
- 历史独有6个：`AUTH-01、AUTH-02、G-02、G-07、S-01、S-02`
- B3定义但当前/历史均未引用8个：`G-06、H-02、M5-02、P-01、P-02、W-04、X-03、X-04`

## 5. AST S-03映射补充依据

`packages/data-access/src/studio-asset-repository.mjs` Blob SHA `ba22cff59f0da30ebebe5cf904586230bcbdc65b` L5-L6定义13个asset kind：research_brief、source_anchor、reading_note、evidence_note、spacetime_candidate、relation_hypothesis、humanistic_insight、research_collection、director_plan、media_selection、work_revision、citation_snapshot、consented_feedback。

B3 V1.42 §3.3 S-03定义13类Studio资产；§11.5.2 AssetTypeShelf规定13类资产对象及AssetRevision/UseEvent边界。当前代码kind与AST能力名称逐项对应：
- AST-001 research_brief；AST-002 source_anchor；
- AST-003 reading_note；AST-004 evidence_note；
- AST-005 spacetime_candidate；AST-006 relation_hypothesis；
- AST-007 humanistic_insight；AST-008 research_collection；
- AST-010 media_selection；AST-012 citation_snapshot；
- AST-013 consented_feedback；AST-014资产版本/复用生命周期。
AST-009 DirectorPlan、AST-011 WorkRevision由S-04直接覆盖；AST-015研究资产与WorkRevision分离由S-03/S-04共同覆盖。

此Mapping边确认不自动证明工程实现完成：例如AST-004/012仍保持第7类，AST-010的media-selection API仍HOLD，AST-002仍保持第7类证据不足。Mapping状态、设计分类、工程状态和生产证据状态必须分开。

## 6. 仍未验证的当前引用

- EXP-017：X-02并未直接证明“Explore双组件独立布局”；B3 §11.4.8有双组件设计说明，但当前Mapping边需要补充正确Mapping或由专业Owner确认。
- XWK-007：当前C-05定义为WATCH↔Personal，不能直接证明Studio→Personal；需要A线设计边界补充或纠正Mapping。
- 部分已验证的EXP-031、XWK-008、XWK-009、XWK-010仍有额外Mapping引用需要确认；详见矩阵V0.7的`Mapping_relation_independent_basis`。

## 7. 对第二阶段准入的影响

1. 当前Mapping引用已从65项补充为69项；60项完全已验证、7项部分已验证且带未验证额外引用、2项仍无已验证边。
2. 历史60项中55项完全已验证、5项含未验证额外引用；21项历史独有中19项保留已验证历史边。
3. B3定义40个Mapping ID中8个当前/历史均未引用，需按适用性审查，不自动补边。
4. 本次AST S-03补充不改变308项分类统计、A/B/C主线、步骤1.4准入状态或任何生产HOLD。
5. Mapping关系仍未整体闭合，第二阶段整体继续NOT_READY。

**结论：** 当前Mapping边已进一步收敛至2项完全无已验证边（EXP-017、XWK-007），另有7项部分已验证但带额外未验证引用；其余60项完全已验证。未验证边和历史边处置完成前，不得将Mapping关系整体标记PASS。
