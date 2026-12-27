# Persistence Binding Contract V2.1（目标，B0.3增量修订）

> **2026-11-06 数据生产继承补核／工程设计规范现行、运行资格HOLD。** 本文件在MHKA现行工程设计权威下约束候选、Gate、存储和权利；2026-10-15与旧工程文件仅作为历史设计来源。新架构设计现已指导工程，不等于数据库DDL/Storage/Reviewer已实装；M5施工按Owner暂停。第1—5节原有实现保护约束继续有效；具体数据库物理差异仍须按最新main与真实Schema核定，禁止把旧设计快照当当前实库事实。

## 1｜唯一写入责任

| 责任主体 | 允许写 | 禁止写 |
|---|---|---|
| D00 | L0候选/不可变修订及自身生产过程记录 | 其他L成果；独立Gate决定；任意control.* |
| D01 | L1候选/不可变修订及自身生产过程记录 | 其他L成果；独立Gate决定；任意control.* |
| D02 | L2候选/不可变修订及自身生产过程记录 | 其他L成果；独立Gate决定；任意control.* |
| D03 | L3候选/不可变修订及自身生产过程记录 | 其他L成果；独立Gate决定；任意control.* |
| D04 | L4候选/不可变修订及自身生产过程记录 | 其他L成果；独立Gate决定；任意control.* |
| D05 | L5候选/不可变修订及自身生产过程记录 | 其他L成果；独立Gate决定；任意control.* |
| 独立G0—G5 | 资格追加审计与对应当前资格投影 | 替方法改成果；覆盖历史决定 |
| P08/控制接点 | 失效事件、影响及暂停/重审请求（明确单一事件Owner） | 自授G5；伪造G3/G4/G5撤销审计 |
| Guard | 不写业务真相，判定ELIGIBLE/BLOCKED并可记录自身技术日志 | 授予资格、覆盖审计、改成果 |
| Agent/舞台 | L6运行状态/用户偏好；反馈请求另隔离 | L0—L5 Truth/资格 |

## 2｜物理映射约束

旧source/evidence/world/meaning/read_model/control为复用线索，不是实际Schema承诺。旧source同功能优先保留；新L1须独立读取修订/稳定局部引用和独立G1，是否新增表由M0按必要性定；不得覆盖raw_items。旧证据/世界/解释/读模型按新L2/L3/L4/L5重绑定逻辑，不强制改表名。Stage编号不能替换SQL中所有数字。

M0必须逐对象给真实限定名、列类型/空值、PK/FK/唯一键/索引/视图、读写角色、row counts、迁移历史、旧消费者及备份/回滚。现有GitHub migration文件不证明真实PG已应用；本合同无可执行DDL。新实体必要性、回填来源和不可恢复风险未说明则STOP。

## 3｜版本与事务边界

原始资产及历史修订保留，业务版本化引用不能只存object_id。一次方法运行锁定输入/方法/规则/画像/snapshot；幂等重试不重复创建同一逻辑成果，但真实新修订要保留。候选保存与Gate审计分Owner，不以同事务方便而让producer签PASS。发布激活须核签发期间依赖未变，失败候选不得可见。

审计必须追加；旧recordGate的ON CONFLICT DO UPDATE不能沿用为新资格事件语义。新物理主键/唯一性与当前投影由M0列级设计核定；确定前不写猜测SQL。活动资格不是任意历史PASS集合。

## 4｜撤权和恢复

事件有幂等ID、前后版本、实际反向依赖、用途/范围/消费者和原因。先阻断已失效读取，再异步/同步独立复审；原子性、并发签发、缓存/离线回收须用工程测试证明。不明依赖失败关闭相应请求，不推测全局清空；独立资格合法分面保留。

源/读取/证据/世界/解释补证各回Owner，形成新修订/新裁决。回退只恢复仍合法旧路由，不复活旧缓存和已撤权限，不删除原始资产/旧审计。实际恢复点和校验命令TO_VERIFY_IN_M0。

## 5｜代码改造点

`packages/data-access/src/data-production-repository.mjs`需精确refs/资格条件、六阶段合法输入和追加审计；`read-model-repository.mjs`须修订/用途/消费者/时间/snapshot匹配；`lineage-read-repository.mjs`和`lineage-validator.mjs`补新L1及实际依赖、空依赖与历史PASS拒绝。通用DB包装器与repository.query接口差异需接线测试；不能将queryRows直接冒充query返回结构。

Stage Executor只控制本成果写入与资格请求，不拥有独立Gate。完整实现由CodeBuddy获准后按tasks/implementation/ARCH-MIG-01合同进行。未运行前标NOT_VERIFIED_RUNTIME。

## KAD1-A/P0长期资源维护的物理合同与执行状态区分（2026-11-06，设计限定）

原P0长期资源维护（资源总目录、获取方法目录、不可覆盖的尝试日志）与L0原件资产是**相互关联但不同生命周期**的逻辑对象。以`resource_id`、`method_id+method_version`、`attempt_id`及实际`source/raw_item@revision+asset_sha256`建立明确关联；目录可以有DISCOVERED/HISTORICAL_UNVERIFIED项目，方法可以有TESTED_FAILURE或历史成功记录，但只有合法取得且通过具体用途G0审查的L0资产才可向D01消费。

