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
| **唯一UI/UX设计权威** | PDW唯一设计初稿交付包总索引、包内唯一R4 HTML及七份专项技术规范；权威职责由MHKA-02 §14确立 | PDW交付包是全平台唯一UI/UX设计权威；R4是唯一整合视觉/结构/交互原型，七份专项规范（全局底座正文V1.2，其余六份V1.1）承担专项细则。MHKA-02仍是产品行为、工作面身份/功能、体验语义与验收的上位权威；MHKA-03—05及专业合同约束知识/数据、Agent/能力、接口/权限/持久化/运行。experience-ui README仅为目录导航，旧五图/U07、CEI-01、M1、V0.9.1等不得与PDW并列。 |
| 专业设计权威 | `governance/mhka/MHKA-00_Governance_Charter.md` 至 `MHKA-05_Software_Engineering_and_Operations.md` | 按当前任务路线指定主题/章节读取，不默认通读六份 |
| M5/D-L-G/身份权限/发布等专业合同 | PLAN、阶段B报告及各合同正式文件 | 按Mapping ID和本索引路线定向读取完整相关条款 |

## 2. 必须跨任务继承的稳定决策

| 决策ID | 稳定决策 | 原始权威来源 | 必须继承的任务 |
|---|---|---|---|
| PDW-CHAIN-01 | PDW-00—PDW-06为七个正式工作包，按唯一顺序递进；PDW-06是在PDW-05推进过程中后续增补并正式纳入，不是附属任务 | PLAN §6；阶段B总报告V1.1 §B0.3 | 所有阶段B/C；涉及全平台设计的后续任务 |
| PDW-PROTOTYPE-01 | PDW-00—PDW-06的HTML原型是递进继承、叠加和校准链；前序HTML仅作阶段参考与溯源 | PLAN §6；阶段B总报告V1.1 §B0.3 | 所有阶段B/C及全平台设计/工程映射任务 |
| PDW-R4-01 | PDW-06 R4是唯一当前完整全平台整合HTML原型；PDW-05 V1.1仅为其直接历史父原型 | 阶段B总报告V1.1 §B0.3；PDW-06正式入口§2/§4—§7；R4/R5报告 | 所有阶段B/C；涉及全平台设计基线的任务 |
| PDW-SPECIAL-01 | 七个工作包各自最新正式签收成果继续承担专项独有行为、状态、数据/权限、跨面交接、工程映射、依赖和HOLD/DEFER责任；R4不取代专项成果 | 阶段B总报告V1.1 §B0.3及§2；各PDW正式入口/关闭报告 | 所有阶段B/C；涉及对应工作面的任务 |
| MAB-REPORT-01 | 阶段B总报告V1.1是唯一阶段级汇总与导航文件；B0.2另有PLAN明确授权的唯一专属详细成果报告，承载完整矩阵并作为B0.3直接依据。其他子阶段不得自动仿建专属报告 | PLAN V1.46 §7.1 B0.2/B0.3、§7.1.1；阶段B报告治理标准 | B0—B5，尤其B0.2/B0.3 |
| MAB-B0.2-REPORT-01 | B0.2唯一专属报告完整承载核查原则、权威身份、56项双向矩阵、11项差异/待补证、Owner审核事项和自检；是B0.2唯一详细成果及B0.3直接执行依据。阶段B总报告V1.1只保留阶段级摘要、状态与成果导航。 | PLAN V1.46 §7.1 B0.2/B0.3、§7.1.1；B0.2专属报告§1—10 | B0.2、B0.3、B1（按B0准出继承） |
| MAB-B-REVIEW-01 | 取消独立B3-R阶段；其设计权威一致性审查、必要修订/Owner裁决、B0/B1/B2继承性审核和B3施工图继承修订责任分别纳入B0、B1、B2、B3 | PLAN V1.46 §7.1 B0—B3；阶段B总报告V1.1及原B3-R历史附件 | B0、B1、B2、B3、B4、B5 |
| MAB-B0.2-OWNER-CLARIFICATION-01 | MHKA/合同是完整架构体系，PDW是其中的产品层；产品范围/用户体验/交互层面以已签收PDW成果为准，由架构/合同按职责承接；技术层如有更优方案须评估提出，不得未经Owner批准改变PDW。双方须双向、多维度核查；PDW产品体验优先实现，现有架构和多轮开发形成的有效系统能力优先继承；墨痕全局能力综合评估；双组件仅适用于Studio/EXP/WATCH，HOME/Admin/Personal Space不强制舞台容器，WATCH作品世界属于观看舞台的发现/组织状态。 | B0.2专属报告V1.0 §1.1及§4—§10 | B0.2、B0.3、B1—B3 |
| MAB-B0.3-OWNER-APPROVAL-01 | Owner于2026-12-02正式批准B0.2差异矩阵与B01—B07、DE01、G01处理方向，并授权执行方专业判断B02—B07领域模型/事件/API/权限/持久化/跨合同映射；G02/G03逐项工程Mapping进入B1。仅授权设计/合同文档修订，不授权生产工程。 | B0.2专属报告V1.0末尾《B0.2 Owner正式审核回执与B0.3授权》 | B0.3、B1—B3 |
| MAB-B0.3-OUTCOME-01 | B0.3已按Owner批准方案修改MHKA-02及八份专业合同；普通用户移动导航为HOME/EXP/Studio/WATCH/Personal Space五项，Admin走账户/工作身份/授权入口；ProductLevel为reader/explorer/creator无层号枚举；PersonalDataGrant语义唯一归SECURITY §12.2；TaskReceipt/ExecutionReceipt/Checkpoint分层。G02/G03工程映射由B1/B2完成；API-081/Schema/RLS仍HOLD。 | 阶段B总报告V1.1 §B0.11；B0.2专属报告Owner回执 | B1—B4 |
| MAB-B3-DRAFT-01 | 原B3施工图册V1.0为历史初版；原始Blob SHA c1534f2f6202eaadb6afa6d862966efe730a2a76，已由本轮B3在同一文档ID/路径上继承修订，不再作为当前最终施工图。 | 原B3施工图册V1.0历史Blob；PLAN V1.46 §7.1 B3 | 历史记录 |
| MAB-B3-FINAL-01 | B3已在原MAB-B3-BLUEPRINT-01路径形成V1.1最终施工图册；38项Mapping全部保留并逐项补齐合同/事实/双轴裁决/数据API事件权限/依赖责任/验收回归/失败恢复回滚/HOLD解除/授权门；B3_COMPLETE，PDW-MHKA-01已准出；B4可启动，但B-01/B-02相关实施单元保持HOLD，NON_AUTHORIZING。 | PLAN V1.45 §7.1 B3；阶段B总报告V1.1 §B3；施工图册V1.1 | B4、B5及阶段B签署前的后续任务 |
| MAB-STAGE-C-01 | 阶段C必须等待B0—B5全部完成、阶段B总报告Owner签署，并另获Owner独立启动授权 | PLAN §7.1 B5、§7.2 | B5及所有阶段C任务 |
| MAB-ENG01-HIST-01 | 仓库内MAB-ENG-01增量交接书是2026-11-02历史快照，不是当前任务书或独立权威；未被现行权威正式承接的旧约束不自动生效 | PLAN §0.4；AGENTS §3；`tasks/implementation/MAB/inputs/MAB-ENG-01_Codex_工程施工增量交接书_20261102.md` | 所有MAB任务；尤其B0—B3 |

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
| PDW-06 | `tasks/implementation/PDW/PDW-06_WATCH浏览与内容消费工作面完整继承设计正式入口_V0.1.md` | `a9a54092144b9d5d6c81d5b3d750c39eaee27ab1` | WATCH作品世界、沉浸消费、进度、个人关系和跨面交接 |


