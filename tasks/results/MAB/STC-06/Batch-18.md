# 18｜HOME、EXP 到目标工作面

STC-02 负责来源，STC-03/05 负责目标。13、14 供源，05 确认 U0，16 验消费。按连接分别放行。只改交接参数和返回，不复制目标业务。

## WP-G4-03 · REV-G4-03-01 至 05

XWK-001 XWK-002 XWK-003 HOM-011 HOM-012 HOM-013 HOM-015

- 依据见 B3 §3.7 C-01@3090+6639/C-02@3097+6652/C-07@3154。
- 定位 `apps/web/app/components/HomeDiscoveryStage.tsx` → `apps/web/lib/home-card.ts` → `apps/web/app/page.tsx` → `apps/web/app/studio/page.tsx` → `apps/web/app/api/studio/research-tasks/route.ts` → `apps/web/lib/studio-research.ts`
- 搜索 `exploreHref` L86、`watchHref` L108。
- HOME→EXP 传主题与对象，→WATCH 传合格作品引用，→Studio 传最小 origin_context。沿用 05 的指纹、Brief 与来源谱系。
- **验收**　逐条检查目标重验、拒绝后返回原卡与焦点，重复确认不重复建任务。GL-013 仅限制 HOM-013/C-07 实际入口。
- [整改原件](../MAB_第五步第二阶段WP-G4-03_HOME跨工作面源端适配定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G4-03_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G5-04 · REV-G5-04-01 至 05

EXP-027 XWK-001 XWK-004 XWK-005 XWK-008

- 依据见 B3 §3.7 C-01@3090+6639/C-03@3104+6665/C-08@3170。
- 定位 `apps/web/app/explore/page.tsx` → `apps/web/app/explore/ExploreWorkbench.tsx` → `apps/web/app/lib/mohen/types.ts` → `apps/web/app/studio/page.tsx` → `apps/web/app/studio/StudioWorkbench.tsx`
- 搜索 `stepBack` L500。
- EXP 接收 C-01，向 WATCH 发送 C-03 焦点，独立向 Studio U0 发 C-08。Envelope 和锚点不授予权限。
- **验收**　返回保留精确来源与焦点，错主题、过期版本拒绝。未确认不落 Brief。C-08 不新增 X-05，也不自动继承 C-07 权利。
- [整改原件](../MAB_第五步第二阶段WP-G5-04_EXP跨工作面接入交接与返回定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G5-04_AI辅助独立技术复核记录_20261221_V0.1.md)

仅限所列动作，既有迁移只作证据。追溯 3.2 整改条目 R-07、R-08。
