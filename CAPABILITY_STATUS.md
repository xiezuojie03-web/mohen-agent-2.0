# 墨痕 MoHen｜能力状态权威基线

> 本文件是“墨痕开发到现在具备哪些能力、哪些条件已经解决”的唯一权威快照。
> **设立目的**：防止执行方把已经解决、已经验证、已经决策的事项当成缺口，反复提交 Owner 或反复询问。
> **性质**：状态快照，不是施工计划、不是进度日志、不是新决策。事实来源见各条“依据”。与 PLAN/MHKA 的“应该是什么”不同，这里只记“现在已经是什么”。
> **强制读取**：AGENTS §1 将其列为必读。任何执行窗口在判断“某能力是否已解决/是否具备/是否需要提交 Owner”之前，必须先读本文件。这是判断“是否还缺什么”的第一入口，先于 progress 和历史 HOLD 清单。
> **维护责任**：能力状态发生实质变化时才更新（原地替换，不追加历史）；历史过程仍进 progress。

---

## 1. 已具备且已验证的能力（不要再当缺口提出）

### 1.1 底座、身份与授权边界
- 账号体系、注册/登录/会话/登出、邀请码、账户状态投影均已实现；登出服务端撤销按既有开关与迁移如实表达。（依据：progress STC-06 Batch-04）
- 五条跨 Owner 入口已收紧为 Owner-only，旧 `roles[]` 的 Operator 跨 Owner 旁路已阻断。（依据：STC-06 Batch-01）
- 岗位/权责/账户三层模型：同一自然人可兼任多岗位，岗位与 Grant 分别定义、授权、审计、撤回。（依据：MHKA-00 §1.1、§2；MAB-OWNER-GOV-20261221-01）

### 1.2 真实数据生产链（M3 D链）
- D00—D05 经 `run.mjs` 真实端到端落库，候选一律 UNASSESSED 待门签；6 个 M5 方法唯一绑定，其余 57 个显式 HOLD（无 `TO_VERIFY_IN_M0` 残留）；适配器指向真实私有证据适配器。（依据：progress M3 D链批次回执）
- D01 消费前必须取得 G0 批准的 method_plan 并逐条自洽校验，缺批准即失败关闭。（依据：progress `D01_METHOD_PLAN_CONSUMPTION_PROVEN` 回执）

### 1.3 独立 Gate 与资格链（已解决，反复提出是错误的）
- **独立 Reviewer 身份已配置**：Owner 登记为唯一 Reviewer，G0—G5 绑定 + 专用 signer 登录 `mohen_gate_signer_m5_owner`；`VERIFY_3_ROLE_OWNER_SIGNER PASS`。（依据：progress“核查更正：独立Reviewer与专业Gate早已解决”回执）
- **G0—G5 独立签发已跑通**：规则评审器逐阶段签发，G0/G5正式回执存在；非 Producer/Operator 自签。（依据：progress 同上回执）
- **当前资格消费已验证**：`qualification_allows` 逐请求 true；`current_qualification_is_valid` / `read_gate_stage_qualification` / `revoke_gate_qualification` 函数齐全。（依据：progress 同上回执；2026-12-21生产库只读实测）
- **撤权与精准失效已验证**：`revoke_gate_qualification` 生效；重签后作品出现、撤权后立即消失、再签立即恢复。（依据：progress 同上回执）
- **负例已验证**：Producer/Operator代签被拒，旧PASS/错consumer不复活。（依据：progress 同上回执）
- 结论：**“需要独立Reviewer / 专业Gate才具备签发能力”不是当前建设缺口。** 不得要求虚构第二自然人或第二账户。具体作品/修订/消费者当前是否持有有效资格，仍须逐对象实时核验。

### 1.4 受控 Provider（M4）
- 正道解阻断、真实派发/费用/Receipt闭环，句柄与Studio grant双通道；无句柄/无grant恒阻断。（依据：progress M4批次回执，`VERIFY_4_ALL_PASS`）

