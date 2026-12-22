# 11｜兴趣证据与旅程

STC-04。10 提供主体，02 约束持久化。先核已有 P-03 合同，只复用一套行为服务。本源生成旅程检查点，17消费各源检查点并组织跨面恢复。

**依赖与并行**　依赖10主体及02持久化。兴趣、旅程自身检查点可独立，不等待17。跨来源恢复交17。

**主责能力（10）**　KNO-008 PER-004 PER-005 PER-006 PER-007 PER-012 PER-013 PER-014 PER-015 PER-016

**[已有实现与余项](README.md#reuse)**　继承P-03兴趣、旅程等隔离验证及生产只读。复用 LiveRegionPanels，查本人正向写入、刷新及面板操作，勿因缺浏览器证据重建表和接口。 [原验证记录](../STC06_PERSONAL_EXPERIENCE_P03_ISOLATED_VERIFY_20261222.json)

**整卡准出**　核候选兴趣的确认与拒绝、参与记录边界、分支、暂停、归档与重放。以本人正向写入、刷新、冲突及异主拒绝证明，新增数据范围交12。 不得以停留或观看自动确认兴趣。缺持久化在授权内补服务，未证保持未接通。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## WP-G6-03 · REV-G6-03-01 至 06

<a id="wp-g6-03-scope"></a>

**施工承接**　主核 5 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 定点整改｜KNO-008 PER-004 PER-005 PER-006 PER-007

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- KNO-008｜§19.2，兴趣与主动参与分域。仅核主体、明确同意、用途、署名及撤回边界，按原受限状态处理。点击、观看均不能生成参与记录或知识事实。

**原整改与关联范围**　PER-004 PER-005 PER-006 PER-007

- 依据见 B3 P-03@2293+6561、§11.7.11.2—11.7.11.3。
- 定位 `apps/web/app/personal/components/LiveRegionPanels.tsx` → `apps/web/lib/personal-behavior-contract.ts` → `apps/web/app/personal/PersonalSpaceWorkbench.tsx` → `tests/unit/stc04-personal-behavior-contract.test.ts`
- 搜索 `LiveInterestPanel` L43。
- LiveInterestPanel 复用P-03现有服务和隔离验证，补本人真实操作。按授权接候选证据、解释、确认、拒绝和撤销，关系与时间视图共享同一对象。
- **验收**　点击、观看、停留不自动生成正式兴趣。拒绝不再显示为确认，撤权后停止使用，刷新保持状态。逐动作核H-14/H-15，未接入的部分保留 NOT_CONNECTED。
- [整改原件](../MAB_第五步第二阶段WP-G6-03_Personal兴趣脉络候选证据与用户确认定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G6-03_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G6-05 · REV-G6-05-01 至 06

<a id="wp-g6-05-scope"></a>

**施工承接**　主核 5 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 定点整改｜PER-012 PER-013 PER-014 PER-015 PER-016

**原整改与关联范围**　PER-012 PER-013 PER-014 PER-015 PER-016

- 依据见 B3 P-03@2293+6561、§11.7.11.3—11.7.11.6。
- 定位 `apps/web/app/personal/components/LiveRegionPanels.tsx` → `apps/web/app/personal/components/JourneyPanel.tsx` → `apps/web/app/personal/PersonalSpaceWorkbench.tsx` → `apps/web/lib/personal-space.ts`
- 搜索 `LiveJourneyPanel` L147。
- LiveJourneyPanel 继承既有持久化与隔离验证，补生产页面操作。按同一 Journey 组织阶段、Checkpoint、分支、暂停恢复与归档。Agent 建议经本人确认才改变正式状态。
- **验收**　切分支不覆盖原线，冲突拒绝，重放动作不重复，归档后不可静默复活。无真实服务和持久化回执保持 NOT_CONNECTED。
- [整改原件](../MAB_第五步第二阶段WP-G6-05_PersonalJourney阶段Checkpoint分支暂停恢复与归档生命周期定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G6-05_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-09。
