# 14｜EXP 证据、空间与失效

STC-02／知识资格。沿用 04 底座。14 独占检索中的 topicKey、逐结果资格和空间投影。不得新建 GIS、关系真源或第二依赖图。

**依赖与并行**　依赖04与适用公开投影，检索和拒绝测试不等待13。

**主责能力（20）**　EXP-001 EXP-002 EXP-003 EXP-004 EXP-005 EXP-006 EXP-007 EXP-008 EXP-009 EXP-010 EXP-011 EXP-012 EXP-013 EXP-014 EXP-015 EXP-018 EXP-028 EXP-029 EXP-030 EXP-031

**[已有实现与余项](README.md#reuse)**　复用搜索路由、retrieveMaterials 与现有探索舞台。先区分合格主张缺失和渲染缺陷，再核真实空间证据及单条失效。

**整卡准出**　EXP接墨痕对象与焦点，实测追问、原件、时间、空间、关系、比较、证据不足及单条失效。向15提供可恢复对象。 无合格空间主张不绘制。只沿用既有资格及依赖机制，未触发的失效不计实测。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## WP-G5-01 · REV-G5-01-01 至 07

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
- API-015 在服务端注入可信 consumer/purpose/scope，贯穿检索、时间、关系、空间比较。裸字符串不得提升为 SUPPORTED 或 FACT_EVIDENCED。
- **验收**　缺 topic 不回退全局，伪造范围拒绝，弱关系标未知。API-014 保留423，H-13/H-18/D-02 各自受限。
- [整改原件](../MAB_第五步第二阶段WP-G5-01_LiveExploreStage时空比较与关系证据读取定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G5-01_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G5-03 · REV-G5-03-01 至 05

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