原唯一P0人工主库：`/墨痕/数据生产体系_现行/02_P0_D00最终成果/06_资源资产/资产_P0_资源与获取方法主库.xlsx`，三工作表分别为资源、方法、尝试。其逻辑权威及CSV只读派生在正式数据库受控迁移前保持；迁移后数据库成为唯一权威源，Excel只读或受控界面。禁止另造平行Provider Registry、资源总目录或第二套Acquisition Intent。

物理字段映射必须先做已施工仓库与真实Schema只读盘点：优先复用`source.sources`、`source.source_versions`、`source.raw_items`、现有Provider Registry及`acquisition-intents`；审查是否能够保持获取方法多版本、尝试日志追加不覆盖、错误`CONFIRMED/HYPOTHESIS`、请求脱敏、文件真实存储、SHA/范围、权利证据和下游G0资格失效。只有证明现有表不能承载某项生命周期，才提出最小字段/事件表的未来迁移候选，并记录唯一Owner、DDL、ACL、旧数据回填、回滚和正反测试；不得由三个Excel工作表自动推导三个新SQL表。

**当前运行状态与历史设计快照必须分离**：本合同旧章的2026-10-31只读数据库调查、`control.gate_candidates`当时是否部署、KAD4的12张候选表，以及Storage空桶/旧权限状态，都不代表2026-11-06当前实库事实。真实可用性只能凭最新main源码及有权限的当前数据库/Storage/CI回执判定；已施工实现一律只读保护。本节不授权执行DDL、修改Role/RLS、激活Gate或恢复M5。

## KAD1六阶段唯一持久化Owner与L0—L5字段归属裁决（2026-11-06，DESIGN_ONLY）

**唯一系统写入权：** MHKA-05定义的受控Repository/Storage服务负责正式业务表/对象持久化；Stage Executor/Orchestrator协调输入合法性、事务/幂等/交接；Adapter提出`typed candidate+method receipt+evidence/lineage`，不自签Gate，不自行获得写正式资格表的权限；独立G服务才拥有正式Gate决定/当前投影写入权。当前`layer1-adapters.mjs`内直接写表是复工后M2/M3需要收束的事实，不能因代码历史行为反向更改设计原则。`control.production_runs`进度记录与`control.gate_audits`正式签发权限必须按表和操作区分，而非schema白名单。

| L层 | 唯一逻辑实体与物理复用起点 | 必须保持的断言 | 未来验证Owner |
|---|---|---|---|
| L0 | `source.sources/source_versions/raw_items`+私有原件对象 | Provider/Work/Version/Holding/Digital Asset独立身份；byte/hash回读；P0资源/方法/尝试三逻辑资产有唯一主库及追加历史；每动作rights；G0资格 | M2/M3 |
| L1 | `source.read_runs/read_units` | G0作用域下按carrier/C法读取，结构化locator、不可变版本、精确G1，能从L1回放L0原字节 | M2/M3 |
| L2 | `evidence.reading_units/material_evidence/read_unit_evidence_links` | D02与D01读单元分别有Owner，同源/转引/材料声音保留L1/G1依赖，唯一G2 | M2/M3 |
| L3 | `world.entities/events/relation_claims/claim_revisions/claim_evidence_links` | W01—W10、对象身份/时空精度/冲突、L2→L0反查；不可覆盖主张，G3七种用途独立 | M3/M4 |
| L4 | `meaning.findings/claim_revisions/present_connections/open_questions` | A01—A12解释不能回写L3真值；反例和上下游依赖；G4独立签发 | M3/M4 |
| L5 | 既有六类`read_model.*` | G3事实/ G4解释可合法分路，G5按消费者/动作/版本签发；P08只写失效控制记录，不造第七L5 | M4/M5 |

DB与对象存储不共享事务：先元数据`PENDING`→上传不可变对象→服务端回读比对SHA及许可→`STORED_VERIFIED`→提交合法候选；失败留补偿、不可变尝试、孤儿回收与审计，不能让`memory://`或公开照片目录充当私有原件。备份恢复同时恢复数据库快照、对象清单/字节、政策与权限版本；恢复后默认不开G或公众读取。已施工Schema/权限/私有Storage真相必须以Owner授权后的当前DB只读回执和隔离正反测试判定；本节不新增无证据的SQL表、不执行迁移、不覆盖2026-11真实工程。


## 6｜B0.3 Personal Space、EXP、Admin与WATCH物理持久化绑定（DESIGN_ONLY）

本节只定义逻辑对象到物理持久化的约束，不提供DDL、不声明当前Schema已具备对应字段，也不授权执行迁移。物理结构必须先经M0/M5当前main源码与真实PG/Storage只读核验；优先复用现有表、视图、Repository和事件账，只有证明无法承载生命周期时才提出最小迁移。

### 6.1 Personal Space A—H对象持久化责任

- A身份与控制：Principal/Account引用真实认证主体；PersonalProfile、Preference、PrivacySetting属于个人域。认证真源不复制到个人资料表。
- B兴趣脉络：InterestTopic/Expression/Relation/EvolutionEvent为用户确认的个人记录；InterestCandidate与AgentSuggestion保持候选态，用户确认前不得并入正式兴趣。
- C体验与收藏：PersonalExperienceRef、PersonalActionNote、PersonalSave、PersonalCollection只保存源对象typed ref及精确revision/必要摘要，不复制作品、知识或治理正文。
- D恢复：ResumeItem/RecoveryContext只索引源模块Checkpoint和最小恢复摘要；源模块继续拥有其真实状态，目标端恢复时重新核权。
- E旅程：ExplorationJourney及Goal/Node/Edge/Branch/Stage属于用户主导的个人旅程，不替代EXP ExplorationTrail/Branch。
- F成长：AchievementDefinition/Evidence、PersonalMilestone和GrowthReview必须可追溯真实行为/成果；不得以访问次数或时长自动授予虚假成就。
- G收藏札记：PersonalSave/Collection/ActionNote/Tag属于个人域；Studio Project内research_collection/reading_note仍属项目资产，不能共用真源。
- H Agent与授权：AgentSuggestion、AgentActionReceipt、PersonalDataGrant、ConsentRevocation分属建议/受托回执/授权/撤回语义；授权唯一语义由SECURITY_ACCESS定义，持久化层只绑定字段、版本、审计和撤回状态。

