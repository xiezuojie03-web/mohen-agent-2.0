# MAB权威索引清理前归档｜2026-12-16

> 归档性质：清理前完整快照，保留历史决策、阶段记录和旧任务输入指针。仅供追溯，不作为当前必读文件。当前有效导航以 `tasks/implementation/MAB/AUTHORITY_INDEX.md` 为准。

# 墨痕 MAB｜权威决策与任务输入索引

> 文件身份：本文件是正式任务的强制导航索引，不是独立设计权威、施工计划或Owner裁决。每次任务必须完整读取本索引，再按任务路线回到原始正式来源读取指定内容。索引不得复制来源全文；来源变化时必须同步核对本索引。

## 1. 全局权威入口

| 类别 | 权威来源 | 读取原则 |
|---|---|---|
| 施工顺序、范围、依赖、阶段门、准入/准出与验收 | `tasks/implementation/MAB/PLAN.md` | 每次任务完整读取 |
| 仓库规则与强制读取顺序 | `AGENTS.md` | 每次任务完整读取 |
| 文件归属、目录职责、文件生命周期与迁移同步 | `OWNERSHIP_MAP.md` | 新增/修订/废止/迁移文件时完整读取；不得因文件新近或签收自动授予Authority |
| 当前真实状态 | `CURRENT.md` | 每次读取顶部状态摘要及当前活动阶段/任务状态块；其他专项状态按任务路线定向读取 |
| 读取、执行、冲突与证据标准 | `tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md` | 每次任务完整读取 |
| 过程回执 | `tasks/implementation/MAB/progress.md` | 只回查当前任务相关记录 |
| **产品体验权威链（含本专项Owner授权例外）** | MHKA-02及其唯一授权下位合同；本专项另有MAB-PDW-RETRANSLATION-01 | 全局产品语义仍由MHKA-02及下位合同掌管；但在本次PDW最终体验基线工程化转译及其后续修订STC范围内，Owner明确指定PDW-00—06最终签收成果为产品体验验收依据、PDW-06 R4为屏幕级布局/交互基线。该例外是任务级Owner决定，不改变MHKA全球架构权威；技术合同不得静默缩减PDW体验。MHKA-03—05及专业合同继续约束知识/数据、Agent/能力、API/权限/持久化/运行。 |
| 专业设计权威 | `governance/mhka/MHKA-00_Governance_Charter.md` 至 `MHKA-05_Software_Engineering_and_Operations.md` | 按当前任务路线指定主题/章节读取，不默认通读六份 |
| M5/D-L-G/身份权限/发布等专业合同 | PLAN、阶段B报告及各合同正式文件 | 按Mapping ID和本索引路线定向读取完整相关条款 |

## 1.1｜2026-12-16当前权威来源与成果指针

本节只登记当前有效文件/成果及其职责，不复制CURRENT状态快照，也不定义施工顺序。当前任务状态读取根目录CURRENT；施工顺序、范围、依赖和授权只读取PLAN。

| 文件/成果 | 当前有效版本或状态 | 当前Blob SHA / 说明 |
|---|---|---|
| 唯一施工计划 `tasks/implementation/MAB/PLAN.md` | V3.50 | Blob `3151f648a40afa73ab400eb2e2dbd8113c07839c`；承接V3.49条件性启动授权，新增§18.10.60记录第一批6项B3来源核查及A/B/C准入判断；第五步仍处于剩余准备核验阶段 |
| 唯一B3施工图 | 内容V1.39 | `9765a49514d01fb382b7129dd12a47f2a2044e4b`；本轮未修改B3正文 |
| G0-G5机器Gate专业合同 | 正文V3.1；文件名V3.0 | `specs/data-production/gates/G0-G5_MACHINE_GATE_CONTRACT_V3.0.md`；B3引用的唯一文件；未发现V3.1替代文件，按正文V3.1使用。`Human_Review_Deliverable_Contract.md`为DESIGN_TARGET_NOT_APPLIED，不作为现行依据。 |
| 308项工程审计矩阵 | V5.04 | `af0ac32e5f0c4933ac72cd8998d7d656a8775c10`；原始工程审计证据基线 |
| 第二—第三—第四步统一承接矩阵 | 2026-12-16 V0.3（当前唯一分类总账） | 308行/66列/308唯一ID；最终七类36/3/0/45/170/14/40；每项有分类来源和逐项定位；Blob `370b7492cb5dc48083842ee63c171d9ddffce3b2`；V0.2保留为历史版本 |
| 第五步分类处理与执行验收标准 | `tasks/implementation/MAB/MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD.md` V0.2 | 七类处理原则、三条主线，以及308项能力实际建成、逐项完成状态、跨能力集成/真实业务验收和整体准出标准；不替代PLAN、不授权正式施工 |
| 308项最终处置策略总表 | `tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv` | 308行/308唯一ID/32列；逐项分类、B3/专业合同、FE/BE/DATA/E2E、生产证据、策略、任务、依赖、主线、验收、证据缺口和成熟度；六项DLG来源核查已增量回写；Blob `313a5a611f92495c66973607fd5ba1c4d176313a`；执行策略登记，不是能力母集 |
| 第五步启动准备报告 | `tasks/results/MAB/MAB_第五步启动准备与308项分类策略核定报告_20261216_V0.1.md` V0.1 | 记录308项分类、原20项KNO重映射、三条主线、策略成熟度、阻断项与Owner启动结论；PREPARATION_COMPLETE_WITH_BLOCKERS |
| 第五步第一阶段第一批6项B3来源核查报告 | `tasks/results/MAB/MAB_第五步第一阶段第一批6项B3来源核查与施工准入核验报告_20261216_V0.1.md` | DLG-001/002/003/007/004/005逐项来源核查、前序状态继承、B3/专业合同覆盖边界及A/B/C准入核验；6/17完成，批次结论FIRST_BATCH_SOURCE_REVIEW_COMPLETE_WITH_GAPS |
| I-1能力级B3逐项审查矩阵 | V1.0 | 42行/42唯一ID；Blob `8e6278d8943f07accb727012db64ecaca0d01662` |
| I-1 B3设计依据反向审查报告 | V1.0 | Blob `3b60fe37916ab406241c28606212f5a06021c7ac` |
| I-1内部独立复核报告 | V1.0 | 执行方第二轮复核；正式Reviewer签署PENDING；Blob `805d0176c08d291b8ec744ade594ac8a1b2629e6` |
| I-2能力级B3逐项审查矩阵 | V1.0 | 39行/39唯一ID；Blob `bdd530df8c8b7b4b175137dae7d7359f1bee4f26` |
| I-2 B3设计依据反向审查报告 | V1.0 | Blob `3769f79da17f77ea6c0bb5b768a4ed455e258eb3` |
| I-2内部独立复核报告 | V1.0 | 执行方第二轮复核；正式Reviewer签署PENDING；Blob `f5edbbabe6f143dd482b054deac54e91d783ead5` |
| I-3能力级B3逐项审查矩阵 | V1.0 | 16行/16唯一ID；Blob `b4d6bc5a50e94f3507e6c9508e3e4650b196be44` |
| I-3 B3设计依据反向审查报告 | V1.0 | Blob `9e2edce406b72cf28abbf6aa67fae51e17f521a8` |
| I-3内部独立复核报告 | V1.0 | 执行方第二轮复核；正式Reviewer签署PENDING；Blob `36660a4ce268b30f445c6b37339ecf40cd4998d8` |
| II-1能力级B3逐项审查矩阵 | V1.0 | 35行/35唯一ID；Blob `ac7a7a588f87de50ee4d0dd74717068da0b1c2bc` |
| II-1 B3设计依据反向审查报告 | V1.0 | Blob `dbad52e638f8742a23f93732e6e976cd5fc08102` |
| II-1内部独立复核报告 | V1.0 | 执行方第二轮复核；正式Reviewer签署PENDING；Blob `e813fc878b7cde9a5dbc0e7b5466f7dbec882412` |
| 308项主判定矩阵 | V1.0 | `fead5f3d4d94982a3d29b227711374bcdffb8ffd`；Ⅰ=124、Ⅱ=86、Ⅲ=98、Ⅳ=0，本轮不修改 |
| 308项全局收口报告 | V1.0 | `e2c23be09cd8458c470e27207bb0d7ce264d83e1`；第二步—第四步衔接及生产验证必要性全局结论 |
| 308项两类承接路径映射表 | 2026-12-15 V1.0 | `c2c9228e4960328c47410e95ca79eff2496b8457`；I=137直接进入第四步，II=171先进入第三步再进入第四步 |
| 308项两类承接路径最终报告 | 2026-12-15 V1.0 | `fdb37afd43f97a22f34607d66af60bef41dc9b98`；派生映射，不替代308项主判定矩阵 |
| 98项触发核实总表 | V1.0原始成果 | `8bafe25f0613fd531383ae71f3d3563423cb8f11`；保留触发状态A=0、B=13、C=85，属于98项Ⅲ类的证据状态，不是308项最终承接分类 |
| 98项触发核实最终报告 | V1.0原始成果 | `a715adfcef1c846a0f877592275569fd1b417c40`；记录A=0、B=13、C=85及逐项触发证据/补证路径 |
| 第三步308项执行状态台账 `tasks/results/MAB/MAB_第三步补充执行清单_308项四类工作标签与交叉关系矩阵_20261215_V0.5.csv` | V0.5（2026-12-15） | 308行、110列；V0.4原107列逐格继承，新增本轮云端证据日期/引用/结论3列；V0.4保留为前版基线 |
| 第三步本地一次性交接结果报告 `tasks/results/MAB/MAB_第三步本地一次性交接执行结果_20261215_V0.1.md` | V0.1（2026-12-15） | Blob `73092fa131c95a19dbc949904763ada5f4d5f67f`；本地执行方原始逐项结果，不代表独立复核结论 |
| 第三步本地一次性交接成果独立复核报告 `tasks/results/MAB/MAB_第三步本地一次性交接执行成果独立复核报告_20261215_V0.1.md` | V0.1（2026-12-15） | Blob `1b2edb8bc1ef5c85ba95551d9160768cde708941`；独立复核后40 PASS、126 NOT_VERIFIED、5 HOLD；第三步未准出 |
| 第三步云端补充审查报告 | V0.1（2026-12-15） | tasks/results/MAB/MAB_第三步剩余任务云端补充审查与准出评估报告_20261215_V0.1.md；Blob 449ba3c3bf0c55670a595e794dc2693b07a7103c；85/86/79/229项本轮云端补充结论 |
| 第三步本地定点只读补证包 | V0.1（2026-12-15） | tasks/results/MAB/MAB_第三步剩余任务本地定点只读补证一次性交接包_20261215_V0.1.md；Blob 465e86867f7e5689c72ed6f6a2ec476d8d4bd377；13项，既有会话/对象只读，不重复85项，不处理5项HOLD |
| 第三步13项本地定点只读补证报告 | V0.1（2026-12-15） | tasks/results/MAB/MAB_第三步剩余任务本地定点只读补证报告_20261215_V0.1.md；Blob 2b6d7de9fac54ab29cbbb9c7e24ffe1414496ad0；13/13检查、有效新证据0、NOT_VERIFIED 13；第三步仍NOT_READY |
| 当前状态镜像 | 根目录 `CURRENT.md` | 只读顶部当前状态、核验HEAD、唯一断点和下一动作；必须按TASK_EXECUTION_PROTOCOL核验新鲜度 |
| 过程证据账 | `tasks/implementation/MAB/progress.md` | 追加式过程记录；按当前任务回查最新相关回执，不把旧记录当作当前状态 |

本节中列出的专项成果是其各自职责范围内的正式证据；它们不替代PLAN，不自动改变第五步范围或授权。下方历史条目按原记录时点保留，不能仅凭旧条目中的“当前”“下一批”文字推导当前状态。

## 2. 必须跨任务继承的稳定决策

| 决策ID | 稳定决策 | 原始权威来源 | 必须继承的任务 |
|---|---|---|---|
| PDW-CHAIN-01 | PDW-00—PDW-06为七个正式工作包，按唯一顺序递进；PDW-06是在PDW-05推进过程中后续增补并正式纳入，不是附属任务 | PLAN §6；阶段B总报告V1.1 §B0.3 | 所有阶段B/C；涉及全平台设计的后续任务 |
| PDW-PROTOTYPE-01 | PDW-00—PDW-06的HTML原型是递进继承、叠加和校准链；前序HTML仅作阶段参考与溯源 | PLAN §6；阶段B总报告V1.1 §B0.3 | 所有阶段B/C及全平台设计/工程映射任务 |
| PDW-R4-01 | PDW-06 R4是PDW递进设计链的最终整合视觉/结构参照；一般架构/工程规范仍以MHKA-02及其唯一授权下位合同为准。但在Owner明确授权的MAB-PDW-RETRANSLATION-01及其后续阶段C工作面施工范围内，PDW-00—06最终签收成果是产品体验验收依据，R4是屏幕级布局/视觉/交互基线；不得将该任务级体验基线误作全局架构或技术规范 | PDW交付包总索引V1.3；MHKA-02 §14—§16；本轮融合报告 | 设计溯源、视觉对照；工程执行读取MHKA-02及正式合同 |
| PDW-SPECIAL-01 | 七个工作包各自最终签收成果作为设计来源和历史追溯证据；其有效规则须按职责吸收到MHKA-02下位体验合同或MHKA-03—05及专业合同，PDW文件本身不再承担现行规范责任 | PDW交付包总索引V1.3；本轮逐项吸收映射报告 | 仅来源追溯；不得作为工程执行规范 |
| MAB-REPORT-01 | 阶段B总报告原文件路径保持唯一；V1.1是Owner正式签署历史，当前连续更新内容版本为V1.2。B0.2另有PLAN明确授权的唯一专属详细成果报告；不得另建并列阶段总报告 | PLAN V1.55 §7.1.1；阶段B报告V1.2 §14；阶段B报告治理标准 | B0—B5及签署后专项 |
| MAB-B0.2-REPORT-01 | B0.2唯一专属报告完整承载核查原则、权威身份、56项双向矩阵、11项差异/待补证、Owner审核事项和自检；是B0.2唯一详细成果及B0.3直接执行依据。阶段B总报告V1.1只保留阶段级摘要、状态与成果导航。 | PLAN V1.48 §7.1 B0.2/B0.3、§7.1.1；B0.2专属报告§1—10 | B0.2、B0.3、B1（按B0准出继承） |
| MAB-B-REVIEW-01 | 取消独立B3-R阶段；其设计权威一致性审查、必要修订/Owner裁决、B0/B1/B2继承性审核和B3施工图继承修订责任分别纳入B0、B1、B2、B3 | PLAN V1.48 §7.1 B0—B3；阶段B总报告V1.1及原B3-R历史附件 | B0、B1、B2、B3、B4、B5 |
| MAB-B0.2-OWNER-CLARIFICATION-01 | 历史Owner决策：MHKA/合同是完整架构体系，PDW是产品设计来源；有效产品范围/用户体验要求须由架构/合同按职责承接，技术层不得未经Owner批准改变已签收设计目标；现有有效系统能力优先继承；双组件仅适用于Studio/EXP/WATCH，HOME/Admin/Personal Space不强制舞台容器。其设计内容继续有效，但现行规范身份已由MHKA-02及其下位体验合同承接，不再以PDW作为现行权威。 | B0.2专属报告V1.0 §1.1及§4—§10；本轮融合报告 | 设计溯源及本轮B0—B3继承核验 |
| MAB-B0.3-OWNER-APPROVAL-01 | Owner于2026-12-02正式批准B0.2差异矩阵与B01—B07、DE01、G01处理方向，并授权执行方专业判断B02—B07领域模型/事件/API/权限/持久化/跨合同映射；G02/G03逐项工程Mapping进入B1。仅授权设计/合同文档修订，不授权生产工程。 | B0.2专属报告V1.0末尾《B0.2 Owner正式审核回执与B0.3授权》 | B0.3、B1—B3 |
| MAB-B0.3-OUTCOME-01 | B0.3历史批准的移动五项导航、ProductLevel、PersonalDataGrant、Receipt分层等继续有效；本轮新增MHKA-02下位体验合同、MHKA-03空间证据语义和API/SECURITY/PERSISTENCE/EXPERIENCE/AGENT合同增量。API-081/Schema/RLS及未验证运行能力继续HOLD。 | 阶段B总报告V1.1 §B0.11；本轮PDW实质融合报告V1.0 | B0—B3再核验及后续B4 |
| MAB-B3-DRAFT-01 | 原B3施工图册V1.0为历史初版；原始Blob SHA c1534f2f6202eaadb6afa6d862966efe730a2a76，已由本轮B3在同一文档ID/路径上继承修订，不再作为当前最终施工图。 | 原B3施工图册V1.0历史Blob；PLAN V1.48 §7.1 B3 | 历史记录 |
| MAB-B3-FINAL-01 | B3 V1.4及其七项PASS是历史事实，仅对原限定施工范围有效；该决策形成时唯一施工图为同一文件路径、内容版本V1.5，现由V1.11继承。V1.5 §11—§16新增屏幕级、Demo、API/Schema/RLS/Runtime和跨面实施合同；40项Mapping最终复核为25 PARTIAL、12 FAIL、3 HOLD、0 PASS。 | B3 V1.5 §11—§16；阶段B总报告V1.2 §14；PLAN V1.55 §7.2 | 本轮阶段B专项及新Stage C范围 |
| MAB-PDW-FUSION-01 | PDW有效设计要求已正式进入MHKA-02及其唯一详细体验下位合同，并按专业责任进入MHKA-03/05及EXPERIENCE/API/SECURITY/PERSISTENCE/AGENT/DATA合同；PDW只保留历史来源身份；B0—B2再核验完成，B3最终准出PASS；B4已PASS；H-18仍PARTIAL/BLOCKED_REAL_DATA。 | 本轮融合报告V1.0；MHKA-02 §14—§16；体验合同V1.0；B3施工图V1.4 §10.9；阶段B总报告V1.1 §13 | B5及阶段C准入判断 |
| MAB-B4-BATCH-01 | B4已在阶段B唯一总报告V1.1 §13完成阶段C七项任务与40项B3 Mapping映射、R-01—R-13回归矩阵、依赖/阻塞清单和阶段C交接条件；现行唯一任务编号为STC-00—STC-06；B4 PASS仅表示施工组织准出，不授权任何STC任务。 | PLAN V1.52 §7.1 B4、§7.2；阶段B总报告V1.1 §13；B3施工图V1.4 §3/§5/§6/§7.3/§9 | B5、阶段C交接 |
| MAB-STC-NUMBERING-01 | 阶段C唯一任务编号为STC-00—STC-06：STC-00准入与基线冻结，STC-01—STC-05五个建设批次，STC-06全平台集成/回归/最终验收/Owner签收；施工准备、批次验收、缺陷修复和回归是任务内部控制环节，不另设编号。原C0—C6仅保留为阶段B历史材料旧称，不得用于当前施工。 | Owner明确决定；PLAN V1.55 §7.2；阶段B总报告V1.2 §14 | 所有阶段C任务 |
| MAB-STC-DEPENDENCY-01 | 当前阶段C技术依赖按PLAN V1.64 §7.2；另受MAB-STC-03-OWNER-SEQUENCE-GATE-01当前Owner执行冻结门约束：STC-01为共同底座；STC-01通过后STC-02（HOME/EXP）、STC-03（Studio/Admin）、STC-04（Personal）按各自依赖推进，不强制整批串行；STC-05可施工WATCH自身能力，但C-02—C-05按源端/目标端就绪连接；STC-06在本轮获准的STC-01—05批次验收后执行。C-01归STC-02，C-02—C-05归STC-05，C-06通用Host基础归STC-01并由各工作面渐进适配。保留STC-00—STC-06编号、40项Mapping和R-01—R-13，不增加阶段编号。 | PLAN V1.62 §7.2（依赖规则继承V1.60）；B3 V1.11 §14—§16；MAB-STC-V22-01 | STC-00—STC-06及阶段C执行顺序/准入/准出 |
| MAB-STAGE-C-01 | 阶段C必须等待B0—B5全部完成、阶段B总报告Owner签署，并另获Owner独立启动授权 | PLAN §7.1 B5、§7.2 | B5及所有阶段C任务 |
| MAB-STC-READINESS-AUDIT-01 | 阶段C启动准入专项审查报告V1.0的NOT_READY是其成文时历史结论（当时B5未签署、阶段C未授权）；随后阶段B V1.1已由Owner签署，旧范围STC-00—STC-06已执行并部署。该报告不能作为B3 V1.5新范围的准入依据；该历史结论形成时新范围以MAB-STC-REENTRY-01、PLAN V1.55 §7.2及B3 V1.5为准，当前以MAB-STAGE-C-AUTH-02、PLAN V1.62及B3 V1.11为准。 | `tasks/results/MAB/墨痕_MAB阶段C启动准入与STC施工计划合理性专项审查报告_V1.0.md` §0、§2—§8；PLAN V1.55 §7.2；阶段B总报告V1.2 §14 | 新范围STC-00重新准入 |
| MAB-STAGE-C-AUTH-01 | Owner于2026-12-04正式授权STC-00准入核验；随后另有MAB-STC-01-AUTH-01和MAB-STC-02-06-AUTH-01授权STC-01—STC-06。以上旧授权均限定B3 V1.4范围，旧批次已执行、CI成功并部署生产，Owner体验签收待完成；不覆盖B3 V1.5新范围。 | progress.md 2026-12-04阶段C授权回执；CURRENT.md；PLAN V1.54 §7.2 STC-00 | STC-00准入及所有后续阶段C任务 |
| MAB-STC-01-AUTH-01 | Owner于2026-12-04正式授权STC-01建设批次（全局体验底座与唯一墨痕宿主；主责Mapping G-01、G-03—G-07、C-06）。授权范围=按PLAN V1.54 §7.2 STC-01及冻结B3施工图V1.4实施与批次验收；STC-02—STC-06仍未获准。批次内条件门继续有效：真实Agent Runtime事件接线按P1-02（H-07/H-11）专业授权门分段；涉表RLS/GRANT变更按P1-01逐表门；生产DB/Storage/RLS/部署及付费模型调用不随本批次授权自动获准。该授权仅覆盖B3 V1.4旧范围，STC-01旧批次已执行；不授权B3 V1.5新范围。 | progress.md 2026-12-04 STC-01授权回执；CURRENT.md；PLAN V1.54 §7.2 STC-01 | STC-01及所有后续阶段C任务 |
| MAB-STC-02-06-AUTH-01 | Owner于2026-12-04正式授权STC-02—STC-06全部剩余批次（独立批次授权、一次下达）。授权范围=按PLAN V1.54 §7.2 STC-02—STC-06定义及冻结B3施工图V1.4实施、批次验收与阶段C最终验收：STC-02 HOME/EXP（G-02、H-01、H-02、X-01—X-04、C-01）；STC-03 Studio/Admin（S-01—S-04、A-01—A-04、M5-01、M5-03）；STC-04 Personal Space（P-01—P-03、W-05）；STC-05 WATCH（W-01—W-04、C-02—C-05）；STC-06全平台集成、R-01—R-13回归、最终验收与Owner签收。执行顺序按PLAN §7.2依赖规则：STC-02/03/04按自身依赖推进、不强制串行；STC-05真实消费依赖STC-03合法发布链、C-02—C-05逐端点核验；STC-06在STC-01—STC-05批次验收后执行。批次内条件门继续有效：真实Agent Runtime事件接线按P1-02（H-07/H-11）专业授权门分段；涉表RLS/GRANT变更按P1-01逐表门；生产DB/Storage/RLS/部署、生产数据迁移与付费模型调用不随本授权自动获准；H-03—H-05未关闭时WATCH进度正向路径保持HOLD；W-04 rights/Storage未满足保持HOLD；H-18高级空间能力仍受真实来源/专业证据门约束；STC-06 Owner签收须Owner在真实运行产品上最终体验。该授权仅覆盖B3 V1.4旧范围，STC-02—STC-06旧批次已执行；不授权B3 V1.5新范围。 | progress.md 2026-12-04 STC-02—STC-06授权回执；CURRENT.md；PLAN V1.54 §7.2 STC-02—STC-06 | STC-02—STC-06及阶段C最终验收 |
| MAB-ENG01-HIST-01 | 仓库内MAB-ENG-01增量交接书是2026-11-02历史快照，不是当前任务书或独立权威；未被现行权威正式承接的旧约束不自动生效 | PLAN §0.4；AGENTS §3；`tasks/implementation/MAB/inputs/MAB-ENG-01_Codex_工程施工增量交接书_20261102.md` | 所有MAB任务；尤其B0—B3 |

