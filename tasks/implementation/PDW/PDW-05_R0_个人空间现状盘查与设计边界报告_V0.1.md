# 墨痕 PDW-05｜R0 个人空间现状盘查与设计边界报告

> 文档版本：V0.1  
> 核验日期：2026-11-30  
> 仓库：xiezuojie03-web/mohen-agent-2.0  
> 分支：main  
> 核验HEAD：e1341bbac0da4b6a8b4a4f9066624f864ee1db77  
> 唯一施工计划：tasks/implementation/MAB/PLAN.md V1.19 §6  
> 阶段状态：R0_COMPLETE_WITH_LIMITATIONS / OWNER_REVIEW_PENDING  
> 工作包状态：PDW-05_IN_PROGRESS（仅R0）；后续设计、原型和工程映射均未启动  
> 执行边界：只读盘查与文档交付；未修改生产代码、API、Schema、RLS、权限、Agent Runtime、D/L/G、Runner/Registry、CI、部署或生产数据。

---

## 0. 结论摘要

R0已完成PDW-05启动前置核验、PDW-00—04设计继承盘查、个人空间相关工程代码与数据对象的定向盘查，以及设计边界和风险登记。

**核心结论：当前main尚未形成可确认的个人空间正式页面和完整个人数据产品。** 当前已有可复用的账户身份、角色、会话、Studio项目与私有研究资产、EXP探索会话、正式作品/修订、WATCH消费入口、通知读取等局部能力；但这些能力分散在不同模块，尚未形成统一的个人空间入口、个人活动总览、收藏/关注、阅读进度、个人兴趣组织、数据导出/删除和Agent授权管理体验。

因此，PDW-05的重点不是再造一套用户、项目、作品或知识资产系统，而是研究如何在既有对象和权限边界上建立一个个人可理解、可管理、可继续使用的体验层，并补足真实缺失的个人行为沉淀能力。

**R0不提出最终页面结构、数据模型或原型方案。** 以下产品方向仅用于划定下一阶段研究范围，不构成Owner已批准的设计。

## 1. 权威基线与读取记录

### 1.1 施工计划与当前执行位置

| 文件 | main Blob SHA | 核验结果与用途 |
|---|---|---|
| tasks/implementation/MAB/PLAN.md | ba772c17d3a107ef151ddcf8c537bc32a622de9c | V1.19；§6规定PDW-00→05唯一顺序、五层交付、阶段A/B/C门禁及PDW-05个人资料与资产空间定位 |
| CURRENT.md | e1f6ff5bb42fe6f7c1bd6ac7a1c533d7a831bfe6 | 已读取；存在旧状态文字与后部最终关闭回执并存的问题，详见§1.3 |
| tasks/implementation/MAB/progress.md | 0000edfbb5a5825a8c6449bb28d434454580753e | 已读取最新追加记录；PDW-04 R7正式关闭记录存在 |
| AGENTS.md | 4b3c789a52f9606bff81784c7e9aa118d200d97b | 已读取仓库读取顺序、CURRENT/progress职责与文档同步规则；文件顶部仍写PLAN V1.11，属于过时版本引用 |

### 1.2 PDW-00—04正式设计基线

| 工作包 | 正式入口/报告 | main Blob SHA | 本次继承结论 |
|---|---|---|---|
| PDW-00 全局底座 | tasks/implementation/PDW/PDW-00_全平台统一体验底座设计补强正式入口_V0.1.md | 6a7d81f45c8b31e2eedbfcd23e3c2304c537abf3 | V0.9；已签收。全局墨痕、导航、视觉Token、三状态轴、Context Envelope、隐私/授权边界均为强制继承 |
| PDW-01 HOME | tasks/implementation/PDW/PDW-01_HOME_CEI工程衔接入口与审查报告_V0.1.md | 5e9fc3d0cf07734751d689bb90d54283a62da588 | V1.5；已关闭。HOME是发现入口，个人空间不能复制其策展发现职责 |
| PDW-02 Studio | tasks/implementation/PDW/PDW-02_Studio工作空间重构正式入口_V0.1.md | d56683fae964e80aadcb9b4e6d8e6c16b2fa71a7 | V1.1；已关闭。Studio是正式研究与创作入口，项目、资产、作品修订须复用其既有身份 |
| PDW-03 EXP | tasks/implementation/PDW/PDW-03_EXP完整探索体验设计与真实主题双组件验证正式入口_V0.1.md | f8c27ff3402e8149b42f1b8e280e11e28da48eeb | 已关闭；探索舞台与发现关系属于EXP职责，个人空间承接可继续的个人记录，不替代EXP |
| PDW-04 Admin | tasks/implementation/PDW/PDW-04_Admin完整治理工作面设计正式入口_V0.1.md | 841610e20373b23a7762ec84bdbd3e26e6ea4a0e | §21明确R7正式关闭；Admin是平台治理工作面，不是个人空间 |
| PDW-04 R6 | tasks/implementation/PDW/PDW-04_R6_Admin设计工程映射与技术差距审查报告_V0.1.md | 476cb6151c5ac6b70b58ee8d200ac416737d7804 | 真实工程能力与治理缺口映射；特别用于确认用户/项目/私有资产访问边界 |
| PDW-04 R7 | tasks/implementation/PDW/PDW-04_R7五层交付自检与正式收口报告_V0.1.md | e33d7ae71d9a94905205ac198fc492fff2431511 | 五层交付完成；浏览器NOT_TESTED；生产Admin工程未启动 |

