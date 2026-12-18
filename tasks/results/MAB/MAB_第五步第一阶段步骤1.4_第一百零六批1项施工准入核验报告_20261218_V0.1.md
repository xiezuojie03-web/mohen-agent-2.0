# MAB第五步第一阶段步骤1.4｜第一百零六批 WAT-006 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`cc9c0afe6dc86e69f411d788dae63b846acf62df`
- 执行依据：PLAN V4.70 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：WAT-006｜播放控制
- 步骤1.4计数：112/308 → 113/308
- 策略总表原始行序下一项：WAT-010｜阅读进度

## 1. 核验结论

**PRODUCTION_EVIDENCE_PATH_DEFINED_KEEP_HOLD**

WAT-006继承第四步第二批B L122及第三步原始限制，保持第6类生产证据HOLD。本批不重复能力级审查，不将其改判为A/B设计任务或工程缺陷，也不把源代码/迁移文件存在视为真实生产播放/进度链通过。

当前WatchGallery已有本地播放/暂停、按beat时码自动推进、结束停止和重播从头开始；`/api/watch/sessions`存在GET/POST进度保存/读取代码。但WatchGallery没有调用该API，播放状态仍是组件本地状态；KAD1迁移文件明确标注`DESIGN TARGET, NOT APPLIED`。因此不能证明播放状态、playhead及刷新后恢复已连接真实数据库。

**本批只定义C线补证路径，不执行真实生产播放、HTTP、Runtime、数据库或测试，不改判PASS。** 当前代码暴露的API接线/迁移状态作为补证前置事实记录，但遵守本项既有策略，不擅自重分类为B线工程任务。

## 2. 继承的既有结论

- 第四步第二批B《G5资格与Studio正式发布审查明细》Blob `252198e5692f1a06198bb2850cd02cb596e455c1` L122：WAT-006播放/暂停前端已实现；API和Owner/Revision进度模型有代码，但播放器未调用，无法证明后端持久化连接；真实播放/暂停、自动推进、离开后恢复及撤权停止消费E2E回执缺失；分类第6类生产证据HOLD。
- 当前策略总表执行前Blob `669dd6883ef619d860bb301bce31e8cdb8d95a15`：`PRODUCTION_EVIDENCE_PATH_DEFINED_KEEP_HOLD`；85=NOT_VERIFIED（触发状态未核实），79=RELATION_CONFIRMED_PRODUCTION_EVIDENCE_HOLD；不得制造生产行为/事件/数据，不以Demo/模拟数据或当前事件替代历史生产证据。
- WAT-006本项明确要求保持第三步HOLD，不把它转为设计补充或工程缺陷；本批遵守该限制。

## 3. 当前main源代码与数据目标证据

- `apps/web/app/watch/WatchGallery.tsx`，Blob `51ba93eb8ba40059a040885e0b1949223c2c60a9`：`playing`和`current`为组件本地状态；`togglePlay`控制本地播放/暂停，自动推进按beatDuration定时并在推进前调用资格重验；全文件未调用`/api/watch/sessions`。
- `apps/web/app/api/watch/sessions/route.ts`，Blob `bacbfd73ff4af3a0118d7ab9e1aca0a85075d8f7`：GET/POST分别读取/保存Owner+Work+Revision playhead，要求登录并检查当前发布；POST写入`public.watch_sessions(owner_user_id,work_id,revision_id,playhead)`，GET按Owner/Work/Revision读取。该路由存在不证明播放器已调用或生产请求成功。
- `supabase/migrations/202611020900_kad1_watch_revision_isolation.sql`，Blob `0ad5228266f5226aa89341801e0cce014c15b945`：文件首行明确标注`KAD1 DESIGN TARGET, NOT APPLIED`；包含watch_session_id、owner_user_id、revision_id、Owner RLS和唯一约束的目标定义，不能作为生产Schema已部署证据。
- B3 V1.42 §11.8.6/§11.8.7及第三步历史只读观察记录：物理`public.watch_sessions`历史观察只有work_id/playhead/updated_at，RLS开启但无policy，历史行缺Owner/Revision。该观察不是本批实时生产查询；当前物理Schema状态仍未重新验证。
- WAT-006自动播放/暂停的源代码状态、API代码及KAD1目标迁移必须与真实部署、生产数据库、真实用户请求和服务端回执分别区分；不能互相替代。

## 4. C线补证路径（仅定义，不执行）

后续仅在独立授权、KAD1迁移部署状态已由DB责任方确认、播放器与API实际连接后，才可进行：

1. **真实对象与身份：** 使用真实用户/Session，精确Published Work/Revision，记录Principal、Owner、consumer=watch、purpose/scope、当前PublishedPointer、G5/rights和时间；不使用Demo账号或合成生产事件。
2. **播放状态转换：** 在真实浏览器执行播放、暂停、继续、自动推进、到末尾停止及重播；记录每次动作对应的UI状态、请求/响应、Runtime日志和终态回执。
3. **进度持久化：** 确认播放器真实调用POST保存playhead、GET恢复playhead；记录精确Owner/Work/Revision、playhead单位、updated_at及请求关联；刷新页面/重新进入后验证同一Owner+Revision恢复，不串用其他Owner或Revision。
4. **数据库前后核验：** 在授权只读角色下验证watch_sessions物理Schema、RLS/GRANT/policy、Owner隔离、Work/Revision唯一约束、写入前后playhead；不得通过直接SQL写入制造测试结果。若KAD1迁移未正式部署，停止生产验证并继续HOLD。
5. **撤权联动：** 在获批的真实发布对象上完成正式撤回后，确认当前播放器下一次重验停止继续消费、后续playhead写入/读取与媒资请求均按当前资格失败关闭；撤回行为必须由授权Operator执行，不能在本批模拟。
6. **独立复核：** M5/WATCH/API/DB/Security责任方核对真实用户身份、WorkRevision、consumer/purpose/scope、G5/rights、请求、持久化前后状态和终态回执；缺少任一证据继续HOLD。

## 5. 本批不执行事项

- 不运行Playwright/单测/E2E，不发起生产HTTP/Runtime，不登录生产账户，不读取或修改生产DB/Storage。
- 不应用KAD1迁移，不修改WatchGallery/API Route/Repository/Schema/Migration/RLS/GRANT/索引或生产数据。
- 不创建测试作品、播放记录或合成业务事件；不以现有API路由、Demo或本地状态宣称播放/进度持久化通过。
- 不将WAT-006重新分类为A/B工程任务；不解除85 NOT_VERIFIED、79生产证据HOLD、G229及H-03/H-04/H-05专业限制。

## 6. 最终结论与自检

**PRODUCTION_EVIDENCE_PATH_DEFINED_KEEP_HOLD**

- 准入范围：C线补证路径定义；实际生产验证范围NONE。
- 只有真实播放器/API调用、真实Owner/Work/Revision持久化、刷新恢复、撤权停止消费及独立责任方核验全部齐备后，才可申请解除HOLD。
- [x] 继承既有第6类分类，不重复审查、不改判PASS。
- [x] 明确KAD1迁移为NOT APPLIED、WatchGallery未调用API的当前代码事实。
- [x] 未执行生产操作、未运行测试、未修改代码/数据库/权限/部署。
- [x] 下一项按策略总表原始行序为WAT-010｜阅读进度。