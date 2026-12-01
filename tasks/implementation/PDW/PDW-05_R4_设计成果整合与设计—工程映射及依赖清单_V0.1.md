# 墨痕 PDW-05｜R4 设计成果整合与设计—工程映射及依赖清单

版本：V0.1  
日期：2026-12-01  
状态：R4_COMPLETE / DESIGN_MAPPING_COMPLETE / HANDOFF_BASELINE_READY_WITH_ENGINEERING_GAPS  
工作包：PDW-05｜个人空间完整产品体验与数据架构规划  
仓库：xiezuojie03-web/mohen-agent-2.0  
分支：main

## 0. 执行结论

R4已完成。本文将PDW-05 R0—R3、正式设计修订、V1.1全平台整合原型，以及PDW-00至PDW-04已签收成果整合为一份工程可追溯的设计依据，并附工程依赖与实施边界清单。

**核心结论：个人空间是跨工作面的个人体验索引、用户自有内容与持续体验组织层，不是HOME/EXP/Studio/WATCH/Admin的替代品，也不是第二套业务数据库。** 源模块继续维护业务真源；个人空间通过授权引用、个人记录和用户确认的知识成果，形成兴趣脉络、继续体验、旅程、收藏、笔记与成长回顾。

V1.1是已获Owner认可的产品体验基线。本轮不修改原型，不重做页面，不把模拟数据描述为生产能力。

R4交付边界：
- 完成设计成果整合、全平台继承关系确认、八层设计—工程映射。
- 明确现有能力、局部能力、设计已定义但未实现能力、未验证能力。
- 明确工程依赖、实施顺序、验收条件与禁止越界事项。
- 不设计生产数据库迁移、不创建API、不修改代码/Schema/RLS/权限/Agent Runtime，不启动工程施工。
- 浏览器和真实运行未执行的项目继续标记NOT_RUN / NOT_VERIFIED。

## 1. 权威输入与版本基线

### 1.1 唯一施工计划与状态依据

- 唯一施工计划：tasks/implementation/MAB/PLAN.md，V1.21，main。
- PDW统一阶段门：PLAN §6、§6.1.1、§6.1.2。
- PDW-05唯一正式入口：tasks/implementation/PDW/PDW-05_个人空间完整产品体验与数据架构规划正式入口_V0.1.md。
- 当前工程事实：CURRENT.md；历史执行证据：tasks/implementation/MAB/progress.md。
- 施工计划与已批准Owner决策冲突时，以最新明确批准的Owner决策为准；本轮Owner已明确认可V1.1并授权R4、R5连续执行，故旧入口中“等待Owner审核V1.1”的历史停止点解除。

### 1.2 PDW-05正式输入

| 输入 | 正式路径 | 本轮使用方式 |
|---|---|---|
| R0现状盘查 | tasks/implementation/PDW/PDW-05_R0_个人空间现状盘查与设计边界报告_V0.1.md | 作为工程现状、缺口和权限风险基线 |
| R1体验架构 | tasks/implementation/PDW/PDW-05_R1_个人空间产品体验架构设计报告_V0.1.md | 作为个人空间价值、五区、兴趣与继续体验主轴 |
| R2交互与数据边界 | tasks/implementation/PDW/PDW-05_R2_个人空间交互模型与数据对象边界设计报告_V0.1.md | 作为个人对象、生命周期、隐私、Agent授权与数据关系依据 |
| R3视觉表达 | tasks/implementation/PDW/PDW-05_R3_个人空间视觉信息表达设计报告_V0.1.md | 作为五区视觉信息组织与交互表达依据 |
| R3交付映射 | tasks/implementation/PDW/PDW-05_R3_交付映射与原型自检报告_V0.1.md | 作为原型页面、交互和模拟边界依据 |
| 全局底座恢复 | tasks/implementation/PDW/PDW-05_R3_第二阶段全局体验底座与墨痕全局伙伴恢复报告_V0.1.md | 作为六工作面情境和全局墨痕继承依据 |
| 既有设计继承 | tasks/implementation/PDW/PDW-05_既有设计继承核验报告_V0.1.md | 作为跨工作面继承及冲突裁决依据 |
| 正式设计修订 | tasks/implementation/PDW/PDW-05_正式设计修订_全局墨痕继承与用户身份等级体系_V0.1.md | 作为全局墨痕、身份、等级、Grant和账号状态正式模型 |
| V1.1原型交付 | tasks/implementation/PDW/PDW-05_全平台整合原型交付报告_V1.1.md | 作为原型静态检查和运行限制依据 |
| 唯一Owner认可原型 | tasks/implementation/PDW/prototypes/墨痕_PDW-05_全平台整合原型_V1.1.html | 产品体验基线，不修改 |

### 1.3 前序工作面正式基线

