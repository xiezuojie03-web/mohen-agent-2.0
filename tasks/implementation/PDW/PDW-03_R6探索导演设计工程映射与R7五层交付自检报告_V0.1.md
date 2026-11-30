# 墨痕 PDW-03｜R6探索导演设计—工程映射与R7五层交付自检报告

> 报告版本：V0.1  
> 执行日期：2026-11-30  
> 唯一基线：`xiezuojie03-web/mohen-agent-2.0` / `main`  
> 上位标准：`tasks/implementation/MAB/PLAN.md` V1.19 §6.1.1—§6.1.2  
> 方法论权威：PDW-03正式入口 §17.17；状态依据 §17.18—§17.19  
> 执行性质：PDW阶段A设计深化与交接准备；未授权阶段B/C及业务代码施工。

## 0. 执行结论与状态口径

本报告将§17.17探索导演方法论转化为输入合同、元素—意图规则、候选生成与排序、八类状态对象、持久化边界、事件/恢复合同、证据同步、系统职责、映射矩阵及23项验收用例；随后依据PLAN V1.19 §6.1.1对五层交付进行自检。

**初始执行结论：R6设计合同完成；R7五层交付自检完成，结果为PASS_WITH_LIMITATIONS。最新技术复核及正式关闭状态见§16。** 限制不是设计工作未完成，而是当前生产实现尚未具备或尚未验证探索导演闭环。R5原型效果已由Owner验收；技术交接由执行方自检，不要求Owner审阅技术文档；不得将本报告解释为生产能力验收通过。

建议状态：
`CLOSED / R0_COMPLETE / R1_COMPLETE / R2_COMPLETE / R3_COMPLETE / R4_COMPLETE / R5_CLOSED / R6_COMPLETE / R7_COMPLETE / DESIGN_COMPLETE / HANDOFF_READY / OWNER_APPROVED / IMPLEMENTATION_NOT_STARTED`

| 对象 | 状态 | 说明 |
|---|---|---|
| R6设计合同 | PASS | 所需合同、映射、状态模型和测试规格已形成 |
| R7五层交付自检 | PASS_WITH_LIMITATIONS | 五层材料齐备且一致；工程运行项按真实状态保留 |
| 方法论一致性 | PASS_WITH_LIMITATIONS | 设计规范与行为合同落实；生产编排能力未实现/未验证 |
| 唯一EXP原型 | PASS（已签收基线保持） | 不修改、不另建；R5 Owner体验验收与源码自检依据§17.19 |
| 生产探索闭环 | NOT_IMPLEMENTED / NOT_VERIFIED | 当前EXP页面、会话、Agent、路径和全局Host尚未形成合同要求的完整闭环 |
| 真实浏览器/多视口 | NOT_RUN | 不重复R5，不把此前Owner体验签收误写成自动化运行PASS |
| 真实数据库/RLS/权利/Agent | NOT_RUN | 本轮未连接生产服务或执行真实端到端 |
| 阶段B/C与业务施工 | NOT_AUTHORIZED | PLAN §6.1.2阶段门继续有效 |

状态术语：PASS只用于本报告实际检查通过的设计/静态证据；PASS_WITH_LIMITATIONS表示该层交付完成但存在明确边界；NOT_RUN表示未执行；NOT_IMPLEMENTED表示代码中没有该能力；NOT_VERIFIED表示不能从现有证据确认；FAIL表示已执行且不符合；BLOCKED表示因外部条件无法执行。设计PASS不自动升级为实现PASS。

## 1. 权威输入、版本与核验范围

### 1.1 施工计划与阶段门

- 唯一施工计划：`tasks/implementation/MAB/PLAN.md`，main当前V1.19。
- §6.1.1规定的五层定义依次为：设计规范层、组件与行为契约层、设计—工程映射层、可操作HTML原型层、工程实施与验收层。本报告不改变定义。
- §6.1.2规定阶段A完成全部PDW工作包设计与交接、逐包Owner签收；之后才可启动阶段B统一工程交接审查；阶段C必须等待阶段B完成及Owner明确授权。
- 本轮未修改PLAN。R6/R7完成不授权阶段B/C，不授权业务代码、API、Schema、RLS、权限或Agent Runtime修改。

### 1.2 PDW-03方法论与签态

- 正式入口：`tasks/implementation/PDW/PDW-03_EXP完整探索体验设计与真实主题双组件验证正式入口_V0.1.md`。
- §17.17.1—17.17.6：探索导演定位、四层协同、元素驱动意图敏感路径、八类对象、证据与用户控制、R6/R7落地合同。
- §17.17.7：全局壳与全局墨痕必须作为两条独立继承线核验。
- §17.18：唯一原型路径、全局壳静态修复、HOME/Studio保护和静态自检。
- §17.19：Owner已接受R5原型效果，执行方自检通过，G3 PASS；真实浏览器自动化、真实Agent、ContextEnvelope、生产服务/数据/权限仍NOT_RUN。
- R5正式原型唯一文件：`tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-03_EXP_V0.1.html`；当前Blob SHA `011c60885544429c822c7e52d212a1feeb2087f9`。本轮不改动。

### 1.3 前序正式成果继承

| 上位成果 | 本轮继承范围 | 本轮裁决 |
|---|---|---|
| PDW-00 V0.9 | 唯一全局墨痕身份/宿主原则、呈现/交互/任务三状态轴、ContextEnvelope最小交接字段、隐私/权限边界、全局壳 | KEEP；EXP提供合法情境输入，不重写全局合同 |
| PDW-01 V1.5及HOME V0.3 | HOME策展入口、主题/对象/问题上下文、来源引用、return anchor、返回位置恢复原则 | KEEP；生产交接能力尚未验证 |
| PDW-02 V1.1及Studio V0.2 | Studio五阶段只属于Studio；共享壳、双组件原则、全局墨痕唯一性、受控跨模式交接 | KEEP；EXP不得复制五阶段或创作交付关口 |
| PDW-03 R0—R5 | 既有旅程、信息架构、EXP专属舞台/二级组件、双组件协作、金泽真实主题、Owner认可的整合原型 | KEEP；本轮深化行为与工程合同，不重做视觉设计 |

### 1.4 实际读取的工程证据

本轮定向读取main源码与既有测试文件，重点包括：

- EXP页面：`apps/web/app/explore/page.tsx`、`apps/web/app/explore/ExploreWorkbench.tsx`、`apps/web/app/explore/ExplorePresentation.tsx`、`apps/web/app/explore.css`。
- EXP会话接口：`apps/web/app/api/explore/sessions/route.ts`、`[id]/route.ts`、`[id]/query/route.ts`、`[id]/insight-views/route.ts`、`[id]/return/route.ts`；图见生成逻辑位于`apps/web/lib/studio-creation.ts`的`generateInsightView`。
- Agent与知识读取：`apps/web/lib/mohen-agent/research.ts`、`apps/web/app/api/mohen/ask/route.ts`、`apps/web/lib/read-model-bridge.ts`。
- 可复用体验引擎：`packages/experience-engine/src/experience-runtime.ts`、`evidence-aware-replan.ts`、`surface-eligibility.ts`、`composition-recipes.ts`、`index.ts`。
- Jinze主题实现：`apps/web/app/experience/jinze-water-net/ExperienceShell.tsx`、`apps/web/app/experience/jinze-water-net/surfaceRegistry.tsx`、`apps/web/app/experience/jinze-water-net/MohenPresence.tsx`（页面局部Presence，不是全局MohenHost）。
- 全局根布局：`apps/web/app/layout.tsx`、`apps/web/app/components/GlobalNav.tsx`。
- 既有测试：`tests/experience/replan-loop.test.ts`、`multi-intent.test.ts`、`tests/e2e/experience.spec.ts`、`experience-recon-01.spec.ts`、`scripts/test-explore.mjs`。
- 会话Schema：`supabase/migrations/202610281000_explore_sessions.sql`、`202610291500_explore_session_manage.sql`、`202610292000_content_ownership.sql`。

本轮读取文件内容作为静态源码证据；未运行测试套件、未连接云端数据库、未启动真实浏览器或真实Agent调用。下文对这些能力分别标注状态。

## 2. R6-01｜探索情境输入合同

### 2.1 与PDW-00 ContextEnvelope的关系

EXP不创建平行ContextEnvelope，不把EXP会话当权限Token。PDW-00 ContextEnvelope是跨页面/跨工作面的最小交接协议；EXP ExplorationContext是该协议在EXP工作面内经目标端验权后形成的领域情境投影。

继承PDW-00规定的最小跨页字段：
- actor引用；
- role snapshot引用；
- page标识；
- object引用及revision；
- Project/Root/Task引用（如适用）；
- purpose、scope与action；
- rights/qualification引用；
- return anchor；
- expiry与correlation id。

目标端必须重新核验当前Actor、角色、对象修订、purpose、scope、action、权利和访问资格。ContextEnvelope不传完整私聊历史、私有原件字节、密钥或可替代授权的客户端声明。

### 2.2 ExplorationContext规范字段

| 字段组 | 必需字段 | 来源/归属 | 生命周期与规则 |
|---|---|---|---|
| 身份与会话 | exploration_session_id、actor_ref、role_snapshot_ref、session_status、session_version | 全局身份合同 + EXP会话 | actor/role只存引用；服务端校验所有权与版本 |
| 入口 | entry_source、entry_page、entry_object_refs、entry_question、entry_topic_ref、return_anchor、correlation_id、expires_at | ContextEnvelope + HOME/其他合法入口 | 入口快照不可被后续焦点覆盖；return_anchor独立保存 |
| 用户意图 | user_intent_text、intent_kind、intent_confidence、intent_origin（user/clarified/system_candidate） | 用户输入/确认；墨痕可协助澄清 | 未确认的系统推断必须标记candidate，不可伪装用户意图 |
| 当前焦点 | focus_id、focus_type、object_ref@revision、focus_reason、focus_version | EXP Focus | 仅用户直接操作或明确采纳后更新 |
| 时空情境 | temporal_scope、temporal_precision、spatial_scope、spatial_authority、comparison_scope | 证据/来源域及当前任务 | 精度未知保留UNKNOWN；不得用现代坐标替代历史位置 |
| 观察状态 | medium、viewport、zoom、pan、selected_region、open_local_ref、observation_version | EXP舞台客户端状态 | 默认临时；不计入Trail；只有显式保存观察书签时才持久化 |
| 路径情境 | active_branch_id、trail_head_transition_id、accepted_transition_refs、candidate_set_ref | EXP路径对象 | 实际路径与候选集分开存储 |
| 证据情境 | claim_refs、source_refs@revision、evidence_refs、epistemic_status、conflict_group_refs、explanation_boundary、rights_refs、qualification_refs、authorization_check_ref | 证据/来源域 | 引用为主，不复制证据原件；焦点改变时整体刷新 |
| 当前认识 | confirmed_findings_refs、interpretation_refs、open_questions_refs、unknowns、user_insight_refs | 用户明确保存/证据域 | 区分事实、来源记载、解释、推论、候选和未知 |
| 当前操作 | event_id、event_type、idempotency_key、expected_session_version、payload_ref | 用户事件命令 | 所有会改变持久状态的命令带幂等键与版本条件 |
| 授权与权利 | purpose、scope、action、rights_status、qualification_status、consent_ref、authorization_check_ref、checked_at | 服务端权利/权限合同 | 权利或资格失效时阻断呈现/继续使用并清除不再合法的缓存引用 |
| 恢复 | checkpoint_id、last_committed_event_id、saved_at、resume_reason | 服务端会话/事件账本 | 恢复时重新验权、重新核对来源修订与证据可用性 |

