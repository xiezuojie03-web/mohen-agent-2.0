# 墨痕 MoHen｜全景施工计划权威输入与MAB任务索引

> 本文件只负责导航，不是施工计划、设计权威或Owner裁决。`tasks/implementation/MAB/PLAN.md` V4.05是墨痕2.0唯一全景施工计划，统领M0—M8、M5准出前PDW阶段A/B/C及STC-00—06；MAB第五步是STC-06内嵌专项。当前状态以根目录CURRENT为准，原始设计/决策以各自正式来源为准。清理前完整索引归档：`tasks/results/MAB/archive/AUTHORITY_INDEX_PRE_CLEANUP_20261216.md`。

## 1. 权威分工

| 文件/来源 | 唯一职责 | 读取方式 |
|---|---|---|
| Owner正式裁决、MHKA及专业合同 | 产品/治理/技术规则权威 | 只读本任务涉及的原始条款 |
| `tasks/implementation/MAB/PLAN.md` | M0—M8唯一全景施工顺序；M5准出前PDW阶段A/B/C；STC-00—06及MAB第五步专项归属、范围、依赖、准入/准出、验收 | 每个新窗口完整读取一次；同窗口按Blob SHA复核变化，未变不重读全文 |
| 根目录 `AGENTS.md` | 仓库级权威关系与强制入口 | 每个新窗口完整读取一次；同窗口按Blob SHA复核变化 |
| 根目录 `CURRENT.md` | 当前状态镜像、唯一断点和下一动作 | 每次读取顶部摘要及当前任务块 |
| 本文件 | 当前任务导航与必要决策指针 | 每个新窗口完整读取一次；同窗口按Blob SHA复核变化 |
| `TASK_EXECUTION_PROTOCOL.md` | 读取深度、执行安全、冲突处理和证据规则 | 每个新窗口完整读取一次；同窗口按Blob SHA复核变化 |
| `progress.md` | 追加式过程证据 | 只回查当前任务相关记录 |
| 专项报告/矩阵/策略表 | 各自职责范围内的事实、分类、证据和逐项状态 | 按当前能力ID/问题定向读取 |

## 2. 当前有效基线

- **全景建设层级：** M0—M8为唯一建设主线；PDW是M5准出前专项，阶段A=PDW-00—06、阶段B=B0—B5、阶段C=STC-00—06；MAB第五步属于阶段C的STC-06。根目录`tasks/implementation/PLAN.md`不再是有效施工计划入口。

- 唯一能力母集/前序承接总账：`tasks/results/MAB/MAB_第二步—第三步—第四步完整承接关系矩阵_20261216_V0.3.csv`，308行、308唯一ID。
- 唯一施工策略登记：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，308行、32列；不是能力母集。
- 唯一设计依据：`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`，当前内容V1.42。
- 分类与能力完成标准：`tasks/implementation/MAB/MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD.md`。
- G0—G5专业Gate合同：`specs/data-production/gates/G0-G5_MACHINE_GATE_CONTRACT_V3.0.md`，按正文V3.1使用。
- 第四步Owner正式验收报告：`tasks/results/MAB/MAB_第四步Owner正式验收报告_20261216_V0.1.md`，内容V0.3。
- Owner产品决策：`tasks/results/MAB/MAB_Owner专项产品决策与岗位权责账户治理机制裁决_20261216_V0.1.md`，决策ID MAB-OWNER-PD-20261216-01。
- 当前已完成批次：第一批6项报告 `tasks/results/MAB/MAB_第五步第一阶段第一批6项B3来源核查与施工准入核验报告_20261216_V0.1.md`。
- 第二批6项报告：`tasks/results/MAB/MAB_第五步第一阶段第二批6项B3来源核查与施工准入核验报告_20261217_V0.2.md`；第二批6/6完成。
- 第三批5项报告：`tasks/results/MAB/MAB_第五步第一阶段第三批5项B3来源核查与施工准入核验报告_20261217_V0.2.md`；STD-009、ADM-004、ADM-005与ADM-006、ADM-008分两组独立核查、写入和回读，第三批5/5完成；步骤1.1累计17/17。
- 步骤1.1整体真实性核验报告：`tasks/results/MAB/MAB_第五步第一阶段步骤1.1_第三批5项及步骤1.1整体完成真实性核验报告_20261217_V0.1.md`；结论12/17是第三批执行前的历史时点快照，现由第三批5/5报告更新为17/17；步骤1.2的121/121保持有效，不重做。

以上只登记当前仍有作用的输入；旧版指针和已结束批次记录不在当前索引重复维护。

## 3. 必须继承的稳定决策

1. **前四步成果继承：** 继承第二步FE/BE/DATA/E2E差异和定位、第三步PASS/NOT_VERIFIED/HOLD/历史触发/G类状态及取证边界、第四步308项七类分类和B3/专业合同定位；不重做已完成审查。
2. **七类分类与A/B/C：** 采用PLAN V3.63及分类标准规定的36/3/0/41/172/15/41；A/B/C主线为44/172/56，另有第1类36项继承；A设计、B工程、C证据受限处理，不另建母集或平行台账。
3. **Owner岗位—权责—账户决策：** Position、Authority、Account分离；账户可兼任岗位，普通审批链按已批准规则去重；不合并独立Reviewer、G0—G5专业Gate及法定/合规双人控制。
4. **MAB第五步前置审查第四步（308项能力分类/准入）Reviewer边界：** 第四步项目级外部Reviewer门槛已取消；G0—G5专业Gate独立Reviewer制度不变。
5. **MAB第五步前置审查第四步Owner验收与MAB第五步授权：** 第四步已正式验收；第五步总体授权为条件性授权，具体能力按PLAN §4.1—§4.3及§5.2逐项满足适用准备、依赖、复核及专项权限后释放任务；未满足条件只阻塞相关能力及其真实下游，不构成A/B/C全线共同阻断。原始裁决及完整限制见Owner验收报告和PLAN。

## 4. 第五步第一阶段任务路线与当前下一步（来源核查、代码路径定位与策略复核）

