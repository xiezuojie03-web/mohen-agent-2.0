# 墨痕2.0｜MAB第五步第二阶段｜WP-G4-01 HOME Live发现Feed、卡片投影与稀疏状态定点审查报告

版本：V0.2｜日期：2026-12-20（UTC+8）  
起始main HEAD：f0f84938ca34a340db4e7fda51040ee59fe099ed  
唯一施工计划：PLAN V6.21  
执行协议：TASK_EXECUTION_PROTOCOL V0.8  
成果标准：MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD V1.3 §10.2、§10.7  
B3起始正文：V1.51；本报告形成的定点补充后正文：V1.53（Blob SHA 345677881f0eab5ff4b5c7dcfb2f118d0fe751a8）

## 1. 工作包结论

**READY_WITH_LIMITATIONS**

- WP-G4-01范围：HOM-003、HOM-004、HOM-009、HOM-010、HOM-016。
- HOM-001/HOM-002：只登记既有生产证据限制；本包未制造生产行为、未发起新的生产内容请求、未查询生产内容。
- 本包已完成：设计依据逐项核对、当前main代码/服务/数据模型/测试定义差异核对、L5/G5及G4-PL资格边界核对、公开作品目录边界核对、B3原位定点补充、工程整改依据、限制登记和工作包内交叉复核。
- 本包未执行：代码施工、API改造、Schema/Migration/RLS/GRANT/Storage变更、生产数据库查询/写入、G5/G4资格变更、Runtime/Provider调用、部署或真实E2E。
- 本结论是MAB第二阶段设计/整改依据准出，不是HOME Live能力、G5资格或生产运行PASS；不启动第三阶段，不向STC提前交付或派工。

## 2. 范围与排除

### 2.1 本包适用能力

| 能力 | 本包责任 |
|---|---|
| HOM-003 多主题内容发现 | G5摘要到真实逐卡TypedRef/Revision、来源/证据/资格/权利投影；主题隔离 |
| HOM-004 主题/作品卡片浏览 | 既有HomeCardViewModel的完整Live消费、焦点与来源/证据/权利呈现；保留C-01既有契约，不在本包重建跨面连接 |
| HOM-009 当下生活切入 | present_connections在现有对象卡片内的有界呈现；逐条FindingRevision/G4-PL与父投影G5双门 |
| HOM-010 公开作品发现 | 复用唯一合格公开作品目录形成独立WorkRef元数据卡；不把WorkRevision混入知识对象卡 |
| HOM-016 HOME内容稀疏状态 | READY/SPARSE/EMPTY/ERROR的准确状态和逐专题覆盖表达；保留内部HOLD |
| HOM-001/HOM-002 | 仅继承生产证据触发未核实的限制，不开展新的生产内容请求或生产数据查询 |

### 2.2 明确不属于本包

- HOM-005/006/007/008的多视角、多尺度、推荐与附近线索设计核定归WP-G4-02。
- XWK-001/002/003及HOM-011/012/013/015跨工作面源端适配归WP-G4-03。
- HOME→WATCH完整C-02目标端接收、返回、恢复和失败处理仍归STC-05既有责任；本包只形成HOME公开作品元数据卡片/源端边界。
- 不重做G1/G2/G3已完成成果，不重开D-02推荐决策，不签发G4/G5资格，不新增HOME第二真源或作品目录。

## 3. 权威设计依据与继承结论

