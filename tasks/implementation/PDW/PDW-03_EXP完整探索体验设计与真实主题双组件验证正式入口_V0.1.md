# 墨痕 PDW-03｜EXP完整探索体验设计与真实主题双组件验证

> 正式入口 V0.1｜R0 基线核验记录
>
> 当前状态：IN_PROGRESS / R0_COMPLETE / G0_PASS_WITH_TRACEABILITY_LIMITS / R1_READY
>
> 目标收口状态：CLOSED / DESIGN_COMPLETE / HANDOFF_READY / OWNER_APPROVED / IMPLEMENTATION_NOT_STARTED
>
> Owner 尚未签收。本文件的 R0 完成不代表 PDW-03 整体完成，也不构成任何业务代码施工授权。

## 0. 任务边界与唯一权威

- 仓库：xiezuojie03-web/mohen-agent-2.0
- 分支：main
- 唯一施工计划：tasks/implementation/MAB/PLAN.md，当前 V1.19
- 工作流：PDW 阶段 A；严格按 R0—R7 顺序完成设计研究与五层交付。
- 本轮范围：R0 权威输入、CEI 基线继承、原型核验、真实工程能力盘点。
- 明确禁止：修改业务代码、API、数据库 Schema、RLS、权限、Agent Runtime、D/L/G、CI、部署或生产资格；启动 PDW-04/05、阶段 B 或阶段 C。
- 任何原型交互均为设计验证，不得表述为真实服务、真实 Agent 或生产业务已通过。

## 1. R0 权威输入清单

本轮以 GitHub main 的文件内容为准，不以 CURRENT、progress 或历史摘要代替源码。核验起始 main commit：9116c635e64b00bbcb3bd676fb0f2c5c2669a38d（2026-11-29 13:52:14Z）。

| 类别 | 权威文件 / 原型 | 当前版本与状态 | R0 用途 |
|---|---|---|---|
| 施工计划 | tasks/implementation/MAB/PLAN.md | V1.19，唯一施工计划 | 五层交付、阶段 A/B/C、PDW-03 顺序与阶段门 |
| 当前状态 | CURRENT.md | PDW-02 已关闭，PDW-03 准入 | 核对真实任务位置，不代替实现证据 |
| 过程记录 | tasks/implementation/MAB/progress.md | 追加式历史记录 | 追溯 PDW-00—02 交付与状态 |
| 全局设计 | tasks/implementation/PDW/PDW-00_全平台统一体验底座设计补强正式入口_V0.1.md | V0.9，OWNER_APPROVED | 全局墨痕、状态轴、导航、响应式与隐私边界 |
| 全局原型 | tasks/implementation/PDW/prototypes/PDW-00_全平台统一体验底座可操作原型.html | Blob 4bb03f7365d5e1d5ff8aa536dbb3d44820c0fec9 | 全局承载、导航、Footer、移动导航、墨痕宿主的设计参考 |
| HOME 设计 | tasks/implementation/PDW/PDW-01_HOME_CEI工程衔接入口与审查报告_V0.1.md | V1.5，CLOSED / OWNER_APPROVED | HOME 正式基线、HOME→EXP 交接与返回锚点 |
| HOME 原型 | tasks/implementation/PDW/prototypes/PDW-01_HOME_CEI_V1.8.3_PDW00视觉统一校准_可操作原型_V0.3.html | Blob 77738a04b25a8364194adddf17a571eaefe88ce3；提交 86a7567e2e19575753589ac6bea6b1b4d6d567d4 | 唯一 Owner 体验验收原型 |
| Studio 设计 | tasks/implementation/PDW/PDW-02_Studio工作空间重构正式入口_V0.1.md | V1.1，CLOSED / OWNER_APPROVED | 双组件、全局视野优先、跨工作面视觉和行为参考 |
| Studio 原型 | tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-02_Studio_V0.2.html | Blob 3034b6964a0c03da6c737ab2dbff96793e5a963a；提交 104f890ae72e176327f405e35c220c62a0b3df4d | 当前唯一 Studio 原型；仅继承共享外壳和视觉语言，不复制五阶段流程 |
| CEI 当前任务书 | tasks/research/CEI-01/CEI-01_Taskbook.md | V4.1，GitHub main 现行 | 核对 CEI 当前状态、历史成果效力及授权边界 |
| CEI HOME/EXP 原型归档 | tasks/research/CEI-01/prototypes/README.md | 明确区分归档、Owner 审阅和验收 | 核对 main 上可回读原型的实际状态 |
| CEI 当前 EXP 审查 | tasks/research/CEI-01/reports/CEI_D_EXP探索体验专项_现行.md | D_EXP_REVIEW_COMPLETE / TARGETED_REDESIGN_RECOMMENDED / OWNER_REVIEW_PENDING / NO_ENGINEERING_AUTHORIZATION | 9 项已知缺陷与定向返工依据 |
| CEI main 原型归档 | tasks/research/CEI-01/prototypes/墨痕_全工作面继承整合_HTML原型_明亮雅致版.html | Blob 52334737b590d2cb0b7068b1c45d9ad0e144bbfa；README 标记 ARCHIVED_SOURCE_ONLY / OWNER_REVIEW_PENDING / NOT_VERIFIED | 只作为可回读历史源，不视为 Owner 已签收 EXP 原型 |

