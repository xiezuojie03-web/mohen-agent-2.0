# 墨痕 PDW-04｜R2 治理对象与业务关系梳理

> 文档版本：V0.1  
> 核验日期：2026-11-30  
> 仓库：xiezuojie03-web/mohen-agent-2.0  
> 分支：main  
> 起始基线：PLAN V1.19；PDW-04 R0/R1正式入口V0.1  
> 当前状态：R2_COMPLETED / OWNER_REVIEW_PENDING  
> 下一阶段：R3 NOT_STARTED  
> 本文件性质：R2业务对象、关系、治理职责和可视化信息需求交付；不是页面信息架构、视觉方案、原型或工程实施授权。

---

## 1. 任务范围、依据与核验方法

### 1.1 本轮范围

本轮只完成R2：

1. 复核R0/R1盘查结论及其源码依据；
2. 识别Admin治理对象及其真实实现状态；
3. 梳理作品、知识资产、用户与平台三个治理域；
4. 明确机器前置检查、专业Gate、Reviewer、Operator和Owner之间的职责关系；
5. 建立治理对象关系图；
6. 分析六个关键治理场景；
7. 提出后续工作面需要表达的可视化信息需求；
8. 形成供Owner审阅的未决事项和R3输入。

本轮不设计导航、分组、页面布局、组件、图表样式或具体交互，不制作HTML，不修改生产代码、API、Schema、RLS、权限、Agent Runtime、D/L/G、Runner/Registry或部署。

### 1.2 正式依据

- `tasks/implementation/MAB/PLAN.md`：main当前版本V1.19，PDW路线及阶段A/B/C门禁。
- `tasks/implementation/PDW/PDW-04_Admin完整治理工作面设计正式入口_V0.1.md`：R0/R1盘查、九个工作区、四项Owner继承判断及Owner补充产品方向。
- `CURRENT.md`、`tasks/implementation/MAB/progress.md`：当前断点和历史施工证据。
- PDW-00至PDW-03已签收成果及其正式入口：全局体验、HOME视觉语言、Studio交接、EXP证据可信度约束。
- 当前main源码：Admin工作台、知识资产检查器、身份权限、投稿/审核/发布、资产读取和资格服务。

### 1.3 核验口径

| 标记 | 含义 |
|---|---|
| 已实现（源码可证） | 当前main存在实际页面/服务/API和明确数据读写逻辑；不等于当前生产环境运行验收通过 |
| 部分实现 | 有部分对象、接口或流程，但UI接线、生命周期、审计或端到端闭环不完整 |
| 已定义、未证实实现 | 施工计划、专业合同或源码注释已有定义，但本轮没有足够的实际实现/运行证据 |
| 未实现/未发现 | 本轮检查的当前main范围内没有找到相应能力，不能据此推断未来不可能实现 |
| 建议新增 | R2提出的治理信息或能力建议，尚未获Owner批准，也不代表工程已存在 |
| 待Owner决策 | 涉及产品责任、治理政策、风险阈值或权限扩大，执行方不得自行裁决 |

源码静态检查不等于浏览器验收；API存在不等于生产数据库函数/RLS已验证；记录存在不等于事实正确、专业资格成立或权利获准。

---

## 2. 现有工程治理对象盘查

### 2.1 对象清单与实现状态

| 治理对象 | 关键身份/字段或关系 | 当前main状态 | R2判断 |
|---|---|---|---|
| Studio项目 Project | project_id、owner_user_id、lifecycle_status | 已有项目读取/创建/改名服务；项目所有者由服务端会话确定 | 已实现项目归属基础；未发现Admin跨用户项目授权治理工作面 |
| 作品 Work | work_id、creator/owner、project_id、title | publication.works及Studio项目绑定创建链存在 | 已实现；必须与资产对象分开治理 |
| 作品修订 WorkRevision | revision_id、work_id、revision_no、status、正文 | publication.work_revisions为作品正文权威；Studio formal envelope通过formal_revision_id绑定，不是第二份正文 | 已实现双路径兼容；正式对象需固定精确修订 |
| 投稿快照 SubmissionSnapshot | snapshot_id、revision_id、project_id、submitted_by | formalSubmit调用ST-08持久化私有投稿快照 | 已实现服务调用；数据库当前环境运行状态未在本轮验证 |
| Reviewer审核决定 | work_id、revision_id、decision、reviewer、note、reviewed_at | Reviewer队列与决策API存在；正式链调用formalDecide，旧链写control.work_publication_decisions | 已实现核心决定链；审核展示材料和退回语义仍需核实/深化 |
| 发布指针 PublishedPointer | work_id、revision_id、published_by、published_at | listPublished、publishWork、formalPublish及撤回服务存在 | 已实现核心发布对象；发布必须指向精确修订 |
| 知识资产 Asset | asset_id、asset_kind、epistemic_class、content_state、access_state、payload | Studio资产存储和Admin私有资产检查器存在 | 已实现项目内资产检查；不是平台全局资产目录 |
| 资产修订 AssetRevision | revision_id、revision_no、expected_revision_id | 资产版本历史读取、修订保存和CAS/幂等参数存在 | 已实现部分版本治理；本轮未运行数据库正反测试 |
| 来源引用 SourceRef | asset/work修订中的source_refs | 资产读取、来源计数和引用解析能力存在 | 已实现数据承载；不等于来源已验证或引用合法 |
| 依赖引用 DependencyRef | dependency_refs、引用回链 | 检查器读取依赖和回链报告 | 已实现部分引用解析；空引用/不可解析不能推断无依赖 |
| 权利状态 Rights | rights_by_action、permission_scope、freshness_state | 资产视图按read/quote/display/download/adapt/external_processing呈现动作状态 | 已实现部分权利数据呈现；当前许可是否有效仍需逐请求核验 |
| 资产使用事件 UseEvent | use_event_id、asset_revision_id、consumer、purpose、requested_action、rights_decision_ref、created_at | 资产检查器读取指定修订使用事件 | 已实现记录读取；不能推断使用事件覆盖了所有历史或所有消费者 |
| 资产验证 Validation | validation对象/status | 检查器将存储验证与独立G资格明确分开；CHECKED可被识别 | 有存储验证数据承载/展示；未发现完整Admin机器预检报告、规则版本和风险处置闭环 |
| 专业Gate资格 | G0—G5资格、签发/撤销审计与当前资格 | MAB专业Gate体系和发布服务存在资格校验调用；Admin当前没有专业Gate治理工作区的可证实完整界面 | 专业Gate与Reviewer分离；生产资格链及当前数据库状态不可由本轮源码阅读宣称PASS |
| 用户账号 User | user_id、email、username、roles、status、created_at | Operator用户列表、启用/禁用API存在 | 已实现基础用户管理；列表最多返回200条，UI角色编辑未接入 |
| 账户角色 Role | member、creator、operator、reviewer | auth.ts和ACL API存在；角色变更调用control.kad1_change_account | API/调用链已实现；数据库函数迁移和实际运行未验证 |
| 项目访问授权 | project owner、当前会话、项目范围 | Studio项目/资产接口通过服务端会话与数据库Owner/RLS边界读取 | 已实现当前所有者范围；未发现跨用户项目授权管理UI或已验证的跨项目委托模型 |
| 会话与撤权记录 | token hash、user_id、expires_at、session_not_before | auth.ts含可撤销会话逻辑；Gate撤权包装器明确失败关闭 | 会话撤销有实现路径；专业Gate撤销当前Operator兼容API不具备完成能力 |
| Admin操作审计 | actor、action、target、reason、timestamp、result | Reviewer决策、发布、使用事件等存在各自业务记录；未发现统一覆盖Admin所有管理动作的审计工作面 | 部分业务留痕；统一审计视图与完整性未验证 |
| 机器前置质控报告 | ruleset/version、对象版本、检查项、evidence、severity、uncertainty、result | Admin没有可验证的统一Agent/机器质控入口；资产validation字段不等于完整报告 | 未发现完整实现；属于本轮建议新增治理信息层 |
| 资产存档/治理状态 | review decision、archive status、validity、superseded/withdrawn | 资产有修订、访问状态、撤回及使用记录；未发现独立人工资产审核/存档流程 | 部分生命周期数据存在，正式审核/存档业务流程未证实 |

