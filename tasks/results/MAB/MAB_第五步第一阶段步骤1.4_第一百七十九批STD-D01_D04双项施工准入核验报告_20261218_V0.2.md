# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百七十九批STD-D01/D04双项施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0；分支：main
- 执行计划：PLAN V5.47 §4.2第一阶段步骤1.4
- 原批次起始main HEAD：51a1a43efdfcdcd5af7b2af27baf4835e130b9ee
- 当前修订基准HEAD：cb43e131ce1584a42ee510b9318e226194ec3466
- 批次：第一百七十九批；按策略总表原始行序核验STD-D01（176）→ STD-D04（177）。
- **V0.2修订说明：** V0.1写入后，对照StudioWorkbench实际调用路径重新核查，确认真实提交入口是`/api/works/[id]/submit`，并非未被StudioWorkbench调用的`/api/studio/works/[id]/submissions`。同时按SECURITY_ACCESS_CONTRACT §12.3修正授权要求：不是简单改为Owner-only，而是当前Owner本人操作，或Operator持有针对对象/修订/动作的有效GovernanceGrant；D04准入结论与范围据此修正。V0.1不再作为当前有效报告。
- 批次性质：只读施工准入核验及报告纠错。未运行测试/E2E/生产操作；未修改应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime、生产数据、环境变量或部署；未调用Provider或产生费用。

## 一、断点与历史追溯

- 原批次起始正式步骤1.4累计237/308；39项历史断档正式补核验33/39，剩余6项；策略表71项四字段全空。
- 第一百七十八批STD-C11（原始行175）已完成核验；本批严格按原始行176—177处理STD-D01、STD-D04。
- 39项历史断档矩阵第九批确认STD-D01此前无正式步骤1.4报告；STD-D04有第四步来源/分类和代码路径依据，但此前无正式步骤1.4报告及四字段登记。
- 本批后正式步骤1.4累计239/308；历史断档正式补核验35/39，剩余4项；策略表四字段全空69项，其中4项为剩余断档、另65项位于MOH-001及之后。

## 二、固定入口与来源Blob SHA

| 来源 | Blob SHA | 本批用途 |
|---|---|---|
| PLAN.md | 2d9687989ee1ca882fb6a53a619c6a11e977e017 | V5.47；步骤1.4范围、原始顺序与准入规则 |
| CURRENT.md | d3388d2cf5bc4c41b38905ecda9453815939f9e9 | 起始断点237/308、下一项STD-D01 |
| AUTHORITY_INDEX.md | d1c2f8c6fd74d3b33b702686ef3c6322ca63d24d | 权威导航 |
| progress.md | 0b4cde9369d43ddd8af491cebde42e48815c3652 | 当前断点、D01/D04历史与直接证据 |
| 唯一308项策略总表 | 6d48b0b0f16c021cb17d022c5b0d015c293d807d | 原始行176—177；两项四个步骤1.4字段已登记 |
| 39项执行断档追溯矩阵 | 6a3bd69f7802cde3ebb1dd81c3be77464c33ffb2 | 第九批D01/D04历史及无正式登记结论 |
| 第四步Studio/G5资格审查明细 | 252198e5692f1a06198bb2850cd02cb596e455c1 | D01分类/设计覆盖、D04 FE/BE/DATA差异 |
| 第四步权限安全映射审查明细 | 1ab3ecf8dfa84a05448890d33ce230ac288ac54b | D04第5类、Owner/Operator/Grant授权边界 |
| B3唯一工程施工图册V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee | B3-CL-STUDIO-001 §3.3交付阶段E、§5.2与相关治理/发布边界 |
| SECURITY_ACCESS_CONTRACT | 98839d2246689c31f6afcf36870119ff75db1802 | §12.3：Owner、Operator、GovernanceGrant组合授权 |
| API_TOOL_CONTRACT | f21fdd2c134726bda7adfae4b25fd6a183438942 | §10.5：决策Actor、authority_ref、target revision、幂等和审计 |

## 三、当前main工程证据

