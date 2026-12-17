# 墨痕 PDW-06｜R3 跨工作面关系、数据边界与设计—工程映射报告

版本：V0.1  
日期：2026-12-01  
状态：R3_COMPLETE / DESIGN_SELF_CHECK_PASS / R4_READY_TO_START_WITH_INHERITED_HOLDS  
工作包：PDW-06｜WATCH浏览与内容消费工作面完整继承设计  
仓库：xiezuojie03-web/mohen-agent-2.0  
分支：main  
唯一施工权威：tasks/implementation/MAB/PLAN.md V1.25（本报告完成后仅同步阶段状态，不改变既有R3/R4准入准出标准）  
执行基线HEAD：d066731c9e8596d54eb004ea0478bf38d229b530  
唯一父原型：tasks/implementation/PDW/prototypes/墨痕_PDW-05_全平台整合原型_V1.1.html  
父原型Blob SHA：da0fe228dea58b0cd1b6a89664491666a08e49c5

执行边界：本报告完成R3-A至R3-E设计、关系与数据边界定义、当前main定向工程映射和自检。未制作或修改HTML原型；未修改生产代码、API、数据库、Schema、迁移、RLS、权限、Agent Runtime、CI、部署或M5业务合同；未执行生产浏览器、数据库/RLS、Agent Runtime或端到端运行验收。本文中ADD表示后续统一工程实施的设计落点，不授权本轮实施。

---

## 0. 执行结论

R3在R1已签收的“有编辑立场、有作品关系、有个人记忆的历史人文作品世界”与R2已完成的“作品世界/浏览—作品体验/沉浸”连续体验基础上，完成跨工作面关系、对象职责、个人数据边界、全局ContextEnvelope应用和当前main工程映射。

**R3核心裁决：**

1. 四组旅程按六条连接边组织：HOME→WATCH、EXP→WATCH、WATCH→EXP、Studio→Admin、Admin→WATCH、WATCH→个人空间。个人空间→WATCH的继续体验路径继承R2/PDW-05既有定义，作为第六条边的反向恢复入口，不新增独立个人空间业务合同。
2. 跨面交接必须区分页面导航、对象引用、业务交接、Agent情境传递和用户主动行为。URL、返回锚点、ContextEnvelope均不是业务授权凭证。
3. Work、精确WorkRevision、published pointer、WATCH资格/权利及Watch Session/Progress继续由M5现有业务真源负责；个人空间只保存源对象引用、个人主动关系和个人记录，不复制正文、发布指针或WATCH进度真源。
4. 真实观看事件、自动进度、用户主动收藏/稍后继续/笔记、兴趣候选和用户确认兴趣是不同语义。打开、停留、进度、完成本身均不得直接升级为喜欢、理解、认可或稳定兴趣。
5. WATCH只向PDW-00全局墨痕提供最小、可追溯、经授权的情境输入；不创建WATCH Agent、独立记忆或WATCH授权通道。目标端每次读取仍须重新鉴权。
6. 当前main已有作品目录、精确修订/资格校验、文本章节、图片原件代理、逐请求媒资权利核验和撤权失效清除基础；但WatchGallery未接API-081、收藏/稍后继续/笔记无完整接线、HOME/EXP对象交接锚点不完整、WATCH生产全局墨痕未接入。
7. API-081当前资格复核、watch_sessions迁移应用状态、进度单位/章节映射、生产浏览器/DB/RLS/Agent/E2E仍为既有M5 HOLD；视频、音频、地图/时间线复杂交互继续DEFER。本轮不解除任何HOLD。

**R3准出裁决：** 跨工作面六条连接、对象/权限边界、ContextEnvelope最小输入、M5合同一致性、R2重要要求的代码/测试映射和R4原型边界均已形成可追溯设计。未关闭事项均为已有工程HOLD、明确DEFER或后续统一实施依赖，没有未登记且需要Owner在R3重新决定的关键产品冲突。结论：**R3_COMPLETE / DESIGN_SELF_CHECK_PASS / R4_READY_TO_START_WITH_INHERITED_HOLDS**。R4可按PLAN启动；这不表示M5 HOLD解除，也不表示生产能力已PASS。

## 1. 基线继承、必要读取与证据等级

### 1.1 当前main与文档基线

| 资料 | 当前版本/Blob SHA | 本轮用途与结论 |
|---|---|---|
| PLAN | V1.25 / 71d5c4135ef40c38fdd3a8e8629bdf61fe287930 | 已核§0、§6、§6.1.1、§6.1.2及PDW-06 R1—R5、R3→R4准入；唯一施工权威 |
| PDW-06正式入口 | V0.3 / a347d6107033a569c686d683517a188ab4128b76 | 核对当前状态、R0—R5路径、职责和父原型 |
| R2报告 | V0.1 / 6ea916e2f2d5cc4aa51fe0621c71196c14ce61a0 | 完整读取；作为体验结构、组件、行为、异常、返回及个人空间交接的直接输入 |
| R1报告 | V0.2 / 7ee34e86130eb23bad65e23e0e0ce1a89597c0e4 | 继承作品世界、编辑策展、个人记忆、沉浸消费和工作面职责 |
| R0报告 | V0.1 / 2774fc1299f6300f852b8e9f402aaf3ef578712d | 继承源码/测试盘查、代码路径、HOLD和证据等级；不重做基线审计 |
| PDW-00正式入口 | V0.9；本轮按R2 §1.1引用继承 | 全局唯一墨痕、ContextEnvelope、用户控制、隐私和授权边界 |
| PDW-03正式成果 | 按R2 §1.1引用的EXP正式入口及R6/R7设计映射 | 继承Focus/Trail/Branch、探索情境和目标端重新鉴权原则 |
| PDW-05 R4/R5成果 | R4 Blob SHA 36d1033301d1de9065ce14311571bb91eeb8682d；R5 Blob SHA fa5b290986f3a1bc335be2781600fbe2482ebe5b | 继承个人数据私有、源对象引用、兴趣确认、Resume/Checkpoint和Grant原则 |
| PDW-05唯一父原型 | V1.1 / da0fe228dea58b0cd1b6a89664491666a08e49c5 | 只确认WATCH交接位置和全局宿主继承；不重做原型视觉审查 |
| CURRENT | Blob SHA 624b8d3a68a1bb686ce5ea6e281b7ac85ba40fa3 | 核对R1签收、R2完成、R3待启动和M5既有HOLD |
| progress | Blob SHA 7228d053d26a2727597d239a91e7b107116445f8 | 核对R2完整性、接续及状态同步记录 |

R1 V0.2报告页首仍留有历史状态文字“OWNER_REVIEW_REQUIRED”；较新的PLAN V1.25、PDW-06正式入口和CURRENT明确记录R1 V0.2已由Owner正式签收，R2启动/准入也已依此执行。本报告按较新的权威状态继承R1签收，不以旧报告页首状态覆盖后续正式状态；R1原报告不在本轮改写。

### 1.2 工程证据的当前有效性核验

R0源码盘查基线为commit `6a9f2507a09415c59ff5ac2303cb0493cb53363e`。本轮通过GitHub compare核对该基线至当前main HEAD `d066731c9e8596d54eb004ea0478bf38d229b530`：共14个提交，改动文件仅为CURRENT、PLAN、progress及PDW-06 R0/R1/R2/正式入口等文档；**没有生产源码、API、迁移或测试文件变化**。因此R0的代码/测试结论仍适用于当前main；本轮再对WATCH目录、进度API、媒资代理、发布资格、全局布局及关键测试作定向源码回读。

本轮实际定向回读的当前main文件及Blob SHA：

