# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百七十九批STD-D01/D04双项施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0；分支：main
- 执行计划：PLAN V5.47 §4.2第一阶段步骤1.4
- 起始main HEAD：51a1a43efdfcdcd5af7b2af27baf4835e130b9ee
- 批次：第一百七十九批；按策略总表原始行序核验STD-D01（176）→ STD-D04（177）。
- 批次性质：只读施工准入核验。未运行测试/E2E/生产操作；未修改应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime、生产数据、环境变量或部署；未调用Provider或产生费用。

## 一、断点与历史追溯

- 起始正式步骤1.4累计237/308；39项历史断档正式补核验33/39，剩余6项；策略表71项四字段全空。
- 第一百七十八批STD-C11（原始行175）已完成核验；本批严格按原始行176—177处理STD-D01、STD-D04。
- 39项历史断档矩阵第九批确认STD-D01此前无正式步骤1.4报告；STD-D04有第四步来源/分类和代码路径依据，但此前无正式步骤1.4报告及四字段登记。
- 本批后正式步骤1.4累计239/308；历史断档正式补核验35/39，剩余4项；策略表四字段全空69项，其中4项为剩余断档、另65项位于MOH-001及之后。

## 二、固定入口与来源Blob SHA

| 来源 | Blob SHA | 本批用途 |
|---|---|---|
| PLAN.md | 7904ab658d4a1e7634e48276fe5630dff2017df5 | V5.47；步骤1.4范围、原始顺序与准入规则 |
| CURRENT.md | dbec6d12fa00637d619c36612077a8527c857d13 | 起始断点237/308、下一项STD-D01 |
| AUTHORITY_INDEX.md | 6ae0cc66c796a84b7c3b3bd6aeafb345bfc7b182 | 权威导航 |
| progress.md | 9eb17a2ebcf6c99a7e06aab9e2c7ff9962fe6475 | 当前断点、D01/D04历史与直接证据 |
| 唯一308项策略总表 | f72dd633f63a1a5e845ab1f9201152ce6b5c1fe3 | 原始行176—177；两项四个步骤1.4字段均为空 |
| 39项执行断档追溯矩阵 | 6a3bd69f7802cde3ebb1dd81c3be77464c33ffb2 | 第九批D01/D04历史及无正式登记结论 |
| 第四步Studio/G5资格审查明细 | 252198e5692f1a06198bb2850cd02cb596e455c1 | D01分类/设计覆盖、D04 FE/BE/DATA差异 |
| 第四步权限安全映射审查明细 | 1ab3ecf8dfa84a05448890d33ce230ac288ac54b | D04第5类、Owner/授权边界及S-03/S-04关系 |
| B3唯一工程施工图册V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee | B3-CL-STUDIO-001 §3.3交付阶段E、§5.2与相关治理/发布边界 |
| 分类与能力完成标准V0.5 | 4b836b42fb8c56a93d17ea98d7611636c7466526 | 分类、A/B/C主线和步骤1.4权限边界 |

## 三、当前main工程证据

| 文件 | Blob SHA | 核验事实 |
|---|---|---|
| apps/web/app/studio/StudioWorkbench.tsx | 68369dce2026a6d193e994c1450b97eb5f8b9007 | L2482—L2545展示精确作品/修订/项目/导演来源、预检清单、HOLD阻断及U4授权提交按钮；明确未接入项不代判通过、HOLD不得由前端解除。 |
| apps/web/app/api/studio/works/[id]/stages/route.ts | de1ebd3b9b40ecab2a20d2b11b738e4b9a427cb3 | 只读聚合Owner任务、研究回执、DirectorPlan和WorkRevision并返回gaps；按Session和作品Owner过滤。 |
| apps/web/app/api/studio/works/[id]/submissions/route.ts | fe9d3e3b412e0415b5f2406a7410a499ed2f80d9 | 接收精确revision_id并调用submitWork；当前guardRoute未启用ownerOnly，默认canAccess允许具备资源访问权的Operator通过。 |
| apps/web/lib/guard.ts | d97bb1ff003c0cce2c334b7183ba7d9479678d9d | guardRoute已提供ownerOnly参数；true时使用isOwnedBy校验资源Owner，可供现有受控提交Route复用。 |
| apps/web/lib/publication.ts | 324e529f98f4d121082eba9b9b2f0e34ff9d9a83 | submitWork要求精确Revision、当前Studio资格并调用formalSubmit；正式/旧作品链分流，不绕过G5/权利。 |
| apps/web/lib/formal-publication-chain.ts | 4962b42216ca79705d8a575953745875937ab527 | formalSubmit以确定性Revision快照ID调用persist_private_submission_snapshot；保持SubmissionSnapshot与后续EditorialDecision/Publish分离。 |
| supabase/migrations/20261114180000_mab_m5_st08_submission_snapshot.sql | 18bb2477bb0290c96b8940bf63455508d1328aea | 已有append-only studio.submission_snapshots、精确Revision/Project/G5/权利复核、按revision_id唯一及幂等快照；submitted_by被写入但函数未核验其为当前Owner。 |
| supabase/migrations/20261114190000_mab_m5_st09_editorial_publish_withdraw.sql | 713820ed6b845d60d668ac2adc359c397f4ce8df | 后续运营决定、公开快照、PublishedPointer与撤回分别持久化；不得并入Studio提交动作。 |

