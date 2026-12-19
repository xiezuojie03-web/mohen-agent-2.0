# MAB第五步第二阶段｜WP-G1-04 ResearchTask状态与D链失败恢复共享对象定点整改依据报告

版本：V1.0｜日期：2026-12-19（UTC+8）
仓库/分支：xiezuojie03-web/mohen-agent-2.0 / main
编制基线HEAD：f0e452ffd545b41747944e07fa50b3ce630676a1
唯一施工计划：tasks/implementation/MAB/PLAN.md V6.18 §4.2—§4.3
工作包：WP-G1-04
所属对象组：G1｜Studio研究/导演/作品修订/资产
原专业责任：STC-03
任务性质：工程定点整改依据编制；不实施代码、数据库、权限、Runtime或部署施工。

## 1. 结论摘要

**WP-G1-04工程定点整改依据已形成，状态为BASIS_READY_WITH_LIMITATIONS。**

本包以ResearchTask状态、Checkpoint、ResearchEvent及D00—D05既有阶段恢复调用链为共享对象，主项关联：

- STD-008｜项目暂停/继续/停止
- DLG-008｜失败回到责任阶段

STD-R15｜研究暂停、继续和补证作为交叉引用：其任务暂停/继续部分与本包共享ResearchTask状态和恢复链；新增证据、AssetRevision版本关联和补证前后结果对照，留待后续Source/Asset工作包统一处理，不在本包重复建立Asset整改依据。

本包不新增设计依据。B3 V1.42 §11.5.11.3 B、§11.5.11.4及§11.5.11.7已明确研究事件、真实回执、暂停/恢复、失败回退、用户决定和D/L/G独立资格边界。当前问题属于用户暂停/停止入口缺失、系统HOLD与用户暂停语义混淆、阶段失败责任导航不完整及恢复证据链不充分。

## 2. 能力边界与共享对象

| 能力 | 本包处理 | 边界 |
|---|---|---|
| STD-008 | 主项 | 用户主动PAUSE/STOP、继续资格、非破坏性终态和可见状态 |
| DLG-008 | 主项 | D00—D05失败原因到责任阶段、补正动作、Gate/依赖重验和受控恢复 |
| STD-R15 | 交叉引用 | 暂停/继续与本包共用；补证材料/AssetRevision/原结论关联留待Source/Asset工作包 |
| STD-B01/B04/B06 | 继承 | WP-G1-03已形成依据，不重复 |
| STD-B02 | 排除 | Live Host授权P1-02/E-04未获准，不接入全局Host |
| STD-B03 | 排除 | Source/Attachment来源选择与原件获取另包 |

共享真源必须保持：

- public.research_tasks：ResearchTask身份、系统状态和checkpoint。
- public.research_events：追加式任务/阶段事件。
- study_asset_receipts及现有Receipt：预算、工具调用、Checkpoint和不确定结果对账。
- control.production_runs及既有D00—D05运行对象：精确生产Run。
- control.gate_audits / qualification_current：独立G0—G5资格。
- 既有resume journal、Runner和唯一Registry。

不得新建第二ResearchTask、第二Runner/Registry、并行失败表或独立恢复服务。

## 3. 权威设计依据核验

### 3.1 B3已有要求

B3 V1.42 §11.5.11.3 B明确：

1. 研究事件按真实时间顺序呈现；五节点进度摘要不能冒充事件历史。
2. 明确显示当前阻断项、待用户决定事项及最后一次真实回执。
3. 用户可决定继续研究、补充来源、暂停/停止或接受当前证据边界进入认识。
4. 每次动作显示对象、版本、回执、原因和下一步；没有Receipt不得显示完成。
5. 来源、权利、预算、Registry/Job/Gate/Runner、回执不确定等阻断须区分显示，不能将系统HOLD误作用户主动暂停。
6. 允许回委托修改范围或留在研究补证；U1必须由用户独立确认，暂停/停止不确认U1。

B3 §11.5.11.4明确研究任务、ResearchEvent、Checkpoint、D00—D05、Gate及既有resume入口；§11.5.11.7要求接入真实Event/Receipt时间线、来源/证据状态和异常恢复。

### 3.2 无需新增设计

现有设计足以区分用户PAUSED、用户STOPPED/CANCELLED、系统HOLD、BLOCKED、UNKNOWN和真实COMPLETED；也足以要求D00—D05按各阶段Gate与依赖逐段恢复。

本包不新增状态机设计，不改变项目生命周期，不将用户暂停/停止变成专业Gate，不改变预算退款政策。

## 4. 当前main工程事实与差异

### 4.1 用户暂停/继续/停止

当前main源码：

