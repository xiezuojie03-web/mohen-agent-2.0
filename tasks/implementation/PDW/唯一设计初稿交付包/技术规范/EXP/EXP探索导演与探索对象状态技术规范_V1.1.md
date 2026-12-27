# EXP探索导演与探索对象状态技术规范

版本：V1.3  
文件身份：PDW-03已签收设计成果的工程继承整理件。  
适用范围：EXP探索舞台、探索导演、对象关系、路径/分支、证据同步、全局墨痕协同及跨面返回。

## 1. 产品责任与双组件

EXP是用户主导的非线性探索舞台。页面舞台负责对象观察、关系展开、焦点与路径；全局墨痕负责情境感知、探索建议和协作。两者并列协同但职责不同。墨痕建议不得自动推进舞台；用户采纳或主动转向才形成正式路径转换。EXP不得复制Studio创作流程，也不得创建EXP专属第二个全局Agent。

## 2. 核心对象模型

探索导演按四层职责协同：Context归一化、Opportunity识别、Candidate生成/去重/排序、用户决策后的Transition编排。12类元素×10类意图规则完整见本规范第9.2节；23项验收场景完整见第9.6节。PDW-03及R6/R7仅作来源追溯。


以下对象及语义来自PDW-03 R6设计映射，不等于已部署数据库Schema：

| 对象 | 职责 |
|---|---|
| ExplorationSession | 一次探索会话、入口情境、当前焦点/分支及返回锚点 |
| ExplorationFocus | 当前主动聚焦的知识对象/修订、时空范围与焦点原因 |
| ExplorationCandidate | 探索导演提出的候选目标、任务类型、理由、证据/权利引用及有效期 |
| ExplorationTransition | 用户确认后的焦点转换，关联触发事件、来源修订、幂等键 |
| ExplorationTrail | 已提交转换形成的有序探索轨迹 |
| ExplorationBranch | 用户明确分叉形成的独立探索支线 |
| ObservationState | 舞台观察/缩放/平移/局部视图状态；默认临时，不自动形成路径 |
| EvidenceContext | 当前焦点对应的主张、来源修订、证据、认识状态、冲突、权利/资格核验引用 |

Candidate、Transition、Trail/Branch、ObservationState必须分离；候选不进入已提交Trail，观察/布局变化不自动构成路径变化。

## 3. 生命周期与用户控制

- Session：NEW→ACTIVE↔PAUSED→ENDED；异常时可RECOVERY_REQUIRED。
- Focus：PROPOSED→ACTIVE→SUPERSEDED；也可INVALIDATED。
- Candidate：GENERATED→PRESENTED→ACCEPTED/REJECTED/EXPIRED/STALE。
- Transition：PROPOSED→COMMITTED；失败可REJECTED/ROLLED_BACK。
- Trail/Branch按已提交Transition维护；回退/分叉保留审计历史，不静默删除既有路径。

Candidate由导演机制提出，用户明确接受/拒绝/忽略；接受后服务端仍需核验对象版本、权限、权利、资格和预期版本。不得因分数高、提示出现或自动推荐而改变Focus。

## 4. 证据、权利与关系边界

Focus变更时，Claim/Source revision/Evidence/Rights需同步核验；来源修订变化、资格失效或权利撤回时必须使相关候选/焦点失效或进入恢复状态。知识关系网络与用户探索路径是两种不同关系，不能混用。UNKNOWN/冲突/证据不足必须保留，不得用推测补齐。

## 5. 持久化、幂等与恢复

设计要求服务端持久化Session、已提交Focus、Transition、Trail及Branch；Candidate可保存快照并具备TTL/失效机制。Transition采用expected_version和idempotency_key防止并发覆盖/重复副作用；回退和恢复保留审计。当前生产API、数据库、Agent Runtime和RLS并未因此自动实现或验证。

## 6. 跨面与全局墨痕

EXP向全局墨痕提供最小ContextEnvelope；从HOME接收主题上下文和返回锚点；向Studio/WATCH等工作面交接对象引用和任务目的，不传递越权正文或权限Token。目标端重新核验Actor、ACL、purpose/scope、rights/qualification和撤权状态。

