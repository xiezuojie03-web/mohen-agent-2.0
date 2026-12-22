# CURRENT｜墨痕 2.0 当前工程状态

2026-12-21（UTC+8） · 本轮准备核验基线 `7366f5e702de8d17a77cf3faececa7e56185fd5d`（GitHub main）。

## 当前断点

本地HEAD `9ba7b2ca`（`fix(personal): project grant scope/consent and wire live action-note body/editor`，已 `git push origin main`；波次6第一段文档回执随后提交）。当前线上部署 `mohen-agent-2-0-euootb7zt-napoles1.vercel.app`（Ready，别名 `mohen-agent-2-0.vercel.app`）。阶段C保持未关闭。Owner 2026-12-21 已纠正：原计划中需要 Owner 体验的「受控线上核心闭环检查点」改由执行方真实线上验证并汇报，最终阶段 C 正式签收仍归 Owner，其余按原计划有序执行。

- 波次1已准出：四处代码缺陷 + Batch-09两项Fixture失败 + 原HTTP 21通过/7失败（CI run #225 → 28 passed / 0 failed）已闭合；详见 progress STC-06 Wave-1。
- 波次2已准出：备份/还原/哈希（`PRE_WAVE3` 与当前时点均 PASS）、运行身份/权限/迁移来源/对象字节/Host 等逐项核实并如实登记对象级限制；详见 progress STC-06 Wave-2 与写前段。
- 波次3已产出连续真实生产链证据：对测试项目 `b62fa88e-50ba-4fb2-adb0-e72ef6173fe4`（已有 D00—D05 与 1 条 STORED_VERIFIED 原件）真实 HTTP 完成 research-read（snapshot_hash `7b0ad724…`，L0—L5 覆盖与 gaps）→ dispatch-authorizations（delegation `672012b7-5bb8-4461-b94d-896908a193fc`，6 条回执）→ director-plans（plan `a1750f0f-4224-479b-9a97-10d612d23548`）→ select（A，4 beats）→ works（`931d4ae0-ce89-4509-8cb8-d2d484cba730`）/ CAS 409 / revision 2（`0a5702a8-8f52-4e50-b6dd-4069f8270996`）→ submit **200 `formal:true`**；库内新增 plan G5 `d93d353e-7142-4706-bb50-a1e951cbed0d`、work_revision G5 `0ed57264-b81d-4a30-8fb5-910491f8122c`（机器签发独立登录）与 ST-08 提交快照 `f3eb5939-4bf0-3b85-90fb-20cd05b26488`。期间修复三处真实阻塞：四路由令牌TTL（`127fc79a`）、`mohen_gate_authority` 正文表读策略迁移 `20261221193500`（已应用生产，迁移账 51 条）、机器签发改专用低权限连接池并补齐评审器内容绑定（`028cf3ab`）。快照 `publication_eligible=false`、5 条 gaps（原件媒体权利四动作 unknown + 知识用途 production 非 publication），仅证明「Studio 生产→投稿快照」主链接通；G1-03 幂等/改约束、G1-05/G1-07/G1-09/G1-10 细项本波未全量重放，保留动作级待补证。详见 progress STC-06 Wave-3。
- 波次4已准出（含对象级限制）：对同一作品 `931d4ae0-ce89-4509-8cb8-d2d484cba730`/修订 `0a5702a8-8f52-4e50-b6dd-4069f8270996` 真实 HTTP 完成独立 operator/reviewer 审核决定（负向 401/自审400/未裁决不可发布/display unknown 时 `publish_eligibility_hold`/重复批准幂等）→ 按 Owner 2026-11-24「批准公开」仅落库上海地名志·金泽 `display=allowed`（来源 `ecb7b3a3…`，其余三动作仍 unknown 入 gaps）→ 批准 → 发布 → WATCH 目录/detail/program/eligibility 可见（4 beats、media 0、无私有字段）→ 撤回 200 → 目录 0/detail 404/eligibility 不通过 → 撤回后重发 200 → 再撤 200 → 重复撤回幂等；库内 `editorial_decisions` 1 条（`df2bcf05…` APPROVED）、`publication_snapshots` 2 条（gaps 3：download/adapt/redistribute unknown）、`withdrawals` 2 条、studio 指针终态 0；同修订重复投稿幂等（快照 1→1），回滚事务诊断证实退回 `CHANGES_REQUESTED` 后 `publishable=false`、发布被拒 `PUBLISH_DECISION_REQUIRED`、同修订重提只返回原快照；发布侧 4 项与 WATCH 判据 4 场景负向经回滚事务诊断符合预期。生产对齐三项：迁移 `20261221170000`（内容绑定正式链，迁移账 **52 条**）、`published_pointers` ST09 §5 约束/触发器（`STC06_PROD_PUBLISHED_POINTERS_ST09_ALIGN_20261221.sql`）、ST08/ST09 四表 RLS 与函数/表 ACL 收回 PUBLIC EXECUTE（`STC06_PROD_ST08_ST09_ACL_RLS_ALIGN_20261221.sql`）；写前 `PRE_WAVE4`（dump SHA256 `25d324b7…`，51 条）与写后 `POST_WAVE4`（`f5c95b2d…`，52 条）备份/还原演练均 PASS。Batch-17 WATCH 会话/进度与 Personal 继续体验为对象级 HOLD（KAD1 隔离迁移未应用、前端未接线、生产表旧 3 列且 RLS 无策略；按 WAT-010 禁止真实写读，仅做不触碰该表的 7 项负向 HTTP）；WAT-020 私有媒资真实字节/错误哈希/越权为本作品 media 为空下的动作级未触发；ADM-008/WAT-021 证据 HOLD 继承。详见 progress STC-06 Wave-4。
- 波次3动作级补证已完成：在测试项目 `b62fa88e…` 上经与 Studio 页面同路径的自然语言请求真实 HTTP 走通「研究任务 `6dcc223c…` → research-read（snapshot `7b0ad724…`）→ 外发同意 `f92ad21a…` → 导演方案 `2d93916e…`（facts 2）→ 选案 A（4 beats）→ 四面板 → 作品 `b7334ac0-aa67-46f3-ad09-763bfc17ed66` / 修订 2 `98030499-0a89-4176-b0a2-091b815543a8` → 投稿 `formal:true` → plan G5 `1b3d3789…` / work_revision G5 `e4dc50c0…` → peer 批准 `38176060…` → 发布 `424c6727…` → WATCH 目录/detail/eligibility 可见」；新作品现为生产 WATCH 唯一可消费作品（原 `931d4ae0…` 仍撤回态）。期间修复两处真实生产缺陷：H3 溯源标识按「出处部分/正文片段精确唯一」归一化（`3f601672`，部署 `mohen-agent-2-0-np68mopuz-napoles1`）；四面板 LLM JSON 值内未转义英文双引号保守修复、提示词禁止值内英文双引号、路由区分 `panels_generation_failed` 与 `plan_not_selected_or_no_beats`（`d8d7f033`，单测 3 文件 51 tests PASS、typecheck/build PASS，部署 `mohen-agent-2-0-ivnmhzx4x-napoles1`，`/panels` 200 复验完整）。Studio 页面重开历史任务时按 `materialRead HOLD / MATERIAL_BASIS_REQUIRED` 置 `materialsPending` 并禁用生成方案的既有守卫未改；在同一项目重新提问可继续（记录为观察到的限制）。详见 progress「波次3·动作级补证」。

