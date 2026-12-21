# MAB第五步第三阶段｜3.3跨组完整性核验报告

- 版本：V0.1
- 核验基线：main HEAD `219a26ab4fcfb44d09c8a888bdf2789af420660e`
- 核验范围：G1—G7全部40个第二阶段正式工作包、40份第三阶段AI辅助独立技术复核记录、第二阶段全局证据限制汇总报告V0.3、CP-5 V2.1、B3 V1.69及相关专业合同
- 复核主体：ChatGPT / AI辅助独立技术复核；不冒充自然人Reviewer、专业Gate Reviewer或Owner
- 目的：跨能力/共享落点双向核验；不重新施工第二阶段、不修改生产工程
- 后续状态同步（2026-12-21）：当前权威计划为PLAN V6.25、执行协议V1.0、B3 V1.70；本报告原始跨组核验执行基线仍为B3 V1.69，不追溯改写历史核验时点。

## 1. 总体结论

**3.3跨组完整性核验：PASS_WITH_LIMITATIONS。**

已对G1—G7共享工程对象、主责组/消费组、跨工作面接口、数据流、状态流转、身份/权限/审批边界、证据限制传递和验收判据进行双向核对。第二阶段报告与逐包独立复核记录相互支持，未发现必须新增能力ID、Mapping、第二数据真源、平行状态机或重分配原STC-01—05责任的证据。

但“跨组映射完整”不等于“跨组工程已接通”。本次确认仍存在两项工作包级AI复核HOLD（WP-G1-01、WP-G1-04）、多个动作级/生产证据HOLD、NOT_CONNECTED、NOT_VERIFIED及后续专业Gate/安全授权事项。PD-02/03/08等Owner已接受决策不再属于待接受事项。所有技术限制按实际对象和下游依赖传递，不得扩大为全组或全局阻断，也不得通过跨组报告或Owner授权交接自动解除。

## 2. 核验依据与完整分母

| 组别 | 第二阶段工作包 | 第三阶段逐包复核 | 本次跨组检查重点 |
|---|---:|---:|---|
| G1 | 10 | 10 | Project/ResearchTask/Source/Asset/DirectorPlan/WorkRevision/Claim/MediaSelection |
| G1/G2 | 1 | 1 | Admin治理、Reviewer/Gate、formal publication、ADM-004条件性Owner决定 |
| G3 | 5 | 5 | PublishedPointer、精确Revision、WatchSession、资格/rights、媒资、跨面目标端 |
| G4 | 6 | 6 | HOME Feed、G4-PL、Host/Session、C-01/C-02/C-06/C-07、Search/Notification |
| G5 | 5 | 5 | EXP对象/关系/空间、topicKey、Session/Trail/Checkpoint、C-03/C-08 |
| G6 | 7 | 7 | PersonalDataGrant、Personal对象、Resume/Journey、Reference/Copy、导出/删除 |
| G7 | 6 | 6 | Migration、Principal/Role、RLS/GRANT、Storage、Runtime/Cloud、Vercel源包 |
| **合计** | **40** | **40** | **40/40逐包记录全部纳入交叉核验** |

逐包证据登记以唯一总台账 `tasks/results/MAB/MAB_第五步第三阶段_40包AI辅助独立技术复核总台账_20261221_V0.1.md` 为索引；各工作包第二阶段正式成果与第三阶段复核记录均按台账配对。G1/G2为10个G1包加1个共享包，不重复计算能力母集；308项策略表不在本轮重审。

## 3. G1—G7共享对象、接口和责任映射

