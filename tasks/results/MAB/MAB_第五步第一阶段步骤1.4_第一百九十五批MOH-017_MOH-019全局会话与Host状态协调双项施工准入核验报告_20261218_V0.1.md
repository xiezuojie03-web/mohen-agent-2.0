# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百九十五批MOH-017/MOH-019全局会话与Host状态协调双项施工准入核验报告

- 日期：2026-12-18（UTC+8）；仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 执行计划：PLAN V5.66 §4.2第一阶段步骤1.4；起始main HEAD：`3fb425c9a5a0c2959f6af9fd92b6d675702dce13`；执行协议：TASK_EXECUTION_PROTOCOL V0.5
- 原始顺序：MOH-017（策略表原始行260）→ MOH-019（原始行261）。两项连续且同属全局MoHen/Host领域，共享证据；各自独立判断、独立写入，不跳过、不重排。
- 起始断点：MOH-015已在第一百九十四批完成；MOH-017与MOH-019四个步骤1.4字段全空；MOH-016位于原始行262，必须等本批之后再处理。
- 本批为只读施工准入核验；未修改应用代码、API、Schema/Migration、DB、RLS/GRANT、Storage、Runtime、生产数据、环境变量或部署；未运行测试/E2E/生产操作；未调用Provider、未产生费用。

## 一、固定证据与依据映射纠正

### 共享专业依据

| 来源 | Blob SHA | 适用边界 |
|---|---|---|
| B3 V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee | B3-CL-HOST-001、B3-CL-RUNTIME-001、B3-CL-ENV-001；G-04/G-05 |
| Owner产品决策MAB-OWNER-PD-20261216-01 | 6f556dd6dba9ce815373b47a8d5ec3e0b48ca25b | PD-07全局会话、消息历史、保留/删除与授权共享 |
| AGENT_CONTRACT | 55acae846b894bedd1337c51e7bf698f04bb3610 | Agent Context Projection、AgentMessage与历史上下文边界 |
| EXPERIENCE_CONTRACT | 9d001366ffaf8a262abc7883cc5885e0e15bc495 | §9.3 ContextEnvelope/TaskReceipt/ExecutionReceipt分层 |
| API_TOOL_CONTRACT | f21fdd2c134726bda7adfae4b25fd6a183438942 | §10.4仅传输ContextEnvelope/TaskReceipt |
| PERSISTENCE_BINDING_CONTRACT | ba9b1ef96a94f10086bb63821dce52d900ac598b | 物理绑定与真实Schema核验边界 |
| MOHEN_PRODUCT_EXPERIENCE_CONTRACT | 0db641a25048096aa31cf8e557489b5d3d06a536 | §2.3最小上下文、用户明确动作与授权边界 |

### 当前B3定位纠正

- MOH-017和MOH-019原策略行均将`B3-CL-UX-001`列为当前依据；该条款实际是全局视觉参数，不是会话历史或Host运行协调合同。
- 本批将两项当前B3稳定条款定位统一修正为`B3-CL-HOST-001`、`B3-CL-RUNTIME-001`、`B3-CL-ENV-001`；当前章节并集为§1.1、§2.2、§3.7、§5.2、§6.1、附录A。
- B3-CL-HOST-001负责唯一Host、三条状态轴及跨工作面边界；B3-CL-RUNTIME-001负责Host UI/Adapter/类型/Live Runtime/Task-Event-Receipt证据层；B3-CL-ENV-001负责ContextEnvelope、Agent投影、API传输与权限重核。
- 此映射纠正不改变两项分类、原始第四步矩阵或历史证据；历史矩阵保留原样，当前唯一策略总表修正有效定位。

## 二、MOH-017｜对话历史连续性

**策略基线**
- 第4类“设计依据部分覆盖”；责任A线。
- Owner PD-07已正式接受“统一Agent身份、独立会话、授权式上下文共享”，本批不重开产品方向决策。