### 1.5 资产、权利、作品与工作面
- 13类Asset真源、Revision/CAS/UseEvent、`origin_task_id` 快照透传、九动作权利词典（缺失一律unknown）已接线。（依据：STC-06 Batch-06）
- 投稿资格SQL语法已修，正式链部分函数已改用内容绑定判定。应用CURRENT_AUDIT_DEP_SQL仍按日历过滤，见§3。EXP可信上下文注入、裸字符串关系边降格为UNVERIFIED_STRING_EDGE/UNKNOWN的证据保留。
- 独立审计四处代码缺陷（Batch-09投稿资格SQL注释、Batch-13 HOME混合专题聚合、Batch-07导演方案读回一致性、Batch-04通知分页重试）已在源码层修复并有"原缺陷可复现、修复后通过"的隔离行为测试；正式发布链另修复四个业务函数残留的日历过期判断，改为委托权威 `current_qualification_is_valid`（内容绑定、不按日历过期）。证据：STC-06 Wave-1 progress 回执、`tests/unit/stc06-w1-*`、full-suite 1243 tests PASS、`pnpm -r typecheck` PASS。（依据：progress STC-06 Wave-1）
- 隔离HTTP + Chromium在run #225及后续#230通过，见§3。隔离测试不作线上签收依据。
- **Studio 真实生产到投稿快照主链已在生产验证**：测试项目 `b62fa88e-50ba-4fb2-adb0-e72ef6173fe4` 经真实 HTTP 完成显式外发委托→研究读取→导演方案/选案→作品与 Revision 2（CAS 冲突 409、正确提交 200）→plan G5（`d93d353e-7142-4706-bb50-a1e951cbed0d`）/work_revision G5（`0ed57264-b81d-4a30-8fb5-910491f8122c`，机器签发独立登录 `mohen_gate_signer_m5_machine`）→ST-08 提交快照（`f3eb5939-4bf0-3b85-90fb-20cd05b26488`，`formal:true`）。快照 `publication_eligible=false`、gaps 5 条（媒体 display/download/adapt/redistribute 权利 unknown；知识用途为 production 非 publication），只证明「Studio 生产→投稿快照」主链接通，不等于审核/发布/WATCH 消费或可发布。证据：progress STC-06 Wave-3；生产迁移账新增 `20261221193500`。（依据：progress STC-06 Wave-3）
- **HOME/EXP Live 边界与降级已在生产验证，真实公开知识发现未接通**：Live 单舞台只读调用、匿名 401、异主探索会话全端点 403（行未变）、`entities/events/relations` 423 `qualified_projection_required`、公开检索失败关闭 `degraded:true`、伪造 query 范围参数不提权、空间证据 200 无主张不绘制（诚实列出 4 条缺口）、无 Demo 注入、from=watch 返回锚点精确保留均经生产真实 HTTP/Chromium 证实；本轮修复 Live 空间读取未传入口 topicKey 的主题隔离缺口（`a0b30c27`，`topicRef`→`origin.topicKey`→`spatialEvidenceUrl`，面板标注主题/未指定主题，单测 10 文件 78 tests PASS、typecheck/build PASS、已部署）。**正向展示存在实现与数据两类缺口**：HOME计数恒零且界面固定清空列表，须接通逐卡来源和呈现。生产 `control.qualification_current` 无 consumer=`agent`/`visual_stage` 当前 G5 资格，公开检索环境上下文未配置（实测 degraded），HOME 卡片/EXP 命中/时间/比较/关系详情无可信合格数据可呈现；HOM-005—008 多视图/层级/推荐/附近、C-01/C-02 Live 源端、C-07（GL-013）、C-08、探索会话持久化（H-10/H-12）、H-18 真实空间数据、EXP-031 生产真实失效降级（动作级未触发）均如实登记；Demo 不计 Live。证据：progress「波次5」。（依据：progress STC-06 波次5）
- **Studio 自然语言入口→创作→投稿→审核→发布→WATCH 连续链已在生产验证**：对同一测试项目 `b62fa88e…`，经与 Studio 页面同路径的自然语言请求（`POST /api/studio/research-tasks`，task `6dcc223c-88a9-4d8d-9ebd-48bd6b91217f`，verdict `cannot_answer`、`knowledgeRoute=QUALIFICATION_REQUIRED`）→ research-read → dispatch-authorizations（`f92ad21a…`）→ director-plans（`2d93916e…`，facts 2）→ select（A，4 beats）→ `/panels` → works（`b7334ac0-aa67-46f3-ad09-763bfc17ed66`）/ revision 2（`98030499-0a89-4176-b0a2-091b815543a8`，contentHash `de330275…`）→ submit `formal:true` → plan G5 `1b3d3789…` / work_revision G5 `e4dc50c0…`（current_valid，机器签发）→ peer 批准（`38176060…`）→ 发布（`424c6727…`，指针 `published_at 2026-12-21T14:15:03Z`）→ WATCH 目录/detail/eligibility 均可见（4 beats、media 0、gaps 3：download/adapt/redistribute unknown）。期间修复两处真实生产缺陷：H3 溯源标识按「出处部分/正文片段精确唯一」归一化（`3f601672`，不再误拒合法章节）；四面板 LLM JSON 值内未转义英文双引号保守修复与提示词约束、路由失败原因区分（`d8d7f033`，单测 3 文件 51 tests PASS、typecheck/build PASS，部署后 `/panels` 200 复验完整）。该作品现为生产 WATCH 唯一可消费作品；原 `931d4ae0…` 保持撤回态。证据：progress「波次3·动作级补证」。（依据：progress STC-06 波次3动作级补证）
- **Studio 页面自然语言路径观察到的限制**：新建委托时 `ask()` 取得 `decision` 后可正常「接受证据边界→外发同意→生成方案」；重新打开已保存任务时 `reopenProject` 以 `checkpoint.materialRead.state==="HOLD"` 或 decision 置空恢复为 `materialsPending:true` 并禁用生成方案；当原研究 decision 的 materials 为空（`MATERIAL_BASIS_REQUIRED`）时状态接口按守卫生效保持 HOLD，页面可在同一项目输入框重新提问（`ask()` 复用当前 `projectId`）取得新任务后继续。属既有「checkpoint 不是当前材料读取资格」守卫，未在本批改动。（依据：progress STC-06 波次3动作级补证）
- **旧项目单一修订的分项链已在生产验证（审核→发布→WATCH消费→撤回拒绝）**：对作品 `931d4ae0-ce89-4509-8cb8-d2d484cba730` / 修订 `0a5702a8-8f52-4e50-b6dd-4069f8270996`，独立 operator/reviewer `stc06.peer@mohen.test`（≠ creator）真实 HTTP 审核：匿名 401、creator 自审 400 `operator_conflict_self_review`、未裁决发布 `decision_required`、display unknown 时发布 `publish_eligibility_hold`、重复批准幂等；Owner 2026-11-24「批准公开」上海地名志·金泽 display 授权按原样落库到来源 `ecb7b3a3…`（仅 `display=allowed`，其余三动作仍 unknown 并进入 gaps）后，批准 200 → 发布 200 → WATCH 目录/detail/program/eligibility 均可见（4 beats、media 0、该次回执未见私有字段、`source_schema:"studio"`）→ 撤回 200 → 目录 0、detail/program 404、eligibility `not_published_or_unqualified` → 撤回后重发 200（新 publication）→ 目录恢复 → 最终撤回 200 → 重复撤回幂等；库内 `editorial_decisions` 1 条（APPROVED）、`publication_snapshots` 2 条（gaps 3：download/adapt/redistribute unknown）、`withdrawals` 2 条、studio 指针终态 0；同修订重复投稿幂等（快照 1→1），回滚事务诊断证实退回 `CHANGES_REQUESTED` 后 `publishable=false`、发布被拒 `PUBLISH_DECISION_REQUIRED`、同修订重提只返回原快照。发布侧 4 项与 WATCH 判据 4 场景负向经回滚事务诊断符合预期。期间对齐生产：迁移 `20261221170000`（内容绑定正式链，迁移账 52 条）、`published_pointers` ST09 §5 约束/触发器、ST08/ST09 四表 RLS 与函数/表 ACL（收回 PUBLIC EXECUTE）。证据：progress STC-06 Wave-4；`tasks/results/STC06_PROD_*_ALIGN_20261221.sql`、`STC06_QA_JINZE_DISPLAY_DECISION_20261221.sql`。（依据：progress STC-06 Wave-4）
- **WATCH 观看进度/会话（Batch-17）与私有媒资真实字节（WAT-020）未接通**：`/api/watch/sessions` 前端未接线，WatchGallery 明示进度未接入；生产与本地 `public.watch_sessions` 仍为旧 3 列、KAD1 隔离迁移未应用且不在生产迁移账（H-04）、生产表 RLS 无策略；按 WAT-010 禁止真实写读，WAT-010/WAT-017/WAT-019/XWK-015 与 Personal 继续体验（PER-008—011/XWK-010/PER-025）仍待施工和复验，隔离达标前禁止真实读写；当时测试作品 media 为空，WAT-020 真实字节/错误哈希/越权场景为动作级未触发（不伪造）。证据：progress STC-06 Wave-4。（依据：progress STC-06 Wave-4）

