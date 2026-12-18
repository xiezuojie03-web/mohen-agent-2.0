# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百九十一批MOH-012受授权动作执行B线整改路径补证与准入核验报告

- 日期：2026-12-18（UTC+8）；仓库：xiezuojie03-web/mohen-agent-2.0；分支：main
- 执行计划：PLAN V5.60 §4.2第一阶段步骤1.4；起始main HEAD：def37dcb1ea4d3c0facd9da5f10f4f52b5342c15；协议：TASK_EXECUTION_PROTOCOL V0.5
- 批次：MOH-012｜受授权动作执行（策略总表原始行256）
- 最终分类：第5类“工程实现缺陷，但设计依据完整”；责任主线B｜工程缺陷定点整改要求。
- 本批性质：B线整改要求核验与既有M5执行链定位，不是B线代码施工或Runtime/生产执行授权；未修改代码/API/Schema/DB/Migration/RLS/GRANT/Storage/Runtime/生产数据/环境变量/部署；未运行测试/E2E/生产操作；未调用Provider、未产生费用。

## 一、设计依据、分类与前序状态

- 策略总表当前有效分类为第5类，依据第四步II-1能力级B3反向审查矩阵row19；该行状态为“执行方初审完成；待第二轮独立复核”。本轮不重做第四步分类，不将第二步历史快照覆盖为当前结论。
- B3 V1.42稳定条款B3-CL-UX-001、B3-CL-ENV-001、B3-CL-HOST-001、B3-CL-RUNTIME-001及§1.1、§2.2、§5.2、§6.1、§13.6.1规定唯一Host、最小ContextEnvelope、服务端身份/权限重验、合法动作、M5任务/Delegation/Runner/Registry/Receipt复用和Live/Demo隔离。
- B3 §2.2规定D00—D05、L0—L5、G0—G5、Registry和Runner归M5专业真源，其他工作面只能持有精确引用/状态投影，不得复制执行链。
- B3 §13.6.1明确：MohenTaskGateway是缺失的接线/适配层；研究与创作执行复用M5 ResearchTask、ResearchEvent、Delegation、ProductionRun、ExecutionReceipt和Checkpoint；TaskReceipt来自真实事件/任务状态，ExecutionReceipt与Checkpoint分别引用既有真源；nextAllowedActions必须由服务端按当前权限/状态返回；未经P1-02/E-04接线授权不得把Adapter注册或Demo通知视为Runtime。
- 第二步主判定矩阵row256说明本能力必须依赖第三步生产真实运行证据；第三步86项处置矩阵对MOH-012为NOT_VERIFIED，229项G类矩阵对MOH-012为G_HOLD_RETAINED。上述限制原样继承。

## 二、当前main全局Host与六工作面Adapter核验

### 1. 唯一Host及动作边界

- apps/web/app/components/MohenHost.tsx（Blob dc02569d74e38bcf29cd48ebc1ba82385cd8d872）的输入提交、建议采纳和确认控件仍由Demo状态驱动；Live分支不产生真实任务或动作执行。
- apps/web/app/lib/mohen/host-context.tsx（Blob 725a7b80f755af1176f96c0351d80ec5cf2ccbeb）把Live连接标为NOT_CONNECTED；submitUserInput与confirmPendingAction均在非DEMO模式直接返回；Host没有Live动作派发、任务事件消费或真实Receipt生成路径。
- apps/web/app/lib/mohen/adapter-contract.ts（Blob 2c41a65cfed4944e86263bf01a69844c62cf670a）定义getContext/getAllowedActions/getReturnAnchor/subscribeTaskState；契约明确注册仅声明能力/情境，不产生事件或回执，Live授权前允许动作应为空。
- 六个当前main工作面Adapter均将getAllowedActions()实现为空数组、subscribeTaskState()实现为no-op：HOME HomeDiscoveryStage.tsx（Blob 76833f4e1f0047ea182af0cc3b24fb3372cfef12）；EXP ExploreWorkbench.tsx（d03155de1620c57046b149f6f838a516daabc015）；Studio StudioWorkbench.tsx（68369dce0626a6d193e994c1450b97eb5f8b9007）；Admin AdminWorkbench.tsx（ec6ff6b5bdac92bdab8c5a3023021f30188b2586）；Personal PersonalSpaceWorkbench.tsx（c9028c9c460d20bc3581cd1ec7f433fffce2feff）；WATCH WatchGallery.tsx（51ba93eb8ba40059a040885e0b1949223c2c60a9）。
- apps/web/app/lib/mohen/types.ts（Blob 270a8e7bf99a74d9dd7b34fabc84a68c5217dc1c）定义ExperienceAction、TaskReceipt、ExecutionReceiptRef、CheckpointRef等类型；类型声明不是动作权限或真实执行证据。