### 1.1 CEI 资料来源与版本边界

以下 CEI 原始成果已从资料库找回并逐项核对，GitHub main 当前未归档其原始文件：

1. CEI-4-4《EXP双组件与连续探索设计规格》现行 V0.1，文件版本标记 2026-11-16 05:56:54。
2. UXD3《EXP连续探索、人文叙事与双组件三域协同施工深化》现行版，2026-10-31。
3. Owner《CEI-4-4_EXP自由探索与双组件呈现_关键设计依据_原文完整存档》，2026-11-15。
4. 《CEI-4-4_统一原型核验与阶段裁决_现行》。
5. 《CEI-4_墨痕统一交互原型_HOME_EXP_现行V0.1.html》，2026-11-20。

资料库中的 CEI-01 V3.8/V3.9 任务书只用于追溯 CEI-4-4 的原始形成过程；当前 CEI 项目任务书以 GitHub main 的 V4.1 为准。不得用 V3.8/V3.9 覆盖 V4.1，也不得因原始文件未进入 main 而抹去其设计来源。

**原型版本特别辨析：**

- GitHub main 的「墨痕_全工作面继承整合_HTML原型_明亮雅致版.html」与资料库的「CEI-4_墨痕统一交互原型_HOME_EXP_现行V0.1.html」不是同一个归档状态。前者在 main 的 README 中被明确标为 SOURCE_ONLY / OWNER_REVIEW_PENDING / NOT_VERIFIED。
- 资料库中的 CEI-4 统一原型外层 SHA256 为 a5ee9c7db5304080520bd13cbc600ce8e22acfb64532672ace92e1d2f398f6aa；内嵌 EXP V1.1 源码 SHA256 为 1f46f1d2d66943d08faabe3d97e4f6e081c0d2ca61c17bc8066da30d7f025688；内嵌 HOME V1.8.3 源码 SHA256 为 48a75691a5a7d55cefda42a3978067e7659c473e188758ccba9aad7139e95056。
- 以上哈希已对实际文件字节重新计算，与 CEI D步报告中的外层及 EXP 内层哈希一致。该统一原型仍不是 PDW-03 最终原型，也不构成 EXP 全体验收通过。
- CEI D步报告明确：当前 EXP 整体仍 OWNER_REVIEW_PENDING；D步没有完成 GitHub 工程继承审查，也没有工程授权。PDW-03 现在开展的是新的 PDW 设计继承与映射工作，不回写或改判 CEI 历史状态。

## 2. CEI 专项设计基线继承审查与 EXP 映射

### 2.1 CEI 有效成果的设计含义