## 7. 未实现与未验证边界

PDW-03关闭不代表EXP持久化、Candidate生成/排序、Focus与Evidence原子同步、幂等Receipt、跨面恢复、真实Agent动态判断或云端RLS已实现。PDW-03 R6/R7记录的H01—H08及测试清单仍是后续工程核验输入。

## 8. 权威来源

- PDW-03正式入口：`tasks/implementation/PDW/PDW-03_EXP完整探索体验设计与真实主题双组件验证正式入口_V0.1.md`，Blob `f8c27ff3402e8149b42f1b8e280e11e28da48eeb`，重点§13—§17.21。
- PDW-03 R6/R7交付映射与自检：`tasks/implementation/PDW/PDW-03_R6探索导演设计工程映射与R7五层交付自检报告_V0.1.md`，Blob `f0b6c6d9edaa2983e3257244eb1f897e18771b1d`，重点§5、§14—§16。
- 全局底座及ContextEnvelope：PDW-00 §10.16。

## 9. 独立工程衔接补充（V1.1）

### 9.1 探索导演四层协同

EXP采用“探索导演机制（Exploration Direction Framework）”；实现职责称“动态探索路径编排器（Exploration Orchestrator）”，不预设为独立Agent或微服务。四层是同一探索过程的能力分工，不是四个页面、四个Agent或固定步骤：
1. Exploration Context：会话、入口、意图、焦点/局部、观察状态、路径/分支、证据上下文、授权和认识状态；
2. Exploration Opportunity Discovery：识别对象/局部、时间变化、空间联系、关系、跨地域/同时代比较、原件线索、当下生活问题，以及证据缺口/冲突/未知；
3. Exploration Path Orchestration：按意图、焦点、认识增量、证据充分性、可比性、权利和用户控制筛选少量候选，说明理由与不确定性；
4. Exploration Stage Response：仅在用户主动操作或明确采纳后改变焦点/舞台，同步主张、来源、证据、边界和路径，支持回退、分支、暂停和退出。

EXP探索舞台与全局墨痕双组件协作。墨痕负责全局情境、发现建议与解释；舞台负责对象观察、视觉表达、焦点变化、路径操作和证据回查。建议不得绕过用户确认改变舞台。

### 9.2 元素类型 × 用户意图规则（12×10）

意图代码：O观察识别；Q追问解释；T时间变化；S空间关系；R关系发现；X跨地域比较；C同时代比较；E原件/证据核验；L当代生活联系；V回访/继续探索。元素决定入口，不决定唯一后继。

