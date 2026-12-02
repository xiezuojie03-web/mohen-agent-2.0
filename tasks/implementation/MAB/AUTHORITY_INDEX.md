# 墨痕 MAB｜权威决策与任务输入索引

> 文件身份：本文件是正式任务的强制导航索引，不是独立设计权威、施工计划或Owner裁决。每次任务必须完整读取本索引，再按任务路线回到原始正式来源读取指定内容。索引不得复制来源全文；来源变化时必须同步核对本索引。

## 1. 全局权威入口

| 类别 | 权威来源 | 读取原则 |
|---|---|---|
| 施工顺序、范围、依赖、阶段门、准入/准出与验收 | `tasks/implementation/MAB/PLAN.md` | 每次任务完整读取 |
| 仓库规则与强制读取顺序 | `AGENTS.md` | 每次任务完整读取 |
| 当前真实状态 | `CURRENT.md` | 每次读取顶部状态摘要及当前活动阶段/任务状态块；其他专项状态按任务路线定向读取 |
| 读取、执行、冲突与证据标准 | `tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md` | 每次任务完整读取 |
| 过程回执 | `tasks/implementation/MAB/progress.md` | 只回查当前任务相关记录 |
| 专业设计权威 | `governance/mhka/MHKA-00_Governance_Charter.md` 至 `MHKA-05_Software_Engineering_and_Operations.md` | 按当前任务路线指定主题/章节读取，不默认通读六份 |
| M5/D-L-G/身份权限/发布等专业合同 | PLAN、阶段B报告及各合同正式文件 | 按Mapping ID和本索引路线定向读取完整相关条款 |

## 2. 必须跨任务继承的稳定决策

| 决策ID | 稳定决策 | 原始权威来源 | 必须继承的任务 |
|---|---|---|---|
| PDW-CHAIN-01 | PDW-00—PDW-06为七个正式工作包，按唯一顺序递进；PDW-06是在PDW-05推进过程中后续增补并正式纳入，不是附属任务 | PLAN §6；阶段B总报告V1.1 §B0.3 | 所有阶段B/C；涉及全平台设计的后续任务 |
| PDW-PROTOTYPE-01 | PDW-00—PDW-06的HTML原型是递进继承、叠加和校准链；前序HTML仅作阶段参考与溯源 | PLAN §6；阶段B总报告V1.1 §B0.3 | 所有阶段B/C及全平台设计/工程映射任务 |
| PDW-R4-01 | PDW-06 R4是唯一当前完整全平台整合HTML原型；PDW-05 V1.1仅为其直接历史父原型 | 阶段B总报告V1.1 §B0.3；PDW-06正式入口§2/§4—§7；R4/R5报告 | 所有阶段B/C；涉及全平台设计基线的任务 |
| PDW-SPECIAL-01 | 七个工作包各自最新正式签收成果继续承担专项独有行为、状态、数据/权限、跨面交接、工程映射、依赖和HOLD/DEFER责任；R4不取代专项成果 | 阶段B总报告V1.1 §B0.3及§2；各PDW正式入口/关闭报告 | 所有阶段B/C；涉及对应工作面的任务 |
| MAB-REPORT-01 | 阶段B唯一连续更新成果权威总报告为《墨痕_全平台统一工程交接审查与实施基线》V1.1；B0—B5成果连续回写该报告，不另建平行子阶段总报告 | PLAN §7.1.1；阶段B总报告V1.1；阶段B报告治理标准 | B0—B5 |
| MAB-B3R-01 | B3-R是B3前置阶段，负责设计权威一致性审查、必要设计修订和Owner正式裁决；B3必须继承B3-R最终批准依据重新完成施工图交付 | PLAN §7.1 B3-R/B3条款；阶段B总报告V1.1的B3-R成果章节（完成后） | B3-R、B3、B4、B5 |
| MAB-B3-DRAFT-01 | 现有B3施工图册V1.0是初版成果和B3-R审查输入，不是最终施工基线；B3-R后由B3继承性修订并形成最终施工图册 | PLAN §7.1 B3-R/B3；B3施工图册V1.0 §0/§10 | B3-R、B3、B4、B5 |
| MAB-STAGE-C-01 | 阶段C必须等待B0—B5全部完成、阶段B总报告Owner签署，并另获Owner独立启动授权 | PLAN §7.1 B5、§7.2 | B5及所有阶段C任务 |
| MAB-ENG01-HIST-01 | 仓库内MAB-ENG-01增量交接书是2026-11-02历史快照，不是当前任务书或独立权威；未被现行权威正式承接的旧约束不自动生效 | PLAN §0.4；AGENTS §3；`tasks/implementation/MAB/inputs/MAB-ENG-01_Codex_工程施工增量交接书_20261102.md` | 所有MAB任务；尤其B3-R/B3 |

