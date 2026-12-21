# 墨痕 MoHen｜权威输入与MAB当前任务索引

> 本文件只负责导航。**唯一全景施工计划为 `tasks/implementation/MAB/PLAN.md` V6.22。** 本索引、CURRENT、分类标准、策略表及专项报告均不得改变PLAN定义的工作范围、阶段顺序、准入/准出或责任边界。

## 1. 权威分工

| 文件/来源 | 唯一职责 |
|---|---|
| `tasks/implementation/MAB/PLAN.md` | 唯一全景计划；定义M0—M8、PDW、STC及MAB第五步范围、阶段、依赖和阶段门 |
| 根目录 `AGENTS.md` | 仓库级执行规则和权威关系 |
| 根目录 `CURRENT.md` | 当前状态镜像，不定义计划或授权 |
| 本文件 | 当前任务导航，不定义阶段、不保留历史任务指令 |
| `TASK_EXECUTION_PROTOCOL.md` V0.9 | 读取深度、执行安全、冲突处理、G1—G7局部依赖推进及状态同步要求 |
| `MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD.md` | MAB第五步分类、证据及成果质量标准；从属于PLAN |
| 308项策略总表 | 唯一逐项分类与处理状态登记 |
| B3工程图册及专业合同 | 设计与专业技术依据 |
| 专项报告/批次记录 | 原始证据、核验过程、历史结论及变更轨迹 |

## 2. 当前有效基线