| 元素类型 | O | Q | T | S | R | X | C | E | L | V |
|---|---|---|---|---|---|---|---|---|---|---|
| 人物 | 身份/称谓/可见特征 | 动机与制度角色 | 生平/任职/活动变化 | 活动地与迁移范围 | 亲属/政治/文化关系 | 跨区域角色比较 | 同时代处境比较 | 传记/书信/档案 | 职业/社会角色与今天比较 | 回访经历/争议 |
| 地点 | 地名/地貌/现状 | 地名与形成原因 | 聚落/地貌/功能沿革 | 河流/道路/邻地关系 | 人物/事件/设施关系 | 同类地方跨区域比较 | 同时代城乡比较 | 地图/方志/测绘来源 | 今日街区/旅行/地方感 | 恢复地点与时间焦点 |
| 遗址 | 遗存类型/保存状态 | 功能与解释 | 建置/毁损/重建 | 历史范围与当代现场区分 | 制度/人物/环境关系 | 同类遗址跨地域比较 | 同时代遗址比较 | 发掘报告/测年/测绘 | 参观/保护/当代使用 | 回访探方/建筑/解释分支 |
| 器物 | 材质/形制/用途线索 | 制作/使用/流通解释 | 类型演变/修补/传承 | 出土地/流通路径（有据） | 制作者/使用者/制度关系 | 同类器物跨地域比较 | 同时代器物比较 | 馆藏号/图录/检测/原件 | 与今日器物/工艺/生活比较 | 回到局部/来源版本 |
| 历史事件 | 身份/时间范围 | 起因/过程/影响 | 前因后果/阶段变化 | 发生地/影响范围 | 人物/制度/物质条件 | 跨地域事件比较 | 同时代事件比较 | 史料与史学解释对照 | 事件遗产与今天 | 回访争议/因果问题 |
| 点/线/面空间元素 | 位置/形态/尺度/精度 | 空间形态成因 | 河道/道路/边界变迁 | 邻接/连通/方向/尺度 | 地点/设施/活动关系 | 区域空间形态比较 | 同时期空间结构比较 | 原图/测绘/坐标来源 | 今日步行/可达性/现场体验 | 回到空间局部/图层 |
| 时间节点 | 年代/精度/口径 | 节点重要性 | 前后事件与变化 | 同期空间状态 | 同期人物/事件/制度关联 | 跨地域时间对照 | 同时代事件对照 | 年代出处/纪年换算 | 历史时间与今日生活节律 | 回到节点/时间范围 |
| 原件文本/图像局部 | 版式/字迹/图像局部 | 文本含义/图像所示 | 版本/批次变化 | 文本所指地理线索 | 作者/收件者/对象/事件 | 跨区域文书/图像比较 | 同时代原件比较 | 版本/页码/行列/局部锚点 | 原件与今日词语/制度/生活 | 恢复页码/框选/来源版本 |
| 历史关系线索 | 谓词与证据形态 | 关系成立与边界 | 关系跨时期变化 | 空间关系历史依据 | 关系网络/替代解释 | 跨地域同类关系比较 | 同时代关系结构比较 | Claim/来源/反证 | 关系遗产与当代空间/社会 | 回访关系两端/争议证据 |
| 跨地域比较对象 | 身份/可比属性 | 可比/不可比原因 | 各自变化轨迹 | 空间尺度/范围差异 | 交流/相似/独立发展线索 | 比较维度/跨域差异 | 共同时间窗口 | 两边来源质量/版本 | 比较如何改变今日理解 | 恢复比较组/维度 |
| 同时代比较对象 | 时间窗口/对象身份 | 同时代差异解释 | 同窗口前后变化 | 同期空间条件 | 同时代制度/人物/事件联系 | 跨地域同时代对照 | 共同时间口径/不同步性 | 两边纪年/来源核验 | 同时代世界对照 | 恢复时间窗口/焦点 |
| 当代生活对象/问题 | 今日使用/体验/现状 | 今日状况成因 | 今日变化/历史延续 | 现场路线/空间可达性 | 与历史对象/制度的可证联系 | 不同地区生活方式比较 | 同时期社会生活比较 | 现代资料/历史来源/观察记录 | 旅行/饮食/出行/居住/地方感 | 恢复生活问题/连接线索 |

意图不明确时保留原始问题，不擅自改写用户意图；可继续观察、提出必要澄清或展示低承诺候选；不因没有问题而阻断自由观察。

### 9.3 候选识别、硬门与排序

候选来源可包括当前焦点的已授权关系/组成、时间投影、空间资料、原件局部、开放问题/冲突/UNKNOWN、用户明确提出的比较或当代问题、Trail未解分支及全局墨痕合法识别的机会。生成步骤：读取已验权Context与Focus → 取得claim/source/relation/time/space/media/rights引用 → 按意图矩阵生成任务 → 执行硬门 → 生成candidate及理由/证据/限制/失效条件 → 去重并保留冲突组 → 展示0—3项候选 → 等待用户操作。

硬门：越权、超purpose/scope或权利撤销则排除；来源身份/版本不可核验不得作事实候选；当代共址不得推出历史功能关系；空间精度不足降级近似/UNKNOWN；证据不足输出UNKNOWN/EvidenceGap；冲突证据并列保留；没有可靠方向返回NO_RELIABLE_CANDIDATE。权利/访问是硬门，不得被评分抵消。

合法候选评分参考：意图匹配20%、焦点相关15%、认识增量15%、证据充分15%、时空可比10%、来源可靠10%、路径新颖10%、权利/访问适配5%。来源可靠性不足时不得作事实推荐；冲突候选并列；分数不代替用户决定。

### 9.4 八类核心对象与状态

