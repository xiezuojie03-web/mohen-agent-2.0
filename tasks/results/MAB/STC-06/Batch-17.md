# 17｜WATCH 进度与个人继续体验

STC-05 管进度，STC-04 管恢复入口。API-081 需 02 身份与 Schema 证据、16 合格修订。个人入口仅消费源端检查点，不能改写各源端状态机。

**依赖与并行**　进度需02与16合格版本。个人入口依赖10，分别接11旅程、15探索、16观看和01/05任务。各来源独立。

**主责能力（10）**　PER-008 PER-009 PER-010 PER-011 PER-025 WAT-010 WAT-017 WAT-019 XWK-010 XWK-015

**[已有实现与余项](README.md#reuse)**　继承API-081本人同版切章、刷新恢复第3章和版本推进。重点复验慢响应覆盖手动切章、撤权与来源适配，个人续接单独判定。 [原验证记录](../STC06_WATCH_PROGRESS_PROD_POSITIVE_VERIFY_20261222.json)

**整卡准出**　继承同人同版续看，修复迟到恢复覆盖主动跳章并测慢响应、切版、并发、结束幂等。个人入口逐源重验主体与版本，验证恢复、撤权、失效及返回。 未启用适配器明示不可恢复。不得直连观看表，禁止将旧行或通用恢复权当个人检查点。PER-025按原范围核证。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## WP-G3-02

<a id="wp-g3-02-scope"></a>

**施工承接**　主核 4 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 核补充范围｜WAT-019
- 定点整改｜WAT-017 XWK-015
- 仅核生产证据｜WAT-010

**原整改与关联范围**　WAT-010 WAT-017 WAT-019 XWK-015

- 依据见 B3 W-02@2861+6587/W-03@2877+6600、API §10.6—10.7、持久化 §6.4。
- 定位 `apps/web/app/api/watch/sessions/route.ts` → `packages/data-access/src/index.mjs` → `supabase/migrations/202610280950_watch_sessions.sql` → `supabase/migrations/202611020900_kad1_watch_revision_isolation.sql` → `apps/web/app/watch/WatchGallery.tsx` → `apps/web/app/watch/components/WatchResumeCard.tsx`
- 搜索 `WatchLiveGallery` L91。
- 历史 Schema 缺 Owner/Revision 绑定，2条旧行隔离。继承已验证迁移，核 RLS、GRANT 与接口，再按主体、会话和修订区分 SAVE_POSITION、END_SESSION 与完成。 三列旧表为迁移前事实。按02/03核现行表、隔离证据及API-081，已验迁移不重做。
- **验收**　结束时原子保存末位置和回执，重复结束幂等，过时 CAS 拒绝，ENDED 不复活。WAT-010未证明隔离前禁止真实业务读写。补齐后实测同人同修订续看、异主异版拒绝、撤权与恢复。
- [整改原件](../MAB_第五步第二阶段WP-G3-02_W-02_W-03_WatchSession进度隔离与结束回执定点依据报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G3-02_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G6-04 · REV-G6-04-01 至 06

<a id="wp-g6-04-scope"></a>

**施工承接**　主核 6 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 定点整改｜PER-008 PER-009 PER-010 PER-011 XWK-010
- 追溯不增项｜PER-025

**原整改与关联范围**　PER-008 PER-009 PER-010 PER-011 XWK-010 PER-025

- 依据见 B3 P-03@2293+6561、§11.7.11.4。
- 定位 `apps/web/app/personal/components/LiveRegionPanels.tsx` → `apps/web/app/personal/PersonalSpaceWorkbench.tsx` → `apps/web/app/api/explore/sessions/[id]/route.ts` → `apps/web/app/api/watch/sessions/route.ts` → `apps/web/app/api/studio/research-tasks/[id]/resume/route.ts` → `apps/web/lib/studio-research.ts`
- 搜索 `LiveResumePanel` L108。
- 按来源适配 ResumeItem，目标端重验 Owner、修订和 CheckpointRef。EXP 元数据、WATCH 旧行及 Studio 通用 Operator 恢复都不能直接当本人恢复。
- **验收**　分别验证11旅程、15探索、16观看、01/05任务在10授权下的可恢复范围。撤权、失效或缺检查点拒绝恢复且可返回。PER-025 第7类无新增施工。
- [整改原件](../MAB_第五步第二阶段WP-G6-04_PersonalResume与来源工作面Checkpoint适配定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G6-04_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-06、R-09、R-10。
