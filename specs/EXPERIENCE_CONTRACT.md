# MoHen Experience Contract V2.2

**Status:** TARGET_NOT_APPLIED · Phase F retained as historical roadmap label
**Authority:** MHKA-02 / MHKA-03 / MHKA-04 / MHKA-05

> **MHKA代际映射校准（2026-12-02）**：本合同仍是未应用的体验接口目标合同。原C4 authority引用属于历史代际；当前设计权威为MHKA-02/03/04/05。正文中的旧层号必须按下表解释，不得将旧L4/L5/L6/L7误读为当前同号层。此说明只校准设计语义，不代表运行时已激活。
>
> | 正文旧代际语义 | 当前MHKA层 |
> |---|---|
> | 旧L4 Trusted Read Model | 新L5六类可信读模型 |
> | 旧L5 Experience Runtime | 新L6体验运行状态 |
> | 旧L6 Participation | 新L7参与贡献 |
> | 旧L7 Living Culture | 新L8当代文化新痕迹候选 |
>
> 旧C4仅保留历史研究与代码兼容参照，不再作为当前设计权威。

# 1｜L5 Experience Runtime

L5 不是真相层，也不拥有新的文化知识。

L5 保存和计算：

- ExperienceState
- ExperienceAction
- CompositionState
- Trail
- Proposal
- temporary interaction context

L5 默认消费 L4 Trusted Read Model。

# 2｜ExperienceState

最低字段：

```text
goal
intent
place
period
theme
depth

focus
viewport
time
visual
discovery
narrative
evidence
route
trail
nextActions
agentMessage
uiPreferences
```

其中 `uiPreferences`：

- dock mode
- visibility
- size
- position

属于用户界面偏好。

历史体验快照恢复时：

> 恢复语义状态，但保留用户最新 UI 偏好。

# 3｜ExperienceAction

合法语义 Action：

```text
map.focus
map.showLayer
map.hideLayer
map.compare
map.showRelation
time.set
time.compare
image.show
image.compare
entity.focus
entity.open
story.reveal
story.next
evidence.open
route.propose
route.start
experience.patch
experience.replace
agent.ask
agent.propose
```

Renderer 只渲染注册 Surface。

Agent 不操作 DOM，不动态生成未注册 UI。

# 4｜Patch-not-Replace

默认：

```text
experience.patch
```

只有 Goal 本身实质改变时：

```text
experience.replace
```

追问不得清空：

- place
- time
- selected discovery
- trail
- user layout preference

除非该字段与新 Goal 冲突。

# 5｜Evidence on Demand

Evidence 默认第二层。

`evidence.open`：

- 不新增独立 Truth；
- 调用 Agent Runtime Evidence Service；
- 原件细读可进入 Visual Stage；
- 证据摘要进入 MoHen Narrative；
- 必须保留 provenance / uncertainty / support scope。

# 6｜Observe → Replan

以下行为可成为 Participation Event：

- click
- dwell
- close
- skip
- ask
- map zoom/pan
- timeline move
- evidence open
- route start/end
- field observation
- correction
- contribution

这些事件首先属于 L6，不反向修改 L4。

# 7｜双组件原则：仅Studio、EXP、WATCH

Visual Stage与Mohen Narrative构成Studio、EXP、WATCH三个工作面的双组件协作原则，不构成全平台固定布局法令。Studio的Visual Stage是创作舞台，EXP是探索舞台，WATCH是观看舞台；三者的内容、状态和用户目标分别由对应产品合同定义。Map / Timeline / Evidence / Trail / Route / Proposal是职责与Surface，不自动成为常驻一级栏。HOME、Admin、Personal Space不强制使用舞台容器、双栏或双组件布局。WATCH作品世界是观看舞台内的发现/组织状态，不是第三组件或第二个HOME。

# 8｜Runtime honesty

UI 必须能表达：

