# 01｜对象授权与两组受限操作

STC-03／安全，平台证据由 STC-00 核验。00 后可先做隔离反例。授权整改只收紧五条入口及对应服务，禁止以全局放行、全局删除角色或新身份体系处理。

**本卡依赖**　隔离反例可先行。真实读写逐动作依赖02有效身份。

**主责能力（5）**　DLG-008 GL-014 STD-008 XWK-014 XWK-016

**[已有实现与余项](README.md#reuse)**　复用 guardRoute、getSession 和岗位判断。已有拒绝案例按路由和主体继承，另核越权、恢复和跨项目隔离，不能只查前端按钮。

**整卡准出**　五入口核本人、岗位切换、暂停恢复及幂等。以同主允许、越权拒绝且零写入证明权限边界。09承担管理界面，08承担作品语义。 仅原五处及适用授权。缺Grant或资格继续拒绝，不能将拒绝当成功正例。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## 本卡施工速查

**动工边界**　原保留、继承或补证范围 GL-014 XWK-014 XWK-016。[按本卡筛准入](Sources.md#scope-filter)，后续明确授权仅覆盖对应动作；未列项也须核原限制。

先核下表对应的现有回执，仍有差额才动工。左列定位原范围、代码与验收，右列核设计增量、限制和明细。中列是重点用例，整卡准出仍覆盖全部适用项。按 [专业合同索引](Sources.md#contracts) 取对应条款。

| 工作包 | 核差动作与预期结果 | 设计与明细 |
|---|---|---|
| [WP-G1-01](#wp-g1-01-scope) · 授权 | 同主合法全序只追加一版。换异主、错修订、缺资格投稿均拒绝且零写入，留前后版本和请求结果。排序与正文语义归08。 | [权限 §14](../../../../specs/SECURITY_ACCESS_CONTRACT.md) · [API §13](../../../../specs/API_TOOL_CONTRACT.md) · [逐项验法](#wp-g1-01-delta) |
| [WP-G1-04](#wp-g1-04-scope) · 研究控制 | 本人暂停后从原检查点恢复一次，重复请求不重跑。异主读 events 应拒绝并带 private,no-store。对账未知请求后再决定是否续跑。 | [运行架构 §5—7](../../../../specs/SYSTEM_RUNTIME_ARCHITECTURE.md) · [阶段交接 §11.8.4](../../../../specs/data-production/MoHen_Data_Production_Protocol.md) · [逐项验法](#wp-g1-04-delta) |
| [WP-G7-02](#wp-g7-02-scope) · 岗位 | 核请求当前岗位及对象范围，切岗或撤权后重放旧请求不得写入。仅核获准证据，旁白与预览归08、用户管理归09，本卡只核适用授权。 | [权限 §12/14](../../../../specs/SECURITY_ACCESS_CONTRACT.md) · [逐项验法](#wp-g7-02-delta) |

**先核身份依赖**　按能力快照定位 STC06_BATCH01_PROD_VERIFY_20261222.json，对五入口逐一核主体、对象、版本、环境、代码与权限是否仍适用。可复用则引用，变化项用现有获准身份补验。若缺02才能提供的身份，完成本卡其余动作后记录受阻入口、缺少角色及所需正例，停在01按 README 处理依赖冲突。不可提前开02。卡末跨域动作只取授权切面，不在01实现页面、正文或管理业务。

## WP-G7-02 · REV-G7-02-01 至 06

**A18现行增量**：同卡末节 “A18 WP-G7-02 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g7-02-scope"></a>

**施工承接**　主核 3 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 仅核生产证据｜GL-014 XWK-014 XWK-016

**配合**　ADM-018 → [WP-G1G2-02](Batch-09.md#wp-g1g2-02-scope)，ADM-021 → [WP-G1G2-02](Batch-09.md#wp-g1g2-02-scope)，ADM-030 → [WP-G1G2-02](Batch-09.md#wp-g1g2-02-scope)。只交本包对应动作的证据。

**复用**　XWK-014 ← [WP-G6-01](Batch-10.md#wp-g6-01-scope)。共享证据按动作引用。

**原整改与关联范围**　GL-014 ADM-018 ADM-021 ADM-030 XWK-014 XWK-016

- 依据见 B3 AUTH-01@6756、SEC §12、§14。
- 定位 `apps/web/lib/guard.ts` → `apps/web/lib/session.ts` → `apps/web/lib/ownership.ts` → `apps/web/lib/admin-access-governance.ts`
- 搜索 `getAccessGovernance` L159。
- 仅核证。六项均为第6类待补生产证据。旧 roles[] 与真实 Principal、在职成员、治理授权和请求角色没有等价关系。逐动作核对授权来源，保留缺证项，不据此开六项改造。
- **验收**　同账户切换岗位不能继承上一请求权限。缺有效主体或范围立即拒绝，生产缺证补验，确有外部阻断按执行协议§5处置。
- [整改原件](../MAB_第五步第二阶段WP-G7-02_生产PrincipalAccountProjectMembershipGovernanceGrant与机器身份定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G7-02_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G1-01 · REV-G1-01-01

**A18现行增量**：同卡末节 “A18 WP-G1-01 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g1-01-scope"></a>

**施工承接**　共用工程保障。原复核 HOLD，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

**独立交付**　向08交付排序、预检与提交的对象级授权正反例。权限拒绝不证明正文或交付通过。

**配合**　STD-C07 → [WP-G1-08](Batch-08.md#wp-g1-08-scope)，STD-D01 → [WP-G1-08](Batch-08.md#wp-g1-08-scope)。只交本包对应动作的证据。

**原整改与关联范围**　STD-C07 STD-D01

- 依据见 B3 S-02@1375+6444/S-04@1395+6470、SEC §12、§14。
- 定位 `apps/web/app/api/studio/works/[id]/beat-order/route.ts` → `apps/web/app/api/studio/works/[id]/submissions/route.ts` → `apps/web/lib/studio-director.ts` → `apps/web/lib/publication.ts` → `apps/web/app/studio/StudioWorkbench.tsx`
- 搜索 `reorderBeats` L432、`submitWork` L1167。
- 原包级限制针对跨 Owner 风险。复用已加固守卫，补验排序与投稿默认路径，发现越权立即修复。服务端逐请求绑定作品、项目、修订、可信主体及该动作所需的 Owner、有效成员或专项 Grant。解除后才接 reorderBeats 与提交，预检按真实资格和权利显示缺项。
- **验收**　匿名、异主 Operator、撤权、错项目均拒绝且不写。合法全序只追加一次修订，缺项、重复或旧版本拒绝。无资格不能投稿。
- [整改原件](../MAB_第五步第二阶段WP-G1-01本阶段必做事项复核与第一批闭环报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G1-01_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G1-04 · REV-G1-04-01

**A18现行增量**：同卡末节 “A18 WP-G1-04 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g1-04-scope"></a>

**施工承接**　主核 2 项。原复核 HOLD，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 定点整改｜DLG-008 STD-008

**配合**　STD-R15 → [WP-G1-07](Batch-06.md#wp-g1-07-scope)。只交本包对应动作的证据。

**复用**　DLG-008 ← [WP-G7-05](Batch-02.md#wp-g7-05-scope)。共享证据按动作引用。

**原整改与关联范围**　STD-008 DLG-008 STD-R15

- 依据见 B3 S-03@1385+6457、§13.6.1、SEC §12。
- 定位 `apps/web/app/api/studio/research-tasks/[id]/status/route.ts` → `apps/web/app/api/studio/research-tasks/[id]/events/route.ts` → `apps/web/app/api/studio/research-tasks/[id]/resume/route.ts` → `apps/web/lib/studio-research.ts` → `apps/web/app/studio/StudioWorkbench.tsx`
- 搜索 `getTaskEvents` L867、`resumeResearchTask` L583。
- 04 的直接依赖。复用已收紧的本人访问与缓存策略，查清每个端点实际覆盖，补齐缺口。status/events/resume 逐层校验 Task→Project→主体，查询也带范围，私有响应 private, no-store。将用户 PAUSE/STOP 与系统 HOLD 分离，接真实事件及 D00—D05 失败节点。 以真实任务验证同主合法续接、异主与撤权拒绝、失联恢复和重试不重复执行。无有效对象授权不得开放，不能以旧包级限制停止接线。
- **验收**　异主看不到状态、事件、快照且不可恢复。合法暂停从原检查点恢复一次，STOP 保留历史且不可续跑。费用或回执未知先对账，禁止重复执行。
- [整改原件](../MAB_第五步第二阶段WP-G1-04本阶段必做事项复核与第四批闭环报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G1-04_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-01、R-02、R-03、R-10。

## A18审计后现行工程定点依据（W6b；原卡承接增量）

本节承接唯一综合审计§12.14—12.15及原308策略表a18_现行字段，原WP/主责/顺序、已验正证与准入纪律不变。下列精确单元按原责任落位，每ID仅此一主记录，其余为配合/共享、保留或检验，不是新施工计划或根因计数。若有冲突，仅按现行正式专业合同、A17收窄、真实差额核定。先看本卡直接适用段和原角色/授权。原旧实现状态只作形成时证据。

<a id="wp-g1-01-delta"></a>

### A18 WP-G1-01 定点工程依据

**现行主核：0项。** 原独立共用保障，非零义务。 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W1b SECURITY §12/14；W2b2精确Work/Revision/排序/预检/投稿。保持原跨Owner拒绝/真实资格与actor，合法命令只允许原已准入；向08交实际低权正反例，0主核不免独立保障。

[回到 WP-G1-01 施工范围与验收](#wp-g1-01-scope) · [统一准出](README.md#card-close)

<a id="wp-g1-04-delta"></a>

### A18 WP-G1-04 定点工程依据

**现行主核：2项。** DLG-008 STD-008 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W1a SAD Lease，W2a真实阶段交接、W3a TaskReceipt。原暂停/停止/恢复和独立身份已有正证不重写；复用真实状态/事件/Checkpoint、未知对账及受控动作，先完成04所依赖本卡范围。

<details>
<summary>展开 WP-G1-04 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接3条；不是3个新工程任务）**：

- **RC-SHARED-04**（原E2；配合WP-G4-04）：Events具体异主拒绝分支缺private,no-store响应头；验法：异主响应正确拒绝且private/no-store；未证泄露，不扩至全API；与通知401不同。
- **WP-G1-04-S6-01**（原D2/E3待分）：DLG008逐研究阶段失败回退、补料、同Root恢复责任未独立覆盖；验法：明确阶段边界及状态保持、补料后重算与恢复；不以pause代替；A17 E3/E5现行设计已明；撤整体D候选：已明确Run/Stage/Gate/责任/缺失依赖、补正/恢复条件与真实Receipt；用户暂停停止正证保留。DLG007跨阶段物理 handoff单独D，不重写DLG008规则；现行A17 §11.6.5/独立候选裁定；现有权威不重复 / A17撤整体D候选；已有Run/Stage/Gate/失败/恢复义务，原WP G1-04 定点E3/E5，W2a跨阶段补充不重做DLG008。
- **S01-FINAL-10**（原CORRECTION；配合WP-G7-02/WP-G1-05）：STD008 S03/G1-04、R05 M5-02；009/010第7类；验法：保留既定边/候选。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：RC-REVIEW-23.a→WP-G4-04；RC-REVIEW-23.b→WP-G4-04；MOH-014-S6-01→WP-G4-04；G04-FINAL-04.a→WP-G4-04；MOH-012-S6-01→WP-G4-04；RC-REVIEW-24→WP-G4-04；RC-REVIEW-38→WP-G4-04；G05-FINAL-04→WP-G4-04；DLG-007-S6-01→WP-G7-05；KNO-007-S6-01→WP-G4-04；STD-R15-S6-01→WP-G1-07。

</details>

[回到 WP-G1-04 施工范围与验收](#wp-g1-04-scope) · [统一准出](README.md#card-close)

<a id="wp-g7-02-delta"></a>

### A18 WP-G7-02 定点工程依据

**现行主核：3项。** GL-014 XWK-014 XWK-016 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W1b SECURITY §12/14，基础Principal/Account/Role已证保留；对象级身份/具名范围/撤销和实际角色证据，G1-01/G4-05/G1G2-02各消费，不授真实策略/配置。

<details>
<summary>展开 WP-G7-02 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接14条；不是14个新工程任务）**：

- **RC-SHARED-05.a**（原E2；配合WP-G1-08/WP-G1G2-02）：通用Operator布尔标签替代具名对象动作许可；restore/rewrite等具体入口不全；验法：逐实际允许路径精确actor/对象/范围/动作及当前授权，越权零写入；Owner-only已修保留。
- **RC-SHARED-05.b**（原E5/HOLD；配合WP-G5-04）：具名Grant正向路径未证；EXP Owner-only并未走shortcut；验法：明确政策授权后逐动作正反，不制造Grant或假称现有EXP越权。
- **WP-G7-02-S6-01**（原D2/E2待分）：请求作用域active role与聚合角色的边界未闭合，ownerOnly=false不等价具名许可；验法：分清请求角色、对象许可及跨角色拒绝，不模拟第二主体证实；A17 E2明确逐请求范围；D2仅请求角色选择语义若确有缺：活跃主体、项目、对象、动作、用途、期限及具名Grant已有规定，通用operator bypass明确E；不凭单人多角色推必须新角色切换UI。仅未明请求级有效岗位选择/审计实现映射补D；现行W1b §12.4 / SECURITY §12.1.1/12.2.1/14.4 / 具体身份审批/请求范围技术机制已补；真实Approver/Grant策略未签，不构成新施工授权。
- **WP-G7-02-S6-IND-02**（原E2）：invite发放和Grant/Membership撤回仍由全局operator/reviewer放行，缺具名GrantIssuer权限；合法Owner审批正证保留；验法：以同一项目逐项测邀请、Grant 撤回和 Membership 撤回。只具全局 Operator/Reviewer 的异主拒绝且授权记录不变。Owner 按原边界办理，受托人须逐动作命中 SECURITY §14 的具名权限及期限，GrantIssuer 不自动取得成员管理权。01核守卫，09核治理入口。
- **XWK-014-S6-01**（原E2/E5及历史准入）：E2/E5及历史准入；验法：AUTH-01/AUTH-02直接、S-02依赖；逐入口可信Account/Principal/Project/对象@Revision/Grant/用途、权利资格重验，完整正负权限矩阵；维持第6类生产证据HOLD，不虚构权限。
- **XWK-016-S6-01**（原E2/E5及历史准入）：E2/E5及历史准入；验法：尊重同一自然人多身份及自审等专业门，按Session/Principal/Grant、项目动作范围、撤权和依法独立角色隔离，实证跨域授权/拒绝；不造第二人或资格。
- **A-04-FR2.a**（原E2）：projects列表缺可信token及Owner/Membership谓词；验法：逐请求可信actor、精确可授权project谓词、无权0数据；44行非已证泄露。
- **RC-REVIEW-18.a**（原E2/E5候选）：Principal/Account现存未验证或未映射关系、Membership/GovernanceGrant授权生命周期不全；验法：按正式主体精确绑定对象/具名范围、发起/激活/撤回/期限；无Grant不能制造数据；独立具体工程偏差按子项；A17 E2/E5明确对象；D只ProductLevel另项：Principal/Account现有基础与真实Grant/Membership样本0分别，已有具名生命周期规则；不新增第二主体或将未发生当缺陷；实际受控正例后验。
- **WP-G7-02-S6-IND-04**（原E2）：有效机器Credential所指ReviewerBinding已失效，过期记录仍active/unrevoked；实际链无有效绑定，不推已发生越权；验法：保持凭据有效，分别让绑定过期、被撤回或对象不符，均不得签发决定。用另一有效且具资格绑定作对照，留绑定版本和拒绝回执，不改生产授权造样本。
- **GL-014-S6-01**（原TRACE）：TRACE；验法：原正式能力ID关系追溯或明确保留，不制造历史映射，不新增工程任务。
- **S02-FINAL-01**（原POS；配合WP-G1-05）：Owner过滤项目及RLS源码证据局部成立；验法：不推生产角色、全路由隔离。
- **S02-FINAL-02**（原E5）：项目匿名/异主/失效撤权/disabled与切换真实反例未验；验法：真实授权角色矩阵及零写入反例；不假造Membership。
- **S02-FINAL-07**（原CORRECTION；配合WP-G1-05）：PG SET membership非用户ProjectMembership；验法：不得混同。
- **X03-FINAL-01**（原POS）：Owner-only应用控制已见，未证明DB角色；验法：继承应用层 Owner-only 拒绝样本，02独立验证实际低权角色与 RLS，不能由前者推断后者。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：S02-FINAL-03→WP-G1-05；G03-FINAL-03→WP-G4-05；P-02-FR1→WP-G6-01；P-02-FR4.b→WP-G6-01；MOH-005-S6-03→WP-G6-02；MOH-005-S6-04→WP-G6-02；A-03-finding-3→WP-G1G2-02；A-03-finding-4→WP-G1G2-02；G05-FINAL-07→WP-G4-04；G04-FINAL-08→WP-G4-04；S01-FINAL-09→WP-G1-03；S01-FINAL-10→WP-G1-04；S02-FINAL-08→WP-G1-03；S02-FINAL-09→WP-G1-05；S03-FINAL-01→WP-G1-03；S03-FINAL-09→WP-G1-03。

**API原逐ID核验入口**（同一服务只做一次；源handler兼容、真实角色/对象/负例；未准入不运行）：
- API-008 GET /api/admin/session（P/E5）：fresh operator会话，不证明具体Grant；AUTH-01/XWK-016；Principal/岗位/动作；原动作 API-008→FA-051-02。 [查路由](../../../../apps/web/app/api/admin/session/route.ts)
- API-011 GET /api/admin/users（P/E5）：listAccounts不接分页筛选，账号分类保留；A-04/AUTH-01；个人字段最小化及分页；原动作 API-011→FA-060-01。 [查路由](../../../../apps/web/app/api/admin/users/route.ts)
- API-032 GET /api/session/me（P/E5）：动态角色/account_status；env-admin兼容身份非真实Owner；AUTH-01/GL-010，失效和依赖错误；原动作 API-032→FA-001-02。 [查路由](../../../../apps/web/app/api/session/me/route.ts)
- API-034 GET /api/studio/director-plans/:id（P/E2_CANDIDATE）：generic guard含operator例外，读导演方案；S-04/AUTH-02；可信Owner/Grant和版本，不推泄露；原动作 API-034→FA-017-02。 [查路由](../../../../apps/web/app/api/studio/director-plans/[id]/route.ts)
- API-038 GET /api/studio/research-tasks/:id/stages/:stage（P/E2_CANDIDATE）：generic guard+getTaskStageEvents(id,stage)，待核具体权限及stage；S-03/AUTH-02；中间产物和范围；原动作 API-038→FA-016-02。 [查路由](../../../../apps/web/app/api/studio/research-tasks/[id]/stages/[stage]/route.ts)
- API-047 POST /api/admin/acl（P/E5）：fresh Session，UUID、角色，DB kad1_change_account；实际DB状态证据独立；AUTH-01/02/ADM；禁自改/末位/撤权；原动作 API-047→FA-059-01。 [查路由](../../../../apps/web/app/api/admin/acl/route.ts)
- API-057 POST /api/admin/users/:id/status（P/E5）：Session、UUID/status、DB kad1_change_account，失败状态分列；AUTH-01/ADM；真实会话撤权/禁自改；原动作 API-057→FA-060-02。 [查路由](../../../../apps/web/app/api/admin/users/[id]/status/route.ts)
- API-073 POST /api/studio/works/:id/narration（E2_CANDIDATE/E5）：narration严格expected revision/CAS；generic guard未向reviseBeat传actor；S-04/AUTH-02；具体作品Owner；原动作 API-073→FA-026-01。 [查路由](../../../../apps/web/app/api/studio/works/[id]/narration/route.ts)
- API-075 POST /api/studio/works/:id/preview（E2_CANDIDATE）：generic guard后最新rev preview content，无明确版本参数；S-04/AUTH-02；精确冻结版本及Owner；原动作 API-075→FA-023-01。 [查路由](../../../../apps/web/app/api/studio/works/[id]/preview/route.ts)

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-001-02 打开角色菜单并切换工作身份 [P/E5]：AUTH-01/GL-010/XWK-016；真实岗位授权重核；关联API-032。
- FA-016-02 查看某节点中间结果及补证 [P/E3]：S-03/M5-01/AST-003/004、API038；关联API-038。
- FA-017-02 展开某方案的详细说明 [P/E3]：AST-009/S-04/API034；关联API-034。
- FA-023-01 实时预览作品生成的真实结果 [P/E2_CANDIDATE]：S-04/AST-011/API075；关联API-075。
- FA-026-01 编辑某段旁白脚本 [P/E2_CANDIDATE]：API073/S-04/AST-011；关联API-073。
- FA-051-02 查看当前身份权限范围 [P/E5]：G-03/AUTH-01/XWK-016；关联API-008。
- FA-059-01 设置运营权限角色 [P/E5]：AUTH-01/02/API047；关联API-047。
- FA-060-01 分页筛选用户 [P/E3]：A-04/API011；关联API-011。
- FA-060-02 禁用账户并撤销会话 [P/E5]：AUTH-01/API057；关联API-057。
- FA-X-012 右舞台旁白字数与编辑状态提示 [P/E5]：S-04/API073/078；关联API-073。

</details>

[回到 WP-G7-02 施工范围与验收](#wp-g7-02-scope) · [统一准出](README.md#card-close)
