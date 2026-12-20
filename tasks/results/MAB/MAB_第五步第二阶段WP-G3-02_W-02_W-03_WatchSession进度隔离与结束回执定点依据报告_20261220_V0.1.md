# 墨痕2.0｜MAB第五步第二阶段｜WP-G3-02 W-02/W-03 WatchSession进度隔离与结束回执定点依据报告

版本：V0.1｜日期：2026-12-20（UTC+8）
输入main HEAD：`4adc0ad598e3f4aced1fbd1739c2b0c0b80da317`
准出状态：`READY_WITH_LIMITATIONS`

## 1. 范围

G3第二个定点工作包，原专业责任STC-05。范围：B3 W-02/W-03；能力WAT-010阅读进度、WAT-017保存当前位置、WAT-019结束本次体验、XWK-015跨面状态隔离。

不包括WAT-012 EXP↔WATCH连接、WAT-013来源起源锚点（继续待能力级映射）；不包括W-04媒资代理（WP-G3-03）或W-05/C-05 Personal适配（WP-G3-04/G6）。WatchSession不是Personal Resume。

## 2. 权威依据

PLAN V6.21 §4.2—§4.3、§5.2、§10.2—§10.5；成果标准V1.3 §10；TASK_EXECUTION_PROTOCOL V0.8；B3 V1.48 §3.6 W-02/W-03、§11.7.5、§11.8.7.1；API_TOOL_CONTRACT §10.6—§10.7；PERSISTENCE_BINDING_CONTRACT §6.4—§6.5；SECURITY_ACCESS_CONTRACT §12.4—§12.5；CP-5 G1—G7范围映射V2.1。继承G1/G2 WorkRevision/PublishedPointer正式源端结论，不重做G1/G2。

## 3. 当前main代码证据

| 文件 | Blob SHA | 事实 |
|---|---|---|
| `apps/web/app/api/watch/sessions/route.ts` | `bacbfd73ff4af3a0118d7ab9e1aca0a85075d8f7` | GET/POST按登录Owner、Work、Revision读写playhead；使用listPublished而非listWatchEligible；无scope/unit/chapter/segment/CAS/idempotency/end状态 |
| `apps/web/lib/session.ts` | `abecfa1bef76245add5c7f6d3721de6f92a04e73` | Session从OPERATOR_COOKIE经getSessionUser派生uid |
| `supabase/migrations/202610280950_watch_sessions.sql` | `7d422bab498a70b5f4cbc468d8e2c1cd0c4d8b71` | 初始表仅work_id PK/playhead/updated_at |
| `supabase/migrations/202611020900_kad1_watch_revision_isolation.sql` | `0ad5228266f5226aa89341801e0cce014c15b945` | 标注DESIGN TARGET / NOT APPLIED；只加session_id/owner/revision与基础Owner RLS |
| `apps/web/app/watch/WatchGallery.tsx` | `51ba93eb8ba40059a040885e0b1949223c2c60a9` | Live页面未调用/api/watch/sessions；章节位置只在当前页面 |
| `apps/web/app/watch/components/WatchResumeCard.tsx` | `31d4abf33d004078fcaee8e0f46171754a738e5e` | 只接收外部resume模型；Live API-081未接入 |
| `tests/e2e/stc05-watch-gallery.spec.ts` | `e339545f880e3fe96fbd864056bdff0e566681de` | Mock目录与DemoSession夹具；断言进度未接入 |
| `tests/e2e/mab-m5-watch-revalidation.spec.ts` | `9ec5bb37a34a13cd73dc54142d176348bd0e0823` | synthetic work/mock目录；测试作品资格重验，不测试真实进度持久化 |

## 4. 生产只读证据

来源：Supabase项目`mohen-cloud`，ref `fwrhxddcpkibsnmddcfl`；2026-12-20 UTC+8只读Catalog/Schema/Policy/GRANT/迁移账查询。未读取两条记录原始值。

| 项目 | 实际结果 |
|---|---|
| public.watch_sessions | 2行；仅work_id uuid NOT NULL、playhead numeric NULL、updated_at timestamptz NOT NULL |
| 主键 | PRIMARY KEY(work_id) |
| RLS | enabled=true；forced=false；Policy=0 |
| GRANT | anon/authenticated/service_role均有SELECT/INSERT/UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER |
| mohen_app_runtime | 角色存在、rolbypassrls=false；对watch_sessions无表GRANT |
| service_role | rolbypassrls=true；不得作为普通WATCH API运行身份 |
| Migration Ledger | 最新20261209140000；目标202611020900未登记 |

两条历史行缺少Owner/Revision字段，保持LEGACY_UNATTRIBUTED。没有读取其playhead或任何可识别个人内容。Route实际DATABASE_URL运行角色未确认，不推断其为mohen_app_runtime或service_role。

## 5. 设计/工程差异