- 受控线上核心体验检查点已完成（执行方代 Owner 真实线上验证，2026-12-21T14:29Z，Chromium 非 Demo）：WATCH `/watch` 匿名 200 列出本轮自然语言链新作品（「先立一份可证实清单…」、Studio 作品·已发布、版本 2、当前合格·打开时重验），控制台错误 0；Studio `/studio`（QA 登录 200）正常渲染五阶段/委托输入/如实空态，控制台错误 0；Admin `/admin`（peer 登录 200）正常渲染治理工作面（成员·运营·审核、数据读取已接通、八工作区与队列），控制台错误 0；HOME `/` 匿名 200 显示诚实空态「暂无通过资格的内容…」（与 WATCH 1 件已发布并存，登记为波次 5 输入观察）。结论：核心闭环体验检查点通过，非阶段 C 准出、不替代 Batch-20、不宣称线上真人验收。证据：progress「受控线上核心体验检查点」；`.mohen/_online_checkpoint_result.json` 与 `.mohen/checkpoint/*.png`（临时不入库）。
- 波次5已完成（工程与边界准出，含对象级限制）：修复 Live 空间读取未传入口 topicKey 的主题隔离缺口（`a0b30c27`，`page.tsx` 计算 `topicRef=topic ?? perspective?.topicKey` 写入 `origin.topicKey`，`ExploreWorkbench` 改用 `spatialEvidenceUrl(origin.topicKey)` 并在面板标注主题/未指定主题，新增 2 条单测；相关单测 10 文件 78 tests PASS、typecheck/build PASS、部署 `mohen-agent-2-0-6rf5xz2w7-napoles1`）。生产真实 HTTP：匿名 explore 全端点 401；QA 登录 search 200 `{materials:0,degraded:true}`、伪造范围参数结果相同（不提权）、spatial/compare 200 `available:false` 覆盖全 0、entities/events/relations 423 `qualified_projection_required`；异主探索会话 `c2d5c9b5…` 对 QA/peer 的 GET/PATCH/query/return/share/surfaces/insight-views 全 403 且行未变。真实浏览器（Chromium）：EXP 匿名显示登录提示且无 Demo 注入；QA 登录 `/explore?from=home&topic=home-water-city&question=万安桥` 请求 `/api/explore/spatial?topic=home-water-city` 200（topic 已传），页面「LIVE · 降级无材料」+ HOLD 说明，证据抽屉显示「空间证据 · 主题 home-water-city」「空间观察：当前知识库还没有登记的历史空间主张…」与 4 条缺口、不画地图；无 topic 时标注「未指定主题（全局只读投影）」；from=watch 返回锚点精确 `/watch?work_id=b7334ac0-…&chapter=2`；HOME 匿名 200 诚实空态。生产 `control.qualification_current` 无 consumer=agent/visual_stage 当前 G5，公开检索上下文未配置（实测 degraded）→ 真实知识发现正向展示（HOME 逐卡/EXP 命中/时间/比较/关系详情）为对象级 HOLD，其余多视图/推荐/附近、C-01/C-02 Live 源端、C-07（GL-013）、C-08、探索会话持久化（H-10/H-12）、H-18 空间真实数据、EXP-031 生产真实失效降级动作级未触发均如实登记；Demo 不计 Live。详见 progress「波次5」。

