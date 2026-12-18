# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百七十二批STD-C08/C10/C12/C14四项施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0；分支：main
- 执行计划：PLAN V5.39 §4.2第一阶段步骤1.4
- 起始main HEAD：be63a620ec75b3357a45f0e4aff4a2ba37b3107c
- 批次：第一百七十二批；按策略总表原始行序核验STD-C08（164）、STD-C10（165）、STD-C12（166）、STD-C14（167）。
- 批次性质：只读施工准入核验。未修改应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime、Provider配置、生产数据、环境变量或部署；未运行测试/E2E/生产操作。

## 一、断点与历史追溯

- PLAN V5.39与CURRENT确认步骤1.4累计225/308；最近完成第一百七十一批STD-C02/C03/C05。
- 39项历史断档追溯矩阵第七批、第八批分别包含C08/C10与C12/C14；四项均无正式步骤1.4报告，策略表四个准入字段均为空，无跳过/不适用裁决。
- 本批按策略表原始行164—167顺序执行；不因第七/第八批专业分组而跨越原始顺序。
- 本批完成后步骤1.4累计229/308；39项历史断档已补核验25项，剩余14项；策略表四字段全空能力由83项降为79项，其中14项属于剩余断档，另65项位于MOH-001及之后。

## 二、固定入口与共享证据Blob SHA

| 来源 | Blob SHA | 本批用途 |
|---|---|---|
| PLAN.md | a00fbfe887f619dc5493a0fc441f2c122a720951 | V5.39；步骤1.4范围、顺序及V0.5方法 |
| CURRENT.md | 743b8f22b2b46e6b73d3072ad1a2fabd825b455a | 本批起始断点 |
| AUTHORITY_INDEX.md | 2aca52d8114db506c2c830d7c898f76364530888 | 权威导航 |
| progress.md | f6e034b6e83a131f6364633c83600e8cc426f927 | 第七/第八批历史及前序记录 |
| 唯一308项策略总表 | 5285921abc2badcb3333c131c9c91788bc37e09c | 原始行164—167；四准入字段原为空 |
| 39项历史追溯矩阵 | 6a3bd69f7802cde3ebb1dd81c3be77464c33ffb2 | 第七批C08/C10、第八批C12/C14 |
| 第二步工程审计矩阵 | af0ac32e5f0c4933ac72cd8998d7d656a8775c10 | 四项原始FE/BE/DATA/E2E证据 |
| 第四步I-2 B3反向审查矩阵 | bdd530df8c8b7b4b175137dae7d7359f1bee4f26 | 四项设计依据完整及独立审查结论 |
| B3全平台工程施工图册V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee | §11.5.3—11.5.8、§11.5.11.3 C/D |
| KALC D00—D05知识资产生命周期合同 | ea96bd0c5519e2f2dd0470f67daf841489ea44d7 | 研究资产、WorkRevision、来源/权利及正式知识资格边界 |
| API_TOOL_CONTRACT | f21fdd2c134726bda7adfae4b25fd6a183438942 | §10.3；修订/比较接口语义参照 |
| Experience Contract V2.2 | 9d001366ffaf8a262abc7883cc5885e0e15bc495 | Evidence on Demand与双组件设计语义；TARGET_NOT_APPLIED，不作为运行证据 |

## 三、当前main工程证据