## 3. PDW专项责任来源目录

以下来源用于定位专项责任，不构成七套并列全平台原型。实际任务只读取本轮Mapping/决策所涉及的专项章节；若索引或Mapping未指出章节，先回到阶段B报告对应Mapping行定位，再读取原文。

| 工作包 | 当前正式入口 | 记录Blob SHA（涉及该来源时复核） | 专项责任摘要 |
|---|---|---|---|
| PDW-00 | `tasks/implementation/PDW/PDW-00_全平台统一体验底座设计补强正式入口_V0.1.md` | `07b72d3ec958c2b569450212c8c51a65f88c142d` | 全局墨痕、导航、页尾、移动端、Token、用户控制 |
| PDW-01 | `tasks/implementation/PDW/PDW-01_HOME_CEI工程衔接入口与审查报告_V0.1.md` | `5e9fc3d0cf07734751d689bb90d54283a62da588` | HOME发现、策展、数据资格、EXP交接和返回锚点 |
| PDW-02 | `tasks/implementation/PDW/PDW-02_Studio工作空间重构正式入口_V0.1.md` | `d56683fae964e80aadcb9b4e6d8e6c16b2fa71a7` | Studio U0—U4、双组件、研究/证据/资产/作品修订 |
| PDW-03 | `tasks/implementation/PDW/PDW-03_EXP完整探索体验设计与真实主题双组件验证正式入口_V0.1.md` | `f8c27ff3402e8149b42f1b8e280e11e28da48eeb` | 探索导演、Candidate、Focus/Claim/Source、Trail/Branch、UNKNOWN、持久化和返回锚点 |
| PDW-04 | `tasks/implementation/PDW/PDW-04_Admin完整治理工作面设计正式入口_V0.1.md` | `841610e20373b23a7762ec84bdbd3e26e6ea4a0e` | Admin工作区、队列、治理任务、质控、Grant与审计 |
| PDW-05 | `tasks/implementation/PDW/PDW-05_个人空间完整产品体验与数据架构规划正式入口_V0.1.md` | `13a0781652de2763830bc5fda5a5f9c67d8faddb` | 兴趣脉络、继续体验、个人旅程、收藏/札记/Resume、私有数据授权 |
| PDW-06 | `tasks/implementation/PDW/PDW-06_WATCH浏览与内容消费工作面完整继承设计正式入口_V0.1.md` | `ee2d945552bbcecb1096c1c780236369334836e5` | WATCH作品世界、沉浸消费、进度、个人关系和跨面交接 |


### 3.1 七个PDW工作包最终签收成果定位（B3-R第一遍必核）

本表是最终成果的导航登记，不替代正式入口中的原始签收/关闭回执。B3-R第一遍必须逐行核验：入口当前Blob SHA、最终状态、Owner签收依据、最终交付物路径及实体Blob SHA；若入口内有历史状态与最终状态冲突，以该入口明确标注的最新正式关闭回执为准，并记录历史状态的时间边界。不得仅凭本表摘要宣告通过。