| 工作包 | 继承对象 | PDW-05必须遵守的边界 |
|---|---|---|
| PDW-00 | 全局体验底座、唯一墨痕Agent、六工作面情境、全局导航/页尾/移动导航、用户控制与隐私原则 | 不新增个人Agent，不复制状态轴，不建立第二套导航 |
| PDW-01 | HOME发现情境、策展漫游、六种发现视角、HOME→EXP上下文和返回锚点 | 不复制HOME策展流；进入个人空间不丢失原始来源和返回锚点 |
| PDW-02 | Studio Project/Root、五阶段生产流程、U0—U4人工决策关口、项目资产与修订真源 | 不创建第二套项目、研究资产、作品修订库；个人空间只呈现合法引用和个人视角 |
| PDW-03 | EXP视觉舞台、探索会话、焦点/路径/分支、证据回查、探索导演和ContextEnvelope | 不复制EXP舞台或证据真源；完整探索路径和Checkpoint持久化缺口如实保留 |
| PDW-04 | Admin治理工作面、L1/L2/L3 User Level、Governance Grant、Project Membership、Account Status、Owner身份和审计边界 | 不把产品等级当治理权限；不把旧roles[]当新授权；不把个人空间变成Admin |
| M5/WATCH | 正式作品、精确WorkRevision、发布指针、消费资格、权利、consumer、purpose、scope与撤权合同 | 个人空间不得复制发布真源；观看进度必须通过WATCH服务和当前资格/权利检查 |

### 1.4 V1.1原型基线复核

本轮重新读取main中的完整HTML文件，确认：
- 路径：tasks/implementation/PDW/prototypes/墨痕_PDW-05_全平台整合原型_V1.1.html
- Blob SHA：da0fe228dea58b0cd1b6a89664491666a08e49c5
- 文件大小：479,382字符
- 六工作面标识：HOME、EXP、Studio、WATCH、Admin、个人空间均存在。
- 外层全局墨痕宿主：agentPanel唯一。
- 原型脚本中未发现fetch调用；身份、交接、审核、个人数据和权限仍为本地模拟。
- 已有交付报告记载五段可执行脚本静态语法检查、外层HTML标签栈、162个外层DOM ID唯一性和关键交互源码检查PASS。

**原型状态裁决：V1.1保持原样，作为Owner认可的设计基线。** 本轮未修改HTML、未重命名、未覆盖历史版本。浏览器、多视口、键盘、触屏和控制台真实运行仍为BROWSER_NOT_TESTED。

## 2. 个人空间的正式产品与数据定位

### 2.1 一个个人空间、五个体验区域

个人空间由五区构成，五区共享同一用户身份、隐私控制、个人对象引用和全局墨痕协作上下文：

1. 探索概览：呈现个人探索世界、近期进展、重要线索和可继续事项。
2. 兴趣脉络：呈现用户主动表达、主动整理、合格行为证据和经确认的兴趣主题及其时间/关系演变。
3. 继续体验：从HOME、EXP、WATCH、Studio等合法来源恢复原问题、对象、精确修订、焦点、进展和下一步。
4. 我的旅程：由用户主导组织长期问题、体验节点、分支、Checkpoint、阶段成果和回顾。
5. 个人资料与控制：身份资料、偏好、隐私、Agent数据授权、通知偏好、导出/删除和账号安全入口。

五区是个人体验组织，不是五个独立业务数据库，也不要求五套Agent。

### 2.2 三种个人数据身份

| 数据身份 | 含义 | 示例 | 真源原则 |
|---|---|---|---|
| 个人记录 | 用户拥有并可管理的个人内容/关系 | 个人资料、偏好、收藏、札记、旅程、确认的兴趣 | 个人空间自身维护 |
| 源业务引用 | 指向其他工作面已有业务对象 | ExploreSession、Studio Project/AssetRevision、WorkRevision、WatchSession | 源模块维护内容与状态；个人空间只保存引用及必要的最小恢复摘要 |
| Agent推断候选 | 墨痕根据授权数据提出的判断 | 兴趣候选、关系候选、旅程节点建议、恢复摘要草稿 | 候选不自动成为用户确认事实；必须可解释、可拒绝、可撤回 |

个人知识成果可以是用户自己的反思、解释和笔记，但不得伪装成经专业Gate确认的知识资产。

### 2.3 个人空间不拥有的业务真源

- HOME策展内容、卡片和发现视角；
- EXP正式探索会话、研究结果、证据和探索路径；
- Studio Project、Root、13类项目资产、资产修订和作品修订；
- publication.works、work_revisions、published_pointers；
- WATCH作品消费资格、媒体权利、撤权与消费服务；
- Admin审核记录、Governance Grant签发记录、Gate记录和平台审计记录；
- D/L/G、Provider执行、Runner/Registry和专业资格记录。

个人空间只能在权限、权利、purpose和当前源状态允许时引用上述对象。

## 3. 八层设计—工程映射

### 3.1 页面层

