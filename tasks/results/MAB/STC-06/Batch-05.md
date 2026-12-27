# 05｜Studio 委托、启动与知识缺口

STC-03。00 后处理委托。任务读取与恢复依赖 01，真实执行身份依赖 02。沿用同一 Project/Root。STD-002/003/004 继承项目入口、阶段和舞台导航，只验证关联路径。

**本卡依赖**　委托编辑可独立。真实启动依赖01/02与04公共接口，本卡核已有合法材料引用与缺料状态，06负责正式获取、登记和读取。缺少本卡必需的真实输入不得以模拟材料准出。

**主责能力（17）**　AST-001 STD-001 STD-002 STD-003 STD-004 STD-006 STD-007 STD-B01 STD-B02 STD-B04 STD-B05 STD-B06 STD-R01 STD-R04 STD-R05 STD-R06 STD-R14

**[已有实现与余项](README.md#reuse)**　沿用当前项目、Studio确认启动、任务查询与预算对账。先回读余额与旧任务，不再创建同一委托或重复扣费。缺口按实际确认、恢复或下游资格分开。

**整卡准出**　Studio接入本人项目。验证自然语言澄清、结构化范围、知识缺口、预算、明确U0、单次启动、事件回读和断点恢复。未确认、改约束与重试分别验证。 未知费用或运行结果先对账。仅登记前明确拒绝可释放。不得重复启动或借旧确认。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

- **预算不变量（05）。** studio-research.ts 首次拒绝和遗留对账共用明确登记前拒绝判据。核验同任务、调用、工具、阶段和终态，排除已登记、结算及并发变化。空 run_id 加 hold 不足以释放。超时、production_start_uncertain、登记或回执不明、畸形标识保持预留并查证。验证零费与有费、明确拒绝只释放一次、重复/并发对账、已结算与未知不释放，核对余额和审计一致。

## 本卡施工速查

**动工边界**　原保留、继承或补证范围 STD-003 STD-004 STD-001 STD-002 STD-006 STD-007 STD-B02。[按本卡筛准入](Sources.md#scope-filter)，后续明确授权仅覆盖对应动作；未列项也须核原限制。

**同一委托重试**　先变更范围，旧确认不得启动。以新 Brief 明确确认 U0，模拟写入成功但客户端断线，先查同一请求回执，重试后核 Project、Root 和任务均未重复生成。点击生成、切页或未确认的预填均不能当 U0。

先核下表对应的现有回执，仍有差额才动工。左列定位原范围、代码与验收，右列核设计增量、限制和明细。中列是重点用例，整卡准出仍覆盖全部适用项。按 [专业合同索引](Sources.md#contracts) 取对应条款。

| 工作包 | 核差动作与预期结果 | 设计与明细 |
|---|---|---|
| [WP-G1-03](#wp-g1-03-scope) · 委托 | 自然语言澄清后锁定 Brief 版本，明确 U0 只生成一组 Project/Root。改约束须重新确认，未知结果先查回执。 | [API §12](../../../../specs/API_TOOL_CONTRACT.md) · [专业能力 §KAD6.2](../../../../specs/AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT.md) · [逐项验法](#wp-g1-03-delta) |
| [WP-G1-06](#wp-g1-06-scope) · 研究计划 | 给同一问题分别提供足够和不足的合法材料，核 R04 计划、缺口及补料后状态。无预算或来源许可不得启动受控执行。 | [专业能力 §KAD6.2](../../../../specs/AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT.md) · [API §12](../../../../specs/API_TOOL_CONTRACT.md) · [逐项验法](#wp-g1-06-delta) |

## WP-G1-03 · REV-G1-03-01

**A18现行增量**：同卡末节 “A18 WP-G1-03 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g1-03-scope"></a>

**施工承接**　主核 12 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 继承核差｜STD-001 STD-002 STD-003 STD-004
- 核补充范围｜STD-007
- 定点整改｜AST-001 STD-006 STD-B01 STD-B02 STD-B04 STD-B05 STD-B06

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- STD-001 STD-002 STD-003 STD-004 STD-006 STD-007｜S-01/02，固定本人项目和Root，在五阶段切换只保留一座舞台与一个Host。重开读回真实进展，错项目拒读。04供适配合同。
- STD-B02 STD-B05 AST-001｜S-01，追问只补缺失字段，确认绑定不可变委托版本。编辑后旧确认失效，重放同次确认不多建委托资产。

**原整改与关联范围**　STD-B01 STD-B04 STD-B06

- 依据见 B3 S-01@1365+6431/S-02@1375+6444、§11.5.3。
- 定位 `apps/web/app/studio/StudioWorkbench.tsx` → `apps/web/app/api/studio/research-tasks/route.ts` → `apps/web/lib/studio-research.ts` → `supabase/migrations/202610280920_research_tasks.sql`
- 搜索 `createResearchTask` L122。
- 回归原缺陷，防止本地文字提前确认和研究在回执前启动。让结构化 Brief、约束和精确修订进入请求指纹与快照。用户明确提交并取得持久化 U0 回执后才启动研究。
- **验收**　刷新可回读同一 Brief/Task，重复点击只启动一次，改约束使旧确认失效。拒绝、超时或未确认均不得启动。
- [整改原件](../MAB_第五步第二阶段WP-G1-03本阶段必做事项复核与第三批闭环报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G1-03_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G1-06

**A18现行增量**：同卡末节 “A18 WP-G1-06 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g1-06-scope"></a>

**施工承接**　主核 5 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 定点整改｜STD-R01 STD-R04 STD-R05 STD-R06 STD-R14

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- STD-R04 STD-R05 STD-R06｜S-03/M5-02，按缺口回读研究计划、内外协作边界、阶段与任务事件。拒绝外发时不调用外部服务；断线重连后不得重复扣费。R04的节点回执不授权外部执行；R06状态归一只限既有任务与事件。

**原整改与关联范围**　STD-R01 STD-R14

- 依据见 B3 S-03@1385+6457、M5-01@6717。
- 定位 `apps/web/lib/mohen-agent/knowledge-routing.mjs` → `apps/web/lib/mohen-agent/retrieve.ts` → `apps/web/lib/mohen-agent/retrieve-formal.ts` → `apps/web/app/api/studio/research-read/route.ts` → `apps/web/lib/studio-research-read.ts`
- 搜索 `planStudioKnowledgeRoute` L12。
- 补独立只读检索及结构化缺口投影。区分合格 G5/L5 与 Owner/Project 范围 G0—G4，复用路由、事件和检查点。
- **验收**　命中合格版本可追溯且不重复生产。缺口显示阶段、原因和下一动作。越权不泄露命中，跨 Project 低层复用未证保持受限。
- [整改原件](../MAB_第五步第二阶段WP-G1-06本阶段必做事项复核与第六批闭环报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G1-06_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-02。

## A18审计后现行工程定点依据（W6b；原卡承接增量）

本节承接唯一综合审计§12.14—12.15及原308策略表a18_现行字段，原WP/主责/顺序、已验正证与准入纪律不变。下列精确单元按原责任落位，每ID仅此一主记录，其余为配合/共享、保留或检验，不是新施工计划或根因计数。若有冲突，仅按现行正式专业合同、A17收窄、真实差额核定。先看本卡直接适用段和原角色/授权。原旧实现状态只作形成时证据。

<a id="wp-g1-03-delta"></a>

### A18 WP-G1-03 定点工程依据

**现行主核：12项。** STD-003 STD-004 STD-001 STD-002 STD-006 STD-007 STD-B01 STD-B02 STD-B04 STD-B05 STD-B06 AST-001 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W2a AGENT_PRO KAD6.2、API §12，U0明确多轮澄清/确认同一Brief、未知回执对账、真实Project/Root与来源Context；W2b2 U1用户认定，真实研究snapshot。C07/C08目标接收按W3a原资格门，其他源端配合。

<details>
<summary>展开 WP-G1-03 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接12条；不是12个新工程任务）**：

- **RC-REVIEW-19**（原E5；配合WP-G1-08/WP-G1G2-02/WP-G3-01）：同普通member、同Project/Root/Task/Work/Revision研究→创作→审核发布消费真实连续验收未达到；验法：整改及合法来源/资格/角色获准后走同谱系，不拼不同项目；阶段3-5 NOT_RUN；U1工程另列。
- **WP-G1-03-S6-01**（原D2候选）：多轮澄清、Brief跨Root关联修订和未知回执恢复缺可操作规则；验法：定义同任务澄清/修订/约束保存及跨Root规则，保留既有不可变Brief边界；A17 D2范围限定：已有明确结构化Brief、U0与回执；尚缺跨重载未知提交恢复/同Task澄清和明确新委托的具体状态；补可操作用户决策规则，不能用文本同义去重；现行W2a §12.5 / AGENT_PRO KAD6.2 / Protocol §11.8.4 / 仅补精确委托/恢复、计划、源/Reader绑定；原已明确义务保留E。
- **WP-G1-03-S6-02**（原E3待精确合同）：Host只提交prompt、缺已明确的结构化默认/约束确认；澄清维持原任务语义不足；验法：按已授权Brief字段和确认约束回读同Task，未定合同先补；A17 E3已明确：Host仅prompt缺结构化默认/约束显示与确认，和已明确Brief/回执义务直接对应；Agent理解不得当作用户确认。
- **WP-G1-03-S6-03**（原E2/E3）：未知提交回执重试可产生重复Project；状态投影与真实任务不一致风险（既有QA证据）；验法：同一幂等键重复提交映射唯一任务，未知回执先查再重试，真实状态一致。
- **AST-001-S6-01**（原E3/E5）：E3/E5；验法：区分普通提纲与正式Brief，原U0确认/版本关联及Task真源保留；新修订仅经有权确认并回读Task/Receipt，取消/恢复与跨入口验证。
- **S01-FINAL-03**（原E5候选；配合WP-G4-04）：多轮澄清打开Host但同任务持久承接未证；验法：原任务自然语言澄清、决策及Receipt持久关联；若确认未接则E3；A17 E5＋既有澄清E：同任务持久澄清/答复纠正为明确义务，已实测问题未显示；实际刷新多轮待真实验收。
- **S01-FINAL-04**（原E5）：Brief历史比较/还原/同task重绑未证，已证指纹失效保留；验法：同一task精确旧/新Brief版本与确认失效/恢复、幂等。
- **S01-FINAL-02**（原E1/E3）：Studio U1证据接受仅本地state，无Live持久回执；验法：同Project/Root/Task记录接受对象/证据版本、Receipt，刷新/拒绝/撤回一致；不以Demo Gate代替。
- **S01-FINAL-09**（原CORRECTION；配合WP-G7-02/WP-G1-05）：G1-03已含B02/B05，B03归G1-05；验法：主包定位不等旅程完整。
- **S02-FINAL-08**（原CORRECTION；配合WP-G7-02/WP-G1-05）：S02两直STD002/R02；STD008归S03；验法：不改变直接边。
- **S03-FINAL-01**（原POS；配合WP-G7-02/WP-G1-05）：S03 64直接13唯一WP及已有责任类别；验法：只证明责任追溯不提产品PASS。
- **S03-FINAL-09**（原RELATION；配合WP-G7-02/WP-G1-05）：S03 41上下文非直边，ADM013/015 EXP023保留；验法：不晋直不派新任务。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：C07-C08-S6-INDEX-01→WP-G4-03；C06-F03.a→WP-G4-03；RC-REVIEW-14→WP-G4-05；A-01-finding-4→WP-G1G2-02；A-02-finding-4.a→WP-G1G2-02；G05-FINAL-07→WP-G4-04；G04-FINAL-08→WP-G4-04。

**历史问题现行处置**（先读每行首句，原记录仅用于定位，不以旧状态开工）：
- MH-A04-E1-001 父项只引用子项，05只实施本卡获准委托动作。 原记录（仅追溯） · PARENT_NO_DUPLICATE：只保留父ID，具备施工条件的缺口按实际动作/Route和既有责任单元登记；验收：父级下所有子项有具体action_id、代码路径、API/DB证据和独立关闭条件；父级不再重复计算；源S01-FINAL-02/A-01-finding-2.a.

**API原逐ID核验入口**（同一服务只做一次；源handler兼容、真实角色/对象/负例；未准入不运行）：
- API-040 GET /api/studio/tasks（P/E5）：listResearchTasks(session.uid)，本人；S-01/G-05；任务列表、版本、恢复；原动作 API-040→FA-009-01。 [查路由](../../../../apps/web/app/api/studio/tasks/route.ts)
- API-041 GET /api/studio/works（P/E5）：本人listWorks+project_id UUID校验，保留Owner路径；S-02/S-04；真实跨主、项目绑定；原动作 API-041→FA-004-01。 [查路由](../../../../apps/web/app/api/studio/works/route.ts)
- API-045 GET /api/studio/works/:id/stages（P/E5）：额外Owner及真实任务/导演来源绑定；S-01/S-03/S-04；真实精确回执；原动作 API-045→FA-012-02。 [查路由](../../../../apps/web/app/api/studio/works/[id]/stages/route.ts)
- API-046 GET /api/studio/works/:id/status（P/E5）：委托stages回读，Owner及材料守卫继承，最新数组次序须核；S-04/AST-011；不另建状态；原动作 API-046→FA-012-01。 [查路由](../../../../apps/web/app/api/studio/works/[id]/status/route.ts)
- API-067 POST /api/studio/research-tasks（P/E3/E5）：结构化Brief、project_id/幂等；已有U0局部，与Envelope、多轮/预算错误相关；S-01/MOH-006/009/010；同项目/任务；原动作 API-067→FA-013-01。 [查路由](../../../../apps/web/app/api/studio/research-tasks/route.ts)

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-004-01 打开Studio创建/继续项目 [P/E3/E5]：S-01/S-02/XWK-003、AST-001；不自动建任务；关联API-041。
- FA-009-01 查看我的任务进度 [SCOPE/P]：G-04/S-01/C-06，按HOME当前合法上下文；不重复任务系统；关联API-040。
- FA-012-01 查看四步创作真实状态轴 [SCOPE_CORRECTED]：体验§5.1/STD-003/S-01，以五阶段/回退验收；关联API-046。
- FA-012-02 选择状态节点看实际产物 [P/E3]：STD-003/004/S-01/S-04，精确对象非阶段标签；关联API-045。
- FA-013-01 发送自然语言研究委托 [P/E3]：S-01/MOH-006/010/STD-R15，普通member未证；关联API-067。

</details>

[回到 WP-G1-03 施工范围与验收](#wp-g1-03-scope) · [统一准出](README.md#card-close)

<a id="wp-g1-06-delta"></a>

### A18 WP-G1-06 定点工程依据

**现行主核：5项。** STD-R05 STD-R01 STD-R04 STD-R06 STD-R14 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W2a R04具体plan/执行与缺口；原WP-G1-06 §3—6已有补料/缺口规则，分类/闭合/真实合法检索E定点，用户/Project/预算/Provider门独立，不重复整套研究。

<details>
<summary>展开 WP-G1-06 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接5条；不是5个新工程任务）**：

- **WP-G1-06-S6-01**（原D2）：R04子任务计划、依赖及阶段状态施工约束不足；验法：定义计划子任务、依赖、产出和失败/恢复；现行W2a §12.5 / AGENT_PRO KAD6.2 / Protocol §11.8.4 / 仅补精确委托/恢复、计划、源/Reader绑定；原已明确义务保留E。
- **WP-G1-06-S6-02**（原D2/E3待分）：Gap只按类别/非空证据关闭；READ_BACK未生成DECISION_GAP；decision.gaps聚合丢失来源；验法：明确关闭、重开、撤销及证据来源/回读；已明确检查补实现；A17 E3/E5现行设计已明；撤D候选：精确缺口条件+对象/Revision+新证据/资格/权利，关闭重开记录Actor、时间及前后状态已定义；现类别/非空关闭、READ_BACK/DECISION_GAP缺路、来源聚合丢失是工程；现行A17 §11.6.5/独立候选裁定；现有权威不重复 / A17撤D候选；原WP G1-06 C/D 已定义逐缺口关闭/重开，当前类别和证据读取为E3/E5。
- **WP-G1-06-S6-03**（原E3待精确合同）：R01合法正式检索阶段与上下文/结果回执、R06角色阶段恢复未贯穿，区分Provider安全门；验法：合法范围内同任务检索、状态恢复和缺证回执；权限/Provider不扩大；A17 E3已明义务＋Provider HOLD：已有合法检索scope及回执、跨Project L0—L4未证；角色恢复按G1-04既有合同，Provider不得未经授权外发。
- **RC-REVIEW-39.a**（原E2）：understand/polish未检查local_only，发现路径已限制；验法：本地限制的输入不得外发，所有实际入口明确输入边界和失败回执；不推已外泄。
- **RC-REVIEW-39.b**（原E2）：Provider错误null被吞并按正常settle，失败计账异常；验法：真实错误有失败回执、正确usage/estimate/成本状态，重放不重复扣；独立local_only。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：DLG-003-S6-01→WP-G1-05；S03-FINAL-02→WP-G7-05。

**API原逐ID核验入口**（同一服务只做一次；源handler兼容、真实角色/对象/负例；未准入不运行）：
- API-074 POST /api/studio/works/:id/narration-suggestions（P/HOLD）：外部无auth helper拒绝，带delegation有Grant；不误判未授权产生调用；M5-02/S-04；授权/预算/事实护栏；原动作 API-074→FA-026-02。 [查路由](../../../../apps/web/app/api/studio/works/[id]/narration-suggestions/route.ts)

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-026-02 请求AI优化旁白 [P/HOLD]：M5-02/API074/S-04，真实事实护栏与明确确认；关联API-074。

</details>

[回到 WP-G1-06 施工范围与验收](#wp-g1-06-scope) · [统一准出](README.md#card-close)