### 1.3 状态冲突与证据优先级

本轮确认：
- 最新main提交列表的HEAD为 e1341bbac0da4b6a8b4a4f9066624f864ee1db77；该提交仅修改PDW-04 R5报告，保留历史预签收状态记录。
- PDW-04正式入口§21及R7报告明确记录PDW-04已正式关闭。
- progress.md末尾存在PDW-04 R7正式关闭回执。
- CURRENT.md顶部和较早章节仍残留R5审核中、R6/R7未完成等旧文字；文件后部另有PDW-04关闭状态。CURRENT因此存在同一文件内部状态冲突。
- AGENTS.md仍写PLAN V1.11，而当前唯一计划是V1.19。

本报告以PLAN V1.19、PDW-04入口§21、R7报告和progress末尾关闭回执作为PDW-04实际关闭依据；不以CURRENT旧段落或AGENTS旧版本号否定已完成事实。CURRENT.md中的PDW-04当前状态和下一步任务已按最终关闭回执校正，并更新为PDW-05 R0等待Owner审核；历史执行记录与M5当前阻断未重写。AGENTS.md的V1.11旧版本引用本轮仅登记为文档治理遗留，不作仓库级规则修改。

### 1.4 PLAN对PDW-05的正式要求

PLAN V1.19 §6规定：
- PDW-05依赖PDW-04 CLOSED / OWNER_APPROVED；当前依赖已满足。
- 个人空间属于个人资料与资产空间，不采用双组件作为主要组织形式，但必须继承全局墨痕组件。
- 个人空间必须明确个人数据、隐私和授权边界。
- PDW-05需完成个人探索、收藏、笔记、项目、作品、偏好和隐私控制等完整体验及其数据/权限映射。
- 每个工作包均须完成五层交付：设计规范、组件与行为契约、设计—工程映射、可操作HTML原型、工程实施与验收准备。
- 原型为唯一视觉/交互原型交付物；模拟数据和操作必须明确标记。
- 阶段A期间不得启动新页面/业务代码施工。PDW-00至05全部逐包签收后才可进入阶段B；阶段C还须Owner签署统一工程实施基线并另行明确授权。

## 2. PDW-00—04产品架构继承关系

### 2.1 全局底座与全局墨痕

PDW-00明确：
- 墨痕是全平台唯一智能服务主体；个人空间不新增独立Agent，不复制一个个人中心聊天机器人。
- 个人空间应被纳入全局墨痕服务范围；其服务重点是帮助用户整理和发现个人探索、收藏、笔记、项目、作品及兴趣之间的联系。
- Agent只能使用当前用户、角色、项目、consumer、purpose、scope、action、rights和资格允许的最小上下文。
- Context Envelope是跨页最小交接协议，不是权限Token；目标服务端必须重新核验身份、ACL、用途、范围、权利、资格和撤权状态。
- 不传递完整私聊历史、未授权项目正文、个人空间全量数据、凭据或未经许可的原件字节。
- 不以点击、停留、滚动和浏览顺序推断永久兴趣画像；个人空间中的整理和推荐优先依据用户主动收藏、笔记和明确偏好。
- 个人空间通过用户头像/账户菜单进入，不加入HOME、EXP、Studio、WATCH四个主要工作面主导航。

**PDW-05必须继承：** 单一墨痕身份、全局上下文和隐私规范、低打扰与用户控制、账户入口归属、已签收视觉Token和全局父壳。个人空间不另造Agent状态语义，也不把用户全部数据默认开放给Agent。

### 2.2 HOME

HOME承担策展发现与内容入口。个人空间可为用户保存的发现提供返回来源、原焦点或继续探索的入口，但不能复制HOME的内容策展流，也不能把首页推荐简单搬进个人空间。

### 2.3 EXP

EXP负责探索过程、证据回查、关系发现和探索路径。个人空间可承接用户主动保存的探索会话、发现线索或后续继续入口；不能把EXP降格为收藏夹，也不能在个人空间内重新实现探索导演、证据舞台和关系发现流程。

### 2.4 Studio

