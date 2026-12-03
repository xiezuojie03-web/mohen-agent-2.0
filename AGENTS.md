# 墨痕 MoHen｜仓库级权威入口与AI施工规则

> 本文件是所有正式任务的第一层强制入口。每次任务启动、接续、重排及交付前必须完整读取本文件、PLAN、AUTHORITY_INDEX和TASK_EXECUTION_PROTOCOL；CURRENT读取顶部摘要及当前活动阶段/任务状态块。当前唯一施工计划为 `tasks/implementation/MAB/PLAN.md`（V1.45）；阶段B顺序为B0→B1→B2→B3→B4→B5。B0（B0.1 Owner批准、B0.2 Owner批准、B0.3执行方自检通过并保留边界）已准出；B1已完成并通过执行方自检；B2已完成并通过执行方自检；B3已完成跨层最终一致性复核、38项施工图册继承修订及执行方自检（B3_COMPLETE / CROSS_LAYER_CONSISTENCY_SELF_CHECK_PASS_WITH_LIMITATIONS / B4_READY），当前唯一下一任务为B4｜批次、依赖与回归整合；B3唯一施工图册及其SHA以AUTHORITY_INDEX §5为准。原B3-R独立阶段已取消，其审查责任已分配至B0—B3；阶段C未授权。PDW-00—PDW-06均已正式关闭并完成Owner签收；PDW-06是在PDW-05推进过程中后续增补；PDW-00—PDW-06构成递进设计成果链，PDW-06 R4是唯一当前全平台整合HTML原型，七份专项成果继续承担各自责任。B0严格分为B0.1 PDW最终签发成果审核定稿、B0.2反向核对现行MHKA/适用专业合同并形成差异解决方案报告供Owner审核、B0.3仅按Owner明确批准方案定向修改现有架构/合同文件；三个子阶段依序完成后B0方可准出。原B3-R矩阵/基础核验记录仅作为历史证据；B1—B3依次完成Mapping、差异分类及最终施工图继承修订。Mapping不得成为发现专项遗漏的唯一来源，具体规则见AUTHORITY_INDEX §3.1、§5。

## 1. 权威分工

- **Owner正式裁决、MHKA-00—05、PDW正式签收成果、现行专业合同/工程规范**：分别在各自职责范围内构成设计、产品、专业能力和治理权威；不得混为同一层级，也不得由当前代码或局部报告反向改写。
- **PLAN.md**：唯一施工计划，唯一规定任务顺序、范围、依赖、准入/准出、交付和验收。任何任务安排与PLAN冲突，先暂停并修订PLAN，经Owner授权后再执行。
- **AUTHORITY_INDEX.md**：权威决策与任务输入导航索引，不是新权威，不复制来源全文。它负责把后续任务必须读取的决策来源、章节和实体明确指向。
- **CURRENT.md**：当前状态镜像；不定义施工顺序或授权。
- **TASK_EXECUTION_PROTOCOL.md**：强制任务启动、读取深度、冲突阻断、工程执行和证据记录标准。
- **阶段成果报告/专项正式入口**：承载其职责范围内的正式结论和证据；不得形成平行施工计划。
- **progress.md**：追加式过程证据账；不覆盖历史记录。

## 2. 每次任务强制读取入口

每次任务均从GitHub `main` 最新HEAD开始，随后按下列深度读取五份固定入口，不得依赖上个窗口摘要：

1. 本文件 `AGENTS.md`；
2. `tasks/implementation/MAB/PLAN.md`；
3. `CURRENT.md`顶部状态摘要及当前活动阶段/任务状态块；
4. `tasks/implementation/MAB/AUTHORITY_INDEX.md`；
5. `tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md`。

完成五份入口读取后，必须按AUTHORITY_INDEX中当前任务路线读取原始正式来源指定的完整章节和必要实体。任务未登记输入路线、来源缺失、SHA/版本变化尚未核清或权威相互冲突时，不得开始实质工作；先修复索引/权威文档并记录HOLD。

AGENTS、PLAN、AUTHORITY_INDEX和TASK_EXECUTION_PROTOCOL每次完整读取；CURRENT只读顶部摘要及当前活动阶段/任务状态块。其余全读/定向读规则、原型/代码实体核验方式及任务记录要求，以TASK_EXECUTION_PROTOCOL为准。progress只回查当前任务相关记录，不要求每次通读历史账本。

## 3. 权威来源导航

