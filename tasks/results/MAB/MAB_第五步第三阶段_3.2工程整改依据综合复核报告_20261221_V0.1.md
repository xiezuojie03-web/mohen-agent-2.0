# MAB第五步第三阶段｜3.2工程整改依据综合复核报告

- 版本：V0.1
- 核验基线：main HEAD `219a26ab4fcfb44d09c8a888bdf2789af420660e`
- 依据：PLAN V6.22 §4.2—§4.3；成果标准V1.4 §4、§9—§10；TASK_EXECUTION_PROTOCOL V0.9
- 复核主体：ChatGPT / AI辅助独立技术复核；非自然人Reviewer、非专业Gate签发、非Owner验收
- 范围：40份第三阶段逐包复核记录及40份第二阶段对应成果；不执行任何整改

## 1. 综合结论

**3.2工程整改依据综合复核：PASS_WITH_LIMITATIONS。**

40/40个工作包对应的工程差异、共享对象、责任、依赖、目标状态及验收判据均已形成可供后续专业执行方理解的依据。第三阶段复核发现的新增或需精确保留事项已纳入下列综合条目。未确认的推断、生产历史快照、未运行测试和外部授权缺口均单独保留，不写成已确认工程缺陷。

本报告是跨包整改依据的收敛索引，不是新的施工任务清单，不创建STC任务号、不派工、不实施整改，也不改变原STC-01—05专业责任。

## 2. 共享工程对象整改依据收敛

同一共享对象只形成一个综合依据条目；不同业务动作或不同责任端仍分别保留原问题ID和工作包引用，避免把相似问题合并成模糊的“平台统一整改”。