- **Personal Live 授权摘要/札记正文与编辑已接通**：`/api/personal/*` 六读接口 Live 均 200（QA 登录）、匿名全 401；LiveGrant 摘要新增投影 `dataScope`/`consentBasis` 并在控制区展示，Approve 仍 503 `GRANT_ACTIVATION_HOLD`，默认 DENY（未签认用途 422 `PURPOSE_NOT_ALLOWED`）、带 `principal_id`/`owner_user_id` 403 `PRINCIPAL_MISMATCH`；札记 `note_body` 已投影 `noteBody`，Live 新建/编辑（CAS `expected_version`）/单条软删除（幂等键重放同 id，跨用户 PATCH/DELETE 404 不借用不改库）生产真实 HTTP 证实；Personal 页 6 接口 200、新建/编辑表单与 12 条札记项渲染、控制区诚实 HOLD 文案、console 错误 0。唯一全局 Host 在 HOME/EXPLORE/WATCH/STUDIO/ADMIN 跨面恒 1 实例；匿名 `/personal` 重定向 `/login`。Host Live 接线见下条；账号级偏好（MOH-005/PD-03）已于2026-12-22持久化并在生产验证（见下条）；仍缺兴趣/Journey/个人恢复、导出/删除；后两类产品决定已接受，按§2实施。WATCH个人入口未联通。证据见progress波次6。
- **账号级偏好（MOH-005/PD-03）已持久化并在生产验证**：迁移 `20261222110000_stc06_personal_account_preferences` 建 `personal.account_preferences`（每个 Principal 至多 1 行：audio_muted、proactive_hints_enabled、prompt_types、row_version）与追加式 `personal.preference_change_events`（scope=ACCOUNT，来源 USER_EXPLICIT/USER_RESTORE）；两表 RLS 启用以 `principal_id = identity.current_app_principal_id()` 本人策略；Runtime 仅 S/I/U（不授予 DELETE），事件仅 S/I（仅追加），anon/authenticated/service_role 零权限；**生产已应用**（迁移账 54 条），写前备份演练 `PRE_PREF` PASS（dump SHA256 `b372d7ee…`）。API `GET/PUT /api/personal/preferences`、`POST /api/personal/preferences/restore`（Owner 只来自可信 Session；`principal_id`/`owner_user_id` 403 `PRINCIPAL_MISMATCH`；`expected_version` CAS，缺失/过期 409 `VERSION_CONFLICT`；首次落库 expected_version=0；无变化返回 changed=false 且不递增版本；删除/关闭必须送达提示类型 422 `PREFERENCE_NOT_ALLOWED`；`PREFERENCE_NOT_ALLOWED:422` 已入错误映射；幂等键同摘要回放不重复、不同摘要 409；恢复生成新版本并记 USER_RESTORE，不删历史）。生产真实 HTTP（QA/PEER 测试账户、真实 `mohen_app_runtime`）：匿名 401；QA 初始 persisted=false 默认值（audio false / 主动提示 true，来源既有产品默认配置，非 Owner 指定固定布尔）；保存→版本 1；同键重放 replayed=true 版本不变；异体复用 409；陈旧版本 409；无变化 200 changed=false 不递增；独立改主动提示→v2、研究建议→v3；恢复 v1→v4/USER_RESTORE/restoredFrom=1；恢复同状态 changed=false 不递增；恢复不存在版本 404；陈旧恢复 409；PEER 独立真源版本 0/事件 0，PEER 保存/重置不影响 QA；最终 QA v9 默认值、9 条事件。浏览器（Playwright/Chromium，桌面 1360×900，生产）：Personal 控制区「偏好设置（账号级）」渲染持久化版本与值、保存后原地更新版本与提示（不整页重读）、重载核值（v7 audio=false/hints=true；恢复 v2→v8 audio=true/hints=false）、恢复按钮与变更记录、必须送达说明；Host 面板静音/自动提示仅当前工作面会话临时覆盖（标题明示不改账号偏好、视觉提示不受影响；`computeMohenVisibleState` 的 HINT 只由 autoHint 控制，静音不隐藏视觉提示；切面重置覆盖；账号偏好读取失败显示 DEFAULT_ONLY 不冒充已保存；Personal 保存后经事件重读唯一真源）。全量 STC-06/STC-04/host 单测 38 文件 263 项含新增 20 项 PASS 与 web typecheck PASS。证据：`tasks/results/MAB/STC06_PERSONAL_PREFERENCES_HTTP_VERIFY_20261222.json`、`STC06_PERSONAL_PREFERENCES_UI_VERIFY_20261222.json`、`STC06_PERSONAL_PREFERENCES_UI_RELOAD_VERIFY_20261222.json`、progress 2026-12-22 MOH-005 回执。**未覆盖**：未做跨设备并发冲突实测（仅陈旧版本/版本冲突 409）、未做音频输出实际发声（无音频实现，静音只存偏好语义）、兴趣/Journey/导出/删除仍缺。
- **全局墨痕 Live 真实研究任务已接线（本地工程实施+隔离单测通过，生产 NOT_RUN）**：唯一 Host Live 模式经「preview→用户明确确认」后调用既有 `POST /api/studio/research-tasks`（复用现有 M5 研究任务、项目与幂等键），再读 `GET .../status|events` 投影 TaskReceipt 与消息；status 路由 Owner-only、`private, no-store` 并返回 `receipts` 与 `next_allowed_actions`；events/resume 同步 `private, no-store`。研究任务当前无 `studio.execution_receipts`，`executionReceiptRefs=[]`；done 且材料 CURRENT、有 decision 且存在已结算 checkpoint 回执才 COMPLETED，否则 PARTIAL/WAITING_INPUT/BLOCKED，不伪造完成。网络失败/超时按「结果未知」保留 pending 与同一幂等键再确认对账；4xx 已知拒绝清 pending 报错；401/403/404 清私有投影；`online`/`visibilitychange` 触发刷新；终态停轮询。六面适配器 `subscribeTaskState` 统一接同一个 store，切面清理旧订阅；Studio 适配器输出 LIVE `taskRef`；仅 Studio 可在确认后新建本人项目，HOME/EXP/Admin/WATCH/Personal 当前适配器无 projectRef，提交按规则拒绝并说明，不猜项目、不借权限。R4 单测恒真断言已修为逐表遍历并加「移除末表包裹必须失败」反例。证据：progress 2026-12-22 本轮回执；`tests/unit/stc06-live-host-integration.test.ts`（18 项）、`tests/unit/stc06-research-task-view-route.test.ts`（3 项）、全量 177 文件 1290 项通过、web typecheck/build 通过。真实生产 HTTP/浏览器、部署与各面真实协作正反例未运行，不据此宣称 G-04/G-05/C-06 生产通过。

