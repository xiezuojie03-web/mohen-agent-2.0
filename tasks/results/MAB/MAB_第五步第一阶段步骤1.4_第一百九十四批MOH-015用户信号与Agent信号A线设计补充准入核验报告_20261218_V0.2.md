# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百九十四批MOH-015用户信号与Agent信号A线设计补充准入核验报告（V0.2）

> 纠错说明：V0.1将下一项按能力编号推断，未遵循策略总表原始行序。回读确认MOH-015之后的第一条空白记录是MOH-017（原始行260），不是MOH-016（原始行260）。本V0.2纠正下一项指针，V0.1保留为历史版本并由本版替代。

- 日期：2026-12-18（UTC+8）；仓库：xiezuojie03-web/mohen-agent-2.0；分支：main
- 起始main HEAD：e6aacaf3e55584a217a23c532676d87e19341dcd；PLAN V5.64；策略总表Blob（写入前）：16705849357b2d18a4d805e5673d9577e290ac88
- 能力：MOH-015｜用户信号与Agent信号；策略总表原始行259
- 分类：第4类“设计依据部分覆盖”；责任主线A｜设计依据补充
- 准入结论：ADMIT_A_DESIGN_SUPPLEMENT_ONLY。本批只准入既有GlobalMoHen Conversation/Signal合同的定点设计补充；不表示设计增量已完成，不准入B线代码或任何生产操作。

## 一、先纠正B3依据映射

原策略表将MOH-015的当前B3依据写为B3-CL-UX-001和“第2.2节；附录C.2”。逐项回读B3 V1.42稳定条款索引后确认：

- B3-CL-UX-001实际是全局视觉参数、导航/Footer/移动底栏共享参数，不是Conversation/Signal语义合同。
- 附录C.2实际是B3历史自检与H1/H2专项审计，不是信号分类设计。
- B3-CL-HOST-001定义唯一Host、三条状态轴与跨工作面协作边界；当前位置§1.1、§2.2、§3.7、§6.1。
- B3-CL-RUNTIME-001定义Host UI、Adapter、类型、Live Runtime及Task/Event/Receipt证据层；当前位置§2.2、§3.7、§5.2、§6.1、附录A。
- B3-CL-ENV-001定义ContextEnvelope产品语义、Agent投影、API传输、机器实现及权限重核；当前位置§1.1、§3.7、§5.2。

因此，策略总表现行定位修正为B3-CL-HOST-001、B3-CL-RUNTIME-001、B3-CL-ENV-001，当前章节并集为§1.1、§2.2、§3.7、§5.2、§6.1、附录A。历史第四步矩阵row21及其原始Blob保留历史证据，不重写历史矩阵；本批纠正唯一策略总表的当前B3映射。

## 二、现有合同覆盖与缺口

| 现有依据 | 已覆盖内容 | 未覆盖/限制 |
|---|---|---|
| B3 V1.42 / HOST、RUNTIME、ENV稳定条款 | 唯一Host、跨工作面协作、ContextEnvelope、Adapter、Runtime、Task/Event/Receipt证据边界 | 没有正式USER/AGENT/SYSTEM SignalEnvelope/SignalEvent分类与完整来源审计合同 |
| AGENT_CONTRACT V2.2 §7（TARGET_NOT_APPLIED） | Agent Context Projection；Agent输出限ExperienceAction、AgentMessage、Proposal、ContextPatch；Agent建议与执行状态分离 | 无UserSignal/AgentSignal/SystemSignal对象；目标合同未应用 |
| EXPERIENCE_CONTRACT V2.2 §9.3（TARGET_NOT_APPLIED） | ContextEnvelope、TaskReceipt、Agent Context Projection、ExecutionReceipt/Checkpoint分层；TaskReceipt含AWAITING_USER_CONFIRMATION等状态 | TaskReceipt是服务端任务状态投影，不是用户确认事件；无统一Signal分类 |
| API_TOOL_CONTRACT §10.4（DESIGN_CANDIDATE_NOT_APPLIED） | ContextEnvelope/TaskReceipt序列化、校验、鉴权和跨服务传输 | 只负责传输，不拥有信号语义；没有信号事件API合同 |
| AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT | DelegationEnvelope、ExecutionReceipt、Checkpoint与TaskReceipt层级分离 | 专业执行回执不能替代用户意图、用户确认或系统信号分类 |
| apps/web/app/lib/mohen/types.ts | AgentMessage、Proposal、TaskReceipt等前端类型 | AgentMessage仅有role=user/mohen、kind、simulated等展示字段；没有可信Actor/Source/Provenance/Explicitness/Audit |
| packages/agent-runtime/src/types.ts | Agent意图、认识论标签等类型 | 未定义三类Signal对象或共同信号封套 |