### 2.3 字段分层与边界

- **来自全局：** actor/role引用、页面来源、对象@revision、purpose/scope、rights/qualification引用、return anchor、expiry/correlation。
- **EXP专属且需持久化：** exploration session身份、用户已确认意图、当前焦点引用、已接受的transition、Trail/Branch结构、暂停状态、事件版本和恢复checkpoint。
- **EXP临时观察状态：** 缩放、平移、局部框选、临时媒介视图、面板开合和布局。它们不改变探索路径；除非用户明确保存为观察书签，否则不要求服务端持久化。
- **证据域真源：** claim/source/evidence/rights/qualification的身份、修订和资格来自现有专业数据域。EXP只保存稳定引用及读取快照标识，不复制为第二事实库。
- **禁止：** 将整个聊天记录作为ContextEnvelope；把客户端role、按钮显隐或原型预览当授权；把UI状态当服务端任务事实；把原型内本地对象ID当正式知识对象ID。

## 3. R6-02｜元素类型 × 用户意图规则矩阵

意图集合（10类）：
O观察识别；Q追问解释；T时间变化；S空间关系；R关系发现；X跨地域比较；C同时代比较；E原件/证据核验；L当代生活联系；V回访/继续探索。

下表是候选方向识别规则，不是自动路线。每个单元描述可考虑的认识任务；只有当前证据、用户意图、权利与可比性允许时才生成候选。未满足条件时输出UNKNOWN/证据缺口/不推荐，不得补造。

| 元素 | O观察识别 | Q追问解释 | T时间变化 | S空间关系 | R关系发现 | X跨地域比较 | C同时代比较 | E原件/证据核验 | L当代生活联系 | V回访/继续 |
|---|---|---|---|---|---|---|---|---|---|---|
| 人物 | 身份/称谓/可见特征 | 行为动机与制度角色 | 生平/任职/活动变化 | 活动地与迁移范围 | 亲属/政治/文化关系 | 跨区域人物角色比较 | 同时代人物处境比较 | 传记、书信、档案出处 | 人物职业/社会角色与今天比较 | 回到人物某段经历/争议 |
| 地点 | 地名、地貌、现状 | 地名与形成原因 | 聚落/地貌/功能沿革 | 与河流、道路、邻地关系 | 与人物/事件/设施关系 | 同类地方跨区域比较 | 同时代城市/乡村比较 | 地图、方志、测绘来源 | 今日街区、旅行、地方感 | 恢复原地点与时间焦点 |
| 遗址 | 遗存类型/保存状态 | 遗址功能与解释 | 建置、毁损、重建 | 历史范围与当代现场区分 | 遗址与制度/人物/环境关系 | 同类遗址跨地域比较 | 同时代遗址比较 | 发掘报告、测年、测绘、原件 | 今天如何参观/保护/使用 | 恢复某探方/建筑/解释分支 |
| 器物 | 材质、形制、用途线索 | 制作/使用/流通解释 | 类型演变/修补/传承 | 出土地、流通路径（有据） | 制作者、使用者、制度关系 | 同类器物跨地域比较 | 同时代器物比较 | 馆藏号、图录、检测/原件 | 与今天器物、工艺、生活比较 | 回到器物局部或来源版本 |
| 历史事件 | 事件身份、时间范围 | 起因、过程、影响 | 前因后果与阶段变化 | 事件发生地/影响范围 | 人物、制度、物质条件 | 跨地域事件比较 | 同时代事件比较 | 史料记载与史学解释对照 | 事件遗产如何影响今天 | 恢复事件争议或因果问题 |
| 点/线/面空间元素 | 位置/形态/尺度与精度 | 空间形态为何如此 | 河道/道路/边界变迁 | 邻接、连通、方向和尺度 | 与地点/设施/活动的空间关系 | 区域空间形态比较 | 同时期空间结构比较 | 原图、测绘、坐标来源 | 今日步行、可达性、现场体验 | 回到空间局部/图层状态 |
| 时间节点 | 年代/精度/口径 | 该节点为何重要 | 前后事件与变化 | 同期空间状态 | 同期人物/事件/制度关联 | 跨地域时间对照 | 同时代事件对照 | 年代出处、纪年换算依据 | 历史时间与今日生活节律 | 回到时间节点或时间范围 |
| 原件文本/图像局部 | 版式、字迹、图像局部 | 文本含义/图像所示 | 不同版本/批次变化 | 文本所指地理/空间线索 | 作者、收件者、对象/事件 | 跨区域文书/图像比较 | 同时代原件比较 | 版本、页码、行列、局部锚点 | 原件内容与今日词语/制度/生活联系 | 恢复页码、局部框选和来源版本 |
| 历史关系线索 | 关系谓词与证据形态 | 关系是否成立/边界 | 关系在不同时期是否变化 | 空间关系是否有历史依据 | 关系网络与替代解释 | 跨地域同类关系比较 | 同时代关系结构比较 | 关系Claim、来源与反证 | 关系遗产与当代空间/社会联系 | 回访关系两端与争议证据 |
| 跨地域比较对象 | 对象身份和可比属性 | 为什么可比/不可比 | 各自变化轨迹 | 空间尺度与范围差异 | 两地交流/相似/独立发展线索 | 比较维度和跨域差异 | 共同时间窗口 | 两边来源质量与版本 | 比较如何改变今日理解 | 恢复比较组与已选维度 |
| 同时代比较对象 | 时间窗口与对象身份 | 同时代差异如何解释 | 同一窗口内前后变化 | 同期空间条件 | 同时代制度/人物/事件联系 | 跨地域同时代对照 | 共同时间口径和不同步性 | 两边纪年与来源核验 | 同时代世界对照与当代视角 | 恢复时间窗口与比较焦点 |
| 当代生活对象/问题 | 今日使用、体验和现状 | 为什么今天如此 | 今日变化/历史延续 | 现场路线、空间可达性 | 与历史对象/制度的可证联系 | 不同地区生活方式比较 | 同时期社会生活比较 | 现代资料、历史来源与观察记录 | 旅行、饮食、出行、居住、地方感等具体问题 | 恢复生活问题及历史连接线索 |

### 3.1 跨元素同一认识任务

不同元素可进入相同认识任务，不要求对象类型与任务一一绑定。例如：
- “验证某种历史关系”：人物—地点、器物—事件、遗址—河道、文本局部—人物均可进入同一RelationVerification任务。
- “比较同一时期普通人的通信”：人物、书信局部、制度、交通地点可进入同一EverydayCommunicationComparison任务。
- “理解水网如何塑造地方生活”：地点、线/面空间、桥梁器物、市场事件、当代步行体验可进入同一PlaceFormation任务。

任务类型是认识任务，不是固定页面、固定路径或新的Agent。实际候选必须依照焦点、意图、证据和历史路径动态生成。

### 3.2 意图不明确

意图缺失、互相冲突或置信不足时：
1. 保留用户原始问题/观察，不自动改写成某个任务；
2. 先允许继续观察或提出一个必要澄清；
3. 可呈现多个低承诺候选，并说明各自假设；
4. 不将推断意图写回用户意图字段，除非用户确认；
5. 不因没有明确问题而阻断自由观察。

## 4. R6-03｜探索可能性识别与候选路径规则

### 4.1 候选来源

候选可来自：
- 当前焦点对象的已授权关系/邻接/组成关系；
- 当前对象的时间投影、事件序列与变化记录；
- 具备来源资格的空间投影、原地图/测绘或当代现场资料；
- 原件、图像、文献、馆藏记录及可定位局部；
- 已登记的开放问题、冲突组、UNKNOWN和证据缺口；
- 用户明确提出的比较对象、时间范围或当代生活问题；
- 当前Trail尚未解决的分支/问题；
- 全局墨痕在合法上下文中识别的跨主题/跨地域发现机会。

任何候选必须有来源身份或明确标注为待验证问题。不得仅凭语义相似、空间相邻或主题共现生成事实关系。

### 4.2 生成流水

1. 读取已验权ExplorationContext和当前Focus。
2. 从证据/知识读取域取得当前对象可用的claim、source、relation、time、space、media、rights与open-question引用。
3. 按用户意图及元素规则矩阵形成候选认识任务。
4. 对候选做权利、来源、对象身份、时空口径和证据边界硬门检查。
5. 为每个候选生成候选ID、目标对象/局部/任务、预期认识增量、主张和证据引用、解释边界、推荐理由、可用Surface表达及失效条件。
6. 去重、保留冲突组、排序；向用户展示少量候选。
7. 等待用户明确采纳、拒绝或主动操作；未采纳候选不得成为Transition或Trail。

### 4.3 硬门与UNKNOWN/冲突处理

| 检查 | 处理 |
|---|---|
| 无权访问、权利撤销、超出purpose/scope | 排除相关材料候选；不显示受限内容；返回权限/权利边界说明 |
| 来源身份/版本不可核验 | 不作事实候选；可生成“核验来源/版本”的问题型候选 |
| 只有当代共址证据 | 只能表达当代关联；不得生成历史功能关系 |
| 历史空间精度不足 | 降级为关系空间/近似区域/UNKNOWN；不得画精确历史几何 |
| 证据不足 | UNKNOWN或EvidenceGap候选，明确缺少何种材料 |
| 冲突证据 | 保留同一ConflictGroup内的各版本、来源与时间；不得排序后隐藏反方 |
| 关系为候选 | 显示SUPPORTED_CANDIDATE/RESEARCH_LEAD等对应状态，不升级为SUPPORTED |
| 不存在有价值方向 | 返回NO_RELIABLE_CANDIDATE；允许停留、观察或由用户主动提问 |

