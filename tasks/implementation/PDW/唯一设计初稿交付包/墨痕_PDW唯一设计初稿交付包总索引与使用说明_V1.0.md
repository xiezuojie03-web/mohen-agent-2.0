# 墨痕 PDW 唯一设计初稿交付包｜总索引与使用说明

版本：V1.0  
归档位置：GitHub `main`  
正式入口：本文件  
交付包身份：PDW-00—PDW-06已正式签收设计成果的统一整理入口；不替代原始签收成果、MHKA、专业合同或MAB施工计划。

## 1. 交付包结构与唯一性

本交付包只包含两类核心成果：

1. **唯一全平台整合HTML原型**：直接引用既有PDW-06 R4实体，不复制、不重制、不另建全平台原型。
2. **技术合同与功能规范**：按全局底座及六个工作面归档，明确对象、状态、权限、流程、交接、异常和工程边界；原始成熟合同继续引用，不复制全文。

本目录是PDW设计初稿的唯一正式交付入口。PDW-00—PDW-06原始正式入口、签收回执及各阶段专项成果仍保留在原位置，作为来源证据和专项责任依据；它们不构成第二套平行交付包。历史阶段原型仅用于来源追溯，不作为当前全平台原型。

## 2. 唯一全平台整合HTML原型

| 项目 | 唯一正式实体 |
|---|---|
| 名称 | 墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html |
| 路径 | `tasks/implementation/PDW/prototypes/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html` |
| 版本 | V0.1（PDW-06 R4） |
| Blob SHA | `aa2a31a6238d42d793a75d6bb1fdffce8104e00a` |
| R4原型交付报告 | `tasks/implementation/PDW/PDW-06_R4_全平台整合HTML交互原型交付与自检报告_V0.1.md`；Blob `552a55cb689955ec2b1f84bd2c4144391fccecbf` |
| R5正式收口报告 | `tasks/implementation/PDW/PDW-06_R5_五层交付自检与正式收口报告_V0.1.md`；Blob `6b3451b5ce1e4d388a754fb833f9d4c2f28759ba` |

**实体核验：** 本轮从main完整读取原HTML，Blob SHA与B0.1 §B0.10登记一致；文件约505,003字符，含70个section、24个article、11个nav、4个footer、2个iframe、332个button、8段script、12个style；覆盖全局导航、移动导航、页尾、全局墨痕以及HOME、EXP、Studio、Admin、个人空间、WATCH六个工作面。该检查是实体结构核验，不代表真实浏览器、辅助技术或生产服务运行PASS。

R4是全平台视觉、页面结构和交互体验基准。PDW-00—PDW-05最终专项HTML均不复制到本交付包，也不得被当作平行全平台原型。

## 3. 技术合同与功能规范清单

以下七份文件是本交付包的技术规范实体。版本均为V1.0；Blob SHA为本轮写入main后回读的真实值。