### 2.2 当前Admin九个工作区承载的对象

R1已确认九个工作区仍是当前业务基础。本轮从治理对象角度归纳如下：

- 运行概览：待审作品、待Reviewer签核、知识摘要、用户计数等聚合信息；并非完整跨域风险台账。
- 资格审核：实际承载Reviewer对精确作品修订的作品发布审核决定；不是专业G0—G5签发工作台。
- 作品审核：Operator视角的投稿、待修改、已通过待发布、已拒绝队列。
- 发布管理：已发布作品、发布执行、下架/撤回；定时发布与下架历史列表仍有占位。
- 知识资产：当前账号有权访问项目内的资产、版本、来源/依赖、权利、验证、使用和引用信息。
- 权限与撤权：现有UI主要为说明；ACL角色变更与rights/invalidate API存在，但撤权包装器对专业Gate撤销明确返回独立Gate服务必需。
- 用户管理：账号列表、启用/禁用；角色编辑API未接入UI。
- 数据统计：当前面板占位；metrics API提供部分真实计数但没有被面板完整消费。
- 系统设置：ExecutionReadiness只读配置就绪检查，不是系统设置编辑器。

### 2.3 必须保持的对象身份分离

1. Work与Asset不是同一对象。作品是面向用户的创作成果；知识资产是研究形成、可被引用和复用的知识单元。
2. Work与WorkRevision不是同一对象。审核、发布、撤回必须锚定精确revision。
3. Asset与AssetRevision不是同一对象。引用、权利和使用记录应锚定精确资产修订。
4. SubmissionSnapshot是投稿时冻结的审核材料快照，不等于作品正文，也不应被后续修改覆盖。
5. ReviewerDecision不是专业Gate资格。Reviewer审核作品发布依赖（知识引用与媒体权利），不能签发或替代G0—G5。
6. PublishedPointer是公开消费入口，不等于作品正文或审核决定；它应精确指向通过治理的修订。
7. 机器Validation/QualityFinding不是人工审核结论；专业Gate资格也不是机器质量评分。
8. Owner是产品/项目治理责任主体，不是当前账户角色数组中的普通角色；不能把Owner责任自动转成Operator权限。

---

## 3. 三大治理业务域

### 3A. 作品治理域

#### 3A.1 业务对象和关系

作品治理链由以下对象组成：

- Project：项目归属和所有权上下文；
- Work：作品身份；
- WorkRevision：具体作品版本和正文；
- SubmissionSnapshot：投稿时冻结的版本及依赖材料；
- WorkAssetReference：作品对知识资产修订、来源和媒资的精确引用；
- MachineFinding：机器检查发现（当前Admin完整对象尚未实现）；
- ReviewerDecision：独立Reviewer对精确作品修订的审核结果；
- OperatorAction：发布/撤回等运营执行；
- PublishedPointer：指向当前公开修订；
- PostPublishEvent：消费、投诉、撤权、版本失效等发布后事件（当前Admin统一治理台账未发现）。

作品治理不能只看“作品通过/不通过”。至少要分辨四类判断：

1. **作品表达质量：** 主题、叙事、结构、历史解释、时间/空间/关系表达、与当下生活的连接及整体体验。属于人工专业判断，机器可以提供辅助线索，不能自动定论。
2. **引用资产质量：** 作品引用的资产是否有来源、证据、认识状态、资格和版本支撑。属于资产自身治理及专业Gate判断。
3. **引用/媒资权利：** 对具体用途、消费者和动作是否获准；必须按当前状态核验。
4. **发布准入：** Reviewer决定、独立专业资格、媒体逐动作权利、投稿快照和精确修订绑定等条件是否同时满足；Operator负责执行已获准的发布动作，不负责创造资格。

#### 3A.2 作品状态与治理转换

当前源码可见的关键状态包括draft、submitted、approved/rejected等编辑裁决状态、published，以及下架/撤回后的公开指针变化；Studio正式链还通过投稿快照和正式编辑裁决服务管理修订。R1所见Operator队列另有待修改状态。

建议后续统一表达为“对象状态 + 资格状态 + 权利状态 + 治理决定 + 发布状态”多个并行维度，不要把它们压缩成单一绿色/红色状态。具体状态机由后续合同核定，本报告不预设新状态枚举。

#### 3A.3 角色职责

| 角色 | 责任 | 不得执行/不得替代 |
|---|---|---|
| Creator | 在项目内形成作品、引用资产并提交指定修订 | 不得自行授予作品发布资格 |
| 机器/墨痕 | 检查结构、引用完整性、缺失/冲突/异常和风险，整理审核材料 | 不得作历史事实终审、专业资格签发或发布授权 |
| Reviewer | 对精确WorkRevision及其知识引用/媒体权利依赖作独立作品发布审核 | 不得代替专业G0—G5 Gate；不得自审自己的作品 |
| 专业Gate | 按专业合同对对应知识对象/资格作独立签发、维持或撤销 | 不得由Reviewer、Operator或Creator冒签 |
| Operator | 在审核及资格/权利前置满足后执行发布、定时任务、下架/撤回等运营动作 | 不得代签Reviewer或专业Gate，不得绕过准入条件 |
| Owner | 决定产品政策、重大风险例外、权限扩大和授权边界；承担产品/项目治理责任 | 不因Owner身份自动获得普通角色或越过独立审核/Gate |

#### 3A.4 当前能力判断

- 已实现：作品投稿列表、Reviewer待签核队列、Reviewer决定API、Operator发布/已发布列表、下架/撤回入口、正式投稿快照和精确修订绑定相关服务。
- 部分实现：待修改/退回呈现、定时发布列表、撤回历史、作品与资产的可视化引用关系、发布后风险追踪。
- 已定义但未证实：完整专业Gate运行与当前资格状态在Admin内的可视化审阅；数据库发布函数、RLS和生产环境端到端状态。
- 未发现：机器对作品表达效果的自动质量评分或Admin统一前置质控材料；不可将ExecutionReadiness或metrics误认为作品质控。
- 后续建议：为每个待审作品提供精确修订、投稿快照、资产引用、证据与权利依赖、机器发现、未解决风险和人工决策之间的可追溯关系；这是信息需求，不是页面方案。