| 共享工程对象/接口 | 主维护/专业责任 | 消费/交叉引用组 | 双向核验结论与限制 |
|---|---|---|---|
| Account/Principal/Session/AccountStatus | G7平台身份与Security/DB专业；Owner治理权按正式裁决 | G1—G6所有需要身份上下文的工作面 | Account、Principal、Session、ProjectMembership、ManagementRole/GovernanceGrant、Reviewer/GateCredential及Agent身份分离；旧roles[] Operator跨Owner旁路仍在代码中，WP-G1-01/G1-04受影响动作HOLD；G7-02六项第6类能力生产证据HOLD，不自动准入新施工 |
| Project/ProjectMembership/ResearchTask/Brief/Checkpoint/ResearchEvent/tool-ledger | G1 / STC-03；平台身份/授权底座由G7 | G2发布源端、G4 Host、G5 EXP、G6 Personal引用、G3消费端 | Project/Task/Owner绑定、U0回执时序、事件历史、PAUSE/STOP/HOLD、预算/Receipt及恢复边界明确；不得新建第二Task引擎/第二事件时间线 |
| Source/SourceVersion/Raw/PrivateOriginal/AssetHead/AssetRevision/Link/UseEvent/Rights | G1 / STC-03；Storage/字节/底层权限由G7 | G2、G3、G4、G5、G6按精确Ref消费 | Source/Original/Asset/Rights分层；权利九动作、原件字节、SHA、来源版本、Revision及使用记录必须精确；生产对象/备份历史数字未在本轮重验 |
| DirectorPlan/WorkRevision/SubmissionSnapshot/资格封套 | G1 / STC-03 | G2正式治理/发布、G3 WATCH、G4 HOME卡片、G5 EXP返回 | 正文与资格封套分离；CAS/Revision精确身份链是下游依赖；WP-G1-08工作包READY_WITH_LIMITATIONS，但5条历史封套unbound隔离，其下游精确消费/恢复/MediaSelection等动作HOLD |
| ReviewerDecision/GateQualification/PublishedPointer/PublicationSnapshot | G2源端治理与发布；G0—G5资格仍由原专业Gate独立签发 | G3 WATCH、G4 HOME、G5 EXP、G6 Personal引用 | Admin决策、Gate资格、发布指针和消费是不同对象；Studio WATCH分支current_valid不足以替代有效期/当前资格Reader；PublishedPointer不能推导公开消费可用 |
| WatchSession/WatchProgress/Media Proxy/C-05 Adapter/C-03 | G3 / STC-05目标端；G1/G2源端、G5 EXP源端、G6 Personal目标端各守其责 | G1/G2、G4 HOME、G5 EXP、G6 Personal | 逐请求校验精确Revision/G5/rights/purpose/scope/撤权；API-081状态读写、结束回执、媒资对象匹配、WATCH→Personal Adapter、EXP↔WATCH Live连接仍有HOLD/NOT_CONNECTED/NOT_VERIFIED |
| HOME Feed/HomeCard/GlobalHost/Session/Search/Notification | G4 / STC-01体验消费端；业务对象与资格真源归源端 | G1/G3发布对象、G5 read model/资格、G7身份底座、G6个人数据授权 | HOME只读消费，不建内容真源、不签发G4-PL/G5；Live逐卡投影、四态、Host Adapter、Search degraded、Notification cursor续页/重试仍有工程差异；GL-013仅局部限制HOM-013/C-07 |
| EXP Object/Claim/Relation/SpatialEvidence/ExploreSession/Trail/Checkpoint | G5 / STC-02；G0—G5资格由独立专业责任方 | G1 Studio来源、G3 WATCH目标、G4 HOME消费、G6 Personal引用、G7底层存储/权限 | topicKey缺失、API-015可信资格上下文、关系逐边Evidence、S5 visuals、Live Trail/Branch持久化限制已归位；Gate资格祖先链不等于领域依赖图；H-13/H-18/D-02/H-10/H-12保持 |
| PersonalDataGrant/Personal Profile/Interest/Resume/Journey/Reference/Copy/Export/Delete | G6 / STC-04；平台Principal/DB底座由G7 | G1/G3/G5作为来源端，G4 Host作为体验容器 | PersonalDataGrant默认DENY；Project资产与Personal对象分离；Reference不等于Copy；Grant撤权不等于用户级导出/删除；MOH-005、PER-022/PER-023已由Owner接受并整合至B3 V1.70及SECURITY/API/PERSISTENCE现行合同；旧待接受状态不再有效。PER-019/020/025证据HOLD |
| Migration/Schema/RLS/Policy/GRANT/Function ACL | G7数据库与Security专业责任；业务表语义由各源专业负责 | G1—G6所有业务对象 | Migration文件与生产ledger分离；表权限、Schema USAGE、RLS、Policy、函数ACL及函数内Actor校验分别验证；七个M5与三份Personal Migration来源未决；G7-05运行身份是G7-03权限名单先行依赖 |
| Storage Bucket/Object/SHA/Backup/Restore | G7 Storage/DB专业责任；G1业务原件/Asset语义 | G1/G3/G6及发布媒资消费端 | 代码有字节校验路径不等于生产对象完整；83/8/6等为历史快照，SHA/异盘备份/Restore本轮未重验；缺对象/权利/资格时继续MEDIA_UNAVAILABLE |
| Producer/Worker/Gate/Cloud Executor/Runtime | G7 Runtime/Cloud/DB专业责任；Gate独立资格责任不转移 | G1—G6按获授权调用 | Producer/Worker/Gate连接工厂代码存在不等于生产身份验证；readiness runtime=false/Gate NOT_VERIFIED；queryRows/pgQueryRows写DML只读通道差异需定点处理，未运行Cloud/Production Run |
| Vercel CLI Source Package/Function Bundle/Deployment | G7部署与凭据专业责任；部署Owner/各Credential Owner按职责处理 | 全部生产业务与数据域 | 已确认CLI源包包含真实.env/至少52个.secrets路径及本地/工具目录；公开可达性、Secret有效性、Function bundle及完整树未验证；部署安全HOLD/NOT_READY，不执行清理/GET/轮换/部署 |

