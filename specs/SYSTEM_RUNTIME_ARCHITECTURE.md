# 墨痕系统运行与调用架构合同

**版本：V2.1｜2026-12-27 A18终结性施工级系统基线。**  
**设计身份：** `A18_CONSTRUCTION_DESIGN_AND_REMEDIATION_BASIS_COMPLETE / RUNTIME_NOT_ATTESTED`。软件拓扑Owner=MHKA-05；产品/知识/Agent专业语义分别归MHKA-02/03/04。MHKA-00—05现行，不改变PDW签收、正式PLAN、专业准入、Owner保留事项及原B3有效条款。本版把历史DESIGN_TARGET_NOT_APPLIED目标拓扑转化为可施工系统基线的第一增量；后续A18专业工作面细化依本版引用，在原权威文件归位。**不是代码已实施、数据库/角色已激活、产品已验证或实际开工授权。**

## 0｜权威与施工输入

1. MHKA现行治理及各专属专业合同掌管业务语义；本文件只唯一负责系统模块、调用方向、跨模块数据/信任/状态边界和共同运行机制，不复制专业领域详细规则。所有实际实现以本文件、B3及直接适用权威条款共同构成施工依据；冲突先定位Owner与现行政策、禁止工程方猜规则。
2. 现行体验合同 `specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` / PDW签收R4的授权范围规定用户体验；B3为施工图责任与验收，40 Mapping、40 WP为各自独立承接。现有308策略/关系矩阵区分分类、设计、工程、证据及准入。A16/A17审计只定事实和责任，不代替设计或产品验收。原M0/M1旧运行代码保留为兼容代际，不输出新设计指令；M8退役与STC-06/PLAN另按原授权。
3. 本次起点GitHub main `b191d0aad70472342b83706b5dd485ae9c8c80a8`；A17确认记录部署源016ff5a…与审计终点产品代码及专业源一致，但真实部署/DB/权限状态须独立复核。生产低权身份、连接、权利和实际外部授权不从设计或源Blob推导。

## 1｜系统拓扑、调用与信任域

|层/模块|唯一职责及已有工程落点|禁止事项|
|---|---|---|
|用户端共享RootLayout、GlobalNav、GlobalFooter、唯一MohenHostProvider/MohenHost|六面路由、真实Session状态、用户焦点、显式确认、可读状态和安全回退；工作面Adapter负责本面最小情境；Host只接一个项目/任务情境，不代办权限或持久化|禁止第二Host、浏览器直连DB/Storage特权、Demo状态冒Live、以菜单显隐授予权限|
|Web受控Route/Server Action|解析可信Session、对象/Project/Revision、动作/purpose/scope、版本/幂等，转唯一服务；auth/session/guard/ownership提供逐请求校验；API_TOOL规定传输及失败状态|不得以角色名称/客户端Owner字段作对象权限；不接受任意SQL；路由不签Gate/不生成第二数据真源|
|工作面业务服务|Studio: studio-research、studio-production、studio-director、studio-creation；Admin: admin-overview/governance/actions、formal-publication-chain；WATCH/HOME: publication、publication-watch-sql、home-feed；EXP: retrieve/ExploreSession；Personal: personal repositories/route|产品工作面仅组织各自用户任务、读取合法源与发出获准动作；跨面不复制源正文、权限、会话或发布真源|
|统一Agent Runtime/专业受托执行|唯一ContextEnvelope过滤→Agent Context Projection；现有M5服务、ToolLedger、DelegationEnvelope、ExecutionReceipt、Checkpoint；外部模型/Provider仅在当前显式授权、角色、预算、内容权利、Registry/Job配置全部允许时接线|Agent向用户提出建议或调用获授权服务，不自授权、不签Reviewer/Gate、不写事实；未知执行不重复调用、不隐称费用|
|独立生产控制、六Stage|run.mjs、Registry/Executor/Adapter、cloud-production-runtime、createCloudControlPort；一条Root/Run/阶段；声明任务身份、输入摘要、受控执行许可、精确Checkpoint、真实Receipt|Cloud Control只允许固定事务/最小状态转换；Web通用queryRows无控制写权限；不得跳Stage、盲重派、重放已结算或伪造终态|
|独立资格与授权治理|GateAuthorityRepository、gate signer受控服务、独立资格事务；identity/治理及权利服务分别存储资格、授权和决定|Producer/Operator/Agent不能自签；普通Editor审批与专业Gate分离；发布指针不等读取资格|
|持久化/Storage/派生读取|PostgreSQL各schema按对象Owner；private object Storage保存合法原件及派生字节；Repository内证据/版本/权限真实；read_model/搜索索引缓存可重建且按资格阻断|不把历史对象或缓存当当前授权；不直接读私有URL；不创建平行知识、资产、作品、审计、会话或任务系统|
|外部、运行环境与观测|独立授权Provider、部署与隔离环境、真实日志及健康探针；现有CI/隔离HTTP和PG、生产证据各自独立|运行配置、Credential、环境标识只走受控渠道；禁止泄漏凭据、把READY/单测当端到端PASS或把研究资格当发布授权|