### 3B. 知识资产治理域

#### 3B.1 资产生命周期与关系

资产的治理对象至少包括：

- 资产身份及类型（当前代码允许13类asset_kind）；
- 资产修订及正文；
- 原始来源、来源版本和定位信息；
- 依赖资产、证据/主张/解释关联；
- 认识状态、内容状态和访问状态；
- 按动作记录的权利状态与授权范围；
- 存储验证结果、专业Gate资格；
- 被哪些作品/资产引用及使用事件；
- 修订替代、撤回、失效及受影响对象。

资产进入治理的上游是Studio项目研究/创作过程。资产可以被作品或其他资产引用；被引用时应记录精确revision，而非只记录资产ID。资产自身的来源质量、认识状态、权利与资格必须独立判断，不能因引用它的作品质量好而豁免。

#### 3B.2 机器与人工分别判断什么

机器可先检查：必填字段/类型、来源引用是否存在、引用目标是否可解析、依赖是否缺失、版本是否移动、结构/重复/异常、动作权利字段是否未知或受限、存储验证是否有结果、使用事件和反向引用是否能解析。

人工必须判断：来源可信度与史料语境、证据是否真正支持主张、史实/推断/争议的边界、知识解释是否成立、资产是否达到存档/复用标准、权利证据是否足以支撑具体用途、冲突是否可接受以及是否需要补证。

专业Gate按既有G0—G5合同承担独立专业资格判断；Admin不得创建一套平行资格签发机制。

#### 3B.3 当前能力判断

- 已实现：项目内资产列表、修订历史、来源/依赖引用、回链报告、使用事件、按动作权利、权限范围、验证摘要和特定consented_feedback撤回能力。
- 部分实现：资产质量提示和缺口汇总、反向引用/依赖解析、消费阻断原因；当前检查器可以显示这些信息，但未证明形成完整人工审核/存档决策流。
- 已定义但未证实：13类资产全量生命周期合同与每类对象的独立Gate质量结果在当前Admin中完整可视化。
- 未发现：平台级跨用户资产目录、统一资产审核队列、人工存档/退回决定、完整资产变更影响图、Admin Agent自动质控工作流。
- 访问边界：当前私有资产检查器通过`/api/studio/projects`与`/api/studio/assets`读取当前会话所有者有权访问的项目。跨用户、跨项目访问不得由Operator身份推定；未来若需要，必须有独立授权、最小范围校验、访问目的、期限和审计。

#### 3B.4 资产变更与影响追溯

资产发生新修订、权利变化、资格撤销或来源失效时，治理系统应能区分：

- 直接引用该精确修订的作品；
- 通过依赖链间接依赖该资产的其他资产/作品；
- 已经发生的历史使用事件；
- 仍在公开消费的作品修订；
- 仅存在候选关系、无法确认的潜在影响。

当前检查器已读取引用回链和使用事件，属于影响分析的基础材料；但本轮没有证据证明它能给出覆盖完整依赖闭包的“受影响作品清单”，更不能认定空回链等于无影响。该能力状态为部分实现/待验证。

### 3C. 用户与平台治理域

#### 3C.1 治理对象

- User/Account：账号身份、状态、注册信息；
- Role：member、creator、operator、reviewer；
- ProjectOwnership/ProjectScope：项目所有者和项目访问范围；
- ProfessionalQualification：G0—G5专业资格及其有效期/撤销状态；
- PermissionGrant：针对特定对象/项目/动作的授权（现有平台是否具备完整独立授权对象，本轮未证实）；
- Session：登录会话、撤销和失效边界；
- AdminAction/AuditEvent：角色变化、启停、授权、撤权、审核和发布操作的行为记录。

#### 3C.2 角色与权限来源

| 权限来源 | 现有依据 | 治理含义 |
|---|---|---|
| 账户角色 | auth.ts的member/creator/operator/reviewer | 决定平台级入口/操作能力；服务端仍需逐请求校验 |
| 项目归属 | Studio项目owner_user_id及项目生命周期 | 决定私有项目资产的默认可访问边界 |
| 专业资格 | 独立G0—G5 Gate体系 | 资格必须由相应专业Gate签发；不是账户角色 |
| Reviewer职责 | reviewer角色及作品审核API | 只负责作品发布审核 |
| Operator职责 | operator角色及Admin API | 运营发布、用户管理等被明确授权的操作；不因此获得所有私有项目访问权 |
| Owner责任 | 产品/项目治理责任及Owner授权 | 是决策责任，不是普通账户角色；具体操作权限须另有明确授权 |
| 会话有效性 | 账户active状态、签名会话、可撤销会话机制 | 账号禁用/会话撤销应影响后续请求，运行效果仍需独立验证 |

#### 3C.3 当前能力判断

- 已实现：Operator读取用户列表（最多200条）、启用/禁用账号、角色变更API；会话认证和撤销逻辑存在。
- 部分实现：用户管理UI未接入角色编辑；权限/撤权面板没有完整控件；操作审计分散在业务记录中。
- 已定义但未证实：ACL数据库函数中的禁自改、Reviewer双钥匙、末位保护等约束，源码注释有说明，但本轮未读取数据库函数定义或执行数据库正反验证。
- 未实现/未证实：跨用户项目授权的完整Grant/Revocation工作流、项目级授权审计界面、完整专业资格人员/资质治理视图、统一Admin审计时间线。
- 专业Gate撤销：`/api/admin/rights/invalidate`目前调用`revokeGate`兼容包装器；该包装器明确返回`INDEPENDENT_GATE_REVOCATION_REQUIRED`，不能把API路由存在写成撤权成功能力。

---

## 4. 机器前置质控与人工治理关系

### 4.1 四种不可混同的治理判断

| 判断层 | 主要问题 | 执行主体 | 结果性质 |
|---|---|---|---|
| 机器结构/完整性检查 | 数据是否齐全、引用是否可解析、是否存在异常/重复/缺失 | 机器/墨痕及确定性校验服务 | 机器发现/风险提示，不等于内容正确 |
| 人工内容与效果审核 | 历史表达、叙事、证据解释、内容效果是否成立 | 人工治理负责人/Reviewer按职责分工 | 人工审核意见/作品决定 |
| 专业资格Gate | 知识对象是否满足对应专业标准、资格是否有效 | 独立专业Gate主体 | G0—G5专业资格结果 |
| 发布运营执行 | 是否在全部前置条件满足后执行发布/撤回 | Operator | 发布指针/撤回动作回执 |

机器质控不是第五种专业Gate，也不能用机器分数代替专业资格。Reviewer作品审核不是专业Gate。Operator只执行已授权的运营动作。Owner决定产品政策和重大授权，不替代专业审核。

### 4.2 机器检查能力分层