**Owner已批准的产品边界**
1. 会话归属于明确用户及工作上下文；不同工作面、Project或Task可以拥有独立会话，不强制全部消息写入一个全局会话。
2. 用户仅可查看其有权访问的会话；默认不跨Project共享完整消息历史。
3. 工作面之间只能在用户授权下共享必要摘要、明确引用的历史或任务上下文；共享范围、来源和接收方必须可识别。
4. 普通会话支持查看、删除及适用的保留控制；治理/安全审计与普通聊天历史分开管理并遵循最小必要原则。
5. 历史消息不得自动升级为用户长期偏好、已确认事实或授权指令；设备同步、会话恢复、删除传播和跨工作面引用必须在会话/持久化合同中定义。

**当前main工程证据**
- `apps/web/app/lib/mohen/types.ts`（Blob `270a8e7bf99a74d9dd7b34fabc84a68c5217dc1c`）的AgentMessage是面板消息投影，不是ConversationSession/Message持久化模型。
- `host-context.tsx`（Blob `725a7b80f755af1176f96c0351d80ec5cf2ccbeb`）中的Host消息从Demo任务快照读取；LIVE模式不接收真实消息。DemoSession（Blob `0730af876ba2d6e7d666694ca06daa2433444b1a`）使用当前Tab的`sessionStorage`键`mohen:demo-session:v1`，退出Demo/清除后重置，不是账号级Live历史。
- Studio局部对话路径：`apps/web/app/api/studio/conversations/route.ts`（Blob `255966e73d04cd665fcd0cf0f7fc6f5e2c37f8f7`）、`[id]/route.ts`（Blob `e8c0fa2eaec0346ae7364ab392120629e4dd5e18`）、`apps/web/lib/fine-capabilities.ts`（Blob `ab5a52d6ea9d8cb7f185edcbdc1df64fa7b21620`）有创建/读取/追加逻辑，但不等于全局Host会话服务，也未覆盖完整列表/分页/删除/保留/跨设备同步/跨工作面授权共享。
- `202610290100_fine_capabilities.sql`（Blob `031348903bb13fdf037b443eeaac55334b43ee66`）创建`public.conversations`时仅声明conversation_id/title/messages/created_at/updated_at；当前`fine-capabilities.ts`创建/读取/追加SQL却引用`owner_user_id`。`202610292000_content_ownership.sql`为works/research_tasks/explore_sessions/director_plans增加Owner字段，没有为conversations增加该字段。
- `tests/unit/conversation-ownership.test.ts`（Blob `158555563d65085b154c38eb1e5210969c6c7031`）通过Mock SQL断言代码过滤逻辑，不能证明真实数据库已应用该字段或生产读写已通过。本轮没有查询生产PG Schema；因此只登记“代码—已检查迁移存在差异、实际PG待只读预检”，不推断生产库实际缺列。
- EXPERIENCE_CONTRACT §9.3明确ContextEnvelope不是完整聊天历史，TaskReceipt不是消息记录；AGENT_CONTRACT默认不向Agent Context Projection传递完整聊天历史。

**准入结论**
- `ADMIT_A_DESIGN_SUPPLEMENT_ONLY`；仅准入A线设计补充，B线代码实施不准入。
- A线设计任务：定义Session/Message的Principal/Owner、工作面/Project/Task上下文、列表/分页、追加/恢复、设备同步、保留/删除传播、跨面授权摘要/精确引用、来源/接收方/范围/撤权和普通消息与安全审计分离；先核查现有Studio Conversation及Experience对象的复用边界。
- 禁止新建第二个Studio/Host对话系统；禁止预设新增物理表/API；禁止未经PG只读预检猜测Owner回填或执行Migration。
- B线工程继续HOLD，须待A线设计增量完成、ChatGPT技术自检、Owner项目级最终验收及Stage C对应专项授权。

## 三、MOH-019｜Host与工作面状态协调

