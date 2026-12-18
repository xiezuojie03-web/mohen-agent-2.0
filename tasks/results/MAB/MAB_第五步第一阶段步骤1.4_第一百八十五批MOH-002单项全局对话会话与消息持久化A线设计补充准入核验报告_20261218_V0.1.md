# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百八十五批MOH-002全局对话A线设计补充准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0；分支：main
- 执行计划：PLAN V5.54 §4.2第一阶段步骤1.4；起始main HEAD：2a4266e7818433910e947e432cbdaa634de3ea0e
- 执行协议：TASK_EXECUTION_PROTOCOL V0.5
- 批次：MOH-002｜全局对话面板（策略总表原始行250）
- 最终分类：第4类“设计依据部分覆盖”；策略成熟度GAP_SPECIFIED_READY_FOR_DESIGN_TASK_BREAKDOWN；责任主线A｜设计依据补充。
- 本批性质：单项A线设计补充准入；只登记设计任务边界，不执行设计合同改写，不修改代码/API/Schema/数据库/权限/Runtime/部署；未运行测试/E2E/生产操作；未调用Provider、未产生费用。

## 一、断点与分类边界

- 起始正式步骤1.4累计248/308；39项历史断档已39/39完成；策略表60项四字段全空。
- 第二步主判定矩阵的Ⅱ类是历史生产验证必要性判定，不代表第四步设计依据完整；第四步II-1能力级审查矩阵row14和策略总表明确将MOH-002判为第4类。
- B3 V1.42确认唯一全局Host；Studio不得实例化局部Agent、第二消息线程或常驻聊天区。现有全局面板和Demo消息区属于前端展示，不构成真实对话服务或持久化历史。
- **准入结论：ADMIT_A_DESIGN_ONLY_LIMITED。** 只准入全局ConversationSession/Message对象与历史生命周期设计；B线工程保持HOLD，等待A设计完成、正式独立Reviewer签署、设计复核和Stage C专项授权。

## 二、入口与来源Blob SHA

| 来源 | Blob SHA | 本批用途 |
|---|---|---|
| 起始main HEAD | 2a4266e7818433910e947e432cbdaa634de3ea0e | 唯一执行基线 |
| PLAN V5.54 | ed297474f6b69c7f93855bbab8ff734be1f58390 | 当前步骤、顺序与准入边界 |
| CURRENT | b24b4b0f048bbc61b2f7f5ae9846c8c0191af153 | 起始断点248/308、下一项MOH-002 |
| 唯一308项策略总表 | 6b995067146dc9cbf17ed354c7f4b4ee6909afcf | MOH-002原始行250及四字段 |
| 第二步至第四步主判定矩阵 | fead5f3d4d94982a3d29b227711374bcdffb8ffd | CSV-row-250，第二步工程与第三步证据状态 |
| 第四步II-1设计审查矩阵 | ac7a7a588f87de50ee4d0dd74717068da0b1c2bc | row 14，确认全局对话历史设计缺口及Reviewer待签 |
| B3 V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee | §11.5.6唯一Host/Studio协作边界；§2.2、§1.1 |
| MOHEN_PRODUCT_EXPERIENCE_CONTRACT | 0db641a25048096aa31cf8e557489b5d3d06a536 | §2.1—§2.4全局伙伴/面板职责 |
| AGENT_CONTRACT | 55acae846b894bedd1337c51e7bf698f04bb3610 | Agent唯一主体、Context Projection边界 |
| EXPERIENCE_CONTRACT V2.2 | 9d001366ffaf8a262abc7883cc5885e0e15bc495 | ExperienceState/AgentMessage/TaskReceipt；无会话历史对象 |
| API_TOOL_CONTRACT | f21fdd2c134726bda7adfae4b25fd6a183438942 | §10.4及API-033/API-064历史对话候选路由 |
| PERSISTENCE_BINDING_CONTRACT | ba9b1ef96a94f10086bb63821dce52d900ac598b | ExperienceState/事件/Checkpoint持久化；无ConversationSession/Message绑定 |
| SECURITY_ACCESS_CONTRACT | 98839d2246689c31f6afcf36870119ff75db1802 | Principal、对象Owner、资源隔离和授权边界 |
| MohenHost.tsx | dc02569d74e38bcf29cd48ebc1ba82385cd8d872 | 全局面板、Live未发送、Demo消息区 |
| host-context.tsx | 725a7b80f755af1176f96c0351d80ec5cf2ccbeb | DemoAdapter提交与消息状态 |
| demo-session.ts | 0730af876ba2d6e7d666694ca06daa2433444b1a | DemoSession仅当前Tab sessionStorage |
| global-shell E2E源文件 | 8107f3a2a913a419b837594f49aced4dbf662079 | Live输入未发送与Demo测试定义；无本轮运行日志 |