- 唯一施工计划：`tasks/implementation/MAB/PLAN.md` V6.22。
- 当前状态镜像：根目录 `CURRENT.md`。
- MAB第五步分类与成果标准：`tasks/implementation/MAB/MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD.md` V1.4（在V1.2基础上明确MAB依据准出与STC施工/生产验证的阶段归属，HOLD判定必须定位MAB自身依据缺口）。
- 唯一308项能力母集/前序承接总账：`tasks/results/MAB/MAB_第二步—第三步—第四步完整承接关系矩阵_20261216_V0.3.csv`。
- 唯一308项策略表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`。
- 唯一B3设计依据：`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`（当前正文V1.69；含G3-01至G3-05、WP-G4-01至WP-G4-06、WP-G5-02 EXP-023 A线设计补充、WP-G5-03 X-04当前工程事实刷新及WP-G5-04 C-08 EXP→Studio设计补充）。
- 唯一身份/权限/审批语义依据：`specs/SECURITY_ACCESS_CONTRACT.md` §12、§14，审批链去重唯一规则为§14.3.1；API派生表达为`specs/API_TOOL_CONTRACT.md` §10.5.1；Admin派生表达为`tasks/implementation/PDW/唯一设计初稿交付包/技术规范/Admin/Admin治理对象权限与审核发布技术规范_V1.1.md`（当前正文V1.5）。
- H1/H2/H3与I组件专业方法细则：`specs/experience-ui/H1_H2_H3_AND_COMPONENTS_CONTRACT.md`；上位为MHKA-02 §3/§8/§10及MHKA-04 §6。该合同是现行设计/专业方法依据，不代表工程实现或运行验收通过。
- 2026-12-20审批链去重定点核查证据：`tasks/results/MAB/MAB_Owner审批链去重规则定点核查与工程表达差异审查报告_20261220_V1.0.md`；该报告是核查证据，不替代上述规范性合同。
- 第一阶段衔接矩阵：`tasks/results/MAB/MAB_第五步第一阶段独立验收_308项能力第二阶段施工衔接矩阵_20261219_V0.8.csv`（仅作第一阶段逐项核验与准入历史证据。其“责任施工主线”“步骤1.4准入状态/准入范围”“第二阶段处理建议”等列中的A/B/C标签、线别和建议仅保留历史追溯意义；不得用于第二阶段任务分组、派工、工作包分配、准入或现行统计。不得据此将A/B/C映射为G1—G7。第二阶段实际工作包须依据PLAN V6.18、七类能力母集/策略总表及G1—G7共享工程对象映射确定；保留V0.8原件，不覆盖、不改写）。
- 第一阶段原始正式收口报告：`tasks/results/MAB/MAB_第五步第一阶段正式收口验收报告_20261219_V1.0.md`（历史原始证据）。
- 第一阶段当前正式收口报告：`tasks/results/MAB/MAB_第五步第一阶段正式收口验收报告_20261219_V1.1.md`（技术独立验收PASS_WITH_LIMITATIONS；Owner已接受遗留限制，第一阶段正式收口。第6节现行任务组织规则已按PLAN V6.18更正为G1—G7及组内定点工作包；其余A/B/C历史统计、处理轨迹和验收证据保留，不构成第二阶段任务分类或组织方式）。
- 第二阶段启动与首批定点依据报告：`tasks/results/MAB/MAB_第五步第二阶段启动及首批工程定点依据编制报告_20261219_V0.1.md`（正文V0.4；保留首批原始核验记录）。
- G1/G2按成果标准V1.4逐工作包准出核验及共享对象唯一登记：`tasks/results/MAB/MAB_第五步第二阶段G1_G2工作包准出核验矩阵与共享对象登记_20261220_V1.0.md`（当前正文V2.3；40项适用能力、11/11工作包达到MAB第二阶段依据准出；WP-G1-08为READY_WITH_LIMITATIONS，生产未修复/E2E未通过作为一次性交付后的STC限制；G1/G2组内工作包收敛完成，进入第二阶段全局汇总）。
- WP-G1-07本阶段必做事项复核与第七批闭环：tasks/results/MAB/MAB_第五步第二阶段WP-G1-07本阶段必做事项复核与第七批闭环报告_20261220_V0.1.md（确认13类Asset真源/Revision/CAS/引用/UseEvent和L1阅读笔记物化已存在；Studio浏览/观察编辑/补证Task快照透传/研究成果主动归档差异已有定点整改依据，READY_WITH_LIMITATIONS）。
- WP-G1-06本阶段必做事项复核与第六批闭环：tasks/results/MAB/MAB_第五步第二阶段WP-G1-06本阶段必做事项复核与第六批闭环报告_20261220_V0.1.md（确认G5 L5与Owner/Project G0—G4检索资格边界充分；独立只读入口及结构化缺口投影差异有精确整改依据，READY_WITH_LIMITATIONS）。
- WP-G1-05本阶段必做事项复核与第五批闭环：`tasks/results/MAB/MAB_第五步第二阶段WP-G1-05本阶段必做事项复核与第五批闭环报告_20261220_V0.1.md`（确认受限来源选择/获取/登记链、九动作权利真源和Studio手动上传/权利矩阵缺口已有定点整改依据，READY_WITH_LIMITATIONS）。
- WP-G1-04本阶段必做事项复核与第四批闭环：`tasks/results/MAB/MAB_第五步第二阶段WP-G1-04本阶段必做事项复核与第四批闭环报告_20261220_V0.1.md`（确认用户PAUSE/STOP、Task HOLD区分、ResearchEvent时间线接线及DLG-008责任导航差异均有定点整改依据，READY_WITH_LIMITATIONS）。
- WP-G1-03本阶段必做事项复核与第三批闭环：`tasks/results/MAB/MAB_第五步第二阶段WP-G1-03本阶段必做事项复核与第三批闭环报告_20261220_V0.1.md`（确认Brief结构化、用户约束快照、U0回执及研究启动时序差异均已有定点整改依据，READY_WITH_LIMITATIONS）。
- WP-G1-01本阶段必做事项复核与第一批闭环：`tasks/results/MAB/MAB_第五步第二阶段WP-G1-01本阶段必做事项复核与第一批闭环报告_20261220_V0.1.md`（继承首批报告并核对当前main代码Blob；确认现有排序API/CAS与投稿资格链、UI接线差异和预检投影差异；本阶段设计/整改依据闭环，READY_WITH_LIMITATIONS）。
- G1/G2共享对象首批工作包报告：`tasks/results/MAB/MAB_第五步第二阶段G1_G2共享对象首批定点工作包编制与ADM004真源追溯报告_20261219_V0.1.md`（首批WP基线；ADM-004初步追溯历史结论由下列专项报告定点更新，其他工作包结论不变）。
- G1/G2组级准出审查：`tasks/results/MAB/MAB_第五步第二阶段G1_G2剩余工作包收敛与组级准出审查报告_20261220_V0.1.md`（当前正文V0.4；G1/G2组内11/11工作包均READY_WITH_LIMITATIONS，组内第二阶段依据收敛完成；不代表MAB第二阶段G1—G7全局完成）。
- G1/G2定点依据向STC-06既有执行体系交接索引报告：`tasks/results/MAB/MAB_第五步第二阶段G1_G2定点依据向STC-06既有执行体系交接索引报告_20261219_V1.0.md`（仅作G1/G2局部依据目录和准备性衔接材料；其中“当前停止点为本地执行/下一项本地接收并实施”已被PLAN V6.22、成果标准V1.4及TASK_EXECUTION_PROTOCOL V0.9纠正，不得作为当前有效任务路线或STC-06接收/施工授权）。
- WP-G1G2-02 G2剩余范围核对与ADM-005/ADM-007定点补充：tasks/results/MAB/MAB_第五步第二阶段WP-G1G2-02_G2剩余范围核对与ADM005_ADM007定点补充报告_20261219_V1.0.md（G2仅识别一个共享工作包；ADM-005列表设计、ADM-007版本比较并入；ADM-004/DLG-009/ADM-006/STD-D07继承；ADM-008/031继承）。
- WP-G1G2-02 G2八项能力收敛报告：`tasks/results/MAB/MAB_第五步第二阶段WP-G1G2-02_G2八项共享能力逐项收敛与正式准出报告_20261220_V0.1.md`（当前正文V0.4；ADM-004当前无Owner待决HOLD，条件性机制仅在未来政策明确触发时启用）。
- WP-G1G2-02 DLG-009跨工作面候选/正式成果投影范围补充：tasks/results/MAB/MAB_第五步第二阶段WP-G1G2-02_DLG-009跨工作面候选正式成果投影范围补充_20261219_V1.0.md（DLG-009 FE-1至FE-4并入既有WP；ADM-004 V1.0继承；WATCH仅只读交叉引用）。
- WP-G1-10 视觉叙事与MediaSelection共享对象定点整改依据：tasks/results/MAB/MAB_第五步第二阶段WP-G1-10_视觉叙事与MediaSelection共享对象定点整改依据报告_20261219_V1.0.md（STD-C05；复用media_selection Asset kind；当前选择API继续HOLD；WorkRevision双链依赖保留）。
- WP-G1-09 认识工作面Claim/证据/解释比较共享对象定点整改依据：tasks/results/MAB/MAB_第五步第二阶段WP-G1-09_认识工作面Claim证据解释比较共享对象定点整改依据报告_20261219_V1.0.md（STD-I01/I05/I09；有限设计补充；Claim读取/U2生产闭环HOLD保留）。
- G1 StudioWorkbench 32项能力与既有工作包覆盖映射核对：tasks/results/MAB/MAB_第五步第二阶段G1_StudioWorkbench32项能力与既有工作包覆盖映射核对报告_20261219_V1.0.md（当前正文V1.1；32项逐项覆盖；该报告保留原始范围映射证据，不单独定义当前工作包状态；当前准出以G1/G2矩阵V2.3 §14为准）。
- WP-G1-08 WorkRevision历史差异与Fork恢复共享对象定点整改依据：tasks/results/MAB/MAB_第五步第二阶段WP-G1-08_WorkRevision历史差异与Fork恢复共享对象定点整改依据报告_20261219_V1.0.md（历史依据报告，记录当时双链一致性HOLD；当前状态及纠偏后的交接限制以WP-G1-08补充报告V0.4和G1/G2矩阵V2.3 §14为准，不得将本历史HOLD作为当前MAB工作包状态）。
- WP-G1-08正文真源/生产历史映射/WATCH读取补充：`tasks/results/MAB/MAB_第五步第二阶段WP-G1-08_WorkRevision正文真源生产历史映射与WATCH读取交叉追溯补充报告_20261220_V0.1.md`（当前正文V0.4；已完成生产只读核验、代码差异定位和G1-08-A至H定点整改依据；5条无法精确映射的历史封套保持unbound隔离；WP-G1-08为READY_WITH_LIMITATIONS，STC施工/真实E2E属于交接后限制）。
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

- G3 WATCH范围核对报告：`tasks/results/MAB/MAB_第五步第二阶段G3_WATCH消费撤权与跨工作面共享对象范围核对报告_20261219_V0.1.md`（当前正文V0.6；G3最终5/5工作包均READY_WITH_LIMITATIONS，HOLD=0；G3组MAB依据审查完成，Live跨工作面E2E仍待STC）。
- G4组范围核定：`tasks/results/MAB/MAB_第五步第二阶段G4_HOME与GlobalHost范围核定及工作包分解报告_20261220_V0.1.md`（正文V0.9；6个工作包全部READY_WITH_LIMITATIONS，6/6准出、HOLD=0；G4正式闭环）。
- WP-G4-01 HOME Live发现Feed、卡片投影与稀疏状态定点审查：`tasks/results/MAB/MAB_第五步第二阶段WP-G4-01_HOME_LiveFeed卡片投影与稀疏状态定点审查报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；B3 V1.53原位补充；报告正文V0.2；明确G5逐卡TypedRef/Revision、source/evidence/rights、G4-PL双门、PublishedWork独立模型及状态语义；生产Live与E2E限制保留）。
- **WP-G4-01第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G4-01_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；确认Feed READY推导、Live逐卡投影、G4-PL双门、PublishedWork独立投影及四态/roam-all差异；生产/E2E证据限制保留。
- WP-G4-02 HOME多视图、多尺度、推荐与附近线索定点审查：`tasks/results/MAB/MAB_第五步第二阶段WP-G4-02_HOME多视图多尺度推荐与附近线索定点审查报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；B3 V1.54原位补充；区分六主题视角与空间/时间/关系视图、视觉多尺度与语义层级、三类推荐与三类附近线索；D-02/H-18/PersonalDataGrant限制保留）。
- WP-G4-03 HOME跨工作面源端适配定点审查：`tasks/results/MAB/MAB_第五步第二阶段WP-G4-03_HOME跨工作面源端适配定点审查报告_20261220_V0.1.md`（报告正文V0.2，READY_WITH_LIMITATIONS；B3 V1.56中央§3.7保留C-07 HOME→Studio U0，并在Studio U0原章节补齐来源/证据谱系持久化、幂等与确认边界；C-01/C-02仅审源端，HOM-015继承C-02；GL-013仅限制HOM-013实际Studio入口）。
- WP-G4-04 Global Host、Context、Session连续性定点审查：tasks/results/MAB/MAB_第五步第二阶段WP-G4-04_GlobalHostContextSession连续性定点审查报告_20261220_V0.1.md（READY_WITH_LIMITATIONS；GL-003/017、XWK-012；B3 V1.57原位刷新§13.6.1并对齐Task Owner/Grant/private,no-store；唯一Host/六Adapter/M5任务链复用，不新增Host/Agent/Task/Receipt/API/Schema；P1-02/E-04仅限制Live工程接线，非MAB HOLD）。
- WP-G4-05 Global Navigation、Account、Session定点审查：tasks/results/MAB/MAB_第五步第二阶段WP-G4-05_GlobalNavigationAccountSession定点审查报告_20261220_V0.1.md（READY_WITH_LIMITATIONS；GL-001/002仅导航呈现/GL-004/010/011/012/018；B3 V1.58原位更新G-03、§2.2/§2.3；AccountStatus复用public.users.status，ProductLevel不展示；open注册Owner裁决不变；登出撤销按既有开关/Migration如实表达；Tablet紧凑导航及100—200%字号缩放仅补设计；不新增角色/API/Schema/偏好服务，不重审Admin授权或身份架构）。
- WP-G4-06 Global Search、Notification定点审查：`tasks/results/MAB/MAB_第五步第二阶段WP-G4-06_GlobalSearch与Notification定点审查报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；GL-005生产证据HOLD继承；GL-006搜索错误/空态/degraded区分、GL-007通知cursor续页、GL-009面板内显式重试在B3 G-07原位补充；GL-008本人隔离/已读链KEEP；不新增API/Schema/Migration/事件总线）。
- G5范围核定与工作包分解（正文V0.2；5个工作包；32项EXP能力母集；5/5 READY_WITH_LIMITATIONS，G5正式闭环）：`tasks/results/MAB/MAB_第五步第二阶段G5_EXP对象空间Trail范围核定及工作包分解报告_20261220_V0.1.md`。G5=EXP对象/空间/Trail；EXP-017/019仅按B3-CL-HOST-001；EXP-031保持CROSS_CUTTING_NO_SINGLE_MAPPING；12项第7类不准入新任务。
- G6 Personal授权/行为/跨面范围核定：`tasks/results/MAB/MAB_第五步第二阶段G6_Personal授权行为跨工作面整体闭环与准出报告_20261220_V0.1.md`（7/7工作包、31/31能力行完成；READY_WITH_LIMITATIONS；MOH-005、PER-022/PER-023待Owner接受；XWK-014及PER-019/020/025限制继续保留）。
- WP-G6-01 PersonalDataGrant主体/用途/范围/期限/撤权与授权状态可见：`tasks/results/MAB/MAB_第五步第二阶段WP-G6-01_PersonalDataGrant主体用途范围期限撤权与授权状态可见定点审查报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；5/5能力；Grant/GrantEvent/purpose/grantee生产记录均为0，默认DENY；XWK-014真实跨面授权证据HOLD；未执行Grant写入或生产权限变更）。
- WP-G6-02 Personal概览、个人档案、札记、偏好与现有个人对象定点审查：`tasks/results/MAB/MAB_第五步第二阶段WP-G6-02_Personal概览个人档案札记偏好与现有个人对象定点审查报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；7/7能力；Live tags已读取但未渲染，Profile仅认证身份，札记列表已接通但编辑UI不完整，MOH-005偏好提案已写入B3 V1.64并待Owner接受；PER-019/020/025继续证据HOLD；未修改工程/生产）。
- WP-G6-03 Personal兴趣脉络、候选证据与用户确认定点审查：`tasks/results/MAB/MAB_第五步第二阶段WP-G6-03_Personal兴趣脉络候选证据与用户确认定点审查报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；4/4能力；LiveInterestPanel仅有关系/时间视图结构与诚实HOLD；无Interest服务、候选生成或用户确认持久化；不根据点击/停留/观看推断兴趣；未修改工程/生产）。
- WP-G6-04 Personal Resume与来源工作面Checkpoint适配定点审查：`tasks/results/MAB/MAB_第五步第二阶段WP-G6-04_PersonalResume与来源工作面Checkpoint适配定点审查报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；6/6能力；EXP仅有origin_snapshot无CheckpointRef；WATCH生产表缺owner_user_id/revision_id；Studio研究任务有63条Owner/Checkpoint但通用Resume Route允许Operator且普通路径未强制Owner；不准直接复用；未修改工程/生产）。
- WP-G6-05 Personal Journey阶段/Checkpoint/分支/暂停恢复/归档生命周期定点审查：`tasks/results/MAB/MAB_第五步第二阶段WP-G6-05_PersonalJourney阶段Checkpoint分支暂停恢复与归档生命周期定点审查报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；5/5能力；LiveJourneyPanel仅静态HOLD，无Journey API/Repository/数据表/Checkpoint/分支或状态事件；Agent建议不得自动正式化；未修改工程/生产）。
- WP-G6-06 Personal数据导出、删除与跨对象关系清理定点设计审查：`tasks/results/MAB/MAB_第五步第二阶段WP-G6-06_Personal数据导出删除与跨对象关系清理定点设计审查报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；2/2能力；无ExportJob/DeletionRequest服务；现有单对象软删除不等于用户级删除；B3 V1.65原位新增§11.7.13，导出范围/交付/保留/LegalHold待Owner接受；未执行生产导出/删除）。
- WP-G6-07 Studio→Personal连接合同与Personal/world真源隔离定点审查：`tasks/results/MAB/MAB_第五步第二阶段WP-G6-07_Studio至Personal连接合同与PersonalWorld真源隔离定点审查报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；2/2能力；Owner PD-06 Reference/Copy/Private Collection边界已原位整合B3 V1.66 §11.7.14；无Studio来源TypedRef注册；XWK-018 Migration/备份限制交G7；无直接Mapping边）。
- G6 Personal授权/行为/跨工作面整体闭环与准出：`tasks/results/MAB/MAB_第五步第二阶段G6_Personal授权行为跨工作面整体闭环与准出报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；7/7工作包、31/31能力行；Owner待决与生产限制明确；不代表工程/生产PASS）。
- WP-G5-01 Live ExploreStage、时空/比较与关系证据读取定点审查：`tasks/results/MAB/MAB_第五步第二阶段WP-G5-01_LiveExploreStage时空比较与关系证据读取定点审查报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；9/9能力逐项审查；继承B3 V1.59 X-01/B3-CL-API-001，无需新增B3设计补充；明确API-015可信资格上下文缺口、Live时间/比较消费及topic隔离差异、关系字符串SUPPORTED/FACT_EVIDENCED语义风险；API-014 423继续失败关闭；未运行E2E/未修改工程或生产系统）。
- WP-G5-02 ExploreSession、Trail/Branch/Transition/Checkpoint与Owner会话定点审查：`tasks/results/MAB/MAB_第五步第二阶段WP-G5-02_ExploreSessionTrailBranchTransitionCheckpoint与Owner会话定点审查报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；8/8能力逐项审查；B3 V1.60原位补充EXP-023私有DiscoveryRecord A线设计；EXP-032仅Owner元数据GET入口FE适配；当前Supabase explore_sessions 7列/1行/RLS开无policy，Owner Route层检查存在但DATABASE_URL角色与DB层隔离未证明；H-10/H-12保持HOLD；未运行E2E/未修改工程或生产系统）。
- WP-G5-03 历史空间证据S1—S5定点审查：`tasks/results/MAB/MAB_第五步第二阶段WP-G5-03_历史空间证据S1-S5定点审查报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；EXP-029 1/1审查；B3 V1.61刷新X-04当前main事实；Live已接API-018并消费spatialEvidence，但topic未传、visuals为空；生产主张/关联/空间适用证据0、PostGIS未安装；H-18 PARTIAL/BLOCKED_REAL_DATA；未运行当前E2E/未修改工程或生产系统）。
- WP-G5-04 EXP跨工作面接入、交接与返回定点审查：`tasks/results/MAB/MAB_第五步第二阶段WP-G5-04_EXP跨工作面接入交接与返回定点审查报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；EXP-027 1/1能力、XWK-001/004/005/008四条连接4/4核定；B3 V1.62新增C-08 EXP→Studio U0设计；C-08为连接ID不是X-05；EXP端Live交接仍未接通；未修改工程或生产系统）。
- WP-G5-05 资料/资格失效后的结果级降级与真实工程保障定点审查：`tasks/results/MAB/MAB_第五步第二阶段WP-G5-05_资料资格失效结果级降级与真实工程保障定点审查报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；EXP-031 1/1；生产22条invalidation_events全部BLOCKED，20条Gate关联事件仅证明直接资格投影删除，964条dependency_edges两端Revision绑定均为0；qualification_current 64条中visual_stage=0；明确BLOCKED非传播完成、Gate资格祖先检查与领域修订依赖传播的差异；B3 V1.63原位回填§19.15.8；未修改工程或生产系统）。

- WP-G3-01 W-01正式作品消费、公开依据查看与撤权/资格重验：`tasks/results/MAB/MAB_第五步第二阶段WP-G3-01_W-01正式作品消费公开依据查看与撤权资格重验定点依据报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；B3 V1.47已补设计依据；生产HTTP/E2E与实时撤权仍为交接后验证限制）。