每批任务只读取以下输入，不得把整个历史档案作为必读材料：

1. PLAN当前执行状态、准入条件及本批任务范围。
2. CURRENT顶部摘要及当前任务块。
3. 第五步分类与能力完成标准中与本批主线/类别有关的条款。
4. 第一批6项报告：只用于排除已完成ID、继承核查方法和已确认边界；不得重做第一批。
5. 策略总表：只筛选本批能力ID对应行，核对分类、B3定位、专业合同、继承状态、缺口、依赖和准入字段。
6. 统一承接矩阵：只筛选本批能力ID对应行，继承第二至第四步原始状态；不重新审计全表。
7. B3施工图册：按策略表及报告指向读取对应完整章节。
8. 专业合同：只读取本批能力对应的完整合同条款及其定义、例外、验收条款；不通读无关合同。
9. Owner决策：仅当本批涉及相应岗位、审批、权限或产品政策时，读取原始决策文件及对应承接条款。
10. 当前能力ID涉及的原始证据：只读核查，不执行未授权工程或生产变更。

**步骤1.1状态：** 第一批6/6、第二批6/6、第三批5/5均已完成，累计17/17。第三批分组报告与逐项结论见§2第三批5项报告；来源核查不在步骤1.3重复执行。
**第二批直接输入：** 唯一B3 V1.42及上述ID对应章节；Studio专业合同 tasks/implementation/PDW/唯一设计初稿交付包/技术规范/Studio/Studio研究创作与作品交付技术规范_V1.1.md；Admin专业合同 tasks/implementation/PDW/唯一设计初稿交付包/技术规范/Admin/Admin治理对象权限与审核发布技术规范_V1.1.md；DLG-006适用的D05/M5专业合同及G5合同。历史第一批报告的B3 V1.39/旧PLAN章节仅是当时基线，现行指针以PLAN V3.62和B3 V1.42为准。
**准入边界：** 本批可开展准备阶段的来源核查；不等于A/B/C实际施工准入。按能力ID核验自身来源、设计、代码定位、依赖、专业复核和专项权限；无关能力的准备未完成不得构成共同阻断。


### 4.1 已完成｜PLAN V3.61 §4.2第一阶段步骤1.2代码路径定位