1. WAT-010：前端未调用API-081；后端Route虽存在，但listPublished不等于当前WATCH资格/rights重验；生产Schema与Route字段不匹配。
2. WAT-017：现有界面明确说明仅页面内有效；没有真实用户保存、刷新/退出/重入恢复E2E。
3. WAT-019：当前API/Schema没有session_state、ended_at、completion_state、exit_reason或结束回执；末章停止/页面卸载不能替代业务结束。
4. XWK-015：B3要求Principal/Owner、精确WorkRevision、session/device scope、单位和章节隔离；生产表仅work_id主键，无法实现。
5. 目标迁移不完整：202611020900未应用；即使应用，也缺scope、playhead单位、chapter/segment、CAS、幂等回执、结束状态和两条旧行隔离；不得原样应用。
6. RLS/GRANT：RLS开启但无Policy、FORCE RLS=false；anon/authenticated虽有表级GRANT但无Policy，service_role绕过RLS；mohen_app_runtime无表GRANT。Route实际连接角色未确认。

## 6. B3设计补充

唯一B3 V1.47→V1.48：
- W-02增加WAT-019结束/完成分离；
- §11.7.5.1增加session_state、ended_at、completion_state、exit_reason；
- §11.7.5.2把请求幂等回执与当前进度行分离；
- §11.7.5.4定义SAVE_POSITION、END_SESSION、可选MARK_COMPLETE、expected_version、UNKNOWN_COMMIT_RESULT和ENDED不可复活；
- §11.7.5.5/§11.8.7.1记录本次生产只读证据；
- §11.7.5.6指出目标迁移不完整，不得原样应用；
- §11.7.5.3维持两条历史行隔离，不猜测回填。

## 7. 工程定点整改依据

| 项目 | 整改要求 | 责任/依赖 | 验收 |
|---|---|---|---|
| G302-A 资格守卫 | API-081复用当前WATCH合格目录/资格Reader；每次GET/POST重验Pointer/Revision/watch consumer/purpose/scope/G5/rights/撤权 | STC-05；依赖G1/G2/G5 | 错consumer/错scope/撤权/旧Revision/未发布均拒绝 |
| G302-B Session隔离 | 唯一键Principal/Owner+Work+Revision+scope_type+scope_ref；服务端生成/验证scope_ref | STC-05、DB/Persistence/Security | 跨Owner/跨Revision/跨设备不串用；匿名不写共享账户 |
| G302-C 进度定位 | playhead_value/unit、chapter_ref、segment_ref；单位缺失失败关闭 | STC-05 | 单位/章节/片段准确；不复制正文 |
| G302-D 并发幂等 | expected_version CAS；409冲突；append-only mutation receipt唯一键(principal_id,idempotency_key) | STC-05、Persistence/DB | 同Key同请求回放原回执；同Key异请求拒绝；未知提交先对账 |
| G302-E 结束回执 | END_SESSION原子保存最终位置并置ENDED；完成状态不推断；旧Session不可复活 | STC-05 | 显式结束后状态/位置/回执一致；页面卸载/末章/超时不写完成 |
| G302-F Schema/RLS | 完整B3目标字段；最小mohen_app_runtime权限、FORCE RLS与Owner/Principal restrictive边界；确认DATABASE_URL角色 | Persistence/DB/Security | Route字段/约束/RLS逐项一致；匿名/跨用户拒绝；service_role不用于普通API |
| G302-G 历史隔离 | 两条旧行受控备份并移入quarantine，校验数量/摘要=2 | Persistence/DB/Security | 普通Runtime/API不可见；不猜测归属、不删除 |

## 8. 责任、依赖、限制

STC-05负责Watch UI/API与进度消费；Persistence/DB负责Schema/迁移/备份/回滚；Security负责RLS/GRANT/运行身份；G1/G2提供WorkRevision/PublishedPointer源端；G5负责资格/rights；G6负责Personal Resume。H-03/H-04/H-05是后续工程实施/专业授权门，不是MAB依据准出的阻断条件。

WAT-010真实用户保存/退出/重入恢复E2E仍NOT_VERIFIED；运行角色、备份/回滚、RLS/GRANT实测未运行；两条历史行保持未绑定。本轮未执行Route、Migration、DDL、RLS/GRANT、数据写入、Storage、Runtime、部署或E2E。

## 9. 准出结论

**WP-G3-02：READY_WITH_LIMITATIONS。** WAT-019设计缺口已在唯一B3补齐；生产Schema/Route/RLS/GRANT差异由当前只读证据确认；历史孤儿隔离、责任、依赖、禁止事项和验收依据完整。真实施工/运行验证限制保留，不构成MAB HOLD。

## 10. 独立复核

二次核对B3 V1.48、API §10.6/§10.7、PERSISTENCE §6.4—§6.5、SECURITY §12.4—§12.5、Route/迁移Blob、WatchGallery/测试夹具及mohen-cloud只读Catalog证据。确认未将WatchSession与Personal Resume合并；未将旧迁移文件当作生产已应用；未将Mock/synthetic测试当作真实进度E2E；两条历史行未读取原值、未猜测归属；运行角色未知保持未知；MAB未执行生产修改。

**独立复核：PASS_WITH_LIMITATIONS。**

## 11. 下一工作包

WP-G3-03｜W-04私有媒资代理、逐请求rights/hash与缓存撤权依据。
