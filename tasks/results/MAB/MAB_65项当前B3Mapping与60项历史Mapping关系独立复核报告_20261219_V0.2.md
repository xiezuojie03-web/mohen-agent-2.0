> **状态：历史审计基线。** 本报告的65/60范围及8个无直接关系Mapping ID为后续69项扩展和定点收敛前统计；当前Mapping直接边状态以MAB_40项MappingV1.39至B3V1.42增量与308能力关系独立复核报告_20261219_V0.2.md及矩阵V0.8为准。

> **历史版本说明：** 本报告V0.2基于矩阵V0.6，后续已按B3 §3.3 S-03的13类资产合同与studio-asset-repository.mjs枚举，补充AST-001/002/013/014映射并复核AST其余S-03边。当前关系总数与状态以V0.3及矩阵V0.7为准：当前69项、历史60项；当前60项完全已验证、7项部分已验证、2项无已验证边。详见`tasks/results/MAB/MAB_当前69项B3Mapping与第四步历史60项Mapping关系独立复核报告_20261219_V0.3.md`。

# MAB第五步｜65项当前B3 Mapping与60项历史Mapping关系独立复核报告

版本：V0.2  
日期：2026-12-19（UTC+8）  
仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`  
B3 V1.42 Blob SHA：`7a82f6410396a44193484311eafc095c3b4c95ee`  
当前308项衔接矩阵：`tasks/results/MAB/MAB_第五步第一阶段独立验收_308项能力第二阶段施工衔接矩阵_20261219_V0.6.csv`，Blob SHA `09e2160211b99724f96e7118ea0b34168b4e18ea`  
唯一策略表Blob SHA：`dcc6aa12325091e3e28dfcc3f28fafdaf6a34d31`

## 1. 复核口径

分别比较能力ID层、Mapping ID层和独立关系证据。策略表中出现Mapping ID不自动证明能力ID—Mapping ID边；历史边在当前B3未显式引用，也不自动等于废弃。

本版在V0.1基础上，按B3 V1.42 §3.1、§3.2、§3.3、§3.5、§3.7及§6.1对16项当前新增引用补做直接章节核验，并把可确认的能力关系边回写到衔接矩阵V0.6。没有直接章节支持的引用继续保持未验证。

## 2. 能力ID层统计

| 集合 | 数量 |
|---|---:|
| 当前与历史均有Mapping | 39 |
| 仅当前B3有Mapping引用 | 26 |
| 仅第四步历史有Mapping关系 | 21 |
| 当前引用能力总数 | 65 |
| 历史关系能力总数 | 60 |

### 2.1 39项当前/历史共有能力ID

| 能力ID | 当前/历史Mapping引用 | 独立关系状态 |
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

状态：36项`VERIFIED_EDGE_PRESENT`；3项`VERIFIED_EDGE_PLUS_UNVERIFIED_OR_NEW_MAPPING_REFS`（DLG-008、ADM-004、ADM-012）。共有能力的已验证历史边不能自动覆盖其当前新增Mapping引用。

### 2.2 26项仅当前B3有Mapping引用

| 能力ID | 当前B3 Mapping引用 | 独立关系状态 | 复核依据 |
|---|---|---|---|
| GL-001 | G-01; G-03 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.1 G-01 root shell + §3.1 G-03 global navigation; capability is global brand/product entry. |
| GL-003 | G-03; G-04; G-05; C-06 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.1 G-03/G-04/G-05 and §3.7 C-06; current workface context and unique Host/Envelope. |
| GL-004 | G-03 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.1 G-03 explicitly covers desktop/mobile global navigation. |
| EXP-017 | X-02 | UNVERIFIED_MAPPING_REFERENCE_ONLY | 尚无可验证能力级边；保持未验证 |
| EXP-030 | X-01 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.2 X-01 explicitly defines relation/evidence/uncertainty and UNKNOWN/DEFER boundaries. |
| EXP-032 | X-02 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.2 X-02 explicitly includes Trail/Branch/Transition/Checkpoint and recovery semantics. |
| EXP-031 | X-01; X-02; H-01 | VERIFIED_EDGE_PLUS_UNVERIFIED_OR_NEW_MAPPING_REFS | B3 V1.42 §3.2 X-01/X-02 cover evidence/qualification invalidation and safe degradation; H-01 additional reference not independently confirmed for this capability. |
| AST-003 | S-03 | ESTABLISHED_MAPPING_ID_BUT_NO_VERIFIED_EDGE_FOR_THIS_CAPABILITY | 尚无可验证能力级边；保持未验证 |
| AST-004 | S-03 | ESTABLISHED_MAPPING_ID_BUT_NO_VERIFIED_EDGE_FOR_THIS_CAPABILITY | 尚无可验证能力级边；保持未验证 |
| AST-005 | S-03 | ESTABLISHED_MAPPING_ID_BUT_NO_VERIFIED_EDGE_FOR_THIS_CAPABILITY | 尚无可验证能力级边；保持未验证 |
| AST-006 | S-03 | ESTABLISHED_MAPPING_ID_BUT_NO_VERIFIED_EDGE_FOR_THIS_CAPABILITY | 尚无可验证能力级边；保持未验证 |
| AST-007 | S-03 | ESTABLISHED_MAPPING_ID_BUT_NO_VERIFIED_EDGE_FOR_THIS_CAPABILITY | 尚无可验证能力级边；保持未验证 |
| AST-008 | S-03 | ESTABLISHED_MAPPING_ID_BUT_NO_VERIFIED_EDGE_FOR_THIS_CAPABILITY | 尚无可验证能力级边；保持未验证 |
| AST-010 | S-03 | ESTABLISHED_MAPPING_ID_BUT_NO_VERIFIED_EDGE_FOR_THIS_CAPABILITY | 尚无可验证能力级边；保持未验证 |
| AST-012 | S-03 | ESTABLISHED_MAPPING_ID_BUT_NO_VERIFIED_EDGE_FOR_THIS_CAPABILITY | 尚无可验证能力级边；保持未验证 |
| AST-009 | S-04 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.3 S-04 explicitly covers DirectorPlan, research Snapshot, source refs and CAS. |
| AST-011 | S-04 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.3 S-04 explicitly covers WorkRevision, CAS, immutable revision and recovery. |
| AST-015 | S-03; S-04 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.3 S-03/S-04 define the single research production chain and separate DirectorPlan/WorkRevision source-of-truth boundaries. |
| XWK-001 | C-01 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.7 C-01 is the explicit HOME→EXP handoff. |
| XWK-002 | C-02 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.7 C-02 is the explicit HOME→WATCH handoff. |
| XWK-005 | C-03; G-05; W-01 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.7 C-03 is the explicit EXP↔WATCH handoff; §3.6 W-01 and G-05 are its source/receipt dependencies. |
| XWK-006 | C-04 | VERIFIED_EDGE_PRESENT | B3 V1.42 §3.7 C-04 explicitly defines Studio→Admin→WATCH; it covers the Studio-to-WATCH source-to-consumer chain. |
| XWK-007 | C-05 | UNVERIFIED_MAPPING_REFERENCE_ONLY | 尚无可验证能力级边；保持未验证 |
| XWK-010 | P-03; C-05 | VERIFIED_EDGE_PLUS_UNVERIFIED_OR_NEW_MAPPING_REFS | B3 V1.42 §3.5 P-03 directly covers Personal Resume/Journey and source-module Checkpoint return; additional C-05 reference is cross-face scope and not independently confirmed for Personal→source workface. |
| XWK-008 | C-03; C-02; C-05 | VERIFIED_EDGE_PLUS_UNVERIFIED_OR_NEW_MAPPING_REFS | B3 V1.42 §3.7 C-03 directly covers WATCH↔EXP; additional C-02/C-05 references are not independently established for WATCH→EXP. |
| XWK-009 | C-05; W-05 | VERIFIED_EDGE_PLUS_UNVERIFIED_OR_NEW_MAPPING_REFS | B3 V1.42 §3.7 C-05 directly covers WATCH↔Personal; additional W-05 reference requires separate scope confirmation. |

当前新增26项的独立复核结果：

- 12项`VERIFIED_EDGE_PRESENT`：GL-001、GL-003、GL-004、EXP-030、EXP-032、AST-009、AST-011、AST-015、XWK-001、XWK-002、XWK-005、XWK-006。
- 4项`VERIFIED_EDGE_PLUS_UNVERIFIED_OR_NEW_MAPPING_REFS`：EXP-031、XWK-008、XWK-009、XWK-010。每项至少有一条直接B3边，但额外引用仍需确认。
- 10项仍无可验证能力级边：EXP-017、AST-003、AST-004、AST-005、AST-006、AST-007、AST-008、AST-010、AST-012、XWK-007。

因此，当前65项Mapping引用的状态为：48项`VERIFIED_EDGE_PRESENT`，7项`VERIFIED_EDGE_PLUS_UNVERIFIED_OR_NEW_MAPPING_REFS`，10项仍无可验证能力级边。也就是说，55/65项至少有一条已验证边，但其中7项还带有未验证的额外引用。不能把65项整体标成Mapping已验证。

### 2.3 21项仅第四步历史有Mapping关系

| 能力ID | 历史Mapping | 当前独立关系状态 |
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

状态：19项`VERIFIED_EDGE_PRESENT`；2项（STD-007、STD-009）`VERIFIED_EDGE_PLUS_UNVERIFIED_OR_NEW_MAPPING_REFS`。19项历史边仍有验证记录，不能因当前B3未显式引用而删除；需判定是否被后续章节替代、迁移或继续有效。

## 3. Mapping ID集合层统计

### 3.1 B3 V1.42 §6.1定义的40个Mapping ID

`A-01、A-02、A-03、A-04、AUTH-01、AUTH-02、C-01、C-02、C-03、C-04、C-05、C-06、G-01、G-02、G-03、G-04、G-05、G-06、G-07、H-01、H-02、M5-01、M5-02、M5-03、P-01、P-02、P-03、S-01、S-02、S-03、S-04、W-01、W-02、W-03、W-04、W-05、X-01、X-02、X-03、X-04`

### 3.2 当前与历史引用集合

- 当前策略表引用26个：`A-01、A-02、A-03、A-04、C-01、C-02、C-03、C-04、C-05、C-06、G-01、G-03、G-04、G-05、H-01、M5-01、M5-03、P-03、S-03、S-04、W-01、W-02、W-03、W-05、X-01、X-02`
- 第四步历史引用15个：`A-03、A-04、AUTH-01、AUTH-02、C-04、G-02、G-07、M5-01、S-01、S-02、S-03、S-04、W-01、W-02、W-03`
- 两者交集9个：`A-03、A-04、C-04、M5-01、S-03、S-04、W-01、W-02、W-03`
- 当前新增17个：`A-01、A-02、C-01、C-02、C-03、C-05、C-06、G-01、G-03、G-04、G-05、H-01、M5-03、P-03、W-05、X-01、X-02`
- 历史独有6个：`AUTH-01、AUTH-02、G-02、G-07、S-01、S-02`
- B3定义但当前/历史均未引用8个：`G-06、H-02、M5-02、P-01、P-02、W-04、X-03、X-04`

B3定义但未引用的8个Mapping ID不自动构成缺陷；需按专业Owner确认是否适用于308项母集。

## 4. 关系边复核原则

- 当前B3直接章节能够精确描述能力行为、对象、方向、交接和责任时，才可独立确认关系边。
- 若一个能力有多条Mapping引用，只验证其中一条时，状态必须为`VERIFIED_EDGE_PLUS_UNVERIFIED_OR_NEW_MAPPING_REFS`，不能整项PASS。
- AST通用资产S-03引用仍需更精确的10类通用资产名称/能力ID映射；不能只凭“13类资产”总括就替代逐项列表。
- EXP-017的X-02不能单独证明双组件独立布局；XWK-007的C-05定义是WATCH↔Personal，不能直接证明Studio→Personal。
- 历史Mapping边与当前Mapping边分别保留，Owner/专业复核前不删除历史关系、不虚构迁移关系。

## 5. 对当前B3/策略表和第二阶段的影响

1. 当前65项Mapping引用中，48项为完全已验证边，7项为部分已验证且带未验证额外引用，10项无已验证能力级边；共55/65项至少有一条已验证边。
2. 历史60项Mapping关系中，55项为已验证边，5项为已验证边加未验证额外引用；60项均至少有一条已验证历史边。
3. 21项历史独有关系中19项仍有已验证边，需明确保留/迁移/替代/废弃处置。
4. B3 §6.1定义的40个Mapping ID中，8个当前/历史均未引用，需做适用性审查。
5. 当前复核不改变308项七类分类、A/B/C统计或步骤1.4准入；它只提高Mapping边的证据精度。

**结论：Mapping关系仍未整体闭合。** 12项当前新增关系已由直接B3章节确认，4项为部分确认，10项仍未验证；历史独有21项中19项保留已验证边。第二阶段准入仍NOT_READY，直至未验证关系和历史边处置完成。