Studio是正式创作生产入口，具有“委托—研究—认识—创作—交付”五阶段和U0—U4人工决策关口。个人空间可以展示用户有权访问的项目、项目进度和作品入口，但不能建立第二套项目系统、平行创作流程或替代Studio的作品修订管理。

Studio现有研究资产合同包含13类资产类型，其中包括research_brief、source_anchor、reading_note、evidence_note、spacetime_candidate、relation_hypothesis、humanistic_insight、research_collection、director_plan、media_selection、work_revision、citation_snapshot、consented_feedback。它们属于Studio项目内的研究/创作资产，不应直接等同于个人收藏、跨项目笔记或正式知识资产。

### 2.5 WATCH

WATCH是正式发布作品的观看/阅读/聆听/互动体验。个人空间可以承接用户主动保存的作品、最近消费位置或阅读进度，但WATCH仍负责实际消费舞台、媒体权利和逐请求资格核验。个人空间不得绕过WATCH发布修订、资格、权利和consumer规则。

### 2.6 Admin

Admin负责作品治理、知识资产治理、用户与平台治理。个人空间是当前用户自己的活动与资料空间，不是缩小版Admin：
- 不提供平台用户管理、全平台治理队列或跨用户私有数据目录；
- 不显示平台审核材料或未授权的他人私有项目；
- 用户自己的作品状态可以展示，但治理裁决、专业Gate和发布审核仍归Admin及其独立责任链。

### 2.7 Login / 注册与身份

身份体系负责认证和服务端主体识别；个人空间负责登录后的个人体验与数据管理。账户身份、角色权限、个人偏好、作品作者身份和平台治理责任必须分别表达，不得把Owner、Creator、Reviewer、Operator混为同一种用户身份。

## 3. 个人空间相关工程实现盘查

### 3.1 用户身份、登录与账户信息

| 能力 | 实际代码证据 | 状态 | 盘查结论 |
|---|---|---|---|
| 用户身份与角色 | apps/web/lib/auth.ts；apps/web/lib/session.ts | PARTIAL / CODE_PRESENT | 账户包含user_id、email、username、roles、status；角色为member、creator、operator、reviewer；没有在本轮证据中发现owner作为普通账户角色 |
| 登录 | apps/web/app/api/auth/login/route.ts | CODE_PRESENT | 邮箱/密码校验，返回用户基础资料与角色，签发httpOnly会话Cookie |
| 注册 | apps/web/app/api/auth/register/route.ts | CODE_PRESENT | 支持环境配置的open/invite/closed注册模式；Owner首次开通有额外凭据路径 |
| 当前用户读取 | apps/web/app/api/auth/me/route.ts；apps/web/app/api/session/me/route.ts | CODE_PRESENT | 只读当前登录身份、邮箱、用户名和角色；未见个人资料编辑能力 |
| 退出登录 | apps/web/app/api/auth/logout/route.ts | CODE_PRESENT | 清除Cookie；revocable sessions启用时先记录撤销 |
| 密码安全 | apps/web/lib/auth.ts；apps/web/app/api/auth/password-setup/route.ts | PARTIAL / CODE_PRESENT | scrypt盐+哈希；会话签名；密码设置入口仅受保护Preview条件限制；未定位到完整用户自助密码管理工作面 |
| 会话撤销 | apps/web/lib/auth.ts；control.web_session_revocations相关查询 | PARTIAL / STATIC_UNVERIFIED | 存在可撤销会话机制，但依赖开关和数据库环境；未执行真实会话撤销测试 |

**注册策略注意事项：** auth.ts顶部注释仍称“注册改为邀请制”，但register路由实际读取MOHEN_REGISTRATION_MODE，默认值为open；只有配置为invite/其他非open模式时才要求邀请码。该处注释与代码行为不一致，R0不作策略修改，后续工程映射需核对部署配置和Owner当前注册裁决。

### 3.2 用户资料与个人偏好

| 能力 | 代码证据 | 状态 | 结论 |
|---|---|---|---|
| 个人资料读取 | /api/auth/me、/api/session/me | PARTIAL | 只提供身份、邮箱、用户名、角色 |
| 个人资料编辑 | 定向检查上述账户API及GlobalNav账户菜单 | NOT_FOUND_IN_CHECKED_SCOPE | 未发现用户名/头像/简介/地区等自助编辑入口 |
| 兴趣偏好 | 定向检查PDW-00隐私规范、账户入口和相关API | NOT_FOUND_IN_CHECKED_SCOPE | 未发现可由用户主动维护的兴趣主题、地区/时代偏好或推荐设置 |
| 隐私与Agent授权偏好 | PDW-00定义原则；当前账户/导航源码 | DESIGN_ONLY / NOT_VERIFIED | 设计原则存在，个人空间内的可视化授权控制未定位 |

