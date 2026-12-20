# CURRENT｜墨痕 2.0 当前工程状态

更新时间：2026-12-20（UTC+8；平台Owner/管理角色/内容使用者统一治理专项）
本专项起始main HEAD：1e5135eb0e42ea98aa7a1599eb0ef16ef5c4f64d；本专项连续提交后状态以当前main HEAD为准。
本文件只镜像当前状态，不定义工作范围、阶段顺序、准入规则或授权；唯一执行依据为 tasks/implementation/MAB/PLAN.md。

## 当前权威文件

- 唯一施工计划：tasks/implementation/MAB/PLAN.md V6.19。
- MAB第五步分类与成果标准：tasks/implementation/MAB/MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD.md V1.2。
- 执行协议：tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md V0.7。
- 唯一308项策略表：tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv。
- B3唯一工程设计依据：tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md，当前正文V1.44。
- G1/G2准出矩阵：tasks/results/MAB/MAB_第五步第二阶段G1_G2工作包准出核验矩阵与共享对象登记_20261220_V1.0.md，当前正文V1.9。

## MAB第五步当前状态

- 第一阶段：308/308逐项记录完成；技术验收PASS_WITH_LIMITATIONS；Owner已接受遗留限制并正式收口。
- 第二阶段：STARTED；当前G1/G2范围共40项能力、11个工作包（G1 32项/10包；G2 8项/1个共享包）。
- 正式闭环：9/11工作包。已闭环：WP-G1-01、03、04、05、06、07、09、10及WP-G1G2-02，状态均为READY_WITH_LIMITATIONS。
- 未闭环：WP-G1-02、WP-G1-08，均为HOLD。
- WP-G1-02：H1 limitations传递、A/B比较、H2→H3、U2选择回执的工程整改依据已形成；H2七项判断D1—D7规范性定义待Owner决定。
- WP-G1-08：B3 V1.43明确Publication正文真源、Studio封套职责；当前WATCH/Admin读取路径仍消费封套正文快照；2026-12-19生产快照显示5条Studio封套与26条Publication正文无revision_id/work_id交集、formal_revision_id非空0。当前生产数据未实时复核，HOLD保留。
- WP-G1-09/10：已完成Claim/Evidence→WorkRevision精确引用、MediaSelection→AssetRevision/rights/WorkRevision交叉依赖核验，正式READY_WITH_LIMITATIONS。
- WP-G1G2-02：STD-D07、ADM-004/005/006/007/008/031、DLG-009八项能力均已收敛；ADM-004仅对明确保留给Owner的具体事项OWNER_DECISION_HOLD；ADM-006 CHANGES_REQUESTED的UI/API动作缺口已定位；ADM-007依赖WP-G1-08。
- G1组级：HOLD（8/10工作包闭环，WP-G1-02/08未闭环）。
- G2共享工作包：READY_WITH_LIMITATIONS；ADM-004仅对明确保留给Owner的具体事项HOLD。
- G1/G2整体：HOLD，尚不满足组级正式准出条件。
- 第三阶段尚未启动；不自动转入G3，不启动STC-06实际施工或派工。

## 当前断点与解除条件

1. WP-G1-02：Owner决定是否授权 H1_H2_H3_AND_COMPONENTS_CONTRACT.md §2 的D1—D7作为H2七项导演判断规范性定义；否则由Owner另行指定定义或要求修订B3/专业合同。
2. ADM-004：Owner普遍终签假设已纠正；OwnerReleaseConfirmation仅适用于有效政策明确保留给Owner的具体事项。该等事项的场景、触发条件和结果语义仍待Owner决定；HOLD仅阻断对应事项，不阻断获授权管理人员执行普通审核/发布/撤回。
3. WP-G1-08：由STC-03/06在适当授权下取得当前生产Migration Ledger、Studio/Publication Revision、formal_revision_id、SubmissionSnapshot、PublishedPointer及WATCH读取证据；对历史封套只允许基于精确身份映射，无法证明的保持unbound/HOLD，不得弱匹配回填。
4. ADM-008/031及WP-G1-09/10真实生产/E2E验证限制按各专项报告保留。