| 页面/区域 | 设计职责 | 源模块/工程归属 | 工程状态与映射 |
|---|---|---|---|
| 全局父壳与导航 | 六工作面入口、账户入口、全局Footer、移动导航 | PDW-00与全局UI | 已有正式设计与原型基线；生产实现需在阶段B统一审查，不由PDW-05单独施工 |
| 全局墨痕 | 唯一全局伙伴、六情境、用户控制、交接历史、任务反馈 | PDW-00 Agent Host/Runtime | 设计已定义；V1.1为本地模拟；真实全局Host、情境Envelope和Runtime接线未由本专项验证 |
| 个人空间探索概览 | 五区入口、兴趣/旅程/继续体验摘要 | Personal Space | V1.1页面模拟；当前生产个人空间完整页面/数据聚合未证实 |
| 兴趣脉络 | 兴趣地图/时间线、主题详情、候选依据、确认/拒绝/隐藏 | Personal Interest | 设计完成；个人兴趣对象和持久化服务未发现 |
| 继续体验 | 按来源呈现可恢复事项、Checkpoint、恢复说明和失败状态 | Personal Resume Index + 源模块恢复服务 | 概念完成；EXP恢复不完整、WATCH API存在但页面接线未证实、统一索引未发现 |
| 我的旅程 | 多旅程、主干/分支、节点、阶段、Checkpoint与回顾 | Personal Journey | 设计完成；个人旅程持久化对象/服务未发现 |
| 个人资料与控制 | 资料、偏好、隐私、Agent授权、导出/删除、安全 | Account/Profile/Privacy | 账户身份读取已有；资料编辑、偏好、授权管理、导出/删除服务未发现 |
| 个人创作/成果视图 | 以用户视角索引项目、作品和修订 | Studio/Publication读模型 | 源对象已存在；个人聚合视图未证实；不得复制作品正文 |
| 个人观看视图 | 观看记录、续读/续看、继续体验入口 | WATCH | 观看进度服务存在；WatchGallery接线和个人历史体验未证实 |
| 登录/注册与受限访问 | 未登录、待验证、正常、暂停、禁用、删除处理中等状态门 | Auth/Account | 当前登录/注册和active/disabled有代码；更完整状态是设计目标，生产实现未证实 |

### 3.2 功能层

| 功能域 | 功能要求 | 业务责任 | 实现裁决 |
|---|---|---|---|
| 身份恢复 | 恢复当前主体、账户、状态、等级和有效授权 | Auth + Account + Governance | 复用当前身份真源；补充独立等级/Grant/Membership语义 |
| 兴趣脉络 | 收集合格证据、候选聚合、主题确认、关系演变、撤回 | Personal Space | 新增个人记录能力；Agent只能生成候选 |
| 继续体验 | 识别可恢复源、生成ResumeItem、校验Checkpoint、执行恢复 | Personal Space + 源模块 | 新增统一个人索引；源模块负责真实恢复 |
| 旅程 | 创建/编辑旅程、节点、关系、分支、阶段和回顾 | Personal Space | 新增个人旅程对象 |
| 收藏/关注/稍后 | 保存源对象引用和用户意图 | Personal Space | 新增个人关系对象，不复制源内容 |
| 个人札记 | 保存用户自己的跨场景反思和笔记 | Personal Space | 新增个人笔记；与Studio reading_note/evidence_note明确分离 |
| 项目/作品索引 | 读取本人合法Project、资产和作品修订 | Studio/Publication | 复用源对象与ACL，只构建只读聚合视图 |
| WATCH续读 | 精确作品/修订进度保存与恢复 | WATCH | 复用API-081；由WATCH页面接线，个人空间只展示恢复索引 |
| Agent协作 | 解释、摘要、候选、草稿、风险提示、任务交接 | 唯一全局墨痕 | 继承PDW-00；不得新增个人Agent |
| 通知与待办 | 呈现真实事件和用户可处理事项 | 各源模块产生、个人空间聚合 | 不把Admin治理队列、Studio生产任务和Agent运行日志未经定义混为个人待办 |
| 隐私与控制 | 授权、撤回、分享、导出、删除、个性化开关 | Personal Privacy + Governance | 新能力；必须有服务端控制和审计，不以按钮显隐代替 |
| 成长回顾 | 根据真实体验和用户确认成果形成回顾 | Personal Space | 新能力；不使用虚假积分、打卡或数量排行榜 |

### 3.3 交互层

| 交互路径 | 必须承接的上下文 | 目标行为 | 失败/返回规则 |
|---|---|---|---|
| HOME→个人空间 | 来源卡片/主题、发现视角、用户意图、HOME返回锚点 | 用户明确保存线索/兴趣或开启旅程 | 进入不等于自动收藏；取消后返回原HOME位置 |
| HOME→EXP→个人空间 | ExploreSession、主题、焦点、来源、证据引用、返回锚点 | 用户确认保存探索成果或恢复入口 | 未保存的临时推断不得写成正式兴趣 |
| 个人空间→EXP | ResumeItem、源Session、焦点、Checkpoint、原问题、分支 | 经目标端权限重验后恢复探索 | 源失效/权限失效时说明原因，不使用旧缓存冒充当前事实 |
| WATCH→个人空间 | WorkRevision、章节/时码、观看状态、来源线索 | 用户选择收藏、继续体验或纳入旅程 | 当前发布/资格/权利失效时禁止恢复消费 |
| 个人空间→WATCH | 精确work_id、revision_id和合法进度引用 | WATCH重新校验发布指针、资格、权利与撤权 | 不能由个人空间直接播放受限原件或绕过WATCH服务 |
| Studio→个人空间 | Project/Asset/WorkRevision精确引用、保存回执 | 用户将项目/作品纳入个人成果回顾 | 只有正式保存/提交回执后才能形成正式成果节点 |
| 个人空间→Studio | Project/Root引用、用户意图、目标等级和项目成员关系 | 满足L3、Project ACL和Studio门禁后进入正式创作 | L1/L2不能因个人空间入口绕过Studio准入 |
| Admin→个人空间 | 仅允许展示用户本人可见的账号/授权状态摘要 | 用户查看自身等级/账号状态或申请进度 | 不泄露治理队列、其他用户资料、内部审核材料 |
| 全局墨痕跨面协作 | 最小ContextEnvelope、来源/目标、对象引用、焦点、用户意图和返回锚点 | 解释、建议、摘要或经用户确认的任务交接 | Envelope不是权限令牌；目标端必须重新校验权限、权利和Gate |