**调用标准：** 浏览器→Web可信Session/对象Guard→领域服务（校验授权和精确条件）→限权Repository/受控生产端口→DB/Storage/独立服务→真实源对象与状态回执→用户可读投影。只有服务端来自授权域的真实回执可改变权威状态。浏览器/Agent/各Adapter不得直接访问DB、私有原件或Gate签名端口。同一请求使用correlation_id；实际重试保留当次operation/idempotency key，控制运行和专业执行另有不同Ref，源关系不由标题猜测。

## 2｜对象真源与关联（逻辑身份、存储与权限Owner）

|对象及逻辑主键|权威载体与写入Owner|关系及禁止|
|---|---|---|
|Account、Principal、ProjectMembership、ManagementRole/GovernanceGrant、ProductLevel、Reviewer/GateCredential|identity与当前受控账户表；SECURITY §12/14定义身份、声明/审批/有效期和授权|Principal≠登录账户≠项目Owner≠管理岗位≠资格；ProductLevel由明确平台政策审批，无批准则PENDING_AUTHORITY，不默认Creator/Owner/Operator|
|Session与鉴权上下文|现有session/auth/revocation，可信服务端解析uid/Principal、当前账户/Grant|不能用角色cookie、路由显隐、用户输入或旧Token充当独立许可；会话变更/撤权清除客户端私有投影|
|Project、ResearchTask、RootTask、Brief AssetRevision|studio.projects / public.research_tasks与现有Studio AssetRevision、ResearchEvent/checkpoint、study_asset_receipts | 用户确认U0才创建/关联任务与冻结Brief；Project/Task/Root精确绑定；Task.status=done只表示实际服务完成，非用户目标/Gate/作品已成|
|Origin、SourceVersion、RawItem、PrivateOriginal|source.* 与 studio.private_originals、私有Storage；D00唯一来源登记与字节权利真源|URL/标题/Hash不等来源或公开权；UNBOUND原件不进入正式D00；G0只签获准对象用途。Provider候选不成为真实来源。|
|ReadRun/ReadUnit、MaterialEvidence、ClaimRevision、FindingRevision|evidence/world/meaning等各L1—L4专业Owner，精确来源/定位/证据/修订|L1读取不自动变L2观察；L2证据不伪装L3史实，L4解释不回写L3；历史Legacy无精确版本只保留受限关系。|
|L5六类读模型|read_model.*，唯一D05 Producer写入，独立G5签发；消费者只读|world_projections / map_timeline_projections / agent_contexts / story_seeds / discovery_paths / evidence_pointers共享来源身份但独立consumer/purpose/scope、当前rights。producer不自动授予WATCH、visual_stage、agent消费。L6行为、L7贡献、L8新痕迹不直接写入Truth。|
|QualificationDecision/GateAudit/current qualification、rights及依赖|control.*独立签发、来源权利/AssetRevision动作权及既有依赖边|Gate审计追加不可变，当前资格由精确修订/用途/consumer/依赖/权利判定，不是发布决定。失效的请求立即拒绝，P08不自签。|
|Studio13类Asset/DirectorPlan/WorkRevision|Studio研究资产与封套；public.director_plans导演正文；publication.work_revisions唯一作品正文；studio.work_revisions精确身份封套|资产/导演/正文/知识Truth分开；版本追加，禁止复制第二正文，精确关联并保留不可变来源/权利。DirectorPlan.selected不代替认识方向独立回执或用户所有U门。|
|SubmissionSnapshot/EditorialDecision/OwnerReleaseConfirmation（仅政策触发）/PublicationSnapshot/PublishedPointer/Withdrawal|studio/publication/control既有正式对象，独立Reviewer与有权Publisher分责|Snapshot冻结精确版；作品决定与专业Gate分离；Pointer是正式公开发布唯一真源，不能把两schema status强制双写。撤回追加审计与移除指针在同一合法事务。|
|WatchSession/EXP Session/Focus/Trail/Checkpoint|WATCH、EXP源域自身，Owner/精确作品版/device或EXP session精确Owner；PERSISTENCE/API定义逻辑键|源模块拥有实际进度/Checkpoint，Personal只引用；精确错版、撤权和不合法来源拒绝，历史孤儿隔离。|
|PersonalProfile/Preference/Interest/Save/Note/Collection/Tag/Resume/Journey/PersonalDataGrant|personal/identity各既有Repository与Security §12.2 Grant唯一语义|本人对象与引用源业务对象独立；Reference只解关系、Copy精确独立副本；自动停留不是兴趣/同意；Grant只授权特定受托访问，不替代用户自身权利或Project权限。|
|ContextEnvelope/TaskReceipt/AgentProjection、DelegationEnvelope/ExecutionReceipt/Checkpoint、OperationReceipt|EXPERIENCE为情境/用户任务真源，AGENT过滤，AGENT_PRO拥有专业执行回执，领域拥有决定/业务回执|TaskReceipt引用专业真实回执，不能冒充Gate/发布/用户任务完成；不另建全局ExecutionReceipt作为第三真源。共同字段精确对象/版本/Actor/状态/来源/作用域/下步和实际结果。|

