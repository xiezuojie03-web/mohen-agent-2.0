# 墨痕 PDW-06 R0｜WATCH现状与全平台设计继承基线盘查报告

版本：V0.1  
日期：2026-12-01  
状态：R0_COMPLETE / OWNER_REVIEW_REQUIRED  
工作包：PDW-06｜WATCH浏览与内容消费工作面完整继承设计  
仓库：xiezuojie03-web/mohen-agent-2.0  
分支：main  
盘查基线：6a9f2507a09415c59ff5ac2303cb0493cb53363e  
执行边界：仅盘查与形成设计基线；未修改生产代码、API、数据库、Schema、RLS、权限、Agent Runtime、CI或部署

---

## 0. R0结论摘要

**总判断：M5已经具备“已发布作品的受资格控制消费”基础业务链，但当前WATCH尚未成为完整的内容发现、连续消费与个人体验沉淀工作面。**

当前main已具备精确作品修订读取、WATCH当前消费资格检查、Studio正式作品的发布快照/撤回/G5/修订指纹复核、私有原件图片代理及逐请求display权利检查、章节/旁白/视觉说明/出处/原件扫描页呈现，以及页面定期重新核验和失效清除机制。

但以下体验尚未形成完整闭环：WatchGallery没有接入API-081观看进度；收藏、关注、稍后阅读及个人空间消费记录没有真实页面/API接线；“相关探索”前端入口禁用；作品发现仍以简单列表为主；全局墨痕在WATCH生产页面中的宿主接入与情境传递未得到当前代码证据；PDW-05 V1.1中的WATCH仍明确为本地模拟。

**本报告只确认现状与责任边界，不对尚未审查的WATCH产品原则作最终裁决。** 初步KEEP / ADAPT / REPLACE / ADD / DEFER见第10节。R0完成后停止，等待Owner审阅；不自动进入R1。

## 1. 盘查基线与设计继承

### 1.1 仓库与运行证据

| 项目 | 核验结果 |
|---|---|
| 仓库/分支 | xiezuojie03-web/mohen-agent-2.0 / main |
| HEAD | 6a9f2507a09415c59ff5ac2303cb0493cb53363e |
| HEAD提交 | docs(PDW): sync PDW-05 entrypoint close status |
| 提交时间 | 2026-12-01 03:13:05 UTC |
| GitHub combined status | 对该HEAD返回的statuses数组为空；不据此推断CI通过或失败 |
| 生产浏览器/真实DB/RLS/私有Storage/生产WATCH端到端 | 本轮未运行或未取得证据 |
| 本轮代码改动 | 无 |

本报告依据当前main实际源码、API、迁移和测试文件，不以CURRENT、progress或历史摘要替代源码。历史验证只按其原始环境和时间标记，不升级为当前生产PASS。

### 1.2 PDW正式成果与认可原型

| 工作包 | 正式继承依据 | 当前认可/交接原型及Blob SHA | 本轮继承结论 |
|---|---|---|---|
| PDW-00 | 全局体验底座正式入口V0.9及全局组件规范 | PDW-00全平台统一体验底座原型：4bb03f7365d5e1d5ff8aa536dbb3d44820c0fec9 | KEEP全局唯一墨痕、导航、Footer、移动导航、状态/隐私与用户控制标准；WATCH不得另建Agent |
| PDW-01 | HOME正式入口V1.5、发现情境、策展组织、EXP交接/返回锚点 | HOME V0.3：77738a04b25a8364194adddf17a571eaefe88ce3 | KEEP发现情境、对象/主题进入、上下文和返回位置；WATCH不吞并HOME策展职责 |
| PDW-02 | Studio正式入口V1.1、项目驱动工作空间、五阶段创作旅程、U0—U4人工决策关口 | Studio V0.2：3034b6964a0c03da6c737ab2dbff96793e5a963a | KEEP Studio生产职责；作品须经过既有审核、发布和资格链后才能进入WATCH |
| PDW-03 | EXP正式入口及R6/R7设计—工程映射、探索导演方法论 | EXP V0.1：011c60885544429c822c7e52d212a1feeb2087f9 | KEEP探索舞台、Focus/Trail/Branch/证据与ContextEnvelope原则 |
| PDW-04 | Admin正式入口及R7五层交付/正式收口报告 | Admin R5：1479f99adb2ef4eb880804d30a13a026b1b309c5 | KEEP机器前置质控、人工内容审核、独立专业资格、Operator发布与撤权职责分离 |
| PDW-05 | 个人空间正式入口、R4设计—工程映射、R5最终收口报告 | 全平台整合原型V1.1：da0fe228dea58b0cd1b6a89664491666a08e49c5 | KEEP个人兴趣脉络、继续过去的体验、个人记录索引、唯一全局墨痕和六工作面上下文连续性 |