### 2. Demo路径不能替代Live

- apps/web/app/lib/mohen/demo/DemoMohenAdapter.ts（Blob 6daa1dfb98761c15721b5d10ba6fc3bbf8242787）及demo-session.ts（Blob 0730af876ba2d6e7d666694ca06daa2433444b1a）使用确定性模拟状态机和当前Tab sessionStorage；仅改变模拟任务快照，不调用生产M5动作服务、Runner或Provider。
- Demo的确认、模拟回执与Checkpoint不得映射为Live授权动作、真实TaskReceipt、ExecutionReceipt或持久Checkpoint。

## 三、当前main既有M5执行链核验

### 1. Studio生产请求Route：真实但范围受限

- apps/web/app/api/studio/research-tasks/[id]/production/route.ts（Blob 178c077363a5a2b86b86186e800d012658d04f6f）已有POST生产请求入口；服务端读取可信Session、校验任务Owner访问、要求ResearchTask已完成、从Checkpoint核验Project绑定、要求用户明确选择原件/页码，并通过Owner Session Token核验原件状态、Source Registration、Revision/hash和获取回执，随后调用既有requestProduction。
- 该Route是Studio项目研究任务的受控生产入口，不是全局Host通用动作API；其Project、原件、D00/D05阶段和Gate前置条件不能直接套用于HOME/EXP/Admin/Personal/WATCH。
- 同Route GET用于查询任务对应的真实生产运行状态；不得仅凭HTTP 200或前端按钮状态推断生产动作已完成。

### 2. M5 Production Service与Runner/Registry

- apps/web/lib/studio-production.ts（Blob bffb536b00e9da46b32dd3fd44c30984cdf4f87f）的triggerProduction要求有效Project ID、生产前置条件、精确私有原件和Owner Session Token；D00云执行需要已批准的run/input digest绑定，续跑须使用原Run及对应Stage授权。失败返回明确reason，不应由Host乐观显示成功。
- pipelines/data-production/orchestrator/cloud-production-runtime.mjs（Blob 4be7ed7554c4ce84230692678531de1cdc2b6d9f）的云执行入口要求Owner原件验证、运行配置校验和受控Runner执行；它是M5专业生产运行时，不是Agent Runtime或浏览器可直接调用的工具。
- pipelines/data-production/orchestrator/registry.mjs（Blob 89cf8b7bffbcf0517ee21e47b961df96b3fc3030）加载并校验唯一Production Registry；specs/data-production/production-registry.json（Blob eca1c511148a8bfbb5787c727e8b515a4c8cabf6）的activation虽为enabled，但原因明确限定为M5本地隔离激活，且明确该状态不授权生产部署。不得把本地激活推定为线上Runtime授权或生产PASS。

### 3. Delegation与ExecutionReceipt不是通用动作派发器

- packages/data-access/src/studio-delegation-repository.mjs（Blob bfeaf023a66b5cd8fa7a75ed4aaffdef371f4671）的saveDelegation持久化项目范围、root/subtask引用、executor/provider、input manifest、allowedActions、transferRightsDecision、policyVersion、expiry及idempotencyKey，并校验Project/同根任务绑定和请求Hash。
- 该Repository的职责是保存Delegation及追加HOLD/已核验Receipt；文件注释明确它不dispatch Provider、不授予spend/transfer权限，也不验证候选。真实执行仍须走M5受控Runner/Registry/Gate。
- apps/web/lib/studio-research.ts（Blob f0cdf9f3537be2b035af1b469ffbae58a1333a29）及既有ResearchTask创建、status/events Route（Blob分别为3f525a7497bc1ac3ff3adea8deac8a291ae24311、1f46a2efbd5b45e49bdc5ab61ef4ff535824a545、9e1a9b8bb9890f4963479ca3408779fbb02405ee）提供Studio项目任务、事件、Checkpoint和状态读取真源；不等于六工作面通用动作执行服务。

