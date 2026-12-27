# 17｜WATCH 进度与个人继续体验

**进入17前检查16报验记录**　16须整卡准出并按条件提交第二次体验。等待回复不单独阻断不受影响的施工；发现必验项失败依原规则处理。 见 [PLAN §3.4](../../../implementation/MAB/PLAN.md)。

STC-05 管进度，STC-04 管恢复入口。API-081 需 02 身份与 Schema 证据、16 合格修订。个人入口仅消费源端检查点，不能改写各源端状态机。

**本卡依赖**　进度需02与16合格版本。个人入口依赖10，分别接11旅程、15探索、16观看和01/05任务。各来源独立。

**主责能力（10）**　PER-008 PER-009 PER-010 PER-011 PER-025 WAT-010 WAT-017 WAT-019 XWK-010 XWK-015

**[已有实现与余项](README.md#reuse)**　继承API-081本人同版切章、刷新恢复第3章和版本推进。重点复验慢响应覆盖手动切章、撤权与来源适配，个人续接单独判定。 [原验证记录](../STC06_WATCH_PROGRESS_PROD_POSITIVE_VERIFY_20261222.json)

**整卡准出**　继承同人同版续看，修复迟到恢复覆盖主动跳章并测慢响应、切版、并发、结束幂等。个人入口逐源重验主体与版本，验证恢复、撤权、失效及返回。 未启用适配器明示不可恢复。不得直连观看表，禁止将旧行或通用恢复权当个人检查点。PER-025按原范围核证。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## 本卡施工速查

**动工边界**　原 A 线设计范围 WAT-019。原保留、继承或补证范围 WAT-017 WAT-010 PER-025 PER-010。[按本卡筛准入](Sources.md#scope-filter)，后续明确授权仅覆盖对应动作；未列项也须核原限制。

**时序与主体**　刻意让旧恢复请求晚于主动跳章返回，再切换修订和主体。只应用当前主体、当前修订且未被新操作覆盖的结果。个人续接逐来源核实际适配器，未接通时显示来源不可恢复，禁止恢复到猜测的最新版。

先核下表对应的现有回执，仍有差额才动工。左列定位原范围、代码与验收，右列核设计增量、限制和明细。中列是重点用例，整卡准出仍覆盖全部适用项。按 [专业合同索引](Sources.md#contracts) 取对应条款。

| 工作包 | 核差动作与预期结果 | 设计与明细 |
|---|---|---|
| [WP-G3-02](#wp-g3-02-scope) · 进度 | 延迟恢复响应后主动跳章，迟到响应不可覆盖选择。核同版重开、换版隔离及重复结束仅一次，留事件顺序。 | [WATCH §10](../../../../tasks/implementation/PDW/唯一设计初稿交付包/技术规范/WATCH/WATCH作品浏览沉浸消费与跨面交接技术规范_V1.1.md) · [API §16](../../../../specs/API_TOOL_CONTRACT.md) · [逐项验法](#wp-g3-02-delta) |
| [WP-G6-04](#wp-g6-04-scope) · 继续体验 | 从个人入口按原主体与修订恢复到同章；撤权、换主体或来源失效不得误续，留目标重验及返回状态。 | [情境 §11](../../../../specs/EXPERIENCE_CONTRACT.md) · [个人 §9](../../../../tasks/implementation/PDW/唯一设计初稿交付包/技术规范/Personal%20Space/PersonalSpace个人兴趣脉络与继续体验技术规范_V1.1.md) · [逐项验法](#wp-g6-04-delta) |

## WP-G3-02

**A18现行增量**：同卡末节 “A18 WP-G3-02 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g3-02-scope"></a>

**施工承接**　主核 4 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 核补充范围｜WAT-019
- 定点整改｜WAT-017 XWK-015
- 仅核生产证据｜WAT-010

**原整改与关联范围**　WAT-010 WAT-017 WAT-019 XWK-015

- 依据见 B3 W-02@2861+6587/W-03@2877+6600、API §10.6—10.7、持久化 §6.4。
- 定位 `apps/web/app/api/watch/sessions/route.ts` → `packages/data-access/src/index.mjs` → `supabase/migrations/202610280950_watch_sessions.sql` → `supabase/migrations/202611020900_kad1_watch_revision_isolation.sql` → `apps/web/app/watch/WatchGallery.tsx` → `apps/web/app/watch/components/WatchResumeCard.tsx`
- 搜索 `WatchLiveGallery` L91。
- 历史 Schema 缺 Owner/Revision 绑定，2条旧行隔离。继承已验证迁移，核 RLS、GRANT 与接口，再按主体、会话和修订区分 SAVE_POSITION、END_SESSION 与完成。 三列旧表为迁移前事实。按02/03核现行表、隔离证据及API-081，已验迁移不重做。
- **验收**　结束时原子保存末位置和回执，重复结束幂等，过时 CAS 拒绝，ENDED 不复活。WAT-010未证明隔离前禁止真实业务读写。补齐后实测同人同修订续看、异主异版拒绝、撤权与恢复。
- [整改原件](../MAB_第五步第二阶段WP-G3-02_W-02_W-03_WatchSession进度隔离与结束回执定点依据报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G3-02_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G6-04 · REV-G6-04-01 至 06

**A18现行增量**：同卡末节 “A18 WP-G6-04 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g6-04-scope"></a>

**施工承接**　主核 6 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 定点整改｜PER-008 PER-009 PER-010 PER-011 XWK-010
- 追溯不增项｜PER-025

**原整改与关联范围**　PER-008 PER-009 PER-010 PER-011 XWK-010 PER-025

- 依据见 B3 P-03@2293+6561、§11.7.11.4。
- 定位 `apps/web/app/personal/components/LiveRegionPanels.tsx` → `apps/web/app/personal/PersonalSpaceWorkbench.tsx` → `apps/web/app/api/explore/sessions/[id]/route.ts` → `apps/web/app/api/watch/sessions/route.ts` → `apps/web/app/api/studio/research-tasks/[id]/resume/route.ts` → `apps/web/lib/studio-research.ts`
- 搜索 `LiveResumePanel` L108。
- 按来源适配 ResumeItem，目标端重验 Owner、修订和 CheckpointRef。EXP 元数据、WATCH 旧行及 Studio 通用 Operator 恢复都不能直接当本人恢复。
- **验收**　分别验证11旅程、15探索、16观看、01/05任务在10授权下的可恢复范围。撤权、失效或缺检查点拒绝恢复且可返回。PER-025 第7类无新增施工。
- [整改原件](../MAB_第五步第二阶段WP-G6-04_PersonalResume与来源工作面Checkpoint适配定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G6-04_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-06、R-09、R-10。

## A18审计后现行工程定点依据（W6b；原卡承接增量）

本节承接唯一综合审计§12.14—12.15及原308策略表a18_现行字段，原WP/主责/顺序、已验正证与准入纪律不变。下列精确单元按原责任落位，每ID仅此一主记录，其余为配合/共享、保留或检验，不是新施工计划或根因计数。若有冲突，仅按现行正式专业合同、A17收窄、真实差额核定。先看本卡直接适用段和原角色/授权。原旧实现状态只作形成时证据。

<a id="wp-g3-02-delta"></a>

### A18 WP-G3-02 定点工程依据

**现行主核：4项。** WAT-019 WAT-017 WAT-010 XWK-015 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W4a旧CHAPTER_INDEX Beat索引与新精确章/片段、现有API081和隔离迁移/结束局部正证，保护，不重复；G6-04续接独立，真实同章普通用户、撤权、二主体、竞态待补。

<details>
<summary>展开 WP-G3-02 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接7条；不是7个新工程任务）**：

- **RC-SHARED-07**（原E2）：WATCH主体Principal和服务端device scope、回执唯一键结构与合同差额；验法：可信主体及服务端设备scope、精确Revision和回执；不同主体/设备负例；不重做已证迁移/CAS。
- **XWK-015-S6-01**（原E2/E5）：E2/E5；验法：复用既有结构/迁移/备份；验证六面切换不同Owner/Revision/device/Live/Demo隔离，不读旧孤儿行；真实灾备/连接角色还原按原未证范围。
- **W-02-FR1**（原POS）：API081精确权限、CAS、END_SESSION 39/39已证；MARK_COMPLETE未授权；验法：保持NOT_MARKED，不超范围施工。
- **W-02-FR2.a**（原E5）：物理设备scope真实多设备暂停/恢复/撤权未全验；验法：两真实设备及精确修订、并发、撤权负例；继承原CAS/迁移证据。
- **W-03-FR2.a**（原D3/E2候选）：WatchSession章typed ref/segment_ref字段义务与表契约差额独立于Principal/device；验法：明确章身份/修订绑定与现行字段语义，已有合同则补精确映射，错章拒绝；不重复建表；A17 E2/E3现行逻辑已明；物理映射如确需D3：chapter_ref/segment_ref、playhead unit、主体/精确Revision/device Scope都有明确义务，旧主键迁移已实证；具体表物理差额不能空谈D；现行W4a §12.10 / WATCH V1.2 §10 / API §16 / 策展/章/依据/媒资精确消费已补；保留真实迁移及已有进度正证，不解除C05/复杂媒介。
- **W-03-FR4**（原E5）：XWK015跨面主体/模式/来源/版本恢复未全验；验法：授权真实主体精确版本与模式恢复及拒绝，继承现有保存证据。
- **WP-G3-02-S6-IND-03**（原HOLD）：PER025第七来源仅追溯，无批准Checkpoint；不扩任务；验法：PER-025 无获准检查点只作追溯，不能从浏览记录猜恢复位置。仅对已启用来源核实际恢复，保留第七来源限制。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：RC-REVIEW-32.a→WP-G7-01；WAT-006-S6-01→WP-G3-01；RC-REVIEW-27.a→WP-G6-04；WAT-009-S6-01→WP-G3-01。

**API原逐ID核验入口**（同一服务只做一次；源handler兼容、真实角色/对象/负例；未准入不运行）：
- API-081 POST /api/watch/sessions（CORRECTED/P/E5）：可信Owner/work/revision/device+幂等/Session结束；旧PK状态已过时；W-02/W-03/XWK-015；真实scope与跨面负例；原动作 API-081→FA-033-01。 [查路由](../../../../apps/web/app/api/watch/sessions/route.ts)

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-033-01 记忆观看进度与继续播放 [CORRECTED/P/E5]：W-02/W-03/XWK-015/API081；关联API-081。
- FA-033-02 跳到前一节/后一节 [P/E5]：W-02，不静默换版。
- FA-035-01 在章节条导航/自动同步 [P/E5]：W-02；剧目版本、CAS、资格。
- FA-035-02 从章节卡继续到对应画面 [P/E5]：W-02/XWK-010。
- FA-X-015 WATCH章节目末尾横向前进箭头 [P/E5]：W-02。

</details>

[回到 WP-G3-02 施工范围与验收](#wp-g3-02-scope) · [统一准出](README.md#card-close)

<a id="wp-g6-04-delta"></a>

### A18 WP-G6-04 定点工程依据

**现行主核：6项。** PER-009 PER-025 PER-008 PER-010 PER-011 XWK-010 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W3a八方向Envelope、W4a/W4b合法个人恢复、W5a真实EXP/Personal引用及精确版本；已有Resume窄正证保留，原C05活动限制不放开。

<details>
<summary>展开 WP-G6-04 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接4条；不是4个新工程任务）**：

- **X02-FINAL-03.a**（原E3/HOLD；配合WP-G5-02）：Personal→Live EXP来源入口与精确状态恢复未接，非HOME入口；验法：批准EXP Checkpoint支持后精确来源/session/focus恢复及目标鉴权，不以WATCH已证替代。
- **RC-REVIEW-27.a**（原E5/HOLD；配合WP-G3-02）：WATCH Resume→Personal→同章真实返回与目标重核未证；验法：实际点回同精确版章、刷新/撤权/错版后正确失效；API READY/负例不重做。
- **P-03-FR3.a**（原E2）：四ACTIVE存量Resume卡在来源不READY时仍误呈现可恢复；验法：来源不可恢复时正确标SOURCE_NOT_READY/INVALID，不错误呈现READY；已有WATCH/JOURNEY正证保留。
- **XWK-010-S6-01**（原E3/E5和源准入）：E3/E5和源准入；验法：按P-03保留已证适配器；源适配获准后真实同Precision/Owner/版本/位置及返回锚点，拒错版、撤权、ENDED，不复活历史，不用WATCH进度代其他源。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：MOH-014-S6-01→WP-G4-04；RC-REVIEW-14→WP-G4-05；A-01-finding-4→WP-G1G2-02；A-02-finding-4.a→WP-G1G2-02；G05-FINAL-07→WP-G4-04；G04-FINAL-08→WP-G4-04。

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-009-02 从任务卡继续未完创作 [P/E3]：MOH-014/PER-011/XWK-012，源域读取与权限。

</details>

[回到 WP-G6-04 施工范围与验收](#wp-g6-04-scope) · [统一准出](README.md#card-close)
