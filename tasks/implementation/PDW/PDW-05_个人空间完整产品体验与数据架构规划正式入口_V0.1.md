# 墨痕 PDW-05｜个人空间完整产品体验与数据架构规划正式入口

> 正式入口：PDW-05-20261130-01  
> 当前版本：V0.2（R1产品体验架构设计已交付，等待Owner审核）  
> 唯一施工计划：tasks/implementation/MAB/PLAN.md V1.19 §6  
> 仓库：xiezuojie03-web/mohen-agent-2.0  
> 分支：main  
> 当前阶段：R1_DESIGN_COMPLETE / SELF_CHECK_PASS_WITH_LIMITATIONS / OWNER_REVIEW_REQUIRED  
> 工作包状态：PDW-05_IN_PROGRESS（R0已完成；R1已交付；R2未启动）

## 0. 文件职责与权威关系

本文件是PDW-05正式状态入口与成果索引，不复制施工计划或完整任务报告。

- 施工顺序、五层交付和阶段A/B/C门禁：唯一服从PLAN V1.19 §6。
- Owner本工作包授权与执行边界：以Owner在PDW-05窗口发出的正式指令为准。
- R0现状盘查：见本入口第1节链接的R0报告。
- R1产品体验架构：见本入口第2节链接的R1报告。
- 历史执行证据：追加记录至tasks/implementation/MAB/progress.md。
- 当前任务状态：同步至根目录CURRENT.md。

PDW-05负责个人空间产品体验、个人数据与知识组织规划、关键交互和后续设计—工程交接准备；不授权生产代码、API、数据库、Schema、RLS、权限、Agent Runtime或生产数据变更。R1按Owner明确指令仅完成产品体验架构，不制作HTML原型，不开展详细Schema/API/RLS设计。

## 1. 权威基线

- PLAN：tasks/implementation/MAB/PLAN.md V1.19 §6。
- PDW-00：全平台统一体验底座，正式入口V0.9，OWNER_APPROVED。
- PDW-01：HOME继承性完善，正式入口V1.5，CLOSED / OWNER_APPROVED。
- PDW-02：Studio工作空间重构，正式入口V1.1，CLOSED / OWNER_APPROVED。
- PDW-03：EXP完整探索体验，正式入口及R6/R7关闭回执，CLOSED / OWNER_APPROVED。
- PDW-04：Admin完整治理工作面，正式入口§21与R7报告，CLOSED / OWNER_APPROVED。
- WATCH：继续遵循M5既有业务、发布、媒资权利、消费和撤权合同；不新增PDW工作包。
- PDW-04生产工程未启动；真实浏览器按Owner裁决NOT_TESTED，不代表生产能力已验收。

## 2. 阶段记录

### R0｜个人空间现状盘查与设计边界确认

**状态：** COMPLETE_WITH_LIMITATIONS / OWNER_REVIEW_ACCEPTED

- 报告：tasks/implementation/PDW/PDW-05_R0_个人空间现状盘查与设计边界报告_V0.1.md
- 创建提交：9d13b0a451a36c8d968b868aba5ea712441c80e9
- R0核验HEAD：e1341bbac0da4b6a8b4a4f9066624f864ee1db77
- R0结论：当前main尚未形成可确认的个人空间正式页面和完整个人数据产品；账户身份、Studio项目/私有资产、EXP探索会话、作品修订、WATCH消费进度等能力分散存在。
- 限制：R0未执行数据库/RLS/浏览器运行验证；NOT_FOUND_IN_CHECKED_SCOPE不等于全仓库绝对不存在。
- Owner已审核认可R0结论，并于2026-11-30正式授权启动R1。

### R1｜个人空间产品体验架构设计

**状态：** R1_DESIGN_COMPLETE / SELF_CHECK_PASS_WITH_LIMITATIONS / OWNER_REVIEW_REQUIRED

