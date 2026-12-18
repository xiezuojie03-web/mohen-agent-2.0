# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百八十九批MOH-010用户意图理解B线整改路径补证与准入核验报告

- 日期：2026-12-18（UTC+8）；仓库：xiezuojie03-web/mohen-agent-2.0；分支：main
- 执行计划：PLAN V5.58 §4.2第一阶段步骤1.4；起始main HEAD：62d5f1b3e71c5867701b27b5251ceab41a47f688；协议：TASK_EXECUTION_PROTOCOL V0.5
- 批次：MOH-010｜用户意图理解（策略总表原始行254）
- 最终分类：第5类“设计依据完整、工程存在缺陷”；责任主线B｜工程缺陷定点整改。
- 本批性质：B线整改要求与代码路径补证，不是B线代码施工授权；未修改代码/API/Schema/DB/Migration/RLS/GRANT/Storage/Runtime/生产数据/环境变量/部署；未运行测试/E2E/生产操作；未调用Provider、未产生费用。

## 一、设计依据与准入边界

- B3 V1.42第2.2节及B3-CL-UX-001/B3-CL-API-001已定义全局Host理解用户问题、研究目标、创作意图和治理请求，并结合当前工作面上下文、目标能力路由、授权范围、确认和Receipt。
- AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT定义AgentCapabilityRouteRequestV1/DecisionV1；EXPERIENCE_CONTRACT定义ExperienceState.intent；API_TOOL_CONTRACT定义问答/任务服务边界；设计依据完整，不转A线。
- 第四步II-1矩阵row17：执行方初审完成，正式第二轮独立Reviewer待签。依赖关系仍未建立可验证关系；第三步86/G229/A_G状态原样继承。
- **结论：B_REMEDIATION_REQUIREMENT_SPECIFIED_ONLY；B代码实施HOLD。** 先复用现有Agent Runtime理解层与Studio研究任务链，补齐全局Host调用、统一意图/能力路由、授权上下文、意图版本与用户纠正记录；不得另建第二套意图引擎。

## 二、关键来源Blob SHA

| 来源 | Blob SHA |
|---|---|
| 起始main HEAD | 62d5f1b3e71c5867701b27b5251ceab41a47f688 |
| PLAN V5.58 | 43051a286a7c0ff60da2ec80dbeb6a31b2dc3ec0 |
| CURRENT | cb24322cf0476f906019cc450450a2184913453f |
| 策略总表 | 86ce3f07b5d6fef9bcbc557eb4a5c96a318bda30 |
| 第二步主判定矩阵 | fead5f3d4d94982a3d29b227711374bcdffb8ffd |
| 第二步工程审计矩阵 | af0ac32e5f0c4933ac72cd8998d7d656a8775c10 |
| 第四步II-1设计审查矩阵 | ac7a7a588f87de50ee4d0dd74717068da0b1c2bc |
| B3 V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee |
| AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT | 1d7a3fdb46302a3c6607bc47ced424a6c1f347e3 |
| AGENT_CONTRACT | 55acae846b894bedd1337c51e7bf698f04bb3610 |
| EXPERIENCE_CONTRACT V2.2 | 9d001366ffaf8a262abc7883cc5885e0e15bc495 |
| API_TOOL_CONTRACT | f21fdd2c134726bda7adfae4b25fd6a183438942 |
| PERSISTENCE_BINDING_CONTRACT | ba9b1ef96a94f10086bb63821dce52d900ac598b |
| SECURITY_ACCESS_CONTRACT | 98839d2246689c31f6afcf36870119ff75db1802 |
| MohenHost.tsx | dc02569d74e38bcf29cd48ebc1ba82385cd8d872 |
| host-context.tsx | 725a7b80f755af1176f96c0351d80ec5cf2ccbeb |
| /api/mohen/ask/route.ts | 0fd4c7a3a240be869c2abd3b60201d0d6f8c30fd |
| apps/web/lib/mohen-agent/research.ts | a797c16c9af86324aa2e99eb1e9a6525a4b408fe |
| research-prerequisites.ts | 81dea908a21b5ba08af6e6fc1983fbc24238ad15 |
| packages/agent-runtime/src/understand.ts | 87693a6a3d3e45a81e68186facfeefade7814f40 |
| packages/agent-runtime/src/llm.ts | a23eca35b3a4372a8f8e2a53ff0babf7f6867441 |
| packages/agent-runtime/src/types.ts | ee9bb130da648b1cbc8a2e523c31a9a8a872c982 |
| /api/studio/research-tasks/route.ts | 3f525a7497bc1ac3ff3adea8deac8a291ae24311 |
| apps/web/lib/studio-research.ts | f0cdf9f3537be2b035af1b469ffbae58a1333a29 |
| apps/web/lib/studio/tool-ledger.ts | 78ad4ea758ef6690de5afe0ae7dce04cb2ab3e05 |

## 三、当前main实现核验

### 1. 全局Host入口

- MohenHost.tsx#L90-L99：Live提交只显示“未发送/未执行”，不调用理解服务；Demo才调用host.submitUserInput。
- host-context.tsx#L324-L340：仅DEMO模式调用DemoMohenAdapter.createTask，传入原始文本和intent=user_requested；不进行真实语义分类或能力路由。
- 因此全局Host尚未接入真实Understanding、AgentCapabilityRouteRequestV1或能力路由。

### 2. 既有研究理解链

