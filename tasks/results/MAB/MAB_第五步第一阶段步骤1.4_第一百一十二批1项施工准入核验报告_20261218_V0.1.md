# MAB第五步第一阶段步骤1.4｜第一百一十二批 PER-004 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`833eae1b426bcee7eeec0cae7fefb522eed4b45f`
- 执行依据：PLAN V4.77 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：PER-004｜兴趣脉络
- 步骤1.4计数：118/308 → 119/308
- 策略总表原始行序下一项：PER-005｜兴趣主题整理

## 1. 核验结论

**ADMIT_B_STC04_LOCAL_IMPLEMENTATION_ONLY**

PER-004继承第5类“工程实现缺陷、设计依据完整”。B3 V1.42 §11.7.10—§11.7.11已经冻结P-03兴趣脉络的对象语义、最小物理模型、API资源合同、权限/生命周期和本地验收边界；不需要新增A线设计。当前LiveInterestPanel只有未接入状态和展示骨架，`personal-space.ts`明确兴趣服务HOLD；PersonalTag/TagAssignment仅是通用标签，不能替代兴趣主题、证据、候选、关系及演变事件。

**准入B线，实施责任归STC-04；MAB第五步仅记录准入，不接管P-03开发。** STC-04可按B3 §11.7.11在本地隔离PG实施兴趣域对象、Repository/API和Live兴趣视图。STC-06仅承担最终集成验证，不开发P-03。

用户主动表达/整理的正式兴趣与Agent候选必须分离；只有用户明确确认候选后才可形成正式兴趣。点击、曝光、停留或观看不得直接推断兴趣。Agent候选生成/读取必须有ACTIVE PersonalDataGrant，且G2消费链通过前保持关闭；生产Schema/RLS/GRANT/Agent Runtime和真实用户E2E仍HOLD/NOT_AUTHORIZED。

## 2. 继承的能力级设计依据

