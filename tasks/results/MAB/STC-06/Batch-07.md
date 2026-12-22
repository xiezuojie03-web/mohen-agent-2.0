# 07｜认识、证据比较与导演决策

STC-03／知识与创作。05、06 提供研究快照，02 约束读取身份。禁止为读 Claim 放宽全库权限，真实模型及费用须在既有授权内。

**依赖与并行**　依赖05/06受权快照及02读取权限。比较界面和隔离反例可先做。

**主责能力（32）**　AST-005 AST-006 AST-007 AST-009 DLG-004 DLG-005 GAT-004 GAT-005 KNO-004 KNO-005 KNO-010 KNO-012 KNO-013 KNO-014 KNO-015 KNO-016 KNO-017 KNO-018 STD-C01 STD-C02 STD-C03 STD-C04 STD-I01 STD-I02 STD-I03 STD-I04 STD-I05 STD-I06 STD-I07 STD-I08 STD-I09 STD-I10

**整卡准出**　核D03—D04、G3/G4、事实与解释分离、证据反查、时空关系和多解比较。实测方案差异、导演判断、U2确认及节拍传递，交08同版结果。 禁止扩大Claim读取权。缺模型、资格或依据仅限对应动作，候选与占位不能通过。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## WP-G1-09

STD-I01 STD-I05 STD-I09

- 依据见 B3 S-03@1385+6457/S-04@1395+6470、M5-03@1406+6743。
- 定位 `apps/web/lib/studio-research-read.ts` → `apps/web/app/studio/StudioWorkbench.tsx` → `apps/web/lib/studio-director.ts` → `supabase/migrations/20261122190000_artifact_revision_claim_revision.sql`
- 搜索 `readStudioResearchProject` L64。
- 区分 ClaimRevision、解释、证据与反例，按精确引用比较。既有 app_runtime 读取受限，97条修订中仅7条直接证据关联为历史快照。
- **验收**　缺证据显示未知，不把候选提升为事实。异主不可读，U2 确认绑定精确快照，安全读取和真实 U2 未证实保持 HOLD。
- [整改原件](../MAB_第五步第二阶段WP-G1-09_认识工作面Claim证据解释比较共享对象定点整改依据报告_20261219_V1.0.md) · [独立复核](../MAB_第五步第三阶段_WP-G1-09_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G1-02

STD-C01 STD-C02 STD-C03

- 依据见 B3 S-04@1395+6470、M5-03@1406+6743、H1_H2_H3_AND_COMPONENTS_CONTRACT。
- 定位 `apps/web/lib/studio-creation.ts` → `apps/web/app/api/studio/director-plans/route.ts` → `apps/web/app/api/studio/director-plans/[id]/select/route.ts` → `apps/web/lib/studio-director.ts` → `apps/web/app/studio/StudioWorkbench.tsx`
- 搜索 `generateDirectorPlans` L188、`selectDirectorPlan` L150。
- 保留 H1 限制。用同一研究快照比较 A/B 方案、代价与风险，逐项记录 D1—D7 的依据和边界。将 H2 取舍传给 H3，保留未选方案和 U2 回执。
- **验收**　缺依据为 UNKNOWN，选择后重载不丢理由和快照。版本变化需重新校验，失败不伪造 Provider 回执。D1—D7 已有正式依据。
- [整改原件](../MAB_第五步第二阶段WP-G1-02_DirectorPlan与H1H2导演判断共享对象定点整改依据报告_20261219_V1.0.md) · [独立复核](../MAB_第五步第三阶段_WP-G1-02_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-02、R-03。