| 功能归档 | 规范名称与路径 | 版本 | Blob SHA | 功能责任与适用范围 |
|---|---|---:|---|---|
| 全局底座 | `技术规范/全局底座/全局体验底座与墨痕行为技术规范_V1.0.md` | V1.0 | `7efa81025c68ae153403a8eed620c868a071b4a4` | 全局壳、导航/页尾、移动端、共享组件、墨痕三状态轴、ContextEnvelope、提示、任务生命周期、异常降级与Token继承 |
| HOME | `技术规范/HOME/HOME发现舞台与主题交接技术规范_V1.0.md` | V1.0 | `3c4035d1d074d35dfacb09be737406a022b07b19` | CEI HOME V1.8.3继承、策展舞台、横向卡片流、内容资格/证据表达、HOME→EXP与返回恢复 |
| EXP | `技术规范/EXP/EXP探索导演与探索对象状态技术规范_V1.0.md` | V1.0 | `d138d66d8d2d43b0baefc443a10c47309871586b` | 探索导演、Session/Focus/Candidate/Transition/Trail/Branch、用户确认、证据/权利同步、持久化/幂等/恢复与跨面交接 |
| Studio | `技术规范/Studio/Studio研究创作与作品交付技术规范_V1.0.md` | V1.0 | `ddd11233eec0ad6d87101d6a07fd4270875c23b7` | 委托→研究→认识→创作→交付、项目舞台、证据/资产、作品修订、人工确认点及Studio→Admin交接 |
| Admin | `技术规范/Admin/Admin治理对象权限与审核发布技术规范_V1.0.md` | V1.0 | `689c1dd537da4e7277ac0bb5738bfe1b7be6a3b2` | 治理队列、治理对象、角色分离、ReviewerDecision、Owner Release Confirmation、专业Gate、Grant/撤权、发布/撤回与审计 |
| Personal Space | `技术规范/Personal Space/PersonalSpace个人兴趣脉络与继续体验技术规范_V1.0.md` | V1.0 | `76e6146da8666daff84ade15d044d24ebefc0f53` | 兴趣脉络、继续体验、个人旅程、收藏/稍后继续/札记/Resume、私有数据授权与身份等级表达 |
| WATCH | `技术规范/WATCH/WATCH作品浏览沉浸消费与跨面交接技术规范_V1.0.md` | V1.0 | `bd55d2e202c8eacc97ba2f7a96a4d874e3b102da` | 已发布作品浏览、沉浸消费、章节/依据、进度、个人主动行为、墨痕提示、撤权/失效及跨面返回 |

上述七份规范均为依据已签收成果整理的工程继承文件。它们将已确认的设计合同集中呈现，不创建未经研究或确认的新产品能力；遇到未定义字段、Schema、接口或状态转换，必须回到原始来源/现行专业合同核验，不得按本整理件推演补造。

## 4. 七个PDW工作包的最终签收来源与专项责任覆盖

| 工作包 | 正式入口（Blob SHA） | 最终签收/关闭依据 | 最终专项签收实体（只作溯源，不纳入本包） | 本交付包承载位置 |
|---|---|---|---|---|
| PDW-00 | `PDW-00_全平台统一体验底座设计补强正式入口_V0.1.md`；`07b72d3ec958c2b569450212c8c51a65f88c142d` | §10.21；CLOSED / OWNER_APPROVED | `PDW-00_全平台统一体验底座可操作原型.html`；`4bb03f7365d5e1d5ff8aa536dbb3d44820c0fec9` | 全局底座规范 |
| PDW-01 | `PDW-01_HOME_CEI工程衔接入口与审查报告_V0.1.md`；`5e9fc3d0cf07734751d689bb90d54283a62da588` | §27.4；CLOSED / OWNER_APPROVED | `PDW-01_HOME_CEI_V1.8.3_PDW00视觉统一校准_可操作原型_V0.3.html`；`77738a04b25a8364194adddf17a571eaefe88ce3` | HOME规范（六个观察视图、27项设计数据、策展漫游与主题返回） |
| PDW-02 | `PDW-02_Studio工作空间重构正式入口_V0.1.md`；`d56683fae964e80aadcb9b4e6d8e6c16b2fa71a7` | §31.7；CLOSED / OWNER_APPROVED | `墨痕_PDW_全平台整合原型_PDW-02_Studio_V0.2.html`；`3034b6964a0c03da6c737ab2dbff96793e5a963a` | Studio规范（U0—U4、13类资产、WorkRevision-CAS-diff-fork修订控制） |
| PDW-03 | `PDW-03_EXP完整探索体验设计与真实主题双组件验证正式入口_V0.1.md`；`f8c27ff3402e8149b42f1b8e280e11e28da48eeb` | §17.21.4及R6/R7报告§16.7；CLOSED / OWNER_APPROVED | `墨痕_PDW_全平台整合原型_PDW-03_EXP_V0.1.html`；`011c60885544429c822c7e52d212a1feeb2087f9` | EXP规范（四层探索导演、12×10元素/意图矩阵、八类对象、23项验收规格） |
| PDW-04 | `PDW-04_Admin完整治理工作面设计正式入口_V0.1.md`；`841610e20373b23a7762ec84bdbd3e26e6ea4a0e` | §21.2及R7报告§10；R5 OWNER_ACCEPTED、R7关闭 | `墨痕_PDW_全平台整合原型_PDW-04_Admin_R5_V0.1.html`；`1479f99adb2ef4eb880804d30a13a026b1b309c5` | Admin规范（八工作区、四类队列、六条治理路径、Owner/Reviewer/专业Gate分离） |
| PDW-05 | `PDW-05_个人空间完整产品体验与数据架构规划正式入口_V0.1.md`；`13a0781652de2763830bc5fda5a5f9c67d8faddb` | §13及R5报告§7；CLOSED / OWNER_APPROVED | `墨痕_PDW-05_全平台整合原型_V1.1.html`；`da0fe228dea58b0cd1b6a89664491666a08e49c5` | Personal Space规范（五个功能区、A—H对象组、身份等级/Grant/Membership/Account Status分层） |
| PDW-06 | `PDW-06_WATCH浏览与内容消费工作面完整继承设计正式入口_V0.1.md`；`ee2d945552bbcecb1096c1c780236369334836e5` | §7及R5报告§A—§I；CLOSED / OWNER_APPROVED | 唯一R4全平台整合HTML；`aa2a31a6238d42d793a75d6bb1fdffce8104e00a` | WATCH规范（精确WorkRevision及rights/purpose/consumer/scope/撤权边界）；同时作为唯一全平台原型 |

