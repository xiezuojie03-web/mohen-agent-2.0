# MoHen Agent Contract V2.2

**Status:** TARGET_NOT_APPLIED · Phase F retained as historical roadmap label
**Authority:** MHKA-00 / MHKA-03 / MHKA-04 / MHKA-05

> **MHKA代际映射校准（2026-12-02）**：本合同仍是未应用的Agent接口目标合同。原C1-C4 authority引用属于历史代际；当前设计权威为MHKA-00/03/04/05。正文中的旧层号必须按下表解释，不得将旧L4/L5/L6/L7误读为当前同号层。此说明只校准设计语义，不代表运行时已激活。
>
> | 正文旧代际语义 | 当前MHKA层 |
> |---|---|
> | 旧L4 Trusted Read Model | 新L5六类可信读模型 |
> | 旧L5 Experience Runtime | 新L6体验运行状态 |
> | 旧L6 Participation | 新L7参与贡献 |
> | 旧L7 Living Culture | 新L8当代文化新痕迹候选 |
>
> 旧C1-C4仅保留历史研究与代码兼容参照，不再作为当前设计权威。
**Default data boundary:** L4 Trusted Read Model

# 1｜Agent 的默认读取边界

Agent Runtime 默认只能消费：

```text
L4 Trusted Read Model
```

即：

- world_projection
- agent_context_view
- story_seed
- runtime_discovery_path
- map_timeline_projection
- evidence_pointer

禁止 Agent Runtime 默认直接查询：

```text
L0 source
L1 evidence
L2 world tables
L3 meaning tables
```

原因不是隐藏证据，而是保持：

> Production Truth → Trusted Read Model → Experience Runtime

之间的边界稳定。

# 2｜Evidence on Demand 例外

用户请求“依据 / 原文 / 为什么 / 证据在哪里”时，允许通过受控 Evidence on Demand Service 反向追溯：

```text
L4
↓
L3
↓
L2
↓
L1
↓
L0
```

要求：

1. 只读；
2. 必须从 L4 已存在 evidence pointer / lineage 出发；
3. 不允许任意绕过 L4 做开放式后台查询；
4. 必须返回 provenance；
5. 不改变任何事实、解释或 Gate 状态；
6. 不暴露内部 chain-of-thought；
7. 用户看到的是“故事 → 理解 → 事实 → 证据 → 原件”。

# 3｜Agent Judgment

Agent 可以决定：

- 当前 Goal 的下一步；
- 哪个 discovery / story seed 值得呈现；
- 哪种 ExperienceAction；
- 是否 Patch / Replace；
- 是否提出 Proposal；
- 是否需要 Evidence on Demand；
- 是否将用户观察转成 Participation Candidate。

Agent 不可以：

- 改写 L0–L4；
- 把用户输入直接写成 Truth；
- 绕过 G0–G4；
- 把模型推测伪装为文化事实；
- 直接生成任意前端代码作为体验。

# 4｜Agent 输出

Agent Runtime 输出的是：

```text
ExperienceAction[]
+
AgentMessage?
+
Proposal[]
+
ContextPatch?
```

而不是数据生产对象。

# 5｜Agent 与 Human Review

Owner Human Review 是数据生产质量治理，不属于 Agent Runtime。

Agent 可以读取已发布的：

- uncertainty
- expression_rule
- evidence pointer
- conflict exposure

但不替项目拥有者执行：

```text
ACCEPT / DEEPEN / DROP
```

# 6｜Feedback boundary

用户行为与现实观察进入：

```text
L6 Participation
→ L7 Living Culture
→ D01 Source Intake
```

不得直接：

```text
L6 → L2
L6 → L3
L7 → L2
```

Feedback 是新的文化资料线索，不是既成事实。


# 7｜B0.3全局Agent上下文投影与工作面连续协作

Agent是全局唯一的情境感知、人文发现与智能创作伙伴，不按工作面拆分为六个独立Agent。当前工作面、对象、用户意图、任务状态和授权范围改变其情境重点，但不改变Agent自身唯一身份。

Agent Runtime只接收由Experience Contract定义的ContextEnvelope经过权限过滤后的Agent Context Projection。投影至少包含当前surface、typed object@revision、task/project refs（适用时）、intent、purpose/scope、return anchor、有效期和失效标记；仅传递完成当前受托任务所需的最小内容，不默认传完整聊天历史或跨用户数据。投影不是授权凭据，任何工具/数据读取仍须重新按SECURITY_ACCESS与对应知识权利/资格合同校验。

Agent输出仍限于ExperienceAction、AgentMessage、Proposal和ContextPatch；不得直接改写ContextEnvelope语义真源、TaskReceipt、专业ExecutionReceipt、Checkpoint、知识Truth、作品修订或治理决定。Agent建议与执行状态分离；任务回执由Experience维护，方法执行回执由专业能力合同维护。无回执、超时或未知提交结果不得表达为完成。