**个人数据生命周期绑定（继承B3 §11.7.12—§11.7.13）：** Preference继续绑定既有Personal Preference真源，不因MOH-005增加第二Store/独立表；账号级偏好与工作面/会话临时覆盖须在持久化语义上区分，临时覆盖不得覆盖账号级默认值。导出任务/临时文件/下载凭据/回执（如后续工程确需持久化）必须绑定唯一Principal、范围与策略快照、源Revision、完整性信息、创建/到期/撤销状态及最小审计；默认下载有效期7天，提前撤销或到期后触发临时副本和凭据清理。删除请求/回执须绑定Principal、范围快照、依赖清理状态、Reference/Copy类别、Grant撤权状态、缓存/派生副本、LegalHold/RetentionHold和保留原因；不得以无差别级联删除源工作面对象、其他Owner资产或证据链。以上为逻辑持久化约束，不预设表名/字段或授权新增Schema/Migration。

不得因为A—H对象目录而创建八张表或将个人对象写入L0—L5知识层、13类Studio资产或Admin治理记录。可按聚合边界存储，但每类对象须保持Owner、生命周期、隐私和删除/导出策略可区分。

### 6.1.1 Identity、ProductLevel与PersonalDataGrant施工绑定增量（A18）

物理原则：继续复用public.users（认证账户、状态、会话）、identity.principals与已验证Account link作为身份真源；identity.project_memberships、identity.governance_grants、identity.access_requests、identity.invites、identity.access_events作为现行项目/治理授权真源。现有access_requests.action_code仅project.view/research/author/curate、platform.operator/reviewer，不承载ProductLevel；现有治理Grant的枚举、scope/授权链/Actor等功能与目标具体权限仍有差额，不以伪造角色/旧值绕过。Project Owner准确绑定真实Project，不复制或按operator推导；Membership状态增量LEFT须区分本人退出；旧记录不批量补推Owner、有效期、角色或Grant。

**ProductLevel绑定：** 现有源确无账户ProductLevel及申请/决定真源（GL-013/A-04），现有access_requests枚举/项目与管理流程不等价。后续授权工程应在identity域新增独立产品等级申请与不可变决定的最小聚合：候选物理表identity.product_level_applications（PK application_id、FK account_user_id→public.users、principal_id→identity.principals；目标/类型/状态、policy_version、条件快照或受控ref、decision_ref、row_version、请求键/指纹、创建更新时间）、identity.product_level_decisions（PK decision_id、申请FK可空限管理处置，账户/主体FK、from/target、决定/Actor/authority/证据/策略、effective_at/valid_until、supersedes FK、幂等键/指纹）；当前投影identity.product_level_current（account_user_id PK、principal_id FK、level/status、decision_id FK、policy/version、有效期/row_version）。如当前main实库已有等价对象则优先复用；不得复用不相容的role或个人资料表。申请和决定历史稳定、同账户同目标开放申请唯一、请求键由(account/ref,operation,idempotency_key)唯一及指纹验证；当前投影只由受控批准/撤销事务更新，决定、状态投影和既有identity.access_events合法typed扩展或等价追加审计同一事务写入；无法证明同一事务/引用则HOLD。不能把批准请求历史当生效等级；读取按已验证绑定、有效政策与当前期限实时拒绝。产品等级政策/Approver由有效平台配置引用，未指定保持PENDING_AUTHORITY，不创建虚构批准者；旧账户高等级数据缺失保持UNKNOWN/基础符合政策时reader，不从operator角色批量回填。仅本人和合法范围的审查者能读取；受控服务执行、无PUBLIC/anon/普通Runtime直接写、当前实际运行角色和RLS须后续核实。

**PersonalGrant沿用已实装约束：** personal.personal_data_grants PK grant_id、principal_id FK；existing grant_version、policy_version、scope_mode/data_scope、grantee_type/ref、期限、Issuer、supersedes；personal.personal_data_grant_events追加式及两注册表复用。现行create_personal_data_grant的p_requested_expires_at没有写入真实expires_at（且请求窗未独立持久化）；申请期限需单独requested_expires_at或等价申请状态字段，ACTIVE expires_at只实际确认后填写，不迁移猜测历史。当前注册表缺策略版本/范围及期限绑定的严格字段，最小增量绑定现有注册表（purpose的eligible combinations、scope modes、max_duration/默认期限、policy ref/version、启用状态、grantee的可信服务身份/适用policy ref），复用受控注册，不凭本设计写入或打开生产。确认用不含受托正文的最小Consent摘要、版本和actor证据、幂等指纹；可在原不可变event/metadata_minimal合法扩展并引用，不新造第二Grant数据库。