- 第四步I-2批次39项能力级B3设计依据逐项审查矩阵V1.0，Blob `bdd530df8c8b7b4b175137dae7d7359f1bee4f26` CSV-row-2：PER-004第5类；FE/BE未实现、DATA部分实现；LiveInterestPanel显示未接入HOLD；Demo兴趣关系/时间线/候选确认不计Live；通用Tag/TagAssignment不等于正式兴趣；工程差异已明确，要求KEEP PersonalTag通用能力并ADAPT专门兴趣实体/证据/确认链。
- B3 V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee` §11.7.10：InterestTopic/InterestExpression/InterestEvidenceRef/InterestCandidate/InterestRelation/InterestEvolutionEvent/InterestSuppression对象语义；候选与正式兴趣分离；用户确认/拒绝/隐藏/撤回；不从点击/曝光/停留时长推断兴趣。
- B3 V1.42 §11.7.11.2：`personal.interest_topics`、`personal.interest_candidates`、`personal.interest_relations`及追加式`personal.domain_events`最小模型；Owner统一principal_id；状态/版本/证据引用/幂等及事件唯一性；兴趣主题只承载用户明确表达或确认的内容。
- B3 V1.42 §11.7.11.3—§11.7.11.6：API逻辑操作、Repository/API落点、Session→Principal、expected_version、幂等键/write_receipts、错误码、Owner RLS、双Owner/匿名/伪造Owner/Grant撤回/跨Revision/UNKNOWN_COMMIT_RESULT负测及本地隔离PG施工顺序。
- API_TOOL_CONTRACT，Blob `f21fdd2c134726bda7adfae4b25fd6a183438942` §10.1：Personal Space兴趣主题/候选/确认/拒绝/关系为目标逻辑操作；不存在等价服务时才冻结Route，不按按钮机械建接口；AgentSuggestion仅是候选，不等于用户授权。
- SECURITY_ACCESS_CONTRACT，Blob `98839d2246689c31f6afcf36870119ff75db1802` §12.1—§12.5：PersonalDataGrant唯一授权语义、默认DENY、用途/受托方/范围/动作/期限限定及撤回；生产权限/RLS/Grant仍须真实证据。

## 3. 当前main工程差异

- `apps/web/app/personal/components/LiveRegionPanels.tsx`，Blob `7fea4790cae1d43b03c117cc7186879fe2fe7328` L43-L105：LiveInterestPanel只有视图切换、HOLD空态、候选未接入和来源说明；没有真实兴趣主题/关系/候选API读取或确认操作。
- `apps/web/lib/personal-space.ts`，Blob `644e69a3ec579e47c6456db2db24d00a51e37561`：`interest`服务状态为NOT_CONNECTED，H-14/H-15；说明点击/停留/观看不会被当作兴趣。
- `apps/web/app/api/personal/tags/route.ts`，Blob `6ecf268f499903db8ac39e8de1c517543a66122a`；`apps/web/app/api/personal/tag-assignments/route.ts`，Blob `4dc5c75ca9a3ea3f282406e9cae361a0abb75024`：仅实现通用PersonalTag/TagAssignment；不包含InterestTopic、InterestCandidate、InterestRelation、InterestEvidenceRef或确认/拒绝/撤回生命周期。
- Personal_02/03现有迁移与`personal-objects-repository.mjs`仅覆盖Grant、Save、Collection、ActionNote、Tag等G1—G3个人对象；未发现P-03兴趣域物理模型、Repository或Route。B3 §11.7.11明确新增P-03目标表/Route为设计合同，不代表当前生产表/接口存在。

## 4. B线准入范围（STC-04责任）

1. **FE基础：** PER-004只交付LiveInterestPanel所需的真实P-03基础服务状态/本人兴趣概览和主题/关系基础数据读取；不在PER-004中完成候选卡片呈现（PER-006）或候选确认/拒绝/隐藏/撤回交互（PER-007）。Demo兴趣图/时间线不得计为Live。
2. **BE：** 按B3 §11.7.11.3新增`personal-experience-repository.mjs`、`personal-experience-api.ts`及兴趣逻辑Route；复用`createAppTransaction`、`identity.current_app_principal_id()`、`personal.write_receipts`、`personal.typed_ref_registry`和现有`personal-api.ts`安全模式；不改写G1—G3 Repository/API。
3. **DATA：** 本项仅实施`interest_topics`、`interest_candidates`、`interest_relations`及兴趣相关`domain_events`；不在PER-004中一并创建Resume/Journey对象。活动Topic按Principal+规范化title唯一；Relation两端同Owner、首版relation_type仅RELATED_TO、禁止自环/重复；事件只追加不可变。
4. **候选基础设施：** PER-004建立InterestCandidate基础对象、来源/状态白名单、持久化、通用读取/状态事务原语及事件回执；不负责候选来源生成/候选卡片呈现（PER-006），也不负责用户决策界面与正式兴趣晋升工作流（PER-007）。候选与正式InterestTopic必须分离，未确认候选不得进入正式兴趣。
5. **证据与关系：** InterestEvidenceRef必须是服务端验证的TypedRef及精确Revision；不得接受任意外部URL、私有原件、凭空Claim或不具备资格的行为数据；PersonalTag只作为标签，不直接转换成InterestTopic。
6. **权限/隐私：** 所有个人对象按Principal Owner隔离；请求体不得覆盖principal_id/owner_user_id；个人数据默认私有；用户主动表达/整理与Agent候选生成分离。Agent读取/生成候选必须逐次检查ACTIVE PersonalDataGrant及purpose/scope/allowed_actions，G2消费链未通过前关闭Agent候选生成。
7. **持久化/回执：** 写操作使用UUID Idempotency-Key、expected_version、row_version和write_receipts；同Key同Digest回放原回执，同Key不同Digest返回IDEMPOTENCY_KEY_REUSED，CAS冲突返回VERSION_CONFLICT，UNKNOWN_COMMIT_RESULT先按receipt对账，不盲目重试。
8. **本地验收：** 只在本地隔离PG施工；覆盖双Owner、匿名、伪造Owner、过期Session、Grant缺失/撤回、候选基础对象/状态事务原语、同Owner关系、自环/重复、TypedRef/Revision失效、幂等重放/复用、CAS冲突、刷新恢复及事件不可变性。候选生成/呈现由PER-006验收，用户决策/晋升由PER-007验收。生产Schema/RLS/GRANT和Agent候选生成仍需独立授权与Gate。
9. **责任边界：** P-03由STC-04负责开发；MAB第五步不接管P-03工程实现；STC-06只消费STC-04交付并做最终集成验证。

## 4A. PER-004/PER-005/PER-006/PER-007不重叠边界

- **PER-004：** P-03兴趣域基础Schema/Repository/API原语、InterestCandidate基础对象/状态白名单/事件回执；不承担候选来源生成/候选卡片呈现，也不承担用户决策UI/正式兴趣晋升工作流。
- **PER-005：** 正式InterestTopic列表/整理/编辑/SUPPRESSED/ARCHIVED及InterestRelation管理。
- **PER-006：** 候选来源生成/资格校验/候选卡片与依据呈现；只创建/读取PENDING候选，不做用户确认或正式兴趣晋升。
- **PER-007：** 用户对PENDING候选的确认/拒绝/隐藏/撤回及ACCEPT后同事务创建/关联正式InterestTopic；不重复候选来源生成。
- 四项共享同一P-03真源与STC-04实现责任；不新建重复表、重复Repository或并行服务。

## 5. 不准入事项与限制

- 不准入A线；B3 §11.7.10—§11.7.11已提供完整对象、API、安全和验收设计。
- 不在PER-004范围内实施ResumeItem/Checkpoint恢复或Journey/Branch服务；分别由PER-009等能力独立核验。
- 不把PersonalTag/TagAssignment作为正式兴趣服务；不从点击/曝光/停留/观看推断兴趣；不允许Agent未经确认将候选变为正式兴趣。
- 不应用生产Migration，不改生产Schema/RLS/GRANT，不访问生产DB/Storage，不执行生产HTTP/Runtime，不部署。
- 85 NOT_VERIFIED、G229 G_HOLD_RETAINED、PersonalDataGrant默认DENY、Agent候选生成G2 HOLD及生产E2E NOT_VERIFIED继续保持。

## 6. 最终结论与自检

**ADMIT_B_STC04_LOCAL_IMPLEMENTATION_ONLY**

- 准入范围：B线本地隔离实施；责任人/责任阶段STC-04；STC-06只做最终集成验证。
- 不新增A线设计；不接管Resume/Journey；不授权生产Schema/RLS/GRANT/Agent Runtime。
- [x] 复用B3 §11.7.10—§11.7.11，不重复设计。
- [x] 将正式兴趣与Agent候选分离，用户确认是唯一晋升路径。
- [x] 将通用Tag与正式兴趣区分。
- [x] Agent候选生成在ACTIVE PersonalDataGrant及G2 Gate通过前关闭。
- [x] 下一项按策略总表原始行序为PER-005｜兴趣主题整理。