- fact
- interpretation
- analogy
- reconstruction
- uncertainty
- conflict
- unknown

表达规则来自 L4，不由 Renderer 自行推断。


## 9｜B0.3 EXP领域对象、全局情境与任务回执映射（2026-12-02）

本节是Experience语义Owner的规范性补充。对象字段的详细产品验收来源为PDW已签收EXP技术规范；本合同定义机器语义层级，不定义SQL物理Schema。

### 9.1 EXP八类领域对象

| 领域对象 | 唯一语义与生命周期 | 持久化/引用边界 |
|---|---|---|
| ExplorationSession | EXP会话根对象，包含主体、入口情境、意图、状态、焦点、活动分支、版本和返回锚点；NEW→ACTIVE↔PAUSED→ENDED，异常可进入RECOVERY_REQUIRED | 会话唯一事实源；按主体Owner隔离 |
| ExplorationFocus | 当前采纳的探索焦点，绑定typed object@revision及局部/时间/空间锚点；PROPOSED→ACTIVE→SUPERSEDED/INVALIDATED | 用户采纳后版本化保存 |
| ExplorationCandidate | 可选探索方向，绑定来源焦点、意图、目标、理由、证据/权利快照；GENERATED→PRESENTED→ACCEPTED/REJECTED/EXPIRED/STALE | 候选不自动进入实际探索路径 |
| ExplorationTransition | 焦点之间的已提议/已提交转移，携触发事件、分支、证据引用和幂等键；PROPOSED→COMMITTED/REJECTED/ROLLED_BACK | 追加式，expected_version并幂等 |
| ExplorationTrail | 由实际提交Transition组成的有序路径，具有head/version；ACTIVE/PAUSED/ARCHIVED | 不收录被拒绝候选或单纯观察 |
| ExplorationBranch | 用户明确分叉的独立路径，引用parent/fork/head；ACTIVE/PAUSED/ARCHIVED | 分支有独立head，不覆盖主线 |
| ObservationState | 地图/舞台的viewport、zoom/pan、选区和局部视角；EPHEMERAL/BOOKMARKED | 默认临时UI/观察状态，不自动创建Transition |
| EvidenceContext | 当前焦点所依赖的主张/来源/证据/冲突/认识状态/权利/资格及核验时点；CURRENT→STALE/INVALIDATED/REPLACED | 保存精确引用与版本快照，不复制原件字节；每次消费重新核权 |

候选路径、实际路径和观察历史必须分离。回退保留原Transition审计；恢复分支时恢复对应head/focus/evidence；来源修订、权利变化或资格撤销后，旧EvidenceContext失效并重新核验。

### 9.2 事件合同

写事件统一携带event_id、session_id、actor_ref、event_type、idempotency_key、expected_session_version、payload、authorization_refs、occurred_at。规范事件包括ACCEPT_CANDIDATE、REJECT_CANDIDATE、CONTINUE_CURRENT、DIRECT_TURN、BACKTRACK、CREATE_BRANCH、SWITCH_BRANCH、PAUSE_SESSION、RESUME_SESSION、EXIT_TO_ORIGIN、END_SESSION、VIEW_EVIDENCE、EXPAND_LOCAL、COLLAPSE_PANEL、CHANGE_LAYOUT、ZOOM_STAGE、PAN_STAGE、CHANGE_TIME_LENS、REFRESH和RECOVER。写事件必须返回COMMITTED receipt；无回执不得视为成功。相同幂等键返回原回执，并发版本冲突不得覆盖已提交状态。

焦点转换必须同步Focus、Claim、Source revision、Evidence、认识/冲突状态、rights/qualification、舞台表达、Trail/Branch head和return anchor。证据或权限检查失败时保持旧焦点或明确恢复状态，不得先显示新焦点再沿用旧证据。

### 9.3 ContextEnvelope、TaskReceipt与执行回执的层级

