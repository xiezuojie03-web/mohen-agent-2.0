# EXP探索导演与探索对象状态技术规范

版本：V1.1  
文件身份：PDW-03已签收设计成果的工程继承整理件。  
适用范围：EXP探索舞台、探索导演、对象关系、路径/分支、证据同步、全局墨痕协同及跨面返回。

## 1. 产品责任与双组件

EXP是用户主导的非线性探索舞台。页面舞台负责对象观察、关系展开、焦点与路径；全局墨痕负责情境感知、探索建议和协作。两者并列协同但职责不同。墨痕建议不得自动推进舞台；用户采纳或主动转向才形成正式路径转换。EXP不得复制Studio创作流程，也不得创建EXP专属第二个全局Agent。

## 2. 核心对象模型

探索导演按四层职责协同：Context归一化、Opportunity识别、Candidate生成/去重/排序、用户决策后的Transition编排。机会识别遵循PDW-03签收的12类元素×10类意图规则矩阵；验收沿用R6/R7定义的23项验收规格，不在本整理件重建规则或测试用例。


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