| 文件 | Blob SHA | 核验内容 |
|---|---|---|
| apps/web/app/watch/page.tsx | 567324db0a8d5527bfc47791b307b5d00bf198af | /watch实际入口，渲染WatchGallery |
| apps/web/app/watch/WatchGallery.tsx | a5853538b903944f3eb6a584936cf5b08b857c60 | 作品目录读取、选中修订、章节舞台、出处/媒资、交互和缺失接线 |
| apps/web/app/watch.css | 08ebf7c9ab88a9ecba948c2f211d91bd2b5a153f | 当前布局与900px响应式规则；不据此宣称真实多视口通过 |
| apps/web/app/layout.tsx | 837c8451e905cdc110343a2fdfe2902e0dec3d5d | 根布局实际只挂载GlobalNav与children |
| apps/web/app/components/GlobalNav.tsx | 758c0fb9f25c8f2807a1ff26290095f2aa64d6a5 | 全局导航、搜索和会话入口；搜索结果未形成指定作品上下文交接 |
| apps/web/app/api/works/published/route.ts | 4c5414668941eb72b46f055442211ff4c46e1908 | WATCH目录调用listWatchEligible，no-store |
| apps/web/app/api/watch/sessions/route.ts | bacbfd73ff4af3a0118d7ab9e1aca0a85075d8f7 | API-081登录、work/revision/playhead读写及当前发布指针核验 |
| apps/web/app/api/works/media/[assetId]/route.ts | 1f54c0611d0b27839d4a1dd4719919f112bcf53f | 媒资逐请求资格、引用、display权利、原件状态、SHA和MIME核验 |
| apps/web/lib/publication-watch-sql.mjs | 3188dc18488b0b15968f32c23e36f9e1ffd63d24 | 唯一发布指针读取、Studio精确修订/G5/撤回/指纹检查SQL |
| apps/web/lib/publication.ts | 08e0085fdc72b1ba24cef38426ccf9e6e5210666 | listWatchEligible、消费资格、正式投稿/发布/撤回调用 |
| apps/web/lib/work-publish-qualification.ts | 144fd429667c0b5a119623386b531054d8ba5ea8 | consumer上下文和当前资格核验 |
| apps/web/lib/formal-publication-chain.ts | 4962b42216ca79705d8a575953745875937ab527 | 正式投稿快照、独立审核、精确发布、撤回与单正文真源边界 |
| apps/web/app/api/public/works/[id]/related/route.ts | b5c875e4abc4065c0e6f5f31b7e58d6bcaf64458 | related仅返回其他合格作品前六件，不构成语义关系 |
| apps/web/app/api/public/works/[id]/share/route.ts | 2cc443d6938cb126a27e144f2aceb2df6a32eb5c | 分享URL只含work_id，不携带修订或授权结论 |
| supabase/migrations/202611020900_kad1_watch_revision_isolation.sql | 0ad5228266f5226aa89341801e0cce014c15b945 | 文件头明确DESIGN TARGET, NOT APPLIED |
| tests/e2e/mab-m5-watch-revalidation.spec.ts | 9ec5bb37a34a13cd73dc54142d176348bd0e0823 | Playwright路由模拟撤权、失效清除和焦点/定时复核 |
| tests/unit/mab-m5-public-consumers.test.ts | 8f13def3534e6d87ce9631d3e99adba0568de3d0 | 公开目录/详情/节目单/分享/related的资格过滤和no-store测试 |
| tests/unit/watch-studio-content.test.ts | aa778eb4dd86bd67131a8509c09b297aa9d264d7 | Studio frames/beats映射为Watch章节及出处字段 |
| scripts/test-st09-editorial-publish-watch-isolation.mjs | 39e493375601879e76cda69dd3856e114f160cc2 | 隔离库ST-09审核→精确发布→WATCH→撤回测试脚本 |
| scripts/test-watch.mjs | 9226ecec4e33db0fdd82e391886caad09bafe85d | 旧烟测脚本仍使用不完整的进度请求形状，不作为API-081当前PASS证据 |

本轮未连接数据库或生产环境；未执行上述测试。源码存在、测试存在、迁移文件存在，不等于云端Schema已应用、测试已运行或生产运行通过。

### 1.3 R3范围继承与排除

- R0不重读；按R0报告与当前main仅文档变化的compare结果继承。
- R1只继承Owner签收的架构原则；不重新研究体验架构。
- R2完整报告作为直接设计输入；R3只细化对象、边界和工程映射。
- PDW-00/03/05只读取R2引用的必要规则与对象边界；不重做这些工作包。
- Studio/Admin仅核验与“投稿—审核—精确发布—WATCH消费”相关的M5链；不复制其工作流。
- 不进行全仓库审计，不修改任何生产实现，不执行R3以外的工作包。

## 2. 四组跨工作面旅程与六条连接边

### 2.1 旅程总览

| 旅程 | 连接边 | 用户目的 | 责任分界 |
|---|---|---|---|
| 旅程一 HOME→WATCH | ① HOME→WATCH | 从发现情境进入一件正式作品 | HOME负责发现与来源锚点；WATCH负责重新定位当前作品并消费 |
| 旅程二 EXP↔WATCH | ② EXP→WATCH；③ WATCH→EXP | 在探索与作品体验间往返 | EXP负责Focus/Trail/Branch/证据探索；WATCH负责正式作品消费 |
| 旅程三 Studio→Admin→WATCH | ④ Studio→Admin；⑤ Admin→WATCH | 创作成果经治理发布后成为可消费作品 | Studio负责创作与显式投稿；Admin/M5负责治理和发布；WATCH只消费当前合法修订 |
| 旅程四 WATCH→个人空间 | ⑥ WATCH→个人空间 | 将真实体验及用户主动关系沉淀为个人记忆 | WATCH/M5维护消费事实与进度；个人空间维护私有关系、笔记、兴趣证据和索引 |

### 2.2 六条连接边交接矩阵

| ID / 连接边 | 触发与用户意图 | 起点对象 → 目标对象 | 最小传递上下文 | 确认与目标端鉴权 | 返回锚点与状态恢复 | 失效、异常和撤权 | 当前main证据 / 状态 |
|---|---|---|---|---|---|---|---|
| E1 HOME→WATCH | 用户主动点击HOME中明确的正式作品入口，想进入作品 | HOME发现卡/专题/发现情境引用 → WATCH当前Work | work_id；来源面HOME；发现情境/卡片引用；返回视角、卡片和滚动锚点。来源端revision仅作来源快照，不作授权 | 用户点击即确认进入；WATCH按work_id重新解析当前可消费修订并重新检查资格、rights、purpose、consumer、scope、G5和撤权 | 保存HOME view/context/card/scroll anchor；返回后恢复原发现视角。锚点过期则回HOME安全入口 | work_id不存在或不再合格：不展示旧正文，显示中性不可用状态并允许回HOME；不自动跳新修订 | GlobalNav仅有工作面入口；R0确认HOME具体卡片到指定作品的上下文/锚点未形成生产闭环；ADAPT/ADD |
| E2 EXP→WATCH | 用户在EXP主动选择某个明确引用的正式作品 | EXP Focus/Trail/Branch/证据引用 → WATCH Work | work_id；可选来源revision引用；topic/focus/trail/branch refs；来源证据refs；EXP return anchor | 用户明确点击；WATCH不能信任EXP资格结论，重新解析当前revision并核验M5资格/权利 | 保存EXP focus/trail/branch、当前焦点及视图锚点；返回原EXP情境，不回EXP首页 | 作品修订变化：目标端解析当前版本并提示，不静默替换用户正在恢复的旧正文；对象或权限失效则返回EXP原锚点并说明 | R0确认EXP可识别WATCH work_id的基础返回目标；完整Focus/Trail/Branch/证据和revision锚点未证；R2/PDW-03设计明确；ADAPT/ADD |
| E3 WATCH→EXP | 用户主动选择“继续探索/对照材料”，意图超出作品阅读 | WATCH精确Work引用、章节/焦点、来源/证据 → EXP Focus/Trail/Branch入口 | work_id + 当前revision引用；chapter/focus ref；当前作品source/evidence refs；用户问题/明确意图；WATCH return anchor | 必须由用户主动发起；跨面行动前展示目标和依据；EXP目标端重新鉴权Actor、对象/来源修订、ACL、rights、purpose、scope、action和资格 | 保存WATCH work/revision/chapter/playhead（位置可靠性标记）和舞台状态；返回同一作品同一修订/章节；若失效仅恢复安全外壳 | 不存在可靠关系/来源时不显示“相关探索”；related API的同库前六件不得充当关系；目标资格拒绝则停留WATCH；修订失效不恢复旧正文 | WatchGallery相关探索按钮当前禁用；related API只筛选同库其他合格作品；EXP接收端完整字段当前未证；ADD/DEFER |
| E4 Studio→Admin | Creator完成作品修订并明确执行投稿 | Studio Project/DirectorPlan/Root与精确WorkRevision → Admin SubmissionSnapshot/Review对象 | project_id；work_id；revision_id；来源/研究快照refs；投稿动作/操作者；必要幂等键 | Creator显式提交；服务端校验Project/Owner/当前修订/资格前置；Admin审核身份独立于Creator，Operator不得代替独立Gate | 保存Studio原Project、作品修订、任务/创作阶段锚点；退回后返回原修订继续修改，原SubmissionSnapshot不可变 | 投稿对象/快照不匹配、资格或权利缺失、版本变化：拒绝或HOLD；不得自动提交、不得把Creator自审当独立审核 | formal-publication-chain.ts包含精确修订快照、独立审核、投稿/决策路径；R0/PLAN继承ST-08/09链；当前代码有基础，真实生产端到端NOT_RUN；KEEP |
| E5 Admin→WATCH | Operator完成审核并显式发布精确修订后，用户进入作品消费 | Admin审核/发布决策 + SubmissionSnapshot → M5 published pointer → WATCH WorkRevision | work_id；published publication_id；精确revision_id；公开作品字段；来源可追溯但不携带Admin私有审计信息 | 只有正式发布指针安装成功后才进入WATCH目录；WATCH每次目录/详情/媒体请求重新核验当前资格。审核通过不等于发布，发布指针不等于持续资格 | Admin返回锚点保留治理任务/修订；WATCH进入后返回来源工作面只恢复其安全位置，不传递Operator身份为观看权限 | 撤回删除/失效当前指针并保留审计；G5过期、rights/purpose/consumer/scope不匹配时拒绝；旧缓存/分享链接/历史记录不得继续展示 | publication.ts、formal-publication-chain.ts、publication-watch-sql.mjs、/api/works/published、媒体代理及ST-09隔离脚本；业务链代码存在，生产验收未执行；KEEP |
| E6 WATCH→个人空间（含既有反向恢复） | 用户主动收藏、稍后继续、写笔记或查看个人记录；或主动从个人空间选择继续体验 | WATCH真实体验/进度源引用 + 用户动作 → PersonalSave/ReadLater/PersonalNote/ResumeItem/InterestEvidenceRef；反向由ResumeItem回WATCH | work_id + revision_id；watch session/位置引用；chapter/focus及可靠性；动作类型/用户明确意图；来源/返回锚点。反向恢复由个人空间携ResumeItem引用进入WATCH | 收藏/稍后继续/笔记必须用户主动确认；WATCH进度自动保存按M5最小规则；个人空间写入检查本人身份/私有ACL；反向进入WATCH再次检查当前发布资格和修订 | WATCH→个人空间保存WATCH work/revision/chapter/playhead及舞台anchor；个人空间→WATCH恢复ResumeItem来源锚点；返回个人空间恢复原区/条目位置 | 撤回PersonalDataGrant后墨痕停止读取；删除个人关系不删作品/进度/Gate审计；源修订撤权保留必要历史索引但不可恢复正文/媒体；写入失败明确显示未保存 | API-081存在但WatchGallery未接线；R2/PDW-05定义Resume/收藏/笔记/兴趣；当前main未见完整个人API/UI/Grant接线；ADD，相关能力NOT_IMPLEMENTED/NOT_VERIFIED |