### 1.6 交付与工程状态
- MAB第五步完整依据已一次性交付STC-06；Batch-00—20均有执行回执；远程main已接收后续治理更新。
- 波次1—7有分项回执。波次7的40项Mapping按主要结论归为15项限制性通过、7项部分通过、18项挂起或未核验；含目标端通过而源端未接的连接归挂起。它们与MAB的40个工作包是不同对象。R4 已由2026-12-22生产真实浏览器实测补充：桌面/平板/手机布局无横向溢出、单一导航/单一Host、键盘14个可见焦点、减少动态停止漫游、触屏目标≥44px、Admin全部表格（含子组件16张修复）包裹与无溢出；真实读屏软件 NOT_VERIFIED、真机与200%缩放 NOT_RUN，R4 不标整体 PASS（依据：progress 2026-12-22 R4 回执）。当前不具备最终签收条件。

---

## 2. 已决策、不再提交 Owner 的事项
- 单人运作最高原则；Owner单一账户；Owner可兼任多岗位；不虚构第二自然人/第二账户。（MAB-OWNER-GOV-20261221-01）
- 项目内部复核采用AI辅助独立技术复核 + Owner最终验收，不要求第二自然人。（SECURITY §14.3.2）
- 专业Gate（G0—G5）的独立签发与作品作者自审限制继续有效，且签发能力已按真实合格主体配置完成，见§1.3。
- 唯一体验目标=线上生产可访问的真实闭环；本地/Demo/静态只是验证手段。
- 真实环境只读核验、测试账户与测试项目、备份/还原/哈希、必要迁移、RLS/GRANT策略配置、Provider真实调用及费用、部署到线上：Owner已给出持续专项授权。
- **STC06-HOST-20261222**：P1-02/E-04 所涉唯一Host复用M5任务、事件、回执、检查点和六面接入所需受控施工、部署与验证已获专项授权，Owner另行启动本地后生效。范围以工作协议§6为准。本地已完成 Live 接线工程实施与隔离单测（见§1.5），生产真实验证与部署未运行。
- 已正式接受的PD-02、PD-03、PD-08按B3 §11.7.12—§11.7.13及SECURITY/API/PERSISTENCE对应合同的现行正文继承；不得因Batch旧状态、技术未实现或新窗口重新提交同一决策。
- 上述事项按 `OWNER_WORKING_AGREEMENT.md` §6 与AGENTS §6执行。执行方禁止将本节事项再次提交Owner决策或询问。