| 工程落点 | 当前Blob SHA | 已核验事实 |
|---|---|---|
| apps/web/app/studio/StudioWorkbench.tsx | 68369dce2026a6d193e994c1450b97eb5f8b9007 | UI提供“继续研究”和受限的“补跑一次问题理解”；明确显示当前工作面没有独立暂停/停止入口 |
| apps/web/app/api/studio/research-tasks/[id]/resume/route.ts | 888a91a9211c00ef780db2b4dc89206d20c937a9 | 只允许status=hold的任务进入resume；额外预算需授权；未知费用/Receipt要求先对账 |
| apps/web/lib/studio-research.ts | f0cdf9f3537be2b035af1b469ffbae58a1333a29 | resumeResearchTask校验checkpoint、预算、未结算Receipt、项目/Owner和CAS；仅特定HOLD原因和可恢复步骤可续跑 |
| supabase/migrations/202610280920_research_tasks.sql | 1facb2b48a7bc5c22eb72acd17d32f5f6e930d60 | research_tasks.status枚举只有created/running/hold/done；没有独立paused/stopped/failed状态 |

**差异：**

- UI的PAUSED标签是体验状态枚举，不证明数据库有用户暂停状态。
- 当前任务status=hold同时承载预算、前置资格、回执不确定等系统阻断；不能把所有hold都显示成用户暂停。
- 没有独立用户暂停、停止入口及其Actor/时间/原因/任务版本回执。
- STOPPED/CANCELLED不得映射成done，也不得继续resume；任务历史、Brief、原件和已有回执不得删除。
- 外部Provider/Runner已有进行中调用时，不得假称可强制取消；必须等待既有调用/Receipt对账，未确定时保持UNKNOWN/HOLD。

### 4.2 DLG-008｜失败回到责任阶段

当前main源码：

- apps/web/app/api/studio/research-tasks/[id]/production/route.ts Blob 178c077363a5a2b86b86186e800d012658d04f6f。
- apps/web/lib/studio-research.ts Blob f0cdf9f3537be2b035af1b469ffbae58a1333a29。
- StudioWorkbench Blob 68369dce2026a6d193e994c1450b97eb5f8b9007。

已存在能力：

1. D00—D05每次只推进一个阶段，阶段之间有独立Gate/一次性授权。
2. production Route要求真实Owner Session、ResearchTask归属、Project绑定、已核验原件和精确页码。
3. 续跑需携带既有production_run_id及from_stage，不能只凭客户端声称阶段PASS。
4. GET production读取当前独立Gate资格，计算同一Run可恢复的下一阶段；读取失败默认不提供续跑。
5. resumeResearchTask按Checkpoint、预算、Receipt、前置资格和CAS限制续跑；execution_uncertain/receipt_uncertain先对账，不能盲目重放。

**差异：**

- 已有HOLD原因、阶段事件、Checkpoint及部分恢复服务，但没有统一的失败原因→责任阶段→用户可执行补正动作→重新核验→恢复回执投影。
- D03/D04/D05核心依赖未实现、Gate不匹配或资格缺失时，用户仍可能只看到HOLD，缺少对应的责任阶段导航和可执行下一步。
- 现有阶段恢复接口不等于所有阶段失败都具备完整用户修复流程；代码路径存在不等于生产恢复已验证。
- 不得把系统HOLD自动转换成用户PAUSED，不得跨Stage跳转，不得绕过G0—G5或重复执行已结算步骤。

## 5. 工程定点整改依据

| 整改项 | 现状/差异 | 目标与完成判据 | 原专业责任 |
|---|---|---|---|
| G1-04-A｜用户主动暂停 | 无独立暂停动作，系统hold与用户暂停混用 | 在安全Checkpoint边界接受Owner/Session主动PAUSE；用既有checkpoint/event记录Actor、时间、原因及原任务身份；刷新后仍可识别用户暂停 | STC-03 |
| G1-04-B｜用户停止 | 无独立停止动作/终态回执 | 用户明确STOP后进入非破坏性终态；保留Task/Brief/Asset/Receipt/历史；不可继续resume；不自动删除或退款 | STC-03 |
| G1-04-C｜恢复资格 | resume仅接受部分HOLD原因，用户暂停语义未独立 | 继续必须恢复同一Task/Checkpoint/Run；重验Owner/Project、预算、Receipt、CAS和必要Gate；STOPPED拒绝恢复；未知调用先对账 | STC-03 |
| G1-04-D｜失败责任阶段导航 | 有阶段HOLD/Checkpoint/部分Gate checker，但缺统一责任/修复入口 | 每个失败显示精确Run、Stage、Gate、失败原因、责任专业、可执行补正/不可操作原因及重新核验条件 | STC-03 |
| G1-04-E｜阶段恢复 | D00—D05逐段恢复入口存在，但部分核心依赖缺失时只能持续HOLD | 仅在当前Gate/依赖/权利/预算/Receipt全部满足后恢复精确下一阶段；幂等、不可越级、不可重复结算；恢复结果有真实Receipt | STC-03；STC-06集成验收 |

### 5.1 最小实现边界

