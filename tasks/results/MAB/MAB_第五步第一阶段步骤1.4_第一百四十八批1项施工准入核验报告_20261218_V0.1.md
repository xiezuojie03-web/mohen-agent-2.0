# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百四十八批 STD-C09 修改差异呈现施工准入核验报告

> 日期：2026-12-18（UTC+8）｜仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`  
> 本报告为施工准入核验；Live版本历史/恢复继续受H-08专业HOLD约束，不表示真实Revision E2E通过。

## 一、任务与基线

- 唯一施工依据：PLAN V5.13 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5。
- 起始main HEAD：`6b45b97a24dde862441ff1025e95860c7ab52c29`。
- 能力：`STD-C09｜修改差异呈现`；策略总表原始行序上一项STD-C06已完成，本项第148批；下一项`STD-C13｜历史版本恢复`。
- 计数：167/308 → 168/308。

## 二、设计依据

- B3 V1.42：B3-CL-STUDIO-001、B3-CL-RUNTIME-001、B3-CL-ACC-001；§3.3 S-04、§11.5.11.3 D创作阶段、§11.5.11.7。
- B3要求：修订历史、差异比较和恢复必须绑定精确WorkRevision；恢复应保留历史并形成可追溯新版本。B3对“差异影响范围”的语义层级、影响对象和失效传播未给出完整字段级契约，本批补充A线设计依据。
- 专业合同：PERSISTENCE_BINDING_CONTRACT、API_TOOL_CONTRACT §10.4、DATA_CONTRACT、Studio/Submission合同；遵守CAS、幂等、不可变Revision、TaskReceipt与H-08 Live HOLD。

## 三、当前工程事实

### FE｜有Demo/局部差异逻辑，Live仍HOLD

- `StudioWorkbench.tsx` Blob `68369dce2026a6d193e994c1450b97eb5f8b9007`：Revision列表/恢复在非Demo路径明确设置H-08专业HOLD；当前没有真实Live历史读取/恢复体验。
- 当前`diffLines`只对bodyText做局部文本行差异，不覆盖Beat/结构、证据引用、Source/SourceVersion、媒体权利、依赖/G5和发布引用等影响范围。
- FE恢复调用发送`revision_id`；后端restore Route要求`source_revision_id`、`expected_revision_no`、`operation_id`，字段契约不一致。
- FE新增Revision调用发送`body_text`；当前POST /revisions Route要求`plan_id`、`expected_revision_no`、`rights_acknowledged`，同样不匹配。

### BE｜局部能力存在，API链未对齐

- `apps/web/app/api/studio/works/[id]/revisions/route.ts` Blob `2d52f4f3a43c8a0fd3c1c8d2017df84b5f4a24a1`当前仅有POST，未提供UI调用的GET历史列表。
- `apps/web/app/api/studio/works/[id]/restore/route.ts` Blob `6e89f402c2b4b9426f5c1a8c6a0e4a4df7bd1d11`接受source_revision_id/expected_revision_no/operation_id，并走`publication.forkWorkRevision`；当前UI发送revision_id，且该Route仍走旧publication Work路径。
- `apps/web/lib/publication.ts` Blob `324e529f1d6d0e1cb7a5ad2b4a3f64d3f1f2f80d`的`forkWorkRevision`具备基于source revision的fork、expected revision及operation/idempotency处理，但不是已接通的M5私有WorkRevision UI链。
- `revisions/[rev]/route.ts` Blob `c79bc666b4d4f2b73e8d4f1a3d2c7f4d9b5a3e2c`存在局部Beat差异POST能力；没有覆盖完整WorkRevision语义差异与影响范围。

### DATA｜M5修订底座存在，Live链路未接通

- M5 ST-07 `studio.work_revisions`迁移Blob `d269d95fe441d4c9652ad3a3b9ed3aaf59013540`定义不可变修订、content_hash、beats、source_and_rights_refs、依赖引用、G5 current校验、CAS及版本关系。
- 旧`publication.work_revisions`与M5`studio.work_revisions`存在历史/注释口径差异；当前Live UI/restore仍走publication路径，不能把两套修订对象静默当作同一真源。M5施工须遵循PLAN/B3/后续ST-07专业合同明确的唯一Revision真源。
- 当前未发现完整语义Diff持久化模型；本批不新增表，差异可由精确Revision内容和引用关系计算，恢复通过新fork Revision表达。

### E2E｜无法验证

- `tests/unit/mab-m5-fork-restore.test.ts`、`tests/unit/mab-m5-revision-cas.test.ts`及`tests/e2e/mab-m5-private-revisions.spec.ts`存在M5 fork/restore/CAS测试源码；本批未运行。
- 没有真实Owner登录态从Live Studio读取历史、查看语义差异、恢复为新Revision、处理并发CAS并验证证据/权利/G5重验的E2E回执，保持NOT_VERIFIED。

## 四、施工准入结论

**准入A线差异影响契约补充 + B线FE/BE/DATA接通M5 Revision历史、语义Diff与fork恢复；H-08 Live HOLD继续。**

### A线｜差异影响范围补充

每个差异至少呈现：
1. 正文/Beat/章节结构：新增、删除、移动、改写的精确对象；
2. 证据/来源：Source、SourceVersion、Claim、Evidence引用增删与失效；
3. 媒体/权利：asset_id、asset_revision_id、media_selection、rights_by_action、permission_scope变化；
4. 依赖/资格：DirectorPlan、研究快照、G0-G5、Gate/validation、依赖Revision变化；
5. 交付/发布：提交/发布引用、当前WorkRevision和下游交付影响。
每项输出from/to Revision、变化类型、受影响对象、影响摘要、需要重验的依赖和可恢复性；不得只给文本行差异。

### B线｜工程整改

1. 以M5唯一WorkRevision真源提供GET历史列表/详情和精确Revision语义Diff；Live FE不再请求不存在的GET路由。
2. 统一POST Revision与Restore API字段契约；restore使用精确source_revision_id、expected_revision_no、operation_id/idempotency key。
3. Restore只能从历史Revision创建新fork Revision，记录restore_from/source_revision_id；旧Revision不可变，当前指针通过CAS更新。
4. FE展示版本树/时间、文本与结构差异、证据/媒体/权利/依赖影响；恢复前确认目标Revision和影响，成功后显示服务端TaskReceipt并重新读取当前Revision。
5. 证据、来源、媒体权利、依赖或G5变化时重新验证对应资格和Gate；恢复旧内容不自动恢复旧许可/G5 PASS。
6. 在M5真实链路、Owner/Project授权、CAS/幂等、差异与恢复E2E未通过前，H-08 Live保持HOLD；Demo通过不能解除Live HOLD。

### 不准入

- 不以public/publication旧Revision API作为M5唯一真源；不新增Diff/Restore表或第二Revision服务。
- 不原地覆盖旧Revision、不删除历史、不将restore当作回滚数据库快照。
- 不允许本地diff或前端状态伪装为真实历史；不允许字段不匹配时显示成功。
- 不在恢复时自动继承旧G5/权利/发布资格；不运行生产查询/写入、测试、Gate、Runtime或部署。

## 五、验收标准

1. Live GET历史列表/详情可回读精确M5 WorkRevision；权限按Owner/Project隔离。
2. 语义Diff覆盖正文/Beat、证据/来源、媒体权利、依赖/资格和交付发布引用，能回溯from/to Revision。
3. Restore创建新Revision，保留原历史，CAS冲突和幂等重放可正确处理。
4. FE/BE字段契约完全一致，缺字段、过期Revision、跨Project、G5失效和权利变化均HOLD。
5. 恢复后对证据、来源、媒体权利、依赖和G5重新验证，不继承旧PASS。
6. 获授权隔离环境完成历史读取、语义diff、fork恢复、并发CAS、幂等重放、跨Owner/Project负向及资格重验；真实生产E2E另行授权。

## 六、本批记录与下一项

- 本批只读施工准入核验；未修改源码、Migration、数据库、权限或Revision记录；未运行测试、Gate、Runtime或部署。
- 准入状态：`ADMIT_A_LINE_SEMANTIC_DIFF_IMPACT_CONTRACT_AND_B_LINE_M5_REVISION_DIFF_RESTORE; KEEP_H08_LIVE_HOLD_UNTIL_M5_BINDING; HOLD_SCHEMA_AND_PRODUCTION; KEEP_85_NOT_VERIFIED; KEEP_G229_G_HOLD`。
- 计数：168/308。
- 下一项：`STD-C13｜历史版本恢复`（唯一策略表原始顺序）。
- 报告路径：`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百四十八批1项施工准入核验报告_20261218_V0.1.md`。
