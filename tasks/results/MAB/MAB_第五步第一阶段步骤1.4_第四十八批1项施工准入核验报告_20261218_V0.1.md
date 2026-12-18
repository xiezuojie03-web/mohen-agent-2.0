# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第四十八批EXP-032施工准入核验报告

- **能力：** EXP-032｜EXP会话恢复
- **批次：** 第四十八批，复杂独立能力单项核验
- **核验日期：** 2026-12-18（UTC+8）
- **启动计划：** PLAN V4.11 §4.2第一阶段步骤1.4
- **执行协议：** TASK_EXECUTION_PROTOCOL V0.5
- **核验基线main HEAD：** 36887647649fbe04ebdc3b0fb885d8af3acee4b2
- **B3 V1.42 Blob：** 7a82f6410396a44193484311eafc095c3b4c95ee
- **策略总表核验Blob：** 7b10f31607da2c2c1f33dfd1bc033c2569ede680

## 1. 启动核验与前序继承

1. 从main最新HEAD 36887647649fbe04ebdc3b0fb885d8af3acee4b2启动。AGENTS、PLAN、AUTHORITY_INDEX、TASK_EXECUTION_PROTOCOL已按新窗口要求完整读取；CURRENT仅读取顶部摘要和当前任务块。入口Blob SHA与第四十七批提交后状态一致，协议仍为V0.5。
2. 启动时PLAN为V4.11，CURRENT与策略总表均显示步骤1.4累计52/308，下一项EXP-032。第四十七批EXP-030已完成；其B3定位、四个步骤1.4字段、HOLD和报告均已写入。
3. 按策略总表原始行序，EXP-032是EXP-030之后的下一项。EXP-032完成后的下一项不是EXP-031：原始行序为EXP-032 → EXP-012 → EXP-014 → EXP-031。不得按ID数值大小重排。
4. EXP-032为复杂独立会话恢复能力，单项执行，不与相邻能力强行合并。
5. 继承第二步FE/BE/DATA差异、第三步G229限制、第四步I-1能力级B3审查、步骤1.2第五批路径定位；不重做前序审计。

## 2. B3 V1.42精确设计依据

唯一设计依据为 tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md，当前正文V1.42。

### 2.1 X-02 Mapping

B3 §3.2 X-02的最终Mapping为X-02，裁决NEW_ENGINEERING + ADD；H-12；D-03高级自动分支/复杂多Agent导演继续DEFER；同时承载PDW03-H13关系边证据字段与校验。依赖X-01关系证据边、G-05最小情境引用。

### 2.2 §11.4.4—§11.4.7

- **§11.4.4八类状态对象：** ExplorationSession必须包含主体/Owner、入口情境、意图、状态、Focus、活动分支、版本、ReturnAnchor和时间；异常可进入RECOVERY_REQUIRED。Focus绑定typed object@revision及局部/时间/空间锚点；Candidate、Transition、Trail、Branch、ObservationState、EvidenceContext各自独立。EvidenceContext保存claim/source revision/evidence/conflict/epistemic/rights/qualification精确引用与核验快照。
- **§11.4.5事件与恢复：** START_SESSION/RESUME_SESSION/PAUSE_SESSION、候选采纳、焦点转移、分支切换、返回起点、查看证据、局部观察和退出来源有不同语义。服务端写事件必须有服务端Actor、event_id、idempotency_key、expected_session_version、request/correlation_id；返回新stateVersion、真实事件Receipt和可恢复引用。版本冲突显式409，重复事件不重复执行。刷新/恢复前先恢复语义状态并重新核验权限/权利。
- **§11.4.6组件落点：** ExplorePage/EntryContextAdapter负责合法入口与会话创建/恢复；ExploreWorkbench协调当前Session与用户命令；ExplorationPathNavigator负责Trail/Branch/Back/Forward/ReturnStart。现有内存模型、页面或静态组件不等于服务端持久化。
- **§11.4.7数据/API/持久化：** 八类对象按Experience合同；Transition追加式、幂等和版本条件；Candidate经用户确认才进入实际路径；EvidenceContext仅引用source/evidence/revision及校验快照，不复制原件；任何新增对象/事件/持久化须EXP/API/Persistence/Security/Agent专业Owner和阶段C批次授权。

