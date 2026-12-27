# 18｜HOME、EXP 到目标工作面

STC-02 负责来源，STC-03/05 负责目标。13、14 供源，05 确认 U0，16 验消费。按连接分别放行。只改交接参数和返回，不复制目标业务。

**本卡依赖**　13/14提供来源，目标按05、16分别核验，逐连接放行。

**主责能力（15）**　EXP-025 EXP-026 EXP-027 HOM-011 HOM-012 HOM-013 HOM-014 HOM-015 STD-010 XWK-001 XWK-002 XWK-003 XWK-004 XWK-005 XWK-013

**[已有实现与余项](README.md#reuse)**　沿用 HOME 卡片、EXP来源和Studio委托入口，按方向核真实TypedRef、焦点返回和U0。已有跳转不能代替精确版本交接。

**整卡准出**　核首页与探索交接、起源及返回焦点，C-07/08分别预填并确认U0。EXP到WATCH传引用，19负责消费侧适配与反向返回。 GL-013只限制相应入口。不得传授权、重复建任务或把跳转当接通，XWK-013按原证据边界。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## 本卡施工速查

**动工边界**　原保留、继承或补证范围 HOM-013 HOM-014 HOM-015 EXP-025 EXP-026 STD-010 XWK-005 XWK-013。[按本卡筛准入](Sources.md#scope-filter)，后续明确授权仅覆盖对应动作；未列项也须核原限制。

**区分预填和启动**　C-07、C-08 逐条测预填、取消、修改后明确确认及返回。取消后查询项目与任务增量应为零。C-01、C-02 核来源卡、同一目标版本和合法站内返回锚点；过期锚点不可跳到外部地址。

先核下表对应的现有回执，仍有差额才动工。左列定位原范围、代码与验收，右列核设计增量、限制和明细。中列是重点用例，整卡准出仍覆盖全部适用项。按 [专业合同索引](Sources.md#contracts) 取对应条款。

| 工作包 | 核差动作与预期结果 | 设计与明细 |
|---|---|---|
| [WP-G4-03](#wp-g4-03-scope) · 首页交接 | 核首页来源、目标接收与原焦点返回。进入 Studio 只预填，未确认 U0 不建项目；过期来源不能静默换版。 | [情境 §11](../../../../specs/EXPERIENCE_CONTRACT.md) · [HOME §10](../../../../tasks/implementation/PDW/唯一设计初稿交付包/技术规范/HOME/HOME发现舞台与主题交接技术规范_V1.1.md) · [逐项验法](#wp-g4-03-delta) |
| [WP-G5-04](#wp-g5-04-scope) · 探索交接 | 保留 EXP 精确对象、边及回程焦点，目标独立鉴权。转 WATCH 交引用，19核消费；转 Studio 未确认不启动。 | [情境 §11](../../../../specs/EXPERIENCE_CONTRACT.md) · [EXP §10](../../../../tasks/implementation/PDW/唯一设计初稿交付包/技术规范/EXP/EXP探索导演与探索对象状态技术规范_V1.1.md) · [逐项验法](#wp-g5-04-delta) |

## WP-G4-03 · REV-G4-03-01 至 05

**A18现行增量**：同卡末节 “A18 WP-G4-03 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g4-03-scope"></a>

**施工承接**　主核 9 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 核补充范围｜XWK-003
- 定点整改｜HOM-011 HOM-012 HOM-013 HOM-015 XWK-001 XWK-002
- 追溯不增项｜HOM-014 XWK-013

**复用**　XWK-001 ← [WP-G5-04](Batch-18.md#wp-g5-04-scope)。共享证据按动作引用。

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- HOM-014 XWK-013｜C-01/H-02，核已有来源与返回锚点，回首页恢复焦点。过期对象降级，不据锚点授权。

**原整改与关联范围**　XWK-001 XWK-002 XWK-003 HOM-011 HOM-012 HOM-013 HOM-015

- 依据见 B3 §3.7 C-01@3090+6639/C-02@3097+6652/C-07@3154。
- 定位 `apps/web/app/components/HomeDiscoveryStage.tsx` → `apps/web/lib/home-card.ts` → `apps/web/app/page.tsx` → `apps/web/app/studio/page.tsx` → `apps/web/app/api/studio/research-tasks/route.ts` → `apps/web/lib/studio-research.ts`
- 搜索 `exploreHref` L86、`watchHref` L108。
- HOME→EXP 传主题与对象，→WATCH 传合格作品引用，→Studio 传最小 origin_context。沿用 05 的指纹、Brief 与来源谱系。
- **验收**　逐条检查目标重验、拒绝后返回原卡与焦点，重复确认不重复建任务。GL-013 仅限制 HOM-013/C-07 实际入口。
- [整改原件](../MAB_第五步第二阶段WP-G4-03_HOME跨工作面源端适配定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G4-03_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G5-04 · REV-G5-04-01 至 05

**A18现行增量**：同卡末节 “A18 WP-G5-04 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g5-04-scope"></a>

**施工承接**　主核 6 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 核补充范围｜XWK-004
- 定点整改｜EXP-027 XWK-005
- 追溯不增项｜EXP-025 EXP-026 STD-010

**配合**　XWK-008 → [WP-G3-05](Batch-19.md#wp-g3-05-scope)，XWK-001 → [WP-G4-03](Batch-18.md#wp-g4-03-scope)。只交本包对应动作的证据。

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- EXP-025 EXP-026 STD-010｜C-03/08，核EXP目标引用与Studio交入确认。05独立确认任务，19核观看返回。禁止携带权限或生成第二委托真源。

**原整改与关联范围**　EXP-027 XWK-001 XWK-004 XWK-005 XWK-008

- 依据见 B3 §3.7 C-01@3090+6639/C-03@3104+6665/C-08@3170。
- 定位 `apps/web/app/explore/page.tsx` → `apps/web/app/explore/ExploreWorkbench.tsx` → `apps/web/app/lib/mohen/types.ts` → `apps/web/app/studio/page.tsx` → `apps/web/app/studio/StudioWorkbench.tsx`
- 搜索 `stepBack` L500。
- EXP 接收 C-01，向 WATCH 发送 C-03 焦点，独立向 Studio U0 发 C-08。Envelope 和锚点不授予权限。
- **验收**　返回保留精确来源与焦点，错主题、过期版本拒绝。未确认不落 Brief。C-08 不新增 X-05，也不自动继承 C-07 权利。
- [整改原件](../MAB_第五步第二阶段WP-G5-04_EXP跨工作面接入交接与返回定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G5-04_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-07、R-08。

## A18审计后现行工程定点依据（W6b；原卡承接增量）

本节承接唯一综合审计§12.14—12.15及原308策略表a18_现行字段，原WP/主责/顺序、已验正证与准入纪律不变。下列精确单元按原责任落位，每ID仅此一主记录，其余为配合/共享、保留或检验，不是新施工计划或根因计数。若有冲突，仅按现行正式专业合同、A17收窄、真实差额核定。先看本卡直接适用段和原角色/授权。原旧实现状态只作形成时证据。

<a id="wp-g4-03-delta"></a>

### A18 WP-G4-03 定点工程依据

**现行主核：9项。** HOM-011 HOM-012 HOM-013 HOM-014 HOM-015 XWK-001 XWK-002 XWK-003 XWK-013 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W3a八方向Envelope和C07/C08索引，W5a真实HOME卡/多视图回程；目标G5-02、G3-01、G1-03分别重新鉴权，PD05已决，GL013实际身份门不静默开。

<details>
<summary>展开 WP-G4-03 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接10条；不是10个新工程任务）**：

- **XWK-013-S6-01**（原E3/E5）：E3/E5；验法：G-05/C-03/C-06共享整改，复用源域对象与ReturnAnchor，目标重验/原位置，撤权/错版/过期/取消负例；不新增协议或将锚点当权限。
- **C-01-FR3**（原ALIAS）：HOM-014主责定位纠偏；Envelope真实交接归RC-SHARED-03；验法：保留第7类/E00与原来源锚点。
- **RC-REVIEW-34**（原E5；配合WP-G5-02）：HOME→EXP同次真实知识入口/精确焦点/返回未证；验法：有证真实知识对象同源进入和返回，错版本拒绝；不将Demo/作品返回当知识路径。
- **XWK-001-S6-01**（原E3/E5）：E3/E5；验法：按C-01复用HOME源与EXP WP-G5-04目标；合法精确TypedRef@Revision/来源证据、目标逐对象重核/持久回执、视角锚点与错版/撤权拒绝；不得以Demo卡冒真实。
- **RC-REVIEW-13**（原E2；配合WP-G3-05/WP-G3-01）：WATCH入口缺省Revision静默匹配当前版；验法：精确Work/Revision要求、禁止静默换版，错缺版按合同失败；旧26/26/16/16保留。
- **XWK-002-S6-01**（原E3/E5）：E3/E5；验法：保留普通WATCH独立策展入口可按其合同选当前作品；仅C-02 HOME来源和带精确目标的交接强制work+revision/recheck，回原视角/卡位，缺版/错版/撤权拒绝，与WP-G3-01目标协作。
- **C-02-FR2.a**（原D3/E5候选；配合WP-G3-01）：from=home返回锚点范围与精确回程未完整验证；验法：先明确允许的安全返回锚点，按合同错锚点拒绝和真实同版返回；未证开放重定向；A17 E5＋精确锚点E3（无泛D）：现行精确WorkRef/源card/轨道回程已规定；同版正向真实窄证继承，完整字段/真实恢复待验；现行A17 §11.6.5/独立候选裁定；现有权威不重复 / A17收窄为精确锚点E3+E5；原C02/ReturnAnchor既定；W3a字段映射保护，不重设设计。
- **C07-C08-S6-INDEX-01**（原D-TRACE-CORRECTION；配合WP-G1-03/WP-G5-04）：C07索引需治理校准，C08明确专属连接ID且非40 Mapping成员，不以索引差异授权新工程；验法：核正式表与方向合同一致、明示现有源/目标责任及授权边界，按治理授权校准索引，不自行扩张40 Mapping数或开放C07；现行W3a §12.8 / AGENT §9 / EXPERIENCE §11.1—2 / API §14 / 具体会话、摘要/信号/建议、真实Envelope/L6与任务回执已补；五面缺合法Project拒绝正确。 **现行定点纠偏：** C07索引需治理校准，C08明确专属连接ID且非40 Mapping成员，不以索引差异授权新工程。
- **XWK-003-S6-01**（原D2/D3与E3候选/E5）：D2/D3与E3候选/E5；验法：按 EXPERIENCE §11、API §12/14 核 GL-013 及 C-07 正式承接；授权后在可编辑草稿重核精确来源与用途，用户确认才建Project/Task，取消零写；保持原HOLD；A17 D3索引与GL013设计；E3待准入：C07方向合同已有，ProductLevel审批角色与申请合同未齐；C07索引语义归位；不得强派C06或解除旧HOLD；现行W1b §12.4 / SECURITY §12.1.1/12.2.1/14.4 / 具体身份审批/请求范围技术机制已补；真实Approver/Grant策略未签，不构成新施工授权。
- **C06-F03.a**（原HOLD；配合WP-G5-04/WP-G1-03）：C-07/08 A线，Live进入Studio链接0；方向合同各自保留；验法：授权后明确确认同源精确对象/Envelope/U0/回执/返回；不得开放未授权动作。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：RC-SHARED-01.a→WP-G4-01；RC-SHARED-03.b→WP-G4-04；RC-REVIEW-36→WP-G4-01。

**API原逐ID核验入口**（同一服务只做一次；源handler兼容、真实角色/对象/负例；未准入不运行）：
- API-026 GET /api/public/works/:id（P/E2）：按work查当前eligible，404隐私保护；精确来源入口不得换版；W-01/C-02；目标consumer和版本；原动作 API-026→FA-008-02/FA-030-01/FA-032-01。 [查路由](../../../../apps/web/app/api/public/works/[id]/route.ts)
- API-030 GET /api/public/works/:id/share（CORRECTED/E5）：share参数work+revision已精确并重验eligible；W-01/C-02，继承已验证链接；原动作 API-030→FA-034-02。 [查路由](../../../../apps/web/app/api/public/works/[id]/share/route.ts)

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-002-01 从主号召进入创作 [SCOPE]：HOM-013/XWK-003；不新增门户CTA，权威设计范围核准。
- FA-003-01 查看创作到探索流程 [SCOPE]：体验§3/9、C-01/C-04。
- FA-008-02 点击作品卡打开WATCH [P/E3]：XWK-002/C-02，精确WorkRevision/源锚点；关联API-026。
- FA-030-01 显示作品公共状态及导航 [P/E2]：W-01/GAT-006/XWK-017；关联API-026。
- FA-032-01 载入作品标题和简介元数据 [P/E5]：W-01/API026；关联API-026。
- FA-034-02 分享带版本语义的作品链接 [CORRECTED/E5]：API030/W-01；关联API-030。

</details>

[回到 WP-G4-03 施工范围与验收](#wp-g4-03-scope) · [统一准出](README.md#card-close)

<a id="wp-g5-04-delta"></a>

### A18 WP-G5-04 定点工程依据

**现行主核：6项。** EXP-025 EXP-026 EXP-027 STD-010 XWK-004 XWK-005 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W3a C08/C03各合法源目标，W5a精确Focus/对象/边/回程；既有接口拒绝及WATCH→EXP局部正证保留，不借无授权Project启动。

<details>
<summary>展开 WP-G5-04 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接4条；不是4个新工程任务）**：

- **XWK-004-S6-01**（原E3/E5）：E3/E5；验法：按C-08独立连接与G-05统一封套，合法来源→目标重核→用户可编辑草稿/确认→同Project/Root/Brief/Receipt；取消、错版、撤权零写；不借C-07或新Mapping。
- **RC-REVIEW-26**（原E1/E3；配合WP-G3-05）：Live EXP→WATCH源端未接，反向已证不替代；验法：有据Live对象精确Work/Revision/章/返回及目标重核；保留Demo及反向窄链。
- **XWK-005-S6-01**（原E3/E5）：E3/E5【仅同一实施子句引用RC-REVIEW-26→WP-G5-04，保留独立验收】；验法：C-03合格EXP Focus/证据→精确WorkRevision/章节→明示选择，WATCH重新核资格，返回相同Focus；无权错版/失效拒绝。
- **X03-FINAL-06**（原RELATION）：X03安全与功能分离；XWK004 G5-04，PER009 G6-04，权限G7-02/03；验法：不新建独立X03功能WP；验具体来源权限与目标。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：RC-SHARED-03.b→WP-G4-04；C07-C08-S6-INDEX-01→WP-G4-03；C06-F03.a→WP-G4-03；RC-SHARED-05.b→WP-G7-02；C-03-FR2→WP-G3-05；C-03-FR4→WP-G3-05；X02-FINAL-02→WP-G5-02；G05-FINAL-07→WP-G4-04；G04-FINAL-08→WP-G4-04。

**历史问题现行处置**（先读每行首句，原记录仅用于定位，不以旧状态开工）：
- MH-A12-E3-001 撤回整体派工，逐方向以源、目标、回程分别判定。 原记录（仅追溯） · WITHDRAWN_COMPOSITE_E3：C-01—08不能统一派工；已明确设计和适用准入的差额才定E。C-05 DEFER、C-07 HOLD与合法窄路径分离；验收：每条连接明确根因类别和主责；只有设计完整、授权已释放、实现仍未接通的连接才形成E3子项；源RC-REVIEW-26/MOH-011-S6-01/RC-REVIEW-25/RC-REVIEW-27.a/RC-REVIEW-34.

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-049-01 显示当前WATCH进入来源 [P/E5]：C-03/XWK-008/013。

</details>

[回到 WP-G5-04 施工范围与验收](#wp-g5-04-scope) · [统一准出](README.md#card-close)