| 检查项 | 机器可执行的部分 | 当前工程证据 | 结果如何使用 |
|---|---|---|---|
| 结构/字段完整性 | 类型、必填项、格式、修订绑定、幂等冲突 | Studio资产API及数据访问服务有请求结构、类型和引用校验 | 可阻断格式错误；不能判断内容意义 |
| 来源/证据引用 | 引用是否登记、目标是否存在、定位/版本是否完整 | source_refs、references报告、回链摘要 | 缺失/不可解析应形成待处理问题；存在不等于可信 |
| 依赖与重复 | 重复候选、依赖缺失、循环/异常引用 | 当前资产视图可读依赖/回链；统一重复识别工作流未发现 | 可作为筛选/提示；需人工确认语义重复 |
| 权利与用途 | 按read/quote/display/download/adapt/external_processing检查状态、scope和freshness | rights_by_action、permission_scope、use events；发布链重新核验权利 | 未知/冲突/过期/受限不得自动通过 |
| 资产存储验证 | 结构/持久化/验证状态是否已记录 | validation字段和CHECKED摘要 | 只代表相应存储检查；不代表G资格或事实正确 |
| 专业资格 | 读取当前资格状态、依赖对象与版本是否匹配 | 发布链调用资格校验；Admin完整Gate展示未证实 | 机器可以读取/比对回执；资格签发仍属独立Gate |
| 作品内容效果 | 结构、长度、章节缺失、引用覆盖、叙事异常候选 | 本轮未发现Admin统一作品质量检查器 | 可建议未来机器辅助；不能自动给历史解释或整体效果终审 |
| 冲突与不确定性 | 检测同一对象的互斥字段、年代异文、来源不一致、UNKNOWN | EXP/知识合同保留不确定性原则；Admin统一报告未发现 | 必须显式保留冲突和未知，不得“清洗”为通过 |

### 4.3 机器结果的治理状态

建议后续机器检查记录至少能表达：检查对象及精确版本、规则/模型版本、执行时间、检查范围、发现项、证据引用、严重性、置信/不确定性、未检查项、失败原因、人工覆核状态和后续处置。

这是一项R2建议的数据与信息要求，不表示当前已有统一QualityReport对象。

机器结果应分为：
- **硬性结构失败：** 可以阻断进入人工队列或发布动作，但必须给出明确规则和修复条件。
- **可疑/异常发现：** 作为人工优先级筛选和风险提示，不自动判错。
- **未知/无法检查：** 不能解释为通过；应显示未检查原因。
- **专业判断待定：** 交由对应专业Gate或人工审核。
- **权利未决：** 在具体动作/用途许可核清前保持HOLD。
- **机器检查通过：** 仅表示列明的机器规则通过，不代表事实、资格、作品质量或发布授权通过。

### 4.4 人工修改机器判断后的留痕

人工不得覆盖或删除原机器发现。若人工判断机器发现不适用、误报或已补证，应保留原检查结果，并新增人工处置记录：处置人、时间、对象修订、原发现ID、理由、引用证据、处置结果、是否需要重新运行检查。对于Owner授权例外，也必须保留授权主体、范围、期限、理由及其不覆盖专业Gate的说明。

---

## 5. 治理对象关系图

以下为R2业务关系图，不是数据库ER图，也不是最终页面/导航结构。实线表达已确认的业务依赖，虚线表示建议新增或当前尚未形成完整实现的关系。

```mermaid
flowchart TB
  subgraph A["A｜作品治理域"]
    P["Studio Project"]
    W["Work"]
    WR["WorkRevision（精确修订）"]
    SS["SubmissionSnapshot（投稿冻结快照）"]
    MR["Machine Findings（机器前置检查）"]
    RV["Reviewer Decision（作品审核）"]
    OP["Operator Action（发布/撤回执行）"]
    PP["Published Pointer"]
    P --> W --> WR
    WR --> SS
    WR -.-> MR
    SS --> RV
    RV --> OP --> PP
  end

  subgraph B["B｜知识资产治理域"]
    AS["Knowledge Asset"]
    AR["AssetRevision"]
    SR["Source / Evidence"]
    DR["Dependency References"]
    RT["Rights & Permission Scope"]
    VAL["Storage Validation"]
    G["Professional G0–G5 Gate"]
    UE["Use Events"]
    AS --> AR
    AR --> SR
    AR --> DR
    AR --> RT
    AR --> VAL
    AR --> G
    AR --> UE
  end

  WR -->|"精确引用资产修订/媒资"| AR
  AR -->|"反向引用/依赖"| WR
  PP -->|"公开消费同一修订"| WATCH["WATCH"]
  G -->|"资格状态参与准入"| RV
  RT -->|"逐动作权利参与准入"| RV
  MR -->|"精选发现与依据"| RV

  subgraph C["C｜用户与平台治理域"]
    U["User / Account"]
    ROLE["Account Roles"]
    PROJ["Project Ownership / Scope"]
    GRANT["Project Grant（需核实/建议补齐）"]
    SESSION["Session / Revocation"]
    AUD["Admin Audit Events"]
    U --> ROLE
    U --> SESSION
    U --> PROJ
    U -.-> GRANT
    U --> AUD
  end

  U -->|"Creator"| P
  U -->|"Reviewer"| RV
  U -->|"Operator"| OP
  U -->|"专业授权主体"| G
  OWNER["Owner：产品/项目治理责任"] -.->|"决策/授权，不是普通角色"| AUD
  OP --> AUD
  RV --> AUD
  G --> AUD
```

### 5.1 图中关系解释

1. Studio项目约束作品的所有权和项目上下文；作品修订是审核与发布的精确对象。
2. 投稿快照冻结当时提交内容和依赖，避免审核时对象漂移。
3. 作品修订引用资产修订、来源/证据和媒资；资产质量与作品表达质量分别治理。
4. 机器前置检查把发现、证据和未知项交给人工，不替代Reviewer或专业Gate。
5. Reviewer对作品发布依赖作独立审核；专业Gate对知识资格作专业签发；Operator执行发布。
6. 发布指针指向获准的精确WorkRevision；WATCH消费必须重新核当前资格、权利和consumer边界。
7. 资产修订与作品之间需要双向可追溯：从作品可查看所引用资产，从资产可查看受影响作品和使用记录。
8. 用户角色、项目归属、专业资格和Owner授权是不同权限来源，不能合并为一个“管理员权限”。
9. 统一Admin审计事件与机器发现处置链目前没有完整证据，图中作为治理信息需求/建议关系，不代表已存在表或接口。

---

## 6. 六个关键治理场景

### 场景1｜Studio作品首次提交并进入Admin