| CEI 来源 | 原始结论与原适用情境 | EXP 相关性 | PDW 后续约束 | 继承裁决 | EXP 设计落点 | 原型验证 / 工程映射 | 状态 |
|---|---|---|---|---|---|---|---|
| CEI HOME V1.8.3；CEI-4-3 HOME 入口契约；PDW-01 §23—27 | 连续横向策展漫游；六种发现视角；27 条 HOME DATA；多尺度错落卡片；自动流动/暂停；附近线索浮层；HOME→EXP 交接与返回锚点 | EXP 必须承接用户已建立的兴趣、主题、对象、问题和观察位置，而非重新开始 | PDW-00 全局壳与 PDW-01 V0.3 为当前有效承载；不得重做 HOME 或丢失其返回锚点 | KEEP | EXP 入口上下文、起始焦点、来源身份、主题/策展问题、用户已选方向、返回 HOME 原位置 | 以 PDW-01 V0.3 的实际 HOME 行为和交接接口为基线；工程端目前尚无等价的生产级跨页上下文闭环 | PASS（设计基线）；NOT_RUN（真实运行） |
| CEI-4-4 设计规格 V0.1 §1—4 | 一个 ExplorationSession；不同入口来源共用同一探索语义；舞台为视觉主位；墨痕和证据状态独立；观察状态与认识轨迹分离 | 是 EXP 自主探索的核心会话与组件合同 | 不得变成多个互不相通的 EXP 模式；不得把墨痕开合、证据开合或局部缩放计作新历史发现 | KEEP + ADAPT | 单会话、当前焦点、当前问题、来源/知识身份、媒介、trail、originReturn、隐私/权利状态；独立观察撤销/恢复 | 原型需验证焦点变化、来源变化、布局变化、回退和权利失效时语义不丢失；工程当前会话持久化不完整 | PASS（规格可追溯）；HOLD（持久化实现） |
| CEI-4-4 设计规格 V0.1 §2.1、§8 | 四种视图组合 L-ALL / L-WM / L-WE / L-W；同一焦点下独立切换舞台、墨痕和依据 | 为不同视域和探索任务提供可控布局 | 继承 PDW-00 零干扰/轻提示/展开对话；不强制桌面固定三栏，窄屏采用抽屉或浮层 | ADAPT | EXP 默认以舞台为主体；墨痕 HIDDEN/HINT/OPEN；证据 CLOSED/PEEK/OPEN/DETAIL；面板变化不改变探索焦点 | HTML 需实际切换状态并证明焦点、来源、路径不变；工程全局宿主尚未进入生产根布局 | PASS（设计规则）；NOT_RUN（跨端运行） |
| UXD3 三域协同深化 | 舞台、墨痕、证据三域职责分离；三域是责任划分，不是永久左/中/右位置；按认识任务组合原件、地图、时间、关系、照片 | 避免把 EXP 做成传统固定三栏工作台 | 继承 PDW-00 的全局墨痕，不新增 EXP 专属 Agent | KEEP + ADAPT | 舞台核心；墨痕全局伙伴；证据独立按需展开；二级组件按主题和证据选择 | 与现有 ExplorePresentation 对照；需要从局部叙事栏改为全局宿主协同 | PASS（职责原则）；HOLD（生产接入） |
| Owner 关键设计依据（2026-11-15） | 不预设第二幕/第三幕；用户意图优先；合格知识关系、认识增量和视觉表达共同决定下一画面；先推荐探索方向，再由用户选择视觉表达 | 决定 EXP 非线性探索的基本交互逻辑 | 不得把 EXP 做成固定剧情、自动演示动画或强制线性流程 | KEEP | 用户发起/观察/提问/跳转/比较/回退；墨痕提出有依据的候选方向并说明理由，用户决定是否纳入舞台 | 原型必须模拟用户选择，不可只播放自动流程；Agent 动态判断属于真实运行待验证项 | PASS（设计依据） |
| CEI D步 EXP 评估（GitHub main） | 保留非线性探索、舞台变化、证据面板、未知状态；指出 9 项缺陷并建议定向返工，不推倒重做 | 为 PDW-03 设计修复提供最直接的缺陷清单 | 不将 D2 原型表现升级为 D5 真实 Agent 或 G5 正式知识能力 | KEEP（缺陷追踪） + ADAPT（修复） | 逐项关闭 D-EXP-01—09；修复首屏对象、证据焦点、HOME 主题上下文、墨痕判断、窄屏布局、生活联系 | 原型逐项验证；工程映射分别标注现有、需适配、需新增和未运行 | PASS（缺陷已识别）；NOT_RUN（新方案验证） |
| CEI-4 统一原型（资料库，2026-11-20） | 单 HTML 承载 HOME V1.8.3、EXP V1.1、WATCH 与个人空间设计样板；EXP 内含多对象和多入口夹具 | 是 EXP V1.1 的可回读源和行为参考 | 不是 PDW-03 最终原型；不能把其 Owner 待审状态改写成已签收 | ADAPT / REFERENCE_ONLY | 只继承可追溯的探索语义和交互细节；按 PDW-00/01/02 重新整合 | 内层源码 SHA 已核验；主线归档缺口记录在 §1.1 | PASS（源文件核验）；NOT_RUN（完整跨页验收） |
| CEI main 原型归档 README 与文件 | 2026-11-26 Owner 本地源文件进入 main，归档表明确标注 ARCHIVED_SOURCE_ONLY / OWNER_REVIEW_PENDING / NOT_VERIFIED | 提供历史可读性，不提供正式体验签收 | 不把归档动作当作验收 | DEFER（仅历史追溯） | 不作为最终 EXP 页面或唯一原型 | 后续由 PDW-03 唯一原型替代为当前设计交付，不删除历史文件 | PASS（状态核验） |