### 3.3 用户作品、项目与创作资产

| 能力 | 代码/数据证据 | 状态 | 结论 |
|---|---|---|---|
| Studio项目 | apps/web/app/api/studio/projects/route.ts；supabase/migrations/20261102105810_mab_studio_assets.sql | CODE_PRESENT / STATIC_UNVERIFIED | studio.projects含owner_user_id、project_title、research_scope、lifecycle_status；支持登录用户列出/创建/改名项目 |
| 项目私有资产 | apps/web/app/api/studio/assets/route.ts；studio.asset_heads、studio.asset_revisions | CODE_PRESENT / STATIC_UNVERIFIED | 支持项目范围内资产列表、检索、修订历史、来源/依赖、使用事件；私有响应no-store |
| 资产修订 | 同上迁移与API | CODE_PRESENT | 13类资产；修订不可变；通过revision、idempotency_key、source_refs、dependency_refs、rights_by_action等字段记录内容与关系 |
| 作品修订 | supabase/migrations/202610280900_publication_work_revisions.sql；PDW-04 R6报告 | CODE_PRESENT / STATIC_UNVERIFIED | publication.works、work_revisions、published_pointers分离；发布指针指向精确修订 |
| 用户个人作品总览 | 定向检查GlobalNav、WATCH、Admin及Studio相关入口 | NOT_FOUND_IN_CHECKED_SCOPE | 未发现统一的“我的作品”个人视图；作品数据分散在Studio/Admin/WATCH责任链 |
| 用户自助删除/归档项目 | Studio项目API与已读取迁移 | PARTIAL | projects有ACTIVE/ARCHIVED生命周期字段；当前列出的项目路由支持创建、列出、改名，未在已读路由中发现归档/删除操作 |

**重要边界：** Studio项目、13类项目资产和publication作品修订是现有业务真源。个人空间只能通过授权读模型引用这些对象，不能复制一份个人项目库、作品正文库或资产正文库。

### 3.4 收藏、关注、稍后阅读与个人知识组织

| 能力 | 盘查范围 | 状态 | 结论 |
|---|---|---|---|
| 收藏作品/知识/地点/人物 | GlobalNav、WATCH、EXP及已读相关API | NOT_FOUND_IN_CHECKED_SCOPE | 未发现可确认的统一收藏对象或收藏API |
| 关注人物/地点/主题/作者 | 同上 | NOT_FOUND_IN_CHECKED_SCOPE | 未发现关注关系或管理入口 |
| 稍后阅读 | WATCH组件与已读API | NOT_FOUND_IN_CHECKED_SCOPE | 未发现独立稍后阅读能力 |
| 个人笔记 | Studio资产类型与个人空间范围 | PARTIAL / NOT_EQUIVALENT | reading_note/evidence_note存在，但属于Studio项目研究资产，不等同个人跨场景笔记 |
| 个人收藏夹/专题集 | Studio research_collection | PARTIAL / NOT_EQUIVALENT | 项目内研究集合存在，不等同个人级跨模块收藏集合 |
| 个人兴趣脉络 | PDW-00原则与当前代码 | DESIGN_ONLY | 有设计方向，没有可确认的生产个人兴趣组织能力 |

### 3.5 WATCH阅读与消费记录

代码：apps/web/app/watch/WatchGallery.tsx；apps/web/app/api/works/published/route.ts。

- WATCH读取当前符合消费资格的已发布作品。
- WatchGallery在组件内维护selected、current、playing等状态，按章节计算当前阅读/观看进度并呈现进度条。
- 组件会重新读取发布目录，核验当前精确作品修订是否仍可消费。
- 本次读取到的WATCH组件未发现将current/playing或章节进度写入个人账户的请求；未发现个人历史、跨会话续读或稍后阅读列表。
- 不能据此断言全仓库绝无其他消费事件；本轮结论限定为已检查的WATCH页面和已读取API。

状态：当前消费体验CODE_PRESENT；个人持久化阅读进度NOT_FOUND_IN_CHECKED_SCOPE；真实服务端消费资格和撤权运行NOT_VERIFIED。

### 3.6 EXP探索记录与发现线索

代码：
- apps/web/app/explore/ExploreWorkbench.tsx
- apps/web/app/api/explore/sessions/route.ts
- apps/web/app/api/explore/sessions/[id]/route.ts
- apps/web/app/api/explore/sessions/[id]/query/route.ts

已确认：
- 登录用户可创建探索会话，记录owner_user_id、intent、origin_snapshot。
- 单个会话可读取，并支持修改title、archived状态。
- 会话读取通过canAccess检查对象归属/访问权。
- ExploreWorkbench在前端持有sessionId和当前问答状态；query路由调用runResearch并返回decision、degraded和research_leads。
- 本轮已读接口中未发现个人探索会话列表API、探索路径/分支完整恢复API或显式的“保存为个人发现”接口。
- query路由返回研究结果不等于这些结果已经作为可恢复的个人知识记录持久化。