- **触发条件：** Creator在Studio对某个WorkRevision发起正式投稿。
- **涉及对象：** Project、Work、WorkRevision、引用的AssetRevision/Source/Media、SubmissionSnapshot、提交身份。
- **机器执行：** 校验提交对象、项目归属、精确修订、引用结构、资产版本/资格、媒资动作权利及投稿前置条件；将未知/冲突/缺失保留为问题。
- **人工判断：** 本场景不要求人工即时判定作品质量；治理负责人应能确认投稿材料是否完整、对象是否正确进入队列。
- **责任角色：** Creator提交；服务端执行确定性检查和投稿快照；Admin治理负责人接收；后续Reviewer承担独立作品审核。
- **关键证据/记录：** work_id、revision_id、project_id、提交者、投稿时间、snapshot_id、引用资产修订、来源/权利/资格检查回执。
- **结果/后续影响：** 形成不可混淆的投稿快照和待治理对象；若资格、权利或绑定缺失则失败关闭，不进入“已提交成功”。
- **现有工程支持：** **部分支持/静态源码可证。** `publication.ts submitWork`调用正式资格检查和formalSubmit；`formal-publication-chain.ts`存在ST-08快照适配。真实数据库函数、RLS和当前生产环境行为未验证。Admin待审队列存在，但完整投稿依赖关系尚未在治理界面集中表达。

### 场景2｜机器完成前置检查，向人工提供精选审核材料

- **触发条件：** 投稿/资产修订进入治理队列，或资产发生新修订、权利变化、资格变化。
- **涉及对象：** WorkRevision/AssetRevision、source_refs、dependency_refs、rights、validation、Gate回执、MachineFinding、规则版本。
- **机器执行：** 对字段、引用、版本、依赖、重复、异常、权利状态、资格回执和缺失项进行确定性/模型辅助检查；按风险与未解决问题整理材料。
- **人工判断：** 判断机器发现是否影响历史事实、证据充分性、作品表达和治理结论；对模型推断、冲突、未知和权利疑点作专业复核。
- **责任角色：** 机器/墨痕负责检查与整理；人工治理负责人负责专业判断；专业Gate只处理其资格职责范围。
- **关键证据/记录：** 检查对象版本、规则/模型版本、运行时间、发现项、来源证据、未检查项、风险等级、不确定性、人工处置。
- **结果/后续影响：** 形成可供人工审阅的精选治理材料；未知、冲突和失败检查继续保持待处理。
- **现有工程支持：** **局部机器校验存在，统一前置质控工作流未发现。** Studio资产API/存储有格式和引用校验，资产视图有validation/rights/backlink/use-event摘要，发布链重新核验资格和权利；但Admin没有可验证的Agent Runtime、统一质量报告、风险队列或人工复核回写流程。

### 场景3｜人工审核作品，发现问题并要求修订

- **触发条件：** Reviewer接收指定WorkRevision及其投稿快照和依赖材料。
- **涉及对象：** Work、WorkRevision、SubmissionSnapshot、MachineFinding、ReviewerDecision、资产/证据/权利依赖。
- **机器执行：** 提供引用关系、证据回查、版本变化、机器检查发现和未解决风险；不得代替审核结论。
- **人工判断：** Reviewer判断作品发布依赖是否满足；治理负责人/编辑判断历史表达、叙事和作品效果；对需要修改的内容给出明确修订意见。
- **责任角色：** Reviewer签署作品发布审核决定；Creator根据意见修订；Operator不得代签Reviewer；专业Gate独立处理知识资格。
- **关键证据/记录：** 精确revision、snapshot、Reviewer身份、decision、note、时间、被引用资产修订、未解决问题和后续新修订关系。
- **结果/后续影响：** 通过则进入Operator可执行发布的前置状态；拒绝/要求修改则回到Creator修订，形成新修订并重新提交，不能把旧修订的决定自动转移到新修订。
- **现有工程支持：** **核心通过/拒绝支持；完整退回修订闭环部分支持。** Reviewer待审队列和决策API已存在；正式链服务支持CHANGES_REQUESTED，但当前Admin调用及决策API暴露的主要决定值为approved/rejected；R1确认Operator队列有待修改状态。退回原因、修订任务与新修订重新投稿之间的端到端闭环需后续工程映射核实。

### 场景4｜知识资产审核、存档及被作品引用后的追溯

- **触发条件：** Studio产生资产修订；或资产拟进入可复用/可存档状态；或作品引用某资产修订。
- **涉及对象：** Asset、AssetRevision、SourceRef、DependencyRef、Rights、Validation、G0—G5资格、WorkRevision、UseEvent。
- **机器执行：** 检查类型/字段、来源和依赖是否可解析、修订一致性、权利状态、验证结果、使用记录和引用回链。
- **人工判断：** 判断来源可信度、证据是否支持主张、认识状态、争议和解释边界、是否达到存档/复用标准；必要时交专业Gate。
- **责任角色：** 资产形成者/项目Owner；人工资产治理负责人；独立专业Gate；作品Reviewer只在作品发布审核中核引用依赖，不接管资产专业资格。
- **关键证据/记录：** asset_id、revision_id、类型、来源版本/locator、认识状态、验证结果、权利/用途、Gate回执、存档/退回决定、被引用作品和use events。
- **结果/后续影响：** 资产被存档或保持待补证/受限状态；作品引用时固定精确修订并记录用途；资产合格不自动使作品合格。
- **现有工程支持：** **资产读取和追溯部分支持，人工审核/存档工作流未证实。** Admin可读资产修订、来源/依赖、权利、验证、使用事件和引用报告；本轮未找到完整人工资产审核、存档决定或独立资产审核队列。

### 场景5｜知识资产发生变化，识别受影响作品

- **触发条件：** AssetRevision更新、来源证据修订、权利变更/撤回、专业Gate资格失效或资产访问状态变化。
- **涉及对象：** AssetRevision、SourceRef、DependencyRef、Rights、GateAudit/Qualification、WorkRevision、PublishedPointer、UseEvent。
- **机器执行：** 从精确资产修订反查直接引用、依赖链和使用事件；比较新旧版本；识别公开作品、待审作品及未知/不可解析的引用；按当前用途重核权利和资格。
- **人工判断：** 判断变化是否影响事实结论、叙事表达、发布合法性；决定补证、重新审核、撤回/暂停消费或保持原修订并说明边界。
- **责任角色：** 机器做影响候选扫描；资产治理负责人/Reviewer判断影响；专业Gate负责资格撤销/重签；Operator执行获准的下架/撤回；Owner处理重大风险政策和授权。
- **关键证据/记录：** 变更前后revision、来源/权利/Gate差异、反向引用清单、use events、影响判定、人工决定、发布指针变化及撤权回执。
- **结果/后续影响：** 形成受影响对象清单和逐项处置状态；不能解析或无法确认的依赖标记未知，不得当作无影响。
- **现有工程支持：** **部分支持，完整影响闭环未验证。** 资产检查器读取backlink/use-event；发布链和WATCH按当前资格/权利重新核验；但Admin未显示完整受影响作品网络/处置队列，未证明资产变更会自动产生影响清单或触发Reviewer/Operator治理任务。

### 场景6｜用户角色或项目权限变更、授权或撤销

