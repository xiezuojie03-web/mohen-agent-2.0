# 墨痕 MoHen｜仓库级权威入口与AI施工规则

> 本文件是所有正式任务的第一层强制入口。STC-06本地接手按§2首段执行。其余任务每个新执行窗口启动时，完整读取本文件、根目录CAPABILITY_STATUS.md、PLAN、AUTHORITY_INDEX和TASK_EXECUTION_PROTOCOL一次；CURRENT读取顶部摘要及当前活动阶段/任务状态块。CAPABILITY_STATUS.md是能力状态必读项，判断"是否已解决/是否具备/是否问Owner"先读它，先于progress与历史HOLD清单。同一窗口连续分批执行时，以文件Blob SHA为复用依据：先核对main HEAD及入口文件SHA，未变化则沿用本窗口已读取内容，不重复全文读取；SHA变化时只重读受影响文件及相关章节，权威关系或施工范围变化时再完整复核。

## 1. 权威分工

**能力状态必读（判断"是否已解决/是否具备/是否问Owner"的第一入口）：** 根目录 `CAPABILITY_STATUS.md` 是"墨痕当前具备哪些能力、哪些条件已解决"的唯一权威快照。任何执行窗口在判断某能力是否已解决、是否具备、是否需要提交Owner之前，必须先读本文件，先于progress和历史HOLD清单；禁止把其中§1已验证能力、§2已决策事项当缺口重复提出。STC-06本地专用入口同样适用（与§2首段并行读取）。

**最高组织原则：** 墨痕长期按Owner单人运作；同一真实自然人/账户可兼任多个身份、管理角色和岗位，但岗位、Grant、账户分别定义、授权和审计，管理岗位可多项并存。不得要求虚构第二自然人或第二账户；此原则不豁免作品作者自审限制、专业Gate及适用法律/合同明确要求的外部/双人控制。MAB项目内部质量复核按AI辅助独立技术复核+Owner最终验收执行，不得冒充自然人Reviewer。具体规范以MHKA-00 §1.1为最高依据。

- **Owner正式裁决、MHKA-00—05、MHKA-02授权下位体验合同及现行专业合同/工程规范**：分别在各自职责范围内构成治理、系统/产品语义、详细体验和专业技术约束权威。全局产品语义仍由MHKA-02及唯一详细体验合同`specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md`掌管；但MAB-PDW-RETRANSLATION-01是Owner于2026-12-05作出的任务级例外：本专项及Owner后续另行授权的修订STC范围，以PDW-00—06最终签收成果作为产品体验验收依据、PDW-06 R4作为屏幕级基线。该例外不改变MHKA全局架构权威，技术合同不得静默缩减PDW体验。
- **PLAN.md**：唯一施工计划，唯一规定任务顺序、范围、依赖、准入/准出、交付和验收。任何任务安排与PLAN冲突，先暂停并修订PLAN，经Owner授权后再执行。
- **AUTHORITY_INDEX.md**：权威决策与任务输入导航索引，不是新权威，不复制来源全文。它负责把后续任务必须读取的决策来源、章节和实体明确指向。
- **CURRENT.md**：当前状态镜像；不定义施工顺序或授权。
- **TASK_EXECUTION_PROTOCOL.md**：强制任务启动、读取深度、冲突阻断、工程执行和证据记录标准。
- **阶段成果报告/专项正式入口**：承载其职责范围内的正式结论和证据；不得形成平行施工计划。
- **progress.md**：追加式过程证据账；不覆盖历史记录。

## 2. 每个执行窗口的入口读取与批次复用

**STC-06本地专用入口优先适用**（PLAN §4.2 STC06-HANDOFF-01）。Owner另行启动本地后，首次取 `tasks/results/MAB/STC-06/README.md`、Batch-00，并并行读取根目录 `CAPABILITY_STATUS.md`（能力状态权威快照，防止把已解决能力/已决策事项当缺口重复提出）。按该README做一次增量差异同步，按根目录 CURRENT.md 唯一断点和原卡依赖续办，按 PLAN §3.4 执行四次体验，09转10及19转20前须 Owner 本人验收通过，授权查工作协议§6。**STC-06必须严格遵循PLAN §3.4与README公布的唯一Batch顺序：同一时刻只施工一张Batch，当前卡整卡准出后才能进入下一张；当前卡必验项真实受阻且整卡不能准出时，完成本卡其余可执行动作后停止全部后续Batch，不得跳卡或跨Batch并行。** 后续窗口按本地断点只读当前卡、直接适用条款、目标代码与必要回执；判断能力是否已解决时回读 `CAPABILITY_STATUS.md`。免除下文及执行协议中每窗通读四件套、每批远程查验与逐批推送要求。已核对的本地基线加本地变更用于连续执行，正式写回main前仍须核对远端HEAD、目标Blob与冲突。§1及§4—5的权威分工、安全与证据边界继续适用。

其他任务每个新执行窗口从GitHub `main` 最新HEAD开始，建立一次权威入口快照：