- WP-G3-02 W-02/W-03 WatchSession进度隔离与结束回执：`tasks/results/MAB/MAB_第五步第二阶段WP-G3-02_W-02_W-03_WatchSession进度隔离与结束回执定点依据报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；mohen-cloud生产只读证据已刷新；B3 V1.48补齐WAT-019会话结束/完成分离；真实保存/恢复E2E及迁移施工仍为交接后限制）。

- WP-G3-03 W-04私有媒资代理、逐请求rights/hash与安全降级：`tasks/results/MAB/MAB_第五步第二阶段WP-G3-03_W-04私有媒资降级与逐请求权利核验定点依据报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；生产Storage对象匹配缺口已记录；access_view/display/quote分权及安全降级已补入B3 V1.49；实际HTTP/撤权验证仍为后续限制）。

- WP-G3-04 W-05/C-05 WATCH至Personal Adapter边界：`tasks/results/MAB/MAB_第五步第二阶段WP-G3-04_W-05_C-05_WATCH至Personal适配边界定点依据报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；复用第一阶段XWK-009 B线准入报告；Live Watch Adapter仍NOT_CONNECTED；不重建Personal服务、不准入WAT-014/015/016/018实施）。

- WP-G3-05 C-03 EXP↔WATCH目标端连接要求：`tasks/results/MAB/MAB_第五步第二阶段WP-G3-05_C-03_EXP与WATCH目标端连接要求定点依据报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；WAT-012/XWK-008仅B线要求准入；WAT-013/XWK-013分类7无任务准入；Live C-03仍未接通，不构成MAB HOLD）。
- **WP-G3-05第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G3-05_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；设计增量PASS，工程整改依据PASS_WITH_LIMITATIONS；Live C-03 NOT_CONNECTED/NOT_VERIFIED；Owner最终验收未提交。

