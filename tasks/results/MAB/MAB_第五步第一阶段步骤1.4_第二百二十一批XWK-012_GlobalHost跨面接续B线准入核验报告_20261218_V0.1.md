# MAB第五步第一阶段步骤1.4｜第二百二十一批 XWK-012 Global Host跨面接续B线准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 起始main HEAD：`3286f543c9d92406a79b4e2765622815dc597a9d`
- 唯一施工计划：PLAN V5.92 §4.2第一阶段步骤1.4
- 执行协议：TASK_EXECUTION_PROTOCOL V0.5；AUTHORITY_INDEX §4.4
- 策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，写入前Blob SHA `74f4af90c8176405124f19cc4ba8dbe053504c17`
- B3唯一施工图：V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`

## 1. 本批对象与顺序
- 严格承接第二百二十批XWK-010（策略总表原始行297）。
- 本批唯一对象：XWK-012｜全局Host跨面接续（策略总表原始行298）。
- 下一项按原始策略行序为XWK-014（原始行299）；不得按能力ID数字顺序重排。
- 本批只做施工准入核验，不实施代码、API、Schema、Migration、RLS/GRANT、Storage、Runtime、生产数据或部署变更。

## 2. B3 V1.42完整设计依据
- B3-CL-ENV-001：ContextEnvelope产品语义、Agent投影、API传输、机器实现及权限重核责任。
- B3-CL-HOST-001：唯一Host、三条状态轴与跨工作面协作边界。
- B3-CL-RUNTIME-001：Host UI、Adapter、类型、Live Runtime、Task/Event/Receipt证据层级。
- §2.4定义ContextEnvelope、TaskReceipt、Agent Context Projection、DelegationEnvelope/ExecutionReceipt/Checkpoint的分层责任；Envelope不是权限Token，目标端必须重新读取Session/对象/Revision/Owner/Project/Membership/Grant/G5/purpose/consumer/scope/rights。
- EXPERIENCE_CONTRACT §2.3要求跨面最小typed refs/精确Revision/Actor/Session/source/target/intent/purpose/scope/rights/ReturnAnchor/expiry/invalidity；交接由用户明确动作触发，关键动作停在人类确认点。
- EXPERIENCE_CONTRACT §9.3定义TaskReceipt语义与状态层级；API_TOOL_CONTRACT §10.4只负责序列化/校验/鉴权/传输；AGENT_CONTRACT拥有Context Projection；AGENT_PRO拥有DelegationEnvelope/ExecutionReceipt/Checkpoint；PERSISTENCE负责获授权后的物理映射。
- B3明确唯一GlobalMoHenHost；工作面Adapter只提供最小上下文/能力声明，不构成事件或回执。Live Runtime与动作接线仍受P1-02/E-04授权门约束。
- 设计依据完整，XWK-012保持第5类；工程差异在FE/BE/DATA Live接线、动作授权、任务订阅与持久化。

## 3. 当前main直接工程证据

| 层 | 当前main路径与Blob SHA | 核验事实 |
|---|---|---|
| FE｜全局Host | `apps/web/app/components/MohenHost.tsx` `dc02569d74e38bcf29cd48ebc1ba82385cd8d872` L208起 | 唯一Host有对话/建议/确认UI；Live分支显示明确HOLD，不提供伪造Live回执。注意步骤1.2旧报告写作`apps/web/components/MohenHost.tsx`，该旧路径当前404；当前main实际路径是本表路径。 |
| FE｜挂载 | `apps/web/app/layout.tsx` `0461e4d696323d2177c0bdd64f49b6aba4672880` | RootLayout只挂载唯一MohenHost与MohenHostProvider。 |
| FE｜情境读取 | `apps/web/app/lib/mohen/host-context.tsx` `725a7b80f755af1176f96c0351d80ec5cf2ccbeb` L243 | Host仅从activeAdapter.getContext()读取最小情境。 |
| FE｜Adapter合同 | `apps/web/app/lib/mohen/adapter-contract.ts` `2c41a65cfed4944e86263bf01a69844c62cf670a` L23—L28 | 定义getAllowedActions与subscribeTaskState接口，但注册本身不产生事件/回执。 |
| FE｜Host状态 | `apps/web/app/lib/mohen/host-state.ts` `2a4d3ac0059be04dcb628a91cf25adb9c904d338` L40—L49 | Live初始connection=NOT_CONNECTED，envelope/receipt/checkpoint均null。 |
| 类型 | `apps/web/app/lib/mohen/types.ts` `270a8e7bf99a74d9dd7b34fabc84a68c5217dc1c` L48—L120 | ContextEnvelope/TaskReceipt/ExecutionReceipt/Checkpoint类型存在；类型存在不等于Runtime产生真实对象。 |
| 六面Adapter | HOME `HomeDiscoveryStage.tsx` `76833f4e1f0047ea182af0cc3b24fb3372cfef12` L260/L268；EXP `ExploreWorkbench.tsx` `d03155de1620c57046b149f6f838a516daabc015` L313/L326；Studio `StudioWorkbench.tsx` `68369dce2026a6d193e994c1450b97eb5f8b9007` L199/L201；Admin `AdminWorkbench.tsx` `ec6ff6b5bdac92bdab8c5a3023021f30188b2586` L158/L160；Personal `PersonalSpaceWorkbench.tsx` `c9028c9c460d20bc3581cd1ec7f433fffce2feff` L193/L195；WATCH `WatchGallery.tsx` `51ba93eb8ba40059a040885e0b1949223c2c60a9` L135/L143 | 六面`getAllowedActions: () => []`且`subscribeTaskState: () => () => {}`；目前仅提供情境与返回锚点。 |
| BE｜旧问答路由 | `apps/web/app/api/mohen/ask/route.ts` `0fd4c7a3a240be869c2abd3b60201d0d6f8c30fd` L3/L13 | 调用`runResearch`，是既有研究问答链，不是M5 Agent Runtime的Host动作/TaskReceipt接线。 |
| DATA｜Host状态载体 | `host-state.ts`同上 | 仅为前端状态载体；没有Live统一conversation/task/handoff/accepted-choice持久化模型。Demo状态与模拟回执不得作为Live真源。 |

## 4. 直接差异与B线整改要求
1. Live Host当前为NOT_CONNECTED/HOLD；不能把UI输入、消息气泡、建议卡或Demo确认视为M5 Agent Runtime调用。
2. 六面Adapter均无Live allowedActions、Task状态订阅；必须在P1-02/E-04通过后按工作面权限与合同接入。
3. 补齐Live ContextEnvelope序列化、Schema校验、身份/权限校验、intent routing和目标工作面最小上下文投影；不把Envelope作为权限凭证。
4. 补齐用户明确触发后的动作授权执行、TaskReceipt状态订阅/展示、Checkpoint与ReturnAnchor恢复、撤权/过期/失败处理。
5. 跨面会话/任务/已采纳选择必须有可追溯持久化，但复用M5 Agent/Task/Event/ExecutionReceipt/Checkpoint真源；不创建第二Agent、第二任务状态机、第二会话/事件账本。
6. 旧`/api/mohen/ask`只作为研究问答链保留，不得冒充M5 Runtime。Demo继续与Live隔离，Demo零Live网络/写入。

## 5. 准入结论与限制
- 分类保持第5类｜工程实现缺陷，但设计依据完整。
- 准入：`BLINE_ADMIT_GLOBAL_HOST_LIVE_RUNTIME_AND_HANDOFF_REQUIREMENTS_ONLY`。
- 仅准入Live Host/Runtime/Adapter动作/TaskReceipt/跨面状态持久化的定点整改要求；**不授权代码、API、Schema、Migration、RLS/GRANT、Runtime、生产数据、Provider或部署实施**。
- P1-02/E-04仍是Live Runtime/动作接线前置门；G229保持G_HOLD_RETAINED；86 NOT_VERIFIED；E2E NOT_VERIFIED；G5/rights/独立专业Gate保持。
- 本批未运行测试、CI、构建、生产请求或真实浏览器验收。

## 6. 本批结果
- 步骤1.4正式累计：297/308（含准入HOLD/部分准入结果）。
- 四字段全空：10项；部分写入：0。
- 当前下一项：XWK-014（策略总表原始行299）。
- 本批不代表Live Host已连接M5 Runtime，不解除任何HOLD/DEFER/NOT_VERIFIED。