- **触发条件：** 新用户入驻、岗位变化、角色调整、账号禁用、项目协作授权变化、权限到期或撤销请求。
- **涉及对象：** User、Role、ProjectOwnership/Scope、PermissionGrant、Session、专业资格、AdminAction/AuditEvent。
- **机器执行：** 校验动作者权限、目标账号状态、角色组合约束、自改限制、末位保护、Reviewer独立性、项目范围、会话有效性；撤权后阻断后续请求并记录结果。
- **人工判断：** 确认授权目的、对象、范围、期限和必要性；涉及扩大跨项目/跨用户访问、授予Operator/Reviewer或重大权限例外时，按Owner授权政策处理。
- **责任角色：** Operator执行已授权账号管理；Owner负责产品/项目级重大授权和政策；数据库/权限服务执行最小权限约束；专业Gate负责专业资格授予/撤销。
- **关键证据/记录：** actor、target user、原角色/新角色、项目/资源范围、动作、理由、期限、授权人、时间、数据库回执、会话撤销和审计事件。
- **结果/后续影响：** 角色/账号状态更新；旧会话失效；项目访问按新范围重新判权；专业资格需走独立Gate，不由ACL角色变更替代。
- **现有工程支持：** **账户角色和启停API部分支持；项目授权和完整审计未证实。** `/api/admin/acl`与用户状态API调用`control.kad1_change_account`，但数据库函数和迁移未运行验证；用户UI未接角色编辑。Studio私有项目接口按所有者会话取数；未发现完整跨项目授权管理。Gate撤销兼容API当前失败关闭，不可宣称撤权已可执行。

---

## 7. 权限与责任边界总表

| 主体 | 可负责的事项 | 不可越过的边界 |
|---|---|---|
| Creator | 创建项目内作品/资产、修订、提交 | 不能自授发布资格、不能自审独立Reviewer决定 |
| 机器/墨痕 | 结构检查、引用解析、重复/异常候选、权利字段核对、风险整理、影响扫描 | 不签发专业Gate、不判定历史事实终审、不代替Reviewer/Owner |
| 人工治理负责人 | 查看机器证据、作品效果审核、资产审核/存档判断、处置问题 | 不得伪造机器检查通过或专业Gate资格 |
| Reviewer | 对精确作品修订作独立发布审核 | 不替代专业G0—G5资格；不得自审 |
| 专业Gate | 对其专业范围内对象签发/维持/撤销资格 | 不承担作品整体叙事效果审核或运营发布 |
| Operator | 用户/账号管理、获准作品发布/撤回及运营动作 | 不代签Reviewer/专业Gate；不默认跨用户读取私有资产 |
| Owner | 产品与项目治理决策、重大授权、例外政策、阶段门签收 | 不是普通账户角色；不得把责任主体身份直接转换成系统权限 |
| 系统/服务 | 对每次请求执行当前会话、角色、项目、对象、用途、权利和资格校验 | 不以UI按钮、旧快照或历史通过结果代替当前授权 |

### 7.1 四项Owner正式继承判断的落实

1. 九个Admin工作区保留业务职责基础，后续可重组分组/层级/命名；R2不决定导航方案。
2. 当前项目内知识资产检查能力保留；跨用户/跨项目访问必须独立授权、校验和审计。
3. Owner继续作为产品/项目责任主体，不新增普通账户角色；Owner决策责任与日常Operator操作权限分离。
4. Reviewer只负责作品发布审核；G0—G5资格由专业Gate负责；Operator不得替代专业资格或Reviewer签发。

### 7.2 当前必须保持的失败关闭情形

- 作品修订或投稿快照无法精确绑定：不得提交/发布。
- 来源、依赖、资产修订或媒资无法解析：保持问题状态，不推断无依赖。
- 权利状态为unknown/restricted/过期或用途不匹配：不得自动放行相应动作。
- 专业资格缺失、过期或无法核验：不得把Reviewer通过当作替代资格。
- Reviewer身份无效或发生自审冲突：拒绝决定。
- Operator不具备当前授权或发布条件未满足：拒绝发布。
- 跨用户/跨项目访问没有明确授权：拒绝读取。
- Gate撤销没有独立Gate服务回执：不得报告撤销成功。
- 机器检查未执行或结果未知：不得按PASS处理。

---

## 8. 可视化信息需求（仅定义“需要看懂什么”）

本节不指定图表样式、页面布局或组件，只明确未来治理者必须能回答的问题。

| 信息对象 | 治理者必须看懂的问题 | 应保留的关联/证据 | 当前可用基础 | 当前缺口 |
|---|---|---|---|---|
| 作品结构与修订 | 作品由哪些部分组成？本次审核的是哪个修订？与上版差异是什么？ | Work→Revision→Snapshot、章节/结构、作者、提交时间 | WorkRevision、投稿队列 | 作品结构可视化、版本差异与审核锚点未证实 |
| 作品知识引用网络 | 作品引用了哪些资产/证据？哪些是关键依赖？ | 精确AssetRevision、SourceRef、DependencyRef、Media rights | 资产引用和依赖数据 | 作品侧完整引用网络和依赖完整性状态不足 |
| 知识资产来源证据链 | 资产来自哪里？原件版本/定位是什么？证据支持哪项主张？ | Source/version/locator、evidence、claim、epistemic status | source_refs、validation、来源/依赖摘要 | 主张—证据的完整可视化和原件回查深度未证实 |
| 资产被引用网络 | 哪些作品/资产使用此资产？是否引用旧修订？ | 正反向引用、使用事件、consumer、purpose | references report、use events | 反向依赖闭包和受影响作品清单未证实 |
| 资产变更影响范围 | 哪些待审/已发布作品可能受影响？哪些已重新核验？ | 变更差异、引用修订、权利/Gate状态、发布指针 | 部分backlink/use event和WATCH资格检查 | 自动影响分析、处置进度和责任分派未发现 |
| 机器检查与风险 | 检查了什么、没检查什么？依据是什么？风险是否解决？ | 规则版本、对象版本、检查结果、证据、severity、uncertainty、人工处置 | 零散校验、validation字段、发布准入错误 | 统一QualityReport/风险台账未发现 |
| 人机判断关联 | 哪条机器发现影响了哪项人工决定？人工为何接受/驳回？ | finding_id、Reviewer note、证据、人工override理由 | Reviewer决定和资产信息分别存在 | finding与decision的可追溯关联未发现 |
| 角色/授权范围 | 某人能做什么？依据角色还是项目授权？能访问哪些对象？ | user、role、project、grant、resource、action、scope、expiry | 角色API、项目Owner边界 | 跨项目授权对象及可视化范围未证实 |
| 权限变更历史 | 谁在何时授予/撤销了什么权限？旧会话是否失效？ | actor、target、before/after、reason、approval、session revocation | 账户状态/角色API、session撤销代码 | 统一授权审计和运行验证不足 |
| 状态变化与治理历史 | 对象如何进入治理、被谁处理、发生了什么变化？ | 时间序列、revision、snapshot、decision、publish/withdraw、audit | 部分对象级记录 | 跨对象统一时间线未发现 |

### 8.1 表达原则

