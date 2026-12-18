# MAB第五步第一阶段步骤1.4｜第九十八批 WAT-012 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`66459da3fc2cc14ce037413ca38aa0d8a3b2f153`
- 执行依据：PLAN V4.62 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：WAT-012｜作品与EXP连接
- 步骤1.4计数：104/308 → 105/308
- 策略总表原始行序下一项：WAT-013｜带版本起源锚点

## 1. 核验结论

**PARTIAL_ADMIT_B_WATCH_EXP_HANDOFF_AND_RETURN_RESTORE**

WAT-012按第四步I-1能力级反向审查保持第5类“工程实现缺陷，但设计依据完整”。B3 V1.42 B3-CL-RUNTIME-001 §3.7/§3.6、C-03跨面交接合同、WATCH专业合同§4及EXP Session合同已明确双向交接：typed ref、精确Revision、chapterRef/播放时码、来源/evidence refs、explorationSessionId、sourceSurface、ReturnAnchor、目标端重新鉴权、失败/撤权关闭及返回原Focus/章节。无新增A线设计缺项。

当前main确认：WATCH adapter已提供精确work/revision typed ref和returnAnchor，但`getAllowedActions: () => []`；WATCH“相关探索”入口明确disabled。EXP Session创建/返回API存在，但未接通Watch发起动作、未校验完整OriginSnapshot、未持久化Watch来源章节/片段和返回恢复关联；返回API仅检查`work_id`并返回origin_snapshot，不重新验证当前PublishedPointer/Revision/G5/rights。故完整跨面能力尚未实现。

**仅准入B线定点修复Watch→EXP发起、EXP来源上下文及EXP→WATCH返回恢复链**；不新增A线，不重建EXP Session系统，不扩大到所有工作面跨面任务，不准入C线生产验收。

## 2. 权威依据