### 直接代码证据

1. apps/web/app/lib/mohen/types.ts#L126-L133：AgentMessage仅有id、role、kind、text、simulated、createdAt；role=user/mohen是显示角色，不是可信主体证明；simulated是Demo标记，不是来源审计。
2. apps/web/app/lib/mohen/types.ts中的Proposal.requiresConfirmation是确认要求，不是已经发生的用户确认事件。
3. apps/web/app/components/MohenHost.tsx Live分支仍HOLD；当前Host没有真实全局Signal事件消费链。
4. apps/web/app/api/mohen/ask/route.ts是独立同步研究问答Route，不是全局Host任务/事件网关。
5. packages/agent-runtime/src/types.ts没有UserSignal/AgentSignal/SystemSignal分类类型。
6. EXPERIENCE_CONTRACT §9.3中TaskReceipt状态由有权服务端提交；AWAITING_USER_CONFIRMATION表示任务正在等待确认，不表示用户已经确认。
7. API_TOOL_CONTRACT §10.4只定义ContextEnvelope/TaskReceipt传输，不能据此推定真实Signal持久化或Live Runtime已接通。

## 三、必须遵守的Owner产品政策

本项遵循既有Owner批准的GlobalMoHen Conversation/Signal方向，不重新提交产品方向：

- USER信号：只能来自用户明确表达或明确执行的操作。Agent推断、预测、建议、摘要不能冒充用户意图。
- AGENT信号：来自Agent的判断、推断、建议、计划或生成内容；必须明确标记来源和生成主体，不能自行获得用户授权。
- SYSTEM信号：来自任务状态、工具调用、权限/Gate结果、执行回执、系统事件等；不能冒充用户确认。
- Agent Runtime必须覆盖State、Context、Memory、Permission、Tools、Live Data、Evaluation七个维度，并贯穿Permission、Audit、Accountability。
- MAB-OWNER-PD-20261216-01的PD-07仅约束会话/消息历史不得自动升级为用户长期偏好、已确认事实或授权指令；它不是独立的信号分类决策。当前仓库/检索记录未提供独立信号分类决策编号，不虚构编号。

## 四、A线设计补充准入范围

以下为下一步设计补充的最低合同边界，不是本批已实现的数据库/API字段：

### 1. 共同SignalEnvelope

至少明确signal_id、signal_class（USER/AGENT/SYSTEM）、actor_kind、actor_ref、source_kind、source_ref、provenance_refs、explicitness、created_at、correlation_id、causation_id、target_refs、policy_version、audit_ref，以及必要的有效期、撤回/失效状态与不可变历史关联。

### 2. 三类信号的语义边界

- USER：explicit user message/action；必须有可信用户Actor和原始输入/动作引用。推断兴趣、默认偏好、Agent总结不得自动升级为USER信号。
- AGENT：generated/inferred/recommended；关联Agent run、模型/Runtime版本、最小Context引用、输入来源和证据引用；不能签发权限、Gate、用户决定或真实任务完成。
- SYSTEM：system/tool/permission/Gate/task/execution event；关联真实事件源、服务、状态、Receipt/Checkpoint/Gate引用和Trace；不能生成用户确认。

### 3. 独立UserConfirmationEvent

用户确认必须是单独、明确、可审计的USER事件，并绑定可信actor_ref、精确action/Proposal digest、目标对象及object@revision、purpose/scope及影响范围、明确confirm/reject决定、created_at、idempotency_key、policy_version、audit_ref及有效期。

Agent建议、系统状态、TaskReceipt状态、页面停留、默认选项或模糊措辞均不得代替确认。执行前服务端仍须重新核验Actor、Owner/Project、Grant、权限、对象Revision、资格、权利、撤权和当前状态。

### 4. 生命周期、持久化与审计