| 工作包 | 正式入口及当前Blob SHA | 最终签收/关闭回执（原文定位） | Owner签收状态 | 唯一最终交付物及实体Blob SHA |
|---|---|---|---|---|
| PDW-00 | `tasks/implementation/PDW/PDW-00_全平台统一体验底座设计补强正式入口_V0.1.md`；`07b72d3ec958c2b569450212c8c51a65f88c142d` | §10.21｜最终签收状态与历史条件语句效力澄清（并回读§10.19签收事实）；Owner正式签收日期2026-11-28 | CLOSED / OWNER_APPROVED | `tasks/implementation/PDW/prototypes/PDW-00_全平台统一体验底座可操作原型.html`；`4bb03f7365d5e1d5ff8aa536dbb3d44820c0fec9` |
| PDW-01 | `tasks/implementation/PDW/PDW-01_HOME_CEI工程衔接入口与审查报告_V0.1.md`；`5e9fc3d0cf07734751d689bb90d54283a62da588` | §27.4｜正式关闭裁决与下游阶段门 | CLOSED / OWNER_APPROVED | `tasks/implementation/PDW/prototypes/PDW-01_HOME_CEI_V1.8.3_PDW00视觉统一校准_可操作原型_V0.3.html`；`77738a04b25a8364194adddf17a571eaefe88ce3` |
| PDW-02 | `tasks/implementation/PDW/PDW-02_Studio工作空间重构正式入口_V0.1.md`；`d56683fae964e80aadcb9b4e6d8e6c16b2fa71a7` | §31.7｜正式关闭状态与下一工作包 | CLOSED / OWNER_APPROVED | `tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-02_Studio_V0.2.html`；`3034b6964a0c03da6c737ab2dbff96793e5a963a` |
| PDW-03 | `tasks/implementation/PDW/PDW-03_EXP完整探索体验设计与真实主题双组件验证正式入口_V0.1.md`；`f8c27ff3402e8149b42f1b8e280e11e28da48eeb` | §17.21.4｜正式关闭裁决 | CLOSED / OWNER_APPROVED | `tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-03_EXP_V0.1.html`；`011c60885544429c822c7e52d212a1feeb2087f9` |
| PDW-04 | `tasks/implementation/PDW/PDW-04_Admin完整治理工作面设计正式入口_V0.1.md`；`841610e20373b23a7762ec84bdbd3e26e6ea4a0e` | §21.2｜PDW-04最终状态及正式关闭裁决 | CLOSED / SELF_CHECK_PASS / OWNER_APPROVED（R5原型签收，R7关闭） | `tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-04_Admin_R5_V0.1.html`；`1479f99adb2ef4eb880804d30a13a026b1b309c5` |
| PDW-05 | `tasks/implementation/PDW/PDW-05_个人空间完整产品体验与数据架构规划正式入口_V0.1.md`；`13a0781652de2763830bc5fda5a5f9c67d8faddb` | §13｜R5最终交付自检与PDW-05正式关闭 | CLOSED / OWNER_APPROVED / SELF_CHECK_PASS_WITH_LIMITATIONS | `tasks/implementation/PDW/prototypes/墨痕_PDW-05_全平台整合原型_V1.1.html`；`da0fe228dea58b0cd1b6a89664491666a08e49c5` |
| PDW-06 | `tasks/implementation/PDW/PDW-06_WATCH浏览与内容消费工作面完整继承设计正式入口_V0.1.md`；`ee2d945552bbcecb1096c1c780236369334836e5` | §7｜R5五层交付自检与正式关闭回执；R4 Owner签收记录见§5 | CLOSED / OWNER_APPROVED / SELF_CHECK_PASS_WITH_LIMITATIONS | `tasks/implementation/PDW/prototypes/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html`；`aa2a31a6238d42d793a75d6bb1fdffce8104e00a` |

**核验约束：** 上表Blob SHA是本次建立索引时的定位值；B3-R启动时必须重新从main读取并核对入口与实体SHA。若路径、版本、SHA或回执状态不一致，先确认是否为正常版本更新、修正本索引，再判断是否HOLD；不得以旧SHA直接认定来源失效。PDW-04当前表中未固化原型实体SHA，必须在B3-R第一遍核验时读取实体并补录实际SHA后，方可完成该行实体身份核验。


