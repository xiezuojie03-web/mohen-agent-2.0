# MAB第五步第二阶段｜WP-G1-08 WorkRevision历史差异与Fork恢复共享对象定点整改依据报告

版本：V1.0｜日期：2026-12-19（UTC+8）
仓库/分支：xiezuojie03-web/mohen-agent-2.0 / main
编制基线HEAD：146954beb62cc1a2a91d0e11864b3ed137e41d65
唯一施工计划：tasks/implementation/MAB/PLAN.md V6.18 §4.2—§4.3
工作包：WP-G1-08
所属对象组：G1｜Studio研究/导演/作品修订/资产
原专业责任：STC-03
任务性质：有限设计补充与工程定点整改依据编制；不实施代码、数据库、Schema/Migration、权限或部署施工。

## 1. 结论摘要

**WP-G1-08依据已形成，状态为BASIS_READY_WITH_LIMITATIONS。**

本包围绕同一Work/WorkRevision历史读取、差异比较和Fork恢复链，关联：

- STD-C09｜版本历史与差异比较
- STD-C13｜历史版本恢复

STD-C11｜版本保存作为上游依赖继承，不在本包重复建立新任务。既有publication正文、CAS/幂等和forkWorkRevision继续复用。

**权威裁决：** B3 V1.42 §11.5.10 S-04明确publication.work_revisions按M5合同承担正式正文真源；studio.work_revisions仅作Studio资格封套，不得成为第二正文真源。当前第一阶段策略总表STD-C13的step1_4历史准入字段中出现“重新建立M5私有fork/restore”的表述，不得将其当作第二阶段当前设计合同；该历史字段不覆盖B3 V1.42现行真源定义。本包不创建studio私有正文fork，不新增restore_from_revision_id字段或第二恢复系统。

**当前实际工程差异：**

- Studio UI请求GET /api/studio/works/:id/revisions，但当前Route只导出POST。
- UI恢复请求发送revision_id；Route只接受source_revision_id、expected_revision_no、operation_id。
- Route响应revision_id/revision_no；UI读取revisionId/revisionNo。
- 既有forkWorkRevision已在publication.work_revisions生成不可变新草稿，具备fork_source、CAS和operationId幂等；当前Studio UI请求/响应合同没有接通。
- C09需要有限补充“语义差异和影响范围”的展示依据，不能只比较正文文本。

## 2. 能力范围与对象边界

| 能力 | 本包处理 | 明确边界 |
|---|---|---|
| STD-C09 | 主项 | WorkRevision历史列表、精确Revision差异、来源/依赖/媒资/资格影响范围 |
| STD-C13 | 主项 | 指定历史Revision通过既有forkWorkRevision生成新的不可变草稿；修正UI/Route请求响应合同 |
| STD-C11 | 继承依赖 | 既有U3保存与CAS不重建；手工body_text编辑入口的合同差异单独记录，不在本包扩张 |
| STD-C14 | 交叉引用 | 13类研究Asset与WorkRevision分离由WP-G1-07处理 |
| STD-C01/C02/C03 | 继承 | DirectorPlan/H1/H2链由WP-G1-02处理；不重复 |

规范真源必须保持：

- publication.works：Work身份。
- publication.work_revisions：不可变Work正文及Revision历史、revision_no、status、content、fork_source。
- studio.work_revisions：与精确revision_id绑定的Studio资格/发布封套和关联，不是第二正文。
- studio.director_plans：DirectorPlan资格封套；正文/方案内容按既有public.director_plans真源。
- studio.asset_heads/revisions/links/use_events：13类通用Asset，不得与WorkRevision合并。
- studio.submission_snapshots、ReviewerDecision、OwnerReleaseConfirmation、Gate、PublishedPointer：不同对象和责任主体，不能随历史恢复自动重置或伪造PASS。

## 3. 权威设计依据核验与有限设计补充

### 3.1 B3现行合同

B3 V1.42 §11.5.10 S-04明确：

- publication.works/publication.work_revisions承担Work和正式正文真源。
- studio.work_revisions仅按既有合同作为Studio资格封套/关联。
- Revision不可变；写入必须走现有CAS。
- 历史恢复生成新的Revision或按既有合同恢复，不覆盖历史。
- 不得另建第二正文真源。

B3 V1.42 §11.5.10 S-04、§11.5.11.3 D及§11.5.11.4要求版本历史、差异、精确Revision引用、资格/权利重验和跨阶段一致性。

### 3.2 STD-C09有限设计补充：语义差异与影响范围