| MAB-PDW-RETRANSLATION-01 | Owner于2026-12-05明确授权本专项：PDW-00—06最终签收成果作为产品体验验收依据，PDW-06 R4作为屏幕级布局/视觉/交互基线；技术转译、架构一致性、API/Schema/RLS/GRANT/Agent Runtime和工程可实现性由执行方承担。该授权不修改PDW原型或MHKA-00—05，不授权生产代码、数据库、权限、部署或Stage C施工。MAB-HOME-BLUEPRINT-01与MAB-EXP-BLUEPRINT-01均属于该文档施工授权范围，不构成STC-02代码施工授权。 | Owner本轮正式任务授权；B3 V1.7 §11—§16；阶段B总报告V1.2 §14 | 本专项及Owner后续明确授权的修订STC范围 |
| MAB-M5-PDW-CONTINUITY-01 | 2026-12-08初始审查确认M5既有生产能力仍在，优先KEEP/ADAPT；其Personal Live未接线、Studio Web无D00—D05入口、LIVE_TEST未就绪等判断均为当时快照，已被2026-12-09审计更新。当前能力继承与真实断点以MAB-STC06-AUDIT-RECTIFY-01为准。 | M5→PDW生产能力接续审查报告V1.0（历史基线）；STC-06能力继承与真实接续断点审计报告V1.0 | STC-06 Live-first接续施工与集成验收 |
| MAB-STC06-LIVE-FIRST-AUTH-01 | Owner于2026-12-08先授权依据清理与M5→PDW审查，之后授权STC-06 Live-first实施准备；其`LIVE_TEST_ENVIRONMENT_HOLD`及“不得使用当前生产库测试账户”的旧口径已由MAB-LIVE-FIRST-PROD-ACCEPT-01正式取代。生产真实验收入口与允许范围只按后者、PLAN V1.76及B3 V1.18执行。 | Owner 2026-12-08初始授权（历史）；MAB-LIVE-FIRST-PROD-ACCEPT-01；PLAN V1.75 §7.2 | STC-06真实系统接续、真实Owner体验 |
| MAB-LIVE-FIRST-PROD-ACCEPT-01 | Owner于2026-12-08裁决「按生产验收走」：**取消新建LIVE_TEST云端隔离环境作为STC-06启动前置**，以现有生产库＋Vercel部署作为Owner真实体验入口。依据：`apps/web`无Supabase客户端依赖与anon key下发，全部数据访问经服务端`set local role mohen_app_runtime`；历史M5仅有生产与本地隔离链两级环境；唯一用户即Owner；STC-06终局本就要求`LIVE_PRODUCTION_ACCEPTED`与`OWNER_ACCEPTED`。新启动口径=完整库备份与可验证还原证据＋专用真实测试账户（非DemoActor）＋体验期不触碰既有真实业务数据＋跨Owner/匿名隔离证明取自`scripts/test-k3-db.mjs`、`scripts/test-mab-http.mjs`与CI。生产RLS/GRANT整改降为并行独立生产安全任务，不阻断本批启动且仍须单独授权。 | Owner 2026-12-08「按生产验收走」授权原文；PLAN V1.76 §7.2 STC-06启动前置第4—5条；B3 V1.18 §18.4 | STC-06全部实施、生产真实体验与Owner签收 |
| MAB-STC06-DOC-RECTIFY-01 | 2026-12-09按Owner已生效的`MAB-LIVE-FIRST-PROD-ACCEPT-01`，定点纠正B3 §17.4/§18.3/§18.4与PLAN唯一指针：现有生产Supabase＋Vercel是Owner真实体验入口，不再新建LIVE_TEST云端环境；但完整备份/还原证据仍PARTIAL、跨Owner/匿名负向证明NOT_VERIFIED、CI Auth Coverage FAIL，STC-06集成验收不得准出。明确M5既有能力优先KEEP/ADAPT，不得因PDW界面未接线而重建。未修改代码或生产配置。 | Owner裁决`MAB-LIVE-FIRST-PROD-ACCEPT-01`；2026-12-09 STC-06审计报告V1.0；PLAN V1.76；B3 V1.18 | STC-06真实系统接续与最终集成验收 |
| MAB-STC06-AUDIT-RECTIFY-01 | 2026-12-09独立复核M5真实能力与PDW Live接续：确认M5 Project/Research/Asset/DirectorPlan/WorkRevision/Runner/Publish/WATCH真源仍在；更新Personal G1—G3已落生产且Live读取已接线、Studio Web来源入口已存在但当前PDF/SHL载体不支持等事实；当前CI Auth Coverage FAIL、备份覆盖需刷新、B3 §18.4与生产验收裁决冲突（已由MAB-STC06-DOC-RECTIFY-01/B3 V1.18定点纠正）。最新CI run 48197991716仍因10条Personal Route级鉴权覆盖失败；备份/还原PARTIAL、跨Owner/匿名负向证明NOT_VERIFIED。结论STC-06继续实施但集成验收未就绪；不修改代码/生产配置/权限。 | `tasks/results/MAB/STC06_M5_PDW_能力继承与真实接续断点审计报告_20261209_V1.0.md`；main HEAD `3015701b`；PLAN V1.75（后续V1.76同步）；B3 V1.17（后续V1.18纠偏）；CI run `48194928853`及后续run `48197991716`；Supabase只读核验 | STC-06剩余施工、文档纠偏与R-01—R-13最终验收 |
| MAB-LIVE-FIRST-01 | Owner于2026-12-08正式裁决：墨痕唯一产品建设目标为真实系统能力（Live-first）；PDW-00—06及R4中的静态样例/模拟交互仅表达设计意图，不要求建设Demo产品或先验收Demo。允许使用专用测试账户、少量真实预置测试数据/作品和隔离LIVE_TEST环境体验真实业务；认证、API、权限、数据库持久化、任务执行、Revision及跨面流程必须调用真实实现。Fixture/Mock仅限自动化测试设施。M5既有生产能力必须先核实并优先继承/适配，不能因PDW新界面未接入或Live HOLD推定其缺失。STC-06须等待依据清理和M5→PDW生产能力接续审查完成，并由Owner确认新准入；旧STC06_START_CONDITION_MET不再有效。该裁决不解除任何生产安全/权限/数据/Runtime/部署HOLD。**其中允许使用隔离LIVE_TEST作为真实体验环境的旧执行选项，已被MAB-LIVE-FIRST-PROD-ACCEPT-01取消；STC-06真实Owner体验入口现按现有生产环境执行。** | Owner 2026-12-08正式同意执行的Live-first路线；PDW交付包总索引V1.4 §10；PLAN V1.73（历史）；B3 V1.16 §12、§17（历史） | 所有STC工作面接续施工、生产真实Owner体验与STC-06启动/验收 |
| MAB-B3-V15-01 | B3唯一施工图原路径不变，该决策形成时内容版本V1.5（现由V1.11继承）；V1.4 PASS保留为历史结论，V1.5 §11—§16是当时的屏幕级/技术施工合同，旧§4“非权威合同”说明由§13实施合同补足。 | B3 V1.5 §4、§11—§16；PLAN V1.55 §7.2 | 新Stage C准入与施工 |
| MAB-B3-V16-01 | 历史版本：B3唯一施工图曾为V1.6，在V1.5基础上新增HOME施工依据A—F（§11.3.1—§11.3.7）；现已由V1.7继承，V1.6不再是当前施工图。 | B3 V1.6 §11.3.1—§11.3.7；PLAN V1.56 §7.2；现行以MAB-B3-V17-01为准 | 历史版本与HOME补全溯源 |
| MAB-STC-V16-01 | 历史版本：PLAN V1.56曾同步B3 V1.6及HOME读取路线；现已由PLAN V1.57继承，V1.56不再是当前唯一施工计划。 | PLAN V1.56 §7.2；B3 V1.6 §11.3.1—§11.3.7；现行以MAB-STC-V17-01为准 | 历史版本与STC-00/01实际执行输入 |
| MAB-B3-V17-01 | B3唯一施工图原路径与文档ID不变，历史内容版本V1.7，已由V1.8继承；在V1.6 HOME补全基础上新增EXP施工图§11.4.1—§11.4.13，明确R4/PDW-03/PDW-00最小读取路线、EXP屏幕/行为/对象/事件/状态/API/持久化/协作/证据/交接/差距/验收；不改变40项Mapping、STC批次责任或授权门。 | B3 V1.7 §11.4.1—§11.4.13（Blob SHA 7ddd3bc17f2ac4b5f43bb5f70659d5d4413a2585）；R4 Blob 0102249b419409ee6696347db81ce9527b0e9435；PDW-03 Blob f8c27ff3402e8149b42f1b8e280e11e28da48eeb；PDW-00 Blob 07b72d3ec958c2b569450212c8c51a65f88c142d | STC-02 EXP施工准备及后续EXP验收 |
| MAB-EXP-BLUEPRINT-01 | EXP施工执行方以B3 V1.7 §11.4.1—§11.4.13为唯一EXP屏幕级施工合同；R4为最终体验基线，PDW-03为EXP正式设计合同，PDW-00为全局MoHen协作合同。当前main代码差距已逐项映射；Demo范围可按STC-02施工，Live持久化/RLS/Runtime/H-13/H-18保持各自HOLD；本次不授权代码或生产施工。 | Owner本轮正式指令；B3 V1.7 §11.4.1—§11.4.13；PDW-03 §13—§17.21；R6/R7报告；当前main源码Blob见B3 §11.4.7 | STC-02 EXP施工与独立技术审查 |
| MAB-STC-V17-01 | 历史版本：PLAN V1.57曾是STC-00—STC-06唯一任务合同；相对V1.56仅同步B3 V1.7 EXP施工图和STC-02 EXP最小读取路线，不改变STC编号、40项Mapping、批次责任/依赖/准入/准出或Owner/专业授权门。 | PLAN V1.57 §7.2；B3 V1.7 §11.3.1—§11.4.13及§16；MAB-STC-V16-01 | STC-02—STC-06当前任务组织与准入/准出 |
| MAB-HOME-BLUEPRINT-01 | HOME施工执行方可直接以B3 V1.6 §11.2、§11.3.1—§11.3.7、§12、§13及G-02/H-01/H-02/C-01为施工合同；设计源核对路线按§11.3.1最小读取R4、PDW-01 §23.2—§24.6/§27、PDW-00 §9.2—§9.6。六项补全覆盖设计权威、视觉、交互、27项Fixture/Live隔离、组件工程映射、STC-02边界及验收；不授权STC-02施工。 | B3 V1.6 §11.3.1—§11.3.7；R4 Blob SHA 0102249b419409ee6696347db81ce9527b0e9435；PDW-01 Blob SHA 5e9fc3d0cf07734751d689bb90d54283a62da588；HOME V0.3 Blob SHA 77738a04b25a8364194adddf17a571eaefe88ce3；PDW-00 Blob SHA 07b72d3ec958c2b569450212c8c51a65f88c142d | STC-02及HOME独立技术审查 |
| MAB-PROD-DB-AUDIT-01 | 2026-12-05 Supabase只读审计：9张表策略存在但RLS未启用；public.explore_sessions和public.watch_sessions RLS开启但无行策略；watch_sessions缺Owner/Revision；当前无personal/governance/experience独立Schema；20个mutable search_path函数及12组重复宽松策略告警。仅为只读证据，不授权数据库修改。 | Supabase项目fwrhxddcpkibsnmddcfl只读Schema/Policy/GRANT/Issue核验；B3 V1.5 §13.4—§13.5；阶段B总报告V1.2 §14.5 | STC-00及STC-01—05对应安全/数据任务 |
| MAB-STC-V15-01 | PLAN V1.55 §7.2是STC-00—STC-06当前唯一任务合同；保留原编号、40项Mapping ID和R-01—R-13，重新明确每批输入、工作范围、M5资产、UI替换、API/Schema/权限、Demo/Live验收、回归和准出。V1.54及更早任务分配保留为历史，不作为V1.5新范围执行依据。 | PLAN V1.55 §7.2；B3 V1.5 §16；阶段B总报告V1.2 §14 | Owner新授权后的Stage C施工 |
| MAB-STC-REENTRY-01 | 2026-12-04对STC-00—STC-06的Owner授权仅覆盖B3 V1.4和当时范围；不自动扩展到B3 V1.5。2026-12-05本任务只授权阶段B文档修订；修订后Stage C新范围仍NOT_AUTHORIZED，必须由Owner另行授权。 | Owner本轮正式任务授权；PLAN V1.55 §7.2；B3 V1.5 §15—§16；阶段B总报告V1.2 §14.8 | 新STC-00及STC-01—STC-06 |
| MAB-STAGE-C-AUTH-02 | Owner于2026-12-05正式下达《MAB Stage C 正式施工指令》：基于B3 V1.5与PLAN V1.55重新启动阶段C，先执行STC-00，通过后严格按PLAN V1.55推进STC-01—06；所有提交必须推送GitHub main。权限边界：本授权不等于Live生产权限、数据库修改权限、Vercel部署权限或付费服务调用权限自动获批；数据库Migration、生产Schema、RLS/GRANT、Storage、Vercel配置、生产部署、付费模型调用必须逐项核对对应授权条件。验收分层：DEMO_PASS/LIVE_PASS/CI_PASS/DEPLOY_PASS/OWNER_UX_SIGNOFF不得相互替代；Owner最终签收必须建立在真实运行产品上。B3 V1.8/PLAN V1.59是后续施工依据文档补充，不扩大本授权；本授权取代MAB-STC-REENTRY-01中"新范围NOT_AUTHORIZED"的状态，但旧B3 V1.4范围授权（MAB-STAGE-C-AUTH-01等）的效力边界不变。后续B3 V1.6/V1.7/V1.8/V1.9与PLAN V1.56/V1.57/V1.58/V1.59/V1.60仅补全施工依据及指针，不扩大原授权；STC-02代码提交序列已进入main，执行方技术自检记录DEMO_PASS，但Owner尚未验收本地运行效果，部署及Owner体验签收待完成；Owner明确要求在STC-02本地效果验收前暂不启动STC-03。 | Owner 2026-12-05正式施工指令原文；PLAN V1.55 §7.2；B3 V1.5 §15—§16 | STC-00—STC-06全部任务 |
| MAB-STC-00-V15-01 | STC-00重新准入于2026-12-05判定PASS（STC-00_PASS_WITH_LIVE_HOLDS）：PLAN V1.55 §7.2 STC-00第7条四项准出条件全部满足；施工输入Blob冻结见STC-00报告§2；40项Mapping整改基线冻结为25 PARTIAL/12 FAIL/3 HOLD/0 PASS，处置A=17/B=13/C=8/共享=2；登记D-01—D-06（需Owner决策）与E-01—E-08（继续HOLD，含m1 HTTP红灯run 47375439520、生产HTTP/浏览器NOT_VERIFIED）。允许进入STC-01；Live RLS/GRANT、Personal/WATCH Schema、Runtime接线等HOLD门不因本判定解除。 | `tasks/results/MAB/墨痕_STC-00_StageC重新准入与基线冻结报告_20261205_V1.0.md`；PLAN V1.55 §7.2 STC-00；B3 V1.5 §14 | STC-01—STC-06及40项Mapping整改 |
| MAB-STC-01-V15-01 | STC-01于2026-12-05判定PASS（STC-01_PASS_WITH_LIVE_HOLDS）：PLAN V1.55 §7.2 STC-01第10条准出条件全部满足。全局底座=唯一统一状态宿主（静态悬浮宿主已替换）+六工作面V2适配合同（getContext/getAllowedActions/getReturnAnchor/subscribeTaskState）+全局AppShell按R4重组；Demo运行底座=进入/退出/重置、确定性模拟任务状态机、Receipt/结果返回（全程simulated标记）、sessionStorage持久化与网络隔离守卫（Demo零/api/**调用）；Live段=Host只呈现QUIET+诚实HOLD态（E-04/P1-02）。API/Schema/RLS/GRANT/Storage/Vercel/部署/付费模型零变更；不创建第二Agent/Runtime/ExecutionReceipt。40项全局计数维持25/12/3/0至STC-06统一复核；本批7项分段状态见报告§3。 | `tasks/results/MAB/墨痕_STC-01_全局体验底座唯一MoHenHost与Demo运行底座交付报告_20261205_V1.0.md`；PLAN V1.55 §7.2 STC-01；B3 V1.5 §11.2/§12/§13.1—§13.3/§13.6/§13.9；PDW-06 R4 | STC-02—STC-05及C-06渐进适配 |
| MAB-STC-02-AUTH-01 | Owner于2026-12-05正式授权STC-02建设批次（HOME知识世界与EXP对象驱动探索；主责Mapping G-02、H-01、H-02、X-01—X-04、C-01 HOME→EXP）。授权范围=按PLAN V1.57 §7.2 STC-02及B3 V1.7 §11.3.1—§11.3.7、§11.4.1—§11.4.13、§12、§13.1—§13.9实施HOME/EXP自身能力与C-01、批次验收，完成后推送GitHub main并部署供Owner审核。本批仅授权Demo/UI与既有只读Live能力施工；不自动授权生产数据库Migration/Schema/RLS/GRANT、Storage、付费模型调用、真实Agent Runtime接线（P1-02/E-04）或H-13/H-18证据门；Live写入保持HOLD。 | Owner 2026-12-05本轮正式任务指令；PLAN V1.57 §7.2 STC-02；B3 V1.7 §11.3.1—§11.4.13 | STC-02及后续STC-03—STC-06 |


| MAB-STC-02-ACCEPTANCE-URL-01 | Owner于2026-12-05确认`https://mohen-agent-2-0-nbvcind2e-napoles1.vercel.app`为STC-02 UI唯一验收地址。Vercel只读核验：preview部署`dpl_3XsEBfYDqspA3AR5HAfwqWtfXeBH`，构建提交`c4012b95f464194bf2378cab199f42061a3c7994`，创建于2026-12-05T13:26:40.051Z，READY。生产别名`https://mohen-agent-2-0.vercel.app`当前指向`dpl_2TWip98jLiAr4DBmhX4QJhbFyvXS`（实例`mohen-agent-2-0-38152buug-napoles1.vercel.app`，提交`936aa28c`，STC-01-R2），不得作为STC-02验收地址。Owner在该唯一地址检查UI后明确不满意；OWNER_UX_SIGNOFF保持未通过，R4差异核对/修复以该地址构建提交为基线。本决策只固化验收地址唯一性，不授权alias/promote/部署/数据库/权限变更。 | Owner 2026-12-05指令；Vercel CLI `inspect`/`list`只读证据；CURRENT§5；本条progress回执 | STC-02差异核对、最小修复、Owner复验与STC-06签收 |
| MAB-STC-02-UX-AUDIT-01 | 2026-12-06 STC-02独立产品体验验收报告V1.0判定FAIL：当前main审计HEAD为c2aec6b64f088c112e4fb9cb3e4fa4f9e23ea83e；代码证据确认4项P1、3项P2。最近READY Preview构建提交c4012b95不包含STC-02代码提交5f32da2a（比较结果领先12个提交），故本次视觉/交互实测NOT_RUN；CI成功但Playwright仅解析规格、未启动浏览器。Owner体验签收未完成，STC-03继续暂缓。本决策不授权整改、部署或下一批施工。原MAB-STC-02-ACCEPTANCE-URL-01地址保留为历史唯一地址记录，但当前部署不再是STC-02代码验收对象。 | `tasks/results/MAB/STC-02_施工成果产品体验独立验收报告_V1.0.md`；PLAN V1.60 §7.2；B3 V1.9 §11.3—§11.4；PDW-00/01/03及PDW-06 R4 | STC-02验收结论、后续整改授权、有效Preview核验与STC-03准入状态 |
| MAB-B3-V18-01 | 历史内容版本V1.8：B3唯一施工图在V1.7基础上新增Studio §11.5.1—§11.5.10和Admin §11.6.1—§11.6.12；当前Blob 75a11a6e69177bda4deaa1b30192806fbce792dc的正文包含上述内容，但头部元数据仍残留V1.7，本轮V1.9已纠正该标记并继续继承。 | B3 V1.8正文§11.5—§11.6，Blob SHA 75a11a6e69177bda4deaa1b30192806fbce792dc；PLAN V1.59及progress.md MAB-STC-03-BLUEPRINT-01 | 历史版本追溯 |
| MAB-STC-V18-01 | 历史记录：PLAN V1.58曾为STC-00—STC-06唯一任务合同；现由MAB-STC-V19-01（PLAN V1.59）继承。 | PLAN V1.58 §7.2，历史Blob SHA 923f94ad9391b7cc4853009d1b1ed48b024fa616；B3 V1.8 §11.3—§11.6及§16；MAB-STC-V17-01 | 历史版本与决策追溯 |
| MAB-STC-V19-01 | 历史任务计划V1.59；其后唯一施工计划依次由V1.60、V1.61继承，当前为V1.62。V1.59仅校准B3 V1.8指针、STC-02实际状态及STC-03 Owner暂缓安排；原40项Mapping、批次依赖和授权门继续有效。 | PLAN V1.59 Blob SHA f639e674a0db596e9ef307fb8370eb05cd6c7fd2；B3 V1.8历史版本；MAB-STC-V18-01 | 历史版本与决策追溯 |
| MAB-STC-03-BLUEPRINT-01 | Owner授权完成STC-03 Studio/Admin页面基线核查、当前main工程差距识别、B3唯一施工图补全及独立技术审查。STC-03真实施工对象按PLAN V1.57确认，为Studio/Admin，Mapping S-01—S-04、A-01—A-04、M5-01、M5-03；补全后按PLAN V1.59与B3 V1.8执行。STC-03代码施工未启动；Owner当前要求等待STC-02本地效果验收，且STC-03仍须另行批次授权；本任务不授权生产代码/API/Schema/RLS/GRANT/Storage/Runtime/Vercel/部署。 | Owner本轮正式任务指令；PLAN V1.57/V1.59 §7.2 STC-03；B3 V1.8 §11.5—§11.6；PDW-02/04/00及R4；当前main源码证据见progress.md | STC-03后续经授权代码施工及独立验收 |

| MAB-KNO-008-009-OWNER-INPUT-01 | Owner于2026-12-14明确：用户贡献可成为历史研究线索但不自动成为历史事实；资料可信度依来源、证据、交叉核查和研究过程，不以身份认证替代；身份/资格认证仅按平台管理与合规需要；隐私、同意、用途/范围、公开、署名/匿名、撤回必须明确；L8候选线索须经D00审查，不直写L0正式Source/Truth。该产品输入关闭KNO-008/009原产品语义待裁决状态；字段/API/权限/状态机由技术设计负责。 | Owner 2026-12-14《MAB第五步启动前完整准备审查》正式授权；准备审查报告V1.0 §3 | KNO-008、KNO-009及所有依赖参与/贡献/候选来源的第五步设计 |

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
| PDW-06 | `tasks/implementation/PDW/PDW-06_WATCH浏览与内容消费工作面完整继承设计正式入口_V0.1.md`；`a9a54092144b9d5d6c81d5b3d750c39eaee27ab1` | §7｜R5五层交付自检与正式关闭回执；R4 Owner签收记录见§5 | CLOSED / OWNER_APPROVED / SELF_CHECK_PASS_WITH_LIMITATIONS | `tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html`；`0102249b419409ee6696347db81ce9527b0e9435` |

**核验约束：** 上表Blob SHA是本轮融合时从main读取的当前实体定位值；历史B0—B3初始Mapping曾使用R4旧Blob `aa2a31a6238d42d793a75d6bb1fdffce8104e00a`，不得将旧SHA误作当前R4。后续启动任务仍须重新从main读取并核对入口与实体SHA。若路径、版本、SHA或回执状态不一致，先确认是否为正常版本更新、修正本索引，再判断是否HOLD；不得以旧SHA直接认定来源失效。PDW-04 R5原型实体SHA已登记为`1479f99adb2ef4eb880804d30a13a026b1b309c5`；本轮B0.1已从main重新读取并核验该实体及Owner签收/关闭回执，原“未固化SHA”提示已失效。


**全平台原型实体（必须核验，不得只读报告）：**
- 唯一R4 HTML：`tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html`；Blob SHA `0102249b419409ee6696347db81ce9527b0e9435`。
- R4交付报告：`tasks/implementation/PDW/PDW-06_R4_全平台整合HTML交互原型交付与自检报告_V0.1.md`；当前main Blob SHA `bda3ed44157decb0104cb56e5747b026bddd87f3`（启动时仍须重新读取main并核对）。
- R5正式收口报告：`tasks/implementation/PDW/PDW-06_R5_五层交付自检与正式收口报告_V0.1.md`；Blob SHA `2d24ac3765e69dd85e65fcb66ca52c04d4d1a6c5`。
- PDW-06正式入口：`tasks/implementation/PDW/PDW-06_WATCH浏览与内容消费工作面完整继承设计正式入口_V0.1.md`；Blob SHA `a9a54092144b9d5d6c81d5b3d750c39eaee27ab1`。

## 4. PDW与M阶段任务输入路线

**PDW-00—PDW-06：** 启动某一PDW工作包时，读取PLAN §6中该工作包完整条目、对应正式入口的当前有效章节、前序工作包的最终签收成果（仅限本包明确继承部分）、本标准，以及本轮涉及的原型父实体。只对本包明确继承或新增的决策读取原始章节；不通读无关历史研究，也不把前序HTML当作并列原型。制作/审查全平台整合原型时，按PDW-BASE-01至PDW-SPECIAL-01读取R4唯一原型及专项责任来源。

**M0—M8：** 读取PLAN §3/§5中当前M阶段完整任务条款、对应MHKA-05及M5/D-L-G/身份权限/数据/发布等专业合同的相关完整条款；再按任务涉及的Mapping ID读取当前main代码、调用链、测试及适用运行证据。M5任务不得只读UI或阶段摘要，必须按专业合同确认数据真源、Owner/Project作用域、D/L/G、Gate、Registry、Runner和发布/撤权边界。

## 5. 阶段B唯一成果与任务输入路线

**当前阶段B/Stage C状态（2026-12-08）：** 阶段B V1.1已由Owner签署；阶段B总报告内容版本V1.2。当前唯一施工计划为PLAN V1.74，唯一全平台施工图册为B3 V1.17；PDW-00—06及R4仍为签收设计基线。Owner正式裁决MAB-LIVE-FIRST-01：不建设Demo产品；允许专用测试账户、隔离LIVE_TEST和少量真实预置数据体验真实业务；Fixture/Mock仅用于自动化测试。依据清理已完成，M5→PDW生产能力接续审查已完成，报告为M5_PDW_Live_First_生产能力接续审查报告_20261208_V1.0.md。M5真实Project/Research/D00—D05/DirectorPlan/WorkRevision/投稿发布/WATCH读取能力仍存在，优先KEEP/ADAPT；HOME/EXP/Admin部分/Personal/MoHen Host存在Live接线缺口。Owner已授权新STC-06进入Live-first实施准备，当前状态STC06_AUTHORIZED_TO_START / LIVE_TEST_ENVIRONMENT_HOLD。当前云端10张业务表RLS未启用，正式链迁移历史与仓库文件不一致，禁止直接在当前生产库发放测试账户；须先建立/核实安全隔离的LIVE_TEST环境。H-18仍PARTIAL/BLOCKED_REAL_DATA；Personal Live、WATCH进度Live和MoHen Runtime仍按专业合同保持相应HOLD。

**阶段B阶段级总报告：** `tasks/results/MAB/墨痕_全平台统一工程交接审查与实施基线_20261201_V1.1.md`（只承载阶段级摘要、状态与成果导航）；当前main Blob SHA `bc67142cb3cb4ca35c006a2b0088fa74c2f03a09`（B5新增§B5后）。

**B0.2唯一专属报告：** `tasks/results/MAB/墨痕_B0.2_MHKA架构与专业合同双向核查及差异解决方案报告_20261202_V1.0.md`（完整矩阵与差异方案；B0.2/B0.3必读，B0.3直接依据）。

**当前阶段B关键输入实体基线（2026-12-02核验）：**
- 阶段B总报告V1.1（阶段级摘要、状态与成果导航；不再承载B0.2矩阵）：当前main Blob SHA `5f7ccd012e02e6219bb68fb6aa90f3e958777876`。
- B0.2专属报告V1.0（56项矩阵、11项差异/待补证及逐项处理方案）：路径见上方；当前Blob SHA `b99a10487b7013660d8ed9bfb4a8bc14585c3c39`（含Owner正式批准回执及B0.3差异处理结果索引）。
- B3唯一施工图册V1.17：`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`；当前Blob SHA `662fddb615da8953af5698a2232b6259f9f9c968`；V1.4/V1.5及V1.11—V1.15均保留为历史形成记录，当前施工解释以V1.17 §12、§17、§18为准。
- 原B3-R/B0实质性继承审查矩阵V1.0：`tasks/results/MAB/attachments/MAB-B3R_B0_实质性继承审查矩阵_V1.0.md`，Blob SHA `4c04778c1e072a2f904b2cec3cdd004c981db346`；作为历史实质审查证据及B0本轮待继承核验输入，原记录含OWNER_DECISION_REQUIRED事项；不构成独立阶段或新的权威层级。
- 每次启动均须从main重新读取实际SHA。SHA变化不自动判为失效，但必须先比较变更内容、确认版本身份及对本任务输入的影响；必要时更新本索引后再继续。

**当前再核验结论优先声明：** 本节B0/B1/B2原始任务描述记录首次执行时的输入、范围和准出条件；不得将其历史措辞（例如仅38项、旧R4输入或WAITING状态）当作本轮当前任务状态。本轮状态以本节开头的当前状态、专项融合报告及B3当前施工图V1.16为准；V1.2仅为历史版本，不作为当前施工输入。

**B0｜PDW设计权威基线定稿、现行架构/合同差异审查与获批定向修订**
- **本轮融合后再核验：** PASS；原B0.1—B0.3签收事实保留，当前唯一规范层级已由MHKA-02及其下位体验合同承接，OWNERSHIP_MAP已定点修订。
- PLAN：完整§7.1 B0.1、B0.2、B0.3及§0；严格按三个子阶段顺序执行。
- 历史继承输入：原B0完整成果及Owner历史确认；原B3-R/B0基础核验、实质审查矩阵和五批记录中与本轮核对直接相关的证据。仅作为历史证据，不构成本轮审核对象或独立阶段。
- **B0.1｜PDW设计权威基线定稿：** 以PDW-06正式签收成果及R4完整HTML实体为全平台整合基准；逐包审核PDW-00—PDW-05各自最终正式签发成果及其签收/关闭回执。只核验最终签发版本、实体路径/SHA和正式回执；明确禁止审核过程稿、过程报告、中间原型、推进记录、未签发草案及其他过程成果。形成唯一PDW设计权威基线表，明确R4整合基准与各专项最终签发成果的继承关系和专项独有责任。
- **B0.2｜架构/合同反向核对及Owner审核：** 以B0.1定稿表为唯一PDW设计输入，核对GitHub main现行MHKA-00—05及直接适用的专业合同/工程规范。按条款逐项记录已承接、缺失、冲突、重复、不适用、工程未实现和证据不足；形成差异、影响、拟修改文件/章节及解决方案，写入阶段B唯一总报告V1.1，提交Owner审核。不得在Owner明确通过前修改架构或合同正文。
- **B0.3｜获批方案定向修订：** 仅在Owner明确审核通过后，按批准的差异ID/方案/文件/章节范围，定向修改现有MHKA及专业合同/工程规范；保留前后版本/SHA、批准依据和影响记录，完整回读并核验跨文件一致性，更新AUTHORITY_INDEX/CURRENT/progress。未批准或附带条件未满足的项目保持原状并HOLD/DEFER。
- 专业合同输入：以阶段B总报告附录A、B0.2差异对象和历史审查矩阵定位相关合同；只读取直接适用合同的完整相关条款、定义、例外、责任、授权和验收，不无差别全读所有合同。
- 输出：B0.1 PDW权威基线表（阶段B总报告V1.1 §B0.10）；B0.2差异审查及解决方案报告（总报告V1.1对应章节/登记附件）；B0.3经Owner批准的现有架构/合同文件定向修订及版本核验记录。不得建立平行总报告。
- 准出：B0.1基线定稿；B0.2报告经Owner明确审核通过；B0.3获批修改完成并自检；总报告/索引/状态/过程证据同步。任一环节未通过，B0保持HOLD，不得启动B1。

**B1｜全平台设计需求与既有工程能力逐项映射继承性复核**
- **原B1历史状态：** B1_COMPLETE / MAPPING_SELF_CHECK_PASS_WITH_LIMITATIONS（仅对原38项及当时设计基线有效）。**本轮再核验：** PASS_WITH_LIMITATIONS；原38项保留，新增G-07/B-01与X-04/B-02，合计40项；当前代码事实与缺口见融合报告§5。
- **本轮执行基线（历史记录）：** 起始main HEAD cd2c5f66ba7a98341aad67f53712bdc98d8f89b9；PLAN V1.45；B0_REVIEW_ACCEPTED；原38项Mapping逐项复核完成。本轮新增Mapping及最终结论见本节当前状态摘要和专项融合报告。
- **本轮设计输入：** 融合后的MHKA-02及其唯一详细体验合同、MHKA-03—05和适用专业合同；PDW交付包/R4/七份专项规范仅作来源追溯，不再是现行规范权威。
- **架构/合同输入：** 当前main MHKA-00—05、B0.3实际修订MHKA-02及八份修订合同；设计合同不等于生产实现。
- **B0.2输入：** 只读取B0.3差异处理索引和B1待核事项；不重做56项双向核查。
- **工程输入：** 原38项Mapping指定路径/调用链/测试及受B0.3影响的必要文件；当前Supabase只读Catalog/Schema/RLS/迁移证据。
- **重点结论：** G02/HOME、G03/WATCH、B07/API-081、Personal Space和PDW03-H13均已在原Mapping内形成结论；具体HOLD及责任见总报告B1.5。
- **历史准出：** 原38/38复核完成；本轮增量Mapping与状态见当前融合复核结论；不得把原B1准出条件当作本轮40项的完整映射证明。

**B2｜差异裁决、工程实施分类与授权边界继承性复核**
- **原B2历史状态：** B2_COMPLETE / IMPLEMENTATION_CLASSIFICATION_SELF_CHECK_PASS_WITH_LIMITATIONS（仅对原38项及当时设计基线有效）。**本轮再核验：** PASS_WITH_LIMITATIONS；G-07为ADAPT_EXTEND+ADAPT，X-04为NEW_ENGINEERING+ADD；原H-01—H-16/D-01—D-03继续有效，新增H-17/H-18保持HOLD。
- **PLAN：** 完整§7.1 B2及阶段B报告治理标准。
- **输入：** 本轮B1准出；原B2.1—B2.6及38项分类；B0最终权威清单；本轮B1更新的38项Mapping、证据索引和HOLD/DEFER/NOT_RUN/NOT_VERIFIED；现行MHKA/专业合同及当前main证据。
- **执行：** 逐项复核实施性质UI_ONLY/ADAPT_EXTEND/NEW_ENGINEERING/HOLD/DEFER与工程处理动作KEEP/ADAPT/REPLACE/ADD/DEFER双轴分类；对照B0/B1更新后的设计、合同和工程证据，更新最小实现边界、依赖、责任、批次、关闭条件、专业授权门和Owner裁决；继承H-01—H-16、D-01—D-03及个人数据/权限相关限制。不得修改生产工程或把B2分类当作施工授权。
- **输出：** 阶段B总报告V1.1差异裁决与实施分类表的逐项更新，继续使用原38项Mapping ID；不建并列报告或第二套Mapping。
- **历史准出：** 原38项均完成分类；本轮新增G-07/X-04的裁决及H-17/H-18状态以本轮融合复核报告和B3 V1.2为准。

**本轮PDW正式规范融合与B0—B3再核验结果 / 当前工程阻断（PLAN V1.48）**
- 唯一专项结果：`tasks/results/MAB/墨痕_PDW实质融合与B0-B3接续复核报告_20261203_V1.0.md`。
- 已正式修订MHKA-00/02/03/05、体验下位合同、EXPERIENCE/API/SECURITY/PERSISTENCE/AGENT/DATA合同、OWNERSHIP_MAP、experience-ui README、AGENTS、PLAN和本索引；PDW包不搬迁、不改写。
- B0：PASS；B1：PASS_WITH_LIMITATIONS；B2：PASS_WITH_LIMITATIONS；B3：PASS。唯一施工图V1.4保留40项施工单元，七项标准全部PASS；H-17 PASS/CLOSED；H-18 PARTIAL/BLOCKED_REAL_DATA，基础能力可施工、高级空间能力条件性开放。
- B3七项标准最终均PASS：系统支撑明确与工程任务可执行均按B3基础空间体验范围验收；S1—S4依赖真实数据/方法，S5依赖原图来源及使用权利，均设条件门。H-17证据见H2报告V1.0 §4—§6；H-18边界及实现证据见B3图册V1.4 §3/§9/§10.9、H2报告V1.0 §5—§10及相关专业合同。
- H-17已PASS/CLOSED；H-18仍PARTIAL/BLOCKED_REAL_DATA，但只阻断高级空间能力启用，不阻断B3基础施工图准出。B4已PASS，STC-00—STC-06与R-01—R-13整合结果见阶段B总报告V1.1 §13；B5未启动。H-18真实数据、方法/几何与生产正向验证条件见B3图册V1.4 §10.9、H2报告V1.0 §5—§10及API/DATA/SECURITY/PERSISTENCE合同。

**B4｜批次、依赖与回归整合**
- **当前状态：** PASS。Owner已授权完成B4；唯一成果见阶段B总报告V1.1 §13，STC-00—STC-06原工程范围及顺序继承、40项B3 Mapping全覆盖、R-01—R-13逐项完成批次/依赖/证据/关闭条件映射。H-17 PASS/CLOSED、H-18 PARTIAL/BLOCKED_REAL_DATA及其他HOLD/DEFER/NOT_RUN/NOT_VERIFIED均按原状态保留。
- **边界：** B4只完成施工组织，不授权阶段C或任一C批次；本轮未执行回归或生产工程。下一任务为B5。

**B5｜阶段B整合、自检与Owner签署**
- 输入：本轮本轮融合及B0—B4全部准出成果（含B0—B3再核验和B4前置条件）、唯一阶段B总报告V1.1及附件。
- 输出：检查设计权威/专业合同一致性、B0—B3继承链、最终施工图、Mapping/批次/回归、HOLD/DEFER/NOT_RUN、版本与链接；执行方自检后提交Owner正式签署。Owner签署前阶段B不关闭。

**B5本轮输入SHA与当前成果定位（2026-12-03）：**
- 起始main HEAD：6b73bd56f8f94b8b60366fbc8de8eb970e91a1cc；起始AUTHORITY_INDEX Blob 0f9a9bc0772db838336cde088858c33915fa71a7；起始CURRENT Blob 0e34b48a1f5747b933f7b080eea37bb6964ad114。
- 固定入口：AGENTS 5376d3dfd4fb5d8cf9644d4ac9dd8bd866e35589；PLAN V1.50 42baf3e719b05fe87a320be3c5312d612cee8de2；TASK_EXECUTION_PROTOCOL 2fad741a4d465a086d997f2d2c88cd656d64a7ae。
- 唯一总报告V1.1（B5前）da5c644a9cd5e48ab52495849fa29b7c212c9251；B0.2专属报告V1.0 0b3648d1af69c78863795cb373e5971b57ab1b16；B3施工图V1.4 13258f95e23a589c290a7ecbd6f017512e33e905。
- MHKA-00—05：be31cdadb3233ed8d6a3c7fc4a0be39ccf0db3e7 / 2fe9641cdfb0d354300c2cc464e893ebddf21b74 / a7ecadcfd2c5a7dc5bdab4365733f933eda926ab / 337647e00de9d1e7927eb130bc16e4465eb3d4b3 / 1adfc849a2643deea5bf4bbf6c76464808df9a83 / c8b179659ff983a1bb0c4069dbfc4e61e246cb49。
- 体验下位合同 cb096f2affd53a99f8ce0c07334acae794c9638e；DATA b6ecd2cd57b3add5bf08e876c03ac79b50330595；EXPERIENCE 9d001366ffaf8a262abc7883cc5885e0e15bc495；API f21fdd2c134726bda7adfae4b25fd6a183438942；SECURITY 98839d2246689c31f6afcf36870119ff75db1802；PERSISTENCE ba9b1ef96a94f10086bb63821dce52d900ac598b；AGENT 55acae846b894bedd1337c51e7bf698f04bb3610；AGENT_PRO 1d7a3fdb46302a3c6607bc47ced424a6c1f347e3；KALC ea96bd0c5519e2f2dd0470f67daf841489ea44d7；H1/H2/H3 2f92da3bbdce5ae98fdd53980eb719e1bca25afb。
- 本轮B5结果及Owner签署：阶段B总报告V1.1已完成B5自检并由Owner于2026-12-04正式签署；当前内容版本V1.2，V1.1签署历史保留。B5签署时阶段C尚未授权；Owner随后于2026-12-04授权并完成B3 V1.4旧范围STC-00—STC-06。当前B3 V1.5新范围未授权，须按MAB-STC-REENTRY-01另行授权。B5启动时输入SHA仅作历史快照。

## 6. Stage C输入路线（当前B3 V1.15 / PLAN V1.72；逐批授权）

- **当前正式授权：** MAB-STAGE-C-AUTH-02（Owner 2026-12-05正式Stage C重新启动指令）有效；旧B3 V1.4批次的执行/CI/部署结果仅作历史证据，不得代替V1.5/V1.6新范围验收。
- **当前真实状态：** STC-00重新准入PASS，STC-01全局底座PASS_WITH_LIVE_HOLDS；STC-02独立产品体验验收报告V1.0仍为FAIL（4项P1、3项P2）。历史唯一验收地址构建提交c4012b95不含STC-02代码提交5f32da2a；最新骨架查看Preview b8se95oku由fb2f7a69部署READY且包含STC-02代码，但Owner尚未指定其为正式唯一验收地址或完成签收，视觉/交互实测仍NOT_RUN；STC-03继续暂缓。STC-04施工图PASS_WITH_HOLDS、代码NOT_STARTED；STC-05 WATCH施工图PASS_WITH_HOLDS、代码NOT_STARTED、产品体验验收NOT_STARTED。Stage C总体重新授权不等于所有批次自动开工，也不扩大Live数据库、RLS/GRANT、Storage、Runtime、部署或付费服务权限。
- **唯一施工依据：** PLAN V1.72 §7.2；B3唯一施工图V1.15；阶段B总报告V1.2；本轮任务对应的Owner授权、Mapping、专业合同和真实工程证据。旧PLAN V1.54/V1.55与B3 V1.4/V1.5仅在对应历史批次/决策形成记录中保留原身份。
- **STC-02 HOME读取路线：** B3 V1.15 §11.3.1—§11.3.7、§11.4.1—§11.4.13、§11.9、§12.3、§13.1—§13.9及§14的G-02/H-01/H-02/C-01；HOME设计源仅按B3 §11.3.1读取PDW-01 §23.2—§24.6/§27、PDW-00 §9.2—§9.6及R4完整实体。不得重读无关PDW历史，不得以旧代码注释或旧原型代替施工图。
- **其他STC批次：** 只读取PLAN V1.72对应STC完整条款、B3 V1.15相应工作面/Mapping章节、对应PDW最终签收源及专业合同；按Mapping读取当前main代码、调用链、测试和适用运行证据。
- **历史审查报告：** tasks/results/MAB/墨痕_MAB阶段C启动准入与STC施工计划合理性专项审查报告_V1.0.md的NOT_READY是成文时历史结论；不覆盖Owner随后MAB-STAGE-C-AUTH-02，也不替代当前STC-02批次授权。
- **授权边界：** 生产DB/Schema/Migration、RLS/GRANT、Storage、Vercel配置/生产部署、付费模型和真实Agent Runtime接线，均须逐项满足专业Owner/PLAN授权门；不得由B3施工图、STC-00或STC-01 PASS推定获得。

### 6.1｜阶段C批次重排决策（历史来源：MAB-STC-BATCH-REALIGN-01）

- **历史权威来源：** Owner于2026-12-04授权旧范围阶段C施工计划定点修订；历史分配见PLAN V1.54 §7.2。当前任务合同以PLAN V1.72 §7.2及B3 V1.15为准。
- **当前批次主归属：** STC-01全局底座/Host/C-06；STC-02 HOME/EXP及C-01；STC-03 Studio/Admin；STC-04 Personal Space及W-05个人行为服务；STC-05 WATCH及C-02—C-05；STC-06唯一全平台集成验收。
- **编号语义：** C-01—C-05为跨工作面连接Mapping；C-06为全局Host与工作面适配Mapping；均为B3稳定Mapping ID，不是STC任务编号。
- **保持不变：** 40项Mapping ID、R-01—R-13测试主题/标准、STC-00—STC-06编号及现行专业授权门。V1.6仅补充HOME施工依据，不改变批次责任/依赖/准入/准出。
- **适用任务：** 所有STC-00—STC-06准入、施工、批次验收、回归和阶段C交接。


- **STC-04 Personal Space读取路线：** B3 V1.15 §11.7.1—§11.7.9、§11.9、§12.3—§12.4、§13.3—§13.5及§14中P-01/P-02/P-03/W-05/H-09/H-10/H-14/H-15；PDW-05/R4仅按B3 §11.7.1指定的最小章节读取。C-05及WATCH端到端接线归STC-05，不提前施工。
- **STC-05 WATCH读取路线：** PLAN V1.72 §7.2 STC-05完整条款；B3 V1.15 §3.6/§3.7、§9中W-01—W-05/C-02—C-05、§11.8.1—§11.8.8、§11.9.1—§11.9.2、§12.3—§12.4、§13.1—§13.9、§14及§16；设计源只读取PDW-06正式入口§5/§7、PDW-06 R5收口报告中WATCH关闭结论、R4完整HTML实体的WATCH区段、WATCH技术规范V1.1 §4/§6/§9.1—§9.5及PDW-00正式入口§9.2—§9.6；专业合同读取API_TOOL §10.6、SECURITY_ACCESS §12.4、PERSISTENCE_BINDING §6.4、KALC/EXPERIENCE相关WATCH条款。当前main代码路径/SHA和实时DB证据均已登记在B3 V1.11 §11.8.1/§11.8.7；不得重读无关PDW历史，不得把STC-04的Personal服务归入STC-05。
## 7. 历史文件效力登记

- `tasks/implementation/MAB/inputs/MAB-ENG-01_Codex_工程施工增量交接书_20261102.md`是2026-11-02历史交接快照，不是当前受控任务书或独立权威；其旧状态、路径和指令不得覆盖当前main、PLAN、CURRENT或真实证据。
- 任何历史资料/对话/Library副本只有在其具体约束被正式写入当前main中的Owner裁决、MHKA、专业合同或PLAN后，才按该正式归属生效。


## 8. PDW签收设计来源与历史追溯（非现行规范权威）

**来源入口：** `tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW唯一设计初稿交付包总索引与使用说明_V1.0.md`；正文标题V1.3；当前Blob SHA以main回读为准。包内R4 HTML和七份专项规范保留原路径、版本和Blob，作为设计来源、历史签收证据及视觉/结构对照材料。

**唯一R4实体（当前main版本）：** `tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html`；本轮核验Blob SHA `0102249b419409ee6696347db81ce9527b0e9435`。

**七份专项规范：** 全局底座V1.2、HOME V1.1、EXP V1.2、Studio V1.1、Admin V1.1、Personal Space V1.1、WATCH V1.1；具体路径和Blob SHA以包总索引和本轮映射报告记录为准。

**当前使用边界：** 不得把PDW包、R4或七份专项规范作为当前工程规范入口；不得要求工程执行者回读PDW历史过程文件。现行规范必须从MHKA-02及其唯一授权下位体验合同读取，技术能力按MHKA-03—05和各专业合同读取。PDW来源材料不迁移、不复制为第二套规范。

## 9. 现行产品体验规范权威链

- **上位产品体验权威：** `governance/mhka/MHKA-02_Humanistic_Product_and_Experience.md`；唯一掌管产品行为、工作面身份/职责、功能范围、体验模式、产品语义和体验验收。
- **唯一详细体验下位合同：** `specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md`；Blob SHA以main回读为准；受MHKA-02授权，承载全局视觉/布局/组件/交互、六工作面体验、跨面行为和可访问性验收，不与MHKA-02并列。
- **专业架构与合同：** MHKA-03—05及其专业合同分别约束知识/数据/几何主张、Agent/专业能力、API/接口/身份权限/持久化/运行。详细Owner和文件归属见OWNERSHIP_MAP。
- **治理与冲突：** MHKA-00负责权威生效、变更和冲突升级；Owner保留产品方向/重大架构取舍最终裁决。
- **历史材料：** PDW、旧五图/U07、CEI-01、M1、V0.9.1和工程CSS仅在现行MHKA/合同明确承接的范围内继续有效；其余历史视觉/布局/交互规则不再生效。

## 10. H0历史只读核验路线（已由§11 H1工程实施路线取代）

本节仅保留H0只读核验时的历史输入路线，不再作为当前实施状态；当前H1工程实施结果与H2准入建议以§11及H1正式报告为准。

- **PLAN：** PLAN V1.48中B3当前闭合任务、B0—B3本轮继承复核路线、B3七项施工图标准和§7.1.1报告治理规则；首次执行B0.1—B0.3/B1/B2/B3详细条款仅作为历史任务定义。
- **固定入口：** AGENTS.md、OWNERSHIP_MAP.md、PLAN.md、CURRENT.md、AUTHORITY_INDEX.md、TASK_EXECUTION_PROTOCOL.md；按各自规定完整/定向读取。
- **PDW来源：** 第8节唯一交付包总索引、R4实际HTML、七份专项规范；只作为设计来源，按内容映射读取，不作为现行规范。
- **现行架构：** MHKA-00—05；必须核对产品体验语义、知识/几何主张、Agent、软件/接口/权限/持久化和运行边界。
- **专业合同：** EXPERIENCE_CONTRACT、API_TOOL_CONTRACT、SECURITY_ACCESS_CONTRACT、PERSISTENCE_BINDING_CONTRACT、AGENT_CONTRACT、AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT、KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT、H1_H2_H3_AND_COMPONENTS_CONTRACT及按映射涉及的其他合同；只读取适用完整条款。
- **B0—B3成果：** 阶段B总报告V1.1（本轮状态摘要）、B0.2专属报告、原38项Mapping及本轮新增G-07/X-04、B2差异裁决、B3唯一施工图册V1.2及其七项验收标准。保留有效内容，按融合变化定点修订。
- **B-01/B-02特别映射：** GlobalSearch/NotificationCenter进入明确全局Mapping；EXP空间证据S1—S5进入明确EXP Mapping。不得仅凭概念相似宣告覆盖。
- **交付与准出：** 本轮唯一融合/再核验报告、MHKA/合同正式修订、B0—B3结果、修订B3施工图册和七项自检；更新OWNERSHIP_MAP、AGENTS、AUTHORITY_INDEX、CURRENT及progress。B3未满足七项标准不得进入B4。



**H-17/H-18云端只读证据入口（2026-12-03）：** 当前Schema/GRANT/RLS/表行数/迁移与空间对象核验结论见B3施工图V1.2 §10.5、阶段B总报告V1.1 §10.1—10.4；专业合同对应API_TOOL_CONTRACT §11.3、SECURITY_ACCESS_CONTRACT §13.3、PERSISTENCE_BINDING_CONTRACT §7.1。上述只读证据不构成生产修改授权，H-17/H-18均保持HOLD。


## 11｜H1/H2实际工程与验收结果（2026-12-03）

Owner已先后授权H1实际实施及H2专项真实测试。本节只记录当前工程证据，不重开B0/B1/B2，不改变PLAN任务顺序，也不构成H3/H4/阶段C授权。

- 施工计划：`tasks/implementation/MAB/PLAN.md` V1.49（本轮未修改）。
- H1正式报告：`tasks/results/MAB/H1_H17_H18工程实施报告_V1.0.md`。
- H2正式报告：`tasks/results/MAB/H2_H17_H18专项真实测试与闭合验证报告_V1.0.md`。
- H-17实现：`packages/data-access/src/notification-repository.mjs`、`apps/web/app/api/notifications/route.ts`、`apps/web/app/components/GlobalNav.tsx`、H1 Migration。
- H-18实现：`packages/data-access/src/historical-space-evidence-repository.mjs`、`apps/web/app/api/explore/spatial/route.ts`、`world.read_historical_space_evidence(text)`及主张—证据关联表。
- H2修复Migration：`supabase/migrations/20261203104507_h2_spatial_evidence_coverage_scope.sql`；生产Migration Ledger版本`20261203104507`，名称`h2_spatial_evidence_coverage_scope`。
- H2集成测试：`tests/e2e/h1-notifications-spatial.spec.ts`；隔离执行入口`pnpm test:mab:http`、`pnpm test:k3-db`。
- H2工程提交：`449979ab7688686e527844fa7bc6b0e3bc0d4af3`；Migration文件名对齐提交：`4f049ae01712cd7429a59d842c899b0206070d44`。
- CI证据：主CI `47089622097` PASS；隔离PG17 `47089622216` PASS；隔离HTTP/Chromium `47089622117` PASS（28 passed、1 skipped，H2新增两项均通过）。

### H2正式结论

- **H-17：PASS / CLOSED。** 两个实际注册账户、有效Session、通知Receipt触发器、GET/PATCH本人隔离、双向跨用户拒绝、幂等、已读生命周期、GlobalNav账户切换及失效账户拒绝均在隔离PG17/真实Next.js HTTP/Chromium环境通过。
- **H-18：PARTIAL / BLOCKED_REAL_DATA。** 认证API、空数据路径、隔离Fixture关系语义、topic-scoped覆盖统计和运行角色权限通过；生产真实历史空间主张0、关联0、空间适用证据0，PostGIS未安装，真实数据正向验收未执行。
- **H2总体：PARTIAL。** H-17闭合不抵消H-18数据阻断。
- **B3（H2执行时点）：PARTIAL，未重新验收。** 这是H2当时的历史状态；随后B3 V1.4曾按原限定范围取得七项准出PASS。2026-12-05专项复核已将V1.5作为当前施工图，40项最终状态为25 PARTIAL、12 FAIL、3 HOLD、0 PASS；V1.4旧PASS不得扩展为PDW完整体验PASS，详见本索引§12、B3 V1.5 §14和阶段B总报告V1.2 §14。
- **H3/H4（H2执行时点）：NOT_READY / NOT_AUTHORIZED。** 这是H2专项当时的任务边界；其后B3、B4、B5均已完成，阶段B V1.1于2026-12-04由Owner签署。Owner随后授权并完成了B3 V1.4旧范围STC-00—STC-06，CI成功并部署生产；该旧授权不覆盖B3 V1.5新范围。当前新Stage C范围仍NOT_AUTHORIZED，见本索引§6、§12。

### 生产数据与权限边界

Supabase项目`fwrhxddcpkibsnmddcfl`在H2时点已登记并应用H2 Migration；该时点安全顾问记录5张RLS未启用表。本轮2026-12-05只读复核发现当前有9张表存在策略但RLS未启用，public.explore_sessions与public.watch_sessions开启RLS但无行策略，另有20个mutable search_path函数和12组重复宽松策略告警。生产Schema/Policy/GRANT无任何修改；最新证据见本索引§12、B3 V1.5 §13.4—§13.5和阶段B总报告V1.2 §14.5。



**本专项权威边界说明（MAB-PDW-RETRANSLATION-01）：** 第8—9节原有PDW历史来源/MHKA现行规范关系继续作为全局治理历史；但Owner于2026-12-05作出任务级明确授权，本专项及新STC范围以PDW最终签收成果作为产品体验验收依据、R4作为屏幕级基线。该决定不将PDW升级为全局架构或技术权威，也不允许技术合同静默缩减体验。若出现真实安全、权利或技术不可行冲突，执行方必须明确证据、影响和最小替代方案，保持受影响能力HOLD并提交Owner，不得自行删减。


## 12. 2026-12-05｜V1.5当前正式交接基线与提交指针

- **文档集主提交：** fbac713d84f50acebd488846d0ad839797a3af45
- **指针/状态同步提交：** ac04e3d3bd5a072a8f8b8aa7f29e2abdc6a0e77d（本索引、CURRENT、progress及总报告状态同步）
- **父提交：** e1937325a75699e39397ff9d7d84af953b9c4ec5
- **提交Tree：** 3475a246f9b84564f7ecb99b2d16e7238af15d6e
- **提交方式：** main fast-forward；update_ref以expected_sha校验，无force push，无新分支。
- **本次7文件变更：** 根AGENTS.md、CURRENT.md、PLAN.md、AUTHORITY_INDEX.md、progress.md、阶段B总报告原文件、B3施工图原文件。
- **核心交付Blob：**
  - B3 V1.5：0ebbe90772422a2fed94a844ffc5e7e7467acad9
  - 阶段B总报告V1.2：84b59b8d6519d202540b3d7eab31e01e9ea1c222
  - PLAN V1.55：7da3d3e079ac7c2ded46f3a49f2a2bd1db477b7b
  - AGENTS.md：d1b9be8cd4bdd88acb9e9e2b6e5e1f52c46c8117
- **当前准入：** Demo/UI施工包READY_FOR_OWNER_REAUTHORIZATION；Live RLS/GRANT、Personal Schema、WATCH进度Schema和MoHen Runtime保持HOLD；新Stage C范围NOT_AUTHORIZED。
- **授权边界：** 本提交只修改权威文档与状态镜像；生产代码、数据库、权限、Storage、Vercel和部署均未修改。AUTHORITY_INDEX自身Blob不自引用，以本节Commit/Tree和GitHub main内容为准。


## 13. 2026-12-05｜B3 V1.7 EXP施工图补全与PLAN V1.57指针同步（历史记录）

- **当时B3施工图：** tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md，内容版本V1.7；Blob SHA 7ddd3bc17f2ac4b5f43bb5f70659d5d4413a2585；EXP详细施工合同§11.4.1—§11.4.13。该版本现由V1.8继承。
- **当时施工计划：** tasks/implementation/MAB/PLAN.md，版本V1.57；该版本现由V1.58继承。
- **EXP权威读取路线：** B3 §11.4.1；R4 Blob 0102249b419409ee6696347db81ce9527b0e9435；PDW-03 Blob f8c27ff3402e8149b42f1b8e280e11e28da48eeb；PDW-00 Blob 07b72d3ec958c2b569450212c8c51a65f88c142d；PDW-03 R6/R7报告Blob f0b6c6d9edaa2983e3257244eb1f897e18771b1d。
- **边界：** 本次仅文档补全与权威指针同步；EXP生产代码、API、Schema、RLS/GRANT、Agent Runtime、Vercel/部署均未修改；不改变STC-02范围、40项Mapping、STC编号、依赖或专业授权门。

## 14. 2026-12-05｜STC-02批次启动授权（MAB-STC-02-AUTH-01）

- **授权来源：** Owner 2026-12-05正式指令：将云端HOME/EXP施工图定点补全成果回写本地main（已回写，本地HEAD `e68ccb66`与origin/main一致）后，正式授权STC-02，按PLAN V1.57 §7.2与B3 V1.7执行施工，完成后推送GitHub main并部署上线提交Owner审核。
- **主责Mapping：** G-02、H-01、H-02、X-01—X-04、C-01（HOME→EXP）。
- **施工依据：** B3 V1.7 §11.3.1—§11.3.7（HOME）、§11.4.1—§11.4.13（EXP）、§12（Demo施工与隔离）、§13.1—§13.9（统一技术合同）；PLAN V1.57 §7.2 STC-02。
- **授权边界（不随本批自动获批）：** 生产数据库Migration/Schema/RLS/GRANT、Storage、Vercel配置（代码推送触发的既有自动部署除外）、付费模型调用、真实Agent Runtime接线（P1-02/E-04）、H-13/H-18证据门。Live写入保持HOLD；本批只施工Demo/UI与既有只读Live能力。
- **验收分层：** DEMO_PASS / LIVE_HOLD / CI_PASS / DEPLOY_PASS / OWNER_UX_SIGNOFF 分别记录；Demo通过不替代Live，Owner审核以真实运行产品为准。
- **施工回执：** 代码施工完成（DEMO_PASS），提交序列与测试证据见 progress.md MAB-STC-02-01 回执。

## 15. 2026-12-05｜B3 V1.8 STC-03 Studio/Admin施工图补全与PLAN V1.59指针校准

- **当前唯一B3施工图：** tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md，内容版本V1.15，Blob SHA be4c59beec86e257dd200439a0dc37fc9ff5a924；HOME §11.3、EXP §11.4、Studio §11.5、Admin §11.6、Personal Space §11.7、WATCH §11.8.1—§11.8.8及跨面§11.9.1—§11.9.2施工合同均已补全，包含当前代码行号、发布/修订生命周期和Vercel生产发布HOLD。
- **当前唯一施工计划：** tasks/implementation/MAB/PLAN.md，版本V1.72，Blob SHA c3071b53a4540971636de02d5871388e2d1afdee；40项Mapping、STC-00—STC-06编号/批次责任/依赖/授权门保持不变。
- **当前STC-02状态：** 代码提交序列已进入main，执行方技术自检记录DEMO_PASS；Owner尚未验收本地运行效果，部署与Owner体验签收待完成（CODE_PUSHED_MAIN / DEMO_TECHNICAL_SELF_CHECK_PASS / LOCAL_UX_ACCEPTANCE_PENDING / DEPLOY_PENDING）。Live写入与H-13/E-04保持HOLD。Owner明确要求STC-02本地效果验收前暂不启动STC-03。
- **设计权威读取：** R4 Blob 0102249b419409ee6696347db81ce9527b0e9435；PDW-02 Blob d56683fae964e80aadcb9b4e6d8e6c16b2fa71a7；PDW-04 Blob 841610e20373b23a7762ec84bdbd3e26e6ea4a0e；PDW-00 Blob 07b72d3ec958c2b569450212c8c51a65f88c142d；PDW-04 R6历史映射报告Blob 476cb6151c5ac6b70b58ee8d200ac416737d7804。
- **代码事实：** Studio旧三栏主体仍在但五阶段状态投影存在；Admin八工作区导航已存在、四队列仅部分真实接入；Studio/Admin的全局Host Adapter尚未形成Live任务事件链。当前main代码SHA和API证据见progress.md MAB-STC-03-BLUEPRINT-01。
- **施工图独立审查：** PASS（文档完整性与工程可执行性审查）；真实浏览器/键盘/读屏未运行，NOT_RUN；生产代码实现NOT_STARTED；产品体验验收NOT_STARTED；STC-03按Owner当前安排等待STC-02本地效果验收，且须另行取得批次授权。
- **边界：** 本轮只修改B3、PLAN、AUTHORITY_INDEX、AGENTS、CURRENT、progress；未改生产代码/API/DB/Schema/RLS/GRANT/Storage/Runtime/Vercel/部署；未改变40项Mapping、STC编号、批次责任、依赖或授权门。


## 16. 2026-12-05｜B3 V1.9 STC-04 Personal Space施工图补全与PLAN V1.60指针校准

| MAB-B3-V19-01 | B3唯一施工图原路径与文档ID不变，当前内容版本V1.9；新增STC-04 Personal Space R4体验施工合同补充，覆盖PDW-05最小读取路线、当前main代码事实、五区屏幕/交互、DemoSession/Fixture/Repository/Host、Demo网络隔离、Live身份/Grant/API/Schema/RLS专业HOLD、失败恢复、施工顺序、验收矩阵及P-01/P-02/P-03/W-05差距映射；修正V1.8头部元数据残留V1.7的问题。不改变40项Mapping、STC批次责任、依赖或授权门。 | B3 V1.9 §11.7.1；R4 Blob 0102249b419409ee6696347db81ce9527b0e9435；PDW-05正式入口Blob 13a0781652de2763830bc5fda5a5f9c67d8faddb；Personal Space技术规范Blob 715b6381b6eb4c0c55ed24ab32928431156370ad | STC-04 Personal Space施工准备与验收 |
| MAB-STC-V20-01 | PLAN V1.60为当前STC-00—STC-06唯一任务合同；仅将当前B3输入指针更新至V1.9，明确STC-04最小读取路线及文档施工图结果，不改变40项Mapping、STC编号、批次责任、依赖、准入/准出或专业授权门。STC-02仍待Owner本地效果验收；STC-03继续按Owner要求暂缓；STC-04生产代码NOT_STARTED且本轮文档授权不构成代码授权。 | PLAN V1.60 §7.2；B3 V1.9 §11.7.1；MAB-STC-V19-01 | STC-00—STC-06当前任务组织、状态及准入/准出 |
| MAB-STC-04-BLUEPRINT-01 | Owner授权完成STC-04 Personal Space（P-01/P-02/P-03/W-05）施工图核查、当前main真实代码差距识别、唯一B3施工图补全及执行方独立技术审查。结论为PASS_WITH_HOLDS：Demo/UI达到直接施工深度；Principal/Account、PersonalDataGrant、Live API/Schema/RLS/GRANT、Agent个人数据读取及C-05保持各自HOLD。仅修改文档与权威指针；STC-04生产代码NOT_STARTED，不构成代码施工授权。 | Owner本轮正式任务指令；PLAN V1.60 §7.2 STC-04；B3 V1.9 §11.7.1；PDW-05最终签收成果/R4；当前main源码Blob见B3 §11.7.1 | STC-04后续另行授权的代码施工与独立验收 |

- **STC-04真实施工对象：** P-01 Personal Space五区体验；P-02 Principal/Account与PersonalDataGrant/私有数据治理（专业HOLD）；P-03兴趣、Resume、Journey、Save、Note；W-05个人侧行为服务。C-05 WATCH端到端连接归STC-05，不提前施工。
- **当前代码核验：** /personal登录门、五区结构、A—H静态定义、行为契约及Personal Host adapter已存在；R4主体交互、个人Demo Repository和Live个人服务不存在；PersonalWorkbench无条件请求/api/auth/me，Demo模式需分流。
- **独立审查：** B3 §11.7.1覆盖屏幕/组件/状态/数据/网络/Host/失败/施工顺序/验收；Demo可直接施工，Live个人数据保持HOLD。真实浏览器运行未在本次文档任务执行，保留NOT_RUN。
- **边界：** 本次只修订B3、PLAN及权威状态记录；不改生产代码/API/Schema/Migration/RLS/GRANT/Storage/Runtime/G5/Vercel/部署；不启动STC-04代码施工；不改变STC-02 Owner验收等待和STC-03暂缓安排。


## 17. 2026-12-06｜STC-02 HOME / EXP施工成果产品体验独立验收（MAB-STC-02-UX-AUDIT-01）

- **唯一正式验收报告：** `tasks/results/MAB/STC-02_施工成果产品体验独立验收报告_V1.0.md`；报告结论`FAIL`。
- **审计基线：** main HEAD `c2aec6b64f088c112e4fb9cb3e4fa4f9e23ea83e`；STC-02施工代码提交`5f32da2a4ce44ccea9c454812a88df11194d7b66`；PLAN V1.60；B3 V1.9。
- **核心发现：** P1四项（HOME→EXP对象身份交接缺失、EXP动态视觉Surface缺失、EXP回退/分支导航缺陷、EXP→HOME返回锚点不完整）；P2三项（HOME漫游循环跳变、MoHen与EXP动作闭环/上下文精度不足、端到端测试断言不足）。
- **运行证据：** 最近READY Preview仍构建于`c4012b95`，不包含STC-02代码提交；无当前代码有效Preview。GitHub Actions CI #2791成功，但Playwright步骤仅解析规格、不运行浏览器；VISUAL_VERIFIED与INTERACTION_VERIFIED均未取得。
- **状态与边界：** Owner体验签收未完成；STC-03继续暂缓。报告只包含独立审计、证据和定点整改建议；未修改生产代码/API/DB/Schema/RLS/GRANT/Storage/Runtime/Vercel配置，未部署，未启动其他STC批次。整改、有效Preview部署和后续施工均等待Owner另行决定。


## 18. 2026-12-06｜STC-05 WATCH工作面与C-02—C-05跨面连接施工图补全（MAB-STC-05-BLUEPRINT-01）

| 决策/任务ID | 正式结论与效力 | 当前main依据 | 下游用途 |
|---|---|---|---|
| MAB-B3-V110-01 | B3唯一施工图原路径不变，内容版本V1.10；在原§11.8/§11.9下新增STC-05完整施工合同，覆盖R4体验、代码基线、W-01—W-04差距、Demo/Live隔离、数据/发布/媒资/进度、C-02—C-05输入输出/返回/权限/追踪、专业HOLD、施工顺序与验收；不改变40项Mapping/责任/授权门。 | B3 V1.10 Blob SHA 371515713d77de1945537398e90c1bfab16c361f；R4 Blob 0102249b419409ee6696347db81ce9527b0e9435；PDW-06入口a9a54092144b9d5d6c81d5b3d750c39eaee27ab1；R5报告2d24ac3765e69dd85e65fcb66ca52c04d4d1a6c5；WATCH规范f7ffe7430b76dc9e69a89f3e7fd8da3151e2d21e；PDW-00入口07b72d3ec958c2b569450212c8c51a65f88c142d | STC-05另行授权的代码施工与独立验收 |
| MAB-STC-V21-01 | PLAN V1.61为当前STC-00—STC-06唯一任务合同；只更新B3 V1.10指针、STC-05施工图状态/最小读取路线，并校准STC-02独立体验审计FAIL事实；不改变Mapping、批次顺序、责任、依赖或授权门。 | PLAN V1.61 Blob SHA 32e7046cc0752f004e19566caa5175fd4cdfd6aa；B3 V1.10 §11.8.1—§11.9.2 | 当前阶段C施工组织与准入/准出 |
| MAB-STC-05-BLUEPRINT-01 | Owner授权仅覆盖STC-05施工图核查、当前main工程差距识别、唯一B3补充、独立技术审查和权威记录同步。施工图结论PASS_WITH_HOLDS；生产代码NOT_STARTED；产品体验验收NOT_STARTED。W-02/W-03、W-04真实Storage、C-03/H-13、C-04/M5发布链、C-05/STC-04个人服务、C-06/Host Runtime分别保留专业HOLD/依赖。 | Owner本轮正式任务指令；PLAN V1.61 §7.2 STC-05；B3 V1.10 §11.8.1—§11.8.8/§11.9.1—§11.9.2；当前main源码Blob见B3 §11.8.1；Supabase实时只读证据见B3 §11.8.7 | STC-05后续另行授权代码施工；STC-06最终集成仍归STC-06 |

- **R4/PDW-06实体指针校准：** 当前R4 HTML Blob为0102249b419409ee6696347db81ce9527b0e9435；R4交付报告当前Blob为bda3ed44157decb0104cb56e5747b026bddd87f3；R5正式收口报告当前Blob为2d24ac3765e69dd85e65fcb66ca52c04d4d1a6c5。原本索引中的R4交付报告552a55cb...与R5报告6b3451b...已过期，本节已更正。
- **当前工程事实：** WatchGallery有目录/章节/出处基础，但缺R4完整策展世界与WATCH Demo Repository；WatchEntry仅支持home/search/explore；C-04的studio/admin来源被安全拒绝；C-03未接入；C-05个人动作禁用；API-081当前SQL与云端Schema不匹配；媒资代理存在但云端撤权/缓存未实测。
- **数据库事实：** public.watch_sessions仅3列、PK=work_id、2条无法归属的历史行、RLS开启但无policy，anon/authenticated有宽表级GRANT；目标迁移未应用。Supabase Security Advisor报告10张业务表RLS关闭；详见B3 §11.8.7。没有修改数据库或权限。
- **STC-02依赖状态：** 当前main已有独立体验验收报告V1.0，结论FAIL（4项P1、3项P2）；最近READY Preview不含STC-02代码，视觉/交互NOT_RUN，Owner签收未完成；STC-03继续暂缓。本次STC-05任务未修改STC-02状态或代码。
- **责任边界：** W-05 Personal行为服务由STC-04负责，STC-05只做WATCH端Adapter/C-05；C-06 Host底座归STC-01；STC-06最终集成与Owner签收归STC-06。
- **审查与边界：** 施工图PASS_WITH_HOLDS；Demo/UI合同达到本地开发平台直接施工深度；Live专业HOLD按B3逐项保留；未修改生产代码/API/Schema/Migration/RLS/GRANT/Storage/Runtime/G5/Vercel/部署，未启动STC-05代码施工。


## 20. 2026-12-06｜STC-02骨架Preview更新与STC-05依赖状态复核（MAB-STC-05-BLUEPRINT-01-R2）

| 决策/任务ID | 正式结论与效力 | 当前main依据 | 下游用途 |
|---|---|---|---|
| MAB-STC-02-PREVIEW-02 | 最新骨架查看Preview为https://mohen-agent-2-0-b8se95oku-napoles1.vercel.app，部署READY，构建提交fb2f7a69，包含STC-02代码提交5f32da2a；仅供Owner查看最新骨架效果，尚未被Owner指定为正式唯一验收地址或完成产品体验签收。STC-02独立产品体验验收报告V1.0仍为FAIL（4项P1、3项P2）；视觉/交互实测NOT_RUN。未执行promote/生产alias。 | CURRENT §5；progress.md 2026-12-06最新Preview回执；Vercel只读部署证据 | STC-02 Owner决定正式验收地址、实际浏览器体验和整改复验；STC-03准入仍暂缓 |
| MAB-B3-V111-01 | 当前B3唯一施工图V1.11；补齐当前main代码关键行号、发布/修订生命周期、WatchSession跨Revision处理和Vercel发布HOLD。 | B3 V1.11 Blob a9bf1e49741b663f66ec1a8f91d01ceca5c116a6；起始main HEAD 3ac32adbae8d6a48c5b5a82b76f7de1e5af44573 | STC-05后续施工 |
| MAB-STC-V22-01 | 当前PLAN V1.62；仅同步B3 V1.11和STC-05施工图状态/读取路线；不改40项Mapping、STC责任、依赖和授权门。 | PLAN V1.62 Blob 1eebb52bbf6c8d3ff362ce9fed1e2d5ba5cd3686 | 当前阶段C施工组织 |
| MAB-STC-05-BLUEPRINT-01-R2 | STC-05施工图PASS_WITH_HOLDS；生产代码NOT_STARTED；产品体验验收NOT_STARTED。C-02仍依赖STC-02 HOME正式体验验收，不能因有骨架Preview而解除。 | B3 V1.11 §11.8.1—§11.8.8/§11.9.1—§11.9.2；PLAN V1.62 §7.2 | STC-05后续另行授权施工 |



## 21. 2026-12-06｜STC-01全局底座设计基线独立审查（MAB-STC-01-DESIGN-AUDIT-01）

| 决策/任务ID | 正式结论与效力 | 当前main依据 | 下游用途 |
|---|---|---|---|
| MAB-STC-01-DESIGN-AUDIT-01 | 按Owner授权，以PDW-00—PDW-06最终签收成果及PDW-06 R4屏幕级基线，对当前main/B3 V1.11进行独立审查；总判定FAIL。原STC-01工程批次PASS_WITH_LIVE_HOLDS仅保留为B3 V1.5/PLAN V1.55冻结范围的历史结论，不被本报告撤销，也不得替代当前设计基线符合性验收。 | 审查HEAD 880da1598677b0a6acd2540c595bffa44809605f；PLAN V1.62；B3 V1.11 Blob a9bf1e49741b663f66ec1a8f91d01ceca5c116a6；PDW-00 V0.9 Blob 07b72d3ec958c2b569450212c8c51a65f88c142d；PDW-06 R4 Blob 0102249b419409ee6696347db81ce9527b0e9435 | Owner裁决D-01移动导航数量、D-02Footer形态、D-03墨痕入口定位；另行授权STC-01定点整改与浏览器复验 |
| 审查发现 | 明确工程发现：Header深色/64px与R4最终父壳偏离；Footer结构与链接不完整；Live Host暴露内部技术状态且缺输入；Studio保留局部第二消息线程；member显示“访客”；Admin固定入口侵入Header。 | 报告tasks/results/MAB/STC-01_全局底座设计基线符合性专项审查报告_V1.0.md；报告提交cab31bacdf16888678485ef351e7af811651d47f | 按报告分批整改；本记录不构成施工授权 |
| 证据边界 | 浏览器真实页面验证NOT_RUN；当前Preview READY但未被Owner指定为正式验收地址；CI #2806 success仅含Playwright规格解析，不含浏览器运行。 | Preview fb2f7a69；CI Run #2806 / 47593671061 | 后续必须取得真实浏览器/截图证据；不得把CI或静态代码写成视觉PASS |
| MAB-STC-01-DESIGN-RULING-01 | Owner于2026-12-06正式裁决D-01/D-02/D-03：①“六入口”=五项移动底栏+独立墨痕锚点的可见总数，底栏保持五项；②Footer采用R4最终30/28/0紧凑单行信息条为唯一可见形态，帮助/来源与权利/隐私由信息条真实链接或账户菜单承接，并同步体验合同§1.4与B3 G-03；③墨痕入口桌面bottom42px、移动端right14px与bottom calc(80px + safe-area)，同步Mark 56×56浅细边低阴影、Dock top56/宽400/面板410/70vh。该裁决解决设计权威冲突，不撤销审查FAIL，也不自动授权整改。 | 审查报告§14（tasks/results/MAB/STC-01_全局底座设计基线符合性专项审查报告_V1.0.md）；PDW-00 §10.20.2/§10.20.3；PDW-06 R4 HTML Blob 0102249b419409ee6696347db81ce9527b0e9435（`:326`/`:330`/`:344`/`:347`/`:351`/`:357`/`:397`）；体验合同§1.2/§1.4 | STC-01第二批定点整改、C-01合同回填和第三批真实浏览器复验的唯一设计裁决输入 |

**状态边界：**
- 不修改PDW签收成果、B3、PLAN或应用代码。
- 不修改数据库、Schema、RLS、GRANT、Storage、API、Agent Runtime、Vercel配置或部署。
- STC-02独立产品体验验收仍FAIL；本次共享底座问题影响STC-02签收。
- STC-03继续暂缓；本任务不改变阶段C批次顺序或授权门。
- 目录归属未改变，OWNERSHIP_MAP不更新；PLAN施工顺序/授权门未改变，PLAN不更新。

## 22. 2026-12-06｜STC-01第二批定点整改与第三批真实浏览器复验（MAB-STC-01-RECTIFY-01）

| 决策/任务ID | 正式结论与效力 | 当前main依据 | 下游用途 |
|---|---|---|---|
| MAB-STC-01-RECTIFY-01 | 按Owner批次授权，依D-01/D-02/D-03执行第二批定点整改E-01—E-08与第三批真实浏览器复验；结论`RECTIFY_BATCH2_DONE / LOCAL_BROWSER_VERIFIED`。只收敛全局壳、唯一Host用户可见表达、Studio单一委托回执与Admin工具区入口，并新增公开`/about`页面承接页脚真实入口。 | 起始main HEAD 5bfdcc40cbb4194ef16d3c7e43a90bfd69e00c8d；B3 V1.12；PLAN V1.63；体验合同§1.4；PDW-00 §10.20.2计数口径同步 | STC-01设计基线符合性复验输入；不替代Owner体验签收 |
| 复验证据层 | 本地隔离实例`http://127.0.0.1:3000`（Next 15.5.28 dev）真实Chromium，六工作面×1440×900/390×844：Header 56/50px、Footer 30/0px、Mark right25/bottom42（桌面浮动）与right14/bottom80（移动）、Dock top56/宽400且主区1440→1040、浮动面板410宽、移动面板362宽、横向溢出0、无console error、Live面板无RUNNING/COMPLETED。E2E`tests/e2e/stc01-global-shell.spec.ts`16/16通过（精确提交SHA与CI读回另记于progress）。 | 本轮提交序列；progress.md对应条目 | 作为代码级与本地浏览器级证据，只能表述为`LOCAL_BROWSER_VERIFIED` |
| 未覆盖与效力边界 | Vercel部署读回、正式唯一验收地址指定、屏幕阅读器/真实触屏设备实测、Owner体验签收均`NOT_RUN/NOT_DONE`；`MAB-STC-01-DESIGN-AUDIT-01`FAIL总判定不撤销。不授权STC-02复验、STC-03启动、STC-04/STC-05代码施工、R-01真实Runtime接线、数据库/Schema/RLS/GRANT/Storage变更、Vercel配置或部署。 | 审查报告§11、§14；PLAN V1.63 §7.2 STC-01第11条 | 后续任何复验/验收仍须Owner单独授权与真实部署证据 |

## 23. 2026-12-06｜STC-01本批正式唯一验收地址与部署读回（MAB-STC-01-ACCEPT-ADDR-01）

| 决策/任务ID | 正式结论与效力 | 当前main依据 | 下游用途 |
|---|---|---|---|
| MAB-STC-01-ACCEPT-ADDR-01 | Owner于2026-12-06授权“指定正式唯一验收地址并授权部署读回＋真机/辅助技术复验”。据此从干净工作树HEAD `8a53e075`创建单个Preview部署并读回；该地址为STC-01本批唯一验收地址，不promote、不改生产别名。 | 提交`8a53e0751c17f2ab41aa7475eedf6def946bb9d1`；CURRENT §5；progress MAB-STC-01-ACCEPT-ADDR-01回执 | Owner体验签收的唯一入口；复验证据链锚点 |
| 验收地址 | `https://mohen-agent-2-0-boiiomknd-napoles1.vercel.app`；部署`dpl_EyFG27fQDxcXUGqFPMUaYgGEdv2m`；preview/READY；创建2026-12-06 13:08:16 UTC+8。已开启Vercel Authentication（匿名302），Owner需登录态访问。被取代部署`dpl_B7D4f79RYzfMVYaFw3eqNgRkvgsc`（源`cd14bd50`）仅作过程证据。 | `vercel inspect`/`vercel curl`读回；部署CSS与HTML含本批标记 | 证据层`DEPLOY_READBACK_VERIFIED`（内容级），非浏览器渲染级DEPLOY_PASS |
| 证据分层 | 内容级部署读回PASS（路由状态码、HTML标记、CSS参数）；本地生产构建浏览器矩阵与辅助技术核验PASS（16/16 E2E、对比度AA、焦点可见、Escape回焦、200%放大无溢出、reduced-motion生效）；部署地址浏览器矩阵、物理真机、真实屏幕阅读器`NOT_RUN`；Owner体验签收`NOT_DONE`。 | `.mohen/stc01-a11y-after.json`、`.mohen/deploy/`（本地过程证据，不入库） | 不得以任一单项替代Owner签收 |
| 附带修复与发现 | 页尾9px文字对比度由3.84提升至6.17（`--mo-muted`→`--mo-ink-700`），并在E2E加AA下限断言；新发现既有缺陷：`/`在`prefers-reduced-motion: reduce`下稳定触发React水合错误#418，根因`apps/web/app/components/HomeDiscoveryStage.tsx:99—103`，属HOME/STC-02范围，本批未改。 | 提交`8a53e075`；复现3/3（no-preference 0/3） | 水合缺陷是否并入STC-02由Owner决定 |




## 23. 2026-12-06｜STC-03 Owner执行冻结门

| 决策/任务ID | 正式结论与效力 | 当前main依据 | 下游用途 |
|---|---|---|---|
| MAB-STC-03-OWNER-SEQUENCE-GATE-01 | Owner明确规定当前执行顺序为STC-01成熟 → STC-02在STC-01成熟后完成同等设计—工程整改与复验并成熟 → STC-03方可启动。STC-03启动须同时满足：STC-01与STC-02正式独立复验达到成熟准出、部署版本浏览器验证及Owner体验签收完成、无未解决P1/P2设计或工程缺陷，并取得Owner明确启动授权。Live Runtime/DB/RLS/GRANT/Storage等专业HOLD按原授权边界独立保留，不得冒充关闭。该门优先于原先按Mapping依赖可并行的一般施工组织规则；不改变STC-03 Mapping/技术责任，不自动改变STC-04/STC-05依赖与顺序，不构成STC-03代码施工授权。 | Owner 2026-12-06本轮明确执行顺序；PLAN V1.64 §7.2；CURRENT.md | STC-01最终复验、STC-02整改复验、STC-03准入冻结 |

## 24. 2026-12-06｜STC-02整改复验（MAB-STC-02-EXECUTE-01）

| 决策/任务ID | 正式结论与效力 | 当前main依据 | 下游用途 |
|---|---|---|---|
| MAB-STC-02-EXECUTE-01 | Owner 2026-12-06授权“连续自主施工”：STC-01全局底座最终收口＋STC-02（HOME/EXP自身能力＋C-01连接）。本批完成STC-02报告§8的4项P1与3项P2整改，另修复HYD-01（演示模式刷新水合不匹配）、MOB-01（≤767px视角dock与漫游控件被固定主导航覆盖）、CFG-01（未绑定来源策展主题的诚实HOLD路径）；STC-01的E-01—E-08经复验仍成立。证据层为`LOCAL_BROWSER_VERIFIED`＋`PRODUCTION_BUILD_VERIFIED`＋CI（`build` run 47622133281 SUCCESS @ `7675c9c3`）。**不撤销**`MAB-STC-01-DESIGN-AUDIT-01`与STC-02报告V1.0的FAIL总判定；部署浏览器矩阵、正式唯一验收地址、物理真机、真实屏幕阅读器与Owner体验签收仍NOT_RUN；Live Runtime/DB/RLS/GRANT/Storage与H-12/H-13/H-18继续HOLD；本批不构成STC-03启动授权。 | 提交`7675c9c3`；`tasks/results/MAB/STC-02_施工成果产品体验独立验收报告_V1.0.md` §12；`tasks/results/MAB/STC-01_全局底座设计基线符合性专项审查报告_V1.0.md` §15；`tasks/implementation/MAB/progress.md`对应回执；PLAN §7.2阶段C准入条件2—3 | STC-01/STC-02成熟准出评估、Owner体验验收、STC-03准入判断（仍受`MAB-STC-03-OWNER-SEQUENCE-GATE-01`冻结） |

## 25. 2026-12-06｜Owner简化协作口径（MAB-OWNER-SIMPLIFY-01）

| 决策/任务ID | 正式结论与效力 | 当前main依据 | 下游用途 |
|---|---|---|---|
| MAB-OWNER-SIMPLIFY-01 | Owner 2026-12-06要求简化协作、减少“既授权又管控”的重复确认。自本决策起，本轮已下范围授权内的常规施工动作——改代码、跑测试与回归、创建/更新预览部署（Preview）并读回、推送main、更新状态文档与报告——默认属于授权范围，执行方做完再一次性交Owner验收，不再逐项请示。仍须事前单独确认的只有四类：①切生产别名/对外公开发布；②生产DB/Schema/RLS/GRANT/Storage变更；③真实Agent Runtime接线；④费用支出。该简化不放宽证据分层（LOCAL_BROWSER_VERIFIED/DEPLOY_VERIFIED/OWNER_UX_SIGNOFF不得互替），不解除Live专业HOLD，也不构成STC-03启动授权。 | Owner 2026-12-06当前对话指令；CURRENT.md §1与§5；预览部署`https://mohen-agent-2-0-cnvlkmwi5-napoles1.vercel.app`（源HEAD `e1667e4e`，含`7675c9c3`） | 后续批次执行方式；减少逐次授权请示 |

## 26. 2026-12-06｜HOME/EXP Live 空态按 R4 基线对齐（MAB-STC-02-R4-LIVE-EMPTY-01）

| 决策/任务ID | 正式结论与效力 | 当前main依据 | 下游用途 |
|---|---|---|---|
| MAB-STC-02-R4-LIVE-EMPTY-01 | Owner 2026-12-06明确：不要求演示数据视图，只看真实 Live 空数据状态，但**UI 布局须与 R4 基线一致**，无数据处如实说明。据此把 HOME 头部从固定文案+`00…06`序号改为 R4 逐视角身份（`groups.label/title/desc/meta/mark`，含`∞`），空态改为细提示条，漫游开关改胶囊，外壳高度按 header 56+页脚 30 计算；EXP 结构本就与 R4 一致，未改。证据层为本地 Chromium 四视口实测＋`stc01-global-shell`16 项＋`stc02-home-discovery`/`stc02-c01-home-exp-journey`12 项＋生产构建 PASS；不改变 40 项 Mapping、批次责任、授权门与 Live HOLD；部署侧浏览器矩阵、真机、读屏与 Owner 签收仍 NOT_RUN。 | 提交（见 progress.md 对应回执）；`apps/web/lib/home-perspectives.ts`；`apps/web/app/components/HomeDiscoveryStage.tsx`；`apps/web/app/five-ui.css` | 后续 HOME/EXP 视觉基线核对；Owner 体验验收 |

| 来源 | 读取范围 | 用途 |
|---|---|---|
| PDW-06 R4 原型 `tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html` | `groups=[…]`（name/desc/title/label/meta/mark）与 `curated-intro`/`group-identity` 结构 | 逐视角身份文案与 mark 的唯一依据 |

**校准记录（2026-12-06）：** 本条中“EXP 结构本就与 R4 一致，未改”为当时的经营判断，已被 Owner 指正（“exp 页面还不太一致”）并由 §27 推翻；HOME 部分结论继续有效。

## 27. 2026-12-06｜EXP 沉浸式单舞台 R4 对齐（MAB-STC-02-EXP-R4-STAGE-01）

| 决策/任务ID | 正式结论与效力 | 当前main依据 | 下游用途 |
|---|---|---|---|
| MAB-STC-02-EXP-R4-STAGE-01 | Owner 2026-12-06 指出 EXP 页面与 R4 基线不一致，并按 `MAB-OWNER-SIMPLIFY-01` 授权范围内直接整改。EXP 版式改为 R4 `#expWorkspace` 沉浸式单舞台：一个全幅视觉舞台（装饰渐变不表达地理）+ 右上三枚胶囊工具（`≡ 探索路径`、`↗ 依据与原件`、`返回来处`）+ 左下说明卡（kicker/h1/诚实说明/起点状态/路径控件），叙述与证据为按需浮层；移除旧白卡分栏结构。LIVE 空态移入舞台并如实说明「知识库暂无已发布成果」，不用样例充数。同时修复两项可操作性缺陷：说明卡压住舞台按钮并拦截点击（改为左右分栏预留栏位）；≤767px 说明卡被底部主导航遮挡且压住文字（改为流内沉底并按 D-03 让出墨痕 Mark 区域）。证据层为 `LOCAL_BROWSER_VERIFIED`＋`PRODUCTION_BUILD_VERIFIED`＋CI（`ci` run 47649914769 SUCCESS @ `42fa39d1`）＋预览部署读回；**不撤销**任何 FAIL 总判定，部署浏览器矩阵、物理真机、真实屏幕阅读器与 Owner 体验签收仍 NOT_RUN，既有 Live HOLD 不变，也不构成 STC-03 启动授权。 | 提交`42fa39d1`；`apps/web/app/explore/ExplorePresentation.tsx`、`apps/web/app/explore/ExploreWorkbench.tsx`、`apps/web/app/explore.css`、`tests/e2e/stc02-c01-home-exp-journey.spec.ts`；`CURRENT.md` §5；`tasks/implementation/MAB/progress.md` 对应回执；预览 `https://mohen-agent-2-0-kak9ly5u6-napoles1.vercel.app` | EXP 屏幕级布局与交互基线核对；Owner 体验验收；后续 STC-02/STC-03 EXP 相关施工的版式依据 |

| 来源 | 读取范围 | 用途 |
|---|---|---|
| PDW-06 R4 原型 `tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html` | `#expWorkspace` 沉浸式结构：全幅舞台、右上圆形/胶囊工具、左下 `exp-world-caption`、底部胶囊 dock、按需证据层 | EXP 屏幕级布局/交互基线的唯一依据（`MAB-PDW-RETRANSLATION-01` 授权范围内） |

## 28. 2026-12-06｜STC-01/STC-02 体验签收与准出判定（MAB-STC-01-02-GATE-PASS-01）

| 决策/任务ID | 正式结论与效力 | 当前main依据 | 下游用途 |
|---|---|---|---|
| MAB-STC-01-02-GATE-PASS-01 | Owner 2026-12-06 以本人登录态体验部署 `https://mohen-agent-2-0-kak9ly5u6-napoles1.vercel.app`（源 `42fa39d1`），明确「前端 home、exp 及底座，我认可了」，并委托执行方检查背后技术支撑后正式判断 STC-01、STC-02 通过。执行方完成核验（typecheck/生产构建 PASS、`test:unit` 993过/2败为既有本地隔离库依赖、STC-01/STC-02 全量 E2E 40/40 PASS、八个守卫全 OK、后端鉴权与 SQL 参数化读码核验、宿主无伪造运行态、部署资产与本地同源构建逐字节一致、CI run `47649914769`/`47650421093` SUCCESS）后出具判定：**STC-01 `PASS_WITH_LIVE_HOLDS`（报告 §16）、STC-02 `PASS_WITH_LIVE_HOLDS`（报告 §14）**，两者成熟准出达成。**不撤销**两份报告 V1.0 的 FAIL 历史基线；**不解除** Live Runtime/DB/RLS/GRANT/Storage、H-12/H-13/H-18 等专业 HOLD；执行方脚本化部署浏览器矩阵、物理真机与真实屏幕阅读器仍 NOT_RUN；**不构成 STC-03 启动授权**（其冻结门的「STC-01/STC-02成熟」条件已满足，启动仍须 Owner 明确批次启动指令）。同次 Owner 裁决桌面主导航维持现四项 + 管理员登录后出现「管理」标签，不新增「我的」；该裁决与 B3 §11.2 现有口径一致，不改变 40 项 Mapping、批次顺序或 STC-04/05 依赖。 | Owner 2026-12-06 当前对话指令；`tasks/results/MAB/STC-01_全局底座设计基线符合性专项审查报告_V1.0.md` §16；`tasks/results/MAB/STC-02_施工成果产品体验独立验收报告_V1.0.md` §14；PLAN V1.65 §7.2；`CURRENT.md` §1/§5；`tasks/implementation/MAB/progress.md` 对应回执 | STC-01/STC-02 关闭与准出记录；STC-03 启动判断（仍须 Owner 指令）；后续批次的准出证据格式参照 |

| 来源 | 读取范围 | 用途 |
|---|---|---|
| `tasks/results/MAB/STC-01_全局底座设计基线符合性专项审查报告_V1.0.md` | §16（准出判定、PLAN §7.2 逐条对照、技术核验实测、HOLD 台账） | STC-01 当前状态与证据依据 |
| `tasks/results/MAB/STC-02_施工成果产品体验独立验收报告_V1.0.md` | §14（准出判定、逐条对照、后端核验、HOLD 台账） | STC-02 当前状态与证据依据 |
| Vercel 部署 `https://mohen-agent-2-0-kak9ly5u6-napoles1.vercel.app` | target=preview、READY、源 `42fa39d1`、未 promote；`vercel curl` 读回 `/explore` 200 与两枚 CSS 产物（与本地构建 `cmp` 完全一致）；部署受 Vercel Authentication 保护 | Owner 真实浏览器签收的地址与部署侧证据 |

## 29. 2026-12-06｜STC-03（Studio/Admin）批次正式启动与首轮施工（MAB-STC-03-AUTH-01 / MAB-STC-03-EXECUTE-01）

| 决策/任务ID | 正式结论与效力 | 当前main依据 | 下游用途 |
|---|---|---|---|
| MAB-STC-03-AUTH-01 | Owner 2026-12-06 正式下达 STC-03 启动指令（「现在正式授权启动STC-03（Studio/Admin）」）。据此 `MAB-STC-03-OWNER-SEQUENCE-GATE-01` 冻结门的启动条件已满足：STC-01/STC-02 已按 `MAB-STC-01-02-GATE-PASS-01` 判定 `PASS_WITH_LIVE_HOLDS` 且 Owner 已完成真实浏览器签收；本授权为 STC-03 批次启动授权，范围为 B3 V1.13 §11.5.1—§11.5.10、§11.6.1—§11.6.12 与 PLAN §7.2 STC-03 条款，主责 Mapping S-01—S-04、A-01—A-04、M5-01、M5-03。**不**解除 Live Runtime/DB/RLS/GRANT/Storage、H-12/H-13/H-18 专业 HOLD；**不**自动授权 STC-04/STC-05，不改变 40 项 Mapping、批次顺序与专业授权门。 | Owner 2026-12-06 当前对话指令；PLAN V1.66 §7.2 STC-03；B3 V1.13 §11.5—§11.6；CURRENT.md §1/§5 | STC-03 代码施工、批次验收与后续准出评估 |
| MAB-STC-03-EXECUTE-01 | 首轮施工按 B3 §11.5.10 与 §11.6.12 的内部顺序执行：Studio 由「对话/研究资料/创作生产」三栏主体改为 R4 单一中心舞台＋五阶段可操作旅程＋项目资料抽屉（STC03-S01/S07/S09）；Admin 四队列补齐真实数据来源、进入条件、动作边界与诚实状态，新增任务详情／决策面板／审计时间线（STC03-A01/A02/A10）。证据层为 `LOCAL_BROWSER_VERIFIED`＋`PRODUCTION_BUILD_VERIFIED`＋`UNIT_TESTS`：`stc03-*` 11/11 PASS，`stc01-global-shell`/`stc01-demo-mohen`/`stc02-*` 共 39/39 PASS（本地生产构建 `next start` 承载，非 dev 冷编译）；单测 995 过 / 2 败（既有本地隔离库依赖，非本批回归）。部署验证、物理真机与真实屏幕阅读器仍 NOT_RUN。**不**声明 Demo/Live 全旅程通过，不声明 Owner 体验验收。 | 本批代码提交（见 progress.md `MAB-STC-03-EXECUTE-01` 回执）；`apps/web/app/studio/StudioWorkbench.tsx`、`apps/web/app/studio.css`、`apps/web/app/admin/AdminWorkbench.tsx`、`apps/web/app/admin.css`、`apps/web/lib/admin-workspaces.ts`、`tests/e2e/stc03-*`、`tests/unit/stc03-admin-workspaces.test.ts` | STC-03 后续内部批次（S-02/S-04/S-10、A-03—A-09/A-11）与最终准出 |
| MAB-STC-03-EXECUTE-01-R2 | STC-03 第二轮内部批次（S-10/A-11）：新增版本化 Studio/Admin Demo Fixture 与零 API 分流——`workface-demo-api.ts`（`demoFetch`/`readStudioDemoSnapshot`/`readAdminDemoSnapshot`，`demo:` 命名空间、`dataMode=DEMO`、零 `/api/**`、只写 `DemoSession`）；`demo-session.ts` 新增 `studioState`/`adminState`；Studio/Admin 页面 `?demo=1` 直出 Demo 工作台（`read-model-bridge.ts` 新增纯函数 `emptyProductionRelationSummary()`）；修复 Demo 方案 ID `demo:plan/<uuid>` 未 URL 编码致 `/select` 404、U2 不确认缺陷；Live 空队列保持诚实、Admin 决策理由如实声明不写真源。证据层 `LOCAL_BROWSER_VERIFIED`＋`PRODUCTION_BUILD_VERIFIED`＋`DEPLOY_READBACK_VERIFIED`（内容级）：隔离工作树 `stc03-*` 14/14、STC-01/02 回归 40/40（共 54/54）；CI `build` job 全绿（run 47671310225）；Preview `https://mohen-agent-2-0-iomdxzm7f-napoles1.vercel.app` READY 并读回 Studio/Admin Demo 入口。`MAB M1 isolated HTTP` 既有红灯未修复。部署浏览器矩阵/真机/读屏与 Owner 签收 NOT_RUN。 | 本批代码提交 `62c201145c737bd9932cdfc3d14766724d3bb378`（见 progress.md `MAB-STC-03-EXECUTE-01-R2` 回执）；`apps/web/app/lib/mohen/demo/workface-demo-api.ts`、`demo-session.ts`、`apps/web/app/studio/{StudioWorkbench,page}.tsx`、`apps/web/app/admin/{AdminWorkbench,page}.tsx`、`apps/web/lib/read-model-bridge.ts`、`tests/e2e/stc03-*` | STC-03 剩余内部批次（S-02/S-04、A-03—A-09）与最终准出 |
| MAB-STC-03-STUDIO-DESIGN-AUDIT-01 | 2026-12-10完成Studio五阶段视觉舞台设计完整性审查、M5能力映射、差距矩阵、唯一施工依据补全与独立复核；更新B3 V1.21 §11.5.11，结论PASS_WITH_LIMITATIONS。明确U1/U3/U4分离、单一中心舞台/全局墨痕唯一入口、M5真实运行与界面接入状态分列；不改变STC顺序/40项Mapping，不修改生产代码或M5合同，不代表Live全链PASS。 | Owner本轮STC-03正式授权；R4 Blob 0102249b419409ee6696347db81ce9527b0e9435；当前Studio代码Blob与M5 2026-12-09真实接续审计；B3 V1.21 §11.5.11；MHKA-02更新；Studio技术规范V1.2 | STC-03 Studio本地施工唯一依据；本地回写main后按B3 §11.5.1—§11.5.11施工 |

| 来源 | 读取范围 | 用途 |
|---|---|---|
| `tasks/implementation/MAB/PLAN.md` | §7.2 STC-03 第1—10条；§7.2 40项Mapping主批次归属（STC-03 十项：S-01—S-04、A-01—A-04、M5-01、M5-03） | 本批次范围与准出条件 |
| `tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md` | §11.5.1—§11.5.11（Studio）、§11.6.1—§11.6.12（Admin） | 屏幕级布局、五阶段/U0—U4、四队列、六路径、Demo/Live 与专业 HOLD 的唯一施工依据 |
| `tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html` | `#studioWorkspace`（`.p2-wrap`/`.p2-head`/`.p2-journey`/`.p2-stage-root`/`.p2-drawer`）、`#adminWorkspace`（`.aw` 八工作区 `localnav`、四队列 `Q`、治理任务 `T`） | R4 屏幕级基线实体核对 |

- **本批边界：** 未改数据库/Schema/Migration/RLS/GRANT/Storage/Runtime/G5/Vercel 配置，未部署，未 promote 生产别名，未创建第二 Project/WorkRevision/PublishedPointer/GovernanceTask/Gate 真源。第二轮 S-10/A-11 已部署 Preview `https://mohen-agent-2-0-iomdxzm7f-napoles1.vercel.app`（target=preview、未 `--prod`、未 promote 生产别名），受 Deployment Protection 保护，内容级读回 `DEPLOY_READBACK_VERIFIED`。
- **未撤销：** `MAB-STC-01-DESIGN-AUDIT-01` 与 STC-02 报告 V1.0 的 FAIL 总判定；本批记录不得替代任何历史 FAIL 基线。

## 30. 2026-12-06｜STC-04（Personal Space）批次正式启动授权（MAB-STC-04-AUTH-01）

| 决策/任务ID | 正式结论与效力 | 当前main依据 | 下游用途 |
|---|---|---|---|
| MAB-STC-04-AUTH-01 | Owner 2026-12-06 正式下达 STC-04 启动指令（「我在此正式授权启动STC-04，与stc-03和STC-05并行施工」）。据此 STC-04（Personal Space 个人体验与私有数据服务）由 NOT_STARTED 转为已授权启动，按 PLAN §7.2 STC-04 与 B3 §11.7.1 执行，主责 Mapping P-01/P-02/P-03/W-05，与 STC-03、STC-05 并行施工。授权范围仅 Demo/UI 与既有只读 Live 能力；**不**解除 P-02 Principal/Account、identity/personal Schema、RLS/GRANT、Personal API、Grant 到期/撤销/审计及 Live 个人数据专业 HOLD（`MAB-STC-04-BLUEPRINT-01` 的 Live 段继续 HOLD）；**不**自动授权 STC-05 代码施工（STC-05 仍 NOT_STARTED、须另行批次授权）；**不**改变 40 项 Mapping、批次顺序与专业授权门。C-05 WATCH↔Personal 端到端接线归 STC-05，不提前施工。 | Owner 2026-12-06 当前对话指令；PLAN V1.67 §7.2 STC-04；B3 §11.7.1；CURRENT.md §1/§5；`MAB-STC-04-BLUEPRINT-01`；`MAB-OWNER-SIMPLIFY-01` | STC-04 Demo/UI 代码施工、批次验收与后续准出评估 |

- **并行施工口径：** 本授权在 PLAN §7.2「STC-01 通过后 STC-02/03/04 按自身 Mapping、授权、共享写入冲突条件推进、不整批串行」框架内，允许 STC-04 与 STC-03（Studio/Admin）、STC-05（WATCH，另行授权后）并行推进。实际 main 写入仍受 `TASK_EXECUTION_PROTOCOL` §5.1 单 main 纪律约束：同一执行方分批次提交，不同窗口并发写 main 须先受控交接（核远端 HEAD、未提交/未推送成果、共享文件冲突），不得并发覆盖。
- **共享文件冲突点：** 当前工作树存在未提交的 STC-03 相关改动（`apps/web/app/lib/mohen/host-context.tsx`、`apps/web/app/lib/mohen/demo/demo-session.ts`、`apps/web/lib/read-model-bridge.ts` 及 admin/studio 文件）。STC-04 施工将同样触及 Host adapter 与 Demo Repository；开工前须与 STC-03 窗口完成受控交接或按文件边界切分，避免混入/覆盖。
- **本批边界：** 未改数据库/Schema/Migration/RLS/GRANT/Storage/Runtime/G5/Vercel 配置，未部署，未 promote 生产别名，未创建第二 Personal/Identity 真源。
- **未撤销：** `MAB-STC-04-BLUEPRINT-01` 的 PASS_WITH_HOLDS 及 Live 专业 HOLD 边界；本授权不把任何 Live 数据面写为可施工。

## 31. 2026-12-06｜STC-05（WATCH）批次正式启动授权（MAB-STC-05-AUTH-01）

| 决策/任务ID | 正式结论与效力 | 当前main依据 | 下游用途 |
|---|---|---|---|
| MAB-STC-05-AUTH-01 | Owner 2026-12-06 正式下达 STC-05 启动指令（「我在此正式授权启动STC-05，与stc-03和STC-04并行施工」；Owner 另行澄清仅授权 STC-05、不涉及 STC-04）。据此 STC-05（WATCH作品世界、正式消费与跨工作面连接）由 NOT_STARTED 转为已授权启动，按 PLAN §7.2 STC-05 与 B3 §11.8.1—§11.8.8、§11.9.1—§11.9.2 执行，主责 Mapping W-01—W-04、C-02—C-05，与 STC-03、STC-04 并行施工。授权范围仅 Demo/UI 与既有只读 Live 能力；**不**解除 W-02/W-03（API-081进度 + watch_sessions Schema/RLS/GRANT）、W-04 真实 Storage 撤权、H-03—H-05/H-12/H-13/H-18 等专业 HOLD；C-02/C-03/C-04/C-05 分别依赖 STC-02 HOME、STC-02 EXP＋H-13、STC-03 发布链、STC-04 W-05 端点就绪，未就绪前保持 HOLD/依赖；**不**改变 40 项 Mapping、批次顺序与专业授权门。W-05 个人行为服务主体归 STC-04，STC-05 仅负责 WATCH 端 Adapter/C-05 调用与验证。 | Owner 2026-12-06 当前对话指令；PLAN V1.69 §7.2 STC-05；B3 §11.8.1—§11.8.8/§11.9.1—§11.9.2；CURRENT.md §1/§5；`MAB-STC-05-BLUEPRINT-01`；`MAB-OWNER-SIMPLIFY-01` | STC-05 Demo/UI 代码施工、批次验收与后续准出评估 |

- **并行施工口径：** 本授权在 PLAN §7.2「STC-01 通过后 STC-02/03/04 按自身 Mapping、授权、共享写入冲突条件推进、不整批串行；STC-05 可施工 WATCH 自身能力，C-02—C-05 按源端/目标端就绪连接」框架内，允许 STC-05 与 STC-03（Studio/Admin）、STC-04（Personal Space）并行推进。实际 main 写入仍受 `TASK_EXECUTION_PROTOCOL` §5.1 单 main 纪律约束：同一执行方分批次提交，不同窗口并发写 main 须先受控交接（核远端 HEAD、未提交/未推送成果、共享文件冲突），不得并发覆盖。
- **共享文件冲突点：** STC-05 将触及共享文件 `apps/web/app/lib/mohen/demo/demo-session.ts`（新增 watchState 命名空间）与 `apps/web/app/lib/mohen/demo/demo-fixtures.ts`（新增 WATCH Fixture）；STC-03 已提交 demo-session.ts 的 studioState/adminState 改动（`62c20114`），STC-04 暂以独立键 `mohen:demo-personal:v1` 承载 personalState。开工前须 re-fetch 确认远端 HEAD，按文件边界切分，避免混入/覆盖 STC-03/STC-04 在途改动。
- **本批边界：** 未改数据库/Schema/Migration/RLS/GRANT/Storage/Runtime/G5/Vercel 配置，未部署，未 promote 生产别名，未创建第二作品/发布真源。
- **未撤销：** `MAB-STC-05-BLUEPRINT-01` 的 PASS_WITH_HOLDS 及 Live 专业 HOLD 边界；本授权不把任何 Live 数据面写为可施工。

## 32. 2026-12-07｜STC-03/04/05 并行首轮后定向补齐（MAB-STC-03-04-05-FILL-01）

| 决策/任务ID | 正式结论与效力 | 当前main依据 | 下游用途 |
|---|---|---|---|
| MAB-STC-03-04-05-FILL-01 | 在 STC-03/STC-04/STC-05 并行首轮施工后，定向补齐各阶段未完成 Demo 项与跨阶段完成项（仅 Demo/UI 层，Live HOLD 不动）。①跨阶段：STC-04 personalState 从独立键 `mohen:demo-personal:v1` 回迁到统一 `DemoSessionV1.personalState`；STC-05 C-05（WATCH↔Personal）Demo 接线（收藏/札记/继续体验→STC-04 `personalDemoRepository`，零 `/api/**`）。②各阶段：STC-03 S-02 补齐 U2「拒绝返回」持久化（`studioState.directionReturned`，刷新恢复）。证据层 typecheck PASS、生产构建 PASS、单测 1008 过/3 败（均为 `mab-m5-formal-chain-wiring` 本地隔离库依赖）。 | 起始 HEAD `6c7b4d7a`；`apps/web/app/lib/mohen/demo/demo-session.ts`、`apps/web/app/lib/personal/demo-personal-session.ts`/`demo-personal-repository.ts`、`apps/web/app/watch/WatchDemoGallery.tsx`、`apps/web/app/lib/mohen/demo/workface-demo-api.ts`、`apps/web/app/studio/StudioWorkbench.tsx`；progress.md `MAB-STC-03-04-05-FILL-01` 回执 | STC-03/STC-04/STC-05 后续内部批次与准出评估 |
| 未完成/保持 HOLD | STC-03 仍剩 S-04（历史正文读取/diff/restore）、A-02（统一 GovernanceTask/primary_queue/迁移事件投影）、A-05（AssetReviewDecision）、A-06（Membership/Grant/Invite）、A-07（CheckRun/QualityReport）、A-08（AuditEvent 索引）；STC-05 仍剩 C-02（HOME→WATCH Demo 精确 handoff）、C-03（EXP↔WATCH，依赖 H-13）、C-04（Studio→Admin→WATCH，依赖 STC-03 发布链）；W-02/W-03/W-04、Live 个人数据、Runtime/DB/RLS/GRANT/Storage、H-12/H-13/H-18 继续 HOLD。 | PLAN V1.71 §7.2；B3 §11.5.9/§11.6.11/§11.8.6/§11.9.1 | 后续 STC-03/04/05 内部批次与 STC-06 最终集成 |

- **边界：** 本批次不声明 Demo/Live 全旅程通过、产品体验验收或 Owner 签收；`MAB-STC-01-DESIGN-AUDIT-01` 与 STC-02 报告 V1.0 的 FAIL 历史基线不撤销；部署浏览器矩阵、物理真机与真实屏幕阅读器仍 NOT_RUN。

## 33. 2026-12-10｜治理工作面四条设计补充获 Owner 签认（MAB-ADMIN-GOV-SUPPLEMENT-01）

| 决策/任务ID | 正式结论与效力 | 当前main依据 | 下游用途 |
|---|---|---|---|
| MAB-ADMIN-GOV-SUPPLEMENT-01 | Owner 于 2026-12-10 对执行方按「用户适用角度」提出的四条补充设计回答「都认可」，据此四条成为 Admin 治理工作面的**现行体验合同条款**（写入 `specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` §6.5—§6.9）：①**任务身份与责任信息**——每件待办须显示任务编号、标题、精确对象与修订、所属队列、责任方、卡住原因、风险、下一步、参与人、时间线；队列与任务是责任投影、不得成为第二业务真源；②**承诺时限与逾期显形**——Owner待决策 2 个工作日、独立审核/专业Gate 5 个工作日、异常与风险 24 小时；逾期只在总览显形「卡在我这里 N 件／卡在别人那里 M 件」，系统不得代任何责任方决定、不得自动关闭/通过/降级，且时限不得与 `valid_until` 语义混用；③**五类复审变化到队列与决定的固定对照**——内容变化→作品复核（补证/驳回修订/限制公开/观察）、依赖变化→资产影响复核（只限制受影响用途/整体复核）、权利或作用域变化→异常与风险（补许可/限制公开/停止公开）、用途或消费方变化→用途分级（授予研究用途/拒绝公开传播）、政策版本变化→质控重跑（按新规则重检/维持旧结论并登记理由），运营不得在 Admin 内签发知识 G0—G5；④**「观察」语义与负责人视角**——观察只记录不改状态、时限到期自动回队列并标逾期，只有补证完成/限制用途/驳回修订/停止公开才改变可见性；另提供按周负责人视角（新进、关闭、平均停留、积压趋势、按责任方分组），数字用于发现问题、不得做成个人排行或 KPI。本签认**仅**为体验设计条款，不授权新增业务真源、不授权写动作（派发/决定/回执）、不授权生产 DB/RLS/GRANT/Storage/Runtime 变更；写动作须逐项单独授权。 | Owner 2026-12-10 指令「都认可」；`specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` §6.5—§6.9；`governance/mhka/MHKA-02_Humanistic_Product_and_Experience.md` §15.4（八工作区/四队列/六路径、队列为责任分流投影）、第 156 行（Admin 责任分离）；`tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html` `#adminWorkspace`（`Q` 四队列、`T` 任务字段、`taskMeta`、六条路径、overview 首屏文案）；`tasks/implementation/MAB/progress.md` 同日回执 | Admin 待治理工作真实投影施工（四队列接真实业务对象）、五类变化接队列与决定选项、逾期与负责人视角、后续写动作的授权申请依据 |

| 来源 | 读取范围 | 用途 |
|---|---|---|
| `specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` | §6.5—§6.9（本次新增） | 四条补充设计的唯一现行文本 |
| `governance/mhka/MHKA-02_Humanistic_Product_and_Experience.md` | §15.4；第 79/81/83/156 行 | Admin 定位、责任分离、运营审核≠知识签发 |
| R4 `#adminWorkspace` | `Q`、`T`、`taskMeta`、`P`（六路径）、overview 首屏文案 | 屏幕级基线与任务字段来源 |

## 34. 2026-12-10｜五类复审变化接入四类主队列（MAB-ADMIN-GOV-REREVIEW-01）

| 决策/任务ID | 正式结论与效力 | 当前main依据 | 下游用途 |
|---|---|---|---|
| MAB-ADMIN-GOV-REREVIEW-01 | Owner 2026-12-10 指令「我不怕空，我怕的是功能没实现，等有数据了看不到」＋「希望完整的管理页面和管理功能能实现」，据此把 §6.7「五类复审变化到队列与决定的固定对照」落成**真实可运行功能**（而非等数据再补）：`control.gate_audits` 中每个对象在该门的**最新签发**若已不当前有效，即按类别进入主队列并给出允许决定与「不得」；被新签发取代的旧审计行属历史、不算待办；历史行无内容指纹者不冒充任何一类。当前只有「内容变化」可由内容指纹自动判定；依赖／权利或作用域／用途或消费方／政策版本四类**仍无自动触发源**，现有失效行除内容变化外一律标「类别未判定」并进入异常与风险处理队列。本批**只读**：不重签、不判定、不派发、不决定、不改任何业务行；运营在 Admin 内签发知识 G0—G5 依旧禁止。 | Owner 2026-12-10 两条指令；`specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` §6.7＋§6.7.1（本次新增）；§6.2／§6.4 责任分离；`MHKA-03:55` 按依赖精准失效；`progress.md` 同日回执；提交 `392ce237` | 后续「负责人周视角」、复审决定动作授权申请、依赖影响闭包（六路径第 4 条，仍 H-13 HOLD）的依据 |
| MAB-ADMIN-GOV-REREVIEW-01（§6.7.1 归属口径） | §6.7 原表只给「进入队列」的**复核工作面名称**，未绑定四类主队列。执行方按 §6.2／§6.4 责任分离补写 §6.7.1：作品复核→独立审核/专业Gate等待队列（须独立签发，运营与 Owner 不得代签）；资产影响复核→同上；异常与风险处理→异常与风险处理队列；用途分级→Owner待决策队列（授权范围由 Owner 决定）；质控重跑→Agent自动处理队列（机器重检、不代替任何签发）。类别无法判定时按「异常与风险处理」入风险队列并标「类别未判定」。**该条为执行方补写的实现级归属规则，现行执行口径；Owner 如另有裁决以 Owner 裁决为准，须同步修订 §6.7.1。** | 同上；`specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` §6.7.1；`governance/mhka/MHKA-02_Humanistic_Product_and_Experience.md` §15.4 | 后续任何把复审变化接入队列或多队列重排的施工 |

| 来源 | 读取范围 | 用途 |
|---|---|---|
| `specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` | §6.2、§6.4、§6.7、§6.7.1、§6.8 | 队列定义、身份分离、五类对照与归属、观察语义 |
| `apps/web/lib/admin-re-review-specs.ts` | 全文（纯数据模块） | 五类＋类别未判定的工作面对照、允许决定、不得、判定规则 |
| `apps/web/lib/admin-governance-tasks.ts` | `projectReReviewTasks`、`RE_REVIEW_RESPONSIBILITY` | 复审任务投影与责任措辞 |

## 35. 2026-12-10｜Owner 全面授权「完整功能，按设计来」（MAB-ADMIN-COMPLETE-01）

| 决策/任务ID | 正式结论与效力 | 当前main依据 | 下游用途 |
|---|---|---|---|
| MAB-ADMIN-COMPLETE-01 | Owner 于 2026-12-10 指令：「全部授权，我要完整功能，按设计来就好，只有没有设计的时候再找我确认。」据此：①管理台**完整功能**（八工作区读取面、四类队列、六条治理路径、写动作）按现行设计**直接施工**，执行方不再逐项就「是否开工」请示；②**顺序由执行方定**，已定：五类复审接队列（已完成）→ 负责人周视角（本轮完成）→ 八工作区逐区补齐（先补最薄的平台运行、再补 partial 的用户与权限治理与治理记录）→ 写动作；③**只有设计缺失时才向 Owner 确认**，设计已有而只是工程量大的，执行方自行推进。**不因本授权而解除的硬边界（属产品设计约束，不是审批门）：** 运营不得在 Admin 内签发知识 G0—G5（§6.7）；不得合并运营审核／发布责任确认／资产审核／专业 Gate 资格（§6.4）；不得用演示数据冒充真实（`MAB-LIVE-FIRST-01`）；不得宣称未验证的 PASS 或 Owner 签收；写动作只写真实业务表并在审计中留痕。 | Owner 2026-12-10 指令原文；`specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` §6.2—§6.9；`MHKA-02` §15.4；`progress.md` 同日两条回执；提交 `392ce237`、`c31291b4` | 后续全部管理台施工的授权依据；写动作、H-13／H-14 领域服务、平台运行与用户权限工作区补建的开工依据 |
| MAB-ADMIN-GOV-WEEKLY-01 | §6.9 负责人周视角落成真实功能：按责任方分组（Agent／独立审核·专业 Gate／Owner／异常与风险）回放 8 周，给新进、关闭、周末积压、平均停留；只用真实时间字段（`production_runs.started_at/finished_at`、`gate_candidates.submitted_at`＋对应 `gate_audits` 签发时间、`research_tasks.created_at/updated_at`、`invalidation_events.created_at`），**不新增事件表、不估算缺失时间**；`invalidation_events` 无处置时间字段，关闭与停留如实标「不可算」，不用 0 冒充；Owner 组关闭时间只能用 `updated_at` 近似，界面明标为近似。数字只用于发现问题，不生成个人排行／绩效评分（§6.9）。生产实测（`mohen-agent-2-0-hcv65s1l4-napoles1`）：Agent 近 8 周新进 139／关闭 84／积压 68／平均停留 156 小时；独立审核 144／99／45；Owner 63／49／14；异常与风险 20／0／22（22 件失效事件全部未处置）。 | `specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` §6.9；`apps/web/lib/admin-weekly-view.ts`；`progress.md` 同日回执；提交 `c31291b4` | 后续「积压趋势治理」「补记处置时间」以及写动作授权后的效果验证 |

| MAB-ADMIN-ACCESS-GOV-01 | 用户与项目权限治理（H-14 领域）落成真实功能：新增 `identity.project_memberships`／`governance_grants`／`access_requests`／`invites`／`access_events`（追加式审计）与 11 个 security definer 写函数；管理台落地「请求→核验→Owner 决定→授权落地→撤权／到期处置→邀请→审计」六面板。**身份纪律：** 授权动作要求「会话令牌＋服务端注入 `mohen.owner_email`＋账户四角色形态」三者一致；`OWNER_EMAIL` 未配置一律 `owner_not_configured`（失败关闭）；未核验不得批准、核验人不得为申请人本人、末位保护与版本冲突由 DB 判定。账户角色与项目权限分离：授予项目权限不改角色、不改 Session；账号启停仍走既有 Operator 路径。本地隔离库 31 项行为验证 ALL PASS。生产迁移已于 2026-12-10 由 Owner 同批授权应用（10 表/20 函数/12 策略回读成立）；部署体验 `LIVE_PRODUCTION_VERIFIED`（见 `MAB-ADMIN-LIVE-DELIVERY-01`）。 | `specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` §6.3 第5条、§6.4；B3 §11.6.4 路径 P5、§11.6.5 角色表；`supabase/migrations/20261211100000_admin_14_access_governance.sql`；`apps/web/lib/admin-access-governance.ts`；验收单 `tasks/results/MAB/管理台完整功能验收单_20261210_V1.0.md` §5 | 路径 5 的后续生产迁移授权、Session 集成与到期自动处置；个人域 PersonalDataGrant 的三项语义仍待 Owner 签认 |
| MAB-ADMIN-QUALITY-GOV-01 | 质控与治理规则（H-13 领域）落成可读＋可签发：新增 `control.quality_rules`／`approved_machine_checks`／`escalation_rules`／`check_runs`／`governance_actions`；规则与机审范围、升级规则可由 Owner 签发/退休（必填治理依据），`check_runs` 只授机器执行身份写入（`record_machine_check_run` 用 SECURITY INVOKER，管理界面无执行权）。**设计缺口如实登记：** 机审检查项与升级阈值的具体口径无设计文本支撑，本批只建签发通道、不自定默认值，须 Owner 签发。机器判定不构成人工决定；失败项须责任主体在各自工作面处置。 | G0-G5 机器门合同（`approved_machine_checks`／`escalation_rules` 须治理责任方签发）；`specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` §6.4、§6.7；`supabase/migrations/20261211110000_admin_13_quality_rules_and_actions.sql`；`apps/web/lib/admin-quality-governance.ts` | H-13 关闭前的前置；初始机审口径与阈值待 Owner 裁决 |
| MAB-ADMIN-RECORDS-INDEX-01 | 治理记录补三索引＋治理动作账本：①跨域统一审计索引（`control.gate_audits`／`control.invalidation_events`／`identity.access_events`／`control.governance_actions` 四域按时间合并，**合并记录不合并责任**，各域状态码不跨域解释）；②质检报告聚合（机器检查与读质量检查按「检查项＋结果」全量计数，不受列表上限影响）；③迁移账本索引（`supabase_migrations.schema_migrations`，对当前角色不可读时**如实报读不到**，不显示成 0 条）。读质量检查在 `source` schema，最小权限角色无使用权时界面如实标注（实测 `mohen_app_runtime` 被拒）。 | `specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` §6.9；B3 §11.6.6；`apps/web/lib/admin-governance-records.ts`；`apps/web/app/api/admin/governance/records/route.ts` | 治理记录工作区的可追溯性；迁移账本一致性比对仍单列 |
| MAB-ADMIN-TASK-ACTIONS-01 | 待治理工作新增写动作：任务卡可「派发责任／记录观察／记录回执／记录复审决定」，**只追加到 `control.governance_actions`，不改任何源业务行状态**；源表限七张真实业务表白名单（`control.production_runs`／`studio.delegations`／`control.gate_candidates`／`control.owner_reviews`／`public.research_tasks`／`control.invalidation_events`／`control.gate_audits`），客户端自报表名一律拒。复审决定除「观察」外一律 `RECORDED_NOT_ROUTED` 并写明「须由对应责任主体在各自服务执行，管理台不代签／不代下架／不代补证」。与「允许决定」对不上的类别（如依赖变化类的「只限制受影响用途／整体复核」）**不伪造决定码**，界面明示无可记录决定码。 | `specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` §6.4、§6.7、§6.8；B3 §11.6.2；`apps/web/lib/admin-governance-tasks.ts`（`recordGovernanceAction`／`listGovernanceActions`）；`apps/web/app/api/admin/governance/actions/route.ts` | 四类队列动作接通；真正的处置效果仍属各业务服务与 H-13 HOLD |
| MAB-ADMIN-REASON-TEXT-01 | 管理台失败一律给「一句可读原因＋原因码」：新增 `apps/web/lib/admin-reason-text.ts`（`explainReason`），把 `verification_required`／`self_verification_forbidden`／`owner_required`／`owner_not_configured`／`version_conflict`／`project_required`／`reason_required` 等翻成中文并**保留原始原因码**；未登记的新码原样露出（`未生效：<code>`），不假装已解释。同时后端补齐两条失败关闭：`identity.decide_access_request` 对缺 `project_id` 的项目类申请返回 `project_required`（原为撞 not-null 约束的 HTTP 500 空体）；`admin-access-governance.ts`／`admin-quality-governance.ts` 把 psql 适配器渲染成空串的 SQL NULL 归一为 `null`（原导致 `awaitingVerification` 恒 0、与 `openRequests` 矛盾）。 | 验收单 `tasks/results/MAB/管理台完整功能验收单_20261210_V1.0.md` §10.5—§10.6；`apps/web/lib/admin-reason-text.ts`；`tests/unit/admin-reason-text.test.ts`；`supabase/migrations/20261211100000_admin_14_access_governance.sql`（`decide_access_request`） | 后续任何管理台失败提示沿用「中文＋原因码」写法；新增原因码须同步本表 |
| MAB-ADMIN-LIVE-DELIVERY-01 | 管理台本批上线（Owner 2026-12-10 同批明确授权「生产库迁移／推送／部署」）：两份迁移剥离自有事务后**合并单事务**应用到生产库并回读断言；站点部署到生产别名 `mohen-agent-2-0.vercel.app` 并经无头浏览器真实会话实测（四工作区＋个人空间权限面板）；线上实测发现并修掉两个真实缺陷——①四个管理路由把浏览器 cookie 当库内令牌（cookie 由 `AUTH_SECRET` 签，库内只认 `MOHEN_DATABASE_SESSION_SECRET`），导致 `control.current_app_user_id()` 恒 `NULL`、写动作一律 `forbidden`，改用 `signDatabaseSessionToken(session)`；②状态码语义（`owner_required` 等被 `_required` 规则映射成 400）改为权限类 403／缺目标 404／仅参数 400。同时把生产 `MOHEN_DATABASE_SESSION_SECRET`（Vercel production 变量 `IHpgIn1LfcmFeTto`）对齐库内 `control.session_verification_keys`（值不回显，只记长度 64／指纹 `6cb90826`），并把 7 份未入链迁移补进两条隔离链（k3 链另补个人域 G1—G3），`pnpm test:k3-db` 得 `K3_DB_TEST_PASS`。**证据层：** `PRODUCTION_DB_APPLIED`＋`LIVE_PRODUCTION_VERIFIED`（接口与浏览器两层）。**未做：** 未在生产写入任何业务行、未代 Owner 签发、未补迁移账本、真机与读屏 NOT_RUN。 | 验收单 §5／§10.1／§12；`tasks/implementation/MAB/progress.md` 2026-12-10 上线回执；`apps/web/app/api/admin/*/route.ts`（令牌与状态码）；`scripts/test-k3-db.mjs`／`scripts/test-mab-http.mjs` | 后续生产配置变更须沿用「库内 verification_key 与 `MOHEN_DATABASE_SESSION_SECRET` 一致」这一前提；新增管理写路由必须用 `signDatabaseSessionToken`，不得直传 cookie |

| 来源 | 读取范围 | 用途 |
|---|---|---|
| `specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` | §6.9＋§6.2—§6.8 | 周视角口径与不得项、队列与身份约束 |
| `apps/web/lib/admin-weekly-view.ts` | `buildWeeks`（纯函数）、`listWeeklyGovernanceView` | 周回放算法与每组口径/不可算说明 |
| `supabase/migrations/20261211100000_admin_14_access_governance.sql` | 全文（表／函数／RLS／GRANT／前后置断言） | 权限治理写动作与身份纪律 |
| `supabase/migrations/20261211110000_admin_13_quality_rules_and_actions.sql` | 全文 | 质控规则签发与治理动作账本 |
| `apps/web/lib/admin-access-governance.ts`、`apps/web/lib/admin-quality-governance.ts`、`apps/web/lib/admin-governance-records.ts` | 全文 | 三块读写入口与降级语义 |
| `apps/web/lib/admin-reason-text.ts` | 全文（`REASON_TEXT`／`explainReason`） | 失败提示的「中文＋原因码」口径与已登记原因码清单 |
| `tasks/results/MAB/管理台完整功能验收单_20261210_V1.0.md` | §1—§11 | Owner 可照着点的验收步骤、写动作总表、未接通清单、环境事实 |

## 36. 2026-12-10｜STC-03 Studio五阶段视觉舞台设计审查与唯一施工依据补全（MAB-STC-03-STUDIO-DESIGN-AUDIT-01）

- **唯一施工依据：** tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md，内容版本V1.21，§11.5.1—§11.5.11；唯一施工计划PLAN V1.78 §7.2 STC-03。
- **视觉基线：** PDW-06 R4最终整合交互原型Blob 0102249b419409ee6696347db81ce9527b0e9435。PDW-02旧三工作区/四阶段内容只保留历史诊断身份；Studio技术规范已更新为V1.2，明确单一中心舞台和全局墨痕唯一对话边界。
- **架构澄清：** MHKA-02 §3、§7、§15.3已修正旧三栏布局描述；Studio体验为单一中心视觉舞台＋五阶段旅程＋按需资料抽屉＋唯一全局墨痕。
- **审查结论：** 五阶段九维屏幕施工定义、五阶段差距矩阵、M5能力/业务对象/API/执行链路/真实运行状态/界面接入状态映射、U1/U3/U4决策关口纠偏、响应式/异常/回退/跨阶段衔接均已补全。设计施工图PASS_WITH_LIMITATIONS；M5真实运行仍有EXISTING_LIMITED、EXISTING_NOT_CONNECTED、NOT_VERIFIED及专业HOLD，未宣称生产全链通过。
- **工程边界：** 本任务只更新设计权威/施工依据文件；未修改Studio生产代码、数据库、Schema、API、Runner、Registry、Gate、权限、Storage、Runtime、Vercel或部署；未新增STC阶段/任务或计划节点，未改变40项Mapping和STC顺序。
- **本地交接：** 本地执行方只需回写GitHub main最新版本，以B3 V1.21 §11.5.1—§11.5.11为Studio唯一屏幕级施工依据；不得重新研究PDW、恢复旧三栏、重建M5或把Demo当作Live。



## 1.2｜2026-12-14第二步审计口径同步

- PLAN V2.95、矩阵V4.80与根CURRENT已同步；唯一能力ID独立复核308/308，剩余0项。
- STD-R15—R16及最后14项EXP/GL均已计入308/308独立复核。第二步审计覆盖已收口；E2E 308/308仍无法验证，生产风险与STC-06验收不因此通过。
- 当前仅授权只读审计和审计文档回写；不得修改应用/生产业务状态或进入B3补图、整改施工。


## 1.3｜2026-12-14第二步收口成果

- 第二步308项工程审计收口报告：`tasks/results/MAB/MAB_第二步308项工程审计收口报告_20261214_V1.0.md`，最新报告提交 `6f46a780b2e8314fa7460079a54f7cdf5bddeed7`。
- 第二步独立复核覆盖308/308，剩余0项；E2E 308/308仍无法验证。报告列明历史生产风险基线、未解决证据冲突、HOLD及后续准入建议。
- 第二步审计覆盖收口不代表生产整改完成、真实运行验收通过、B3反向审查全量完成或STC-06准出。


## 1.4｜2026-12-14第三步第七项Studio正式发布链生产复测

- **唯一审计证据：** tasks/results/MAB/MAB_生产环境关键差异定向核查台账_20261213_V0.1.md V0.12 §23；矩阵V4.90 §4.44；施工计划PLAN V3.04 §18.10.18。
- **审查范围：** Studio正文/WorkRevision、formal_revision_id、投稿快照、编辑裁决、正式发布快照、published pointer、G5 consumer/purpose隔离、WATCH公开读取及ST07/ST09 Migration执行来源。
- **当前生产结论：** 5条Studio封套均未绑定正文，formal_revision_id全NULL；当前Studio发布指针0；历史投稿/裁决/正式发布快照存在，但不能证明当前真实用户闭环；生产GET /api/works/published返回空目录。
- **主要HOLD：** Studio正文项目绑定与director_source前提无交集；正式发布DB函数未按consumer/purpose调用共享G5资格校验；Studio WATCH SQL仍绕过共享资格函数；ST07/ST09相关Migration执行来源未由生产账本证实。
- **下一项：** 按PLAN §18.10.18进入D01—D05恢复链只读复测。不得因历史快照或源码存在推定生产能力通过；所有写入型验证仍需另行Owner授权。
- **工程边界：** 本批仅生产只读审查和GitHub审计文档回写；未修改生产业务数据、Schema/Migration/RLS/GRANT/Storage/Runtime/环境变量/部署，不改变第四步B3结论或308项复核计数。


## 1.5｜2026-12-14第三步G5资格与Reviewer Binding关系复核收口

- **唯一审计证据：** tasks/results/MAB/MAB_生产环境关键差异定向核查台账_20261213_V0.1.md V0.13 §24；矩阵V4.91 §4.45；PLAN V3.05 §18.10.19。
- **生产项目：** Supabase mohen-cloud，Project ID fwrhxddcpkibsnmddcfl，ACTIVE_HEALTHY；Vercel实际DB连接身份及环境变量目标host仍NOT_VERIFIED。
- **当前G5结论：** 24条当前资格/23个对象，22条日历过期；2条共享函数有效，其中1条过期仍有效；Producer 2个对象通过，WATCH 0个。G5 Reviewer Binding 11条全部active，其中2条已过期；Binding过期不自动撤销资格。Binding自身签发/撤销操作链NOT_VERIFIED。
- **风险：** G5资格过期放行、Binding生命周期缺乏独立审计、Studio WATCH分支绕过共享资格校验继续HOLD；任何生产资格/Binding修改均须Owner另行授权。
- **下一项：** 第八项D01—D05恢复链只读审查；本索引仅导航，不替代PLAN、台账或矩阵正文。


## 1.6｜2026-12-14第三步D01—D05恢复授权与生产恢复链审查收口

- **唯一审计证据：** tasks/results/MAB/MAB_生产环境关键差异定向核查台账_20261213_V0.1.md V0.14 §25；矩阵V4.92 §4.46；PLAN V3.06 §18.10.20。
- **历史生产结果：** 13条D01—D05恢复授权全部已消费且当前过期；12条关联4条终态运行（1 PASS、3 HOLD），另有1条孤立D01授权。
- **当前恢复能力：** 主应用production缺少Cloud执行开关、D01 Issue URL及共享Credential；D02—D05虽有Issue URL但缺Credential；Local恢复分支未传from_stage和trusted resume input。当前恢复能力HOLD。
- **安全边界：** 五张Resume Journal表RLS/Policy及列级权限存在；任何Grant重签、环境变量修复、恢复重试或生产写入验证均须Owner另行授权。
- **下一项：** 第九项production_runs长期RUNNING只读审查。本索引仅导航，不替代PLAN、台账或矩阵正文。


## 1.7｜2026-12-14第三步D01—D05数据库证据身份复核更正

- **更正依据：** 生产差异台账V0.15 §25.6；PLAN V3.07 §18.10.21；矩阵V4.93 §4.46补充。
- **项目身份：** Supabase mohen-cloud（fwrhxddcpkibsnmddcfl）本身ACTIVE_HEALTHY且日志标记env=prod；但Vercel主应用/D00 Authority生产DATABASE_URL实际host/project ref未取得，pg_stat_activity和最近24小时postgres_logs未提供业务登录角色映射证据。
- **结论：** D01—D05数据库授权、运行、任务、事件和Journal数据仅作为该Supabase项目直接观测；其墨痕生产业务数据身份HOLD。Vercel生产部署源码与环境变量名称/target属于独立已确认部署证据，当前恢复配置缺项及Local恢复分支问题继续HOLD。
- **下一项：** 第九项production_runs长期RUNNING只读审查；未确认数据库映射前不将候选项目记录计为生产证据。


## 1.8｜2026-12-14第三步第九项production_runs长期RUNNING只读审查

- **唯一审计证据：** 生产差异台账V0.16 §26；矩阵V4.94 §4.47；PLAN V3.08 §18.10.22。
- **候选项目观察：** 68条RUNNING均超过30天且无finished_at，均未关联Task/Event/Gate/Grant；仅1条source.read_runs子记录已完成但UNASSESSED。Supabase项目自身env=prod，但Vercel生产DB映射仍HOLD。
- **受控函数：** legacy reconciliation函数存在、仅postgres可执行且未调用；函数体未落实development-only过滤，任何状态收口需Owner单独授权。
- **下一项：** 第十项修订级依赖审查。本索引仅导航，不替代PLAN、台账或矩阵正文。


## 1.9｜2026-12-14第三步第十项修订级依赖与资格撤权传播审查

- **唯一审计证据：** 生产差异台账V0.21 §31及§24.6；矩阵V4.99 §4.52；PLAN V3.13 §18.10.23。
- **通用依赖：** 964条dependency_edges未绑定Claim Revision；Asset/Work依赖大多为对象级；Gate dependency_snapshot有115条精确父Revision/Digest绑定，并在父资格缺失时递归拒绝子资格。
- **资格政策：** Owner已裁决不按日历到期；M5 Runner/D01/D05仍执行valid_until时间比较，跨消费者语义冲突。Reviewer Binding生命周期缺少可追溯签发/撤销入口。
- **传播与迁移：** 无真实通用依赖图传播到正式发布修订的证据；相关迁移文件和DB对象存在但schema_migrations缺对应登记，director_plan artifact_revision映射不一致。
- **下一项：** 第十一项Runtime日志审查。本索引仅导航，不替代PLAN、台账或矩阵正文。


## 1.10｜2026-12-14第三步领域03 WATCH播放进度持久化与Owner/Revision隔离补充复核

- **唯一审计证据：** 生产差异台账V0.24 §29.7；矩阵V5.02 §4.50.5；PLAN V3.16 §18.10.24。
- **部署：** 主应用生产别名指向READY部署dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM，源SHA 7c301d1496083bfec0f6b0be48b0950047ce1bb1；WATCH UI/API相关文件与当前main Blob一致。
- **Live WATCH：** WatchGallery未调用/api/watch/sessions，播放进度仅组件状态；Demo SessionStorage不属于Live持久化。
- **候选Schema：** public.watch_sessions仅work_id/playhead/updated_at，主键work_id；无owner_user_id/revision_id及复合唯一键。Owner/Revision设计Migration 202611020900标注NOT APPLIED且未登记在候选Migration ledger。
- **结论：** Owner/Revision隔离与Live播放进度持久化均HOLD；候选Supabase项目与Vercel生产DATABASE_URL映射未证实，不能将候选Schema直接称为生产Schema。
- **下一项：** 继续领域05权限与安全第二批。本索引仅导航，不替代PLAN、台账或矩阵正文。


- **当前入口状态：** AGENTS.md已移除过期2026-12-08/PLAN V1.74—V1.75嵌入式状态快照，改为指向CURRENT V3.18、PLAN V3.18与本索引；AGENTS仅保留仓库级规则，不形成平行状态源。


## 1.11｜2026-12-14第二至第四步交叉核对与第五步启动条件

- **唯一成果：** `tasks/results/MAB/MAB_第二至第四步交叉核对及第五步启动条件判定报告_20261214_V1.0.md`。
- **当前结论：** KNO-001—026复核分类为20项设计依据缺项、0项设计冲突、1项工程缺陷非设计缺失、5项依据完整。KNO-025按Owner 2026-12-10内容绑定有效期裁决修正，不按日历到期失效。
- **第五步：** B｜部分达到启动条件。候选范围及KNO-008/009 Owner/架构HOLD见报告§7；本报告不授权启动第五步。
- **索引职责：** 本条仅导航；完整证据、HOLD、逐项结论和责任/解除条件以报告正文为准。


## 1.12｜2026-12-14第五步正式授权及第一批设计补充

- **正式授权与唯一计划状态：** Owner已正式授权启动第五步；当前施工顺序、范围、依赖及阶段门以PLAN V3.21 §18.10.29—§18.10.29-A为准。
- **第一批唯一B3成果：** B3 V1.31 §19.1 KNO-001、§19.2 KNO-008；Blob f7e5e867ff7a1fb5d84b21929286aa46b7b9d537。
- **复核状态：** 第二轮合同/代码/Schema证据交叉核对PASS_WITH_LIMITATIONS；同一ChatGPT执行主体不能冒充外部独立Reviewer，正式独立Reviewer签署PENDING。
- **下一批：** KNO-002、KNO-014。所有20项范围、11项生产HOLD和唯一准入清单要求不变；不得把设计补充通过等同工程整改授权。
- **本索引职责：** 仅导航。B3正文是唯一设计施工内容真源；PLAN是唯一施工顺序/依赖/阶段状态真源；准备审查报告及各步审计报告保留历史结论。

## 1.13｜2026-12-14第五步第二批KNO-002/KNO-014设计补充

- **唯一施工计划：** PLAN V3.22 §18.10.30；第五步范围、依赖和授权门不变。
- **唯一B3成果：** B3 V1.32 §19.5 KNO-002、§19.6 KNO-014；Blob SHA a45d4411496043d4c3bccf175c5225fd83d25e1a。
- **KNO-002设计边界：** 复用M5 ProductionRun/ReadRun/ReadUnit及既有Repository、G0/G1；C01—C08完整覆盖仍须逐类验证，生产ReadRun关联与D01—D05运行链HOLD不解除。
- **KNO-014设计边界：** EntityRevision与ClaimRevision分离；实体身份裁决、合并/拆分、沿革和证据链为设计目标，新增物理对象须先Catalog/迁移核验，不代表生产Schema已存在。
- **复核状态：** 第二轮合同/代码/数据证据交叉核对完成；同一执行主体不能构成独立Reviewer签署，正式签署PENDING。
- **下一批：** KNO-003、KNO-009。第三步11项HOLD保持A0/B9/C2；工程整改和生产写入未获准。
- **本索引职责：** 仅导航；B3正文为唯一设计施工内容真源，PLAN为唯一施工顺序/依赖/阶段状态真源。

## 1.14｜2026-12-14第五步第三批KNO-003/KNO-009设计补充

- **唯一施工计划：** PLAN V3.23 §18.10.31；第五步范围、依赖和授权门不变。
- **唯一B3成果：** B3 V1.33 §19.7 KNO-003、§19.8 KNO-009；Blob SHA 4896f4f8b28a26355a94da140d919ddb7e20951b。
- **KNO-003设计边界：** L1 ReadUnit与L2 ReadingUnit严格分离；MaterialEvidence追加修订；复用D02五类逻辑实体；G2按Evidence Revision×输入指纹×用途×范围独立裁决；不将材料观察等同历史事实。
- **KNO-009设计边界：** 复用KNO-008 consented_feedback/StudioAssetRevisionV1；D00复用source_needs/resource_catalog/candidate_verifications/acquisition_attempts/acquisition_coverages；不新增L8/LivingTrace/SourceLead平行表；正式L0与G0仍须D00独立审查。
- **生产证据与HOLD：** MaterialEvidence 178条中11条具备三项结构关联、167条缺关联、1条Source ID冲突；现有D02局部C01/H05路径不代表完整L2/G2实现。L8完整同意快照、D00候选回流及撤回传播未生产验收。
- **复核状态：** 第二轮专业合同/代码/数据交叉核对完成；同一执行主体不能构成独立Reviewer签署，正式签署PENDING。
- **下一批：** KNO-015—019，联合校准实体/事件/关系/时间/空间/视觉对象身份、Revision、证据和时空语义。第三步11项HOLD保持A0/B9/C2。
- **本索引职责：** 仅导航；B3正文为唯一设计施工内容真源，PLAN为唯一施工顺序/依赖/阶段状态真源。

## 1.15｜2026-12-14第五步第四批KNO-015—019领域模型联合补充

- **唯一施工计划：** PLAN V3.24 §18.10.32；第五步范围、依赖和授权门不变。
- **唯一B3成果：** B3 V1.36 §19.9—§19.13五项领域设计及§19.14跨领域统一合同；Blob SHA c7f19270f34c53de92191677b6f9c2d3f058544d。
- **领域统一边界：** Event/Change/Relation/Time/Space/Visual均复用稳定Anchor与world.claim_revisions版本机制；Evidence复用KNO-003与D02 G2；Entity身份复用KNO-014；来源独立性、依赖失效与G3沿D03既定合同；不建立第二套领域对象/Revision/依赖真源。
- **关键限制：** 事件阶段不等于历史事实；共现不等于关系；系统时间不等于历史时间；文字位置/空间关系不等于几何；VisualObject不等于描绘对象；旧visual_assets域不自动晋级world.visual_objects；PostGIS未安装时不宣称几何能力。
- **复核状态：** 第二轮D03合同/方法、API、Repository、迁移与生产证据交叉核对完成；同一执行主体不能构成独立Reviewer签署，正式签署PENDING。
- **下一批：** KNO-011—013来源可回溯、证据与反证并存、认识状态管理；依赖前四批对象与证据模型，不新建来源图/证据图/状态真源。
- **生产HOLD：** 第三步11项HOLD保持A0/B9/C2；工程整改和生产写入未获准。
- **本索引职责：** 仅导航；B3正文为唯一设计施工内容真源，PLAN为唯一施工顺序/依赖/阶段状态真源。

## 1.16｜2026-12-14第五步第五批KNO-011—013来源/证据/认识状态补充

- **唯一施工计划：** PLAN V3.25 §18.10.33；第五步范围、依赖和授权门不变。
- **唯一B3成果：** B3 V1.37 §19.15 KNO-011、§19.16 KNO-012、§19.17 KNO-013及§19.18跨域合同；Blob SHA 6abbc10a68b205977f65da9feb87ecaa0d146b99。
- **KNO-011边界：** 复用world.dependency_edges；来源证据链、领域Revision依赖、Gate dependency_snapshot三类依赖分离；964条旧边缺ClaimRevision两端绑定的记录标LEGACY_UNPINNED，不猜测补链；先失效后重审。
- **KNO-012边界：** supports/contradicts/contextualizes三类关系一等表达；复用provenance_assessments与world.conflicts/world_decision_events；当前7条候选链接全supports保持原始观测，不以数量/数值权重替代研究判断。
- **KNO-013边界：** ClaimRevision认识状态CANDIDATE/SUPPORTED_IN_SCOPE/CONTESTED/UNRESOLVED/RETRACTED/SUPERSEDED；与maturity、G0—G3资格、workflow status分离；97条world.claim_revisions均缺epistemic_status（8条asserted_time_json非空）、106条candidate实体、identity_decisions为0保持HOLD。
- **复核状态：** 第二轮D03合同/数据证据交叉核对完成；同一执行主体不能构成独立Reviewer签署，正式签署PENDING。
- **下一批：** KNO-004、KNO-005，D03世界建构流程与独立G3资格签发/消费边界。
- **生产HOLD：** 第三步11项HOLD保持A0/B9/C2；工程整改和生产写入未获准。
- **本索引职责：** 仅导航；B3正文为唯一设计施工内容真源，PLAN为唯一施工顺序/依赖/阶段状态真源。

## 1.17｜2026-12-14第五步第六批KNO-004/KNO-005 D03/D04设计补充（历史批次回执）

- **唯一施工计划：** PLAN V3.28 §18.10.34—§18.10.36；第五步范围、依赖和授权门不变。
- **唯一B3成果：** B3 V1.39 §19.19 KNO-004、§19.20 KNO-005、§19.21跨阶段合同；生产证据数量修正已同步至相关KNO条款及版本修订说明；Blob SHA 9765a49514d01fb382b7129dd12a47f2a2044e4b。
- **KNO-004边界：** W01—W10专业方法、N01—N06 Stage绑定执行作业、L3 ClaimRevision候选、G3七用途和D04交接分离；当前W07仅持久化绑定，G3输出核验仅W07/change，G3 Reviewer binding仅world.explain_bounded。
- **KNO-005边界：** A01—A12专业方法、N01—N06 D04作业、L4 FindingRevision、G4五用途与D05交接分离；当前A06仅持久化绑定和窄确定性恢复输入，完整解释/推理与五用途资格未证明。
- **Gate边界：** 复用M5六阶段Gate唯一真源；核验真实Catalog与D03 vNext逻辑合同后再确定物理映射，不建第二G3/G4 Gate。Adapter PASS不等于G3/G4 PASS；G3/G4输入预检不等于签发。
- **复核状态：** 第二轮D03/D04合同、方法绑定、Gate迁移、Adapter/Resume/Issue/Consume代码交叉核对完成；同一执行主体不能构成独立Reviewer签署，正式签署PENDING。
- **下一批：** KNO-007、KNO-021，跨工作面身份/权限/审计与恢复/运行时治理。
- **生产HOLD：** 第三步11项HOLD保持A0/B9/C2；工程整改和生产写入未获准。
- **本索引职责：** 仅导航；B3正文为唯一设计施工内容真源，PLAN为唯一施工顺序/依赖/阶段状态真源。

## 1.18｜2026-12-14第五步生产证据数量修正

- **唯一施工计划：** PLAN V3.28 §18.10.35—§18.10.36。
- **唯一B3成果：** B3 V1.39；Blob SHA babab281f4f13b2a31156b355d973c392a270d17。
- **KNO-013修正：** world.claim_revisions为97条，均未见epistemic_status；其中8条asserted_time_json非空。106条world.entities均candidate，identity_decisions为0。
- **KNO-016修正：** world.relation_claims为89条，time_scope/space_scope均为空JSON对象；删除此前90条及upstream_refs缺失的数量描述。
- **KNO-015/018/019补充：** world.events为0、world.changes为55；world.historical_space_claims为0，98/106实体仅有textual_position且MaterialEvidence spatial_applicability全空；world.visual_objects为14条，全部today_photo，time_scope非空、space_scope为空。
- **本次性质：** 只修正生产证据数量/范围，不改变设计职责、不解除任何HOLD、不授权生产整改。
- **索引职责：** 本节仅记录当前有效修正；B3正文为唯一设计施工内容真源，PLAN为唯一施工顺序/依赖/阶段状态真源。



## 1.19｜2026-12-15第二步308项能力至第四步直接继承与第三步生产验证必要性判定

- **Owner正式任务：** `MAB-2TO4-3RD-PROD-VERIFY-01`，建立308项能力逐项继承与第三步生产验证必要性判定矩阵；不修改PLAN/B3/上位合同/生产系统，不自动重启第三、第四或第五步。
- **唯一能力母集：** `tasks/results/MAB/STC06_墨痕全平台设计能力完整清单_20261212_V1.0.md`（正文V1.1，Blob `e804c27136bc7e4c394e6b2800116c0a9ee06fcf`）；第二步工程矩阵V5.04 Blob `af0ac32e5f0c4933ac72cd8998d7d656a8775c10`；第三步生产差异台账V0.26 Blob `491ffa5c939522717ebbbe02367b89428daa973b`；当前B3 V1.39 Blob `9765a49514d01fb382b7129dd12a47f2a2044e4b`。
- **上一专项输入：** 2026-12-15《第二步—第三步能力继承完整性专项审计》8份成果，均位于`tasks/results/MAB/`，以main当前Blob为准；308×11关系矩阵、A-G状态、11领域重评及第四/第五步影响均保留为独立维度。
- **批次0规则与样本：** `tasks/results/MAB/MAB_第二步308项能力至第四步直接继承与第三步生产验证必要性判定规则及样本校准报告_20261215_V1.0.md`，Blob `094dc8ddf12202fd787e9e30a0108798f0efaded`。本批确认308唯一ID，纠正第五批“254/缺54 STD”统计阻塞；Ⅰ/Ⅱ/Ⅲ/Ⅳ规则已用10项样本校准。
- **后续交付路线：** 308项唯一母集分批逐项判定→第三步11领域反向汇总→第二至第四步衔接与既有成果影响评估→独立复核→机器可读/Markdown矩阵及最终收口。最终流程结论必须由308项逐项结果推导。
- **当前限制：** A-G不映射Ⅰ/Ⅱ/Ⅲ/Ⅳ；308×11的3216个待核实关系单元格不等于3216项能力；候选Supabase与Vercel生产应用映射HOLD；不因本任务修改PLAN或B3。


## 1.20｜2026-12-15｜308项继承与生产验证必要性矩阵全局收口

- **正式成果：** `tasks/results/MAB/MAB_第二步308项能力至第四步直接继承与第三步生产验证必要性判定_全局收口报告_20261215_V1.0.md`（V1.0）与 `tasks/results/MAB/MAB_第二步308项能力至第四步直接继承与第三步生产验证必要性判定_308项机器可读主判定矩阵_20261215_V1.0.csv`（V1.0，308条唯一能力数据行）。
- **最终分类：** Ⅰ=124、Ⅱ=86、Ⅲ=98、Ⅳ=0；308项唯一ID去重、批次主判定行与分类复算完成。
- **第二步：** 初轮/定向独立复核308/308；E2E 308/308仍无法验证；正式独立Reviewer签署PENDING。
- **第三步：** 11/11领域AUDIT_COMPLETE_WITH_HOLDS；308×11待核实3216格；70个能力ID有明确关系、9个范围级、229个未建立精确关系。
- **第四步：** KNO 26/26完成（依据缺项19、冲突1、工程缺陷1、依据完整5）；表3无可验证308→40 Mapping；表4其余282项未接收/待核实。
- **边界：** 本专项只完成验证必要性主判定，不等同308项B3设计依据审查完成，不解除生产HOLD，不新增第五步施工范围。PLAN/B3及生产系统均未修改。


## 1.21｜2026-12-15｜98项Ⅲ类能力条件触发核实与第二步—第三步—第四步承接路径最终收口

- **正式成果：** `tasks/results/MAB/MAB_98项Ⅲ类能力条件触发核实与承接路径总表_20261215_V1.0.csv`（98条唯一能力记录）与 `tasks/results/MAB/MAB_98项Ⅲ类能力条件触发核实与承接路径最终收口报告_20261215_V1.0.md`。
- **处置结论：** A=0、B=13、C=85；状态`98_ITEM_HANDOFF_RECONCILIATION_COMPLETE_WITH_HOLDS`。B类为原批次报告明确截至核查时点未触发；C类逐项保留具体触发条件、第三步关系、缺失证据、补证动作与验收条件。
- **母集与原始依据：** 从308项主判定矩阵筛选98/98；26个实际含Ⅲ类记录的批次报告均完成逐项回填，原始批次行与Blob SHA保存在CSV。原始触发条件缺失0项。
- **第三步反向关系：** 18项能力级明确关系、8项领域03范围级列举、6项领域04 PER占位符、70项11领域E00待核实；A-G分布B4/C2/D1/E15/G76，A-G不映射本专项A/B/C。
- **第四步承接：** 13项B可直接进入设计依据审查；85项C可并行开展设计审查，但生产事实保持HOLD，确认触发后须先完成第三步能力级验证。KNO-004/005/019已有B3 V1.39补充，KNO-023依据完整；其余94项没有已接收能力级B3结论。
- **第五步边界：** 不扩大既有第五步范围；KNO-004/005/019沿用原补充范围；KNO-023保持依据完整；其他能力不自动加入第五步。
- **分类反查：** 无充分证据将任何Ⅲ类改为Ⅰ/Ⅱ；无正式分类修正建议，308项主分类保持Ⅰ=124、Ⅱ=86、Ⅲ=98、Ⅳ=0。
- **保留HOLD：** 第三步`AUDIT_COMPLETE_WITH_HOLDS`；85项触发状态待核实；正式独立Reviewer签署PENDING；94项非KNO能力级B3审查未完成。
- **施工边界：** 未修改PLAN/B3正文、应用代码、数据库、Storage、Runtime、权限、生产配置或部署；未制造生产行为/事件/数据。
- **本索引职责：** 本条仅登记专项成果和导航；PLAN仍为唯一施工计划，B3仍为唯一设计施工内容真源，CSV/报告不取代任何上位权威。

## 1.22｜2026-12-15｜308项能力直接进入第四步与先进入第三步再进入第四步两类承接路径映射

- **正式成果：** `tasks/results/MAB/MAB_308项第三步直接进入与第三步结果后进入第四步_两类承接路径映射表_20261215_V1.0.csv`（308条唯一能力记录，Blob `a6d82eba727d8d5a558ca71a088e535670181007`）；`tasks/results/MAB/MAB_308项第三步直接进入与第三步结果后进入第四步_两类承接路径最终映射报告_20261215_V1.0.md`（Blob `d1371f870682c98ece9acaf4e57ae16708e87317`）。
- **最终两类：** I类=137，直接进入第四步；II类=171，先进入第三步，再进入第四步。308/308唯一能力ID均完成映射。
- **I类构成：** 308项主矩阵Ⅰ类124项 + Ⅲ类中98项专项B类13项 = 137项。Ⅰ类124项不要求单独进行第三步能力级生产验证，直接进入第四步；B类13项保留既有未触发核查证据，未来真实触发时重新启动第三步定点验证。
- **II类构成：** 308项主矩阵Ⅱ类86项 + Ⅲ类中98项专项C类85项 = 171项。Ⅱ类86项按主矩阵要求完成能力级生产真实运行验证；C类85项先补证触发状态，确认触发后验证，未核实期间保持HOLD。
- **98项专项保持原始证据分类：** A=0、B=13、C=85；A/B/C描述触发状态与处置证据，不是308项最终两类承接路径。A-G仍是第三步关系证据维度，均不得与I/II混用。
- **308项主判定矩阵不变：** Ⅰ=124、Ⅱ=86、Ⅲ=98、Ⅳ=0。本映射是派生的阶段承接视图，不反向修改主矩阵。
- **第五步边界：** 本映射只处理第二、第三、第四步阶段衔接，不扩大第五步范围、不修改PLAN/B3、不形成整改准入或生产操作授权。
- **未解除事项：** II类171项的第三步能力级证据要求/触发补证仍按各自记录执行；98项C类85项触发状态保持HOLD；第三步整体仍为`AUDIT_COMPLETE_WITH_HOLDS`；308项E2E仍308/308无法验证；正式独立Reviewer签署PENDING。
- **本索引职责：** 本条只登记派生映射成果与导航；308项主矩阵和98项触发证据表仍为原始来源，PLAN仍是唯一施工计划。

## 1.23｜2026-12-15｜第二至第四步继承关系统一核定与第五步暂停

- **当前唯一任务：** `tasks/results/MAB/MAB_第二至第四步继承关系统一核定及第三第四步补充执行范围重建报告_20261215_V1.0.md`。先统一第二、第三、第四步308项能力继承关系，再形成第三步与第四步必要补充执行清单；不从零重做第二步、第三步11领域或已完成的第四步批次。
- **Owner最新决定：** 第五步暂停，状态`MAB_STEP5_PAUSED_BY_OWNER`。此前第五步授权和已完成B3 V1.39成果保留，但KNO-007/021、KNO-006/025等未完成批次及第五步独立复核、准入清单均停止；恢复须Owner重新授权。
- **阶段承接映射：** I类137项直接进入第四步；II类171项先进入第三步再进入第四步。权威派生视图为308项两类承接映射CSV及配套最终报告（见§1.22）。不得采用progress历史错误记录反转该方向。
- **独立统计维度：** 第二步主分类Ⅰ124/Ⅱ86/Ⅲ98/Ⅳ0；98项A/B/C=0/13/85；第二—第三步A-G=0/9/10/13/47/0/229；308×11关系矩阵=3388格（直接65、间接63、跨域44、无依赖0、待核实3216）；第四步40项Mapping=15项已有可验证、25项尚未建立。不得混用或相加。
- **第四步继承审查现状：** 第二—第三步专项审计的第四/第五步影响评估报告已对第四步第二至第五批成果做反向影响核对；其中已识别10项Security真实能力映射、13项第三步漏纳关系、DLG-007—009后续补出关系及第五批82项局部审查。第五批54项STD缺失阻塞理由已被308母集逐项核验反证；82项不能代表308项全量。第四步308能力B3分类去重覆盖和40项Mapping双向关系仍待统一收口。
- **禁止误读：** 第三步11/11只代表领域级审查完成且带HOLD；A-G关系质量、I/II承接路径、第二步Ⅰ/Ⅱ/Ⅲ/Ⅳ、98项A/B/C、B3七类和40项Mapping各自独立。G=229不整体自动成为第三步施工项；25个未建立Mapping不等于无依赖或设计缺陷。
- **执行门：** 先完成308项唯一能力跨阶段关系总矩阵及第三/第四步补充执行清单；Owner审阅后再补充执行第三步和第四步。此前不得启动新批次实质施工或生产/工程整改。
- **施工计划：** 唯一施工计划更新为`tasks/implementation/MAB/PLAN.md` V3.29 §18.10.37；本索引只导航，施工顺序、范围、依赖、准入/准出以PLAN为准。
- **核心输入：** 第二步—第三步专项审计总报告、308×11关系矩阵、A-G清单、第四步及第五步影响评估报告、第四步全平台完整性差距报告、第四步第五批A—E成果、308项I/II承接CSV/报告、98项A/B/C触发CSV/报告；均以main当前文件为准。

## 1.24｜2026-12-15｜Owner六项实际施工顺序完成及第六项独立交叉复核

- **当前唯一施工计划：** PLAN V3.30 §18.10.37—§18.10.38；本索引仅导航，施工顺序、范围、阶段门及授权以PLAN为准。
- **当前正式收口报告：** tasks/results/MAB/MAB_第二至第四步继承关系统一核定及第三第四步补充执行范围重建报告_20261215_V1.1.md（Blob e1fc382cdd49a48d8b37e19190eddda1c1bc7e94）。Owner规定的六项准备工作已完成并通过本轮交叉复核，下一步提交Owner审阅。
- **第1项｜统一关系总矩阵：** tasks/results/MAB/MAB_第二至第四步308项唯一能力跨阶段继承关系总矩阵_20261215_V0.2.csv（Blob 4ef6f9dda053e824c809f8b8b9b377bc67b92d71）；308/308唯一能力ID；I=137直接进入第四步，II=171先进入第三步再进入第四步。
- **第2项｜六项分类冲突：** tasks/results/MAB/MAB_六项B3设计依据分类冲突定点复核与统一裁决报告_20261215_V0.2.md（Blob d0463abe6784a39f38703b4cb3d66f336cdb04a0）；ADM-012/WAT-011为第4类，ADM-031/XWK-015/XWK-017/XWK-020为第5类。六项交叉复核确认，正式独立Reviewer签署仍PENDING。
- **第3项｜第三步补充执行清单：** tasks/results/MAB/MAB_第三步补充执行清单_308项四类工作标签与交叉关系矩阵_20261215_V0.1.csv（Blob 3a3f829723b142d39c45f28a74aeb8dd3c092281）；86项必须验证、85项触发补证、79项关系候选、229项G类HOLD；13项未触发证据属于I路径。仅完成范围编制，86项生产验证和85项触发补证未执行。
- **第4项｜第四步补充执行清单：** tasks/results/MAB/MAB_第四步补充执行清单_308项既有成果继承与195项未分类能力审查矩阵_20261215_V0.3.csv（Blob a8cd8e7b22d68452a7f20151ec81502daf9088c0）；113项有分类记录（107项既有成果继承、6项冲突确认），195项未分类。195项仍未完成B3能力级分类，不等于设计缺项。配套报告V0.3 Blob 0edfee11a9721f10378ada8cd08ec4b90b2a7e9f。
- **第5项｜40项Mapping双向核验：** 报告 tasks/results/MAB/MAB_40项Mapping双向核验报告_20261215_V0.1.md（Blob db1627898b979626c9408eb6bca605d5774563e1）；40项中15项有可验证关系、25项保留未建立；60个能力ID至少关联一个Mapping，248个暂无可验证关系；119条唯一带类型关系边、114个唯一Mapping—能力关系对，正反向不一致0项。正向表Blob e18f15dbc7a78e15e5d14ce5770256c1da3841d6；反向表Blob a82ef88963ea4f843ad60c7d7c8e04c72591239f；关系边表Blob 7dce092bf710b8b26bfdea0c8be6295f93926a67。
- **第6项｜独立交叉复核及定点纠错：** tasks/results/MAB/MAB_第六项独立交叉复核报告_20261215_V0.1.md（Blob 4b00908d22783af90a43e2cf3b6828a5a528adec）。308项矩阵ID集合、六项分类、第三/第四步交叉标签及Mapping双向关系已复核；第四步矩阵重复列与SHA指针、Mapping重复关系来源已定点纠正。
- **当前未完成事项：** 第三步86项生产验证、85项触发补证；第四步195项B3能力级反向审查；25项Mapping未建立关系继续保留；正式独立Reviewer签署PENDING；Owner审阅及后续施工授权待定。
- **MAB第五步：** 继续保持 MAB_STEP5_PAUSED_BY_OWNER。六项实际顺序中的“第5项Mapping核验”不是MAB第五步恢复。
- **生产/工程边界：** 本轮未修改B3 V1.39正文、应用代码、数据库、Schema/Migration、RLS/GRANT、Storage、Runtime、生产配置或部署；未执行生产写入、数据回填、权限变更或工程整改。
- **本索引职责：** 仅登记成果与导航；PLAN V3.30是唯一施工计划，B3 V1.39仍是唯一设计施工内容真源；正式独立Reviewer签署与Owner验收分开记录。


## 1.25｜2026-12-15｜MAB第三步补充执行｜86项生产验证、85项触发补证与关系收口

- **Owner授权与唯一计划：** Owner已于2026-12-15授权启动第三步补充执行；施工顺序、范围、准入/准出与验收以PLAN V3.30 §18.10.39为唯一权威。
- **本轮唯一机器输入：** `tasks/results/MAB/MAB_第二至第四步308项唯一能力跨阶段继承关系总矩阵_20261215_V0.2.csv`（308项唯一能力ID）；`tasks/results/MAB/MAB_第三步补充执行清单_308项四类工作标签与交叉关系矩阵_20261215_V0.1.csv`（308行、四类工作标签及交叉维度）。
- **继承/交叉复核输入：** 第二至第四步继承关系统一核定及第三第四步补充执行范围重建报告V1.1；第六项独立交叉复核报告V0.1；40项Mapping双向核验报告V0.1；六项B3设计依据分类冲突与统一裁决报告V0.2。上述成果已完成的审查不重做。
- **原始证据路线：** 第二步308项主判定矩阵及逐批报告；98项Ⅲ类触发条件CSV/收口报告；第三步308×11关系矩阵、A-G状态清单、证据索引与未决事项清单；第三步生产差异定向核查台账及11领域原始报告。按机器矩阵中的能力ID、原始行号、证据索引和Blob定位逐项读取，不以汇总摘要代替。
- **执行范围：** II类171项=86项必须验证+85项触发补证；两者互斥。79项关系候选、229项G类HOLD独立处理，不相加。I类137项直接进入第四步；13项未触发证据继续保留，不重进第三步。第三步11领域级审查不重做。
- **环境准入状态：** Vercel Production READY部署dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM，源提交7c301d1496083bfec0f6b0be48b0950047ce1bb1；Supabase mohen-cloud项目ACTIVE_HEALTHY，但Vercel Production数据库映射未取得可验证证据。TinyFish生产浏览器运行未启动（钱包余额-$0.04，最低充值$10，未获新增费用授权）；现有MoHen生产审计档案无已确认登录站点。相关生产验证保持HOLD/NOT_RUN。
- **安全提示：** 候选Supabase项目结构检查提示11张表RLS未启用；因生产身份映射未闭合，不将其认定为生产暴露，不在本任务内修复。
- **边界：** 不修改B3、应用代码、数据库/Schema/Migration、RLS/GRANT、Storage、Runtime、生产配置或部署；不执行生产写入/回填、权限变更、Gate签发或新增费用；第四步未启动、第五步继续暂停。
- **当前成果与状态：** 仅完成启动核验和只读环境核验，尚未完成能力验证或触发补证。逐批结果、证据、HOLD和关闭条件写入progress及本任务正式结果；CURRENT只镜像当前断点。


## 1.26｜2026-12-15｜第三步验证通道调整与生产数据库身份结论校准

- Owner决定不为TinyFish充值；不得将浏览器工具充值作为第三步继续执行前置条件。
- 优先用GitHub/Vercel/Supabase既有连接执行只读验证；需要登录浏览器和真实用户交互的能力转LOCAL_EXECUTOR_REQUIRED，逐项给出本地执行指令与证据标准。
- 当前Supabase连接器可访问mohen-cloud（fwrhxddcpkibsnmddcfl），Vercel Production存在三个加密数据库URL变量，但未取得变量目标project ref。结论仅为“对话环境连接的Supabase项目与Vercel Production DB尚未建立可验证映射”，不是生产DB不存在/故障。
- 不解密生产凭据，不要求Owner提供秘密；数据库映射缺口不得阻断与之无关的能力验证。
- 依据：PLAN §18.10.40；逐项执行结果写入progress及正式结果台账。


## 1.27｜2026-12-15｜第三步补充执行状态台账与首批本地验证包

- **唯一施工计划仍为：** `tasks/implementation/MAB/PLAN.md` V3.30；第三步执行范围与准入/准出以PLAN §18.10.39—§18.10.40为准。本索引仅导航，不新增阶段或改变授权。
- **第三步308项执行台账当前版本：** `tasks/results/MAB/MAB_第三步补充执行清单_308项四类工作标签与交叉关系矩阵_20261215_V0.2.csv`（Blob 4a9e04467fed9fa83f8ef8aea0c5c7cb04bb8288）。308行、308个唯一能力ID；原V0.1的81列逐格保留，新增9列记录86项验证状态/路线、85项触发补证状态/路线、13项既有未触发证据保留、79项关系候选处置、229项G类HOLD及首批证据包定位。V0.1保留为原始范围快照，V0.2为当前执行状态台账。
- **关系候选当前分组：** B=9项（E03仅范围级列举，能力级绑定仍HOLD）；C=10项（E05安全域关系已映射到当前真实能力ID，但历史SEC占位符的逐项别名无法还原）；D=13项（第四步反向审查确认的关系回填）；E=47项（关系明确，Production身份/HTTP/Runtime/完整业务回执仍HOLD）。这四组互斥且合计79；关系处置与86/85能力验证状态分开记录。
- **首批本地只读验证包：** `tasks/results/MAB/MAB_第三步第一批本地只读验证任务包_20261215_V0.1.md`（Blob 2a70be54937df697463f36955ddc252f24478a41）。经原始清单字段自检纠正后，首批准确分流为86项中的WAT-021、ADM-011、ADM-012三项；85项中的WAT-005、WAT-006、WAT-011、WAT-020四项。不得把85项误记为86项；不得制造生产事件或执行生产写入。
- **证据边界：** CI隔离验收失败只作本地生产复核线索；候选Supabase对象/日志/结构不作Production PASS；历史部署Runtime Errors不作当前部署FAIL。正式生产验证状态以逐项Production主体、对象/Revision、请求、Runtime/Receipt及终态回执为准。

- **第二批本地只读验证包：** `tasks/results/MAB/MAB_第三步第二批本地只读验证任务包_20261215_V0.1.md`（Blob 808e6a68267539bfd9918459cd6b397328fa6283），含86项7条（EXP-012/014/031、DLG-001/002/003/007）及85项7条（GL-002/005/010/011/012/014/015）；85项严格按98项触发条件检查既有生产证据，不制造事件。
- **本地日志替代路径：** 两批任务包均允许在已有授权Vercel CLI会话下只读查看请求日志；禁止env pull、解密Production变量或连接Production DB。

- **第三批本地只读验证包：** `tasks/results/MAB/MAB_第三步第三批本地只读验证任务包_20261215_V0.1.md`（Blob 148ce707fe069d137b541b435e9b44928189f7dc），含86项10条（DLG-008/009、KNO-001/002/003/006/007/010/011/021）及85项10条（HOM-001/002/007/008/010/012/013/014/015、EXP-005）。
- **累计本地执行分流：** 86项已分配20/86，85项已分配21/85；分流仅表示待本地执行，不改变NOT_RUN/NOT_VERIFIED状态。

- **剩余本地执行队列：** `tasks/results/MAB/MAB_第三步剩余本地执行队列_20261215_V0.1.md`（Blob cea7a7d2f238eb5c4ee5f6995106d21e4b628dde），覆盖前三批以外86项66条、85项64条；要求每批最多10+10、逐批回传证据并继续执行。
- **全量分流状态：** 86/86与85/85均已指定本地执行路线；仍分别为NOT_RUN与NOT_VERIFIED，尚无Production能力PASS/FAIL或触发判定。
- **当前状态：** 86项0 PASS/0 FAIL；85项0已确认触发/0已确认未触发；79项尚无最终关闭结论；229项G-HOLD保留。第四步未启动，第五步继续暂停。


## 1.28｜2026-12-15｜第三步剩余任务云端补充审查与本地定点补证准备

- **唯一施工计划：** PLAN V3.32 §18.10.42；本索引仅导航，不改变第三步范围或准出标准。
- **当前逐项台账：** V0.4（308行、103列）；V0.2原始路由基线和V0.3本地执行/独立复核基线均保留，不覆盖。
- **云端正式审查报告：** tasks/results/MAB/MAB_第三步剩余任务云端补充审查与准出评估报告_20261215_V0.1.md。
- **本地一次性交接包：** tasks/results/MAB/MAB_第三步剩余任务本地定点只读补证一次性交接包_20261215_V0.1.md，13项；不重复85项，不处理5项HOLD。
- **状态结论：** 85项触发0/未触发0/无法确定85；86项40 PASS/41 NOT_VERIFIED/5 HOLD；79项B9/C10/D13/E47逐项分类；229项G-HOLD一致性保持，无解除。第三步NOT_READY。
- **安全/阶段边界：** 不解密生产凭据，不执行生产写入或配置/权限/部署修改；第四步未启动，第五步继续暂停。


## 1.29｜2026-12-15｜第三步13项本地定点只读补证复核与状态保持

- **唯一施工计划：** PLAN V3.33 §18.10.43；本索引仅导航，不改变第三步范围、准出标准或阶段门。
- **正式报告：** `tasks/results/MAB/MAB_第三步剩余任务本地定点只读补证报告_20261215_V0.1.md`（Blob `2b6d7de9fac54ab29cbbb9c7e24ffe1414496ad0`）；13项逐项9要素记录、未执行操作及后续条件、对86/85/79/229项影响与自检。
- **当前逐项台账：** V0.4（308行、107列；Blob `833dae6c8a97913497703f20113d8c24c38781cb`；Git存储blob SHA-256 `1fea1441bcc14351e4765420ed50119b0d6a0765126d3488a0f51c4346a1524a`，工作区检出CRLF字节SHA-256 `df9076479ff76e06c34944731edaf1c08d5e00aee023e419007f697ce114ad1b`）；在原有103列基础上追加4列（`local_targeted_readonly_review_status/note/evidence_locator/report`），仅13项行填写，原103列与其余295行不变；V0.2/V0.3保留。
- **范围：** 13项：PER-021、ADM-030、AST-011、GAT-007、XWK-016、DLG-007、DLG-008、KNO-021、KNO-022、STD-D01、STD-D04、XWK-019、XWK-020；不重复85项触发补证，不处理5项HOLD。
- **停止原因与结果：** 无既有可确认、可复用的Production登录态/浏览器档案；按交接包记录 `LOCAL_SESSION_UNAVAILABLE` 并停止新取证。13/13完成既有证据只读复核；有效新证据0；建议PASS 0、NOT_VERIFIED 13、HOLD 0。
- **状态结论：** 86项仍40 PASS/41 NOT_VERIFIED/5 HOLD；85项仍85 NOT_VERIFIED（0触发/0未触发/85无法确定）；79项B9/C10/D13/E47分类不变（本次9项属79候选，4项非候选，不重复计数）；229项G-HOLD解除0项（本次4项属G类）。第三步仍NOT_READY；第四步未启动，第五步继续暂停。
- **只读边界：** 未发起生产HTTP请求/页面访问/浏览器会话；未调用 `/api/personal/principal`、`POST /api/auth/login`；未创建/修改/删除对象；未读取/输出凭据；未修改代码/Schema/RLS/GRANT/配置/部署；未购买或启用付费服务；既有Principal懒创建与会话偏差未清理/回滚/撤销。


## 1.30｜2026-12-15｜第三步剩余证据云端最终收口与准出预审

- **唯一施工计划：** PLAN V3.34 §18.10.44（Blob 6361ce973e97ec47d2d160ddd498f7d1975f6823）；本节只作导航，不改变第三步原有能力状态标准或阶段边界。
- **正式云端证据报告：** tasks/results/MAB/MAB_第三步云端既有证据最终可获得性审查报告_20261215_V0.1.md（Blob a8d31a7c91eafcb53a92b718768abb96439a77d2）。
- **79项关系矩阵：** tasks/results/MAB/MAB_第三步79项跨阶段关系剩余缺口收口矩阵_20261215_V0.1.csv（Blob 927a91f44c65662f008f6ed578dd9a5645d17404）；79行，B9/C10/D13/E47。
- **86项验证矩阵：** tasks/results/MAB/MAB_第三步86项能力验证剩余缺口处理矩阵_20261215_V0.1.csv（Blob 1c0a83d4e5903d32c4628f839ca9c9ca5aeecbad）；86行，40 PASS/41 NOT_VERIFIED/5 HOLD。
- **85项触发矩阵：** tasks/results/MAB/MAB_第三步85项历史触发条件最终判定矩阵_20261215_V0.1.csv（Blob 4b9c19f5228dcd6de00b599ef876c8301a04b18f）；85行，0触发/0未触发/85无法判定。
- **229项G类报告及矩阵：** tasks/results/MAB/MAB_第三步229项G类HOLD继承性核查报告_20261215_V0.1.md（Blob 3b7a49f6a394ed108e8f5d4d13fa8001f6d2e5d9）；tasks/results/MAB/MAB_第三步229项G类HOLD逐项核查矩阵_20261215_V0.1.csv（Blob 04f150a155029868168e07b00e9bb4854cdf2b7e）；229/229 HOLD，解除0。
- **最终准出预审：** tasks/results/MAB/MAB_第三步最终准出条件预审报告_20261215_V0.1.md（Blob e46b1600aba409b5b35ee11448b96f7213e165fa）；结论NOT_READY。
- **当前308项台账：** tasks/results/MAB/MAB_第三步补充执行清单_308项四类工作标签与交叉关系矩阵_20261215_V0.5.csv（Blob af4644edbbced17233953ff8511672e4ba736708）；V0.4原107列逐格继承，新增3列记录云端复核证据。
- **状态边界：** 本轮新增合格Production证据0项；不重验40项PASS、不重复13项本地补证、不解除229项G-HOLD、不启动第四步或第五步。


## 1.31｜2026-12-16｜第三步剩余问题可解决性裁决与当前来源集搜索收口

- **唯一施工计划：** PLAN V3.35 §18.10.45；本索引只导航，不改变第三步原有准出标准。
- **正式裁决报告：** `tasks/results/MAB/MAB_第三步剩余问题可解决性裁决与最终准出评估报告_20261216_V0.1.md`（Blob 7ad5186dab5b7bb0224d166999ab703b6c98a383）。
- **逐项处置矩阵：** `tasks/results/MAB/MAB_第三步剩余问题最终处置矩阵_20261216_V0.1.csv`（Blob 962d474567b5123fa6746ed92c71dfd64f640776）；86/85/79/229四个独立维度共479行，交叉项不得相加。
- **最终处置：** 86项40 PASS/41 NOT_VERIFIED/5 HOLD；85项85 NOT_VERIFIED且触发状态全部未判定；79项B9/C10/D13/E47分别9/10/13/47，D13继承第四步确认并停止重复审查；229项G-HOLD全部保留。
- **搜索边界：** 当前GitHub/Vercel/Supabase及已登记证据来源集已完成可解决性裁决；不再重复同源搜索或重复13项本地补证。仅当新历史日志归档、非秘密Production DB身份映射、E03/SEC原始映射、合格Production运行证据或Owner新授权出现时，按矩阵逐项重开。
- **阶段结论：** 本轮来源集审查任务完成；第三步正式阶段状态仍NOT_READY。正式独立Reviewer签署和Owner阶段验收仍待；第四步不启动，第五步继续暂停。


## 1.32｜2026-12-16｜第三步最终施工裁决与第四步承接施工启动

- **唯一施工计划：** PLAN V3.36 §18.10.46；本节仅导航，施工范围/准入/准出以PLAN为准。
- **第三步最终裁决报告：** `tasks/results/MAB/MAB_第三步最终施工裁决与剩余工程任务清单_20261216_V0.1.md`（Blob `404e7384a7e6d19fdccf4b333ae796aa751dc83f`）。第三步正式状态NOT_READY；管理状态STOPPED_NOT_READY_CURRENT_SOURCE_SET_EXHAUSTED；当前可继续施工任务0项，不伪造准出。
- **第二—第三—第四步统一矩阵：** `tasks/results/MAB/MAB_第二步—第三步—第四步完整承接关系矩阵_20261216_V0.1.csv`（Blob `9a85c2aa042ee1259de5e33226a0e40f3b1d0ebf`；I-1 42行B3分类/证据已回写）；308行/63列/308唯一能力ID；含第二步分类及来源、I137/II171路径、第三步86/85/79/229逐项状态及11领域关系、第四步107项继承/6项Reviewer待签/195项未分类、40项Mapping双向状态及第四步I/II/III限制。
- **第四步承接施工范围与顺序：** `tasks/results/MAB/MAB_第四步承接施工范围与执行顺序_20261216_V0.1.md`（Blob `7dfb4e9c341dfc9d43af2c70b009fc724aa39653`）。第四步进入活动施工阶段；195项未分类分I=97、II=98；I分42/39/16三批，II分35/63两批；107项既有成果不重复施工，6项分类交叉复核已完成但正式Reviewer签署待办。
- **第三步完整继承：** 86项40 PASS/41 NOT_VERIFIED/5 HOLD；85项85 NOT_VERIFIED；79项B9/C10/D13/E47=9/10/13/47；229项G_HOLD全部保留；11领域记录、13项本地补证、479行处置矩阵及全部Production证据边界均保留。D13不重复施工，NOT_VERIFIED/HOLD不自动解除。
- **第四步未决限制：** 86/85/79/229四维度至少一项未决的能力ID去重299个；这是限制覆盖数，不是可加总工程任务。40项Mapping双向核验15项已建立、25项未建立，60个能力ID有可验证关系、248个无可验证关系；不为凑数补关系。
- **下一动作：** 第四步I-1批次（GL/HOM/EXP/WAT，共42项）能力级B3 V1.39反向审查；先读矩阵对应ID及第二步/第三步证据，再定位B3和专业合同条款。生产证据缺口仅作为限制，不等待同源搜索。
- **阶段边界：** 第三步仍NOT_READY且停止后续施工；第四步进入活动施工；第五步仍MAB_STEP5_PAUSED_BY_OWNER。正式Reviewer签署和Owner验收不得由执行方代签。


## 1.33｜2026-12-16｜MAB第四步I-1批次42项B3设计依据审查收口

- **唯一施工计划：** PLAN V3.37 §18.10.47；施工范围/顺序/准入/准出仍以PLAN为准。
- **逐项审查矩阵：** `tasks/results/MAB/MAB_第四步I-1批次42项能力级B3设计依据逐项审查矩阵_20261216_V1.0.csv`（Blob `8e6278d8943f07accb727012db64ecaca0d01662`）；42行、42唯一能力ID，保留第二步FE/BE/DATA/E2E原始证据定位、第三步状态、B3/专业合同条款、七类结论与处置。
- **正式审查报告：** `tasks/results/MAB/MAB_第四步I-1批次B3设计依据反向审查报告_20261216_V1.0.md`（Blob `3b60fe37916ab406241c28606212f5a06021c7ac`）；分类5/0/0/8/29/0/0，8项设计补充、29项工程整改、5项设计完整但E2E无法验证。
- **内部复核报告：** `tasks/results/MAB/MAB_第四步I-1批次内部独立复核报告及差异处理记录_20261216_V1.0.md`（Blob `805d0176c08d291b8ec744ade594ac8a1b2629e6`）；执行方第二轮复核完成，正式独立Reviewer签署仍PENDING。
- **统一承接矩阵：** `tasks/results/MAB/MAB_第二步—第三步—第四步完整承接关系矩阵_20261216_V0.1.csv`（Blob `9a85c2aa042ee1259de5e33226a0e40f3b1d0ebf`）；42行已写入B3分类、条款定位、工程差异和结果引用，未分类剩余153项（I=55、II=98）。
- **第三步继承：** 37项G229保持HOLD；WAT-002/007/008/009/012五项保持B9范围级关系HOLD；第三步NOT_READY不变。无任何Production PASS、HOLD解除或86/85状态转移。
- **下一批：** I-2（PER/STD/ADM，39项），按§18.10.46既定顺序继续，无需重复Owner授权。第五步继续MAB_STEP5_PAUSED_BY_OWNER。


## 1.34｜2026-12-16｜MAB第四步I-2批次39项B3设计依据审查收口

- **唯一施工计划：** PLAN V3.38 §18.10.48；批次范围/顺序/准入/准出以PLAN为准。
- **逐项审查矩阵：** `tasks/results/MAB/MAB_第四步I-2批次39项能力级B3设计依据逐项审查矩阵_20261216_V1.0.csv`（Blob `bdd530df8c8b7b4b175137dae7d7359f1bee4f26`）；39行、39唯一能力ID，保留能力定义、第二步FE/BE/DATA/E2E原始证据定位、第三步状态、B3/专业合同条款、七类结论与处置。
- **正式审查报告：** `tasks/results/MAB/MAB_第四步I-2批次B3设计依据反向审查报告_20261216_V1.0.md`（Blob `3769f79da17f77ea6c0bb5b768a4ed455e258eb3`）；分类2/0/0/2/35/0/0，PER-022与ADM-020两项设计补充、35项工程整改、STD-003/004设计完整但E2E无法验证。
- **内部复核报告：** `tasks/results/MAB/MAB_第四步I-2批次内部独立复核报告及差异处理记录_20261216_V1.0.md`（Blob `f5edbbabe6f143dd482b054deac54e91d783ead5`）；执行方第二轮复核完成，正式独立Reviewer签署仍PENDING。
- **统一承接矩阵：** `tasks/results/MAB/MAB_第二步—第三步—第四步完整承接关系矩阵_20261216_V0.1.csv`（Blob `35ebaf2efa59b80f86b47c49e95dc9236a9933e9`）；I-1/I-2累计81行已写入B3分类/证据，第四步未分类剩余114项（I=16、II=98）。
- **第三步继承：** I-2 39项全部G229_HOLD；不解除、不重判。第三步NOT_READY不变。
- **下一批：** I-3（MOH/AST/XWK，16项），按既有授权继续，无需重复Owner授权。第五步继续MAB_STEP5_PAUSED_BY_OWNER。


## 1.35｜2026-12-16｜MAB第四步I-3批次16项B3设计依据审查收口

- **唯一施工计划：** PLAN V3.39 §18.10.49；批次范围/顺序/准入/准出以PLAN为准。
- **逐项审查矩阵：** `tasks/results/MAB/MAB_第四步I-3批次16项能力级B3设计依据逐项审查矩阵_20261216_V1.0.csv`（Blob `b4d6bc5a50e94f3507e6c9508e3e4650b196be44`）；16行、16唯一能力ID，保留能力定义、第二步FE/BE/DATA/E2E原始证据定位、第三步状态、B3/专业合同条款、七类结论与处置。
- **正式审查报告：** `tasks/results/MAB/MAB_第四步I-3批次B3设计依据反向审查报告_20261216_V1.0.md`（Blob `9e2edce406b72cf28abbf6aa67fae51e17f521a8`）；分类3/0/0/4/9/0/0，4项设计补充、9项工程整改、3项设计完整但E2E无法验证。
- **内部复核报告：** `tasks/results/MAB/MAB_第四步I-3批次内部独立复核报告及差异处理记录_20261216_V1.0.md`（Blob `36660a4ce268b30f445c6b37339ecf40cd4998d8`）；执行方第二轮复核完成，正式独立Reviewer签署仍PENDING。
- **统一承接矩阵：** `tasks/results/MAB/MAB_第二步—第三步—第四步完整承接关系矩阵_20261216_V0.1.csv`（Blob `40fa0a946c25a80f206c9a2058dd476e929cfbe5`）；I-1/I-2/I-3累计97行已写入B3分类/证据，第四步未分类剩余98项（全部II类）。
- **第三步继承：** I-3 16项全部G229_HOLD；不解除、不重判。第三步NOT_READY不变。
- **下一批：** II-1（第三步86项验证交叉子集，35项），按既有授权继续，无需重复Owner授权。第五步继续MAB_STEP5_PAUSED_BY_OWNER。


## 1.36｜2026-12-16｜MAB第四步II-1批次35项B3设计依据审查收口及专业合同版本定位

- **唯一施工计划：** PLAN V3.40 §18.10.50；II-1 35项已完成逐项B3审查、内部第二轮复核及统一矩阵回写；下一批II-2共63项。
- **逐项审查矩阵：** `tasks/results/MAB/MAB_第四步II-1批次35项能力级B3设计依据逐项审查矩阵_20261216_V1.0.csv`（Blob `ac7a7a588f87de50ee4d0dd74717068da0b1c2bc`）；35行/35唯一能力ID，包含第二步源码证据、第三步86/G229双维度原始处置记录、B3/专业合同定位及七类结论。
- **正式审查报告：** `tasks/results/MAB/MAB_第四步II-1批次B3设计依据反向审查报告_20261216_V1.0.md`（Blob `dbad52e638f8742a23f93732e6e976cd5fc08102`）；分类1/0/0/4/30/0/0；MOH-002/015/017共用GlobalMoHen Conversation/Signal设计补充，PER-023补充个人数据删除/关系清理合同。
- **内部复核报告：** `tasks/results/MAB/MAB_第四步II-1批次内部独立复核报告及差异处理记录_20261216_V1.0.md`（Blob `e813fc878b7cde9a5dbc0e7b5466f7dbec882412`）；执行方第二轮复核完成，正式独立Reviewer签署仍PENDING。
- **统一承接矩阵：** `tasks/results/MAB/MAB_第二步—第三步—第四步完整承接关系矩阵_20261216_V0.1.csv`（Blob `dd4b81d1caa63f3e699ddec5d129ea571119510a`）；308行/63列；累计132项已分类，剩余63项全部II-2。
- **第三步状态继承：** 86交叉子集14 PASS、20 NOT_VERIFIED、1 HOLD；35项全部G229_HOLD；不重测、不解除。
- **G0-G5专业合同版本定位：** `specs/data-production/gates/G0-G5_MACHINE_GATE_CONTRACT_V3.0.md`文件名为V3.0、正文声明V3.1；当前仓库未发现V3.1替代文件，B3引用该唯一文件，按正文V3.1使用。此为文件命名/版本元数据差异，不构成相互冲突的设计规则；不在本批改名或修改原文。
- **未采用文件：** `specs/data-production/Human_Review_Deliverable_Contract.md`状态为DESIGN_TARGET_NOT_APPLIED，不得用于填补当前G0-G5 Reviewer设计依据。
- **个人数据删除合同缺口：** B3 §11.7.11.5提及全量个人数据删除由独立合同规定；本轮按当前仓库/权威索引未定位到该合同，PER-023因此列为设计部分覆盖。一般Persistence删除/匿名化策略及对象级DELETE不替代统一个人数据删除流程。
- **下一批：** II-2（第三步85项历史触发交叉子集，63项），按既有授权继续。第五步继续MAB_STEP5_PAUSED_BY_OWNER。


## 1.37｜2026-12-16｜MAB第四步II-2批次63项B3设计依据审查收口

- **唯一施工计划：** `tasks/implementation/MAB/PLAN.md` V3.41 §18.10.51。
- **逐项审查矩阵：** `tasks/results/MAB/MAB_第四步II-2批次63项能力级B3设计依据逐项审查矩阵_20261216_V1.0.csv`；63行/63唯一能力ID，包含能力定义、第二步FE/BE/DATA/E2E原始证据、第三步85触发状态、G229/B关系HOLD、B3/专业合同定位及七类分类。
- **正式审查报告：** `tasks/results/MAB/MAB_第四步II-2批次B3设计依据反向审查报告_20261216_V1.0.md`；七类分类5/0/0/7/51/0/0。
- **内部复核报告：** `tasks/results/MAB/MAB_第四步II-2批次内部独立复核报告及差异处理记录_20261216_V1.0.md`；执行方第二轮复核完成，正式Reviewer签署仍PENDING。
- **设计补充清单：** `tasks/results/MAB/MAB_第四步II-2批次设计依据部分覆盖及补充清单_20261216_V1.0.md`；HOM-007、HOM-008、STD-C09、STD-D08、WAT-020、MOH-016、MOH-020，共7项。
- **工程整改清单：** `tasks/results/MAB/MAB_第四步II-2批次工程实现整改清单_20261216_V1.0.md`；51项，逐项保留FE/BE/DATA原始差异。
- **第三步HOLD保留：** `tasks/results/MAB/MAB_第四步II-2批次第三步HOLD保留清单_20261216_V1.0.md`；63项85触发NOT_VERIFIED；60项G229_HOLD_RETAINED；STD-D08/XWK-008/XWK-009三项B类关系范围级HOLD；解除0。
- **证据不足清单：** `tasks/results/MAB/MAB_第四步II-2批次证据不足待核实清单_20261216_V1.0.md`；0项。分类统计：`tasks/results/MAB/MAB_第四步II-2批次七类分类统计与ID清单_20261216_V1.0.md`。
- **统一承接矩阵：** `tasks/results/MAB/MAB_第二步—第三步—第四步完整承接关系矩阵_20261216_V0.2.csv`；308行，II-2 63行完成B3分类/证据/状态增量回写，第三步原字段不变；V0.1保留为历史版本。
- **第二步工程证据：** V5.04基线Blob `af0ac32e5f0c4933ac72cd8998d7d656a8775c10`；FE 8/53/2、BE 16/46/1、DATA 15/47/1、E2E 63无法验证。
- **第四步整体：** I-1/I-2/I-3/II-1/II-2累计新增分类195项，七类累计16/0/0/25/154/0/0；连同107项既有分类及6项交叉确认项，308项未分类0项。
- **签署状态：** 执行方内部复核COMPLETE；正式独立Reviewer PENDING；第四步Owner验收PENDING。
- **阶段边界：** 第五步继续 `MAB_STEP5_PAUSED_BY_OWNER`；本批不修改业务代码、生产数据、权限或部署，不解除任何HOLD。


## 1.38｜2026-12-16｜MAB第四步308项整体复核、第三步影响评估与Owner验收准备

- **唯一施工计划：** `tasks/implementation/MAB/PLAN.md` V3.42 §18.10.52，Blob `d612e63e03a730c58f79238d05cb07eaf4466b44`。
- **唯一统一分类总账：** `tasks/results/MAB/MAB_第二步—第三步—第四步完整承接关系矩阵_20261216_V0.3.csv`，308行/66列，Blob `370b7492cb5dc48083842ee63c171d9ddffce3b2`。V0.2保留历史版本，Blob `2298d5eb05beb37275b5a2e63ee35d4f9b410442`。
- **整体复核基线报告：** `tasks/results/MAB/MAB_第四步308项能力级B3设计依据整体复核基线及一致性报告_20261216_V0.1.md`，Blob `337148f6ba6a35f52848f63883367a44f8b88a7c`。
- **整体独立复核报告：** `tasks/results/MAB/MAB_第四步308项能力级B3设计依据整体独立复核报告_20261216_V0.1.md`，Blob `e2d6bc57cb992d10d9f48b3480e82e93daad5467`；数据与分类一致性PASS_WITH_LIMITATIONS，正式组织指定Reviewer仍PENDING。
- **第三步影响评估报告：** `tasks/results/MAB/MAB_第三步遗留问题对第四步验收及第五步启动影响评估报告_20261216_V0.1.md`，Blob `e5e22188407ad5dc4deef7c27432378b5e6ad437`。
- **Owner正式验收报告：** `tasks/results/MAB/MAB_第四步Owner正式验收报告_20261216_V0.1.md`，Blob `c49d23544f039c8e4063d9f6dd09a29a83851823`；材料已形成，Owner签署待办。
- **差异及定点纠正记录：** `tasks/results/MAB/MAB_第四步整体复核差异及定点纠正记录_20261216_V0.1.md`，Blob `e7a09b4c4a051f04b67ba678456d5251fc505f7e`；包括V0.3总账字段、KNO-008旧分类、II-2字段映射/CSV序列化纠正及治理指针同步。
- **正式Reviewer/Owner待办：** `tasks/results/MAB/MAB_第四步正式Reviewer签署及Owner验收待办清单_20261216_V0.1.md`，Blob `f677644f429a510476d901d644bd36620941c676`。
- **II-2最终逐项矩阵：** `tasks/results/MAB/MAB_第四步II-2批次63项能力级B3设计依据逐项审查矩阵_20261216_V1.0.csv`，Blob `f9822bbd4ebcf3f0114fe118a06c1cb22baa7e9a`；正式报告Blob `4d4a3240c8b4baceddeaa6340580d0ec54931446`；内部复核Blob `ba548a67f68db00b29e75b37209ea52ff7cbb9ed`。
- **最终分类：** 308项36/3/0/45/170/14/40；107项继承（含KNO-008纠正）20/3/0/18/12/14/40；六项冲突交叉复核0/0/0/2/4/0/0；五批195项16/0/0/25/154/0/0。
- **第三步边界：** 86项40 PASS/41 NOT_VERIFIED/5 HOLD；85项全部NOT_VERIFIED；79项B/C/D/E=9/10/13/47；229项G_HOLD全部保留；11/11领域审查为AUDIT_COMPLETE_WITH_HOLDS；13项本地只读补证新增有效证据0；第三步NOT_READY不变。
- **Mapping：** 40项中15已建立、25未建立；119条关系边、114组唯一关系对；60项能力至少一条已建立关系，248项无可验证Mapping。
- **签署状态：** 五批执行方内部第二轮复核COMPLETE；正式独立Reviewer PENDING；第四步Owner验收PENDING；第五步继续MAB_STEP5_PAUSED_BY_OWNER。
- **下一项唯一任务：** Owner/组织指定与执行方角色分离的正式独立Reviewer完成308项正式签署；随后Owner完成第四步验收。未完成前不启动第五步。


## 1.39｜2026-12-16｜Owner八项产品决策及岗位—权责—账户治理机制裁决

- **正式Owner决策：** `tasks/results/MAB/MAB_Owner专项产品决策与岗位权责账户治理机制裁决_20261216_V0.1.md`；决策编号MAB-OWNER-PD-20261216-01。
- **决策范围：** Owner正式接受八项产品建议：ADM-020 ProductLevel分级审批责任；PER-022个人数据分层导出；MOH-005账户默认/工作面会话覆盖/提示类型控制；MOH-007情境摘要推断/确认/纠正分层；XWK-003 HOME确认后创建Studio Project/Brief及精确引用携带；XWK-007 Studio→Personal默认引用、明确复制、私有收藏独立；MOH-002/015/017统一Agent身份、独立会话、授权式上下文共享；PER-023个人数据删除、关系清理、备份期限及审计例外。
- **新增治理裁决：** 岗位（Position）、权责（Authority）、账户（Account）三层分离；岗位数量和权责由组织管理需要配置；一个账户可兼任多个岗位；同一账户在可合并的普通层级审批链中自动跳过重复低级审批节点，在最高适用岗位权责节点审批，并保留完整审计轨迹。
- **当前账户定义：** 当前项目只有Owner本人及其一个实际账户，该账户定义为Owner账户，可兼任Owner明确授予的其他岗位；不得虚构其他自然人或账户来制造组织规模。
- **独立Reviewer边界：** 账户兼任与审批去重不取消独立Reviewer、独立专业Gate或法定/合规独立控制。Owner本人或其控制的第二账户不能构成独立Reviewer；MoHen Agent和执行方内部复核亦不能代替。当前正式Reviewer仍PENDING/HOLD，除非Owner另行正式修改治理门槛，不得把自审记录成独立签署。
- **当前适用任务：** MAB第四步设计补充、Admin/权限治理、Personal Space、全局MoHen、HOME→Studio与Studio→Personal跨工作面设计；后续相关合同修订须引用本决策并定向读取完整文件。
- **实施边界：** 本决策不代表设计合同、工程实现或生产运行已完成；不改变308项分类、第三步状态、第四步正式Reviewer/Owner签署状态，不授权代码、数据库、权限、部署或第五步。


## 1.40｜2026-12-16｜Owner裁决MAB第四步项目级Reviewer门槛调整（G0—G5专业Gate制度不变）

- **正式Owner裁决来源：** Owner专项产品决策文件新增第8节；该节是对原第4.2—4.3节MAB第四步项目级Reviewer安排的后续修订。
- **唯一施工计划：** tasks/implementation/MAB/PLAN.md V3.44 §18.10.54。
- **第四步项目级Reviewer：** 外部独立Reviewer签署不再是第四步验收前置条件；不建立临时外部Reviewer任职、授权、账户、只读权限、利益冲突登记、外部逐项复审、签署或撤权机制。历史报告中的PENDING保留为历史事实，不作为当前阻断项。
- **当前责任分工：** ChatGPT承担技术研究、证据核验、交叉复核、技术自检及限制披露；Owner承担产品方向决策和第四步正式验收。ChatGPT不得冒充独立签署或代替Owner验收。
- **G0—G5专业Gate：** 现行专业Gate Reviewer独立职责、资格、签发及Producer/Agent/Owner边界完全不变，仍按G0-G5_MACHINE_GATE_CONTRACT正文V3.1执行。第四步项目级门槛调整不得用于取消或替代任何专业Gate资格审查。
- **当前状态：** ChatGPT技术自检/交叉验证待本轮收口；Owner第四步正式验收PENDING；第三步NOT_READY及全部HOLD/NOT_VERIFIED保持；第五步继续MAB_STEP5_PAUSED_BY_OWNER。
- **适用输入：** 后续第四步整体验收、第四步遗留限制披露及第五步准入准备均须读取本节和Owner专项裁决第8节；不得沿用旧Reviewer待办清单中的外部签署流程。


## 1.41｜2026-12-16｜MAB第四步最终技术自检与Owner正式验收准备

- **唯一施工计划：** `tasks/implementation/MAB/PLAN.md` V3.45 §18.10.55，Blob `ddfd516d368e38cf4444587a22ee0bef5e3fb31d`。
- **唯一统一分类总账：** V0.3，308行/66列，308唯一ID，七类36/3/0/45/170/14/40，分类/依据/来源定位308/308非空；Blob `370b7492cb5dc48083842ee63c171d9ddffce3b2`。
- **ChatGPT技术自检报告：** 原整体独立复核报告路径沿用，内容版本V0.2；性质明确为ChatGPT技术自检/交叉复核，不是外部Reviewer签署；Blob `b3316a7ef6342ccc553a1acec6923a9ee8542dba`。
- **Owner正式验收报告：** 内容版本V0.3；Owner已于2026-12-16正式验收第四步，接受五项成果及全部已披露限制；Blob `3bb83f1310ebf97b9b11bf44126b5d7235be5f13`。PLAN §18.10.59记录第五步条件性启动授权及剩余准入前置条件。
- **第三步影响评估报告：** 内容版本V0.2；已修正项目级外部Reviewer旧前置条件，第三步状态与所有HOLD保持不变；Blob `3d9fd84e97fcee80c6436bb69a593b9ee7a383d3`。
- **差异及定点纠正记录：** `tasks/results/MAB/MAB_第四步整体复核差异及定点纠正记录_20261216_V0.1.md`，内容V0.2，Blob `389b29b77bf4899f1fb2495c12efd8eb58a4021c`；新增D-10/D-11，记录Owner产品决策与项目级Reviewer门槛文档同步纠正。
- **Owner专项产品决策：** `MAB-OWNER-PD-20261216-01`八项产品政策及岗位—权责—账户机制均已接受；其详细B3/专业合同转译未完成，不等于工程实现。
- **当前结论：** `READY_WITH_OWNER_DECISIONS`。Owner只需决定是否接受48项设计补充输入、170项工程差异、54项证据限制、第三步NOT_READY及全部HOLD/NOT_VERIFIED，并作出第四步正式验收。
- **项目级Reviewer：** 外部签署前置条件已取消，不适用；G0—G5专业Gate Reviewer制度完全不变。
- **第五步：** `MAB_STEP5_PAUSED_BY_OWNER`，未启动。


## 1.42｜2026-12-16｜MAB第五步启动准备：308项分类处理原则、执行标准与策略总表

- **唯一施工计划：** `tasks/implementation/MAB/PLAN.md` V3.46 §18.10.56，Blob `d646d75a3a2833e9ef77c534d5660cda31ddb712`。PLAN仍是唯一施工计划。
- **分类处理与验收标准：** `tasks/implementation/MAB/MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD.md` V0.1；职责是七类处理原则、三条主线、执行/验收标准及启动边界，不是第二施工计划。
- **唯一308项分类母集/证据输入：** `tasks/results/MAB/MAB_第二步—第三步—第四步完整承接关系矩阵_20261216_V0.3.csv`，308行/66列/308唯一ID；七类36/3/0/45/170/14/40；Blob `370b7492cb5dc48083842ee63c171d9ddffce3b2`。不另建能力母集。
- **唯一308项策略登记：** `tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，308行/308唯一ID/32列；Blob `61a6c26fe451b8e91fcc198d819600d585523124`。包含最终分类/依据/来源、B3/专业合同、FE/BE/DATA/E2E、生产状态、继承成果、未解决问题、策略、任务、依赖、主线、验收、证据缺口类型、成熟度和代码定位状态。该表是执行策略登记，不是母集或分类证据替代品。
- **分类成熟度：** 第1类36项继承策略；第2类3项设计缺项；第4类45项中28项缺项已明确、7项DLG阶段级缺口待拆分、10项需定点回读B3/专业合同；第5类170项均有FE/BE/DATA差异证据，其中49项路径级定位、81项模块级定位、40项无直接代码路径证据；第6类14项保持生产HOLD；第7类40项保持待核实。
- **三条主线：** A设计依据补充覆盖48项；B工程差异与定点整改要求覆盖170项；C证据受限解决路径覆盖54项。三线准备可并行，但必须通过唯一策略总表管理依赖和交接。
- **第7类证据分型：** 40项均存在能力级B3条款判定未完成及Mapping关系未建立；第三步限制分布为20项设计依据需逐项核查、9项历史触发状态未核实、7项生产证据未完成、4项保留未来触发时间边界。
- **原20项KNO范围纠正：** KNO-001—005、008—009、011—019共16项第1类继承；KNO-006/007/025共3项第2类设计缺项；KNO-021第4类部分覆盖；KNO-020不属于旧20项，为第5类工程缺陷。旧20项依赖顺序只保留历史，不作为第五步全平台顺序。
- **Owner产品决策：** MAB-OWNER-PD-20261216-01八项政策和岗位—权责—账户机制已接受；按该裁决转译，不重复提交已裁决事项。
- **Gate/Reviewer边界：** G0—G5专业Gate和独立Reviewer制度保持正文V3.1；Owner取消的第四步项目级外部Reviewer签署门槛不恢复；ChatGPT技术自检不得冒充专业Gate或独立签署。
- **准备阻断项：** 第4类17项设计依据来源核查；第5类121项代码路径定位；策略表逐项一致性/交叉关系复核；Owner对准备成果审阅；第四步Owner正式验收等既有前置条件按PLAN处理，不得静默豁免。
- **Owner准备摘要：** `tasks/results/MAB/MAB_第五步启动准备与308项分类策略核定报告_20261216_V0.1.md` V0.1；结论PREPARATION_COMPLETE_WITH_BLOCKERS，明确第4类17项B3来源核查、第5类121项代码路径定位及Owner另行启动授权。
- **当前状态：** `MAB_STEP5_PAUSED_BY_OWNER`。准备标准和策略总表已形成首版，但第五步正式施工尚未获准；Owner须另行审阅并书面授权。不得把本次启动准备授权解释为第五步正式施工授权。


