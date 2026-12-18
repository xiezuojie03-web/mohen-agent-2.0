# MAB第五步第一阶段步骤1.4｜第一百零七批 WAT-010 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`e8ce46705ceeda1c0e5dacc34cbb1970c22d6250`
- 执行依据：PLAN V4.71 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：WAT-010｜阅读进度
- 步骤1.4计数：113/308 → 114/308
- 策略总表原始行序下一项：WAT-011｜作品依据查看

## 1. 核验结论

**PRODUCTION_EVIDENCE_PATH_DEFINED_KEEP_HOLD**

WAT-010继承第四步第二批B L123及第三步原始限制，保持第6类生产证据HOLD。本批不重复能力级审查，不将其改判为A/B设计任务或工程缺陷，也不把API/迁移文件存在视为真实进度保存/恢复链通过。

当前WatchGallery明确提示章节位置仅在当前页面有效，不会被保存或恢复；播放器没有调用`/api/watch/sessions`。后端GET/POST进度路由代码存在，但KAD1迁移文件标注`DESIGN TARGET, NOT APPLIED`，且没有真实生产用户退出、重新进入并恢复精确章节/片段/时码的E2E回执。因此不能证明用户可用的阅读进度持久化已接通。

**本批只定义C线补证路径，不执行真实生产进度保存/恢复、HTTP、Runtime、数据库或测试，不改判PASS。** WAT-010与WAT-006共享WatchSession/API-081依赖，但本项验收对象是精确阅读位置保存与恢复，不重复播放/暂停按钮验收；不得把WatchSession进度与STC-04 Personal Resume混为同一真源。

## 2. 继承的既有结论

- 第四步第二批B《G5资格与Studio正式发布审查明细》Blob `252198e5692f1a06198bb2850cd02cb596e455c1` L123：WAT-010前端章节位置只在当前页面有效；后端Owner/Work/Revision playhead API及KAD1目标模型有代码；播放器未接线，无法证明保存/恢复；真实用户离开后重新进入精确恢复E2E缺失；分类第6类生产证据HOLD。
- 当前策略总表执行前Blob `73e176dd9330a033e8221698a2b138e63f67bd11`：`PRODUCTION_EVIDENCE_PATH_DEFINED_KEEP_HOLD`；85=NOT_VERIFIED（触发状态未核实），79=RELATION_CONFIRMED_PRODUCTION_EVIDENCE_HOLD；不得制造生产行为/事件/数据，不以Demo/模拟数据或当前事件替代历史生产证据。
- WAT-010明确要求保持第三步HOLD，只定义补证路径，不改判PASS，不将其转为设计补充或工程缺陷；本批遵守该限制。

## 3. 当前main源代码与数据目标证据

- `apps/web/app/watch/WatchGallery.tsx`，Blob `51ba93eb8ba40059a040885e0b1949223c2c60a9`：当前章节位置由组件本地`current`状态维护；UI明确说明章节位置仅在当前页面有效，不会被保存或恢复；全文件没有`/api/watch/sessions`调用。`WatchResumeCard`仅在已有resume model时展示，Live路径没有从后端加载/设置resume。
- `apps/web/app/api/watch/sessions/route.ts`，Blob `bacbfd73ff4af3a0118d7ab9e1aca0a85075d8f7`：GET/POST分别读取/保存Owner+Work+Revision playhead，要求登录并检查当前发布；POST写入`public.watch_sessions(owner_user_id,work_id,revision_id,playhead)`，GET按Owner/Work/Revision读取。该路由存在不证明播放器已调用或生产请求成功。
- `supabase/migrations/202611020900_kad1_watch_revision_isolation.sql`，Blob `0ad5228266f5226aa89341801e0cce014c15b945`：文件首行明确标注`KAD1 DESIGN TARGET, NOT APPLIED`；包含watch_session_id、owner_user_id、revision_id、Owner RLS和唯一约束的目标定义，不能作为生产Schema已部署证据。
- B3 V1.42 §11.8.6/§11.8.7历史只读观察记录的物理`public.watch_sessions`仅含work_id/playhead/updated_at，RLS开启但无policy，历史行缺Owner/Revision。该观察不是本批实时生产查询；当前物理Schema状态仍未重新验证。

## 4. C线补证路径（仅定义，不执行）

后续仅在独立授权、KAD1迁移部署状态由DB责任方确认、播放器与API实际连接后，才可进行：

1. **真实对象与身份：** 使用真实用户/Session和精确Published Work/Revision，记录Principal、Owner、consumer=watch、purpose/scope、当前PublishedPointer、G5/rights及时间；不得使用Demo账号或合成生产事件。
2. **位置保存：** 在真实作品中进入具体章节/片段，执行手动导航及自动推进；记录最终chapter_ref/segment_ref/playhead及单位，确认播放器真实发出POST保存请求并取得服务端回执。
3. **退出与恢复：** 离开当前页面/重新进入同一WorkRevision，确认真实发出GET恢复请求并恢复精确章节/片段/时码；记录页面展示、请求/响应、Runtime日志和终态回执。不能只用同一页面的React状态证明恢复。
4. **隔离验证：** 使用获批的不同Owner/不同Revision验证进度不串用；旧Revision或已撤权对象不得恢复旧位置；通过授权只读角色核验watch_sessions写入前后状态、Owner/Work/Revision/playhead/updated_at。
5. **撤权联动：** 在获批的真实发布对象上完成正式撤回后，确认阅读进度恢复与媒体消费均按当前资格失败关闭；撤回行为必须由授权Operator执行，不能在本批模拟。
6. **独立复核：** M5/WATCH/API/DB/Security责任方核对真实用户身份、WorkRevision、consumer/purpose/scope、G5/rights、保存/恢复请求、持久化前后状态和终态回执；缺少任一证据继续HOLD。

## 5. 本批不执行事项

- 不运行Playwright/单测/E2E，不发起生产HTTP/Runtime，不登录生产账户，不读取或修改生产DB/Storage。
- 不应用KAD1迁移，不修改WatchGallery/API Route/Repository/Schema/Migration/RLS/GRANT/索引或生产数据。
- 不创建测试作品、进度记录或合成业务事件；不以同一页面状态、Demo、模拟数据、API路由存在宣称恢复通过。
- 不把WAT-010重新分类为A/B工程任务；不将WatchSession与Personal Resume合并；不解除85 NOT_VERIFIED、79生产证据HOLD、G229及H-03/H-04/H-05专业限制。

## 6. 最终结论与自检

**PRODUCTION_EVIDENCE_PATH_DEFINED_KEEP_HOLD**

- 准入范围：C线补证路径定义；实际生产验证范围NONE。
- 只有真实播放器/API调用、精确位置保存、离开后重新进入恢复、Owner/Revision隔离、撤权阻断及独立责任方核验全部齐备后，才可申请解除HOLD。
- [x] 继承既有第6类分类，不重复审查、不改判PASS。
- [x] 明确KAD1迁移为NOT APPLIED、WatchGallery未调用API的当前代码事实。
- [x] 未执行生产操作、未运行测试、未修改代码/数据库/权限/部署。
- [x] 下一项按策略总表原始行序为WAT-011｜作品依据查看。