B3已定义Revision不可变、历史和恢复原则，但当前Studio差异比较尚未形成足以支持用户判断的结构化影响范围。补充以下最小设计定义，作为本工作包的工程验收依据，不新增产品阶段或新的Revision类型：

1. **版本身份：** 每个历史条目必须显示work_id、revision_id、revision_no、保存时间/Actor（有真实记录才显示）、当前/历史状态、fork来源Revision。
2. **正文差异：** 显示标题、描述、正文/段落/章节和beats顺序/内容的增删改；无法解析的内容块显示UNKNOWN，不伪造行级diff。
3. **结构差异：** 显示DirectorPlan引用、选定方向、媒体选择、source_refs、dependency_refs、权利快照、校验状态和关键元数据的变化。
4. **影响范围：** 显示受影响章节/段落/媒体/证据引用/来源权利/依赖/资格/投稿快照/PublishedPointer。无法从真实引用链证明的影响标记UNKNOWN，不推断“无影响”。
5. **恢复语义：** 恢复是从指定历史Revision派生新Revision；保留当前Head和全部历史；新Revision的资格、权利、来源新鲜度、依赖和提交快照必须重新核验。
6. **下游提示：** 历史Revision被恢复不等于G0—G5资格恢复，不等于SubmissionSnapshot、ReviewerDecision、OwnerReleaseConfirmation或PublishedPointer自动回退。
7. **可逆性：** 不做原地撤销；若需再次回退，必须从另一精确Revision再创建新的fork Revision。

此补充不改变用户是否可以恢复历史版本的产品规则，不新增Owner决策。

## 4. 当前main工程事实与差异

### 4.1 Studio历史列表与差异

| 工程落点 | 当前Blob SHA | 已核验事实 |
|---|---|---|
| apps/web/app/studio/StudioWorkbench.tsx | 68369dce2026a6d193e994c1450b97eb5f8b9007 | reloadRevisions调用GET /api/studio/works/:id/revisions；界面按bodyText展示简单行差异/历史版本 |
| apps/web/app/api/studio/works/[id]/revisions/route.ts | 2d52f4f321306aba0dc551bb84f5ecc8c5f84a31 | 当前只导出POST；POST要求plan_id，可选expected_revision_no/rights_acknowledged，调用commitWorkRevision |
| apps/web/lib/publication.ts | 324e529f98f4d121082eba9b9b2f0e34ff9d9a83 | 有getLatestRevision和forkWorkRevision；未发现面向Studio历史列表的listWorkRevisions读取服务 |

**差异：** UI GET没有对应Route处理器；当前Route只有POST。不能以Demo夹具、前端本地数组或单次静态页面证明真实历史读取。需要在既有publication.work_revisions真源上提供受Owner/Project保护的只读历史读取及精确Revision差异投影。

### 4.2 STD-C13恢复链

| 工程落点 | 当前Blob SHA | 已核验事实 |
|---|---|---|
| apps/web/app/studio/StudioWorkbench.tsx | 68369dce2026a6d193e994c1450b97eb5f8b9007 | restoreRevision发送{revision_id}，读取响应revisionId/revisionNo |
| apps/web/app/api/studio/works/[id]/restore/route.ts | 6e89f402b9bd97db463806a1b101b1938bffdd0a | Route仅接受source_revision_id、expected_revision_no、operation_id；返回revision_id、revision_no |
| apps/web/lib/publication.ts | 324e529f98f4d121082eba9b9b2f0e34ff9d9a83 | forkWorkRevision从指定publication.work_revisions读取源版本，创建新revision_no和revision_id，写入fork_source，按expectedRevisionNo CAS和operationId幂等 |

**差异：**

- UI请求字段与Route合同不一致，现状会被bad_request拒绝。
- UI响应字段与Route snake_case响应不一致，不能正确更新当前Revision引用。
- 现有forkWorkRevision是正确的正文fork实现；不应另建studio.work_revisions私有正文fork。
- fork成功后，任何U4/资格/投稿前必须由既有ensureStudioWorkQualification等服务为同一revision_id建立/核验Studio封套；封套不能复制或替代publication正文。
- 当前没有真实Owner生产恢复、CAS冲突、幂等重放、刷新回读E2E；且ST-07迁移与WATCH读取的双链冲突尚未解释。

### 4.3 STD-C11依赖与排除

当前StudioWorkbench的saveNewRevision发送body_text，而同路径POST Route要求plan_id；这条手工正文编辑入口与当前Route合同不一致。