## 4. 跨工作面连接与上下游责任核验

| 连接 | 源端责任 | 目标端责任 | 本次核验 |
|---|---|---|---|
| C-01 HOME→EXP | G4 HOME | G5 EXP | G4只传最小来源/主题上下文；EXP目标端重新核验对象、来源、资格与权利；Live连接未完整验证 |
| C-02 HOME→WATCH | G4 HOME | G3 WATCH | HOME源端TypedRef/卡片身份与WATCH目标端精确Work/Revision消费分别负责；Demo链接不构成Live通过 |
| C-03 EXP↔WATCH | G5 EXP来源/Focus/Source | G3 WATCH目标端/返回 | WP-G3-05只审目标端要求；双向Live对象/Revision/ReturnAnchor/Receipt未接通 |
| C-04 Studio→Admin→WATCH | G1 Studio源端、G2 Admin治理 | G3 WATCH消费 | WorkRevision正文、资格封套、Admin决策、PublishedPointer和WATCH消费分离，不合并成单一“发布状态” |
| C-05 WATCH↔Personal | G3 WATCH来源端 | G6 Personal目标端 | Adapter/TypedRef/Grant/Owner/Revision/Receipt要求明确；Live Adapter未接通 |
| C-06 任一工作面→唯一Host | G4 Host体验底座 | 各工作面Adapter/真实Task服务 | 唯一Host不建第二Task/Receipt/Event Store；P1-02/E-04未授权时保持NOT_CONNECTED |
| C-07 HOME→Studio U0 | G4 HOME | G1 Studio | 用户确认后才创建/提交Brief；来源谱系进入既有AssetRevision/Task快照；GL-013仅使HOM-013实际入口局部HOLD |
| C-08 EXP→Studio U0 | G5 EXP | G1 Studio | C-08独立于C-07；Envelope/ReturnAnchor不是权限凭证；Live入口和目标端接收未接通 |

## 5. 双向依赖与限制传播结果

### 5.1 已确认且必须保留的跨组问题

1. **旧roles[] Operator跨Owner授权旁路：** WP-G1-01排序/投稿动作与WP-G1-04 status/events/resume动作分别有明确复核HOLD；WP-G4-04确认Host消费这些API时不能依赖Operator标签；WP-G7-02确认平台级旧roles[]问题，但六项能力仍第6类生产证据HOLD，不因此新增能力级施工任务。不得把同源根因合并成一条不区分调用点的笼统整改。
2. **WorkRevision双链/历史封套限制：** WP-G1-08工作包READY_WITH_LIMITATIONS；其5条unbound历史封套不弱匹配、不回填、不删除。WP-G1-10 MediaSelection、G2正式发布/比较、G3 WATCH精确消费及依赖该链的恢复动作按各自记录继续HOLD；不把动作HOLD扩大为工作包HOLD。
3. **WATCH当前资格与PublishedPointer：** WP-G3-01发现Studio WATCH分支只看current_valid不足以证明资格仍有效；当前6条PublishedPointer无匹配watch consumer资格记录，legacy路径会拒绝无资格对象；该限制必须在目标端启用前处理，不推断当前已有公开消费成功。
4. **EXP topicKey与关系证据：** WP-G5-01确认空间请求未传topicKey会回退全局最新投影；WP-G5-03引用该同一共享接线问题，不重复立项。裸字符串关系不得升格SUPPORTED；未知端点/Evidence/Revision/资格继续UNKNOWN/DEFER/HOLD。
5. **Migration/RLS/Runtime依赖：** WP-G7-01来源未决传递到G7-03；WP-G7-03在确定最终函数权限名单前依赖WP-G7-05真实Runtime身份；WP-G7-04/06涉及Storage与部署源包的凭据/运行环境限制。不得因依赖存在阻断无关工作包，也不得以Migration文件或角色定义推断生产通过。
6. **Storage/Original/Backup限制：** G1来源/Asset业务语义、G3媒资消费、G7底层Storage/字节/备份各守其责；历史83/8/6等对象数量不作为本轮新鲜确认；未匹配不等于永久丢失，key/size匹配不等于SHA完整。
7. **Personal授权和源对象边界：** G6 PersonalDataGrant默认DENY；G1 Studio Project资产、G3 WATCH来源、G5 EXP来源不得自动转为Personal数据。XWK-014平台身份底座由G7核验、Personal消费者授权由G6核验。
8. **Vercel源包安全：** WP-G7-06确认源包路径污染与过滤不足；不证明公开HTTP可读、Secret有效或Function bundle包含。该HOLD只约束部署源包安全判断和相关受控动作，不改写40包逐包AI结论。