### 3.1 七个PDW工作包最终签收成果定位（B0必核）

本表是最终成果的导航登记，不替代正式入口中的原始签收/关闭回执。本轮B0必须逐行核验：入口当前Blob SHA、最终状态、Owner签收依据、最终交付物路径及实体Blob SHA；若入口内有历史状态与最终状态冲突，以该入口明确标注的最新正式关闭回执为准，并记录历史状态的时间边界。不得仅凭本表摘要宣告通过。

| 工作包 | 正式入口及当前Blob SHA | 最终签收/关闭回执（原文定位） | Owner签收状态 | 唯一最终交付物及实体Blob SHA |
|---|---|---|---|---|
| PDW-00 | `tasks/implementation/PDW/PDW-00_全平台统一体验底座设计补强正式入口_V0.1.md`；`07b72d3ec958c2b569450212c8c51a65f88c142d` | §10.21｜最终签收状态与历史条件语句效力澄清（并回读§10.19签收事实）；Owner正式签收日期2026-11-28 | CLOSED / OWNER_APPROVED | `tasks/implementation/PDW/prototypes/PDW-00_全平台统一体验底座可操作原型.html`；`4bb03f7365d5e1d5ff8aa536dbb3d44820c0fec9` |
| PDW-01 | `tasks/implementation/PDW/PDW-01_HOME_CEI工程衔接入口与审查报告_V0.1.md`；`5e9fc3d0cf07734751d689bb90d54283a62da588` | §27.4｜正式关闭裁决与下游阶段门 | CLOSED / OWNER_APPROVED | `tasks/implementation/PDW/prototypes/PDW-01_HOME_CEI_V1.8.3_PDW00视觉统一校准_可操作原型_V0.3.html`；`77738a04b25a8364194adddf17a571eaefe88ce3` |
| PDW-02 | `tasks/implementation/PDW/PDW-02_Studio工作空间重构正式入口_V0.1.md`；`d56683fae964e80aadcb9b4e6d8e6c16b2fa71a7` | §31.7｜正式关闭状态与下一工作包 | CLOSED / OWNER_APPROVED | `tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-02_Studio_V0.2.html`；`3034b6964a0c03da6c737ab2dbff96793e5a963a` |
| PDW-03 | `tasks/implementation/PDW/PDW-03_EXP完整探索体验设计与真实主题双组件验证正式入口_V0.1.md`；`f8c27ff3402e8149b42f1b8e280e11e28da48eeb` | §17.21.4｜正式关闭裁决 | CLOSED / OWNER_APPROVED | `tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-03_EXP_V0.1.html`；`011c60885544429c822c7e52d212a1feeb2087f9` |
| PDW-04 | `tasks/implementation/PDW/PDW-04_Admin完整治理工作面设计正式入口_V0.1.md`；`841610e20373b23a7762ec84bdbd3e26e6ea4a0e` | §21.2｜PDW-04最终状态及正式关闭裁决 | CLOSED / SELF_CHECK_PASS / OWNER_APPROVED（R5原型签收，R7关闭） | `tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-04_Admin_R5_V0.1.html`；`1479f99adb2ef4eb880804d30a13a026b1b309c5` |
| PDW-05 | `tasks/implementation/PDW/PDW-05_个人空间完整产品体验与数据架构规划正式入口_V0.1.md`；`13a0781652de2763830bc5fda5a5f9c67d8faddb` | §13｜R5最终交付自检与PDW-05正式关闭 | CLOSED / OWNER_APPROVED / SELF_CHECK_PASS_WITH_LIMITATIONS | `tasks/implementation/PDW/prototypes/墨痕_PDW-05_全平台整合原型_V1.1.html`；`da0fe228dea58b0cd1b6a89664491666a08e49c5` |
| PDW-06 | `tasks/implementation/PDW/PDW-06_WATCH浏览与内容消费工作面完整继承设计正式入口_V0.1.md`；`a9a54092144b9d5d6c81d5b3d750c39eaee27ab1` | §7｜R5五层交付自检与正式关闭回执；R4 Owner签收记录见§5 | CLOSED / OWNER_APPROVED / SELF_CHECK_PASS_WITH_LIMITATIONS | `tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html`；`aa2a31a6238d42d793a75d6bb1fdffce8104e00a` |