| 文件 | Blob SHA | 核验事实 |
|---|---|---|
| apps/web/app/studio/StudioWorkbench.tsx | 68369dce2026a6d193e994c1450b97eb5f8b9007 | L2482—L2545展示精确作品/修订/项目/导演来源、预检清单、HOLD阻断及U4授权提交按钮；submitWork实际调用`/api/works/{workId}/submit`，仅发送精确revision_id。 |
| apps/web/app/api/works/[id]/submit/route.ts | 09b70e8d4bc0418a1f58e5a6133f4b96125ac3d0 | **Studio实际调用的提交Route。** 登录后调用canAccess；当前canAccess仅允许作品Owner或任意isOperatorSession，不要求针对该对象/Revision/submit动作的有效GovernanceGrant。 |
| apps/web/lib/ownership.ts | 0c6645b473ff2281bd07820ea1c0450dd9c8dffb | canAccess实现为owner===uid或isOperator；未在该函数中检查对象/动作/期限限定Grant。 |
| apps/web/lib/publication.ts | 324e529f98f4d121082eba9b9b2f0e34ff9d9a83 | submitWork要求精确Revision、当前Studio资格并调用formalSubmit；正式/旧作品链分流，不绕过G5/权利。 |
| apps/web/lib/formal-publication-chain.ts | 4962b42216ca79705d8a575953745875937ab527 | formalSubmit以确定性Revision快照ID调用persist_private_submission_snapshot；保持SubmissionSnapshot与后续EditorialDecision/Publish分离。 |
| supabase/migrations/20261114180000_mab_m5_st08_submission_snapshot.sql | 18bb2477bb0290c96b8940bf63455508d1328aea | 已有append-only studio.submission_snapshots、精确Revision/Project/G5/权利复核、revision_id唯一及幂等快照；submitted_by被写入，但函数未核验其为当前Owner或持有有效Grant的Operator，也未绑定authority_ref。 |
| apps/web/app/api/studio/works/[id]/submissions/route.ts | fe9d3e3b412e0415b5f2406a7410a499ed2f80d9 | 另有同类路由，但StudioWorkbench当前未调用；不作为本批实际执行入口证据。 |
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
- **设计依据：** B3 V1.42 B3-CL-STUDIO-001 §3.3交付阶段E、§5.2及SECURITY_ACCESS_CONTRACT §12.3、API_TOOL_CONTRACT §10.5、KALC相关条款已定义：当前Owner可明确授权对精确WorkRevision提交；Operator若代为执行须具备针对对象/动作/用途的有效GovernanceGrant；当前G5/权利/项目/Revision必须重新核验；投稿生成不可变SubmissionSnapshot；投稿不等于Admin审核、Gate签发或公开发布。
- **FE事实：** Studio已有独立U4“授权提交”按钮，绑定已确认的精确Revision并显示预检HOLD；不需要另建提交入口。按钮触发的是用户显式动作，但请求目前只携带revision_id，未携带或关联Owner授权/Operator Grant引用。
- **BE事实：** 实际Route为`apps/web/app/api/works/[id]/submit/route.ts`。当前canAccess允许Owner或任意Operator通过，未按SECURITY_ACCESS §12.3检查Operator针对当前作品/Revision/submit动作的有效Grant；因此角色级Operator身份被过度当成对象级授权。
- **DATA事实：** studio.submission_snapshots已具备append-only、精确Revision/Project/G5/rights快照、revision_id唯一及确定性快照ID幂等；submitted_by字段已存在，但持久化函数只记录传入身份，未验证其为当前Owner或持有有效Grant的Operator，也未保存/绑定authority_ref。
- **准入结论：** `ADMIT_B_LINE_OWNER_OR_SCOPED_OPERATOR_GRANT_AUTHORIZATION_BINDING`。
- **准入范围：** 保留Owner本人显式U4授权；Operator代执行时必须校验针对当前作品、精确Revision、submit动作及有效期限的GovernanceGrant。服务端将实际Actor与Owner/Grant authority_ref绑定到现有SubmissionSnapshot审计payload及submitted_by；复用现有提交链、G5/rights复核、确定性快照ID和revision_id唯一约束。不得将Operator角色本身视为Grant，不新建第二提交账本或重复幂等机制；保持ST-09审核/发布独立。
- **限制：** 86 NOT_VERIFIED、79关系生产证据HOLD、A_G能力级历史映射待核实、G229 G_HOLD、E2E NOT_VERIFIED继续。真实Owner/Operator生产提交、Grant正反校验、幂等重试、刷新回读仍未验证。