- 唯一策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，执行前Blob `8939929f71735eb0ad67a92a8859f109552aeb73`；WAT-012第5类、`ENGINEERING_DIFFERENCE_SPECIFIED_READY_FOR_REMEDIATION_REQUIREMENT`。
- 第四步I-1能力级反向审查矩阵：`tasks/results/MAB/MAB_第四步I-1批次42项能力级B3设计依据逐项审查矩阵_20261216_V1.0.csv#CSV-row-41`，Blob `8e6278d8943f07accb727012db64ecaca0d01662`。
- 唯一B3：V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`；B3-CL-RUNTIME-001 §3.7/§3.6；C-03跨面交接要求位于B3第5章与EXP/WATCH章节。
- WATCH专业合同：V1.1，Blob `f7ffe7430b76dc9e69a89f3e7fd8da3151e2d21e`；§4跨面交接。
- EXP体验/会话合同：`specs/EXPERIENCE_CONTRACT.md`，Blob `9d001366ffaf8a262abc7883cc5885e0e15bc495`；§10.3用户主动确认与跨面恢复，要求真实服务端/数据库/浏览器证据，静态入口不构成运行PASS。

## 3. 当前main工程证据

- `apps/web/app/watch/WatchGallery.tsx` Blob `51ba93eb8ba40059a040885e0b1949223c2c60a9`：
  - WATCH adapter可输出当前Live work的typed ref（work_id+revision_id）和ReturnAnchor；
  - `getAllowedActions: () => []`，无Watch发起EXP handoff动作；
  - “相关探索”Tab disabled，页面明确提示EXP↔WATCH双向连接尚未接入；
  - 当前ReturnAnchor仅含work/revision路径和`viewKey`索引，没有chapterRef/播放时码精确锚点。
- `apps/web/app/api/explore/sessions/route.ts` Blob `ab46bbd67dcfcf750a37abbbdba7eb7e8b89e89a`：登录后可创建Owner ExploreSession，写入intent、origin_snapshot、owner_user_id；origin作为任意JSON接收，未验证WATCH typed ref、精确Revision、chapter/timecode、evidence refs或来源资格。
- `apps/web/app/api/explore/sessions/[id]/return/route.ts` Blob `825ddb37c4eb4e0a62a93285ac70dd96973e36eb`：经Owner guard读取origin_snapshot；仅在存在`work_id`时返回origin，不验证当前PublishedPointer、精确Revision、G5、rights或原章节/片段是否仍可恢复。
- `supabase/migrations/202610281000_explore_sessions.sql` Blob `b7bfe557f9a9fb7b8e62d8cf9d85bd1adc1bad7a`：ExploreSession以`origin_snapshot jsonb`保存来源快照；`202610291500_explore_session_manage.sql` Blob `e0c1ef5c658f9a8f40c82b7e872c004edbb3a98f`补标题/归档。既有表可复用，但尚无WATCH→EXP交接生命周期/章节恢复状态的证明。
- B3当前代码证据清单确认：EXP Session可创建Owner私有会话和origin_snapshot；return API仅识别work_id来源；当前没有完整Focus/Trail/Branch/状态快照和事件追加API（EXP自身完整会话状态归STC-02，不在本项重建）。
- FE：未实现Watch可操作入口；BE：部分实现独立ExploreSession创建/返回API，但无Watch动作/授权编排；DATA：部分实现owner_user_id与origin_snapshot，无Watch handoff状态、章节/片段来源和完成后恢复关联；E2E：未验证真实用户从Watch进入EXP并返回原作品/原章节。

## 4. B线定点整改准入范围

仅准入以下既有合同的最小接通：

1. **Watch发起动作：** 对当前可消费的Live PublishedWork启用“相关探索”；Watch adapter提供受限`allowedActions`，不把客户端ContextEnvelope/typed ref当权限凭证。
2. **OriginSnapshot：** 创建ExploreSession时验证Owner、当前PublishedPointer、精确WorkRevision、当前G5消费资格、可读来源/evidence refs，并保存sourceSurface=WATCH、work/revision typed ref、chapterRef或directorTimecode、合法intent/focus和完整ReturnAnchor。
3. **EXP来源上下文：** EXP收到后展示来源作品/章节/证据边界；不得复制私有原件、绕过H-13或把未经核实的EXP关系当成已证实历史事实；用户确认后才继续探索/形成建议。
4. **返回恢复：** EXP→WATCH返回时验证session Owner、session状态、PublishedPointer、精确Revision、G5/rights/撤权和ReturnAnchor；仅恢复原work+原chapter/fragment/timecode，不静默切换到新Revision。
5. **失败关闭与幂等：** 取消/创建失败/来源失效/资格撤销/Revision替换/Owner不匹配/过期Session均返回明确拒绝或过期状态并保留可解释原因；重复点击不得生成重复交接；失败时回到原作品/章节。
6. **数据复用：** 优先复用现有ExploreSession与origin_snapshot；若确认缺少最小持久化字段，先列精确Schema/权限差异并经数据专业Owner审查，不得创建第二Session/第二ReturnAnchor/平行Watch进度真源。
7. **验收：** 隔离测试覆盖Watch→EXP、EXP来源上下文、EXP→WATCH原章节恢复、取消/失败、重复请求、Owner隔离、G5撤销、Revision变化、rights撤销及session过期；真实生产E2E另行按C线授权。

## 5. 不准入与限制

- 不准入A线：B3及专业合同已完整，不重复补图。
- 不准入超出C-03的B线：不重建EXP Focus/Trail/Branch/完整Session事件系统（归STC-02），不改造HOME/Studio/Personal等其他跨面关系，不建立通用第二Handoff服务。
- 不新建ExploreSession表/第二会话系统/第二Watch进度真源；不复制WorkRevision正文或私有原件。
- 不准入C线生产DB/Storage/真实用户/HTTP/Runtime/部署操作；Schema/RLS/GRANT/生产迁移仍需独立专业审查和后续授权。
- 79关系保持SCOPE_ONLY/RELATION_UNRESOLVED_HOLD；85触发NOT_VERIFIED；G229 G_HOLD_RETAINED；真实跨面E2E未验证。
- 本批未运行测试、未连接生产DB/Storage、未发起HTTP/Runtime请求、未修改应用代码或数据。

## 6. 最终准入结论

**PARTIAL_ADMIT_B_WATCH_EXP_HANDOFF_AND_RETURN_RESTORE**

仅准入B线定点接通Watch→EXP发起、精确OriginSnapshot、EXP→WATCH原章节/片段返回恢复、权限/资格/Revision/rights重验、失败关闭与幂等。EXP完整Session状态/Trail/Branch仍归STC-02；真实生产跨面E2E仍HOLD/NOT_VERIFIED。

## 7. 自检

- [x] 按策略总表原始行序：WAT-009之后进入WAT-012；下一项WAT-013。
- [x] 继承B3/EXP/WATCH既有C-03设计，不新增A线。
- [x] 直接读取Watch adapter/disabled入口、ExploreSession创建/返回API及现有表结构。
- [x] 只接通C-03，不接管STC-02完整EXP Session状态系统。
- [x] 复用ExploreSession/origin_snapshot，不新建第二会话或Watch进度真源。
- [x] 未运行测试、未访问生产DB/Storage、未修改代码/Schema/权限/生产数据/Runtime/部署；79关系HOLD、85 NOT_VERIFIED、G229保持。
