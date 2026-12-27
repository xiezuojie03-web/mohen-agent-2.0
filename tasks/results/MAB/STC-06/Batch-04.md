# 04｜全局导航、唯一墨痕与消息

STC-01负责唯一Host与适配，STC-03负责既有M5任务服务，STC-00保障运行身份和发布，STC-06完成接线与集成验证。P1-02/E-04 按工作协议§6的 STC06-HOST-20261222 在Owner另行启动本地后执行，STD-B02 同受Runtime门约束。只联查所涉01/02/03/05动作。

**本卡依赖**　公共壳、适配合同与导航可先做。按01/02核已有真实任务与公共接口。05接入委托，其他工作面在各卡完成接线。04不等待后卡新页面，不免公共 Host 的必验项。

**主责能力（39）**　AST-013 GL-001 GL-002 GL-003 GL-004 GL-005 GL-006 GL-007 GL-008 GL-009 GL-010 GL-011 GL-012 GL-013 GL-016 GL-017 GL-018 KNO-007 MOH-001 MOH-002 MOH-003 MOH-004 MOH-006 MOH-007 MOH-008 MOH-009 MOH-010 MOH-011 MOH-012 MOH-013 MOH-014 MOH-015 MOH-016 MOH-017 MOH-018 MOH-019 MOH-020 XWK-012 XWK-019

