# 13｜HOME 发现、视图与附近

STC-02。沿用 04 全局壳。公开作品卡依赖 16，个性化依赖 10、11，历史空间依赖 14。仅限制对应卡片或视图。

**本卡依赖**　依赖04公共壳。公开作品卡需16，个性化需10/11，历史空间需14。本卡内其余专题可分别核验。

**主责能力（11）**　HOM-001 HOM-002 HOM-003 HOM-004 HOM-005 HOM-006 HOM-007 HOM-008 HOM-009 HOM-010 HOM-016

**[已有实现与余项](README.md#reuse)**　复用 readHomeDiscoveryFeedAction 与 HomeDiscoveryStage。先核合格投影及逐卡权限，用有效对象验证视图、推荐和附近，空态不证明需重建Feed。保留原延期。

**整卡准出**　HOME向墨痕交合格焦点。核真实来源、逐卡权利与修订、视角与尺度、推荐和附近适用边界。分别验真实合格卡、混合失效、空态、错误和已有返回锚点。18验真实目标往返，13不提前施工18。 按原延期范围处理。缺合法内容仅停对应卡，空态、示例或固定零结果不证明可发现。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## 本卡施工速查

**动工边界**　HOM-005/006 原为设计补齐。三视图及多父路径先核现有实现，未见对应工程放行时只记差额，不因有设计就新建视图。原 A 线设计范围 HOM-005 HOM-006 HOM-007 HOM-008。原保留、继承或补证范围 HOM-001 HOM-002。[按本卡筛准入](Sources.md#scope-filter)，后续明确授权仅覆盖对应动作；未列项也须核原限制。

**逐主题分流**　上游没有精确目标资格时记录缺失输入与来源责任；已有合格输入而页面不出卡才排查投影与渲染。混合有效和失效卡逐项判，不能用一个空页面证明发现能力。多父路径按进入时的边和焦点返回。

先核下表对应的现有回执，仍有差额才动工。左列定位原范围、代码与验收，右列核设计增量、限制和明细。中列是重点用例，整卡准出仍覆盖全部适用项。按 [专业合同索引](Sources.md#contracts) 取对应条款。

| 工作包 | 核差动作与预期结果 | 设计与明细 |
|---|---|---|
| [WP-G4-01](#wp-g4-01-scope) · 卡片 | 用真实合格与失效内容混排，按主题及视图核资格和证据，区分空态、读取失败与无资格。无合格输入不造卡。 | [HOME §10](../../../../tasks/implementation/PDW/唯一设计初稿交付包/技术规范/HOME/HOME发现舞台与主题交接技术规范_V1.1.md) · [API §18](../../../../specs/API_TOOL_CONTRACT.md) · [逐项验法](#wp-g4-01-delta) |
| [WP-G4-02](#wp-g4-02-scope) · 视图 | 同一对象从不同父路径进入并返回，三视图核路径与焦点。附近无许可不外推位置，策展理由不得冒充推荐证据。 | [HOME §10](../../../../tasks/implementation/PDW/唯一设计初稿交付包/技术规范/HOME/HOME发现舞台与主题交接技术规范_V1.1.md) · [B3 §11.3.2.1](../../../../tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md) · [逐项验法](#wp-g4-02-delta) |

## WP-G4-01 · REV-G4-01-01 至 05

**A18现行增量**：同卡末节 “A18 WP-G4-01 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g4-01-scope"></a>

**施工承接**　主核 7 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 定点整改｜HOM-003 HOM-004 HOM-009 HOM-010 HOM-016
- 仅核生产证据｜HOM-001 HOM-002

**原整改与关联范围**　HOM-003 HOM-004 HOM-009 HOM-010 HOM-016 HOM-001 HOM-002

- 依据见 B3 G-02@269+6274、H-01@457+6351/H-02@468+6364。
- 定位 `apps/web/app/actions/home-feed.ts` → `apps/web/lib/read-model-bridge.ts` → `apps/web/lib/home-card.ts` → `apps/web/app/components/HomeDiscoveryStage.tsx` → `tests/e2e/stc02-home-discovery.spec.ts`
- 搜索 `readHomeDiscoveryFeedAction` L19、`renderCard` L429。
- 摘要 available 不能推导 READY。逐卡核主题、TypedRef、Revision、来源、证据、权利及 G5。当下生活连接另验 FindingRevision/G4-PL，公开作品用独立 WorkRef。 同时修正 home-perspectives.ts 的 countQualifiedCards 恒零和 HomeDiscoveryStage.tsx 的 setLiveCards([]) 固定空列表，接通合格投影与真实逐卡渲染。
- **验收**　逐主题验证 READY/SPARSE/EMPTY/ERROR 和 roam-all，缺资格不出卡，主题不串。单卡失效保留其他合法卡片，HOM-001/002 补线上逐卡与点击回返实证。
- [整改原件](../MAB_第五步第二阶段WP-G4-01_HOME_LiveFeed卡片投影与稀疏状态定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G4-01_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G4-02 · REV-G4-02-01 至 05

**A18现行增量**：同卡末节 “A18 WP-G4-02 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g4-02-scope"></a>

**施工承接**　主核 4 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 核补充范围｜HOM-005 HOM-006 HOM-007 HOM-008

**原整改与关联范围**　HOM-005 HOM-006 HOM-007 HOM-008

- 依据见 B3 H-01@457+6351/H-02@468+6364、X-04@896+6416。
- 定位 `apps/web/app/components/HomeDiscoveryStage.tsx` → `apps/web/lib/home-perspectives.ts` → `apps/web/lib/home-card.ts` → `tests/unit/stc02-home-perspectives.test.ts`
- 搜索 `selectPerspective` L415。
- 区分六主题与空间、时间、关系视图，区分视觉大小与真实层级。展示推荐理由和证据，附近区分策展、地理邻近、历史空间关系。
- **验收**　切换保持对象与焦点，多父路径可退回。拒绝定位仍可看策展线索，无授权不得个性化。D-02 DEFER，H-18 缺证不绘制。
- [整改原件](../MAB_第五步第二阶段WP-G4-02_HOME多视图多尺度推荐与附近线索定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G4-02_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-07。

## A18审计后现行工程定点依据（W6b；原卡承接增量）

本节承接唯一综合审计§12.14—12.15及原308策略表a18_现行字段，原WP/主责/顺序、已验正证与准入纪律不变。下列精确单元按原责任落位，每ID仅此一主记录，其余为配合/共享、保留或检验，不是新施工计划或根因计数。若有冲突，仅按现行正式专业合同、A17收窄、真实差额核定。先看本卡直接适用段和原角色/授权。原旧实现状态只作形成时证据。

<a id="wp-g4-01-delta"></a>

### A18 WP-G4-01 定点工程依据

**现行主核：7项。** HOM-003 HOM-004 HOM-009 HOM-016 HOM-001 HOM-002 HOM-010 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W5a HOME V1.2 §10真实逐卡及topic/per-view状态、独立合法作品卡；合法G5目标资格不足为HOLD与实际投影E分离，不拿摘要/Demo造卡，源生产责任在原卡。

<details>
<summary>展开 WP-G4-01 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接10条；不是10个新工程任务）**：

- **RC-SHARED-01.a**（原E3；配合WP-G4-03）：HOME Live逐卡TypedRef@revision/source/evidence/rights/G5投影未接；验法：G5合法visual_stage数据前置；逐卡精确身份/资格、空态/错版撤权，PublishedWork独立；不伪造数据。
- **RC-SHARED-01.b**（原HOLD）：当前G5 visual_stage=0，缺合格知识卡输入；验法：真实合格L5/逐用途投影存在才正向；不是HOME卡未实现的唯一归因。
- **H01-FINAL-03**（原E3）：HOME服务端逐主题状态被客户端丢弃；验法：逐topic显示对应READY/SPARSE/EMPTY/HOLD/ERROR及理由；不把聚合状态代每主题。
- **WP-G4-01-S6-IND-01**（原E2）：每主题分类函数仅READY/EMPTY，无真实HOLD分支；不能用全局空态抹去逐主题原因；验法：同屏给出可用主题、合法空主题、资格阻断主题及读取失败主题，各自保留真实状态和原因。阻断不回退 EMPTY，全局重试不能抹掉合法卡。
- **RC-REVIEW-36**（原POS；配合WP-G4-03）：独立正式公开作品最小卡与精确返回26/26真实局部；验法：继承正证，不闭合缺省Revision、知识卡、独立消费资格或完整Envelope。
- **H01-FINAL-07.a**（原E1）：HOM-002空HOME缺明确Demo入口；验法：空态按现行明确入口规则进入/demo，Live不混fixture。
- **H01-FINAL-07.b**（原E2）：首请求未结算即呈现空态；验法：加载与EMPTY/HOLD/ERROR分立，延迟请求不得显示虚假空态。
- **H01-FINAL-04**（原POS）：27张Demo轨道仅Demo，Live零Demo；验法：保持隔离，不充当Live发现。
- **H01-FINAL-10**（原RELATION）：HOM-001/002历史触发HOLD且无活动唯一WP；不否认39已证工程表现；验法：本卡 WP-G4-01 按现行主核仅补 HOM-001/002 生产逐卡证据及点击返回，不重建旧 WP，不凭历史 HOLD 扩大许可。
- **RC-REVIEW-35**（原E3）：HOME当下联系G4-PL逐项资格和L5投影未闭合；验法：同精确知识对象逐项present_connections、G4-PL资格+G5，题材隔离、撤权/错版拒绝；不是一般卡片。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：G06-FINAL-04→WP-G4-05；G06-FINAL-05→WP-G4-05。

**历史问题现行处置**（先读每行首句，原记录仅用于定位，不以旧状态开工）：
- MH-A03-D3-001 按真实目标 consumer 核资格，不复用其他消费用途。 原记录（仅追溯） · D3_SHARED_CONFIRMED：G5真实逐类目标consumer/purpose/scope/精确Revision分面政策仍不完整；保留GAT-006/009消费者工程不一致单列；内容绑定按GAT-008，不统一按日历过期；验收：对每个能力/对象明确producer、consumer、purpose、scope、revision、expiry、revocation及读取服务，且无未裁决策略项；源RC-SHARED-01.a/RC-SHARED-02/RC-REVIEW-35/GAT-008-S6-01.
- MH-A03-E1-001 区分上游无合格数据与有数据未投影，分别留证。 原记录（仅追溯） · E1_E3_CONFIRMED_IN_SCOPE：Live知识卡空态与目标消费者/投影不接已有直接证据；先区分合法数据缺口与代码遗漏，勿猜唯一上游首因；验收：当前生产DB、资格投影、读取服务、撤权及真实HOME卡片逐项核验，定位缺失环节并验证正反行为；源RC-SHARED-01.a/G07-FINAL-01/RC-REVIEW-25/RC-REVIEW-34.
- MH-A05-D3-002 13交精确首页引用，目标卡验接收与失败返回。 原记录（仅追溯） · D3_INTERFACE_SPECIFIC：HOME知识卡、EXP真实焦点、Studio媒体slot等分别定义字段/来源资格/目标行为；现已定义的通用Envelope、资产字段或媒资权利不重做；验收：每个映射有源对象、字段、类型、资格、API、错误状态、目标组件及测试断言；源RC-SHARED-01.a/RC-REVIEW-25/RC-REVIEW-22/X01-FINAL-02.a.

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-002-02 阅读产品理念与模式说明 [SCOPE]：HOM-001/002；体验§3，不派旧栏目施工。
- FA-X-001 最近作品卡片的横向轮播箭头 [P/E5]：H-01/HOM-003/010。
- FA-X-003 知识资产概览右上进入管理 [SCOPE]：H-01/A-02/AUTH-01。

</details>

[回到 WP-G4-01 施工范围与验收](#wp-g4-01-scope) · [统一准出](README.md#card-close)

<a id="wp-g4-02-delta"></a>

### A18 WP-G4-02 定点工程依据

**现行主核：4项。** HOM-005 HOM-006 HOM-007 HOM-008 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W5a 三视图/真实多父路径、准确时空关系、焦点恢复，D02语义推荐与位置范围门不放开；原R4有证策展规则保留。

<details>
<summary>展开 WP-G4-02 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接8条；不是8个新工程任务）**：

- **WP-G4-02-S6-IND-03**（原E3待合同）：HOME焦点缺已持有evidenceRefs展示与推荐理由；核明确义务及上游字段；验法：已有合法 evidenceRefs 时逐条可回查；仅有策展理由时只展示该理由，无证不得推导个性化推荐。撤权后再次聚焦不得显示受限引用。
- **RC-REVIEW-28.a**（原D2/D3）：HOM-005缺三类知识视图施工规格：空间/时间/关系表达、各数据证据/不确定性、同精确对象连续状态机；验法：明确三视图对象、行为、数据、权利、同TypedRef@Revision连续性、错误/返回、可核验契约；先设计，A线不扩B；现行W5a §12.12 / HOME V1.2 §10 / EXP V1.3 §10 / API §18 / 三视图/精确关系/DiscoveryRecord A线/图见两门已补；受限B线、D02/H13不得开启。
- **RC-REVIEW-28.b**（原HOLD）：HOME语义层级/推荐、多视图原设计A线与附近门禁；验法：补齐HOM005三视图；HOM008已补不重问；推荐D02/真实定位H18未授权不扩B。
- **HOM-006-S6-01**（原D2/D3）：D2/D3；验法：在A18设计补齐中明确对象类型、关系/证据、层级/多父级、逐级与跨主题焦点/返回、失效/缺证、输入输出及可验证验收；不得先编造层级或启动工程；现行W5a §12.12 / HOME V1.2 §10 / EXP V1.3 §10 / API §18 / 三视图/精确关系/DiscoveryRecord A线/图见两门已补；受限B线、D02/H13不得开启。
- **H02-FINAL-01**（原ALIAS）：HOM-005三视图施工级设计缺口【仅同一实施子句引用RC-REVIEW-28.a→WP-G4-02，保留独立验收】；验法：独立三视图数据/证据与同对象状态机，先设计。
- **H02-FINAL-02**（原CORRECTION）：HOM-008 A线补齐，旧设计缺项已过时；验法：B3 §11.3.3保留，不扩B。
- **H02-FINAL-03**（原E2）：Demo未类型化策展关联被标为附近线索；验法：按B3区分策展关联/真实地理邻近、证据和精确度；不推真实地理误导。
- **H02-FINAL-06**（原RELATION）：HOM-005/008主责已定位G4-02；验法：READY_WITH_LIMITATIONS不证明设计完成。

**历史45范围指针**（撤回/父项/候选不重复派工）：
- MH-A05-D2-001 只做 HOME 行为，其余界面由各原业务卡验。 原记录（仅追溯） · D2_SURFACE_SPECIFIC：六面局部体验行为与状态确有缺口，按相应能力及正式条款补齐，不泛化所有页面未定义；验收：每个受影响工作面补齐动作、状态、数据前置、错误/撤权/恢复、验收步骤；不得与已明确工程缺陷合并；源RC-REVIEW-28.a/W-01-FR3/P-01-FR2/RC-REVIEW-22/MOH-015-S6-01/G04-FINAL-03.a/MOH-002-S6-01/MOH-011-S6-01.

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-010-02 切换公开统计视角 [SCOPE]：体验§3、HOM-005—008。

</details>

[回到 WP-G4-02 施工范围与验收](#wp-g4-02-scope) · [统一准出](README.md#card-close)