**核验约束：** 上表Blob SHA是本次建立索引时的定位值；B0启动时必须重新从main读取并核对入口与实体SHA。若路径、版本、SHA或回执状态不一致，先确认是否为正常版本更新、修正本索引，再判断是否HOLD；不得以旧SHA直接认定来源失效。PDW-04 R5原型实体SHA已登记为`1479f99adb2ef4eb880804d30a13a026b1b309c5`；本轮B0.1已从main重新读取并核验该实体及Owner签收/关闭回执，原“未固化SHA”提示已失效。


**全平台原型实体（必须核验，不得只读报告）：**
- 唯一R4 HTML：`tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html`；Blob SHA `aa2a31a6238d42d793a75d6bb1fdffce8104e00a`。
- R4交付报告：`tasks/implementation/PDW/PDW-06_R4_全平台整合HTML交互原型交付与自检报告_V0.1.md`；当前main Blob SHA `552a55cb689955ec2b1f84bd2c4144391fccecbf`（启动时仍须重新读取main并核对）。
- R5正式收口报告：`tasks/implementation/PDW/PDW-06_R5_五层交付自检与正式收口报告_V0.1.md`；Blob SHA `6b3451b5ce1e4d388a754fb833f9d4c2f28759ba`。
- PDW-06正式入口：`tasks/implementation/PDW/PDW-06_WATCH浏览与内容消费工作面完整继承设计正式入口_V0.1.md`；Blob SHA `a9a54092144b9d5d6c81d5b3d750c39eaee27ab1`。

## 4. PDW与M阶段任务输入路线