### 4.4 候选排序

先执行硬门，后对合法候选评分。建议评分模型（0—5分，按权重换算为100分）：

| 维度 | 权重 | 判断口径 |
|---|---:|---|
| 当前意图匹配 | 20% | 是否直接回应用户当前问题/观察目的 |
| 当前焦点相关性 | 15% | 是否与当前对象/局部/关系有可解释连接 |
| 可能认识增量 | 15% | 是否带来新事实、边界、比较或问题澄清 |
| 证据充分性 | 15% | 是否有可回查来源、claim及反证条件 |
| 时空可比性 | 10% | 时间口径、空间尺度和比较维度是否成立 |
| 来源可靠性 | 10% | 来源身份、版本、权威性及独立性 |
| 路径新颖度 | 10% | 是否避免重复已走内容，是否能补足未解问题 |
| 权利/访问适配 | 5% | 合法使用范围内的可访问程度 |

权利与访问是硬门，权重不能抵消不合法状态。来源可靠性不足时，即使总分高也不得作为事实方向推荐。冲突候选按组并列呈现，不以分数压掉异议。分数只帮助组织候选，不是系统替用户决定的依据。

### 4.5 去重、冲突、失效

- 去重键：任务类型 + 目标对象/局部 + 时间/空间范围 + 证据指纹。相同目标但不同认识任务不合并。
- 冲突组：同一claim的互斥来源或不同版本保留为并列变体；候选层引用冲突组，不覆盖原记录。
- 候选失效：焦点/意图改变、来源修订更新、权利/资格撤销、对象删除/合并、证据过期或session版本变化时，旧候选标记STALE并重新计算。
- 无候选：不制造内容墙；说明“目前没有可靠的下一步”，允许停留、回看来源、放大观察或提出新问题。
- 推荐数量：默认0—3项；只有多个方向均有独立价值时才多项呈现，不以固定数量凑齐。

## 5. R6-04｜八类核心对象、状态与持久化边界

### 5.1 对象模型总表

| 对象 | 核心字段（最低） | 生命周期/状态 | 创建与更新 | 持久化策略 |
|---|---|---|---|---|
| ExplorationSession | session_id、actor_ref、entry_context_ref、intent、status、focus_ref、active_branch_id、version、return_anchor_ref、created/updated_at | NEW→ACTIVE↔PAUSED→ENDED；异常可RECOVERY_REQUIRED | 合法入口创建；首次观察/问题后ACTIVE；用户暂停/恢复/退出更新 | 服务端持久化；唯一会话事实源；权限失效可SUSPENDED/ENDED |
| ExplorationFocus | focus_id、session_id、element_type、object_ref@revision、local_anchor、temporal_scope、spatial_scope、focus_reason、version | PROPOSED→ACTIVE→SUPERSEDED；也可INVALIDATED | 用户直接点选或采纳候选后成为ACTIVE；每次转换产生新Focus版本 | 已提交焦点持久化；保留修订引用与转换来源 |
| ExplorationCandidate | candidate_id、session_id、source_focus_id/version、intent_ref、target_ref、task_type、reason、score_breakdown、evidence_refs、rights_snapshot_ref、status、expires_at | GENERATED→PRESENTED→ACCEPTED/REJECTED/EXPIRED/STALE | 导演机制识别生成；用户决定后终态；候选不得自行推进舞台 | 可保存候选快照与审计；不计入Trail；设置TTL/失效机制 |
| ExplorationTransition | transition_id、session_id、from_focus、to_focus、candidate_ref（可空）、trigger_event_id、branch_id、evidence_context_ref、source_revision_refs、created_at、idempotency_key | PROPOSED→COMMITTED；失败可REJECTED/ROLLED_BACK | 用户采纳候选或直接主动转向后提交；提交时验证expected_version和权限 | 服务端追加式持久化；幂等键唯一；不得覆盖历史转换 |
| ExplorationTrail | trail_id、session_id、branch_id、ordered_transition_refs、head_transition_id、version | ACTIVE/PAUSED/ARCHIVED | 由已提交Transition追加；回退移动head或产生明确回退事件，不删除审计历史 | 服务端持久化；候选和观察操作不进入Trail |
| ExplorationBranch | branch_id、session_id、parent_branch_id、fork_transition_id、head_transition_id、status、label、version | ACTIVE/PAUSED/ARCHIVED | 用户明确“另开分支”或从既有焦点分叉时创建；切换分支更新active_branch | 服务端持久化；分叉点和各支线独立保留 |
| ObservationState | observation_id、focus_id、medium、zoom、pan、viewport、selected_region、open_local_ref、local_stage_view_state、updated_at | EPHEMERAL；显式保存后BOOKMARKED | 舞台观察、缩放、平移、展开局部、布局变化时更新 | 默认客户端临时状态；可选保存书签；不形成Transition/Trail |
| EvidenceContext | evidence_context_id、focus_id/version、claim_refs、source_refs@revision、evidence_refs、epistemic_status、conflict_refs、boundary、rights_refs、qualification_refs、authorization_check_ref、checked_at | CURRENT→STALE/INVALIDATED/REPLACED | 每次焦点提交或来源修订/权利变化时重建或失效 | 持久化引用/版本快照，不复制原件字节；每次读取重新核权 |

### 5.2 三类记录不可混淆

- **候选路径：** ExplorationCandidate。未采纳时不改变焦点、不建立Transition、不增加Trail。
- **实际路径：** ExplorationTransition + ExplorationTrail + ExplorationBranch。仅用户明确采纳或主动操作并通过服务端验证后提交。
- **观察历史：** ObservationState及可选书签。面板开合、局部缩放、平移、布局变化、切换媒介等不自动增加实际路径。

### 5.3 回退与历史保全

回退不通过删除历史行伪装“从未发生”。服务端保留已提交转换审计；当前Trail head可回到既有transition，或以显式BACKTRACK事件建立新的活动指针。分支切换恢复对应head、focus和EvidenceContext引用。来源修订或权利状态变化时，回退恢复的是对象/路径锚点，证据必须重新校验；不可恢复已失效内容。

### 5.4 持久化边界

本节是逻辑数据合同，不是Schema迁移指令。当前`explore_sessions`表已存在，但可见字段集中于session_id、intent、origin_snapshot、created_at及后续title、archived、owner_user_id；未见本合同所需的Focus、Candidate、Transition、Trail、Branch、Observation bookmark、EvidenceContext版本关系的完整持久化模型。R6不修改数据库Schema；最小表/事件模型须在阶段B/C统一架构审查中结合现有数据权威和迁移现状裁决。

## 6. R6-05｜舞台响应与证据同步合同

### 6.1 原子提交单位

一次实质焦点转换必须在EXP领域内形成一个逻辑原子提交单元（不是跨独立权利/证据服务的分布式事务）：
1. 新Focus及其对象修订；
2. Transition和活动Branch/Trail head；
3. 当前claim、source revision、evidence refs；
4. epistemic status、conflict group、explanation boundary；
5. rights/qualification校验结果；
6. Surface/Composition响应所需的合法表达能力；
7. 返回锚点与当前session version。

服务端先验证对象、来源、当前Actor/ACL、purpose/scope/action及权利/资格，再以带有checked_at与authorization_check_ref的核验快照提交Transition、Focus、Trail/Branch head及EvidenceContext引用。该提交保证EXP自身状态一致，不声称与外部权利/来源服务跨库原子提交；每次读取和恢复仍须重新核权。前端不得先乐观显示一个新焦点并继续展示旧证据。可在加载期间显示明确的“正在核对依据”状态。

### 6.2 必须同步的舞台投影

- 舞台主对象/局部与Focus；
- 当前主张及其认识状态；
- 来源身份、修订、页码/局部锚点；
- 支持证据、反证与冲突变体；
- 解释边界与未知；
- 权利/资格和可展示范围；
- 时间/空间表达及其精度；
- Trail/Branch当前位置与返回锚点。

### 6.3 不一致检测与恢复

| 异常 | 阻止/检测 | 修复策略 |
|---|---|---|
| Focus已变、Evidence仍旧 | focus_version与evidence_context.focus_version不一致 | 禁止展示旧主张；清除旧证据投影并重取 |
| Evidence变、Claim仍旧 | claim/source refs不属于当前EvidenceContext | 使舞台主张暂时降级为待核；重新组合Surface |
| Source revision变化 | source_ref revision mismatch | 标记STALE；重新读取授权版本；无法读取则UNKNOWN |
| Rights撤销/到期 | 每次读取/提交校验rights状态与scope | 立即阻断材料展示和后续派生；撤销缓存引用；保留审计 |
| 回退后舞台与路径不一致 | branch head、transition.to_focus、active focus不一致 | 以服务端branch head恢复焦点，再重建EvidenceContext |
| 证据冲突被单一答案覆盖 | conflict_group数量/状态与Surface payload不一致 | 强制ConflictCompare或UNKNOWN；不允许单值替代冲突组 |
| 服务端提交成功、客户端未收到 | event receipt/idempotency key可查询 | 重发同幂等键读取原回执，不重复写Transition |
| 服务端提交失败 | 无COMMITTED receipt | 保持旧焦点/旧Trail，显示可重试或失败说明 |

## 7. R6-06｜用户事件、幂等与异常恢复

### 7.1 事件合同

所有写操作统一携带：event_id、session_id、actor_ref、event_type、idempotency_key、expected_session_version、payload、authorization_refs、occurred_at。服务端返回receipt（accepted/rejected/committed、new_version、transition_ref、reason、correlation_id）。同一幂等键重复提交必须返回同一结果。

