# CURRENT｜墨痕 2.0 当前工程状态

更新时间：2026-12-20（UTC+8；MAB第五步第二阶段WP-G1-02/ADM-004专业判断纠偏）
本轮输入同步起始main HEAD：a21216ba18cccd7ab2ad4fa21f66af0fcef7a1ed；后续同步提交及最终状态以当前main HEAD为准。
本文件只镜像当前状态，不定义工作范围、阶段顺序、准入规则或授权；唯一执行依据为 tasks/implementation/MAB/PLAN.md。

## 当前权威文件

- 唯一施工计划：tasks/implementation/MAB/PLAN.md V6.20。
- MAB第五步分类与成果标准：tasks/implementation/MAB/MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD.md V1.2。
- 执行协议：tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md V0.7。
- 唯一308项策略表：tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv。
- B3唯一工程设计依据：tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md，当前正文V1.46。
- G1/G2准出矩阵：tasks/results/MAB/MAB_第五步第二阶段G1_G2工作包准出核验矩阵与共享对象登记_20261220_V1.0.md，当前正文V2.0。

## MAB第五步当前状态

- 第一阶段：308/308逐项记录完成；技术验收PASS_WITH_LIMITATIONS；Owner已接受遗留限制并正式收口。
- 第二阶段：STARTED；当前G1/G2范围共40项能力、11个工作包（G1 32项/10包；G2 8项/1个共享包）。
- 正式闭环：10/11工作包。已闭环：WP-G1-01、02、03、04、05、06、07、09、10及WP-G1G2-02，状态均为READY_WITH_LIMITATIONS。
- 未闭环：WP-G1-08，保持HOLD。
- WP-G1-02：H2七项导演判断D1—D7已由MHKA-02/04及H1/H2/H3专业合同确立；H1 limitations传递、A/B比较、H2→H3、U2选择回执等工程整改依据已形成，后续由STC-03在STC-06既有体系中实施/验证。
- WP-G1-08：B3 V1.46明确Publication正文真源、Studio封套职责；当前WATCH/Admin读取路径仍消费封套正文快照；2026-12-19生产快照显示5条Studio封套与26条Publication正文无revision_id/work_id交集、formal_revision_id非空0。当前生产数据未实时复核，HOLD保留。
- WP-G1-09/10：已完成Claim/Evidence→WorkRevision精确引用、MediaSelection→AssetRevision/rights/WorkRevision交叉依赖核验，正式READY_WITH_LIMITATIONS。
- WP-G1G2-02：STD-D07、ADM-004/005/006/007/008/031、DLG-009八项能力均已收敛；ADM-004为条件性Owner保留机制，当前无有效政策触发场景，不设置默认终签门禁且无Owner待决HOLD；ADM-006 CHANGES_REQUESTED的UI/API动作缺口已定位；ADM-007依赖WP-G1-08。
- G1组级：HOLD（9/10工作包闭环，WP-G1-08未闭环；STD-B02/STD-005范围级HOLD保留）。
- G2共享工作包：READY_WITH_LIMITATIONS；ADM-004当前无Owner待决HOLD，条件性机制仅在未来政策明确触发时启用。
- G1/G2整体：HOLD，尚不满足组级正式准出条件。
- 第三阶段尚未启动；不自动转入G3，不启动STC-06实际施工或派工。

## 当前断点与解除条件

1. WP-G1-08：由STC-03/06在适当授权下取得当前生产Migration Ledger、Studio/Publication Revision、formal_revision_id、SubmissionSnapshot、PublishedPointer及WATCH读取证据；对历史封套只允许基于精确身份映射，无法证明的保持unbound/HOLD，不得弱匹配回填。
4. ADM-008/031及WP-G1-09/10真实生产/E2E验证限制按各专项报告保留。

## 本轮正式成果

- WP-G1-08正文真源/生产历史映射/WATCH读取补充：tasks/results/MAB/MAB_第五步第二阶段WP-G1-08_WorkRevision正文真源生产历史映射与WATCH读取交叉追溯补充报告_20261220_V0.1.md。
- WP-G1-09/10跨包影响与准出：tasks/results/MAB/MAB_第五步第二阶段WP-G1-09_10跨包影响核验与本阶段准出补充报告_20261220_V0.1.md。
- G2八项能力收敛：tasks/results/MAB/MAB_第五步第二阶段WP-G1G2-02_G2八项共享能力逐项收敛与正式准出报告_20261220_V0.1.md。
- 平台Owner/管理角色/内容使用者统一治理：tasks/results/MAB/MAB_第五步第二阶段平台Owner管理角色内容使用者统一治理专项报告_20261220_V1.0.md。
- G1/G2组级准出审查：tasks/results/MAB/MAB_第五步第二阶段G1_G2剩余工作包收敛与组级准出审查报告_20261220_V0.1.md。

