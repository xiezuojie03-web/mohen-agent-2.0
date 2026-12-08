# 墨痕 PDW唯一设计初稿交付包｜总索引与使用说明 V1.4

> **稳定正式入口路径：** 保留Owner指定文件名`墨痕_PDW唯一设计初稿交付包总索引与使用说明_V1.0.md`；正文内容版本升级为V1.2。  
> **交付结论：** `SELF_CHECK_PASS_WITH_BOUNDARIES / B-01_ABSORBED / B-02_ABSORBED`  
> **唯一全平台基线：** PDW-06 R4 HTML，已作为实体文件纳入本目录。  
> **使用原则：** 本包独立承载已签收PDW设计；历史PDW入口/关闭报告仅用于来源追溯，不是工程理解前置依赖。

## 1. 目标与权威关系

本交付包让工程执行者仅凭本目录即可理解已签收的产品体验、页面职责、对象关系、交互行为、状态、用户控制、权限边界、跨面交接、异常处理和设计验收要求。

两个互补层级：
1. **唯一整合基线：** 本目录内PDW-06 R4 HTML，唯一表达全局底座和六工作面的视觉、结构与交互。
2. **七份专项规范：** 全局底座、HOME、EXP、Studio、Admin、Personal Space、WATCH，承载R4无法完整表达的对象语义、行为/状态、权限、数据真源、交接、异常和验收。

PDW-00—PDW-06是七个正式工作包、一条递进设计成果链、一个最终整合基线、七份专项责任成果。前序HTML不是当前并列基线。

## 2. 正式交付文件

### 2.1 唯一全平台HTML

| 文件 | 包内路径 | 版本/Blob SHA | 身份 |
|---|---|---|---|
| PDW-06 R4全平台整合交互原型 | `墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html` | V0.2（稳定文件名保留V0.1）；`0102249b419409ee6696347db81ce9527b0e9435` | 唯一全平台视觉/结构/交互基线；已吸收全局搜索与个人通知入口及本地演示交互 |

原路径`tasks/implementation/PDW/prototypes/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html`已删除；新路径是唯一实体，不存在复制件或第二权威HTML。

### 2.2 七份专项技术规范

| 工作面 | 包内相对路径 | Blob SHA | 承载内容 |
|---|---|---|---|
| 全局底座 | `技术规范/全局底座/全局体验底座与墨痕行为技术规范_V1.1.md` | V1.2；`32c45a2efe976a1c924f5008ba0cad66f8c9f120` | 全局壳、导航、Token、唯一墨痕、三状态轴、ContextEnvelope、异常/验收；新增GlobalSearch与NotificationCenter行为合同 |
| HOME | `技术规范/HOME/HOME发现舞台与主题交接技术规范_V1.1.md` | `3b547f57952cb9bf028a15120a88713ace5f2e6e` | 六视角、27条数据身份、HOME-00—08、漫游/关系/EXP交接 |
| EXP | `技术规范/EXP/EXP探索导演与探索对象状态技术规范_V1.1.md` | 内容版本V1.2；`1defe6824136befda326052ea08c9e30cb74a288` | 四层导演、12×10矩阵、八类对象、事件、23项验收；§9.8五种历史空间证据约束型呈现及降级规则 |
| Studio | `技术规范/Studio/Studio研究创作与作品交付技术规范_V1.1.md` | `05abd72e0cb17e479d9637c03a45f7c352a9a206` | 五阶段、U0—U4、13类资产、WorkRevision、交付边界 |
| Admin | `技术规范/Admin/Admin治理对象权限与审核发布技术规范_V1.1.md` | `8d450b80587941fea26168f36cf63142d85b8a8a` | 八工作区、四队列、六路径、对象与责任边界 |
| Personal Space | `技术规范/Personal Space/PersonalSpace个人兴趣脉络与继续体验技术规范_V1.1.md` | `715b6381b6eb4c0c55ed24ab32928431156370ad` | 五区域、A—H对象、L1/L2/L3、隐私与授权 |
| WATCH | `技术规范/WATCH/WATCH作品浏览沉浸消费与跨面交接技术规范_V1.1.md` | `f7ffe7430b76dc9e69a89f3e7fd8da3151e2d21e` | 作品浏览/沉浸、精确修订、资格/权利、跨面交接 |