### 2.2 CEI-4-4 的具体探索合同（必须继承）

1. **单一探索语义内核**：入口可以来自 HOME 文字问题、对象/局部、策展对象或未来合法的 WATCH 锚点；进入后是同一 EXP 会话，不是不同产品模式。
2. **会话语义**：保留 session、入口来源、原始问题、当前焦点、当前来源、知识身份、当前媒介、trail、originReturn、隐私和权利状态。以上是设计语义，不等于现有数据库已经全部实现。
3. **探索轨迹与观察历史分离**：对象/关系/时间/来源/问题发生实质变化时才形成探索步骤；局部缩放、翻面、框选等观察视角操作单独撤销/恢复。
4. **控制命令**：上一步、前进一步、回到本次 EXP 起点、退出返回来源、恢复会话、新分支。界面采用用户语言，不暴露内部枚举。
5. **独立呈现状态**：墨痕 HIDDEN/HINT/OPEN；依据 CLOSED/PEEK/OPEN/DETAIL。切换布局、隐藏墨痕、关闭证据不得清空焦点和 trail。
6. **动态视觉表达**：依据用户意图、当前对象/局部、合格关系、证据深度、认识增量与权利条件，选择原件、关系、时间、空间、比较、照片或未知留白；不是固定四标签或单一图谱模板。
7. **证据合同**：舞台每次焦点变化都必须同步当前主张、来源、文献身份、认识限制与权利边界。AI 解释、编辑性意象和未证假设不得冒充史实。
8. **用户控制**：用户可直接观察、提问、选择/拒绝建议、改变方向、回退、暂停、退出；墨痕不强迫用户沿预设路线前进。
9. **未知是合法结果**：证据不足时保留 UNKNOWN，不生成虚假地图、人物关系、历史路线或结局。
10. **返回与恢复**：HOME 返回锚点独立于 EXP 可探索知识范围；返回后可继续同一合法会话或由用户明确新开。

### 2.3 CEI D步九项缺陷转为 PDW-03 关闭目标

| CEI 缺陷 ID | 原问题 | PDW-03 关闭目标 |
|---|---|---|
| D-EXP-01 | 真实古信原件不是首屏主视觉，先出现电影化荒漠/烽燧意象 | 真实对象、馆藏身份、年代和来源先进入视域；意象只能作为清楚标识的辅助表达 |
| D-EXP-02 | 子场景变化后证据焦点未同步，存在主张/来源错配 | 每个可操作热点、子场景、跨文献跳转绑定独立 claim/source/focus；证据始终跟随当前判断 |
| D-EXP-03 | HOME 主题场景到 EXP 的上下文交接不足 | 交接主题问题、策展理由、对象组合、已证/待证关系、用户选择与返回锚点；不形成强制剧情 |
| D-EXP-04 | 墨痕自然语言入口为固定关键词/正则路由，不能证明情境理解 | 设计覆盖自由提问、主动转向、证据不足、解释冲突；区分推荐方向和用户选择后的视觉表达；真实 Agent 另行标记 |
| D-EXP-05 | 390px 窄屏底部导航、返回/路径控件和墨痕入口重叠 | 明确安全区、浮层、抽屉、底部工具条和滚动关系；覆盖 390/320 宽度，不能只用无溢出代替可用性 |
| D-EXP-06 | 五个电影化场景过度主导 EXP 产品形象 | 保留电影化表达作为一种可选视觉语言，不作为所有主题的固定章节模板 |
| D-EXP-07 | 叙事意象与历史复原边界提示不够前置 | 首次出现时即标识“叙事意象/情境示意，非历史地图或现场复原” |
| D-EXP-08 | 当下生活联系停留在抽象古今对照 | 由具体生活问题组织比较，如通信、出行成本、照护、信息抵达、地方空间；明确比较边界 |
| D-EXP-09 | “已发现 N 条线索”按点击次数累加 | 改为“已查看线索”或按真实认识增量记录；观察/点击不伪装成知识增长 |