- **目标集合：** 第5类121项，其中81项为`MODULE_REFERENCE_ONLY_PATH_RESOLUTION_REQUIRED`、40项为`NO_DIRECT_CODE_PATH_EVIDENCE_TARGETED_LOCATOR_REQUIRED`；40项完全包含在121项内，不额外相加。第5类另有49项已标记`REPO_PATH_LOCATED`，不重复定位。
- **执行方法：** 按策略总表原行序，每批不超过10项；只读当前main对应源码、调用链和必要测试/迁移实体。记录仓库相对路径、精确行段、源码Blob SHA、该路径实际承担的能力层及未覆盖层；模块名、目录名或旧报告描述不作为直接路径证据。
- **已完成：** 第一批10项（GL-003、GL-006、GL-007、GL-008、GL-009、GL-010、GL-012、GL-015、HOM-003、HOM-004）及第二批10项（HOM-009、HOM-012、HOM-015、EXP-016、EXP-017、EXP-019、EXP-022、EXP-030、EXP-009、EXP-011）及第三批10项（EXP-013、WAT-012、WAT-018、WAT-014、PER-004、PER-005、PER-006、PER-009、PER-012、PER-013）及第四批10项（GL-017、GL-011、HOM-011、HOM-016、HOM-010、HOM-013、EXP-001、EXP-002、EXP-004、EXP-020）及第五批10项（EXP-021、EXP-032、EXP-031、EXP-006、EXP-027、DLG-008、DLG-009、PER-007、PER-014、PER-015）及第六批10项（PER-016、PER-002、PER-003、PER-017、PER-021、PER-024、PER-008、PER-010、PER-011、PER-018）及第七批10项（STD-008、STD-C02、STD-C14、STD-R05、STD-B04、STD-B05、STD-B06、STD-R07、STD-R08、STD-R09）及第八批10项（STD-R10、STD-R11、STD-R12、ADM-007、ADM-019、ADM-024、ADM-027、ADM-028、ADM-026、ADM-029）及第九批10项（ADM-031、ADM-002、ADM-003、ADM-022、ADM-032、MOH-006、MOH-008、MOH-011、MOH-012、MOH-014）及第十批10项（MOH-019、GAT-004、GAT-005、GAT-006、GAT-007、GAT-008、GAT-009、GAT-010、AST-003、AST-005）及第十一批10项（AST-006、AST-007、AST-008、AST-010、AST-009、AST-011、AST-015、AST-001、AST-013、AST-014）及第十二批10项（XWK-001、XWK-002、XWK-006、XWK-012、XWK-015、XWK-018、XWK-019、XWK-020、XWK-008、XWK-009），报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.2_第一批10项代码路径定位报告_20261217_V0.1.md`；第二批报告 `tasks/results/MAB/MAB_第五步第一阶段步骤1.2_第二批10项代码路径定位报告_20261217_V0.1.md`；第三批报告 `tasks/results/MAB/MAB_第五步第一阶段步骤1.2_第三批10项代码路径定位报告_20261217_V0.1.md`；第四批报告 `tasks/results/MAB/MAB_第五步第一阶段步骤1.2_第四批10项代码路径定位报告_20261217_V0.1.md`；第五批报告 `tasks/results/MAB/MAB_第五步第一阶段步骤1.2_第五批10项代码路径定位报告_20261217_V0.1.md`；第六批报告 `tasks/results/MAB/MAB_第五步第一阶段步骤1.2_第六批10项代码路径定位报告_20261217_V0.1.md`；第七批报告 `tasks/results/MAB/MAB_第五步第一阶段步骤1.2_第七批10项代码路径定位报告_20261217_V0.1.md`；第八批报告 `tasks/results/MAB/MAB_第五步第一阶段步骤1.2_第八批10项代码路径定位报告_20261217_V0.1.md`；第九批报告 `tasks/results/MAB/MAB_第五步第一阶段步骤1.2_第九批10项代码路径定位报告_20261217_V0.1.md`；第十批报告 `tasks/results/MAB/MAB_第五步第一阶段步骤1.2_第十批10项代码路径定位报告_20261217_V0.1.md`；第十一批报告 `tasks/results/MAB/MAB_第五步第一阶段步骤1.2_第十一批10项代码路径定位报告_20261217_V0.1.md`；第十二批报告 `tasks/results/MAB/MAB_第五步第一阶段步骤1.2_第十二批10项代码路径定位报告_20261217_V0.1.md`；第十三批单项报告 `tasks/results/MAB/MAB_第五步第一阶段步骤1.2_第十三批单项XWK-011代码路径定位报告_20261217_V0.1.md`。
- **当前进度：** 原121/121；本步骤代码路径定位与直接路径证据补齐完成。步骤1.3新增ADM-004/ADM-006第5类不在原121项集合内，须在步骤1.4前补充直接路径定位。只将路径定位状态写为`REPO_PATH_LOCATED`，不得由此把FE/BE/DATA/E2E或生产证据状态升级为PASS。
- **读取/写入边界：** 不全仓通读；可用Git树只筛路径，再按能力ID读取相关源码段。每批写回策略总表对应行、独立批次报告、CURRENT和progress；仅当任务导航/下一动作变化时同步本索引。不得修改应用代码、数据库、权限、Runtime、生产数据或部署。


### 4.2 已完成｜PLAN V3.61 §4.2第一阶段步骤1.3策略总表复核

- **复核输入：** 步骤1.1来源核查17/17（第一、二、三批正式报告）；步骤1.2原121/121代码路径定位及13份批次报告；第二—第三—第四步统一承接矩阵V0.3；唯一308项策略总表V0.2；B3 V1.42及对应专业合同。
- **复核要求：** 按308个唯一能力ID逐项复核前序分类、FE/BE/DATA/E2E、第三步生产证据、第四步B3设计来源、步骤1.1来源核查、步骤1.2路径定位、依赖关系、A/B/C处理类别、责任和验收证据；不重做已完成的原始审计，只对本轮形成的差异/候选作正式裁决。
- **第三批5项最终分类：** STD-009第7类、ADM-004第5类、ADM-005第4类、ADM-006第5类、ADM-008第6类。ADM-004/ADM-006新转第5类，不属于原121项路径定位集合，须在步骤1.4前补充直接代码路径定位；ADM-008的86项授权/Owner边界HOLD及79项关系生产HOLD继续保持。
- **边界：** 步骤1.3是分类与策略复核，不等于步骤1.4逐项施工准入；不得据来源覆盖或路径定位解除HOLD/NOT_VERIFIED/G-HOLD，不得启动A/B/C实际施工或修改生产工程。步骤1.3已完成308/308，分类36/3/0/41/172/15/41，A/B/C主线44/172/56。复核报告：`tasks/results/MAB/MAB_第五步第一阶段步骤1.3_308项策略总表复核报告_20261217_V0.1.md`。
- **下一任务：** 步骤1.4已于PLAN V3.66 §4.2第一阶段启动；截至PLAN V4.06已完成44/308项准入核验。GL-013保持`HOLD_OWNER_DECISION_REQUIRED`（第六批已核验）；GL-016保持`KEEP_UNVERIFIED_NO_NEW_TASK`；GL-017保持`HOLD_RUNTIME_AUTHORIZATION_AND_DEPENDENCY_REQUIRED`；GL-018保持`ADMIT_A_DESIGN_ONLY_LIMITED`；GL-002保持`ADMIT_B_ADMIN_PAGE_SERVER_AUTH_ONLY`；GL-005保持`HOLD_PRODUCTION_EVIDENCE_ONLY_NO_PRODUCTION_ACTION`；GL-010/011/012分别保持既有有限准入及HOLD；GL-014第十五批保持第6类生产证据HOLD；GL-015第十六批保持PersonalDataGrant只读展示有限准入；HOM-003第十七批保持G5逐卡投影有限准入/真实卡片与关系证明HOLD；HOM-004第十八批结论`PARTIAL_ADMIT_B_HOME_CARD_VIEWMODEL_FOCUS_AND_C01_HANDOFF_ONLY; HOLD_LIVE_CARD_INPUT_AND_WATCH_C02`（仅准入卡片ViewModel/焦点/来源证据呈现、Live适配器修正和C-01交接；Live卡片输入依赖HOM-003，WATCH C-02归STC-05）。HOM-004报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第十八批1项施工准入核验报告_20261217_V0.1.md`，策略总表四个登记字段已回读。HOM-005第十九批结论`ADMIT_A_DESIGN_ONLY_LIMITED`，仅准入空间/地图、时间/演变、关系/比较知识组织视图及同一对象跨视图上下文保持的A线定点设计补充；不代表设计成果完成，不准入B线工程施工。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第十九批1项施工准入核验报告_20261217_V0.1.md`，策略总表四个登记字段已回读。HOM-006第二十批结论`ADMIT_A_DESIGN_ONLY_LIMITED`，仅准入内容尺度语义、层级关系证据、多父路径、逐级导航/返回及异常降级的A线定点设计补充；不代表设计成果完成，不准入B线工程施工。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二十批1项施工准入核验报告_20261217_V0.1.md`，策略总表四个登记字段已回读。HOM-007第二十一批结论`ADMIT_A_DESIGN_ONLY_LIMITED`，仅准入策展/上下文/已确认兴趣三类发现语义、触发、推荐理由与证据、资格先于排序、抑制、用户控制及隐私授权的A线定点设计补充；D-02自动语义相关作品推荐继续DEFER，85触发状态NOT_VERIFIED、G229保持G_HOLD_RETAINED，不准入推荐算法、生产数据或生产事件。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二十一批1项施工准入核验报告_20261217_V0.1.md`，策略总表四个登记字段已回读。HOM-011第二十五批结论`PARTIAL_ADMIT_B_EXP_LIVE_ORIGIN_CONTEXT_AND_RETURN_ADAPTER_ONLY; HOLD_HOME_LIVE_CARD_SOURCE_PENDING_HOM003; HOLD_QUALIFIED_OBJECT_FOCUS_AND_LIVE_E2E`，仅准入EXP目标端C-01 origin typed-ref/context/return-anchor适配；HOME Live逐卡输入依赖HOM-003，qualified object focus和Live E2E继续HOLD。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二十五批1项施工准入核验报告_20261217_V0.1.md`，策略表四字段已回读。HOM-016第二十六批结论`PARTIAL_ADMIT_B_HOME_TOPIC_G5_AVAILABILITY_STATE_ADAPTER_ONLY; HOLD_LIVE_CARD_CONTENT_PENDING_HOM003; HOLD_ROAM_ALL_AGGREGATE_AND_PRODUCTION_DENSITY_UNVERIFIED`，仅准入六专题G5摘要可用状态/空态/错误态适配；Live卡片内容等待HOM-003逐卡typed projection，roam-all完整聚合及生产内容密度继续HOLD。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二十六批1项施工准入核验报告_20261217_V0.1.md`，策略表四字段已回读。HOM-001第二十七批结论`HOLD_PRODUCTION_EVIDENCE_ONLY_NO_PRODUCTION_ACTION; KEEP_B3_DESIGN_REVIEW_UNASSESSED; KEEP_TRIGGER_UNVERIFIED`，仅登记C线生产证据补证路径；85触发NOT_VERIFIED，79关系已确认但Production证据仍HOLD，E00待核实、E06直接依赖保持；能力级B3审查未完成，不准入A/B施工或生产操作。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二十七批1项施工准入核验报告_20261217_V0.1.md`，策略表四字段已回读。HOM-002第二十八批结论`HOLD_PRODUCTION_EVIDENCE_ONLY_NO_PRODUCTION_ACTION; KEEP_B3_DESIGN_REVIEW_UNASSESSED; KEEP_TRIGGER_UNVERIFIED`，仅登记C线生产证据补证路径；85触发NOT_VERIFIED，79关系已确认但Production证据仍HOLD，E00待核实/E06直接依赖保持；能力级B3审查未完成，不准入A/B施工或生产操作。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二十八批1项施工准入核验报告_20261217_V0.1.md`，策略表四字段已回读。HOM-012第二十九批结论`PARTIAL_ADMIT_B_HOME_WATCH_WORKREF_SOURCE_ADAPTER_ONLY; HOLD_C02_WATCH_TARGET_ACCEPTANCE_STC05; HOLD_G229_AND_85_PRODUCTION_RELEASE`，仅准入HOME源端消费HOM-010合格Live公开作品卡片携带的精确WorkRef并复用buildWatchHref；不从知识对象ID/主题/Demo subject推导作品身份，不修改WATCH目标端。C-02目标接收归STC-05，HOM-015情境/ReturnAnchor恢复另行核验；HOM-010 Live卡片未完成前不得接入虚构WorkRef，G229/85限制保持。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二十九批1项施工准入核验报告_20261217_V0.1.md`，策略表四字段已回读。HOM-013第三十批结论`HOLD_PRODUCTLEVEL_AUTHORITY_SOURCE_REQUIRED_NO_NEW_CREATOR_ROLE; KEEP_G229_AND_85_HOLD; KEEP_FORMAL_REVIEWER_PENDING`。Studio当前B3定位已纠正为B3-CL-STUDIO-001（§3.3/§11.5.11）；Creator是ProductLevel，旧public.users.roles.creator是系统角色不能替代；当前main缺少ProductLevel权威读取服务，SECURITY_ACCESS_CONTRACT仍DESIGN_CANDIDATE_NOT_APPLIED，故不释放B线授权整改。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第三十批1项施工准入核验报告_20261217_V0.1.md`，策略表来源定位及四个准入字段已回读。HOM-014第三十一批结论`KEEP_UNVERIFIED_NO_NEW_TASK; HOLD_B3_CAPABILITY_CLAUSE_AND_MAPPING_E00; KEEP_85_TRIGGER_UNVERIFIED; KEEP_G229_G_HOLD`。第四步第五批C报告L54明确无领域01/02直接证据、无能力ID级精确条款、无可验证关系，不按语义相似判缺项或自动加入第五步；85触发NOT_VERIFIED、G229 G_HOLD_RETAINED、E00待核实，不准入A/B/C施工。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第三十一批1项施工准入核验报告_20261217_V0.1.md`，策略表四字段已回读。HOM-015第三十二批结论`INHERIT_HOM012_SHARED_WORKREF_ADAPTER_NO_DUPLICATE_TASK; HOLD_C02_STC05_LIVE_E2E; KEEP_G229_AND_85_HOLD`。HOME ReturnAnchor封装/安全解析/卡片和轨道位置恢复已存在；不新增第二套映射/API/状态存储，继承HOM-012 WorkRef适配并独立验收返回锚点。C-02目标端Live E2E归STC-05，G229/85限制保持。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第三十二批1项施工准入核验报告_20261217_V0.1.md`，策略表四字段已回读。HOM-016已在第二十六批完成，不重复。EXP-001第三十三批已完成准入核验并保持依赖/Runtime HOLD，报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第三十三批1项施工准入核验报告_20261217_V0.1.md`，策略表四字段已回读；下一项按策略总表原始行序为EXP-002已完成第三十四批准入核验，结论HOLD_LIVE_CONTEXTUAL_FOLLOWUP_PENDING_SESSION_AND_PURPOSE_BINDING；EXP-003第三十五批已完成准入核验，结论KEEP_UNVERIFIED_NO_NEW_TASK; HOLD_CAPABILITY_LEVEL_B3_CLAUSE_AND_MAPPING; KEEP_G229_G_HOLD；EXP-004第三十六批已完成准入核验并保持通用G5 Consumer/API与H-12/H-13依赖HOLD；EXP-015第三十七批已完成准入核验，结论KEEP_UNVERIFIED_NO_NEW_TASK; HOLD_CAPABILITY_LEVEL_B3_CLAUSE_AND_MAPPING; KEEP_G229_G_HOLD；EXP-016第三十八批已完成FE有限准入，H-12服务端持久化/跨刷新恢复继续HOLD；EXP-017第三十九批已完成FE布局有限准入，用户uiPreferences持久化继续HOLD；EXP-018第四十批已完成核验并保持已实现/无新增任务，Live E2E仍NOT_VERIFIED；EXP-019第四十一批已完成有限准入，uiPreferences持久化继续HOLD；EXP-020第四十二批已完成准入核验并保持Live轨迹/分支HOLD；下一项为EXP-021（返回起点与上一步）。


