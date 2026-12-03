# 墨痕 PDW唯一设计初稿交付包｜全面自检与独立工程衔接验证报告 V1.1

- **结论：** `SELF_CHECK_PASS_WITH_BOUNDARIES / B-01_ABSORBED`
- **起始main HEAD：** `d7ca318d272311c96dd613fbaede7bbf4250d603`
- **稳定入口：** `tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW唯一设计初稿交付包总索引与使用说明_V1.0.md`（正文内容V1.2）
- **唯一R4 HTML Blob：** `aa2a31a6238d42d793a75d6bb1fdffce8104e00a`（Git移动，内容未修改）

## 1. 自检范围与实际读取

强制治理入口：根`AGENTS.md`完整读取；`PLAN.md` V1.44完整读取（Blob `b8a869dee3525ab99cee22f4fc71e3425a8aa439`）；`CURRENT.md`顶部及当前活动任务状态块；`AUTHORITY_INDEX.md`完整读取；`TASK_EXECUTION_PROTOCOL.md`完整读取；progress定点读取最新相关记录。阶段B总报告V1.1及其B0.10也作定点核验（本轮更新后Blob `8b4aa63c6bb005a618969475bcfbefe9bad8ed41`）。

交付包：原总索引、七份V1.0技术规范逐份读取；R4 HTML完整读取，505,003字符。静态结构计数：70个section、24个article、11个nav、4个footer、2个iframe、332个button、8个script、12个style、204个源文本ID token。源文本存在6个重复ID token（p2BriefInput、p2StatusScenario、p2Editor、pdwRiver、pdwLand、pdwSoft），它们位于不同模板/替代视图片段；未运行浏览器DOM，故活动DOM是否同时重复仍为NOT_RUN，不作PASS判断。

定点读取最终签收来源：PDW-00 §10.15—§10.21；PDW-01 §23—§27；PDW-02 §24—§31；PDW-03 §17.17—§17.21及R6/R7报告；PDW-04 §18—§21、R3 §39/§41及R7报告；PDW-05 §2—§4、§11—§13及R4映射；PDW-06 §1—§8及R4/R5报告。只核验最终签收/关闭/工程交接内容，不重做研究，不审查过程稿或中间原型。

本轮未读取MHKA正文，未执行B0.2架构/合同差异审查，未读取或修改生产代码、数据库、权限、Agent Runtime或部署配置。

## 2. 初始缺陷

1. R4 HTML实体在交付包外，目录中没有实际HTML。
2. 七份V1.0规范遗漏关键专项定义：HOME六视角/27条数据身份；Studio U0—U4/13类资产；EXP四层导演/12×10矩阵/八类对象/23项验收；Admin八工作区/四队列/六路径；Personal Space五区/A—H对象/身份授权分层等。
3. 总索引把PDW正式入口/关闭报告作为理解设计的前置，来源追溯代替了必要内容内化。
4. HOME动效条款有旧表达与后续CEI V1.8.3签收裁决不一致。

## 3. 实际修复

### 3.1 唯一R4 HTML

- 原路径：`tasks/implementation/PDW/prototypes/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html`
- 新路径：`tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html`
- 原/新Blob SHA：`aa2a31a6238d42d793a75d6bb1fdffce8104e00a`。
- 同一Git提交中以原Blob SHA登记新路径并删除旧路径；不是复制文件，不修改HTML字节/版本，不产生第二份HTML。

### 3.2 七份V1.1技术规范