上述原型均为设计/交互资产，不构成生产运行证据。PDW-05 V1.1是当前全平台整合父壳基线，包含HOME、EXP、Studio、WATCH、Admin和个人空间；本轮不重新制作其他工作面，不改变其已认可内容。

### 1.3 PDW-05对WATCH的直接约束

PDW-05 R4/R5已明确：个人空间是跨工作面的个人体验索引与个人记录层，不是第二套业务数据库；Studio、EXP、WATCH、Publication继续维护各自业务真源；WATCH进度API-081存在但WatchGallery接线未确认；WATCH会话隔离迁移的实际环境应用状态未验证；收藏、旅程、札记、Resume Index和Agent个人数据授权仍待工程实施。PDW-06不得把收藏、进度、作品正文或发布指针复制到个人空间形成第二套真源。

## 2. 当前WATCH页面与功能

### 2.1 页面结构

| 代码位置 | 当前事实 | 能力判断 |
|---|---|---|
| apps/web/app/watch/page.tsx | 页面直接渲染WatchGallery | 页面入口真实存在 |
| apps/web/app/watch/WatchGallery.tsx | 单一客户端组件，左侧作品列表、中间章节阅读/观看舞台、右侧作品简介/相关探索/依据/参考资料 | 已有消费舞台，尚非完整WATCH信息架构 |
| apps/web/app/watch.css | 深色舞台与章节轴；900px断点将播放器与侧栏改为纵向布局 | 有基础响应式规则，未证明真实多视口运行 |
| apps/web/app/layout.tsx | 根布局加载GlobalNav与页面children | 当前根布局未见PDW-00全局墨痕宿主或统一Footer挂载 |

### 2.2 WatchGallery已有行为

- 读取已发布作品目录，默认选中列表中的作品；
- 将作品beats解析为章节，显示标题、旁白、视觉说明和导演时码；
- 支持上一章、下一章、章节轴跳转和自动翻页；
- 支持作品简介、依据、参考资料侧栏；
- 无原件或出处时显示明确空态，不伪造资料；
- 媒体仅接受作品明确引用的asset_id、约定的私有媒体代理src、非空许可和cleared状态；
- 页面定期、重新获得焦点/可见时及章节推进前重新请求作品目录；作品不再合格或服务失败时清除已加载内容；
- 支持图片原件扫描页，不等于支持视频、音频或复杂互动媒体播放器。

### 2.3 当前产品边界

- 当前以“作品列表 + 单作品章节舞台”为核心，尚无完整主题发现、内容筛选、作者/创作者浏览和多层关系发现；
- 作品详情API存在，但前端主要以侧栏简介呈现；
- “相关探索”按钮disabled；
- 作品列表主要显示标题和修订号，未形成完整内容卡片；
- 组件不读取URL查询参数。分享API生成的/watch?work_id=...链接不能据此认定会自动定位对应作品；
- GlobalNav搜索结果统一链接到/watch，没有传递具体work_id；
- 当前阅读舞台是章节/旁白/图像体验，“自动翻页”不是视频或音频播放能力。

## 3. M5作品消费业务合同

### 3.1 作品真源与发布指针

1. 正式作品正文唯一权威仍为publication.work_revisions中的精确WorkRevision。
2. publication.published_pointers是统一发布指针真源，同时承载legacy与Studio正式发布路径。
3. studio.work_revisions是正式审核/投稿封套，通过formal_revision_id等关系绑定作品正文，不是第二套作品正文。
4. Studio正式投稿冻结SubmissionSnapshot；编辑审核记录与发布记录分别保留。
5. 正式发布针对精确WorkRevision；数据库正式发布函数再次检查当前G5、审核结果和媒资权利。
6. WATCH只消费当前指针指向且仍满足消费资格的精确修订，不得读取最新草稿或把Admin审核列表当作公众授权。

