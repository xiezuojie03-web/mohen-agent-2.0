# 08｜作品正文、修订与选材

STC-03。基于 07 的方案及 06 的权利快照。02 的来源与权限未证时不得改历史数据。正文读取供 09、16 复用。STD-C06 只作权利依赖，函数权限由 02 核证。

**本卡依赖**　依赖07方案、06权利与02函数权限。编辑与历史回归可独立。

**主责能力（23）**　AST-010 AST-011 AST-012 AST-015 STD-009 STD-C05 STD-C06 STD-C07 STD-C08 STD-C09 STD-C10 STD-C11 STD-C12 STD-C13 STD-C14 STD-D01 STD-D02 STD-D03 STD-D04 STD-D05 STD-D06 STD-D08 XWK-020

**[已有实现与余项](README.md#reuse)**　继承主项目重开、改稿、第14版恢复、并发保护、预检和投稿拒绝。media-selection POST仍返回503 HOLD，先核权利条件与逐项选材，409不作投稿成功。

**整卡准出**　验证正文唯一来源、素材、口述改稿、采纳拒绝、差异、CAS、新版恢复、重开续作及交付预检、选版、受控提交、失败返工及交付后续研。01核写权限，09受理精确快照，16只读发布版。 正文与资格封套分离。缺导演来源、权利、资格或版本冲突必须拒绝且不覆盖。未绑定历史保持隔离。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

- **真实重开续作（07/08）。** 从服务端恢复原委托、研究快照、U2 选案及 adoptedPlanId、分镜、正文与精确版本，检查 hasWorkDraft 与快照一致性。禁止空计划占位或自动确认。关闭重开→原版无改动确认不增版→自然语言修改→新修订→过期写入409不覆盖→恢复成新版本→重验材料及 U3/U4。实测提交失败页面缺项、重试与回读，不以 API 或另一探针替代。

## 本卡施工速查

**动工边界**　原 A 线设计范围 STD-D06 STD-C09 STD-D08。原保留、继承或补证范围 STD-C11 STD-009 AST-012。[按本卡筛准入](Sources.md#scope-filter)，后续明确授权仅覆盖对应动作；未列项也须核原限制。

**版本读路径按 API §13.1 核差**　列表与面板已经有 GET，仅补差额。单修订 GET 与同路径 POST 分测。保存、回退、投稿均记录实际版本，不用最新草稿代替已提交版；U4 成功后向09交 work、revision、submission 与冻结快照引用。

先核下表对应的现有回执，仍有差额才动工。左列定位原范围、代码与验收，右列核设计增量、限制和明细。中列是重点用例，整卡准出仍覆盖全部适用项。按 [专业合同索引](Sources.md#contracts) 取对应条款。

| 工作包 | 核差动作与预期结果 | 设计与明细 |
|---|---|---|
| [WP-G1-08](#wp-g1-08-scope) · 正文 | 核旁白编辑、预览、版本差异及 CAS，旧版本拒写。按 API §13.1 分测列表、单版和面板。保存 U3 后重开，预检并以选定版 U4 投稿，留冻结快照供09核对。 | [资产 §22](../../../../specs/KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT.md) · [API §13、13.1](../../../../specs/API_TOOL_CONTRACT.md) · [逐项验法](#wp-g1-08-delta) |
| [WP-G1-10](#wp-g1-10-scope) · 选材 | 合法资产绑定具体 Beat 和 Revision，撤权后重试不得选入或交付。留权利和预检结果，候选登记不能当真实媒体。 | [资产 §22](../../../../specs/KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT.md) · [API §13](../../../../specs/API_TOOL_CONTRACT.md) · [逐项验法](#wp-g1-10-delta) |

## WP-G1-08

**A18现行增量**：同卡末节 “A18 WP-G1-08 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g1-08-scope"></a>

**施工承接**　主核 20 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 继承核差｜STD-C13
- 核补充范围｜STD-C09 STD-D06 STD-D08
- 定点整改｜AST-011 AST-015 STD-C07 STD-C08 STD-C10 STD-C11 STD-C12 STD-C14 STD-D01 STD-D02 STD-D03 STD-D04 STD-D05 XWK-020
- 追溯不增项｜AST-012 STD-009

**复用**　STD-C07 ← [WP-G1-01](Batch-01.md#wp-g1-01-scope)，STD-D01 ← [WP-G1-01](Batch-01.md#wp-g1-01-scope)，STD-C11 ← [WP-G7-01](Batch-02.md#wp-g7-01-scope)、[WP-G7-03](Batch-02.md#wp-g7-03-scope)，STD-D04 ← [WP-G7-01](Batch-02.md#wp-g7-01-scope)、[WP-G7-03](Batch-02.md#wp-g7-03-scope)。共享证据按动作引用。

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- STD-C07 STD-C08 STD-C10 STD-C12 AST-011｜S-04，01核结构写权。对选定段落口述修改，比较精确版本，拒绝不改正文，采纳只增一版，冲突不得覆盖。02核函数权限。
- STD-009 STD-C14 STD-D08 AST-012 AST-015 XWK-020｜S-03/04，分离研究与作品输出。续研不回写旧稿，引用快照锁定来源与版本。变更后重验受影响依赖，不按标题猜配。
- STD-D01 STD-D02 STD-D03 STD-D04 STD-D05 STD-D06｜S-04/C-04，01核投稿鉴权，02核函数权限，09接精确快照。核选版、预检、阻断提示、退回补改、重提与回执。预检通过不能替代发布资格。

**原整改与关联范围**　STD-C09 STD-C13 STD-C11

- 依据见 B3 S-04@1395+6470、§11.5.10。
- 定位 `apps/web/app/api/studio/works/[id]/revisions/route.ts` → `apps/web/app/api/studio/works/[id]/revisions/[rev]/route.ts` → `apps/web/app/api/studio/works/[id]/restore/route.ts` → `apps/web/lib/studio-director.ts` → `apps/web/lib/publication.ts` → `apps/web/lib/studio-formal-qualification.ts` → `apps/web/lib/formal-publication-chain.ts`
- 搜索 `forkWorkRevision` L636、`commitWorkRevision` L221。
- publication.work_revisions 为正文，studio.work_revisions 仅为资格封套。按 Work/Project/Owner/formal_revision_id 精确绑定，补历史读取、双版本语义比较及 forkWorkRevision 恢复。
- **验收**　恢复通过 CAS 新增版本并重新走资格，旧版不可变，冲突不覆盖。5条 unbound 保持隔离，禁止按时间或标题猜配、回填或消费。
- [整改原件](../MAB_第五步第二阶段WP-G1-08_WorkRevision正文真源生产历史映射与WATCH读取交叉追溯补充报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G1-08_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G1-10

**A18现行增量**：同卡末节 “A18 WP-G1-10 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g1-10-scope"></a>

**施工承接**　主核 3 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 定点整改｜AST-010 STD-C05 STD-C06

**复用**　STD-C06 ← [WP-G7-01](Batch-02.md#wp-g7-01-scope)、[WP-G7-03](Batch-02.md#wp-g7-03-scope)。共享证据按动作引用。

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- AST-010｜S-04，逐分镜核媒体资产版本、用途权利和替换记录。候选不得当作已选，缺许可保留拒绝并验证无写入。

**原整改与关联范围**　STD-C05 STD-C06

- 依据见 B3 S-04@1395+6470、M5-03@1406+6743。
- 定位 `apps/web/app/api/studio/works/[id]/media-candidates/route.ts` → `apps/web/app/api/studio/works/[id]/media-selection/route.ts` → `apps/web/lib/studio-director.ts` → `packages/data-access/src/studio-asset-repository.mjs` → `packages/data-access/src/rights-actions.mjs` → `tests/unit/studio-media-boundary.test.ts`
- 搜索 `selectMediaCandidates` L348。
- 补候选来源、分镜与精确媒资版本绑定，复用 media_selection 资产及动作权利。当前选择入口 503/HOLD 必须保留到依赖满足。
- **验收**　验证多分镜互不覆盖、重试幂等、无权或已撤权拒绝、变更后新修订可追。不可用时不得展示已选成功。
- [整改原件](../MAB_第五步第二阶段WP-G1-10_视觉叙事与MediaSelection共享对象定点整改依据报告_20261219_V1.0.md) · [独立复核](../MAB_第五步第三阶段_WP-G1-10_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-03、R-04、R-05。

## A18审计后现行工程定点依据（W6b；原卡承接增量）

本节承接唯一综合审计§12.14—12.15及原308策略表a18_现行字段，原WP/主责/顺序、已验正证与准入纪律不变。下列精确单元按原责任落位，每ID仅此一主记录，其余为配合/共享、保留或检验，不是新施工计划或根因计数。若有冲突，仅按现行正式专业合同、A17收窄、真实差额核定。先看本卡直接适用段和原角色/授权。原旧实现状态只作形成时证据。

<a id="wp-g1-08-delta"></a>

### A18 WP-G1-08 定点工程依据

**现行主核：20项。** STD-C08 STD-C10 STD-C12 STD-C14 STD-D02 STD-D03 STD-D05 STD-C07 STD-C11 STD-D01 STD-D04 STD-D06 STD-009 STD-C09 STD-C13 STD-D08 AST-012 AST-011 AST-015 XWK-020 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W2b2 API §13／KALC §22精确版本、API044 GET与079 fork映射、独立预检/投稿回执、再研究；保护原正证及已明CAS，旧operator缺陷按01安全守卫，不重复版本系统。

<details>
<summary>展开 WP-G1-08 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接20条；不是20个新工程任务）**：

- **AST-015-S6-01**（原E1/E3/E5）：E1/E3/E5；验法：以现有引用/依赖精确版本，显示受影响作品，逐对象阻断/回执，撤回作品不删研究且合法不受影响资产保留；现行W2b1 §12.6 / AGENT_PRO KAD6.3 / P5 §9.6—9.7 / W/A/P真实method/job/input/output与目标consumer、P08精确闭包；旧候选与真实运行/权限依然各自HOLD。
- **XWK-020-S6-01**（原E1/E3/E5）：E1/E3/E5；验法：依KALC/M5-01同源精确依赖、先阻断再按授权重审、合法未受影响分支保留；逐工作面重查版本/权利/资格，禁止盲回填及重造谱系。
- **RC-SHARED-11**（原D2/D3）：STD-D06投稿后精确修订状态机及回读合同未全；验法：明确投稿→审核/退回/发布/撤回的唯一状态来源、修订/回执/权限、刷新恢复与失败；不单建Studio发布真源；现行W2b2 §12.7 / H1H2H3 §5 / KALC §22 / API §13 / 阶段判断、导演/媒体、精确版本/预检/投稿/续研按新合同；旧实际媒体/专业门未解除。
- **STD-D05-S6-01**（原E1/E3；配合WP-G1G2-02）：E1/E3；验法：同Work精确被退回Revision/快照/Decision、理由、合法新Revision或补证及重提回执，保留旧决定和版本、不覆盖、不解Gate。
- **STD-D08-S6-01**（原D2/D3/E3候选）：D2/D3/E3候选；验法：明确何种合法继续/新Root、精确来源修订/快照/Decision/权利与回执，用户明确动作、历史不覆盖；仅对已批准具体字段工程补齐；A17 D2/D3具体交付后续作对象；E按现有：已经规定交付返回创作/研究，需补同任务补证与已交付版派生新研究的来源Revision/Submission/Decision/Reopen身份/授权与回执区分；不默认新Root；现行W2b2 §12.7 / H1H2H3 §5 / KALC §22 / API §13 / 阶段判断、导演/媒体、精确版本/预检/投稿/续研按新合同；旧实际媒体/专业门未解除。
- **C-04-FR1.a**（原HOLD）：STD-D07 A线设计与授权限制，非STD-D06同一问题；验法：仍按原A线授权及正式合同，不以D06状态补齐开启D07。
- **RC-REVIEW-20**（原E3）：WATCH/Admin若消费Studio封套正文而非Publication唯一正文，精确关联/分工错误；验法：同精确formal_revision_id读取唯一正文，缺绑定/错版失败关闭；不合并发布状态候选。
- **AST-011-S6-01**（原E3/E5）：E3/E5；验法：复用现有唯一正文和版本接口，精确绑定合法Studio封套/对象版本/来源权利，恢复/历史/CAS以及投稿与公开资格分别验收。
- **WP-G1-08-S6-IND-03**（原POS）：Revision history GET已具Owner守门并读取唯一Publication正文，旧缺GET作废；验法：本人读取历史清单并逐版比对 Publication 正文，异主拒读。该结果只覆盖 history GET；API-044 单版 GET 另验，禁止重复建历史路由。
- **S04-F02.a**（原E2候选）：restore/rewrite服务自身actor校验与入口guard分别核；验法：源服务逐请求Owner/精确对象和版本独立负例；不推越权，确认服务级具体差额后工程整改；A17 E2静态候选（服务/调用方各守门）：ownerOnly=false不能证明真实泄露，源服务Actor参数及明确所有调用方需校验；以现行逐对象授权而不是角色标签定点整改。
- **STD-C10-S6-01**（原E3/D3候选）：E3/D3候选；验法：同proposal/target精确版本，采纳/拒绝结果、合法Fork与状态回读，按既有合同记录；无批准不增表或派新WP；A17 E3明确accept/reject/CAS；D3候选具体暂缓/理由：精确WorkRevision上用户采纳/拒绝与实际结果映射归E；暂缓、调整、理由是否适用需不混同一般Agent建议流程；不另建版本真源；现行W2b2 §12.7 / H1H2H3 §5 / KALC §22 / API §13 / 阶段判断、导演/媒体、精确版本/预检/投稿/续研按新合同；旧实际媒体/专业门未解除。
- **S04-F03.a**（原E2）：保存/restore可缺expected_revision_no，破坏外部CAS约束；验法：严格版本参数、旧版409、并发仅一胜、保留用户草稿。
- **S04-F03.b**（原E2）：restore允许缺operation_id，未知回执幂等不完整；验法：同操作键同payload幂等、重试不重复创建修订，异参数拒绝。
- **STD-C07-S6-01**（原E1/E3）：E1/E3；验法：显式同精确Revision的章节/Beat顺序调整，保存为新Revision、CAS冲突保留草稿、证据/权利引用不移错；复用已批准接口，不强建reorder路由。
- **STD-C08-S6-01**（原E1/E3）：E1/E3；验法：选定精确Beat/Revision，明示意图/变更影响、保留旧版和未保存草稿、CAS，事实变化回认识；与C10决策记录分责。
- **STD-C12-S6-01**（原D3/E1候选）：D3/E1候选；验法：两版本精确ID/父版、变更与未变、依附证据/权利和发布影响，已批准义务先补，缺粒度定义单列A线；A17 E1/E3现行版本比较＋D3候选额外比较粒度：两精确Revision、内容和来源/权利比较已有；逐Beat差异及真实修改可回查；仅若确需发布影响对照的具体未知规则补设计；现行W2b2 §12.7 / H1H2H3 §5 / KALC §22 / API §13 / 阶段判断、导演/媒体、精确版本/预检/投稿/续研按新合同；旧实际媒体/专业门未解除。
- **STD-D03-S6-01**（原E1）：E1；验法：合法可提交精确Revision显式选择和冻结预览，旧/过期/不可提交版拒绝并显示原因，不绕过CAS/Gate。
- **STD-D01-S6-01**（原D3/E3候选）：D3/E3候选；验法：同精确Revision各项结果及可读原因、权利/资格变更使旧预检无效，服务端再次核验及失败回执；仅按批准对象/签名要求；A17 E3按既有预检与失败义务；D3候选承载：精确Revision、权利/G资格、内容变化重验与逐项原因定义明确；预检服务回执与结果绑定归E。独立签名PreflightSnapshot非已批准对象，不新建第二真源；现行W2b2 §12.7 / H1H2H3 §5 / KALC §22 / API §13 / 阶段判断、导演/媒体、精确版本/预检/投稿/续研按新合同；旧实际媒体/专业门未解除。
- **STD-D02-S6-01**（原E1）：E1；验法：同精确Revision返回机器原因/可操作解释、指向对应补证阶段、未知不报成功、HOLD不可前端解除。
- **AST-012-S6-01**（原E2/E3/E5）：E2/E3/E5；验法：按KALC §10/16/19冻结精确源对象/版本/locator及可回查权利资格，消费逐次重验及拒绝旧缓存；禁止另造快照正文；现行W2b2 §12.7 / H1H2H3 §5 / KALC §22 / API §13 / 阶段判断、导演/媒体、精确版本/预检/投稿/续研按新合同；旧实际媒体/专业门未解除。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：RC-SHARED-09→WP-G5-05；RC-SHARED-05.a→WP-G7-02；A-01-finding-4→WP-G1G2-02；A-02-finding-4.a→WP-G1G2-02；RC-REVIEW-19→WP-G1-03；KNO-011-S6-01→WP-G1-07。

**历史问题现行处置**（先读每行首句，原记录仅用于定位，不以旧状态开工）：
- MH-A06-E1-001 父项分解见 API §13.1，不重复施工。 原记录（仅追溯） · PARENT_NO_DUPLICATE：API043 GET存在、044 GET缺、X01 panel GET存在各自承接；父级不再派工；验收：三个子项分别核验并关闭；父级不重复计数；源RC-REVIEW-20.
- MH-A06-E1-002 补单版 GET 并回归原 POST。 原记录（仅追溯） · E1_CONFIRMED：当前精确Revision Route仍仅POST（已回读）；仅依已准入GET精确只读义务整改，无权错版拒绝；验收：GET按指定Work/Revision只读返回；Owner/跨用户/私有修订/资格负测通过；POST原行为不回归；源API-044.
- MH-A06-E1-003 沿已有 GET 核面板字段与授权，禁止再建入口。 原记录（仅追溯） · RECLASSIFIED_E2_E3_E5：X01 GET存在，不再建Route；实际以revision_no解析并Owner过滤，返回revision_id/panel/value，缺合同所指provenance/qualifications等须逐API确认；不推泄漏；验收：仅在API-X01设计仍有效并达到施工级准入后实现；验证精确修订、panel、权限、资格和撤权；源API-X01.
- MH-A06-E2-002 继承列表 GET，核分页、资格与记录一致性。 原记录（仅追溯） · E2_TRACKING_AND_E5：043 GET存在，CSV状态待定点修正及真实响应/资格，不能把整个接口标PASS；验收：CSV source evidence、implementation_status与当前源码一致；GET正反授权、资格、资源归属、运行验证通过；源API-043.
- MH-A13-D3-001 按资产 §22 核精确正式正文与封套引用，禁止第二正文。 原记录（仅追溯） · D3_ENVELOPE_MIRROR：KALC唯一Publication正文与Studio封套已明；审批封套与精确正文边界/触发/失败/状态与消费投影逐字段差额收敛，不能改造第二正文；验收：明确唯一正文真源、review envelope、同步触发、补偿、版本校验、读路径和撤权行为；源RC-REVIEW-20/WP-G1-02-S6-02/RC-SHARED-09.
- MH-A13-E2-001 撤回默认双写故障判断，仅按同版实际指针核差。 原记录（仅追溯） · WITHDRAWN_UNCONDITIONAL_E2_D3_CANDIDATE：§10.6.362明确撤回“两Schema物理status同步”主张；指针是发布真源，修订不可变。保留独立发布生命周期消费投影候选，Studio投稿/决定回读缺口与正文读取分别；验收：当前生产指针与两Schema状态重新核验；发布、撤回、重发和失败补偿后各状态一致；源RC-SHARED-11/RC-REVIEW-20.
- MH-A13-E2-002 08交同版字段对照，09及16验证各自读取端。 原记录（仅追溯） · E2_E3_READ_PATH：同正文、封套的字段和消费条件原已定位，不推今日双写或实际泄露；精确读取资格与版本绑定分别责任；验收：对同一revision逐字段比较权威正文与辅助字段；证明WATCH正文只来自唯一真源，辅助字段不形成第二正文真源；源RC-REVIEW-20/RC-SHARED-02.

**API原逐ID核验入口**（同一服务只做一次；源handler兼容、真实角色/对象/负例；未准入不运行）：
- API-043 GET /api/studio/works/:id/revisions（E2_CORRECTION/E5）：GET存在，额外Owner SQL，旧METHOD_MISSING陈旧；A17 事实纠偏/E5：真实GET在同文件有额外Owned SQL、limit50、no-store，保留POST；旧METHOD_MISSING撤销；具体历史资格/调用正反待验，不用该列表冒充任意单版完整GET；原动作 API-043→FA-020-01。 [查路由](../../../../apps/web/app/api/studio/works/[id]/revisions/route.ts)
- API-044 GET /api/studio/works/:id/revisions/:rev（E1）：当前仅POST，K3明确应有GET精确单修订，不能复制POST负载；A17 E1：同路径唯POST；API_TOOL明确GET精确不可变Revision和Owner/失效拒绝。API043 limit50列表非完整精确接口，复用正文读服务不造同义真源；原动作 API-044→FA-020-02。 [查路由](../../../../apps/web/app/api/studio/works/[id]/revisions/[rev]/route.ts)
- API-070 POST /api/studio/works/:id/beat-order（CORRECTED/E5）：ownerOnly+session.uid，CAS排序；旧operator旁路已收紧；S-04/AST-011；复用局部；原动作 API-070→FA-025-02。 [查路由](../../../../apps/web/app/api/studio/works/[id]/beat-order/route.ts)
- API-071 POST /api/studio/works/:id/fork（E2_CANDIDATE/E5）：fork支持源版本/幂等/CAS但可选，generic guard，未传可信actor；S-04/AST-011；明确Owner/Grant与版本；原动作 API-071→FA-038-01。 [查路由](../../../../apps/web/app/api/studio/works/[id]/fork/route.ts)
- API-076 POST /api/studio/works/:id/restore（E2_CANDIDATE/E5）：restore复用fork，可选source/version/operation；generic guard；已证局部保留；S-04/AST-011；精确CAS/owner与幂等；原动作 API-076→FA-028-02。 [查路由](../../../../apps/web/app/api/studio/works/[id]/restore/route.ts)
- API-077 POST /api/studio/works/:id/revisions（P/E2_CANDIDATE）：POST commitWorkRevision与GET共路径，generic guard、CAS；源/Actor逐义务核；S-04/AST-011；真实版本提交与拒绝；原动作 API-077→FA-028-01。 [查路由](../../../../apps/web/app/api/studio/works/[id]/revisions/route.ts)
- API-078 POST /api/studio/works/:id/rewrite-beat（P/E2_CANDIDATE）：rewrite-beat CAS+diff，generic guard；结构patch不等自然语言确认链；S-04/MOH-011；既有CAS与可信Actor；原动作 API-078→FA-021-01。 [查路由](../../../../apps/web/app/api/studio/works/[id]/rewrite-beat/route.ts)
- API-079 POST /api/studio/works/:id/rewrite-decisions（E3）：reject调用forkWorkRevision(id)无上一版/CAS/operation，函数返回对象却当revisionId（ok:false也truthy）；accept无独立决策；A17 E3/E2明确：reject未指定source，forkWorkRevision默认latest，实际复制当前拟放弃版而非明确上一版；无CAS/operation且将返回ForkRevisionResult对象塞revision_id、ok:false仍truthy→200。accept kept未形成精确用户决定；工程修现有真源/Ops，不新建版本；原动作 API-079→FA-021-02。 [查路由](../../../../apps/web/app/api/studio/works/[id]/rewrite-decisions/route.ts)
- API-080 POST /api/studio/works/:id/submissions（P/E5）：ownerOnly+submitOwnedWork精确Revision；正式submit非公开；S-04/C-04/GAT-006；同一合法作品；原动作 API-080→FA-022-01/FA-038-02。 [查路由](../../../../apps/web/app/api/studio/works/[id]/submissions/route.ts)
- API-X01 GET /api/studio/works/:id/revisions/:rev/panels/:panel（E2_E3）：GET现存，Owner join、按revision_no；返回id/panel/value，需核资格/provenance及版本语义；A17 E2/E3精确差额：GET现存，Own join+revision_no、savedPanel只返回价值及Revision，不伪造历史；资格/来源实际readmodel recheck及失败状态缺证，保留精确字段/权限合同与兼容；原动作 API-X01→FA-X-007/FA-X-008/FA-X-009/FA-X-010。 [查路由](../../../../apps/web/app/api/studio/works/[id]/revisions/[rev]/panels/[panel]/route.ts)

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-020-01 查看作品版本历史与差异 [P/E5]：AST-011/STD-D03/S-04，历史与真实资格；关联API-043。
- FA-020-02 选择某历史版本只读预览 [E1]：MH-A06-E1-002/API044/STD-D03；关联API-044。
- FA-021-01 自然语言指定局部改稿 [P/E3]：MOH-011/STD-C/S-04、API078；关联API-078。
- FA-021-02 采纳或放弃局部改稿 [E3]：API079/MOH-011/S-04；关联API-079。
- FA-022-01 完成提交审核 [P/HOLD]：AST-011/STD-D/C-04/API080；关联API-080。
- FA-025-01 点击分镜章节定位 [P/E5]：S-04/M5-03；使用合法版本。
- FA-025-02 管理分镜章节顺序 [CORRECTED/P/E5]：AST-011/S-04/API070；关联API-070。
- FA-028-01 自动保存工作状态 [P/E5]：体验§5.2、S-04/AST-011；未持久化真实展示；关联API-077。
- FA-028-02 撤销到历史修订的新草稿 [P/E2_CANDIDATE]：API076/AST-011；不改历史；关联API-076。
- FA-038-01 从已发布修订开新草稿 [SCOPE/P]：S-04/API071/AUTH-02；关联API-071。
- FA-038-02 新草稿再次投稿发布 [P/HOLD]：C-04/GAT-006/AST-011；关联API-080。
- FA-X-007 右作品舞台故事结构选项卡 [E2_E3]：API-X01/S-04；关联API-X01。
- FA-X-008 右作品舞台画面风格选项卡 [E2_E3]：API-X01/AST-010；关联API-X01。
- FA-X-009 右作品舞台配音旁白选项卡 [E2_E3/SCOPE]：S-04/API-X01；关联API-X01。
- FA-X-010 右作品舞台背景音乐选项卡 [E2_E3/SCOPE]：S-04/API-X01；关联API-X01。

</details>

[回到 WP-G1-08 施工范围与验收](#wp-g1-08-scope) · [统一准出](README.md#card-close)

<a id="wp-g1-10-delta"></a>

### A18 WP-G1-10 定点工程依据

**现行主核：3项。** STD-C05 STD-C06 AST-010 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W2b2 MediaCandidate真实身份/逐动作权益、具体Beat+Revision绑定、合法选择/补证与退路；注册候选与实际媒体不同，现有503保持直到真实准入，禁止外发Provider及随机图。

<details>
<summary>展开 WP-G1-10 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接6条；不是6个新工程任务）**：

- **M5-03-finding-2.b**（原E5；配合WP-G1-02）：异材料/局部修改复现及H3四类实际验证未齐；验法：同快照按四类适用性真实试验、组件反例/修改/精确版本；不新增Gate。
- **RC-REVIEW-22**（原D1/D2 HOLD）：Studio合法媒资选择/补证/替代和精确分镜/Revision绑定施工规则未齐；验法：明确槽位、权利不足处置/替代、来源/Revision/权利及失败验收；503正确，不作E；现行W2b2 §12.7 / H1H2H3 §5 / KALC §22 / API §13 / 阶段判断、导演/媒体、精确版本/预检/投稿/续研按新合同；旧实际媒体/专业门未解除。
- **WP-G1-10-S6-IND-01**（原E1）：候选媒体列表丢弃HOLD状态/原因及逐项可行动权利，误导可选；验法：给同一节拍一项可选、一项 HOLD，逐项显示原因与允许动作。受限项不可提交选择，可补证、替代或返回；刷新后仍受限。
- **WP-G1-10-S6-IND-02**（原E3）：媒体候选缺Asset/Revision/Source精确引用与Work/Beat当前权利绑定；验法：提交带 Asset、Revision、Source、Work、Beat 的合法候选后读回同一绑定。逐个替换错版、异作品、异节拍及撤权来源，应拒绝且原选择不变。
- **WP-G1-10-S6-IND-04**（原E1）：创作预览仅beats[0]，其余节拍独立媒资权利/选择视图缺失；验法：至少两段节拍各选不同资产，切段再刷新应各自恢复。仅撤第二段权利，第二段禁用并提示原因，第一段仍可读。
- **AST-010-S6-01**（原E3/E5）：E3/E5；验法：复用原媒资对象/权利账本与精确WorkRevision；有合法样本才验收选取/替换/回执、期限/撤权/错版阻断，合法未受影响分面不误撤；禁止第二正文/store。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：M5-03-finding-2.a→WP-G1-02；M5-03-finding-3.a→WP-G1-02；M5-03-finding-3.b→WP-G1-02；M5-03-finding-4→WP-G1-02。

**历史45范围指针**（撤回/父项/候选不重复派工）：
- MH-A05-E1-001 父项撤回，不把受控拒绝改为强制放行。 原记录（仅追溯） · WITHDRAWN_PARENT：撤回整体未实现推断。媒体503与WATCH DEFER为正确失败关闭；已确认技术差额另见精确记录，实施须有准入；验收：只有在明确设计准入后，证明某个具体动作仍未实现，才新建独立E类ID；DEFER解除前不派工程施工；源RC-REVIEW-22/MOH-011-S6-01/RC-REVIEW-28.a/RC-REVIEW-29.a/RC-SHARED-08.
- MH-A09-D1-001 依资产 §22 核用户补证、替代、返回及状态恢复。 原记录（仅追溯） · D1_USER_FLOW_CONFIRMED：权利不足的补证/替代/继续操作产品流程仍需设计；已定义的底层合法权利与资格不可重复定义；验收：用户可完成权利状态查看、补证、替代素材、拒绝/恢复和继续创作全流程；行为有可验证状态和授权；源RC-REVIEW-22.
- MH-A09-D2-002 按逐节拍、逐用途、逐版本核合法绑定。 原记录（仅追溯） · D2_D3_SCOPED：Studio逐媒资slot用户流程/精确版本和权利映射剩余设计差额；KALC已明确逐动作权利、媒体真源，应继承，不将通用对象定义判缺；WATCH消费授权工程按原责任；验收：明确每项display/download/adapt/redistribute权利、素材/修订/slot绑定、版本快照、失效和重新授权行为；源RC-REVIEW-22/RC-REVIEW-31.a.
- MH-A09-E1-001 撤回无条件故障；无合法输入保持拒绝。 原记录（仅追溯） · WITHDRAWN_E1：503失败关闭不是无条件工程故障；合法媒体选择实现差额按AST-010，待合法源与准入后闭环；验收：先完成合法媒资选择设计；之后若Route仍未按合同实现，再建立独立E1/E3记录；源RC-REVIEW-22.

**API原逐ID核验入口**（同一服务只做一次；源handler兼容、真实角色/对象/负例；未准入不运行）：
- API-042 GET /api/studio/works/:id/media-candidates（P/HOLD）：注册媒资候选≠选择；selection_state HOLD；AST-010/MH-A09；合法权利后验证；原动作 API-042→FA-027-01。 [查路由](../../../../apps/web/app/api/studio/works/[id]/media-candidates/route.ts)
- API-072 POST /api/studio/works/:id/media-selection（HOLD）：media selection 503明确权利/版本未足；AST-010/MH-A09，合法样本和绑定；原动作 API-072→FA-027-02/FA-X-011。 [查路由](../../../../apps/web/app/api/studio/works/[id]/media-selection/route.ts)

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-023-02 播放/暂停可用媒介 [SCOPE/P]：体验§5/8、S-04/W-04。
- FA-027-01 查看当前镜头画面候选 [P/HOLD]：API042/AST-010，来源/动作权限；关联API-042。
- FA-027-02 替换镜头素材 [HOLD/E3]：API072/AST-010/MH-A09-D1/D2；关联API-072。

U07跨API配合：FA-X-011→WP-G1-05。

</details>

[回到 WP-G1-10 施工范围与验收](#wp-g1-10-scope) · [统一准出](README.md#card-close)