## 1.43｜MAB第五步最终目标与能力完成验收标准（2026-12-16）

- **唯一施工计划：** tasks/implementation/MAB/PLAN.md V3.47，新增§18.10.57；第五步以308项全平台能力实际建成为最终交付目标。
- **稳定执行标准：** tasks/implementation/MAB/MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD.md V0.2 §10；明确单项能力完成条件、七类完整施工路径、A/B/C主线衔接、实际工程施工、跨能力集成、真实业务验收、逐项终态登记及308项整体准出。
- **继承不变：** 统一矩阵V0.3仍为308项母集；七类36/3/0/45/170/14/40、三条主线A48/B170/C54和策略总表V0.2保持不变；本次不重审原始分类、不修改策略表。
- **当前授权：** 仅授权第五步目标/标准修订和技术自检；第五步仍为MAB_STEP5_PAUSED_BY_OWNER。17项B3来源核查、121项代码路径定位及其他启动前置条件未因此完成或豁免。


## 1.44｜2026-12-16｜MAB第五步前四步成果继承与防重复施工规则

- **唯一施工计划：** `tasks/implementation/MAB/PLAN.md` V3.48 §18.10.58；新增第五步统一继承规则，明确前四步成果作为正式施工输入，禁止重复审查/分类/同源取证，并规定A/B/C三条主线共同遵守的继承、定点复核和准备任务边界。
- **继承基线：** 第一阶段既有治理/产品/专业合同基线；第二步308项工程差异及FE/BE/DATA/E2E证据；第三步生产领域审查结论、PASS/NOT_VERIFIED/HOLD、历史触发与G类限制；第四步308项七类分类36/3/0/45/170/14/40、B3 V1.39定位、设计覆盖边界及Owner正式产品决策。
- **执行约束：** A只补真实设计缺项；B继承既有工程差异直接实施定点整改；C继承既有证据状态，只在出现新证据/新来源/新授权/明确解锁条件时处理。前序成果已达到施工成熟度的条目直接继承，不重复工作。
- **定点复核：** 仅限新原始证据、可证明的前序数据/引用/映射错误、Owner/专业责任方正式指令，或施工/验收暴露的真实未覆盖问题；按能力ID记录触发原因、证据和影响，不扩大为同领域或308项重审。
- **唯一登记：** 统一承接矩阵V0.3继续作为308项母集/前序承接总账；策略总表V0.2继续作为唯一逐项策略登记；B3及其正式修订继续作为唯一设计依据位置。
- **授权边界：** 本节不构成第五步启动授权；第五步仍为`MAB_STEP5_PAUSED_BY_OWNER`，须Owner另行书面授权。