但STD-C11在308策略总表的最终处置为KEEP_IMPLEMENTED_NO_NEW_TASK，既有U3 commitWorkRevision/不可变CAS链不在本包重新施工。本包不将手工body_text入口擅自扩展为第二正文写接口；其实际可用性继续NOT_VERIFIED，不能把该UI入口作为已验证保存能力。



### 4.4 M5 ST-07迁移与当前Studio代码的WorkRevision真源冲突（新增定点限制）

本轮继续读取了M5 ST-07迁移、publication服务和WATCH读取实现，发现不能仅凭Studio恢复Route使用publication.work_revisions，就认定整个Studio/WATCH运行链已与B3一致：

- B3 V1.42 §11.5.10 S-04明确：publication.work_revisions承担正式正文真源；studio.work_revisions仅作Studio资格封套，不得成为第二正文。
- supabase/migrations/20261114150000_mab_m5_st07_work_revision.sql的迁移说明将studio.work_revisions定义为M5 private immutable revision layer，并提供studio.persist_private_work_revision。
- 当前publication.ts的WorkRevision链包含publication与studio两种chain pointer；WATCH侧watch-studio-content读取studio_beats/Studio Revision路径。
- Studio恢复Route的forkWorkRevision写入publication.work_revisions；而其他Studio/WATCH读取路径仍可能消费studio.work_revisions中的内容。

以上是**设计权威与既有M5迁移/读取代码之间的真实冲突**，不能在本轮将其描述为已经解决，也不能自行选择一条链并删除另一条链。

**当前处理：**
1. B3 V1.42 §11.5.10 S-04作为当前设计目标；不创建第三条WorkRevision链，不新增restore_from_revision_id或第二私有fork服务。
2. STC-03/06本地执行时必须对照M5既有生产数据、真实WATCH消费指针、studio封套与publication正文，查明双链历史来源、现存数据和迁移关系；形成唯一、可回读的同一Revision映射。
3. 在链路一致性未证明前，Studio历史恢复、Studio资格封套绑定、WATCH精确Revision读取均保持HOLD/NOT_VERIFIED；不得以单一路由单测宣告WorkRevision闭环。
4. 若实际M5生产合同与B3设计目标确有冲突，必须由Owner/架构责任方正式修订B3或批准迁移策略；MAB不得擅自改变设计权威或迁移生产数据。

本项不需要Owner现在作出产品规则决定；需要的是STC-03/06在本地工程执行阶段提供真实M5数据/读取链证据，并按B3目标形成一致性整改方案。

## 5. 工程定点整改依据

| 整改项 | 现状/差异 | 目标与完成判据 | 原专业责任 |
|---|---|---|---|
| G1-08-A｜历史读取 | UI GET无对应Route/列表服务 | 在publication.work_revisions上提供真实Owner/Project范围内的只读列表；精确Revision、revision_no、时间/状态/来源引用可回读 | STC-03 |
| G1-08-B｜语义差异 | 仅正文文本差异，缺结构和影响范围 | 实现§3.2限定的正文/结构/来源/权利/资格/投稿影响差异；无法证明的字段标UNKNOWN | STC-03 |
| G1-08-C｜Fork恢复合同 | UI请求/响应字段与Route不一致 | UI使用source_revision_id/expected_revision_no/operation_id；按Route实际响应revision_id/revision_no更新状态 | STC-03 |
| G1-08-D｜Fork后封套绑定 | publication正文fork存在；Studio封套关联需核验 | 新Revision与Work/Project绑定；按既有资格服务为同一revision_id创建/核验Studio封套；不复制正文 | STC-03 |
| G1-08-E｜权限/并发/回读 | E2E未验证 | Owner/Project授权、历史读取、CAS冲突、幂等重放、刷新回读和旧Revision不变有真实证据 | STC-03；STC-06集成验收 |

### 5.1 最小实现边界

- 复用publication.works/publication.work_revisions和既有forkWorkRevision/getLatestRevision/CAS/幂等。
- 在现有Studio revisions Route补充受Owner/Project保护的GET读取，不创建第二History API真源。
- 修正Studio恢复请求/响应字段，不改变Route业务语义。
- Fork只生成新的publication.work_revisions正文；Studio封套通过既有ensureStudioWorkQualification按同一revision_id关联。
- 不新增restore_from_revision_id列，不把studio.work_revisions变成第二正文表，不新建私有fork服务。
- 不修改PublishedPointer、SubmissionSnapshot、ReviewerDecision、OwnerReleaseConfirmation或Gate；恢复后所有下游资格/权利必须重新核验。
- STD-C11的手工body_text编辑入口不在本包扩大；不得为修复历史恢复而新建第二正文写入接口。