### 2.3 §11.4.12基线说明

§11.4.12是B3形成时的历史工程差距矩阵，起始HEAD为旧提交；本批只继承其设计要求，不将其历史源码SHA冒充当前实现。当前main所有相关页面、API、迁移和测试均已重新定向读取。

## 3. 专业合同核对

- **EXPERIENCE_CONTRACT §9.1—§9.4：** ExplorationSession为会话唯一事实源，按主体Owner隔离；八类对象及生命周期独立；事件必须带event_id/session_id/actor_ref/event_type/idempotency_key/expected_session_version/authorization_refs/occurred_at；成功必须有COMMITTED Receipt；来源修订/权利变化/资格撤销使旧EvidenceContext失效。合同明确对象与事件设计不证明当前explore_sessions/API/DB已实现。
- **MOHEN_PRODUCT_EXPERIENCE_CONTRACT §4.2—§4.5：** 候选路径、实际采纳路径和观察历史分离；用户接受才提交Transition；Trail/Branch独立；暂停/恢复保留路径；刷新应从服务端Checkpoint恢复；布局操作不重置路径；幂等、并发版本冲突、越权和撤权负例均属验收要求。
- **API_TOOL_CONTRACT §10.3—§10.4：** API目标操作覆盖Session创建/读取/暂停/恢复/结束、Focus、Candidate、Transition、Trail/Branch、ObservationState和EvidenceContext；写入带事件身份/版本/授权引用，成功返回COMMITTED Receipt及最新session_version。API仅负责传输/校验/鉴权，不拥有Experience对象语义。
- **PERSISTENCE_BINDING_CONTRACT §6.2/§6.5：** Experience拥有八类对象语义，Persistence负责L6状态、版本、事件、Checkpoint和恢复投影物理映射；Owner隔离、Transition追加写、幂等、expected_session_version；具体Schema须按真实库核验，不猜测DDL。
- **SECURITY_ACCESS_CONTRACT §12.4—§12.5：** Session及其子对象按主体Owner、session、用途和当前授权隔离；不能以登录状态或可猜测UUID作为授权。生产RLS、会话失效和跨用户拒绝仍需获授权真实PG/API/浏览器正反测试。
- **AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT KAD6.1：** Agent执行Checkpoint是专业执行链的断点/输入输出版本/续跑条件；它不等同EXP ExplorationTrail/Branch，也不等同个人ResumeItem。不得用Agent Checkpoint替代EXP会话状态真源。

## 4. 当前main代码与数据模型核验

### 4.1 FE｜部分实现

- apps/web/app/explore/ExploreWorkbench.tsx（Blob d03155de1620c57046b149f6f838a516daabc015）：Live分支只接入检索和空间证据读取；全文件未调用/api/explore/sessions。路径/分支/Focus/Observation状态操作来自内存模型与Demo分支。
- apps/web/app/explore/page.tsx（Blob 72d3d87e035b855e830bf8d76d62bc1eb4611af4）：入口接受topic/from/return/card/focus/question/object/objectType/revision/phase/evidence/source，但不接受session_id，也不调用会话读取API。
- 分享API生成的链接为/explore?session_id=...；当前ExplorePage未解析session_id，因此该链接本身尚不能恢复会话。
- apps/web/lib/exploration-model.ts（Blob d3c00e405cb34fd1f2bf9b3c89eac5713c9b2ffe）包含Session/Focus/Candidate/Transition/Trail/Branch/Observation/EvidenceContext内存模型和版本/幂等纯函数，但文件注释明确无IO、无持久化；刷新后不能据此恢复。

结论：Demo本地模型有路径/分支交互；Live缺少session_id入口、会话列表、恢复入口和完整状态恢复。FE部分实现。

### 4.2 BE｜部分实现

当前main已有以下Owner检查API：

