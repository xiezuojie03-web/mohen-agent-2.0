# MAB第五步第一阶段步骤1.4｜第一百零一批 WAT-019 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`376b7c2884b3ed243453d635c39af312fd4f2e8b`
- 执行依据：PLAN V4.65 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：WAT-019｜结束本次体验
- 步骤1.4计数：107/308 → 108/308
- 策略总表原始行序下一项：WAT-020｜媒体缺失与权利降级

## 1. 核验结论

**ADMIT_A_DESIGN_ONLY_LIMITED**

WAT-019属于第4类“设计依据部分覆盖”。R4已明确提供“结束本次体验”入口，并在原型模拟中表达“保存进度后返回作品世界”；WATCH专业规范也要求进度保存失败、返回与异常恢复有清晰状态。但B3 V1.42当前只定义观看进度状态与WatchSession目标字段，没有定义一次体验如何被显式结束、结束回执如何幂等、结束状态如何持久化，以及结束与作品完成之间的区别。该缺口有直接设计/代码证据，允许有限A线设计补充。

**仅准入A线设计合同补充，不准入B线代码/API实现、Schema/Migration/RLS/GRANT或C线生产验证。** W-02及H-03/H-04/H-05继续HOLD；本次准入不解除任何专业门。

## 2. 已覆盖的设计依据