- 以对象关系和证据链为中心，不以单一KPI替代对象状态。
- 同时表达对象状态、资格状态、权利状态、机器检查状态和人工决定；不将它们合并为一个总分。
- 对每个结论提供可回查的对象版本、来源、规则或审核记录。
- 未知、冲突、推断、未检查和不可解析应有独立语义，不能被颜色或“完成率”掩盖。
- 显示风险时同时说明影响对象、影响范围、当前责任人和下一步处置状态；这些字段如尚无数据，应明确显示缺失。
- 机器发现与人工决定应可互相追溯，但不能把人工override改写为机器原始结果。
- 从作品到资产、从资产到作品、从用户到授权对象、从决定到执行结果应能双向回查。

---

## 9. 已有能力、缺失能力与建议新增汇总

| 能力 | 分类 | R2结论 |
|---|---|---|
| 九个Admin工作区和主要业务职责 | 已实现/部分实现 | 继承业务基础，不机械保留九个独立菜单 |
| Work/WorkRevision、投稿、Reviewer决定、发布指针 | 已实现/部分实现 | 主链对象已存在；运行与端到端验收未在本轮执行 |
| 精确投稿快照和正式发布适配 | 已实现源码路径 | formalSubmit/formalDecide/formalPublish适配存在；数据库当前环境未验证 |
| 项目内私有知识资产检查 | 已实现 | 保留Owner/项目范围边界 |
| 资产修订、来源/依赖、权利、使用记录 | 已实现/部分实现 | 有数据读取和摘要；不等于完整人工资产治理 |
| 机器确定性校验 | 局部已实现 | 请求格式、引用、权利/资格准入等有检查；未形成统一前置质控台 |
| 机器/墨痕统一质量报告和精选队列 | 未发现 | 建议新增信息/服务能力，待后续设计 |
| 人工知识资产审核、存档、退回 | 未证实 | 需要定义治理责任和对象状态，不能把当前资产列表当成审核闭环 |
| 资产变更影响分析闭环 | 部分实现 | 有引用回链和使用事件；完整受影响对象闭包/任务追踪未证实 |
| 角色变更和账号启停 | API已实现、UI部分实现 | 数据库函数与运行测试未验证 |
| 项目级跨用户授权 | 未证实 | 不能默认Operator拥有跨项目私有数据访问 |
| 统一Admin操作审计 | 部分/未证实 | 业务记录分散，统一治理视图未发现 |
| Reviewer与专业Gate分离 | 已明确 | 作为不可更改的治理合同 |
| Owner责任与普通账户角色分离 | 已明确 | 不新增owner普通角色 |
| 治理对象关系网络、状态变化与证据可视化 | 建议新增表达能力 | 本阶段只定义信息需求，不确定表现形式 |

---

## 10. 对后续R3、R4、R5的输入

本节仅提供输入，不启动后续任务。

### R3｜治理旅程与工作面架构输入

- 以三大治理域为业务边界，但不要将其机械转换为三个一级菜单。
- 以治理对象生命周期和待处理事项为组织依据，区分作品、资产、用户/授权对象。
- 保留九个现有工作区的业务职责；后续判断哪些属于主治理流程、哪些属于辅助/观察/配置。
- 作品治理必须连接Studio投稿快照、Reviewer决定、专业资格、Operator发布和WATCH消费。
- 资产治理必须连接来源/证据/权利/版本/资格/被引用作品。
- 用户治理必须区分账户角色、项目授权、专业资格和Owner授权。
- 机器质控应作为治理材料准备/筛选层，而非第四个审批角色或平行Gate。

### R4｜可视化与信息表达输入

- 重点研究作品结构/引用网络、资产证据链、资产反向引用与影响范围、人机判断关联、权限范围与变更历史。
- 不以卡片数量或表格密度解决可视化问题。
- 为对象关系、时间变化、风险、证据回查和不确定性表达建立可维护的可视化语义。
- 先核对数据是否真实存在、关系是否完整，再决定表现方式。

### R5｜原型与工程映射输入

- 原型必须使用真实工程对象与当前可提供的数据，不得用虚构的“机器已通过”或模拟Gate结果填充。
- 明确哪些信息来自当前API，哪些属于建议新增服务/数据。
- 原型交互不能突破当前Owner/Project/Role/Gate/Rights边界。
- 真实运行、浏览器和数据库验收与静态设计自检分开记录。
- 继续继承PDW-00全局体验、PDW-01视觉语言、PDW-02 Studio交接、PDW-03证据可信度；不重建全局底座、不复制EXP/Studio布局。

---

## 11. 尚待Owner决策的问题

以下问题不阻止R2形成对象关系基线，但必须在相应后续设计/授权阶段得到明确答案：

| ID | 决策问题 | 影响 | 执行方建议 |
|---|---|---|---|
| OQ-01 | 知识资产是否需要独立于作品Reviewer的人工资产审核/存档责任人？ | 决定资产审核决定、存档状态和责任角色 | 建议设置明确的资产治理责任，但不必等同Reviewer或专业Gate |
| OQ-02 | 机器前置质控的哪些硬性失败可阻断进入人工队列，哪些仅作风险提示？ | 影响治理队列准入和风险分级 | 仅将确定性结构/权利硬约束设为阻断；语义/史实判断默认提示人工 |
| OQ-03 | 是否需要跨项目协作授权？若需要，授权范围、期限、审批和撤销政策是什么？ | 影响私有资产访问和项目授权模型 | 默认最小权限；跨项目必须显式授权和审计 |
| OQ-04 | 资产变更是否需要自动触发已发布作品复核/临时下架候选？ | 影响发布后治理责任和处置时限 | 建议先生成影响清单与人工复核任务，不由机器自动决定下架 |
| OQ-05 | 机器检查结果是否允许人工标记误报/接受风险？哪些情况必须Owner批准？ | 影响override留痕和例外治理 | 允许有理由的人工处置，但不得删除原始发现；高风险/权利/资格例外须按Owner政策 |
| OQ-06 | 是否建立统一Admin操作审计视图，覆盖角色、授权、Reviewer决定、发布和撤回？ | 影响责任追踪与事后审计 | 建议统一关联事件，不要求把各业务表合并为一张真源表 |
| OQ-07 | Reviewer作品审核是否需要明确“要求修改”作为独立决定，而不只是拒绝后由Operator标记待修改？ | 影响退回语义、修订关系和审核意见完整性 | 建议区分CHANGES_REQUESTED与REJECTED，并要求精确绑定原修订 |
| OQ-08 | 作品效果审核的最终责任是否由Reviewer承担，还是另设内容编辑/人文审读角色？ | 影响作品专业判断与Reviewer职责边界 | 建议在不扩大Reviewer既有权限前提下明确审核范围；新增角色需Owner批准 |
| OQ-09 | Owner重大授权在系统中需要何种显式记录形式？ | 影响授权证据和Owner责任留痕 | 建议记录授权范围、对象、期限、理由和不可覆盖的专业Gate限制 |

R2不替Owner回答以上问题，也不将建议新增角色或能力写成既有工程事实。

---

## 12. 自检结果与证据索引

### 12.1 R2自检清单