| 文件 | Blob SHA | 核验事实 |
|---|---|---|
| apps/web/app/studio/StudioWorkbench.tsx | 68369dce2026a6d193e994c1450b97eb5f8b9007 | L2410—L2456提供历史版本列表和bodyText新增/删除行差异；L2458—L2473是整段正文编辑保存；L2667—L2676明确13类资产抽屉只读投影未接入 |
| apps/web/app/api/studio/works/[id]/rewrite-beat/route.ts | 809630bef4547f33f3764c0866e276870f141384 | 接收expected_revision_no与beat_diff结构化patch，执行reviseBeat/CAS；未接自然语言意图与选区预览 |
| apps/web/app/api/studio/works/[id]/rewrite-decisions/route.ts | ebcb47ffd1da6b9faf6e408cf6a4b773981170f6 | accept仅返回kept:true；reject通过forkWorkRevision新建回退草稿；无暂缓/调整/决策持久化 |
| apps/web/app/api/studio/works/[id]/revisions/route.ts | 2d52f4f321306aba0dc551bb84f5ecc8c5f84a31 | 保存不可变WorkRevision，带Session、CAS与权利确认 |
| apps/web/lib/publication.ts | 324e529f98f4d121082eba9b9b2f0e34ff9d9a83 | reviseBeat通过expectedRevisionNo校验并生成新不可变修订；forkWorkRevision保留原历史，不回改源修订 |
| apps/web/app/api/studio/assets/route.ts | 3e2720d3648262b4fb322f1cfd5ffd7c409220b8 | 项目范围资产列表/历史/引用报告/使用事件及精确revision读取；Session与no-store |
| apps/web/lib/studio-assets.ts | 9e8d3378554833c881e1e4f5e31cc275a0b2e937 | Studio资产服务入口与受控错误映射 |
| packages/data-access/src/studio-asset-repository.mjs | ba22cff59f0da30ebebe5cf904586230bcbdc65b | 13类资产、不可变修订、来源/依赖引用、权利、validation、access/freshness及引用/使用事件 |
| supabase/migrations/202610280900_publication_work_revisions.sql | f0397b2f231eee90c0ed8c3c2a5b3680817653e7 | publication正式作品修订及发布指针真源 |
| supabase/migrations/20261114150000_mab_m5_st07_work_revision.sql | d269d95fe441d4c9652ad3a3b9ed3aaf59013540 | studio私有WorkRevision封套、CAS、来源/World依赖；不替代正式作品真源 |
| supabase/migrations/20261102105810_mab_studio_assets.sql | 09dff5192c36fee5648c5006c923f428f3e0fac3 | studio.asset_heads/asset_revisions研究资产真源，和作品修订分表 |

## 四、逐项施工准入结论

### STD-C08｜局部定向修改

- **继承分类：** 第五类；FE/BE/DATA部分实现，E2E无法验证。
- **核验事实：** Studio仅有整段正文编辑保存；rewrite-beat API注释称“自然语言局部改稿”，但实际只接收beat_diff数组与expected_revision_no。reviseBeat按节拍index及字段白名单校验，CAS成功后生成新不可变修订。未见自然语言意图解析、目标段落/镜头选区、局部建议预览及用户确认的完整入口。
- **准入结论：** ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION。
- **准入范围：** 复用reviseBeat、WorkRevision及CAS不可变修订链，补齐Studio选区/目标节拍定位、自然语言修改意图、局部结果预览、未选内容保持不变的核验和用户确认；结构化beat_diff作为受控执行输入，不另建改稿存储。
- **限制：** G229 G_HOLD；A_G待核实；E2E未验证。新增Schema/Migration/RLS/GRANT/Runtime等须另行授权。

### STD-C10｜修改方案采纳或拒绝

- **继承分类：** 第五类；FE/BE/DATA部分实现，E2E无法验证。
- **核验事实：** Studio可编辑正文、保存新版本和恢复历史版本，但未见对Agent局部修改建议的采纳/暂缓/调整/拒绝及理由审查入口。rewrite-decisions API的accept仅返回kept:true，不追加决策记录；reject通过forkWorkRevision生成新草稿，既有修订不回改。没有暂缓/调整及决策历史持久化证据。
- **准入结论：** ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION。
- **准入范围：** 复用WorkRevision/fork机制，补齐对精确局部修改提案的采纳、暂缓、调整、拒绝及理由留痕；决策必须绑定提案/基准Revision/新Revision，拒绝不得回改历史版本，使用现有不可变修订链，不另建版本库。
- **限制：** G229 G_HOLD；A_G待核实；E2E未验证。若现有WorkRevision/事件模型不能承载，新增Schema/Migration须另行授权。

### STD-C12｜版本比较

