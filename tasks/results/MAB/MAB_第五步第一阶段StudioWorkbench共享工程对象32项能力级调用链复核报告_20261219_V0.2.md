# MAB第五步第一阶段｜StudioWorkbench共享工程对象32项能力级调用链复核

版本：V0.2  
日期：2026-12-19（UTC+8）  
审查分支：main  
审查代码基线HEAD：705a5edc357ade5c4abc284ef2aea5bd5bc42302  
审查范围：StudioWorkbench共享工程对象关联32项能力；只读代码与现有生产证据复核，不修改业务代码、数据库或部署。

## 1. 审查结论

本批将StudioWorkbench关联32项能力逐项映射到实际UI/API/Service/Repository/Schema路径，并区分真实调用、仅有API、仅有Service、数据层已存在但UI未接入、以及调用参数/表归属不一致。

| 状态 | 数量 | 含义 |
|---|---:|---|
| VERIFIED | 0 | 未发现同时满足UI调用、服务实现、数据归属、身份权限、事务/状态、失败恢复及生产证据的完整能力链 |
| PARTIAL | 25 | 存在真实代码或部分调用链，但验收条件、权限/数据边界、前端接入或生产验证仍不完整 |
| UNVERIFIED | 5 | 只有孤立API/Service、调用契约不匹配，或没有能力级实现证据 |
| HOLD | 2 | 正式交付资格/发布门禁链存在阻断，不能按可交付能力验收 |

**结论：StudioWorkbench 32项能力均不能据此签署完整生产验收。** 这不是说32项全部没有代码，而是按能力级完整链条验收，当前没有一项具备完整的生产闭环证据。

## 2. 32项能力级核验表