所有路径均区分：上下文已交接、用户已确认、服务已执行、持久化已回执。V1.1只模拟前端交接，不构成真实服务执行或持久化回执。

### 3.4 数据层：对象目录与工程真源映射

| 对象组 | 设计对象 | 当前main可复用真源 | 个人空间新增/扩展能力 | 重要边界 |
|---|---|---|---|---|
| A 身份与控制 | Principal、AccountIdentityRef、PersonalProfile、PersonalPreference、PersonalPrivacySetting | public.users、Auth/session API | Principal/Account语义映射、资料、偏好、隐私设置 | 当前user_id/roles/status不是完整Principal+Account+User Level+Grant模型 |
| B 兴趣脉络 | InterestTopic、InterestExpression、InterestEvidenceRef、InterestCandidate、InterestRelation、InterestEvolutionEvent、InterestSuppression | 仅有源模块行为/对象可供引用；未发现个人兴趣真源 | 全部兴趣对象和生命周期 | 行为证据不自动等于用户兴趣；候选需确认 |
| C 体验与收藏 | PersonalExperienceRef、PersonalActionNote、PersonalSave、PersonalEventEvidence、PersonalMilestoneRef | ExploreSession、Studio Project/Asset、WorkRevision、WATCH进度等源对象 | 个人关系、跨模块札记、体验事件引用 | 不复制源正文、Studio正式研究资产或治理审计 |
| D 恢复 | ResumeItem、CheckpointRef、RecoveryContext、RecoveryAttempt | EXP Session、WATCH API-081、Studio项目/任务引用 | 统一Resume索引、Checkpoint引用和恢复状态 | 源模块生成Checkpoint并负责当前权限校验；个人空间不伪造源状态 |
| E 旅程 | ExplorationJourney、JourneyGoal、JourneyNode、JourneyEdge、JourneyBranch、JourneyStage | 源对象可作为节点引用 | 旅程及其节点/关系/分支/阶段 | 用户主导；Agent建议不自动成为正式节点 |
| F 成长 | AchievementDefinition、AchievementEvidence、PersonalMilestone、GrowthReview | 源模块真实完成回执和用户确认成果 | 成长定义/证据/回顾对象 | 只能基于真实证据；不得把使用次数或模拟事件当成成就 |
| G 收藏与札记 | PersonalSave、PersonalCollection、PersonalActionNote、PersonalTag | Studio research_collection/reading_note仅项目内 | 个人级收藏、专题集、跨模块札记 | Studio资产与个人笔记不是同一对象 |
| H Agent与授权 | AgentSuggestion、PersonalDataGrant、AgentActionReceipt、ConsentRevocation | 全局Agent原则；D/L/G execution grants是生产执行授权，不是个人数据授权 | 个人数据授权、用途范围、期限、撤回与Agent动作回执 | 不把D/L/G Grant Journal误用为PersonalDataGrant；外部Provider外发许可另行校验 |

#### 数据归属与引用原则

1. 每个源对象保留source_type、source_id、source_revision或精确业务版本引用。
2. 个人对象必须归属于稳定的当前主体；Account认证变化不得导致个人数据串户。
3. 个人空间默认私有；分享是独立、明确、可撤回的动作。
4. 个人空间对源对象只保存最小引用和必要恢复摘要；源对象删除、归档、撤权、修订变化时必须重新验证。
5. 不把个人笔记、兴趣主题、旅程关系升级为知识资产或专业事实。
6. 删除用户个人记录与删除源业务对象是两种不同操作；正式作品、不可变修订、审计和法定保留义务不得由个人空间直接删除。
7. 所有跨模块写入必须有幂等、版本冲突处理、事务边界和明确持久化回执。

### 3.5 权限层

#### 正式身份与授权概念

| 概念 | 当前main证据 | 正式设计语义 | 工程要求 |
|---|---|---|---|
| Principal | public.users.user_id可作为现有主体标识，但未见独立Principal模型 | 跨登录账户变化的稳定个人数据主体 | 先确认单账户阶段是否以user_id承担Principal；若未来多登录账户关联再扩展映射，不为概念拆分而盲目复制身份表 |
| Account | public.users保存email、username、password_hash、roles、status | 认证账户与登录状态 | 继续复用Auth真源；凭据不进入个人空间读模型 |
| User Level | 旧roles[]中member/creator等 | L1 Reader、L2 Explorer、L3 Creator产品能力上限 | 独立持久化、审核、生效、变更和审计；不得从legacy roles[]直接推断 |
| Governance Grant | 旧roles[]有operator/reviewer；无证据表明其已成为新Grant模型 | 责任类型+业务域/项目/对象/动作/数据可见范围/purpose/期限/审计 | Owner签发、限域、可撤销；角色名称本身不授予权限 |
| Project Membership | Studio Project有owner_user_id | 用户在特定Project中的成员关系和操作范围 | 单独定义项目成员资格；不得以L3或全局role代替 |
| Account Status | public.users.status当前有active/disabled用法 | pending_verification、active、suspended、disabled、deletion_requested、deleted_or_anonymized等生命周期 | 状态变更需服务端执行、审计和数据保留策略 |
| Owner身份 | 不是普通roles[] | 平台最高治理责任主体 | 采用受控身份判定；不得以旧roles[]中的operator/reviewer等同Owner |