## 四、FE/BE/DATA差异与B线整改要求

| 层 | 当前状态 | 已核实缺口 | 整改要求 |
|---|---|---|---|
| FE | 部分实现 | Host有Demo确认/状态控件；六Adapter动作均为空，Live没有可执行动作入口 | 唯一Host只呈现服务端返回的allowedActions；显示动作对象、Revision、范围、前置条件、风险、确认要求及真实状态；无授权时保持禁用/HOLD |
| BE | 部分实现 | Studio专用生产Route/服务存在；全局Host缺少经授权的动作解析、服务端动作分派、跨面状态/事件消费与真实Receipt投影 | 增补MohenTaskGateway接线层并复用M5；服务端重新核验Session/Actor、Project/Owner/Membership、对象@Revision、purpose/scope、rights/qualification、Gate、动作白名单和expectedVersion；不得创建第二Runner/Registry/API真源 |
| DATA | 部分实现 | M5已有ResearchTask/ResearchEvent/ProductionRun/Delegation/ExecutionReceipt/Checkpoint；全局Host未消费其真实状态与回执，六Adapter无统一持久状态订阅 | TaskReceipt由真实任务/事件聚合；ExecutionReceipt与Checkpoint精确引用M5对象；保存动作授权/执行事件和幂等结果；不得把DemoSession或Provider响应作为生产回执 |
| E2E | 无法验证 | 当前策略和第三步证据没有真实Host动作调用、身份/对象隔离、撤权、幂等、Receipt/恢复的Live回执 | 后续获授权后按真实Owner测试账户验证允许/拒绝、跨Owner、Revision冲突、Gate/rights失效、UNKNOWN提交对账、重复请求、失败恢复及Demo/Live网络隔离；本轮不运行 |

### 必须遵守的执行边界

1. nextAllowedActions必须由服务端按当前身份、对象、Revision、权限和任务状态返回；前端类型、Adapter注册、用户点击或本地状态均不能授予权限。
2. 需要用户确认的动作必须等待明确确认事件；拒绝后不继续；确认不等于权限授予，执行端仍需重新鉴权。
3. 同一idempotency_key同一请求体重放返回原任务/回执；同Key不同请求体冲突；UNKNOWN_COMMIT_RESULT先按任务ID/幂等键对账，禁止盲目重试可能产生费用/副作用的操作。
4. 任务状态从真实ResearchTask/ProductionRun/Gate/Checkpoint/事件聚合；只有业务结果、必需Gate和真实Receipt成立才显示COMPLETED。
5. 生产Runner只能经既有受控入口；不得由浏览器直接启动CLI/Runner/Provider，不得绕过Registry或独立Gate。
6. 六工作面中尚未获得专业接线授权的动作保持空allowedActions/HOLD；不得用DemoAdapter、/api/mohen/ask或Studio专用Route冒充通用Live动作执行。
7. 不新建第二套Agent执行引擎、任务状态机、Receipt表、Delegation真源或生产Registry。

## 五、准入结论与解除条件

**结论：B_REMEDIATION_REQUIREMENT_SPECIFIED_ONLY；B线代码实施保持HOLD。**

本轮已明确B线整改要求并定位现有M5专业执行链，但不准入代码、API、Schema、DB、权限或Runtime变更。解除条件：

- 第四步II-1正式第二轮独立Reviewer复核/签署完成；
- MOH-012与相关能力的直接依赖建立可验证关系；当前A_G未闭合，不按相邻ID推断依赖；
- P1-02/E-04 Host Live Runtime接线专项授权明确满足；
- 六Adapter允许动作、服务端动作分派、身份/对象/Revision/范围重验、M5 Receipt/Checkpoint投影和幂等恢复形成可审查合同；
- 后续另行授权的代码实施、隔离测试及必要真实运行验收完成。

保留86项NOT_VERIFIED、G229 G_HOLD、A_G未闭合和E2E NOT_VERIFIED；不解除任何生产HOLD，不执行Provider/Runtime/生产数据库/权限/部署操作。不新增Owner产品方向决策。

## 六、策略表登记与下一项