| 能力ID | 能力名称 | 实际工程落点与已观察证据 | 主要缺口 | 结论 |
|---|---|---|---|---|
| DLG-008 | 失败回到责任阶段 | StudioWorkbench继续操作调用research-tasks/{id}/resume；ResearchTask Service有HOLD、checkpoint、event及resume路径 | resume主要处理受限HOLD恢复；未证明按失败责任阶段回退、重放与恢复完整链 | PARTIAL |
| DLG-009 | 生产候选与正式成果分离 | research-task production路径与works/{id}/submissions正式提交路径分别存在；正式资格服务存在 | StudioWorkbench调用production链，但未调用submissions；正式成果发布与生产候选之间没有可验证的前端闭环；生产签名/资格仍受Gate限制 | HOLD |
| STD-003 | 五阶段旅程导航 | StudioWorkbench定义阶段导航并由UGates状态推导当前阶段 | 阶段状态仍有本地派生/界面状态成分；缺少完整持久化阶段收据及生产数据驱动验收 | PARTIAL |
| STD-004 | 单一中心视觉舞台 | StudioWorkbench有中心工作舞台、阶段内容和面板展示结构 | 视觉舞台没有贯通全部研究资产、权限信息、工作版本及正式交付数据；不能以页面存在替代能力闭环 | PARTIAL |
| STD-008 | 项目暂停/继续/停止 | UI已调用research-tasks/{id}/resume，后端有受限继续路径 | 继续不等于完整暂停/停止；没有完整的用户暂停、停止、恢复状态机及相应权限/收据 | PARTIAL |
| STD-I01 | 当前认识总览 | Research read Service/API存在；StudioWorkbench显示部分任务结果和阶段信息 | StudioWorkbench没有调用research-read；缺少持久化认识总览的完整用户读取路径 | PARTIAL |
| STD-I05 | 多种解释比较 | H1/H2生成A/B导演方案 | A/B叙事方案不等同于对历史解释、证据与反证的多解释比较；没有可验证的解释比较模型与决策记录 | UNVERIFIED |
| STD-C02 | 导演方案比较 | UI调用director-plans创建、select及panels API；A/B方案可生成并选择 | 比较依据、证据差异和Owner决策收据不完整；DirectorPlan正文与私有资格封套的配对关系未闭合 | PARTIAL |
| STD-C03 | H2导演判断 | studio-creation调用H1/H2/H3生成链；director-plans Service有受控生成与绑定检查 | H2输出仍受外部处理权利、来源快照、正文与私有资格封套配对及Gate读取边界影响 | PARTIAL |
| STD-C05 | 视觉叙事舞台 | UI调用media-candidates；Director Service有面板生成与媒资候选读取 | media-candidates返回HOLD；media-selection路由当前直接HOLD/503；没有可验证的权利绑定媒资选择闭环 | PARTIAL |
| STD-C14 | 作品与研究资产分离 | studio-asset-repository提供独立资产类别、私有资产读写和版本能力 | StudioWorkbench使用attachments路径，没有调用/api/studio/assets；研究资产与作品资产分离尚未贯通UI及正式版本引用 | PARTIAL |
| STD-C01 | 导演方案生成 | UI→director-plans API→createDirectorPlan Service的真实调用存在 | Service写public.director_plans正文；ensureStudioWorkQualification按同一plan_id读取正文并写studio.director_plans私有资格封套；生产public/studio现存行plan_id交集为0，且artifact_revision_for受RLS ON/0 Policy阻断。persist_private_director_plan没有应用调用路径，但当前应用采用ensureStudioWorkQualification直接写封套 | PARTIAL |
| STD-C07 | 作品结构编辑 | beat-order API及reorderBeats Service存在 | StudioWorkbench未调用beat-order或rewrite-beat；孤立API不能证明用户可完成作品结构编辑 | UNVERIFIED |
| STD-C11 | 版本保存 | 初始作品创建后UI调用revisions POST，传plan_id、expected_revision_no、operation_id；Service执行revision提交 | 手工编辑saveNewRevision路径传body_text，与API要求字段不一致；Service写publication.work_revisions正文，ensureStudioWorkQualification按同一revision_id创建studio.work_revisions资格/发布封套；生产revision_id交集为0且formal_revision_id 0/5非空，artifact_revision_for受RLS ON/0 Policy阻断 | PARTIAL |
| STD-D01 | 交付预检 | UGates及production blocker/preflight Service存在；正式submissions API存在 | UI派生Gate状态不等于服务端正式资格收据；UI未调用submissions；机器签名及生产Gate状态未形成完整生产证据 | HOLD |
| STD-002 | 项目上下文保持 | UI调用projects API；Project Service按会话和Owner上下文创建/读取项目 | projects表RLS及实际部署角色仍需在生产安全任务中核验；跨会话/跨工作面上下文连续性未完成端到端证明 | PARTIAL |
| STD-005 | 项目资料抽屉 | UI调用attachments API，能够读取项目附件 | 没有接入13类Studio Asset Repository；attachments不等于完整研究资料/作品资产抽屉 | PARTIAL |
| STD-B01 | 结构化委托 | research-tasks POST调用createResearchTask；Service持久化基础brief asset | UI请求主要传prompt/topic/project_id/idempotency_key；受众、范围、时间、成本等结构化字段不完整 | PARTIAL |
| STD-B02 | 委托澄清 | appendResearchMessage Service及messages API存在 | StudioWorkbench没有调用messages API；没有已验证的用户澄清—确认—任务版本链 | UNVERIFIED |
| STD-B03 | 来源与材料指定 | UI调用source-selection及source-acquisition；路由有会话/Owner访问检查和来源获取适配器 | 私有原始资料的权利、来源快照、逐请求授权及失败回退仍有缺口 | PARTIAL |
| STD-B04 | 成本与范围约束 | ResearchTask/Material Service有预算上限、材料成本和HOLD相关逻辑 | UI未提交用户定义的范围/成本约束；任务创建API未形成完整结构化约束传递 | PARTIAL |
| STD-B06 | 委托确认与启动 | research-tasks POST保存基础brief并创建任务 | 创建请求后进入任务执行路径；没有独立的委托确认版本/收据及确认前后状态边界 | PARTIAL |
| STD-R01 | 既有知识检索 | readStudioResearchProject及research-read API存在，Director生成可读取项目研究材料 | StudioWorkbench没有用户可用的research-read入口；项目内读取不等于既有知识库检索体验 | PARTIAL |
| STD-R10 | 研究观察与笔记 | Research read Service有私有阅读记录/笔记持久化能力 | UI没有调用research-read；观察笔记未形成可见、可编辑、可版本追溯的完整用户路径 | PARTIAL |
| STD-R12 | 研究资产分类查看 | Asset Repository支持13类资产及listAssets；assets GET API存在 | StudioWorkbench未调用/api/studio/assets；分类资产未进入真实资料抽屉 | PARTIAL |
| STD-R13 | 研究资料与权利查看 | Formal Qualification/Task Material Read有来源资格、rights与失败关闭检查 | 用户界面未完整呈现权利来源、用途、期限、撤销及失败原因；服务端检查不能替代可理解的权利视图 | PARTIAL |
| STD-R14 | 研究缺口识别 | Material Read及UGates可计算材料缺口、资格风险并形成HOLD | 未形成可持续维护的结构化Gap Register、责任对象、补证任务和关闭记录 | PARTIAL |
| STD-I09 | 认识方向选择 | UI调用selectDirectorPlan，可选择A/B方案并继续生成面板 | 这是叙事方案选择，不等于基于证据的认识方向决策；缺少独立决策收据 | PARTIAL |
| STD-C09 | 修改差异呈现 | UI请求GET /works/{id}/revisions；单条revision API存在 | revisions/route.ts仅导出POST，没有与UI匹配的列表GET；无法据此确认版本历史和差异视图可用 | UNVERIFIED |
| STD-C13 | 历史版本恢复 | restore API及forkWorkRevision Service存在 | UI发送revision_id；路由要求source_revision_id、expected_revision_no、operation_id；当前调用契约不匹配 | UNVERIFIED |
| STD-R15 | 研究暂停、继续和补证 | UI调用resume；服务端支持受限HOLD恢复；messages API及checkpoint/event存在 | UI未调用messages补证路径；resume不覆盖完整暂停/停止、追加材料、预算重算与失败回滚 | PARTIAL |
| STD-R16 | 研究成果保存 | Task创建保存brief asset、checkpoint/event；Asset Repository具备不可变资产与版本能力 | 研究成果没有通过Studio UI完整浏览、恢复、引用和下游复用；资产API未接入 | PARTIAL |