**持久化约束：** 逻辑字段只按 `PERSISTENCE_BINDING_CONTRACT` 和已批准真实Catalog映射；不凭表名生成新模型。既有Schema的source/evidence/world/meaning/read_model/control与Studio/identity/personal/publication职责分开；任何物理增量需要先对比全部迁移、索引、ACL/RLS、旧对象关系、备份/回滚和本地验证后授权，不能从本设计直接执行DDL。源精确Ref@revision/hash/locator与权利分离，合法Storage字节由受控服务获取与重新校验；客户端不得直接取得特权Storage凭据。

## 3｜六工作面唯一模块与输入输出合同

|工作面|入口、用户主操作、输出|状态/安全和验收|
|---|---|---|
|HOME|根页/HomeDiscoveryStage及home-feed、home-card；合格知识世界的六策展主题、用户聚焦/依据→EXP或获准Studio、独立公开作品→WATCH；输出TypedRef@Revision、合法来源证据、ReturnAnchor|知识卡依G5 visual_stage及逐卡rights/target资格，独立PublishedWork卡仅合法watch最小元数据；主题EMPTY/HOLD/ERROR按真实状态，不以Demo补；三视图与多层组织见B3后续A18补齐。|
|EXP|ExploreWorkbench、retrieve、ExploreSession与既有query/return；自然语言探索、焦点切换、合法证据/空间/时间/关系/比较；保存批准的源域Checkpoint及精确Ref|Live需合法焦点/逐边证据及目标consumer；不造地理、因果或伪历史关系；详情无资格保持423/HOLD；Demo和私有Session分开；获准源来/返回带真实anchor。|
|Studio|StudioWorkbench及G1既有ResearchTask/Brief、D00—D05、DirectorPlan、WorkRevision/API；用户委托→研究证据→认识比较→创作修改→交付精确版|角色：普通用户/Creator和项目Owner须按实际Project范围，U0—U4只记录用户确认；无合法来源/授权/材料/Receipt按实阻断、补证及恢复；只提交冻结精确修订，不宣称已发布。|
|Admin|AdminWorkbench及现有四队列/治理、资产与审查接口；精确源对象/证据/角色/决定、授权发布或撤回|队列只派生、不自造治理真源；Owner保留事项按有效政策/真实原因，不能把所有HOLD丢给Owner；Reviewer作品审核、专业Gate、Operator发布分离；同人兼岗仅批准范围，不得自审/越权。|
|WATCH|WatchGallery/publication、API-025—030及081等：合法作品、章节导航、真实依据/媒资、继续/相关探索|同一当前PublishedPointer+精确Revision+当前WATCH consumer/purpose/scope/rights/Gate逐请求重核；正确归档/停止；撤权旧内容禁止继续；C05显式行为仅已批准范围，不把进度自动记收藏。|
|Personal|PersonalSpaceWorkbench及现有personal APIs/repositories；真实本人兴趣、札记、标签、关系、Resume/Journey、授权及导出/删除权|只本人Principal和获准Grant作用域；真实主动决定、引用源与权限分层；失效源保留个人关系状态、禁止不合法内容/恢复；导出/删除本人权利不依赖Agent Grant；源对象不级联删除。|