### 4.3 进行中｜PLAN V3.95 §4.2第一阶段步骤1.4逐项施工准入

- **任务目标：** 按能力ID核验设计依据、来源、代码定位、真实依赖、任务范围、验收证据、专业复核及专项权限；步骤1.1—1.3成果直接继承，不重复审查。
- **每批输入：** PLAN当前状态；CURRENT当前任务块；唯一策略总表和承接矩阵中本批ID对应行；B3 V1.42对应稳定条款/Mapping/章节；本批涉及的完整专业合同定义、例外和验收条款；当前main关联代码/测试实体；必要Owner决策。只读取本批所需，不通读308项和无关专业合同。
- **登记与交付：** 唯一策略总表新增的步骤1.4字段为`step1_4_admission_status`、`step1_4_admitted_scope`、`step1_4_hold_or_limit`、`step1_4_report_locator`。每批独立报告、独立更新策略总表、独立回读；报告与策略表两者均需核验SHA、能力ID、准入范围和限制。
- **首批已完成：** GL-001、GL-003、GL-004共3/308；报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一批3项施工准入核验报告_20261217_V0.1.md`。GL-001为继承不新增任务；GL-003仅前端路由状态/适配器范围部分准入，BE/Context/Runtime保持HOLD；GL-004仅前端响应式导航范围准入。策略总表四个准入字段已回写并回读；GL-003的B3稳定条款/章节定位已补全，GL-004的规范性位置已从历史附录纠正为当前正文。
- **第六批已完成：** GL-013｜个人等级与申请，结论`HOLD_OWNER_DECISION_REQUIRED`；Owner决策PD-01所要求的等级定义/适用范围/岗位授权矩阵/申请状态机/撤销审计细则尚未具体化，L1/L2/L3与reader/explorer/creator口径未统一。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第六批1项施工准入核验报告_20261217_V0.1.md`；策略表四个准入字段已写入39列并回读。未释放A/B/C实际施工。
- **第七批已完成：** GL-016｜全局回退与返回锚点，结论`KEEP_UNVERIFIED_NO_NEW_TASK`。B3 V1.42 §2.4、§3.7、§11.9、§13.1存在通用ReturnAnchor/跨面旅程条款，但未建立GL-016能力ID级稳定条款/Mapping；Host交接仅DEMO，Live六工作面往返未验证，继续保持第7类，不自动加入第五步具体施工。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第七批1项施工准入核验报告_20261217_V0.1.md`；策略表四个准入字段已写入39列并回读。
- **第八批已完成：** GL-017｜统一消息与操作反馈，结论`HOLD_RUNTIME_AUTHORIZATION_AND_DEPENDENCY_REQUIRED`。B3设计完整、FE/BE/DATA路径已定位；G-05 H-07/H-11及P1-02/E-04 Host Live Runtime授权未满足，A-G依赖未核实。G-07 NotificationCenter/API-022/H-17既有能力必须继承、不重复建设；B3记录H-17历史H2 PASS/CLOSED，但node-pg-client连接池变化后当前main尚未重跑H2/H-17及503故障恢复测试，当前main回归仍NOT_VERIFIED。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第八批1项施工准入核验报告_20261217_V0.1.md`；策略表四个准入字段已写入39列并回读。
- **第九批已完成：** GL-018｜无障碍与交互可达，结论`ADMIT_A_DESIGN_ONLY_LIMITED`；只准入字体放大设计补充，继承键盘/焦点/ARIA/读屏/触屏/减少动效/窄屏既有规则，不释放FE/BE/DATA代码施工。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第九批1项施工准入核验报告_20261217_V0.1.md`；策略表四个准入字段已写入39列并回读。
- **第十批已完成：** GL-002｜六工作面全局导航，结论`ADMIT_B_ADMIN_PAGE_SERVER_AUTH_ONLY`。仅准入/admin Server Component在读取Admin summary前进行服务端Session/Role授权；保留桌面四项/移动五项导航、Personal Space账户入口和既有角色；不新增导航偏好/审计Schema。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第十批1项施工准入核验报告_20261217_V0.1.md`；策略表四个准入字段已写入39列并回读。
- **第十一批已完成：** GL-005｜全局搜索入口，结论`HOLD_PRODUCTION_EVIDENCE_ONLY_NO_PRODUCTION_ACTION`。继承第四步V1.0 §4.26/#L108的G5/Studio生产证据HOLD；真实搜索E2E及资格结果未验证，85触发状态NOT_VERIFIED、79生产证据HOLD；只登记补证路径，不执行任何生产请求/数据/事件，不改判PASS。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第十一批1项施工准入核验报告_20261217_V0.1.md`；策略表四个准入字段已写入39列并回读。
- **第十九批已完成：** HOM-005｜多视图浏览，结论`ADMIT_A_DESIGN_ONLY_LIMITED`；只准入A线定点设计依据补充，明确空间/地图、时间/演变、关系/比较视图及同一对象跨视图上下文保持合同；不代表A线成果完成，不准入B线FE/BE/DATA或生产操作。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第十九批1项施工准入核验报告_20261217_V0.1.md`；策略总表四个步骤1.4字段已独立写入并回读。
- **第二十批已完成：** HOM-006｜多尺度内容组织，结论`ADMIT_A_DESIGN_ONLY_LIMITED`；只准入A线定点设计依据补充，定义内容尺度语义、层级关系证据、多父路径、逐级导航/返回和异常降级；明确视觉卡片尺度、L0—L8、数据库外键、同名地名、GIS距离、算法相似度和Demo connections均不能自动成为语义父子/历史关系。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二十批1项施工准入核验报告_20261217_V0.1.md`；策略表四个字段已独立写入并回读。
- **第二十一批已完成：** HOM-007｜推荐内容发现，结论`ADMIT_A_DESIGN_ONLY_LIMITED`；只准入A线定点设计依据补充，区分策展/上下文/已确认兴趣三类发现语义，补齐触发、推荐理由/证据、资格硬过滤、排序/抑制、用户控制和隐私授权；D-02自动语义相关作品推荐继续DEFER，85历史触发状态NOT_VERIFIED、G229保持G_HOLD_RETAINED，不准入推荐算法或生产操作。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二十一批1项施工准入核验报告_20261217_V0.1.md`；策略表四个字段已独立写入并回读。
- **第二十二批已完成：** HOM-008｜附近线索发现，结论`ADMIT_A_DESIGN_ONLY_LIMITED`；只准入A线定点设计依据补充，区分对象关联/策展线索、设备当前位置/手动地点地理邻近、基于历史空间主张的历史/文化关系线索；补齐位置来源、主动授权/退出、精度/范围/有效期、空间证据/资格过滤和失效降级。不得把Demo connections、文字地名或EXP API-018当作HOME地理附近服务；不授权设备定位、HOME附近API、GIS/PostGIS、生产数据或部署。H-18保持PARTIAL/BLOCKED_REAL_DATA，85触发状态NOT_VERIFIED、G229保持G_HOLD_RETAINED。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二十二批1项施工准入核验报告_20261217_V0.1.md`；策略表四个字段已独立写入并回读。
- **第二十三批已完成：** HOM-009｜当下生活切入，结论`PARTIAL_ADMIT_B_HOME_PRESENT_CONNECTIONS_PROJECTION_ADAPTER_ONLY; HOLD_CARD_RENDERING_AND_LIVE_CONTENT_PENDING_HOM003_G4_PL`；只准入现有visual_stage只读链中的present_connections投影适配，保留L4 FindingRevision/G4 purpose=PL、G5 visual_stage、父对象typedRef@revision、source/evidence refs、同run/topic和rights/purpose/scope；不新建API或物理Schema。Live卡片呈现/真实内容等待HOM-003逐卡typed ref/G5及G4-PL证据链；不得用Agent retrieve、agent_context、story_seed、Demo或G5父投影资格替代。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二十三批1项施工准入核验报告_20261217_V0.1.md`；策略表四个字段已独立写入并回读。
- **第二十四批已完成：** HOM-010｜公开作品发现，结论`PARTIAL_ADMIT_B_HOME_PUBLIC_WORK_METADATA_CARDS_ONLY; HOLD_HOME_TO_WATCH_C02_HANDOFF_STC05`；只准入HOME源端公开作品最小元数据卡片投影，复用listWatchEligible唯一合格目录，使用独立WorkRef(work_id,revision_id)，不暴露完整content、不新建发布目录/Schema；C-02完整HOME→WATCH点击交接、ReturnAnchor和目标端接收/返回归STC-05，继续HOLD。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二十四批1项施工准入核验报告_20261217_V0.1.md`；策略表四个字段已独立写入并回读。
- **第二十五批已完成：** HOM-011｜EXP探索入口，结论`PARTIAL_ADMIT_B_EXP_LIVE_ORIGIN_CONTEXT_AND_RETURN_ADAPTER_ONLY; HOLD_HOME_LIVE_CARD_SOURCE_PENDING_HOM003; HOLD_QUALIFIED_OBJECT_FOCUS_AND_LIVE_E2E`；仅准入现有/explore入口C-01 HOME origin typed-ref/context/return-anchor目标端适配，URL参数不作为权限凭证；HOME Live逐卡输入等待HOM-003实际整改完成，EXP qualified detail projection、Live Session/Trail/Branch及Live E2E继续HOLD；不放宽423，不新增API/Schema/Migration/RLS/GRANT/Storage/生产数据/Runtime/Provider/部署。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二十五批1项施工准入核验报告_20261217_V0.1.md`；策略表四字段独立写入并回读。
- **第二十六批已完成：** HOM-016｜HOME内容稀疏状态，结论`PARTIAL_ADMIT_B_HOME_TOPIC_G5_AVAILABILITY_STATE_ADAPTER_ONLY; HOLD_LIVE_CARD_CONTENT_PENDING_HOM003; HOLD_ROAM_ALL_AGGREGATE_AND_PRODUCTION_DENSITY_UNVERIFIED`；仅准入六专题G5摘要可用状态/空态/错误态适配，READY/EMPTY/ERROR分别表达；summary.available不等于可浏览卡片，roam-all无topicKey全局最新投影不作为完整全域Feed；Live逐卡内容依赖HOM-003，生产密度与全域聚合继续HOLD，不新增API/Schema或生产操作。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二十六批1项施工准入核验报告_20261217_V0.1.md`；策略表四字段独立写入并回读。
- **第二十七批已完成：** HOM-001｜产品价值表达，结论`HOLD_PRODUCTION_EVIDENCE_ONLY_NO_PRODUCTION_ACTION; KEEP_B3_DESIGN_REVIEW_UNASSESSED; KEEP_TRIGGER_UNVERIFIED`；仅登记C线生产证据补证路径，85触发继续NOT_VERIFIED，79关系已确认但Production证据仍HOLD，E00待核实/E06直接依赖保持；能力级B3审查未完成，不准入A/B施工或生产操作，不制造用户行为/请求/事件/Receipt。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二十七批1项施工准入核验报告_20261217_V0.1.md`；策略表四字段独立写入并回读。
- **第二十八批已完成：** HOM-002｜策展式知识世界入口，结论`HOLD_PRODUCTION_EVIDENCE_ONLY_NO_PRODUCTION_ACTION; KEEP_B3_DESIGN_REVIEW_UNASSESSED; KEEP_TRIGGER_UNVERIFIED`；仅登记C线生产证据补证路径，85触发继续NOT_VERIFIED，79关系已确认但Production证据仍HOLD，E00/E06依赖状态保持；能力级B3审查未完成，不准入A/B施工或生产操作，不制造用户行为/请求/事件/Receipt。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二十八批1项施工准入核验报告_20261217_V0.1.md`；策略表四字段独立写入并回读。
- **第二十九批已完成：** HOM-012｜WATCH观看入口，结论`PARTIAL_ADMIT_B_HOME_WATCH_WORKREF_SOURCE_ADAPTER_ONLY; HOLD_C02_WATCH_TARGET_ACCEPTANCE_STC05; HOLD_G229_AND_85_PRODUCTION_RELEASE`；仅准入HOME源端消费HOM-010合格Live公开作品卡片的精确WorkRef并复用buildWatchHref；不从知识对象/Demo subject推导作品身份，不修改WATCH目标端；C-02目标接收归STC-05，HOM-015情境/ReturnAnchor恢复另行核验；G229与85保持HOLD/NOT_VERIFIED。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二十九批1项施工准入核验报告_20261217_V0.1.md`；策略表四字段独立写入并回读。
- **第三十批已完成：** HOM-013｜Studio创作入口，结论`HOLD_PRODUCTLEVEL_AUTHORITY_SOURCE_REQUIRED_NO_NEW_CREATOR_ROLE; KEEP_G229_AND_85_HOLD; KEEP_FORMAL_REVIEWER_PENDING`；Studio当前B3定位纠正为B3-CL-STUDIO-001（§3.3/§11.5.11）；Creator是ProductLevel，旧creator系统角色不能替代；当前main无ProductLevel权威读取服务，安全合同未应用，不释放B线入口授权整改。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第三十批1项施工准入核验报告_20261217_V0.1.md`；策略表当前来源定位及准入字段独立写入并回读。
- **第三十一批已完成：** HOM-014｜HOME与EXP情境交接，结论`KEEP_UNVERIFIED_NO_NEW_TASK; HOLD_B3_CAPABILITY_CLAUSE_AND_MAPPING_E00; KEEP_85_TRIGGER_UNVERIFIED; KEEP_G229_G_HOLD`；第四步第五批C报告L54明确无直接证据、无能力级条款/Mapping，不按语义相似推定C-01，不自动新增任务；85触发NOT_VERIFIED、G229 G_HOLD_RETAINED、E00待核实，不准入A/B/C施工。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第三十一批1项施工准入核验报告_20261217_V0.1.md`；策略表四字段独立写入并回读。
- **第三十二批已完成：** HOM-015｜HOME与WATCH情境交接，结论`INHERIT_HOM012_SHARED_WORKREF_ADAPTER_NO_DUPLICATE_TASK; HOLD_C02_STC05_LIVE_E2E; KEEP_G229_AND_85_HOLD`；ReturnAnchor封装/安全解析/卡片与轨道位置恢复已有代码，不新增第二套实现；继承HOM-012 WorkRef适配，C-02目标端Live E2E归STC-05，G229/85继续HOLD。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第三十二批1项施工准入核验报告_20261217_V0.1.md`；策略表四字段独立写入并回读。
- **下一批：** 第三十三批EXP-001已完成准入核验并保持依赖/Runtime HOLD；报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第三十三批1项施工准入核验报告_20261217_V0.1.md`，策略表四字段已回读。第三十四批EXP-002已完成准入核验并保持Session/用途上下文及H-12/H-13 HOLD；报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第三十四批1项施工准入核验报告_20261217_V0.1.md`，策略表四字段已回读。第三十五批EXP-003已完成准入核验并保持第7类KEEP_UNVERIFIED，不释放A/B/C施工；报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第三十五批1项施工准入核验报告_20261217_V0.1.md`，策略表四字段已回读。第三十六批EXP-004已完成准入核验并保持通用G5 Consumer/API与H-12/H-13依赖HOLD；报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第三十六批1项施工准入核验报告_20261217_V0.1.md`，策略表四字段已回读。第三十七批EXP-015已完成准入核验并保持第7类KEEP_UNVERIFIED，不释放A/B/C施工；报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第三十七批1项施工准入核验报告_20261217_V0.1.md`，策略表四字段已回读。第三十八批EXP-016已完成FE有限准入，H-12服务端持久化/跨刷新恢复继续HOLD；报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第三十八批1项施工准入核验报告_20261217_V0.1.md`，策略表四字段已回读。第三十九批EXP-017已完成FE布局有限准入，用户uiPreferences持久化继续HOLD；报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第三十九批1项施工准入核验报告_20261217_V0.1.md`，策略表登记已回读。第四十批EXP-018已完成核验并保持已实现/无新增任务，Live E2E仍NOT_VERIFIED；报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第四十批1项施工准入核验报告_20261217_V0.1.md`，策略表四字段已回读。第四十一批EXP-019已完成有限准入，uiPreferences持久化继续HOLD；报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第四十一批1项施工准入核验报告_20261217_V0.1.md`，策略登记已回读。第四十二批EXP-020已完成准入核验并保持Live轨迹/分支HOLD；报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第四十二批1项施工准入核验报告_20261217_V0.1.md`，策略表四字段已回读。下一批按策略表原始行序进入EXP-021；GL-013此前第六批已完成，不因数字相邻而重复插入；GL-010、GL-011、GL-012、GL-014、GL-015、HOM-003、HOM-004、HOM-005、HOM-006、HOM-007、HOM-008、HOM-009、HOM-010、HOM-011、HOM-016、HOM-001、HOM-002、HOM-012、HOM-013、HOM-014、HOM-015均已完成，不重做、不跳过。
- **限制：** 准入结论不等于施工完成或能力验收；不解除G229/G-HOLD、NOT_VERIFIED、NOT_RUN、H-16或G0—G5专业Gate；不授予数据库、Migration、RLS/GRANT、Storage、生产数据、Runtime、部署、费用或其他专项权限。