| 权威来源 | 适用要求 | 本包判定 |
|---|---|---|
| MHKA-02 §15.1 | HOME是知识世界发现/策展舞台；六视角、“漫游全部”、多尺度卡片、附近线索及用户控制；27项为设计数据 | 继承；27项不得解释为27条生产对象 |
| HOME发现舞台与主题交接技术规范 V1.1 §2/§3/§5/§9.1—9.6 | 内容资格、来源/权利、未知状态、主题进入EXP及返回；27项为设计/研究夹具 | 设计依据充分；不重做HOME产品设计 |
| MOHEN_PRODUCT_EXPERIENCE_CONTRACT §3.1—§3.3 | 六视角、HOME结构与漫游、HOME→EXP交接 | 继承；本包不改变交接语义 |
| MHKA-03 §5—§6 | G0—G5独立资格；L5六类内容；visual_stage与agent消费者隔离；G5不得扩大G3/G4 | 作为L5/G5唯一资格语义，不由HOME重建 |
| B3 §3.1 G-02/H-01/H-02、§11.3.4—§11.3.7、§19.20.6—§19.20.9 | 六视角、Live逐卡身份/Revision/来源/证据/资格/权利、Demo隔离、G4五用途及失效 | 已在原章节定点补充为B3 V1.52 |
| DATA_CONTRACT §2—§8 | 输入保留type/id/revision与qualification_ref；source_refs含资产版本和locator；空输出、失败、部分成功分开 | 作为Live投影字段与状态判据 |
| KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT §4—§7、§10—§11 | 正式知识、研究资产、作品独立状态机；WorkRevision/PublishedPointer精确修订；rights按动作检查 | 公开作品卡独立建模，不能与知识对象卡合并 |
| G0—G5_MACHINE_GATE_CONTRACT V3.1 §2—§3.3 | G4五用途独立；G5按L5修订、用途、scope、consumer、rights与依赖签发；visual_stage与agent分离 | HOME只消费当前visual_stage，不签发资格、不扩大上游用途 |

**设计充分性结论：** HOME六视角、卡片、Demo/Live隔离、当下联系、公开作品和资格边界均已有规范性依据；本包不存在需要Owner重新选择的产品方向问题。需要补足的是B3对工程投影字段、状态语义及不同卡片身份的精确施工表达，已原位补充，不新增平行产品规范。

## 4. 当前main真实工程状态

以下均为起始HEAD f0f84938ca34a340db4e7fda51040ee59fe099ed 的静态源码/迁移核验；代码路径存在不等于浏览器、生产或真实E2E通过。

| 工程落点 | 当前事实 | 已确认差异 |
|---|---|---|
| apps/web/app/actions/home-feed.ts（Blob 8530ecca4e37a4ca5c92b4a720326f0cd592b9cb） | 按六个topicKey及roam-all读取G5摘要；任一摘要available即返回READY | READY表达摘要可读，不代表存在一张合格Live卡 |
| apps/web/lib/read-model-bridge.ts（Blob 020b40af3123211432e81959641cc57f832bfc07） | 通过consumerContext('visual_stage')、qualification_allows读取world_projection及同run的story/evidence/timeline/visual摘要，并对专题世界投影使用topicKey前缀过滤 | 未向HOME返回q.artifact_revision、逐项TypedRef、source/evidence refs、权利/资格投影及present_connections；story/evidence仅返回标题/陈述/摘录/来源标题 |
| apps/web/app/components/HomeDiscoveryStage.tsx（Blob 76833f4e1f0047ea182af0cc3b24fb3372cfef12） | Live调用readHomeDiscoveryFeedAction；无论Feed非ERROR状态如何，均设置liveCards=[]，成功状态统一转为empty | 安全空态有效，但READY/SPARSE/EMPTY/HOLD被压扁；Live卡片消费未接通 |
| apps/web/lib/home-card.ts（Blob a109f46d03ef3446d0aa73a0ea2f948d72177ab9） | HomeCardViewModel有objectRef；sourceRefs/evidenceRefs为string[]；qualification为Demo状态或G5_QUALIFIED；无rightsStatus/updatedAt；构造器只建立Demo卡 | 不足以承载完整Live引用/权利/更新时间 |
| apps/web/lib/home-perspectives.ts（Blob bff8fa825fbbeeabce3ab91c5aa548aa694cdee4） | derivePerspectiveFeed使用数组下标生成cardId，topicKey充当topicRef，sourceRef为通用字符串 | 不能作为Live卡片身份或来源证据 |
| apps/web/app/lib/mohen/types.ts（Blob 270a8e7bf99a74d9dd7b34fabc84a68c5217dc1c） | TypedRefV1有dataMode/type/id，revision为可选 | Live可修订对象须在消费边界强制revision必填 |
| apps/web/lib/publication.ts（Blob 324e529f98f4d121082eba9b9b2f0e34ff9d9a83） | listWatchEligible复用listPublished并逐件复核当前watch资格；返回PublishedWork含完整content | HOME必须服务端最小字段投影，不得把完整作品正文传给HOME |
| supabase/migrations/20261107200000_mab_m5_d02_d05_private_candidates.sql（Blob 15e8169f65a439418b651fdfecb11c0931963ae3） | control.artifact_revision_for覆盖world_projection/story_seed/evidence_pointer/map_timeline_projection/present_connection，按完整行内容指纹生成revision | 已有版本来源可复用；read-model-bridge尚未将其投影给HOME |
| tests/e2e/stc02-home-discovery.spec.ts（Blob 273a14eef0c594fae3be03cff116221b7492b12b） | 有Demo及Live空态测试定义 | 本包没有测试执行日志；NOT_RUN，不得据测试定义宣称运行PASS |