**PDW-00—PDW-06：** 启动某一PDW工作包时，读取PLAN §6中该工作包完整条目、对应正式入口的当前有效章节、前序工作包的最终签收成果（仅限本包明确继承部分）、本标准，以及本轮涉及的原型父实体。只对本包明确继承或新增的决策读取原始章节；不通读无关历史研究，也不把前序HTML当作并列原型。制作/审查全平台整合原型时，按PDW-BASE-01至PDW-SPECIAL-01读取R4唯一原型及专项责任来源。

**M0—M8：** 读取PLAN §3/§5中当前M阶段完整任务条款、对应MHKA-05及M5/D-L-G/身份权限/数据/发布等专业合同的相关完整条款；再按任务涉及的Mapping ID读取当前main代码、调用链、测试及适用运行证据。M5任务不得只读UI或阶段摘要，必须按专业合同确认数据真源、Owner/Project作用域、D/L/G、Gate、Registry、Runner和发布/撤权边界。

## 5. 阶段B唯一成果与任务输入路线

**阶段B阶段级总报告：** `tasks/results/MAB/墨痕_全平台统一工程交接审查与实施基线_20261201_V1.1.md`（只承载阶段级摘要、状态与成果导航）；当前main Blob SHA `611585e16c0a85867ec75d44eb0bd4e6a05c7d6a`。

**B0.2唯一专属报告：** `tasks/results/MAB/墨痕_B0.2_MHKA架构与专业合同双向核查及差异解决方案报告_20261202_V1.0.md`（完整矩阵与差异方案；B0.2/B0.3必读，B0.3直接依据）。

**当前阶段B关键输入实体基线（2026-12-02核验）：**
- 阶段B总报告V1.1（阶段级摘要、状态与成果导航；不再承载B0.2矩阵）：当前main Blob SHA `b151ac626cb28bc612961d43fce55f6645c9b803`。
- B0.2专属报告V1.0（56项矩阵、11项差异/待补证及逐项处理方案）：路径见上方；当前Blob SHA `0b3648d1af69c78863795cb373e5971b57ab1b16`（含Owner正式批准回执及B0.3差异处理结果索引）。
- B3唯一施工图册V1.1：`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`，当前Blob SHA `105841ed92de78745e87cd382e0a61c4bc2db6b7`；原始初版Blob SHA `c1534f2f6202eaadb6afa6d862966efe730a2a76`仅作历史记录。
- 原B3-R/B0实质性继承审查矩阵V1.0：`tasks/results/MAB/attachments/MAB-B3R_B0_实质性继承审查矩阵_V1.0.md`，Blob SHA `4c04778c1e072a2f904b2cec3cdd004c981db346`；作为历史实质审查证据及B0本轮待继承核验输入，原记录含OWNER_DECISION_REQUIRED事项；不构成独立阶段或新的权威层级。
- 每次启动均须从main重新读取实际SHA。SHA变化不自动判为失效，但必须先比较变更内容、确认版本身份及对本任务输入的影响；必要时更新本索引后再继续。

**B0｜PDW设计权威基线定稿、现行架构/合同差异审查与获批定向修订**
- PLAN：完整§7.1 B0.1、B0.2、B0.3及§0；严格按三个子阶段顺序执行。
- 历史继承输入：原B0完整成果及Owner历史确认；原B3-R/B0基础核验、实质审查矩阵和五批记录中与本轮核对直接相关的证据。仅作为历史证据，不构成本轮审核对象或独立阶段。
- **B0.1｜PDW设计权威基线定稿：** 以PDW-06正式签收成果及R4完整HTML实体为全平台整合基准；逐包审核PDW-00—PDW-05各自最终正式签发成果及其签收/关闭回执。只核验最终签发版本、实体路径/SHA和正式回执；明确禁止审核过程稿、过程报告、中间原型、推进记录、未签发草案及其他过程成果。形成唯一PDW设计权威基线表，明确R4整合基准与各专项最终签发成果的继承关系和专项独有责任。
- **B0.2｜架构/合同反向核对及Owner审核：** 以B0.1定稿表为唯一PDW设计输入，核对GitHub main现行MHKA-00—05及直接适用的专业合同/工程规范。按条款逐项记录已承接、缺失、冲突、重复、不适用、工程未实现和证据不足；形成差异、影响、拟修改文件/章节及解决方案，写入阶段B唯一总报告V1.1，提交Owner审核。不得在Owner明确通过前修改架构或合同正文。
- **B0.3｜获批方案定向修订：** 仅在Owner明确审核通过后，按批准的差异ID/方案/文件/章节范围，定向修改现有MHKA及专业合同/工程规范；保留前后版本/SHA、批准依据和影响记录，完整回读并核验跨文件一致性，更新AUTHORITY_INDEX/CURRENT/progress。未批准或附带条件未满足的项目保持原状并HOLD/DEFER。
- 专业合同输入：以阶段B总报告附录A、B0.2差异对象和历史审查矩阵定位相关合同；只读取直接适用合同的完整相关条款、定义、例外、责任、授权和验收，不无差别全读所有合同。
- 输出：B0.1 PDW权威基线表（阶段B总报告V1.1 §B0.10）；B0.2差异审查及解决方案报告（总报告V1.1对应章节/登记附件）；B0.3经Owner批准的现有架构/合同文件定向修订及版本核验记录。不得建立平行总报告。
- 准出：B0.1基线定稿；B0.2报告经Owner明确审核通过；B0.3获批修改完成并自检；总报告/索引/状态/过程证据同步。任一环节未通过，B0保持HOLD，不得启动B1。

