# MAB第五步第一阶段步骤1.4｜第一百一十四批 PER-006 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`360f8424fb8cac711609f38e14028b2391608ec8`
- 执行依据：PLAN V4.79 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：PER-006｜候选兴趣联系
- 步骤1.4计数：120/308 → 121/308
- 策略总表原始行序下一项：PER-007｜确认加入兴趣

## 1. 核验结论

**ADMIT_B_DEPENDENT_ON_PER004_STC04**

PER-006继承第5类“工程实现缺陷、设计依据完整”。当前LiveInterestPanel明确显示“候选未接入”，不列出Agent候选；候选卡片和依据仅存在Demo样例。未发现真实候选兴趣生成/读取API或候选持久化服务。B3 V1.42 §11.7.10—§11.7.11已定义InterestCandidate对象、来源类型、依据/解释/状态、候选与正式兴趣分离、Owner/Grant/幂等和事件边界，无需新增A线设计。

**准入B线，但依赖PER-004先完成P-03基础服务；责任归STC-04。** PER-004提供InterestCandidate表/Repository/API基础对象与通用状态事务原语；PER-006只负责候选来源生成/资格校验/候选卡片和依据呈现；PER-007单独负责用户确认/拒绝/隐藏/撤回及正式兴趣晋升。三项不得重复创建Candidate表、Repository或并行API。

AgentSuggestion及任何读取个人兴趣图以生成候选的Agent行为，必须有ACTIVE PersonalDataGrant且G2消费链通过；未通过前Agent候选生成保持关闭。QUALIFIED_EVIDENCE候选只能使用已授权、可核验的TypedRef/SourceVersion/Evidence引用；不得从点击、曝光、停留或观看推断兴趣。候选始终是PENDING，不是正式兴趣。

## 2. 继承的能力级设计依据