- apps/web/app/api/mohen/ask/route.ts#L1-L43：接收question/topic后调用runResearch(question, topic)；该调用没有Ledger，也没有StudioContext。
- apps/web/lib/mohen-agent/research.ts#L252-L280：runResearch先调用requireResearchPrerequisites，再调用@ m​ohen/agent-runtime的understand；研究链还负责检索、裁决和风险守卫。
- apps/web/lib/mohen-agent/research-prerequisites.ts#L1-L22：没有Ledger会加入PERSISTENT_TOOL_LEDGER_REQUIRED；还要求Agent qualification context及Provider/已结算Understanding。/api/mohen/ask捕获ResearchPrerequisiteHold并返回409 HOLD。该结论来自静态调用链核验，本轮没有实际调用Endpoint。
- packages/agent-runtime/src/understand.ts#L110-L222：提供L0确定性理解与可选L1 LLM融合；输出intent、objects、terms、timeHint、confidence、source、llmResponded、needsClarification和clarifyQuestion。
- packages/agent-runtime/src/types.ts#L50-L62：当前AgentIntentKind仅relation/evidence/temporal/present/place/unknown；这是问答意图分类，不等于全局研究/创作/治理请求的完整能力路由。
- packages/agent-runtime/src/llm.ts#L46-L98：Provider配置存在时调用模型做意图判读；失败返回null并回退L0。研究前置条件另要求Provider已实际响应或传入settledUnderstanding。

### 3. 已有Studio研究任务链

- apps/web/app/api/studio/research-tasks/route.ts：从可信Session取得Owner，验证Project/Work权限，生成5分钟DB Session Token，要求idempotency UUID，再调用createResearchTask。
- apps/web/lib/studio-research.ts#createResearchTask：先创建Owner-scoped research_tasks记录、不可变research_brief、request hash、project binding和幂等键；创建Ledger后调用runResearch；将decision（其中含Understanding）、researchLeads、knowledgeRoute和预算写入task checkpoint，并追加research_events与study_asset_receipts。
- apps/web/lib/studio/tool-ledger.ts：useTool按预算执行并写StudyAssetReceipt；外部/LLM调用不确定时进入HOLD，禁止盲目重试。
- 这条链是Studio项目任务，不是全局Host会话；它不能未经授权直接成为跨六工作面的通用对话服务。

### 4. 意图版本与持久化

- Understanding类型有意图、对象、置信度、来源和澄清字段，但没有意图版本、用户确认/纠正事件或跨工作面连续历史字段。
- Studio任务把decision（含Understanding）保存在research_tasks.checkpoint；这是项目任务级持久化，不是全局Host会话的连续意图记录。
- EXPERIENCE_CONTRACT V2.2包含ExperienceState.intent，但合同状态为TARGET_NOT_APPLIED；PERSISTENCE_BINDING_CONTRACT相关条款为设计绑定，不证明全局Host已持久化意图或用户纠正。
- AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT的AgentCapabilityRouteRequestV1/DecisionV1是完整目标路由合同，但文件明确只有经Owner授权工程切换与测试后才生效；不能把目标合同视为运行能力。

## 四、B线整改要求与边界

**整改要求已明确，本轮不准入代码施工。**

后续B线任务应限定为：

1. 全局Host Live提交接入真实理解/能力路由；不能继续只显示未发送，也不能把Demo原文回显当作理解。
2. 复用@ m​ohen/agent-runtime的理解层，明确问答意图分类与全局能力路由的关系；将理解结果映射到AgentCapabilityRouteRequestV1，不建立第二套意图引擎。
3. 把当前工作面、Focus对象@Revision、Project/Task、Actor/Role、intent/purpose/scope、source/evidence refs、ReturnAnchor和授权范围绑定到请求；服务端从可信Session派生Principal并重新核权。
4. 评估复用Studio研究任务的Ledger/Receipt/Checkpoint机制，但不得把Studio Project必填语义强加给HOME/EXP/Personal/WATCH/Admin；按工作面业务范围定义最小任务上下文。
5. 为意图结果、澄清问题、用户确认/纠正建立可追溯版本与事件；区分用户原始输入、模型推断、用户确认和修订，不覆盖原始消息。
6. 处理Provider不可用、资格缺失、预算不足、理解冲突、UNKNOWN、撤权、上下文过期、重复提交和回执写入失败；按现有ToolLedger纪律HOLD，不盲目重试。
7. 通过六工作面真实Live输入、能力路由、用户澄清/纠正、Owner/Role隔离、意图版本恢复、Receipt和E2E验证。

**当前不准入B代码实施的原因：**
- 第四步正式第二轮独立Reviewer待签。
- 依赖关系仍未建立可验证关系。
- 全局Live Runtime仍未授权接通；P1-02/E-04门槛未解除。
- 86 NOT_VERIFIED、G229 G_HOLD、A_G未闭合、E2E NOT_VERIFIED继续保留。

登记结论：B_REMEDIATION_REQUIREMENT_SPECIFIED_ONLY；HOLD_B_IMPLEMENTATION_PENDING_INDEPENDENT_REVIEW_AND_DEPENDENCY_VERIFICATION_AND_RUNTIME_AUTHORIZATION。不是工程PASS，也不是生产HOLD解除。

## 五、策略表登记与下一项

- MOH-010四个步骤1.4字段独立写入；原分类、FE/BE/DATA/E2E、依赖和Owner边界不变。
- 本批后正式步骤1.4累计253/308；四字段全空55项；39项历史断档39/39完成。
- 下一项：MOH-011（策略总表原始行255）。
- 本批未修改代码/API/Schema/DB/Migration/RLS/GRANT/Storage/Runtime/生产数据/部署；未运行测试/E2E/生产操作；未调用Provider、未产生费用。

## 六、提交与回读

- 本批原子写入：本报告、策略总表MOH-010四字段、progress、CURRENT、PLAN V5.59。
- 提交后回读核对308×39、逐行39列、253/308、55项空白、MOH-010报告定位、39项历史断档39/39和下一项MOH-011。
- 提交SHA由Git历史核验，不在本报告自引用。
