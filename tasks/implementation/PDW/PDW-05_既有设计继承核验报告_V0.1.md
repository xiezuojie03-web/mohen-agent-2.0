# PDW-05｜既有设计继承核验报告

版本：V0.1  
日期：2026-12-01  
状态：DESIGN_INHERITANCE_AUDIT_COMPLETE / SOURCE_AND_CODE_READ / PROTOTYPE_V1.1_BASELINE  
仓库：xiezuojie03-web/mohen-agent-2.0  
分支：main

## 0. 报告目的与核验边界

本报告按Owner正式指令，先于PDW-05本轮设计修订，回读PDW-00至PDW-05正式成果及V1.0实际HTML源码，追溯全局墨痕能力的原始定义、后续继承、当前实现和实际缺口。

核验采用以下事实优先级：

1. PDW-00及已签收的PDW-01至PDW-04正式设计合同；
2. PDW-05 R0—R3及第二阶段正式成果；
3. GitHub main中的V1.0实际HTML源码；
4. CEI专项作为被PDW明确继承的补充设计来源，不取代PDW正式基线；
5. 对话摘要、历史汇报和CURRENT简述只用于定位，不替代原始文件。

本轮只修订设计文档和全平台HTML原型，不修改生产UI、API、数据库、Schema、RLS、权限、Agent Runtime、D/L/G、Runner/Registry或部署。原型内的情境、账号、等级、交接、审核和任务数据均为本地模拟。

## 1. 必须回读的正式成果与权威位置

| 正式成果 | 本次核验重点 | 有效设计依据 |
|---|---|---|
| PDW-00 全平台统一体验底座 | 唯一墨痕主体、全局视野、情境封套、用户控制、状态轴、权限与隐私边界 | 正式入口 §2.2、§3.3、§9.2、§9.3、§9.5 |
| PDW-01 HOME继承性完善 | 发现情境、主题入口、发现视角、HOME→EXP交接与返回锚点 | 正式入口 §23—27；HOME发现情境及交接合同 |
| PDW-02 Studio重构 | Project上下文、五阶段旅程、全局墨痕宿主、双组件责任边界 | 正式入口 §15.4.1、§16及后续工程映射章节 |
| PDW-03 EXP完整探索 | 舞台/墨痕/证据三域职责、最小ContextEnvelope、焦点/路径/观察历史、跨工作面交接 | 正式入口 §16.1—16.8、§17 |
| PDW-04 Admin治理 | 用户等级、Governance Grant、Project Membership、Owner身份、账号状态、注册与审核流程 | 正式入口 §21；R3治理工作面信息架构报告 §26—35 |
| PDW-05 R0 | 当前个人空间与身份、私有数据、跨工作面个人轨迹的现状及设计边界 | R0报告 §2—5 |
| PDW-05 R1 | 兴趣脉络、继续过去的体验、五区个人空间、隐私和成长体验 | R1报告 §1—10 |
| PDW-05 R2 | 交互模型、个人数据对象、关系边界、恢复与授权 | R2报告 §1—10 |
| PDW-05 R3视觉与交互原型 | 个人空间五区、兴趣脉络、继续体验、旅程、个人资料与控制 | R3视觉信息表达报告 §2—8；R3映射与自检报告 |
| PDW-05 R3第二阶段 | 全局父壳、唯一墨痕宿主、六种情境、Context Envelope、用户控制与跨工作面演示 | 第二阶段正式报告 §2—6 |
| PDW-05 V1.0 | 全平台六工作面整合、墨痕情境控件、模式切换、交接和个人空间嵌入 | V1.0实际HTML源码 |
| M5/WATCH合同 | WATCH正式作品消费、发布修订、资格/权利、撤权和跨工作面边界 | PLAN §6.1.1、M5既有合同 |

正式文件路径：

