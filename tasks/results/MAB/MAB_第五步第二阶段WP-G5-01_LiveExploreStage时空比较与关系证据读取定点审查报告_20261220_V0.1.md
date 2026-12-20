# MAB第五步第二阶段｜WP-G5-01 Live ExploreStage、时空/比较与关系证据读取定点审查报告

版本：V0.1  
审查日期：2026-12-20（UTC+8）  
准出状态：**READY_WITH_LIMITATIONS**  
所属阶段：MAB第五步第二阶段——必要设计补充、独立复核与定点整改准入

## 1. 审查结论

WP-G5-01已完成本阶段设计依据、当前main工程实现、API/资格读取链、关系证据、时空/比较读取及独立反向复核。工作包适用能力分母为**9项**：EXP-001、EXP-002、EXP-004、EXP-006、EXP-009、EXP-011、EXP-013、EXP-018、EXP-030；9/9均已逐项形成处置结论。

**本包准出：READY_WITH_LIMITATIONS。** 当前B3 V1.59及既有专业合同已足以定义本包整改目标、责任、工程落点和限制，无须新增平行设计制度，也无须修改B3。当前差异均可通过明确的定点整改要求、既有HOLD/DEFER和后续验证边界安全条件化；没有发现必须暂停本包准出的Owner产品决策缺失或无法界定的设计依据冲突。

本结论不是Live EXP生产运行PASS，不表示API-015当前可成功检索，不表示关系详情已开放，不表示时间/比较Surface已接通，也不表示任何E2E已经通过。

## 2. 权威基线、范围与证据

### 2.1 当前main与权威输入

- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`。
- 本包审查起始HEAD：`9cbedd0dcd2d3499022e0a05da757922ea956de7`。
- PLAN：V6.21，Blob `913ddd321b11464ab68265fba1fd6bb06ada7f1e`。
- TASK_EXECUTION_PROTOCOL：V0.8，Blob `80bb1d5a956be6a3793111d5ef265448f8697c3e`。
- B3工程施工图册：正文V1.59，Blob `2bc2e9eb6f1b8d835e18b7747616dfb17deb6fef`。
- G5范围核定报告：V0.1（5个工作包，WP-G5-01为当前起点）。
- 308项策略总表：V0.2，Blob `8c1fff38ab6f3100313ac20e60cb1adcdc72babb`。
- EXP产品技术规范：V1.1，Blob `1defe6824136befda326052ea08c9e30cb74a288`。
- EXPERIENCE_CONTRACT：Blob `9d001366ffaf8a262abc7883cc5885e0e15bc495`；API_TOOL_CONTRACT：Blob `1b7bd558d96c51fadfc78e65446e2c1ce5d269c3`；PERSISTENCE_BINDING_CONTRACT：Blob `ba9b1ef96a94f10086bb63821dce52d900ac598b`。

本次未发现main上已有WP-G5-01正式准出报告或已提交的WP-G5-01闭环成果。为避免把未提交的历史文件读取记录当成正式成果，本报告以当前main Blob重新核对必要的关键源码和设计条款；未将其前置为重做G5范围核定。

### 2.2 冻结范围与分母

G5总分母仍为5个工作包；本包是其中第1包。WP-G5-01的能力分母为9项，不扩大到G5的32项EXP母集，也不将12项分类7能力纳入新任务。

本包唯一Mapping为X-01；API合同按B3-CL-API-001及既有API-015/018/019/014读取合同核查。EXP-017/019不在本包新增Mapping；EXP-031仍为CROSS_CUTTING_NO_SINGLE_MAPPING；EXP-023仍仅A线设计补充。WP-G5-02负责完整Session/Trail/Branch/Checkpoint与Owner会话；WP-G5-03负责S1—S5深入审查；WP-G5-04负责跨工作面接入与返回；WP-G5-05负责结果级失效降级。本报告不替代或提前完成上述工作包。

### 2.3 共享源码证据

| 工程落点 | 当前main Blob SHA | 本包核验用途 |
|---|---|---|
| `apps/web/app/explore/ExploreWorkbench.tsx` | `d03155de1620c57046b149f6f838a516daabc015` | Live/Demo分支、搜索/空间调用、舞台呈现、路径与证据区 |
| `apps/web/app/explore/ExplorePresentation.tsx` | `5dc40dfcc6592f93a6bce062365be307aa9a81f7` | 单舞台结构与展示容器 |
| `apps/web/app/api/explore/search/route.ts` | `48658cd3c570b4b04570be3bbe84d602e04dec0b` | API-015实际调用及认证守卫 |
| `apps/web/app/api/explore/spatial/route.ts` | `19124b16f255e4f94f9e213fd6173afc74f8c378` | API-018时间摘要与空间证据读取 |
| `apps/web/app/api/explore/spatial/compare/route.ts` | `bb5802694c04d57f1051b5d7f6477749ccde34f5` | API-019实际返回形状 |
| `apps/web/app/api/explore/relations/[id]/route.ts` | 当前main读取；详情继续423 | API-014失败关闭边界 |
| `apps/web/lib/mohen-agent/retrieve.ts` | `79ba042c6966a2e49d0f2f250c7b4d3fb9e8c8b9` | 检索SQL、关系三元组映射、资格上下文与降级 |
| `apps/web/lib/read-model-bridge.ts` | `020b40af3123211432e81959641cc57f832bfc07` | G5 visual_stage投影、topic与timeline读取 |
| `apps/web/lib/relation-edge-evidence.ts` | `7ddb9164301ff8e2d09d37541d36c6bd51cd7620` | 关系边缺字段时的UNKNOWN分类函数 |
| `apps/web/lib/spatial-evidence-view.ts` | `24f8a7b4c4adf6b7eaf7b9686fa1e9350bdd609e` | 空间证据状态映射 |
| `apps/web/app/explore/ExploreSpatialPanel.tsx` | `50b5ff8e79a948e87df7735fb3931af10a8293c3` | 空间主张与证据状态呈现 |
| `packages/data-access/src/historical-space-evidence-repository.mjs` | `ac6a24c522a231838e02b7d6fce70d7095c6ddbb` | 空间证据字段分类及不渲染几何 |
| `packages/data-access/src/read-model-repository.mjs` | `16fd61ef442d403a47f525ad303f5252e696d078` | G5 consumer/purpose/scope硬门 |
| `packages/data-access/src/qualification-read-context.mjs` | `5e66a539e7e8e9438740299e36c24a6c626033c9` | 缺少可信资格上下文时拒绝读取 |

### 2.4 适用设计条款

- B3 §6.1 X-01：关系边字段、UNKNOWN/DEFER、423 fail-closed、专业授权门。
- B3 §11.4.1—11.4.4：R4单舞台、对象驱动、候选与用户确认、八类状态对象及证据同步。
- B3 §11.4.5—11.4.13：按实际适用的事件、Surface、时空、比较和失败恢复要求继续约束。
- B3 §5.2及B3-CL-API-001：API目标合同与当前Route事实分离；读取必须由服务端可信上下文完成授权核验。
- EXPERIENCE_CONTRACT §9.1—9.4：八类EXP对象、事件幂等、状态同步与NOT_RUN边界。
- API_TOOL_CONTRACT §9.2及API-015/018/019相关登记：检索用途/消费者资格、空间读取、时间投影与比较限制。
- PERSISTENCE_BINDING_CONTRACT §6.2、§7：EXP状态对象的唯一语义与物理绑定责任分离；S1—S5不等于五类物理对象。

设计依据完整；本包不提出新增Mapping、平行API、Schema或第二关系真源。

## 3. 当前工程实现核验

### 3.1 Live舞台与Demo边界

`ExploreWorkbench.tsx`明确分开LIVE和DEMO。LIVE分支调用`GET /api/explore/search`与`GET /api/explore/spatial`，保留单舞台外壳、真实只读结果、空间证据面板、错误/空态与重试；同时明确不写会话/路径/焦点。对象驱动Surface、候选采纳/拒绝、分支、回退和演示证据卡主要由DEMO分支提供，不能作为Live工程能力证明。

Live当前仍以问题输入和检索结果为中心，不是完整的对象驱动探索Runtime。Live分支不调用`/api/explore/sessions/:id/query`，也不建立可回放的Session/Focus/Trail。本包只将其记录为EXP-001/002/004的差异；完整会话模型与持久化归WP-G5-02，不在本包扩展。

### 3.2 API-015：检索资格上下文存在明确接线缺口

`/api/explore/search/route.ts`先执行`guardRoute(null,null)`，该调用只验证登录Session；随后以`retrieveMaterials(terms,20)`调用检索服务，没有传入`RetrieveOptions.qualification`。

`retrieve.ts`中`opts`默认是空对象，并在读取前执行`assertQualificationContext(opts.qualification)`。`qualification-read-context.mjs`对缺失consumer、purpose或非空scope抛出`QUALIFICATION_CONTEXT_REQUIRED`；检索函数捕获异常后返回`materials:[]、degraded:true、coverage:UNAVAILABLE`。因此，按当前源码调用链，API-015在缺少其他服务端适配的当前实现中不能证明正常命中G5材料；路由仍可能以HTTP 200返回`ok:true,degraded:true`，而不是正常检索成功。

这不是授权放宽理由。定点整改必须由服务端注入受信任的consumer/purpose/scope上下文，执行当前G5/权利/时效/依赖核验；不得从客户端query参数接收或推导授权上下文。上下文缺失或核验失败必须继续显式降级/失败关闭。

### 3.3 时间与比较读取没有形成Live闭环

- API-018返回`timeline`、实体/关系摘要、覆盖统计及`spatialEvidence`。Live UI目前只将`spatialEvidence`交给`deriveSpatialPanelState`；没有消费响应中的`timeline`、`relations`、`entities`或`visuals`，也没有Live时间Surface。
- Live调用`/api/explore/spatial`时没有传`topic`。`readProductionRelationSummary(topicKey?)`的源码注释明确要求主题页面传topicKey以避免跨主题混合；不传时退回全局最新投影。因此当前Live空间读取未把来源主题传入该摘要读取链，存在主题隔离适配缺口。
- API-019的Route没有接收比较对象或比较维度，只调用`readProductionRelationSummary()`并返回`timeline`与覆盖计数。它是现有时间投影读取，不是通用跨对象、跨地域或同时代比较查询/对齐/差异生成服务。
- Demo Compare Surface和专用主题体验中的比较组件不证明通用Live比较能力。现阶段只能在现有合格投影和只读Route能够支持的范围内做有限前端适配；缺少双方独立来源、时间口径或可比性依据时必须显示INCOMPARABLE/UNKNOWN，不得生成虚构比较结论。不得新增跨对象比较API。

### 3.4 关系逐边证据：必须纠正“字符串关系被提升为事实”的风险

`relation-edge-evidence.ts`已定义关系边必需字段：稳定source_id/evidence_id、两端typed refs、两端适用revision、relation_type/方向、provenance ownership、认识/冲突状态、rights/qualification snapshot；字符串关系统一分类为`UNVERIFIED_STRING_EDGE`、`isVerified:false`。

但当前`retrieve.ts`的关系SQL分支从`world_projection.payload.relations`逐条读取字符串，并固定写入`vstatus='SUPPORTED'`；`toMaterial()`再将SUPPORTED映射为`FACT_EVIDENCED`。检索映射调用的是`humanizeRelation()`，并未调用逐边证据分类函数；Live UI直接展示返回材料及其认识标签。当前`ExploreWorkbench`没有把该分类器接入Live展示。

同时，`/api/explore/relations/:id`继续423 fail-closed，符合X-01在qualified relation projection未就绪前不得裸读详情的限制。必须保留该423，不得因检索摘要或字符串三元组可读而绕过。

因此，整改要求必须明确：关系摘要字符串不能仅凭所属world_projection的G5资格就升格为“有据可依”的已证关系；逐边字段缺失时必须UNKNOWN/DEFER。只有逐边qualified relation projection与端点Revision、来源证据、出处归属、认识/冲突、权利/资格均核验后，才允许以相应状态展示关系详情。不得创建第二关系真源或用作品相邻关系替代历史关系。

### 3.5 空间证据读取边界

API-018使用已登录Session调用既有历史空间证据Repository。Repository区分文字位置、空间关系主张与几何；明确`geometryRenderable:false`，并把来源版本、空间适用性、权利和资格状态按实际字段表达。当前空间面板不把文字位置转坐标、不绘制地图几何。

本包只确认该读取链及其与Live舞台的接线边界。S1—S5各自证据门槛、生产数据覆盖、真实空间几何/配准/重建和H-18解除条件由WP-G5-03完整审查；本包不重复扩展X-04。

## 4. 九项能力逐项结论

| 能力ID | 名称 | 第二步继承状态（FE/BE/DATA/E2E） | 本包处置 |
|---|---|---|---|
| EXP-001 | 多入口自主探索 | 部分实现/部分实现/部分实现/无法验证 | ADAPT：保留Live只读检索与空间读取；对象详情继续423；不准入新的自主探索Runtime |
| EXP-002 | 自然语言追问 | 部分实现/部分实现/部分实现/无法验证 | ADAPT：保留无状态检索；不把API-059或Research Agent视为已接入Live |
| EXP-004 | 墨痕叙事引导 | 部分实现/部分实现/部分实现/无法验证 | ADAPT：仅适配既有G5只读投影；不调用Research Agent/Provider |
| EXP-006 | 时空连续表达 | 部分实现/部分实现/部分实现/无法验证 | ADAPT：复用API-018与既有空间证据读取；Live按需消费合格时间投影，不新增API/Schema |
| EXP-009 | 时间线与年代表达 | 部分实现/部分实现/部分实现/无法验证 | ADAPT：消费现有合格timeline并保留时间精度/来源口径；不补造年代 |
| EXP-011 | 对照与比较 | 部分实现/部分实现/部分实现/无法验证 | ADAPT：仅有限前端适配现有只读投影；跨对象比较服务不准入 |
| EXP-013 | 发现与解释呈现 | 部分实现/部分实现/部分实现/无法验证 | ADAPT：只读接入已有G5发现/未决问题投影；不启用Research Agent或新增L4持久化 |
| EXP-018 | 视觉舞台优先 | 已实现/不适用/不适用/无法验证 | KEEP：不新增设计/工程任务；E2E未验证不反推未实现 |
| EXP-030 | 关系不确定性表达 | 部分实现/部分实现/部分实现/无法验证 | ADAPT：补齐Live逐边证据状态呈现与qualified projection准入条件；关系详情继续423 |

本表状态继承308项策略表既有FE/BE/DATA/E2E判断；本包通过当前main源码对差异和落点作定点复核，没有将“无法验证”改写成“未实现”或“已通过”。

## 5. KEEP / ADAPT / ADD及不准入边界

### 5.1 KEEP

1. KEEP R4单一探索舞台与`ExplorePresentation`结构，不恢复固定四Tab或Studio式三栏。
2. KEEP Live与Demo严格隔离；Demo对象、候选、分支、关系和时间样例不作为生产证据。
3. KEEP API-018只读空间证据服务、既有G5读模型与Repository；保持文字位置/空间关系/几何分离。
4. KEEP API-014关系详情423 fail-closed，直至逐边qualified relation projection满足X-01。
5. KEEP EXP-018视觉舞台优先现有实现，不重复新增布局任务。

### 5.2 ADAPT

1. ADAPT API-015服务端资格上下文接线：可信consumer/purpose/scope必须由服务端提供；缺失/撤权/过期继续失败关闭或degraded。
2. ADAPT Live时间/空间读取：按实际入口主题传递topicKey，消费已有timeline/空间证据字段；保留来源、Revision、时间精度和UNKNOWN。
3. ADAPT Live比较呈现：只在现有合格投影可支持时提供有限比较；明确比较对象、维度、时间口径及双方来源；不可比时不生成比较结论。
4. ADAPT关系检索材料的认识状态：不得把裸字符串边从SUPPORTED映射为FACT_EVIDENCED；在逐边证据缺失时明确UNVERIFIED/UNKNOWN/DEFER，并与X-01分类器语义一致。
5. ADAPT EXP-013的只读发现投影表达：将材料、解释候选、未决问题与今日联系分开；每项必须回查来源/Revision/Evidence/当前资格；不得把G5资格等同于更高层历史事实确认。

### 5.3 ADD（仅整改依据，不构成本轮工程授权）

1. ADD逐边qualified relation projection的完整读取验收条件及其正/反例：错误端点、无Evidence、Revision错配、出处归属不明、认识/冲突缺失、权利撤销、资格失效、跨Owner拒绝或UNKNOWN。
2. ADD API-015可信资格上下文缺口的明确工程整改项及验收：有效consumer/purpose/scope、当前G5与依赖撤销逐请求检查；服务端上下文不可用时不得返回伪成功材料。
3. ADD Live时间/比较读取的主题隔离与口径验收：不传topic不得误用全局最新投影；不具备双方独立证据/共同时间口径时返回INCOMPARABLE/UNKNOWN。

上述ADD只把既有设计合同落实为本包的定点整改依据；不创建新的Mapping、API、物理Schema、Migration、RLS/GRANT、关系真源、持久化对象或运行时服务。

### 5.4 明确不准入

- 不修改任何代码、API Route、Schema、Migration、RLS/GRANT、Storage、生产数据或环境变量。
- 不新增跨对象/跨地域比较API，不调用Research Agent/Provider，不接通新的Agent Runtime。
- 不开放实体/事件/关系原始行，不解除API-014的423。
- 不创建EXP Session/Trail/Branch/Checkpoint持久化任务；归WP-G5-02。
- 不在本包完整审查S1—S5/解除H-18；归WP-G5-03。
- 不重审HOME/WATCH/Studio源端或目标端跨面职责；归WP-G5-04。
- 不提前处理EXP-031结果级失效传播；归WP-G5-05。
- 不向STC分批交接、派工或施工；不启动第三阶段。

## 6. 专业责任、整改落点与验收判据

| 专业责任 | 主要落点 | 本阶段形成的整改要求 |
|---|---|---|
| EXP/Experience Owner | ExploreWorkbench、ExplorePresentation、Experience Contract | Live单舞台、对象/意图/Surface、候选与用户控制；不把Demo行为算Live |
| API Owner | API-015、API-018、API-019、API-014 | 可信服务端资格上下文、topic范围、真实响应与失败状态；不新增平行API |
| Knowledge/Data Owner | retrieve.ts、read-model-bridge、relation-edge-evidence | G5投影与逐边来源/证据/Revision/认识状态一致；关系缺字段UNKNOWN |
| Security Owner | guard、Session、consumer/purpose/scope、rights/qualification | 逐请求重验身份、用途、范围、权利、当前资格；客户端参数不得授权 |
| Persistence Owner | 既有read_model与历史空间Repository | 本包只读复用；不新增物理Schema或状态持久化 |

最低验收判据：

1. API-015以可信服务端上下文执行当前G5/consumer/purpose/scope校验；缺失上下文时保持degraded/拒绝，不得静默返回成功空集。
2. Live检索与空间面板只呈现当前授权范围的真实数据；加载、空、无权、失效、降级、网络错误分别可辨；不得注入Demo。
3. 关系边的来源、证据、两端TypedRef与精确Revision、类型/方向、provenance、认识/冲突、权利/资格快照可逐边回查；缺任一项UNKNOWN/DEFER；解除423需另行满足完整资格门与专业授权。
4. 时间投影必须保留确年/约年/朝代/区间/未知/无着录的真实精度；区分事件时间、来源记载时间、刊行/拍摄时间与资格有效时间，不补造中间年份。
5. 比较必须由明确对象和维度支撑，双方独立来源与时间口径可回查；没有可比依据显示INCOMPARABLE，不暗示因果。
6. 主题读取传入正确topicKey并在读模型中按主题/run隔离；不得静默回退全局最新投影作为某个具体主题的结果。
7. 所有上述为后续获授权施工/验证的验收要求；本报告不声称已执行测试、生产查询或部署验证。

## 7. 证据限制与未验证事项

- 当前源码读取属于静态工程审查；未运行当前HEAD的单元测试、E2E、浏览器、API或生产数据库核验。
- `tests/unit/stc02-spatial-evidence-view.test.ts`、`tests/unit/stc02-relation-edge-evidence.test.ts`存在；`tests/e2e/stc02-explore-spatial-evidence.spec.ts`覆盖未认证空间API拒绝，不构成Live完整链路运行证明。所有本包Live E2E保持NOT_RUN/NOT_VERIFIED。
- H-13/X-01逐边证据及qualified relation projection未满足前，API-014 423继续有效。
- API-015当前缺可信资格上下文的源码接线，按调用链应降级；本包未做HTTP实测。
- Live时间/比较Surface未接通；API-019仅返回现有时间投影，不代表比较服务。
- H-12完整Live Session/Focus/Trail/Branch/Checkpoint持久化限制归WP-G5-02；H-18真实历史空间证据/几何限制归WP-G5-03。
- D-02保持DEFER；G229 G_HOLD及其他既有专业资格/生产限制不因本报告解除。

这些限制不阻止本包MAB设计依据准出，因为本阶段已经明确现状、唯一工程落点、责任、禁止事项、整改范围和可验证验收判据；不得反向要求STC先施工或生产E2E先通过。

## 8. 独立反向复核

执行方完成分离式技术反向复核，逐项挑战以下事项：

1. **分母完整性：** 308策略表中WP-G5-01冻结的9项能力均有独立结论；没有遗漏、重复计数或将EXP-017/019、EXP-031、分类7能力错误塞入X-01。
2. **设计充分性：** B3 X-01、EXP舞台与API资格合同已足以定义正确目标；没有为了形式完整新增Mapping或平行合同。
3. **证据准确性：** 区分源码存在、调用接线、资格上下文、UI消费与真实运行；没有把单元测试文件或Demo旅程当成Live E2E通过。
4. **关系安全性：** 识别出关系SQL固定SUPPORTED、UI显示FACT_EVIDENCED与逐边分类器未接线的语义风险；同时保留423，不建议裸读或绕过资格。
5. **时空比较边界：** 识别API-019只是时间投影返回、Live未消费timeline及topic未传递；没有将现有API夸大为比较服务。
6. **范围边界：** Session持久化、S1—S5深入审查、跨工作面、结果级失效传播分别留给WP-G5-02至05；未向STC交接、未启动第三阶段。

反向复核未发现需要退回修改的实质性问题。该记录是执行方技术自检，不冒充第三阶段独立Reviewer签署。

## 9. WP-G5-01正式准出

- 工作包分母：1个工作包；适用能力分母9项。
- 能力逐项审查：9/9。
- 工作包准出：**READY_WITH_LIMITATIONS，1/1**。
- 本阶段B3设计补充：无新增；继承B3 V1.59 X-01及B3-CL-API-001。
- 定点整改依据：已形成，重点为API-015可信资格上下文、Live时间/主题投影消费、比较口径边界、关系逐边证据分类及qualified relation projection。
- 当前未解除限制：H-13/X-01、API-014 423、D-02 DEFER、Live E2E NOT_RUN；H-12/H-18按各自后续工作包处理。
- G5组状态：5个工作包中1/5已准出，剩余4个。
- 下一工作包：**WP-G5-02｜ExploreSession、Trail/Branch/Transition/Checkpoint与Owner会话**。
- G1—G4继承状态：22/22工作包已准出；本包不重开既有工作。
- G6/G7：尚未核定分母，按既定顺序在G5完成后核定。
- 第三阶段：未启动。
- STC：未交接、未派工、未施工。

本报告提交main后，AUTHORITY_INDEX、progress、CURRENT在同一原子提交中同步；提交后回读所有变更文件。提交SHA由Git历史核验，不在本报告或同一提交的progress中自引用。
