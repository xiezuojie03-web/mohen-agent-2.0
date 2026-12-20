# 墨痕 MoHen｜权威输入与MAB当前任务索引

> 本文件只负责导航。**唯一全景施工计划为 `tasks/implementation/MAB/PLAN.md` V6.20。** 本索引、CURRENT、分类标准、策略表及专项报告均不得改变PLAN定义的工作范围、阶段顺序、准入/准出或责任边界。

## 1. 权威分工

| 文件/来源 | 唯一职责 |
|---|---|
| `tasks/implementation/MAB/PLAN.md` | 唯一全景计划；定义M0—M8、PDW、STC及MAB第五步范围、阶段、依赖和阶段门 |
| 根目录 `AGENTS.md` | 仓库级执行规则和权威关系 |
| 根目录 `CURRENT.md` | 当前状态镜像，不定义计划或授权 |
| 本文件 | 当前任务导航，不定义阶段、不保留历史任务指令 |
| `TASK_EXECUTION_PROTOCOL.md` V0.7 | 读取深度、执行安全、冲突处理、G1—G7局部依赖推进及状态同步要求 |
| `MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD.md` | MAB第五步分类、证据及成果质量标准；从属于PLAN |
| 308项策略总表 | 唯一逐项分类与处理状态登记 |
| B3工程图册及专业合同 | 设计与专业技术依据 |
| 专项报告/批次记录 | 原始证据、核验过程、历史结论及变更轨迹 |

## 2. 当前有效基线