## 3. 当前真实缺口（技术/数据状态，执行方按专业链处理，不提交 Owner）
> 2026-12-22 对照 main（起点 eb0a1fdb，9bfb87bd 授权补明，含本地 STC-06 工程提交与回执，详见 progress）的独立检验。分项结果按其对象、提交及时点继承。

- 四处代码缺陷：已在源码层修复并有隔离行为证据；其中投稿资格链的机器签发与 RLS 读取缺陷已在真实生产 HTTP 投稿路径修复并走通到 ST-08 提交快照（见§1.5）。自然语言入口→审核/发布/WATCH 连续链已在测试作品 `b7334ac0…` 走通（见§1.5），仍不等于线上真人验收。
- **测试**：独立认证HTTP原7项失败已在隔离环境闭合，#230（a3b1a294）28/28；#5573（eb0a1fdb）单测1251通过、17跳过。隔离PG #150对应028cf3ab。未执行的数据库用例按提交补证，不用常规CI推断。
- **Host与集成**：本地已完成 Live 接线（preview→确认→M5 研究任务→status/events 投影→TaskReceipt/检查点/幂等/重连/无权清理；六面订阅同一 store），隔离单测 179 文件 1303 项（含隔离库真实 SQL 执行）与 typecheck/build 通过；生产 HTTP/浏览器与部署 **NOT_RUN**，G-04/G-05/C-06 尚无生产通过证据。HOME/EXP/Admin/WATCH/Personal 适配器当前无本人项目绑定 `projectRef`，Live 委托按规则拒绝；各面最小合法情境与协作正反例待接。Studio 独立入口可真实建任务。C-01/02缺真实首页源端，C-03双向、C-05个人行为、C-07/08进入Studio未贯通。HOME当前合格卡计数固定0且Live列表固定清空，须同时补读取、投影及渲染，不能只补数据。
- **定点缺陷**：**匿名WATCH出处泄露已在生产修复并复验（提交 `90f01ea8`，部署 `mohen-agent-2-0-g85padicz-napoles1`）**：`watch-public-projection.ts` 服务端白名单投影应用于 `listPublished`（目录/详情/节目单/分享/相关/搜索共用），只保留读者字段；`readerProvenanceRef` 剔除命名空间标识/UUID/修订串/内部文件名/内部标签段，清洗后无读者内容则省略；`scrubEmbeddedProvenance` 清洗标题/旁白/画面内嵌「（出处：…）」内部著录；`projectWatchPublicStudioBeats` 对 `studio_beats` 原文同口径投影；`watch-studio-content.ts` 的 provenanceRefs 改为 location/time_scope（不再输出 `material_refs`）。生产首次复验发现 `studio_beats` 原文与内嵌出处仍泄露，二次修复后匿名目录/详情/节目单/资格/相关对内部标识扫描 0 命中（证据：progress 2026-12-22 本回执）。**札记清空与免手填UUID已在生产验证**：`parseNotePatch` 区分缺省与显式清空，`note_body` 显式清空/空白拒绝 `TYPED_REF_INVALID`（422）；Personal 新建札记改为选择本人作品精确修订；生产实测创建 201、清空/空白 422、陈旧版本 409、标题清空 200、跨用户 PATCH/DELETE 404、软删除 200 且列表移除（证据：progress 同上）。应用G5复用与权威判据抽核7项方案、9项修订结果相同；应用层 `CURRENT_AUDIT_DEP_SQL` 残留的墙钟日历过期条件已改为委托 `control.current_qualification_is_valid(gate_audit_id)`（隔离库真实 SQL 验证内容有效的过期 G5 可复用、版本不符返回空）。
- **同一真实作品闭环**：Studio→真实 HTTP→资格链→ST-08 投稿快照→审核决定→发布→WATCH 消费→撤回拒绝已在生产测试作品 `931d4ae0…`/`0a5702a8…` 走通，另一个自然语言入口作品 `b7334ac0…`/`98030499…` 仅证实至发布可见，未执行撤回。前者发布2次、撤回2次，后者发布1次、撤回0次。两者均属12月9日项目b62fa88e…，12月21日新项目bf4b8096…核验时无原件和作品修订（见§1.5）；同修订幂等重提、退回后不可发布与撤回后重发已证实。尚未接通：Batch-17 WATCH 会话/进度与 Personal 继续体验（对象级 HOLD）、WAT-020 私有媒资真实字节/错误哈希/越权（本作品 media 为空，动作级未触发）；不宣称整条产品链路（含进度续看）已完成或线上真人验收。
- **环境与数据限制**：H-09（原2026-12-22只读统计11个业务Schema共130表、123启用RLS、7关闭；**已于2026-12-22生产对齐**：迁移 `20261222100000_stc06_h09_rls_remaining7_align`，7表启用RLS、按迁移原文补齐角色授权、为 `mohen_editorial_operator` 补 `studio.work_revisions` 只读策略；`control.consumption_blocks`/`publication.publication_schedules` 启用RLS且无允许性策略默认拒绝；回读12个业务Schema关闭RLS表=0、迁移账53条；`SET LOCAL ROLE` 实测同主允许/越权拒绝与权限矩阵见progress 2026-12-22；**不据此宣称全部数据安全通过**，应用层跨主拒绝仅对已测对象负责）、H-04（watch_sessions仍为旧3列、策略数0，WATCH会话迁移未入生产账，且前端未接线；Batch-17 对象级 HOLD）、GL-013、H-13/H-18、XWK-009及WP-G7-06源包安全HOLD等，按B3和原专业合同逐项处理；仅约束其真实影响动作。备份/还原/哈希于 2026-12-22 刷新演练：`PRE_PREF`（MOH-005 迁移前，迁移账 53 条，dump SHA256 `b372d7ee…`）PASS、135 表逐表一致；`PRE_RLS`（dump SHA256 `2ba4f6ad…`，迁移账 52 条）PASS、135 表逐表一致；此前 `PRE_WAVE4`（`25d324b7…`，51 条）、`POST_WAVE4`（`f5c95b2d…`，52 条）、`STC06_BACKUP_RESTORE_DRILL_20261221.json`（`ee4f9f1d…`，50 条）、`PRE_WAVE3`（`15a1debe…`，50 条）保留为历史基线；不证明 Storage 对象字节/PITR/原地恢复。部署 `c1535117`（`mohen-agent-2-0-b5f84aigd-napoles1.vercel.app`，别名 `mohen-agent-2-0.vercel.app`，READY）与 main HEAD 对应；此前部署 `90f01ea8`（`dpl_5VWz9jxhLAjnYL5diH1HqAEpKY29`）保留为历史。
- **WATCH公开出处与资格状态**：12月22日先复验出 `/api/public/works` 目录/详情 `studio_beats` 原文与正文内嵌出处仍泄露内部文件名/标识；已二次修复（`90f01ea8`）并部署，复验内部标识 0 命中；生产 1 部已发布作品（`b7334ac0…`/`98030499…`）可见。来源权利变化后的展示限制仍按逐请求重验逻辑核验，未在本轮做来源权利变更实测。2026-12-21只读核查时6条历史PublishedPointer均无当前有效watch资格；这属于具体指针/资格数据状态，不代表G5独立签发能力缺失。不得直接将旧指针视为可消费作品或统一续签。

## 4. 仍需 Owner 保留权的唯一范围
仅以下事项才提交Owner，其余由执行方按专业合同判断：
1. 新增产品方向、功能行为、用户体验或业务规则取舍；
2. 产品权利/授权政策、公众开放范围变更；
3. 单人运作裁决未覆盖的新治理事项；
4. 阶段成果与最终验收的正式签收。

## 5. 依据与维护
- 权威顺序：MHKA-00 §1.1/§2 → MAB-OWNER-GOV-20261221-01 → SECURITY §14.3.2 → PLAN §3.4/§4.2 → AUTHORITY_INDEX → 本文件 → progress/各WP正式报告。
- **职责边界**：本文件只做能力判定（结论式），不记录施工过程。施工记录统一在 `tasks/implementation/MAB/progress.md`（追加式过程证据账）；`LOCAL-BUILD-LEDGER.md`仅作历史追溯。
- 本文件不复制原始证据全文；施工过程细节查progress，能力判定以本文件为准。
- 能力状态变化时原位更新本文件对应条目，并在progress留痕。