状态：探索会话壳持久化CODE_PRESENT / STATIC_UNVERIFIED；完整探索路径与个人发现沉淀NOT_FOUND_IN_CHECKED_SCOPE；真实RLS和跨用户拒绝未运行验证。

### 3.7 Agent交互记录与可持续上下文

- PDW-00已有全局Context Envelope、最小授权上下文、用户控制和隐私边界设计。
- PDW-03 R6已指出当前EXP工作面只在本地维护部分会话状态，完整焦点/路径/分支持久化缺口仍存在。
- 本轮检查到的全局导航、EXP问答和认证接口不足以证明已存在跨模块统一Agent个人记忆、个人对话归档或用户可管理的长期兴趣画像。
- 不应把Agent运行日志、Provider Receipt、研究任务日志自动当作用户个人笔记或私人聊天历史。

状态：全局设计原则DESIGN_PRESENT；个人Agent上下文管理体验与持久化NOT_VERIFIED / NOT_FOUND_IN_CHECKED_SCOPE。

### 3.8 通知与待处理事项

代码：
- apps/web/app/components/GlobalNav.tsx
- apps/web/app/api/notifications/route.ts

已确认：
- GlobalNav有通知入口。
- GET /api/notifications读取public.notifications，最多返回50条。
- API注释明确当前没有通知产生源，诚实返回空列表。
- 本轮未发现通知生成、已读回写、通知偏好和个人任务收件箱完整闭环。
- Studio项目/研究任务、Admin治理队列和Agent任务回执属于不同业务对象，不能未经设计直接混成一个个人待办列表。

状态：通知读取UI/API PARTIAL；通知生产与管理NOT_FOUND_IN_CHECKED_SCOPE；统一个人待办NOT_DESIGNED。

### 3.9 数据导出、删除与隐私控制

本轮检查了账户身份API、Studio项目/资产API、EXP会话API、WATCH组件、PDW-00隐私约束和已读Studio迁移。

| 能力 | 状态 | 证据边界 |
|---|---|---|
| 个人资料导出 | NOT_FOUND_IN_CHECKED_SCOPE | 未发现账户级导出接口 |
| 个人数据导出 | NOT_FOUND_IN_CHECKED_SCOPE | 未发现跨项目/跨模块个人数据打包与导出入口 |
| 账户注销/删除 | NOT_FOUND_IN_CHECKED_SCOPE | 未发现自助注销接口；users与资产外键存在保护性约束 |
| 个人记录删除 | PARTIAL / NOT_VERIFIED | EXP会话支持归档，但未定位删除；Studio资产修订不可变，不应直接物理删除 |
| Agent数据访问授权 | DESIGN_ONLY | PDW-00已有原则；当前没有个人空间授权面板证据 |
| 数据访问/使用透明度 | PARTIAL | Studio资产use_events等局部记录存在，不等于个人数据访问审计总览 |
| 账户安全管理 | PARTIAL | 登录/退出/会话撤销和受保护Preview密码设置存在；用户自助安全中心未定位 |

**风险提示：** 用户删除请求不能简单映射为物理删除。正式作品、知识资产、来源证据、不可变修订、审计记录和法定义务可能具有不同保留要求；后续必须按对象类型、权利、依赖和平台治理责任分别设计导出、隐藏、归档、撤回与删除语义。

### 3.10 Admin与平台治理数据边界

PDW-04 R6/R7确认：
- 当前Admin存在用户列表、账号启停、角色变更API及局部治理能力；目标八工作区与统一治理对象仍有工程缺口。
- Operator不是自动获得全部用户私有项目数据的授权。
- Studio私有资产检查器仅访问当前账号有权访问的项目资产；不能推导为平台级跨用户私有资料目录。
- Reviewer作品发布审核与专业G0—G5资格分离；Owner是产品/项目责任主体，不新增为普通账户角色。
- 治理任务、审核决定、Gate记录和Audit记录属于平台治理证据，不属于普通用户可任意编辑或删除的个人内容。

## 4. 工程能力状态汇总