| 对象 | 唯一语义Owner | 负责内容 | 不得混同 |
|---|---|---|---|
| ContextEnvelope | 本合同（Experience） | 用户授权触发的跨工作面最小情境封套：主体/会话引用、当前工作面、对象@修订、项目/任务引用、意图、purpose/scope、权利/资格引用、返回锚点、过期/失效标记 | 不是角色授权、数据Grant、完整聊天记录或权限凭据 |
| TaskReceipt | 本合同（Experience） | 用户可理解的任务回执：task_id、发起工作面、目标对象@修订、状态、当前进展、阻塞原因、下一允许动作、关联execution_receipt refs、checkpoint ref、最终结果引用 | 不是专业方法执行Receipt、Gate决定、作品发布决定或数据库事务回执 |
| Agent Context Projection | AGENT_CONTRACT | Agent实际接收的最小上下文投影；从ContextEnvelope按Agent任务权限过滤 | 不拥有产品上下文真源，不扩大授权 |
| DelegationEnvelope / ExecutionReceipt / Checkpoint | AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT | 专业方法委托、执行级结果回执及断点恢复信息；可被TaskReceipt引用 | 不代表用户任务完成，不代表G资格或发布 |
| API transport | API_TOOL_CONTRACT | 跨服务传递、幂等、鉴权、错误和响应 | 不重新定义上述领域对象 |
| Physical binding | PERSISTENCE_BINDING_CONTRACT | 需要恢复的L6状态、事件和checkpoint的物理持久化映射 | 不拥有体验对象语义或权限授予 |

TaskReceipt状态至少区分DRAFT、AWAITING_USER_CONFIRMATION、QUEUED、RUNNING、WAITING_INPUT、BLOCKED、PARTIAL、COMPLETED、STOPPED、CANCELLED、FAILED、AUTHORIZATION_REVOKED。只有有权服务端提交的回执可改变状态；任务完成不自动意味着作品已保存、Gate通过或公开发布。

### 9.4 工程真实性边界

上述对象、事件和回执是设计合同，不证明当前explore_sessions、API-059或任何数据库已实现八类对象、事件幂等、Owner隔离、ContextEnvelope/TaskReceipt连续性或Checkpoint恢复。所有23项EXP验收仍按实际环境证据标记NOT_RUN，生产Schema/API/RLS/Agent Runtime变更不属于本次B0.3。


## 10｜全局体验状态与六工作面协作表达（2026-12-03）

本合同继续唯一拥有ContextEnvelope、ExperienceState、ExperienceAction、TaskReceipt和跨工作面情境连续性的语义。MHKA-02及其下位体验合同定义用户可见体验；本合同定义体验运行对象、事件、状态与回执，不重复视觉Token或页面布局。

### 10.1 全局墨痕状态投影

全局墨痕为唯一协作主体。呈现轴（安静在场/轻提示/面板展开）、交互轴（待唤起/对话/任务协作/结果查看）和任务轴（草拟/待确认/排队/执行/等待输入/阻塞/部分完成/完成/停止/取消/失败/授权撤回）必须独立存储或投影，不得互相推断。关闭面板、静音和忽略提示不改变任务状态；任务状态只能由有权服务端事件和回执更新。

### 10.2 全局搜索与个人通知的体验事件边界

GlobalSearch是公开内容发现体验，不拥有PublishedWork、WorkRevision或G5资格真源；搜索结果必须由当前公开索引和服务端资格/权利判断提供。NotificationCenter是当前Principal的私有体验投影；通知事件来源于有权业务事件，未读数和已读状态以服务端持久化结果为准。二者均不属于新的工作面或全局Agent会话。

### 10.3 用户主动确认与跨面恢复

跨工作面转换必须由用户明确动作触发，并携带typed refs、精确revision、最小intent、purpose/scope、rights/qualification refs和return anchor。目标端重新核权。EXP候选、Agent兴趣建议、作品提交、治理决策和发布授权分别由各自服务负责；TaskReceipt只汇总用户可理解的任务状态，不替代专业ExecutionReceipt、Checkpoint、ReviewerDecision、Gate或数据库事务回执。