#### 私有数据默认访问矩阵

| 对象 | 本人 | 同项目成员 | Operator/Reviewer | Owner | Agent |
|---|---|---|---|---|---|
| 个人资料/兴趣/旅程/收藏/札记 | 按本人权限读写 | 默认不可访问 | 不因治理角色读取他人私有数据 | 不因Owner身份任意读取普通用户私有内容 | 仅在用户授权的对象/类别/purpose内读取 |
| Studio Project/Asset | 按源模块归属/ACL | 按Project Membership/ACL | 仅按具体治理任务/授权 | 按平台治理合同 | 继承调用主体和任务授权，不扩大范围 |
| EXP Session | 本人访问 | 默认不可访问 | 当前代码存在Operator跨所有者访问路径，须专项安全修正 | 不应由Owner身份自动绕过个人隐私 | 仅当前用户授权和源ACL允许 |
| WATCH进度 | 本人且当前精确作品/修订仍可消费 | 不共享个人进度 | 不因治理角色访问个人进度 | 不自动读取 | 仅最小恢复摘要且用途授权 |
| Admin治理记录 | 不属于普通个人内容 | 不可访问 | 按分派任务和Grant范围 | 按治理职责 | 机器辅助只访问必要证据，不能代替人工签发 |

**关键安全依赖：** 当前apps/web/lib/ownership.ts中的canAccess允许owner或Operator访问ExploreSession。个人空间的兴趣、旅程、Checkpoint和个人记录不得复用这一“本人或Operator”规则。必须在后续工程阶段明确将普通个人数据限定为本人访问；如确需治理访问，须有独立、可审计、限域的治理授权和专门入口。该既有风险已知且有明确修正方向，不是PDW-05产品原则待决项；在个人私有数据功能上线前必须完成安全修正和正反测试。

### 3.6 Agent层

#### 唯一全局伙伴原则

- 个人空间不新增专属Agent，不建立独立长期记忆Agent。
- 墨痕在个人空间使用“全局视野优先、当前个人空间情境适配”的同一身份。
- 情境包括个人概览、兴趣脉络、继续体验、旅程、资料与控制；跨工作面时沿用PDW-00六工作面情境。
- Agent读取个人数据必须先满足有效PersonalDataGrant、源对象ACL、Account Status、purpose和权利要求。
- ContextEnvelope只传递最小上下文，不传递完整聊天记录、未授权原件字节、其他用户私有资料或权限结论。
- 目标工作面重新核验User Level、Governance Grant、Project Membership、Account Status、Purpose、Rights和专业Gate。

#### Agent动作分级

| 动作 | 允许条件 | 是否需要用户确认 | 禁止边界 |
|---|---|---|---|
| 读取当前工作面情境 | 页面已提供且访问授权有效 | 通常无需额外确认 | 不扩展到全量个人数据 |
| 汇总兴趣/旅程/恢复上下文 | 用户授权数据类别、对象和purpose | 对正式保存前的摘要草稿需用户确认 | 不读取已隐藏/拒绝/撤回数据 |
| 生成兴趣/关系/旅程候选 | 有效数据授权 | 正式确认必须由用户完成 | 不把候选写成已确认兴趣或事实 |
| 创建个人草稿 | 授权允许相应动作 | 保存为正式个人记录需确认 | 不静默覆盖用户内容 |
| 修改/删除个人记录 | 具体动作授权有效 | 必须明确确认，删除需说明影响 | 不代替用户执行不可逆删除 |
| 分享/公开/导出 | 用户本人发起且目标明确 | 必须确认 | 不从内部Agent授权推导外发许可 |
| 进入Studio/Admin/发布 | 目标工作面资格、项目/Grant、Rights和Gate全部满足 | 依照源模块人工关口 | 不绕过U0—U4、Reviewer、G0—G5或M5发布合同 |

### 3.7 工程层：当前main能力核验

以下为本轮实际读取的关键文件及Blob SHA。SHA用于定位本次静态证据，不代表部署或数据库运行通过。

