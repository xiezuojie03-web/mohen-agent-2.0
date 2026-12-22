# 17｜WATCH 进度与个人继续体验

STC-05 管进度，STC-04 管恢复入口。API-081 需 02 身份与 Schema 证据、16 合格修订。个人入口仅消费源端检查点，不能改写各源端状态机。

## WP-G3-02

WAT-010 WAT-017 WAT-019 XWK-015

- 依据见 B3 W-02@2861+6587/W-03@2877+6600、API §10.6—10.7、持久化 §6.4。
- 定位 `apps/web/app/api/watch/sessions/route.ts` → `packages/data-access/src/index.mjs` → `supabase/migrations/202610280950_watch_sessions.sql` → `supabase/migrations/202611020900_kad1_watch_revision_isolation.sql` → `apps/web/app/watch/WatchGallery.tsx` → `apps/web/app/watch/components/WatchResumeCard.tsx`
- 搜索 `WatchLiveGallery` L91。
- 历史 Schema 缺 Owner/Revision 绑定，2条旧行隔离。先核 RLS、GRANT 与接口，再按主体、会话和修订区分 SAVE_POSITION、END_SESSION 与完成。 按02/03核实当前三列旧表与策略，先做前向迁移演练和历史隔离，再由原专业落实获准整改、验证API-081。
- **验收**　结束时原子保存末位置和回执，重复结束幂等，过时 CAS 拒绝，ENDED 不复活。WAT-010未证明隔离前禁止真实业务读写。补齐后实测同人同修订续看、异主异版拒绝、撤权与恢复。
- [整改原件](../MAB_第五步第二阶段WP-G3-02_W-02_W-03_WatchSession进度隔离与结束回执定点依据报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G3-02_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G6-04 · REV-G6-04-01 至 06

PER-008 PER-009 PER-010 PER-011 XWK-010 PER-025

- 依据见 B3 P-03@2293+6561、§11.7.11.4。
- 定位 `apps/web/app/personal/components/LiveRegionPanels.tsx` → `apps/web/app/personal/PersonalSpaceWorkbench.tsx` → `apps/web/app/api/explore/sessions/[id]/route.ts` → `apps/web/app/api/watch/sessions/route.ts` → `apps/web/app/api/studio/research-tasks/[id]/resume/route.ts` → `apps/web/lib/studio-research.ts`
- 搜索 `LiveResumePanel` L108。
- 按来源适配 ResumeItem，目标端重验 Owner、修订和 CheckpointRef。EXP 元数据、WATCH 旧行及 Studio 通用 Operator 恢复都不能直接当本人恢复。
- **验收**　分别验证 15、16、01 的可恢复范围。撤权、失效或缺检查点拒绝恢复且可返回。PER-025 第7类无新增施工。
- [整改原件](../MAB_第五步第二阶段WP-G6-04_PersonalResume与来源工作面Checkpoint适配定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G6-04_AI辅助独立技术复核记录_20261221_V0.1.md)

仅限所列动作，既有迁移只作证据。追溯 3.2 整改条目 R-06、R-09、R-10。