**B1｜全平台设计需求与既有工程能力逐项映射继承性复核**
- **当前状态：** B1_COMPLETE / MAPPING_SELF_CHECK_PASS_WITH_LIMITATIONS / B2_READY；唯一成果为阶段B总报告V1.1，当前Blob SHA abbc8a5980ec3404ac70c0cdfb8c107a60549899。
- **本轮执行基线：** 起始main HEAD cd2c5f66ba7a98341aad67f53712bdc98d8f89b9；PLAN V1.45；B0_REVIEW_ACCEPTED；原38项Mapping逐项复核完成。
- **设计输入：** PDW唯一设计初稿交付包总索引正文V1.1、唯一R4 HTML和七份V1.1专项规范；不依赖PDW-00—06历史过程文件。
- **架构/合同输入：** 当前main MHKA-00—05、B0.3实际修订MHKA-02及八份修订合同；设计合同不等于生产实现。
- **B0.2输入：** 只读取B0.3差异处理索引和B1待核事项；不重做56项双向核查。
- **工程输入：** 原38项Mapping指定路径/调用链/测试及受B0.3影响的必要文件；当前Supabase只读Catalog/Schema/RLS/迁移证据。
- **重点结论：** G02/HOME、G03/WATCH、B07/API-081、Personal Space和PDW03-H13均已在原Mapping内形成结论；具体HOLD及责任见总报告B1.5。
- **准出：** 38/38复核；所有未知项有稳定ID、责任和处理建议；测试/运行边界真实；B2可启动。

**B2｜差异裁决、工程实施分类与授权边界继承性复核**
- **当前状态：** B2_COMPLETE / IMPLEMENTATION_CLASSIFICATION_SELF_CHECK_PASS_WITH_LIMITATIONS / B3_READY；本轮唯一成果为阶段B总报告V1.1（当前Blob SHA 98234d03880b15cbcc71c5d3f66b1c8dc34adf3d）。B2未授权生产施工或阶段C。
- **PLAN：** 完整§7.1 B2及阶段B报告治理标准。
- **输入：** 本轮B1准出；原B2.1—B2.6及38项分类；B0最终权威清单；本轮B1更新的38项Mapping、证据索引和HOLD/DEFER/NOT_RUN/NOT_VERIFIED；现行MHKA/专业合同及当前main证据。
- **执行：** 逐项复核实施性质UI_ONLY/ADAPT_EXTEND/NEW_ENGINEERING/HOLD/DEFER与工程处理动作KEEP/ADAPT/REPLACE/ADD/DEFER双轴分类；对照B0/B1更新后的设计、合同和工程证据，更新最小实现边界、依赖、责任、批次、关闭条件、专业授权门和Owner裁决；继承H-01—H-16、D-01—D-03及个人数据/权限相关限制。不得修改生产工程或把B2分类当作施工授权。
- **输出：** 阶段B总报告V1.1差异裁决与实施分类表的逐项更新，继续使用原38项Mapping ID；不建并列报告或第二套Mapping。
- **准出：** 38项均有依据和责任；复用/新增/替换边界清楚；HOLD/DEFER未被隐性解除；未决事项不会被误当作可施工授权。