### 3.2 WATCH消费资格

当前main中的listWatchEligible与相关SQL表明：

- legacy作品逐条调用requireCurrentWorkConsumerQualification，consumer为watch；
- Studio正式作品核对指针仍指向精确Studio修订、发布快照仍绑定该修订、未撤回、WorkRevision的G5仍为当前有效PASS、作品artifact revision未变化；
- WATCH purpose为mohen.watch / display / v1，scope为public_watch；
- rights动作词典中watch映射到display；只有明确allowed才放行，缺失、unknown、restricted或denied均不得默认许可；
- Agent、Evidence on Demand、Visual Stage与WATCH是不同consumer，不能互借资格。

Studio正式作品资格SQL明确说明：该路径不能直接读取仅对Operator开放的private_work_rights_summary，撤权由正式撤回作为运行时kill switch；媒体字节接口还会独立核验asset的display权利。

### 3.3 发布、撤回与legacy差异

| 环节 | Studio正式作品 | Legacy作品 |
|---|---|---|
| 投稿 | 冻结精确修订的私有SubmissionSnapshot | 沿既有legacy路径 |
| 内容审核 | 独立编辑审核，Operator不得自审 | 沿既有审核记录 |
| 发布 | 数据库正式函数发布精确修订并更新统一指针 | 既有发布函数/指针路径 |
| 撤回 | append-only withdrawal记录与同事务删除指针 | 当前unpublishWork路径删除指针 |
| WATCH读取 | 指针、快照、撤回、G5和artifact revision复核 | 已发布状态及当前WATCH consumer qualification复核 |

不得将Studio正式撤回审计语义不加区分地描述为legacy路径也完全相同。PDW-06只设计消费端对当前可访问、已失效、已撤权的表达与恢复，不重写两条业务路径。

## 4. API、数据对象与权限关系

### 4.1 当前主要API

| API | 当前职责 | 当前证据/限制 |
|---|---|---|
| GET /api/works/published | WatchGallery使用的已发布作品目录 | 使用listWatchEligible，逐作品核验当前WATCH资格；no-store |
| GET /api/public/works | 公开作品目录 | 使用listWatchEligible；no-store |
| GET /api/public/works/:id | 公开作品详情 | 只返回当前合格作品，否则404；no-store |
| GET /api/public/works/:id/program | 作品章节/旁白节目单 | 只返回当前合格作品content；no-store |
| GET /api/public/works/:id/eligibility | 公开资格查询 | 只返回eligible及通用原因，不泄露具体未发布/撤权/权利原因 |
| GET /api/public/works/:id/related | 相关作品 | 当前仅取同库其他合格作品前六件，不证明语义或知识关系 |
| GET /api/public/works/:id/share | 分享链接 | 资格通过后生成仅含work_id的/watch链接；不包含固定revision_id |
| GET /api/works/media/:assetId | 私有原件图片代理 | 每次重验WATCH资格、资产verified、display=allowed、原件STORED_VERIFIED、SHA一致；仅jpeg/png/webp；no-store |
| GET/POST /api/watch/sessions | 用户观看进度读取/保存 | API-081代码存在；要求登录、work_id、revision_id和numeric playhead；WatchGallery未接线 |
| Admin publications接口 | 发布列表、发布/调度与撤回 | Operator治理入口；正式发布/撤回走M5合同 |

### 4.2 核心数据对象

| 数据对象 | 归属与用途 | PDW-06边界 |
|---|---|---|
| publication.works | 作品身份/legacy作品 | 不在WATCH复制 |
| publication.work_revisions | 唯一作品正文与精确修订 | WATCH只引用精确revision |
| publication.published_pointers | 当前发布指针 | 由M5维护，WATCH只读 |
| publication.publication_snapshots | 正式发布快照 | 用于确认发布修订绑定，不另造快照 |
| publication.withdrawals | 正式撤回留痕 | 消费端响应失效，不改写记录 |
| studio.work_revisions | Studio正式修订封套/审核关联 | 不作为第二正文真源 |
| studio.submission_snapshots | 精确修订投稿快照 | WATCH不得读取待审内容 |
| control.gate_audits / qualification_current / invalidation_events | Gate审计、当前资格和失效链 | 不由WATCH签发或改写 |
| public.assets / studio.private_originals | 媒资资产与私有原件字节 | 仅通过既有权利/存储代理访问 |
| public.watch_sessions | 用户观看进度 | 只保存本人、精确作品修订的进度；不能变成作品正文或访问授权 |