## 本轮正式成果

- WP-G1-08正文真源/生产历史映射/WATCH读取补充：tasks/results/MAB/MAB_第五步第二阶段WP-G1-08_WorkRevision正文真源生产历史映射与WATCH读取交叉追溯补充报告_20261220_V0.1.md。
- WP-G1-09/10跨包影响与准出：tasks/results/MAB/MAB_第五步第二阶段WP-G1-09_10跨包影响核验与本阶段准出补充报告_20261220_V0.1.md。
- G2八项能力收敛：tasks/results/MAB/MAB_第五步第二阶段WP-G1G2-02_G2八项共享能力逐项收敛与正式准出报告_20261220_V0.1.md。
- 平台Owner/管理角色/内容使用者统一治理：tasks/results/MAB/MAB_第五步第二阶段平台Owner管理角色内容使用者统一治理专项报告_20261220_V1.0.md。
- G1/G2组级准出审查：tasks/results/MAB/MAB_第五步第二阶段G1_G2剩余工作包收敛与组级准出审查报告_20261220_V0.1.md。

## 执行边界

本轮仅读取GitHub main、既有生产只读审计报告和历史Migration/代码证据；未连接/查询当前生产数据库，未修改业务代码、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据、Provider、费用或部署。未启动G3、第三阶段或STC-06施工。

## 角色治理专项最新状态

- Owner是项目归属/最高保留治理身份；可亲自任职管理岗位，也可授权其他管理人员。管理身份不转移项目所有权。
- 管理权限按账户/用户、成员/普通角色、内容审核、正式发布、撤回处置、运营、项目配置治理、审计查询等权限域配置；权限域不等于固定角色数。全局平台管理须单独授权。
- 内容使用者/Creator与管理岗位分离；创作不自动授予管理权，管理人员/Owner仍可按普通内容规则研究、浏览、创作。
- 审核/发布/撤回可分别授权；普通内容允许同一管理人员兼任审核与发布，作者自审、高风险、利益冲突及专业Gate等必要独立控制除外。
- ADM-004普遍Owner终签假设已纠正；仅明确保留给Owner的具体场景继续HOLD。ADM-008/031真实生产验证限制继续保留。
- WP-G1-02、WP-G1-08不受本次治理影响，原HOLD保持；G1/G2工作包数量与闭环状态不变。
- 本专项只修改设计架构、权限合同、B3及G1/G2定点依据；未修改业务代码、Schema/Migration、RLS/GRANT、生产数据或部署。


## 四类身份与审批生命周期专项（2026-12-20）

- 统一合同：SECURITY_ACCESS_CONTRACT §15；MHKA-00 §2.2；MHKA-02 §15.4；B3 §2.6；Admin治理技术规范 §10.1—§10.4。
- ProductLevel为平台级能力上限；等级申请不构成逐级晋升，审批人必须由平台政策指定，不得从项目Owner身份推导。无指定审批人时PENDING_AUTHORITY/HOLD。
- ProjectMembership由项目Owner或明确授权的成员管理者处理；ManagementRole与GovernanceGrant分离；ReviewerCredential与GateCredential分别由专业政策指定主体认定。
- 机器负责规则校验、状态/范围重验、审计与受控执行；Agent负责解释、材料整理、路由和代表真实主体发起；治理决定由对应政策指定的有权人员承担。Agent不因代操作取得用户或管理者权限。
- 本专项未修改应用代码、Schema/Migration、RLS/GRANT、生产数据或部署；生命周期服务和人机职责的工程实现均未验证。
- G1/G2工作包数量、闭环率和HOLD不变；WP-G1-02、WP-G1-08保持HOLD，ADM-004仅具体Owner保留事项保持HOLD；未启动G3或第三阶段。
- 本专项收口报告：`tasks/results/MAB/MAB_平台身份用户等级管理审批与机器Agent职责统一架构合同补充报告_20261220_V1.0.md`。