**B3｜跨层最终一致性复核与工程施工图册继承性修订交付**
- **施工图标准：** 阶段B总报告V1.1《B3施工图定义、编制要求与验收标准》；B3及后续经授权的B0—B3定点审查必须读取完整标准章节。该章节是施工图质量标准，不替代PLAN或专业合同。
- **当前状态：** B3_COMPLETE / CROSS_LAYER_CONSISTENCY_SELF_CHECK_PASS_WITH_LIMITATIONS；B4原始准入条件已满足，新增前置任务PDW-MHKA-01已CLOSED；唯一成果为原MAB-B3-BLUEPRINT-01文档V1.1，路径 `tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`，当前Blob SHA `105841ed92de78745e87cd382e0a61c4bc2db6b7`。
- **PLAN：** 完整§7.1 B3及阶段B报告治理标准；不得修改PLAN。
- **输入：** B0.10/B0.11、MHKA-00—05、B1.1—B1.9、B2.1—B2.6、原38项Mapping及B2最终HOLD/DEFER；PDW-06 R4及七份V1.1专项规范；原B3 V1.0历史Blob。
- **执行结果：** 原38项Mapping完整保留；G-02/G-03、G-04/G-05、X-01/X-02/C-03、A-02/A-03/A-04、P-01/P-02/P-03、W-01—W-05、C-04/C-05/C-06及M5/AUTH边界已实际修订；PDW03-H13逐边证据字段和PDW05 U-006产品等级样例语义校正已写入施工图。
- **授权边界：** H-01—H-16/D-01—D-03全部继承；10张RLS关闭业务表、watch_sessions RLS开但0策略、explore_sessions RLS开但无policy、API-081/Schema不一致、2条LEGACY_UNATTRIBUTED记录、EXP Operator跨Owner、PersonalDataGrant默认DENY及独立Reviewer/Gate均保持；无生产施工授权。
- **准出：** 38/38逐项卡完整；施工图册、阶段B报告、索引、CURRENT、AGENTS及progress完成同步；B3正式关闭，B4_READY。B3不自动启动B4，不授权阶段C。

- **Owner授权的施工图标准定点审查（作废历史记录）：** 原报告章节及附件 `tasks/results/MAB/attachments/MAB-B0-B3_施工图标准符合性与成果完整性定点审查附件_V1.0.md`（当前Blob SHA `c083b339b8c9b4dd4e76d487b3c23437ff89e0e8`）因UI权威对象识别错误已明确作废；不得使用其PARTIAL结论、38项就绪分类或回补建议。阶段B总报告对应章节已替换为仅含作废记录的说明（当前Blob SHA `411af02873692f8648f6f407d3a962f884930c6c`）。
- **原B4建议（作废）：** 上述错误审查提出的“先回补再启动B4”建议一并作废；B4状态和准入仅按PLAN及有效阶段成果判断，本次错误审查不改变B4状态。
- **UI权威指向纠偏（2026-12-03）：** 原定点审查把CEI专项文件误判为本轮既有UI权威，相关发现及B0/B2回补建议已作废，不得作为Owner决策或Codex输入。两份CEI文件已迁入`tasks/research/CEI-01/design-specs/`并标记为历史研究归档。PDW-MHKA-01已依据Owner授权在PLAN V1.46登记并完成；PDW唯一UI权威已在MHKA-00/02、AGENTS和本索引正式生效。旧五图规范不再是并列UI权威，其缺失原件不构成恢复阻断。

**B4｜批次、依赖与回归整合**
- **当前状态：** READY_FOR_START_WITH_B01_B02_HOLD；PDW-MHKA-01已CLOSED / SELF_CHECK_PASS_WITH_LIMITATIONS。B4按原PLAN条款启动，B-01/B-02相关实施单元不得默认已完成映射，保持HOLD直至取得映射证据和授权。输入：本轮B3最终施工图册及阶段B总报告V1.1《B3施工图定义、编制要求与验收标准》审查结论；阶段B总报告V1.1 §10—§11的C0—C6批次建议和R-01—R-13回归范围。
- 输出：唯一批次/依赖/回归矩阵及阶段C交接清单；B4不授权阶段C施工。

**B5｜阶段B整合、自检与Owner签署**
- 输入：本轮B0—B4全部准出成果（含B4前置PDW-MHKA-01准出记录）、唯一阶段B总报告V1.1及附件。
- 输出：检查设计权威/专业合同一致性、B0—B3继承链、最终施工图、Mapping/批次/回归、HOLD/DEFER/NOT_RUN、版本与链接；执行方自检后提交Owner正式签署。Owner签署前阶段B不关闭。

## 6. 阶段C输入路线（当前未授权）

- 阶段C各STC任务启动前，完整读取PLAN §7.2及当前STC任务条款、B5签署版阶段B总报告、最终B3施工图册、B4批次/依赖/回归标准、对应专业合同和本轮授权范围。
- 只读取本轮授权批次对应的Mapping、代码、测试、数据、权限和环境证据；不因进入阶段C而默认全量施工。
- 未完成B5、未获得Owner独立阶段C授权、施工图/基线无法锁定时，阶段C保持NOT_AUTHORIZED，不得启动。