**全平台原型实体（必须核验，不得只读报告）：**
- 唯一R4 HTML：`tasks/implementation/PDW/prototypes/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html`；Blob SHA `aa2a31a6238d42d793a75d6bb1fdffce8104e00a`。
- R4交付报告：`tasks/implementation/PDW/PDW-06_R4_全平台整合HTML交互原型交付与自检报告_V0.1.md`；当前main Blob SHA `552a55cb689955ec2b1f84bd2c4144391fccecbf`（启动时仍须重新读取main并核对）。
- R5正式收口报告：`tasks/implementation/PDW/PDW-06_R5_五层交付自检与正式收口报告_V0.1.md`；Blob SHA `6b3451b5ce1e4d388a754fb833f9d4c2f28759ba`。
- PDW-06正式入口：`tasks/implementation/PDW/PDW-06_WATCH浏览与内容消费工作面完整继承设计正式入口_V0.1.md`；Blob SHA `ee2d945552bbcecb1096c1c780236369334836e5`。

## 4. PDW与M阶段任务输入路线

**PDW-00—PDW-06：** 启动某一PDW工作包时，读取PLAN §6中该工作包完整条目、对应正式入口的当前有效章节、前序工作包的最终签收成果（仅限本包明确继承部分）、本标准，以及本轮涉及的原型父实体。只对本包明确继承或新增的决策读取原始章节；不通读无关历史研究，也不把前序HTML当作并列原型。制作/审查全平台整合原型时，按PDW-BASE-01至PDW-SPECIAL-01读取R4唯一原型及专项责任来源。

**M0—M8：** 读取PLAN §3/§5中当前M阶段完整任务条款、对应MHKA-05及M5/D-L-G/身份权限/数据/发布等专业合同的相关完整条款；再按任务涉及的Mapping ID读取当前main代码、调用链、测试及适用运行证据。M5任务不得只读UI或阶段摘要，必须按专业合同确认数据真源、Owner/Project作用域、D/L/G、Gate、Registry、Runner和发布/撤权边界。

## 5. 阶段B唯一成果与任务输入路线

**阶段B唯一成果权威总报告：** `tasks/results/MAB/墨痕_全平台统一工程交接审查与实施基线_20261201_V1.1.md`（V1.1持续更新；启动时复核main Blob SHA）。

**当前阶段B关键输入实体基线（2026-12-02核验）：**
- 阶段B总报告V1.1（含B2/B3后续阶段门补充说明、B3图册SHA纠错及B0.9.2状态纠正）：Blob SHA `5ea363f7280de82d274dde87352608137372224b`。
- B3初版施工图册V1.0：`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`，当前Blob SHA `c1534f2f6202eaadb6afa6d862966efe730a2a76`。
- B3-R/B0实质性继承审查矩阵V1.0：`tasks/results/MAB/attachments/MAB-B3R_B0_实质性继承审查矩阵_V1.0.md`，Blob SHA `4c04778c1e072a2f904b2cec3cdd004c981db346`；状态 IN_PROGRESS / OWNER_DECISION_REQUIRED。该矩阵是阶段B总报告的详细证据附件，不构成新的权威层级。
- 每次启动均须从main重新读取实际SHA。SHA变化不自动判为失效，但必须先比较变更内容、确认版本身份及对本任务输入的影响；必要时更新本索引后再继续。

**B0｜基线锁定**
- PLAN：完整§7.1及B0任务条款。
- 阶段B总报告：完整B0章节（§B0.1—B0.8）；B0.3及§2的PDW权威索引。
- **B3-R第一步基础核验成果（非整体准出成果）：** `tasks/results/MAB/attachments/MAB-B3R_STEP1_B0_设计权威基线继承性复核_V1.0.md`（文档ID `MAB-B3R-B0-INHERITANCE-01`；Blob SHA `4d32353a3c51c1bd7b0ebb87fb525b2483927e50`）。该成果仅证明基础身份/版本/层级及证据可追溯性核验；后续B3-R B0实质性审查须读取本附件及总报告B0.9.2，但不得将其作为整体准出依据。
- PDW：R4实体及R4/R5报告；七份专项入口先读各自定位信息，按B0范围逐项核实正式身份和签收状态。
- 工程事实：只读取B0明确纳入继承/核验的main、CI、合同和环境证据。

