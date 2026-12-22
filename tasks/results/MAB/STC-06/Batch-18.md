# 18｜HOME、EXP 到目标工作面

STC-02 负责来源，STC-03/05 负责目标。13、14 供源，05 确认 U0，16 验消费。按连接分别放行。只改交接参数和返回，不复制目标业务。

**依赖与并行**　13/14提供来源，目标按05、16分别核验，逐连接放行。

**主责能力（15）**　EXP-025 EXP-026 EXP-027 HOM-011 HOM-012 HOM-013 HOM-014 HOM-015 STD-010 XWK-001 XWK-002 XWK-003 XWK-004 XWK-005 XWK-013

**[已有实现与余项](README.md#reuse)**　沿用 HOME 卡片、EXP来源和Studio委托入口，按方向核真实TypedRef、焦点返回和U0。已有跳转不能代替精确版本交接。

**整卡准出**　核首页与探索交接、起源及返回焦点，C-07/08分别预填并确认U0。EXP到WATCH传引用，19负责消费侧适配与反向返回。 GL-013只限制相应入口。不得传授权、重复建任务或把跳转当接通，XWK-013按原证据边界。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## WP-G4-03 · REV-G4-03-01 至 05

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