| 事件 | 是否改变实际路径 | 行为合同 |
|---|---|---|
| ACCEPT_CANDIDATE | 是 | 重新验权/证据/版本后提交Transition、Focus、EvidenceContext；拒绝过期候选 |
| REJECT_CANDIDATE | 否 | 仅将候选标记REJECTED；焦点、舞台、Trail不变 |
| CONTINUE_CURRENT | 通常否 | 留在当前焦点，可刷新候选或证据；没有有效候选时允许停留 |
| DIRECT_TURN | 是 | 用户主动指定目标对象/问题；通过证据/权利门后建立Transition |
| BACKTRACK | 是（路径head变化） | 恢复对应Focus和EvidenceContext；审计记录保留 |
| CREATE_BRANCH | 是（建立支线） | 在用户指定的现有焦点/transition创建Branch；不复制旧支线后伪造新发现 |
| SWITCH_BRANCH | 当前路径指针改变 | 恢复所选Branch head及其证据上下文；不新增历史发现 |
| PAUSE_SESSION | 否 | session转PAUSED；当前焦点/Trail保留；不等同停止Agent任务 |
| RESUME_SESSION | 否 | 重新验权、核对来源修订、恢复checkpoint；过期证据先刷新 |
| EXIT_TO_ORIGIN | 否 | 离开EXP并返回合法来源锚点；会话转PAUSED或保持可恢复，不等同结束会话 |
| END_SESSION | 否 | 仅用户明确结束时转ENDED；保留按隐私规则可保留的历史，不自动删除 |
| VIEW_EVIDENCE | 否 | 打开证据/来源；仅更新观察/展示状态 |
| EXPAND_LOCAL | 否 | 更新ObservationState和局部锚点；不新增Transition |
| COLLAPSE_PANEL | 否 | 只改展示状态；不改变焦点/路径/任务 |
| CHANGE_LAYOUT | 否 | 只改布局状态；不清Trail、不关闭会话 |
| ZOOM / PAN_STAGE | 否 | 更新观察视角；不产生认识步骤 |
| CHANGE_TIME_LENS | 默认否 | 在同一焦点中切换时间观察视角；若用户明确转向另一时间对象/问题，才提交Transition |
| REFRESH / RECOVER | 否 | 读取服务端checkpoint、验证版本、重建焦点和证据；不得从客户端旧缓存覆盖服务端 |

### 7.2 异常恢复规则

- 网络中断：保留最后一次已确认receipt；写操作可用同一idempotency_key重试。
- 刷新/关闭页面：从服务端checkpoint恢复session、focus、branch head和EvidenceContext引用；观察状态可恢复最近本地快照，但不得冒充服务端实际路径。
- 重复事件：服务端唯一幂等键/唯一转换约束避免重复路径；客户端禁用连点只是辅助。
- 并发会话更新：expected_session_version冲突时拒绝覆盖，重新拉取状态并提示用户。
- Agent不可用：保留当前舞台与证据，停止新增候选，允许直接观察、手动提问或稍后恢复。
- 权限不足/撤权：拒绝提交和展示受限材料；不因已有缓存或旧Trail绕过重新授权。
- 证据失效/版本变化：将EvidenceContext置STALE，暂停事实性Surface，重新核验或降级UNKNOWN。
- 部分成功：如果Transition未与Focus/EvidenceContext原子提交，不得向用户显示成功；通过receipt恢复或回滚未提交投影。
- 会话过期：不自动恢复敏感数据；用户重新进入并完成身份/权限核验后再恢复可用部分。

## 8. R6-07｜双组件及系统职责映射

### 8.1 责任图（逻辑，不代表新增部署单元）

```text
用户意图 / 观察 / 主动操作
             |
             v
PDW-00 全局墨痕（唯一）
  - 全局情境理解、发现机会、说明推荐理由
  - 接收用户确认/拒绝；不直接改写舞台
             |
             v
EXP Exploration Orchestrator（逻辑职责，可复用现有Runtime）
  1. Context归一化
  2. Opportunity识别
  3. Candidate生成/去重/排序
  4. 用户决策后的Transition编排
             |
       +-----+---------------------+
       |                           |
       v                           v
证据/来源域                 EXP舞台与二级组件
 claim/source/revision       Focus/Surface/Composition
 rights/qualification        Trail/Branch/Observation
       |                           |
       +-------------+-------------+
                     v
          服务端提交/权限复核/持久化
                     |
                     v
          receipt / checkpoint / recovery
```

### 8.2 职责边界表

| 责任主体 | 应负责 | 不负责/禁止 |
|---|---|---|
| PDW-00全局墨痕 | 全局视野、跨页情境理解、机会提示、候选理由、用户控制、跨会话协作 | 不新增EXP专属Agent；不直接改写EXP焦点；不替代证据域 |
| EXP视觉舞台 | 对象/局部/时空/关系视觉表达、焦点入口、路径/分支控制、证据回查入口 | 不独立运行另一套Agent；不自造事实；不决定权限 |
| Exploration Orchestrator | 情境规范化、机会识别、候选生成排序、转换合法性编排、失败降级 | 不是必须独立部署的微服务/Agent；不持有第二事实源 |
| 证据与来源域 | claim/source/evidence身份及版本、认识状态、冲突、权利/资格事实 | 不决定用户探索路线；不负责页面布局 |
| 前端组件 | 展示状态、发出用户命令、展示receipt/错误/恢复态、保持焦点可访问 | 不把客户端状态当权威；不以隐藏按钮代替授权 |
| 服务端 | 身份/所有权、scope/rights复核、幂等、版本并发控制、原子提交、恢复checkpoint | 不依赖客户端声明；不因Agent建议自动提交 |
| Agent Runtime | 在授权范围内理解意图、调用检索/决策能力、返回有依据的候选及receipt | 不创建第二Runner/Registry；不把研究问答等同长期任务；不绕过D/L/G/G5 |
| 持久化层 | Session/Focus/Transition/Trail/Branch/receipt/必要EvidenceContext引用 | 不复制证据原件作为第二真源；不把观察点击混入Trail |

## 9. R6-08｜设计—工程映射矩阵

状态解释：CODE_EXISTS仅说明路径/能力存在，不等于本合同完整实现；NOT_IMPLEMENTED表示所需行为在当前代码路径中没有实现；NOT_VERIFIED表示缺少运行或测试证据；TARGET表示目标落点，不是现有实现。

| Requirement ID | User Journey | Methodology Rule | Design / Behavior Contract | Acceptance Behavior | Component / Module | Code Path & Evidence | Decision | Dependency | Validation / Pass Criteria | Status / Open Issue |
|---|---|---|---|---|---|---|---|---|---|---|
| EXP-R6-CTX-01 | 进入/恢复 | 当前情境先于路径 | ContextEnvelope→EXP Context投影；目标端重新验权 | 入口来源、意图、焦点、权限、return anchor可追踪 | MohenHost/Context adapter | `apps/web/app/layout.tsx`仅GlobalNav；PDW-00 §10.16.2 G12记录无全局协议代码 | ADD | PDW-00 Host、Auth、M5权限合同 | HOME→EXP、过期/越权负测 | NOT_IMPLEMENTED；全局ContextEnvelope缺失 |
| EXP-R6-INT-02 | 观察/追问 | 元素决定入口，不决定唯一路径 | 12元素×10意图规则矩阵 | 同元素不同意图产生不同任务；不同元素同任务 | Intent adapter/Opportunity Discovery | `evidence-aware-replan.ts`仅4类固定regex意图；`apps/web/app/explore/ExploreWorkbench.tsx`有问答本地状态 | ADAPT | 全局Agent Runtime、对象词表、合法知识检索 | T01—T04 | PARTIAL；多意图不等于完整元素意图矩阵 |
| EXP-R6-OPP-03 | 发现候选 | 机会识别含未知/冲突 | 多来源候选生成、硬门、去重和失效 | 候选含来源、理由、证据条件和失效时间 | Opportunity Discovery | `research.ts`有研究线索；`read-model-bridge.ts`只读已发布visual_stage投影 | ADD/ADAPT | G5读模型、来源权利、对象身份 | T05、T13—T15、T22 | NOT_IMPLEMENTED；无通用候选域合同 |
| EXP-R6-RANK-04 | 选择方向 | 推荐不等于决定 | 硬门后多维排序，冲突并列 | 推荐0—3项且理由可解释；用户可拒绝 | Candidate ranker | `ExperienceShell.tsx`与原型本地proposal不是通用排序服务 | ADD | Opportunity candidates | T01—T06 | NOT_IMPLEMENTED |
| EXP-R6-STATE-05 | 全旅程 | 单一会话/三类路径记录分离 | 八类对象、状态转换和生命周期 | Candidate/Transition/Trail/Observation不混淆 | EXP state domain | `experience-runtime.ts`维护冻结script场景索引和trail；非自由探索模型 | ADAPT | 数据模型与事件服务 | T06—T12、T16—T20 | PARTIAL；无Candidate/Branch/Observation独立持久化 |
| EXP-R6-PERSIST-06 | 暂停/恢复 | 路径与观察分离 | 服务端持久化会话/焦点/分支/receipt | 刷新后恢复正确路径与证据 | Session service/repository | `explore_sessions` migration；sessions API只读写intent/origin/title/archived/owner | ADD | DB/Schema授权、RLS、事件账本 | T16—T20、T23 | NOT_IMPLEMENTED；当前Schema不含完整路径模型 |
| EXP-R6-EVID-07 | 焦点/证据回查 | 每次焦点变化证据同步 | Focus/EvidenceContext原子更新 | claim/source revision/rights均与焦点一致 | Evidence adapter/Stage projector | `read-model-bridge.ts`提供发布摘要；`ExploreWorkbench.tsx`与原型按焦点本地切换 | ADAPT | Claim/source/rights read contract | T08、T13、T22 | PARTIAL；缺焦点级版本提交/失效闭环 |
| EXP-R6-SURF-08 | 舞台响应 | 认识任务决定视觉表达 | Eligibility→Composition→Surface | 只呈现有资格Surface，UNKNOWN合法 | Surface/Composition | `surface-eligibility.ts`、`composition-recipes.ts`、`surfaceRegistry.tsx` | KEEP/ADAPT | 真实EvidenceContext输入 | T01—T05、T13—T15 | CODE_EXISTS；自由探索接入未验证 |
| EXP-R6-EVENT-09 | 所有操作 | 用户决定实际路径 | 事件类型、幂等、版本控制 | 重复事件不重复转换；拒绝不改舞台 | Command handler | 原型`expApplyFocus/expGoBack/expSwitchBranch`为内存状态；无服务端receipt | ADD | 服务端事件接口 | T06—T12、T19—T20 | NOT_IMPLEMENTED（持久事件） |
| EXP-R6-RECOVER-10 | 回访/中断 | 恢复情境，不只恢复画面 | checkpoint/重验权/来源版本刷新 | 刷新/恢复后焦点、分支、证据一致 | Recovery service | `[id]/route.ts`返回session基本字段；`[id]/return/route.ts`仅识别work_id | ADD | 持久化事件与ContextEnvelope | T16—T18、T23 | NOT_IMPLEMENTED；HOME anchor恢复未证 |
| EXP-R6-AGENT-11 | 墨痕协作 | 双组件协作 | 全局墨痕提出建议，用户确认后舞台变化 | 无第二Agent；建议不自动推进 | MohenHost/Agent Runtime | `research.ts`/ask API存在；`layout.tsx`无MohenHost；Jinze MohenPresence为页面局部 | ADAPT/ADD | PDW-00统一Host与Runtime合同 | T01—T06、T21 | PARTIAL；即时问答不是全局导演能力 |
| EXP-R6-RIGHTS-12 | 证据/媒资 | 权利条件是硬门 | 每次提交/读取复核purpose/scope/rights | 撤权后不显示旧材料或继续使用 | Rights adapter | `read-model-bridge.ts`按consumer读取；会话API有登录/所有权检查；本轮未验证RLS | KEEP/ADAPT | M5 rights/qualification | T22—T23 | NOT_VERIFIED；未连接真实DB/RLS |
| EXP-R6-RETURN-13 | HOME交接 | 入口与返回锚点保留 | 保存原入口与return anchor，目标端重验权 | 回HOME恢复卡片/组/焦点/问题 | Handoff adapter | PDW-01原型有handoff/restore；生产EXP return API当前只处理work_id | ADAPT | PDW-01合同、全局ContextEnvelope | T16—T18 | NOT_IMPLEMENTED（HOME生产恢复） |
| EXP-R6-TEST-14 | 全旅程 | 跨元素/跨意图验证 | 23项测试矩阵 | 正向、反向、恢复、权利均可判定 | Unit/Integration/E2E | 现有`replan-loop.test.ts`、`multi-intent.test.ts`、E2E均围绕Jinze冻结脚本；本轮未运行 | ADD/ADAPT | 测试夹具与获授权运行环境 | T01—T23 | NOT_RUN；新矩阵仅为验收规格 |
| EXP-R6-PROT-15 | EXP探索体验 | 双组件/舞台一致 | 唯一原型表达用户可见行为 | 原型与规范一致，不变更已签收效果 | PDW-03唯一HTML | `墨痕_PDW_全平台整合原型_PDW-03_EXP_V0.1.html` Blob `011c6088...` | KEEP | R5 Owner验收 | 静态结构核对/Owner已验收 | PASS（既有签收）；真实浏览器自动化NOT_RUN |