## 4. 当前任务与启动入口

**当前状态：** MAB第五步第二阶段G1—G7工作包及全局核对均已完成，整体PASS_WITH_LIMITATIONS；40/40工作包READY_WITH_LIMITATIONS，308项能力母集无重复ID。全局证据限制与跨组共享对象/能力关联/依赖/责任核对报告已形成。

**当前生产证据：** 2026-12-20 17:54（UTC+8）Supabase生产只读核验事实见WP-G1-08 V0.4、G2 V0.4、组级审查V0.4及准出矩阵V2.3。未将只读事实解释为工程PASS。

**当前状态：** 第二阶段40/40工作包完成；G7-02策略边界纠偏、ADM-030引用修正及B3 V1.69六包继承核对已完成，见第二阶段全局报告V0.3。Owner于2026-12-21明确单人运作最高原则及第三阶段“AI辅助独立技术复核 + Owner最终验收”机制；此前以缺少具名第二自然人Reviewer为由判定BLOCKED的结论已纠正。第三阶段已正式启动；40包总台账已建立，当前40/40有独立AI复核记录（2 HOLD、38 PASS_WITH_LIMITATIONS），WP-G1-01意见HOLD（REV-G1-01-01，排序/投稿路由Operator跨Owner权限旁路），其余39包待逐项复核。Owner最终验收尚未提交。机制依据见MHKA-00 §1.1、SECURITY_ACCESS_CONTRACT §14.3.2、PLAN V6.22 §4.2—§4.3及TASK_EXECUTION_PROTOCOL §7。