### 10.4 体验运行验收边界

真实任务状态、跨面恢复、全局提示、搜索公开资格、通知本人隔离和已读回执均须由真实服务端/数据库/浏览器证据验证。静态原型、前端本地状态和接口目标合同不得作为运行PASS。浏览器、API、数据库/RLS和Agent Runtime未执行时分别保持NOT_RUN/NOT_VERIFIED。


## 10.5｜H1 NotificationCenter与EXP空间服务实现状态（2026-12-03）

### NotificationCenter

- 全局导航通知入口显示服务端未读数；通知面板显示真实通知列表、已读状态及“标记已读/全部已读”操作。
- 读取与更新均请求真实API，不使用静态通知或前端Mock。
- 账户身份刷新发生在路由变化及窗口重新聚焦时；身份变化、Session失效或身份刷新失败时清理通知缓存，避免跨账户复用旧通知。
- UI真实状态只在API持久化更新成功后改变；未认证状态和服务不可用状态分别呈现。

### EXP空间证据

GET /api/explore/spatial已增加spatialEvidence服务结果。当前只提供证据链、空间主张字段及缺口表达；不将文字位置或未验证几何作为地图对象。EXP前端对该新增证据结构的完整呈现与地图投影尚未验收，不能标记为完成。


## 10.6｜H2 GlobalNav真实浏览器验证（2026-12-03）

- NotificationCenter在隔离Next.js/PG17/Chromium环境中由两个真实注册账户完成验证。A账户通知、B账户通知分别展示；跨账户PATCH拒绝；单条/全部已读与未读数同步。
- 真实浏览器切换Session身份A→B→A后，通知面板只呈现当前身份通知；禁用账户后通知API拒绝访问。H-17 PASS/CLOSED。
- 测试使用实际GlobalNav、API-022和数据库运行角色，不使用UI Mock；测试用户及事件均位于一次性隔离数据库。未触发Vercel生产部署。
- 生产通知表当前0行；生产浏览器托管环境未部署H2 SHA，因此生产域名浏览器测试NOT_RUN。隔离真实浏览器集成证据见H2报告§4、§6及运行47089622117。


## 11｜跨面精确绑定、TaskReceipt与L6运行Trace（A18-W3a）

### 11.1 ContextEnvelopeV1版本及八方向
保留现有types.ts的schemaVersion, envelopeId, correlationId, sourceSurface, targetSurface, actorRef/sessionRef, intent, purpose, scope, object/source/evidenceRefs, returnAnchor, contextVersion, expiresAt, invalidatedAt。现有WorkfaceContext提供projectRef/taskRef；按实际适用扩展封套的typed projectRef/rootTaskRef/taskRef、rights/qualification refs（只引用、非token）、selected user decision ref、dataMode、issued_at、normalized_digest。字段的空/未知不得由最近Project或默认ID补全；同一上下文版本只属于精确Actor/授权范围，目标端重新派生可信主体/核权限与归属、精确对象/来源Revision、资格和当前权利。现有safe relative ReturnAnchor保留surface/path/viewKey/cardId/cursor/scrollOffset/selectedRef/panelState；拒外站/协议相对URL、秘密/凭据/任意return参数且以目标面合法白名单解析。每条业务边需具体目标字段：