| 对象 | 最低语义/状态 | 持久化边界 |
|---|---|---|
| ExplorationSession | session_id、actor、entry context、intent、status、focus、active branch、version、return anchor；NEW→ACTIVE↔PAUSED→ENDED，异常RECOVERY_REQUIRED | 服务端唯一会话事实源 |
| ExplorationFocus | element_type、object_ref@revision、local/time/space anchor；PROPOSED→ACTIVE→SUPERSEDED/INVALIDATED | 用户点选/采纳后保存版本 |
| ExplorationCandidate | source focus/version、intent、target/task、reason、score、evidence/rights snapshot；GENERATED→PRESENTED→ACCEPTED/REJECTED/EXPIRED/STALE | 候选不进入Trail；可保存快照和审计 |
| ExplorationTransition | from/to focus、candidate、trigger event、branch、evidence refs、idempotency key；PROPOSED→COMMITTED/REJECTED/ROLLED_BACK | 追加式、expected_version和幂等 |
| ExplorationTrail | 有序Transition、head、version；ACTIVE/PAUSED/ARCHIVED | 只记录实际采纳路径 |
| ExplorationBranch | parent、fork、head、status、label；ACTIVE/PAUSED/ARCHIVED | 用户明确分叉，支线独立保存 |
| ObservationState | medium、zoom/pan、viewport、selected region、local view；EPHEMERAL/BOOKMARKED | 默认临时状态，不增加Transition |
| EvidenceContext | claim/source revision/evidence/conflict/epistemic/rights/qualification/checked_at；CURRENT→STALE/INVALIDATED/REPLACED | 保存引用/版本快照，不复制原件字节；读取时重新核权 |

候选路径、实际路径、观察历史严格分离。回退保留原始Transition审计；分支恢复对应head/focus/evidence；来源修订或权利变化后重新核验，不恢复失效材料。

### 9.5 事件与舞台同步

核心事件：ACCEPT_CANDIDATE、REJECT_CANDIDATE、CONTINUE_CURRENT、DIRECT_TURN、BACKTRACK、CREATE_BRANCH、SWITCH_BRANCH、PAUSE_SESSION、RESUME_SESSION、EXIT_TO_ORIGIN、END_SESSION、VIEW_EVIDENCE、EXPAND_LOCAL、COLLAPSE_PANEL、CHANGE_LAYOUT、ZOOM/PAN_STAGE、CHANGE_TIME_LENS、REFRESH/RECOVER。每个写操作携带event_id、session_id、actor_ref、event_type、idempotency_key、expected_session_version、payload、authorization_refs和occurred_at；无COMMITTED receipt不得视为成功，同幂等键重复请求返回原回执。

焦点转换必须同步Focus、Claim、Source revision、Evidence、epistemic/conflict、rights/qualification、舞台表达、Trail/Branch head和return anchor。任何版本不一致、来源失效、权利撤销、证据冲突被覆盖或提交未知均保持旧焦点/明确恢复态，不得先显示新焦点再沿用旧证据。

### 9.6 23项工程验收规格（全部尚未运行）

T01同地点不同意图产生不同候选；T02同遗址不同时间切换正确时间范围；T03器物转当代生活且不把解释当事实；T04不同元素可进入同一认识任务；T05不同证据/版本使候选状态更新且冲突并列；T06候选拒绝不进Trail；T07缩放/平移/局部观察不增加路径；T08焦点与证据同步；T09拒绝建议不改焦点；T10用户主动转向后才提交Transition；T11分支独立且可切换；T12回退恢复焦点/证据且保留审计；T13证据不足保留UNKNOWN；T14冲突来源并列；T15无可靠方向允许停留；T16暂停/恢复保留路径；T17刷新从服务端checkpoint恢复；T18布局/面板操作不重置路径；T19幂等重复事件不重复写；T20并发版本冲突显式处理；T21越权拒绝且不泄露；T22撤权/修订失效后屏蔽旧材料；T23网络/服务异常无回执不视为成功、同键重试可恢复。

以上23项是验收规格，不是本轮运行结果；全部保持NOT_RUN，须在获授权环境以状态快照、事件回执、来源版本、日志/截图验证。当前数据库中存在explore_sessions不等于八类对象已持久化；完整Focus/Candidate/Transition/Trail/Branch/Observation bookmark/EvidenceContext Schema未实施。本节是逻辑合同，不是DDL指令。