### 4.3 身份与权限边界

- 当前公开WATCH作品目录按public_watch消费资格开放，不等于用户个人记录可匿名访问；
- API-081通过getSession验证用户身份，未登录返回login_required；
- 进度写入以当前用户uid、work_id和revision_id为隔离维度，并通过数据库会话身份/RLS执行本人访问；
- 收藏、关注、兴趣、个人恢复索引归属于个人空间数据边界，不得写入作品发布真源；
- User Level、Governance Grant、Project Membership、Account Status与Owner治理身份不可混为一谈；PDW-05设计模型尚未全部在生产服务端实现；
- 收藏或历史记录不得延长作品授权，也不得绕过G5、rights、purpose、consumer、scope或撤权。

## 5. 能力分类

### A. 已有且有实际验证证据（限定环境）

| 能力 | 证据 | 限定 |
|---|---|---|
| 一项真实作品的G0—G5及G5-watch资格重建、消费、撤权即时拒绝、重新签发恢复 | tasks/results/MAB/evidence/m5-watch-eligibility/verify-5m.json，VERIFY_5M_ALL_PASS，2026-11-12 | 仅local-mohen_dev + localhost:3210隔离环境；单一作品/修订；G5-watch由机器评审身份签发，候选由超级用户登记，不等于Owner人文背书或生产资格 |
| Studio正式审核—发布—WATCH—撤回隔离测试方法 | scripts/test-st09-editorial-publish-watch-isolation.mjs及tests/e2e/mab-m5-public-consumers.spec.ts | 测试/脚本存在不等于本轮已执行或生产通过；E2E明确要求MOHEN_E2E_ISOLATED=1 |
| WATCH撤权后清除已加载内容的前端行为 | tests/e2e/mab-m5-watch-revalidation.spec.ts | Playwright路由模拟/api/works/published，不是数据库/生产端到端验证 |

### B. 代码/数据结构存在，但生产运行未验证

- WatchGallery章节呈现、出处/依据侧栏、媒体扫描页及重新核验逻辑；
- /api/works/published、公开目录、详情、节目单、资格、related、share接口；
- listWatchEligible及Studio正式作品的精确修订/G5/撤回检查；
- 私有原件图片代理与display权利核验；
- API-081观看进度服务端代码；
- Studio正式投稿、独立审核、精确修订发布和撤回适配器；
- PDW-05 V1.1全平台原型中的WATCH本地演示工作面与全局墨痕情境夹具。

### C. 已定义但尚未形成完整实现/接线

- API-081与WatchGallery的真实保存/恢复闭环；
- WATCH进度与个人空间Resume Index的真实数据关系；
- 收藏、关注、稍后阅读、个人消费历史及用户管理能力；
- WATCH到EXP的知识关系和上下文交接；
- 全局墨痕在WATCH生产工作面中的唯一宿主接入和ContextEnvelope；
- 作品主题/分类/作者/内容关系的完整发现体验；
- 撤权后个人历史记录的可见状态、可恢复性与用户控制。

### D. 需要PDW-06进一步设计

- WATCH发现首页、主题/类型浏览、作品卡片和作品详情的层级；
- 作品阅读/观看过程、章节导航、证据/来源查看和继续体验；
- 与HOME、EXP、Studio、Admin、个人空间之间的进入/返回/恢复语义；
- 收藏、关注、消费进度与个人兴趣脉络的边界；
- 全局墨痕在WATCH的情境理解、内容发现、引用与人工确认；
- 空态、加载、资格失效、撤权、服务异常和恢复体验；
- 不同媒介形态的支持边界。现有实现只证明文本章节与图片原件，不据此承诺音频/视频/复杂互动。

## 6. WATCH与个人空间关系

PDW-05已确立：个人空间不复制业务真源，而是跨工作面的个人体验索引与个人记录层。