## 四、逐项施工准入判断

### STD-D01｜交付预检

- **策略表现有最终分类：** 第4类“设计依据部分覆盖”；责任工作流为A线。
- **B3设计依据：** B3 V1.42 B3-CL-STUDIO-001 §3.3交付阶段E及§5.2已明确精确WorkRevision/RevisionID、Project、DirectorPlan、来源/AssetRevision、RightsDecision、G4/G5、SubmissionSnapshot、用途/权限和缺失项；按内容、来源证据、媒资权利、知识资格、项目权限、提交材料分组显示PASS/HOLD/UNKNOWN；支持详情、刷新、回创作/研究补齐和精确Revision授权提交；必要项未满足时失败关闭。设计目标、状态、操作、异常和交接边界完整。
- **工程差异：** Studio已有预检页面与逐项状态；阶段聚合Route及submitWork/ensureStudioWorkQualification存在，publication/Studio封套及G5/rights数据基础存在。统一只读预检快照、全部对象级明细与真实Owner E2E仍未证实。该差异属于FE/BE/DATA工程接线与验证，不是已证实的设计缺项。
- **分类/主线冲突：** 策略行final_primary_classification仍为第4类、responsible_workstream仍为A线；但specific_execution_task明确“不安排A线补图”，并要求步骤1.3复核是否转第5类。步骤1.3已正式完成，步骤1.4不得静默改类或绕过A/B责任归属。
- **准入结论：** `HOLD_CLASSIFICATION_AND_WORKSTREAM_INCONSISTENCY_NO_A_B_ADMISSION`。
- **本次处理：** 保留现有预检页面、阶段聚合、正式资格和提交链；不准入A线补图，也不准入B线整改，待正式行级分类/主线一致性处理后再核定。
- **限制：** 86 NOT_VERIFIED、79关系生产证据HOLD、G229 G_HOLD、E2E NOT_VERIFIED继续；不把现有页面/代码当作真实Owner预检PASS。

### STD-D04｜受控提交

- **继承分类：** 第五类“工程实现缺陷，但设计依据完整”；FE/BE/DATA部分实现，E2E无法验证。
- **设计依据：** B3 V1.42 B3-CL-STUDIO-001 §3.3交付阶段E、§5.2及SECURITY_ACCESS_CONTRACT §12.3、API_TOOL_CONTRACT §10.5、KALC相关条款已定义：用户对精确WorkRevision明确授权提交；当前G5/权利/项目/Revision必须重新核验；投稿生成不可变SubmissionSnapshot；投稿不等于Admin审核、Gate签发或公开发布。
- **FE事实：** Studio已有独立U4“授权提交”按钮，绑定已确认的精确Revision并显示预检HOLD；不需要另建提交入口。
- **BE事实：** submissions Route接收精确revision_id并调用submitWork；但guardRoute当前使用默认canAccess，未启用ownerOnly，具备Operator资源访问权的会话也可能通过路由守卫。guardRoute已提供ownerOnly能力，可直接复用。
- **DATA事实：** studio.submission_snapshots已具备append-only、精确Revision/Project/G5/rights快照、revision_id唯一及幂等；submitted_by字段已存在，但persist_private_submission_snapshot仅保存传入值，未核验其对应当前作品/项目Owner。
- **准入结论：** `ADMIT_B_LINE_OWNER_ONLY_SUBMISSION_AND_SUBMITTER_BINDING`。
- **准入范围：** 在现有Studio提交链上收紧Owner授权：提交Route复用ownerOnly或等价服务端Owner校验；持久化层将submitted_by绑定到当前作品/项目Owner，防止Operator或其他资源访问者代替Owner提交。复用现有submitted_by、studio.submission_snapshots、formalSubmit、确定性快照ID、G5和rights复核；不新增Schema/表/第二提交账本，不合并ST-09审核/发布职责。
- **限制：** 86 NOT_VERIFIED、79关系生产证据HOLD、A_G能力级历史映射待核实、G229 G_HOLD、E2E NOT_VERIFIED继续。真实Owner/Operator生产提交、幂等重试、刷新回读仍未验证。