- 仅更新唯一策略总表MOH-012四个步骤1.4字段；能力分类、FE/BE/DATA/E2E、依赖、责任主线和既有来源链不变。
- 本批后步骤1.4正式累计255/308；39项历史断档39/39完成；剩余53项四字段全空，均位于MOH-013（原始行257）及之后。
- 下一项：MOH-013｜跨面上下文交接。该项当前仍为第7类证据不足待核实；按C线只核验具体缺失的B3条款/Mapping边/FE/BE/DATA/生产证据，不重复已穷尽的第三步同源搜索，不推定为工程缺陷。
- 本批未修改代码/API/Schema/DB/Migration/RLS/GRANT/Storage/Runtime/生产数据/部署；未运行测试/E2E/生产操作；未调用Provider、未产生费用。

## 七、来源Blob SHA

| 来源 | Blob SHA |
|---|---|
| 起始main HEAD | def37dcb1ea4d3c0facd9da5f10f4f52b5342c15 |
| PLAN V5.60 | 31b7bd2af44a7121747f72710250791bfae8c814 |
| CURRENT | 2bf3945b4bd1c833a6ac3cbb8af74c9b121d4017 |
| TASK_EXECUTION_PROTOCOL V0.5 | de0c191c44877294e09977efef06fb0512f97a41 |
| 策略总表（写入前） | 77a15333b779964d6f39b7509cf9ca061a3a6240 |
| 分类与验收标准 | 4b836b42fb8c56a93d17ea98d7611636c7466526 |
| 第二步主判定矩阵 | fead5f3d4d94982a3d29b227711374bcdffb8ffd |
| 第三步剩余问题矩阵 | 962d474567b5123fa6746ed92c71dfd64f640776 |
| 第四步II-1矩阵 | ac7a7a588f87de50ee4d0dd74717068da0b1c2bc |
| 第九批路径定位报告 | 0d229bf6866cf594c3d9b7b6cad0d6d94840160f |
| B3 V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee |
| MohenHost.tsx | dc02569d74e38bcf29cd48ebc1ba82385cd8d872 |
| host-context.tsx | 725a7b80f755af1176f96c0351d80ec5cf2ccbeb |
| adapter-contract.ts | 2c41a65cfed4944e86263bf01a69844c62cf670a |
| types.ts | 270a8e7bf99a74d9dd7b34fabc84a68c5217dc1c |
| HOME Adapter | 76833f4e1f0047ea182af0cc3b24fb3372cfef12 |
| EXP Adapter | d03155de1620c57046b149f6f838a516daabc015 |
| Studio Adapter | 68369dce0626a6d193e994c1450b97eb5f8b9007 |
| Admin Adapter | ec6ff6b5bdac92bdab8c5a3023021f30188b2586 |
| Personal Adapter | c9028c9c460d20bc3581cd1ec7f433fffce2feff |
| WATCH Adapter | 51ba93eb8ba40059a040885e0b1949223c2c60a9 |
| DemoMohenAdapter.ts | 6daa1dfb98761c15721b5d10ba6fc3bbf8242787 |
| demo-session.ts | 0730af876ba2d6e7d666694ca06daa2433444b1a |
| Studio production POST Route | 178c077363a5a2b86b86186e800d012658d04f6f |
| studio-production.ts | bffb536b00e9da46b32dd3fd44c30984cdf4f87f |
| studio-research.ts | f0cdf9f3537be2b035af1b469ffbae58a1333a29 |
| studio-delegation-repository.mjs | bfeaf023a66b5cd8fa7a75ed4aaffdef371f4671 |
| cloud-production-runtime.mjs | 4be7ed7554c4ce84230692678531de1cdc2b6d9f |
| production registry loader | 89cf8b7bffbcf0517ee21e47b961df96b3fc3030 |
| production-registry.json | eca1c511148a8bfbb5787c727e8b515a4c8cabf6 |

## 八、提交与回读

- 本批原子写入：本报告、策略总表MOH-012四字段、progress、CURRENT、PLAN V5.61。
- 回读核对：308个能力记录、39列、MOH-012四字段与报告定位一致；正式累计255/308；空白53项；下一项MOH-013；86/G229/A_G/E2E限制原样保留。
- 提交SHA由Git历史核验，不在本报告自引用。
