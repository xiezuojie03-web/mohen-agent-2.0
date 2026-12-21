# 16｜WATCH 正式消费与私有媒资

STC-05。依赖 09 合法发布、08 正文、03 字节。只改消费及代理，禁止代签资格或放宽权利。

## WP-G3-01 · REV-G3-01-01 至 02

WAT-001 WAT-004 WAT-005 WAT-011 WAT-021 XWK-017

- 依据见 B3 W-01@2843+6574、C-04@3113+6678、§11.8.6。
- 定位 `apps/web/app/api/works/published/route.ts` → `apps/web/lib/publication-watch-sql.mjs` → `apps/web/lib/publication.ts` → `apps/web/lib/work-publish-qualification.ts` → `packages/data-access/src/work-qualification-reader.mjs` → `apps/web/app/watch/WatchGallery.tsx` → `tests/e2e/mab-m5-watch-revalidation.spec.ts`
- 搜索 `revalidate` L158。
- 搜索 `listWatchEligible` L449。
- Studio 分支仅用 current_valid，动作 HOLD。要按精确指针、正文修订、有效期、当前 watch 消费资格及撤回状态重验。响应及 content 按公开字段白名单输出。
- **验收**　过期、撤回、错版本、无 watch 资格均不可见，私有引用不外发。历史6条指针不能算可消费。WAT-021 保留证据 HOLD，复杂媒介 D-01 DEFER。
- [整改原件](../MAB_第五步第二阶段WP-G3-01_W-01正式作品消费公开依据查看与撤权资格重验定点依据报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G3-01_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G3-03

WAT-020

- 依据见 B3 W-04@2893+6613、§11.8.7.2。
- 定位 `apps/web/app/api/works/media/[assetId]/route.ts` → `packages/data-access/src/rights-actions.mjs` → `packages/data-access/src/private-original-storage.mjs` → `apps/web/app/watch/WatchGallery.tsx` → `tests/e2e/private-original-http.spec.ts`
- 搜索 `parseMedia` L35。
- 私有代理逐请求核源版本、对象映射、哈希、当前资格和 access_view/display/quote 各自许可。只返回允许的内容与安全降级状态。
- **验收**　缺对象、错误哈希、越权、撤回后的新请求拒绝，无私有键或直链泄漏。媒资失败不伪造展示，真实 HTTP 未证保留限制。
- [整改原件](../MAB_第五步第二阶段WP-G3-03_W-04私有媒资降级与逐请求权利核验定点依据报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G3-03_AI辅助独立技术复核记录_20261221_V0.1.md)

仅限所列动作，既有迁移只作证据。追溯 3.2 整改条目 R-04、R-05、R-06、R-11。
