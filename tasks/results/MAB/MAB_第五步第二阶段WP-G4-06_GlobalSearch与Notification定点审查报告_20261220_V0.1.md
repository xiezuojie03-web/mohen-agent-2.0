# 墨痕2.0｜MAB第五步第二阶段｜WP-G4-06 Global Search、Notification定点审查报告

版本：V0.1｜日期：2026-12-20（UTC+8）
起始main HEAD：398bf820e1d9bd0ebfb94ae1d6cdf3c50deafc03
唯一施工计划：PLAN V6.21
执行协议：TASK_EXECUTION_PROTOCOL V0.8
成果标准：MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD V1.3
范围来源：G4范围核定报告正文V0.8、308项最终处置策略表V0.2、B3正文V1.58
当前B3正文：V1.59

## 1. 工作包结论

**READY_WITH_LIMITATIONS**

WP-G4-06覆盖GL-005、GL-006、GL-007、GL-008、GL-009，共5项能力。已回到B3 G-07原始Mapping、MHKA-02下位体验合同、EXPERIENCE_CONTRACT §10、API_TOOL_CONTRACT、SECURITY_ACCESS_CONTRACT、PERSISTENCE_BINDING_CONTRACT及当前main实际代码，核对搜索资格链、搜索错误/降级反馈、通知事件来源、本人隔离、已读更新、分页游标、Session切换和异常恢复。

本包完成的MAB成果是：保留现有公开搜索与通知真源；明确搜索错误/空结果/部分降级的界面差异；明确通知首屏与cursor续页的消费要求；明确通知错误重试边界；形成现有工程差异、责任、整改范围和验收判据。未修改业务代码、API、Schema/Migration、RLS/GRANT、生产数据、Runtime、部署或外部配置。

READY_WITH_LIMITATIONS不表示全局搜索生产可用、通知业务事件已全覆盖、当前main搜索/通知E2E通过或生产数据已验证。GL-005生产证据HOLD继续保留；其他未运行项按NOT_RUN/NOT_VERIFIED披露，不扩大为工作包级HOLD。

## 2. 范围、能力与排除

| 能力 | 本包责任 | 明确排除 |
|---|---|---|
| GL-005 全局搜索入口 | 继承第四步生产证据HOLD；只核对既有公开搜索入口和资格读取代码，不发起生产查询 | 不解除HOLD，不制造生产请求/事件/数据，不重做G5资格审计 |
| GL-006 搜索反馈与恢复 | 核对搜索输入、加载、成功、空结果、HTTP失败、degraded及重试反馈；形成前端定点整改依据 | 不改变检索源、G5资格、搜索排序政策，不新增搜索历史/索引/接口 |
| GL-007 全局通知入口 | 核对通知入口、未读数、列表、cursor分页、事件生产来源及Principal隔离 | 不扩展通知事件种类，不新增通知中心、消息总线、API或Schema |
| GL-008 通知已读与未读数 | 继承H1/H2已验证的单条/全部已读、服务端未读数、本人限定和幂等链，核对当前main是否出现实质偏差 | 不重做H-17专项，不改写已读语义，不把通知回执解释为业务审批 |
| GL-009 通知异常恢复 | 核对401、400、503、面板错误状态、身份刷新及恢复入口，形成既有面板内的定点改进依据 | 不新增独立通知服务、错误事件表或新的Session机制 |

能力分母为5。五项均纳入审查；GL-005是继承限制核对，不转成新的生产证据任务。

## 3. 原始设计依据与权威合同

### 3.1 B3原始设计依据

- B3 Mapping：G-07｜GlobalSearch与NotificationCenter（B-01）。
- B3 §2.2：AppShell全局搜索、通知、账户入口及共享面板/焦点管理。
- B3 §2.3及原§11.10：键盘、焦点、ARIA、错误/空态、响应式和可访问性约束。
- B3 §1.2、§2.3：当前Principal、Session、权限上下文和公开消费资格边界。
- B3 §5.2：全局共享组件与API/数据/权限合同的唯一归属。
- B3 G-07明确：搜索仅返回当前合法公开消费内容，打开结果重新核验PublishedPointer/WorkRevision/G5/rights；通知事件来自有权业务事件，按本人Principal读取，已读回执不代表授权或治理决定。