## 本轮新增正式成果

- WP-G1-02专业定义权威性纠偏：D1—D7作为现行专业方法合同，不再提交Owner决定；WP-G1-02调整为READY_WITH_LIMITATIONS。
- ADM-004专业治理判断：当前没有有效政策触发OwnerReleaseConfirmation，不设置普通发布默认Owner终签；原O-02至O-05 OWNER_DECISION_HOLD解除，ADM-004为READY_WITH_LIMITATIONS（条件性机制）。
- G1/G2准出矩阵已更新至V2.1；权威索引已同步。当前唯一工作包级HOLD为WP-G1-08。

## 执行边界

本轮仅读取GitHub main、既有生产只读审计报告和历史Migration/代码证据；未连接/查询当前生产数据库，未修改业务代码、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据、Provider、费用或部署。未启动G3、第三阶段或STC-06施工。

## 角色治理专项最新状态

- Owner是项目归属/最高保留治理身份；可亲自任职管理岗位，也可授权其他管理人员。管理身份不转移项目所有权。
- 管理权限按账户/用户、成员/普通角色、内容审核、正式发布、撤回处置、运营、项目配置治理、审计查询等权限域配置；权限域不等于固定角色数。全局平台管理须单独授权。
- 内容使用者/Creator与管理岗位分离；创作不自动授予管理权，管理人员/Owner仍可按普通内容规则研究、浏览、创作。
- 审核/发布/撤回可分别授权；普通内容允许同一管理人员兼任审核与发布，作者自审、高风险、利益冲突及专业Gate等必要独立控制除外。
- ADM-004普遍Owner终签假设已纠正；当前未识别有效政策触发场景，不保留Owner待决HOLD，也不建立默认终签门禁；未来若政策明确保留具体事项，再定点启用条件性机制。ADM-008/031真实生产验证限制继续保留。
- WP-G1-02专业定义HOLD已解除，当前READY_WITH_LIMITATIONS；WP-G1-08仍HOLD。G1/G2当前10/11工作包闭环。
- 本专项只修改设计架构、权限合同、B3及G1/G2定点依据；未修改业务代码、Schema/Migration、RLS/GRANT、生产数据或部署。
## 身份与审批关系架构定点整合（2026-12-20）

- 唯一身份/权限/授权/资格合同：`specs/SECURITY_ACCESS_CONTRACT.md` §12、§14。
- 治理权归属、Owner保留权及人类/Agent/机器责任原则：`governance/mhka/MHKA-00_Governance_Charter.md` §2.1。
- 产品体验呈现：`governance/mhka/MHKA-02_Humanistic_Product_and_Experience.md` §15.4。
- 工程派生映射：B3 §1.2、§2.3、§5.2、§11.6.4—§11.6.5；Admin技术规范§3—§6、§9.2—§9.4。
- 身份、等级、成员关系、管理授权、审核资格及审批生命周期统一以SECURITY_ACCESS_CONTRACT §12、§14为准；连续普通审批节点去重规则现由§14.3.1明确；API §10.5.1、B3及Admin技术规范只承担接口/工程/界面派生表达。
- 本次定点核查已补齐AccountRef识别、连续可合并节点边界、最高适用节点Grant重验、不可合并责任、跳过审计和Admin/API呈现要求；未修改代码、Schema/Migration、RLS/GRANT、生产数据、Runtime或部署。工程实现及生产运行验证仍NOT_VERIFIED。报告：tasks/results/MAB/MAB_Owner审批链去重规则定点核查与工程表达差异审查报告_20261220_V1.0.md。
- 本轮第二阶段输入同步与工作包影响核查：`tasks/results/MAB/MAB_第五步第二阶段Owner审批链去重规则输入同步与G1G2工作包影响核查报告_20261220_V1.0.md`。仅WP-G1G2-02需要定点同步；其余G1/G2包无实质影响，既有准出状态维持。
- MAB第五步第二阶段已按PLAN V6.20动态继承最新有效设计/权限/API/专业合同及B3；本轮影响核查仅要求WP-G1G2-02定点同步审批链输入与验收约束，其余G1/G2工作包无实质影响。G1/G2既有包状态、组级HOLD及ADM-004 O-02至O-05待决范围不变；G3—G7后续包按届时最新权威输入按需核查，不提前重构或暂停。当前输入：SECURITY §14.3.1、API §10.5.1、B3 V1.46、Admin规范V1.5。
- ProductLevel Approver及专业Credential Issuer仍须由对应政策正式指定；未指定时相关人工申请/资格认定保持PENDING_AUTHORITY/HOLD。相关Schema/API/RLS/GRANT/真实UI与E2E实现未因本次文档整合而视为完成。
- G1/G2当前工作包数量不变，10/11闭环；仅WP-G1-08工作包级HOLD仍在。未启动G3、第三阶段或STC-06施工。