## 三、B3与专业合同逐项核对

### 1. 已覆盖内容

- B3 V1.42 §11.5.6规定唯一Host由全局AppShell挂载；Studio只注册SurfaceContextAdapter，不实例化局部Agent、第二消息线程或常驻聊天区；Studio的“询问墨痕”必须调用全局Host并传最小Project上下文。
- MOHEN_PRODUCT_EXPERIENCE_CONTRACT §2.1—§2.4定义唯一全局智能伙伴、全局面板、呈现/交互/任务三轴分离、ContextEnvelope及主动提示原则。
- EXPERIENCE_CONTRACT已有ExperienceState.agentMessage、TaskReceipt、ExperienceAction和事件状态；API_TOOL_CONTRACT §10.4定义ContextEnvelope/TaskReceipt跨服务传输；这些定义可继续复用，但不能自动形成ConversationSession/Message历史。
- PERSISTENCE_BINDING_CONTRACT已有ExperienceState/事件/Checkpoint的L6物理映射责任；未定义ConversationSession/Message的独立持久化对象和历史查询绑定。

### 2. 当前工程事实

**前端与Runtime**
- MohenHost.tsx存在统一消息区、自然语言输入框和发送入口；Live模式提交只显示“未发送”，保留输入，不调用真实Agent或Provider。
- Demo模式可显示模拟消息；host-context.tsx只在DEMO模式调用DemoMohenAdapter.createTask。
- demo-session.ts明确DemoSession默认仅在浏览器当前Tab的sessionStorage保存，退出Demo/清除/会话过期即重置；不写localStorage、Supabase、生产API或第三方Provider。
- 当前Demo消息链不等于Live对话，也不等于跨登录/跨设备的真实历史记录。

**API与Owner安全**
- API_TOOL_CONTRACT中的API-033 GET /api/studio/conversations/:id与API-064 POST /api/studio/conversations属于Studio候选路由，不是全局Host会话合同。
- API-033当前按ID读取且缺Owner过滤；API-064创建会话不写Owner；API合同明确public.conversations当前缺owner_user_id，必须先隔离历史未知Owner、完成迁移预检/部署并加入SQL Owner谓词，才允许切换候选路由。
- B3 §11.5.6不允许Studio建立第二Agent/第二消息线程；不能把Studio候选路由未经审查直接复制成全局聊天服务。

**数据与生命周期**
- 未找到全局ConversationSession/ConversationMessage持久化对象、历史读取API、消息分页、保留/归档/删除、跨设备恢复和幂等重试的完整专业合同。
- ExperienceState.agentMessage、TaskReceipt.progress和DemoSession.messages分别属于体验投影、任务回执和演示快照；不能互相替代全局会话/消息真源。

### 3. 具体设计缺项

1. 全局会话与消息对象：主体Owner、会话范围、生命周期、消息角色/序号/状态、创建时间、版本、来源及上下文绑定尚未形成统一合同。
2. 会话边界：需定义一个全局Agent下多会话/单会话的分段规则、跨工作面延续、项目/任务上下文切换和回锚；不得创建第二Agent。
3. 历史读取：缺少按Owner隔离的会话列表、单会话消息读取、游标分页、排序和加载更多规则。
4. 保留/删除：缺少消息/会话保留期限、归档、删除、匿名化、用户可见状态和恢复边界。
5. 跨设备：缺少服务端持久化及跨浏览器/重新登录/跨设备一致性合同。
6. API与安全：API-033/064是Studio候选路径且Owner安全阻断未解除；没有全局Host专属、经Owner隔离的历史读写合同。
7. 异常恢复：缺少发送中断、重复提交、流式响应中断、重试幂等、会话过期、历史游标失效、撤权、删除和数据库不可用的处理。
8. 验收：现有E2E只定义Live输入不发送与Demo模拟，不覆盖真实对话、历史恢复、分页、Owner隔离、删除和跨设备。

