# 墨痕 MoHen｜仓库级权威入口与AI施工规则

> 本文件是所有正式任务的第一层强制入口。每次任务启动、接续、重排及交付前必须完整读取本文件、PLAN、AUTHORITY_INDEX和TASK_EXECUTION_PROTOCOL；CURRENT读取顶部摘要及当前活动阶段/任务状态块。
> **当前权威状态（2026-12-08，优先于本文件后续历史记录）：** 唯一PLAN V1.75；唯一B3施工图V1.17；PDW-00—06及R4为最终产品体验基线；Owner裁决MAB-LIVE-FIRST-01生效，不建设Demo产品。M5→PDW生产能力接续审查已完成，报告为tasks/results/MAB/M5_PDW_Live_First_生产能力接续审查报告_20261208_V1.0.md；M5真实生产能力优先KEEP/ADAPT。STC-06已获Owner授权按Live-first路线实施；2026-12-08 Owner裁决`MAB-LIVE-FIRST-PROD-ACCEPT-01`：不新建LIVE_TEST云端隔离环境，以现有生产库＋Vercel部署作为Owner真实体验入口，当前状态`STC06_PRODUCTION_ACCEPTANCE_ROUTE / IMPLEMENTATION_IN_PROGRESS`。启动口径为「完整库备份与可验证还原证据＋专用真实测试账户＋不触碰既有真实业务数据的操作约束＋跨Owner隔离证明取自既有本地隔离链与CI」；生产RLS/GRANT整改降级为并行独立生产安全任务，不阻断STC-06启动，但仍须单独专业授权。所有历史Demo施工/验收、旧STC06_START_CONDITION_MET、旧LIVE_TEST环境前置和旧批次状态仅作历史记录，不得覆盖上述当前权威状态。生产DB/RLS/GRANT/Storage/Runtime/Provider/部署操作仍须对应专业授权。
当前唯一施工计划为tasks/implementation/MAB/PLAN.md（V1.74）。阶段B V1.1基线已于2026-12-04由Owner正式签署；唯一阶段B总报告在原文件路径连续更新为内容版本V1.2；B3唯一施工图在原文件路径更新为内容版本V1.17（继承HOME/EXP/Studio/Admin/Personal Space/WATCH施工图及C-02—C-05跨面施工合同；回填STC-01全局底座当前实现事实与屏幕参数）。Owner于2026-12-05明确授权MAB-PDW-RETRANSLATION-01：PDW-00—06最终签收成果作为本专项产品体验验收依据，PDW-06 R4作为屏幕级布局/交互基线；该决定不改变MHKA-00—05全局架构权威。HOME、EXP、Studio、Admin、Personal Space、WATCH施工图补全均已完成文档独立审查；不代表相应生产代码实现或产品体验验收通过。Owner于2026-12-05正式下达MAB-STAGE-C-AUTH-02，Stage C新范围已重新授权；STC-00仍为PASS_WITH_LIVE_HOLDS；STC-01原工程建设批次PASS_WITH_LIVE_HOLDS仅对B3 V1.5/PLAN V1.55冻结范围有效。Owner于2026-12-06授权的独立PDW设计基线审查MAB-STC-01-DESIGN-AUDIT-01判定FAIL，正式报告tasks/results/MAB/STC-01_全局底座设计基线符合性专项审查报告_V1.0.md；历史工程批次结论不撤销，但不得据此宣称当前PDW/R4屏幕基线符合性通过。移动导航数量、Footer形态和墨痕入口定位已由Owner于2026-12-06裁决（D-01—D-03）；STC-01第二批定点整改与本地真实浏览器复验已完成，证据层为LOCAL_BROWSER_VERIFIED。Vercel部署内容读回已完成；部署受Vercel Authentication保护，执行方脚本化部署浏览器矩阵、物理真机与真实屏幕阅读器仍NOT_RUN；Owner体验签收已于2026-12-06完成（见下方准出判定）。STC-02独立产品体验验收报告V1.0（tasks/results/MAB/STC-02_施工成果产品体验独立验收报告_V1.0.md）判定FAIL：代码级确认4项P1、3项P2；历史唯一验收地址构建提交c4012b95不含STC-02代码；最新骨架查看Preview b8se95oku由fb2f7a69部署READY且包含STC-02代码提交5f32da2a，但尚未被Owner指定为正式唯一验收地址或完成签收；视觉/交互实测仍NOT_RUN，Owner体验签收未完成。执行方已于2026-12-06在Owner授权的连续自主施工（MAB-STC-02-EXECUTE-01，代码/测试提交`7675c9c3`）中完成STC-01收口与STC-02的4项P1、3项P2整改，并另修复HYD-01（演示模式刷新水合不匹配）、MOB-01（≤767px视角dock与漫游控件被固定主导航覆盖）、CFG-01（未绑定来源策展主题的诚实HOLD）；取得`LOCAL_BROWSER_VERIFIED`＋`PRODUCTION_BUILD_VERIFIED`＋CI证据（`build` run 47622133281 SUCCESS），两份报告分别追加§15/§12复验记录。上述FAIL总判定作为历史基线不撤销；执行方脚本化部署浏览器矩阵、物理真机与真实屏幕阅读器仍NOT_RUN。施工方DEMO_PASS和CI成功不得写成产品体验通过。Owner于2026-12-06以本人登录态在部署`https://mohen-agent-2-0-kak9ly5u6-napoles1.vercel.app`（源`42fa39d1`）上体验并认可HOME/EXP/底座，同次裁决桌面主导航维持四项并在管理员登录后出现「管理」标签、不新增「我的」，并委托执行方核验技术支撑后正式判定STC-01、STC-02通过（`MAB-STC-01-02-GATE-PASS-01`）：**STC-01为PASS_WITH_LIVE_HOLDS（其报告§16）、STC-02为PASS_WITH_LIVE_HOLDS（其报告§14），两者成熟准出达成**；两份报告V1.0 FAIL总判定保留为历史基线、不撤销，Live Runtime/DB/RLS/GRANT/Storage与H-12/H-13/H-18继续HOLD。STC-03冻结门中「STC-01与STC-02均成熟」条件已满足，但**STC-03仍未启动、启动须Owner明确批次启动指令**；STC-03施工图补全本身不构成代码施工授权（其代码施工授权由MAB-STC-03-AUTH-01另行下达）；STC-04 Personal Space施工图已完成独立技术审查（PASS_WITH_HOLDS），Demo/UI达到直接施工深度，Live个人数据仍HOLD；STC-04生产代码NOT_STARTED。STC-05 WATCH及C-02—C-05施工图已完成独立技术审查（PASS_WITH_HOLDS），Demo/UI合同达到直接施工深度；W-02/W-03、W-04真实Storage、C-03/H-13、C-04发布链、C-05/STC-04个人服务和C-06 Runtime分别保持专业HOLD/依赖；STC-05生产代码NOT_STARTED，本轮文档授权不构成代码施工授权。后续STC代码施工、DB/RLS/GRANT/Runtime/部署仍须按PLAN和专业授权门执行。当前施工依据为B3 V1.17/PLAN V1.74；Owner于2026-12-08作出MAB-LIVE-FIRST-01：不建设Demo产品，所有工作面以真实系统能力为目标；允许真实测试账户+隔离LIVE_TEST+少量真实预置数据体验；测试Fixture/Mock仅限自动化测试。M5→PDW生产能力接续审查已完成（报告tasks/results/MAB/M5_PDW_Live_First_生产能力接续审查报告_20261208_V1.0.md）；Owner已授权新STC-06进入Live-first实施准备，当前STC06_AUTHORIZED_TO_START / LIVE_TEST_ENVIRONMENT_HOLD。当前生产库10张业务表RLS未启用，禁止直接发放测试账户；先建立/核实安全隔离LIVE_TEST环境。旧STC06_START_CONDITION_MET不再有效。 上述Stage C历史记录中关于Demo/UI完整体验、Demo PASS和Live后续接入的描述仅作为历史施工记录保留，已被MAB-LIVE-FIRST-01及PLAN V1.74/B3 V1.17整体取代，不再作为当前施工/验收要求。2026-12-08起按PLAN V1.74及B3 V1.17 §11.7.2—§11.7.9执行STC-04个人域G1—G3：G1 Principal/Account映射、G2 PersonalDataGrant及追加式审计、G3个人保存/专题集/札记/标签数据模型与API已在本地隔离环境完成（提交`eacaf9d3`、`42e49b05`），证据层`LOCAL_ISOLATED_DB_VERIFIED`；生产迁移、生产RLS/GRANT、HTTP层Live个人数据E2E与`watch_sessions`扩展（STC-05 W-02/W-03）仍NOT_RUN/HOLD，三项产品语义（札记绑定范围、Grant粒度/期限、专题集跨类型）仍未由Owner签认，按保守行为执行。生产只读核验发现10张业务表RLS未启用（清单见CURRENT.md §2及B3 V1.17 §18.3）、public.explore_sessions和public.watch_sessions开启RLS但无行策略、watch_sessions缺Owner/Revision，Personal/Identity相关Schema尚未形成；另有20个mutable search_path函数及12组重复宽松策略告警。H-18仍PARTIAL/BLOCKED_REAL_DATA；全局MoHen Host未接入真实任务事件；Personal Live和WATCH进度Live保持HOLD。所有技术审查和合同补齐由执行方承担，不得要求Owner替代专业技术审查。