## 4｜普通用户同一委托的纵向状态与交接

|阶段/用户关口|输入与权威结果|状态与异常|
|---|---|---|
|委托 U0|用户自然语言→结构化Brief v2（未记字段显式缺失、系统默认与用户约束分开）→明确解释和确认→同Project/Root/Task与U0真实回执|DRAFT/AWAITING_USER_CONFIRMATION→受理。未确认不得发模型/建Task；未知提交先按原operation key对账，同文本可以明示新建但不能盲重建与收费；失权/改约束重验。|
|研究 U1|ResearchTask与合法范围→真实来源候选/登记→必要D阶段/证据读回→用户接受当前证据边界|Task RUNNING/WAITING_INPUT/BLOCKED/PARTIAL等；接收证据边界持久化仅表用户判断，不关闭缺口/签Gate；未授权原件、预算或资格缺失诚实HOLD，可选择补料/暂停/结束。|
|认识 U2|Project/Root/精确研究快照和Claim/Evidence候选、支持/反证/未知、多解释与H1/H2→用户采纳认识/创作方向与精确DirectorPlan回执|主张与解释独立；未采纳保留比较，拒绝可退研究；快照变更/资格撤销/错版不得继续旧选择。|
|创作 U3|已采纳方向与合法引用→唯一正文WorkRevision不可变保存、局改/版本对比/恢复及用户明确确认|CAS/409保留草稿；恢复生成新Revision，reject须定位实际来源版，不可用latest冒上一版；媒资未知保持HOLD，文字方案不等真实媒资。|
|交付 U4|精确选定WorkRevision→内容、来源、权利、G资格、Project/Actor各项预检→用户授权提交→SubmissionSnapshot/真实回执|任必要项HOLD/UNKNOWN/变更/撤权，禁止提交或明确失败/待对账。正式投稿不是Reviewer批准、Gate签发或公开。|
|Admin正式链与WATCH/Personal|冻结提交→独立Reviewer/适用Gate→有权Operator实际发布→当前Pointer→WATCH逐请求目标资格→按用户主动且获许可继续|决定/发布/撤回状态不同；两个物理Revision status不需强行同步；失效源拒绝，旧进度不静默迁新版，Personal不复制原文/源Checkpoint；产品全链同一合法主体/谱系。|

### 4.1 D00—D05生产与G0—G5独立资格

现行Protocol §11.1/11.8及P0—P5专业文件拥有各阶段方法与具体I/O。每步输出必须持有稳定ID/Revision、原始输入摘要、方法/规则/Registry版本、同Project/Root/Run、实际来源/权利/上下游依赖、Actor及真实Receipt；独立Gate按对象/用途/consumer/scope核验并追加审计。G0—G5不是六个用户确认，也不是一个可由Task状态判断的布尔值。
- D00以合法来源身份、版本、原件/定位和权利为前置，G0通过后才交D01。
- D01读取/定位/质量候选（不解释历史）→独立G1；D02材料声音、证据观察、反证与不确定性→独立G2。
- D03专业世界主张/Revision与适用时空、来源冲突→独立G3；D04有界解释/发现及用途→独立G4；D05六类L5候选及独立用途/消费者→G5，P08控制不产新事实。
- D阶段恢复只能从已登记同Root/Run、下一合法Checkpoint、安全可重放的实际输入和当前资格开始。真实失败回退到具体责任阶段并显示可补正动作，不跳门，不把用户暂停当专业HOLD，不将受控生产完成等同用户作品完成。逐方法/物理接口增量由A18-W2原专业合同补齐；现有D01/D02视觉/认识/Gap逻辑不重写。

## 5｜跨模块安全及资格有效性不变量

