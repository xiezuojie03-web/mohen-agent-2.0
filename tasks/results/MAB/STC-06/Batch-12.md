# 12｜私有收藏、导出与删除

STC-04，Studio 负责来源重验。10 确定本人，08 提供来源版本，02、03 约束迁移与恢复。只用隔离测试对象，禁止真实导出或删除。PD-06 约束收藏。用户数据导出、删除与受托 Agent 授权分开。

**依赖与并行**　依赖10主体，Studio收藏按08来源及06权利重验。02/03约束数据保护，11提供新增范围。

**主责能力（4）**　PER-022 PER-023 XWK-007 XWK-018

**[已有实现与余项](README.md#reuse)**　继承札记增改删和导出删除隔离验证、生产只读。核P-03六表纳入范围与面板，缺生产证据不授权删除真实用户数据。 [原验证记录](../STC06_PERSONAL_DATA_RIGHTS_ISOLATED_VERIFY_20261222.json)

**整卡准出**　核私有收藏、引用与复制、撤权、导出删除覆盖P-03六表、过期清理、例外与重试。札记复用10，19仅接WATCH动作。 只用隔离测试对象。禁止真实用户导出或删除，生产正向证据未获准时单列，不能推算通过。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## WP-G6-07 · REV-G6-07-01 至 05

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