## 五、批次限制与不执行事项

- STD-D01保持分类/主线冲突HOLD，不因同批D04准入而改变。
- STD-D04仅释放Owner或具备精确有效Grant的Operator提交授权绑定B线定点整改；不授权新增Schema/Migration/RLS/GRANT/生产DB/Runtime/部署操作。若现有GovernanceGrant无可复用的物理映射，须先提交最小合同差异和专项授权。
- 86项生产证据状态按各能力原判据保留；79关系生产证据HOLD继续；G229 G_HOLD继续。
- 本批未运行测试/E2E，未读取或写入生产数据，未调用Provider，未产生费用；未修改应用代码、数据库、权限、Storage、Runtime、生产配置或部署。
- 未新增Owner产品决策；未改变308项分类、能力母集、原始顺序或其他策略字段。

## 六、策略总表登记

仅更新STD-D01、STD-D04各自四个步骤1.4字段，共8个单元格。

| 能力 | step1_4_admission_status | step1_4_admitted_scope |
|---|---|---|
| STD-D01 | HOLD_CLASSIFICATION_AND_WORKSTREAM_INCONSISTENCY_NO_A_B_ADMISSION; KEEP_86_NOT_VERIFIED; KEEP_79_RELATION_HOLD; KEEP_G229_G_HOLD; KEEP_E2E_NOT_VERIFIED | KEEP_EXISTING_STUDIO_PREFLIGHT_UI/STAGES_ROUTE/QUALIFICATION_AND_SUBMISSION_PATHS; NO_NEW_A_OR_B_TASK_PENDING_FORMAL_CLASSIFICATION_RESOLUTION |
| STD-D04 | ADMIT_B_LINE_OWNER_OR_SCOPED_OPERATOR_GRANT_AUTHORIZATION_BINDING; KEEP_86_NOT_VERIFIED; KEEP_79_RELATION_HOLD; KEEP_A_G_UNRESOLVED; KEEP_G229_G_HOLD; KEEP_E2E_NOT_VERIFIED | REUSE_EXISTING_U4_ST08_SUBMISSION_SNAPSHOT; REQUIRE_OWNER_OR_ACTIVE_OBJECT_REVISION_ACTION_SCOPED_OPERATOR_GRANT; BIND_ACTOR_AND_AUTHORITY_REF; KEEP_DETERMINISTIC_REVISION_IDEMPOTENCY; NO_NEW_SUBMISSION_LEDGER; KEEP_ST09_REVIEW_AND_PUBLISH_SEPARATE |

- D01 hold原因：B3设计覆盖完整，但最终分类仍第4类/A线，具体任务却要求不安排A线并提出第5类重分类候选；步骤1.3已关闭，不由步骤1.4静默改类。
- D04 hold/限制：86 NOT_VERIFIED、79关系生产证据HOLD、A_G待核实、G229 G_HOLD、E2E NOT_VERIFIED；只准入Owner/精确有效Operator Grant授权绑定定点整改，不扩大到生产/Schema操作。

## 七、顺序与状态

- 本批顺序：STD-D01（176）→ STD-D04（177）。
- 下一项：STD-D06（策略总表原始行178）。第一百七十四批D06/D07预审已撤销正式登记，必须在当前原始行位置重新核验。
- 本批后步骤1.4累计239/308；历史断档35/39，剩余4项；策略表69项四字段全空，其中4项为剩余断档、另65项位于MOH-001及之后。

## 八、提交与回读

- 本修订写入：V0.2报告、策略总表D04四字段纠正、progress纠错追加、CURRENT、PLAN V5.49、AUTHORITY_INDEX。
- 仅修正D04授权边界、实际UI调用Route和报告版本；D01结论、两项批次顺序、完成计数与下一项不变。
- 本修订不新增批次，不改变步骤1.4累计239/308、历史断档35/39及69项四字段全空。
- 本报告不自引用本次纠错提交SHA；提交SHA由Git历史核验。