### 2.3 页面导航、对象引用、业务交接、Agent情境与用户行为的区别

| 类型 | 解决的问题 | 典型内容 | 是否授权 | 责任 |
|---|---|---|---|---|
| 页面导航 | 用户去哪个工作面/路由 | /watch、/explore、返回路径 | 否 | 全局导航/路由 |
| 对象引用 | 用户想打开哪个对象/修订/焦点 | work_id、revision_id、chapter_ref、source_ref | 否 | 源工作面提供，目标端解析 |
| 业务交接 | 是否发生正式业务动作 | Studio显式投稿、Admin发布、用户收藏/稍后继续/笔记 | 仅在对应服务端合同通过后发生 | 对应业务真源 |
| Agent情境传递 | 墨痕为何在此时理解当前情境 | ContextEnvelope中的最小引用/意图/授权状态 | 否 | PDW-00全局Host及工作面适配输入 |
| 用户主动行为 | 用户明确表达了什么意图 | 点击开始、继续探索、收藏、稍后继续、写笔记、确认兴趣 | 是用户意图，不等于业务权限 | 用户操作；服务端仍需鉴权 |

**统一原则：** 交接包只描述对象和上下文，不把来源端已显示、已登录、已发布、已授权的状态复制成目标端的授权凭证。目标端重新鉴权失败时，保留安全返回路径，不以缓存正文或本地状态兜底。

## 3. 对象引用、返回锚点与状态恢复规则

### 3.1 最小引用合同（设计语义，不是新增Schema）

| 字段语义 | 说明 | 必需性 | 失效规则 |
|---|---|---|---|
| source_surface | HOME/EXP/Studio/Admin/WATCH/个人空间 | 跨面时必需 | 只标来源，不产生权限 |
| source_object_ref | 来源卡片、Focus、Project、治理任务或个人条目 | 有具体来源对象时必需 | 源对象删除/不可访问时降级安全入口 |
| target_work_ref | work_id | WATCH指定作品进入时必需 | 目标端重新解析当前指针 |
| source_revision_ref | 来源端看到的revision_id | 有修订语义时传递；仅作为来源快照/期望恢复依据 | 不作为当前可消费修订授权 |
| current_revision_ref | WATCH本次重新解析并核验后的revision_id | 进入消费舞台后必需 | 指针变化/资格失效立即使旧Context失效 |
| focus_ref | chapter/paragraph/media/topic/focus等精确焦点 | 存在可靠结构时传递 | 映射失败则退回作品安全起点，不伪造精确位置 |
| evidence_refs | 当前作品实际引用的来源/证据对象 | 需要解释/探索时传递 | 每个目标端按对象ACL/权利重新核验 |
| user_intent | 用户明确表达的目标/问题/动作 | 用户有明确意图时传递 | 系统推断必须与用户原话分开 |
| return_anchor | source_surface + source_object_ref + focus_ref + view/scroll/branch位置 | 所有双向交接必需 | 仅恢复UI位置，不授权 |
| personal_relation_ref | 收藏/ReadLater/Note/Interest等个人对象引用 | 仅存在且授权时传递 | 需要PersonalDataGrant和本人ACL |
| auth_scope_ref | 服务端签发的授权/资格检查引用及时间 | 有当前检查回执时可传 | 过期/撤权即失效；不可由客户端自行构造 |

以上为产品/交接语义字段，不要求R3新增数据库字段、API或Schema。具体编码、签名、持久化由未来统一工程实施依据现有专业合同确定。

### 3.2 返回锚点生命周期

1. **创建：** 用户明确启动跨工作面动作时，由起点工作面记录当前逻辑位置；不在每次滚动/点击时无条件产生永久记录。
2. **传递：** 目标工作面只接收最小锚点与对象引用；不接收完整聊天记录、全部个人数据或源端凭据。
3. **恢复：** 用户主动返回时先检查锚点对应对象是否仍存在、当前用户是否有权读取；WATCH还须重新解析当前WorkRevision及资格。
4. **失效：** 源对象删除、权限撤回、修订失效、目标对象不可读、会话退出或用户切换时，旧锚点不再携带可读正文/授权。
5. **降级：** 精确焦点不可恢复时回到来源工作面安全入口；明确告知位置未能精确恢复，不伪造成功。
6. **销毁/保留：** 临时导航锚点随会话结束/过期清理；个人空间用户主动建立的ResumeItem/Bookmark按其个人数据生命周期保留，二者不可混同。

## 4. 数据对象职责、唯一真源、生命周期和权限矩阵

### 4.1 对象归属与真源矩阵