### 9.7 工程边界与来源追溯

本包已包含EXP探索导演方法、矩阵、对象、事件、状态、验收和跨面交接的设计要求；PDW-03正式入口及R6/R7报告只作来源追溯，不再是工程执行者理解设计的前置材料。物理Schema、API、RLS、Agent Runtime、知识/证据权利资格仍由本索引列明的专业合同及后续阶段裁决，未实施/未验证项不得标PASS。


## 9.8 历史空间资料的证据约束型呈现

本节补充SpatialSurface对历史地图、历史图幅及历史空间材料的视觉表达选择规则。它是现有Space Surface家族内部的可选呈现子型，不是新增工作面、页面、Tab、独立组件、Agent、业务对象或固定探索流程。呈现子型由可用证据与用户当前认识任务共同决定；不得仅凭视觉偏好或模型推断选择更强的空间表达。

### 9.8.1 五种可选呈现子型

| 子型 | 适用条件 | 呈现规则 | 必须披露/禁止事项 |
|---|---|---|---|
| S1 全局配准（Global Registration） | 历史图幅与现代底图之间存在足以支持全幅对应的控制点、坐标依据或可核验配准成果，且误差范围适合当前用途 | 可在明确图层关系中呈现整幅历史图与现代底图叠加；允许用户识别整体空间对应 | 必须可回查历史图来源、年代/版本、配准方法、控制点或依据、误差/精度及有效用途；不得将视觉贴合本身当作配准证据。全幅依据不成立时禁止使用S1 |
| S2 局部配准（Local Registration） | 只有局部区域具备足够可靠的对应依据，其他区域存在变形、缺失、尺度差异或无法核验 | 只在有证据的局部有效窗口内叠加；窗口边界应清楚可见，窗口外保持原图/底图各自独立 | 必须标明有效范围及其依据；不得将局部对应外推为全图对应，不得以透明度或裁切隐藏无效区域 |
| S3 锚点关联（Anchor Association） | 两份材料可以通过有来源依据的同名地点、地物、地标或其他稳定对象建立局部关联，但不足以支持几何配准 | 历史图与现代地图保持各自原始空间表达，通过编号、标记、选中态或同步定位建立锚点联动 | 每个锚点必须有来源、身份依据及必要的置信/争议说明；单个锚点失效时只移除该关联，不得拉伸、旋转或扭曲整幅历史图来制造连续对应 |
| S4 空间重建（Interpretive Spatial Reconstruction） | 有历史文献、考古、测绘或多源证据支持对历史空间形态作解释性重建，但重建仍含推断、范围不确定或多种可能 | 在现代底图或独立空间画布上呈现解释性线、面、范围或分期形态；不确定范围可用边界带/虚实差异等方式表达 | 必须持续标记“重建/解释性表达”身份，说明来源、方法、时间范围、置信与不确定边界；不得把重建结果伪装成原始测绘或精确历史边界；证据不足的部分不绘制为确定对象 |
| S5 原图叙事（Original-Map Reading） | 历史地图自身几何、投影、方向、比例或表达语法不适合可靠转换到现代底图，或研究任务本身是阅读原图内部信息 | 保留历史原图的原始方向、比例与版面关系；通过原图内热点、局部框选、图例/文字细读和来源锚点进行叙事 | 不强行套合现代底图；不得把原图内部相对位置直接解释为现代坐标或精确距离；无法比较的方向/比例/尺度须明确说明 |

### 9.8.2 选择与降级原则