### 2.3 全面自检报告

| 文件 | 包内路径 | Blob SHA |
|---|---|---|
| 全面自检与独立工程衔接验证报告V1.0 | `墨痕_PDW唯一设计初稿交付包全面自检与独立工程衔接验证报告_V1.0.md` | V1.1；`cb36536cfaaa0e6eb647d2bd068ddb1e1c62ddcf` |

## 3. 唯一使用顺序

1. 先读本索引，确认文件身份、边界和未决事项。
2. 阅读唯一R4 HTML，理解全局底座与六工作面的完整体验。
3. 阅读全局底座规范V1.2。
4. 按工程范围读取相关工作面规范；跨面任务读取相关规范。
5. 只有在实现底层技术能力时，才按第5节读取对应专业合同的完整适用条款。

**不要求读取PDW-00至PDW-06历史过程文件、旧原型、历史对话、旧CURRENT或执行者记忆来补足设计。** 来源链接只用于追溯，不能替代本包已纳入的设计内容。

## 4. 七个工作包专项责任覆盖

| 工作包 | 专项责任 | 包内承载 |
|---|---|---|
| PDW-00 | 全局墨痕、导航/页尾/移动端、Token、三状态轴、ContextEnvelope、用户控制、全局搜索与个人通知 | R4 + 全局底座规范 |
| PDW-01 | CEI HOME V1.8.3、六视角、27条数据身份、漫游、关系/材料/生活延展、EXP交接/返回 | R4 + HOME规范 |
| PDW-02 | Studio五阶段、U0—U4、13类资产、证据追溯、WorkRevision/交付关口 | R4 + Studio规范 |
| PDW-03 | 探索导演四层、12×10矩阵、八类对象、事件/恢复、23项验收、历史空间五种证据约束型呈现 | R4 + EXP规范 |
| PDW-04 | 三大治理域、八工作区、四队列、六路径、Owner/Agent/Reviewer/Gate责任 | R4 + Admin规范 |
| PDW-05 | 五区域、A—H对象、兴趣/旅程/恢复、L1/L2/L3、隐私/授权 | R4 + Personal Space规范 |
| PDW-06 | WATCH作品世界、沉浸消费、精确修订、个人关系、跨面交接、权利/撤权 | R4 + WATCH规范 |

## 5. 外部专业技术合同依赖（有意保留）

本包完整承载PDW产品设计，不复制底层专业技术合同。实施对应能力时按需读取；文件自身状态必须保留，目标/候选规范不等于生产生效。

| 外部合同 | Blob SHA | 文件自身状态 | 适用范围 |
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

MHKA-00—05仍是更高层架构权威，但不是理解本包PDW产品设计的前置文件。实际施工前须按现行MAB任务路线核验架构/合同一致性；本次未执行B0.2/B0.3。

## 6. 来源追溯（非使用前置）