### 9.1 实际代码映射关键判断

1. `/explore`当前是关系摘要+固定关系/时间/空间/故事视图的工作台；不是本报告定义的动态探索导演。
2. ExplorePresentation将narrative默认OPEN、evidence默认CLOSED；其本地展示状态不能代替PDW-00全局墨痕宿主。
3. EXP会话API已具登录与所有权检查，但可见持久字段不足以恢复焦点、分支、路径和证据上下文。
4. `[id]/query`调用`runResearch(question)`，未把同一session历史trail/焦点传入研究调用，也未在该路由保存回答。
5. `[id]/return`目前只在origin含work_id时返回WATCH锚点；不能证明HOME原卡/横向位置恢复。
6. `evidence-aware-replan.ts`有四类确定性意图（关系核验、证据检查、时间变化、当代行动），是可复用的多意图局部能力，但不等于本报告的12元素×10意图开放式探索。
7. `experience-runtime.ts`维护Jinze冻结脚本的sceneIndex、trail、patch状态，遵循Patch-not-Replace；它是主题体验运行时，不是EXP自由探索会话/分支持久化服务。
8. `surface-eligibility.ts`和`composition-recipes.ts`有强证据资格与UNKNOWN退路，可复用；但仍需由正式EvidenceContext驱动。
9. `apps/web/app/layout.tsx`当前仅装配GlobalNav和页面children，未见PDW-00规范的全局MohenHost；全局墨痕生产接入为NOT_IMPLEMENTED。
10. 唯一HTML原型中的`expSession`、候选规则、分支和路径均为浏览器内存模拟。刷新会重新初始化；候选识别是本地关键词规则；没有服务端幂等receipt、真实来源版本校验或会话恢复。其价值是已签收的体验表达，不是生产能力证据。

## 10. R6-09｜23项跨元素、跨意图及反向验收矩阵

以下为未来工程验收规格，不代表本轮已执行。每项均须在获授权的测试环境中运行，并附状态快照、事件receipt、来源/证据版本、截图或可复现日志。全部当前为NOT_RUN。

| Test ID | 前置条件 | 操作 | 预期状态/路径 | 预期舞台表现 | 证据要求 | 通过标准 |
|---|---|---|---|---|---|---|
| T01 同地点不同意图 | 同一地点有时间、空间、生活来源 | 分别选择“为何形成”“空间关系”“今天如何体验” | 三组候选任务不同；未采纳前Trail不变 | 分别可选时间、空间、当代生活Surface | 每组候选理由和来源引用 | 候选差异真实且可解释 |
| T02 同遗址不同时间 | 遗址有多个可核验时间节点 | 从建置、毁损、重建三个问题进入 | Focus/temporal scope随用户意图变化 | 时间表达随认识任务变化 | 年代来源及精度 | 不编造缺失年份 |
| T03 同器物转生活 | 器物原件及社会生活资料合法可读 | 从原件识读主动转向社会生活 | 新候选指向用途/人群/制度任务 | 原件局部→生活比较表达 | 馆藏/原件+社会史来源 | 不把解释冒充器物事实 |
| T04 不同元素同任务 | 人物、文本、地点均有可用证据 | 分别发起“验证通信制度”任务 | 进入同一认识任务类型，保留各自焦点 | 可比较的证据/时间/关系表达 | 任务定义与来源集合 | 任务相同但对象引用不混 |
| T05 同线索不同证据 | 同一关系存在E1/E2/候选/未知不同证据 | 切换证据条件或来源版本 | Candidate status/score更新，冲突并列 | 关系Surface降级或并列冲突 | claim/source revision与epistemic status | 不以分数隐藏冲突 |
| T06 候选/实际路径分离 | 当前焦点已有多个候选 | 展示候选但不采纳；再拒绝其中一个 | Candidate PRESENTED/REJECTED；无Transition | 舞台焦点保持原状 | candidate与trail快照 | 候选不进入Trail |
| T07 观察不增路径 | 焦点和EvidenceContext已稳定 | 缩放、平移、展开局部、切布局、开合证据 | ObservationState变化；Trail长度不变 | 视域变化但对象/主张不变 | 前后Trail与focus版本 | 无新Transition |
| T08 焦点证据同步 | 两个焦点有不同来源/主张 | 直接转向第二焦点 | Focus/Claim/Source/Evidence/rights同版本更新 | 舞台与证据抽屉指向同一对象 | receipt、source revision、claim refs | 不出现旧证据残留 |
| T09 拒绝建议 | 墨痕提出有依据候选 | 点击拒绝/暂不采纳 | Candidate REJECTED；session version按事件更新但focus/trail不变 | 舞台保持原焦点 | reject receipt | 不改变舞台焦点 |
| T10 主动转向 | 用户明确指定新对象/问题 | 输入或选择直接转向 | 新Transition及Focus经硬门提交 | 舞台响应新认识任务 | 证据/权利检查receipt | 未经用户操作不自动转向 |
| T11 分支与切换 | 已有Trail可分叉 | 从历史焦点创建分支，再切回主线 | Branch独立head；active_branch变化 | 各分支焦点/证据分别恢复 | branch/transition记录 | 不覆盖另一支线 |
| T12 回退恢复 | 已有至少两个已提交转换 | 回退到前一焦点 | head恢复，旧事件审计保留 | 对象、主张、来源、限制同步恢复 | transition chain和EvidenceContext | 不出现焦点/证据错位 |
| T13 UNKNOWN保留 | 证据不足以建立关系 | 请求关系解释或历史定位 | Candidate为UNKNOWN/EVIDENCE_GAP | 留白/问题/证据缺口Surface | 缺失证据类型说明 | 不补造关系/坐标/结论 |
| T14 冲突并列 | 同一claim有冲突来源 | 请求解释差异 | ConflictGroup保持多变体 | 冲突并列Surface | 各source revision与冲突说明 | 不隐藏反方或擅自裁决 |
| T15 无可靠方向 | 当前证据无合法后继 | 请求“继续探索” | NO_RELIABLE_CANDIDATE | 允许停留、继续观察、主动提问 | 空候选原因/检索范围 | 不凑候选、不催促 |
| T16 暂停恢复 | ACTIVE会话有多分支 | PAUSE后RESUME | session状态恢复；焦点/branch/head不变 | 恢复原舞台与可用证据 | checkpoint/receipt | 重验权后恢复正确上下文 |
| T17 刷新恢复 | 已提交路径且有checkpoint | 刷新/重进 | 从服务端恢复，不从旧客户端覆盖 | 当前对象与证据一致 | 服务端快照/版本 | Trail、Focus、EvidenceContext一致 |
| T18 布局与面板 | 已有当前焦点和路径 | 墨痕/证据开合、布局切换、窄屏抽屉切换 | 仅Presentation/Observation改变 | 舞台路径不重置 | 状态轴与Trail对照 | 路径/焦点/任务状态不变 |
| T19 重复事件 | 同一命令已提交 | 相同幂等键重复提交 | 返回原receipt，只有一个Transition | 舞台只改变一次 | idempotency ledger | 不重复路径 |
| T20 并发版本 | 两个客户端持有同session旧版本 | 同时提交不同转向 | 一个提交；另一个VERSION_CONFLICT | 冲突端刷新并让用户重选 | expected_version/receipt | 不静默覆盖 |
| T21 权限不足 | 用户无权读取目标来源/对象 | 采纳受限候选 | REJECTED_FORBIDDEN；Trail不变 | 仅显示合法边界说明 | auth decision与scope | 不泄露内容、不绕过权限 |
| T22 权利/证据失效 | 当前来源撤权或revision失效 | 打开证据或继续路径 | EvidenceContext STALE/INVALIDATED | 屏蔽失效材料并降级UNKNOWN | rights/source revision audit | 旧缓存不可继续使用 |
| T23 网络/服务异常 | 模拟请求超时/提交部分失败 | 转向、刷新、重试 | 无receipt不视为成功；同键重试可恢复 | 保持旧舞台或显示明确恢复态 | event receipt、日志、版本 | 不重复写入、不丢失已提交状态 |

