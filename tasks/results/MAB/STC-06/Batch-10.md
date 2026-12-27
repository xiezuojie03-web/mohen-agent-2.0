# 10｜个人授权、概览与偏好

STC-04，Host 只消费偏好。00 后可先核界面，真实 Grant 依赖 01、02 的身份及权限证据。既定产品决策直接继承。

**依赖与并行**　本人界面与04偏好合同可先做，真实Grant依赖01/02。

**主责能力（11）**　GL-015 MOH-005 PER-001 PER-002 PER-003 PER-017 PER-018 PER-019 PER-020 PER-021 PER-024

**[已有实现与余项](README.md#reuse)**　继承账号偏好保存重载、Grant隔离生命周期和生产只读结果。激活503仍受限，未获准不做真实激活。 [原验证记录](../STC06_PERSONAL_PREFERENCES_UI_RELOAD_VERIFY_20261222.json)

**整卡准出**　接个人空间墨痕，继承偏好恢复和札记增改删生产证据，核主体、资料、偏好恢复、札记列表/编辑、关联可见性、授权与撤回。供11、12、17、19复用。 PER-019/020按原限制只核证。未满足XWK-014及用途条件维持DENY/503。注销按原合同与准入处理。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## 本卡施工速查

先核下表对应的现有回执，仍有差额才动工。左列定位原范围、代码与验收，右列核设计增量、限制和明细。中列是重点用例，整卡准出仍覆盖全部适用项。按 [专业合同索引](Sources.md#contracts) 取对应条款。

| 工作包 | 核差动作与预期结果 | 设计与明细 |
|---|---|---|
| [WP-G6-01](#wp-g6-01-scope) · 个人授权 | 本人按精确范围授权后验证允许动作，再撤回重放验证拒绝。无合法受托方不造正例，留授权版本与对象范围。 | [现行边界及逐项验法](#wp-g6-01-delta) |
| [WP-G6-02](#wp-g6-02-scope) · 偏好 | 本人改偏好或札记后刷新读回，异主不得读取。核关联来源失效后的展示，留前后状态与受影响入口。 | [现行边界及逐项验法](#wp-g6-02-delta) |

## WP-G6-01 · REV-G6-01-01 至 06

**A18现行增量**：同卡末节 “A18 WP-G6-01 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g6-01-scope"></a>

**施工承接**　主核 4 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 继承核差｜PER-001
- 定点整改｜GL-015 PER-002 PER-024

**配合**　XWK-014 → [WP-G7-02](Batch-01.md#wp-g7-02-scope)。只交本包对应动作的证据。

**原整改与关联范围**　PER-001 PER-002 PER-024 GL-015 XWK-014

- 依据见 B3 P-02@2278+6548、SEC §12.2。
- 定位 `apps/web/app/api/personal/principal/route.ts` → `apps/web/app/api/personal/grants/route.ts` → `apps/web/app/api/personal/grants/[grantId]/approve/route.ts` → `apps/web/app/api/personal/grants/[grantId]/revoke/route.ts` → `apps/web/app/api/personal/grants/[grantId]/events/route.ts` → `packages/data-access/src/personal-grant-repository.mjs` → `apps/web/app/personal/MyAccessPanel.tsx` → `tests/unit/stc04-personal-grant.test.mjs` → `apps/web/app/personal/PersonalSpaceWorkbench.tsx`
- 搜索 `loadIdentity` L228。
- 授权页补可见主体、受托方、数据范围、用途、动作、期限及撤权状态。默认 DENY，REQUESTED 不等于 ACTIVE。XWK-014 平台证据归 01，平台授权未证前激活维持安全拒绝，联同01补主体、范围、期限、撤权验证和服务实现，503不算激活成功。
- **验收**　越范围、过期、撤权后读取、推断和缓存复用均拒绝，审计可回读。本人访问与委托访问分开，旧提案期限不能充当授权。
- [整改原件](../MAB_第五步第二阶段WP-G6-01_PersonalDataGrant主体用途范围期限撤权与授权状态可见定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G6-01_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G6-02 · REV-G6-02-01 至 06

**A18现行增量**：同卡末节 “A18 WP-G6-02 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g6-02-scope"></a>

**施工承接**　主核 7 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 核补充范围｜MOH-005
- 定点整改｜PER-003 PER-017 PER-018 PER-021
- 追溯不增项｜PER-019 PER-020

**原整改与关联范围**　PER-003 PER-017 PER-018 PER-021 MOH-005 PER-019 PER-020

- 依据见 B3 P-01@2263+6535/P-03@2293+6561、§11.7.12、API §10.1、持久化 §6.1。
- 定位 `apps/web/app/personal/PersonalSpaceWorkbench.tsx` → `apps/web/app/personal/page.tsx` → `apps/web/app/api/personal/action-notes/route.ts` → `apps/web/app/api/personal/action-notes/[noteId]/route.ts` → `apps/web/app/api/personal/tags/route.ts` → `packages/data-access/src/personal-objects-repository.mjs`
- 搜索 `LiveOverview` L380。
- 已接受PD-03（MOH-005），复用已有界面。补已读标签的呈现、札记超出前五条的访问及新建编辑。账户认证摘要不充当完整档案。账号 Preference 分开 audio_muted 与 proactive_hints_enabled，临时覆盖不回写。 札记从所选作品带入版本，区分未改与明确清空，检查空白转null和COALESCE保留旧值的组合。
- **验收**　多于五条仍可找回，冲突不覆盖。静音不关闭视觉提示，切面恢复账号设置。PER-019/020 第7类无新增施工。 重载核对清空或明确拒绝的结果，禁止无变化却递增版本并报成功。
- [整改原件](../MAB_第五步第二阶段WP-G6-02_Personal概览个人档案札记偏好与现有个人对象定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G6-02_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-09。

## A18审计后现行工程定点依据（W6b；原卡承接增量）

本节承接唯一综合审计§12.14—12.15及原308策略表a18_现行字段，原WP/主责/顺序、已验正证与准入纪律不变。下列精确单元按原责任落位，每ID仅此一主记录，其余为配合/共享、保留或检验，不是新施工计划或根因计数。若有冲突，仅按现行正式专业合同、A17收窄、真实差额核定。先看本卡直接适用段和原角色/授权。原旧实现状态只作形成时证据。

<a id="wp-g6-01-delta"></a>

### A18 WP-G6-01 定点工程依据

**现行主核：4项。** GL-015 PER-001 PER-002 PER-024 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W1b SECURITY §12.2.1实际Grant范围/确认/期限、真实受托方及策略；已证8/8隔离与15只读保留，4真实表空和503实际门。GL015授权可见归本包；不推新权利。

<details>
<summary>展开 WP-G6-01 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接7条；不是7个新工程任务）**：

- **RC-REVIEW-29.a**（原E2）：PersonalDataGrant消费者函数无grantee/resource/scope，不能作完整授权；验法：逐请求受托主体/资源/范围/动作/有效期/用途/撤权重核；未批准保持503与deny；现行W4b §12.11 / Personal V1.2 §9 / SECURITY §12.2.2 / L5_L8 §6 / API §17 / 个人权利/保留清除和真实同意/D00具体设计；真实政策/生产、L7/8公开/贡献准入未获证。
- **RC-REVIEW-29.b**（原E2候选）：Grant申请expiry仅即时返回未持久；需确认批准的存储义务；验法：若合同要求申请期限恢复/审核，采用正式现有存储路径并读取事件；禁止自行增表；A17 D3仅申请与生效期区别；E按已明：expires_at、撤回及默认拒绝已明；申请回执中具体请求期限需和签发有效期限明确，不暗定默认。持久显示/生效期限不匹配才工程整改；现行W1b §12.4 / SECURITY §12.1.1/12.2.1/14.4 / 具体身份审批/请求范围技术机制已补；真实Approver/Grant策略未签，不构成新施工授权。
- **RC-REVIEW-29.c**（原E2）：activate未重新验证最新grantee/purpose registry及动作；验法：申请后注册项失效/动作变更负例，零错误激活，保留deny。
- **P-02-FR1**（原HOLD；配合WP-G7-02）：Grant粒度/默认期限尚未签认；验法：批准范围+有效注册后才可激活；503正确。
- **P-02-FR4.a**（原E3；配合WP-G7-05）：Grant到期函数有但实际调度与状态/审计事件闭合未证；验法：合法Grant到期即DENY且状态/事件按合同，调度失效安全；无真实Grant先保持503，来源迁移另RC17。
- **P-02-FR4.b**（原E5/HOLD；配合WP-G7-02）：授权激活→实际消费者使用→撤回→后续拒绝尚未验证；验法：按合法用途/受托主体/范围及精确对象完整生命周期正反，不建假Grant。
- **G03-FINAL-01**（原RELATION）：GL-015授权状态可见：主核G6-01、P-02语义归属；G-03仅导航上下文，当前正式边冲突；验法：A17复核实际P-02定义后A18校准正式矩阵；不改变现有Grant HOLD。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：RC-REVIEW-17→WP-G7-01。

</details>

[回到 WP-G6-01 施工范围与验收](#wp-g6-01-scope) · [统一准出](README.md#card-close)

<a id="wp-g6-02-delta"></a>

### A18 WP-G6-02 定点工程依据

**现行主核：7项。** PER-003 PER-017 PER-021 PER-018 PER-019 PER-020 MOH-005 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W3a真实会话/信号/偏好、W4b个人对象数据权利及W1b Grant；现有Preference、Tag/Assignment等真源保护，无已读新模型；PD03已决，个人源与Host消费者分责。

<details>
<summary>展开 WP-G6-02 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接15条；不是15个新工程任务）**：

- **RC-REVIEW-27.b**（原E2；配合WP-G6-05）：PersonalSpaceWorkbench默认overview、未读取region/journey查询，已有深链href不恢复目标旅程；验法：合法精确journey/region从深链接进入正确对象，错/不可用对象明确降级；不得重建Journey服务或把href当实际返回。
- **P-01-FR1**（原ALIAS；配合WP-G6-05）：Personal深链接未恢复对应Journey【仅同一实施子句引用RC-REVIEW-27.b→WP-G6-02，保留独立验收】；验法：恢复精确journey/region；不是href存在即通过。
- **MOH-005-S6-02**（原E_LIVE_PROACTIVE_HINT_AND_PROMPT_TYPE_CONSUMERS_NOT_CONNECTED；配合WP-G4-04/WP-G4-06）：E_LIVE_PROACTIVE_HINT_AND_PROMPT_TYPE_CONSUMERS_NOT_CONNECTED【仅同一实施子句引用G04-FINAL-03.b→WP-G4-04，保留独立验收】；验法：Connect Live proactive hint generation/delivery to qualifying evidence/events and gate only mutable prompt types using account preference plus current workface override. Disabled proactive hints must not block user-initiated dialogue/tasks. Mandatory task/approval/security/governance notifications remain independent and deliverable.。
- **WP-G6-02-S6-IND-05**（原E3）：PD03偏好已持久，音频静音/Live主动提示实际消费者未接，不能重复建偏好库；验法：以原finding所列明确差额和原WP verified_limits/next为边界；已有共享责任只引用，差额须与308逐ID归并，候选及HOLD不作为确认缺陷派工。
- **MOH-005-S6-01**（原E_AUDIO_OUTPUT_CONSUMER_NOT_CONNECTED；配合WP-G4-04）：E_AUDIO_OUTPUT_CONSUMER_NOT_CONNECTED；验法：Inventory actual Live audio output surfaces. Where an output exists, audio_muted=true suppresses that output and false restores it; if none exists, the UI must not imply an active audio effect. Muting must not suppress visual hints or mandatory notifications.。
- **MOH-005-S6-03**（原E_IDENTITY_CHANGE_INVALIDATION_RISK_NOT_BROWSER_CONFIRMED；配合WP-G7-02）：E_IDENTITY_CHANGE_INVALIDATION_RISK_NOT_BROWSER_CONFIRMED；验法：On verified Principal identity change, invalidate prior Host account preference and temporary override before rendering the new identity; reload from server-derived session Principal. Test A→B→A without full reload; never trust a client-supplied principal id.。
- **MOH-005-S6-04**（原E5_CROSS_DEVICE_AND_FULL_LIVE_CONSUMER_VERIFICATION；配合WP-G7-02）：E5_CROSS_DEVICE_AND_FULL_LIVE_CONSUMER_VERIFICATION；验法：Test same-account two-device read-after-write, concurrent stale-version 409/reload recovery, restore to new version, QA/PEER isolation, A→B→A preference invalidation, Live mutable prompt filtering and mandatory notification independence.。
- **P-01-FR2**（原E2）：Personal Live概览九面板与R4六块不符；验法：恢复六块及一致导航/测试；若改变体验则依据D1正式决策，不由工程自选。
- **P-01-FR3.a**（原E5候选）：独立PersonalProfile与五区真实旅程不全；验法：逐已准入个人对象/查询/恢复/错误与已保存偏好真实回执；不以账户摘要代替Profile或扩未批准区；A17 E5范围保留：独立Profile与五区实际体验未完整验，已有身份/资料及局部Personal真实证据继承，具体缺UI按当前设计定点。
- **WP-G6-02-S6-IND-02**（原E5）：已加载札记可展开超过五条，但API全账户分页完整性未证，旧五条硬限制已纠正；验法：以原finding所列明确差额和原WP verified_limits/next为边界；已有共享责任只引用，差额须与308逐ID归并，候选及HOLD不作为确认缺陷派工。
- **WP-G6-02-S6-IND-03**（原E5）：已有札记CRUD/CAS与单札记软删除；真实认证冲突、重放、跨主和刷新验证未齐；验法：以原finding所列明确差额和原WP verified_limits/next为边界；已有共享责任只引用，差额须与308逐ID归并，候选及HOLD不作为确认缺陷派工。
- **WP-G6-02-S6-SUP-01**（原E2）：札记无变化PATCH仍递增row_version及updated_at，违反Batch10不变保存不增版约束；验法：以原finding所列明确差额和原WP verified_limits/next为边界；已有共享责任只引用，差额须与308逐ID归并，候选及HOLD不作为确认缺陷派工。
- **WP-G6-02-S6-SUP-02**（原D3候选）：标签目录文案已读与不存在read状态、未呈现assignment语义混淆；先明确模型，不擅建已读字段；验法：以原finding所列明确差额和原WP verified_limits/next为边界；已有共享责任只引用，差额须与308逐ID归并，候选及HOLD不作为确认缺陷派工；A17 E1/E3标签Assignment语义已明；无已读D需求：Tag与Assignment分别有明确生命周期，未定义已读；修正已读错误文案、呈现真实关联，不建立Tag read字段；现行A17 §11.6.5/独立候选裁定；现有权威不重复 / A17确认Tag/Assignment已定义，无已读设计需求，修正错误文案及关联E1/E3。
- **WP-G6-02-S6-IND-06**（原HOLD）：PER019仅第7类追溯，不派多对象关系任务；验法：以原finding所列明确差额和原WP verified_limits/next为边界；已有共享责任只引用，差额须与308逐ID归并，候选及HOLD不作为确认缺陷派工。
- **WP-G6-02-S6-IND-07**（原HOLD）：PER020仅第7类追溯，不将目标引用等同证据内容阅读；验法：以原finding所列明确差额和原WP verified_limits/next为边界；已有共享责任只引用，差额须与308逐ID归并，候选及HOLD不作为确认缺陷派工。

</details>

[回到 WP-G6-02 施工范围与验收](#wp-g6-02-scope) · [统一准出](README.md#card-close)