- 复用research_tasks.checkpoint、research_events、study_asset_receipts、ProductionRun、GateAudit、qualification_current和既有resume journal。
- 不新增research_tasks状态列/枚举；用户PAUSED/STOPPED语义在既有checkpoint与追加事件中明确记录，并由服务端API拒绝非法迁移。
- 系统HOLD继续表达预算、前置条件、资格、Receipt/执行不确定等阻断；不能被用户PAUSE覆盖。
- PAUSE只允许在可安全暂停的Checkpoint边界；有外部操作进行中时先核验/对账，不能承诺强制取消。
- STOPPED/CANCELLED为非破坏性终态；保留全部研究材料、历史事件和回执，不自动退款，不允许恢复为原任务继续运行。
- DLG-008恢复必须绑定精确Run/Stage/Checkpoint，先重新核验当前Gate、来源权利、预算、未结算Receipt和前置依赖；只允许按原合同推进下一阶段。
- 所有不确定外部调用先进入对账；不盲目重放、不额外花费、不跨Stage跳转。

### 5.2 依赖

- 上游：真实Owner/Project/Task、来源/原件/权利、Checkpoint和既有预算/Receipt。
- 同包：用户PAUSE/STOP动作、状态原因、阶段失败责任映射、恢复资格及事件/回执。
- 下游：既有D00—D05 Runner/Registry、Gate和生产回执。
- 交叉引用：STD-R15补证AssetRevision及原研究结论版本关联留待Source/Asset工作包。
- 专业责任：STC-03；STC-06承担后续全平台集成与真实恢复验收。

## 6. 验收判据

1. 同一真实Owner/Project/Task下，PAUSE、系统HOLD、BLOCKED、UNKNOWN和COMPLETED明确区分。
2. 用户PAUSE有明确动作、Actor、时间、原因、精确Task/Checkpoint引用及真实事件回执；刷新后状态一致。
3. 系统HOLD不能被PAUSE覆盖；预算、权限、Gate或Receipt阻断仍按原合同显示。
4. STOPPED/CANCELLED保留Task、Brief、Asset、Checkpoint、Event和Receipt；不得误报done，不允许resume，不自动删除/退款。
5. 外部调用进行中或Receipt不确定时，不能宣称暂停/停止已完成；须对账并显示UNKNOWN/HOLD。
6. DLG-008每个失败原因映射到真实责任Stage、Run、Gate、缺失依赖、补正动作和恢复条件；不能补正时明确显示责任和解锁条件。
7. D00—D05恢复仅推进精确下一Stage；Gate/权利/预算/Receipt/Checkpoint/CAS任何一项不满足均失败关闭。
8. 幂等重放不产生重复Run、重复费用或重复Receipt；不同请求竞争时按原CAS/幂等合同处理。
9. 不新增Runner、Registry、失败表、任务引擎或平行恢复服务；不绕过G0—G5。

## 7. 证据限制与Owner边界

- **E2E：NOT_VERIFIED。** 本轮未用真实Owner账户执行PAUSE、STOP、HOLD恢复、D03/D04/D05失败补正或D00—D05完整恢复。
- **生产数据/权限：NOT_RECHECKED。** 本轮只读当前main源码、Migration和既有策略记录；未重新读取Supabase生产数据、RLS/GRANT、Gate/Receipt当前状态或Runtime。
- **生产运行快照：** B3及第三步历史报告中的ProductionRun数量/状态仅为历史快照；不得推断当前Run已恢复或当前Gate已通过。
- **预算/外部调用：NOT_RUN。** 本轮未触发Provider、Runner或任何生产费用。
- **Owner决定：** 本包按非破坏性STOPPED/CANCELLED、保留历史、不自动退款编制，无需新增Owner产品决策。若后续要求删除数据、取消已发生外部副作用或改变退款/预算政策，必须另行提交Owner决定。
- **G229 G_HOLD_RETAINED、A_G=G待核实及既有NOT_VERIFIED/HOLD继续保留。**

## 8. 策略总表与任务登记

- 当前308项策略总表Blob SHA：8c1fff38ab6f3100313ac20e60cb1adcdc72babb。
- 本包不改变STD-008、DLG-008、STD-R15的既有分类、工程差异或策略，不新增能力ID，不重做32项能力全量审计。
- 策略总表没有独立第二阶段WP执行状态字段；工作包状态由本报告、progress.md和CURRENT.md同步记录。
- 本包不修改策略CSV；保持其唯一职责为308项能力分类与处理策略登记。

## 9. 工作包结论与下一任务

**WP-G1-04：BASIS_READY_WITH_LIMITATIONS。**

- 已形成STD-008与DLG-008共享ResearchTask/Checkpoint/Event/D00—D05恢复对象链的工程定点整改依据。
- STD-R15任务暂停/继续部分交叉引用；补证材料/AssetRevision关联不在本包关闭。
- 无需新增B3设计依据；无新增Owner产品决策。
- 真实运行、生产权限、Gate/Receipt和恢复E2E限制全部保留。
- 未实施代码、数据库、Schema/Migration、权限、Provider、Runtime或部署施工。

**下一项有效任务：** G1内Source/Attachment/Asset共享对象链最小工作包核定，优先核对STD-B03、STD-R01、STD-R10、STD-R12、STD-R13、STD-R14、STD-R16及STD-R15补证材料部分；按真实Repository/API/AssetRevision/权利调用链拆分最小工作包，不把来源发现、原件获取、权利核验、资产保存和证据补充混成一个未经证明的统一服务。

本报告不代表G1整体完成、G2整体完成或第二阶段准出。