**B1｜设计—工程逐项映射**
- PLAN：完整§7.1及B1任务条款；阶段B报告治理标准。
- 阶段B总报告：B0完整章节、B1完整章节；§2专项索引。
- 设计输入：R4完整原型结构；各Mapping引用到的PDW专项正式章节；涉及的专业合同完整相关条款。
- 工程输入：Mapping指定的main源码/调用链/测试和证据；不得全仓扫描。

**B2｜差异裁决与实施分类**
- PLAN：完整§7.1及B2任务条款；阶段B报告治理标准。
- 阶段B总报告：B0、B1、B2完整章节；相关HOLD/DEFER及专业合同索引。
- 设计/工程输入：沿用B1 Mapping逐项回查R4/专项来源和当前main证据；只对裁决缺口定点补读。

**B3-R｜设计权威一致性审查、必要设计修订与Owner正式裁决**
- PLAN：完整§7.1，尤其B3-R与B3任务条款；本轮如发现PLAN门禁/顺序/输入定义缺失，先修订PLAN再审查。
- **B3-R B0实质性审查（PLAN V1.42规定的当前第一步）：** 必须完整深读PDW-00—06七个工作包的最终正式成果、MHKA-00—05六份原件及相关现行专业合同；完成PDW→MHKA、PDW→专业合同、MHKA/PDW/合同横向一致性逐项审查，形成覆盖矩阵、审查记录、处理分类、必要修订和Owner裁决闭环。不得用B0.9基础核验结论、附件V1.0、Mapping或摘要替代原文审查。B0.9/附件V1.0仅为基础身份/版本/层级与证据可追溯性核验成果。当前状态：`B3R_B0_CONTENT_REVIEW_PENDING`；B3-R内部B1、B2未准入、未启动。
- 阶段B总报告：完整B0、B1、B2章节（B0.1—B0.8、B0.9及B0.9.2范围纠正、B1.1—B1.9、B2.1—B2.6）及紧随B2.6的“B2后续阶段门补充说明”；特别注意B2.6的`B3_READY`仅为PLAN V1.34时期的历史快照，当前必须先完成B3-R。B3现有初版章节用于识别受影响施工图内容，不作为最终权威。另完整读取附录A《最小源码与合同证据索引》，用其路径和Blob SHA定位本轮涉及的真实专业合同/工程证据；不得仅凭B2.2的Mapping编号猜测合同文件。B0/B1/B2正文中的旧PLAN版本号及当时B1_READY/B2_READY等状态均为历史快照，不得覆盖当前PLAN V1.42的现行阶段顺序或形成越级授权。
- B3初版施工图册：`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`完整读取；身份为初版、待B3-R继承性复核。
- **PDW权威第一遍｜七包最终签收完整性核验（不得由Mapping筛选）：** 依据本索引§3及§3.1，逐一读取PDW-00—PDW-06七份正式入口的最终关闭/签收回执定位，核对每包当前入口Blob SHA、最终状态、Owner签收依据、唯一最终交付物路径及实体Blob SHA；回执定位不清、入口内部历史状态冲突或实体无法确认时，先查明并记录，不得直接跳过。PDW-06入口§1—§8完整读取；R4/R5报告完整读取；R4 HTML实体核验SHA并检查全平台结构。
- **PDW权威第二遍｜Mapping与裁决驱动的专项原文核验：** 在第一遍完整性核验后，再依据B0/B1/B2 Mapping、Owner原始裁决、专业合同关联及第一遍发现的缺口，定向读取七包相关原始设计章节/关闭报告。Mapping是定位工具而非唯一发现来源；若Mapping未引用但第一遍显示该包有与当前争议相关的独有责任，仍须读取对应原文。不得将七包入口全文无差别重读，也不得只用B0.3摘要替代原始来源。
- 专业合同：先以B2.2 Mapping及其“M5与身份权限专业索引”确定争议对象，再以总报告附录A及仓库现行合同目录确定原始文件路径、版本和SHA；读取MHKA-00—05中与争议/修订相关的正式章节，以及M5、D/L/G、身份/权限、数据真源、发布/媒资权利等现行专业合同的完整相关条款。常用正式来源包括：
  - `specs/KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT.md`
  - `specs/AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT.md`
  - `specs/AGENT_CONTRACT.md`、`specs/DATA_CONTRACT.md`
  - `specs/SECURITY_ACCESS_CONTRACT.md`
  - `specs/data-production/gates/G0-G5_MACHINE_GATE_CONTRACT_V3.0.md`
  - `specs/data-production/contracts/ENGINEERING_HANDOFF_CONTRACT.md`
  - `specs/experience-ui/H1_H2_H3_AND_COMPONENTS_CONTRACT.md`
  上述文件不是要求无差别全读；只读取Mapping/争议明确涉及的完整条款，并核对main实际SHA。若附录A或Mapping指出其他现行合同，以其正式来源为准。
