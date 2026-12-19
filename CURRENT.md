# CURRENT｜墨痕 2.0 当前工程状态

代码/生产只读核验基线HEAD：`1f8781bac4e8c76080c82ecc1edc84a3b5e0a0a7`；GitHub main HEAD（本次CURRENT镜像写入前核验）：`06aa6fae77eb6049c250bc11982f7fb52b67f05e`。本文件是状态镜像，不定义施工顺序或授权。  
更新时间：2026-12-19（UTC+8）

## 当前权威状态（PLAN V6.15）

- **唯一施工计划：** `tasks/implementation/MAB/PLAN.md` V6.15；分类与验收从属标准：`tasks/implementation/MAB/MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD.md` V0.8。
- **当前执行主线：** MAB第五步第一阶段CP-1至CP-5关闭成果已形成；当前仅等待Owner一次性签认和STC-06既有管理入口登记正式任务号。MAB整体仍服务STC-06，不建立平行施工队列。
- **阶段门结论：** 第一阶段四步骤执行记录COMPLETE；独立验收HOLD（Owner裁决/风险接受尚未签认）；第一阶段正式收口HOLD；第二阶段准入NOT_READY；实际施工授权NOT_GRANTED。
- **唯一308项策略表：** `tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，当前Blob SHA `aaddee7f0759393e9a3494e9bf9598d5fc4f8607`。该表仍是唯一能力状态权威，不建立第二套能力状态总表。
- **当前衔接矩阵：** `tasks/results/MAB/MAB_第五步第一阶段独立验收_308项能力第二阶段施工衔接矩阵_20261219_V0.8.csv`，Blob SHA `f082542c269de97489dd690a021865d866ec5b80`。V0.7保留历史。
- **当前Mapping：** B3 V1.42 §6.1唯一母集40项；H-17/H-18为非Mapping的B3/HOLD引用。当前直接Mapping ID集合28项、第四步历史直接Mapping ID集合15项、并集34项；仍无当前/历史能力级直接边的6项为G-06、H-02、M5-02、P-01、X-03、X-04。当前能力级关系由原69项收敛并扩展为71项，其中69项已验证、2项仍无直接边（EXP-017、XWK-007）；原4项PARTIAL已区分直接边与上下文依赖并收敛。新增直接边P-02→PER-002、W-04→WAT-020。第四步历史60项均保留已验证直接边；21项历史独有关系均已验证，STD-007/STD-009的S-01仅为UI/流程依赖。策略表文本中131项能力引用37个有效Mapping ID，M5-02/P-01/X-03未在策略字段出现；文本引用不等于直接Mapping边。详见Mapping V0.2收敛报告。
- **87项B3当前复核：** 18项当前第5类设计依据完整、16项第4类证据足以支持A线判断、53项第6/7类继续C线证据受限。不重做87项或16项全量核查；实际设计补充留待第二阶段A线。
- **分类基线：** 七类36/3/0/42/174/15/38，A/B/C=45/174/53，继承36；尚待Owner签认。STD-C07、STD-D01、STD-D07继续HOLD。
- **步骤1.4顺序：** 8处相邻批次顺序差异中两处有明确回补记录，六处缺少充分依赖重排说明；ADM-004/006路径补证晚于步骤1.4，等待Owner接受偏差或要求定点重核。
- **共享工程落点：** 142个不同路径引用中78个共享、64个单项；78/78路径存在性已确认。CP-3 V0.2已对78路径完成能力ID与真实代码行为/API/Service/Repository/Schema/权限/专业责任的定点追溯，状态CLOSED_WITH_LIMITATIONS；未证字段NOT_VERIFIED、未运行测试NOT_RUN；STC-06正式任务号由既有入口分配。StudioWorkbench由32项能力共同引用；V0.2报告已逐项审查32项能力：0项VERIFIED、25项PARTIAL、5项UNVERIFIED、2项HOLD。确认messages/assets/research-read/submissions等API未由StudioWorkbench调用，版本历史GET缺失、保存/恢复参数错位、media-selection HOLD。13类资产Repository及GET/POST API真实存在，但StudioWorkbench不调用/api/studio/assets，资产抽屉未接线。DirectorPlan/WorkRevision正文与私有资格封套是KALC/后续Migration定义的既定双对象设计；当前生产配对关系未形成，artifact_revision_for受RLS ON/0 Policy阻断，不能将两类表要求合并。U0—U4用户关口真实存在但持久化程度不一：U0有ResearchTask/brief，U1仅前端状态，U2写入可变public.director_plans.selected，U3有publication WorkRevision但确认状态仅前端，U4有formal Submission Snapshot；ResearchTask创建/status/resume API存在，ResearchEvent GET API存在但StudioWorkbench不接入事件时间线；没有独立暂停/停止入口，U0以自由文本委托确认为主，结构化交付字段仍需单独验收。WorkRevision编辑/恢复接口契约错位，Live历史读取未接通。32项能力的STC责任、Schema及验收闭环仍未完成。
- **DirectorPlan/WorkRevision关系：** public.director_plans 21行、studio.director_plans 3行，plan_id交集0；按KALC §19.1及main后续Migration 20261123130000，public.director_plans为正式正文权威、studio.director_plans为私有资格/引用封套。artifact_revision_for映射public符合后续设计，但Gate Authority虽有SELECT GRANT，public表RLS ON/0 Policy导致抽样plan_id的artifact_revision_for均返回NULL，资格链停在Plan G5之前。当前应用写public正文，投稿资格路径另写studio封套；生产21+3行零交集。persist_private_director_plan与persist_private_work_revision均为postgres Owner、SECURITY DEFINER、生产ACL NULL；mohen_gate_signer_m5_machine与mohen_d01_attestor_login具studio Schema USAGE及函数EXECUTE，超出仅app_runtime可执行的Migration意图；函数内部未绑定调用者Actor/Project Owner，当前应用未调用，不得接通。当前应用commitWorkRevision写publication.work_revisions，资格路径再写studio.work_revisions；生产publication 26行、studio 5行、revision_id交集0、studio formal_revision_id 0/5非空。formalSubmit调用persist_private_submission_snapshot；admin decision Route只调用publishWork，formalDecide无当前API/Service调用点，真实UI运营决策链缺失。另5条submission_snapshot、5条EditorialDecision、3条PUBLIC publication_snapshot中，5条快照publication_eligible均false、3条PUBLIC快照均无published_pointer关联；记录与无隔离保护脚本fixture精确匹配，不能作为真实UI/当前WATCH消费PASS。上述函数权限、Actor/Owner边界、Gate Authority RLS Policy、双层对象关系、正式运营链及生产记录来源均保持HOLD。
- **生产RLS/权限：** 11张目标业务表RLS均OFF（9张有Policy定义但不生效、2张无Policy）。anon/authenticated/service_role/mohen_app_runtime对这11表无直接CRUD；mohen_gate_authority对control.artifact_content_columns、publication.work_revisions、studio.work_revisions有SELECT，并对control.consumption_blocks拥有DELETE/INSERT/REFERENCES/SELECT/TRIGGER/TRUNCATE/UPDATE七项权限且均带GRANT OPTION。另public.director_plans、public.explore_sessions、public.watch_sessions为RLS ON/0 Policy，anon/authenticated/service_role均有广泛表级GRANT；anon/authenticated仍受RLS约束，service_role有BYPASSRLS。Gate Authority对public.director_plans虽有SELECT GRANT，但RLS无Policy使control.artifact_revision_for实际返回NULL。不得把GRANT等同于行可读，也不得把Policy定义等同于生效。
- **运行时数据库身份（2026-12-19最新只读快照）：** mohen_m5_worker_login为LOGIN/NOBYPASSRLS/NOINHERIT，可SET ROLE mohen_app_runtime与mohen_private_worker；mohen_d01_attestor_login为LOGIN/NOBYPASSRLS，可SET ROLE mohen_gate_signer_m5_machine，后者可SET ROLE mohen_gate_signer；业务角色均NOBYPASSRLS。最近24小时Postgres日志只观察到postgres/mgmt-api SELECT与supabase_admin记录；pg_stat_activity未观察到墨痕应用LOGIN角色会话。Vercel实际DATABASE_URL上游登录身份仍NOT_VERIFIED，不能由角色定义或环境变量名推断。
- **Migration目录与生产ledger：** main有84个带版本号Migration SQL文件，生产ledger 50条，精确版本匹配19项；65个main文件无同版本登记、31个ledger版本在当前main无同版本文件。65项中58项早于ledger最新登记20261209140000、7项晚于该版本，其中5项文件名带dev/test语义；不能直接判定65项全部未执行。重点M5版本20261114120000/14150000/14180000/14190000/20261123120000/23130000/20261210150000均未登记但生产存在部分对象/效果。必须逐项区分未执行、已执行未登记、被后续版本替代、历史文件缺失、开发/测试专用或其他。详见Migration目录与生产账本全量对账报告V0.1；DB Owner追溯执行来源，禁止盲目重跑/补登记。
- **第三步11领域：** P03自身16项仍为范围级引用（其中7项另有P06/P07精确引用）；P04/P05/P11无可验证精确能力ID；P08/P10存在跨文件范围冲突；P09仅摘要级关联，68条RUNNING为候选Supabase观测，Vercel生产应用DB映射未证。原生产状态、HOLD及G0—G5专业Gate限制不变。
- **Owner/专业待决：** 三项分类/主线冲突、ADM-004/006顺序偏差、六处批次顺序说明、DirectorPlan正文与studio私有资格封套的配对关系及Gate读取、Gate Authority读取public正文的RLS Policy、persist_private_director_plan/persist_private_work_revision的EXECUTE最小权限与Actor/Owner边界、Gate Authority对consumption_blocks七项含GRANT OPTION的权限范围、Producer/Runtime/Attestor连接池与角色切换合同、Vercel实际数据库身份、publication_eligible是否为强制发布Gate、3条PUBLIC快照缺少指针的历史原因、65个main未登记Migration与31个ledger-only版本的全量历史对账、无隔离保护脚本和第一阶段正式收口签认。Mapping剩余6项无直接边按证据保持，不需要Owner替代技术判断；如需改变其Mapping责任范围，再另行提出设计决策。清单V0.7见下方索引。
- **CP关闭状态：** CP-1 READY_FOR_OWNER_REVIEW（D1—D6待Owner）；CP-2 CLOSED_WITH_LIMITATIONS；CP-3 CLOSED_WITH_LIMITATIONS；CP-4 CLOSED_WITH_LIMITATIONS；CP-5 READY_FOR_STC06_INTAKE_WITH_LIMITATIONS。
- **下一正式任务：** Owner审阅CP-1 D1—D6一次性决策包并完成第一阶段正式签认；STC-06既有管理入口登记G1—G7正式任务号。签认/登记前不开始第二阶段施工。不得重启308项、121项路径、87项B3、Mapping母集、Studio32项调用链、78项路径存在性或七个重点Migration的泛化审查；仅在新原始证据/Owner专项授权到位时增量处理NOT_VERIFIED/SOURCE_UNRESOLVED。

- **11领域矩阵V0.8字段回读增量：** 对308行CSV按四个字段重新提取精确ID/范围级/跨文件冲突/摘要级引用。P01/P02各6项精确ID；P03为16项范围级、0项精确ID（WAT-001—012、STD-D07/D08、XWK-008/009）；P04/P05/P11四字段均无能力ID引用；P06 14项精确ID；P07 14项精确ID；P08 11项跨文件冲突（KNO-001—007、KNO-021/025、STD-007/009）；P09仅2项摘要级（KNO-007/021）；P10 6项跨文件冲突（KNO-011/020/021/022/023/025）。这项回读没有把范围/摘要升级为精确ID，也没有更改308矩阵；作为CP-2影响清单依据。

### 当前有效报告索引
- **第一阶段正式收口验收报告V1.0：** `tasks/results/MAB/MAB_第五步第一阶段正式收口验收报告_20261219_V1.0.md`（执行记录COMPLETE；独立验收HOLD；第一阶段HOLD；第二阶段NOT_READY；实际授权NOT_GRANTED）。
- **CP-1至CP-5最终状态：** CP-1 Owner待决；CP-2/CP-3/CP-4 CLOSED_WITH_LIMITATIONS；CP-5 READY_FOR_STC06_INTAKE_WITH_LIMITATIONS。详见CP-1决策包、CP-2/3/4关闭报告及CP-5 V1.0输入报告。
- **CP-3 78共享路径最终关闭：** `tasks/results/MAB/MAB_第五步第一阶段CP-3_78个共享工程落点STC承接链最终关闭报告_20261219_V0.2.md`；61路径源码补证V0.2；未证字段NOT_VERIFIED、未运行测试NOT_RUN，STC-06任务号由既有入口分配。
- **CP-4生产只读补证：** `tasks/results/MAB/MAB_第五步第一阶段CP-4_生产角色与近24小时连接日志只读补充报告_20261219_V0.2.md`；实际Vercel运行身份NOT_VERIFIED，七个Migration历史来源SOURCE_UNRESOLVED。
- **第二阶段准入核对表V1.0：** `tasks/results/MAB/MAB_第五步第二阶段启动准入核对表_20261219_V1.0.md`；NOT_READY。
- **Owner最终签认清单V1.0：** `tasks/results/MAB/MAB_第五步第一阶段Owner最终签认清单_20261219_V1.0.md`；D1—D6及阶段签认均PENDING。
- **CP-5首批STC-06输入V1.0：** `tasks/results/MAB/MAB_第五步第一阶段CP-5_第二阶段首批STC06施工输入与阶段门核对报告_20261219_V1.0.md`；G1—G7可提交既有STC-06管理入口登记，不代表任务已创建或可开工。

- Owner待决事项清单当前版V1.0：`tasks/results/MAB/MAB_第五步第一阶段Owner待决事项清单_20261219_V1.0.md`；V0.9及更早版本保留历史。
- 第一阶段最终阶段门收口核对：`tasks/results/MAB/MAB_第五步第一阶段最终阶段门收口核对报告_20261219_V0.4.md`（执行记录COMPLETE；独立验收PARTIAL；整体HOLD；第二阶段NOT_READY；剩余严格限定CP-1至CP-5）。
- 七个重点M5 Migration生产差异定点归因：`tasks/results/MAB/MAB_第五步第一阶段七个重点M5Migration生产差异定点归因报告_20261219_V0.1.md`（7/7未登记；RLS/Policy/GRANT/函数ACL与对象关系差异已逐项回读；来源待DB Owner，不补登记、不重跑）。
- Owner待决事项清单当前版V0.8：`tasks/results/MAB/MAB_第五步第一阶段Owner待决事项清单_20261219_V1.0.md`；V0.7保留历史。
- Vercel生产部署源包凭据文件包含风险定点复核：`tasks/results/MAB/MAB_第五步第一阶段Vercel生产部署源包凭据文件包含风险定点复核报告_20261219_V0.1.md`（READY/CLI部署源树至少52个`.secrets/`文件路径及`.env`；未读取内容；公开可访问性未证）。
- 数据库连接工厂与Vercel环境变量静态链定点复核：`tasks/results/MAB/MAB_第五步第一阶段数据库连接工厂与Vercel环境变量静态链定点复核报告_20261219_V0.1.md`（通用Node PG路径读取DATABASE_URL；项目级production清单未见该变量；实际部署身份仍NOT_VERIFIED）。
- Vercel部署环境变量与Supabase生产连接身份增量复核：`tasks/results/MAB/MAB_第五步第一阶段Vercel部署环境变量与Supabase生产连接身份增量复核报告_20261219_V0.1.md`（本轮只读增量；Vercel实际登录角色仍NOT_VERIFIED）。
- 第一阶段独立验收与第二阶段准入综合报告（阶段性基线）：`tasks/results/MAB/MAB_第五步第一阶段独立验收与第二阶段启动准入审查报告_20261219_V0.2.md`
- 本轮收尾与准入复核报告：`tasks/results/MAB/MAB_第五步第一阶段收尾与第二阶段准入复核报告_20261219_V0.3.md`
- 第三步11领域交接精度定点复核：`tasks/results/MAB/MAB_第五步第一阶段Mapping母集口径与11领域交接精度定点复核报告_20261219_V0.1.md`（仅作为11领域精度证据；Mapping状态以V0.2为准）。
- 当前Mapping母集与直接边收敛报告：`tasks/results/MAB/MAB_40项MappingV1.39至B3V1.42增量与308能力关系独立复核报告_20261219_V0.2.md`。
- 当前69项/历史60项Mapping V0.3与定点收敛V0.1作为历史基线保留。
- Mapping报告策略表Blob SHA勘误：`tasks/results/MAB/MAB_当前69项B3Mapping与第四步历史60项Mapping关系独立复核报告_20261219_V0.3勘误.md`
- Studio共享工程对象首批调用链与生产RLS复核：`tasks/results/MAB/MAB_第五步第一阶段剩余证据缺口_Studio共享工程对象首批调用链与生产RLS复核报告_20261219_V0.1.md`
- StudioWorkbench 32项能力级调用链复核（当前）：`tasks/results/MAB/MAB_第五步第一阶段StudioWorkbench共享工程对象32项能力级调用链复核报告_20261219_V0.2.md`；V0.1首批报告保留历史。
- Studio正式资格链调用路径与生产Gate阻断：`tasks/results/MAB/MAB_第五步第一阶段Studio正式资格链调用路径与生产Gate阻断定点复核报告_20261219_V0.1.md`
- ST08/ST09生产数据与历史脚本来源核验：`tasks/results/MAB/MAB_第五步第一阶段ST08_ST09生产数据与历史脚本来源定点核验报告_20261219_V0.1.md`
- Studio共享工程对象报告SHA/DirectorPlan Gate Grant差异勘误：`tasks/results/MAB/MAB_第五步第一阶段剩余证据缺口_Studio共享工程对象首批调用链与生产RLS复核报告_20261219_V0.1勘误.md`
- Studio私有持久化函数权限与Gate资格阻断增量复核：`tasks/results/MAB/MAB_第五步第一阶段Studio私有持久化函数权限与Gate资格阻断增量复核报告_20261219_V0.1.md`。
- Studio私有持久化函数ACL与Migration设计差异追加：`tasks/results/MAB/MAB_第五步第一阶段Studio私有持久化函数ACL与Migration设计差异追加报告_20261219_V0.1.md`。
- Studio资产Repository与API接线边界定点复核：`tasks/results/MAB/MAB_第五步第一阶段Studio资产Repository与API接线边界定点复核报告_20261219_V0.1.md`。
- Studio ResearchTask/U0/事件时间线与暂停停止边界定点复核：`tasks/results/MAB/MAB_第五步第一阶段StudioResearchTask_U0事件时间线与暂停停止边界定点复核报告_20261219_V0.1.md`。
- StudioWorkbench V0.1首批报告及其勘误作为历史记录保留；32项能力当前逐项结论以V0.2报告为准。
- Studio U0—U4用户决策持久化与回执边界复核：`tasks/results/MAB/MAB_第五步第一阶段Studio_U0至U4用户决策持久化与回执边界复核报告_20261219_V0.1.md`。U1仅前端状态、U2为可变Plan字段、U3修订持久化但确认状态仅前端、U4有正式Submission Snapshot。
- Supabase生产Migration目录与账本全量对账：`tasks/results/MAB/MAB_第五步第一阶段Supabase生产Migration目录与账本全量对账报告_20261219_V0.1.md`。
- Mapping母集口径与11领域精度报告V0.1勘误：`tasks/results/MAB/MAB_第五步第一阶段Mapping母集口径与11领域交接精度定点复核报告_20261219_V0.1勘误.md`。
- Owner待决事项：`tasks/results/MAB/MAB_第五步第一阶段Owner待决事项清单_20261219_V0.8.md`。
- A/B/C准备报告数字勘误：`tasks/results/MAB/MAB_第五步第二阶段ABC施工范围与STC06任务映射准备报告_20261219_V0.1勘误.md`

## 不可变设计与工程基线

- B3唯一施工图册当前正文V1.42，Blob SHA `7a82f6410396a44193484311eafc095c3b4c95ee`；B3阶段B五项工作已正式收口，不开展无触发的整体重审或一般性优化。
- M0—M8仍是唯一建设主线；PDW为M5准出前专项；MAB第五步归属PDW阶段C/STC-06，不构成独立建设阶段。
- 308项能力分类、来源、工程与生产状态分别继承其正式矩阵/策略表/批次报告；准入核验不等于实际施工完成、集成通过、生产PASS或Owner验收。

## 必须持续保留的证据限制

- MAB第三步生产真实运行证据审计仍为`NOT_READY / STOPPED_NOT_READY_CURRENT_SOURCE_SET_EXHAUSTED`；86项中40 PASS（仅原观察范围）、41 NOT_VERIFIED、5 HOLD。
- 85项历史触发均为`NOT_VERIFIED`；229项G类关系均保持`G_HOLD`，解除0；79项关系仍按原B9/C10/D13/E47及其既有范围/关系限制处理。
- ADM-022一般OwnerDecision与ADM-004 OwnerReleaseConfirmation保持不同业务记录；治理动作账本不得冒充Owner决定。
- ADM-032风险详情仅准入只读聚合和既有责任源路由；不自动解阻、不新增风险决策Schema。
- E2E未取得的项目继续保持`NOT_VERIFIED`或原状态；未运行的测试不得标记PASS。

## Owner与专项权限边界

- Owner产品决策MAB-OWNER-PD-20261216-01及Position—Authority—Account三层治理机制继续有效；项目级外部Reviewer门槛已取消，但G0—G5专业Gate及其独立Reviewer职责不变。
- 第五步总体授权不自动授予数据库、Migration、RLS/GRANT、Storage、生产数据、Runtime、Provider、费用或部署操作权限；相关动作须有对应专项授权。
- 不修改B3、MHKA、已签收PDW成果或生产配置来绕过当前证据限制；不解除HOLD、DEFER、NOT_VERIFIED、NOT_RUN或G-HOLD，除非取得对应新证据和授权。


## 历史状态快照｜MAB第五步第一阶段独立验收与第二阶段衔接审查（V0.1，已由顶部V6.02状态取代）

- 当前结论：第一阶段步骤1.1—1.4执行记录308/308完成；独立验收HOLD；第二阶段启动NOT_READY。该结论不构成第二阶段施工授权。
- 已新增报告：`tasks/results/MAB/MAB_第五步第一阶段独立验收报告_20261219_V0.1.md`、`tasks/results/MAB/MAB_308项能力全景分类与工程架构分析报告_20261219_V0.1.md`、`tasks/results/MAB/MAB_第二阶段施工衔接矩阵说明_20261219_V0.1.md`、`tasks/results/MAB/MAB_第二阶段启动条件与施工组织建议_20261219_V0.1.md`。
- 已新增308项矩阵：`tasks/results/MAB/MAB_第五步第一阶段独立验收_308项能力第二阶段施工衔接矩阵_20261219_V0.1.csv`（308行）。矩阵保留原始字段，不替代唯一策略总表。
- 独立检查发现17项FE_status字段语义错误；STD-C07/STD-D01/STD-D07分类与主线冲突；ADM-004/006路径补充晚于步骤1.4启动的顺序偏差；XWK-016曾漏项后补；XWK-005仍保持路径HOLD。
- 策略表当前分类逐行实算36/3/0/42/174/15/38，A/B/C=45/174/53、继承36。CURRENT旧统计173/39已纠正；PLAN V6.00已同步当前策略表逐行统计，并保留其待独立验收纠正和Owner确认的状态。
- 第三步NOT_READY、86/85/79/229、11领域E00、E2E NOT_VERIFIED等限制全部保持；本轮未执行生产查询、代码/Schema/DB/Migration/RLS/GRANT/Runtime/部署修改。
- 下一步：继续完成17项FE状态原始证据追溯、分类/主线冲突定点核验、308项B3/Mapping/当前main调用链复核；完成后再提交最终独立验收结论，等待Owner决定。
- B3专项追溯报告：`tasks/results/MAB/MAB_308项能力B3稳定条款与Mapping关系独立追溯报告_20261219_V0.1.md`；17项FE状态纠错映射：`tasks/results/MAB/MAB_308项策略总表17项FE状态字段语义异常独立追溯与纠错建议_20261219_V0.1.md`。
- 308项衔接矩阵已升级为V0.2：`tasks/results/MAB/MAB_第五步第一阶段独立验收_308项能力第二阶段施工衔接矩阵_20261219_V0.2.csv`；V0.2纳入第二步原始FE/BE/DATA/E2E交叉值、第四步B3审查/Mapping历史字段和B3 V1.42当前Mapping引用。V0.1保留为历史初版。
- B3专项审查发现：第四步矩阵仍有87项B3条款审查状态未完成；历史Mapping为60项已建立/248项未建立可验证关系；B3 V1.42当前字段另有65项能力明确引用Mapping ID。三组数字属于不同时间点/口径，需逐项对齐。
- 17项FE_status字段已按第二步原始矩阵V5.04同ID原始值纠错并写回唯一V0.2策略总表；原误置设计说明保留于对应FE_evidence审计附记。修复后308行/308唯一ID/39列，非法FE状态0项；修复提交3552e4976bb7c983dedf1cfeea34dcbde413f939。详见批次01报告。

- 第三步原始矩阵复核：86项=40 PASS/41 NOT_VERIFIED/5 HOLD；85项历史触发=85/85待核实；79项关系=B9 9/C10 10/D13 13/E47 47；229项G类=229/229 G_HOLD、解除0；308×11领域矩阵3388格=直接65/间接63/跨域44/无依赖0/待核实3216。第三步NOT_READY/STOPPED_NOT_READY_CURRENT_SOURCE_SET_EXHAUSTED，不重复同源搜索；仅新证据增量重开。
- 229 G_HOLD与86项交集43、与85项交集68、与79项交集0；这些是交叉维度，不得直接相加成独立任务数。

- 第三步11领域生产证据交接独立复核：`tasks/results/MAB/MAB_第三步11领域生产证据到308能力ID交接独立复核报告_20261219_V0.1.md`。11/11领域审查记录完成，但P03/P04/P05/P08/P09/P10/P11交接精度存在FAIL级问题；P04/P05占位符不能映射为真实能力ID，P08/P10存在跨文件范围冲突，P09不能把68条RUNNING自动归入KNO-007/021，P11未给完整ID清单。
- 308项衔接矩阵升级V0.3：`tasks/results/MAB/MAB_第五步第一阶段独立验收_308项能力第二阶段施工衔接矩阵_20261219_V0.3.csv`，增加第三步11领域精确ID/范围级/冲突/摘要引用字段。V0.2保留历史。

- 步骤1.2代码路径报告独立核验：13份有效批次报告覆盖121个能力ID，共287条路径/Blob SHA记录；277条SHA匹配当前main，9条SHA不匹配（全部在第十一批），另1条路径拼写错误（第十二批XWK-012）。9个文件本身存在且本轮已重读；4处行号锚点超出文件实际长度。纠错报告：`tasks/results/MAB/MAB_步骤1.2_121项代码路径报告Blob与行号独立核验及纠错建议_20261219_V0.1.md`。
- 衔接矩阵升级V0.4：`tasks/results/MAB/MAB_第五步第一阶段独立验收_308项能力第二阶段施工衔接矩阵_20261219_V0.4.csv`，增加121项路径报告SHA/行号核验状态；V0.1—V0.3保留历史。
- 共享工程落点按当前main真实路径聚合：StudioWorkbench涉及60项能力，AdminWorkbench 21项，WatchGallery 19项，studio-asset-repository 15项，GlobalNav 11项，studio-director 11项。不得按能力ID分别并行修改这些共享文件。


## 历史整改批次记录｜第一阶段独立验收整改批次01（仅追溯）

- 本批完成17项FE_status字段语义纠错，原始矩阵Blob SHA：`af0ac32e5f0c4933ac72cd8998d7d656a8775c10`；修复后回读308/308唯一ID、39列、非法FE状态0项。原说明文本保留，不覆盖历史事实。
- 批次报告：`tasks/results/MAB/MAB_第五步第一阶段独立验收问题整改批次01_17项FE状态字段纠错与共享落点初筛_20261219_V0.1.md`。
- 当前分类统计36/3/0/42/174/15/38，A/B/C=45/174/53、继承36，仍为待Owner确认的当前快照。STD-C07/STD-D01/STD-D07分类/主线冲突继续HOLD，不准入A/B。
- 共享路径初筛137个不同路径引用、74个多能力共享候选；尚未完成逐文件当前main核验及STC-06施工任务映射，不作为派工或并行依据。
- 第一阶段整体仍HOLD；第二阶段仍NOT_READY。未授权、未执行第二阶段代码/Schema/DB/Migration/RLS/GRANT/Storage/Runtime/Provider/生产数据/部署施工。
- 下一批：完成分类与主线冲突逐项证据复核、Owner裁决材料；核对87项B3未完成状态、历史Mapping与当前Mapping引用；将第三步11领域FAIL级交接回到原始发现逐项关联能力ID；修正路径报告SHA/行号/路径错误对受影响能力的证据定位；继续共享落点和STC-06任务映射。