**[已有实现与余项](README.md#reuse)**　继承单Host、导航、M5任务事件及回执接线和已测R4视口。按页面补对象、允许动作、确认、拒绝与恢复，六面订阅不能当六面真实执行。

**整卡准出**　一次建唯一Host、输入确认、意图、订阅、历史、恢复、反馈和适配合同。核桌面与窄屏、搜索与通知、断线、撤权。10供偏好，05/09/10/13/14/16各接本面合法对象与动作，20合验C-06。 缺业务对象只挂对应接线。公共机制可分项验，六面未通不得报全局通过。GL-013依原准入限制核验，不改变注册模式。禁止凭焦点代授权或硬编码项目。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## 本卡施工速查

**动工边界**　MOH-002/007 和 GL-018 的设计补齐不自动开放新会话、摘要或字号工程。P1-02/E-04 按已生效的具体动作范围执行，不对全组外推。原 A 线设计范围 GL-018 KNO-007 MOH-007 MOH-002 MOH-015 MOH-017 MOH-016 MOH-020。原保留、继承或补证范围 GL-001 GL-008 GL-009 GL-013 GL-016 GL-017 GL-005 MOH-003 MOH-004 MOH-006 MOH-008 MOH-009 MOH-010 MOH-011 MOH-012 MOH-014 MOH-019 AST-013。[按本卡筛准入](Sources.md#scope-filter)，后续明确授权仅覆盖对应动作；未列项也须核原限制。

**区分可测行为与新增权限**　沿全局 §10 分别测现有应用字号档和浏览器 200% 缩放。未提供的应用档记未执行，GL-018 仍不授权新建字号功能。缩放、折叠与返回不得多建 Host、丢失草稿或重复发起任务。真实读屏、键盘和触屏分别取证，不能互代。

先核下表对应的现有回执，仍有差额才动工。左列定位原范围、代码与验收，右列核设计增量、限制和明细。中列是重点用例，整卡准出仍覆盖全部适用项。按 [专业合同索引](Sources.md#contracts) 取对应条款。

| 工作包 | 核差动作与预期结果 | 设计与明细 |
|---|---|---|
| [WP-G4-04](#wp-g4-04-scope) · 伙伴 | 从当前焦点确认一次任务，断线重连按同一回执恢复。换会话或撤权不得串读摘要。只交 Host 合同，各业务卡接线。 | [伙伴 §9](../../../../specs/AGENT_CONTRACT.md) · [情境 §11](../../../../specs/EXPERIENCE_CONTRACT.md) · [API §14](../../../../specs/API_TOOL_CONTRACT.md) · [逐项验法](#wp-g4-04-delta) |
| [WP-G4-05](#wp-g4-05-scope) · 导航 | 切工作面与岗位后核唯一入口及焦点恢复，窄屏、200% 和键盘路径留实测。隐藏菜单不能代替服务端拒绝。 | [全局 §10](../../../../tasks/implementation/PDW/唯一设计初稿交付包/技术规范/全局底座/全局体验底座与墨痕行为技术规范_V1.1.md) · [权限 §12](../../../../specs/SECURITY_ACCESS_CONTRACT.md) · [逐项验法](#wp-g4-05-delta) |
| [WP-G4-06](#wp-g4-06-scope) · 搜索通知 | API-031 按资格分页，下一页不得重复或泄露失效项。API-021 核合法 slug、缺文404和超长ID 400，联查调用者空态。 | [API §11](../../../../specs/API_TOOL_CONTRACT.md) · [全局 §10](../../../../tasks/implementation/PDW/唯一设计初稿交付包/技术规范/全局底座/全局体验底座与墨痕行为技术规范_V1.1.md) · [逐项验法](#wp-g4-06-delta) |

## WP-G4-05 · REV-G4-05-01 至 06

**A18现行增量**：同卡末节 “A18 WP-G4-05 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g4-05-scope"></a>

**施工承接**　主核 9 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 继承核差｜GL-001
- 核补充范围｜GL-013 GL-018
- 定点整改｜GL-002 GL-004 GL-010 GL-011 GL-012
- 追溯不增项｜GL-016

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- GL-013 GL-016｜G-03，等级申请与登录分开，核原路返回焦点和拒绝回退。GL-013受限时只限制相应申请及C-07，禁止擅改注册策略。

**原整改与关联范围**　GL-001 GL-002 GL-004 GL-010 GL-011 GL-012 GL-018

- 依据见 B3 G-01@256+6261/G-03@283+6287/G-06@328+6326。
- 定位 `apps/web/app/layout.tsx` → `apps/web/app/components/GlobalNav.tsx` → `apps/web/app/components/MobilePrimaryNav.tsx` → `apps/web/app/api/session/me/route.ts` → `apps/web/app/register/page.tsx` → `apps/web/app/api/auth/logout/route.ts`
- 搜索 `refreshSession` L60。
- 核导航装配、账户状态与可选邀请码。复用 users.status，不展示 ProductLevel，不改变注册模式。登出按真实撤销开关及迁移结果呈现。补平板紧凑导航，验证既有缩放行为。GL-018字号放大仅按B3 §2.3保留设计，本卡不授权新增字号功能。
- **验收**　桌面、平板、手机仅一套有效导航，移动五项、Admin 可见性与服务授权分开。100%—200% 缩放无失焦或遮挡，登出失败不报全端撤销。
- [整改原件](../MAB_第五步第二阶段WP-G4-05_GlobalNavigationAccountSession定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G4-05_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G4-04 · REV-G4-04-01 至 06

**A18现行增量**：同卡末节 “A18 WP-G4-04 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g4-04-scope"></a>

**施工承接**　主核 25 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 继承核差｜MOH-001 MOH-003 MOH-004
- 先核设计｜KNO-007
- 核补充范围｜MOH-002 MOH-007 MOH-015 MOH-016 MOH-017 MOH-020
- 定点整改｜AST-013 GL-003 GL-017 MOH-006 MOH-008 MOH-010 MOH-011 MOH-012 MOH-014 MOH-019 XWK-012 XWK-019
- 追溯不增项｜MOH-009 MOH-013 MOH-018

**复用**　MOH-014 ← [WP-G7-05](Batch-02.md#wp-g7-05-scope)。共享证据按动作引用。

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- MOH-001 MOH-002 MOH-003 MOH-004 MOH-019｜G-04，核唯一宿主、展开收起、并列尺寸与小屏降级。切面不得另起会话或改写舞台对象，重复挂载须检出。
- MOH-006 MOH-007 MOH-008 MOH-009 MOH-013 MOH-014｜G-05/C-06，各面适配器只交最小合法情境，逐面核焦点版本、交接、刷新和撤权清理。02供运行身份，目标面重验，不能将情境当授权。
- MOH-010 MOH-011 MOH-012 MOH-018 MOH-020 XWK-019｜G-04/05，意图不明先澄清，再预览和显式确认。核采纳、忽略、失败恢复与重试幂等，拒绝或未确认无业务写入。
- MOH-015 MOH-016 MOH-017 AST-013 KNO-007｜M5-02，区分提示偏好、会话、同意反馈资产和运行记录。核同主体任务事件回放与换号清理。反馈不得推定同意，AST-013按复核限制，L6仅核设计缺口，禁止新建第二事件账。

**原整改与关联范围**　GL-003 GL-017 XWK-012

- 依据见 B3 G-04@299+6300/G-05@312+6313、C-06@3145+6704、§13.6.1。
- 定位 `apps/web/app/lib/mohen/host-context.tsx` → `apps/web/app/components/MohenHost.tsx` → `apps/web/app/lib/mohen/adapter-contract.ts` → `apps/web/app/lib/mohen/host-state.ts` → `apps/web/lib/studio-research.ts`
- 搜索 `MohenHost` L44。
- **先验证一次真实委托。** 由可信Session绑定本人和新测试Project/Root，从Studio页面全局墨痕输入研究问题，经既有委托预览和U0明确确认后调用原ResearchTask。拒绝、未确认、超时不得误启动，提交结果未知先按幂等键查询，重试不得重复建任务或计费。沿用Registry、Runner、Provider及专业Gate。01负责服务端任务鉴权，05负责启动与材料缺口。
- **回到原面板看结果。** 逐事件关联同一Task，显示真实进度、失败原因、可执行下一步和可回读结果。区分Delegation和ExecutionReceipt，按Checkpoint恢复。仅收到请求、显示任务号或显示等待均不算执行成功。核验刷新、断网重连、暂停/停止和失败恢复，停止后不得自动重启。
- **扩至六面。** HOME主题与选中卡、EXP对象与焦点、Studio项目与任务、Admin获准队列对象、WATCH精确作品修订与章节、Personal本人获准对象，分别经现有适配器提交最小合法情境。每面实测一次允许的协作和拒绝路径。切面清理旧订阅，只保留同一任务的一份有效订阅，进入目标面重新鉴权。不得把返回锚点当授权或在各面无条件启动研究。
- **验收**　对齐页面输入与真实输出、服务端事件、执行回执、持久结果和恢复点。补注销、换账号、跨主、撤权、断连反例，清除无权私有投影，失败明确显示未发送或未完成。按G-04、G-05、C-06分别留证。首条任务通过后继续六面，未接通须修复，禁止Demo代发或以单面通过申报全局完成。
- [整改原件](../MAB_第五步第二阶段WP-G4-04_GlobalHostContextSession连续性定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G4-04_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G4-06 · REV-G4-06-01 至 03

**A18现行增量**：同卡末节 “A18 WP-G4-06 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g4-06-scope"></a>

**施工承接**　主核 5 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 定点整改｜GL-006 GL-007 GL-008 GL-009
- 仅核生产证据｜GL-005

**原整改与关联范围**　GL-005 GL-006 GL-007 GL-008 GL-009

- 依据见 B3 G-07@335+6339。
- 定位 `apps/web/app/components/GlobalNav.tsx` → `apps/web/app/api/search/route.ts` → `apps/web/app/api/notifications/route.ts` → `packages/data-access/src/notification-repository.mjs`
- 搜索 `runSearch` L159、`openNotify` L177。
- 保留本人通知、已读与 API。补搜索空、错误、降级状态和通知 cursor 续页、面板重试。GL-005 按原范围补生产检索证据。
- **验收**　空结果与超时显示不同。续页不漏不重，重试保留已有项，换账户不串读，通知点击重新鉴权。
- [整改原件](../MAB_第五步第二阶段WP-G4-06_GlobalSearch与Notification定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G4-06_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-01、R-07。

## A18审计后现行工程定点依据（W6b；原卡承接增量）

本节承接唯一综合审计§12.14—12.15及原308策略表a18_现行字段，原WP/主责/顺序、已验正证与准入纪律不变。下列精确单元按原责任落位，每ID仅此一主记录，其余为配合/共享、保留或检验，不是新施工计划或根因计数。若有冲突，仅按现行正式专业合同、A17收窄、真实差额核定。先看本卡直接适用段和原角色/授权。原旧实现状态只作形成时证据。

<a id="wp-g4-04-delta"></a>

### A18 WP-G4-04 定点工程依据

**现行主核：25项。** GL-003 GL-017 KNO-007 MOH-001 MOH-003 MOH-004 MOH-007 MOH-002 MOH-006 MOH-008 MOH-009 MOH-010 MOH-011 MOH-012 MOH-013 MOH-014 MOH-015 MOH-017 MOH-019 MOH-016 MOH-018 MOH-020 AST-013 XWK-012 XWK-019 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W3a AGENT §9、EXPERIENCE §11、API §14：独立会话/摘要/信号/建议及真实Host/Envelope/L6，P1-02/E04已有授权仅在正式本地启动时生效；唯一Host与Studio真实窄链不重做，五面无合法Project拒绝正确。

<details>
<summary>展开 WP-G4-04 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接63条；不是63个新工程任务）**：

- **RC-SHARED-03.b**（原E3；配合WP-G4-03/WP-G5-04/WP-G3-05/WP-G5-02）：源Adapter、目标接受、可信最小Agent投影与Live持久交接未贯通；验法：按已明确合同分别构造/持久/验证/目标重鉴权/Agent投影；保留单向局部证据，不混Demo；依前项补设计。 **现行定点纠偏：** 共享鉴权/精确Envelope与C01独立目标Focus责任；不得把源缺卡合并吞并目标差额。
- **RC-SHARED-03.a**（原D3候选）：Live Envelope精确字段、身份/rightsRefs/qualificationRefs、Receipt/Checkpoint状态与跨面义务未完全明确；验法：明确各源/目标/精确对象/状态/失败/回执/验收，不让工程自行发明字段；A17 D3有限增量＋E3既有义务：通用Envelope/TaskReceipt字段、状态及鉴权已明，撤全局字段未定义假设；仅缺具体方向源/目标落点、持久绑定及跨面接受/恢复责任映射时补D，已明字段丢失E；现行W3a §12.8 / AGENT §9 / EXPERIENCE §11.1—2 / API §14 / 具体会话、摘要/信号/建议、真实Envelope/L6与任务回执已补；五面缺合法Project拒绝正确。
- **RC-REVIEW-23.a**（原E3候选；配合WP-G1-04）：全局Host五面合法同任务情境未接；无ProjectRef正确拒绝；验法：只接已有授权情境/动作，明确精确Project/Task绑定和可追溯结果；未授权保持HOLD；A17 E3限定＋HOLD：五面合法同Task承接与已有合法动作投影接线归E；无ProjectRef且无授权正确拒绝，不扩大Live授权。
- **RC-REVIEW-23.b**（原E5；配合WP-G1-04）：同任务跨面精确返回、断网/重连显示及恢复独立未验；验法：同Task正确断连/重连不重复调用，明确错误与恢复原状态；Studio已证重载不复跑。
- **MOH-006-S6-01**（原E3_LIVE_HOST_TO_M5_ENVELOPE_DROPPED） · 验法：确认前后及发往 M5 的请求均保留最小版本化 Envelope、精确对象/来源/证据引用、用途、范围与 ReturnAnchor。不得信任客户端的授权声明。
- **MOH-006-S6-02**（原E1_BRIEF_AND_TASK_SNAPSHOT_CONTEXT_NOT_PERSISTED） · 验法：只在已有 Brief、Task、Checkpoint 中保存服务端验证过的最少引用及快照版本。用 Receipt 反查原情境及任务谱系。
- **MOH-006-S6-03**（原E3_SERVER_CONTEXT_REVALIDATION_NOT_POSSIBLE_FROM_REQUEST） · 验法：服务端派生 Principal，逐 TypedRef@Revision 核来源、证据、权利、资格、用途、范围及撤权。过期、越权、冲突应拒绝或按合同返回 UNKNOWN，不能继续执行。
- **MOH-006-S6-05**（原E5_CROSS_WORKFACE_AND_PERMISSION_VERIFICATION_NOT_RUN） · 验法：在六面适用路径用同一 Project/Root/Task 实测精确引用、来源、证据、用途、范围及刷新返回。换主、过期、旧版、撤权和禁止对象分别测。
- **MOH-009-S6-01**（原E1_FOCUS_OBJECT_REFS_NOT_PERSISTED） · 验法：在已有 Brief/Task 快照中记录核验后的焦点、精确修订、来源证据及 ContextVersion。按回执与重开结果核同一对象同一版。
- **MOH-009-S6-02**（原E3_HOST_TO_M5_FOCUS_REFS_NOT_TRANSMITTED） · 验法：用户确认到 Envelope 全程保留焦点。进入 Agent 前服务端重验主体、Owner、版本状态、来源、权利、用途与撤权。
- **MOH-009-S6-03**（原E5_FOCUS_ACCURACY_AND_AUTHORIZATION_JOURNEY_NOT_RUN） · 验法：六面浏览器实测焦点及修订，覆盖跨主、旧版、过期、撤权、Demo 混入 Live 和无权 Personal 引用。
- **MOH-008-S6-01**（原E5_REAL_BROWSER_ADAPTER_AND_TASK_SUBSCRIPTION_NOT_VERIFIED） · 验法：六面切焦点、项目及修订后重取 getContext，核 TypedRef、ReturnAnchor 及同一 LiveTaskStore 到唯一 Host 的订阅。空动作安全，EXP 建议须本人确认，Demo 引用不转正，Personal 无引用不补造。MOH-001 卸载另测。
- **MOH-013-S6-01**（原E1/E3；配合WP-G3-05/WP-G3-04）：E1/E3；验法：六面适用授权源触发最小TypedRef@Rev、来源证据、ReturnAnchor；目标重验Session/ACL/purpose/scope/rights/qualification/撤权后回读交接接收或失败回执；精确回源；无权、陈旧、失效拒绝。C-03已验证窄链不重建，历史准入HOLD未自动解除。
- **MOH-013-S6-02**（原E5）：E5；验法：整改后按各已准入工作面交接、目标权限重核、刷新、撤权、精确同版本返回做正负证据；不以Demo充当实测。
- **MOH-014-S6-01**（原E1/E3；配合WP-G6-04/WP-G1-04）：E1/E3；验法：以原源域Checkpoint和真实Receipt恢复精确工作面/对象@Rev/焦点/返回锚点；刷新/重新认证/断线后重核源资格，READY/BLOCKED和失败解释；EXP/STUDIO Personal来源未准入继续拒绝，不重复建设Resume。
- **MOH-014-S6-02**（原E5）：E5；验法：整改后同一源、同身份、精确版本与撤权/错版/换身份负例；不以已有WATCH/JOURNEY替代其他工作面。
- **XWK-012-S6-01**（原E3/E5）：E3/E5；验法：C-06/G-04/G-05统一单Host，按MOH-006/012/013/014共享整改，从获准六面源发起/重验/恢复同对象任务，非法/过期/跨主/错版拒绝；不重建Task。
- **A-01-finding-1.a**（原E3）：ADM-029 32过期/未知委托仍被投影为等待Agent；验法：按真实委托过期/未知状态从等待队列降级或路由对账，不能误归活跃；区别68陈旧Run。
- **MOH-018-S6-01**（原E3）：E3；验法：事件读失败保留最后有效事实并显示缺失/陈旧/可重试，终态也须明确解释；区分权限、Hold、Provider、未知提交对账、恢复条件；仅服务端许可展示后续动作；输入/任务/回执归属不可混淆。
- **MOH-018-S6-02**（原E5）：E5；验法：整改后实测status成功/events失败、终态失败、HOLD、断线恢复、跨主拒绝/未知提交同幂等回读；不将未证历史触发判通过。
- **XWK-019-S6-01**（原E3/E5）：E3/E5；验法：共用MOH-018事件失败/未知回执对账/G05语义，显示部分历史、拒非法缓存、幂等恢复、原场景返回，验收真实跨面断线/撤权/错版；不造回执。
- **G04-FINAL-04.a**（原E2候选；配合WP-G1-04）：同任务offline/online UI异常，不能抹去重载正证；验法：依据已有断线合同核offline/online状态、失败/重新连接显示；断线不重复模型调用；当前仅已有异常证据不外推；A17 E2静态候选/E5：同任务offline/online投影失败应明确状态，已有刷新恢复窄证不重跑；具体浏览器竞态留本地复验。
- **G04-FINAL-03.a**（原D2/D3）：MOH-016真实提示生命周期缺触发条件/去重/投递/撤销、失败规则；验法：明确用户/情境/精确对象/提醒状态及验收；不把AccountPreference当提醒；现行W3a §12.8 / AGENT §9 / EXPERIENCE §11.1—2 / API §14 / 具体会话、摘要/信号/建议、真实Envelope/L6与任务回执已补；五面缺合法Project拒绝正确。
- **G04-FINAL-03.b**（原E1候选）：Live Hint生成/投递缺、Demo-only；待上一设计约束；验法：仅对批准触发生成真实提示并幂等投递、拒绝/失效；不假造提示；A17 E3既有PD03消费义务＋D剩余提示生命周期：Live提示缺；已明确的audio/proactive/type开关真实消费者与账号隔离不等所有触发规则都已明。新主动提示去重/再次触发生命周期先D，不能延误已有偏好消费的精确工程。
- **MOH-016-S6-01**（原D2/D3）：D2/D3【仅同一实施子句引用G04-FINAL-03.a→WP-G4-04，保留独立验收】；验法：定义可核候选、事件/证据/原因/有效期、抑制/去重/再次提示条件、临时覆盖与必送达分离、投递/失败回执及持久化边界；不擅定所有Hint写库，不重复偏好Store；现行W3a §12.8 / AGENT §9 / EXPERIENCE §11.1—2 / API §14 / 具体会话、摘要/信号/建议、真实Envelope/L6与任务回执已补；五面缺合法Project拒绝正确。
- **MOH-016-S6-02**（原E3/E5）：E3/E5；验法：真实Live触发按偏好/权限/相关性/频率/去重，在静音与勿扰条件下分别验证普通提示、必送达、撤权、过期和恢复；未运行保留。
- **MOH-002-S6-01**（原D2_D3_GLOBAL_CONVERSATION_SESSION_MESSAGE_CONTRACT_MISSING） · 验法：按 AGENT §9、情境 §11、API §14 核会话所有权、字段及状态，逐操作核 CAS/幂等、持久真源、删除传播、保留与审计分离。验冲突、失败及越权无写入。
- **WP-G4-04-S6-01**（原D2候选）：PD07连续协作会话历史的对象/持久/恢复合同未完整；与全局任务回执独立【仅同一实施子句引用MOH-002-S6-01→WP-G4-04，保留独立验收】；验法：明确历史主键、恢复范围、权限和状态；冻结具体责任；现行W3a §12.8 / AGENT §9 / EXPERIENCE §11.1—2 / API §14 / 具体会话、摘要/信号/建议、真实Envelope/L6与任务回执已补；五面缺合法Project拒绝正确。
- **MOH-017-S6-01**（原D2/D3）：D2/D3【仅同一实施子句引用MOH-002-S6-01→WP-G4-04，保留独立验收】；验法：唯一ConversationSession/Message真源与用户/工作上下文范围、分页追加/恢复/删除传播/保留及审计隔离、授权引用，现有Studio会话表等价性评估；NULL Owner旧行隔离，禁止猜测归属；现行W3a §12.8 / AGENT §9 / EXPERIENCE §11.1—2 / API §14 / 具体会话、摘要/信号/建议、真实Envelope/L6与任务回执已补；五面缺合法Project拒绝正确。
- **MOH-002-S6-02**（原PARTIAL_LIVE_M5_RESEARCH_TASK_NOT_GENERAL_CONVERSATION） · 验法：同步快问与异步 M5 分流，只有已获准的显式引用可把任务回执关联到会话。一个伙伴，任务与会话各用原真源。
- **MOH-002-S6-03**（原EXISTING_CONVERSATIONS_DATA_OWNER_AND_DELETE_LIMIT）：EXISTING_CONVERSATIONS_DATA_OWNER_AND_DELETE_LIMIT；验法：No NULL-owner history is surfaced; each session/message is Principal/Project scoped; owner-only read/write/delete/retention behavior and event/audit separation are tested; deletion propagates to authorized projections without erasing governance/security audit.。
- **MOH-002-S6-04**（原E5_STALE_E2E_SPEC_AND_NO_MULTI_TURN_JOURNEY） · 验法：更新失效规格并实际运行浏览器，分别测快问、异步研究、持久会话、回执关联、刷新重登、分页、删除保留、跨项目拒绝与跨设备同步。
- **MOH-017-S6-02**（原E5）：E5；验法：按补齐的设计验收账号级独立历史、分页、恢复、删除、跨Project/跨Owner拒绝；真实TaskReceipt不是历史记录。
- **MOH-007-S6-01**（原D2_D3_VERSIONED_SUMMARY_CONTRACT_MISSING）：D2_D3_VERSIONED_SUMMARY_CONTRACT_MISSING；验法：施工级 design contract covers fields, state machine, actor/authority, scope, permissions, version/CAS, idempotency, receipts, persistence, conflicts, expiry, revocation, offline/denial and cross-surface acceptance.；现行W3a §12.8 / AGENT §9 / EXPERIENCE §11.1—2 / API §14 / 具体会话、摘要/信号/建议、真实Envelope/L6与任务回执已补；五面缺合法Project拒绝正确。
- **WP-G4-04-S6-02**（原D2候选）：PD04可确认的上下文摘要缺精确字段、确认与失效约束【仅同一实施子句引用MOH-007-S6-01→WP-G4-04，保留独立验收】；验法：明确上下文摘要/确认/来源范围及失效，方可实施；现行W3a §12.8 / AGENT §9 / EXPERIENCE §11.1—2 / API §14 / 具体会话、摘要/信号/建议、真实Envelope/L6与任务回执已补；五面缺合法Project拒绝正确。
- **MOH-007-S6-02**（原E3_PARTIAL_USER_VISIBLE_CONTEXT_PROJECTION） · 验法：逐摘要字段展示来源、可信度、范围、对象及修订；来源不可用、过期或冲突时不得显示已确认。
- **MOH-007-S6-03**（原HOLD_LIVE_AGENT_RUNTIME_NOT_CONNECTED） · 验法：仅在获准后由服务端核会话、主体、项目、权利、资格及用途，用户可确认、改正或拒绝候选摘要。回读版本与回执，仅已确认且仍获准字段进入后续上下文。
- **MOH-007-S6-04**（原RELATION_CORRECTED）：§10.6.378现行母表WP-G4-04主责包含MOH-007；G05跨切并不变成单包独占；验法：A single existing primary WP or explicit split responsibilities are evidenced by formal scope, exact SR, contract clause and acceptance owner; no new WP or silent denominator change.。 **现行定点纠偏：** §10.6.378现行母表WP-G4-04主责包含MOH-007；G05跨切并不变成单包独占。
- **MOH-001-S6-01**（原E_ENGINEERING_LIFECYCLE_AND_CONTEXT_FRESHNESS） · 验法：每面只留一个活动 Adapter。切出卸载旧订阅，返回重取当前项目、作品版、研究任务或管理选中项，迟到回调无效。实跑 Studio/Admin 重入与六面唯一 Host，保留 Owner/Grant 校验及 Demo 隔离，不新增并行对象、接口或权限。
- **MOH-019-S6-01**（原E3）：E3；验法：保持唯一Host/Task源、按实际任务身份显式受控切换并校验Owner/Project、切换前后旧回执语义不变、重入口取得新Adapter、新旧异步回包不能串任务；多任务/六面切换真实E2E。不得静默覆盖正在执行的旧任务。
- **MOH-011-S6-01**（原E1_LIVE_PROPOSAL_AND_DECISION_RECORDS_MISSING） · 验法：Proposal 和用户决定分开持久化。按建议版本、会话、主体、事件、幂等键、预期版本、授权引用及时间核提交回执与恢复。
- **MOH-011-S6-02**（原E3_AGENT_PROPOSAL_OUTPUT_NOT_CONNECTED_TO_LIVE_HOST） · 验法：展示带来源、证据、影响、期限及版本的 Proposal，区别于任务确认。分别测接受、拒绝和忽略；拒绝不得执行业务动作。
- **MOH-011-S6-03**（原E4_SERVER_ACTION_AUTHORIZATION_AND_EXECUTION_BOUNDARY_MISSING）：E4_SERVER_ACTION_AUTHORIZATION_AND_EXECUTION_BOUNDARY_MISSING；验法：On accept only, derive Principal from trusted Session; revalidate allowed action, Actor, object@revision, rights, purpose/scope, expiry, state and expected version; execute idempotently and return committed ExecutionReceipt. Reject/ignore must not execute.。
- **MOH-011-S6-04**（原E5_LIVE_PROPOSAL_ACCEPT_REJECT_JOURNEY_NOT_VERIFIED） · 验法：实测生成、影响展示、接受、拒绝、忽略、重复提交、旧版本冲突、过期、撤权及跨主拒绝。拒绝无业务副作用，提交后可按回执恢复。
- **MOH-012-S6-01**（原E3；配合WP-G1-04）：E3；验法：仅投影当前服务端可授权动作；从同一Host确认、派发既有专业Route，重验Session/Owner/对象@Revision/rights/purpose/scope及状态版本；幂等、实际回执与状态重读；撤回/异主/过期/无许可拒绝。禁止前端自生成许可，不重建专业任务。
- **MOH-012-S6-02**（原E5）：E5；验法：整改后实测Host正向动作及跨主、过期、撤权、重复、未知提交对账；保留既有专业HTTP证据。
- **MOH-020-S6-01**（原D2/D3）：D2/D3；验法：定义Suggestion ID/版本/Actor/来源/关联、状态/决策事件、授权与是否有副作用、暂缓/忽略/撤回/过期/再提示、持久化和回执；采纳若触发专业动作仍须独立授权，忽略非事实或长期授权；现行W3a §12.8 / AGENT §9 / EXPERIENCE §11.1—2 / API §14 / 具体会话、摘要/信号/建议、真实Envelope/L6与任务回执已补；五面缺合法Project拒绝正确。
- **MOH-020-S6-02**（原E5）：E5；验法：正式设计完成后验证采纳、暂缓、忽略、撤回、过期/再提示、拒绝无副作用、精确决定回读；不把历史触发或Demo作为PASS。
- **WP-G4-04-S6-03**（原D2/E3待分）：MOH011/020建议和确认、AST013同意反馈及专业Adapter生命周期不完整；事件错误静默需区分现行合同及候选义务；验法：分别明确proposal/反馈/错误状态、真实确认回执和非确认零写入；A17 D/E分责已经明确：MOH020建议决定生命周期、AST013同意/HOLD是D/准入；MOH011明确提案与回执、Adapter卸载、错误静默属各E；不把复合总结另派；现行W3a §12.8 / AGENT §9 / EXPERIENCE §11.1—2 / API §14 / 具体会话、摘要/信号/建议、真实Envelope/L6与任务回执已补；五面缺合法Project拒绝正确。
- **RC-REVIEW-24**（原HOLD；配合WP-G1-04）：全局Adapter allowedActions为空是正式授权边界；验法：P1-02/E-04具体获准后才接；专业暂停/停止既有实证保留。
- **RC-REVIEW-38**（原E3候选；配合WP-G1-04）：全局独立ExecutionReceipt缺口，不把专业TaskReceipt伪装为全局回执；验法：明确全局实际授权动作及精确回执；已有专业控制不重造，缺合同先D；A17 E3引用/动作回执；D3仅缺具体动作映射：ExecutionReceipt属于专业方法/Tool；TaskReceipt属于Experience。撤销创造‘全局独立ExecutionReceipt’要求，补专业Receipt引用、获准普通ActionReceipt/状态映射，不建第三真源；现行W3a §12.8 / AGENT §9 / EXPERIENCE §11.1—2 / API §14 / 具体会话、摘要/信号/建议、真实Envelope/L6与任务回执已补；五面缺合法Project拒绝正确。
- **G05-FINAL-04**（原ALIAS；配合WP-G1-04）：Host缺专业控制入口；关联RC-REVIEW-24/38；验法：只接已授权具体动作，禁止通用随意pause/stop/cancel。
- **MOH-015-S6-01**（原D2/D3）：D2/D3；验法：定义信号对象与三类来源、可信Actor、Provenance、Explicitness、时序、关联ID/确认版本/撤销、作用域、持久化及审计分离、错误与验收；保留U0、ResearchEvent、TaskReceipt真源，不把模型推断或历史升级为授权；现行W3a §12.8 / AGENT §9 / EXPERIENCE §11.1—2 / API §14 / 具体会话、摘要/信号/建议、真实Envelope/L6与任务回执已补；五面缺合法Project拒绝正确。
- **MOH-015-S6-02**（原E3/E5）：E3/E5；验法：按正式信号合同区分来源和确认，真实用户明确确认绑定版本；跨主、推断、历史、撤回不得伪装授权；用真实任务事件验收，未运行不算PASS。
- **G04-FINAL-09**（原E5）：dock/overlay宽度和视口交互未完整验收；验法：授权视口320–520px宽度规则、遮挡/切换/焦点恢复；继承单Host证据。
- **MOH-003-S6-01**（原E5_VERIFICATION_AND_PREFERENCE_SCOPE_LIMITATION） · 验法：桌面 EXP/Studio/WATCH 验停靠，HOME/Admin/个人验低干扰浮层，移动验退化。默认400px，桌面320—520px，舞台让位。显示方式、静音、主动提示不影响任务回执。不得从未生效的 uiPreferences 推断跨会话持久化义务。
- **MOH-004-S6-01**（原E5_BROWSER_VERIFICATION_LIMITATION） · 验法：实测滑块最小、中点、最大，桌面宽度320—520px并同步更新舞台边距；停靠、浮层和移动分别量取。跨会话恢复仅按生效合同或 Owner 裁决验，不依据未生效 V2.2 增项。
- **KNO-007-S6-01**（原D2/D3；配合WP-G1-04）：D2/D3；验法：明确体验L6与领域事实分离、各真源及关联键、Trace/Replay/终态/失败权限的可施工映射；不另造全局Run账；现行W3a §12.8 / AGENT §9 / EXPERIENCE §11.1—2 / API §14 / 具体会话、摘要/信号/建议、真实Envelope/L6与任务回执已补；五面缺合法Project拒绝正确。
- **AST-013-S6-01**（原设计门保留＋E3候选/E5）：设计门保留＋E3候选/E5；验法：A18先核现行B3 KNO-008二轮设计条件、KALC §16及独立评审，后续仅授权范围复用consented_feedback及精确同意快照/用途/撤回、受控Reviewer和P08影响；无主动同意禁止从行为建事实；现行W4b §12.11 / Personal V1.2 §9 / SECURITY §12.2.2 / L5_L8 §6 / API §17 / 个人权利/保留清除和真实同意/D00具体设计；真实政策/生产、L7/8公开/贡献准入未获证。
- **G05-FINAL-07**（原RELATION；配合WP-G1-03/WP-G5-04/WP-G6-04/WP-G7-02）：G-05子责任合同/主核分配尚未完整；验法：逐Envelope/Receipt/Checkpoint唯一主维护人，消费方复用；关联MH-A10-D3-002。
- **MOH-006-S6-04**（原RELATION_CORRECTED） · 验法：以当前308关系核 G05-SR 责任，逐项指向已证 WP，未明保留。现行 WP-G4-04、直接 G05、上下文 M5-02，旧 G04 候选不升为直接边。
- **G03-FINAL-02**（原RELATION；配合WP-G4-05）：GL-003当前工作面识别：唯一WP-G4-04负责Host识别，G-03导航/路由消费由G4-05原职责承接；验法：按pathname→activeSurface→导航/Host一致性、路由状态非授权真源；矩阵不新增WP。
- **G04-FINAL-08**（原RELATION；配合WP-G1-03/WP-G5-04/WP-G6-04/WP-G7-02/WP-G4-05）：G4-04已含GL-003/MOH-016；EXP-019主核G5-02；验法：不重复派工或以整包PASS结案。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：GL-016-S6-01→WP-G4-05；RC-SHARED-10.a→WP-G7-05；RC-SHARED-04→WP-G1-04；MOH-005-S6-02→WP-G6-02；MOH-005-S6-01→WP-G6-02；G04-FINAL-02→WP-G5-02；RC-REVIEW-37→WP-G4-05；A-01-finding-4→WP-G1G2-02；A-02-finding-4.a→WP-G1G2-02；G06-FINAL-04→WP-G4-05；G06-FINAL-01→WP-G4-05；G06-FINAL-05→WP-G4-05；S01-FINAL-03→WP-G1-03；DLG-007-S6-01→WP-G7-05；KNO-010-S6-01→WP-G1-09。

**历史问题现行处置**（先读每行首句，原记录仅用于定位，不以旧状态开工）：
- MH-A10-D2-001 04交服务端动作投影，六面只消费获准动作。 原记录（仅追溯） · D2_WORKFACE_ACTION_MATRIX：工作面专属动作和合法上下文需定点施工级定义；Studio已存在专业任务，不重建引擎，空动作合规；验收：六面分别有合法动作、Actor、ProjectRef、输入输出、前置、失败、Receipt/Checkpoint和验收标准；源MOH-011-S6-01/RC-SHARED-03.b/G04-FINAL-03.a.
- MH-A10-D3-002 按情境 §11 和 API §14 核交接字段与失效，禁止按 URL 推权限。 原记录（仅追溯） · D3_SCOPE_NOT_GENERIC_ENVELOPE：统一Envelope/Receipt基础合同已明（MOH-006/012/013/014可直接整改）；五面逐业务作用域、任务引用、恢复具体矩阵不足才是D3，不将已定义字段重复补设计；验收：每个工作面定义Envelope字段、来源可信度、Project/Root/Task绑定、Receipt类型、Checkpoint版本、恢复/撤权和错误响应；源RC-SHARED-03.b/MOH-011-S6-01/G05-FINAL-07.
- MH-A10-E3-001 撤销整体缺陷派工；只修已授权但未投影的具体动作。 原记录（仅追溯） · WITHDRAWN_COMPOSITE_E3：空allowedActions与无ProjectRef正确拒绝；已授权专业动作未接仅按MOH-012具体范围；验收：只对已批准且具备ProjectRef/动作规格的具体Adapter动作，证明应接未接后再登记E3；源MOH-011-S6-01/RC-SHARED-03.b.
- MH-A10-E5-001 04验公共 Host，业务卡交实测，20合验六面。 原记录（仅追溯） · E5_SCOPE：六面专属真实任务、事件、结果、重开/恢复验收缺；已证Studio局部不重做；验收：每面分别完成正向真实委托、拒绝/撤权负测、事件/结果、Receipt、Checkpoint和重开恢复；源RC-SHARED-03.b/MOH-011-S6-01/MOH-018-S6-01.
- MH-A12-D3-002 04验公共封套，18/19等原连接卡验双端，20逐方向核对。 原记录（仅追溯） · D3_CONNECTION_SPECIFIC：G-05基础接口已定义，逐连接来源/目标、角色、权利、资格和特定失败/回执/返回实施映射存在具体缺口，按XWK直接分责；验收：八条连接各自具备字段级接口、资格/权限、失败/返回、审计和正反验收合同；源RC-SHARED-03.b/RC-REVIEW-13/RC-REVIEW-25/MOH-011-S6-01/C07-C08-S6-INDEX-01.

**API原逐ID核验入口**（同一服务只做一次；源handler兼容、真实角色/对象/负例；未准入不运行）：
- API-007 GET /api/admin/navigation（P/E5）：常量NAV和fresh角色，非实际业务权限矩阵；G-03/A-01；八区四队列及权限；原动作 API-007→FA-051-01。 [查路由](../../../../apps/web/app/api/admin/navigation/route.ts)
- API-024 GET /api/public/policies（P/E5）：政策真实列表与available，普通政策非历史知识G5；G-03；公开政策及失败空态；原动作 API-024→FA-011-02。 [查路由](../../../../apps/web/app/api/public/policies/route.ts)
- API-033 GET /api/studio/conversations/:id（P/E5）：Studio conversation本人过滤，不证明全局会话历史；MOH-002/017，API064；原动作 API-033→FA-014-02。 [查路由](../../../../apps/web/app/api/studio/conversations/[id]/route.ts)
- API-036 GET /api/studio/research-tasks/:id/events（P/E5）：ownerOnly+token+uid events，消费者忽略错误另属Host；G-05/MOH-018；错误缓存和轨迹；原动作 API-036→FA-016-01。 [查路由](../../../../apps/web/app/api/studio/research-tasks/[id]/events/route.ts)
- API-039 GET /api/studio/research-tasks/:id/status（P/E5）：显式canAccess false operator，token+Receipts+nextAllowedActions；S-01/G-05/MOH-012，局部不外推；原动作 API-039→FA-029-01。 [查路由](../../../../apps/web/app/api/studio/research-tasks/[id]/status/route.ts)
- API-064 POST /api/studio/conversations（E2/D3）：可信session.uid已写Owner，静默过滤消息，未见明确限长/数量，200与API_TOOL API064 201目标差额；A17 E2已明确输入及状态（撤泛D候选）：API_TOOL K3-C2 API-033/064逐项明确title≤120、messages≤200、每条role白名单/长度≤10000、空标题/消息兼容、invalid 400、201回执；当前filter静默丢非法项、无限长/数量、200。Owner绑定已实现，不重建全局会话。特定明文201优先通用CSV状态，遵守兼容迁移；原动作 API-064→FA-014-01。 [查路由](../../../../apps/web/app/api/studio/conversations/route.ts)
- API-068 POST /api/studio/research-tasks/:id/messages（P/E5）：session签token追加消息并真实返回；不是全局多轮；S-01/MOH-002/010/015；原动作 API-068→FA-013-02/FA-015-01。 [查路由](../../../../apps/web/app/api/studio/research-tasks/[id]/messages/route.ts)
- API-069 POST /api/studio/research-tasks/:id/resume（P/E5）：ownerOnly，HOLD才resume，额外预算须授权；局部已证；S-03/MOH-012/014；真实授权和恢复；原动作 API-069→FA-029-02。 [查路由](../../../../apps/web/app/api/studio/research-tasks/[id]/resume/route.ts)

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-011-02 查看权利与联系页面 [P/E5]：G-03，公开政策、权利/联系按现行入口；关联API-024。
- FA-013-02 继续追问修改研究目标 [P/E3]：MOH-010/015/S01-FINAL-03，版本与Receipt；关联API-068。
- FA-014-01 创建新对话 [D2_D3/P]：MOH-002/017/AST-001；不要重建Task；关联API-064。
- FA-014-02 恢复历史对话 [P/D2_D3]：MOH-014/017、STD-R15；精确同任务；关联API-033。
- FA-015-01 点击建议追问发送意图 [D2_D3/E3]：MOH-011/016/020；不以Demo采纳冒真；关联API-068。
- FA-016-01 查看研究五节点进展 [P/E5]：S-03/M5-01/STD-R阶段；关联API-036。
- FA-029-01 显示研究补证与预算HOLD [P/E3]：MOH-018/STD-R及S-03/M5-02；关联API-039。
- FA-029-02 补充材料后续跑 [P/HOLD]：API069/MOH-012、GAT-001；关联API-069。
- FA-050-01 隐藏/轻提示/展开墨痕叙事组件 [P/E5]：G-04/MOH-003/016。
- FA-051-01 切换运营八类导航 [P/E5]：体验§6.1/6.2、A-01；关联API-007。
- FA-X-002 当前创作任务的省略号操作菜单 [SCOPE/P]：G-04/S-01/MOH-012。
- FA-X-004 Studio消息的复制按钮 [SCOPE/E5]：G-04/MOH-002/PersonalDataGrant。
- FA-X-005 Studio会话标题区双页图标 [SCOPE/D2_D3]：MOH-002/017，按R4/现行体验核。

</details>

[回到 WP-G4-04 施工范围与验收](#wp-g4-04-scope) · [统一准出](README.md#card-close)

<a id="wp-g4-05-delta"></a>

### A18 WP-G4-05 定点工程依据

**现行主核：9项。** GL-001 GL-004 GL-013 GL-016 GL-018 GL-002 GL-010 GL-011 GL-012 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W1b真实身份/Level投影、W3a合法返回/Host共用、W5b 200%及焦点/真机/读屏，五档/现有导航正证不重做；Level实际治理由09、身份证据01，不把菜单当权责。

<details>
<summary>展开 WP-G4-05 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接16条；不是16个新工程任务）**：

- **WP-G4-05-S6-01**（原E3）：GL016全局通用精确返回锚点未接Live，不等同具体跨面源Adapter；验法：同工作面锚点与来源恢复、失效拒绝，不把href当回执。
- **GL-016-S6-01**（原E2；配合WP-G4-04）：E2；验法：既有结构字段逐项恢复、失效拒绝；同精确对象/状态回读。
- **RC-REVIEW-18.b**（原E5）：服务端真实会话撤销及迁移/激活状态未证，现cookie-only；验法：按已批准撤销策略验证正反、旧cookie/令牌限制、迁移/开关；不代注册。
- **GL-012-S6-01**（原E2风险；配合WP-G7-05）：E2风险；验法：合法签发token、主体绑定事务、独立RLS与同token撤回后拒绝；撤回需依已批准迁移/开关和运行身份。
- **G03-FINAL-03**（原ALIAS；配合WP-G7-02/WP-G7-05/WP-G1G2-02）：退出服务端撤销未验证属于RC-REVIEW-18【仅同一实施子句引用RC-REVIEW-18.b→WP-G4-05，保留独立验收】；验法：保留cookie-only事实；不重复测试。
- **G03-FINAL-04**（原E5）：邀请码字段行为拦截≠真实注册，身份生命周期未证；验法：获授权真实邀请、注册、身份/会话建立和拒绝，复用已有UI证据。
- **A-04-FR1**（原D2/D3）：ProductLevel申请/审批/变更历史与Approver缺施工级对象/状态/授权合同；验法：绑定等级对象、申请/批准/拒绝/撤销、历史/权限与验收；roles不是等级；现行W1b §12.4 / SECURITY §12.1.1/12.2.1/14.4 / 具体身份审批/请求范围技术机制已补；真实Approver/Grant策略未签，不构成新施工授权。
- **RC-REVIEW-14**（原E5；配合WP-G1-03/WP-G6-04）：CI只--list收集Playwright规格，不执行完整验证；验法：获准隔离及真实回归、业务断言和回执执行；不将条目数或旧切片作当前全通过；同源旅程归19。
- **RC-REVIEW-15.b**（原E5）：H16真实键盘/读屏/触控/对比/动效/响应及200%验证未全；验法：按有效设计逐场景真机/键盘/读屏等验证；不能用DOM或单Host证据替代。
- **RC-REVIEW-37**（原E5；配合WP-G4-04）：根壳六面Host等局部已证，Footer与完整六面深链/刷新/角色回归未全；验法：核六面独立Footer、唯一壳/Host、合法深链/刷新/小屏及角色；不代Admin动作/H16/CI各单项。
- **RC-REVIEW-15.a**（原D2）：200%字号双容器焦点/滚动/折叠恢复规则不全；验法：明确多视口/辅助技术交互、焦点与溢出恢复验收；GL018 A-only不扩权；现行W5b §12.13 / 全局底座 V1.3 §10 / Batch20验收索引 / 200%/验收定义已补，实际读屏/真机等结果仍待验。
- **G06-FINAL-03**（原HOLD）：GL-018；验法：依全局 §10 实测既有档位及浏览器缩放，原限制仍不允许自行新增字号功能。
- **G06-FINAL-04**（原RELATION；配合WP-G4-04/WP-G4-01）：G-06共享原语与H16六面验收责任未拆清；验法：分别核共享原语及六面消费，不从各包PASS推全。
- **G06-FINAL-01**（原E1/E3候选；配合WP-G4-04）：Input/Loading/Error通用原语缺，现有按钮/空态/焦点正证保留；验法：依明确组件合同补缺并逐面复用，若未定义先补设计；不推实际故障；A17 E1/E3已明确原语＋E5：共享Button/Input/Focus/Loading/Empty/Error/ReducedMotion已有义务；已有原语保留，统一实际缺口及六面使用验收，不全替换CSS。
- **G06-FINAL-05**（原D2候选；配合WP-G4-04/WP-G4-01）：缺可核命名spacing token消费义务；非已证产品故障；验法：先核是否已有spacing scale与适用范围，按实际义务决定D或E；不按美观擅扩；A17 现行已有数值；无确认D（仅命名映射若确需）：不要因没有命名spacingToken新增产品规则；工程按现有数值/适用组件消费，必要技术Token映射是实现责任；现行A17 §11.6.5/独立候选裁定；现有权威不重复 / A17确认现行4px倍数已给；无确认D，实际原语/组件映射属于工程与验收。
- **G03-FINAL-06**（原CORRECTION）：B3旧实现事实陈述漂移，非设计D2；验法：原位修订实现事实，保留历史源。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：A-01-finding-4→WP-G1G2-02；A-02-finding-4.a→WP-G1G2-02；G03-FINAL-02→WP-G4-04；G04-FINAL-08→WP-G4-04。

**历史45范围指针**（撤回/父项/候选不重复派工）：
- MH-A02-E2-001 版本接口以 API §13.1 为准；08核真实方法与调用者。 原记录（仅追溯） · E2_TRACKING_SPECIFIC_ONLY：仅当前确有状态漂移的API043/X01等定点纠偏；其他历史候选不算确认缺陷；验收：逐项给出当前文件/字段、当前代码和运行证据；修正后的状态与真实实现一致，历史变化有可追溯原因；源G03-FINAL-06.
- MH-A04-D2-001 按 FA 编号和现行工作面核动作，旧屏幕不倒推重建。 原记录（仅追溯） · D2_D3_CANDIDATE_U07：按具体action_id逐行终核，目标规格占位不是设计缺失本身，已知U1/恢复等按已登记责任接续；验收：逐条给出存在关键歧义的action_id、缺失字段和正式设计落点；没有缺项的动作不得保留D类问题；源U07_CURRENT_OBLIGATIONS.
- MH-A04-E5-001 主卡按动作实测，04不承接所有页面实现。 原记录（仅追溯） · E5_VERIFICATION_ONLY：152动作运行状态未证不等于全部缺失；术语和验证结果按实际范围明确；验收：每个适用动作完成正向、负向、授权、状态持久化和失败恢复测试，结果绑定代码提交及真实环境；源RC-REVIEW-14.
- MH-A08-E2-002 仅在已证 Preview 入口核可信主体及恢复，不外推生产。 原记录（仅追溯） · E2_STATIC_CONFIRMED_PREVIEW_ONLY：auth.ts 250—259仍唯一active operator计数，Preview恢复身份应按Owner/Principal；生产影响未证，范围不得扩大；验收：按稳定Owner/Principal身份验证恢复资格，不以operator账户数量推断Owner；多岗位、多账户和无权账户负测通过；源AUTH_PASSWORD_RESET_PREVIEW.
- MH-A08-E5-001 04交角色隔离证据，20用普通 member 贯通。 原记录（仅追溯） · E5_JOURNEY_LIMIT：QA混合角色不替代普通member；合法同对象交付实测留整改后；验收：同一真实member用户在合法授权下完成同源旅程；不以QA/peer或拼接旧作品代替；源RC-REVIEW-14/RC-SHARED-11.
- MH-A12-E5-001 04交公共上下文，20逐连接核同一用户与来源。 原记录（仅追溯） · E5_JOURNEY_LIMIT：保留局部真证和限制，整改后真实普通member同源旅程，A16不重复运行；验收：同一用户、同一对象链完成全部适用连接的正向/负向真实验证；不得拼接不同作品/账户；源RC-REVIEW-14/RC-REVIEW-34/RC-REVIEW-13/RC-REVIEW-27.a/RC-SHARED-11.
- MH-A13-E5-001 04交任务回执，20核同源作品旅程，禁止跨项目拼接。 原记录（仅追溯） · E5_JOURNEY_LIMIT：同一合法普通member、同一Project/Root/Revision仍未证；旧不同作品发布不可拼，合法拒绝非缺陷或通过；验收：同一真实member和同一Project/Root/Task/Work/Revision完成全链；权利/资格由正式Gate产生，不得人工改状态；源RC-REVIEW-14/RC-SHARED-11.
- MH-A14-D2-001 直接使用20现行验收索引，不新建验收表。 原记录（仅追溯） · D2_ACCEPTANCE_INDEX：需统一使用现有U07/API、跨面、真实角色夹具和Gate/作品R4验收索引，非新增平行台账；A16不把未运行当成审计失败；验收：统一索引覆盖适用动作、API、角色夹具、数据前置、正反断言、环境、回执和Owner签收点；源ACCEPTANCE_INDEX/RC-REVIEW-14.
- MH-A14-E5-001 分开核 ci.yml 与 mab-m1-isolated-http.yml 实际运行，不能把主 CI 只列规格推广至所有工作流。 原记录（仅追溯） · E5_CI_EXECUTION：CI现行仅规格收集--list；实际浏览器、真实角色、DB与生产验收补齐在整改后；验收：适用测试实际执行并保留日志/部署/账户/数据回执；不得以--list、静态Guard或单测替代；源RC-REVIEW-14.
- MH-A15-D2-001 以全局 §10 为准，04交双容器公共行为。 原记录（仅追溯） · D2_ACCESSIBILITY_200：200%双容器切换/焦点/滚动/折叠恢复缺可执行判准，归现有体验合同§11，不用普通dock规则推断；验收：明确200%缩放布局、焦点、滚动、次级面板和返回恢复规则后形成可重复测试；源RC-REVIEW-15.a.
- MH-A15-E2-001 旧判断已撤，按全局 §10 复测后只改实际偏差。 原记录（仅追溯） · WITHDRAWN_E2_UNTIL_DESIGN：已观察两容器不能同时完整可见，不等于违反尚未明确的200%布局要求；验收：先按正式规则复测；只有实现不符合新规则时才保留E2；源RC-REVIEW-15.a.
- MH-A15-E5-001 各工作面交键盘、触屏和读屏证据，20核真实设备。 原记录（仅追溯） · E5_REAL_ACCESSIBILITY：真实读屏、触屏、reduced-motion/键盘和视口各真实辅助技术环境证据缺；保留DOM局部正证不外推；验收：真实读屏、键盘、触屏、reduced-motion及多视口测试有设备/版本/步骤/结果和缺陷回归证据；源RC-REVIEW-14.

**API原逐ID核验入口**（同一服务只做一次；源handler兼容、真实角色/对象/负例；未准入不运行）：
- API-021 GET /api/help/articles/:id（E2）：公共help ID/slug合法；不存在仍200 available:false，K3明确404；A17 E2：API_TOOL明确无文章404、超长ID400；当前GET返回200/available:false，无显式长度检查。公开help不需知识G5，既有slug/ID兼容，适配调用者；原动作 API-021→FA-011-01。 [查路由](../../../../apps/web/app/api/help/articles/[id]/route.ts)

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-001-01 打开任一产品工作面 [P/E5]：G-01/G-03，合法访问、拒绝与焦点。
- FA-007-01 从管理卡进入Admin [SCOPE/P]：G-03/AUTH-01/A-01。
- FA-011-01 打开帮助与产品说明 [P/E2]：G-03/API021，公共slug、真实404；关联API-021。
- FA-024-01 更换预览画幅 [SCOPE/E5]：G-06/S-04，适用媒介及响应式验证。
- FA-024-02 进入/退出全屏预览 [SCOPE/E5]：G-06/R4，真实用户可及。
- FA-X-022 EXP右画布全屏展开 [SCOPE/E5]：G-06/X-01。

</details>

[回到 WP-G4-05 施工范围与验收](#wp-g4-05-scope) · [统一准出](README.md#card-close)

<a id="wp-g4-06-delta"></a>

### A18 WP-G4-06 定点工程依据

**现行主核：5项。** GL-006 GL-007 GL-008 GL-009 GL-005 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：现有G07搜索/通知合法过滤/paging及API031确切E，W3a通知与提示分离、W5b真实可访问；现有cursor/重试已具时继承，补确切正反/实际分页而不反复修旧反馈。

<details>
<summary>展开 WP-G4-06 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接9条；不是9个新工程任务）**：

- **G07-FINAL-01**（原E3）：GlobalSearch未注入可信公开consumer/purpose/scope导致降级；验法：受控公开上下文、可用合格知识命中，未资格失败关闭；不与EXP配置混同。
- **G07-FINAL-02**（原E1/E3）：知识结果丢精确身份/来源等字段且不可打开重验；验法：保留TypedRef@Revision/来源/状态，点击打开目标逐请求重验；错版撤权失败关闭。
- **G07-FINAL-03**（原E3）：Search 12条上限、cursor/API/前端续页合同缺；先核现行分页义务；验法：明确定序/游标/边界/异常；若既有效合同要求则E1续页遗漏；无义务不立工程任务。 **现行定点纠偏：** GL005实读API_TOOL §11.1，分页过滤已明确，原D3候选撤；目前工程未接。
- **G07-FINAL-05**（原E2）：通知迟到PATCH响应污染切换后账号本地读状态；验法：发起actor/请求世代绑定，A延迟响应不得作用B；服务端隔离正证保留。
- **G07-FINAL-06**（原E2）：通知续页或重试401保留私有列表/计数/cursor；验法：401同步清除全部私有状态并auth_required；不以普通503重试代替。
- **G07-FINAL-04**（原E5）：通知cursor真实跨页未验证，已有API/UI实现；验法：本人真实两页，无重复遗漏、错误cursor、跨主拒绝；不重做功能。
- **G07-FINAL-07**（原HOLD）：新execution_receipts是已批准通知范围；验法：不扩事件、无缺陷。
- **G07-FINAL-08**（原POS）：H17与QA/Peer列表隔离局部已证；验法：不覆盖32竞态。
- **G07-FINAL-09**（原CORRECTION）：旧res.ok/degraded/cursor/retry缺失描述已过时；验法：保留现有实现和证据。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：MOH-005-S6-02→WP-G6-02。

**API原逐ID核验入口**（同一服务只做一次；源handler兼容、真实角色/对象/负例；未准入不运行）：
- API-022 GET /api/notifications（CORRECTED/E5）：可信Session token、repository过滤、cursor/limit；旧无Owner过滤已失效；G-07；本人隔离与已读保留，真实cursor往返；原动作 API-022→FA-001-04。 [查路由](../../../../apps/web/app/api/notifications/route.ts)
- API-031 GET /api/search（E3）：retrieveMaterials无qualification，失败关闭degraded，结果slice且无cursor；A17 E3：仅q、retrieveMaterials(terms,12)无合法qualification传参，work slice12，无cursor；API_TOOL §11.1 filters/cursor现有。逐合法公开Ref及资格、失败/空态/续页验证；原动作 API-031→FA-001-03。 [查路由](../../../../apps/web/app/api/search/route.ts)

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-001-03 全站搜索历史作品与知识入口 [E3]：G-07/GL-005；权限/空态和cursor；关联API-031。
- FA-001-04 查看通知 [CORRECTED/E5]：G-07/GL-006—009，真实cursor和撤权；关联API-022。

</details>

[回到 WP-G4-06 施工范围与验收](#wp-g4-06-scope) · [统一准出](README.md#card-close)