## 3. PDW-00、PDW-01、PDW-02 的跨工作面继承

### 3.1 PDW-00 全局底座

继承 PDW-00 V0.9 已签收规则，重点包括：

- 一个全局墨痕智能伙伴，不新增 EXP 专属 Agent。
- 全局视野优先于当前页面、当前主题或当前项目情境；当前 EXP 焦点只是情境输入。
- 默认零干扰；轻提示、展开对话、主动介入均由用户偏好和任务状态控制。
- 呈现状态、交互状态、任务生命周期为独立状态轴，不混为一个“Agent 开/关”状态。
- 全局宿主拥有统一入口、面板、上下文、静音、恢复、异常和隐私边界；工作面只提供可引用的局部上下文。
- 舞台对象引用、建议转化为舞台对象、面板展开/收起不应破坏当前工作面状态。
- 全局导航、Footer、移动导航和视觉 Token 由统一底座承载；EXP 不自行造一套壳。

### 3.2 PDW-01 HOME

- HOME 仍以 CEI V1.8.3 的连续横向策展漫游为主体；六种发现视角、27 条设计数据、多尺度错落卡片、自动流动/暂停、附近线索浮层保持有效。
- HOME→EXP 是上下文交接，不是重启：必须保留原主题/问题、选中对象、发现视角、必要证据状态和 HOME 返回锚点。
- 返回 HOME 时恢复原策展组、焦点卡片和横向位置；不因进入 EXP 而清空 HOME 的观察状态。
- HOME 的策展主题只提出值得探索的问题，不自动证明对象之间存在历史关系。

### 3.3 PDW-02 Studio

- 继承共享外壳、全局墨痕优先级、面板状态、统一视觉语言和响应式约束。
- Studio 是研究/组织/创作/生产工作面；其“委托—研究—认识—创作—交付”五阶段及 U0—U4 用户决策关口仅适用于 Studio。
- EXP 不复制 Studio 项目工作台、创作五阶段、作品修订和交付流程。
- PDW-02 原型 V0.2 是当前 Studio 视觉和共享外壳参考，不等于生产代码已实现全局墨痕。

## 4. R0｜当前 EXP 工程能力盘点

### 4.1 现有 /explore 页面

| 代码位置 | 当前事实 | 设计影响 |
|---|---|---|
| apps/web/app/explore/page.tsx | 读取生产关系摘要并交给 ExploreWorkbench | 有真实读模型入口，但不是完整 EXP 生命周期 |
| apps/web/app/explore/ExploreWorkbench.tsx | 提供关系、时间、空间、故事四个固定视图；默认关系视图；关系 SVG 为静态绘制 | 不满足动态视觉表达与节点级焦点/证据联动，需重新组织舞台 |
| apps/web/app/explore/ExplorePresentation.tsx | 独立控制 narrative/evidence 状态、dock/float、宽度和顶部位置；默认 narrative=OPEN、evidence=CLOSED | 有双侧组件状态原型基础，但它是 EXP 页面局部 narrative，不是 PDW-00 全局墨痕宿主；默认状态也不符合零干扰优先 |
| apps/web/app/explore.css | 三列网格、侧栏、固定视图栏、响应式规则 | 可以复用视觉 Token 与基础响应式做法，不继承固定三栏信息架构 |

### 4.2 API、会话和持久化