**覆盖核验结论：** 七个工作包各自独有责任均有对应规范承载；R4承载全平台视觉/结构/交互统一表达，专项规范保留R4不宜吞并的对象、状态、权限、流程、异常、跨面交接、映射和HOLD/DEFER责任。不存在以R4替代专项责任，也不存在七份并列全平台原型。

## 5. 已有独立专业合同：引用而不复制

以下文件继续保留原路径、原版本和原权威身份；本交付包仅按功能引用，不复制全文、不改写、不以PDW整理件覆盖其专业合同责任。

| 原有专业规范 | Blob SHA | 在本交付包中的适用关系 |
|---|---|---|
| `specs/AGENT_CONTRACT.md` | `1591661080b6d828f366d96325d92ca520685ad7` | 全局Agent身份、调用与职责边界 |
| `specs/AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT.md` | `5fea854f0a1f99d69274ce2a0be652ae7d8911aa` | Agent专业能力与执行约束 |
| `specs/EXPERIENCE_CONTRACT.md` | `dfc25759805ca7e2d8acb1e47cc2597a82df9d87` | 体验与工作面行为的既有合同 |
| `specs/API_TOOL_CONTRACT.md` | `3c14765ca7f764985913d94dba2ce95e781f48f7` | API/Tool接口及调用边界 |
| `specs/DATA_CONTRACT.md` | `7b2eba44ddcfc31ab7355396a59447eefd3e885a` | 数据对象与数据约束 |
| `specs/KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT.md` | `16c69c1ed7d5cacf7dca02667b31fa4bde52dde7` | 知识资产生命周期 |
| `specs/SECURITY_ACCESS_CONTRACT.md` | `2c5db495c5a89f8a202249d32439e781c3c75a76` | 身份、授权、访问与撤权 |
| `specs/experience-ui/H1_H2_H3_AND_COMPONENTS_CONTRACT.md` | `fe8cfd73f65fe79fd77c689aa0743db4b3a0186a` | 体验组件及相关层级合同 |
| `specs/data-production/PERSISTENCE_BINDING_CONTRACT.md` | `9eae212d4f09a92b0f8bd48a110bbb0f262cda16` | 持久化与数据绑定边界 |