| 综合条目 | 共享对象/工程落点 | 已确认差异与目标状态 | 主要工作包/问题ID | 原责任与验收边界 |
|---|---|---|---|---|
| R-01 身份与对象级授权 | Session/roles[]、guardRoute、canAccess、Task status/events/resume、相关服务层主体上下文 | 旧roles[] Operator跨Owner旁路不能作为授权；Owner、ACTIVE Membership、动作范围Grant及对象/Project绑定必须在服务端逐次校验；匿名/其他Owner/无效Grant拒绝 | WP-G1-01 REV-G1-01-01；WP-G1-04 REV-G1-04-01；WP-G4-04 REV-G4-04-05/06；WP-G7-02 REV-G7-02-01/02 | SECURITY/DB/Studio API专业责任；WP-G1-01与G1-04受影响动作保持HOLD，G7-02六项能力第6类生产证据HOLD，不因代码差异自动准入新施工 |
| R-02 ResearchTask/U0/Checkpoint/Event | Brief、ResearchTask、ResearchEvent、Checkpoint、tool-ledger、runResearch、resume链 | 结构化Brief和约束快照必须可回读；U0真实回执先于研究启动；PAUSE/STOP与系统HOLD分离；状态、事件和恢复入口按对象Owner与授权范围隔离 | WP-G1-03 REV-G1-03-01；WP-G1-04；WP-G1-06；WP-G4-04 | STC-03；复用既有Task/Event/Checkpoint/Receipt，不新增第二任务引擎或时间线 |
| R-03 DirectorPlan/H1-H2/H3与作品修订 | DirectorPlan、WorkRevision、SubmissionSnapshot、正式资格封套 | 计划/正文与资格封套分离；同一Project/Owner/Revision精确绑定；CAS、刷新回读、Gate资格和正式成果关系必须可追溯 | WP-G1-02；WP-G1G2-02；WP-G1-08 | STC-03；H1/H2/H3专业合同沿用；不新增第二DirectorPlan或第二WorkRevision |
| R-04 Asset/Source/Original/Rights | Source/SourceVersion/Raw/PrivateOriginal、AssetHead/Revision/Link/UseEvent、九动作Rights snapshot | 手动上传、资料抽屉、观察/笔记、补证与归档入口存在接线差异；原件字节、SHA、来源版本、权利动作和精确Revision必须分层回读；缺证据继续HOLD | WP-G1-05/07/10；WP-G3-03；WP-G7-04 | STC-03/05及Storage/DB专业责任；不得新增第二Source/Original/Asset/Rights真源；83/8/6等生产对象数字为历史快照，不作为本轮新鲜确认 |
| R-05 WorkRevision/Publication/WATCH精确消费链 | WorkRevision双链、formal_revision_id、Publication正文、PublishedPointer、PublicationSnapshot、WATCH目录/资格Reader | 封套不能代替正文；Admin已裁决列表与WATCH均需精确Revision；Studio WATCH分支不能仅用current_valid代替有效期/当前资格Reader；缺精确映射继续隔离 | WP-G1-08；WP-G1-10；WP-G1G2-02；WP-G3-01/02 | STC-03/05；资格与权利由原专业Gate/Owner维护；5条历史封套保持unbound，不弱匹配、不回填、不删除 |
| R-06 WATCH Session/媒资/跨面Adapter | WatchSession、API-081、Private Media Proxy、C-05 Adapter、C-03 EXP目标端 | Session读写/结束回执、逐请求rights/qualification、媒资对象匹配、WATCH→Personal Adapter和EXP↔WATCH Live连接仍有NOT_CONNECTED/HOLD；入口解析不等于双向连接 | WP-G3-01—05 | STC-05；源端Studio/EXP/Personal责任不转移；真实HTTP/E2E留后续获授权工程验证 |
| R-07 HOME Feed/Host/Session/Search/Notification | read-model-bridge、HomeDiscoveryStage、GlobalHost、Session、GlobalNav、Search、Notification API/Repository | Feed不能由摘要available推导READY；Live卡片投影、G4-PL双门、逐专题四态、topic身份、Host Adapter、Task订阅、status/events访问边界、Search degraded与通知cursor续页/重试需按各自既有合同接续 | WP-G4-01—06；WP-G4-03 C-07；WP-G4-04 C-06 | STC-01；G5资格/Studio/WATCH/Personal源端各自维护；GL-013仅局部限制HOM-013/C-07，P1-02/E-04未授权不等于MAB依据HOLD |
| R-08 EXP检索/关系/空间/Session/Trail | API-015、topicKey、relation-edge-evidence、API-018、ExploreSession/Trail/Branch/Checkpoint | 可信consumer/purpose/scope须由服务端注入；裸字符串关系不得升格SUPPORTED；topicKey缺失不得回退全局投影；S5 visuals缺失须诚实表达；Live Trail/Branch/状态持久化保持HOLD | WP-G5-01—05；REV-G5-01-01—07；REV-G5-02-01—06；REV-G5-03-01—05 | STC-02；不新增关系真源、GIS服务、X-05或第二依赖图；H-13/H-18/D-02/H-10/H-12限制保留 |
| R-09 Personal授权/对象/Resume/Journey | PersonalDataGrant、PersonalActionNote、Interest、Resume、Journey、TypedRef、Reference/Copy | 默认DENY；请求/激活/撤权语义分开；Personal与Studio Project资产/Knowledge World源对象分离；Live Interest/Resume/Journey未接通不得以Demo替代；Copy须显式动作与独立资产 | WP-G6-01—07 | STC-04；XWK-014平台身份底座由G7、Personal消费者端由G6；PER-019/020/025分类7 HOLD；Grant授权粒度/默认期限/purpose与受托方注册政策待Owner正式签认 |
| R-10 Migration来源/Schema/生产权限 | Migration SQL/ledger、Schema、RLS/Policy、GRANT、SECURITY DEFINER、函数Owner/Actor | main文件存在不证明生产执行；ledger缺席不证明对象不存在；函数ACL、Schema USAGE、表权限、RLS、函数内Actor校验须分别核验；Runtime身份是授权名单先行依赖 | WP-G7-01—03 | DB/Security专业责任；七个M5及三份Personal Migration来源UNRESOLVED_SOURCE；禁止补登记、重跑、回滚或生产写入 |
| R-11 Storage/备份恢复 | PrivateOriginal、Bucket、对象key/size/SHA、Storage Policy、DB快照、对象字节、异盘备份 | 登记行不证明对象字节；key/size不证明SHA；本地备份脚本不证明异地备份/Restore；恢复后消费/Gate默认关闭 | WP-G7-04；WP-G1-05；WP-G3-03 | Storage/DB/Persistence专业责任；生产对象/字节/备份历史快照未重验，不推断永久丢失或恢复通过 |
| R-12 Runtime/Cloud Executor身份与执行通道 | Producer/Worker/Gate连接工厂、Cloud claim/hold、queryRows/pgQueryRows、Readiness | readiness runtime_verified=false/Gate NOT_VERIFIED；claim/hold写DML走queryRows/pgQueryRows而通道无只读限制，与合同不一致；真实生产身份/环境/执行未验证 | WP-G7-05；WP-G7-03 | Runtime/DB专业责任；不得读取Secret或运行Cloud/Production Run；G7-05身份未决约束G7-03权限名单 |
| R-13 Vercel CLI部署源包 | .gitignore/.vercelignore/vercel.json/next.config、CLI staging、完整Manifest、部署后文件树、Function bundle | 已确认CLI源包包含.env/至少52个.secrets路径及本地/工具目录；.vercelignore过滤不足；6515总项仅返回500、6015遗漏、20目录不完整；公开可达性/凭据有效性/Function bundle仍未验证 | WP-G7-06 REV-G7-06-01—07 | Vercel/部署/凭据Owner；部署源包安全HOLD/NOT_READY；本轮不清理、不GET、不轮换、不部署、不修改保护设置 |