当前实际状态：

1. API-081支持按用户、作品和修订保存numeric playhead，但WatchGallery没有调用该接口。
2. 进度API要求revision_id；当前WatchGallery主要维护章节索引与章节时码，没有形成与API playhead的明确映射。
3. V1.1原型中的“上次观看/继续体验”是本地演示夹具，明确不连接真实发布、资格或进度服务。
4. 当前main未发现完整的收藏/关注/稍后阅读个人API与WATCH界面接线。
5. 用户历史记录与作品撤权后的关系尚未形成真实端到端能力：不能因历史记录存在而继续提供被撤权正文；个人空间需要保留何种历史标识、何种失效提示及何种删除控制，属于后续设计问题。

### 6.1 API-081工程HOLD

- 当前route的GET/POST在确认用户登录和精确work_id/revision_id后，调用listPublished检查当前发布指针；
- 该路径没有调用listWatchEligible或requireCurrentWorkConsumerQualification来复核当前G5/consumer资格；
- 若G5过期/失效而发布指针仍存在，进度读写与“每次请求核当前消费资格”的M5总合同之间可能出现不一致；
- 该接口仅处理进度数据，不直接返回作品正文；本报告将其登记为需M5确认的合同一致性问题，不擅自判定为已发生生产越权，不在PDW-06改动接口。

### 6.2 Schema应用状态HOLD

- 初始迁移202610280950_watch_sessions.sql只创建work_id主键、playhead和updated_at；
- 202611020900_kad1_watch_revision_isolation.sql头部明确标注DESIGN TARGET, NOT APPLIED，目标是增加watch_session_id、owner_user_id、revision_id及用户/修订复合唯一约束和RLS；
- 当前API代码已经使用owner_user_id、revision_id和复合冲突键；
- 当前main没有发现另一份后续watch_sessions迁移文件；
- 迁移文件存在不等于云端/持久集成数据库已应用。本轮未连接数据库核验实际Schema，故状态为SCHEMA_APPLICATION_NOT_VERIFIED。

## 7. WATCH与其他工作面交接关系

| 交接路径 | 已有设计/工程依据 | 当前缺口与R0结论 |
|---|---|---|
| HOME → WATCH | PDW-00全局导航；PDW-01发现情境、策展内容与跨面返回原则 | GlobalNav有WATCH入口；首页具体内容卡到指定作品的上下文/返回锚点尚未形成当前生产闭环 |
| EXP → WATCH | PDW-03探索导演、ContextEnvelope和作品引用；既有EXP return路径识别WATCH work_id | 可识别WATCH返回目标的基础存在；完整焦点/分支/证据上下文和修订锚点传递未证实 |
| WATCH → EXP | PDW-03探索舞台及关系发现方法 | WatchGallery相关探索按钮禁用；related API只是其他合格作品前六件，不是知识关系发现 |
| Studio → Admin → WATCH | PDW-02五阶段创作/U0—U4；PDW-04审核发布治理；M5正式投稿/审核/发布链 | 精确WorkRevision和发布指针链已存在；生产端到端和云端环境仍受M5当前阻断限制 |
| Admin → WATCH | PDW-04审核/发布/撤回职责；M5发布指针 | 只有精确修订正式发布并当前合格后才进入公开消费；Admin审核通过不等于发布成功 |
| WATCH → 个人空间 | PDW-05个人兴趣、Resume Index、收藏与继续体验设计；API-081 | 只有进度后端代码；前端和个人空间未接线，收藏/关注未实现 |
| 个人空间 → WATCH | PDW-05恢复对象、Checkpoint和重新授权规则 | V1.1仅模拟恢复；正式恢复必须重新核验当前发布修订和资格，不能直接恢复旧正文 |

### 7.1 分享与指定作品定位

当前share API生成仅包含work_id的/watch链接；WatchGallery没有读取URL查询参数的代码。GlobalNav搜索结果也只链接到/watch，不传递work_id。故“链接可生成”不等于“打开后定位目标作品”已实现。后续设计需明确工作面进入目标、精确修订绑定与返回锚点，但不能自行改变M5分享合同。

## 8. 墨痕Agent在WATCH中的能力边界

### 8.1 应继承的全局标准