### 3.2 下位专业合同

- MHKA-02 §14.2—§14.3：全局搜索与个人通知纳入下位体验合同，产品体验目标与API/安全/知识资格合同分工。
- EXPERIENCE_CONTRACT §10.2、§10.4—§10.6：GlobalSearch公开内容发现；NotificationCenter当前Principal私有投影；真实搜索资格、通知隔离和已读回执须由真实服务/数据库/浏览器证据验证。
- SECURITY_ACCESS_CONTRACT §13.1—§13.3：搜索结果公开资格与逐请求重验；通知本人隔离、可信Session、游标和未读数边界；通知不授予源对象访问权。
- PERSISTENCE_BINDING_CONTRACT §7：搜索索引只是可重建公开内容投影；通知未读数、已读状态和cursor由服务端持久化/权威投影提供，账户切换不得复用其他账户缓存。
- API_TOOL_CONTRACT §11及既有API-022目标合同：通知读写按可信Principal隔离；不以旧目标候选或历史快照覆盖当前main实际实现。
- B3 G-07所引API_TOOL_CONTRACT §11、SECURITY_ACCESS_CONTRACT §13、PERSISTENCE_BINDING_CONTRACT §7、EXPERIENCE_CONTRACT §10为本包原始专业依据。

### 3.3 本包定点设计补充

在B3既有G-07条款内补足以下细节，不另建平行规范：

1. 搜索必须区分EMPTY、PARTIAL/DEGRADED、ERROR。只有搜索请求正常完成且所有适用来源均正常返回、结果总数为0，才可显示“没有找到”；HTTP非成功、响应结构无效或检索降级不得伪装为空结果。
2. 搜索降级时保留已成功取得的作品/知识结果，并明确提示部分来源暂不可用；完全失败时给出可重试错误状态。重试复用现有GET /api/search，不建立第二搜索服务。
3. 通知列表首屏使用现有API默认分页；当响应带有next_cursor时，现有通知面板应提供继续读取入口，使用同一API的cursor参数。续页必须保持当前Principal、稳定倒序、去重，并以服务端unread_count为准；身份变化、Session失效或重新打开面板时清空旧列表与cursor。
4. 通知错误状态须区分未登录/Session失效与服务不可用；服务不可用提供面板内明确重试动作，重试仍走现有Session刷新与GET /api/notifications，不新增API。
5. 通知事件来源范围保持当前已证明的studio.execution_receipts INSERT触发器；不推定其他业务事件已接入，不进行历史回填，不为补足“覆盖率”制造事件。

## 4. 当前main工程实现核查

以下为当前main静态代码、迁移和测试文件核验；本包未读取生产搜索/通知业务数据，未执行生产请求或当前HEAD E2E。