### 4.1 G5 read_model与逐卡TypedRef

- 当前Bridge的父world_projection查询选择projection_id、payload、run_id并校验G5 visual_stage，但未把qualification_current.artifact_revision带入返回结果。
- 子story_seed、evidence_pointer等查询执行了各自G5 visual_stage资格过滤，但只投影标题/陈述/摘录等展示字段，没有输出各自稳定ID、artifact_revision及完整来源/证据引用。
- 现有control.artifact_revision_for已覆盖相关L5对象及present_connection；因此不需要新增revision字段或第二资产注册表。施工时应取当前资格绑定的artifact_revision，并与当前对象内容指纹一致性核对。
- summary.available只代表至少有合格G5摘要，不等于卡片数据满足HOME逐卡合同。任何由实体字符串、故事标题、图片URL、数组索引或Demo Fixture推导的Live对象身份均不合法。

### 4.2 当下联系与G4-PL

- present_connections是L4当下联系，不是普通世界关系；HOME显示它必须逐条回指FindingRevision及G4 purpose=PL/qualified_present_link，并核对allowed_scope、consumer、上游G3/ClaimRevision、Evidence snapshot、方法/规则版本和当前有效性。
- 父L5 world_projection的G5 visual_stage资格与逐条L4/G4-PL资格是双门；父G5不能替代G4-PL，Agent retrieve上下文也不能替代HOME视觉消费者。
- 当下联系只作为原对象卡片内的有界生活延展；无逐条证据/资格时隐藏当下联系，不创建新卡片或新事实。

### 4.3 公开作品卡片

- 唯一来源复用publication.ts的listWatchEligible()；该函数逐件复核当前watch消费资格，但返回值含完整content。
- HOME只接收独立PublishedWorkCardViewModel，最小字段为work_id、revision_id、title、允许公开的description、revision_no、published_at、source_schema；不得接收完整content、studio_beats、私有媒资或内部审计字段。
- 不新建作品目录/PublishedPointer，不新增推荐排序；保持published_at DESC。C-02目标端完整接收/返回/恢复仍归STC-05。

## 5. 工程定点整改依据

### 5.1 KEEP

1. KEEP现有六类L5 read_model、Repository、G5资格Reader及consumerContext('visual_stage')。
2. KEEP现有control.artifact_revision_for及其对象类型映射；不创建第二版本注册表。
3. KEEP现有六专题topicKey、HomeDiscoveryStage、HomeCardViewModel及27项Demo Fixture。
4. KEEP现有listWatchEligible唯一合格公开作品目录；作品运营资格、PublishedPointer和WorkRevision仍由原Publication/M5专业责任维护。
5. KEEP Live无合格逐卡输入时的诚实空态保护；不删除安全保护。