1. **证据强度决定表达强度。** 全局配准要求全幅依据；局部依据只支持局部配准；可识别对象但缺乏几何依据时采用锚点关联；解释性证据支持重建时必须标注重建身份；几何不可比或原图阅读更重要时保留原图叙事。
2. **不得以更强的视觉效果替代证据。** 透明叠加、自动拉伸、旋转、形变、热区或线面绘制都不能自行构成空间对应证据。
3. **不确定性必须在视觉上可见。** 误差、有效范围、锚点争议、重建边界及UNKNOWN不得只藏在说明文字或数据元信息中；在当前视图中应有与风险相称的可见提示和来源回查入口。
4. **允许混合表达，但必须分区说明。** 同一历史图幅不同区域可分别采用局部配准、锚点关联或原图叙事；每个区域应有独立的适用范围与依据，不得将混合结果包装成全幅精确配准。
5. **失败退路必须诚实。** 配准依据不足时退回S3或S5；只有部分区域有依据时退回S2；重建证据不足时缩小重建范围或标记UNKNOWN；任何退路均不得通过视觉补齐缺失证据。
6. **呈现子型不是用户必须学习的模式选择器。** EXP可依据证据资格和当前任务选择合适表达，并向用户说明选择理由与限制；当不同表达会实质改变认识结论时，应允许用户查看原图/来源并理解差异，而不是静默切换。
7. **与既有SpatialSurface合同保持一致。** 本节不改变geometry、precision、source、rights及精确/近似/历史图/UNKNOWN等既有语义，不新增物理Schema、API、GIS配准算法或生产服务合同。真实配准数据、算法、坐标转换、误差模型和服务端权限仍由后续工程/专业合同另行裁决。

### 9.8.3 最低验收检查（设计合同）

- S1：没有可核验全幅依据时，不得输出全局叠加；有依据时来源、方法、控制点/依据和误差可回查。
- S2：局部有效窗口边界清晰，窗口外不延展为配准结果。
- S3：历史图与现代地图保持独立；锚点有依据，单锚点失效不改变整幅几何。
- S4：重建身份、方法、来源和不确定范围持续可见；无依据区域不绘制为确定对象。
- S5：原图方向/比例/版面保持；不将原图内部位置伪装为现代精确坐标。
- 混合区域：不同子型的有效范围、来源与不确定性分别可辨，不以整体视觉效果掩盖局部证据差异。
- 全部情形：证据不足时允许退回UNKNOWN/原图阅读/无可靠空间对应，不得编造控制点、锚点、精度或历史边界。

以上为产品呈现与证据边界合同，不代表本轮已运行GIS算法、完成真实历史地图配准或通过浏览器/数据服务验收。

## 10. A18具体消费边、DiscoveryRecord与图见候选（不扩大A/B/C准入）

### 10.1 逐边精确消费

原B3 §19.10定义RelationClaim源域，EXP只通过现有L5合格投影消费。统一RelationViewEdgeV1至少包含 edge_ref（真实RelationClaimRevision或明确非事实类型的原候选引用）@revision、source/target exact typed refs、原predicate及direction（无反向依据不画反向因果）、relation_kind/epistemic/conflict、historical_time/scope/precision、claim/source/evidence refs@revision与locator（公开仅许可字段）、artifact_ref@revision、qualification_ref及实际consumer/purpose/scope、rights各分面、last_checked_at。关系两端分别校验合法身份和目标精确版，二者均可见也不等边获准；同一事实与竞争主张保留不同edge revision和认识状态，不把字符串“甲—乙—丙”、标题、模型推断或裸world行当作edge。用户探索Trail与知识关系边独立；非事实比较需明确两端各自来源/共同维度/不可比，不进入EstablishedFacts关系集合。没有足够合法证据时出UNKNOWN/证据缺口或无可靠关系，不生成虚假边。

资格源沿W1实际目标consumer/purpose+scope及P08阻断，服务端读取原world claim/dependency/read_model 六类合格分面，并绑定当前Session合法Focus与请求范围；每次读取、接受候选、恢复、进入证据或跨面时重核。候选与真实事实分别投影；已合法公共视觉关系不自动授予Agent、公开导出、quote或原图展示。当前read-model-bridge的relations及entities仍字符串摘要；API014 当前423 qualified_projection_required正确保留拒绝，在真正逐边投影/API/实际身份验证后最小接通，不裸读world原表。API018已有空间证据窄链保护，用户明确topic/对象/边界作为查询范围；不以NULL/global latest代精确上下文，现有S1—S5约束保持，文字不转几何。

### 10.2 DiscoveryRecord A线持久化目标（EXP-023）

