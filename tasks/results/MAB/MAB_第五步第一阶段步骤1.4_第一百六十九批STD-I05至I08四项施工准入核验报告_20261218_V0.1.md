# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百六十九批STD-I05至I08四项施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0；分支：main
- 执行计划：PLAN V5.36 §4.2第一阶段步骤1.4
- 起始main HEAD：c69986e8d1d2c1c6b1c8978370b588d167c98cdf
- 批次：第一百六十九批；按策略总表原始行序核验STD-I05（156）、STD-I06（157）、STD-I07（158）、STD-I08（159）。
- 批次性质：只读施工准入核验。未修改应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime、生产数据、环境变量或部署；未运行测试/E2E/生产操作。

## 一、当前断点与历史追溯

- PLAN V5.36与CURRENT确认步骤1.4累计217/308，最近完成第一百六十八批STD-I01—I04。
- 39项历史断档矩阵第五批确认STD-I05—I08及STD-I10此前均无正式步骤1.4报告，策略表四个准入字段为空；本批只按原始行156—159执行四项，不跨越已完成的STD-I09位置，也不提前执行STD-I10（原始行160）。
- 本批完成后步骤1.4累计221/308；39项历史断档已补核验17项，剩余22项；策略表四字段全空能力由91项降为87项，其中22项属于剩余断档，另65项位于MOH-001及之后。剩余断档完成后再回到MOH-001（原始行245）。

## 二、固定入口与共享证据Blob SHA

| 来源 | Blob SHA | 本批用途 |
|---|---|---|
| AGENTS.md | 17de0608cfc2bc7a02c58dc2a0d6ea71dc660a0c | 仓库权威及执行边界 |
| PLAN.md | 2054f2154bce6d7a8af7a3845c95174fc038e5cc | V5.36；步骤1.4范围、原始顺序及V0.5执行方法 |
| AUTHORITY_INDEX.md | f10ee70e413748c4a42801af3e87952752853cae | 权威导航 |
| TASK_EXECUTION_PROTOCOL.md | de0c191c44877294e09977efef06fb0512f97a41 | V0.5读取、共享证据、原子提交和回读 |
| CURRENT.md | aed6995c26d1ddec666713453223d751af3e3cbd | 本批起始状态镜像 |
| progress.md | 25740ce7618acb3a5fb9aff9ccf2800f20bc55aa | 当前批次与断档历史过程证据 |
| 分类与能力完成标准 | 4b836b42fb8c56a93d17ea98d7611636c7466526 | V0.5；第五类及B线边界 |
| 唯一308项策略总表 | cd22d4474829f343c2dfd12729bd35740e424538 | 原始行156—159；四准入字段原为空 |
| 39项历史追溯矩阵 | 6a3bd69f7802cde3ebb1dd81c3be77464c33ffb2 | 第五批STD-I05—I08/I10；无步骤1.4跳过依据 |
| 第二步工程审计矩阵 | af0ac32e5f0c4933ac72cd8998d7d656a8775c10 | V5.04；I05—I08工程原始证据 |
| 第四步I-2 B3反向审查矩阵 | bdd530df8c8b7b4b175137dae7d7359f1bee4f26 | I05—I08设计依据完整及独立复核结论 |

## 三、设计依据与专业合同

| 来源 | Blob SHA | 适用内容 |
|---|---|---|
| B3全平台工程施工图册V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee | B3-CL-STUDIO-001；当前§3.3、附录C.1；§11.5.11.3 C认识阶段 |
| MHKA-02 | 1500c00e0084294b1c88f6ad867b9f56ce14cf7c | Studio五阶段与双组件边界 |
| MHKA-03 | 337647e00de9d1e7927eb130bc16e4465eb3d4b3 | 历史文化对象、关系、时间、空间及当下联系语义 |
| Studio研究创作与作品交付技术规范 | 41784ec473d35c2e3ada2b451c1a37562a17993c | 正文V1.2；认识阶段及ClaimEvidenceTrace |
| 五母题深化UI施工图与数据生产需求 | 7e01aec6a0c20efe0cbbda6eb324c75b1bf4f4ae | V1.1；母题是认知问题，不是固定页面模板 |
| H1/H2/H3及组件合同 | 2f92da3bbdce5ae98fdd53980eb719e1bca25afb | H1识别母题与认识增量；H2只作导演表达，不改写历史事实 |

B3认识阶段设计要求对照主张、证据、反证、解释边界、替代解释、母题、当下联系与未决问题；这些要求均已有设计依据。本批不重开B3、不修改MHKA或专业合同。