- 每个敏感调用的授权输入由服务端从当前Session/Principal、AccountStatus、ProjectMembership（适用时）、具名GovernanceGrant/ReviewerCredential/GateCredential、对象Ref@Revision、action/purpose/scope、rights/当前资格、policy版本与撤权状态构成。身份角色标签只作类别；未签发Grant、跨Owner、错Project/Revision/用途、依赖未知立即DENY/HOLD，返回机器原因和受限用户提示。
- **单人运行不意味着单一角色、不需要虚构第二人**。作者不可自审；普通非作者兼任审核/发布须有效政策许可、同Account真实动作分别留痕；专业Gate独立，Owner代管不自动取得Reviewer/Gate。实际Credential的新签发/重签有效期限，及本次Grant/Session/来源权利的期限和撤权必须真实重核；旧内容资格不因历史签发租期到点集体失效。
- **内容资格与身份/授权期限分离**：G0—G5内容资格遵循Owner 2026-12-10内容绑定规则及B3 §19.15.8，依精确ArtifactRevision/consumer/purpose/scope/证据/依赖/rights/policy；历史valid_until墙钟字段不是独立失效依据。长期依据、复审条件、实际有权签发身份及适用源权利/真实期限必须各自可验证。任何Producer用途资格不能被WATCH/视觉/Agent借用。变更按真实依赖范围先阻断读取，再由独立Reviewer追加重审；旧历史保留、不得回滚复活。
- **真源**：不可变WorkRevision与Studio封套、SubmissionSnapshot/ReviewerDecision/PublicationSnapshot/Pointer、G资格分别存在。消费者只从独立真源派生用户可见状态，不要求把两个修订物理status同步。指针Published不自动产生目标消费资格。

## 6｜统一运行状态、租约与未知回执对账（A18 W1施工增量）

### 6.1 三条状态并列

1. 用户任务产品层TaskReceipt按EXPERIENCE §9.3呈现DRAFT、AWAITING_USER_CONFIRMATION、QUEUED、RUNNING、WAITING_INPUT、BLOCKED、PARTIAL、COMPLETED、STOPPED、CANCELLED、FAILED、AUTHORIZATION_REVOKED。只有有权服务端持久回执可切状态；前端等待/重载/断网不代表任务终态。
2. ProductionRun使用现有物理status、current_stage、finished_at、metadata（不另造Run表或擅改枚举），真实专业阶段/控制状态与用户任务分开。Gate的PASS/HOLD/REJECT/REVOKED/UNASSESSED、候选成熟度和消费BLOCKED由各专业合同定义。未知执行`RECONCILIATION_REQUIRED`是控制面诊断和产品BLOCKED/WAITING_INPUT提示，不把未知强改为新的数据库终态。
3. 每个外部Tool的ExecutionReceipt与ToolLedger单操作独立。预算预占、实际调用、结算、回执与错误分别；未知结果保留原幂等键及预占，不盲目重复派发；将真实费用、估计和不可获证值分开标识。

### 6.2 ProductionRun活性与租约（仅RUNTIME_CONTROL，非授予新执行许可）

覆盖审计发现陈旧RUNNING的明确施工依据，以现有`control.production_runs.metadata.cloud_dispatch`承载受控、版本化逻辑租约，不把历史68条RUNNING猜成在跑或自动回填。既有 `createCloudControlPort` 与迁移20261223120000允许固定claim/hold/readTerminal、仅列级UPDATE(status,current_stage,finished_at,metadata)，保留该权利边界，不增INSERT/DELETE、任意SQL或新职责角色。补充的lease metadata与命令是在同一受控职责中冻结的设计增量，具体真实权限/事务/RLS负测及任何最小迁移均在正式工程授权后进行。

