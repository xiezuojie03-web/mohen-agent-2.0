# 14｜EXP 证据、空间与失效

STC-02／知识资格。沿用 04 底座。14 独占检索中的 topicKey、逐结果资格和空间投影。不得新建 GIS、关系真源或第二依赖图。

**本卡依赖**　依赖04与适用公开投影，检索和拒绝测试不等待13。

**主责能力（20）**　EXP-001 EXP-002 EXP-003 EXP-004 EXP-005 EXP-006 EXP-007 EXP-008 EXP-009 EXP-010 EXP-011 EXP-012 EXP-013 EXP-014 EXP-015 EXP-018 EXP-028 EXP-029 EXP-030 EXP-031

**[已有实现与余项](README.md#reuse)**　复用搜索路由、retrieveMaterials 与现有探索舞台。先区分合格主张缺失和渲染缺陷，再核真实空间证据及单条失效。

**整卡准出**　EXP接墨痕对象与焦点，实测追问、原件、时间、空间、关系、比较、证据不足及单条失效。向15提供可恢复对象。 无合格空间主张不绘制。只沿用既有资格及依赖机制，未触发的失效不计实测。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## 本卡施工速查

**动工边界**　EXP-011 只用现有只读响应和获准投影，内存对照，口径冲突标 INCOMPARABLE。后端比较查询与 H-12 持久化仍受限。原保留、继承或补证范围 EXP-001 EXP-002 EXP-003 EXP-004 EXP-015 EXP-018 EXP-028 EXP-029 EXP-012 EXP-014 EXP-005 EXP-007 EXP-008 EXP-010。[按本卡筛准入](Sources.md#scope-filter)，后续明确授权仅覆盖对应动作；未列项也须核原限制。

**比较和地图分验**　按 API §18.1 测 API-019，保留无参兼容。两侧须有独立来源，不可比时展示原因。API-018 仅有文字位置或缺配准时不得落精确点；两条接口的空态均不能代替有证正例。

先核下表对应的现有回执，仍有差额才动工。左列定位原范围、代码与验收，右列核设计增量、限制和明细。中列是重点用例，整卡准出仍覆盖全部适用项。按 [专业合同索引](Sources.md#contracts) 取对应条款。

| 工作包 | 核差动作与预期结果 | 设计与明细 |
|---|---|---|
| [WP-G5-01](#wp-g5-01-scope) · 逐边证据 | 从合法边追问并回查出处，单边失效仅限制相关结果。API-019 按 §18.1 分验可比、不可比、缺证。API-X02 两项前置逐项核，未获准保留拒绝。 | [EXP §10](../../../../tasks/implementation/PDW/唯一设计初稿交付包/技术规范/EXP/EXP探索导演与探索对象状态技术规范_V1.1.md) · [API §18.1](../../../../specs/API_TOOL_CONTRACT.md) · [B3 §11.4.9](../../../../tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md) · [逐项验法](#wp-g5-01-delta) |
| [WP-G5-03](#wp-g5-03-scope) · 时空 | 同一对象比较有配准与仅文字位置两种输入，核时间范围、精度及原图。无依据不得绘制精确位置。 | [B3 §11.4.9](../../../../tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md) · [EXP §10](../../../../tasks/implementation/PDW/唯一设计初稿交付包/技术规范/EXP/EXP探索导演与探索对象状态技术规范_V1.1.md) · [逐项验法](#wp-g5-03-delta) |
| [WP-G5-05](#wp-g5-05-scope) · 影响传播 | 改一条有版本来源，核受影响目标重算及无关目标保持。无版本旧边不猜，留依赖清单与目标接收结果。 | [资产 §16](../../../../specs/KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT.md) · [阶段交接](../../../../specs/data-production/MoHen_Data_Production_Protocol.md) · [逐项验法](#wp-g5-05-delta) |

## WP-G5-01 · REV-G5-01-01 至 07

**A18现行增量**：同卡末节 “A18 WP-G5-01 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g5-01-scope"></a>

**施工承接**　主核 16 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 继承核差｜EXP-018
- 定点整改｜EXP-001 EXP-002 EXP-004 EXP-006 EXP-009 EXP-011 EXP-013 EXP-030
- 追溯不增项｜EXP-003 EXP-005 EXP-010 EXP-012 EXP-014 EXP-015 EXP-028

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- EXP-003 EXP-005 EXP-010 EXP-012 EXP-014 EXP-015 EXP-028｜X-01/02，核焦点、人物事件地点关系及典籍线索。展开收起证据面板不丢舞台焦点；证据不足不得升级为确定关系。

**原整改与关联范围**　EXP-001 EXP-002 EXP-004 EXP-006 EXP-009 EXP-011 EXP-013 EXP-018 EXP-030

- 依据见 B3 X-01@854+6377、B3-CL-API-001。
- 定位 `apps/web/app/api/explore/search/route.ts` → `apps/web/lib/mohen-agent/retrieve.ts` → `packages/data-access/src/qualification-read-context.mjs` → `apps/web/lib/relation-edge-evidence.ts` → `apps/web/app/explore/ExploreWorkbench.tsx` → `apps/web/app/api/explore/spatial/compare/route.ts` → `tests/unit/stc02-relation-edge-evidence.test.ts`
- 搜索 `runLiveSearch` L157。
- 搜索 `retrieveMaterials` L398。
- API-015 先核现有 publicAgentContext，已有效则复用，15引用同一回执。只在仍缺失的路径补齐，在服务端注入可信 consumer/purpose/scope，贯穿检索、时间、关系、空间比较。裸字符串不得提升为 SUPPORTED 或 FACT_EVIDENCED。 [查路由](../../../../apps/web/app/api/explore/search/route.ts)
- **验收**　缺 topic 不回退全局，伪造范围拒绝，弱关系标未知。API-014 保留423，H-13/H-18/D-02 各自受限。
- [整改原件](../MAB_第五步第二阶段WP-G5-01_LiveExploreStage时空比较与关系证据读取定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G5-01_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G5-03 · REV-G5-03-01 至 05

**A18现行增量**：同卡末节 “A18 WP-G5-03 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g5-03-scope"></a>

**施工承接**　主核 3 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 继承核差｜EXP-029
- 追溯不增项｜EXP-007 EXP-008

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- EXP-007 EXP-008｜X-04，核地图线索、原图与历史地图的来源、图版和定位精度。缺空间依据时保留文字线索，不虚构几何。

**原整改与关联范围**　EXP-029

- 依据见 B3 X-04@896+6416、S1—S5。
- 定位 `apps/web/app/api/explore/spatial/route.ts` → `apps/web/lib/spatial-evidence-view.ts` → `packages/data-access/src/historical-space-evidence-repository.mjs` → `apps/web/app/explore/ExploreSpatialPanel.tsx` → `tests/unit/stc02-spatial-evidence-view.test.ts` → `tests/e2e/stc02-explore-spatial-evidence.spec.ts` → `apps/web/app/explore/ExploreWorkbench.tsx`
- 搜索 `retryLiveSpatial` L254。
- 现有 API-018 已接，传递同一主题，分层表达空间依据、时间、精度和不确定性。visuals 为空时限定到有据层。
- **验收**　无实证不画 S5，不用坐标猜历史边界。H-18 缺真实数据保留 BLOCKED_REAL_DATA，不引入 PostGIS。
- [整改原件](../MAB_第五步第二阶段WP-G5-03_历史空间证据S1-S5定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G5-03_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G5-05 · REV-G5-05-01 至 07

**A18现行增量**：同卡末节 “A18 WP-G5-05 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g5-05-scope"></a>

**施工承接**　主核 1 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 定点整改｜EXP-031

**原整改与关联范围**　EXP-031

- 依据见 B3 §19.15.8。
- 定位 `packages/data-access/src/invalidation.mjs` → `supabase/migrations/202610170800_invalidation_events.sql` → `supabase/migrations/202610170700_dependency_edges_align.sql` → `apps/web/lib/read-model-bridge.ts` → `apps/web/app/explore/ExploreWorkbench.tsx`
- 搜索 `computePreciseInvalidation` L74。
- 历史 BLOCKED 仅说明事件受阻。按修订双端、用途、消费者核直接资格与领域依赖，将撤销和未知状态落到逐条结果。
- **验收**　单条失效只降级受影响条目，关联修订缺失不得推断传播完成。重试无重复事件，不把 Gate 祖先检查当作全链通过。
- [整改原件](../MAB_第五步第二阶段WP-G5-05_资料资格失效结果级降级与真实工程保障定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G5-05_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-08。

## A18审计后现行工程定点依据（W6b；原卡承接增量）

本节承接唯一综合审计§12.14—12.15及原308策略表a18_现行字段，原WP/主责/顺序、已验正证与准入纪律不变。下列精确单元按原责任落位，每ID仅此一主记录，其余为配合/共享、保留或检验，不是新施工计划或根因计数。若有冲突，仅按现行正式专业合同、A17收窄、真实差额核定。先看本卡直接适用段和原角色/授权。原旧实现状态只作形成时证据。

<a id="wp-g5-01-delta"></a>

### A18 WP-G5-01 定点工程依据

**现行主核：16项。** EXP-001 EXP-002 EXP-003 EXP-004 EXP-015 EXP-018 EXP-028 EXP-030 EXP-012 EXP-014 EXP-005 EXP-006 EXP-009 EXP-010 EXP-011 EXP-013 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W5a EXP V1.3 §10逐边、有权追问和API-X02双前置，原API014 423保护；H13/Provider真实门不解除，输入/输出合法证据/认知冲突不作史实。

<details>
<summary>展开 WP-G5-01 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接11条；不是11个新工程任务）**：

- **EXP-002-S6-01**（原E3；配合WP-G5-02）：E3；验法：沿既有Owner/权利/Gate/ledger，只有获准同Session和精确焦点执行，持久Tool/Event/回执/失败关闭；不新造Provider授权或断言实际HTTP状态码。
- **EXP-004-S6-01**（原E3/HOLD；配合WP-G5-02）：E3/HOLD；验法：已有合法只读投影范围先按明确合同；需Agent生成时先获专业授权，候选不是事实与自动焦点，不借视觉资格越权。
- **EXP-013-S6-01**（原E3）：E3；验法：按证据/来源/认识状态呈现正式合格解释、冲突和未决问题，失效拒绝/降级，不引入未授权Agent产出。
- **X01-FINAL-04**（原D3/HOLD）：H13无dispatch授权且生成schema类型不足；验法：正式授权前明确类型化schema/validator、证据风险和拒绝；保持无图；现行W5a §12.12 / HOME V1.2 §10 / EXP V1.3 §10 / API §18 / 三视图/精确关系/DiscoveryRecord A线/图见两门已补；受限B线、D02/H13不得开启。
- **X01-FINAL-05**（原E5）：EXP publicAgentContext已注入，运行配置和合格材料正向未证；验法：脱敏配置/合法项目正向和失败关闭；不重复验证空态。
- **X01-FINAL-03**（原HOLD）：详情423 qualified_projection_required为安全拒绝；验法：真实合格投影前不开放，不认产品通过。
- **X01-FINAL-02.a**（原D3）：逐关系边精确对象/Revision/证据/方向/权利与资格合同未完整；验法：补稳定边ID、端点、关系类型/方向、来源/冲突/资格字段和失效契约；现行W5a §12.12 / HOME V1.2 §10 / EXP V1.3 §10 / API §18 / 三视图/精确关系/DiscoveryRecord A线/图见两门已补；受限B线、D02/H13不得开启。
- **X01-FINAL-02.b**（原E3候选/已证局部）：关系裸字符串、分类器未接，先依据已明确降级规范执行并待前项完整合同；验法：不将裸边作事实，精确边合法消费，冲突/未知/撤权明确；A17 E3已明确差额＋HOLD正向输入：现有分类器已接，逐边精确证据/对象/方向的共享源及合法消费投影按既有字段整改；缺合格输入继续诚实降级。 **现行定点纠偏：** EXP030复核classifier已实际调用，撤原未接表述。保留合法逐边证据与精确消费差额，具体字段缺口只候选。
- **X01-FINAL-01**（原E1/E3）：Live EXP关系图/时间轴未呈现，API摘要不是舞台；验法：有资格真实对象以正确时空/关系表达；空态/撤权、不混Demo。
- **WP-G5-01-S6-IND-05**（原E3）：API019当前只返回时间投影和计数，跨对象查询仍受限；本卡先验前端比较；验法：按 API §18.1 分测同对象异时段、异对象同口径、无共同维度和一侧撤权。两侧独立可回查，时间轴计数不能冒充比较结论。 B3 §11.4.9 的比较义务与时间轴展示分验。
- **X01-FINAL-06**（原CORRECTION）：X01九直G5-01，EXP031 G5-05；第7类不晋直；验法：不改既定WP。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：KNO-016-S6-01→WP-G1-09；KNO-017-S6-01→WP-G1-09。

**API原逐ID核验入口**（同一服务只做一次；源handler兼容、真实角色/对象/负例；未准入不运行）：
- API-012 GET /api/explore/entities/:id（HOLD）：已登录后明确423 qualified_projection_required，无合格实体详情；X-01；合法目标资格、实体版本和证据；原动作 API-012→FA-043-01/FA-047-02。 [查路由](../../../../apps/web/app/api/explore/entities/[id]/route.ts)
- API-013 GET /api/explore/events/:id（HOLD）：已登录后明确423，事件详情未接；X-01；事件版本证据与资格；原动作 API-013→FA-046-01。 [查路由](../../../../apps/web/app/api/explore/events/[id]/route.ts)
- API-014 GET /api/explore/relations/:id（HOLD）：已登录后明确423，关系详情未接；X-01；关系方向时间及证据资格；原动作 API-014→FA-043-02。 [查路由](../../../../apps/web/app/api/explore/relations/[id]/route.ts)
- API-017 GET /api/explore/sessions/:id/surfaces（P/E3）：Owner-only但全局relation summary，不同于session焦点资格矩阵；X-01/X-03；情境与实际资格；原动作 API-017→FA-042-02。 [查路由](../../../../apps/web/app/api/explore/sessions/[id]/surfaces/route.ts)
- API-019 GET /api/explore/spatial/compare（P/E3）：返回summary timeline，无具体多期比较参数；X-04；真实对比而非简单覆盖统计；原动作 API-019→FA-045-02。 [查路由](../../../../apps/web/app/api/explore/spatial/compare/route.ts)
- API-059 POST /api/explore/sessions/:id/query（E3）：Owner-only后runResearch(question)无合法ledger/context，缺业务HOLD映射；A17 E3/HOLD：guardRoute owner-only后runResearch(question.trim())无ledger/可信session焦点上下文；prerequisite明确PERSISTENT_TOOL_LEDGER_REQUIRED等HOLD且无合法授权不允许外发；原动作 API-059→FA-040-01/FA-041-01/FA-050-02。 [查路由](../../../../apps/web/app/api/explore/sessions/[id]/query/route.ts)
- API-X02 POST /api/explore/sessions/:id/insight-views（E3/HOLD）：Owner-only但generateInsightView(question)缺auth，helper拒绝返回null且200 false；A17 E3/HOLD双前置：图见Route owner-only但无auth传generator→helper拒绝null，即便补auth仍runResearch(question)无ledger及合法上下文；必须同时具授权/账本/焦点/资格并保证安全HOLD，不能仅传auth或生成任意图；原动作 API-X02→FA-X-017。 [查路由](../../../../apps/web/app/api/explore/sessions/[id]/insight-views/route.ts)

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-040-01 点击换视角追问 [E3/HOLD]：X-02/X-03/API059；关联API-059。
- FA-040-02 切换时间/空间解释角度 [SCOPE/E5]：体验§4.1/4.4、X-01/X-04。
- FA-041-01 提交自然语言历史问题 [E3/HOLD]：X-02/X-03/MOH-012；关联API-059。
- FA-042-01 切换时间空间关系故事模式 [SCOPE/P]：体验§4.2/4.4、X-01/X-04。
- FA-042-02 查看该模式所需资产资格 [P/E3]：X-01/X-03/API017；关联API-017。
- FA-043-01 点选人物地点关系节点 [HOLD]：X-01/API012；关联API-012。
- FA-043-02 点选关系线看形成原因 [HOLD]：X-01/API014；关联API-014。
- FA-045-02 比较多时段地理关系 [P/E3]：X-04/API019；关联API-019。
- FA-046-01 点击历史时间轴事件 [HOLD]：X-01/API013；关联API-013。
- FA-046-02 移动时间指针比较变化 [SCOPE/HOLD]：X-01/X-04。
- FA-047-02 从检索结果定位到关系图 [P/E3]：X-01/X-02，C-01；关联API-012。
- FA-048-02 切换原件细读和叙事摘要 [SCOPE/P]：X-01/X-04/S-03。
- FA-050-02 从墨痕叙事发起追问 [E3/HOLD]：X-02/G-05/API059/MOH-006；关联API-059。
- FA-X-017 EXP生成图见按钮 [E3/HOLD]：X-01/X-04/M5-02；关联API-X02。
- FA-X-019 EXP时间线显示全部切换 [SCOPE/P]：X-01/X-04。

</details>

[回到 WP-G5-01 施工范围与验收](#wp-g5-01-scope) · [统一准出](README.md#card-close)

<a id="wp-g5-03-delta"></a>

### A18 WP-G5-03 定点工程依据

**现行主核：3项。** EXP-029 EXP-007 EXP-008 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W5a逐证据时空、S1—S5与原合格API018；地图/原图/配准/精度与文字位置分离，真实topic及合法权利，缺证安全降级；复杂媒介门不改。

<details>
<summary>展开 WP-G5-03 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接8条；不是8个新工程任务）**：

- **X04-FINAL-02**（原HOLD）：0空间claim/link/applicability且PostGIS无，S1–4数据/方法门；验法：获准方法/真实合格证据、适用空间及必要运行条件；不把缺数据等同可直接安装依赖。
- **X04-FINAL-03**（原HOLD）：S5 visuals空、原件权利资格未验；验法：合法原图精确版本、权利、资格及可解释定位；不展示未授权内容。
- **X04-FINAL-04**（原RELATION）：EXP007/008无直接Mapping/WP；验法：不强归X04。
- **X04-FINAL-05**（原CORRECTION）：EXP006直X01上下文X04；EXP029直X04 G5-03；验法：不改既定范围。
- **X04-FINAL-06**（原POS）：Batch14专题隔离、标识及空态已证；验法：不重做。
- **X04-FINAL-07**（原E5/HOLD）：真实数据不足，空间/S5正向未验；验法：真实授权空间/原图正向、错版/撤权拒绝；不重跑空态。
- **X04-FINAL-01**（原POS）：API018、控制读函数、面板、几何失败关闭已有；验法：不证明正向空间。
- **X01-FINAL-08**（原POS）：空间S1–S5属于X04/G5-03而非X01关系图；验法：不计关系图PASS。

**API原逐ID核验入口**（同一服务只做一次；源handler兼容、真实角色/对象/负例；未准入不运行）：
- API-018 GET /api/explore/spatial（P/HOLD）：认证、topic、DB签名token及空间证据，缺合格对象/H-18未证；X-04；主题隔离与合法时空精度；原动作 API-018→FA-045-01。 [查路由](../../../../apps/web/app/api/explore/spatial/route.ts)

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-044-01 缩放平移及图层开关 [SCOPE/HOLD]：X-04/H-18，五种证据表达。
- FA-044-02 恢复默认视角 [SCOPE/E5]：X-04/X-02。
- FA-045-01 请求历史地理投影 [P/HOLD]：X-04/H-18，来源精度/误差；关联API-018。
- FA-X-018 EXP图例说明入口 [SCOPE/HOLD]：X-04/H-18。

</details>

[回到 WP-G5-03 施工范围与验收](#wp-g5-03-scope) · [统一准出](README.md#card-close)

<a id="wp-g5-05-delta"></a>

### A18 WP-G5-05 定点工程依据

**现行主核：1项。** EXP-031 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W2b1 P08精准闭包、旧964无版边不猜、独立实际目标消费；EXP031正式主核，相关Admin影响/Studio源/发布/Personal引用按原域消费。共享闭包仅一次。

<details>
<summary>展开 WP-G5-05 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接2条；不是2个新工程任务）**：

- **RC-SHARED-09**（原E1/E3；配合WP-G1G2-02/WP-G1-08）：精准Revision依赖失效、下游结果级重核不全；验法：精确依赖绑定、失效事件结果级传播、撤权清除且不受影响有效结果保留；不以局部资格删除冒充传播。
- **WP-G5-05-S6-IND-02**（原E4）：964世界依赖边无精确修订钉扎，不能从对象级猜测；保留LEGACY_UNPINNED，可信边才迁移；验法：仅在来源能证明两端精确修订时纳入影响闭包。将无版本边与已钉版边混测，前者保持 LEGACY_UNPINNED 并报告未知，后者只影响对应版本，不按最新版倒填。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：KNO-021-S6-01→WP-G1-07；KNO-023-S6-01→WP-G1-07；GAT-010-S6-01→WP-G1G2-02；ADM-017-S6-01→WP-G1G2-02；RC-SHARED-10.a→WP-G7-05；ADM-032-S6-01→WP-G1G2-02；PER-004-S6-01→WP-G6-03。

**API原逐ID核验入口**（同一服务只做一次；源handler兼容、真实角色/对象/负例；未准入不运行）：
- API-048 POST /api/admin/assets/:id/invalidation-requests（HOLD）：operator调用撤销桥正确503，不代签；GAT-010/EXP-031；P08精准撤权；原动作 API-048→FA-058-02。 [查路由](../../../../apps/web/app/api/admin/assets/[id]/invalidation-requests/route.ts)
- API-053 POST /api/admin/rights/invalidate（HOLD）：独立Gate revoke桥503，无operator代Reviewer；GAT-010/P08/EXP-031；原动作 API-053→FA-059-02。 [查路由](../../../../apps/web/app/api/admin/rights/invalidate/route.ts)

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-058-02 查看资产详情并申请撤权 [HOLD]：GAT-010/API048；关联API-048。
- FA-059-02 发起定向撤权 [HOLD]：GAT-010/API053；区别权限与知识资格；关联API-053。

U07跨API配合：FA-X-030→WP-G1G2-02。

</details>

[回到 WP-G5-05 施工范围与验收](#wp-g5-05-scope) · [统一准出](README.md#card-close)
