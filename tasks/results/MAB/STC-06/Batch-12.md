# 12｜私有收藏、导出与删除

STC-04，Studio 负责来源重验。10 确定本人，08 提供来源版本，02、03 约束迁移与恢复。只用隔离测试对象，禁止真实导出或删除。PD-06 约束收藏。用户数据导出、删除与受托 Agent 授权分开。

**本卡依赖**　依赖10主体，Studio收藏按08来源及06权利重验。02/03约束数据保护，11提供新增范围。

**主责能力（4）**　PER-022 PER-023 XWK-007 XWK-018

**[已有实现与余项](README.md#reuse)**　继承札记增改删和导出删除隔离验证、生产只读。核P-03六表纳入范围与面板，缺生产证据不授权删除真实用户数据。 [原验证记录](../STC06_PERSONAL_DATA_RIGHTS_ISOLATED_VERIFY_20261222.json)

**整卡准出**　核私有收藏、引用与复制、撤权、导出删除覆盖P-03六表、过期清理、例外与重试。札记复用10，19仅接WATCH动作。 只用隔离测试对象。禁止真实用户导出或删除，生产正向证据未获准时单列，不能推算通过。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## 本卡施工速查

**动工边界**　原保留、继承或补证范围 PER-022 PER-023。[按本卡筛准入](Sources.md#scope-filter)，后续明确授权仅覆盖对应动作；未列项也须核原限制。

**隔离对象**　同一预览同时放入引用、本人合法副本及有保留限制的对象。改变其中一项后用旧预览提交应拒绝；重新确认后逐项核结果和未删理由。验证七日导出清理应在无下载请求下执行。清理政策未获准不得碰生产备份，保留项不报全部删除。

先核下表对应的现有回执，仍有差额才动工。左列定位原范围、代码与验收，右列核设计增量、限制和明细。中列是重点用例，整卡准出仍覆盖全部适用项。按 [专业合同索引](Sources.md#contracts) 取对应条款。

| 工作包 | 核差动作与预期结果 | 设计与明细 |
|---|---|---|
| [WP-G6-06](#wp-g6-06-scope) · 数据权利 | 隔离对象核导出清单、分项删除、过期和重试；恢复后核保留例外。备份策略未签不报全删，禁止清除生产数据。 | [个人 §9](../../../../tasks/implementation/PDW/唯一设计初稿交付包/技术规范/Personal%20Space/PersonalSpace个人兴趣脉络与继续体验技术规范_V1.1.md) · [权限 §12.2.2](../../../../specs/SECURITY_ACCESS_CONTRACT.md) · [API §17](../../../../specs/API_TOOL_CONTRACT.md) · [逐项验法](#wp-g6-06-delta) |
| [WP-G6-07](#wp-g6-07-scope) · 收藏 | 分别测引用和合法独立副本，来源撤权重读引用须重验。删除本人副本不得删源及发布链，留对象前后关系。 | [个人 §9](../../../../tasks/implementation/PDW/唯一设计初稿交付包/技术规范/Personal%20Space/PersonalSpace个人兴趣脉络与继续体验技术规范_V1.1.md) · [权限 §12.2.2](../../../../specs/SECURITY_ACCESS_CONTRACT.md) · [逐项验法](#wp-g6-07-delta) |

## WP-G6-07 · REV-G6-07-01 至 05

**A18现行增量**：同卡末节 “A18 WP-G6-07 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g6-07-scope"></a>

**施工承接**　主核 2 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 核补充范围｜XWK-007
- 定点整改｜XWK-018

**复用**　XWK-018 ← [WP-G7-01](Batch-02.md#wp-g7-01-scope)。共享证据按动作引用。

**原整改与关联范围**　XWK-007 XWK-018

- 依据见 B3 §11.7.14、§11.7.8。
- 定位 `apps/web/app/studio/StudioWorkbench.tsx` → `apps/web/app/api/personal/saves/route.ts` → `apps/web/app/api/personal/collections/[collectionId]/items/route.ts` → `packages/data-access/src/personal-objects-repository.mjs` → `supabase/migrations/20261208122000_personal_03_personal_objects.sql`
- 搜索 `assertOwnedCollection` L132。
- 补 Studio 来源类型、适配及回执。默认 Reference 精确到修订，每读重验。仅明确授权和主动操作可 Copy 成独立个人资产。私有专题集与 Project 分离。
- **验收**　撤权后引用不可读，Copy 按独立权利处理。删除收藏不删来源。迁移和备份限制回指 02、03，无新 Mapping。
- [整改原件](../MAB_第五步第二阶段WP-G6-07_Studio至Personal连接合同与PersonalWorld真源隔离定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G6-07_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G6-06 · REV-G6-06-01 至 05

**A18现行增量**：同卡末节 “A18 WP-G6-06 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g6-06-scope"></a>

**施工承接**　主核 2 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 核补充范围｜PER-022 PER-023

**原整改与关联范围**　PER-022 PER-023

- 依据见 B3 §11.7.13、API §10.1、持久化 §6.5。
- 定位 `apps/web/app/personal/PersonalSpaceWorkbench.tsx` → `packages/data-access/src/personal-objects-repository.mjs` → `apps/web/app/api/personal/saves/route.ts` → `apps/web/app/api/personal/collections/route.ts` → `apps/web/app/api/personal/action-notes/route.ts` → `apps/web/app/api/personal/tags/route.ts`
- 搜索 `LiveDataPanel` L580。
- 单对象软删除不能代替用户级清理。按已接受的 PD-02/08 分设本人导出与删除。预览范围、排除项与版本，ZIP 含 Manifest，私有可撤销下载默认7天或更短。删除分范围、二次确认，先停消费和撤 Grant，再清关系、缓存及副本。
- **验收**　异主、过期、撤销均拒绝下载，临时副本清理留证。重试不重复，LegalHold、备份延迟、审计例外分别列示，不误删他人或来源对象。PD-02/08（PER-022/023）已决。服务缺失由本专业补实现和隔离验证，不操作真实用户数据，生产限制单列。
- [整改原件](../MAB_第五步第二阶段WP-G6-06_Personal数据导出删除与跨对象关系清理定点设计审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G6-06_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-09、R-11。

## A18审计后现行工程定点依据（W6b；原卡承接增量）

本节承接唯一综合审计§12.14—12.15及原308策略表a18_现行字段，原WP/主责/顺序、已验正证与准入纪律不变。下列精确单元按原责任落位，每ID仅此一主记录，其余为配合/共享、保留或检验，不是新施工计划或根因计数。若有冲突，仅按现行正式专业合同、A17收窄、真实差额核定。先看本卡直接适用段和原角色/授权。原旧实现状态只作形成时证据。

<a id="wp-g6-06-delta"></a>

### A18 WP-G6-06 定点工程依据

**现行主核：2项。** PER-022 PER-023 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W4b Personal V1.2 §9、SECURITY §12.2.2、API17；十类导出/分项删除、hold/备份真实清理/restore，现有17/17隔离与15只读正证不重做。实际policy/账户注销/生产删除未获证不运行。

<details>
<summary>展开 WP-G6-06 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接8条；不是8个新工程任务）**：

- **P-03-FR5.a**（原E2）：导出孤儿关系缺准确清理/表达；验法：导出可解释关系、悬空引用按合同处理，跨主拒绝。
- **P-03-FR5.b**（原E2）：删除仅lazy清理，未形成受控删除回执闭环；验法：正式授权下精确影响范围、异主/失败、不可恢复边界和清理回执；不执行当前删除。
- **P-03-FR5.c**（原E2候选；配合WP-G6-07）：Copy HOLD数据范围未完整纳入导出/删除；验法：按存量及HOLD范围核对象/引用清理；不激活Copy；A17 E2范围明确；COPY准入HOLD：导出/删除预览Copy与Reference区分明确，真实Copy合法写入HOLD；不得漏已有可处理副本，也不得实际执行真实清除。
- **P-03-FR5.d**（原E5）：真实合法导出/删除未运行；31/31仅只读预览/拒绝等切片；验法：在整改和授权后执行可控导出/删除及失败补偿，保留偏好既有正证。
- **WP-G6-06-S6-IND-02**（原E2）：导出七日到期清理仅在请求访问时lazy触发，缺具有回执的调度清除；区别于删除流程；验法：隔离样本一份到期、一份未到期，不发下载请求也应由受控清理任务处理。到期项拒读并留清理回执，未到期不变；失败可重试，受合法保留限制的分项单列。
- **WP-G6-06-S6-IND-04**（原E1）：删除预览漏Copy，历史漏P03六表及Copy计数，旧无Copy文案错误；精确影响及回执展示独立；验法：本人预览逐项列 P-03 六表与合法 Copy 的影响，区分仅引用和独立副本。确认后核历史分项计数、保留例外及源作品未变，范围改变必须重新预览。
- **WP-G6-06-S6-IND-05**（原E2）：导出未知回执重试更换key且不回读列表，可能重复导出并误报未生成；验法：模拟创建导出后断网，恢复先查本人列表及原请求，同键同范围重试只返回同一任务。未对账显示结果待确认，不能宣告失败或生成第二份。
- **PER-023-S6-01**（原D3/HOLD）：D3/HOLD；验法：明确适用参数与清理/保留状态、Receipt及复核路径；产品新权利选择才单独Owner裁决。后续真实执行需授权；现行W4b §12.11 / Personal V1.2 §9 / SECURITY §12.2.2 / L5_L8 §6 / API §17 / 个人权利/保留清除和真实同意/D00具体设计；真实政策/生产、L7/8公开/贡献准入未获证。

</details>

[回到 WP-G6-06 施工范围与验收](#wp-g6-06-scope) · [统一准出](README.md#card-close)

<a id="wp-g6-07-delta"></a>

### A18 WP-G6-07 定点工程依据

**现行主核：2项。** XWK-007 XWK-018 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W4b独立Copy与Reference/真实源益，Owner PD06既有裁决，保护已证窄Reference。A线/旧限制继续，真正本人合法Copy才清理，不删源或发布链。

<details>
<summary>展开 WP-G6-07 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接5条；不是5个新工程任务）**：

- **P-03-FR4**（原E2）：Reference Owner/Revision重验已具，仍欠逐读rights/access/purpose；验法：同精确修订逐请求权限/用途/来源撤权，拒绝后不继续读；Copy正向归12。
- **XWK-018-S6-01**（原E3/E5）：E3/E5；验法：Personal默认DENY且独立真源，合法同对象授权与授权终止，Reference/Copy/源删除边界、跨Owner及Agent消费拒绝；复用P-02/G7，不重复验证已有备份。
- **XWK-007-S6-01**（原E3/E5）：E3/E5；验法：沿PD-06/B3 §11.7.14复用Reference/Copy真源，Reference不复制正文；仅合法retain时验Copy的来源/用途、撤权、成员变化、删除独立及回源；不放宽当前门。
- **C06-F03.b**（原E5）：PD-06合法Copy生产正向和完整来源恢复未证；Reference 201局部已证；验法：真实合法Copy及来源重验/撤权/恢复；不把403或隔离库作正向。
- **WP-G6-07-S6-IND-02**（原E2）：Copy触发器只验写入rights_snapshot.retain，不从权威Studio修订重核；应用也缺当前access/purpose，保留禁止未授权写入；验法：伪造 retain=true 但源修订已撤权时拒绝且无副本。获准正例逐请求重验权威修订、当前 access、purpose 与 retain；未准入时仅核拒绝及门，不造写入。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：P-03-FR5.c→WP-G6-06。

</details>

[回到 WP-G6-07 施工范围与验收](#wp-g6-07-scope) · [统一准出](README.md#card-close)
