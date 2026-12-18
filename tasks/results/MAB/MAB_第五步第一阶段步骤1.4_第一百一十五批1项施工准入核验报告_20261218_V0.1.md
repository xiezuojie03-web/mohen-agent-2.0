# MAB第五步第一阶段步骤1.4｜第一百一十五批 PER-007 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`e29eb8e28de1ca44ef4f19a8c2aa9b72b584b938`
- 执行依据：PLAN V4.80 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：PER-007｜确认加入兴趣
- 步骤1.4计数：121/308 → 122/308
- 策略总表原始行序下一项：PER-009｜恢复EXP体验

## 1. 核验结论

**ADMIT_B_DEPENDENT_ON_PER004_PER006_STC04**

PER-007继承第5类“工程实现缺陷、设计依据完整”。B3 V1.42 §11.7.10—§11.7.11已完整定义候选状态、用户决策、版本/幂等/回执、Owner隔离和正式兴趣晋升事务；不需要新增A线设计。当前LiveInterestPanel没有可用候选决策按钮；Demo Overview/InterestPanel中的确认/拒绝调用`personalDemoRepository`，不是Live API；没有真实候选状态持久化和用户决策服务。

**准入B线，严格依赖PER-004和PER-006，责任归STC-04。** PER-004提供Candidate基础表/Repository/API和事务原语；PER-006提供候选来源/资格校验/候选卡片及依据呈现；PER-007只负责用户对PENDING候选的ACCEPT/REJECT/HIDE/WITHDRAW决策及正式兴趣晋升。三项共享同一P-03真源，不重复创建Candidate表、Repository或并行服务。

只有用户明确ACCEPT后，才允许在同一事务创建或关联正式InterestTopic并写入CandidateAccepted事件/Receipt；REJECT/HIDE/WITHDRAW不得创建正式兴趣。Agent不得代替用户作决定。用户决策动作本身由可信Session和Owner校验保护；PersonalDataGrant/G2是候选生成/Agent读取门，不是用户明确点击确认的替代授权。

## 2. 继承的能力级设计依据