### 10.1 测试执行策略

- 单元：候选规则、硬门、评分、去重、状态转换、幂等和版本并发。
- 集成：Session API、证据/权利域、Transition提交、checkpoint恢复。
- E2E：同一元素不同意图、不同元素同任务、拒绝/采纳/分支/回退、刷新、响应式与键盘操作。
- 负向：越权、撤权、来源过期、冲突、UNKNOWN、无候选、重复事件、网络异常。
- 夹具：至少包含人物、地点、遗址、器物、事件、点/线/面、时间节点、原件局部、关系线索、跨地域/同时代比较对象和当代生活问题；不得只用金泽单一主题覆盖全部规则。
- 本轮未运行以上新矩阵，也未运行现有Vitest/Playwright测试。既有测试文件存在不等于本轮通过。

## 11. R6-10｜R6交付自检

| 交付项 | 本报告位置 | 状态 |
|---|---|---|
| 探索情境输入合同 | §2 | PASS |
| 元素与意图规则矩阵 | §3 | PASS |
| 候选生成、硬门、排序、去重、冲突与失效 | §4 | PASS |
| 八类对象、状态模型与持久化边界 | §5 | PASS_WITH_LIMITATIONS（逻辑合同完成；Schema未实施） |
| 舞台响应与证据同步合同 | §6 | PASS |
| 用户事件、幂等与恢复规则 | §7 | PASS |
| 双组件及系统职责图 | §8 | PASS |
| 设计—工程映射矩阵 | §9 | PASS_WITH_LIMITATIONS（现有实现缺口如实登记） |
| 23项跨元素/跨意图测试矩阵 | §10 | PASS（规格完成；执行NOT_RUN） |
| 未决问题与依赖 | §14 | PASS |

R6准出：设计合同已足以进入R7五层一致性自检；不代表生产工程准出。

## 12. R7-01—05｜五层交付自检

### 第一层｜设计规范层

检查范围：产品目标、探索导演定位、用户旅程、探索情境、元素与意图、候选方向、动态路径、舞台、全局壳、全局墨痕、双组件、视觉响应式、证据来源、UNKNOWN、用户自主权及R0—R6裁决一致性。

结论：**PASS。**
- EXP围绕兴趣、观察和问题，不设固定探索阶段。
- 元素/意图矩阵与候选规则允许多方向，不将元素绑定唯一后继。
- 舞台表达由认识任务和证据资格决定，不以固定Tab/固定图谱作为探索导演。
- Studio五阶段只在Studio范围有效；EXP不复制生产流程。
- 双组件保留“EXP舞台 + PDW-00全局墨痕”；证据域是按需辅助域，不是第三Agent。
- UNKNOWN、冲突、无候选停留和用户拒绝均有明确规则。
- 全局壳与墨痕分别核验；不重写PDW-00/01/02已签收标准。

限制：真实用户访谈、遥测和市场验证未做；不把启发式设计研究称为实证研究。

### 第二层｜组件与行为契约层

结论：**PASS。**
- 已定义组件/模块职责、输入输出、状态转换、事件、权限/权利、异常、幂等、恢复和跨组件边界。
- Candidate、Transition、Trail/Branch、ObservationState分离。
- Focus变化与Claim/Source revision/Evidence/Rights同步。
- 面板/布局/局部观察不改变路径。
- 墨痕建议不自动推进舞台，用户确认是Transition前提。

限制：上述为设计行为合同；当前生产API、数据库、Agent Runtime尚未按该合同实现或验证。

### 第三层｜设计—工程映射层

结论：**PASS_WITH_LIMITATIONS。**
- 15项Requirement均有唯一ID、旅程、方法论、行为契约、验收表现、组件、代码路径/目标落点、处理裁决、依赖、验证及状态。
- 实际代码路径只在读取到源码时列为现有证据；目标模块明确标TARGET/ADD，不伪造文件路径。
- KEEP/ADAPT/REPLACE/ADD/DEFER均按真实差异裁决；本轮无批准REPLACE既有专业合同。
- HOLD/DEFER关闭责任指向阶段B/C、M5权利/资格合同或Owner裁决。

限制：生产级ContextEnvelope、MohenHost、候选服务、路径持久化、receipt与恢复均未实现或未验证；这些是明确实施缺口，不是映射缺失。

### 第四层｜唯一HTML原型层

结论：**PASS（Owner已签收的原型基线保持）；本轮原型未修改。**
- 唯一文件仍为`tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-03_EXP_V0.1.html`，Blob SHA `011c60885544429c822c7e52d212a1feeb2087f9`。
- §17.19记录Owner已认可R5效果，执行方静态自检PASS；HOME srcdoc、Studio工作面、顶部/底部全局壳、移动导航、安全区和全局墨痕唯一宿主均有源码继承证据。
- 本轮重新读取唯一HTML，确认agentAnchor/agentPanel各1个，HOME iframe 1个；EXP仍在统一父壳内部，未创建第二原型。
- EXP原型保留舞台焦点、证据抽屉、探索路径/分支、墨痕建议确认/拒绝的体验表达；不改已签收视觉方向。

限制：
- 原型中的`expSession`、候选和分支为内存模拟；刷新会重新初始化；关键词规则不是真实Agent推理；不具备服务端事件receipt、持久化和权利实时复核。
- 本轮未重新运行浏览器或多视口。R5 Owner效果验收仍有效，但自动化浏览器/真实生产运行保持NOT_RUN。
- 原型有的模拟功能不得在工程映射中标记为生产实现。

### 第五层｜工程实施与验收层

结论：**PASS_WITH_LIMITATIONS（交接规格完成，实施未开始）。**

实施范围（未来须经阶段B/C授权）：
1. 全局ContextEnvelope适配器：复用PDW-00协议，目标端重新验权。
2. EXP ExplorationContext/Session领域服务：将全局上下文投影为EXP领域对象。
3. Opportunity Discovery/Candidate服务：复用已有research、read-model、evidence-aware replan和Surface Eligibility能力，扩展为元素×意图候选，不新建Agent。
4. Transition/Trail/Branch命令服务：服务端幂等、版本并发控制、审计receipt。
5. EvidenceContext适配器：绑定claim/source revision/rights/qualification；失效时降级。
6. Stage projector与EXP舞台组件：按EvidenceContext决定Surface/Composition，呈现当前焦点和证据。
7. Recovery/checkpoint：刷新、暂停、恢复和HOME返回锚点。
8. 全局MohenHost接入：沿PDW-00唯一宿主，不由EXP页面创建第二个墨痕。

不实施范围：
- 不新增EXP专属Agent/第二Runner/Registry；
- 不复制Studio五阶段；
- 不改PDW-00/01/02签收成果；
- 不重做R5唯一HTML原型；
- 不修改M5 D/L/G、G5、作品发布、WATCH、媒资权利合同；
- 不在本轮修改业务API、数据库Schema、RLS、权限、Agent Runtime或生产代码；
- 不启动PDW-04/05、阶段B/C或生产发布。

建议实施顺序（仅为后续授权后的准备，不构成施工指令）：
- B阶段：全工作面五层材料齐备后，统一审查全局Host、ContextEnvelope、EXP状态模型、M5权利/资格边界、数据权威和依赖；冻结唯一工程基线。
- C阶段第1批：先落实身份/ContextEnvelope/Session与权限校验合同。
- 第2批：实现Candidate/Opportunity与EvidenceContext读取、硬门、冲突/UNKNOWN处理。
- 第3批：实现Transition/Trail/Branch、幂等receipt和持久化。
- 第4批：舞台响应、证据同步、全局墨痕建议确认、回退和分支切换。
- 第5批：暂停/刷新/恢复/HOME return anchor与异常降级。
- 第6批：跨元素/跨意图单元、集成、E2E、无障碍、多视口和反向验收。

实施验收至少覆盖：
- 正向：不同元素/意图候选差异、共同认识任务、用户采纳、主动转向、分支、回退、证据同步、恢复。
- 反向：拒绝不改变舞台、观察不增路径、UNKNOWN不补造、冲突不被隐藏、无候选不凑数、重复事件不重复写入、越权/撤权不展示旧材料。
- 技术：服务端权限、source revision、幂等、并发版本、receipt、日志、恢复、键盘/读屏、320/390/平板/桌面视口。
- 证据：commit SHA、测试报告、receipt样本、状态快照、来源版本/权利核验、浏览器录像/截图及缺陷关闭记录。

### 12.1 五层总表

| PLAN层级 | 交付内容 | 自检结果 | 运行/实现边界 |
|---|---|---|---|
| 1 设计规范层 | R0—R6规范与方法论一致性 | PASS | 不等于用户实证研究 |
| 2 组件与行为契约层 | 输入/输出/状态/事件/异常/权限 | PASS | 生产实现尚未接入 |
| 3 设计—工程映射层 | 15项Requirement逐条映射 | PASS_WITH_LIMITATIONS | 未实现/未验证均已标明 |
| 4 唯一HTML原型层 | R5已签收唯一整合HTML | PASS | 本轮未重做；浏览器自动化NOT_RUN |
| 5 工程实施与验收层 | 实施边界/顺序/依赖/正反向测试 | PASS_WITH_LIMITATIONS | 本轮IMPLEMENTATION_NOT_STARTED |

## 13. 探索导演方法论一致性专项审查

每项均追踪到设计ID、行为契约、工程映射、测试和证据。