- 正式报告：tasks/implementation/PDW/PDW-05_R1_个人空间产品体验架构设计报告_V0.1.md
- 报告提交：98eb4c886a5db834962aa6773377f5978d274771
- 执行基线：main启动HEAD dd369342c1203ecd6fbf049107910ae54aafea7b；施工计划PLAN V1.19。
- 主要结论：个人空间定位为“用户在墨痕中的个人探索世界”，以“兴趣脉络—继续体验—探索成长”三条主轴组织；三者通过个人体验循环相互连接。
- 交付覆盖：产品定位、兴趣线索分层及用户控制、跨模块体验恢复、探索成长与游戏化机制评估、五区信息架构、HOME/EXP/WATCH/Studio/Admin关系、全局墨痕协作、角色/权限映射、10条用户旅程、响应式原则、现有差距和R2建议。
- 游戏化建议：采用用户主导、可分叉/暂停的个人探索旅程和成果回顾；暂缓通用XP/账户等级；不采用签到、连续登录惩罚、排行榜、虚假稀缺和使用时长任务。
- 边界：按Owner指令未制作HTML原型；未设计详细数据库Schema/API/RLS；未修改生产代码、权限或数据；未启动R2、阶段B或阶段C。
- 限制：浏览器、数据库/RLS、Agent Runtime和生产端到端均未运行验证；报告是产品体验架构，不是工程实现证明。

## 3. R1继承与设计边界

1. 个人空间不加入HOME、EXP、Studio、WATCH四个主要工作面主导航；从全局账户入口进入。
2. 不采用EXP/Studio/WATCH双组件作为主要组织形式；继承PDW-00唯一全局墨痕和统一视觉/导航/隐私标准。
3. 不新增个人空间Agent；不复制Studio项目/13类研究资产/作品正文修订，不复制EXP探索舞台，不复制WATCH消费舞台，不承担Admin治理职责。
4. 兴趣分为用户主动表达、主动整理、有意义行为证据和Agent候选推测；候选需可解释、可撤回，用户确认后才进入正式兴趣脉络。
5. 继续体验恢复的是原问题、对象、精确修订、焦点、进展和下一步；目标模块重新核验权限、资格、权利和撤权状态。
6. 成长机制围绕真实发现、理解、关系、成果和旅程；不以登录天数、使用时长或数量排名作为成就。
7. 普通member拥有完整个人空间基础体验；creator/reviewer/operator等角色不因角色身份扩大私有数据读取范围。Owner仍是治理责任主体，不新增为普通账户角色。
8. 个人旅程与笔记默认私有；分享/公开、数据导出删除、授权期限与精细数据模型留后续设计。

## 4. 后续阶段与停止点

- **R1当前停止点：** 正式报告已写入main，等待Owner审核与签收。
- **R2建议：** 个人空间交互模型与数据对象边界设计；细化五个区域的关键状态、保存/恢复、兴趣确认、旅程节点、Agent授权和权限语义。不得在未授权时直接进入R2。
- R2之后的任务编号、交付范围和启动门槛以PLAN V1.19、Owner后续授权及本入口更新为准。
- PDW-05逐包完成并签收后，才可按PLAN进入阶段B；阶段C仍须阶段B完成、Owner签署统一工程实施基线并另行明确授权。

## 5. R1自检结果

- 三个核心体验体系完整：PASS。
- 游戏化机制比较、推荐与禁止项：PASS。
- HOME/EXP/WATCH/Studio跨模块关系：PASS_WITH_LIMITATIONS（源模块真实运行未验证）。
- Admin用户等级/身份/角色/权限继承：PASS_WITH_LIMITATIONS（数据库/RLS运行未验证）。
- 十条用户旅程闭环：PASS。
- 个人空间与全局墨痕唯一主体原则一致：PASS。
- 无复制业务真源、无第二Agent、无新用户角色：PASS。
- 未越过HTML、Schema/API/RLS和生产工程边界：PASS。
- CURRENT、progress和本入口同步后须从main回读复核。

**最终状态：R1_DESIGN_COMPLETE / SELF_CHECK_PASS_WITH_LIMITATIONS / OWNER_REVIEW_REQUIRED。等待Owner审核，不自动启动R2。**
