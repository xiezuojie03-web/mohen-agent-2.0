# 11｜兴趣证据与旅程

STC-04。10 提供主体，02 约束持久化。先核已有 P-03 合同，只复用一套行为服务。涉及继续体验由 17 提供检查点，非依赖部分独立。

## WP-G6-03 · REV-G6-03-01 至 06

PER-004 PER-005 PER-006 PER-007

- 依据见 B3 P-03@2293+6561、§11.7.11.2—11.7.11.3。
- 定位 `apps/web/app/personal/components/LiveRegionPanels.tsx` → `apps/web/lib/personal-behavior-contract.ts` → `apps/web/app/personal/PersonalSpaceWorkbench.tsx` → `tests/unit/stc04-personal-behavior-contract.test.ts`
- 搜索 `LiveInterestPanel` L43。
- LiveInterestPanel 只有结构。按授权接候选证据、解释、确认、拒绝和撤销，关系与时间视图共享同一对象。
- **验收**　点击、观看、停留不自动生成正式兴趣。拒绝不再显示为确认，撤权后停止使用，刷新保持状态。H-14/H-15 未解除保留 NOT_CONNECTED。
- [整改原件](../MAB_第五步第二阶段WP-G6-03_Personal兴趣脉络候选证据与用户确认定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G6-03_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G6-05 · REV-G6-05-01 至 06

PER-012 PER-013 PER-014 PER-015 PER-016

- 依据见 B3 P-03@2293+6561、§11.7.11.3—11.7.11.6。
- 定位 `apps/web/app/personal/components/LiveRegionPanels.tsx` → `apps/web/app/personal/components/JourneyPanel.tsx` → `apps/web/app/personal/PersonalSpaceWorkbench.tsx` → `apps/web/lib/personal-space.ts`
- 搜索 `LiveJourneyPanel` L147。
- LiveJourneyPanel 仅占位。按同一 Journey 组织阶段、Checkpoint、分支、暂停恢复与归档。Agent 建议经本人确认才改变正式状态。
- **验收**　切分支不覆盖原线，冲突拒绝，重放动作不重复，归档后不可静默复活。无真实服务和持久化回执保持 NOT_CONNECTED。
- [整改原件](../MAB_第五步第二阶段WP-G6-05_PersonalJourney阶段Checkpoint分支暂停恢复与归档生命周期定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G6-05_AI辅助独立技术复核记录_20261221_V0.1.md)

仅限所列动作，既有迁移只作证据。追溯 3.2 整改条目 R-09。
