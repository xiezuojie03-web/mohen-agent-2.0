# MAB第五步第一阶段步骤1.4｜第八十五批 KNO-007 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`
- 分支：`main`
- 起始HEAD：`b5aeccd2bf705356d947618a5545aaa26bde652c`
- 执行依据：PLAN V4.48 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：KNO-007｜L6运行体验记录
- 批次类型：单项独立施工准入核验（A线设计补充准入；不释放B/C工程施工）
- 步骤1.4计数：91/308 → 92/308
- 策略总表原始行序下一项：KNO-010｜历史事实与体验分离

## 1. 核验结论

**ADMIT_A_DESIGN_ONLY_LIMITED**

附加限制：**HOLD_B_ENGINEERING_PENDING_DESIGN_REVIEW_AND_STAGE_C_AUTHORIZATION；KEEP_G229_G_HOLD；KEEP_86_PASS_NO_RETEST；KEEP_79_RELATION_CONFIRMED_PRODUCTION_EVIDENCE_HOLD。**

KNO-007按第四步第五批C分类来源为第2类“设计依据缺项”。B3 V1.42第3.2节（原§11.4.4—§11.4.7）及第5章已有EXP/WATCH分域Session与播放接口，但缺少统一Agent运行Trace、事件、终态记录、重规划/回放及关联对象/Revision/Receipt字段的能力级工程合同。

现有专业合同已定义ExperienceSession/事件/TaskReceipt与Agent WorkflowRequest/DispatchPlan/ToolCall/WorkflowEvent/Checkpoint/ExecutionReceipt等对象及其唯一Owner。A线任务不是新建第二套Trace、Event、Receipt或Checkpoint系统，而是把这些既有合同映射到唯一B3，明确对象关系、状态轴、持久化边界、跨工作面引用、用户可见运行记录、权限/隐私、失败恢复和验收。

**本批仅准入A线定点设计补充。** 不实施B线代码、API、Schema、权限、Agent Runtime、生产事件写入或部署；A线设计完成并经适用独立Reviewer复核前，不释放B线工程施工，Stage C仍需另行授权。

## 2. 权威依据与对象真源

- 唯一施工计划：PLAN V4.48 §4.2第一阶段步骤1.4。
- 唯一策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，执行前Blob `f679032b455cacfe561b527df5f85b9803883bec`；KNO-007第2类、`DESIGN_GAP_CONFIRMED_READY_FOR_TASK_BREAKDOWN`。
- 第五批C分类来源：`tasks/results/MAB/MAB_第四步全平台补充_第五批C_联合能力映射与B3七类分类_20261215_V1.0.md#L95`，Blob `d8c323319925dca6554a87a22e3d4657b68a6186`。
- 唯一B3：V1.42第3.2节（原§11.4.4—§11.4.7）及第5章（原§13.3/§13.4/§13.6），Blob `7a82f6410396a44193484311eafc095c3b4c95ee`。
- Experience唯一语义Owner：`specs/EXPERIENCE_CONTRACT.md`，Blob `9d001366ffaf8a262abc7883cc5885e0e15bc495`。§9.2—§9.4定义ExperienceSession、ExperienceEvent、TaskReceipt及与ExecutionReceipt/Checkpoint的层级。
- Agent专业执行唯一Owner：`specs/AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT.md`，Blob `1d7a3fdb46302a3c6607bc47ced424a6c1f347e3`。§5/§8/§9及KAD6.1定义AgentWorkflowRequestV1、AgentDispatchPlanV1、ToolCallEnvelopeV1、WorkflowEventV1、WorkflowCheckpointV1、DelegationEnvelope、ExecutionReceiptV1及恢复/状态轴。
- Agent边界：`specs/AGENT_CONTRACT.md`，Blob `55acae846b894bedd1337c51e7bf698f04bb3610`。Agent输出限ExperienceAction、AgentMessage、Proposal、ContextPatch；不得直接改写ContextEnvelope、TaskReceipt、专业ExecutionReceipt、Checkpoint、知识Truth、作品修订或治理决定。
- Mapping：`Mapping:M5-01`；与EXP、WATCH、Studio/M5 Task/Receipt/Checkpoint及跨工作面体验状态关系明确，按第四步反向审查结论继承。

## 3. 现有对象与当前main工程证据

### 3.1 体验Runtime：内存状态机，不是持久化Trace服务

`packages/experience-engine/src/experience-runtime.ts`，Blob `09e22e10167c42399dcb8bbd78bc6b5af5130b42`：

- 维护场景索引、trail、证据开合、follow-up意图、replan计划、replan视角和patch状态。
- 代码注释及实现是纯reducer/派生状态；无DB/网络持久化，不生成统一Agent Run Trace、事件账或终态回执。
- Trail数组中的导航/replan动作是体验状态，不等于L6完整事件账，也不等于Agent WorkflowEvent/ExecutionReceipt。