受控授权函数以现有current_grant_allows三参数仅作预检，补完整可信身份、grantee/policy version/action/purpose/typed ref/category/sourceType/exact Revision和scope matcher；可新增兼容重载/内部领域服务但不得将旧函数暴露为实际完整权限能力。读取源最小投影、验证授权与追加消费事件在同一受控DB事务（涉及跨服务时每次重新鉴权并用同一request ref/attempt对账）；锁/CAS核验grant_version和真实授权，退出/撤回后禁止未提交作用。旧函数ACL及Runtime表SELECT已在隔离/只读证据校验，保留，未来权限只最小范围。状态投影维护到期只修状态并追加EXPIRED，实际过期即时拒。SUSPENDED恢复必须具本人再确认且不超过原有效期，当前函数拒绝重激活的行为需定点实现RESUMED而非直接UPDATE；终态不可恢复。缓存按§12.2.1键及撤权标志，清理status/Receipt与撤销授权分离；隐私导出/删除保持已有真实表/函数，W4补保留与备份执行细节。

**工程进路与负例：** 先当前PG/多迁移只读对账，验证身份绑定、role/函数ACL及已有字段，设计最小兼容Migration/回滚保留真实记录；先隔离Schema+双Principal+受托服务正反，再允许相应环境受控测试。未指定政策、迁移源或授权事实不得启用、批量回填或生产写。本节只提供物理设计与验证依据，不声称真实ProductLevel表存在、Grant激活或消费已运行。

### 6.2 EXP八类对象与事件

Experience Contract拥有ExplorationSession、ExplorationFocus、ExplorationCandidate、ExplorationTransition、ExplorationTrail、ExplorationBranch、ObservationState、EvidenceContext的唯一语义。Persistence负责L6状态、版本、事件、checkpoint和恢复投影的物理映射。会话及其子对象必须按可信Principal/Actor Owner隔离；Transition追加写，带event_id、idempotency_key、expected_session_version；Candidate与实际Trail分离；ObservationState默认临时，只有用户书签/恢复需求才持久化；EvidenceContext仅保存来源/修订/资格引用和核验快照，不复制原件字节。恢复后重新核权。

### 6.3 Admin治理对象与审计

治理对象持久化不得把不同决定合并为一个status字段。GovernanceTask、ReviewerDecision、OwnerReleaseConfirmation、AssetReviewDecision、ImpactAssessment、CheckRun/QualityReport、AuditEvent及队列投影保持各自身份；业务决策/审计记录追加不可覆盖，队列是可重建投影。对象Owner/项目/授权引用必须可追溯。具体表名和DDL由后续工程批次依据真实Schema核定，不在本合同猜测表结构。

### 6.4 WATCH WatchSession唯一键与历史数据

WatchSession的逻辑唯一作用域至少包括principal/owner、work_id、revision_id及session/device scope；同一作品不同修订不得共享playhead，同一用户不同设备可有独立或明确合并策略。播放位置需同时保存chapter/segment定位、playhead_value和playhead_unit，并区分播放器时码与历史时间。游客状态仅限本地或明确匿名会话，不得写入共享登录用户记录。历史缺Owner或revision的行标记LEGACY_UNATTRIBUTED并隔离；不得猜测归属或自动迁移。当前仓库初始迁移202610280950_watch_sessions.sql仅含work_id主键/playhead，而apps/web/app/api/watch/sessions/route.ts已引用owner_user_id、revision_id和组合冲突键；两者存在版本/迁移证据差异，不能据单一迁移文件推断真实PG状态。后续M0/M5必须先核全部迁移、当前PG目录、Route与实际调用方，再决定最小兼容迁移及回填；不得重放旧DDL或猜测回填。撤权后保留必要审计但停止恢复和消费失效作品。

### 6.5 通用事务、恢复和未验证边界

所有新增或变更对象需定义唯一Owner、PK/关联键、版本、幂等、删除/匿名化、审计、备份/恢复和负例。DB与对象存储不共享事务，遵循本合同既有PENDING→STORED_VERIFIED及补偿/孤儿回收规则。当前所有新增字段、索引、表、RLS和迁移应用状态均NOT_VERIFIED；EXP 23项、Personal Space A—H、Admin治理对象和WATCH隔离仍需后续授权工程批次验证。


### 6.5.1 Studio委托/计划、原件与交接的最小持久化（A18-W2a）