| 代码位置 | 当前事实 | 状态 |
|---|---|---|
| apps/web/app/api/explore/sessions/route.ts | 登录后创建会话，写入 intent、origin_snapshot、owner_user_id | CODE_EXISTS |
| apps/web/app/api/explore/sessions/[id]/route.ts | 登录、canAccess 所有权检查；支持读取、标题和归档 | CODE_EXISTS |
| apps/web/app/api/explore/sessions/[id]/query/route.ts | 通过 guardRoute 检查会话后调用 runResearch(question)，没有把 sessionId/历史 trail 传入 runResearch，也未在该路由持久化回答 | CODE_EXISTS；连续上下文未证 |
| apps/web/app/api/explore/sessions/[id]/return/route.ts | 只识别带 work_id 的 origin 并返回 WATCH 锚点；没有证明 HOME 原卡/画布位置的生产级恢复 | CODE_EXISTS；HOME 返回未证 |
| supabase/migrations/202610281000_explore_sessions.sql | explore_sessions 含 session_id、intent、origin_snapshot、created_at，并启用 RLS | SCHEMA_EXISTS |
| supabase/migrations/202610291500_explore_session_manage.sql | 增加 title、archived | SCHEMA_EXISTS |
| supabase/migrations/202610292000_content_ownership.sql | 增加 owner_user_id 归属字段 | SCHEMA_EXISTS |
| 前端 ExploreWorkbench | sessionId、question、answer、lastQuestion 等由 React 本地状态管理 | 浏览器刷新/跨会话恢复未证 |

现有 explore_sessions 并不等于 CEI ExplorationSession 完整实现。当前表结构没有可见的 currentFocus、knowledgeStatus、source revision、medium、trail、branch、observation history 或会话恢复字段。是否需要新增字段，必须在 R2/R6 依据真实数据权威和现有服务确定；本轮不得修改 Schema。

### 4.3 Agent、知识读取和可复用体验引擎

| 代码位置 | 当前能力 | 裁决 |
|---|---|---|
| apps/web/lib/mohen-agent/research.ts | runResearch 提供问题研究、AgentDecision 与 research leads | KEEP；EXP 不新增 Agent |
| apps/web/app/api/mohen/ask/route.ts | Jinze 体验的真实问题入口，返回 AgentDecision | KEEP/ADAPT；必须区分运行时证据和设计模拟 |
| apps/web/lib/read-model-bridge.ts | 读取已发布的生产读模型，按 consumer=visual_stage 和主题键读取关系/时间/证据/影像摘要 | KEEP；不是任意主题知识搜索，也不能绕过 G5 |
| packages/experience-engine/src/experience-runtime.ts | 纯运行时状态、trail、证据开合、Patch-not-Replace | KEEP/ADAPT；可借鉴状态管理，不复制线性脚本 |
| packages/experience-engine/src/evidence-aware-replan.ts | FollowUpIntent → EvidenceDecision → ReplanPlan | KEEP/ADAPT；证据不足不得自动确认 |
| packages/experience-engine/src/surface-eligibility.ts 与 composition-recipes.ts | 按证据资格选择可呈现 Surface | KEEP/ADAPT；动态舞台的可复用技术基础 |
| apps/web/app/experience/jinze-water-net/ExperienceShell.tsx | 主题化体验 Shell，结合 frozen script、世界证据、Surface Registry、墨痕 Presence 与 replan | REFERENCE/ADAPT；这是金泽 8 场景/5 Beat 主题体验，不是 EXP 自由探索生命周期 |
| apps/web/app/experience/jinze-water-net/surfaceRegistry.tsx | 关系、时间、空间、证据、今貌、未知留白等 Surface | KEEP/ADAPT；优先复用已有合法表达，不复制固定剧本 |
| apps/web/app/experience/jinze-water-net/MohenPresence.tsx | Jinze 页面内的局部墨痕呈现 | REFERENCE_ONLY；不能代替 PDW-00 全局宿主 |

### 4.4 全局壳与权限边界

- apps/web/app/layout.tsx 与 apps/web/app/components/GlobalNav.tsx 当前有全局导航承载，但根布局尚未呈现 PDW-00 设计的完整全局 MohenHost / 面板宿主。
- Jinze 的 MohenPresence 是主题页面内组件，不等于跨工作面全局服务。
- Explore 会话 API 存在登录和 Owner 访问检查；数据库迁移启用 RLS 并建立 Owner 字段。RLS 实际策略、云端数据、权限矩阵和跨用户隔离本轮没有连接数据库验证。
- 生产读模型有 G5/consumer 约束；不得因为原型需要而绕过正式知识发布资格。
- 现有测试包括 tests/experience/replan-loop.test.ts、tests/experience/multi-intent.test.ts、tests/e2e/experience.spec.ts、tests/e2e/experience-recon-01.spec.ts，以及 scripts/test-explore.mjs。R0 只盘点测试存在性，没有运行它们；不将测试文件存在等同测试通过。

## 5. R0 工程映射初裁决

