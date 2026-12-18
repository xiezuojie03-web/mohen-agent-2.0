# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百七十六批STD-C01/C04两项施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0；分支：main
- 执行计划：PLAN V5.44 §4.2第一阶段步骤1.4
- 起始main HEAD：4d1e17f0e49f7c5ed7748a6fa5602fb84c68a47f
- 批次：第一百七十六批；按策略总表原始行序核验STD-C01（172）、STD-C04（173）。
- 批次性质：只读施工准入核验。未调用Provider、未产生费用、未运行测试/E2E/生产操作；未修改应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime、生产数据、环境变量或部署。

## 一、断点与历史追溯

- PLAN V5.44/CURRENT确认正式步骤1.4累计233/308；最近正式批次第一百七十五批STD-R05。
- 第一百七十四批D06/D07预审已按顺序纠偏记录撤销正式登记，不计入完成数；本批按原始行172—173继续。
- 39项历史断档追溯矩阵中C01/C04均无正式步骤1.4报告，策略表四字段原为空。
- 本批完成后步骤1.4累计235/308；39项历史断档正式完成31/39，剩余8项；策略表四字段全空能力由75项降为73项，其中8项属于剩余断档，另65项位于MOH-001及之后。

## 二、固定入口与共享证据Blob SHA

| 来源 | Blob SHA | 本批用途 |
|---|---|---|
| PLAN.md | cbb31b534ad3bd59e288f0e57b2e251348a7ce11 | V5.44；步骤1.4范围、原始顺序及纠偏状态 |
| CURRENT.md | 394a6bdffa9a1dbbfbdfdfd86d20fc25c6a7087d | 本批起始断点 |
| AUTHORITY_INDEX.md | 05578f99a2eb7af86cc97e726aee6f2e60dbc816 | 权威导航 |
| progress.md | 8033cfd7b3d2d8357baf86b73ac86d43b6e9990b | 顺序纠偏及R05前序批次 |
| 唯一308项策略总表 | 164a055cd232f261b028e47570ea2ebc292cc054 | 原始行172—173；准入字段原为空 |
| 39项历史追溯矩阵 | 6a3bd69f7802cde3ebb1dd81c3be77464c33ffb2 | C01/C04原始位置 |
| 第二步工程审计矩阵 | af0ac32e5f0c4933ac72cd8998d7d656a8775c10 | C01/C04 FE/BE/DATA/E2E证据 |
| 第四步B3反向审查矩阵 | bdd530df8c8b7b4b175137dae7d7359f1bee4f26 | C01/C04设计依据完整结论 |
| B3全平台工程施工图册V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee | Studio导演方案/H3创作验证/WorkRevision |
| MHKA-04 | 1adfc849a2643deea5bf4bbf6c76464808df9a83 | H1/H2/H3职责与Agent专业边界 |

## 三、当前main工程证据

| 文件 | Blob SHA | 核验事实 |
|---|---|---|
| apps/web/app/studio/StudioWorkbench.tsx | 68369dce2026a6d193e994c1450b97eb5f8b9007 | Studio已有H1/H2方案生成入口、A/B选择、H3分镜展示、节拍排序和WorkRevision确认；没有完整H3语义验证结果面板 |
| apps/web/app/api/studio/director-plans/route.ts | 0068479978294530389c254bfa7271abdef87f35 | H1/H2生成API要求project_id/delegation_id、有效Grant、真实项目材料、source snapshot及研究来源绑定；无授权时HOLD |
| apps/web/app/api/studio/director-plans/[id]/select/route.ts | 02551f77467466d0ee0797e1e4d0f7fbd8115f09 | 选择A/B时按delegation授权调用H3生成beats并返回 |
| apps/web/lib/studio-creation.ts | 56e4c25b823d3b06aee24523db0831c1a4360091 | H1/H2生成A/B方案；H3 generateBeats生成3—5章并校验字段、导演时码递增及provenanceRefs属于输入facts；未见语义支持/反证/必要理解覆盖校验 |
| apps/web/lib/studio-director.ts | 9255fb5db8b26596b04df3bdd04be5a323684db3 | createDirectorPlan绑定Project/Delegation/RootTask/ResearchSnapshot/source refs并持久化A/B；selectDirectorPlan生成beats并保存selected/beats |
| apps/web/lib/studio/provider-dispatcher.ts | 55246b5a56ffc2b748ec2c2099d92cf2a4044365 | H1/H2/H3模型调用受一次性Grant、来源rights、预算、输入哈希和失败关闭约束 |
| supabase/migrations/202610280930_director_plans.sql | 8e69144acc6baed3aa88ae448bbdfc601ceb9e80 | director_plans保存plan_a/plan_b/facts/finding/selected/beats |
| supabase/migrations/20261108100000_mab_m5_director_plan_project_binding.sql | 6a0a1e3e7b8f5c3e2c4f9c3e0bfe4b2e2d7f90c1 | DirectorPlan绑定项目、委托、RootTask、研究快照及来源引用（本报告所列SHA以GitHub回读为准） |
| supabase/migrations/20261114150000_mab_m5_st07_work_revision.sql | d269d95fe441d4c9652ad3a3b9ed3aaf59013540 | 选定方案与H3 beats进入不可变WorkRevision，CAS防止覆盖旧版本 |