## 7. 历史文件效力登记

- `tasks/implementation/MAB/inputs/MAB-ENG-01_Codex_工程施工增量交接书_20261102.md`是2026-11-02历史交接快照，不是当前受控任务书或独立权威；其旧状态、路径和指令不得覆盖当前main、PLAN、CURRENT或真实证据。
- 任何历史资料/对话/Library副本只有在其具体约束被正式写入当前main中的Owner裁决、MHKA、专业合同或PLAN后，才按该正式归属生效。


## 8. PDW唯一设计初稿交付包

**唯一正式入口：** `tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW唯一设计初稿交付包总索引与使用说明_V1.0.md`；正文内容版本V1.1；Blob SHA `1d84be4b551019437d9f7ce8e2dd864cc8f4f64e`。本入口登记唯一R4实体、七份V1.1技术规范、全面自检报告及外部技术合同依赖。

**唯一全平台HTML：** `tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html`；Blob SHA `aa2a31a6238d42d793a75d6bb1fdffce8104e00a`。由原路径Git移动，Blob保持不变；原路径已删除，不存在复制件。

**七份专项技术规范：** 全局底座 `f43b32204439a646a025a6d816047aef9f821dc0`；HOME `3b547f57952cb9bf028a15120a88713ace5f2e6e`；EXP `fba5ec29070130716a563b613bbd1ba5d2a8b278`；Studio `05abd72e0cb17e479d9637c03a45f7c352a9a206`；Admin `8d450b80587941fea26168f36cf63142d85b8a8a`；Personal Space `715b6381b6eb4c0c55ed24ab32928431156370ad`；WATCH `f7ffe7430b76dc9e69a89f3e7fd8da3151e2d21e`。均为V1.1。

**全面自检报告：** `tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW唯一设计初稿交付包全面自检与独立工程衔接验证报告_V1.0.md`；Blob SHA `5246a993b6ccf82a2ab767bc4a8fdf8cb46990f7`；结论 `SELF_CHECK_PASS_WITH_BOUNDARIES`。

**使用边界：** PDW历史正式入口/关闭报告仅作来源追溯，不是理解设计的前置依赖。实现底层能力时按总索引定点读取适用专业合同；PDW是唯一详细UI/UX设计权威，但不替代MHKA及专业合同的语义/技术权威。B0.1/B0.2已获Owner批准，B0.3按批准方案完成MHKA-02及八份专业合同修订；B1/B2已完成38项映射与裁决；B3已形成V1.1最终施工图册并准出。前置治理任务PDW-MHKA-01已完成，当前回归B4；B-01/B-02相关实施单元仍保持HOLD直至映射证据和授权闭合。不得因本任务修改PDW签收成果或启动生产施工。

**B0.2核查矩阵导航：** 阶段B总报告V1.1 §B0.2.1.1记录Owner连续补充原则；§B0.2.4—§B0.2.5为唯一56项双向多维度核查矩阵及四方向结论；§B0.2.6—§B0.2.10登记B01—B07、DE01、G01—G03共11项差异/冲突/待补证及处理方案、Owner状态和B0.3边界。Owner已明确F06和双组件原则；G02/G03为HOME历史世界/WATCH作品世界的服务映射待证，不预先认定技术缺失。

**当前未决边界：** B01—B07、DE01、G01已按Owner批准方案完成设计合同修订；G02/G03的逐项工程Mapping、HOME精选/关系服务等价性和WATCH策展/关系发现服务等价性由B1按PLAN继续核验，未验证前不得宣称生产已具备。B0已准出，B1可按PLAN启动；阶段C仍未授权。

## 9. 全平台唯一UI/UX设计权威（PDW-MHKA-01）

**唯一权威入口：** PDW唯一设计初稿交付包总索引（稳定路径：tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW唯一设计初稿交付包总索引与使用说明_V1.0.md；main正文版本V1.3；Blob SHA以main回读为准）。

**唯一整合原型：** 包内PDW-06 R4 HTML；当前核验Blob SHA为0102249b419409ee6696347db81ce9527b0e9435。R4只承担整合视觉/结构/交互表达，不吞并专项责任。

**专项设计权威：** 同一交付包内七份专项技术规范：全局底座正文V1.2；HOME、EXP、Studio、Admin、Personal Space、WATCH正文V1.1。版本、Blob SHA及路径以包内总索引和main实际内容为准。