|现有连接|source最小对象／目标接收及返回|
|---|---|
|C01 HOME→EXP|已选择Live typed knowledge object@revision、topic/perspective/cardId、合法source/evidence refs、question/focus；EXP新或恢复具体Session/Focus，返回原HOME view/card/轨道/selectedRef。历史缺引用→HOLD，不能由topic猜对象。|
|C02 HOME→WATCH|Work@精确Revision/PublishedPointer、source card与view；WATCH按独立watch资格/rights核合法作品目录，进入该Revision/合法章节，返回HOME原card。|
|C03 EXP→WATCH 与 WATCH→EXP|前者当前EXP Session/Focus@revision、选中的WorkRevision/chapter及有据source/edge；后者WorkRevision、WatchSession/device作用域、chapter/segment与playhead单位、选中证据/有据目标refs（非字符串推荐）；分别核目标consumer、源端PDW03逐边资格与精确返回，原EXP trail/head和WATCH精确章位各由自己真源恢复。既有窄正证及C03限制维持。|
|C04 Studio→Admin→WATCH|Project/Root、WorkRevision、真实SubmissionSnapshot/Decision refs、正式PublishedPointer及独立目标资格；Admin接同投稿实际对象而非latest或前端预检，WATCH只从合法PublishedPointer进入；返Studio交付版/治理任务anchor，角色/权限分别核。|
|C05 WATCH↔Personal|Work/Revision/chapter/segment/playhead+unit、WatchSession/owner、用户明确personalAction/PersonalSave/Note/Resume ref，目标按个人权限/数据Grant及真实WATCH目标重验；返回同章；C05现行DEFER，保留既有真实局部读与Resume正证，不因设计新增业务准入。|
|C06 六面↔唯一Host|当前activeSurface、同合法project/task/root、精确TypedRef、选定intent/summary decision ref、scope和returnAnchor。工作面Adapter只声明getContext/allowedActions/subscribe，非事件。Studio已实际Live Task局部，其他面没有合法projectRef时拒绝创建Task、不猜项目；跨面任务共享只同授权实际Root或明确引用。|
|C07 HOME→Studio|原B3 PD05具体对象/证据/返回及U0；可编辑Brief草稿没有任务副作用，实际ProductLevel/owner/来源合法并用户确认后才复用既有Project/Task，原origin_context进入同Brief与fingerprint。GL013实际门不解除。|
|C08 EXP→Studio|EXP明确选择的object/source/evidence@revision、scope、EXP Session仅引用、ReturnAnchor；同C07目的U0但不复用PD05政策，目标独立核；不搬整个Trail/私聊，源/目标真实判定及幂等回读，既有A/B准入保留。|

仅一次有意义的显式用户交接/correlation key；目标accept须持久域状态真实变更或可验证只读定位回执。由已有领域事件/TaskReceipt记录accept/reject/blocked/version及source/target refs，纯导航可无业务写、不创造第三HandoffReceipt。状态草拟/待用户确认→ATTEMPTED→ACCEPTED或REJECTED/BLOCKED/UNKNOWN，取消过期失效不写；同键异指纹冲突，未知查真实目标而非重建/假恢复。目标方持续重核源旧版/权利/权限，失效回安全入口及原因，同对象可用时恢复原位置和用户最新UI偏好，不能替换新Revision或恢复旧权限。

### 11.2 真实TaskReceipt与L6运行Trace
产品层TaskReceipt §9.3已有十二状态不新增第十三种：DRAFT/AWAITING_USER_CONFIRMATION/QUEUED/RUNNING/WAITING_INPUT/BLOCKED/PARTIAL/COMPLETED/STOPPED/CANCELLED/FAILED/AUTHORIZATION_REVOKED。目标扩精确task/root/project refs、receipt_version、source/target/action、actual update event/time、progress依据、block reason/责任/解除条件、execution_receipt_refs、checkpoint_ref、result_refs（实际精确Revision）及unknown flags；未知提交映射BLOCKED/PARTIAL+UNKNOWN_COMMIT_RESULT，不能作为完成或自动重试。用户收面板不暂停；暂停是WAITING_INPUT+user PAUSED及合法resume，停止为STOPPED且不自动再次启动。真实数据源由领域Task/ExecutionReceipt投影，不造第三全局ExecutionReceipt，使用W1 Lease及AGENT_PRO KAD6.2。终态与资格/作品发布无直接互推。现有同一Root在Studio Host可通过LiveTaskStore/status/events真实读回 and U0，保护已有正证；不能把五面未绑定任务/无回执当已连接。