- PDW-00：tasks/implementation/PDW/PDW-00_全平台统一体验底座设计补强正式入口_V0.1.md
- PDW-01：tasks/implementation/PDW/PDW-01_HOME_CEI工程衔接入口与审查报告_V0.1.md
- PDW-02：tasks/implementation/PDW/PDW-02_Studio工作空间重构正式入口_V0.1.md
- PDW-03：tasks/implementation/PDW/PDW-03_EXP完整探索体验设计与真实主题双组件验证正式入口_V0.1.md
- PDW-04：tasks/implementation/PDW/PDW-04_Admin完整治理工作面设计正式入口_V0.1.md
- PDW-04用户等级与治理模型：tasks/implementation/PDW/PDW-04_R3_Admin治理工作面信息架构与功能组织设计_V0.1.md
- PDW-05 R0：tasks/implementation/PDW/PDW-05_R0_个人空间现状盘查与设计边界报告_V0.1.md
- PDW-05 R1：tasks/implementation/PDW/PDW-05_R1_个人空间产品体验架构设计报告_V0.1.md
- PDW-05 R2：tasks/implementation/PDW/PDW-05_R2_个人空间交互模型与数据对象边界设计报告_V0.1.md
- PDW-05 R3视觉：tasks/implementation/PDW/PDW-05_R3_个人空间视觉信息表达设计报告_V0.1.md
- PDW-05 R3映射：tasks/implementation/PDW/PDW-05_R3_交付映射与原型自检报告_V0.1.md
- PDW-05第二阶段：tasks/implementation/PDW/PDW-05_R3_第二阶段全局体验底座与墨痕全局伙伴恢复报告_V0.1.md
- V1.0原型：tasks/implementation/PDW/prototypes/墨痕_PDW-05_全平台整合原型_V1.0.html

## 2. PDW-00对墨痕的原始定义

### 2.1 唯一主体与统一身份

PDW-00 §2.2、§3.3确立的是一个贯穿全平台的统一墨痕智能伙伴，而不是六个工作面分别部署的六个聊天机器人。

统一性至少包括：

- 唯一服务主体和统一入口；
- 统一视觉身份、基础交互与状态语义；
- 统一的用户控制、静音、恢复和异常处理；
- 统一的全局上下文理解；
- 统一的权限、隐私、权利和用户确认边界；
- 工作面只能提供局部情境输入，不能重写全局标准。

### 2.2 全局视野优先，局部情境辅助

PDW-00 §9.2的关键层级不是“当前页面优先”，而是：

1. 全局视野：用户长期目标、兴趣、探索与创作脉络、已形成的认识、尚未解决的问题；
2. 当前工作面情境：用户所在工作面、当前对象、任务、阶段、焦点和必要的局部状态；
3. 具体动作与结果：用户请求、可执行任务、证据、授权、回执和下一步。

因此，墨痕不能只根据当前页面标题改变说话内容。它必须把当前页面放在用户整体目标与历史轨迹中理解，同时不把全局私有数据无边界地注入每个任务。

### 2.3 五类行为不是五个Agent

PDW-00 §2.2确立的行为类型包括：

- 安静在场；
- 对象直接响应；
- 条件化轻提示；
- 用户主动询问与协作；
- 明确授权后的受托执行。

它们是根据真实情境、用户意图、风险、收益和授权条件选择的行为，不是五个独立Agent，也不是五个必须顺序切换的页面状态。

### 2.4 Context Envelope是最小情境，不是权限

PDW-00 §9.2、§9.3及PDW-03 §16.3明确：

- 工作面只向全局墨痕提供当前任务所需的最小情境；
- 不默认传递完整聊天历史、全量探索轨迹、全部知识图谱或原件字节；
- 情境封套表达当前工作面、对象、任务、阶段、意图、必要引用和返回锚点；
- ContextEnvelope不等于权限、授权、资格或权利；
- 目标工作面必须重新验证Actor、Role、Account Status、Project Scope、Purpose、Rights和专业Gate；
- 跨工作面连续不意味着数据自动共享，也不意味着关闭面板就取消真实任务。

### 2.5 用户控制与状态轴

PDW-00要求用户能够唤起、收起、静音、纠正、拒绝、恢复和授权墨痕行为。呈现状态、交互状态、任务状态必须分开理解；关闭面板不等于任务取消，任务运行也不意味着面板必须持续占据屏幕。

## 3. 六工作面情境的继承关系