- 信号事件采用追加式历史；更正、撤回、失效通过新事件记录，不覆盖原始来源。
- 需要区分CREATED、PRESENTED、CONFIRMED、REJECTED、EXECUTED、FAILED、EXPIRED、REVOKED等语义；具体状态转换由后续设计合同确定。
- 不复制ConversationSession/Message、Agent Runtime、ResearchTask、TaskReceipt、ExecutionReceipt、Checkpoint或Gate真源；Signal只持有合法引用和最小必要元数据。
- Agent建议与执行状态分离；TaskReceipt、ExecutionReceipt、Checkpoint、UserConfirmationEvent分别保持语义Owner。
- 未知结果、重复提交、过期确认、撤权、跨Owner、对象Revision变化、工具失败、无来源/无审计等均失败关闭。

### 5. Agent Runtime与验收边界

设计补充必须逐一映射State、Context、Memory、Permission、Tools、Live Data、Evaluation，并把Permission、Audit、Accountability作为横切控制；至少覆盖Agent推断被展示但未确认、用户明确确认与拒绝、系统任务完成但用户未确认、工具结果失败/未知/重试、过期/撤权/对象Revision变化、跨Owner/跨Project拒绝、重复事件幂等、来源引用/Actor/Provenance和审计链完整性。

本批不指定最终物理表、HTTP路径、Migration或RLS策略；这些应在A线设计补充中与现有合同逐项对齐，另行授权后方可施工。

## 五、准入结论、限制与下一项

- ADMIT_A_DESIGN_SUPPLEMENT_ONLY：只准入既有GlobalMoHen Conversation/Signal合同的定点设计补充。
- 不准入B线代码：AGENT_CONTRACT/EXPERIENCE_CONTRACT仍TARGET_NOT_APPLIED，API_TOOL_CONTRACT仍DESIGN_CANDIDATE_NOT_APPLIED；全局Host Live Runtime和真实信号持久化未接通。
- 86保持NOT_VERIFIED；G229保持G_HOLD；A_G依赖未闭合；E2E无法验证。
- 不设置MAB项目级外部Reviewer；ChatGPT技术自检/交叉核验，Owner负责项目级最终验收；G0—G5专业Gate Reviewer职责不变。
- 本批未修改应用代码/API/Schema/DB/Migration/RLS/GRANT/Storage/Runtime/生产数据/部署；未运行测试/E2E/生产操作；未调用Provider、未产生费用。
- 本批后步骤1.4累计258/308；剩余50项四字段全空；下一项MOH-017｜对话历史连续性（策略总表原始行260），仍按原始顺序独立核验。

## 六、来源Blob SHA

| 来源 | Blob SHA |
|---|---|
| 起始main HEAD | e6aacaf3e55584a217a23c532676d87e19341dcd |
| PLAN V5.64 | 27e0daffc46742bc3abdd810152481216cb680d4 |
| CURRENT | 6c69ca273808e694213db34235fc58dedaf06ba8 |
| progress | f70a6b1557f72d29a78dfeaa9df35cb355d16d37 |
| 策略总表（写入前） | 16705849357b2d18a4d805e5673d9577e290ac88 |
| B3 V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee |
| AGENT_CONTRACT V2.2 | 55acae846b894bedd1337c51e7bf698f04bb3610 |
| AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT | 1d7a3fdb46302a3c6607bc47ced424a6c1f347e3 |
| EXPERIENCE_CONTRACT V2.2 | 9d001366ffaf8a262abc7883cc5885e0e15bc495 |
| API_TOOL_CONTRACT | f21fdd2c134726bda7adfae4b25fd6a183438942 |
| apps/web/app/lib/mohen/types.ts | 270a8e7bf99a74d9dd7b34fabc84a68c5217dc1c |
| packages/agent-runtime/src/types.ts | ee9bb130da648b1cbc8a2e523c31a9a8a872c982 |
| MohenHost.tsx | dc02569d74e38bcf29cd48ebc1ba82385cd8d872 |
| /api/mohen/ask Route | 0fd4c7a3a240be869c2abd3b60201d0d6f8c30fd |
| MAB Owner决策（PD-07） | 6f556dd6dba9ce815373b47a8d5ec3e0b48ca25b |

## 七、原子提交与回读

- 本报告、策略总表MOH-015、PLAN V5.65、CURRENT、progress、AUTHORITY_INDEX同一Git tree/commit原子写入。
- 回读核验：308项记录、39列；MOH-015四个步骤1.4字段与报告定位一致；B3稳定条款定位已纠正；累计258/308，空白50项，下一项MOH-017。
- 不改变能力分类、不改写第四步历史矩阵，不将A线设计准入误报为设计完成或代码准入。