| # | 方法论审查问题 | 设计要求 | 行为契约 | 工程映射 | 测试 | 当前状态/证据 |
|---:|---|---|---|---|---|---|
| 1 | 是否围绕兴趣、观察、问题组织？ | CTX-01/INT-02 | §2/§3允许无问题先观察 | CTX-01/INT-02 | T01/T03 | PASS（设计）；NOT_IMPLEMENTED（生产上下文） |
| 2 | 是否动态、可分叉、回退、暂停？ | STATE-05/PERSIST-06 | §5/§7 | STATE-05/PERSIST-06 | T11/T12/T16/T17 | PASS（合同）；NOT_IMPLEMENTED（持久化） |
| 3 | 是否避免固定步骤/预设故事？ | INT-02/OPP-03 | §3/§4候选由意图与证据决定 | INT-02/OPP-03 | T01—T05 | PASS（设计）；生产能力NOT_VERIFIED |
| 4 | 元素决定入口而非唯一路径？ | INT-02 | §3矩阵 | INT-02 | T01/T02/T03 | PASS（规则）；实现NOT_IMPLEMENTED |
| 5 | 同元素不同意图产生不同方向？ | INT-02/RANK-04 | §3.2/§4 | INT-02/RANK-04 | T01/T02 | PASS（规则）；未运行 |
| 6 | 不同元素进入相同认识任务？ | INT-02 | §3.1 | INT-02 | T04 | PASS（规则）；未运行 |
| 7 | Candidate/Trail/Observation分离？ | STATE-05/EVENT-09 | §5/§7 | STATE-05/EVENT-09 | T06/T07/T19 | PASS（合同）；生产模型PARTIAL |
| 8 | 焦点、主张、来源版本、证据、边界同步？ | EVID-07/SURF-08 | §6 | EVID-07/SURF-08 | T08/T12/T22 | PASS（合同）；生产闭环NOT_VERIFIED |
| 9 | UNKNOWN/冲突/无候选停留合法？ | OPP-03/EVID-07 | §4/§6 | OPP-03/EVID-07 | T13/T14/T15 | PASS（合同）；部分Surface能力存在 |
| 10 | 用户决定权是否完整？ | RANK-04/EVENT-09 | §7 | RANK-04/EVENT-09 | T06/T09/T10 | PASS（合同）；真实Agent交互NOT_RUN |
| 11 | 全局墨痕与EXP舞台双组件协作？ | AGENT-11/PROT-15 | §8 | AGENT-11/PROT-15 | T09/T10/T21 | PASS（设计/原型）；生产MohenHost NOT_IMPLEMENTED |
| 12 | 是否避免EXP专属Agent/平行墨痕？ | AGENT-11 | §8.2 | AGENT-11 | T21 | PASS（架构约束）；当前全局Host缺失待阶段C |
| 13 | 是否连接历史文化与当下生活？ | INT-02/OPP-03 | §3/§4允许具体生活问题 | INT-02/OPP-03 | T01/T03/T04 | PASS（设计）；内容覆盖与运行NOT_VERIFIED |
| 14 | 是否避免以点击/路径长度/消费量衡量成功？ | STATE-05/EVENT-09 | §5.2/§7禁止观察计Trail | STATE-05/EVENT-09 | T06/T07/T19 | PASS（合同）；生产埋点/指标未验证 |

**专项结论：PASS_WITH_LIMITATIONS。** 14项均有明确设计要求、行为契约、工程映射和测试规格；生产层未实现/未运行项保留为NOT_IMPLEMENTED、NOT_VERIFIED或NOT_RUN。没有将方法论原则停留在口号层，也没有把设计规格误写成生产能力。

## 14. 未决问题、依赖与责任

| Issue ID | 问题/依赖 | 当前状态 | 责任归属 | 关闭条件/阶段 |
|---|---|---|---|---|
| PDW03-H01 | 全局ContextEnvelope及MohenHost生产实现缺失 | NOT_IMPLEMENTED | PDW-00全局实现方 + Agent Runtime Owner | 阶段B确认唯一协议/宿主；阶段C统一接入 |
| PDW03-H02 | EXP完整Session/Focus/Trail/Branch/Transition持久化缺失 | NOT_IMPLEMENTED | EXP工程实现方 + 数据架构Owner | 阶段B审查最小数据模型；阶段C授权后实施 |
| PDW03-H03 | Candidate生成、排序、去重、失效服务缺失 | NOT_IMPLEMENTED | Agent Runtime/EXP编排实现方 | 依据本报告规则实现并通过T01—T06/T13—T15 |
| PDW03-H04 | Focus与EvidenceContext/rights/source revision原子同步未证 | NOT_VERIFIED | EXP服务端 + Evidence/rights Owner | T08/T12/T22集成验证 |
| PDW03-H05 | 幂等receipt、并发版本与恢复checkpoint缺失 | NOT_IMPLEMENTED | 服务端/持久化实现方 | T16—T20/T23通过 |
| PDW03-H06 | HOME生产return anchor恢复未证 | NOT_VERIFIED | HOME/EXP跨页实现方 | T16/T17端到端恢复并重验权 |
| PDW03-H07 | 真实Agent动态探索判断未验证 | NOT_RUN | Agent Runtime Owner | 使用真实授权数据和全局Host完成正反向测试 |
| PDW03-H08 | 云端RLS/rights/qualification实际策略未验证 | NOT_RUN | MAB权限/数据Owner | 获授权环境执行POS/NEG/AUTH验证 |
| PDW03-H09 | 23项新测试矩阵未运行 | NOT_RUN | 测试/工程实现方 | 阶段C后单元、集成、E2E逐项出证 |
| PDW03-H10 | 真实浏览器/多视口/键盘/读屏未在本轮重跑 | NOT_RUN | 工程测试/无障碍验收方 | 按阶段验收安排执行；R5签收不被重开 |
| PDW03-H11 | PDW-00全局Footer、MobilePrimaryNav、MohenHost生产接入缺失；GlobalNav顺序/HOME显示与最终规范有差异 | NOT_IMPLEMENTED / PARTIAL | PDW-00全局实现方；阶段B/C | 统一根布局装配；不由EXP另建平行组件；按PDW-00 G00—G15验收 |
| PDW03-H12 | EXP ExplorePresentation仍有局部narrative/提问面板且默认OPEN；不是全局MohenHost | PARTIAL | PDW统一前端实现方；阶段B/C | 按已签收原型适配唯一全局Host；保留舞台局部表达，不形成第二墨痕身份 |
| PDW03-H13 | insight-views关系图由LLM从材料生成，但edge.source为普通文本，未绑定稳定evidence/source ID，也未校验edge端点和出处归属 | NOT_VERIFIED | EXP/Agent Runtime实现方；阶段B/C | 关系仅作为候选/预览；正式呈现事实关系前，须校验节点、claim、evidence/source版本与rights引用，增加正反向测试 |

以上均有责任和关闭条件。它们不要求本轮修改生产实现，也不隐藏为“已完成”。H11—H13是本轮源码复核补充发现，纳入后续统一工程交接，不改变当前已签收原型。

## 15. R7最终准出与PDW-03状态建议

### 15.1 本轮实际变更范围

- 新增本R6/R7报告；
- 更新PDW-03唯一正式入口，增加R6/R7结果、报告索引和真实状态；
- 更新CURRENT.md；
- 追加tasks/implementation/MAB/progress.md执行记录；
- 未修改PLAN；
- 未修改唯一HTML原型；
- 未修改PDW-00/01/02正式成果；
- 未修改业务代码、API、数据库Schema、RLS、权限、Agent Runtime、D/L/G、Runner/Registry、CI、部署或生产资格；
- 未启动阶段B/C、PDW-04/05或生产施工。

### 15.2 自检准出

- R6：COMPLETE。
- R7：COMPLETE / PASS_WITH_LIMITATIONS。
- 五层交付：齐备且相互一致。
- 方法论一致性：14项全部落到设计、行为、映射和测试。
- 设计—工程映射：15项Requirement均有实际代码路径或明确目标落点；无虚构代码路径。
- 唯一原型：沿用R5已签收基线；未创建第二原型。
- 生产实现：NOT_IMPLEMENTED / NOT_VERIFIED / NOT_RUN按项保留。
- Owner体验验收：R5原型效果已通过；R6/R7技术交付由执行方自检，最新结论见§16。

### 15.3 最终状态

`CLOSED / R0_COMPLETE / R1_COMPLETE / R2_COMPLETE / R3_COMPLETE / R4_COMPLETE / R5_CLOSED / R6_COMPLETE / R7_COMPLETE / DESIGN_COMPLETE / HANDOFF_READY / OWNER_APPROVED / IMPLEMENTATION_NOT_STARTED`

本节记录的是初始报告形成时的待签收建议，已由§16.7最新关闭裁决取代。PDW-03现已按Owner原型效果验收及执行方技术自检职责正式关闭；PDW-04设计成为下一工作包，但尚未启动。阶段B/C仍须等待全部PDW工作包完成签收及后续授权。

---


---

## 16. 2026-11-30｜技术合同全面复核与交付职责校准（最新自检回执）

本节对§17.17方法论、PDW-00/01/02已签收合同、PLAN V1.19、唯一EXP原型、R6/R7报告及当前main源码进行交叉复核。效力高于本报告§0、§15中“OWNER_REVIEW_PENDING”的初始建议状态；此前记录保留为当时判断，不代表当前断点。

### 16.1 Owner与执行方职责正式校准

- Owner职责：只审阅可操作HTML原型的实际视觉、交互效果及产品方向；涉及产品方向变化、重大成本/投入或已签收体验需要改变时，再提交Owner决策。
- 执行方职责：技术合同、规范、代码路径、工程证据、状态模型、数据/权限边界、文档一致性、静态检查、测试真实性、版本与GitHub治理均由执行方自检。
- PDW-01入口§27.3—§27.4及PDW-02入口§31.1、§31.3—§31.7已有同一职责实践：Owner认可原型效果，执行方负责技术交付自检；本次PDW-03按同一治理口径执行。
- PDW-03 R5原型效果已于§17.19由Owner明确验收通过；R6/R7未改变原型及其体验方向，因此不再要求Owner审阅技术合同或重复验收R5。
- 本次未发现需要改变已签收EXP视觉舞台、产品方向或增加重大成本投入的事项；没有Owner产品裁决待办。

### 16.2 设计架构与前序合同继承复核

| 上位依据 | 必须继承的约束 | 复核结果 |
|---|---|---|
| PLAN V1.19 §6.1.1—§6.1.2 | 五层交付原定义、阶段A/B/C门禁、单包签收与统一施工授权 | PASS；未修改PLAN，未越过阶段A |
| PDW-00 V0.9 §10.16 | 唯一MohenHost、GlobalNav/AccountMenu/MobilePrimaryNav/GlobalFooter、ContextEnvelope、三状态轴与用户偏好 | PASS_WITH_LIMITATIONS；EXP合同继承正确，生产Host/移动导航/Footer仍未实施 |
| PDW-01 V1.5 §16.5及§27 | HOME→EXP传递精确对象/修订、主题/问题、来源/证据定位、观察焦点和HOME返回锚点；目标端重新核权 | PASS_WITH_LIMITATIONS；设计映射完整，生产HOME return anchor尚未实现 |
| PDW-02 V1.1 §24—§31 | Studio五阶段仅属Studio；双组件只共享体验组织原则，不共享业务流程；不新增Agent | PASS；EXP无Studio阶段复制 |
| PDW-03 R0—R5及§17.17—§17.19 | 单一EXP工作面、动态探索导演、四层协同、唯一全局墨痕、EXP独立舞台、Owner已签收原型 | PASS；R6/R7未改变已签收视觉基线 |