| 工程对象 | 当前main Blob SHA | 核验事实 |
|---|---|---|
| GlobalNav | apps/web/app/components/GlobalNav.tsx — 445599b78908d0cf774965cbf38b7e2e8548e3f5 | 搜索仅保存works/knowledge/状态；请求catch清空两类结果；不检查res.ok，不读取degraded；searched=true且无结果时统一显示空结果。通知只请求首屏，不读取next_cursor；已有loading/auth_required/error/ready状态；错误文案要求重新打开面板才再次GET；没有面板内重试按钮。 |
| 搜索API | apps/web/app/api/search/route.ts — 889350f839b7a98a459ead813aeb2c7274087c63 | GET /api/search?q校验空查询；并行调用retrieveMaterials与listWatchEligible；返回works、knowledge和degraded；路由没有独立异常包装，来源服务抛错可形成非成功HTTP响应。 |
| 知识检索 | apps/web/lib/mohen-agent/retrieve.ts — 79ba042c6966a2e49d0f2f250c7b4d3fb9e8c8b9 | 只读L5 read_model查询；调用assertQualificationContext；SQL按当前G5 qualification_allows过滤；异常返回materials=[]、degraded=true、coverage=UNAVAILABLE，不静默编造材料。 |
| 公开作品 | apps/web/lib/publication.ts — 324e529f98f4d121082eba9b9b2f0e34ff9d9a83 | listWatchEligible读取已发布作品，并对Studio/Legacy来源分别执行当前资格核验；资格未知时拒绝加入搜索结果。 |
| 通知API | apps/web/app/api/notifications/route.ts — 659a79f3814ea203fdfd736d00e601f2168470ce | GET从getSession()派生身份，签发数据库Session token；limit 1—100、cursor校验；返回notifications、unread_count、next_cursor；未认证401、参数错误400、服务异常503。PATCH仅允许本人单条已读或全部已读。 |
| 通知Repository | packages/data-access/src/notification-repository.mjs — 86a57e800305db58e7854ec7d90bfc4b194967b5 | 使用signed-session app transaction及mohen_app_runtime；显式user_ref=actorId并由RLS再次隔离；cursor按(created_at,id)稳定倒序；单条/全部更新均按actorId限定。 |
| 通知Migration | supabase/migrations/20261203093956_h1_notifications_spatial_evidence.sql — 9012cbabb3491e89274df5ba88de198808306737 | H1为notifications增加event_key/source_type/source_ref、幂等唯一索引、用户倒序/未读索引、FORCE RLS和本人策略；仅studio.execution_receipts INSERT触发通知；事件收件人取delegations.requester；不回填历史通知。 |

### 4.1 搜索资格与恢复链判断

- 搜索作品来源不是任意作品表枚举；listWatchEligible逐作品执行当前资格检查。
- 知识来源不是私有研究正文；retrieveMaterials读取L5 read_model并要求可信服务端qualification context及G5资格。
- 搜索资格链本身保留KEEP，不把GL-006的前端错误反馈缺陷误判为G5资格设计缺失。
- 前端没有消费degraded字段，也不检查HTTP状态；检索服务降级、路由异常或无结果可能被呈现成同一种空结果。这是已定位的FE工程差异，不要求新增API或数据对象。

### 4.2 通知权限、事件与分页判断

- 通知读取/更新由当前Session派生Principal；Repository显式user_ref过滤与RLS形成双重隔离。
- H1 Migration只对新执行回执生成通知，事件键绑定receipt ID并防重复；不回填旧事件。
- API与Repository已经实现cursor分页，GlobalNav没有传入cursor、保存next_cursor或继续读取下一页，用户无法通过现有面板读取首屏以外通知。
- 当前事件生产者范围仅证实execution_receipts；未发现可据此推断全部Studio/HOME/EXP/WATCH/Admin事件均已接入的依据。该范围限制不构成MAB必须新增事件总线的理由。

## 5. KEEP / ADAPT / ADD逐项处置

| 能力 | FE | BE/API | DATA/权限 | 处置 |
|---|---|---|---|---|
| GL-005 全局搜索入口 | KEEP既有入口 | KEEP当前G5/L5与已发布作品资格过滤 | KEEP既有发布指针/读模型；生产搜索证据继续HOLD | KEEP；只继承限制，不启动生产查询 |
| GL-006 搜索反馈与恢复 | ADAPT：显式区分HTTP失败、空结果、degraded/partial，保留成功来源结果并提供重试 | KEEP现有响应中的ok/degraded/reason；只要求明确响应契约，不扩展路由 | 不新增搜索历史、索引、表或资格对象 | ADAPT FE |
| GL-007 全局通知入口 | ADAPT：消费next_cursor，在现有面板提供继续读取；保留稳定顺序/去重/当前账户隔离 | KEEP现有GET cursor、limit、next_cursor和Principal校验 | KEEP public.notifications、event_key、RLS和索引；事件源覆盖限制如实保留 | ADAPT FE；BE/DATA KEEP |
| GL-008 通知已读与未读数 | KEEP现有单条/全部已读和服务端回读 | KEEP现有PATCH与Repository | KEEP user_ref + RLS双重本人隔离 | KEEP；不重复施工 |
| GL-009 通知异常恢复 | ADAPT：在现有error面板内增加显式重试动作；401保持auth_required，503保持可恢复服务错误 | KEEP现有401/400/503分类及GET/PATCH；重试复用GET | KEEP现有Session/RLS，不新增故障记录或Session服务 | ADAPT FE |