1. 完整读取本文件、根目录`CAPABILITY_STATUS.md`、`tasks/implementation/MAB/PLAN.md`、`tasks/implementation/MAB/AUTHORITY_INDEX.md`、`tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md`；读取根目录`CURRENT.md`顶部摘要和当前活动任务块。`CAPABILITY_STATUS.md`是能力状态必读项，不得省略或以摘要替代。
2. 记录六份入口文件的Blob SHA（含`CAPABILITY_STATUS.md`）、PLAN版本、CURRENT核验HEAD及窗口起始HEAD。
3. 同一窗口内每个新批次只检查最新HEAD和相关文件Blob SHA；未变化的入口内容直接复用，不重复全文读取。文件变化时按TASK_EXECUTION_PROTOCOL定向重读；AGENTS、PLAN权威关系或施工范围变化时必须完整复核受影响文件。
4. 每批按AUTHORITY_INDEX读取本批能力ID对应的策略表行、承接矩阵行、B3稳定条款/Mapping、专业合同完整适用条款及当前main相关代码/测试证据。不得将共享证据复用扩大为跨能力推定。
5. CURRENT每批读取顶部摘要和当前任务块；progress只查本批能力ID、直接依赖和最近一次断点，不通读历史账本。

不得依赖旧窗口摘要中的HEAD/SHA；不得因为HEAD前进就机械重读所有未变化文件。来源SHA变化、Owner裁决变化、专业合同变化或发现权威冲突时，必须重读受影响范围并记录触发原因。

## 3. 权威来源导航

| 治理域 | 权威文件 | 读取方式 |
|---|---|---|
| 治理、Owner裁决 | `governance/mhka/MHKA-00_Governance_Charter.md` | 按索引指定事项读取原始裁决及承接条款 |
| 核心价值与战略 | `governance/mhka/MHKA-01_Value_and_Strategy.md` | 按任务主题读取相关完整章节 |
| 产品体验与详细UI/UX规范 | 全局仍由`governance/mhka/MHKA-02_Humanistic_Product_and_Experience.md`及其唯一授权下位合同`specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md`掌管；MAB-PDW-RETRANSLATION-01为任务级Owner授权 | 本专项及后续另行授权的修订STC范围，以PDW-00—06最终签收成果作为产品体验验收依据、PDW-06 R4作为屏幕级布局/交互基线；不改变MHKA全局架构权威，技术合同不得静默缩减体验。 |
| 人文产品、Studio/WATCH/EXP | `governance/mhka/MHKA-02_Humanistic_Product_and_Experience.md` | 按Mapping/决策ID读取相关章节 |
| 知识世界、资产、D/L/G | `governance/mhka/MHKA-03_Knowledge_World_and_Data_Architecture.md` | 按Mapping/合同读取相关章节 |
| Agent、方法、Skill、混合AI | `governance/mhka/MHKA-04_Agent_and_Professional_Capabilities.md` | 按任务涉及能力读取相关章节 |
| 工程、安全与运维 | `governance/mhka/MHKA-05_Software_Engineering_and_Operations.md` | 按任务涉及工程/安全事项读取相关章节 |
| PDW设计来源 | `tasks/implementation/PDW/唯一设计初稿交付包/` | 全局层级仍保留为签收来源/历史证据；在MAB-PDW-RETRANSLATION-01授权范围内，PDW-00—06最终签收成果是产品体验验收依据，R4是屏幕级基线；不要求回读PDW过程文件 |
| 阶段B成果 | 阶段级总报告 `tasks/results/MAB/墨痕_全平台统一工程交接审查与实施基线_20261201_V1.1.md`（当前内容版本V1.13，V1.1 Owner签署历史保留）；B0.2专属报告 `tasks/results/MAB/墨痕_B0.2_MHKA架构与专业合同双向核查及差异解决方案报告_20261202_V1.0.md` | 总报告读取阶段级摘要/状态/导航；B0.2/B0.3必须完整读取专属报告 |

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

- 跨开发工具接续按需定位 `.agents/skills/mohen-dev-continuation/SKILL.md`，仅用于已授权的工程任务。STC-06 本地读取与同步适用§2首段。

- `tasks/implementation/MAB/OWNER_WORKING_AGREEMENT.md`：需要确认Owner协作、汇报或本机环境约定时读取；不改变PLAN。其§6记录Owner已明确事项与持续专项授权（线上生产闭环体验目标，及真实环境只读核验/测试账户/备份还原哈希/迁移/RLS-GRANT/Provider费用/部署的持续授权及STC06-HOST-20261222全局Host接入既有M5 Runtime的范围与生效点）——执行方据此推进，不再逐次询问体验层级或授权范围；但仍保留该节不豁免的底线与Owner保留权事项。
- `tasks/implementation/MAB/ENGINEERING_HANDOFF_CURRENT.md`：仅在执行平台/宿主/环境切换或专用交接时读取。
- `tasks/implementation/MAB/target-diff.csv`：需要定位工程目标与代码路径差异时读取。
- 历史M5交互导航JSON/MD/HTML已停用，不作为AI必读文件、施工依据或状态来源。