适用专业合同如在后续B0.2/B0.3中被确认需要修订，必须按PLAN V1.44相应阶段门处理；本次不作任何专业合同变更。

## 6. HTML与技术规范之间的关系

- R4 HTML回答“全平台看起来如何、页面如何组织、用户如何操作、跨页面体验如何衔接”。
- 七份技术规范回答“各工作面独有的对象、状态、权限、流程、事件语义、异常与恢复、跨面交接应如何被工程正确继承”。
- 两者共同构成PDW设计初稿；技术规范不得另造一套与R4相矛盾的页面结构，R4也不能因视觉整合而吞并专项技术责任。
- 规范中的专业对象字段、Schema、API、权限与运行规则，以原始专业合同为准。未形成或未核验的内容标记为缺口/待后续阶段审查，不在本交付包补造。

## 7. 后续工程使用方法

1. 从本总索引进入，先读取R4完整HTML，建立统一页面/视觉/交互认识。
2. 按具体工作面读取对应专项技术规范；涉及全局组件、墨痕、导航、ContextEnvelope或跨面行为时，同时读取全局底座规范。
3. 按各规范“权威来源”回到PDW正式入口和最终关闭报告，核验完整原始章节；涉及数据、权限、资产、API、Agent、发布、Gate、Registry、Runner等专业能力时，再读取对应现行专业合同。
4. 通过阶段B Mapping将设计对象与当前main工程、API、数据、权限和测试证据逐项关联；不能以设计规范或HTML原型存在宣称生产实现。
5. 保留所有HOLD、DEFER、NOT_RUN、NOT_VERIFIED及专业合同的独立授权边界；任何实际施工须遵循PLAN阶段门及Owner授权。

## 8. 未决项、证据边界与当前状态

- Personal Space的User Level、PersonalDataGrant、Membership及个人数据服务端持久化仍有未实现/未验证缺口；本交付包只整理已签收设计语义，不补造Schema或授权算法。
- EXP探索对象持久化、Candidate生成、幂等Receipt、跨面恢复与真实Agent运行仍需工程核验。
- WATCH进度资格复核、watch_sessions迁移/RLS、playhead单位映射、真实浏览器/DB/Agent/E2E保持原有HOLD/NOT_RUN/NOT_VERIFIED；视频/音频/地图/时间线保持DEFER。
- Admin治理服务、Grant/Invite、AuditEvent、专业Gate与发布服务仍按PDW-04/R7和现行专业合同记录的状态处理。
- 本整理任务没有审核MHKA/专业合同实质一致性，没有启动B0.2/B0.3/B1，没有修改PLAN V1.44、PDW签收源文件、MHKA、专业合同、生产代码、API、数据库、权限或Agent Runtime。
- CURRENT中B0.1仍为`EXECUTOR_SELF_CHECK_PASS / OWNER_REVIEW_REQUIRED`；本交付包整理不改变该状态，不构成B0.1正式准出或B0.2授权。

**B0.1权威基线来源：** 阶段B唯一成果总报告 `tasks/results/MAB/墨痕_全平台统一工程交接审查与实施基线_20261201_V1.1.md`，当前Blob SHA `f8c6bca210403862b207c3e548e5296563aecbd3`，PDW权威基线见§B0.10。该节当前执行方自检通过、等待Owner审核；本交付包不替代其Owner审核门。

## 9. 版本与完整性核验记录

本文件及七份技术规范均由GitHub main写入后重新读取，路径、版本和Blob SHA列于本索引。R4 HTML仍引用原始实体，未复制；本次完整读取核验的HTML Blob SHA与B0.1登记一致。最终Git提交SHA与文件最终Blob SHA以本文件提交后对main的最终回读结果为准，并在任务回执中记录。

---
**使用规则：** 后续工程继承从本索引开始。若原始签收成果、专业合同或Owner裁决发生更新，应先核对原始权威，再按治理规则更新本交付包索引及受影响规范；不得直接在本整理件中覆盖上位决策。
