# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百六十八批STD-I四项施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0；分支：main
- 执行计划：PLAN V5.35 §4.2第一阶段步骤1.4
- 起始main HEAD：884b0888c3d18302edde987eb65f670c577fab66
- 批次：第一百六十八批；按策略总表原始行序核验STD-I01（152）、STD-I02（153）、STD-I03（154）、STD-I04（155）。
- 批次性质：只读施工准入核验。未修改应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime、生产数据、环境变量或部署；未运行测试/E2E/生产操作。

## 一、当前断点与历史追溯

- PLAN V5.35 §4.3与CURRENT确认步骤1.4累计213/308，最近完成第一百六十七批STD-003/004/008。
- 39项历史断档矩阵第四批确认STD-I01—I04此前均无正式步骤1.4报告，策略表四个准入字段均为空；无正式跳过/不适用依据。
- 本批严格按策略总表原始行152—155执行，不按专业组列表重排，也不提前执行原始行180/181的STD-001/002。
- 本批完成后步骤1.4累计217/308；39项历史断档已补核验13项，剩余26项；策略表四字段全空能力由95项降为91项，其中26项属于剩余断档，另65项位于MOH-001及之后。剩余断档完成后再回到MOH-001（原始行245）。

## 二、固定入口与共享证据Blob SHA

| 来源 | Blob SHA | 本批用途 |
|---|---|---|
| AGENTS.md | 17de0608cfc2bc7a02c58dc2a0d6ea71dc660a0c | 仓库权威及执行边界 |
| PLAN.md | a8ea09650ced0e4dfe40fe7d85e28b52e7c79ae9 | V5.35；步骤1.4范围、原始顺序及V0.5执行方法 |
| AUTHORITY_INDEX.md | 9f40e0d0873e501288933d1cf3608959c2e94be3 | 权威导航；旧当前指针本批校正 |
| TASK_EXECUTION_PROTOCOL.md | de0c191c44877294e09977efef06fb0512f97a41 | V0.5读取、共享证据、原子提交和回读 |
| CURRENT.md | 7422c42f9de8be49fbf15116bb25823892e38f58 | 本批起始状态镜像 |
| progress.md | a3675f0d3c9b30c51e6cd5794ea465f29a812484 | 只回查本批ID、历史断档和最近断点 |
| 分类与能力完成标准 | 4b836b42fb8c56a93d17ea98d7611636c7466526 | V0.5；第五类及B线边界 |
| 唯一308项策略总表 | 1acb02fc591d69f96cd93a9d362fa0d1b04c8f31 | 原始行152—155；四准入字段原为空 |
| 39项历史追溯矩阵 | 6a3bd69f7802cde3ebb1dd81c3be77464c33ffb2 | 第四批STD-I01—I04；无步骤1.4跳过依据 |
| 第二步工程审计矩阵 | af0ac32e5f0c4933ac72cd8998d7d656a8775c10 | V5.04；L141—L144及原始FE/BE/DATA/E2E证据 |
| 第四步I-2 B3反向审查矩阵 | bdd530df8c8b7b4b175137dae7d7359f1bee4f26 | STD-I01—I04对应第16—19行；设计依据完整，I04已由独立复核修正为部分实现 |

## 三、设计依据与专业合同

| 来源 | Blob SHA | 适用内容 |
|---|---|---|
| B3全平台工程施工图册V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee | B3-CL-STUDIO-001；当前§3.3、附录C.1；§11.5.11.3 C认识阶段 |
| MHKA-02 | 1500c00e0084294b1c88f6ad867b9f56ce14cf7c | §15.3 Studio五阶段与单一中心舞台 |
| MHKA-03 | 337647e00de9d1e7927eb130bc16e4465eb3d4b3 | §4历史文化对象/关系/时间/空间语义 |
| Studio研究创作与作品交付技术规范 | 41784ec473d35c2e3ada2b451c1a37562a17993c | 正文V1.2；认识阶段、ClaimEvidenceTrace及回查边界 |
| 五母题深化UI施工图与数据生产需求 | 7e01aec6a0c20efe0cbbda6eb324c75b1bf4f4ae | V1.1；M1—M5认知问题、证据、反证与时空约束 |
| H1/H2/H3及组件合同 | 2f92da3bbdce5ae98fdd53980eb719e1bca25afb | H1证据检查；H2不得改写事实；H3不增加独立Gate |

B3 §11.5.11.3 C要求认识阶段呈现主张、证据关系、反证/解释边界、人物/事件/地点/时间关联、事实/解释/推测/未知类别、来源精确Revision、时间/空间范围及A/B方向比较。设计依据完整；本批不重开B3、不补图、不修改MHKA或专业合同。

## 四、当前main工程证据

