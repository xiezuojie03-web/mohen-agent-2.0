# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百七十一批STD-C02/C03/C05三项施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0；分支：main
- 执行计划：PLAN V5.38 §4.2第一阶段步骤1.4
- 起始main HEAD：53b4c700722d56814d6a27be8f57136b69df4d0d
- 批次：第一百七十一批；按策略总表原始行序核验STD-C02（161）、STD-C03（162）、STD-C05（163）。
- 批次性质：只读施工准入核验。未修改应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime、Provider配置、生产数据、环境变量或部署；未运行测试/E2E/生产操作。

## 一、当前断点与历史追溯

- PLAN V5.38与CURRENT确认步骤1.4累计222/308；最近完成第一百七十批STD-I10。
- 39项历史断档矩阵第六批包含C01—C05；本批严格按唯一策略表原始行序先执行C02（161）、C03（162）、C05（163）。C01/C04虽属同一专业域，但其策略表原始位置在后续行，不得为凑专业批次提前执行。
- 三项策略表四个步骤1.4字段此前均为空，无正式步骤1.4报告或跳过/不适用裁决。
- 本批完成后步骤1.4累计225/308；39项历史断档已补核验21项，剩余18项；策略表四字段全空能力由86项降为83项，其中18项属于剩余断档，另65项位于MOH-001及之后。

## 二、固定入口与共享证据Blob SHA

| 来源 | Blob SHA | 本批用途 |
|---|---|---|
| PLAN.md | d33d2cb265c6b9456a1a23bd5a3484c25f6ff613 | V5.38；步骤1.4范围、顺序及V0.5方法 |
| CURRENT.md | 731b755479140dccd3dbc0767eba87feee8e1dd1 | 本批起始断点 |
| AUTHORITY_INDEX.md | b01acb65b0fe5fe9f77432719af406d43197a075 | 权威导航 |
| progress.md | d66ed7c00bfd60a8e5bc0275189fa5d4b5374ae0 | 历史断档和前序批次记录 |
| 唯一308项策略总表 | 402731cf344ab6f62746829d7b99f0245ce8134e | 原始行161—163；四准入字段原为空 |
| 39项历史追溯矩阵 | 6a3bd69f7802cde3ebb1dd81c3be77464c33ffb2 | 第六批C01—C05；无步骤1.4跳过依据 |
| 第二步工程审计矩阵 | af0ac32e5f0c4933ac72cd8998d7d656a8775c10 | C02/C03/C05原始FE/BE/DATA/E2E证据 |
| 第四步I-2 B3反向审查矩阵 | bdd530df8c8b7b4b175137dae7d7359f1bee4f26 | 三项设计依据完整及独立审查结论 |
| B3全平台工程施工图册V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee | §11.5.4—11.5.5、§11.5.11.3 C/D |
| H1/H2/H3与组件合同 | 2f92da3bbdce5ae98fdd53980eb719e1bca25afb | H2七项导演判断、H3协同及验证边界 |
| MHKA-04 | 1adfc849a2643deea5bf4bbf6c76464808df9a83 | Agent/专业能力及H1/H2方法职责 |
| Experience Contract V2.2 | 9d001366ffaf8a262abc7883cc5885e0e15bc495 | 双组件、Visual Stage与Evidence on Demand；合同状态TARGET_NOT_APPLIED，不作为运行证据 |

## 三、当前main工程证据

| 文件 | Blob SHA | 核验事实 |
|---|---|---|
| apps/web/app/studio/StudioWorkbench.tsx | 68369dce2026a6d193e994c1450b97eb5f8b9007 | L2101—L2159并列A/B方案并提供预览/采纳/取消/改选；L2230—L2377提供首个beat文字预览及五个面板 |
| apps/web/lib/studio-creation.ts | 56e4c25b823d3b06aee24523db0831c1a4360091 | L157—L184只校验A/B方案基本结构；L163—L184 H2要求D1—D7取舍，但输出为angle/points/cover/motif及2—3条directorDecisions；L260—L303由beats形成故事结构/旁白并生成画面风格/音乐说明 |
| apps/web/lib/studio-director.ts | 9255fb5db8b26596b04df3bdd04be5a323684db3 | L136—L168读取DirectorPlan、选择A/B并保存selected/beats；未见独立比较评分/差异服务 |
| apps/web/app/api/studio/director-plans/[id]/panels/route.ts | c616d45346647bba013314d1ae73a74abd7327ab | panels API按项目/委托/来源生成授权grant；受控Provider授权不能被本批步骤1.4准入替代 |
| supabase/migrations/202610280930_director_plans.sql | 8e69144acc6baed3aa88ae448bbdfc601ceb9e80 | public.director_plans保存plan_a/plan_b/facts/selected/beats |
| supabase/migrations/20261114150000_mab_m5_st07_work_revision.sql | d269d95fe441d4c9652ad3a3b9ed3aaf59013540 | studio.work_revisions为私有修订层，绑定Project/DirectorPlan及来源/World依赖；不是第二正式正文真源 |

## 四、逐项施工准入结论

### STD-C02｜导演方案比较

