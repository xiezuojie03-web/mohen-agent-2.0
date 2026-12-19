> **状态：已由40项Mapping V0.2定点收敛报告取代。** 本补充中的63项已验证、4项部分验证、2项无边及8项无直接关系Mapping ID均为收敛前统计；当前以同目录V0.2报告及矩阵V0.8为准。

# MAB第五步｜当前69项B3 Mapping与历史60项Mapping关系定点收敛补充报告

版本：V0.1｜日期：2026-12-19（UTC+8）
仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
承接报告：`tasks/results/MAB/MAB_当前69项B3Mapping与第四步历史60项Mapping关系独立复核报告_20261219_V0.3.md`
承接矩阵：`tasks/results/MAB/MAB_第五步第一阶段独立验收_308项能力第二阶段施工衔接矩阵_20261219_V0.7.csv`
当前矩阵：`tasks/results/MAB/MAB_第五步第一阶段独立验收_308项能力第二阶段施工衔接矩阵_20261219_V0.8.csv`，Blob SHA `793d8bee61a82057a8371caa4587369c3d2b2428`
唯一策略表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，当前Blob SHA `aaddee7f0759393e9a3494e9bf9598d5fc4f8607`

## 1. 任务边界

本报告只对V0.3中7项部分验证能力的Mapping关系进行定点收敛，不重新整理69/60项全集，不重做308项施工准入，不改变唯一策略表、七类分类、A/B/C主线、FE/BE/DATA/E2E状态、步骤1.4准入或生产HOLD。

## 2. 三项已收敛关系

### XWK-008｜WATCH→EXP

- 直接关系：C-03。
- B3 V1.42 §3.7明确C-03为EXP↔WATCH，要求精确WorkRevision、章节/时码、Focus/Source与ReturnAnchor。
- C-02是HOME→WATCH；C-05是WATCH↔Personal，均为不同方向，不是WATCH→EXP边。
- W-01是C-03使用的作品身份/PublishedPointer依赖，不另计跨工作面边。
- 结论：C-03边验证通过，额外引用已区分为其他方向或共享对象依赖，状态由PARTIAL收敛为`VERIFIED_EDGE_PRESENT`。

### XWK-009｜WATCH→Personal Space

- 直接关系：C-05 + W-05；W-02是源端WatchSession/进度合同依赖。
- B3 V1.42 §3.7 C-05定义WATCH↔Personal；§3.6 W-05及§11.7.1明确用户主动收藏、札记和继续体验的Personal侧服务；W-02定义WATCH侧精确进度/Revision边界。
- W-05不允许WATCH端擅自改写WatchSession；C-05负责跨工作面连接，W-05负责Personal侧用户主动行为，W-02负责源端进度真源，三者职责不同但共同覆盖该能力。
- 结论：原报告所列W-05额外范围问题已由B3直接定义闭合，状态由PARTIAL收敛为`VERIFIED_EDGE_PRESENT`。不改变W-02/W-05的HOLD、实现或生产准入状态。

### XWK-010｜Personal Space→来源工作面

- 直接关系：P-03；G-05为通用Envelope/Receipt/Checkpoint恢复依赖。
- B3 V1.42 §3.5 P-03及§11.7.11.2—.6明确Personal Resume/Journey、精确对象/Revision、源模块Checkpoint和ReturnAnchor。
- C-05明确限定为WATCH↔Personal，不能替代P-03的一般Personal→来源工作面Resume边；故C-05作为跨面上下文引用保留，不作为本能力的Mapping边。
- 结论：P-03边验证通过，C-05不构成未验证的直接边，状态由PARTIAL收敛为`VERIFIED_EDGE_PRESENT`。

## 3. 三项仍保持PARTIAL，并补齐空白依据

| 能力ID | 已验证关系 | 未验证额外引用 | 当前结论 |
|---|---|---|---|
| DLG-008 | S-03 | M5-01/M5-03的能力级边仍需区分；M5-03为H1/H2/H3与19组件方法层，未证明失败回到责任阶段的直接边 | PARTIAL |
| ADM-004 | 历史A-03/C-04 | 当前A-01导航、A-04身份/Membership是否为该能力的直接Mapping边未证实 | PARTIAL |
| ADM-012 | A-02知识资产治理索引有直接相关性 | C-04跨面发布链、历史A-04身份/Membership是否为独立能力级边未证实 | PARTIAL |

本版在矩阵V0.8中补齐上述三项`Mapping_relation_independent_basis`空白，不擅自将其升级为PASS。EXP-031的H-01额外引用仍未闭合，继续PARTIAL。

## 4. 更新后统计

根据矩阵V0.8逐行统计：
- 当前69项：63项`VERIFIED_EDGE_PRESENT`、4项`VERIFIED_EDGE_PLUS_UNVERIFIED_OR_NEW_MAPPING_REFS`、2项`UNVERIFIED_MAPPING_REFERENCE_ONLY`。
- 当前4项PARTIAL：DLG-008、ADM-004、ADM-012、EXP-031。
- 当前2项无已验证能力级边：EXP-017、XWK-007。
- 历史60项的55项完全验证、5项含未验证额外引用不变；39项能力共有、30项仅当前、21项仅历史不变；21项历史独有中19项保留已验证历史边、2项仍有未验证引用。
- B3定义40个Mapping ID中8个当前/历史能力均未引用，适用性仍待核实。

## 5. 对准入的影响

本次只完成三项Mapping边的定点收敛和三项空白依据补齐；不改变任何能力工程状态或步骤1.4准入。Mapping仍有4项PARTIAL、2项无已验证边、历史额外引用及8个未引用Mapping ID待核实；第一阶段仍HOLD，第二阶段仍NOT_READY。
