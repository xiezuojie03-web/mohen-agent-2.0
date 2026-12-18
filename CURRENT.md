# CURRENT｜墨痕 2.0 当前工程状态

状态核验基准HEAD（本次CURRENT同步前）：9b374df16457766cbf80700a47b208919df77610；本文件是状态镜像，不定义施工顺序或授权。
更新时间：2026-12-18（UTC+8）

## 当前权威状态

- **唯一施工计划：** `tasks/implementation/MAB/PLAN.md` V5.64；统领M0—M8及M5准出前PDW/MAB专项。
- **当前执行主线：** MAB第五步第一阶段步骤1.4｜308项逐项施工准入核验；累计257/308项已完成。
- **当前断点：** 第一百七十四批STD-D06/D07曾提前预审，违反原始行序，已撤销正式登记且不计入完成数；预审报告仅保留为历史证据。正式步骤1.4累计257/308；39项历史断档已按原始行序正式补核验39/39，剩余0项；当前51项四字段全空，均位于MOH-015（原始行259）及之后。
- **下一项：** MOH-015（策略总表原始行259）。第一百九十三批MOH-014完成上下文恢复B线整改路径核验，结论B_REMEDIATION_REQUIREMENT_SPECIFIED_ONLY；Personal ResumeItem/RecoveryContext/RecoveryAttempt Live服务未接通，PersonalSpace LiveResumePanel保持HOLD，Studio Resume仅为源任务续跑；B代码实施继续HOLD。第一百九十二批MOH-013保持第7类C线证据不足，不准入A/B；86 NOT_VERIFIED、G229 G_HOLD、A_G未闭合保持。第一百九十一批MOH-012完成受授权动作执行B线整改路径核验，结论B_REMEDIATION_REQUIREMENT_SPECIFIED_ONLY；B代码实施继续HOLD，依赖验证及P1-02/E-04 Runtime专项授权；项目级外部Reviewer门槛已取消，Owner保留项目级最终验收权，G0—G5专业Gate Reviewer不变。第一百八十三批MOH-005、第一百八十四批MOH-007、第一百八十五批MOH-002均仅准入A线设计补充，B线工程继续HOLD；第一百八十六批MOH-006、第一百八十七批MOH-008、第一百八十九批MOH-010、第一百九十批MOH-011均仅完成B线整改要求核验，未准入代码实施；第一百八十八批MOH-009保持C线证据不足待核实，不准入A/B工程；D06仅准入A线Studio交付结果回执设计补充；D07因分类/主线冲突保持HOLD。
- **最近正式报告：** `tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百九十三批MOH-014上下文恢复B线整改路径补证与准入核验报告_20261218_V0.1.md`。
- **本轮修复记录：** `tasks/results/MAB/MAB_第五步第一阶段步骤1.4_39项执行断档历史追溯矩阵_20261218_V0.1.md`。
- **策略表报告定位纠正：** STD-D01的报告定位已从第一百七十九批V0.1更新为正式有效的V0.2；其HOLD结论及其他字段不变。
- **顺序纠偏记录：** `tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百七十四批顺序纠偏记录_20261218_V0.1.md`；原第一百七十四批D06/D07预审不计入正式步骤1.4；已在第一百八十批按原始行178/179重新核验。
- **前置准备：** 步骤1.1来源核查17/17；步骤1.2代码路径定位121/121；步骤1.3策略总表复核308/308，均已完成，不重做。

**步骤1.2第九批路径纠偏：** V0.2已纠正MOH-011/012/014能力名称与直接代码路径映射；V0.1保留历史。MOH-012改为受授权动作执行的Host/M5路径；MOH-014改为上下文恢复的DemoSession/ReturnAnchor路径。策略表FE/BE/DATA证据及source_lineage已同步修正；步骤1.2仍为121/121，步骤1.4完成数不变。

## 不可变设计与工程基线

- B3唯一施工图册当前正文V1.42，Blob SHA `7a82f6410396a44193484311eafc095c3b4c95ee`；B3阶段B五项工作已正式收口，不开展无触发的整体重审或一般性优化。
- M0—M8仍是唯一建设主线；PDW为M5准出前专项；MAB第五步归属PDW阶段C/STC-06，不构成独立建设阶段。
- 308项能力分类、来源、工程与生产状态分别继承其正式矩阵/策略表/批次报告；准入核验不等于实际施工完成、集成通过、生产PASS或Owner验收。

## 必须持续保留的证据限制

- MAB第三步生产真实运行证据审计仍为`NOT_READY / STOPPED_NOT_READY_CURRENT_SOURCE_SET_EXHAUSTED`；86项中40 PASS（仅原观察范围）、41 NOT_VERIFIED、5 HOLD。
- 85项历史触发均为`NOT_VERIFIED`；229项G类关系均保持`G_HOLD`，解除0；79项关系仍按原B9/C10/D13/E47及其既有范围/关系限制处理。
- ADM-022一般OwnerDecision与ADM-004 OwnerReleaseConfirmation保持不同业务记录；治理动作账本不得冒充Owner决定。
- ADM-032风险详情仅准入只读聚合和既有责任源路由；不自动解阻、不新增风险决策Schema。
- E2E未取得的项目继续保持`NOT_VERIFIED`或原状态；未运行的测试不得标记PASS。

## Owner与专项权限边界

- Owner产品决策MAB-OWNER-PD-20261216-01及Position—Authority—Account三层治理机制继续有效；项目级外部Reviewer门槛已取消，但G0—G5专业Gate及其独立Reviewer职责不变。
- 第五步总体授权不自动授予数据库、Migration、RLS/GRANT、Storage、生产数据、Runtime、Provider、费用或部署操作权限；相关动作须有对应专项授权。
- 不修改B3、MHKA、已签收PDW成果或生产配置来绕过当前证据限制；不解除HOLD、DEFER、NOT_VERIFIED、NOT_RUN或G-HOLD，除非取得对应新证据和授权。