### 4.4 步骤1.4执行方法（V0.4）

- 每个新窗口完整读取固定入口一次；同一窗口按Blob SHA核对变化，未变化的入口全文和共同证据直接复用。
- 按策略总表原始行序选择未完成能力。优先同专业域/共享证据的3—5项组成批次；复杂、独立、高风险或证据冲突项允许单项/双项。
- 批次内每项独立核验、独立判断、独立更新策略总表四字段；共享B3/合同/代码证据只读取一次，须记录来源Blob SHA、适用条款/代码范围及适用能力ID。
- 每批原则上形成一份分项清晰的批次报告；每个能力有独立证据、结论、准入范围和限制。确有必要时允许单项独立报告。
- 每批将报告、策略表、progress及必要状态文件合并为一个main原子提交；CURRENT每批同步，PLAN只更新实际变化的计数/断点/下一项，AUTHORITY_INDEX只在导航变化时更新。
- progress只查当前能力ID、直接依赖和断点；不得通读历史账本。共享证据复用必须以路径、Blob SHA、条款/代码范围和能力边界一致为前提。

## 5. 已完成任务路线｜阶段B原B3工作项第五项独立复核与收口

**任务状态：** PLAN V3.59 §3.3阶段B原B3工作项第五项“独立复核与收口”已完成，最终状态PASS_WITH_LIMITATIONS；正式成果见阶段B唯一总报告V1.13 §B3.14；当前唯一B3为V1.42。本路线保留前五项成果的输入追溯，不再作为当前待执行任务；不重开阶段B，不改变PDW阶段C/MAB第五步授权。