### 5.2 重复、遗漏、矛盾和责任断裂检查

- **重复设计：** 未发现需要新增第二WorkRevision、PublishedPointer、ResearchTask/Event、EXP关系图、Personal Preference Store、Journey服务、Host、Migration Ledger或部署安全制度的证据。
- **遗漏设计：** 40包复核记录中已识别的真实设计缺项已在B3 V1.69或既有专业合同原位补充；3.1未发现需新建平行规范的剩余项。
- **矛盾要求：** 未发现尚未被明确标记的跨组规范性定义冲突；WP-G1-01/G1-04授权路径差异、G3-01资格有效期、G5-01 topicKey、G7-05 queryRows通道等属于已定位的工程差异，不得冒充已修复。
- **责任遗漏/断裂：** C-01—C-08源端/目标端边界、STC-01—05专业责任、G7底层共享基础设施责任均可定位；Live Adapter未接通属于工程状态，不等于责任空缺。
- **验收判据：** 逐包报告提供对象/接口正反向验收判据；本报告已标注共享对象主责、消费者、依赖与限制传播，不以跨组汇总代替具体包验收。

## 6. Owner决策与技术责任分流

**Owner产品决策状态：** 当前未识别新的待决产品/授权提案。PD-02/03/08已正式接受并进入现行B3/专业合同；PersonalDataGrant遵循SECURITY_ACCESS_CONTRACT §12.2，默认DENY。旧工作包、旧报告中的待接受标签仅作为历史记录，不得重新提请。

**技术与专业授权事项：** Operator旁路、Migration来源、RLS/GRANT/函数ACL、Storage/备份、Runtime身份、Vercel部署源包等均由对应技术/安全/DB/Runtime/部署专业责任方判断；WP-G7-06后续凭据有效性、清洁源包与完整回读、Production保护策略仍须Credential Owner及部署/安全责任方按其权限另行授权。本报告不授予这些后续操作权限。Owner不需要审查或选择上述技术实现。

## 7. 证据限制与未验证项

- 40包中2个AI复核HOLD：WP-G1-01、WP-G1-04；38个PASS_WITH_LIMITATIONS不等于工程或生产PASS。
- G7-01 Migration来源未决；G7-02六项第6类生产证据HOLD；G7-03生产权限/函数ACL未重查；G7-04对象字节/SHA/备份未重验；G7-05生产身份/环境未验证；G7-06源包安全HOLD/NOT_READY。
- G1-08历史封套、G3 WATCH/媒资/撤权、G4 Live Host/Feed/Search/Notification、G5 EXP Session/空间/关系、G6 Personal授权/Interest/Resume/Journey/导出删除等按各包记录保持NOT_CONNECTED/NOT_VERIFIED/NOT_RUN/HOLD。
- 未读取Secret、私有原件、个人内容、备份或数据库敏感页；未发起敏感路径GET；未执行生产写入、部署、权限修改或安全保护变更。

## 8. 3.3结束判定

**已完成：** 40/40逐包记录与第二阶段原始成果的配对核对；G1—G7共享对象唯一来源/责任组/消费组映射；C-01—C-08源端/目标端接口核验；身份/权限/审批边界核验；数据流/状态流转与验收判据一致性核验；HOLD/证据限制传递；重复设计、遗漏、冲突和责任断裂检查。

**保留：** 两项AI复核HOLD、生产/权限/部署限制、已接受产品决策及后续专业Gate/安全授权要求。它们已明确归属、影响和解除条件，不属于未披露的跨组缺口。

**3.3状态：PASS_WITH_LIMITATIONS；跨组核验记录完整，限制未解除。**


## 9. 跨组问题ID双向追溯补充

