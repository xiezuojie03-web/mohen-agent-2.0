# 19｜WATCH 双向交接与个人行为

**第三次强制验收｜19转20前**　交 HOME、EXP、WATCH、个人空间与六面伙伴真实入口，逐项展示收藏、札记、续接及返回。缺核心行为不报验。Owner 未明确通过停在19，不得启动20。 见 [PLAN §3.4](../../../implementation/MAB/PLAN.md)。

STC-05 负责适配，STC-02/04 各守源端。18 供 EXP 来源，16 负责消费，10、12 供个人服务。只处理已准入适配，禁止扩充未准入能力。XWK-009 原始准入已按 Blob 核对，见 [原件](../MAB_第五步第一阶段步骤1.4_第二百二十九批XWK-009_WATCH至PersonalSpace交接B线定点整改准入核验报告_20261219_V0.1.md)。

**本卡依赖**　16供版本，EXP往返按18，个人行为按10/12，进度复用17。独立动作不互锁。

**主责能力（8）**　WAT-012 WAT-013 WAT-014 WAT-015 WAT-016 WAT-018 XWK-008 XWK-009

**[已有实现与余项](README.md#reuse)**　沿用 WatchGallery、个人保存接口和已验进度。C-03页面仍显示未接入，C-05按钮禁用。仅补获准的目标适配与往返，禁止绕开Personal服务。

**整卡准出**　核WATCH与EXP双向交接，按C-05许可核收藏、札记、继续与个人入口，测重试、异主、错版、撤权和返回。 保留WAT-013及014/015/016/018原限制。未准入只核禁用与原因，禁止绕过个人服务或扩大延期。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## 本卡施工速查

**动工边界**　C-05 未准入的动作只验禁用与零写入。WAT-013 只追溯，不能从已有进度恢复推定收藏或札记放行。原保留、继承或补证范围 WAT-013 WAT-018 WAT-014 WAT-015 WAT-016。[按本卡筛准入](Sources.md#scope-filter)，后续明确授权仅覆盖对应动作；未列项也须核原限制。

**双向分别核销**　C-03 用相同来源和版本分测两个方向，记录目标验权、准确章节或焦点、撤权拒绝及原路返回。C-05 对获准动作才测写入；DEFER 项验禁用和零写入，不能计作接通。

先核下表对应的现有回执，仍有差额才动工。左列定位原范围、代码与验收，右列核设计增量、限制和明细。中列是重点用例，整卡准出仍覆盖全部适用项。按 [专业合同索引](Sources.md#contracts) 取对应条款。

| 工作包 | 核差动作与预期结果 | 设计与明细 |
|---|---|---|
| [WP-G3-04](#wp-g3-04-scope) · 个人动作 | 按 C-05 当前许可核收藏、札记与继续入口；已准入动作重试不重复，异主拒绝。未接通项保留限制，复用个人服务。 | [情境 §11](../../../../specs/EXPERIENCE_CONTRACT.md) · [个人 §9](../../../../tasks/implementation/PDW/唯一设计初稿交付包/技术规范/Personal%20Space/PersonalSpace个人兴趣脉络与继续体验技术规范_V1.1.md) · [逐项验法](#wp-g3-04-delta) |
| [WP-G3-05](#wp-g3-05-scope) · 双向交接 | 分别从 WATCH 和 EXP 出发，核同版章节、对象及返回焦点。错版或撤权拒绝，两方向分别留回执。 | [情境 §11](../../../../specs/EXPERIENCE_CONTRACT.md) · [WATCH §10](../../../../tasks/implementation/PDW/唯一设计初稿交付包/技术规范/WATCH/WATCH作品浏览沉浸消费与跨面交接技术规范_V1.1.md) · [EXP §10](../../../../tasks/implementation/PDW/唯一设计初稿交付包/技术规范/EXP/EXP探索导演与探索对象状态技术规范_V1.1.md) · [逐项验法](#wp-g3-05-delta) |

## WP-G3-05

**A18现行增量**：同卡末节 “A18 WP-G3-05 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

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

**A18现行增量**：同卡末节 “A18 WP-G3-04 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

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

## A18审计后现行工程定点依据（W6b；原卡承接增量）

本节承接唯一综合审计§12.14—12.15及原308策略表a18_现行字段，原WP/主责/顺序、已验正证与准入纪律不变。下列精确单元按原责任落位，每ID仅此一主记录，其余为配合/共享、保留或检验，不是新施工计划或根因计数。若有冲突，仅按现行正式专业合同、A17收窄、真实差额核定。先看本卡直接适用段和原角色/授权。原旧实现状态只作形成时证据。

<a id="wp-g3-04-delta"></a>

### A18 WP-G3-04 定点工程依据

**现行主核：5项。** WAT-018 WAT-014 WAT-015 WAT-016 XWK-009 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W3a C05 Envelope/目标；W4a/w4b个人范围只引用，不另建Personal表，C05原DEFER/NOT_CONNECTED及未准入动作不放开，实际Resume局部证据非全链。

<details>
<summary>展开 WP-G3-04 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接3条；不是3个新工程任务）**：

- **RC-SHARED-08**（原HOLD）：WATCH显式收藏/札记/继续行为仍DEFER/NOT_CONNECTED；验法：按专项批准后精确Work/Revision/Chapter/ReturnAnchor及消费者授权再接，禁用/零写入正确；不同于已证Resume。
- **W-05-FR2**（原HOLD）：C05禁用零禁止写入已证；preferences读取不是显式WATCH动作；验法：保持DEFER与Grant门禁。
- **XWK-009-S6-01**（原E3候选/E5与DEFER）：E3候选/E5与DEFER【仅同一实施子句引用RC-SHARED-08→WP-G3-04，保留独立验收】；验法：先按原依赖解除及正式准入，合法Owner显式收藏/札记/Resume、exact WorkRevision/权限/幂等/回读及返回，撤权/错版拒绝，不自动写个人数据。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：MOH-013-S6-01→WP-G4-04。

</details>

[回到 WP-G3-04 施工范围与验收](#wp-g3-04-scope) · [统一准出](README.md#card-close)

<a id="wp-g3-05-delta"></a>

### A18 WP-G3-05 定点工程依据

**现行主核：3项。** WAT-012 WAT-013 XWK-008 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W3a C03双方向原适配；W4a精确章/媒资、W5a EXP逐边；已有窄WATCH→EXP及返回局部正证继承，反向真实合法来源未证，XWK013不增加任务。

<details>
<summary>展开 WP-G3-05 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接3条；不是3个新工程任务）**：

- **XWK-008-S6-01**（原E3/E5）：E3/E5；验法：保留现有C-03窄链，合格对象Focus/证据轨迹/Checkpoint及按目标资格重查，精确回作品章节，撤权/失效拒绝；WATCH资格并非EXP资格、不扩C-05。
- **C-03-FR2**（原POS；配合WP-G5-04）：WATCH→EXP→原WATCH第三章局部已证；相关范围RC-REVIEW-25/26；验法：继承Batch19 16/16；不外推完整EXP状态或独立EXP→WATCH。
- **C-03-FR4**（原CORRECTION；配合WP-G5-04）：C-03三直四依；XWK-013仅追溯；验法：不新增直接关系或施工。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：RC-SHARED-03.b→WP-G4-04；MOH-013-S6-01→WP-G4-04；RC-REVIEW-13→WP-G4-03；RC-REVIEW-26→WP-G5-04；X02-FINAL-02→WP-G5-02。

**API原逐ID核验入口**（同一服务只做一次；源handler兼容、真实角色/对象/负例；未准入不运行）：
- API-060 POST /api/explore/sessions/:id/return（CORRECTED/P/E5）：Owner-only return及精确WATCH revision/chapter重验已有窄证；C-03/XWK-008；其他源独立；原动作 API-060→FA-037-02/FA-049-02。 [查路由](../../../../apps/web/app/api/explore/sessions/[id]/return/route.ts)

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-037-02 从EXP返回对应WATCH位置 [P/E5]：XWK-008/013、API060；关联API-060。
- FA-049-02 返回WATCH原位置 [P/E5]：API060/XWK-008；关联API-060。

</details>

[回到 WP-G3-05 施工范围与验收](#wp-g3-05-scope) · [统一准出](README.md#card-close)