| API | 当前实现 | 不等于 |
|---|---|---|
| POST /api/explore/sessions | 创建会话，写intent、origin_snapshot、owner_user_id | 不创建Focus/Trail/Branch事件 |
| GET/PATCH /api/explore/sessions/:id | Owner检查后读取基本字段；PATCH仅title/archived | 不返回完整state/focus/candidates/trail/branches/evidence |
| POST /api/explore/sessions/:id/return | 读取origin_snapshot，仅返回WATCH work_id | 不恢复HOME卡片、完整Trail/Branch或Focus |
| POST /api/explore/sessions/:id/query | Owner检查后运行研究查询，返回decision/research_leads | 不持久化研究结果、候选或事件 |
| POST /api/explore/sessions/:id/share | 返回带session_id的Explore链接 | 不证明链接目标端消费session_id或恢复状态 |
| GET /api/explore/sessions/:id/surfaces | 返回该模式所需资产资格信息 | 不恢复会话状态 |
| POST /api/explore/sessions/:id/insight-views | 生成关系图视图 | 不持久化完整关系/探索路径 |

- apps/web/app/api/explore/sessions/route.ts仅导出POST；没有GET /api/explore/sessions列表接口。
- apps/web/app/api/explore/sessions/[id]/route.ts的GET只读取session_id、intent、title、archived、origin_snapshot、created_at；PATCH只改title/archived。
- 当前API可作为未来FE元数据级入口适配的复用基础，但不是完整会话恢复服务。

结论：BE有创建、Owner-scoped元数据读取/管理及若干辅助操作；没有列表和完整恢复投影。BE部分实现。

### 4.3 DATA｜部分实现

当前GitHub迁移证据：

- 202610281000_explore_sessions.sql（Blob b7bfe557f9a9fb7b8e62d8cf9d85bd1adc1bad7a）：创建public.explore_sessions，包含session_id、intent、origin_snapshot、created_at，并启用RLS。
- 202610291500_explore_session_manage.sql（Blob e0c1ef5c658f9a8f40c82b7e872c004edbb3a98f）：增加title、archived。
- 202610292000_content_ownership.sql（Blob a35f50c2ba64bf8e3d3006689284cdbb7e57c86f）：增加owner_user_id和索引；迁移脚本把历史owner_user_id为空的会话回填到最早创建的active operator。此为迁移脚本内容，不证明生产已执行；不得据此推定任何当前会话实际Owner。
- 本批读取的相关迁移未为explore_sessions建立RLS policy；K3安全边界迁移也未给该表添加policy。实际生产DB/RLS/GRANT/运行连接角色未查询，不作生产状态断言。
- 当前迁移未定义state_version/state_payload、事件日志、Focus/Candidate/Transition/Trail/Branch/EvidenceContext持久化结构或Checkpoint引用。

结论：会话元数据和Owner字段有代码/迁移基础，但完整状态、事件版本、恢复快照和物理授权闭环缺失。DATA部分实现；生产数据库迁移应用状态NOT_VERIFIED。

### 4.4 E2E｜NOT_VERIFIED

tests/e2e/stc02-exp-session-owner-only.spec.ts（Blob 80fdfd45182a06123550b68c8e0ca51156fc179e）定义匿名访问拒绝、双注册用户跨Owner读取/改名拒绝；tests/unit/stc02-exp-session-owner-only.test.ts（Blob 804739a40a039d9eafda903ee30ac2549c1ea765）覆盖Owner-only路由行为。它们是测试源码，不是本批运行回执，也不是会话恢复旅程测试。

本批没有执行测试。没有Live“创建→退出/刷新→重新登录/打开恢复入口→恢复Focus/Trail/Branch/EvidenceContext/ReturnAnchor→重新核权”的E2E回执。E2E保持NOT_VERIFIED；不能据此推断工程未实现或通过。

## 5. 完整恢复语义与边界

