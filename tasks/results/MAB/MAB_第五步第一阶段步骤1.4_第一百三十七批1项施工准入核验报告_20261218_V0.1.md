# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百三十七批 STD-R06 研究任务状态管理施工准入核验报告

> 日期：2026-12-18（UTC+8）
> 仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`
> 本报告为施工准入核验，不代表真实运行、生产RLS或E2E验收。

## 一、任务与基线

- **唯一施工依据：** PLAN V5.02 §4.2第一阶段步骤1.4；本批状态同步后更新为V5.03，仅更新进度、断点和下一项。
- **执行协议：** `tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md` V0.5。
- **起始main HEAD：** `7eb5fd70a44de6dbac69810363344199db263405`。
- **能力：** `STD-R06｜研究任务状态管理`；本项之后唯一策略总表原始行序下一项为`STD-R07｜来源资料登记`。
- **计数：** 156/308 → 157/308；第一百三十七批。

## 二、设计依据

- **B3稳定条款：** `B3-CL-STUDIO-001`、`B3-CL-ACC-001`；B3 V1.42当前定位第3.3节、第5.2节、附录C.2、第5.1节。
- **直接适用：** B3 §11.5.11.3 B研究阶段：真实事件时间线、状态、阻断原因、继续/暂停/停止/恢复、无Receipt不得显示完成；五节点进度不能冒充事件历史。B3 §13.6.1规定复用既有ResearchTask、事件、Checkpoint和状态/事件Route，失败/未知/回执不确定必须如实呈现。
- **专业合同：** AGENT_CONTRACT、AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT、API_TOOL_CONTRACT §10.4、DATA_CONTRACT、SECURITY_ACCESS_CONTRACT §12、PERSISTENCE_BINDING_CONTRACT、KALC；本批不扩张这些合同的权限和生产操作范围。
- **第二步工程审计：** V5.04矩阵STD-R06行130、独立复核行891；第四步II-2矩阵CSV-row-35。
- **设计结论：** B3设计完整，第5类工程实现差异；保留M5唯一任务状态与事件真源，不另建状态库。

## 三、当前main工程事实

### 3.1 FE｜部分实现

- `apps/web/app/studio/StudioWorkbench.tsx` Blob `68369dce2026a6d193e994c1450b97eb5f8b9007`：有任务编号、HOLD/完成/材料待核验显示、继续研究入口；但`currentResearch`类型仅`done|hold`，历史任务恢复把所有非`done`状态映射为`hold`，会把数据库真实`running`误报为暂停。
- 同文件明确标注“ResearchEvent时间线读取投影尚未接入”，当前五节点进展是素材数量/生产状态摘要，不是ResearchEvent时间线；缺少真实事件的时间、stage、event、payload和阻断原因呈现。
- `apps/web/app/studio/desk/page.tsx` Blob `c9c1bed0f2db170f98d68125397b887c37f86c8f`：查询本人最近20条任务，但TaskRow不读取status/updated_at，实际只取`tasks[0]`用于最新素材；未形成完整历史任务状态清单。

### 3.2 BE｜已实现，存在窄范围状态投影异常

- `apps/web/lib/studio-research.ts` Blob `f0cdf9f3537be2b035af1b469ffbae58a1333a29`：已创建/持久化ResearchTask，使用Checkpoint和追加ResearchEvent；提供`getTaskStatus`、`getTaskEvents`、`resumeResearchTask`、`appendResearchMessage`。
- `taskResult()`将任何非`done`状态归一化成`hold`，`running`只在`holdReason`显示`task_in_progress`；这会把仍在运行的任务伪装成暂停，需窄范围修正状态类型与投影。
- `resumeResearchTask`已有状态CAS、预算上限、Receipt对账和不确定外部调用不得盲目重试的保护；这些必须原样保留，不得为提高恢复率而放宽。
- 通用异常路径并非所有分支都有独立失败事件；异常后不能只留一个`running`状态或把失败伪装成普通可续跑HOLD。应通过现有Checkpoint+Event明确记录`research_failed_review_required`等真实原因，恢复前必须人工/系统对账。

### 3.3 API与DATA｜部分实现

- Migration `supabase/migrations/202610280920_research_tasks.sql` Blob `1facb2b48a7bc5c22eb72acd17d32f5f6e930d60`：现有`public.research_tasks`与`public.research_events`，状态约束仅`created/running/hold/done`；checkpoint为JSONB，事件包含stage/event/payload/created_at。没有独立failed/cancelled枚举。
- 状态Route `apps/web/app/api/studio/research-tasks/[id]/status/route.ts` Blob `1f46a2efbd5b45e49bdc5ab61ef4ff535824a545`：先做Session/Owner访问校验，返回状态与Checkpoint，并设置`cache-control:no-store`。
- 事件Route `apps/web/app/api/studio/research-tasks/[id]/events/route.ts` Blob `9e1a9b8bb9890f4963479ca3408779fbb02405ee`：已有`guardRoute`及`getTaskEvents`，但成功响应没有显式`cache-control:no-store`；查询按task_id返回事件时间序列。
- `getTaskEvents`已有查询实现，但Studio没有调用事件API。事件读取权限需继续由Owner guard和真实RLS/权限证据共同证明；本批不做生产权限操作。
- `resume` Route `apps/web/app/api/studio/research-tasks/[id]/resume/route.ts` Blob `888a91a9211c00ef780db2b4dc89206d20c937a9`：只允许HOLD续跑，额外预算拒绝客户端直接授权；未知Receipt/外部调用需要先对账。

### 3.4 E2E｜无法验证

- `tests/e2e/mab-m4-plan.spec.ts`默认`test.skip`，要求`MOHEN_E2E_ISOLATED=1`；已有测试源码覆盖部分Owner任务创建、HOLD、状态读取和隔离，但没有真实成功、失败、暂停、停止、恢复全生命周期回执。
- 本批未运行测试、数据库、Provider、Runtime或生产操作；E2E继续`NOT_VERIFIED`，不得推断生产失败或未实现。

## 四、施工准入结论

### 4.1 准入

**准入B线FE/DATA定点整改，并允许一项窄范围BE状态归一化修正。**

1. FE状态必须采用服务端原始状态与Checkpoint/最近事件的联合投影；`running`显示运行中，不能回退为`hold`；未知/过期状态显示`UNKNOWN/RECONCILIATION_REQUIRED`，不得猜测。
2. 将既有`GET /api/studio/research-tasks/:id/events`接入Studio，显示真实时间、stage、event、payload摘要、HOLD/ERROR原因和最近Receipt引用。五节点摘要继续保留为摘要，不得替代事件历史。
3. `/studio/desk`使用现有ResearchTask查询展示本人任务列表及status/created_at/updated_at/最近事件；不能只用最近一条任务代替历史状态视图。
4. 修正`taskResult()`和Studio恢复映射，使`created/running/hold/done`各自保留真实语义；不得把未知状态默认成hold或done。
5. 对通用异常写入既有Checkpoint和ResearchEvent，记录真实错误类别/恢复要求；recoverable HOLD、ERROR/人工复核、UNKNOWN/需对账必须区分。
6. 按B3提供服务端控制的暂停/停止语义：暂停以既有HOLD+Checkpoint+Event保存精确恢复点；停止以持久终止标记+Event表达，停止后resume必须拒绝。不能仅在前端改变状态；不能中断或重放未知外部调用。
7. 事件Route私有响应必须`cache-control:no-store`；继续Owner guard、Project绑定和既有权限检查。不得增加平行任务状态表或事件表。
8. `resumeResearchTask`原有CAS、预算、Receipt对账、不确定外部调用HOLD和Project/Owner校验必须保留；不得自动恢复失败或未知任务。

### 4.2 不准入/保持HOLD

- 不新增`failed/cancelled`数据库枚举，不新增表/Migration/Schema/RLS/GRANT/Storage；本批仅准入用既有Checkpoint+Event表达更细用户状态。若未来必须新增物理状态枚举，另行专项授权。
- 不执行生产RLS/权限变更、生产DB、真实Provider、Runtime/Runner、部署或真实研究续跑。
- 不因状态超时或页面刷新把`running`改成`hold`；没有Worker租约/事件证据时只能显示UNKNOWN并进入对账。
- 取消/停止后不得重启旧任务、重复收费或重放不确定Provider调用；必须通过既有服务端状态CAS和Checkpoint判定。
- 85项`NOT_VERIFIED`、G229 `G_HOLD_RETAINED`、所有历史HOLD/DEFER及A-G未闭合依赖继续继承。

### 4.3 Owner决策边界

- 本批状态展示、事件时间线和已有Checkpoint/Event内的安全暂停/停止属于B3已定义产品行为，不新增Owner产品决策。
- 新增物理状态枚举、改变预算/费用授权、外部Provider重试策略、生产RLS/GRANT或改变独立Gate职责，须另行专项授权。

## 五、整改完成验收标准

1. `created/running/hold/done`从API到UI状态映射一致；running不再被显示为暂停。
2. 真实ResearchEvent按时间顺序可回读，显示stage/event/时间/原因；空事件与读取失败分开呈现。
3. `/studio/desk`显示Owner本人多条任务状态和最近活动，跨Owner请求拒绝。
4. 普通异常、预算HOLD、前置条件HOLD、Receipt不确定、Provider不确定、用户暂停、用户停止均有不同的Checkpoint/Event证据和恢复策略。
5. 暂停后仅从精确Checkpoint继续；停止后不可恢复；未知外部调用先对账，不能盲目重试或重复扣费。
6. 事件API响应no-store；Owner/Project访问隔离通过真实隔离环境测试。
7. 真实隔离LIVE_TEST覆盖创建、运行、成功、失败、暂停、停止、恢复、丢失应答、未知结果及跨Owner拒绝；Mock/Fixture不替代真实运行证据。

## 六、本批执行记录与下一项

- 本批只读施工准入核验；没有修改应用源码、Migration、数据库、RLS/GRANT、生产配置，没有运行测试、Provider、Runtime或部署。
- **准入状态：** `ADMIT_B_LINE_TASK_STATUS_PROJECTION_EVENT_TIMELINE_AND_SAFE_PAUSE_STOP; ADMIT_NARROW_BE_RUNNING_STATE_NORMALIZATION; HOLD_NEW_STATUS_ENUM_SCHEMA_AND_PRODUCTION_RLS_RUNTIME; KEEP_85_NOT_VERIFIED; KEEP_G229_G_HOLD`。
- **计数：** 157/308。
- **下一项：** `STD-R07｜来源资料登记`（唯一策略总表原始行序下一行）。
- **报告路径：** `tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百三十七批1项施工准入核验报告_20261218_V0.1.md`。