**阶段边界（强制）：** MAB第二阶段形成完整设计依据与工程定点整改依据；MAB第三阶段独立复核并准备完整交付包；两阶段完成后一次性交付STC。STC接手后才实施代码/数据/Migration变更、集成、回归和真实E2E。任何专项报告、CURRENT或索引中的旧文字不得将STC施工/生产E2E改写为MAB准出前置条件；冲突时执行PLAN V6.22 §4.2及成果标准V1.4 §10.2/§10.7。

**本轮执行边界：** 仅只读生产核验与文档纠偏；未修改业务代码、Schema/Migration、RLS/GRANT、生产数据、Runtime或部署；未运行真实E2E。CI失败和当前生产部署状态见CURRENT.md。

## 5. 稳定产品与工程边界

- MAB整体服务STC-06，但MAB不是本地施工队。
- 不重做已完成的308项审计；仅对影响当前收口/交付结论的具体问题定点核验。
- 技术事实必须区分已证实、推断、未验证和HOLD；不以Demo、静态页面、代码存在或部署READY替代真实业务证据。
- 原STC-01—05专业责任保持不变；G1—G7是第二阶段共享工程对象任务组织单元，不是308项能力分类、STC-06施工批次或施工任务号。
- 生产部署是持续观察真实墨痕能力的必要活动；部署风险并行核验，不得笼统停发。