| 能力 | 当前main路径 | Blob SHA | 真实结论 |
|---|---|---|---|
| 用户身份读取 | apps/web/app/api/auth/me/route.ts | e9835467ec32c895a3d946ef959d8ab912f10069 | CODE_PRESENT；只返回user_id/email/username/roles，真实运行未测 |
| 注册 | apps/web/app/api/auth/register/route.ts | db6357b20d3189bafbb3c9ed8915152c767f417c | CODE_PRESENT；默认open，环境变量可配置invite/closed；注册策略需与部署配置保持一致 |
| 当前会话 | apps/web/lib/session.ts | abecfa1bef76245add5c7f6d3721de6f92a04e73 | CODE_PRESENT；Session为uid和旧roles数组 |
| Admin用户列表 | apps/web/app/api/admin/users/route.ts | bd278771905323ba6d96916a90ab550da04fde7f | CODE_PRESENT；Operator治理用户列表，不等于个人资料目录 |
| Admin账号状态操作 | apps/web/app/api/admin/users/[id]/status/route.ts | 699fad492e6d5f570ceb5fa9e4bf3c3f8b11cba6 | CODE_PRESENT；当前active/disabled路径，不等于完整Account Status生命周期 |
| EXP会话创建 | apps/web/app/api/explore/sessions/route.ts | ab46bbd67dcfcf750a37abbbdba7eb7e8b89e89a | CODE_PRESENT；owner_user_id、intent、origin_snapshot |
| EXP会话读取/修改 | apps/web/app/api/explore/sessions/[id]/route.ts | 93aeb110d34dd9fa3ae2ef5be609b86ab1290b1f | CODE_PRESENT；GET/PATCH；受当前canAccess规则影响 |
| Studio项目 | apps/web/app/api/studio/projects/route.ts | fce4a26173e52de66e541057a7b6666435311e27 | CODE_PRESENT；owner由服务端会话确定 |
| Studio资产 | apps/web/app/api/studio/assets/route.ts | 3e2720d3648262b4fb322f1cfd5ffd7c409220b8 | CODE_PRESENT；项目内资产/修订/引用/use_events，RLS/真实运行未测 |
| WATCH进度 | apps/web/app/api/watch/sessions/route.ts | bacbfd73ff4af3a0118d7ab9e1aca0a85075d8f7 | CODE_PRESENT；按当前用户、work_id、revision_id读写playhead并检查发布修订 |
| WATCH页面 | apps/web/app/watch/WatchGallery.tsx | a5853538b903944f3eb6a584936cf5b08b857c60 | CODE_PRESENT；本轮未证实调用/api/watch/sessions |
| 通知读取 | apps/web/app/api/notifications/route.ts | a05823b58c050aa1bd18e897a8b5efcec0a6d834 | PARTIAL；注释明确当前无通知产生源 |
| 个人空间语义模型 | PDW-05 R2 §8—§13 | 报告已归档 | DESIGN_COMPLETE；不是数据库Schema |

### 3.8 数据库迁移与运行证据边界

| 迁移/对象 | 当前静态证据 | 设计结论 |
|---|---|---|
| public.users | 202610291300_users_auth.sql，SHA f84c7fde2adaf78351f493f3a6292d07adf3c5ac | 当前身份表以email/username/password_hash/roles/status为主；没有完整Principal/Account/User Level/Grant分层 |
| public.explore_sessions | 202610281000_explore_sessions.sql，SHA b7bfe557f9a9fb7b8e62d8cf9d85bd1adc1bad7a；后续管理迁移SHA e0c1ef5c658f9a8f40c82b7e872c004edbb3a98f | 会话、意图、来源快照、标题、归档有迁移证据；当前运行Schema/RLS未验证 |
| public.watch_sessions | 202610280950_watch_sessions.sql，SHA 7d422bab498a70b5f4cbc468d8e2c1cd0c4d8b71 | 初始表是work_id/playhead；后续代码使用owner_user_id/revision_id；KAD1隔离迁移文件头标注DESIGN TARGET / NOT APPLIED，须由M5数据库迁移状态另行核实 |
| public.notifications | 202610280910_notifications.sql，SHA 6542ddb85bf6cf9fff94adec8bfd4b3bd8bbdc91 | 有通知表和RLS启用语句；当前无产生源，user_ref不是完整个人收件箱模型 |
| studio.projects/assets | 20261102105810_mab_studio_assets.sql，SHA 09dff5192c36fee5648c5006c923f428f3e0fac3 | 有Project owner、资产头、不可变修订、来源/依赖/权利/验证/状态等结构；不是个人空间对象库 |
| WATCH隔离迁移 | 202611020900_kad1_watch_revision_isolation.sql，SHA 0ad5228266f5226aa89341801e0cce014c15b945 | 文件标注设计目标未应用；不得仅凭文件存在声称云端Schema已迁移 |

**数据库迁移文件存在、代码调用存在、云端迁移已应用、RLS真实有效，是四种不同证据。** 本轮未连接数据库、未读取生产/Preview迁移账、未执行RLS或跨用户正反测试；相关状态全部NOT_VERIFIED / NOT_RUN。

### 3.9 验收层

