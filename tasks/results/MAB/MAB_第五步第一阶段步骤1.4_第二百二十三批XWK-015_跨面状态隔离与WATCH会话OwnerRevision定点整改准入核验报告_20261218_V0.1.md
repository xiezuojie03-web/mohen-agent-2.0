# MAB第五步第一阶段步骤1.4｜第二百二十三批 XWK-015 跨面状态隔离与WATCH会话Owner/Revision定点整改准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 起始main HEAD：`0a77411e10472d93126064263a19b13aa4e00839`
- 唯一施工计划：PLAN V5.94 §4.2第一阶段步骤1.4
- 执行协议：TASK_EXECUTION_PROTOCOL V0.5；AUTHORITY_INDEX §4.4
- 策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，写入前Blob SHA `fc991b83da20b006cddf2227d9db83be20a75492`
- B3唯一施工图：V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`

## 1. 本批对象与顺序
- 严格承接第二百二十二批XWK-014（策略总表原始行299）。
- 本批唯一对象：XWK-015｜跨面状态不串用（策略总表原始行300）。
- 下一项按原始策略行序为XWK-017（原始行301）；不得按能力ID数字顺序重排。
- 本批仅准入B线定点整改要求，不执行代码、Migration、DDL、RLS/GRANT、生产数据库、备份、数据回填或部署操作。

## 2. B3 V1.42直接设计依据
- 第3.6节W-03明确WATCH会话按Owner+精确WorkRevision隔离；逐请求重验主体、Revision、G5/consumer/purpose/scope/rights；playhead_value与playhead_unit分离并保留chapter_ref/segment_ref；游客状态只可本地或明确匿名会话，不能共享登录用户进度。
- W-03明确当前真实表只有work_id/playhead/updated_at，RLS开启但0策略，两条历史行缺Owner/Revision；两条历史记录一律隔离为LEGACY_UNATTRIBUTED，不得推测用户、作品、Revision、设备或时码单位。
- W-03处理为HOLD + ADAPT；先只读核对迁移账、真实Schema/约束/行数/备份/调用方，再提出最小迁移候选；本轮不执行。H-03/H-04/H-05保持HOLD。
- 第3.7节C-04及PERSISTENCE §6.4/SECURITY §12.4要求跨面状态/交接按精确对象和Revision隔离，不能把各域局部进度混成统一状态真源。

## 3. 当前main直接工程证据

| 层 | 当前main路径与Blob SHA | 核验事实 |
|---|---|---|
| BE｜WATCH sessions API | `apps/web/app/api/watch/sessions/route.ts` `bacbfd73ff4af3a0118d7ab9e1aca0a85075d8f7` | POST/GET按可信Session uid、work_id、revision_id操作；SQL插入/查询要求owner_user_id、work_id、revision_id三元组；逐次检查当前PublishedPointer。 |
| DATA｜现有迁移 | `supabase/migrations/202610280950_watch_sessions.sql` `7d422bab498a70b5f4cbc468d8e2c1cd0c4d8b71` | 只定义work_id主键、playhead、updated_at；RLS enabled但未创建policy；与Route字段/唯一键不匹配。 |
| BE｜EXP sessions | `apps/web/app/api/explore/sessions/route.ts` `ab46bbd67dcfcf750a37abbbdba7eb7e8b89e89` | EXP会话按当前Session owner写入，保留域内独立状态。 |
| FE｜Personal | `apps/web/app/personal/PersonalSpaceWorkbench.tsx` `c9028c9c460d20bc3581cd1ec7f433fffce2feff` | Personal saves/collections/notes/grants独立读取；Live Resume/Journey仍HOLD。 |
| FE｜WATCH | `apps/web/app/watch/WatchGallery.tsx` `51ba93eb8ba40059a040885e0b1949223c2c60a9` | WATCH播放进度为局部状态；不能据Demo ResumeCard推断真实恢复。 |

- 步骤1.2第十二批路径定位报告已定位XWK-015的Personal/EXP/Studio/WATCH各域接口与watch_sessions迁移；本批再次读取Route和迁移，Blob SHA与路径报告一致。
- 当前第三步/第四步历史证据记录：生产watch_sessions只有2条历史行，均缺Owner/Revision；E2E无法验证跨用户/跨修订隔离。此处沿用历史只读审计结论，不在本批重新访问或修改生产库。

## 4. B线定点整改要求
1. 先只读核对真实迁移账、云端Schema/约束/RLS策略、表行数、备份与所有Route/Repository调用方。
2. 在独立授权后提出最小兼容迁移候选，使watch_sessions按(owner_user_id, work_id, revision_id)唯一隔离；按B3 W-03补齐必要device_scope、playhead_value/playhead_unit、chapter_ref/segment_ref字段。
3. Route POST/GET、唯一键、RLS/GRANT及服务端Session uid来源必须逐列一致；目标端逐请求重验当前PublishedPointer/G5/consumer/purpose/scope/rights。
4. 旧两条记录隔离为LEGACY_UNATTRIBUTED；不得推测Owner、Revision、设备或时码单位，不得自动回填。
5. 完成匿名/跨用户/跨Project/旧Revision/撤权拒绝、并发/幂等/跨设备恢复、迁移前后对账、备份恢复与回滚演练。
6. Personal/EXP/Studio/WATCH/Publication仍保留各自状态真源；不得新建统一跨域状态表。

## 5. 准入结论与限制
- 分类保持第5类｜工程实现缺陷，但设计依据完整。
- 准入：`BLINE_ADMIT_WATCH_SESSION_OWNER_REVISION_ISOLATION_REQUIREMENTS_ONLY`。
- 仅准入W-03定点整改要求；不授权Migration、DDL、RLS/GRANT、生产数据、备份、权限或部署操作。
- H-03/H-04/H-05/H-09保持HOLD；两条历史行LEGACY_UNATTRIBUTED；E2E NOT_VERIFIED。
- 任何数据库/迁移/备份/回滚操作均需Persistence/DB/Security/M5独立授权及阶段C明确批次。
- 本批未运行测试、CI、生产查询或生产变更。

## 6. 本批结果
- 步骤1.4正式累计：299/308（含准入HOLD/部分准入结果）。
- 四字段全空：8项；部分写入：0。
- 当前下一项：XWK-017（策略总表原始行301）。
- 本批不代表WATCH会话状态隔离已实现或通过生产验证，不解除任何HOLD/DEFER/NOT_VERIFIED。