## 3. 共享工程对象聚合证据

### 3.1 UI与实际调用

StudioWorkbench当前代码SHA：68369dce2026a6d193e994c1450b97eb5f8b9007。

关键调用：
- 项目/任务：projects、research-tasks；
- 来源：source-selection、source-acquisition；
- 继续恢复：research-tasks/{id}/resume；
- 导演：director-plans、select、panels；
- 作品：media-candidates、revisions、restore；
- 项目附件：attachments；
- 生产候选：research-tasks/{id}/production。

在StudioWorkbench中未发现对以下路径的调用：
- /api/studio/research-tasks/{id}/messages；
- /api/studio/research-read；
- /api/studio/assets；
- /api/studio/works/{id}/beat-order；
- /api/studio/works/{id}/submissions；
- /api/studio/works/{id}/media-selection。

### 3.2 ResearchTask共享服务

- apps/web/lib/studio-research.ts：SHA f0cdf9f3537be2b035af1b469ffbae58a1333a29
- apps/web/app/api/studio/research-tasks/route.ts：SHA 3f525a7497bc1ac3ff3adea8deac8a291ae24311
- apps/web/app/api/studio/research-tasks/[id]/resume/route.ts：SHA 888a91a9211c00ef780db2b4dc89206d20c937a9
- apps/web/app/api/studio/research-tasks/[id]/messages/route.ts：SHA f819957deaecf0d95a1d51b65f948a7c112631d1

真实链路包括基础brief持久化、任务创建、checkpoint/event、HOLD及受限resume。messages API虽存在，但当前StudioWorkbench未调用。任务创建请求没有形成完整的结构化brief字段和独立确认收据。