| 来源 | 正式文件 | Blob SHA | 本包吸收的最终签收内容 |
|---|---|---|---|
| PDW-00 | `tasks/implementation/PDW/PDW-00_全平台统一体验底座设计补强正式入口_V0.1.md` | `07b72d3ec958c2b569450212c8c51a65f88c142d` | §10.15—§10.21 |
| PDW-01 | `tasks/implementation/PDW/PDW-01_HOME_CEI工程衔接入口与审查报告_V0.1.md` | `5e9fc3d0cf07734751d689bb90d54283a62da588` | §23—§27 |
| PDW-02 | `tasks/implementation/PDW/PDW-02_Studio工作空间重构正式入口_V0.1.md` | `d56683fae964e80aadcb9b4e6d8e6c16b2fa71a7` | §24—§31 |
| PDW-03 | `tasks/implementation/PDW/PDW-03_EXP完整探索体验设计与真实主题双组件验证正式入口_V0.1.md` | `f8c27ff3402e8149b42f1b8e280e11e28da48eeb` | §17.17—§17.21 |
| PDW-03 R6/R7 | `tasks/implementation/PDW/PDW-03_R6探索导演设计工程映射与R7五层交付自检报告_V0.1.md` | `f0b6c6d9edaa2983e3257244eb1f897e18771b1d` | 12×10矩阵、八类对象、23项验收 |
| PDW-04 | `tasks/implementation/PDW/PDW-04_Admin完整治理工作面设计正式入口_V0.1.md` | `841610e20373b23a7762ec84bdbd3e26e6ea4a0e` | §18—§21 |
| PDW-04 R3/R7 | `tasks/implementation/PDW/PDW-04_R3_Admin治理工作面信息架构与功能组织设计_V0.1.md` | `aebd270ab1bd4033e609479db23dad75bd6b77b1` | §39、§41及六条治理路径 |
| PDW-04 R7 | `tasks/implementation/PDW/PDW-04_R7五层交付自检与正式收口报告_V0.1.md` | `e33d7ae71d9a94905205ac198fc492fff2431511` | 五层自检/关闭 |
| PDW-05 | `tasks/implementation/PDW/PDW-05_个人空间完整产品体验与数据架构规划正式入口_V0.1.md` | `13a0781652de2763830bc5fda5a5f9c67d8faddb` | 五区、A—H、身份等级与关闭 |
| PDW-05 R4 | `tasks/implementation/PDW/PDW-05_R4_设计成果整合与设计—工程映射及依赖清单_V0.1.md` | `36d1033301d1de9065ce14311571bb91eeb8682d` | 五区与A—H对象 |
| PDW-06 | `tasks/implementation/PDW/PDW-06_WATCH浏览与内容消费工作面完整继承设计正式入口_V0.1.md` | `a9a54092144b9d5d6c81d5b3d750c39eaee27ab1` | §1—§8；R4/R5关闭 |
| PDW-06 R4/R5 | `tasks/implementation/PDW/PDW-06_R4_全平台整合HTML交互原型交付与自检报告_V0.1.md；PDW-06_R5_五层交付自检与正式收口报告_V0.1.md` | `bda3ed44157decb0104cb56e5747b026bddd87f3；2d24ac3765e69dd85e65fcb66ca52c04d4d1a6c5` | 原型身份、五层自检、关闭回执 |

## 7. 未决事项与真实状态

### 7.1 Owner裁决边界

PDW-00 §10.6详细定义五项移动主导航，§10.20另有“六入口移动导航”表述。规范保留五项详细定义并明确冲突，标记`OWNER_DECISION_REQUIRED / HOLD`；不得由工程执行者自行添加第六项或将Admin塞入底栏。移动导航定稿/施工前须Owner裁决。

### 7.2 待工程阶段裁决

EXP物理Schema/事件服务；Admin统一治理对象/队列服务；Personal Space的User Level、Membership、Governance Grant、PersonalDataGrant和私有数据服务；WATCH API-081/WatchGallery与进度映射；全局墨痕Host/ContextEnvelope/Agent Runtime/任务Receipt。产品语义已写入包内；物理实现、API和权限不得自行猜测。

### 7.3 未运行/未验证

真实浏览器、多视口、键盘/读屏、触屏、数据库/RLS、API、Agent/Provider、HTTP/E2E和部署本轮未执行。R4中的搜索与通知仅为本地演示数据，不代表生产搜索索引、个人通知服务、Session/ACL或已读回执已接通。GitHub Actions build已触发，但在MHKA authority routing guard失败；同一失败和三项错误在本任务起始main HEAD上已存在，后续类型检查/测试/Build被跳过，不得标记CI_GREEN。既有HOLD、DEFER、NOT_RUN、NOT_VERIFIED保持原状态。

## 8. 最终状态与使用边界

`SELF_CHECK_PASS_WITH_BOUNDARIES / B-01_ABSORBED`

