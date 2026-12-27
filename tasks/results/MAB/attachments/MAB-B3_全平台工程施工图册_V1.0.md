# 墨痕 2.0｜MAB-B3 全平台工程施工图册

- 文档ID：`MAB-B3-BLUEPRINT-01`（唯一文档ID，沿用原V1.0）
- 内容版本：**V1.83**
- 正式状态：`MAB_HANDOFF_WITH_LIMITATIONS_P03_LOCAL_IMPLEMENTATION_CONTRACT_READY_STC04_OWNED / STC06_INTEGRATION_ACCEPTANCE_NOT_READY / M5_CAPABILITY_PRESERVATION_CONFIRMED / PRODUCTION_OWNER_EXPERIENCE_AUTHORIZED / SECURITY_POLICY_TARGETS_DEFINED_NOT_APPLIED / MOHEN_HOST_RUNTIME_NOT_CONNECTED / UPSTREAM_STC_GAPS_RETAINED`
- 唯一施工计划：`tasks/implementation/MAB/PLAN.md`（按main现行正文及权威索引定位；本册仅提供B3设计依据）
- 唯一成果总报告：`tasks/results/MAB/墨痕_全平台统一工程交接审查与实施基线_20261201_V1.1.md`（当前内容版本V1.13）
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- V1.22证据核查基线main HEAD：`4d1907e3e1c8a3a2bd61ab0efae8167a3b44f561`（2026-12-11历史起点；不代表当前main）
- 原始初版Blob SHA：`c1534f2f6202eaadb6afa6d862966efe730a2a76`
- V1.21历史main文件Blob SHA：`371515713d77de1945537398e90c1bfab16c361f`
- **长期工程约束：墨痕2.0不是重新开发M5。** M5既有代码、服务、数据库对象、Runner/Registry、业务状态机、发布链和生产数据必须先核对并优先KEEP/ADAPT；PDW是产品体验升级与既有能力接续，只有证据确认真实缺失时才ADD。
- PDW-06 R4屏幕级体验基线：Blob SHA `0102249b419409ee6696347db81ce9527b0e9435`；PDW-00—06最终签收成果及R4依Owner决策MAB-PDW-RETRANSLATION-01仅作为本专项产品体验验收依据；全局产品语义权威为MHKA-02及其唯一详细体验下位合同；MHKA-00—05及专业合同继续承担技术约束。
- **时效与适用范围：** 带日期或提交号的现状、授权和审计结论仅代表核验时点。现行设计条款按对应专业合同执行，施工顺序见PLAN §3.4，运行事实见CAPABILITY_STATUS及原始回执。P1-02/E-04的Owner专项依据为OWNER_WORKING_AGREEMENT §6（STC06-HOST-20261222），生效点为Owner另行启动本地；当前接线及验收见§13.6.1、§18.6。历史限制不覆盖后续明示授权，授权不证明已接通。 本图册各处“另行授权”“本轮不施工”按原阶段和具体动作理解。STC-06本地执行先匹配工作协议§6，已覆盖的操作不重复请示，超出范围只暂停对应动作。保持合同、专业准入和用户业务授权。H编号标识风险或缺口，按执行协议§5区分施工、验证与真实外部阻断。

- 本轮修订日期：2026-12-20
- V1.41增量（PLAN §3.3 B3第四项定点修正）：按Owner授权，将唯一B3施工图册重组为第0—9章及附录A—D；原有工作面、KNO、技术合同、Mapping、施工控制、验收、交接和历史证据按职责归位；WATCH与Personal Space分离；Studio/Admin历史补充归并；KNO按知识生产逻辑排序；建立稳定条款ID和新旧章节索引。保留40项Mapping及KNO原ID、全部既有HOLD/DEFER/NOT_RUN/NOT_VERIFIED、历史证据与Owner决策；不修改MHKA/专业合同定义、不改变生产工程事实、不授权代码/数据库/权限/Runtime/部署变更。
- V1.42增量（PLAN §3.3 B3第五项独立复核与收口）：独立复核V1.41的权威归属、章节索引/引用、内容迁移继承、施工可执行性、40项Mapping及限制状态；删除§3.7重复标题；将原§15.2阶段C准入结论明确标注为2026-12-05历史快照；修正第9章当前施工入口、阅读路线、阶段C授权表述及版本指针；同步必要外部当前引用。保留40项Mapping、16个KNO稳定ID、11个B3稳定条款ID及全部既有限制；不改变设计语义、专业定义、生产工程事实或授权范围。
- V1.43增量（2026-12-20，平台Owner/管理角色/内容使用者统一治理）：修正§11.6.4 P1发布责任路径及§11.6.5角色矩阵；明确项目所有权与管理Grant分离、Owner可委托管理、内容使用者身份独立、审核/发布/撤回权限组合及审计撤权要求。OwnerReleaseConfirmation仅在明确保留给Owner的事项触发。未修改代码、Schema/Migration、RLS/GRANT、生产数据或部署。
- **V1.46（2026-12-20，Owner审批链去重规则定点核查与工程表达补充）：** 在既有§1.2、§2.3、§5.2及Admin §11.6.4—§11.6.5中引用SECURITY_ACCESS_CONTRACT §14.3.1，落实AccountRef识别、连续普通节点边界、最高适用节点Grant校验、独立责任不可合并、跳过记录与Admin/API呈现要求；更新B3-CL-IDENTITY-001。未修改代码、Schema/Migration、RLS/GRANT、生产数据、Runtime或部署。
- **V1.59（2026-12-20，MAB第五步第二阶段WP-G4-06）：** 在既有G-07 Mapping内定点补充GlobalSearch空结果/部分降级/错误状态区分、NotificationCenter现有cursor续页消费、通知异常显式重试及execution_receipts事件来源边界；刷新当前main工程事实和FE/API/Repository/Migration整改落点。保留GL-005生产证据HOLD；不新增搜索/通知服务、API、Schema/Migration、Role/Grant或事件总线，不修改代码、生产数据、Runtime或部署。
- **V1.60（2026-12-20，MAB第五步第二阶段WP-G5-02）：** 在既有EXP §11.4.6/§11.4.7/§11.4.12原位补充EXP-023私有DiscoveryRecord A线设计；区分L7私有参与记录、Studio humanistic_insight工作资产、D04 L4 Finding/G4、PersonalSave与CandidateAccepted；明确不可变修订、证据引用、Owner私有权利、显式D04交接及不得自动晋级。同步刷新X-03当前Route Owner-only、Supabase explore_sessions RLS/Policy/GRANT/Migration Ledger事实。保留H-10/H-12；不新增Mapping/API/Schema/Migration/RLS/GRANT，不修改代码、生产数据、Runtime或部署。
- **V1.61（2026-12-20，MAB第五步第二阶段WP-G5-03）：** 刷新X-04与§11.4.7/§11.4.12当前main工程事实：Live ExploreWorkbench已接入API-018并消费spatialEvidence；topic未传、visuals为空，S5原图叙事未得到当前Live证据；核验Supabase历史空间主张/关联/空间适用性为0、PostGIS未安装、H1/H2受控函数与角色权限边界。将旧UI未接API-018表述明确标记为历史快照；保留S1-S5既有启用门与H-18 PARTIAL/BLOCKED_REAL_DATA。无新设计、Mapping、API/Schema/Migration/RLS/GRANT或工程任务，不修改代码、生产数据、Runtime或部署。
- **V1.62（2026-12-20，MAB第五步第二阶段WP-G5-04）：** 在既有G-05 ContextEnvelopeV1/TypedRefV1/ReturnAnchorV1/TaskReceipt合同内补充C-08（EXP→Studio U0，XWK-004）专属连接设计；明确EXP源端最小上下文、精确Revision/Source/Evidence引用、显式用户确认、Studio U0草稿与真实Task创建边界、幂等/失效/撤回/返回重核。更新§3.7、§11.4.10、§11.9；不新增Mapping/X-05，不复用C-07/PD-05，不改C-01/C-03或其他工作面责任。将§10.9.4旧H2快照中的API-018未接线描述标记为历史状态。EXP-031继续CROSS_CUTTING_NO_SINGLE_MAPPING。无代码/API/Schema/Migration/RLS/GRANT/Runtime/部署修改。
- **V1.47（2026-12-20，MAB第五步第二阶段G3-01/W-01定点补充）：** 补齐WAT-011公开依据链、引用/quote/display分层权限、精确Revision绑定、失败关闭与私有原件隔离；将WAT-021映射至既有PublishedPointer撤回与G5/P08精准失效；明确W-05/G6个人数据责任及D-01复杂媒介DEFER。未新增Mapping、API、Schema/Migration、RLS/GRANT或生产对象；未修改业务代码、生产数据、Runtime或部署。
- **V1.48（2026-12-20，MAB第五步第二阶段G3-02/W-02/W-03定点补充）：** 按mohen-cloud生产只读目录/迁移账复核更新watch_sessions现状；补齐WAT-019显式结束/完成分离、幂等回执、expected_version、session/device scope及旧行隔离目标；确认KAD1目标迁移未应用且不足以直接施工。未修改业务代码、Schema/Migration、RLS/GRANT、生产数据、Storage、Runtime或部署。
- **V1.49（2026-12-20，MAB第五步第二阶段G3-03/W-04定点补充）：** 按mohen-cloud生产只读Storage/资产/rights数据补齐WAT-020媒资缺失、权利未知、原件对象不匹配和UI降级依据；明确access_view/display/quote分层、同Revision回退与私有原件失败关闭。未修改业务代码、Storage配置、Schema/Migration、RLS/GRANT、生产数据、Runtime或部署。
- **V1.50（2026-12-20，MAB第五步第二阶段G3-04/W-05/C-05定点核对）：** 按当前main修正W-05旧工程事实：Personal API/Repository已存在，但Live WATCH Adapter仍NOT_CONNECTED；明确STC-04 Personal/Grant真源与STC-05 WATCH Adapter责任、XWK-009 B线准入边界及WAT-014/015/016/018未准入状态。未新增Personal API/Repository/Schema/Grant或业务代码。
- **V1.51（2026-12-20，MAB第五步第二阶段G3-05/C-03定点核对）：** 复核当前main EXP/WATCH路由与XWK-008/WAT-012 B线准入范围；明确Live EXP↔WATCH尚未接通、Demo参数不能视为Live TypedRef；将C-02 HOME→WATCH当前Live源端空缺与W-01目标端责任准确分开；WAT-013/XWK-013分类7不新增任务。未新增API/Schema/事件表或业务代码。
- **V1.52（2026-12-20，MAB第五步第二阶段WP-G4-01 HOME Live Feed定点补充）：** 定点修正G-02/H-01当前工程事实，明确27项为Demo设计夹具而非生产映射分母；补充L5 artifact_revision→TypedRef、逐卡来源/证据/资格/权利投影、G4-PL当下联系双门、PublishedWork独立卡片模型及READY/SPARSE/EMPTY/HOLD/ERROR语义；依据当前main源码精确列出Live摘要与逐卡消费差异。未查询生产内容、未修改业务代码/Schema/Migration/RLS/GRANT/生产数据/Runtime/部署。
- **V1.53（2026-12-20，WP-G4-01定点复核补正）：** 将B3历史E-01—E-65中的HOME早期工程事实明确限定为历史快照，更新G-02唯一Mapping状态行至2026-12-20 main核验结果；进一步明确READY/SPARSE/EMPTY/ERROR按专题与聚合范围的判定关系，区分空专题、资格HOLD和读取ERROR。未改变WP-G4-01范围/准出结论，未修改业务代码或生产对象。
- **V1.54（2026-12-20，MAB第五步第二阶段WP-G4-02 HOME多视图/多尺度/推荐/附近线索定点补充）：** 在既有§11.3.2/§11.3.3/§11.3.6/§11.3.7内补齐主题视角与知识视图区分、同对象跨视图上下文、语义层级图导航、三类推荐触发与D-02继续DEFER、三类附近线索及位置/空间证据授权边界；登记B3-CL-HOME-NEARBY-001；刷新当前HOME代码/测试事实，保留§10.1及§14历史快照时点。未读取用户设备位置、未查询生产空间数据、未修改代码/API/Schema/Migration/RLS/GRANT/生产数据/Runtime/部署。
- **V1.55（2026-12-20，MAB第五步第二阶段WP-G4-03 HOME跨工作面源端适配定点补充）：** 在中央§3.7新增C-07 HOME→Studio U0连接合同，并在既有Studio U0条款中建立引用；明确C-01/C-02只核HOME源端、HOM-015继承C-02、不扩展STC-05 §11.9.1责任；规定C-07只传最小ContextEnvelope/TypedRef/Revision/Source/Evidence/ReturnAnchor，Studio首份Brief由用户确认提交后才沿用既有Project/ResearchTask API；ProductLevel按SECURITY/API合同与G7真源核验，GL-013未解除时仅HOM-013本地HOLD，不创建roles.creator或新管理岗位。刷新当前HOME/EXP/WATCH/Studio代码与测试事实；未修改业务代码/API/Schema/Migration/RLS/GRANT/Storage/生产数据/Runtime/部署。
- **V1.56（2026-12-20，WP-G4-03工作包内独立反向复核定点补正）：** 保留C-07唯一连接ID及既有职责，补齐HOME来源/证据引用在U0确认后进入既有research_brief AssetRevision sourceRefs/dependencyRefs、payload及ResearchTask checkpoint/task snapshot的持久化合同；要求现有ResearchTask API校验并透传最小origin_context，幂等指纹覆盖来源上下文，避免同一请求键复用不同HOME来源。该补充复用现有API/Asset/Task JSON与引用关系，不新增API路径、数据库列/表或第二上下文库；未修改业务代码或生产对象。
- **V1.57（2026-12-20，MAB第五步第二阶段WP-G4-04 Global Host/Context/Session连续性定点核验）：** 在既有§13.6.1原位刷新main工程事实，核验唯一Root Host、路由工作面识别、六个Adapter、Demo/Live隔离、TaskReceipt/ExecutionReceipt/Checkpoint层级及M5 ResearchTask/ResearchEvent接线；补充Adapter任务订阅尚未接通、Live Envelope/Receipt/消息反馈未接通、M5事件Route缺少private/no-store及Operator角色标签未体现动作范围Grant的工程差异。按SECURITY_ACCESS_CONTRACT §14.1修正既有Owner/Operator读取表达为Task Owner或有效动作范围Grant；不新增C-ID、Host/Agent/Task/Receipt/消息中心/API路径/Schema/表。未修改业务代码、Schema/Migration、RLS/GRANT、生产数据、Runtime、Provider或部署。
- **V1.58（2026-12-20，MAB第五步第二阶段WP-G4-05 Global Navigation/Account/Session定点核验）：** 在既有G-03与§2.2屏幕级参数表原位补齐AccountStatus展示边界、注册邀请码UI、登出撤销真实性及平板导航断点；在既有§2.3/§11.10补充全局字体缩放控制（100%—200%，仅当前应用会话状态、不新增服务端持久化）。明确ProductLevel/ManagementRole/ProjectRole/Owner/Content User/PrincipalStatus/LinkStatus分离，不重开身份架构或Owner既有裁决；GL-002仅导航呈现、不重审Admin服务端授权。未修改业务代码、API、Schema/Migration、RLS/GRANT、生产环境变量、生产数据或部署。

- **V1.74（2026-12-27，A18-W1b施工级增量）：** 在G-03及§11.7.3原位补有效等级/申请/权限、PersonalGrant消费与撤回的正式设计引用；身份请求级、产品等级与物理合同见SECURITY/API/PERSISTENCE及Admin V1.6。保护旧权限/导航及Grant生命周期证据，保留真实平台Issuer/资格政策和个人授权粒度/期限签认HOLD；40 Mapping/308母集结构不变，不声明生产权限已用。

- **V1.75（2026-12-27，A18-W2a委托与研究链）**：§11.5.11.3.1补多轮Clarification、真实起点/恢复、任务计划及合法来源Reader行为；只补确切施工缺项并衔接AGENT_PRO、Protocol、KALC/API/Persistence，保护既有U0和现有局部运行证据、不新增Mapping/专业方法、未实施产品代码。

- **V1.76（2026-12-27，A18-W2b1）**：§19.19/.20与§19.15/.16归位AGENT_PRO KAD6.3、P5契约§9.6—9.7及Protocol/Persistence：W/A/P实际stage job和候选/版本/回执、六类L5/action、P08精确闭包，实际HOLD局部保留。未改Registry、代码及生产。

- **V1.77（2026-12-27，A18-W2b2）**：§11.5.11.3.2补U1可追溯决定、I02—10认识、H1/H2/H3具体接续、版本、合法媒资、精确U4和后续研究；现有五关口/业务真源不变，设计增量未实施生产。

- **V1.78（2026-12-27，A18-W3a）**：C-06及共享设计引用AGENT §9、EXPERIENCE §11、API §14、Persistence §6.5.4及产品体验，精准独立会话/摘要/信号/提示/提案、八连接具体字段、L6和回执层级。已有真实Studio/偏好/通知局部正证保留，未启用真正新Runtime或授权。

- **V1.79（2026-12-27，A18-W3b）**：§11.6.14纠偏所有HOLD转Owner历史投影，Admin V1.7四队列具体分流、对象/权利/影响、正式出版/预约/设置范围，API/Persistence/SECURITY同步。仍不授予真实预约/配置/发布或执行权限。

- **V1.80（2026-12-27，A18-W4a）**：§11.8.9 WATCH策展稳定键、确认投影、独立章节/片段、精确公开依据与媒资上下文；现有Session/消费守卫不回退，C-05/D-01/D-02保持现行门。

- **V1.81（2026-12-27，A18-W4b）**：§11.7.13.1个人权利/保留与账户生命周期，L7/L8真实同意及D00准入（不直接写知识）；实际保留策略、真实授权与独立工程仍HOLD。

- **V1.82（2026-12-27，A18-W5a）**：HOME V1.2与EXP V1.3三视图/多父路径、逐边消费/DiscoveryRecord A线与图见两门，API/Persistence/Experience同步，保留现有HOLD。

- **V1.83（2026-12-27，A18-W5b）**：G-06双容器200%可达性与§18.6统一验收索引，既有U07/API及Batch20原证据分层，未运行/尚未整改的产品不升级。

## 0. 文档身份、权威、范围与阅读规则

### 0.1 当前文档身份与施工效力
本册继续使用唯一文档ID `MAB-B3-BLUEPRINT-01` 和原路径；本次重组只改变内容组织、章节定位和引用索引，不新建并列图册，不改变PLAN唯一施工计划权威，不改变MHKA/专业合同定义权。

### 0.2 权威关系、适用范围与PDW任务级例外
##### 11.1 体验权威与禁止重新解释

1. **全局产品语义权威：** 产品行为、工作面身份、状态语义及全局体验原则由MHKA-02定义；`specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md`是MHKA-02授权的唯一详细体验下位合同。
2. **本专项体验验收依据：** Owner决策MAB-PDW-RETRANSLATION-01明确，PDW-00—06最终签收成果作为本专项产品体验验收依据，PDW-06 R4作为屏幕级布局/视觉/交互基线。该任务级授权覆盖本次阶段B原B3纠偏，不把PDW/R4提升为全局并列规范性定义权威，也不取代MHKA-00—05及专业合同的架构、知识、Agent、API、安全和工程约束。
3. 不重新讨论产品定位，不重新制作原型，不修改PDW原型。发现R4表达缺陷时，只能提交具体位置、可验证影响和最小修订建议；不得自行改变设计。
4. 本专项Owner已明确授权：Owner负责产品取舍与正式签收；技术转译、架构一致性、工程可实现性、合同完整性及独立自检由执行方承担。
5. 七个工作面是全局底座加六个内容工作面：全局底座、HOME、EXP、Studio、Admin、Personal Space、WATCH。全局MoHen是唯一全局伙伴，不得为各页面创建互不继承的独立Agent身份。


### 0.3 原阅读与执行规则（继承原§0）
#### 0. 阅读与执行规则

> **PLAN V1.43历史身份说明（已由V1.2当前状态取代）：** 本册V1.0是原B3初版施工图成果，原始38项Mapping与历史自检记录继续保留，不直接作废；本轮统一状态为ISSUED_PENDING_REVIEW。原B3-R独立阶段已取消：设计权威审查和B0/B1/B2继承复核分别在B0、B1、B2完成；本册由本轮B3在B0—B2准出后继承复核，实际修订受影响的Mapping/施工内容并形成最终施工图版本。本册当前不是最终施工基线，不得据此启动B4或阶段C。MAB-ENG-01资料库任务书不构成当前施工输入或独立权威。

##### 0.1 本轮唯一输入与跨层继承

1. **B0现行权威：** 融合后的MHKA-00—05及其授权专业合同；产品体验以MHKA-02及其唯一详细体验下位合同为准。PDW总索引/R4/七份专项规范只作为签收来源和历史追溯证据；原B0.10/B0.11结论保留历史效力，不再作为当前体验规范入口。
2. **B1最终结果：** 阶段B总报告V1.1 §B1.1—B1.9及附录A，原38项稳定Mapping、当前工程事实、E-01—E-65证据索引、全部HOLD/DEFER/NOT_RUN/NOT_VERIFIED。B1起始HEAD至本轮B3起始HEAD的13个提交仅修改AGENTS、CURRENT、AUTHORITY_INDEX、progress和阶段B总报告，没有生产源码、测试、迁移、PDW或专业合同变化；故B1源码/数据库只读事实按其精确证据范围继承，不升级为运行PASS。
3. **B2本轮最终结果：** 阶段B总报告V1.1 Blob 本轮融合复核章节（以阶段B总报告当前main版本为准）中的B2.1—B2.6；尤其B2.2.1原38项最终双轴裁决、B2.3跨面真源、B2.4 H-01—H-16/D-01—D-03、B2.5授权边界、B2.6自检。不得重裁B2已通过事项。
4. **原B3施工图：** 唯一历史初版为本文件V1.0，原始Blob SHA `c1534f2f6202eaadb6afa6d862966efe730a2a76`；本轮从main实际读取Blob `9f2302c644d79124c417726b61ea0c660df5a10b`并在原文档上修订。原38项Mapping ID及施工图责任全部保留。
5. **PDW来源输入：** 使用当前PDW交付包总索引V1.3、R4 HTML当前Blob及七份专项规范作为设计来源定位/追溯；现行执行输入必须读取MHKA-02及其唯一详细体验合同、MHKA-03—05及适用专业合同。不得依赖PDW-00—PDW-06历史过程文件，不修改任何PDW签收成果。
6. **原B3-R历史问题：** 只继承仍有效且已归入B3的PDW03-H13证据边补强、PDW05 U-006样例语义校正等事项；不重启B3-R，不把其旧Owner待决状态覆盖本轮Owner正式回执。

##### 0.2 分类、双轴裁决与施工状态

实施性质与工程处理动作严格分轴，禁止混写：

| 原38项B2历史实施性质 | 数量 | 原38项B2历史工程处理动作 | 数量 |
|---|---:|---|---:|
| UI_ONLY | 5 | KEEP | 5 |
| ADAPT_EXTEND | 13 | ADAPT | 17 |
| NEW_ENGINEERING | 10 | REPLACE | 3 |
| HOLD | 10 | ADD | 12 |
| DEFER | 0 | DEFER | 1 |
| **合计** | **38** | **合计** | **38** |

- KEEP：保留已证有效实现/专业合同，不复制真源。
- ADAPT：在B2明确边界内适配既有对象、调用链或呈现。
- REPLACE：仅替换B2明确指定的局部呈现对象，不得解释为系统重建。
- ADD：表示缺失能力的未来处理方向；不代表已获生产实施授权。
- DEFER：不纳入当前最小施工范围，只有满足专门重启条件后再评估。
- HOLD：受影响动作停止；只有解除条件、专业授权及对应真实验证全部满足后方可重启。
- NOT_RUN：本轮没有实际执行。
- NOT_VERIFIED：当前证据不足，不能推定通过。

原38项B2分类统计不新增、不删除、不合并、不重编号任何原Mapping；本轮另新增G-07与X-04两项Mapping。

**本轮新增分类裁决：** 原38项B2分类统计保持历史。新增G-07为ADAPT_EXTEND+ADAPT，X-04为NEW_ENGINEERING+ADD。当前40项合计：实施性质UI_ONLY 5、ADAPT_EXTEND 14、NEW_ENGINEERING 11、HOLD 10、DEFER 0；工程动作KEEP 5、ADAPT 18、REPLACE 3、ADD 13、DEFER 1。所有HOLD/DEFER均作为前置条件、禁止事项、待授权依赖或验收门进入施工图；不得将其转化为已授权施工指令。

##### 0.3 开发平台接手纪律

1. 开始任何实际施工前，先由Owner按阶段C独立授权明确批次、代码/API/Schema/RLS/Runtime/CI/部署范围；B3本身不授权写入。
2. 施工前读取本册对应Mapping、V1.1对应B2裁决、当前main精确文件SHA及专业合同。若Blob SHA变化，先做差异影响核验，不得照搬旧图。
3. 对本册没有证据的字段、表、接口、事件、状态值，不自行补造；提出最小合同差异，受影响单元HOLD。
4. 每个受授权批次记录精确输入对象、输出对象、请求主体、Owner/Project作用域、状态变化、幂等键/版本条件（仅按现有合同）、失败回执、测试原始证据及回滚点。
5. 任何目标端均重新鉴权。URL、query、客户端状态、ContextEnvelope、Receipt、Checkpoint、历史浏览记录或返回锚点都不是权限票据。
6. 不允许以静态组件存在、模拟回执、UI按钮、测试夹具、不同作品拼接、CI绿灯或Owner原型签收冒充真实端到端PASS。

---


### 0.4 稳定引用标识与新旧章节索引
| 稳定条款ID | 规范性规则/合同 | 当前新结构位置 | 原位置/历史定位 |
|---|---|---|---|
| B3-CL-UX-001 | 全局视觉参数、导航/Footer/移动底栏共享参数 | 第2.2节 | 原§11.2参数表 |
| B3-CL-STUDIO-001 | Studio单一中心舞台、五阶段、资料抽屉及全局MoHen边界 | 第3.3节 | 原§11.5.11 |
| B3-CL-ENV-001 | ContextEnvelope产品语义、Agent投影、API传输、机器实现及权限重核责任 | 第1.1、3.7、5.2节 | 原§2.4、§3.7、§13.1 |
| B3-CL-API-001 | API目标合同与当前Route事实证据分离 | 第5.2节、附录A、§8.3 | 原§13.2—13.3 |
| B3-CL-HOST-001 | 唯一Host、三条状态轴与跨工作面协作边界 | 第1.1、2.2、3.7、6.1节 | 原§11.2、§3.7 C-06 |
| B3-CL-RUNTIME-001 | Host UI、Adapter、类型、Live Runtime、Task/Event/Receipt证据层级 | 第2.2、3.7、5.2、6.1节、附录A | 原§3.7、§9、§11.8.1、§11.9.1、§13.6.1、§14 |
| B3-CL-PDW-001 | PDW-00—06/R4在MAB-PDW-RETRANSLATION-01范围内的任务级体验验收例外 | 第0.2、1.3及第3章 | 原文件头、§11.1 |
| B3-CL-REG-001 | Registry Job声明、Method Binding逐方法绑定、Executor及实际执行证据分层 | 第4章KNO-004/005、5.2、7.1、8.3节 | 原§19.19.3、§19.20.5、§19.21 |
| B3-CL-AGENT-001 | Skill身份、Agent调用、实际运行与独立Gate签发的证据层级 | 第4章KNO-004/005、5.2、7.1、8.3节 | 原§19.19.6、§19.20.7、§19.21.4 |
| B3-CL-HIST-001 | 当前入口指针、历史冻结输入、工程事实时点与历史证据效力 | 第0.3—0.5节、附录A/C/D | 原文件头、§1、§19.0及历史记录 |
| B3-CL-ACC-001 | 设计完成、代码存在、隔离验证、真实运行、生产验收、专业Gate及Owner签收层级 | 第7—8章 | 原§7、§10.9、§12、§13.9、§15、§19 |
| B3-CL-IDENTITY-001 | 统一身份/资格合同的请求上下文、授权重验、人机责任链、连续普通审批节点去重及Admin工程映射 | 第1.2、2.3、5.2、3.4节（§11.6.4—§11.6.5） | 原§2.3、§2.6、§11.6.4—§11.6.5、§13 |
| B3-CL-HOME-NEARBY-001 | HOME附近线索三类语义、位置来源/授权、SpatialEvidenceClaim、范围/精度/时效与失败关闭边界 | §11.3.3、§11.3.6—§11.3.7 | 本次MAB WP-G4-02定点补充 |

**三层定位规则：** 第一层保留Mapping/KNO及其他正式业务ID；第二层以B3-CL稳定条款ID定位可独立引用的规范性规则；第三层记录本版本章节位置。章节迁移只更新第三层，不重命名、合并或重编号第一、二层ID。历史审计继续引用当时版本、Blob SHA和原章节号。

### 0.5 原章节到新结构的定位总表
| 原位置 | 新位置 | 处理方式 |
|---|---|---|
| 文件头、§0、§11.1 | 第0章 | 身份/权威/阅读规则归一；稳定ID索引新增 |
| §1、§18.1—18.2、§18.5 | 附录A | 日期化工程事实与证据快照 |
| §2、§3.8、§17有效原则 | 第1章 | 全局不变量、身份与授权边界 |
| §3.1、§11.2、§11.10 | 第2章 | 全局底座、唯一Host、共享视觉与响应式 |
| §3.2、§11.3 | 第3.1节 | HOME施工要求与屏幕级合同合并归位 |
| §3.3、§11.4 | 第3.2节 | EXP施工要求与屏幕级合同合并归位 |
| §3.4、§11.5及其子节 | 第3.3节 | Studio施工要求归一，修正原11.5.11位置错乱 |
| §3.5、§11.6及其子节 | 第3.4节 | Admin施工要求归一 |
| §3.6中的P类、§11.7个人空间内容 | 第3.5节 | Personal Space独立成工作面 |
| §3.6中的W类、§11.8及§11.7.5 | 第3.6节 | WATCH独立成工作面 |
| §3.7、§11.9 | 第3.7节 | 跨工作面旅程与交接归一 |
| §19.1—19.21领域合同 | 第4章 | 按知识生产逻辑重排，KNO ID不变 |
| §12、§13、§11.7.6—11.7.8 | 第5章 | 通用技术实现合同归一 |
| §9、§14 | 第6章 | Mapping唯一责任登记与状态矩阵 |
| §5、§6、§8 | 第7章 | 状态、依赖、责任、授权、回退 |
| §7、§10.9、§15 | 第8章 | 验收、独立复核与阶段准出 |
| §16 | 第9章 | 本地执行交接 |
| §4、§10.1—10.8、§18.3—18.6、§19.0/19.3/19.4 | 附录C | 历史审计与过程证据，原样保留 |
| 全部散落版本记录 | 附录D | 统一版本演进记录 |

外部引用的当前定位必须采用稳定ID＋本版本章节位置；历史材料保留原版本和原章节号，不强制改写。逐段迁移底稿：`tasks/results/MAB/MAB-B3_V1.40到V1.41_逐段内容迁移台账_20261217_V1.0.csv`，覆盖原B3全部1,588个非空段落块，记录原行范围、来源标题、新位置、迁移方式及待第五项独立复核状态；该台账是本次结构迁移的工作证据，不是第二套施工依据。

## 1. 全平台设计基线与不可变原则

### 1.1 全平台统一目标结构与不变量（继承原§2）
#### 2. 全平台统一目标结构与不变量

##### 2.1 全局装配

目标装配关系（逻辑责任图，不是已批准的组件代码或Schema）：

```text
RootLayout
├── GlobalNav
├── MainRoute
│   ├── HOME
│   ├── EXP
│   ├── Studio
│   ├── Admin
│   ├── WATCH
│   └── PersonalSpace
├── GlobalFooter
├── MobilePrimaryNav
└── MohenHost (exactly one)
    ├── Mark / Presence
    ├── Hint
    └── Panel
```

RootLayout只负责一次装配和共享视觉承载，不负责业务授权、Agent调度、任务持久化或知识生产。每个工作面只提供本面最小情境输入，不另挂Host。全局导航和账户入口只表达可达性；每个页面/API仍由服务端重新鉴权。

##### 2.2 唯一真源与禁止复制

| 对象/领域 | 唯一语义Owner/真源 | 其他工作面允许持有 |
|---|---|---|
| Principal / Account / Session / AccountStatus | SECURITY_ACCESS_CONTRACT与认证Session | 可信主体引用及最小展示投影；不得接受客户端自报身份 |
| ProductLevel | SECURITY_ACCESS_CONTRACT §12.1 | reader / explorer / creator展示值；不代表角色或权限 |
| Project / Membership / ProjectRole | 对应Project/身份合同 | Project typed ref及经服务端核验的成员状态 |
| GovernanceGrant | SECURITY_ACCESS_CONTRACT | 具名授权引用；目标端重新核验对象/用途/动作/期限 |
| PersonalDataGrant | **SECURITY_ACCESS_CONTRACT §12.2唯一语义Owner** | API只传递申请/查询/撤回；PERSISTENCE只做物理绑定；默认DENY |
| ReviewerDecision / OwnerReleaseConfirmation / AssetReviewDecision / Gate资格 | 各自专业合同及独立签发主体 | Admin只读聚合/投影，不得合并或代签 |
| D00—D05 / L0—L5 / G0—G5 / Registry / Runner | MHKA与M5专业合同唯一生产链 | 精确引用、状态投影；不建第二条链 |
| 13类知识资产 / AssetRevision / Work / WorkRevision | KALC及M5作品真源 | typed ref、revision、合法摘要 |
| PublicationSnapshot / PublishedPointer | M5发布真源 | 当前精确发布指针只读引用 |
| WATCH资格 / purpose / consumer / scope / rights / 媒资 | M5资格及媒资合同 | 每次请求检查结果，不保存为永久授权 |
| WatchSession / Progress | API-081与PERSISTENCE §6.4（当前HOLD） | 只有获授权且通过验证后才能读取/写入的个人进度 |
| Personal Space A—H | Personal Space规范及各专业合同按职责分工 | 只持有源对象typed ref与必要个人域数据；不复制知识/作品正文 |
| EXP八类对象/事件 | EXPERIENCE_CONTRACT | 合法对象引用、版本和状态摘要 |
| ContextEnvelope / TaskReceipt | EXPERIENCE_CONTRACT | 最小情境引用/产品任务回执；不是权限票据 |
| Agent Context Projection | AGENT_CONTRACT | 从合法Envelope投影的最小上下文 |
| DelegationEnvelope / ExecutionReceipt / Checkpoint | AGENT_PRO | 执行委托/执行回执/恢复引用；不替代产品TaskReceipt |
| UI呈现状态 | 各工作面组件 | 本地状态；不得成为持久业务真源 |

A—H是八组个人对象/数据责任，不等于八张表。个人收藏/札记/兴趣/旅程不得混入L0—L5知识Truth、Studio项目资产或Admin治理审计。
##### 2.3 身份与授权上下文映射

身份、产品等级、项目成员资格、管理岗位/Grant、作品Reviewer资格和专业Gate资格的唯一语义及生命周期由`specs/SECURITY_ACCESS_CONTRACT.md` §12、§14定义；本节只规定全平台装配与跨工作面传递的最小上下文，不形成第二套身份体系。

- 每个受保护请求由可信Session派生Principal/Account及当前账户状态；再按具体Project、对象Owner、ACTIVE Membership、有效GovernanceGrant或Credential、对象Revision、动作、用途、期限和当前撤权状态校验。客户端ActorRef、产品等级、岗位名称、导航入口或历史队列状态均不是权限凭据。
- ProductLevel、ProjectMembership/ProjectRole、ManagementRole/GovernanceGrant、ReviewerCredential/GateCredential分别承载平台能力、项目成员、管理权限和审核/专业资格；跨工作面仅传递经过服务端验证的引用/状态投影，不允许相互推导。
- ContextEnvelope/TaskReceipt只携带最小业务情境与任务回执，不携带或替代授权。目标端必须重新鉴权，不继承来源页面已显示的权限。
- Agent/Runner/系统机器的调用身份、触发规则、授权依据与真实人类Actor须可追溯；不得把Agent或机器显示为授权主体、人工审批人或专业签发人。
- 去重身份只使用可信Session派生的AccountRef；PrincipalRef用于自然人身份/独立性核验，不得把同一Principal下不同Account自动合并。目标工作面必须重新鉴权，不能继承来源工作面的去重结果或历史审批缓存。


##### 2.4 最小交接Envelope、Receipt与Checkpoint责任

1. 工作面适配器只提供当前用户可见且有权访问的typed object ref、精确Revision、当前Focus、来源引用、用户显式意图及ReturnAnchor；不上传整个个人空间或全量Project上下文。
2. **ContextEnvelope产品语义**由MHKA-02及其唯一详细体验下位合同`MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` §2.3定义；它只携带最小情境引用，不携带权限。TaskReceipt是产品层任务/用户可观察动作的回执，必须与专业执行回执区分；不得将TaskReceipt的机器字段或传输格式误当作ContextEnvelope语义权威。
3. **Agent Context Projection**由AGENT_CONTRACT §7—§8拥有；只从合法Envelope投影上下文，不创建第二个情境真源。
4. **DelegationEnvelope / ExecutionReceipt / Checkpoint**由AGENT_PRO拥有；ExecutionReceipt记录专业执行/Provider调用结果、版本/费用/贡献及执行状态；Checkpoint用于精确恢复。它们不得与TaskReceipt合并为一个泛化Receipt。
5. API_TOOL_CONTRACT §10.4负责ContextEnvelope/TaskReceipt的序列化、校验、鉴权和跨服务传输；MHKA-05及授权专业合同负责机器类型、服务端权限重核、持久化与Runtime实现；PERSISTENCE_BINDING_CONTRACT负责获授权后的物理字段、版本、审计和恢复映射。任何新增HTTP路径、字段、事件、Schema、迁移和存储均须另行授权。
6. 目标端重新读取Session、对象、Revision、Owner/Project、Membership/Grant、G5、purpose、consumer、scope和rights；失效时拒绝恢复，不复活旧权限、缓存或租约。

##### 2.5 状态、失败与恢复原则

- 呈现、交互、产品任务、专业执行、资格/权限是不同状态轴。收起/静音不取消任务；取消必须显式且有服务端回执。
- UNKNOWN/冲突/证据不足是合法结果，不得升级为确定史实或语义关系。
- malformed/stale reference、unauthenticated、forbidden、revoked、expired、revision conflict、runtime unavailable、partial result均需明确状态；拒绝类失败关闭。
- 恢复时重新读取唯一真源并重验权利/资格/权限；Checkpoint过期、Revision变化或授权撤回时不得恢复旧上下文。
- 回滚只恢复仍合法的旧路由/呈现版本，不恢复旧权限、不重放已撤销Grant、不复活旧缓存；DB与对象存储回滚必须另经专业授权和真实演练。




### 1.2 M5与身份权限专业施工边界（继承原§3.8）

**统一身份/授权工程映射（本节是派生施工约束，不定义第二套身份合同）：** 唯一身份、产品等级、成员资格、管理授权、Reviewer/Gate资格及其生命周期以`specs/SECURITY_ACCESS_CONTRACT.md` §12、§14为准；治理权归属与人机责任原则见MHKA-00 §2.1，产品界面表达见MHKA-02 §15.4。§2.3只说明全平台请求上下文，不重复定义身份类别；本节只约束M5施工链如何调用统一合同，不得自行增设角色、审批人或授权语义。

- 审批主体和授权条件按SECURITY_ACCESS_CONTRACT §14.1—§14.3执行：平台ProductLevel Approver、Project Owner/有效`membership.approve` Grant持有人、Owner/有效GrantIssuer、专业政策指定Credential Issuer分别处理对应事项；缺少指定主体、有效授权或证据时进入`PENDING_AUTHORITY/HOLD`，不得默认转交Owner、Operator、Agent或机器。
- 每条请求/执行链必须区分requester、executor/actor、grantor/issuer、approver/decision maker和accountable human。Agent代发起时保留真实Principal、明确意图和委托/Grant引用；系统机器代执行时保留触发规则、执行身份、授权依据和Receipt。ActorRef、ContextEnvelope、前端岗位标签、队列状态均不是权限票据。
- 服务端每次敏感请求重验Session、Principal/AccountStatus、ProjectMembership、有效Grant、Credential、对象/Revision、动作、用途、期限及撤权状态。UI隐藏按钮、岗位名称、ProductLevel、Agent建议或历史审批快照不能代替有效授权。
- 内容链分离机器前置检查、ReviewerDecision、AssetReviewDecision、专业GateDecision、OwnerReleaseConfirmation及Operator发布/撤回动作。Creator（包括Owner本人作为Creator）不得审核自己的作品；普通审核与发布可按有效政策兼任但分别留痕；专业Gate独立签发。
- 设计合同与工程事实分离：本节不证明Schema/API/RLS/GRANT/Session撤权/Agent Actor透传已实现，不授权本地施工、生产权限变更或部署。真实验收须按Security合同逐主体正反测试。
- 同一账户连续普通审批节点去重唯一按SECURITY_ACCESS_CONTRACT §14.3.1执行；本册不另定义去重身份键、可合并节点或授权语义。任何工程消费者必须以可信Session派生AccountRef，先验证最高适用节点Grant，再执行节点跳过；不可合并责任和审计字段按该合同保留。


### 1.3 Live-first与M5既有能力保全原则
墨痕2.0不是重新开发M5。M5既有代码、服务、数据库对象、Runner/Registry、业务状态机、发布链和生产数据必须先核对并优先KEEP/ADAPT；PDW是产品体验升级与既有能力接续，只有证据确认真实缺失时才ADD。PDW-00—06/R4仅在MAB-PDW-RETRANSLATION-01授权范围内作为体验验收依据，不取代MHKA及专业合同的规范性定义权。原始Owner裁决见附录B。

## 2. 全局架构与共享工程底座

**职责分层：** 原§3.1只承担全局Mapping责任、覆盖范围、追溯与验收映射；原§11.2承载全局共享体验、唯一MoHen及Host相关屏幕级合同；原§11.10承载通用响应式与无障碍规则。三者各自职责不同，不构成并列重复定义。

### 2.1 全局体验底座Mapping施工责任（继承原§3.1）
#### 3.1 全局体验底座（G-01—G-07）

> **当前状态解释（2026-12-06）：** 本节G-01/G-03/G-04/G-06映射正文中部分“当前工程事实”“当前未运行”等表述，形成于早期施工图核查时点，属于历史基线快照；不得覆盖V1.12 §11.2的最新事实回填、CURRENT.md及progress.md中MAB-STC-01-RECTIFY-01的后续证据。当前全局壳与Host实现参数以§11.2为准；本地真实浏览器证据为`LOCAL_BROWSER_VERIFIED`，不等于部署浏览器验证或Owner体验签收。G-05真实Runtime/Receipt/Checkpoint链仍为HOLD，未因UI整改而解除。

##### G-01｜根级统一父壳与一次性全局装配

- **Mapping/分类：** G-01；`UI_ONLY + ADAPT`。
- **设计来源：** R4父壳；PDW-00 §10.15—§10.16。
- **目标行为：** 六工作面共享唯一根壳；导航、页尾、移动主导航只装配一次；唯一MohenHost由G-04承担。
- **当前证据（2026-12-06 回填）：** 根布局已一次性装配 GlobalNav、GlobalFooter、MobilePrimaryNav、MohenHostProvider/MohenHost；六工作面未发现第二套全局壳实例。视觉参数见§11.2 回填表。
- **施工处理：** KEEP Next根layout、GlobalNav入口；ADAPT根装配顺序与共享容器；ADD仅限G-03明确的GlobalFooter/MobilePrimaryNav挂载点。Host挂载槽由G-04定义，本图不实现Runtime。
- **输入/输出：** 输入为当前路由、Session展示投影、视口与工作面情境；输出为一次性共享壳和主内容容器。不得从路由参数推断权限。
- **数据/状态：** 无新增业务数据表；布局状态只保留呈现层信息。六路由不能各自复制GlobalNav/Footer/Host。
- **异常：** Session读取失败时保留安全匿名导航，不显示伪造角色；共享组件加载失败不得阻断主工作面内容；小屏导航不得遮挡内容或焦点。
- **责任/依赖：** 前端共享壳负责现有装配。G-02/G-03/G-04/G-06是整体验收关联项，不是使用已有根壳的前置。真实Host按G-04/G-05及§13.6.1实施。
- **验收：** 六路由DOM中GlobalNav/Footer/MobileNav/MohenHost各最多一份；刷新/深链仍装配一致；无重复页尾、嵌套主壳或横向溢出；匿名/登录/多角色展示与服务端拒绝行为分离。当前均未运行，后续H-16/R-01。

##### G-02｜HOME六视角、27项设计数据与L5/G5合法读模型接入

- **Mapping/最终裁决：** G-02；`ADAPT_EXTEND + ADAPT`。本轮按B1.3校准：G-02只负责HOME数据/读模型接入；历史导航职责全部并入G-03，不新增或重编号Mapping。
- **设计来源：** PDW-06 R4 HOME整合表达；HOME V1.1 §9.1—§9.6；MHKA-02 §13.3、MHKA-03；PDW-00全局规范只作为共享壳输入。
- **专业合同：** KALC（资产/权利/修订）、API_TOOL（读取服务）、PERSISTENCE（只读模型物理绑定）、SECURITY（主体/授权）、EXPERIENCE（情境/状态）。
- **当前工程事实（2026-12-20 main静态源码核验；未查询生产数据库）：** HOME已存在readHomeDiscoveryFeedAction与G5 visual_stage只读摘要链，按六个topicKey隔离世界投影，并读取同run的story/evidence/timeline/visual摘要；但Bridge未向HOME输出逐项artifact_revision、真实对象/修订、typed source/evidence refs、逐项资格/权利及present_connections，Feed只形成摘要而非Live卡片。生产G5记录数与当前内容覆盖本包未重查，保持NOT_VERIFIED。27项仅为Demo Fixture，不要求与生产对象一一匹配。
- **施工处理：** KEEP六类L5读模型、Repository及合法资格Reader；ADAPT HOME主题/视角到既有读模型和Bridge；仅在证明无等价能力时提出最小Feed/API适配，不创建27张表、不复制L5、不把agent_context当公开展示模型。
- **数据/API/事件/权限：** 每条展示项必须引用typed object、精确revision、source/evidence、认识/冲突状态、G5 visual_stage、purpose、consumer、scope、rights；按用户/主题/来源隔离。只读读取，不新增用户写入事件；API不得绕过G5或把无资格内容作为已证事实展示。
- **依赖/责任：** HOME Owner、ReadModel/G5 Owner、API/Persistence/Security专业Owner；依赖六类L5真源、G5资格Reader及主题隔离证据。
- **验收/回归：** 六视角分别使用正式topicKey；27项Demo Fixture保持稳定身份/顺序并与Live隔离；Live逐卡独立绑定真实typed objectRef@revision、source/evidence、G5 visual_stage、purpose/scope/consumer及rights；topicKey隔离、撤权/修订失效拒绝；R-02/R-03及数据/权限负例。不得把27项Fixture当作27条生产内容映射分母。
- **失败/恢复/回滚：** 读模型缺失、键不匹配或G5不合格时安全空态/UNKNOWN；不降级到全局最新投影；恢复后重读真源/资格；回滚仅撤销本次HOME适配，不回滚或改写L5/G5真源。
- **HOLD/DEFER：** 27项映射、主题隔离及G5 visual_stage未证前，不得宣称HOME Feed可用；D-02缺证据语义推荐保持DEFER。
- **专业授权门：** 本B3仅形成施工图；任何API、读模型、G5资格、Schema、权限或生产接线修改均需对应专业Owner和阶段C批次授权。

##### G-03｜全局桌面/移动导航、账户身份入口与页尾

- **Mapping/最终裁决：** G-03；`UI_ONLY + ADD`。继承B2对原G-02桌面导航与原G-03移动导航的责任合并，不改变38项ID。
- **设计来源：** R4全平台共享壳；全局底座V1.1；B0.2 Owner正式审核回执（2026-12-02）及B0.3 MHKA-02 §13.1。
- **Owner正式裁决：** 普通用户移动主导航固定五项：HOME、EXP、Studio、WATCH、Personal Space；Admin通过账户/工作身份/授权入口进入，不占普通用户底栏。PDW文档中旧“五项/六入口”状态文字是Owner裁决前快照，不得重新打开或推测第六个底栏入口。
- **D-01/D-02/D-03 裁决口径（2026-12-06，MAB-STC-01-DESIGN-RULING-01）：** ①“六入口”=五项移动底栏 + 独立墨痕锚点 = 六个可见入口，底栏仍为五项，R4 中间层六列规则已被末层五列规则覆盖；②Footer 的 R4 最终 30px/28px/0（桌面/平板/手机）紧凑单行信息条是唯一可见形态，`.footer-inner` 完整三组内容不常驻，必要入口（关于/帮助/来源与权利/隐私）必须由信息条真实链接或账户菜单承接，`/admin/sources` 是治理页、不得充当公开来源页；③墨痕入口桌面 bottom 42px，移动端 right 14px 与 bottom calc(80px + env(safe-area-inset-bottom))。逐项参数与验收见§11.2「G-01/G-03/G-04/G-06 当前工程事实与屏幕级视觉参数」。
- **专业合同：** SECURITY（真实身份/授权）、API（仅身份展示与操作接口）、H1/H2/H3（共享组件/可访问性）、EXPERIENCE（工作面状态）。
- **当前工程事实：** RootLayout已统一装配GlobalNav、MobilePrimaryNav、GlobalFooter及唯一MoHen Host；GlobalNav通过no-store /api/session/me刷新当前Session并在pathname/focus变化时重读；/api/session/me与/api/auth/me均未返回AccountStatus，账户菜单只显示email/username/roles摘要。注册API支持open/invite/closed且默认open（Owner 2026-10-30裁决），但注册页无invite_code输入；auth.ts与register Route顶部仍有旧“邀请制/默认关闭”注释。logout仅在MOHEN_REVOCABLE_SESSIONS_ENABLED=true时调用server revoke；Migration标注HP02 candidate，生产开关/应用状态未核实。five-ui.css仅在max-width:900px做紧凑处理，tablet 901—1279px仍沿用完整desktop导航；无全局font-scale控件。
- **施工处理：** KEEP现有GlobalNav、MobilePrimaryNav、GlobalFooter、Session展示、登录/退出及五项移动底栏；ADAPT 768—1279px平板紧凑顶栏、账户菜单AccountStatus摘要、注册页可选邀请码输入和登出撤销状态表达；Admin入口只作呈现，只对现有获授权身份显示，显隐不构成授权。GL-018字号放大仅按§2.3形成设计，不在本包授权FE代码施工。
- **数据/API/事件/权限：** 不新增业务Schema/API/Session真源。AccountStatus仅复用public.users.status，在既有/api/session/me与/api/auth/me响应中对有效的数据库账户提供account_status；env-admin虚拟身份不伪造数据库状态，inactive/deleted/anonymous不返回私有账户状态。Session authenticated状态与AccountStatus分离。ProductLevel继续受GL-013既有局部限制，不在账户摘要展示；ManagementRole/GovernanceGrant、ProjectRole、Project Owner、Content User、PrincipalStatus、LinkStatus各自保持既有定义，roles数组/岗位标签/Owner身份均不自动产生权限或ProductLevel。注册模式保持Owner 2026-10-30既有open默认裁决，环境覆盖不在MAB读取；仅补现有注册页邀请码输入，使用既有invalid_invite/registration_disabled响应，不新增模式API。登出只撤销当前Session token且仅在既有revocableSessionsEnabled开启并Migration有效时生效，不声称全设备撤销。
- **依赖/责任：** 前端共享壳Owner；依赖G-01根壳、G-06视觉Token、AUTH-01身份合同。
- **验收/回归：** Desktop≥1280、Tablet 768—1279、Mobile<768导航布局；移动五项顺序/标签/当前状态不变；Admin不进入普通用户底栏；AccountStatus只显示有效数据库账户状态，ProductLevel不显示；邀请码模式按既有API错误响应可输入；登出不得把cookie清除冒充服务端撤销；320/390/768/1024/1280/1440视口、safe-area、键盘/读屏/焦点及200%字号回归。
- **失败/恢复/回滚：** Session未知时不伪造Owner；导航加载失败保留安全内容入口；回滚只回退共享导航/页尾呈现，不改账户或授权真源。
- **HOLD/DEFER：** 无产品原则HOLD；浏览器/多视口/辅助技术仍H-16 NOT_RUN。
- **专业授权门：** 只允许未来UI批次在授权范围内施工；不得因导航接入修改身份、Role、Grant、RLS或服务端权限。

**A18-W1b施工级身份补充（V1.74现行；前述现状为历史核验）：** GL-010账户状态已正证、GL-013 ProductLevel申请与实际等级未实施。产品体验保持R4既有账户/授权入口和五导航；显示申请/真实有效等级/待审或未知必须分开。SECURITY §12.1.1定义的能力上限、申请/决定/当前值、资格与状态，API_TOOL §10.2.1读写，以及PERSISTENCE §6.1.1物理绑定为唯一技术设计；不把role或旧L1/L2/L3当等级。平台Approver未指定保持PENDING_AUTHORITY，C-07/PD05原批准的设计路径不重开，但真实进入Studio须有效creator和作用域独立授权；当前MAB原准入不变。从现有A-04/GL013与G-03呈现引用共享设计，不增Mapping；W6在原WP责任范围内统一归位，不能把此段冒作现有WP已覆盖GL013。验收高等级待决/批准前无能力、本人及跨项目拒绝、真正等级回读和撤权；G-03此前已验证的导航/账户状态不重复修。

##### G-04｜唯一MohenHost、Mark/Hint/Panel

- **Mapping/分类：** G-04；`NEW_ENGINEERING + ADD`。
- **当前证据（2026-12-06 回填）：** 根 layout 已有唯一全局 Host 实例（Mark/Hint/Panel），支持 Docked/Overlay 双呈现与面板宽度调节；Live Runtime 事件链未接通，Live 只呈现白话离线态。Mark/Panel/Dock 精确屏幕参数见§11.2 回填表。E-28/E-29 的局部即时问答仍不是全局 Host。
- **目标行为：** 一个共享Host在六工作面提供Mark/Presence、Hint、Panel；安静在场优先，用户可收起/静音/主动询问；工作面只提供最小情境。
- **施工处理：** 保留现有唯一Host，按§13.6.1接入既有M5服务。即时问答仅作局部能力，任务、事件及Receipt按G-05处理。
- **输入/输出：** 工作面适配器只提供当前可见对象引用、焦点、来源及用户明确请求；Host输出提示/面板/任务呈现。不能自行读取整个个人空间。
- **状态：** presence/呈现、交互开合/静音、任务执行/暂停/完成三轴分离。静音不停止任务，收起不丢失任务。
- **权限：** Agent只可读取当前Session有权访问的对象；每次工具调用重新鉴权；个人数据读取须具名授权。
- **异常：** Runtime不可用时保留静态Mark和主工作面；任务状态未知时显示未知/核对中，不伪造完成；撤权后清除受影响上下文并停止后续读取。
- **授权：** P1-02/E-04按§13.6.1接入。私有上下文按可信主体最小化，Provider按原费用、外发同意及专业条件执行。H-07/H-11记录技术缺口。
- **验收：** 六路由仅一Host；任一页面切换不产生第二Agent；静音/收起不取消任务；匿名/跨Owner/撤权上下文拒绝；失败降级不影响主要内容。

##### G-05｜ContextEnvelope、Receipt与Checkpoint

- **Mapping/分类：** G-05；`NEW_ENGINEERING + ADD`；H-11。
- **目标行为：** 统一跨面最小上下文、任务事件、不可变Receipt与恢复Checkpoint；服务端维护任务真源。
- **施工处理：** 复用M5 Root/Task/Receipt/Checkpoint既有合同及PDW-03 R6对象语义；只补缺失的统一接线，不建第二任务库/第二Receipt系统。
- **数据流：** 源面形成最小Envelope引用→服务端验证来源和用户意图→目标面重新鉴权→Runtime按Root/Task处理→Receipt记录结果→Checkpoint供恢复。各步骤真实接口/Schema须经Agent Runtime合同确认。
- **错误/恢复：** malformed/stale reference、unauthenticated、forbidden、revoked、conflict、runtime unavailable、partial result均不得静默成功；恢复时重读真源、重验权利和权限，不复用旧租约。
- **验收：** 重复请求幂等；相同Root不会产生第二任务真源；Receipt可回溯原任务；Checkpoint恢复到精确对象/Revision；撤权后旧Envelope不能访问；用户取消/暂停有明确服务端语义。H-11/H-07待实现和实测。

###### G-04/G-05跨合同回执层级补充（本轮B3强制）

- G-04只负责全局唯一Host的呈现/用户控制，不创建第二个Agent或新的Runtime。
- ContextEnvelope产品语义、Agent Context Projection、API传输、MHKA-05机器实现及Persistence物理绑定的唯一责任关系见§2.4与§13.1；本节不另立定义。DelegationEnvelope/ExecutionReceipt/Checkpoint继续按AGENT_PRO专业合同定义，TaskReceipt与ExecutionReceipt保持分离。
- TaskReceipt不是ExecutionReceipt；Checkpoint不是权限凭证；ContextEnvelope、ReturnAnchor、历史上下文和任务回执都不能授予对象访问权。
- H-07/H-11阻断接入验收。按§13.6.1补齐Host到真实Runtime、事件、Receipt/Checkpoint、Provider调用及恢复的同源证据。

##### G-06｜Token、共享原语与可访问性

- **Mapping/分类：** G-06；`UI_ONLY + ADAPT`。
- **当前证据（2026-12-06 回填）：** five-ui.css 的 Token 值与体验合同§1.3 一致，全局壳组件已按 Token 消费；全局类名局部覆盖只在 five-ui.css，工作面 CSS 未重定义全局类名。Token 消费映射与逐项验收见§11.2 回填表；辅助技术真实验证仍 H-16 NOT_RUN。
- **施工处理：** KEEP可用色彩/字体/布局资产；ADAPT重复Token与状态样式；共享Button/Input/Focus/Loading/Empty/Error/ReducedMotion原语；不全盘替换工作面CSS。
- **验收：** 颜色对比、焦点顺序、语义标题、读屏标签、键盘操作、触屏命中、320—1440视口、reduced-motion；静态CSS存在不能替代真实验收。

**A18 G-06补充（V1.83）：** 全局底座V1.3 §10、产品体验§11现行要求明确200%应用字号及真实浏览器放大、双容器空间降级/滚动/焦点恢复/无授权副作用，原五档/唯一Host/共享原语不重做。WP-G4-05/06及R-12真实多视口/读屏/触屏分别验；原历史Host、导航生产正证可继承，H-16未整体验证。

##### G-07｜GlobalSearch与NotificationCenter（B-01）

- **Mapping/分类：** G-07；`ADAPT_EXTEND + ADAPT`；本轮新增Mapping。
- **设计来源：** PDW全局底座B-01；MHKA-02下位体验合同§10。
- **专业合同：** API_TOOL_CONTRACT §11、SECURITY_ACCESS_CONTRACT §13、PERSISTENCE_BINDING_CONTRACT §7、EXPERIENCE_CONTRACT §10。
- **当前工程事实：** H1已实现通知Repository、API-022 GET/PATCH、数据库Receipt事件触发器及GlobalNav通知入口；H2在隔离PG17/Next.js/Chromium中以两个真实注册账户完成本人隔离、跨用户拒绝、通知生命周期与账户切换验证。
- **施工处理：** KEEP GlobalNav、API-031及当前G5/公开消费资格检索；通知服务按可信Session解析Principal，Repository与RLS双重限定本人；已读状态以服务端持久化结果为准。搜索结果对象/修订、错误/空态、键盘焦点和可访问性仍按原Mapping处理。
- **数据/API/事件/权限：** 搜索只返回当前合法公开消费内容；打开结果时重新核验当前PublishedPointer/WorkRevision/G5/rights。通知事件由`studio.execution_receipts` INSERT触发，收件人从有效委托请求者解析；事件键唯一，API按本人过滤。通知已读回执不代表授权或治理决定。
- **依赖与责任角色：** Global Experience/Frontend、API、Identity/Security、Persistence Owner；依赖G-01/G-03/AUTH-01。
- **验收与回归：** H2已通过两个真实注册账户GET隔离、双向跨用户PATCH 404、事件幂等、单条/全部已读、未读数、Session失效401及GlobalNav A→B→A切换。主CI/隔离PG17/HTTP浏览器证据见H2报告§4—§6。
- **HOLD/DEFER及解除条件：** H-17通知本人隔离与生命周期专项已PASS/CLOSED；此关闭仅针对H-17，不代表B3七项标准整体PASS。
- **专业授权门：** H1/H2已授权的通知Repository/API/Schema/RLS/Policy/GRANT范围已实施并验证；不因此扩大API-031搜索、其他通知类型或无关Schema/权限范围。



**2026-12-20 WP-G4-06定点补充（B3 V1.59）：**
- **搜索状态：** 现有搜索面板必须区分EMPTY、PARTIAL/DEGRADED与ERROR。只有所有适用来源请求正常完成且结果为零时才显示EMPTY；HTTP失败、无效响应或检索降级不得伪装成“没有找到”。降级时保留已成功来源的结果并提示部分来源不可用；完全失败提供可重试状态。重试沿用现有GET /api/search。
- **通知分页：** API-022现有limit/cursor/next_cursor作为唯一分页接口。GlobalNav在首屏返回next_cursor时提供继续读取入口；续页按同一当前Principal请求，按(created_at,id)倒序追加并去重，unread_count以服务端返回为准。Session身份变化、401或面板重新初始化时清空列表、cursor和续页状态。
- **通知异常恢复：** 401保持auth_required并清除私有缓存；503/其他可恢复失败保持ERROR，不得显示为空通知，现有面板提供显式重试动作，重试只刷新Session并调用既有GET /api/notifications。
- **事件边界：** 当前已证通知生产源为studio.execution_receipts INSERT触发器，收件人取有效delegations.requester，event_key幂等且无历史回填。不得推定其他业务事件已接入；不新增事件总线、生产者或通知数据对象。
- **当前main差异：** GlobalNav不检查搜索res.ok、不消费degraded；搜索异常catch后清空结果并与空态混淆。通知API/Repository已有cursor分页和本人Principal双重隔离，但GlobalNav只读取首屏、不消费next_cursor；通知错误可通过关闭再打开面板重试，但没有面板内显式重试按钮。具体代码Blob与整改验收见WP-G4-06报告。
- **责任与边界：** FE/Global Experience负责GlobalNav状态、分页与恢复呈现；API/Data/Identity沿用API-031、API-022、L5/G5、public.notifications、signed Session、Repository与RLS真源；不新增API/Schema/Migration/Role/Grant/事件总线，不改变既有G5资格和通知事件语义。

### 2.2 全局底座、唯一MoHen与共享视觉合同（继承原§11.2）
##### 11.2 全局底座与唯一MoHen

**屏幕结构**

- AppShell：全局顶部导航、全局搜索、通知、账户入口、当前工作面主体、全局MoHen宿主、页尾及移动端导航。
- GlobalMoHenHost：全应用唯一实例，挂载在AppShell，不随工作面卸载；当前工作面只向它提供活动上下文和适配器。
- Desktop：全局MoHen在EXP、Studio、WATCH采用并行协作侧栏/并排状态；HOME、Admin、Personal Space采用低干扰提示、展开面板或覆盖层，不强制占据主体舞台。
- Mobile：MoHen以可收起浮层/底部抽屉呈现，不遮挡主要操作；返回后恢复原工作面锚点。
- 所有页面共享同一MoHen身份、任务ID、消息流、回执和上下文版本；禁止Studio保留与全局MoHen平行的第二套常驻聊天助手。

**MoHen可见状态与转换**

| 状态 | 用户可见表现 | 进入条件 | 离开条件 |
|---|---|---|---|
| QUIET | 仅保留入口，不主动打断 | 用户收起或当前无提示 | 用户打开或出现经授权的重要提示 |
| HINT | 低干扰建议/线索 | 有可解释的上下文提示 | 用户忽略、收起或打开 |
| OPEN | 上下文、消息和可执行建议 | 用户主动打开 | 用户收起或进入并行协作 |
| COLLABORATING | 与工作面并排，显示当前任务 | 用户确认进入协作 | 任务完成、暂停或用户退出 |
| WAITING_CONFIRMATION | 显示待确认动作、影响范围和证据 | Agent提出需用户确认的动作 | 用户确认或拒绝 |
| RUNNING | 显示真实任务阶段和进度 | Runtime确认接受任务 | 等待输入、阻塞、完成或失败 |
| WAITING_INPUT | 明确缺少的输入及补充入口 | 任务需要用户补充 | 用户提交或取消 |
| BLOCKED | 明确阻塞原因、责任和解除条件 | 权限、资格、数据或专业门阻塞 | 阻塞解除或任务终止 |
| RESULT | 显示结果、证据、回执和返回动作 | 有真实或明确标记的Demo结果 | 用户继续、保存、返回或关闭 |
| ERROR | 可重试/不可重试错误及安全恢复 | 请求或执行失败 | 重试、返回或终止 |
 
**三条独立状态轴（必须按MHKA-02及唯一详细体验下位合同解释）**

| 状态轴 | 规范性语义 | 本册现有状态词的正确归属与限制 |
|---|---|---|
| 呈现轴 | 安静在场、条件轻提示、面板展开/收起 | QUIET对应安静在场；HINT对应条件轻提示；OPEN对应面板展开；收起/静音仅改变呈现，不改变交互或任务事实。 |
| 交互轴 | 待唤起、对话、任务协作、结果查看 | COLLABORATING是任务协作的交互呈现；RESULT是结果查看交互，不等于任务完成。其余交互状态须按用户实际交互呈现，不得由呈现轴或任务轴推断。 |
| 任务轴 | 草拟、等待用户确认、排队、执行、等待输入、阻塞、部分完成、完成、停止、取消、失败、授权撤回 | WAITING_CONFIRMATION、RUNNING、WAITING_INPUT、BLOCKED仅是对应任务状态的界面投影；ERROR只有在权威任务事件确认失败时才可映射为任务失败。不得将QUIET/HINT/OPEN/COLLABORATING/RESULT/ERROR直接当作任务状态；未列入现有状态表的任务状态不得省略或并入其他状态。 |

**状态真源与映射要求：** 三轴互不替代。每个机器任务状态必须能反向指认其产品语义、服务端权威事件/版本化回执及界面投影；没有真实事件和回执不得显示RUNNING或COMPLETED。呈现轴和交互轴的变化不得改写任务轴。


**MoHen职责边界**

- 情境感知：读取当前工作面、用户明确选择的对象、来源证据、项目/任务状态和合法返回锚点。
- 连续协作：跨工作面继承同一TaskReceipt和ContextEnvelope，不因路由跳转丢失任务身份。
- 建议：可提出候选、路线、问题和下一步；不得把建议自动变成用户决定。
- 用户确认：涉及提交、发布、授权、分享、撤回、付费执行、个人兴趣确认等动作，必须显示影响和权限并取得明确确认。
- 任务执行：只能通过现有M5/Agent Runtime授权服务执行；UI按钮不能直接伪造“已执行”。
- 结果返回：必须提供真实结果引用、ExecutionReceipt或明确的Demo回执，并保留返回锚点。
- 视觉组件存在不等于Runtime运行。没有Runtime事件时必须显示NOT_CONNECTED/HOLD，不得显示RUNNING或COMPLETED。

**G-01/G-03/G-04/G-06 当前工程事实与屏幕级视觉参数（2026-12-06 回填，MAB-STC-01-RECTIFY-01）**

本节把 R4 最终父壳末层生效规则与 D-01/D-02/D-03 Owner 裁决（MAB-STC-01-DESIGN-RULING-01）转成可验收参数，并记录当前 main 代码事实。所有数值以 R4 末层生效规则为准；R4 中间层规则（`:358` 六列底栏、`:361` 移动锚点 66px+safe）已被末层规则（`:397` 五列底栏、`bottom:80px`）覆盖，不得再作为基线。

| 组件 | 参数（Desktop ≥1280px / Tablet 768—1279px / Mobile <768px） | 当前 main 实现事实 | 验收要点 |
|---|---|---|---|
| 全局顶部导航 `.mo-nav` | Desktop ≥1280px：高56px、完整品牌副标/四项主导航/搜索通知文字标签；Tablet 768—1279px：高54px紧凑单行顶栏，保留四项主导航，隐藏品牌副标与搜索/通知文字标签、缩小间距和padding；Mobile <768px：高50px，隐藏桌面主导航，由五项固定底栏承接 | 当前CSS仅@media(max-width:900px)设54px、max-width:767px转移动导航；901—1279px仍完整desktop；未实现完整tablet紧凑布局 | 768/900/1024/1279/1280边界无重叠/挤压；Tablet不出现五项底栏；Mobile仍固定五项且不含Admin |
| 导航工具入口 | 图标 17px（手机 18px）+ 文字标签「搜索」「通知」；min-height 36px、padding 8px 11px、radius 22px；手机 34×34 只显图标；`cursor:pointer` | `.mo-nav__tool`/`.mo-nav__tool-label`/`.mo-nav__count` 已实现；账户入口保持头像形态（未登录显人形图标） | 三个工具入口均有 SVG；标签为「搜索」「通知」；cursor 为 pointer；窄屏标签隐藏 |
| 账户菜单/身份摘要 | 仅有效数据库账户显示AccountStatus摘要；邮箱/用户名及既有角色标签分区呈现；ProductLevel不显示；env-admin/匿名不伪造数据库AccountStatus | GlobalNav现显示email/username/roles，/api/session/me与/api/auth/me未返回account_status | AccountStatus来自public.users.status；Session状态、ProductLevel、ManagementRole/Grant、ProjectRole、PrincipalStatus/LinkStatus不混用；无新账户详情页 |
| 全局阅读字号 | A−/A+/重置；100/125/150/175/200%，默认100%；根壳单一状态覆盖六工作面/Host/导航/弹层/表单；仅当前应用会话，不新增服务端/账户持久化 | 当前无font-scale控件；five-ui.css大量固定px字号 | 200%字号与320px视口无裁切/遮挡/横向溢出；键盘/读屏可操作；重置回100% |
| 主导航入口 | HOME / EXP / Studio / WATCH（Admin 仅对获授权身份显示）；**不含演示入口** | GlobalNav `NAV_ITEMS` 为四项；`/demo` 仍是独立演示入口页面，不再占用一级导航 | 主导航无「演示」链接；`/demo` 仍可直接访问 |
| 全局页尾 `.mo-global-footer` | 高 30 / 28 / 0px；单行 9px；`.footer-inner` 不常驻（display:none）；信息条内真实链接：关于 `/about#about`、帮助 `/about#help`、来源与权利 `/about#rights`、隐私说明 `/about#privacy` | GlobalFooter 已收敛为单行信息条；`/about` 为公开信息页；手机端 Footer 隐藏，同组入口由账户菜单「关于与帮助」承接 | 桌面实测 30px；inner 不可见；链接为真实公开目标，无指向 `/` 的占位、无 `/admin/sources` |
| 移动主导航 `.mo-mobile-nav` | 五项固定底栏（HOME/EXP/Studio/WATCH/Personal Space）；六列规则已废弃；独立墨痕锚点在底栏之外 | MobilePrimaryNav 五项 + 独立 Mark；`repeat(5, 1fr)` | 五项、顺序一致、`aria-current` 唯一；Mark 不计入底栏 |
| 墨痕入口 `.mohen-host__seal` | 56×56；`1px rgba(255,255,255,.85)` 浅色细边；低强度阴影 `0 10px 28px rgba(22,61,53,.22)`；桌面 right 25px / bottom 42px；手机 right 14px / bottom `calc(80px + env(safe-area-inset-bottom))` | five-ui.css `.mohen-host`/`.mohen-host__seal` 已按此实现 | 桌面实测 56×56、右 25、下 42；手机右 14、下 80+safe；不遮挡 56px 底栏 |
| 协作面板 `.mohen-host__panel` | 浮动宽 `min(410px, 100vw-28px)`、`max-height min(70vh, 650px)`；手机 `calc(100vw-20px)`、`max-height calc(100dvh-154px)` | 已按此实现 | 桌面浮动面板宽 410px、高度 ≤70vh |
| 并列 Dock `.mohen-host--docked` | top 56px（对齐 Header）；默认宽 400px，可调 320—520px；工作舞台让位等宽 | `.mohen-host--docked` 与 `--mohen-dock-width` 默认 400；`host-context` 初始 `dockWidth=400` | Dock top 实测 56px、宽 400px、舞台收缩 400px |
| Live 面板表达 | 普通用户只看到白话服务状态「墨痕暂时无法回应」+ 保留输入区 + 「未发送/未执行」提示；不展示 Adapter 清单、工作面注册计数、Runtime/数据库/权限/持久化说明与专业授权编号 | MohenHost Live 分支已收敛；工程原文 `LIVE_HOLD_REASON` 仍保留在 `host-context` 供审计与适配层 | 面板不含「已注册工作面」「事件尚未接线」「Agent Runtime」等内部信息；输入可写、提交后明示未发送；不显示 RUNNING/COMPLETED |
| Studio 协作 | Studio 只注册 SurfaceContextAdapter；不实例化局部 Agent、第二消息线程或常驻聊天区；「询问墨痕当前情境」调用全局 Host 并传当前 Project 的 typed 对象引用 | StudioWorkbench 已移除本地消息线程与「和墨痕说话」聊天区，保留真实委托/研究任务 API 与单次委托回执 | 无 `.studio__msg--mohen/user` 对话气泡；委托入口与回执存在；询问按钮打开全局 Host |
| Admin 工具区 | 「来源健康」在 Admin 自身工具区，不使用 fixed/top/z-index 覆盖全局 Header | admin/page.tsx 已移除内联浮层；入口位于 AdminWorkbench `.admin__header` 工具区 | 入口 position 非 fixed，纵向位于 Header 之下 |

**Token 消费映射（G-06）：** `--mo-paper-50/100`、`--mo-surface`、`--mo-ink-900/700`、`--mo-teal-700/100`、`--mo-line`、`--mo-muted`、`--mo-warm-accent` 由体验合同§1.3 唯一取值；全局壳组件只消费这些变量，新增字面色值仅限 R4 明确给出的半透明纸底与阴影。工作面 CSS 不得重定义全局类名。

**证据分层：** 上表“当前 main 实现事实”是源码/CSS 事实；“验收要点”中的实测值必须由真实浏览器在记录 URL、部署实例与视口后取得，静态 CSS 存在不能替代视觉验收。CI build 或 Playwright 规格解析不得写成视觉 PASS。


### 2.3 响应式与无障碍通用规则（继承原§11.10）
##### 11.10 响应式与无障碍

- Desktop：≥1280px；Tablet：768—1279px；Mobile：<768px；最小支持宽度320px。
- 验收宽度：1440、1280、1024、768、390、320px。
- 所有关键操作可键盘到达；焦点顺序符合屏幕阅读顺序；按钮有可访问名称；状态变化使用合适的aria-live。
- **全局字号缩放：** 在全局壳提供A−/A+/重置控件，五档100%、125%、150%、175%、200%，默认100%；对匿名与登录用户均可用。字号状态由根壳统一持有，在六工作面、GlobalNav、Host、弹层、表单间保持一致；仅当前应用会话有效，刷新/新会话回到100%，重置立即恢复100%。
- 字号缩放只影响文字与必要行高，不放大图标/装饰图形；全局文本Token统一使用可缩放CSS变量/rem/em，禁止局部组件绕开根级缩放。浏览器自身缩放继续有效，不由应用覆盖。
- 200%字号下核心内容、导航、表单、弹层和操作仍可用；320px视口不得裁切、遮挡或产生非必要横向滚动；触控目标≥44×44 CSS px；缩放按钮具备可访问名称、键盘焦点和aria-live当前比例播报。该设置不写入账户、API、数据库或Migration，不建立新偏好服务。
- R4连续漫游支持暂停；遵守prefers-reduced-motion；移动端不得自动滚动抢夺阅读焦点。
- 空状态、Demo状态、Live状态、HOLD、NOT_CONNECTED、ERROR必须使用不同状态标签和说明。


## 3. 六个工作面及跨工作面施工合同

**职责分层与去重规则：** 每个工作面先列原§3.x的Mapping责任、覆盖、状态、追溯和验收映射，再列原§11.x屏幕级产品与技术施工合同。Mapping条目不再作为第二套产品语义定义；具体结构、交互、状态、对象、数据、权限和屏幕级验收以对应屏幕级/技术合同为当前定义源。若原Mapping描述与细化合同重复，保留Mapping责任及稳定ID引用，不重复创设定义；如有冲突，按第0章权威链和专业合同裁决。原章节号仅作迁移追溯。

#### 3. 分工作面施工图

#### 11. PDW屏幕级施工合同

#### 3.6 WATCH与个人空间（W-01—W-05、P-01—P-03）


### 3.1 HOME知识世界（H-01—H-02）
#### 3.2 HOME发现与策展（H-01—H-02）

##### H-01｜HOME发现舞台与六视角策展Feed

- **Mapping/分类：** H-01；`ADAPT_EXTEND + REPLACE`；REPLACE仅首页门户Hero/占位布局。
- **当前证据（2026-12-20 main静态源码核验）：** HomeDiscoveryStage已承载六个主题视角、27项Demo舞台及视觉多尺度；C-01 buildExploreHref可从卡片构造对象/问题/来源/焦点/返回参数，C-02 linkForHomeSubject/buildWatchHref仅从Demo链接映射生成WATCH入口；Live卡片仍为空，未形成真实HOME→EXP/WATCH源端。当前没有HOME→Studio/C-07入口或Studio来源上下文传递。
- **目标行为：** 按PDW-01签收设计呈现六种发现视角、连续横向策展漫游、多尺度卡片、附近线索和27条设计数据所定义的内容结构；27条样例是设计数据，不可直接当生产内容。
- **施工处理：** REPLACE首页局部组织；KEEP根壳、导航、合法内容消费者读模型；只读取当前已发布且符合purpose/rights/资格的内容。若读模型缺少字段，先提交最小数据需求并HOLD，不在本册虚构API。
- **数据对象：** 卡片引用必须绑定精确内容对象/修订、来源引用、当前发布状态及必要媒资引用；策展排序是展示策略，不成为知识真源。
- **状态：** 首次加载、空Feed、部分来源缺失、无资格内容过滤、媒资失效、网络失败、无更多结果均需明确呈现；不能用样例数据伪装生产Feed。
- **权限：** 首页公开内容与个性化内容分开；个性化若依赖私有行为，须先通过P-02/H-09/H-10授权。
- **验收：** 六视角切换、横向漫游/暂停、卡片对象/来源正确、多尺度响应、无权内容不显示、无数据空态；无证据语义推荐保持D-02 DEFER。

##### H-02｜漫游控制、对象身份与EXP返回
- **当前工程事实（2026-12-20 main静态源码核验）：** 六个主题perspectiveKey和卡片视觉尺寸模式存在；没有同一对象跨空间/时间/关系视图的viewType/上下文保持合同，没有宏观主题→地方→对象→事件→材料线索的语义层级/多父路径导航；connections仍是Demo对象ID字符串；没有位置来源/授权/SpatialEvidenceClaim附近查询。D-02语义推荐仍DEFER，PersonalDataGrant默认DENY。

- **Mapping/分类：** H-02；`ADAPT_EXTEND + ADAPT`。
- **目标行为：** 支持自动漫游/暂停、触控/键盘控制、减少动态偏好；进入EXP后恢复原策展组/卡片/焦点。
- **施工处理：** KEEP签收交互规则；ADAPT前端焦点/位置状态；跨面持久锚点复用G-05/C-01，不另建HOME专属Envelope。
- **对象传递：** topic/object@revision、source refs、focus及return anchor作为引用；不传递权限、资格或私有原件。
- **异常：** 目标对象已删除/撤权/Revision变化时，不强行恢复旧卡片；回退至仍可访问的策展组或安全首页。
- **验收：** 用户暂停后不自动恢复；键盘可操作；返回后焦点精确；失效引用安全降级；拒绝建议不改变舞台。

##### 11.3 HOME｜历史知识世界与连续横向漫游

**屏幕装配**

1. HOME主体是连续横向策展漫游舞台，不是六个视角切换按钮组成的普通页面。
2. 六个视角作为同一知识世界中的策展分组/内容线索；横向内容轨道连续呈现，允许用户在不同视角之间自然漫游。
3. 卡片采用R4多尺度、错落层级；至少支持主叙事卡、对象卡、地点/地图卡、器物/图像卡、关系线索卡、同时代线索卡。
4. 卡片必须有稳定cardId和typed objectRef；不得使用数组下标作为对象身份。
5. 卡片悬停/键盘聚焦时显示附近线索、关联对象、来源/证据状态；点击后进入对象聚焦或EXP，不得仅切换标签。
6. 自动漫游必须可暂停、恢复、手动拖动、键盘控制；用户交互后暂停自动移动，不能抢夺焦点。
7. HOME→EXP必须传递当前对象/主题、来源证据和完整返回锚点；HOME→WATCH必须传递精确WorkRevision及发布资格上下文。

**六视角与内容合同**

- 六视角标识、名称、顺序及27项设计数据身份继承R4及PDW-01最终签收成果，不得缩减为六个空按钮。
- 27项身份作为Demo fixture的完整内容集合；Live只呈现通过G5、资格和权利检查的真实内容。
- Live数据源沿用read_model和现有G5消费者；不创建第二套HOME知识真源。
- 每张Live卡必须带objectRef(type,id,revision)、sourceRefs、evidenceRefs、qualificationStatus、rightsStatus、updatedAt。
- 没有合格Live内容时，保留完整舞台和诚实空态，并显式提供“进入演示体验”；不得自动把Demo数据混入Live。

**当前代码差异**

HomeDiscoveryStage.tsx和home-perspectives.ts已具备视角状态、卡片和自动切换，但当前以视角切换为主，未完整复现R4连续横向轨道、附近线索覆盖、对象聚焦和27项Demo数据。该实现状态为FAIL/PARTIAL，不得沿用为最终体验验收结论。


##### 11.3.1 HOME设计权威、版本冻结与唯一阅读路线（A）

**本节为HOME施工的直接执行入口。** HOME施工执行方不得自行选择旧原型、从不同阶段摘取互相冲突的规则，或以当前代码现状反向定义设计。

###### 权威实体与用途

| 层级 | 唯一来源 | 当前核验身份 | 执行用途 |
|---|---|---|---|
| 全平台最终体验基线 | `tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html` | Blob `0102249b419409ee6696347db81ce9527b0e9435` | 全平台屏幕布局、视觉层级、工作面关系和交互结构；不得以HOME专项原型替代R4的整合关系 |
| HOME主体源设计 | `tasks/research/CEI-01/prototypes/墨痕_全工作面继承整合_HTML原型_明亮雅致版.html` 内嵌 `home-source` | Blob `52334737b590d2cb0b7068b1c45d9ad0e144bbfa`；内嵌HOME标题“墨痕 · HOME V1.8.3｜策展世界与墨痕在场” | V1.8.3原始HOME主体、六视角、27项数据、漫游、附近线索和HOME→EXP行为的源码溯源 |
| HOME最终专项设计交付 | `tasks/implementation/PDW/PDW-01_HOME_CEI工程衔接入口与审查报告_V0.1.md` | 当前Blob `5e9fc3d0cf07734751d689bb90d54283a62da588`，内容版本V1.5，正式关闭 | HOME职责、组件/行为契约、继承裁决、工程映射和验收边界；重点读取§23.2—§24.6、§27 |
| HOME唯一专项可操作预览 | `tasks/implementation/PDW/prototypes/PDW-01_HOME_CEI_V1.8.3_PDW00视觉统一校准_可操作原型_V0.3.html` | Blob `77738a04b25a8364194adddf17a571eaefe88ce3` | HOME视觉和交互的专项预览基线；V0.1/V0.2不是当前预览基线 |
| 全局承载规范 | `tasks/implementation/PDW/PDW-00_全平台统一体验底座设计补强正式入口_V0.1.md` | 当前Blob `07b72d3ec958c2b569450212c8c51a65f88c142d`，内容版本V0.9 | 全局导航、页尾、移动导航、Token、唯一MoHen Host、响应式、焦点和无障碍规则 |
| 全局底座已施工事实 | `tasks/results/MAB/墨痕_STC-01_全局体验底座唯一MoHenHost与Demo运行底座交付报告_20261205_V1.0.md` | Blob `274af6da76876dfb5aca31fec71864f626a690b4`；`STC-01_PASS_WITH_LIVE_HOLDS` | HOME施工复用已经完成的全局壳和Demo底座，不重做共享组件；Live Host仍按报告保持HOLD |

###### 冲突优先级与禁止误读

1. R4是全平台最终屏幕基线；HOME V1.8.3及PDW-01 V0.3承担HOME主体的专项细节。两者分层继承，不互相替代。
2. HOME主体必须完整继承V1.8.3；PDW-00只提供全局壳、共享Token、导航、Footer、移动底栏和唯一MoHen Host。不得把PDW-00六页面中性占位复制成HOME主体。
3. PDW-01 §15.8早期文字“默认静止/不自动播放”与后续正式裁决存在冲突。**本施工以PDW-01 §23.2—§24.6及§27最终关闭记录为准：默认自动流动，保留暂停/恢复和用户控制；系统减少动态偏好优先。** 不得重新采用§15.8早期“无自动播放”表述。
4. 不得采用PDW-01历史§19—§22双区发现舞台、被否定的旧原型、V0.1/V0.2视觉预览或旧门户布局作为施工基线。
5. 任何当前代码注释、组件名称、既有页面结构、旧验收结论均低于本节设计合同；“代码中有组件”不代表“已实现R4体验”。

###### 两条合法阅读路线

- **施工图直读路线（首选）：** 读取本册§11.2、§11.3.1—§11.3.7、§12.1—§12.4、§13.1—§13.9（§13.4—§13.5仅用于确认Live数据/权限HOLD与授权边界，不构成数据库施工授权），以及§14中的G-02、H-01、H-02、C-01。上述章节构成HOME施工所需的完整执行合同；不得仅读§11.3原摘要。
- **设计源核对路线：** 在上述施工图之外，按顺序读取R4完整HTML；PDW-01 §23.2—§24.6及§27；PDW-00 §9.2—§9.6及其正式签收状态；STC-01报告§1—§6。此路线用于需要核对原型视觉细节、源DOM或全局组件承载的情况，不要求重新研究PDW历史过程。

来源Blob SHA如发生变化，执行方必须先核对变更内容、确认是否改变设计语义，再更新本册/索引指针；不得静默换用“最新文件”或自行选取历史版本。


##### 11.3.2 HOME视觉、空间与全局组件继承合同（B）

###### 页面主体不可变结构

- HOME首屏的主体是R4/V1.8.3连续横向策展漫游世界；进入HOME后直接遇见具体历史发现，不得先出现功能入口墙、巨型门户Hero或一排工作面入口卡。
- 六个专题视角为同一知识世界中的策展分组；“漫游全部”是总览状态，不计入六个专题视角。
- 主体必须是横向连续轨道及多尺度错落卡片。卡片在宽度、高度、纵向位置、图文比例和材料类型上保持异质编排；不得改为纵向信息流、等宽网格、等高六宫格、统一封面墙、左侧选择+右侧固定详情双区舞台。
- 卡片材料类型至少覆盖主叙事/对象、地点或地图、器物或图像、关系线索、同时代线索；具体素材必须遵守§11.3.4资格合同。
- 视角Dock/组别文字、轨道控制和附近线索入口属于HOME舞台内部交互，不得挤占或替代横向轨道。
- HOME-01主导发现、HOME-02次级发现、HOME-03关系/比较、HOME-04材料观察、HOME-05时空与生活延展、HOME-06 EXP交接均为稳定职责；允许在同一连续舞台内组合呈现，不要求机械拆成六个独立纵向栏目。

###### 视觉Token与样式继承

| 视觉角色 | HOME执行值/约束 |
|---|---|
| 主背景 | `#f7f8f4` 温润浅纸 |
| 次背景 | `#eef3ef` 浅青灰 |
| 内容表面 | `#fffefa`；次表面 `#f5f7f2` |
| 主文字/次文字/辅助文字 | `#203b39` / `#49625d` / `#71817b` |
| 主交互色 | `#2c665e` 青瓷绿 |
| 局部沉浸色 | `#174640`，仅用于局部焦点、必要强调或全局MoHen面板，不得恢复整页深色舞台 |
| 辅助绿色/暖金 | `#789487`；`#b49a70`仅作少量细节，不得承担大面积主色/边框 |
| 字体 | 标题优先Noto Serif SC/Songti SC；正文Noto Sans SC/Microsoft YaHei/system-ui |
| 内容宽度 | 桌面内容区域建议最大约1240px；随视口伸缩 |
| 卡片 | 按材料身份使用不同图文比例、密度、方向和构图；禁止统一封面模板 |

以上为HOME设计Token的执行映射；全局导航、Footer、按钮基础、焦点、边框、圆角和共享层级仍由PDW-00统一控制。不得在HOME另建一套全局Token，也不得为追求“统一”而把所有卡片做成同一模板。不得用生成式装饰图替代史料；示意、复原、处理图必须显式标记。

###### 全局壳唯一装配

STC-01已完成全局根布局装配，HOME只消费，不得重复实现：

| 全局能力 | 当前main正式落点 | HOME施工要求 |
|---|---|---|
| RootLayout/AppShell | `apps/web/app/layout.tsx` | 只在根布局装配一次 |
| GlobalNav | `apps/web/app/components/GlobalNav.tsx` | 保留唯一顶部导航；HOME不再出现第二套内部全局导航 |
| GlobalFooter | `apps/web/app/components/GlobalFooter.tsx` | 轻量位于HOME主体之外，不插入发现轨道 |
| MobilePrimaryNav | `apps/web/app/components/MobilePrimaryNav.tsx` | 使用五项移动导航；预留safe-area，不遮挡轨道、控制和浮层 |
| MohenHost | `apps/web/app/components/MohenHost.tsx` | 全局唯一实例；HOME仅注册情境适配器，不创建局部Agent/第二状态机 |
| Demo底座 | STC-01报告及B3 §12 | HOME Demo必须使用统一DemoSession/ModeBanner/Fixture graph，不私建第二套模式切换 |

HOME舞台不得把GlobalNav、Footer、MobilePrimaryNav或MohenHost再包一层或重复呈现。桌面HOME的MoHen采用低干扰入口/提示/按需展开，不强制并排占据HOME发现舞台；移动端以全局浮层/抽屉呈现，避让底栏与安全区。Live Runtime未接通时，MoHen只显示STC-01定义的诚实HOLD状态，不伪造任务运行。

###### 响应式基准

必须核验：1440×900、1024×768、768×1024、390×844、320×720。320px不得产生页面级横向溢出。窄屏必须保留横向轨道的横向浏览能力，不得以改成纵向卡片流规避布局问题；移动端五项导航、安全区和MoHen抽屉不得遮挡卡片主要内容、控制入口或附近线索面板。




###### 知识组织视图与主题视角区分（HOM-005）

六个发现视角（江河与城市、器物与生活、文明与遗迹、文字与思想、艺术与人物、交流与远行）是同一知识世界的策展分组；“漫游全部”是总览入口，不是第七个视角。它们回答“从哪个主题发现”，不等于空间、时间、关系等知识组织视图。

HOME在既有舞台内支持以下正交知识视图，不新增页面/路由或独立知识真源：

1. **空间/地图视图：** 观察对象、地方、范围和空间变化。只有具备适用SpatialEvidenceClaim及相应G3资格的几何/锚点才可绘制；须区分全局配准、局部配准、锚点关联、解释性重建和原图叙事。文字地名/文字位置不转坐标；无有效几何时保留文字位置或UNKNOWN，不生成地图点、边界、距离或配准结果。
2. **时间/演变视图：** 观察事件、时期、阶段、变化和同时代比较。保留时间精度、区间、约数、未知、竞争主张和来源；不得强制精确化、自动插值或制造历史连续性。
3. **关系/比较视图：** 观察有依据的关系、共同问题、比较维度、差异和不可比项。沿用HOME规范V1.1 §9.3的HISTORICAL_FACT、RESEARCH_INTERPRETATION、EDITORIAL_JUXTAPOSITION、CONTEMPORARY_COMPARISON、USER_DISCOVERY语义；不得把策展并置、用户探索线索或主题共现显示为已证历史因果。

**同一对象跨视图上下文合同：** 切换视图时保持同一typed objectRef及适用revision、topicKey/当前策展组、Focus、用户明确问题、source/evidence refs、必要观察状态和returnAnchor；切换只改变观察组织方式，不自动更换对象、修改认识状态、授予权限或扩大资格。目标视图重新核验当前来源、Revision、rights和资格。目标视图数据不足/失效时显示该视图不可用及原因，保留原对象/焦点，不静默切到其他语义不同的视图或Demo。

空间、时间、关系三种视图只在其专业证据与资格满足时启用；HOME负责轻量观察和继续探索入口，完整配准、历史空间重建、复杂时间比较和多边关系研究仍进入EXP。不得把六个主题视角改为六个独立页面，也不得把空间/时间/关系视图固定成单一地图/时间轴/关系图门户。

###### 内容尺度与语义层级导航（HOM-006）

必须区分**卡片视觉多尺度**与**内容对象语义层级**。CARD_PATTERN的宽高、位置和材料比例只负责视觉节奏，不证明对象之间存在父子关系。

内容导航可采用“宏观主题→地方/空间→具体对象→事件/变化→材料/具体线索”的典型递进路径，但它是可变的内容尺度路径，不是每个对象必须经过的固定五级树，也不是L0—L8知识生命周期层级。

- 节点必须保留真实typed objectRef@revision；层级推进必须来自MHKA-03既有对象/事件/变化/RelationClaim及其合法谓词、方向、来源/证据、适用范围、认识状态、rights/qualification。
- 允许多父路径、多个主题入口和横向交叉关系；必须标明当前路径和关系语义，支持面包屑/返回/路径切换，并检测循环或失效引用。不得强制单父树或因同名、分类、数据库外键、空间距离、语义相似度和Demo connections推断父子关系。
- 只有已证实的结构关系可推进为父子导航；策展分组、研究解释、同时代比较和用户探索线索须保留各自语义，不得伪装为层级隶属。
- 缺少关系证据时不显示子项路径；关系冲突、来源失效、Revision变化、权利/资格撤回时停止该路径并重新读取，不复活旧焦点。多入口对象返回时保留用户进入时的原路径/焦点。
- HOME只呈现可理解的下一层线索和返回路径；深层对象关系分析进入EXP。不得为本功能新增第二套对象层级真源或持久化导航树。

###### 11.3.2.1 A18 HOME施工字段与数据消费补充

HOME V1.2 §10及API §18/Persistence §6.5.8为HOM005/006三种正交视图、稳定真实卡、路径typed refs和逐边权利/资格具体实现规范。已有六topic/公开作品独立正证保护，缺逐卡输入不成READY；目标仍保留R4同轨道，不增加页面或自动语义推荐。D-02及位置功能门保持。

##### 11.3.3 HOME交互行为合同与状态转换（C）

| 行为 | 确定规则 | 验收结果 |
|---|---|---|
| 默认漫游 | V1.8.3默认自动流动；以轨道位置连续推进，不是每6秒切换一个视角Tab | 画面连续移动；六视角切换与轨道漫游是两种不同操作 |
| 用户暂停/恢复 | 用户明确暂停后保持暂停，不能被定时器或视角切换自动重新启动；恢复只能由用户明确操作 | 暂停状态稳定；按钮有可访问名称及aria-pressed状态 |
| 手动浏览 | 支持横向拖动/滚动及左右方向控制；用户开始手动操作时暂停自动推进并优先保留用户控制 | 不抢夺滚动、焦点或触摸手势；可连续浏览 |
| 临时交互暂停 | 卡片悬停/键盘聚焦、附近线索面板打开、进入EXP、页面隐藏时暂停自动推进；离开临时状态后按原用户播放状态恢复，不覆盖用户明确暂停 | 面板/焦点操作期间轨道静止；用户暂停不会被自动恢复 |
| 减少动态偏好 | prefers-reduced-motion启用时禁止自动流动及非必要平滑动效；必须监听偏好在页面运行期间的变化，不得只在首次挂载时读取一次 | 偏好切换后立即生效；关闭减少动态偏好不应覆盖用户此前的明确暂停状态 |
| 视角切换 | 六视角名称、顺序、说明和分类逻辑保持V1.8.3；“漫游全部”为总览 | 切换只改变策展组/筛选，不把六视角变成六个孤立页面；按设计恢复该组的有效浏览位置 |
| 知识组织视图切换 | 同一对象可在空间/时间/关系视图间切换；主题视角与知识视图是正交维度 | 保持typed object@revision、topic、Focus、question、source/evidence与returnAnchor；目标视图重新核资格，缺数据不静默替代 |
| 多尺度层级导航 | 使用真实对象/事件/变化/RelationClaim关系，支持多父路径和交叉链接 | 有谓词/方向/证据/认识状态；支持面包屑、返回、循环检测；不得由DB外键/同名/距离/相似度推断 |
| 卡片聚焦 | 点击/键盘激活卡片后显示当前对象的问题、身份、时代/地点、来源及限制；聚焦对象与当前卡片ID保持一致 | 关闭后焦点返回原卡片；不得只改变Tab或跳到无关页面 |
| 附近线索 | 根据当前对象connections显示最多4个线索；它是对象关联的策展继续发现，不是地理附近搜索 | 没有可验证关系谓词/证据时使用“继续看看/策展线索”等中性语义；不得自动补随机对象或宣称因果、传播、影响、地理邻近 |
| 浮层关闭 | Escape和关闭按钮均可关闭；关闭后焦点回到触发卡片 | 键盘可完成打开/选择/关闭/回焦点全流程 |
| HOME→EXP | 用户显式发起；传递topic/object typed ref及精确revision、问题/意图、source/evidence refs、焦点、视角、轨道phase和origin/return anchor | 目标端重新核验权限、purpose、scope、资格和权利；不传递授权本身 |
| EXP返回HOME | 恢复原视角、轨道phase、focus、question和必要观察状态；对象删除、撤权或revision失效时清除失效焦点并退回仍可访问的组/总览 | 不只恢复视角和phase；不得复活旧权限或已撤权素材 |
| MoHen情境 | HOME向全局Host提供当前视角、对象、用户明确选定的问题及合法来源引用 | Host唯一；建议不自动变成用户决定；Live无Runtime事件时不显示RUNNING/COMPLETED |
| 推荐/候选 | 策展发现可按既有明确策展顺序；明确情境候选与个人兴趣个性化须满足D-02/Grant前置 | 候选理由/来源/证据/资格可回查；用户明确接受前不改变Focus；D-02 DEFER期间不启用语义推荐 |
| 地理附近 | 仅在用户明确请求并获浏览器/OS位置权限后，或手动选定地点时使用空间范围 | 位置来源/精度/范围/时效/退出可见；PersonalDataGrant另行核验；无权限/无证据不回退为虚构地理线索 |

**行为优先级：** 本表优先于当前代码中“每6秒切换视角”的实现和注释。V1.8.3的自动漫游是轨道位置推进；视角切换由用户选择。不得把定时切换六个视角当成自动漫游实现。

**返回锚点最小语义：**
- `origin.surface = "home"`；
- `perspectiveKey`：六视角之一或`roam-all`；
- `trackPhase`：当前轨道归一化位置或可稳定恢复的逻辑位置；
- `focusCardId`及精确`objectRef@revision`（存在时）；
- `question/intent`、来源/证据引用；
- `correlationId/expiry`等按现有ContextEnvelope合同约束的字段。
字段命名应映射B3 §13.1公共类型，不得新建平行Envelope。恢复时重新读取并校验对象当前revision/资格。




###### 推荐、候选与附近线索边界（HOM-007/HOM-008）

**HOM-007｜推荐类型与触发**

推荐/发现呈现必须区分三类，不得统称“系统推荐”：

1. **策展发现（EDITORIAL/CURATED）：** 基于明确的编辑策展顺序、主题组织或有依据的并置；不读取个人行为/私有兴趣。应标注“策展发现/继续看看”，不得伪装为“根据你的兴趣推荐”。
2. **明确情境候选（EXPLICIT-CONTEXT CANDIDATE）：** 只有用户明确聚焦某对象/主题并主动提出继续探索/比较问题时，才可形成候选；必须说明候选为何出现、关系类型、source/evidence、认识状态、限制和当前资格。候选不等于历史事实，用户明确接受前不得改变Focus、Trail或跨工作面状态。
3. **已确认兴趣个性化（CONFIRMED-INTEREST PERSONALIZATION）：** 只能使用用户明确确认的兴趣及当前ACTIVE PersonalDataGrant；Grant必须限定principal/grantee、data_scope、purpose、allowed_actions、期限和可撤回状态。PersonalDataGrant默认DENY；不得从点击、打开、停留、悬停、滚动、暂停或重复访问推断兴趣/认可，不得静默写入个人兴趣或跨会话复用已撤回数据。

所有候选先执行对象身份、当前Revision、来源/证据、rights、资格、purpose/scope/consumer硬过滤，再考虑经授权的呈现顺序。当前D-02自动语义推荐保持DEFER；本条只定义类别、触发和解除条件，不启用推荐算法、Embedding/向量检索、个性化排序、推荐API、服务或个人兴趣数据读取。D-02解除前只允许既有明确策展组织，不得把候选类型设计误读为施工授权。

**HOM-008｜三类附近线索与空间边界**

“附近线索”必须区分三类，禁止混用：

1. **对象关联/策展线索：** 由当前对象的真实关系引用或明确策展并置产生。当前HOME connections仅能作为Demo/策展继续发现入口；Live事实关系必须有合法RelationClaim/关系谓词、方向、来源/证据、认识状态和当前资格。无证时只能标注“策展线索/继续看看”，不得显示因果、传播、影响或地理距离。
2. **地理邻近候选：** 以用户手动选择的地点/区域为默认中心；只有用户主动选择“使用当前位置/查找附近”等明确动作，并获得浏览器/操作系统位置权限后，才可请求本次目的所需的设备位置。须披露用途、精度/不确定性、空间范围、采集时间、有效期和停止方式；默认不后台追踪、不跨会话持久化、不建立位置画像、不向Provider外传。设备位置权限与PersonalDataGrant不是同一授权；若涉及个人数据读取/处理，还须另满足PersonalDataGrant。拒绝/撤回/过期时立即停止读取并清除可复用的位置上下文，提供手动地点替代。
3. **历史/文化空间关系：** 必须以SpatialEvidenceClaim为语义约束，至少回指claim_ref、source_ref@revision、claim_kind、method_ref@version（适用时）、valid_extent、control_basis、spatial_reference（适用时）、accuracy_or_uncertainty、temporal_scope、epistemic_status、rights_and_qualification_refs及provenance。Geometry is a Claim；文字地名/文字位置不转换为坐标；视觉贴合、GIS距离或现代邻近不构成历史关系证据。

地理接近只表示空间范围内的邻近候选，不表示历史关联、影响、传播、因果或同时发生。不得将对象关联线索、地理邻近候选和历史空间主张合并排序或使用同一事实标签。空间范围/距离只有在来源、精度和有效范围足够时才可表达；没有依据时不臆造半径、坐标、距离或精度。

**B3-CL-HOME-NEARBY-001｜附近线索位置授权与空间证据合同**

本稳定条款适用于HOME-08附近线索的来源、授权、空间证据、结果表达和失败关闭。当前main未实现设备位置读取、HOME地理范围查询或空间候选服务；本次MAB不授权读取用户设备位置、不请求浏览器定位、不新增空间服务/PostGIS/API/Schema/Migration/RLS/GRANT/Storage/Provider或生产数据。未来任何实现须先满足本条、G3空间证据专业合同、SECURITY_ACCESS_CONTRACT §12.2及对应Owner/专业授权。

失效/失败处理至少覆盖：位置权限拒绝/撤回/过期、位置不可用/精度不足、手动地点身份不明、SpatialEvidenceClaim缺失/冲突/超出valid_extent或temporal_scope、来源/Revision变化、rights/qualification失效、空间范围不相交及服务不可用。失败时停止地理结果，不回退Demo/旧缓存，不把对象关系线索伪装成地理邻近；可保留仍合格的非地理策展线索。

**推荐与附近线索的共同边界：** 资格/权利/证据硬过滤先于展示或排序；任何用户建议必须由用户明确接受后才改变Focus/路径；不得以算法相似、主题共现、点击/停留或距离推导历史事实。

##### 11.3.4 HOME 27项Demo Fixture身份清单与Live资格隔离（D）

**27项是唯一设计Fixture身份集合，不是27个数据库实体、27个页面模块或27条可直接公开的知识资产。** 顺序以V1.8.3源码`allOrder`为准，必须原样保留：

| 顺序 | 稳定ID | 设计标题 | 原型身份 | 可用性 |
|---:|---|---|---|---|
| 1 | `vase` | 一件康熙瓷瓶的另一面 | S1 / SC_DESIGN_CATALOG_VERIFIED | DESIGN_ONLY_NOT_G5 |
| 2 | `shanghai` | 黄浦江畔的两张城市地图 | S1 / SC_DESIGN_CATALOG_VERIFIED | DESIGN_ONLY_NOT_G5 |
| 3 | `wave` | 海浪与富士山之间 | S2 / EXTERNAL_SOURCE_LINK_UNREVIEWED | CANDIDATE_ONLY |
| 4 | `egypt` | 尼罗河边的古代文明 | S3 / CURATORIAL_THEME_UNBOUND | CANDIDATE_ONLY |
| 5 | `food` | 餐桌上的历史 | S3 / CURATORIAL_THEME_UNBOUND | CANDIDATE_ONLY |
| 6 | `scripts` | 文字如何保存人的生活 | S3 / CURATORIAL_THEME_UNBOUND | CANDIDATE_ONLY |
| 7 | `sogdian-letter` | 一封想回家的古信 | S2 / H3_RESEARCH_FIXTURE_NOT_CERTIFIED | DESIGN_FIXTURE_NOT_G5 |
| 8 | `waterfront` | 地图与旧照片中的上海水岸 | S1 / SC_DESIGN_CATALOG_VERIFIED | DESIGN_ONLY_NOT_G5 |
| 9 | `ports` | 港口让世界变得更近吗 | S3 / CURATORIAL_THEME_UNBOUND | CANDIDATE_ONLY |
| 10 | `bronze` | 青铜器里的社会世界 | S3 / CURATORIAL_THEME_UNBOUND | CANDIDATE_ONLY |
| 11 | `grande` | 巴黎近郊的一天 | S2 / EXTERNAL_SOURCE_LINK_UNREVIEWED | CANDIDATE_ONLY |
| 12 | `western-inset` | 1904年上海地图中的西区道路系统插图 | S1 / SC_DESIGN_CATALOG_VERIFIED | DESIGN_ONLY_NOT_G5 |
| 13 | `baghdad` | 巴格达与知识的汇流 | S3 / CURATORIAL_THEME_UNBOUND | CANDIDATE_ONLY |
| 14 | `silk` | 丝绸之路，不只是一条路 | S3 / CURATORIAL_THEME_UNBOUND | CANDIDATE_ONLY |
| 15 | `chang-an` | 长安：一座跨越文化的城市 | S3 / CURATORIAL_THEME_UNBOUND | CANDIDATE_ONLY |
| 16 | `maya` | 玛雅文明的时间与城市 | S3 / CURATORIAL_THEME_UNBOUND | CANDIDATE_ONLY |
| 17 | `craft` | 一件东西是怎样做出来的 | S3 / CURATORIAL_THEME_UNBOUND | CANDIDATE_ONLY |
| 18 | `archaeology` | 从遗迹重新看历史 | S3 / CURATORIAL_THEME_UNBOUND | CANDIDATE_ONLY |
| 19 | `mesopotamia` | 两河流域的城市与文字 | S3 / CURATORIAL_THEME_UNBOUND | CANDIDATE_ONLY |
| 20 | `nalanda` | 印度古代知识的公共空间 | S3 / CURATORIAL_THEME_UNBOUND | CANDIDATE_ONLY |
| 21 | `thought` | 人类如何追问世界 | S3 / CURATORIAL_THEME_UNBOUND | CANDIDATE_ONLY |
| 22 | `printing` | 书籍怎样穿过时间 | S3 / CURATORIAL_THEME_UNBOUND | CANDIDATE_ONLY |
| 23 | `people` | 历史里的普通人 | S3 / CURATORIAL_THEME_UNBOUND | CANDIDATE_ONLY |
| 24 | `pacific` | 太平洋上的航海与迁徙 | S3 / CURATORIAL_THEME_UNBOUND | CANDIDATE_ONLY |
| 25 | `canal` | 城市为什么沿水而生 | S3 / CURATORIAL_THEME_UNBOUND | CANDIDATE_ONLY |
| 26 | `byzantium` | 君士坦丁堡的千年位置 | S3 / CURATORIAL_THEME_UNBOUND | CANDIDATE_ONLY |
| 27 | `swahili` | 东非海岸的城市与海洋 | S3 / CURATORIAL_THEME_UNBOUND | CANDIDATE_ONLY |

S1仅表示设计源登记的馆藏目录身份已核对，当前仍是DESIGN_ONLY_NOT_G5；S2为未认证研究夹具或外部来源链接候选；S3为尚未绑定逐项来源的策展主题。三者都不得因此直接进入Live公众Feed。每项Fixture的来源引用、说明、限制和对象身份应从冻结Fixture manifest原样继承，不得在组件中散落复制或自行改写。

**Demo要求**
- 27项完整装入单一版本化HOME Fixture manifest，并以`dataMode=DEMO`及稳定ID识别；与全平台统一DemoSession/Fixture graph共用，不创建HOME私有Demo模式或私有持久层。
- Demo必须展示六视角、总览、27项卡片、卡片类型差异、附近线索、聚焦、暂停/恢复和HOME→EXP模拟交接；所有页面持续标注“演示模式/模拟数据/不会写入真实业务”。
- Demo中的S1/S2/S3身份和来源限制必须可见或在卡片详情中明确可查；不得把“具名馆藏目录”显示成G5合格，不得把研究夹具或策展主题包装成历史事实。
- Demo数据不得写入Live API、Supabase、Storage或正式知识真源；Live无数据时不得自动切换Demo。

**Live数据合同**
- Live只读现有L5 read_model与G5 visual_stage合法消费者；每张卡片必须有稳定cardId、typed objectRef(type/id/revision)、sourceRefs、evidenceRefs、当前qualification/rights状态、consumer/purpose/scope及updatedAt；缺少任何必要身份/资格字段时不作为已合格卡片展示。
- 六个主题键按现有定义逐项隔离：`home-water-city`、`home-objects-life`、`home-ruins-civilization`、`home-writing-thought`、`home-art-people`、`home-exchange-journey`。专题请求必须使用对应topicKey；不得因专题无数据退回其他主题或全局最新投影。
- “漫游全部”只能消费经过G5授权、保留各对象主题身份且不会跨topic串味的合法聚合结果；当前无证据证明无topicKey的全局最新投影等同全域策展Feed，不能直接把它当作完整HOME Live Feed。
- 当前`readProductionRelationSummary(topicKey?)`返回的是摘要/故事种子/影像/实体字符串集合，不是满足逐卡身份和Revision要求的最终HOME ViewModel。尤其`home-perspectives.ts`当前以数组索引生成cardId、以topicKey代替对象引用，不能直接作为最终Live卡片身份合同。
- 本次WP-G4-01未重新查询生产G5 visual_stage记录，亦未为HOM-001/HOM-002制造生产触发或发起新的生产内容请求；既有生产证据限制保持NOT_VERIFIED。不得将历史观察时点的记录数表述为当前数量，也不得要求27项Demo Fixture与生产Live对象一一映射。

**Live逐卡投影与状态语义补充（MAB WP-G4-01，V1.52）**

1. **真实身份与修订。** Live卡片的cardId必须由真实对象身份及精确修订稳定确定，不得由数组下标、标题、topicKey、run内序号或展示顺序派生。objectRef必须是注册类型表中的LIVE TypedRef（type/id/revision）；可修订对象缺revision即拒绝作为正式卡片。现有TypedRefV1.revision在TypeScript接口中为可选字段，Live构造/校验边界必须额外强制必填，不得把类型可选误作业务可选。

2. **L5版本来源。** 复用现有control.qualification_current.artifact_revision及control.artifact_revision_for(type,id)版本映射。现有迁移20261107200000_mab_m5_d02_d05_private_candidates.sql已为world_projection、story_seed、evidence_pointer、map_timeline_projection及present_connection定义基于完整物理行内容指纹的artifact_revision。读取时必须同时确认当前资格、对象ID、artifact_revision与当前对象内容指纹一致；不得以generated_at、请求时间、run_id或合成字符串代替revision。该映射是既有工程能力，不授权新增Schema或第二套资产注册表。

3. **来源、证据、资格与权利。** Live sourceRefs/evidenceRefs必须保留原始资产/证据类型、ID、精确revision及locator，使用TypedRef或等价可验证引用；来源标题、展示文案、URL、read_model.story_seeds字符串及通用来源说明均不能替代引用。qualificationStatus必须与rightsStatus分开，至少能回指当前G5 decision/qualification ref、gate、consumer=visual_stage、purpose、scope、有效时点/依赖快照和拒绝原因；权利必须按实际展示/引用/改编等动作核验。缺失身份、修订、来源、证据、资格或权利中的必要项时，拒绝该卡片进入Live集合；不得用统一G5_QUALIFIED标签掩盖缺失字段。卡片updatedAt来自真实对象/投影的生成或更新时间，不得使用Feed请求时刻伪造内容更新时间。

4. **当下联系。** world_projections.payload.present_connections只能作为所属对象卡片内的有界生活延展，不创建独立卡片真源。每条当下联系必须能解析到真实present_connection@artifact_revision及精确FindingRevision，并独立满足G4 purpose=PL/qualified_present_link、allowed_scope、consumer、上游ClaimRevision/G3快照、Evidence snapshot、方法/规则版本及当前有效性；父投影还须满足G5 visual_stage与展示权利。G5父投影PASS不能替代逐条G4-PL，G4-PL也不能扩大G5消费范围。Agent retrieve.ts检索上下文、agent_context、故事标题或静态文案均不得替代HOME视觉消费者的双门核验。缺少逐条引用/资格时，只隐藏当下联系，不把它改写为确定性事实；若卡片自身身份/资格也不完整，则整卡不显示。

5. **公开作品卡片独立建模。** HOM-010公开作品发现必须使用独立PublishedWorkCardViewModel与精确WorkRef（work_id + revision_id），不得混入知识对象HomeCardViewModel。服务端复用唯一listWatchEligible()逐件当前资格目录，只向HOME投影允许公开的最小元数据（work_id、revision_id、title、允许公开的description、revision_no、published_at、source_schema）；不得把完整content、studio_beats、私有媒资或内部资格审计详情发送到HOME。沿用published_at DESC，不增加推荐/热度排序，不新建PublishedPointer或作品目录。HOME→WATCH完整C-02目标端接收/返回/恢复仍归STC-05；本包只形成HOME源端元数据卡片依据，不宣称端到端接通。

6. **四态及内部HOLD语义。** 状态按每个专题和“漫游全部”分别计算，不能用summary.available或任一专题有摘要推导整个Feed READY。READY：本次请求范围内所有预期专题分区均已成功读取，且每个预期专题至少有一张满足身份/Revision/source/evidence/G5/rights条件的卡片；单专题范围内至少一张合格卡即可READY。SPARSE：多专题请求中至少一个专题有合格卡，另一个或多个专题已成功读取但没有合格卡，或其专题状态为内部HOLD；必须返回逐专题状态/缺口，不按任意卡片数量阈值判断。专题读取失败须在逐专题状态中显示ERROR；若聚合仍有成功专题结果，整体为SPARSE并保留错误明细；若没有可用成功结果则整体ERROR。EMPTY：所选范围内所有专题均成功读取且没有任何合格卡；必须附原因码，区分无G5摘要、摘要可读但无完整逐卡输入、无当前合格卡。ERROR：读取/资格服务/结构解析失败且没有可用的部分成功结果；不得回退旧缓存、Demo或其他主题。现有结果类型中的HOLD继续保留为内部资格/权利/Revision未决状态：有候选但关键依据不明时不得伪装EMPTY或ERROR，也不得展示候选；可与其他已合格专题并存并体现在SPARSE逐专题缺口中。所有状态均须保留原因和逐专题结果。

7. **漫游全部与密度。** roam-all只能由六个topicKey的合格结果聚合，保留每张卡片原topic身份、对象/修订身份及资格，不得调用无topicKey的“全局最新投影”冒充全域Feed。当前没有经批准的数值密度/覆盖阈值；不得按卡片数量或摘要字符串数臆造“稀疏”门槛。D-02语义推荐继续DEFER；专题为空不从其他专题补位。


##### 11.3.5 HOME组件职责、当前代码事实与目标工程映射（E）

**当前main代码事实（2026-12-20 WP-G4-03核验HEAD d626fd89b10ed5407a7ba39026534542e55a045f；静态源码核验，不等同浏览器/生产运行PASS）：**

| 当前文件 | 当前main Blob SHA | 已有事实 | 与B3目标的差距/处置 |
|---|---|---|---|
| apps/web/app/components/HomeDiscoveryStage.tsx | 76833f4e1f0047ea182af0cc3b24fb3372cfef12 | C-01 buildExploreHref可组装topic/objectRef/revision/question/source/evidence/focus/ReturnAnchor；C-02 linkForHomeSubject/buildWatchHref只从Demo链接映射生成；无Studio入口/回调；Live卡片仍为空。 | KEEP C-01/C-02既有源端结构；ADAPT仅对G4-01合格Live对象/PublishedWork投影开放；新增C-07源端入口但受GL-013本地门控。 |
| apps/web/lib/home-card.ts | a109f46d03ef3446d0aa73a0ea2f948d72177ab9 | HomeCardViewModel有objectRef/connections等Demo字段；未形成Live PublishedWorkCard集合。 | C-01仅用合格Knowledge TypedRef；C-02仅用PublishedWork WorkRef；C-07不得将Demo/PublishedWork误作Studio知识源。 |
| apps/web/lib/home-demo-fixtures.ts | d5c63eb8e2d792868053a52635a10d09c765bd35 | 27项Demo Fixture及connections字符串只用于模拟。 | Demo不得触发真实EXP/WATCH/Studio Project/ResearchTask创建。 |
| apps/web/app/explore/page.tsx | 72d3d87e035b855e830bf8d76d62bc1eb4611af4 | 可解析from=home及objectRef/revision/sourceRefs/evidenceRefs/topic/question/return等HOME参数。 | 作为C-01目标端既有输入，G5/EXP目标端不在本包重审；URL参数不是授权。 |
| apps/web/app/lib/watch/watch-demo-links.ts | cd6a1a8e9498992d4b2962c041449ebd47672ebf | DEMO_WATCH_LINKS仅提供Demo对象到Demo Work链接映射。 | 不得把Demo链接作为Live PublishedWork来源。 |
| apps/web/lib/watch-entry.ts | 25053cf98c53058c846d857c291f152d3f13c5a7 | 支持from=home、workId/revisionId和HOME返回锚点解析；目标端已有精确引用/拒绝行为。 | G3/WATCH目标端直接继承，不在本包重审。 |
| apps/web/app/studio/page.tsx | 2f6e4a0365518cb4661d5fb46aec7f83648f329b | 路由仅处理demo/d00TaskId等既有参数；没有from=home/ContextEnvelope/ReturnAnchor来源解析。 | C-07当前不存在；G7 ProductLevel目标守卫不由HOME源端代替或补造。 |
| apps/web/app/studio/StudioWorkbench.tsx | 68369dce2026a6d193e994c1450b97eb5f8b9007 | 现有Studio U0 briefDraft初始为空；首份Brief由用户提交后沿现有逻辑创建Project/ResearchTask；没有HOME sourceContext预填接口。 | C-07仅需最小U0预填适配；保留现有用户确认与创建流程，不自动建Project/Task。 |
| apps/web/app/api/studio/projects/route.ts | fce4a26173e52de66e541057a7b6666435311e27 | 既有Project创建API。 | KEEP；仅在Studio U0用户确认后由目标端调用，本包不重审或修改。 |
| apps/web/app/api/studio/research-tasks/route.ts | 3f525a7497bc1ac3ff3adea8deac8a291ae24311 | 既有ResearchTask创建API。 | KEEP；与Project创建沿既有U0流程配合，本包不新增API。 |
| tests/e2e/stc02-c01-home-exp-journey.spec.ts | 0acf9a7ec3576afa0f27031fbf8c3e0bfdf0617a | C-01测试显式使用Demo，覆盖对象/焦点/返回锚点。 | 不证明Live HOME→EXP；目标端测试不重跑。 |
| tests/unit/stc05-watch-entry.test.ts | 31ddfb23bac4f5d172bdd37a9c2d4e171aeed2c4 | 覆盖WATCH目标端from=home、Work/Revision解析与失败关闭。 | 仅继承G3目标端；不证明Live HOME源端。 |
| tests/e2e/stc05-watch-gallery.spec.ts | e339545f880e3fe96fbd864056bdff0e566681de | 覆盖WATCH目标端Demo/资格状态和页面交互。 | G3目标端继承；不重审、不作为Live C-02证据。 |
| tests/e2e/stc03-studio-five-stages.spec.ts | 3f17de93c0bd3bcf40adc3d0cbfb548cde8ab674 | 覆盖Studio五阶段/既有U0—U4目标体验；无HOME来源上下文交接场景。 | C-07缺少HOME→Studio源端测试定义；本包仅补验收判据，不运行测试。 |

**本批工程事实回填（MAB-STC-02-EXECUTE-01，提交`7675c9c3`；上表为更早HEAD的历史快照）：**

- `apps/web/app/page.tsx`：已移除门户Hero与工作面入口墙，装配 `HomeDiscoveryStage`，并解析 `return`/`card|focus`/`phase` 供返回锚点恢复。
- `apps/web/app/components/HomeDiscoveryStage.tsx`：连续横向策展轨道＋八种尺寸模板；无缝循环使用两份卡片集合（副本 `aria-hidden`/`tabIndex=-1`/`data-clone`/无事件），phase 按副本宽度回卷；`data-track-phase` 以 `toFixed(4)` 暴露；Demo 27 项与 Live 空态分离；返回锚点先恢复相位再恢复焦点，且仅在卡片不可见时滚动。
- `apps/web/lib/home-card.ts`：`HomeCardViewModel` 增 `evidenceRefs`；`toObjectRef` 输出 `demo:home-item/<id>` ＠ `demo:revision/1`，与 EXP 侧 subjectRef 完全一致（C-01 身份继承）。
- C-01 交入参数：`from/return/topic/card/object/objectType/revision/evidence/source/question/phase`；未绑定来源的策展主题（`source` 为空）不提供探索入口，就地说明原因。
- ≤767px：视角 dock 与漫游控件按 R4 窄屏取值叠加 STC-01 固定主导航（56px＋安全区）高度，dock 左对齐让出墨痕标记位置；触屏隐藏方向键提示与左右按钮。
- 证据层：`LOCAL_BROWSER_VERIFIED`＋`PRODUCTION_BUILD_VERIFIED`；部署浏览器矩阵、真机、屏幕阅读器与 Owner 签收仍 NOT_RUN。

###### HOME组件责任目标

以下是必须实现的职责，不强制一职责一文件；文件拆分可由执行方在既有工程风格内决定，但不得改变职责、状态和交互：

| 组件职责ID | 必须承担的职责 | 必需输入 | 输出/事件 |
|---|---|---|---|
| HOME-01 LeadDiscovery | 主导发现：具体对象/问题、材料身份、时代/地点、来源限制、第一认知回报 | typed objectRef@revision、问题、source/evidence refs、资格/权利状态 | 打开材料观察或发起C-01交接 |
| HOME-02 DiscoveryRail | 六视角策展组与横向连续轨道；多尺度错落卡片和无缝循环 | 已排序的合格CardViewModel集合、当前视角、轨道位置 | 用户滚动/拖动/方向控制、焦点/位置状态 |
| HOME-03 EditorialRelation | 关系/比较及并置语义 | 主客体typed refs、relation type、证据、共同维度、不可比项 | 切换比较维度/打开附近线索；无证关系不输出事实连线 |
| HOME-04 MaterialObservation | 材料局部观察、来源定位和媒资资格表达 | object/evidence refs、source locator、display rights/G5状态 | 细读/来源查看；无权时停止媒资消费 |
| HOME-05 ContextualExpansion | 时空、地方和当代生活延展 | 年代、地点、生活/制度线索、来源和认识限制 | 继续发现或发起C-01 |
| HOME-06 ExploreHandoff | HOME→EXP正式交接与返回 | typed object/topic refs、revision、question、source/evidence refs、focus、returnAnchor | C-01请求；目标端重新鉴权；返回恢复 |
| HOME-07 全局Agent情境适配 | 仅向唯一MoHen Host提供HOME上下文 | 当前视角、焦点对象、用户明确问题、合法引用 | 更新全局Host情境；不创建第二Agent/Runtime |
| HOME-08 全局Footer | 不属于HOME局部组件 | 无 | 由RootLayout唯一GlobalFooter承担 |

###### 工程实现顺序（HOME范围）

1. 先保留STC-01已通过的全局RootLayout/导航/Footer/移动导航/MoHenHost/Demo底座；不得复制共享组件。
2. 重组`apps/web/app/page.tsx`，使HOME主体直接呈现R4发现世界，不再以旧Hero和工作面入口卡墙作为主体验。
3. 将`HomeDiscoveryStage.tsx`从Tab+单Feed模式改为V1.8.3连续横向策展轨道；保留六视角语义和现有主题键。
4. 建立稳定卡片ViewModel和单一Demo Fixture manifest；严格隔离Demo与Live。
5. 接入合法Live只读读模型；在逐卡typed refs/Revision/G5/rights证据不足时保持空态/HOLD，不临时新增API/Schema或伪造数据。
6. 实现附近线索、对象聚焦、键盘/触屏、焦点返回、reduced-motion动态监听和完整C-01返回锚点。
7. 定点替换`five-ui.css`中HOME旧门户/Tab/网格样式；不得改坏全局Token或其他工作面样式。
8. 完成§11.3.7验收；未执行的浏览器/设备验证如实标记NOT_RUN，不得以源码检查代替。


##### 11.3.6 STC-02范围边界与专业授权门（F）

- STC-02中的HOME范围仅覆盖G-02、H-01、H-02及C-01 HOME→EXP。HOME自身的发现舞台、27项Demo、漫游、附近线索、对象聚焦、返回锚点属于本批次；不得遗漏。
- C-01必须传递对象/主题typed refs、精确revision（对象适用时）、question/intent、source/evidence refs、focus和returnAnchor；目标EXP重新鉴权。交接不得传递资格、权限或私有原件。
- HOME→WATCH为C-02，归STC-05。STC-02不得实施C-02完整业务接线、不得新增Watch API或替代STC-05验收；若R4呈现该方向入口，只保留已批准的呈现/对象身份契约，并按当前批次授权状态处理，不得伪称端到端可用。
- 全局Host由STC-01提供。STC-02按§13.6.1提供HOME合法情境、动作、返回锚点与事件订阅；无合格卡片时不虚构对象，也不阻断已获准的其他任务。
- 本任务不授权任何数据库Migration、Schema、RLS/GRANT、Storage、生产API扩展、Agent Runtime、Provider/付费模型、Vercel配置或生产部署。任何此类变更必须满足PLAN与专业Owner单独授权门。
- H-18高级空间能力继续PARTIAL/BLOCKED_REAL_DATA；HOME可以呈现已有合格基础内容，但不得以地图/空间可视化制造无证几何、距离或因果结论。
- 任何与R4/V1.8.3的真实冲突，先记录原型位置、具体差异、用户体验影响、技术证据和最小替代方案，提交Owner；不得由施工执行方自行改设计。

- HOME空间/时间/关系视图及语义层级导航属于STC-02的呈现/交互责任；底层Entity/Event/Change/RelationClaim/SpatialEvidenceClaim、来源、认识状态与G3/G5资格继续由原知识/数据/专业Owner负责，HOME不得自建或自签。
- D-02自动语义推荐继续DEFER；任何推荐算法/候选服务的解禁不由HOME施工方自行决定。个人兴趣读取/处理仍受SECURITY_ACCESS_CONTRACT唯一PersonalDataGrant语义Owner约束，默认DENY；P-03个人兴趣脉络/相关个人数据服务仍归既有STC-04责任，HOME不得建立第二套兴趣库。
- 用户设备位置默认不读取。未来若经独立授权启用，须同时满足浏览器/操作系统位置权限与产品内明确动作；若涉及个人数据处理，再独立满足PersonalDataGrant。该设计边界不授权本批请求定位、后台追踪或持久化。
- H-18空间证据真实数据限制继续继承；EXP API-018不是HOME附近查询服务，不得直接调用或改作HOME地理附近服务。
- C-01 HOME→EXP源端由STC-02维护，EXP/G5目标端合同直接继承；C-02 HOME→WATCH源端由STC-02维护，WATCH/G3目标端合同直接继承；HOM-015沿用C-02的同一WorkRef与ReturnAnchor，不新增第二条WATCH交接、API或状态真源。
- C-07 HOME→Studio U0由STC-02负责源端上下文适配，STC-03继续负责既有Studio U0目标端；ProductLevel权威状态由G7既有专业Owner/服务提供。GL-013未解除时仅HOM-013入口本地HOLD，不扩大到C-01/C-02或其他工作包。


##### 11.3.7 HOME施工验收清单与准出证据

| 验收域 | 必须达到的结果 | 证据要求 |
|---|---|---|
| 权威继承 | 使用R4+V1.8.3+PDW-01 V0.3+PDW-00唯一有效版本；不存在旧原型混用 | 路径/SHA核对记录、设计映射记录 |
| 页面主体 | 首屏直接进入策展发现；连续横向轨道、多尺度错落卡片；无门户Hero/功能入口墙/双区舞台 | 真实页面DOM、桌面/移动视图实测；截图仅作辅助证据 |
| 六视角与Fixture | 六个专题视角+漫游全部；27个稳定ID与顺序、标题、身份完整 | Fixture manifest自动断言27项、顺序及ID唯一性 |
| 漫游控制 | 默认自动流动；暂停/恢复、手动拖动、键盘控制、焦点优先、减少动态偏好有效 | 交互测试；用户暂停不被自动恢复；reduced-motion运行时切换测试 |
| 多尺度卡片 | 卡片比例/位置/内容类型有异质节奏；无等宽网格/统一封面墙 | CSS/DOM结构与浏览器实测 |
| 附近线索 | 最多4条当前对象线索；无证关系不伪装因果/传播/地理距离 | 无连接、缺证据、撤权/失效对象的正反测试 |
| 知识组织视图 | 空间/地图、时间/演变、关系/比较三视图；与六主题策展视角正交；同一对象@revision/焦点/问题/来源/返回锚点连续 | 三视图切换、视图数据缺失/失效、对象身份不变、撤权/Revision变化正反测试 |
| 语义层级导航 | 可变尺度路径、真实RelationClaim、方向/谓词、来源/证据、多父路径/交叉关系及安全返回 | 无证父子、循环、多父、失效节点、Revision变化、焦点恢复测试 |
| 推荐与个人兴趣 | 策展发现/明确情境候选/用户确认兴趣个性化分离；D-02未解除不启用语义推荐 | 点击/停留不推断兴趣；PersonalDataGrant默认DENY、范围/用途/动作/期限/撤回测试 |
| 附近线索与位置 | 默认手动地点；设备位置须明确用户动作和浏览器/OS权限；不后台追踪/跨会话持久化 | 权限拒绝/撤回/过期、精度不足、手动地点、无空间证据和服务失败测试 |
| 历史空间证据 | 仅按SpatialEvidenceClaim及其来源/Revision/有效范围/精度/认识状态/权利资格表达；Geometry is a Claim | 文字地名不转坐标；地理接近不等于历史关系；无证据时不画几何/距离 |
| 对象聚焦 | 聚焦对象、来源/限制、关闭后的焦点恢复正确 | 键盘/触屏操作和焦点断言 |
| Demo隔离 | 27项全部可演示，显式模拟标识；无Live API/DB/Provider请求；可重置 | DemoSession测试、网络拦截和Fixture版本证据 |
| Live资格 | 只呈现逐卡typed ref@revision、来源/证据、G5/rights合格内容；无资格时诚实空态 | G5逐对象证据、topic隔离正反测试；当前数据缺口保持HOLD |
| HOME→EXP | 对象/问题/来源/焦点/returnAnchor完整传递；返回恢复原状态；撤权不复活 | C-01端到端Demo证据；Live未获准时标记NOT_RUN/HOLD |
| HOME→WATCH（C-02） | 仅从合格Live PublishedWorkCard传递Work TypedRef（workId+revisionId）、必要发布追踪引用和ReturnAnchor；HOM-015复用同一连接 | Demo链接不得作为Live；目标端G3重新核验PublishedPointer/WorkRevision/G5/rights；返回恢复HOME原卡片/轨道；HOM-015不新增第二交接 |
| HOME→Studio（C-07） | 用户明确选中合格Live知识对象并主动进入；最小ContextEnvelope/TypedRef@revision/source/evidence/用户问题/ReturnAnchor预填U0 Brief | Studio打开/草稿预填不创建对象；用户确认目标/问题/范围并提交首份Brief后才复用Project/ResearchTask API；GL-013未解除则HOM-013本地HOLD；不得roles.creator回退 |
| 全局组件 | 不重复装配GlobalNav/Footer/MobileNav/MohenHost；320px不溢出、不遮挡 | RootLayout调用链、各视口DOM/截图/键盘测试 |
| 代码与样式隔离 | HOME改动不污染EXP/Studio/Admin/WATCH/Personal及全局Token | 相关工作面回归、样式作用域检查 |
| 状态真实性 | Demo/Live分离；Live无数据不切Demo；Runtime未接通不显示运行态 | 网络/状态/错误路径测试和精确Commit |

**Live Feed状态验收补充：** §11.3.4定义的READY/SPARSE/EMPTY/ERROR及内部HOLD必须按专题与漫游全部分别验收；READY不得由摘要available推导，SPARSE不得使用未批准的数量阈值，EMPTY须有原因码，ERROR不得回退Demo/旧缓存，HOLD不得展示未决候选。无真实Live运行回执时仅可确认设计/源码差异，不得标记运行PASS。

**准出判定规则：**
- HOME的Demo视觉与交互基线实现可单独判定DEMO_PASS；不得以Live数据缺失为由缩减Demo体验。
- Live资格/数据合同未满足时，Live段保持HOLD；不影响已完成的Demo段，但不得宣称HOME Live PASS。
- 浏览器自动化或真实设备暂不可用时，相关项标记NOT_RUN，并记录人工复核所需步骤；不得阻断无关源码施工，也不得声称完整用户体验PASS。
- HOME自身能力和C-01分别验收；C-02及其他WATCH连接不作为STC-02准出前置条件。
- 任何一个核心视觉不变量（连续横向轨道、多尺度卡片、六视角、27项Demo、自动漫游/暂停、附近线索、唯一全局壳）缺失，均不得判定HOME DEMO_PASS。


### 3.2 EXP对象驱动探索（X-01—X-04）
#### 3.3 EXP探索（X-01—X-04）

##### X-01｜探索舞台与逐边证据/时空/关系表达（PDW03-H13强制继承）

- **Mapping/最终裁决：** X-01；`ADAPT_EXTEND + ADAPT`。
- **设计来源：** R4 EXP舞台；EXP规范V1.1 §9.1—§9.7；PDW03-H13正式关闭要求。
- **专业合同：** EXPERIENCE（EXP对象/状态/认识边界）、KALC（来源/资产权利）、SECURITY（对象级授权）、API（关系读取）、PERSISTENCE（引用/修订绑定）。
- **当前工程事实：** Explore路由、Workbench和关系摘要存在；relation detail Route返回423 fail-closed；Bridge关系摘要未证明逐边source/evidence、端点、revision及provenance ownership联合校验。
- **施工处理：** KEEP现有探索舞台、会话和合法关系读取；ADAPT关系/证据展示及UNKNOWN表达；不得将关系摘要、相邻作品或API-029结果当成已证历史关系。
- **数据/API/事件/权限：** 每条关系边至少具备稳定source_id/evidence_id、两端typed refs、两端适用revision、relation_type/方向、provenance ownership、认识/冲突状态、资格/权利快照。缺任一项即UNKNOWN/DEFER，不得作为已验证关系展示。读取按当前Owner/Session/授权范围。
- **依赖/责任：** EXP Owner、Knowledge/Data Owner、API/Persistence/Security Owner；依赖X-02对象与事件模型及G-05最小情境引用。
- **验收/回归：** 逐边验证稳定来源身份、两端对象/修订、关系方向、出处归属和授权；错误端点、无Evidence、revision错配、来源撤权、跨Owner均拒绝或UNKNOWN；423 fail-closed行为保留，直至完整验证后另行批准解除。
- **失败/恢复/回滚：** 缺证据显示UNKNOWN并保留来源引用；恢复时重新读取Source/Evidence和revision；撤权后停止新读取；回滚仅撤销关系展示适配，不改变原始证据/知识真源。
- **HOLD/DEFER：** PDW03-H13未关闭前，关系详情不得作为已验证关系；D-02语义推荐保持DEFER。
- **专业授权门：** 不修改Route、API、Schema、RLS或知识关系真源；后续实现须EXP/Knowledge/API/Security授权及逐边正反测试。

##### X-02｜Candidate、Focus/Claim/Source、Trail/Branch/Transition与Checkpoint

- **Mapping/最终裁决：** X-02；`NEW_ENGINEERING + ADD`；H-12；D-03继续DEFER；同时承载PDW03-H13证据边字段/校验。
- **设计来源：** R4 EXP；EXP规范V1.1 §9.1—§9.7，尤其§9.4—§9.6。
- **专业合同：** EXPERIENCE（八类对象/事件/状态）、API（传输操作）、PERSISTENCE（物理绑定/幂等/恢复）、SECURITY（Owner/Grant）、AGENT_PRO（执行级Receipt/Checkpoint）。
- **当前工程事实：** EXP Session/页面部分存在；Candidate/Trail/Branch/Transition等完整持久服务未证明；关系详情423；逐边Evidence校验未实现/未验证。
- **施工处理：** ADD缺失对象/事件接线；复用既有Session和合法read-model；不得把Candidate当实际Trail，不创建第二EXP会话真源或第二Receipt系统。
- **数据/API/事件/权限：** 八对象按EXPERIENCE合同；Transition追加写并具event_id/idempotency_key/expected_session_version语义；Candidate必须由用户确认才进入实际路径；EvidenceContext只引用source/evidence/revision及校验快照，不复制原件。每条关系边继承X-01逐边证据字段。
- **依赖/责任：** EXP/Experience Owner、API/Persistence、Security及Agent Runtime；依赖X-01证据校验、G-05回执/Checkpoint合同。
- **验收/回归：** Candidate确认/拒绝/过期、UNKNOWN、Focus/Claim/Source同步、Trail/Branch回退、重复请求幂等、版本冲突、Checkpoint失效、逐边证据缺失及撤权负例；23项EXP规格全部实际运行后才能关闭相关HOLD。
- **失败/恢复/回滚：** 部分来源失败保留已确认状态并标注缺口；过期Checkpoint/Revision或撤权时失败关闭；回滚仅回退新增EXP服务/呈现，保留追加事件与合法审计。
- **HOLD/DEFER：** H-12未关闭前不开放完整持久化；D-03高级自动分支/复杂多Agent导演不进入当前最小范围。
- **专业授权门：** 不新增Schema、API或Runtime；任何新增对象/事件/持久化须EXP/API/Persistence/Security/Agent专业Owner和阶段C批次授权。

##### X-03｜EXP私有会话Owner-only与Operator Grant

- **Mapping/最终裁决：** X-03；`HOLD + ADAPT`；H-10。
- **设计来源：** R4 EXP个人化情境；EXP规范V1.1 §1—§7；Personal Space规范V1.1 §3/§8；MHKA-02/03。
- **专业合同：** SECURITY §12.1—§12.5、EXPERIENCE、API、PERSISTENCE。
- **当前工程事实（2026-12-20 main/PG只读复核）：** 通用canAccess有Operator分支，但ExploreSession现有Route均显式Owner-only；public.explore_sessions RLS开启但无policy，mohen_app_runtime无表权限，service_role/postgres绕过RLS；DATABASE_URL部署角色未核实，数据库层Owner隔离未证明。H-10继续HOLD。详见§11.4.7当前main/PG复核。
- **施工处理：** KEEP现有Session与Ownership实现作为定点适配入口；ADAPT为默认Owner-only；Operator例外必须具名、对象/用途/动作/期限限定、可撤回且可审计。涉及个人数据时必须遵循PersonalDataGrant唯一语义，不能用Role/Membership代替。
- **数据/API/事件/权限：** 服务端从Session确定Principal；按session Owner、对象范围和有效Grant判定；不得信任客户端owner_id、UUID不可猜测或前端显隐。
- **依赖/责任：** Identity/Security Owner与EXP Owner；依赖真实PG/RLS、Grant真源及会话失效机制。
- **验收/回归：** Owner本人允许；匿名、其他Owner、Operator无Grant、Grant范围外、过期/撤回Grant均拒绝；具名有效Grant只允许限定动作；审计可追溯。
- **失败/恢复/回滚：** 授权查询失败一律DENY；恢复后重新核验；撤权立即阻断后续请求；回滚不恢复跨Owner旧权限。
- **HOLD/DEFER：** H-10保持HOLD，直至Owner-only/Grant/RLS/HTTP正反测试有真实回执。
- **专业授权门：** 本轮不改helper、RLS、Grant、Session或数据库；后续需Security/EXP专业授权。

##### X-04｜EXP历史空间证据S1—S5（B-02）

- **Mapping/最终裁决：** X-04；`NEW_ENGINEERING + ADD`；本轮新增Mapping。
- **设计来源：** PDW EXP规范V1.2 §9.8；现行MHKA-02下位体验合同§4.4；MHKA-03 §12。
- **专业合同：** DATA_CONTRACT §7、API_TOOL_CONTRACT §11.4、PERSISTENCE_BINDING_CONTRACT §7.1、SECURITY_ACCESS_CONTRACT §13.3；S1—S5是呈现规则，不新增五类物理对象或五张表。
- **当前工程事实（2026-12-20 main/PG只读复核）：** H1/H2 Migration已在当前Supabase Ledger登记；Live ExploreWorkbench.tsx（Blob d03155de1620c57046b149f6f838a516daabc015）已调用API-018并把spatialEvidence交给ExploreSpatialPanel，旧版“尚未接入API-018”表述已过时。当前请求未传topic，且Workbench向面板传入visuals=[]；topic问题已在WP-G5-01记录，不在本包重复立项，S5原图叙事当前无Live呈现证据。生产历史主张0、关联0、空间适用证据0；PostGIS未安装；实体空间描述仍以文字位置为主。
- **现有工程落点：** API-018路由apps/web/app/api/explore/spatial/route.ts（Blob 19124b16f255e4f94f9e213fd6173afc74f8c378）；Repository packages/data-access/src/historical-space-evidence-repository.mjs（Blob ac6a24c522a231838e02b7d6fce70d7095c6ddbb）；视图模型apps/web/lib/spatial-evidence-view.ts（Blob 24f8a7b4c4adf6b7eaf7b9686fa1e9350bdd609e）；面板apps/web/app/explore/ExploreSpatialPanel.tsx（Blob 50b5ff8e79a948e87df7735fb3931af10a8293c3）；Workbench当前main Blob d03155de1620c57046b149f6f838a516daabc015。Live调用API-018并消费spatialEvidence；不传topic、未把API summary.visuals传入面板（visuals=[]）；当前没有S5原图卡片。H1/H2 Migration与受控函数保持原位。
- **目标行为：** 在现有EXP空间观察舞台中按证据支持程度选择S1全局配准、S2局部配准、S3锚点关联、S4解释性空间重建、S5原图叙事；五者是同一SpatialSurface的呈现子型，不新增导航/工作面/Agent/知识真源。
- **B3基础施工范围（当前main已实现的安全基础体验）：** Live ExploreWorkbench已调用经Session认证的GET /api/explore/spatial，消费spatialEvidence.status/coverage/gaps/claims；面板已有loading、NO_SPATIAL_CLAIMS、CLAIMS_PRESENT_UNVERIFIED、401/login_required及503/service_unavailable状态。当前Workbench不传topic且传入visuals=[]，故不形成主题隔离读取或S5原图呈现；topic缺口已由WP-G5-01记录，不在WP-G5-03重复立项。区分文字位置/空间关系/几何主张；geometryRenderable=false时不渲染地图几何、不推算坐标、不套合、不回退到未经验证地图。该安全基础体验不依赖PostGIS；本包不新增施工任务。
- **S1—S5条件门：** S1须具备全幅控制依据、坐标参考、方法版本、有效范围和精度/误差资料；S2须具备局部控制依据与有效窗口且不得外推；S3须具备锚点身份、来源和明确关系且不得伪装坐标变换；S4须具备真实方法、时间范围、解释证据和不确定性披露；S5须核验原图材料来源/版本/原始定位及相应展示使用权利，保留原图空间，不强制现代坐标。缺少各自条件时不可启用。
- **数据/API/事件/权限：** 按DATA_CONTRACT §7读取claim/source@revision/claim_kind/method@version/valid_extent/control_basis/spatial_reference/accuracy_uncertainty/temporal_scope/epistemic_status/rights/qualification refs；应用角色只能EXECUTE受控只读函数，不可直接读取关联表。缺失物理语义不得由开发平台猜测或补字段。
- **依赖与责任角色：** EXP/Knowledge/Data/API/Persistence/Security Owner；真实来源/数据填充/审核由Data/Knowledge/EXP专业Owner明确；方法、有效范围、控制依据、空间参考、精度/不确定性和验证责任由MHKA-03/05及空间数据专业Owner明确。
- **验收与回归：** H2隔离Fixture历史测试已验证supports/contradicts/contextualizes、缺失证据/版本/空间适用性/来源URI/权利、精度/时间/不确定性、文字位置不转坐标、几何不可渲染、topic无匹配统计归零及应用角色权限边界。当前main已有Live API-018与SpatialPanel接线代码，但本次未运行单元/E2E/浏览器测试；现有stc02-explore-spatial-evidence.spec.ts仅覆盖未认证拒绝，不构成完整Live UI验收，E2E仍NOT_RUN。Fixture不构成生产真实数据正向验收。
- **HOLD/DEFER及解除条件：** H-18保持`PARTIAL / BLOCKED_REAL_DATA`，只阻断依赖真实空间数据/几何方法的高级能力启用，不阻断B3基础体验施工图准出。解除须具备真实来源/版本/定位/权利、主张—证据关联、空间适用性、方法/范围/控制依据/坐标参考/精度/不确定性，并完成生产数据正向验证。
- **专业授权门：** 不补造坐标、控制点、精度、历史边界或来源权利；不强制套合；不安装PostGIS、不新增GIS服务/Schema/字段/写入入口、不回填生产数据。高级能力另需专业合同明确和Owner独立授权。

##### 11.4 EXP｜对象驱动探索舞台

**屏幕装配**

- 顶部：当前探索主题、来源工作面、返回锚点、会话状态。
- 主舞台：当前Focus对象及其时间、空间、关系、叙事和证据视图；视图切换不得丢失对象身份和会话版本。
- 路径区：候选、分支、回退、继续、观察状态和探索轨迹。
- 证据区：来源、证据等级、空间/时间覆盖、冲突、未知和不可用原因。
- 侧栏：全局MoHen并行协作；不得以普通搜索表单替代对象驱动舞台。
- 结果区：用户确认后的路径、观察和证据摘要；所有结论可追溯到来源引用。

**八类对象及生命周期**

| 对象 | 必需字段 | 生命周期/转换 |
|---|---|---|
| ExplorationSession | sessionId、ownerRef、intent、originSnapshot、stateVersion、status | CREATED→ACTIVE→PAUSED/ARCHIVED |
| Focus | typedRef、revision、selectedAt、sourceRefs | SELECTED→REPLACED/CLEARED |
| Candidate | candidateId、typedRef、reason、evidenceRefs、confidenceClass | PROPOSED→ACCEPTED/REJECTED/EXPIRED |
| Transition | transitionId、fromRef、toRef、eventType、actorRef、version | PROPOSED→CONFIRMED/REJECTED→APPLIED |
| Trail | ordered event refs、currentIndex、returnAnchor | APPEND/BACKTRACK/RESTORE |
| Branch | branchId、parentSession、forkVersion、focusRef、status | OPEN→MERGED/ABANDONED |
| ObservationState | observedAt、viewType、filters、viewport、selectedEvidenceRefs | SAVED→RESTORED/EXPIRED |
| EvidenceContext | sourceRefs、evidenceRefs、qualification、rights、coverage | CURRENT→STALE/REVOKED |

**强制规则**

- 候选与路径必须由用户确认；Agent提出不等于用户接受。
- 每次状态转换提交expectedVersion和idempotencyKey；版本冲突返回409，不覆盖新状态。
- 刷新、返回和跨工作面恢复必须恢复session、focus、trail、branch和观察状态；不能只恢复topicKey。
- 关系/空间/时间结论必须保留证据等级与不确定性；没有合格证据时显示未知，不绘制虚假确定关系。
- 当前ExploreWorkbench的ExplorationModel是客户端内存模型；它不能单独满足持久化、刷新恢复和跨面恢复。Demo可用sessionStorage；Live必须使用§13定义的会话事件/状态持久化合同。



##### 11.4.1 EXP设计权威、版本冻结与本地执行读取路线（V1.7）

**体验权威与适用边界**

- 本专项体验验收依据：PDW-00—06最终签收成果；EXP屏幕级布局、视觉、对象交互和用户可见行为以PDW-06 R4为最终整合基线。
- EXP专项设计合同：PDW-03正式入口及其R0—R7最终有效成果；PDW-03 §17.21.4为正式关闭裁决。PDW-03已CLOSED / OWNER_APPROVED / IMPLEMENTATION_NOT_STARTED，不得重新启动设计研究。
- 全局墨痕与全局底座：PDW-00正式签收成果，尤其§9.2、§10.3、§10.16；EXP只提供合法情境引用，不创建第二Agent、第二宿主或独立对话真源。
- MHKA-00—05及当前专业合同继续约束架构、知识/证据、数据、权限、Agent、运行和安全。技术约束不得静默缩减Owner已签收的EXP体验。
- 本节是B3现有EXP施工合同的定点深化，不改变PDW签收设计、不新增Mapping ID、不改变STC批次责任，不构成代码/API/Schema/RLS/GRANT/Agent Runtime/部署施工授权。

**本节唯一设计源及Blob冻结**

| 来源 | 当前main路径 | 当前Blob SHA | 必须读取范围/用途 |
|---|---|---|---|
| 全平台整合体验基线 | `tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html` | `0102249b419409ee6696347db81ce9527b0e9435` | 完整HTML实体；EXP CSS §191—246、§706—869；EXP DOM §1201—1216；EXP交互脚本§1467—1585及其被调用的全局导航/墨痕函数 |
| EXP正式设计入口 | `tasks/implementation/PDW/PDW-03_EXP完整探索体验设计与真实主题双组件验证正式入口_V0.1.md` | `f8c27ff3402e8149b42f1b8e280e11e28da48eeb` | §13.2—13.10、§14.1—14.8、§16.1—16.9、§17.17.1—17.17.6、§17.20—17.21.4 |
| EXP唯一专项原型 | `tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-03_EXP_V0.1.html` | `011c60885544429c822c7e52d212a1feeb2087f9` | 仅核对专项独有EXP行为和细节；不作为并列全平台原型 |
| EXP R6/R7技术映射报告 | `tasks/implementation/PDW/PDW-03_R6探索导演设计工程映射与R7五层交付自检报告_V0.1.md` | `f0b6c6d9edaa2983e3257244eb1f897e18771b1d` | §2—§9及相关测试规格；用于核实八类状态对象、12类元素×10类意图、候选规则、事件/持久化边界、15项工程映射和23项测试规格 |
| 全局协作正式入口 | `tasks/implementation/PDW/PDW-00_全平台统一体验底座设计补强正式入口_V0.1.md` | `07b72d3ec958c2b569450212c8c51a65f88c142d` | §9.2、§10.3、§10.16.2—10.16.4；确认唯一MohenHost、三独立状态轴、ContextEnvelope和异常降级 |
| 当前B3施工图 | 本文件 | 以main当前Blob为准 | §11.4.1—11.4.13、§11.9、§12.2—12.4、§13.1—13.9、§14的X-01—X-04/C-01 |
| 当前施工计划 | `tasks/implementation/MAB/PLAN.md` | V1.56起始版本；修订后以main为准 | §7.2 STC-02完整任务合同；不改变批次边界 |

**本地开发平台最小读取路线**

1. 根AGENTS.md、PLAN、CURRENT顶部及活动任务块、AUTHORITY_INDEX、TASK_EXECUTION_PROTOCOL。
2. 本册§11.4.1—11.4.13、§11.9、§12.2—12.4、§13.1—13.9及§14中X-01—X-04/C-01。
3. R4完整HTML实体；PDW-03只读本表列出的正式章节；PDW-00只读本表列出的全局协作章节。
4. 当前main下表列出的EXP代码、直接依赖、API、数据/状态模型和测试。
5. 只有当上述源文件Blob SHA变化或某一行为无法由指定章节解释时，才沿对应正式入口扩大定向读取；不得回读无关PDW过程稿或重新研究设计。

R4中的金泽水乡、桥梁、寺址、固定候选、图片与时间节点是签收原型的示例内容和交互夹具，不是生产知识库、Live Fixture或已获G5资格的历史结论。R4的本地JavaScript用于展示候选确认、Focus切换、分支、回退和观察等交互外观；其中内存数组、回退时pop/截断等原型实现不构成持久事件语义。实际状态/事件/恢复语义以PDW-03 §17.17及R6/R7工程映射为准，必须按本节追加式事件、幂等和版本合同施工。施工方必须复现交互结构和证据边界，不得将原型中的静态文案/脚本冒充开放式Agent推理或正式知识资产。


##### 11.4.2 R4屏幕结构与视觉基线（不可降级）

EXP必须保持“单一探索主舞台 + 按需辅助组件 + 全局MoHen宿主”的结构：

| 屏幕区域 | R4基线及用户实际感知 | 强制施工行为 |
|---|---|---|
| EXP工作面顶线 | “探索现场”身份、来源/起点状态、返回来处 | 显示合法来源和会话状态；返回动作恢复来源锚点，不得默认结束会话 |
| Focus Header | 当前探索对象/问题、必要时间/地点/来源身份 | 随Focus变化；不得固定显示一个通用搜索标题 |
| Dynamic Stage | 对象/局部/关系/时间/空间/比较/当代联系/未知留白中的一个主要视觉表达 | 按对象类型、用户意图、证据资格与权利状态动态选择Surface；不得退化为永久四Tab或信息门户 |
| Discovery Cues | 当前焦点周围1—3条有依据的继续方向 | 每条说明目标/理由/证据边界；用户选择前只是候选 |
| Path Navigator | 当前分支、路径节点、上一步、回到起点、分支切换 | 默认轻量；不占据主舞台；观察操作不增加路径节点 |
| Evidence Drawer | 当前焦点对应的主张、来源、版本、定位、认识状态、冲突、未知、权利/资格限制 | 默认关闭，按需展开；Focus变化时同步；关闭后保留舞台和路径 |
| Global MoHen | 由PDW-00唯一MohenHost承载，按需提示/展开/并列/浮动 | 不在EXP创建第二Agent或常驻独立聊天栏；舞台优先 |
| Insight Capture | 用户明确认可的摘要、备注、未决问题 | 默认收起；保存必须明确用户动作和真实回执；私人认识不自动进入Studio或正式作品 |

**布局禁止项**

- 禁止把EXP做成普通搜索表单、固定左中右三栏、四个永久视图Tab、对象列表门户或Studio阶段工作台。
- 禁止墨痕默认占据EXP主舞台；默认低干扰，用户主动唤起或满足PDW-00条件提示门槛时才展开/提示。
- 桌面：舞台保持主体；墨痕按PDW-00规则浮动/停靠；证据独立侧抽屉；同时展开多个辅助域时不得把舞台压成窄栏。
- 平板：单舞台优先；墨痕或证据使用覆盖式抽屉；切换时各自状态保留。
- 手机：单舞台；墨痕底部面板/入口、证据底部或全屏抽屉、路径独立轻量入口；不得出现三栏，底部安全区与固定导航不重叠。
- 最小宽度320px；验收宽度沿用§11.10：1440、1280、1024、768、390、320px；遵循Reduced Motion、键盘可达、焦点返回、44px触控目标及非颜色单一状态表达。


##### 11.4.3 EXP对象驱动探索行为合同

EXP不是固定阶段流程。用户可从HOME主题、明确问题、对象/地点、合法来源锚点或直接探索进入；任何时刻可观察、提问、比较、回查、接受/拒绝建议、主动转向、回退、分支、暂停、恢复、返回来源或明确结束。

**单次探索动作因果顺序**

1. 用户动作产生意图：观察对象/局部、提问、比较、查看依据、跟随关系、主动指定新焦点，或拒绝建议。
2. 系统识别当前意图；意图不明确时只请求必要澄清，不自动选定方向。
3. 服务端/合法知识读取层核验对象身份、来源版本、Claim/Evidence、权限、资格、权利和时空范围。
4. 生成0—3条候选方向；每条候选须包含目标TypedRef/局部、推荐理由、预期认识增量、证据引用/状态、解释边界、适用Surface和失效条件。
5. 用户接受、拒绝、暂缓、改问或主动转向。**只有明确采纳/主动转向且服务端提交成功后，才改变Focus并形成实际路径Transition。**
6. 舞台Focus、Claim、SourceVersion、EvidenceContext、认识状态和权利状态同步更新；不得先切换舞台再继续展示旧证据。
7. 仅实质焦点变化进入Trail；面板开合、缩放、平移、局部框选、时间观察视角、布局调整不增加Trail。
8. 提供回退、前进、另开分支、回到根焦点、暂停、恢复、返回来源或明确结束的退路。

**候选与用户控制**

- 候选状态至少区分PROPOSED、ACCEPTED、REJECTED、EXPIRED/STALE；候选不等于实际路径。
- 拒绝/暂缓不得改变当前Focus、原始问题或既有Trail；不得自动扩展其他候选。
- 同一对象在不同意图下可产生不同候选；不同对象也可进入相同认识任务。不得以对象类型和任务类型一一绑定。
- 候选排序只能在来源/身份/权利/证据硬门通过后组织推荐；分数不能抵消不合法状态，冲突候选必须并列，UNKNOWN是合法结果。
- 当没有可靠方向时允许停留当前Focus，不得为了“连续体验”补造关系、路线、位置、年代或因果。


##### 11.4.4 八类核心状态对象、知识对象与身份引用

PDW-03 R6定义的八类EXP状态对象是状态模型，不是八个页面或八张表的直接命令：

| 状态对象 | 最低语义字段 | 生命周期/规则 |
|---|---|---|
| ExplorationSession | session_id、actor/owner引用、EntryContext、intent、status、focus_ref、active_branch_id、version、return_anchor_ref、时间戳 | NEW→ACTIVE↔PAUSED→ENDED；安全中断可RECOVERY_REQUIRED；返回来源不等于结束 |
| ExplorationFocus | focus_id、element_type、object_ref@revision、local_anchor、temporal_scope、spatial_scope、focus_reason、version | PROPOSED→ACTIVE→SUPERSEDED/INVALIDATED；用户选择或主动转向后成为ACTIVE |
| ExplorationCandidate | candidate_id、目标TypedRef/局部、任务/意图、理由、认识增量、claim/source/evidence引用、证据状态、适用Surface、失效条件 | PROPOSED→ACCEPTED/REJECTED/EXPIRED/STALE；未采纳不得进入Trail |
| ExplorationTransition | transition_id、from_focus、to_focus、candidate_ref、trigger_event、branch_id、evidence_context_ref、source_revision_refs、actor、version、idempotency_key | PROPOSED→COMMITTED或REJECTED/ROLLED_BACK；服务端追加式、幂等、版本条件 |
| ExplorationTrail | trail_id、session_id、branch_id、ordered_transition_refs、head_transition_id、version | 只由已提交Transition形成；回退移动head或记录BACKTRACK，不删除历史 |
| ExplorationBranch | branch_id、parent_branch_id、fork_transition_id、head_transition_id、status、label、version | 用户明确另开分支后创建；各支线独立保留，可切换/恢复 |
| ObservationState | focus_id、medium、viewport、zoom、pan、selected_region、open_local_ref、local_stage_view_state、updated_at | 默认EPHEMERAL；不形成Transition/Trail；显式保存书签才可持久化 |
| EvidenceContext | focus/version、claim_refs、source_refs@revision、evidence_refs、epistemic_status、conflict_refs、boundary、rights_refs、qualification_refs、authorization_check_ref、checked_at | CURRENT→STALE/INVALIDATED/REPLACED；每次读取/恢复重新核验权利与资格 |

**知识对象引用与路径对象分离**

- Topic/Theme、Question、HistoricalEntity、Claim、Source/SourceVersion/Locator、HistoricalRelation、Interpretation、OpenQuestion、ComparisonSet、PresentConnection是探索内容与知识语义对象；必须通过注册TypedRef或经验证的来源引用标识，不以显示名称作为身份。
- 历史知识关系必须有谓词、时空范围、Claim和Source/Evidence依据；用户从A点击到B只形成导航/路径关系，不自动证明A与B有历史联系。
- 时间关系必须携带年代精度/时间口径；空间关系必须携带定位精度/geometry来源/权利；比较关系必须说明对象、维度、时间口径和可比性；当代联系须有独立当代来源或明确标注为观察视角。
- Focus、Claim、SourceVersion、EvidenceContext和Rights/Qualification引用必须一致；不能用标题、数组下标、裸字符串或页面slug替代TypedRef。
- 真实引用按§13.1 TypedRef；Demo引用必须dataMode=DEMO且使用demo:命名空间，禁止映射进Live。


##### 11.4.5 事件、状态转换、幂等与回退合同

所有改变服务端持久状态的事件必须具备服务端派生Actor、event_id、idempotency_key、expected_session_version、request/correlation_id；服务端返回新stateVersion、状态摘要、真实事件回执和可恢复引用。版本冲突返回VERSION_CONFLICT/409；重复事件不得重复执行；无COMMITTED回执不得显示已提交。

| 用户动作/事件 | 是否改变Trail/Focus | 强制行为 |
|---|---|---|
| START_SESSION / RESUME_SESSION / PAUSE_SESSION | 只改变会话生命周期 | 保留合法Focus、路径、来源和ReturnAnchor |
| PROPOSE_CANDIDATE | 否 | 生成候选及依据；不移动舞台 |
| ACCEPT_CANDIDATE | 是 | 重验候选/对象/来源/权利；提交Transition后更新Focus/Trail |
| REJECT_CANDIDATE / DEFER_CANDIDATE | 否 | 标记候选状态；保持当前Focus和Trail |
| DIRECT_TURN / FOCUS_SET | 是 | 用户明确指定目标；经证据/权利门后提交Transition |
| BACK_STEP / FORWARD_STEP | 仅移动当前分支head | 不删除历史，不跳入其他分支 |
| NEW_BRANCH / SWITCH_BRANCH | 是，改变活动分支指针 | 保留分叉点与其他分支；恢复对应Focus/EvidenceContext |
| RETURN_START | 移动到本次EXP根焦点 | 不等于返回HOME，也不结束会话 |
| INSPECT_EVIDENCE / VIEW_EVIDENCE | 否 | 只打开证据域/记录展示状态，不产生新发现 |
| OBSERVATION_UPDATED / OBSERVE_UNDO / OBSERVE_REDO | 否 | 只改局部观察状态，不写Trail |
| SAVE_INSIGHT | 否 | 用户明确保存私人认识；返回真实保存回执；不自动进入Studio |
| EXIT_TO_ORIGIN | 否 | 退出EXP工作面并恢复来源锚点；会话可转PAUSED，不自动END |
| END_SESSION | 不删除历史 | 只有用户明确结束才进入ENDED；不等于删除个人记录 |

任何返回、刷新、恢复、并发冲突或来源修订变化，必须先恢复语义状态并重新核验权限/权利；不得把旧截图、旧缓存或失效媒资当作当前有效内容。


##### 11.4.6 EXP组件责任、当前代码映射与改造落点

以下组件名称按PDW-03行为合同定义目标职责；不要求为每个名称机械新增文件。优先在现有EXP工作面内原地改造，保持唯一组件Owner。

| 组件/责任 | 目标职责 | 当前代码事实与工程落点 |
|---|---|---|
| ExplorePage / EntryContextAdapter | 接收合法入口上下文、创建/恢复会话、验证来源参数 | `apps/web/app/explore/page.tsx`：当前仅接收topic/from/return并读取摘要；需接入TypedRef、Revision、完整ReturnAnchor与会话恢复 |
| ExploreWorkbench / EXPWorkspace | EXP工作面组合、当前Session与用户命令协调 | `apps/web/app/explore/ExploreWorkbench.tsx`：当前承载问答、四个视图checkbox、内存模型和内容区；需从“查询+多域面板”改为对象驱动舞台协调器 |
| FocusHeader | 当前对象/问题、必要时空/来源、返回来源 | 当前仅有HOME来源文字和返回链接；需接收服务端确认Focus及精确引用 |
| DynamicSurfaceCanvas | 一个主视觉表达，按意图和证据动态呈现对象/关系/时间/空间/比较/当代联系/未知 | 当前关系图、时间轴、故事、空间面板并列在静态内容结构中；需改为按当前Focus动态装配，不得固定四Tab |
| DiscoveryCueSet | 1—3个有据候选、理由和用户选择 | 当前没有通用候选服务/候选状态交互；R4静态脚本的规则候选仅属原型模拟 |
| EvidenceDrawer | 当前Focus对应Claim/SourceVersion/Evidence/权利/资格/未知 | 当前证据摘录、冲突和未决问题在右侧Narrative/内容域展示；需改为Focus绑定的独立抽屉 |
| ExplorationPathNavigator | Trail、Branch、BACK/FORWARD/RETURN_START | 当前内存模型有transitions/branches定义，但生产UI未形成完整服务端路径操作 |
| InsightCapture | 用户确认保存私人摘要/备注/未决问题 | EXP-023 DiscoveryRecord逻辑语义已在本节A线补充；当前仍无Live私人发现记录服务，Demo候选/PersonalSave不能替代DiscoveryRecord |
| ExploreSpatialPanel | 诚实呈现空间证据状态；有合法geometry时才允许地图/空间表达 | 当前组件只呈现主张/证据字段与今貌照片，不生成地图几何；保留此安全降级 |
| MohenHost / EXP Adapter | 全局墨痕唯一宿主；EXP提供最小Context和合法动作/返回锚点 | STC-01已提供唯一Host与Adapter V2；EXP当前Adapter只提供session/question、getAllowedActions空数组、空subscribeTaskState，Live Runtime未接线 |


**EXP-023｜DiscoveryRecord私有发现记录（A线设计补充，DESIGN_ONLY）**

1. **唯一身份与层级。** DiscoveryRecord是用户明确保存的私有观察、个人认识、解释草稿或未决问题，逻辑归属MHKA-03的L7参与记录语义；触发保存的SAVE_INSIGHT是L6体验事件。DiscoveryRecord不是Experience Contract八类核心Session状态对象，不是Focus/Candidate/Transition/Trail/Branch/ObservationState/EvidenceContext，也不是Checkpoint。
2. **与相邻对象严格区分。** DiscoveryRecord（用户私有记录）≠ Studio 13类资产中的humanistic_insight（项目级工作资产）≠ D04 L4 Finding/PresentConnection（正式人文发现/解释对象）；PersonalSave/Bookmark/ReadLater/Follow只是收藏指针；CandidateAccepted只是探索路径转换。任何一项都不能代替另一项。
3. **最低逻辑身份与引用。** 必须有稳定record_id、不可变record_revision及supersedes、Owner Principal、作者/创建时间、记录类型、用户原文/备注、认识类型、可选origin_session_ref/focus_ref、subject TypedRefs@Revision、source_refs@Revision及locator、claim_refs、evidence_refs、冲突/未决问题引用、rights/qualification引用快照和生命周期状态。引用不得以标题、裸字符串或数组下标替代；不得复制来源原件字节；AI生成内容必须保留来源归属，未被用户明确确认不得标为用户原创。
4. **生命周期。** DRAFT为未保存临时输入；PRIVATE_SAVED由用户明确SAVE_INSIGHT产生，修改时追加新revision；HANDOFF_REQUESTED只表示用户明确请求既有D04流程接收；HANDED_OFF仅在D04既有请求真实接受后记录交接引用；WITHDRAWN表示用户撤回记录或交接意图。交接状态不等于D04产出，更不等于G4 PASS。
5. **证据有效性与权利。** 来源/证据/资格有效性独立于记录生命周期，至少区分CURRENT/STALE/INVALIDATED/REPLACED/UNKNOWN。上游Revision、权利或资格失效时，用户自己的私有笔记可依法保留，但引用必须标记失效并阻断下游D04交接/消费，直到重新核验。默认OWNER_PRIVATE；Agent、Operator、Studio成员或其他主体不得因登录、角色或session_id自动读取；跨主体处理须有明确用户动作及适用PersonalDataGrant，逐项限定主体、范围、用途、动作、期限并可撤回。
6. **D04交接与晋级边界。** DiscoveryRecord不得直接写入L3/L4/L5，不得直接成为D04 Finding或获得G4资格。用户明确handoff后只向既有D04受控请求提供引用；D04仍按A01—A12生产独立FindingRevision，G4仍由独立Reviewer决定。D04结果引用DiscoveryRecord为输入，但拥有自己的对象身份、Revision、证据链、认识状态与资格。Studio humanistic_insight亦不得直接转为D04 Finding或绕过G4。
7. **物理实现边界。** 本补充只定义逻辑对象、修订、引用、生命周期、权利与交接语义；物理映射归PERSISTENCE_BINDING/MHKA-05。当前不指定新表或字段落地，不授权API、Schema、Migration、RLS/GRANT、Storage或生产施工。

禁止把组件名称、静态DOM、CSS类、原型交互或Adapter注册视为目标能力已实现。


###### 11.4.6.1 A18 EXP逐边/DiscoveryRecord/图见施工补充

EXP V1.3 §10及API §18/Persistence §6.5.8/Experience §11.3明确逐边typed对象/Revision/实际目标资格与消费、DiscoveryRecord原七条A线的稳定head/revision/CAS/Receipt/撤回效果，以及API-X02真实授权且持久账本二者并具后才允许图候选生成，逐边证据验证。旧API014 423保护；原API018接线、窄WATCH→EXP真实返回核验与已有Owner session正证保护。H13及EXP023 B线工程未获准，不实际开放。

##### 11.4.7 EXP数据、API和持久化合同

**历史生产代码/接口快照（起始main HEAD `1cf695b02dcc62b080115e01eafa4573b19b9f8e`；仅记录当时状态，不代表当前main）**

| 当前main文件 | Blob SHA | 已实现行为 | 明确未实现/限制 |
|---|---|---|---|
| `apps/web/app/explore/page.tsx` | `25c29335192951736180412dad75dee636d5b606` | 服务端读取topic并无条件调用readProductionRelationSummary（Demo隔离缺口）；仅识别from=home的来源标签/returnKey | 无完整TypedRef/Revision/Focus/ReturnAnchor恢复 |
| `apps/web/app/explore/ExploreWorkbench.tsx` | `08dac38544e65c6cd3d39d6bb0b9ad2ac49421ed` | 问答、会话创建、关系/时间/空间/故事展示、Insight图请求、Adapter V2注册；ask/insight/spatial客户端请求均直连Live API，Demo网络守卫会拦截 | model仅内存；提问仅更新ObservationState；无完整Candidate接受/拒绝、Trail/Branch服务端事件与恢复 |
| `apps/web/app/explore/ExplorePresentation.tsx` | `d4c1c038dab828e8652f98ae50cd613edfef5e05` | 有舞台与辅助域显示状态、ESC关闭、焦点返回 | Narrative默认OPEN；固定左/中/右三域；与R4单舞台优先不一致 |
| `apps/web/app/explore/ExploreSpatialPanel.tsx` | `50b5ff8e79a948e87df7735fb3931af10a8293c3` | loading/login_required/service_unavailable/no_spatial_claims/claims_present_unverified及今貌影像诚实呈现 | 无几何验证/地图投影；不得把现有组件当作历史地图实现 |
| `apps/web/lib/exploration-model.ts` | `7859b3ebdc016570254b87f4c4c6b8e44aac764b` | 纯内存Session/Focus/Candidate/Transition/Branch/Observation/EvidenceContext模型；幂等/版本冲突纯函数 | 无IO/持久化；未形成服务端事件调用；刷新丢失；transition.committed恒false |
| `apps/web/lib/read-model-bridge.ts` | `1243e3f470ae554ac763a814b4bc83e4e3f30ee3` | 只读G5 visual_stage关系/实体/故事/时间/冲突/未决问题/今貌影像摘要 | 当前摘要包含字符串实体/关系，不等于完整TypedRef@Revision/Claim/Evidence上下文 |
| `apps/web/app/api/explore/sessions/route.ts` | `ab46bbd67dcfcf750a37abbbdba7eb7e8b89e89a` | 登录后创建Owner私有会话，保存intent/origin_snapshot/owner_user_id | 未创建完整Focus/Trail/Branch/状态快照 |
| `apps/web/app/api/explore/sessions/[id]/route.ts` | `fbf79069fea09b8675d87985e451256dc0238b4c` | Owner-only GET基本字段、PATCH title/archived；显式Owner检查 | GET未返回完整state/focus/candidates/trail/branches/evidence；RLS仍无策略 |
| `apps/web/app/api/explore/sessions/[id]/query/route.ts` | `37b88bfd99fb4034b1d21d6234920f1adc7081e6` | Owner-only路由调用runResearch(question) | 不传入连续Focus/Trail/来源修订上下文，不持久化回答/候选/事件 |
| `apps/web/app/api/explore/sessions/[id]/insight-views/route.ts` | `4943cd3f57e2b6bfb30a13480c248926409cb130` | Owner-only调用generateInsightView(question) | 关系边未绑定稳定Evidence/Source ID且未验证端点归属；PDW03-H13未关闭前不得作为正式历史关系图PASS |
| `apps/web/app/api/explore/sessions/[id]/return/route.ts` | `825ddb37c4eb4e0a62a93285ac70dd96973e36eb` | 读取origin_snapshot中的work_id返回WATCH来源 | 仅识别WATCH型work_id；不支持HOME卡片/轨道精确恢复 |
| `apps/web/app/api/explore/spatial/route.ts` | `19124b16f255e4f94f9e213fd6173afc74f8c378` | 登录后读取topic范围空间证据和G5摘要，private no-store | 不从文字生成坐标；无经验证几何/投影时不渲染历史地图 |
| `apps/web/lib/guard.ts` | `d97bb1ff003c0cce2c334b7183ba7d9479678d9d` | 资源路由登录+Owner检查 | 路由守卫不能替代数据库RLS/GRANT |
| `apps/web/lib/ownership.ts` | `0c6645b473ff2281bd07820ea1c0450dd9c8dffb` | explore_sessions Owner字段检查 | Operator例外须Grant；不能仅凭isOperator放行EXP私有会话 |


**2026-12-20当前main工程事实刷新（覆盖上方旧快照中的EXP空间接线状态）：**

- Live ExploreWorkbench.tsx Blob d03155de1620c57046b149f6f838a516daabc015已请求API-018并把spatialEvidence传给ExploreSpatialPanel；因此“尚未接入API-018”只属于上方历史快照。面板当前可诚实呈现NO_SPATIAL_CLAIMS/CLAIMS_PRESENT_UNVERIFIED、缺字段、401/503；geometryRenderable仍为false。
- 当前Live请求没有传topic；数据库函数收到NULL时按全量主张读取。生产主张当前为0，因此尚无实际混合数据，但未来有数据时必须使用主题范围。该共享接线缺口已由WP-G5-01记录，不在WP-G5-03重复立项。
- Workbench向SpatialPanel传入visuals=[]，没有把API摘要中的影像传入面板；因此S5原图叙事当前无Live展示证据。S5仍只需原图来源/版本/原始定位/展示权利，不因PostGIS未安装而自动失效。
- 当前Supabase连接项目只读数据：world.historical_space_claims=0；world.historical_space_claim_evidence=0；evidence.material_evidence=178，其中spatial_applicability非空=0；world.entities=106，其中spatial_scope非空=99、textual_position=98；PostGIS未安装。文字空间位置不等于S1—S5合格空间证据。
- 权限：world.historical_space_claims RLS enabled、force=false，存在k3_artifact_read（仅mohen_gate_authority，USING true；该角色NOLOGIN且mohen_app_runtime不是其成员）；关联表RLS enabled+FORCE、无policy。mohen_app_runtime无底层表SELECT，仅有受控函数EXECUTE；world.read_historical_space_evidence(text)为SECURITY DEFINER、owner postgres、search_path=pg_catalog。anon/authenticated/service_role无底层表SELECT或函数EXECUTE。H1/H2 Migration均在当前Ledger登记。
- 历史H2隔离PG17/HTTP/Chromium测试报告记录29项中28 passed、1 skipped；H2-H18-01至06 PASS，H2-H18-07因生产真实数据为0而BLOCKED。该结果是历史Fixture/角色测试，不是当前Live UI E2E或生产空间正向PASS；本次未运行测试、未写入生产数据。

**2026-12-20 当前main与Supabase连接项目只读复核（不代表运行PASS）**

- 当前ExploreSession Route的Owner检查：POST从服务端Session派生owner_user_id；GET/PATCH直接isOwnedBy；query/return/surfaces使用guardRoute(..., true)。通用canAccess仍有Operator分支，但上述Session Route未使用该分支。没有具名PersonalDataGrant时Operator跨Owner继续DENY。
- 当前Supabase public.explore_sessions只有7列：session_id、intent、origin_snapshot、created_at、title、archived、owner_user_id；仅1行，owner_user_id为空0行。无Focus/Candidate/Transition/Trail/Branch/Checkpoint/state_version/state_payload或事件列。
- RLS enabled=true、force_rls=false、policy_count=0。anon/authenticated虽有表级CRUD grant，但无RLS policy时行访问受RLS默认拒绝；mohen_app_runtime无该表权限；service_role/postgres有权限并绕过RLS。
- node-pg-client通过DATABASE_URL直连；当前Session Route读取及Owner查询使用queryRows/queryValue，不使用createAppTransaction或mohen_app_runtime请求身份上下文。部署DATABASE_URL实际连接角色未读取，因此数据库层Owner隔离尚未证明；H-10保持HOLD。
- 仓库存在202610281000_explore_sessions、202610291500_explore_session_manage、202610292000_content_ownership三份相关Migration；当前Supabase Migration Ledger共50条记录，但不含这三个版本。数据库表及列实际存在；其完整迁移来源无法由当前Ledger追溯。本次不推断未执行/手工执行，不重放Migration、不改Schema/RLS/GRANT。

**Demo运行底座与EXP数据隔离：当前main额外核验事实**

| 当前main文件 | Blob SHA | 已实现事实 | 对EXP的真实限制 |
|---|---|---|---|
| `apps/web/app/lib/mohen/host-context.tsx` | `e3c92600380d88d9287a028ea6f2ce9835f914f5` | 唯一Host Provider；读取DemoSession；安装Demo网络守卫；使用DemoMohenAdapter；Demo任务/回执/交接可恢复 | 只持有全局MoHen任务与handoff，不持有EXP Focus/Trail/Branch |
| `apps/web/app/lib/mohen/demo/demo-fixtures.ts` | `da1b43c7918e936d6c8673fd95ea2c82b2af9c41` | 单一Manifest，DEMO_FIXTURE_VERSION=1；demo:命名空间；六工作面通用TypedRef和MoHen建议 | EXP仅有explorationSession/explorationFocus及桥梁基础实体引用；没有完整EXP对象、Claim/Source/Evidence、候选、分支、时间/空间/比较/当代联系Fixture |
| `apps/web/app/lib/mohen/demo/demo-session.ts` | `8bc8501e675c10c566726402a0e48c54a12331f3` | `mohen:demo-session:v1` sessionStorage；actor、fixtureVersion、mohenTask、handoffTrail、surfaceResets；刷新/导航恢复 | 没有EXP领域状态；不能把全局mohenTask当作探索Session/Trail |
| `apps/web/app/lib/mohen/demo/DemoMohenAdapter.ts` | `6daa1dfb98761c15721b5d10ba6fc3bbf8242787` | 确定性全局任务DRAFT/QUEUED/RUNNING/WAITING_CONFIRMATION/COMPLETED/CANCELLED；模拟Receipt | 是MoHen任务状态机，不是EXP候选/Focus/Transition/Branch状态机 |
| `apps/web/app/lib/mohen/demo/demo-network-guard.ts` | `86cff2c3e2cec1f593f806368e9df1ca359c42dc` | DEMO拦截同源/api/**和外部网络；保留同源非API静态资源/RSC导航 | 这是必须保留的隔离门；不得为让EXP问答可用而关闭/绕过 |
| `apps/web/app/components/MohenHost.tsx` | `4fde330ff8eb32e6c121fb9decd0c9ca6ec23112` | 全局唯一Host；EXP有一条Demo建议；Live诚实HOLD | Demo建议与Receipt不等于EXP Candidate/Transition；不负责EXP领域状态 |

**已经确认的Demo/Live隔离缺口（必须在STC-02解决）**

1. `apps/web/app/explore/page.tsx`是Server Component，当前无条件执行`readProductionRelationSummary(topic)`。Demo身份只保存在浏览器sessionStorage，服务端无法据此识别Demo；因此进入Demo后的EXP服务端页面仍可能读取生产G5/read_model。客户端网络守卫不能拦截这次服务端读取。
2. `ExploreWorkbench.tsx`当前ask/query、generateGraph/insight-views及空间读取都直接调用`/api/explore/**`。进入DEMO后这些客户端请求会被demo-network-guard按设计拦截，当前EXP操作不能因此视为Demo可用。
3. `demo-fixtures.ts`当前版本1只是全局基础Manifest，不含完整EXP演示内容；`demo-session.ts`没有EXP状态；`DemoMohenAdapter`仅负责全局任务。三者不得被误认作EXP Demo能力已经完成。

**本批工程事实回填（MAB-STC-02-EXECUTE-01，提交`7675c9c3`；上表为更早HEAD的历史快照）：**

- 缺口1已关闭（Demo范围）：`explore/page.tsx`改为服务端只解析 typed 参数（topic/from/return/card/focus/object/objectType/revision/phase/evidence/source/question），不读取生产G5/read_model；数据模式判定与取数在客户端边界完成。
- 缺口2已关闭（Demo范围）：EXP 的候选/路径/证据全部走本地 `demo-exploration-repository.ts`，Demo 下不发起任何 `/api/**`；本轮实测 Demo 模式 `/api` 请求为 0，网络守卫保持启用。
- 缺口3已关闭：`demo-fixtures.ts` 保持 `DEMO_FIXTURE_VERSION=1`（STC-01 typed contract 不变），EXP 存档版本由 `EXP_DEMO_FIXTURE_VERSION` 独立递增并用于失效迁移；`DemoSessionV1.expState` 保存 entry 锚点与 exploration model；`DemoMohenAdapter` 仍只负责全局任务。
- 新增实现落点：`apps/web/app/explore/ExploreSurface.tsx`（对象驱动单主视觉，含空间精度阶梯/时间缺环/并置可比性/未知留白）；`apps/web/lib/exploration-model.ts` 改为 append-only Trail（`BACK_STEP/FORWARD_STEP/RETURN_START/BRANCH_SWITCHED`，分支 `headIndex` 回退不删历史）；`resolveDemoEntryRef` 增加 `ORIGIN_UNBOUND`（未绑定来源策展主题不得形成 Focus，不编造来源）。
- 移动端集成：≤767px 时 R4 视角 dock 与漫游控件按 R4 窄屏取值叠加 STC-01 固定主导航（56px＋安全区），dock 左对齐让出墨痕标记位置；触屏隐藏方向键提示与左右按钮（滑动替代）。相关参数见 §11.2 屏幕级参数表。
- 证据层：上述均为 `LOCAL_BROWSER_VERIFIED`（本机 Chromium）＋`PRODUCTION_BUILD_VERIFIED`；部署浏览器矩阵、真机、屏幕阅读器与 Owner 签收仍 NOT_RUN。Live 侧接口/Schema/RLS/GRANT/Runtime 事实未变，仍按各自 HOLD 执行。

**必须执行的隔离改造合同**

- EXP入口不得在Server Component中无条件执行生产G5/read_model查询。将数据模式判定放在可读取DemoSession的客户端边界：DEMO从本地统一Manifest/Repository取数；LIVE才调用现有`GET /api/explore/spatial?topic=`读取已授权的只读摘要。该路径不新增平行API；匿名/未登录按现有401状态呈现。不得把Demo状态改为客户端可伪造的权限凭证。
- Workbench的ask、insight-views、spatial等操作必须按dataMode分流：DEMO只调用本地确定性DemoExplorationRepository；LIVE才调用现有Explore API。不得在Demo中尝试请求后再捕获网络守卫错误，也不得临时关闭守卫。
- 在同一`demo-fixtures.ts` Manifest内扩展EXP完整对象/Claim/SourceVersion/Locator/Evidence/Relation/Time/Spatial/Compare/PresentConnection/UnknownGap/Candidate引用；所有ID使用demo:命名空间，引用闭合且显式带dataMode=DEMO；`DEMO_FIXTURE_VERSION`按版本递增，历史版本升级/重置行为必须有测试。历史事实/地图内容始终显示DEMO免责声明，不代表正式知识结论或G5资格。
- 扩展现有`DemoSessionV1`的向后兼容结构，增加独立`expState`（或等价的surfaceState.exp）保存Session/Focus/Candidates/Trail/Branches/Observation/EvidenceContext；必须同步修改`DemoSessionV1`类型、`createEmptySession`、`readDemoSession`的结构校验/反序列化、`updateDemoSession`、EXP重置及退出清理，不能只扩展TypeScript接口而在读取时丢弃字段。保留现有`mohenTask`、`handoffTrail`、`surfaceResets`职责和单一sessionStorage键。`fixtureVersion`与当前Manifest不一致时必须执行明确、可测试的EXP状态迁移或仅重置失效EXP状态；不得静默把旧Fixture引用当成新版本。不得把EXP事件塞入MoHen TaskReceipt，也不得创建第二套DemoSession/第二个全局存储。
- 新增EXP领域本地仓库（建议落点：`apps/web/app/lib/exploration/demo-exploration-repository.ts`）封装Fixture读取、事件应用、版本/幂等、分支/回退和刷新恢复；复用`exploration-model.ts`纯函数，不访问fetch/API/Supabase/Storage/Provider。
- 全局MoHen Demo建议仍由唯一MohenHost/DemoMohenAdapter承载；EXP领域的候选接受/拒绝必须提交EXP Demo Repository的对应事件。TaskReceipt完成不能代替CandidateAccepted或ExplorationTransition。
- 自动化测试必须证明：Demo首屏无服务端G5/read_model请求；Demo操作无任何`/api/**`/Supabase/Storage/LLM/Provider调用；刷新/路由导航恢复EXP Focus/Trail/Branch；退出/重置清理EXP状态；Live模式只走现有API；Demo/Live引用不能相互转换。网络守卫必须保持启用。

**目标API合同（沿用§13.2—13.3，不创建平行API）**

- 保留POST `/api/explore/sessions`、GET `/api/explore/sessions/{sessionId}`、PATCH同路径、POST `/api/explore/sessions/{sessionId}/query`、POST `/api/explore/sessions/{sessionId}/insight-views`、GET `/api/explore/spatial`。
- 按B3 §13.3已有合同补齐GET会话完整state：stateVersion、status、focus、candidates、activeBranch、trail、branches、observationState、evidenceContext及returnAnchor。
- 使用唯一POST `/api/explore/sessions/{sessionId}/events`承载状态命令；不得为每个按钮创建同义API。请求至少含eventType/eventId/idempotencyKey/expectedVersion/payload；Actor由服务端Session派生。
- 事件响应必须返回真实新stateVersion、完整状态摘要、event receipt、可恢复引用；失败返回统一错误码。HTTP 200不等于业务成功。
- `query`调用必须使用已核验Session及当前Focus/Intent/必要来源引用；研究回答不能直接改变Focus或Trail。Agent提出候选与用户采纳是两个独立动作。
- `insight-views`若要表达历史关系，必须完成PDW03-H13证据回链：每条边有稳定端点TypedRef、谓词、Claim/Source/Evidence引用、版本和归属校验；否则只可标注为非正式候选/示意，不得作为历史知识关系。
- Demo API不得调用Live接口；Demo状态由DemoSessionRepository管理。Live状态由服务端事件/状态Repository管理，使用§13.4候选Schema及对应Owner-only RLS/GRANT；Schema/RLS未获授权和真实测试前保持HOLD。
- 所有恢复和读取重新核验Actor、Owner、对象Revision、SourceVersion、rights、qualification和撤权状态。客户端ContextEnvelope、ReturnAnchor、sessionStorage均不是权限凭证。


##### 11.4.8 全局MoHen与EXP双组件协作契约

- EXP舞台承担对象观察、Focus变化、Surface表达、候选选择、路径/分支和证据回查；MoHen承担全局视野、用户意图理解、证据解释、发现候选、跨工作面最小情境协作。
- EXP不得创建本地第二Agent、第二聊天记录或独立Runtime；“问墨痕”只将合法对象引用/问题交给PDW-00唯一MohenHost。
- 继承PDW-00呈现/交互/任务三个独立状态轴：面板展开/收起不等于任务开始/停止；静音只抑制主动提示，不屏蔽用户主动询问和必要安全状态。
- EXP Adapter必须提供V2接口：getContext、getAllowedActions、getReturnAnchor、subscribeTaskState。getContext只传当前工作面、合法Focus/Session TypedRefs、用户明确意图、purpose/scope引用和ReturnAnchor；不得传完整私聊历史、原件字节或客户端声称的角色/权限。
- 当前EXP Adapter的getAllowedActions返回空数组、subscribeTaskState为空实现，是Live Runtime未接线的真实状态。保持QUIET/诚实HOLD；不得用静态消息、模拟TaskReceipt、Prompt或组件注册伪造Live协作。
- MoHen候选须说明“为什么此方向值得探索”、证据/认识状态和边界；用户明确确认后才可调用舞台命令。高风险/有副作用动作按PDW-00逐项确认。
- Demo使用STC-01 DemoMohenAdapter与DemoSession；所有消息/候选/任务/Receipt持续标记simulated；退出Demo清理，不访问/api/**/Supabase/Storage/Provider。Live按§13.6.1授权范围接入。


##### 11.4.9 证据、空间、时间、关系、比较与当代联系

- 所有Surface由当前Focus和用户意图驱动，不固定为四个Tab。至少覆盖PDW-03 EXP-S01—S06：Relationship、Time、Spatial、Compare、PresentConnection、UnknownGap。
- 关系Surface只显示有谓词/范围/Claim/Evidence引用的历史知识关系；用户导航关系与历史关系分开。关系图无稳定Evidence/Source ID或端点归属未核验时不得标为正式历史关系。
- TimeSurface必须显示时间点/区间/精度/来源和空档；不确定年代不得使用均匀刻度伪装精确。
- SpatialSurface区分精确/近似/历史图/文字描述/未知；只有具备经验证geometry、precision、source、rights和空间适用性时才可落点或绘制历史地图。当前H-18仍PARTIAL/BLOCKED_REAL_DATA，空间几何验证和地图投影未实现；无依据时保留未知与安全说明。
- 今貌照片只描述当代现场，不得作为历史图像、历史几何或历史功能关系证据。
- CompareSurface由用户明确选择比较对象/维度/时间口径；两侧独立引用来源，不暗示因果或不可比对象的可比性。
- PresentConnectionSurface为可选表达：把历史认识连接到今天的地方、旅行、城市、饮食、出行或日常问题；当代联系必须有独立来源或明确标为观察视角，不成为固定结尾。
- UnknownGapSurface允许无图、留白、冲突并列、缺证说明和可继续方向；不得为视觉完整补造关系/路线/位置/人物结局。
- S1/S2/S3按现行证据/资格合同原义使用，必须与LIVE/DEMO/MOCK/PREVIEW数据模式、G5资格和运行状态分开。S1/S2/S3标签本身不授予Live展示资格；Demo Fixture不等于G5 PASS；Live只读G5合格数据。不得重定义S1/S2/S3或用它们替代Gate/rights。


##### 11.4.10 跨工作面交接与返回锚点

**HOME→EXP（C-01，STC-02本批负责）**

- 进入EXP必须传递：perspectiveKey、cardId、typed objectRef@revision、sourceRefs、evidenceRefs、主题/策展问题、用户明确选择方向、原始问题及ReturnAnchor。
- ReturnAnchor至少能恢复原HOME视角、卡片ID、横向轨道/分组位置、选中状态和必要观察状态；不能只保存topic字符串或仅回首页顶部。
- 目标端重新核验对象/Revision、来源资格和权限；失效时显示明确HOLD/重新选择，不静默切换到相似对象。
- 当前page.tsx仅接收topic/from/return，当前return API仅识别work_id；C-01生产恢复尚未实现，必须按STC-02补齐。

**EXP↔WATCH（C-03，STC-05负责）**

- 本批只冻结兼容接口，不施工WATCH端能力。未来从WATCH进入EXP须传精确WorkRevision、chapterRef/播放时码、合法对象/来源引用和WATCH ReturnAnchor；返回时重验PublishedPointer、Revision、rights/qualification。
- C-03仍归STC-05；不得为完成EXP自身能力而提前修改WATCH或创建第二进度/作品真源。

**EXP→Studio U0（C-08 / XWK-004；仅定义EXP源端）**

- 用户明确发起后，复用G-05 ContextEnvelopeV1/TypedRefV1/ReturnAnchorV1；仅传递用户确认的问题/范围、对象@Revision、source/evidence refs和EXP返回锚点。
- Studio U0只接收可编辑Brief草稿；只有用户明确确认研究目标、问题和范围并主动提交，才复用既有Project/ResearchTask链。进入U0或预览草稿不创建Project/Task；真实Task创建后才返回既有TaskReceipt。
- ContextEnvelope/ReturnAnchor不是权限凭证；Studio目标端重新核验登录、ProductLevel、ProjectMembership/Role/Grant、来源Revision、rights/qualification。不得复用HOME→Studio的PD-05，不传完整EXP会话/Trail/Branch/Checkpoint或未确认Agent建议。C-08不新增API/Schema/Migration/RLS/GRANT，目标端实现不在本包重审。

**EXP→Personal Space**

- 只允许用户明确发起；不自动写入个人兴趣/收藏/札记，不传递完整私聊历史、所有浏览轨迹或未授权媒资。目标工作面重新鉴权；相应Live能力按既有Personal Space专业授权门执行。


##### 11.4.11 加载、空状态、异常、退出与响应式状态合同

每个EXP组件必须区分并可验收：loading、ready、empty、error、hold、not-connected、stale/revalidation-required；不得把权限拒绝、无数据、服务未接线和请求失败统一显示为“暂无内容”。

| 情境 | 必须显示/保留 | 允许退路/恢复 |
|---|---|---|
| 新会话/无入口焦点 | NEW；可预览入口焦点/来源，不创建无意义空会话 | 用户开始、补充问题或返回来源 |
| G5无合格内容 | LIVE EMPTY；不注入Demo数据 | 手动问题、其他合法来源或返回 |
| Demo有Fixture | 固定演示标识；对象/引用均为demo: | 完整模拟、重置或退出Demo |
| 正在读取/提交Focus | 正在核对依据；保持旧Focus/证据一致 | 成功提交后切换；失败保持旧焦点并显示原因 |
| Agent/Runtime不可用 | NOT_CONNECTED/HOLD；舞台与合法证据继续可用 | 手动观察、查看证据、改问或稍后重试 |
| 无候选/证据不足 | UNKNOWN/缺口；保留原始问题和Focus | 缩小问题、查看替代来源、停留当前焦点 |
| 来源冲突 | 并列展示不同说法、各自来源和时空范围 | 查看依据、缩小问题或保留争议 |
| 权限/资格/权利撤销 | 阻断受限材料/动作；说明可公开的原因 | 重新核验、改用合法来源或返回 |
| 网络中断/保存失败 | 当前视图可保留；不得显示已保存/已提交 | 重试、允许范围内导出或返回 |
| Session过期/Revision更新 | 标记需要重新核验；不把旧缓存冒充有效知识 | 用户确认重新验证、另开会话或返回 |
| 返回来源 | 恢复ReturnAnchor；会话可PAUSED | 用户可恢复同一会话或明确END_SESSION |

桌面/平板/手机及窄屏遵循PDW-03 §14.8；所有辅助面板关闭后必须回到触发入口并保留Focus/路径；Escape关闭可关闭面板；关键状态用适当aria-live；减少动态效果时不损失主要交互。


##### 11.4.12 EXP基线—当前工程差距与施工要求矩阵

下表状态是基于起始main HEAD `1cf695b02dcc62b080115e01eafa4573b19b9f8e`的静态源码/合同核验，不是浏览器或生产运行PASS。

| 体验基线/用户感知 | 当前工程事实与证据 | 差距判定/性质 | 工程落点与必须施工要求 | 验收证据 |
|---|---|---|---|---|
| 单一对象驱动主舞台 | ExplorePresentation为左Narrative/中Stage/右Evidence，Narrative默认OPEN；ExploreWorkbench固定四视图checkbox | 部分实现；纯UI/组件装配 | 原地改造ExplorePresentation/ExploreWorkbench；单舞台优先、辅助域按需打开，按Focus动态装配Surface | 桌面/平板/手机DOM与几何；无固定三栏/四Tab |
| 当前Focus和对象聚焦 | page.tsx只接topic；Workbench无服务端Focus读取；summary实体为字符串 | 部分实现；数据契约 | 接入TypedRef@Revision、FocusHeader、Focus变化及来源锚点 | 对象身份稳定；点击对象改变Focus且证据同步 |
| 对象热点/局部展开 | R4有对象卡、SVG热点/局部目标；当前主要是关系图节点和文本实体列表 | 部分实现；前端交互 | 根据可用对象/媒介实现对象/局部可访问焦点入口；无geometry不得绘制历史精确位置 | 键盘/触控可达；节点身份和证据可回查 |
| 动态Surface | 当前关系/时间/空间/故事以checkbox多域呈现 | 部分实现；UI/交互 | 按用户意图/对象/证据动态选择一个主要Surface；Compare/PresentConnection/UnknownGap按需出现 | 12类元素×10类意图规格抽测；不固定四Tab |
| Discovery Cues | R4原型有固定金泽候选；生产无通用候选服务 | 未实现；Agent/前端候选 | Demo实现版本化确定性候选；Live候选服务待授权Runtime/G5；候选理由、证据和失效条件齐备 | 0—3候选；接受/拒绝/暂缓；拒绝不改Focus |
| EXP-023私有DiscoveryRecord | 当前无Live私有发现记录服务；PersonalSave、Demo候选、Studio humanistic_insight与D04 L4 Finding身份不同 | A线设计补充完成；B线工程HOLD | 按§11.4.6 A线定义稳定身份/Revision/证据/权利/生命周期/显式D04交接；不新建物理Schema | 私有Owner边界、失效引用阻断handoff、独立D04 Finding与G4、无自动晋级 |
| Demo/Live隔离与EXP Fixture | DemoSession/网络守卫/全局MoHen Demo已存在；Manifest V1仅有基础EXP TypedRef；ExplorePage服务端仍无条件读G5，Workbench客户端仍调用/api | 未实现；数据模式隔离/前端适配 | 新增EXP DemoRepository；Manifest升级并补全EXP对象/证据/候选/Trail Fixture；DemoSession独立保存expState；Demo不触发服务端G5读取或客户端/api；Live复用现有只读API | Demo首屏/操作/刷新/退出网络与状态测试；Live读取路径测试；跨模式引用拒绝 |
| Trail/Branch/Back/Root | 当前exploration-model为纯内存模型，committed恒false；Demo仓库本地恢复；Live无Session绑定、事件Route或Trail/Branch存储 | Demo部分实现；Live H-12 HOLD | 保留Demo本地事件；Live事件/持久化只按§13.4目标合同另获授权后实施，不在本阶段施工；区分历史路径与知识关系 | Demo分支/回退/前进/根焦点；未来Live须有真实回执、幂等/409与Owner/RLS负测 |
| ObservationState | model支持内存ObservationUpdated；无持久化，布局状态与观察未完整区分 | 部分实现；状态 | 临时观察与Trail隔离；Demo刷新按合同恢复；Live只按获批Observation bookmark合同 | 缩放/布局/证据开合不增加Trail |
| Evidence随Focus同步 | 当前evidence列表/insight graph依问题生成，非统一Focus EvidenceContext | 部分实现；数据契约 | 绑定Focus/Claim/SourceVersion/Evidence/rights/qualification；焦点提交与证据投影一致 | Focus切换时旧证据不残留；撤权/版本失效负测 |
| 空间/历史地图 | Live Workbench已调用API-018并消费spatialEvidence；topic未传、visuals=[]；SpatialPanel诚实显示NO_SPATIAL_CLAIMS/CLAIMS_PRESENT_UNVERIFIED；geometryRenderable=false | 部分实现；H-18真实数据/专业证据HOLD | KEEP现有受控只读服务与诚实降级；topic问题沿WP-G5-01既有整改依据，不在EXP-029重复立项；S5无原图呈现证据 | 无geometry不落点；S1-S5各自启用门；S5原图来源/版本/定位/权利可回查 |
| 时间/比较/当代联系/未知 | 有时间投影、冲突和未决问题摘要；无完整Compare/PresentConnection动态Surface | 部分实现；前端/知识契约 | 按PDW-03 S02/S04/S05/S06实现按需表达；独立来源、时间口径和可比性说明 | 同时代/跨地域对照、不可比、当代独立来源、UNKNOWN用例 |
| 会话创建/暂停/恢复 | POST创建Owner元数据；GET/PATCH仅基本元数据；Owner Route检查存在；ExplorePage无session_id入口；PG表仅7列，RLS开启无policy，部署DB角色未核 | 部分实现；EXP-032仅FE元数据入口适配；完整状态H-12 HOLD | 仅接收session_id并复用既有Owner GET读取intent/title/archived/origin_snapshot；不加列表/API/状态字段；完整状态仍待后续授权 | Owner读取/匿名与跨Owner拒绝；只恢复已有元数据；不声称恢复Focus/Trail/Branch/Checkpoint |
| Query/Insight链路 | query调用runResearch(question)，insight-views调用generateInsightView(question) | 部分实现；Agent/证据 | Query纳入已核验Focus/Trail最小上下文；H-13证据回链未关闭前图边不得标正式历史关系 | 来源/证据稳定ID、端点归属和跨Owner负测 |
| MoHen协作 | EXP Adapter已注册，动作与任务订阅待接通 | 部分实现 | 按§13.6.1接唯一Host、受控任务和回执，Demo独立 | Demo零Live网络；断连降级、重连重验 |
| HOME返回/C-01 | topic/from/return及return API work_id存在；无cardId/cursor/轨道恢复 | 部分实现；跨面接口 | STC-02传typed objectRef@revision、source/evidence refs和ReturnAnchor；目标端重新核验 | HOME→EXP→HOME恢复原卡片/视角/轨道位置 |
| WATCH/Studio/Personal连接 | return API只支持work_id；PDW03定义其他交接但生产端点未完整 | 未实现/外部批次 | 只冻结C-03等兼容接口；C-03归STC-05、Studio归STC-03、Personal归STC-04，不提前施工 | 只在对应批次授权后验收端到端 |
| 空/错误/响应式/无障碍 | 空态/空间异常有局部处理；整体Focus恢复、错误分类和多视口未完整验证 | 部分实现/NOT_VERIFIED | 补齐loading/empty/error/hold/not-connected/stale；按PDW-03 §14.8实现视口/焦点/键盘 | 320—1440视口、键盘、ESC、Reduced Motion、焦点恢复 |

**差距总体判断：** 当前EXP不是从零开始：关系/时间/空间只读摘要、会话创建/Owner检查、研究问答、局部证据表达、内存状态纯函数和STC-01统一Host基础均存在。但R4核心体验（对象驱动单舞台、动态Focus/Surface、用户确认候选、Trail/Branch服务端生命周期、证据随Focus同步、来源返回锚点）尚未形成完整生产闭环。当前X-01—X-04及C-01仍按§14原状态登记为PARTIAL；本表不擅自提升Mapping状态。


##### 11.4.13 STC-02施工范围、授权边界与EXP验收矩阵

**本批可施工范围（须Owner明确启动STC-02后）**

- EXP舞台/视觉/组件装配与交互改造；可在Demo模式完整实现对象聚焦、候选提出/接受/拒绝、分支、回退、观察、证据抽屉、暂停/恢复、退出与返回。
- EXP Demo Fixture：对象/Claim/Source/Evidence/Relation/Time/Space/Compare/PresentConnection/UnknownGap的版本化统一Fixture；所有引用相互一致，使用demo:命名空间，持续显示模拟标记。
- HOME→EXP C-01交接：完整TypedRef、Revision、source/evidence refs和ReturnAnchor；目标端重新鉴权。
- 复用read_model/G5、现有Explore API、ExperienceEngine、explore_sessions和STC-01唯一MohenHost；不得创建第二真源/第二Agent。
- 可新增/补齐类型、前端状态适配、Demo Repository/事件处理和测试；不得将Demo实现冒充Live。

**条件性Live/HOLD**

- EXP完整Session/Focus/Candidate/Transition/Trail/Branch/EvidenceContext持久化：仅按§13.4目标合同和R6对象模型提出最小实现；生产Schema/Migration未获专项授权前不执行。
- explore_sessions当前RLS开启但无行策略；必须在生产写入前按P1-01逐表完成RLS/GRANT、Owner隔离、匿名拒绝、跨Owner拒绝和合法Owner通过测试。路由isOwnedBy不能替代RLS。
- 全局Host接入按§13.6.1。EXP自身Candidate服务及探索导演的独立依赖照常核验，未就绪的动作单独受限。
- H-18空间高级能力继续PARTIAL/BLOCKED_REAL_DATA；无真实主张/几何/来源/空间适用证据时不画历史地图。
- H-13关系图证据回链未关闭前，insight-views不能作为正式历史知识关系输出。
- 生产部署、Vercel配置、Storage、付费模型、生产数据库和权限修改均不由本节授权。

**EXP Demo准出验收**

| 验收ID | 用户操作/场景 | 预期体验与工程证据 |
|---|---|---|
| EXP-D01 | 从HOME选定对象进入EXP | 当前Focus正确，来源/对象Revision可回查，ReturnAnchor完整 |
| EXP-D02 | 直接提出问题/对象聚焦 | 创建或恢复Session；保留原始问题；不自动选定候选 |
| EXP-D03 | 同一对象切换不同意图 | 返回不同的合理候选/Surface；每条说明理由与证据边界 |
| EXP-D04 | 接受候选 | 只有确认后Focus变化并追加Transition/Trail；证据同步 |
| EXP-D05 | 拒绝/暂缓候选 | Focus/Trail不变，候选状态更新，不自动换方向 |
| EXP-D06 | 新开分支/切换分支 | 分叉点、各分支Focus和路径独立保留 |
| EXP-D07 | 上一步/前进一步/回到根 | 路径语义正确，不删除历史，不混入知识关系图 |
| EXP-D08 | 缩放/平移/局部/面板/布局操作 | ObservationState变化，不增加Trail，不清空Focus |
| EXP-D09 | 打开/关闭EvidenceDrawer | 当前Claim/SourceVersion/Evidence/未知/权利与Focus一致；关闭后状态保留 |
| EXP-D10 | 时间/空间/比较/当代联系/未知 | 时间精度、空间精度、独立来源、不可比和UNKNOWN如实表达 |
| EXP-D11 | 刷新/离开/恢复/返回HOME | DemoSession、Focus、Branch、Trail和原卡片锚点恢复；退出Demo清理 |
| EXP-D12 | Agent不可用/无候选/证据冲突/权限拒绝/版本冲突 | 显示准确状态和退路，不伪造成功、不清空旧焦点 |
| EXP-D13 | 墨痕提出方向、用户拒绝/采纳 | Demo全程simulated；拒绝不推进；采纳需明确用户动作 |
| EXP-D14 | 键盘/触屏/Reduced Motion/320—1440px | 可访问名称、焦点进出、ESC关闭、单舞台布局、安全区正确 |
| EXP-D15 | Demo网络隔离 | 进入Demo后无/api/**/Supabase/Storage/LLM/Provider调用；无Live DB写入 |

**EXP Live准出条件**

真实Live通过必须另有：真实G5合格对象/证据引用；完整Session事件/快照持久化；Owner-only RLS/GRANT和双账户负向测试；对象Revision/来源版本/rights/qualification重新核验；真实Agent Runtime/TaskReceipt（如获授权）；H-13/H-18各自证据门；真实HTTP/浏览器及跨面回归。Demo PASS、组件存在、API返回200或正确显示HOLD均不得替代Live PASS。

**本节不改变批次责任：** EXP与HOME自身能力及C-01仍归PLAN V1.56 §7.2 STC-02；C-03归STC-05；EXP→Studio归STC-03；EXP→Personal归STC-04。40项Mapping ID、STC-00—STC-06编号、R-01—R-13及准入/准出门槛均保持不变。



### 3.3 Studio研究与创作（S-01—S-04、M5-03）
#### 3.4 Studio研究与创作（S-01—S-04、M5-03）

##### Studio总体施工原则

Studio严格继承PDW-02签收U0—U4五阶段及双组件。用户决策阶段是产品流程，不替代D/L/G专业生产阶段。唯一生产主线仍为D00—D05、L0—L5、G0—G5及既有Runner/Registry；唯一作品正文仍为WorkRevision既有真源。

逻辑责任链（不是新增状态机或替代合同）：

```text
Creator / authenticated Session
  → active Project / ownership
  → user delegation / RootTask / Receipt
  → legal source bytes + exact source/version/locator/rights
  → D00-D05 → L0-L5 → G0-G5 (existing sole chain)
  → knowledge assets @ immutable revision
  → DirectorPlan + research snapshot/source refs
  → H1/H2/H3 + 19 components (method/expression layer)
  → WorkRevision (single正文真源, CAS/idempotency)
  → explicit submission
  → Admin governance / independent Reviewer / professional Gate
  → exact published pointer
  → WATCH current eligibility + per-request media rights
```

任何链段没有合法输入、权利、身份、独立资格或持久化回执，相关动作保持HOLD；不能跳过阶段或拼接不同作品形成成功演示。

##### S-01｜U0—U4五阶段与双组件呈现

- **Mapping/分类：** S-01；`UI_ONLY + REPLACE`，仅替换Studio现有四阶段UI组织。
- **当前证据（V1.8按当前main复核）：** StudioWorkbench已有五阶段标签及U Gate派生状态，但主DOM仍是chat/research/work三栏；五阶段导航不是五个可切换舞台。详见§11.5.1、§11.5.2、§11.5.9。
- **目标行为：** 五阶段为委托、研究、认识、创作、交付；U0—U4分别是委托确认、研究充分性、认识/方向确认、作品版本确认、交付授权。全局墨痕 + Studio研究/创作舞台双组件。
- **HOME来源上下文（C-07，STC-02源端合同）：** HOME仅可将用户明确选中的合格Live知识对象、精确objectRef@revision、来源/证据引用、主题/当前Focus、用户明确问题/意图、用户主动选择的关联对象及ReturnAnchor，经G-05既有ContextEnvelopeV1作为Studio U0可编辑Brief草稿的预填上下文。不得传整段浏览历史、未选择的附近线索、私有正文或其他用户数据；ContextEnvelope/URL/Receipt不授予权限。进入Studio或预填草稿本身不创建Project/ResearchTask；用户在U0明确确认研究目标、问题和范围并提交首份Brief后，才复用既有Project/ResearchTask API形成真实对象与回执。Studio目标端仍须重新核验AccountStatus、ProductLevel、Project Owner/Membership/Grant、来源权利、purpose/scope及精确Revision。
- **施工处理：** REPLACE阶段导航/呈现和阶段映射；KEEP现有Workbench与服务入口；不改生产阶段和后端业务流程。
- **状态与回退：** 每个U门须明确待用户确认、已确认、拒绝/返回、因依赖HOLD；不得将页面进入视为用户确认。重新打开项目需从服务端状态重建。
- **验收：** 五阶段可达；每个U门均可确认/拒绝/返回；U门与D/L/G不混淆；双组件唯一墨痕宿主，不出现Studio第二Agent。

##### S-02｜User、Project、Owner与ACTIVE Membership

- **Mapping/分类：** S-02；`ADAPT_EXTEND + ADAPT`；依赖H-02/H-09。
- **当前证据：** E-03/E-05；Projects API从Session取身份并用签名数据库会话，不信任请求体Owner；云端ACL/RLS和完整Membership未验证。
- **目标行为：** 当前User经服务端Session认证；Project访问由对象Owner或有效ACTIVE Membership决定；Project状态必须可写且未撤销。
- **施工处理：** KEEP现有Session/签名DB会话；ADAPT项目服务的作用域检查。若完整Membership合同未激活，继续使用已验证的最小Owner路径，不得自行创建Membership Schema。
- **数据真源：** Project归属、状态和Membership由服务端数据库/身份合同读取；客户端传来的owner_id/project_id仅作查询定位，不作为授权证明。
- **错误/并发：** 不存在/不属于当前用户/已停用Project均拒绝；Membership状态变更后下一请求重新检查；并发项目切换不允许把旧Project写入新任务。
- **验收：** Owner正向；匿名、跨Owner、非ACTIVE成员、撤销成员、Project禁用均拒绝；重复委托不产生多Root；所有写操作记录精确Project与Session主体。Membership/Schema/RLS改动须独立授权。

##### S-03｜唯一D/L/G生产链、Runner/Registry与13类资产

- **Mapping/分类：** S-03；`ADAPT_EXTEND + KEEP`；M5-01/H-01/H-02/H-06/H-07。
- **当前证据：** E-04及E-23/E-26；Workbench调用既有research-tasks、production、resume、dispatch-authorizations等入口；专业合同明确唯一链。
- **目标行为：** 沿现有Root/Task执行唯一D00—D05、L0—L5、G0—G5，资产保留来源/版本/定位/权利/用途/使用史与不可变修订；Runner/Registry唯一。
- **施工处理：** KEEP现有阶段、方法、Runner/Registry和资产合同；仅对已证实接线断点提出最小ADAPT，不重建链路。
- **输入/输出：** 输入必须是合法原件字节、精确来源版本/locator及当前动作权利；输出为既有阶段回执、资产修订和资格状态。文件路径、hash或metadata不代替合法原件字节。
- **异常：** 权利不足、原件缺失、资格失效、Runner不可用、未知Provider响应、重复请求、超时或部分失败均进入原合同定义的HOLD/对账/幂等恢复路径。
- **验收：** 同一Root内D/L/G阶段绑定正确；不可越级；重复提交不产生重复资产/费用；Producer不能签发G；Reviewer独立；真实运行证据须按M5合同和单独授权取得。

##### S-04｜DirectorPlan、研究Snapshot、WorkRevision、CAS与恢复

- **Mapping/分类：** S-04；`ADAPT_EXTEND + ADAPT`；H-02/H-06/H-08。
- **当前证据：** E-04/E-19/E-21；相关API存在，Project/Delegation/Root/研究snapshot绑定及云端Schema/CAS/恢复未实测。
- **目标行为：** DirectorPlan绑定同一Project、delegation、Root及服务端研究snapshot/source refs；WorkRevision与Work/Plan同Project，唯一正文按现有CAS/幂等合同保存；旧Revision不可原地覆盖。
- **施工处理：** KEEP现有DirectorPlan/Work/Revision服务和publication正文真源；ADAPT缺失绑定/错误语义。 `studio.work_revisions`仅作封套，不得成为第二正文；`publication.work_revisions`按M5合同承担正式正文。
- **编辑流程：** 用户编辑→读取当前Revision→按现有版本条件提交→CAS成功生成新Revision→返回精确Revision引用；冲突则返回当前版本引用并保留用户草稿/允许显式重试。不得静默last-write-wins。
- **异常：** 同一幂等请求重放返回原结果；不同请求竞争同Revision时一个成功、另一个Conflict；保存失败不显示成功；恢复旧Revision生成新修订或按合同恢复，不覆写历史。
- **授权：** Schema差异和迁移属H-02，CAS/编辑/跨会话恢复属H-08；当前不授权变更。
- **验收：** 同Project/Root/Plan绑定；精确source snapshot；CAS并发冲突；幂等重放；版本比较；恢复；部分媒资选择和rights检查；保存失败不丢失原Revision。

##### M5-03｜H1/H2/H3与19组件的职责接线

- **Mapping/分类：** M5-03；`ADAPT_EXTEND + ADAPT`；H-08。
- **当前证据：** E-25合同与E-04局部创作承载。
- **目标行为：** H1提供历史叙事母题与结构约束；H2提供导演判断；H3组织协同；19组件用于证据、叙事、时空、人物、关系、媒介和表达，不成为19个Gate/Skill/页面。
- **输入/输出：** 组件输入必须可追溯到Source/Claim/UNKNOWN、精确定位、当前Revision；组件输出是对同一作品的结构化编辑/导演建议，须经用户确认并进入WorkRevision CAS流程。
- **禁止：** 不由H1/H2/H3改写正式史实、签发G0—G5或建立第二作品正文；不把模型建议自动保存为已确认事实。
- **验收：** 组件输出可回溯来源；UNKNOWN保留；用户拒绝不修改正文；确认编辑进入新WorkRevision；方法合同与D/L/G资格相互独立。

##### 11.5 Studio｜五阶段创作舞台

**强制布局**

- Studio主体采用一个中心工作舞台，顶部为项目/作品身份和五阶段进度。
- 桌面端右侧或并排区域为唯一全局MoHen；移动端折叠为抽屉。
- 不得继续把旧的“对话/研究资料/创作生产”三栏作为默认主体布局。
- 不得把五阶段仅做成顶部标签而保留旧三栏主体。
- Studio本地不得再创建第二个常驻聊天Agent；任务对话进入全局MoHen，工作成果留在中心舞台。

**五阶段屏幕合同**

| 阶段 | 主体区域 | 用户动作 | 输出/准出 |
|---|---|---|---|
| 委托 | 目标、对象、范围、约束、交付要求 | 建立/修改委托，确认目标 | Project、ResearchTask、明确范围 |
| 研究 | 来源、证据、研究任务、进度和风险 | 选择来源、补充问题、继续/暂停 | ResearchTask事件、StudyAssetReceipt、证据引用 |
| 认识 | 关系、时空结构、候选解释、冲突与未知 | 确认/拒绝候选，调整理解 | 结构化理解、DirectorPlan及其版本 |
| 创作 | 主编辑舞台、章节/段落/图像/地图等内容 | 编辑、重写、引用、版本比较 | WorkRevision、资产引用、CAS版本 |
| 交付 | 交付预览、质量、权利、资格、提交状态 | 提交、撤回、查看回执 | SubmissionSnapshot、Gate/Decision引用、发布候选 |

**必须保留的M5资产**

- 既有Project、ResearchTask、ResearchEvent、StudyAssetReceipt、DirectorPlan、Delegation、ExecutionControl、ExecutionControlEvent、ExecutionReceipt、AssetHead、AssetRevision、AssetLink、UseEvent、WorkRevision、SubmissionSnapshot和D/L/G链。
- 作品修订仍以现有WorkRevision为版本真源；发布仍以PublishedPointer为发布真源。
- 不新建第二套项目、作品修订、发布指针、导演计划或Provider执行回执。
- 五阶段状态与D00—D05、L0—L5、G0—G5是不同维度；页面进入、阶段切换和Agent建议不构成资格通过或用户确认。


##### 11.5.11 Studio五阶段视觉舞台设计完整性审查、M5能力映射与屏幕级施工补充（2026-12-10）

**本节效力：** 本节是STC-03既有Studio工作面的定点补充，不新增STC任务、不改变40项Mapping、批次顺序、责任、依赖或专业授权门。它将R4已批准的五阶段体验转译为屏幕级施工合同，并以2026-12-10当前main源码及2026-12-09 M5真实接续审计校准工程事实。自本节发布起，Studio本地施工必须同时遵守§11.5.1—§11.5.10及本节；若旧段落中的当前代码描述、布局残留或M5接入状态与本节不一致，以本节较新的核验事实为准。不得把本节设计补全误读为M5能力已全部接通或生产链已通过。

###### 11.5.11.1 审查基线、证据与权威关系

| 依据 | 当前main证据 | 本次用途与效力 |
|---|---|---|
| PDW-06 R4最终整合原型 | tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html，Blob 0102249b419409ee6696347db81ce9527b0e9435 | 五阶段屏幕构成、舞台主体、视觉层级、阶段动作与全局墨痕边界的视觉基线；原型中的静态/模拟状态不是生产运行证据 |
| PDW-02 Studio正式入口 | tasks/implementation/PDW/PDW-02_Studio工作空间重构正式入口_V0.1.md，内容V1.1，Blob cc82934bc40c8640246b04bf6656e1a64079f757 | 设计研究沿革、旧问题和五阶段产品交付来源；其§3/§4/§11.2中的旧三工作区布局、四阶段状态轴及窄屏三工作区描述均属历史诊断/历史设计输入，不得作为当前施工布局 |
| Studio技术规范 | tasks/implementation/PDW/唯一设计初稿交付包/技术规范/Studio/Studio研究创作与作品交付技术规范_V1.1.md（文件路径保留，内容版本V1.2），Blob 6370aa1d847d79b75c633a4f45e3dcc6338ae7ff | 五阶段、U0—U4、13类资产、WorkRevision和组件职责的语义来源；其中“中间研究/工作区与右侧作品视图”的过渡性布局措辞由本节明确为单一中心舞台内的内容组织，不构成双主舞台或固定双栏 |
| MHKA现行架构 | governance/mhka/MHKA-02_Humanistic_Product_and_Experience.md §3、§7、§13.2、§15.3；MHKA-03—05及下位专业合同 | 产品职责、双组件、知识资产、Agent、持久化、权限与发布边界 |
| 当前Studio代码 | apps/web/app/studio/StudioWorkbench.tsx Blob 86b106fdb2f0d7211754776dd1ae3100485159bc；apps/web/app/studio.css Blob be9936e687b0b8673384e63293666824db5ea38e；apps/web/lib/studio-ugates.ts Blob 86f9b9709f3544b2c50cffea7bda7f13ccefb025；tests/e2e/stc03-studio-five-stages.spec.ts Blob 6c08c3ef5e4e095446f441e7f048d0df06937006 | 核实当前五阶段结构、状态派生、组件边界、CSS残留和真实API接入；测试源码不等于生产运行证据 |
| 当前M5真实接续证据 | tasks/results/MAB/M5_PDW_Live_First_生产能力接续审查报告_20261208_V1.0.md；tasks/results/MAB/STC06_M5_PDW_能力继承与真实接续断点审计报告_20261209_V1.0.md | 当前真实对象、API、生产数据、来源载体阻断和Runtime限制；不得用Demo、历史PASS或执行方自述替代 |

**设计裁决：** Studio现行结构为“一个中心视觉舞台＋五阶段旅程＋按需项目资料抽屉＋唯一全局墨痕”。五阶段切换的是同一项目上下文中的舞台内容，不是五套独立页面，也不是旧三栏的重新命名。资料抽屉是按需辅助信息，不得常驻成为第二主舞台。全局墨痕是唯一自然语言对话主体；舞台可提供结构化委托Brief、作品段落编辑等业务输入，但不得形成独立聊天线程、聊天气泡、聊天历史或第二个自然语言对话框。

###### 11.5.11.2 当前工程事实与关键冲突

1. 当前StudioWorkbench.tsx已实现单一role=tabpanel中心舞台、五个可操作阶段入口、项目资料抽屉、U0—U4状态投影和唯一全局Host入口；E2E规格也断言同一时刻只有一个舞台。不得继续把当前工程描述成完整旧三栏布局。
2. 当前代码仍残留.studio__col--chat、.studio__col--research、.studio__col--work等旧类名、旧“左/中/右栏”CSS注释及data-legacy-col属性。它们不能单独证明页面仍有三栏网格，但会继续向施工方传递错误布局语义。施工时应改为阶段/内容语义类名，或证明保留的纯样式类不再承载布局语义；删除误导性列注释和legacy标记，不得恢复旧三栏容器。
3. U1当前由plans/generating等状态推导，现有E2E将点击“生成方案”视为U1已确认；这把“研究充分性判断”与“请求生成导演方案”混为一事。必须拆开：用户先明确选择“接受当前证据边界并进入认识”或“继续补充/暂停/停止”，只有明确确认后U1才可显示已确认；生成方案不是U1确认。
4. U3当前以savedWork非空派生，且submitWork()在交付阶段组合创建Work、创建WorkRevision和提交审核。该动作把U3作品版本确认与U4交付授权压在一次操作中，违反五个人工关口的独立性。必须拆分：U3在创作阶段针对精确WorkRevision确认并保存；U4在交付阶段对同一精确Revision完成资格/权利预检后另行授权提交。
5. 当前Live Host虽有唯一入口和情境摘要，但M5接续审计确认Live Host不调用/api/mohen/*，普通输入不发送、不产生真实任务/Receipt；只能标记Host UI已存在、真实Runtime未接通。
6. 当前Studio E2E的部分场景使用route mock，Demo规格使用独立DemoSession并断言零/api/**调用。测试通过只证明被测交互/隔离，不证明M5真实研究、D00—D05、Agent Runtime、资格和发布链已运行。
7. POST /api/studio/works/:id/revisions当前要求plan_id、expected_revision_no和可选rights_acknowledged；Live历史编辑函数曾提交body_text，恢复函数曾提交revision_id而Route接受source_revision_id。历史读取/恢复仍有H-08限制。不得在Live UI开放这两条不匹配路径前声称版本编辑/恢复已接通。
8. POST /api/studio/works/:id/media-selection当前明确返回HOLD / media_selection_requires_current_rights_and_revision_binding；媒资候选列表不等于正式媒资选择和权利绑定能力。

###### 11.5.11.3 五阶段舞台屏幕级施工定义

以下九项维度对五阶段逐一生效：①阶段目标；②首屏核心内容；③视觉组织；④信息表达；⑤判断与决策；⑥操作与反馈；⑦U0—U4关口；⑧异常与回退；⑨跨阶段衔接。每阶段不得只实现标题、进度条或文字占位。

**A. 委托｜建立项目与研究承诺**

1. **目标：** 将用户问题转成可执行、可追溯的研究委托，明确研究对象、范围、预期成果和验收预期。
2. **首屏：** 顶部显示项目身份/当前状态/最近活动；主区显示委托Brief编辑卡；辅助区显示研究范围、成果形式、已有关联资料和项目概览。不得用空白聊天窗口替代委托表单。
3. **视觉组织：** 主视觉为委托Brief；范围卡按对象/时间/空间/比较对象分组；成果卡显示作品类型、受众、表达目标；资料入口折叠在抽屉。墨痕入口作为全局伙伴低干扰呈现。
4. **信息：** 项目ID/标题/状态、研究问题、主题、对象、时空范围、比较维度、成果形式、来源偏好/权利限制、预算/外部处理限制、验收预期、当前已绑定资料。
5. **判断：** 用户检查问题是否准确、范围是否可行、成果是否符合预期；可修改、补充或暂不开始。
6. **操作反馈：** 保存委托、提交委托、打开项目资料、请全局墨痕澄清；提交成功必须显示Project/ResearchTask身份及服务端回执，失败保留草稿并显示原因，不显示虚假“已开始研究”。
7. **U0：** 用户明确提交委托并收到真实Project/ResearchTask/Brief持久化回执后才确认。打开阶段、输入未提交或Demo保存不得确认U0。
8. **异常/回退：** 无问题、范围冲突、权限不足、项目失效、Brief写入失败、重复提交、服务超时分别显示可读原因；允许返回修改委托，不启动下游任务。
9. **衔接：** 将精确Project、Delegation/RootTask、Brief版本、来源范围与用户目标传入研究阶段；若Brief来自HOME，须将用户确认的objectRef@revision、sourceRefs、evidence/dependencyRefs、问题/范围及安全ReturnAnchor绑定到既有research_brief AssetRevision payload/引用关系和ResearchTask checkpoint/task snapshot，幂等指纹覆盖该来源上下文；不得仅靠URL/前端状态维持谱系，不得新建平行Project/Brief真源。

**B. 研究｜形成可追溯证据与研究充分性判断**

1. **目标：** 展示真实研究过程、来源获取、材料阅读、证据形成、缺口/争议与权利边界。
2. **首屏：** 顶部为研究状态与阶段摘要；主区为研究事件轨迹和证据覆盖；下方/侧部为来源与材料卡；明确显示当前阻断项、待用户决定事项和最后一次真实回执。
3. **视觉组织：** 研究事件按真实时间顺序呈现；来源卡与证据卡分层；证据关系用连线/关系标签表示支持、反证、关联、待核；缺口与争议单独成组。五节点进度仅是摘要，不能冒充真实事件历史。
4. **信息：** Source/SourceVersion/Raw/Original、locator、取得方式、原件校验、阅读范围、材料摘录、主张/证据关系、来源质量、权利/用途、候选/已保存/已资格化状态、缺口与冲突、D00—D05当前阶段及独立Gate回执。
5. **判断：** 对每项关键主张显示证据覆盖、反证、未知、来源冲突和适用范围；用户决定继续研究、补充来源、暂停/停止，或接受当前证据边界进入认识。用户不签发G0—G5。
6. **操作反馈：** 查看原件/来源、选择来源候选、申请获取、补充资料、继续/暂停/恢复研究；每次动作显示对象、版本、回执、原因和下一步。没有Receipt不得显示完成。
7. **U1：** 必须由用户明确确认“当前证据边界足以进入认识”，并显示本次接受的证据/缺口摘要；“生成方案”仅是后续操作，不等于U1。继续补充、暂停或停止均不确认U1。
8. **异常/回退：** 来源不支持、原件未绑定、权利未知、预算不足、Registry/Job/Gate/Runner阻断、研究暂停、回执不确定、跨项目无权访问时分别显示HOLD/UNKNOWN/NOT_CONNECTED/ERROR和原因；允许回委托修改范围或留在研究补证。
9. **衔接：** 将已确认的研究快照、精确来源/证据引用、认识状态、缺口、权利和U1决策上下文传给认识阶段；未核验材料仍保留候选身份。

**C. 认识｜形成主张、解释与创作方向**

1. **目标：** 将研究材料组织为可审查的主张、解释、比较框架和创作方向，而不是直接把导演方案当成历史结论。
2. **首屏：** 主区显示核心主张/发现卡；中部为主张—证据关系图；辅助区并列A/B导演方案摘要与差异。资料抽屉可回查原件、来源版本和资产。
3. **视觉组织：** 主张卡按重要性/证据状态排列；关系图显示主张、证据、反证、人物/事件/地点/时间关联；A/B方案以相同字段对照，不以两段长文本替代比较。
4. **信息：** Claim/Entity/Relation/Evidence引用、来源与精确Revision、事实/解释/推测/未知类别、支持/反证、时间/空间范围、解释边界、争议和缺失、导演方案角度/叙事主线/取舍/风险/所依赖证据。
5. **判断：** 用户比较不同解释和导演方向，识别哪些主张可用、哪些仍需补证；不得把AI生成内容自动升格为事实或正式知识资格。
6. **操作反馈：** 展开主张、回查证据、比较A/B方案、选择方案、拒绝返回研究、要求全局墨痕解释差异；选择结果须绑定当前Project与研究快照。
7. **U2：** 用户明确采纳一个方向或拒绝并回退；采纳必须收到DirectorPlan选择回执。切换阶段、打开方案、预览方案不构成确认。
8. **异常/回退：** 无主张、证据冲突、来源/权利失效、导演方案未生成、外部处理未授权、预算不足、项目绑定不匹配时显示原因并允许返回研究；不得以Demo方案补位。
9. **衔接：** 将被采纳DirectorPlan、研究快照、证据引用、未解决问题和用户选择传给创作阶段；未采纳方案保留比较记录，不覆盖既有结果。

**D. 创作｜编辑作品并形成精确不可变修订**

1. **目标：** 把已确认认识转为可见作品，允许逐段/逐分镜编辑、局部改写、媒资选择、证据引用、版本比较与恢复。
2. **首屏：** 主区显示作品预览与章节/分镜目录；选中单元后显示编辑器；辅助区显示该单元引用的证据、来源、媒资权利及当前Revision。
3. **视觉组织：** 作品预览是主视觉；章节/分镜以可排序卡片呈现；编辑器仅编辑选中单元；引用证据以可点击标签呈现；版本历史与差异按需展开，不与作品预览争夺主视觉。
4. **信息：** Work/WorkRevision精确ID、revision_no、父版本、标题/摘要/正文、章节/分镜内容、DirectorPlan来源、证据引用、媒体候选与许可、修改时间、保存状态、CAS版本号。
5. **判断：** 用户确认内容、结构、引用与媒资是否构成可交付版本；事实/因果/时间/地点/人物关系发生变化时必须回认识/研究复核，纯表达修改可在创作阶段处理。
6. **操作反馈：** 选段编辑、局部重写、旁白修改、章节排序、预览、保存新Revision、比较两个精确Revision、从历史版本fork新Revision；每次保存返回revision_id/revision_no，409冲突保留用户草稿并要求刷新比较。
7. **U3：** 在创作阶段明确确认当前精确WorkRevision并保存为不可变版本后才确认。保存失败、只有本地草稿、只创建Work或仅打开交付页均不得确认U3。U3不得自动提交审核。
8. **异常/回退：** 无导演来源、正文读取缺失、Revision历史不可读、CAS冲突、媒资权利未知、媒资选择HOLD、局部编辑失败时保留原Revision和本地未保存草稿，提供重试/回退/补证；不覆盖历史版本。
9. **衔接：** 将精确WorkRevision、DirectorPlan、证据/资产/媒资引用及U3确认结果传入交付；任何内容变化都生成新Revision并使此前预检结果重新核验。

**E. 交付｜预检精确版本并授权提交**

1. **目标：** 对用户选定的精确WorkRevision检查完整性、来源、权利、媒资和资格，用户明确授权后才进入正式投稿链。
2. **首屏：** 主区为精确作品版本预览与身份条；侧区/下方为交付预检清单；底部为“返回创作”“补充研究”“授权提交”动作区。
3. **视觉组织：** 预览和版本身份优先；检查项分为内容完整、来源与证据、媒资权利、知识资格、项目/权限、提交材料；每项显示PASS/HOLD/UNKNOWN和原因。
4. **信息：** WorkID、RevisionID、revision_no、ProjectID、DirectorPlan、来源/AssetRevision、RightsDecision、G4/G5当前资格、SubmissionSnapshot状态、缺失项、权限与用途范围。
5. **判断：** 用户确认提交的是哪一精确版本、用于何种目的/范围；检查项未满足时决定返回创作、研究补证或保持暂停，不允许前端解除专业HOLD。
6. **操作反馈：** 查看检查详情、回到对应阶段补齐、刷新预检、授权提交；提交成功必须显示SubmissionSnapshot/提交回执和精确Revision，失败保留作品并显示机器原因。
7. **U4：** 用户针对预检通过的精确Revision明确授权提交；U4只触发受控投稿，不代表Admin审核通过、G0—G5签发或PublishedPointer更新。
8. **异常/回退：** 任一必要项HOLD/UNKNOWN、资格过期/内容变化、权利撤销、Revision非最新、项目权限失效、重复提交或服务超时，均禁用提交或显示未确定结果；必须可回创作/研究，不得生成“已交付”假状态。
9. **衔接：** 将SubmissionSnapshot、精确WorkRevision、Project和必要证据引用交给既有Admin审核/资格链；审核决定、正式发布与WATCH消费继续由原M5链路承担。

###### 11.5.11.3.1 A18委托、研究计划和来源Reader的具体施工行为（W2a）

**U0不是新增任务系统。** 现有 `mohen.studio-research-brief.v2`、normalizeResearchBrief、API-067、ResearchTask/checkpoint、research_brief不可变AssetRevision和U0 checkpoint收据继续为真源；既有结构化Brief及U0持久化成功的真实证据继承。新增缺项决定/多轮澄清、源上下文和未知结果恢复：
- 创建委托前在现有Brief主卡区分「新建项目」「使用已有本人项目」及触发来源（手工/合法C07、C08）。选新建由用户明确确认后沿既有Project API获真实ID，Project失败不建Task；已有项目必须核ACTIVE与Principal授权及研究scope；不能自动猜最近项目或借用Agent/Operator。新建Project请求键、实际 project_id、后续Task请求键按源确认指纹绑定；创建未知先回查原Project，同一确认不重建新的Project。回退/取消仅清尚未确认草稿，已经合法创建的项目不暗中删除。
- 第一轮可以只给出非空question。继续复用v2字段（question≤2000、topic≤40、对象/比较列表≤20且单项≤120、普通字段≤500、验收≤1000；预算1—16现行内部单位上限，不是美元）。每个字段保留原值/已确认来源/状态: unspecified、agent_suggested、user_specified、system_default；后两者必须明确区分。候选不写正式Brief，用户可采用、改写、保留未指定或取消；只有影响相应执行合法性/验收的必填缺项阻断该子任务，不为了填满表单编造历史对象、时空、成果；明确显示空项和该空项影响。系统默认仅按已批准政策，尤其默认external_processing=allowed并非用户授权外发；缺合法实际授权时HOLD/local-only合法路径可独立继续。
- 澄清由唯一MohenHost发送用户意图、最小焦点/来源引用和该Brief草稿版本；Studio舞台显示结构化候选、冲突/未定项和已确认值，不新建聊天区。每轮只接受指向当前draft_revision+field_key的候选补丁，显示原文来源/提出者、变化前后及影响；用户确认后更新草稿版本和canonical digest，拒绝/取消零业务写。澄清不提交正式ResearchTask、不触发D00；已U0确认后的新范围/源/预算条件变更必须由用户形成新BriefRevision/受影响分支，不能覆盖原不可变确认。现有API-068追问是done后继续研究入口（会进入runResearch且替换checkpoint当前prompt），不能用作前U0无副作用澄清；后续研究追问作为追加ResearchEvent和新子计划/Revision，保留原Brief与之前决策，权限/预算/Receipt另核。
- 规范化指纹必须覆盖source surface、精确object@revision、research_scope、source/evidence/dependency refs、合法ReturnAnchor、明确来源偏好/权利限制、有效约束、Project/Root和确认版本；已有仅包含owner/project/work/projectScope/brief的请求hash不覆盖外部origin_context。既有Brief AssetRevision payload/引用及checkpoint.studio保存同一快照，不新增context真源。拒绝非法来源后清受影响草稿投影并可保留文本改为明确无源委托，经用户再次确认新指纹。
- 状态：DRAFT→CLARIFYING→REVIEW_READY（规范化及必要约束可审阅）→CONFIRMING（生成稳定请求键并锁定摘要）→U0_CONFIRMED（真实Project+Task+Brief精确版+确认Receipt读回）→研究WAITING/RUNNING/HOLD。超时进UNKNOWN_COMMIT_RESULT，保留原键/指纹和草稿，刷新/重新打开通过status查询及原API同键同指纹核查，禁止再建项目/任务或二次费用；明确失败无提交才可按原键重试，修改输入须新明确确认；U0已真保存但研究未启动保留U0确认和合法启动前置，不显示研究完成。原U0 checkpoint必须先于research_started，研究结果状态另轴。按现有机制作恢复，不重复已落回执/不盲重放。
- UI/验收：同一真实普通creator在有效授权项目，从自由问题→多轮确认（接受/拒绝/未指定项）→精确Brief及U0→刷新/断网/同键重放同对象，无重复Task、原确认不改；明确项目新建/已有、错误来源/失效Revision/预算超限/不同用户/未授权外发不执行。不引入新的实际Provider权限。R04执行计划/每子任务状态见AGENT_PRO §KAD6.2，任务/计划/Receipt按本文源身份呈现。

**来源登记与阅读闭环。** 用户在现有研究资料抽屉选择「登记资料」/「查看来源」/「读取原件」。候选线索、手工合法材料及上传三路均回已有Source/SourceVersion/Raw/Original及AssetRevision；登记项目、机构/目录/版本/馆藏/定位、取得方式、rights-by-action及证据、原件校验/范围等按§19.1/19.5/19.7、KALC §21、P0.2/P0.3，不允许直接把URL、文件名或标题当作唯一身份。选择候选仅记录selected，不等于获得；只有保存真实字节且绑定完成读回才显示STORED_VERIFIED / BOUND（原件存储与来源绑定两轴）；声明版权、可访问目录、上传成功、G0/G1/G2分别展示。未明确许可的LOC/Commons等实际适配路径、已有生产HOLD不得经Reader绕过。对存储未知返回不完整状态并可继续查看合法目录，不生成虚构页码/原件。

Reader使用既有单舞台和按需抽屉：页/图选择左侧/上方小导航，主区原貌，在当前选择页范围内展示独立L1技术读文和低置信/缺失区，另可切L2材料观察与引文定位；纯文本按真实UTF8 byte范围，扫描页按原页/像素坐标，其他载体只在合法已支持Adapter时显示真实定位。点击证据返回相应原件区域与读取版本；放大/滚动保持同一locator，不能用原生下载/公开Storage URL代替受控权限。无access_view等权利则不可展示原貌，即使已允许machine_read；文档与原件不一致/缺页/不支持/无权限时保留合法最小元数据和明确HOLD。用户可记观察/标疑/请求补充阅读，观察候选明确来源、用户/Agent声音、定位和资格；不自动变成史实、用户笔记或D03/G2决定。原始证据与引用不可变，修正追加新read/observation并触发受影响下游复核，不改原件。验收以同Project/Root一件合法材料从登记/真实原件、逐动作授权、D00 G0→D01 G1→D02 G2、Reader定位、错页/错SHA/无权/旧资格拒绝及真实恢复证据为准；当前仅有局部适配与生产限制，不声称整链PASS。

###### 11.5.11.3.2 A18认识、导演/创作、合法媒资及交付的精确施工行为（W2b2）

**U1研究边界确认不是事实签发。** 在研究舞台原确认按钮提交真实Project/Root/Task、当前BriefRevision、研究checkpoint/version、精确已见Source/Asset/Evidence refs、有效资格/权利范围、已知缺口状态的稳定摘要及明确用户决定；用户可以继续补证、稍后再决定、暂停、接受当前合法有界证据。以既有ResearchTask checkpoint+ResearchEvent追加用户DecisionReceipt（status、actor、time、fingerprint、key/version）并读回；当前evidenceAccepted前端布尔值不得当持久确认。研究任务仍HOLD时只允许已有合法有界材料的明确接受，不解除专业/费用/权利HOLD；没有合法研究成果/校验失败则拒绝接受。点击生成导演方案/切阶段均非U1。若研究快照改变，原U1作为历史，当前要求重新确认受影响范围，不动原证据/作品。断网、重开/换设备、重复同键/异指纹冲突均应读回同一决定而不是默认false或true。

**认识舞台（I02—I10；I01/I05/I09已有定义保留）**：共用一个Project/Root和U1确认快照，主张投影从现有world.claim_revisions / evidence_links / source及合法meaning.findings准确读取。以下不新设世界图/解释真源，按既有Claim/Finding精确修订引用构建Studio读模型：

|能力|读取与操作（同一研究快照）|具体输出/失败/验收|
|---|---|---|
|I02 事实与解释区分|ClaimRevision主体与命题、证据类型、source_voice、epistemic_status、解释FindingRevision/G4及unknown|分别标事实主张/材料声称/有界解释/假设/未知；同源文字非事实承诺，未资格标UNASSESSED；点击返真实证据，不将故事文案当主张|
|I03 关系与变化梳理|现有Entity/Relation/Change及predicate、方向、前后状态、时空范围、Evidence/Conflict|只展示可定位的关系边及变化链；共现/时间相邻不自动因果，缺边标未知；边选择显示依据/反证，回原件可定位|
|I04 时空演变分析|Claim time_scope/精度、historical_space_claim及G3 purpose、具体地图/原件定位|以真实可比时点和范围表达变化；无配准/同一对象证据时转并列/关系文字，不虚构坐标或中间状态；选节点不写世界事实|
|I06 五母题认知线索|H1 M1—M5九项检查与真实问题、合法证据/反证、适用限制|主/辅母题候选与为何适用、已知认识增量/待查、禁用与有界退路；用户选择只工作方向，未完整检查不伪H1完成|
|I07 当下生活联系|L4有界解释、真实历史/当下两端对象和身份/用途连续性证据、PL资格（若消费正式解释）|成立/未定/不可比与依据并列；位置/同名、情感联想不当持续证据；没有联系亦可完成作品，不能强制M5|
|I08 未决与不确定性|现有GapReport/Conflict/反证/覆盖状态、具体受影响ref/范围/关闭条件|区别未检索、范围部分、冲突、证据不足及权利/资格未知；接受当前范围不关闭Gap；新增证据经既有WP-G1-06规则追加事件、重新评估|
|I10 成果与证据回查|当前认识快照、精确Claim/Finding/Source/ReadUnit/AssetRevision refs与User DecisionReceipt|选择/展开主张打开合法Reader locator/证据返回相同对象版本焦点；源换版/撤权显示STALE/HOLD而非替展示旧或新内容；保存认识成果引用按现有13资产规范不复制知识正文|

I05真实比较相同口径候选，差异及时空或证据范围不相容先揭示，单候选诚实显示；I09记录采用/待查/拒绝/暂缓的认识方向及原因、精确claims/finding/evidence snapshot。I09选认识方向与DirectorPlan.selected选导演方案为两个真实子动作；仍只有一个U2（不新增UGate）。U2须在现行流程合法知悉／明确选择认识方向后绑定用户真实采纳的导演方向、同一研究输入及回执；允许在同一次明确操作提交两项各自决定（不能偷代另一个）。缺某项、用户拒绝、未读回/旧研究快照时当前U2不成立，已存在局部DirectorPlan采纳继续保留局部正证。后续用户改变认识或导致历史含义变化时回I/H1/研究，不以重新点A/B解决事实缺口。

**导演与版本**：H1/H2/H3原九项、D1—D7及原比较/编辑逻辑保持。H1认识输入按H1合同§5保存于既有DirectorPlan及研究快照，D1—D7结构化、两方案相同字段比较真实差异/成本/风险和所依赖证据，未生成另一真实方案不虚构比较。选择提交精确plan id/revision/option/option digest、认识选择Receipt、project/root/research_snapshot_hash、用户权限、idempotency key/expected_version；已有API-066完整选后读回保护。不因plan选择获得媒体/付费调用权；节拍生成与采纳决定分开，失败保留决策但不宣称已生成Beat。Beat必须绑定采用的DirectorPlan、实际引用及图片权限，先预览后显式保存为正式WorkRevision。

创作阶段同Work/Project的当前精确Revision和CAS为锚点：用户局部改稿仅提交目标Beat/字段、基础版、预期版本、operation id、建议引用及明确选择，采纳保留或生成新不可变Revision、放弃必须显式指定修改前source_revision_id并fork新草稿，非latest；暂缓/调整只记录候选或回当前未确认草稿，不自动写版本。若已有候选Revision，拒绝不能消除历史或无授权改回。版本比较用同Work两个精确ID、按Beat稳定ID比较文本/顺序/源证据/素材权利/导演选择及历史含义改动标记；无历史绑定不可推差异。任何事实或权利改变使当前U3及预检重新评估；已有U3保存成功正证继承。真实提交核验失败不更新current pointer；未知先查同一operation receipt。恢复旧版不复活旧权限，若适用HOLD继续有界编辑、不可提交。具体接口见API §13。

**媒资选择与替代**：编辑选中Beat/WorkRevision，只在同一舞台现有媒体区显示来源/版本、原貌/衍生类型、可合法查阅的最小预览，动作权利（access_view、machine_read、retain、download、quote、display、adapt、redistribute、external_processing）和许可证据/范围/用途、必须补证原因分别说明。注册is candidate不等合法选择。用户可以保留待查候选、提请补证/换合法来源、改为已有有依据文字或示意（非真实媒资）；未经授权不获取/生成新媒资，不将未知图权默认为可用。只有真实精确MediaCandidate/源AssetRevision+当前Work/Beat、逐动作必要许可（创作和公共用途分开）及适用资格、明确用户确认都通过才可保存到既有Work媒体引用/asset revision及关联，返回新WorkRevision或确切未提交状态及Receipt。选择后重新核内容、权利/依赖，失败保留旧合法修订及未确认候选。当前media-selection 503 fail-closed，保留到canonical binding和授权正/反验收成立，不能绕开后端或用文字/纯候选冒选择。

**提交及后续研究**：U4提交对精确当前U3 WorkRevision preflight逐项检查内容/来源/引用/媒资逐动作权利、Project/Owner、真实独立G和适用终态；预检结果投影（view token/digest+检查结果/理由/依赖/时间/版）引用现有资格及正式提交服务，不新建第二Preflight真源、不自动申请/签G/公开。用户确认同一精确预检摘要后调用既有owner-scoped正式投稿，提交时重核全部前提；真实已落SubmissionSnapshot及回执方为U4。失败/未知仍在交付状态，保留合法草稿、同键对账。正式提交并非审核通过/发布（C04）。被退回、拒绝、申请撤回及重新投稿的状态按KALC §22投影真实来源。若源作品已交付：选择同任务补证明确关联已有Root、原Work/Revision/Submission/Decision，不误覆盖已发布修订；若用户明确另一个研究问题/新作品，使用现有U0新任务/新Root显式决定并引用原来源，不默认开新项目，也不无授权重用个人/源权利。实际WATCH继续消费只有正式合法PublishedPointer。

**同Root验收**：真实普通creator从U0→U1（刷新后同证据快照回执）→I09认识与导演采纳两项→真实Beat、合法媒体选择及U3精确保存→预检及U4同对象持久化→Admin真实状态回读；反例包含无权、冲突/撤权/旧Revision、缺材料、选择拒绝、未知费用/回执、比较只有一候选、无配准不冒地图、旧修订撤权不复活、重复同键、提交失败、再研究同Root/显式新Root区别。现有不同Project局部正证不能拼接；不得以设计稿或模拟产物代替真实验收。

###### 11.5.11.4 五阶段与M5既有生产能力映射矩阵

**状态定义沿用Owner本次任务指定的六种状态。** “真实运行状态”与“界面接入状态”分列；代码存在不等于运行通过，数据库有历史记录不等于当前正向链通过。

| Studio阶段 | 用户体验目标 | M5既有能力/业务对象 | API/Agent/执行链路 | 真实运行状态 | 界面接入状态 | 差距及处理要求 |
|---|---|---|---|---|---|---|
| 委托 | 创建项目和真实研究委托 | studio.projects、public.research_tasks、studio.delegations、Brief资产/Receipt | /api/studio/projects、/api/studio/research-tasks；createResearchTask() | **EXISTING_VERIFIED**：生产有23个Project、49个ResearchTask、352个ResearchEvent；12月9日专用真实测试账户创建Project/ResearchTask成功。该证据只覆盖创建，不代表后续D链成功 | **CONNECTED_PARTIAL**：委托提交、项目/任务上下文已接入；R4范围卡/成果目标/项目概览仍需补全 | 保留Project/Task/Delegation真源；U0以真实服务端创建回执确认；不创建第二Project或任务系统 |
| 研究 | 来源获取、研究过程、证据与缺口可追溯 | ResearchTask/Event、study_asset_receipts、Source/SourceVersion/Raw/Original、D00—D05 Runner/Registry/Job、G0—G5 Gate | /api/studio/research-tasks、[id]/status、[id]/source-selection、[id]/source-acquisition、[id]/production、[id]/resume；studio-research.ts、studio-production.ts、pipelines/data-production/run.mjs | **EXISTING_LIMITED**：Runner/Registry/API和146条历史ProductionRun存在；当前13 PASS、49 HOLD、16 FAILED、68条RUNNING为11月历史遗留，不能视为当前运行；12月9日21条真实来源线索中12条Commons PDF、9条SHL资源页均不受当前载体适配器支持，完整正向D00—D05链未闭合 | **CONNECTED_PARTIAL**：任务、来源候选、选择/获取、生产申请和状态摘要有接入；真实事件时间线、证据覆盖图和完整暂停/恢复体验未接通 | 复用现有ResearchTask/Event/Receipt与Runner；补齐受支持来源载体接续和事件读取投影；不得新建研究Agent或D00—D05链 |
| 认识 | 主张—证据—解释比较与导演方向确认 | ResearchEvent/StudyAssetReceipt、Source/Asset证据引用及public.director_plans、studio.director_plans；Claim/Entity/Relation持久化主张图未在当前Studio读取链中得到验证 | readStudioResearchProject()；POST /api/studio/director-plans、[id]/select、[id]/panels；studio-director.ts、studio-creation.ts | **EXISTING_LIMITED（DirectorPlan）/ NOT_VERIFIED（持久化Claim图）**：导演方案API/持久化/LLM调用代码存在，生产有21条public DirectorPlan、3条studio DirectorPlan；外部处理授权、项目绑定、来源快照、预算和资格不足时必须HOLD。Claim/Entity/Relation作为舞台语义投影需要复用已有证据引用；当前没有证据证明存在完整、可读取的持久化Claim图 | **CONNECTED_PARTIAL**：A/B方案创建/选择已有接入；ClaimEvidenceTrace、主张事实/解释边界、证据反证关系未形成完整舞台投影 | 复用DirectorPlan与既有证据对象；接入可追溯主张/证据读取；不创建第二导演方案引擎，不把方案生成当U1确认 |
| 创作 | 逐段创作、精确Revision、差异与恢复 | publication.works、publication.work_revisions、studio.work_revisions封套、13类Studio Asset、AssetHead/Revision/Link/UseEvent | POST /api/works；POST /api/studio/works/:id/revisions；rewrite-beat、narration、beat-order、preview、stages、restore；studio-director.ts、publication.ts | **EXISTING_LIMITED**：生产有18个Work、26个WorkRevision；作品创建/修订服务和局部编辑Route存在；修订历史读取/恢复在Live UI保留H-08限制；媒资选择Route当前返回HOLD | **CONNECTED_PARTIAL / EXISTING_NOT_CONNECTED**：作品创建/初始修订和部分预览接入；逐段编辑、rewrite/narration/beat-order、版本列表/diff/restore及13类资产只读投影未形成完整Live工作台，部分只在Demo夹具中可操作 | 复用Work/WorkRevision及既有CAS/局部编辑Route；先修正UI请求体与Route合同，历史读取未有等价GET前不得伪造diff/restore；不新建作品正文表 |
| 交付 | 预检精确Revision并授权提交 | studio.submission_snapshots、Qualification封套、G4/G5 independent_gate、作品Reviewer/Operator、publication.published_pointers | /api/works/:id/submit；studio-formal-qualification.ts、formal-publication-chain.ts、publication.ts；formalSubmit/Decide/Publish | **EXISTING_LIMITED**：正式资格、投稿、审核、发布函数和6条历史PublishedPointer存在；当前测试作品未完成资格闭环，需Project/ProductionRun/G4/G5/合格Projection/已核验原件/rights，不能以Work创建成功推定可投稿 | **CONNECTED_PARTIAL**：存在提交入口；逐项预检、明确U4授权与Admin精确Revision交接尚不完整 | 复用正式资格/SubmissionSnapshot/PublishedPointer；拆开U3保存与U4提交；不得绕过Gate、权利或Admin审核 |
| 全局墨痕（跨阶段） | 唯一自然语言协作、情境理解和任务回执 | 既有M5研究服务、Agent/Runner、/api/mohen/ask、Host Context/Receipt | /api/mohen/ask、既有Research/Agent服务；MohenHost及Host adapter | **EXISTING_NOT_CONNECTED**：研究服务和Agent代码存在，但12月9日审计确认Live Host不调用/api/mohen/*，输入不发送、不产生真实任务/Receipt | **UI_ONLY / NOT_CONNECTED**：唯一Host入口和情境摘要存在，真实对话/任务执行未接通 | 保持唯一Host；接既有Runtime和回执，不创建Studio专属Agent、聊天历史或第二对话入口 |
| 项目知识资产（跨阶段） | 13类资产可查看、追溯、比较和引用 | studio.asset_heads、studio.asset_revisions、studio.asset_links、studio.use_events及D/L/G知识对象 | /api/studio/assets及既有Studio资产服务、studio-research-read.ts | **EXISTING_NOT_CONNECTED**：生产有118个AssetHead、119个AssetRevision；记录存在不代表13类资产已全部具备可读内容/资格 | **NOT_CONNECTED**：当前资料抽屉有13类资产入口/空态说明，但没有完整的13类只读对象投影与Revision追溯 | 先接既有AssetHead/Revision/Link/UseEvent；不得把13类类型误做13张表或另建知识库 |

**运行证据边界：** 以上数据库数量为2026-12-09只读快照；D00—D05的68条RUNNING为历史遗留状态。当前尚无证据证明同一真实Project/Source/Original/Run/DirectorPlan/WorkRevision/SubmissionSnapshot在当前受控路径中完成持续的正向全链。生产运行状态不得从历史PASS、CI、Demo或静态代码推断。

###### 11.5.11.5 五阶段原设计差距矩阵与补全裁决

| 阶段 | 审查维度 | 原R4/规范与当前代码的明确程度 | 问题分类 | 具体差距 | 本节补全要求 |
|---|---|---|---|---|---|
| 委托 | 目标/U0 | COMPLETE | 无 | 委托与U0目标已定义，真实Brief/Project/Task可创建 | 保留既有流程；首屏补齐项目、范围、成果与验收信息 |
| 委托 | 首屏/视觉/信息 | PARTIAL | 设计缺口 | 当前委托面板以Brief输入和回执为主，缺R4项目概览、范围/成果卡的完整层级 | 按§11.5.11.3 A施工 |
| 委托 | 操作/异常/衔接 | PARTIAL | 工程接入＋设计细化 | 项目恢复、资料范围与完整状态反馈不足 | 显示服务端回执、Project/Task身份和可恢复草稿 |
| 研究 | 目标/资料候选 | COMPLETE | 无 | 研究、来源、证据、缺口和权利目标已定义 | 继承既有来源/任务能力 |
| 研究 | 事件轨迹/证据覆盖/视觉 | PARTIAL | 工程接入 | 五节点摘要不是ResearchEvent时间线；主张/证据覆盖未形成完整图 | 接入真实Event/Receipt和证据关系投影 |
| 研究 | U1 | CONFLICT | 产品决策映射错误 | “生成方案”被当作研究充分性确认 | 改为显式接受证据边界/继续补充/暂停/停止 |
| 研究 | 异常/回退/衔接 | PARTIAL/BLOCKED | 工程边界 | 当前21条真实来源线索载体不受支持；暂停/恢复/回执链需真实核验 | 显示具体载体HOLD和可行替代来源，不伪造完成 |
| 认识 | 目标/A-B方案 | COMPLETE | 无 | 认识方向与导演方案选择已有明确目标及API | 保留DirectorPlan |
| 认识 | 主张/证据/解释边界 | PARTIAL | 设计转译＋工程接入 | 当前舞台偏A/B方案卡，缺R4主张—证据关系、反证、解释边界的可视结构 | 按§11.5.11.3 C施工，复用现有Claim/Evidence等对象 |
| 认识 | U2/异常/衔接 | PARTIAL | 工程接入 | 选择方案可持久化，但研究快照/来源失效、方案比较和回退显示不足 | 绑定精确研究快照；拒绝回研究，采纳回执进入创作 |
| 创作 | 目标/作品预览 | COMPLETE | 无 | 作品生成和不可变Revision目标已定义 | 保留作品真源 |
| 创作 | 编辑器/引用/媒资 | PARTIAL/BLOCKED | 工程接入＋真实能力限制 | Live未形成逐段编辑；rewrite/narration/beat-order已有Route但未接入；媒资选择返回HOLD | 复用现有编辑Route；媒资选择保持HOLD并显示原因 |
| 创作 | U3 | CONFLICT | 产品决策映射错误 | 当前U3由savedWork派生，且创建Revision与提交在同一函数中完成 | 将U3改为创作阶段精确Revision保存确认；与U4拆开 |
| 创作 | 版本历史/异常/衔接 | PARTIAL/BLOCKED | API契约与工程边界 | H-08历史读取/恢复限制；body_text与plan_id、revision_id与source_revision_id请求不一致 | 只按现有M5合同调用；未补齐前显示HOLD，不伪造diff/restore |
| 交付 | 目标/提交API | COMPLETE | 无 | 正式投稿、资格与发布链已有真实代码/合同 | 保留原M5正式链 |
| 交付 | 首屏/预检/信息/交互 | PARTIAL | 设计转译＋工程接入 | 当前交付界面缺少逐项资格、权利、媒资、来源和精确Revision预检 | 按§11.5.11.3 E施工 |
| 交付 | U4/异常/回退/衔接 | PARTIAL/BLOCKED | 决策拆分＋专业HOLD | U4与U3当前被一次提交动作合并；资格链不满足时不可提交 | 单独授权精确Revision；失败返回对应阶段并保留Revision |

**原样继承：** R4五阶段与双组件方向、项目驱动、五阶段可回退、U0—U4决策责任、M5 Project/ResearchTask/ResearchEvent/Asset/DirectorPlan/Work/WorkRevision/SubmissionSnapshot/PublishedPointer真源、D00—D05与G0—G5专业资格分离、唯一全局Host。

**定点补充：** 五阶段九维屏幕结构、委托范围/成果卡、研究事件轨迹与证据覆盖、认识主张—证据图、创作逐段编辑与版本控制、交付资格预检、U1/U3/U4决策分离、响应式和异常状态、M5能力状态与界面接入分列。

**冲突修订/失效说明：**
- MHKA-02 §3及§7中“Studio三栏/左对话中研究右作品”的旧布局描述须以本次Studio单一中心舞台定义替换。
- PDW-02 §3/§4/§11.2、§11.5.2中的旧三工作区/四阶段/窄屏三工作区描述仅保留历史诊断身份；PDW-02 §12及最终R4已否定固定三栏预设。
- Studio技术规范V1.2 §2“中间研究/工作区与右侧作品视图”是过渡性空间描述，按本节解释为中心舞台内的主内容与辅助内容，不得施工成两个并列主舞台。
- B3旧§11.5.9代码状态矩阵是2026-12-06工程快照；本节M5矩阵及当前Blob证据取代其“当前状态”效力，历史记录不删除。
- 旧CSS列类名和data-legacy-col不再具有产品布局权威；不得以类名继续复刻三栏。

###### 11.5.11.6 全局墨痕、响应式与全状态规则

1. **唯一全局墨痕：** 所有自然语言持续对话、聊天气泡、聊天输入和聊天历史只属于全局MohenHost。舞台内允许结构化Brief、作品字段编辑、选择/确认控件；“请墨痕解释/澄清/改写”只调用全局Host，不在舞台内嵌聊天框。舞台只接收并呈现已形成的研究结果、方案、待确认事项和业务对象。
2. **低干扰：** Host默认收起，不遮挡主舞台；用户主动唤起后按视口并列或覆盖展开；关闭/收起不改变任务状态。舞台与Host可共享精确Project/Task/WorkRevision上下文，但不共享聊天历史正文。
3. **桌面（≥1100px）：** 单一中心舞台占主区域；阶段导航在舞台上方；资料抽屉按需侧滑；Host展开时与舞台并列或以浮层展开，不形成永久三栏。
4. **平板（768—1099px）：** 保留单一舞台；来源、证据、资产、版本等辅助信息通过抽屉/分段视图打开；Host采用覆盖式面板；不压缩成三栏。
5. **手机（≤767px）：** 五阶段导航可横向滑动；每次只显示一个舞台；资料抽屉全屏/底部面板；Host使用独立覆盖层/底部面板；关键确认按钮固定在可达操作区；不得把五阶段内容纵向全部堆叠。
6. **统一状态枚举：** LOADING、EMPTY、RUNNING、WAITING_USER、PAUSED、HOLD、BLOCKED、ERROR、FORBIDDEN、UNKNOWN、NOT_CONNECTED、STALE。每个状态显示对象、原因、更新时间和合法下一步；未知不得显示0，缺回执不得显示成功。
7. **阶段切换与回退：** 切换舞台只改变当前展示焦点，不清除Project/Task/Revision，不确认任何U门；回退需显示受影响的下游对象及重新确认范围；历史Revision、已取得原件和研究回执不得被静默覆盖。
8. **Demo隔离：** DemoSession/Fixture只能用于显式测试；任何Demo状态必须标注Demo，零API调用不得计为Live能力；Live空态/HOLD不得由Fixture补位。

###### 11.5.11.7 本地施工顺序与验收要求

本地执行方先回写GitHub main最新版本，再仅按本节及§11.5.1—§11.5.10实施Studio，不重新研究PDW，不重建M5，不修改Schema/Runner/Registry/Gate/Provider/权限或生产运行配置。施工顺序：

1. 单一中心舞台与旧三栏语义清理；保持五阶段入口、资料抽屉和全局Host唯一。
2. 委托舞台补齐项目/范围/成果/验收卡及U0真实回执。
3. 研究舞台接入真实Event/Receipt时间线、来源与证据状态；U1独立决策，不以生成方案代替。
4. 认识舞台补齐主张—证据—反证/解释边界和A/B方案比较；U2绑定DirectorPlan回执。
5. 创作舞台接入已有rewrite/narration/beat-order/preview/Revision服务；U3先保存并确认精确Revision。
6. 交付舞台接入真实资格/权利/媒资预检；U4单独授权精确Revision提交。
7. 完成桌面/平板/手机、键盘焦点、空/错/权限/HOLD/恢复/并发冲突测试。

**必须通过的验收断言：**
- 同时仅一个中心舞台；旧三栏布局与独立聊天区域不存在；唯一Host入口恰为一个。
- 五阶段各自覆盖九个维度，且所有核心业务对象有真实ID/版本/状态，不以静态占位替代。
- U0—U4彼此独立；阶段切换不确认；U1不由生成方案触发；U3不由Work存在或U4提交动作代替；U4只对精确Revision授权提交。
- Project/Task/Event/Source/Asset/DirectorPlan/Work/WorkRevision/SubmissionSnapshot/PublishedPointer均复用M5真源；不新建同类业务表或第二生产链。
- 研究事件、主张证据、13类资产、Revision历史、媒资权利和交付预检未接通时必须标记NOT_CONNECTED/HOLD/NOT_VERIFIED，不得用Demo假装Live。
- 编辑/恢复必须遵守CAS、幂等、精确Revision和fork规则；冲突不得覆盖历史内容。
- Demo测试与Live测试分开报告；生产正向D00—D05、G4/G5、正式投稿/发布未通过前不得标记M5整链PASS。
- 390px、768px、1024px、1440px至少覆盖关键舞台和Host开合；无真实设备/读屏证据时如实标记NOT_RUN。

**本节独立复核结论：PASS_WITH_LIMITATIONS。** 设计层：五阶段屏幕结构、U0—U4、双组件、响应式、异常、跨阶段继承和M5映射已补全到可直接施工；工程层：M5既有能力仍有明确的EXISTING_LIMITED、EXISTING_NOT_CONNECTED、NOT_VERIFIED和专业HOLD，必须在施工中如实保留。该结论不代表Studio当前代码已达到R4完整体验，不代表Live生产链已闭合，也不代表Owner产品验收。



##### 11.5.1 Studio施工输入权威、最小读取路线与基线身份

**唯一体验基线：**
- R4整合HTML：tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html；当前main Blob SHA 0102249b419409ee6696347db81ce9527b0e9435。Studio实际核对对象为DOM中的studioWorkspace、其R4专属CSS（.p2-wrap、.p2-journey、.p2-stage-root、drawer/modal）、五个阶段渲染入口p2VisualBrief/p2VisualResearch/p2VisualInsight/p2VisualCreate/p2VisualDelivery及其交互脚本。
- PDW-02正式入口：tasks/implementation/PDW/PDW-02_Studio工作空间重构正式入口_V0.1.md；Blob SHA d56683fae964e80aadcb9b4e6d8e6c16b2fa71a7；正式关闭状态CLOSED / DESIGN_COMPLETE / HANDOFF_READY / OWNER_APPROVED / IMPLEMENTATION_NOT_STARTED。必须读取§11.5、§12、§13.1—§13.7、§25—§28、§31.1—§31.7。
- PDW-02唯一签收原型：tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-02_Studio_V0.2.html；Blob SHA 3034b6964a0c03da6c737ab2dbff96793e5a963a。它是Studio专项交付源；R4是全平台最终屏幕基线，两者不构成并列全平台原型。
- PDW-00：tasks/implementation/PDW/PDW-00_全平台统一体验底座设计补强正式入口_V0.1.md；Blob SHA 07b72d3ec958c2b569450212c8c51a65f88c142d；读取§9.2、§10.5、§10.16.2—§10.16.4、§10.17.2，确认唯一全局MohenHost、ContextEnvelope、三条状态轴、异常与响应式规则。
- 专业工程合同：本册§3.4 S-01—S-04、M5-03；§12；§13.3—§13.9；MHKA-03—05；specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md；specs/KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT.md；specs/API_TOOL_CONTRACT.md；specs/data-production/PERSISTENCE_BINDING_CONTRACT.md；specs/SECURITY_ACCESS_CONTRACT.md；specs/AGENT_CONTRACT.md及现有D/L/G、Runner、Registry、CAS、身份权限合同。
- 最小读取纪律：执行方不重读PDW-02过程讨论，不重新开展设计研究；仅读取上述正式章节、R4对应DOM/CSS/脚本、下列当前main代码文件及其直接调用的API/Repository。若技术实现与签收体验冲突，先按本施工图落实最小适配；不得自行改变已签收视觉/交互意图。

**当前main代码事实基线（本轮从main重新读取）：**

| 工程对象 | 当前路径 | Blob SHA | 当前事实/施工用途 |
|---|---|---|---|
| 页面入口 | apps/web/app/studio/page.tsx | 4cb36fc1f8cfa9b3e30ef12ae37b3ebb1fbb5530 | 服务端Session门；未登录重定向/login |
| 主工作台 | apps/web/app/studio/StudioWorkbench.tsx | 73472f96a4d615cee6e2af8fda0aa22f538b8757 | 真实项目/研究/导演方案/作品API调用；旧三栏主体仍在 |
| Studio样式 | apps/web/app/studio.css | 1aa125d077fcea8898838bd8208f5bdd3d39ed0f | 旧三栏布局及断点；不是R4中心舞台布局 |
| 五阶段状态映射 | apps/web/lib/studio-ugates.ts | 86f9b9709f3544b2c50cffea7bda7f13ccefb025 | 已有五阶段标签及U Gate派生状态；不是R4五个独立舞台 |
| 全局Host | apps/web/app/components/MohenHost.tsx | 4fde330ff8eb32e6c121fb9decd0c9ca6ec23112 | 全局唯一Host UI |
| Host上下文 | apps/web/app/lib/mohen/host-context.tsx | e3c92600380d88d9287a028ea6f2ce9835f914f5 | DemoSession、DemoMohenAdapter、网络隔离与Live诚实HOLD |
| Adapter合同 | apps/web/app/lib/mohen/adapter-contract.ts | ce44489c8cf898854dec5f3aa50a9ffb6a21dd31 | 工作面适配器注册/通知/类型合同 |
| 研究任务创建 | apps/web/app/api/studio/research-tasks/route.ts | fef5d6a7835350a032de768989f085c375d804a5 | Session派生Actor、Project作用域、幂等键及任务创建 |
| 研究状态 | apps/web/app/api/studio/research-tasks/[id]/status/route.ts | 1f46a2efbd5b45e49bdc5ab61ef4ff535824a545 | Owner/Operator作用域读取真实任务状态 |
| D链生产请求 | apps/web/app/api/studio/research-tasks/[id]/production/route.ts | 783af0f67e5e2221696ad69a6dc1cc3ff16f78db | 已完成研究任务后进入受控生产；不是G资格通过 |
| 研究恢复 | apps/web/app/api/studio/research-tasks/[id]/resume/route.ts | 888a91a9211c00ef780db2b4dc89206d20c937a9 | HOLD任务恢复边界及预算/Checkpoint检查 |
| DirectorPlan创建/选择 | apps/web/app/api/studio/director-plans/route.ts；.../[id]/select/route.ts | 0068479978294530389c254bfa7271abdef87f35；02551f77467466d0ee0797e1e4d0f7fbd8115f09 | 既有导演方案与选择入口；项目/Delegation绑定需继续保留 |
| WorkRevision提交 | apps/web/app/api/studio/works/[id]/revisions/route.ts | 2d52f4f321306aba0dc551bb84f5ecc8c5f84a31 | 现有commitWorkRevision及expected_revision_no CAS入口 |
| 作品创建/提交 | apps/web/app/api/works/route.ts；apps/web/app/api/works/[id]/submit/route.ts | 6364147ef414231bd208b61d64705dc02efd290c；09b70e8d4bc0418a1f58e5a6133f4b96125ac3d0 | 既有publication Work真源及精确revision提交入口 |
| 发布/资格真源 | apps/web/lib/publication.ts；apps/web/lib/formal-publication-chain.ts；apps/web/lib/gate-review.ts | 08e0085fdc72b1ba24cef38426ccf9e6e5210666；4962b42216ca79705d8a575953745875937ab527；287b7a3a363892150454408e225d6b4a51103859 | 必须复用；不创建第二WorkRevision/PublishedPointer/Gate |
| Host Adapter当前实现 | StudioWorkbench.tsx注册studio adapter | 同上 | 当前仅传Project typedRef/returnAnchor；getAllowedActions为空、subscribeTaskState为空函数 |

上表SHA是本轮核验起始main的实体证据；后续执行施工时必须重新读取main并更新SHA，不得把本表当作未来提交后的固定SHA。


##### 11.5.2 Studio的R4屏幕结构与组件装配合同

**页面结构必须按R4组织：**

1. 全局父壳：沿用唯一GlobalNav、GlobalFooter及唯一MohenHost；Studio不得另建全局导航、第二Host或独立常驻Agent。
2. Studio头部：显示当前Project/作品身份、项目切换入口、研究资料/知识资产抽屉入口，以及必要的WATCH/Personal Space交接入口。项目切换必须切换完整Project上下文，不能只改标题。
3. 五阶段导航：委托、研究、认识、创作、交付；每项是可操作阶段入口，具有当前阶段、已完成、待决策、HOLD等状态语义。不得仅呈现不可点击的进度状态。
4. 中心StageCanvas：同一主舞台按当前阶段切换内容，不保留“对话/研究资料/创作生产”三栏作为默认主体。阶段切换不清空当前Project/Root/WorkRevision。
5. 阶段决策条：只显示当前阶段最关键的待用户决定、必要证据/风险和下一动作；详细清单按需展开，不把技术日志、Prompt或D/L/G流水线搬到主舞台。
6. ProjectMaterialDrawer：按需承载sources、evidence、assets、plans、研究事件和版本历史；桌面侧滑，手机全屏；关闭后焦点返回触发控件。
7. 全局MoHen：桌面宽视口允许工作舞台与Host并列；窄视口/手机使用浮层或抽屉，不挤压中心舞台。工作面“向墨痕询问当前情境”只唤起全局Host，不创建本地聊天区。
8. 全局弹窗/Toast：所有不可逆提交、交付授权和退出/恢复操作必须显示对象、版本、影响、权限和确认结果；Toast只反馈真实操作结果，不以本地状态提前报成功。

**组件职责固定：**

| 组件 | 输入 | 输出/行为 | 禁止 |
|---|---|---|---|
| StudioProjectContext | 服务端Session、project_id、owner_user_id、lifecycle_status、research_scope | 当前Project及切换后重载/重置派生数据 | 以客户端owner_id授权；跨项目残留旧状态 |
| StudioJourneyTabs | 五阶段、当前阶段、U0—U4状态 | 阶段切换、键盘/触屏导航 | 把D/L/G当成阶段 |
| StageCanvas | 当前阶段、精确对象引用、状态 | 仅显示该阶段主任务和核心产物 | 将所有阶段堆成滚动长页 |
| ProjectMaterialDrawer | Source/Asset/Plan/Revision typed refs | 查看来源、证据、13类资产、导演方案及历史版本 | 混淆通用资产、DirectorPlan、WorkRevision、MediaCandidate |
| ResearchTimeline | ResearchTask/Event/Receipt | 显示有意义的研究进展、状态、风险和原因 | 将前端动画当成持久事件 |
| ClaimEvidenceTrace | Claim/Source/ReadUnit/AssetRevision/locator/rights | 主张与证据双向回查 | 只显示无版本的来源名称 |
| AssetTypeShelf | 13类资产对象 | 区分10类通用资产与DirectorPlan、WorkRevision、MediaSelection专属真源 | 将13类都写进一个通用saveRevision |
| DirectorPlanPanel | plan_id、project_id、delegation_id、root_task_ref、research_snapshot_hash、source_refs | A/B方案比较、选择、保留未选方案 | 无Project/Root/研究快照绑定的方案 |
| WorkRevisionEditor | work_id、revision_id、revision_no、content.beats | 编辑、保存、版本比较、以新Revision恢复 | 原地覆盖历史正文；静默last-write-wins |
| DeliveryPreflight | 精确WorkRevision、SubmissionSnapshot、rights/qualification状态 | 逐项显示PASS/HOLD及原因、返回补齐路径 | 由前端解除Gate/HOLD |
| GlobalMohenHost | 合法ContextEnvelope、Host状态、用户明确动作 | 唯一全局协作入口、确认/拒绝/任务/结果呈现 | Studio局部第二Agent |


##### 11.5.3 五阶段与U0—U4人工决策关口状态合同

五阶段是用户创作旅程；U0—U4是Creator人工决策点；D00—D05、L0—L5、G0—G5是幕后专业生产/资格链。三者不得合并或互相代替。

| 阶段 | 进入条件与主舞台必须看到 | 用户决策 | 正式产物/退出条件 | 合法回退 |
|---|---|---|---|---|
| 委托 | 当前问题、对象/时空范围、成果形式、材料/权利边界、验收标准、Project身份 | U0：确认/修改委托；未清晰则待澄清 | 已确认Project Brief/委托摘要后方可启动正式研究 | 修改委托；不进入研究 |
| 研究 | ResearchTask状态、事件时间线、来源版本/原件状态、主张—证据覆盖、矛盾/缺口、权利/费用风险 | U1：继续扩展、补材料、暂停/停止，或接受当前证据边界进入认识 | 研究发现、证据关系、未知/争议与权利边界；不是“资料全部读完” | 继续研究、补证、暂停/停止；不得伪造完成 |
| 认识 | 核心主张、事实/证据/推断边界、时间/空间/关系/比较结构、备选解释、A/B DirectorPlan | U2：确认/修改核心认识与叙事方向，或退回研究补证 | 已确认的认识摘要与精确DirectorPlan/研究快照引用 | 返回研究补证或比较其他方向；保留未选方案 |
| 创作 | 作品结构、当前焦点段落、引用锚点、媒资权利提示、当前WorkRevision及版本差异 | U3：接受/拒绝修改建议、编辑、保存新版本、比较或恢复 | 新的不可变WorkRevision；版本确认不等于交付/发布 | 返回认识调整方向或研究补证；恢复必须生成新Revision |
| 交付 | 精确WorkRevision、SubmissionSnapshot、引用/媒资用途权利、资格矩阵、PASS/HOLD原因、后续审核主体 | U4：确认精确版本和用途范围并授权提交，或返回补齐 | 精确revision提交后形成SubmissionSnapshot/真实回执；Admin、Reviewer、Gate、Operator仍独立执行 | 返回创作/研究；任何必要项HOLD/UNKNOWN时禁用提交授权 |

**状态与事件规则：**
- 阶段状态至少区分NOT_STARTED、IN_PROGRESS、WAITING_USER、READY_FOR_CONFIRMATION、CONFIRMED、HOLD、BLOCKED、COMPLETED、RETURNED；这些是体验投影，不得覆盖ResearchTask、D/L/G、Gate、WorkRevision等真源状态。
- 每个U门必须有触发条件、待确认对象、用户确认/拒绝/返回动作、状态变化、持久化证据和失败恢复方式。页面进入、Agent建议、阶段导航点击均不构成确认。
- U1用户接受当前证据边界不等于来源资格/权利PASS；U2选择方向不等于事实被证明；U3版本确认不等于交付；U4授权提交不等于Admin审核、Reviewer/Gate通过或发布。
- 回退不得删除旧事件、旧Plan或旧Revision；必须指明受影响的Claim、Source、Plan或WorkRevision并生成新的可追溯状态。
- 所有阶段的拒绝、未知、超时、版本冲突和授权撤回均须有明确状态，不得把失败/未知响应显示为成功。


##### 11.5.4 Studio数据对象、身份、版本与真实API契约

**唯一真源与对象绑定：**
- Project：project_id、owner_user_id、project_title、research_scope、lifecycle_status；Owner由服务端Session派生。Project访问先走现有Owner/ACL路径；完整Membership未被证明前不得自行创建Membership Schema。
- ResearchTask/Event/StudyAssetReceipt：复用public.research_tasks、research_events、study_asset_receipts；研究任务必须绑定同一Owner/Project/Root。PDW-02正式样例中Project关系通过checkpoint.studio.project_id绑定，不得凭空假设research_tasks存在project_id列。
- Delegation/ExecutionControl/Event/Receipt：复用studio.delegations、studio.execution_controls、studio.execution_control_events、studio.execution_receipts；Provider Receipt不得另建。
- DirectorPlan：复用public.director_plans及现有服务，绑定plan_id、project_id、delegation_id、root_task_ref、research_snapshot_hash、research_source_refs。
- AssetHead/Revision/Link/UseEvent：复用studio资产Registry和既有来源/证据/权利合同；通用资产与DirectorPlan、WorkRevision、MediaSelection专属对象分开。
- Work/WorkRevision：publication.works和publication.work_revisions是作品与正式正文真源；studio.work_revisions仅按既有合同作为Studio封套/关联，不得成为第二正文真源。Revision不可变，版本写入必须走现有CAS。
- SubmissionSnapshot、ReviewerDecision、OwnerReleaseConfirmation、Gate资格、PublishedPointer是不同对象/不同责任主体；不得用单一status合并。PublishedPointer仍是正式发布真源。

**当前main接口事实及施工要求：**
- 当前存在并继续复用：GET/POST/PATCH /api/studio/projects；GET /api/studio/tasks；POST /api/studio/research-tasks；GET /api/studio/research-tasks/{id}/status；POST /api/studio/research-tasks/{id}/production、/resume；来源选择/获取、附件、媒资候选、dispatch-authorizations；POST /api/studio/director-plans及/{id}/select、/panels；POST /api/works；POST /api/studio/works/{workId}/revisions；POST /api/works/{workId}/submit。
- 当前POST /api/works请求接受title、content、可选creation_id及必需project_id；owner由服务端Session派生。当前POST /api/studio/works/{workId}/revisions接受plan_id、可选expected_revision_no和rights_acknowledged，调用commitWorkRevision执行现有版本CAS；它不是接收任意content/reason/idempotencyKey的通用Revision写接口。当前POST /api/works/{workId}/submit以revision_id指定精确修订。施工方不得按未实现字段调用现有Route；若需扩展请求/幂等合同，先按API_TOOL与M5合同形成兼容变更，不在本任务直接改API。
- 页面显示的所有成功、版本、状态、Receipt必须来自Route/Repository实际返回；HTTP 200不自动等于业务成功。409版本冲突须保留用户草稿并提示重新读取当前版本。
- 当前已有部分真实服务，不代表所有恢复、历史正文读取、版本diff、媒资正式选择、U门持久化均完整；按§11.5.9矩阵逐项施工。


##### 11.5.5 Studio Demo Fixture与Live边界

**Demo：**
- Studio Demo必须使用明确dataMode=DEMO的Fixture/Repository与DemoSession；每个Fixture对象有稳定demo ID、类型、项目归属、revision、来源/证据引用和可重置种子。
- Demo至少提供两个相互独立的Project；切换项目时，ResearchTask/Event、Source、Evidence、13类资产、DirectorPlan、Work、WorkRevision、交付分支全部切换，不得跨项目串用。
- Demo的保存、diff、restore、U0—U4确认/拒绝、任务暂停/恢复、队列演示只能更新DemoSession；不得写入Supabase或调用Live API。
- STC-01的Demo网络守卫必须保持开启。当前StudioWorkbench在挂载时直接fetch /api/studio/projects、/api/studio/tasks及其他Live接口，尚无完整Demo分流；不能通过关闭网络守卫或伪造HTTP成功来“修复”Demo。必须增加明确数据模式分派：DEMO走本地Fixture/Repository，LIVE走现有服务端API。
- Demo对象不得复用真实UUID作为身份；界面持续标识“模拟/DEMO”，Demo Receipt/Task状态必须带simulated标记。

**Live：**
- Live只读写当前登录用户真实授权的Project/Task/Asset/WorkRevision；任何无数据、权限不足、未接线、服务异常分别显示EMPTY/FORBIDDEN/NOT_CONNECTED/ERROR/HOLD，不回退填充Demo。
- Live对象引用至少包含dataMode=LIVE、type、id及适用的revision/version；目标工作面收到引用后重新鉴权。Demo与Live不得互相Hydrate、迁移或写回。
- 真实接线按§13.6.1执行。仅在不可用时显示NOT_CONNECTED或实际受限原因，不制造任务、事件或回执。


##### 11.5.6 Studio与唯一MoHen Host协作合同

- 唯一Host由全局AppShell挂载；Studio只注册SurfaceContextAdapter，不实例化局部Agent、第二消息线程或常驻聊天区。
- Studio adapter的getContext应只输出当前合法Project、当前阶段、活动RootTask/ResearchTask、精确WorkRevision、必要Source/Evidence refs、dataMode和returnAnchor；不得传递全量私有材料或把客户端上下文当权限凭证。
- getAllowedActions只按服务端许可的动作投影。subscribeTaskState接同一Task的真实状态与事件；仅有Project引用、空动作或空订阅不能证明协作完成。Demo动作由DemoMohenAdapter处理并要求用户确认。
- Host呈现轴、交互轴、任务生命周期轴独立；面板收起/静音不得取消任务；草案不等于授权；不可逆动作必须对精确对象二次确认。
- Host ContextEnvelope不是权限Token；目标端必须重新验证Actor、Project、ACL、purpose、scope、action、rights、qualification、revision和撤权状态。
- Studio主舞台中的“询问墨痕/查看建议”调用全局Host并传入最小上下文；用户可忽略建议，Agent不得自动修改事实、采纳Plan、保存WorkRevision或授权提交。


##### 11.5.7 Studio/Admin/WATCH交接与STC边界

- STC-03负责Studio生产源端和Admin治理工作面本身；不接管C-01、C-02、C-03、C-05，也不提前实施C-04端到端。
- Studio→Admin→WATCH的C-04主责任属于STC-05。STC-03必须保证Studio可提供精确WorkRevision、SubmissionSnapshot、必要Source/Rights refs和提交回执；Admin必须保留独立Reviewer/Owner/Gate/Operator决策引用；WATCH由STC-05仅消费当前合法PublishedPointer指向的精确WorkRevision。
- Studio提交Admin不是客户端直接传一个work_id就获得审核权限；Admin从服务端Session派生操作者身份，重新读取对象Revision、Snapshot、Owner、角色与资格。
- 返回Studio的anchor至少定位surface=studio、project_id、work_id、revision_id和return path；目标端重新鉴权，不携带可复用权限。
- STC-03可完成Studio/Admin内部的Demo交接模拟，但不得把Demo C-04标记为Live连接PASS；WATCH正式消费与C-04端到端验收仍由STC-05完成。


##### 11.5.8 Studio异常、响应式与可访问性合同

| 场景 | 必须显示 | 状态保持/恢复 |
|---|---|---|
| Project加载中/为空 | Loading或真实EMPTY；空项目提供明确新建入口 | 不用Demo填充Live |
| Project不存在/无权/停用 | NOT_FOUND/FORBIDDEN/PROJECT_INACTIVE | 清除旧Project敏感内容；重新核验身份 |
| ResearchTask超时/未知 | UNKNOWN或HOLD，显示最后已确认状态和原因 | 不重复触发收费/不可逆Provider动作；先对账 |
| 权利/原件/资格不足 | 精确HOLD原因及返回来源/权利处理入口 | 不允许U4提交 |
| WorkRevision CAS冲突 | 当前版本号、用户草稿、冲突原因 | 重新读取后由用户明确重试；不覆盖他人版本 |
| API/网络错误 | ERROR及重试/退出入口 | 保留未提交草稿；不把异常变成空数据 |
| Session/角色撤销 | 身份变化和上下文失效 | 关闭敏感抽屉/动作，下一请求服务端拒绝 |
| Host/Runtime未接线 | NOT_CONNECTED/HOLD | 不显示RUNNING/COMPLETED，不生成真实Receipt |

响应式：
- 桌面：单一中心StageCanvas；项目头部和五阶段导航稳定可见；资料抽屉按需侧滑；≥1100px可由全局Host并列，不能覆盖舞台。
- 平板：主舞台优先，阶段导航横向滚动，资料抽屉按需展开。
- 手机：单列舞台、横向阶段导航、资料抽屉全屏；触控目标可达；safe-area不被全局Host遮挡。
- 必须遵循prefers-reduced-motion；Tab/tabpanel语义正确；Escape关闭抽屉/弹窗；焦点打开时进入、关闭后返回；动态状态有适当aria-live；键盘焦点可见。
- 本轮未执行真实浏览器/屏幕阅读器/触屏运行验收；这些在未来代码施工验收中必须有真实证据，不得用静态CSS存在宣称PASS。


##### 11.5.9 Studio真实工程差距与施工矩阵

| ID/Mapping | R4/正式设计要求 | 当前main真实事实 | 判定 | 具体施工要求/工程落点 | 验收证据 |
|---|---|---|---|---|---|
| STC03-S01 / S-01 | 五阶段中心工作舞台、全局Host双组件 | StudioWorkbench仍为chat/research/work三栏；五阶段标签和activeStage状态存在，但导航是状态投影而非五个可切换舞台 | PARTIAL | 重组StudioWorkbench主DOM与studio.css；保留服务调用和对象模型；建立StageCanvas与五个阶段渲染入口 | DOM主舞台单一；五阶段可达；不存在旧三栏主体 |
| STC03-S02 / S-01 | U0—U4每门有触发、待确认对象、确认/拒绝/返回、持久状态 | deriveUGates/deriveActiveStage可派生部分状态；缺少完整可操作阶段决策面与全部门的事件闭环 | PARTIAL | 将U0—U4作为人工决策合同映射到当前对象/服务；每门列出条件、用户动作、结果、回退和错误；不得改D/L/G | 五门正反路径、回退、刷新恢复和拒绝测试 |
| STC03-S03 / S-02 | User/Project/Owner作用域、ACTIVE Project、无跨项目污染 | projects API/Session与项目列表存在；Membership/RLS云端完整性未验证 | PARTIAL | 保留服务端Session和Owner检查；对所有Project/Task/Asset/Work查询核验同一Project scope；Membership未获准前不新增Schema | Owner正向、匿名/跨Owner/停用Project拒绝；切换项目无串数据 |
| STC03-S04 / S-03 | 唯一D/L/G、Runner/Registry、13类资产与来源/权利/版本链 | 研究/生产/来源/资产/授权接口存在；页面仍混合展示，Demo/Live分流未完成 | PARTIAL | 保留M5真源和D/L/G合同；拆清通用资产与DirectorPlan/WorkRevision/MediaSelection；Demo独立Fixture | 不重复生产链；资产来源/版本/权利可回查；D/L/G无越级 |
| STC03-S05 / S-04 | DirectorPlan绑定Project/Delegation/Root/Research Snapshot | DirectorPlan create/select及相关服务存在；所有云端绑定/持久化尚未实测 | PARTIAL | 保留director-plans API；补齐UI对象引用与冲突/失效状态；不新建Plan表 | Plan与Project/Root/快照绑定；版本失效提示；未选Plan保留 |
| STC03-S06 / S-04 | WorkRevision不可变、CAS、比较/恢复 | createWork、commitWorkRevision和submit路由存在；现有revision写接口字段有限，历史正文读取/diff/restore完整性未证明 | PARTIAL | 复用publication.work_revisions与现有CAS；先对齐API请求合同；需要新能力另行列明，不假设已有 | 并发一成功一409；幂等重放；恢复生成新Revision；保存失败不丢草稿 |
| STC03-S07 / S-01/S-04 | R4项目资料抽屉、证据/资产/方案/版本按需展开 | 当前研究列内嵌部分来源/资产信息；未形成R4完整抽屉和阶段详情 | PARTIAL | 将来源、证据、13类资产、Plan、版本历史归入ProjectMaterialDrawer；不复制数据真源 | 抽屉内容与精确typed refs一致；移动端全屏；关闭返回焦点 |
| STC03-S08 / C-04源端 | Studio提交精确Revision和快照，Admin独立治理，WATCH精确消费 | submit API与publication链存在；C-04端到端由STC-05负责 | PARTIAL | STC-03仅保证Studio源端对象/提交回执与Admin审核引用；不得施工WATCH消费链 | 精确revision/snapshot引用；C-04 Live验收归STC-05 |
| STC03-S09 / C-06工作面适配 | 全局唯一Host连续协作、最小ContextEnvelope | 全局Host已在根壳；Studio adapter仅ProjectRef、allowedActions空、task订阅空 | PARTIAL | 补齐最小Project/Task/Revision上下文与returnAnchor；Live actions仍HOLD，Demo用全局DemoAdapter | 无局部聊天Agent；Host唯一；Context可验证；Live不伪造任务 |
| STC03-S10 / Demo/Live | Demo完整可体验且与Live严格隔离 | StudioWorkbench挂载时直接调用/api；Demo网络守卫会拦截，页面没有完整独立Fixture分流 | NOT_IMPLEMENTED | 增加Studio DemoFixture/Repository/Session状态；保持网络守卫；Live只走真实API | Demo全旅程零/api/**；退出清理；Live无数据不回退Demo |


##### 11.5.10 Studio施工批次、准出与禁止项

**建议内部施工顺序（不新增STC编号）：**
1. S-01舞台骨架与全局Host唯一接入：先替换三栏主体，建立五个阶段舞台和ProjectMaterialDrawer。
2. S-02 U0—U4决策投影：将现有Project/Task/Plan/WorkRevision状态映射为可确认、拒绝、回退和HOLD。
3. S-03 M5对象/来源/资产显示：保持现有Repository和D/L/G，不重建业务链。
4. S-04作品编辑、Revision/CAS与交付预检：先确认当前Route真实请求字段，再实施UI调用和错误状态。
5. Demo/Live分流与回归：Demo零/api/**，Live使用现有授权API；两种模式分别验收。
6. 受影响的HOME/EXP/Studio全局壳回归；C-04完整端到端留给STC-05。

**Studio准出：**
- R4中心舞台、五阶段、U0—U4、项目抽屉和全局MoHen体验逐项通过；
- M5 Project/ResearchTask/Event/Asset/Plan/WorkRevision/Submission真源无损；
- Demo全旅程可操作、可刷新/恢复/退出且零Live API/DB写入；
- Live所有对象按真实Owner/Project/Revision/rights/qualification校验；未获授权Runtime/Schema/RLS保持HOLD；
- CAS、幂等、并发、权限、异常、响应式、键盘和受影响回归证据齐备。

**禁止：** 不保留旧三栏作为默认主体；不创建第二Project/WorkRevision/PublishedPointer/Delegation/ExecutionReceipt；不把五阶段等同D/L/G；不把U4当作Admin/Gate/发布通过；不关闭Demo网络守卫；不把Studio adapter注册当作Live Runtime接线。

**本批工程事实回填（2026-12-06，`MAB-STC-03-EXECUTE-01`）：**
- 旧三栏主体（`.studio__body` ＋ `.studio__col--chat/--research/--work` 并列）已移除，改为 `.studio__head`＋`.studio__journey`（`role=tablist`，五项 `role=tab`）＋`.studio__stage-root`（`role=tabpanel`，同一时刻仅一个 `.studio__stage-panel`，带 `data-stage` 0—4）＋`.studio__stage-foot`＋`.studio__material-drawer`（`role=dialog`，四类：来源资料／证据追溯／13类知识资产／导演方案）。
- 阶段分场：0 委托（委托回执＋标题输入）／1 研究（五节点＋材料＋缺口＋来源候选＋D00—D05 生产）／2 认识（A/B 导演方案与比较、采纳/取消）／3 创作（预览＋五个作品面板＋画面候选）／4 交付（精确 work/revision 快照＋权利资格说明＋提交审核＋回执）。默认跟随 `deriveActiveStage`；用户点选后由用户决定；切换阶段不清空 Project/WorkRevision，且不构成任何 U 门确认。
- 13 类知识资产在该工作面尚无只读投影，抽屉内如实声明未接入、不以研究材料冒充实物资产（仍属 §11.5.9 STC03-S04 未闭合项）。
- adapter `getContext()` 现输出 project typedRef、精确 `work_revision` typedRef（含 revision）、当前阶段为 `scope`；`getAllowedActions` 仍为空（原核验时点；按§13.6.1补接）。
- 仍未施工：S-02 全 U 门事件闭环与持久化、S-04 历史正文读取/diff/restore、S-06 请求合同扩展、S-10 Studio Demo Fixture 与 `/api/**` 零调用分流。


### 3.4 Admin治理工作面（A-01—A-04）
#### 3.5 Admin治理工作面（A-01—A-04）

##### Admin总体原则

严格继承PDW-04八工作区、四类主队列和六条治理路径。Admin负责治理任务的聚合、分派、复核、审计和发布操作呈现；不复制Studio生产链，不成为第二知识资产真源，不代替独立Reviewer或专业Gate。

##### A-01｜八工作区、四队列导航组织

- **Mapping/分类：** A-01；`UI_ONLY + REPLACE`，仅替换九入口导航组织。
- **当前证据（V1.8按当前main复核）：** AdminWorkbench已使用ADMIN_WORKSPACES呈现八工作区，LEGACY_ADMIN_ENTRIES保留九项历史入口映射；四队列配置存在但只有独立Reviewer作品审核路径部分接入。详见§11.6.1、§11.6.6、§11.6.11。
- **目标行为：** 八工作区/四类主队列作为签收信息架构；六条治理路径按PDW-04合同组织。
- **施工处理：** KEEP已存在的八工作区导航；REPLACE/补全各区内容、四队列首屏、任务详情和治理交互；KEEP已有业务API、Operator入口和分散治理服务。九项旧入口按legacy映射归位，不能静默删除其业务功能。
- **验收：** 八工作区/四队列均有可追溯对象；旧入口功能不丢失；无重复治理真源；角色不匹配时服务端拒绝。

##### A-02｜GovernanceTask、QualityReport、ImpactAssessment与Audit索引

- **Mapping/最终裁决：** A-02；`NEW_ENGINEERING + ADD`；H-13。
- **设计来源：** R4 Admin八工作区；Admin规范V1.1 §9.1—§9.5。
- **专业合同：** API §10.5、SECURITY §12.3、KALC §20、PERSISTENCE §6.3。
- **当前工程事实：** Admin治理Route分散；未证明统一GovernanceTask/CheckRun/QualityReport/ImpactAssessment/Audit索引服务；publication相关表RLS关闭。
- **施工处理：** ADD只读聚合/治理对象索引；KEEP作品审核、资格记录、发布记录、资产生命周期和分域审计原真源；不复制Receipt、不创建第二Gate或治理真源。
- **数据/API/事件/权限：** GovernanceTask引用原对象ID/Revision；CheckRun/QualityReport引用实际测试证据；ReviewerDecision引用独立Reviewer主体；OwnerReleaseConfirmation仅在Owner保留事项触发时独立记录Owner决定；AssetReviewDecision、ImpactAssessment及AuditEvent各自保留语义；队列为可重建投影，审计追加不可覆盖。
- **依赖/责任：** Admin/Governance Owner、Security/API/Persistence、各业务对象Owner；依赖H-01独立资格和H-09表级安全。
- **验收/回归：** 原始对象可追溯；对象Revision变化时报告失效/需重评；重复动作幂等；并发决策拒绝覆盖；Operator不能代签Gate；跨角色正反授权测试。
- **失败/恢复/回滚：** 原始证据缺失显示待补证而非PASS；投影可由原始事件重建；回滚只撤销聚合投影，不删除/覆盖原决策审计。
- **HOLD/DEFER：** H-13未关闭前不创建治理真源或声称治理聚合已实现。
- **专业授权门：** 不新增表、Route、RLS或权限；须Admin/API/Security/Persistence授权。
- **本批回填（2026-12-10）：** 治理对象与动作账本已落成真实表（`control.quality_rules`／`approved_machine_checks`／`escalation_rules`／`check_runs`／`governance_actions`），审计三索引（跨域统一审计／质检报告聚合／迁移账本）已落地，动作只追加账本、不改源对象状态；队列仍为可重建投影，未建治理真源。工作区 `hold→partial`，H-13 仍挂；`check_runs` 尚无真实生产写入方，机审口径未签发。生产迁移已应用、线上实测通过（`LIVE_PRODUCTION_VERIFIED`）。

##### A-03｜Owner责任、独立Reviewer与Gate分离

- **Mapping/最终裁决：** A-03；`HOLD + KEEP`；H-01。
- **设计来源：** R4 Admin；Admin规范V1.1 §3—§6/§9；M5发布与Gate合同。
- **专业合同：** SECURITY §12.3、KALC、API、H1/H2/H3。
- **历史工程事实（B1核验快照）：** Operator校验与部分正式发布链存在；当前独立低权Reviewer及独立Gate实际签发闭环未获证明；当时记录10张业务表RLS关闭。2026-12-11为11张，现状按H-09，见§13.5。
- **施工处理：** KEEP现有Owner责任、Operator治理路径、ReviewerDecision/OwnerReleaseConfirmation/专业Gate分离原则；不以一个status或同一身份合并三种决定。
- **数据/API/事件/权限：** ReviewerDecision由独立Reviewer主体产生；OwnerReleaseConfirmation仅在Owner保留事项触发时记录Owner决定；G0—G5由独立Gate按资格合同签发。Owner=Creator仍按Creator规则处理，不取得自审资格，也不因Owner身份自动触发发布终签。
- **依赖/责任：** M5 Gate/Reviewer Owner、Security/DB、Admin Owner；依赖独立身份、资格、审计和RLS。
- **验收/回归：** Creator/Operator自审拒绝；独立Reviewer可审且撤权/过期后拒绝；资格与精确WorkRevision绑定；每次签发可审计；适用Owner保留决定与Gate分开验证。
- **失败/恢复/回滚：** 独立资格不可用时停止正式发布；恢复必须重新核资格；回滚关闭发布入口但保留既有审计，不复活已撤资格。
- **HOLD/DEFER：** H-01/H-09保持HOLD。
- **专业授权门：** 不启用Reviewer/Gate，不改权限/RLS；必须单独专业授权和真实非生产验证。

##### A-04｜User Level、Membership、Grant、Invite与账户生命周期

- **Mapping/最终裁决：** A-04；`NEW_ENGINEERING + ADD`；H-13/H-14。
- **设计来源：** R4账户/治理呈现；Personal Space规范V1.1 §5/§8.4；Owner于2026-12-02正式批准的B0.2回执。
- **专业合同：** SECURITY §12.1—§12.3、API §10.2、PERSISTENCE §6.1、EXPERIENCE。
- **当前工程事实：** Session/User部分存在；ProductLevel、Membership、GovernanceGrant、PersonalDataGrant及Invite领域服务未证明完整实现。
- **施工处理：** ADD缺失领域服务；KEEP现有认证Session；不把账户、产品等级、Membership、治理授权和个人数据授权混为一体。
- **数据/API/事件/权限：** ProductLevel仅为`reader`/`explorer`/`creator`无层号枚举；U-006施工图样例修正为`product_level=creator`、展示Creator。R4 HTML中的`U-006.level = "L2 · 创作者"`及L1/L2/L3演示控件属于签收原型样例不一致，B3只校正本施工图的目标数据映射，不修改PDW签收R4。Membership绑定Project；GovernanceGrant与PersonalDataGrant分离；Invite未接受前不授予权限。
- **依赖/责任：** Identity/Security Owner、Personal Space Owner、API/Persistence。
- **验收/回归：** Reader/Explorer/Creator不与知识层L0—L8重号；等级不产生权限；无ACTIVE Membership拒绝Project访问；Grant范围外/过期/撤回拒绝；Invite接受前拒绝；U-006样例与Owner裁决一致。
- **失败/恢复/回滚：** 状态不确定默认不授予；账户停用/撤权后下一请求拒绝；恢复需重新核验主体与授权；回滚不复活旧Grant。
- **HOLD/DEFER：** H-14及H-09保持；U-006样例语义已按Owner批准纠正，不再作为未决Owner事项。
- **专业授权门：** 不新增表/API、不改身份权限/RLS；须Security/API/Persistence和阶段C批次授权。
- **本批回填（2026-12-10）：** Membership／GovernanceGrant／AccessRequest／Invite／AccessEvent 已落成真实表与 definer 函数，核验（运营）与决定（Owner，按 `OWNER_EMAIL`）分离、批准即落地 `project_memberships`、撤权／到期处置／邀请接受均写追加式审计；用户侧「项目与平台权限」已上线可提交申请与接受邀请（只建行、不授权）。H-14／H-09 仍保持；PersonalDataGrant 三项语义仍待 Owner 签认。

##### 11.6 Admin｜治理工作台

**屏幕装配**

- 顶部治理总览：待处理、风险、资格、近期决策和系统状态。
- 主体首屏显示四类队列，而非只显示侧边栏目录。
- 八个工作区作为治理对象的导航，不替代队列和任务详情。
- 选中任务后显示对象身份、WorkRevision/来源证据、当前状态、权限依据、历史决策和可执行动作。
- 决策区显示当前操作者身份、权限、影响范围、理由、证据和确认。
- 审计时间线显示不可变决策和事件，不以静态数字冒充审计记录。

**四类队列的Live数据源**

| 队列 | 当前数据源 | 业务含义 | 当前生产情况 |
|---|---|---|---|
| Agent自动处理 | public.research_tasks、control.production_runs、studio.delegations及执行状态 | 可由既有自动流程处理的任务 | 需由统一投影服务装配 |
| Owner决策 | control.owner_reviews、control.work_publication_decisions中明确要求Owner决定的事项 | 必须由Owner作出产品/治理决定 | owner_reviews当前0行；空队列应真实显示为空 |
| 独立专业审核 | control.gate_candidates、control.gate_reviewer_bindings、control.gate_audits、control.qualification_current | 专业资格与Gate判断 | 现有/api/governance/gates/pending仅覆盖其中部分路径 |
| 风险例外 | control.invalidation_events及被阻断/撤销的生产、资格和发布对象 | 风险、撤销、失效和异常处置 | 需统一投影，不能用静态HOLD卡片代替 |

**八工作区与决策身份**

- 八工作区继承PDW-04签收结果；四队列是跨工作区任务路由，不得把队列当成八个工作区的替代。
- 六种决策身份/角色按现行权限合同执行；Owner、独立Reviewer、Gate Authority、Operator、Agent、系统执行身份不得混淆。
- Agent可预检、汇总和提出建议；不能伪造Reviewer结论或代替Owner决策。
- 当前AdminWorkbench.tsx的四队列配置中，独立审核路径接入现有业务接口，其余队列仍有静态/HOLD呈现；不能认定四队列真实闭环已完成。



##### 11.6.1 Admin施工输入权威、最小读取路线与基线身份

- R4整合HTML：tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html；Blob SHA 0102249b419409ee6696347db81ce9527b0e9435。核对DOM #adminWorkspace、八工作区导航、四队列、治理任务详情、决策面板、审计时间线、六条路径及其JS交互。
- PDW-04正式入口：tasks/implementation/PDW/PDW-04_Admin完整治理工作面设计正式入口_V0.1.md；Blob SHA 841610e20373b23a7762ec84bdbd3e26e6ea4a0e；正式关闭状态CLOSED / DESIGN_COMPLETE / HANDOFF_READY / SELF_CHECK_PASS / OWNER_APPROVED / IMPLEMENTATION_NOT_STARTED。读取§13、§16—§21，尤其§18.2—§18.6、§20.1—§20.3、§21.1—§21.3。
- PDW-04唯一R5原型：tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-04_Admin_R5_V0.1.html；Blob SHA 1479f99adb2ef4eb880804d30a13a026b1b309c5。R4整合HTML是全平台屏幕基线，R5是Admin专项最终交付来源。
- PDW-04 R6映射报告：tasks/implementation/PDW/PDW-04_R6_Admin设计工程映射与技术差距审查报告_V0.1.md；当前Blob SHA 476cb6151c5ac6b70b58ee8d200ac416737d7804。R6核验HEAD为ad5d18dd96e707c019390de99d26c67760a709ed，属于历史代码快照；其“旧九入口”结论不得替代本轮当前main代码事实。R7最终关闭回执见PDW-04正式入口§21.1—§21.3。
- Admin设计符合性审计：`tasks/results/MAB/attachments/MAB-STC-03-ADMIN-DESIGN-CONFORMANCE-AUDIT_20261210_V1.0.md`，Blob SHA `23d3190ead3257893d1b7f6e7cb9e67863eee9b5`；结论`DESIGN_CONFORMANCE_FAIL / SCREEN_LEVEL_CONSTRUCTION_SUPPLEMENT_REQUIRED`。
- Admin屏幕级施工图补充：`tasks/results/MAB/attachments/MAB-STC-03-ADMIN-SCREEN-LEVEL-CONSTRUCTION-SUPPLEMENT_20261210_V1.0.md`，Blob SHA `adf2b93171b418bdfec640851cbcc23637a21012`；作为本节§11.6.13受控增量，逐屏约束八工作区、导航、模块层级、状态、响应式和ADM-V01—V13验收。
- PDW-00全局Host/状态/Context合同同§11.5.1；Admin不适用Studio/EXP/WATCH双组件设计，不创建Admin专属Agent。
- 专业合同：本册§3.5 A-01—A-04、§12、§13.3—§13.9；MHKA-03—05、API_TOOL、PERSISTENCE_BINDING、SECURITY_ACCESS、KALC、AGENT及M5发布/Gate/身份合同。


##### 11.6.2 R4 Admin屏幕结构、八工作区与四队列

**R4首屏与层级：**
1. 治理总览：待处理、风险、资格、近期决策和系统状态；指标必须有真实来源和时间，不得用静态数字冒充实时。
2. 四类唯一主队列：Agent自动处理、Owner待决策、独立审核/专业Gate、异常与风险处理。队列是跨工作区任务入口，不是第五种工作区。
3. 八工作区：治理总览、待治理工作、作品治理、知识资产治理、用户与权限治理、质控与治理规则、治理记录、平台运行。
4. 任务详情：选中任务后展示精确对象ID/Revision、来源证据、当前状态、权限依据、历史决策、可执行动作和失败/恢复条件。
5. 决策面板：展示当前Actor身份/角色、授权范围、影响对象、理由、证据、expectedVersion及明确确认；无权动作不可呈现为可执行。
6. 审计时间线：追加展示真实事件/决策，关联原始Receipt/Audit对象；不能用可编辑备注或静态活动列表冒充不可变审计。

**四队列唯一归属：**

| primary_queue | 真实数据来源 | 任务进入条件 | 允许动作边界 |
|---|---|---|---|
| agent | control.production_runs、public.research_tasks、studio.delegations、studio.execution_controls/events | 存在可由既有确定性自动流程继续处理的活动任务 | Agent仅执行已授权白名单；阻塞/超时/失败必须转风险或等待Owner，不能自动作产品决定 |
| owner | control.owner_reviews、control.work_publication_decisions中明确要求Owner决定的记录 | 需要Owner作产品/治理责任决定 | Owner确认/拒绝/退回；不能代替Reviewer/Gate资格签发 |
| independent | control.gate_candidates、control.gate_reviewer_bindings、control.gate_audits、control.qualification_current | 需要独立Reviewer或专业Gate主体签核 | Reviewer/Gate按各自权限签发；Operator/Owner/Agent不得代签 |
| risk | control.invalidation_events及被阻断/撤销的生产、资格、权利和发布对象 | 出现撤销、失效、冲突、未知结果或安全异常 | 先阻断并展示影响；修复后按原业务服务重验，不得自动恢复资格 |

每条活动GovernanceTask只能有一个primary_queue；协作者是责任分派，不是第五队列。队列聚合是只读投影，必须引用原始表主键、版本和事件，不复制决定真源。Owner待决策源control.owner_reviews当前0行，Live队列必须真实为空；不得用Demo Fixture填充Live队列。


##### 11.6.3 Admin治理任务、队列状态与决策动作合同

**统一任务投影最小字段（目标读模型，不代表当前已实现）：**
- task_id、primary_queue、task_type、source_ref、source_revision_ref、project_ref/work_ref、current_state、state_version；
- actor_ref/owner_ref、required_role、grant/permission refs、evidence_refs、rights/qualification refs；
- created_at、updated_at、due_at、latest_event_ref、reason_code、allowed_actions；
- action请求必须包含action、reason、evidenceRefs、expectedVersion、idempotencyKey；Actor必须由服务端Session派生，不能接受客户端自报角色。

**状态轴必须分开：**
- 对象业务状态（ResearchTask/Work/Asset/Publication等）；
- 机器检查状态（CheckRun/QualityReport）；
- 人工决定状态（OwnerDecision/ReviewerDecision/AssetReviewDecision）；
- 专业资格状态（G0—G5/Qualification）；
- 权利状态（Rights/Scope/Expiry/Revocation）；
- 队列路由状态（primary_queue/迁移事件）。
不得用一个GovernanceTask.status覆盖以上多轴。

**队列/任务交互：**
1. 首屏队列显示真实计数、筛选、优先级/期限、任务摘要和数据更新时间。
2. 选中项打开详情，不丢失当前队列筛选和返回位置。
3. 详情显示原始对象及精确Revision；来源/证据可回查；机器建议与人工决定明确区分。
4. 操作前服务端重验身份、角色、对象归属、版本、资格、权利、Grant及当前状态。
5. 操作成功返回decisionRef/auditRef/新状态；失败返回可解释错误码和当前版本，不由前端推断成功。
6. 同一幂等键重放返回原结果；expectedVersion冲突返回409；不可逆动作需再次确认。
7. 队列迁移必须有迁移事件；源对象状态和原始审计不得被投影覆盖。

B3 §13.3目标只读路由为GET /api/admin/governance/queues、GET /api/admin/governance/tasks/{taskId}；动作目标路由为POST /api/admin/governance/tasks/{taskId}/actions。当前main尚未发现这三条统一GovernanceTask服务；它们是未来目标合同，不得在本次文档任务中创建Route或数据库对象。实际代码施工时先核对是否已有等价服务，避免重复建设。


##### 11.6.4 六条治理路径与当前状态

| 路径 | 必须完整表达的对象链/责任 | 当前main判定 | STC-03施工要求 |
|---|---|---|---|
| P1 Studio提交→机器预检→适用Reviewer/专业Gate→获授权Operator发布→WATCH | 精确WorkRevision→SubmissionSnapshot→适用ReviewerDecision/专业Gate→Operator发布→PublishedPointer；仅在有效政策明确保留Owner决定时增加对应OwnerDecision引用 | PARTIAL | Owner身份不构成所有作品发布的普遍终签前置条件；OwnerReleaseConfirmation仅在明确保留事项触发，独立服务未证实；C-04 WATCH端到端归STC-05 |
| P2 Reviewer退回/拒绝→Studio新Revision→新快照/复审 | 原Revision、Reviewer决定/理由、新Revision、CAS、重新提交 | LIVE（既有业务链） | 保留当前待修改/拒绝和Studio重新提交路径；每次均绑定精确Revision |
| P3 资产治理→来源/权利/依赖预检→资产审核→专业Gate | AssetRevision、Source/Evidence、Rights、AssetReviewDecision、Archive、Gate | HOLD | 当前Inspector不等于资产审核/存档决定；未获授权不新增领域服务 |
| P4 资产/来源/权利变化→影响分析→受影响作品复核 | AssetRevision变化、ImpactAssessment、受影响WorkRevision、Owner复核 | HOLD | 不以backlink/UseEvent片段冒充完整影响闭包；不自动下架作品 |
| P5 用户/项目权限请求→Owner授权→Membership/Grant/Invite→审计/撤权 | Principal/Account/Project/Membership/GovernanceGrant/Invite/Session | HOLD | 当前账号启停/角色管理不等于完整Membership/Grant/Invite生命周期 |
| P6 对象/任务/审计进入→精确版本/事件→主体/授权/决定/前后状态 | 原始业务记录、Receipt、GateAudit、Decision、AuditEvent索引 | HOLD | 分域审计存在；统一跨域AuditEvent索引未证实，不得伪造时间线 |

六条路径中的项目Owner、管理岗位/Operator、内容使用者/Creator、Reviewer、Gate Authority、Agent、系统执行身份必须区分。Owner是项目归属/保留治理身份，不是每次发布/撤回的默认执行者；管理人员按Owner授予的具体权限执行。Agent不得代替Owner明确保留的决定、Reviewer或Gate。作者不得自审。

**连续普通审批节点去重：** 仅按SECURITY_ACCESS_CONTRACT §14.3.1识别同一AccountRef的连续普通审批节点；不得跨越Reviewer/Gate/Owner保留决定/双人控制节点。最高适用节点必须通过当前Grant校验，低级节点被跳过不代表其独立批准；高节点Grant不足时保持PENDING_AUTHORITY/HOLD，不得降级冒充完成。


##### 11.6.5 Admin数据对象、权限角色与既有API

**必须复用的业务真源：**
- 作品与发布：publication.works、publication.work_revisions、publication.submission_snapshots、publication.editorial_decisions、publication.published_pointers、publication.withdrawals及formal-publication-chain。
- 专业资格：control.gate_candidates、control.gate_reviewer_bindings、control.gate_audits、control.qualification_current、control.invalidation_events及gate-review。
- 自动生产：control.production_runs、public.research_tasks/research_events、studio.delegations、studio.execution_controls/events、studio.execution_receipts。
- 知识资产：studio.asset_heads、asset_revisions、asset_links、use_events及现有reference/rights投影。
- Owner决策：control.owner_reviews、control.work_publication_decisions；Owner Release Confirmation独立记录当前未证实。
- 用户身份：现有public.users、Session、ACL与会话撤销；Project Membership、治理Grant、Invite完整生命周期未证实。

**角色和决定分离：**

| 主体 | 允许责任 | 不得承担 |
|---|---|---|
| 内容使用者/Creator | 研究、认识、浏览、创作、提交精确WorkRevision、回应退回 | 不因内容活动自动获得管理权；不得自审自签或签发Gate |
| Project Owner | 项目归属、项目级保留治理决定、管理岗位/Grant授予调整撤回 | 不必亲自执行日常审核/发布/撤回；不得冒充独立Reviewer/Gate |
| Reviewer | 独立审核知识引用与媒体权利，提交ReviewerDecision | 执行Operator发布；由Owner/Operator代签 |
| Gate Authority | 按G0—G5专业合同签发资格/撤销 | 由Agent或普通Operator代签 |
| 管理人员/Operator | 仅在Owner授予的项目/对象/动作范围内执行账户管理、内容审核、发布/撤回、运营和审计 | 不得自我提升/未授权转授；不得代签Reviewer/Gate/Owner明确保留决定；不取得项目所有权 |
| Agent | 预检、汇总、提出建议、执行已授权白名单动作 | 任何人工决定或资格签发 |
| System/Runner | 按已授权生产/执行合同运行并产出Receipt | 改写用户/专业主体决定 |

**治理身份与责任链的工程约束：** 上述角色标签仅用于表达责任类别，不是权限凭据。每个操作在服务端必须验证真实Session/Principal、ACTIVE Membership（如适用）、有效GovernanceGrant或Credential、精确对象/修订、动作、用途和期限。Admin审计视图应分别展示requester、approver/grantor、executor及accountable human；Agent/Runner执行时须显示其受托工具身份和授权来源，不得呈现为自主审批人。申请、决定、Grant/Credential正式记录、执行和回读生效分别记录；缺少指定审批人、授权链断裂、作者自审、利益冲突或审计失败时阻断对应动作。

**审批链详情与Admin呈现要求：** Admin任务详情必须同时呈现原始审批链、连续同账户节点识别结果、实际审批节点、被跳过节点及逐项原因、所依据的最高节点Grant/版本和当前阻断状态。独立Reviewer、专业Gate、Owner保留决定和双人控制须以独立节点/决定展示，不得隐藏在“已合并”折叠项中。前端只呈现服务端计算结果，不自行按岗位标签去重；Agent只提示和路由，不显示为审批人。API响应和审计字段按API_TOOL_CONTRACT §10.5.1执行。

**当前已存在的Admin API：**
- GET /api/works/submitted：Operator认证；读取待审核作品。
- GET /api/works/decided：Operator认证；读取已有编辑裁决作品。
- GET /api/governance/gates/pending：Reviewer认证；读取独立审核队列。
- POST /api/governance/gates/decisions：Reviewer认证；提交精确work_id/revision_id及决定。
- GET /api/admin/users：Operator认证；读取账户、角色、状态。
- GET/POST /api/admin/publications：Operator认证；读取已发布作品/显式执行到期发布或发布操作。
- POST /api/admin/publications/{id}/unpublish：Operator认证；下架。
- POST /api/works/{id}/publish：Operator认证；调用既有publishWork资格门。
- POST /api/admin/users/{id}/status：既有账号状态管理路径。
这些接口是分散业务服务，不等于统一GovernanceTask服务。当前浏览器不能直接访问service_role/postgres；每个Route必须使用现有服务端Session/Reviewer/Operator校验。

**关键缺失对象不得冒充已实现：**
- GovernanceTask/primary_queue/迁移账本；
- OwnerReleaseConfirmation；
- AssetReviewDecision与Archive决定；
- ImpactAssessment完整影响闭包；
- CheckRun/QualityReport统一读模型；
- Project Membership/GovernanceGrant/Invite完整生命周期；
- 跨域AuditEvent索引。
新增表/Route/Schema/RLS/GRANT不属于本次施工图补全的实现动作，未来必须依专业合同和单独授权执行。


##### 11.6.6 Admin当前main代码事实与工程差距

| 工程对象 | 当前路径 | Blob SHA | 当前事实 |
|---|---|---|---|
| 页面入口 | apps/web/app/admin/page.tsx | b182ab4bc141d9d40acfdd10af54fcd32888fd88 | 服务端读取ProductionRelationSummary；附带来源健康入口 |
| 主工作台 | apps/web/app/admin/AdminWorkbench.tsx | 4ffde704ffc9ffab086801ad43a83b2149e4b8c0 | 已有八工作区导航、登录、作品/Reviewer/发布/用户部分交互；队列与内容深度不足 |
| Admin样式 | apps/web/app/admin.css | d01c90d06e739f1fb41d48ca604cd8b9e190bc0e | 本地横向导航、面板网格和响应式样式存在；不等于R4详情/决策/审计完整体验 |
| 工作区/队列/路径配置 | apps/web/lib/admin-workspaces.ts | 5ff6d6ce85aa82ff6212153fc73772ddafaae455 | 已有八工作区、九项旧入口映射、四队列配置、六路径状态、六类决策身份 |
| 资产Inspector | apps/web/app/admin/KnowledgeAssetInspector.tsx | dbfa76f0589dff5d9e8bbdd07e584744b6b81464 | 可读取Studio私有知识资产；不具备完整AssetReviewDecision/ImpactAssessment闭环 |
| 平台就绪面板 | apps/web/app/admin/ExecutionReadiness.tsx | c09366b95b60871805990ea77cbf6d7d003c8019 | 是配置/执行就绪检查，不是完整平台健康探活和治理任务系统 |
| 读模型 | apps/web/lib/read-model-bridge.ts | 1243e3f470ae554ac763a814b4bc83e4e3f30ee3 | 页面读取摘要，不等于四队列/治理对象统一投影 |
| 全局Host适配 | AdminWorkbench.tsx + adapter-contract.ts | 4ffde704ffc9ffab086801ad43a83b2149e4b8c0；ce44489c8cf898854dec5f3aa50a9ffb6a21dd31 | Admin adapter当前typedObjectRefs为空、allowedActions为空、task订阅为空 |

**八工作区状态纠偏：** 当前main已通过ADMIN_WORKSPACES配置和AdminWorkbench导航呈现八工作区；LEGACY_ADMIN_ENTRIES保留九个历史入口映射。旧PDW-04 R6报告核验的是更早main HEAD（ad5d18dd...），其中“生产Admin仍为九入口”不得继续作为当前代码事实。当前八工作区导航存在不等于八个工作区内容已按R4实现。

**四队列真实状态：** 当前GOVERNANCE_QUEUES有四项配置；Agent/Owner/Risk均live=false并标H-13；Independent为live=true，但仅覆盖既有Reviewer作品审核路径，不能代表完整专业Gate和统一队列投影。AdminWorkbench仍按配置渲染静态队列/状态，不存在已验证的四队列真实聚合服务。

**具体差距：**
1. 治理总览：摘要读取存在；R4所需待办/风险/资格/近期决策指标尚未形成统一可追溯数据。
2. 待治理工作：分散列表存在；缺统一任务详情、primary_queue迁移、事件和可执行动作投影。
3. 作品治理：投稿、Reviewer决定、发布/下架已存在；Owner Release Confirmation独立记录未证实，任务详情和决策时间线不完整。
4. 知识资产治理：私有资产Inspector存在；图片素材台账与13类Studio资产须区分；缺AssetReviewDecision、Archive、ImpactAssessment。
5. 用户与权限治理：账户、角色和状态操作存在；Membership/Grant/Invite全生命周期未证实。
6. 质控与治理规则：当前工作区标H-13；Finding/Gate数据分散，缺CheckRun/QualityReport聚合。
7. 治理记录：当前工作区标H-13；原始业务记录存在，缺跨域AuditEvent索引和按对象Revision回查。
8. 平台运行：ExecutionReadiness存在；不得把配置清单显示成服务实时健康或自动修复结果。
9. 全局MoHen：Host唯一存在；Admin adapter未传选中任务/对象，动作和真实任务订阅未接通；Live保持HOLD。


##### 11.6.7 Admin与唯一MoHen Host协作合同

- Admin使用全局唯一MohenHost；不建立Admin专属Agent、局部常驻聊天或第二套治理决策助手。
- Admin adapter在用户选中治理任务后，最小传递taskRef、source object/revision refs、primary_queue、当前工作区、当前操作者的服务端身份引用（不得传明文敏感凭据）和returnAnchor；当前代码typedObjectRefs为空，必须在Demo层先实现可验证情境。
- Agent可以总结对象/版本/证据、提示缺口/风险、建议下一步；不得自动批准Owner决策、ReviewerDecision、Gate、资产审核、发布或权限Grant。
- 所有Agent建议必须明确区分建议与真实业务状态；用户确认前不得执行不可逆动作。Host按§13.6.1接入，未实际发生的任务或回执不得显示。
- Demo模式用DemoSession和DemoMohenAdapter；Demo网络守卫持续开启，Admin Demo不得调用任何真实治理/发布/用户管理API。


##### 11.6.8 Admin数据安全、RLS/GRANT与Live HOLD

**当前安全基线（2026-12-11生产只读核验；与§13.5一致）：**
- 历史快照（现状见H-09）记录11张非public业务表RLS关闭：control.artifact_content_columns、control.consumption_blocks、publication.editorial_decisions、publication.publication_schedules、publication.publication_snapshots、publication.withdrawals、studio.director_plans、studio.execution_control_events、studio.execution_controls、studio.submission_snapshots、studio.work_revisions。9张有Policy定义但RLS关闭；control.consumption_blocks与publication.publication_schedules无Policy。
- 上述11张表对anon/authenticated均无Schema USAGE和直接表级CRUD权限；RLS关闭仍是纵深防御缺口，不能宣称安全已解决。
- public.explore_sessions与public.watch_sessions RLS开启但0 Policy，同时anon/authenticated有表级CRUD GRANT；无Policy时普通角色行访问默认拒绝，但权限配置仍需修正。
- identity 7表、personal 12表RLS开启并有相应策略；service_role/postgres具有BYPASSRLS，不得作为浏览器或普通请求通道。
- Owner、Reviewer、Gate Authority、Operator必须使用服务端派生身份并逐请求检查对象/Revision/权限；角色名或UI隐藏不构成授权。

**本任务边界：** 只将上述问题准确写入施工合同与HOLD，不执行RLS启用、Policy/GRANT变更、Schema/Migration、Supabase写入、Storage、Runtime或部署。未来Live施工必须按P1-01/SECURITY/API/PERSISTENCE逐表授权；启用RLS前先收窄策略，不得“先开RLS后补策略”。没有真实数据库负向权限测试一律NOT_VERIFIED。


##### 11.6.9 Admin异常、响应式与可访问性合同

| 场景 | 必须显示 | 恢复/禁止 |
|---|---|---|
| 队列真实为空 | EMPTY及数据更新时间 | 不填Demo，不显示虚构待办 |
| 队列服务未接入 | NOT_CONNECTED/HOLD及责任门 | 不以静态卡片伪装Live |
| 无权限/角色变化 | FORBIDDEN/SESSION_CHANGED | 清除敏感详情，重新读取Session |
| 对象Revision变化 | VERSION_CONFLICT及当前Revision | 不覆盖旧决策；重新加载并由有权主体决定 |
| 证据/资格缺失 | UNKNOWN/HOLD及缺口 | 不把Owner确认当作Gate通过 |
| 决策提交超时/未知 | UNKNOWN_PENDING_RECONCILIATION | 先按幂等键/原始回执对账，不重复不可逆动作 |
| 资产/权利撤销 | REVOKED/INVALIDATED及受影响对象 | 阻断新消费；影响分析服务未接入前不得自动修复 |
| 平台检查失败 | CONFIGURATION_HOLD/ERROR | 不显示“健康”或自动修复成功 |

响应式与可访问性：
- 桌面首屏显示治理总览、四队列和主要任务详情；八工作区导航不能挤掉任务主体。
- 平板/手机使用横向工作区导航和单列任务详情；决策面板可折叠；关键身份、对象Revision、风险和确认按钮始终可见。
- 队列/任务详情切换需保留筛选和返回位置；抽屉/模态支持Escape、焦点进入/返回、键盘导航、可见焦点和读屏语义。
- 不得只用颜色区分PASS/HOLD/风险；必须有文字状态和原因。
- 本轮未执行真实浏览器/键盘/读屏/触屏运行验收，未来施工批次必须实测并保留证据。


##### 11.6.10 Admin与跨工作面连接责任

- STC-03完成Admin自身八工作区、四队列Demo体验和已授权Live分散业务服务的安全重组；不把STC-03文档补全视为治理服务已实现。
- C-04 Studio→Admin→WATCH由STC-05端到端负责。STC-03只提供Studio精确提交源、Admin真实决策引用与PublishedPointer相关既有服务；WATCH消费、撤权后不可访问和跨面端到端由STC-05验收。
- C-01 HOME→EXP归STC-02；C-02 HOME→WATCH、C-03 EXP↔WATCH、C-04 Studio→Admin→WATCH、C-05 WATCH↔Personal均由STC-05负责端到端；C-06唯一Host基础归STC-01，工作面适配随本批次接入。
- 不因STC-02本地施工已启动而改变STC-03准入条件；PLAN规定STC-02/03/04在STC-01通过后可按自身依赖并行。STC-02未完成不阻断STC-03自身施工图和不依赖STC-02的Studio/Admin能力；任何具体跨面引用未就绪时标记DEFER/HOLD，不虚构依赖已交付。


##### 11.6.11 Admin真实工程差距与施工矩阵

| ID/Mapping | R4/正式设计要求 | 当前main真实事实 | 判定 | 具体施工要求/工程落点 | 验收证据 |
|---|---|---|---|---|---|
| STC03-A01 / A-01 | 八工作区、四队列、六路径一体化导航与治理首屏 | 八工作区导航已存在；四队列配置存在但三队列静态H-13，独立队列仅部分真实 | PARTIAL | KEEP八工作区导航；完善每区内容和队列入口；九旧入口按legacy映射无损归位 | 八区可达；旧入口功能不丢；四队列真实状态透明 |
| STC03-A02 / A-02 | 四队列真实投影、任务详情、primary_queue和迁移事件 | 四队列只读责任投影、任务详情与部分写动作已接通（2026-12-10）；仍无统一GovernanceTask/primary_queue/迁移事件 | PARTIAL | 依§11.6.3先核对原始表和等价服务；未来经授权新增只读投影/任务服务，不复制真源 | 四队列源表可追溯；Owner空队列真实为空；迁移有事件 |
| STC03-A03 / A-03 | Owner/Reviewer/Gate/Operator责任分离，决策详情与审计 | Reviewer/Operator部分发布链存在；OwnerReleaseConfirmation独立服务和完整Gate闭环未证实 | PARTIAL | 保留既有Reviewer/Operator API；适用Owner保留决定、Gate资格分开；补任务详情/授权/理由/证据 | 角色交叉负向测试；精确Revision决策记录 |
| STC03-A04 / A-02 | 作品治理完整路径P1/P2 | submit/decided/reviewer/publish/unpublish API存在 | PARTIAL | 对齐WorkRevision、SubmissionSnapshot、ReviewerDecision、Owner确认、PublishedPointer，不创建第二正文/发布真源 | P1/P2逐路径；CAS/幂等/权限；发布精确Revision |
| STC03-A05 / A-02 | 知识资产审核、权利、存档和影响分析 | KnowledgeAssetInspector可读取私有资产；缺AssetReviewDecision/Archive/ImpactAssessment | PARTIAL | 保留Inspector；区分13类Studio资产与public.assets图片目录；新增能力须单独授权 | Source/AssetRevision/Rights可回查；无自动下架 |
| STC03-A06 / A-04 | Account/Role/Level与Membership/Grant/Invite分层 | /api/admin/users及状态/角色管理存在；Membership/Grant/Invite/申请/事件已建独立模型并迁出账户角色（2026-12-10） | PARTIAL | 保留Session/Account；未来独立授权模型，不将账户角色等同项目权限 | 跨Owner/Grant范围/过期/撤销/Invite未接受负向测试 |
| STC03-A07 / A-02 | CheckRun/QualityReport/治理规则与Finding聚合 | 治理规则/机审批准/升级规则/CheckRun/治理动作已建通道并接通管理台（2026-12-10）；资产影响复核准入与Finding聚合未接 | PARTIAL | 复用原始Finding/Gate；未来新增只读聚合，绑定对象Revision和实际测试证据 | 报告可回查原始证据；Revision变化触发失效 |
| STC03-A08 / A-02 | 跨域治理记录和不可变审计时间线 | 分域Audit/Receipt存在；跨域四域索引/质检聚合/迁移账本索引已建只读投影（2026-12-10）；统一AuditEvent真源未建 | PARTIAL | 只建索引/投影；每条记录引用原始决定/Receipt，不能覆盖 | Actor、授权、对象Revision、前后状态、原因、时间和关联可追溯 |
| STC03-A09 / A-01 | 平台运行就绪、服务状态、配置/风险 | ExecutionReadiness存在，但不构成实时探活或自动修复 | PARTIAL | 保留配置检查；明确CONFIGURATION/HEALTH/NOT_CONNECTED三态，未接入服务显示HOLD | 无假健康状态；异常和更新时间可追溯 |
| STC03-A10 / C-06 | Admin与全局MoHen协作 | 全局Host存在；Admin adapter没有typed refs/allowed actions/task subscription | PARTIAL | 传递当前选中任务和最小授权上下文；按§13.6.1接Live，禁止代审批 | 唯一Host；Demo可操作；Live无伪造任务 |
| STC03-A11 / Demo/Live | Demo完整模拟八区/四队列/六路径且与Live隔离 | Admin当前主要读取真实API；Demo专属治理Fixture/Repository未证实 | NOT_IMPLEMENTED | 增加独立Admin DemoFixture/Session；保留Demo网络守卫；Live空队列不注入Demo | Demo零/api/**；退出清理；Live只读真实源 |


##### 11.6.12 Admin施工批次、准出与禁止项

**建议内部施工顺序（不新增STC编号）：**
1. 八工作区首屏和导航整理：保持已存在八区导航，先补齐各区职责、内容和返回行为，不再重复做九入口迁移。
2. 四队列Demo Fixture与任务详情：先形成完整可操作体验；Live队列只读当前真实数据，未接入队列保持HOLD/真实空。
3. 作品治理P1/P2：复用现有投稿、Reviewer、发布和下架服务，补齐精确Revision/SubmissionSnapshot/责任确认展示。
4. 知识资产/用户权限/质控/审计：先完成已有能力可视化与清楚HOLD；新增领域服务必须按专业授权门。
5. 全局Host适配和Demo/Live分流：Admin只接入唯一Host，不创建局部Agent。
6. 跨面回归：Studio→Admin源端交付证据由STC-03提供；C-04端到端由STC-05验收。

**Admin准出：**
- 八工作区均有R4对应内容和状态；四队列具备Demo完整体验，Live来源/空态/HOLD准确；
- 六条治理路径逐项标明LIVE/PARTIAL/HOLD并按各自责任主体处理；
- 作品Revision/SubmissionSnapshot/ReviewerDecision/OwnerReleaseConfirmation/Gate/PublishedPointer不混淆；
- 账户/角色/Membership/Grant/Invite边界明确；AssetReviewDecision/ImpactAssessment/CheckRun/QualityReport/AuditEvent缺失项不伪装已实现；
- 唯一Host、Demo零Live API、权限负向测试、响应式/键盘/读屏、CI及受影响回归证据齐备。

**禁止：** 不把八工作区导航存在等同八区体验完成；不把四个配置项等同四个Live队列；不创建第二GovernanceTask/Gate/WorkRevision/PublishedPointer/Receipt真源；不让Agent/Owner/Operator代替Reviewer或专业Gate；不把静态队列/配置清单冒充Live；不修改数据库/RLS/GRANT/Runtime/部署而不具备单独授权。

**本批工程事实回填（2026-12-06，`MAB-STC-03-EXECUTE-01`）：**
- `apps/web/lib/admin-workspaces.ts` 的 `GovernanceQueue` 现同时声明 `state`（`live`/`partial`/`not_connected`）、`sourceTables`（对齐 §11.6.2 四队列唯一归属的真实表）、`entryCondition`、`actionBoundary`；独立审核/专业Gate队列如实为 `partial`（作品 Reviewer 路径已接通，专业 Gate 独立签发 H-01 未闭合）。
- 待治理工作四个队列面板显示状态徽标、真实数据来源表、进入条件、动作边界与页面读取时间；未接入队列继续显示「到门即停」。独立队列新增选中任务的治理任务详情（对象身份、精确 Revision、来源与证据、当前状态、权限依据、expectedVersion）、决策面板（当前操作者、影响对象、理由输入、确认动作）与审计时间线（仅真实提交时间与当前状态）。
- 理由字段不被既有 `POST /api/governance/gates/decisions` 接收，页面如实声明仅本页可见、不写入真源；该缺口仍属 H-13/HOLD，未新增表/Route/RLS/权限。
- 治理总览新增四队列概览，与 §11.6.2「主体首屏显示四类队列」对齐；四队列仍是跨工作区任务入口，不是第五种工作区、也不是第五个 `primary_queue`。
- adapter `getContext()` 现输出当前工作区为 `scope`、选中任务为 `work` typedRef（含 revision）；`getAllowedActions` 仍为空。
- 仍未施工：A-02 统一 GovernanceTask/`primary_queue`/迁移事件投影、A-05/A-07/A-08 的 AssetReviewDecision/CheckRun/AuditEvent、A-06 Membership/Grant/Invite。（A-11 Admin Demo Fixture 与 `/api/**` 零调用分流曾在 STC-03 第二轮实现，已于 2026-12-10 按 `MAB-LIVE-FIRST-01` **撤除**：管理台只保留真实数据路径，不再作为待施工项，也不得据此宣称管理台具备演示能力。）

**本批工程事实回填（2026-12-10，`MAB-STC06-ADMIN-DEMO-RETIRE-01`＋`MAB-STC06-ADMIN-RISK-TIMELINE-01`）：**
- `/admin` 不再接受 `?demo=1`；`AdminWorkbench` 无 `demo` 参数、无演示横幅、无 DemoSession 回读；四队列/知识/质控/治理记录/平台运行的演示投影全部移除，未接通处以一句如实说明代替。`A-11` 原 e2e 用例已改写为「演示入口不存在」的守卫（`?demo=1` 必须仍发真实 `/api/**` 请求）。
- 「治理总览」新增两块**只读**投影并折进既有的一次聚合往返：`control.invalidation_events`（处置状态、BLOCKED 数、未知依赖、最近一次）与 `control.gate_audits` 最近 6 条（门/对象/结果/来源/签发身份/是否当前有效/时间）。不新增表/Route/域服务，不派发重审、不改处置状态，时间序内无签批入口。
- C-04（Admin 已发布 → WATCH 精确修订 → 下架撤回 → 世界移除）原由管理台演示投影驱动，现已 NOT_RUN，须以真实运营会话＋真实已发布作品复证。

**本批工程事实回填（2026-12-10，`MAB-STC06-GATE-QUALIFICATION-CONTENT-BOUND-01`）：**
- 长期资格落地：`control.sign_gate_candidate(p_until => null)` 走长期路径，要求 `receipt.long_term_basis = {basis, re_review_on[]}`；`re_review_on` 只接受五类复审触发项（`content_changed`、`dependency_changed`、`rights_or_scope_changed`、`purpose_or_consumer_changed`、`policy_version_changed`），缺依据或越界分别失败关闭为 `LONG_TERM_BASIS_REQUIRED` / `LONG_TERM_RE_REVIEW_CONDITION_INVALID`。长期拨付把 `gate_audits.long_term_basis` 落库、`gate_audits.valid_until` 留空、`qualification_current.valid_until` 写 `'infinity'`，消费者据内容是否变化判定其是否仍有效；给了到期日时仍校验该门 `max_validity`，到期日只是记录。
- 日历残留清理：`control.read_gate_stage_qualification` 去掉 `g.valid_until>clock_timestamp()`；`control.current_qualification_is_valid` 的 `valid_until` 比较改为 `coalesce(...,'infinity')` 双向归一，使「无到期日」与「有到期日」在同一条路径上比较。
- 管理台「治理记录」状态列改为可解释的三分类（`当前有效` / `内容已变` / `已失效 · 依赖/撤权/绑定`），历史无身份行仍单列 `历史行 · 不计合格`；新增「到期日（仅记录）」列：长期资格显示「长期（按五类复审条件）」，有日期显示日期，日期已过时加注「已过 · 不据此失效」。**日期不参与任何有效性判定**，与 `MHKA-03:55` 按依赖精准失效、`G0-G5_MACHINE_GATE_CONTRACT_V3.0.md:22` 的 `valid_until_or_long_term_basis` 一致。三分类中只有 `content_changed` 单独成列，其余四类复审触发（依赖/权利作用域/用途消费方/政策版本）与撤权、绑定失效一并归入「依赖/撤权/绑定」，不把未发生的类别说成已判定。
- 时间戳解析改用显式解析器：Postgres `::text` 会给出 `+00` 两位偏移（`Date.parse` 不认），若不处理，「已过」提示在真实数据上永不出现而测试样本却通过——该缺陷已在本地与生产实测中暴露并修正，回归用例改用生产真实形状（`…+00`）作载荷。
- 证据边界：迁移 `20261210160000_gate_long_term_qualification.sql` 已在本地隔离库应用并验证（长期签发成功、缺依据被拒、非法复审条件被拒、超上限被拒，四项全 PASS）；**尚未应用到生产库**（生产 `read_gate_stage_qualification` 仍含日历比较、`sign_gate_candidate` 仍不接受长期路径），生产变更须 Owner 单独确认。管理台列改动只读，已随 web 部署上线。

**本批工程事实回填（2026-12-10，`MAB-ADMIN-GOV-PROJECTION-01`）：**
- 依据 Owner 签认的 `MAB-ADMIN-GOV-SUPPLEMENT-01`（`MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` §6.5—§6.9）与 `MHKA-02 §15.4`「治理队列是责任分流投影，不是业务真源」，`apps/web/lib/admin-governance-tasks.ts` 把四类主队列改为真实投影：Agent＝`production_runs(RUNNING)`＋有效期内 `studio.delegations`；独立审核/专业Gate＝`gate_candidates(SUBMITTED/HOLD)`；Owner＝未决 `owner_reviews`＋`research_tasks(hold)`；异常与风险＝`invalidation_events`＋`production_runs(FAILED)`。每条源行只进一个队列，投影引用源表主键前 8 位作为稳定编号，不复制决定真源。
- 每件待办按 §6.5 显示：编号、标题、对象类型中文名、精确对象与修订、队列、谁在等、卡在哪、风险、下一步、时间线；按 §6.6 的 2 工作日／5 工作日／24 小时计算并标注超承诺时限（仅提醒）。
- 投影并入既有 `/api/admin/overview` 聚合，未新增 Route；「治理总览」四队列卡片显示真实待办数与最近进展，「待治理工作」用真实投影替换原「投影服务尚未接入」占位。修复待治理工作页不自行加载聚合、深链进入无数据的缺陷。
- 生产实测（2026-12-10）：待办 192 件（Agent 95／Owner 14／独立 45／风险 38），样本内超时限 15 件；队列面板内派发/决定按钮 0。A-02 呈现契约用例覆盖「谁在等／卡在哪／风险／下一步／时间线／超承诺时限」与「无派发决定入口」。
- 未做：五类复审变化接队列与决定选项、负责人周视角、写动作（派发/决定/回执）——后三者按 §6.7 与专业授权门逐项推进。

**本批工程事实回填（2026-12-10 收尾，`MAB-ADMIN-GOV-PROJECTION-01`）：**
- 呈现规则（§6.5 任务身份信息）定为「对象类型在卡片上只出现一次」：标题讲对象本身（门候选＝`G0 候选`、Owner 责任确认＝固定文案），类型名由卡片标签行单独给出；标题已含类型名时标签行不重复输出。`apps/web/lib/admin-governance-tasks.ts` 的 `composeTaskTitle`／`objectLabel` 只把原始英文键换成中文名，**不改写业务内容里的中文词**（`金泽来源考`、`来源撤权导致资格失效` 原样保留）。
- 治理队列自有对象补中文名：生产运行、Agent 委托、研究任务、失效事件、门候选、作品修订、编导方案；未登记类型如实退回原键名。该规则以 `tests/unit/admin-governance-tasks.test.ts` 钉住，渲染层另加一条硬保证与 e2e 断言。
- 队列说明与真实状态对齐：Agent／Owner／异常与风险队列原写「投影服务尚未接入」而同面板正列出 95／14／38 件真实待办，现改为「只读责任投影已接通…；派发/决定/处置动作尚未接入（H-13/HOLD）」。只读接通与动作接通分开陈述；`quality` 整块 HOLD、`records` 为部分接通（可直读六门审计）。
- 生产复验（2026-12-10，`mohen-agent-2-0-ar77d86ww-napoles1`）：`CAND-… · G0 候选 · 来源版本 · 1b6eceaf`（类型一次）、`RT-… · 研究任务`、`RUN-… · 生产运行`；合计仍 192 件、样本内超时限 15 件、派发/决定按钮 0。

**本批工程事实回填（2026-12-10，`MAB-ADMIN-GOV-REREVIEW-01`）：**
- 合同补写 §6.7.1，把 §6.7 的复核工作面按 §6.2／§6.4 责任分离绑定到四类主队列：作品复核、资产影响复核→独立审核/专业Gate等待队列；异常与风险处理→异常与风险处理队列；用途分级→Owner待决策队列；质控重跑→Agent自动处理队列。类别无法判定时入风险队列并标「类别未判定」。该条为执行方补写的实现级归属规则（`AUTHORITY_INDEX §34`），Owner 如另有裁决以 Owner 为准。
- `apps/web/lib/admin-re-review-specs.ts`（纯数据对照表）＋`admin-governance-tasks.ts#projectReReviewTasks`：取每个对象在该门**最新**签发，若不当前有效即成为待办（`RRV-` 编号），带复核工作面、允许决定、不得、谁在等／卡在哪／风险／下一步；并入既有 `/api/admin/overview` 聚合，未新增 Route。
- **必须只取最新签发**：同对象同门被新签发取代的旧审计行属历史，若算成待办会凭空造假工作（本地实测从 18／85 件收缩为 11／21 件）。
- 复审任务不按签发时间伪造承诺时限（无「在队列里等了多久」的历史），一律不标逾期。
- 如实边界：只有「内容变化」可由内容指纹自动判定；依赖／权利或作用域／用途或消费方／政策版本仍无自动触发源；`declaredLongTerm` 当前 0 条；**依赖影响闭包未实现**（六路径第 4 条仍 H-13 HOLD）。
- 生产实测（`mohen-agent-2-0-d9u08tss7-napoles1`）：复审 47 件全部 `content_changed → 作品复核`；四队列 95／14／92／38（合计 239）；面板内派发/决定按钮 0。

**本批工程事实回填（2026-12-10，`MAB-ADMIN-ACCESS-GOV-01`／`MAB-ADMIN-QUALITY-GOV-01`／`MAB-ADMIN-RECORDS-INDEX-01`／`MAB-ADMIN-TASK-ACTIONS-01`）：**
- 用户与权限治理（A-06）落地独立授权模型，不再借用账户角色：`identity.project_memberships`、`governance_grants`、`access_requests`、`invites`、`access_events` 五表全开 RLS，写只经 definer 函数；`current_actor_has_role` 要求「会话令牌＋服务端注入 `mohen.owner_email`＋四角色形态」三者一致，令牌只存 SHA-256。管理台 6 面板：成员、授权、申请核验与决定、邀请、到期处置、变更事件。
- 质控与治理规则（A-07）建立通道而非伪造结论：`control.quality_rules`（Owner 签发／退休）、`approved_machine_checks`（批准／撤销机审）、`escalation_rules`（升级阈值，当前 1 条存量）、`check_runs`（`record_machine_check_run` 为 SECURITY INVOKER 且只授机器角色，运营不能自证通过）、`governance_actions`（限七张源表白名单、幂等、`effect_state` 区分 `RECORDED`／`RECORDED_NOT_ROUTED`）。
- 治理记录（A-08）建只读索引，不建第二真源：跨域四域审计索引、质检全量聚合（含失败／未知条数）、迁移账本索引；缺源或权限不足如实报「不可读」，不显示成 0 条。
- 待治理工作（A-02）开始有写动作：派发责任／记录观察／记录回执三类动作走 `/api/admin/governance/actions`，先写入再单独回读 `effect_state`；复审决定除「观察」外一律落 `RECORDED_NOT_ROUTED` 并明写「须由对应责任主体在各自服务执行，管理台不代签／不代下架／不代补证」；与「允许决定」对不上的类别不伪造决定码，界面显示无可记录决定码。
- 新增 4 条 Route（`/api/admin/access-governance`、`/api/admin/quality-governance`、`/api/admin/governance/actions`、`/api/admin/governance/records`），全部 `getSessionUser`＋运营／审核角色判定，读不到 403，无演示兜底。
- 工作区状态更新：`users`、`quality` 由 `hold` 升 `partial`；`agent`／`owner`／`risk` 三队列由 `not_connected` 升 `partial`（派发／决定／处置动作仍 H-13 HOLD）。
- 顺带修正既有 500：`/api/admin/overview` 因 psql 适配器把 SQL NULL 渲染成空串、`JSON.parse("")` 抛错而整页失败；`apps/web/lib/db-json.ts` 改为空串按 NULL 取 fallback，非空畸形 JSON 仍抛错。修后总览正常返回 200（207 件待办）。
- 证据：`pnpm typecheck` 8 个 workspace 通过；`check-auth-coverage --strict` `routes=147 protected=124 missing_route_auth=0 auth_only_no_owner=0`；`pnpm build` 通过；两份迁移已在本地隔离库 `mohen_dev` 可重入应用并附回滚脚本；HTTP 读写验证（Owner 签发规则落库、无理由退休 400、版本不符 409、同幂等键只落一条）；真实浏览器八区无 console error。
- 同批收尾修掉三个既有缺陷：①`identity.decide_access_request` 对缺 `project_id` 的项目类申请直接插 `project_memberships` 会撞 not-null 约束（HTTP 500 空体），现前置守卫返回 `project_required`（400）；②新增 `apps/web/lib/admin-reason-text.ts`，把 `verification_required`／`owner_required`／`version_conflict`／`project_required` 等翻成一句可读原因并保留原因码，未登记新码原样露出；③psql 适配器把 SQL NULL 渲染成空串，使 `awaitingVerification`（`verified_at == null`）恒为 0、与 `openRequests` 自相矛盾，`admin-access-governance.ts`／`admin-quality-governance.ts` 现将可空列空串归一成 `null`。复验：真实 Owner 账户身份跑写链 ALL PASS；新增 `.secrets/tmp/verify-access-approve.mjs` 覆盖批准全链 ALL PASS；浏览器 KPI 1／0／1／1／0／0 与库内一致。
- 单测实测 1104 条：1102 通过／2 失败，均在 `tests/unit/mab-m5-formal-chain-wiring.test.ts`（本机隔离库固定修订数据已漂移，属既有欠账，干净 HEAD 同样失败）。
- 仍未施工：A-05 资产影响复核准入与 `ImpactAssessment`（六路径第 3、4 条仍 HOLD）；A-02 统一 GovernanceTask／`primary_queue`／迁移事件；机审检查项与升级阈值具体口径无设计文本，须 Owner 签发后才可初始化；`source.read_quality_checks` 对本库运行角色无 schema 使用权，界面如实标不可读而非 0 条；`用户与权限治理` 工作区账号列表未分页（一次 500 行、整页约 6.7 万像素）。
- 边界：管理台内不签发知识 G0—G5、不合并四类责任、不触碰生产库；两份迁移**只在本地隔离库应用**，生产迁移与应用须 Owner 单独授权。


##### 11.6.13 Admin屏幕级施工图补充与设计符合性审计

**新增受控依据：**
- 专项审计：`tasks/results/MAB/attachments/MAB-STC-03-ADMIN-DESIGN-CONFORMANCE-AUDIT_20261210_V1.0.md`（Blob `23d3190ead3257893d1b7f6e7cb9e67863eee9b5`）。结论：`DESIGN_CONFORMANCE_FAIL / SCREEN_LEVEL_CONSTRUCTION_SUPPLEMENT_REQUIRED`。
- 屏幕级施工图补充：`tasks/results/MAB/attachments/MAB-STC-03-ADMIN-SCREEN-LEVEL-CONSTRUCTION-SUPPLEMENT_20261210_V1.0.md`（Blob `adf2b93171b418bdfec640851cbcc23637a21012`）。本文件与§11.6.1—§11.6.12共同构成Admin施工依据；只补屏幕结构和体验转译，不替代数据、API、权限和专业合同。

**本轮审计事实：** 当前main已具备八工作区导航和多项真实治理功能，12月10日功能验收有效；但当前Admin页面使用固定左侧纵向导航和传统统计/面板组织，治理总览先呈现四张存量统计卡，与最终签收HTML的屏幕结构及R4 §6.1信息优先级存在明确偏差。现有§11.6.1—§11.6.12已有业务和技术合同，但屏幕级转译不足。不得将本结论解释为Admin没有真实功能，也不得将功能验收解释为屏幕符合性通过。

**导航冲突裁决：** R4文字§3.2的“左侧Admin导航”与PDW-06 R4整合HTML、PDW-04 R5 Admin HTML的实际顶部横向八区导航存在表达冲突。由于§11.6.1已指定R4整合HTML为屏幕级基线、R5为Admin专项来源，屏幕几何以最终签收HTML为准：采用Admin标题区下方的顶部横向八工作区导航；R4文字规范继续控制业务语义、信息层级和交互责任。不得将左侧200px固定后台导航作为工程自由选项。

**施工要求：**
1. 先按Admin屏幕级施工图补充§1—§8核对原型和现有代码；不得重新研究PDW或重新设计Admin。
2. 以§3.1治理总览七级信息顺序重排首屏；Owner事项、硬阻断/风险、四队列优先，存量统计降级为次级信息。
3. 八工作区按补充文件§3.1—§3.8逐屏落实；已有真实功能KEEP/ADAPT，禁止以通用面板堆叠替代专门信息组织。
4. 以补充文件§4—§6落实共享组件、空态/错误/未知/权限/版本状态、响应式和可访问性。
5. 以ADM-V01—ADM-V13逐项验收；源码静态检查、单测、真实浏览器/部署证据分层记录，NOT_RUN/NOT_VERIFIED不得标PASS。
6. 不新增STC编号、不改变STC-03范围、40项Mapping、跨面依赖、STC-06最终集成门；不因界面补图新增业务服务、API、Schema、RLS/GRANT、Storage、Runtime或部署变更。

**当前状态：** `AUDIT_COMPLETE / SCREEN_LEVEL_BLUEPRINT_SUPPLEMENT_ISSUED / CODE_RECTIFICATION_PENDING / OWNER_EXPERIENCE_SIGNOFF_PENDING`。施工图补全不代表代码整改完成或Owner体验签收。




##### 11.6.14 Admin真实API到R4四队列的接续合同（2026-12-11）

本节将现有Admin真实API/治理账本映射到R4四队列，不另建治理真源、不新建同义GovernanceTask领域表，也不把“有API”升级成“队列闭环已完成”。本节归STC-03既有责任；STC-06只做跨工作面集成回归。

| R4队列 | 当前真实源对象 | 当前可复用API/代码落点 | 投影规则与未完成项 |
|---|---|---|---|
| Agent自动处理 | control.production_runs中status=RUNNING；studio.delegations | GET /api/admin/overview经apps/web/lib/admin-overview.ts调用projectGovernanceTasks()；GET /api/admin/jobs是独立运行列表 | 当前真实投影仅包含RUNNING ProductionRun和Delegation；Delegation按expires_at显示有效/过期或未知；不得把execution_controls/events/receipts未直接投影的情况写成已接入；历史RUNNING先核实存活 |
| Owner待决策 | control.owner_reviews中decision IS NULL；public.research_tasks中status=hold | GET /api/admin/overview经projectGovernanceTasks()投影 | 当前投影仅包含未决OwnerReview和HOLD研究任务；owner_reviews当前0行；不得把publication/editorial决策或治理动作日志擅自并入Owner队列 |
| 独立专业审核 | control.gate_candidates中candidate_status IN (SUBMITTED,HOLD) | GET /api/admin/overview经projectGovernanceTasks()投影；GET /api/admin/gates/audits与GET /api/admin/submissions提供独立审计/投稿读取 | 队列任务来自Gate Candidate；审计/投稿API是详情和证据入口，不等于候选本身；以精确对象Revision和独立Reviewer绑定为准 |
| 风险例外 | control.invalidation_events；control.production_runs中status=FAILED | GET /api/admin/overview经projectGovernanceTasks()投影；GET /api/admin/quality-governance、GET /api/admin/governance/records为独立治理/记录入口 | 当前四队列投影不直接纳入consumption_blocks、withdrawals、quality_rules、check_runs或governance_actions；不得把这些领域API/表的存在说成风险队列已接通 |

**当前main可复用API边界（按当前源码，不代表每项已完成业务闭环）：**

- GET /api/admin/governance/actions：Operator/Reviewer读取最近动作，limit可选。POST仅允许Operator/Reviewer；请求字段为action_kind（DISPATCH/OBSERVE/RECEIPT/REREVIEW_DECISION）、source_table（固定白名单）、source_id（UUID）、task_ref（必填）、reason（至少2字符）；REREVIEW_DECISION必须带decision_code，其他动作禁止decision_code；evidence_refs可选数组，object_revision、expected_version可选，idempotency_key可选（缺省由Route生成）。成功只返回recorded及effect_state；RECORDED_NOT_ROUTED表示动作已记账但源业务状态未改变。该Route不提供Owner签发入口。治理动作POST的source_table白名单仅为control.production_runs、studio.delegations、control.gate_candidates、control.owner_reviews、public.research_tasks、control.invalidation_events、control.gate_audits；action_kind仅DISPATCH、OBSERVE、RECEIPT、REREVIEW_DECISION。未登记来源不能由客户端自行扩展。
- GET /api/admin/governance/records：读取既有治理记录索引；只能按索引结果回查原始对象，不得把索引当作决定真源。
- GET/POST /api/admin/quality-governance：GET要求Operator/Reviewer；POST以action区分issue-rule、retire-rule、approve-check、revoke-check、issue-escalation、retire-escalation。字段按动作分别校验：规则签发需要rule_code/rule_name/severity/policy_version；规则退役需要rule_id/expected_version/reason；机审范围批准需要gate_code/check_code/basis及可选scope/valid_until；撤销需要approval_id/expected_version/reason；升级规则按专属字段合同执行。idempotency_key缺省由Route生成。底层数据库函数仍校验真正Owner/治理授权；管理页面的Operator/Reviewer入口不等于Owner签发权限。
- GET/POST /api/admin/access-governance：GET读取memberships/grants/requests/invites/events快照；POST以action区分verify-request、decide-request、revoke-grant、revoke-membership、expire、invite、revoke-invite、accept-invite、request-access，各动作按当前Route字段与版本/原因/期限校验。OwnerEmail未配置时Owner授权动作必须诚实失败；不能据Schema存在或API成功推断生产Membership/Grant/Invite已有真实业务行。
- /api/admin/overview、/api/admin/jobs、/api/admin/gates/audits、/api/admin/submissions及其既有子路由：按各自实际响应与服务实现消费；不得新增第二套审核/发布服务。

**投影和动作约束：**

1. 四队列是只读聚合视图；每一行必须保留source_table、source_id、source_revision/version、latest_event_ref，不能复制或覆盖源对象。
2. 每个任务只允许一个primary_queue。队列变化必须能追溯到真实事件/动作记录；若没有队列迁移事件，不得由前端自行推导迁移已完成。
3. 决策请求必须由服务端重验Session、角色、对象Owner/Project、精确Revision、当前资格/权利、expectedVersion和幂等键；成功响应必须回传真实decision/audit/receipt引用。
4. 当前governance/actions的Operator/Reviewer入口不等于Owner决策入口；Owner决定、Reviewer决定、Gate签发、Operator发布和Agent建议仍是五种不同责任。
5. ImpactAssessment、完整AssetReviewDecision、跨域统一AuditEvent和四队列完整投影服务仍未证实。不得在STC-03施工时把现有GovernanceAction或backlink片段冒充这些对象。
6. 本节只规定对现有真实API/表的接续和缺口；不冻结新的统一queues或tasks/{id}/actions路径。若未来确认缺少必要能力，必须先证明现有服务无法覆盖，再按既有API_TOOL合同确定最小新增接口。

**验收：** 四队列真实为空态、非空投影、跨项目拒绝、无权限拒绝、精确Revision冲突、幂等重放、治理动作已记账但未路由、Owner/Reviewer/Gate/Operator身份分离均须有真实API/DB正反证据。STC-03未完成的项目继续归STC-03，不转嫁STC-06。


**A18-W3b 对前段历史HOLD投影的现行施工纠偏**：原代码owner队列纳入所有research hold只是差额，不作为设计；依Admin技术规范V1.7 §9.7—9.9，只有真实具名Owner保留政策所对应动作进Owner；研究待补/Creator确认回Studio、异常活性/未知风险、有独立审核保留独立责任、无政策/Issuer不补位。实际control.governance_actions记账与源路由、质量/资产详情、P08影响与真实回执、精确投稿/撤回/预约及配置分类参API §15/Persistence §6.5.5/SECURITY §14。预约实际政策、配置键白名单未批准时不启用；不将已有零局部或原始孤行冒闭环。

### 3.5 Personal Space个人空间（P-01—P-03）
##### P-01｜Personal Space五个体验区域与路由（受限）

- **Mapping/最终裁决：** P-01；`NEW_ENGINEERING + ADD`；H-14。
- **设计来源：** R4 Personal Space；Personal Space规范V1.1 §8.1—§8.5；MHKA-02 F06。
- **专业合同：** SECURITY §12、API §10.1—§10.2、PERSISTENCE §6.1、EXPERIENCE。
- **当前工程事实：** /personal Route与登录门已存在；PersonalSpaceWorkbench.tsx已有五区Tab、静态空态、A—H说明及Personal Host adapter；personal-space.ts/personal-behavior-contract.ts只有领域常量/静态契约。未发现个人聚合Repository/Service/Live API；当前UI不等于R4完整体验。
- **施工处理：** 保留Route、登录门、Host adapter与领域类型；按§11.7.1补齐R4五区Demo舞台和交互；不得把静态五区/空态视为已完成体验。
- **数据/API/事件/权限：** A—H八类个人数据对象按领域聚合边界组织，不机械创建八张表；源对象只保存typed ref与精确Revision；个人数据读取默认DENY，所有读写由P-02唯一Grant语义控制。
- **依赖/责任：** Personal Space Owner、Identity/Security、API/Persistence；依赖P-02/AUTH-01/AUTH-02及H-09/H-10/H-14。
- **验收/回归：** 匿名只见安全登录入口；登录本人仅见本人数据；无授权Operator/其他用户拒绝；五区空态/无数据状态可观察；不生成虚假兴趣/进度；R-11。
- **失败/恢复/回滚：** 个人服务不可用显示安全空态；恢复重新核验Principal/Grant；回滚只撤销页面结构，不删除源业务对象。
- **HOLD/DEFER：** H-14/H-09/H-10保持；P-02未关闭前不得开放私有聚合。
- **专业授权门：** 不新增Schema/Route/API、不读取私有数据；需Personal Space/API/Security/Persistence及阶段C授权。


##### P-02｜个人数据Owner、PersonalDataGrant唯一真源、RLS与撤回（HOLD）

- **Mapping/最终裁决：** P-02；`HOLD + ADD`；H-09/H-10/H-14。B2将历史HOLD/DEFER性质统一为HOLD，工程动作从DEFER调整为受授权门约束的ADD。
- **设计来源：** R4 Personal Space；Personal Space规范V1.1 §3/§8.2—§8.5；B0.11及Owner正式批准回执。
- **专业合同：** SECURITY §12.1—§12.5（PersonalDataGrant唯一语义Owner）；API §10.1（申请/查询/撤回传输）；PERSISTENCE §6.1（物理映射）；EXPERIENCE/AGENT按需限定上下文。
- **历史工程快照（2026-12-05，已被后续G1—G3实施取代，不作为当前事实）：** 当时未发现Principal/Account映射、PersonalDataGrant/个人空间领域服务及对应生产表。2026-12-11当前identity/personal Schema、API和权限事实以本册§13.3—§13.5及§18.5为准。
- **施工处理：** 未来需ADD授权服务和个人数据访问门；不创建八张表、不假定现有D01—D05 resume grant journal等价Personal Resume/PersonalDataGrant；不以auth/me/session/me冒充个人领域服务。
- **数据/API/事件/权限：** PersonalDataGrant默认DENY，限定principal_ref、grantee_ref、data_scope、purpose、allowed_actions、consent_basis、status、期限、撤回和审计；Security拥有唯一语义，API只传操作，Persistence只绑定物理状态。Principal/Account、ProductLevel、Membership、GovernanceGrant、PersonalDataGrant各自分离；A—H按聚合边界，不机械建表。
- **依赖/责任：** Identity/Security、Personal Space、API/Persistence、DB/RLS Owner；依赖H-09/H-10/H-14。
- **验收/回归：** 默认DENY；匿名、跨Owner、跨Project、Operator无授权、用途/范围不符、过期/撤回均拒绝；用户撤权后阻止后续读取/推断/外传/缓存复用；导出/删除/审计边界可追溯。
- **失败/恢复/回滚：** Grant读取/策略异常时失败关闭；恢复后重新校验Principal/Grant/对象Revision；回滚关闭个人数据入口，不恢复旧授权或旧缓存。
- **HOLD/DEFER：** H-09/H-10/H-14保持HOLD；未获授权不得开放任何个人私有聚合或Agent读取。
- **专业授权门：** 本轮不新增Grant表/Route、不修改Schema/RLS/身份权限/Agent Runtime；后续需Security/API/Persistence/DB和Owner单独授权。


##### P-03｜兴趣证据、Resume、Journey、收藏与札记（受限）

- **Mapping/最终裁决：** P-03；`NEW_ENGINEERING + ADD`；H-14/H-15。
- **设计来源：** R4 Personal Space；Personal Space规范V1.1 §8.2—§8.5；WATCH规范V1.1 §9.3。
- **专业合同：** SECURITY §12.2、API §10.1、PERSISTENCE §6.1/§6.4、EXPERIENCE、AGENT。
- **当前工程事实：** Route与页面骨架存在，但无等价Personal Space Repository/Service/Live API/表；D01—D05 resume grant journal不等价个人Resume；WatchSession不等价个人收藏/札记/兴趣。
- **施工处理：** ADD未来个人域服务，但只记录用户主动确认/主动操作；兴趣证据、Journey、收藏/札记引用源对象typed ref和精确Revision；Resume只引用源模块Checkpoint及最小摘要，不复制作品正文/EXP Trail/Watch进度。
- **数据/API/事件/权限：** PersonalDataGrant由SECURITY唯一拥有；默认DENY；API只传申请/查询/撤回；PERSISTENCE只负责物理绑定。观看/停留/曝光不能自动形成兴趣；候选建议须用户确认。
- **依赖/责任：** Personal Space/WATCH/EXP Owner、Identity/Security/API/Persistence/Agent；依赖P-02及H-14/H-15。
- **验收/回归：** 用户确认后兴趣生效；自动停留不写兴趣；Resume恢复精确对象/Revision/Checkpoint并重验权；撤回/删除/对象失效后不可读；跨Owner拒绝；R-10/R-11。
- **失败/恢复/回滚：** 对象/Revision/授权失效时不恢复旧内容；兴趣可撤回；回滚关闭个人域新增接线，不删除源对象和审计。
- **HOLD/DEFER：** H-14/H-15保持；W-02/W-03前置未关闭时不接Watch进度。
- **专业授权门：** 不新增Schema/服务/Agent个人读取；需Security/API/Persistence/WATCH/EXP及阶段C独立授权。

##### 11.7.1 STC-04 Personal Space R4体验施工合同补充（V1.9）

**正式对象：** P-01 Personal Space五区体验；P-02 Principal/Account映射、PersonalDataGrant及私有数据治理；P-03兴趣确认、Resume、Journey、Save、Note；W-05个人侧收藏/札记/继续体验行为服务。C-05 WATCH↔Personal端到端连接及WATCH进度归STC-05；C-06通用Host底座归STC-01，STC-04只适配现有Host。不得把W-05理解为STC-04可改WatchGallery或watch_sessions。

**最小设计读取集：**
- PDW-06 R4整合HTML：tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html，Blob 0102249b419409ee6696347db81ce9527b0e9435；只核Personal Space嵌入页面、脚本、五区、布局、交互、状态和文案。
- PDW-05正式入口：tasks/implementation/PDW/PDW-05_个人空间完整产品体验与数据架构规划正式入口_V0.1.md，Blob 13a0781652de2763830bc5fda5a5f9c67d8faddb；只读§11—§13。
- Personal Space技术规范：tasks/implementation/PDW/唯一设计初稿交付包/技术规范/Personal Space/PersonalSpace个人兴趣脉络与继续体验技术规范_V1.1.md，Blob 715b6381b6eb4c0c55ed24ab32928431156370ad；只读§8.1—§8.5。
- PDW-05 R5收口：tasks/implementation/PDW/PDW-05_R5_最终交付自检与正式收口报告_V0.1.md，Blob fa5b290986f3a1bc335be2781600fbe2482ebe5b；只读§2—§7。
- 专业合同：SECURITY_ACCESS_CONTRACT.md §12.1—§12.5；API_TOOL_CONTRACT.md §10.1及Personal Space逻辑操作组；PERSISTENCE_BINDING_CONTRACT.md §6.1；MOHEN_PRODUCT_EXPERIENCE_CONTRACT相关Personal/Host约束。

**当前main源码核查基线（2026-12-11代码提交7c301d1496083bfec0f6b0be48b0950047ce1bb1；当前main后续HEAD 4943716bcfaa15a1f277bae57cf668069900c603仅为本轮文档提交）：**
- apps/web/app/personal/page.tsx：保留真实Session登录门。
- apps/web/app/personal/PersonalSpaceWorkbench.tsx，Blob c9028c9c460d20bc3581cd1ec7f433fffce2feff：R4五区/概览结构已落地；Live顺序读取/api/personal/principal、/saves、/collections、/action-notes、/tags、/grants六类真实API；兴趣脉络、继续体验、我的旅程、Agent候选仍显示HOLD。
- apps/web/lib/personal-api.ts，Blob dab1d3f3224b5761745cd582a53c092a687d0020：G3 API统一边界；Owner由可信Session派生，私有响应no-store，错误码映射明确。
- packages/data-access/src/personal-objects-repository.mjs，Blob ec51fbb6d084a3d3e49928978c55ec4bf94a8121：G3真实Repository；从identity.ensure_current_principal()派生Principal，具备幂等回执与expected_version CAS。
- 当前main树已存在apps/web/app/api/personal/**路由、G1/G2/G3迁移和真实Personal Repository/Service；生产identity 7表、personal 12表，详见§13.4/§18.5。
- Demo分支仍必须只使用DemoActor/DemoSession/Fixture，不得请求真实Personal API；Live分支只调用已经存在的G1—G3 API。未实现的兴趣/继续/旅程/Agent候选不得从Demo Fixture或行为推断补齐。
- 既有Demo Session、Fixture、Host adapter和测试资产继续复用；不得因Live G1—G3已存在而重建Demo子树，也不得将G1—G3真实API存在等同于五区所有能力已接通。

**R4屏幕与交互：**
1. 桌面采用左侧Personal Rail+右侧主舞台，保留全局主导航/Footer和唯一全局MoHen；移动隐藏Rail、底部固定五区导航。320px起可用，不遮挡滚动/焦点/主要操作。
2. 五区名称顺序固定：探索概览、兴趣脉络、继续体验、我的旅程、个人资料与控制。现有内部键可保留，但ViewModel必须映射R4语义。
3. 概览展示用户主动表达/已确认主线、值得继续的Checkpoint、最近兴趣连接、待确认候选、进行中旅程、最近札记；候选明确标注推测/待确认，不能混入正式兴趣。
4. 兴趣区提供聚焦关系地图/时间演变双视图、主题详情、来源证据和关联；来源区分主动表达、主动整理、合格行为证据、Agent候选。点击/停留/观看/曝光不得自动变成兴趣；候选需查看依据、确认/拒绝/隐藏，只有确认才正式化。
5. Resume按EXP/WATCH/Studio/个人旅程筛选；每项包含源TypedRef、精确Revision、Checkpoint、焦点/章节位置、下一步、目标工作面。恢复先展示详情；新Revision并列呈现并由用户选择，禁止静默切换。目标端恢复时重新核验Owner、Principal、Revision、ACL/Membership、Grant、资格、rights和撤权。
6. Journey支持多旅程、主干/分支、节点、阶段、Checkpoint、未解决问题；状态至少草稿/进行中/暂停/归档；支持创建/编辑/分支/接受候选/暂停/恢复/归档/重开/回顾。Agent建议不自动成为正式节点。
7. 控制区含基本资料、兴趣管理、个人笔记与保存、墨痕授权、隐私/数据管理；Account、Principal、ProductLevel、Membership、GovernanceGrant、PersonalDataGrant、AccountStatus分离。授权按数据类别/用途/对象范围/动作/期限/受托方表达；导出/删除展示范围与保留限制。删除个人记录不得删除源EXP/Studio/WATCH/WorkRevision/治理审计。
8. 个人札记与Studio research_collection/reading_note分离；public.work_engagement不是个人收藏；D01—D05 Resume Grant Journal不是Personal Resume；WatchSession不是个人Save/Note/Interest。

**组件与Demo施工合同：**
- 复用apps/web/app/personal/page.tsx登录门；改造PersonalSpaceWorkbench.tsx为五区编排、Demo/Live分流、ViewModel、状态/错误处理和Host适配；重构apps/web/app/personal.css为R4布局；扩展apps/web/lib/personal-space.ts和personal-behavior-contract.ts纯类型/合同，不混React/网络/DB。
- 仅允许新增Demo专用路径（本轮只冻结职责，不创建代码）：apps/web/app/lib/personal/demo-personal-fixtures.ts、demo-personal-repository.ts、personal-view-model.ts、apps/web/app/personal/components/。组件按Overview/Interest/Resume/Journey/Control分工。
- 复用apps/web/app/lib/mohen/demo/demo-session.ts唯一DemoSessionV1和sessionStorage键mohen:demo-session:v1；新增可选personalState，通过updateDemoSession读写。保持schemaVersion=1向后兼容；旧Session缺字段时恢复空Personal状态；坏数据只重置Personal子树。复用DEMO_FIXTURE_VERSION和单一Fixture Manifest，Demo ID使用demo:命名空间和dataMode=DEMO TypedRef。退出Demo清除Session；当前面重置只清Personal子树；sessionStorage不可用仅内存存活，不回退localStorage/IndexedDB。
- Demo身份来自DemoActor，不映射public.users/Account/Principal/真实角色；Demo分支不得调用/api/auth/me、/api/personal/**、Supabase、Storage、LLM/Provider/邮件或外部服务。Live分支使用真实Session读取已经实现的G1—G3 API，并按真实返回状态显示数据/错误/HOLD；不得把DemoSession映射为真实个人主体。
- Demo兴趣确认/拒绝、Resume模拟恢复、Journey、Save/Note、Grant/撤销、导出/删除预览只写统一DemoSession；持续显示“演示模式｜数据均为模拟｜不会写入真实业务”，不产生真实业务副作用。
- Live已接通Principal、Save、Collection、ActionNote、Tag、Grant六类G1—G3读取；仅兴趣脉络、继续体验、我的旅程、Agent候选及导出/删除等未实现服务显示明确HOLD，不展示Demo Fixture或伪造个人数据。Host仍未接入全局Live Runtime；不得伪造Runtime Receipt或将Grant令牌/札记正文放入Host Context。

**Live真实服务与专业HOLD（2026-12-11现状）**
- 已存在并可复用的G1—G3真实服务：GET /api/personal/principal；GET/POST /api/personal/grants及approve/revoke/events；GET/POST/PATCH/DELETE saves、collections、action-notes、tags相关路由；PUT /api/personal/tag-assignments；GET/POST /api/personal/access。精确路由清单见§13.3。
- 当前Live Personal UI已读取Principal、Save、Collection、ActionNote、Tag、Grant；不允许本地执行方重新设计/重建这些表、API或Repository。
- 兴趣脉络、继续体验、我的旅程、Agent候选仍无真实服务；导出/删除/分享撤回的Live API和保留策略尚未形成完整合同。上述区域继续显示HOLD，不用Demo Fixture填充。
- 旧目标接口GET /api/personal/space、GET/POST/PATCH /api/personal/records不是当前路由；不得按旧目标重建通用Personal API。
- 当前identity.principals/principal_accounts及personal G1—G3表已经存在；实际表清单和生产行数以§13.4为准。personal_data_grants当前0行，G2默认DENY，未证明真实Grant消费已发生。
- identity/personal表RLS已开启并存在Owner/Runtime相关Policy；完整生产跨Owner/撤权负向验收仍未完成。历史11张其他业务表RLS关闭及public会话表策略问题按§13.5处理。
- Demo分支不访问真实Personal API；Live分支不得使用DemoActor/Fixture。Account、Principal、ProductLevel、Membership、GovernanceGrant、PersonalDataGrant继续分离；Grant默认DENY并按用途/对象/动作/期限/撤回审计。
- 本轮不修改生产Schema/Migration/RLS/GRANT/Storage/Runtime；相关生产安全变更仍须独立专业授权。

**失败恢复与施工顺序：** Fixture不兼容只重置Personal子树；数据损坏拒绝命令；sessionStorage不可用仅内存；Resume缺TypedRef/Revision/Checkpoint/ReturnAnchor标不可恢复；源对象失效/rights/资格变化终止恢复；Grant缺失/过期/撤回/范围不符失败关闭；删除只处理个人关系。顺序为：Demo/Live分流→DemoSession/Fixture/Repository/ViewModel→R4五区舞台→交互闭环→Host ReturnAnchor→单测/E2E/网络拦截/视口键盘回归。Live后续必须等P-02/H-09/H-10/H-14/H-15及API/Persistence/DB/RLS/GRANT专业门及工作协议§6对应操作授权。

**验收矩阵：** R4视觉与五区完整；兴趣候选确认生命周期；Resume精确对象/修订/Checkpoint及新修订选择；Journey生命周期；Save/Note显式动作和幂等；Grant默认DENY/撤回；Demo无/api/**/Supabase/Storage/LLM/Provider/邮件请求；DemoActor与真实身份隔离；Live诚实HOLD；Host唯一/最小Context；键盘/读屏/减少动态/320px无溢出；Git diff不得触碰WATCH端点、WatchSession、C-05、Schema/RLS/GRANT/Runtime/部署。建议扩展现有两项单测和E2E，新增stc04-personal-demo-repository.test.ts、stc04-personal-view-model.test.ts。运行typecheck/build/单测/全量回归/Playwright并记录CI；未运行标NOT_RUN。

| Mapping | 当前main事实 | 分类/施工动作 | 当前状态 |
|---|---|---|---|
| P-01路由/身份门 | /personal登录门存在；/api/auth/me仅账户展示 | 复用登录门，分流Demo/Live | 可施工 |
| P-01五区 | 五区Tab/空态/A—H静态控制存在；R4主体交互缺失 | UI重构 | 可施工 |
| P-01 Host | adapter注册/注销和上下文通知存在 | 复用并补最小对象/返回锚点 | 可施工；Runtime HOLD |
| P-02 | 无Principal映射、PersonalDataGrant服务/表、Personal Live API | 不新增Live代码/DB对象 | HOLD |
| P-03 | 无个人Repository/Service；仅静态定义/行为契约 | 新增Demo Repository和UI闭环 | Demo可施工；Live HOLD |
| W-05 | 仅静态五种行为契约；WatchSession不是个人行为服务 | 个人侧Demo动作归STC-04；WATCH C-05归STC-05 | Live/C-05 HOLD |
| Demo网络隔离 | PersonalWorkbench无条件请求/api/auth/me | Demo读取DemoActor，Live才取账户展示 | 必须修正 |
| Live导出/删除 | UI有范围预览，API/保留策略未形成完整合同 | 不自行补造API | 专业HOLD |

**本节准出：** Demo/UI工作达到本地开发平台直接施工深度；Live个人数据、Grant、身份映射、Schema/RLS/GRANT、Agent读取与C-05保持独立专业HOLD。施工图通过不等于STC-04代码施工授权或Owner体验签收。



##### 11.7.2 G1｜Principal / Account身份模型与个人域Owner

**身份语义Owner：** SECURITY_ACCESS_CONTRACT.md §12.1。2026-12-11生产已存在identity.principals与identity.principal_accounts，各3行；GET /api/personal/principal真实路由调用服务端ensure_current_principal并返回Principal状态/链接状态。以下字段/约束与当前生产物理Schema核对一致；身份完整性、跨Owner负向和生产角色权限仍须独立验收。

###### 11.7.2.1 身份对象与边界

| 对象 | 定义 | 不得混淆 |
|---|---|---|
| Principal | 稳定的个人数据主体；Personal Space所有个人记录的唯一Owner | 不是登录凭据、Project角色、治理身份或Agent身份 |
| Account | 现有认证系统中的登录账户及其public.users账户记录 | 不因登录成功自动取得Project或治理权限 |
| PrincipalAccountLink | 经验证的Account与Principal关联 | 只证明账户映射，不授予ProjectMembership、GovernanceGrant或PersonalDataGrant |
| ProjectMembership / ProjectRole | 某Principal在特定Project内的成员关系和角色 | 不提升为全局Principal权限 |
| GovernanceGrant | 具体治理职责授权 | 与PersonalDataGrant完全分离 |
| ProductLevel | reader / explorer / creator产品能力上限 | 不等同身份、数据库角色、ProjectMembership、治理授权或D/L/G资格 |

一个Principal可关联多个经验证Account；同一Account在同一时点最多关联一个有效Principal。不得仅凭email、显示名、历史user_id、角色数组或相似行为自动合并账户。

依据：SECURITY_ACCESS_CONTRACT.md §1、§12.1—§12.3；MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md §1.2、§7.3；MHKA-03_Knowledge_World_and_Data_Architecture.md §2—§3。

###### 11.7.2.2 目标表 identity.principals

| 字段 | 类型 | 约束/语义 |
|---|---|---|
| principal_id | uuid | PK；服务端生成，不接受客户端指定 |
| principal_status | text | ACTIVE / SUSPENDED / CLOSED |
| created_at / updated_at | timestamptz | NOT NULL；服务端时间 |
| closed_at | timestamptz | CLOSED时记录；不得因Account解绑而级联关闭 |
| row_version | bigint | NOT NULL DEFAULT 1；CAS版本 |

###### 11.7.2.3 目标表 identity.principal_accounts

| 字段 | 类型 | 约束/语义 |
|---|---|---|
| principal_account_id | uuid | PK |
| principal_id | uuid | NOT NULL FK → identity.principals |
| account_user_id | uuid | NOT NULL；指向现有public.users账户主键 |
| link_status | text | PENDING_VERIFICATION / VERIFIED / SUSPENDED / UNLINKED |
| is_primary | boolean | NOT NULL DEFAULT false；仅用于默认账户展示，不授予权限 |
| verified_at | timestamptz | VERIFIED时必填 |
| linked_at | timestamptz | NOT NULL；服务端时间 |
| unlinked_at | timestamptz | 可空 |
| created_at / updated_at | timestamptz | NOT NULL；服务端时间 |
| row_version | bigint | NOT NULL DEFAULT 1 |

**当前物理外键/约束（2026-12-11已直接核验）：** principal_accounts.principal_id → identity.principals(principal_id) ON DELETE RESTRICT；principal_accounts.account_user_id → public.users(user_id) ON DELETE RESTRICT。link_status受PENDING_VERIFICATION/VERIFIED/SUSPENDED/UNLINKED约束；VERIFIED必须有verified_at；is_primary=true必须同时VERIFIED；row_version≥1。不得再把public.users(user_id) FK写成未验证候选。

**唯一性与完整性：**
- account_user_id部分唯一：同一Account最多一条VERIFIED且未解绑的映射。
- (principal_id, account_user_id)有效映射唯一，防止重复关联。
- principal_id部分唯一：同一Principal最多一个有效主账户。
- 解绑只结束关联，不级联删除Principal、个人对象或Grant审计。
- 映射创建、验证、解绑、暂停只允许受控Identity服务执行。

###### 11.7.2.4 创建时机与Owner解析

**推荐创建时机：** 用户完成现有认证并通过Session验证后，首次进入需要持久化的Personal Space能力时，由服务端在受控事务/幂等流程中执行“确保Principal及Account映射”。不为匿名访问创建可共享Principal；不要求普通账户注册时提前创建未使用的个人域主体。

流程：认证账户已存在 → 服务端Session验证 → 查询有效PrincipalAccountLink → 有则取得Principal → 无则创建Principal及VERIFIED映射 → 返回主体状态和版本。并发请求由唯一约束和幂等冲突恢复保证只形成一个有效映射。映射未就绪返回IDENTITY_NOT_READY / 503，不得降级为把Account ID直接当Principal ID。

- principal_id、owner_user_id只能由可信服务端Session和映射解析；请求体、URL、ContextEnvelope、ReturnAnchor均不得覆盖。
- Project内资源仍须独立检查Project ID、Membership/Role、资源Owner和当前项目状态；Principal身份不自动成为项目成员。
- Owner、Operator、Reviewer、Agent或Runtime服务身份不因名称获得跨Principal读取权；跨Principal读取必须满足有效PersonalDataGrant和源对象自身权限。
- 多Account关联同一Principal必须经过明确验证/用户确认；不得自动按email合并。Account解绑不删除Principal。

依据：SECURITY_ACCESS_CONTRACT.md §1—§2、§12.1—§12.3；MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md §1.2、§7.3；PDW-05_R2个人空间报告 §8.2、§10.4。

---


##### 11.7.3 G2｜PersonalDataGrant授权对象、状态机与审计

**唯一语义Owner：** SECURITY_ACCESS_CONTRACT.md §12.2。API负责传递申请、确认、查询和撤回；Persistence负责物理字段、版本和审计映射；不得另造第二种授权语义。

**当前生产实施状态（2026-12-11）：** personal.personal_data_grants 0行、personal.personal_data_grant_events 0行、grant_grantee_registry 0行、grant_purpose_registry 0行。GET/POST /api/personal/grants、POST /api/personal/grants/{grantId}/approve、POST /api/personal/grants/{grantId}/revoke、GET /api/personal/grants/{grantId}/events路由存在；approve路由当前明确返回503 GRANT_ACTIVATION_HOLD，代码注释仍引用PLAN V1.72；revoke路由真实存在但当前无Grant行可撤回。没有suspend HTTP Route。POST申请必须命中受托方/用途注册表，当前两个注册表为空，故不能把Grant创建/激活/消费判定为已运行。P-02为PARTIAL；授权粒度/默认期限仍待Owner签认，保持默认DENY。

###### 11.7.3.1 目标表 personal.personal_data_grants

| 字段 | 类型 | 约束/语义 |
|---|---|---|
| grant_id | uuid | PK |
| principal_id | uuid | NOT NULL FK → identity.principals；授权数据Owner |
| grantee_type | text | AGENT / INTERNAL_SERVICE / HUMAN_DELEGATE；受控注册表 |
| grantee_ref | text | NOT NULL；受托方稳定身份引用，不接受客户端自报身份 |
| scope_mode | text | EXACT_RESOURCE / CATEGORY |
| data_scope | jsonb | NOT NULL；按固定结构校验 |
| purpose_code | text | NOT NULL；必须命中服务端用途注册表 |
| allowed_actions | text[] | NOT NULL、非空、去重、白名单 |
| consent_basis | text | NOT NULL；用户主动确认回执引用 |
| status | text | REQUESTED / ACTIVE / SUSPENDED / REVOKED / EXPIRED / REJECTED |
| issued_by_principal_id | uuid | 可空；用户本人确认时记录 |
| issued_by_actor_ref | text | NOT NULL；可信Actor身份 |
| issued_at / expires_at | timestamptz | ACTIVE时必填；expires_at必须晚于issued_at |
| revoked_at | timestamptz | REVOKED时必填 |
| revocation_reason | text | REVOKED时必填 |
| policy_version | text | NOT NULL；授权策略版本 |
| grant_version | bigint | NOT NULL DEFAULT 1；CAS版本 |
| supersedes_grant_id | uuid | 可空；替代旧授权时引用，不覆盖旧记录 |
| audit_ref | uuid | NOT NULL；授权事件链引用 |
| created_at / updated_at | timestamptz | 服务端时间 |

data_scope固定由data_categories、source_types、resource_refs、include_user_authored_content组成。scope_mode=EXACT_RESOURCE时必须提供一个或多个完整typed ref；scope_mode=CATEGORY时必须提供明确的数据类别与源类型白名单。空数组表示不授权该范围，绝不解释为通配符；不存在“全部个人数据”隐式范围。札记正文属于用户创作内容，默认不包含，必须单独显式授权。

###### 11.7.3.2 授权粒度与默认期限（推荐方案，待Owner签认）

**推荐方案：** 默认采用“受托方 × 用途 × 数据类别 × 源对象类型 × 动作 × 期限”的组合授权；新建授权默认EXACT_RESOURCE，即只授权当前明确选中的对象及其精确Revision。用户主动选择持续性个人服务时，才允许CATEGORY范围，并要求逐项显示数据类别、源类型和动作。

**推荐默认期限：30天。** 用户可选择更短期限；不提供永久授权；续期必须由用户重新确认。单次任务可设置更短任务有效期，但不得超出用户确认期限。期限从用户确认并激活时起算，不能从申请创建时间提前消耗。

该方案在最小权限与连续协作之间折中：精确对象默认降低过度授权风险；30天避免每次操作重复弹窗，同时使长期授权定期复核。此为产品推荐，不覆盖Owner最终裁决；未签认前Live Grant创建/激活保持HOLD。

允许动作建议：READ / SUMMARIZE / INFER_CANDIDATE / PROPOSE_CHANGE。PROPOSE_CHANGE只允许形成待用户确认提案，不允许静默修改个人记录。PersonalDataGrant不授予外部Provider发送、公开分享、导出、删除、作品发布、Project访问、D/L/G写入或专业Gate签发权限；这些动作必须走各自独立合同和授权。

依据：SECURITY_ACCESS_CONTRACT.md §12.2—§12.5；MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md §7.3、§8.2；PERSISTENCE_BINDING_CONTRACT.md §6.1「H Agent与授权」；PDW-05 R2 §8.9、§10.4。

###### 11.7.3.3 状态机与生命周期

    REQUESTED --用户明确批准--> ACTIVE
    REQUESTED --用户拒绝-----> REJECTED
    ACTIVE --到达expires_at--> EXPIRED
    ACTIVE --用户撤回-------> REVOKED
    ACTIVE --安全/账户/策略异常-> SUSPENDED
    SUSPENDED --复核且用户重新确认、仍未到期--> ACTIVE
    SUSPENDED --用户撤回--------------------> REVOKED
    SUSPENDED --到期------------------------> EXPIRED

- 不存在Grant、状态不是ACTIVE、expires_at <= server_now()、策略版本失效或范围不匹配，一律DENY。
- 到期即刻失效，不依赖定时任务是否已将状态投影为EXPIRED；定时任务只负责状态与审计补齐。
- REVOKED、EXPIRED、REJECTED均为终态；撤回后不可恢复ACTIVE。重新授权必须创建新Grant并保留supersedes_grant_id关系。
- SUSPENDED是临时冻结；恢复必须重新核验账户、受托方、用途、范围、动作和剩余期限，并要求用户再次确认；不得后台自动恢复。
- 撤回必须先使后续读取、推断、缓存复用、队列任务和待执行动作失效，再返回成功回执。
- Agent异步任务在每个读取批次、工具调用、写入副作用提交前重验；撤回竞态下尚未提交的副作用必须取消。
- 已产生的合法审计保留；由Grant产生的派生推断按授权范围和保留政策标记失效/删除，不删除源业务对象。

**A18-W1b施工增量：** 本节既有推荐粒度和30天保持推荐、并未代Owner签认。SECURITY §12.2.1精确规定消费匹配、实际期限与申请期限分开、确认快照、grantee和四键scope含正文限制、策略版本、每次读取/副作用/CAS与撤权；API_TOOL §10.1、PERSISTENCE §6.1.1为唯一Wire/物理施工补充。CATEGORY须显式类别及源类型交集，精确引用不自动跨Revision，缺授权/策略/受托方即拒绝；旧三参数current_grant_allows仅预检，不冒完整范围消费。已有8/8隔离与15/15生产只读正证继承，现有503实际激活保持HOLD；本人导出删除权与Grant消费分离。不得为表达范围而虚构注册表行或启用Grant。

###### 11.7.3.4 当前注册表与追加式审计表

当前personal.grant_grantee_registry字段为grantee_ref PK、grantee_type、display_name、enabled、created_at；grantee_type受AGENT/INTERNAL_SERVICE/HUMAN_DELEGATE约束。personal.grant_purpose_registry字段为purpose_code PK、description、allowed_actions、enabled、created_at。两表当前均0行；其RLS Policy对mohen_app_runtime的SELECT条件为false，不能由普通Runtime自行读取或写入。须由受控Owner/治理流程登记有效受托方与用途后，Grant请求才可能通过校验。当前默认DENY不变。

追加式审计表 personal.personal_data_grant_events

| 字段 | 类型 | 约束/语义 |
|---|---|---|
| grant_event_id | uuid | PK |
| grant_id | uuid | NOT NULL FK → personal.personal_data_grants |
| principal_id | uuid | NOT NULL；授权Owner |
| actor_ref | text | NOT NULL；可信发起Actor |
| event_type | text | REQUESTED / ACTIVATED / REJECTED / SUSPENDED / RESUMED / REVOKED / EXPIRED / CONSUMED / POLICY_INVALIDATED |
| purpose_code | text | NOT NULL |
| scope_snapshot | jsonb | NOT NULL；当时范围快照 |
| action | text | 可空；消费动作 |
| request_ref | text | 可空；任务/调用追踪引用 |
| occurred_at | timestamptz | NOT NULL；服务端时间 |
| policy_version | text | NOT NULL |
| metadata_minimal | jsonb | 可空；仅必要元数据，不写札记正文/源作品正文 |

事件表当前0行；生产RLS Policy仅允许mohen_app_runtime按当前Principal SELECT，未配置Runtime INSERT Policy。追加必须通过受控服务/安全函数路径，不得由前端或普通Runtime直接写表。本人可读取最小授权事件投影；禁止Runtime UPDATE/DELETE/TRUNCATE。消费审计只记录Grant、用途、动作、引用和时间，不复制被读取内容。

###### 11.7.3.5 消费端每次重验

每次个人数据读取、Agent推断、摘要、缓存命中、异步任务恢复、工具调用或副作用提交，服务端必须重新验证：可信Session → Account → Principal；真实grantee身份；data category、typed ref、精确Revision、purpose、action；Grant状态/期限/策略版本/范围；源对象当前Owner、ProjectMembership、发布指针、Revision、rights、qualification与撤权状态。缓存键必须包含Principal、grantee、purpose、Grant版本、源对象Revision和授权有效时点；撤回/到期/Revision失效后不得复用。Context、Grant ID、历史记录和客户端状态不是授权凭证。

依据：SECURITY_ACCESS_CONTRACT.md §1、§12.2—§12.5；MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md §1.2、§7.3、§8.2、§9；API_TOOL_CONTRACT.md §10.1。

---


##### 11.7.4 G3｜PersonalSave / PersonalCollection / PersonalActionNote / Tag对象模型

**统一原则：** 四类对象均由Principal拥有，只保存源对象typed ref、精确Revision和必要展示摘要；不复制作品、知识资产、Studio项目资产或治理正文。Studio Project内research_collection / reading_note继续是项目资产，禁止共用Personal表、Owner、生命周期或API。

**当前生产实施状态（2026-12-11）：** G3表/API/Repository真实存在；personal_saves 3行、personal_collections 8行、personal_collection_items 1行、personal_action_notes 7行、personal_tags 8行、personal_tag_assignments 1行、write_receipts 12行。personal.typed_ref_registry当前仅1行：work_revision（revision_required=true，允许saves/collections/notes，enabled=true）；knowledge_asset_revision尚未注册，不能宣称知识资产收藏/札记已开放。G3为PARTIAL，现有表/API/Repository必须KEEP/ADAPT，不得重建。

###### 11.7.4.1 typed ref标准

当前生产personal.typed_ref_registry字段为source_type PK、revision_required、allowed_for_saves、allowed_for_collections、allowed_for_notes、enabled；注册表只有work_revision一项。新增source_type必须由源模块资格/Revision/权限合同批准后登记，不得在前端硬编码放开。

    {
      "source_type": "work_revision",
      "source_id": "stable-source-object-id",
      "source_revision": "exact-immutable-revision-id"
    }

- source_type必须来自服务端受控注册表，不接受任意字符串；首批候选包括work_revision、knowledge_asset_revision及经专业合同确认的其他可被个人空间引用对象。
- source_id是源对象稳定ID；source_revision是精确不可变Revision。版本化对象必须提供真实Revision；非版本化对象须由源模块提供稳定状态/版本引用，不得用latest、更新时间或伪造Revision代替。
- typed ref不携带权限、Grant、资格、rights或私有可访问URL；source_owner_ref若保留只作诊断，不作为授权依据。
- Personal服务写入前调用源模块解析器验证typed ref及Revision；每次读取/恢复仍须重新核权。
- Personal对象不得通过FK或写操作修改源对象；源对象删除/撤回时保留个人记录并标记引用不可访问/失效，不自动切换到新Revision。

依据：PERSISTENCE_BINDING_CONTRACT.md §6.1、§6.4；MHKA-03_Knowledge_World_and_Data_Architecture.md §2—§3；MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md §7.2、§8.2—§8.3、§9。

###### 11.7.4.2 公共字段、约束与写入规则

四类主表共用principal_id、created_at、updated_at、row_version及按表适用的deleted_at。principal_id由服务端映射，不接受客户端Owner；可变对象更新必须携带expected_version并执行CAS；删除是个人关系删除，不删除源对象。metadata只存必要展示元数据，不能存源正文、权限快照或授权凭证。

###### 11.7.4.3 personal.personal_saves（PersonalSave）

| 字段 | 类型 | 约束/语义 |
|---|---|---|
| save_id | uuid | PK |
| principal_id | uuid | NOT NULL FK → identity.principals |
| source_type / source_id | text | NOT NULL；受控typed ref |
| source_revision | text | 版本化对象NOT NULL；精确Revision |
| relation_type | text | BOOKMARK / READ_LATER / FOLLOW；服务端白名单 |
| status | text | ACTIVE / PAUSED / REMOVED / SOURCE_INVALID |
| label_snapshot | text | 可空；必要展示摘要，明确为快照而非源真源 |
| created_at / updated_at | timestamptz | NOT NULL |
| row_version | bigint | NOT NULL DEFAULT 1 |
| deleted_at | timestamptz | 可空；个人关系删除时间 |

唯一性：(principal_id, source_type, source_id, source_revision, relation_type)部分唯一索引，仅覆盖未删除记录。不同Revision可保留为不同关系，不自动跟随最新版。索引：(principal_id, status, updated_at DESC)、(principal_id, source_type, created_at DESC)及源引用组合索引。重复POST通过幂等回执返回既有记录，不生成重复行。

###### 11.7.4.4 personal.personal_collections 与 personal.personal_collection_items

personal.personal_collections字段：

| 字段 | 类型 | 约束/语义 |
|---|---|---|
| collection_id | uuid | PK |
| principal_id | uuid | NOT NULL FK → identity.principals |
| title | text | NOT NULL；用户自定义名称 |
| description | text | 可空；用户撰写说明 |
| visibility | text | PRIVATE / EXPLICITLY_SHARED；默认PRIVATE |
| status | text | ACTIVE / ARCHIVED / DELETED |
| cover_ref | jsonb | 可空；typed ref，不存图片字节或私有URL |
| created_at / updated_at | timestamptz | NOT NULL |
| row_version | bigint | NOT NULL DEFAULT 1 |
| deleted_at | timestamptz | 可空 |

personal.personal_collection_items字段：

| 字段 | 类型 | 约束/语义 |
|---|---|---|
| collection_item_id | uuid | PK |
| collection_id | uuid | NOT NULL FK → personal.personal_collections |
| principal_id | uuid | NOT NULL；与Collection Owner一致 |
| source_type / source_id | text | NOT NULL；typed ref |
| source_revision | text | NOT NULL；版本化对象精确Revision |
| position_key | text | NOT NULL；稳定排序键 |
| added_at | timestamptz | NOT NULL |
| row_version | bigint | NOT NULL DEFAULT 1 |

唯一性：(collection_id, source_type, source_id, source_revision)；复合FK或等效事务约束保证Collection与Item属于同一Principal。索引：(principal_id, collection_id, position_key)及源引用组合索引。

**跨对象类型专题集（推荐方案，待Owner签认）：** 推荐允许一个专题集聚合作品修订与合格知识资产修订等多种经注册、可由该用户合法消费的对象。这样专题集可表达跨作品、知识资产与探索线索的个人策展关系，符合墨痕跨时间、空间和人文对象建立联系的方向。只允许注册表中的用户可见对象类型；内部治理对象、权限对象、项目私有研究资产和未获消费资格对象不得加入。未签认前，Live API按单一source_type限制，不开放混合类型写入；数据结构预留跨类型能力，不因此创建额外真源。

依据：PERSISTENCE_BINDING_CONTRACT.md §6.1「C体验与收藏」「G收藏札记」；MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md §7.2、§8.3；PDW-05 R2 §8.4、§8.6、§9。

###### 11.7.4.5 personal.personal_action_notes（PersonalActionNote）

| 字段 | 类型 | 约束/语义 |
|---|---|---|
| note_id | uuid | PK |
| principal_id | uuid | NOT NULL FK → identity.principals |
| target_source_type / target_source_id | text | NOT NULL；受控typed ref |
| target_source_revision | text | 版本化对象精确Revision，NOT NULL |
| note_title | text | 可空；用户撰写 |
| note_body | text | NOT NULL；仅用户个人札记正文 |
| note_status | text | DRAFT / SAVED / HIDDEN / DELETED |
| visibility | text | PRIVATE / EXPLICITLY_SHARED；默认PRIVATE |
| created_at / updated_at | timestamptz | NOT NULL |
| row_version | bigint | NOT NULL DEFAULT 1 |
| deleted_at | timestamptz | 可空 |

**札记绑定范围（推荐方案，待Owner签认）：** 推荐首期允许绑定两类对象：正式发布作品的精确WorkRevision，以及当前用户依法有权消费的合格知识资产精确AssetRevision；不允许直接绑定Admin治理对象、Project内部研究资产、未发布草稿或仅有ID但无消费资格的对象。这样既支持用户对作品与可信知识对象留下个人反思，又不让个人札记成为治理审计或Studio研究资产的旁路。未来新增类型必须由源模块注册表和权限合同共同批准，不能仅靠放开字符串枚举。

约束与索引：
- 用户主动保存/修改；Agent可草拟，但不得静默保存或覆盖。
- 不对同一目标强制唯一；同一对象可有多条札记。
- note_body长度上限须在API/产品容量合同中明确，未确定前不得由数据库任意截断。
- 索引：(principal_id, note_status, updated_at DESC)、(principal_id, target_source_type, target_source_id, target_source_revision)。
- 分享必须另有明确分享对象、接收方、用途、期限和撤回机制；visibility=EXPLICITLY_SHARED本身不授予其他用户读取权限。

依据：PERSISTENCE_BINDING_CONTRACT.md §6.1「G收藏札记」；MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md §7.2、§8.3；PDW-05 R2 §8.4、§8.6、§8.9、§10.4。

###### 11.7.4.6 personal.personal_tags 与 personal.personal_tag_assignments

personal.personal_tags字段：tag_id uuid PK、principal_id uuid NOT NULL、tag_name text NOT NULL、normalized_name text NOT NULL、color_token text NULL、created_at/updated_at timestamptz、row_version bigint、deleted_at timestamptz NULL。normalized_name由服务端统一规范化；唯一索引(principal_id, normalized_name)仅覆盖未删除标签；普通索引(principal_id, updated_at DESC)。颜色只能引用UI Token白名单。

personal.personal_tag_assignments字段：assignment_id uuid PK、principal_id uuid NOT NULL、tag_id uuid NOT NULL、target_type text NOT NULL、target_id uuid NOT NULL、created_at timestamptz NOT NULL。target_type仅允许SAVE / COLLECTION / ACTION_NOTE；复合FK/事务约束保证Tag和目标对象同属Principal；唯一索引(principal_id, tag_id, target_type, target_id)。删除Tag只解除关联，不删除目标对象。

###### 11.7.4.7 Revision、摘要与源对象失效

- 每条版本化源引用必须绑定精确Revision；不允许仅存稳定source_id后自动切换最新版。
- 源Revision撤回、删除、资格/rights失效时，个人关系和用户自写札记保留；源内容展示和恢复入口阻断，并标记SOURCE_INVALID/不可访问。
- 最小标题/摘要快照必须标明快照属性；不得以快照替代实时源对象授权。
- Studio research_collection / reading_note、Project资产及WorkRevision仍由Studio/作品域拥有；PersonalCollection/PersonalActionNote只保留个人内容和源引用。
- Personal引用不得修改D/L/G知识真源、资格、作品正文、发布指针或治理审计。

依据：PERSISTENCE_BINDING_CONTRACT.md §6.1、§6.4；MHKA-03_Knowledge_World_and_Data_Architecture.md §2—§3、§11；SECURITY_ACCESS_CONTRACT.md §1—§2、§12.4。

---


##### 11.7.9 验收矩阵、Owner产品语义建议与施工交接

###### 11.7.9.1 负向验收矩阵（目标测试，当前NOT_RUN）

| ID | 场景 | 操作 | 预期 |
|---|---|---|---|
| PDM-01 | 未登录访问 | anon请求Personal API/表 | 401/拒绝；无个人数据泄露 |
| PDM-02 | 跨Owner读取 | A读取B的Save/Collection/Note/Tag | RLS与服务层均拒绝 |
| PDM-03 | 伪造Owner | 请求体提交他人principal_id/owner_user_id | 忽略或拒绝；Owner只来自Session |
| PDM-04 | 身份未映射 | 登录账户请求个人域 | 幂等ensure或503；不得以user_id冒充Principal |
| PDM-05 | 并发映射 | 同账户并发ensure | 仅一个有效Principal映射 |
| PDM-06 | 无Grant | Agent无Grant或仅REQUESTED时读取 | DENY；无正文、无缓存复用 |
| PDM-07 | 用途/动作不符 | Grant用途或动作不匹配 | 403；无数据返回 |
| PDM-08 | 范围超限 | Grant仅含Saves却读取Notes | DENY |
| PDM-09 | Grant到期 | expires_at已过、定时任务未运行 | 当次请求立即拒绝 |
| PDM-10 | 撤回后消费 | 撤回后读取、推断、缓存、异步任务续跑 | 全部拒绝/取消；缓存失效；审计保留 |
| PDM-11 | Grant暂停 | SUSPENDED状态消费 | DENY；重新确认前不可消费 |
| PDM-12 | 源对象失效 | 收藏/札记仍在但源Revision失效 | 保留个人记录；源内容/恢复入口拒绝 |
| PDM-13 | 精确Revision隔离 | 同作品两个Revision分别保存 | 不串Revision，不自动替换 |
| PDM-14 | 重复收藏 | 同Owner/对象/Revision/关系重复POST | 同一幂等receipt或安全唯一冲突，不重复行 |
| PDM-15 | 专题集跨类型 | 加入不同source_type | 仅Owner签认后按注册表允许；未签认前拒绝混合 |
| PDM-16 | 札记目标范围 | 对非批准typed ref创建札记 | 拒绝；仅允许签认范围 |
| PDM-17 | Tag跨Owner挂接 | A的Tag关联B的Note | 复合Owner约束拒绝 |
| PDM-18 | CAS冲突 | 两端基于同一expected_version更新 | 后到者409，不覆盖新状态 |
| PDM-19 | 幂等键复用 | 同Key提交不同请求体 | 409 IDEMPOTENCY_KEY_REUSED |
| PDM-20 | WATCH跨Owner | A请求B的watch_session_id | 404/403 |
| PDM-21 | WATCH跨Revision | 同作品不同Revision恢复进度 | 不共用playhead；目标端重验 |
| PDM-22 | WATCH scope隔离 | 不同session/device scope写入 | 不静默覆盖 |
| PDM-23 | playhead单位缺失 | 只提交playhead数值 | 422 PLAYHEAD_UNIT_REQUIRED |
| PDM-24 | 历史孤儿隔离 | 核验迁移后的两条旧行 | 均为LEGACY_UNATTRIBUTED；普通Runtime不可见；计数=2 |
| PDM-25 | 猜测归属 | 按email/时间/work_id相似性回填 | 迁移守卫拒绝；Owner/Revision保持未知 |
| PDM-26 | Restrictive边界 | 新增宽松PERMISSIVE策略后跨Owner查询 | RESTRICTIVE Owner边界仍拒绝 |
| PDM-27 | BYPASSRLS绕行 | 普通API请求使用service_role/postgres | 运行架构拒绝该路径 |
| PDM-28 | Studio资产隔离 | Personal与research_collection/reading_note交叉写读 | 两套真源、Owner和生命周期独立 |
| PDM-29 | D/L/G真源不变 | Personal写入知识对象引用 | 只写个人引用；知识对象/资格/Revision不变 |
| PDM-30 | 撤回竞态 | Agent读取后、提交动作前撤回Grant | 未提交动作取消；审计保留 |

所有用例须在获授权隔离环境/真实PG/API链路执行。单测、Mock、DemoSession或静态检查不能替代真实RLS/GRANT和消费端重验。未运行标NOT_RUN；证据不足标NOT_VERIFIED/HOLD，不得写PASS。

###### 11.7.9.2 三项产品语义建议（仍待Owner签认，不由工程侧擅自定稿）

| 待签认语义 | 推荐方案 | 对体验与工程的影响 | 未签认前默认边界 |
|---|---|---|---|
| 札记绑定范围 | 首期允许正式发布作品精确WorkRevision与合格知识资产精确AssetRevision；不允许Admin治理对象、Studio项目内部资产和未发布草稿 | 用户可对作品与可信知识留下个人思考；避免个人札记成为治理审计或项目研究资产旁路；未来可按注册表扩展 | Live只接受已批准类型；非批准类型拒绝 |
| Grant粒度与期限 | 默认精确对象授权；持续服务由用户主动选择类别级范围；默认30天、可缩短、无永久授权、续期需重新确认 | 降低过度授权，兼顾连续协作；增加到期重验与续期交互 | 默认DENY；未签认不创建/激活Live Grant |
| 跨类型专题集 | 推荐允许作品与合格知识资产等已注册类型混合；排除治理对象、项目私有资产和无资格对象 | 使专题集成为跨对象的人文策展工具，而非同类型书签夹；需要服务端typed-ref注册表和逐项资格检查 | Live按单一类型集合限制；数据模型可预留混合类型 |

**给Owner的判断方式：** 三项建议分别对应“札记能写在哪里”“墨痕能在多大范围/多久使用个人数据”“专题集能否把不同类型的历史对象放在一起”。推荐方案均采取可扩展但默认收紧的方式；不要求Owner判断表结构或SQL。

###### 11.7.9.3 与既有工程事实的不一致清单

1. Principal/Account映射：当前无已确认的Principal物理表和映射服务；public.users(user_id)仅为既有目标候选FK，真实主键/认证映射尚须只读核验。
2. PersonalDataGrant：当前无已证明的完整Grant表、状态迁移、到期守卫、撤回失效与消费审计闭环；默认DENY继续生效。
3. 四类个人对象：当前无已证明的Personal Save/Collection/ActionNote/Tag专属Live表、Repository或API；不得复用Studio research_collection / reading_note。
4. WATCH进度：真实public.watch_sessions目前仅work_id / playhead / updated_at；W-02所需Principal/Owner、Work、Revision、scope、单位、章节、version、idempotencyKey尚未形成真实Schema闭环。
5. 迁移状态：202611020900_kad1_watch_revision_isolation.sql仍为DESIGN TARGET / NOT APPLIED，不得当作生产Schema证据。
6. 历史观看记录：生产2条记录Owner/Revision不可识别，必须隔离为LEGACY_UNATTRIBUTED，禁止推断归属。
7. RLS/GRANT：当前WATCH RLS开启但无行策略；个人域表和角色矩阵尚未真实应用；任何Live个人数据访问保持HOLD。
8. API：当前/api/auth/me不是Principal映射或Personal领域API；本节列出的Personal端点是目标候选，不表示Route已存在。
9. 本次只新增/修订施工图，不修改生产代码、Schema、Migration、RLS、GRANT、Storage、Agent Runtime或部署。

###### 11.7.9.4 与旧版B3及PLAN的衔接

- 本节11.7.2—11.7.9作为§11.7 Personal Space唯一详细G1/G2/G3数据模型合同；不另建平行施工图，不复用旧DRAFT编号。
- B3 §13.4旧identity.account_principals / personal.personal_records / personal.personal_events为早期聚合候选，现由本节明确的PrincipalAccount、Grant审计事件和四类个人对象表取代；不得与新模型并行创建。§13.3旧/api/personal/records泛化候选不再作为四类对象的唯一API入口；具体操作以§11.7.7为准。§13.5一般安全要求继续有效，个人域细化矩阵以§11.7.6为准。
- 建议后续PLAN仅登记一个受控工程任务组，按依赖拆分：①G1身份映射核验与Principal建立；②G2 Grant服务/到期撤回/审计；③G3四类个人对象Repository/API/RLS；④W-02/W-03 watch_sessions扩展及两行孤儿隔离；⑤真实PG/API负向验收与回滚演练。不得在PLAN更新前由本节自动创建施工授权。
- STC-04 Demo/UI可继续使用DemoSession独立数据；Live个人数据、Grant、watch_sessions迁移、RLS/GRANT和Agent个人数据消费按工作协议§6核操作范围和各自专业门，缺失能力由原专业补齐。用户级授权独立验证。

**本节准出：** G1/G2/G3逻辑模型与工程合同已在B3中集中表达；真实Schema/API/RLS/GRANT/生产数据迁移均NOT_APPLIED / NOT_RUN。图册补全不等于生产施工授权、HOLD解除或验收PASS。




##### 11.7.10 P-03兴趣脉络、继续体验与我的旅程Live服务缺口合同

**设计语义来源：** R4唯一体验基线；PersonalSpace个人兴趣脉络与继续体验技术规范V1.1 §8.1—§8.5；本册§11.7.1—§11.7.7；specs/API_TOOL_CONTRACT.md §10.1。下列对象语义已定义，但不代表当前存在对应物理表、Repository或HTTP Route。

| 服务域 | 必须承载的对象语义 | 真源与操作约束 | 当前工程状态/责任 |
|---|---|---|---|
| 兴趣脉络 | InterestTopic、InterestExpression、InterestEvidenceRef、InterestCandidate、InterestRelation、InterestEvolutionEvent、InterestSuppression | 用户表达/整理、合格行为证据、Agent候选必须分开；候选须说明依据、允许确认/拒绝/撤回；未经用户确认不得成为正式兴趣；Agent不得仅凭点击/停留时长写入兴趣 | 未发现完整Live领域服务/物理模型；STC-04 |
| 继续体验 | ResumeItem、CheckpointRef、RecoveryContext、RecoveryAttempt | 只保存源对象TypedRef、精确Revision、Checkpoint引用、合法ReturnAnchor和最小恢复摘要；源模块仍拥有会话/任务状态；恢复时目标端重新核验身份、Owner、Project、Revision、资格、权利和撤权 | 未发现完整Live Resume索引/恢复服务；STC-04；WATCH进度端点由STC-05 |
| 我的旅程 | ExplorationJourney、JourneyGoal、JourneyNode、JourneyEdge、JourneyBranch、JourneyStage | 用户主导创建/编辑；Agent只能提出候选节点/关系；用户确认后才形成正式旅程；源EXP/Studio/WATCH对象只保留引用，不复制源正文或任务状态 | 未发现完整Live旅程服务/物理模型；STC-04 |

**最小业务操作语义（逻辑操作，不冻结新的HTTP路径）：**

- 兴趣：读取本人主题/表达/关系；创建或更新本人表达；呈现候选；用户确认/拒绝/隐藏候选；撤回已确认兴趣；读取来源证据及演变事件。
- Resume：列出本人可恢复项目；读取单个ResumeItem；向源模块提交恢复申请；源模块返回重新核权后的可恢复/不可恢复结果；记录恢复尝试和最终返回锚点。
- Journey：创建/读取/更新/归档旅程；增加/移动/删除用户确认节点；创建/切换分支；将Agent建议保留为待确认候选；拒绝或撤销候选不改变已确认旅程。
- 以上写操作必须使用服务端Session派生Principal、expected_version、幂等键和持久化回执；冲突返回VERSION_CONFLICT；未知提交结果先按幂等键对账，不得盲目重试。
- 所有个人数据默认私有；Agent读取必须逐次检查PersonalDataGrant；分享、导出、删除和Provider外传不由上述操作隐式授权。

**V1.23当时的缺口状态说明：** 当时正式设计只冻结对象语义和逻辑操作，未冻结物理表、字段、Route及响应Schema；该缺口现由§11.7.11补齐。§11.7.11仅定义本地隔离施工的最小增量模型和API合同，不代表这些表/Route已经存在或生产已获DDL/RLS/GRANT授权。P-03仍归STC-04；STC-06不得接管其开发责任。


##### 11.7.11 P-03兴趣脉络、继续体验与我的旅程｜本地施工级技术合同（V1.24）

**定位：** 本节将§11.7.10的语义缺口收敛为STC-04可直接执行的本地施工合同。沿用R4、PersonalSpace技术规范V1.1 §8.1—§8.5、PERSISTENCE_BINDING_CONTRACT §6.1/§6.5、API_TOOL_CONTRACT §10.1、SECURITY_ACCESS_CONTRACT §12.1—§12.5；不新增产品原则、不改变五区体验。P-03始终归STC-04；STC-06只做最终集成验证，不接管开发。下列新增表/Route是目标设计，不是当前生产事实。

###### 11.7.11.1 现有能力复用与预检

复用且不得重建：`identity.ensure_current_principal()`/`identity.current_app_principal_id()`及Principal API；`personal.personal_data_grants`与既有Grant API；`personal.typed_ref_registry`；`personal.write_receipts`；G3 Save/Collection/Note/Tag表、API和`personal-objects-repository.mjs`。EXP/WATCH/Studio的任务、Session、Checkpoint继续由源模块持有，Personal只保存引用和恢复索引。

施工前只读核对`apps/web/app/api/personal/**`、`apps/web/lib/personal-api.ts`、`packages/data-access/src/personal-objects-repository.mjs`、Personal相关Migration及本地隔离PG目录，确认P-03同义表/Route/Service不存在；若发现等价实现必须复用。不得全仓库漫游，不得连接生产库执行写入。

###### 11.7.11.2 最小物理模型

新增对象均置于现有`personal` Schema，Owner统一为`principal_id`并FK至`identity.principals`。时间由服务端写入；不复制Account、Membership、源对象正文、M5任务状态或源Checkpoint。

| 目标表 | 核心字段与约束 | 语义 |
|---|---|---|
| `personal.interest_topics` | interest_topic_id UUID PK；principal_id UUID FK；title；description；topic_status ACTIVE/SUPPRESSED/ARCHIVED；expressions JSONB（仅用户主动表达/整理条目）；evidence_refs JSONB（经核验TypedRef）；row_version；created_at/updated_at/deleted_at | 只承载用户明确表达或确认的兴趣；点击/曝光/停留不得直接写入 |
| `personal.interest_candidates` | interest_candidate_id UUID PK；principal_id；proposed_title；explanation；evidence_refs JSONB；candidate_source QUALIFIED_EVIDENCE/AGENT_SUGGESTION；candidate_status PENDING/ACCEPTED/REJECTED/HIDDEN/WITHDRAWN/EXPIRED；created_by_actor_ref；candidate_version；created_at/updated_at/decided_at | 与正式兴趣分表；仅用户确认可在同一事务创建Topic并接受候选 |
| `personal.interest_relations` | interest_relation_id UUID PK；principal_id；from_topic_id/to_topic_id；relation_type（首版仅允许RELATED_TO）；relation_note；evidence_refs JSONB；row_version；created_at/updated_at | 两端必须属于同一Principal；禁止自环、重复活动关系、跨Owner；relation_type由领域常量白名单管理 |
| `personal.resume_items` | resume_item_id UUID PK；principal_id；source_surface；source_type/source_id/source_revision；checkpoint_ref JSONB；focus_ref JSONB；recovery_summary；next_step；return_anchor JSONB；resume_status ACTIVE/PAUSED/COMPLETED/SOURCE_INVALID；last_recovered_at；row_version；created_at/updated_at/deleted_at | 只保存源模块Checkpoint引用、精确Revision和最小恢复摘要；不复制playhead/任务状态 |
| `personal.journeys` | journey_id UUID PK；principal_id；title；goal；description；journey_status DRAFT/IN_PROGRESS/PAUSED/ARCHIVED；journey_state JSONB；row_version；created_at/updated_at/deleted_at | 一个Journey聚合；journey_state固定含confirmed_nodes、candidate_nodes、edges、branches、stages、unresolved_questions；候选节点与确认节点分离，边/分支/阶段引用本Journey稳定ID |
| `personal.domain_events` | domain_event_id UUID PK；principal_id；aggregate_type；aggregate_id；aggregate_version；event_type（INTEREST_EXPRESSION_ADDED/TOPIC_UPDATED/TOPIC_SUPPRESSED/CANDIDATE_CREATED/CANDIDATE_ACCEPTED/CANDIDATE_REJECTED/CANDIDATE_HIDDEN/RELATION_CREATED/RELATION_REMOVED/RESUME_CREATED/RESUME_UPDATED/RECOVERY_REQUESTED/RECOVERY_READY/RECOVERY_BLOCKED/RECOVERY_FAILED/JOURNEY_CREATED/JOURNEY_UPDATED/JOURNEY_PAUSED/JOURNEY_RESUMED/JOURNEY_ARCHIVED/JOURNEY_REOPENED/JOURNEY_NODE_ADDED/JOURNEY_NODE_MOVED/JOURNEY_NODE_REMOVED/JOURNEY_EDGE_ADDED/JOURNEY_EDGE_REMOVED/JOURNEY_BRANCH_CREATED/JOURNEY_BRANCH_SWITCHED/JOURNEY_STAGE_SET/JOURNEY_CANDIDATE_ACCEPTED/JOURNEY_CANDIDATE_REJECTED）；actor_type/actor_ref；event_refs JSONB；occurred_at | P-03兴趣演变与RecoveryAttempt追加事件；唯一键(aggregate_type,aggregate_id,aggregate_version)，只追加不可变，不替代G2 Grant事件或M5 ExecutionReceipt |

所有业务表按principal_id建立Owner与本人列表索引；状态字段CHECK白名单；活动Topic按Principal+规范化title唯一；Relation同Owner/方向/类型活动唯一；Resume按Principal+source ref+Checkpoint ref去重；Journey按Principal+updated_at索引。JSONB须服务端Schema校验、限制大小/深度/数组数，不接受任意HTML、外部URL、凭证或源正文。新增Migration前查PG目录和Migration Ledger；同义对象优先复用；Migration可重入、可验证、可回滚，只能先用于本地隔离PG，禁止本地施工阶段应用生产库。

###### 11.7.11.3 API资源合同与代码落点

复用`apps/web/lib/personal-api.ts`的Session→Principal、no-store、Owner覆盖拒绝、TypedRef校验和错误映射；Repository复用`createAppTransaction`、`identity.current_app_principal_id()`、`personal.write_receipts`。新增：`packages/data-access/src/personal-experience-repository.mjs`、`apps/web/lib/personal-experience-api.ts`、`apps/web/lib/personal-resume-source-registry.ts`；纯类型/领域常量进入`apps/web/lib/personal-behavior-contract.ts`和`apps/web/lib/personal-space.ts`。不得改写G1—G3既有Repository/API。

| 方法/路径 | 逻辑操作 |
|---|---|
| GET/POST `/api/personal/interests` | 本人主题/关系/候选列表；本人主动创建主题/表达 |
| GET/PATCH/DELETE `/api/personal/interests/[interestId]` | 读取、expected_version更新、软删除/隐藏 |
| GET `/api/personal/interests/candidates` | 本人候选及决定历史 |
| POST `/api/personal/interests/candidates/[candidateId]/decision` | ACCEPT/REJECT/HIDE/WITHDRAW |
| GET/POST `/api/personal/resume` | 列表/建立Resume索引，必须含TypedRef、精确Revision、CheckpointRef、ReturnAnchor |
| GET/PATCH/DELETE `/api/personal/resume/[resumeItemId]` | 读取、CAS更新、软删除；不修改源Checkpoint |
| POST `/api/personal/resume/[resumeItemId]/recover` | 源模块重新核权，返回READY或BLOCKED及原因/ReturnAnchor |
| GET/POST `/api/personal/journeys` | 列表/创建Journey |
| GET/PATCH/DELETE `/api/personal/journeys/[journeyId]` | 读取、CAS更新、归档/软删除 |
| POST `/api/personal/journeys/[journeyId]/commands` | 原子命令：ADD_NODE/MOVE_NODE/REMOVE_NODE/ADD_EDGE/REMOVE_EDGE/CREATE_BRANCH/SWITCH_BRANCH/SET_STAGE/PAUSE/RESUME/ARCHIVE/REOPEN/ACCEPT_CANDIDATE/REJECT_CANDIDATE |

**首版请求/响应字段固定：**
- `POST /interests`：`{title, description?, expression:{text, expression_kind}}`；服务端创建Topic及首条表达。
- `POST /interests/candidates/[candidateId]/decision`：`{decision: ACCEPT|REJECT|HIDE|WITHDRAW, expected_version}`。
- `POST /resume`：`{source_surface, source_ref:{source_type,source_id,source_revision}, checkpoint_ref, focus_ref?, recovery_summary, next_step?, return_anchor}`；source_ref与checkpoint必须经注册适配器验证。
- `POST /journeys`：`{title, goal?, description?}`。
- `POST /journeys/[journeyId]/commands`：`{command, payload, expected_version}`；payload仅允许对应命令所需字段，不接受任意整包journey_state覆盖。
- 列表成功响应：`{ok:true, items, relations?, candidates?, nextCursor}`；单资源成功响应：`{ok:true, item, row_version, receipt_id?, replayed?}`；恢复响应：`{ok:true, status:READY|BLOCKED, reason_code?, recovery_context?, return_anchor?}`。失败响应统一为`{ok:false, reason, reason_code, retryable}`，不得把业务拒绝包装成成功空数据。

创建/命令须带UUID Idempotency-Key；更新/决定/命令须带正整数expected_version。相同Key+相同Digest回放原资源/Receipt；同Key不同Digest返回409 IDEMPOTENCY_KEY_REUSED；CAS冲突返回409 VERSION_CONFLICT；UNKNOWN_COMMIT_RESULT先查write_receipts，不得盲重试。成功响应含ok、资源、row_version、receipt_id、replayed。错误码至少含AUTH_REQUIRED、RESOURCE_NOT_FOUND、PRINCIPAL_MISMATCH、GRANT_DENIED、TYPED_REF_INVALID、SOURCE_REVISION_INVALID、CHECKPOINT_INVALID、SOURCE_NOT_READY、RECOVERY_BLOCKED、RETURN_ANCHOR_INVALID、CANDIDATE_NOT_PENDING、JOURNEY_INVALID_TRANSITION、VERSION_CONFLICT、IDEMPOTENCY_KEY_REUSED、PERSONAL_SERVICE_UNAVAILABLE。

###### 11.7.11.4 源模块Checkpoint适配器

Resume只管理用户可继续事项索引，源模块拥有Checkpoint与业务状态。Registry适配器必须实现resolveCheckpoint、authorizeRecovery、buildRecoveryContext、recordRecoveryAttempt；每次恢复重新检查Owner/Principal、Project/Membership、Grant（如涉及Agent）、consumer/purpose/scope、Revision、资格、rights和撤权，返回最小上下文与合法站内ReturnAnchor。ContextEnvelope不是权限凭证。

仅启用已由源码与隔离测试证明具备Checkpoint读取/恢复服务的来源。HOME卡片、浏览历史、浏览器URL、猜测的M5 task ID不是Checkpoint。WATCH待STC-05 API-081/Watch服务通过后才启用；Studio仅在M5已有Checkpoint/TaskReceipt可授权解析时启用；EXP仅在正式Session/Checkpoint服务通过后启用。缺适配器显示“来源暂不可恢复”，不伪造成功。WATCH不得直连`public.watch_sessions`。

###### 11.7.11.5 安全与生命周期

- 个人数据默认私有；Principal只由可信Session派生；请求体principal_id/owner_user_id一律拒绝；非本人资源统一隐藏为404。
- 新表RLS按`principal_id = identity.current_app_principal_id()`实施Owner限制；仅通过现有`mohen_app_runtime`事务访问。匿名/普通Supabase角色无直接权限；业务表Runtime仅SELECT/INSERT/UPDATE、无DELETE；domain_events仅SELECT/INSERT、无UPDATE/DELETE。不得用postgres/service_role/BYPASSRLS作为普通请求身份。
- 本地隔离测试覆盖双Owner、匿名、伪造Owner、过期Session、Grant缺失/撤回、跨Revision、幂等重放/复用及CAS冲突。Agent读取/写候选须ACTIVE Grant；当前G2消费链未通过前关闭Agent候选生成。行为证据只接受源模块可核验引用，不从点击/曝光/停留时长推断兴趣。
- 删除只删除个人关系/聚合，不删除源对象、M5任务、EXP Session、WATCH进度、作品修订、证据原件或审计。源对象失效保留个人记录并阻断内容/恢复。导出/全量删除/分享/Provider外传仍由独立合同约束，本节不宣称已实现。

###### 11.7.11.6 本地施工顺序与验收

1. 定点只读预检：确认P-03同义表/Route/Service不存在，G1—G3接口/Migration未漂移，隔离PG身份函数/Runtime/RLS模式一致。
2. P-03新增Migration只应用本地隔离PG；先实现兴趣与Journey，再实现Resume索引及已验证源适配器。
3. 新增上述Repository/API/Registry/纯类型文件；Live ViewModel接入真实P-03 API；Demo继续只用统一DemoSessionV1.personalState/Fixture，绝不互读写。
4. 补充单元、隔离PG集成、HTTP、浏览器测试；禁止生产库写入或生产数据测试。

**验收：** 兴趣表达持久化；候选未确认不进入正式图；确认/拒绝/隐藏/撤回有事件和Receipt；关系两端同Owner且无自环/重复；Resume只含合法TypedRef+精确Revision+源Checkpoint，恢复前逐次重核，缺适配器/资格/权利时BLOCKED，WATCH不直连watch_sessions；Journey节点/边/分支/阶段引用完整且用户主导，Agent候选待确认，CAS冲突不覆盖；双Owner/匿名/伪造Owner/会话失效/Grant撤回/幂等/CAS/UNKNOWN_COMMIT_RESULT/源Revision失效均有负例；刷新和重新登录后数据一致，R4桌面/移动/键盘无回退。

**准出：** P-03施工图达到`LOCAL_IMPLEMENTATION_READY`；Live生产能力、Agent候选生成、Resume源适配器及生产DB/RLS/GRANT仍为`NOT_IMPLEMENTED / HOLD / NOT_AUTHORIZED`。STC-06只消费STC-04最终交付及其HOLD清单，不开发P-03。


### 3.6 WATCH作品世界与消费（W-01—W-05）
##### WATCH总体原则

WATCH只消费当前合法发布的精确WorkRevision；Gallery与沉浸消费是连续体验。作品正文、PublishedPointer、G5、rights、purpose、consumer、scope沿M5唯一真源。WatchSession只负责WATCH进度，不等价Personal Resume/收藏/札记/兴趣。个人进度不能成为第二作品库或第二资格源。


##### W-01｜WATCH作品策展、PublishedPointer与沉浸消费

- **Mapping/最终裁决：** W-01；`ADAPT_EXTEND + ADAPT`。
- **设计来源：** R4 WATCH作品世界；WATCH规范V1.1 §9.1—§9.5；Owner批准的B0.2产品原则。
- **专业合同：** KALC、API §10.6、PERSISTENCE §6.4、SECURITY §12.4、EXPERIENCE。
- **当前工程事实：** WatchGallery、API-025/026及listWatchEligible目录/详情基础存在；PublishedPointer、WorkRevision和局部G5资格存在；API-029 related仅取合格目录前六项，不是策展或语义关系发现。
- **施工处理：** KEEP合法目录/详情、PublishedPointer、精确WorkRevision及逐请求资格基础；ADAPT R4作品世界策展、作品选择、章节/依据、沉浸舞台和返回呈现；不建第二作品库、不复制Work正文。
- **数据/API/事件/权限：** 每个作品绑定published pointer当前指向的精确WorkRevision；读取/媒资按purpose、consumer、scope、rights及当前G5资格逐请求检查；API-029不能作为历史关系或自动推荐证据；观看/停留不等于喜欢。
- **依赖/责任：** WATCH/Publication/M5 Owner、媒资/权利Owner；依赖合法PublishedPointer、WorkRevision、G5及rights。
- **验收/回归：** 仅展示当前合格作品；进入时Revision一致；撤回/资格失效后新请求拒绝；章节/依据引用合法；返回锚点不携带权限；R-09/R-10。
- **失败/恢复/回滚：** 作品撤回或Revision失效时关闭进入并显示不可用；恢复时重新读指针/资格；回滚仅回退Gallery呈现，不恢复撤回作品。
- **HOLD/DEFER：** D-01复杂媒介保持DEFER；D-02无证据语义推荐保持DEFER。
- **专业授权门：** 不改发布真源、G5、API、媒资代理或rights；未来适配须M5/WATCH/API授权。
- **WAT-011｜公开依据查看补充：** WATCH依据视图必须以当前PublishedPointer指向的精确WorkRevision为根，逐级绑定章节/Beat@Revision → ClaimRevision/ClaimRef → EvidenceRef → SourceVersion@Revision → L1 ReadUnit@Revision → RawItem/Original定位；每条边均须为可回读typed ref与精确修订，禁止按标题、Work ID、相似文本或来源URL弱匹配。视图分三层：①引用元数据（仅已明确公开字段）；②摘录/引文（适用consumer/purpose/scope与quote动作显式allowed）；③原件/媒资展示（watch消费资格、display动作显式allowed、资产verified、原件STORED_VERIFIED及SHA一致，并经服务端代理逐请求返回）。三层权限不得互相推导；缺失/unknown/restricted/denied不展示内容，只给出“未提供/当前不可用/权限不足”等真实状态。不得返回私有Studio研究材料、原始Storage key、私有URL、未公开SourceVersion/ReadUnit或不属于该WorkRevision的证据。
- **WAT-021｜撤权与精准失效补充：** 正式撤回沿G2发布链追加withdrawal审计并在同一事务移除对应PublishedPointer。来源权利、scope、purpose、consumer、依赖或资格变化沿现有G5/P08合同精准识别受影响publication revision与consumer/purpose/scope，先阻断受影响消费并请求复核；未知依赖不得解释为无依赖，不全局清空无关对象。WATCH新目录、进入、媒资及恢复请求必须重验当前指针/资格/权利；旧PASS、旧列表缓存、返回锚点或已交付字节均不能恢复权限。
- **G3/G6边界：** W-05收藏、札记、Personal Resume及PersonalDataGrant属于G6/STC-04个人数据真源；G3只负责WATCH目标端适配/交接引用，不建立个人Repository/API/Schema，不将WatchSession等同Personal Resume。WAT-005复杂媒介继续按D-01 DEFER。


##### W-02｜观看进度与API-081资格（HOLD）

- **Mapping/最终裁决：** W-02；`HOLD + ADAPT`；H-03/H-04/H-05。
- **设计来源：** R4 WATCH进度/章节/个人继续体验；WATCH规范V1.1 §2—§6/§9。
- **专业合同：** API §10.6、SECURITY §12.4、PERSISTENCE §6.4、KALC。
- **当前工程事实：** API-081 Route调用listPublished而非listWatchEligible；Route读写owner_user_id/revision_id，但真实public.watch_sessions仅work_id、playhead、updated_at三列；RLS=true但policy_count=0；迁移202611020900_kad1_watch_revision_isolation未应用；当前2条历史行缺Owner/Revision。
- **施工处理：** 保留API-081业务意图和现有Route作为未来最小适配入口；仅在授权后对齐当前G5/consumer/rights、主体、精确Revision及进度单位；不得写成已修复或可用。
- **数据/API/事件/权限：** WatchSession逻辑作用域至少包括Principal/Owner、work_id、revision_id和session/device scope；playhead_value与playhead_unit分离，并保留chapter_ref/segment_ref；游客状态只可本地或明确匿名会话；不能共享登录用户进度。
- **依赖/责任：** WATCH/API、Persistence/DB、Security、Studio内容映射Owner；依赖H-03/H-04/H-05全部关闭。
- **验收/回归：** GET/POST逐请求重验主体、精确WorkRevision、G5/consumer/purpose/scope/rights；跨用户/跨设备/旧Revision/撤权拒绝；单位、章节映射、幂等、并发和恢复实测；历史孤儿隔离。
- **失败/恢复/回滚：** 资格/Schema/策略不满足时拒绝进度读写；恢复重新核权；回滚关闭API-081新写入并保留审计，不回填猜测归属。
- **HOLD/DEFER：** H-03/H-04/H-05均保持HOLD。
- **专业授权门：** 本轮不改API、Schema、迁移、RLS、数据或权限；任何实施需M5/WATCH/API/Persistence/Security独立授权。
- **WAT-019｜结束本次体验补充：** API-081必须区分SAVE_POSITION与显式END_SESSION；END_SESSION原子保存最终已知位置、将当前WatchSession标记ENDED并写入可幂等回执，但不等于作品完成。completion_state仅在用户明确执行已授权的完成动作时才可标记USER_MARKED_COMPLETE；到达末章、离开页面、浏览器关闭、导航、超时或停留均不得推断完成/结束。


##### W-03｜watch_sessions迁移、RLS与历史孤儿隔离（HOLD）

- **Mapping/最终裁决：** W-03；`HOLD + ADAPT`；H-04/H-05。
- **设计来源：** WATCH规范V1.1 §2/§4/§6/§9；PERSISTENCE §6.4；SECURITY §12.4。
- **专业合同：** PERSISTENCE、SECURITY、API。
- **当前工程事实：** 目标迁移202611020900_kad1_watch_revision_isolation未应用；真实表只有work_id/playhead/updated_at；RLS开启但0策略；2条历史行缺Owner/Revision。不得假设GitHub migration等于云端已应用。
- **施工处理：** ADAPT方向仅是未来对齐真实Schema、Route和隔离策略；先只读核对迁移账、表结构、约束、行数、备份与调用方，再提交最小迁移候选；本轮不执行。
- **数据/API/事件/权限：** 两条历史记录一律隔离为`LEGACY_UNATTRIBUTED`；不得推测用户、作品、Revision、设备或时码单位；Owner/Revision/device scope必须由可信服务端确定。
- **依赖/责任：** Persistence/DB Owner、WATCH/API Owner、Security Owner；依赖H-04/H-05及H-09相关权限门。
- **验收/回归：** 迁移账/Schema/约束/RLS策略与Route字段逐列一致；旧行隔离；匿名/跨用户/跨Project拒绝；迁移前后对账、备份恢复和回滚实测；playhead/章节/Revision准确。
- **失败/恢复/回滚：** 迁移预检或回填证据不完整即STOP；回滚按经演练的兼容方案恢复结构/写入入口；不删除历史行、不赋予猜测归属。
- **HOLD/DEFER：** H-04/H-05保持HOLD。
- **专业授权门：** 不应用迁移、不改DDL/Schema/RLS/数据；需Persistence/DB/Security/M5授权及阶段C明确批次。
- **2026-12-20生产复核补充：** 当前mohen-cloud真实表仍只有work_id/playhead/updated_at，2行，PK=work_id，RLS enabled但0 policy、FORCE RLS=false；anon/authenticated/service_role均有表级全权限，mohen_app_runtime无表GRANT。迁移账最新20261209140000，202611020900目标迁移不存在。不得应用旧目标迁移原样。


##### W-04｜私有媒资代理与逐请求rights

- **Mapping/最终裁决：** W-04；`ADAPT_EXTEND + KEEP`。
- **设计来源：** R4 WATCH媒资呈现；WATCH规范V1.1 §2/§6/§9.2。
- **专业合同：** KALC、API、SECURITY、PERSISTENCE。
- **当前工程事实：** 当前服务端代理存在listWatchEligible、资产/原件/权利/hash守卫；2026-12-20生产只读发现1个当前发布媒资引用的display=allowed资产没有对应mohen-private-originals对象元数据，private_originals 91条STORED_VERIFIED中83条无该Bucket对象匹配；实际配置后端与HTTP可用性仍未验证。
- **施工处理：** KEEP服务端私有代理、逐请求资格/rights/original/hash守卫；ADAPT同一WorkRevision内的安全媒资降级与UI失败态。当前媒资不可用时依次选择同Revision内另一个显式引用且display=allowed/对象hash通过的媒资；否则回退到同Revision内独立获准的文字/旁白；若文字也不具备资格则停止消费。禁止跨Revision、跨作品、相似搜索、外部source_url或旧缓存替代。
- **数据/API/事件/权限：** 媒资字节按watch→display显式allowed；出处/来源URL元数据另按access_view显式allowed；摘录按quote显式allowed，三者不可推导。rights_status=cleared或license非空不能替代rights-actions逐动作判定；缺失/unknown/restricted/denied均不展示。每次请求重验当前PublishedPointer/WorkRevision/G5/consumer/purpose/scope/rights/original state/Storage对象存在与SHA/长度；不暴露私有Storage URL，不跨consumer借资格。
- **依赖/责任：** WATCH/M5媒资/Storage Owner；依赖G5资格、rights和原件Hash。
- **验收/回归：** access_view/display/quote分层正反测试；缺失/rights unknown/denied/hash mismatch/Storage missing/transient failure均有安全状态；同Revision合法替代→文字/旁白→停止的回退顺序；不泄露原因/私有URL；撤权后新请求拒绝、缓存不复活；R-09/R-10。
- **失败/恢复/回滚：** Storage/资格失败拒绝媒资；恢复重新核验；回滚关闭媒资入口，不公开原始URL。
- **HOLD/DEFER：** 当前发布引用的1个display=allowed媒资未匹配私有Bucket对象，且Storage后端环境变量/HTTP返回未验证；该媒资必须按不可用处理，直到真实对象与SHA核验通过。云端Storage/HTTP撤权保持NOT_RUN；D-01复杂媒介DEFER。
- **专业授权门：** 不改Storage配置、公开URL或权限；需M5/WATCH/Storage授权。
- **WAT-020｜媒资缺失/权利降级补充：** 媒资状态必须区分NOT_PROVIDED、UNAVAILABLE、RIGHTS_UNKNOWN/RESTRICTED、INTEGRITY_BLOCKED、STORAGE_UNAVAILABLE；这些内部原因码不得暴露可推断私有对象存在性的细节，公共界面统一给出安全的“媒体暂不可展示”状态。rights_status=cleared不能推导access_view/display/quote；来源元数据和source_url须access_view显式allowed，图片/原件字节须display显式allowed，摘录须quote显式allowed。图片请求失败时移除broken image并显示安全回退；若同Revision内文字/旁白仍获准则继续，否则停止消费。


##### W-05｜用户主动收藏、札记与继续体验

- **Mapping/最终裁决：** W-05；`NEW_ENGINEERING + ADD`仅指STC-05 WATCH→Personal Adapter/C-05连接，不代表重建Personal服务；H-14/H-15。
- **设计来源：** R4 WATCH；WATCH规范V1.1 §4/§9.3；Personal Space规范V1.1 §8。
- **专业合同：** SECURITY §12.2、API §10.1/§10.6、PERSISTENCE §6.1/§6.4、EXPERIENCE。
- **当前工程事实：** Personal Save/Note/Collection API与Repository已存在；`personal-api.ts`提供可信Session、TypedRef、Owner防覆盖、幂等键和no-store边界；但`personal-behavior-contract.ts`仍将所有watchEndpoint标记为NOT_CONNECTED，Live Watch收藏/札记/继续体验按钮disabled，Demo只写demoPersonalRepository。Personal API存在不等于C-05接通或W-05通过。
- **施工处理：** 只允许STC-05接入现有STC-04正式Personal行为服务；不得新建Personal API/Repository/Schema/Grant或复制Personal真源。仅在用户明确动作、STC-04服务/Grant/Principal/Owner/Revision门通过后接线；复用WorkRevision TypedRef、精确Revision、chapterRef和安全ReturnAnchor。WAT-014/015/016/018当前无A/B/C实施任务，不得据此新增Live按钮或个人行为功能。
- **数据/API/事件/权限：** 用户主动行为必须有明确事件/回执；观看/停留本身不等于兴趣；保存源对象typed ref和精确Revision；PersonalDataGrant默认DENY。
- **依赖/责任：** STC-04拥有Personal Save/Note/Resume服务、PersonalDataGrant、Principal/Owner/Revision与Receipt；STC-05仅拥有WATCH Adapter/C-05连接。依赖P-02/P-03及H-09/H-10/H-14/H-15；W-02工程门未通过前不得把playhead/WatchSession转换为Personal Resume。
- **验收/回归：** 用户主动点击才写入；取消收藏/撤回札记有回执；幂等；目标端重验权限；无隐式兴趣推断；R-10/R-11。
- **失败/恢复/回滚：** 未登录/无Grant不写；跨Owner拒绝；Revision变化后指向原精确对象并可显示失效；撤权后不可继续读；回滚关闭个人行为接线。
- **HOLD/DEFER：** H-09/H-10/H-14/H-15保持HOLD；WAT-014/015/016/018无A/B/C任务准入；XWK-009仅B线WATCH Adapter要求准入，不代表Personal Live接通。
- **专业授权门：** 不新增个人API/表/权限；需Personal Space/Security/API/Persistence及阶段C授权。

##### 11.7.5 WATCH｜watch_sessions目标结构与两条历史记录隔离

**唯一进度真源：** 继续使用public.watch_sessions，不创建第二套个人观看进度表。Personal Resume只索引WatchSession/Checkpoint和精确作品修订，不复制playhead。当前生产事实仍以§W-02/§W-03为准：真实表仅work_id / playhead / updated_at；KAD1迁移202611020900_kad1_watch_revision_isolation.sql为DESIGN TARGET / NOT APPLIED；生产已有2条无法识别Owner/Revision的历史行。

###### 11.7.5.1 目标字段

| 字段 | 类型 | 约束/语义 |
|---|---|---|
| watch_session_id | uuid | PK；稳定记录ID |
| owner_user_id | uuid | NOT NULL；账户Owner，服务端Session映射 |
| principal_id | uuid | NOT NULL FK → identity.principals；必须与owner_user_id映射一致 |
| work_id | uuid | NOT NULL；正式作品稳定ID |
| revision_id | uuid | NOT NULL；精确WorkRevision |
| scope_type | text | SESSION / DEVICE |
| scope_ref | text | NOT NULL；服务端生成/验证的会话或伪名设备作用域，不存明文设备指纹 |
| playhead_value | numeric(20,6) | NOT NULL；位置数值 |
| playhead_unit | text | NOT NULL；受控单位，如SECOND / MILLISECOND / PAGE / FRAME / PERCENT，实际可用单位由WATCH内容类型合同限定 |
| chapter_ref | jsonb | 可空；章节typed ref，不复制章节正文 |
| segment_ref | jsonb | 可空；片段typed ref，不复制片段正文 |
| version | bigint | NOT NULL DEFAULT 1；乐观并发版本 |
| session_state | text | ACTIVE / ENDED；只由服务端显式动作更新 |
| attribution_status | text | ATTRIBUTED / LEGACY_UNATTRIBUTED |
| ended_at | timestamptz | 可空；仅显式结束动作由服务端写入 |
| completion_state | text | NOT_MARKED / USER_MARKED_COMPLETE；仅用户明确完成动作可标记 |
| exit_reason | text | USER_END / USER_MARKED_COMPLETE；不从页面离开/超时推断 |
| created_at / updated_at | timestamptz | 服务端时间 |

正常ATTRIBUTED记录必须具备Principal/Owner、work_id、revision_id、scope、playhead_value/unit。owner_user_id由Session确定，且必须映射到同一principal_id；客户端不得提交/覆盖。不同Revision、不同scope不得静默共用playhead。playhead单位缺失返回PLAYHEAD_UNIT_REQUIRED，不得推断。chapter_ref / segment_ref只存typed ref和精确定位。

###### 11.7.5.2 唯一性、索引与并发

- 正常记录唯一键：(principal_id, work_id, revision_id, scope_type, scope_ref)，仅覆盖ATTRIBUTED。
- 幂等唯一键由独立append-only watch_session_mutation_receipts承载：(principal_id, idempotency_key)；该对象只保存请求指纹/动作/结果版本/最小响应快照，不保存当前进度playhead；WatchSession仍是唯一进度真源。
- 读取索引：(principal_id, updated_at DESC)、(principal_id, work_id, revision_id, updated_at DESC)。
- 每次更新要求expected_version = version；成功后递增version。版本冲突返回409，绝不覆盖新状态。
- 进度写入至少携带Owner、Work、Revision、Chapter、version、idempotencyKey，符合PLAN §7.2 STC-05第5条；并保留B3 §W-02的Principal/Owner、work/revision、session/device scope与单位分离要求。

###### 11.7.5.3 历史两行隔离

两条无法识别Owner/Revision的生产历史行一律归入LEGACY_UNATTRIBUTED，不猜测Principal、Account、Work、Revision、设备、Session或playhead单位。

1. 迁移前只读导出行数、原始主键/字段摘要、校验摘要并完成受控备份；敏感原值不得写入普通日志。
2. 迁移方案优先在同一事务中将两行原始值完整保留至public.watch_sessions_legacy_quarantine，记录原表主键、原始字段JSON、校验摘要、隔离时间及固定分类；仅在核对隔离行数=2、校验摘要一致后，才可从活动进度集合中排除。若真实约束不允许迁移，须采用等效隔离设计并先修订本节。
3. 隔离记录的Owner、Principal、Revision、scope和playhead_unit均不得补猜；普通Runtime/API/RLS不得读取、更新、恢复或展示；仅受控迁移/审计角色只读访问。
4. 不删除、不归属、不合并到PersonalSave或Resume；迁移前后隔离记录数必须可核对为2。
5. 回滚不得把两行回填给任一用户；隔离证据与原始值完整保留。

依据：PERSISTENCE_BINDING_CONTRACT.md §6.4；SECURITY_ACCESS_CONTRACT.md §12.4—§12.5；B3 §W-02/§W-03/§H-04/§H-05；PLAN §7.2 STC-05第5条；KAD1迁移文件头状态。


###### 11.7.5.4 Session结束、完成与幂等回执

**状态语义：** ACTIVE可继续保存；ENDED由用户显式结束后形成，不得被旧请求复活。completion_state默认NOT_MARKED；只有独立、明确的用户完成动作才可标记USER_MARKED_COMPLETE。END_SESSION只表示结束本次体验，不等于作品完成。ended_at由服务端写入。浏览器关闭、页面卸载、导航、末章到达、停留或超时不得推断用户结束/完成。

**API-081动作语义（兼容现有GET/POST路径）：**
1. SAVE_POSITION（旧POST缺省动作）：仅允许ACTIVE Session；写入精确chapter/segment/playhead_value/unit，要求expected_version与idempotency_key。
2. END_SESSION：用户显式操作；同一事务内保存最终位置、写入ended_at、session_state=ENDED、exit_reason=USER_END及回执；completion_state仍为NOT_MARKED。
3. MARK_COMPLETE：仅当产品明确提供并授权独立用户完成动作时可用；同一事务结束Session并标记USER_MARKED_COMPLETE。当前“结束本次体验”不得被解释为MARK_COMPLETE。
4. ENDED Session不可被SAVE_POSITION更新。用户再次明确继续时创建新的ACTIVE Session；恢复前重新核验当前PublishedPointer、WorkRevision、WATCH consumer/purpose/scope、G5与rights。
5. 每个写操作携带expected_version；冲突409。相同principal+idempotency_key+request_fingerprint重放原回执；同Key不同请求体返回409 IDEMPOTENCY_KEY_REUSED。UNKNOWN_COMMIT_RESULT先按幂等键查询回执，不盲目重试。
6. 回执采用最小append-only逻辑对象watch_session_mutation_receipts，字段包括receipt_id、principal_id、watch_session_id、idempotency_key、action、request_fingerprint、result_version、response_snapshot、created_at；唯一键(principal_id,idempotency_key)。它只承担幂等/审计，不存当前playhead，不成为第二进度源。当前生产未发现通用幂等回执表，不借用Personal write_receipts。

**授权与隔离：** owner_user_id由可信Session派生；principal_id必须与Owner映射一致；scope_ref由服务端生成/验证，不存明文设备指纹。活动Session与回执只向最小应用运行角色开放；anon/authenticated/service_role不得获得直接表访问。mohen_app_runtime必须无BYPASSRLS并由Owner/Principal restrictive策略隔离；DATABASE_URL实际连接角色施工前核实。WatchSession不等同Personal Resume；个人Resume只引用精确Session/Checkpoint，不复制进度，不绕过G6 Grant。

###### 11.7.5.5 2026-12-20生产只读证据刷新

来源：Supabase项目mohen-cloud（ref fwrhxddcpkibsnmddcfl）；本轮只读Catalog/Schema/GRANT/Policy/迁移账查询；未读取两条记录的原始值或个人内容。

| 核验项 | 2026-12-20实际结果 |
|---|---|
| public.watch_sessions | 2行；列仅work_id uuid NOT NULL、playhead numeric NULL、updated_at timestamptz NOT NULL |
| 主键/约束 | PRIMARY KEY(work_id)；未见Owner/Revision/device复合唯一键 |
| RLS | enabled=true；forced=false；Policy=0 |
| 表级GRANT | anon、authenticated、service_role均有SELECT/INSERT/UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER |
| mohen_app_runtime | 角色存在，rolbypassrls=false；对watch_sessions无表级GRANT |
| service_role | rolbypassrls=true；不得作为普通WATCH API运行身份 |
| 迁移账 | supabase_migrations.schema_migrations最新版本20261209140000；未找到202611020900目标迁移记录 |

两条历史行缺少可用于归属的Owner/Revision字段，保持LEGACY_UNATTRIBUTED；不查询/展示原始playhead，不回填、不删除、不并入Personal。Route的DATABASE_URL实际连接角色未由本轮证据确认，不能推断为mohen_app_runtime或service_role。

###### 11.7.5.6 当前代码/目标迁移差异与施工前置

- API Route Blob bacbfd73ff4af3a0118d7ab9e1aca0a85075d8f7按Owner/Work/Revision读写playhead，但资格检查调用listPublished而非listWatchEligible；未覆盖scope、chapter/segment、playhead_unit、expected_version、幂等回执或END_SESSION。
- WatchGallery Blob 51ba93eb8ba40059a040885e0b1949223c2c60a9未调用/api/watch/sessions；进度仅在当前页面内。WatchResumeCard仅承载Demo/显式模型，不是Live API-081接线。
- 迁移202611020900_kad1_watch_revision_isolation.sql Blob 0ad5228266f5226aa89341801e0cce014c15b945标注DESIGN TARGET / NOT APPLIED；只增加session_id/owner_user_id/revision_id和owner+work+revision唯一索引及基本RLS，未实现SESSION/DEVICE scope、playhead单位/章节/片段、CAS、幂等回执、结束状态或两条旧行quarantine。不得直接应用该文件作为完整施工迁移。
- stc05-watch-gallery.spec.ts使用Mock目录并验证进度未接入；mab-m5-watch-revalidation.spec.ts使用synthetic work/mock目录验证作品重验；均不证明真实API-081、数据库写入、RLS或保存/退出/恢复E2E。当前树中未定位到独立API-081真实Route集成测试。
- 后续实施前由Persistence/DB/Security/M5专业Owner核对真实迁移基线、完整目标字段、运行连接角色、备份、旧行隔离、最小RLS/GRANT和回滚；本轮不实施。

---

##### 11.7.12 MOH-005｜声音输出与主动提示偏好（Owner决策已接受）
 
**产品决策状态：OWNER_ACCEPTED｜依据：MAB-OWNER-PD-20261216-01 §PD-03。** 本节是现行产品约束；不得再将MOH-005整体标记为PROPOSED或OWNER_ACCEPTANCE_REQUIRED。产品行为已接受不代表Preference读写、跨设备同步或音频能力已实现。

1. **唯一偏好真源：** 复用现有Personal Preference逻辑域及API_TOOL_CONTRACT §10.1、PERSISTENCE_BINDING_CONTRACT §6.1的既有定义。Preference是账号级偏好真源；不得建立第二套Preference Store、新表或未经既有合同核验的新API/Route。现有uiPreferences的dock/visibility/size/position仅为界面布局状态，不是声音/提示偏好。
2. **作用层级：** 账号级设置构成长期默认偏好；工作面或会话级设置仅可形成当前工作面/会话的临时覆盖。临时覆盖不得静默回写或改变账号级长期偏好。离开相应工作面/会话后，不得将临时值伪装为新的账号默认值。
3. **声音与提示分离：** `audio_muted`只控制音频输出；`proactive_hints_enabled`只控制非用户请求的主动提示。二者互不推导。静音不等于关闭视觉提示；关闭主动提示不阻断用户主动发起的对话、查询或任务响应。
4. **提示类型控制：** 研究建议、一般主动提示、任务通知、审批通知、安全/权限/治理通知应按类型区分。用户可降低或关闭非必要研究建议和一般主动提示；普通静音或主动提示关闭不得屏蔽必须送达的安全、权限、治理及关键审批通知。必须送达类别的具体渠道和投递保障由通知/Host专业合同定义。
5. **用户控制与追溯：** 偏好只能由用户明确设置；不得根据点击、停留、浏览、Agent判断或兴趣候选自动修改。偏好变更应可查看、可恢复，并记录作用范围及变更来源。
6. **默认值边界：** Owner接受了账号级默认偏好及临时覆盖机制，但未在PD-03中指定`audio_muted`或`proactive_hints_enabled`的固定布尔默认值；不得把未指定值伪装成Owner已决定。具体初始值如需产品新增选择，应先检查既有产品默认配置；只有确实构成新产品行为选择时才提交Owner。
7. **技术实现与验收：** 跨设备同步、并发冲突处理、版本/更新时间、失败回退和音频输出能力由API/Persistence/Host专业合同及工程验证定义，不属于本节新增Owner待决。未完成真实读写与同步验证前，局部muted/autoHint状态不得宣称已保存、已跨设备同步或跨会话生效；读写失败不得伪装成功。不得把关闭主动提示误作撤销PersonalDataGrant。

##### 11.7.13 PER-022 / PER-023｜个人数据导出、删除与关系清理（Owner决策已接受）

**产品决策状态：OWNER_ACCEPTED｜依据：MAB-OWNER-PD-20261216-01 §PD-02、§PD-08。** 本节将个人数据导出与删除作为相互关联但操作独立的用户数据权利。不得再将已接受的权利、范围原则或PD-02明确参数标记为PROPOSED / OWNER_ACCEPTANCE_REQUIRED。尚未确定的技术保留参数和工程状态须单独标示，不得反向阻断已接受的用户权利。

**一、个人数据导出（PER-022 / PD-02）**

1. **权利与范围选择：** 用户可自主选择导出其有权导出的个人资料、个人成果、研究记录、对话/会话等数据类别；在导出前展示类别、范围、源Revision、排除项及排除原因。由可信Session→Account→Principal确定唯一请求主体，客户端不得指定或覆盖其他`principal_id/owner_user_id`。
2. **格式与容器：** 导出包采用ZIP容器；按数据类型使用Markdown、JSON、CSV及合法可导出的原始文件格式。Manifest记录数据类别、范围、源Revision、生成时间、排除项/原因及完整性摘要。
3. **权利排除：** 用户发起导出不自动授予其导出第三方原始资料、其他项目成员个人资料、Studio/EXP/WATCH/Knowledge/World源资产原件或其他受限/未授权内容的权利。对来源业务对象仅按既有权利输出TypedRef@Revision及可公开来源摘要；不得复制源原件、他人数据或未授权内容。
4. **交付与有效期：** 仅向同一Principal提供私有、可撤销、可审计的下载入口，不使用公开URL或未经验证的第三方交付。默认下载链接有效期为**7天**；用户可提前撤销。法律、合同或安全要求更短时从其规定。
5. **临时副本清理与审计：** 链接到期或撤销后，应清理临时导出副本；保留必要的最小化操作审计记录。若技术实现无法按期清理，必须如实报告并保持受限，不得假称已删除。成功、失败、过期、撤销均应有可追溯Receipt/审计记录。
6. **工程状态：** 导出范围预览、权限复核、任务状态、文件完整性、失败重试/取消、到期/撤销处理、临时副本清理及审计均为设计要求；本节不表示Export API/Job、文件存储或下载服务已经实现。

**二、个人数据删除与关系清理（PER-023 / PD-08）**

1. **用户删除权与请求范围：** 用户有权删除其有权删除的个人数据。请求范围应区分收藏、个人上传资料、个人创作、单项资产、整个Personal空间及账户/账户注销；这些是可区分的请求对象，不得默认合并成一个无差别级联删除动作。
2. **范围预览：** 执行前向用户展示将处理的Personal自有对象、关系行、Preference、Grant、Resume/Journey引用、缓存/索引/派生副本及可能保留的审计记录，说明影响和不能删除/暂缓处理的原因。
3. **关系与依赖清理：** 按依赖顺序阻断待删除个人数据的新消费，处理相关Grant撤权，并清理该Principal拥有且可删除的Personal关系、自有副本、缓存/索引/派生副本，避免留下可继续访问的孤儿关系。删除请求、执行状态和回执应可幂等、可追溯；部分完成不得以单一success掩盖。
4. **Reference与Copy：** 删除Reference只解除Personal侧关系，不删除源资产；删除Copy只处理独立Personal-owned副本。Studio/EXP/WATCH/Knowledge/World源对象、其他Owner资产、项目原件、证据链及发布指针不得因Personal删除而被无差别级联删除。
5. **必要审计与保留例外：** 必须保留的审计记录应有明确法律、合同或安全依据，并尽可能最小化、去标识化；审计保留不得成为保留无关个人正文的借口。删除回执应区分已删除、等待备份周期清除、依据明确暂时保留及无法删除的具体原因/复核路径。
6. **技术参数与合规实现：** 备份清理窗口、软删除后的延迟硬删除、不可逆清除条件、LegalHold/RetentionHold授权与解除、恢复窗口、审计/Receipt保留期限及账户注销的具体技术流程，依据适用法律和现有专业合同由Security/Persistence/DB专业责任方提出方案并验证。技术参数未验证不构成重新提请Owner确认删除权的理由；若专业核验发现确实新增了产品权利或政策选择，再单独提交。
7. **工程状态：** 现有单对象软删除不等于用户级删除完成；本节不表示DeletionRequest/Job、跨对象清理、备份清除或生产删除已实现。未验证前不得对用户宣称删除已完整完成。

**三、导出与删除的共同约束**

- 两项权利均限于当前可信Principal及其依法/依约可控制的数据；均须范围可见、权限检查、排除项说明、状态/回执和最小审计。
- 导出是生成用户可取回的数据副本；删除是处理用户数据及其个人关系。导出成功不代表删除，删除/撤权也不代表源业务资产所有权转移。
- PersonalDataGrant仅按SECURITY_ACCESS_CONTRACT §12.2控制Agent/Provider对个人数据的授权读取/处理，不替代用户本人导出/删除权利，也不替代源Project访问权。Grant的唯一语义Owner仍为SECURITY_ACCESS_CONTRACT。
- 不新增第二套个人数据权利平台、Preference Store、Mapping、API、表、列、Migration或Storage Bucket；如专业核验确实证明现有服务不能承载，先形成最小差异依据并按既有授权治理。

###### 11.7.13.1 A18 Personal生命周期与L7/L8补充（V1.81）

现行Personal技术V1.2 §9、SECURITY §12.2.2、API §17及Persistence §6.5.7给出精确预览、版本/确认、存储级效果、保留/备份清理/恢复拦截和账户注销独立身份流程。保留现有导出/删除迁移、隔离17/17与线上只读15/15，历史“未实现”仅对应形成时点；当前会话、Copy真实源不得因预览旧文字误称不存在。Owner PD02/08已决：7天默认、ZIP及删除权不重新问；真实保留policy及清理证据未证，正常业务备份30日仅技术候选，不代批准；具体生产删除/账号关闭未执行。L7/L8按L5_L8_CONSUMPTION_FEEDBACK_CONTRACT §6、KALC原consented_feedback及W1权限、W2b1 P08闭包承接；主动提交和真实同意/Reviewer、署名或匿名、撤回与目标D00重新核权，禁止L6自动贡献、直接D01或知识写入。无正式直接Mapping的KNO008/009按A17原责任W6落接点，不扩大M5-01。现行C05及未准入的公共贡献动作保持HOLD/DEFER。

##### 11.7.14 XWK-007｜Studio→Personal Reference / Copy / Private Collection连接合同##### 11.7.14 XWK-007｜Studio→Personal Reference / Copy / Private Collection连接合同

**依据：Owner正式决策MAB-OWNER-PD-20261216-01 §PD-06。** 本节将既有Owner决策定点整合进Personal唯一设计图册；XWK-007仍是跨工作面连接能力，不创建直接Mapping边或新的Mapping ID。

1. **Reference默认：** 仅保存精确TypedRef@Revision与最小来源摘要；每次读取重新核验源Project可见性、源Owner/当前Membership、Revision、rights和consumer purpose。Reference不复制源正文、不转移所有权。
2. **Copy显式：** 仅由用户明确点击/确认触发；源权利、Project策略和当前访问条件允许后，创建独立Personal-owned资产，保存source Ref/Revision、创建动作和来源谱系。不得后台自动复制、不得用Reference冒充Copy。
3. **Private Collection独立：** Personal Collection是Principal私有容器，不是Project Collection；默认不对Project成员或其他Principal共享。
4. **源端不转移：** Studio research_collection与reading_note始终保持Project资产及STC-03责任；Personal关系、Copy或删除不改变Studio源对象。
5. **权利变化：** 源对象撤权、Project成员资格变化、Revision变化或rights变化时，Reference停止展示或重新评估；Copy是否可继续使用由复制时权利许可及后续权利规则决定，不得假定永久授权。
6. **删除边界：** 删除Reference仅解除Personal关系；删除Copy仅删除独立Personal副本；二者都不得删除Studio源对象。
7. **Grant边界：** PersonalDataGrant控制Agent/Provider读取Personal数据的用途/范围，不替代人类用户对Studio Project源对象的访问权；ProjectRole也不自动授予Agent读取Personal数据的Grant。
8. **真源隔离：** Personal札记、收藏、标签、偏好、Journey和用户表达是个人数据/用户贡献，不自动成为Knowledge/World事实、Claim或Evidence；用户贡献必须经过独立证据/来源/资格流程。
9. **验收：** Reference默认不复制；Copy必须显式且独立；Project Owner/Revision/rights可追溯；Personal与Project对象所有权分离；不创建新Mapping边。

##### 11.8 WATCH｜策展作品世界与沉浸消费

**屏幕装配**

- 首次进入：策展作品世界、分类/主题、精选作品和明确的Demo入口。
- 再次进入：优先呈现用户明确保存的继续体验位置；没有个人进度时不伪造。
- 作品页：作品身份、精确WorkRevision、简介、章节/媒资、来源证据、权利状态和相关作品。
- 阅读/观看舞台：沉浸内容、章节导航、时间/空间/对象线索、来源与证据抽屉。
- 相关发现：可由用户主动进入EXP；必须传递WorkRevision和当前章节/对象引用。
- 个人动作：收藏、札记、继续体验必须由用户主动操作并通过PersonalDataGrant；不能把浏览停留自动记为兴趣。

**发布与消费真源**

- 只消费publication.published_pointers指向的精确publication.work_revisions。
- 每次进入作品、读取媒资和恢复进度时重新检查发布指针、资格和权利。
- 不能以works列表中的旧revision、缓存或历史播放链接替代目标端重验。
- 当前WatchGallery.tsx有作品列表/选中作品阅读基础；未调用/api/watch/sessions，当前watch_sessions物理表缺少Owner和Revision，故Live进度保持HOLD。


### 3.7 跨工作面旅程与唯一墨痕（C-01—C-08）

##### C-01｜HOME→EXP

- **Mapping/分类：** C-01；`NEW_ENGINEERING + ADD`。
- **交接对象：** topic/object@revision、question、source refs、focus、origin/return anchor；不传资格/权限。
- **复用/变更：** 复用G-05唯一Envelope和现有HOME/EXP入口；只增加交接适配。
- **异常/验收：** 用户显式发起；目标端重新鉴权；失效对象拒绝；返回锚点精确恢复但不恢复旧授权；来源缺失显示UNKNOWN。

##### C-02｜HOME→WATCH

- **Mapping/分类：** C-02；`ADAPT_EXTEND + ADAPT`。
- **交接对象：** 指定精确WorkRevision、来源情境、HOME策展组/卡片/位置返回锚点。
- **复用：** W-01合法作品读取、G-05最小交接；不另建作品详情真源。
- **异常/验收：** 不能只跳WATCH首页；目标端重验发布pointer/G5/rights；作品撤回后拒绝并回到可用HOME位置。

##### C-03｜EXP↔WATCH

- **Mapping/分类：** C-03；`ADAPT_EXTEND + ADAPT`；WAT-012/XWK-008仅B线交接要求准入，不代表Live代码准入。
- **交接对象：** 用户显式选择的精确WorkRevision TypedRef、chapterRef/timecode、Focus/Source/evidenceRefs和returnAnchor；不得用对象标题、相似文本或Demo objectId替代。
- **复用：** X-01/X-02探索对象、W-01作品身份、G-05 ContextEnvelope/TypedRef/ReturnAnchor/Receipt；不新增第二套跨面Envelope或事件账本。
- **当前main事实：** Live WatchGallery相关探索入口disabled；WatchDemoGallery只生成`/explore?from=watch` Demo对象；ExplorePage将来源对象标为DEMO，不存在Live WorkRevision映射。WatchPage可解析`from=explore`并按精确Work/Revision匹配当前合格目录，但没有真实Live EXP来源。
- **责任：** STC-05只负责WATCH端Adapter与目标端重新鉴权；STC-02负责EXP来源/Focus/Source/返回；G1/G2提供WorkRevision/PublishedPointer，G5提供资格与rights。
- **禁止/验收：** 不传递WATCH资格或Grant、不改作品正文、不将EXP私有会话写入作品；双向目标端分别重新鉴权；Checkpoint过期安全降级。WAT-013/XWK-013为分类7、无A/B/C任务准入，不得推测来源锚点或新建实现任务。

##### C-04｜Studio→Admin→WATCH（HOLD）

- **Mapping/最终裁决：** C-04；`HOLD + ADAPT`；H-01/H-02/H-06/H-07/H-09。历史DEFER仅表示前置未就绪，本轮裁决为受授权门约束的局部适配。
- **设计来源：** R4 Studio/Admin/WATCH连续旅程；Studio、Admin、WATCH V1.1规范；MHKA-02/03/05。
- **专业合同：** KALC、API、SECURITY、PERSISTENCE、AGENT_PRO、H1/H2/H3。
- **历史工程事实（B1核验快照）：** WorkRevision、发布指针、部分审核/消费路径存在；当时记录10张业务表RLS关闭；独立Reviewer/Gate、同一真实作品八维闭环、Runtime/Receipt链未验证。2026-12-11当前为11张，见§13.5。
- **施工处理：** KEEP唯一Studio→Admin→Publication→WATCH真源链；ADAPT缺失的交接/聚合/消费呈现；不得复制Work、WorkRevision、PublicationSnapshot、Gate或作品库。
- **数据/API/事件/权限：** 同一Creator/Project/Root/WorkRevision贯穿；ReviewerDecision、OwnerReleaseConfirmation、独立Gate分开；PublishedPointer必须指向精确WorkRevision；WATCH每次重新检查G5/consumer/purpose/scope/rights。
- **依赖/责任：** Studio、Admin、Publication/WATCH、M5 Gate、Identity/DB、Agent Runtime Owner；依赖H-01/H-02/H-06/H-07/H-09。
- **验收/回归：** 同一真实作品八维链路、独立Reviewer、适用Owner保留决定、发布/撤回、精确Revision消费、跨角色拒绝、撤权/恢复；不得用不同作品拼接PASS。
- **失败/恢复/回滚：** 任一Gate/权限/Revision失败则停止发布/消费；恢复重新核验同一作品链；回滚关闭新交接/发布入口并保留历史审计。
- **HOLD/DEFER：** H-01/H-02/H-06/H-07/H-09保持HOLD。
- **专业授权门：** 不改代码/API/DB/RLS/Gate/Registry/Runner/Runtime；必须按M5和阶段C批次独立授权。

##### C-05｜WATCH↔个人空间（HOLD/DEFER）

**实施核对**　下列工程事实为原审查截面。现况按同对象最新回执核差，WatchSession进度、Personal服务和WATCH主动行为分别取证。按Batch-19所引原裁决逐动作核解除条件，服务存在或安全禁用均不能证明跨面正向通过。

- **Mapping/最终裁决：** C-05；`HOLD + DEFER`；H-03—H-05/H-09/H-10/H-14/H-15。
- **设计来源：** R4 WATCH与Personal Space；WATCH规范V1.1 §4/§9.3—§9.5；Personal Space规范V1.1 §8。
- **专业合同：** SECURITY §12.2/§12.4、API §10.1/§10.6、PERSISTENCE §6.1/§6.4、EXPERIENCE。
- **当前工程事实：** WatchSession/API-081不满足Schema/资格/策略验证；个人空间A—H服务不存在；WatchSession不等价Personal Resume/收藏/札记。
- **施工处理：** 仅保留未来typed ref和用户主动行为设计；当前跨面写入/恢复DEFER，不以观看或停留推断兴趣。
- **数据/API/事件/权限：** 个人行为必须用户主动；只保存源对象typed ref和精确Revision；PersonalDataGrant默认DENY；目标端重新鉴权；WatchSession由WATCH真源拥有，Personal Resume由个人域拥有。
- **依赖/责任：** WATCH、Personal Space、Security/API/Persistence Owner；依赖H-03—H-05/H-09/H-10/H-14/H-15。
- **验收/回归：** 用户主动收藏/札记/继续；跨Owner/匿名/撤权拒绝；Revision失效不恢复；兴趣候选需用户确认；恢复只读合法引用。
- **失败/恢复/回滚：** 个人服务或授权缺失时不写入；撤权后阻断后续访问；回滚关闭跨面个人行为入口，保留原观看记录和合法审计。
- **HOLD/DEFER：** H-03—H-05、H-09/H-10/H-14/H-15保持；不得作为当前可实施链路。
- **专业授权门：** 不修改WATCH进度、个人数据Schema/RLS/API或Agent个人数据访问；需各领域Owner独立授权。

###### C-03/C-06全局交接补充

C-03必须把PDW03-H13逐边证据校验作为EXP↔WATCH关系引用的前置；C-06必须沿G-05的产品/执行Receipt层级，不得将ContextEnvelope或Checkpoint当作授权凭证。所有跨面边都只传typed ref、精确Revision、ReturnAnchor和最小用户意图；目标端重新鉴权，源端撤权不因交接而失效。

##### C-06｜六工作面↔唯一墨痕

- **Mapping/分类：** C-06；`NEW_ENGINEERING + ADD`；H-11。
- **目标：** 六面提供最小情境输入给唯一Host；统一Envelope/Receipt/Checkpoint；用户可控制提示和任务；不建立六套Agent。
- **当前实现分层：** 唯一Host UI、六工作面Adapter注册声明、ContextEnvelopeV1/TaskReceipt/ExecutionReceiptRef/CheckpointRef前端类型存在；Live Host未接/api/mohen/*，无真实任务/事件/Receipt回传，完整Runtime未接通。
- **复用：** G-04/G-05共享组件/协议；各面只提供适配器。
- **验收：** 同一用户跨面仍引用同一任务Root；不同用户/Project隔离；撤权清理受影响上下文；目标端重验权限；静音不影响任务。
- **状态判定：** 六面注册只证接口存在。按§13.6.1验证同一Root跨面反馈，未通过前H-07/H-11仍阻断集成准出。

**A18-W3a 施工补充：** AGENT §9、EXPERIENCE §11.1—11.2、API_TOOL §14及PERSISTENCE §6.5.4明确全局独立会话/信号/摘要/建议/提示与L6 Trace、八连接精确Envelope及实际TaskReceipt，原六面唯一Host和Studio已实证局部Live Task保留；当前五面合法Project绑定缺时拒绝，不推断。Adapter lifecycle按实例挂载/卸载替换，切面/账户清旧订阅。PD03/04/07已决不重复确认，其他个人授权/真实环境门保持。

##### C-07｜HOME→Studio U0（XWK-003 / HOM-013）

- **Mapping/分类：** C-07；NEW_ENGINEERING + ADD；源端责任STC-02，目标端复用STC-03既有Studio U0；ProductLevel前置由G7既有权威链提供。
- **既有Owner决策：** PD-05已批准HOME从用户明确选择的历史/知识对象进入Studio，并将对象、时空背景、来源/证据和用户意图作为初始Brief上下文；用户明确确认研究目标、问题和范围后才创建Project/ResearchTask。本条落实既有决策，不重新发起Owner产品决策。
- **触发：** 用户明确选择一张合格Live知识对象卡片并主动选择“以此为起点进入Studio/开始研究”。仅限当前HOME知识对象TypedRef；不得把PublishedWorkCard、Demo Fixture、字符串connections或未确认附近候选当作Studio知识来源。
- **输入：** 精确typed objectRef@revision、source/evidence refs、topicKey/当前策展视角、用户明确输入的问题/意图、用户主动选择的关联对象（可选）、purpose=studio_work的G-05既有ContextEnvelopeV1及HOME ReturnAnchor。只传最小引用/摘要，不复制完整浏览历史、私有正文或无关个人数据。
- **目标端：** Studio U0接收可编辑Brief草稿上下文；用户可修改、补充或取消。进入Studio/预填草稿不创建Project/ResearchTask；只有用户明确确认目标、问题、范围并提交首份Brief后，才复用现有/api/studio/projects与/api/studio/research-tasks创建真实Project/ResearchTask并返回既有回执。不得新增项目/任务API、Brief真源或第二Studio Agent。
- **来源谱系持久化与幂等：** HOME来源上下文不能只停留在URL、前端状态或短暂ContextEnvelope。用户确认U0后，既有POST /api/studio/research-tasks须接收经schema校验的最小origin_context，并在服务端重新核验每个对象/Revision及其source/evidence引用；复用现有research_brief AssetRevision的payload、sourceRefs、dependencyRefs和ResearchTask checkpoint/task snapshot保存精确对象Revision、来源/证据引用、用户问题/范围、ReturnAnchor及确认结果。当前studio-research.ts的requestHash须覆盖规范化origin_context，防止相同idempotency_key绑定不同来源；重试沿用同一Task/Brief和同一来源谱系。现有实现的sourceRefs/dependencyRefs为空、checkpoint/task snapshot不含HOME来源，属于待定点适配，不代表已接通。不得新增API路径、表/列、第二Brief真源或第二上下文库；无法由既有Asset/Task引用合同承载的引用须先形成API/Persistence专业差异并另行授权。
- **身份与权限：** ProductLevel的creator仅为平台账户级产品能力上限，不是ManagementRole、ProjectRole、Owner、Operator、Agent或独立写入凭据；按API_TOOL_CONTRACT §10.2读取G7权威current_product_level/level_status，并依SECURITY_ACCESS_CONTRACT §12.1、§12.3、§14.3重新校验。ProductLevel不授予ProjectMembership/ProjectRole/Grant。严禁用旧roles.creator、UI按钮、账户状态或Owner/Operator/Agent身份替代ProductLevel决定；不得由HOME创建/任命ProductLevel Approver。
- **GL-013局部限制：** ProductLevel Approver指定/权威来源未解决时，HOM-013的C-07实际Studio入口保持HOLD_PRODUCTLEVEL_AUTHORITY_SOURCE_REQUIRED_NO_NEW_CREATOR_ROLE；不显示可执行的绕过入口，不创建Project/ResearchTask。该局部限制不阻断C-01 HOME→EXP、C-02 HOME→WATCH或其他无依赖G4工作包。
- **返回与失败：** ReturnAnchor至少恢复原HOME主题、cardId、Focus、轨道位置和原对象Revision。用户取消/目标端不可用/产品等级未生效/来源Revision变化/权利撤回时，不创建Project/ResearchTask；返回原HOME上下文并明确原因，旧引用不得静默更新为新Revision。
- **边界：** C-07是HOME→Studio U0源端适配，不是Studio→Admin→WATCH的C-04，不绕过Admin发布链，不创建第二Host/Agent，不扩大C-06唯一Host职责。C-07不属于STC-05 §11.9.1 C-02—C-05施工责任，不将其加入WATCH连接表。

**状态判定：** C-07设计合同已补齐；实际入口受GL-013 ProductLevel authority本地HOLD，Live HOME源卡当前为空；MAB第二阶段可形成完整设计/定点整改依据，不代表Studio入口运行PASS。


##### C-08｜EXP→Studio U0（XWK-004 / EXP-027）

- **连接身份与责任：** C-08是EXP→Studio U0专属连接ID，源端责任为EXP/STC-02，目标端复用既有Studio U0/G1；本节只冻结EXP源端输入与往返合同，不重审Studio U0目标端工程。C-08是跨工作面连接ID，不是308项能力Mapping，不是X-05。
- **与相邻连接的边界：** XWK-001对应HOME→EXP/C-01；XWK-005对应EXP→WATCH/C-03；XWK-008对应WATCH→EXP/C-03；XWK-004对应EXP→Studio/C-08。C-01、C-03的既有合同保持不变；C-07是HOME→Studio且受PD-05约束，C-08不得复用或继承PD-05。
- **触发条件：** 仅在用户于EXP明确选择“进入Studio起草研究Brief/以此对象开始研究”等动作并确认交接范围后发起。Agent建议、打开Studio、浏览停留、候选出现或自动推荐均不构成交接授权。
- **最小上下文：** 复用G-05既有ContextEnvelopeV1，不新建Envelope类型。sourceSurface=exp、targetSurface=studio；actorRef为当前用户TypedRef；sessionRef可选且只作为会话引用；intent/purpose明确为studio_work；scope仅含用户本次确认的研究问题/范围；objectRefs为用户明确选择的对象TypedRef@Revision；sourceRefs/evidenceRefs仅含用户明确选择且可回查的TypedRef@Revision；returnAnchor为EXP安全站内ReturnAnchorV1；保留envelopeId、correlationId、contextVersion、expiresAt、invalidatedAt。禁止传递完整私聊历史、完整Trail/Branch/Checkpoint、未选择候选、原件字节、权限/Grant令牌或未授权个人数据。
- **目标端行为边界：** Studio U0接收可编辑的Brief草稿上下文，用户可修改、补充或取消。进入U0、展示草稿、预览Envelope均不得自动创建Project或ResearchTask。只有用户明确确认研究目标、问题和范围并主动提交后，才复用Studio既有Project/ResearchTask创建链；真实Task创建成功后返回既有TaskReceipt。草稿不是TaskReceipt；不得新增HandoffReceipt或第二Task真源。
- **来源谱系与Revision：** 所有object/source/evidence引用必须保留类型、精确Revision及来源工作面；目标端重新读取并核验对象存在、Revision仍有效、来源/证据未失效、权利/资格适用于本次研究目的。不得以标题/字符串/相似对象替代；Revision变化、来源撤回、资格失效或授权撤回时阻断交接，不得静默切换最新Revision。目标端来源谱系持久化复用其既有Task/Brief/AssetRevision合同；若既有合同不能承载，记录为后续专业差异并另行授权，不在本阶段新增表/字段/API。
- **ReturnAnchor：** 使用现有ReturnAnchorV1字段：surface=exp、safe relative path、viewKey/cardId/cursor/scrollOffset、selectedRef精确TypedRef@Revision、panelState。ReturnAnchor只用于导航和恢复来源位置，不是身份凭证、权限、资格或Grant；Studio返回EXP时必须重新登录/核验来源Revision/rights。失效或过期时返回安全EXP入口并明确提示，不得恢复旧权限或自动选择相似对象。
- **幂等与失败：** 使用Envelope已有correlationId/contextVersion处理重复提交；同一Envelope重试不得创建重复Project/ResearchTask。用户取消、目标端拒绝、过期、失效、权限/资格不足、Revision变化或网络失败时，不创建Project/ResearchTask；保留ReturnAnchor并返回EXP，显示明确原因和可继续动作。
- **权限与隔离：** ContextEnvelope/ReturnAnchor均不是权限Token。Studio目标端必须独立核验登录、ProductLevel适用状态、ProjectMembership/ProjectRole/Grant、目标对象权限及来源/证据rights/qualification；不得从EXP Owner身份、Operator身份、Session或ReturnAnchor继承目标权限。未确认的Agent建议不得进入正式Brief来源。
- **不准入：** 不创建新的Studio入口、Project/ResearchTask API、HandoffReceipt、ContextEnvelope、ReturnAnchor、Schema/Migration/RLS/GRANT或Runtime；不自动写Studio资产/正式知识；不改变C-04发布链；不将EXP私有会话整体写入Studio。
- **与EXP-031的关系：** EXP-031仍按CROSS_CUTTING_NO_SINGLE_MAPPING处理，不创建X-05或任何替代Mapping；C-08只覆盖本条EXP→Studio明确旅程。

**状态判定：** C-08设计补充完成；当前Live EXP→Studio交接未接通，属于已披露工程差异，不阻断MAB第二阶段设计审查准出；目标端Studio U0/G1不在本包重审范围。

---

##### 3.8 M5与身份权限专业施工边界（M5-01—M5-03、AUTH-01—AUTH-02）

**M5-01｜唯一D/L/G与发布消费链（HOLD + KEEP）**
- 唯一生产链仍为D00—D05、L0—L5、G0—G5及既有唯一Runner/Registry；Studio 13类资产、不可变AssetRevision/WorkRevision、CAS、PublicationSnapshot/PublishedPointer、G5消费者资格继续复用。
- 不得创建第二生产链、第二Runner/Registry、第二Gate或平行资产/作品真源。B1历史快照曾记录10张业务表RLS关闭；2026-12-11为11张，现状按H-09，见§13.5。同一真实作品八维未闭环，故M5-01保持HOLD。
- 验收须在获授权的持久非生产环境对同一Creator/Project/Root/真实原件/WorkRevision完成真实链路；本轮NOT_RUN。

**M5-02｜双主体Agent与Provider（HOLD + KEEP）**
- 全局墨痕/产品任务与专业方法/外部Provider执行分层；TaskReceipt、ExecutionReceipt、Checkpoint各有唯一Owner。
- 不新增Agent、Runtime、Provider、账号/密钥/订阅或扩大费用；不把模拟回复/局部ask API当作双主体真实闭环。
- 解除须同一Root下真实Agent与Provider调用、贡献、费用、Receipt、幂等和中断恢复回执；H-07保持。

**M5-03｜H1/H2/H3与19个I组件（ADAPT_EXTEND + ADAPT）**
- H1五母题/45项专业检查、H2七项导演判断、H3验证和19个I组件保持专业合同唯一身份；不把Skill、方法、组件混为一类。
- I组件服务Studio/EXP/WATCH场景；双组件只适用于Studio/EXP/WATCH，不把D/L/G或Gate替换成叙事阶段。
- 验收按实际来源/作品/修订绑定及人文表达职责；浏览器与真实作品验证未运行，H-16/相关M5 HOLD继续。

**AUTH-01｜Session/Principal/Owner/Project/Membership（ADAPT_EXTEND + ADAPT）**
- SECURITY §12拥有身份/权限语义；ProductLevel、AccountStatus、Membership、ProjectRole、GovernanceGrant、PersonalDataGrant、Reviewer和Gate分别核验。
- 当前Session展示/部分Owner helper存在，不代表完整Membership/Grant/RLS；按H-10与H-09复验EXP跨Owner和数据库隔离。
- 每个请求服务端重验主体/Owner/Project/ACTIVE Membership/具名Grant/对象状态；不得由前端或roles数组授权。

**AUTH-02｜Schema/RLS/migration安全（HOLD + ADAPT）**
- 历史快照（现状见H-09）记录11张业务表RLS关闭：control.artifact_content_columns、control.consumption_blocks；publication.editorial_decisions、publication.publication_schedules、publication.publication_snapshots、publication.withdrawals；studio.director_plans、studio.execution_control_events、studio.execution_controls、studio.submission_snapshots、studio.work_revisions。
- public.watch_sessions RLS开启但0策略；public.explore_sessions RLS开启但未发现policy。studio.projects已有Owner策略不能推定子表继承。
- API-081真实Schema/Route不一致；迁移未应用；2条WatchSession历史行无Owner/Revision。所有事实保持HOLD，不在B3改RLS/DDL/数据。

##### 11.9 跨工作面交接

所有跨面交接必须使用ContextEnvelopeV1和TypedRef，不允许只传topic字符串或仅靠路由参数猜测上下文。

| 旅程 | 必须传递 | 返回锚点 |
|---|---|---|
| HOME→EXP | perspectiveKey、cardId、typed objectRef、revision、sourceRefs、evidenceRefs | 原视角、原cardId、轨道位置、选中状态 |
| HOME→WATCH | workId、revisionId、publishedPointerId、rights/qualification状态 | 原HOME卡片与轨道位置 |
| EXP↔WATCH | explorationSessionId、focusRef、evidenceRefs、workId、revisionId、chapterRef | 原探索Focus、trail位置、章节位置 |
| EXP→Studio U0（C-08） | 用户确认的ContextEnvelopeV1：actor/session refs、intent/purpose/scope、精确object/source/evidence TypedRefs@Revision | EXP ReturnAnchorV1（安全站内路径、selectedRef@Revision、view/card/cursor）；目标端重新鉴权；仅用户确认提交后创建既有Task并返回TaskReceipt |
| Studio→Admin→WATCH | projectId、workId、workRevisionId、submissionSnapshotId、decisionId、publishedPointerId | Studio交付阶段/作品修订，或Admin任务详情 |
| WATCH↔Personal Space | workId、revisionId、chapterRef、playhead、watchSessionId、明确的personalAction | 原作品/章节/进度 |
| 任一工作面→MoHen | activeSurface、typedRefs、session/task refs、purpose、scope、returnAnchor | 原工作面、原对象和原视图状态 |

规则：
- ContextEnvelope是上下文，不是权限凭证；目标端必须重新验证登录、Owner、Membership、Grant、资格、权利和Revision。
- ReturnAnchor只允许安全站内路径及稳定对象位置，不得包含秘密或权限令牌。
- 路由跳转不等于业务交接成功；交接必须返回接收确认或明确的HOLD/拒绝。
- 任何版本失效、权利撤销或授权撤销必须使旧上下文失效。



###### 11.8.1 STC-05施工输入、设计权威与当前main证据冻结

本节是STC-05唯一WATCH施工图补充，与原§11.8、§11.9及§3.6/§3.7共同构成执行依据。原屏幕摘要和跨面对象清单继续有效；本节将其细化为可施工、可测试、可验收合同。与本节不一致的旧代码SHA/历史状态只保留其形成时的证据，不得覆盖本节当前main核验事实。

**设计权威及继承：**

| 层级 | 唯一来源 | 当前main Blob SHA | 本任务用途 |
|---|---|---|---|
| 全平台屏幕级基线 | tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html | 0102249b419409ee6696347db81ce9527b0e9435 | WATCH在R4中的真实DOM/CSS/脚本交互基线，不是参考图片 |
| PDW-06正式入口 | tasks/implementation/PDW/PDW-06_WATCH浏览与内容消费工作面完整继承设计正式入口_V0.1.md | a9a54092144b9d5d6c81d5b3d750c39eaee27ab1 | R4签收、R5关闭及WATCH专项继承关系 |
| PDW-06 R5正式收口 | tasks/implementation/PDW/PDW-06_R5_五层交付自检与正式收口报告_V0.1.md | 2d24ac3765e69dd85e65fcb66ca52c04d4d1a6c5 | 关闭状态与交付层级，不作为代码实现证明 |
| WATCH专项技术规范 | tasks/implementation/PDW/唯一设计初稿交付包/技术规范/WATCH/WATCH作品浏览沉浸消费与跨面交接技术规范_V1.1.md | f7ffe7430b76dc9e69a89f3e7fd8da3151e2d21e | 作品身份、观看、媒资、进度、个人动作和跨面语义 |
| PDW-00全局底座正式入口 | tasks/implementation/PDW/PDW-00_全平台统一体验底座设计补强正式入口_V0.1.md | 07b72d3ec958c2b569450212c8c51a65f88c142d | 统一导航、唯一MoHen、低干扰、情境感知、最小上下文及目标端重核 |
| R4交付自检报告 | tasks/implementation/PDW/PDW-06_R4_全平台整合HTML交互原型交付与自检报告_V0.1.md | bda3ed44157decb0104cb56e5747b026bddd87f3 | 原型交付证据；不得替代R4 HTML实体 |

**继承裁决：**

1. PDW-06 R4是PDW-00—06递进设计成果链的唯一全平台整合HTML体验基线；PDW-06 WATCH专项成果补充其业务行为、对象、权限、跨面和异常合同。R4不是孤立的WATCH页面稿，也不是取代专项技术规范的原型。
2. PDW-00对WATCH适用的是同一全局导航、同一全局MoHen、同一交互语法、低干扰可唤起、用户控制、最小上下文交接和目标端重新鉴权；PDW-00不替代WATCH自己的作品世界、章节、证据和沉浸阅读结构。
3. WATCH是策展作品世界，不是播放器入口，也不是第二个HOME。页面内容世界优先；MoHen是全局智能伙伴，不得由WATCH另建Agent或用聊天面板替代作品舞台。
4. R4交互脚本中的模拟进度、模拟收藏/札记、模拟EXP交接和模拟提示仅证明交互意图，不构成Demo Repository、Live API、个人数据服务或权限实现证据。

**当前main代码/测试证据（本次起始HEAD：c2aec6b64f088c112e4fb9cb3e4fa4f9e23ea83e）：**

| 对象 | 当前main路径 | Blob SHA | 已有能力及本次判断 |
|---|---|---|---|
| WATCH路由 | apps/web/app/watch/page.tsx | 67a080089679d09e0ab78fcb378103b77810528a | 公开工作面入口；解析typed entry并渲染WatchGallery |
| WATCH主体 | apps/web/app/watch/WatchGallery.tsx | a257466ed6f4d794b24a0ab17823bab024e8d5df | 作品列表、章节阅读、出处面板、当前章节切换、撤权重验；尚非R4完整策展世界 |
| WATCH样式 | apps/web/app/watch.css | a588eaa5c6188c2eb1507e9b2d02f36075b38a42 | 现有作品列表/阅读布局；需按R4调整，不得把整页做成深色播放器 |
| 入口解析 | apps/web/lib/watch-entry.ts | fc3c8898dff95e851501e2401ec65a81e86d4c60 | UUID Work/Revision、来源白名单、站内return anchor、chapter参数；当前来源仅home/search/explore |
| 合格作品目录API | apps/web/app/api/works/published/route.ts | 4c5414668941eb72b46f055442211ff4c46e1908 | 调用listWatchEligible；是W-01现有合法目录入口 |
| 观看进度API-081 | apps/web/app/api/watch/sessions/route.ts | bacbfd73ff4af3a0118d7ab9e1aca0a85075d8f7 | GET/POST存在；仍调用listPublished，SQL读写物理表不存在的owner_user_id/revision_id列，不能认定可用 |
| 私有媒资代理 | apps/web/app/api/works/media/[assetId]/route.ts | 1f54c0611d0b27839d4a1dd4719919f112bcf53f | 服务端媒资代理、资格/权利/原件/hash守卫存在；云端Storage撤权与缓存行为未实测 |
| 发布读模型 | apps/web/lib/publication.ts | 08e0085fdc72b1ba24cef38426ccf9e6e5210666 | 区分listPublished与listWatchEligible；WATCH目录应复用合格读模型 |
| WATCH发布SQL | apps/web/lib/publication-watch-sql.mjs | 3188dc18488b0b15968f32c23e36f9e1ffd63d24 | 读取PublishedPointer及精确修订；不签发G5资格 |
| 正式发布链 | apps/web/lib/formal-publication-chain.ts | 4962b42216ca79705d8a575953745875937ab527 | 既有Studio/Admin发布适配；不由WATCH复制或绕过 |
| 独立作品消费资格 | apps/web/lib/work-publish-qualification.ts | 144fd429667c0b5a119623386b531054d8ba5ea8 | 资格检查基础存在；须以当前consumer/purpose/scope逐请求核验 |
| 全局MoHen Host | apps/web/app/components/MohenHost.tsx | 4fde330ff8eb32e6c121fb9decd0c9ca6ec23112 | 全局宿主组件存在；WATCH不得创建第二个Host |
| Host Adapter合同 | apps/web/app/lib/mohen/adapter-contract.ts | ce44489c8cf898854dec5f3aa50a9ffb6a21dd31 | 复用STC-01通用适配合同；WATCH只提供工作面适配，不重建C-06 |
| Demo Session | apps/web/app/lib/mohen/demo/demo-session.ts | a7d435541a861fb3a2d215344cc01a74bdc6e44f | 统一DemoSessionV1存在，但无WATCH专属状态域 |
| Demo Fixture | apps/web/app/lib/mohen/demo/demo-fixtures.ts | da1b43c7918e936d6c8673fd95ea2c82b2af9c41 | 全局Fixture/typed refs存在；无完整WATCH策展作品与章节Fixture |
| Demo网络守卫 | apps/web/app/lib/mohen/demo/demo-network-guard.ts | 86cff2c3e2cec1f593f806368e9df1ca359c42dc | 复用既有Demo网络隔离；WATCH Demo不得调用/api/**、Supabase或外部服务 |
| WATCH入口单测 | tests/unit/stc05-watch-entry.test.ts | 3ceca532f6287dda7381c7507bd083d5ccd8cbff | 覆盖UUID、来源白名单、return anchor、chapter边界和href往返 |
| WATCH工作面E2E | tests/e2e/stc05-watch-gallery.spec.ts | d9b0276b288765dcf3adfc009b183bfe4ff349b3 | 覆盖现有目录/章节、C-02入口/撤回失败关闭、C-06注册；明确进度/个人动作未接入、C-03未接入 |
| 撤权重验E2E | tests/e2e/mab-m5-watch-revalidation.spec.ts | 9ec5bb37a34a13cd73dc54142d176348bd0e0823 | 覆盖资格撤回后清空已载入正文、失败关闭、重试、焦点/定时重验 |
| 作品内容解析单测 | tests/unit/watch-studio-content.test.ts | aa778eb4dd86bd67131a8509c09b297aa9d264d7 | 覆盖Studio已发布内容结构解析，不证明完整R4体验 |
| M5公开消费隔离E2E | tests/e2e/mab-m5-public-consumers.spec.ts | e6923829f72a65ed30fda3063f328c18cd2bbf0a | 需隔离Disposable HTTP DB；覆盖G5消费者、发布/撤回与真实服务链；文件默认在缺少隔离环境时skip |

以上SHA均为本轮main回读的当前实体。原B3 §1.1的E-13/E-15等旧SHA保留为历史证据，不得继续作为本次STC-05当前代码基线。



**关键实现位置（行号对应本节冻结的当前main Blob；后续代码提交改变行号时必须重新映射）：**

| 文件 | 关键实现位置 | 证据解释 |
|---|---|---|
| apps/web/app/watch/page.tsx | L13—L14 | 从searchParams解析WatchEntry并装配WatchGallery；路由不承担授权 |
| apps/web/app/watch/WatchGallery.tsx | L92、L157、L180、L221—L229、L431—L436 | selected状态；L157请求/api/works/published；选择作品；章节入口应用；章节导航渲染。文件无/api/watch/sessions调用，故当前页面未接入进度保存/恢复 |
| apps/web/lib/watch-entry.ts | L32—L50、L53—L63 | 解析work/revision/from/return/chapter；来源白名单和安全return anchor；生成WATCH href |
| apps/web/app/api/works/published/route.ts | L7—L9 | 公开目录API调用listWatchEligible |
| apps/web/app/api/watch/sessions/route.ts | L15—L37、L43—L59 | POST/GET API-081；L27/L50仍调用listPublished；L32—L36读写owner_user_id/revision_id，而当前物理表没有这些列 |
| apps/web/app/api/works/media/[assetId]/route.ts | L24—L65 | 服务端媒资GET；L46—L50检查rights/原件；L57—L65检查STORED_VERIFIED、hash并读取已验证Storage |
| apps/web/lib/publication.ts | L421—L449、L449—L491 | listPublished与listWatchEligible的区别及WATCH合格目录过滤 |
| apps/web/lib/publication-watch-sql.mjs | L15—L72 | 从publication.published_pointers读取精确Revision的SQL路径 |
| apps/web/lib/work-publish-qualification.ts | L11—L18 | requireIndependentWorkPublicationG5与requireCurrentWorkConsumerQualification；显式consumer上下文 |
| apps/web/lib/formal-publication-chain.ts | L47—L88、L102—L142、L149—L177、L184—L257 | 精确Revision读取、正式提交/决策、CAS发布指针、撤回及指针移除 |
| apps/web/app/components/MohenHost.tsx | L44—L54 | 全局Host生命周期/订阅；WATCH不得创建第二Host |
| apps/web/app/lib/mohen/adapter-contract.ts | L21—L27、L48 | getContext/getAllowedActions/getReturnAnchor/subscribeTaskState通用合同；只由STC-05提供WATCH Adapter |
| apps/web/app/lib/mohen/demo/demo-session.ts | L40—L56、L79—L107、L122—L149 | DemoSessionV1结构、读取/校验、写入、进入/更新/重置；当前无watchState |
| apps/web/app/lib/mohen/demo/demo-fixtures.ts | L9、L53、L145—L148 | Fixture版本、WorkRevision TypedRef及各工作面引用清单；当前只有WATCH typed ref，没有WATCH策展/章节Fixture |
| apps/web/app/lib/mohen/demo/demo-network-guard.ts | L2—L10、L26、L62—L79、L102—L158 | 禁止Demo调用/api/**、Supabase/Storage/Provider等外部通道；复用既有守卫 |
| tests/unit/stc05-watch-entry.test.ts | L16—L91 | 来源白名单、UUID、return anchor、chapter边界和href往返单测 |
| tests/e2e/stc05-watch-gallery.spec.ts | L37—L124 | W-01当前目录/章节、C-02、C-03未接入、C-05禁用；该测试场景记录的C-06注册1/6是2026-12-11历史E2E观察，不是全仓Adapter声明总数 |
| tests/e2e/mab-m5-watch-revalidation.spec.ts | L4—L41 | 撤权/资格失败后清空正文、重试、焦点/定时重验和章节出处E2E |
| tests/e2e/mab-m5-public-consumers.spec.ts | L8—L124 | Disposable HTTP DB门控；覆盖G5公开消费与撤回，默认缺少MOHEN_E2E_ISOLATED时skip |

###### 11.8.2 R4屏幕结构与完整用户旅程施工合同

**A. WATCH作品世界（首次进入）：**

1. 全局顶部导航保持可见，WATCH当前工作面状态正确；全局MoHen印记只由根布局单例提供。
2. 页面主舞台先表达“经过策展的作品世界”，包含策展主题/导语、内容分类或主题筛选、精选作品组、作品卡片和可信来源/作者信息。作品卡片是作品入口，不是播放器缩略图列表。
3. 首次进入没有合法观看进度时，不出现伪造的“继续观看”。可以展示策展精选、主题探索和明确的Demo提示；Live目录为空时保留舞台结构并显示真实空状态。
4. 每张作品卡至少展示标题、作者/来源、内容类型、版本/发布身份、简短导读、可用媒资/章节提示和当前消费资格状态。卡片上的资格状态仅为展示信息，不是访问授权。
5. 用户点击作品卡后，进入对应精确WorkRevision的作品沉浸页；不能仅改变卡片选中态而仍显示其他修订内容。

**B. WATCH再次进入：**

1. Demo模式优先从当前DemoSession的WATCH命名空间恢复最近明确打开的作品/章节/阅读位置；不跨用户、不跨DemoSession恢复。
2. Live模式只有在W-02/API-081和对应身份/Schema/RLS/GRANT专业门解除并通过真实测试后，才可恢复登录用户的WatchSession。恢复前重新读取当前PublishedPointer、精确WorkRevision、G5/consumer/purpose/scope和rights。
3. WatchSession（WATCH观看进度）与Personal Space Resume（个人继续体验）是两个不同业务域。W-02只负责WATCH自身进度；Personal Resume、收藏、札记及兴趣服务由STC-04的W-05/P-02/P-03合同负责。不得把WatchSession直接当作Personal Resume。
4. 如果进度不可用、修订已失效、用户未登录或权限不足，清晰显示“尚无可恢复进度/当前无法恢复”，仍允许浏览当前合法作品；不回填历史孤儿行、不猜测进度。

**C. 单个作品沉浸页：**

1. 页面包含作品身份/作者/来源、当前精确Revision、导读、章节/媒资主舞台、章节导航、当前章节出处/证据抽屉、相关作品/探索线索、返回来源/作品世界和全局MoHen入口。
2. 阅读主舞台优先呈现作品内容。深青绿/深色仅用于局部沉浸阅读区；页面背景、导航、策展卡片和辅助信息仍继承R4明亮、清润、克制的全局语言。
3. 章节切换必须同步当前章节标识、内容、出处引用、章节位置和可恢复锚点。引用缺失时明确标注“本章未提供可读出处”，不得自动补造来源或将无出处内容包装为已证实史实。
4. 媒资播放/展示必须通过现有服务端代理，按当前请求重新核验资格、用途、rights、原件和hash；不得把私有Storage URL、签名地址或原件字节直接写入客户端状态/上下文。
5. “相关探索”只在当前作品/章节存在合法、可追溯的公开TypedRef和证据边时启用；没有可验证关系时隐藏或显示无建议状态，不把API-029目录前六项伪装成语义关联。
6. 收藏、札记、稍后继续等按钮必须由用户主动触发；未接入STC-04服务前保持禁用并解释原因，不得静默写入本地长期偏好或自动生成兴趣。

**D. 完整旅程：**

| 旅程 | 用户动作 | 预期结果 | 返回/失败行为 |
|---|---|---|---|
| 首次进入 | 从全局导航进入WATCH | 看到完整策展作品世界、精选与主题入口 | 目录加载失败保留舞台并提供重试 |
| 发现作品 | 筛选主题、打开作品卡 | 打开卡片绑定的精确WorkRevision | 指针变化/资格失效时拒绝并回到目录 |
| 沉浸阅读 | 进入章节、切换章节、打开出处抽屉 | 内容、章节、出处与版本保持一致 | 章节无出处明确显示空状态 |
| 继续观看 | 再次进入WATCH | Demo恢复当前Session明确位置；Live仅在W-02合法时恢复 | 进度不可用时不伪造、不阻断合法浏览 |
| 继续探索 | 用户主动点击相关探索 | 向EXP交接合法Focus/Source/WorkRevision和返回锚点 | EXP未就绪时保持禁用/明确HOLD |
| 个人保存 | 用户主动收藏/札记/继续体验 | 交给STC-04个人服务处理 | 服务/Grant缺失时不写入，保留原章节位置 |
| 返回来源 | 用户点击返回来源 | 回到原HOME/EXP/Admin位置及安全锚点 | 锚点失效时退回来源工作面安全入口 |

###### 11.8.3 页面组件、状态机与响应式行为

**组件责任（既有模块优先适配，不重建作品/发布真源）：**

| 模块/文件 | 唯一职责 | 施工动作 |
|---|---|---|
| apps/web/app/watch/page.tsx | 解析入口、建立页面上下文、装配WATCH工作面 | KEEP；仅适配经过批准的typed handoff，不在路由层执行权限判断 |
| apps/web/app/watch/WatchGallery.tsx | 页面状态编排、目录/阅读模式切换、选择与恢复协调 | ADAPT；从当前单一目录/阅读状态扩展为R4策展世界与沉浸阅读双态 |
| apps/web/app/watch/components/WatchWorld.tsx | 策展导语、主题筛选、精选分组、作品卡片轨道 | ADD；只消费ViewModel，不直接请求DB |
| apps/web/app/watch/components/WatchWorkCard.tsx | 单个作品卡及其版本/来源/资格呈现 | ADD；只接受PublishedWorkViewModel |
| apps/web/app/watch/components/WatchResumeCard.tsx | 明确继续观看入口 | ADD；只展示DemoSession或合法WatchSession，不读取Personal Resume |
| apps/web/app/watch/components/WatchReader.tsx | 作品沉浸阅读/观看主舞台、章节切换和返回 | ADD/ADAPT；内容绑定精确WorkRevision |
| apps/web/app/watch/components/WatchEvidenceDrawer.tsx | 当前章节出处、来源和限制信息 | ADD/ADAPT；只展示可追溯引用，不推断出处 |
| apps/web/app/watch/components/WatchRelatedExploration.tsx | 经验证的EXP交接建议 | ADD；无合法关联边时显示空状态或禁用 |
| apps/web/app/watch.css | WATCH专属R4样式、布局与断点 | ADAPT；保留全局Token，不把深色扩展到全页 |
| apps/web/lib/watch-entry.ts | typed ref、来源白名单、return anchor解析 | ADAPT；C-04来源白名单须等STC-03链路就绪后再启用 |
| apps/web/lib/watch-demo-repository.ts | WATCH Demo读写统一DemoSession命名空间 | ADD；禁止独立localStorage/IndexedDB和网络写入 |
| apps/web/lib/watch-view-model.ts | PublishedWork/WorkRevision/章节/出处到页面模型的纯适配 | ADD；不产生资格、不持有数据库权限 |
| apps/web/app/api/watch/sessions/route.ts | API-081唯一WATCH进度入口 | HOLD；本任务不修改，不得在物理Schema不匹配时继续调用 |
| apps/web/app/api/works/media/[assetId]/route.ts | 私有媒资服务端代理 | KEEP；仅在获授权真实测试证明具体缺口时定点适配 |
| apps/web/app/lib/mohen/demo/demo-session.ts | 全局DemoSessionV1 | 仅允许添加可选、向后兼容的watchState命名空间；不得重构共享Session或覆盖其他工作面状态 |
| apps/web/app/lib/mohen/demo/demo-fixtures.ts | 全局Fixture注册表 | 仅增加WATCH命名空间Fixture及版本登记；不修改其他工作面Fixture身份 |
| apps/web/app/lib/mohen/demo/demo-network-guard.ts | Demo网络隔离 | KEEP；WATCH必须通过既有守卫，禁止绕过 |

组件可以在施工时按既有代码组织微调，但不得改变上述职责、引入第二作品库、第二Host、第二发布真源或个人数据副本。若当前目录结构/组件命名与本表不同，执行方须在代码提交中给出实际落点映射，不要求Owner代做技术映射。

**页面状态机：**

ENTRY → WORLD_LOADING → WORLD_READY / WORLD_EMPTY / WORLD_ERROR

WORLD_READY → WORK_OPENING → REVALIDATING → READER_READY / WORK_UNAVAILABLE / QUALIFICATION_DENIED / REVISION_STALE

READER_READY → CHAPTER_SWITCHING → REVALIDATING → READER_READY / CONTENT_CLEARED

READER_READY → EVIDENCE_OPEN / RELATED_HANDOFF_READY / PERSONAL_ACTION_READY

PROGRESS_IDLE → PROGRESS_PENDING → PROGRESS_SAVED / PROGRESS_FAILED（仅Demo或W-02解除后）

RELATED_HANDOFF_READY → HANDOFF_PENDING → HANDOFF_ACCEPTED / HANDOFF_REJECTED / HANDOFF_EXPIRED

任何发布指针、Revision、资格或rights校验失败时，必须清除当前不再合法的正文/媒资，不允许只显示错误提示却保留已撤权内容。重试必须重新请求当前真源，不得复用失败前的缓存授权。

**响应式和可访问性：**

- 以R4及全局§11.10断点合同为准，至少实测320/375/390/768/1024/1280/1440 CSS px。
- 桌面端：策展卡片横向分组/多尺度排布；阅读页主舞台与章节/出处辅助区并列，但辅助区不得压缩正文。
- 平板端：阅读主舞台优先，章节/出处区可折叠或移至下方；筛选控件可横向滚动。
- 手机端：作品卡单列或单轨；章节导航横向滚动；动作区换行；出处抽屉全宽；不得出现横向整页溢出或固定控件遮挡正文。
- 交互目标触控面积不小于44×44 CSS px；键盘可达、焦点可见、抽屉打开/关闭焦点回收；Escape关闭非破坏性面板；减少动态效果遵循prefers-reduced-motion。
- 全局MoHen印记、全局导航和WATCH固定控件不得互相遮挡；阅读/播放控件不得被Host浮层遮挡。

###### 11.8.4 业务对象、读取模型与数据契约

**既有对象继续作为唯一真源：**

| 对象 | 唯一来源/身份 | WATCH使用方式 | 禁止事项 |
|---|---|---|---|
| Work | 既有作品域Work稳定ID | 作品身份、作者、归属和作品级关联 | 不在WATCH创建第二Work或复制正文 |
| WorkRevision | 精确revision_id + work_id | 正文、章节、媒资引用、内容哈希和修订号 | 不以work_id推断“最新版本” |
| PublishedPointer | publication.published_pointers当前指针 | 解析当前可消费Revision；目标端重新读取 | 不信任客户端传入的pointer/decision/rights状态 |
| PublicationSnapshot/EditorialDecision | 既有Publication治理对象 | 只作为发布链可追溯信息 | WATCH不创建、修改、代签或绕过审核 |
| G5资格 | 独立Gate/qualification读模型 | 每次公开消费按consumer=watch、purpose、scope和当前状态检查 | 不以运营Published状态代替G5 |
| Rights/MediaAsset | 既有来源权利和媒资对象 | 每次媒资请求检查当前display等动作权利、期限、原件/hash | 不默认unknown为allowed，不暴露私有Storage URL |
| WatchSession | WATCH进度域，逻辑身份至少区分主体、Work、Revision及Session/Device scope | W-02解除后记录WATCH自己的播放/阅读位置 | 不作为Personal Resume/收藏/札记真源 |
| ContextEnvelopeV1/TypedRef/ReturnAnchor | G-05唯一公共交接合同 | 跨工作面传递精确对象、来源和返回位置 | 不把Envelope、URL或Receipt当作权限凭证 |
| Personal Save/Note/Resume | STC-04个人域唯一服务 | WATCH只调用/适配STC-04正式接口 | 不在STC-05复制个人服务或个人表 |

**物理表差异必须显式保留：**

1. 当前云端同时存在publication.work_revisions（24行，RLS开启）与studio.work_revisions（5行，RLS关闭）；两者是不同Schema/职责对象，不得混为同一张表。publication.published_pointers有6行，主键为work_id，字段含revision_id、publication_id等；物理表没有名为published_pointer_id的独立列。
2. 因此原§11.9中的publishedPointerId只可解释为“当前PublishedPointer的逻辑引用”，不可擅自新增物理字段。交接至少传Work/Revision稳定TypedRef；如既有服务实际暴露publication_id，可将其作为审计/追踪引用。目标端仍必须重新查询当前指针，任何客户端pointer值都不构成消费许可。
3. rights/qualification可以作为来源端的展示快照/提示，但不得作为目标端授权凭证；目标端必须重新读取当前G5、consumer、purpose、scope、rights和撤权状态。
4. WatchSession的目标字段、版本、章节、设备和幂等语义继续以API_TOOL §10.6、PERSISTENCE §6.4、SECURITY §12.4及B3 §13.3—§13.5为准。本节不新增物理字段、不更改Schema，也不另造API。
5. API-081现行兼容合同保留GET/POST /api/watch/sessions、work_id、revision_id、playhead和既有响应形状；chapter_ref、playhead_unit、device_scope、expected_version、idempotency_key按专业合同显式扩展/版本迁移。Owner由认证上下文确定，禁止客户端指定；游客不得写入共享登录用户进度。
6. 当前Route虽尝试写owner_user_id/work_id/revision_id/playhead并按Owner/Revision冲突更新，但真实表只有work_id、playhead、updated_at，主键只有work_id；因此该Route当前不能形成有效的用户/修订隔离闭环。不得把源码中SQL列名当作物理Schema已存在。



**发布状态与修订生命周期（消费端强制规则）：**

| Work/WorkRevision/Pointer状态 | WATCH目录与新打开行为 | 已打开页面/已有WatchSession处理 |
|---|---|---|
| Draft/未提交 | 不进入公开目录，不可消费 | 不可打开；清除任何误载入内容 |
| Submitted/Pending Review/待决策/退回/拒绝 | 不进入公开目录，不可消费；Admin治理状态不等于Published | 已打开页面重新校验失败即清空正文/媒资并提示当前不可用 |
| Published且当前PublishedPointer指向该精确Revision，G5/rights均通过 | 允许进入公开目录和消费；每次新打开/章节切换/媒资请求重新校验 | 继续消费仍须定期/焦点恢复时重新校验 |
| Withdrawn/Revoked/Pointer已移除/G5失效/rights撤回/原件失效 | 立即从新目录结果移除；新请求拒绝 | 立即清空已载入正文/媒资；不允许依赖缓存继续播放 |
| WorkRevision被新修订替换，PublishedPointer已指向新Revision | 新入口只接受新Revision；旧Revision作为新消费入口判定REVISION_STALE | 旧WatchSession仍绑定旧revision_id，不自动改写/迁移到新Revision；不复制playhead。若既有发布/权利合同明确允许历史版本继续访问，必须使用独立历史版本授权路径；否则隐藏旧Resume并提示“作品版本已更新”，用户打开新Revision从新进度开始 |
| Invalid/Expired/Unknown/资格服务不可用 | 失败关闭，不进入公开目录或新消费 | 清空已载入内容，显示明确错误/重试；不得将Unknown默认为Allowed |

WATCH不得自行创建草稿、待审、已发布或撤回状态；这些状态由Studio/Admin/Publication唯一治理链产生。Published状态本身仍不足以消费，必须同时满足当前PublishedPointer、精确WorkRevision、G5 consumer/purpose/scope、rights和媒资原件/hash条件。旧进度只能保持原Revision身份；本轮不得回填/迁移当前两条无法归属的历史watch_sessions记录。

###### 11.8.5 Demo与Live数据源隔离合同

**Demo模式：**

1. 复用STC-01建立的统一DemoSessionV1、DemoActor、Fixture Manifest和Demo网络守卫；只增加WATCH命名空间，不新建第二套Session/Store。
2. WATCH Demo Fixture至少包含3个可识别的策展作品、每件至少2个章节、作品/修订身份、作者/来源说明、内容类型、合法的示例出处引用、章节位置、媒资占位和明确的Demo标识。示例历史内容必须标记为Demo/示例，不得伪装成真实已发布史实。
3. watchState只保存当前DemoSession内明确的作品/章节/阅读位置、筛选状态、最近返回锚点和Demo操作回执；重置Demo时一并清除。不得持久化到跨用户localStorage/IndexedDB，不得写Supabase。
4. Demo继续观看只证明本Session状态恢复；不得标记为Live观看进度、Personal Resume、真实收藏或真实札记。
5. Demo网络守卫必须断言WATCH不调用/api/**、Supabase、Storage、Provider或外部URL；所有写操作只落到DemoSession内存/会话态。
6. Demo Fixture缺失/损坏时，展示可恢复的空态/错误态，不静默回退到Live数据。

**Live模式：**

1. W-01目录只能读取现有/api/works/published及listWatchEligible；每个结果绑定PublishedPointer当前指向的精确WorkRevision。不得使用静态Demo Fixture作为Live回退。
2. W-02/API-081在H-03/H-04/H-05解除前保持不可用；不得由前端localStorage或共享表伪造跨会话Live进度。
3. W-04沿用服务端私有媒资代理；逐请求重新核验资格/rights/hash；Storage真实撤权与缓存行为未验证前保持NOT_VERIFIED/HOLD。
4. W-05只调用STC-04提供的正式Personal行为接口；没有Grant/身份/服务时不写入。
5. Live目录、进度、媒资和个人行为分别记录证据；Demo PASS不能替代任何Live PASS。

###### 11.8.6 W-01—W-04工程差距矩阵与施工落点

| Mapping | R4/专项要求与当前实现 | 差距分类 | 必要工程补充及代码落点 | 依赖/责任 | 验收证据 |
|---|---|---|---|---|---|
| W-01 | R4策展世界、首次/再次进入、沉浸阅读、章节/出处、相关探索。当前WatchGallery有作品列表/阅读/章节/出处和撤权重验，但无完整策展首页、精选组、Resume卡、Demo Repository和真实相关关系；当前API-025目录可复用 | B：既有实现需扩展交互/状态；C：缺少R4页面组件；E：跨面依赖 | 复用/api/works/published、listWatchEligible、publication.ts；新增WatchWorld/WorkCard/Reader/EvidenceDrawer/ViewModel；WatchGallery.tsx只做编排；Demo数据走watch-demo-repository.ts | STC-05；依赖PublishedPointer/WorkRevision/G5/rights；C-02/03分别依赖STC-02 | 首次进入、再次进入、空目录、撤回/修订失效、章节出处和Demo隔离E2E；R-09/R-10 |

| W-01/WAT-011 | 当前依据页仅呈现媒资provenance字段/来源URL，未形成WorkRevision→Claim/Evidence→SourceVersion→ReadUnit→RawItem的公开证据链；公开目录Route未显示字段级allowlist | B：证据展示不完整；E：依赖G5/rights与上游证据精确绑定；安全边界需核 | 复用现有typed refs；服务端最小公开投影/字段allowlist；引用元数据、quote摘录、原件display分层判权；不复制原件、不公开Storage key/私有URL、不新增第二证据真源 | STC-05负责WATCH呈现；STC-03/知识资产Owner负责上游对象；G5/rights Owner负责资格/权利 | 精确Revision链逐边回读；缺失/unknown/撤权失败关闭；quote/display分层负例；跨Revision/跨Owner/私有原件不得泄露 |
| W-01/WAT-021 | 正式撤回代码路径为append-only withdrawal + 同事务PublishedPointer移除；G5/P08已有依赖/rights/scope/purpose/consumer失效合同；当前生产撤权HTTP/E2E未验证 | A：设计依据已有；E：跨G2/G5/G7；F：真实生产撤权/缓存结果NOT_VERIFIED | 映射至W-01 + G5/P08既有合同，不新增失效表/第二撤回机制；逐项列明受影响publication revision与consumer/purpose/scope，先阻断再复核 | G2/STC-03负责发布撤回；G5/资格Owner负责资格失效；STC-05负责WATCH消费端拒绝 | 撤回/权利变化后新目录、媒资和恢复请求拒绝；无关对象不被全局误伤；旧审计保留；生产HTTP/缓存验证留后续 |
| W-02 | R4继续观看/章节恢复。当前WatchGallery不调用API-081；Route存在但使用listPublished，物理列不匹配且缺少完整资格/rights/版本语义 | F：Live身份/Schema/RLS/GRANT HOLD；B：Route语义与消费资格不一致 | Demo先用DemoSession实现本Session进度；Live只在H-03/H-04/H-05解除后按API_TOOL §10.6和PERSISTENCE §6.4适配API-081，不新建并行进度API | WATCH/API/Persistence/DB/Security Owner；STC-05负责WATCH适配，专业Owner负责Schema/权限 | GET/POST跨用户/跨Revision/跨设备、撤权、并发、幂等、单位/章节和恢复正反测试；未解除前LIVE_HOLD |
| W-03 | 目标迁移、Owner/Revision/设备隔离和历史孤儿隔离。当前目标迁移未应用；真实表三列、PK=work_id、2条历史记录无Owner/Revision、RLS true/0 policy | F：Schema/Migration/RLS/GRANT HOLD | 仅在独立DB/Security授权后，先核迁移账/备份/约束/调用方，再按既有目标迁移和专业合同执行；历史两行逻辑标记LEGACY_UNATTRIBUTED并隔离，不推测归属、不删除 | Persistence/DB/Security Owner；STC-05仅提出消费适配和验证 | 迁移前后对账、回滚演练、RLS/GRANT正反、匿名/跨用户/跨项目拒绝；本任务NOT_RUN |
| W-04 | R4媒资展示、逐请求rights和撤权。现有媒体代理含合格资格/rights/original/hash守卫，但云端Storage撤权/缓存未实测 | A：服务端代理主体已存在；E/F：Storage和真实撤权证据未验证 | KEEP apps/web/app/api/works/media/[assetId]/route.ts；只在获授权隔离测试证明具体缺口时定点适配，不暴露私有URL、不改Storage配置 | STC-05/M5媒资/Storage Owner；依赖G5/rights/hash | 资格/rights撤销后新请求拒绝、缓存不复活、错误/重试；R-09/R-10；当前NOT_VERIFIED |
| W-04/WAT-020 | 现有代理逐请求检查display_right/原件状态/hash；WatchGallery按rights_status=cleared和license呈现媒体，依据面板展示source_url但未显式检查access_view；图片加载失败无明确onError降级。生产有1个当前发布媒资引用的display=allowed资产无Bucket对象匹配 | B：媒资降级/状态表达缺口；E/F：依赖G5/rights/Storage对象和真实后端配置 | 保留私有代理；access_view/display/quote分层；同Revision合法媒资→同Revision获准文字/旁白→停止；无跨Revision/外部URL/旧缓存替代；客户端不泄露具体拒绝原因 | STC-05负责WATCH UI；M5媒资/Storage/Security Owner负责资产、rights与Storage真源；G5负责资格 | 权利缺失/撤销、对象缺失、hash错、Storage失败、同Revision替代、文字降级及停止路径正反E2E；no-store；不公开Storage key/URL |
| W-05 | R4收藏/札记/继续体验。当前按钮禁用、个人服务不存在 | E/F：依赖STC-04与个人数据专业HOLD | 服务主体由STC-04负责；STC-05不新建Personal Repository/API/Schema，只按STC-04正式接口合同提供WATCH端Adapter和用户主动触发 | STC-04提供W-05/P-02/P-03；STC-05只负责C-05连接 | STC-04接口就绪后做C-05正反测试；当前HOLD/NOT_STARTED |

分类含义沿用原B3：A完整实现只需UI适配；B部分实现需补交互/状态/逻辑；C缺前端组件/页面；D缺业务服务/API/数据契约；E依赖其他STC；F专业HOLD。上表不改变原40项Mapping分类及责任归属；同一Mapping可同时存在多种差距类型。

###### 11.8.7 专业HOLD、生产安全边界与施工验收

**当前只读数据库证据（2026-12-06，本轮直接查询Supabase项目，不以历史报告代替）：**

| 对象 | 实际状态 | 工程结论 |
|---|---|---|
| public.watch_sessions | 2行；列仅work_id uuid NOT NULL、playhead numeric、updated_at timestamptz NOT NULL；PK=work_id；RLS开启；0条policy | 不能按用户/Revision/设备隔离，API-081当前读写SQL与物理表不匹配 |
| public.watch_sessions表级GRANT | anon与authenticated均有SELECT/INSERT/UPDATE/DELETE/REFERENCES/TRIGGER/TRUNCATE | 表级授权过宽；RLS无policy意味着不能把这些GRANT解释为当前可安全访问；必须由Security/DB Owner定权 |
| 目标迁移 | 202611020900_kad1_watch_revision_isolation不在当前迁移账本；当前最新迁移为20261203104507 h2_spatial_evidence_coverage_scope | GitHub存在迁移文件不等于云端已应用；不得在本任务应用 |
| public.explore_sessions | RLS开启、0条policy | 作为STC-02相关专业HOLD保留；本任务不修改 |
| publication.work_revisions | 24行，RLS开启 | Publication消费读模型 |
| studio.work_revisions | 5行，RLS关闭 | 与publication.work_revisions不同Schema/职责；属于当前Critical安全Issue，不得混为同一表 |
| publication.published_pointers | 6行，主键work_id；含revision_id、publication_id等，无published_pointer_id列 | 使用Work+Revision及已有publication_id追踪，不臆造pointer主键 |

Supabase Security Advisor历史报告（最新范围见H-09）Critical：11张业务表RLS关闭，分别为control.artifact_content_columns、control.consumption_blocks、publication.publication_schedules、studio.work_revisions、studio.director_plans、studio.submission_snapshots、studio.execution_controls、studio.execution_control_events、publication.editorial_decisions、publication.publication_snapshots、publication.withdrawals。本任务未执行任何DDL、Migration、RLS、GRANT、数据或Storage写操作；不得自动执行Security Advisor建议SQL。启用RLS而不配套最小策略会阻断现有访问，必须由Security/DB Owner先制定权限矩阵、策略和负向测试后另行授权。

**专业HOLD登记：**

| HOLD | 当前责任 | 解除条件 | 未解除前禁止 |
|---|---|---|---|
| H-03/H-04/H-05（WATCH进度） | WATCH/API/Persistence/DB/Security Owner | API-081字段/Owner/Revision/device scope/单位/幂等合同与物理Schema一致；迁移前后对账、RLS/GRANT正反测试和真实API验证通过 | 不启用Live进度保存/恢复，不回填两条历史孤儿行 |
| H-09/H-10/H-14/H-15（个人数据） | STC-04 Personal/Identity/Security Owner | Principal/Account/PersonalDataGrant/Personal服务和撤权策略通过专业审查；STC-04正式交付 | STC-05不新增个人表/API，不把WatchSession当Personal Resume |
| H-01/H-02/H-06/H-07/H-09（Studio/Admin发布链） | STC-03及M5 Gate/Identity/DB/Runtime Owner | 同一WorkRevision的提交快照、独立Reviewer、Owner决策、G5、发布指针、撤回和消费链有真实证据 | 不允许Studio直达WATCH绕过Admin，不伪造审核/发布/资格 |
| G5/rights/Storage | M5 Gate、媒资/Storage/Security Owner | consumer=watch、purpose、scope、rights、hash逐请求检查；撤权后HTTP/缓存正反测试通过 | 不公开Storage URL，不以历史Published状态替代当前资格 |
| E-04/H-07（全局MoHen Runtime） | STC-01/Agent Runtime Owner | 全局Runtime事件、权限、任务Root/Receipt及失败恢复按§13.6.1授权、实现并实测 | STC-05只接入Host Adapter，不创建WATCH Agent或Runtime |
| H-13（EXP证据边） | STC-02/EXP专业Owner | EXP逐边证据引用及来源验证通过 | 不把未经核实的EXP关系作为WATCH推荐或交接依据 |
| H-16（真实浏览器/无障碍） | STC-06最终验收 | 真实浏览器、多视口、键盘、读屏和触控证据完成 | 文档/静态测试不得标浏览器PASS |
| STC-06最终集成 | STC-06 | 按PLAN完成跨面整合、R-01—R-13回归、CI/部署/Owner签收分层 | STC-05不得提前接管全平台集成或最终签收 |
| Vercel Preview/Production/别名切换 | Vercel/Release Platform Owner与STC-06 | STC-06全平台集成验收通过；生产发布另有明确Owner授权；部署SHA与已验收main SHA一致；Preview smoke、回滚/alias方案和监控证据齐备 | STC-05不得创建/升级Preview以冒充产品验收，不得promote/alias/部署生产，不得把CI Build PASS当作产品体验PASS |

###### 11.8.7.1 2026-12-20 WATCH Session生产只读刷新

本节只更新WATCH Session事实，不覆盖2026-12-06历史快照：
- Supabase mohen-cloud ref fwrhxddcpkibsnmddcfl；public.watch_sessions为2行/3列/PK(work_id)，RLS开启但0 policy、未FORCE，anon/authenticated/service_role拥有表级全权限，mohen_app_runtime无表GRANT。
- 目标迁移202611020900未进入生产迁移账；最新迁移20261209140000。
- 两条记录未读取原始值，继续LEGACY_UNATTRIBUTED；不得回填。
- 以上为只读目录证据，不代表Route真实请求通过，也不代表运行权限安全；应用DATABASE_URL角色尚未确认。

###### 11.8.7.2 2026-12-20 WATCH媒资/Storage生产只读刷新（WP-G7-04复核增量）

来源：Supabase项目mohen-cloud（ref fwrhxddcpkibsnmddcfl）；只读查询Storage bucket/object目录、数据库原件/资产引用聚合、RLS/Policy/GRANT、迁移账本、WAL归档状态；未读取原件字节、对象名称、Storage key、source_url或单条资产身份。

| 核验项 | 实际结果 |
|---|---|
| Storage bucket | 仅mohen-private-originals；public=false；file_size_limit=10MiB；允许MIME为PDF/TXT/PNG/JPEG/WEBP/octet-stream；versioning_status=DISABLED；lifecycle_configuration=NULL |
| Storage对象 | 8个对象、合计2,802,011 bytes；8个is_versioned=false、archived_at均为空；8个对象均可按bucket/key匹配数据库登记且metadata size一致；0个孤立对象 |
| 对象完整性元数据 | 8个对象均有ETag，但metadata不含SHA-256；ETag/metadata size不构成字节级SHA验证。本次未下载对象、未重算SHA/长度 |
| studio.private_originals | 97条；91 STORED_VERIFIED、6 PENDING；91条verified中8条与Storage对象key匹配且size一致，83条无Bucket对象匹配；6条PENDING均无对象匹配 |
| studio.asset_revisions | 138条；91条有mohen-private-originals payload_storage_ref，91条均可关联private_originals，但仅8条可匹配Storage对象 |
| 当前Published WorkRevision | 6个当前修订、2个媒资引用、1个不同asset；其中display=allowed的当前引用资产没有对应Bucket对象，必须按MEDIA_UNAVAILABLE处理 |
| Storage访问控制 | storage.buckets与storage.objects均RLS enabled、FORCE RLS=false、0条Policy；anon/authenticated虽有表级CRUD GRANT，但无Policy时不能通过RLS读取行；service_role有完整表级权限且BYPASSRLS=true；mohen_app_runtime无Storage表直接CRUD |
| 原件登记权限 | studio.private_originals RLS enabled；mohen_app_runtime有SELECT/INSERT及受限UPDATE；Owner Policy使用control.current_app_user_id与ACTIVE Project；studio.projects另有Owner RLS Policy |
| 服务端读取路径 | apps/web/app/api/works/media/[assetId]/route.ts先核当前WATCH合格发布引用、asset verified/display allowed、原件STORED_VERIFIED、asset/original SHA一致，再通过private-original-storage.readVerified读取并校验字节；Cache-Control=no-store，失败关闭 |
| 上传/原件工作流 | private-original-repository.mjs以createAppTransaction设置mohen_app_runtime及可信session token，reserve/finalize校验Actor；private-original-storage.mjs使用服务端MOHEN_PRIVATE_STORAGE_SERVICE_KEY并执行不覆盖上传、回读SHA/长度校验。代码存在不等于本轮已验证生产调用；密钥/运行环境实际配置交WP-G7-05/06 |
| Bucket来源 | main存在20261116173500_mab_m5_dev_private_original_bucket.sql，文件注释明确为开发环境且不代表生产发布；生产Migration Ledger共50条、最新20261209140000，该版本不在Ledger。当前Bucket存在，但创建/变更的生产来源尚未由该Migration证明；继承WP-G7-01来源未决，不重开其审计 |
| WAL归档 | 当前pg_settings archive_mode=on、wal_level=logical、archive_timeout=2min；pg_stat_archiver archived_count=1084、failed_count=0、last_archived_time=2026-12-20 14:06:15 UTC。此项只证明WAL归档统计活动，不证明PITR已启用、保留周期有效或存在可用Restore Point |
| 托管备份历史证据 | 2026-12-09 Management API记录：WALG enabled、PITR disabled、restore_points=0、daily_logical_backups=0；本次get_project接口不提供当前备份清单，故当前托管备份/Restore Point状态NOT_VERIFIED |
| 本地备份历史证据 | 2026-12-09本地快照：pg_dump custom 1,485,573 bytes；本地原件84份；当时86条STORED_VERIFIED中84条字节一致、2条本地缺失；快照默认与原件同盘，未证明异盘备份 |
| 数据库恢复演练 | 2026-12-09本机临时库恢复演练PASS：125张自管Schema表及迁移账本目录/行摘要一致；脚本排除Supabase托管Storage Schema和对象字节，不能证明Storage对象、PITR或生产原地恢复可用 |
| Owner存储决策与变化 | 2026-12-09 Owner决定原件暂留本地、不购买云端存储、不补传当时81个本地副本、保留当时Bucket已有3个对象。2026-12-20观察到8个对象；相对历史快照增加5个，但本次未取得新增对象的来源/授权回执，不推断为未授权操作，也不把历史决策解释为本轮上传授权 |

**结论：** 当前8个对象仅完成数据库key与metadata size匹配，未完成字节读取/SHA核验；83条已验证原件无Bucket对象匹配，不能认定永久丢失，也不能认定云端可用。6条PENDING不能升级为已验证。2026-12-09数据库恢复演练不覆盖Storage字节；WAL归档活动不等于可用灾难恢复点。当前发布引用中存在1个display=allowed但Bucket对象未匹配的媒资，必须按MEDIA_UNAVAILABLE处理。任何原件恢复、上传、删除、登记状态变更、Bucket配置或备份策略变更均不在本阶段授权范围内。


###### 11.8.8 未来施工顺序、测试和准出

**施工顺序（仅在对应批次另行授权后执行）：**

1. B0输入冻结：从main重读本节所列文件SHA、当前WatchGallery/API/DB/测试；任何SHA变化先做差异影响分析。
2. B1 W-01 Demo策展世界：复用统一DemoSession/Fixture/Host；新增WATCH Demo Repository、策展首页、作品卡、沉浸阅读、出处抽屉、返回锚点和失败态；不调用Live API。
3. B2 W-01既有Live只读适配：仅消费/api/works/published与现有合法PublishedPointer/WorkRevision；每次打开/切章/恢复重新核验资格；不改发布链/G5。
4. B3 W-04媒资验证：在隔离测试环境验证现有代理、rights、hash、撤权和缓存；需要Storage配置/权限变更时停在专业HOLD。
5. B4 W-02/W-03：仅在H-03/H-04/H-05和DB/Security授权解除后执行API-081与迁移；先备份、核对迁移账、Schema、历史行、调用方和回滚，再逐步迁移/验证；不得先写Route再补Schema。
6. B5 C-02：等STC-02 HOME完成并通过对应验收；从HOME卡片传精确WorkRevision和安全返回锚点，目标端重新核验。
7. B6 C-03：等STC-02 EXP完成、H-13逐边证据门关闭；再实现EXP↔WATCH双向交接。
8. B7 C-04：等STC-03 Studio/Admin真实链与M5 Gate/Identity/Publication授权完成；只允许Admin在正式发布后进入WATCH。
9. B8 C-05：等STC-04 W-05个人服务正式交付；STC-05只做WATCH端Adapter/调用和验证，不重复建设服务。
10. B9 STC-06交接：提供WATCH范围证据给STC-06；全平台集成、跨面回归、最终验收和Owner签收仍由STC-06负责。

**并行约束：** W-01 Demo UI可在不触碰共享Host/其他工作面状态的前提下独立实施；W-04现有代理的隔离测试可独立执行。W-02与W-03必须按Schema→权限→API顺序串行，不得并行写入；C-02/03/04/05必须等各自源/目标工作面与专业门就绪；W-05服务建设归STC-04，不得与STC-05重复并行建设；全平台回归归STC-06。

**最低测试集：**

- 单元：typed refs/来源白名单/return anchor/章节边界；PublishedWork ViewModel；Revision切换；DemoSession恢复/重置；不自动生成兴趣；无效来源和权限状态。
- 集成：listWatchEligible与PublishedPointer精确Revision；G5/consumer/purpose/scope/rights；API-081 GET/POST兼容、Owner/Revision/device隔离、幂等/并发/单位/章节；媒资代理hash/撤权；Personal接口调用不越权。
- E2E：首次进入、再次进入、策展筛选、打开作品、章节切换、出处抽屉、相关EXP交接、个人主动动作、来源返回、撤回/失效、网络失败/重试、空目录、桌面与移动端。
- 安全负测：匿名写进度、跨Owner、跨Project、旧Revision、撤回作品、G5撤权、rights未知、Storage失败、伪造pointer/decision/return anchor、Demo访问/api/**全部拒绝。
- 真实浏览器：320/375/390/768/1024/1280/1440视口、键盘、Escape、焦点、读屏和触控；没有真实运行证据标NOT_RUN/NOT_VERIFIED。
- 生产数据库测试只能使用标记清楚的Disposable isolated DB；不得以Supabase生产库执行迁移演练或写入测试数据。

**STC-05施工图准出：** 以上W-01—W-04、C-02—C-05每项均有设计来源、现有代码证据、实现落点、数据/接口/权限边界、依赖、失败恢复和验收测试；W-05与C-06责任不越界；Demo可独立施工，Live HOLD明确。施工图准出不等于代码开工、产品体验验收或Live生产准出。

###### 11.9.1 C-02—C-05跨工作面连接技术合同

所有连接复用G-05唯一ContextEnvelopeV1、TypedRef、ReturnAnchor和既有Receipt层级。ContextEnvelope/URL/Receipt/Checkpoint只提供上下文与追踪，不授予权限。目标端必须重新核验主体、Owner、Membership/Grant、精确Revision、G5、consumer、purpose、scope、rights和撤权状态。不得创建第二套交接Envelope、事件账本或跨面状态真源。

| 连接 | 起点→终点及用户触发 | 输入对象/稳定标识 | 目标端处理/输出 | 返回、取消、失败恢复 | 责任/依赖与验收 |
|---|---|---|---|---|---|
| C-02 | HOME→WATCH；用户明确点击某张已发布策展卡片 | Work TypedRef（workId+revisionId）；来源surface=home；cardId、perspectiveKey、卡片组/轨道位置作为ReturnAnchor；若现有读模型提供publication_id可作追踪ref | WATCH重新读取当前PublishedPointer和精确WorkRevision，再检查G5/rights；返回WatchEntryAccepted或明确Unavailable/HOLD | 返回HOME原视角、卡片和轨道位置；卡片/Revision失效则显示不可消费并保留HOME可用入口；取消不产生观看进度 | STC-05负责WATCH接收；STC-02负责HOME源端；依赖STC-02 HOME验收及W-01。测试精确Revision、卡片位置恢复、撤回/资格失效 |
| C-03 | EXP↔WATCH；用户明确从EXP Focus/Source打开作品，或从WATCH明确继续探索 | explorationSessionId、focusRef、evidenceRefs、workId、revisionId、chapterRef/timecode、sourceSurface、ReturnAnchor；仅传可公开/可读TypedRef，不传私有EXP正文 | WATCH验证公开作品与章节；EXP验证Focus/Source权限；双方都返回明确接收回执，失败返回拒绝/过期状态 | WATCH→EXP取消或失败回到原作品/章节；EXP→WATCH返回原Focus/Trail位置；Checkpoint过期不恢复旧权限 | STC-05负责WATCH端；STC-02负责EXP端；依赖STC-02 EXP、H-13证据边和W-01。测试双向、失效Focus、撤权、Checkpoint过期 |
| C-04 | Studio→Admin→WATCH；Creator提交后由Admin治理/正式发布，用户仅从Admin发布结果显式打开WATCH | projectId、workId、workRevisionId、submissionSnapshotId、decisionId、PublishedPointer逻辑ref、ReturnAnchor；所有引用仅追踪对象，不代表批准或授权 | WATCH只在当前PublishedPointer存在且G5/rights合格时消费精确Revision；不得接受Studio草稿/提交快照直接进入公开观看 | Admin返回原治理任务/决策详情；发布失败/撤回/资格失效则拒绝消费并回到Admin安全页面；不允许绕过Admin | STC-03负责Studio/Admin源链；STC-05负责WATCH消费；依赖H-01/H-02/H-06/H-07/H-09、M5 Gate/Identity/Publication。测试同一作品端到端、Reviewer/Operator分离、撤回、跨角色拒绝 |
| C-05 | WATCH↔Personal Space；用户明确点击收藏/札记/稍后继续或从Personal Space明确打开作品 | workId+revisionId TypedRef、chapterRef、playhead/WatchSessionRef（仅在W-02合法时）、明确personalAction、ReturnAnchor；不得由停留/滚动自动触发 | WATCH调用STC-04正式Personal行为服务；Personal端重新核验Principal/Grant/Owner/Revision并返回Saved/Rejected/RevokedReceipt；WATCH不直接写个人数据 | 返回同一作品/章节/位置；取消不写入；Grant失效、Revision过期或服务不可用时关闭写入并显示明确状态 | STC-04拥有W-05 Personal Save/Note/Resume服务；STC-05仅拥有WATCH Adapter/C-05连接；依赖P-02/P-03/H-09/H-10/H-14/H-15及W-02可用性。测试用户主动触发、撤权、跨Owner拒绝、Revision失效、幂等 |

**逐项边界补充：**

- C-02：当前HomeDiscoveryStage的Live cards为空，只有Demo路径可由linkForHomeSubject/buildWatchHref生成链接；WatchPage目标端可解析from=home并按当前合格目录匹配精确Work/Revision。XWK-002仅B线要求；Live HOME源端尚未提供真实TypedRef/cardId/perspectiveKey/轨道位置，C-02仍PARTIAL。该源端属于STC-02，G3仅承担W-01目标端接收与失败关闭，不把Demo链接测试写成Live交接通过。
- C-03：WatchPage/WatchEntry允许from=explore并执行精确Revision目标端匹配，但Live WatchGallery入口disabled，ExplorePage/WatchDemoGallery仍使用DEMO objectRef；无Live WorkRevision/Focus/Source双向连接。C-03运行态仍FAIL；XWK-008/WAT-012仅B线需求准入，依赖STC-02 EXP与H-13。
- C-04：当前watch-entry.ts和单测明确拒绝from=studio/admin；这是当前安全失败关闭行为，不应提前放开。只有STC-03发布链、独立Reviewer/Operator和PublishedPointer真实链就绪后，才可添加经过合同批准的Admin来源入口；Studio不得直达WATCH绕过Admin。
- C-05：当前收藏/札记/继续体验按钮禁用，符合HOLD；STC-05不得在WATCH新增个人服务。STC-04交付W-05服务后，STC-05只增加调用适配与跨面测试。
- **C-03准入边界：** WAT-012与XWK-008仅允许B线目标端/接口要求；WAT-013与XWK-013分类7无A/B/C任务准入，不得据此新建源起点锚点、回链服务或Live入口。C-03运行态FAIL不构成MAB设计依据HOLD，因目标端精确引用、重新鉴权、失败与Checkpoint过期规则已明确；Live实施由STC-02/05后续按准入执行。
- C-06：全局Host底座由STC-01负责；STC-05只维护WATCH Adapter提供当前工作面/对象/合法返回锚点。2026-12-11该E2E场景观察到WATCH进入时注册工作面1/6，是单次测试场景的历史观察；§13.6.1核验的6/6是全仓六工作面Adapter源码声明数。两者统计对象不同，不矛盾；均不证明Live Runtime接通。不得由STC-05重复实现Host或宣称Live Runtime已通。

###### 11.9.2 交接事件、状态与逐项验收

每次交接最小追踪信息沿用G-05既有Envelope/Receipt：correlation_id、source_surface、target_surface、actor_ref（仅可信身份存在时）、typed_refs、purpose/scope、return_anchor、created_at/expiry和明确接收结果。不得另建跨面事件表；如既有审计服务可用，按其合同记录；Demo仅在DemoSession记录可重置的模拟回执。

| 场景 | 正向断言 | 负向/异常断言 |
|---|---|---|
| 输入合法 | 目标端解析精确TypedRef并返回接收结果 | 缺work/revision、类型不匹配、伪造pointer/decision全部拒绝 |
| 身份与权限 | 目标端重新读取真实主体与授权 | 匿名写入、跨Owner/Project、Grant撤销均拒绝 |
| Revision | 当前PublishedPointer仍指向传入Revision时可继续 | 指针变化、Revision撤回/过期时清除内容并拒绝旧引用 |
| 返回锚点 | 安全站内锚点恢复原卡片/Focus/章节位置 | 外域URL、脚本、控制字符、过长/过期锚点忽略并回退安全入口 |
| 失败恢复 | 目标端服务恢复后重新查询真源 | 不复用失败前的资格、缓存、旧Receipt或过期Checkpoint |
| 可追溯性 | 通过既有correlation/Receipt可定位源端、目标端和对象版本 | 不得只靠URL字符串或客户端日志认定业务交接成功 |
| 用户控制 | 只有用户明确动作才触发C-02—C-05 | 不自动跳转、不自动保存个人数据、不由观看停留推断兴趣 |

C-02—C-05每项的实施和验收状态必须分别登记；任何一个连接通过不得推定其他连接通过。跨工作面完整集成、R-01—R-13总回归和最终Owner体验签收由STC-06执行。


## 4. 知识生产与人文领域施工合同（KNO）

本章按知识生产逻辑组织领域合同。所有KNO-001—KNO-019稳定ID、原有语义、状态、证据限制及授权边界均保持不变；原第五步写入批次顺序只作为历史过程记录保存在附录C。

#### 19.1 KNO-001｜L0来源与原始资产：来源身份、获取、私有原件、逐动作权利与字节验证

##### 19.1.1 历史结论与证据链

| 证据层 | 原始结论/事实 | 本次处理 |
|---|---|---|
| 原始B3 | §11.5.2只将Source/SourceVersion/Locator列为研究材料抽屉内容；§11.5.4列来源选择/获取、附件和Asset Registry入口；§13.2—§13.5提供通用API、数据、权限边界 | 原条款保留；本节补D00施工映射 |
| 第二步初轮 | 矩阵V5.04 KNO-001：FE/BE/DATA部分实现，E2E无法验证，总判断部分实现 | 原始初轮结论保留 |
| 第二步独立复核 | 308项独立复核已完成；KNO-001部分实现判断得到确认，DATA维度存在实现异常/生产对账与关联证据不足 | 与初轮分列，不覆盖初轮 |
| 第三步生产证据 | 台账V0.26 §1、§18、§27—§28：studio.private_originals 97条，91条标记STORED_VERIFIED、6条PENDING；指定Bucket当前8个对象；91条中8条匹配、83条未匹配；89/97条与RawItem元数据联合匹配；实际对象字节和逐条SHA-256未复算 | 83条未匹配不等于永久丢失；91条登记状态不等于当前字节可读 |
| 第三步结构化关联 | 台账§28：57条source.sources、134条source.source_versions、194条source.raw_items；父级关联未发现孤立项；MaterialEvidence 178条中仅11条同时具有SourceVersion、RawItem、ReadUnit三项关联 | KNO-001负责L0来源/原件根身份；KNO-011负责下游Evidence谱系，不重复计数 |
| 第四步反向审查 | 矩阵V5.04 §4.35：依据缺项，需要定点补充 | 本节补充，不改第四步原判 |
| 生产HOLD | 准备审查报告HOLD #01（B类）：对象匹配、字节/SHA、备份/恢复未验证 | 目标可设计；生产对象对账/恢复/修复继续HOLD |

##### 19.1.2 架构及专业合同依据

- MHKA-03 §2—§3：L0唯一语义为来源身份、获取线索、文件版本、原始字节及权利/来源依赖；来源登记不等于原件成功获取或获得公开展示权。
- MHKA-03 §9、§11：复用source/evidence/world/meaning/read_model/control既有物理域；L0—L8是逻辑职责，不要求按层新建表；物理映射由MHKA-05及PERSISTENCE合同承担。
- MHKA-05 §1—§2：优先KEEP/ADAPT apps/web、packages/data-access、pipelines及现有Supabase对象；只有证据证明缺失才ADD。
- DATA_CONTRACT §1—§6：L0 source_asset、Source/SourceVersion/RawItem精确引用、来源权利、G0资格及失败边界；L0登记不自动成为L1读取或L2证据。
- PERSISTENCE_BINDING_CONTRACT §1—§5、KAD1-A/P0：复用source.sources、source.source_versions、source.raw_items、现有Provider Registry与acquisition-intents；resource_id、method_id+method_version、attempt_id与source/raw_item@revision+asset_sha256关联；取得尝试追加不覆盖；D00是L0候选及其生产过程的唯一写入责任方，独立G0签发资格。
- API_TOOL_CONTRACT：可信Session/Actor派生、请求幂等、expectedVersion、稳定错误码和未知提交结果对账。
- SECURITY_ACCESS_CONTRACT：认证主体、活跃角色、Project、对象Owner、动作、purpose/scope、来源权利和当前资格共同决定访问；Owner/Operator不能绕过G0或读取未授权私有原件。
- AGENT_CONTRACT：Agent只能消费被授权的最小上下文，不得将候选来源直接改写为正式Source或Truth。

##### 19.1.3 M5既有工程能力及KEEP/ADAPT/ADD边界

| 既有能力 | 已有证据 | 本次设计处理 |
|---|---|---|
| Studio来源候选/选择/取得 | /api/studio/research-tasks及source-selection、source-acquisition子路径 | KEEP；补字段、权利、版本、回执和失败状态，不另建来源入口 |
| 附件上传/清单 | /api/studio/attachments；上传受MOHEN_PRIVATE_ORIGINAL_UPLOAD_ENABLED控制 | KEEP/ADAPT；生产激活仍须真实运行证据 |
| 私有原件Repository | private-original-repository具Owner事务reserve/finalize、幂等、source_anchor | KEEP；补生命周期与对账验收 |
| 私有Storage | private-original-storage提供私有对象写入及readVerified字节读取/SHA-256复核 | KEEP；真实字节回读作为验证证据 |
| 来源获取 | source-acquisition按Provider取得；当前可见Commons/SHL适配器不等于通用Provider覆盖 | KEEP/ADAPT；未知载体或无合法适配器必须HOLD |
| 来源登记 | private-source-registration-repository核验Source/Version/RawItem/Rights绑定 | KEEP；补失败关闭、修订和对账规则 |
| 物理数据 | studio.private_originals、source.sources、source.source_versions、source.raw_items、source.read_runs、source.read_units、evidence.material_evidence等 | KEEP；精确列/PK/FK/索引须由获授权工程阶段核当前Schema，不在本设计猜测或执行DDL |
| 取得尝试/Provider目录 | PERSISTENCE合同指向现有Provider Registry、acquisition-intents及既有P0资源/方法/尝试逻辑主库 | KEEP/ADAPT；禁止另造第二资源目录、Provider Registry或Acquisition Intent |

禁止重复建设第二来源目录、第二原件仓库、第二D00 Runner/Registry、第二G0资格表、第二研究任务/Receipt或第二版权系统。

##### 19.1.3.1 当前M5代码、候选Migration与精确接口映射

本节按main当前代码/文件SHA核验；候选Migration不代表已应用到生产。

| 证据对象 | main路径及Blob SHA | 已证实内容 | 状态边界 |
|---|---|---|---|
| Studio附件Route | apps/web/app/api/studio/attachments/route.ts；680119afd3a369469b7d616acf14548b5e78b953 | POST multipart字段project_id、idempotency_key、rights_declared=true、file；Session派生用户；响应original_id、asset_id、revision_id、sha256、byte_size、state、rights_status=declared_unverified。GET project_id返回Owner范围元数据与registration_state；GET original_id返回私有字节 | MOHEN_PRIVATE_ORIGINAL_UPLOAD_ENABLED必须为true；代码存在不代表生产开关/Storage/RLS已通过 |
| Private Original候选Migration | supabase/migrations/20261102140000_mab_m2_private_originals.sql；f8ca30929727aa6af88688e0f92ddf07adad472c | studio.private_originals字段及约束见下；文件明确GitHub-only candidate，禁止未经隔离库/Storage/备份/跨Owner/回滚验证应用生产 | 不得宣称该Migration已生产应用 |
| Private Original Repository/Storage | packages/data-access/src/private-original-repository.mjs；packages/data-access/src/private-original-storage.mjs | reserve/finalize、幂等、私有Key、真实字节readVerified与SHA-256；上传后建立source_anchor修订绑定 | 需以当前代码及真实对象逐条验证 |
| 私有来源登记 | packages/data-access/src/private-source-registration-repository.mjs；supabase/migrations/20261107230000_mab_m2_private_source_registration_source_revision.sql（Blob fde949cb561fd720b72ad3bc14a970aa65dbc92f） | studio.private_source_registration核对PrivateOriginal、RawItem、SourceVersion、Source、Studio AssetRevision的storage_ref、sha256、byte_size、content_type、asset_revision_id，并返回source_id/source_version_id/raw_item_id及修订引用 | 函数Migration的生产应用状态未由文件存在证明 |
| D00获取账候选Migration | supabase/migrations/20261110110000_mab_d00c_source_discovery_ledger.sql；233cc4d4cfd244b80ba3b30512be1fbdcd15ec43 | source.acquisition_attempts追加记录；need_id+method_key+method_version；result_state受控；acquired_verified要求asset_sha256与byte_size非空；append-only，修正另起行 | Migration注释限定本地隔离库；生产应用未证 |
| 唯一权利动作词典 | packages/data-access/src/rights-actions.mjs；2b83bb95632da5decb016542dfe9dfb032e58eb2 | 九动作：access_view、machine_read、retain、download、quote、display、adapt、redistribute、external_processing；四取值allowed/denied/unknown/restricted；缺失=unknown；只有显式allowed放行 | 禁止自造动作词表或从CC/来源类别推断许可 |
| 权利字段候选Migration | supabase/migrations/20261108110000_mab_m5_source_rights_actions.sql；6f3c9ce586a6f65cf0ce053216b0145b750718b1 | source.sources.rights_by_action、rights_evidence；source.source_versions.rights_snapshot；快照非空后不可变 | 候选Migration不代表生产Schema已应用 |
| 字节桥接候选Migration | supabase/migrations/20261102145410_mab_m2_evidence_bridge.sql；2026eee38c139d2befc22904e12b7d1726b1a65f | control.original_bridge_verification_keys；studio.verify_original_bridge_attestation；evidence.read_unit_evidence_links.byte_verification_receipt；studio.bind_private_read_evidence | 是D01读取证据桥接，不是上传阶段通用Receipt；Migration生产状态未证 |

studio.private_originals候选物理字段：original_id uuid PK；project_id uuid FK studio.projects；owner_user_id uuid FK public.users；asset_id uuid unique；asset_revision_id uuid unique且与asset_id复合关联studio.asset_revisions；idempotency_key text长度8—200；storage_bucket固定mohen-private-originals；storage_key unique且必须为project_id/original_id.bin；sha256 char(64)；byte_size bigint 1—10485760；file_name text长度1—200；content_type受六种MIME白名单约束；rights_declared必须true；state仅PENDING/STORED_VERIFIED；verified_at timestamptz；(project_id,idempotency_key)唯一；STORED_VERIFIED必须同时有asset_revision_id和verified_at。PENDING不得已有二者。

source.acquisition_attempts候选物理字段：attempt_id uuid PK；project_id uuid；need_id uuid FK source.source_needs；candidate_ref jsonb object；method_key+method_version FK source.acquisition_methods；execution_environment jsonb object；request_digest char(64)；pagination jsonb object；started_at timestamptz；finished_at可空且不得早于started_at；result_state受not_found/catalog_found/metadata_only/bibliography_only/excerpt/full_text/scan_or_image/restricted/unavailable/acquired_unverified/acquired_verified枚举约束；failure_certainty为CONFIRMED/HYPOTHESIS；byte_size非负；asset_sha256为64位小写hex；source_locator/rights_actions/access_restrictions/dependency_refs/alternatives/cost按json类型约束；correction_of指向旧attempt；append-only触发器禁止UPDATE/DELETE。

当前附件Route的精确错误边界：未登录401；Origin不匹配403；文件/字段不合法400；文件超限413；上传超时408；原件冲突409；Storage不可用503。source-selection Route仅接受JSON candidate_id并校验ResearchTask Owner；source-acquisition Route按已选Provider分派当前Commons/SHL适配器，未知定位失败关闭。不得把当前两种Provider适配器表述为通用采集能力。

##### 19.1.4 逻辑数据对象与关联

以下为逻辑字段合同，不是当前物理Schema清单。

| 逻辑对象 | 必需字段 | 唯一责任/关系 |
|---|---|---|
| Source | source_id、source_kind、canonical_locator、provenance_status、owner_scope_ref、created_at | 来源身份；一个Source可有多个不可变SourceVersion |
| SourceVersion | source_version_id、source_id、version_label、version_identity、content_locator、observed_at、source_published_at（可空） | 精确指向Source；不得用latest替代版本引用 |
| RawItem | raw_item_id、source_version_id、storage_ref、checksum_sha256、byte_size、media_type、created_at | 指向精确SourceVersion；保存原始载体/字节引用，不等同阅读结果 |
| PrivateOriginal（复用既有物理对象） | original_id uuid、project_id uuid、owner_user_id uuid、asset_id uuid、asset_revision_id uuid、idempotency_key text、storage_bucket text、storage_key text、sha256 char(64)、byte_size bigint、file_name text、content_type text、rights_declared boolean、state text、verified_at timestamptz、created_at timestamptz | 物理目标由studio.private_originals承载；owner_user_id由可信Session映射，不接受客户端传入；候选Migration字段不等于生产已部署 |
| AcquisitionAttempt（复用D00获取账） | attempt_id uuid、project_id uuid、need_id uuid、candidate_ref jsonb、method_key text、method_version text、execution_environment jsonb、request_digest char(64)、pagination jsonb、started_at/finished_at timestamptz、result_state text、failure_code text、failure_certainty text、acquired_extent jsonb、byte_size bigint、asset_sha256 char(64)、source_locator jsonb、rights_actions jsonb、access_restrictions jsonb、dependency_refs jsonb、alternatives jsonb、recovery_condition text、cost jsonb、correction_of uuid、created_at timestamptz | 物理目标为source.acquisition_attempts；每次尝试追加一行，修正用correction_of；当前候选Migration以need_id+method_key/version为键，不虚构resource_id列 |
| RightsByAction | rights_ref、subject_ref、asset_ref、action、purpose、scope、territory（适用时）、validity_basis、evidence_ref、status、reviewed_at | 对每个动作独立判断；研究、读取、引用、展示、下载、裁剪/变换、再分发、Provider外传不得合并成rights=true |
| ByteVerificationReceipt（复用既有桥接回执） | evidence.read_unit_evidence_links.byte_verification_receipt jsonb：status、key_version、verified_at、attestation_digest；关联精确original/source_version/raw_item/read_unit/evidence/extent | 仅用于D01私有原件字节桥接；上传阶段由private-original-storage.readVerified真实读回并由Repository finalize；不新增通用Verification表 |
| G0QualificationRef | qualification_ref、source_or_asset_revision_ref、purpose、scope、action、decision_ref | 由独立G0拥有；Producer不得自签PASS |

关系不变量：

1. Source 1:N SourceVersion；SourceVersion 1:N RawItem；RawItem与PrivateOriginal通过精确Storage引用/哈希/字节数绑定，必须可回读。
2. AcquisitionAttempt为追加历史，可有多个失败/重试；成功结果绑定特定SourceVersion/RawItem，不得用后一次重试覆盖早期尝试。
3. RightsByAction按资产版本、动作、用途和范围绑定；某动作许可不推导其他动作许可。
4. G0资格引用精确绑定Source/资产修订及用途/动作；登记、获取成功、Storage验证和G0资格是四个不同判定。
5. RawItem、PrivateOriginal、ReadUnit、MaterialEvidence之间保留可追溯精确引用；KNO-011补齐下游Evidence谱系，不在KNO-001重复定义Claim/Evidence模型。

##### 19.1.5 前端交互与状态设计（FE）

1. 来源发现/候选：展示来源名称、机构/Provider、原始目录或URL、来源类型、版本线索、发现时间、候选状态和未核验提示；候选不能显示为已取得原件。
2. 版本选择：显示Source与SourceVersion独立身份、版次/发布日期/观察时间、内容定位和版本差异；用户选择精确版本。
3. 逐动作权利：分别展示获取、保存、研究读取、引用、公开展示、下载、裁剪/变换、再分发、Provider外传的许可/拒绝/未知状态及依据。未知状态HOLD。
4. 取得过程：展示Provider、Method及版本、Attempt、开始/完成时间、进度、失败原因、重试资格和下一允许动作；重试不得隐藏历史尝试。
5. 原件校验：区分登记存在、Storage对象路径匹配、真实字节读取成功、SHA-256复算一致、G0用途资格通过；不得用一个“已验证”标签替代。
6. 定位与材料使用：展示原件/页码/区域/byte-range等可用定位；不支持的定位类型明确UNKNOWN/NOT_SUPPORTED，不猜测页码或补造定位。
7. 异常/恢复：对象缺失、读取失败、SHA不符、权利撤回、版本冲突、Provider失败分别显示责任对象、阻断动作和恢复入口；不可读原件不得继续呈现为可用材料。

##### 19.1.6 后端服务、事务与状态机（BE）

目标状态机：

DISCOVERED → SOURCE_CANDIDATE → VERSION_SELECTED → RIGHTS_CHECKED → ACQUISITION_REQUESTED → ACQUIRING → OBJECT_RESERVED → OBJECT_STORED → BYTE_READBACK_VERIFIED → SOURCE_REGISTERED → G0_PENDING → G0_QUALIFIED / G0_REJECTED / HOLD

- 上述为目标逻辑状态，不代表当前数据库已有同名枚举；物理映射须核现有Migration/Schema。
- RIGHTS_CHECKED只表示指定动作/用途/范围的权利核验通过；新动作/新用途重新核验。
- OBJECT_RESERVED由现有private-original Repository reserve完成；对象上传成功后不得直接标STORED_VERIFIED。
- OBJECT_STORED仅表示Storage写入调用返回成功；必须真实读取对象字节并复算长度与SHA-256。
- BYTE_READBACK_VERIFIED仅在读回字节长度与登记值一致且SHA-256完全一致时成立；Storage metadata size相等不能替代字节复算。
- SOURCE_REGISTERED必须验证Source、SourceVersion、RawItem、PrivateOriginal及Rights引用一致；Source ID冲突或版本错绑失败关闭。
- G0_QUALIFIED只能由独立G0签发；D00 Producer、Studio Owner、Operator、Agent不得自签。
- HOLD必须带hold_reason、blocking_ref、responsible_owner、evidence_required、next_allowed_action，不得用空状态或成功提示隐藏。

Storage与数据库的非原子事务处理：

1. 先以幂等键创建/取得Attempt及私有对象预留记录。
2. 写入私有Storage对象；Object Key由服务端生成，不接受客户端任意路径。
3. 通过readVerified真实读取对象字节并计算SHA-256、byte_size。
4. 仅在读回一致后完成Repository finalize并绑定RawItem/SourceVersion。
5. Storage写入成功但DB finalize失败，记录UNKNOWN_COMMIT_RESULT或待对账状态；按原idempotencyKey查询，不重复上传、不覆盖对象。
6. DB记录存在但Storage对象缺失，阻断读取/消费并进入对象对账队列；不得自动标记永久丢失或删除登记。
7. SHA/长度不符，隔离对象、保留原始登记与错误回执，阻断下游读取；不得覆盖原件或自动用Provider重新下载替换原版本。
8. 只对明确可重试的Provider/网络失败重试；权利撤回、对象冲突、哈希不符和身份不明不得自动重试。

##### 19.1.7 API合同

当前M5接口及其请求/响应已核实如下，不另建同义Route：

1. POST /api/studio/attachments：multipart/form-data；必需file、project_id(UUID)、idempotency_key(8—200字符)、rights_declared=true。Owner由getSession及签名DB Session派生，不接受owner_user_id。成功201返回original_id、asset_id、revision_id、sha256、byte_size、state、rights_status=declared_unverified。文件MIME仅application/pdf、text/plain、image/png、image/jpeg、image/webp、application/octet-stream；MAX_ORIGINAL_BYTES当前代码常量约束，候选Migration为1—10,485,760字节。
2. GET /api/studio/attachments?project_id={uuid}：返回Owner范围原件元数据、registration_state、source_version_id；不返回Storage Key或私有字节。GET /api/studio/attachments?original_id={uuid}：下载Owner可读原件字节；不签公开URL。
3. POST/GET /api/studio/research-tasks/{id}/source-selection：POST JSON只接受candidate_id；先校验Session、Task Owner/Operator及候选身份；GET返回当前选择。
4. POST/GET /api/studio/research-tasks/{id}/source-acquisition：POST从Task已选候选读取Provider，当前分派Commons或Shanghai Library适配器；GET执行诊断。错误含定位不支持、License未核验、原件未验证、超限、选择变更、readback mismatch、Provider/上游失败。
5. private-source-registration由受控Repository/SECURITY DEFINER函数内部调用，不暴露任意客户端Source/RawItem写接口。

现有Route不足处只在后续授权工程设计中定点扩展：增加显式rights_by_action/rights_evidence/rights_snapshot校验与回执返回；请求必须携带精确SourceVersion及用途/动作；不得从rights_declared=true推导任何九动作许可。写请求沿用现有Session、Owner事务、幂等键和失败关闭；本节不执行扩展。

##### 19.1.8 身份、权限、审计与跨工作面依赖

1. Actor/Principal由可信Session派生；Owner/Project由现有M5对象关系确定；客户端传入Owner ID不能作为授权依据。
2. Project内研究读取同时满足有效Project Membership/Grant、Source动作权利、G0/G1等适用资格及精确对象修订。
3. Studio内部研究读取不等于公开展示/下载/外传许可；WATCH/EXP/Agent必须重新核验各自consumer/purpose/scope/rights/G5。
4. Provider外传单独核验原件/资料权利、项目授权、Provider政策及用户授权；上传不默认允许外部模型处理。
5. 权利撤回、来源版本变化、原件缺失或哈希不符，产生有界失效/暂停请求，阻断受影响动作；不删除历史审计或自动恢复旧许可。
6. D00→D01交接只传精确SourceVersion/RawItem/原件定位/权利/G0引用；D01产生ReadRun/ReadUnit，D02 Evidence再关联读取单元。L0接口不得直接写L1/L2/L3。
7. KNO-011—013负责下游谱系、正反证据和认识状态；KNO-001只提供可靠来源根身份和原件校验。

##### 19.1.9 工程施工验收与真实运行验收

设计施工验收：每个Source/SourceVersion/RawItem/PrivateOriginal/Attempt有唯一ID和精确关联；SourceVersion不可静默覆盖；每个权利动作有独立状态和依据；Storage两阶段、幂等、未知提交对账、哈希不符隔离和失败恢复均有明确责任；M5 ResearchTask/Runner/Registry/Receipt/Source/Asset/G0保持KEEP/ADAPT；前端可区分候选、取得、Storage写入、字节验证、来源登记和G0资格。

真实运行验收必须另取真实环境证据：

1. 获准隔离环境使用合成原件执行上传→Storage写入→真实读回→SHA-256复算→SourceVersion/RawItem绑定→G0申请，留请求ID、对象引用、字节数、哈希、数据库读回和Receipt。
2. 对字节被改变、长度不符、对象缺失、错误Bucket/Key、Source ID冲突、SourceVersion错绑、权利撤回、无Project权限、跨Owner访问分别验证拒绝。
3. 验证Provider失败/超时、Storage成功但DB finalize失败、DB记录存在但对象缺失、重复幂等请求、未知提交结果查询和恢复。
4. 验证Studio研究读取可用但公开消费/下载/Provider外传在无对应权利/G5时被拒绝。
5. 83条未匹配记录逐条形成去向/备份/恢复证据；不得批量回填、重建、删除或改状态制造通过率。
6. 生产Storage字节、SHA、恢复、数据库迁移/权限与生产写入均须另行授权；本第五步不执行。

##### 19.1.10 独立复核与当前结论

设计补充状态：DESIGN_DRAFT_COMPLETE_PENDING_INDEPENDENT_REVIEW。生产83条未匹配对象、字节/SHA复算、D00—D02真实生产E2E仍HOLD；当前main/生产物理列映射须在工程授权后复核。独立复核必须逐字段核对本节与MHKA-03、DATA、PERSISTENCE、API、SECURITY、M5代码/数据库证据；当前尚未取得独立Reviewer签署回执，不标记PASS。

---


#### 19.5 KNO-002｜L1载体读取：ReadRun/ReadUnit、方法计划、定位与可恢复执行合同

##### 19.5.1 历史结论、当前证据与边界

| 证据层 | 原始结论/事实 | 本次处理 |
|---|---|---|
| 第二步初轮与独立复核 | KNO-002总判断为部分实现；独立复核未改变核心判断 | 保留初轮、独立复核两种结论，不把局部Repository能力升级为完整L1 |
| 第三步生产数据 | 当前观测28条ReadRun、263条ReadUnit；ReadRun中17条缺RawItem关联、28条缺上游G0决策关联，另有1条completed记录缺RawItem/G0/engine/version完整上下文；生产运行记录存在68条长期RUNNING的production_runs | 作为设计输入，不据此推断每条读取均失败，也不将RUNNING记录认定为当前活动任务 |
| 当前代码 | 已有private-text-reading-repository与private-scanned-page-reading-repository；文本Repository校验原件字节数、SHA-256、UTF-8 byte range、引用内容及quote hash，并生成确定性ReadRun/ReadUnit身份；C02私有扫描页读取有对应Repository；method-plan-ref校验方法计划引用形状与摘要；private-evidence-stage要求G0批准方法计划，并以独立Gate候选路径提交D01/D02候选 | 复用既有M5与Repository，不另建第二读取引擎；局部文本/扫描页路径不代表C01—C08全覆盖 |
| 专业方法 | C01—C08规范要求先识别载体/复合结构、优先无损原生抽取、工具版本可替换、输出原件定位与可审阅结果，并按用途申请G1 | 方法路线由专业规范决定，工程合同负责可执行、可追溯与可恢复 |
| 生产边界 | Source/RawItem/ReadUnit/Evidence结构化关联、D01—D05身份/恢复、Storage字节与SHA均未解除第三步HOLD | 本节只冻结目标设计；不补写生产关联、不运行读取、不签发G0/G1 |

##### 19.5.2 唯一对象职责与关系

1. Source/SourceVersion：来源身份及不可变来源版本；版本代表来源内容/元数据的确定快照，不等同于一次读取。
2. RawItem：某个SourceVersion下可读取的原始载体或受控子资产；必须可精确回指私有原件对象/字节，不以文件名作为身份。
3. ProductionRun：M5既有生产执行编排层的运行身份，承载授权、调度、恢复和终态；不新建第二Runner或第二生产任务系统。
4. ReadRun：一次针对确定SourceVersion/RawItem、确定方法计划与确定输入指纹的领域读取尝试。一个ProductionRun可协调多个ReadRun；一个ReadRun只属于一个ProductionRun，缺失或多重归属均不得作为完成态。
5. ReadUnit：ReadRun产出的最小可独立审阅、可定位、可交接读取单元。每个ReadUnit必须属于唯一ReadRun，并固定到唯一RawItem/SourceVersion及方法版本；复合载体可有父子单元，但父子关系不得改变原件身份。
6. MaterialEvidence：D02形成的材料观察/证据对象。ReadUnit只是读取产物，不自动等于Evidence；Evidence必须明确引用精确ReadUnit与来源定位，并经D02/G2后续流程处理。
7. GateAudit/GateCandidate：G0批准的读取方法计划和G1用途级资格均由独立Gate服务签发。ReadRun、ReadUnit、Repository、Runner均无权自行生成PASS。

关系约束：ReadRun必须精确绑定SourceVersion、RawItem、G0方法计划快照、方法清单及ProductionRun；ReadUnit必须精确绑定ReadRun、RawItem、SourceVersion、C方法ID/版本、原件定位与输出内容指纹。跨版本复用、隐式latest、仅凭Source ID反推RawItem、从同一文件名猜测来源均禁止。

##### 19.5.3 读取输入清单与方法计划

每次ReadRun启动前形成不可变InputManifest，至少包含：

- source_id、source_version_id、raw_item_id、private_original_ref（仅服务端受控引用，不向客户端暴露Storage Key）；
- original_byte_size、original_sha256、content_type、container/magic_signature、载体结构探测结果；
- project_id、可信Principal/执行身份、适用的G0 GateAudit ID及其精确对象Revision；
- methods[]：method_id（C01—C08之一）、method_version、adapter_id、adapter_version、tool/vendor、model_or_dictionary_version（适用时）、config_hash、license/rights boundary、output_schema_version；
- 主/辅方法关系、复合载体拆分规则、预期页/帧/轨道/行列/记录范围及其分母来源；
- requested_purposes[]、G0批准范围、输入指纹、创建时间、幂等键与correlation_id。

方法计划必须来自G0批准的精确SourceVersion计划；执行时按载体魔数/内部结构核对计划覆盖，不得仅凭扩展名选C。计划缺失、计划摘要不一致、方法未覆盖、工具版本/配置缺失或G0资格不匹配时，在读取原件字节前失败关闭。当前代码已验证C01数字文本与C02扫描页动作存在明确方法映射；C03—C08的完整执行适配与G0覆盖不得由此推定已实现。

##### 19.5.4 ReadRun与ReadUnit最小字段合同

以下是逻辑必需字段及现有物理映射要求，不表示所有字段当前已在生产Schema中存在；工程阶段须先对照真实Catalog确认列、约束与索引，再提出最小Migration，不得按本表直接假定DDL已应用。

**ReadRun（既有source.read_runs优先承载）**

- read_run_id：不可变UUID；
- production_run_id、task_id/run_id/receipt_ref：指向既有M5执行链，至少production_run_id必须唯一且非空；其他引用按现有对象类型精确绑定；
- source_id、source_version_id、raw_item_id、private_original_ref；
- g0_gate_audit_id、method_plan_fingerprint、input_manifest_hash；
- status、attempt_no、parent_read_run_id（重试/恢复来源）、started_at、heartbeat_at、completed_at；
- engine_id、engine_version、adapter_id、adapter_version、toolchain_manifest_hash；
- output_manifest_hash、unit_count_expected、unit_count_created、coverage_summary；
- error_code、error_class、error_detail_ref、retryable、checkpoint_ref；
- idempotency_key、correlation_id、created_by/worker_identity、created_at、updated_at。

**ReadUnit（既有source.read_units优先承载）**

- read_unit_id：不可变UUID；
- read_run_id、source_id、source_version_id、raw_item_id；
- parent_read_unit_id（复合载体/拆分单元）、unit_kind、unit_ordinal、stable_locator；
- method_id、method_version、adapter/tool/config摘要；
- locator_kind与locator_payload：按载体保留字节区间、DOM/章节路径、PDF物理页/印页号/bbox、地图图幅/像素区域、图片区域、音频时码、视频帧时码、结构化行键/列键或现场采集点；不得将用户描述位置冒充机器测量；
- raw_output_ref/raw_output_hash、candidate_output_ref/candidate_output_hash、rendered_preview_ref（适用时）；
- quality_profile_ref、quality_findings、uncertainty_markers、coverage_status；
- output_schema_version、artifact_revision、created_at。

ReadUnit不得把OCR/ASR/模型修订文本覆盖原貌；原始读取、候选修订、人工校订须分层保存并互相回指。定位不可解析或原件SHA不匹配时，该单元状态为HOLD/UNLOCATABLE，不得交给下游作可引用证据。

##### 19.5.5 状态机、异步执行、幂等与恢复

ReadRun状态至少为：

- QUEUED：已通过执行前授权/输入清单检查，尚未开始读取；
- RUNNING：已有worker lease及heartbeat；
- PARTIAL：产生部分ReadUnit，但覆盖范围未完成或存在明确HOLD单元；
- SUCCEEDED：所有预期范围均有可回指ReadUnit，输入/输出摘要读回一致，运行终态与Receipt已持久化；不代表G1 PASS；
- FAILED_RETRYABLE：可重试技术故障，保留错误与Checkpoint；
- FAILED_FINAL：不可重试或超过策略上限，需人工处置；
- CANCELLED：经有权主体取消，记录取消原因与最后Checkpoint；
- RECOVERY_PENDING/RECOVERING：原运行失联/租约过期后进入受控恢复；恢复必须新建attempt并引用原ReadRun，不覆盖历史运行。

每次状态迁移采用expected_version/CAS，记录actor、from/to、reason、event_id、idempotency_key和时间；状态事件追加保存，当前状态为可重建投影。RUNNING必须有有效租约/心跳；超过策略阈值转RECOVERY_PENDING，不得永久悬挂，也不得仅因超时直接宣称失败。重试必须验证原件版本、SHA、G0计划、工具链版本与输入指纹未变化；任何输入变化均创建新ReadRun，不得沿用旧幂等键。

幂等键由稳定输入身份、SourceVersion、RawItem、G0计划指纹、方法/工具版本、范围与参数摘要共同确定。相同请求返回同一ReadRun/结果；不同参数、不同原件版本或不同方法版本必须产生不同身份。并发提交通过唯一约束/CAS阻止重复执行；worker重复投递不得重复创建ReadUnit或Evidence。

##### 19.5.6 C01—C08覆盖与可读交接（FE/API）

- 前端提供读取任务详情：来源版本、原件范围、已批准方法、运行状态、处理覆盖、已生成单元、错误/HOLD、恢复动作与审计回执；不展示内部Storage Key、签名令牌或服务密钥。
- 载体读取工作区按C01—C08呈现原貌与候选结果并列、可定位锚点、工具/方法版本、质量画像、未识别区域、人工校订差异和复合父子结构。
- API由可信Session派生Principal；客户端只能提交对象TypedRef、已批准计划引用、范围、幂等键与明确用户动作，不得指定worker身份、G0/G1结果、ReadRun终态、Storage Key或SHA验证结果。
- 创建/启动/查询/取消/恢复操作均按Project、对象、用途和执行身份授权；ReadUnit读取须校验SourceVersion、RawItem及原件当前访问权，不能因曾经可读就绕过撤权。
- 现有Repository和API优先适配；新增端点仅在现有M5 Route无法承载时才提出，禁止另建第二套D01读取API。

##### 19.5.7 质量、Gate与下游交接边界

1. G1按用途独立裁决：检索、逐字引文、数值、舆图标注、音视频引用等不能由一个通用PASS覆盖。
2. 质量画像必须注明分母来源、抽样策略、样本版本、方法版本、工具版本与校准集；无金标准/无独立样本时标为UNCALIBRATED或HOLD，不填造准确率。
3. ReadUnit可被D02引用的前提：来源/版本/原件链完整、定位有效、原貌可复核、方法与配置可追溯、权利允许、质量范围与用途一致。
4. D02 Evidence必须记录ReadUnit精确Revision/locator及supports、contradicts、contextualizes等关系；ReadUnit本身不作史实主张，不签G2。
5. 任何原件替换、SourceVersion修订、权利撤回、G0/G1资格失效、工具/方法重大变更，都必须阻断旧ReadUnit在受影响用途上的继续消费，并产生影响审计与必要重读任务；历史读取结果保留，不删除或覆盖。

##### 19.5.8 异常、恢复与审计

必须覆盖：原件不存在/不可读、Bucket/Key不匹配、字节数不匹配、SHA不匹配、格式魔数冲突、方法计划缺失/过期/摘要不符、工具不可用/版本漂移、超时、部分输出、定位断链、页/帧/轨道遗漏、质量未校准、权限撤回、worker重复执行、并发CAS冲突、数据库短暂不可用、恢复后输入已变化。

每一异常写入稳定error_code、retryable、对象引用、输入指纹、最后成功Checkpoint、处置主体、重试次数、恢复结果及最终Receipt。恢复失败不得清除原错误；人工介入必须记录理由和范围。审计链至少可从HTTP request/correlation_id追溯至M5 Task/ProductionRun、ReadRun、ReadUnit、GateCandidate/GateAudit、ExecutionReceipt、Checkpoint、恢复事件与终态；缺任一关键链接时标记TRACE_INCOMPLETE，不得声称完整运行闭环。

##### 19.5.9 工程施工验收与真实运行验收（分层）

**工程施工验收（隔离环境）**
- 正常C01/C02路径及C03—C08逐类适配器契约测试；
- 复合载体主/辅方法、父子ReadUnit与页/帧/轨道定位；
- G0计划缺失、计划篡改、方法未覆盖、工具版本变化均失败关闭；
- 原件SHA/字节/范围/引用不一致、定位断链、质量未校准负向测试；
- 幂等重复、并发、worker重投、CAS冲突、部分失败、超时、Checkpoint恢复、取消和最终终态；
- ReadRun/ReadUnit/ProductionRun/Task/Receipt/GateAudit双向关联读回；
- 撤权后读取/恢复/下游消费全部拒绝；旧结果不被静默改写。

**真实生产运行验收（独立授权后）**
- 先确认真实生产DB映射、Schema/Migration来源、Pool身份、Storage对象身份及G0/G1 Gate身份；
- 选取获授权的真实SourceVersion/RawItem样本，逐项复算原件字节数与SHA；
- 执行真实C方法，读回ReadRun/ReadUnit/ProductionRun/Task/Receipt/GateAudit与Runtime日志同一关联链；
- 验证异步重试/恢复、终态、质量用途隔离和撤权传播；
- 生产数据写入、原件读取、Gate签发及部署均须另行授权；本节不构成授权。

##### 19.5.10 当前HOLD与本项结论

KNO-002设计目标可在本节冻结，但生产ReadRun/ReadUnit归因、17条RawItem缺链、28条G0关联缺失、1条completed上下文缺项、68条RUNNING运行记录及D01—D05真实身份/恢复链仍按第三步原分类HOLD。不得以代码存在、隔离测试通过或设计补齐解除任何生产HOLD。KNO-002本节仅为设计补充，正式独立Reviewer签署仍待第五步最终复核安排。


#### 19.7 KNO-003｜L2材料理解与证据化观察：材料证据身份、L1/L2双层定位、版本与G2交接

##### 19.7.1 历史结论与当前证据

| 证据层 | 原始结论/事实 | 本次处理 |
|---|---|---|
| 第二步初轮/独立复核 | KNO-003总判断为部分实现；独立复核确认核心判断，并补充11/178结构化关联及1条Source ID冲突 | 保留初轮与独立复核结论，不将局部读取或证据表存在升级为L2闭环 |
| 第三步生产数据 | 178条MaterialEvidence中仅11条具备三项结构关联，167条缺关联，1条Source ID冲突；Source/SourceVersion/RawItem/ReadUnit关系存在不完整 | 以上作为当前审查观测，不直接修补历史行，不将缺字段推定为某一来源 |
| D02专业主规 | D02负责材料内容理解、H类专业阅读、话语声音/陈述类型/时间层次分离、证据化观察及疑读/转引依赖处理；G2只证明有界材料观察质量，不证明历史主张为真 | 以D02主规和L2/G2合同为唯一专业方法权威 |
| D02持久化合同 | 既有evidence.material_evidence保留；目标扩展reading_units、classification_decisions、read_unit_evidence_links、material_mentions、reading_unit_dependencies；证据修订优先追加新material_evidence行并supersedes旧行 | 本节落实对象语义与M5映射，不另造H类专用表或第二L1读取表 |
| 当前代码 | private-evidence-stage已有observeMaterial、linkReading；Observe路径校验G1当前审计、SourceVersion/RawItem绑定、原件SHA、ReadUnit精确定位，并提交G2候选；当前路径限定H05与C01文字输入，不能证明完整H类、复合材料或L2全部实体已实现 | 明确KEEP/ADAPT与待补缺项，保留G2独立资格门 |

##### 19.7.2 L1与L2对象边界（必须严格区分）

1. L1 ReadRun：一次技术读取运行，属于D01；定位到原始SourceVersion/RawItem及技术方法。
2. L1 ReadUnit：技术读取产生的页、区域、文本范围、音视频时码或其他机器读取单元，属于D01；唯一身份为read_unit_id，受G1用途和范围控制。
3. L2 ReadingUnit：一件作品内部的卷、篇、条目、图幅、新闻版面、嵌套文献或其他专业阅读单元，属于D02；唯一身份为reading_unit_id，可有父子结构、H分类及分类版本。
4. MaterialEvidence：一条材料证据观察及其不可变版本，属于D02；唯一身份evidence_id，表达某来源声音在精确范围内“说了什么/显示了什么”，不是世界实体、事实或D03 Claim。
5. ReadUnitEvidenceLink：把一条MaterialEvidence的一个有序片段精确关联到一个或多个L1 ReadUnit，保存所选区段、G1资格、用途及定位Schema版本。
6. MaterialMention：从材料观察中抽取的人名、地名、时间、物件、数值等字面提及；保留原文、位置、精度和不确定性，不直接生成world.entity_id。
7. G2 GateAudit：针对MaterialEvidence具体Revision、输入指纹、用途与范围的独立资格审查；不得以ReadRun成功、ReadUnit存在、evidence.maturity或旧G2 PASS替代。

强制命名区分：L1字段read_unit_id指向D01读取单元；L2字段reading_unit_id指向D02专业阅读单元。二者不得改名混用、共用一张表或仅凭相同字符串建立关系。MaterialEvidence可同时引用source_version_id、raw_item_id、reading_unit_id，并通过ReadUnitEvidenceLink关联read_unit_id。

##### 19.7.3 D02处理流程与输入冻结

D02处理前必须核验：

- 精确SourceVersion、RawItem及原件身份；来源动作权利覆盖本次machine_read、retain及实际处理所需用途；
- 当前G0/G1审计与资格：对象类型、ID、Revision、输入指纹、消费方法版本、purpose、allowed_extent、撤权状态全部匹配；
- L1 ReadRun/ReadUnit的原始定位、方法版本、工具配置、质量画像及当前有效G1；
- 作品结构边界、主/次H类型候选、嵌套单元、转引关系与未知项；
- 当前D02分类字典版本、观察方法版本、引文/整理规则版本及本次输入manifest_hash。

处理顺序：有效L1引用→建立/复用L2 ReadingUnit→追加分类决策→保存嵌套/转引依赖→形成MaterialEvidence观察版本→建立有序L1链接→记录字面提及、话语声音、时间层次、技术/历史不确定性→冻结输入指纹→提交G2候选→独立G2裁决→仅对PASS的用途/范围交接D03。

##### 19.7.4 逻辑数据结构与既有物理对象映射

以下遵循D02现行L2持久化合同；物理列、索引、外键、触发器及Migration仍须按生产Catalog核验，不能把设计目标当作已应用Schema。

**保留并扩展evidence.material_evidence**
- 既有字段保留：evidence_id、source_id、source_version_id、raw_item_id、locator、media_region、modality、raw_excerpt_or_region、literal_reading、normalized_text、research_proposition、source_voice、evidence_type、temporal_applicability、spatial_applicability、uncertainty、extraction_method、maturity、created_at。
- 目标补充：reading_unit_id（指向D02 L2阅读单元）、assertion_kind、voice_basis、quote_review_status/ref、evidence_version_no、input_fingerprint、supersedes_evidence_id。
- 证据更正采用新增MaterialEvidence行；旧行及其链接、G2审计不覆盖。maturity只表示知识成熟度，不是G2资格。

**D02五类逻辑实体**
1. evidence.reading_units：reading_unit_id、source_version_id、raw_item_id、parent_unit_id、unit_path、unit_kind、primary_h_type、taxonomy_version、classification_status、classification_basis、created_at。父子结构不可循环，同一来源版本内unit_path稳定。
2. evidence.classification_decisions：decision_id、reading_unit_id、primary_h_type、alternatives、basis、taxonomy_version、status、decided_at、supersedes_decision_id。分类变更追加记录，不覆盖历史。
3. evidence.read_unit_evidence_links：link_id、evidence_id、read_run_id、read_unit_id（D01 L1）、selected_extent、extent_order、g1_decision_id、allowed_purpose、locator_schema_version、created_at。一个Evidence可跨多个ReadUnit，按extent_order稳定排序。
4. evidence.material_mentions：mention_id、evidence_id、mention_kind、literal_text、span_in_evidence、precision、uncertainty、created_at。必须回指证据局部，不强制绑定World实体。
5. evidence.reading_unit_dependencies：dependency_id、from_reading_unit_id、to_reading_unit_id或external_source_version_id、relation_kind、certainty、basis、created_at。记录引书、转录、刊载、翻译、编辑、同源副本及未知依赖。

不为每个H类新建证据表；不复制整篇L1 OCR至MaterialEvidence；不将dependency_refs JSON当作权威多对多关系存储。若真实Catalog已存在等价结构，优先映射复用；只有证明无等价对象且现合同无法承载时才提新增对象。

##### 19.7.5 材料观察字段、话语声音与认识边界

每条MaterialEvidence至少明确：

- source_voice：谁在材料中说/写/描绘（作者、编者、采访对象、机构、传闻来源、图说作者等），不得用提交者身份替代材料声源；
- assertion_kind：记载、转述、传闻、法规、广告、回忆、图说、测量报告、艺术表达等陈述性质；
- literal_reading：可回指的原文/原貌片段；normalized_text：整理/规范化文本；两者分栏，禁止静默改写；
- research_proposition：研究者对材料内容的有界观察，不是已确认史实；
- locator：精确页、图幅、bbox、行列、时码、帧、行键或现场位置；定位Schema与单位必须明确；
- temporal_applicability/spatial_applicability：区分材料记载时间、所述事件时间、观察时间、适用时间；区分文本地名、空间关系主张和可验证几何；
- source_dependency_refs：转引、辑录、翻译、同源副本、版本关系；同源材料不得伪装独立见证；
- uncertainty：疑字、缺页、范围、推断、来源依赖、精度、反证及未决问题；
- extraction_method：D01方法、D02阅读方法、工具版本、配置摘要、分类/核校规则版本。

H分类是某个专业阅读单元的阅读路径，不是载体、主题或Evidence永久本体标签。允许H-UNRESOLVED及局部HOLD；分类未决不允许AI改写原文或强制进入确定类别。

##### 19.7.6 Evidence版本、依赖与有序定位

- MaterialEvidence每次实质修订生成新evidence_id，使用supersedes_evidence_id连接旧版本；输入指纹变化时不得沿用旧G2资格。
- ReadUnitEvidenceLink属于某个具体Evidence版本；修订Evidence不自动迁移旧链接，须重新选择区段、核验G1用途及定位。
- 跨页/跨图/跨帧引文必须按片段建立多条有序链接，不以单个起止页代替片段完整性。
- ReadingUnit依赖关系应区分内部父子、同一作品其他单元、外部SourceVersion、转引/翻译/编辑/刊载等；certainty与basis必填，未知不等于无依赖。
- G1失效、SourceVersion修订、RawItem替换、权利撤回、ReadUnit定位变化或工具/方法重大变化时，仅对实际依赖的Evidence×用途×范围触发needs_revalidation；无关独立观察不全域撤销。
- 支持/反驳/语境化关系不得在D02直接写成D03世界主张；D03 ClaimEvidenceLink继续由D03负责。D02只提供材料陈述、证据候选和反证线索。

##### 19.7.7 G2独立资格与D02→D03交接

G2审计至少绑定architecture_generation、stage=D02、gate_code=G2、object_id=evidence_id、object_version/artifact_revision、input_fingerprint、rule_version、decision_id/version、production/consumer method version、purpose、allowed_scope、G0/G1上游资格快照、证据/依赖快照、result、checked_at、reason_codes及Reviewer身份。

状态分离：
- 观察产出：UNASSESSED；
- G2裁决：PASS/HOLD/REJECT；
- 已通过资格因上游变更/撤权而失效：REVOKED；
- PASS只覆盖精确Evidence Revision、用途、范围和输入指纹；不得传播到整篇作品、其他引文或其他用途。
- HOLD保留缺项、原因和恢复条件；REJECT针对伪造、伪称核校等违规，不把无法判读或分类未决一概判为REJECT。

D02交付D03最小包：source_id、source_version_id、raw_item_id、evidence_id/evidence_version、H分类与依据、L2 text_unit_path、L1 read_unit_links、selected_extents、quote/normalization、source_voice、assertion_kind、research_proposition、mention_strings、temporal/spatial_applicability、source_dependency_refs、technical/historical_uncertainty、当前G0/G1/G2决策、allowed_purpose、allowed_extent、manifest_hash。

D03接收的是“某来源在某范围内作了某项陈述”的材料主张，不是已确认实体、事件、因果或历史事实。身份匹配、时空约束、来源独立性与世界关系由D03负责；需要修正原文观察时回送D02追加新Evidence Revision，不允许D03倒填或改写原始观察。

##### 19.7.8 FE、API、身份权限与审计

- FE提供作品结构树、H分类候选与理由、原文/整理文本对照、引用区段、来源声音、时间层次、转引关系、材料提及、疑点/反证、G1/G2用途状态和D03交接预览。
- API写入由可信Session/已授权M5 Worker派生身份；客户端不得指定G2 PASS、Reviewer身份、输入指纹、Evidence成熟度或G1资格。
- MaterialEvidence写入、ReadingUnit分类、ReadUnitEvidenceLink、MaterialMention及依赖记录分别按Project/对象/用途授权；跨Owner、跨Project或越权访问默认DENY。
- Reviewer必须具备针对Evidence Revision、Project、用途及动作的有效GovernanceGrant；生产者/Agent不得自审签发G2。
- 读取和交接API每次重核SourceVersion、RawItem、ReadUnit Revision、G1/G2资格及当前权利；引用历史版本不等于允许当前消费。
- 审计链可从HTTP request/correlation_id追溯至M5 Task/ProductionRun、D01 ReadRun/ReadUnit、D02 MaterialEvidence Revision、链接/分类/依赖、G2 GateCandidate/GateAudit、ExecutionReceipt及D03交接包。

##### 19.7.9 异常、恢复与工程/真实运行验收

必须处理：Source ID冲突、SourceVersion/RawItem缺失、L1 ReadUnit缺失/失效、L1/L2 reading_unit_id混淆、跨页链接漏段、G1撤权、旧代际G2、输入指纹漂移、引用超出许可范围、原文与整理文本不一致、声源未知、转引伪装独立来源、H分类未决、时间/空间范围不明、MaterialEvidence孤儿行、重复提交、并发修订、审计链断裂。

**工程施工验收（隔离环境）**
- L1 ReadUnit与L2 ReadingUnit分层FK和双向定位测试；
- Evidence新增/修订/超越关系、旧版本不可变及链接不自动继承；
- 178条历史结构缺项的诊断分类样本，不进行自动猜测补链；
- 支持/反驳/语境化、同源转引、跨页/跨帧多段定位及H-UNRESOLVED；
- G1失效、G2旧代际/错用途/错范围/错指纹、来源撤权与方法换版负向测试；
- 无Reviewer Grant、跨Project、Agent自签G2、D03越权改写L2观察负向测试；
- D02交接包完整性与D03消费边界读回。

**真实生产运行验收（独立授权后）**
- 先确认生产Schema/Migration、L1与L2真实对象映射、D02 Worker/Pool/Reviewer身份；
- 对历史178条逐项分类归因，保留167条缺关联与1条Source ID冲突原貌，只有证据充分时才建立精确关联；
- 以授权真实材料运行D02并复算定位、输入指纹、Evidence Revision、G1/G2、交接包及Runtime关联；
- 验证来源/权利/G1变化对受影响Evidence用途资格的即时阻断和定向重审；
- 生产数据回填、Schema/Migration/G2签发、运行与部署均须另行授权。

##### 19.7.10 当前HOLD与本项结论

KNO-003设计补充不改变178条MaterialEvidence的生产现状；11条已有结构关联、167条缺关联、1条Source ID冲突均须保留原始数据并逐条证据归因。当前代码仅证明局部C01/H05路径和G2候选提交存在，不证明完整H分类、L2五类实体、G2独立资格及D03交接已生产通过。第三步相关生产HOLD继续保持。


#### 19.6 KNO-014｜文化实体管理：稳定身份、候选匹配、合并/拆分、证据裁决与历史兼容

##### 19.6.1 历史结论与当前事实

| 证据层 | 原始结论/事实 | 本次处理 |
|---|---|---|
| 第二步初轮与独立复核 | KNO-014总判断部分实现；实体/关系基础存在，稳定身份、合并/拆分及回滚闭环未证明 | 保留原始与独立复核结论，不把基础实体表当作完整身份治理 |
| 第三步生产数据 | 当前world.entities观测106条，全部maturity=candidate；aliases为空；temporal_scope/spatial_scope存在空缺；world.identity_decisions与identity_decision_evidence均为0；world.claim_revisions为0 | 仅描述本次查询结果；不推断所有实体均无来源，也不把候选实体当作正式知识 |
| 现有Schema/专业合同 | world.entities已有entity_id、entity_type、canonical_label、aliases、temporal_scope、spatial_scope、attributes、maturity等基础字段；D03 L3持久化合同已提出identity_decisions及identity_decision_evidence候选扩展；claim_revisions专用于主张修订 | 复用既有实体身份及D03 Gate/证据体系；不把ClaimRevision冒充EntityRevision |
| 现有代码/消费者 | 现有历史空间读取Repository明确将空间描述、空间关系主张与真实几何分开，且当前不声称几何可渲染；实体别名、时空范围及身份决策未形成生产闭环证据 | 身份与空间/时间字段必须保持类型和认识状态分离 |

##### 19.6.2 实体身份原则与逻辑对象

1. Entity Anchor（实体稳定锚点）：entity_id是跨修订的稳定引用身份，不承载全部历史判断，不因名称变化、别名变化或描述修订而重建身份。
2. EntityRevision（实体修订）：某实体在某一版本的名称、类型、别名、时空范围、属性、来源依据和认识状态快照。每次实质变更追加新修订；不得覆盖旧修订。
3. EntityAlias（实体别名）：名称、字形、异名、简称、旧称、外文译名或地方称谓；别名只提供候选检索线索，不证明同一实体。必须保留语言/文字系统、使用地域/时段、来源、适用范围和证据。
4. IdentityCandidate（身份候选）：系统依据名称、时空、类型、来源和上下文产生的待核匹配；候选分数仅用于排序，不是身份裁决。
5. IdentityDecision（身份裁决）：经有权限的研究人员/Reviewer按证据作出的SAME、DIFFERENT或UNRESOLVED结论，记录候选实体、适用范围、证据、反证、方法/规则版本、理由、裁决者和时间。
6. EntityLineage（身份沿革）：记录合并、拆分、替代、同一性映射及其适用时间/范围；任何合并或拆分均可追溯到IdentityDecision及证据快照。
7. EntityClaim/ClaimRevision：关于实体的历史事实主张及其版本，继续使用D03既有ClaimRevision合同；它们与EntityRevision分离，一个实体可有多条主张及多种互相冲突的修订。

##### 19.6.3 稳定身份、别名与候选匹配规则

- entity_id一经创建不得重用或物理删除；废止、合并、拆分后仍可解析到历史锚点及当前沿革状态。
- canonical_label是当前呈现名称，不是唯一身份键；不得对其设置会错误合并同名实体的全局唯一约束。
- 现有aliases text[]仅作为兼容读取/展示投影；不得作为权威别名账本或身份唯一约束。新别名须带语言、文字系统、地区/时段、来源与证据引用，且允许同一别名映射多个实体。
- 候选匹配必须综合实体类型、时间范围、空间范围、上下文关系、来源独立性、别名使用证据及反证；同名不等于同一，异名不等于不同，地点相近/时代重叠也不能单独证明同一。
- 候选排序必须输出匹配特征、缺失字段、冲突字段和不确定原因；不能只返回一个不可解释相似度分数。
- 自动算法只可生成IdentityCandidate；不得自动执行SAME、MERGE、SPLIT、删除旧ID或更改正式身份指针。

##### 19.6.4 合并、拆分与回滚语义

**合并（MERGE）**
- 只有SAME裁决及适用范围明确、支持与反证均已登记、独立Reviewer通过后，才可提出合并。
- 不物理删除被合并entity_id；保留所有旧ID、历史Revision、旧引用与别名。选择一个canonical target仅作为当前导航/检索投影，旧ID通过EntityLineage指向目标及决策。
- 合并只在裁决明确的时间/空间/语义范围内生效；部分历史时段或不同语义下仍可能是不同实体，不得全时段全范围合并。
- 合并时不自动合并两者全部ClaimRevision；逐条主张按证据重新关联/重评，冲突主张并存并标记HOLD，禁止“合并实体即合并事实”。

**拆分（SPLIT）**
- 只有证据证明原实体锚点混合了多个不同对象，且可识别各主张/证据的适用范围时，才允许拆分。
- 创建新的稳定entity_id及EntityRevision；原entity_id保留并标记身份状态为SPLIT_SUPERSEDED或AMBIGUOUS_HISTORICAL_ANCHOR，指向拆分决策和新实体集合。
- 每条ClaimRevision、Evidence、Alias和关系边必须按适用时段/空间/来源逐项归属；不能确定归属的保留UNRESOLVED，不复制为多个确定事实。
- 拆分后历史链接仍解析至原锚点，并向用户显示“此实体后来被拆分”的沿革说明；不静默重定向到某一个子实体。

**回滚/撤销**
- 不删除或回写原裁决；新增Superseding IdentityDecision撤销/替代前一决策，记录原因、证据变化、影响范围及反向映射。
- 回滚后恢复受影响实体/主张的可见性前，必须重新计算身份、依赖与G3资格；不能只恢复一个canonical_id指针。
- 任何合并/拆分执行均采用事务和expected_version/CAS；中途失败整笔回滚，已追加的审计事件保留。

##### 19.6.5 目标数据结构与物理映射

以下是设计目标，须先读取生产Catalog和迁移账本，确认是否已有等价对象后再决定最小增量；不得将候选结构描述为当前生产Schema。

- 保留world.entities作为稳定Entity Anchor兼容表。现有字段继续保留；maturity只表达知识成熟度，不得承载身份裁决状态。
- ADD world.entity_revisions：entity_revision_id uuid PK、entity_id FK、revision_no、supersedes_revision_id、entity_type、canonical_label、aliases_snapshot jsonb、temporal_scope jsonb、spatial_scope jsonb、attributes jsonb、identity_status、evidence_snapshot_id、payload_hash、created_by、created_at。唯一约束(entity_id,revision_no)；复合FK保证supersedes属于同一entity；Revision只追加。
- ADD world.entity_aliases：alias_id uuid PK、entity_id FK、entity_revision_id FK、alias_text、language_code、script_code、region_scope jsonb、temporal_scope jsonb、alias_kind、source_refs jsonb、evidence_refs jsonb、status、created_at。允许重复alias_text；检索索引不得把名称唯一性误作实体唯一性。
- 落实D03既有候选world.identity_decisions与world.identity_decision_evidence：决策记录至少包含decision_id、decision_version、decision_kind（MATCH/MERGE/SPLIT/REVOKE）、outcome（SAME/DIFFERENT/UNRESOLVED/REVERSED）、candidate_entity_ids、applicable_scope、evidence_snapshot/input_fingerprint、method/ruleset_version、reason、reviewer Principal、created_at、supersedes_decision_id；证据关联记录evidence_id、relation（SUPPORTS/CONTRADICTS/CONTEXTUALIZES）、精确Evidence/SourceVersion/ReadUnit引用与locator。仅使用专用Evidence外键/受控TypedRef，不扩展旧多态Evidence链接CHECK来绕过完整性。
- ADD world.entity_identity_lineage：lineage_id uuid PK、from_entity_id FK、to_entity_id FK、relation_kind（MERGED_INTO/SPLIT_FROM/REPLACED_BY/SAME_AS）、identity_decision_id FK、applicable_scope jsonb、lineage_revision、created_at。禁止自环和循环链，环路检查由事务/约束机制实现。
- 当前投影：world.entities当前展示字段及别名检索索引只作为EntityRevision/EntityAlias/Lineage的可重建投影；投影落后、Revision缺失或决策失效时，消费者必须返回IDENTITY_UNRESOLVED/HOLD，不得读取陈旧canonical指针冒充确定身份。
- 与world.claim_revisions分工：EntityRevision记录实体自身描述和身份状态版本；ClaimRevision记录关于实体/事件/关系/时间/空间的主张版本。ClaimRevision的subject_id可以指向entity_id，但不能替代EntityRevision；任何实体合并/拆分均需对关联ClaimRevision进行逐项依赖复核。

##### 19.6.6 API、权限与身份

- 候选查询API只读：输入名称/类型/时空上下文与精确项目范围，输出候选实体、匹配理由、缺失字段、冲突与候选状态；不写入身份决策。
- 实体创建/修订API由可信Session派生Principal；客户端不得指定created_by、Reviewer身份、身份成熟度或Gate结果。新实体默认candidate/unresolved。
- IdentityDecision写入必须走受控命令：candidate IDs、决策种类、适用范围、支持/反证Evidence、理由、expected_revision、idempotency_key；服务端验证Reviewer角色及项目/对象/用途范围Grant。
- 合并/拆分需二人分离：提出者不能独立批准自己的MERGE/SPLIT；独立Reviewer审核证据和影响清单，必要时Owner按治理策略批准高影响变更。系统Owner身份不等于历史研究裁决资格。
- 权限按对象与动作分离：entity.read、entity.candidate.create、entity.revision.propose、identity.decision.review、identity.merge.approve、identity.split.approve、identity.rollback.propose；默认DENY，跨Project不得借全局Operator绕过对象授权。
- 公开/Agent/EXP/WATCH消费者只能读取当前有效EntityRevision和用途范围内的身份投影；不得消费候选实体作为确定事实。对身份未决实体可展示研究线索，但必须显示未决标识和证据状态。

##### 19.6.7 状态机、审计与跨域失效

Entity身份状态与知识成熟度分开管理。身份状态建议为CANDIDATE、UNRESOLVED、CONFIRMED_IN_SCOPE、MERGED_REDIRECT、SPLIT_SUPERSEDED、REVOKED；成熟度仍使用既有maturity枚举，两者不能互相推导。

状态迁移：
- 新建→CANDIDATE；补充来源/别名/范围→仍为CANDIDATE；
- 候选匹配→UNRESOLVED（等待裁决）；
- 独立SAME裁决→仅在裁决适用范围内CONFIRMED_IN_SCOPE；
- DIFFERENT裁决→保留多个独立身份；
- MERGE批准→被并入ID投影为MERGED_REDIRECT，目标ID仍保留自己的Revision；
- SPLIT批准→旧锚点SPLIT_SUPERSEDED，新锚点从CANDIDATE开始，不自动继承CONFIRMED；
- 证据撤回/来源版本变化/身份裁决被推翻→受影响范围立即失效，回到UNRESOLVED或REVOKED并触发重评。

每次身份变更追加EntityRevision、IdentityDecision、Lineage及审计事件；对实体关联的ClaimRevision、Relation、EventParticipation、Time/Space claim、D04 Finding、D05 Publication、G3资格及Agent/Visual Stage缓存建立依赖闭包。失效必须先阻断受影响用途的消费，再执行异步重评；不能等缓存更新后才撤权。旧ID、旧Revision和旧引用永久可追溯。

##### 19.6.8 FE体验与异常处理

- 实体页显示稳定ID、当前修订、规范名称、别名及其语言/时空范围、身份状态、知识成熟度、来源/证据、支持与反证、沿革时间线。
- 候选匹配页并列展示同名/异名候选及相似点、差异点、缺失信息；禁止单一“AI已识别”绿色通过态。
- 合并/拆分前展示影响预览：关联主张/事件/关系/别名/作品/发布/消费者、适用时间空间范围、无法归属项及回滚路径；Reviewer确认后才执行。
- 对UNRESOLVED、证据不足、范围冲突、循环沿革、Revision缺失、陈旧投影、并发冲突、来源撤回、权限失效、下游失效未完成等显示明确HOLD和下一步，不给出确定身份。
- 所有身份操作可从entity_id追溯到EntityRevision、IdentityDecision、Evidence、SourceVersion、ReadUnit、操作者、Grant与影响事件。

##### 19.6.9 工程施工验收与真实运行验收

**工程施工验收（隔离环境）**
- 同名不同人/地/机构、异名同实体、跨时代同名、简称/译名/古今地名等候选匹配负例；
- SAME/DIFFERENT/UNRESOLVED三种裁决与支持/反证证据引用；
- 合并后旧ID可解析、旧Revision可读取、历史链接不丢失；
- 拆分后主张/证据逐项归属，未决项保持HOLD，不自动复制事实；
- 撤销裁决、回滚合并/拆分、来源撤回、范围变更触发受影响资格失效；
- 并发CAS、重复命令幂等、事务失败回滚、沿革环路拒绝；
- 跨Project越权、无Reviewer Grant、自审MERGE/SPLIT、候选被公开消费等负向测试；
- EntityRevision与ClaimRevision严格分离，旧Schema兼容读取与新投影一致性检查。

**真实生产运行验收（独立授权后）**
- 真实Catalog/迁移账本与生产数据逐项对账，确认新旧实体身份映射；
- 对真实实体样本复核来源、Evidence、ReadUnit、时间/空间适用范围与反证；
- 真实执行候选裁决、独立复核、合并/拆分或撤销的完整审计链；
- 验证旧ID/旧Revision兼容、下游资格立即失效及D04/D05/Agent/Visual Stage消费者重新评估；
- 生产Schema、Migration、身份裁决、实体写入及部署均须另行授权，本节不构成授权。

##### 19.6.10 当前HOLD与本项结论

KNO-014设计目标可在本节冻结，但106条candidate实体、身份裁决/证据记录为0、ClaimRevision记录为0、实体别名与时空范围缺项均是当前观测；不代表历史实体数据已修复或身份得到确认。身份裁决、实体修订、合并/拆分、旧ID映射和G3资格均未在生产验收。KNO-014本节仅为设计补充，正式独立Reviewer签署仍待第五步最终复核安排。


#### 19.9 KNO-015｜事件与变化管理：事件身份、参与角色、阶段状态与前后变化证据

##### 19.9.1 历史结论与当前依据

| 证据层 | 事实/结论 | 本次设计边界 |
|---|---|---|
| 第二步初轮/独立复核 | KNO-015部分实现；独立复核确认部分实现 | 保留初轮与复核结论，不把events/changes两张表存在视为事件研究闭环 |
| 现有World基线 | world.events含event_id、event_type、canonical_label、subject_entity_id、time_scope、space_scope、attributes、maturity；当前生产world.events为0条，world.changes为55条。world.changes含change_id、subject_entity_id、change_type、before_state、after_state、time_scope、expression_rule、maturity | 按D03 L3合同复用稳定对象容器，历史状态和判断版本使用ClaimRevision |
| D03 L3合同 | 已明确ADD world.event_participations与world.claim_revisions；事件参与角色是主张，不因主事件同年而成立 | 采用事件锚点+参与主张+版本证据，不再创建第二事件体系 |
| 当前证据限制 | 生产运行未证明事件参与、完整前后值、时序、证据与G3形成闭环 | 本节是设计目标；不把任何事件/变化行视为历史事实 |

##### 19.9.2 Event、Change与Claim的对象职责

1. Event Anchor：一次候选历史事件的稳定身份event_id；名称、参与者、时间、地点或解释变化不重建身份。
2. EventRevision：事件的某一版本判断，使用world.claim_revisions，subject_kind=event，subject_id=event_id；保存事件类型、阶段、时空适用范围、参与角色快照、证据快照、认识状态和修订关系。
3. EventParticipation：某实体在某事件中的角色主张；使用D03既定world.event_participations，包含event_id、candidate_entity_id、role_code、claim_revision_id、temporal_scope。参与者可为候选实体，不能因同年或同地自动成为参与者。
4. Change Anchor：某实体/系统状态变化的稳定身份change_id；复用world.changes，保存before_state/after_state及change_type。
5. ChangeRevision：某项变化判断的版本，使用world.claim_revisions，subject_kind=change，subject_id=change_id；保存前后状态比较口径、时间范围、未知区间、证据和修订原因。
6. Event-Change Link：事件与变化之间的关系是独立关系主张；同一时间、空间或叙述相邻不等于因果。只有证据支持时才能形成“事件导致变化”“事件伴随变化”等明确谓词。
7. Event/Change Evidence：通过world.claim_evidence_links与ClaimRevision证据快照关联L2 MaterialEvidence及G2资格；支持、反驳、语境化并存，不能只保留支持链接。

##### 19.9.3 事件阶段、发生状态与认识状态分离

事件发生阶段建议采用明确枚举：PROPOSED（提出）、PLANNED（计划）、ORDERED（命令）、STARTED（开始）、ONGOING（进行）、COMPLETED（完成）、ABANDONED（中止）、CANCELLED（取消）、UNKNOWN（不明）。该字段表达材料或研究所能支持的事件阶段，不代表数据库工作流状态。

认识状态独立使用CANDIDATE、SUPPORTED_IN_SCOPE、CONTESTED、UNRESOLVED、RETRACTED等；G3资格仍是UNASSESSED/PASS/HOLD/REJECT/REVOKED，三者不能相互映射。events/changes既有maturity仅保留为兼容成熟度，不承载阶段、真实性或G3资格。

必须区分：
- 命令/政策/倡议已发布 ≠ 实际执行；
- 计划开工 ≠ 已开工；开工 ≠ 完工；完工 ≠ 持续存在；
- 物理变化、名称变化、功能变化、制度变化、记录变化分别描述；
- before_state/after_state必须指向可比较属性及各自证据，不得由两张图像差异直接推断历史变化；
- 未知中间阶段显式留空或UNKNOWN，不用AI补齐连续过程。

##### 19.9.4 数据结构与修订合同

- 保留world.events与world.changes作为稳定Anchor；既有subject_entity_id、time_scope、space_scope、before_state、after_state、expression_rule不删除。
- 复用world.claim_revisions作为唯一历史判断版本表：subject_kind区分event/change；subject_id指向Anchor；claim_family_id稳定标识同一主张族；supersedes_revision_id建立版本链；asserted_time_json承载时间判断；assertion_payload_json使用版本化Schema承载event_phase、event_status、before_after、unknown_intervals、role_claims、method_ref、epistemic_status、evidence_snapshot_id、input_fingerprint。
- 复用world.event_participations作为参与者角色主张；每条角色主张必须绑定精确ClaimRevision、Entity Anchor/EntityRevision、角色词典版本、时间范围和证据。禁止只保存一个无法追溯的participants数组。
- Event-Change关系优先使用world.relation_claims的类型化关系主张及ClaimRevision，不另建一套关系图；只有既有relation_claims不能表达方向、适用范围和版本时，才提出受控扩展。
- world.claim_evidence_links保留兼容职责；新版本写入必须精确绑定claim_revision_id、evidence_id（即具体MaterialEvidence版本）、support_type、G2决策/用途/范围快照。若旧表无法承载修订级引用，优先给原表增列与新唯一约束，不建立无必要的第二证据链接真源。
- 所有对象引用采用稳定ID+Revision双层引用；Anchor引用不能替代Revision引用，revision缺失则状态为UNVERSIONED/HOLD。

##### 19.9.5 FE、API、权限与审计

- 事件详情展示事件阶段时间线、候选/已确认角色、参与证据、事件/变化关系、支持/反证、未决区间及修订历史。
- 变化对照展示before/after属性及其时间、来源、测量口径和不确定性；无可比证据时显示“不可比较”，不输出自动演变动画。
- API分别提供事件候选创建、EventRevision追加、参与角色主张、ChangeRevision追加、关系主张及证据链接；所有写入由可信Session/Worker派生Principal。
- 用户或Agent不得指定Reviewer身份、G3 PASS、epistemic_status或参与者身份为已确认；所有主张默认CANDIDATE/UNASSESSED。
- event.read、event.revision.propose、participation.propose、change.revision.propose、claim.review、G3.submit按Project/对象/动作/用途分离授权；跨Project和全局Operator绕过默认DENY。
- 每次事件/变化修订记录方法W02/W04/W06/W07/W08/W09/W10版本、输入指纹、来源证据快照、前序Revision、提出者、审核者、回退原因及受影响依赖。

##### 19.9.6 异常与验收

必须覆盖：事件仅有计划/命令证据、参与角色不明、同名实体身份未决、事件时间与记载时间混淆、before/after口径不同、状态变化缺中间证据、事件与变化被误作因果、证据撤回、来源依赖重复、Revision并发、G2/G3失效及下游缓存未更新。

**工程施工验收（隔离环境）**
- Event Anchor/Change Anchor稳定身份与ClaimRevision追加版本；
- EventParticipation多角色、角色时间范围、实体Revision和Evidence精确关联；
- 命令/计划/开始/完成/中止状态负例；
- before/after缺证、不可比较、未知区间与不当因果负例；
- 支持/反驳/语境化并存、撤回和定向回退；
- G2失效、无Reviewer Grant、Agent自签G3及跨Project越权拒绝；
- 事件与变化的Revision、G3用途和下游D04/D05依赖读回一致。

**真实生产运行验收（独立授权后）**
- 核验真实world.events/world.changes/world.event_participations/claim_revisions物理结构及外键；
- 对真实事件样本逐项核验角色、阶段、时间、证据和来源独立性；
- 运行修订、反证、撤回、回退、G3独立审核和D04消费闭环；
- 生产Schema/数据/G3/部署均需另行授权。

##### 19.9.7 当前HOLD与结论

KNO-015设计依赖KNO-014实体稳定身份及KNO-017时间语义；事件参与、变化前后值、证据谱系和G3真实运行尚未生产验收。任何事件或变化对象的存在都不能作为历史事实确认。


#### 19.10 KNO-016｜关系主张管理：方向、角色、对象Revision、证据谱系与关系撤销

##### 19.10.1 历史结论与生产事实

第二步初轮/独立复核均为部分实现。现有world.relation_claims提供relation_claim_id、relation_type、subject_entity_id、object_entity_id或object_value、time_scope、space_scope、expression_rule、maturity等基础对象。第三步生产观测为89条relation_claims，time_scope与space_scope均为空JSON对象；修订级关系链和来源依据仍不足。此事实不代表每条关系必然错误。

##### 19.10.2 关系主张的唯一模型

- RelationClaim Anchor：复用world.relation_claims，稳定表示一项关系候选；不把关系候选本身当作已成立的事实。
- RelationClaim Revision：使用world.claim_revisions，subject_kind=relation_claim、subject_id=relation_claim_id；保存谓词、主体/客体精确Revision、方向、角色、时空有效范围、来源/证据快照、认识状态、方法版本及修订关系。
- Subject/Object：主体和客体若为实体，必须同时引用entity_id与entity_revision_id；若为文本/制度/地物/数值等非实体值，使用显式typed object_value并标注类型，不得将自由文本强转entity_id。
- Relation Type：谓词来自版本化关系词典，明确方向、逆关系、角色、适用范围、可否对称/传递、是否允许多值及排除条件。词典未定义时保持UNRESOLVED，不以相似文字自动映射。
- Relation Evidence：通过修订级证据快照/链接关联MaterialEvidence具体Revision、ReadUnit、G2用途/范围、source group及支持/反驳/语境化关系。
- Provenance Assessment：复用D03既定world.provenance_assessments，按claim_revision评估来源集合为UNKNOWN、POSSIBLY_SHARED、INDEPENDENT或DERIVED，并保存依据与规则版本；不能按域名或文献数量判断独立性。

##### 19.10.3 关系方向、时间空间与语义约束

每条关系至少明确subject、predicate、object、direction、role_scope、temporal_scope、spatial_scope、validity_basis、assertion_kind、epistemic_status及evidence_snapshot。关系有效时间不等同于材料记载时间；关系发生地点不等于材料出版地点。双向关系须由关系词典明确，不能自动生成反向边。

关系证据规则：
- 共现只表示同一材料/区段出现，不证明社会、制度、因果或空间关系；
- 同一人参与两个事件不证明两个事件存在因果；
- 亲属、隶属、治理、交易、交通、影响、同盟、冲突等谓词必须有各自证据门槛；
- “某人任某职”需分别核任职主体、职务、机构、任期和来源声音；
- 关系存在与关系强度/频次/影响是不同主张，不能用一个relation_type混合。

##### 19.10.4 DATA/API与旧结构兼容

- 保留world.relation_claims作为Anchor；复用world.claim_revisions作为版本真源；旧time_scope/space_scope/expression_rule作为兼容投影，不原位覆盖历史判断。
- 关系修订必须引用主体/客体EntityRevision或明确typed object_value；使用复合FK/服务端约束确保两个Revision确实属于指定Entity Anchor。
- 现有world.claim_evidence_links的claim_object_id为多态UUID，旧DDL未为所有对象提供原生FK；新写入必须附claim_revision_id和精确MaterialEvidence Revision/G2资格快照。旧无Revision链接只能标LEGACY_UNPINNED，不可自动升级。
- API提供候选创建、修订、证据关联、反证登记、来源独立性评估、撤回和当前有效查询；所有关系查询返回“候选/已审/冲突/撤回”状态、有效范围和证据链接。
- UI按方向显示主体→谓词→客体、适用时间/空间、来源和反证；不得把候选边绘制成无标识的确定实线。
- 权限动作分离为relation.read、relation.revision.propose、relation.evidence.attach、relation.review、relation.withdraw；Reviewer必须持有对应Project/对象/Revision/用途Grant，提出者不得自审。Agent仅能生成候选，不能批准关系或签发G3。
- D04/A01、A02、A05、A06、A08只消费当前有效关系Revision和对应G3用途；聚类、共现及Agent推理不得回写L3关系事实。
- 关系认识状态建议为CANDIDATE、SUPPORTED_IN_SCOPE、CONTESTED、UNRESOLVED、RETRACTED；不得与maturity或G3 PASS/HOLD/REJECT混用。

##### 19.10.5 撤销、失效与异常

关系端点EntityRevision被拆分/合并、关系词典改变、来源撤权、Evidence修订、时间/空间范围变化、反证出现、主体/客体跨Project、关系环路或依赖闭包异常时，按实际依赖范围先阻断旧用途，再追加关系修订/撤回和重审事件。关系撤销不删除旧边；未决关系保留UNRESOLVED，不强制删除。

**工程施工验收（隔离环境）**
- 方向/逆关系/对称关系与词典版本；
- 同名不同实体、EntityRevision不匹配、非实体object_value类型校验；
- 仅共现、同年、同地、同一作者等错误关系推断负例；
- 90条历史无upstream_refs记录的诊断与LEGACY_UNPINNED处理；
- 支持/反驳/语境化及同源来源独立性；
- 身份拆分、来源撤权、证据修订、关系撤销和G3用途失效；
- 旧API只读兼容与新Revision级API隔离。

**真实生产运行验收（独立授权后）**
- 真实Catalog核对关系表、ClaimRevision、证据链接FK、RLS和索引；
- 对授权关系样本复算主体/客体Revision、谓词、时间空间范围、上游Evidence和source groups；
- 验证反证、撤回、端点身份变化与下游D04/D05/Agent资格传播；
- 生产回填、Schema、G3签发及部署须另行授权。

##### 19.10.6 当前HOLD与结论

89条relation_claims的time_scope与space_scope为空对象保持原貌；不得通过名称相似、同一时间、同一空间或材料共现自动补齐来源。KNO-016设计复用KNO-014 EntityRevision与KNO-003 Evidence/G2边界，正式生产资格待独立验收。


#### 19.11 KNO-017｜时间主张管理：多重时间语义、历法换算、精度区间与时序冲突

##### 19.11.1 时间语义必须拆分

历史对象/事件至少区分以下时间，不得统称一个date或timestamp：

1. event_time：历史事件实际发生/状态有效的候选时间；
2. record_time：来源文本/图像/口述记录所述时间；
3. source_created_time：文献、图像、档案、实物形成时间；
4. source_published_time：刊刻、出版、编目或数字化发布的时间；
5. observation_time：研究者/系统采集、拍摄或观察时间；
6. decision_time：D03研究判断与修订时间；
7. qualification_time：G3资格生效/失效时间；
8. current_system_time：平台记录和调度使用的UTC时间。

事件时间不能从资料发布时间推断；系统时间不能被写成历史时间；G3资格有效期不能进入历史事件时间线。

##### 19.11.2 时间主张对象与字段合同

- 复用world.events.time_scope、world.changes.time_scope及world.claim_revisions.asserted_time_json；不另建平行时间轴或独立时间数据库。
- 每个时间主张由ClaimRevision版本化，subject_kind可为event/change/relation_claim/entity等；claim_family_id表示同一时间主张族。
- asserted_time_json采用版本化结构，至少包含time_kind、raw_expression、calendar_system、normalized_start、normalized_end、boundary_inclusive、precision、approximation_kind、terminus_kind、conversion_method_id/version、conversion_source_refs、uncertainty、applicable_scope、timezone_basis（仅适用系统时间）、input_fingerprint。
- raw_expression必须保留来源原串，如年号、干支、农历月日、节气、相对纪年、之前/之后、约、某年间、未详；标准化结果不得覆盖原串。
- 区间须明确闭/开边界与精度；“约某年”不能伪造精确日；“不晚于/之后/之前”应表达为单边界约束；无可靠边界时保留unknown。
- 历法换算必须保存历法类型、换算规则/版本、闰月处理、起算口径、来源依据及误差范围；不允许将换算值作为原始史料时间。
- 多个互斥时间表达并存为竞争TimeClaim/Revision与Conflict，不选一个平均值掩盖差异。

##### 19.11.3 时序推导与一致性检查

- before/after、overlap、during、starts、finishes、meets等时序关系必须声明依据及区间精度；端点不确定时不得强制建立严格顺序。
- 同一事件的提出、命令、开始、完成、终止应是不同阶段主张，不能由一个事件日期自动推导。
- 事件时间与变化时间可以不同；关系有效期也可以早于/晚于关系记载时间。
- 多来源冲突按来源独立性、原始时间表达、历法和证据范围分别比较；同源转引不作为独立时间证据。
- 时间精度不足以比较时，输出INCOMPARABLE/UNRESOLVED；禁止自动补全中间年份、插值历史过程或因果关系。
- 与KNO-014实体身份关联时，实体身份合并/拆分的适用时间必须纳入时间主张范围；跨时代同名不自动等同。

##### 19.11.4 FE/API、修订与展示

- UI并列展示原始纪年、规范化区间、精度、转换依据、来源、竞争解释与不确定范围；时间轴应显示区间/约数/未知，而非统一落到某个精确日期。
- API按time_kind、claim_revision、calendar_system、scope与precision查询；排序只能在可比较时间上执行；未知与区间不得强行按中点排序。
- 权限动作分离为time_claim.read、time_claim.propose、time_claim.review；历法转换规则变更须有版本化方法权限，Reviewer对具体主张Revision和用途持有有效Grant，Agent不能确认历史时间。
- 时间修订新增ClaimRevision并链接旧版本；来源纠正、历法规则更新、实体身份拆分及反证均产生定向重评。
- 时间主张认识状态建议为CANDIDATE、SUPPORTED_IN_SCOPE、CONTESTED、UNRESOLVED、RETRACTED；G3资格仍独立管理。
- 权限与G3仍按具体ClaimRevision、用途和范围；D04可消费有界时间表达，不可将时间候选改写成确定时间。
- 当前world.events/world.changes中的time_scope作为兼容投影；只有当ClaimRevision有效且资格匹配时才能作为确定用途的时间依据。

##### 19.11.5 异常与验收

覆盖：原纪年缺失、历法未知、闰月歧义、跨年/年号更替、约数、单边界、时区缺失、系统时间误入历史时间、来源时间与事件时间混淆、多个时间区间冲突、端点精度不匹配、换算规则升级、身份拆分及旧时间资格未失效。

**工程施工验收（隔离环境）**
- 年号/干支/农历/公历及不确定区间正负例；
- 原串保留、转换方法/版本/依据读回；
- 区间开闭边界、单边界、约数、未知与不可比较；
- 事件阶段、来源形成时间、记载时间、观察时间、G3资格时间互不混用；
- 冲突时间保留多候选，不能自动平均/取中点；
- ClaimRevision修订、规则升级、实体拆分与下游资格失效；
- 时间轴、API排序和D04消费边界一致。

**真实生产运行验收（独立授权后）**
- 核对实际time_scope/ asserted_time_json/ClaimRevision物理映射与时间转换方法注册；
- 选取授权历史材料复核原始纪年、换算规则、边界精度与来源；
- 验证时序冲突、修订、回退、G3与D04真实消费；
- 生产数据、规则部署和资格签发另行授权。

##### 19.11.6 当前HOLD与结论

现有time_scope与事件时间字段不足以证明多重时间语义、精度/不确定区间及历法转换链已完整落库。KNO-017以ClaimRevision和asserted_time_json为统一版本真源，不新增第二时间主张体系；生产迁移和真实历史时间判断仍HOLD。


#### 19.12 KNO-018｜空间主张管理：文字位置、空间关系与几何主张分离

##### 19.12.1 现状与不可突破的边界

- 现有world.historical_space_claims包含subject_entity_id、claim_type、geometry_claim、spatial_relation、time_scope、precision、uncertainty、expression_rule、maturity等基础字段；历史空间Evidence Repository明确返回geometryRenderable=false，列出method_ref、valid_extent、control_basis、spatial_reference、epistemic_status、rights_and_qualification_refs、claim_provenance为缺失物理字段。
- 当前API-018只读服务将textual position、spatial relation、geometry claim分开；不把文字转坐标，不把未验证JSON当作地图几何。
- 当前生产world.historical_space_claims及空间主张关联/证据观测为0，PostGIS未安装；world.entities有98/106条spatial_scope非空但JSON键仅textual_position，evidence.material_evidence的spatial_applicability全部NULL；历史空间重建旧迁移与world D03对象不能视为同一Schema。
- 本节不要求强制GIS化，不补造坐标，不把现代地理位置倒推为历史位置。

##### 19.12.2 三类空间主张

1. TextualPositionClaim：来源文字直接描述的方位、邻接、里程、界址、沿河/沿街/城门内外等；保存原文、方向参照、单位、记载时期、来源声音和不确定性，不要求坐标。
2. SpatialRelationClaim：两个稳定实体/候选对象之间的相邻、包含、跨越、沿线、上下游、城内/城外等关系；主体/客体与实体Revision明确，关系方向/适用时间/依据单独版本化。
3. GeometryClaim：点、线、面、范围或配准几何的候选主张；必须携带空间参考/CRS、坐标来源、控制依据、定位范围、误差/精度、方法/版本、有效时期、权利和G3资格。缺任一关键字段只能UNVERIFIED/HOLD，不得渲染成确定几何。

历史空间主张不是实体身份，也不是地图显示数据。文本位置可有用而不具备几何；空间关系可成立而没有坐标；GeometryClaim未通过空间验证也可保留为候选，不得自动变为GeoJSON/地图叠层。

##### 19.12.3 数据结构与物理映射

- 保留world.historical_space_claims作为空间主张Anchor；使用world.claim_revisions版本化每条空间判断，subject_kind=historical_space_claim。
- 既有geometry_claim、spatial_relation、time_scope、precision、uncertainty保留；补充目标字段：method_ref、valid_extent、control_basis、spatial_reference、epistemic_status、rights_and_qualification_refs、claim_provenance、source_version_refs、locator_refs、coordinate_origin、error_model、validation_status。
- 目标字段可先以受控Schema版本存入claim_revision.assertion_payload_json，但必须有字段级Schema校验和版本；如果真实Catalog/查询需要强类型索引，再经DDL审查扩列，不直接新增另一套空间表。
- Entity的spatial_scope仅为当前实体空间投影，不作为历史空间主张真源；event/relation/change的space_scope亦必须回指具体空间ClaimRevision。
- 复用KNO-003 MaterialEvidence及L1 ReadUnit精确定位；历史图面像素位置、原文相对方位和现代坐标分别保留定位命名空间，禁止互相转换。
- 旧迁移historical_features/historical_feature_anchors/historical_change_records属于历史空间切片/旧工程域；不直接当作world.historical_space_claims的生产来源，不做自动合并或晋级。跨域引用须经过SourceVersion/Evidence/ClaimRevision的显式映射和审计。

##### 19.12.4 空间参考、控制依据与误差合同

任何带坐标的GeometryClaim至少具备：
- CRS名称/代码与轴顺序、单位、坐标来源及原始坐标精度；
- 位置对象类型（当前对象点、历史锚点候选、范围、相对位置等）与适用时期；
- 控制点/控制对象清单、独立检查点、配准模型、参数、残差、最大/平均误差、局部/全局有效范围；
- 方法、工具/模型版本、输入原件/图面ReadUnit、控制依据来源和权利；
- 未知项、误差传播、替代位置候选及禁止外推区域。

无控制点/CRS/误差报告时不允许map_registered_overlay；只可在证据允许时做textual/spatial-relation展示或受限map_anchor_link。相对位置不得伪造经纬度；历史河道、道路、岸线迁移不得沿用今天坐标代表历史位置。

##### 19.12.5 FE/API、权限与G3用途

- FE明确标识“文字位置”“空间关系”“几何候选/已验证几何”；地图视图只消费有对应G3资格的几何/锚点，不用文本推断画线。
- API-018继续只读与失败关闭；新写入由D03受控命令提交ClaimRevision，不能直接修改world.entities.spatial_scope或world.historical_space_claims旧行。
- 权限动作分离为space_claim.read、space_claim.propose、space_claim.review、geometry.validate、spatial_qualification.submit；所有写入由可信Session派生Principal，空间验证者与主张提出者分离，Reviewer按具体Project/对象/Revision/用途Grant审查。
- G3用途严格区分map_anchor_link、map_registered_overlay、reconstruct_bounded、show_original_region、change_compare；一个用途PASS不外推其他用途。
- PostGIS缺失或GeometryValidation未实现时，服务必须报告NOT_IMPLEMENTED/UNVERIFIED，不能降级成JSON geometry裸渲染。
- 撤权、SourceVersion变更、空间参考/控制点修订、实体身份拆分、有效时间改变时，定向失效受影响空间ClaimRevision和G3资格。

##### 19.12.6 异常与验收

覆盖：历史/现代坐标混淆、无CRS、坐标轴颠倒、单位错误、图面像素当坐标、缺控制点、误差不明、配准外推、范围跨时段、实体身份未决、权利不允许展示、PostGIS缺失、旧空间表误晋级、geometry_claim与spatial_relation冲突。

**工程施工验收（隔离环境）**
- 三类空间主张互斥/共存规则与类型校验；
- 无坐标文字位置和空间拓扑合法表达；
- GeometryClaim缺CRS/控制点/误差/范围时不可渲染；
- 局部配准/全局配准有效边界和误差报告；
- 历史与现代位置、不同时间切片和不确定范围；
- 权利撤回、身份拆分、空间方法换版触发定向失效；
- API-018继续fail-closed，不读取未经资格验证的原始几何。

**真实生产运行验收（独立授权后）**
- 真实Catalog核对world.historical_space_claims、ClaimRevision、空间方法与字段映射；
- 验证PostGIS安装状态、真实CRS、控制点与误差模型；若未具备则只验收文字/关系空间能力；
- 以授权真实地图/档案样本验证原件定位、空间主张、G3资格及消费者行为；
- 生产Schema、空间计算、部署和数据写入另行授权。

##### 19.12.7 当前HOLD与结论

生产空间主张/关联/空间适用证据为0、PostGIS未安装、几何验证/重建未实现，均保持原HOLD。KNO-018设计只允许在证据足够时推进限定空间能力，不以安装GIS或生成坐标作为完成标准。


#### 19.13 KNO-019｜视觉材料身份管理：视觉对象Revision、原件锚点、描绘对象与权利用途分离

##### 19.13.1 历史结论与现有对象

第二步初轮/独立复核均为部分实现。现有D03目标world.visual_objects包含visual_object_id、source_id、subject_entity_id、visual_type、asset_ref、literal_reading、time_scope、space_scope、correspondence_claim、maturity。第三步生产观测为14条visual_objects，全部visual_type=today_photo，time_scope非空而space_scope为空对象；不能据此证明历史地图/照片/图像对应能力。现有旧视觉资产迁移visual_assets/visual_entity_links及其promotion gate属于媒资/链接旧工程域，不与world.visual_objects自动等同。当前视觉对象身份、来源版本、L1/L2定位、权利及不确定性映射未形成完整生产证据。

##### 19.13.2 视觉对象与被描绘对象严格分离

- VisualObject Anchor：一件视觉材料/表现对象（地图、照片、图像、绘画、图表、视频片段、数字化影像）的稳定身份visual_object_id。
- DepictedEntity：视觉材料中可能被描绘/标注的历史对象，是独立Entity Anchor/EntityRevision；一件视觉材料可描绘多个对象，一个对象也可由多件视觉材料描绘。
- VisualCorrespondenceClaim：关于“图中标记/区域/图说对应哪个实体/地点/事件”的可撤销主张；不得因asset_ref或subject_entity_id存在就认为身份已确认。
- VisualObjectRevision：不另建平行视觉Revision表；复用world.claim_revisions，subject_kind=visual_object、subject_id=visual_object_id，保存资产版本、视觉类型、原件定位、文字/图像观察、描绘候选、时空适用、权利快照、来源证据与认识状态。
- AssetRevision：精确指向L0 SourceVersion/RawItem或合法的Studio AssetRevision；不能只用文件路径、文件名、URL或source_id作为资产版本身份。
- VisualLocator：L1 ReadUnit及其定位Schema版本，明确页/图幅/区域/bbox/帧/时码；L2 MaterialEvidence和reading_unit_id用于专业观察，不复制整件原图。

##### 19.13.3 视觉对象字段与证据合同

world.visual_objects保留为Anchor，既有source_id、subject_entity_id、visual_type、asset_ref、literal_reading、time_scope、space_scope、correspondence_claim、maturity作为兼容投影。新Revision至少记录：
- source_id、source_version_id、raw_item_id或Studio asset_id/revision_id、asset_hash、asset_role（original/derivative/preview）、parent_asset_ref；
- visual_type、creator/producer（known/unknown及证据）、creation_time、depicted_time、publication_time、digitization_time分别保存；
- read_unit_id、locator_schema_version、selected_extent、media_region及其原始坐标/像素空间；
- literal_reading、caption/transcription、visual_observation、normalized_description分栏；观察与研究推断不得混合；
- candidate_entity_ids、candidate_event_ids、correspondence_claim、identity_decision_ref及支持/反证；
- temporal_applicability、spatial_applicability、spatial_reference（适用时）、precision、uncertainty；
- rights_by_action、rights_evidence_ref、attribution_requirement、watermark/crop/derivative/remote_view/third_party_processing restrictions；
- method_ref、tool/model version、input_fingerprint、evidence_snapshot_id、epistemic_status、supersedes_revision_id。

若VisualObject只是一张历史地图，不能把地图上标记直接变成真实坐标；若是一张历史照片，不能把拍摄时间自动等同被摄事件时间；若图像来源不明，则保留UNKNOWN，不推断作者、年代、地点或对象身份。

##### 19.13.4 视觉身份、真实性、权利和用途四轴独立

1. 视觉材料身份：这份图像/视频/地图/照片是什么、版本是什么、原件在哪里。
2. 描绘身份：图中对象可能是谁/哪里/什么事件；需W01/W03/W08及IdentityDecision/证据支持。
3. 材料真实性与观察质量：是否原件、复制件、修图、拼接、截帧、数字化衍生物；由来源链、D01/D02和独立证据核验。
4. 权利与使用资格：查看、下载、保存、裁剪、注释、OCR/模型处理、衍生、公开展示、外部Provider处理逐动作判定；权利未知即HOLD。

上述四轴不得折叠成一个verified/confirmed布尔值。G3的show_original_region、map_anchor_link、map_registered_overlay、reconstruct_bounded、change_compare等用途分别裁决；G5/D05发布资格另行判定。原件可合法私有处理不等于可公开展示；视觉对象被确认不等于描绘对象身份被确认。

##### 19.13.5 API、FE、跨工作面与权限

- 视觉材料页展示来源/版本、原件与衍生关系、定位、创建/拍摄/描绘时间区分、描绘候选、文字观察、反证、权利/署名和用途资格。
- 对未决描绘对象显示候选列表与依据，不把subject_entity_id投影成确定实体；单个visual_object可关联多条VisualCorrespondenceClaim。
- API只返回当前授权的精确AssetRevision/VisualObjectRevision/ReadUnit/MaterialEvidence及G3/G5资格；缺失任何一环均返回HOLD/STALE，不降级为裸读。
- D03维护VisualObject及对应主张；D04可提出跨模态发现，但不得回写VisualObject身份；D05/WATCH只消费发布允许的Revision；Agent/EXP按独立consumer/purpose/scope/rights校验。
- 任何Owner/Operator/Reviewer均不能仅凭平台角色授予公开权或历史身份确认；权限按Project/资产/Revision/动作/用途分离。
- 旧visual_assets、visual_entity_links、effective_visual_assets及promotion gate仅按各自旧域合同保留；未经迁移映射和证据复核不得写入world.visual_objects或D03 G3资格。

##### 19.13.6 撤回、失效与异常

覆盖：资产被替换、SourceVersion改变、原件/衍生混淆、图像裁切失去上下文、元数据与图说冲突、拍摄时间/描绘时间混淆、对象身份拆分、权利撤回、公开范围变化、第三方处理未授权、旧G3/G5资格、旧visual_assets晋级记录误用、图片定位Schema变化、缓存旧Revision。

资产或权利变化先阻断受影响视觉用途，再按依赖闭包重审VisualObjectRevision、VisualCorrespondenceClaim、相关空间/事件/关系主张及D05发布；无关文字证据和其他独立来源不自动失效。旧Revision与原始审计保留，不删除历史链接。

**工程施工验收（隔离环境）**
- VisualObject Anchor与DepictedEntity多对多候选、Revision追加与身份裁决；
- 地图/照片/图表/视频等多模态原件及衍生版本、精确L1/L2定位；
- 图说/标签/像素区域/现代地理坐标不同定位命名空间；
- 真实性、描绘身份、权利和用途四轴分离；
- 原件查看与公开展示、裁剪、外部Provider处理分别授权；
- 权利撤回、实体拆分、资产替换及G3/G5失效；
- 旧visual_assets体系与world.visual_objects不自动互转；
- Agent/EXP/WATCH/D05按精确Revision与当前资格消费。

**真实生产运行验收（独立授权后）**
- 核验真实world.visual_objects、visual_assets旧域、Studio AssetRevision、SourceVersion/RawItem及Storage映射；
- 对授权视觉样本逐项复算原件哈希、衍生链、定位、创建/描绘时间、身份和权利；
- 验证W01/W03/W08视觉对应裁决、G3各用途、G5发布与撤回传播；
- 真实媒体处理、Schema/Migration、公开发布及部署须另行授权。

##### 19.13.7 当前HOLD与结论

KNO-019不将旧visual_assets/visual_entity_links晋级为world.visual_objects；视觉对象身份、描绘对象身份、真实性、权利和用途资格分开保留。当前生产Revision/来源/定位/权利/资格链未完成验收，G3/G5和D05/Agent/EXP消费者仍按原HOLD执行。


#### 19.14 KNO-015—019跨领域统一数据、版本、证据、资格与失效合同

##### 19.14.1 一套稳定对象锚点、一套主张修订真源

| 领域 | 稳定Anchor | 版本/主张真源 | 关联实体与证据 | 不允许的替代 |
|---|---|---|---|---|
| 文化实体 | world.entities.entity_id | KNO-014 EntityRevision与IdentityDecision | entity_aliases、identity_decision_evidence、entity_identity_lineage | aliases数组、canonical_label或maturity不能证明身份 |
| 事件 | world.events.event_id | world.claim_revisions（subject_kind=event） | event_participations、claim evidence snapshot | 单一subject_entity_id或time_scope不能代表所有参与角色 |
| 变化 | world.changes.change_id | world.claim_revisions（subject_kind=change） | before/after、事件关联、MaterialEvidence | 两期差异不能代替变化原因 |
| 关系 | world.relation_claims.relation_claim_id | world.claim_revisions（subject_kind=relation_claim） | 主客体EntityRevision、Evidence、ProvenanceAssessment | 共现或自由文本object_value不能代替关系身份 |
| 时间 | 对应Entity/Event/Change/Relation/Space Anchor | 对应ClaimRevision.asserted_time_json | 原始纪年、换算依据、区间与冲突 | 系统timestamp或source_created_time不能代替event_time |
| 空间 | world.historical_space_claims ID | world.claim_revisions（subject_kind=historical_space_claim） | MaterialEvidence、L1 locator、CRS/control basis | textual position或现代坐标不能代替历史几何 |
| 视觉材料 | world.visual_objects.visual_object_id | world.claim_revisions（subject_kind=visual_object） | SourceVersion/RawItem/ReadUnit/MaterialEvidence、描绘实体候选 | visual_asset或subject_entity_id不能单独证明描绘身份 |

上述Anchor用于稳定引用，ClaimRevision用于表达某次有范围、可反驳、可撤销的历史判断。不同对象类型共享Revision生命周期，但不得把不同语义压成一个无类型JSON字段。ClaimRevision的subject_kind、subject_id必须匹配真实Anchor；多态引用需服务端/数据库可验证约束，不得只靠前端传入UUID。

##### 19.14.2 统一主张最小合同与领域Schema

每条KNO-015—019主张必须可映射到以下共同字段（目标语义，不代表物理列已存在）：
- claim_revision_id/revision_id、subject_kind、subject_id、claim_family_id、revision_no、supersedes_revision_id；
- assertion_type/predicate、subject_ref、object_ref、direction/role（适用时）；
- asserted_time_json、spatial_scope/valid_extent（适用时）、applicable_scope；
- evidence_snapshot_id、MaterialEvidence Revision列表、ReadUnit定位、G2资格快照；
- source_group/provenance assessment、supports/contradicts/contextualizes；
- epistemic_status、uncertainty、conflict_refs、method_ref/version、ruleset_version；
- input_fingerprint、payload_hash、authored_by、authored_at、reviewer/decision_ref；
- downstream dependency snapshot、invalidated_at/reason、current eligibility projection。

领域Schema分别为event-claim、change-claim、relation-claim、time-claim、spatial-claim、visual-object-claim；所有Schema必须有版本号、字段校验、未知值表达和迁移兼容策略。epistemic_status与maturity、G3 eligibility、workflow status是四种独立概念，不得复用同一个字段表达。

##### 19.14.3 统一证据与来源独立性

- KNO-003 MaterialEvidence是D02材料观察，不是L3主张；ClaimRevision只能引用当前有效、用途/范围匹配的G2材料观察版本。
- ClaimEvidenceLink的support_type限定supports、contradicts、contextualizes；不得把“同一来源重复出现”记作独立支持。
- provenance_assessments按具体ClaimRevision评估source group、同源/转引/派生/独立状态；同一网站、同一馆藏目录、同一底本的多个展示版本不能自动计为多个独立见证。
- 每条主张必须允许只有反证、证据冲突、证据不足或证据撤回；不允许以“没有反证”作为支持证据。
- 证据链接精确到MaterialEvidence Revision、SourceVersion、RawItem、L1 ReadUnit、locator和G2资格；旧无Revision链接标LEGACY_UNPINNED，不自动补齐。
- Entity身份决策证据继续使用KNO-014专用identity_decision_evidence，不将身份裁决塞入普通ClaimEvidenceLink后绕过专用约束。

##### 19.14.4 统一写入事务、W10失效与G3资格

1. 写入前检查当前G2资格、来源/原件/权利、证据Revision、EntityRevision、方法/规则版本和输入指纹。
2. 锁定主张族、相关Anchor与依赖边；追加ClaimRevision、角色/关联/时间/空间/视觉细节、证据链接、ProvenanceAssessment和WorldDecisionEvent。
3. 同一事务计算直接依赖与待失效用途集合；先将受影响G3当前资格置为不可消费，再提交新Revision。若依赖闭包无法计算、出现循环或失效投影不可读，事务失败关闭。
4. 事务提交后才允许提交独立G3候选；G3必须按ClaimRevision×Evidence Snapshot×RuleVersion×Purpose×Scope独立审查，不能由W方法或生产Worker写PASS。
5. G3 PASS仅写入append-only audit及当前有效资格投影；任何上游变更/撤权/身份拆分/时空范围调整/视觉权利变化均先失效后重审。
6. D04/D05/Agent/EXP/WATCH在每次读取时校验精确Revision、G3用途、范围、输入指纹与依赖状态；缓存失效传播延迟时读取端必须fail-closed。

##### 19.14.5 五类跨域端到端验收场景

- **身份拆分→事件参与/关系/视觉对应重审：** EntityRevision被拆分后，只有引用旧身份合并Revision的EventParticipation、RelationClaim、SpatialClaim、VisualCorrespondenceClaim失效；独立有效证据与不相关主张不全域撤销。
- **事件阶段与时间冲突：** 一份材料只证明命令发出，另一份材料给出实际执行的不同时间；保留两个材料声音，分别修订event phase与time claim，不把命令时间当完成时间。
- **关系反证与来源同源：** 两份材料追溯到同一底本，第三份独立材料反驳关系；ProvenanceAssessment重算，关系Revision保留冲突，G3 relation_explain定向失效。
- **空间几何与视觉权利撤回：** 图面锚点原先有局部资格，但新发现缺CRS/控制点或展示权撤销；map_registered_overlay/show_original_region分别失效，纯文字位置或独立材料主张不自动判伪。
- **视觉对象与历史对象分离：** 一张地图/照片的描绘对象身份被拆分；VisualObject自身ID不变，VisualObjectRevision追加，候选实体对应与下游空间/事件主张定向重审，不删除原件。

##### 19.14.6 统一工程准入与真实生产准入

**工程施工准入（隔离环境）**
- 先以真实Catalog与MIG-01/迁移账本确认物理对象、FK、索引、唯一约束、RLS、Pool身份及回滚路径；
- 复用既有八张world表、ClaimRevision、event_participations、provenance_assessments和dependency_edges目标职责，不按KNO数量新建多套Anchor/Revision/Evidence/Dependency表；
- 运行对象身份、Revision、Evidence、G2/G3、权限、并发、撤权、回退和依赖闭包契约测试；
- 验证旧API/旧数据投影不把旧Gate PASS误当新代际资格；
- KNO-018若PostGIS/控制点/误差模型未具备，只验收文字位置和空间关系，不宣称几何能力完成。

**真实生产准入（独立授权后）**
- 以生产pg_catalog、真实数据与当前运行Pool身份复核，不以旧V2静态DDL替代；
- 对真实样本逐项核对ClaimRevision、Evidence、SourceVersion、ReadUnit、身份/时空/视觉范围、G3审计和下游消费者；
- 真实迁移、回填、主张写入、身份裁决、G3签发、空间计算、视觉处理和部署均须Owner另行授权；
- 生产HOLD解除须逐项有真实运行证据和独立验收，不得由设计补充自动解除。


#### 19.15 KNO-011｜来源可回溯：从下游作品/解释到原件字节的双向谱系与定向失效

##### 19.15.1 历史结论与当前事实

| 证据层 | 当前事实/结论 | 设计处理 |
|---|---|---|
| 第二步初轮/独立复核 | KNO-011为实现异常；独立复核确认 | 保留原始结论，不以某个source_id或一条Evidence FK存在视为完整可回溯 |
| 第三步生产数据 | 964条world.dependency_edges未具备ClaimRevision两端绑定；通用撤权传播未证实；MaterialEvidence存在SourceVersion/RawItem/ReadUnit缺链 | 保留旧边原貌并标LEGACY_UNPINNED；不猜测补齐端点 |
| 现有系统 | Source/SourceVersion/RawItem、ReadRun/ReadUnit、MaterialEvidence、world.claim_evidence_links、Gate dependency_snapshot、studio.asset_revisions、WorkRevision/PublishedPointer等分层对象存在 | 必须形成跨层精确引用与双向追踪，不再新建第二来源图/依赖图 |

##### 19.15.2 唯一来源谱系与三类依赖图

来源可回溯的主链必须可从任一下游节点反向查询：

PublishedPointer/WorkRevision或Agent/EXP消费快照
→ D04 Finding/解释版本
→ D03 ClaimRevision及其G3用途资格
→ ClaimEvidenceLink/MaterialEvidence Revision
→ L2 ReadingUnit与有序ReadUnitEvidenceLink
→ D01 ReadUnit/ReadRun及G1资格
→ RawItem/SourceVersion/Source
→ 私有原件对象指针、字节数、SHA-256、Storage Bucket/Key与权利快照。

必须区分三类不同依赖关系：
1. **来源/证据谱系**：Source→SourceVersion→RawItem→ReadRun/ReadUnit→MaterialEvidence→ClaimRevision→Finding/WorkRevision；描述“该判断依据什么材料”。
2. **领域修订依赖**：复用world.dependency_edges，描述ClaimRevision/EntityRevision/Event/Relation/Time/Space/Visual等对象版本之间的依赖、变更影响与失效传播。
3. **Gate资格依赖**：control.gate_candidates.dependency_snapshot及G0/G1/G2/G3审计快照，描述“某次资格审查基于哪些上游资格”。Gate依赖快照不是领域来源图，领域依赖边也不能代替Gate审计。

studio.asset_revisions与WorkRevision的版本/依赖继续使用各自既有真源；通过TypedRef与dependency_edges形成显式桥接，不复制Studio/Publication表为第二版本系统。

##### 19.15.3 依赖边最小合同与旧数据隔离

world.dependency_edges的目标字段至少包括：
- dependency_edge_id、from_object_type、from_object_id、from_revision_id；
- to_object_type、to_object_id、to_revision_id；
- dependency_kind（EVIDENCE_BASIS、IDENTITY_BASIS、TEMPORAL_BASIS、SPATIAL_BASIS、VISUAL_CORRESPONDENCE、SOURCE_VERSION、DERIVED_FROM、PUBLISHED_FROM等版本化字典）；
- dependency_direction、purpose_scope、extent_scope、impact_kind、dependency_strength、basis_ref；
- source_snapshot_id、input_fingerprint、created_by、created_at、edge_revision；
- edge_status（ACTIVE、INVALIDATED、SUPERSEDED、UNKNOWN、LEGACY_UNPINNED）；
- invalidated_at/reason、supersedes_edge_id、world_decision_event_id。

强制约束：
- 新边必须同时绑定对象Anchor和精确Revision；from/to两端类型、ID、Revision归属需服务端/数据库校验。
- 新边不得仅保存自由文本、标题、URL或裸UUID；TypedRef必须能回查对象类型与权限。
- 964条历史边缺ClaimRevision两端绑定的记录标LEGACY_UNPINNED；仅在证据明确时逐项建立新Revision级边，不得批量按同名或最新记录补齐。
- 依赖边必须记录影响类型和用途范围；无从确定影响范围时标UNKNOWN，不默认无影响。
- 图闭包不得出现非法循环；合法的相互引用须按业务语义声明，不可用任意环路规避失效。
- control.gate_candidates.dependency_snapshot保持Gate资格快照职责，不复制到world.dependency_edges冒充证据链。

##### 19.15.4 反向追踪、正向影响与撤权传播

- **反向追踪**：输入任一PublishedPointer、WorkRevision、Finding、ClaimRevision或VisualObjectRevision，返回完整父链、精确Revision、证据区段、原件引用、方法/工具版本、Gate审计、来源权利和缺失节点。
- **正向影响**：输入SourceVersion、RawItem、ReadUnit、MaterialEvidence、EntityRevision或任一ClaimRevision变化，沿有效依赖边计算受影响ClaimRevision、Finding、WorkRevision、PublishedPointer、Agent/EXP/WATCH缓存及用途资格。
- **先失效后重评**：先阻断受影响用途/消费者，再异步重建影响闭包和重审；不得等待后台传播完成后仍让旧PASS可消费。
- **精确范围**：只失效实际依赖且用途/范围重叠的下游对象；无关独立来源和不同用途不全域撤销。
- **未知依赖**：若某关键节点的依赖无法证明完整，受影响消费返回TRACE_INCOMPLETE/HOLD；不能把未知依赖解释为没有依赖。
- **撤权/删除请求**：按KNO-001、KNO-008/009权利和撤回合同处理；审计历史保留，未授权的新读取/展示/外传必须停止。

##### 19.15.5 API、FE、身份与安全

- 提供Trace Explorer：从作品/解释向上查看来源，或从来源向下查看全部受影响成果；每一跳显示对象类型、Revision、来源定位、权利/资格、方法版本和状态。
- API以TypedRef查询精确版本链；不能由客户端传入任意SQL、Storage Key、Owner身份或Reviewer身份；所有数据读取逐层校验Project/对象/用途权限。
- 私有来源只返回受控引用和脱敏元数据；无权查看原件者可看到“来源受限/无法公开”的状态，不泄露内部Bucket/Key、个人信息或签名链接。
- 权限动作分离trace.read、dependency.read、dependency.propose、dependency.review、invalidation.propose、invalidation.approve；Reviewer不得审查自己创建的高风险依赖/撤权变更。
- 审计链记录request/correlation_id、from/to精确Revision、影响集合快照、失效事件、重评结果、Gate审计及消费者读取结果。

##### 19.15.6 异常与验收

覆盖：孤儿边、缺Revision、错误对象类型、循环依赖、跨Project引用、同名误连、来源版本变更、Storage字节/SHA变化、Evidence修订、权利撤回、Gate失效、缓存传播延迟、下游PublishedPointer仍指向旧版本、旧边无法归因、依赖快照与领域依赖图不一致。

**工程施工验收（隔离环境）**
- 从D05/WorkRevision/Agent响应完整反向追溯至Source/RawItem/原件SHA/locator；
- 从SourceVersion/MaterialEvidence/EntityRevision变更正向计算所有直接与间接受影响Revision；
- 964条旧边按LEGACY_UNPINNED隔离，逐项证据归因样本测试；
- TypedRef、Revision FK、边类型字典、环路检测和跨Project负向测试；
- 先失效后重审、缓存传播延迟fail-closed、不同用途/不同来源精准隔离；
- 追踪接口不泄露Storage Key/隐私信息，完整Trace与TRACE_INCOMPLETE边界明确。

**真实生产运行验收（独立授权后）**
- 核验真实world.dependency_edges、ClaimRevision、Studio AssetRevision、WorkRevision、Publication、Gate和Source表物理关联；
- 对授权生产样本执行双向追踪与撤权/修订传播，读回Runtime、GateAudit、消费者终态；
- 逐项复核964条历史边是否可归因，不允许批量猜测补齐；
- 生产回填、依赖边写入、资格撤销和部署须另行授权。

##### 19.15.7 当前HOLD与结论

964条dependency_edges缺ClaimRevision两端绑定、通用撤权传播未证实，均保持HOLD。KNO-011复用既有world.dependency_edges和Gate dependency_snapshot，不新建第二依赖图；来源可回溯必须落实到精确Revision和原件字节，而不是只到Source ID。


##### 19.15.8 当前生产实现、失效事件语义与EXP结果级降级证据（2026-12-20）

本节是对§19.15.1—§19.15.7的当前main/生产证据回填和施工解释，不另建依赖图、资格真源或失效事件体系。

**Owner资格有效性裁决：** 2026-12-10正式裁决要求按内容、依赖、权利、范围、用途/消费者及策略版本变化触发复审；日历到期不是统一失效依据。长期资格必须具备明确依据和复审条件。不得把valid_until为空直接解释为过期，也不得把legacy_untrusted历史审计行解释为长期资格。

**当前生产事实（mohen-cloud，2026-12-20只读核验）：**
- control.invalidation_events共22条，全部disposition=BLOCKED；13条producer_method_id=independent-gate-control，7条为mab-m5-artifact-content-revision，2条为P08 sample-trial-15演练样本。
- 20条Gate关联事件具有revoked_gate_audit_id、control_request_id及blocked_count；这只证明请求/直接资格投影删除可追溯。20条的affected_publication_revisions和dependency_paths均为空。2条P08样本虽包含6个Publication Revision和10条消费者/路径，但明确是sample-trial，不是真实业务传播证据。
- BLOCKED是阻断/未完成处理状态，不是撤销传播完成状态。blocked_count仅记录直接删除的qualification_current投影行数，不代表受影响Publication/EXP/WATCH/缓存的处理数量。
- control.revoke_gate_qualification通过独立Gate签发者绑定校验后删除精确gate_audit_id对应的qualification_current行并写入BLOCKED事件；该函数不填充Publication Revision和dependency_paths。control.qualification_allows调用current_qualification_is_valid，后者沿gate_candidates.dependency_snapshot递归检查Gate资格祖先。这是Gate资格依赖检查，不等于world.dependency_edges领域依赖闭包。
- world.dependency_edges共964条；虽已存在from_claim_revision_id/to_claim_revision_id字段，但两端Revision绑定均为0。964条均不得作为修订级影响闭包输入，按LEGACY_UNPINNED隔离。
- control.qualification_current共64条：producer 62、watch 2、visual_stage 0；64条均关联independent_gate/PASS/current_valid=true。gate_audits共820条，其中independent_gate/PASS 109条，均有valid_until且无非空long_term_basis；legacy_untrusted 711条均无valid_until，不能作为当前资格或长期资格。
- 当前EXP API-015未向retrieveMaterials传入可信qualification上下文，检索失败关闭并返回空结果degraded；ExploreWorkbench显示知识库不可用、无材料并允许重试。API-018的visual_stage读模型依赖qualification_current，但当前visual_stage投影为0；空间Evidence读取仍将资格标为NOT_VERIFIED、原始权利元数据标为未评估，几何不可渲染。当前没有证据证明EXP逐项消费invalidation_events并完成结果级状态迁移。

**强制解释：**
1. Gate审计、当前资格投影、长期资格、领域依赖边、失效事件和消费者读取是不同层次；任何一层存在不代表下一层完成。
2. BLOCKED不得解释为APPLIED、已撤销全部下游或传播完成；必须分别记录事件处理、Gate资格、Publication Revision、EXP/WATCH结果和缓存处理状态。
3. 对象级依赖不得直接等同修订级依赖；旧边不弱匹配、不批量回填。
4. 当前visual_stage=0只说明该消费者没有当前资格投影，不等于全平台G5资格为0；producer/watch仍有当前投影。
5. 711条legacy_untrusted无valid_until历史行不属于长期资格；本次109条独立Gate审计中没有长期资格样本，不能据此认定长期签发路径已生产验收。
6. EXP结果级目标是受影响项精准降级、无关合法项继续、每次读取重验并可追溯恢复；不得用全局空态掩盖部分失效，也不得用Demo替代。

**安全提示：** Supabase Advisor对control.artifact_content_columns与control.consumption_blocks提示RLS未启用；本次权限只读核验显示control schema对anon/authenticated无USAGE，且未发现两表对anon/authenticated的直接表权限。因此当前证据不支持匿名/普通认证用户可直接访问这两表，但RLS关闭仍是纵深防御告警，留待G7按原数据库/安全专业责任核验；本节不授权修改RLS/GRANT。

#### 19.16 KNO-012｜证据与反证并存：支持/反驳/语境化、来源独立性与竞争主张

**A18精确依赖实施索引：** P5契约§9.6—9.7明确六类型当前物理、具名publication_action/合法真实purpose配置、W10/P08反向闭包、旧边隔离及结果级阻断回执；§19.15.8的历史22事件、964旧边不能推为当前业务传播完成。统一实际P08控制事件及Admin影响投影，不新建领域图。

##### 19.16.1 历史结论与当前生产事实

第二步初轮与独立复核均为部分实现。现有world.claim_evidence_links支持supports、contradicts、contextualizes三类support_type；第三步生产观测7条候选项目链接均为supports，未见contradicts/contextualizes样本。此为当前数据覆盖观察，不代表系统绝不支持其他类型，也不代表7条支持链接已完成真实史实核验。

##### 19.16.2 EvidenceLink与ClaimRevision关系

- 每个ClaimRevision必须拥有独立证据快照；证据快照绑定具体MaterialEvidence Revision、SourceVersion、ReadUnit locator、G2资格、用途/范围及input_fingerprint。
- world.claim_evidence_links继续作为对象层兼容链接；新写入必须绑定claim_revision_id或能唯一解析至该Revision的受控关系，不能只绑定claim_object_id裸UUID。
- support_type严格为supports、contradicts、contextualizes；三者均为一等关系，不设“反证”作为附注文本。
- 一个Evidence可支持一个主张、反驳另一个主张或仅提供背景；不能因其总体倾向而全局标为支持/反驳。
- EvidenceLink必须记录selected_extent、source_voice、assertion_kind、G2决策、允许用途、范围和来源依赖；链接修订追加，不覆盖旧关系。

##### 19.16.3 证据关系语义与来源独立性

**supports**：该证据在指定范围内为主张提供直接或间接支持；必须说明支持哪一部分、支持强度依据和限制，不将语境相似当直接证明。

**contradicts**：该证据与主张的全部或部分内容冲突；必须说明冲突对象、范围、时间口径和可能解释。冲突不自动证明原主张为假，须检查材料声音、版本、时段和对象身份。

**contextualizes**：该证据补充背景、制度、地理、术语或条件，但不直接支持/反驳目标主张；不得计入支持数量。

来源独立性复用world.provenance_assessments，按ClaimRevision与SourceGroup判断：
- INDEPENDENT：有明确证据证明来源链独立；
- DERIVED：可追溯为转引、抄录、编译、共同底本或派生；
- POSSIBLY_SHARED：有同源可能但未能确认；
- UNKNOWN：来源谱系不足，不能判断。

不得按“来源数量”“网站域名”“出版物数量”计算独立见证数；同源材料保留原始条目，但在证据综合时归为同一来源谱系或未知组。

##### 19.16.4 冲突集合与竞争解释

- 复用world.conflicts登记竞争主张/证据冲突，保留open、resolved、preserved_open、rejected等原有状态语义；裁决历史通过world.world_decision_events追加保存。
- 冲突对象必须指向具体ClaimRevision/EntityRevision/事件/关系/时间/空间/视觉Revision，记录variant、范围、时间口径、冲突类型、支持与反证证据快照、提出/处理人及原因。
- 区分直接矛盾、对象身份冲突、时间口径冲突、空间范围冲突、材料声音不同、转引依赖冲突、方法/测量口径差异；不同类型不能一律用“观点不同”掩盖。
- 同一主题可以并存多个互斥ClaimRevision；解决冲突不删除旧主张，而是新增裁决事件与新Revision，说明被采纳、被限制、被撤回或继续开放的理由。
- 无反证样本必须区分“未发现反证”“尚未搜索”“搜索范围不足”“反证资料不可访问”，不能将缺失证据包装成无反证。

##### 19.16.5 FE/API/权限与消费者表达

- FE按主张并列显示支持、反驳、语境化证据；展示来源声音、原文区段、来源独立性、时间/空间适用范围、方法质量、未决问题与冲突状态。
- API返回ClaimRevision及完整证据关系快照；不能仅返回一个支持数、权重分或AI结论。
- 权限动作分离evidence_link.read/propose、counterevidence.propose、provenance.review、conflict.open/review/resolve；提出者不得独立裁决自己提交的冲突。
- Agent可以提出反证线索、候选冲突或来源依赖，但不得自行删除反证、改变support_type、关闭冲突或签发G3。
- D04/A10及WATCH/Agent消费时必须显示开放争议和范围限制；G3可对“有界争议说明”用途PASS，但不能把争议内容压成无争议事实。
- 证据权重不使用无依据数值分；来源独立性、直接性、范围、材料质量和反证状态分别呈现。

##### 19.16.6 异常与验收

覆盖：反证被遗漏、语境化误记为支持、同源转引计为独立、来源声音混淆、证据片段超范围、G2失效仍保留PASS、冲突被覆盖、无反证误写为已搜索、不同时间/空间范围被强行比较、Agent过滤不利证据、Reviewer自审。

**工程施工验收（隔离环境）**
- supports/contradicts/contextualizes三类关系正反例；
- 同一Evidence对不同Claim的不同关系；
- 同源、派生、可能同源、未知四种来源独立性；
- 直接矛盾、范围不同、时间不同、声音不同等冲突分类；
- 多ClaimRevision竞争、开放冲突保留、裁决追加与撤回；
- 无反证/未搜索/范围不足/不可访问四种状态；
- Agent不得隐藏反证，G3有界争议用途与无争议用途隔离。

**真实生产运行验收（独立授权后）**
- 核验真实world.claim_evidence_links、world.conflicts、provenance_assessments、ClaimRevision和G3结构；
- 对真实主张样本回溯supports/contradicts/contextualizes、来源谱系和证据独立性；
- 验证新反证、来源撤权、Evidence修订及冲突裁决对G3/D04/D05/Agent的定向传播；
- 生产链接回填、冲突裁决、G3签发与部署须另行授权。

##### 19.16.7 当前HOLD与结论

当前7条候选ClaimEvidenceLink均为supports、未见contradicts/contextualizes样本；来源独立性和真实冲突处理尚未生产验收。KNO-012要求把反证与语境化提升为可查询、可审计、可撤销的一等关系，不以新增证据数量或数值权重替代研究判断。


#### 19.17 KNO-013｜认识状态管理：主张认识状态、证据门资格与对象成熟度分离

##### 19.17.1 历史结论与当前事实

第二步初轮/独立复核均为部分实现。第三步生产审查记录发现world.claim_revisions有97条记录，97条均有assertion_payload_json但未见epistemic_status键，其中8条asserted_time_json非空；106条world.entities均为candidate，world.identity_decisions为0。上述事实不代表97条主张均为错误，只说明认识状态表达和Revision闭环仍不完整。

##### 19.17.2 四类状态轴严格分离

1. **Epistemic Status（认识状态）**：某一精确ClaimRevision在特定证据范围内的研究判断状态。
2. **Maturity（成熟度）**：对象/内容的粗粒度数据成熟度，沿用control.maturity_status，不等于史实可信度。
3. **Gate Eligibility（资格状态）**：G0/G1/G2/G3按对象版本×用途×范围签发的UNASSESSED/PASS/HOLD/REJECT/REVOKED资格，不等于主张为真。
4. **Workflow Status（工作流状态）**：D00/D01/D02/D03任务执行、审核、补充、撤回等流程状态，不等于认识结论。

事件阶段（PLANNED/ORDERED/STARTED/COMPLETED等）、实体身份状态（CANDIDATE/CONFIRMED_IN_SCOPE等）和视觉/空间验证状态也各自独立。任何UI/API/Agent不得把它们折叠为一个verified/approved布尔值。

##### 19.17.3 主张认识状态枚举与语义

ClaimRevision层认识状态建议为：
- CANDIDATE：候选判断，已有可追溯输入但尚未完成必要审查；
- SUPPORTED_IN_SCOPE：在明确时间/空间/对象/谓词/证据范围内获得支持，不代表绝对真实或所有用途均可消费；
- CONTESTED：存在实质反证、竞争主张或来源/方法冲突，必须显示冲突双方；
- UNRESOLVED：证据、身份、时间、空间、来源独立性或方法条件不足，当前不能判断；
- RETRACTED：该版本主张因反证、来源失效、逻辑错误或不适用而被撤回；
- SUPERSEDED：被后续Revision替代，历史版本保留且不得作为当前主张读取。

状态是ClaimRevision属性，不是Entity Anchor全局状态；同一实体可同时有一条SUPPORTED_IN_SCOPE主张、一条CONTESTED主张和一条UNRESOLVED主张。不同用途和范围的结论不得强制归并为单一“实体可信度”。

##### 19.17.4 状态转换与证据门槛

- 新建主张默认CANDIDATE；缺来源/定位/证据的主张可直接UNRESOLVED或HOLD，不因创建成功自动升级。
- CANDIDATE→SUPPORTED_IN_SCOPE须具备精确Evidence/G2快照、来源独立性说明、范围边界、反证检索范围及有权研究Reviewer的判断依据。
- CANDIDATE/SUPPORTED_IN_SCOPE→CONTESTED：出现实质反证、同源误判、对象身份冲突、时间/空间口径冲突或可信竞争主张时追加新Revision/Conflict事件。
- CANDIDATE/CONTESTED→UNRESOLVED：关键来源、定位、身份或适用范围无法核实；保留未知原因及恢复条件。
- SUPPORTED_IN_SCOPE/CONTESTED→RETRACTED：原依据被证伪、来源被确认伪造、主张逻辑错误或关键证据失效且无法继续支持时，由有权Reviewer给出明确理由。
- 任一旧Revision被新版本取代时标SUPERSEDED；不物理删除、不覆盖旧证据和历史审计。
- G2/G3资格变化不能自动更改Epistemic Status；资格撤销可能触发重审，但不等于主张必然为假。反之，主张认识状态SUPPORTED_IN_SCOPE也不代表G3所有用途PASS。
- 所有状态迁移记录from/to、claim_revision_id、evidence_snapshot、reason_code、method/ruleset version、reviewer Principal、时间、输入指纹、supersedes_decision及影响闭包。

##### 19.17.5 数据映射、API与前端统一表达

- 以world.claim_revisions为认识状态唯一版本真源；epistemic_status应成为受控字段或版本化Schema中必填的类型化字段，需Catalog核验后确定物理实现；不得只靠各领域自由JSON键或前端本地状态。
- 各领域event/change/relation/time/space/visual claim使用统一状态语义，同时允许领域特定的uncertainty、conflict_type与evidence_basis。
- Entity身份状态继续由KNO-014 IdentityDecision/EntityRevision管理；事件阶段由KNO-015管理；G3资格由独立Gate管理；这些状态不复制进epistemic_status。
- API返回epistemic_status、status_reason、scope、evidence_snapshot、conflict_refs、reviewer/decision_ref及G3资格独立字段；缺字段时返回UNKNOWN/UNASSESSED，不自动填SUPPORTED。
- FE与Agent必须同时呈现认识状态、证据/反证、适用范围和资格状态；不能以颜色或徽章将SUPPORTED_IN_SCOPE包装成“已证实历史事实”。
- 权限动作分离claim.read、claim.propose、claim.epistemic.review、claim.retract、claim.restore_propose；Agent/自动Worker只能提出候选和建议，不能签发认识状态转换；Reviewer需具备对象/Revision/Project/用途Grant，撤回与恢复需记录理由及独立复核。

##### 19.17.6 异常与验收

覆盖：maturity被误作认识状态、G3 PASS被误作史实确认、无反证检索却标SUPPORTED、反证出现仍保持SUPPORTED、旧Revision被覆盖、身份状态与主张状态混淆、不同范围主张被强行合并、Reviewer自审、Agent写入状态、API/UI/Agent状态映射不一致、状态迁移缺证据或缺理由。

**工程施工验收（隔离环境）**
- 六种认识状态及其合法/非法转换；
- 同一实体多条主张不同状态并存；
- maturity、epistemic_status、G3 eligibility、workflow status四轴独立；
- G2/G3撤权触发重审但不自动判假；
- 反证新增、来源独立性变化、身份拆分、时间/空间范围变化触发定向状态更新；
- API/FE/Agent显示同一ClaimRevision状态和范围；
- 无Reviewer Grant、Agent自签、无证据升级、旧Revision覆盖等负向测试。

**真实生产运行验收（独立授权后）**
- 真实Catalog核验ClaimRevision与epistemic_status物理映射、枚举/约束、RLS和状态事件；
- 对真实主张样本重建状态历史、证据快照、Reviewer身份和范围；
- 验证反证、撤回、恢复、G3资格变化及D04/D05/Agent消费者的一致表达；
- 生产数据回填、状态迁移、Reviewer签发及部署须另行授权。

##### 19.17.7 当前HOLD与结论

97条world.claim_revisions均有assertion_payload_json且均未见epistemic_status键；其中8条asserted_time_json非空；106条实体均为candidate，world.identity_decisions为0。以上保持原始观测和HOLD。KNO-013建立统一认识状态合同，但不将缺字段自动补成某种状态，不将maturity或G3资格替代认识判断。


#### 19.18 KNO-011—013跨域统一谱系、证据冲突与认识状态合同

##### 19.18.1 三项KNO的职责边界

- KNO-011回答“一个下游判断能否回到它实际使用的来源、版本、原件、字节、定位和资格；上游变化会影响哪些下游Revision”。
- KNO-012回答“哪些材料支持、反驳或提供背景；来源是否独立；竞争解释如何并存和被审议”。
- KNO-013回答“当前某条精确主张在什么范围内处于候选、支持、争议、未决、撤回或被替代状态”。
三者互相依赖但不互相替代：来源可回溯不等于证据支持；证据支持不等于无反证；认识状态SUPPORTED_IN_SCOPE不等于G3用途PASS。

##### 19.18.2 统一对象与状态组合

| 组合 | 正确表达 | 禁止推导 |
|---|---|---|
| Source链完整、G1/G2有效、尚无独立支持 | 可追溯的材料观察候选 | 直接SUPPORTED_IN_SCOPE |
| 有supports证据但来源同源/依赖未知 | 支持关系存在，独立性UNKNOWN/POSSIBLY_SHARED | 多份独立证据 |
| 有支持与反驳并存 | CONTESTED或范围拆分后的多条主张 | 用多数票自动决出真伪 |
| 主张SUPPORTED_IN_SCOPE但G3资格HOLD | 研究判断有支持，当前用途不可消费 | 继续在EXP/WATCH公开使用 |
| 主张UNRESOLVED但G3允许争议说明 | 可按限定用途展示“尚不能判断” | 改写成确定事实 |
| 上游来源/权利撤回 | 先阻断实际依赖用途并重审 | 自动判定所有相关历史主张为假 |

##### 19.18.3 统一变更与审计顺序

1. 上游Source/RawItem/ReadUnit/MaterialEvidence或权利发生变化，KNO-011依依赖边定位影响范围。
2. KNO-012更新证据关系、来源独立性和Conflict，不删除原支持/反证历史。
3. KNO-013对受影响ClaimRevision追加认识状态修订及理由；不得直接覆盖旧Revision。
4. W10/WorldDecisionEvent记录回退目标、受影响对象、重审方法和下游失效。
5. 对新Revision重新申请G3用途资格；G3不由认识状态自动生成。
6. D04/D05/Agent/EXP/WATCH读取时校验最新Revision、证据快照、G3资格和依赖状态；不完整则TRACE_INCOMPLETE/HOLD。

##### 19.18.4 联合验收场景

- 上游RawItem SHA改变：旧Evidence/ClaimRevision可回溯但停止新消费；重新读取后追加Evidence版本，重新评估supports/contradicts和epistemic_status。
- 新独立反证出现：KNO-011定位所有依赖旧结论的输出；KNO-012追加contradicts并识别来源独立性；KNO-013将受影响主张改为CONTESTED或UNRESOLVED；G3相应用途失效。
- 同一来源被多个站点转载：KNO-011建立DERIVED依赖链；KNO-012不计为独立见证；KNO-013不得因来源数量增加而升级状态。
- 身份拆分影响时间/关系/空间/视觉主张：按KNO-014—019精确Revision定向失效；独立来源与不受影响用途保持有效。
- 权利撤回但内容未被反证：KNO-011阻断受限消费；KNO-012保留证据历史与权利限制；KNO-013不自动将主张改判RETRACTED，须分别审查事实依据是否仍可合法核验。

##### 19.18.5 当前准入与生产边界

KNO-011—013设计补充必须在前四批B3字段和对象边界上施工；若独立Reviewer提出字段/权限/Revision变更，须回溯调整KNO-001—009、014—019相关条款并登记差异，不得静默冻结共享字段。生产964条依赖边、7条全supports链接、97条ClaimRevision均缺epistemic_status字段（8条asserted_time_json非空）保持原始观测；任何回填、关系补写、状态迁移、Gate签发、生产运行和部署均须Owner另行授权。


#### 19.19 KNO-004｜D03世界建构工作台：W01—W10方法、候选ClaimRevision、独立G3与D04交接

##### 19.19.1 历史结论、专业职责与当前实现证据

| 层级 | 已知事实 | 本次设计结论 |
|---|---|---|
| 第二步初轮/独立复核 | KNO-004为部分实现；FE与专业工作台不足，BE/DATA存在局部对象和流程 | 不把D03 Adapter、API或表存在视为完整世界建构 |
| D03专业主规 | W01—W10负责身份、事件/变化、关系、时间、空间、视觉对应、主张拆分、来源独立性、竞争认识及依赖一致性；D03只建构有证据边界的历史世界，不代替D04解释 | W方法是专业方法真源；不得由N执行任务或D04 Agent改写 |
| D03现有代码 | d03-world-construction Adapter调用context.extractWorldClaim；缺少该执行绑定时返回HOLD；d03-resume-input只从当前G2有效的MaterialEvidence派生窄W07/change候选 | 当前为窄路径，不是W01—W10完整施工能力 |
| D03方法绑定 | method-binding-contract中W07仅有world claim persistence binding；W01—W06、W08—W10仍HOLD；N01—N06提取/推理作业无可验证实现 | W07持久化绑定不等于W07研究方法完成；不推断N任务含义 |
| G3现有代码 | gate-stage-output-attestation的D03输出核验当前限定W07/change对象；d04-g3-qualification负责D04输入前检查精确G3资格，不负责签发G3 | G3独立签发必须与Adapter候选产出、下游资格检查分离 |
| Gate物理实现 | 202610160300六阶段Gate迁移已扩展control.gate_audits/qualification_current，加入generation、purpose、scope、consumer、dependency snapshot、input/output fingerprint、rule version、supersedes/current_valid并移除旧唯一约束；20261113180000目前只绑定world.explain_bounded | 优先复用M5六阶段Gate唯一真源，但需按真实Catalog核对D03 vNext合同；不能回退到旧G2/G3视图，也不另建第二Gate |
| 前端与权限 | D03 issue/consume是签名内部恢复/交接接口，不是用户工作台；当前未见完整D03 FE工作台 | FE、Owner治理队列、研究Reviewer队列和G3独立审查视图必须补齐 |

##### 19.19.2 D03工作台唯一主流程

1. **输入冻结**：选择G2 PASS且当前有效的精确MaterialEvidence Revision、SourceVersion、RawItem、L1 ReadUnit/locator、G0/G1资格、用途/范围和权利快照。
2. **研究任务定义**：明确研究问题、对象范围、时间/空间边界、缺口、允许的W方法组合、禁止推断项及验收目标；不能以自由Prompt代替方法计划。
3. **W方法规划**：W01—W10按D03专业主规选择单法、并行或有条件组合；每个方法记录输入对象Revision、适用条件、排除条件、预期Claim类型、证据要求和输出Schema版本。
4. **N执行作业**：技术执行层可调用N01—N06，但每个N Job必须有stage=D03、job_id/version、W方法映射、输入/输出Schema、模型/工具/配置、权利边界、错误与回执；仓库当前没有足以证明N01—N06具体映射的完整合同，不得猜测N编号语义。未绑定或跨Stage复用不明时HOLD。
5. **候选生成**：产出Entity/Identity、Event/Participation、Change、Relation、Time、Space、Visual correspondence、Conflict/Provenance及Dependency等候选对象/ClaimRevision；候选必须保留支持、反证、来源声音、范围与不确定性。
6. **持久化与复核**：按KNO-014—019、KNO-011—013的Anchor/Revision/Evidence/Dependency合同追加版本；由研究Reviewer逐项校核对象身份、主张拆分、证据链接、来源独立性、时空适用和竞争解释。
7. **G3提交**：只有候选输出与精确Revision/证据快照持久化成功后，才可提交独立G3；Adapter/Worker不得自签PASS。
8. **D04交接**：仅把G3 PASS且purpose/scope/consumer/input fingerprint匹配的精确ClaimRevision交给D04；G3 HOLD/REJECT/REVOKED/过期/不匹配时不得由D04自行降级消费。

##### 19.19.3 W01—W10方法合同与N01—N06执行层

W01—W10是专业研究方法，不是模型或Agent名称。每个W方法输入/输出至少包含：
- method_id/version、research_question、applicable_subject_types、required_input_revisions、required_G2/G1/G0 snapshot；
- evidence_requirements、counterevidence_requirements、source_independence_rules、temporal/spatial constraints；
- candidate_object_types、claim_revision_schema、required_fields、uncertainty_fields、dependency_edges；
- output_manifest_hash、method_result、hold_reasons、reviewer_notes、correlation_id。

N01—N06仅是候选技术执行作业族；每个作业需在独立Registry中声明stage、job_id、version、method_ids、model/provider/tool、prompt/config hash、input_schema、output_schema、retry/idempotency、privacy/rights、audit fields。D03与D04即使使用同名N编号，也必须以stage+job_id+version唯一识别；不允许把D03提取作业自动当作D04解释作业。没有合同或实际绑定的N Job不得运行于正式链路。

当前W07 persistence binding只说明可以把符合既定形状的候选写入目标对象；不证明W07方法判断、W01—W10完整研究流程或N01—N06执行已经完成。当前d03-resume-input生成的单个W07/change候选是恢复链路种子，不是完整D03研究任务。

**A18 W2b1 施工级补充：** AGENT_PRO KAD6.3逐W01—W10给出精确输入/候选对象、method/implementation版本、现有stage job和真实Receipt，N编号不能虚造或运行，已知W07局部绑定保护，现行HOLD不取消。

##### 19.19.4 D03数据持久化与输出合同

- 复用D03 L3八类既有/目标World对象职责：entities、events、changes、relation_claims、historical_space_claims、visual_objects、claim_evidence_links、conflicts；实体身份沿KNO-014，其他领域版本沿KNO-015—019。
- 复用D03目标扩展：claim_revisions、event_participations、identity_decisions/identity_decision_evidence、provenance_assessments、dependency_edges、world_decision_events；不按W方法或N作业另建一套表。
- 每个输出必须有Anchor ID、ClaimRevision ID、subject_kind/subject_id、revision_no、supersedes、Evidence Snapshot、G2资格、方法/规则版本、输入指纹、范围、epistemic_status、uncertainty、dependency snapshot。
- claim_revision.assertion_payload_json中的qualification字段只能是UNASSESSED或待审语义，不得由生产Adapter写G3 PASS；G3资格保存在独立Gate审计及当前有效投影。
- D03输出必须区分事实主张、身份裁决、材料提及、来源依赖、时间/空间/视觉对应、研究假设与开放冲突；不得把D04的解释、理解增量或叙事文字写入L3。
- 研究对象的稳定身份和Revision必须与KNO-014—019保持一致；D03不得为同一实体/事件/关系再创建平行Anchor或Revision。

##### 19.19.5 G3独立资格：七用途、当前绑定与物理映射

D03 G3七种用途按D03合同精确分离：
- world.explain_bounded；
- world.show_original_region；
- world.map_anchor_link；
- world.map_registered_overlay；
- world.reconstruct_bounded；
- world.change_compare；
- world.relation_explain。

每条G3审查绑定ClaimRevision×evidence snapshot×G2/G1/G0上游快照×purpose×allowed_scope×consumer×rule_version×input/output fingerprint。一个purpose PASS不得外推其他purpose；一个ClaimRevision可在不同用途上分别PASS/HOLD/REJECT/REVOKED。

当前迁移仅为world.explain_bounded建立了G3 reviewer binding；其他六种用途没有可据此确认的Reviewer/Consumer绑定，继续HOLD。D03消费者映射必须逐项核对A01—A12的G3最低需求，不得因存在G3通用Gate就推定七用途全开。

物理Gate映射：
- M5六阶段Gate迁移已将旧control.gate_audits扩展为带architecture_generation、purpose namespace/code/version、consumer、allowed_scope、dependency_snapshot、input/output fingerprint、rule_version、supersedes和current_valid的多阶段审计模型，并以qualification_current承载当前资格投影。
- D03专业合同中world_gate_audits_vnext/world_eligibility_vnext表达的是新代际G3审计与资格职责；工程阶段应先对照真实pg_catalog、迁移顺序、RLS/Pool、唯一约束和Gate API，确认现有六阶段control.gate_audits/qualification_current是否已完整满足该逻辑合同。
- 若现有六阶段结构满足全部字段、隔离、Reviewer绑定、范围和审计要求，则复用同一物理Gate真源；若不满足，按D03合同提出受控vNext隔离映射。不得同时建立两套G3审计与资格表，也不得退回旧G2/G3视图。
- G3 stage-output attestation必须覆盖D03所有允许的ClaimRevision subject_kind、W方法、七种purpose和证据快照；当前只支持W07/change的实现不足以作为全D03 G3能力。

##### 19.19.6 D03 FE、API、角色与状态机

FE工作台至少包括：
- 研究任务/问题面板：目标、范围、方法组合、依赖和缺项；
- 证据输入面板：G2/G1/G0快照、SourceVersion、ReadUnit定位、原貌和权利；
- 世界建构面板：实体/事件/关系/时间/空间/视觉候选、主张版本、支持/反证、来源独立性；
- 研究复核面板：W01—W10方法依据、N Job输出、未知/冲突、Revision差异和依赖影响；
- G3审查面板：七用途、限定范围、Consumer、独立Reviewer、理由、当前资格与失效记录；
- Owner治理面板：风险/例外/范围授权及队列决策，不伪装为专业Reviewer。

API区分研究任务创建/方法计划、候选运行、Revision追加、Reviewer复核、G3提交/读取、D04交接；d03-issue/d03-consume签名接口继续只服务内部受控恢复/交接，不冒充前端业务API。所有身份由可信Session/Worker派生；客户端不得传入G3 PASS、Reviewer Principal、gate signer、production status或任意Storage Key。

D03工作流状态与认识状态/G3资格分离：
- task：DRAFT→READY→RUNNING→PARTIAL/CANDIDATES_READY→REVIEW_PENDING→G3_PENDING；
- 执行异常：FAILED_RETRYABLE/FAILED_FINAL/CANCELLED/RECOVERY_PENDING；
- G3资格：UNASSESSED/PASS/HOLD/REJECT/REVOKED；
- Claim epistemic_status：沿KNO-013管理；
- 任一上游G2/G1/G0、SourceVersion、Evidence、EntityRevision或方法版本变化时，先阻断受影响用途，再创建重审任务；不覆盖旧任务/旧Revision。

权限分离：D03生产者、研究Reviewer、G3 Reviewer/Signer、Owner、Platform Operator分权；生产者不能自审；Owner治理批准不自动等于G3签发；全局Operator不得绕过对象/用途Grant。Agent只能提出候选、反证和方法建议，不能决定事实或签发G3。

##### 19.19.7 当前代码差异、异常与验收

当前代码/迁移证据：
- d03-world-construction Adapter依赖context.extractWorldClaim；无实现绑定时HOLD。
- d03-resume-input当前只从G2有效MaterialEvidence生成窄W07/change输入。
- method-binding-contract仅W07有持久化绑定；W01—W06、W08—W10仍HOLD；N01—N06无可验证执行绑定。
- gate-stage-output-attestation的D03 G3输出核验当前限定W07/change；不能覆盖全部W对象和七种purpose。
- d04-g3-qualification是D04消费前的G3资格检查，不是G3签发器。
- D03 issue/consume是内部签名恢复链；完整FE工作台尚未形成。

**工程施工验收（隔离环境）**
- W01—W10逐方法输入/输出Schema、对象类型、证据门槛、反证与不确定性；
- N01—N06按Stage绑定、模型/工具版本、幂等、重试、权限和审计；无绑定作业失败关闭；
- 八类World对象及D03目标扩展、ClaimRevision、Evidence/Dependency/Provenance一致性；
- G3七用途分别测试正确对象、scope、consumer、输入指纹、Reviewer绑定和过期失效；
- 生产Adapter输出PASS但无G3 audit时必须拒绝D04消费；
- G3审计不能由D03生产者自签，Owner批准不能替代独立Reviewer；
- G2撤权、来源变更、身份拆分、反证新增和W10依赖失效均定向阻断；
- D04只接收当前有效G3的精确ClaimRevision。

**真实生产运行验收（独立授权后）**
- 先对照真实pg_catalog、迁移、六阶段Gate字段、RLS/Pool、Reviewer绑定与D03 vNext合同；
- 选择真实G2合格材料执行W方法、候选Revision、研究复核、G3独立审查及D04交接；
- 读回生产Task/ProductionRun/ClaimRevision/Evidence/Dependency/G3 audit/qualification_current/Receipt/Runtime完整链；
- 逐项验证七种purpose；未绑定的用途保持HOLD；
- 生产代码、Schema、Gate签发、数据写入与部署均须另行授权。

##### 19.19.8 当前HOLD与结论

KNO-004设计目标可冻结，但D03 FE工作台、W01—W10完整执行绑定、N01—N06技术作业、全对象G3输出核验和七用途资格尚未形成生产证明。当前W07持久化路径及窄恢复输入不能代表D03全能力。G3只有已绑定且经独立审核的purpose可按范围消费；其他用途保持HOLD。


#### 19.20 KNO-005｜D04人文发现工作台：A01—A12方法、L4解释版本、独立G4与D05交接

##### 19.20.1 历史结论、专业职责与当前实现证据

| 层级 | 已知事实 | 本次设计结论 |
|---|---|---|
| 第二步初轮/独立复核 | KNO-005部分实现；FE与完整研究工作台缺失，BE/DATA有局部路径 | 不把meaning.findings表或单个A06 persistence binding当作完整D04 |
| D04专业契约 | A01—A12决定如何发现值得理解的内容；G4五用途决定解释如何被D05消费；L4解释不得改写L3历史事实 | 方法与用途多对多，不自动PASS；D04只负责解释和理解增量 |
| 当前Adapter/Resume | d04-humanistic-discovery依赖context.extractHumanisticFinding；未实现时HOLD。d04-resume-input仅从G3有效ClaimRevision派生窄A06 bounded explanation输入，不调用付费Provider/LLM | 当前是确定性恢复/候选种子，不是A01—A12人文研究能力 |
| 方法绑定 | method-binding-contract仅A06有meaning.findings persistence binding；A01—A05、A07—A12仍HOLD；N01—N06推理作业无可验证实现 | A06持久化绑定不等于A06完整解释方法；不得宣称12方法已实现 |
| 数据迁移 | 20261113190000将persist_private_humanistic_finding写入约束扩展到A01—A12，但扩展持久化函数不等于A方法执行绑定或G4资格 | 不将Migration支持的method_id范围误判为研究方法实现 |
| G4现有链 | gate-stage-output-attestation可核验meaning.findings候选输出；d05-g4-qualification负责D05输入前检查精确G4资格，不负责签发G4 | G4签发、D04生产者与D05消费者分离 |

##### 19.20.2 D04唯一职责与输入边界

D04/L4只对“历史世界如何帮助人理解问题”作有界解释，不得：
- 新增、修订或裁决D03/L3历史事实、实体身份、事件、关系、时间、空间和视觉对应；
- 将共现、聚类、时间相邻、空间邻接、图像展示直接转为因果或确定关系；
- 将开放问题、研究线索、候选解释伪装为G4 PASS；
- 将解释文案、画面效果或当下联想当作历史证据。

每个D04任务必须输入：
- 精确D03 ClaimRevision、对应G3 GateAudit/qualification_current快照；
- 所需G3 purpose、allowed_scope、consumer和有效期；
- 上游Evidence/G2、SourceVersion/ReadUnit、来源独立性、反证/Conflict、时间/空间/视觉适用范围；
- D04研究问题、目标受众/理解目标、A方法组合、禁止推断项和期望understanding_delta；
- D03 Revision、G3规则、D04方法/规则版本及输入指纹。

G3资格不匹配、过期、REVOKED、scope不足或ClaimRevision被替代时，D04必须HOLD或退回D03；不能通过D04自己的解释绕过上游限制。

##### 19.20.3 A01—A12方法与G3最低输入映射

D04按P4.1选择单法、并行、条件组合或定向补证；A方法不与G4用途一一对应。最低G3依赖按D03合同：
- A01显式关系：entities + directed relation_claims + actor_roles；需relation_explain或explain_bounded；
- A02共现与跨源：合法L2提及、world identities、source groups；explain_bounded仅允许候选发现，不得形成已证关系；
- A03时间序列：events、time_scope精度、temporal-order、changes；需explain_bounded或change_compare；
- A04空间拓扑：historical_space_claims、relations、precision；需map_anchor_link或explain_bounded；无坐标可作拓扑说明但不得配准；
- A05行动链：events、参与角色、发生状态、关系方向；需relation_explain或explain_bounded；
- A06制度机制：制度/事件/角色及责任的有据关系；需explain_bounded，因果须另有证明；
- A07跨模态共指：visual_objects、entities、原件局部、对应主张；需show_original_region及按需map_anchor_link；
- A08结构聚类：entities、关系类型、有效期及来源集合；需relation_explain等匹配资格；聚类不回写L3事实；
- A09变化链：changes、before/after、event anchors、unknown gaps；需change_compare；
- A10冲突发现：conflicts、variant set、相反证据、来源依赖；需explain_bounded并显示争议限定；
- A11跨时空比较：相容实体/时空范围、属性和计量口径；需explain_bounded/change_compare按具体操作；
- A12当下线索：historic_space、identity continuity、today-location basis；需map_anchor_link或受限explain_bounded；位置对应不等于原物/用途/生活延续。

当前G3只有world.explain_bounded建立了Reviewer binding；其他G3用途保持HOLD。即使A方法在表中列有多种可接受G3用途，也必须在任务执行前核验具体purpose的当前有效资格和Consumer绑定；不满足时按契约退路降级为候选问题，不输出确定解释。

##### 19.20.4 L4解释候选、版本与九类逻辑职责

L4九类逻辑职责沿D04契约，不要求九张表：
1. 发现线索/开放问题；
2. 稳定解释身份与解释Revision；
3. human_question；
4. interpretive_statement及限定范围；
5. understanding_delta（相对B0事实复述或已有B1/B2解释的非同义新增理解）；
6. 支持与反证；
7. 竞争解释；
8. 组合方法依赖；
9. 当下联系与D05消费需求。

meaning.findings继续作为既有持久化方向，但必须具备稳定finding_id与不可变finding_revision_id/revision_no/supersedes_revision_id；当前persist_private_humanistic_finding按内容摘要派生finding_id并插入一条finding，不能据此认定稳定解释身份/修订链已实现。工程阶段可评估追加meaning.finding_revisions或等价的版本化Artifact存储；只有能证明同等不可变Revision、权限、查询和回滚语义时才可复用其他物理对象。

解释Revision最少字段：
- finding_id、finding_revision_id、revision_no、supersedes_revision_id；
- finding_type、human_question、interpretive_statement、scope；
- understanding_delta及与B0/B1/B2基线的差异；
- method_ids/method_versions、N Job版本、组合依赖和input_fingerprint；
- supporting_world_objects精确ClaimRevision/G3引用；
- evidence_snapshot、supporting/counter_view、counter_view_or_alternative；
- missing_evidence、uncertainty、open_questions、source_independence；
- present_connections、temporal/spatial/visual scope、today_link（适用时）；
- G4 purpose申请、allowed_scope、consumer、rule_version；
- created_by、created_at、review history、decision reference。

meaning.present_connections、meaning.open_questions可作为逻辑职责，不预设独立表。finding Revision只引用L3事实，不得把L3对象复制成L4自有事实真源。L4的candidate/解释/HOLD状态与G4资格分开。

##### 19.20.5 A方法执行、N01—N06与组合方法合同

每个A方法执行记录必须包含method_id/version、研究问题、输入ClaimRevision与G3用途、适用条件、排除条件、证据范围、输出FindingRevision、understanding_delta、反证/竞争解释、missing_evidence、uncertainty、input/output digest、组合依赖和执行Receipt。

N01—N06是待定义/绑定的D04推理作业层，不得与D03同编号作业混同；每个作业需stage=D04、job_id/version、A方法映射、输入/输出Schema、模型/Provider/工具/配置、权利与隐私边界、幂等/重试、错误、成本和审计。当前没有可验证的N01—N06推理实现；没有绑定时D04任务必须HOLD，不能用自由Prompt或手工文案冒充正式方法执行。

A01—A12可单法、并行、条件组合或定向补证；组合必须证明新增understanding_delta，而不是重复叠加相似解释。不同A方法的输出仍是候选Finding/线索，不能自动获得G4资格。

**A18 W2b1 施工级补充：** AGENT_PRO KAD6.3逐A01—A12明确输入/G3用途与FindingRevision否定验收、D04 stage job的实际方法版本及回执；实际窄A06仍局部，不把所有N编号或资格变为启用。

##### 19.20.6 G4独立资格：五用途、审计与D05消费

G4五用途按P4.2精确限定：
- BE：bounded_explanation（有界解释）；
- BC：bounded_comparison（有界比较）；
- RF：grounded_relation_focus（有证关系焦点）；
- PS：bounded_process_sequence（有界过程序列）；
- PL：qualified_present_link（合格当下联系）。

每条G4审查绑定finding_revision_id×purpose_code×allowed_scope×consumer×上游ClaimRevision/G3快照×Evidence snapshot×A/N方法版本×input/output fingerprint×rule_version。五用途互不自动继承；BE PASS不代表BC/RF/PS/PL PASS。return_to_evidence和agent_followup是共用能力，不是第六/第七用途。

G4状态UNASSESSED/PASS/HOLD/REJECT/REVOKED独立保存。HOLD允许D05在权利允许时展示“研究问题尚无答案”，但不得把HOLD解释包装成确定性结论；REJECT保留候选与原因，不删除研究记录；上游G3或证据失效先阻断消费再重审。

D04 G4审计与资格复用M5六阶段Gate唯一真源，按stage=D04、gate=G4、purpose namespace/code/version、consumer、allowed_scope、dependency snapshot、fingerprint、rule_version及supersedes/current_valid绑定。真实Catalog须核验Reviewer binding、RLS、Pool和current projection；不另建第二G4 Gate。当前D04 G4输出核验与d05-g4-qualification只证明存在Finding候选与D05输入前资格检查代码，不证明五种用途均有独立Reviewer绑定或真实PASS。

##### 19.20.7 D04 FE、API、角色与状态机

FE工作台至少包括：
- 研究问题/发现线索：A方法选择、候选对象、缺口与补证路径；
- L3输入与资格：ClaimRevision、G3 purpose/scope、Evidence、反证、来源独立性；
- 解释工作区：human_question、interpretive_statement、understanding_delta、竞争解释、当下联系、版本差异；
- 方法组合与质量：A/N执行记录、重复检查、缺失证据、uncertainty、组合新增理解；
- G4独立审查：五用途、限定范围、consumer、上游快照、Reviewer理由和失效状态；
- D05交接：最小解释内容、视觉焦点、证据返回、追问、遗漏风险、HOLD降级。

API分别处理D04任务、Finding候选、FindingRevision、A/N执行、G4提交/查询、D05交接；d04签名issue/consume接口继续仅作内部恢复/交接，不是用户工作台。所有身份由可信Session/Worker派生；客户端不能指定G4 PASS、Reviewer、Gate signer或发布资格。

角色分离：D04生产者/Agent、研究Reviewer、独立G4 Reviewer/Signer、D05消费者、Owner、Platform Operator分别授权。D04生产者不得自审G4；Owner治理审批不自动等于G4专业资格；D05不得改写L4或扩大用途；Agent不能删除反证或签发G4。

状态轴分离：
- Finding任务：DRAFT→READY→RUNNING→CANDIDATE_READY/PARTIAL→REVIEW_PENDING→G4_PENDING；
- Finding认识状态：CANDIDATE/SUPPORTED_IN_SCOPE/CONTESTED/UNRESOLVED/RETRACTED/SUPERSEDED，沿KNO-013；
- G4资格：UNASSESSED/PASS/HOLD/REJECT/REVOKED；
- Workflow状态独立；上游G3、Evidence、ClaimRevision、权利或方法版本变化时先阻断受影响用途，再生成新FindingRevision和G4重审。

##### 19.20.8 当前代码差异、异常与验收

当前代码/迁移证据：
- d04-humanistic-discovery Adapter依赖context.extractHumanisticFinding；无绑定时HOLD。
- d04-resume-input仅从G3有效ClaimRevision派生窄A06 bounded explanation输入；不调用付费Provider/LLM，不代表完整人文解释。
- method-binding-contract仅A06有meaning.findings persistence binding；A01—A05、A07—A12仍HOLD；N01—N06无可验证推理实现。
- 20261113190000将持久化函数允许的method_id扩展至A01—A12，不等于方法实现或G4通过。
- gate-stage-output-attestation可核验meaning.findings候选；d05-g4-qualification负责D05输入前检查G4，不是G4签发器。
- D04 FE工作台与五用途完整Reviewer绑定/真实运行证据未形成。

**工程施工验收（隔离环境）**
- A01—A12逐方法输入/输出、G3依赖、反证、understanding_delta与退路；
- N01—N06按D04独立绑定，模型/Provider/配置、权利、隐私、幂等、重试和审计；
- Finding稳定身份、不可变Revision、组合依赖、竞争解释和G4快照；
- 五种G4用途分别测试scope、consumer、上游G3、Reviewer binding、输入指纹和失效；
- A06确定性候选不被误认为付费模型/完整研究能力；
- G4 PASS不外推其他用途；G4 HOLD/REJECT/REVOKED不能进入D05确定性解释；
- D05不得反写L3/L4，Agent不得自签G4，Owner不替代独立Reviewer；
- D03 G3变化、Evidence反证、权利撤回、FindingRevision变化触发精准重审。

**真实生产运行验收（独立授权后）**
- 核验meaning.findings及FindingRevision物理映射、M5 Gate G4审计/资格表、Reviewer binding、RLS/Pool；
- 以真实G3有效ClaimRevision执行A方法、生成FindingRevision、独立G4审查并交接D05；
- 验证BE/BC/RF/PS/PL五用途各自资格、撤销、过期、范围隔离及D05读取；
- 生产代码、Schema、Provider调用、真实数据写入、G4签发和部署均须另行授权。

##### 19.20.9 当前HOLD与结论

KNO-005设计目标可冻结，但完整A01—A12执行、N01—N06推理作业、Finding稳定Revision、G4五用途Reviewer绑定及D05真实消费均未生产证明。A06仅有持久化绑定和窄确定性恢复输入；不得将其包装成完整人文发现能力。G4 PASS必须针对精确FindingRevision×用途×范围独立签发。


#### 19.21 KNO-004/005跨阶段独立资格、内部恢复链与消费边界

##### 19.21.1 四个不同动作不得混为一谈

1. **生产Adapter候选产出**：D03/D04 Adapter的disposition=PASS只说明候选输出符合该Stage的最低输出契约；不代表G3/G4 PASS。
2. **独立Gate输出核验/签发**：gate-stage-output-attestation核验已持久化的对象、输入/输出摘要和上游快照；独立Gate Reviewer/Signer再按purpose/scope作PASS/HOLD/REJECT。
3. **下游资格预检**：d04-g3-qualification检查D04输入是否有当前有效G3；d05-g4-qualification检查D05输入是否有当前有效G4。它们是消费前检查，不是G3/G4签发器。
4. **内部签名恢复/交接**：d03-issue/d03-consume、d04签名issue/consume负责从当前资格和精确对象构建/验证恢复输入；它们不是FE业务工作台，也不能代替研究/解释/资格审查。

##### 19.21.2 唯一阶段主链

D02 MaterialEvidence + G2 PASS
→ D03 W01—W10候选建构
→ L3 Anchor/ClaimRevision持久化
→ G3按七用途独立审核
→ D04按A01—A12发现/解释
→ L4 FindingRevision持久化
→ G4按五用途独立审核
→ D05按精确用途/范围/版本消费。

任何阶段HOLD、输入过期、上游资格撤销、Revision替代、权利不匹配或依赖链不完整时，流程停在所属阶段；不允许D04补造L3，不允许D05补造L4，也不允许用Adapter PASS越过Gate。

##### 19.21.3 当前真实能力与设计目标差异

- D03：当前窄恢复输入仅W07/change；W07只有持久化绑定；W01—W06/W08—W10与N01—N06缺少可验证执行绑定；G3输出核验仅覆盖W07/change；七用途目前仅world.explain_bounded有Reviewer binding。
- D04：当前窄恢复输入仅A06 bounded explanation；A06只有持久化绑定；A01—A05/A07—A12及N01—N06缺少可验证推理实现；G4五用途的完整方法/Reviewer绑定和真实消费未证明。
- FE：D03世界建构工作台、D04人文发现工作台均未形成完整用户工作面；内部issue/consume API不替代FE。
- Gate：M5六阶段Gate迁移已提供多Stage/purpose/scope审计基础；实际复用前仍须核验真实Catalog、Reviewer binding、RLS/Pool、资格投影和D03/D04合同一致性；不建立第二Gate真源。

##### 19.21.4 Owner与Reviewer边界

Owner决定施工范围、风险接受、产品规则与是否授权生产整改；研究Reviewer判断D03对象/主张及D04解释质量；G3/G4独立Reviewer/Signer按Gate规则签发指定用途资格。除非另有明确授权、资格和独立性证明，Owner身份不自动等于研究Reviewer或G3/G4 Signer。生产Adapter、N Job、Agent和D05消费者均不得自签资格。

##### 19.21.5 联合验收与准入

- D03 Adapter输出候选但无G3 audit时，D04必须拒绝消费；
- D04生成Finding候选但无G4 audit时，D05必须拒绝确定性消费；
- G3 PASS仅world.explain_bounded时，D04请求map_registered_overlay必须HOLD；
- D04某Finding的BE PASS不得推导BC/RF/PS/PL PASS；
- 上游ClaimRevision被替代、G3撤销或Evidence/权利变化时，D04 FindingRevision与G4资格精准失效；
- G4撤销、D04解释版本变化或D05 consumer/purpose变化时，PublishedPointer必须停止使用旧解释；
- 所有跨阶段读取必须验证精确Revision、用途、范围、Consumer、Reviewer绑定、Gate当前资格、依赖快照和权利；任何缺失均fail-closed。

当前阶段只完成KNO-004/005设计补充与合同核对；不构成D03/D04能力实现、G3/G4签发或生产整改授权。

#### 19.2 KNO-008｜L7参与记录：主动参与、明确同意、用途范围、隐私、署名与撤回

##### 19.2.1 历史结论与证据链

| 证据层 | 原始结论/事实 | 本次处理 |
|---|---|---|
| 原始B3 | B3 V1.29无L7 Participation领域施工条款；§11.4.5的EXP Trail/用户动作属于L6运行状态，§11.4.7的SAVE_INSIGHT属于私人认识保存，不能替代L7 | 不把L6或Personal功能改名冒充L7 |
| 第二步初轮 | 矩阵V5.04 KNO-008：FE未实现；BE仅有participation-feedback.mjs纯函数辅助；DATA未实现；E2E无法验证；总判断部分实现 | 原始初轮结论保留 |
| 第二步独立复核 | 308项独立复核已完成；确认纯函数不构成Live API、持久化、同意或撤回闭环 | 与初轮分列，不把辅助函数升级为业务实现 |
| 第三步生产证据 | 未取得L7真实生产提交、同意、审核、撤回或持久化回执；准备审查报告HOLD #04涉及Personal迁移来源/备份/恢复（C类），HOLD #05涉及Studio权限暴露（B类） | 不推断L7生产通过或失败 |
| 第四步反向审查 | 矩阵V5.04 §4.38：B3没有Participation对象、提交/查看界面、Consent版本、撤回状态机、API、Repository或审核流程；依据缺项 | 本节补齐施工依据 |
| Owner产品输入 | 贡献可成为研究新线索但不自动成为历史事实；可信度依来源/证据/交叉核查/研究过程；身份认证不等于事实认证；隐私、授权、用途范围、公开方式、署名/匿名、撤回必须明确 | 作为不可变产品约束，不重复提交产品裁决 |

##### 19.2.2 架构及专业合同依据

- MHKA-03 §2：L7参与包括观察、记录、贡献、行走、口述/策展意图；参与者提交不自动成为历史证据或史实。L7/L8为逻辑生命周期，不要求建立九张表或泛化社区平台。
- MHKA-03 §11：L7为依法同意的参与贡献；L8为当代文化新痕迹候选；L7/L8不得自动升为L3历史事实，需再次经D00合法引入。
- MHKA-02：用户贡献服务于历史文化研究与当下生活体验，不把产品变成社交网络或后台审计台；参与是用户明确动作，不得由浏览/停留自动推定。
- SECURITY_ACCESS_CONTRACT §1—§2、§12.2—§12.5：Principal/Account、角色、Project Membership、GovernanceGrant和PersonalDataGrant分离；PersonalDataGrant是个人数据读取/处理授权唯一语义Owner，默认DENY；Operator不得以运营身份越权读取私密资料或代签专业Gate。
- API_TOOL_CONTRACT §10.1：个人数据请求必须从可信Session派生Principal；客户端不能指定Owner；个人对象引用精确到source revision；用户分享是单独、明确、可撤销的动作。
- PERSISTENCE_BINDING_CONTRACT §6.1、§6.5：个人域与L0—L5知识层分离；逻辑对象不自动等于物理表；每个对象必须定义Owner、PK/关联键、版本、幂等、审计、备份/恢复及负例。
- EXPERIENCE_CONTRACT §9.3：ContextEnvelope、TaskReceipt与专业ExecutionReceipt各有唯一语义；不能把用户任务回执、Agent执行回执和知识资格合并。
- AGENT_CONTRACT：Agent建议不得代表用户同意、授权、参与提交或专业审核；Agent不能代替用户确认或Gate签发者。

##### 19.2.3 L7参与类型与对象边界

本节仅将MHKA-03已列明的参与类型转译为工程对象，不新增社交产品能力。

| participation_type | 允许内容 | 禁止自动推断 |
|---|---|---|
| OBSERVATION | 用户主动提交对材料、地点、器物、作品或体验的观察记录 | 观察不自动成为材料证据或历史主张 |
| RECORD | 用户主动记录口述、现场记录、地方称谓或个人经历 | 记录不自动成为来源已核验或历史事实 |
| CONTRIBUTION | 用户主动提交资料、照片、文本、音频或其他研究线索 | 提交不自动成为正式Source、RawItem或Truth |
| WALK | 用户主动提交某次行走/现场体验及自述路线/地点线索 | 不自动采集定位；不把现代GPS轨迹当历史路线证据 |
| ORAL_HISTORY | 用户主动提交口述/访谈材料及时间、人物关系和授权说明 | 口述者身份不等于内容事实可信度；未经授权不得公开或转录外传 |
| CURATION_INTENT | 用户主动说明策展主题、材料选择意图或希望关联的内容 | 策展偏好不自动成为文化关系或历史解释 |

ParticipationRecord逻辑聚合根最低字段：

- participation_id：不可变UUID；
- participation_type：上述受控枚举；
- principal_ref：可信Session映射的Principal；
- context_ref：可空对象TypedRef，必须含精确Revision；
- project_ref：适用时的Project引用；
- content_ref：私有内容对象引用；不把大体量原件塞入通用JSON；
- content_hash：提交内容完整性摘要；
- locator_refs[]：用户主动提供的页码/区域/时间/地点引用；每项标注用户自述/机器测量/第三方来源；
- consent_receipt_ref：本次提交接受的精确同意版本及回执；
- requested_visibility：PRIVATE、RESEARCH_ONLY、PUBLIC；
- attribution_mode：NAMED、PSEUDONYMOUS、ANONYMOUS；
- rights_refs[]：内容使用权利/授权引用；未知时不允许扩大用途；
- review_status：参与审核状态，不是G0—G5资格；
- revision、created_at、updated_at、withdrawn_at；
- audit_event_refs[]：提交、授权、审核、撤回及传播事件引用。

ParticipationEvent追加式事件最低字段：event_id、participation_ref、actor_ref、action、from_status、to_status、expected_version、idempotency_key、consent_receipt_ref、reason_code、evidence_refs[]、created_at。事件追加不可覆盖；队列/当前状态为可重建投影。

##### 19.2.4 同意、个人数据授权与内容权利的三层分离

不得用一个consent=true字段代表所有权限。每次提交必须分别记录：

1. ParticipationConsent：用户对本次明确提交、处理目的、资料范围、审核、保存、撤回和可能后续研究回流作出的主动同意。记录consent_version、条款快照Hash、purpose、scope、allowed_actions[]、visibility、attribution_mode、接受时间、主体和撤回引用。不得由浏览、停留、播放、自动定位或Agent建议推定。
2. PersonalDataGrant：仍由SECURITY_ACCESS_CONTRACT唯一拥有。控制个人资料/个人空间数据读取与处理，不复制第二Grant体系；不自动授予历史知识写入、作品发布、Gate签发或第三方Provider外传权。
3. ContentRights：绑定提交内容/版本，对研究、引用、公开展示、下载、裁剪/变换、再分发和Provider外传分别记录许可范围与证据。提交者身份或Principal认证不证明其对第三方内容拥有版权。进入D00后，相关权利映射到Source/SourceVersion逐动作权利审查；参与同意不能跳过G0。

默认值与失败关闭：

- 默认requested_visibility=PRIVATE；默认不公开、不外传、不署名公开。
- 没有精确同意版本、条款快照Hash或必要权利证据时，拒绝提交或仅保留未提交草稿。
- requested_visibility=PUBLIC必须有独立明确的公开确认；attribution_mode另行选择NAMED/PSEUDONYMOUS/ANONYMOUS，署名方式不能由visibility推导。研究用途同意不推导公开许可。
- PSEUDONYMOUS绑定用户选择的公开显示名，不暴露Principal/Account内部ID。
- 外部Provider处理必须另行检查Provider传输动作许可；普通研究提交同意不包含Provider外传。

##### 19.2.5 前端交互与状态设计（FE）

1. 参与入口只在具体对象/研究/地点/体验上下文提供明确提交动作；不自动收集定位、音视频、剪贴板、浏览轨迹或用户身份资料。
2. 提交表单按参与类型呈现内容、来源说明、时间/地点自述、对象/版本引用及附件；定位字段标注用户提供/系统测量/外部来源。
3. 提交前预览将提交内容、对象引用、可见范围、处理用途、审核范围、保留/撤回规则、署名方式和可能的D00研究回流；用户逐项确认。
4. 同意选择区分私人保存、研究使用、公开展示、署名/匿名和外部Provider传输；公开/外传不得默认勾选或隐藏在总协议中。
5. 提交回执显示参与ID、提交时间、当前审核状态、已同意范围、撤回入口和下一允许动作；不显示历史事实已认证或贡献已采纳为知识。
6. 用户在Personal Space查看自己的提交记录、同意版本、公开状态、审核结果、撤回状态及审计摘要；不创建公开贡献者排行、点赞、关注、评论或社交关系。
7. 显示PENDING_REVIEW、NEEDS_INFORMATION、ACCEPTED_FOR_RESEARCH、REJECTED、WITHDRAWN等状态及原因；ACCEPTED_FOR_RESEARCH仅表示可作为研究线索。
8. 提供明确撤回操作和影响预览，说明将停止哪些用途、是否影响已公开内容、哪些依法/审计必须保留；撤回完成返回真实回执。
9. 默认私有；未授权公开入口不出现；无提交记录显示真实空态，不填充Demo贡献。

##### 19.2.6 后端业务逻辑与状态机（BE）

L7只使用KALC既有三维状态，不另造与StudioAssetRevision竞争的review_status状态机：

- 草稿：content_state=WORKING、access_state=RESTRICTED、freshness_state=UNKNOWN_DEPENDENCY、validation.status=UNASSESSED；仅Owner可见。
- 用户明确提交：服务端验证完整consent_snapshot、terms_hash、用途/范围/动作、内容权利声明和幂等键；新建不可变revision，content_state=SNAPSHOTTED；validation仍UNASSESSED，access_state按已同意Project/角色/用途范围决定，默认RESTRICTED。
- 平台完整性/隐私审核通过：Reviewer创建新revision，validation.status=CHECKED并记录rule_version/findings/证据引用；只表示提交完整性、同意及隐私边界检查通过，不表示历史事实为真。
- 补证/限制：Reviewer新revision设validation.status=HOLD，findings列明缺少的来源/权利/范围/授权；访问保持RESTRICTED。
- 拒绝：Reviewer新revision设validation.status=REJECTED，content_state=ARCHIVED或按保留政策隔离；不删除历史审计。
- 研究复用：只有满足KALC reuse_ready_for_research独立谓词（Project授权、依赖闭包、当前权利和用途允许）才可将content_state推进REUSE_READY；不能仅因validation=CHECKED就自动REUSE_READY。
- 撤回：使用现有withdrawFeedback终态修订；content_state=ARCHIVED、access_state=REVOKED、freshness_state=STALE、九动作denied、validation=HOLD(CONSENT_WITHDRAWN)；后续消费者读取当前Head并重新核权。
- L0/L1/L2/L3/L8均不由L7状态机签发；任何正式来源/证据/主张必须进入D00—D05及独立G0—G5。

Reviewer角色与用户贡献人分离：Owner可管理项目；Reviewer需平台Reviewer角色及针对项目/资产/用途的有效GovernanceGrant。项目Owner不能通过Owner身份自签历史事实资格；平台Reviewer也不能直接签G0—G5。

##### 19.2.7 数据持久化与物理映射边界（DATA）

**禁止新增L7专用Schema/ParticipationRecord/ConsentSnapshot/ParticipationEvent表。** MHKA-03 §2明确L7/L8是逻辑生命周期而非新增SQL Schema；KALC §1/§16已有13种Studio资产之一consented_feedback；当前studio.asset_heads.asset_kind约束已包含consented_feedback。唯一持久化身份为StudioAssetRevisionV1：

- 稳定身份：asset_id uuid；每次修改新建revision_id uuid及revision_no integer；supersedes_revision_id指向同asset上一修订；asset_heads.current_revision_id只做CAS指针。
- 归属：project_id uuid、workspace_id text、actor_id uuid；actor_id是当前账户用户ID，由可信Session派生，不从客户端接收。
- 类型：asset_kind固定consented_feedback；origin_kind=human；epistemic_class沿用当前Repository映射editorial。此类型不是Source/Evidence/Claim/Truth。
- 内容：payload jsonb或payload_storage_ref二选一；payload_format text；content_hash char(64)绑定内容和必要元数据；大体量原件通过既有source_anchor/PrivateOriginal私有Storage引用，不复制字节。
- 关系：source_refs jsonb、formal_l_refs jsonb、dependency_refs jsonb；context/附件必须用精确type/id/revision引用；不得用latest。
- 权限：rights_by_action jsonb（唯一九动作四取值）；permission_scope jsonb含project_id、roles、purposes、consent_ref。
- 生命周期：content_state WORKING/SNAPSHOTTED/REUSE_READY/ARCHIVED；access_state AUTHORIZED/RESTRICTED/REVOKED；freshness_state CURRENT/STALE/UNKNOWN_DEPENDENCY；validation.status UNASSESSED/CHECKED/HOLD/REJECTED，另含rule_version/findings。
- 幂等/审计：idempotency_key text、correlation_id text、created_at timestamptz；unique(asset_id,revision_no)、unique(asset_id,revision_id)、unique(asset_id,idempotency_key)；复合外键保证supersedes同Asset；AssetRevision不可UPDATE/DELETE。

候选物理结构由supabase/migrations/20261102105810_mab_studio_assets.sql定义，Blob 09dff5192c36fee5648c5006c923f428f3e0fac3；其StudioAssetRevision表列与上列映射如上。该Migration及后续RLS/GRANT是否在生产完整应用仍须真实Catalog/Role/Policy核验，不以文件存在证明部署。

现有代码packages/data-access/src/studio-asset-repository.mjs（Blob ba22cff59f0da30ebebe5cf904586230bcbdc65b）已实现：
- consented_feedback类型白名单；
- requireConsentedFeedback要求payload.consent=true、withdrawal_allowed=true、text非空且长度≤10000；
- asset_kind映射epistemic_class=editorial；
- 保存修订时默认content_state=WORKING、access_state=RESTRICTED、freshness_state=UNKNOWN_DEPENDENCY、validation=UNASSESSED；
- asset_id/asset_kind/project_id一致性、幂等键、内容Hash、expectedRevision CAS、source/dependency refs可解析；
- withdrawFeedback创建不可变终态修订，payload仅保留consent=false/withdrawn=true/withdrawal_of_revision_id，rights_by_action九动作全部denied，content_state=ARCHIVED、access_state=REVOKED、freshness_state=STALE、validation=HOLD(CONSENT_WITHDRAWN)；正常读取对已撤回正文脱敏。

本设计只扩展现有consented_feedback payload/Repository守卫/Reviewer受控写入与失效传播，不新增并行数据真源。用户未提交前的草稿不得伪装为已保存L7记录；正式提交产生不可变SNAPSHOTTED修订。

##### 19.2.8 API合同

继续使用现有Studio资产API，不新建/api/participation或第二套Contribution API：

1. POST /api/studio/assets：JSON请求project_id、asset_id、asset_kind=consented_feedback、expected_revision_id（新建为null）、idempotency_key、payload、source_refs、dependency_refs；origin_kind若提供只能为human。服务端从Session派生actor_id。现有Route调用studioAssetStore.saveRevision。
2. GET /api/studio/assets?project_id={uuid}&browse=1&kind=consented_feedback：按当前Project Owner权限浏览；支持limit 1—100、q和cursor。GET ?history=1&project_id=&asset_id=读取不可变修订历史；GET ?revision_id=&asset_id=读取精确修订；GET ?references=1或use_events=1读取引用/使用事件。
3. POST /api/studio/assets/withdraw：请求project_id、asset_id、expected_revision_id、idempotency_key；现有Route调用withdrawFeedback，创建不可变终态撤回修订。撤回仅能针对当前Head精确修订；旧版本冲突409；重复幂等请求返回同一结果。
4. POST/GET /api/studio/projects：用户明确选择已有项目或创建自己拥有的项目；当前studio.projects以owner_user_id为唯一Owner。没有Project上下文不得静默建立全局匿名收件箱。
5. Reviewer复核不允许复用Owner写入Route。未来在现有studio-asset-repository增加recordConsentedFeedbackReview方法及受控Review Route：只接受asset_id、project_id、expected_revision_id、decision、reason、evidence_refs、rule_version、idempotency_key；由服务端验证Reviewer的project-scoped identity.governance_grants（action_code=platform.reviewer、purpose_code=participation_review、scope限定asset_kind/asset_id/action），再创建新的不可变AssetRevision并CAS更新Head。不得给Reviewer studio全表直接写权限。
6. 当前studioAssetRepository.saveRevision尚未接受完整consent snapshot、permission_scope、rights_by_action、content_state或validation输入；当前requireConsentedFeedback只校验布尔同意/可撤回/文本。工程实现时必须扩展服务端守卫，客户端不得直接指定access_state、validation或REUSE_READY。

consented_feedback payload合同：

{
  schema: "mohen.consented-feedback.v1",
  consent: true,
  withdrawal_allowed: true,
  text: "非空，最多10000字符",
  participation: {
    event_type: "field_observation|correction|oral_history_lead|place_memory|living_practice_observation|media_contribution|walk_record|curation_intent",
    occurred_at: "ISO-8601或null",
    experience_ref: "typed ref@revision或null",
    place_context: "用户自述/系统测量/第三方来源分别标注",
    time_context: "用户自述时间/资料时间/观察时间分别标注",
    user_assertion: "string或null",
    field_observation: "string或null",
    media_refs: "精确source_anchor/PrivateOriginal引用数组",
    privacy_class: "private|research|public"
  },
  consent_snapshot: {
    consent_id: "UUID",
    consent_version: "非空版本号",
    terms_hash: "SHA-256",
    purpose: "明确用途代码",
    scope: "明确对象/Project/期限范围",
    allowed_actions: "九动作子集",
    requested_visibility: "PRIVATE|RESEARCH_ONLY|PUBLIC",
    attribution_mode: "NAMED|PSEUDONYMOUS|ANONYMOUS",
    accepted_at: "ISO-8601",
    accepted_by_actor_id: "由服务端写入的账户用户ID",
    policy_version: "非空版本号"
  },
  rights_evidence_refs: "精确权利依据引用数组"
}

consent_snapshot嵌入不可变payload并由content_hash绑定；permission_scope.consent_ref指向该快照consent_id。它不是PersonalDataGrant，也不创建独立Consent表。PersonalDataGrant仅在处理用户另行存放的个人数据时按SECURITY合同调用。

##### 19.2.9 身份、权限、撤回传播与L8/D00边界

1. 参与提交者在当前M5实现中必须是目标Studio Project Owner；actor_id由可信Session映射至public.users.user_id。跨Owner贡献写入当前未开放，不允许绕过项目Owner RLS；若未来允许其他Contributor，必须使用project_memberships与精确Grant补齐写入/撤回权，不扩大默认RLS。
2. 用户身份认证只用于账户、归属、反滥用和合规；不得作为内容可信度、史实等级或G资格。
3. Reviewer使用identity.governance_grants：action_code=platform.reviewer、project_id精确指向目标项目、purpose_code=participation_review、scope限定asset_kind=consented_feedback、asset_id和review动作；Grant必须ACTIVE且未撤回/过期。缺Grant即HOLD；不得以全局Operator/Reviewer角色替代对象授权。
4. PersonalDataGrant仍是个人数据读取/处理授权唯一真源；consent_snapshot是该条consented_feedback的内容提交/用途同意快照；rights_by_action是资产动作许可。三者不得互相替代。
5. rights_by_action严格使用access_view、machine_read、retain、download、quote、display、adapt、redistribute、external_processing九动作及allowed/denied/unknown/restricted四值；缺失=unknown；所有非access_view动作仅显式allowed放行。公开展示还需后续G5/PublishedPointer资格，不能凭PUBLIC请求直接公开。
6. 用户撤回后，现有withdrawFeedback创建终态修订并对历史正文脱敏。还必须触发既有P08精准失效：changed_dependency_ref使用已注册的精确StudioAssetRevision typed ref；写入control.invalidation_events所需change_event_ref、affected_publication_revisions、affected_purpose_scope_consumers、dependency_paths、reason、suspension_request、recheck_request、disposition、unknown_dependency、producer_method_id/version。不得新增失效表。
7. 如果依赖索引缺失或无法精确计算，computePreciseInvalidation按既有规则返回BLOCKED/unknown_dependency=true；先阻断受影响消费并请求重审，不把未知依赖当无依赖，不全局清空无关分面。
8. 已进入D00/L8候选的贡献必须由KNO-009定义明确转换事件和精确引用；撤回触发来源权利/资格及消费者复核。L7提交、Reviewer CHECKED、L8候选均不能直接写入L0 Source或L3 Truth。
9. Agent只可协助填写/提示；用户必须主动提交并接受精确同意。Agent不得代替用户同意、公开授权、署名选择、撤回或Reviewer决定。
10. 当前projectless/匿名公共投稿不在现有Studio Asset权限模型内；本批按Owner Project内consented_feedback设计。若要开放全平台公共投稿，需先单独完成身份、Owner、审核、存储、撤回及反滥用依赖设计，不得在本批静默扩大范围。

##### 19.2.10 工程施工验收与真实运行验收

设计施工验收：

- 六类参与类型有明确字段/页面/用途/权限和失败状态；不得把L6浏览、播放、Trail、收藏、AgentSuggestion推断成L7。
- 同意版本、条款Hash、用途、范围、允许动作、公开方式、署名/匿名、撤回和审核责任完整。
- PersonalDataGrant、ContentRights、ParticipationConsent三层语义不混用。
- ParticipationRecord、ConsentSnapshot、ParticipationEvent有唯一Owner、Revision、幂等、追加审计、存储和恢复边界。
- L7与L8、D00 Source、L3 Truth、L5公开投影之间有精确引用和阻断条件。
- 现有Principal、PersonalDataGrant、GovernanceGrant、Agent、Experience及M5 Receipt按唯一Owner复用；没有第二身份/Grant/任务体系。

真实运行验收：

1. 两个真实认证用户分别提交记录；用户A不得读取、修改、撤回用户B记录。
2. 无同意、旧同意版本、条款Hash不匹配、范围外用途、未明确公开、未授权署名、无内容权利时分别验证拒绝。
3. 默认私人提交不得出现在公开API、WATCH、EXP公共读模型或Agent未授权上下文中。
4. Operator无单条审核Grant拒绝；具名有效审核Grant仅能访问限定Contribution；审核人员不能签G0—G5。
5. 研究用途同意不得自动允许公开展示、下载、再分发或Provider外传；每项负向测试独立留证。
6. 用户撤回后，新请求/缓存/Agent上下文/公开投影必须停止消费；旧审计保留；D00/L8候选和下游依赖收到可追踪失效请求。
7. ACCEPTED_FOR_RESEARCH只允许研究线索使用；证明它不会直接写入L0 Source或L3 Truth。
8. 提交/审核/撤回重复请求、并发Revision冲突、未知提交结果、存储失败和恢复均按幂等/终态合同验证。
9. Personal迁移来源、备份/恢复、Studio权限等第三步HOLD必须在对应工程整改与生产验收后才能解除；第五步设计通过不解除这些HOLD。

##### 19.2.11 独立复核与当前结论

设计修订状态：DESIGN_TARGET_REVISED / SECOND_PASS_CONTRACT_CROSS_CHECK_REQUIRED / FORMAL_INDEPENDENT_REVIEWER_PENDING。KNO-008必须复用consented_feedback与StudioAssetRevisionV1，不得创建L7专用Schema/Participation表/Consent表。当前saveRevision仅有基础同意布尔值与文本校验；完整同意快照、逐动作权利、Reviewer写入和P08撤回传播尚未实现。当前Owner-only Project模型限制跨Owner公共投稿，保留为明确边界。正式Reviewer签署前不得标记独立复核PASS。


#### 19.8 KNO-009｜L8活态文化新痕迹：参与线索、来源候选、D00审查与正式L0准入隔离

##### 19.8.1 Owner输入、历史结论与边界

| 输入/证据 | 内容 | 本次落实 |
|---|---|---|
| Owner正式产品输入 | 用户贡献是研究线索，不自动成为历史事实；身份/资格认证只服务平台管理与合规，不代表资料可信度；可信度由来源、证据、交叉核查和研究过程判断；隐私、同意、用途/范围、公开、署名/匿名、撤回必须明确；L8候选经D00审查，不直接写L0正式Source或Truth | 作为本节不可变产品约束，不重复提交Owner裁决 |
| KNO-008已补设计 | 复用consented_feedback/StudioAssetRevisionV1、同意快照、九动作权利、Reviewer对象授权及撤回；不新建L7/L8 Schema、Participation表或平行API | KNO-009直接承接，不再造第二贡献数据真源 |
| 第二步初轮/独立复核 | KNO-009部分实现；FE/DATA缺失，BE仅有纯函数辅助 | 不把纯函数、Studio草稿或D00目录候选升级为L8闭环 |
| D00专业合同 | D00负责来源发现、合法获取、身份/版本、权利与依赖登记；D00不做OCR、内容理解、历史事实裁决或人文叙事。L0具体成果及G0是分离对象；G0按具体资产/版本×D01读取用途×权利/内容范围独立裁决 | 贡献只能作为D00候选输入，不可直接创建正式L0或G0 PASS |
| 当前M5实现 | consented_feedback是既有StudioAssetRevisionV1类型；Studio Asset Repository当前仅校验基础consent=true、withdrawal_allowed=true及非空文本；Source Discovery Repository已有source_needs、resource_catalog、candidate_verifications、acquisition_attempts、acquisition_coverages等候选/事件写入口 | 复用既有对象，扩充受控字段/引用；不新建source_leads平行表 |

##### 19.8.2 L8候选的唯一身份与对象层级

1. **原始用户贡献**：以KNO-008既有consented_feedback StudioAssetRevisionV1为唯一提交与撤回真源；每次内容变更新建不可变AssetRevision，不另建LivingTrace正文表。
2. **LivingTrace候选语义**：是该consented_feedback Revision在L8用途下的受控解释/候选状态，不是正式Source、MaterialEvidence、World Entity、Claim或Truth。它必须携带精确Studio asset_id/revision_id/content_hash、用户主动动作、同意快照、权利范围、来源自述与不确定性。
3. **D00来源需求**：当贡献包含可核验来源线索时，D00可基于该精确Revision形成source.source_needs，描述研究问题、范围、现有存量缺口与权利边界。
4. **D00目录候选**：D00按既有source.resource_catalog登记候选来源条目，evidence_ref精确指向Studio Asset Revision；候选可处于catalog_found、metadata_only、restricted、unknown等目录状态，不代表来源已取得或可读取。
5. **获取尝试与覆盖**：合法获取动作通过既有source.acquisition_methods、source.acquisition_attempts、source.acquisition_coverages追加记录；未取得、部分取得、受限、不可用等状态必须如实保留。
6. **正式L0**：只有D00独立完成来源身份/版本/原件/权利/依赖核验并经独立G0针对具体D01用途批准后，才可形成正式Source/SourceVersion/RawItem交接；L8候选自身不直接写入正式Source或G0 PASS。
7. **L2/D03**：只有经过D00→G0→D01→G1→D02→G2的正式来源与材料观察链，才可进入D03历史世界建构；贡献者身份或L8审核状态不得替代G2/G3。

##### 19.8.3 提交类型、候选内容与真实性边界

支持的L8线索类型沿用KNO-008 participation.event_type与既有Studio资产，不新增独立资产类别：
- FIELD_OBSERVATION：对地点、器物、作品、材料或体验的现场观察；
- PLACE_MEMORY：地方记忆、地名/旧称、河道/街巷变化等个人记忆；
- ORAL_HISTORY_LEAD：口述史/访谈线索或可联系的口述者信息；
- LIVING_PRACTICE：当代习俗、工艺、节庆、饮食、行业或日常实践观察；
- MEDIA_CONTRIBUTION：用户拥有或获授权的照片、音频、视频、文本等资料线索；
- WALK_RECORD：用户主动记录的行走/现场体验及自述位置；
- CURATION_INTENT：用户提供的策展主题或希望研究的文化关联线索。

每条候选必须分离：
- user_assertion：贡献者自己说了什么；
- observed_content：提交物实际可见/可听/可读内容；
- source_identity_claim：用户对来源、作者、时间、地点、版本的自述；
- machine_observation：系统能实际核验的文件元数据、哈希、时间戳、定位等；
- external_reference：可追溯机构/目录/出版物/第三方链接；
- uncertainty_and_conflicts：无法确认、相互矛盾、记忆误差、转引关系、时间空间不确定性。

不得把用户自述直接标成machine_verified；不得把系统账户认证当作贡献内容的可信度分；不得把GPS轨迹自动当作历史路线；不得把同一内容被多人重复提交视为独立来源或交叉验证。

##### 19.8.4 D00候选路由与状态机

L8候选到D00分两条受控路径：

**A. 研究线索型（尚无可读取原件）**
1. 用户明确选择“提交为研究线索”，确认本次同意快照允许D00查看指定内容/元数据；
2. 系统以精确Studio Asset Revision建立D00待审任务引用，不复制全文或媒体字节；
3. D00核查研究问题、候选来源、来源需求、权利边界和是否已有存量；可创建source.source_needs；
4. 仅当存在可描述的目录/来源候选时，D00才调用既有resource_catalog登记候选并以evidence_ref回指Studio Revision；无候选来源时保留needs_owner/needs_information，不制造空目录条目；
5. D00 Y03候选核查结果仅为admissible、needs_owner或rejected；Y06处置selected/deferred/excluded。admissible只表示来源发现/获取方向可继续，不代表历史内容真实；
6. 用户补充来源信息或撤回后，追加新AssetRevision/撤回事件与D00候选更正记录；不得覆写原始审计。

**B. 用户提交物本身可能成为原始来源**
1. 先核对用户对该照片/录音/文献/实物记录的权利、授权、内容范围、处理动作与保存期限；
2. 若用户明确授权D00进行获取/登记，D00执行既有原件读取、字节数/SHA、Source/SourceVersion/RawItem绑定与来源身份分层；
3. D00完成来源取得、缺失范围、权利/依赖与获取账后，提交独立G0候选；G0只对具体SourceVersion×D01方法×用途范围裁决；
4. G0未PASS、原件未验证或授权不覆盖目标用途时，候选停留在D00/L8，不得进入D01正式读取；
5. 即使G0 PASS，也只授权对应D01读取动作，不证明用户陈述为真；后续仍须G1、D02、G2及D03独立研究。

D00的既有source_needs/resource_catalog/candidate_verifications/acquisition_attempts/acquisition_coverages是候选发现与获取账，不是L8贡献正文真源，也不等于正式Source/SourceVersion/RawItem。当前verifySourceIntake处理已登记且已核验原件；对尚未取得的线索，须走目录候选/需求审查，不伪装成已取得原件。

##### 19.8.5 状态分层与权限分离

L8贡献生命周期（内容/参与状态）：
- DRAFT：用户私有草稿；
- SUBMITTED：用户明确提交并固定同意快照；
- D00_TRIAGE：D00在授权范围内审查线索；
- NEEDS_INFORMATION：缺来源、权利、范围或身份层信息；
- CANDIDATE_FOR_ACQUISITION：可继续来源发现/合法获取；
- DECLINED：本次线索不进入D00后续处理，保留原因与审计；
- WITHDRAWN：用户撤回，停止新的未授权处理和下游消费。

D00候选状态、获取状态、G0资格和历史事实可信度是四条不同状态轴：
- D00 candidate_verification的admissible不等于G0 PASS；
- acquisition_attempts的acquired_verified不等于G0 PASS；
- G0 PASS不等于历史内容为真；
- D02 G2 PASS只证明材料观察质量；
- D03/G3才对世界主张作独立审查；
- 贡献者账号/身份资格只服务平台管理、合规和反滥用，不给资料加可信度权重。

权限分层：
- 贡献者只管理自己的提交、同意、可见范围与撤回；
- D00 Reviewer仅可读取明确授权且范围匹配的候选引用，并记录来源发现/权利/获取审查，不得替贡献者扩大许可；
- D00/G0签发者与来源发现生产者分离；D00 Reviewer不能代替G0签发；
- D01/D02/D03消费者只能读取各自有效资格范围内的精确对象；
- Platform Operator不能因运营角色越权读取PRIVATE内容或代签历史事实资格；
- PUBLIC展示、署名、匿名、Provider外传均须分别有明确授权，且公开展示仍需D05/G5及PublishedPointer。

##### 19.8.6 FE、API与用户可见体验

- Personal Space显示本人贡献、同意版本、用途/范围、可见性、署名方式、D00处理状态、补充信息请求、拒绝原因、撤回入口及已发生的下游使用摘要。
- 用户提交前明确区分“私密保存”“提交给D00审查”“允许研究处理”“允许公开展示”“允许外部Provider处理”；不得默认勾选。
- 提交后显示“研究线索/待核验”，不得显示“已认证史实”“已入库知识”或“可信贡献者”徽章。
- D00工作台只显示被授权的候选引用与最小必要内容；可查看来源自述、文件/元数据核验状态、权利范围、已有存量、依赖与未知项；不显示不必要个人身份信息。
- API从可信Session派生Principal，读取精确AssetRevision；请求中不得指定Owner、审核者、G0结果、source_id或SourceVersion最终身份。
- D00回执返回need_id、catalog_entry_id（如创建）、verification_id、acquisition_attempt_id（如执行）、当前候选状态、缺项及下一动作；不返回历史事实真伪结论。
- 用户撤回后立即隐藏/阻断相应未授权用途；若内容已合法形成不可删除的审计/研究引用，必须显示保留依据、脱敏范围及已传播对象，不得承诺删除外部副本。

##### 19.8.7 数据持久化、撤回传播与跨工作面

- L8贡献正文及同意：复用studio.asset_heads/studio.asset_revisions的consented_feedback，不建LivingTrace、Participation、Consent或SourceLead平行表。
- D00研究需求与候选来源：复用source.source_needs、source.resource_catalog、source.candidate_verifications及既有方法/获取/覆盖账。
- 原件与正式来源：只在D00合法取得、身份/版本/权利验证后使用source.sources/source.source_versions/source.raw_items；不得在L8提交时直接写入。
- G0/G1/G2：复用control.gate_candidates/gate_audits及对应独立Selector；任何L8状态不写入Gate结果。
- 撤回：沿KNO-008 withdrawFeedback创建不可变终态StudioAssetRevision；撤回事件需携带asset/revision、同意快照、撤回时间、主体、原因、影响范围与correlation_id；下游D00候选、获取处理、D01读取、D02 Evidence及D03引用按实际依赖关系阻断新消费/重审。撤回不删除原始审计，不得只改Studio页面显示。
- 跨工作面：Personal Space负责用户查看/管理；Studio负责研究线索提交上下文；Admin仅展示D00待处理治理队列及授权范围，不复制贡献正文；EXP/Agent可提示提交线索但不得自动提交或代签同意；WATCH/D05不得直接公开L8候选。

##### 19.8.8 异常与风险控制

必须覆盖：提交者无内容权利、同意版本缺失、用途/范围不清、第三方个人信息、未授权音视频/定位、来源自述与文件元数据冲突、候选来源不存在、同源重复提交、贡献者撤回、D00已开始处理、D00拒绝、获取失败/部分取得、G0拒绝/范围受限、D01/G1失效、下游已有引用、跨Owner越权、Reviewer自审、公开权限缺失、Provider外传不允许、未知结果/重试重复。

处理原则：
- 任何必要授权/权利不明即HOLD，不以“用户上传”推定拥有版权；
- 候选重复可建立重复关系或提示，不自动合并贡献者/来源身份；
- D00拒绝只结束本次来源候选处理，不否定用户生活记忆或文化体验本身；
- 撤回后按依赖闭包阻断后续消费；已公开或外传的内容需记录可执行撤回范围与不可撤回限制；
- 处理失败保留原候选与失败原因，用户可补充后创建新Revision/新尝试，不覆盖历史。

##### 19.8.9 工程施工验收与真实运行验收

**工程施工验收（隔离环境）**
- 复用consented_feedback Revision，确认不新增L8/LivingTrace/SourceLead/Consent表和第二API；
- 无同意、过期同意、用途不匹配、无版权证据、无D00权限、跨Owner访问均失败关闭；
- 研究线索型与用户原件型两条D00路由；未取得原件时不创建正式Source/RawItem；
- source_needs/resource_catalog/candidate_verifications/acquisition_attempts/acquisition_coverages各自身份与状态不混用；
- admissible/needs_owner/rejected与selected/deferred/excluded组合、补证、纠错及重复幂等；
- G0未PASS、G0用途/范围不匹配、G1/G2失效、撤回后D00/D01/D02/D03读取均阻断；
- 公开/署名/匿名/外传权限独立校验，WATCH/G5不消费候选线索；
- 撤回前后用户视图、D00队列、下游依赖、审计和历史Revision一致。

**真实生产运行验收（独立授权后）**
- 核验Studio迁移、备份恢复、Owner/RLS/Grant与真实Session身份；Personal/Studio相关第三步HOLD不得跳过；
- 以用户明确授权的真实贡献样本执行提交→D00审查→候选来源→获取/不获取分支→G0独立裁决→后续D01/D02限定消费；
- 逐项读回AssetRevision、同意快照、SourceNeed/Catalog/Verification/Acquisition、GateAudit、撤回及下游失效事件；
- 验证用户撤回、权利变更、候选拒绝、G0失效及下游历史引用的真实处理；
- 任何生产提交、数据写入、真实来源获取、Gate签发、公开发布或部署均须另行授权，本节不构成授权。

##### 19.8.10 当前HOLD与本项结论

KNO-009设计补充承接KNO-008，不表示当前L8贡献提交、D00候选回流或真实撤回传播已经完整实现。现有consented_feedback仅有基础保存/撤回能力；完整同意快照、Reviewer范围授权、D00来源候选映射、跨域撤回失效及Personal迁移/备份恢复仍待工程/生产验证。用户贡献始终是线索，不自动成为Source、Evidence、Entity、Claim或Truth。第三步相关生产HOLD继续保持。


## 5. 全平台通用技术实现合同

### 5.1 真实测试环境、测试账户与自动化测试夹具（继承原§12）
#### 12. 真实测试环境、测试账户与自动化测试夹具合同

本节取代历史版本中将DEMO作为独立产品体验模式的定义。**产品建设目标是Live-first；测试环境可以先于生产开放，但必须运行真实系统能力。** 本节不授权生产数据库、生产权限、生产Storage、生产Runtime、公众开放或生产部署。

##### 12.1 运行环境与数据身份

| 环境/设施 | 用途 | 认证与执行 | 数据来源与持久化 | 产品身份 |
|---|---|---|---|---|
| LIVE_TEST（真实测试环境） | Owner及受邀测试者实际体验真实产品 | 真实认证账户、真实服务端API、真实权限校验、真实业务服务/Agent Runtime（按已授权能力） | 隔离的持久化测试数据库/存储；可导入少量明确标记的测试作品与测试资料 | **真实产品测试体验，可作为Owner实际体验入口** |
| PRODUCTION（生产环境） | 正式业务运行 | 生产认证、生产服务、生产权限与真实业务执行 | 生产数据库/存储及正式业务记录 | 正式产品；上线、数据迁移和公众开放须独立授权 |
| TEST_FIXTURE / MOCK | 单元、组件、契约、故障注入和自动化测试 | 测试进程内Fixture/MockAdapter；不得伪造Live服务已执行 | 临时测试数据，不进入产品用户数据域 | 仅工程测试设施，不是产品模式或交付阶段 |
| DESIGN_PREVIEW | 视觉/交互设计核对 | 静态原型或只读预览，不执行真实业务 | 设计样例 | 仅设计审阅，不是产品运行环境 |

**LIVE_TEST必须是真实系统，不是换了名称的Demo。** 测试账户可以是专用非生产账户；但登录、身份映射、授权、API、数据库写入、业务状态机、Agent/Provider调用（如本轮获准）、任务状态、审计和跨工作面操作必须走真实实现。测试数据可以由执行方预置，但必须通过真实服务导入/创建，并具有可追溯来源和持久化记录。

##### 12.2 LIVE_TEST最小可用要求

1. Owner可使用专用测试账户登录；测试账户有真实Account身份，不使用DemoActor，不以客户端参数伪造Owner/Creator/Reviewer/Operator角色。
2. 每项可用能力必须连接真实API和真实数据服务；不得以固定JSON、静态状态、sessionStorage、DemoSession、假回执或本地Repository冒充服务端业务结果。
3. 用户实际执行创建、编辑、提交、审核、发布、阅读、续看、收藏或札记等操作时，必须由对应真实服务校验权限并写入隔离测试数据；刷新、重新登录和跨设备恢复应读取服务端持久化结果。
4. 允许预置少量测试Project、研究资料、作品及Published Revision；预置记录必须来自真实数据写入流程并标明测试来源，不要求先建设丰富内容库。
5. 允许尚未获得专业授权的能力明确显示“暂不可用/等待授权”，但不得用模拟流程填补；可用能力不得因其他能力HOLD而整体退化为Demo。
6. LIVE_TEST与PRODUCTION须使用明确隔离的数据库、存储、Provider凭据、身份和费用边界；禁止把测试账户或测试数据误接入生产资源。
7. 任何测试环境中的真实写操作均须具备身份、Owner/Project作用域、幂等/版本控制、审计、撤销和失败恢复；不能因“只是测试”放宽安全要求。

##### 12.3 测试夹具与Mock的允许范围

- Fixture/Mock只允许用于自动化测试、组件展示、契约测试、故障注入和无外部依赖的开发验证；必须与LIVE_TEST的真实Repository/API/身份空间隔离。
- 测试夹具不得出现在正常产品入口、不得伪装成真实作品/研究结果/任务状态；测试时应明确标记fixture来源。
- 不要求开发者建设六工作面完整Demo产品，不要求Owner先验收Demo，也不把Demo完整性列为任何STC批次或STC-06准出条件。
- Fixture测试通过只证明对应测试逻辑，不证明真实API、数据库、权限、Runtime或产品旅程通过。
- 若真实测试数据不足，先创建少量合规测试记录；若真实服务未接通，登记具体能力缺口并继续接续M5既有能力或建设缺失能力，不得用模拟数据宣称已完成。

##### 12.4 真实体验证据

LIVE_TEST验收至少需要：真实测试账户登录；身份/角色与Owner/Project隔离证据；真实HTTP/API请求与响应；数据库写入前后记录/Revision/审计核对；权限正反测试；真实任务执行事件/Receipt（适用时）；刷新/重新登录恢复；跨工作面同一对象和精确Revision连续性；失败/撤销/重试行为。浏览器、API、DB、Storage、Provider及Owner体验分别记录证据层级，不得相互替代。


### 5.2 统一技术实现合同（继承原§13）
#### 13. 统一技术实现合同

**身份与授权的技术映射：** 本节及本章所有API、Session、ActorRef、Grant、Credential和权限字段均服从SECURITY_ACCESS_CONTRACT §12、§14的语义。请求必须从可信Session派生真实Principal/Account，不接受客户端自报Actor；服务端重新读取Membership、Grant、Credential及对象/Revision/动作/用途/期限状态。调用链应分别记录requester、grantor/issuer、approver、executor和accountable human；Agent/Runner只作为受约束执行者，不是授权或审批主体。审批、授权和执行结果写入并回读后方可生效；无法验证授权链或审计记录时失败关闭。

**连续普通审批节点去重（派生施工约束）：** 按SECURITY_ACCESS_CONTRACT §14.3.1生成原始审批链，只允许相邻、同一AccountRef、政策明确可合并的普通审批节点去重；Reviewer/Gate/Owner保留决定/双人控制等不可合并节点构成边界。机器校验链与Grant，只有最高适用节点Grant有效时才跳过其低级重复节点；高节点授权不足时不得以低级审批补位。原始链、跳过节点与原因、实际审批节点及Grant版本均须进入现有追加式审计并可回读；不能完整留痕时HOLD，不新增Schema或审批真源。

##### 13.1 公共类型与对象引用

统一TypedRef：

~~~json
{
  "dataMode": "LIVE",
  "type": "work_revision",
  "id": "uuid",
  "revision": "uuid",
  "sourceSurface": "studio"
}
~~~

- type必须来自注册类型表；id必须符合该类型主键格式；revision对可修订对象必填。
- 不允许裸字符串作为跨工作面对象引用。
- 生产对象引用不能使用数组下标、页面标题或可变slug作为主键。
- Demo TypedRef的dataMode必须是DEMO，且id使用demo:命名空间。

ReturnAnchorV1：

~~~json
{
  "surface": "home",
  "path": "/",
  "viewKey": "perspective-key",
  "cardId": "stable-card-id",
  "cursor": "stable-cursor",
  "scrollOffset": 0,
  "selectedRef": {"type":"entity","id":"uuid","revision":"uuid"},
  "panelState": "closed"
}
~~~

- 仅允许站内安全路径；不得包含session token、授权密钥或个人秘密。
- 返回锚点用于恢复体验，不构成权限或资格。

**ContextEnvelope权威与责任：** 其跨工作面产品语义以MHKA-02及`specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` §2.3为准；AGENT_CONTRACT §7—§8仅定义Agent Context Projection；API_TOOL_CONTRACT §10.4负责序列化、校验、鉴权和传输；MHKA-05及授权专业合同负责机器字段、服务端权限重核、持久化与Runtime。该封套不是权限Token，客户端Actor引用不得替代服务端Session派生。

ContextEnvelopeV1：

~~~json
{
  "schemaVersion": 1,
  "envelopeId": "uuid",
  "correlationId": "uuid",
  "sourceSurface": "home",
  "targetSurface": "explore",
  "actorRef": {"type":"account","id":"uuid"},
  "sessionRef": {"type":"exploration_session","id":"uuid"},
  "intent": "continue_exploration",
  "purpose": "user_requested_discovery",
  "scope": ["read:source","read:evidence"],
  "objectRefs": [],
  "sourceRefs": [],
  "evidenceRefs": [],
  "rightsRefs": [],
  "qualificationRefs": [],
  "returnAnchor": {},
  "contextVersion": 1,
  "expiresAt": "ISO-8601",
  "invalidatedAt": null
}
~~~

ContextEnvelope只携带最小必要上下文；每次请求必须重新校验权限、资格、权利和对象版本。不得把前端传入的actorRef当作真实身份；服务端必须从已验证Session重新确定Actor。

##### 13.2 公共API响应与错误合同

**目标合同与实现事实分离：** `specs/API_TOOL_CONTRACT.md`当前状态为`DESIGN_CANDIDATE_NOT_APPLIED`，其统一响应封套、错误枚举和目标字段是MHKA-05职责下的目标技术合同，不代表现有所有Route已经实现。当前Route源码、实际请求/响应字段、HTTP状态及调用者是实现事实和兼容性证据，不是可覆盖API目标合同的另一套规范性设计权威；任何适配必须逐Route核验，不得把目标合同写成已上线事实，也不得为追求统一格式而改变既有业务语义。

统一响应：

~~~json
{
  "ok": true,
  "requestId": "uuid",
  "data": {},
  "version": 1
}
~~~

失败响应：

~~~json
{
  "ok": false,
  "requestId": "uuid",
  "error": {
    "code": "VERSION_CONFLICT",
    "message": "The object changed; reload before retrying.",
    "retryable": true,
    "details": {}
  }
}
~~~

所有写操作必须具备服务端派生actor、idempotencyKey、expectedVersion、requestId/correlationId。不得接受客户端提交的ownerUserId作为授权依据。

统一错误码至少包括：
- AUTH_REQUIRED：401
- FORBIDDEN / GRANT_REQUIRED / GRANT_REVOKED：403
- NOT_FOUND：404
- INVALID_INPUT / INVALID_TYPED_REF：422
- VERSION_CONFLICT / REVISION_STALE / QUALIFICATION_STALE：409
- RIGHTS_REVOKED：403
- HOLD / NOT_CONNECTED：409或503，必须携带可读原因和责任门
- RETRYABLE_FAILURE：503
- UNKNOWN_COMMIT_RESULT：503，必须允许按原idempotencyKey查询，不得重复执行。

##### 13.3 工作面API合同

本节逐项列出的现有路径/字段必须区分为“当前Route实现事实”“目标合同要求”或“未实现/未验证”；当前Route存在不代表目标合同已应用，目标合同存在也不代表Route已实现。

**HOME**

- 继续使用现有read_model和G5读取路径，不创建HOME第二真源。
- 服务端读取函数统一为readHomeDiscoveryFeedV1(perspectiveKey,cursor,limit)。
- 输出HomeDiscoveryFeedV1：status、perspectiveKey、generatedAt、cards[]。
- 每个card至少包含cardId、title、summary、typed objectRef、sourceRefs、evidenceRefs、qualificationStatus、rightsStatus、imageRef、nextActions。
- status只允许READY、EMPTY、HOLD、ERROR；EMPTY不得自动填充Demo。
- 当前readProductionRelationSummary和home-perspectives输出未形成完整typed objectRef/revision/27项Fixture映射，必须在STC-02补齐。

**EXP**

现有路径保留：
- POST /api/explore/sessions：创建Owner私有探索会话。
- POST /api/explore/sessions/{sessionId}/query：提交用户问题。
- POST /api/explore/sessions/{sessionId}/insight-views：读取/生成洞察视图。
- GET /api/explore/spatial：读取经资格控制的空间证据。

V1.5新增实现合同：
- GET /api/explore/sessions/{sessionId}：返回会话当前state、stateVersion、focus、candidates、trail、branches、observationState、evidenceContext。
- POST /api/explore/sessions/{sessionId}/events：写入状态事件。

事件请求：

~~~json
{
  "eventType": "CANDIDATE_ACCEPTED",
  "eventId": "uuid",
  "idempotencyKey": "uuid",
  "expectedVersion": 3,
  "payload": {
    "candidateId": "uuid",
    "typedRef": {"dataMode":"LIVE","type":"entity","id":"uuid","revision":"uuid"}
  }
}
~~~

事件响应必须返回新的stateVersion、完整状态摘要、事件回执和可恢复引用。状态转换使用packages/experience-engine现有纯函数，不另建第二套Reducer；Live持久化由服务端事件/状态Repository负责，Demo由DemoSessionRepository负责。

**Studio**

保留现有M5路由和业务Repository，不新建同义API：
- /api/studio/projects
- /api/studio/tasks
- /api/studio/research-tasks及其status、production、materials、gaps、select-material、continue子路径
- /api/studio/dispatch-authorizations
- /api/studio/director-plans及其select、panels子路径
- /api/studio/works/{workId}及revisions、rewrite-beat子路径
- /api/works/{workId}/submit

关键请求字段：
- Project：project_title、research_scope。
- ResearchTask：project_id、prompt；所有继续/选择动作增加expectedVersion和idempotencyKey。
- Delegation：root_task_id、project_id、executor、provider、engine_version、input_manifest、allowed_actions、transfer_rights_decision、policy_version、expires_at、budget_limit、currency、request_hash、idempotency_key、output_schema。

- Submission：revision_id、submission_snapshot、idempotencyKey；服务端重验Owner、资格和提交条件。

响应必须返回实际对象ID、Revision ID、状态、版本、Receipt引用和错误码。不得仅返回“success:true”后由前端推测状态。

**EXP（当前真实API与持久化边界）**

- 已有会话API：POST /api/explore/sessions；GET/PATCH /api/explore/sessions/{id}。创建、读取、标题/归档修改均存在真实代码，Session Owner由服务端Session派生并执行isOwnedBy检查。
- Live EXP已接入GET /api/explore/search与GET /api/explore/spatial；实体/关系/事件详情仍按资格门返回423，不得以Demo数据补位。
- 当前没有会话事件追加API；没有state_version/state_payload/事件表持久化；Trail、Branch及跨刷新恢复仍未闭环。public.explore_sessions的当前物理字段见§13.4。
- 责任归属：会话事件与Trail持久化属于STC-02既有工作面能力；STC-06只负责最终跨面回归，不重建EXP。

**Admin（当前真实API与治理数据边界）**

已存在并可复用的路由：
- GET /api/works/submitted、GET /api/works/decided；
- GET /api/governance/gates/pending、POST /api/governance/gates/decisions；
- GET /api/admin/users、GET /api/admin/publications、GET /api/admin/works/qualification、GET /api/admin/works/inventory、GET /api/admin/overview；
- GET/POST /api/admin/access-governance；
- GET/POST /api/admin/quality-governance；
- GET/POST /api/admin/governance/actions；
- GET /api/admin/governance/records。

当前已存在identity访问治理表与API、control质控规则/机审范围/升级规则/治理动作账本及其API。治理动作账本只追加记录；RECORDED_NOT_ROUTED表示已记录但未把业务效果路由到源对象，不得写成任务已处置。

当前尚未找到GET /api/admin/governance/queues、GET /api/admin/governance/tasks/{taskId}或POST /api/admin/governance/tasks/{taskId}/actions这组三个原目标路由；不得把原目标接口定义误写成当前实现。AdminWorkbench仍明确标记Owner队列、Agent真实Runtime事件、完整ImpactAssessment、部分资产/审计投影为NOT_CONNECTED/HOLD。四队列并非全部真实闭环，STC-03既有责任不转嫁STC-06。

**Personal Space（当前真实Schema与API）**

当前存在真实G1/G2/G3 Schema和API，不得再使用“没有Personal Schema/API”的历史描述：
- GET /api/personal/principal；
- GET/POST /api/personal/grants；POST /api/personal/grants/{grantId}/approve、POST /api/personal/grants/{grantId}/revoke、GET /api/personal/grants/{grantId}/events；
- GET/POST /api/personal/saves；PATCH/DELETE /api/personal/saves/{saveId}；
- GET/POST /api/personal/collections；PATCH/DELETE /api/personal/collections/{collectionId}；GET/POST/DELETE /api/personal/collections/{collectionId}/items；
- GET/POST /api/personal/action-notes；PATCH/DELETE /api/personal/action-notes/{noteId}；
- GET/POST /api/personal/tags；PATCH/DELETE /api/personal/tags/{tagId}；PUT/DELETE /api/personal/tag-assignments；
- GET/POST /api/personal/access（本人权限读取/申请/接受邀请）。

PersonalSpaceWorkbench Live读取Principal、Save、Collection、ActionNote、Tag、Grant六类真实API。兴趣脉络、继续体验、我的旅程、Agent候选仍无对应真实服务，必须保持HOLD；不得把页面结构完成写成服务已接通。当前没有统一GET /api/personal/space或通用POST /api/personal/records路由，不得把旧目标接口当作现状。

**WATCH（当前真实API与物理Schema边界）**

- GET /api/works/published读取当前合格PublishedPointer及精确WorkRevision。
- GET /api/works/media/{assetId}逐请求校验媒资资格与权利。
- GET/POST /api/watch/sessions代码存在，但其SQL写入/读取owner_user_id、work_id、revision_id、playhead；当前public.watch_sessions物理表只有work_id、playhead、updated_at，缺owner_user_id与revision_id，故当前API与生产Schema不匹配，不能判定API-081真实可用。
- WatchGallery中的收藏、札记、继续体验按钮当前明确disabled；WATCH↔Personal未接通。
- watch_sessions目标扩展及两条历史行隔离仍归STC-05；本任务只记录差距，不执行迁移。

**全局MoHen（当前真实API与Host边界）**

- apps/web/app/components/MohenHost.tsx是唯一全局Host；Live分支明确不请求任何/api/mohen/*，输入不发送、不执行、不产生真实TaskReceipt/ExecutionReceipt。
- POST /api/mohen/ask真实存在，但它是独立同步研究问答路由，调用runResearch并返回decision/degraded；它不是全局Host任务网关，不创建TaskReceipt，不构成Runtime事件订阅或跨工作面Receipt回传。
- 当前未找到/api/mohen/tasks及其任务动作/状态路由。AgentRuntime、ExperienceEngine、ResearchTask、ExecutionReceipt等M5资产继续KEEP/ADAPT；不得因Host未接线而重建。
##### 13.4 数据Schema、主键、外键、索引与生命周期

**当前生产数据库只读核验基线（2026-12-11）**

- Supabase项目：mohen-cloud；Project Ref：fwrhxddcpkibsnmddcfl；PostgreSQL 17.11；状态ACTIVE_HEALTHY。
- 当前生产记录数：studio.projects 35；public.research_tasks 63；public.research_events 465；studio.asset_heads 137；studio.asset_revisions 138；public.director_plans 21；studio.director_plans 3；studio.delegations 27；studio.execution_receipts 28；public.study_asset_receipts 535；publication.works 18；publication.work_revisions 26；publication.published_pointers 6；control.production_runs 152；control.gate_audits 820。
- control.production_runs状态：PASS 14、HOLD 54、FAILED 16、RUNNING 68。RUNNING不得直接解释为当前仍在执行，必须按run更新时间/lease/事件核验；本次只读查询未完成逐run存活性判定。
- control.gate_audits中decision_origin=independent_gate为109条，legacy_untrusted为711条。711条不得当作当前有效Gate资格证据。
- 当前生产数据库存在identity Schema 7张表、personal Schema 12张表，共19张身份/个人域表；不再适用“没有identity/personal Schema”的旧快照。
- 当前生产迁移账本Supabase list_migrations返回50条登记记录，最新为20261209140000。生产中已存在G1—G3及Admin治理对象，但相关已授权手工应用迁移未补登记：Personal三份迁移20261208120000_personal_01_identity_principal_mapping.sql、20261208121000_personal_02_grant_and_audit.sql、20261208122000_personal_03_personal_objects.sql；Admin两份迁移20261211100000_admin_14_access_governance.sql、20261211110000_admin_13_quality_rules_and_actions.sql。生产Schema实测与既有报告均证明这些对象已存在；迁移账本未登记不等于Schema不存在，也不得伪造账本或盲目重放。main中其他迁移文件存在，不代表已应用生产。
- 生产迁移账本、main迁移文件、生产物理Schema三者必须分别核对；本任务不执行迁移、不补登记、不回滚。

**EXP会话实际Schema与当前缺口**

当前public.explore_sessions物理字段：session_id uuid PK、intent text、origin_snapshot jsonb、created_at timestamptz、title text、archived boolean、owner_user_id uuid。当前1条生产记录。RLS开启，Policy数量0；anon/authenticated具有表级CRUD GRANT。RLS开启且无Policy时，普通角色的行访问默认拒绝；不能仅凭GRANT断言已读到行，也不能把该配置视为完成的安全合同。

当前POST /api/explore/sessions只插入session_id、intent、origin_snapshot、owner_user_id；GET读取上述字段；PATCH只修改title/archived。当前没有state_version、state_payload、explore_session_events或事件追加API。§13.3中的会话事件、Trail、Branch和刷新恢复仍为待施工目标，责任归STC-02。

**WATCH进度实际Schema与当前缺口**

当前public.watch_sessions物理字段只有：work_id uuid NOT NULL、playhead numeric NULL、updated_at timestamptz NOT NULL；生产当前2行。RLS开启，Policy数量0；anon/authenticated具有表级SELECT/INSERT/UPDATE/DELETE GRANT。API-081路由当前使用owner_user_id、work_id、revision_id、playhead等字段，物理表缺owner_user_id和revision_id，存在确定的API/Schema不匹配；因此不能把路由文件存在或HTTP部署存在判为进度保存能力通过。

§11.8及本册既有watch_sessions目标模型继续作为STC-05施工依据：用户、Work、精确Revision和设备/会话维度隔离；历史无Owner/Revision行必须隔离为LEGACY_UNOWNED，不猜测回填。生产Schema、RLS/Policy/GRANT变更必须另按专业授权执行，本任务不实施。

**Personal实际Schema、API与数据**

当前identity Schema表：principals、principal_accounts、access_requests、governance_grants、invites、access_events、project_memberships（7张）。当前personal Schema表：grant_grantee_registry、grant_purpose_registry、personal_action_notes、personal_collection_items、personal_collections、personal_data_grant_events、personal_data_grants、personal_saves、personal_tag_assignments、personal_tags、typed_ref_registry、write_receipts（12张）。

当前生产行数：identity.principals 3、identity.principal_accounts 3；identity.access_requests/governance_grants/invites/access_events/project_memberships均0。personal_saves 3、personal_collections 8、personal_collection_items 1、personal_action_notes 7、personal_tags 8、personal_tag_assignments 1、personal_data_grants 0、personal_data_grant_events 0、grant_grantee_registry 0、grant_purpose_registry 0、typed_ref_registry 1、write_receipts 12；typed_ref_registry唯一启用项为work_revision。当前生产已存在真实G1 Principal/Account映射、G2 Grant/追加审计模型、G3 Save/Collection/ActionNote/Tag/TypedRef/WriteReceipt模型；不是Demo Fixture。G2当前无Grant业务行，不能把Grant消费能力写成已被真实授权使用。Personal表均RLS开启，已存在Owner/Runtime相关Policy；完整生产跨Owner/撤权负向验收仍须按证据单独判定。

API与Repository实际路径见§13.3；Personal数据Owner必须由可信Session→Principal服务端派生，客户端不得提交principal_id/owner_user_id覆盖；精确TypedRef/Revision、幂等、CAS和跨Owner 404语义必须保留。兴趣脉络、继续体验、旅程和Agent候选服务仍未实现，不得扩展为通用payload表或把点击/停留推断成兴趣。

**Admin实际数据面**

当前identity访问治理表和API已经存在；control.quality_rules、approved_machine_checks、escalation_rules、check_runs、governance_actions等治理表及对应API已经存在。Admin不能再写成“治理表完全不存在”，但Owner/Agent/Risk队列、ImpactAssessment、部分资产治理与完整跨域AuditEvent投影仍有NOT_CONNECTED/HOLD。治理动作账本只追加动作记录，不代表业务源对象状态已被执行改变。

**M5数据绑定与复用**

- Project：studio.projects；ResearchTask/Event：public.research_tasks、public.research_events；StudyAssetReceipt：public.study_asset_receipts。
- Asset/Revision：studio.asset_heads、studio.asset_revisions；DirectorPlan：public.director_plans及studio.director_plans；Delegation/ExecutionControl/ExecutionReceipt：studio现有对象。
- Work/Revision/PublishedPointer：publication.works、publication.work_revisions、publication.published_pointers。
- Gate：control.gate_candidates、gate_audits、qualification_current、invalidation_events等既有真源。
- 不得另建Project、ResearchTask、WorkRevision、PublishedPointer、Delegation、Provider ExecutionReceipt或平行Gate真源；当前缺口优先归为KEEP/ADAPT/CONNECT，只有证据证明能力不存在时才ADD。
##### 13.5 RLS、GRANT与数据库安全合同

**生产只读核验结果（2026-12-11）**

2026-12-22复核为7张关闭（名单见CAPABILITY_STATUS §3），按H-09处理。历史Supabase Security Issues将以下11张业务表列为RLS未启用（Critical）：
- control.artifact_content_columns
- control.consumption_blocks
- publication.editorial_decisions
- publication.publication_schedules
- publication.publication_snapshots
- publication.withdrawals
- studio.director_plans
- studio.execution_control_events
- studio.execution_controls
- studio.submission_snapshots
- studio.work_revisions

其中9张存在Policy定义但RLS未启用；2张（control.consumption_blocks、publication.publication_schedules）未发现Policy定义。Policy存在不等于Policy生效；RLS关闭时不得把Policy文本当作保护。

**直接权限核验必须与RLS状态分开记录：**
- 上述11张非public Schema表：当前anon/authenticated均无对应Schema USAGE，也无直接SELECT/INSERT/UPDATE/DELETE表权限。此次证据不支持“任何持anon key者可直接读写上述11张表”的断言。
- public.explore_sessions、public.watch_sessions：RLS均开启但Policy数量为0；同时anon/authenticated均有表级SELECT/INSERT/UPDATE/DELETE GRANT。RLS开启且无Policy时，普通角色的行访问默认拒绝；但该权限配置仍须定点复核，不能写成已完成安全验收。
- Supabase Advisor当时对11表报告Critical，后续逐表按当前证据复验。RLS关闭是纵深防御缺口；无直接GRANT不等于安全问题已解决，也不等于已发生公开暴露。必须同时保留Advisor告警、Schema USAGE、表级GRANT、RLS和Policy五类事实。
- identity 7张表与personal 12张表当前RLS均开启；personal主对象按identity.current_app_principal_id()实施Owner策略。grant_grantee_registry、grant_purpose_registry、typed_ref_registry对mohen_app_runtime的Policy条件为false；personal_data_grants与personal_data_grant_events仅有本人SELECT策略；write_receipts为本人策略。策略存在不等于生产跨Owner/撤权负向验收已通过。

**数据库角色边界（当前生产只读核验）**

- mohen_app_runtime、mohen_execution_authority、mohen_gate_authority、mohen_gate_signer：rolcanlogin=false、rolbypassrls=false。
- service_role、postgres：rolbypassrls=true。不得将其作为普通用户请求的无约束Repository角色，不得在浏览器端暴露。
- 当前HMAC Session与control.current_app_user_id()身份桥继续有效；Principal由identity.current_app_principal_id()/ensure_current_principal()服务端派生。不得未经授权改用auth.uid()或将Account ID等同Principal ID。

**施工/授权边界**

- 本次只更新施工依据，不执行ALTER TABLE、CREATE POLICY、GRANT/REVOKE、迁移或生产权限变更。
- 当前仍关闭的表必须逐表形成目标Policy、角色、Schema USAGE、表级GRANT、函数EXECUTE、调用方、Owner/Project范围和匿名/跨Owner负向测试；不得一刀切开启RLS后造成服务中断。
- explore_sessions/watch_sessions必须补齐实际业务字段、Owner隔离、RLS Policy与最小GRANT后，才可将会话/观看持久化列为可验收能力。
- 对service_role/postgres等BYPASSRLS角色的使用必须逐调用点证明授权、审计和最小数据范围。
- 生产RLS/Policy/GRANT/Storage/Runtime配置变更仍属独立专业授权事项；当前状态HOLD，不因本次文档修订解除。

**验证要求**

每张表必须分别提供：物理Schema/列、RLS enabled/forced、Policy定义与适用角色、Schema USAGE、表级GRANT、函数EXECUTE、匿名拒绝、跨Owner拒绝、合法Owner通过、Authority最小权限、撤权后拒绝。缺少真实测试证据时保持NOT_VERIFIED。


###### 13.5.1 十一张RLS关闭业务表的逐表目标权限合同（只设计，不执行）

**重要判定：** 当前生产观察中，9张表存在Policy定义；其中work_revisions、director_plans、submission_snapshots、editorial_decisions、publication_snapshots、withdrawals等包含USING(true)/WITH CHECK(true)宽泛策略，而execution_controls已有Project Owner限制，execution_control_events的app_runtime策略仍未完整验证Owner链。RLS关闭时这些Policy均未生效；未来不能简单执行ENABLE RLS就把宽泛策略激活。必须先逐表核对实际表达式并收窄策略，再按授权顺序启用。下表的“目标访问路径”是施工合同，不代表当前生产已具备这些权限或已通过负向测试。

| 表 | 当前迁移/Policy证据 | 目标行范围与允许访问 | 写入/权限边界 | 原责任/处理 |
|---|---|---|---|---|
| control.artifact_content_columns | 20261109120000_mab_m5_artifact_content_revision.sql：k5_content_columns，仅mohen_gate_authority SELECT | 全局内容列注册表；仅Gate Authority读取，不提供普通用户/Host直接读取 | 保留只读；无app_runtime/Producer/GateSigner写入 | STC-00安全专业核验；保留Gate能力 |
| control.consumption_blocks | 202611020910_kad1_consumption_blocks.sql：Gate Authority拥有；未定义Policy；control.request_consumption_block为SECURITY DEFINER并校验active Operator | 只允许受控治理函数按精确对象/Revision创建阻断；普通Runtime不得直接读写全表 | 保留函数调用边界；不授予浏览器或普通Runtime直接CRUD；函数执行权限/审计单独核验 | STC-00安全专业核验；业务使用归既有治理服务 |
| publication.editorial_decisions | 20261114190000_mab_m5_st09_editorial_publish_withdraw.sql：app_runtime与mohen_editorial_operator SELECT Policy当前为true；表有不可变触发器 | app_runtime只读当前Principal拥有/有ProjectMembership的Project及精确WorkRevision；editorial_operator仅按正式运营任务/对象范围读取 | 决定只能经publication.decide_editorial受控函数；无直接UPDATE/DELETE；不可变历史 | STC-00安全专业核验；Admin消费归STC-03 |
| publication.publication_schedules | 202610291400_publication_schedules.sql：无Policy；字段含schedule_id/work_id/publish_at/status | 仅调度/运营服务按精确Work与发布授权读取、取消或处理；普通用户和浏览器无直接访问 | 先查明当前Schedule处理器真实DB角色与调用链；未查清前不得授予app_runtime通用CRUD或设计可执行GRANT | STC-00安全专业核验；发布业务归STC-03 |
| publication.publication_snapshots | ST09迁移：app_runtime与mohen_editorial_operator SELECT Policy当前为true；不可变触发器 | app_runtime仅读本人/授权Project的发布快照；运营角色按授权对象范围读取 | 新建仅经publication.publish_exact_revision；无UPDATE/DELETE；精确PublishedPointer与Revision一致 | STC-00安全专业核验；发布消费归STC-03/05 |
| publication.withdrawals | ST09迁移：app_runtime与mohen_editorial_operator SELECT Policy当前为true；不可变触发器 | app_runtime仅读本人/授权Project的撤回记录；运营角色按授权对象范围读取 | 新建仅经publication.withdraw_publication；无UPDATE/DELETE；撤回后消费资格实时失效 | STC-00安全专业核验；撤回消费归STC-03/05 |
| studio.director_plans | 20261114120000_mab_m5_director_plan.sql：app_runtime ALL Policy当前为true；Gate Authority SELECT | app_runtime按project_id→studio.projects.owner_user_id/current_app_user_id()及ACTIVE Project限制；Gate Authority按精确候选/资格范围读取 | 创建/修订经studio.persist_private_director_plan；不得启用全表无条件Runtime CRUD；保留CAS/幂等 | STC-00安全专业核验；业务服务归STC-03 |
| studio.execution_controls | M4迁移：execution_authority ALL；app_runtime SELECT策略已按Project Owner/ACTIVE限定 | app_runtime只读本人Project关联Delegation；execution_authority仅通过授权执行控制事务处理 | 状态写入经studio.apply_execution_control；撤销/租约/版本检查不可绕过 | STC-00安全专业核验；执行能力归M5既有服务 |
| studio.execution_control_events | M4迁移：execution_authority ALL；app_runtime SELECT策略目前只检查关联Control存在 | app_runtime必须沿event→execution_control→delegation→project核验当前Owner/ACTIVE Project；execution_authority只追加 | 事件追加经studio.apply_execution_control；禁止UPDATE/DELETE/TRUNCATE和客户端写入 | STC-00安全专业核验；执行能力归M5既有服务 |
| studio.submission_snapshots | ST08迁移：app_runtime ALL Policy当前为true；Gate Authority SELECT；不可变触发器 | app_runtime仅访问当前Owner/授权Project的精确Revision投稿快照；Gate Authority按候选/Reviewer绑定读取 | 创建经studio.persist_private_submission_snapshot；禁止UPDATE/DELETE；快照不可变 | STC-00安全专业核验；投稿审核归STC-03 |
| studio.work_revisions | ST07迁移：app_runtime ALL Policy当前为true；Gate Authority SELECT | app_runtime按project_id→studio.projects.owner_user_id/current_app_user_id()及ACTIVE Project限定；Gate Authority按精确Gate候选/Revision读取 | 新版本经studio.persist_private_work_revision及expected_revision_no CAS；不允许直接覆盖既有Revision | STC-00安全专业核验；创作服务归STC-03 |

**统一数据库权限目标：**

1. anon/authenticated不直接获得上述11张非public Schema业务表的Schema USAGE或表级CRUD；浏览器只调用受Session保护的服务端Route。
2. mohen_app_runtime为NOLOGIN/NOBYPASSRLS；它不是业务角色本身，仍须由可信Session映射当前Account/Principal，并通过Project Owner/Membership和对象Revision过滤。
3. mohen_gate_authority、mohen_execution_authority、mohen_editorial_operator等专业角色按其专属函数/读取范围授权；不能把一个专业角色的Policy复制到其他角色。
4. 所有SECURITY DEFINER函数必须核验函数Owner、固定search_path、EXECUTE GRANT、调用者身份派生和输入对象范围；禁止给PUBLIC/anon/authenticated/service_role宽泛EXECUTE。
5. service_role/postgres的BYPASSRLS只用于受控运维/迁移，不作为普通API Repository身份。启用FORCE RLS前必须逐项检查表Owner、函数Owner和维护路径。
6. 所有Policy必须同时检查USING与WITH CHECK；不可变表必须拒绝UPDATE/DELETE/TRUNCATE；队列/审计索引不能成为绕过原始对象授权的入口。

**逐表准出记录模板（每张表单独一行证据，不得合并）：** 实际列/约束/外键；RLS enabled/forced；现有Policy名称/角色/表达式；Schema USAGE；表级SELECT/INSERT/UPDATE/DELETE；函数EXECUTE及函数Owner；调用Route/Repository；合法Owner正例；匿名/跨Owner/跨Project/禁用账户/撤权负例；Gate/Execution/Operator最小权限；回滚与业务连续性。任何一项缺证据均为NOT_VERIFIED。以上生产安全修复仍需STC-00专业责任和独立Owner授权；本轮未执行任何SQL、DDL、GRANT或Policy变更。


**Cloud Executor control-plane权限补充（2026-12-20，WP-G7-05）：**

- `control.production_runs`当前RLS enabled、FORCE RLS=false、Owner为postgres；仅`mohen_gate_signer_m5_machine`存在SELECT Policy/SELECT权限；mohen_app_runtime、mohen_private_worker、mohen_producer、mohen_runner_reader_v2及现有Worker/Producer LOGIN均无该表UPDATE权限。当前未发现control Schema中专门的production_run claim/hold SECURITY DEFINER函数。
- 现有`apps/web/app/api/internal/production-execute/route.ts`将通用`queryRows`注入Cloud Executor；`cloud-production-server.mjs`的claimCloudProductionRun、holdRun和readTerminal通过该接口直接UPDATE/SELECT control.production_runs。`queryRows`在Vercel使用`node-pg-client.mjs`的DATABASE_URL连接；该路径虽被定义为只读消费连接，但没有SQL只读命令限制。当前Vercel项目级环境变量清单未返回DATABASE_URL，且数据库角色权限中没有合格的最小控制面写角色。不得以postgres/supabase_admin补足。
- **目标合同：** Web通用DATABASE_URL仅用于只读消费；Cloud Executor的run claim/read/hold必须使用独立最小控制面身份，或使用经固定search_path、严格调用者身份、精确run_id/architecture_generation/research_intent/scope/input_digest/status/claimed_at条件约束的SECURITY DEFINER函数。不得把GateSigner、GateReader、Producer、PrivateWorker或普通app_runtime角色直接升级为Cloud Control写角色；不得授予整表宽泛UPDATE。
- claim仅能对已登记、状态RUNNING、摘要/范围完全匹配且尚未claim的单一run执行；hold/terminal只能更新同一run且遵循幂等与状态机；readTerminal只读。函数Owner、ACL、PUBLIC EXECUTE、search_path和审计必须纳入§13.5核验。

##### 13.6 Agent Runtime与M5真实执行接线

**现有能力必须保留（2026-12-11当前事实）**

- packages/agent-runtime已有理解、选择、LLM调用逻辑；packages/experience-engine已有纯状态转换/重规划能力。
- M5已有ResearchTask/ResearchEvent/StudyAssetReceipt、Delegation、ExecutionControl、ExecutionControlEvent、ExecutionReceipt、AssetRevision和D/L/G生产链；当前生产仍有63个ResearchTask、465个ResearchEvent、535个StudyAssetReceipt、27个Delegation、28个ExecutionReceipt及152个ProductionRun。
- 六个工作面均已有Adapter注册代码：HOME、EXP、Studio、Admin、Personal、WATCH均调用registerWorkfaceAdapter或registerWorkfaceAdapterIfAbsent；adapter-contract包含getContext/getAllowedActions/getReturnAnchor/subscribeTaskState。此前“仅1/6注册”的旧判断已过时。
- 但六个Adapter注册仅证明上下文/能力声明存在，不证明真实Runtime事件订阅、TaskReceipt或ExecutionReceipt已接线。MohenHost.tsx的Live分支明确不请求/api/mohen/*；/api/mohen/ask是独立同步研究问答，不是全局任务Runtime。
- 因此当前准确状态是“6/6工作面Adapter源码声明存在；全局Host Live Runtime/任务/事件/Receipt接线未完成”。§11.8.1/§11.9.1中WATCH测试场景的1/6是历史单场景观察，不是全仓注册总数。不得把Adapter注册数量写成Runtime接通数量，也不得为Host重复建设M5 Runtime。

**目标接线**

1. AppShell挂载唯一MohenHost；当前唯一Host和六个Adapter注册均已存在。
2. 当前六个工作面已提供Adapter注册入口；逐项核实其getContext、getAllowedActions、getReturnAnchor、subscribeTaskState返回值和事件订阅语义。
3. Host生成最小ContextEnvelope，服务端重新验证Actor和Scope。
4. 尚缺的MohenTaskGateway必须作为接线/适配层复用现有AgentRuntime/ExperienceEngine；研究与创作执行复用M5任务、Delegation和Receipt，不得复制实现。
5. TaskReceipt由真实事件/任务状态聚合；ExecutionReceipt引用既有M5回执；Checkpoint引用既有checkpoint字段。
6. 需要用户确认的ExperienceAction必须等待明确确认事件；拒绝后不得继续执行。
7. 任务完成后返回真实结果、对象Revision、证据引用和恢复锚点。
8. Demo走DemoMohenAdapter，绝不调用Live Runtime。

**禁止**

- 不得把AgentRuntime包存在等同于全局MoHen已接线。
- 不得把Prompt、Agent名称、适配器注册或静态消息等同于Runtime。
- 不得把Provider执行成功等同于用户任务完成。
- 不得将ExecutionReceipt、TaskReceipt和Checkpoint混为同一对象。
- 不得把LLM内部推理链写入用户消息、Receipt或个人数据。



###### 13.6.1 唯一MoHen Host到M5生产任务链的精确接线合同

**接入范围（STC06-HOST-20261222）：** Owner已补明P1-02/E-04，另行启动本地后按OWNER_WORKING_AGREEMENT §6执行。STC-01负责唯一Host与状态接入，STC-03提供M5任务服务，六面按各自责任补适配，STC-06集成。下表区分当前缺口与目标。

| 层 | 当前文件 | 当前事实 | 接线要求 |
|---|---|---|---|
| 唯一Host UI | apps/web/app/components/MohenHost.tsx | Live分支不请求/api/mohen/*；诚实显示未发送/未执行 | 保留唯一Host和R4视觉，不另建聊天宿主 |
| Host状态/Provider | apps/web/app/lib/mohen/host-context.tsx、host-state.ts | DemoSession驱动本地Demo；Live恒HOLD；没有真实Task/事件/Receipt生产 | 只增加Live适配，不改变Demo真源或自建第二状态机 |
| 工作面Adapter | apps/web/app/lib/mohen/adapter-contract.ts | 六工作面注册；接口有getContext/getAllowedActions/getReturnAnchor/subscribeTaskState；注册本身不产生事件 | 各Adapter提供真实TypedRef、Project/Task上下文、合法动作和返回锚点；不得把注册数当作Runtime接通 |
| 统一前端类型 | apps/web/app/lib/mohen/types.ts | ContextEnvelopeV1、TaskReceipt、ExecutionReceiptRef、CheckpointRef已定义 | 继续使用现有类型与体验合同语义，不创建平行Receipt |
| M5研究任务 | apps/web/lib/studio-research.ts | createResearchTask持久化ResearchTask、Brief Asset、ResearchEvent、Checkpoint/Receipt；具幂等重放 | Host的研究委托复用现有创建服务及Route |
| M5任务Route | /api/studio/research-tasks、/[id]/status、/[id]/events | eb0a1fdb 已收紧两读入口为Owner-only并设no-store；仍需校验查询范围及完整缓存头 | 复用既有接口；状态/事件按精确Owner绑定，响应private,no-store。无有效受限Grant保持跨Owner拒绝 |
| M5生产请求 | /api/studio/research-tasks/[id]/production | 既有受控生产请求/状态读取，检查任务状态、项目绑定、原件和恢复Run | 仅在任务/项目/原件/授权门满足时调用；不能由Host绕过Production Gate |
| M5执行/Receipt | packages/data-access/src/studio-delegation-repository.mjs | 既有Delegation/ExecutionReceipt持久化、幂等和request/result hash核对 | 复用既有Delegation与Receipt；不新建Receipt表 |
| Runner/Registry | pipelines/data-production/orchestrator/cloud-production-runtime.mjs、registry.mjs、specs/data-production/production-registry.json | 既有Cloud Production Runtime、唯一Registry和六Stage Owner校验 | 只能经既有受控入口；不直接由浏览器/Host启动CLI、Runner或Provider |
| Agent理解/选择 | packages/agent-runtime/src/understand.ts、select.ts | 意图理解、材料选择与表达；本包声明不产生事实 | 只作为既有研究/体验链中的认知能力，不作为任务持久化或生产Runner |
| Experience Engine | packages/experience-engine/src/experience-runtime.ts | 纯状态转换/重规划，无DB/网络 | 只负责体验状态派生；不得被描述为持久化Runtime |

**2026-12-20 WP-G4-04历史源码快照。下表记录修正前状态；现行入口见上表，执行按下文。**

| 核验面 | 当前main证据 | 实际事实/差异 |
|---|---|---|
| 唯一Host装配 | apps/web/app/layout.tsx（0461e4d696323d2177c0bdd64f49b6aba4672880） | RootLayout只装配一个MohenHostProvider、GlobalNav和MohenHost；唯一Host结构已存在，保持KEEP |
| 当前工作面识别 | apps/web/app/lib/mohen/host-context.tsx（725a7b80f755af1176f96c0351d80ec5cf2ccbeb）、GlobalNav.tsx（445599b78908d0cf774965cbf38b7e2e8548e3f5） | activeSurface按pathname识别HOME/EXP/Studio/WATCH/Personal/Admin；属于UI路由识别，不是Session/权限真源，不需另建CurrentWorkface服务 |
| Host运行模式/情境 | host-context.tsx（同上） | mode由DemoSession是否存在决定；activeAdapter仅调用getContext；Live connection恒NOT_CONNECTED；Envelope仅从Demo handoffTrail取得；没有订阅activeAdapter.subscribeTaskState |
| Host输入/交接/反馈 | MohenHost.tsx（dc02569d74e38bcf29cd48ebc1ba82385cd8d872）、host-context.tsx | Live输入仅显示未发送/未执行并保留输入；submitUserInput/confirmPendingAction/requestHandoff仅DEMO；messages/TaskReceipt仅来自Demo taskSnapshot；lastError固定null；Live无真实消息/操作反馈 |
| Host状态 | host-state.ts（2a4d3ac0059be04dcb628a91cf25adb9c904d338） | Live任务状态缺省QUIET；仅面板打开/并列时显示OPEN/COLLABORATING；不会伪造RUNNING/COMPLETED，诚实边界保留 |
| Adapter接口/类型 | adapter-contract.ts（2c41a65cfed4944e86263bf01a69844c62cf670a）、types.ts（270a8e7bf99a74d9dd7b34fabc84a68c5217dc1c） | ContextEnvelopeV1/TaskReceipt/ExecutionReceiptRef/CheckpointRef已有；六Adapter接口含getContext/getAllowedActions/getReturnAnchor/subscribeTaskState；接口声明不代表运行订阅 |
| 六工作面Adapter | HomeDiscoveryStage.tsx（76833f4e1f0047ea182af0cc3b24fb3372cfef12）；ExploreWorkbench.tsx（d03155de1620c57046b149f6f838a516daabc015）；StudioWorkbench.tsx（68369dce2026a6d193e994c1450b97eb5f8b9007）；WatchGallery.tsx（51ba93eb8ba40059a040885e0b1949223c2c60a9）；PersonalSpaceWorkbench.tsx（c9028c9c460d20bc3581cd1ec7f433fffce2feff）；AdminWorkbench.tsx（ec6ff6b5bdac92bdab8c5a3023021f30188b2586） | 六个Adapter均getAllowedActions返回空列表、subscribeTaskState为空退订；HOME/EXP主要输出DEMO refs，Studio/Watch/Admin只提供局部对象上下文，Personal无对象refs；没有一个提供真实Task状态订阅 |
| Demo隔离/存储 | DemoMohenAdapter.ts（6daa1dfb98761c15721b5d10ba6fc3bbf8242787）、demo-session.ts（0730af876ba2d6e7d666694ca06daa2433444b1a） | Demo任务与handoffTrail仅在独立DemoSession/sessionStorage中恢复；不得作为Live跨刷新/跨账户任务真源 |
| M5任务/状态/事件 | apps/web/app/api/studio/research-tasks/route.ts（3f525a7497bc1ac3ff3adea8deac8a291ae24311）；[id]/status/route.ts（1f46a2efbd5b45e49bdc5ab61ef4ff535824a545）；[id]/events/route.ts（9e1a9b8bb9890f4963479ca3408779fbb02405ee）；apps/web/lib/studio-research.ts（f0cdf9f3537be2b035af1b469ffbae58a1333a29） | 既有ResearchTask/ResearchEvent/Brief/Checkpoint/状态与事件Route存在；Host应复用，不新建任务API或状态库 |
| M5执行回执 | packages/data-access/src/studio-delegation-repository.mjs（bfeaf023a66b5cd8fa7a75ed4aaffdef371f4671） | 既有Delegation/ExecutionReceipt存储与幂等；Host只能引用真实回执，不把ResearchEvent/HTTP响应当ExecutionReceipt |
| 状态/事件读取权限 | apps/web/lib/guard.ts（d97bb1ff003c0cce2c334b7183ba7d9479678d9d）、ownership.ts（0c6645b473ff2281bd07820ea1c0450dd9c8dffb）、session.ts（abecfa1bef76245add5c7f6d3721de6f92a04e73） | status/events Route调用guardRoute默认分支；canAccess为Owner或isOperatorSession，后者只检查session.r含operator，未在该调用中核验动作范围GovernanceGrant；getTaskEvents按task_id查询且无Owner过滤。status仅设置cache-control:no-store，events未设置private/no-store。与SECURITY §14.1及本节精确Task Owner/Grant、private,no-store要求存在差异 |
| 通知边界 | GlobalNav.tsx（同上） | GlobalNav NotificationCenter已有loading/ready/auth_required/error状态；它是本人私有通知投影，不属于Host TaskReceipt/AgentMessage，不在本包重做 |

**精确设计边界补充：** 当前工作面仍由路由识别，当前对象/来源/意图由对应Adapter提供；ContextEnvelope由Experience拥有、Agent只接收权限过滤后的Projection，TaskReceipt由真实ResearchTask/事件投影，ExecutionReceipt/Checkpoint由专业执行链拥有，物理恢复映射由Persistence拥有。Host不得持有或推导Principal/Account/Owner/ManagementRole/Grant/资格，不得将DemoSession、pathname、Adapter注册表或客户端ActorRef当作权限。状态/事件读取默认绑定Task Owner；跨Owner运营访问只能由既有SECURITY合同规定的具名、动作/对象/purpose/scope/期限受限Grant授权，Operator角色标签本身不授予跨Owner读取权。status/events响应均须private,no-store。

**关键概念纠偏：** packages/agent-runtime是ADR-003理解/检索/选择层；packages/experience-engine是纯体验状态转换层。两者都不是M5持久任务调度、生产Runner、Registry、Gate或ExecutionReceipt服务。全局MoHen必须复用M5现有ResearchTask/ResearchEvent/Delegation/ProductionRun/ExecutionReceipt/Checkpoint，不得将这两个Package扩建成第二任务引擎。

**首批可复用真实请求链（Studio研究委托）：**

1. 用户在任一工作面打开唯一Host；Host从当前Adapter取得WorkfaceContext，包含dataMode=LIVE的TypedRef、source/evidence refs、projectRef（适用时）、taskRef（适用时）、intent/purpose/scope和站内ReturnAnchor。 未绑定合法项目时，先通过既有Studio项目入口取得本人明确选择或新建的授权项目，再提交研究；保留来处，禁用猜测项目或借用跨面权限。
2. 客户端提交ContextEnvelopeV1及用户输入；ContextEnvelope只是上下文传输，不是权限Token。服务端忽略/拒绝客户端自报Actor/Principal/Owner/角色/Grant，重新从可信Session派生Account/Principal，并重验Project/对象Owner、Membership、Revision、资格、权利、Grant和上下文有效期。
3. 研究委托复用POST /api/studio/research-tasks，请求最小字段沿用当前Route：prompt、topic、work_id（可空）、project_id及必需idempotency_key；服务端Project/Actor范围由Session和Project核验。请求/响应兼容当前Route，不为Host另建平行创建接口。 现有Route未消费Envelope的字段须按API §10.4在既有边界完成校验和最小投影，核对服务端实际接收结果；不得只在前端组装后丢弃。
4. 状态/事件读取复用GET /api/studio/research-tasks/{taskId}/status与GET /api/studio/research-tasks/{taskId}/events；响应必须private,no-store并校验精确Task Owner。默认仅允许可信Session对应的Task Owner；跨Owner读取只能在SECURITY_ACCESS_CONTRACT §14.1/§14.2定义的具名、动作/对象/purpose/scope/期限受限GovernanceGrant有效时允许，Operator/岗位标签本身不构成授权。当前Route的通用canAccess分支不等于Grant核验；若Owner/Grant绑定不足，先定点修正既有Route/Repository，不得绕过它读取全局事件。
5. 只有研究任务状态、Project绑定、原件/来源、预算、D/L/G和Production Gate满足既有合同后，才调用POST /api/studio/research-tasks/{taskId}/production；续跑使用既有resume/checkpoint/runId路径，不创建新Runner或绕过Registry。
6. Delegation与ExecutionReceipt从现有studio.delegations、studio.execution_receipts及其Repository读取；Checkpoint来自ResearchTask checkpoint/既有Checkpoint对象；Host只做可理解投影。
7. /api/mohen/ask是同步问答接口，/api/mohen/materials是只读材料检索接口；二者均不能单独证明创建了持久ResearchTask、ProductionRun或ExecutionReceipt，不能生成“任务已完成”TaskReceipt。

**TaskReceipt映射规则：**

- taskId必须等于真实ResearchTask/既有专业任务ID；不得在Host本地随机生成正式TaskID。
- state按真实ResearchTask、ProductionRun、Gate、Checkpoint与最新事件合成；running只能显示RUNNING；hold必须根据checkpoint/事件区分BLOCKED与WAITING_INPUT；只有业务结果、必需Gate和真实Receipt均成立时才显示COMPLETED；未知/冲突状态显示BLOCKED或ERROR并保留原因，不推断完成。
- executionReceiptRefs只引用真实studio.execution_receipts/对应M5 Receipt，kind=m5_execution、simulated=false；不得把Provider响应或ResearchEvent伪装成ExecutionReceipt。
- checkpointRef引用真实Checkpoint/ResearchTask checkpoint；resultRefs只含真实TypedRef及精确Revision；没有对象Revision时不得构造。
- createdAt/updatedAt来自持久化记录；nextAllowedActions由服务端按当前权限/状态返回，不由前端按钮配置推断。
- 真实事件订阅通过Adapter的subscribeTaskState消费当前Task事件/状态；若暂用轮询，只能轮询上述受Owner保护的现有Route，并在卸载/切换/Session失效时停止。注册表本地通知不是M5事件。

**动作与失败处理：**

- confirm/reject必须对应明确待确认动作；用户拒绝后任务不能继续该动作。
- pause/resume/cancel/retry只有在现有M5服务确实支持该动作且服务端返回allowed action时才可展示；不得仅因体验Action枚举存在就开放。
- 同一idempotency_key同一请求体重放返回原任务/回执；同Key不同请求体返回冲突；超时/UNKNOWN_COMMIT_RESULT先按任务ID/幂等键对账，不盲目重试可能产生Provider费用或生产副作用的动作。
- 权限变化、Grant撤回、Project归档、Revision变化、Gate失效或原件权利失效必须阻断后续步骤并产生可追溯状态/事件。
- 未接入的工作面动作保持空allowedActions/HOLD；不允许用DemoAdapter或/api/mohen/ask冒充Live生产任务。

**验收：** 真实认证测试用户从唯一Host明确提交，在新专用Project形成可回读的ResearchTask、Brief Asset、事件和Checkpoint，取得真实执行结果并在Host看到同源TaskReceipt与ReturnAnchor。触发生产、外发时核对真实Run、Delegation及ExecutionReceipt。单次受阻只能证明拒绝路径。切换六面核对同一Root与合法情境、无重复订阅；刷新或断连重读真源，跨Owner及撤权拒绝，未知提交可对账，Demo/Live隔离。不得用Studio单独提交替代Host发起。G-04/G-05/C-06未实际接通并验证前仍FAIL，不能提交最终验收。


**Runtime身份与Cloud Executor补充（2026-12-20，WP-G7-05）：**

- Producer与Private Worker必须使用独立TLS连接URL，并在实际连接后核验`current_user`、`session_user`、LOGIN、角色成员关系、SET能力、SUPERUSER/BYPASSRLS及危险继承；仅配置URL/角色名不构成身份验证。
- 当前生产角色结构：`mohen_m5_producer_login` LOGIN/INHERIT，仅继承mohen_producer；`mohen_m5_worker_login` LOGIN/NOINHERIT，仅可SET mohen_app_runtime与mohen_private_worker；Gate signer机器身份独立。上述角色均未观察到SUPERUSER/BYPASSRLS。代码中的assertProducerIdentity与assertPrivateWorkerIdentity已实现相应实际身份检查；Gate连接由withIndependentGateConnection独立校验。
- Cloud Executor POST必须同时满足`MOHEN_CLOUD_EXECUTION_ENABLED=true`、内部Credential、完整配置预检；缺失即503。生产GET不得作为执行探针；GET探针仅限Preview。配置诊断`configuration_ready`不等于`runtime_verified`，Gate qualification未获独立真实证据前必须保持NOT_VERIFIED。
- Runner子进程只接收Producer与Private Worker专用URL及必要服务端凭证；不得继承Web通用DATABASE_URL、Gate数据库/签发凭证、SUPABASE_SERVICE_ROLE_KEY或其他高权限Secret。当前代码已实现Gate凭证剔除及子进程环境白名单；控制面claim/hold连接仍须按上款独立收敛。
- 2026-12-20生产观察：mohen_% LOGIN无活动数据库Session；control.production_runs共152条，其中68条RUNNING且finished_at为空（最晚started_at为2026-11-13）；17条带cloud_dispatch，15条已claim（14 HOLD、1 PASS），最新claim为2026-12-09 20:02:56 UTC。该数据不证明当前Cloud Executor仍在运行。
- Vercel生产别名mohen-agent-2-0.vercel.app仍指向最后READY部署commit 7c301d1496083bfec0f6b0be48b0950047ce1bb1；当前main未部署。production-execute route、cloud-production-server、cloud-production-runtime、cloud-execution-readiness、node-pg-client、Producer/Worker身份代码在该READY部署与当前main的Blob SHA一致。当前无本轮部署或运行时调用证明。

##### 13.7 组件、状态和调用依赖

每个页面组件必须声明：
- props输入及类型；
- dataMode；
- 当前对象TypedRef；
- loading/ready/empty/error/hold/not-connected状态；
- 用户动作及回调；
- 数据源和API依赖；
- 权限/资格/权利前置条件；
- 输出事件和返回锚点；
- 是否可在Demo中运行。

禁止：
- 组件自行拼接API路径或重复实现身份校验；
- 前端把HTTP 200当成业务成功；
- 用any、未经校验的JSON或数组下标作为对象身份；
- 用本地状态冒充跨刷新持久化；
- 把空数据、权限拒绝、未接线和错误统一显示成“暂无内容”。

##### 13.8 部署与环境合同

- 本任务不修改Vercel配置、环境变量、生产域名、数据库连接或自动部署策略。
- Stage C部署必须绑定唯一Git commit、CI build结果、Vercel deployment ID和生产别名。
- Demo不需要生产密钥、付费模型或Provider凭证；任何Demo操作都不能调用外部模型。
- Live运行所需环境变量必须在部署前逐项列出名称、用途、必需/可选、服务端/客户端范围；不得输出密钥值。
- 缺失环境变量显示CONFIGURATION_HOLD，不得回退到Demo或伪造成功。


- `DATABASE_URL`属于Web只读消费连接，不得用于Cloud Executor的claim/hold等DML；Cloud Control必须采用独立最小身份/受控函数，不得回退到postgres、supabase_admin或service_role。
- Producer、Private Worker、Gate与Cloud Control必须分别使用独立连接工厂；所有远程DB连接要求`sslmode=verify-full`并核验实际登录身份。Cloud Runner子进程仅接收明确白名单变量，不继承父进程全部环境。
- Cloud Executor的启用开关、内部URL、Credential、Producer/Worker连接、Execution Authority验证、Independent Gate验证、Private Storage凭证分别登记用途/必需性/运行面；任何缺项CONFIGURATION_HOLD，禁止Demo或通用数据库连接兜底。
- 2026-12-20 Vercel项目环境变量只读清单返回101条总记录、其中37条target包含production；15条被Vercel元数据标记`readable-secret`。响应含数组截断警告（25项），hiddenProductionEnvCount=0；未解密任何Secret。MOHEN_CLOUD_EXECUTOR_URL/CREDENTIAL、Producer/Worker专用URL与Password、Gate Machine URL及Execution Authority/Independent Gate配置可见；DATABASE_URL、MOHEN_CLOUD_EXECUTION_ENABLED、MOHEN_PRIVATE_STORAGE_SERVICE_KEY、MOHEN_SUPABASE_URL、MOHEN_ORIGINAL_BRIDGE_SECRET/KEY_VERSION未在返回记录中观察到，须结合部署级环境快照确认，不把“未观察到”写成已验证缺失。
- Vercel元数据出现readable-secret安全标记必须核实可见性和授权范围；未核实前保持HOLD。部署时记录deployment-specific环境变量清单、敏感级别和更新时间，不记录/导出Secret值。
- `configuration_ready`只表示静态配置满足；只有真实生产连接、真实run claim/执行/终态回执、独立Gate证据、无高权凭证泄漏且Vercel部署/环境一致，才能将runtime_verified与Gate资格分别升级。


**Vercel CLI部署源包边界补充（2026-12-20，WP-G7-06）：**

- 当前生产部署来源为Vercel CLI；`vercel.json`明确`git.deploymentEnabled=false`。最后READY部署文件树报告6515项，接口只返回500项、6015项未列出；其中可见52个`.secrets`文件、2个`.env`文件（含一个真实`.env`和一个`.env.example`），另有`src/.secrets/tmp`目录321项未返回。
- 同一部署源包还包含本地工作目录/数据：`src/work/private-originals`下81项、`src/tasks/results/MAB/ENGINEERING_DATA_UNIFICATION/backups`下74项，以及`src/work/pg-isolated/data/base`、`src/work/scratch/k3cluster/base`等本地数据库/测试集群数据目录。未读取任何Secret、原件、数据库页、备份或临时文件内容。
- GitHub关联commit的递归树3411项，仅存在`.env.example`，没有`.secrets`、真实`.env`或上述本地work/private-originals/backup数据路径。Vercel源包与GitHub commit tree不一致，表明CLI上传包带入了Git版本之外的本地/忽略文件。
- 当前`.gitignore`虽排除`.secrets/`、`.env`、`/work/`、备份、verification等，但`.vercelignore`仅排除`.mohen`、`.trae-html-share-packages`、`apps/web/.mohen`和`apps/web/.tmp_trigger.ts`，没有排除上述Secret、环境文件、私有原件、数据库数据、scratch和backup目录。当前部署结果证明仅依赖`.gitignore`不足以阻止CLI上传。
- `apps/web/next.config.mjs`对production-execute与gate-review配置了有限的outputFileTracingIncludes；本次没有证据证明上述源包文件均进入Serverless Function bundle，也没有证据证明它们可通过公开HTTP路径读取。未执行Secret/原件路径GET，公开可达性保持NOT_VERIFIED。
- 生产别名未启用Password Protection；SSO Protection仅覆盖Preview。该事实不等于源包文件已公开，但若任何敏感文件被静态路由暴露，将缺少生产层访问保护。

**目标合同：** Vercel CLI生产部署必须从干净、隔离、可复现的staging目录上传；部署前以实际上传Manifest执行敏感文件denylist与允许文件allowlist。至少排除`.secrets/**`、真实`.env*`（仅允许`.env.example`）、`work/**`、private-originals、pg-isolated、scratch、数据库数据页、backups、verification、supabase/.temp、data/raw/staging/exports、工具缓存与本机凭据。不能把Git ignore当作Vercel CLI上传过滤证明。部署后回读完整文件树，确认敏感文件为0、工作/原件/备份/数据库数据目录为0；对曾进入源包的活动Credential完成范围核验和必要轮换。不得通过GET读取敏感路径验证；公开路径验证使用不返回内容的安全方法或隔离探针。

##### 13.9 测试与验收合同

| 测试层 | 必测内容 | 通过证据 |
|---|---|---|
| Component | 屏幕结构、状态、键盘、焦点、响应式 | 单测/组件测试 |
| Demo | 六工作面全旅程、交互、保存恢复、退出清理 | Fixture测试、网络拦截、无DB写入 |
| API | 输入校验、输出Schema、错误码、幂等、版本冲突 | Route测试 |
| Data | PK/FK/唯一索引/生命周期/迁移回滚 | Schema检查、迁移测试 |
| RLS/GRANT | 匿名拒绝、跨Owner拒绝、合法Owner通过、角色最小权限 | 数据库集成测试 |
| Agent | ContextEnvelope、确认、事件、Receipt、Checkpoint、恢复 | Runtime集成测试 |
| Cross-surface | HOME→EXP、HOME→WATCH、EXP↔WATCH、Studio→Admin→WATCH、WATCH↔Personal、MoHen全程 | 旅程测试 |
| Production | 部署commit、HTTP响应、配置、资格/权利重验 | CI/Vercel/HTTP证据 |
| Browser | 真实屏幕布局、点击、滚动、焦点和移动端 | 真实浏览器证据 |

浏览器自动化不可用时：
- DOM/CSS、组件树、路由/API、单测、数据库只读检查、HTTP可继续。
- 实际浏览器交互必须标NOT_VERIFIED；不得伪造截图或声称视觉验收通过。
- NOT_VERIFIED不阻断文档施工，但阻断最终视觉体验PASS。


**2026-12-11当前证据状态补充：** GitHub main HEAD为4d1907e3e1c8a3a2bd61ab0efae8167a3b44f561；该HEAD的ci工作流run 48779737652为success。独立工作流“MAB M1 isolated authenticated HTTP acceptance”最近一次run 48680146077在commit 7c301d1496083bfec0f6b0be48b0950047ce1bb1为failure，尚无该工作流在当前HEAD上的新运行记录，必须与ci工作流成功分开表述。当前生产Vercel部署dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM为READY，部署代码commit 7c301d1496083bfec0f6b0be48b0950047ce1bb1；其后main HEAD变化为文档/证据提交，不代表生产代码已部署到4d1907e3。STC-06全平台真实浏览器跨面交互验收、Owner最终签收仍为NOT_VERIFIED/NOT_RUN；既有Personal/Admin局部线上无头浏览器报告不能替代STC-06全平台同一对象旅程验收。


### 5.3 Personal Space共享权限、API与迁移技术合同（继承原§11.7.6—§11.7.8）
##### 11.7.6 RLS / GRANT矩阵与数据库权限边界

**统一原则：** 所有个人域表在Live启用前必须启用RLS并完成正反测试；Owner隔离必须由RESTRICTIVE策略形成不可被其他PERMISSIVE策略OR扩大的边界。RLS与PersonalDataGrant是两道不同边界：RLS防止跨Principal行访问；Grant只允许明确受托处理，不替代源对象权限、ProjectMembership、rights或资格检查。

###### 11.7.6.1 表级目标矩阵

| 表 | RLS目标 | 行策略 | Runtime最小权限 | 禁止项 |
|---|---|---|---|---|
| identity.principals | ENABLE；评估FORCE | 本人只读；身份服务受控创建/更新 | SELECT；Identity服务最小INSERT/UPDATE | 客户端创建/改状态/删除 |
| identity.principal_accounts | ENABLE；评估FORCE | 本人映射只读；映射变更限Identity服务 | SELECT；Identity服务最小写 | 客户端改principal/account关联 |
| personal.personal_data_grants | ENABLE；评估FORCE | 当前mohen_app_runtime仅本人SELECT；写状态须受控Grant函数 | Runtime SELECT；Grant服务受控函数，不授普通Runtime直写 | 客户端直接激活、延长或撤回他人Grant |
| personal.personal_data_grant_events | ENABLE；评估FORCE | 当前mohen_app_runtime仅本人SELECT；无Runtime INSERT Policy | Runtime SELECT；受控服务函数追加 | UPDATE/DELETE/TRUNCATE/普通Runtime INSERT |
| personal.grant_grantee_registry | ENABLE；评估FORCE | 当前Runtime Policy=false；仅Owner/治理服务维护 | 普通Runtime无SELECT/写；受控注册服务最小读写 | 客户端或Agent自注册受托方 |
| personal.grant_purpose_registry | ENABLE；评估FORCE | 当前Runtime Policy=false；仅Owner/治理服务维护 | 普通Runtime无SELECT/写；受控注册服务最小读写 | 客户端或Agent自定义用途/动作 |
| personal.typed_ref_registry | ENABLE；评估FORCE | 当前Runtime Policy=false；仅源模块/治理服务维护 | 普通Runtime无SELECT/写；受控服务读取已批准映射 | 未注册source_type写入个人域 |
| personal.write_receipts | ENABLE；评估FORCE | 当前本人self_all | SELECT/INSERT/UPDATE；按Principal与endpoint幂等 | 跨Owner读取、改写或删除审计回执 |
| personal.personal_saves | ENABLE；评估FORCE | 仅本人行；WITH CHECK保证Principal一致 | SELECT/INSERT/UPDATE | 跨Owner读写、任意source_type |
| personal.personal_collections | ENABLE；评估FORCE | 仅本人行 | SELECT/INSERT/UPDATE | 分享绕过独立接收方授权 |
| personal.personal_collection_items | ENABLE；评估FORCE | Collection与Item同一Principal | SELECT/INSERT/UPDATE | 跨Owner挂接、复制源正文 |
| personal.personal_action_notes | ENABLE；评估FORCE | 仅本人行；默认私有 | SELECT/INSERT/UPDATE | Agent静默保存、无Grant跨域读取 |
| personal.personal_tags | ENABLE；评估FORCE | 仅本人行 | SELECT/INSERT/UPDATE | 跨Owner复用Tag |
| personal.personal_tag_assignments | ENABLE；评估FORCE | Tag与目标对象同属Principal | SELECT/INSERT/UPDATE | 跨Owner标记、无效target_type |
| public.watch_sessions | 当前真实状态按§W-03核验；目标ENABLE | ATTRIBUTED仅Owner；LEGACY普通Runtime不可见 | API-081受控SELECT/INSERT/UPDATE | anon、跨Owner、LEGACY恢复、硬删除 |
| public.watch_sessions_legacy_quarantine | ENABLE并限制角色 | 仅迁移/审计角色读取；普通Runtime零访问 | 迁移/审计最小SELECT | 普通API/用户/Agent读取或写入 |

FORCE ROW LEVEL SECURITY须逐表核验表Owner、SECURITY DEFINER函数和维护路径后决定，不能把FORCE当作角色设计替代品。策略必须同时覆盖USING与WITH CHECK。Owner条件应通过可信Session→Account→Principal映射获得；若现有helper只返回Account user_id，必须再验证映射，不得直接当Principal。

###### 11.7.6.2 角色授权矩阵

| 角色 | 允许 | 禁止 |
|---|---|---|
| anon | 无个人域访问 | 任何Principal、Grant、Save、Collection、Note、Tag、WatchSession读取 |
| authenticated | 通过受控API/RPC访问当前Principal能力 | 无边界表级CRUD、提交或覆盖Owner |
| Personal Runtime | 非BYPASSRLS、最小SELECT/INSERT/UPDATE；每次仍执行业务授权 | BYPASSRLS、跨Owner默认访问、直接改Grant语义 |
| Identity service | 创建/维护Principal及Account映射 | 改ProjectMembership、治理身份、知识资格 |
| Grant service | 用户确认后的激活、暂停、撤回、到期投影和审计 | 代用户同意、授予Project/Gate/Provider权限 |
| Migration/Audit role | 经独立授权的迁移、核对、备份和隔离审计 | 普通请求、推断孤儿归属 |
| postgres / service_role | 仅受控运维、迁移、备份 | 普通API请求身份或临时绕过RLS |

**关键运行约束：** Supabase service_role/postgres具备BYPASSRLS，不得作为普通用户请求身份。优先由携带已验证用户JWT的受控服务路径执行，使RLS能看到真实身份；如架构必须使用服务端专用角色，必须证明该角色NOLOGIN/NOBYPASSRLS、身份上下文不可由客户端伪造且策略实际生效。不能证明时Live保持HOLD，不得以service_role绕过修补。

依据：SECURITY_ACCESS_CONTRACT.md §1—§2、§7、§12.2—§12.5；B3 §13.5；PERSISTENCE_BINDING_CONTRACT.md §6.5。

---


##### 11.7.7 API契约与冲突语义（2026-12-11当前路由与目标差距）

**总原则：** 已存在G1—G3真实API优先KEEP/ADAPT；不得把旧的统一目标路径误认为当前实现，也不得为追求接口整齐而重建现有路由。Owner始终由可信服务端Session→Account→Principal派生；客户端提交principal_id/owner_user_id一律拒绝。Personal API使用private,no-store响应。

###### 11.7.7.1 当前真实Route清单

| 当前Route | 方法 | 当前行为/状态 | 不得误判 |
|---|---|---|---|
| /api/personal/principal | GET | 调用ensure_current_principal，返回principal_id、principal_status、link_status | 不接受客户端Principal/Owner；不是完整Membership授权 |
| /api/personal/grants | GET/POST | 列表；POST创建REQUESTED申请并校验grantee/purpose/scope/actions注册表 | 当前注册表0行，申请默认被拒；不是ACTIVE Grant |
| /api/personal/grants/{grantId}/approve | POST | 当前固定返回503 GRANT_ACTIVATION_HOLD | Route存在不等于激活能力已开放；代码注释仍引用旧PLAN V1.72 |
| /api/personal/grants/{grantId}/revoke | POST | 需要reason与expected_version，调用Grant Repository撤回 | 当前Grant 0行，无真实撤回样本 |
| /api/personal/grants/{grantId}/events | GET | 本人读取最小事件 | 当前事件表0行 |
| /api/personal/saves | GET/POST | 列表/创建；POST接受source_ref、relation_type、label_snapshot、幂等键 | 当前typed_ref_registry仅work_revision |
| /api/personal/saves/{saveId} | PATCH/DELETE | CAS更新/软删除，要求expected_version | 不存在GET单对象Route |
| /api/personal/collections | GET/POST | 列表/创建title、description | 创建Route当前不声明Idempotency-Key |
| /api/personal/collections/{collectionId} | PATCH/DELETE | CAS更新/软删除 | 不存在GET单对象Route |
| /api/personal/collections/{collectionId}/items | GET/POST/DELETE | 列表/加入/移除；加入接受source_ref、position_key、幂等键 | 跨类型集合仍受Owner签认和registry限制 |
| /api/personal/action-notes | GET/POST | 创建接受target_ref、note_body、note_title、note_status、幂等键 | Agent不得静默写入 |
| /api/personal/action-notes/{noteId} | PATCH/DELETE | CAS修改/删除 | 不存在GET单对象Route |
| /api/personal/tags | GET/POST | 列表/创建 | Tag颜色仅UI Token白名单 |
| /api/personal/tags/{tagId} | PATCH/DELETE | CAS修改/删除 | 不存在GET单对象Route |
| /api/personal/tag-assignments | PUT/DELETE | 创建/解除Tag关联 | 目标仅SAVE/COLLECTION/ACTION_NOTE |
| /api/personal/access | GET/POST | 当前账户访问/邀请请求及接受 | 不等同PersonalDataGrant或ProjectMembership已激活 |

**当前G3写入语义：** Repository由identity.ensure_current_principal()派生Principal；Save/CollectionItem/Note等使用typed ref、Owner作用域和CAS；write_receipts用于endpoint+idempotency_key+request_digest回放校验；成功响应带COMMITTED receipt。Collection创建当前不声明幂等键；Tag/Assignment写入必须遵循各自Repository方法，不得把所有写Route统一假定为同一幂等合同。

###### 11.7.7.2 当前真实Schema与API的关键对应

- identity.principals、identity.principal_accounts：字段与G1目标字段表一致；principal_accounts.account_user_id FK指向public.users(user_id) ON DELETE RESTRICT。
- personal.personal_data_grants：实际字段含grant_id、principal_id、grantee_type/ref、scope_mode、data_scope、purpose_code、allowed_actions、consent_basis、status、issued_by_*、issued_at/expires_at、revoked_at/reason、policy_version、grant_version、supersedes_grant_id、audit_ref、created_at/updated_at；约束强制scope结构、状态、有效期、动作白名单和撤回字段。
- personal.personal_saves、personal_collections、personal_collection_items、personal_action_notes、personal_tags、personal_tag_assignments：物理字段与§11.7.4表定义基本一致；CollectionItem与Collection、TagAssignment与Tag均有复合Owner外键，防止跨Principal挂接。
- personal.typed_ref_registry当前仅启用work_revision；知识资产Revision等其他source_type未注册。
- personal.write_receipts当前12行；personal_data_grants/grant_events/grantee_registry/purpose_registry当前均0行。

###### 11.7.7.3 仍未实现或保持HOLD的操作

- GET /api/personal/space、GET/POST/PATCH /api/personal/records不是当前Route，不得新建通用Personal API。
- Grant approve Route当前返回GRANT_ACTIVATION_HOLD；默认期限/授权粒度尚待Owner签认；grantee/purpose registry为空；无suspend Route；不得以路由存在宣称Grant生命周期闭环。
- 兴趣脉络、继续体验、我的旅程、Agent候选、个人数据导出/删除尚无对应Live领域服务/完整API。
- Knowledge Asset Revision尚未进入typed_ref_registry；不得通过前端枚举放开。
- WATCH Resume必须复用/api/watch/sessions，但该Route与当前生产public.watch_sessions Schema不匹配；按§11.7.5及§13.4—§13.5的STC-05/安全HOLD处理。

###### 11.7.7.4 冲突语义与验收

- Owner覆盖：principal_id/owner_user_id出现在请求体即403 PRINCIPAL_MISMATCH；Owner只来自可信Session。
- TypedRef缺字段/未注册/Revision不合法：422 TYPED_REF_INVALID或SOURCE_REVISION_INVALID；不得猜测最新版本。
- 幂等：相同Principal+endpoint+idempotency_key+规范化request_digest回放同一receipt；同Key不同请求体409 IDEMPOTENCY_KEY_REUSED。
- CAS：expected_version缺失/冲突返回409 VERSION_CONFLICT；不得Last-Write-Wins。
- Grant缺失、注册表未命中、非ACTIVE、过期、撤回、暂停、用途/范围/动作不匹配一律DENY；REQUESTED无读取能力；approve仍HOLD。
- 源Revision失效或当前权限/rights/资格变化时保留个人关系但阻断内容读取/恢复；不得静默切换新Revision。
- 私有API响应Cache-Control: private, no-store；未知提交结果先查write_receipts，不盲目重复副作用。

依据：当前main Personal Route与Repository；SECURITY_ACCESS_CONTRACT.md §12.1—§12.5；API_TOOL_CONTRACT.md §10.1/§10.6；PERSISTENCE_BINDING_CONTRACT.md §6.1/§6.4。

##### 11.7.8 迁移顺序、可重入性与回滚

**迁移当前状态与后续逻辑顺序（非生产迁移授权）：**

1. 已存在并已按历史Owner授权手工应用到生产、但未登记Supabase migration ledger：20261208120000_personal_01_identity_principal_mapping.sql；生产identity.principals/principal_accounts字段、FK和约束已核实。
2. 已存在并已按历史Owner授权手工应用到生产、但未登记ledger：20261208121000_personal_02_grant_and_audit.sql；生产Grant/Events/GranteeRegistry/PurposeRegistry表与约束已核实，但业务行/注册表当前均0，Grant activation仍HOLD。
3. 已存在并已按历史Owner授权手工应用到生产、但未登记ledger：20261208122000_personal_03_personal_objects.sql；生产Save/Collection/Item/Note/Tag/Assignment/TypedRef/WriteReceipt表和API已存在。
4. WATCH扩展仍为待应用目标：202611020900_kad1_watch_revision_isolation.sql；当前public.watch_sessions仍只有work_id/playhead/updated_at，API-081字段不匹配，两条历史行不得猜测归属。
5. 未来如需Personal Policy进一步收紧，必须先逐表核对当前Policy/GRANT/调用函数并单独授权；不得盲目创建一份新的personal_05_policy_hardening迁移或重放G1—G3。

生产迁移账本当前50条，最新登记20261209140000；上述G1—G3迁移未登记。迁移账本补登记、历史手工应用对账及任何生产DDL均不在本轮授权内。

###### 11.7.8.1 可重入与迁移守卫

- 每份迁移必须有版本登记、前置断言和后置断言；IF NOT EXISTS不得掩盖同名异结构对象。
- DDL前检查Schema、列类型、默认值、约束、索引、函数、触发器、RLS、Policy、GRANT、视图和依赖；任一不一致即STOP并报告。
- 不得把GitHub迁移文件存在解释为生产已应用；必须核对迁移账和真实PG目录。
- 数据迁移前记录行数、主键清单摘要、校验和、备份位置、恢复演练结果；watch_sessions两条历史行前后数量必须相同且可验证。
- 账户映射、Owner、Revision只允许由可信外键/认证关系/源模块证据回填；禁止按email、时间、work_id相似性或猜测规则归属。
- RLS启用与Policy/GRANT收紧须同一受控变更窗口完成，不能出现先授予表权限、稍后补策略的开放窗口。

###### 11.7.8.2 失败与回滚

1. 迁移前备份、Schema快照、GRANT/RLS/Policy快照、行数、索引和依赖对象清单齐备。
2. 扩展阶段只新增表/字段/索引，不切换Live读写；API保持关闭或HOLD。
3. 隔离环境先完成跨Owner、Grant撤回/到期、CAS/幂等、Revision失效和LEGACY隔离负向测试。
4. 任何前置核验失败立即STOP；不删除既有数据，不自动回填历史Owner/Revision。
5. 已有业务写入后不得DROP造成数据丢失；优先关闭新API写入口并保持安全HOLD，采用向前修复或经演练的兼容回滚。
6. 权限失败立即撤销相关Runtime GRANT或关闭服务入口；禁止以service_role绕过RLS作为临时修复。
7. LEGACY_UNATTRIBUTED两行始终保留隔离，不因迁移失败归属任何用户。

###### 11.7.8.3 生产应用前置条件

真实PG只读核验、账户映射核验、typed ref注册表、Grant用途/受托方注册表、Owner语义签认、逐表RLS/GRANT、API兼容调用方盘点、迁移备份与回滚演练、两条孤儿隔离方案及独立生产DB/API/RLS/GRANT授权全部满足后，才可进入生产迁移。此处不解除任何HOLD。

依据：PERSISTENCE_BINDING_CONTRACT.md §6.5；SECURITY_ACCESS_CONTRACT.md §7、§12.5；B3 §13.4—§13.5、§W-02/§W-03/§H-04/§H-05；AGENTS.md执行边界。

---


## 6. Mapping、工程责任与追溯登记

### 6.1 40项Mapping唯一施工图责任与验收登记（继承原§9）
#### 9. 40项Mapping唯一施工图责任与验收登记

本节**取代原V1.0/V1.1 §9摘要表**，是本册唯一40项Mapping索引及逐项施工责任登记。原38项ID全部保留，不拆分、不合并、不重编号；本轮仅新增G-07和X-04以承接B-01/B-02。每项均列明设计来源、适用专业合同、当前工程事实、B2双轴裁决、数据/API/事件/权限边界、依赖、责任角色、验收/回归、失败/恢复/回滚、HOLD/DEFER解除条件和专业授权门。§3为分面施工图正文，§5为统一阻断登记，二者通过原Mapping ID回指本节，不形成第二套Mapping。

##### G-01｜根级统一父壳与一次性全局装配

- **设计来源：** R4共享壳；全局底座V1.1；MHKA-02/05
- **专业合同：** EXPERIENCE、AGENT、H1/H2/H3
- **当前工程事实（2026-12-06 回填，MAB-STC-01-RECTIFY-01）：** 根布局已一次性装配 GlobalNav、GlobalFooter、MobilePrimaryNav、MohenHostProvider/MohenHost 各一次；六工作面页面组件与工作面 CSS 中未发现第二套全局壳实例。屏幕级视觉参数、Token 消费映射与逐项验收见§11.2「G-01/G-03/G-04/G-06 当前工程事实与屏幕级视觉参数」。原“layout只挂GlobalNav与children”是 STC-01 施工前描述，已失效，不得继续作为当前事实引用。
- **B2最终双轴裁决：** `UI_ONLY + ADAPT`
- **施工边界与数据/API/事件/权限：** 只装配一次RootLayout/主内容容器；无业务Schema；路由/Session仅用于呈现，不能推断权限。
- **依赖与责任角色：** 前端共享壳负责现有根装配，G-02/G-03/G-04/G-06共同验收，不互为开工条件。
- **验收与回归：** 六工作面共享壳无重复Nav/Footer/Host；匿名/登录状态分离；R-01/R-13。
- **失败、恢复与回滚：** Session/组件失败回退安全匿名壳；恢复重新读取Session；回滚只回退根布局，不触碰业务真源。
- **HOLD/DEFER及解除条件：** H-16真实浏览器/辅助技术仍NOT_RUN。
- **专业授权门：** G-01只装配根壳，Runtime由G-04/G-05按§13.6.1接入，权限动作归安全专业。

##### G-02｜HOME六视角、27项数据身份与L5/G5合法读模型

- **设计来源：** R4 HOME；HOME V1.1 §9.1—9.6；MHKA-02 §13.3/03
- **专业合同：** KALC、API、PERSISTENCE、SECURITY、EXPERIENCE
- **当前工程事实（2026-12-20 main静态源码核验；未查询生产数据库）：** G5 visual_stage只读摘要链和六专题topicKey已存在；HOME Feed按专题读取摘要，但缺逐项artifact_revision/TypedRef/source/evidence/rights/present_connections映射，前端Live卡片仍为空。生产G5当前数量和覆盖不在本包重查；27项仅为Demo Fixture，不构成生产映射分母。
- **B2最终双轴裁决：** `ADAPT_EXTEND + ADAPT`
- **施工边界与数据/API/事件/权限：** KEEP六类L5/Repository/G5 Reader；适配六视角和27项typed ref、revision、source/evidence、认识状态、G5 visual_stage、purpose/consumer/scope/rights；不造27张表、不复制L5。
- **依赖与责任角色：** HOME/ReadModel/G5/API/Persistence Owner；依赖合法读模型和主题隔离。
- **验收与回归：** 六视角topicKey映射与隔离；27项Demo Fixture完整性及Live隔离；Live逐卡真实TypedRef@revision、来源/证据、G5/rights与用途/范围/消费者；撤权/失效/错主题负测；R-02/R-03。不得要求27项Fixture与生产对象一一匹配。
- **失败、恢复与回滚：** 缺数据/资格显示空态或UNKNOWN；恢复重读真源；回滚仅撤HOME适配，不改L5/G5。
- **HOLD/DEFER及解除条件：** HOME读模型/G5映射未证；D-02语义推荐DEFER。
- **专业授权门：** 本轮不改API/读模型/DB/G5；后续须对应专业Owner授权。

##### G-03｜全局桌面/移动导航、账户入口与页尾

- **设计来源：** R4共享壳；全局底座V1.1；Owner批准回执；MHKA-02 §13.1
- **专业合同：** SECURITY、API、H1/H2/H3、EXPERIENCE
- **当前工程事实（2026-12-06 回填，MAB-STC-01-RECTIFY-01）：** GlobalNav、GlobalFooter、MobilePrimaryNav 均由根布局装配；`/api/session/me` 仅用于身份展示。Header 与 Footer 的屏幕级参数、移动五入口计数口径及必要公开入口承载方式见§11.2 回填表。原“MobilePrimaryNav/GlobalFooter未证完整装配”是 STC-01 施工前描述，已失效。
- **B2最终双轴裁决：** `UI_ONLY + ADD`
- **施工边界与数据/API/事件/权限：** 桌面HOME/EXP/Studio/WATCH，Admin经账户/工作身份/授权入口；移动五项HOME/EXP/Studio/WATCH/Personal Space；无业务Schema。
- **依赖与责任角色：** 前端共享壳Owner；依赖G-01/G-06/AUTH-01。
- **验收与回归：** 五项移动导航顺序/状态、Admin不占普通用户底栏、Personal Space账户入口；多视口/键盘/读屏R-01/R-13。
- **失败、恢复与回滚：** Session未知不伪造Owner；失败回退安全导航；回滚仅回退呈现。
- **HOLD/DEFER及解除条件：** 五项导航已由Owner批准，旧五/六入口HOLD快照被正式裁决取代；H-16未运行。
- **专业授权门：** 只允许未来UI批次；不得改角色/Grant/RLS。

##### G-04｜唯一全局MohenHost

- **设计来源：** R4唯一全局墨痕；全局底座V1.1；MHKA-04
- **专业合同：** AGENT、EXPERIENCE、AGENT_PRO、SECURITY
- **当前工程事实（2026-12-06 回填，MAB-STC-01-RECTIFY-01）：** 根 layout 已有唯一全局 Host（Mark/Hint/Panel、Demo 运行底座、Docked/Overlay 双呈现、面板宽度可调 320—520px）；真实 Runtime 事件链仍未接通，Live 面板只呈现用户可理解的白话离线态，保留输入并明示未发送/未执行，不显示 RUNNING/COMPLETED。原“根layout无唯一全局Host”是 STC-01 施工前描述，已失效。
- **B2最终双轴裁决：** `NEW_ENGINEERING + ADD`
- **施工边界与数据/API/事件/权限：** 保留唯一Host和Mark/Hint/Panel，按§13.6.1接最小合法情境，不直接读个人全域数据。
- **依赖与责任角色：** Global Experience/Agent Runtime依托G-01、AUTH-01，G-04与G-05按同一任务联合实现和验证，无互为完工前置。
- **验收与回归：** 六路由最多一个Host；切换不丢任务；匿名/跨Owner/撤权拒绝；R-01/R-02/R-05/R-13。
- **失败、恢复与回滚：** Runtime失败保留静态入口；撤权清除受影响上下文；回滚关闭Host接线，不影响主工作面。
- **解除条件：** H-07/H-11按§13.6.1实测；不可用时降级不代替正向结果。
- **专业授权门：** 按§13.6.1及工作协议§6；不得以旧P1-02/E-04待授权表述替代当前核验。

##### G-05｜ContextEnvelope、TaskReceipt、ExecutionReceipt与Checkpoint

- **设计来源：** R4全局协作；全局底座V1.1；MHKA-04/05
- **专业合同：** EXPERIENCE、AGENT、AGENT_PRO、API、PERSISTENCE
- **当前工程事实：** 前端ContextEnvelopeV1、TaskReceipt、ExecutionReceiptRef、CheckpointRef类型及唯一Host UI、六工作面Adapter声明已存在；但Host Live Runtime、真实任务/事件/Receipt回传及完整跨面接线未完成。类型/声明存在不等于Runtime接通。
- **B2最终双轴裁决：** `NEW_ENGINEERING + ADD`
- **施工边界与数据/API/事件/权限：** 责任归属按§2.4与§13.1执行；本Mapping只负责把唯一权威合同转译为施工字段、验收和依赖，不复制ContextEnvelope定义。
- **依赖与责任角色：** Agent Runtime/Global Experience依托AUTH-01和既有M5接口，与G-04联合实施。
- **验收与回归：** 层级/Owner唯一；幂等、精确Revision、撤权、恢复和Receipt可追溯；R-02/R-04/R-05/R-13。
- **失败、恢复与回滚：** stale/malformed/forbidden失败关闭；恢复重读真源；回滚不复活旧租约/授权。
- **解除条件：** 按§13.6.1核对同一任务的真实事件、回执、检查点与恢复。
- **专业授权门：** 按§13.6.1适配现有接口，不另建任务库或Receipt表。

##### G-06｜Token、共享原语与可访问性

- **设计来源：** R4视觉基线；全局底座V1.1
- **专业合同：** H1/H2/H3、EXPERIENCE
- **当前工程事实（2026-12-06 回填，MAB-STC-01-RECTIFY-01）：** five-ui.css 的 Token 值与体验合同§1.3 一致；全局壳组件已按正式 Token 消费（Header 浅纸暖白底、品牌 teal-700、激活态 teal-100 浅底深青字）；全局类名的局部覆盖只存在于 five-ui.css，工作面 CSS 未重定义全局类名。键盘焦点、读屏与减少动态的真实辅助技术验证仍为 NOT_RUN（H-16）。
- **B2最终双轴裁决：** `UI_ONLY + ADAPT`
- **施工边界与数据/API/事件/权限：** KEEP可用视觉资产；ADAPT共享Token/Button/Input/Focus/Loading/Empty/Error/ReducedMotion；不全盘替换工作面CSS。
- **依赖与责任角色：** 前端设计系统依托G-01现有壳，与G-03联合适配。
- **验收与回归：** 对比度、键盘、焦点、读屏、触屏命中、320—1440视口、reduced-motion；R-01—R-13。
- **失败、恢复与回滚：** 组件失败保留可读内容；恢复共享Token；回滚局部样式。
- **HOLD/DEFER及解除条件：** H-16 NOT_RUN。
- **专业授权门：** 只限获授权UI批次；不涉及业务权限/数据。

##### G-07｜GlobalSearch与NotificationCenter（B-01）

- **设计来源：** PDW全局底座B-01；MHKA-02下位体验合同§10。
- **专业合同：** API_TOOL_CONTRACT §11、SECURITY_ACCESS_CONTRACT §13、PERSISTENCE_BINDING_CONTRACT §7、EXPERIENCE_CONTRACT §10。
- **当前工程事实：** H1已实现通知Repository、API-022 GET/PATCH、Receipt事件触发器及GlobalNav通知入口；H2以两个真实注册账户在隔离PG17/Next.js/Chromium中验证本人隔离、双向跨用户拒绝、幂等、已读生命周期、账户切换和失效账户拒绝。代码落点：`packages/data-access/src/notification-repository.mjs`、`apps/web/app/api/notifications/route.ts`、`apps/web/app/components/GlobalNav.tsx`。
- **B2最终双轴裁决：** `ADAPT_EXTEND + ADAPT`。
- **施工边界与数据/API/事件/权限：** KEEP API-031公开G5检索链；打开结果时重新核验PublishedPointer/WorkRevision/G5/rights。通知事件由`studio.execution_receipts` INSERT触发，收件人从有效委托请求者解析；事件键唯一；API/Repository按可信Session Principal限定本人，数据库RLS/GRANT作为第二道约束。通知已读回执不代表授权或治理决定。
- **依赖与责任角色：** Global Experience/Frontend、API、Identity/Security、Persistence Owner；依赖G-01/G-03/AUTH-01。
- **验收与回归：** H2报告§4—§6及`tests/e2e/h1-notifications-spatial.spec.ts`；主CI 47089622097、隔离PG17 47089622216、HTTP/Chromium 47089622117均有PASS证据。搜索结果对象/修订、键盘焦点和可访问性按原Mapping验收；不把H-17关闭扩大到其他通知类型或API-031权限。
- **HOLD/DEFER及解除条件：** H-17 PASS/CLOSED；证据只覆盖通知本人隔离与生命周期专项，不代表全平台UI/搜索回归已运行。
- **专业授权门：** H1/H2已授权的通知Repository/API/Schema/RLS/Policy/GRANT范围已实施并验证；不得扩大到其他通知类型、无关Schema/权限或生产数据回填。

##### H-01｜HOME发现舞台与六视角策展Feed

- **设计来源：** R4 HOME；HOME V1.1 §2/§9.1—9.4
- **专业合同：** MHKA-02/03、KALC、API、PERSISTENCE
- **当前工程事实（2026-12-20 main静态源码核验）：** 六个主题视角、连续横向轨道及CARD_PATTERN视觉多尺度和Demo舞台已存在；Live服务端摘要读取已接入G5 visual_stage，但逐卡TypedRef/Revision/来源/证据/资格/权利投影未形成，前端仍显式清空Live卡片；地图/时间/关系知识视图、语义层级、候选推荐和地理附近服务均未实现。生产G5/空间内容数量未重新查询。
- **B2最终双轴裁决：** `ADAPT_EXTEND + REPLACE`
- **施工边界与数据/API/事件/权限：** 仅局部替换门户主体为发现舞台；内容必须来自G-02合法读模型；不替换根壳、不新建内容真源。
- **依赖与责任角色：** HOME Owner；依赖G-01/G-02/G-03/G-06及G5。
- **验收与回归：** 六视角、策展内容、对象身份、来源/修订/资格可追溯；R-02/R-03。
- **失败、恢复与回滚：** 无资格/无数据安全空态；恢复重读读模型；回滚仅恢复旧HOME主体。
- **HOLD/DEFER及解除条件：** G-02数据/G5缺口未证；D-02推荐DEFER。
- **专业授权门：** 仅UI与读模型适配；任何API/G5/DB改动另授权。

##### H-02｜漫游控制、对象身份与EXP返回锚点

- **设计来源：** R4 HOME；HOME V1.1 §9.3—9.6
- **专业合同：** EXPERIENCE、API、AGENT、PERSISTENCE
- **当前工程事实（2026-12-20 main静态源码核验）：** 自动流动/暂停/聚焦/返回锚点和六主题切换已存在；多视图、语义层级和真实关系线索未实现；附近浮层仅映射Demo connections，未接位置/空间证据服务；没有推荐或个人兴趣读取链。
- **B2最终双轴裁决：** `ADAPT_EXTEND + ADAPT`
- **施工边界与数据/API/事件/权限：** 适配连续横向策展卡片、自动流动/暂停、聚焦、附近线索；每卡typed ref+revision；ReturnAnchor只定位不授权。
- **依赖与责任角色：** HOME/EXP Owner；依赖H-01/G-05。
- **验收与回归：** 暂停/恢复、键盘控制、焦点稳定、HOME→EXP→HOME对象/焦点恢复并重验权；R-02/R-04。
- **失败、恢复与回滚：** 内容失效时不恢复旧卡片；重读当前Revision；回滚漫游UI不改源对象。
- **HOLD/DEFER及解除条件：** D-02语义推荐DEFER；G-05/H-11按§13.6.1补接后验证。
- **专业授权门：** 不新增个人行为/持久化；跨面服务另授权。

##### X-01｜EXP舞台与逐边证据/时空/关系表达

- **设计来源：** R4 EXP；EXP V1.1 §9.1—9.7；PDW03-H13
- **专业合同：** EXPERIENCE、KALC、SECURITY、API、PERSISTENCE
- **当前工程事实：** Explore/Workbench/关系摘要存在；relation detail 423；逐边Evidence/端点/Revision/provenance校验未证。
- **B2最终双轴裁决：** `ADAPT_EXTEND + ADAPT`
- **施工边界与数据/API/事件/权限：** 每边source_id/evidence_id、两端typed refs与revision、relation_type/方向、provenance owner、认识/冲突状态、资格/权利快照；缺项UNKNOWN。
- **依赖与责任角色：** EXP/Knowledge Owner；依赖X-02/G5/来源权利。
- **验收与回归：** 逐边正反校验；错误端点、无Evidence、revision错配、撤权、跨Owner拒绝；R-04/R-05。
- **失败、恢复与回滚：** 证据缺失UNKNOWN；恢复重读Source/Evidence；回滚关系展示，不改知识真源。
- **HOLD/DEFER及解除条件：** PDW03-H13未验证；D-02 DEFER；423 fail-closed继续。
- **专业授权门：** 不改Route/API/Schema/RLS；需EXP/Knowledge/Security授权。

##### X-02｜Candidate/Focus/Claim/Source/Trail/Branch/Transition/Checkpoint

- **设计来源：** R4 EXP；EXP V1.1 §9.4—9.6；PDW03-H13
- **专业合同：** EXPERIENCE、API、PERSISTENCE、SECURITY、AGENT_PRO
- **当前工程事实：** EXP Session部分存在；八对象完整持久服务未证明；关系逐边校验未实现。
- **B2最终双轴裁决：** `NEW_ENGINEERING + ADD`
- **施工边界与数据/API/事件/权限：** 按Experience合同定义八对象/事件；Transition追加写/idempotency/expected_version；Candidate须用户确认；EvidenceContext只引用证据，不复制原件。
- **依赖与责任角色：** EXP/Experience/API/Persistence/Agent Owner；依赖X-01/G-05。
- **验收与回归：** 候选确认/拒绝、UNKNOWN、分支回退、幂等、并发、Checkpoint恢复、PDW03-H13逐边负测；23项规格。
- **失败、恢复与回滚：** 来源失败保留已确认状态；过期Checkpoint/撤权失败关闭；回滚新增服务，保留追加审计。
- **HOLD/DEFER及解除条件：** H-12 HOLD；D-03复杂自动导演DEFER。
- **专业授权门：** 不新增Schema/Runtime/API；需各专业Owner授权。

##### X-03｜EXP私有会话Owner-only与Operator Grant

- **设计来源：** R4 EXP；EXP V1.1；PS V1.1 §3
- **专业合同：** SECURITY、EXPERIENCE、API、PERSISTENCE
- **当前工程事实（2026-12-20 main/PG只读复核）：** 通用canAccess有Operator分支，但ExploreSession现有Route均显式Owner-only；public.explore_sessions RLS开启但无policy，mohen_app_runtime无表权限，service_role/postgres绕过RLS；DATABASE_URL部署角色未核实，数据库层Owner隔离未证明。H-10继续HOLD。详见§11.4.7当前main/PG复核。
- **B2最终双轴裁决：** `HOLD + ADAPT`
- **施工边界与数据/API/事件/权限：** 默认Owner-only；Operator例外具名、对象/用途/动作/期限限定且可撤回；个人数据按PersonalDataGrant唯一语义。
- **依赖与责任角色：** Identity/Security/EXP Owner；依赖H-10与真实RLS。
- **验收与回归：** Owner允许；匿名/他人/无Grant/过期/撤回均拒绝；审计可追溯。
- **失败、恢复与回滚：** 授权查询异常DENY；撤权立即阻断；回滚不恢复跨Owner权限。
- **HOLD/DEFER及解除条件：** H-10 HOLD。
- **专业授权门：** 不改helper/RLS/Grant/Session；需Security/EXP授权。

##### X-04｜EXP历史空间证据S1—S5（B-02）

- **Mapping/最终裁决：** X-04；`NEW_ENGINEERING + ADD`；本轮新增Mapping。
- **设计来源：** PDW EXP规范V1.2 §9.8；现行MHKA-02下位体验合同§4.4；MHKA-03 §12。
- **专业合同：** DATA_CONTRACT §7、API_TOOL_CONTRACT §11.4、PERSISTENCE_BINDING_CONTRACT §7.1、SECURITY_ACCESS_CONTRACT §13.3；S1—S5为呈现规则，不新增五类物理对象或五张表。
- **当前工程事实与落点（2026-12-20 main/PG只读复核）：** API-018路由已执行Session校验并读取受控空间证据；Repository把文字位置、空间关系、几何主张分开表达，统一geometryRenderable=false，缺失字段/来源版本/权利/资格如实标记。Live Workbench已调用API-018并消费spatialEvidence，但未传topic且未向面板传入visuals（WP-G5-01已记录topic接线问题）；当前无S5原图呈现。生产历史主张0、关联0、空间适用证据0，PostGIS未安装；H1/H2受控函数和权限边界已在当前数据库复核。
- **目标行为：** 在既有EXP空间观察舞台内按证据支持程度选择S1全局配准、S2局部配准、S3锚点关联、S4解释性空间重建、S5原图叙事；五者是同一SpatialSurface呈现子型，不新增导航、工作面、Agent或知识真源。
- **B3基础施工范围（当前main已实现的安全基础体验）：** Live ExploreWorkbench已调用经Session认证的GET /api/explore/spatial并消费spatialEvidence；当前topic未传、visuals=[]，S5原图叙事尚无Live呈现证据，topic缺口沿WP-G5-01既有依据处理。保留loading/NO_SPATIAL_CLAIMS/CLAIMS_PRESENT_UNVERIFIED/401/503诚实状态；未验证几何geometryRenderable=false，不渲染地图几何、不推算坐标、不套合。该安全基础体验不依赖PostGIS；本包不新增施工任务。
- **S1—S5启用门：** S1仅在全幅控制依据、坐标参考、方法版本、有效范围及精度/误差资料齐备并经专业验证后开放；S2仅在局部控制依据和有效窗口齐备时开放，不得外推；S3仅在锚点身份、来源及明确关联关系可追溯时开放，不伪装坐标变换；S4仅在真实方法、时间范围、解释性证据及不确定性披露齐备时开放；S5仅在原图材料来源、版本、原始定位及对应展示/使用权利核验通过时开放，保持原图空间，不要求现代坐标。当前数据不足时各子型保持不可用/条件性，不得用Fixture作为生产开放依据。
- **数据/API/事件/权限：** 按DATA_CONTRACT §7逻辑语义读取claim/source@revision/claim_kind/method@version/valid_extent/control_basis/spatial_reference/accuracy_uncertainty/temporal_scope/epistemic_status/rights/qualification refs；应用角色只能EXECUTE受控只读函数，不能直接读取关联表。现有返回字段/缺失标记不足以支撑的物理语义，不由开发平台猜测或补字段。
- **依赖与责任角色：** EXP/Knowledge/Data/API/Persistence/Security Owner；真实来源、数据填充与审核责任由Data/Knowledge/EXP专业Owner明确；几何方法、坐标参考、有效范围、精度和验证责任由MHKA-03/05及空间数据专业Owner明确。
- **验收与回归：** H2隔离Fixture历史验证了认证API空数据NO_SPATIAL_CLAIMS、supports/contradicts/contextualizes关系、缺版本/来源URI/空间适用性/权利/精度/时间/不确定性降级、文字位置不转坐标、几何不可渲染、topic无匹配统计归零及应用角色不能直接读取关联表。当前main Live UI接线代码存在，但本次未运行完整UI E2E；H2历史测试不构成生产空间正向PASS。生产真实数据正向验收仍BLOCKED，不得伪称通过。
- **HOLD/DEFER及解除条件：** H-18保持`PARTIAL / BLOCKED_REAL_DATA`，但仅阻断依赖真实空间数据、几何/配准方法及生产正向证据的高级能力启用，不阻断上述安全基础体验施工图准出。解除H-18须具备真实来源/版本/定位/权利、主张—证据关联、空间适用性、方法/有效范围/控制依据/坐标参考/精度与不确定性，并完成生产数据正向验证；PostGIS/几何验证/地图投影另行专业评估。
- **专业授权门：** 不补造坐标、控制点、精度、历史边界或来源权利；不强制套合；不安装PostGIS、不新增GIS服务/Schema/字段/写入入口、不回填生产数据。任何高级能力实现须另有专业合同明确和Owner独立授权。

##### S-01｜Studio五阶段用户旅程与U0—U4决策关口

- **设计来源：** R4 Studio；Studio V1.1 §9.1
- **专业合同：** H1/H2/H3、KALC、EXPERIENCE
- **当前工程事实：** Studio工作台存在；四阶段组与五步旅程/U0—U4未完全等价。
- **B2最终双轴裁决：** `UI_ONLY + REPLACE`
- **施工边界与数据/API/事件/权限：** 仅局部替换Studio阶段呈现为委托/研究/认识/创作/交付；保留既有工作区与业务服务。
- **依赖与责任角色：** Studio Owner/前端；依赖S-02/S-03/S-04。
- **验收与回归：** 五阶段入口/状态、U0—U4 Creator人工决定、HOLD/UNKNOWN保护；R-06/R-07。
- **失败、恢复与回滚：** 阶段阻断显示原因；恢复重读服务状态；回滚只恢复局部UI。
- **HOLD/DEFER及解除条件：** H-08相关编辑/恢复链保持HOLD。
- **专业授权门：** 不改生产阶段/DLG/API；仅授权UI批次。

##### S-02｜Project/Owner/Membership

- **设计来源：** R4 Studio；Studio V1.1 §2/§9.1
- **专业合同：** SECURITY、API、PERSISTENCE、KALC
- **当前工程事实：** Project/Session/Owner部分存在；ACTIVE Membership及子对象作用域不完整，相关表RLS关闭。
- **B2最终双轴裁决：** `ADAPT_EXTEND + ADAPT`
- **施工边界与数据/API/事件/权限：** 复用Project/Session；Membership/ProjectRole须服务端真源；不接受客户端project_id或roles自报。
- **依赖与责任角色：** Studio/Identity/DB Owner；依赖AUTH-01/AUTH-02。
- **验收与回归：** 无Membership拒绝；Owner/Project隔离、禁用/过期/撤权负测；R-06/R-11。
- **失败、恢复与回滚：** Session/DB失败默认拒绝；恢复重新核成员；回滚仅回退适配层。
- **HOLD/DEFER及解除条件：** H-02/H-09 HOLD。
- **专业授权门：** 不新增字段/策略/权限；需Identity/DB授权。

##### S-03｜唯一D/L/G生产链、Runner/Registry与13类资产

- **设计来源：** R4 Studio；Studio V1.1 §9.2；MHKA-03/05
- **专业合同：** KALC、PERSISTENCE、API、SECURITY
- **原调查快照（当前状态见CAPABILITY_STATUS §1、§3和H-09）：** D/L/G与发布资格代码存在；10张业务表RLS关闭；真实同一作品链未验证。
- **B2最终双轴裁决：** `ADAPT_EXTEND + KEEP`
- **施工边界与数据/API/事件/权限：** KEEP唯一D00—D05/L0—L5/G0—G5、Runner/Registry、13类资产、WorkRevision/CAS/PublishedPointer；不得建第二链。
- **依赖与责任角色：** M5生产链Owner、Studio/DB/Security Owner；依赖H-01/H-06/H-09。
- **验收与回归：** 同一真实作品资格、资产Revision、CAS、Gate独立性、Owner/Project隔离；R-06—R-10。
- **失败、恢复与回滚：** Gate/权限失败关闭；恢复只续合法Revision；回滚不覆盖不可变资产/审计。
- **HOLD/DEFER及解除条件：** H-01/H-06/H-09 HOLD。
- **专业授权门：** 本轮不改D/L/G、Gate、Registry、Runner或RLS。

##### S-04｜DirectorPlan、研究Snapshot、WorkRevision、CAS与恢复

- **设计来源：** R4 Studio；Studio V1.1 §9.3
- **专业合同：** KALC、PERSISTENCE、API、AGENT_PRO
- **当前工程事实：** DirectorPlan/WorkRevision部分存在；studio.work_revisions RLS关闭；CAS/恢复未运行。
- **B2最终双轴裁决：** `ADAPT_EXTEND + ADAPT`
- **施工边界与数据/API/事件/权限：** 适配同一Project/Root/DirectorPlan/WorkRevision；版本不可变；CAS/幂等和Checkpoint依合同。
- **依赖与责任角色：** Studio/M5/Persistence Owner；依赖S-02/S-03/H-02/H-06/H-08/H-09。
- **验收与回归：** 保存/比较/fork/恢复/Revision一致性与权限负测；R-06—R-10。
- **失败、恢复与回滚：** CAS冲突拒绝覆盖；恢复重验Revision/rights；回滚恢复合法旧路由而非覆盖资产。
- **HOLD/DEFER及解除条件：** H-02/H-06/H-08/H-09 HOLD。
- **专业授权门：** 不改DB/Schema/CAS/API；需M5/Persistence授权。

##### A-01｜Admin八工作区/四队列导航组织

- **设计来源：** R4 Admin；Admin V1.1 §9.1—9.3
- **专业合同：** API、SECURITY、KALC、PERSISTENCE
- **当前工程事实：** AdminWorkbench存在；现有九项导航与八工作区/四主队列未等价。
- **B2最终双轴裁决：** `UI_ONLY + REPLACE`
- **施工边界与数据/API/事件/权限：** 只替换局部导航组织；旧入口功能必须映射或保留兼容；四队列为唯一主队列。
- **依赖与责任角色：** Admin Owner/前端；依赖A-02/A-03/A-04。
- **验收与回归：** 八工作区/四队列对象覆盖；旧功能不丢；角色不匹配服务端拒绝；R-11/R-12。
- **失败、恢复与回滚：** 映射不明保留兼容入口；回滚局部导航，不删业务服务。
- **HOLD/DEFER及解除条件：** H-16 NOT_RUN；A-02/H-13治理对象未实现。
- **专业授权门：** 仅UI呈现；不改治理权限/服务。

##### A-02｜GovernanceTask/QualityReport/ImpactAssessment/Audit索引

- **设计来源：** R4 Admin；Admin V1.1 §9.4—9.5
- **专业合同：** API §10.5、SECURITY §12.3、KALC §20、PERSISTENCE §6.3
- **当前工程事实：** 治理Route分散；统一治理聚合对象服务未证；出版表RLS关闭。
- **B2最终双轴裁决：** `NEW_ENGINEERING + ADD`
- **施工边界与数据/API/事件/权限：** ADD聚合/索引投影；保留ReviewerDecision、适用OwnerReleaseConfirmation、AssetReviewDecision、Gate和原始AuditEvent真源。
- **依赖与责任角色：** Admin/Governance/API/Security/Persistence Owner；依赖H-13/H-09。
- **验收与回归：** 原始对象/Revision可追溯、报告过期识别、追加审计、幂等与角色负测；R-11/R-12。
- **失败、恢复与回滚：** 证据缺失待补证；投影可重建；回滚聚合投影不删审计。
- **HOLD/DEFER及解除条件：** H-13 NOT_IMPLEMENTED；H-09 HOLD。
- **专业授权门：** 不建治理真源/表/API/RLS；需Admin专业授权。

##### A-03｜Owner责任、独立Reviewer与Gate分离

- **设计来源：** R4 Admin；Admin V1.1 §3—6/9
- **专业合同：** SECURITY、KALC、API、H1/H2/H3
- **原调查快照（当前状态见CAPABILITY_STATUS §1、§3和H-09）：** Operator/发布链部分存在；独立Reviewer/Gate实际闭环未证明；10表RLS关闭。
- **B2最终双轴裁决：** `HOLD + KEEP`
- **施工边界与数据/API/事件/权限：** KEEP三种责任分离；仅适用时的OwnerReleaseConfirmation、ReviewerDecision、专业Gate不可合并。
- **依赖与责任角色：** M5 Gate/Reviewer、Security/DB、Admin Owner；依赖H-01/H-09。
- **验收与回归：** Creator/Operator自审拒绝；独立Reviewer与Gate资格正反；Owner保留决定（仅适用时）单独记录。
- **失败、恢复与回滚：** 资格失败停止发布；恢复重验；回滚关闭入口不复活资格。
- **HOLD/DEFER及解除条件：** H-01/H-09 HOLD。
- **专业授权门：** 不启用Reviewer/Gate、不改RLS；需独立授权。

##### A-04｜ProductLevel/Membership/GovernanceGrant/Invite与账户生命周期

- **设计来源：** R4账户/Admin；PS V1.1 §5/8.4；Owner批准回执
- **专业合同：** SECURITY §12、API §10.2、PERSISTENCE §6.1
- **当前工程事实：** Session/User部分存在；产品等级/Membership/Grant/Invite领域服务未证明。
- **B2最终双轴裁决：** `NEW_ENGINEERING + ADD`
- **施工边界与数据/API/事件/权限：** ProductLevel仅reader/explorer/creator无层号；U-006样例映射creator/Creator；Membership、GovernanceGrant、PersonalDataGrant分别建模。
- **依赖与责任角色：** Identity/Security/PS/API/Persistence Owner；依赖H-14/H-09。
- **验收与回归：** 等级不授权；无ACTIVE Membership/Grant拒绝；Invite未接受无权限；U-006样例一致；R-11。
- **失败、恢复与回滚：** 状态不明默认DENY；撤权即时失效；回滚不恢复旧Grant。
- **HOLD/DEFER及解除条件：** H-14/H-09 HOLD。
- **专业授权门：** 不新增表/Route/权限；需专业授权。

##### P-01｜Personal Space五区与路由

- **设计来源：** R4 Personal Space；PS V1.1 §8.1
- **专业合同：** SECURITY、API、PERSISTENCE、EXPERIENCE
- **当前工程事实：** 无专属Route/聚合服务；auth/me仅身份。
- **B2最终双轴裁决：** `NEW_ENGINEERING + ADD`
- **施工边界与数据/API/事件/权限：** 未来可建立五区页面结构/安全空态；私有聚合默认关闭；A—H不等于八张表。
- **依赖与责任角色：** Personal Space/前端 Owner；依赖P-02/AUTH-01/AUTH-02。
- **验收与回归：** 匿名仅安全登录入口；本人数据隔离；五区空态真实；无虚构记录；R-11。
- **失败、恢复与回滚：** 服务不可用显示空态；恢复重验主体；回滚仅页面结构。
- **HOLD/DEFER及解除条件：** H-14/H-09/H-10 HOLD。
- **专业授权门：** 不开放私有数据、不建Schema/API；需阶段C授权。

##### P-02｜PersonalDataGrant唯一真源、私有数据Owner与RLS

- **设计来源：** R4 Personal Space；PS V1.1 §3/8.2—8.5
- **专业合同：** SECURITY §12.2、API §10.1、PERSISTENCE §6.1
- **原调查快照（当前状态见CAPABILITY_STATUS §1、§3和H-09）：** 个人领域服务/Grant未发现；10表RLS关闭；EXP跨Owner风险未关闭。
- **B2最终双轴裁决：** `HOLD + ADD`
- **施工边界与数据/API/事件/权限：** Security唯一拥有PersonalDataGrant语义；API仅申请/查询/撤回；Persistence仅物理绑定；默认DENY。
- **依赖与责任角色：** Identity/Security/DB/PS/API/Persistence Owner；依赖H-09/H-10/H-14。
- **验收与回归：** 匿名/跨Owner/跨Project/无Grant/范围外/过期/撤回拒绝；撤权阻断读取/推断/外传/缓存；R-11。
- **失败、恢复与回滚：** Grant/策略查询失败DENY；恢复重核；回滚关闭个人域入口。
- **HOLD/DEFER及解除条件：** H-09/H-10/H-14 HOLD。
- **专业授权门：** 不建Grant表、不改RLS/权限/API；需独立专业授权。

##### P-03｜兴趣证据、Resume、Journey、收藏与札记

- **设计来源：** R4 Personal Space；PS V1.1 §8.2—8.5
- **专业合同：** SECURITY、API、PERSISTENCE、EXPERIENCE、AGENT
- **当前工程事实：** A—H为目标对象；无等价PS Repository/Service/Route/表；D阶段resume journal不等价Personal Resume。
- **B2最终双轴裁决：** `NEW_ENGINEERING + ADD`
- **施工边界与数据/API/事件/权限：** 只保存用户主动确认/操作及源对象typed ref/精确Revision；Resume引用源Checkpoint；Journey不替代EXP Trail。
- **依赖与责任角色：** PS/Identity/API/Persistence/Agent Owner；依赖P-02/H-14/H-15。
- **验收与回归：** 用户确认后兴趣生效；自动停留不写兴趣；删除/撤权/Revision失效后不可读；跨面恢复重核；R-11。
- **失败、恢复与回滚：** 对象失效不恢复旧内容；兴趣可撤回；回滚个人域新增接线，不删除源对象。
- **HOLD/DEFER及解除条件：** H-14/H-15 HOLD。
- **专业授权门：** 不建Schema/服务/Agent个人读取；需专业授权。

##### W-01｜WATCH作品策展、PublishedPointer与沉浸消费

- **设计来源：** R4 WATCH；WATCH V1.1 §9.1—9.5
- **专业合同：** KALC、API、PERSISTENCE、SECURITY、EXPERIENCE
- **当前工程事实：** Gallery/API-025/026/listWatchEligible存在；PublishedPointer/WorkRevision/G5局部存在；API-029不是语义关系发现。
- **B2最终双轴裁决：** `ADAPT_EXTEND + ADAPT`
- **施工边界与数据/API/事件/权限：** KEEP合法作品读取与资格；ADAPT作品世界/章节/依据/沉浸呈现；只消费当前PublishedPointer精确WorkRevision。
- **依赖与责任角色：** WATCH/Publication/M5 Owner；依赖G5/rights/WorkRevision。
- **验收与回归：** 目录资格、精确Revision、撤回/资格失效、逐请求rights；R-09/R-10。
- **失败、恢复与回滚：** 撤回/Revision失效关闭新请求；恢复重读指针；回滚Gallery呈现。
- **HOLD/DEFER及解除条件：** D-01复杂媒介、D-02语义推荐DEFER。
- **专业授权门：** 不改发布指针/G5/API/媒资服务。

##### W-02｜观看进度与API-081资格

- **设计来源：** R4 WATCH；WATCH V1.1 §4/9.2—9.5
- **专业合同：** API §10.6、SECURITY §12.4、PERSISTENCE §6.4
- **当前工程事实：** Route用listPublished；真实Schema三列；RLS true/0 policy；迁移未应用；2条孤儿行。
- **B2最终双轴裁决：** `HOLD + ADAPT`
- **施工边界与数据/API/事件/权限：** 未来对齐listWatchEligible/G5/consumer/rights、Owner/Revision/device scope、playhead unit和chapter mapping。
- **依赖与责任角色：** WATCH/API/Persistence/DB/Security Owner；依赖H-03/H-04/H-05。
- **验收与回归：** 逐请求资格/主体/Revision；跨用户/撤权/旧Revision拒绝；单位/章节/幂等/恢复测试。
- **失败、恢复与回滚：** 前置不满足拒绝读写；恢复重验；回滚关闭进度入口，不猜测回填。
- **HOLD/DEFER及解除条件：** H-03/H-04/H-05 HOLD。
- **专业授权门：** 不改Route/Schema/migration/RLS/数据。

##### W-03｜watch_sessions迁移、RLS与历史孤儿隔离

- **设计来源：** WATCH V1.1 §2/4/6/9；PERSISTENCE §6.4
- **专业合同：** PERSISTENCE、SECURITY、API
- **当前工程事实：** 目标迁移未应用；真实Schema三列；RLS true/0 policy；两条历史行缺Owner/Revision。
- **B2最终双轴裁决：** `HOLD + ADAPT`
- **施工边界与数据/API/事件/权限：** 未来先只读核验账本/Schema/约束/备份；历史行LEGACY_UNATTRIBUTED；Owner/Revision/device由服务端确定。
- **依赖与责任角色：** Persistence/DB/WATCH/API/Security Owner；依赖H-04/H-05/H-09。
- **验收与回归：** 迁移前后对账、旧行隔离、RLS/跨用户正反、单位/Revision恢复与回滚实测。
- **失败、恢复与回滚：** 预检不全STOP；回滚到已验证兼容结构；不删除、不猜测旧行归属。
- **HOLD/DEFER及解除条件：** H-04/H-05 HOLD。
- **专业授权门：** 不应用迁移、不改DDL/RLS/数据。

##### W-04｜私有媒资代理与逐请求rights

- **设计来源：** R4 WATCH；WATCH V1.1 §2/6/9.2
- **专业合同：** KALC、API、SECURITY、PERSISTENCE
- **当前工程事实：** 媒体Route有listWatchEligible、rights/original/hash守卫；HTTP撤权行为未运行。
- **B2最终双轴裁决：** `ADAPT_EXTEND + KEEP`
- **施工边界与数据/API/事件/权限：** KEEP服务端代理与逐请求守卫；不暴露私有Storage URL；不跨consumer借资格。
- **依赖与责任角色：** WATCH/M5媒资/Storage Owner；依赖G5/rights/原件Hash。
- **验收与回归：** 每请求重验资格/用途/rights/hash；撤权新请求拒绝；缓存不复活旧字节；R-09/R-10。
- **失败、恢复与回滚：** Storage/资格失败关闭；恢复重新核验；回滚关闭媒体入口。
- **HOLD/DEFER及解除条件：** 云端Storage/HTTP撤权NOT_RUN。
- **专业授权门：** 不改Storage配置/公开URL/权限；需M5授权。

##### W-05｜WATCH用户主动收藏、札记与继续体验

- **设计来源：** R4 WATCH；WATCH V1.1 §4/9.3
- **专业合同：** SECURITY、API、PERSISTENCE、EXPERIENCE
- **当前工程事实：** WatchSession局部存在；PS收藏/札记/Resume领域API不存在。
- **B2最终双轴裁决：** `NEW_ENGINEERING + ADD`
- **施工边界与数据/API/事件/权限：** 只记录用户明确收藏/主动札记/显式继续；引用WorkRevision，不复制正文/进度真源。
- **依赖与责任角色：** WATCH/PS Owner；依赖P-02/P-03/H-14/H-15。
- **验收与回归：** 仅用户主动动作写入；取消/撤回回执；跨Owner/Revision/Grant重核；R-10/R-11。
- **失败、恢复与回滚：** 未登录/无Grant不写；撤回后不可读；回滚关闭个人行为接线。
- **HOLD/DEFER及解除条件：** H-14/H-15 HOLD。
- **专业授权门：** 不新增个人API/表/权限；需专业授权。

##### C-01｜HOME→EXP

- **设计来源：** R4 HOME/EXP；HOME与EXP V1.1
- **专业合同：** EXPERIENCE、API、AGENT、PERSISTENCE、SECURITY
- **当前工程事实：** HOME Feed未接；EXP Session/return局部存在；Envelope/typed refs/ReturnAnchor未贯通。
- **B2最终双轴裁决：** `NEW_ENGINEERING + ADD`
- **施工边界与数据/API/事件/权限：** 只传合法typed ref、Revision、Focus、Source、用户意图和ReturnAnchor；目标端重新鉴权。
- **依赖与责任角色：** HOME/EXP/Global Experience Owner；依赖G-02/G-05/X-01/X-02。
- **验收与回归：** 同一对象焦点恢复、权限/Revision重核、撤权拒绝；R-02/R-04/R-08。
- **失败、恢复与回滚：** 对象失效安全降级；恢复重读；回滚交接入口，不丢原Session。
- **HOLD/DEFER及解除条件：** H-11/H-12及G-02映射未证。
- **专业授权门：** 不新增API/事件/Schema/Runtime；需专业授权。

##### C-02｜HOME→WATCH

- **设计来源：** R4 HOME/WATCH；HOME与WATCH V1.1
- **专业合同：** KALC、API、SECURITY、EXPERIENCE
- **当前工程事实：** WATCH目录/详情存在；HOME Feed未接；精确Revision/策展上下文/返回集合未形成生产交接。
- **B2最终双轴裁决：** `ADAPT_EXTEND + ADAPT`
- **施工边界与数据/API/事件/权限：** 适配PublishedPointer/精确WorkRevision与来源锚点；不把HOME关系推荐当作品资格。
- **依赖与责任角色：** HOME/WATCH/Publication Owner；依赖G-02/H-01/W-01/G5。
- **验收与回归：** 进入时Revision/资格/rights核验；返回集合锚点恢复但重验权；R-03/R-09。
- **失败、恢复与回滚：** 作品撤回/资格失效拒绝进入；回滚仅撤交接适配。
- **HOLD/DEFER及解除条件：** G-02未证；D-02 DEFER。
- **专业授权门：** 不改发布服务/API/G5。

##### C-03｜EXP↔WATCH

- **设计来源：** R4 EXP/WATCH；EXP与WATCH V1.1；PDW03-H13
- **专业合同：** EXPERIENCE、API、KALC、SECURITY、PERSISTENCE
- **当前工程事实：** 有局部入口/返回快照；关系详情423；逐边证据与目标端重核未证。
- **B2最终双轴裁决：** `ADAPT_EXTEND + ADAPT`
- **施工边界与数据/API/事件/权限：** 传typed refs/精确Revision/ReturnAnchor；关系边必须先过PDW03-H13；目标端重新鉴权。
- **依赖与责任角色：** EXP/WATCH/Knowledge/Security Owner；依赖X-01/X-02/G-05。
- **验收与回归：** 双向旅程、逐边证据、来源/权利/资格、撤权与返回恢复负测；R-04/R-09。
- **失败、恢复与回滚：** 证据/资格缺失显示UNKNOWN或拒绝；恢复重读；回滚交接边不改真源。
- **HOLD/DEFER及解除条件：** PDW03-H13、H-10/H-12保持。
- **专业授权门：** 不改Route/API/权限/DB。

##### C-04｜Studio→Admin→WATCH

- **设计来源：** R4 Studio/Admin/WATCH；三份V1.1规范
- **专业合同：** KALC、API、SECURITY、PERSISTENCE、AGENT_PRO、H1
- **原调查快照（当前状态见CAPABILITY_STATUS §1、§3和H-09）：** 局部发布链存在；10表RLS关闭；独立Reviewer/Gate与同一作品八维未验证。
- **B2最终双轴裁决：** `HOLD + ADAPT`
- **施工边界与数据/API/事件/权限：** KEEP唯一Studio→Admin→Publication→WATCH链；局部适配交接，不复制作品/发布/Gate真源。
- **依赖与责任角色：** Studio/Admin/Publication/WATCH/M5 Gate/Security Owner；依赖H-01/H-02/H-06/H-07/H-09。
- **验收与回归：** 同一Creator/Project/Root/WorkRevision全链、独立Reviewer、适用Owner保留决定、G5/rights/撤权；R-06—R-10。
- **失败、恢复与回滚：** 任一安全/资格失败停止发布消费；恢复同一作品链；回滚关闭新交接，保留审计。
- **HOLD/DEFER及解除条件：** H-01/H-02/H-06/H-07/H-09 HOLD。
- **专业授权门：** 不改生产链、RLS、Gate、Runtime；需M5/阶段C授权。

##### C-05｜WATCH↔Personal Space

- **设计来源：** R4 WATCH/PS；WATCH与PS V1.1
- **专业合同：** SECURITY、API、PERSISTENCE、EXPERIENCE
- **当前工程事实：** PS领域服务缺失；WatchSession不等价Personal Resume/收藏/札记。
- **B2最终双轴裁决：** `HOLD + DEFER`
- **施工边界与数据/API/事件/权限：** 只保留未来typed ref/主动行为设计；PersonalDataGrant默认DENY；目标端重核。
- **依赖与责任角色：** WATCH/PS/Security/API/Persistence Owner；依赖H-03—H-05/H-09/H-10/H-14/H-15。
- **验收与回归：** 用户主动行为、精确Revision、Grant/撤权、跨面恢复；R-10/R-11。
- **失败、恢复与回滚：** 服务/授权缺失不写入；撤权阻断；回滚关闭跨面个人行为入口。
- **HOLD/DEFER及解除条件：** H-03—H-05/H-09/H-10/H-14/H-15保持。
- **专业授权门：** 不改WatchSession/PS Schema/API/RLS。

##### C-06｜六工作面↔唯一墨痕

- **设计来源：** R4全平台唯一Host；全局底座V1.1
- **专业合同：** EXPERIENCE、AGENT、AGENT_PRO、API、PERSISTENCE、SECURITY
- **当前工程事实：** 唯一Host UI、六工作面Adapter注册声明及ContextEnvelopeV1/TaskReceipt/ExecutionReceiptRef/CheckpointRef前端类型均已存在；Host Live Runtime、真实任务/事件/Receipt回传和跨面闭环未接通。不得把类型或Adapter声明计作Runtime能力。
- **B2最终双轴裁决：** `NEW_ENGINEERING + ADD`
- **施工边界与数据/API/事件/权限：** 复用G-04/G-05唯一层级；工作面只供最小情境；不建页面专属Agent/第二任务真源。
- **依赖与责任角色：** Global Experience/Agent Runtime Owner；依赖G-01/G-04/G-05及各面授权。
- **验收与回归：** 跨六面单Host、Envelope最小化、Task/Execution Receipt区分、撤权/恢复/静音状态；R-01/R-02/R-04/R-05/R-13。
- **失败、恢复与回滚：** Runtime失败静态降级；恢复重核；回滚Host接线不影响页面主流程。
- **解除条件：** 六面逐面验证真实合法情境和任务续接，异常及恢复均留可回读证据。
- **专业授权门：** 适用§13.6.1与工作协议§6。接入不自动授权个人数据读取或外发。

##### M5-01｜唯一D/L/G→作品发布消费链

- **设计来源：** R4 Studio/Admin/WATCH；MHKA-03/05
- **专业合同：** KALC、PERSISTENCE、API、SECURITY
- **原调查快照（当前状态见CAPABILITY_STATUS §1、§3和H-09）：** D/L/G、发布链、资格Reader部分存在；10表RLS关闭；同一真实作品闭环未验证。
- **B2最终双轴裁决：** `HOLD + KEEP`
- **施工边界与数据/API/事件/权限：** 唯一D00—D05/L0—L5/G0—G5、Runner/Registry、13类资产、WorkRevision、PublishedPointer全部保留。
- **依赖与责任角色：** M5工程/Gate/DB/Security Owner；依赖H-01/H-02/H-06/H-09。
- **验收与回归：** 同一真实作品八维、资格独立性、Revision/rights/撤权/恢复；R-06—R-10。
- **失败、恢复与回滚：** 资格失败关闭；回滚不覆盖不可变资产/审计。
- **HOLD/DEFER及解除条件：** H-01/H-02/H-06/H-09 HOLD。
- **专业授权门：** 不得改D/L/G/Gate/Registry/Runner/DB；需专业授权。

##### M5-02｜Agent+Provider双主体协作

- **设计来源：** R4全局墨痕/Studio；MHKA-04
- **专业合同：** AGENT、AGENT_PRO、EXPERIENCE、API、PERSISTENCE
- **当前工程事实：** 63方法/19 Skill合同与局部派工API存在；真实双主体Receipt/费用/恢复未验证。
- **B2最终双轴裁决：** `HOLD + KEEP`
- **施工边界与数据/API/事件/权限：** 保留唯一Agent与Provider分工；TaskReceipt/ExecutionReceipt/Checkpoint按唯一Owner分层；不新增Provider或费用。
- **依赖与责任角色：** Agent Runtime/Professional Owner；依赖G-04/G-05及M4/M5授权。
- **验收与回归：** 同一Root真实调用、贡献、费用、幂等、Receipt、Checkpoint恢复和用户控制；R-06/R-13。
- **失败、恢复与回滚：** Provider结果未知不得盲重试；恢复先查Receipt；回滚停用新增调用，不丢审计。
- **解除条件：** 已有Provider调用证据按对象继承，Host协作按同一Root另验。
- **专业授权门：** 按§13.6.1复用M5，不切换模型、Provider、密钥、订阅或扩费。

##### M5-03｜H1/H2/H3与19个I组件

- **设计来源：** R4 Studio/EXP/WATCH；对应三份V1.1规范
- **专业合同：** H1/H2/H3、KALC、EXPERIENCE、AGENT_PRO
- **当前工程事实：** 专业合同/19组件目录存在；真实来源绑定、作品修改/保存和浏览器验证未运行。
- **B2最终双轴裁决：** `ADAPT_EXTEND + ADAPT`
- **施工边界与数据/API/事件/权限：** KEEP专业方法/组件身份；按场景接入，不把Skill与I组件混淆；不新增D/L/G阶段或Gate。
- **依赖与责任角色：** Studio/EXP/WATCH/Humanistic Method Owner；依赖S-01/S-04及真实作品证据。
- **验收与回归：** 方法/组件与来源、作品Revision、H3验证结果可追溯；R-06/R-07/R-12。
- **失败、恢复与回滚：** 方法证据不足显示未验证；恢复重查来源/Revision；回滚局部组件接线。
- **HOLD/DEFER及解除条件：** H-08/H-16相关验证未关闭。
- **专业授权门：** 不改方法合同/资格Gate；需专业Owner授权。

##### AUTH-01｜Session/Principal/Account/Owner/Project/Membership

- **设计来源：** R4账户/身份呈现；PS V1.1 §8.4
- **专业合同：** SECURITY、API、PERSISTENCE
- **原调查快照（当前状态见CAPABILITY_STATUS §1、§3和H-09）：** Session/Owner部分存在；Membership/Grant未证；EXP Operator跨Owner；10表RLS关闭。
- **B2最终双轴裁决：** `ADAPT_EXTEND + ADAPT`
- **施工边界与数据/API/事件/权限：** 复用认证真源；Principal/Account分离；ProductLevel、AccountStatus、Membership、GovernanceGrant、PersonalDataGrant独立。
- **依赖与责任角色：** Identity/Security/DB Owner；依赖H-09/H-10/H-14。
- **验收与回归：** 匿名/禁用/过期/跨Owner/跨Project/无Membership/无Grant拒绝；会话撤权即时失效。
- **失败、恢复与回滚：** 授权状态未知DENY；恢复重新验证主体；回滚不恢复旧会话/Grant。
- **HOLD/DEFER及解除条件：** H-09/H-10/H-14 HOLD。
- **专业授权门：** 不改身份权限/Session/RLS；需Security/DB授权。

##### AUTH-02｜私有Schema/RLS/migration/API-081安全

- **设计来源：** R4个人空间/WATCH；SECURITY/PERSISTENCE V1.1合同
- **专业合同：** SECURITY、PERSISTENCE、API
- **原调查快照（当前状态见CAPABILITY_STATUS §1、§3和H-09）：** 10表RLS关闭；watch_sessions RLS开但0策略；explore_sessions RLS开但无policy；API-081三列Schema与Route不一致；2条历史孤儿。
- **B2最终双轴裁决：** `HOLD + ADAPT`
- **施工边界与数据/API/事件/权限：** 形成最小Schema/RLS/迁移差异，STC-00按专业门完成必要整改与隔离验证；不得把studio.projects Owner策略推定为子表策略。
- **依赖与责任角色：** Security/DB/Persistence/WATCH/API Owner；依赖H-02/H-04/H-09/H-10。
- **验收与回归：** 逐表角色/动作/Owner/Project矩阵；匿名/跨用户/跨Project/Operator/撤权正反PG/HTTP；迁移前后回滚。
- **失败、恢复与回滚：** 预检/策略不明STOP；恢复按备份/回滚方案；历史Watch行不归属任何主体。
- **HOLD/DEFER及解除条件：** H-02/H-04/H-09/H-10 HOLD。
- **专业授权门：** 按工作协议§6、§13.5及§18.6对账、演练并过安全门后执行，未核清对象禁止盲目迁移。


**原38项B2分类统计（历史）：** G-01—G-06、X-01—X-03等原38项的原分类统计保持历史记录。本轮增量：G-07为ADAPT_EXTEND+ADAPT；X-04为NEW_ENGINEERING+ADD。当前40项合计：实施性质UI_ONLY 5、ADAPT_EXTEND 14、NEW_ENGINEERING 11、HOLD 10、DEFER 0；工程动作KEEP 5、ADAPT 18、REPLACE 3、ADD 13、DEFER 1。


### 6.2 40项核心Mapping当前状态矩阵（继承原§14；状态时点为2026-12-11）
#### 14. 40项核心Mapping当前状态矩阵（2026-12-11复核）

**状态判定口径：** PASS必须同时有真实能力、必要上下游闭环和对应验收证据；PARTIAL表示真实实现存在但业务闭环/必要条件未完成；FAIL表示当前代码或Schema与目标合同明确冲突/关键链路缺失；HOLD表示受明确生产安全/授权/专业依赖限制；NOT_VERIFIED表示当前没有足够的实际验收证据。页面存在、API文件存在、Demo/E2E数量、部署READY均不能单独构成PASS。

| Mapping | 原状态（B3 V1.21） | 当前状态 | 当前证据（main代码/生产只读事实） | 设计依据 | 差距与后续动作 | 原责任归属 | 施工图位置 |
|---|---|---|---|---|---|---|---|
| G-01 | PARTIAL | PARTIAL | 根布局与共享壳存在；当前main代码和生产部署commit可核；全平台浏览器回归未完成 | R4全局壳；§11.2 | 六工作面装配与跨面一致性仍需STC-06验证；STC-01已完成部分不重建 | STC-01 | §11.2、§13.3、§13.9 |
| G-02 | FAIL | PARTIAL | HomeDiscoveryStage与home-feed action存在；G5摘要读取存在，但Live逐卡TypedRef缺失，Live卡片被明确置空 | R4 HOME六视角/策展卡；§11.3 | 补齐合法逐卡TypedRef/Revision/资格，不另建内容真源 | STC-02 | §11.3、§13.3、§13.4 |
| G-03 | PARTIAL | PARTIAL | 全局导航、账户、搜索/通知组件存在；跨面状态与权限入口未整体验收 | R4全局导航/状态；§11.2 | 完成真实状态、返回锚点和工作面入口回归 | STC-01 | §11.2、§13.3 |
| G-04 | FAIL | FAIL | MohenHost.tsx Live明确不请求/api/mohen/*；/api/mohen/ask仅独立同步研究问答 | R4唯一全局MoHen；§11.2、§13.6 | 全局Host任务请求/确认/状态订阅仍未接入，复用M5 Runtime；不重建Runtime | STC-01；最终集成STC-06 | §11.2、§13.6 |
| G-05 | FAIL | FAIL | M5 Task/Receipt/Checkpoint对象存在；Host没有真实TaskReceipt/事件/Receipt回传 | R4任务/Receipt体验；§13.6 | 建立适配接线并复用既有ResearchTask/ExecutionReceipt/Checkpoint | STC-01；最终集成STC-06 | §13.6 |
| G-06 | PARTIAL | NOT_VERIFIED | Token/共享样式资产存在；本轮未执行完整浏览器视口、键盘、焦点和辅助技术矩阵 | R4响应式/可访问性；§11.2 | 保留已有样式实现；完成真实浏览器/辅助技术验证后再判定 | STC-01 | §11.2、§13.9 |
| G-07 | PARTIAL | PARTIAL | 搜索/通知等组件存在；跨工作面动作、任务状态与真实通知闭环未证实 | R4全局工具；§11.2 | 补齐合法对象引用、状态消费与跨面回归 | STC-01 | §11.2、§13.7 |
| H-01 | FAIL | PARTIAL | HomeDiscoveryStage已实现R4连续横向漫游主体；Live G5 Feed仍无合格逐卡TypedRef，卡片集合为空 | R4 HOME连续策展漫游；§11.3 | 保留现有漫游舞台，补G5逐卡合法数据与TypedRef；不重做页面 | STC-02 | §11.3、§13.3 |
| H-02 | PARTIAL | PARTIAL | 六视角定义/切换和返回参数存在；Live内容/附近线索仍受TypedRef与真实内容资格限制 | R4六视角/附近线索/返回锚点；§11.3 | 补合法对象/Revision/证据引用和位置恢复，缺数据时诚实空态 | STC-02 | §11.3 |
| X-01 | PARTIAL | PARTIAL | ExploreWorkbench Live调用/api/explore/search与/api/explore/spatial；实体/关系/事件详情资格未就绪时423 | R4 EXP对象驱动探索；§11.4 | 真实对象/关系/证据闭环继续归STC-02；不以Demo代替 | STC-02 | §11.4、§13.3 |
| X-02 | PARTIAL | PARTIAL | explore_sessions创建/读取/标题归档API存在；物理表无state_version/state_payload/events | R4 Trail/Branch/刷新恢复；§11.4、§13.4 | 补事件追加与状态恢复合同；不得重建Session或把内存状态当持久化 | STC-02 | §11.4、§13.4 |
| X-03 | PARTIAL | HOLD | explore_sessions RLS开启但0 Policy；anon/auth有表级CRUD GRANT；Owner API检查存在 | R4会话私有隔离；§11.4、§13.5 | RLS/Policy/GRANT与跨Owner负向验证须按专业授权；当前不改生产权限 | STC-02；安全专业责任STC-00 | §11.4、§13.5 |
| X-04 | PARTIAL | PARTIAL | Live空间证据读取API存在；更高阶空间/证据覆盖仍受H-18真实数据及资格约束 | R4空间证据/地图视图；§11.4 | 保留已接通读取；高级空间能力按H-18条件门，不扩大本批范围 | STC-02 | §11.4、§13.3 |
| S-01 | FAIL | PARTIAL | StudioWorkbench已实现五阶段单一舞台结构；STC-03五阶段视觉施工图已补齐 | R4 Studio五阶段；§11.5.11 | 保留已完成视觉结构；全平台真实业务旅程/浏览器验收仍未通过 | STC-03 | §11.5.1—§11.5.11 |
| S-02 | PARTIAL | PARTIAL | Studio Project/Task真实API与生产数据存在；身份/项目成员资格与完整角色边界未全链验收 | R4委托/项目身份；§11.5、§13.4 | 复用studio.projects/ResearchTask；不另建Project/Task真源，补接权限和回归 | STC-03 | §11.5、§13.4—§13.5 |
| S-03 | PARTIAL | PARTIAL | M5 D00—D05 Runner/Registry/Gate与152条ProductionRun存在；当前14 PASS/54 HOLD/16 FAILED/68 RUNNING | R4研究/执行阶段；M5 D/L/G合同；§13.6、§18.5 | 先判定真实run存活与授权门；保留既有Runner/Registry，不重建 | STC-03 | §11.5、§13.6、§18.5 |
| S-04 | PARTIAL | PARTIAL | Work/WorkRevision真实API/表存在；Studio当前Live修订历史读取/恢复仍有H-08专业HOLD | R4创作/修订/交付；§11.5.11 | 保留Work/Revision/CAS；补接既有修订服务并满足资格预检，不新建作品系统 | STC-03 | §11.5.11、§13.4 |
| A-01 | PARTIAL | PARTIAL | AdminWorkbench与四队列骨架存在；access-governance/quality-governance/overview等真实API可复用，但Owner/Agent/Risk投影仍部分NOT_CONNECTED | R4 Admin治理总览/四队列；§11.6.13 | 接通真实来源表投影；不创建第二治理真源 | STC-03 | §11.6.1—§11.6.13、§13.3 |
| A-02 | FAIL | PARTIAL | access-governance、quality-governance、governance/actions、governance/records API与表存在；ImpactAssessment/部分资产治理未接入 | R4 Finding/人工处置/审计链；§11.6 | 保留现有治理动作账本与规则服务；补缺失投影/业务路由，RECORDED_NOT_ROUTED不得报已处置 | STC-03 | §11.6、§13.3—§13.5 |
| A-03 | PARTIAL | PARTIAL | public.users、identity权限表、Gate角色/策略存在；完整Owner/Reviewer决策链和撤权回归未整体验证 | R4治理身份与决策原因；§11.6 | 复用既有身份/Gate；明确Actor派生、决策原因与审计，不虚构Reviewer | STC-03 | §11.6、§13.5 |
| A-04 | PARTIAL | PARTIAL | identity 7表与访问治理API存在；principals/principal_accounts各3行，但memberships/grants/requests/invites/access_events当前均0行 | R4单人Owner与权限治理；§11.6.13 | 保留真实访问治理服务；完整生产业务状态/跨Owner/到期撤销验收仍需证据 | STC-03 | §11.6.13、§13.4—§13.5 |
| P-01 | PARTIAL | PARTIAL | PersonalSpaceWorkbench R4五区/概览结构已实现；Live读取Principal、Save、Collection、Note、Tag、Grant | R4 Personal Space五区；§11.7 | 保留真实G1—G3读取；兴趣/继续/旅程区域按HOLD结构呈现，不回退Demo | STC-04 | §11.7.1、§13.3—§13.4 |
| P-02 | HOLD | PARTIAL | G1 Principal/Account各3行；G2 Grant/Event/GranteeRegistry/PurposeRegistry均0行；approve Route固定返回503 GRANT_ACTIVATION_HOLD，typed_ref_registry仅work_revision | R4 Principal/Account/Grant；§11.7.2—§11.7.3 | 保留G1/G2，不重建；真实Grant激活需有效用途/受托方注册和Owner授权/验收 | STC-04 | §11.7.2—§11.7.3、§13.4—§13.5 |
| P-03 | FAIL | PARTIAL | G3真实表/API/Repository存在；Save3/Collection8/Item1/Note7/Tag8/Assignment1/Receipt12；TypedRef仅work_revision，兴趣/Resume/Journey服务未实现 | R4兴趣/收藏/札记/继续/旅程；§11.7.4—§11.7.5 | 复用G3；兴趣/继续/旅程不得以本地缓存或行为推断冒充真实服务 | STC-04 | §11.7、§13.3—§13.4 |
| W-01 | PARTIAL | PARTIAL | WatchGallery/WatchWorld读取/api/works/published；作品与PublishedPointer/Revision生产数据存在 | R4 WATCH策展作品世界；§11.8 | 保留真实发布目录/媒资权利检查；作品沉浸消费与同一对象跨面旅程未验收 | STC-05 | §11.8、§13.3 |
| W-02 | HOLD | FAIL | /api/watch/sessions代码写owner_user_id/revision_id；生产public.watch_sessions只有work_id/playhead/updated_at | R4精确Revision观看进度/恢复；§11.8、§13.4 | API/Schema确定不匹配；STC-05按既有目标模型补齐，迁移前不宣称可用 | STC-05 | §11.8、§13.4 |
| W-03 | HOLD | HOLD | watch_sessions RLS开启但0 Policy，anon/auth有CRUD GRANT；物理表缺Owner/Revision | R4用户隔离/历史行处理；§11.8、§13.5 | Schema/RLS/Policy/GRANT及历史行隔离须独立专业授权；本任务不执行 | STC-05；安全专业责任STC-00 | §11.8、§13.4—§13.5 |
| W-04 | PARTIAL | PARTIAL | /api/works/media逐请求检查权利/资格；Storage对象字节备份/撤权全链证据未验证 | R4媒资/权利/撤权；§11.8 | 保留既有媒资代理；完成真实撤权/对象字节恢复证据，未验证前保持限制 | STC-05 | §11.8、§13.8、§18.5 |
| W-05 | FAIL | FAIL | WatchGallery收藏/札记/继续体验按钮明确disabled；Personal G3 API虽存在但WATCH未调用 | R4 WATCH↔Personal行为；§11.8、§11.7 | 由STC-05接入STC-04真实Personal服务；不得复制个人数据真源 | STC-04服务端；STC-05消费端 | §11.7、§11.8 |
| C-01 | PARTIAL | PARTIAL | HOME交接参数包含对象引用/视角/卡片/轨道返回锚点；Live Feed当前无合格逐卡TypedRef | R4 HOME→EXP；§11.3、§11.4 | 补真实TypedRef/Revision和来源证据；不重做现有返回锚点 | STC-02 | §11.3、§11.4 |
| C-02 | PARTIAL | PARTIAL | WatchEntry可解析TypedRef/Revision；HOME Live无卡片，端到端对象源未成立 | R4 HOME/EXP→WATCH；§11.8 | 保留入口解析与目标端发布指针重验；补真实源端对象后回归 | STC-05；源端STC-02 | §11.8、§13.3 |
| C-03 | FAIL | PARTIAL | EXP存在buildWatchHref/对象交接辅助；会话Trail/Branch持久化与真实跨面事件未闭合 | R4 EXP↔WATCH；§11.4、§11.8 | 复用已有对象引用与Watch入口；补事件持久化/目标端资格重验 | STC-05；源端STC-02 | §11.4、§11.8 |
| C-04 | PARTIAL | PARTIAL | Studio提交/审核/发布API、Admin审核/治理API、WATCH发布作品读取均存在；同一WorkRevision端到端旅程未验证 | R4 Studio→Admin→WATCH；§11.5、§11.6、§11.8 | 保留唯一Work/Revision/PublishedPointer；完成同一真实测试对象旅程 | STC-03源端；STC-05消费端；STC-06集成 | §11.5—§11.8 |
| C-05 | FAIL | FAIL | WatchGallery收藏/札记/继续体验按钮disabled；Personal API存在但无WATCH调用 | R4 WATCH↔Personal；§11.7—§11.8 | STC-05调用STC-04 Personal API，目标端重验Principal/Grant/Revision | STC-04服务端；STC-05消费端 | §11.7、§11.8 |
| C-06 | FAIL | FAIL | 唯一Host UI、六工作面Adapter声明和前端类型存在；MohenHost Live不调用/api/mohen/*，无真实Task/Event/Receipt回传 | R4任一工作面→唯一MoHen；§11.2、§13.6 | 复用M5 Runtime/Receipt，完成Host适配接线；不重建AgentRuntime | STC-01底座；STC-02—05适配器；STC-06最终集成 | §11.2、§13.6 |
| M5-01 | PARTIAL | PARTIAL | Project/Task/Work/Revision/PublishedPointer/Gate真实Schema与生产数据存在；D00—D05状态14/54/16/68 | M5既有生产能力继承；§13.4、§13.6、§18 | 继续KEEP/ADAPT；同一真实作品D00—D05至发布全链未通过 | STC-03/05；最终集成STC-06 | §13.4、§13.6、§18 |
| M5-02 | PARTIAL | PARTIAL | AgentRuntime/ExperienceEngine与研究API存在；Host Live未接Runtime；28条ExecutionReceipt真实存在 | M5 Agent/Delegation/Receipt；§13.6 | 仅补接线与适配；禁止重建M5 Agent/Provider/Receipt服务 | STC-01/03；最终集成STC-06 | §13.6 |
| M5-03 | PARTIAL | PARTIAL | 63 ResearchTask、465 ResearchEvent、535 StudyAssetReceipt真实存在；统一Host TaskReceipt/Checkpoint体验未接通 | M5任务/事件/Receipt/Checkpoint；§13.4、§13.6 | 复用真实任务事件与Receipt聚合；补上下文、版本、Owner校验和回传 | STC-01/02/03；最终集成STC-06 | §13.4、§13.6 |
| AUTH-01 | PARTIAL | PARTIAL | 自定义Session、identity.principals/principal_accounts及访问治理表/API存在；完整角色/跨Owner链未全验 | R4身份、单人Owner、Principal边界；§11.6—§11.7、§13.5 | 保留现有Session→Account→Principal机制；补角色/项目成员/撤权负向验收 | STC-00/04 | §11.6—§11.7、§13.5 |
| AUTH-02 | FAIL | HOLD | 12月22日仍有7张业务表RLS关闭，watch_sessions策略数0，另验explore与运行角色 | 安全访问合同；§13.5 | STC-00按工作协议§6、H-09逐表设计、验证与处理 | STC-00及安全专业责任 | §13.5 |

**当前统计：30项PARTIAL、6项FAIL、3项HOLD、1项NOT_VERIFIED、0项PASS。** 该统计是2026-12-11当前证据状态，不覆盖或删除原Mapping历史状态；STC-06仍不得因局部代码/数据库能力存在而判定全平台准出。

**责任归属规则：** 表中“原责任归属”保持PLAN既有批次划分。STC-00—STC-05原有工作范围内的遗漏不得自动转为STC-06施工任务；STC-06只负责原计划规定的最终整合、跨面接续回归、准出证据和Owner签收。对前序批次已有能力待接通的，只能要求接通/适配，不得要求重新开发。


## 7. 施工依赖、授权边界与未决限制

### 7.1 HOLD / DEFER / NOT_RUN / NOT_VERIFIED受限施工图登记（继承原§5）
#### 5. HOLD / DEFER / NOT_RUN / NOT_VERIFIED受限施工图登记（逐项继承B2.4）

以下继承阶段B总报告V1.1 §B2.4的H-01—H-16及D-01—D-03，并新增本轮H-17/H-18。B3施工图列入、B4准备或后续排期均不得解除任何一项。

| 稳定问题ID | 阻断对象/当前事实与状态 | 责任角色 | 解除/重启条件及关闭证据 | B3处理要求/当前禁止动作 |
|---|---|---|---|---|
| H-01 | 独立G5资格链/正式Reviewer环境未形成可证明的独立签发闭环；HOLD | M5 Gate/Reviewer Owner | 独立低权Reviewer、当前资格、审计、正反及撤权回执；真实非生产环境验证 | 适用Owner保留决定与Reviewer/Gate分开；不得Creator/Operator代签 |
| H-02 | Schema差异：works.project_id、director_plans绑定字段、work_revisions.formal_revision_id等；HOLD | M5数据/数据库Owner | 确认目标环境/迁移账/实际Schema；获授权后最小迁移、数据校验、RLS及回滚证据 | 只列字段/迁移依赖；不提供未批准DDL |
| H-03 | API-081 Route用listPublished而非listWatchEligible，缺逐请求watch consumer资格/权利守卫；HOLD | WATCH/API Owner | 精确WorkRevision、当前G5/consumer资格、rights/revocation逐请求检查及HTTP正反验证 | 标明调用差异；不得写成已修复或可用 |
| H-04 | watch_sessions迁移202611020900_kad1_watch_revision_isolation未应用；真实表仅work_id/playhead/updated_at；RLS开启但0策略；2条历史行无Owner/Revision；HOLD | Persistence/DB + WATCH/API + Security | 真实PG迁移账/Schema/约束/RLS策略；两条历史行隔离LEGACY_UNATTRIBUTED；获授权后迁移/回滚及跨用户PG/HTTP证据 | 不猜测旧行归属；列明迁移前置、隔离和回滚门 |
| H-05 | playhead单位、chapter/segment映射及历史时间/播放器时码语义未统一验证；HOLD | WATCH/API + Studio内容映射Owner | 明确playhead_value/unit、chapter_ref/segment_ref与精确Revision；真实保存/恢复/跨设备测试 | 区分播放器时码与历史时间；不得猜单位 |
| H-06 | 同一真实作品Studio→Admin→WATCH八维闭环未完成；HOLD | M5工程Owner | 同一Creator/Project/Root/WorkRevision在持久非生产环境完成真实八维闭环、发布消费与回滚证据 | 保留唯一生产链；不得多作品拼接PASS |
| H-07 | Agent连续上下文/研究事件UI接线不足，TaskReceipt与ExecutionReceipt未形成真实链，待实施和复验 | Agent Runtime/Studio Owner | 同一Root事件、Envelope、TaskReceipt、ExecutionReceipt、Checkpoint、幂等与恢复真实回执 | 区分产品层/执行层Receipt；按§13.6.1补接 |
| H-08 | Studio作品编辑/版本比较/跨会话恢复/媒资选择不完整；HOLD | Studio/M5 Owner | U0—U4与现有服务接线；CAS/幂等/失败恢复、媒资权利和精确修订测试 | 只适配既有WorkRevision；不建第二作品真源 |
| H-09 | 12月22日原11个业务Schema的130表中7表RLS关闭，名单见CAPABILITY_STATUS §3 | Security/DB + 各业务Owner | 逐表角色/动作/Owner/Project策略矩阵，匿名、跨主、跨项目、禁用成员、Operator、撤权正反PG/HTTP测试，核真实运行身份和BYPASSRLS | 已修4表做影响回归，不从父表或开关推断隔离 |
| H-10 | ownership helper允许Owner或Operator跨Owner；public.explore_sessions RLS开启但未发现policy；跨Owner访问无PersonalDataGrant/有效授权证明；HOLD | Identity/Security + EXP Owner | 默认Owner-only；例外具名Grant限定对象/用途/期限/动作；跨角色拒绝、撤回、审计和RLS/HTTP测试 | Operator身份不等于Grant；不得开放跨Owner私有数据 |
| H-11 | 唯一Host UI、六工作面Adapter注册声明及前端类型已存在；Host Live Runtime/真实任务事件/TaskReceipt与ExecutionReceipt回传/Checkpoint持久化链未接通，待实施和复验 | Global Experience + Agent Runtime | 保持唯一Host；接通真实事件与最小上下文、撤权失效、降级及恢复验证 | 不把UI/类型/Adapter声明计作Runtime；按§13.6.1复用M5 |
| H-12 | EXP Candidate/Transition/Trail/Branch/EvidenceContext持久服务与回执不完整；NOT_IMPLEMENTED | EXP/Experience/Agent Runtime | 用户确认、证据同步、版本/幂等、分支恢复、UNKNOWN、撤权和负测；D-03仍独立DEFER | 不把候选当实际路径；不提前复杂自动导演 |
| H-13 | Admin GovernanceTask/CheckRun/QualityReport/ImpactAssessment/AuditEvent统一治理对象/审计索引未实现；NOT_IMPLEMENTED | Admin/Governance Owner | 对象真源、队列投影、状态迁移、责任、append-only审计及角色正反测试 | 与PDW03-H13证据边问题严格区分 |
| H-14 | Personal Space A—H领域服务、独立路由、ProductLevel/Membership/PersonalDataGrant及个人数据治理未实现；HOLD | Personal Space + Identity/Security/Persistence/API | Principal/Account、个人对象Owner、唯一Grant真源、导出/删除/撤回、Resume目标端重核及隐私验收 | A—H不等于八张表；身份接口不冒充PS服务 |
| H-15 | WATCH进度/个人行为与PS服务未完整接线；NOT_CONNECTED/HOLD | WATCH + Personal Space Owner | H-03—H-05关闭；用户主动行为、精确Revision、Grant授权、撤权及恢复证据 | 不从曝光/停留推断兴趣；依赖P-01—P-03 |
| H-16 | 全平台真实浏览器、多视口、键盘/读屏/触屏/reduced-motion未运行；NOT_RUN | Frontend/QA | 按R-01—R-13实际执行并留精确构建/浏览器回执 | B3不写PASS；B4/阶段C保留验收门 |
| H-17 | NotificationCenter本人隔离/事件/生命周期：H2以两个真实注册账户完成Receipt触发、GET/PATCH本人隔离、双向跨用户拒绝、幂等、已读生命周期、GlobalNav切换和失效账户测试；PASS/CLOSED（不等于B3整体PASS） | API/Identity/Security/Persistence Owner | H2报告§4—§6：隔离PG17真实注册账户A/B、真实Receipt表INSERT触发、跨用户PATCH双向404、未读数与已读状态、Session失效401、Chromium账户切换 | 不把登录守卫当本人隔离；保留服务端Principal/RLS双重约束；生产通知表当前0行，未做生产数据回填 |
| H-18 | 只读证据服务/关联表及空数据、隔离Fixture、受控读取和topic-scoped覆盖统计验证已完成；生产真实主张0、关联0、空间适用证据0、PostGIS未安装；PARTIAL / BLOCKED_REAL_DATA | EXP/Knowledge/Data/API/Persistence/Security Owner | 真实来源/版本/定位/权利、主张—证据关联、空间适用性、方法/有效范围/控制依据/坐标参考/精度/不确定性齐备后，完成生产数据正向验证；高级GIS能力另行评估 | 仅阻断S1—S4及依赖真实空间数据的高级能力；基础空态/受控读取/原图来源展示按合同执行。禁止补造坐标/控制点/精度/历史边界、强制套合、擅装PostGIS或回填生产数据 |
| D-01 | WATCH复杂视频/音频/地图/时间线交互；DEFER | WATCH产品/媒介Owner | 媒介权利、性能、无障碍和真实内容合同具备后另行评估 | 不阻断轻量WATCH；不纳入当前最小施工图 |
| D-02 | 缺证据的自动语义相关作品推荐；DEFER | 内容/知识关系Owner | 关系证据边、认识状态和合法消费资格可追溯后再评估 | API-029前六项不构成语义推荐；不纳入当前实现 |
| D-03 | EXP高级自动分支/复杂多Agent自动导演；DEFER | EXP/Agent Runtime Owner | 基础Candidate/Trail/Receipt/Checkpoint完成且正反恢复通过后再评估 | 当前只保留基础用户确认路径 |

**额外安全事实：** H-09当前为7张RLS关闭业务表（见CAPABILITY_STATUS §3）；public.watch_sessions为RLS开启但0策略；public.explore_sessions为RLS开启但未发现policy。studio.projects已有Owner策略不能推定子表保护。PDW03-H13是EXP证据边问题，不能与H-13 Admin治理对象缺失混淆；PDW03-H13另按X-01/X-02/C-03施工图校验。


### 7.2 施工依赖与责任关系（继承原§6）
#### 6. 施工依赖与责任关系

| 逻辑顺序 | 施工图 | 前置/依赖 | 可并行性 | 阻断条件 |
|---|---|---|---|---|
| 共享底座 | G-01/G-02/G-03/G-06 | R4/PDW-00；身份展示合同 | UI层可并行；装配整合需统一 | 根壳/Token冲突 |
| 全局墨痕 | G-04/G-05/C-06 | G-01；M5 Root/Session/Runtime/Receipt合同 | 保留现有壳，G-04/G-05联合实施；C-06分面复验 | 按§13.6.1解除H-07/H-11 |
| HOME | H-01/H-02 | G-01/G-02/G-03/G-06；合法内容消费者 | 页面呈现可并行于EXP UI | G5/rights读模型不可用时只做安全空态 |
| EXP | X-01/X-04 | 全局壳；既有关系/空间读模型；DATA_CONTRACT §7 | 基础空间观察/空态可施工；S1—S4几何/配准依赖真实证据；S5依赖原图来源与权利 | H-18仅阻断高级空间能力启用 |
| EXP持久化 | X-02/X-03/X-04 | G-05；身份/Grant/RLS及空间证据合同 | 不可越过X-03权限门；受控读取可复用；真实空间证据写入/高级GIS能力须另行授权 | H-10/H-12；H-18条件性；D-03延后 |
| Studio | S-01/S-02/S-03/S-04/M5-03 | M5 Project/Root/原件/DLG/WorkRevision合同 | UI阶段呈现可与其他UI并行；生产接线受M5门控 | H-01/H-02/H-06/H-07/H-08 |
| Admin | A-01/A-02/A-03/A-04 | M5发布/审核/身份合同 | A-01呈现可并行；A-02/04依赖专业对象 | H-01/H-09/H-13 |
| WATCH | W-01/W-04 | M5发布指针/G5/rights/媒资代理 | Gallery UI可与HOME/Studio UI并行 | W-04云端rights/Storage未验证 |
| WATCH进度 | W-02/W-03 | H-03/H-04/H-05关闭与独立DB/RLS授权 | 不可提前 | H-03—H-05 |
| 个人空间 | P-01/P-03/W-05 | P-02/A-04/AUTH-01/02；个人数据合同 | 仅可做无私有数据UI结构 | H-09/H-10/H-14/H-15 |
| 跨面交接 | C-01—C-06 | G-05及目标端真实服务 | UI交接可做静态入口；真实持久化依赖各服务 | 目标端权限/资格未满足 |
| 全链 | C-04/C-05 | M5真实作品、独立Reviewer、DB/RLS、Runtime | 不可拼接并行演示 | H-01—H-10 |

**责任分配原则：** 前端共享壳Owner负责G-01—G-03/G-06；全局体验与Agent Runtime Owner负责G-04/G-05/C-06；HOME、EXP、Studio、Admin、WATCH、个人空间各自Owner负责对应Mapping；M5/身份/数据/Gate专业Owner保有专业语义和授权；QA负责可观察证据。这里的角色是责任归属，不代表已具名个人或已获得操作权限。

##### 6.1 B2最终硬依赖与施工顺序补充

1. **共享壳：** G-01/G-03/G-06可按UI依赖组织；G-02 HOME数据接入必须等合法L5/G5及主题隔离证据；G-04/G-05按§13.6.1先接真实任务，实测后解除H-07/H-11。
2. **HOME/EXP：** H-01/H-02依赖G-02；X-01关系展示依赖PDW03-H13逐边证据；X-02持久对象依赖H-12；X-03跨Owner依赖H-10。
3. **Studio/Admin：** S-02/S-04/A-02/A-04及M5-01受H-02/H-06/H-09/H-13/H-14影响；A-03受H-01/H-09独立资格/安全门限制。
4. **WATCH：** W-01/W-04仅在合法PublishedPointer/WorkRevision/G5/rights范围内；W-02/W-03必须先关闭H-03/H-04/H-05；W-05/C-05须再关闭H-09/H-10/H-14/H-15。
5. **Personal Space：** P-01/P-03可形成不读私有数据的页面结构/空态图；P-02未关闭前所有私有聚合、持久化和Agent个人数据访问保持关闭。
6. **跨面：** C-01—C-06必须使用G-05唯一Envelope/Receipt/Checkpoint层级；目标端重新鉴权；任何引用/返回锚点都不是权限凭证。
7. **全链：** C-04/M5-01必须在同一真实作品、同一Creator/Project/Root/WorkRevision中验收；不允许多个独立演示拼接。

责任角色用于专业分工。同一本地执行方按PLAN §3.4连续施工，不共享写入且无硬依赖的获准动作可并行。按工作协议§6核实授权和专业门，硬依赖阻断使用或放行时，优先实现其前置条件。

---


### 7.3 B3实施边界、回滚和禁止修改（继承原§8）
#### 8. B3实施边界、回滚和禁止修改

##### 8.1 本轮允许的文件动作

只允许更新：
- 本附属施工图册；
- V1.1总报告B3章节及附件索引；
- 根目录CURRENT状态镜像；
- MAB progress执行记录。

##### 8.2 本轮禁止修改

业务源码、页面组件、API、数据库Schema、迁移、RLS、身份/权限、Agent Runtime、D/L/G、Gate、Reviewer、Registry、Runner、CI、部署、生产DB/Storage、Provider配置与费用、作品/知识数据一律不修改。

##### 8.3 未来获授权施工的回滚原则

- UI改动：以精确commit为回退单元；保留前一main commit及可复现构建。
- API/服务改动：必须有向后兼容/版本条件、请求审计与可验证回退路径；不能用回滚恢复已经泄露的数据。
- Schema/RLS：先备份/迁移账/数据对账；明确向前修复和回滚策略；权限收紧失败时默认拒绝，不临时开放权限。
- Runtime/Runner/Gate：保持唯一执行绑定；运行配置变化须可追溯和恢复；不得并行启用第二套调度/Gate。
- 生产发布：必须独立授权，精确commit/部署SHA，逐请求验证和回退，不以Vercel READY代替业务验收。

---


## 8. 验收、独立复核与阶段准出

### 8.1 可观察验收与失败处理（继承原§7）
#### 7. 可观察验收与失败处理

##### 7.1 全平台共同验收维度

| 验收维度 | 正向证据 | 负向/失败证据 |
|---|---|---|
| 身份与权限 | 当前User对本人对象按合同访问 | 匿名、其他User、无Membership、无Grant、过期/撤销Grant拒绝 |
| Project作用域 | ACTIVE Owner/成员可访问限定Project | 跨Project、停用Project、成员撤销拒绝 |
| 精确Revision | 读取/编辑/消费指向指定Revision | 旧Revision、错误Project、已撤回对象拒绝 |
| 权利/资格 | 当前G5/consumer/purpose/scope/rights满足 | 任一缺失/过期/撤回失败关闭 |
| 幂等 | 同一请求重放得到同一业务结果 | 重放不重复创建Task/Revision/费用/行为 |
| 并发 | CAS冲突可观察且不覆盖 | 竞争写不能静默last-write-wins |
| 部分失败 | 可识别已完成与未完成步骤，按合同补偿/恢复 | 不把部分成功报告为全部成功 |
| 恢复 | 精确Checkpoint/Revision恢复 | 过期/撤权/对象删除后拒绝恢复 |
| 审计 | 责任主体、对象、Revision、动作和回执可追溯 | 缺审计/无法证明操作者时不通过 |
| 用户控制 | 用户拒绝/取消/撤权有明确结果 | 收起/静音不改变任务；拒绝建议不改舞台 |

##### 7.2 状态呈现验收

每个适用页面至少验证：
- **Loading：** 正在读取/提交；不能显示陈旧内容为当前结果。
- **Empty：** 无项目、无作品、无候选、无个人记录；说明下一步而不注入伪数据。
- **Denied：** 无权访问；不泄露对象是否存在的敏感细节（按安全合同）。
- **Expired/Revoked：** 旧Revision/权限/Grant/资格失效；清理可控缓存并重新鉴权。
- **Conflict：** CAS或并发冲突；保留用户输入，不覆盖他人新版本。
- **Partial failure：** 明确哪些步骤成功，哪些未完成；不得将整条链标记完成。
- **Retry：** 仅对幂等、可安全重试操作开放；Provider未知响应先对账。
- **Recovery：** 从服务端精确Checkpoint/Receipt恢复；不使用客户端历史作为权限依据。

##### 7.3 最低回归范围（继承PLAN R-01—R-13）

- R-01根壳/导航/Host/Footer/MobileNav唯一装配；
- R-02墨痕唯一Host、状态轴、用户控制、任务Receipt/降级；
- R-03工作面职责和唯一真源；
- R-04跨面对象/Revision/锚点/恢复；
- R-05身份、Membership、Grant、跨Owner、撤权；
- R-06Studio Project/Root/DirectorPlan/原件/D-L-G/资产/WorkRevision；
- R-07Admin审核、独立Reviewer/Gate、撤回与审计；
- R-08WATCH pointer/G5/rights/consumer/scope/媒资代理；
- R-09API-081/个人行为隔离（HOLD解除后）；
- R-10EXP Candidate/Trail/Branch/UNKNOWN/恢复；
- R-11个人数据Grant/隐私/导出删除（授权后）；
- R-12响应式/键盘/读屏/触屏/reduced-motion；
- R-13持久环境/HTTP/浏览器/Agent/Provider/CI真实运行证据。

本册不执行这些测试；它们是后续获授权批次/整合回归输入。

---


### 8.2 B3历史准出复核（2026-12-03；继承原§10.9）
#### 10.9｜B3施工图册最终准出复核（2026-12-03）

##### 10.9.1 本轮复核基线与范围

- 起始main HEAD：`4aa3b60dbd4f54cc176eed88a3f0e1ac25be7fe3`。
- 唯一施工图：本文件，文档ID `MAB-B3-BLUEPRINT-01`，沿用原路径；本轮内容版本V1.4。
- 强制入口：AGENTS、PLAN V1.49、CURRENT、AUTHORITY_INDEX、TASK_EXECUTION_PROTOCOL已按规定读取；B3输入路线中的阶段B总报告、H2报告、H1报告、MHKA-02/03、DATA/API/SECURITY/PERSISTENCE相关条款及当前main代码/测试实体已定向核验。
- Mapping：40项施工单元全部保留，未新增、删除、合并或重编号；逐项检查设计来源、专业合同、当前工程事实、依赖/责任、验收/回归、HOLD/DEFER解除条件及专业授权门，40/40均有对应内容。X-04补充基础工程落点和S1—S5条件门。
- 本轮只修订施工图及必要治理状态文件；未修改生产代码、API实现、数据库/Schema/Migration/RLS/GRANT、权限、Agent Runtime、CI配置或部署；未安装PostGIS，未生成或回填任何空间数据。

##### 10.9.2 H-17证据继承与状态统一

**最终状态：PASS / CLOSED。**

H2报告V1.0 §4—§6、§10；测试文件`tests/e2e/h1-notifications-spatial.spec.ts`（Blob SHA `72077917aea8fd44d34c12107f0a6702db7bb60a`）；通知Repository `packages/data-access/src/notification-repository.mjs`（`ac6a24c522a231838e02b7d6fce70d7095c6ddbb`）、API `apps/web/app/api/notifications/route.ts`、GlobalNav `apps/web/app/components/GlobalNav.tsx`；主CI 47089622097、隔离PG17 47089622216、HTTP/Chromium 47089622117均PASS。两个真实注册应用账户、Receipt触发、GET本人隔离、双向跨用户PATCH拒绝、事件幂等、单条/全部已读、未读数、账户A→B→A切换和禁用账户401均已验证。**不重复测试，不再保留H-17旧HOLD状态作为当前结论。** H-17关闭不外推到API-031、其他通知类型或全平台浏览器验收。

##### 10.9.3 H-18边界裁决与基础工程支撑

**H-18最终状态：PARTIAL / BLOCKED_REAL_DATA；不关闭。**

H2报告V1.0 §5—§10及H2 Migration回读证明：认证API、空数据路径、隔离Fixture关系语义、来源/版本/权利/空间适用性缺失表达、精度/时间/不确定性、文字位置不转坐标、几何不可渲染、topic-scoped覆盖统计和运行角色权限均通过。代码落点与Blob SHA见本册X-04条目；生产真实数据仍为historical_space_claims 0、claim_evidence 0、spatial_applicability非空0，PostGIS未安装。Fixture只证明结构/逻辑与安全降级，不证明真实历史空间业务正向成立。

**B3必须具备且已具备的基础支撑：**
1. 现有EXP入口与合格影像/来源展示可保留；API-018执行Session验证并经受控只读函数读取空间证据。
2. 空数据明确返回`NO_SPATIAL_CLAIMS`；服务异常明确返回503，不以未经验证数据回退。
3. claim、evidence、source/version、relation、rights/qualification、spatial applicability及uncertainty的缺失状态可被识别和披露。
4. textual_position、spatial_relation、geometry_claim严格分型；未验证几何始终`geometryRenderable=false`，不得渲染、推算或套合。
5. 应用运行角色只可EXECUTE受控函数，不可直接读取主张—证据关联表；按topic过滤的覆盖统计已由H2 Migration修复并回读。
6. 无真实数据时可安全呈现空态/缺口/UNKNOWN；该能力不依赖PostGIS，也不要求伪造数据。

**S1—S5条件性启用与验收边界：**
- S1全局配准：全幅控制依据、坐标参考、方法版本、有效范围和精度/误差资料经专业验证前禁止启用。
- S2局部配准：局部控制依据与有效窗口齐备前禁止启用；不得外推到窗口外。
- S3锚点关联：锚点身份、来源及明确关系可追溯前禁止启用；不得伪装坐标变换。
- S4解释性空间重建：真实方法、时间范围、解释证据及不确定性披露齐备前禁止启用。
- S5原图叙事：只有原图材料来源/版本/原始定位和相应展示使用权利核验通过才可启用；保留原图空间，不强制现代坐标。
- 任何子型缺少自身证据/权利/资格时均不可用或降级；隔离Fixture不得作为生产启用依据。

**H-18后续责任与关闭条件：** EXP/Knowledge/Data/API/Persistence/Security专业Owner负责真实来源、数据填充、主张—证据关系、空间适用性和权利/资格；MHKA-03/05及空间数据专业Owner负责方法、有效范围、控制依据、空间参考、精度/不确定性和验证责任。真实材料和责任明确后，才评估必要物理字段、写入/采集服务、PostGIS/几何验证/投影需求；每项变更另经专业合同与Owner授权。完成真实数据正向验证后方可解除H-18。禁止补造坐标/控制点/精度/历史边界，禁止强制套合，禁止擅自安装PostGIS、新增Schema/GIS服务或回填生产数据。

##### 10.9.4 七项准出标准最终验收

**历史快照说明（2026-12-03）：** 本节中的“ExploreWorkbench尚未接入API-018/空间面板UI接线尚未实施或运行”仅记录当时H2验收时的main状态，不代表当前main。当前Live API-018接线与空间面板状态见§6.1 X-04及§11.4.7的2026-12-20当前main刷新；历史H2测试结果仍只证明隔离Fixture/权限探针，不证明当前Live UI E2E或生产空间数据正向PASS。

| 七项准出标准 | 最终结果 | 真实证据与判断 |
|---|---|---|
| 1. 产品设计完整 | PASS | MHKA-02及唯一详细体验下位合同承载全平台行为；X-04补足S1—S5启用条件、缺失状态和安全降级，不要求开发平台自行设计。 |
| 2. 新旧设计关系闭合 | PASS | 40项施工单元保留稳定ID；原38项不变，G-07/X-04增量保留；MHKA/专业合同职责边界明确。 |
| 3. 系统支撑明确 | PASS（基础范围） | API-018、受控只读函数、Repository、关联表、权限限制、空数据/缺口/UNKNOWN和geometryRenderable=false均有当前代码、Migration、合同及H2隔离测试证据；高级几何能力明确不在当前开放范围。 |
| 4. 工程任务可执行 | PASS（基础范围） | X-04明确API/Repository/DB函数/关联表/Migration/测试落点，并明确ExploreWorkbench.tsx当前仅展示summary.visuals、尚未接入API-018；施工图给出接线目标、spatialEvidence字段、加载/空数据/401/503/缺失状态、禁止行为及验收步骤。UI接线本身尚未实施/运行，保持NOT_RUN；但开发平台无需自行决定产品/数据/权限语义。高级能力需未来数据与独立授权，不属于当前可执行批次。 |
| 5. 视觉与行为可判定 | PASS | S1—S5条件、无数据/缺字段/未验证几何/服务失败/权利不明时的状态和预期行为明确；H2已覆盖核心负向路径。 |
| 6. 追溯与文件治理完整 | PASS | 40项Mapping、MHKA、专业合同、代码、测试、H2报告和本册均有稳定路径/版本/证据引用；本册仍是唯一施工图。 |
| 7. 未决事项真实受控 | PASS | H-17 PASS/CLOSED；H-18仍PARTIAL/BLOCKED_REAL_DATA并具备范围、责任、禁止行为、重启和关闭条件；H-01—H-16/D-01—D-03原状态继续保留。 |

**最终准出结论：** 七项标准均满足B3施工图交付深度，B3正式状态为`B3_PASS / SEVEN_CRITERIA_RECHECK_PASS_WITH_CONDITIONAL_CAPABILITIES / B4_READY_PENDING_OWNER_AUTHORIZATION / NON_AUTHORIZING`。这里的PASS只表示施工图达到开发平台直接接手基础工程任务的深度；不表示H-18真实数据闭合、不表示S1—S4已实现、不表示全平台运行验收完成，也不构成代码/生产施工授权。

##### 10.9.5 B4与后续阶段门

按PLAN §7.1，B0 PASS、B1/B2 PASS_WITH_LIMITATIONS及本轮B3 PASS的必要前置已满足，B4具备准入条件。**B4尚未启动**，须等待Owner明确授权；本轮不执行B4/B5/H3/H4或阶段C。H-18真实数据正向验证、空间高级能力专业评估与实现作为后续条件性任务保留；全平台真实浏览器/多视口/无障碍回归按H-16及B4/后续验收安排保持NOT_RUN，不伪装为已运行PASS。



---


### 8.3 历史技术完整性审查与准入判断（原§15；2026-12-05快照）

> **历史状态说明（2026-12-05）：** 本节表格、原§15.2及其STC-06未获启动结论，均是V1.5形成时的阶段C准入历史快照。后续Owner已按PLAN §3.4完成阶段C启动授权；当前阶段C按既有授权进入工程实施与验证，STC-06集成验收尚未完成，MAB第五步属于STC-06内嵌专项。当前状态以PLAN V3.59 §3.4及CURRENT为准。历史表中的PARTIAL/FAIL只保留其当时审查结论，不代表2026-12-17实时工程状态；未被后续正式证据解除的技术限制继续有效。

#### 15. 技术完整性独立审查与准入判断

| 审查领域 | 当前复核结果 | Stage C关闭条件 |
|---|---|---|
| UI合同 | PARTIAL | 六工作面按§11完成屏幕级复现 |
| 组件合同 | PARTIAL | 组件输入输出、装配和适配器明确 |
| 状态合同 | FAIL | Demo/Live状态分离，持久化与恢复闭合 |
| API合同 | PARTIAL | 按§13.3固定请求/响应/错误/权限 |
| 数据Schema | FAIL | EXP/Watch/Personal缺口按§13.4完成迁移设计和验证 |
| RLS/GRANT | FAIL | 9张表RLS与策略、GRANT逐表闭合 |
| Agent Runtime | PARTIAL | 唯一Host接入现有Runtime/M5并有真实事件回执 |
| Demo合同 | FAIL | 六工作面Demo全交互、无Live调用、可恢复 |
| 路由合同 | PARTIAL | 六条跨面旅程传递typed refs、Revision和returnAnchor |
| 部署合同 | PARTIAL | 历史部署成功；本轮未重新执行当前生产HTTP/浏览器验证 |
| 测试合同 | PARTIAL | 原有测试只覆盖旧范围；新增Demo/Live隔离与全旅程测试 |

##### 15.1 质量闸门新规则

1. 组件存在≠页面装配正确。
2. 页面路由200≠产品体验通过。
3. API存在≠API合同完整。
4. Schema存在≠数据生命周期闭合。
5. RLS策略存在≠RLS生效。
6. CI通过≠PDW体验符合。
7. Adapter注册≠Agent Runtime接线。
8. 正确显示HOLD≠完成产品体验。
9. Demo体验通过≠Live业务通过。
10. 生产部署成功≠Owner体验签收。

##### 15.2 历史阶段C准入结论（2026-12-05）

- **Live-first施工目标：** 六工作面均按真实系统能力建设；LIVE_TEST可作为Owner首用户体验环境。不得建设或交付独立Demo产品。
- **M5既有生产能力接续：** 在任何重建或新增同类服务前，必须先完成M5→PDW生产能力接续审查；已存在且满足合同的能力优先KEEP，需适配者ADAPT，确实缺失者才ADD。
- **真实测试环境准入：** LIVE_TEST的身份、服务、持久化、权限与运行证据须按§12.1—§12.4核验；未解除的专业HOLD继续阻断对应动作，不阻断无依赖的已获准真实能力建设。
- **历史准入结论（2026-12-05）：** 本版当时不表示STC-06已获启动；须先完成依据清理后的M5→PDW生产能力接续审查，并由Owner按更新后的PLAN确认准入。该结论已由后续Owner阶段C授权及PLAN V3.59 §3.4当前状态取代；STC-06集成验收仍未完成。


## 9. 本地执行方交接与施工使用说明
#### 16. 本地开发平台统一交接书

##### 16.1 唯一工程入口

- 仓库：xiezuojie03-web/mohen-agent-2.0
- 分支：main
- 当前施工计划：tasks/implementation/MAB/PLAN.md（main现行正文）
- 唯一B3施工图：tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md（内容版本见本册首页）
- 唯一阶段B总报告：tasks/results/MAB/墨痕_全平台统一工程交接审查与实施基线_20261201_V1.1.md（内容版本V1.13）
- PDW屏幕级体验基线：tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html
- 生产环境：https://mohen-agent-2-0.vercel.app
- Supabase项目：fwrhxddcpkibsnmddcfl

##### 16.2 按批读取

STC-06本地入口依AGENTS §2及PLAN §4.2 STC06-HANDOFF-01，见 [总包](../STC-06/README.md)。只定位当前卡对应的Mapping、稳定条款、直接专业合同与源码。旧编号可作检索词，按§0.4—0.5定位现行正文。涉及屏幕体验时只对照R4相应场景和直接签收要求。出现定义、例外或证据冲突，再沿该项引用核对原件，无须通读本册或阶段B报告。

##### 16.3 施工边界

- 不重新设计产品，不修改PDW签收原型。
- 不得沿用Studio旧三栏主体。
- 不得把HOME做成六个视角按钮。
- 不得把EXP做成普通搜索表单。
- 不得把Admin做成只有侧边栏和静态队列。
- 不得把Personal Space做成账户资料页。
- 不得把WATCH做成列表加播放器。
- 不得把MoHen做成静态悬浮按钮或六个独立Bot。
- 不得创建第二套WorkRevision、PublishedPointer、Delegation、ExecutionReceipt或M5生产链。
- 不得用Demo数据写入Live；不得使用生产service_role或postgres连接作为浏览器数据通道。
- 不得在未授权情况下修改生产代码、数据库、RLS/GRANT、Storage、Vercel或执行付费模型调用。
- 所有新增数据库迁移必须先核对现有Schema、迁移顺序、legacy行和回滚方案；不得自动回填未知Owner或Revision。
- 所有HOLD必须有责任门、解除证据和责任方；不得由本地开发平台自行解除。

##### 16.4 施工交付格式

每个STC任务在原回执中按下列项目提供证据。已有证据直接链接，未适用项合并说明，未验证项保留状态。无需为每张卡重复编写十份材料。
1. 修改文件清单和Commit；
2. 设计基线逐项映射；
3. 组件装配图/状态转换/数据源；
4. API请求/响应/错误/权限；
5. Schema/PK/FK/索引/生命周期；
6. RLS/GRANT和负向权限测试；
7. Demo全交互证据；
8. Live数据证据或明确HOLD；
9. 跨工作面typed refs/Receipt/returnAnchor证据；
10. 回归测试和NOT_VERIFIED列表。

##### 16.5 最终交接判定

本B3是当前唯一全平台工程施工图册，按现行PLAN §3.4及Mapping责任映射服务于STC-00—06。阶段C已按既有Owner授权进入工程实施与验证；本次B3更新不创建、撤销或扩大阶段C授权。STC-06仍承担全平台真实系统集成、回归、最终验收与Owner签收职责，当前集成验收尚未完成；MAB第五步是STC-06内嵌专项，与PLAN §3.3的B3工作项第五项不是同一任务。任何代码、数据库/Migration、RLS/GRANT、Storage、Runtime、生产数据或部署操作仍须按PLAN及专业合同取得相应任务级/专项授权；HOLD/DEFER/NOT_RUN/NOT_VERIFIED及G0—G5专业Gate均不因B3修订自动解除。Demo/UI施工不得绕过真实权限与数据安全要求。

---


## 附录A｜当前工程事实与证据索引

### A.1 原工程基线证据与当前main核验记录（继承原§1）
#### 1. 工程基线证据与当前main核验

##### 1.1 本轮定点回读结论

本轮增量核验以各源码文件的main Blob SHA为证据，不以旧main HEAD快照代替当前事实。原E-01—E-29记录保留其形成时的精确SHA；本轮补充E-30—E-33核验B-01/B-02关键路径。文档规范提交未修改生产源码；SHA一致只证明源码版本继承，不证明运行环境、数据库或部署状态。

| 证据ID | 当前main路径 | Blob SHA | 本册用途/当前事实 |
|---|---|---|---|
| E-01 | `apps/web/app/layout.tsx` | `837c8451e905cdc110343a2fdfe2902e0dec3d5d` | 根布局仅导入样式并挂GlobalNav与children；没有全局Footer/MobileNav/MohenHost装配 |
| E-02 | `apps/web/app/components/GlobalNav.tsx` | `758c0fb9f25c8f2807a1ff26290095f2aa64d6a5` | 导航/Session展示、登录退出及角色摘要；不承担服务端授权 |
| E-03 | `apps/web/app/studio/page.tsx` | `4cb36fc1f8cfa9b3e30ef12ae37b3ebb1fbb5530` | Studio入口与Session前置 |
| E-04 | `apps/web/app/studio/StudioWorkbench.tsx` | `9150a48d4988681172c45d3452444659ef061cb4` | Studio当前四阶段工作台及既有任务/研究/生产/恢复/作品调用入口 |
| E-05 | `apps/web/app/api/studio/projects/route.ts` | `fce4a26173e52de66e541057a7b6666435311e27` | 从服务端Session取身份并经签名数据库会话访问Project |
| E-06 | `apps/web/app/explore/page.tsx` | `d83802ee3579acd986857bbf78b4fd5822614aab` | EXP读取生产关系摘要 |
| E-07 | `apps/web/app/explore/ExploreWorkbench.tsx` | `eb903e1d504b58fc5b515176457a23855a5a8cec` | EXP局部工作台/关系展示与会话交互 |
| E-08 | `apps/web/app/api/explore/sessions/[id]/route.ts` | `93aeb110d34dd9fa3ae2ef5be609b86ab1290b1f` | EXP Session GET/PATCH；调用ownership helper |
| E-09 | `apps/web/lib/ownership.ts` | `0c6645b473ff2281bd07820ea1c0450dd9c8dffb` | 当前canAccess允许Owner或Operator；跨Owner私有访问HOLD |
| E-10 | `apps/web/app/admin/page.tsx` | `b182ab4bc141d9d40acfdd10af54fcd32888fd88` | Admin页面入口 |
| E-11 | `apps/web/app/admin/AdminWorkbench.tsx` | `9acf3f1728efce66210de17252c4389651cf2f29` | 当前九入口旧导航与既有工作台 |
| E-12 | `apps/web/app/api/admin/publications/route.ts` | `4704373c011f4c4ab3f5c9a302b7262bdc260c84` | Operator服务端校验及出版处理入口 |
| E-13 | `apps/web/app/watch/WatchGallery.tsx` | `a5853538b903944f3eb6a584936cf5b08b857c60` | WATCH Gallery/作品消费前端 |
| E-14 | `apps/web/app/api/works/published/route.ts` | `4c5414668941eb72b46f055442211ff4c46e1908` | 作品列表使用listWatchEligible |
| E-15 | `apps/web/app/api/watch/sessions/route.ts` | `bacbfd73ff4af3a0118d7ab9e1aca0a85075d8f7` | API-081进度GET/POST当前调用listPublished，H-03/H-05 HOLD |
| E-16 | `apps/web/app/api/works/media/[assetId]/route.ts` | `1f54c0611d0b27839d4a1dd4719919f112bcf53f` | 私有媒资逐请求资格/资产/权利/原件/hash守卫 |
| E-17 | `apps/web/lib/publication.ts` | `08e0085fdc72b1ba24cef38426ccf9e6e5210666` | 作品/发布数据访问；区分listPublished与listWatchEligible |
| E-18 | `apps/web/lib/publication-watch-sql.mjs` | `3188dc18488b0b15968f32c23e36f9e1ffd63d24` | WATCH发布指针读路径共享SQL；不写入/签发资格 |
| E-19 | `apps/web/lib/formal-publication-chain.ts` | `4962b42216ca79705d8a575953745875937ab527` | Studio/Admin正式出版链适配；隔离DB验证边界不可扩大 |
| E-20 | `apps/web/lib/work-publish-qualification.ts` | `144fd429667c0b5a119623386b531054d8ba5ea8` | 独立G5消费资格检查；不由Admin UI替代 |
| E-21 | `apps/web/app/api/studio/works/[id]/revisions/route.ts` | `2d52f4f321306aba0dc551bb84f5ecc8c5f84a31` | WorkRevision提交入口，现有guard/Session/commit服务 |
| E-22 | `supabase/migrations/202611020900_kad1_watch_revision_isolation.sql` | `0ad5228266f5226aa89341801e0cce014c15b945` | 文件头明确DESIGN TARGET / NOT APPLIED；不得推定迁移已应用 |
| E-23 | `specs/KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT.md` | `c61c080fd6b8a0671c457869041afd3645ac94c0` | 13类资产、唯一正文/不可变Revision/CAS/幂等/来源权利使用史目标合同；需Owner授权后才可激活 |
| E-24 | `specs/AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT.md` | `5fea854f0a1f99d69274ce2a0be652ae7d8911aa` | 19 Skill/63方法与工具路由目标合同；非当前Runtime激活证明 |
| E-25 | `specs/experience-ui/H1_H2_H3_AND_COMPONENTS_CONTRACT.md` | `fe8cfd73f65fe79fd77c689aa0743db4b3a0186a` | H1/H2/H3及19组件方法/职责合同；不改变D/L/G资格 |
| E-26 | `specs/data-production/contracts/ENGINEERING_HANDOFF_CONTRACT.md` | `cecfbfd8ee08a4513ff45342c9d9ff3514f909d7` | 六阶段工程衔接目标合同，明确DESIGN_TARGET_NOT_APPLIED |
| E-27 | `apps/web/app/page.tsx` | `541eb82156d563ddc0ba8d8acb012c730442cea6` | `4dfb221898b49e5b48eb54948c0344a6150995d1` | 当前首页为门户Hero/模式入口卡/占位内容，不是签收HOME发现舞台 |
| E-28 | `apps/web/lib/mohen-agent/research.ts` | `a797c16c9af86324aa2e99eb1e9a6525a4b408fe` | 既有问答研究核心链路；只提供检索材料驱动回答，不是全局Agent Host |
| E-29 | `apps/web/app/api/mohen/ask/route.ts` | `0fd4c7a3a240be869c2abd3b60201d0d6f8c30fd` | 即时问答API入口；不可包装为全局Context/任务Runtime |
| E-30 | `apps/web/app/api/search/route.ts` | `889350f839b7a98a459ead813aeb2c7274087c63` | API-031；使用retrieveMaterials/listWatchEligible，已有部分公开合格内容检索 |
| E-31 | `apps/web/app/api/notifications/route.ts` | `a05823b58c050aa1bd18e897a8b5efcec0a6d834` | API-022；guardRoute后查询public.notifications，未见显式Principal/Owner过滤 |
| E-32 | `apps/web/lib/guard.ts` | `1c0e00e2cb3d8158858366ed94c515df4625314f` | guardRoute(null,null)仅检查当前Session，不执行资源Owner核验 |
| E-33 | `apps/web/lib/read-model-bridge.ts` | `1243e3f470ae554ac763a814b4bc83e4e3f30ee3` | `1243e3f470ae554ac763a814b4bc83e4e3f30ee3` | ProductionVisual为影像/出处/许可等元数据，TimelineEvent含年代/precision；未证明配准/几何控制依据 |

##### 1.2 工程状态的准确解释

- `CODE_PRESENT`：路径和调用代码存在；不代表运行环境接线、权限、数据或完整用户旅程通过。
- `PARTIAL`：只实现部分目标行为；其余部分仍按Mapping标记。
- `DESIGN_ONLY / NOT_IMPLEMENTED`：有签收设计或合同，无可确认的生产实现。
- `HOLD`：具体业务动作不得继续，不能通过UI绕开。
- `NOT_RUN`：未运行，不等于失败；也不等于通过。
- `NOT_VERIFIED`：当前证据不能证明目标环境状态。

##### 1.3 尚未取得的工程证据

本轮已对关联Supabase项目执行只读Catalog/Schema/GRANT/RLS policy/表行数及migration ledger核验；当前migration ledger工具返回的最新版本为`20261120045054`（d00_preview_service_login_roles）。未执行应用运行身份验证、Storage真实对象核验、生产部署SHA、浏览器运行、真实Provider/Agent事件、HTTP/E2E或当前CI；以上继续保持NOT_RUN/NOT_VERIFIED。数据库目录核验不等于应用连接角色或API运行通过。

---

##### 1.5 本轮PDW融合后现行规范与治理入口SHA冻结

以下为本轮正式规范融合后从main回读的当前Blob SHA；如后续提交修改任何文件，必须同步重新读取并更新索引，不得沿用旧SHA。

| 文件 | 当前Blob SHA |
|---|---|
| `AGENTS.md` | `c363ebc036672fff0fd3c3eae8a910adfd5cdfd2` |
| `OWNERSHIP_MAP.md` | `39a1a1553158172ca4655590a439be3323b81d97` |
| `tasks/implementation/MAB/PLAN.md` V1.48 | `8d5e908001c6a6563d8b74c702dd5a3b4d85b80b` |
| `tasks/implementation/MAB/AUTHORITY_INDEX.md` | 以main当前回读为准（避免本册与权威索引相互引用形成循环SHA） |
| `CURRENT.md` | `155e04737b1f02b9b10d6402f3f6da3df7b52502` |
| `governance/mhka/MHKA-00_Governance_Charter.md` | `be31cdadb3233ed8d6a3c7fc4a0be39ccf0db3e7` |
| `governance/mhka/MHKA-02_Humanistic_Product_and_Experience.md` | `a7ecadcfd2c5a7dc5bdab4365733f933eda926ab` |
| `governance/mhka/MHKA-03_Knowledge_World_and_Data_Architecture.md` | `337647e00de9d1e7927eb130bc16e4465eb3d4b3` |
| `governance/mhka/MHKA-05_Software_Engineering_and_Operations.md` | `c8b179659ff983a1bb0c4069dbfc4e61e246cb49` |
| `specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` | `cb096f2affd53a99f8ce0c07334acae794c9638e` |
| `specs/DATA_CONTRACT.md` | `58f3e6ebd420f4fd734203714976f0b1fc3600eb` |
| `specs/EXPERIENCE_CONTRACT.md` | `16ecd7c54af27a2a7e38f7932927fce3cde540b7` |
| `specs/API_TOOL_CONTRACT.md` | `c9ff0c69b2ad043b739f8a87c48236d0006a8e79` |
| `specs/SECURITY_ACCESS_CONTRACT.md` | `9ec3e4233035d5d6382714a2ad5898248e52baf4` |
| `specs/data-production/PERSISTENCE_BINDING_CONTRACT.md` | `7a2c840216beea12e868c473e4d75dce3dfaf053` |
| `specs/AGENT_CONTRACT.md` | `55acae846b894bedd1337c51e7bf698f04bb3610` |
| `tasks/results/MAB/墨痕_PDW实质融合与B0-B3接续复核报告_20261203_V1.0.md` | `73e48f001738091fb77ad6b8e5a887a4328cbc7c` |

B3施工图册自身Blob SHA、阶段B总报告Blob SHA和索引最终SHA在最后一次提交后由AUTHORITY_INDEX及progress最终回读登记；不得在本表预写自引用SHA。

##### 1.4 B3初始核验基线SHA冻结（历史快照；仅对应本轮开始时的源码/合同版本）

**MHKA-00—05当前权威：**

| 文件 | 当前Blob SHA |
|---|---|
| MHKA-00 Governance Charter | `be31cdadb3233ed8d6a3c7fc4a0be39ccf0db3e7` |
| MHKA-01 Value and Strategy | `2fe9641cdfb0d354300c2cc464e893ebddf21b74` |
| MHKA-02 Humanistic Product and Experience（PDW融合后） | `0ddf569f9d38164d95401e6d9be3c67748fffa8d` |
| MHKA-03 Knowledge World and Data Architecture（PDW融合后） | `337647e00de9d1e7927eb130bc16e4465eb3d4b3` |
| MHKA-04 Agent and Professional Capabilities | `1adfc849a2643deea5bf4bbf6c76464808df9a83` |
| MHKA-05 Software Engineering and Operations（PDW融合后） | `c8b179659ff983a1bb0c4069dbfc4e61e246cb49` |

**B0.3八份现行专业合同：**

| 合同简称 | 文件 | 当前Blob SHA | 本册主要适用范围 |
|---|---|---|---|
| EXPERIENCE | `specs/EXPERIENCE_CONTRACT.md` | `16ecd7c54af27a2a7e38f7932927fce3cde540b7` | EXP八对象/事件、ContextEnvelope、TaskReceipt、双组件范围 |
| SECURITY | `specs/SECURITY_ACCESS_CONTRACT.md` | `7861dd346780c15267f486d95b5ad071d36bd4b0` | Principal/Account、ProductLevel、PersonalDataGrant、Reviewer/Operator与撤权 |
| API | `specs/API_TOOL_CONTRACT.md` | `41f3fb939b30bdaaab68f62609d896c9b379d4a2` | Personal Space/EXP/Admin操作、Context传输、API-081目标合同 |
| PERSISTENCE | `specs/data-production/PERSISTENCE_BINDING_CONTRACT.md` | `7b4ac4de3db4f92bd0fbd84a462f5ba7fb8de57f` | A—H个人对象、EXP/Admin/WATCH物理映射、历史孤儿隔离 |
| AGENT | `specs/AGENT_CONTRACT.md` | `55acae846b894bedd1337c51e7bf698f04bb3610` | 全局Agent Context Projection与工作面情境 |
| AGENT_PRO | `specs/AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT.md` | `1d7a3fdb46302a3c6607bc47ced424a6c1f347e3` | DelegationEnvelope、ExecutionReceipt、Checkpoint、63方法/19 Skill |
| KALC | `specs/KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT.md` | `ea96bd0c5519e2f2dd0470f67daf841489ea44d7` | 13类资产、WorkRevision、发布/消费与治理对象引用 |
| H1/H2/H3 | `specs/experience-ui/H1_H2_H3_AND_COMPONENTS_CONTRACT.md` | `2f92da3bbdce5ae98fdd53980eb719e1bca25afb` | 五母题、导演判断、19个I组件及三工作面双组件 |

ENGINEERING_HANDOFF_CONTRACT（`specs/data-production/contracts/ENGINEERING_HANDOFF_CONTRACT.md`，Blob `cecfbfd8ee08a4513ff45342c9d9ff3514f909d7`）作为交接辅助规范保持不变，不计入B0.3八份增量修订合同。各Mapping按其实际领域只引用适用合同，不将合同列表当作所有条目均需全量适用。

**关键工程事实继承（B1起始基线历史快照，不代表2026-12-20 main现状）：** E-01—E-65沿B1精确范围继承；B1 HEAD至B3起始HEAD的13个提交未改生产源码/测试/迁移/PDW/专业合同。该历史时点的HOME事实曾记录为G5 visual_stage=0、27项精确键匹配0、Bridge仅四类且未传topicKey；该HOME事实已由本册§11.3.5的2026-12-20 main静态源码复核替代，不得作为当前工程状态引用。其余API-081、watch_sessions、explore_sessions、RLS、EXP Operator、Personal Space及PDW03-H13事实继续按原核验时点和原报告范围理解。以上是历史工程证据，不是本轮运行验证。 


### A.2 M5→PDW生产能力接续审查事实快照（继承原§18.1、§18.2、§18.5；均为各自标注日期的历史时点，不代表2026-12-17实时状态）
#### 18. M5→PDW生产能力接续审查结果（MAB-M5-PDW-LIVE-CONTINUITY-01）

##### 18.1 已证实的M5既有能力

2026-12-08对main代码与当前Supabase云端数据库只读核验，确认M5既有真实业务资产包括：17个Studio项目、44个研究任务、331个研究事件、112个资产主记录、113个资产修订、21个public导演方案、3个Studio导演方案封套、16个作品、24个作品修订、6个PublishedPointer及146条D00—D05生产运行记录。相关记录集中在2026-10-17至2026-11-22；当前不能据此推定生产链仍在持续运行。

M5生产代码仍包括：
- 项目/研究：studio.projects、public.research_tasks、public.research_events、/api/studio/projects、/api/studio/research-tasks；
- 真实研究与检索：lib/mohen-agent/research.ts、/api/mohen/ask、/api/explore/search；
- D00—D05：pipelines/data-production/run.mjs、Registry、Runner、apps/web/lib/studio-production.ts；
- 导演方案：/api/studio/director-plans、apps/web/lib/studio-director.ts；
- 作品与修订：createWorkDraft、commitWorkRevision、publication.works、publication.work_revisions；
- 投稿/审核/发布：ensureStudioWorkQualification、formalSubmit、formalDecide、formalPublish及PublishedPointer。


##### 18.2 PDW工作面接续分类（2026-12-11当前状态；旧2026-12-08分类已更新）

| 工作面/能力 | 当前真实接续 | 本册施工要求 |
|---|---|---|
| HOME | G5读模型action存在；Live逐卡TypedRef缺失，Live卡片被明确置空；R4漫游舞台与六视角交互已实现 | 复用G5真源，补逐卡TypedRef/Revision/资格和返回锚点；责任STC-02，不另建内容源 |
| EXP | Live已调用/api/explore/search与/api/explore/spatial；会话创建/读取/标题归档API存在，但事件追加、Trail/Branch持久化缺失 | 保留现有Session与检索服务；补事件持久化与刷新恢复；责任STC-02 |
| Studio | Project/ResearchTask/来源获取/Production/DirectorPlan/Work等真实API及生产数据存在；Live修订历史/编辑/恢复仍受H-08限制 | KEEP/ADAPT M5服务与对象；补接既有能力，不重建创作引擎；责任STC-03 |
| Admin | 真实访问治理、质控规则、治理动作账本、治理记录索引API和数据表存在；Owner/Agent/Risk队列、ImpactAssessment等仍有NOT_CONNECTED/HOLD | 保留真实治理服务；只补未接通投影/业务路由，不创建第二治理真源；责任STC-03 |
| WATCH | /api/works/published及媒资权利代理真实存在；/api/watch/sessions与生产Schema字段不匹配；收藏/札记/继续体验按钮disabled | 保留发布目录/PublishedPointer/WorkRevision；修复API-081既有目标模型与权限，接通Personal API；责任STC-05 |
| Personal Space | G1/G2/G3生产Schema和API真实存在；Live已读取Principal、Save、Collection、ActionNote、Tag、Grant；兴趣/继续/旅程/候选仍HOLD | 复用当前G1—G3，不重建；仅对缺失的兴趣/Resume/Journey服务按原STC-04范围施工 |
| 全局MoHen | 唯一Host和六个工作面Adapter注册均存在；Host Live不请求/api/mohen/*；/api/mohen/ask为独立同步研究问答，不是任务Runtime | 复用M5 AgentRuntime/ExperienceEngine/ResearchTask/Receipt，完成Host接线；不重建M5 |


##### 18.5 2026-12-11当前main/生产/CI/部署证据快照

**权威版本与部署**

- 本次核查前的权威输入基线：main HEAD 4d1907e3e1c8a3a2bd61ab0efae8167a3b44f561、PLAN V1.79（Blob 633893813213a1cbe3eb5312ecebc79d926c62e5）、B3 V1.21（Blob cd95ae0ef8b3515e6267007c167eb8719e54bc8a）。本次文档交付后唯一PLAN为V1.80、B3为V1.22；R4唯一原型路径仍为tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html，Blob 0102249b419409ee6696347db81ce9527b0e9435。
- 最近一次已完成的GitHub ci工作流run 48791779921在最终证据修订commit 5277993c90e110480bc8311bee157e63101d3164上结论success；此前文档交付commit 4943716bcfaa15a1f277bae57cf668069900c603的run 48788536443亦success。这只证明ci工作流通过，不替代独立的MAB M1 isolated authenticated HTTP acceptance工作流。
- MAB M1 isolated authenticated HTTP acceptance最近一次run 48680146077在commit 7c301d1496083bfec0f6b0be48b0950047ce1bb1结论failure；当前HEAD尚无该独立工作流的新运行记录，必须保留为独立未关闭CI证据。
- 当前生产Vercel部署dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM状态READY，部署代码commit 7c301d1496083bfec0f6b0be48b0950047ce1bb1；main HEAD后续提交包含文档/证据更新，不能声称该部署已经包含4d1907e3后的文档内容。READY不代表业务链/Owner验收通过。
- 全平台真实浏览器跨面交互验收本轮未执行，状态NOT_VERIFIED；Owner最终签收NOT_RUN。此前Personal/Admin局部线上无头浏览器报告仅证明其专项范围，不能替代STC-06同一真实对象的完整跨面旅程。

**生产数据当前值（2026-12-11只读查询）**

| 对象 | 当前行数 |
|---|---:|
| studio.projects | 35 |
| public.research_tasks | 63 |
| public.research_events | 465 |
| studio.asset_heads / studio.asset_revisions | 137 / 138 |
| public.director_plans / studio.director_plans | 21 / 3 |
| studio.delegations / studio.execution_receipts | 27 / 28 |
| public.study_asset_receipts | 535 |
| publication.works / publication.work_revisions / publication.published_pointers | 18 / 26 / 6 |
| control.production_runs / control.gate_audits | 152 / 820 |
| identity表 / personal表 | 7 / 12 |
| identity.principals / identity.principal_accounts | 3 / 3 |
| identity.access_requests / governance_grants / invites / access_events / project_memberships | 0 / 0 / 0 / 0 / 0 |
| personal.personal_saves / personal.personal_collections / personal.personal_collection_items | 3 / 8 / 1 |
| personal.personal_action_notes / personal.personal_tags / personal.personal_tag_assignments | 7 / 8 / 1 |
| personal.personal_data_grants / personal.personal_data_grant_events | 0 / 0 |
| personal.grant_grantee_registry / grant_purpose_registry / typed_ref_registry / write_receipts | 0 / 0 / 1 / 12 |
| public.explore_sessions / public.watch_sessions | 1 / 2 |

ProductionRun状态为14 PASS、54 HOLD、16 FAILED、68 RUNNING；GateAudit中109条independent_gate、711条legacy_untrusted。历史RUNNING不得直接当作活跃执行；legacy_untrusted不得当作有效资格证据。

**迁移账本差异**

当前生产迁移账本50条，最新登记版本20261209140000。G1—G3 Personal三份迁移和Admin访问治理/质控治理两份迁移已按历史Owner授权手工应用并在生产Schema中核实存在，但未补登记migration ledger。该事实必须在施工/回滚时单独处理：不得伪造登记、不得盲目重放、不得仅凭main存在迁移文件推断生产已应用。其他未登记迁移文件逐项按物理Schema核对，不得扩大推断。

**安全与权限事实**

- 历史快照（现状见H-09）记录11张非public业务表RLS关闭，9张有Policy定义但未启用，2张无Policy；对anon/authenticated均无对应Schema USAGE及直接表级CRUD权限。
- public.explore_sessions与public.watch_sessions RLS开启但0 Policy，同时anon/authenticated具有表级CRUD GRANT；无Policy时普通角色行访问默认拒绝，但这不是完成安全验收。
- mohen_app_runtime、mohen_execution_authority、mohen_gate_authority、mohen_gate_signer均NOLOGIN且NOBYPASSRLS；service_role、postgres具BYPASSRLS。
- Advisor Critical告警保持；不得把“没有直接GRANT”写成安全已解决，也不得把RLS关闭直接写成匿名已成功读取。

**当前STC-06判定**

STC-06继续为STC06_IMPLEMENTATION_IN_PROGRESS / STC06_INTEGRATION_ACCEPTANCE_NOT_READY；本轮V1.23补齐的目标合同见§11.6.14、§11.7.10、§13.5.1、§13.6.1和§18.6，不代表对应工程能力已实现。M5真实能力仍存在，PDW接续以KEEP/ADAPT为主；当前明确缺口包括HOME Live逐卡TypedRef、EXP会话事件持久化、Studio Live修订历史/恢复、Admin部分队列/ImpactAssessment、Personal兴趣/继续/旅程服务、WATCH进度Schema/API不匹配与C-05禁用、全局MoHen Host Live Runtime未接线。前序STC责任保持原归属；生产备份/可验证还原、RLS/GRANT/Storage/Runtime专业HOLD、独立CI工作流及全平台浏览器验收不得被本次文档修订伪装成PASS。


## 附录B｜Owner正式决策与权威裁决记录

本附录保留Owner原始裁决及其适用范围；正文只承载当前有效原则，不以本附录中的历史事实快照替代当前工程状态。

#### 17. Owner正式裁决｜Live-first与M5生产能力接续（MAB-LIVE-FIRST-01，2026-12-08）

##### 17.1 唯一产品建设目标

本册全部工作面、全局MoHen、跨工作面连接和验收均以**真实系统能力**为建设目标。PDW-00—06及R4定义产品体验；不得将Demo、模拟业务闭环、DemoSession或Fixture产品化为独立交付阶段。历史章节中出现的“Demo UI/完整Demo/DEMO_PASS”等表述，均按本节和§12重新解释：仅可指工程测试夹具或历史证据，不再构成当前产品施工范围、批次准出条件或Owner验收前置。

##### 17.2 真实测试账户与测试数据

允许使用专用测试账户、少量预置测试资料/作品和隔离测试环境让Owner真实体验。测试账户必须通过真实认证，使用真实服务/API、数据库持久化、权限校验、业务状态机、任务执行及作品版本链；预置数据必须真实写入并可审计。测试账户不是DemoActor，测试作品不是静态Fixture。测试环境可非生产，但业务行为必须真实。

##### 17.3 M5→PDW生产能力接续原则

M5既有研究、创作、任务执行、资产、版本、发布和治理能力不得因PDW界面更新而默认废弃或重建。先对照M5现有代码/API/数据库对象/运行条件，逐项分类：
- INHERIT_AS_IS：现有能力符合现行专业合同，可直接接入PDW；
- ADAPT_TO_PDW：能力真实存在，只需适配新界面、上下文、对象/Revision或工作流；
- BLOCKED_BY_AUTHORITY_OR_ENVIRONMENT：能力存在但被明确的生产授权、权限、数据或环境门阻断；
- GENUINELY_MISSING：经代码、接口、数据和运行证据确认确实缺失，才允许列为新增工程；
- RETIRED_OR_DUPLICATE：有明确证据证明已废弃或重复，方可提出替换/退役。
不得仅因新UI暂未调用、某条Live链路HOLD或测试数据不足，就认定M5能力不存在。

##### 17.4 STC-06启动前置审查

M5→PDW生产能力接续审查已完成，并由2026-12-09独立审计报告`tasks/results/MAB/STC06_M5_PDW_能力继承与真实接续断点审计报告_20261209_V1.0.md`更新。Owner已授权以现有Supabase生产库＋Vercel部署作为真实Owner体验入口（`MAB-LIVE-FIRST-PROD-ACCEPT-01`），不再要求新建LIVE_TEST云端环境；不得再引用旧LIVE_TEST环境前置或“当前生产库不得用于Owner真实体验”的历史口径。该授权只允许在既定操作约束内开展Owner真实体验，不等于授权修改生产Schema/Migration/RLS/GRANT/Storage/Runtime/Provider/Vercel配置或部署。M5既有能力必须优先KEEP/ADAPT；不得因PDW界面未接入推定能力不存在。当前STC-06处于实施中，集成验收未就绪；当前备份/还原证据仍为PARTIAL，跨Owner/匿名负向证明未验证，CI Auth Coverage失败，均须按PLAN V1.76 §7.2关闭或保留明确HOLD。

##### 17.5 禁止事项与授权边界

禁止以Demo完成、Demo E2E通过、Fixture齐备或模拟跨面流程通过作为产品准出或STC-06启动条件；禁止为了Live-first而绕过生产迁移、RLS/GRANT、Storage、Agent Runtime、费用、数据权利和部署授权。未获生产授权的能力可先在真实隔离测试环境实现和验证；生产激活仍按对应专业门单独审批。

##### 17.6 本节优先级

本节为Owner于2026-12-08作出的任务级正式裁决，优先于本册此前任何与Demo产品阶段、Demo产品准出、Live后续再接入相冲突的旧文字；旧章节只保留历史设计/工程记录身份。不得据此改写PDW已签收设计内容或MHKA-00—05架构权威。



###### 18.5.1 2026-12-11后续文档/CI/部署核验（仅更新代码提交与CI，不刷新生产数据库）

- 当前main HEAD：`e3e9b319739ef81297320bd95cbbe8fe5ad63292`；唯一PLAN V1.82（Blob `abf98fe6661530353109325de06871845be4a8bb`）；唯一B3 V1.24（Blob `88e90ef9dc3cd0f165863ac026f9defc84f5bf97`）。本轮仅变更PLAN/B3文档，没有应用代码、Migration、数据库、RLS/GRANT、Storage、Runtime或生产配置变更。
- CI run `48805888659`（run 3006）在提交`36b99866f8f213b69c52be46267146693fc08bde`执行并结论SUCCESS：Typecheck、Unit、Production Boundary、K3 Traceability、Isolated DB Fixture Preflight、Build及Auth Coverage Gate均成功。Auth Coverage结果为148条Route（23 public/125 protected），`missing_route_auth=0`、`auth_only_no_owner=0`。该CI提交早于后续两次纯文档提交`2defef081273a41812cc2c7ab9e336845b96e40d`与`e3e9b319739ef81297320bd95cbbe8fe5ad63292`；不得声称这些最后文档字节本身由该run重新测试。
- 同一run的**Informational** `audit-mab-handoff-targets.mjs`结果为`INVALID_BASELINE`：74项语义均为`DESIGN_TARGET_SEMANTICS_NOT_VERIFIED`，缺失目标文件0；报错`HANDOFF_HP_TRACE_INCOMPLETE`、`HANDOFF_A01_A20_TRACE_INCOMPLETE`、`HANDOFF_DECLARED_SHA256_MISMATCH`。该审计步骤虽不改变CI总体SUCCESS结论，但其目标交接基线不得标PASS；它是独立的广域交接证据缺口，不阻断§11.7.11定义的P-03本地隔离施工，不得被本次P-03文档准出抵销。
- 对提交`e3e9b319739ef81297320bd95cbbe8fe5ad63292`未发现Vercel deployment；最新Production仍为`dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM`，状态READY，代码commit `7c301d1496083bfec0f6b0be48b0950047ce1bb1`。本轮没有部署，READY不代表本轮文档已进入生产部署或Owner体验通过。
- 本小节只记录GitHub/CI/Vercel后续证据，不刷新生产Schema/行数/RLS/GRANT/Storage，也不解除MAB M1独立HTTP验收、备份还原、全平台真实浏览器及Owner签收等既有HOLD/NOT_VERIFIED。


## 附录C｜历史审计、自检、阶段复核与专项过程记录

### C.1 V1.4历史API、数据与事件边界说明（继承原§4）
#### 4. API、数据与事件边界（V1.4历史说明；现行合同见§13）

> 本节保留V1.4历史边界，不再作为Stage C接口施工依据。V1.5现行组件、状态、API、Schema、RLS/GRANT、Agent Runtime、Demo及跨工作面合同统一见§11—§16。任何未在§13明确给出实现合同的Live能力均保持HOLD，不得由施工方自行补猜。

##### 4.1 现有API/调用路径（仅事实索引）

| Mapping | 已定位路径/调用 | 当前结论 |
|---|---|---|
| G-02/AUTH-01 | `GlobalNav.tsx` → `/api/session/me`（展示） | 仅身份展示，不是访问授权 |
| G-04 | `/api/mohen/ask` → `lib/mohen-agent/research.ts` | 即时研究问答，不是全局Host/任务Runtime |
| S-02 | `/api/studio/projects` → Session/签名DB会话 | 有部分服务端身份模式，Membership/云端RLS未证 |
| X-01/X-02/X-03 | `/explore`、`/api/explore/sessions/[id]` → ownership helper | Operator跨Owner路径HOLD |
| A-03 | `/api/admin/publications` → Operator校验/出版链 | 不证明独立Reviewer/Gate已运行 |
| W-01 | `/api/works/published` → `listWatchEligible()` | 当前正式WATCH列表路径 |
| W-02 | `/api/watch/sessions` → `listPublished()` | 与正式WATCH资格不一致，HOLD |
| W-04 | `/api/works/media/[assetId]` → `listWatchEligible()`及rights/original/hash | 代码有逐请求守卫，云端Storage/撤权未验证 |
| S-04 | `/api/studio/works/[id]/revisions` → `commitWorkRevision` | 服务存在，CAS/云端Schema/恢复未实测 |

##### 4.2 请求/响应与错误语义规则

本册不创造新的API路径、HTTP字段或状态码。未来获授权施工必须以现有M5/API合同为准，且每个私有请求至少可观察到以下业务结果类别：

- 身份缺失/Session过期；
- 对象不存在或不属于请求主体；
- Project/Membership/Grant无效；
- 精确Revision已变化或不匹配；
- 当前发布资格/G5/consumer/purpose/scope不满足；
- 媒资rights/原件状态/hash不满足；
- 版本并发冲突；
- 请求重复/幂等回放；
- 上游服务不可用/超时/部分成功；
- 迁移/持久环境前置条件未满足。

具体错误码、HTTP映射、响应JSON、幂等键字段及重试窗口必须由对应专业合同Owner确认；未经授权不在本册固化。拒绝类必须失败关闭；重试类必须先确认操作幂等性，不得对未知Provider结果盲目重发。

##### 4.3 数据与Revision要求

- 每个业务对象使用现有真源ID；引用应包含精确Revision（当对象具备版本语义时）。
- 不以展示名称、slug、URL或当前客户端缓存替代对象ID/Revision。
- Source引用必须指向精确来源版本与locator；权利需按具体动作/consumer重新检查。
- Work正文仅一份正式真源；WorkRevision不可变；CAS/幂等沿既有合同。
- Watch Progress、EXP Trail、个人行为、ContextEnvelope、Receipt/Checkpoint分别由各自专业Owner定义，不允许合并成一张“全平台状态表”。
- 新增Schema、迁移、RLS、索引、API字段均未获本册授权；应先形成最小差异说明并独立审批。

---


### C.2 B3历史自检与H1/H2专项审计（继承原§10.1—§10.8）
#### 10. 本册自检、限制与停止点

##### 10.1 B3 V1.1历史自检（只读；旧PDW基线）

| 准出要求 | 结果 | 依据/限制 |
|---|---|---|
| 从main最新HEAD核验五份强制入口与B3唯一输入路线 | PASS | 起始HEAD d687e2e；AGENTS/PLAN V1.45/AUTHORITY_INDEX §5/TASK_EXECUTION_PROTOCOL/CURRENT已读取 |
| B0/B1/B2正式准出及Owner裁决准确继承 | PASS | B0.10/B0.11、B1.1—B1.9、B2.1—B2.6及Owner回执 |
| 原38项施工图与Mapping ID完整保留 | PASS | 38/38；无新增/删除/合并/重编号；§9逐项责任卡 |
| B2双轴分类准确继承 | PASS | 性质UI_ONLY=5/ADAPT_EXTEND=13/NEW_ENGINEERING=10/HOLD=10；动作KEEP=5/ADAPT=17/REPLACE=3/ADD=12/DEFER=1 |
| 受B0—B2影响的施工图已实际修订 | PASS | G-02/G-03/G-04/G-05、X-01/X-02/X-03、A-02/A-03/A-04、W-01—W-05、P-01/P-02/P-03、C-03/C-04/C-05/C-06、M5/AUTH边界及§5/§6/§9均有正文变更 |
| PDW03-H13逐边证据校验已落实 | PASS_WITH_LIMITATIONS | X-01/X-02/C-03及§9明确source/evidence ID、两端typed refs/revision、relation type/direction、provenance owner、认识/冲突状态和资格/权利快照；真实逐边运行测试NOT_RUN |
| PDW05 U-006样例等级映射已纠正 | PASS_WITH_LIMITATIONS | B3施工图目标数据改为product_level=creator/显示Creator；R4签收HTML未修改，其模拟样例仍保留历史不一致，未来工程不得照抄 |
| G-02 HOME六视角/27项数据/G5资格接入边界明确 | PASS_WITH_LIMITATIONS | 2026-12-11历史快照：六类L5模型存在，但visual_stage=0、27键精确匹配0、Bridge四类且无topicKey；该行不代表当前main；当前工程事实以§11.3.5及WP-G4-01报告为准 |
| G-03桌面/移动导航/账户/页尾与Owner裁决一致 | PASS | Owner批准五项移动导航；Admin走账户/工作身份/授权入口；旧五/六入口HOLD快照已被正式回执取代 |
| WATCH/API-081/Schema/RLS/历史孤儿边界完整 | PASS | Route/真实Schema差异、迁移未应用、RLS true/0 policy、两条LEGACY_UNATTRIBUTED记录明确保留 |
| Personal Space A—H与PersonalDataGrant唯一真源完整 | PASS | Security唯一语义Owner；API只传操作；Persistence只物理绑定；默认DENY；A—H不等于八张表 |
| Admin治理对象、Reviewer/Gate及Owner职责分离 | PASS | GovernanceTask等为聚合/引用；适用OwnerReleaseConfirmation/ReviewerDecision/Gate分离 |
| M5唯一D/L/G、Gate、Registry、Runner及双主体Agent边界保留 | PASS | 未复制生产链；TaskReceipt/ExecutionReceipt/Checkpoint按合同分层 |
| 所有HOLD/DEFER真实保留且未转为施工授权 | PASS | H-01—H-16/D-01—D-03逐项登记，解除条件/责任/禁止事项明确 |
| 每项施工图具备依赖、责任、验收、失败恢复回滚和授权门 | PASS | §3分面图、§5阻断登记、§6依赖及§9逐项卡 |
| 未修改生产工程、PDW、MHKA或专业合同 | PASS | 本轮只修改施工图册及阶段B/治理记录；未写生产代码/API/DB/RLS/Runtime/DLG/Gate/Registry/Runner/CI/部署 |
| 报告、索引、版本、SHA和状态同步 | PASS | 阶段B总报告B3章节、AUTHORITY_INDEX、CURRENT、AGENTS已同步；progress将在最终main提交后追加本轮完整回执并回读核验 |

**V1.1历史自检结论：** `B3_COMPLETE / CROSS_LAYER_CONSISTENCY_SELF_CHECK_PASS_WITH_LIMITATIONS / B4_READY`。该结论仅适用于当时PDW设计基线及38项Mapping，不构成当前B3状态或生产施工授权。

##### 10.2 V1.1历史限制（只读）

1. 本轮未运行浏览器、多视口、键盘/读屏/触屏/reduced-motion、HTTP/E2E、真实Agent/Provider、CI、部署或生产环境验证；均保持NOT_RUN/NOT_VERIFIED。
2. 本节是B3 V1.0继承的B1历史快照，不代表V1.22当前数据库事实；当时10张业务表RLS关闭、watch_sessions RLS开启但0策略、explore_sessions RLS开启但无policy。2026-12-11当前数据库事实已在§13.4—§13.5、§18.5重新只读核验，RLS关闭表更新为11张。
3. API-081迁移未应用；两条历史WatchSession不得猜测归属，保持LEGACY_UNATTRIBUTED。
4. PDW05 U-006的R4模拟数据与Owner批准ProductLevel语义不一致；B3只校正施工图目标映射，不修改PDW签收R4。
5. PDW03-H13已在施工图逐边字段和验收门中落实，但实际Route/数据验证未运行，仍不能宣称问题已在生产关闭。
6. H-01—H-16/D-01—D-03均按B2.4状态继承；B3自检不解除任何HOLD/DEFER。
7. B3完成不等于Owner签署阶段B，不等于阶段C授权，不等于生产运行验收。

##### 10.3 V1.1历史停止点与原始交付记录（只读）

> 本节所述V1.1状态、B4_READY和“下一任务为B4”均为旧设计基线下的历史记录，后续已由V1.2/V1.3及本册V1.4最终复核取代。当前B3为PASS，B4满足准入条件但仍须Owner明确授权；当前状态以§10.9为准，不得按本节历史文字推断已获B4启动授权。

原V1.0停止点：`B3_INITIAL_COMPLETE / INITIAL_BLUEPRINT_SELF_CHECK_PASS_WITH_LIMITATIONS / INHERITANCE_REVIEW_REQUIRED`，仅是历史初版状态。

本轮V1.1完成实际继承修订、38项逐项登记、跨层核验和自检后，状态更新为：

`B3_COMPLETE / CROSS_LAYER_CONSISTENCY_SELF_CHECK_PASS_WITH_LIMITATIONS / B4_READY / NON_AUTHORIZING`

B3正式准出后，下一任务为B4｜施工顺序、批次与回归依赖整合。B3本身不启动B4，不启动B5或阶段C；B4完成仍不构成阶段C施工授权。

##### 10.4 本轮融合后B3七项标准再验收（历史基线；已由§10.9最终复核取代）

| 七项准出标准 | 当时结论（历史） | 证据/限制 |
|---|---|---|
| 1. 产品设计完整 | PASS | MHKA-02及其唯一详细体验合同已承载全平台和B-01/B-02体验要求 |
| 2. 新旧设计关系闭合 | PASS | 原38项继承；PDW→MHKA/专业合同双向映射完成；新增G-07/X-04有明确裁决 |
| 3. 系统支撑明确 | PARTIAL | API/安全/持久化语义已补；通知Owner物理绑定、空间几何/配准数据和服务仍无真实证据 |
| 4. 工程任务可执行 | PARTIAL | 已定位GlobalNav、API-031、API-022、guard、ExploreWorkbench、read-model-bridge；通知Owner字段/事件源及空间几何数据/服务落点仍待证，不能要求开发平台猜测 |
| 5. 视觉与行为可判定 | PASS | 搜索/通知状态、用户控制、S1—S5适用条件、失败降级和响应式验收已明确 |
| 6. 追溯与文件治理完整 | PASS | PDW来源、MHKA、专业合同、Mapping、施工图和现行入口可追溯 |
| 7. 未决事项真实受控 | PASS | H-17/H-18有责任、影响、关闭条件和禁止动作；原H-01—H-16/D-01—D-03继续保留 |

**V1.2历史自检结论（已由§10.9取代）：** `B3_PARTIAL / SEVEN_CRITERIA_RECHECK_PARTIAL / B4_HOLD / NON_AUTHORIZING`。当时七项中5项PASS、2项PARTIAL；该结论不再代表当前状态。

**H-17｜B-01通知本人隔离与生命周期**
- 事实：API-022仅有登录守卫，查询未见显式Principal/Owner过滤；通知产生源、未读/已读写入和账户切换清理未证明。
- 责任：API/Identity/Security/Persistence Owner。
- 关闭：核真实notifications Schema/迁移和Owner绑定；补本人过滤、事件来源、未读/已读持久化、Session失效和跨用户PG/HTTP/浏览器证据。
- 禁止：未核实Schema前猜Owner列；不得把登录守卫当本人隔离；不得将全局公告伪装为个人通知。

**H-18｜B-02空间证据数据支撑**
- 事实：现有visuals为影像/出处元数据，timeline只有年代/precision；无证据证明配准控制依据、几何有效范围或误差资料。
- 责任：EXP/Knowledge/Data/API/Persistence/Security Owner。
- 关闭：核真实L5/read-model；明确空间主张、方法、有效范围、控制依据、精度/不确定性和权利的逻辑数据来源；明确可执行服务/模块落点；S1/S2/S4按证据开放，S3/S5按各自规则验收。
- 禁止：不得补造控制点/坐标/精度/历史边界；不得强制套合；不得用AI生图或透明叠加冒充配准。

**B4准入：** 当前不具备。先在本轮B3范围内关闭H-17/H-18的只读数据/代码/Schema核验和必要专业责任闭合；如需要新Schema、服务、权限或GIS能力，必须按专业合同和独立授权执行。B3七项标准全部PASS或明确NOT_APPLICABLE后，方可重新评估B4。


##### 10.5｜H-17/H-18关联Supabase真实Schema只读核验（2026-12-03；历史快照，H-17状态已由H2关闭）

核验项目：`mohen-cloud` / Supabase ref `fwrhxddcpkibsnmddcfl`，项目状态ACTIVE_HEALTHY，PostgreSQL 17.11。仅执行只读Catalog/Schema查询；未运行应用接口、未执行写入、未修改生产Schema/GRANT/RLS/数据。

**H-17｜NotificationCenter：**
- 数据库`public.notifications`当前0行；字段为`id, user_ref, type, title, body, read, created_at`；`user_ref text NOT NULL DEFAULT 'public'`；只有主键索引，无触发器。
- RLS已开启但无policy；anon/authenticated/service_role均有表级GRANT。RLS无policy时低权访问会被拒绝；若应用DATABASE_URL使用绕过RLS的特权连接，当前路由又没有Owner过滤，则存在跨账户读取风险。部署连接角色未证，不能判断属于哪种实际运行分支。
- main API-022 route.ts SHA `a05823b58c050aa1bd18e897a8b5efcec0a6d834`：`guardRoute(null,null)`只检查Session存在；SQL直接读最近50条，无`WHERE user_ref`。queryRows的pg路径经DATABASE_URL直连PostgreSQL，运行角色未知。
- 仓库通知相关文件只有表迁移与GET路由；云端无触发器；独立通知事件源、写入/已读生命周期、账户切换缓存清理未证。
- **H-17继续HOLD。** 需先确认部署连接角色及可信Session uid映射，再完成Owner过滤、低权RLS策略、通知事件源和生命周期设计，并获得独立工程授权及跨账户/匿名/过期Session正负验证。

**H-18｜EXP历史空间证据：**
- `world.historical_space_claims`已存在，包含geometry_claim/spatial_relation/time_scope/precision/uncertainty/expression_rule等字段，但当前0行；RLS开启，仅见mohen_gate_authority SELECT policy。
- 当前数据库未检出旧管线的historical_spatial_slices、historical_features、historical_feature_anchors、historical_change_records、historical_spatial_relations五张表；PostGIS扩展不存在。
- `world.entities` 106行，其中spatial_scope非空98行，其JSON键仅textual_position；`evidence.material_evidence` 177行，spatial_applicability全部NULL；`world.visual_objects` 14行，space_scope无结构化键，correspondence_claim只见视觉身份/出处元数据；`read_model.map_timeline_projections` 9行，payload仅events/entities/title/time_hint/source_ref。
- 当前EXP的ExploreWorkbench空间视图仍是影像卡片展示；API-018/compare返回合格实体/关系/时间/视觉摘要，不提供几何配准结果。另有Jinze专用静态空间切片和SpatialSurfaces组件，其自身声明河道线几何未知、无历史线面几何；它不是通用EXP生产数据或云端数据库真源。
- **H-18继续HOLD。** 现有逻辑表结构不等于有真实空间证据。需要Data/EXP/MHKA-03/05专业Owner确定来源对象、空间主张填充责任、配准/重建方法及服务落点；只有真实证据支撑时才可另行定义物理字段/迁移，禁止补造坐标、控制点、精度或历史边界。

**B3七项标准影响：** “系统支撑明确”仍为PARTIAL（数据库结构/数据/运行身份不足）；“工程任务可执行”仍为PARTIAL（通知连接角色/事件源未闭合，空间对象真实填充与服务责任未闭合）。其他五项状态不变。B3_PARTIAL，B4_HOLD / NOT_STARTED。


#### 10.6｜H1实际工程实施状态回写（2026-12-03）

本节将H1实施结果回写到B3施工图；它不构成B3重新验收或B3 PASS。

##### H-17｜NotificationCenter

- H1实现已落库：通知Repository、GET/PATCH API、用户隔离查询、单条/全部已读生命周期及全局导航真实UI。
- 已有通知事件源：studio.execution_receipts插入触发器；收件人从有效委托请求者解析，事件键唯一；无历史回填。
- public.notifications RLS已启用并强制，应用角色仅SELECT/UPDATE；匿名、普通认证及service_role直接表访问已撤销。
- 云端无Token应用角色探针通过；两个有效用户之间的跨用户读取/更新、真实回执事件端到端及线上HTTP测试仍由H2执行。

##### H-18｜EXP历史空间证据

- 服务已实现但真实数据不足：已新增主张—证据关联表及只读EXP服务函数，API通过mohen_app_runtime执行函数读取，不授予底层关联表直接读取权限。
- 服务区分文字位置、空间关系和几何主张，返回来源URI/原始定位/版本/权利元数据，并明确标记未验证状态、缺失字段及未实现的几何验证/地图投影。
- 实际数据库：历史空间主张0条、关联0条、空间适用证据0条、PostGIS未安装；因此没有真实证据正向样本，也没有受控写入/采集入口。
- H2可验证空数据与拒绝伪造表达的负向路径；正向证据关联测试必须等待真实来源、授权和数据责任明确后进行。

##### 阶段判定

H1代码与Migration实施不等于H-17/H-18最终验收。H-17具备进入H2专项测试的条件；H-18仅具备服务合同与负向路径测试条件，真实证据正向验收仍受数据缺口阻断。B3继续保持PARTIAL，B4保持HOLD；不启动B5或阶段C。



#### 10.7｜H1测试证据与H2准入（2026-12-03）

- 主CI 47080913663：PASS。
- MAB HTTP隔离测试47080174820：26/26 PASS；H1未认证通知GET/PATCH及EXP空间API拒绝测试通过，H1 Migration Fixture ACL探针通过。
- 隔离PostgreSQL 17测试47080174950：PASS；H1 Migration及K3/M2数据库回归通过。
- H1单元测试9项PASS，包含在835项主CI单元测试中。
- H-17：H1实现完成，具备进入H2跨用户读取/更新和真实回执事件测试的条件。
- H-18：H1服务实现完成，但真实主张/证据/空间适用数据均为空；H2只可先测空数据与拒绝伪造路径，正向测试BLOCKED。
- 本节不改变B3总体判定：B3仍PARTIAL，B4仍HOLD，B5/阶段C未启动。

#### 10.8｜H2 H-17/H-18专项真实测试与闭合验证（2026-12-03；H2时点历史状态，当前B3结论见§10.9）

##### H-17｜NotificationCenter

- **结论：PASS / CLOSED。** 两个真实注册应用账户在隔离PG17中分别获得有效Session；真实`studio.execution_receipts`表INSERT触发通知；GET仅返回本人通知；A/B双向跨用户PATCH均404；重复Receipt事件只保留一条通知；单条已读、全部已读、未读数和列表一致；GlobalNav切换A→B→A无顺序切换残留；禁用账户通知API返回401。
- **证据：** `tests/e2e/h1-notifications-spatial.spec.ts`；MAB HTTP/Chromium运行47089622117；主CI 47089622097；生产数据库运行角色探针见H2报告§3。

##### H-18｜EXP历史空间证据

- **隔离Fixture结论：PASS。** 认证API空数据返回`NO_SPATIAL_CLAIMS`；隔离Fixture覆盖两条主张、三条证据关联及supports/contradicts/contextualizes；缺失版本/空间适用性/来源URI、权利未评估、不确定性、文字位置、几何不可渲染及topic无匹配时覆盖计数归零均通过。
- **生产数据结论：BLOCKED_REAL_DATA。** 云端主张0、关联0、空间适用证据0、PostGIS未安装。Fixture不是生产历史证据，不得作为真实数据验收。
- **H2修复：** 原受控函数对空间适用证据数和文字空间实体数使用全库统计，现已由Migration `20261203104507_h2_spatial_evidence_coverage_scope.sql`改为当前filtered_claims关联范围统计；生产Migration Ledger已登记并回读验证。

##### H2与B3判定

- H2总体：PARTIAL；H-17 PASS/CLOSED；H-18 PARTIAL/BLOCKED_REAL_DATA。
- H2执行时点B3仍PARTIAL、尚未进行B3重新验收；该历史状态已由本册§10.9最终复核取代。H-17专项关闭不自动改变B3七项标准。
- H3不具备准入条件；不启动H3/H4/B4/B5或阶段C。
- 完整测试矩阵、命令、运行角色、数据性质、CI链接、生产数据快照及BLOCKED解除条件见`tasks/results/MAB/H2_H17_H18专项真实测试与闭合验证报告_V1.0.md`。





### C.3 M5→PDW接续历史审查与STC-06阶段门（继承原§18.3、§18.4、§18.6）
##### 18.3 2026-12-08历史快照：生产安全与运行阻断（非当前状态权威）

以下五项是2026-12-08初始接续审查形成的历史快照，不得作为2026-12-09之后的当前计数、当前CI结果或生产验收准入结论。当前生产Schema、RLS/GRANT、迁移、CI与隔离证据，以`MAB-STC06-AUDIT-RECTIFY-01`审计报告及其后续复核为准。

1. 2026-12-08安全检查曾记录10张业务表未启用RLS；2026-12-09复核更新为11张业务表，新增`control.consumption_blocks`。只读权限核验未发现这些非public Schema对anon/authenticated开放USAGE或直接SELECT/INSERT，但RLS缺失仍是纵深防御缺口；不得据此推断已发生公开泄露，也不得未经单独授权批量启用RLS。
2. 仓库迁移账本与生产实际迁移历史存在差异；Personal/KAD1/A3迁移曾获授权落生产但未补登记，需受控对账，不得伪造迁移历史或盲目重放。
3. 2026-12-09复核的生产D00—D05运行记录为146条：13 PASS、49 HOLD、16 FAILED、68条历史RUNNING；68条RUNNING为11月历史遗留，不能视为当前正常运行，也不得批量改写。
4. Gate审计811条中711条为legacy_untrusted，不得作为当前有效G4/G5资格证据。
5. 旧CI run `48059662555`及2026-12-08初始审查CI仅属历史。2026-12-09最新文档提交CI run `48197991716`的Build、Typecheck、Unit、Production Boundary、K3 Traceability、Isolated DB Fixture静态预检通过；Auth Coverage Gate失败，缺10条Personal API Route级鉴权/角色/归属覆盖。


##### 18.4 STC-06接续顺序（2026-12-09现行口径，取代旧LIVE_TEST环境前置）

本节按Owner裁决`MAB-LIVE-FIRST-PROD-ACCEPT-01`执行。**STC-06是在M5既有生产系统上接续PDW体验与跨工作面真实链路，不是重建M5。**现有生产Supabase＋Vercel部署是Owner真实体验入口；不再新建LIVE_TEST云端环境作为前置。旧版本中要求先创建LIVE_TEST、禁止当前生产库用于Owner体验的内容仅保留历史记录，不再具有当前准入效力。

1. **先保全当前生产系统：** 必须取得覆盖当前自管业务Schema/表、已授权落地的Personal/KAD1/A3数据结构与数据，以及Storage对象字节的适用备份/恢复证据；按Supabase托管服务支持的备份/PITR机制覆盖托管服务部分。必须有导出/快照范围、时间点、还原目标、实际恢复结果及逐表/对象哈希或等效校验记录。2026-12-21自管库135表还原证据按时点继承，未覆盖Storage字节及托管恢复的部分由STC-00按适用范围补证。不得把“曾经备份”或仅有SQL导出写成完整可恢复证明。
2. **真实Owner体验身份：** 使用已核验存在的专用真实测试账户，通过真实认证，不使用DemoActor/DemoSession；凭据不得写入仓库、报告、日志或提交。
3. **生产体验操作约束：** 体验期只新建专用测试Project/作品及其从属记录；不修改、覆盖、删除或污染既有真实业务记录。每次写操作必须经当前真实身份、对象归属、权限、资格、来源权利及幂等/版本条件校验；遇到授权或安全HOLD立即停止该动作并保留真实HOLD，不得绕过。
4. **跨Owner/匿名隔离：** 负向证明必须来自既有本地隔离链`scripts/test-k3-db.mjs`、`scripts/test-mab-http.mjs`及CI；必须提供匿名访问拒绝、Owner A不能读取/修改Owner B对象、无权角色不能执行受限动作的原始结果。2026-12-09审计中此项为`NOT_VERIFIED`，不得以生产造数或UI隐藏代替。
5. **CI与鉴权门：** CI必须以当前提交运行；Auth Coverage Gate失败时不得标记CI_PASS。2026-12-09 run `48197991716`失败于10条Personal API缺少Route级鉴权/角色/归属覆盖；不得放宽门槛，须在获准的工程整改中补足显式Principal/Owner/对象归属校验与负向测试。
6. **按M5既有能力逐段接续：** 保留既有Project、ResearchTask/Event、Asset/Revision、D00—D05 Runner/Registry、DirectorPlan、Work/Revision、Qualification、Submit/Review/Publish、PublishedPointer及WATCH读取真源；优先KEEP/ADAPT。从唯一Host接入Studio研究委托，串联合规来源、原件、D00—D05、导演、修订、投稿审核和发布；核对实际结果与拒绝恢复。不得用Demo补链。
7. **逐工作面接线与回归：** 依据现有能力矩阵，逐项接续HOME、EXP、Studio、Admin、WATCH、Personal和唯一MoHen Host；已有服务/Repository/API必须先复用，确实缺失的能力才进入新增工程裁决。完成同一真实测试Project/作品在跨工作面间的对象身份、Revision、来源证据、资格、权限、持久化和返回锚点验证。
8. **部署与最终验收：** 生产部署、别名切换、Storage撤权、生产RLS/GRANT修复、Runtime/Provider激活仍按各自专业授权执行；部署READY不等于业务PASS。最终按PLAN执行R-01—R-13，分开记录CI_PASS、LIVE_PRODUCTION_ACCEPTED、INTEGRATION_ACCEPTED与OWNER_ACCEPTED。
9. **当前准入结论：** STC06_IMPLEMENTATION_IN_PROGRESS / STC06_INTEGRATION_ACCEPTANCE_NOT_READY。STC06-HOST-20261222授权与技术准出分开。历史CI、权限、备份缺口按最新分项证据复核。

本节是对既有M5能力接续的工程化转译，不新建M5同类服务，不创建第二套业务真源，不授权生产Schema/Migration/RLS/GRANT/Storage/Runtime/Provider/Vercel配置变更或部署。详细当前证据见`tasks/results/MAB/STC06_M5_PDW_能力继承与真实接续断点审计报告_20261209_V1.0.md`。
#### 18.6 STC-06最终集成准出与文件交接门（V1.24）

本节只把现有40项Mapping、R-01—R-13和STC-00—STC-06责任收敛为最终交接条件；不增加任务编号，不把前序批次工作转交STC-06。

**STC-06自身必须完成：**

1. 唯一Host真实接入M5现有ResearchTask/事件/Checkpoint/Delegation/ExecutionReceipt/Runner/Registry/Gate链；按§13.6.1验收，不新建M5替代服务。真实输入、执行、结果回传和跨面续接为必要条件。
2. 完成STC-02—05各自已交付能力的跨面连接回归；源端或目标端缺失的Mapping继续由原批次负责，STC-06只记录依赖，不补造业务能力。
3. 同一新建专用测试Project/WorkRevision完成PLAN §3.4及Batch-20规定的跨面旅程；每一步核对精确对象、Revision、来源/证据、权限重验、真实事件/Receipt和ReturnAnchor。
4. 完成R-01—R-13中归STC-06的跨面回归；真实浏览器/响应式/辅助技术结果必须有URL、部署ID、账户角色、视口和实际交互证据。
5. 对所有HOLD、PARTIAL、FAIL、NOT_VERIFIED逐项确认责任人/原STC/关闭证据/是否阻断最终签收；不以局部PASS抵销其他Mapping。 适用必验项缺失即回原专业整改；未通过不得提交Owner签收。

**前序责任必须保持：**

| 未关闭能力 | 原责任 | STC-06允许动作 |
|---|---|---|
| HOME Live TypedRef/Feed、EXP Trail/Branch持久化 | STC-02 | 仅在两端完成后做跨面回归 |
| Studio WorkRevision历史/恢复、Admin四队列/ImpactAssessment | STC-03 | 验证Studio→Admin→WATCH同一Revision |
| Personal兴趣/Resume/Journey/Grant生命周期 | STC-04 | P-03本地施工合同见§11.7.11；由STC-04实现。STC-06仅验证已交付Personal API与WATCH调用，不得接管开发或另建模型 |
| WATCH进度Schema/API、历史行隔离、C-05行为 | STC-05（安全专业授权归STC-00） | 验证精确Revision/Owner/Grant/撤权和个人行为链 |
| RLS/Policy/GRANT/Schema USAGE及函数EXECUTE生产整改 | STC-00按工作协议§6及专业门执行 | STC-06只核验集成结果，受控变更归原专业 |
| 唯一Host通用底座 | STC-01 | 仅接入和最终回归；不重做Host底座 |

**生产与运行准出独立于文档准出：**

- 完整备份—还原—哈希比对证据未完成时，不得进行会写入生产数据的Owner体验。
- 真实测试账户必须是认证账户，体验数据仅新建测试Project/作品，不触碰既有真实业务数据。
- 生产RLS/GRANT安全整改虽不阻断Owner体验路线启动，但未获专业授权不得修改；安全问题必须如实披露，不能用“没有anon/auth直接GRANT”抵销Advisor Critical。
- 独立认证HTTP历史失败已由后续run #225、#230成功覆盖。变更影响范围仍须在相应提交验证，常规CI不能替代。
- 全平台真实浏览器跨面验收和Owner最终签收仍为NOT_VERIFIED/NOT_RUN；生产部署READY不等于体验通过。
- Migration ledger缺失的五份历史已应用迁移须先对账，不得盲目重放或伪造登记；此事项未关闭前，不得执行涉及这些对象的生产迁移/回滚。

**A18真实验收索引增量：** STC-06 Batch-20现行末节联查152 U07动作、85 API、A16逐项records、308责任/40 WP及旧40 Mapping/8连接/13回归/5准出。源行与A16 ID已核两组全等，仅索引核对，不代表运行。Personal按现行P类/真实对象及能力另核，不漏！主CI的--list无DB/browser，隔离PG17真实HTTP与获准生产同源旅程、真人读屏/触屏/200%分层，缺适用必验项回原卡。保留设计/工程/产品签收分别判断，不提前Batch-20。

**当前结论：** 原交付与波次回执可作分项证据。全局墨痕真实接入、跨面连续性及上游缺口仍阻断最终验收。当前执行入口见STC-06/README.md，按PLAN §3.4、Batch-20逐项关闭。



### C.4 MAB第五步过程记录（继承原§19.0、§19.3、§19.4；不作为长期设计合同或当前施工状态真源）
### C.4.1 MAB第五步历史过程记录（原§19；不作为当前施工计划）

##### 19.0 本轮施工规则与输入冻结

本章是PLAN V3.20 §18.10.29确定的第五步唯一B3正文补充区。Owner已于2026-12-14在本轮任务中正式授权第五步设计施工。授权仅覆盖设计补充、B3及必要治理记录回写、独立复核和准入清单编制，不覆盖代码、Schema/Migration、RLS/GRANT/函数、Storage、生产数据、Runtime、部署或本地工程施工。

1. 本章只转译MHKA及专业合同尚未在B3形成完整施工映射的内容；不建立第二套M5、D00—D05、G0—G5、Source、Asset、ResearchTask、ExecutionReceipt、PersonalDataGrant、知识Truth或发布真源。
2. 逻辑字段与已证实物理字段必须分开。没有当前main源码/真实Schema证据的字段不得写成当前已存在；未来物理映射只作为设计目标，须在获准工程阶段完成只读映射、迁移来源、DDL/ACL/回填/回滚审查。
3. DESIGN_TARGET、CODE_PRESENT、SCHEMA_PRESENT、VERIFIED_ISOLATED、VERIFIED_LIVE、HOLD是不同状态。代码/表/测试文件存在不等于生产运行通过。
4. 第二步初轮、第二步独立复核、第三步生产证据、第四步反向审查、第五步补充及复核分别记录，不覆盖历史结论。
5. 当前冻结输入：PLAN V3.20；308项矩阵V5.04（Blob af0ac32e5f0c4933ac72cd8998d7d656a8775c10）；第三步台账V0.26（Blob 491ffa5c939522717ebbbe02367b89428daa973b）；唯一B3起始V1.29（Blob 0aed61cfa814ca6f42a3a250e364d45ff55564ee）；第五步准备审查报告V1.0（Blob ddc9f41bf41a9674ed0cb0acedc1ee83543c24d5）。
6. 308项初轮308/308、独立复核308/308；第三步11领域AUDIT_COMPLETE_WITH_HOLDS；生产HOLD分类A=0、B=9、C=2。任何第五步设计通过均不解除生产HOLD。
7. 本批按PLAN顺序并行处理KNO-001与KNO-008；不提前冻结KNO-002/014及后续批次。

---


##### 19.3 本批交付与未决项

| KNO | 本批设计成果 | 当前设计状态 | 独立复核 | 生产HOLD |
|---|---|---|---|---|
| KNO-001 | 补齐来源/原件身份、D00获取账、九动作权利、真实读回/桥接、现有Route及异常恢复 | 设计修订中 | 第二轮合同交叉核对；正式独立Reviewer待签 | 对象匹配、字节/SHA、D00—D02真实链继续HOLD |
| KNO-008 | 复用consented_feedback/StudioAssetRevisionV1，补同意快照、九动作权利、Reviewer授权、撤回/P08失效 | 设计修订中 | 第二轮合同交叉核对；正式独立Reviewer待签 | Personal迁移/备份恢复及相关权限HOLD继续 |

本批不包含KNO-002/014，不提前冻结读取或实体领域字段；KNO-003/009依赖本批KNO-001/008输出，但必须按PLAN下一批顺序继续。共享字段如需调整，必须登记对KNO-002/003/009/011的影响，不得静默修改。

**本批状态：** DESIGN_DRAFT_COMPLETE / INDEPENDENT_REVIEW_PENDING / PRODUCTION_HOLDS_RETAINED。本批不构成第五步完成，也不构成工程整改准入。


- **V1.30（2026-12-14，MAB第五步第一批设计补充）：** 在唯一B3 §19.1补充KNO-001 L0来源/原件/Storage/权利/获取施工合同，在§19.2补充KNO-008 L7参与/同意/隐私/公开/署名/撤回施工合同；保留第二至第四步历史结论及第三步生产HOLD；设计状态为待独立Reviewer复核；未修改应用代码、数据库Schema/Migration/RLS/GRANT/函数、Storage对象、生产数据、Runtime、环境变量或部署。



##### 19.4 第一批独立依据复核记录（2026-12-14）

复核对象：B3 V1.30 §19.1—§19.2；依据重新读取308项矩阵V5.04 §4.1/§4.35/§4.38、第三步台账V0.26 §1/§18/§27—§28、MHKA-03 §2/§3/§9/§11、KALC §16、DATA_CONTRACT、PERSISTENCE_BINDING_CONTRACT、SECURITY_ACCESS_CONTRACT、API_TOOL_CONTRACT、AGENT_CONTRACT、EXPERIENCE_CONTRACT，以及main中相关Migration/Route/Repository。

##### 19.4.1 复核发现及修正

1. KNO-001：确认第二步初轮FE/BE/DATA部分实现、E2E无法验证；矩阵V5.04 §4.1记录独立复核将DATA维度修正为实现异常，非“部分实现”。本节历史结论已据此明确。当前Migration/Repository/Route证据证明已有上传、Owner事务、真实readVerified、Source登记桥接和九动作词典设计，但候选Migration/生产Schema/真实对象字节状态不能混同；本节已改为精确物理映射及HOLD边界。
2. KNO-001：移除新增OriginalVerificationReceipt表设想，改为复用private-original-storage.readVerified及既有D01 byte_verification_receipt桥接；AcquisitionAttempt改为source.acquisition_attempts的真实need_id+method_key/version字段，不再虚构resource_id；PrivateOriginal改为owner_user_id/Project/AssetRevision物理映射；RightsByAction改为source.sources/source_versions既有字段与九动作词典。
3. KNO-008：MHKA-03 §2明确L7/L8为逻辑生命周期，不授权新建SQL Schema或九层九表；KALC §16及当前studio.asset_heads/asset_revisions已支持consented_feedback。故移除新ParticipationRecord/ParticipationEvent/Consent表设计，改为复用StudioAssetRevisionV1及不可变修订。
4. KNO-008：将requested_visibility统一修正为PRIVATE/RESEARCH_ONLY/PUBLIC，署名方式独立使用NAMED/PSEUDONYMOUS/ANONYMOUS，消除PUBLIC_ATTRIBUTED与PSEUDONYMOUS枚举不一致。
5. KNO-008：当前saveRevision只检查consent=true、withdrawal_allowed=true及非空文本≤10000；当前withdrawFeedback已创建body-free终态修订、九动作denied并对历史正文脱敏，但尚无本节所需完整同意快照、Reviewer对象级授权及P08撤回失效传播。以上被明确列为未来设计/工程缺项，不冒充现状。
6. KNO-008：不复用control.governance_actions作为Studio Asset审核账，因为其record_governance_action源对象白名单不包含studio.asset_revisions；审核记录应以Reviewer受控创建的新StudioAssetRevision及其validation/actor/revision审计承载，不能伪造source_table。
7. KNO-008：当前Studio Project/Asset写入按Project Owner RLS；本批不允许跨Owner公共投稿。若将来开放跨Owner Contributor，必须另行补齐Project Membership/Grant与撤回权，不扩大现有权限。

##### 19.4.2 第二轮技术交叉核对结论

| KNO | 架构一致性 | 现有M5继承 | FE/BE/DATA/API闭合 | 身份/权利/状态 | 工程可实施性 | 当前结论 |
|---|---|---|---|---|---|---|
| KNO-001 | PASS_WITH_LIMITATIONS | PASS_WITH_LIMITATIONS | PASS_WITH_LIMITATIONS | PASS_WITH_LIMITATIONS | 设计目标明确；生产物理映射及对象对账待工程授权 | 技术交叉核对通过，生产HOLD保留 |
| KNO-008 | PASS_WITH_LIMITATIONS | PASS_WITH_LIMITATIONS | PASS_WITH_LIMITATIONS | PASS_WITH_LIMITATIONS | 复用资产模型明确；同意快照/Reviewer写入/P08传播仍是未来实现要求 | 技术交叉核对通过，生产HOLD保留 |

**独立性说明：** 本轮由当前ChatGPT执行主体在设计提交后重新读取原始矩阵、合同、Migration、Route及Repository进行第二轮证据复核；不是独立外部Reviewer身份，也没有第二名Reviewer签署回执。故该结果只能记为SECOND_PASS_CONTRACT_CROSS_CHECK=PASS_WITH_LIMITATIONS，不能冒充FORMAL_INDEPENDENT_REVIEWER_SIGNOFF。正式独立Reviewer签署仍为PENDING；第五步最终准入不得将本轮技术交叉核对伪装成外部独立签发。

##### 19.4.3 本次未解除的限制

- KNO-001：83条未匹配原件、字节/SHA、生产Storage/备份恢复、D00—D02真实E2E继续HOLD。
- KNO-008：当前没有L7完整同意快照/审核Live闭环；Reviewer项目级Grant写入及撤回P08失效传播未实现；Personal迁移/备份恢复和Studio权限生产HOLD继续。
- 未修改任何应用代码、Migration、Schema、RLS、GRANT、函数、Storage对象、生产数据、环境变量或部署。



- **V1.31（2026-12-14，第一批设计二次校准）：** 根据重新读取的M5 Migration/Route/Repository及KALC §16，KNO-001改为精确复用PrivateOriginal/D00获取账/九动作权利/既有字节桥接；KNO-008改为复用consented_feedback与StudioAssetRevisionV1，删除新L7表/新API设计，补充Reviewer范围授权与P08撤回失效；补记第二轮证据交叉核对及正式独立Reviewer待签边界。未执行代码/数据库/生产变更。


## 附录D｜统一版本记录
### D.1 文件头历史版本增量记录
- V1.40增量（PLAN §3.3原B3第四步定点修正）：按第三步V1.10 §B3.11六项权威归属判定，在原有章节位置校准产品语义权威、PDW任务级体验验收例外、ContextEnvelope字段责任、API目标合同与当前Route事实边界、当前入口指针及C-06 Host/Adapter/Runtime证据层级；不重构B3章节、不新增Mapping、不修改MHKA/专业合同/PDW签收成果/代码/数据库/权限/Runtime/部署，不解除任何HOLD/DEFER/NOT_VERIFIED。
- V1.39增量（生产证据数量复核修正）：依据第三步生产差异定向核查台账及第五步准备审查报告，修正KNO-013为97条world.claim_revisions（均缺epistemic_status，8条asserted_time_json非空），不再误记为0；修正KNO-016为89条relation_claims且time_scope/space_scope为空对象；补充KNO-015生产world.events为0、world.changes为55，KNO-019为14条today_photo且space_scope为空，KNO-018历史空间主张为0、98/106实体仅有textual_position且MaterialEvidence空间适用字段全空。仅校正证据数量/边界，不改变设计结论，不解除HOLD。
- V1.38增量（MAB第五步第六批设计补充）：新增§19.19 KNO-004 D03世界建构工作台、§19.20 KNO-005 D04人文发现工作台及§19.21跨阶段独立资格/恢复/消费边界；明确W01—W10/A01—A12专业方法、N01—N06技术作业、G3七用途/G4五用途、M5六阶段Gate物理映射、Adapter PASS与Gate PASS的差异，以及当前W07/A06窄实现限制。生产HOLD不解除；仅修改B3文档。
- V1.37增量（MAB第五步第五批设计补充）：新增§19.15 KNO-011来源可回溯、§19.16 KNO-012证据/反证并存、§19.17 KNO-013认识状态管理及§19.18三项跨域统一合同；复用world.dependency_edges、claim_evidence_links、conflicts、provenance_assessments、claim_revisions与D03 W10/G3，不新建第二来源图/证据图/状态真源。964条旧依赖边、7条全supports链接、97条ClaimRevision缺epistemic_status字段保持HOLD。（其中旧版“ClaimRevision空记录”计数已由V1.39修正为97条。）
- V1.36增量（第四批设计二次核对修正）：补充KNO-016关系主张与KNO-017时间主张的认识状态/权限动作分离，以及KNO-018空间主张的受控写入、空间验证与Reviewer职责分离；不改变领域对象和数据真源，不解除生产HOLD。
- V1.35增量（MAB第五步第四批跨领域联合校准）：新增§19.14 KNO-015—019统一数据/Revision/证据/G2-G3/依赖失效合同，明确稳定Anchor与ClaimRevision分工、L1/L2证据链、来源独立性、先失效后重审和五类跨域验收场景；不新增第二实体/事件/关系/时间/空间/视觉/依赖真源。第三步生产HOLD保持不变。
- V1.34增量（MAB第五步第四批领域模型联合补充）：在唯一B3新增§19.9—§19.13，覆盖KNO-015事件/变化、KNO-016关系主张、KNO-017时间主张、KNO-018空间主张、KNO-019视觉材料身份；统一复用Entity Anchor/EntityRevision、world.claim_revisions、event_participations、provenance_assessments、G2/G3和依赖失效合同；明确事件/变化、关系方向、时间多语义、文字位置/空间关系/几何、VisualObject/DepictedEntity及权利用途分层。生产HOLD不解除；仅修改B3文档。
- V1.33增量（MAB第五步第三批设计补充）：在唯一B3新增§19.7 KNO-003 L2材料证据观察/G2交接合同及§19.8 KNO-009 L8活态文化线索/D00候选准入合同；明确L1 ReadUnit与L2 ReadingUnit双层身份、MaterialEvidence追加版本、五类L2逻辑实体、G2用途/范围资格、L7 consented_feedback复用、D00 source_needs/resource_catalog候选流程和正式L0/G0隔离。生产HOLD不解除；仅修改B3文档，不执行生产或工程整改。
- V1.32增量（MAB第五步第二批设计补充）：在原唯一B3新增§19.5 KNO-002 L1载体读取合同及§19.6 KNO-014文化实体身份合同；明确复用M5 ProductionRun/ReadRun/ReadUnit、G0/G1与D03身份裁决体系，补齐方法计划、定位、幂等恢复、实体修订/别名/合并拆分/证据沿革与分层验收；第三步生产HOLD不解除。仅修改B3文档，不修改应用代码、数据库Schema/Migration/RLS/GRANT、Storage、生产数据、Runtime、部署或STC工程。
- V1.23本轮起始main HEAD：`d5dc7d24d516079b753a7b677e4b63a8f2423085`；起始B3 Blob SHA：`564342348f9e3581869fd340731e9763bb6336fc`
- V1.21历史起始B3文件Blob SHA：`e1717fc4302776ecf05dc3b37db27193c2f9d12f`
- V1.22本轮起始B3文件Blob SHA：`cd95ae0ef8b3515e6267007c167eb8719e54bc8a`
- V1.6增量：补全HOME施工依据A—F六项；不改变40项Mapping ID、STC批次范围、专业授权门或生产施工授权。
- V1.7增量：在原§11.4内新增§11.4.1—§11.4.13，定点补全EXP设计权威/阅读路线、R4屏幕与行为基线、八类状态对象、事件/持久化/接口、MoHen协作、证据/空间边界、跨面交接、异常/响应式、当前main代码差距矩阵及STC-02验收合同；不修改生产代码/API/Schema/RLS/GRANT/Agent Runtime/部署，不改变Mapping或批次责任。
- V1.8继承校准：main中当前Blob 75a11a6e69177bda4deaa1b30192806fbce792dc已包含Studio §11.5与Admin §11.6施工图，但文件头仍残留V1.7元数据；本版承认PLAN/权威索引已登记的V1.8为该Blob实际内容版本，并修复版本头/状态/计划指针。
- V1.9增量：在原§11.7内新增STC-04 R4 Personal Space体验施工合同补充，覆盖PDW-05最小读取路线、当前main代码事实、五区屏幕/交互、DemoSession/Fixture/Repository/Host、Demo网络隔离、Live身份/Grant/API/Schema/RLS专业HOLD、失败恢复、施工顺序、验收矩阵及P-01/P-02/P-03/W-05差距映射；不改变40项Mapping、STC批次责任、依赖或授权门，不修改生产代码/API/Schema/Migration/RLS/GRANT/Storage/Runtime/G5/Vercel/部署。
- V1.10增量：在原§11.8/§11.9下新增STC-05 WATCH施工合同§11.8.1—§11.8.8、§11.9.1—§11.9.2；对照R4/PDW-06/PDW-00及当前main源码，补齐WATCH屏幕/交互/状态、对象/发布/进度/媒资契约、Demo/Live隔离、W-01—W-04差距矩阵、C-02—C-05独立连接合同、身份/权限/失败/追踪、实施顺序和测试验收。W-05个人服务归STC-04、C-06 Host底座归STC-01、最终集成归STC-06；不改变40项Mapping、批次顺序、责任、依赖或授权门；不修改生产代码/API/Schema/Migration/RLS/GRANT/Storage/Runtime/G5/Vercel/部署。
- V1.12增量（MAB-STC-01-RECTIFY-01）：依据Owner裁决D-01/D-02/D-03回填G-01/G-03/G-04/G-06的`当前工程事实`与`当前证据`，并在§11.2新增「G-01/G-03/G-04/G-06 当前工程事实与屏幕级视觉参数（2026-12-06 回填）」参数表与Token消费映射。本版只做施工图事实回填，不修改40项Mapping、STC批次责任、依赖或授权门；不修改生产代码/API/Schema/Migration/RLS/GRANT/Storage/Runtime/G5/Vercel/部署；不构成STC-02复验、STC-03启动或任何生产施工授权。
- V1.13增量（MAB-STC-02-EXECUTE-01，代码提交`7675c9c3`）：在§11.3.5与§11.4「当前代码事实/Demo-Live隔离缺口」后追加本批工程事实回填——HOME R4漫游主体与无缝循环、C-01交入参数全集与未绑定来源诚实入口、EXP单一manifest与`ORIGIN_UNBOUND`、append-only Trail（回退/前进/分支切换）、`ExploreSurface`对象驱动主表面、`EXP_DEMO_FIXTURE_VERSION`独立存档版本、≤767px视角dock/漫游控件与STC-01固定主导航的集成参数。仅回填施工图事实，不改变40项Mapping、批次责任、依赖或授权门；不修改生产代码/Schema/RLS/GRANT/Storage/Runtime/G5/Vercel/部署；不构成Live能力PASS、部署验证或Owner体验签收。
- V1.15增量（2026-12-08）：在§11.7新增G1 Principal/Account、G2 PersonalDataGrant、G3四类个人对象、WATCH进度目标结构、RLS/GRANT矩阵、API、迁移/回滚及30项负向验收；明确三项产品语义推荐方案但保留Owner签认，不解除Live HOLD。仅修改本施工图册，不修改PLAN/specs/治理文件，不改代码/数据库/权限/Storage/Runtime/部署。
- V1.14增量（MAB-STC-03-AUTH-01 / MAB-STC-03-EXECUTE-01，2026-12-06）：Owner正式授权启动STC-03后，在§11.5.10与§11.6.12之后各追加「本批工程事实回填」——Studio旧三栏主体→单一中心舞台（`.studio__head`/`.studio__journey`/`.studio__stage-root`/`.studio__stage-foot`/`.studio__material-drawer`）与五阶段分场、adapter最小上下文升级、13类资产投影缺口如实标注；Admin四队列`state`/`sourceTables`/`entryCondition`/`actionBoundary`、任务详情／决策面板／审计时间线、理由未持久化的诚实标注、四队列概览与adapter上下文。仅回填施工图事实；不改变40项Mapping、STC批次责任、依赖或授权门；不修改数据库/Schema/RLS/GRANT/Storage/Runtime/G5/Vercel/部署；不构成Demo/Live全旅程PASS、部署验证或Owner体验签收。
- V1.20增量（`MAB-STC-03-ADMIN-DESIGN-AUDIT-01`，2026-12-10）：依据R4/R5最终签收HTML、R4文字规范、B3 §11.6和当前main Admin源码完成只读设计符合性专项审计，确认施工图屏幕级转译不足、当前页面骨架及治理总览首屏与签收HTML存在明确偏差；新增《Admin屏幕级施工图补充》作为§11.6.13受控增量，并登记逐屏ADM-V01—V13验收矩阵。导航方向的R4文字/HTML表达冲突按§11.6.13裁定：以PDW-06 R4与PDW-04 R5最终HTML作为屏幕几何依据，采用顶部横向八工作区导航。仅补施工图与审计证据，不修改生产代码/API/Schema/Migration/RLS/GRANT/Storage/Runtime/G5/Vercel/部署，不新增STC编号、不改变40项Mapping和批次责任。
- V1.23增量（MAB-STC06-TECHNICAL-CONTRACT-CLOSE-01，2026-12-11）：在既有章节内定点补充§11.6.14 Admin真实API→R4四队列映射、§11.7.10 Personal P-03兴趣/Resume/Journey语义及未冻结工程边界、§13.5.1十一张RLS关闭表逐表目标访问合同、§13.6.1唯一Host→M5现有任务/事件/Receipt/Runner接线合同、§18.6 STC-06最终集成准出与责任交接门。明确packages/agent-runtime与experience-engine不等于M5生产任务引擎；标明现有USING(true)/WITH CHECK(true)策略不得在RLS启用时原样激活；保持前序STC责任和全部生产安全授权门。仅修改PLAN/B3施工依据，不修改应用代码、数据库、迁移、RLS/GRANT、Storage、Runtime、生产环境或部署，不新增STC编号或Mapping。
- V1.24增量（MAB-STC04-P03-LOCAL-CONTRACT-CLOSE-01，2026-12-11）：在§11.7.11补齐P-03兴趣脉络、继续体验、我的旅程的本地施工级聚合模型、字段/生命周期、API资源边界、身份与权限、事件/幂等/CAS、源模块Checkpoint适配、异常恢复及验收矩阵；复用现有Principal、Grant、typed-ref注册表、write_receipts与G3个人对象服务，不复制M5任务/EXP/WATCH/Studio源状态，不把WATCH进度移交STC-04。明确P-03属于既有STC-04责任，STC-06只做最终集成验证；生产Schema/Migration/RLS/GRANT/Runtime仍受独立专业授权门约束。本轮仅修订PLAN/B3，不修改代码、数据库、Migration、RLS/GRANT、Storage、Runtime、生产环境或部署，不新增STC编号/Mapping。
- V1.22增量（MAB-STC06-DOC-EVIDENCE-RECTIFY-01，2026-12-11）：依据GitHub main HEAD、当前生产Supabase只读Schema/权限/数据查询、当前main代码、CI与Vercel部署记录，定点刷新§13.3—§13.6、§13.9、§14、§18.5；纠正Personal真实Schema/API、Admin治理API、EXP会话持久化、WATCH物理Schema/API不匹配、11张RLS关闭表及GRANT事实、迁移账本差异、六个工作面Adapter注册状态和全局Host Live未接线事实；40项Mapping逐项保留原编号、记录原状态并重判当前状态。仅修改PLAN/B3施工依据，不修改应用代码、数据库、迁移、RLS/GRANT、Storage、Runtime、生产环境或部署，不改变STC-00—STC-06、M5—M8、R-01—R-13及既有责任归属，不新增任务节点。
- V1.21增量（MAB-STC-03-STUDIO-DESIGN-AUDIT-01，2026-12-10）：基于R4最终整合原型、PDW-02/Studio技术规范、MHKA-02—05、当前main Studio源码及2026-12-09 M5真实接续审计，在§11.5新增§11.5.11；逐阶段补齐五阶段九维视觉舞台施工定义、独立差距矩阵、M5能力/对象/API/真实运行状态/界面接入矩阵、U1/U3/U4关口纠偏、唯一全局Host、响应式/异常/回退和本地验收断言。确认旧三栏布局描述与当前单一舞台冲突并作失效说明；不改变40项Mapping、STC编号/批次顺序/责任/依赖，不修改生产代码/API/Schema/Runner/Registry/Gate/权限/Storage/Runtime/部署，不宣称M5整链或Owner体验通过。起始main HEAD e645f310815bbe4d01fdd0aa5e198552edb77273。
- V1.19增量（`MAB-ADMIN-COMPLETE-01`／`MAB-ADMIN-LIVE-DELIVERY-01`，2026-12-10，提交 `a197e04f`→`4efea5a5`）：管理台最后四块从空态落成真实功能并上线——①`identity.project_memberships`／`governance_grants`／`access_requests`／`invites`／`access_events`（12 个 definer 函数、五表 RLS）；②`control.quality_rules`／`approved_machine_checks`／`escalation_rules`／`check_runs`／`governance_actions`（8 个函数、五表 RLS，`check_runs` 只授机器身份写）；③治理记录三索引＋治理动作账本（只追加、不改源对象状态）；④任务卡派发／观察／回执／复审决定（除「观察」外标 `RECORDED_NOT_ROUTED`）；⑤账号列表分页与筛选、用户侧「项目与平台权限」入口。**证据层：** `LOCAL_ISOLATED_DB_VERIFIED`＋`ISOLATED_PG_CHAIN_VERIFIED`（`K3_DB_TEST_PASS`，126 份迁移）＋`PRODUCTION_DB_APPLIED`（10 表/20 函数/12 策略回读）＋`LIVE_PRODUCTION_VERIFIED`（接口 ALL PASS＋无头浏览器真实渲染）。**同批线上修掉两个真实缺陷：** 管理路由把浏览器 cookie 当库内令牌（改 `signDatabaseSessionToken`）；`owner_required` 类被映射成 400（改 403/404/400 分明）。工作区状态 `hold→partial`，H-13／H-14 仍挂；未建治理真源、未代 Owner 签发、未在生产写入任何业务行；不改变 40 项 Mapping、STC 批次责任、依赖或授权门。
- EXP核验起始main HEAD：`1cf695b02dcc62b080115e01eafa4573b19b9f8e`（代码只读核验基线；后续本轮提交仅文档变更）；PDW-00—06最终签收记录；R4当前Blob `0102249b419409ee6696347db81ce9527b0e9435`；HOME源码核验基线main `94a5533e`；STC-01报告Blob `274af6da76876dfb5aca31fec71864f626a690b4`；生产Supabase只读审计（2026-12-05）

 > **V1.2状态说明（历史）：** 本轮在V1.1原38项施工图基础上保留全部原ID与责任，新增G-07（B-01）和X-04（B-02）两项，形成40项。V1.1原自检及B4_READY是旧PDW基线下的历史结论；本轮融合后复核发现两个增量的系统支撑/工程落点仍有关键证据缺口，当前结论为B3_PARTIAL、B4_HOLD。不得继承V1.1旧准出结论作为当前准出。

> **V1.3状态说明（历史）：** H2已完成H-17/H-18专项真实测试。H-17 PASS/CLOSED；H-18隔离Fixture与受控服务验证通过，但生产真实主张—证据关联数据为0，保持BLOCKED_REAL_DATA。该版本尚未重新验收B3。

> **V1.4最终准出复核（2026-12-03）：** H-17 PASS/CLOSED证据已完整继承；H-18维持PARTIAL/BLOCKED_REAL_DATA，但已将B3必须具备的安全基础能力与依赖未来真实空间数据的高级能力明确分层。七项准出标准逐项复核均PASS（高级能力条件性开放，不代表其已实现或真实数据验收通过）；B3_PASS；B4达到计划准入条件，仍须Owner明确启动。H2总体仍PARTIAL；H-18未关闭；本册不授权代码施工、数据库/权限变更或阶段C。

> **V1.5 Owner专项授权（2026-12-05）：** PDW-00—06最终签收成果为本专项产品体验验收依据，PDW-06 R4为屏幕级布局与交互结构基线。V1.4的B3_PASS只对原有限定施工范围有效，不证明PDW完整体验实现。V1.5新增§11—§16作为现行屏幕、Demo、技术实现、Mapping、独立审查和本地施工合同；原V1.4准出状态保留为历史记录，不得作为新范围准出依据。

> **版本继承核验：** 原始初版Blob `c1534f2f6202eaadb6afa6d862966efe730a2a76` 与本轮起始main文件Blob `9f2302c644d79124c417726b61ea0c660df5a10b` 均为786行；逐行差异仅4处，分别为原B3状态快照、PLAN V1.42→V1.43指针、B3-R取消后的身份说明及历史停止点说明。38项Mapping与施工图主体未发生变化。本V1.2直接从V1.1 main文件继承，未重建、未丢弃原38项施工图内容。

> **V1.6 HOME定点补全（2026-12-05）：** 在V1.5既有屏幕级/技术合同上，仅对HOME施工依据A—F六项进行定点补全，新增§11.3.1—§11.3.7；不改写R4/PDW-01/PDW-00原型，不修改40项Mapping身份，不改变STC-02—STC-06批次边界。V1.6不代表HOME代码已实现或验收通过。

> **权威与授权声明：** 本册是唯一B3附属施工图册，沿用原文档ID和归档路径；不创建平行图册、第二套Mapping或第二施工计划。PLAN仍是唯一施工计划权威；阶段B总报告V1.1（当前内容版本V1.10）仍是唯一阶段级成果总报告。PDW-00—06最终签收成果及R4仅依Owner决策MAB-PDW-RETRANSLATION-01在本专项范围内作为产品体验验收依据，不因此成为全局规范性定义权威；全局产品语义以MHKA-02及其唯一详细体验下位合同为准。V1.6 §11.3.1—§11.3.7补足HOME屏幕级与工程实施合同；本册不授权生产代码、数据库、RLS/GRANT、Storage、Vercel部署、付费模型或STC-02施工。**施工图列入 ≠ 已取得批次施工授权。**

### D.2 V1.5补充与V1.5—V1.12版本记录
#### V1.5补充｜PDW最终体验基线工程化施工合同

版本：V1.5
修订日期：2026-12-05
修订性质：定点补全，不推倒V1.4，不改变PDW已签收设计，不修改MHKA架构，不修改生产代码和数据库。
适用基线：PDW-00—06最终签收成果；PDW-06 R4全平台整合交互原型；MHKA-00—05及现行专业合同。
本补充与原B3共同构成唯一施工图册。若原V1.4中的“非权威合同”“到门即停”说明与本补充冲突，以本补充对Stage C的明确分层、合同和准入状态为准；既有HOLD不得被本补充自动解除。

#### V1.5版本记录

- V1.4：原阶段B施工图；保留历史Mapping和原批次验收记录。
- V1.5：补充PDW屏幕级施工合同、Demo/Mock/Preview合同、API/Schema/RLS/GRANT/Agent Runtime/跨面技术合同、40项Mapping最终符合性矩阵、技术完整性审查和本地开发平台统一交接书。
- 本版本未修改PDW原型、MHKA架构、生产代码、数据库、Storage或部署配置。



#### V1.7版本记录

- V1.6：补全HOME施工依据A—F六项（§11.3.1—§11.3.7）；HOME代码实现和体验验收仍未开始。
- V1.7：在唯一B3图册原路径定点补全EXP施工图（§11.4.1—§11.4.13）；依据R4、PDW-03、PDW-00和当前main源码，明确EXP体验、组件、对象/事件/状态/API/持久化、MoHen协作、证据边界、交接、差距和验收。未修改生产代码、API、Schema、RLS/GRANT、Agent Runtime、部署或PDW签收成果；不授权STC-02施工。



#### V1.8版本记录

- V1.7：在V1.6 HOME补全基础上新增EXP施工图§11.4.1—§11.4.13；保留为历史版本，相关成果由V1.8完整继承。
- V1.8：在唯一B3图册原路径新增Studio施工图§11.5.1—§11.5.10及Admin施工图§11.6.1—§11.6.12；以R4 DOM/CSS/脚本、PDW-02/PDW-04最终签收成果、PDW-00全局Host合同、R6/R7历史映射及当前main实际代码为依据，补全屏幕结构、组件、U0—U4、八工作区/四队列/六路径、数据对象/Revision/CAS、MoHen协作、Demo/Live、异常/响应式、工程落点、差距矩阵和验收。纠正当前main已具备八工作区导航、Studio五阶段状态标签等过时工程描述，并明确Demo网络守卫与Live Runtime/H-13/RLS/GRANT HOLD。未修改生产代码、API、Schema、RLS/GRANT、Storage、Agent Runtime、Vercel、部署或PDW签收成果；不改变40项Mapping、STC编号、批次责任、依赖和Owner/专业授权门；本版本只完成施工图文档，不构成STC-03代码施工授权。



#### V1.9版本记录

- V1.9：在唯一B3图册原路径新增STC-04 Personal Space施工合同§11.7.1；覆盖R4五区体验、Personal Demo/Live、个人数据服务和W-05归属、身份/Grant/Schema/RLS专业HOLD、施工顺序与验收；不改变40项Mapping、STC责任和授权门。


#### V1.10版本记录

- V1.10：在原§11.8/§11.9下新增STC-05 WATCH施工合同§11.8.1—§11.8.8、§11.9.1—§11.9.2；对照R4/PDW-06/PDW-00及当前main源码，补齐WATCH屏幕/交互/状态、对象/发布/进度/媒资契约、Demo/Live隔离、W-01—W-04差距矩阵、C-02—C-05独立连接合同、身份/权限/失败/追踪、施工顺序和测试验收。新增只读核验显示watch_sessions物理结构与API-081不匹配、迁移未应用、RLS无策略且表级GRANT过宽；Supabase Security Advisor当前报告10张业务表RLS关闭，均保持专业HOLD。本版只修订施工图文档，不修改代码/API/数据库/Schema/Migration/RLS/GRANT/Storage/Runtime/G5/Vercel/部署，不授权STC-05代码施工。



#### V1.11版本记录

- V1.11：在V1.10 STC-05 WATCH施工图基础上补充当前main代码关键实现行号映射（§11.8.1）、Work/WorkRevision/PublishedPointer的Draft/Pending/Published/Withdrawn/Invalid消费边界及修订更新后WatchSession不跨Revision自动迁移的规则（§11.8.4），并在专业HOLD登记中明确Vercel Preview/Production/别名切换责任与解除条件（§11.8.7）。不改变40项Mapping、STC责任、依赖、批次或授权门；不修改生产代码、API、Schema、Migration、RLS、GRANT、Storage、Runtime、G5或部署。


#### V1.12版本记录

- V1.12（2026-12-06，MAB-STC-01-RECTIFY-01）：承接`MAB-STC-01-DESIGN-AUDIT-01` FAIL结论与Owner裁决`MAB-STC-01-DESIGN-RULING-01`（D-01移动端五项底栏+独立墨痕=六可见入口、D-02 R4 30/28/0紧凑单行信息条为唯一可见Footer且须真实公开链接、D-03桌面Mark右25下42/移动端右14下`calc(80px+safe-area)`、Mark 56×56、面板约410px与70vh、Dock top 56px默认宽400px），在唯一B3图册原路径回填G-01/G-03/G-04/G-06的`当前工程事实`与`当前证据`，并新增§11.2「G-01/G-03/G-04/G-06 当前工程事实与屏幕级视觉参数（2026-12-06 回填）」参数表、Token消费映射与证据分层说明。
- 本版仍然只是施工图文档回填：§9与§3.1中的事实/证据为**代码级**结论，不代表产品体验验收通过；`MAB-STC-02`验收结论不变（FAIL），STC-02复验与STC-03启动仍须Owner单独授权；R-01真实Agent Runtime仍HOLD，Live面板不得显示RUNNING/COMPLETED；H-18仍PARTIAL/BLOCKED_REAL_DATA；Personal Live、WATCH进度Live、C-03/H-13、C-04发布链、C-05/STC-04个人服务与C-06 Runtime的HOLD均未解除。
- 不改变40项Mapping、STC责任、依赖、批次顺序或授权门；不修改生产代码、API、Schema、Migration、RLS、GRANT、Storage、Runtime、G5、Vercel配置或部署。


### D.3 后续版本记录补充

- **V1.16（2026-12-08，MAB-LIVE-FIRST-01）：** 重写§12为真实测试环境/测试账户/测试夹具合同；新增§17 Live-first与M5生产能力接续裁决；更新§15.2准入判断。保留PDW签收原型和原Mapping，不修改生产代码、数据库、权限、Storage、Runtime或部署。

- **V1.17（2026-12-08，MAB-M5-PDW-LIVE-CONTINUITY-01）：** 完成M5→PDW代码、API、数据模型和云端数据只读接续审查；新增§18能力接续矩阵、真实数据库/安全阻断和STC-06施工顺序；§17.4更新为Owner已授权STC-06 Live-first实施准备。保留全部PDW签收设计；未修改生产代码、数据库、权限、Storage、Runtime或部署。

- **V1.25（2026-12-13，PLAN权威指针同步）：** 仅将本册文件头唯一施工计划版本从PLAN V1.82校准为main最新PLAN V2.70；正文施工条款、能力映射、技术设计、历史审计事实及授权边界均未修改。B3反向审查仍按PLAN V2.70 §18.10执行，V1.25不代表B3反向审查或设计补充已完成。

- **V1.26（2026-12-13，PLAN V2.71指针同步）：** 仅更新本册文件头唯一施工计划指针至PLAN V2.71，并同步当前版本状态标签；不修改任何设计条款、工程映射或生产事实。B3反向审查与必要设计补充尚未开始，仍按PLAN §18.10执行。

- **V1.27（2026-12-13，PLAN V2.72指针同步）：** 仅更新文件头唯一施工计划指针至PLAN V2.72，并同步版本状态标签；B3设计条款尚未按本轮首批反向审查结果修订。KNO-011/KNO-021设计缺项、KNO-025有效期语义冲突均保留在308项矩阵V4.56 §4.11，后续定点补图按PLAN §18.10执行。

- **V1.28（2026-12-13，PLAN V2.73指针同步）：** 仅更新本册文件头唯一施工计划指针至PLAN V2.73并同步版本状态标签；不修改B3设计条款。KNO领域26/26已完成独立复核；B3反向审查首批3项结果保存在矩阵V4.57 §4.11，KNO其余能力反向审查与必要补图尚待执行。

- **V1.29（2026-12-13，PLAN V2.74指针同步）：** 仅更新文件头唯一施工计划指针至PLAN V2.74并同步版本状态标签；不修改B3设计条款。KNO-010—KNO-026共17项B3反向审查结果见矩阵V4.58 §4.11—§4.13，后续按PLAN第五步定点补图。

- **V1.41（2026-12-17，PLAN §3.3阶段B原B3工作项第四项结构重组与定点修正）：** 在原文档身份和路径内将B3重组为第0—9章及附录A—D；按职责归位工作面、KNO、专业技术合同、Mapping、施工控制、验收、交接和历史证据；保留40项Mapping、16个KNO稳定ID、11个B3稳定条款ID及全部限制。1,588个非空段落块迁移台账和执行结果见阶段B总报告§B3.13及迁移台账；迁移目标Blob SHA `7bf91bd3a2a34eeaafb68ba790cdc119ac8d71ff`是V1.41结构迁移写回快照，第四项收口指针修正提交`6f39120777c4795bc8af688ead2f92ac7457c57b`后，V1.41当前Blob SHA为`2322af373af6c9d157aee482bfb6061d1e502954`。
- **V1.42（2026-12-17，PLAN §3.3阶段B原B3工作项第五项独立复核与收口）：** 独立复核权威归属、章节索引/引用、代表性内容迁移、施工可执行性、40项Mapping及限制状态；修正重复标题、历史准入快照标识、当前施工入口/阅读路线和阶段C授权表述；同步当前B3版本指针。未改变设计定义、Mapping/KNO身份、专业Gate、Owner授权或生产工程事实；未修改代码、数据库、权限、Runtime、生产数据或部署。





- **V1.43（2026-12-20）：** 依据MHKA-00 §2.1、MHKA-02 §15.4、SECURITY_ACCESS_CONTRACT §14及Owner 2026-12-16岗位—权责—账户正式决策，分离项目归属、管理授权与内容活动身份；修正P1发布责任表达和11.6.5角色矩阵。未修改代码、Schema/Migration、RLS/GRANT、生产数据或部署。
- **V1.45（2026-12-20，身份与审批关系原架构定点整合）：** 在原第1章§1.2统一工程边界、§2.3请求上下文映射、§5.2统一技术实现合同及§3.4 Admin §11.6.5责任矩阵中统一落实身份、资格、授权和人机责任的工程约束；更新§0.4稳定条款索引，统一引用SECURITY_ACCESS_CONTRACT §12、§14。保留原Mapping/KNO/稳定ID及工程HOLD；仅修改架构施工图文档，不修改代码、Schema/Migration、RLS/GRANT、生产数据、Runtime或部署。
- **V1.46（2026-12-20，Owner审批链去重规则定点核查与工程表达补充）：** 在既有§1.2、§2.3、§5.2及Admin §11.6.4—§11.6.5中引用SECURITY_ACCESS_CONTRACT §14.3.1，落实AccountRef识别、连续普通节点边界、最高适用节点Grant校验、独立责任不可合并、跳过记录与Admin/API呈现要求；更新B3-CL-IDENTITY-001。未修改代码、Schema/Migration、RLS/GRANT、生产数据、Runtime或部署。


- **V1.63（2026-12-20，WP-G5-05 EXP-031结果级失效与资格降级证据回填）：** 在唯一B3原§19.15内新增§19.15.8，回填当前生产invalidation_events、Gate资格投影、长期资格、964条对象级依赖边及EXP Live读取链证据；明确BLOCKED非传播完成、Gate dependency_snapshot与领域修订依赖边界、legacy_untrusted与长期资格区别、visual_stage=0的局部含义及RLS Advisor告警/实际GRANT边界。未新增Mapping/依赖图/资格真源/事件表；未修改代码、API、Schema/Migration、RLS/GRANT、生产数据、Runtime、Provider或部署。


- **V1.64（2026-12-20，WP-G6-02 MOH-005静音/提示偏好定点补充）：** 在唯一Personal §11.7下新增§11.7.12，区分audio_muted与proactive_hints_enabled，明确用户主动动作、复用既有Preference域、不建第二Store、局部状态不等于持久化；默认值、作用范围、跨设备同步和音频能力标记为待Owner正式接受。未新增API/表/Mapping，未授权工程实施。


- **V1.65（2026-12-20，WP-G6-06 PER-022/PER-023个人数据导出/删除定点补充）：** 在唯一Personal §11.7下新增§11.7.13，明确Owner本人导出范围、Manifest/私有交付/Receipt，个人数据删除与单对象删除/Grant撤权/源对象删除分离，Reference/Copy/ResumeItem边界，LegalHold/Retention与备份清理待Owner接受；未授权工程/生产操作，未新增API/Schema/Migration/Storage/Mapping。


- **V1.66（2026-12-20，WP-G6-07 XWK-007 Studio→Personal连接合同补充）：** 在唯一Personal §11.7下新增§11.7.14，固化Owner PD-06的Reference默认、Copy显式、Private Collection独立、Project资产不转移及删除/Grant/真源边界；不创建直接Mapping边或新Mapping ID。XWK-018既有设计保持，Migration/备份差异交G7核验。

- **V1.67（2026-12-20，MAB第五步第二阶段WP-G7-04 Storage/备份/恢复当前事实定点刷新）：** 在既有§11.8.7.2原位补充Storage Bucket versioning/lifecycle、对象key/size与SHA证据边界、Storage Migration Ledger来源、当前WAL归档统计、托管备份历史限制、本地快照与数据库恢复演练覆盖范围；明确83条已验证原件未匹配云端对象不等于永久丢失，6条PENDING不等于已验证，8个对象仅key/size匹配且未做字节SHA验证；保留Owner 2026-12-09本地保留/不购买云端存储决策，不授权上传、删除、恢复或生产配置变更。未修改代码、API、Schema/Migration、RLS/GRANT、Storage对象、生产数据、Runtime、环境变量或部署。

- **V1.68（2026-12-20，MAB第五步第二阶段WP-G7-05 Runtime身份/连接工厂/Cloud Executor定点补充）：** 在既有§13.5、§13.6.1、§13.8原位补充Cloud Control独立身份、control.production_runs最小claim/hold/read权限、Producer/Private Worker/Gate身份隔离、Cloud Executor启用与运行证据边界、Vercel环境变量敏感性及只读DATABASE_URL约束。明确当前通用queryRows路径被用于DML且缺少合格控制面写身份，未授权用postgres/supabase_admin补足；不新增平行规范、不修改生产代码/数据库/环境变量/部署。

- **V1.69（2026-12-20，MAB第五步第二阶段WP-G7-06 Vercel部署源包与部署安全定点补充）：** 在既有§13.8原位补充CLI部署源包与Git commit tree差异、.vercelignore/.gitignore边界、.secrets/.env/work/private-originals/本地数据库/备份目录污染证据、公开可达性未验证限制及干净staging/denylist/allowlist/部署后完整文件树验收合同。未读取Secret、原件、数据库页或备份内容；未执行公开GET、环境变量变更、密钥轮换或部署。

###### 11.8.9 A18 W-01/WAT-009/011施工增量（V1.80）

现行WATCH V1.2 §10是稳定施工细节，API §16/PERSISTENCE §6.5.6落地；R4原签收的place/daily/relation视角及all筛选、真实编辑精选、独立章节导语/目录/片段与精确源证据，无新增产品方向。原§3.6 W-01三层rights与W-04退路完整继承。API025/026复用合格目录、API081以原Beat索引兼容，不用章组序号重写历史；选择/保存/失效回程按真实精确版本。现有代码API081已调用listWatchEligible，Gallery已接真实进度API，生产迁移和Batch中的部分验收证据按最新事实继承；旧§W-02/W-03和§11.8“未接/三列”仅历史形成时快照，不得当作当前缺口。实际普通用户同章恢复、三权限及精确目标消费者资格仍未完全证实；旧媒体代理按任一合格作品asset不能替当前修订确定资格。C-05与分类7等旧门保持，不准入未经授权动作；D-01/D-02仍DEFER。WP-G3-01负责W01目录/依据/readback及撤权；WP-G3-02/03保护当前Session/媒资正证，针对目录定位与媒体上下文差额加正反回归；WP-G3-04/05仅既有Adapter准入。原全部40 Mapping和Batch顺序不变；工程定点职责W6归位。