- 墨痕是全平台唯一智能伙伴，不为WATCH另建Agent或孤立聊天机器人；
- EXP、Studio、WATCH采用“本模式视觉舞台 + 全局墨痕”双组件组织；舞台和二级组件各司其职；
- 全局情境感知、用户控制、权限/隐私/权利边界由PDW-00确立，WATCH只提供合法情境输入；
- PDW-05 V1.1的六工作面情境、Dock/全局主导模式和唯一agentPanel是原型设计证据，不代表生产Agent Runtime已接通。

### 8.2 当前生产代码事实

- apps/web/app/layout.tsx只挂载GlobalNav与children；
- GlobalNav提供导航、搜索、通知和账户菜单；
- 当前WatchGallery未发现全局Agent宿主、ContextEnvelope提交或WATCH情境Agent API接线；
- V1.1父壳包含WATCH情境和全局Agent面板，但内容、消息与操作均为本地演示模拟。

### 8.3 WATCH情境应提供的上下文类别（仅作为后续设计输入）

后续设计应研究如何让全局墨痕理解：当前作品及精确修订、当前章节/时码、作品来源与证据、用户从哪个工作面进入、当前阅读目标、相关人物/地点/事件/主题，以及可合法访问的后续内容。

墨痕可以解释、比较、发现关联、建议继续探索或帮助沉淀个人兴趣；但任何内容读取都必须服从当前作品修订、G5、rights、purpose、consumer、scope和撤权。Agent能发现内容不等于可以绕过消费资格；历史上下文或缓存也不构成新的访问授权。具体ContextEnvelope字段和交互动作留待R1/R2设计，不在R0定案。

## 9. 发现的问题与责任归属

| ID | 问题 | 影响 | 责任归属/建议处理 |
|---|---|---|---|
| R0-01 | WatchGallery未接入API-081 | 无法形成真实续读/进度闭环 | PDW-06设计体验；工程接线归后续统一工程阶段/M5既有合同 |
| R0-02 | API-081只检查listPublished指针，不复核当前G5 | 进度读写与M5逐请求消费资格合同可能不一致 | M5合同一致性HOLD；由M5责任方确认，不由PDW-06改写 |
| R0-03 | watch_sessions修订隔离迁移明确标注NOT APPLIED，实际环境应用状态未知 | API所需owner_user_id/revision_id字段可能未在目标数据库就位 | M5数据库/迁移责任；必须取得实际Schema与迁移回执 |
| R0-04 | WatchGallery不解析work_id查询参数 | 分享、搜索、外部入口无法可靠定位目标作品 | PDW-06产品交互设计；实施时遵循既有分享/发布合同 |
| R0-05 | related API返回其他作品而非语义相关对象，UI入口禁用 | WATCH无法承接知识关联和EXP深入探索 | PDW-06定义产品体验；若需新读模型/数据依赖，列入后续工程依赖审查 |
| R0-06 | 无收藏/关注/稍后阅读真实API与页面接线 | 无法沉淀长期用户关系 | PDW-05个人空间数据模型为上位约束；PDW-06定义WATCH行为，不能建第二个人数据体系 |
| R0-07 | GlobalNav搜索链接不传作品ID；当前生产导航无个人空间入口 | 跨面进入和个人恢复不连续 | 全平台统一工程交接阶段处理；PDW-06提供交接设计 |
| R0-08 | 当前根布局未见PDW-00全局Agent宿主与统一Footer | WATCH生产体验未继承完整全局底座 | PDW-00全局组件统一实施责任；PDW-06不得局部另造Agent |
| R0-09 | 当前WatchGallery仅证明文本章节与图片原件 | 不能据此宣称视频/音频/互动媒体已支持 | PDW-06按实际内容形态设计；缺少M5媒资合同的能力先DEFER并登记依赖 |
| R0-10 | 当前main生产浏览器、数据库/RLS、Agent Runtime和全链运行未验证 | 不能把代码或历史隔离测试描述为生产通过 | M5/统一工程验收责任；PDW-06仅保留准确验证边界 |
| R0-11 | 当前M5总体仍有P0/P1工程阻断 | 可能影响Studio正式发布链与WATCH可用性 | 保留CURRENT既有M5责任，不由PDW-06处理或改变 |
| R0-12 | 现有人工WATCH烟测脚本未体现API-081当前登录与revision_id要求 | 脚本不能作为进度API当前有效验收证据 | M5测试维护责任；不将其视为API已通过 |