**ADD：无。** 不新增业务对象、搜索服务、通知服务、事件总线、表/列、Migration、RLS/GRANT、API路径、角色或生产数据。

## 6. 定点整改依据、责任与验收判据

### 6.1 GL-006｜搜索反馈/恢复

- 整改对象：apps/web/app/components/GlobalNav.tsx。
- 目标：搜索面板至少区分idle/loading/ready/empty/partial/error；只有成功且无降级、两类来源均完成且无结果时显示EMPTY。
- 响应处理：先检查res.ok，再校验响应结构；读取ok、works、knowledge、degraded。degraded=true时保留可用结果并显示部分降级提示；非成功HTTP、JSON解析失败或结构无效时显示ERROR而非EMPTY。
- 重试：保留用户查询词，重试同一GET；成功后清除错误状态。不得以空数组掩盖请求失败。
- 禁止事项：不得绕过G5资格、不得扩大检索来源、不得复制私有材料、不得新增搜索历史或缓存真源。
- 验收：正常命中显示结果；正常零命中显示EMPTY；degraded=true且作品有结果时作品仍显示并提示知识源降级；完全无结果且degraded=true不得显示“没有找到”；HTTP 500/非JSON不得显示EMPTY；重试成功恢复结果。

### 6.2 GL-007｜通知cursor续页

- 整改对象：GlobalNav通知面板及其现有状态管理；API/Repository沿用当前实现。
- 目标：首屏读取next_cursor；存在游标时显示“加载更多/继续读取”；请求使用同一GET API的cursor参数；追加前按notification.id去重并保持(created_at,id)倒序。
- 状态：续页loading、续页error、无更多页分别表达；续页失败保留已有通知并允许重试；unread_count始终采用服务端回执。
- 身份：Session身份变化、401、面板重新初始化时清空notifications、cursor和续页错误；不能把A账户cursor用于B账户。
- 禁止事项：不新增通知历史页、独立通知中心、通知事件表、事件总线或API；不扩大事件源。
- 验收：多页通知逐页可达且无重复；末页不再显示继续入口；续页失败保留已加载数据；账户切换后只显示新Principal数据；未读数与服务端回执一致。

### 6.3 GL-008｜已读/未读

- 维持现有单条/全部已读接口和Repository实现。
- 施工后回归：单条已读只更新当前用户指定通知；全部已读只作用于当前用户；更新成功后按服务端回执同步状态与unread_count；跨用户ID返回404；Session失效返回401。
- 不因前端分页调整改变既有已读/未读语义。

### 6.4 GL-009｜通知异常恢复

- 整改对象：GlobalNav通知面板。
- 目标：401显示登录要求并清空私有缓存；503/其他可恢复服务失败显示错误原因类别和显式“重试”操作；重试执行当前Session刷新后重新GET。
- 不允许将503、超时、无效cursor或解析错误呈现为“暂无通知”。
- 验收：401不残留前一账户通知；503显示错误而不是空态；重试恢复后显示当前用户结果；重试失败仍保留明确错误；不触发PATCH或任何写操作。

### 6.5 原STC专业责任映射

- FE/Global Experience：GlobalNav搜索状态、通知列表、cursor和恢复交互。
- API：API-031搜索响应兼容性；API-022通知GET/PATCH及错误码契约。
- DATA/Persistence：L5 read_model、publication资格读取、public.notifications、cursor排序、event_key幂等和RLS。
- Identity/Security：getSession、签名DB Session、Principal派生、账户切换清缓存和RLS。
- 共享对象：GlobalNav、API-022、API-031、notification-repository、notifications Migration。
- 依赖：G1/G3既有身份/发布资格与跨工作面合同；不改变原STC-01—05专业责任。
- 不创建STC施工任务号，不要求本地执行方提前接收或施工。