| 规范 | 包内相对路径 | 新Blob SHA | 补齐内容 |
|---|---|---|---|
| 全局底座 | `技术规范/全局底座/全局体验底座与墨痕行为技术规范_V1.1.md` | `f43b32204439a646a025a6d816047aef9f821dc0` | 全局壳、导航、Token、唯一墨痕、三状态轴、ContextEnvelope、异常/验收 |
| HOME | `技术规范/HOME/HOME发现舞台与主题交接技术规范_V1.1.md` | `3b547f57952cb9bf028a15120a88713ace5f2e6e` | 六视角、27条数据身份、HOME-00—08、漫游/关系/EXP交接 |
| EXP | `技术规范/EXP/EXP探索导演与探索对象状态技术规范_V1.1.md` | `fba5ec29070130716a563b613bbd1ba5d2a8b278` | 四层导演、12×10矩阵、八类对象、事件、23项验收 |
| Studio | `技术规范/Studio/Studio研究创作与作品交付技术规范_V1.1.md` | `05abd72e0cb17e479d9637c03a45f7c352a9a206` | 五阶段、U0—U4、13类资产、WorkRevision、交付边界 |
| Admin | `技术规范/Admin/Admin治理对象权限与审核发布技术规范_V1.1.md` | `8d450b80587941fea26168f36cf63142d85b8a8a` | 八工作区、四队列、六路径、对象与责任边界 |
| Personal Space | `技术规范/Personal Space/PersonalSpace个人兴趣脉络与继续体验技术规范_V1.1.md` | `715b6381b6eb4c0c55ed24ab32928431156370ad` | 五区域、A—H对象、L1/L2/L3、隐私与授权 |
| WATCH | `技术规范/WATCH/WATCH作品浏览沉浸消费与跨面交接技术规范_V1.1.md` | `f7ffe7430b76dc9e69a89f3e7fd8da3151e2d21e` | 作品浏览/沉浸、精确修订、资格/权利、跨面交接 |

HOME动效按PDW-01后续Owner签收的CEI V1.8.3继承裁决，明确保留自动流动与暂停/手动控制，并尊重用户操作及减少动态偏好。

### 3.3 总索引与正式引用

总索引保留稳定入口路径，正文升级V1.1；重写权威层级、清单、使用顺序、专项覆盖、外部合同依赖和未决边界。PDW-06正式入口、R4/R5报告、阶段B总报告、AUTHORITY_INDEX和CURRENT的R4路径均同步更新；历史progress不改写，只追加迁移事实。

## 4. 七份规范完整性结论

| 规范 | 结果 | 已内化内容 | 剩余边界 |
|---|---|---|---|
| 全局底座 | PASS_WITH_BOUNDARIES | 全局壳、导航、Token、唯一墨痕、三状态轴、ContextEnvelope、异常/无障碍验收 | 五项/六入口移动导航文字冲突待Owner裁决；Runtime/权限未验证 |
| HOME | PASS | 六视角、“漫游全部”、27条数据身份、HOME-00—08、关系语义、漫游、EXP交接 | 真实L5/G5/权利和EXP接口仍需服务端合同 |
| EXP | PASS_WITH_BOUNDARIES | 四层导演、12×10规则、八类对象、候选硬门/排序、事件/恢复、23项验收 | 物理Schema/事件服务未实施；23项测试NOT_RUN |
| Studio | PASS_WITH_BOUNDARIES | 五阶段、U0—U4、13类资产、真源、WorkRevision/CAS/diff/fork、异常/交付 | 部分接口、持久状态和媒资选择未实现或未验证 |
| Admin | PASS_WITH_BOUNDARIES | 八工作区、四队列、六路径、治理对象、责任与权限不变量 | 统一治理对象/队列及相关服务未实现或未证实 |
| Personal Space | PASS_WITH_BOUNDARIES | 五区域、A—H对象、个人/源引用/Agent候选、L1/L2/L3、隐私/授权 | 个人数据Schema、PersonalDataGrant、等级/Membership/Grant/RLS待工程裁决 |
| WATCH | PASS_WITH_BOUNDARIES | 作品世界/沉浸、精确WorkRevision、PublishedPointer、rights/purpose/consumer/scope、撤权/跨面 | API-081/WatchGallery、进度映射、DB/RLS/Agent/E2E仍HOLD/NOT_VERIFIED |

## 5. PDW-00至PDW-06专项责任覆盖