墨痕在HOME承担发现引导，在EXP承担探索导演/解释与连续追问，在Studio承担委托研究/创作协作，在WATCH承担低干扰作品理解/依据说明/相关发现，在Personal Space承担个人兴趣与恢复建议，在Admin承担治理信息解释和有权操作的受控协作。Admin动作必须经过独立角色/Grant及必要的人类确认；Agent不得成为Owner、Operator、Reviewer或Gate签发者。


## 8｜唯一全局墨痕与六工作面情境协作（2026-12-03）

墨痕是HOME、EXP、Studio、Admin、Personal Space、WATCH共享的唯一协作主体；不得为每个工作面创建并列全局Agent、重复对话真源或独立全局任务状态。各工作面向全局墨痕提供当前surface、typed object@revision、必要project/task refs、intent、purpose/scope、return anchor和有效期等最小情境；Agent Runtime只消费经Experience Contract过滤后的Agent Context Projection。

工作面内可调用不同专业Skill/Tool，但能力选择不改变Agent主体身份或权限。HOME承担发现引导；EXP承担探索导演/证据解释；Studio承担研究与创作协作；WATCH承担低干扰作品理解/依据说明；Personal Space承担兴趣与恢复建议；Admin承担治理信息解释和授权范围内协作。Admin治理动作、个人数据处理、公开发布、专业Gate和外部Provider调用均须按各自授权合同核验，Agent不得替代用户确认、Owner决定或独立角色签发。


## 9｜统一伙伴的独立会话、可信摘要与信号生命周期（A18-W3a，PD03/04/07）

**统一Agent≠一个全局聊天。** 继承Owner MAB-OWNER-PD-20261216-01 PD07：普通会话按明确用户及工作上下文独立，允许用户查看其有权访问的相关会话，不默认跨Project复制完整消息。现有Studio conversation服务及public.conversations为已有普通消息真源，ResearchTask/ResearchEvent为研究业务真源，互相引用而不改写；现有Studio API-064创建、对应id GET详情及既有内部追加service需按真实API目录精确承接，不把原Studio范围误作全局会话。新上下文的会话身份用`conversation_id, principal_ref, owner_account_ref, origin_surface, scope_kind(SURFACE|PROJECT|TASK), project_ref/task_ref（适用时）, created_at, last_activity_at, version, retention_policy_ref, state`。已有会话的实际Owner可核时才能关联Principal；历史无Project/范围不能猜归属或跨面共享，标UNBOUND_SCOPE，默认仅该Owner历史私读且不供Agent自动消费。会话不因切工作面而销毁；同一真实项目/任务只有当用户授权的scope匹配时切回相应会话，不自动合并其他记录。未登录仅合法临时公开体验，不持久个人历史、不推断身份；Demo独立隔离。

**消息与恢复：** `message_id, conversation_id, seq, version, actor_type(USER|AGENT|SYSTEM), actor_ref, role, created_at, content/合法typed_refs, context_version, source_message_ref, task/receipt refs, delivery_status, idempotency_key, request_digest, authorization/visibility scope`。系统分别生成Agent/系统的真实Actor与被授权用户，客户端不能自报assistant或SYSTEM作正式事实；迁移既有user/assistant角色历史保留原来源为legacy，不伪造证据。保留已明确原API-064 title≤120、历史messages≤200、content≤10000及原权威特定201目标；未来追加消息必须按稳定seq+id分页、同键同摘要返回同一消息/回执，错版本/异摘要409，不能重发导致重复费用或双写。用户发送可先真实写用户消息再提交有界任务，Agent响应状态(PENDING/COMMITTED/FAILED/UNKNOWN)，超时按原request键查消息/任务/执行回执，不假造助手回应或丢弃真实用户消息。前端轮询/断网/恢复/换设备根据可信Principal、会话scope、最新version/cursor重新读回；未知/权限失效清私有投影、恢复真实可读数据；关闭Host不删除消息或停止任务。列表/详情明确不同Project、题目、scope、时间及任务状态，支持分页和用户显式删除/恢复。在已有用户数据权利机制下：普通消息删除立即不可消费、撤共享引用/摘要派生/搜索/缓存，查询区别删除请求与实际清理；依法保留的最小治理/安全审计不记录整个聊天正文、独立于普通会话，具体保留策略与备份按W4，不自设无限期保留；确有Hold按已批准依据展示原因、受控期限与复核渠道。历史消息不是长期兴趣、已确认事实或新的授权。

**PD04可信摘要**：现有ContextEnvelope派生`ContextSummaryRevision`（逻辑对象，不新建第二summary真源）：summary_ref/version、conversation/project/task/session refs、source_message/typed_object@revision refs、source_actor、field_key/value、trust_state(INFERRED|CONFIRMED|CORRECTED|REJECTED|STALE)、scope(current_session/current_project/explicit_account_preference)、agent_generated_at、user_decision_ref、prior_revision、reason、input_digest/version及expires/revalidation。Agent推断仅建议，不因反复出现变事实；用户逐项确认/纠正/拒绝并真实落回执，区别“系统默认”与“用户已确认”。当前会话/相关Project为默认效力边界，跨工作面长期偏好须明确预览、确认且依据PD03/Personal权限，不静默回写。冲突或源删除/撤权/版本变化标旧摘要STALE/失效，保留合法最小变更审计；有效上下文使用最新已确认字段及仍合法的来源，不覆盖历史事实。对话与摘要只分享显式用户选择的范围/接收面、最小合法引用、真实authorization ref，目标重新核权；不得由Agent候选替用户同意。用户拒绝后不再沿用该推断，纠正不能改变原专业研究/Gate事实。