|逻辑项|定义与必须守卫|
|---|---|
|lease_identity|同Run的 `run_id`、冻结input_digest/intent/scope/generation、current_stage、execution_authorization_ref、authorized_executor_ref、attempt_id、单调递增 lease_epoch、claim_id/不可从客户端选择的nonce；由可信控制服务产生并在单事务claim时持久化。|
|时钟与参数|以数据库UTC事务时钟为唯一判断，运行健康初始技术参数 heartbeat_interval=30s、lease_window=120s；lease_until=min(server_now+120s,实际授权到期,该阶段Job合同deadline)。必须可在运维配置调整但仅限经审查规则版本；Registry未定义可执行Job/实际deadline或许可范围时预检HOLD，不生成授权或无限期租约。心跳不会延长独立授权/Job期限。|
|claim（现有端口扩展）|仍仅已预登记RUNNING、同scope/intent/generation/digest、同授权的合法未认领Run原子claim；增加上述lease字段和claim事件，失败回读状态，不生成第二Run。相同operation key/摘要只返回原实际claim或拒绝，不重复派发。|
|renew/heartbeat（新增固定内部职责，不开公开HTTP）|当前RUNNING、match(run_id/stage/attempt/lease_epoch/authorized_executor_ref)、未撤销有效执行授权、deadline未到、原lease未过期才允许原子更新last_heartbeat/lease_until；不接任意metadata patch，不接受前端时间，不改变业务输入/人工授权/Gate、不把心跳当实际进度或费用回执。|
|isAlive 与旧Run|RUNNING不是存活证明。具当前匹配lease且last heartbeat和deadline有效才呈运行中；无lease/旧记录显示UNKNOWN_LEGACY，已有lease过期显示STALE_RECONCILIATION_REQUIRED，含时间/责任及合法下一步；不得把旧68行按年龄批量标PASS/FAILED，亦不得盲改为新lease。|
|过期/撤权/未知|控制端拒绝原attempt的新Stage/新Tool写入及启动新付费调用。Worker/Stage提交、Ledger新预占、Checkpoint、正式产物/Receipt接收均核当前epoch/授权和精确输入；迟到已发生结果仅进入对账/审计用途，不自动成为可消费候选/Gate。中止旧epoch不表示真实外部调用已取消。|
|reconcile / hold|从独立渠道读取真实Stage/ToolReceipt与Checkpoint、预算结算、输入/资格/权利，确定已完成/未执行/不确定。若有可安全停止的权威结果，控端仅将合法RUNNING→HOLD并记finished_at、m5_terminal、stage、reason/receipt refs和风险事件；未知在控制面维持阻断标记，不虚报正常完成。已终态不由CloudControl复开。|
|resume / re-dispatch|仅在旧attempt确认无在途未知副作用、当前输入/Checkpoint/Gate/权利/预算/授权再验，且实际获准新attempt时经既有专业运行服务创建合法新执行attempt。逻辑关联原Root/Task/Run/前序Receipt，新的epoch、operation key和输入快照；不重复已结算工作，不通过CloudControl重开HOLD终态或绕过独立授权。|
|审计及管理|每次认领、失效、拒绝、心跳续约摘要、对账、恢复结果有时间、规则/lease版本、执行者、精确Run/Stage、因果关联和真实结果。高频心跳存最新metadata及必要事件摘要，完整关键状态变化走既有追加事件/Receipt。Admin/Studio只读安全摘要与责任，不开放配额/token/原始私密输入。|

**异常与验收：** 控制端角色只可固定命令，实际DB时间权威；同一Run并发claim仅一胜；重复相同key不二次执行；错误epoch/未知来源/撤权/超时/权限均拒写；心跳不续独立授权/Job期限；真实Provider迟到不重发、不伪造停止；旧无lease的RUNNING只读诊断及保留历史；对账后受控恢复精确Checkpoint并重核资格。隔离测试故障注入时不得有第二次费用、虚构终态或直接跨Root；真实生产只读对账、实际运行身份与部署环境必须在既有授权下独立验证。

## 7｜接口与错误统一约束

API_TOOL是HTTP/工具传输Owner；现有85 API与152 U07各自精确义务优先，不为每个UI按钮创建新Route。读取GET不能隐式修改发布/调度/任务；写入必须带可信Actor/精确对象、必要expected_version与idempotency_key；未知结果用原key查询实际Receipt。对同一操作同payload回真正原回执，不同payload/actor碰撞拒绝（409），不能用随机key重放未知写。
- 明确400非法字段、401 Session、403无权或按安全隐藏404、404精确对象不存在、409版本/幂等冲突、423前置HOLD、429预算/限流、503依赖/结果暂不可用；旧合法Wire按API_TOOL特定兼容裁决保持并迁移，不能统一返回200伪成功。
- 读取私有数据禁止跨主体缓存；主体/作用域/Revision/资格失效时清除当前私有状态，目标端重新授权。安全退化必须保留用户操作草稿及已证审计而不展示无权正文。部分完成逐项列明成功、失败、不适用和UNKNOWN。
- L6体验/回执、专业生产、Gate、治理决定及正式数据源各自独立。所有业务Truth和资格禁止客户端或Agent自赋值；真实调用不可仅凭UI消息/本地缓存冒充。