1. PLAN V3.59 §3.3：完整遵循B3五步顺序；每次只执行当前一步，不跨步。
2. AGENTS、TASK_EXECUTION_PROTOCOL：完整入口规则、冲突暂停和证据要求；CURRENT读取顶部与当前任务块。
3. MHKA-00—05：按当前专业事项读取各自唯一责任章节；不得用B3或历史报告覆盖原始规范。
4. 阶段B总报告V1.13 §B3.9—§B3.14：继承第一至第四步的文件体系、逐专业差异、权威归属裁决、B3定点修订和执行方回读结果；第五步只做PLAN规定的独立复核与收口，不重做前序步骤。
5. B3唯一施工图册V1.42：本项复核完成后的当前版本；当前Blob SHA为7a82f6410396a44193484311eafc095c3b4c95ee。§19.0及其他带日期历史快照仍按历史证据处理，不以旧PLAN指针或历史SHA覆盖当前版本。
6. 专业规范/技术合同：按具体设计事项读取完整相关定义、例外、上下游引用和验收条款；重点包括D00—D05专业标准、DATA/生产协议/Gate、资产生命周期、Agent专业能力、体验/组件、API/SECURITY/PERSISTENCE。不得全量通读无关文件。
7. B0.2专属报告和PDW融合报告：仅用于追溯历史裁决及承接范围；现行定义回到MHKA和当前专业合同正文。
8. 已签收PDW阶段A成果不重审；除PLAN/Owner授权明确要求的来源定位外，不重新研究PDW过程材料。
9. 第一至第五项均已完成：第二步差异事实、第三步六项权威归属裁决、第四步V1.41结构迁移与定点修正及第五项独立复核结论均按报告继承；不重做前序审查，不改变40项Mapping身份和既有HOLD/DEFER/NOT_VERIFIED状态。