| 工作包 | 独有责任 | 包内承载 |
|---|---|---|
| PDW-00 | 全局墨痕、导航/页尾/移动端、Token、三状态轴、ContextEnvelope、用户控制 | R4 + 全局底座规范 |
| PDW-01 | CEI HOME V1.8.3、六视角、27条数据身份、漫游、关系/材料/生活延展、EXP交接/返回锚点 | R4 + HOME规范 |
| PDW-02 | Studio五阶段、U0—U4、13类资产、证据追溯、WorkRevision/交付关口 | R4 + Studio规范 |
| PDW-03 | 探索导演四层、12×10矩阵、八类对象、事件/状态/恢复、23项验收 | R4 + EXP规范 |
| PDW-04 | 三大治理域、八工作区、四队列、六路径、Owner/Agent/Reviewer/Gate责任 | R4 + Admin规范 |
| PDW-05 | 五区域、A—H对象、兴趣/旅程/恢复、L1/L2/L3、隐私/授权 | R4 + Personal Space规范 |
| PDW-06 | WATCH作品世界、沉浸消费、精确修订、个人关系、跨面交接、权利/撤权 | R4 + WATCH规范 |

七个工作包仍是七份专项责任成果与一条递进成果链；R4是唯一整合基线，专项成果不构成第二套全平台原型。

## 6. 全平台工程衔接判断

本包可回答全局底座如何覆盖六个工作面、各面职责/用户旅程、墨痕情境协作与用户控制、跨面交接、对象/状态/权限/真源、异常和验收要求。

本轮没有重新做M5工程差异分析，也没有将能力划分为KEEP/ADAPT/REPLACE/ADD；这属于阶段B Mapping任务。设计目标与生产事实已明确分离，不将原型模拟或文件存在视为生产实现。

## 7. 外部专业技术合同依赖

以下文件不是理解PDW产品设计的前置材料，而是在实施对应底层能力时按需读取的专业合同。文件自身状态必须保留；目标/候选规范不代表生产生效。

| 外部文件 | Blob SHA | 文件自身状态 | 适用范围 |
|---|---|---|---|
| `specs/AGENT_CONTRACT.md` | `1591661080b6d828f366d96325d92ca520685ad7` | TARGET_NOT_APPLIED | Agent身份、Runtime/任务行为目标合同 |
| `specs/AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT.md` | `5fea854f0a1f99d69274ce2a0be652ae7d8911aa` | 设计镜像/目标规范 | Agent专业能力、Skill与模型/工具路由 |
| `specs/EXPERIENCE_CONTRACT.md` | `dfc25759805ca7e2d8acb1e47cc2597a82df9d87` | TARGET_NOT_APPLIED | 全局体验/情境连续性底层语义 |
| `specs/API_TOOL_CONTRACT.md` | `3c14765ca7f764985913d94dba2ce95e781f48f7` | DESIGN_CANDIDATE_NOT_APPLIED | API/Tool调用与集成 |
| `specs/DATA_CONTRACT.md` | `7b2eba44ddcfc31ab7355396a59447eefd3e885a` | DESIGN_TARGET_NOT_APPLIED | 数据对象/绑定目标合同 |
| `specs/KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT.md` | `16c69c1ed7d5cacf7dca02667b31fa4bde52dde7` | 设计镜像/目标规范 | 资产生命周期、来源/权利/使用边界 |
| `specs/SECURITY_ACCESS_CONTRACT.md` | `2c5db495c5a89f8a202249d32439e781c3c75a76` | DESIGN_CANDIDATE_NOT_APPLIED | 身份、权限、RLS与安全 |
| `specs/experience-ui/H1_H2_H3_AND_COMPONENTS_CONTRACT.md` | `fe8cfd73f65fe79fd77c689aa0743db4b3a0186a` | 设计镜像/目标规范 | H1/H2/H3叙事与I组件专业约束 |
| `specs/data-production/PERSISTENCE_BINDING_CONTRACT.md` | `9eae212d4f09a92b0f8bd48a110bbb0f262cda16` | 工程设计规范；运行资格HOLD | 持久化/绑定/候选/资格/存储边界 |

MHKA-00—05仍是更高层架构权威，但不是理解本包PDW产品设计的前置文件。实际施工前须按现行MAB任务路线核验架构/合同一致性；本轮未执行B0.2/B0.3。