| 治理域 | 权威文件 | 读取方式 |
|---|---|---|
| 治理、Owner裁决 | `governance/mhka/MHKA-00_Governance_Charter.md` | 按索引指定事项读取原始裁决及承接条款 |
| 核心价值与战略 | `governance/mhka/MHKA-01_Value_and_Strategy.md` | 按任务主题读取相关完整章节 |
| UI/体验设计与施工材料 | `governance/mhka/MHKA-02_Humanistic_Product_and_Experience.md` §11；`specs/experience-ui/README.md` | MHKA-02是上位体验权威；README仅为目录导航和范围登记。`UI_五图前端施工规范_V1.0`原件已在U07 V4资料库交付包中找到，但GitHub main副本缺失，状态为SOURCE_FOUND_IN_LIBRARY / REPO_COPY_MISSING / RESTORE_REQUIRED；按Owner确认，F01—F05原图+V4规范是唯一UI设计/施工权威。不得用CEI-01归档、M1局部施工材料、V0.9.1、U07动作追溯CSV或five-ui.css工程样式代替。 |
| 人文产品、Studio/WATCH/EXP | `governance/mhka/MHKA-02_Humanistic_Product_and_Experience.md` | 按Mapping/决策ID读取相关章节 |
| 知识世界、资产、D/L/G | `governance/mhka/MHKA-03_Knowledge_World_and_Data_Architecture.md` | 按Mapping/合同读取相关章节 |
| Agent、方法、Skill、混合AI | `governance/mhka/MHKA-04_Agent_and_Professional_Capabilities.md` | 按任务涉及能力读取相关章节 |
| 工程、安全与运维 | `governance/mhka/MHKA-05_Software_Engineering_and_Operations.md` | 按任务涉及工程/安全事项读取相关章节 |
| PDW专项 | `tasks/implementation/PDW/`各正式入口及关闭报告 | 以AUTHORITY_INDEX和阶段B Mapping指定章节为准；R4唯一整合HTML必须核验实际实体 |
| 阶段B成果 | 阶段级总报告 `tasks/results/MAB/墨痕_全平台统一工程交接审查与实施基线_20261201_V1.1.md`；B0.2专属报告 `tasks/results/MAB/墨痕_B0.2_MHKA架构与专业合同双向核查及差异解决方案报告_20261202_V1.0.md` | 总报告读取阶段级摘要/状态/导航；B0.2/B0.3必须完整读取专属报告 |

MAB-ENG-01历史交接书仅作为2026-11-02历史材料，效力见AUTHORITY_INDEX §7；ChatGPT资料库副本、旧压缩包和对话附件不构成当前施工权威。

## 4. 文件同步与维护责任

- **PLAN**：仅维护施工路线、任务范围、依赖、阶段门、准入/准出、交付和验收；详细执行标准由稳定文件承载并由PLAN引用。改变上述内容时先修订PLAN。
- **AUTHORITY_INDEX**：每项影响后续任务的正式决策必须有稳定ID、原始来源文件/章节、适用任务和读取范围。来源变化、决策新增或任务输入变化时同步更新；不复制决策全文。
- **AGENTS**：仅维护仓库级权威关系、强制读取顺序和通用执行入口变化。
- **CURRENT**：只维护最新状态、唯一当前断点、阻断和下一动作；注明核验时间、HEAD及未验证范围。只保留一个“当前断点”块，原地替换。
- **专项正式成果**：维护本专业的完整决策、依据和证据；不得为了索引而复制全文。
- **progress**：每次正式任务追加起止HEAD、决策ID、读取来源/章节/SHA、实际变更、测试与自检、提交SHA、HOLD/DEFER及边界。
- **ENGINEERING_HANDOFF_CURRENT.md**：仅在执行平台、宿主或环境交接变化时更新；不作为第二份施工计划。

同一事件影响多份核心文件时，尽量在同一main提交序列内同步并回读。不能同批完成时，在progress标记SYNC_PENDING及未同步文件；同步完成前不得把旧快照当作当前事实。不得复制同一段状态到多份文件，不新增平行进度表。

## 5. 执行边界

- GitHub `main`是现行正式文件、有效版本、施工计划和过程证据的唯一权威位置；不得新建施工分支/PR或并发写入main，具体提交与CI纪律见TASK_EXECUTION_PROTOCOL。
- 设计、代码、CI、隔离验证、线上验证和Owner签收是不同证据层；不得把源码存在、部署READY、原型可操作或历史快照冒充真实运行PASS。
- 不得绕过来源权利、Owner/Project作用域、身份权限、D/L/G、Gate、Registry、Runner或专业合同；不得擅用生产密钥、迁移生产数据、扩大费用或向公众开放。
- 已验证且未受影响的实现与证据直接继承；只重验受合同、代码、数据或环境变化影响的范围。遇到上位规则冲突、循环或不可执行障碍，暂停受影响动作，提交原始条款、失败证据、风险和最小修正建议。

## 6. 按需资料

- `tasks/implementation/MAB/OWNER_WORKING_AGREEMENT.md`：需要确认Owner协作、汇报或本机环境约定时读取；不改变PLAN。
- `tasks/implementation/MAB/ENGINEERING_HANDOFF_CURRENT.md`：仅在执行平台/宿主/环境切换或专用交接时读取。
- `tasks/implementation/MAB/target-diff.csv`：需要定位工程目标与代码路径差异时读取。
- 历史M5交互导航JSON/MD/HTML已停用，不作为AI必读文件、施工依据或状态来源。