唯一R4 HTML和七份专项技术规范均纳入包内（全局底座规范内容版本V1.2，其余六份V1.1）；R4已吸收全局搜索与个人通知入口及本地演示交互，规范已补齐对应功能合同；七个PDW工作包专项责任已完整继承；PDW历史文件仅作来源追溯。仍有外部专业技术合同依赖、底层实现待工程裁决和移动导航项数Owner裁决边界，因此不宣称完全无外部依赖，也不代表生产工程已实现或验收。


## 9. 2026-12-03｜历史UI价值B-02增量吸收

Owner已明确授权吸收历史UI价值盘点报告中的B-02。本次只定点修订EXP专项规范，并同步本总索引；唯一R4 HTML、全局底座及其他六份专项规范不变。

- **吸收内容：** EXP规范§9.8新增五种历史空间证据约束型呈现子型：S1全局配准、S2局部配准、S3锚点关联、S4空间重建、S5原图叙事。逐项定义适用条件、呈现规则、来源/范围/精度/不确定性披露、禁止的视觉误导、混合区域规则与证据不足时的降级退路，并附最低设计验收检查。
- **产品定位：** 五种子型属于现有SpatialSurface内部的可选呈现规则，不新增页面、Tab、导航、独立组件、Agent、业务对象或固定探索流程。
- **EXP规范：** 稳定文件名保持不变，正文版本V1.2；新Blob SHA `1defe6824136befda326052ea08c9e30cb74a288`。
- **R4：** 不修改，继续作为唯一全平台视觉/结构/交互基线。
- **其他PDW工作面：** 不修改；全局底座、HOME、Studio、Admin、Personal Space、WATCH均无连带变更。
- **专业工程边界：** 未定义或实现GIS配准算法、坐标转换、误差模型、物理Schema、API或生产服务；真实资料适配及运行验证仍待后续工程阶段。
- **本索引：** 正文版本升级V1.3，更新EXP规范Blob、内容版本及PDW-03责任摘要；不改变交付包权威层级。
- **V1.4（2026-12-08）：** 增补Owner对原型样例、测试夹具与真实产品交付的正式解释（MAB-LIVE-FIRST-01）；PDW-00—06签收成果及R4原型保持原样，不再把原型中的模拟交互解释为Demo产品建设要求。


## 10. Owner正式裁决｜原型样例与真实产品交付边界（2026-12-08）

依据Owner正式决定 MAB-LIVE-FIRST-01，本节解释本交付包中原型样例、静态演示数据和模拟交互的产品身份，不修改或重写任何PDW-00—06已签收专项成果及PDW-06 R4原型。

1. **PDW-00—06的正式目标是最终产品体验。** 设计研究成果定义产品价值、工作面、用户旅程、界面结构、交互规则和真实业务结果，不要求先建设一个Demo产品，也不把Demo完成作为Live建设前置阶段。
2. **R4中的本地样例、搜索/通知示例、预置作品和可点击模拟交互仅用于表达设计意图。** 它们不是要求工程团队建设独立Demo产品的产品需求，也不能作为真实产品交付或Owner验收成果。
3. **设计基线保持不变。** R4及PDW专项签收文件继续作为产品体验和设计溯源依据；工程实现必须把其用户体验落实到真实服务、真实数据和真实业务状态，不得因原型使用样例数据而把产品降级为模拟流程。
4. **允许真实测试体验。** 可使用专用测试账户、预置测试记录/作品和隔离测试环境，但认证、API、数据库读写、权限校验、Agent/Provider执行、任务状态、作品Revision及跨工作面操作必须调用真实系统实现并产生可核验的持久化结果。预置测试数据可以少，不能以假接口、固定回执或客户端模拟状态替代真实业务。
5. **测试夹具只属于工程验证设施。** Fixture/Mock可用于单元、组件、契约和隔离自动化测试；不得成为产品导航中的Demo体验入口、产品交付阶段或Live缺口的替代品。

本裁决不改变MHKA-00—05架构权威、PDW签收设计内容、既有专业HOLD或生产安全授权边界。