- 第四步I-2批次39项能力级B3设计依据逐项审查矩阵V1.0，Blob `bdd530df8c8b7b4b175137dae7d7359f1bee4f26` CSV-row-5：PER-007第5类；FE/BE/DATA均未实现；Live兴趣区没有可用候选确认按钮；Demo确认/拒绝调用personalDemoRepository；未发现Live Candidate→Interest正式晋升API、Owner校验、幂等或持久化。
- B3 V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee` §11.7.10：候选与正式兴趣分离，未经用户确认不得晋升；§11.7.11.2：candidate_status仅PENDING/ACCEPTED/REJECTED/HIDDEN/WITHDRAWN/EXPIRED，Candidate有candidate_version、decided_at；§11.7.11.3—§11.7.11.6：用户决策逻辑操作、expected_version、Idempotency-Key、write_receipt、状态事件和本地负测。
- API_TOOL_CONTRACT，Blob `f21fdd2c134726bda7adfae4b25fd6a183438942` §10.1：Candidate确认/拒绝是用户明确决策操作；AgentSuggestion不等于用户授权。
- SECURITY_ACCESS_CONTRACT，Blob `98839d2246689c31f6afcf36870119ff75db1802` §12.1—§12.5：个人数据默认私有、Principal由可信Session派生、Owner隔离、PersonalDataGrant约束Agent读取/候选生成及撤回。

## 3. 当前main工程差异

- `apps/web/app/personal/components/LiveRegionPanels.tsx`，Blob `7fea4790cae1d43b03c117cc7186879fe2fe7328` L71-L83：Live候选未接入、不列Agent候选，无真实确认/拒绝/隐藏/撤回控件。
- `apps/web/app/lib/personal/demo-personal-repository.ts`，Blob `4acb7...` L34-L42：Demo确认/拒绝仅修改Demo personal repository，不能证明Live状态迁移。
- `apps/web/lib/personal-space.ts`，Blob `644e69a3ec579e47c6456db2db24d00a51e37561` L70-L76：interest service NOT_CONNECTED；没有Live候选决策服务。
- PER-004已准入的本地P-03基础服务提供Candidate基础对象/状态事务原语；PER-006负责候选来源/呈现；PER-007不得重复创建底层表或Repository。

## 4. B线准入范围（依赖PER-004/PER-006、责任STC-04）

1. **决策前置校验：** 从可信Session派生Principal；候选必须属于当前Principal且candidate_status=PENDING；校验expected_version、candidate_version、来源/证据引用仍有效、精确Revision未失效；不接受客户端Owner覆盖。
2. **ACCEPT：** 用户明确点击并确认后，在同一事务中将候选改为ACCEPTED、创建或关联正式InterestTopic、写入CandidateAccepted/相应InterestTopic事件及write_receipt；保证重试不重复创建Topic/关系。
3. **REJECT：** 仅将候选转为REJECTED并写入决策事件/回执；不得创建正式Topic或Relation。
4. **HIDE：** 仅将候选转为HIDDEN并写入事件/回执；不等同于正式InterestTopic的SUPPRESSED状态，正式主题隐藏由PER-005管理。
5. **WITHDRAW：** 仅按B3定义撤回候选并写入事件/回执；不等同于撤回/归档已确认InterestTopic，后者按PER-005/InterestTopic状态合同处理。
6. **FE：** 对PENDING候选显示依据/来源/解释/推断边界；提供ACCEPT/REJECT/HIDE/WITHDRAW明确操作及确认反馈、加载/重复提交/冲突/失败状态；不使用Demo Repository，不自动接受或默认预选。
7. **幂等/并发：** 每次决策使用UUID Idempotency-Key与expected_version；同Key同Digest回放原Receipt，同Key不同Digest返回IDEMPOTENCY_KEY_REUSED，版本冲突返回VERSION_CONFLICT；UNKNOWN_COMMIT_RESULT先按receipt对账，不盲目重试。
8. **责任/顺序：** PER-004先交付Candidate基础对象/事务原语；PER-006提供可核验PENDING候选；PER-007再实现用户决策/晋升；三项均由STC-04开发，STC-06只做最终集成。
9. **验收：** PENDING→ACCEPTED/REJECTED/HIDDEN/WITHDRAWN状态迁移；ACCEPT同事务创建正式Topic且唯一；其它决策不创建Topic；重复/并发决策、过期Candidate、跨Owner、匿名、伪造Owner、来源/Revision失效、Grant撤回对Agent来源的影响、幂等重放/复用、CAS冲突及UNKNOWN_COMMIT_RESULT均有本地隔离PG负测。

## 5. 不准入事项与限制

- 不准入A线；B3 §11.7.10—§11.7.11已完整定义候选决策与事务合同。
- 不在PER-007生成候选或展示来源卡片（PER-006）；不在本项建设Candidate基础表/Repository（PER-004）；不在本项管理正式主题SUPPRESSED/ARCHIVED（PER-005）。
- Agent不得替用户ACCEPT/REJECT/HIDE/WITHDRAW；AgentSuggestion/个人兴趣图读取仍须ACTIVE PersonalDataGrant且G2消费链通过。
- 不应用生产Migration/RLS/GRANT，不访问生产DB/Storage，不执行生产HTTP/Runtime，不部署。
- 85 NOT_VERIFIED、G229 G_HOLD_RETAINED、PersonalDataGrant默认DENY、Agent候选生成G2 HOLD及生产E2E NOT_VERIFIED继续保持。

## 6. 最终结论与自检

**ADMIT_B_DEPENDENT_ON_PER004_PER006_STC04**

- 准入范围：B线依赖任务；PER-004基础服务→PER-006候选来源/呈现→PER-007用户决策/晋升；责任归STC-04。
- [x] 用户确认是Candidate进入正式InterestTopic的唯一晋升路径。
- [x] HIDE/WITHDRAW仅作用于Candidate，不混同正式Topic状态。
- [x] ACCEPT使用同一事务、expected_version、幂等键、Receipt和追加事件。
- [x] 不重复PER-004表/Repository、PER-006候选生成或PER-005主题整理。
- [x] 下一项按策略总表原始行序为PER-009｜恢复EXP体验。