### 5.2 ADAPT

1. ADAPT read-model-bridge：在现有只读G5链中返回真实对象ID、当前artifact_revision、source/evidence refs、rightsStatus、qualification refs、purpose/scope/consumer、updatedAt及逐topic结果；逐项校验current_valid、依赖、撤权与topicKey。
2. ADAPT home-feed：输出逐topic卡片集合及覆盖状态；READY不得由任一summary.available推导；roam-all只能由六个topicKey合格结果聚合并保留topic身份。
3. ADAPT HomeCardViewModel/Live构造器：Live sourceRefs/evidenceRefs使用精确typed refs；补齐qualificationStatus、rightsStatus、purpose/scope/consumer、updatedAt及稳定cardId；Demo仍使用DEMO命名空间。
4. ADAPT HomeDiscoveryStage：按dataMode消费Live卡片；焦点、来源/证据与限制展示必须读取当前卡片；成功摘要但无完整卡片不得显示虚构卡片或误报无G5摘要。
5. ADAPT当下联系：仅在逐条G4-PL及父G5 visual_stage/rights均合格时作为卡片内注释呈现。
6. ADAPT公开作品源端：从listWatchEligible逐件资格结果映射最小公开元数据到独立PublishedWorkCardViewModel；不向客户端传输完整作品正文。

### 5.3 ADD（仅限现有服务/类型/测试层）

- 仅允许增加既有Adapter/ViewModel的类型映射、状态映射及隔离测试；不得增加HOME专属业务API、表/字段/Schema/Migration/RLS/GRANT/Storage或第二作品目录。
- 如当前L5 payload/既有关系无法提供真实对象/Revision/source/evidence/G4-PL refs，必须对受影响卡片/当下联系保持HOLD并向原D05/D04专业责任方提交最小数据契约缺口；不得由HOME补造身份或另建真源。

## 6. 状态语义与验收判据

| 状态 | 准确含义 | 禁止误用 |
|---|---|---|
| READY | 所选范围内所有预期专题分区均成功读取，且每个预期专题至少有一张完整合格卡；单专题范围至少一张合格卡即可READY | 不得由summary.available或单个专题有摘要推导 |
| SPARSE | 多专题请求中至少一个专题有合格卡，另一个或多个专题已成功读取但无合格卡或处于内部HOLD；逐专题状态必须完整返回 | 不得按未批准的卡片数量阈值判断；专题读取失败须保留ERROR明细；部分成功可整体SPARSE |
| EMPTY | 所选范围内所有专题均成功读取且没有任何合格卡；须附无G5摘要/摘要可读但无完整逐卡输入/无当前合格卡等原因码 | 不得把未决资格/权利候选压成普通空态 |
| HOLD（内部） | 有候选但身份、Revision、资格、权利或范围未能确认 | 不得展示候选；不得伪装EMPTY或ERROR |
| ERROR | 读取/资格服务/结构解析失败且没有可用的部分成功结果；局部失败须保留专题ERROR | 不得回退旧缓存、Demo或其他主题 |

- 六个专题分别输出状态；漫游全部只允许聚合六个topicKey的合格结果并保留topic身份。
- 不设置未经批准的数值稀疏阈值；D-02语义推荐保持DEFER。
- Live无合格卡片不自动切Demo；Demo无Live网络/数据库/provider请求。
- 公开作品卡不得带出正文或内部审计信息；C-02完整目标端交接不在本包。

## 7. 原STC专业责任、共享对象与依赖

