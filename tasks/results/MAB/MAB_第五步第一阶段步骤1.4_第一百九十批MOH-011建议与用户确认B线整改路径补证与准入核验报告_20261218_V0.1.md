# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百九十批MOH-011建议与用户确认B线整改路径补证与准入核验报告

- 日期：2026-12-18（UTC+8）；仓库：xiezuojie03-web/mohen-agent-2.0；分支：main
- 执行计划：PLAN V5.59 §4.2第一阶段步骤1.4；起始main HEAD：270034a1cc02106153cd1762d4ff529ec101fcd5；协议：TASK_EXECUTION_PROTOCOL V0.5
- 批次：MOH-011｜建议与用户确认（策略总表原始行255）
- 最终分类：第5类“设计依据完整、工程存在缺陷”；责任主线B｜工程缺陷定点整改。
- 本批性质：B线整改要求与代码路径补证，不是B线代码施工授权；未修改代码/API/Schema/DB/Migration/RLS/GRANT/Storage/Runtime/生产数据/环境变量/部署；未运行测试/E2E/生产操作；未调用Provider、未产生费用。

## 一、设计依据与历史版本时序

- B3 V1.42 B3-CL-UX-001/B3-CL-ENV-001、§2.2/§1.1定义Proposal、WAITING_CONFIRMATION、影响范围呈现、用户接受/拒绝、任务状态分离及唯一Host边界；EXPERIENCE_CONTRACT、AGENT_CONTRACT和AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT明确建议、授权动作、用户决定与ExecutionReceipt的责任边界。
- 第四步II-1矩阵row18正式判为第5类“设计依据完整”，内部复核状态“执行方初审完成；待第二轮独立复核”。
- 第二步主判定矩阵row255是2026-12-15阶段快照，标注当时第四步结论尚未接收；第四步II-1 row18是后续2026-12-16正式审查。策略表保留两条历史来源，并追加版本时序说明，以第四步后续结论作为当前分类依据。
- **结论：B线整改要求可明确，但本轮不准入代码实施。** Demo确认状态机不能证明Live建议、真实动作影响判定、用户确认审计或服务端执行链已实现。

## 二、关键来源Blob SHA

| 来源 | Blob SHA |
|---|---|
| 起始main HEAD | 270034a1cc02106153cd1762d4ff529ec101fcd5 |
| PLAN V5.59 | 5130ef4f92b4cfc5bddfbb3fb4d847b5c73b1700 |
| CURRENT | f109e196144783893a4f8960087f2b3ce75578de |
| 策略总表 | dfbb8b3a958a8de1b436464e2f7fb2c454fe524c |
| 第二步主判定矩阵 | fead5f3d4d94982a3d29b227711374bcdffb8ffd |
| 第四步II-1设计审查矩阵 | ac7a7a588f87de50ee4d0dd74717068da0b1c2bc |
| 第九批路径定位报告 | 0d229bf6866cf594c3d9b7b6cad0d6d94840160f |
| B3 V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee |
| EXPERIENCE_CONTRACT | 9d001366ffaf8a262abc7883cc5885e0e15bc495 |
| AGENT_CONTRACT | 55acae846b894bedd1337c51e7bf698f04bb3610 |
| AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT | 1d7a3fdb46302a3c6607bc47ced424a6c1f347e3 |
| API_TOOL_CONTRACT | f21fdd2c134726bda7adfae4b25fd6a183438942 |
| PERSISTENCE_BINDING_CONTRACT | ba9b1ef96a94f10086bb63821dce52d900ac598b |
| SECURITY_ACCESS_CONTRACT | 98839d2246689c31f6afcf36870119ff75db1802 |
| MohenHost.tsx | dc02569d74e38bcf29cd48ebc1ba82385cd8d872 |
| host-context.tsx | 725a7b80f755af1176f96c0351d80ec5cf2ccbeb |
| adapter-contract.ts | 2c41a65cfed4944e86263bf01a69844c62cf670a |
| DemoMohenAdapter.ts | 6daa1dfb98761c15721b5d10ba6fc3bbf8242787 |
| demo-session.ts | 0730af876ba2d6e7d666694ca06daa2433444b1a |
| demo-fixtures.ts | f5395035fc39932776142d714e95245a471e1331 |
| types.ts | 270a8e7bf99a74d9dd7b34fabc84a68c5217dc1c |

## 三、当前main工程证据

### 1. FE｜确认UI只在Demo分支

- MohenHost.tsx#L205-L237：Live分支只呈现未连接/未发送Hold；建议卡片、TaskStatus和TaskConfirmation均在Demo分支渲染。
- MohenHost.tsx#L100-L111：用户采纳建议时调用host.submitUserInput并通知当前Adapter；这是Demo建议被采纳后的本地任务入口，不等于真实业务动作。
- host-context.tsx#L341-L348：confirmPendingAction仅在mode=DEMO时调用adapterRef.confirmAction；Live没有真实确认服务调用。
- types.ts#L136-L143：前端Proposal仅含proposalId/title/summary/impactScope/requiresConfirmation；它不是完整的服务端授权动作或确认审计记录。

### 2. Demo状态机与存储