## 8. 未修复事项与责任

1. **OWNER_DECISION_REQUIRED / HOLD：** PDW-00 §10.6五项移动主导航与§10.20“六入口移动导航”表述不一致。规范保留五项详细定义并披露冲突；不得由工程执行者自行添加第六项或将Admin塞入底栏，须Owner裁决。
2. **待工程裁决：** EXP物理Schema/事件服务；Admin治理对象与队列服务；Personal Space User Level/Membership/Governance Grant/PersonalDataGrant及私有数据服务；WATCH API-081/WatchGallery和进度映射。产品语义已纳入本包，物理实现不得由执行者猜测。
3. **外部合同依赖：** API、数据、权限/RLS、Agent Runtime、知识资产生命周期和持久化绑定细节仍受第7节约束。
4. **NOT_RUN/NOT_VERIFIED：** 浏览器、多视口、键盘/读屏、触屏、DB/RLS、API、Agent/Provider、HTTP/E2E和部署未运行。GitHub Actions build run `46829735881` / job `143283535870`已触发，但在`MHKA engineering authority routing guard`失败，报告`NO_CROSS_TOOL_AUTHORITY`、`NO_M8_RUNTIME_BOUNDARY`、`PLAN_RUNTIME_SCOPE_MISSING`，其后类型检查、测试和Build均跳过。对起始main HEAD `d7ca318d272311c96dd613fbaede7bbf4250d603`的基线run `46826414781` / job `143272491903`复核，出现相同失败步骤和相同三项错误，故确认是本任务开始前已存在的仓库门禁失败，不是本次文档包改动新引入。既有HOLD/DEFER保持。
5. 未修复以上事项是因为需要Owner或后续工程阶段裁决，不属于本次可直接补写的交付缺陷。

## 9. 治理与工程边界

- PLAN V1.44未修改。
- B0.1仍为`EXECUTOR_SELF_CHECK_PASS / OWNER_REVIEW_REQUIRED`；不启动B0.2/B0.3/B1。
- MHKA、专业合同正文、生产代码/API/Schema/RLS/权限/Agent Runtime/CI/部署未修改。
- R4 HTML仅Git移动，Blob SHA不变；无第二份HTML。
- AUTHORITY_INDEX、CURRENT、progress同步新入口、路径、报告和边界；历史progress不改写。
- 本轮未运行浏览器、数据库、Agent、Provider、HTTP/E2E或生产验收。GitHub Actions build已触发但因基线已存在的MHKA authority routing guard失败；其余自动检查跳过，不能标记CI_GREEN。

## 10. 最终结论

`SELF_CHECK_PASS_WITH_BOUNDARIES`

唯一R4 HTML和七份V1.1技术规范均纳入包内；七个PDW工作包专项责任完整继承；PDW历史文件仅作来源追溯，不再是理解设计的前置依赖。仍有外部专业技术合同依赖、底层实现待工程裁决，以及移动导航项数Owner裁决边界，因此不宣称完全无外部依赖或生产实现通过。

**工程使用规则：** 执行者取得本包后，按总索引阅读R4 HTML、全局底座和相关工作面规范即可理解已签收设计；只有实现对应底层能力时才按第7节读取适用合同。不得回到PDW历史过程文件补足本包未写明的设计，不得猜测待裁决事项，不得将NOT_RUN/NOT_VERIFIED/HOLD改写为PASS。

## 11. 2026-12-03｜U07 B-01增量吸收与交付包定点复核

### 11.1 授权与范围

Owner已明确授权将U07历史设计价值提取报告中的唯一B类建议B-01“全局搜索与个人通知的功能级行为合同”实际补入PDW最终交付包。本轮只修订唯一R4 HTML、全局底座技术规范、交付包总索引和本自检报告；不重新审查PDW七工作包，不改变其他专项成果。

### 11.2 正式交付包变更