| 共享对象/责任 | 原专业责任与本包边界 |
|---|---|
| HOME舞台/卡片/Feed | B3 §11.3.6规定HOME主体与C-01属于STC-02范围；本包只形成HOME侧Live投影与卡片施工依据，不改变该责任 |
| L5/D05/G5读模型及资格 | 继续由既有M5/D05/G5数据与Gate专业Owner负责；STC-02只消费，不签发资格、不改变G5 |
| L4 FindingRevision/G4-PL | 继续由D04/G4专业Reviewer及知识数据责任方负责；HOME不自签、不把G5当G4 |
| PublishedPointer/WorkRevision | 继续由原Publication/M5专业Owner维护；HOME只读消费listWatchEligible的最小公开元数据 |
| HOME→WATCH C-02 | 目标端接收/返回/撤权恢复由STC-05负责；本包不接通完整C-02 |
| G1/G2/G3前序成果 | 直接继承；只消费其现行发布身份/资格合同，不重做前序审查 |

主要依赖：
- G5 visual_stage当前资格、L5对象与artifact_revision；
- D04 FindingRevision/G4-PL及其上游G3/Evidence依赖（仅当展示当下联系时）；
- Publication listWatchEligible、PublishedPointer及精确WorkRevision；
- HOME既有topicKey、HomeCardViewModel、Feed Action与Demo/Live分流。

## 8. 限制、风险与禁止事项

1. HOM-001/HOM-002生产触发未核实；本包未制造生产行为、未发起新的生产内容请求、未查询生产内容，原限制继续NOT_VERIFIED。
2. 未读取当前生产G5逐卡记录；无法证明当前Live卡片数量、内容覆盖、权利和逐卡资格。不得宣称生产Live Feed READY。
3. 未运行测试或真实E2E；测试定义、源码和迁移文件不等于运行PASS。真实Live正向/撤权/跨topic回归留待完整交付后按原专业责任验证。
4. roam-all全域聚合完整性未获真实记录证明；在六专题逐项聚合/去重/身份保留验证前，不宣称全域Feed READY。
5. 没有经批准的卡片密度阈值；SPARSE只按覆盖完整性表达，不按数量猜测。
6. D-02语义推荐继续DEFER；不增加推荐排序、热度、个性化或自动补位。
7. G229保持G_HOLD_RETAINED，85保持NOT_VERIFIED；E00及G4/G5正式Reviewer/Gate真实签发限制继续继承。
8. 不新增API、Schema/Migration、RLS/GRANT、Storage、生产数据、Runtime、Provider或部署动作；不以本包准出授权任何上述变更。

## 9. 工作包内交叉复核

交叉核对结果：PASS。

- HOM-003与HOM-016职责不重叠：HOM-003提供真实逐卡集合；HOM-016只表达摘要/卡片覆盖状态，不能生成卡片。
- HOM-009必须同时满足逐条G4-PL与父投影G5 visual_stage；Agent retrieve不是HOME Live数据源。
- HOM-010公开作品与普通知识对象卡身份分离；只复用现有合格目录，完整C-02仍归STC-05。
- 27项Fixture是Demo设计夹具，不是生产对象分母；不要求一一映射。
- G1/G2/G3已完成成果直接继承；无新证据触发重审。
- HOM-001/HOM-002未触发新生产查询；生产限制保持原状态。
- B3原位修订只补足工程身份/状态合同，没有新增并行HOME规范或第二数据真源。

本交叉复核是第二阶段工作包内的技术一致性核对，不是MAB第三阶段正式独立复核，也不是G4/G5专业Gate签发。

## 10. 准出结论与下一任务

**WP-G4-01：READY_WITH_LIMITATIONS。**

准出理由：规范性设计依据完整；真实工程落点可定位；Feed摘要与逐卡消费差异明确；L5 Revision、G5 visual_stage、G4-PL、公开作品WorkRevision的边界与原责任明确；整改步骤、禁止事项、依赖、风险和验收判据可直接执行。剩余限制属于生产内容/资格和真实运行验证，不妨碍MAB形成可靠的设计与工程定点整改依据。

下一工作包：**WP-G4-02｜HOME多视角、多尺度、推荐与附近线索定点审查。**

第三阶段未启动；不向STC提前交付、派工或施工。
