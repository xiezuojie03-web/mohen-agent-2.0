# 10｜个人授权、概览与偏好

STC-04，Host 只消费偏好。00 后可先核界面，真实 Grant 依赖 01、02 的身份及权限证据。既定产品决策直接继承。

**依赖与并行**　本人界面与04偏好合同可先做，真实Grant依赖01/02。

**主责能力（11）**　GL-015 MOH-005 PER-001 PER-002 PER-003 PER-017 PER-018 PER-019 PER-020 PER-021 PER-024

**[已有实现与余项](README.md#reuse)**　继承账号偏好保存重载、Grant隔离生命周期和生产只读结果。激活503仍受限，未获准不做真实激活。 [原验证记录](../STC06_PERSONAL_PREFERENCES_UI_RELOAD_VERIFY_20261222.json)

**整卡准出**　接个人空间墨痕，继承偏好恢复和札记增改删生产证据，核主体、资料、偏好恢复、札记列表/编辑、关联可见性、授权与撤回。供11、12、17、19复用。 PER-019/020按原限制只核证。未满足XWK-014及用途条件维持DENY/503。注销按原合同与准入处理。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## WP-G6-01 · REV-G6-01-01 至 06

<a id="wp-g6-01-scope"></a>

**施工承接**　主核 4 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 继承核差｜PER-001
- 定点整改｜GL-015 PER-002 PER-024

**配合**　XWK-014 → [WP-G7-02](Batch-01.md#wp-g7-02-scope)。只交本包对应动作的证据。

**原整改与关联范围**　PER-001 PER-002 PER-024 GL-015 XWK-014

- 依据见 B3 P-02@2278+6548、SEC §12.2。
- 定位 `apps/web/app/api/personal/principal/route.ts` → `apps/web/app/api/personal/grants/route.ts` → `apps/web/app/api/personal/grants/[grantId]/approve/route.ts` → `apps/web/app/api/personal/grants/[grantId]/revoke/route.ts` → `apps/web/app/api/personal/grants/[grantId]/events/route.ts` → `packages/data-access/src/personal-grant-repository.mjs` → `apps/web/app/personal/MyAccessPanel.tsx` → `tests/unit/stc04-personal-grant.test.mjs` → `apps/web/app/personal/PersonalSpaceWorkbench.tsx`
- 搜索 `loadIdentity` L228。
- 授权页补可见主体、受托方、数据范围、用途、动作、期限及撤权状态。默认 DENY，REQUESTED 不等于 ACTIVE。XWK-014 平台证据归 01，平台授权未证前激活维持安全拒绝，联同01补主体、范围、期限、撤权验证和服务实现，503不算激活成功。
- **验收**　越范围、过期、撤权后读取、推断和缓存复用均拒绝，审计可回读。本人访问与委托访问分开，旧提案期限不能充当授权。
- [整改原件](../MAB_第五步第二阶段WP-G6-01_PersonalDataGrant主体用途范围期限撤权与授权状态可见定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G6-01_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G6-02 · REV-G6-02-01 至 06

<a id="wp-g6-02-scope"></a>

**施工承接**　主核 7 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 核补充范围｜MOH-005
- 定点整改｜PER-003 PER-017 PER-018 PER-021
- 追溯不增项｜PER-019 PER-020

**原整改与关联范围**　PER-003 PER-017 PER-018 PER-021 MOH-005 PER-019 PER-020

- 依据见 B3 P-01@2263+6535/P-03@2293+6561、§11.7.12、API §10.1、持久化 §6.1。
- 定位 `apps/web/app/personal/PersonalSpaceWorkbench.tsx` → `apps/web/app/personal/page.tsx` → `apps/web/app/api/personal/action-notes/route.ts` → `apps/web/app/api/personal/action-notes/[noteId]/route.ts` → `apps/web/app/api/personal/tags/route.ts` → `packages/data-access/src/personal-objects-repository.mjs`
- 搜索 `LiveOverview` L380。
- 已接受PD-03（MOH-005），复用已有界面。补已读标签的呈现、札记超出前五条的访问及新建编辑。账户认证摘要不充当完整档案。账号 Preference 分开 audio_muted 与 proactive_hints_enabled，临时覆盖不回写。 札记从所选作品带入版本，区分未改与明确清空，检查空白转null和COALESCE保留旧值的组合。
- **验收**　多于五条仍可找回，冲突不覆盖。静音不关闭视觉提示，切面恢复账号设置。PER-019/020 第7类无新增施工。 重载核对清空或明确拒绝的结果，禁止无变化却递增版本并报成功。
- [整改原件](../MAB_第五步第二阶段WP-G6-02_Personal概览个人档案札记偏好与现有个人对象定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G6-02_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-09。
