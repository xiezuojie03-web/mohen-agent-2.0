# EXP探索导演与探索对象状态技术规范

版本：V1.0  
文件身份：PDW-03已签收设计成果的工程继承整理件。  
适用范围：EXP探索舞台、探索导演、对象关系、路径/分支、证据同步、全局墨痕协同及跨面返回。

## 1. 产品责任与双组件

EXP是用户主导的非线性探索舞台。页面舞台负责对象观察、关系展开、焦点与路径；全局墨痕负责情境感知、探索建议和协作。两者并列协同但职责不同。墨痕建议不得自动推进舞台；用户采纳或主动转向才形成正式路径转换。EXP不得复制Studio创作流程，也不得创建EXP专属第二个全局Agent。

## 2. 核心对象模型

探索导演按四层职责协同：Context归一化、Opportunity识别、Candidate生成/去重/排序、用户决策后的Transition编排。机会识别遵循PDW-03签收的12类元素×10类意图规则矩阵；验收沿用R6/R7定义的23项验收规格，不在本整理件重建规则或测试用例。


以下对象及语义来自PDW-03 R6设计映射，不等于已部署数据库Schema：

| 对象 | 职责 |
|---|---|
| ExplorationSession | 一次探索会话、入口情境、当前焦点/分支及返回锚点 |
| ExplorationFocus | 当前主动聚焦的知识对象/修订、时空范围与焦点原因 |
| ExplorationCandidate | 探索导演提出的候选目标、任务类型、理由、证据/权利引用及有效期 |
| ExplorationTransition | 用户确认后的焦点转换，关联触发事件、来源修订、幂等键 |
| ExplorationTrail | 已提交转换形成的有序探索轨迹 |
| ExplorationBranch | 用户明确分叉形成的独立探索支线 |
| ObservationState | 舞台观察/缩放/平移/局部视图状态；默认临时，不自动形成路径 |
| EvidenceContext | 当前焦点对应的主张、来源修订、证据、认识状态、冲突、权利/资格核验引用 |

Candidate、Transition、Trail/Branch、ObservationState必须分离；候选不进入已提交Trail，观察/布局变化不自动构成路径变化。

## 3. 生命周期与用户控制

- Session：NEW→ACTIVE↔PAUSED→ENDED；异常时可RECOVERY_REQUIRED。
- Focus：PROPOSED→ACTIVE→SUPERSEDED；也可INVALIDATED。
- Candidate：GENERATED→PRESENTED→ACCEPTED/REJECTED/EXPIRED/STALE。
- Transition：PROPOSED→COMMITTED；失败可REJECTED/ROLLED_BACK。
- Trail/Branch按已提交Transition维护；回退/分叉保留审计历史，不静默删除既有路径。

Candidate由导演机制提出，用户明确接受/拒绝/忽略；接受后服务端仍需核验对象版本、权限、权利、资格和预期版本。不得因分数高、提示出现或自动推荐而改变Focus。

## 4. 证据、权利与关系边界

Focus变更时，Claim/Source revision/Evidence/Rights需同步核验；来源修订变化、资格失效或权利撤回时必须使相关候选/焦点失效或进入恢复状态。知识关系网络与用户探索路径是两种不同关系，不能混用。UNKNOWN/冲突/证据不足必须保留，不得用推测补齐。

## 5. 持久化、幂等与恢复

设计要求服务端持久化Session、已提交Focus、Transition、Trail及Branch；Candidate可保存快照并具备TTL/失效机制。Transition采用expected_version和idempotency_key防止并发覆盖/重复副作用；回退和恢复保留审计。当前生产API、数据库、Agent Runtime和RLS并未因此自动实现或验证。

## 6. 跨面与全局墨痕

EXP向全局墨痕提供最小ContextEnvelope；从HOME接收主题上下文和返回锚点；向Studio/WATCH等工作面交接对象引用和任务目的，不传递越权正文或权限Token。目标端重新核验Actor、ACL、purpose/scope、rights/qualification和撤权状态。

## 7. 未实现与未验证边界

PDW-03关闭不代表EXP持久化、Candidate生成/排序、Focus与Evidence原子同步、幂等Receipt、跨面恢复、真实Agent动态判断或云端RLS已实现。PDW-03 R6/R7记录的H01—H08及测试清单仍是后续工程核验输入。

## 8. 权威来源

- PDW-03正式入口：`tasks/implementation/PDW/PDW-03_EXP完整探索体验设计与真实主题双组件验证正式入口_V0.1.md`，Blob `f8c27ff3402e8149b42f1b8e280e11e28da48eeb`，重点§13—§17.21。
- PDW-03 R6/R7交付映射与自检：`tasks/implementation/PDW/PDW-03_R6探索导演设计工程映射与R7五层交付自检报告_V0.1.md`，Blob `f0b6c6d9edaa2983e3257244eb1f897e18771b1d`，重点§5、§14—§16。
- 全局底座及ContextEnvelope：PDW-00 §10.16。