| 对象 | 语义类别 | 唯一真源/归属 | 派生/引用关系 | 生命周期与权限 |
|---|---|---|---|---|
| Work | 内容身份 | M5 Publication | HOME/EXP/个人空间只引用work_id | 由Publication创建/管理；消费端只读；私有草稿按Project ACL |
| 精确WorkRevision | 作品正文与不可变修订 | M5 Publication合同；publication.work_revisions为正式正文权威，studio.work_revisions为Studio正式修订封套/关联，不构成第二正文真源 | Watch只读work_id+revision_id；内容适配不另存正文 | 不可变；新修订产生新revision_id；旧修订不能因历史引用继续授权 |
| published pointer | 当前发布状态 | M5 Publication / publication.published_pointers | 个人历史/链接/Agent只可引用publication/revision，不复制pointer | M5发布/撤回维护；撤回失效；WATCH逐请求读取 |
| PublicationSnapshot / Withdrawal | 发布快照/撤回审计 | M5 Publication | Admin/WATCH只读取必要状态 | 快照和审计按M5保留；WATCH不写入/删除 |
| G5 / qualification_current / invalidation | 资格与失效状态 | M5 Gate/Qualification | 仅服务端消费检查使用 | 独立资格主体签发/撤权；WATCH不签发、不缓存为永久许可 |
| Rights / purpose / consumer / scope | 权利与用途授权 | M5权利/消费合同及对应授权凭证 | ContextEnvelope只引用当前检查状态 | 逐请求、逐动作、逐对象范围校验；授权变化即失效 |
| Watch Session | 用户消费会话/进度记录 | M5 WATCH / public.watch_sessions（当前应用状态HOLD） | 个人空间保存session/checkpoint引用，不复制行 | 本人、work、revision隔离；登录/会话/资格检查；按M5生命周期保留 |
| Watch Progress / playhead | 当前精确修订中的位置 | M5 WATCH Session | UI章节/时码映射为展示派生；ResumeItem只引用位置 | 真实位置更新可自动保存；单位/章节映射未确认前不作精确跨设备承诺 |
| Watch History Ref | 用户体验索引 | 个人空间的引用/聚合层；其源事件须来自WATCH真实消费 | 引用session/作品/修订/真实消费事件 | 默认私有；不能凭目录浏览/打开事件伪造已阅读经历 |
| PersonalSave / Bookmark | 用户主动收藏关系 | PDW-05个人空间 | 引用WorkRevision或Work；不复制正文 | 仅用户主动创建/取消；默认私有；本人可管理 |
| ReadLater / ResumeItem | 用户主动稍后继续意图及恢复索引 | PDW-05个人空间 | 引用WATCH progress/session及精确work/revision/focus | 只有用户主动保存才创建；恢复时WATCH重新鉴权 |
| PersonalNote / ActionNote | 用户主动笔记/线索 | PDW-05个人空间 | 引用作品/修订/章节/来源 | 用户主动写入；默认私有；删除只删除个人内容/关系，不删除源对象 |
| InterestEvidenceRef | 兴趣候选依据 | PDW-05个人空间 | 引用用户可见的主动行为/多次有意义体验，不复制完整源业务记录 | 有来源、时间、对象和证据类型；受用户授权和隐私控制 |
| InterestCandidate | 未确认兴趣假设 | PDW-05个人空间 | 由多条InterestEvidenceRef支持，可由墨痕建议 | 仅候选；必须说明依据/不确定性；用户可拒绝/隐藏/撤回 |
| InterestTopic | 用户确认的稳定兴趣 | PDW-05个人空间 | 与证据引用关联 | 需用户明确确认或按PDW-05明确治理规则建立；默认私有、可控 |
| ContextEnvelope | Agent临时情境包 | PDW-00全局上下文/Agent协作合同；WATCH只提供适配输入 | 只引用当前WorkRevision、焦点、来源、用户意图、授权引用 | 临时、最小、短生命周期；退出/切换/修订变化/撤权/Grant撤回时失效 |
| Source/Evidence Ref | 作品来源/证据引用 | 原来源/知识资产真源（D/L/G与对应资产合同） | WorkRevision/章节/claim引用 | 目标端按当前来源ACL、rights、purpose、scope重验；ref不是原件字节授权 |
| ReturnAnchor | 导航恢复位置 | 起点工作面临时导航状态；用户主动保存的Resume另属个人空间 | 引用source object/focus/scroll/branch | 仅位置，不授权；对象失效时安全降级 |
| PersonalDataGrant | 个人数据读取/使用授权 | PDW-05/统一身份授权服务端合同 | ContextEnvelope引用当前grant检查结果 | 按用户、数据类别/对象、动作、purpose和有效期；撤回立即阻止后续读取/推断 |

### 4.2 七类数据/权限边界

| 类别 | 包含对象 | 可读者 | 可写者 | 禁止事项 |
|---|---|---|---|---|
| 1 内容事实 | Work正文、WorkRevision、source/evidence refs | 当前有权的消费端/专业角色 | Studio/M5正式流程 | WATCH/个人空间复制第二正文 |
| 2 修订与发布状态 | revision、pointer、snapshot、withdrawal | M5和消费端按职责读取 | M5正式发布/撤回流程 | HOME/EXP/Agent/个人空间自行发布或缓存授权 |
| 3 真实消费行为 | WatchSession、Progress、真实观看事件 | 本人；M5服务端；经授权的全局墨痕 | WATCH/M5按实际消费写入 | 从打开/停留伪造阅读、完成或兴趣 |
| 4 用户主动关系 | 收藏、ReadLater、笔记、主动保存 | 本人；获Grant的墨痕按purpose读取 | 本人主动操作 | 自动收藏、自动笔记、默认公开 |
| 5 用户确认兴趣 | InterestCandidate、InterestTopic、InterestEvidenceRef | 本人；获Grant的墨痕按purpose读取 | 候选可由受控流程提出；稳定兴趣由用户确认/PDW-05规则管理 | Agent推断直接写成用户确认事实 |
| 6 Agent临时情境 | ContextEnvelope、提示候选、当前任务引用 | 全局墨痕按最小授权读取 | 全局Agent Runtime/工作面适配输入 | 独立WATCH Agent、长期私有记忆、把Envelope当授权 |
| 7 资格/权利/授权凭证 | G5、rights、purpose、consumer、scope、PersonalDataGrant | 对应服务端授权组件 | 独立Gate/权利主体/用户授权操作 | 客户端自述、历史缓存、分享链接、Agent上下文代替服务端判断 |

### 4.3 观看事实、主动行为与兴趣确认分层

| 行为/证据 | 可自动记录？ | 可以证明什么 | 不能推断什么 |
|---|---|---|---|
| 进入WATCH/浏览目录 | 可记录必要的匿名/运行诊断事件；不形成个人兴趣 | 用户访问过工作面 | 看过任何作品、喜欢任何主题 |
| 打开作品 | 可形成最小打开事件（如业务合同要求） | 用户选择打开该作品 | 已阅读、理解、喜欢、认可 |
| 真实章节/位置推进 | 可按API-081/M5合同保存进度 | 位置到达或消费活动发生 | 理解、同意、喜欢、完成 |
| 满足可验证完成条件 | 可记录完成事实；边界不可靠时不标完成 | 作品结构达到明确完成条件 | 用户认可、掌握、喜欢 |
| 重复主动体验 | 可作为候选证据 | 多次发生主动体验 | 稳定兴趣，无需用户确认 |
| 主动收藏/稍后继续/笔记 | 否，必须用户动作 | 用户主动建立了对应关系/记录 | 对作品全部内容赞同 |
| 用户明确表达兴趣并确认 | 必须有明确用户确认 | 用户确认某兴趣主题 | 对相邻主题的自动授权 |

**必须保持的禁止推断：** 打开≠阅读；停留≠理解；看过≠喜欢；进度≠认可；Agent推断≠用户确认；历史上下文≠当前授权。

### 4.4 私有性与撤权

- 观看历史、进度、收藏、稍后继续、笔记、兴趣候选和确认兴趣默认私有。
- 同项目成员、Operator、Reviewer不因角色名称获得他人个人观看记录读取权。
- 墨痕读取个人数据必须同时满足当前Actor/Account状态、PersonalDataGrant、源对象ACL、数据类别/对象、动作和purpose；有权读取当前作品不等于有权读取个人历史。
- 用户撤回Grant后，停止对相应数据类别/对象的后续读取、检索、推断和提示；旧ContextEnvelope、面板历史或缓存不能继续使用。
- 用户删除收藏/笔记/兴趣关系不删除Work/WorkRevision、published pointer、WATCH进度真源或治理审计。
- 作品撤权与个人数据授权撤回是两种不同事件：前者阻断作品消费，后者阻断个人数据读取/推断；两者都必须使受影响旧上下文失效。
- 源作品失效后可保留必要的个人历史索引（受用户删除权和保留规则约束），但不得保留/展示失效正文或媒体，不自动切换新修订。

## 5. 全局ContextEnvelope在WATCH中的应用边界

### 5.1 最小情境输入

WATCH向PDW-00唯一全局墨痕提供以下最小输入；不要求每次都传全量字段，按当前情境、用户意图和授权范围裁剪。