### 3.3 DirectorPlan与WorkRevision双对象链路

- apps/web/lib/studio-director.ts：SHA 9255fb5db8b26596b04df3bdd04be5a323684db3
- apps/web/lib/studio-creation.ts：SHA 56e4c25b823d3b06aee24523db0831c1a4360091
- apps/web/lib/studio-formal-qualification.ts：SHA ea73ec13506f85a076c0ed4a31bf7d6dfd8ec3bf
- apps/web/app/api/studio/director-plans/route.ts：SHA 0068479978294530389c254bfa7271abdef87f35
- apps/web/app/api/studio/director-plans/[id]/select/route.ts：SHA 02551f77467466d0ee0797e1e4d0f7fbd8115f09
- apps/web/app/api/studio/director-plans/[id]/panels/route.ts：SHA c616d45346647bba013314d1ae73a74abd7327ab

**先明确设计语义：这不是要求合并成单表。** KALC §19.1及后续Migration定义了正文对象与私有资格/发布封套分离：public.director_plans是正式DirectorPlan正文权威，studio.director_plans承载私有资格/引用封套；publication.work_revisions是作品正文权威，studio.work_revisions承载私有资格/发布封套。

当前代码路径：
1. createDirectorPlan写入public.director_plans正文；
2. ensureStudioWorkQualification读取public.director_plans，并按同一plan_id幂等创建studio.director_plans封套；
3. commitWorkRevision写入publication.work_revisions正文；
4. ensureStudioWorkQualification读取publication.work_revisions，并按同一revision_id创建studio.work_revisions封套，同时写入formal_revision_id；
5. control.artifact_revision_for负责从正文对象解析artifact revision；资格链随后执行Plan/Work G5。

当前真正的生产缺口不是“两个表应合并”，而是预期配对关系没有形成：生产public.director_plans 21行、studio.director_plans 3行，plan_id交集0；publication.work_revisions 26行、studio.work_revisions 5行，revision_id交集0，studio formal_revision_id 0/5非空。生产public.director_plans为RLS ON/0 Policy，Gate Authority虽有SELECT GRANT，但抽样plan_id的artifact_revision_for实际返回NULL，导致ensureStudioWorkQualification在Plan G5前失败关闭，不能完成后续Work封套配对。

已检查的应用代码没有调用studio.persist_private_director_plan或studio.persist_private_work_revision；当前资格路径通过ensureStudioWorkQualification直接写studio封套。两个SECURITY DEFINER函数的Owner/ACL/Actor边界另有生产权限风险，不能因其存在而默认接通，也不能把“没有调用该函数”误判为没有封套写入路径。

这是STD-C01、STD-C02、STD-C03、STD-C11、STD-D01及DLG-009的共同资格链问题；应按同一双对象链聚合审查，不应拆成多个文件重复审查。

### 3.4 版本、结构与正式提交

- revisions API：SHA 2d52f4f321306aba0dc551bb84f5ecc8c5f84a31，仅POST；
- restore API：SHA 6e89f402b9bd97db463806a1b101b1938bffdd0a；
- beat-order API：SHA a4e90da3f12274c4a8259fb5636b1015b505372e；
- submissions API：SHA fe9d3e3b412e0415b5f2406a7410a499ed2f80d9。

StudioWorkbench初始revision提交路径存在，但手工保存和恢复路径参数不匹配；版本历史列表GET缺失；beat-order与submissions路由没有从当前StudioWorkbench找到调用路径。

### 3.5 资产、阅读与权利