## 6. 验收判据

1. 真实Owner可读取其有权Work的完整历史Revision；跨Owner/Project拒绝。
2. 每个历史条目绑定publication.work_revisions中的精确revision_id/revision_no；不以studio封套或前端Fixture冒充正文。
3. 差异视图覆盖正文、结构、来源/依赖、媒体、权利、资格和投稿影响；不能证明的影响显示UNKNOWN。
4. Restore请求字段与Route完全一致；响应字段按实际snake_case合同解析。
5. Restore必须指定source_revision_id；expected_revision_no与当前Head不一致时409，不覆盖当前修订。
6. operation_id幂等重放返回同一fork结果；不同内容/不同源Revision冲突拒绝。
7. 恢复产生新的publication.work_revisions revision_id/revision_no，旧Revision与当前Head历史不变。
8. 新Revision在后续Studio资格/投稿前绑定同一revision_id的Studio封套；封套不得成为第二正文。
9. 资格、权利、来源、依赖、SubmissionSnapshot和PublishedPointer按当前Revision重新核验；不继承旧Revision PASS。
10. 不新增Schema/Migration/RLS/GRANT/第二WorkRevision真源/私有fork表。

## 7. 证据限制与Owner边界

- **E2E：NOT_VERIFIED。** 本轮未使用真实Owner账户执行历史GET、结构化diff、指定版本fork、409冲突、幂等重放、刷新回读和Studio封套绑定。
- **生产数据/权限：NOT_RECHECKED。** 未重新查询publication.work_revisions、studio.work_revisions当前生产记录、RLS/GRANT或Owner隔离。
- **H-08：继续HOLD。** 本包不修改生产Schema/CAS/权限，不解除Live恢复门。
- **Owner决定：** B3已明确正文真源、封套职责和fork恢复语义；本包仅补齐结构化diff/影响范围工程定义与UI合同，不需要新增Owner产品决定。任何改变恢复可见行为、覆盖策略或发布指针规则须另行提交Owner。
- **G229 G_HOLD_RETAINED、85 NOT_VERIFIED及既有生产限制继续保留。**

## 8. 策略总表与历史准入记录边界

- 当前308项策略总表Blob SHA：8c1fff38ab6f3100313ac20e60cb1adcdc72babb。
- 不修改STD-C09/STD-C13的第四步分类和历史step1_4字段；这些字段保留其第一阶段审查来源，不作为第二阶段当前WorkRevision真源合同。
- STD-C13历史step1_4_admitted_scope中关于“studio.work_revisions私有fork/restore”的表述与B3 V1.42 §11.5.4现行定义不一致；第二阶段以B3为准，采用publication正文fork+studio封套关联。不得据此创建私有正文fork。
- 策略总表没有独立第二阶段WP执行状态字段；工作包状态由本报告、progress.md和CURRENT.md同步记录。
- 本包不修改策略CSV；保持其唯一职责为308项能力分类与处理策略登记。

## 9. 工作包结论与下一任务

**WP-G1-08：BASIS_READY_WITH_LIMITATIONS；WorkRevision双链一致性保持HOLD。**

- 已形成STD-C09历史/语义差异和STD-C13历史Fork恢复共享对象链的工程整改依据。
- C09增加有限设计补充：结构差异与下游影响范围；不改变B3的Revision不可变和恢复产品规则。
- C13目标按B3复用publication.work_revisions既有forkWorkRevision；但ST-07迁移及WATCH读取仍存在studio私有Revision链证据，双链一致性未解决，恢复/WATCH E2E继续HOLD。
- 已确认Studio历史GET缺失、恢复请求/响应字段不匹配；需要修正UI与Route合同。
- STD-C11作为依赖继承，不重复施工；其手工body_text入口合同差异保持NOT_VERIFIED。
- 无需Owner新增产品决策；真实E2E、生产权限和H-08限制继续保留。

**下一项有效任务：** G1内认识工作面Claim/证据/解释比较共享对象链范围核定，优先STD-I01、STD-I05、STD-I09。核验既有Claim/Evidence/Entity/Relation读取与DirectorPlan A/B方向选择的边界，不能把导演方向选择当成证据判断，也不能新建第二Claim图或将模型解释自动升格为史实。

本报告不代表G1整体完成、G2整体完成或第二阶段准出。