- 308项能力清单：`tasks/results/MAB/STC06_墨痕全平台设计能力完整清单_20261212_V1.0.md`，Blob `e804c27136bc7e4c394e6b2800116c0a9ee06fcf`；WAT-019要求结束当前作品体验并保留允许恢复的个人进度。
- PDW-06 R4唯一整合原型，Blob `0102249b419409ee6696347db81ce9527b0e9435`：WATCH阅读页底部存在`结束本次体验`按钮。原型脚本处理为`savePersonal("progress"); showMode("world");`，仅为模拟交互，不是生产持久化、业务事件或真实回执。
- WATCH专业规范V1.1，Blob `f7ffe7430b76dc9e69a89f3e7fd8da3151e2d21e`：§4规定进度单位/章节映射/持久化/资格检查须遵循M5合同；§6规定进度保存失败和返回锚点失效时的错误/恢复表达；§9.5要求区分进度待保存、保存失败、恢复中等状态。该规范未定义独立END_SESSION/END_EXPERIENCE操作、结束字段或结束回执。
- B3 V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`：§11.7.5定义WatchSession目标身份与进度字段；§11.8.3仅定义`PROGRESS_IDLE → PROGRESS_PENDING → PROGRESS_SAVED / PROGRESS_FAILED`；§11.8.4定义WatchSession为WATCH进度唯一对象；§11.8.6 W-02明确API-081和Live进度依赖H-03/H-04/H-05。上述条款没有定义会话结束事件、结束状态/时间/原因或结束回执。
- API_TOOL_CONTRACT，Blob `f21fdd2c134726bda7adfae4b25fd6a183438942`：§10.6仅定义API-081现有GET/POST `/api/watch/sessions`进度读取/写入及Owner、Revision、scope、playhead单位、版本和幂等扩展；没有显式结束操作。

## 3. 当前main工程差异

- `apps/web/app/ watch/WatchGallery.tsx`（实际路径`apps/web/app/watch/WatchGallery.tsx`），Blob `51ba93eb8ba40059a040885e0b1949223c2c60a9`：当前阅读控制只有上一章、自动翻页、下一章及章节轴；未找到结束体验按钮、结束事件或对`/api/watch/sessions`的调用。
- `apps/web/app/api/watch/sessions/route.ts`，Blob `bacbfd73ff4af3a0118d7ab9e1aca0a85075d8f7`：只有GET/POST；POST保存playhead，GET读取playhead；没有session end/complete/abandon操作、ended_at、completion_state、exit_reason或结束回执。Route还调用`listPublished()`，而不是完整WATCH资格读模型；B3 W-02已将其列为HOLD差距。
- B3 §11.7.5目标WatchSession已有watch_session_id、Principal/Owner、Work/Revision、Session/Device scope、playhead_value/unit、chapter_ref/segment_ref、version、idempotency_key及created_at/updated_at，但没有结束生命周期字段。B3 §11.7.5/§11.8.4同时明确WatchSession是WATCH进度真源，不得作为Personal Resume、收藏或札记真源。
- B3 §11.8.7记录的历史生产只读观察为`public.watch_sessions`仅含work_id/playhead/updated_at、RLS开启但0条policy、2条历史行缺Owner/Revision；该观察是B3历史证据。本批未重新查询生产数据库，不把历史观察宣称为本次实时核验。

## 4. A线准入范围

仅补齐WAT-019对应的会话结束业务合同，并在B3原有WATCH施工图和相关API/持久化专业合同中保持一致；不新增第二套WatchSession或进度真源。补充至少覆盖：

1. **事件与生命周期：** 定义显式用户动作`END_SESSION`（或等价稳定事件名）、允许的状态转换、重复结束及已结束会话的处理。结束动作由用户明确点击触发；浏览器关闭、组件卸载、停留超时或自动翻到末章不得被推断为结束。
2. **结束与完成分离：** `session_state=ENDED`只表示本次会话结束，不等于作品已完成、已读完或用户认可。`completion_state`默认保持`NOT_DECLARED/UNKNOWN`；不得根据playhead、最后章节或停留时长推断完成。若未来要增加“我已完成”语义，须另有明确用户动作和Owner批准。
3. **结束业务记录：** 明确`ended_at`、`exit_reason`、结束前精确Work/Revision、Session/Device scope、最后chapter_ref/segment_ref及playhead_value/unit、状态版本和来源/审计关系。结束原因至少能区分用户明确结束与非用户确认的中断；不得把页面卸载伪装成用户结束。
4. **原子保存与回执：** 结束操作须在同一事务中保存允许保存的最后位置并写入ENDED状态；返回稳定、可追踪的结束回执。相同幂等键重放同一回执，不重复创建结束记录；expected_version冲突、UNKNOWN_COMMIT_RESULT及重试必须有确定处理。无成功回执不得显示“已保存并结束”。
5. **API边界：** 在现有API-081资源上定义一个非破坏兼容的显式结束操作及请求/响应字段；优先复用既有Receipt/幂等机制，不建立第二套通用事件账本或并行进度API。具体路径、回执身份和唯一约束在A线合同中冻结，不在本批擅自实现。
6. **权限与恢复：** 每次结束/读取/恢复均按可信Session派生主体，并重新核验Owner、精确Revision、PublishedPointer、G5/consumer/purpose/scope、rights及撤权。W-02未解除时Live结束/进度持久化保持HOLD，不能伪造保存成功；Demo只能写DemoSession。结束不自动创建Personal Resume，后者仍归STC-04并需显式个人服务。
7. **用户反馈与失败恢复：** 明确保存中、结束成功、保存失败、版本冲突、资格/权利撤回、网络未知结果等状态；失败时保留当前体验或给出安全返回，不静默丢失最后位置，不盲目重复副作用。成功后按R4返回WATCH作品世界。
8. **验收边界：** 增加显式结束、结束前最后位置保存、重复提交幂等、并发版本冲突、未知提交对账、撤权/Revision失效、未登录/跨Owner、页面关闭不触发结束、结束不等于完成、结束不创建Personal Resume等正反用例。真实PG/API/浏览器验收须在后续独立授权阶段执行。

## 5. 明确不准入与专业HOLD

- 不准入B线：不改WatchGallery、API Route、Repository或任何生产代码；不创建/修改Schema、Migration、RLS、GRANT、索引、生产数据或Storage。
- 不准入C线：本批未取得生产DB/API/浏览器回执；E2E仍NOT_VERIFIED，不标PASS。
- W-02/H-03/H-04/H-05保持HOLD；API-081、watch_sessions迁移、Owner/Revision/scope隔离、RLS/GRANT、历史孤儿隔离和真实资格/rights检查必须由对应专业Owner另行授权。
- WatchSession与Personal Resume继续分离；结束观看不隐式生成收藏、札记、兴趣或个人Resume。
- G229 G_HOLD_RETAINED、79项关系限制、85项NOT_VERIFIED及既有专业Gate/独立Reviewer边界不变。

## 6. Owner决策边界与自检

- 本批推荐的安全默认值是“结束会话不等于完成作品”，无需据此增加自动完成逻辑。若Owner希望“结束”同时代表“已完成”，须另行明确授权并设计独立确认动作；本批不作此推断。
- [x] 已区分R4模拟交互、专业合同、B3目标模型、当前代码与历史生产观察。
- [x] 只准入A线设计补充；没有准入B线代码/API、Schema/Migration/RLS/GRANT或C线生产验证。
- [x] 未访问生产数据库/Storage、未运行测试、未发起HTTP/Runtime、未修改代码/数据/权限/部署。
- [x] 下一项按策略总表原始行序为WAT-020｜媒体缺失与权利降级。