## 3. 整改条目的证据分级

- **已证实工程差异：** 有当前main源码、API/Repository/SQL/配置或明确生产metadata路径支持，且逐包记录给出精确落点、现状、目标和验收判据。
- **继承的生产历史快照：** 如Migration ledger、RLS/GRANT、Storage对象数、生产身份映射、备份状态；本轮未重新查询的，仍标记历史证据/未重验，不写成当前新鲜事实。
- **未验证/未运行：** Live Adapter、E2E、真实HTTP、生产Runtime身份、Function bundle、公开可达性等，保持NOT_CONNECTED/NOT_VERIFIED/NOT_RUN。
- **HOLD：** WP-G1-01与WP-G1-04的对象级授权动作HOLD；其他生产/专业HOLD按具体对象和动作继承，不扩大为全部工作包HOLD。
- **Owner待决：** MOH-005、PER-022/PER-023仅属于产品提案接受事项；技术缺陷、Migration归因、权限/部署技术方案不转交Owner替代专业判断。

## 4. 不得合并或误传的边界

1. WP-G1-01与WP-G1-04共享旧roles[] Operator旁路根因，但各自受影响动作不同，必须保留各自问题ID和验收用例。
2. WP-G1-08工作包本身READY_WITH_LIMITATIONS；其精确Revision/历史封套/发布/MediaSelection/WATCH消费动作继续HOLD，不能将动作HOLD回写为包级HOLD。
3. G4-03 C-01/C-02/C-07是HOME源端，G5-04 C-08是EXP→Studio源端，G3-05 C-03是WATCH目标端，G3-04 C-05是WATCH→Personal目标端；不得把源端责任转移给目标端。
4. G4只消费G5资格，不签发G4-PL/G5；WATCH/HOME/Personal/EXP不得替代G0—G5专业Gate。
5. Gate资格祖先链不等于领域依赖边；Migration文件不等于生产ledger；Bucket登记不等于字节；部署源包包含不等于公开可读。
6. PersonalDataGrant不等于ProjectMembership/GovernanceGrant；Studio Project资产不自动变为Personal资产；Reference不等于Copy；用户级删除不等于单对象软删除。

## 5. 3.3结论

跨组共享对象、上下游责任、接口/数据/状态流、权限边界、证据限制传递及验收判据已形成可追溯的综合映射。未发现需要新增能力ID、平行数据真源、第二状态机或重分配STC-01—05专业责任的证据。