- **继承分类：** 第五类；FE/BE/DATA部分实现，E2E无法验证。
- **核验事实：** Studio已有A/B方案同字段并列、预览、采纳、取消比较、改选及返回研究补证；DirectorPlan双方案及selected持久化存在。但当前比较主要围绕angle/points/motif/cover/directorDecisions，缺少目标受众、证据边界、制作成本/约束、风险及优势/代价等更完整维度。比较主要由前端展示两套JSON，未见独立比较评分、差异解释或约束一致性服务；数据层无比较快照、逐维差异、Owner比较意见及比较修订历史。
- **准入结论：** ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION。
- **准入范围：** 复用DirectorPlan双方案、共同facts/finding、研究快照与现有选择服务，补齐A/B导演方案多维比较：目标受众、证据边界、叙事差异、制作约束/成本、风险、优势与代价；清楚区分导演方案比较与历史替代解释比较。保留现有方案生成/选择真源，不重复建设方案生成链。
- **限制：** G229 G_HOLD；A_G待核实；E2E未验证。新增比较持久化结构或权限须另行授权。

### STD-C03｜H2导演判断

- **继承分类：** 第五类；FE/BE/DATA部分实现，E2E无法验证。
- **核验事实：** H2提示要求A/B差异来自D1—D7导演取舍；现有DirectorPlan仅以2—3条directorDecisions字符串承载取舍。validPlan只校验angle/points/cover/motif/directorDecisions基本结构，未见七项判断逐项完整性、证据依据、冲突约束、Owner裁决和修订历史。
- **准入结论：** ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION。
- **准入范围：** 复用H1/H2及DirectorPlan JSON，补齐D1—D7七项导演判断结构化呈现/校验/证据约束：作品承诺与发现选择、入口与钩子、展开顺序、情绪节奏、声画调度、收束、方案比较与修改；逐项呈现理由、支持素材/证据引用、适用范围、风险与限制，并保留用户审查/回退。不得修改历史事实、正式L对象或G资格，不重建H2引擎。
- **限制：** G229 G_HOLD；A_G待核实；E2E未验证。新增Schema/表/权限/迁移须另行授权。

### STD-C05｜视觉叙事舞台

- **继承分类：** 第五类；FE/BE/DATA部分实现，E2E无法验证。
- **核验事实：** 当前主预览只显示beats[0]的文字/画面描述；五个面板分别为节拍章节、故事结构、画面风格、文字旁白和音乐说明。故事结构/旁白由beats提炼，画面风格/音乐说明由受控H2调用生成；未见地图、原件、时空变化、互动状态及多镜头连续编排为统一运行舞台的完整服务。studio.work_revisions有私有作品修订、beats、source_and_rights_refs及依赖引用；正式作品正文仍须以publication.work_revisions为真源。
- **准入结论：** ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION。
- **准入范围：** 在既有Studio创作舞台上接续真实Work/Beat/WorkRevision与合法媒资/来源/权利引用，补齐多节拍视觉舞台预览及地图/时间/原件/互动等有证据的场景呈现；复用现有故事结构、画面风格、旁白/音乐说明和作品修订链。正式作品正文仍以publication.work_revisions为真源，studio.work_revisions只作既有私有封套/关联，不建立第二正文真源。
- **限制：** G229 G_HOLD；A_G待核实；E2E未验证。语音/音乐/外部Provider调用、真实媒体生成和任何新增Schema/Storage/权限/迁移须另行专项授权；本轮不执行。

## 五、策略总表登记

仅更新STD-C02/C03/C05三项各自四个步骤1.4字段，共12个单元格。308项数据记录、39列、唯一ID、原始顺序、分类、FE/BE/DATA/E2E、来源和依赖等其他字段保持不变。

| 能力 | 步骤1.4准入状态 | 准入范围摘要 | 保留限制 |
|---|---|---|---|
| STD-C02 | ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION | 复用A/B DirectorPlan，补齐多维比较与差异/代价/风险说明 | 不重复方案生成链；新增持久化另行授权 |
| STD-C03 | ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION | H2 D1—D7结构化判断、证据约束与用户审查 | 不改史实/L/G资格；新增Schema另行授权 |
| STD-C05 | ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION | 接续多节拍视觉舞台与合法媒资/时空证据 | 正式正文真源不变；Provider/媒体/Storage另行授权 |

本批只形成步骤1.4准入结论，不表示代码施工完成、生产PASS、G0—G5签发或Owner验收。

## 六、顺序与限制

- 本批顺序：STD-C02（161）→ STD-C03（162）→ STD-C05（163）。
- 下一项：STD-C08（策略总表原始行164）。C01/C04按其实际原始行位置后续执行，不因第六批专业分组而提前。
- 本批后步骤1.4累计225/308；39项历史断档已补核验21项，剩余18项；策略表83项四字段全空，其中18项为剩余断档，另65项位于MOH-001及之后。
- 三项A_G依赖均未建立可验证关系；保持待核实，不得认定无依赖。
- G229 G_HOLD保留；E2E无法验证；不解除HOLD/DEFER/NOT_VERIFIED/NOT_RUN或专业Gate限制。
- 本轮未运行测试/E2E/生产操作，未修改应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime、Provider配置、生产数据、环境变量或部署；无新增Owner裁决事项。

## 七、提交与回读

- 本批写入：本报告、策略总表三项12字段、progress、CURRENT、PLAN V5.39、AUTHORITY_INDEX。
- 同一main原子提交；提交后回读报告、CSV、progress、CURRENT、PLAN及AUTHORITY_INDEX。
- 回读核对：308项数据记录、39列、原始行序不变；三项12字段完整；步骤1.4累计225/308；断档21/39、剩余18；83项四字段全空；下一项STD-C08。
- 本报告不自引用提交SHA；提交SHA通过Git历史核验。