- apps/web/lib/studio-assets.ts：SHA 9e8d3378554833c881e1e4f5e31cc275a0b2e937；
- packages/data-access/src/studio-asset-repository.mjs：SHA ba22cff59f0da30ebebe5cf904586230bcbdc65b；
- apps/web/lib/studio-research-read.ts：SHA e1fa8bdf23076e275fff129212e2561fb200581c；
- apps/web/lib/studio-task-material-read.ts：SHA 3d5491dfad88c26ed5c4565e58ef7cea8a7a2a4b；
- apps/web/app/api/studio/assets/route.ts：SHA 3e2720d3648262b4fb322f1cfd5ffd7c409220b8；
- apps/web/app/api/studio/research-read/route.ts：SHA eced1a98e9b53e3d9787fe58fb59cbcd9d75d444；
- apps/web/app/api/studio/research-tasks/[id]/source-selection/route.ts：SHA 5492cf19038b3b5a618d5d7365c1377749fa3685。

Asset Repository及research-read Service并非虚构或Mock，但当前StudioWorkbench没有接入assets/research-read API，仍通过attachments显示项目附件。服务端资格与权利检查也没有形成完整的用户可见权利视图。

### 3.6 Gate与生产候选

- apps/web/lib/studio-formal-qualification.ts：SHA ea73ec13506f85a076c0ed4a31bf7d6dfd8ec3bf；
- apps/web/lib/studio-production.ts：SHA bffb536b00e9da46b32dd3fd44c30984cdf4f87f；
- apps/web/lib/studio-ugates.ts：SHA de9446ae0fbf045981122188c72015a0016f0131；
- media-candidates API：SHA a0271bf0e9b57cd2019f4c0e79bcfa72b1c933d6；
- media-selection API：SHA 089e35df72526e89f3212539570cade242a31073；
- submissions API：SHA fe9d3e3b412e0415b5f2406a7410a499ed2f80d9。

UGates、资格计算、production blocker和正式提交Service存在，但UI阶段状态不能替代服务端Gate收据；media-selection当前HOLD；submissions没有从StudioWorkbench调用。正式发布资格不能判定PASS。

## 4. 对第一阶段的影响

本批形成以下确定性工程整改/HOLD，不直接修改代码或数据库：

1. DirectorPlan正文/私有资格封套的双对象分工已经由KALC §19.1及后续Migration定义，不得要求合并成单表。STC-06需要闭合的是public正文可被Gate读取的RLS/Policy、同一plan_id配对、Gate Authority最小读取权、Actor/Owner边界及跨步骤失败恢复。
2. WorkRevision正文/私有资格封套同样是有意分层，不得合并。STC-06需要闭合同一revision_id与formal_revision_id配对、artifact_revision_for读取、事务/幂等/失败恢复；当前生产0/5 formal_revision_id及零交集是实际证据缺口。
3. studio.persist_private_director_plan和studio.persist_private_work_revision没有当前应用调用路径；但ensureStudioWorkQualification存在直接写studio封套路径。不得把未调用函数等同于没有封套写入能力，也不得在未解决SECURITY DEFINER函数ACL与Actor/Owner绑定前擅自接通。
4. StudioWorkbench版本历史GET缺失、手工保存字段不匹配、恢复参数不匹配；不能按API存在判定可用。
5. beat-order、messages、assets、research-read、submissions等API没有当前StudioWorkbench调用路径；应逐项决定是否为该能力的正式入口，而非默认已接入。
6. media-selection当前HOLD；媒资权利与revision绑定没有生产闭环。
7. 项目/资产数据访问仍需结合生产连接角色、GRANT、RLS及migration ledger继续审查；本报告不据代码推断匿名可读，也不据Policy定义推断已生效。

## 5. 后续任务与边界

- StudioWorkbench 32项能力级调用链本批已逐项分类，但尚未达到第一阶段独立验收PASS。
- 下一步按PLAN顺序继续生产数据库安全边界和迁移账本/实际Schema对账的剩余证据；不得重复已完成的首批调用链。
- 其后继续其他共享工程对象，仍按共享文件聚合方式审查。
- 11领域映射精度及批次顺序/策略总表一致性复核继续保留为未闭合任务。
- 业务代码修改、生产数据库写操作、部署和第二阶段施工均未执行。实际整改必须回归STC-06既有施工体系，并另行授权。

**本报告是StudioWorkbench 32项能力的能力级证据审查结果，不是第一阶段收口签认，也不是第二阶段施工授权。**