## 1.45｜2026-12-16｜MAB第五步第一阶段第一批6项B3来源核查与施工准入核验

- **唯一施工计划：** `tasks/implementation/MAB/PLAN.md` V3.50 §18.10.60；完成第一批6项DLG-001/002/003/007/004/005来源核查并记录A/B/C准入判断。
- **批次成果：** `tasks/results/MAB/MAB_第五步第一阶段第一批6项B3来源核查与施工准入核验报告_20261216_V0.1.md`；6/17项完成，六项均保持第4类设计依据部分覆盖；不改变前序分类、第三步HOLD/NOT_VERIFIED或G0—G5专业Gate边界。
- **策略回写：** 唯一策略总表V0.2六行增量更新，Blob `313a5a611f92495c66973607fd5ba1c4d176313a`；分类统计、能力ID母集和策略成熟度枚举未改变。
- **准入状态：** A线本批来源核查环节完成，剩余11项及策略总表全量准入复核未完成；B线121项路径级代码定位仍未完成；C线HOLD/NOT_VERIFIED原样保留。A/B/C实际施工尚未整体准入。
- **下一批：** 按PLAN既定6/6/5顺序执行第二批6项；不重审本批、不重审45项或308项。
- **安全边界：** 未修改B3正文、应用代码、数据库、权限、Storage、生产数据、Runtime或部署；未解除证据限制。