### 16.3 R6合同逐项技术纠偏与一致性补强

本轮发现并已在本报告正文修正以下纯技术合同瑕疵：

1. **ContextEnvelope字段遗漏：** 原R6字段清单仅明确purpose/scope，未把PDW-00组件合同要求的action纳入跨页封套。现已补入action，并要求目标端按purpose/scope/action重新验权。
2. **退出与结束语义混用：** 原事件表将EXIT_SESSION同时描述为返回来源和结束会话，与R2 §13.2/§13.8的“返回来源不等于结束会话”冲突。现拆为EXIT_TO_ORIGIN（离开EXP、保持可恢复/PAUSED）与END_SESSION（用户明确结束、转ENDED）。
3. **观察状态与全局呈现状态边界不够清晰：** 原ObservationState字段presentation_state可能被误读为PDW-00墨痕呈现状态轴。现改为local_stage_view_state；全局墨痕呈现/交互/任务三轴继续由PDW-00唯一管理，EXP局部观察不写入全局状态。
4. **“原子提交”表述过宽：** 原文容易被理解为EXP数据库与外部rights/source服务跨系统分布式原子事务。现明确为EXP领域内Transition/Focus/Trail/Branch/EvidenceContext引用的逻辑原子提交；外部授权核验以checked_at与authorization_check_ref形成快照，读取/恢复时重新核权，不宣称跨服务事务原子性。
5. **源码路径精确性：** §1.4现已使用main实际路径apps/web/app/explore/ExploreWorkbench.tsx、apps/web/app/explore/ExplorePresentation.tsx及apps/web/app/explore.css；补列Jinze页面局部MohenPresence.tsx，并明确其不是全局MohenHost。

以上均为技术语义和文档精度修正，不改变产品方向、原型效果或施工范围。

### 16.4 最新main源码复核与实际工程能力

本轮重新读取并核验下列关键源码（以当前main Blob为证）：

| 代码路径 | 实际职责/证据 | 自检结论 |
|---|---|---|
| apps/web/app/layout.tsx | 根布局只装配GlobalNav与children；未装配GlobalFooter、MobilePrimaryNav、MohenHost | NOT_IMPLEMENTED（全局生产接入） |
| apps/web/app/components/GlobalNav.tsx | 现有桌面导航与账户会话读取；NAV_ITEMS顺序及HOME路由显示规则仍与PDW-00最终设计映射有差异 | PARTIAL；归PDW-00阶段B/C统一处理 |
| apps/web/app/explore/ExploreWorkbench.tsx | 创建会话后调用query；本地持有sessionId、question、answer；无服务端焦点/Trail/Branch恢复 | PARTIAL |
| apps/web/app/explore/ExplorePresentation.tsx | EXP局部呈现组件；narrative默认OPEN，负责局部叙事/提问面板与布局状态，不是全局MohenHost | PARTIAL；未来须按签收原型接入全局Host，避免局部面板冒充全局墨痕 |
| apps/web/app/api/explore/sessions/route.ts及[id]/route.ts | 会话创建、读取/归档及登录/所有权控制；字段不足以恢复完整探索路径 | PARTIAL |
| apps/web/app/api/explore/sessions/[id]/query/route.ts | 单次问题调用runResearch(question)，未传递连续focus/trail/branch上下文，也未形成路径receipt | NOT_IMPLEMENTED（导演闭环） |
| apps/web/app/api/explore/sessions/[id]/insight-views/route.ts、apps/web/lib/studio-creation.ts#generateInsightView | 单次问题触发runResearch后由LLM提取节点/关系；edge.source为文本字段，未与稳定证据ID绑定，也未校验edge端点与材料归属 | PARTIAL；只能作为关系候选/预览，不能直接视为已核验历史关系 |
| apps/web/app/api/explore/sessions/[id]/return/route.ts | 仅识别origin_snapshot中的work_id并返回WATCH来源；不构成HOME卡片/轨道位置恢复 | NOT_IMPLEMENTED（HOME return anchor） |
| apps/web/lib/mohen-agent/research.ts、apps/web/app/api/mohen/ask/route.ts | 可复用研究问答/检索决策能力，不是EXP候选编排与长期探索状态服务 | KEEP/ADAPT |
| apps/web/lib/read-model-bridge.ts | 只读已发布visual_stage知识投影及其证据/时间/冲突/未决摘要 | KEEP；不能替代通用Candidate服务 |
| packages/experience-engine/src/evidence-aware-replan.ts | 四类确定性意图的局部证据感知重规划；规则与别名受当前主题切片限制 | KEEP/ADAPT；不等同开放式导演 |
| packages/experience-engine/src/experience-runtime.ts | 消费冻结ExperienceScript，维护sceneIndex/trail/patch；无EXP会话持久化 | KEEP作主题Runtime；不得作为通用EXP路径真源 |
| packages/experience-engine/src/surface-eligibility.ts、composition-recipes.ts | 证据资格硬门、UNKNOWN/冲突降级和Surface/Composition规则 | KEEP/ADAPT；需接入正式EvidenceContext |
| apps/web/app/experience/jinze-water-net/MohenPresence.tsx | Jinze主题内局部Presence/Ask UI，调用现有研究决策回调；不是根布局全局Host，也不构成第二Agent服务 | KEEP为既有主题局部体验证据；统一Host接入时适配，不复制身份 |

**PDW-00生产依赖补充：** 当前main尚无全局GlobalFooter、MobilePrimaryNav、MohenHost；GlobalNav的实际路由顺序/HOME显示行为也尚未完全符合PDW-00最终合同。以上属于PDW-00全局底座的阶段B/C依赖，不得由PDW-03自行另建同名组件或在EXP页面局部补造。EXP原型层继承通过不等于生产全局壳已完成。

### 16.5 方法论与行为合同最终一致性

复核结论：
- 四层协同是同一探索过程中的能力分工，不是四个页面/Agent/固定步骤。
- 12类元素×10类意图是候选认识任务规则，不是元素详情页模板或唯一后继映射。
- 候选、实际Transition/Trail/Branch、ObservationState严格分离。
- 用户拒绝不改Focus；面板/布局/证据开合/缩放不增加Trail。
- 焦点切换后主张、来源版本、证据、认识状态、解释边界和权利核验快照同步；失效时降级并重新核权。
- EXP的局部叙事/问答UI不得被当作全局墨痕宿主；全局墨痕三状态轴不得被EXP局部呈现状态覆盖。
- 现有insight-views图见是检索材料基础上的LLM候选关系表达，但当前仅有文本出处，不具备完整claim/evidence/source版本回链；未补齐稳定证据引用及边校验前不得把图边作为已验证历史关系。
- EXIT_TO_ORIGIN与END_SESSION分离；PAUSE/RESUME不等同停止或取消全局Agent任务。
- UNKNOWN、冲突、无候选停留、跨地域/同时代可比性及当代生活联系均有明确规则。

**方法论一致性：14项PASS_WITH_LIMITATIONS（设计合同通过；生产能力未实现/未运行）。**

### 16.6 五层交付最终技术自检

| PLAN §6.1.1层级 | 最终技术自检 | 限制 |
|---|---|---|
| 1 设计规范层 | PASS | 真实用户研究/遥测未做，不冒称实证 |
| 2 组件与行为契约层 | PASS | 合同已定义，生产服务未接入 |
| 3 设计—工程映射层 | PASS_WITH_LIMITATIONS | 全局Host/会话路径/候选服务等工程缺口已明确标出 |
| 4 可操作HTML原型层 | PASS | 唯一原型沿用R5 Owner已认可版本，本轮未修改 |
| 5 工程实施与验收层 | PASS_WITH_LIMITATIONS | 实施边界、顺序、依赖和正反向验收规格齐备；真实测试未运行 |

- R6：COMPLETE / TECHNICAL_SELF_CHECK_PASS_WITH_LIMITATIONS。
- R7：COMPLETE / FIVE_LAYER_SELF_CHECK_PASS_WITH_LIMITATIONS。
- 新增23项验收用例：规格PASS，执行NOT_RUN。
- Vitest/Playwright、真实浏览器/多视口/键盘/读屏、真实Agent/数据库/RLS/权利端到端：NOT_RUN。
- 生产Candidate服务、Focus/Transition/Trail/Branch持久化、幂等receipt/checkpoint、全局MohenHost接入：NOT_IMPLEMENTED。
- 本轮未修改PLAN、PDW-00/01/02正式成果、唯一EXP原型、业务代码/API/Schema/RLS/权限/Agent Runtime/D/L/G/Runner/Registry/CI/部署；未启动阶段B/C。

### 16.7 PDW-03关闭裁决

Owner已完成唯一需要其承担的R5交互原型效果验收；R6/R7没有改变原型效果。技术合同、规范、工程映射和交接文件已由执行方完成全面复核并自检合格，已知限制均登记且有后续关闭条件，无未登记的关键技术HOLD，也无待Owner决定的产品方向或成本事项。

因此，按PDW-01 §27及PDW-02 §31已确立的职责分工，**PDW-03正式关闭，不再要求Owner审阅技术文档或重复签收R5。**

正式状态：

CLOSED / R0_COMPLETE / R1_COMPLETE / R2_COMPLETE / R3_COMPLETE / R4_COMPLETE / R5_CLOSED / R6_COMPLETE / R7_COMPLETE / DESIGN_COMPLETE / HANDOFF_READY / OWNER_APPROVED / IMPLEMENTATION_NOT_STARTED

其中OWNER_APPROVED仅表示Owner已认可唯一EXP原型效果，执行方已完成技术交付自检；不表示生产工程实现或真实运行验收通过。

PDW-04 Admin设计成为PLAN V1.19 §6规定的下一工作包，当前尚未启动。本次不启动PDW-04，不进入阶段B/C。