| 文件 | 内容版本 | 本轮结果 |
|---|---|---|
| `墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html` | V0.2（稳定文件名不变） | 在现有Header账户入口前加入全局搜索与个人通知入口；增加可操作本地演示浮层、公开搜索样例、个人通知样例、未读数、空态/无效查询/可重试错误/未登录状态；保持既有品牌、工作面导航、账户入口及移动底部五项导航不变。新Blob `0102249b419409ee6696347db81ce9527b0e9435`。 |
| `技术规范/全局底座/全局体验底座与墨痕行为技术规范_V1.1.md` | V1.2（稳定文件名不变） | 增补GlobalSearch、NotificationCenter组件责任及§9.8功能合同：搜索q/filters/cursor、PublishedWork/授权公共索引资格、QUERY_INVALID/EMPTY_RESULTS/ERROR_RETRYABLE；个人通知Session/cursor、本人事件/未读数隔离、AUTH_REQUIRED及面板状态。新Blob `32c45a2efe976a1c924f5008ba0cad66f8c9f120`。 |
| `墨痕_PDW唯一设计初稿交付包总索引与使用说明_V1.0.md` | V1.2（已同步） | 同步唯一R4 HTML与全局底座规范版本、Blob SHA及B-01吸收范围；不新增第二份原型或平行规范。 |

### 11.3 交互与合同边界自检

- Header顺序：品牌 → HOME/EXP/Studio/WATCH及按角色显隐的Admin → 搜索 → 通知 → 账户。搜索/通知未被加入一级工作面或移动底部导航。
- 统一浮层：搜索、通知与账户互斥展开；搜索打开聚焦输入框；通知打开聚焦通知条目或关闭控件；Escape/明确关闭返回触发入口；点击浮层外关闭。
- 搜索演示只使用本地静态公开条目，支持关键词和类型筛选；显式标记SIMULATED，不连接生产搜索索引。未发布草稿、私有研究材料和无公开资格内容在合同上禁止进入结果。
- 通知演示只使用当前演示账户的本地事件；支持未读数、逐项标记已读、全部标记已读、AUTH_REQUIRED与可重试错误演示。它不代表真实用户通知，也不把本地未读状态当作生产事实。
- U07 V4没有定义独立通知状态机；本轮PDW规范只补充通知面板的产品呈现状态，并明确该状态定义属于PDW增量，不反向归因U07。
- 未复制U07历史视觉、候选API路由或候选Schema；搜索公开资格、通知私有隔离、已读回执和未读数最终由现行专业合同与服务端实现承担。

### 11.4 验证状态

| 检查 | 结果 | 证据/边界 |
|---|---|---|
| R4 HTML完整读取与修改后回读 | PASS | GitHub完整读取；本轮文件519,182字符、2,898行；稳定路径未改变。 |
| Header搜索/通知入口 | PASS（静态） | 两入口均在账户入口前；有可访问名称、展开状态和对应面板引用。 |
| 搜索功能语义 | PASS（静态） | q/筛选、本地公开样例、QUERY_INVALID、EMPTY_RESULTS、ERROR_RETRYABLE和重试入口均存在。 |
| 通知功能语义 | PASS（静态） | 当前账户样例、未读数、已读操作、AUTH_REQUIRED、ERROR_RETRYABLE及重试入口均存在。 |
| 共用浮层与焦点规则 | PASS（静态） | 互斥展开、搜索输入焦点、通知面板焦点、Escape/关闭焦点返回及外部点击关闭代码存在。 |
| 移动导航未变 | PASS（静态） | 移动底部导航仍为五项；搜索/通知只占Header工具位。 |
| 真实浏览器/多视口/键盘/屏幕阅读器 | NOT_RUN | 本轮未执行浏览器与辅助技术实测。 |
| 生产搜索索引/通知服务/Session/ACL/DB/RLS/Receipt | NOT_RUN | 本轮只完成产品设计合同和本地演示，不代表服务已接通。 |

### 11.5 权威与治理边界