## 6. 历史资料

历史批次、旧版本计划、旧准入口径和旧Owner决策包只作为历史证据，保留在各自专项报告、执行记录和GitHub提交历史中。本索引不再复制旧任务路线或旧阶段定义。读取历史材料必须有当前具体问题作为依据，不得将历史文字当作现行任务指令。


- **2026-12-21单人运作最高原则及MAB第三阶段复核机制Owner正式裁决：** `tasks/results/MAB/MAB_Owner单人运作最高原则及第三阶段审查机制正式裁决_20261221_V1.0.md`；定点修订报告：`tasks/results/MAB/MAB_单人运作模式下第三阶段独立审查机制定点修订报告_20261221_V1.0.md`。当前规范承接见MHKA-00 §1.1、SECURITY_ACCESS_CONTRACT §14.3.2、PLAN V6.22 §4.2—§4.3。
- **2026-12-20身份与审批关系唯一权威：** `specs/SECURITY_ACCESS_CONTRACT.md` §12、§14定义ProductLevel、ProjectMembership/ProjectRole、ManagementRole/GovernanceGrant、ReviewerCredential/GateCredential及其审批/授权/生命周期规则；MHKA-00 §2.1定义治理权归属、Owner保留权与人机责任原则；MHKA-02 §15.4只定义用户可理解的产品体验表达。B3 §1.2、§2.3、§5.2、§11.6.5及Admin规范§3—§6、§9.2—§9.4（文件名保留V1.1，正文V1.4）是派生工程映射，不另建身份/审批真源。四类身份不相互推导；连续普通审批节点去重唯一语义见SECURITY_ACCESS_CONTRACT §14.3.1，API响应见API_TOOL_CONTRACT §10.5.1，B3/Admin文件仅作派生施工映射；未指定Approver/Issuer、最高节点Grant无效或审计链不完整时PENDING_AUTHORITY/HOLD；Agent/机器不构成独立治理审批主体。上述均为设计合同，不表示工程已实现。
- G7数据库/权限/Runtime身份/部署安全范围核定：`tasks/results/MAB/MAB_第五步第二阶段G7_数据库权限Runtime身份与部署安全范围核定及工作包分解报告_20261220_V0.1.md`（正文V0.3；六个工作包全部READY_WITH_LIMITATIONS，6/6完成；10项既有能力引用，XWK-014跨G6/G7分责；生产与部署安全限制保留）。
- MAB第五步第三阶段启动资格核验纠偏记录：`tasks/results/MAB/MAB_第五步第三阶段启动资格核验记录_20261221_V0.1.md`（当前正文V0.2；撤销“第二自然人Reviewer缺失即BLOCKED”的误判；第三阶段仍NOT_STARTED）。
- 第二阶段G1—G7全局证据限制汇总与跨组完整性核对：`tasks/results/MAB/MAB_第五步第二阶段G1-G7全局证据限制汇总与跨组完整性核对报告_20261221_V0.1.md`（当前正文V0.3；PASS_WITH_LIMITATIONS；40/40工作包；补充纠正G7-02六项第6类能力准入边界、ADM-030引用及B3 V1.69六包继承核对；第三阶段尚未启动）。
- **MAB第五步第三阶段40包AI辅助独立技术复核总台账：** `tasks/results/MAB/MAB_第五步第三阶段_40包AI辅助独立技术复核总台账_20261221_V0.1.md`；正式分母40包，当前17/40形成独立记录（2 HOLD、15 PASS_WITH_LIMITATIONS），Owner最终验收未提交。
- **WP-G1-01第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G1-01_AI辅助独立技术复核记录_20261221_V0.1.md`；AI意见HOLD，发现REV-G1-01-01（排序/投稿路由旧roles[] Operator跨Owner旁路）；仅受影响动作HOLD，不改变第二阶段READY_WITH_LIMITATIONS状态。
- **WP-G1-02第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G1-02_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；D1—D7旧Owner待决已由矩阵V2.3解除。
- **WP-G1-03第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G1-03_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；U0回执与研究启动顺序差异经独立核验。
- **WP-G1-04第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G1-04_AI辅助独立技术复核记录_20261221_V0.1.md`；HOLD，发现REV-G1-04-01（status/events/resume路由Operator跨Owner旁路）。
- **WP-G1-05第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G1-05_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；Source/Original/九动作Rights依据核验。
- **WP-G1-06第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G1-06_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；独立检索/结构化缺口依据成立，继承G1-04权限限制。
- **WP-G1-07第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G1-07_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；Asset/Project五表Owner RLS与mohen_app_runtime只读核验。
- **WP-G1-08第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G1-08_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；生产双Revision链及Migration Ledger只读核验，动作级HOLD继续。
- **WP-G1-09第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G1-09_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；生产Claim/Evidence权限与聚合数据核验。
- **WP-G1-10第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G1-10_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；MediaSelection固定503/HOLD为正确安全边界。
- **WP-G1G2-02第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G1G2-02_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；8项共享能力逐项核验，记录Gate有效期/Reviewer/Grant及状态语义同步问题。
- WP-G7-02生产Principal/Account/ProjectMembership/GovernanceGrant与机器身份定点审查：`tasks/results/MAB/MAB_第五步第二阶段WP-G7-02_生产PrincipalAccountProjectMembershipGovernanceGrant与机器身份定点审查报告_20261220_V0.1.md`（当前正文V0.2；READY_WITH_LIMITATIONS；六项能力生产事实保留；六项仍第6类HOLD，不准入A/B/C整改；Principal映射4/11、Owner映射31/35、Membership/Grant 0行；旧roles[]/Operator旁路及Gate凭证限制）。
- WP-G7-01 Migration目录/生产账本/Schema来源对账：`tasks/results/MAB/MAB_第五步第二阶段WP-G7-01_Migration目录账本与生产Schema来源对账报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；main 126 SQL/生产ledger 50/精确匹配19/file-only 107/ledger-only 31；七个重点M5与三份Personal Migration均未登记、来源未决；未执行生产Migration）。

- WP-G7-03 RLS/GRANT/Policy与SECURITY DEFINER函数ACL定点审查报告：`tasks/results/MAB/MAB_第五步第二阶段WP-G7-03_RLS_GRANT_Policy与SECURITY_DEFINER函数ACL定点审查报告_20261220_V0.1.md`（当前正文V0.3；READY_WITH_LIMITATIONS；原五张Studio表/五函数结论保持；已补充B3 V1.68 Cloud Control最小写边界与G7-05责任承接，Cloud Control无合格最小写角色/受控函数仍为限制）。

- WP-G7-04 Storage原件、对象映射与备份恢复定点审查报告：`tasks/results/MAB/MAB_第五步第二阶段WP-G7-04_Storage原件对象映射与备份恢复定点审查报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；mohen-private-originals private/versioning DISABLED/lifecycle NULL；91条verified中8条匹配Bucket对象key+size、83条无Bucket对象匹配；8个对象无SHA metadata，仅ETag；Storage表RLS enabled/0 Policy、service_role BYPASSRLS；历史DB恢复演练不覆盖Storage字节，异盘备份/当前托管Restore Point未验证；B3原§11.8.7.2刷新至V1.67；不上传/删除/恢复原件，不改变Owner存储决策）。