## 8｜部署、运维与验收整合

运维目标遵循`OPERATIONS_DEPLOYMENT.md`及SECURITY：Web serverless的普通Runtime连接采用既定transaction pooler目标（6543），DDL/备份/恢复走受控独立session/直连渠道，不将应用角色扩为DB Owner。实际运行连接角色/端口、服务部署源、权限版本、容量/外部Provider证据按授权以非秘密摘要核验，不读取或输出凭据；未核实的真实环境配置不能宣称已正确。
- 框架/代码/隔离CI/实际生产/Owner签收证据单列；主CI的规格列表不是浏览器执行，已有隔离HTTP/Chromium、生产分项窄证和同版代码可继承，不能填不同任务全链。
- 备份/迁移/恢复以事前快照、hash、实际角色、非破坏和可回滚为条件，失败先阻断受影响入口，恢复只允许仍有真实资格的旧路径，不复活撤权/覆盖新源历史；未经授权不执行。
- 验收至少具如下矩阵，按现行B3/U07/API/WP适用范围引用，不增加平行验收计划：

|验收域|实际最低可验证判据|阻断|
|---|---|---|
|身份/会话|匿名/失权/异主/多岗位具名授权/同人冲突逐动作；Owner身份不自动为Reviewer|错误/缺Grant拒绝且零不合法写/读|
|同Root委托与Agent|原始自然语言→明确澄清/边界/U0→同Task/真实工具/预算回执→来源接入与研究；重载未知回执只对账|未确认/失权/未知不重复提交或收费|
|事实及生产|合法来源/字节/权利→D00—D05精确各阶段独立G及源回执；精确保留下游资格|失败只回合法责任阶段；缺源/权利/独立Gate不得晋级|
|认知创作与交付|同一Project/Task/精确证据及作品修订贯穿U1/U2/U3/U4；可理解比较/修订/回退；作品实际质量单独评价|无作品不宣称质量，错版/不合格禁投稿|
|治理发布与消费|同一冻结提交及独立允许Reviewer→合法Operator发布→Pointer+目标consumer重新核验→WATCH实际媒体/依据/进度/撤权→获准Personal继续|未知权利/撤回/旧版拒绝、不拼异源作品|
|状态/异常|真实源回执、Lease/epoch/未知费对账、任务/职业/资格/发布状态分别；重复/并发/超时/恢复及历史不受损|任意假通过、第二真源/绕权、错误作用域均阻断|
|体验|六面/统一Host/R4适用对象/明确用户控制、清楚失败与Recovery，实测适用桌面/移动/200%/辅助技术；对应动作/接口正反Auth|无授权功能保持HOLD或DEFER，不把隔离/Demo测试冒产品验收|

**产品验收顺序和分母：** 现行PLAN/B3/STC-06唯一逐卡顺序不变；本设计及A18补齐不是工程准入/实际产品验收。最终真实普通member同一Project/Root/WorkRevision旅程分别判断任务完成、协作质量和实际作品质量；只有合法真实产物才评价作品，不能拼接另一历史测试作品。已有40 WP、40 Mapping、308能力、U07/API、既有回归用例直接复用，并按本版与后续A18各项真差额校准。

## 9｜版本继承与设计完成门

2026-12-02旧目标稿的六项模块、规则路由、持久化、失败恢复和KAD6知识真源不变量在本版 §§1—8完整承接。旧层级/代码代际和证据状态不改写为现行运行事实。W1确立共同施工级拓扑、主要对象权限、运行/Lease、错误和系统验收合同；W2—W5具体专业设计已在各自现有权威文件实改，W6于原308策略/40WP/19业务卡完成工程整改依据与验收依赖归位，A18最终独立结论及实际交接状态以唯一综合报告§12.16和CURRENT为准。真实政策/授权门、运行/产品验收未因设计准出解除。本卷不是第二套PLAN或跨专业重复权威。