恢复不是重新打开一个session_id，也不是只恢复intent/title/origin_snapshot。完整恢复至少要重建：
1. ExplorationSession主体、状态、版本、活动分支和ReturnAnchor；
2. 当前Focus及typed object@revision；
3. Candidate状态（已拒绝/过期候选不能复活）；
4. 已提交Transition及其事件回执/幂等身份；
5. Trail有序路径和head；
6. Branch父子/分叉/head及当前活动分支；
7. ObservationState中用户明确保存的书签状态（默认临时观察不得伪装为持久化）；
8. EvidenceContext的claim/source revision/evidence/conflict/epistemic/rights/qualification引用与核验快照。

恢复时必须重验当前Owner、Session、purpose/scope、来源版本、权利和资格；失效Checkpoint、撤权或过期Revision不得复活。Candidate不等于Trail；Agent Checkpoint不等于EXP Trail/Branch；URL中的session_id不是授权凭证。

## 6. 第二阶段B线定点整改准入

**仅准入：B线FE现有会话元数据恢复入口适配。**

- ExplorePage接收精确session_id并调用既有Owner-scoped GET /api/explore/sessions/:id；只展示现有可验证元数据和明确的“部分恢复”状态。
- 对未登录、非Owner、未知/过期ID、被归档会话分别诚实呈现拒绝/不可恢复状态；不回退到Demo、不自动创建新会话冒充恢复。
- 复用既有share URL和session GET，不新增GET列表、新Route或同义API。
- BE仅复用现有API，不准入接口扩展或新事件服务；DATA仅完成现有字段映射，不准入Schema/Migration/RLS/GRANT变更。
- 完整Focus/Candidate/Transition/Trail/Branch/ObservationState/EvidenceContext持久化、事件追加、state_version/state_payload、Checkpoint及完整恢复仍HOLD，须先完成H-12准备，并取得EXP/API/Persistence/Security/Agent专业Owner及阶段C批次专项授权。
- D-03高级自动分支/复杂多Agent导演继续DEFER；不将其混入基础会话恢复。

## 7. 独立准入结论

**PARTIAL_ADMIT_B_FE_SESSION_ID_ENTRY_AND_EXISTING_OWNER_METADATA_READ_ADAPTER_ONLY; HOLD_FULL_SESSION_STATE_PERSISTENCE_AND_EVENT_MODEL_PENDING_H12_AND_SPECIALIZED_OWNER_AUTHORIZATION; KEEP_D03_DEFER; KEEP_G229_G_HOLD; KEEP_LIVE_RESTORE_E2E_NOT_VERIFIED**

本结论仅是第二阶段B线有限工程范围准入，不是本批代码、API、数据库、权限或生产操作授权。无需新增Owner产品决策；完整持久化须由EXP/API/Persistence/Security/Agent专业Owner完成专项授权后另行核验。

## 8. 本批执行边界与下一项

1. 本批只读核验；未运行测试、未查询生产DB/Runtime，未修改应用代码/API/Schema/Migration/RLS/GRANT/Storage/生产数据/Provider/费用/部署。
2. EXP-032策略总表当前Mapping/条款定位定点修正为B3 V1.42 X-02、§11.4.4—§11.4.7、§11.4.12；历史V1.39定位保留追溯。
3. 步骤1.4累计由52/308更新为53/308。
4. 按策略总表原始行序，下一项为EXP-012｜典籍与原件线索；之后EXP-014，再之后才是EXP-031。不得按编号大小提前执行EXP-031。
5. 本批耗时未取得可靠起止计时数据，不虚报具体分钟数。

## 9. Git同步与回读

- **提交前main HEAD：** 36887647649fbe04ebdc3b0fb885d8af3acee4b2
- **本批一次原子提交：** 报告、策略总表、progress、CURRENT、PLAN及AUTHORITY_INDEX导航指针。
- **回读要求：** 核对全部变更文件Blob SHA、EXP-032四个步骤1.4字段、B3 X-02定位、53/308、下一项EXP-012、H-12/D-03/G229/E2E限制及CURRENT/PLAN/AUTHORITY_INDEX一致性。
- **提交SHA：** 不写入本报告或progress自身；通过Git提交历史和commit对象核验。