| 能力域 | 当前结论 | 主要依据 |
|---|---|---|
| 登录/注册/会话 | PARTIAL / CODE_PRESENT | auth.ts、login/register/me/logout、session |
| 个人资料/偏好 | NOT_FOUND_IN_CHECKED_SCOPE | 仅身份读取；未定位资料编辑与偏好管理 |
| 用户作品/项目 | PARTIAL / CODE_PRESENT | publication与studio项目/修订体系已存在，缺统一个人视图 |
| 项目内研究资产 | CODE_PRESENT / STATIC_UNVERIFIED | studio.assets API与迁移 |
| 收藏/关注/稍后阅读 | NOT_FOUND_IN_CHECKED_SCOPE | 已读页面与API未发现 |
| WATCH消费进度 | SESSION_LOCAL_ONLY（已读组件范围） | WatchGallery当前章节状态未见账户持久化 |
| EXP会话 | PARTIAL / CODE_PRESENT | 会话创建/读取/重命名/归档；完整路径沉淀未证实 |
| 个人笔记/知识组织 | PARTIAL / NOT_EQUIVALENT | 项目内reading_note、research_collection不等同个人空间能力 |
| Agent个人上下文 | DESIGN_ONLY / NOT_VERIFIED | PDW-00原则存在，个人记忆/授权控制未证实 |
| 通知 | PARTIAL | 读取接口存在，当前无产生源 |
| 个人待办 | NOT_DESIGNED | 不同模块任务尚未统一 |
| 导出/删除/隐私控制 | NOT_FOUND_IN_CHECKED_SCOPE / PARTIAL | 缺个人自助管理入口；现有对象有不同保留约束 |
| Admin治理记录 | CODE_PRESENT / PARTIAL | 归平台治理，不属于个人可任意管理内容 |

以上“未发现”均指本轮明确列出的源码与API范围；由于本轮未取得完整仓库文件树和代码搜索索引的可靠结果，不将定向路径未命中提升为全仓库绝对不存在。

## 5. 个人空间现状的核心问题与风险

### 5.1 产品缺位

1. 当前没有确认的个人空间正式路由，GlobalNav账户菜单只显示用户邮箱/角色、Admin入口和退出登录；未提供“我的墨痕”或个人空间入口。
2. 个人资料、项目、作品、探索会话、通知分散在不同页面与API，用户缺少统一的个人活动视角。
3. 用户在EXP、WATCH、Studio中发生的体验尚未形成完整、连续、可由用户控制的个人沉淀机制。

### 5.2 数据孤立与重复建设风险

1. Studio项目/资产与EXP会话、WATCH消费状态、作品发布修订属于不同对象和生命周期，不能用一张“个人收藏表”覆盖。
2. 项目内reading_note、research_collection不等于跨模块个人笔记和收藏。
3. 正式作品、知识资产、个人记录和治理记录必须保持身份分离，并通过引用/关联连接。
4. 如果个人空间重新复制作品正文、知识资产正文或Studio项目，将制造双真源、修订分叉和权限不一致。

### 5.3 隐私与Agent风险

1. 全局Agent入口不意味着自动拥有个人空间全量访问权。
2. 用户行为轨迹不能自动变成永久兴趣画像；偏好应有明确来源、可见性和用户控制。
3. 用户主动保存、Agent建议保存、系统自动记录必须区分来源与授权。
4. 用户删除/导出与不可变作品修订、知识资产、证据、使用事件和治理审计之间存在保留冲突。
5. 跨角色运营和单人运营不应扩大Operator对其他用户私有资料的默认读取范围。

### 5.4 长期使用价值风险

若只把个人空间做成账户设置、项目清单和收藏列表，它会成为低频后台；若要求用户手动维护复杂知识图谱，又会增加持续使用负担。下一阶段必须围绕“回到一次体验、继续一条探索、重新找到一个发现、延续一项创作”建立用户价值，而不是堆积管理菜单。

## 6. 个人空间建议方向（仅作为R0输入，不是最终设计）

建议把个人空间定位为：**用户在墨痕中的个人历史文化体验与活动沉淀空间。**

它的长期价值应是：
- 用户能重新找到自己主动保存、阅读、探索和创作过的内容；
- 用户能从过去的体验回到原始内容、原焦点、证据或项目继续行动；
- 用户能逐渐整理出自己的兴趣脉络，但不被迫进行复杂知识管理；
- 墨痕能在明确授权下发现个人记录之间的关联，并把关联转化为可选择的下一步发现；
- 用户能清楚辨认个人私有内容、公开作品、正式知识资产和平台治理记录。

这一方向必须遵循“体验沉淀—关联发现—继续行动”的价值链。具体页面组织、数据对象、交互和Agent能力留待Owner审核R0后再研究。

## 7. 后续阶段任务建议与依赖

以下为建议顺序；具体阶段编号与正式交付名称必须在Owner授权后再次对照PLAN和本工作包正式入口，不得擅自把建议编号写成PLAN正式阶段。