| 领域 | 当前代码证据 | PDW-03 裁决 | 依赖 / 后续核验 |
|---|---|---|---|
| 页面与路由 | /explore 与 /experience/jinze-water-net 两条不同体验路径 | ADAPT / REORGANIZE | 明确 EXP 正式路由与主题入口职责，避免两套产品体验 |
| 舞台结构 | ExploreWorkbench 固定四视图与三列布局 | REBUILD（仅体验结构） | 以对象/关系/证据任务动态组织同一舞台 |
| 全局墨痕 | 根布局无完整全局宿主；Jinze 为页面局部 Presence | ADD（阶段 B/C 评估接入） | 继承 PDW-00，不新增 EXP Agent |
| Agent Runtime | runResearch、/api/mohen/ask、AgentDecision 存在 | KEEP / ADAPT | 真实调用、全局上下文、会话绑定和错误降级须另测 |
| Surface Engine | evidence-aware replan、eligibility、registry 存在 | KEEP / ADAPT | 避免固定 5 Beat/8 Scene 作为探索主流程 |
| 会话持久化 | 只持久化 intent、origin、title、archived、owner | ADD / ADAPT | R2 定义语义；R6 核实现有表/服务后再提出最小差额 |
| 证据与来源 | 生产 read-model、evidence/source 展示接口存在 | KEEP / ADAPT | 每个焦点必须精确绑定来源、claim、权利和未知 |
| HOME 交接 | PDW-01 原型有 handoff/return anchor；生产 EXP HOME 恢复未证 | ADAPT / NOT_RUN | 继承 HOME context 与 anchor，生产端到端留待阶段 B/C |
| WATCH 交接 | CEI 设计预留 WATCH_ANCHOR；当前 M5 合同独立 | DEFER / M5 boundary | 不改变 WATCH 消费合同，不将 WATCH 变成 PDW 工作包 |
| 数据库/RLS | migration 与 Owner guard 代码存在 | KEEP / NOT_RUN | 不修改；需在获授权阶段验证真实策略 |
| 测试 | 有纯运行时与 E2E 测试文件 | KEEP / NOT_RUN | R6/R7 制定 EXP 专项验收，不声称已通过 |
| 外部来源/媒资 | Jinze 使用冻结切片和策划照片；CEI 古信影像与译文有权利限制 | ADAPT / HOLD | 真实主题选择后逐项核来源、许可和可展示范围 |

## 6. R0 设计约束与问题清单

R1—R5 不得违背以下已确认边界：

1. EXP 是自主历史人文探索工作面，不是 HOME 第二页、Studio 前置页、普通搜索页或聊天机器人。
2. EXP 生命周期必须由用户探索行为研究得出；不能直接复制 Studio 五阶段，也不能照搬 Jinze 8 场景线性脚本。
3. 主舞台是视觉主体；墨痕是 PDW-00 全局智能伙伴；证据是独立按需辅助域，不构成第三个 Agent。
4. 入口保留 HOME 的主题、问题、对象和返回位置；主题策展不自动等于历史事实关系。
5. 视觉表达由当前问题、对象、合格关系、证据和认识增量决定；时间、空间、关系、比较按需出现，不为展示功能而堆叠。
6. 用户可随时提问、观察、跳转、比较、拒绝建议、暂停、回退、保存和退出。
7. 证据焦点必须与舞台当前主张同步；原件、图像、译文和现代解释必须分层标识。
8. 历史事实、学术争议、合理推论、AI 假设、编辑性意象、未知和权利状态必须分开。
9. 不把点击、缩放、翻面或开合面板计作认识增量。
10. 所有设计与工程判断都区分设计明确、代码存在、测试通过、浏览器运行、真实数据/权限验证和端到端通过。

## 7. R0 阶段自检与 G0 裁决