| 输入 | 最小语义 | 来源/可靠性 | 允许用途 |
|---|---|---|---|
| current_work_ref | work_id、当前已核验revision_id、公开标题/必要作品摘要 | WATCH本次服务端成功读取 | 解释当前作品、定位章节；不得代替下次请求重新核验 |
| current_focus_ref | chapter/paragraph/media focus及位置值 | WATCH舞台；位置单位/映射未确认时标记approximate/unknown | 定位讨论焦点；不得伪称精确时码 |
| source_surface | HOME/EXP/Studio/Admin/个人空间/直接进入 | 用户实际点击路径或已验证路由来源 | 解释进入情境；不推断用户长期兴趣 |
| source_object_refs | HOME卡片、EXP Focus/Trail/Branch、Studio Project/Revision、Admin任务、ResumeItem引用 | 源工作面可见对象 | 解释对象来历；目标端重查ACL |
| verified_consumption | 真实消费会话/已发生事件/当前进度状态 | WATCH/M5服务端回执 | 描述真实观看经历；区分打开、进度、完成 |
| user_intent | 用户明确问题、主动选择、已确认行动 | 用户原始输入/按钮动作 | 优先响应用户目标；系统推断单独标注 |
| user_relations | 收藏/ReadLater/笔记/确认兴趣的引用 | 个人空间服务端读取且Grant有效 | 在授权范围内延续个人体验 |
| interest_evidence | 候选证据引用、证据类别、用户是否确认 | PDW-05个人空间 | 提出可解释候选，不直接断言稳定兴趣 |
| content_evidence_refs | 当前作品/章节可见的source/evidence/claim refs | 当前精确WorkRevision内容 | 提供有依据解释和跨面探索入口 |
| relation_refs | 作品与人物/地点/事件/主题/其他作品的可信关系及来源 | 有语义关系服务/正式资产支持 | 有依据地提示，不用同库排序伪装关系 |
| auth_state_ref | 当前资格/权利/Grant检查的服务端引用、检查时间、scope | 服务端回执 | 判断当前是否可以尝试读取；每次目标动作仍重新鉴权 |
| user_controls | 静音、轻提示开关、忽略/关闭状态 | PDW-00全局用户偏好 | 决定是否主动提示；WATCH不覆盖全局偏好 |
| return_anchor | 当前工作面/对象/焦点/视图锚点 | 当前交接会话 | 供用户主动返回；仅导航用途 |

### 5.2 可读、可推断、不可推断

**可读（在当前授权范围内）：**
- 当前WATCH已成功读取且仍在有效会话中的作品公开字段、精确修订引用和当前焦点；
- 当前作品实际展示的出处/证据引用；
- 服务端返回的真实观看会话/进度状态；
- 个人空间明确授权的数据类别与本人主动建立的关系；
- 用户本轮明确提出的问题、选择和确认。

**可推断（必须标注为候选而非事实）：**
- 多次主动体验、收藏、稍后继续、笔记等行为可能提示的兴趣方向；
- 当前作品与已验证关系对象之间可能有助于理解的联系；
- 用户可能想继续比较/探索的下一步建议。

**不可推断/不可读取：**
- 仅由打开、停留、滚动、播放、进度变化推断理解、喜欢、赞同、熟练或稳定兴趣；
- 未经PersonalDataGrant读取的个人历史、笔记、兴趣或他人数据；
- 未经对象ACL/rights/purpose/scope验证的原件、来源或其他工作面私有对象；
- 用户没有表达的长期目标、身份或价值判断；
- 当前修订失效后继续读取旧正文/媒资；
- 将Agent推断或旧对话摘要转成用户确认事实。

### 5.3 提示时机与用户控制

继承PDW-00全局状态和R2行为契约，不另建WATCH状态机或提示频率系统。

| 状态/情境 | WATCH应用 | 约束 |
|---|---|---|
| S0安静在场 | 默认只提供全局墨痕入口 | 用户专注、无依据、授权不明、连续阅读时保持安静 |
| S1轻提示 | 自然章节停顿/暂停/完成后，提供一条有依据、可忽略的关联 | 必须满足对象有效、依据明确、时机自然、用户偏好允许、目标可访问、提示去重 |
| S2主动响应 | 用户主动打开墨痕或提问后围绕当前作品/焦点回答 | 用户主动优先；区分材料事实、研究解释、推断和未知 |
| S3行动提案 | 用户可选择进入EXP、查看关联作品或保存线索 | 显示目标和理由，用户确认后才执行；目标端重新鉴权 |
| SX受限 | 对象失效、Grant撤回、资格/rights拒绝或Agent服务不可用 | 停止使用旧上下文；不以旧缓存兜底 |

轻提示不在作品打开瞬间自动弹出、不遮挡正文、不在每次章节切换后重复出现；同一关联被忽略/关闭后按全局去重规则抑制。用户静音/关闭不会被解释为未来反复提示的许可。用户主动提问仍可在全局偏好允许的安全范围内得到响应；授权/失效告知不应被静音隐藏。

### 5.4 ContextEnvelope失效与重新鉴权

以下任一事件发生，相关Envelope/上下文引用即失效或需重新构建：
- work_id/revision_id变化、published pointer切换、G5失效、撤回或媒资权利变化；
- 退出、切换用户、Account状态变化、跨会话恢复；
- PersonalDataGrant撤回、源对象ACL变化、purpose/scope/action变化；
- 来源工作面对象删除/失效、返回锚点过期；
- 目标工作面切换、用户主动取消交接或Agent任务结束；
- 发现上下文中的位置/来源/关系无法验证。

**Envelope是上下文封装，不是授权令牌。** 所有内容读取、媒资访问、个人数据读取、跨工作面行动均由目标服务端按当前Actor、对象、精确修订、ACL、资格、rights、purpose、consumer、scope、action及撤权状态重新判断。历史上下文、Agent消息、缓存、分享URL、ResumeItem和客户端角色声明都不能绕过这一点。

## 6. R2要求与当前main设计—工程映射

### 6.1 映射状态定义

- **KEEP：** 当前main已有符合边界的实现/能力，保留并复用；不等于生产运行PASS。
- **ADAPT：** 有基础实现但不满足R2完整体验或跨面合同，后续定向适配。
- **REPLACE：** 现有实现的职责/结构不适合目标体验，后续在统一施工阶段替换；本轮不删除。
- **ADD：** 当前无相应能力，后续需新增明确的UI/交接/服务接线。
- **DEFER：** 有意不在当前产品/媒介范围实现，或必须等待其他合同/能力。

### 6.2 逐项映射表