- **继承分类：** 第五类；FE/BE部分实现、DATA已实现，E2E无法验证。
- **核验事实：** Studio已有历史修订列表和正文新增/删除行差异；比较逻辑由前端diffLines对bodyText计算。未展示beats结构/顺序/时码、导演方案、媒资/权利、来源和证据依赖或综合变更影响；未见后端统一结构化比较服务。publication.work_revisions和studio.work_revisions保存不可变历史，可复用。
- **准入结论：** ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION。
- **准入范围：** 复用publication.work_revisions与studio.work_revisions既有不可变历史及当前diffLines，补齐多维版本比较：正文、beats/顺序/时码、导演方案、媒资、来源/权利、证据依赖和变更影响；精确标记比较基准Revision与当前Revision，不另建版本历史。
- **限制：** G229 G_HOLD；A_G待核实；E2E未验证。

### STD-C14｜作品与研究资产分离

- **继承分类：** 第五类；FE/BE部分实现、DATA已实现，E2E无法验证。
- **核验事实：** 数据层已有studio.asset_heads/asset_revisions研究资产，studio.work_revisions私有修订封套，publication.work_revisions正式作品修订，G0—G5资格独立。Studio资产抽屉明确声明只读投影未接入、不列资产条目；/api/studio/assets及studio-asset-repository具备项目范围资产列表、修订、引用报告、使用事件和权利/validation字段，但未证明前端消费。
- **准入结论：** ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION。
- **准入范围：** 接通现有Studio资产抽屉项目范围只读投影，呈现13类研究资产的asset_id/revision、epistemic_class、来源/依赖引用、rights/validation/access/freshness状态，并显示与DirectorPlan、WorkRevision、正式知识资格的明确引用关系。继续保持research asset、Studio私有修订封套、publication正式作品修订及L/G知识资格四类真源分离，不合并、不重建资产模型。
- **限制：** G229 G_HOLD；A_G待核实；E2E未验证。资产存储不授予知识资格或发布资格；新增Schema/Migration/RLS/GRANT/Storage等须另行授权。

## 五、策略总表登记

仅更新STD-C08/C10/C12/C14四项各自四个步骤1.4字段，共16个单元格。308项数据记录、39列、唯一ID、原始顺序、分类、FE/BE/DATA/E2E、来源和依赖等其他字段保持不变。

| 能力 | 步骤1.4准入状态 | 准入范围摘要 | 保留限制 |
|---|---|---|---|
| STD-C08 | ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION | 复用reviseBeat/WorkRevision/CAS，补齐选区、意图、局部预览与确认 | 不另建改稿存储；G229/A_G/E2E限制保留 |
| STD-C10 | ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION | 补齐精确提案采纳/暂缓/调整/拒绝及理由留痕 | 现有事件不足时新Schema另行授权 |
| STD-C12 | ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION | 复用不可变版本，补齐正文/节拍/素材/权利/证据多维比较 | 不另建版本历史 |
| STD-C14 | ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION | 接通研究资产只读抽屉并展示跨对象引用 | 保持研究资产/作品/知识资格真源分离 |

本批只形成步骤1.4准入结论，不表示代码施工完成、生产PASS、G0—G5签发或Owner验收。

## 六、顺序与限制

- 本批顺序：STD-C08（164）→ STD-C10（165）→ STD-C12（166）→ STD-C14（167）。
- 下一项：STD-D02（策略总表原始行168）。C07/C11/C01/C04按其真实原始行序后续执行，不为专业分组提前。
- 本批后步骤1.4累计229/308；39项历史断档已补核验25项，剩余14项；策略表79项四字段全空，其中14项为剩余断档，另65项位于MOH-001及之后。
- 四项A_G依赖均未建立可验证关系；保持待核实，不得认定无依赖。
- G229 G_HOLD保留；E2E无法验证；不解除HOLD/DEFER/NOT_VERIFIED/NOT_RUN或专业Gate限制。
- 本轮未运行测试/E2E/生产操作，未修改应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime、Provider配置、生产数据、环境变量或部署；无新增Owner裁决事项。

## 七、提交与回读

- 本批写入：本报告、策略总表四项16字段、progress、CURRENT、PLAN V5.40、AUTHORITY_INDEX。
- 同一main原子提交；提交后回读报告、CSV、progress、CURRENT、PLAN及AUTHORITY_INDEX。
- 回读核对：308项数据记录、39列、原始行序不变；四项16字段完整；步骤1.4累计229/308；断档25/39、剩余14；79项四字段全空；下一项STD-D02。
- 本报告不自引用提交SHA；提交SHA通过Git历史核验。
