# 13｜HOME 发现、视图与附近

STC-02。沿用 04 全局壳。公开作品卡依赖 16，个性化依赖 10、11，历史空间依赖 14。仅限制对应卡片或视图。

**依赖与并行**　依赖04公共壳。公开作品卡需16，个性化需10/11，历史空间需14。其他专题可并行。

**主责能力（11）**　HOM-001 HOM-002 HOM-003 HOM-004 HOM-005 HOM-006 HOM-007 HOM-008 HOM-009 HOM-010 HOM-016

**[已有实现与余项](README.md#reuse)**　复用 readHomeDiscoveryFeedAction 与 HomeDiscoveryStage。先核合格投影及逐卡权限，用有效对象验证视图、推荐和附近，空态不证明需重建Feed。保留原延期。

**整卡准出**　HOME向墨痕交合格焦点。核真实来源、逐卡权利与修订、视角与尺度、推荐和附近适用边界。分别验真实合格卡、混合失效、空态、错误和18返回。 按原延期范围处理。缺合法内容仅停对应卡，空态、示例或固定零结果不证明可发现。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## WP-G4-01 · REV-G4-01-01 至 05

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