| ID | 用户情境/设计要求 | 组件职责与当前main路径/证据 | 当前状态 | 裁决 | 依赖/HOLD | 验证方法与准出条件 |
|---|---|---|---|---|---|---|
| W-01 | 进入WATCH看到当前可消费作品 | WatchWorld；page.tsx→WatchGallery.tsx；/api/works/published→listWatchEligible；publication.ts | 真实目录读取/资格筛选代码存在；目前UI仍为简单列表，不是R1编辑策展世界 | ADAPT | 编辑策展数据供给与真实作品元数据；M5资格HOLD继承 | 用当前正式数据验证只显示当前合格作品；空态/失败态正确；无伪造策展关系 |
| W-02 | 选择作品并轻量理解后开始 | WatchBrowse/WatchWorkEntry；WatchGallery.tsx选中work/revision，读取published目录 | 选择基础存在；进入信息、来源锚点和指定作品URL恢复不完整 | ADAPT | E1/E2/E6对象引用与返回锚点 | 从HOME/EXP/分享指定work进入准确作品；当前修订变化时提示，不静默替换 |
| W-03 | 进入沉浸式作品舞台 | WatchExperienceStage；WatchGallery.tsx章节/旁白/视觉说明/舞台 | 文本章节舞台存在；布局为左列表/中舞台/右信息侧栏，尚非R2作品主体优先的最终组织 | ADAPT | R4视觉整合；真实浏览器验证后置 | 作品主体成为主要焦点；平台控制按需出现；空内容不合成章节 |
| W-04 | 文本章节与图文内容适配 | WatchFormatAdapter；WatchGallery.tsx parseMedia/beats；watch-studio-content.ts；tests/unit/watch-studio-content.test.ts | 文本/章节映射和图片媒体结构有代码及单测 | KEEP/ADAPT | 图片逐请求M5权利；当前支持类型限JPEG/PNG/WebP | 对真实精确修订核验章节/出处/媒资字段；媒体拒绝时不展示旧字节 |
| W-05 | 视频/音频/地图/时间线复杂交互 | WatchFormatAdapter | 当前代码只证实文本和图片扫描页；未证真实播放器/地图/时间线运行 | DEFER | 需后续M5媒资合同和真实作品结构 | 不在R4伪装可用；只有媒介合同、来源/权利和运行验收完成后再纳入 |
| W-06 | 章节/出处/依据按需展开 | WatchNavigation/WatchEvidenceDrawer；WatchGallery.tsx章节、sidePanel、provenance；mab-m5-watch-revalidation.spec.ts | 当前章节与依据侧栏代码存在；测试覆盖模拟数据的依据展开/关闭和章节切换 | KEEP/ADAPT | 真实来源对象ACL/权利；浏览器实测NOT_RUN | 只显示当前章节证据；关闭返回原焦点；无出处不编造 |
| W-07 | 每次消费/恢复按精确修订重新核验 | WatchExperienceStage + M5；/api/works/published、publication.ts、publication-watch-sql.mjs | listWatchEligible按精确修订、Studio指针、撤回、G5和artifact revision复核；WATCH周期/focus复核 | KEEP | API-081单独HOLD；M5资格与权利合同不可改写 | 正反测旧修订/新pointer/G5失效/撤回/服务失败均失败关闭；不以客户端缓存放行 |
| W-08 | 私有原件图片逐动作权利 | WatchEvidenceDrawer/Media adapter；/api/works/media/[assetId]/route.ts | 每次请求核验当前WATCH合格引用、asset verified、display allowed、STORED_VERIFIED、SHA及MIME；no-store | KEEP | 私有Storage真实环境及权利状态仍需M5运行验证 | 正常/撤权/错资产/错SHA/错MIME均按合同拒绝；不从public目录提供副本 |
| W-09 | 观看进度保存/恢复 | WatchProgressController；/api/watch/sessions/route.ts；WatchGallery.tsx | API-081登录及精确work/revision/playhead读写存在，但WatchGallery未调用 | ADD | H-M5-01资格复核；H-M5-02迁移应用状态；H-M5-03单位/章节映射 | 接线后以登录本人/他人/匿名/旧修订/撤权做正反测；仅保存真实可确认位置；失败有回执 |
| W-10 | 个人继续体验/ResumeItem | WatchPersonalActions；PDW-05 R4/R5对象语义；WatchGallery未见Resume API | 个人空间设计已定义；WATCH生产页面与个人空间未接线 | ADD | PDW-05个人数据服务、Grant/ACL、Resume Index；先满足D1/D2安全底座 | 用户主动保存后生成个人私有索引；从个人空间恢复时WATCH重查修订和资格；失效仅显示安全历史索引 |
| W-11 | 收藏、稍后继续、笔记 | WatchPersonalActions；WatchGallery.tsx未见完整收藏/笔记/ReadLater API接线 | 当前main未发现完整个人API/UI闭环 | ADD | PDW-05个人数据模型、本人ACL、Grant、写入回执 | 正反测本人/他人、撤权、取消收藏、删除笔记；不得写入Publication正文 |
| W-12 | 观看历史与兴趣证据 | Watch History/InterestEvidenceRef；PDW-05 R4/R5；WatchGallery当前无个人记录接线 | 只有设计语义；真实事件到个人空间聚合未实现 | ADD | 源体验事件可靠性；PDW-05个人数据授权 | 验证打开/进度/完成/主动行为分层；弱行为不生成稳定兴趣；用户确认后才形成InterestTopic |
| W-13 | HOME→WATCH指定作品和返回发现锚点 | WatchReturnCoordinator；GlobalNav.tsx与share route；HOME入口按R0 | share URL含work_id，但WatchGallery未读取query参数；HOME发现卡上下文未形成生产闭环 | ADD | PDW-01对象引用/返回锚点及R4父壳交互 | 指定work_id定位准确；返回HOME原视角/卡片；无效对象安全回退 |
| W-14 | EXP→WATCH/ WATCH→EXP完整双向交接 | WatchReturnCoordinator；WatchGallery相关探索按钮禁用；related route仅返回其他合格作品前六件 | 语义关系和Focus/Trail/Branch交接未实现/未证 | ADD/DEFER | PDW-03 Focus/Trail/Branch与可信关系；目标端ACL/资格 | 使用真实语义关系/证据正反测；没有关系时诚实空态；不得把related排序当语义关系 |
| W-15 | Studio→Admin显式投稿 | Studio/Admin/M5边界；formal-publication-chain.ts | 精确revision、SubmissionSnapshot、独立审核决策链有代码；由PDW-02/04/M5负责 | KEEP | M5真实环境/角色隔离/E2E仍NOT_RUN | 继承ST-08/09验收；PDW-06不重做创作或审核工作流 |
| W-16 | Admin→WATCH精确修订发布 | M5 Publication；publication.ts、formal-publication-chain.ts、publication-watch-sql.mjs、ST-09隔离脚本 | 指针、快照、独立G5、撤回和WATCH资格读取代码存在 | KEEP | 真实生产/持久隔离环境运行仍HOLD/NOT_RUN | 同一work/revision从审核到发布到WATCH；撤权后新请求拒绝；不重建M5服务 |
| W-17 | 全局墨痕读取WATCH情境 | WatchContextAdapter + PDW-00 Host；layout.tsx、GlobalNav.tsx、WatchGallery.tsx | 当前layout仅GlobalNav+children；未发现全局Agent宿主、ContextEnvelope提交或WATCH Agent API接线 | ADD | PDW-00统一宿主与真实Runtime；个人数据Grant | 全局唯一宿主接收最小Envelope；真实Agent/DB/权限验证；不得增加WATCH Agent |
| W-18 | 轻提示时机、频率和用户控制 | Global MoHen Host；PDW-00全局规则、R2 §7 | R2行为契约明确；当前生产WATCH未接入Host，不能视为已实现 | ADD | PDW-00全局状态/偏好/去重策略 | 章节停顿才可提示；静音/忽略/去重生效；用户主动提问优先 |
| W-19 | 退出/切换工作面/撤权后上下文失效 | WatchContextAdapter + M5资格服务；WatchGallery重验、layout无全局Host | 内容重新核验/清除已有代码与E2E模拟测试；跨面/Grant失效联动未实现 | ADAPT/ADD | M5资格撤权、PDW-00 Host、PDW-05 Grant | 退出/切换用户/revision变化/G5撤权/Grant撤回均清理相关Envelope与受控缓存 |
| W-20 | 异常、空态、恢复和返回 | WatchWorld/Stage/ReturnCoordinator；WatchGallery与mab-m5-watch-revalidation.spec.ts | 当前代码有作品加载失败、资格失败清除、重试及测试夹具；跨面锚点恢复未实现 | ADAPT | 浏览器实测与各目标工作面交接 | 失败关闭、不伪报保存成功；返回锚点失效时安全降级 |

### 6.3 现有代码处理总裁决

- **KEEP：** M5正式作品目录/资格服务、精确修订与发布指针、私有图片代理、文本/章节内容适配、来源依据呈现基础、撤权失败关闭机制、Studio/Admin正式投稿审核发布链。
- **ADAPT：** WatchGallery现有页面与舞台结构、作品浏览/选择/进入、章节导航/证据抽屉、异常/重验交互、GlobalNav指定作品入口与返回行为。
- **REPLACE（局部，不是全工作面推倒重做）：** R4中将WatchGallery当前“左作品列表+中舞台+右侧常驻信息”的信息组织替换为R2已定义的编辑策展作品世界与作品主体优先的连续体验；只替换WATCH局部表现，不替换M5服务端和其他工作面。
- **ADD：** 进度UI接线（待M5 HOLD关闭）、个人动作/Resume/兴趣引用、跨工作面ReturnCoordinator/对象交接、全局ContextEnvelope适配接线。
- **DEFER：** 视频/音频/地图时间线复杂交互；真实Agent提示与个人数据读取运行验收，直至全局Host/授权服务可用。

## 7. M5合同一致性核验矩阵