| 自检项 | 结果 | 依据 / 限制 |
|---|---|---|
| PLAN V1.19 与 PDW 阶段门 | PASS | 直接读取 main 正文；本轮不修改 PLAN |
| PDW-00 全局底座与原型 | PASS | 读取正式入口、§10.16/§10.19 和原型 |
| PDW-01 HOME 正式设计、交接与原型 | PASS | 读取 §23—27、V0.3 完整 HTML |
| PDW-02 Studio 正式设计与原型 | PASS | 读取 §12—13、§21—31、V0.2 完整 HTML |
| CEI HOME V1.8.3 与版本状态 | PASS | 与 PDW-01/02 内嵌源码核对 |
| CEI-4-4、UXD3、Owner 原始依据 | PASS（资料库来源） | 版本和内容已核；原文件未进入 GitHub main |
| CEI 当前 D步缺陷和边界 | PASS | GitHub main D_EXP 报告，9 项缺陷完整纳入 |
| CEI 当前统一原型 | PASS（源文件核验） | 资料库文件字节、外层及内层 SHA 已复核；不冒充 main 归档 |
| 当前 EXP 路由、UI、API、Agent、数据、权限与测试代码盘点 | PASS（源码层） | 读取 main 真实文件；未运行真实服务 |
| 浏览器、云端数据库、真实 Agent、权限和端到端 | NOT_RUN | 不属于 R0 静态源码核验，不伪造 PASS |
| 业务代码/API/Schema/RLS/权限/Agent Runtime 修改 | NONE | 本轮没有修改任何业务实现 |

**G0：PASS_WITH_TRACEABILITY_LIMITS。**

通过理由：CEI 的有效设计结论、历史原型、当前缺陷和版本状态已核验；PDW-00/01/02 有效输入已核验；CEI→EXP 继承映射与当前工程能力盘点已形成。资料库原始 CEI-4-4/UXD3/Owner 依据及 CEI-4 统一原型尚未全部归档 GitHub main，是已明确记录的可追溯性限制，不被隐藏，也不阻止进入 R1 用户行为研究。

G0 不代表 EXP 方案定型，不代表 CEI 整体专项质量 PASS，不代表当前 EXP 原型获 Owner 签收，不代表任何真实业务能力通过。

## 8. 后续 R1—R7 执行顺序

| 阶段 | 任务 | 进入条件 | 当前状态 |
|---|---|---|---|
| R1 | EXP 用户旅程与探索行为研究 | G0 通过 | READY |
| R2 | EXP 探索生命周期与信息架构 | R1 自检通过 | NOT_STARTED |
| R3 | 视觉舞台与二级组件设计 | R2 自检通过 | NOT_STARTED |
| R4 | 全局墨痕与 EXP 双组件协同 | R3 自检通过 | NOT_STARTED |
| R5 | 真实主题双组件验证与唯一完整 HTML 原型 | R4 自检通过 | NOT_STARTED |
| R6 | 设计—工程映射审查 | R5 原型与交互稳定 | NOT_STARTED |
| R7 | 五层交付自检、实施标准与收口准备 | R0—R6 完成 | NOT_STARTED |

每个阶段均须形成实际结论、依据、产物、已验证/未验证边界和下一阶段准入判断。任何阶段 HOLD 时不得越过阶段门。

## 9. 当前正式交付物

- 唯一 PDW-03 正式入口：本文件。
- R0 交付：权威输入清单、CEI 基线继承审查、CEI→EXP 映射、PDW-00/01/02 继承约束、EXP 现有工程能力盘点、R0 自检与 G0 裁决。
- 唯一正式 EXP HTML 原型：尚未制作；将在 R5 形成，不提前制作独立页面。
- EXP 设计规范、组件与行为契约、完整设计—工程映射、真实主题验证报告、实施与验收标准：按 R1—R7 逐步形成并纳入本入口或明确的唯一必要附件。
- Owner 审核：尚未开始；Owner 只需在 R7 审核体验、产品取舍和签收，技术映射与源码核验由执行方负责。
- 工程施工：未开始，继续冻结。

## 10. R0 完成后的唯一下一步

**启动 R1｜EXP 用户旅程与探索行为研究。**

R1 从真实用户如何进入、观察、提问、发现关系、比较、回查证据、形成认识、保存、返回和延续出发；先形成用户旅程、典型探索情境、核心行为模型、决策点与体验风险，再进入 R2。不得先画独立 EXP 页面，不得提前选择最终主题，不得把 CEI 的示例主题直接当成 PDW-03 最终验证主题。


## 11. R0 GitHub 归档记录

- 正式入口文件已写入 GitHub main：tasks/implementation/PDW/PDW-03_EXP完整探索体验设计与真实主题双组件验证正式入口_V0.1.md。
- 首次写入 commit：52a448ed8f7e183929cf1648e89c52b175512b3c。
- CURRENT.md 与 progress.md 的状态同步在后续提交完成；当前状态以 GitHub main 最新版本为准。
