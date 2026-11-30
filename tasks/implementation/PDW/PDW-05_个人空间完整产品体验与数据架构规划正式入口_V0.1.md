# 墨痕 PDW-05｜个人空间完整产品体验与数据架构规划正式入口

> 正式入口：PDW-05-20261130-01  
> 当前版本：V0.1  
> 唯一施工计划：tasks/implementation/MAB/PLAN.md V1.19 §6  
> 仓库：xiezuojie03-web/mohen-agent-2.0  
> 分支：main  
> 当前阶段：R0_COMPLETE_WITH_LIMITATIONS / OWNER_REVIEW_PENDING  
> 工作包状态：PDW-05_IN_PROGRESS（仅R0；后续阶段未授权）

## 0. 文件职责与权威关系

本文件是PDW-05正式状态入口与成果索引，不复制施工计划或完整任务书。

- 施工顺序、五层交付和阶段A/B/C门禁：唯一服从PLAN V1.19 §6。
- Owner本工作包授权与执行边界：以Owner在PDW-05窗口发出的正式指令为准。
- R0现状盘查与设计边界：以本入口链接的R0报告为准。
- 历史执行证据：追加记录至tasks/implementation/MAB/progress.md。
- 当前任务状态：同步至根目录CURRENT.md。

PDW-05只负责个人空间产品体验、个人数据与知识组织规划、关键交互、HTML原型及设计—工程交接准备；不授权生产代码、API、数据库、Schema、RLS、权限、Agent Runtime或生产数据变更。

## 1. 权威基线

- PLAN：tasks/implementation/MAB/PLAN.md V1.19 §6。
- PDW-00：全平台统一体验底座，正式入口V0.9，OWNER_APPROVED。
- PDW-01：HOME继承性完善，正式入口V1.5，CLOSED / OWNER_APPROVED。
- PDW-02：Studio工作空间重构，正式入口V1.1，CLOSED / OWNER_APPROVED。
- PDW-03：EXP完整探索体验，正式入口及R6/R7关闭回执，CLOSED / OWNER_APPROVED。
- PDW-04：Admin完整治理工作面，正式入口§21与R7报告，CLOSED / OWNER_APPROVED。
- PDW-04生产工程未启动；真实浏览器按Owner裁决NOT_TESTED，不代表生产能力已验收。

## 2. 阶段记录

### R0｜个人空间现状盘查与设计边界确认

<badge>COMPLETE_WITH_LIMITATIONS</badge>

- 报告：tasks/implementation/PDW/PDW-05_R0_个人空间现状盘查与设计边界报告_V0.1.md
- 报告创建提交：9d13b0a451a36c8d968b868aba5ea712441c80e9
- 核验HEAD（R0启动）：e1341bbac0da4b6a8b4a4f9066624f864ee1db77
- R0结论：当前无已确认的个人空间正式页面；账户身份、Studio项目/私有资产、EXP探索会话、作品修订、WATCH消费、通知等能力分散存在；收藏/关注/稍后阅读、账户级偏好、持久化阅读进度、个人导出/删除和Agent个人授权管理未在本轮检查范围中找到完整实现。
- 限制：未取得完整仓库文件树与可靠代码搜索索引；NOT_FOUND_IN_CHECKED_SCOPE不等于全仓库绝对不存在。数据库/RLS/浏览器运行均NOT_RUN/NOT_VERIFIED。
- Owner状态：等待审核。
- R0完成后停止；不得自动启动下一阶段。

### 后续阶段

均为NOT_STARTED。必须在Owner审核R0并明确授权后，按PLAN V1.19 §6和Owner授权逐阶段执行；阶段编号与交付名称启动前复核，不擅自另造正式编号。

## 3. 关键继承约束

1. 个人空间是个人资料与资产空间，不采用EXP/Studio/WATCH双组件作为主要组织形式，但必须继承PDW-00唯一全局墨痕、导航、视觉Token和隐私标准。
2. 个人空间通过账户入口进入，不加入HOME、EXP、Studio、WATCH四个主工作面导航。
3. 不新增个人空间Agent；全局墨痕仅在用户授权、对象权限和最小Context Envelope范围内协作。
4. 不复制Studio项目、项目内13类研究资产、publication作品正文/修订或正式知识资产。
5. EXP负责探索，WATCH负责正式作品消费，Studio负责创作，Admin负责平台治理；个人空间只组织用户有权访问的个人活动与引用。
6. 个人浏览行为不得自动推断为永久兴趣画像；用户主动收藏、笔记和明确偏好优先。
7. 默认隐私、公开分享、Agent长期上下文、数据导出/删除等需在后续阶段依据用户价值和数据保留约束形成方案，再提交必要Owner决策。

## 4. 严格停止点

当前唯一允许的动作是Owner审核R0报告。R0审核与下一阶段授权之前：
- 不开展个人空间体验架构；
- 不建立个人数据模型或权限设计；
- 不制作HTML原型；
- 不开展设计—工程映射；
- 不修改生产代码、API、数据库、Schema、RLS、权限或生产数据；
- 不启动阶段B或阶段C。

PDW-05整体完成并由Owner逐包签收后，才可按PLAN进入阶段B；阶段C仍须阶段B完成、Owner签署统一工程实施基线并另行明确授权。