| M5合同项 | 不可变要求 | 当前main证据/状态 | R3裁决 |
|---|---|---|---|
| Work正文唯一真源 | Publication维护唯一正式作品正文；Studio正式修订封套不成为第二正文 | formal-publication-chain.ts明确publication.work_revisions为正文权威、studio.work_revisions为审核封套/关联；publication.ts负责正式流程 | KEEP；WATCH只读引用 |
| 精确WorkRevision | 每次投稿/审核/发布/消费必须绑定明确revision_id；不可用“最新”隐式替换已批准修订 | formal-publication-chain.ts精确revision、snapshot、decision；publication.ts精确发布；WatchGallery目录返回work_id/revision_id | KEEP |
| published pointer唯一真源 | publication.published_pointers唯一指示当前发布对象 | publication-watch-sql.mjs读取同一pointer；正式发布/撤回由M5维护 | KEEP；其他工作面不复制 |
| Studio→Admin交接 | Creator显式投稿，SubmissionSnapshot不可变，独立审核 | formal-publication-chain.ts formalSubmit/formalDecide及ST-09隔离脚本 | KEEP；生产运行NOT_RUN |
| Admin→WATCH交接 | 只有正式发布指针安装后才进入WATCH可消费目录 | publication.ts/formalPublish、published route/listWatchEligible | KEEP |
| 当前G5 | 当前独立G5 PASS、未过期、artifact revision未移动；不由Admin批准替代 | publication-watch-sql.mjs STUDIO_REVISION_WATCHABLE_SQL及work-publish-qualification.ts | KEEP；不将资格结果缓存为长期许可 |
| rights | 原件/媒资按具体动作核验；display等动作不得由通用许可推断 | media route检查display allowed、asset verified、STORED_VERIFIED、SHA/MIME；正式发布链校验媒资权利 | KEEP |
| purpose/consumer/scope | 每次请求按消费方、用途和范围逐项匹配；WATCH consumer=watch | work-publish-qualification.ts调用consumerContext并逐作品核验 | KEEP；目标端每次请求重新判断 |
| 撤权 | 撤回记录保留，当前pointer移除/失效，后续请求失败关闭 | formalWithdraw与publication-watch-sql.mjs排除withdrawal；media route每请求资格检查 | KEEP |
| 缓存/no-store | 当前目录/公开接口/私有媒体不得以缓存绕过资格；受控缓存需可失效 | published route、public consumers、media route均no-store；WatchGallery周期/焦点重新读取 | KEEP；不扩大为已验证CDN/浏览器全缓存清理 |
| 已交付字节边界 | 已交付给用户的字节不可逆收回；只能阻断后续请求和清理可控缓存 | 媒体代理逐请求核验；本轮无证据表明已交付字节可被远程收回 | 明确说明边界；不得承诺撤权抹除用户已下载副本 |
| Agent/历史/分享/Resume | ContextEnvelope、Agent消息、历史、缓存、分享链接、ResumeItem均非授权凭证 | share route只含work_id；WatchSession/历史均需重新检查；全局Host生产接线未证 | KEEP合同原则；所有目标动作重新鉴权 |
| API-081进度 | 进度GET/POST须按当前资格、本人、work/revision隔离 | sessions route仅listPublished检查精确pointer；未调用listWatchEligible/requireCurrentWorkConsumerQualification | **HOLD，不由R3改写** |
| watch_sessions迁移 | owner_user_id/revision_id/watch_session_id/复合唯一索引/RLS必须在目标环境真实应用 | KAD1迁移标注DESIGN TARGET, NOT APPLIED；实际环境Schema未核验 | **HOLD，不由R3应用或解除** |
| 进度单位/章节映射 | numeric playhead单位、章节时码和可靠性须由M5合同确认 | API只验证numeric playhead；WatchGallery用章节索引/导演时码毫秒；没有可靠单位合同 | **HOLD，不在R3猜测秒/毫秒换算** |

### 7.1 M5不变量

1. WATCH每次请求只消费当前合法发布的精确WorkRevision。
2. 作品曾经发布、用户曾经观看、曾经有资格或被Agent引用，不等于现在可消费。
3. 资格检查失败、权利不明、服务不可用、修订/指针不一致均失败关闭。
4. 媒资读取逐动作、逐对象核权；不得以作品整体发布状态推断每个媒资均可展示。
5. 撤权后阻断新请求和可控缓存；不得声称已交付字节可以逆向回收。
6. Agent、历史、Resume、分享URL和返回锚点都不是授权。
7. PDW-06只映射体验与工程依赖，不修改M5合同。

## 8. HOLD / DEFER及责任表

| ID | 事项 | 当前状态 | 责任归属 | 影响范围 | 关闭条件/后续关闭点 |
|---|---|---|---|---|---|
| H-M5-01 | API-081进度读写当前G5/consumer资格复核缺口 | HOLD | M5 WATCH服务端合同/工程责任 | 进度GET/POST；不得宣称完整进度闭环 | M5责任方核合同并实现/验证逐请求资格复核；正反测过后方可接通UI |
| H-M5-02 | watch_sessions修订隔离迁移应用状态 | NOT_VERIFIED / HOLD | M5数据库/迁移责任 | owner/revision隔离、RLS及API读写 | 在目标持久环境取得迁移账、Schema、RLS与跨用户正反测证据 |
| H-M5-03 | playhead单位与章节/时码映射 | HOLD | M5 API合同 + WATCH实施映射责任 | 续读、章节定位、跨设备恢复 | 确认单位、时码连续性、无时码回退和可靠性标记；再做UI接线 |
| H-M5-04 | 生产浏览器/DB/RLS/Agent/E2E及持久集成环境验证 | NOT_RUN / NOT_VERIFIED / HOLD | M5运行验收责任；全局Agent由PDW-00/统一实施阶段 | 不得声称生产PASS | 使用获授权持久隔离环境和真实浏览器/数据库/身份/Agent完成同一作品正反验证 |
| H-PDW05-01 | PersonalSave/ReadLater/Note/Resume/Interest服务与PersonalDataGrant | NOT_IMPLEMENTED / DEFERRED | PDW-05数据/权限设计及后续统一工程实施 | WATCH个人沉淀、兴趣脉络、个人空间恢复 | 先完成D1身份/Grant/ACL和D2源对象恢复合同，再做个人数据服务 |
| H-PDW00-01 | 全局墨痕生产Host与ContextEnvelope接入 | NOT_VERIFIED / NOT_IMPLEMENTED | PDW-00全局底座/Agent Runtime；WATCH只提供适配输入 | WATCH情境提示与主动协作 | 阶段C统一Host实施；真实Runtime、授权、失效和用户控制验收 |
| H-PDW03-01 | EXP双向Focus/Trail/Branch/证据交接 | NOT_VERIFIED / PARTIAL | PDW-03 EXP目标端 + 阶段C跨面实施 | WATCH↔EXP完整旅程 | 明确接收/返回对象引用；目标端ACL/rights/purpose/scope重新鉴权；正反恢复 |
| H-PDW01-01 | HOME指定作品入口和发现视角返回锚点 | PARTIAL / NOT_IMPLEMENTED | PDW-01设计继承 + 阶段C跨面实施 | HOME→WATCH完整入口 | 正式作品引用、来源情境和返回锚点可传递/恢复；不复制HOME发现逻辑 |
| H-TEST-01 | 旧scripts/test-watch.mjs请求缺少revision_id且不符合当前API-081合同 | STALE_TEST / NOT_VALID_EVIDENCE | M5测试维护责任 | 旧脚本不能作为进度PASS | 更新测试请求与登录/revision/资格合同后在隔离环境运行；PDW-06不改脚本 |
| D-WATCH-MEDIA-01 | 视频/音频/地图时间线复杂交互 | DEFER | M5媒资合同 + 后续作品/媒介设计 | 非当前R4实现承诺 | 有真实作品结构、合法来源/rights、播放器/地图合同和运行验收后再开启 |
| D-WATCH-REL-01 | 语义相关作品/知识关系发现 | DEFER / ADD依赖 | 关系资产真源/EXP | 不以related API同库排序冒充关联 | 存在可追溯关系和证据服务后再启用“相关探索” |
| D-WATCH-BROWSER-01 | 多视口、键盘/读屏、触屏和真实浏览器运行 | NOT_RUN | R4原型自检与后续统一工程验收 | 设计/原型与真实运行必须区分 | R4做静态/模拟自检；浏览器未执行仍标NOT_RUN，阶段C再做真实运行 |

**HOLD纪律：** 本轮未重新检查某项运行能力，不会把既有HOLD升级为PASS；本报告不解除、不转移、不代替任何M5或PDW工作包的专业责任。

## 9. R4原型准入与唯一父原型继承要求

### 9.1 R4准入判断

R3→R4准入条件逐项核验：

| PLAN准入要求 | R3结果 |
|---|---|
| 跨工作面对象/数据关系可追溯 | PASS：四组旅程、六条连接边、对象引用/锚点/状态恢复矩阵完成 |
| ContextEnvelope边界明确 | PASS：最小输入、可读/可推断/不可推断、授权和失效规则完成 |
| M5合同映射无擅改 | PASS_WITH_INHERITED_HOLDS：合同一致性矩阵完成；API-081等HOLD继续 |
| 当前main代码路径与证据已核验 | PASS_WITH_LIMITATIONS：定向源码/测试回读；生产运行未执行 |
| 工程依赖明确 | PASS：HOLD/DEFER均有责任归属和关闭条件 |
| 原型范围和交互准入清楚 | PASS：以V1.1为唯一父壳，只加入WATCH，不重做其他工作面 |
| 不存在未登记关键设计空白 | PASS：剩余事项均登记为HOLD/DEFER，未发现需Owner在R3裁决的产品冲突 |