- 波次6第一段已完成（工程与边界准出，含对象级限制）：Live Personal 授权摘要补全 `dataScope`/`consentBasis` 并在控制区展示、札记正文 `noteBody` 投影与 Live 新建/编辑（CAS `expected_version`）/单条软删除（幂等键、跨用户 404）生产真实 HTTP 与 Chromium 实测通过（6 个 `/api/personal/*` 200、12 条札记项与新建/编辑表单渲染、匿名/异主拒绝有效、Approve 仍 503 `GRANT_ACTIVATION_HOLD`、默认 DENY 422）；唯一全局 Host 跨面恒 1 实例、Live 面板「墨痕暂时无法回应」「发送（未接通）」、提交只显示未发送提示且输入保留、无 `/api/mohen/*` 请求与 RUNNING/COMPLETED 文案；提交 `9ba7b2ca`，部署 `mohen-agent-2-0-euootb7zt-napoles1`。仍保留对象级 HOLD：Host Live 真连接（P1-02/E-04 未授权，六适配器空）、兴趣/Journey/Personal Resume 未实现（H-14/H-15/PER-025）、导出/删除与 MOH-005 偏好持久化待 Owner（§11.7.12/§11.7.13）、WATCH 个人行为入口 disabled（C-05 DEFER）。详见 progress「波次6·第一段」。