## 五、批次限制与不执行事项

- STD-D01保持分类/主线冲突HOLD，不因同批D04准入而改变。
- STD-D04仅释放Owner授权与提交者绑定的B线定点整改准入；不授权新增Schema/Migration/RLS/GRANT/生产DB/Runtime/部署操作。若现有字段/函数不足，须另行提交最小合同差异和专项授权。
- 86项生产证据状态按各能力原判据保留；79关系生产证据HOLD继续；G229 G_HOLD继续。
- 本批未运行测试/E2E，未读取或写入生产数据，未调用Provider，未产生费用；未修改应用代码、数据库、权限、Storage、Runtime、生产配置或部署。
- 未新增Owner产品决策；未改变308项分类、能力母集、原始顺序或其他策略字段。

## 六、策略总表登记

仅更新STD-D01、STD-D04各自四个步骤1.4字段，共8个单元格。

| 能力 | step1_4_admission_status | step1_4_admitted_scope |
|---|---|---|
| STD-D01 | HOLD_CLASSIFICATION_AND_WORKSTREAM_INCONSISTENCY_NO_A_B_ADMISSION; KEEP_86_NOT_VERIFIED; KEEP_79_RELATION_HOLD; KEEP_G229_G_HOLD; KEEP_E2E_NOT_VERIFIED | KEEP_EXISTING_STUDIO_PREFLIGHT_UI/STAGES_ROUTE/QUALIFICATION_AND_SUBMISSION_PATHS; NO_NEW_A_OR_B_TASK_PENDING_FORMAL_CLASSIFICATION_RESOLUTION |
| STD-D04 | ADMIT_B_LINE_OWNER_ONLY_SUBMISSION_AND_SUBMITTER_BINDING; KEEP_86_NOT_VERIFIED; KEEP_79_RELATION_HOLD; KEEP_A_G_UNRESOLVED; KEEP_G229_G_HOLD; KEEP_E2E_NOT_VERIFIED | REUSE_EXISTING_U4_SUBMISSION_AND_ST08_SNAPSHOT; ENFORCE_CURRENT_WORK_OWNER_AT_ROUTE_AND_PERSISTENCE; NO_NEW_SCHEMA_OR_SECOND_SUBMISSION_LEDGER; KEEP_ST09_REVIEW_AND_PUBLISH_SEPARATE |

- D01 hold原因：B3设计覆盖完整，但最终分类仍第4类/A线，具体任务却要求不安排A线并提出第5类重分类候选；步骤1.3已关闭，不由步骤1.4静默改类。
- D04 hold/限制：86 NOT_VERIFIED、79关系生产证据HOLD、A_G待核实、G229 G_HOLD、E2E NOT_VERIFIED；只准入Owner授权与提交者绑定的定点整改，不扩大到生产/Schema操作。

## 七、顺序与状态

- 本批顺序：STD-D01（176）→ STD-D04（177）。
- 下一项：STD-D06（策略总表原始行178）。第一百七十四批D06/D07预审已撤销正式登记，必须在当前原始行位置重新核验。
- 本批后步骤1.4累计239/308；历史断档35/39，剩余4项；策略表69项四字段全空，其中4项为剩余断档、另65项位于MOH-001及之后。

## 八、提交与回读

- 本批写入：本报告、策略总表D01/D04八字段、progress、CURRENT、PLAN V5.48、AUTHORITY_INDEX。
- 六项变更通过同一Git tree/commit原子写入main；提交后逐文件回读。
- 回读核对：308项数据记录、39列、原始行序不变；仅D01/D04八字段改变；累计239/308；历史断档35/39、剩余4；四字段全空69项；下一项STD-D06。
- 本报告不自引用提交SHA；提交SHA由Git历史核验。