- apps/web/app/lib/mohen/demo/DemoMohenAdapter.ts#L57-L65：从DEMO_MOHEN_SUGGESTIONS fixture构造Proposal。
- DemoMohenAdapter.ts#L119-L165：createTask将原始输入写入Demo任务快照，确定性推进任务状态。
- DemoMohenAdapter.ts#L169-L189：confirmAction只改变Demo任务状态；接受后继续模拟推进，拒绝后CANCELLED，不调用真实业务服务。
- DemoMohenAdapter.ts#L200-L230：生成模拟confirmation_request和模拟receipt/checkpoint，不代表真实执行。
- apps/web/app/lib/mohen/demo/demo-session.ts#L1-L4/L80-L115：DemoSession只用当前Tab sessionStorage；明确不写localStorage、Supabase、生产API、对象存储或第三方Provider。
- adapter-contract.ts#L17-L33/L85-L100：onSuggestionAdopted仅向工作面通知“用户已采纳建议”；注册和通知本身不产生业务事件或回执，真实事件接线受P1-02/E-04 Runtime授权门约束。

### 3. BE｜真实确认/动作执行链未接通

- 当前main没有从Live Host发起Proposal生成、影响范围分析、确认请求、确认决策和真实动作派发的可验证调用链。
- Demo confirmAction只调用本地DemoAdapter；未找到服务端对Actor、目标对象@Revision、权限、策略版本、幂等键和确认结果的完整核验/审计链。
- API_TOOL_CONTRACT中Personal Space的AgentSuggestion/AgentActionReceipt操作组属于目标API合同；不能把目标合同视为当前全局Host已存在的生产Route。
- B3明确确认是动作执行前的用户决定，不等于权限授予；执行端仍须重新核验主体、对象、版本和业务前置条件。

### 4. DATA｜确认记录与恢复链未接通

- Demo Proposal、待确认状态和确认结果仅保存在DemoSession sessionStorage。
- 当前Proposal前端类型不含服务端动作标识、目标对象@Revision、Actor、PolicyVersion、确认版本、幂等键和审计事件引用。
- 未见全局Host真实建议、用户接受/拒绝/忽略及其主体/对象/版本的持久化审计记录；Demo Receipt/Checkpoint均为模拟引用。
- 现有Experience/Agent专业合同定义了目标责任边界，但合同存在不代表当前持久化与恢复实现已生效。

## 四、B线整改要求与准入

**B线整改要求已明确，但本轮不准入代码实施。**

后续B线应限定为：

1. Live Host只展示真实Agent生成且有来源/上下文的Proposal；建议明确动作、影响范围、目标对象@Revision、前置条件、风险和需要确认的原因。
2. 用户接受/拒绝/忽略是独立Decision；接受不自动授予权限，拒绝/忽略不得执行动作。
3. 确认记录持久化Actor、Proposal版本、目标对象@Revision、影响范围、decision、reason、policy_version、idempotency_key、时间和证据/审计引用。
4. 执行端在动作前重新核验Owner/Role/ProjectMembership、对象当前Revision、状态、权限和Gate；确认过期或对象变化时要求重新确认。
5. 用服务端事件/Receipt驱动任务状态；刷新、重新登录和跨工作面恢复不得依赖sessionStorage。
6. 复用现有Proposal/ExperienceAction/TaskReceipt/ExecutionReceipt/Checkpoint合同；不建立第二确认状态机，不把DemoAdapter升级成Live。
7. E2E覆盖接受/拒绝/忽略、过期Proposal、权限撤销、对象Revision变化、重复确认幂等、执行失败与确认后恢复。

**本轮不准入B代码实施的原因：**
- 第四步正式第二轮独立Reviewer待签。
- 依赖关系仍未建立可验证关系。
- P1-02/E-04 Runtime授权门未解除。
- 86 NOT_VERIFIED、G229 G_HOLD、A_G未闭合、E2E NOT_VERIFIED继续保留。

登记结论：B_REMEDIATION_REQUIREMENT_SPECIFIED_ONLY；HOLD_B_IMPLEMENTATION_PENDING_INDEPENDENT_REVIEW_AND_DEPENDENCY_VERIFICATION_AND_RUNTIME_AUTHORIZATION。不是工程PASS，也不是生产HOLD解除。

## 五、策略表登记与下一项

- MOH-011四个步骤1.4字段独立写入；source_lineage追加第二步/第四步版本时序说明；分类、FE/BE/DATA/E2E、依赖和Owner边界不变。
- 本批后正式步骤1.4累计254/308；四字段全空54项；39项历史断档39/39完成。
- 下一项：MOH-012（策略总表原始行256）。
- 本批未修改代码/API/Schema/DB/Migration/RLS/GRANT/Storage/Runtime/生产数据/部署；未运行测试/E2E/生产操作；未调用Provider、未产生费用。

## 六、提交与回读

- 本批原子写入：本报告、策略总表MOH-011四字段及source_lineage时序说明、progress、CURRENT、PLAN V5.60。
- 提交后回读核对308×39、逐行39列、254/308、54项空白、MOH-011报告定位、39项历史断档39/39和下一项MOH-012。
- 提交SHA由Git历史核验，不在本报告自引用。