- U0已存在research_brief不可变AssetRevision、public.research_tasks.checkpoint.studio、ResearchEvents/U0 checkpoint Receipt。新的草稿确认digest包括完整来源typed refs、约束和明确Project，保存至原Brief payload/sourceRefs/dependencyRefs与现有checkpoint，原request_hash必须覆盖；数据库不接受客户端Owner/假确认。未提交草稿可在安全当前账户/工作面状态保存（清账户切换私有状态），不创建平行任务；如需跨设备持久化草稿，优先复用原个人会话/Studio项目现有草稿服务的隔离状态，只有实证不能承载才最小扩展，确认与未确认草稿永久可区分。创建Project已提交但后续Task未知先查同一实际Project及键；不可重建/删除已有合法项目。U0既有真实Receipt仍为唯一决定前置。
- R04 plan以Root/task和精确BriefRevision关联原已有Workflow/ResearchTask Checkpoint内AgentDispatchPlanV1及节点，节点操作/计划修订和尝试结果记录实际WorkflowEvent或现有ResearchEvents；不另加任务调度表、第二Tool账本或额外用户Receipt。当前物理字段不足时优先原受控JSON/执行控制和追加事件，规范版本/DAG/计划digest与CAS、每节点唯一(plan,revision,node,attempt)及真实ExecutionReceipt引用；对账未知时不得重建原Root。当前API068覆盖checkpoint prompt，目标保存历史事件/原Brief并将最新计划投影为指针，不覆盖原意图。
- 源登记复用source.sources/source_versions/raw_items、studio.private_originals及资产修订/关联；重复按可信Project、来源版本识别及原件hash和请求幂等判定，不因同hash跨Project共享；没有字节/完整绑定时不创建虚假Raw指针。Reader只读精确源对象和source.read_runs/read_units、evidence.material_evidence及其已合法链接；真实读取物理与D阶段依Protocol §11.8.4、B3 §19.1/19.5/19.7。现有受控studio.persist_private_text_reading、studio.persist_private_material_observation等与专业Gate及SourceRegistration不混同；优先复用已核物理映射与受控函数，缺全H类或Locator字段按既有专业物理设计最小补足，不能另建Reader缓存真源/第二L0—L2。原件远端字节与DB非同事务，遵PENDING→STORED_VERIFIED与校验/补偿规则，未知结果先核特定对象而不重复上传/获取。
- 每个相邻D交接引用真实Project/Root/Run、源与候选@Revision、manifest digest、Gate/qualification snapshot、实际授权及Receipt，持久在既有Run metadata/checkpoint/专业候选及Gate真源；接收状态由真实Consumer回执和后续阶段输出形成，不能用前一Gate决定代替当前执行。旧无归属/错链接记录不自动回填；物理迁移需重新匹配真实Schema与原源证据。验收两Principal、相同Root/逐阶段正反例、真实字节/版本、幂等回放和撤权依赖，未准入不执行。

### 6.5.2 W/A/P执行与依赖控制物理承接（A18-W2b1）

沿§6.5.1、AGENT_PRO KAD6.3保存真实method-source/implementation version、既有ProductionRun/Stage/attempt/Receipt与candidate Revision引用及执行manifest；保留现行method-binding JSON真实HOLD。六类L5优先既有read_model表及精确内容修订机制，profile与purpose/consumer/Gate各自独立。P08从world.dependency_edges真实两端版本、Gate候选dependency_snapshot及L5/实际Publication快照构造完整反向闭包（P5契约§9.7），一次变更事件沿既有control.invalidation_events持久精确分面、路径、未知原因/阻断与重审Receipt；不得按object id猜旧绑定，不以旧表字段存在宣称实际闭包已处理。未证方向/修订的旧边隔离。Admin ImpactAssessment引用同一控制事件，EXP/WATCH读端逐facet重验、缓存与恢复核同Revision资格权限。实际DDL/权限/源数据保持不变，后续受控工程按真实Catalog验收。

### 6.5.3 认识/版本/媒资/投稿持久化（A18-W2b2）

U1与I09决定沿public.research_tasks checkpoint和追加ResearchEvent（Project/Root/Task、真实Actor、snapshot/typed refs、expected_version、幂等/决定/理由/时间），原U1/I09历史不可覆盖。DirectorPlan及选后完整readback仍原真源，新增精确引用至U1/I09及H1/H2/H3版本；U2以同一合法输入的两项真实决定投影，不用前端boolean或plan selected代事实。Work/WorkRevision/AssetRevision及现有Studio封套保存Beat/导演/精确证据/媒体引用，独立版本+CAS/operation_id，媒体选入与实际写回原版本服务/UseEvent关联同一次提交（独立库边界未知先对账），不得另造版本、MediaSelection或引用真源。已有引用不足时最小补字段与审计，不先新增表。提交前的逐项校验结果只作为现有服务引用/真实receipt，正式SubmissionSnapshot/EditorialDecision/PublishedPointer及独立Gate各项状态以原物理真源读取；状态仅派生投影（KALC §22），不得回写正文status冒充真实发布。退回续研或显式新题使用既有ResearchTask/Brief/事件与精准sourceRevision/Submission/Decision引用，新提交是新精确版与新真实Snapshot，既有正式版本不被静默覆盖。不改变任何实际DB、代码、权利或部署。

### 6.5.4 全局独立Conversation、ContextSummary及L6 Trace物理承接（A18-W3a）

现有public.conversations及fine-capabilities.ts为普通对话已有真源（202610290100原messages JSON聚合、后续Owner绑定）；不建立平行Studio conversation或六Host会话库。真实Catalog先核owner_user_id/identity link与真实RLS。原聚合增加/关联PrincipalRef、surface/scope_kind/project/task、row_version/state/retention policy及明确preserved/unknown scope，不猜历史Project。优先原普通会话服务，不将ResearchTask.checkpoint当聊天正文库。消息若当前JSON承载不能保障分页/并发幂等/删除，以同一conversation_id为FK的最小子对象（候选public.conversation_messages: PK message_id, conversation id+seq唯一、role/actor/typed_ref/context_version、状态、request digest/幂等键、权限/时间/删除标志）实现现有真源内部分解；迁移保留原内容/Owner及明确unknown字段，不新建第二长期存储写入；完成后messages兼容只读投影，不双写两个真源。分页查询按当前Principal/project，owner与授权边界核RLS/受控服务；无证明则只保留合法旧本人历史且不得跨scope共享。