## 四、当前main工程证据

| 文件 | Blob SHA | 核验事实 |
|---|---|---|
| apps/web/app/studio/StudioWorkbench.tsx | 68369dce2026a6d193e994c1450b97eb5f8b9007 | L2101—L2159并列A/B导演方案、相同字段、预览、采纳/取消/改选；比较的是叙事方向，不是替代历史解释。L2035—L2039、L2621—L2628显示缺口、争议、未知及待验证来源，主要为文本列表/状态提示 |
| apps/web/lib/studio-director.ts | 9255fb5db8b26596b04df3bdd04be5a323684db3 | H1/H2方案生成及DirectorPlan持久化；A/B绑定Project/Delegation/Root/研究快照 |
| apps/web/lib/studio-creation.ts | 56e4c25b823d3b06aee24523db0831c1a4360091 | 定义M1—M5问题、H1Finding的motifCodes/historicalQuestion/understandingDelta/supportScope/limitations；H2 DirectorPlan的motif为可选字段 |
| apps/web/lib/mohen-agent/research.ts | a797c16c9af86324aa2e99eb1e9a6525a4b408fe | 研究决策存在present类材料过滤/线索识别，但不构成历史—当下关系服务 |
| apps/web/lib/read-model-bridge.ts | 020b40af3123211432e81959641cc57f832bfc07 | 当前未见Studio可复用的专用present_connection关系服务 |
| apps/web/lib/studio-research.ts | f0cdf9f3537be2b035af1b469ffbae58a1333a29 | 研究前置缺失写入checkpoint并追加research_events；不等于OpenQuestion生命周期 |
| apps/web/lib/studio-task-material-read.ts | 3d5491dfad88c26ed5c4565e58ef7cea8a7a2a4b | 恢复时重新核验材料；无法核验则清除依赖正文并转HOLD |
| supabase/migrations/202610280920_research_tasks.sql | 1facb2b48a7bc5c22eb72acd17d32f5f6e930d60 | research_tasks状态为created/running/hold/done；checkpoint JSON与追加research_events |
| supabase/migrations/202610281200_director_plans_finding.sql | 2ad49325802361e751bdd487182b48ca714cadbe | director_plans.finding JSON字段 |
| supabase/migrations/20261102105810_mab_studio_assets.sql | 09dff5192c36fee5648c5006c923f428f3e0fac3 | 既有humanistic_insight、spacetime_candidate、relation_hypothesis等资产类型及来源/依赖引用 |

## 五、逐项施工准入结论

### STD-I05｜多种解释比较

- **继承分类：** 第五类；FE/BE/DATA部分实现，E2E无法验证。
- **核验事实：** Studio现有A/B方案可并列、预览、采纳、取消及改选；DirectorPlan绑定研究快照、facts和finding。但A/B是导演叙事方向，不是对同一历史问题的替代解释及各自证据/反证、适用范围、不确定性比较。未见独立解释集合、证据匹配/冲突评估及用户裁决持久化模型。
- **准入结论：** ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION。
- **准入范围：** 复用H1/H2、DirectorPlan、ClaimRevision与Evidence，区分替代历史解释与导演叙事方向；呈现每种解释的主张、支持/反证、适用范围、不确定性及用户比较/返回结果。现有A/B仍作为导演方向，不另建第二套DirectorPlan。
- **限制：** G229 G_HOLD；A_G待核实；E2E未验证。若需新增比较结果Schema、权限或迁移，须另行专项授权。

### STD-I06｜五母题认知线索

- **继承分类：** 第五类；FE/BE/DATA部分实现，E2E无法验证。
- **核验事实：** H1 MOTIFS定义五类历史认识问题；H1Finding已有motifCodes、historicalQuestion、understandingDelta、supportScope、limitations；DirectorPlan仅有可选motif字段。Studio显示方案motif、叙事主线和导演取舍，但未见五母题作为动态研究问题逐项绑定来源、Claim/Evidence、认识状态及修订历史。
- **准入结论：** ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION。
- **准入范围：** 复用H1 MOTIFS、H1Finding、DirectorPlan与既有Claim/Evidence真源，将五母题作为可组合、按证据动态触发的认知问题线索，呈现对应主张、来源、认识增量、支持范围和限制；不制作五个固定页面模板，不另建方法引擎。
- **限制：** G229 G_HOLD；A_G待核实；E2E未验证。逐母题证据账本尚未接通；新增持久化结构须另行授权。

### STD-I07｜当下生活联系