| 验收域 | 必须证明的条件 | 不能以什么替代 |
|---|---|---|
| 身份/账号 | Principal/Account映射稳定；active/受限状态真实生效；等级和Grant独立 | 客户端角色切换、原型下拉框 |
| 个人数据隔离 | anon、其他用户、普通Operator/Reviewer均不能越权读取个人私有对象 | 页面隐藏、单用户演示 |
| 项目访问 | 个人项目/资产视图遵循Project owner/Membership/ACL | L3等级或旧creator角色 |
| 兴趣 | 候选有来源和解释；用户确认/拒绝/隐藏/撤回均可持久化 | Agent推测或浏览行为计数 |
| 继续体验 | 源对象/修订/资格/权利当前有效；Checkpoint恢复可回执、可失败、可撤销 | 只显示“继续”按钮或本地内存状态 |
| 旅程 | 节点/分支/阶段状态可保存、恢复、合并/拆分并保持用户控制 | 静态关系图 |
| 收藏/笔记 | 保存的是合法引用和用户内容；删除/撤回不误删源业务对象 | 复制源正文到个人表 |
| WATCH | 精确WorkRevision仍发布且当前可消费；进度按本人隔离 | 仅有WatchGallery播放进度或API存在 |
| Agent | 读取/写入/外发按数据类别、对象、动作和purpose授权；撤回即时阻止后续操作 | ContextEnvelope本身或全局聊天历史 |
| 数据治理 | 导出/删除/分享撤回遵守业务真源、不可变修订、审计和法定保留要求 | 单一物理DELETE |
| 跨工作面 | HOME/EXP/Studio/WATCH/Admin/个人空间交接可追溯，目标端重新鉴权 | 原型本地导航成功 |
| 可访问性与响应式 | 桌面/平板/手机、键盘/读屏/触屏、减少动态偏好和错误恢复通过真实运行 | CSS规则存在或静态HTML检查 |

## 4. 工程依赖与实施边界清单

### 4.1 可直接继承的已有能力

| 能力 | 继承方式 | 前置核验 |
|---|---|---|
| Auth登录/注册/当前会话 | 复用现有Auth和session服务 | 部署注册模式、账户状态和会话撤销真实验证 |
| Studio Project/Asset/Revision | 复用Studio源对象与项目ACL | Project归属、Membership和RLS正反测试 |
| Publication Work/WorkRevision/Published Pointer | 只读引用精确业务对象 | 当前发布指针、权利、资格和撤权验证 |
| EXP Session | 复用ExploreSession | 增加列表/恢复需要；先解决个人数据访问边界 |
| WATCH进度服务 | 复用API-081 | 验证owner/revision隔离迁移与WatchGallery接线 |
| PDW-00全局墨痕设计 | 继承唯一Agent Host/ContextEnvelope契约 | 阶段B统一核验全局Host和真实Runtime |
| Admin治理模型 | 复用PDW-04的User Level/Grant/Owner概念 | 不复用旧roles[]作为最终授权判据 |

### 4.2 必须扩展的既有能力

1. 身份读模型：将当前Account身份与User Level、Governance Grant、Project Membership、Owner身份分开读取；登录恢复时按当前服务端事实重新计算。
2. EXP：提供本人会话列表、完整路径/焦点/分支/checkpoint的保存与恢复；禁止个人空间调用Operator跨用户读取路径。
3. WATCH：将API-081接入真实WatchGallery的播放/阅读进度保存和恢复；进度必须按owner_user_id + work_id + revision_id精确隔离。
4. Studio：增加个人空间合法项目/作品聚合读模型，不复制Project/Asset/WorkRevision；按Project ACL/Membership返回。
5. 通知：先明确事件生产源、用户归属、read/write状态和RLS，再建设个人通知/待办聚合。
6. 全局墨痕：在统一工程阶段接入真实情境与ContextEnvelope；不得在个人空间单独建立Agent或独立记忆。
7. 账号状态：扩展完整生命周期和状态转换审计；对受限状态明确阻断登录、恢复和写入规则。

### 4.3 尚需新增的个人空间能力

- PersonalProfile与PersonalPreference；
- PersonalPrivacySetting和细粒度PersonalDataGrant；
- InterestTopic、InterestEvidenceRef、InterestCandidate、InterestRelation及其生命周期；
- PersonalExperienceRef、PersonalSave、PersonalActionNote、PersonalEventEvidence；
- ResumeItem、CheckpointRef、RecoveryContext、RecoveryAttempt；
- ExplorationJourney、JourneyGoal/Node/Edge/Branch/Stage；
- 成长成就定义、证据和用户确认的回顾对象；
- 个人数据授权、撤回、分享、导出和删除流程；
- 个人空间聚合读模型与五区真实页面接线。

以上均为待工程设计/实现的能力，不代表当前数据库已有这些表或服务。

### 4.4 关键依赖顺序

| 顺序 | 工程前置 | 主要交付 | 失败时处理 |
|---|---|---|---|
| D1 身份与权限底座 | Auth、Principal/Account映射、User Level、Grant、Membership、Account Status、审计 | 服务端身份/授权判定和跨用户拒绝证据 | 权限模型不清或RLS未验证时，不开放个人私有数据 |
| D2 源对象访问与恢复合同 | EXP、Studio、WATCH、Publication当前真源 | 源对象精确引用、Checkpoint、资格/权利重新校验 | 源对象失效时标记不可恢复，不使用缓存冒充 |
| D3 个人空间数据底座 | D1/D2通过 | Profile/Preference/Interest/Save/Note/Resume/Journey等个人对象 | 不先造个人对象再补安全边界 |
| D4 聚合与Agent协作 | D1—D3通过，PDW-00真实Host接入 | 五区读模型、候选建议、授权协作、ContextEnvelope | Agent只可在有效授权范围内读取/写草稿 |
| D5 全平台页面与旅程总装 | PDW-00至PDW-06统一实施基线 | 五区真实体验、六工作面连续旅程、响应式与可访问性 | 发现设计缺口退回对应PDW，不得擅改Owner认可原型 |
| D6 真实验收与回归 | 持久隔离环境、测试账号、真实浏览器和数据库 | POS/NEG/AUTH、RLS、跨面、恢复、撤回、可访问性证据 | NOT_RUN/HOLD必须保留，不得以静态检查替代 |