| 工作面 | 正式设计中的情境定义 | 墨痕应感知的核心内容 | 本轮核验结论 |
|---|---|---|---|
| HOME | PDW-01发现情境：主题、发现视角、策展卡片、用户正在关注的线索 | 当前发现主题、用户选择、附近线索、进入EXP的来源与返回锚点 | V1.0已保留HOME及情境夹具；原型为本地模拟，真实兴趣画像与Agent推断未运行 |
| EXP | PDW-03探索情境：地点、时期、人物、事件、关系、焦点、分支、路径和观察历史 | 当前探索问题、对象焦点、时空范围、已证/待证关系、用户确认的分支和返回来源 | V1.0已保留EXP舞台和情境入口；V1.1强化导航交接，仍非真实探索Agent |
| Studio | PDW-02创作情境：Project/Root、五阶段旅程、来源、证据、研究资产、作品版本和人工关口 | 当前Project、任务、阶段、来源版本、证据状态、作品修订、待确认事项 | V1.0保留Studio主工作台；V1.1按L2/L3展示研究准备与正式创作边界 |
| WATCH | M5消费情境：正式发布作品、精确WorkRevision、章节/播放进度、引用与撤权状态 | 当前作品与修订、观看进度、内容线索、可继续探索的知识对象 | V1.0/V1.1均为本地模拟WATCH，不代表M5生产消费链已接入 |
| Admin | PDW-04治理情境：治理对象、审核阶段、质量问题、权利/资格、风险、撤回和审计记录 | 当前审核对象、治理状态、证据/来源问题、Grant范围、人工确认点和审计结果 | V1.0有Admin工作面与角色预览；V1.1补充身份/等级/Grant展示，细粒度服务端授权仍未实现 |
| 个人空间 | PDW-05个人体验情境：兴趣脉络、继续过去的体验、旅程、收藏、创作、观看和成长 | 用户的长期兴趣、上次停留点、未完成旅程、个人记录、创作/观看积累和可恢复锚点 | V1.0已嵌入R3五区，但缺少登录/账号状态门；V1.1补入个人空间访问门与等级表达 |

以上六种情境是全局墨痕理解用户所需的局部上下文，不是六组静态标签。真实情境还应来自当前工作面对象、用户动作、任务状态和合法数据引用。

## 4. 设计继承追踪表

状态分类：

- INHERITED：设计已定义，后续正确继承；
- PARTIAL：已有实现或设计基础，但整合不完整；
- GAP：正式要求存在，V1.0未落实；
- SIMULATED：原型可演示，但不代表真实服务运行；
- CONFLICT_RESOLVED：不同阶段表述冲突，本轮依据正式批准成果完成校准；
- NOT_VERIFIED：现有文件/代码无法证明真实运行能力。