- **继承分类：** 第五类；FE/BE/DATA部分实现，E2E无法验证。
- **核验事实：** 研究链可识别/过滤部分present类材料；studio.asset_revisions已有humanistic_insight、spacetime_candidate、relation_hypothesis等资产类型。Studio未见历史主张与当代地点、日常实践、旅行、饮食、城市或社会经验的专门关联入口、当代观察来源和版本化关系闭环。read-model-bridge当前未见专用present_connection服务。
- **准入结论：** ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION。
- **准入范围：** 复用既有人文洞察/时空候选/关系假设及研究材料线索，补齐Studio中历史主张与当代地点/日常实践/旅行/饮食/城市/社会经验之间的可核验联系呈现；记录当代观察来源、时间/地点、关联依据和适用范围。不另建平行知识库；用户贡献/当代观察仅作为线索，不自动升格为历史事实。
- **限制：** G229 G_HOLD；A_G待核实；E2E未验证。新增当代来源、数据结构、权限或迁移须另行授权。

### STD-I08｜未决问题与不确定性

- **继承分类：** 第五类；FE/BE/DATA部分实现，E2E无法验证。
- **核验事实：** Studio显示缺口、争议、未知和待验证来源；research.ts存在风险护栏与缺口合并；research_tasks.checkpoint保存gaps、missingRequirements、holdReason，research_events追加记录；材料恢复核验失败会清除依赖正文并转HOLD。未见独立OpenQuestion实体、争议双方版本、责任、证据阈值、状态迁移和关闭条件。
- **准入结论：** ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION。
- **准入范围：** 复用checkpoint、research_events、asset_revisions.validation及既有缺口识别，补齐逐项OpenQuestion/不确定性视图与处置过程：责任、证据阈值、争议双方/来源、当前状态、变更历史、补证/裁决/保持未决/关闭条件。必须与系统HOLD、材料待核验和“没有报出缺口”严格区分；暂不新增独立OpenQuestion表。
- **限制：** G229 G_HOLD；A_G待核实；E2E未验证。新增Schema/Migration/RLS/GRANT须另行授权。

## 六、策略总表登记

仅更新STD-I05—I08四项各自四个步骤1.4字段，共16个单元格。308项数据记录、39列、唯一ID、原始顺序、分类、FE/BE/DATA/E2E、来源和依赖等其他字段保持不变。

| 能力 | 步骤1.4准入状态 | 准入范围摘要 | 保留限制 |
|---|---|---|---|
| STD-I05 | ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION | 替代历史解释比较；复用H1/H2/DirectorPlan与Claim/Evidence | A/B导演方向不得冒充历史解释；G229/A_G/E2E限制保留 |
| STD-I06 | ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION | 五母题动态认知线索；关联Claim/Evidence | 不做五个固定页面；G229/A_G/E2E限制保留 |
| STD-I07 | ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION | 历史—当下生活可核验联系 | 当代观察不是历史事实；G229/A_G/E2E限制保留 |
| STD-I08 | ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION | OpenQuestion/不确定性处置视图与状态过程 | 与系统HOLD分离；新Schema另行授权；G229/A_G/E2E限制保留 |

本批只形成第一阶段步骤1.4准入结论，不表示代码施工完成、生产PASS、G0—G5签发或Owner验收。任何新增Schema/权限/迁移/Runtime等受控动作仍须对应专项授权。

## 七、顺序与限制

- 本批顺序：STD-I05（156）→ STD-I06（157）→ STD-I07（158）→ STD-I08（159）。
- 下一项：STD-I10（原始行160）；其后继续策略表原始行序。剩余22项断档完成后再回到MOH-001（原始行245）。
- 四项A_G依赖均未建立可验证关系；保持待核实，不得认定无依赖。
- G229 G_HOLD保留；不解除HOLD/DEFER/NOT_VERIFIED/NOT_RUN或专业Gate限制。
- E2E无法验证；本轮未运行测试/E2E/生产操作，不把源码、迁移或测试规格当作运行结果。
- 本轮未修改应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime、Provider、生产数据、环境变量或部署；无新增Owner裁决事项。

## 八、提交与回读要求

- 本批写入：本报告、策略总表四项16字段、progress、CURRENT、PLAN V5.37、AUTHORITY_INDEX当前导航指针。
- 同一main原子提交；提交后回读报告、CSV、progress、CURRENT、PLAN及AUTHORITY_INDEX。
- 回读核对：308项数据记录、39列、原始行序不变；四项16字段完整；步骤1.4累计221/308；断档17/39、剩余22；87项四字段全空；下一项STD-I10。
- 本报告不自引用提交SHA；提交SHA通过Git历史核验。