### 4.5 已知工程风险与上线前置

| 风险 | 当前证据 | 影响 | 必须动作 |
|---|---|---|---|
| EXP Operator跨所有者访问 | ownership.ts canAccess允许owner或Operator | 个人私有兴趣/旅程/会话可能被错误扩大读取 | 个人数据API强制本人访问；治理访问独立Grant；做跨用户正反测试 |
| WATCH页面未证实接线 | API-081存在；WatchGallery本轮未发现调用证据 | “继续观看”不能声称已生产可用 | 接入API并在精确修订/撤权变化下运行验证 |
| WATCH Schema迁移状态不明 | 初始迁移与当前API字段不同；KAD1迁移文件标注NOT APPLIED | 代码与数据库可能不一致 | 由M5工程核验实际环境迁移账；PDW-05不执行迁移 |
| User Level/Grant/Membership缺乏新模型 | 当前users表主要是旧roles[] | 无法按V1.1完整语义做服务端授权 | 设计独立模型和迁移，旧roles[]仅兼容，不能作为授权真源 |
| 个人数据服务缺失 | R0/R2与当前main定向源码盘查 | 五区原型不能直接连接生产数据 | 按D1—D6顺序实施，不虚构现有能力 |
| 通知无产生源 | API注释明确无通知产生源 | 不能形成真实待办/通知闭环 | 各源模块先提供具名事件和归属 |
| 导出/删除语义未实现 | 未发现账户级完整导出/删除服务 | 删除可能破坏业务真源或审计 | 按对象类型、保留义务、依赖和匿名化规则设计 |
| 浏览器/数据库/Agent未运行 | 本专项未执行真实运行 | 不能声称运行验收通过 | 统一工程阶段安排真实浏览器、PG/RLS、Agent和端到端验收 |

### 4.6 PDW-05实施边界

PDW-05关闭后只表示个人空间设计与工程交接准备完成。

**本次不授权：**
- 修改任何生产UI、API、数据库、Schema、迁移、RLS或权限；
- 修改Auth、Studio、EXP、WATCH、Admin业务合同；
- 修改Agent Runtime、D/L/G、Runner/Registry、CI或部署；
- 创建真实用户数据、伪造个人兴趣/成就、写入模拟通知；
- 进行云端数据库迁移、生产部署、公开开放或不可逆删除；
- 启动PDW阶段B或阶段C。

PDW-05设计映射不得改变Owner认可的V1.1视觉和交互基线。阶段B发现跨工作面冲突时，按PLAN §6.1.2统一审查；涉及个人空间设计变化，退回PDW-05补充，不由工程自行改写。

## 5. R4一致性自检

| 检查项 | 结果 | 结论 |
|---|---|---|
| R0—R3设计成果整合 | PASS | 五区、对象、状态机、隐私、Agent和视觉表达相互一致 |
| PDW-00至PDW-04继承 | PASS | 全局墨痕、HOME、EXP、Studio、Admin职责与真源边界清楚 |
| WATCH/M5边界 | PASS_WITH_LIMITATIONS | 精确修订/权利/资格/撤权合同保持；真实页面接线和数据库状态未验证 |
| 页面/功能/交互映射 | PASS | 主要页面、操作、跨面路径、失败与返回均有映射 |
| 数据对象与归属 | PASS_WITH_LIMITATIONS | A—H产品语义完整；工程Schema未设计/未实施 |
| 权限模型 | PASS_WITH_LIMITATIONS | 概念边界明确；当前旧roles[]与EXP Operator访问风险需后续修正 |
| Agent边界 | PASS | 唯一全局伙伴、最小Envelope、授权/确认/拒绝边界清楚 |
| 工程能力真实性 | PASS | CODE_PRESENT/PARTIAL/DESIGN_ONLY/NOT_VERIFIED已分层 |
| 工程依赖和实施边界 | PASS | D1—D6顺序、风险和验收前置清楚 |
| 原型基线保护 | PASS | V1.1 Blob SHA不变，未修改原型 |
| 真实运行验证 | NOT_RUN | 不属于本轮设计映射通过项，保留为后续工程验收 |

## 6. R4正式交付

**R4正式状态：R4_COMPLETE / DESIGN_MAPPING_COMPLETE / HANDOFF_BASELINE_READY_WITH_ENGINEERING_GAPS。**

本文件同时承担：
1. 《PDW-05设计成果整合报告》；
2. 《PDW-05设计—工程映射与实施依据》；
3. 《PDW-05工程依赖与实施边界清单》。

采用一份综合报告避免三份文件重复维护。正式索引由PDW-05唯一入口维护。

R4完成后直接进入R5最终自检，不等待额外Owner审核。

---

**文档终态说明：** 本报告提供设计与工程交接依据，不代表任何待实施能力已上线、任何数据库迁移已应用、任何真实浏览器或Agent运行已通过。