## 四、逐项施工准入结论

### STD-C01｜导演方案生成

- **继承分类：** 第五类；FE/BE/DATA部分实现，E2E无法验证。
- **核验事实：** Studio有H1/H2 A/B方案生成入口；director-plans API通过项目/委托绑定、真实研究材料、快照哈希、来源引用和一次性Grant调用H1/H2，并持久化plan_a/plan_b/facts/finding。缺少真实Owner授权下从研究计划到A/B生成、回执、刷新恢复/重试的完整生产E2E；默认准备态仍HOLD、外部处理DENIED、预算0。
- **准入结论：** ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION。
- **准入范围：** 复用StudioResearchSnapshot、H1/H2生成、DirectorPlan A/B、项目/委托/来源Revision绑定和ProviderDispatcher，补齐真实Owner授权下的A/B方案生成、持久化、结果回执、刷新恢复/重试和失败说明；生成结果必须绑定原始研究快照哈希、来源引用和授权委托。不重复建设H1/H2引擎或第二方案库。
- **限制：** G229 G_HOLD；A_G待核实；E2E未验证。任何Provider调用仍须有效Grant、逐来源rights和预算授权；本轮未调用Provider。

### STD-C04｜H3联合节拍

- **继承分类：** 第五类；FE/BE/DATA部分实现，E2E无法验证。
- **核验事实：** H3 generateBeats已按选定DirectorPlan和真实facts生成3—5章，逐章要求title/narration/visual/directorTimecodeMs/provenanceRefs；解析器检查结构、时码递增和provenanceRefs确属输入facts。它尚未对Claim/Evidence语义支持、H1必要理解覆盖、反证/矛盾、历史时序与作品讲述顺序区分、H2导演意图一致性执行验证；没有可解释的H3验证结论与修订闭环。
- **准入结论：** ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION。
- **准入范围：** 复用H1Finding、选定DirectorPlan、H3 generateBeats及WorkRevision/CAS，补齐H3创作验证闭环：逐beat检查历史主张/必要理解/来源证据/反证和解释边界覆盖，核验叙事顺序与历史时序不混淆、识别遗漏/矛盾/无据画面与旁白，输出可解释的验证结果、待修订项和用户确认；保留每beat精确provenanceRefs，不增加独立Gate或第三套叙事方法。
- **限制：** G229 G_HOLD；A_G待核实；E2E未验证。新增Schema/Migration/权限须另行授权；本轮不执行H3模型调用。

## 五、策略总表登记

仅更新STD-C01/C04两项各自四个步骤1.4字段，共8个单元格。308项数据记录、39列、原始顺序、分类、FE/BE/DATA/E2E、来源和依赖等其他字段保持不变。

| 能力 | 步骤1.4准入状态 | 准入范围摘要 | 保留限制 |
|---|---|---|---|
| STD-C01 | ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION | 复用H1/H2/DirectorPlan和来源快照，补齐授权生成、持久化、回执与恢复 | Provider须独立Grant/rights/budget；G229/A_G/E2E限制保留 |
| STD-C04 | ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION | 复用H3/WorkRevision，补齐逐beat语义、证据、反证与叙事一致性验证 | 不增加独立Gate/第三套叙事方法；G229/A_G/E2E限制保留 |

本批只形成步骤1.4施工准入结论，不表示代码施工完成、真实Provider已调用、生产PASS、G0—G5签发或Owner验收。

## 六、顺序与限制

- 本批顺序：STD-C01（172）→ STD-C04（173）。
- 下一项：STD-C07（策略总表原始行174）。
- 本批后步骤1.4累计235/308；39项历史断档正式完成31项，剩余8项；策略表73项四字段全空，其中8项为剩余断档，另65项位于MOH-001及之后。
- G229 G_HOLD、A_G待核实、E2E NOT_VERIFIED保持；不解除HOLD/DEFER/NOT_VERIFIED/NOT_RUN或专业Gate限制。
- 本轮未调用Provider、未产生费用、未运行测试/E2E/生产操作；未修改应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime、生产数据、环境变量或部署；无新增Owner裁决事项。

## 七、提交与回读

- 本批写入：本报告、策略总表C01/C04八字段、progress、CURRENT、PLAN V5.45、AUTHORITY_INDEX。
- 同一main原子提交；提交后回读报告、CSV、progress、CURRENT、PLAN及AUTHORITY_INDEX。
- 回读核对：308项数据记录、39列、原始行序不变；两项8字段完整；步骤1.4累计235/308；断档31/39、剩余8；73项四字段全空；下一项STD-C07。
- 本报告不自引用提交SHA；提交SHA通过Git历史核验。