ContextSummaryRevision/Proposal/UserDecision/Signal/HintDelivery首先复用真实conversation metadata/现有事件与领域任务checkpoint和已定义Agent/Experience对象。摘要必须可追溯source message/typed refs与明确scope/version/可信状态，用户确认及后续纠错追加版本；历史消息删除或源权限变化使摘要/共享引用及缓存不可消费，审计最小化，普通聊天正文不留在治理审计。不能完整支持必要字段/CAS/删除时在已有Agent/Experience会话聚合最小版本化子记录，而非另建全局任务/信号数据库，无来源事件不造SYSTEM signal。通知/已读用既有NotificationCenter和授权业务事件；提示只持久最小投递/去重/优先/seen/dismiss状态，临时偏好不写personal.account_preferences；可选偏好按既有账户真源和范围覆盖，关键通知不被普通开关禁用。

ContextEnvelope只在真实用户确认后的源/目标领域对象/ResearchTask、Brief/会话或原业务event保存最小typed refs、version/digest及ReturnAnchor，需要恢复的scope按权限执行；纯导航不建任务。TaskReceipt是实际业务状态和既有专业ExecutionReceipt/Checkpoint的版本化投影，不另创第三Receipt或全局任务。L6 trace优先复用现有ExplorationSession/Transition/Trail/Branch、领域事件、真实TaskReceipt refs与Checkpoint；必要的状态version/hash/Action/correlation/previous ref/复现范围在已有L6事件对象最小扩展，临时UI观察默认不持久。Replay只读合法状态，失效先阻断。普通会话删除依有效Retention/LegalHold/备份策略W4，立即阻断相关可撤共享与缓存/投影，实际清理可验证后才标完成；审计与正文分开。未来工程逐真实Catalog/ACL复核原字段，需最小迁移则按W6原WP与批准边界实施；本次未修改实际代码/Schema/RLS或生产。

### 6.5.5 Admin实际治理记录、影响与排程/设置（A18-W3b）
主队列为原control.production_runs、studio.delegations、control.gate_candidates/owner_reviews/invalidation_events、public.research_tasks、合法投稿、真实权限/质量对象的受控投影；task_ref从typed source+revision/pending action派生，原source状态唯一，不建第二GovernanceTask状态表。control.governance_actions原追加账本、其source_table白名单和预期版本/幂等真实记录继续，动作与真实源执行回执分开，RECORDED_NOT_ROUTED不改源对象；最小引用/真实actor/authority/project/target scope审计，缺实际绑定则HOLD。源详情、Source/AssetRevision/证据及Rights、control.check_runs/quality_rules/approved_machine_checks/escalation_rules与原Gate/AccessEvent/Publication记录按真实范围读取和关联，保留版本/证据，禁止索引重复决策。
ImpactAssessment由原P08 control.invalidation_events + 精确依赖快照/路径 + existing governance action/receipt聚合，必要的assessment version/control change/closure只在现有控制/事件对象最小扩展；不能用无version的世界边伪造零影响。状态独立真实影响、阻断及独立复核实际回执，旧数据不批量补造。投稿保留原SubmissionSnapshot/EditorDecision/PublishedPointer，各独立真实权限，队列不写正文status；预约publication_schedules原表需精确work_revision_id/submission/decision、approved policy/authority/scope、request digest、actor/expiry、version/lease/receipt和前后状态（或原受控字段等价扩展），无政策不写预约，历史仅work_id不可猜Revision，待复核隔离。public.app_settings原表可复用确已批准配置值，目标绑定实际白名单/类型/授权版本/审计与CAS、回滚快照/最小Receipt；泛型任意key不可写，缺已批准键清单保持空，任何新policy须Owner合法决定，不能修改实际密钥/配置/RLS。所有增量按真实Catalog与现有迁移/ACL定点核对，旧合法正证继承；未实际施工。

## 7｜全局搜索、通知与空间呈现的持久化边界（2026-12-03）

GlobalSearch索引是可重建的公开内容检索投影，不得成为Work、WorkRevision、PublishedPointer、知识资格或来源权利的真源。索引更新应引用精确对象/修订和当前公开资格；来源、权利、资格或发布指针变化时，按既有失效合同更新/移除投影，依赖未知时阻断展示。不得复制私有研究正文进入公共索引。

NotificationCenter通知记录按可信Principal/Account隔离。未读数、已读状态和cursor应由服务端持久化或可重建的权威事件投影提供；不以浏览器local state作为真实状态。账户切换、Session失效和撤权后不得复用其他账户缓存。通知事件可引用源业务对象，但不复制源对象正文，不授予对象访问权限。

EXP历史空间S1—S5是呈现选择，不要求新增五类物理对象或五张表。若未来真实配准/重建服务需要保存控制点、坐标参考、误差模型、有效范围或方法版本，必须先由MHKA-03/05和数据专业Owner明确逻辑语义、物理归属、版本和权限，再制定迁移；本节不预设字段或DDL。当前仅继承已有source/geometry/precision/rights/qualification等语义，缺少证据时保留UNKNOWN/HOLD。


### 7.1｜NotificationCenter与历史空间证据的云端物理现状核验（2026-12-03）

以下为关联Supabase项目`mohen-cloud`的只读Catalog/Schema核验，不是DDL授权，也不将静态文件或目标设计等同于已部署能力。

**NotificationCenter / H-17：**
- `public.notifications`存在，列为`id, user_ref, type, title, body, read, created_at`；`user_ref text NOT NULL DEFAULT 'public'`；当前0行，仅主键索引，无触发器。
- RLS已开启但没有policy；anon/authenticated/service_role均有表级GRANT。应用queryRows使用DATABASE_URL直接PostgreSQL连接，部署运行角色未证。
- 当前main API-022无user_ref谓词；仓库未定位到独立通知生产入口。本人隔离、通知事件源、已读写入/更新、账户切换失效均未证。H-17保持HOLD；不猜测字段、不改Schema/GRANT/RLS。