| 建议阶段 | 任务 | 关键输入 | 阶段门 |
|---|---|---|---|
| 下一阶段 | 个人空间产品体验架构与用户旅程 | R0签收、PDW-00—04继承约束、Owner决策 | 完成定位、用户价值、核心旅程、信息架构边界后提交审核 |
| 后续 | 个人数据对象、关系、生命周期与权限架构 | 已确认体验架构、现有项目/作品/资产/EXP/观看数据合同 | 形成不重复建库的数据映射和隐私/保留策略 |
| 后续 | 关键交互与状态契约 | 体验架构与数据架构 | 完成核心路径、异常、授权、撤回、空态与失败行为 |
| 后续 | 完整HTML交互原型 | 前述设计自检通过 | Owner实际体验审核；签收前不得进入工程映射 |
| 原型签收后 | 设计—工程映射与差距审查 | Owner签收的唯一HTML原型 | 只做工程准备，不修改生产代码 |
| 最后 | 五层整合、自检与PDW-05正式收口 | 全部阶段交付 | 完成PLAN §6.1.1五层交付；Owner逐包签收 |

**阶段B与阶段C不属于PDW-05后续子阶段。** 它们仍严格服从PLAN V1.19 §6.1.2：PDW-00至PDW-05全部完成并逐包签收后，才进入阶段B；阶段B完成且Owner签署统一实施基线、另行授权后，才进入阶段C。

## 8. Owner决策事项与执行方责任

### 8.1 R0审核时需要Owner确认的事项

本阶段没有需要Owner即时裁决的工程问题。以下是下一阶段体验架构可能需要确认的产品边界，先登记，不要求在R0报告审核时一次性全部决定：

1. **个人空间的默认隐私边界：** 是否以“默认仅自己可见”为基线；哪些内容允许用户逐项或按集合公开分享。
2. **个人记录的形成方式：** 哪些行为只作为可清除的活动历史，哪些需要用户主动保存后才成为长期个人记录；Agent建议保存是否必须经用户确认。
3. **兴趣脉络与Agent长期上下文：** 是否允许用户显式开启长期偏好/兴趣记忆；用户如何查看、修订、暂停和撤回授权。
4. **社交关系范围：** 是否纳入关注作者/人物/地点/主题、用户间关注或分享；如纳入，哪些属于本工作包，哪些应延后。
5. **数据导出与删除原则：** 用户可导出哪些对象；个人记录、项目资产、正式作品、知识资产和治理审计分别适用什么归档、撤回、删除或保留规则。

这些问题不代表系统应立即新增上述功能。下一阶段应先根据用户价值、现有能力和安全代价筛选，再向Owner提交少量必要决策。

### 8.2 无需Owner逐项决策、由执行方负责

- 现有代码与数据对象的复用/不复用映射；
- 账户身份、角色、个人数据、正式作品、知识资产和治理记录的技术边界；
- 数据对象的稳定ID、版本引用、关联方式和幂等策略建议；
- 现有RLS、API和数据库迁移的代码级审查与差距记录；
- 页面状态、空态、异常、恢复、响应式和可访问性契约；
- Agent工具调用、上下文最小化、授权校验和拒绝行为的技术映射；
- 导出/删除对不可变修订、来源证据和审计记录的影响分析；
- 设计文档与HTML原型的静态一致性自检；
- 所有未运行项目如实标记NOT_RUN，不把静态检查冒充运行PASS。

## 9. 本轮读取的关键工程文件与Blob SHA

### 9.1 身份、账户与全局入口

| 文件 | Blob SHA |
|---|---|
| apps/web/lib/auth.ts | 1d774d82cbe3fd8919125783f417d4663281b5f8 |
| apps/web/lib/session.ts | abecfa1bef76245add5c7f6d3721de6f92a04e73 |
| apps/web/app/api/auth/login/route.ts | 26028d85a86c432146136206c6c378d3e6727c1c |
| apps/web/app/api/auth/register/route.ts | db6357b20d3189bafbb3c9ed8915152c767f417c |
| apps/web/app/api/auth/me/route.ts | e9835467ec32c895a3d946ef959d8ab912f10069 |
| apps/web/app/api/auth/logout/route.ts | c745d8fac0a03fdb9d7eadb6285efa2bf83873c0 |
| apps/web/app/api/auth/password-setup/route.ts | 8b2c85fef3ff5bdd3448210982f3f6bb7734800b |
| apps/web/app/api/session/me/route.ts | 582bbe2d9667228ad78c7e315c6c99f21b69b112 |
| apps/web/app/components/GlobalNav.tsx | 758c0fb9f25c8f2807a1ff26290095f2aa64d6a5 |

### 9.2 Studio、EXP、WATCH与通知