### 3.2 EXP：有私有会话，但会话元数据不等于运行Trace

- `apps/web/app/api/explore/sessions/route.ts`，Blob `ab46bbd67dcfcf750a37abbbdba7eb7e8b89e89a`：登录用户创建会话，写入`public.explore_sessions(session_id,intent,origin_snapshot,owner_user_id)`。
- `apps/web/app/api/explore/sessions/[id]/route.ts`，Blob `fbf79069fea09b8675d87985e451256dc0238b4c`：Owner-only读取、改名、归档；没有统一事件流/Agent编排步骤/终态Receipt读写。
- `apps/web/app/api/explore/sessions/[id]/query/route.ts`，Blob `37b88bfd99fb4034b1d21d6234920f1adc7081e6`：会话内追问调用`runResearch`；不等于已形成持久化Agent Workflow Trace。
- 现有Session保存入口意图、Origin快照、Owner和标题/归档状态；不等于用户操作事件、Agent子任务、ToolCall、Replan、Checkpoint或完整终态记录。

### 3.3 WATCH：播放进度不是Agent运行记录

`apps/web/app/api/watch/sessions/route.ts`，Blob `bacbfd73ff4af3a0118d7ab9e1aca0a85075d8f7`：

- 按当前Owner、Work、Revision保存/恢复playhead。
- 读取时关联`publication.published_pointers`复核当前发布指针。
- 该表/接口是作品播放进度，不是EXP/Agent Workflow、用户跨工作面操作Trace或ExecutionReceipt。

### 3.4 既有合同的唯一对象层级

- `ExperienceSession/ExperienceEvent`：Experience合同唯一语义Owner，描述用户可理解的会话、状态与操作事件；事件至少包含event_id、session_id、actor_ref、event_type、idempotency_key、expected_session_version、payload、authorization_refs、occurred_at，写事件须返回COMMITTED receipt。
- `TaskReceipt`：Experience合同唯一Owner，聚合用户可理解的任务状态、进展、阻塞原因、下一允许动作、ExecutionReceipt refs、Checkpoint ref及最终结果；不代表专业方法执行、Gate或发布完成。
- `DelegationEnvelope/ExecutionReceipt/Checkpoint`：Agent Professional Capabilities Contract唯一Owner，记录专业委托、单次方法/工具执行结果、费用/证据/状态和可恢复断点；由TaskReceipt引用。
- `AgentWorkflowRequestV1/AgentDispatchPlanV1/ToolCallEnvelopeV1/WorkflowEventV1/WorkflowCheckpointV1`：Agent专业运行链的设计对象；五条状态轴（Workflow、ToolCall、ProductionRun/Stage、Qualification、Studio Asset/Work）必须分离。
- Persistence只负责物理绑定/恢复，不拥有体验语义或权限授予。Agent不能改写这些对象，也不能将单次工具成功升级为用户任务完成。

### 3.5 E2E与数据证据

- `tests/e2e/stc02-exp-session-owner-only.spec.ts`，Blob `80fdfd45182a06123550b68c8e0ca51156fc179e`：定义匿名拒绝、另一账户不能读取/改名他人EXP会话的双账户Owner隔离测试。
- 前序生产观察（历史快照，非本批实时查询）：`public.explore_sessions`和`public.watch_sessions`存在局部记录；其数据形态分别是EXP意图/Origin/Owner/标题归档和WATCH Owner/Work/Revision/playhead，不存在统一L6 Agent Trace证据。
- 当前未取得从用户操作→EXP Session→Agent Workflow/ToolCall→WorkflowEvent→ExecutionReceipt/Checkpoint→TaskReceipt终态的完整运行回执；E2E保持`NOT_VERIFIED`。
- 本批未运行测试、未访问生产数据库、未创建会话或触发Agent/Provider。

## 4. A线定点设计补充任务范围

**A-KNO-007｜L6体验运行记录与Agent Trace/Receipt层级映射补充**（本报告为准入范围，不是已完成的设计成果）