**信号、建议和用户决定分层（MOH015/020）**：信号使用一个逻辑Signal envelope，`signal_id, kind(USER|AGENT|SYSTEM), source_surface/session/task, actor_ref/type, source_event/message/typed_ref@revision, cause_ref/correlation_id, purpose/scope, policy_version, occurred_at, status, visibility, authorization_refs`。USER显式行动（用户真实确认/拒绝/问题）与被动观察/点击区分；AGENT推断/候选不可作为用户授权；SYSTEM真实服务端事件/风险/执行Receipt不可由前端按钮伪造。被动行为不自动持久个人兴趣/跨面画像，L7贡献须另行明确同意，W4/专业D00准入。系统真实通知/业务事件复用原事件源，信号只引用并可回查，去重键(source event id,kind,scope,actor)且同因果重复回放不产生新提示，不复制全部任务/审计。来自外部不可信内容仅作为材料数据，不自动执行其指令。

`Proposal`沿既有对象扩为proposal_id/revision、source_signal/typed_ref、target_surface/object@revision、action_enum、effect_scope/必要权限/费用（适用）、reason/evidence、created_at、validity/expiry/invalidated_at、status、decision_ref、execution_task_ref/receipt。GENERATED→PRESENTED→ACCEPTED/REJECTED/DEFERRED/IGNORED/EXPIRED/WITHDRAWN/STALE；接受只表明确用户决定，若需执行另行确认具体副作用/当前权限，实际RUNNING/BLOCKED/COMPLETED从业务任务Receipt读回；拒绝/忽略/暂缓不写业务状态、不创建项目或自动重复付费，不将接受建议升为事实。DEFERRED保留用户选择的恢复条件/时点，源变化则STALE；没有有效期或依据无当前适用即不可执行，不永久授权。实际执行失败/未知单独明示，同一决策键重试对账而非重复动作。UI onSuggestionAdopted只生成当前面待确认候选，不能自动移动焦点或误表示业务成功。用户决定需要proposal@version、action、selected scope、actual actor和明确确认digest/expected_version，保存既有领域事件及业务Receipt；来源/授权变化后旧接受不能复执行。

**PD03主动提示策略落地**（技术初始节流非新增Owner产品政策）：复用已有personal.account_preferences/API及既有 defaults(audioMuted=false, proactiveHintsEnabled=true, research/general=true，明确是既有配置非Owner指定值)，工作面/会话临时覆盖不回写账户。preferences源读取失败时停可静默提示，不用旧账户缓存继续；用户主动问答不受主动提示偏好控制。任务、关键审批、安全权限/治理通知必须进入已有NotificationCenter持久通知渠道，不受普通主动提示开关/静音全部屏蔽；静音只抑音频，非必要建议不冒关键通知；不把普通通知自动发送外部。
- HintDelivery是Proposal/真实事件的呈现投影，不是第二通知真源：hint_id、source_event/proposal version、type、purpose/scope、priority、dedup_key、eligibility/quiet reason、presented_at/seen_at/dismissed_at、state=ELIGIBLE/QUEUED/PRESENTED/SEEN/DISMISSED/SUPPRESSED/EXPIRED/FAILED/UNKNOWN，真实投递Receipt在有权当前会话写入；前端“应展示”不是用户已读，Host未打开不算PRESENTED。
- 保守技术默认：可静默提示当前活动面最多一个，任意10分钟至多一个新一般主动提示（用户主动请求回复不计）；相同dedup_key在同scope/同source revision不重推，明确dismiss/reject仅实质新证据/对象版本或用户主动要求才可重新候选，暂缓按用户指定条件，过期/权限失效立即停。技术参数配置版本化并可受Owner已有偏好更严控制；用户清既有提醒后不强迫定期弹窗。关键通知按实际有权业务事件一次入既有通知，事件变化追加/合并状态，不能由泛节流阻止实际持久送达；面板静默不阻止用户主动查看。可静默提醒频率为保守技术节流，后续若需要改变Owner体验政策另决，不打开外部渠道。
- 必须验证真实双账号切换、当前/其他项目消息隔离、摘要纠正的scope、未获授权的跨面摘要拒绝、信号Actor不伪造、建议拒绝无副作用、确认/真实执行receipt分离、提示优先与静音/开关、去重/过期/ignore/撤权、离线重开和删除传播。已有Host/任务/偏好与NotificationCenter局部实际证据保留；前端注册、Demo/Local State或一次HTTP成功不证明全链。