**历史空间证据 / H-18：**
- `world.historical_space_claims`存在，字段包括`geometry_claim`、`spatial_relation`、`time_scope`、`precision`、`uncertainty`、`expression_rule`，当前0行；RLS开启，仅见mohen_gate_authority的SELECT policy。
- 当前项目未检出旧管线的`historical_spatial_slices`、`historical_features`、`historical_feature_anchors`、`historical_change_records`、`historical_spatial_relations`五张表。
- `world.entities`共106行，99行spatial_scope非NULL、98行非空，其JSON键只有`textual_position`；`evidence.material_evidence`177行，spatial_applicability非NULL为0；`world.visual_objects`14行，未见space_scope结构化键，correspondence_claim当前只含artist/basis/visual_identity/asserts_depicts/commons_title/license等视觉身份/出处键；`read_model.map_timeline_projections`9行，payload键为events/entities/title/time_hint/source_ref，不含几何。
- 当前数据库未安装PostGIS扩展。上述事实说明已有空间语义/逻辑对象及部分表结构，但没有可证明的历史几何、配准控制点、坐标参考、有效范围或精度数据。旧Jinze静态切片/专用空间组件不构成通用EXP生产能力或当前数据库真源。
- **结论：H-18保持HOLD。** 先由MHKA-03/05与Data/EXP Owner确定真实对象来源、空间主张数据责任和未来服务落点；有真实证据和授权后再定义物理字段/迁移。不得补造几何、控制点、精度或历史边界。


## 7.2｜H1实际持久化绑定补充（2026-12-03）

本节补充H1已落库的物理关系与读取服务；§7.1中的H0只读核验结论作为历史基线保留，不再表示当前尚未建立关联表。

### H-17｜通知持久化

public.notifications新增event_key、source_type、source_ref，建立事件幂等唯一索引、用户时间倒序索引和未读索引；user_ref默认值已移除。事件触发器从真实studio.execution_receipts写入通知，事件键绑定receipt ID。无历史回填。

### H-18｜历史空间主张—证据关联

新增world.historical_space_claim_evidence：

| 字段 | 物理关系/语义 |
|---|---|
| claim_id | 外键指向world.historical_space_claims.historical_space_claim_id |
| evidence_id | 外键指向evidence.material_evidence.evidence_id |
| support_type | supports、contradicts、contextualizes |
| note | 关联说明 |
| created_at | 关联记录创建时间 |

来源、原始URI/目录号、原始定位、版本、校验和、权利元数据继续由evidence.material_evidence、source.sources、source.source_versions持有，不在关联表复制或伪造。新增只读函数world.read_historical_space_evidence(text)提供EXP服务投影；应用运行角色只能执行函数，不能直接读写关联表。

### 当前真实数据覆盖

云端数据库实际查询结果：

- world.entities：106条，其中具有textual_position文字位置描述的实体98条。
- world.historical_space_claims：0条。
- world.historical_space_claim_evidence：0条。
- evidence.material_evidence：177条，其中spatial_applicability非空0条。
- PostGIS扩展：未安装。

因此当前服务能够真实表达既有字段、来源链及数据缺口，但不能证明已有历史空间证据关联或可绘制几何。以下字段仍缺少物理承载或经过验证的值：method_ref、valid_extent、control_basis、spatial_reference、epistemic_status、rights_and_qualification_refs、claim_provenance。权利元数据仅原样读取，尚未完成权利判断；来源版本存在不等于空间适用性已验证。

当前没有H18写入/采集API，也没有关系创建者、审核者及审批凭据字段。不得以空关联表、文字位置或未验证geometry_claim宣称空间证据能力完整。需要先有真实证据、明确来源授权及数据责任后，才能建设受控写入路径。


### 7.3｜H2持久化与覆盖统计验证（2026-12-03）

- H-17通知记录由`studio.execution_receipts`事件触发，收件人绑定有效委托请求者；`event_key`唯一，已读/未读状态持久化；隔离PG17测试覆盖两个真实注册账户及双向跨用户拒绝。
- H-18关联表`world.historical_space_claim_evidence`及受控函数已由H1建立；H2 Migration `20261203104507_h2_spatial_evidence_coverage_scope.sql`使`spatiallyApplicableEvidenceCount`和`textualSpatialEntityCount`按filtered_claims及其关联证据统计，避免topic过滤后混入全库计数。
- H2 Migration已应用于Supabase项目`fwrhxddcpkibsnmddcfl`，Ledger版本`20261203104507`；函数定义回读确认作用范围修复。
- 生产数据仍为：notifications 0、execution_receipts 27、entities 106、historical_space_claims 0、claim_evidence 0、material_evidence 177、spatial_applicability非空0；PostGIS未安装。没有生产业务数据写入或回填。
- H2隔离Fixture仅验证关系映射和缺失元数据表达，不是生产证据。H-18真实数据正向验收保持BLOCKED_REAL_DATA。

### 6.5.6 WATCH策展、目录及公开依据物理绑定（A18-W4a）

