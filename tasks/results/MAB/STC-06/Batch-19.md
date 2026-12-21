# 19｜WATCH 双向交接与个人行为

STC-05 负责适配，STC-02/04 各守源端。18 供 EXP 来源，16 负责消费，10、12 供个人服务。只处理已准入适配，禁止扩充未准入能力。XWK-009 原始准入已按 Blob 核对，见 [原件](../MAB_第五步第一阶段步骤1.4_第二百二十九批XWK-009_WATCH至PersonalSpace交接B线定点整改准入核验报告_20261219_V0.1.md)。

## WP-G3-05

WAT-012 XWK-008

- 依据见 B3 C-03@3104+6665、W-01@2843+6574。
- 定位 `apps/web/app/watch/page.tsx` → `apps/web/lib/watch-entry.ts` → `apps/web/app/watch/WatchGallery.tsx` → `apps/web/app/explore/ExploreWorkbench.tsx`
- 搜索 `selectWork` L253。
- 入口解析尚不能证明双向接通。WATCH 端重取作品资格，按对象、修订和 ReturnAnchor 完成交接及回执。
- **验收**　验证去向、返回、撤回和目标缺失。仅两项交接要求，WAT-013/XWK-013 证据不足不准入。无真实往返保持 NOT_CONNECTED。
- [整改原件](../MAB_第五步第二阶段WP-G3-05_C-03_EXP与WATCH目标端连接要求定点依据报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G3-05_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G3-04

XWK-009

- 依据见 B3 C-05@3127+6691、W-05@2909+6626、SEC §12.2。
- 定位 `apps/web/app/watch/WatchGallery.tsx` → `apps/web/lib/personal-api.ts` → `apps/web/lib/personal-behavior-contract.ts` → `apps/web/app/api/personal/saves/route.ts` → `apps/web/app/api/personal/collections/[collectionId]/items/route.ts`
- 用户明确动作后向 Personal Adapter 交最小 TypedRef、修订和上下文，目标独立核本人或有效委托，返回可核 Receipt。
- **验收**　撤权和错人拒绝，重试不重复收藏。不得直写个人库，不扩至 WAT-014/015/016/018。Live 未接通保持 NOT_CONNECTED。
- [整改原件](../MAB_第五步第二阶段WP-G3-04_W-05_C-05_WATCH至Personal适配边界定点依据报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G3-04_AI辅助独立技术复核记录_20261221_V0.1.md)

仅限所列动作，既有迁移只作证据。追溯 3.2 整改条目 R-06、R-09。