保持B3 §11.4.6七条与Personal W4b数据权利；本节只定义A线可施工物理逻辑，并不授予B线API/DB施工。明确用户SAVE_INSIGHT输入{session_ref/focus_version?、subject_refs@rev、record_type、用户确认text/认识类别、source/claim/evidence refs及locator适用权限、known conflict/questions、rights/qualification snapshots、expected_session_version、request_digest、idempotency key}；纯临时Draft无Record和成功回执。服务端有权本人/精确上下文复验→原领域持久事务创建稳定record_id、revision_id、supersedes、owner_principal、actual actor、created_at、state=PRIVATE_SAVED、source provenance（可区分USER/AGENT及用户确认）和有效性标记，并同操作记录L6 SAVE_INSIGHT事件与唯一Receipt；同Key同摘要查原结果，异摘要冲突，失败/未知不得用前端保存状态。更新/撤回由expected current revision CAS，不修改旧正文，终止修订保留最小引用/撤回原因不复制正文，旧版本消费阻断；合法审计与真实删除范围按W4b、受权私有readback不等永久恢复旧权限。参考原public.explore_sessions/领域事件与个人记录Owner权限，只有实际原聚合无法承载不可变L7独立内容/归属时最小独立同域聚合，不能用PersonalSave/Studio humanistic_insight/八类EXP对象代存，更不能写正式Claim/Finding。

私人读取按Principal、精确Record版本及源权益逐次检查；来源STALE/INVALIDATED/UNKNOWN不阻断本人合法自述的私有可读性（源正文不可读），阻止引用素材/跨域D04请求。显式请求D04需真实合法的Project/Root/任务、适用权利/Consent或Grant和当前source/evidence链；HANDOFF_REQUESTED与实际HANDED_OFF分开（精确原Task/Execution receipt），不自动创建D04成品、G4或新授权。当前未开放真实接口，NOT_SUPPORTED/HOLD而非完成；任何未来实施按明确准入。

### 10.3 API-X02 图见候选与持久合法执行前置（H13仍HOLD）

图见是对用户当前Focus的“候选解释表达”，不是正式关系图或本地自由生成图片。受控输入：trusted actor/session、exact Focus/version/selected refs及用户question、真实Project/Root或原已授权执行scope、purpose/consumer、授权与provider policy ref、request digest/idem key，全部合法才能调用。图候选GraphCandidateV1={candidate_ref@rev, session/focus ref/version, actual ExecutionReceiptRef, input_claim/source/evidence refs@rev, nodes[{object_ref@rev,label,source/evidence refs}], edges[RelationViewEdgeV1, verification status, uncertainty/limitations], presentation kind, provider/method version, generated_at, state CANDIDATE/UNVERIFIED/HOLD/INVALIDATED, missing/rejected edges}。图节点不是模型自造ID的事实；未绑定端点/证据的结果可作为私有待核文本候选但不得画成可信历史边；材料不存在或权利缺时不外发、不给新效果。

执行前必须同时具备：①真实授权、目的/范围以及实际Provider/来源许可；②可持久化的既有任务/执行账本和实际操作键、费用/预算/计费及ExecutionReceipt绑定（写前核可用，未登记不调用）。任一缺失都失败关闭；不能只由Owner session guard触发generateInsightView(question)。调用后实际结果以账本状态接收，旧同Key核对账本而不复发，未知停；按逐边规则校验合法节点/边，与Focus快照不一致不替换舞台。用户明确接受一个已资格候选时才由原Transition/CAS同时提交Focus、EvidenceContext、Trail/Branch及Receipt。GRAPH只保合法原候选结果，不签新Gate；H13、Provider未获准、私有未证数据禁止运行。API-X02当前只guard+question，缺上述两个前置及证据关联，本批不开放。

验收：真实两个端点+方向+证据精确及冲突分支、错/失效Revision、缺资格/撤权/跨Principal/跨会话、L6路径不混关系；DiscoveryRecord保存/修改/撤回/断源、真实CAS/重复/未知，正式D04另门；API-X02两前置交叉反例（任一不满足零副作用）、节点端点/逐边合法及用户拒绝不进Trail。原23种T场景和空间S1—S5继续适用；设计而非实际PASS。