| # | 原始设计要求 | 来源文件与章节 | 后续继承 | V1.0实际表现 | 缺口/分类 | V1.1修订与验证 |
|---|---|---|---|---|---|---|
| 1 | 一个全局墨痕主体、统一身份和入口 | PDW-00 §2.2、§3.3 | PDW-01至05均引用PDW-00唯一宿主 | 一个全局agentPanel；个人空间副本隐藏 | INHERITED；真实Agent运行NOT_VERIFIED | 保留唯一宿主；源码确认唯一agentPanel，未新增局部Agent |
| 2 | 全局视野优先于当前页面情境 | PDW-00 §9.2.1；PDW-03 §16.1—16.4 | EXP/Studio明确要求全局视野优先 | agentGlobalView置于局部情境区之前 | INHERITED；真实推理SIMULATED | 保留全局视野优先结构；未声称真实Agent具备此能力 |
| 3 | 工作面提供最小局部情境，六种情境连续适用 | PDW-00 §9.2；PDW-01、02、03、04、05正式成果 | 六工作面各自定义不同对象与任务 | 六情境夹具；body数据属性变化由MutationObserver同步setSurface | INHERITED / SIMULATED；真实数据源NOT_VERIFIED | 保留六情境，并将完整情境说明收纳到展开区；静态核验六种情境键存在 |
| 4 | 安静在场、对象响应、轻提示、主动协作、受托执行 | PDW-00 §2.2 | PDW-05第二阶段保留用户请求/墨痕建议区、静音和提示控制 | 有提示/请求入口和局部演示 | PARTIAL / SIMULATED；真实Agent决策NOT_VERIFIED | 保留既有行为组织；不新增Agent架构，不把固定提示称为真实情境感知 |
| 5 | 工作面主导与全局墨痕并列停靠两种呈现 | PDW-00全局组件规范；PDW-02 §15.4.1；PDW-03 §16.2 | 双组件职责由工作面舞台与全局墨痕承担 | 有floating/docked函数，但导航切换会清除停靠；CSS仅覆盖HOME、EXP、Studio；宽度固定 | GAP | V1.1统一六工作面停靠，320—520px可调，导航切换后保留模式；窄屏回退浮层 |
| 6 | 并列停靠不改变工作面主导关系 | PLAN §6.1.1；PDW-02 §15.4.1；PDW-03 §16.2 | EXP/Studio/WATCH的正式双组件仍是舞台+全局墨痕 | V1.0未在六工作面形成一致停靠 | PARTIAL | V1.1将停靠定义为可选的全局面板呈现方式，不改变HOME/Admin/个人空间的信息架构，也不新增局部Agent |
| 7 | 情境控件紧凑，完整说明按需展开 | PDW-00 §9.2；PDW-03 §14.6、§14.8 | 各工作面均应保持主视图清晰 | V1.0情境文字容易挤压和换行 | GAP | V1.1改为单行标签/选择控件，完整对象与焦点说明放入展开区 |
| 8 | 跨工作面传递最小ContextEnvelope并保留返回锚点 | PDW-00 §9.3；PDW-01 §23—27；PDW-03 §16.3—16.4 | HOME→EXP、EXP分支/返回、Studio/WATCH受控交接均有正式合同 | V1.0有手动交接按钮和Envelope演示；普通导航主要更新情境，不自动记录每次切换的Envelope | PARTIAL | V1.1在用户主动导航时自动生成本地Envelope演示，更新交接轨迹；仍非服务端持久化 |
| 9 | HOME发现情境承接兴趣与主题，不重启探索 | PDW-01 §23—27；PDW-03 §3.2、§16.3 | HOME→EXP交接须保留主题、对象、视角和返回锚点 | V1.0保留HOME嵌入与EXP入口 | INHERITED / SIMULATED | 保留原HOME，不重新设计；交接记录只作为原型模拟 |
| 10 | EXP舞台、全局墨痕、证据域分工清楚 | PDW-03 §16.1—16.8 | EXP不新增局部Agent；证据为按需辅助域 | V1.0保留EXP舞台和全局面板 | INHERITED / SIMULATED | 保留EXP原工作面和全局墨痕；不将证据或墨痕变成第二个独立Agent |
| 11 | Studio以Project为根、墨痕承接项目/阶段上下文 | PDW-02 §15.4.1、§16 | Studio舞台+全局墨痕，不把全局Agent变为Studio专属 | V1.0保留Studio主工作台和全局面板 | INHERITED / SIMULATED | 保留Studio；补充L2轻量研究准备和L3正式创作入口区分 |
| 12 | WATCH消费精确发布作品/修订，和Studio创作职责隔离 | PLAN §6.1.1；M5既有合同 | WATCH是EXP/Studio/WATCH三种双组件体验之一，但不并入PDW工作包 | V1.0是本地模拟WATCH | SIMULATED；生产链NOT_VERIFIED | 保留WATCH演示；明确不代表发布指针、权利或撤权生产链已接线 |
| 13 | Admin按治理对象、审核阶段、风险与Grant协作 | PDW-04 §21；R3报告 §26—35 | Agent负责可自动化前置检查，人类承担必须的人类判断 | V1.0有Admin八工作区和角色预览，缺少完整身份/等级组合 | PARTIAL | V1.1在账户菜单和Admin用户治理页显示Principal、Account、User Level、Governance Grant职责类型/状态/业务域、Status、Owner身份和旧roles[]兼容字段；只有Owner身份或Owner签发的active且范围匹配的Grant才可进入Admin，非Owner按业务域过滤Admin子工作区 |
| 14 | 用户身份、产品等级、系统角色、账号状态相互独立 | PDW-04 R3 §26—35 | PDW-05 R1/R2要求继承Admin治理模型 | V1.0仅有member/creator/reviewer/operator角色预览 | GAP | V1.1拆分Principal、Account、User Level、Governance Grant责任类型/状态/业务域范围、Account Status、Owner身份和旧roles[]兼容字段；Grant角色名称本身不授予Admin访问 |
| 15 | 正式User Level为L1/L2/L3 | PDW-04 R3 §28—29 | PDW-05 R1/R2曾表述不新增通用账户等级 | V1.0无等级申请/生效流程 | CONFLICT_RESOLVED / GAP | V1.1继承PDW-04的产品能力等级，不引入XP或游戏等级；保留项目Membership和Grant独立 |
| 16 | 注册、申请、前置检查、人工审核、等级生效和登录恢复 | PDW-04 R3 §31—35 | Admin负责治理记录，Agent负责可自动化前置检查 | V1.0无注册/等级状态链 | GAP | V1.1模拟OPEN/INVITE/CLOSED注册、L1默认、等级申请、前置检查、Owner批准/拒绝、登录快照恢复 |
| 17 | 个人空间保存兴趣、旅程、继续体验、创作与观看积累 | PDW-05 R1 §3—8、R2 §2—5、R3视觉报告 | 个人空间五区已完成并被嵌入V1.0 | V1.0保留五区，但不区分未登录与已登录数据 | PARTIAL | V1.1增加未登录/账号状态访问门、当前User Level能力说明和模拟登录恢复 |
| 18 | Owner最高治理身份不等于普通用户等级或Grant | PDW-04 R3 §26、§29、§33—35 | Owner承担最高人工治理职能，Agent承担可自动化任务 | V1.0未单独展示Owner身份 | GAP | V1.1将Owner Governance Identity独立展示；Owner不自动等于L3，也不替代独立专业Gate |
| 19 | 真实Agent、真实权限和持久化不可由原型模拟冒充 | PDW-00 §9.3；PDW-03 §16.8、§17；PDW-05 R3自检 | 各阶段持续保留NOT_RUN边界 | V1.0本地模拟 | SIMULATED / NOT_VERIFIED | V1.1继续标注模拟数据；不调用生产API/DB/RLS，不声称真实Agent或授权已通过 |

