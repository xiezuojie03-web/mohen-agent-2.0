# MAB第五步第一阶段步骤1.4｜第二百二十八批 XWK-008 WATCH→EXP交接B线定点整改准入核验报告

- 日期：2026-12-19（UTC+8）
- 仓库/分支：xiezuojie03-web/mohen-agent-2.0 / main
- 起始main HEAD：991472cede003e417558da4f41cbabf4f4efd34e
- 唯一施工计划：PLAN V5.99 §4.2第一阶段步骤1.4
- 执行协议：TASK_EXECUTION_PROTOCOL V0.5；AUTHORITY_INDEX §4.4
- 策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，写入前Blob SHA `94553136ff1926267a94b85f03b32df14375d356`
- B3唯一施工图：V1.42，Blob SHA `7a82f6410396a44193484311eafc095c3b4c95ee`

## 1. 本批对象与原始顺序

- 严格承接第二百二十七批XWK-020（策略总表原始行304）。
- 本批唯一对象：XWK-008｜WATCH→EXP（策略总表原始行305）。
- 下一项：XWK-009｜WATCH→Personal Space（策略总表原始行306）；不得按能力ID数字顺序重排。
- 本批仅进行步骤1.4施工准入核验；仅可准入B线定点整改要求，不实施代码、API、Schema、Migration、RLS/GRANT、生产数据、Runtime、Provider、费用或部署变更。

## 2. B3 V1.42与专业体验依据

B3 V1.42 §3.7 C-03、§11.4.10 EXP↔WATCH及§11.9.1—§11.9.2规定：C-03是EXP↔WATCH双向连接，用户必须明确发起；WATCH→EXP须传递精确WorkRevision、chapterRef/播放时码、合法对象/来源TypedRef及WATCH ReturnAnchor，只传可公开/可读引用、不传私有EXP正文；EXP目标端重新核验Focus/Source、来源与证据资格，WATCH端校验当前PublishedPointer、WorkRevision、章节及rights/qualification；双方返回明确接收结果，失败/过期/撤权明确拒绝；取消或失败返回原作品/章节，Checkpoint过期不得恢复旧权限。C-03由STC-05负责WATCH端、STC-02负责EXP端，依赖STC-02 EXP、H-13证据边及W-01。

MOHEN_PRODUCT_EXPERIENCE_CONTRACT §4、§8及跨面交接规则要求用户主动触发、传递最小必要对象/来源引用与返回锚点、目标工作面重新核权；无效锚点或权限失效时给出明确状态和安全退路。URL、TypedRef或ReturnAnchor都不是授权凭证。

## 3. 当前main直接工程证据

本轮复用步骤1.2第十二批XWK-008路径证据，并按当前main回读确认路径与Blob SHA未变化：

| 层/文件 | 当前Blob SHA | 本轮核验事实 |
|---|---|---|
| FE｜`apps/web/app/watch/WatchGallery.tsx` | `51ba93eb8ba40059a040885e0b1949223c2c60a9` | Live WATCH“相关探索”Tab仍disabled；明确提示C-03双向连接尚未接入。 |
| FE｜`apps/web/app/watch/WatchDemoGallery.tsx` | `ff04b1f8dffb4850b6f1b78b64ac77de678a5f27` | Demo可构造`from=watch`的EXP链接及返回WATCH作品/Revision/章节位置；这是DemoSession，不是Live交接。 |
| BE｜`apps/web/app/explore/page.tsx` | `72d3d87e035b855e830bf8d76d62bc1eb4611af4` | 能解析`from=watch`、object、revision、chapter和站内return；但WATCH来源objectRef固定为`dataMode: "DEMO"`，没有Live对象映射/权限重验闭环。 |
| BE｜`apps/web/lib/watch-entry.ts` | `25053cf98c53058c846d857c291f152d3f13c5a7` | 提供WATCH入口TypedRef解析及安全ReturnAnchor校验；URL引用不构成EXP交接Receipt或目标端授权。 |
| DATA/交接 | 继承步骤1.2第十二批路径报告；本轮未执行数据库查询 | WATCH与EXP Session分别保存各自状态；未证实Live精确Revision/章节/焦点交接快照及接收Receipt已形成。 |