沿publication.published_pointers/publication.publication_snapshots及studio.work_revisions或publication.work_revisions唯一精确版本读取；按WATCH V1.2 §10，WatchOutlineV1写在原不可变content/Beat封套内（既有Studio beats/frame真实映射），与修订/提交快照同事务，目录位置不复制正文。chapter/segment/Beat身份在同一revision稳定唯一、顺序/覆盖约束、校验digest；兼容旧Beat不回填伪章。策展是独立编辑投影不改修订已发布正文：优先现有编辑发布元数据/治理事件（先核真实Catalog及实际编辑授权）持久精确work/revision、taxonomy version/category keys、curation ref/revision/entry ordinal/确认actor/reason/time/status；确认与撤回用CAS/幂等事件，不与正式出版决定混同，不改变PublishedPointer；仅原聚合不能承载时最小增加该域映射，不创建第二作品库。目录与筛选只读该已确认投影和真实合格作品交集，索引category+curation revision+ordinal/work revision、稳定cursor；未知标签非默认类别。

原public.watch_sessions真实迁移、WATCH进度/结束状态与Personal域独立。实际现有CHAPTER_INDEX为Beat位置；目录组号另为展示值，chapter_ref/segment_ref按同revision的manifest精确解析，不覆盖历史索引、不同Revision或历史孤儿。当前真实物理迁移和正证以最新CAPABILITY_STATUS/Batch/A16证据为准，不沿用前迁移旧快照为当前事实。依据链从现有内容/Beat/CitationSnapshot/@Revision关联、evidence及source.*、studio.private_originals/public.assets等现有真源逐边查询，只有实际权利与资格允许的字段进入公开投影；不新增私有依据复制表、公开原件或任意URL。按W1资格和P08失效，目录/证据/媒体逐请求复验，保留源事件与授权审计，不靠客户端缓存。实际Schema/ACL和浏览器/真实链验证后置。

### 6.5.7 个人权利生命周期、备份清理及贡献物理承接（A18-W4b）

真实personal.data_export_requests/receipts与personal.data_deletion_requests/receipts、personal.data_hold_flags及既有Personal表、公开会话与身份关系保持唯一真源。原ZIP package_bytes/digest及token hash/真实期限，不另建公开Storage；按已有到期清理函数及实际运行环境定向增后台到期扫描/实际purge Receipt、无凭据失效代字节清除。已有ITEM/PERSONAL_SPACE及受控SECURITY DEFINER、只追加域事件受控删除完整保护；需支持的Copy/Conversation/个人独立上传/创作以实际源域的对象、关系和权益逐项登记，跨存储按原Job/事件/幂等及精确状态，保留未准入错误。最小RetentionPolicy ref、hold复核/释放、各目标copy的retention/purge状态优先原requests result/hold flags与现有治理审计字段，真实Catalog无法承载才最小扩字段，严禁Runtime增hold写权限。备份清单以现有DB/Storage backup manifest及真实环境策略为准；恢复隔离时应用不含用户正文的删除/撤权tombstones（Principal pseudoref+exact object/version+action/receipt/policy/time），验证不会复活后才可恢复在线，清理某backup id真实验证后写expunge receipt。不入git任何个人数据或真实备份。账户注销状态由原identity/account/session治理、域级实际删除/hold回执组合，不新增第二身份。

L7/L8优先既有participation事件、consented_feedback不可变asset_revisions/head、Owner/Project/用户本人真实关联与现有受控撤回函数。确实无持久事件/subject consent适用存储才最小增加同领域关系/事件；ConsentReceipt采用明确精确asset/participation version + subject/account + purpose/scope/recipient + policy/rights hash，活跃查询唯一匹配该版本，撤回CAS+追加实际审计与P08精确依赖事件；没有可信principal/ref的旧candidate只保私人候选，不猜填同意。实际review/gate/原D00来源及任务回执保持原真源，禁止额外事实表/直进D01。验证真实角色/RLS、跨主拒绝、同意改版/撤回竞态、公开匿名投影、备份恢复抑制及实际授权执行；不修改实际DB或生产。

### 6.5.8 HOME与EXP精确读模型、DiscoveryRecord（A18-W5a）

HOME只从原read_model六类及原world源关系/证据的当前合法分面派生HomeQualifiedCardV1，稳定卡身份绑定object@revision+真实topic/策展版本/分面、按原合法source/evidence/qualification链逐条投影，保留单专题状态及HOM010独立作品路径。三视图和多父路径为现有原对象/事件/RelationClaim精确边与资格投影，不建独立树/第二地图数据库；当前返回锚点通过原工作面/Session context最小字段与真实scope。EXP RelationViewEdgeV1使用现有world实际RelationClaimRevision/两端版本、source/claim/evidence复合关系、read_model artifact@revision、actual Gate/consumer/purpose/scope和P08控制事件；未知版本/方向不得回填假边。无合法投影原423保护。沿现有public.explore_sessions Owner/Origin及实际域事件保存Focus/Transition等原语义；不将内存model或UI event当持久效果。DiscoveryRecord只A线目标：在现有EXP/L7域聚合保留独立稳定id/head、不可变revision与supersedes、主体、原文归属/确认、typed ref/version、权限快照/有效性，唯一(Record,revision)及CAS和(user,operation,idempotency)冲突校验；原聚合无法提供才最小领域存储，关系与L6 SAVE_INSIGHT/Receipt同一事务（异源先验证实际对账、失败时不宣成功），不复用PersonalSave或知识资产身份。删除/撤回/失效沿W4b/P08。GraphCandidate保存在真实已授权执行账本结果引用与原EXP候选/事件中，实际执行前账本可用、权利/费用/Scope双门，接收后逐边合法校核和实际Receipt；禁止并行Graph真源或未经授权Provider。当前B线/DDL/运行均不做。