### 9.1 当前M5总体阻断（按CURRENT原状态继承）

- P0：机器G5签发当前仅允许loopback隔离数据库，云端非隔离路径失败关闭；
- P0：当前连接的mohen-cloud缺少部分main要求的作品/项目/正式修订绑定Schema，相关迁移未出现在该数据库迁移记录中；
- P1：私有Schema RLS及服务端作用域仍有待补强事项；
- 当前main浏览器登录、Agent真实调用、真实DB权限、同一Project到Admin/WATCH的全链仍NOT_RUN。

这些是M5总体工程状态，不代表WATCH某一项功能已被证明故障；PDW-06不得为绕过这些阻断而改变M5合同。

## 10. 初步KEEP / ADAPT / REPLACE / ADD / DEFER建议

本表为R0基线建议，供R1设计使用，不是Owner已批准的最终产品裁决。

| 分类 | 初步建议 | 边界 |
|---|---|---|
| KEEP | 统一发布指针、精确WorkRevision、当前G5/consumer/rights/scope校验、撤权、私有原件代理、no-store、章节/旁白/出处/依据基础呈现、WatchGallery重新核验机制 | 不重建、不复制、不弱化M5业务合同 |
| ADAPT | WatchGallery信息架构、作品列表/详情关系、分享/搜索进入目标作品的定位、进度API与个人空间Resume Index接线、来源/证据查看方式、响应式布局 | 适配产品体验，不擅改API、Schema、RLS或资格规则 |
| REPLACE | 不再把当前“列表 + 单一章节舞台 + 侧栏”视为WATCH完整产品结构；在保留可复用章节/证据组件的前提下，重新组织完整发现与连续消费体验 | 替换的是产品组织方式，不是M5消费引擎或作品真源 |
| ADD | 作品发现/主题浏览、清晰的作品详情、语义关联与EXP交接、用户收藏/关注/继续体验、个人兴趣沉淀、全局墨痕WATCH情境服务、完整空态/错误/失效/恢复体验 | 新增体验须映射到PDW-05个人数据边界和M5已有合同；新增工程依赖另行登记 |
| DEFER | 未有真实内容/媒资/权利合同支撑的视频、音频和复杂互动播放器；没有用户授权与数据基础的算法推荐；任何绕过当前发布/消费资格的私有或预发布内容预览 | 不为了功能清单虚构媒体能力或授权路径 |

## 11. 后续阶段安排与依赖

R0完成后，后续设计建议按以下顺序开展；当前不自动启动：

1. **R1｜WATCH产品体验架构：** 明确WATCH在全平台中的职责、发现入口、作品体验结构、消费旅程和连续体验原则；建立页面/模块/状态架构。
2. **R2｜跨工作面与个人空间交接：** 细化HOME→WATCH、EXP↔WATCH、Studio→Admin→WATCH、WATCH↔个人空间的对象引用、上下文、返回锚点、进度、收藏与恢复边界。
3. **R3｜消费治理与Agent情境设计：** 将现有M5发布修订、资格、权利、撤权合同映射到用户体验；完成全局墨痕WATCH情境与动作边界。
4. **R4｜设计成果整合与设计—工程映射：** 页面、功能、交互、数据、权限、Agent、工程和验收层形成统一映射；列明M5合同复用、工程依赖、HOLD和DEFER。
5. **R5｜全平台整合HTML原型：** 延续PDW-05 V1.1父壳，保留所有已完成工作面，加入完整WATCH体验；所有模拟数据明确标识，不冒充真实服务。
6. **R6｜自检与正式收口：** 检查设计一致性、全平台继承、M5合同兼容、权限数据边界、Agent情境、原型交互与文档索引；满足条件后再申请正式关闭。

以上阶段编号是建议执行拆分，最终以Owner审阅R0后的施工计划为准。

## 12. R0结论与Owner审阅点

### 12.1 R0已完成