**保护边界：** 保留原40项Mapping及所有HOLD/DEFER/NOT_VERIFIED状态；不重审B0—B2、308项能力或已完成的B3前五项；不改MHKA、专业合同、PDW签收文件和生产工程。第五项收口不解除任何专业Gate或工程限制。当时记录的下一项独立任务为PLAN V3.60 §4.2第一阶段步骤1.2代码路径定位；该步骤已于2026-12-17按策略总表原行序完成121/121，13份批次报告和策略表证据锚点见本索引§4.1及根目录CURRENT。

**B3收口后的冻结规则（Owner 2026-12-17确认）：** B3 V1.42为当前唯一施工图，B3内部五项均已完成，专项正式收口。后续任务不得以结构优化、章节重排、迁移质量再审或一般性可读性改进为由重开B3整体审查。只允许按能力ID定向读取当前所需条款。仅当出现可定位的新原始证据、Owner/有权专业责任方正式复核指令，或施工/验收暴露的具体阻断问题时，才可提出限定条款和能力范围的复核；不得扩大为全册重审。该冻结不妨碍第五步按能力ID开展B3来源核查，也不解除任何HOLD/DEFER/NOT_VERIFIED/G-HOLD或专业Gate。

## 6. 文件读取与更新纪律

- 固定权威入口每个新执行窗口完整读取一次；同一窗口内按Blob SHA验证变化，未变化不重复全文读取。CURRENT每批读取顶部摘要和当前任务块。
- 不完整通读progress、历史报告、历史计划、旧索引、旧原型或无关专业合同。
- 不因文件列在历史报告中就自动列为必读；只有当前任务明确引用且会影响判断时才读取。
- 不重复复制来源内容；索引只保留稳定决策结论、来源路径、适用任务和读取范围。
- 当前任务完成后，仅更新受影响的权威来源、本索引中的必要指针、CURRENT和progress；不在PLAN追加批次流水账。
- 新增、迁移、废止文件时按OWNERSHIP_MAP确定归属；无需因普通读取而完整读取OWNERSHIP_MAP。

## 7. 历史资料

清理前PLAN和AUTHORITY_INDEX完整快照，以及分类标准清理前快照，保存在 `tasks/results/MAB/archive/`。历史资料只用于追溯，不属于每次任务必读文件；不得从历史条目中的旧“当前状态/下一步”推导今天的任务。