- WP-G7-05 Runtime身份、连接工厂与Cloud Executor生产核验报告：`tasks/results/MAB/MAB_第五步第二阶段WP-G7-05_Runtime身份连接工厂与CloudExecutor生产核验报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；Producer/Worker/Gate LOGIN分离；control.production_runs仅GateSigner SELECT、无最小写角色/受控claim/hold函数；Cloud Executor父控制面仍用通用queryRows/DATABASE_URL执行DML；当前无mohen_%活动Session，latest cloud claim 2026-12-09；Vercel环境清单101总记录/37 production target/15 readable-secret标记；最后READY部署commit 7c301d；B3原§13.5/§13.6.1/§13.8更新至V1.68；Cloud Executor运行态NOT_VERIFIED，不授权postgres/supabase_admin补足）。

- WP-G7-06 Vercel部署源包与部署安全定点审查报告：`tasks/results/MAB/MAB_第五步第二阶段WP-G7-06_Vercel部署源包与部署安全定点审查报告_20261220_V0.1.md`（READY_WITH_LIMITATIONS；Vercel CLI源包6515项/仅返回500；至少52个.secrets、2个.env、321个.secrets/tmp未返回文件，另含private-originals/本地数据库/backup/scratch；GitHub关联commit tree不含这些本地路径；.vercelignore未排除；公开HTTP可达性NOT_VERIFIED；部署源包安全子状态HOLD；B3 §13.8更新至V1.69；未读取敏感内容/未GET/未部署/未轮换）。


- **WP-G4-02第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G4-02_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；多视图/层级/推荐/附近的设计增量PASS，Live实现及运行证据限制保留。

- **WP-G4-03第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G4-03_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；C-01/C-02源端与C-07设计合同复核完成；GL-013局部HOLD及来源谱系/幂等实现限制保留。

- **WP-G4-04第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G4-04_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；唯一Host/六Adapter/M5链路和Owner/Grant/no-store差异完成独立核验；Live Runtime与P1-02/E-04限制保留。

- **WP-G4-05第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G4-05_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；导航/账户/注册/登出/响应式/字号设计与当前实现差异已独立核验；生产配置与真实辅助技术验证限制保留。

- **WP-G4-06第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G4-06_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；GL-005生产证据HOLD继承，搜索反馈/通知续页/错误恢复FE差异已独立核验。

- **WP-G5-01第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G5-01_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；9项能力逐项复核；API-015资格上下文、X-01逐边关系证据、主题隔离及比较边界差异确认。

- **WP-G5-02第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G5-02_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；EXP-023 A线设计、Demo/Live、Owner元数据API及H-10/H-12限制完成独立核验。

- **WP-G5-03第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G5-03_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；X-04/S1—S5设计及当前API-018/Panel/Repository边界已独立核验；H-18真实数据限制保留。

- **WP-G5-04第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G5-04_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；C-08 EXP→Studio U0设计、四条XWK连接责任边界及当前EXP/Studio入口差异已独立核验。

- **WP-G5-05第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G5-05_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；EXP-031结果级降级、失效事件、Gate祖先与领域修订依赖、长期资格合同完成独立核验；生产传播与独立Gate限制保留。

- **WP-G6-01第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G6-01_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；PersonalDataGrant主体/范围/状态机/撤权/默认DENY及GL-015状态投影差异已独立核验；Grant激活与XWK-014 HOLD保留。

- **WP-G6-02第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G6-02_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；Personal概览/札记/Profile/Preference差异已独立核验；PER-019/020分类7 HOLD、MOH-005 Owner提案状态保留。

- **WP-G6-03第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G6-03_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；PER-004—PER-007设计/Live结构/服务未接入边界已独立核验；不将点击/停留/观看推断为兴趣。

- **WP-G6-04第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G6-04_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；Personal Resume/EXP/WATCH/Studio来源Checkpoint及Owner-only恢复边界已独立核验；PER-025分类7保留。

- **WP-G6-05第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G6-05_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；PER-012—016单一Journey aggregate、Checkpoint/Branch/状态/归档生命周期与Live未接通边界已独立核验。

- **WP-G6-06第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G6-06_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；PER-022/023导出与删除提案、现有单对象软删除边界及Owner接受门已独立核验。

- **WP-G6-07第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G6-07_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；XWK-007 Reference/Copy/Private Collection合同、XWK-018 Personal/Knowledge/World真源隔离及G7生产迁移/备份责任边界已独立核验。

- **WP-G7-01第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G7-01_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；main迁移目录126文件及84/41/1前缀分布、7个M5与3个Personal文件Blob已核；生产ledger/执行来源未重查，UNRESOLVED_SOURCE继承。

- **WP-G7-02第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G7-02_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；当前main旧roles[]/Operator旁路/治理服务边界已独立核验；六项能力6/6第6类生产证据HOLD且不准入A/B/C，生产身份数据本轮未重查。

- **WP-G7-03第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G7-03_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；当前main Migration/Studio调用链及RLS/GRANT/函数ACL合同已核；生产权限本轮未重查，五个目标函数定义未在main搜索到，G7-05身份依赖保留。

- **WP-G7-04第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G7-04_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；PrivateOriginal字节校验/Media Route/开发Bucket Migration/备份脚本已独立核验；生产对象映射、SHA、备份恢复本轮未重验。

- **WP-G7-05第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G7-05_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；Cloud/Runtime/独立身份/Readiness代码已核；发现claim/hold使用queryRows/pgQueryRows写DML的只读边界差异；生产环境/身份未重验。

- **WP-G7-06第三阶段AI辅助独立技术复核记录：** `tasks/results/MAB/MAB_第五步第三阶段_WP-G7-06_AI辅助独立技术复核记录_20261221_V0.1.md`；PASS_WITH_LIMITATIONS；Vercel last READY部署源包/项目保护/忽略规则已独立核验；真实.env/至少52个.secrets路径进入CLI源包，生产部署安全保持HOLD/NOT_READY，公开可达性/凭据有效性未验证。