## 四、A线设计任务准入与边界

**准入：ADMIT_A_DESIGN_ONLY_LIMITED。**

A线应围绕唯一全局Host补齐ConversationSession/Message生命周期合同，优先审查是否能安全复用现有public.conversations及其服务；不得直接复制Studio路线或先建第二套会话库。交付至少明确：

1. **对象与Owner：** ConversationSession、Message的语义归属、Principal Owner、会话状态、消息角色/序号/内容/时间/发送状态/版本/幂等键/证据与工具引用；是否需要独立Message对象须经物理Schema核验后决定。
2. **全局会话语义：** 一个唯一Agent如何管理多个会话、当前工作面与Project/Task/Revision上下文如何按Turn绑定、切换工作面后如何延续/隔离、ContextEnvelope如何引用精确上下文版本。
3. **历史读取：** 按Principal Owner读取会话列表与消息，定义分页游标、顺序、加载更多、空态、搜索范围和失效游标处理。
4. **保留与删除：** 定义会话归档、用户删除、保留期限、匿名化、审计及备份恢复；区分删除会话与删除源对象/作品/Task。
5. **权限：** 服务端从可信Session派生Principal；不得接受客户端owner_user_id；跨Owner/旧无Owner记录拒绝或隔离；Project/Task/Revision引用在每次消费时重新核权。
6. **API：** 定义逻辑创建/列举/读取/发送/重试/归档/删除请求响应、幂等和错误语义；先审查API-033/064及等价服务，不为UI按钮机械新增Route。
7. **持久化：** 对现有public.conversations及消息表示做只读Schema/Owner核验；现有owner_user_id缺口与未知Owner历史行必须先隔离；只有证明无法复用且另获授权，才提出最小Migration/新表。
8. **异常与验收：** 覆盖会话失效、消息重复、流式中断、网络/DB故障、版本冲突、撤权、删除、跨设备并发和历史恢复；验证真实Live对话、跨工作面唯一会话主体、分页、Owner隔离和删除保留规则。

**明确禁止：**
- 不建立第二全局Agent、Studio局部Agent或第二消息线程。
- 不把DemoSession/sessionStorage作为生产会话真源。
- 不直接复用存在Owner缺口的API-033/API-064，不绕过public.conversations历史Owner隔离。
- 不新增Route、表、列、索引、Migration、RLS/GRANT或生产数据。
- 不在本批接通Live Agent Runtime、Provider或真实对话服务。
- 不新增Owner产品方向决策；按MAB-OWNER-PD-20261216-01转译。

## 五、准入状态与下一项

- MOH-002四个步骤1.4字段独立写入；原分类、FE/BE/DATA/E2E、来源、依赖、Owner边界及其他字段不变。
- B线工程保持HOLD，等待A设计完成、正式独立Reviewer签署、设计复核和Stage C专项授权。
- 86 NOT_VERIFIED、G229 G_HOLD_RETAINED、A_G关系待核实、E2E NOT_VERIFIED继续保留。
- 本批后正式步骤1.4累计249/308；四字段全空59项；39项历史断档39/39完成。
- 下一项：MOH-006（策略总表原始行251）；不得跳过或重排。
- 本批未运行测试/E2E/生产操作；未调用Provider、未产生费用。

## 六、提交与回读

- 本批原子写入：本报告、策略总表MOH-002四字段、progress、CURRENT、PLAN V5.55。
- 提交后回读核对308×39、逐行39列、249/308、59项空白、MOH-002报告定位、39/39历史断档和下一项MOH-006。
- 提交SHA由Git历史核验，不在本报告自引用。