**R4 READY**不代表所有未来功能均可真实运行。R4只表达已签收设计与明确标注模拟数据/权限/Agent的可操作体验，不得将API-081、个人空间、真实Agent、生产资格或媒介DEFER画成已经接通。

### 9.2 父原型唯一继承

R4必须直接以 `tasks/implementation/PDW/prototypes/墨痕_PDW-05_全平台整合原型_V1.1.html` 为唯一父原型（Blob SHA `da0fe228dea58b0cd1b6a89664491666a08e49c5`）。

必须保留：
- HOME已签收策展/发现体验及其内容；
- EXP已签收探索工作面及其状态/返回关系；
- Studio已签收创作工作面；
- Admin已签收治理工作面；
- 个人空间五区、兴趣脉络、继续体验及个人控制；
- PDW-00唯一全局导航、墨痕唯一宿主、全局状态与用户控制；
- 现有跨工作面消息/锚点桥接中已签收且不冲突的行为。

只在同一完整父壳中深化WATCH，不得：
- 另做独立WATCH HTML或把其他工作面删掉；
- 将V1.1父壳只当视觉参考后重新拼装；
- 将模拟夹具冒充真实API、用户身份、资格、数据库、个人数据或Agent运行；
- 在WATCH重复建立全局导航、个人中心、Agent聊天面板或EXP研究流程。

### 9.3 R4必须表达的最小完整路径

1. 进入WATCH后看到编辑策展组织的当前可消费作品世界；无个人历史时不制造个性化。
2. 选择作品，轻量理解主题/表达形态后开始或继续；不增加复杂详情中心。
3. 进入作品后作品本身成为主体；当前可证实的文本/图像能力可以模拟，视频/音频/地图复杂交互标记DEFER。
4. 作品章节/依据/个人动作按需出现；进度/收藏/稍后继续/笔记的模拟回执明确标识。
5. 全局墨痕默认安静；自然停顿出现一条有依据、可忽略提示；主动展开后说明事实/解释/推断差异。
6. 用户选择进入EXP时展示目标、理由和最小携带上下文；可返回原WATCH作品/章节锚点。
7. 用户主动收藏/稍后继续/写笔记后显示明确个人空间交接；反向从个人空间继续体验时重新核验当前作品状态（原型模拟须明确标识）。
8. 对象失效、资格拒绝、撤权、进度保存失败、返回锚点过期和Agent不可用均有可理解的失败/恢复行为。

## 10. R3独立自检、遗留问题与正式准出

### 10.1 独立自检表

| 检查项 | 结果 | 依据 |
|---|---|---|
| PLAN V1.25范围/阶段门一致 | PASS | 只完成R3；不启动R4、不修改M5 |
| R0/R1/R2继承有效 | PASS | 当前main代码相较R0基线无源码/测试变化；R1/R2正式状态按PLAN/CURRENT继承 |
| 四组旅程、六条连接边完整 | PASS | §2交接矩阵 |
| 页面导航/对象引用/业务交接/Agent情境/用户主动行为分离 | PASS | §2.3 |
| 唯一真源与对象生命周期 | PASS | §4对象矩阵 |
| 个人数据私有、兴趣确认、自动/主动行为分离 | PASS | §4.2—4.4 |
| ContextEnvelope最小化、失效与重新鉴权 | PASS | §5 |
| R2重要要求逐项工程映射 | PASS_WITH_LIMITATIONS | §6；运行/未实现能力明确标注 |
| M5合同一致性 | PASS_WITH_INHERITED_HOLDS | §7；无合同修改 |
| HOLD/DEFER责任归属 | PASS | §8 |
| R4父壳和原型准入 | PASS | §9 |
| 生产运行/浏览器/数据库/RLS/Agent验证 | NOT_RUN / NOT_VERIFIED | 本轮明确未执行，不影响设计准入但不能宣称运行PASS |

### 10.2 R3遗留问题

- API-081资格复核、watch_sessions迁移应用状态和进度单位/章节映射仍为M5 HOLD。
- WatchGallery真实进度UI接线、收藏/稍后继续/笔记、个人空间恢复与兴趣证据服务尚未实现。
- 全局墨痕生产宿主/ContextEnvelope接入尚未证实；PDW-00统一实施阶段负责全局Host，WATCH只负责输入适配设计。
- HOME/EXP双向对象/锚点交接尚未形成完整生产接线；R4只模拟可操作交接，真实服务验证留待阶段C。
- 生产浏览器、数据库/RLS、Agent Runtime、私有Storage和端到端运行均未执行。
- R1报告页首历史状态文字与后续PLAN/CURRENT签收状态不一致，已按权威状态继承并记录，不阻断R4；原报告不在本轮改写。

### 10.3 正式停止点

本报告完成后，R3状态为：

`R3_COMPLETE / DESIGN_SELF_CHECK_PASS / R4_READY_TO_START_WITH_INHERITED_HOLDS`

R4是PLAN规定的唯一下一阶段，须另行按正式授权启动。R3完成不自动开始R4，不修改V1.1父原型，不进入R5，不启动PDW阶段B/C，不解除任何M5 HOLD，不授权生产代码施工。

---

## 附录A｜关键源码与测试证据索引

| 证据ID | 路径 | 关键事实 |
|---|---|---|
| SRC-W01 | apps/web/app/watch/page.tsx | /watch入口渲染WatchGallery |
| SRC-W02 | apps/web/app/watch/WatchGallery.tsx | 当前列表、选中修订、章节/媒体/出处UI；无API-081/个人动作/ContextEnvelope完整接线 |
| SRC-W03 | apps/web/app/api/works/published/route.ts | 目录调用listWatchEligible并no-store |
| SRC-W04 | apps/web/lib/publication.ts | listWatchEligible、正式发布/撤回和资格读取 |
| SRC-W05 | apps/web/lib/publication-watch-sql.mjs | pointer、Studio修订/G5/撤回/指纹SQL |
| SRC-W06 | apps/web/lib/formal-publication-chain.ts | 正式修订封套、投稿快照、独立审核、精确发布和撤回 |
| SRC-W07 | apps/web/lib/work-publish-qualification.ts | consumer上下文与当前资格检查 |
| SRC-W08 | apps/web/app/api/watch/sessions/route.ts | API-081读写当前只核listPublished精确pointer；未复核当前G5/consumer |
| SRC-W09 | supabase/migrations/202611020900_kad1_watch_revision_isolation.sql | 迁移文件明确NOT APPLIED |
| SRC-W10 | apps/web/app/api/works/media/[assetId]/route.ts | 私有图片逐请求资格/权利/哈希/MIME核验 |
| SRC-W11 | apps/web/app/layout.tsx + components/GlobalNav.tsx | 根布局只挂GlobalNav；未见全局Agent Host |
| SRC-W12 | apps/web/app/api/public/works/[id]/related/route.ts | 同库其他合格作品前六件，不是语义关系 |
| SRC-W13 | apps/web/app/api/public/works/[id]/share/route.ts | share_url仅携work_id |
| TST-W01 | tests/e2e/mab-m5-watch-revalidation.spec.ts | 路由模拟的撤权清除/定时复核/出处面板行为 |
| TST-W02 | tests/unit/mab-m5-public-consumers.test.ts | 公开消费资格过滤、no-store和撤权重新读取 |
| TST-W03 | tests/unit/watch-studio-content.test.ts | Studio frames/beats章节适配 |
| TST-W04 | scripts/test-st09-editorial-publish-watch-isolation.mjs | 隔离库投稿审核发布WATCH撤回验证脚本；本轮未执行 |
| TST-W05 | scripts/test-watch.mjs | 旧烟测进度请求缺少revision_id，不作为当前API-081验收证据 |

## 附录B｜本轮未执行事项

- 未执行任何测试脚本或Playwright用例；
- 未连接生产/持久集成数据库；
- 未核验云端迁移应用账、RLS真实状态和跨用户隔离；
- 未运行真实浏览器/多视口/键盘/读屏/触屏；
- 未调用真实Agent Runtime或Provider；
- 未执行Studio→Admin→WATCH同一真实作品端到端；
- 未制作HTML原型；
- 未修改生产代码、API、数据库、Schema、迁移、RLS、权限、Agent Runtime、CI、部署或M5合同。

以上均保持NOT_RUN / NOT_VERIFIED，不以本报告的设计准出替代工程运行验收。
