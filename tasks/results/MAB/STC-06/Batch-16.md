# 16｜WATCH 正式消费与私有媒资

STC-05。依赖 09 合法发布、08 正文、03 字节。只改消费及代理，禁止代签资格或放宽权利。

**依赖与并行**　正文来自08，消费需09合法发布。03仅限制相关媒资。已有合法作品可做独立回归。

**主责能力（14）**　WAT-001 WAT-002 WAT-003 WAT-004 WAT-005 WAT-006 WAT-007 WAT-008 WAT-009 WAT-011 WAT-020 WAT-021 XWK-006 XWK-017

**[已有实现与余项](README.md#reuse)**　继承旧修订公开消费、匿名出处修复及撤回拒绝。媒资为空未触发真实字节、错哈希及越权路径，先找合法样本再验代理。

**整卡准出**　WATCH接墨痕精确作品与章节。核目录、详情、播控、时码与历史时间、出处、Studio发布后可读、撤回拒读、合法媒体哈希和权限。17接进度，19接交互。 缺真实合法媒资只挂媒资。旧作回归不能替代主作品，禁止泄露内部出处。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## WP-G3-01 · REV-G3-01-01 至 02

<a id="wp-g3-01-scope"></a>

**施工承接**　主核 13 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 继承核差｜WAT-007 WAT-008
- 核补充范围｜WAT-002 WAT-009 WAT-011
- 定点整改｜WAT-001 WAT-004 WAT-005 XWK-006 XWK-017
- 仅核生产证据｜WAT-006 WAT-021
- 追溯不增项｜WAT-003

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- WAT-002 WAT-003 WAT-007 WAT-008 WAT-009 XWK-006｜W-01/C-04，09供发布指针，核分类、详情、目录、章节跳转及精确修订。节目时码与历史时间分离。撤回后旧深链拒读。
- WAT-006｜W-01/02，17提供位置回执，仅核播放控制与位置回执的生产证据，停止和续看区分，错版不覆盖。第6类不由本条开工。

**原整改与关联范围**　WAT-001 WAT-004 WAT-005 WAT-011 WAT-021 XWK-017

- 依据见 B3 W-01@2843+6574、C-04@3113+6678、§11.8.6。
- 定位 `apps/web/app/api/works/published/route.ts` → `apps/web/lib/publication-watch-sql.mjs` → `apps/web/lib/publication.ts` → `apps/web/lib/work-publish-qualification.ts` → `packages/data-access/src/work-qualification-reader.mjs` → `apps/web/app/watch/WatchGallery.tsx` → `tests/e2e/mab-m5-watch-revalidation.spec.ts`
- 搜索 `revalidate` L158。
- 搜索 `listWatchEligible` L449。
- 复核现有 publication-watch-sql.mjs 与正文、参考资料、媒体接口。按精确指针、修订、当前G5、watch消费范围和撤回状态逐请求重验。服务端对白名单外字段默认拒绝，含嵌套引用、附件名、私有ID与内部路径。获准引文和来源展示须各有权利依据。
- **验收**　仅来源权利变化而作品未撤回时也须及时限制受影响展示，其他合格作品仍可读。查匿名及登录响应、缓存与页面，覆盖过期、撤回、错版、无资格、真实私有媒体撤权。不能以无媒体样本或六条历史指针放行。WAT-021按原范围补证，复杂媒介 D-01 DEFER。
- [整改原件](../MAB_第五步第二阶段WP-G3-01_W-01正式作品消费公开依据查看与撤权资格重验定点依据报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G3-01_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G3-03

<a id="wp-g3-03-scope"></a>

**施工承接**　主核 1 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 核补充范围｜WAT-020

**原整改与关联范围**　WAT-020

- 依据见 B3 W-04@2893+6613、§11.8.7.2。
- 定位 `apps/web/app/api/works/media/[assetId]/route.ts` → `packages/data-access/src/rights-actions.mjs` → `packages/data-access/src/private-original-storage.mjs` → `apps/web/app/watch/WatchGallery.tsx` → `tests/e2e/private-original-http.spec.ts`
- 搜索 `parseMedia` L35。
- 私有代理逐请求核源版本、对象映射、哈希、当前资格和 access_view/display/quote 各自许可。只返回允许的内容与安全降级状态。
- **验收**　缺对象、错误哈希、越权、撤回后的新请求拒绝，无私有键或直链泄漏。媒资失败不伪造展示，真实 HTTP 未证保留限制。
- [整改原件](../MAB_第五步第二阶段WP-G3-03_W-04私有媒资降级与逐请求权利核验定点依据报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G3-03_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-04、R-05、R-06、R-11。