| 自检项 | 结果 | 说明 |
|---|---|---|
| R0/R1基线复用 | PASS | 以唯一PDW-04入口和R1盘查为基础，未重复开展全量九工作区盘查 |
| 当前main源码依据 | PASS_WITH_LIMITATIONS | 已读取关键页面、组件、API和服务；数据库函数/RLS未运行验证 |
| 现有对象与建议对象区分 | PASS | 已标明已实现、部分实现、未证实、未发现和建议新增 |
| 三大业务域 | PASS | 作品、知识资产、用户/平台分别梳理 |
| 机器与人工职责 | PASS | 机器检查、人工审核、专业Gate、Reviewer、Operator、Owner分开 |
| 对象关系图 | PASS | Mermaid图覆盖三域、交接、审核、发布、资产和权限关系 |
| 六个关键场景 | PASS | 每个场景均包含触发、对象、机器、人工、责任、记录、结果和支持状态 |
| 可视化信息需求 | PASS | 定义治理者需要理解的问题与现有数据缺口，未指定UI形式 |
| 四项Owner继承约束 | PASS | 九工作区、资产访问边界、Owner身份、Reviewer/Gate分离均保留 |
| 运行验收真实性 | PASS | 未将静态源码检查写成浏览器/数据库运行PASS |
| R3及以后阶段门 | PASS | 仅提供输入；R3保持NOT_STARTED |

### 12.2 关键源码证据索引

以下SHA均为本轮从GitHub main读取的Blob SHA，用于复核本报告所引用的实现事实。

| 路径 | Blob SHA | 本报告使用的证据 |
|---|---|---|
| `apps/web/app/admin/page.tsx` | `b182ab4bc141d9d40acfdd10af54fcd32888fd88` | Admin页面入口、readProductionRelationSummary、来源健康链接 |
| `apps/web/app/admin/AdminWorkbench.tsx` | `9acf3f1728efce66210de17252c4389651cf2f29` | 九工作区、角色判断、队列、Reviewer决定、发布、用户状态操作 |
| `apps/web/app/admin/KnowledgeAssetInspector.tsx` | `dbfa76f0589dff5d9e8bbdd07e584744b6b81464` | 项目/资产读取、修订、引用、使用事件、反馈撤回 |
| `apps/web/app/admin/knowledge-asset-view.ts` | `8d0ecf69224b05ad21247a753c5a185bf2c89200` | 来源/依赖缺口、权利摘要、验证与G资格边界、回链摘要 |
| `apps/web/lib/auth.ts` | `1d774d82cbe3fd8919125783f417d4663281b5f8` | 账户角色、会话校验与撤销 |
| `apps/web/lib/gate-review.ts` | `287b7a3a363892150454408e225d6b4a51103859` | Reviewer身份、作品发布审核与专业G5分离 |
| `apps/web/lib/publication.ts` | `08e0085fdc72b1ba24cef38426ccf9e6e5210666` | Work/Revision、投稿、发布、资格/权利准入 |
| `apps/web/lib/formal-publication-chain.ts` | `4962b42216ca79705d8a575953745875937ab527` | 正式修订绑定、投稿快照、编辑决定、发布/撤回适配 |
| `apps/web/lib/studio-assets.ts` | `9e8d3378554833c881e1e4f5e31cc275a0b2e937` | Studio资产仓储适配、错误/失败关闭语义 |
| `apps/web/app/api/studio/projects/route.ts` | `fce4a26173e52de66e541057a7b6666435311e27` | 当前会话项目列表和项目所有者边界 |
| `apps/web/app/api/studio/assets/route.ts` | `3e2720d3648262b4fb322f1cfd5ffd7c409220b8` | 资产、历史、引用、使用事件和项目作用域读取 |
| `apps/web/app/api/studio/assets/withdraw/route.ts` | `710523328c0b907aa0dab9c11c9b59a785b35f56` | 精确反馈资产修订撤回 |
| `apps/web/app/api/governance/gates/pending/route.ts` | `689014135ec8bfa421d3d209a24007e82b57b9ad` | Reviewer待签核队列 |
| `apps/web/app/api/governance/gates/decisions/route.ts` | `9a62d5dbb80a61467c3ce78c791025b41481ab3d` | Reviewer决策API和真实身份 |
| `apps/web/app/api/works/submitted/route.ts` | `1efef730d18c2869ed9fb60e533c1973cc5d6ef2` | Operator投稿队列 |
| `apps/web/app/api/works/decided/route.ts` | `51cf0bda907cdd34b545e59d65c1b2925698bbd7` | 已裁决作品队列 |
| `apps/web/app/api/admin/users/route.ts` | `bd278771905323ba6d96916a90ab550da04fde7f` | Operator用户列表 |
| `apps/web/app/api/admin/users/[id]/status/route.ts` | `699fad492e6d5f570ceb5fa9e4bf3c3f8b11cba6` | 启用/禁用账号及数据库函数调用 |
| `apps/web/app/api/admin/acl/route.ts` | `9dc3a14e135d2d3fe39c605ea22cf5027700716f` | 角色变更API、数据库函数调用及失败关闭注释 |
| `apps/web/app/api/admin/rights/invalidate/route.ts` | `31ed334f976e107d0308de9d63e2aa5656713cb8` | Operator撤权API入口 |
| `apps/web/lib/gate-revoke.ts` | `9950e3935a6f9e75d80e88bae01062251eb0064` | 当前Gate撤销包装器明确HOLD |
| `apps/web/app/api/admin/publications/route.ts` | `4704373c011f4c4ab3f5c9a302b7262bdc260c84` | 已发布列表、发布/定时任务Operator入口 |
| `apps/web/app/api/admin/metrics/route.ts` | `2eb60f6a048a9e2ecf9e54887eaa9968caf48c9b` | 真实基础计数与ExecutionReadiness数据源 |

### 12.3 核验限制

- 未运行浏览器、真实Admin登录、多视口或交互验收。
- 未连接生产数据库验证表/函数/RLS/ACL实际部署状态。
- 未验证独立专业Gate服务的当前可用性、资格签发/撤销运行回执。
- 未证明机器质控Agent已接入Admin；本轮只核验当前源码中可见的确定性校验和数据摘要。
- 未证明资产反向引用报告覆盖全部间接依赖；不能将当前回链摘要解释为完整影响图。
- 本报告的状态结论是main源码静态核验，不构成生产运行PASS。

### 12.4 最终自检结论

**R2交付自检：PASS_WITH_LIMITATIONS。**

R2已完成治理对象盘查、三域关系梳理、机器与人工职责区分、对象关系图、六个关键场景、权限边界和可视化信息需求。限制项均已明确记录，没有将未实现或未验证能力包装成PASS。

---

## 13. 阶段门与停止声明

- R2：`COMPLETED / SELF_CHECK_PASS_WITH_LIMITATIONS / OWNER_REVIEW_PENDING`
- R3：`NOT_STARTED`
- R4：`NOT_STARTED`
- R5：`NOT_STARTED`

本轮没有设计Admin信息架构、确定工作区分组/导航、制作视觉方案或HTML原型；没有修改生产代码、API、数据库Schema、RLS、权限配置、Agent Runtime、专业Gate、D/L/G、Runner/Registry、CI、部署或生产资格。

**R2交付后立即停止。只有Owner审阅并明确授权，才可启动R3。**