## 1. 权威分工

- **Owner正式裁决、MHKA-00—05、MHKA-02授权下位体验合同及现行专业合同/工程规范**：分别在各自职责范围内构成治理、系统/产品语义、详细体验和专业技术约束权威。全局产品语义仍由MHKA-02及唯一详细体验合同`specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md`掌管；但MAB-PDW-RETRANSLATION-01是Owner于2026-12-05作出的任务级例外：本专项及Owner后续另行授权的修订STC范围，以PDW-00—06最终签收成果作为产品体验验收依据、PDW-06 R4作为屏幕级基线。该例外不改变MHKA全局架构权威，技术合同不得静默缩减PDW体验。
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

完成五份入口读取后，必须按AUTHORITY_INDEX中当前任务路线读取原始正式来源指定的完整章节和必要实体。 工程执行工具/环境流程另须遵循 `.agents/skills/mohen-dev-continuation/SKILL.md`（canonical v0.2.1）及其 `references/task-tool-environment-map.json`；该Skill只规定执行方法，不取代本文件、MHKA或PLAN的权威。任务未登记输入路线、来源缺失、SHA/版本变化尚未核清或权威相互冲突时，不得开始实质工作；先修复索引/权威文档并记录HOLD。

AGENTS、PLAN、AUTHORITY_INDEX和TASK_EXECUTION_PROTOCOL每次完整读取；CURRENT只读顶部摘要及当前活动阶段/任务状态块。其余全读/定向读规则、原型/代码实体核验方式及任务记录要求，以TASK_EXECUTION_PROTOCOL为准。progress只回查当前任务相关记录，不要求每次通读历史账本。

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
| 阶段B成果 | 阶段级总报告 `tasks/results/MAB/墨痕_全平台统一工程交接审查与实施基线_20261201_V1.1.md`（当前内容版本V1.2，V1.1 Owner签署历史保留）；B0.2专属报告 `tasks/results/MAB/墨痕_B0.2_MHKA架构与专业合同双向核查及差异解决方案报告_20261202_V1.0.md` | 总报告读取阶段级摘要/状态/导航；B0.2/B0.3必须完整读取专属报告 |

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