共享来源：`tasks/results/MAB/MAB_第五步第一阶段步骤1.2_第十二批10项代码路径定位报告_20261217_V0.1.md`，Blob SHA `5ba578dae3ec5eb1fdf82d71329084343f8304ca`，XWK-008专属路径记录；复用条件（路径、Blob SHA、适用条款和能力边界）均已核对。

## 4. 工程差异与依赖

- FE：Demo具备继续探索入口；Live WATCH入口明确禁用，未实现用户主动触发的Live交接。
- BE：EXP可解析交接参数，但目标对象被固定为DEMO；未形成Live PublishedWorkRevision→EXP Focus/Source映射与目标端核验闭环。
- DATA：WATCH与EXP各自状态真源存在；未证实Live交接快照/事件/Receipt和可恢复的双向锚点。
- E2E：无法验证；未取得Live WATCH→EXP正向、拒绝、撤权、Revision失效、Checkpoint过期及返回恢复的真实E2E回执。
- 直接依赖：STC-02 EXP目标端能力、H-13 EXP证据边、W-01当前合法发布作品/精确Revision/G5/rights。C-03属于STC-05与STC-02共同边界；本项只覆盖XWK-008所指WATCH→EXP方向，不替代EXP→WATCH方向或C-03整体验收。

## 5. B线定点整改要求（仅要求准入）

1. Live WATCH仅在用户明确点击“继续探索”后发起；不得以自动推荐、停留或滚动触发。
2. 从当前合法PublishedPointer读取精确WorkRevision，并绑定chapterRef/播放时码、当前作品对象/可公开来源引用及安全WATCH ReturnAnchor；不接受DemoRef冒充Live对象。
3. 复用G-05既有ContextEnvelope/Receipt及WATCH、EXP各自业务真源；EXP目标端重新核验Focus/Source、证据、权利与资格，并返回明确接收/拒绝/过期结果。
4. 持久化/恢复复用既有WATCH/EXP Session及其事件/Checkpoint职责；不得新建第二作品、第二观看进度、第二EXP路径/证据图或平行跨面事件账本。
5. 取消、失败、撤权、Revision变化、Checkpoint过期及未知提交结果均须安全失败；返回原作品/章节或明确不可恢复状态，不得复用过期权限。
6. STC-05负责WATCH端入口/适配；STC-02负责EXP目标端Live对象与Focus/Source核验。两端分别完成后，方可开展C-03端到端验证。
7. 仅在获授权隔离环境中完成正反测试、幂等/重复请求、失效/撤权、跨Owner拒绝、精确Revision和ReturnAnchor恢复验证；生产迁移、权限、Runtime及部署另需专项授权。

## 6. 准入结论与限制

- 分类保持第5类｜工程实现缺陷，但设计依据完整。
- 准入状态：`BLINE_ADMIT_WATCH_TO_EXP_HANDOFF_REQUIREMENTS_ONLY`。
- 仅准入XWK-008所指WATCH→EXP方向B线定点整改要求；不准入代码/API/Schema/Migration/RLS/GRANT/生产数据/Runtime/Provider/费用/部署实施。
- STC-05与STC-02责任边界、H-13、W-01依赖必须保持；EXP目标端仍固定DEMO时不得单侧启用Live入口。
- 85项历史触发继续NOT_VERIFIED；79项关系继续SCOPE_ONLY_RELATION_UNRESOLVED_HOLD；G229 G_HOLD、A_G待核实及E2E NOT_VERIFIED保持。未找到证据不等于未发生，不制造生产行为/事件/数据。
- 本批未执行测试、CI、构建、部署、生产查询、数据库、Migration、回填、权限或Runtime操作。

## 7. 本批结果

- 步骤1.4正式累计：304/308（含准入HOLD/部分准入结果）。
- 策略总表四字段全空：3项；部分写入：0。
- 当前下一项：XWK-009（策略总表原始行306）。
- 本批准入不代表WATCH→EXP已实现、C-03整体通过或生产验收通过；不解除任何HOLD/DEFER/NOT_VERIFIED。