为避免只按对象类别归纳而丢失逐包证据，以下将主要跨组问题编号与共享对象映射关联。具体证据位置、代码/合同段落、影响动作和验收条件仍以相应逐包复核记录为准。

| 跨组关系/对象 | 逐包问题ID | 涉及工作包与影响 |
|---|---|---|
| 身份/Operator/Task对象授权 | REV-G1-01-01；REV-G1-04-01；REV-G4-04-05/06；REV-G7-02-01/02 | Studio排序/投稿、ResearchTask状态/事件/恢复、Host Task消费、平台旧roles[]旁路；仅对应动作HOLD |
| U0/Task/Brief/事件 | REV-G1-03-01；REV-G1-04-01；REV-G4-03-02—04；REV-G4-04-05/06 | HOME/EXP到Studio U0来源谱系、幂等请求指纹、U0回执与Task状态/事件权限 |
| Admin/Gate/发布/Revision | REV-G1G2-02-01—03；REV-G3-01-01/02 | GateAudit有效期、ADM-004旧条件性Owner决定措辞、WP-G1-08状态表达精确性、Studio WATCH当前资格有效性及公开字段投影 |
| HOME Feed/Host/跨面 | REV-G4-01-01—05；REV-G4-02-01—05；REV-G4-03-01—05；REV-G4-04-01—06；REV-G4-05-01—06；REV-G4-06-01—03 | Feed四态/逐专题、G4-PL、PublishedWorkCard、C-01/C-02/C-07、唯一Host/C-06、AccountStatus/导航/登出、Search/Notification |
| EXP/空间/关系/资格 | REV-G5-01-01—07；REV-G5-02-01—06；REV-G5-03-01—05；REV-G5-04-01—05；REV-G5-05-01—07 | API-015可信资格、X-01逐边证据、topicKey隔离、Session/Trail/Checkpoint、S5 visuals、C-08、EXP-031结果级失效传播 |
| Personal/来源工作面/用户权利 | REV-G6-01-01—06；REV-G6-02-01—06；REV-G6-03-01—06；REV-G6-04-01—06；REV-G6-05-01—06；REV-G6-06-01—05；REV-G6-07-01—05 | PersonalDataGrant、Personal对象/札记/兴趣、Resume/Journey、导出/删除、Reference/Copy及Studio/EXP/WATCH来源边界 |
| Migration/数据库权限/Runtime | REV-G7-01-01—05；REV-G7-02-01—06；REV-G7-03-01—06；REV-G7-05-01—07 | Migration来源归因、旧roles[]、GovernanceGrant、RLS/Policy/GRANT/函数ACL、真实Runtime身份和只读通道 |
| Storage/部署源包 | REV-G7-04-01—07；REV-G7-06-01—07 | 原件字节/SHA/备份恢复与CLI源包污染/过滤/部署后完整回读；二者有关联但不是同一对象或同一责任 |

### 9.1 跨组新增处置点

- **WP-G1G2-02：** REV-G1G2-02-01纠正GateAudit应用层有效期投影；REV-G1G2-02-02将ADM-004改为仅在有效政策明确保留Owner决定时条件触发；REV-G1G2-02-03纠正WP-G1-08工作包HOLD措辞，保持工作包READY_WITH_LIMITATIONS、动作级HOLD。
- **WP-G3-01：** REV-G3-01-01指出Studio WATCH分支current_valid不能代替valid_until/当前QualificationReader；当前6条PublishedPointer没有匹配watch consumer资格记录，不能当作6件可公开消费作品。REV-G3-01-02要求公开作品字段级allowlist。
- **WP-G4-04：** REV-G4-04-05/06确认status/events路由的Operator授权旁路及事件查询缺少Owner绑定，直接关联WP-G1-04 HOLD；Host不得以唯一入口身份绕过源端Task对象授权。
- **WP-G5-01/WP-G5-03：** REV-G5-01-04与REV-G5-03-02指向同一topicKey缺失/全局投影回退，G5-03只继承，不重复立项。
- **WP-G7-03/WP-G7-05：** REV-G7-03-06依赖真实Runtime身份名单；REV-G7-05-01/02指出queryRows/pgQueryRows写DML与只读通道合同冲突，不能先列出权限名单再假设身份安全。
- **WP-G7-06：** REV-G7-06-01—07明确源包污染、.vercelignore缺口、CLI/Git源差异、完整文件树未返回、Secret有效性/公开可达性/Function bundle未验证。此处只保留HOLD，不执行安全修复或生产操作。