| 专项规范 | 当前main路径（交付包内相对路径） | 内容版本 | 当前Blob SHA |
|---|---|---|---|
| 全局底座 | 技术规范/全局底座/全局体验底座与墨痕行为技术规范_V1.1.md | V1.2 | 32c45a2efe976a1c924f5008ba0cad66f8c9f120 |
| HOME | 技术规范/HOME/HOME发现舞台与主题交接技术规范_V1.1.md | V1.1 | 3b547f57952cb9bf028a15120a88713ace5f2e6e |
| EXP | 技术规范/EXP/EXP探索导演与探索对象状态技术规范_V1.1.md | V1.2 | 1defe6824136befda326052ea08c9e30cb74a288 |
| Studio | 技术规范/Studio/Studio研究创作与作品交付技术规范_V1.1.md | V1.1 | 05abd72e0cb17e479d9637c03a45f7c352a9a206 |
| Admin | 技术规范/Admin/Admin治理对象权限与审核发布技术规范_V1.1.md | V1.1 | 8d450b80587941fea26168f36cf63142d85b8a8a |
| Personal Space | 技术规范/Personal Space/PersonalSpace个人兴趣脉络与继续体验技术规范_V1.1.md | V1.1 | 715b6381b6eb4c0c55ed24ab32928431156370ad |
| WATCH | 技术规范/WATCH/WATCH作品浏览沉浸消费与跨面交接技术规范_V1.1.md | V1.1 | f7ffe7430b76dc9e69a89f3e7fd8da3151e2d21e |

**版本身份提示：** 包总索引当前main Blob SHA为7ca868cbd1199b24a7271424051123435ce44197，标题为V1.3；其开篇元数据行仍写“正文内容版本升级为V1.2”，与标题不一致。为避免执行者猜测，本索引以稳定路径、当前Blob SHA、标题V1.3及B-01/B-02吸收标记共同识别当前文件；本任务不修改已签收PDW包。

**职责关系：**
- Owner裁决高于所有设计文件；MHKA-00管理权威生效和治理。
- MHKA-01—05分别保持其唯一语义Owner职责；MHKA-02定义产品行为/工作面身份/功能范围/体验语义，PDW在该边界内唯一决定详细UI视觉、布局、交互和体验状态。
- MHKA-03—05及专业合同分别约束知识/数据、Agent/专业能力、软件/接口/权限/持久化/运行；PDW不得改变其真源、权限、业务规则或技术事实。
- 旧五图规范、U07材料、CEI-01、M1施工材料、V0.9.1和工程CSS均不构成并列UI设计权威。旧材料中只有已由现行MHKA/专业合同明确承接的非UI专业约束继续有效；缺失于main的旧原件不得推定已逐条审查。

**唯一执行路由：** 任何UI/UX设计、审查、施工图引用和工程实现，先读取PDW总索引及R4；再按工作面读取相应专项规范；涉及底层能力时按PDW总索引§5读取相关专业合同，并读取对应MHKA语义Owner章节。冲突按MHKA-00与MHKA-02 §14处理，不允许执行者在PDW、旧UI规范、MHKA之间自行猜测。

## 10. PDW-MHKA-01任务输入路线

- PLAN：PLAN V1.46 §7.1中PDW-MHKA-01完整条款，以及§0、§7.1.1；PDW-MHKA-01已CLOSED，当前下一任务为B4。
- 固定入口：AGENTS.md、CURRENT.md、AUTHORITY_INDEX.md、TASK_EXECUTION_PROTOCOL.md；完整读取。
- 架构：MHKA-00 §1、§3、§5、§8、§9；MHKA-01相关价值条款；MHKA-02 §1—§14；MHKA-03—05与涉及工作面/对象/能力相关的完整章节。
- PDW：唯一交付包总索引、R4实际HTML实体、全局底座及六工作面专项规范；核验B-01/B-02吸收状态和当前Blob SHA。不得回到ChatGPT资料库或历史过程研究。
- 既有融合/工程继承：B0.2唯一报告及Owner批准回执、B0.3差异处理结果索引、阶段B总报告B0—B3阶段结论、B3最终施工图册；仅读取与权威身份/冲突/责任边界直接相关章节，不重做56项矩阵或38项Mapping。
- 目录及合同：specs/experience-ui/README.md；PDW总索引§5所列适用专业合同；仅检查其权威定位/职责边界，不因本任务重写专业合同。
- 交付与准出：唯一融合审查报告、必要治理文件修订、main回读及progress证据；Owner待决事项按PLAN冲突分类处理。
- **唯一融合审查报告：** `tasks/results/MAB/墨痕_PDW-MHKA-01_权威融合审查与执行自检报告_20261203_V1.0.md`；记录权威层级、双向融合、旧UI定义替代、专业合同核验、B-01/B-02映射HOLD及自检结果。