## 有效依据

- [能力状态权威快照](CAPABILITY_STATUS.md)：当前已具备/已验证能力、已决策事项、真实技术缺口与Owner保留权的唯一权威快照；先读它，禁止把已验证能力或已决策事项当缺口重复提出。
- [STC-06独立审计问题定点纠偏与本地连续施工指引](tasks/results/MAB/STC-06/REMEDIATION.md)：审计整改导航和本地连续施工约束，不是第二套施工计划。
- [PLAN](tasks/implementation/MAB/PLAN.md) V6.26 §3.4、§4.2；[B3](tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md) V1.71；原STC-06 Batch-00—20继续有效。
- [AGENTS](AGENTS.md)、[执行协议](tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md)、[AUTHORITY_INDEX](tasks/implementation/MAB/AUTHORITY_INDEX.md)按各自权威职责适用。

## 必须保留的限制

1. 四处审计缺陷和7项HTTP失败须按REMEDIATION逐项修复/复验；121项隔离测试通过不能替代这些行为验收。
2. Host真实任务链、C-01—C-08、R-01—R-13、40项Mapping适用结果及R4可访问性尚无完整最终验收证据。
3. H-09、H-04、GL-013、H-13/H-18、XWK-009及WP-G7-06等限制按CAPABILITY_STATUS、B3和原专业责任逐项生效；不得扩大为全局停工或未经证据解除。
4. 6条历史PublishedPointer当前无有效WATCH消费资格，不等于独立Gate签发能力缺失；不得将历史指针直接当作可消费作品。

## 当前下一动作

1. 波次1已准出：run #225=28 passed/0 failed success，HTTP 7项全部闭合（详见progress Wave-1回执），四处代码缺陷+Batch-09 Fixture+HTTP 7项均已复验通过。
2. 波次2已准出：真实环境与底座核实完成——备份/还原/哈希当前时点演练 PASS，写前 `PRE_WAVE3` PASS；其余底座项复用 G7/G4 当前正式证据，限制项如实登记为对象级限制，不扩大停工、不伪造消除。
3. 波次3连续生产链主链已走通至提交快照（见当前断点与progress Wave-3）；未全量重放的 WP 细项记为动作级待补证，不宣称全部 WP 通过。
4. 波次4已准出（含对象级限制，见当前断点与 progress STC-06 Wave-4）：同一作品审核决定→发布→WATCH 消费→撤回拒绝已在生产真实 HTTP 证实；Batch-17 WATCH 会话/进度与 Personal 继续体验为对象级 HOLD，WAT-020 私有媒资真实字节为动作级未触发，不得伪造。
5. 受控线上核心体验检查点已完成（执行方代 Owner 真实验证并汇报，见断点与 progress）；波次5（HOME 与 EXP 真实体验）已完成工程与边界验证（见断点与 progress 波次5），真实知识发现正向展示为对象级 HOLD；波次6第一段已完成（授权摘要与札记 Live 编辑、Host 诚实边界生产实测，详见 progress 波次6第一段），剩余项按原卡逐项核实或如实登记对象级 HOLD；随后进入波次7（Batch-20 及全部适用卡、C-01—C-08、R-01—R-13、40 项 Mapping、R4 可访问性），每波按真实证据准出并更新 progress/CAPABILITY_STATUS/本文件；阶段 C 保持未关闭，直至 Batch-20 适用验收完成并经 Owner 正式签收。