**策略基线**
- 第5类“工程实现缺陷，但设计依据完整”；责任B线。
- B3-CL-HOST-001、B3-CL-RUNTIME-001、B3-CL-ENV-001及G-04/G-05已定义唯一Host、三条状态轴、Adapter最小上下文、服务端任务/事件/Receipt真源及禁止第二Agent/任务账本。

**当前main直接代码证据**
- Host `host-context.tsx`（Blob `725a7b80f755af1176f96c0351d80ec5cf2ccbeb`）按当前路由读取活动Adapter上下文；Live任务状态没有形成经验证的订阅链。
- Adapter合同`adapter-contract.ts`（Blob `2c41a65cfed4944e86263bf01a69844c62cf670a`）定义`subscribeTaskState`，但六个工作面当前实现均返回空退订函数，且`getAllowedActions`均为空数组：
  - HOME `HomeDiscoveryStage.tsx`：`76833f4e1f0047ea182af0cc3b24fb3372cfef12`
  - EXP `ExploreWorkbench.tsx`：`d03155de1620c57046b149f6f838a516daabc015`
  - Studio `StudioWorkbench.tsx`：`68369dce2026a6d193e994c1450b97eb5f8b9007`
  - Admin `AdminWorkbench.tsx`：`ec6ff6b5bdac92bdab8c5a3023021f30188b2586`
  - Personal Space `PersonalSpaceWorkbench.tsx`：`c9028c9c460d20bc3581cd1ec7f433fffce2feff`
  - WATCH `WatchGallery.tsx`：`51ba93eb8ba40059a040885e0b1949223c2c60a9`
- FE已有pathname/Adapter注册/上下文刷新；BE没有Live任务状态订阅；DATA仍是React临时状态与DemoSession，缺少统一Live跨面任务状态投影和持久化消费确认。E2E无法验证，不推断生产失败或通过。

**准入结论**
- `B_REMEDIATION_REQUIREMENT_SPECIFIED_ONLY`；仅形成B线整改要求，不准入代码实施。
- B线要求：复用唯一Global Host、现有六工作面Adapter和M5任务/Receipt真源；明确服务端任务状态订阅、事件投影、版本/幂等、失效/撤权处理、Host状态刷新/消费确认和失败回执；不得新建第二Agent、第二Task状态库或并行Receipt真源。
- BE/DATA依赖尚未建立可验证关系，保持待核实，不等于无依赖；P1-02/E-04 Runtime授权未释放。完成依赖核验、Owner项目级最终验收及对应Runtime专项授权前，不执行B线代码、Schema、Runtime或生产变更。

## 四、策略总表写入与顺序核验

- 仅更新MOH-017、MOH-019各自四个步骤1.4字段；另修正两项当前B3稳定条款定位字段及MOH-017的evidence_gap_type。未修改分类、FE/BE/DATA/E2E、原始历史定位、依赖或其他能力。
- 本批严格完成原始行260→261；MOH-015原始行259已由第一百九十四批完成；MOH-016原始行262是下一项，未提前处理。
- 本批后步骤1.4累计260/308；策略表48项四字段全空，均从MOH-016（原始行262）及之后开始；部分写入行0。
- 39项历史断档保持39/39；第一百七十四批D06/D07预审不计入完成数，第一百八十批正式核验记录继续有效。
- 86 NOT_VERIFIED、G229 G_HOLD、A_G未闭合、E2E NOT_VERIFIED保持。MAB项目级外部Reviewer门槛已按Owner裁决取消；Owner项目级最终验收权保留；G0—G5专业Gate Reviewer职责不变。
- 未修改应用代码/API/Schema/Migration/DB/RLS/GRANT/Storage/Runtime/生产数据/部署；未运行测试/E2E/生产操作；未调用Provider、未产生费用。
- 本批原子写入：本报告、策略总表、progress、CURRENT、PLAN V5.67、AUTHORITY_INDEX导航指针。提交后逐文件回读，提交SHA由Git历史核验，不在本报告自引用。