**3.3状态：PASS_WITH_LIMITATIONS。** 仍存在明确的对象级HOLD、生产/权限/部署证据限制和Owner待决事项；它们已被定位并传递，不得写成“跨组所有工程关系已运行通过”。


## 6. 40包逐包问题ID与综合条目追溯索引

以下索引将第三阶段逐包记录中的REV编号映射到本报告R-01—R-13综合条目；没有REV编号的工作包仍以其完整复核记录为证据，不因未编号而遗漏。

| 综合条目 | 第三阶段问题ID/逐包来源 |
|---|---|
| R-01 身份与对象级授权 | WP-G1-01 REV-G1-01-01；WP-G1-04 REV-G1-04-01；WP-G4-04 REV-G4-04-05/06；WP-G7-02 REV-G7-02-01/02 |
| R-02 ResearchTask/U0/Checkpoint/Event | WP-G1-03 REV-G1-03-01；WP-G1-04 REV-G1-04-01；WP-G1-06/G1-09继承REV-G1-04-01；WP-G4-04 REV-G4-04-05/06 |
| R-03 DirectorPlan/WorkRevision/正式发布 | WP-G1G2-02 REV-G1G2-02-01/02/03；WP-G1-02、WP-G1-08、WP-G1-10完整记录作为对应设计/工程边界证据 |
| R-04 Asset/Source/Original/Rights | WP-G1-07 REV-G1-07-01；WP-G3-03、WP-G1-05/07/10完整记录；WP-G7-04 REV-G7-04-01—07 |
| R-05 WorkRevision/Publication/WATCH精确消费 | WP-G1G2-02 REV-G1G2-02-01/02/03；WP-G3-01 REV-G3-01-01/02；WP-G1-08、WP-G1-10完整记录 |
| R-06 WATCH Session/媒资/跨面Adapter | WP-G3-01—05全部复核记录；其中WP-G3-01 REV-G3-01-01/02；其余无独立REV编号的接口/状态限制以原记录为准 |
| R-07 HOME Feed/Host/Session/Search/Notification | WP-G4-01 REV-G4-01-01—05；WP-G4-02 REV-G4-02-01—05；WP-G4-03 REV-G4-03-01—05；WP-G4-04 REV-G4-04-01—06；WP-G4-05 REV-G4-05-01—06；WP-G4-06 REV-G4-06-01—03 |
| R-08 EXP检索/关系/空间/Session/Trail | WP-G5-01 REV-G5-01-01—07；WP-G5-02 REV-G5-02-01—06；WP-G5-03 REV-G5-03-01—05；WP-G5-04 REV-G5-04-01—05；WP-G5-05 REV-G5-05-01—07 |
| R-09 Personal授权/对象/Resume/Journey | WP-G6-01 REV-G6-01-01—06；WP-G6-02 REV-G6-02-01—06；WP-G6-03 REV-G6-03-01—06；WP-G6-04 REV-G6-04-01—06；WP-G6-05 REV-G6-05-01—06；WP-G6-06 REV-G6-06-01—05；WP-G6-07 REV-G6-07-01—05 |
| R-10 Migration/Schema/RLS/GRANT/Function ACL | WP-G7-01 REV-G7-01-01—05；WP-G7-02 REV-G7-02-01—06；WP-G7-03 REV-G7-03-01—06 |
| R-11 Storage/备份恢复 | WP-G7-04 REV-G7-04-01—07；WP-G1-05/07/10、WP-G3-03的来源/媒资依赖记录 |
| R-12 Runtime/Cloud Executor | WP-G7-05 REV-G7-05-01—07；WP-G7-03 REV-G7-03-06身份先行依赖 |
| R-13 Vercel CLI部署源包 | WP-G7-06 REV-G7-06-01—07 |

**说明：** REV编号用于定位独立复核发现，不代表13个综合条目均为新增能力或已授权施工任务。逐包记录中的PASS_WITH_LIMITATIONS、HOLD、NOT_VERIFIED、NOT_RUN、DEFER及生产历史快照语义原样有效；本索引不覆盖、不改写逐包结论。