- 第四步I-2批次39项能力级B3设计依据逐项审查矩阵V1.0，Blob `bdd530df8c8b7b4b175137dae7d7359f1bee4f26` CSV-row-4：PER-006第5类；FE/BE/DATA均未实现；LiveOverview L467-L481明确候选未接入，不列Agent候选；候选卡片及依据只有Demo样例；未发现候选生成/读取API或持久化对象。
- B3 V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee` §11.7.10：InterestCandidate、InterestEvidenceRef及CandidateSource语义；候选必须展示依据、来源和推断边界，未经用户确认不得成为正式兴趣；§11.7.11.2：candidate_source仅QUALIFIED_EVIDENCE/AGENT_SUGGESTION，candidate_status PENDING/ACCEPTED/REJECTED/HIDDEN/WITHDRAWN/EXPIRED；§11.7.11.3—§11.7.11.6：TypedRef、Principal、Grant、幂等、回执和本地隔离验收。
- API_TOOL_CONTRACT，Blob `f21fdd2c134726bda7adfae4b25fd6a183438942` §10.1：候选呈现/来源与确认是不同逻辑操作；不按UI按钮机械新增Route。
- SECURITY_ACCESS_CONTRACT，Blob `98839d2246689c31f6afcf36870119ff75db1802` §12.1—§12.5：PersonalDataGrant默认DENY，Agent读取/候选生成须用途/受托方/scope/动作限定及撤回检查。

## 3. 当前main工程差异

- `apps/web/app/personal/components/LiveRegionPanels.tsx`，Blob `7fea4790cae1d43b03c117cc7186879fe2fe7328` L71-L83：LiveInterestPanel明确候选未接入且不列出Agent候选；候选卡片/依据只在Demo fixture。
- `apps/web/lib/personal-space.ts`，Blob `644e69a3ec579e47c6456db2db24d00a51e37561` L70-L76：interest service NOT_CONNECTED；无候选服务。
- `apps/web/app/lib/personal/demo-personal-repository.ts` Blob `4acb7...`：候选确认/拒绝动作仅作用于Demo personal repository，不是Live API。
- 未发现InterestCandidate生成/读取API或生产持久化模型；PER-004已准入的本地P-03基础服务将负责Candidate基础表/Repository/API原语，不由PER-006重复创建。

## 4. B线准入范围（依赖PER-004、责任STC-04）

1. **候选来源：** 实现B3定义的QUALIFIED_EVIDENCE与AGENT_SUGGESTION来源分流；每条候选必须带proposed_title、explanation、evidence_refs、candidate_source、candidate_status、created_by_actor_ref及时间/版本，不新增置信度分数或B3未定义字段。
2. **证据/资格校验：** QUALIFIED_EVIDENCE只接受服务端可验证的TypedRef、精确SourceVersion/Revision和合格EvidenceRef；拒绝任意URL、私有原件、无权Source、过期Revision或不可追溯文本。候选展示明确说明“来源证据/推断/未知边界”，不得将解释写成历史事实。
3. **Agent边界：** AGENT_SUGGESTION以及任何读取个人InterestTopic/Expression/Relation以生成候选的操作，必须逐次检查ACTIVE PersonalDataGrant、purpose、grantee、scope、allowed_actions和G2消费链；未通过时不生成、不读取、不展示Agent候选。不得从点击、曝光、停留、观看时长推断兴趣。
4. **FE：** LiveInterestPanel增加真实候选列表/详情，展示来源类型、提出内容、解释、EvidenceRef/来源版本、状态、推断边界、创建主体和时间；覆盖加载/空态/错误/无授权/来源失效/候选过期状态。禁止使用Demo候选作为Live。
5. **BE/DATA边界：** 复用PER-004的interest_candidates、personal-experience-repository/API基础和domain_events/write_receipts；PER-006只补候选来源/生成逻辑与候选读取/呈现所需的逻辑操作，不新建候选表、独立Repository或平行服务。候选创建为PENDING，不直接创建InterestTopic/InterestRelation。
6. **与PER-007分工：** 本项不提供ACCEPT/REJECT/HIDE/WITHDRAW按钮，不执行Candidate→InterestTopic晋升，不写正式InterestRelation；这些用户决策及事务由PER-007负责。
7. **责任/顺序：** PER-004先在本地隔离PG完成Candidate基础对象、Repository/API和通用状态事务原语；其后STC-04实现PER-006候选来源/呈现；STC-06只消费STC-04交付并最终集成。
8. **验收：** 候选来源与EvidenceRef可追溯；无Grant/G2时Agent候选拒绝；来源失效/权利撤回/Revision不匹配拒绝；PENDING不进入正式兴趣；候选来源、解释、边界展示准确；双Owner/匿名/伪造Owner/幂等/重复候选/过期状态/UNKNOWN_COMMIT_RESULT有本地隔离PG负测。

## 5. 不准入事项与限制

- 不准入A线；B3 §11.7.10—§11.7.11已定义对象、来源、状态、权限与生命周期。
- 不在PER-006重复创建interest_candidates表、Repository、事件表或平行API；候选基础设施由PER-004提供。
- 不执行PER-007用户确认/拒绝/隐藏/撤回和正式兴趣晋升；不实施PER-005主题整理。
- 不启用Agent候选生成，除非ACTIVE PersonalDataGrant和G2消费链通过；不使用行为信号推断兴趣。
- 不应用生产Migration/RLS/GRANT，不访问生产DB/Storage，不执行生产HTTP/Runtime，不部署。
- 85 NOT_VERIFIED、G229 G_HOLD_RETAINED、PersonalDataGrant默认DENY、Agent候选生成G2 HOLD及生产E2E NOT_VERIFIED继续保持。

## 6. 最终结论与自检

**ADMIT_B_DEPENDENT_ON_PER004_STC04**

- 准入范围：B线依赖任务；PER-004基础服务先行，PER-006候选来源/呈现其次，PER-007用户决策/晋升最后；责任归STC-04。
- [x] 候选与正式兴趣分离；Agent建议不等于用户兴趣。
- [x] 只使用B3允许的候选来源、状态和TypedRef；不增加推断分数。
- [x] 不与PER-004基础服务、PER-005主题整理或PER-007决策工作流重复。
- [x] 下一项按策略总表原始行序为PER-007｜确认加入兴趣。