## 5. 冲突与边界裁决

### 5.1 PDW-05 R1/R2“不新增等级”与PDW-04 L1/L2/L3的关系

PDW-05 R1/R2对“通用XP/账户等级”和“新增用户角色”的谨慎原则，旨在避免无意义的积分、游戏等级和重复角色体系。PDW-04 R3治理成果随后明确形成L1/L2/L3 User Level产品能力模型。

本轮按Owner明确要求，以PDW-04 R3 §28—29为正式产品等级依据，修订PDW-05原有表述：

- 继承L1 Reader、L2 Explorer、L3 Creator；
- 不新增经验值、活跃度、排行榜或打卡等级；
- User Level只表达产品能力资格，不替代系统治理职责；
- 不把Project Membership混入User Level；
- 不把User Level作为读取其他用户私有资料的授权。

### 5.2 User Level、旧roles[]、Governance Grant和Project Membership

正式概念统一如下：

- User Level：L1/L2/L3，产品参与能力等级；
- Governance Grant：Reviewer、Asset Reviewer、Operator、Admin Daily、Audit Reader等治理职责；
- Project Membership：用户在具体Project中的成员身份与资源范围；
- Owner Governance Identity：平台唯一最高治理身份，独立于普通User Level和Grant；
- legacy roles[]：历史member/creator/operator/reviewer字段，仅用于兼容与迁移映射，不能直接作为新的等级或授权判据。

因此，旧creator不等于L3；旧member不等于L1；L3也不自动成为Reviewer/Operator。

### 5.3 全局墨痕停靠模式与PDW双组件的关系

PLAN §6.1.1规定，EXP、Studio、WATCH采用“本模式视觉舞台 + 全局墨痕”双组件体验组织；HOME、ADMIN、个人空间不以双组件作为主要信息架构，但仍使用全局墨痕。

本轮V1.1的“并列停靠”是PDW-00全局墨痕组件的可选空间呈现方式，不是把HOME、ADMIN、个人空间改造成新的双组件产品模式：