- PDW-00至PDW-05正式成果及相关认可原型已作为继承基线回读；
- 当前main WATCH页面、核心组件、公开消费API、进度API、媒资代理、发布/撤回代码、数据模型、迁移、权限和测试已盘查；
- 已区分隔离环境实际验证、代码存在但未验证、已定义未实现和需要产品设计的能力；
- 已建立WATCH与个人空间、HOME、EXP、Studio、Admin及全局墨痕的现状关系；
- 已登记M5合同一致性HOLD与责任归属；
- 已形成初步KEEP / ADAPT / REPLACE / ADD / DEFER建议。

### 12.2 本阶段不请求Owner决定新的产品原则

R0的审阅目的，是确认现状事实、继承边界和责任归属是否准确。API-081资格复核与迁移应用状态已作为M5工程HOLD登记，不要求Owner在PDW-06中批准改写M5合同。

**当前停止点：R0_COMPLETE / OWNER_REVIEW_REQUIRED。** Owner审阅R0并确认基线后，方进入R1。未获确认前不开展WATCH产品架构定案，不制作新原型。

## 附录A｜关键代码与测试证据索引

### 页面与全局壳
- apps/web/app/watch/page.tsx
- apps/web/app/watch/WatchGallery.tsx
- apps/web/app/watch.css
- apps/web/app/layout.tsx
- apps/web/app/components/GlobalNav.tsx

### 作品发布、资格与媒体
- apps/web/lib/publication.ts
- apps/web/lib/publication-watch-sql.mjs
- apps/web/lib/work-publish-qualification.ts
- apps/web/lib/formal-publication-chain.ts
- apps/web/app/api/works/published/route.ts
- apps/web/app/api/public/works/route.ts
- apps/web/app/api/public/works/[id]/route.ts
- apps/web/app/api/public/works/[id]/program/route.ts
- apps/web/app/api/public/works/[id]/related/route.ts
- apps/web/app/api/public/works/[id]/share/route.ts
- apps/web/app/api/public/works/[id]/eligibility/route.ts
- apps/web/app/api/works/media/[assetId]/route.ts

### 观看进度与迁移
- apps/web/app/api/watch/sessions/route.ts
- supabase/migrations/202610280950_watch_sessions.sql
- supabase/migrations/202611020900_kad1_watch_revision_isolation.sql

### 测试与历史验证
- tests/unit/mab-m5-public-consumers.test.ts
- tests/unit/mab-m5-publication-atomic.test.ts
- tests/unit/watch-studio-content.test.ts
- tests/data-production/publication-watch-schema-fallback.test.mjs
- tests/e2e/mab-m5-watch-revalidation.spec.ts
- tests/e2e/mab-m5-public-consumers.spec.ts
- scripts/test-st09-editorial-publish-watch-isolation.mjs
- scripts/test-watch.mjs
- tasks/results/MAB/evidence/m5-watch-eligibility/verify-5m.json

### PDW设计继承
- tasks/implementation/PDW/PDW-00_全平台统一体验底座设计补强正式入口_V0.1.md
- tasks/implementation/PDW/PDW-01_HOME_CEI工程衔接入口与审查报告_V0.1.md
- tasks/implementation/PDW/PDW-02_Studio工作空间重构正式入口_V0.1.md
- tasks/implementation/PDW/PDW-03_EXP完整探索体验设计与真实主题双组件验证正式入口_V0.1.md
- tasks/implementation/PDW/PDW-03_R6探索导演设计工程映射与R7五层交付自检报告_V0.1.md
- tasks/implementation/PDW/PDW-04_Admin完整治理工作面设计正式入口_V0.1.md
- tasks/implementation/PDW/PDW-04_R7五层交付自检与正式收口报告_V0.1.md
- tasks/implementation/PDW/PDW-05_个人空间完整产品体验与数据架构规划正式入口_V0.1.md
- tasks/implementation/PDW/PDW-05_R4_设计成果整合与设计—工程映射及依赖清单_V0.1.md
- tasks/implementation/PDW/PDW-05_R5_最终交付自检与正式收口报告_V0.1.md
- tasks/implementation/PDW/prototypes/墨痕_PDW-05_全平台整合原型_V1.1.html

---

**R0最终状态：R0_COMPLETE / OWNER_REVIEW_REQUIRED。**  
本报告是现状与继承基线，不是WATCH产品设计定稿，也不是M5工程变更授权。