| 文件 | Blob SHA | 核验事实 |
|---|---|---|
| apps/web/app/studio/StudioWorkbench.tsx | 68369dce2026a6d193e994c1450b97eb5f8b9007 | 认识阶段L2006—L2058呈现研究回执材料、缺口、项目/任务/证据边界和方向采纳状态；L2042—L2043明确持久化Claim读取链NOT_CONNECTED |
| apps/web/lib/studio-director.ts | 9255fb5db8b26596b04df3bdd04be5a323684db3 | 有项目研究材料读取、source snapshot及A/B方案/facts/finding持久化；不等于统一Claim/World/Finding认识读模型 |
| apps/web/app/api/studio/director-plans/route.ts | 0068479978294530389c254bfa7271abdef87f35 | 已有Session、Project/Delegation绑定和方案服务入口；不证明Claim图读取接通 |
| apps/web/lib/studio-research.ts | f0cdf9f3537be2b035af1b469ffbae58a1333a29 | 研究材料epistemic字段与研究事件/回执处理存在 |
| apps/web/lib/relation-edge-evidence.ts | 7ddb9164301ff8e2d09d37541d36c6bd51cd7620 | 缺少逐边证据字段的关系字符串被标记UNVERIFIED_STRING_EDGE |
| packages/data-access/src/evidence-bridge-repository.mjs | fe5de842b9c0fb24dcb10b2ff237e89e633494dd | 存在受控原件/证据桥接与精确定位能力，不等于Studio关系图闭环 |
| supabase/migrations/20261102105810_mab_studio_assets.sql | 09dff5192c36fee5648c5006c923f428f3e0fac3 | 既有studio.asset_revisions及epistemic_class/validation类别定义 |
| supabase/migrations/20261102145410_mab_m2_evidence_bridge.sql | 2026eee38c139d2befc22904e12b7d1726b1a65f | 既有Claim修订级证据关联底座；迁移存在不等于生产已应用或本批获迁移授权 |
| apps/web/lib/spatial-evidence-view.ts | 24f8a7b4c4adf6b7eaf7b9686fa1e9350bdd609e | 空间视图模型保留版本未固定、适用性缺失、权利/资格未验证及几何未实现状态 |
| packages/data-access/src/historical-space-evidence-repository.mjs | ac6a24c522a231838e02b7d6fce70d7095c6ddbb | 既有历史空间证据只读Repository；空间主张与几何分离，几何不可渲染 |
| apps/web/app/api/explore/spatial/route.ts | 19124b16f255e4f94f9e213fd6173afc74f8c378 | API-018为EXP空间证据读取入口，带Session校验；未证明Studio已消费 |

## 五、逐项施工准入结论

### STD-I01｜当前认识总览

- **继承分类：** 第五类；FE/BE/DATA均部分实现，E2E无法验证；G229 G_HOLD、A_G待核实。
- **核验事实：** Studio认识页展示研究回执材料、缺口、项目/任务边界及导演方向采纳状态；页面明确Claim读取NOT_CONNECTED。studio-director已有项目材料快照及DirectorPlan A/B/facts/finding持久化，但不是统一Claim/World/Finding投影。既有ClaimRevision/Evidence真源可复用，不应重建认识引擎。
- **准入结论：** ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION。
- **准入范围：** 复用既有Project、ResearchTask、DirectorPlan、ClaimRevision、Evidence和Source真源，补齐Studio项目范围当前认识只读投影及刷新回读；呈现主张/证据/解释边界、对象与精确Revision、来源和缺口。不新增知识真源、研究引擎或第二套DirectorPlan。
- **限制：** G229 G_HOLD；A_G依赖待核实；真实Owner研究→认识→Claim/证据总览→刷新恢复E2E未验证。

### STD-I02｜历史事实与解释区分

- **继承分类：** 第五类；FE/BE/DATA均部分实现，E2E无法验证；G229 G_HOLD、A_G待核实。
- **核验事实：** Studio材料卡显示snippet、认识状态、材料关系、来源、纪年和反证/限制提示，但不足以完整区分材料原文、观察、历史世界主张、人文解释、推断和假设。studio.asset_revisions已有epistemic_class/validation类别；ClaimRevision及Evidence Bridge具备精确修订级证据关联，但Studio分类投影未闭合。H1/H2生成内容不自动成为史实或知识资格。
- **准入结论：** ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION。
- **准入范围：** 复用epistemic_class/validation、ClaimRevision及Evidence Bridge，补齐材料原文、观察、Claim、Hypothesis、Editorial、Qualified L-ref等类别的版本化投影，并呈现来源/精确Revision、支持/反证与未知状态。不新建事实库。
- **限制：** G229 G_HOLD；A_G待核实；E2E未验证。既有类别枚举不等于Studio分类审查闭环。

### STD-I03｜关系与变化梳理