1. **对象与唯一Owner矩阵：** 对齐ExperienceSession/ExperienceEvent、AgentWorkflowRequest/DispatchPlan/ToolCallEnvelope/WorkflowEvent/WorkflowCheckpoint、TaskReceipt、DelegationEnvelope、ExecutionReceipt、ProductionRun/Stage、Qualification及Work/Asset Revision；逐项标明唯一语义Owner、持久化Owner、主键、Revision、引用关系和禁止混同。
2. **运行生命周期与状态轴：** 明确Session、Workflow、ToolCall、ProductionRun/Stage、Qualification、Studio Asset/Work五条独立状态轴；定义合法状态转换、并发版本、幂等、终态、部分完成、阻塞、取消、撤权和未知结果，不合并为一个泛化status。
3. **事件与Trace字段：** 定义append-only事件身份、序号/顺序、session/run/task/tool/actor/principal/project、精确TypedRef@Revision、输入/输出/来源/证据引用、方法/工具/模型版本、授权/权利/资格引用、幂等键、发生/记录时间、错误/成本可信度和回执引用；明确事件更正通过追加新事件，不覆盖历史。
4. **Replan/Checkpoint/Replay：** 定义追问→意图→证据决策→Replan的事件链、原计划/新计划Revision、变更理由、受影响步骤、Checkpoint可信条件、恢复前权限/资格/预算/版本复核；不得重复执行已成功的外部副作用、重复计费或凭客户端输入跳过资格。
5. **终态与用户可见运行记录：** 定义TaskReceipt聚合多个ExecutionReceipt/Checkpoint的方式；呈现进展、阻塞、下一允许动作、部分结果、最终结果引用、失败/取消/撤权原因；未知提交结果必须NEEDS_RECONCILIATION，不显示虚假COMPLETED。
6. **跨工作面与权限/隐私：** 明确EXP、Studio、WATCH及全局MoHen Host对同一Session/Task/Run的TypedRef引用、Owner隔离、Actor派生、用户可见范围、私密输入/Provider密钥/个人数据脱敏、审计与保留边界；L6浏览/操作不自动成为L7参与或L8当代痕迹。
7. **持久化/API/异常恢复：** 对照现有EXP/WATCH/M5 Session/Event/Receipt/Checkpoint表和服务，逐项标注复用/缺失/待验证；明确是否只需逻辑映射或需要物理绑定，不预设新建统一事件表/第二Agent Runtime；定义写入原子性、事件缺口、幂等冲突、超时、重试、撤权和恢复失败处理。
8. **验收与Reviewer：** 建立真实Owner会话、运行、事件顺序、ToolCall、Replan、Checkpoint、TaskReceipt终态、刷新恢复、跨Owner拒绝、撤权/过期、未知副作用对账等正反用例；与EXPERIENCE/AGENT/AGENT_PROFESSIONAL/PERSISTENCE/SECURITY合同及M5现有服务逐项核对，形成B3唯一条款定位和独立Reviewer复核记录。

**不在本次准入范围：** B线统一Trace/API/Schema/Runtime/Worker/Provider/费用/权限/Storage施工；C线生产事件写入、跨工作面真实运行、E2E生产验收、部署。不得新建第二TaskReceipt、ExecutionReceipt、Checkpoint、Agent Runtime或全局事件账。

## 5. 准入限制与最终状态

- **A线：** 仅准入上述L6运行记录/Agent Trace定点设计补充；必须复用既有Experience与Agent专业合同，补齐唯一B3能力级映射。
- **B线：** HOLD，待A线设计完成并经适用独立Reviewer复核后，再按PLAN后续阶段和授权另行准入。
- **C线：** HOLD；不进行生产Session/Trace/Receipt写入、不激活Agent Runtime/Provider、不做真实跨面验收或部署。
- 86项既有PASS保持原范围不重测；79关系按第四步确认继承、生产证据HOLD；G229及专业Gate限制保持。
- 不新增Owner决策；若设计要求改变用户数据收集范围、Agent权限、跨Owner可见性或Retention政策，暂停该点并提交Owner。

**最终准入结论：** `ADMIT_A_DESIGN_ONLY_LIMITED`；`HOLD_B_ENGINEERING_PENDING_DESIGN_REVIEW_AND_STAGE_C_AUTHORIZATION`；`KEEP_G229_G_HOLD`；`KEEP_86_PASS_NO_RETEST`；`KEEP_79_RELATION_CONFIRMED_PRODUCTION_EVIDENCE_HOLD`。

## 6. 自检

- [x] 策略总表原始行序：KNO-006完成后进入KNO-007；下一项KNO-010。
- [x] 确认B3已有分域Session/播放接口，但缺统一L6运行Trace/终态/重规划/回放能力级映射，按第2类处理。
- [x] 读取当前main Experience Runtime、EXP Session/Query API、WATCH播放进度API、Owner隔离E2E测试及Experience/Agent专业合同。
- [x] 复用TaskReceipt/ExecutionReceipt/Checkpoint/WorkflowEvent唯一Owner；不建第二事件账、第二Receipt或第二Agent Runtime。
- [x] 区分EXP/WATCH局部会话、L6运行记录、L7参与和L8当代痕迹。
- [x] E2E NOT_VERIFIED；未运行测试、未创建会话、未调用Agent/Provider、未访问生产DB/Storage。
- [x] 仅准入A线设计补充；B线、C线和Stage C生产操作均保持HOLD。