| 文件 | Blob SHA |
|---|---|
| apps/web/app/api/studio/projects/route.ts | fce4a26173e52de66e541057a7b6666435311e27 |
| apps/web/app/api/studio/assets/route.ts | 3e2720d3648262b4fb322f1cfd5ffd7c409220b8 |
| supabase/migrations/20261102105810_mab_studio_assets.sql | 09dff5192c36fee5648c5006c923f428f3e0fac3 |
| supabase/migrations/202610280900_publication_work_revisions.sql | f0397b2f231eee90c0ed8c3c2a5b3680817653e7 |
| apps/web/app/explore/ExploreWorkbench.tsx | eb903e1d504b58fc5b515176457a23855a5a8cec |
| apps/web/app/api/explore/sessions/route.ts | ab46bbd67dcfcf750a37abbbdba7eb7e8b89e89a |
| apps/web/app/api/explore/sessions/[id]/route.ts | 93aeb110d34dd9fa3ae2ef5be609b86ab1290b1f |
| apps/web/app/api/explore/sessions/[id]/query/route.ts | 2420f3775496ce55b9d54936f1f47c49137602cf |
| apps/web/app/watch/WatchGallery.tsx | a5853538b903944f3eb6a584936cf5b08b857c60 |
| apps/web/app/api/works/published/route.ts | 4c5414668941eb72b46f055442211ff4c46e1908 |
| apps/web/app/api/notifications/route.ts | a05823b58c050aa1bd18e897a8b5efcec0a6d834 |

## 10. 自检、限制与正式停止

### 10.1 R0自检

| 检查项 | 结果 | 说明 |
|---|---|---|
| PLAN V1.19与PDW-05任务定义 | PASS | 已核验§6、§6.1.1、§6.1.2及PDW-05适配要求 |
| PDW-00—04继承入口 | PASS_WITH_LIMITATIONS | 正式入口与关键交付已读取；未重做已签收工作包研究 |
| PDW-04关闭状态 | PASS | 入口§21、R7报告、progress末尾记录一致 |
| 个人空间相关源码 | PASS_WITH_LIMITATIONS | 已读取身份、账户、Studio、EXP、WATCH、通知关键路径 |
| 数据库/RLS实际运行 | NOT_RUN / NOT_VERIFIED | 仅静态读取迁移与代码；未连接数据库或运行权限测试 |
| 全仓库绝对不存在性判断 | NOT_VERIFIED | GitHub代码搜索索引未返回可用结果，未取得完整文件树；所有NOT_FOUND均限定为已检查范围 |
| 浏览器/多视口 | NOT_RUN | R0不制作原型，也不执行浏览器验收 |
| 生产工程变更 | NONE | 未修改生产代码、API、Schema、RLS、权限、Agent Runtime或生产数据 |

### 10.2 需要保留的限制

1. 本轮未连接Supabase数据库；迁移文件存在不等于云端数据库已应用，RLS策略源码不等于运行权限通过。
2. 本轮未执行真实浏览器、API正反向权限测试、数据导出/删除或跨用户隔离测试。
3. 未取得可靠的完整仓库文件树与代码搜索索引，因此不能把定向路径未命中写成全仓库不存在。
4. 未读取所有历史专项资料；仅使用PDW-00—04正式入口及与个人空间直接相关的工程路径。未签收CEI研究不作为正式基线。
5. R0未形成最终个人空间信息架构、数据模型、权限方案、页面设计或HTML原型。

### 10.3 正式停止声明

**R0完成后立即停止。**

当前状态：

- R0：COMPLETE_WITH_LIMITATIONS / SELF_CHECK_PASS_WITH_LIMITATIONS / OWNER_REVIEW_PENDING
- PDW-05产品体验架构：NOT_STARTED
- 个人数据与知识组织架构：NOT_STARTED
- 关键交互与HTML原型：NOT_STARTED
- 原型Owner签收：NOT_APPLICABLE
- 设计—工程映射：NOT_STARTED
- 阶段B：NOT_STARTED
- 阶段C：NOT_AUTHORIZED

本轮只完成R0盘查和文档同步。未经Owner审核与下一阶段明确授权，不得启动后续设计、原型、工程映射或生产施工。


## 11. R0提交记录与回读要求

| 交付项 | 路径 | 提交SHA |
|---|---|---|
| R0盘查报告 | tasks/implementation/PDW/PDW-05_R0_个人空间现状盘查与设计边界报告_V0.1.md | 9d13b0a451a36c8d968b868aba5ea712441c80e9（初始创建；本报告随后补充本节） |
| PDW-05正式入口 | tasks/implementation/PDW/PDW-05_个人空间完整产品体验与数据架构规划正式入口_V0.1.md | 9dd7f0dc033c0b226aeb5eb2b808ff304ab388d4 |
| CURRENT状态同步 | CURRENT.md | 0528b6080fc0611906aff39f584e2789e6b861ee |
| progress证据追加 | tasks/implementation/MAB/progress.md | 7756eb97936399027430d89436d54425a700ffd3 |

本报告本次更新提交后，须从main回读本报告、正式入口、CURRENT和progress，核对路径、状态、提交记录与R0停止声明。最终HEAD以提交与回读核验报告为准。