## 7. 证据限制与真实运行边界

1. GL-005：第四步策略表对其明确为生产证据HOLD；真实生产搜索请求、对象/Revision、consumer/purpose/scope、G5资格/权利、允许/拒绝回执尚未形成完整证据。本包未发起生产搜索，不解除HOLD。
2. 搜索：当前main源码已定位，但本轮未执行当前HEAD浏览器搜索、API故障注入或生产请求；搜索E2E仍NOT_VERIFIED/NOT_RUN。现有stc01-global-shell规格只验证全局入口与壳层，不证明搜索请求/响应闭环。
3. 通知：H2历史报告记录H-17在隔离PG17、真实注册账户、实际Next.js/API/Chromium中PASS/CLOSED；该报告总体H2仍为PARTIAL（H-18真实数据阻断）。H2运行记录47089622117属于历史隔离测试，不是本次HEAD新执行，也不是生产通知业务流证明。
4. 当前生产通知表及生产事件覆盖情况本轮未读取；不得将H2隔离Fixture、Migration代码或当前API存在解释为生产通知已生成。
5. 其他通知事件来源尚未建立完整范围清单；本包只确认execution_receipts触发器，不推定未接入事件均为缺陷。
6. 搜索与通知真实浏览器、辅助技术和生产运行证据，按后续STC施工/验收责任执行；不构成本包MAB依据准出的普遍前置条件。

## 8. 工作包内反向复核

执行方完成第二轮反向核对，逐项质询并确认：

- 是否把搜索资格缺陷误判为G5缺失：否；当前L5与作品资格链有实际代码路径，缺陷在反馈层。
- 是否把degraded空数组等同正常空结果：否；已明确区分EMPTY与PARTIAL/ERROR。
- 是否把通知cursor API存在等同前端分页完成：否；已明确API已实现、GlobalNav未消费。
- 是否把H2隔离测试等同生产PASS：否；保留历史测试环境、提交时点和生产证据限制。
- 是否因通知事件源有限而擅自新增事件总线/生产者：否；保持既有事件源边界。
- 是否把H2已完成的身份隔离/已读能力重复列为施工：否；GL-008 KEEP，GL-007/009只处理未闭合FE呈现。

本节是执行方分离式技术反向核查记录，不冒充第三阶段独立Reviewer签发。MAB第五步第三阶段尚未启动；正式独立复核仍须在第二阶段全部工作包、全局限制汇总和跨组完整性核对完成后按PLAN执行。

## 9. 准出判据与结论

- 五项能力均有明确范围、原始设计依据、当前main工程落点和KEEP/ADAPT判断。
- GL-006、GL-007、GL-009的FE整改目标、工程对象、边界、依赖、责任、风险和可验证验收判据完整。
- GL-005生产证据HOLD原样继承；GL-008既有H2已验证能力不重复施工。
- 搜索/通知的未知生产状态与未运行E2E均明确披露；可通过限制与后续验证安全交接，不阻断本包设计/整改依据准出。
- 不新增Owner产品决策，不改变已批准的产品/身份/权限边界。
- 不修改业务代码、API、Schema/Migration、RLS/GRANT、生产数据、Runtime、部署或环境变量。

**正式结论：READY_WITH_LIMITATIONS。工作包级MAB HOLD=0。**
限制：GL-005生产证据HOLD继续保留；当前HEAD搜索/通知真实浏览器与故障恢复E2E未运行；通知事件生产覆盖范围未核实；H2仅作为历史隔离集成证据引用，不宣称当前生产PASS。

## 10. 提交后核验

本报告与B3 G-07补充、G4范围报告、AUTHORITY_INDEX、progress、CURRENT应在同一原子提交中写入main。提交前核对HEAD；提交后回读六项正式文件及新报告，核对正文版本、能力分母、工作包状态、路径、链接和下一任务。若提交或回读失败，状态必须标记SYNC_PENDING，不得宣布G4闭环。