- 默认仍由工作面主导；
- 用户主动选择后，统一墨痕面板停靠在右侧；
- 工作面仍占据主要空间，墨痕为辅助协作区；
- 不新增页面专属Agent，不改变工作面原有信息架构；
- 平板/移动端回退为适配式浮层，不强行保持桌面双区域。

### 5.5 Governance Grant必须是Owner签发的限域授权

PDW-04 R3 §29明确，Governance Grant不只是角色名称，还必须独立限定业务域、项目、对象、动作、数据可见范围、purpose、期限和审计。V1.1据此增加Grant状态与业务域范围控件，并将非Owner的Admin子工作区限制为已生效且匹配的业务域。原型中的职责域映射仅用于体验演示；完整Grant字段、项目/对象级过滤和服务端授权仍为NOT_VERIFIED。

### 5.4 情境封套与权限的关系

ContextEnvelope只承接当前任务的最小上下文。它不授权用户进入Studio、Admin或读取私有数据；目标工作面必须重新验证账号状态、User Level、Governance Grant、Project Membership、Purpose、Rights和专业Gate。

## 6. V1.0实际代码核验位置

本次读取的V1.0文件：

tasks/implementation/PDW/prototypes/墨痕_PDW-05_全平台整合原型_V1.0.html

重点检查位置：

| 代码对象/选择器 | 当前实际表现 |
|---|---|
| #agentPanel、#agentGlobalView | 唯一全局墨痕面板与全局视野区存在 |
| setAgentPanelPresentation() | 存在overlay/floating/docked呈现状态函数 |
| #agentPanel.docked | Dock面板固定宽度约380px，未提供可调比例控件 |
| body.agent-docked CSS | V1.0只对HOME、EXP、Studio设置工作区收缩；WATCH、Admin、个人空间没有同等适配 |
| nav(target) | 工作面切换时清除agent-docked/floating并重置呈现状态，无法保持全局停靠模式 |
| #mohenContextSelect、setSurface() | 六种情境夹具与情境预览存在 |
| MutationObserver | 监听工作面data-surface变化并更新当前情境；这是V1.0已有能力，不能误判为完全缺失 |
| envelope()、#mohenHandoffButton | 存在手动生成/恢复ContextEnvelope演示；普通导航未自动形成统一交接记录 |
| #globalAccountMenu、[data-preview-role] | 只有角色预览，没有完整Principal/Account/User Level/Account Status/Grant组合 |
| #personalFrame、#personalWorkspace | R3个人空间五区已嵌入，但没有未登录/账号状态访问门 |

## 7. 核验结论

1. PDW-00的全局墨痕定位、全局视野优先、最小情境封套和用户控制原则已经被PDW-01至PDW-05继承；本轮不是新增能力。
2. V1.0已具备唯一墨痕宿主、六情境夹具、工作面路由情境同步、手动ContextEnvelope、个人空间五区和Admin工作面等基础；不能将其描述为从零开始。
3. V1.0真正的全局停靠缺口是：Dock状态未跨六工作面保持、部分工作面未收缩布局、没有宽度调节、上下文交接主要依赖手动操作。
4. V1.0真正的用户体系缺口是：只有角色预览，没有User Level、Account Status、Owner身份和等级申请/审核/恢复的完整表达。
5. PDW-05 R1/R2关于不新增通用等级的原则与PDW-04正式L1/L2/L3模型必须校准；本轮已将两者分别定义为产品能力等级与非游戏化原则。
6. 所有原型内Agent、账号、等级、审核、交接和个人数据均为本地模拟。真实Agent Runtime、Auth、数据库、RLS、Grant服务和真实跨工作面持久化均未验证。
7. 本轮未进入工程衔接；V1.1交付后唯一停止点仍是Owner原型体验审核。

## 8. 本轮继承核验签态

- 正式成果阅读：SOURCE_READ_COMPLETE
- PDW-00原始能力追溯：COMPLETE
- 六工作面继承追踪：COMPLETE
- V1.0代码基线检查：COMPLETE
- 冲突识别与修订依据：COMPLETE
- 真实浏览器：BROWSER_NOT_TESTED
- 生产运行与权限：NOT_RUN / OUT_OF_SCOPE
- 工程衔接：NOT_STARTED