- PDW-00正式签收入口§9.3.2本来已规定搜索/通知入口与共用浮层，本轮不改写该签收源文件，只把要求落实到R4和交付包全局规范。
- 不修改PDW-01至PDW-06其他专项规范，不修改MHKA、专业合同、AGENTS、AUTHORITY_INDEX、PLAN、CURRENT或生产代码/API/数据库/权限/Agent Runtime。
- 本轮仅将B-01吸收到PDW最终设计交付包，不构成U07现行权威身份或UI权威索引的变更；相关权威关系仍按仓库AGENTS与AUTHORITY_INDEX现行登记执行。
- 最终包状态应在总索引同步并完成回读后确认；本报告版本V1.1记录本次增量及未运行边界。

## 12. 2026-12-03｜历史UI价值B-02增量吸收与定点自检

### 12.1 授权与变更范围

Owner已明确授权吸收《PDW历史UI研究成果盘点与PDW增量吸收建议报告_V1.0.md》中的B-02“历史空间表达的五种证据约束型呈现方式”。本次修改仅涉及EXP专项技术规范和本交付包总索引；不重开PDW七工作包评审，不修改唯一R4 HTML，不修改全局底座及其他六份专项规范，不修改MHKA、专业合同、MAB PLAN或生产工程。

### 12.2 实际吸收结果

| 文件 | 内容版本 | 本次变更 |
|---|---|---|
| `技术规范/EXP/EXP探索导演与探索对象状态技术规范_V1.1.md` | V1.2；Blob `1defe6824136befda326052ea08c9e30cb74a288` | 新增§9.8，定义S1全局配准、S2局部配准、S3锚点关联、S4空间重建、S5原图叙事；逐项规定适用条件、呈现规则、必须披露、禁止误导、降级退路、混合区域处理和最低设计验收检查。 |
| `墨痕_PDW唯一设计初稿交付包总索引与使用说明_V1.0.md` | V1.3；Blob `7ca868cbd1199b24a7271424051123435ce44197` | 同步EXP规范内容版本与Blob SHA，更新PDW-03专项责任摘要，追加B-02吸收记录。 |

唯一R4 HTML继续保持原Blob `0102249b419409ee6696347db81ce9527b0e9435`，没有新增页面、Tab、导航或交互组件。

### 12.3 设计合同自检

| 检查项 | 结果 | 判断 |
|---|---|---|
| 五种呈现子型均有明确适用条件 | PASS（静态） | 全局配准、局部配准、锚点关联、空间重建、原图叙事逐项定义 |
| 每种子型均有视觉表达约束 | PASS（静态） | 明确全幅/局部叠加、独立地图锚点、解释性线面、原图几何保留 |
| 来源、范围、精度、不确定性披露 | PASS（静态） | 按不同子型分别规定，强调不确定性须在视觉上可见 |
| 误导性空间表达被禁止 | PASS（静态） | 不得把局部外推为全幅，不得以视觉贴合代替证据，不得把重建伪装成原始测绘 |
| 证据不足时有退路 | PASS（静态） | 退回局部表达、锚点、原图叙事、缩小重建范围或UNKNOWN |
| 混合子型可按区域分别使用 | PASS（静态） | 要求各区域独立标明适用范围与依据 |
| 未引入额外页面/导航/Agent/Schema/API | PASS（静态） | 仅为现有SpatialSurface的呈现子型规则 |
| 总索引版本、Blob与责任摘要同步 | PASS（静态） | 总索引V1.3已更新 |
| R4及其他六份专项规范未改 | PASS（范围核验） | 仅EXP规范和总索引发生变更 |
| 真实GIS配准、浏览器与生产服务验证 | NOT_RUN | 本轮是设计合同增量，不代表GIS算法、坐标转换、误差模型或生产服务已实现 |

### 12.4 最终状态

`B-02_ABSORBED / EXP_SPEC_V1.2 / INDEX_V1.3 / R4_UNCHANGED`

本次已将B-02正式吸收进PDW唯一设计初稿交付包。五种空间呈现方式是证据约束型视觉表达规则，不是新增功能页面或底层GIS技术合同。真实历史地图样本适配、配准算法、坐标转换、精度/误差模型、API/Schema及生产运行仍须在后续工程阶段按现行MAB路线核验，不得标记为已实现或已验收。