- Owner裁决：逐项读取已有正式Owner决策的原始记录及当前承接条款；需要改变上位设计时，明确提出差异、影响、选项和建议，等待Owner正式裁决。
- 准出：B0/B1/B2继承关系与权威一致性完成；设计冲突、必要修订和Owner裁决全部闭环；受影响Mapping及HOLD/DEFER责任同步更新；形成可供B3继承的唯一批准依据。未获Owner裁决的实质设计变化不得带入B3。

**B3｜最终工程施工图册继承性复核与交付**
- PLAN：完整§7.1及B3任务条款；阶段B报告治理标准。
- 输入：B3-R正式裁决与批准后的唯一设计依据；B0/B1/B2完整相关成果；B3初版施工图册V1.0；R4唯一全平台原型和相关专项成果；专业合同及当前main证据。
- 输出：按B3-R批准内容修订唯一施工图册，完整回查受影响Mapping、依赖、批次、回归、验收、HOLD/DEFER及回滚条件；不另建并列图册。

**B4｜批次、依赖与回归整合**
- 输入：B3-R批准依据、最终B3施工图册、B0—B2裁决及Mapping、现行专业合同。
- 输出：唯一可执行的批次顺序、依赖图、并行边界、回归范围和恢复/回滚关系；只处理B3最终施工图，不提前实施阶段C。

**B5｜阶段B整合、自检与Owner签署**
- 输入：B0—B4全部准出成果、唯一阶段B总报告V1.1及其登记附件。
- 输出：检查设计权威/专业合同一致性、B3-R裁决继承、最终B3图册、Mapping/批次/回归关系、所有HOLD/DEFER/NOT_RUN、版本与链接；执行方自检后提交Owner正式签署。Owner签署前阶段B不关闭。

## 6. 阶段C输入路线（当前未授权）

- 阶段C各STC任务启动前，完整读取PLAN §7.2及当前STC任务条款、B5签署版阶段B总报告、最终B3施工图册、B4批次/依赖/回归标准、对应专业合同和本轮授权范围。
- 只读取本轮授权批次对应的Mapping、代码、测试、数据、权限和环境证据；不因进入阶段C而默认全量施工。
- 未完成B5、未获得Owner独立阶段C授权、施工图/基线无法锁定时，阶段C保持NOT_AUTHORIZED，不得启动。

## 7. 历史文件效力登记

- `tasks/implementation/MAB/inputs/MAB-ENG-01_Codex_工程施工增量交接书_20261102.md`是2026-11-02历史交接快照，不是当前受控任务书或独立权威；其旧状态、路径和指令不得覆盖当前main、PLAN、CURRENT或真实证据。
- 任何历史资料/对话/Library副本只有在其具体约束被正式写入当前main中的Owner裁决、MHKA、专业合同或PLAN后，才按该正式归属生效。