L6体验Trace是现有ExperienceState/Action/Patch及ExplorationSession/Trail/Branch的可回放执行轨迹，不新创业务事实、专业任务或个人画像。逻辑trace事件字段`trace_event_id, experience_session_ref, principal_ref, surface, goal_ref, input_state_version/hash, context/envelope_ref, trigger (USER|AUTHORIZED_AGENT|SYSTEM), action_type, proposed_patch/intent ref, authorization/check snapshot refs, applied_state_version/hash, affected_object_refs@revision, result/receipt_refs, checkpoint_ref, branch/head ref, previous_event_ref, reason, status(PROPOSED|COMMITTED|REJECTED|UNKNOWN|ROLLED_BACK), occurred_at, idempotency_key`。普通临时缩放/悬停不自动写长期轨迹；需恢复/可订阅的实际提交以及用户明确保存的状态才持久。对EXP实际轨迹复用已有Transition/Trail/Branch，不复制；WATCH/Studio/Admin各域任务状态继续真源，Trace只引用合法情况。Replan必须由当前目标/已确认变化与合法数据触发，只提出受控Action/Patch，不执行未获确认的写操作；默认patch保留place/time/selected discovery/用户偏好，只有目标真正改变并用户明确采纳时replace。每次应用以expected_state_version、幂等键、精确快照/权限重验提交；失败保持前一个合法状态，新趋向未证不显示。Replay是只读复现合法历史提交事件和已保存状态，不重新运行专业/Provider任务或复活权限；重新执行必须作为获授权明确新Action。若旧源失效、无可读原数据，展示STALE/受限合法摘要/返回安全位置，不替换历史内容或越权还原。复盘不将个人数据活动自动升级L7/L8贡献。

实际Adapter生命周期：现有单根Host及6个adapter按surface和mount instance版本注册/替换；同一surface卸载仅清属于该instance的注册/订阅（不能清后来的instance），route/身份切换先解除旧订阅/私有context并重新订阅，避免旧closure或双事件。无合法project/task显示BLOCKED，不自动创建任务。接口保留现有getContext/getAllowedActions/getReturnAnchor/subscribeTaskState及onSuggestionAdopted(只候选)；真实任务通过唯一store，切面/刷新按可信当前identity和taskRef恢复，已终态停轮询。正反验收六面分别可见同Root真实Receipt/最新语义及目标级权限，快速切面/组件重挂载无旧订阅或双副作用，两个真实账号跨Project拒绝，旧源/权限失效和回程受限、失效相同对象不猜替换、C05/GL013现行限制继续。所有L6验收Gate之外独立运行；不能用静态类型或Demo证明。

### 11.3 HOME/EXP视图、逐边及用户确认状态（A18 W5a）

HOME正交topic/view_type，精确对象/视图/多父路径状态沿HOME V1.2 §10（同一对象、问题和ReturnAnchor保持，路径只取真实合法边）；EXP逐边RelationViewEdgeV1及图候选、DiscoveryRecord沿EXP V1.3 §10。ContextEnvelope可带路径与view_type的最小观察状态，目标重新核权，不能以UI view或edge ref代权限。当用户主动选择新Focus且合法时，沿既有Session/Transition/CAS在同一可信事务同步EvidenceContext、真实Trail/Branch head和receipt；观察/缩放/切换视图不产生Transition/兴趣。图候选必须两前置（合法授权且实际账本存在）+逐边验证，不用模型输出冒事实。SAVE_INSIGHT只在真实L7私有记录和L6原事件Receipt一致时标已保存；与D04成品、G4、正式发布独立，A线设计不授B线。撤权、失效、未知按既有P08和原任务回执，不复活旧上下文。