- 唯一施工计划：`tasks/implementation/MAB/PLAN.md` V6.20。
- 当前状态镜像：根目录 `CURRENT.md`。
- MAB第五步分类与成果标准：`tasks/implementation/MAB/MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD.md` V1.2（第二阶段工作包准出、跨组协同、G1—G7并行推进及工作包逐批闭环强制规则）。
- 唯一308项能力母集/前序承接总账：`tasks/results/MAB/MAB_第二步—第三步—第四步完整承接关系矩阵_20261216_V0.3.csv`。
- 唯一308项策略表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`。
- 唯一B3设计依据：`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`（当前正文V1.46）。
- 唯一身份/权限/审批语义依据：`specs/SECURITY_ACCESS_CONTRACT.md` §12、§14，审批链去重唯一规则为§14.3.1；API派生表达为`specs/API_TOOL_CONTRACT.md` §10.5.1；Admin派生表达为`tasks/implementation/PDW/唯一设计初稿交付包/技术规范/Admin/Admin治理对象权限与审核发布技术规范_V1.1.md`（当前正文V1.5）。
- H1/H2/H3与I组件专业方法细则：`specs/experience-ui/H1_H2_H3_AND_COMPONENTS_CONTRACT.md`；上位为MHKA-02 §3/§8/§10及MHKA-04 §6。该合同是现行设计/专业方法依据，不代表工程实现或运行验收通过。
- 2026-12-20审批链去重定点核查证据：`tasks/results/MAB/MAB_Owner审批链去重规则定点核查与工程表达差异审查报告_20261220_V1.0.md`；该报告是核查证据，不替代上述规范性合同。
- 第一阶段衔接矩阵：`tasks/results/MAB/MAB_第五步第一阶段独立验收_308项能力第二阶段施工衔接矩阵_20261219_V0.8.csv`（仅作第一阶段逐项核验与准入历史证据。其“责任施工主线”“步骤1.4准入状态/准入范围”“第二阶段处理建议”等列中的A/B/C标签、线别和建议仅保留历史追溯意义；不得用于第二阶段任务分组、派工、工作包分配、准入或现行统计。不得据此将A/B/C映射为G1—G7。第二阶段实际工作包须依据PLAN V6.18、七类能力母集/策略总表及G1—G7共享工程对象映射确定；保留V0.8原件，不覆盖、不改写）。
- 第一阶段原始正式收口报告：`tasks/results/MAB/MAB_第五步第一阶段正式收口验收报告_20261219_V1.0.md`（历史原始证据）。
- 第一阶段当前正式收口报告：`tasks/results/MAB/MAB_第五步第一阶段正式收口验收报告_20261219_V1.1.md`（技术独立验收PASS_WITH_LIMITATIONS；Owner已接受遗留限制，第一阶段正式收口。第6节现行任务组织规则已按PLAN V6.18更正为G1—G7及组内定点工作包；其余A/B/C历史统计、处理轨迹和验收证据保留，不构成第二阶段任务分类或组织方式）。
- 第二阶段启动与首批定点依据报告：`tasks/results/MAB/MAB_第五步第二阶段启动及首批工程定点依据编制报告_20261219_V0.1.md`（正文V0.4；保留首批原始核验记录）。
- G1/G2按成果标准V1.2逐工作包准出核验及共享对象唯一登记：`tasks/results/MAB/MAB_第五步第二阶段G1_G2工作包准出核验矩阵与共享对象登记_20261220_V1.0.md`（当前正文V2.2；G1 32项全部映射，WP-G1-02已完成专业定义权威性纠偏并为READY_WITH_LIMITATIONS，WP-G1-08仍为HOLD；G2唯一WP-G1G2-02为READY_WITH_LIMITATIONS，ADM-004当前无Owner待决HOLD，OwnerReleaseConfirmation仅保留未来政策明确触发时的条件性机制；G1/G2合计10/11工作包闭环。该报告为当前准出矩阵，不替代原工作包报告）。
- WP-G1-07本阶段必做事项复核与第七批闭环：tasks/results/MAB/MAB_第五步第二阶段WP-G1-07本阶段必做事项复核与第七批闭环报告_20261220_V0.1.md（确认13类Asset真源/Revision/CAS/引用/UseEvent和L1阅读笔记物化已存在；Studio浏览/观察编辑/补证Task快照透传/研究成果主动归档差异已有定点整改依据，READY_WITH_LIMITATIONS）。
- WP-G1-06本阶段必做事项复核与第六批闭环：tasks/results/MAB/MAB_第五步第二阶段WP-G1-06本阶段必做事项复核与第六批闭环报告_20261220_V0.1.md（确认G5 L5与Owner/Project G0—G4检索资格边界充分；独立只读入口及结构化缺口投影差异有精确整改依据，READY_WITH_LIMITATIONS）。
- WP-G1-05本阶段必做事项复核与第五批闭环：`tasks/results/MAB/MAB_第五步第二阶段WP-G1-05本阶段必做事项复核与第五批闭环报告_20261220_V0.1.md`（确认受限来源选择/获取/登记链、九动作权利真源和Studio手动上传/权利矩阵缺口已有定点整改依据，READY_WITH_LIMITATIONS）。
- WP-G1-04本阶段必做事项复核与第四批闭环：`tasks/results/MAB/MAB_第五步第二阶段WP-G1-04本阶段必做事项复核与第四批闭环报告_20261220_V0.1.md`（确认用户PAUSE/STOP、Task HOLD区分、ResearchEvent时间线接线及DLG-008责任导航差异均有定点整改依据，READY_WITH_LIMITATIONS）。
- WP-G1-03本阶段必做事项复核与第三批闭环：`tasks/results/MAB/MAB_第五步第二阶段WP-G1-03本阶段必做事项复核与第三批闭环报告_20261220_V0.1.md`（确认Brief结构化、用户约束快照、U0回执及研究启动时序差异均已有定点整改依据，READY_WITH_LIMITATIONS）。
- WP-G1-01本阶段必做事项复核与第一批闭环：`tasks/results/MAB/MAB_第五步第二阶段WP-G1-01本阶段必做事项复核与第一批闭环报告_20261220_V0.1.md`（继承首批报告并核对当前main代码Blob；确认现有排序API/CAS与投稿资格链、UI接线差异和预检投影差异；本阶段设计/整改依据闭环，READY_WITH_LIMITATIONS）。
- G1/G2共享对象首批工作包报告：`tasks/results/MAB/MAB_第五步第二阶段G1_G2共享对象首批定点工作包编制与ADM004真源追溯报告_20261219_V0.1.md`（首批WP基线；ADM-004初步追溯历史结论由下列专项报告定点更新，其他工作包结论不变）。
- G1/G2组级准出审查：`tasks/results/MAB/MAB_第五步第二阶段G1_G2剩余工作包收敛与组级准出审查报告_20261220_V0.1.md`（当前正文V0.3；G1/G2整体仍HOLD及ADM-004 Owner待决HOLD已解除，WP-G1-08为唯一工作包级HOLD）。
- G1/G2定点依据向STC-06既有执行体系交接索引报告：`tasks/results/MAB/MAB_第五步第二阶段G1_G2定点依据向STC-06既有执行体系交接索引报告_20261219_V1.0.md`（仅作G1/G2局部依据目录和准备性衔接材料；其中“当前停止点为本地执行/下一项本地接收并实施”已被PLAN V6.18及成果标准V1.1纠正，不得作为当前有效任务路线或STC-06接收/施工授权）。
- WP-G1G2-02 G2剩余范围核对与ADM-005/ADM-007定点补充：tasks/results/MAB/MAB_第五步第二阶段WP-G1G2-02_G2剩余范围核对与ADM005_ADM007定点补充报告_20261219_V1.0.md（G2仅识别一个共享工作包；ADM-005列表设计、ADM-007版本比较并入；ADM-004/DLG-009/ADM-006/STD-D07继承；ADM-008/031继承）。
- WP-G1G2-02 G2八项能力收敛报告：`tasks/results/MAB/MAB_第五步第二阶段WP-G1G2-02_G2八项共享能力逐项收敛与正式准出报告_20261220_V0.1.md`（当前正文V0.4；ADM-004当前无Owner待决HOLD，条件性机制仅在未来政策明确触发时启用）。
- WP-G1G2-02 DLG-009跨工作面候选/正式成果投影范围补充：tasks/results/MAB/MAB_第五步第二阶段WP-G1G2-02_DLG-009跨工作面候选正式成果投影范围补充_20261219_V1.0.md（DLG-009 FE-1至FE-4并入既有WP；ADM-004 V1.0继承；WATCH仅只读交叉引用）。
- WP-G1-10 视觉叙事与MediaSelection共享对象定点整改依据：tasks/results/MAB/MAB_第五步第二阶段WP-G1-10_视觉叙事与MediaSelection共享对象定点整改依据报告_20261219_V1.0.md（STD-C05；复用media_selection Asset kind；当前选择API继续HOLD；WorkRevision双链依赖保留）。
- WP-G1-09 认识工作面Claim/证据/解释比较共享对象定点整改依据：tasks/results/MAB/MAB_第五步第二阶段WP-G1-09_认识工作面Claim证据解释比较共享对象定点整改依据报告_20261219_V1.0.md（STD-I01/I05/I09；有限设计补充；Claim读取/U2生产闭环HOLD保留）。
- G1 StudioWorkbench 32项能力与既有工作包覆盖映射核对：tasks/results/MAB/MAB_第五步第二阶段G1_StudioWorkbench32项能力与既有工作包覆盖映射核对报告_20261219_V1.0.md（当前正文V1.1；32项逐项覆盖；STD-B02/STD-005原范围级HOLD已依据B3 V1.46重判为动作级READY_WITH_LIMITATIONS；G1唯一工作包级HOLD为WP-G1-08）。
- WP-G1-08 WorkRevision历史差异与Fork恢复共享对象定点整改依据：tasks/results/MAB/MAB_第五步第二阶段WP-G1-08_WorkRevision历史差异与Fork恢复共享对象定点整改依据报告_20261219_V1.0.md（STD-C09/C13；有限补充语义差异/影响范围；B3要求publication正文+studio封套，但ST-07迁移/WATCH仍有studio私有Revision链，双链一致性HOLD）。
- WP-G1-08正文真源/生产历史映射/WATCH读取补充：`tasks/results/MAB/MAB_第五步第二阶段WP-G1-08_WorkRevision正文真源生产历史映射与WATCH读取交叉追溯补充报告_20261220_V0.1.md`（当前正文V0.3；已完成2026-12-20 Supabase生产只读核验，确认5条Studio封套与26条Publication正式Revision无精确身份映射，3条Snapshot引用Studio封套，6条Pointer未关联Snapshot；WP-G1-08继续HOLD）。
- WP-G1-07 研究观察/Asset浏览/补证/研究成果保存共享对象定点整改依据：tasks/results/MAB/MAB_第五步第二阶段WP-G1-07_研究观察Asset浏览补证与研究成果保存共享对象定点整改依据报告_20261219_V1.0.md（STD-R10/R12/R15补证/R16；复用既有13类Asset真源；真实运行限制保留）。
- WP-G1-06 合格知识检索与研究缺口投影共享对象定点整改依据：tasks/results/MAB/MAB_第五步第二阶段WP-G1-06_合格知识检索与研究缺口投影共享对象定点整改依据报告_20261219_V1.0.md（STD-R01/R14；复用现有合格检索与Checkpoint/Event；跨Project L0—L4继续NOT_VERIFIED）。
- WP-G1-05 Source/Original获取与用途权利视图共享对象定点整改依据：tasks/results/MAB/MAB_第五步第二阶段WP-G1-05_Source与Original获取及用途权利视图共享对象定点整改依据报告_20261219_V1.0.md（STD-B03/R13；复用既有来源链；生产启用/权利视图限制保留）。
- WP-G1-04 ResearchTask状态与D链失败恢复共享对象定点整改依据：tasks/results/MAB/MAB_第五步第二阶段WP-G1-04_ResearchTask状态与D链失败恢复共享对象定点整改依据报告_20261219_V1.0.md（STD-008/DLG-008；STD-R15暂停/继续部分交叉引用；真实恢复E2E限制保留）。
- WP-G1-03 结构化委托/U0确认共享对象定点整改依据：tasks/results/MAB/MAB_第五步第二阶段WP-G1-03_结构化委托与U0确认共享对象定点整改依据报告_20261219_V1.0.md（STD-B01/B04/B06；无新增设计补充；真实运行限制保留）。
- WP-G1-02 DirectorPlan/H1-H2共享对象定点整改依据：tasks/results/MAB/MAB_第五步第二阶段WP-G1-02_DirectorPlan与H1H2导演判断共享对象定点整改依据报告_20261219_V1.0.md（继承报告）；其后续专业复核已形成V0.2结论：D1—D7定义由MHKA-02/04及H1/H2/H3专业合同确立，不再作为Owner待决事项；WP-G1-02当前READY_WITH_LIMITATIONS。
- ADM-004专项追溯与处置依据报告：`tasks/results/MAB/MAB_第五步第二阶段ADM-004_OwnerReleaseConfirmation独立治理问题专项追溯与处置依据报告_20261219_V1.0.md`（V1.1现行结论：OwnerReleaseConfirmation仅为未来有效政策明确保留具体Owner决定时的条件性机制；当前无已识别触发政策，不建立默认终签门禁，原O-02至O-05 OWNER_DECISION_HOLD解除；ADM-004为READY_WITH_LIMITATIONS，不另建工作包）。
- D1三项分类/主线冲突定点技术裁决：`tasks/results/MAB/MAB_第五步第一阶段D1三项分类与A_B整改主线冲突定点复核及技术裁决报告_20261219_V1.0.md`（历史纠偏证据；文件名保留原始命名，不构成现行第二阶段任务分类或组织方式）。
- CP-1技术事项独立判断：`tasks/results/MAB/MAB_第五步第一阶段CP-1_Owner历史偏差与分类签认决策包_20261219_V0.1.md`（正文V1.0）。
- 第二阶段准入核对表：`tasks/results/MAB/MAB_第五步第二阶段启动准入核对表_20261219_V1.0.md`（正文V2.2；READY_WITH_LIMITATIONS，Owner已确认，第二阶段已启动）。
- Owner阶段成果确认单：`tasks/results/MAB/MAB_第五步第一阶段Owner最终签认清单_20261219_V1.0.md`（正文V2.1）。
- G1—G7共享工程对象映射：`tasks/results/MAB/MAB_第五步第一阶段CP-5_第二阶段首批STC06施工输入与阶段门核对报告_20261219_V1.0.md`（正文V2.1；定义共享工程对象组范围，是第二阶段任务组织映射依据，不是STC-06施工派工单）。

## 3. MAB职责与Owner边界

1. MAB只补充设计依据、编制工程定点整改/施工依据、独立复核并一次性交付；不实施工程施工、不修改生产工程对象、不派工、不追踪施工结果。
2. 第二阶段：以308项能力母集及既有七类分类为输入，以G1—G7共享工程对象组为主要任务组织单元，以组内定点工作包为实际交付单元；按需形成设计依据补充和/或工程定点整改依据，并同步记录证据限制，全部工作包完成后进行全局汇总和跨组完整性核对。
3. 第三阶段：独立复核、成果完整性核对与一次性交付准备。
4. 第二、第三阶段完成后一次性交付本地执行方；本地执行方按STC-06既有管理体系建立任务并实施。
5. Owner只决定产品方向、功能行为、用户体验、业务规则、产品范围和优先级，并确认阶段成果及已披露限制。
6. 分类、Mapping、代码路径、数据库、Migration、权限、生产身份、部署安全等技术事项由MAB执行方独立判断；只有真正涉及产品选择时才提交Owner。
7. 墨痕生产部署持续进行。安全/部署风险由专业责任方并行核验，优先采用不阻断正常发布的控制。

## 4. 当前任务与启动入口

**当前状态：G1/G2组级仍为HOLD。** 核验基线HEAD 9372b806590190879ec0d1450eeea4c8bd2db95e；40项适用能力、11个工作包，10/11达到本阶段准出，WP-G1-08唯一工作包级HOLD。STD-B02/STD-005原范围级HOLD已重判为动作级限制；ADM-004无当前Owner待决HOLD；G2共享包READY_WITH_LIMITATIONS。

**当前生产证据：** 2026-12-20 17:54（UTC+8）已对Supabase生产执行只读Schema、Migration Ledger及业务记录核验。结果见WP-G1-08 V0.3、WP-G1G2-02 V0.4、组级审查V0.3及准出矩阵V2.2。

**唯一组级阻断：** WP-G1-08。5条Studio历史封套与Publication正式Revision没有精确身份映射；WATCH/Admin仍存在Studio封套正文读取路径；Snapshot/Pointer关联不完整。5条旧封套保持unbound/HOLD，不得弱匹配、回填或删除。STC-03按既有职责实施，STC-06集成验证。

**其他限制：** STD-B02的P1-02/E-04专业Runtime授权未取得，Live动作HOLD；STD-005的13类资产投影、真实用户读取和跨Owner权限仍NOT_VERIFIED；ADM-008真实发布/撤回E2E未通过；ADM-031当前WorkRevision GateAudit为机器签发且过期，Reviewer/Operator有效凭证与Grant链未证明。

**本轮执行边界：** 仅只读生产核验与文档更新；未修改业务代码、Schema/Migration、RLS/GRANT、生产数据、Runtime或部署；未运行真实E2E。CI失败和当前生产部署状态见CURRENT.md。

**下一任务：** STC-03按WP-G1-08 V0.3及G2 V0.4实施既有工程整改；STC-06按既有授权完成真实集成与生产E2E。完成后重新核验WP-G1-08并执行G1/G2组级复核。未完成前不宣告组级闭环，不启动G3—G7实际施工或MAB第五步第三阶段。

## 5. 稳定产品与工程边界

- MAB整体服务STC-06，但MAB不是本地施工队。
- 不重做已完成的308项审计；仅对影响当前收口/交付结论的具体问题定点核验。
- 技术事实必须区分已证实、推断、未验证和HOLD；不以Demo、静态页面、代码存在或部署READY替代真实业务证据。
- 原STC-01—05专业责任保持不变；G1—G7是第二阶段共享工程对象任务组织单元，不是308项能力分类、STC-06施工批次或施工任务号。
- 生产部署是持续观察真实墨痕能力的必要活动；部署风险并行核验，不得笼统停发。

## 6. 历史资料

历史批次、旧版本计划、旧准入口径和旧Owner决策包只作为历史证据，保留在各自专项报告、执行记录和GitHub提交历史中。本索引不再复制旧任务路线或旧阶段定义。读取历史材料必须有当前具体问题作为依据，不得将历史文字当作现行任务指令。


- **2026-12-20身份与审批关系唯一权威：** `specs/SECURITY_ACCESS_CONTRACT.md` §12、§14定义ProductLevel、ProjectMembership/ProjectRole、ManagementRole/GovernanceGrant、ReviewerCredential/GateCredential及其审批/授权/生命周期规则；MHKA-00 §2.1定义治理权归属、Owner保留权与人机责任原则；MHKA-02 §15.4只定义用户可理解的产品体验表达。B3 §1.2、§2.3、§5.2、§11.6.5及Admin规范§3—§6、§9.2—§9.4（文件名保留V1.1，正文V1.4）是派生工程映射，不另建身份/审批真源。四类身份不相互推导；连续普通审批节点去重唯一语义见SECURITY_ACCESS_CONTRACT §14.3.1，API响应见API_TOOL_CONTRACT §10.5.1，B3/Admin文件仅作派生施工映射；未指定Approver/Issuer、最高节点Grant无效或审计链不完整时PENDING_AUTHORITY/HOLD；Agent/机器不构成独立治理审批主体。上述均为设计合同，不表示工程已实现。