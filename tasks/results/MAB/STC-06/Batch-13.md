# 13｜HOME 发现、视图与附近

STC-02。沿用 04 全局壳。公开作品卡依赖 16，个性化依赖 10、11，历史空间依赖 14。仅限制对应卡片或视图。

## WP-G4-01 · REV-G4-01-01 至 05

HOM-003 HOM-004 HOM-009 HOM-010 HOM-016 HOM-001 HOM-002

- 依据见 B3 G-02@269+6274、H-01@457+6351/H-02@468+6364。
- 定位 `apps/web/app/actions/home-feed.ts` → `apps/web/lib/read-model-bridge.ts` → `apps/web/lib/home-card.ts` → `apps/web/app/components/HomeDiscoveryStage.tsx` → `tests/e2e/stc02-home-discovery.spec.ts`
- 搜索 `readHomeDiscoveryFeedAction` L19、`renderCard` L429。
- 摘要 available 不能推导 READY。逐卡核主题、TypedRef、Revision、来源、证据、权利及 G5。当下生活连接另验 FindingRevision/G4-PL，公开作品用独立 WorkRef。 同时修正 home-perspectives.ts 的 countQualifiedCards 恒零和 HomeDiscoveryStage.tsx 的 setLiveCards([]) 固定空列表，接通合格投影与真实逐卡渲染。
- **验收**　逐主题验证 READY/SPARSE/EMPTY/ERROR 和 roam-all，缺资格不出卡，主题不串。单卡失效保留其他合法卡片，HOM-001/002 补线上逐卡与点击回返实证。
- [整改原件](../MAB_第五步第二阶段WP-G4-01_HOME_LiveFeed卡片投影与稀疏状态定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G4-01_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G4-02 · REV-G4-02-01 至 05

HOM-005 HOM-006 HOM-007 HOM-008

- 依据见 B3 H-01@457+6351/H-02@468+6364、X-04@896+6416。
- 定位 `apps/web/app/components/HomeDiscoveryStage.tsx` → `apps/web/lib/home-perspectives.ts` → `apps/web/lib/home-card.ts` → `tests/unit/stc02-home-perspectives.test.ts`
- 搜索 `selectPerspective` L415。
- 区分六主题与空间、时间、关系视图，区分视觉大小与真实层级。展示推荐理由和证据，附近区分策展、地理邻近、历史空间关系。
- **验收**　切换保持对象与焦点，多父路径可退回。拒绝定位仍可看策展线索，无授权不得个性化。D-02 DEFER，H-18 缺证不绘制。
- [整改原件](../MAB_第五步第二阶段WP-G4-02_HOME多视图多尺度推荐与附近线索定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G4-02_AI辅助独立技术复核记录_20261221_V0.1.md)

仅限所列动作，既有迁移只作证据。追溯 3.2 整改条目 R-07。