- **继承分类：** 第五类；FE/BE/DATA均部分实现，E2E无法验证；G229 G_HOLD、A_G待核实。
- **核验事实：** Studio无项目范围关系网络、关系方向、有效时期及变化视图。relation-edge-evidence将缺少证据字段的关系字符串标记为UNVERIFIED_STRING_EDGE；Evidence Bridge支持精确ClaimRevision，world.claim_evidence_links保存修订级证据关联，但Studio项目级关系图/变化查询未接通。
- **准入结论：** ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION。
- **准入范围：** 复用World/RelationClaim/ClaimRevision/Evidence及关系边规则，补齐项目范围关系与变化只读视图；按两端typed refs、精确Revision、relation_type/方向、provenance、有效时期及支持/反证状态呈现。缺字段保持UNKNOWN/DEFER；不新增第二关系知识库。
- **限制：** G229 G_HOLD；A_G待核实；E2E未验证。关系解析器不等于关系资格验证。

### STD-I04｜时空演变分析

- **继承分类：** 第五类；FE未实现、BE/DATA部分实现，E2E无法验证；I-2独立复核已将初轮“未实现”修正为“部分实现”，本批继承修正后的事实。
- **核验事实：** Studio认识阶段没有纵向时间轴、跨地域比较、同时代事件对照或时空分析入口。spatial-evidence-view、历史空间证据Repository/API-018存在，但API-018属于EXP读取路径，未证明Studio已消费。空间模型区分文字位置、空间关系与几何主张；几何不可渲染，几何验证/地图投影NOT_IMPLEMENTED，PostGIS未安装。
- **准入结论：** ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION。
- **准入范围：** 复用world.historical_space_claims、既有历史空间证据Repository/API-018及spatial-evidence-view，补齐Studio认识阶段纵向演变、跨地域联系、同时代比较和证据适用性缺口呈现。严格区分文字位置、空间关系与几何主张；不把未验证几何渲染为历史地图，不重建GIS/World底座。
- **限制：** G229 G_HOLD；A_G待核实；E2E未验证；PostGIS未安装，几何验证/重建未实现，权利/资格/空间适用性未验证。API-018现为EXP入口，Studio接入仍是实际缺口。

## 六、策略总表登记

仅更新STD-I01—I04四项各自四个步骤1.4字段，共16个单元格。308项数据记录、39列、唯一ID、原始顺序、分类、FE/BE/DATA/E2E、来源和依赖等其他字段保持不变。

| 能力 | 步骤1.4准入状态 | 准入范围摘要 | 保留限制 |
|---|---|---|---|
| STD-I01 | ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION | 当前认识只读投影；复用Claim/Source/Evidence/DirectorPlan真源 | G229 G_HOLD；A_G待核实；E2E未验证 |
| STD-I02 | ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION | 认识类别版本化投影；复用epistemic_class/ClaimRevision/Evidence Bridge | 不将模型建议升格为史实；G229/A_G/E2E限制保留 |
| STD-I03 | ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION | 项目范围关系与变化视图；逐边精确证据和版本引用 | 缺证关系UNKNOWN/DEFER；G229/A_G/E2E限制保留 |
| STD-I04 | ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION | Studio时空演变/跨地域/同时代比较接续；复用既有空间证据真源 | 几何不可渲染；PostGIS/验证未具备；G229/A_G/E2E限制保留 |

本批只形成第一阶段步骤1.4准入结论，不表示第二阶段实际代码施工已完成，不表示CAPABILITY_COMPLETE、生产PASS、G0—G5签发或Owner验收。任何Schema/权限/迁移/Runtime等受控动作仍须对应专项授权。

## 七、顺序与限制

- 本批顺序：STD-I01（152）→ STD-I02（153）→ STD-I03（154）→ STD-I04（155）。
- 下一项：STD-I05（原始行156）；剩余26项断档完成后再回到MOH-001（原始行245）。不得按专业分组跨越原始行序，不提前执行STD-001/002（原始行180/181）。
- 四项A_G依赖均未建立可验证关系；保持待核实，不得认定无依赖。
- G229 G_HOLD保留；不解除HOLD/DEFER/NOT_VERIFIED/NOT_RUN或专业Gate限制。
- E2E无法验证；本轮未运行测试/E2E/生产操作，不把源码、迁移或测试规格当作运行结果。
- 本轮未修改应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime、Provider、生产数据、环境变量或部署；无新增Owner裁决事项。

## 八、提交与回读要求

- 本批写入：本报告、策略总表四项16字段、progress、CURRENT、PLAN V5.36、AUTHORITY_INDEX当前导航指针。
- 同一main原子提交；提交后回读报告、CSV、progress、CURRENT、PLAN及AUTHORITY_INDEX。
- 回读核对：308项数据记录、39列、原始行序不变；四项16字段完整；步骤1.4累计217/308；断档13/39、剩余26；91项四字段全空；下一项STD-I05。
- 本报告不自引用提交SHA；提交SHA通过Git历史核验。
