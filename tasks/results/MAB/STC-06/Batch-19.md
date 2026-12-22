# 19｜WATCH 双向交接与个人行为

STC-05 负责适配，STC-02/04 各守源端。18 供 EXP 来源，16 负责消费，10、12 供个人服务。只处理已准入适配，禁止扩充未准入能力。XWK-009 原始准入已按 Blob 核对，见 [原件](../MAB_第五步第一阶段步骤1.4_第二百二十九批XWK-009_WATCH至PersonalSpace交接B线定点整改准入核验报告_20261219_V0.1.md)。

**依赖与并行**　16供版本，EXP往返按18，个人行为按10/12，进度复用17。独立动作不互锁。

**主责能力（8）**　WAT-012 WAT-013 WAT-014 WAT-015 WAT-016 WAT-018 XWK-008 XWK-009

**[已有实现与余项](README.md#reuse)**　沿用 WatchGallery、个人保存接口和已验进度。C-03页面仍显示未接入，C-05按钮禁用。仅补获准的目标适配与往返，禁止绕开Personal服务。

**整卡准出**　核WATCH与EXP双向交接，按C-05许可核收藏、札记、继续与个人入口，测重试、异主、错版、撤权和返回。 保留WAT-013及014/015/016/018原限制。未准入只核禁用与原因，禁止绕过个人服务或扩大延期。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## WP-G3-05

<a id="wp-g3-05-scope"></a>

**施工承接**　主核 3 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 定点整改｜WAT-012 XWK-008
- 追溯不增项｜WAT-013

**复用**　XWK-008 ← [WP-G5-04](Batch-18.md#wp-g5-04-scope)。共享证据按动作引用。

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- WAT-013｜C-03，仅核起源锚点与版本限制，无法验证时保留未接通，不新增写入。

**原整改与关联范围**　WAT-012 XWK-008

- 依据见 B3 C-03@3104+6665、W-01@2843+6574。
- 定位 `apps/web/app/watch/page.tsx` → `apps/web/lib/watch-entry.ts` → `apps/web/app/watch/WatchGallery.tsx` → `apps/web/app/explore/ExploreWorkbench.tsx`
- 搜索 `selectWork` L253。
- 入口解析尚不能证明双向接通。WATCH 端重取作品资格，按对象、修订和 ReturnAnchor 完成交接及回执。
- **验收**　验证去向、返回、撤回和目标缺失。仅两项交接要求，WAT-013/XWK-013 证据不足不准入。无真实往返保持 NOT_CONNECTED。
- [整改原件](../MAB_第五步第二阶段WP-G3-05_C-03_EXP与WATCH目标端连接要求定点依据报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G3-05_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G3-04

<a id="wp-g3-04-scope"></a>

**施工承接**　主核 5 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 定点整改｜WAT-014 WAT-015 WAT-016 WAT-018 XWK-009

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- WAT-014 WAT-015 WAT-016 WAT-018｜C-05/W-05，按原DEFER核收藏、稍后继续、札记及个人入口处于安全禁用。解除须另有适用依据，不能由进度保存推定个人写入获准。

**C-05判定**　XWK-009仅核已准入的最小引用交接、目标端鉴权、收藏去重与回执，不能推定札记、稍后继续、个人入口开放。逐行为核B3 C-05所列H-03—05、09、10、14、15及适用合同，引用已解除的证据。10/12/17端点与权限就绪仍须有覆盖该行为的正式解除依据。未解除留禁用证据，正向标DEFER或NOT_CONNECTED，通知20核签收影响。

**原整改与关联范围**　XWK-009

- 依据见 B3 C-05@3127+6691、W-05@2909+6626、SEC §12.2。
- 定位 `apps/web/app/watch/WatchGallery.tsx` → `apps/web/lib/personal-api.ts` → `apps/web/lib/personal-behavior-contract.ts` → `apps/web/app/api/personal/saves/route.ts` → `apps/web/app/api/personal/collections/[collectionId]/items/route.ts`
- 用户明确动作后向 Personal Adapter 交最小 TypedRef、修订和上下文，目标独立核本人或有效委托，返回可核 Receipt。
- **验收**　撤权和错人拒绝，重试不重复收藏。不得直写个人库，不扩至 WAT-014/015/016/018。Live 未接通保持 NOT_CONNECTED。
- [整改原件](../MAB_第五步第二阶段WP-G3-04_W-05_C-05_WATCH至Personal适配边界定点依据报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G3-04_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-06、R-09。
