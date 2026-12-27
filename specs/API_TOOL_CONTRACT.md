# MoHen｜API / Tool 集成与安全机器合同（B0.3增量修订）

> 2026-10-31：随Owner批准的K3本地施工接入的技术设计要求；本文设计状态和历史源码证据不等于当前运行准出。首批工程范围、已测结果及剩余HOLD见 `tasks/results/K3_C1_LOCAL_CONSTRUCTION_20261031.md`。MHKA与生产权限未激活（2026-10-31历史状态）。2026-12-02状态澄清：MHKA-00至05现为当前设计权威；本合同仍为DESIGN_CANDIDATE_NOT_APPLIED，生产权限与数据库策略仍未激活。

> `status: DESIGN_CANDIDATE_NOT_APPLIED` · `owner: MHKA-05`。
> 本文件针对现有真实API和Tool职责给出**最小统一约束**，不声称下列目标请求字段或错误枚举已在现有代码实现。未来可以生成OpenAPI，但不必同时维护人工合同和一份冲突的OpenAPI作为双重权威。

**现行内容资格有效性（Owner 2026-12-10；B3 §19.15.8；A18-W1归位）：** G0—G5的已签内容资格不因历史`valid_until`墙钟值到点一律失效。资格效力取决于独立决定、当前有效投影、实际Artifact精确Revision/内容指纹、上游依赖快照、对象范围/用途/消费者、来源及逐动作权利、有效策略版本与真实撤权状态。长期资格须有明确依据和复审条件；保留原时间、签发身份与审计记录，不批量重签、回填或改写legacy_untrusted。**当前签发/重签/实际操作授权**另按ReviewerBinding/Credential、有效Grant、Session、实际权利/执行授权期限明确校验；过期或撤回不得新签发、派发或扩大访问，已签内容资格是否仍合法按前述内容绑定及真实授权撤回/主体/策略条件判断，不能因历史签发时间到点就推断全部成果失效。真实来源许可/业务范围的时段限制照常生效。目标消费者必须独立匹配当前consumer/purpose/scope；producer、visual_stage、agent、watch等不得互借资格。

接口只传/验证实际对象的目标资格与现行授权，不能自行定义资格日历TTL；旧K3实例中内容资格‘到期’应按最新Owner裁决区分实际内容/权利/授权失效，仍须拒绝过期Session/Grant、实际许可越期及错consumer。保持已有HTTP语义与风险负例，不新增资格端点。

## 1. 合同唯一性与分类

- API = 软件请求/响应/资源权限的真实机器合同；Skill = MHKA-04的专业任务能力；Tool = 具体原子操作；Production Tool = 受控生产申请入口。`ExperienceAction`是MHKA-02用户行为，不是一条自动定义的API。
- 优先取当前 `apps/web/app/api/**/route.ts` 的实际实现和U07动作字典，逐项记录: HTTP method+path、业务资源、caller角色/上下文、项目和对象归属、作用与引用版本、响应形状、失败状态、幂等键、费用/权利、实现文件、测试、激活状态。**API存在不代表U07动作PASS；U07候选API数量也不等于现有路由数量。**
- `mohen.six-stage.v1`属于专业生产链代际，`mhka.v1`属于文档/治理代际，两者不得用同一字段混写。合同修订要保留旧客户端兼容或显式失败迁移。

## 2. 高风险既有接口和必须验证的行为

| 实际代码/路径 | 核心责任 | 正/反例要求 |
|---|---|---|
| `apps/web/app/api/studio/research-tasks/route.ts` | 建立受托研究任务 | 有项目授权成功；越权/预算/无资料HOLD |
| `apps/web/app/api/studio/research-tasks/[id]/production/route.ts` | 触发唯一生产请求 | 禁止重复run无审计；不由Agent自写G PASS |
| `apps/web/app/api/studio/works/[id]/preview/route.ts` | 预览有版本的作品 | 不把未授权研究图片公开；修改版本一致 |
| `apps/web/app/api/admin/submissions/[id]/decision/route.ts` | 运营作品决策 | 与知识G Reviewer分权；无法越权代签 |
| `apps/web/app/api/works/[id]/publish/route.ts` | 作品公开/撤回 | 作品/所用资产资格/媒体许可均实时有效 |
| `apps/web/app/api/public/works/[id]/route.ts` | 公众WATCH合法作品消费 | 撤权/私有版本/缓存必须拒绝 |
| `apps/web/app/api/explore/sessions/[id]/query/route.ts` | EXP合法知识探索 | G5用途/双消费者限定；禁止研究资料漏给公众 |
| `apps/web/app/api/governance/gates/decisions/route.ts` | 资格决定访问 | 独立Reviewer身份；与Producer物理写入隔离 |
| `apps/web/app/api/studio/materials/import/route.ts` | 用户素材导入 | SEC-01 Data API/RLS/归属/许可负测先于公开恢复 |

### 2.1 源码级接口差异及误报纠正（固定`a001/production@759dbbd0`）

U07 V4 85个候选HTTP方法及路由已完成只读源码检查：**82个方法匹配、2个方法冲突、1个未发现独立路由**。此前未规范化`:id`参数造成的“无路由”误报已校正；本结论仅证明**源码入口与HTTP方法**，不宣称请求响应与数据库权限全面合规。

| 候选需求 | 当前真实源码 | K3处理 |
|---|---|---|
| `API-043 GET /api/studio/works/:id/revisions` | 当前仅导出 `POST`，body=`plan_id` | 不更改既有POST；先核是否有等价版本列表服务，确无则设计GET并补响应、守卫和回归 |
| `API-044 GET /api/studio/works/:id/revisions/:rev` | 当前仅导出 `POST`，body=`beat_diff` | 不把修改接口冒成版本读取；保留CAS/409，另补真正GET读取定义或等价路径 |
| `API-X01 GET .../revisions/:rev/panels/:panel` | 未发现同路径route.ts | 检查导演`/panels`已有方法能否覆盖作品修订面板，缺时才新增唯一接口 |
| `API-055 POST .../admin/submissions/:id/decision` | body=`decision` approve/reject；Operator登录；存在部分业务失败仍用HTTP200的返回 | 统一业务错误与HTTP错误，作品运营审核不自动授知识G5 |
| `API-062 POST .../governance/gates/decisions` | body=`work_id,revision_id?,decision,note?`；reviewer身份 | 当前调用是作品发布Reviewer；不得冒充全套D/G独立资格签发 |
| `API-078 POST .../rewrite-beat` | body=`expected_revision_no,beat_diff`；返回版本号；409冲突 | 真实CAS正反例、缺媒体/权利、越权及版本一致性回归 |
| `API-X03 PATCH /api/explore/sessions/:id` | 已存在GET+PATCH及 `title,archived` 字段 | 保留已有实现，角色/会话所有权需在DB层负测 |

**规范边界：** 其余已匹配路由的完整成功响应、错误分支、资源角色与DB权限仍未全部归一为机器Schema。必须依据`K3_U07_V4_85候选API_源码方法与字段冲突核验_V0.2.csv`对症补齐，**不得仅因82/85同名或HTTP方法相符宣称设计合同/运行测试全面完成**。

## 3. 机器状态及异常语义

必须区分 `request_received` / `queued` / `running` / `candidate_ready` / `stage_completed` / `gate_review_pending` / `qualified` / `published` / `hold` / `blocked` / `failed` / `cancelled`。这是**合同语义集合草案**，不是声明现有数据库均有对应枚举。不得以HTTP 200或 `run.status=done` 代表知识G签发成功。

推荐统一错误封套字段（需字段级核实际现有路由）：`request_id`,`resource_ref`,`status`,`reason_code`,`blocked_refs`,`next_allowed_action`,`retryable`,`required_role`,`evidence_refs`。错误必须避免泄漏私有引用/权限细节；只有有权内部用户可见更完整的审计。

## 4. Tool与费用调用

工具注册至少标识：canonical ID/版本、目的、可用执行上下文、最小输入、合法来源范围、外传/存储限制、预算、超时、结果身份、失败码和测试。GIS、OCR、VLM、文本模型不因工具能力强而自动获得知识写入、第三方数据传输或版权许可。所有生产类调用都经现有生产入口，禁止Studio另建绕Gate的“快速正式事实”链。

## 5. 资格和两种读取消费者

Studio内部研究读取按R1 POL-01校验项目与来源用途；公开WATCH/EXP消费只用合法作品及L5分面；Agent文字与visual_stage图片展示用途隔离。证据返查不得成为通用底层开放查询API。无适用G、用途/时点/权利不合时失败关闭；缓存需同当前资格重新校验。

## 6. 一次性工程应用和测试

本文件在K3仅供未来迁移。工程恢复后先导出现有路由签名与调用方，再锁定唯一机器规范（可以直接生成OpenAPI），按请求字段/响应形状/鉴权/错误/幂等/版本/测试对照修订；未完成项不得标REAL或PASS。与现有合同无冲突的接口维持兼容，不为满足候选名义批量改路由。


## K3定向补充：已证路由与未冻结边界

`API-055 POST /api/admin/submissions/:id/decision`：现行请求仅`decision=approve|reject`、Operator cookie session；错误登录/无角色403、JSON错误400、非法decision400；委托publishWork/rejectWork返回业务失败时可能出现HTTP200但`ok:false`。目标应将业务失败映射稳定HTTP状态+reason_code并为旧客户端设迁移验证；**不得声称目标错误封套已在代码实现**。

`API-043/044`所涉同路径POST分别为保存版本（`plan_id`）和改稿（`beat_diff[]`、rev整数、409冲突），不是GET；GET读取须先搜索等价服务后有界补建。API-X01的plan级`getWorkPanels(planId)`不能被视作持久修订面板读取。新版GET必须校验work/revision/panel身份、项目归属、授权素材及缓存撤权。

路由统一审查列：真实method/path、query/body、2xx schema、4xx/5xx reason、调用者、resource_owner、项目绑定、DB角色、版本/幂等、状态变化、POS/NEG/AUTH源码和未来运行测试。85条未核字段保持`NOT_FROZEN`，不能由此段填充虚构响应。


## 7. K3源码复核后的接口兼容与修复顺序

API-043、API-044 的目标 GET 不存在（同路径现有 POST 继续保留）；API-X01 的 `work/revision/panel` 读取缺源。必须先在已有版本、导演面板和材料读取服务中查找等价能力，再决定对已有 Route 增加 GET，禁止新增同义服务。所有新增读接口应验证 Owner、Revision、关联 Plan、媒体许可和权限撤销，不能将预演中的导演 Plan 面板当作已保存作品修订。

业务失败不能只凭 HTTP200+ok:false 让用户误以为操作成功。对 API-055 等旧兼容行为制定：第一阶段客户端识别`ok:false`、展示 reason 且不更新UI成功状态；第二阶段按原因设置稳定HTTP非2xx并同步测试/调用者；全程保留旧客户端适配验证。Reviewer作品发布签核不替代专业G0—G5。

所有已核路由的成功字段、实际状态以及守卫只构成**路由级证据**，不能证明下游query参数化、DB服务账号/RLS/调用者身份或缺失的前端动作。`K3_U07_V4_85候选API_源码方法与字段冲突核验_V0.2.csv`保留逐项source blob和`NOT_FROZEN`，不生成第二份同义API规范。

**必须执行的终审矩阵**：对每个API ID提供独立的实际`request query/body -> route guard -> business service -> SQL role + resource binding -> response success/error -> client caller -> POS/NEG/AUTH`证据，不可用统一模板替代。路由重用应建立多ID到唯一实现的合法别名，不重复改写已可用逻辑。状态 `K3_API_END_TO_END_CONTRACT_HOLD`。

## 8. 公众读接口与发布/知识资格的精确兼容条款（固定源码复核）

| API | 源码实现与主要响应 | 兼容/必要修改 | 反例 |
|---|---|---|---|
| API-023 GET `/api/public/evidence/:id` | `queryRows`直接查`read_model.evidence_pointers`，200 `ok:true,evidence:{id,display_locator,display_excerpt}`；404 `not_found` | 保留响应shape，复用合法读模型资格服务，增加G5/current+purpose+consumer+expiry+snapshot，未获权时隐藏 | 无G5、撤权、其他consumer/用途 |
| API-025 GET `/api/public/works` | `listPublished`，200 `ok:true,works[]` | 保留作品published指针，逐结果过滤知识引用与媒体有效权限 | 发布后撤权仍公开 |
| API-026 GET `/api/public/works/:id` | 200 `ok:true,work`，404 `not_found` | 与目录使用同一许可策略；无权作品不可枚举 | 跨用途、已下架但缓存存在 |
| API-027 GET `/api/public/works/:id/eligibility` | 200 `ok:true,eligible,reason=published|not_published_or_revoked` | 当前按pointer membership作判断，目标应区分作品已发布与知识当前合法，必要时保持兼容字段并增加机器原因 | 旧pointer但G5无效 |
| API-028 GET `/api/public/works/:id/program` | 200 `ok:true,program:work.content`，404 | 节目单媒体和证据按修订/consumer/权利过滤，不能以作品曾审核放行历史引用 | 外部媒体已撤权 |
| API-030 GET `/api/public/works/:id/share` | 200 `ok:true,shareable,share_url,revision_no,title`，404 `not_published` | 保留原链接格式并加现行授权Guard，复制的旧链接不永久授予读取权 | 撤权/旧版链接复活 |

调用链：`route.ts → apps/web/lib/publication.ts/listPublished → publication.published_pointers + publication.works + publication.work_revisions`；本链**不是**自动的 `read_model` 合法专业资格校验。`publication.ts/checkPublishEligibility` 检查作品Reviewer及媒体权利，但与G0—G5独立Gate是两套资格。`API-062`只签作品Reviewer，不是史学G5。安全合约`SEC-PUBLIC-01—06`对应本表；前端WATCH与EXP必须消费统一合法守卫。

`API-067 POST /api/studio/research-tasks`：真实请求`prompt`必须非空且最长2000，`topic?`、`work_id?`；401无登录、403work非归属、400空/超长/坏JSON，成功200 `ok:true,task_id,degraded,decision,research_leads,production`；其`requestProduction(created.taskId)`可能自动请求真实D生产。目标要求该调用严格走现有Registry/Job授权，不能因Studio自然语言请求让全禁用Job被旁路启动。生产失败须保留`production.ok/reason`，客户端不得把 `ok:true` 解释成研究生产完成。

`API-043/044/055/062/078`及其旧POST/Reviewer语义以源码证据账和本合同前文为准；不得因增加GET或独立G签发而复写旧已合法的作品操作。实际现有DB操作权限、并发及历史客户端仍`NOT_RUN`。


## 9. K3-C2｜四项新增源码直验与不可混同的安全/状态目标（2026-10-31）

以下是**源级新增**，不把85项整体提升为已验收：

| ID/固定源码Blob | 已证真实请求/守卫/返回 | 已证限制与K3目标合同（尚非已实施） |
|---|---|---|
| `API-035 GET /api/studio/materials/:id` `route.ts@c2093c97` | `guardRoute(params,null)`只要求登录；按`public.assets.asset_id`取`id,title,kind,license,author,intended_use,status,created_at`；存在返回`ok:true,material`，缺失404 | 该路由读的是**公共资产台账而不是用户导入素材**。原`202610280940_assets.sql@c8b87b53`的`public.assets`无Owner列，含verified/demo/candidate；不可错误追加owner谓词。应按共享资产用途与许可、项目授权分面判断是否允许Studio展示/引用；裸资产查询与“已获作品使用权”分开。RLS/调用身份尚未证，未来负测candidate/未授权素材、被撤权用途及权限环境。 |
| `API-059 POST /api/explore/sessions/:id/query` `route.ts@2420f377` | `guardRoute(params,'public.explore_sessions')`；请求`question`非空字符串；无效JSON/问题400；调用`runResearch(question.trim())`，成功`ok:true,decision,degraded,research_leads` | 当前路由不向`runResearch`显式传`session_id/consumer=EXP/purpose`，需追下游是否使用当前合法G5或仅公共研究。不能由路由守卫推断搜索结果具有合法发布资格；明确EXP作用域与来源权利、不合法输入的HOLD。 |
| `API-070 POST /api/studio/works/:id/beat-order` `route.ts@a4e90da3` | `guardRoute(...,'publication.works')`；body`expected_revision_no`,`order[]`，坏JSON/不合法输入400；调用`reorderBeats()`；冲突409带`revision_no`；成功`revision_id,revision_no` | 需在下游检验`order`是否是原分镜ID唯一完整排列、work/revision所属绑定及DB原子CAS；不能仅凭HTTP409断定并发安全。原有正反路径保留，未来测试重复/缺失/越权ID、双写竞态、Operator跨用户操作。 |
| `API-057 POST /api/admin/users/:id/status` `route.ts@d383df8f` | 使用HMAC cookie，operator角色；禁止自身禁用403、目标不存在404、最后一名活动operator禁用409；除`status='active'`外都取`disabled`，成功直接UPDATE `public.users.status` | `getSession()/middleware`仅核签名和过期，未读当前users.status；`/api/auth/me`会查active但其他受保护Route不一定查，**账户禁用可能不会立即使已签Cookie失效**。目标应对所有高权/敏感请求检查当前状态与角色撤销版本，明确定义停用瞬时失效；枚举限定`active|disabled`，非法输入400；最后Operator约束用数据库事务锁与重读防并发竞态。 |

**共同证据**：`apps/web/lib/session.ts@8e5b4dcd`、`apps/web/lib/guard.ts@1c0e00e2`、`apps/web/lib/ownership.ts@28fe3fbb`、`apps/web/middleware.ts@99d24fd2`、`apps/web/lib/auth.ts@10186ead`、`apps/web/app/api/auth/me/route.ts@a000eb69`；上述路由守卫与用户状态**只在实际调用路径范围内**确认，不能把未读取DB层列为已通过。C2仍整体HOLD，余项按85行原账逐ID完成。


## K3-C2｜本轮15项真实Route逐项核验及合同差额（非运行PASS）

以下按固定提交`759dbbd0`直读Route和部分业务模块，对应完整Blob与细项已回写唯一85行账；如需字段级细目只以该账为准，而非建立第二份API规范：

| API | 已证请求与成功形状/调用 | 关键设计差额 |
|---|---|---|
| 015 | `GET ?q`，`ok,materials,degraded`；`retrieveMaterials` | 缺当前资格目的、时效、依赖动态守卫的验证，必须可见降级 |
| 016 | `GET :sessionId`，`ok,session`；Owner或Operator | Operator跨用户权限分操作收紧；PATCH复用同路由，不混淆method |
| 017 | `GET :sessionId/surfaces`，`ok,available,surfaces` | 当前全局`readProductionRelationSummary()`未按会话topic限定；跨主题防混 |
| 018—019 | `GET spatial?topic`返回coverage和数据；`GET spatial/compare`返回timeline | 无足够历史时段不得伪造可比较地理对象 |
| 020 | `GET gates/requests`，`ok,requests[]`；Operator/Reviewer | 审计列表≠独立Gate候选队列，最小脱敏和Reviewer审查资格边界 |
| 033 | `GET conversations/:id`，`ok,conversation` | P0无owner列且SQL按ID查询；必须补历史对话资源级隔离 |
| 034 | `GET director-plans/:id`，`ok,plan` | 现有Owner/Operator守卫保留，明确Plan与委托项目绑定 |
| 036—039 | task events/materials/stage/status，分别返回`events/materials/researchLeads/stage/task` | 客户端当前状态只从真实事件形成；内部材料不得跨域公开 |
| 040—041 | `GET studio/tasks`按owner返回`tasks`；`GET studio/works`按owner返回`works` | 继续复用Owner过滤，验证真正DB角色与停用会话 |
| 047 | `POST admin/acl {user_id,roles[]}`，`ok,user_id,roles` | 最后Role保护须原子事务，权限撤销须即时使旧Token失效 |

`API-033`源级缺口是有界P0安全设计阻断；`API-017`跨会话主题和`API-020`候选审核混同也是明确目标缺口。其余仍只有Route级部分字段证据，完整嵌套响应、传递性SQL授权、运行E2E不得升级PASS。对4xx/5xx、并发、角色吊销和权限撤回的具体用例见85原账。


## K3-C2｜85项唯一API的逐行目标合同及原路由兼容处理（2026-10-31设计施工）

**唯一定义规则**：每条`API-001—081`及`API-X01—X04`的可施工目标合同，现在由同目录原文件`K3_U07_V4_85候选API_源码方法与字段冲突核验_V0.2.csv`中以下新增列组成，不再新建85份API规范：`K3_C2_target_input_definition`（方法、路径、观察到的字段、目标类型及校验）、`K3_C2_target_response_and_http`（实际顶层键与目标成功/错误码）、`K3_C2_target_authorization`（用户角色、对象Owner、资源与资格授权）、`K3_C2_target_state_and_transactions`（GET纯读、POST事务与幂等/CAS）、`K3_C2_source_evidence_and_gap`（源文件、Blob、导入模块与DB证据等级）、`K3_C2_target_implementation_point`（最小改动源路径）、`K3_C2_positive_negative_security_test`（原ID的POS/NEG/AUTH）；上述字段的`TARGET`严格为**未来应该实现**，并非声称已由真实实现验证。`K3_C2_scope_status`明确区分82项现有同方法源、2项方法未实现、1项路径不存在。

### 逐项阻断的明确工程处理

- `API-043 GET /api/studio/works/:id/revisions`：当前同路径仅POST提交新修订；添加**不改变POST语义**的GET，查询授权Owner全部不可变修订，返回版本编号、时间、状态、哈希及当前资格可见性（不返回越权草稿），不得把POST当GET。
- `API-044 GET /api/studio/works/:id/revisions/:rev`：同路径仅POST局部改稿；新增GET读取指定不可变修订，正确区分Owner/不存在/已撤权，独立于CAS写路径；拒绝非数字修订。
- `API-X01 GET /api/studio/works/:id/revisions/:rev/panels/:panel`：固定源码**不存在**该路由；现有`POST /api/studio/director-plans/:id/panels`生成四面板但**不是**持久化的某作品不可变版本读取。目标必须在`commitWorkRevision`中将已生成且已核权的面板快照、对应DirectorPlan ID/来源版本标记纳入不可变WorkRevision内容（或独立不可变关联表），再以`panel∈{storyStructure,visualStyle,voiceover,soundtrack}`通过当前作品Owner+revision读取。不得每次重新调用LLM伪装为同一版本，也不能为缺失面板生成历史事实。P2接口返回`{ok:true,work_id,revision_id,revision_no,panel_key,content,qualification}`；无素材等返回明确HOLD/空态；对应`FA-*`四个依赖动作的客户端调用与状态按152账对齐。
- `API-033`：当前`getConversation(id)`只按ID，DB没有owner列；必须先做历史孤儿行隔离/Owner列迁移，再对`GET`/`POST`对话查询与后端DB连接增加所有权过滤，不得直接从原`conversations`全表读取。
- `API-062`：现有`governance/gates/decisions`的Reviewer属于**作品审核**，不能通过改返回字段变成独立G0—G5资格签发。专业资格走C1独立DB登录/签发服务/当前指针；Admin既有作品审核保留。
- `API-023/025—030/015/017—019/059`：当前公开、Agent或EXP读路径仅见局部PASS/current_valid或已发表状态，目标必须使用当前合法的资格指针、时效、purpose、consumer、依赖、版权与撤权状态；无法保证时返回`HOLD`或空态，不能用缓存绕开。
- `API-047/057`：HMAC角色/账号状态变更后必须即时撤销旧会话；加数据库事务/乐观版本或行级锁保护最后Operator/Reviewer与并发角色更改，负例不能返回`200 ok:false`。
- `API-070/073/078`：多个WorkRevision写入目前采用“读取最新版本→另行INSERT”的分离步，目标事务必须对同一work执行原子CAS并校验操作对象，否则并发场景产生冲突或无效乐观成功。

### K3静态验收与未来工程验证严格分开

逐85条已具备针对单个方法和目标语义的字段化`TARGET_DESIGN_SPECIFIED_*`候选及每项独立`POS/NEG/AUTH`用例。**这不是85条实际API已在源码中完全满足合同**：真实调用链深度、现网权限和全量E2E另列`ENGINEERING_NOT_RUN`；没有Blob的路由一律保留`CREATE_IF_GAP`。K3专业复核必须逐行检查新增字段是否相互矛盾、是否真实服务能力无法复用、是否在`MHKA-02/03/04/05`之间越权；设计不完整条目应仅定向退回具体ID。

## K3-C2｜API-033/API-064的源码到目标闭合合同（本轮原路径源码候选）

`API-064 POST /api/studio/conversations`（原 `route.ts@9d930694`）真实调用 `createConversation(title,messages)`，不写Owner。目标：校验 fresh session、title≤120、messages≤200、每条role白名单/长度≤10000，可保持空消息/空标题的原兼容；服务调用 `createConversation(title,messages,session.uid)` 写 `public.conversations.owner_user_id`，201 `{ok:true,conversation_id}`；无效401/400，数据库写失败不可返回成功。**服务端绝不接受caller传owner**。

`API-033 GET /api/studio/conversations/:id`（原 `route.ts@d9d3fc2c`）真实 `guardRoute(params,null)`只验证token，`getConversation(id)`未按owner读取；目标：fresh session、UUID格式、`getConversation(id,session.uid)`附SQL Owner谓词。成功200 `{ok:true,conversation}`；未登录401、ID格式错误400、其它Owner/未知/旧无Owner均404。只有单独获准运营路径才能跨owner查询，不在Studio前台隐式给operator越权。

**互锁前置**：`public.conversations.owner_user_id`必须先通过实际迁移预检/物理部署，才可切换以上候选路由；旧1条未知Owner不得默认回填。正负用例 `API-033-POS/NEG/AUTH`、`API-064-POS/NEG/AUTH`、`DB-OWNER-01—06`；签发级C2状态：`TARGET_SAME_PATH_CANDIDATES_EXIST / TRANSITIVE_DB_AND_SESSION_NOT_ENGINEERED`。

## K3-C2｜2026-10-31 84个实际API入口逐路由审查的新增确定性阻断（非跨服务PASS）

固定提交 `759dbbd0c206c4acfe2ebdc3e94aa556528b330c` 的84个现存候选API入口已逐一阅读路由正文（85项中仅`API-X01`没有同名路由）；上游已有方法、路径、直接SQL/模块和响应证据见唯一85项账。**这只证明路由正文，不证明库级角色、跨服务传递性与运行E2E**；不得把84/84源证误认为设计准出。

| ID | 实际已证缺口 | 未来工程定向修订（原路径优先） | 必须有的负例 |
|---|---|---|---|
| API-021 | `getHelpArticle()`可返回null，原路由不检查即访问`article.title` | `apps/web/app/api/help/articles/[id]/route.ts`完整候选已保存，缺文返回404，不用500充当空态 | 无文章404、超长ID400 |
| API-022 | 通知SQL直接返回`public.notifications`全部最近记录，路由只检查登录 | 复用实存`public.notifications.user_ref text`（不新建Owner列）；`WHERE user_ref=verified session.uid`，对未知Owner不返回 | A不见B通知、anon拒绝、禁用旧token拒绝 |
| API-045 | `public.director_plans d JOIN public.research_tasks t ON t.work_id=:wid`没有`d`到`t`的关联谓词，易混入其它导演方案 | 原Work的plan_id/明确关联表和Owner断言，消除伪JOIN；不存在关联则诚实`directed=false/[]` | 他人plan不可混入、无task时无虚构导演进度 |
| API-054 | `GET /api/admin/settings`未鉴权，`POST`旧同步HMAC角色 | 未来同路径完整候选已在Library实现GET/POST新鲜operator校验；配置key白名单与可变更安全项仍须服务层列举 | 匿名GET/POST均403、撤权role 403、非法key 400 |
| API-063 | 旧token校验后把用户文件写入`public/uploads/`并回传可公开URL，缺显式大小/MIME/存储持久性/Owner检查 | 原路由定向修订：最大文件尺寸、媒体识别、私有对象存储、扫描、owner_id、版权声明、先候选后授权公开，失败清除孤儿文件 | 私有资料不可公网直接取、伪扩展名/大文件拒绝、禁用token拒绝 |
| API-081 | `watch_sessions`只按work_id找/更新playhead，不按用户、修订或设备隔离 | 如果登录用户，唯一`(owner_user_id,work_id,revision_id)`及按Owner读取；未登录WATCH走本地状态或可撤销匿名会话，不能用共享DB全站进度 | A进度不覆盖B、旧revision不覆盖新revision、公开作品撤权清缓存 |
| API-050/API-X04 | `GET /api/admin/publications`会执行`processDueSchedules()`造成数据库写入 | 迁移到独立定时任务/明确POST job且检查签名、幂等与权限；GET必须只读 | 重复GET不得产生发布、失效资格不被定时放行 |
| API-012—014 | 登录后直读`world.entities/events/relation_claims`底层表，不等于公共G5当前资格 | 若内部研究用途，提供项目授权与G3目的；若公众EXP/WATCH，复用G5合法消费投影/撤权过滤，不可直接返回全量源表 | 未签G5/撤权/范围错配/跨项目全部拒绝 |
| API-048/API-053 | operator路由直调`revokeGate`，不能冒充独立G专业资格签发 | 保留Operator撤权请求权限；正式资格撤销仅独立Signer服务记录不可变审计与投影改变 | Operator独自不能签正式PASS/撤销审计 |
| API-056/055 | 作品审核/批量发布与G0—G5知识资格不是同一签发权 | 操作人/独立作品Reviewer不同会话+最新权利校验+发布指针原子变更 | 旧Reviewer role、无G5/过期媒体版权均拒绝 |
| API-043/044 | 原路由只有POST，U07要求版本的GET仍未实现 | `GET /revisions`列出本Work owner合法版本，`GET /revisions/:rev`返回唯一修订且Owner；保持原POST行为 | 另一Owner版本404、冲突不改最新版 |
| API-X01 | 无`works/:id/revisions/:rev/panels/:panel`的实际GET，旧`director-plans/:id/panels`POST是生成动作而非修订历史读取 | 在唯一作品revision存储形成四面板快照+版本号；GET按Work/Rev/Panel/Owner定位，不读取新生成临时计划冒充旧作品 | 历史快照不可变、错误修订404、未选计划不产生伪快照 |

上述条目仅作**现有`API_TOOL_CONTRACT.md`内容补充**，不新建独立API审计文件。85条逐项测试/负面/角色仍归唯一85项账；客户端动作归152项账。当前`K3-C2`为**目标合同深化，正式设计Gate未通过**。

## K3-C2｜通知归属目标源码与观看进度精确物理差异（2026-10-31）

- `API-022` 源文件`apps/web/app/api/notifications/route.ts@a05823b58c050aa1bd18e897a8b5efcec0a6d834`当前main仍为登录后无Owner谓词读取最近50条通知；本轮云端只读Catalog确认`public.notifications.user_ref text NOT NULL DEFAULT 'public'`，但当前路由**尚未**按新鲜Session的`uid`筛选。先前“已按原路径保存完整目标代码”的说法错误，撤销该完成性陈述。目标仍为可信Session解析Principal、以`user_ref=verified uid`筛选并对未知Owner失败关闭；当前运行角色、跨用户正负用例尚未验证。
- `API-081` 源`apps/web/app/api/watch/sessions/route.ts@c63564c5b0df192801a74f2bfddb6206d1b3cb30`按全站`work_id`查/写playhead；只读目录核实`public.watch_sessions PRIMARY KEY (work_id)`、`playhead numeric`及`updated_at`，没有用户/修订列。**不能把该表现在按Owner筛选当作已可用。** 设计迁移顺序：先加`watch_session_id`、`owner_user_id`、`revision_id`，再验证历史旧行无Owner不可归属并变更主键+唯一用户/作品/修订；新的WATCH用户进度用当前用户限定，游客仅客户端本地或显式撤权匿名会话，不触碰全站共享记录。

### K3源到目标 API-050/X04：运营发布读写副作用隔离（2026-10-31）

- 固定源 `apps/web/app/api/admin/publications/route.ts@b989781fdbf1008f336524f6137a610f79628360`：GET直接调用`processDueSchedules()`，导致只读请求触发真实发布；POST仅凭旧HMAC roles签核运营权限。
- 现已形成**同路径完整目标TS候选** `repo_target/apps/web/app/api/admin/publications/route.ts`，SHA256 `be81a60c5cc55c48a8efafd7642d13e6efa38ce328bce288651c4742b3459487`；保留`listPublished/publishWork`服务。GET必须无写副作用；到期发布在单独被授予执行身份的计划任务中调用，不能凭列表查询触发。POST从`getSession()`刷新真实状态/roles；非法UUID 400；发布服务非eligible 409；成功返回`work_id`。
- 正测：active operator读列表、具当前Reviewer通过且权利合规作品发布；负测：失效会话、角色撤销、无Reviewer、媒体权利撤销、重复发布、GET多次不改变指针。**真实工程未实施/未运行，`publication.ts`内部事务与计划任务调用方仍需未来专项接口核验；本候选只对应本路由源码。**

### K3 API-045 源路径修订候选与数据库依赖
- 旧Git blob `0bb845c4b490882f31fa8dbb1192b1e1239522f4` 存在跨作品导演方案join缺陷；同路径完整目标TS静态语法通过，SHA256=`1ed60262b222bf6f5e1ecfb2afb1a48f2d72733e665e298126bcf32a55223e10`。**禁止在`director_plans.work_id`物理扩列和写入关联的生产者修改前部署**；源码兼容及完整测试均未执行。迁移顺序详见PERSISTENCE。


## C2正式设计优先级与源码兼容约束（2026-10-31）

本合同在K3中的交接基线为现有`specs/requirements/api-route-contracts.csv`85项，不以旧K3审查报告的通用字符串替代真实Runtime。`K3_wire_compatibility_authority`字段定义：**既有Route/Service实证的请求、成功字段、HTTP码是默认兼容基线**；目标可增加严格身份/资源/用途/资格检查，但涉及破坏性响应改变必须记录具体API ID、前端消费者及兼容迁移。泛化列中对GET附加POST请求体、对普通Help施加专业G5等模板错误一律不作为生效合同。

10项专项纠偏：`API-021/022/043/044/062/065/080/081/X01/X04`，以机器表`K3_specific_authoritative_delta`的明文要求为准。尤其`API-062`当前是**作品发布审核**，不可冒充知识G0—G5独立签发；`API-X01`要求不可变版本化只读而非调用导演生成POST；`API-065`须保留`plan_id, planA, planB, facts, finding`原成功形状。所有85项均要求Codex在隔离云端以实际本次HEAD复核请求响应与低权限数据调用；普通源码差异在工程阶段按明确设计验收消解，只有真实设计权威冲突才退回K4。


## 10｜B0.3 Personal Space、EXP、Admin与WATCH机器接口增量合同（2026-12-02）

本节定义逻辑操作、请求/响应语义和授权前置条件；不虚构当前Route已存在，也不授权新增生产Route。具体HTTP路径必须优先绑定现有等价服务，避免重复接口。

### 10.1 Personal Space操作合同

逻辑操作组：PersonalProfile/Preference读写、InterestCandidate呈现与用户确认/拒绝、InterestRelation维护、PersonalExperience/Resume读取与恢复申请、PersonalJourney编辑、PersonalSave/Collection/ActionNote管理、PersonalDataGrant申请/查询/撤回、AgentSuggestion与AgentActionReceipt查询。

当前API目录中GET /api/auth/me与GET /api/session/me仅返回认证账户、角色和会话状态；POST /api/auth/register仅创建认证账户；这些接口不是Personal Space个人资料/兴趣/旅程/收藏/Resume API。当前仓库未发现专属Personal Space领域Route。故本节列出的操作组是本代目标API合同，B1须先核验既有服务/Repository等价性；只有不存在等价能力时才冻结唯一HTTP路径并新增Route，不得为界面按钮机械地一项一接口。每个请求必须包含可信会话主体；客户端不得提交或覆盖principal_ref/owner_user_id作为归属依据。所有个人对象按Principal Owner隔离，源业务引用必须包含source_type、source_id及适用的source_revision/WorkRevision/ExploreSession版本。跨面恢复只传引用和最小恢复摘要，目标工作面重新核权。AgentSuggestion为候选，必须用户确认才成为正式兴趣/旅程节点；AgentActionReceipt记录受托动作，不代表用户同意或授权。个人数据默认私有；分享是单独、明确、可撤销的动作。

**用户个人数据权利与偏好接口行为（继承B3 §11.7.12—§11.7.13）：** 既有Personal逻辑操作组还须覆盖用户本人数据导出请求/范围预览/状态/下载回执/撤销，以及个人数据删除请求/范围预览/状态/删除回执与部分完成原因；它们是逻辑操作要求，不代表当前已存在对应HTTP Route、ExportJob或DeletionJob。请求主体只能由可信Session→Account→Principal确定，客户端不得指定其他Principal。导出响应必须体现用户选择的类别、排除项/原因、ZIP包及各类文件格式、下载链接有效期（默认7天）、提前撤销和到期清理状态；不得返回第三方原始资料、他人数据或未授权源资产。删除响应须区分Personal自有正文、关系、Reference、Copy、Grant、缓存/派生副本、审计/LegalHold及源对象状态；Reference解除关系不删除源资产，Copy只处理独立Personal副本。API必须如实表达失败、部分完成、待备份清理和保留阻断，不得把请求受理或软删除响应伪装成全部删除完成。

MOH-005沿用同一PersonalProfile/Preference逻辑对象：账号级偏好为长期默认值，工作面/会话级覆盖仅限临时上下文且不得反写账号偏好；声音静音、主动提示及各提示类型独立表达。API层负责可信主体、作用范围、版本/并发和状态读写；跨设备同步/冲突解决策略由专业合同定义。不得新增第二套Preference Store或因产品决策已接受而推断接口已经实现。PersonalDataGrant请求/查询/撤回继续引用SECURITY_ACCESS_CONTRACT §12.2，不在API层另立授权语义。

**A18 PersonalDataGrant精确Wire：** 沿用GET/POST /api/personal/grants、POST .../{grantId}/approve、POST .../{grantId}/revoke、GET .../{grantId}/events；GET列表和事件投影须有稳定created/updated时间+ID游标、本人隔离及独立空/失败状态。POST固定grantee_type/ref、scope_mode、四键data_scope（TypedRef精确版本）、purpose_code、allowed_actions、requested_expires_at、policy_version、idempotency_key，返回201 REQUESTED grant_id、grant_version、requested_expires_at、真实expires_at=null、audit_ref；仅已批准策略受理，现有注册表空的默认DENY保持。approve以expected_version、confirmation_scope_digest、实际confirmed_expires_at、policy_version、consent_receipt_ref、idempotency_key提交由真实本人形成的确认，禁止自由字符串冒充同意；回读ACTIVE及真实有效窗口；现有503 GRANT_ACTIVATION_HOLD直到政策和完整授权消费实施/验收。revoke以expected_version、reason、idempotency_key返回实际REVOKED版本、revoked_at、audit_ref/清理状态；SUSPEND/RESUME及REJECT复用同一Grant受控状态服务，若没有等价入口则在既有grant资源下具名操作，resume必须本人再次确认而非原approve绕过。事件回读不返正文。消费端内部合同绑定完整可信Actor/Principal、grantee、grant/version、purpose/action、typed object@revision、category/source_type、policy_version、request/attempt ref，由安全服务事务内重验并记录。现有三参数布尔函数非充分授权、不可给HTTP客户端作为唯一放行。拒绝/异常沿现有API reason code并补GRANT_SCOPE_MISMATCH、GRANTEE_MISMATCH、POLICY_STALE、CONFIRMATION_REQUIRED、GRANT_ACTIVATION_HOLD；503时不得读取或确认激活。未知结果查同一幂等回执。语义唯一引用SECURITY §12.2.1，物理归属见PERSISTENCE §6.1。

### 10.2 ProductLevel机器语义

ProductLevel枚举为reader、explorer、creator，语义为产品能力上限。API响应可返回current_product_level、level_status及申请/审核回执；不得返回或解释为数据库role、ProjectMembership、GovernanceGrant、Operator/Reviewer或Gate资格。资源访问仍由SECURITY_ACCESS合同所列身份、对象Owner、项目、动作、purpose/scope和权利/资格策略判定。旧L1/L2/L3文案不得继续作为机器枚举；兼容层只允许显式映射和迁移，不能把旧值直接解释为知识层或授权。

### 10.2.1 ProductLevel接口施工绑定（A18）

唯一逻辑服务ProductLevel，账户级读投影沿用GET /api/session/me及GET /api/auth/me现有响应：仅有可信有效账户且已知投影时附current_product_level/level_status/level_version/current_decision_ref（本人受控引用）。没有当前真源则返回level_status=UNKNOWN或门提示，不伪造roles.creator或默认已获Creator。匿名、虚拟环境管理员不可伪造Principal等级，不暴露审查私料。

|操作|请求（主体服务端绑定）|响应与约束|
|---|---|---|
|本人申请/列表/详情|target_level、reason、evidence_refs、policy_version、idempotency_key；列表cursor/limit|201 COMMITTED application_id/status/version/eligibility/next_allowed_action；政策或审批绑定不足为PENDING_AUTHORITY，绝不目标能力已启用|
|本人撤回/重新申请/主动降级|application_id或当前等级、expected_version、reason、明确确认、idempotency_key|COMMITTED状态与原/新引用，已决定/版本冲突拒绝；降级经正式决定回读|
|平台审查、批准/拒绝/暂停/恢复/撤销|typed decision operation、application/account_ref、expected_version、policy_version、reason、evidence_refs、幂等键|decision_ref、实际actor/authority受控摘要、current level/status/version；无具名平台Approver、策略/证据不足不可批准；审批与当前投影未一致时仅APPROVED_PENDING_EFFECT|
|历史及回执|self或具名审计范围、cursor、decision_id/idempotency_key|不可覆盖的申请/审查/决定及生效历史；空态、不可用、越权分别处理|

现有 /api/admin/access-governance 保留项目/治理对象操作；其SQL action_code集合不含等级，不把ProductLevel写为platform.operator/reviewer或project.author；在同一领域服务下保留明确分支。若现有本人Access面板及Admin路由不能安全承载等价层级操作，优先固定资源路径 `GET/POST /api/account/product-level/applications`、`GET /api/account/product-level/applications/{id}`、`POST .../{id}/withdraw` 和 Admin既有治理路由的显式ProductLevel action，历史通过本人/受控治理查询投影；不是现有Route或新增准入声明。幂等查询通过该申请详情/历史原回执；不允许随机补键重放高风险写。AUTH_REQUIRED401、异主404、无权限403、输入422、CAS/重复异摘要409、依赖503，合法受理返回PENDING而非伪造成功。完整授权及状态唯一服从SECURITY §12.1.1。

### 10.3 EXP对象与事件接口

EXP服务操作必须覆盖ExplorationSession创建/读取/暂停/恢复/结束、Focus读取/采纳、Candidate呈现/接受/拒绝、Transition提交/回退、Trail/Branch读取与切换、ObservationState书签、EvidenceContext刷新。写请求携event_id、session_id、actor_ref、idempotency_key、expected_session_version、authorization_refs和payload；成功响应返回COMMITTED receipt、最新session_version和受影响对象引用。拒绝/冲突返回稳定reason_code、retryable、next_allowed_action及必要证据引用。API-059必须显式绑定session主体、EXP consumer和探索purpose；仅有explore_sessions登录守卫不证明知识来源具备合法资格。不得把API-059当前请求未传session_id/consumer/purpose的历史事实写成已修复。

### 10.4 ContextEnvelope与TaskReceipt传输

API层只负责ContextEnvelope、TaskReceipt的序列化、校验、鉴权和跨服务传输，不拥有其语义。ContextEnvelope必须有schema_version、context_id、actor/session ref、source_surface、target_surface、typed object@revision refs、intent、purpose、scope、rights/qualification refs、return_anchor、issued_at、expires_at及invalidity marker。不得把封套作为权限凭据。TaskReceipt包含task_id、task_type、origin_surface、target refs、status、progress/blocked reason、next_allowed_action、execution_receipt refs、checkpoint ref和result refs；每次状态变化由有权服务端写入并返回版本化回执。幂等重试不得重复创建副作用。

### 10.5 Admin治理接口

Admin逻辑操作覆盖GovernanceTask创建/分派/领取/转队列/暂停/恢复/关闭、治理对象详情与精确修订读取、ReviewerDecision、OwnerReleaseConfirmation、AssetReviewDecision、ImpactAssessment、CheckRun/QualityReport、AuditEvent检索及Membership/Grant/Invite授权变更。GovernanceTask状态至少区分OPEN、TRIAGED、ASSIGNED、IN_PROGRESS、WAITING_OWNER、WAITING_INDEPENDENT_REVIEW、BLOCKED、COMPLETED、REJECTED、DEFERRED、CANCELLED；四类主队列（Agent自动、Owner待决策、独立审核/专业Gate等待、异常与风险）是责任分流投影，不是另一套业务对象状态。状态转换必须记录Actor、授权、原因、证据和版本。每个决策记录actor、authority_ref、target object@revision、decision、reason、evidence_refs、policy_version、idempotency_key和时间。队列状态与业务对象状态分离；机器Finding不等于人工Decision；运营作品审核不等于知识Gate；Owner发布责任确认不等于ReviewerDecision。接口必须按对象Owner/项目/角色/Grant授权，审计追加不可覆盖。

### 10.5.1 同一账户连续普通审批节点去重的API表达

审批链、可合并节点边界、AccountRef识别、最高适用节点与Grant验证、不可合并责任及失败关闭语义，唯一服从`SECURITY_ACCESS_CONTRACT §14.3.1`。本节只规定API如何传递和呈现结果，不另定义审批规则。

- 治理任务详情/审批链读取应能返回去重前的原始有序节点快照、节点类型/岗位、稳定AccountRef引用、节点适用状态及策略版本；不得只返回去重后的简化链。
- 当去重发生时，逻辑响应应同时表达实际审批节点/decisionRef、实际审批账户引用、被跳过节点列表、每个跳过原因、对应的最高适用节点，以及本次校验所依据的GrantRef/版本、对象Revision和policy_version。AccountRef/PrincipalRef仅以受控引用或经授权的展示摘要返回，不暴露凭据或敏感身份资料。
- `SKIPPED_SAME_ACCOUNT`只表示同一账户的可合并普通审批节点被路由跳过，不等于该节点独立批准；不得为被跳过节点生成虚构ReviewerDecision、GateDecision或OwnerReleaseConfirmation。
- API必须在敏感操作时重新校验可信Session、Principal/AccountStatus、Membership、目标节点Grant/Credential、对象/Revision、动作、用途、scope、期限、撤权及利益冲突。授权不足或链路不完整返回可解释的`PENDING_AUTHORITY/HOLD`/阻断结果，不得把较低节点决定映射为较高节点通过。
- 原始链、跳过节点/原因、实际决定及Grant校验信息须写入现有权威决定/追加式审计来源并可回读。该逻辑表达不授权新增表、Schema、Migration或第二审批真源；若现有持久化无法完整留痕，相关去重能力保持HOLD，不得宣称已实现。
- API只传递机器校验结果与有权人类决定；Agent可协助解释、提示和路由，不能成为approver或替代人类签署。

### 10.5.2 请求级治理动作绑定（A18）

保持现有Admin access-governance及对应领域路由；每个写操作必须传动作枚举、typed target@revision、expected_version、reason/evidence、policy_version、明确request/idempotency_key；Project及authority引用可作为请求范围输入但服务端重新解析真实绑定，禁止客户端Actor/issuer override。服务端对每次调用生成SECURITY §14.4.1的可信AuthorizationContext，决定方、执行方、审计及回执实际身份分别投影；已读状态/角色名不作权限。既有generic operator/reviewer读守卫仅入口，不是全局授权；具项目范围的审计/详情/动作读写限真实scope；Owner保留和平台权限按具名策略。成功仅在实际状态与审计原子提交并回读后，响应action_ref、object@revision、new_status/version、authority摘要及receipt。重复同幂等键同指纹回放、不同指纹409；不自动随机生成用于重试的关键键；UNKNOWN_COMMIT_RESULT先对账。授权依赖/审批主体缺失HOLD，无权或跨域403/404，不泄漏对象存在。Preview专属账户恢复API按SECURITY §14.4.1约束，保留当前503/403/415/400/409、目标身份无可信绑定时503，成功不返回密钥/密码或新增登录。

### 10.6 WATCH进度API-081目标修订

API-081的逻辑资源必须以主体+精确作品修订+观看会话/设备作用域区分，不再以work_id作为唯一身份。兼容边界：现有POST/GET /api/watch/sessions路径、work_id、revision_id、playhead字段及当前成功响应顶层ok/playhead形状应先保持兼容；新增chapter_ref、playhead_unit、device_scope、expected_version、idempotency_key采用显式可选扩展或版本化迁移，不得静默破坏旧客户端。请求/响应最低语义：
- owner/principal ref由认证上下文确定，禁止客户端指定他人Owner；
- work_id与revision_id必须同时存在并指向当前合法PublishedPointer对应的精确WorkRevision；
- session_id或device_scope用于区分设备/匿名会话；游客不写入共享登录用户进度；
- chapter_ref/segment_ref与playhead_value/playhead_unit明确章节定位和单位，禁止把历史时间当播放器时码；
- updated_at、expected_version、idempotency_key支持并发控制和幂等；
- 每次读取/恢复重新核验consumer、purpose、scope、媒体权利、知识资格和撤权状态。

当前Route apps/web/app/api/watch/sessions/route.ts（Blob bacbfd73ff4af3a0118d7ab9e1aca0a85075d8f7）已按登录主体写入owner_user_id并携work_id/revision_id，GET/POST保留playhead；但它以listPublished()检查发布指针，尚不能据此证明每次进度读写都经过当前watch consumer G5/rights撤权守卫。初始迁移supabase/migrations/202610280950_watch_sessions.sql（Blob 7d422bab498a70b5f4cbc468d8e2c1cd0c4d8b71）仅定义work_id主键和playhead，未包含Route当前引用的owner_user_id/revision_id；不能把单个旧迁移文件当作当前真实Schema，必须在M0/M5只读核实后再提出增量迁移。历史watch_sessions中缺少owner_user_id或revision_id的行属于身份不完整记录，必须隔离为LEGACY_UNATTRIBUTED并保留审计，不得自动归属用户、作品修订或迁移为有效进度。API-081的Owner/Revision/设备隔离、当前资格校验及迁移应用状态均保持ENGINEERING_HOLD/NOT_VERIFIED。

### 10.7 错误与状态一致性

个人数据、EXP、治理和WATCH操作统一区分AUTH_REQUIRED、FORBIDDEN、OWNER_MISMATCH、GRANT_REQUIRED、GRANT_REVOKED、REVISION_STALE、RIGHTS_REVOKED、QUALIFICATION_INVALID、VERSION_CONFLICT、NOT_FOUND、RETRYABLE_FAILURE和UNKNOWN_COMMIT_RESULT。UNKNOWN_COMMIT_RESULT不得当作失败或成功；必须按幂等键查询原回执后决定是否重试。


## 11｜GlobalSearch与NotificationCenter接口语义（2026-12-03）

本节承接MHKA-02及其下位产品体验合同的B-01要求，补足API/Tool层服务语义。它不冻结未经核验的HTTP URL，不要求一个UI按钮对应一个Route；应优先复用当前有效的公开作品检索、通知事件和账户服务。只有确认不存在等价服务后，才由B1/B2冻结最小接口落点。

### 11.1 GlobalSearch服务

逻辑输入：关键词`q`、内容/范围筛选`filters`、分页游标`cursor`。逻辑输出：符合当前公开资格的结果列表、必要的公开状态摘要、下一游标及可重试错误。服务只检索当前有效PublishedWork及明确获准进入公共索引的内容；不得返回未发布草稿、私有研究材料、私有项目或未获公开资格的资产。每次请求重新核验当前消费者、purpose、scope、rights、qualification和撤权状态。EMPTY与服务失败必须区分；查询无效不得静默扩大检索范围。

### 11.2 NotificationCenter服务

逻辑输入必须来自可信当前Session/Principal及cursor，不接受客户端指定其他用户Owner。逻辑输出包括本人通知事件摘要、时间、已读状态、服务端未读数和下一游标。已读/全部已读属于写操作，必须有服务端授权、幂等键和持久化回执后才可更新UI真实状态。未登录/会话过期返回AUTH_REQUIRED；不得返回缓存中的私有通知或旧未读数。

### 11.3 共用接口约束

搜索和通知均须区分CLOSED、LOADING、READY、EMPTY、ERROR_RETRYABLE等产品面板状态与服务端错误；NotificationCenter另有AUTH_REQUIRED，搜索输入另有QUERY_INVALID。服务端必须失败关闭，不能以HTTP成功但业务失败的模糊响应伪装完成。响应字段、路由、Schema、索引技术和通知存储表由当前代码/合同核验后确定；本节不创建第二搜索索引或通知真源。生产服务和浏览器状态当前均不得标记已实现，须由工程映射和授权批次验证。


## 11.3｜API-022当前main与云端数据库只读核验（2026-12-03）

当前main源码SHA：route.ts `a05823b58c050aa1bd18e897a8b5efcec0a6d834`；guard.ts `1c0e00e2cb3d8158858366ed94c515df4625314f`；data-access index.mjs `3e03a2b91392e3fd75440e4545fde31783072ae9`；node-pg-client.mjs `1a48966e4221d5f1430943b146f8125894e75dd5`。

- GET路由执行`guardRoute(null,null)`，守卫只确认Session存在；随后SQL没有`WHERE user_ref`，直接按created_at倒序读取最多50行。 `apps/web/lib/session.ts@getSession`可取得经`apps/web/lib/auth.ts@getSessionUser`校验后的当前Session uid（session.ts SHA `abecfa1bef76245add5c7f6d3721de6f92a04e73`；auth.ts SHA `1d774d82cbe3fd8919125783f417d4663281b5f8`），但API-022当前未把该uid绑定到通知查询。
- `queryRows`在serverless/pg路径使用环境变量`DATABASE_URL`建立直接PostgreSQL连接；当前部署该连接的实际数据库角色未从本轮可见证据确认，不得推断为postgres/service_role或低权角色。
- 云端`public.notifications`实际列为id、user_ref、type、title、body、read、created_at；user_ref是text、NOT NULL、默认'public'；表0行；仅有主键索引，无触发器；RLS已开启但无任何policy；anon/authenticated/service_role均有表级操作GRANT。RLS无policy时低权角色会被拒绝行访问；若应用连接以绕过RLS的特权角色运行，当前无Owner谓词的查询则可能读到所有账户记录。两种情形都不能证明本人隔离可用。
- 仓库中目前只定位到通知表迁移和GET路由；未找到独立通知产生入口，云端也无触发器。通知生命周期、写入来源、已读更新、账户切换缓存清理均未证。
- **结论：API-022/H-17保持HOLD。** 不修改生产代码、GRANT、RLS或Schema。关闭前须核实部署连接角色和Session可信uid，按现有user_ref目标完成Owner过滤/低权策略、事件来源与生命周期，并执行跨用户/匿名/过期会话正负验证。


## 11.4｜H1实际工程实现补充（2026-12-03）

本节记录H1已写入的真实实现，不等同于H2专项验收。与§11.3中的H0只读状态不一致时，以本节作为H1实施后的当前状态。

### API-022｜NotificationCenter

- GET /api/notifications：基于服务端Session取得身份并签发数据库Session Token；通过createNotificationRepository和createAppTransaction进入mohen_app_runtime事务边界，支持50条默认分页、1—100条限制、时间/UUID游标及未读数。
- PATCH /api/notifications：支持单条标记已读和全部标记已读；请求不接受user_ref、owner_user_id或principal_id，身份只由服务端Session解析。
- Repository对读取、单条更新、全部更新均附加当前Principal条件；数据库RLS再次独立约束。单条更新以通知ID为稳定幂等对象，全部已读以read=false条件实现幂等；成功响应返回持久化记录或更新数。
- studio.execution_receipts新增真实AFTER INSERT通知事件触发器。收件人由studio.delegations.requester关联public.users.status='active'确定；event_key以receipt ID建立唯一约束。历史receipt不回填。
- GlobalNav已接入未读数、单条/全部已读、Session刷新及账户切换时清理私有通知缓存。

### API-018｜EXP历史空间证据服务

- GET /api/explore/spatial在服务端Session验证后，通过createHistoricalSpaceEvidenceRepository及应用运行角色读取world.read_historical_space_evidence(text)。
- spatialEvidence返回主张、实体、证据、来源URI/目录号、原始定位、来源版本、权利元数据、时间范围、精度、不确定性及缺口。
- 文字位置、空间关系和几何主张分别表达；未验证几何统一geometryRenderable=false。geometryValidationStatus与mapProjectionStatus当前均为NOT_IMPLEMENTED。
- 当前没有真实历史空间主张记录和空间适用证据关联记录；本API不得被解释为已有可绘制历史边界或坐标。

本节只确认API与服务层实现；跨用户正向HTTP测试、真实事件触发端到端测试及H18真实证据正向测试仍须按H2证据执行。


## 11.5｜H2实际API与服务验证（2026-12-03）

- API-022 `GET/PATCH /api/notifications`已在隔离PG17/Next.js/Chromium环境以两个真实注册应用账户执行：本人列表隔离、跨用户PATCH双向404、单条/全部已读、未读数与列表一致、禁用账户401。
- 通知由实际`studio.execution_receipts`表INSERT触发；事件收件人取有效委托请求者，重复Receipt事件只产生一条通知。该事件数据仅存在于一次性隔离数据库。
- GlobalNav通知入口已通过真实Chromium测试，账户A→B→A切换后只显示当前身份通知；H-17专项PASS/CLOSED。
- API-018 `/api/explore/spatial`已通过认证空数据及隔离Fixture测试。Fixture验证三种关系类型、来源版本、缺失元数据、不确定性、文字位置与未验证几何的边界；Fixture不是生产历史证据。
- H2 Migration `20261203104507_h2_spatial_evidence_coverage_scope.sql`修正`world.read_historical_space_evidence(text)`覆盖统计：空间适用证据与文字空间实体数量均限定在当前filtered_claims关联范围。生产Migration Ledger已登记。
- 生产真实空间主张/关联/空间适用证据仍为0；H-18真实数据正向验收BLOCKED。不得以空数据或Fixture宣称真实业务通过。
- 证据：H2报告§4—§8；HTTP/Chromium运行47089622117；主CI运行47089622097。


## 12｜Studio委托/子任务计划和原件Reader接口施工绑定（A18-W2a）

|既有逻辑/Route|精确请求与回读义务（原路径优先；未实现增量不冒真实Route）|
|---|---|
|POST /api/studio/projects；POST /api/studio/research-tasks(API-067)|明确new/existing项目确认；项目创建和任务请求各自稳定键并绑定同一用户确认digest。保留现有brief.v2、prompt旧入口及project_id/work_id/idempotency_key；补origin_context（typed object@revision, source/evidence/dependency refs, purpose, ReturnAnchor）、用户确认draft version/digest以及有效约束。服务端核真实Principal和Project/Root；回task_id, brief_asset_ref@revision, u0_receipt, status, reason/next_action。未知原键及status查同一真实回执；不同digest同键409。前U0澄清通过唯一Host的候选补丁/显式确认、不直接走API068。|
|POST /api/studio/research-tasks/{id}/messages(API-068)|仅已存在本人合法Task后续追问，非前U0草稿澄清。request message、expected_checkpoint_version、expected_brief_revision、idempotency_key、明确新scope变化或同范围；保存原Brief/既有checkpoint历史、追加事件及子计划，回复真实Task/Receipt和状态而不是仅ok。授权/预算/状态不准入403/409；超时对账，不自动重复收费。|
|GET .../{id}/status /events；POST .../pause、stop、resume|包含plan_id/revision/digest（若确有）、node_status/typed refs/receipt_refs、detached reason和合法next动作；事件按稳定seq或time+ID分页、private/no-store；恢复仅传可信checkpoint引用+expected_version/idempotency_key、scope变更需重新确认，不让客户端伪造输入/提高预算。|
|source-selection/acquisition、attachments既有Route|选择仅candidate_id、task/checkpoint/expected_version与请求键回读选择引用；获取/登记需来源、locator、具体原件以及合法动作/证据、受控适配身份及授权，实际获取/登记/独立资格回执分开。已有附件上传按file/project_id/rights_declared/idempotency_key和服务器hash；登记补typed Source/Version/Raw ref、rights evidence、原件身份、用户确认摘要/版本、稳定键，保留无法绑定、目录仅线索及unknown原因，不伪造字节。原有不支持Adapter/无授权保持拒绝。|
|Reader打开/定位/观察；已有GET attachments + POST /api/studio/research-read或等价领域服务|请求project/root、original/sourceVersion/readRun/readUnit/evidence exact refs（适用时），extent/locator schema、目的/动作、expected_revision；可信Session/Actor server解析，只返回当前合法最小原件/技术读文/观察分别及资格、定位、错误/缺失区；若已有服务无精确locator等价读取，补原服务的显式逻辑操作而非第二Reader真源/公共Storage URL。用户保存观察使用现有AssetRevision/Receipt，预览不写。|
|POST .../{id}/production及阶段resume|现有每阶段独立批准、Registry/Run/scope、exact original/Gate/previous receipt与W1 lease，不扩大一次请求成全阶段无授权执行。返run_id / stage / authorization_ref /实际Receipt/HOLD原因，不把已排队/开始误为完成。|

共同异常：AUTH_REQUIRED、PROJECT_FORBIDDEN/NOT_FOUND、BRIEF_INVALID/INCOMPLETE、REVISION_STALE/VERSION_CONFLICT、IDEMPOTENCY_CONFLICT、RIGHTS_DENIED/UNKNOWN、LOCATOR_INVALID、QUALIFICATION_INVALID、UNKNOWN_COMMIT_RESULT、HOLD/NOT_CONNECTED；区分未知与已知拒绝；API只执行和投影，实际授权按SECURITY，专业真实输出与交接按Protocol §11.8.4。既有具体Wire/错误和确认正证优先兼容，不擅改现有接口返回状态或独立Grant；缺字段在授权工程批次版本化兼容迁移，当前不部署、不执行生产。


## 13｜Studio认识、创作、媒体及交付的精确操作合同（A18-W2b2）

- 原研究status/events或现有受控领域服务负责U1证据快照、I02—10认识投影。若无等价操作，优先在既有 /api/studio/research-tasks/{id} 资源内的精确选项/决定子操作承载，不造第二Decision表；明确 `evidence_accept`、`insight_direction` 两个动作，分别传Project/root/task、expected_checkpoint_version、brief/claim/finding/evidence refs@revision、snapshot_digest、decision(Accept/Reject/Defer/Continue)、reason（可空非强制逐用户说法）、idempotency_key，服务重验权限和快照并返真实event/decision receipt。I09选认识方向不得靠API-066 selected推导。status读回最新合法决定及历史有效性，未知冲突保留旧决定。
- API-065/066 /api/studio/director-plans、/{id}/select 及现有panels：沿现有A/B方案与project/delegation/root/research_snapshot_hash，增加对当前U1/I09收据引用及plan version/option digest/expected revision幂等契约；真实选择与节拍生成状态分离，保留选择后的完整回读校验，不能用模型返回内存冒持久化。生成/改稿外部处理依实际Grant、预算和当前源权限，不自动启用。
- 现有 /api/studio/works/{id}/revisions、restore、fork、rewrite-beat、rewrite-decisions（API-079）、beat-order、narration：要求精确Work/Project/SourceRevision、current expected_revision_no、operation_id、beat/field、proposal_ref及用户意图，服务端可信Owner/同项目校验。已规定reject=显式fork修改前版，accept=精确当前建议/修订的用户确认及可读决定；不得fork默认latest或把ForkRevisionResult对象塞revision_id，ok:false必须拒绝。defer/adjust只存可回查候选状态或明确新草稿，无擅写版本；返回实际revision_id+revision_no、operation receipt、变更范围及合法下一步。比较两具体Revision via 现有GET，按Beat ID/typed refs呈现内容/权利/证据变化；恢复不升过期权利。缺版/错归属/并发 or idempotency_conflict分别404/403/409，UNKNOWN先按operation回查。
- GET media-candidates须传work revision/beat及purpose/action范围，仅返回合法最小候选与注册/已核动作/权利未知明确状态；POST media-selection请求上述精确对象、candidate@asset_revision、rights evidence/intent/extent、expected_revision_no及operation_id/明确确认，成功返回真实MediaSelection引用和新revision/receipt，选择结果与候选注册分开。当前GET注册候选非合法选入，POST固定503继续保持至绑定和真实安全验收；不实现新Provider。补证使用现有来源/原件服务。
- 交付preflight复用existing formal qualification/提交服务中已明确检查，无独立等价读可增加同作品资源的只读校验操作，必须无写入/签G，仅返回exact revision+checklist status/reason/dependency digest与实际资格/权限引用、核验时点。现有formal qualification若包含候选生产/签发副作用不能直接用作只读预检。POST /api/studio/works/{id}/submissions 优先唯一Owner-scoped入口，具体精确revision_id必填、u3 receipt/preflight_digest、用户明确授权与idempotency_key，提交时重新核全量权利/资格/版本；成功须真实SubmissionSnapshot/id/revision/status/receipt。旧 /api/works/{id}/submit若用于该Studio作品，须相同Owner及Project/Revision检查，不允许operator旁路或缺版本默认为latest；保持旧合法路由兼容且错误状态确定。
- GET现有作品状态/Submission及后续Admin决定/Pointer读投影：按KALC §22的精确版本状态、来源refs/理由/可执行动作；UNKNOWN_COMMIT_RESULT核同幂等键Snapshot/receipt后再行动。返回研究/补料、延期/撤回请求及再研究分别为原Project/root的显式受控操作或新U0，保存原work/revision/submission/editorial decision refs及确认，不重写历史投稿/正文，不从编辑操作直接发布。所有写入与关键判断受现行权限、实际生产和费用门约束。

本节不是接口已部署声明。原已有正确选后读回、U3、局部正式提交证据及旧合法应用需继承；此处给精确字段/状态/错误/回执实施增量，不创建第二业务链。


### 13.1 版本读取的现行分工（Batch-08）

本节按 cbad46e 的同路径源码校正，执行时核本地实际版本。下表替代上文旧快照的「方法不存在」判断，保留 K3 特定目标、既有 POST、真实成功字段与权限限制。三个 GET 各自取证，不用一种读取替代另一种。

|入口|施工动作|验收|
|---|---|---|
|API-043 列表|复用现有 GET。核列表截断、授权及资格展示，不重建。受限页不得声称全量，逐页沿用现行分页合同。|跨页 ID 与授权版本集一致；异主不可见，保存 POST 仍可用。|
|API-044 指定版本|在原 POST 同一路由补缺失的 GET，以 work_id 及合法 revision_no 查唯一不可变版本。保留原修订读模型，返回 ok、revision 与当前可见资格，不触发改稿。|保存 v2 后读 v1 仍是 v1；非法版本400，错作品、异主按原隐藏规则404，撤权不得从缓存读回。POST 旧版本冲突仍拒绝。|
|API-X01 面板|复用现有 GET 的 revision_id、panel、value，按 K3 对应补 work_id、revision_no、panel_key、content、qualification 和可见来源版本。panel_key 与 panel、content 与 value 对应同一已存快照。|分别核四面板、精确版与当前权利。缺历史面板保留 panel_snapshot_unavailable，前端明确不可用；不可调用生成服务补写过去。|

## 14｜全局伙伴会话、摘要、信号、跨面与L6接口（A18-W3a）
会话语义AGENT §9、Envelope/Receipt/L6语义EXPERIENCE §11。既有Studio /api/studio/conversations POST及/{id} GET和内部追加service优先保留现有实路由与已定义特定API064输入上限/201目标；如无法安全覆盖全局scope/list/pagination，采用同一普通Conversation领域服务的受控通用入口（候选GET/POST /api/mohen/conversations、GET/POST/PATCH/DELETE /api/mohen/conversations/{id}；实施前核既有方法，已有等价则复用），不另建聊天库。服务端解析Principal，创建传surface/scope_kind/project/task refs、title、用户明确初始消息、key；列表cursor/limit（技术默认20、上限50，稳定sort_key+id）、详情消息seq cursor、追加expected_version/user message/content/key，回真实conversation/message id/version、status、scope及receipt；拒客户端自报assistant/actor或跨scope。删除需expected_version/范围明确确认、真实撤权/清理Receipt；潜在备份与审计例外按W4显示。原API064合法格式限制及兼容性保留，非法项不得静默丢弃。

摘要操作以现有conversation/task受控服务内 summary_ref/version、source refs、scope、user action(accept/correct/reject)、expected_version+payload digest/key；返回明确来源/可信状态、合法效力范围及实际决定receipt。Signal ingestion仅内部授权服务事件，用户客户端只能提交自己的明确typed interaction，不伪造AGENT/SYSTEM信号。Proposal生成/呈现/采纳/拒绝/忽略/暂缓/撤回等同Agent领域服务以proposal_ref@revision、expected_version、action、明确effect scope/确认、idempotency key、source context+authorization ref；输出实际决定、proposal状态及已有业务TaskReceipt引用，决策不等执行。提示事件仅最小投递seen/dismiss receipt，不复制NotificationCenter未读数，按AGENT §9 policy_version/去重，不允许客户端标记任务/审批通过。

Envelope沿现有types.ts/schemaVersion1，补适用typed project/root/task/rights/qualification、user decision ref/issued_at/digest；target只接受当前有效、绑定真实auth主体、合法mode/scope的封套，逐行按EXPERIENCE §11.1八方向。现有Producer/API-059、/api/mohen/ask（实际只有question/topic且runResearch(question,topic)，无完整可信上下文/ledger）不得直接作为不受控全局执行；纯合法只读问答仍须相应read context和输出权限，任何实际外部/计费Research需要当前Delegation/Grant+真实ledger/额度、来源权利和确切Task；缺双前置HOLD。已有LiveTaskStore继续走现有Studio research-task APIs，不能用普通会话/即时ask取代ResearchTask/Receipt。目标端只读恢复返回合法精确定位确认或HOLD；写动作由已有域服务并返真实TaskReceipt，不新增第三回执。L6 action/trace沿现有EXP event或实际领域操作，expected_state_version、exact refs、idempotency key、scope；Replan只候选/确认，Replay只读取合法旧事件，不重触发专业调用。统一错误401、异主404、无权403、非法目的/typed ref422、STALE/版本/幂等409、HOLD或依赖503、未知提交先对账。所有私有投影no-store，旧权限不可缓存。真实路由授权、代码和部署后置。


## 15｜Admin具名治理投影与受控排程/配置（A18-W3b）
按Admin技术规范 V1.7 §9.7—9.9，使用现有GET /api/admin/overview/jobs/governance/records/actions/quality-governance/access-governance/submissions等专业服务；统一队列/详情过滤 project/object typed ref、primary_queue、source_status、更新/风险范围，稳定cursor/limit及权限过滤；回实际source@revision/task_ref、责任/授权/政策、hold_reason、action/receipt。旧全部HOLD到Owner不是目标。真实任务状态、队列投影、实际action影响分开；同源有且仅一个当前主队列，未知原因标风险。现有POST governance/actions白名单保留，传source_table/id、task_ref与该对象校验、expected_version、object_revision、action_kind、reason/evidence_refs、稳定idempotency_key及实际Actor（服务端派生），REREVIEW_DECISION按decision_code/真实主体；回actual action_ref+effect_state+actual source receipt（未知/RECORDED_NOT_ROUTED不可声称业务落地）。目标源无能力路由HOLD而非另建第二状态。Asset detail与ImpactAssessment通过原Asset/Source/P08/quality/record服务返回exact typed nodes/edge、scope、locator、权利/资格、影响路径、unknown、阻断/重审Receipt；索引仅投影，不创事实。分页、跨项目及无权拒绝。
API009/010阅读按SubmissionSnapshot exact revision/权限与真实队列分页；API055/056单/批按明确review vs publish/reject动作，items{work,revision,submission,expected_version,decision,authority_ref,reason,key}，source policy/actor/冲突逐项校验；实际ReviewerDecision不能直接publishWork替代，真实独立Gate/Owner保留条件不合并，既有底层正式资格链保护。响应各项真实receipt/status/reason，批次未知照实。
API052 POST预约/取消沿现有publications/schedules，精确work_id, revision_id, submission_id, decision_ref, published target consumer/purpose/scope, publish_at带时区, policy/authority refs, version/key，真实作者/管理者及机器权限核验。未配置执行政策→PENDING_POLICY/HOLD不安排。取消schedule id/version/key/理由及实际受控Actor，零行404/已完成冲突409；回schedule_ref、真实状态/receipt。到期重验指定Revision，禁止默认latest。API054 GET/POST settings初始泛型写白名单为空直到正式可配置键政策；读取只允许当前权限/非敏感分类；写key+typed value/expected version/scope/reason/key/policy及真实Actor，未知键400、无权403、CAS409、审批缺失HOLD，回读当前值/版本及审计。既有注册、个人偏好、Grant、Registry、Gate等由原专业合同处理，不走此泛型接口。所有私有响应no-store，未知依原键回查，不调用实际公开/设置/权限动作。本节为工程依据非实际新增API授权。

### 15.1 投稿队列、详情和决定使用同一冻结对象（Batch-09）

API-009 的 listSubmitted 合并历史 Publication 和正式 Studio 项。保留 work_id、revision_id 与旧列表字段，增加来源类型及可用的 submission_id。正式项由服务端取真实冻结快照标识，禁止以作品 ID 代填；历史项缺绑定时如实标明。列表先按当前岗位、范围过滤，再按提交时间倒序和稳定唯一引用排序、分页。游标绑定筛选、范围与排序，切岗或改筛选从第一页重查。

API-010 GET /api/admin/submissions/:id 保留原 work_id 路径语义。由列表传精确 revision_id，正式项同时传 submission_id。服务端按来源、作品、修订、投稿及当前授权交叉核对，正式项沿 KALC §22 从 SubmissionSnapshot 验证精确修订，历史项只读取可唯一验证的已投稿版本，不制造正式快照。旧调用缺精确引用仅在唯一合法匹配时兼容；多候选不默认选第一项。成功保留 ok、revision，附来源、可用的投稿引用及可执行动作。已退回或失效对象不得显示可批准状态。

未登录按原认证拒绝，岗位无权拒绝，对象不可见或不存在按隐藏规则404，无唯一绑定或版本冲突409并提示刷新队列，依赖失败走原可重试错误。禁止 200/null、getLatestRevision 回退和跨主体缓存。只读详情不签发资格。决定端在写入前重新核同一快照、主体、政策、版本与任务，不能依赖详情页曾显示可操作。

用 v1 已提交、v2 草稿验证列表到详情仍为 v1。再测同作品多次提交、错配投稿、打开详情后撤权、重复决定、退回后重提。任何拒绝均不得改变决定或发布指针；未能形成唯一合法绑定时保持受阻，不能让本地补造历史数据。

## 16｜WATCH目录、章节和公开依据服务补充（A18-W4a）

复用API-025/026现有合法目录/详情、API-081及既有私有媒资代理，不复制作品库。目录可扩展category=all/place/daily/relation、curation_revision?、limit（默认20，1—50）、opaque cursor（绑定筛选、排序、当前合法查询范围）；输出兼容works并给出稳定分类键、已确认策展引用/排序（可空）、next_cursor，失效游标明确重新查询。先复验当前精确PublishedPointer和目标consumer/purpose/scope/资格/rights再筛选与分页，不以全部私有数量或被撤权记录计数。API026精确work/revision输入及当前pointer校验，返回WatchOutlineV1和公开可消费内容，缺目录为明确片段兼容态；禁止对错误revision默认latest。API081保留旧CHAPTER_INDEX=Beat索引与已有作用域/资格、幂等/结束行为；新增chapter_ref/segment_ref须与准确revision及保存索引同一定位，旧兼容只可精确映射。

依据读取以同一work/revision/publication、chapter/segment/beat、cursor（绑定精确scope）为输入，响应按WATCH技术规范V1.2 §10.3逐项允许元数据/quote/display投影；未找到、公有不可用、未知不泄露私有存在状态。复用既有详情/依据服务；仅无等价服务时最小扩展同一域API。当前 /api/works/media/[assetId] 只核任一引用该asset的合法作品，目标需同时绑定当前选中精确WorkRevision/pointer/媒体引用，缺上下文或撤权以404/no-store拒绝，原asset/original/hash/Owner/Project检查不减弱；不能以URL参数或历史Receipt直接授权。API029前六合格作品只可表示更多作品，D-02语义推荐不启用。错误按§10.7，不将未知资格或失败变成可消费列表。无实际接口、应用配置或权限变更。

## 17｜个人数据生命周期与L7/L8受控同意（A18-W4b）

复用现有 /api/personal/exports（preview/create/detail/credential/download/revoke）与 /api/personal/deletions（preview/create/detail/retry），当前成功结构与原15/17证据适用范围维持。新增精确范围类别、对象与复核状态按Personal V1.2 §9，可信主体、preview digest+expected version、idempotency均必验；同一请求重试不扩大范围。旧 unsupported 不等于没存储（conversation_sessions/Copy实际源须核对），当前账号注销unsupported必须实报；仅有合法源服务、真实执行回执、策略和依赖验证时才接入。结果区分主库/备份/hold/外部副本、保留依据的最小摘要与具体复核路径，原request状态兼容增加分项状态；本人普通用权不以Agent Grant替代。账户注销独立身份域操作，近期认证、逐项预览、确认和真实撤销状态，不由Personal域DELETE级联。清理/hold政策只供具名治理授权，不暴露泛型设置接口或Runtime直写表。L7/L8仅定义逻辑主动提交/确认本人Consent/撤回/Reviewer决定/D00受理操作；复用既有/private资产提交、撤回、来源和审计服务，经真实策略配置与原准入才允许相应用户入口。请求精确participation/asset@revision和协议digest、真实subject/用途/recipient/rights/scope、expected_version及幂等，返回实际同意/候选或独立拒绝状态，禁止consent:true代授权。撤回真实结果不等于下游全部物理删除；未知对账并失败关闭。未实际开放API、权限或运行。

### 17.1 个人旅程未解决问题（Batch-11 / WP-G6-05）

**范围分界**　PER-012 当前为依赖 PER-004 的本人基础旅程，原 ADD_NODE 可携问题。先核已有追加、回读及错误路径。以下独立命令为设计目标，原准入若仅覆盖基础增改，不据此扩大命令或数据库权限。只有实际有效工程授权明确涵盖相应操作才实施；否则记录缺少的命令级范围，保留未验。复用 `POST /api/personal/journeys/{journeyId}/commands`、`Idempotency-Key`、`{command,payload,expected_version}` 与原事件/回执事务。LiveJourneyPanel 展示当前问题及逐项编辑、解决，新增可独立提交。提交中锁本次操作，失败保留草稿，解决前明确确认。原 ADD_NODE.unresolved_question 仍可随节点追加一次，不再另发新增命令。

|命令|唯一允许的 payload 字段|成功效果|
|---|---|---|
|ADD_QUESTION|text|在 unresolved_questions 末尾追加一项|
|EDIT_QUESTION|index、original_text、text|仅替换当前版本的指定项|
|RESOLVE_QUESTION|index、original_text|仅移出当前未解决清单，记录解决事件，不删除旅程、节点或历史|

沿用 B3 的旅程聚合和当前实现的字符串数组。index 为该版本完整数组的零基位置，不能用筛选后的行号；original_text 与该位置原值逐字匹配，禁止按文字批量替换。新 text 去两端空白后按 ADD_NODE 同一校验器 1—500 字符。客户端不发无变化编辑。拒绝额外字段、非法位置和空文本。仅本人未删除且当前可编辑的 DRAFT/IN_PROGRESS 允许；暂停或归档先按原状态机恢复或重开。命令不改变旅程状态、不确认候选节点。

服务端重验主体及对象后按原 endpoint、主体、键及摘要查回放，再在事务锁内核 expected_version 和原值。旧版本或原值变化返回 VERSION_CONFLICT，刷新后由用户重新选项，不能自动套用旧位置。同键异载荷拒绝；同键同载荷重放返回原 receipt_id、replayed=true 及当前可读对象，不重复修改。首次变更 row_version 加一，事件按新增、编辑、解决分别为 JOURNEY_QUESTION_ADDED、JOURNEY_QUESTION_EDITED、JOURNEY_QUESTION_RESOLVED，关联旅程、版本与位置，不在通用日志存正文。事件、状态、回执任一失败全部回滚。保持 ok/item/row_version/receipt_id/replayed。同步命令解析白名单、领域命令及事件约束，涉及数据库变更遵原迁移门。

验收：同名两项编辑第二项，旧版本解决第一项须冲突；刷新后解决第一项，重放仍只剩编辑后的第二项。跨主、归档、超长、越界均无写入。重开与本人导出核对当前清单。

## 18｜HOME三视图与EXP关系消费（A18 W5a）

复用现有HOME readHomeDiscoveryFeedAction/合法L5 read-model bridge及API018，输入perspective/topic+view_type+object@revision+focus/path refs+范围+opaque cursor，服务端逐对象/边/分面校验；输出HomeQualifiedCardV1及原topic各状态/独立PublishedWork分区，不用摘要available或下标生成卡。目标视图依据缺则明确不可用/HOLD，不默认查询全局。路径返回逐步精确节点和edge/谓词/方向/证据，非结构关系不作父子，不以客户端Topic键授权。EXP API014等沿已有合法L5投影及RelationViewEdgeV1，现有423直到真正合法投影。API016/X03真实Owner与窄WATCH来源验证保留；自然语言追问须精确Session/Focus及实际受托任务授权和账本，不让默认question独立改变Focus。DiscoveryRecord仅A线逻辑 SAVE/READ/REVISE/WITHDRAW/HANDOFF：真实Principal、精确Session/Record revision、source/claim/evidence及权利、expected version/idem，原事件回执与领域事务，HANDOFF真实下游接受才成功，当前无B线实际API许可。API-X02必须授权与持久账本双前置、真实GraphCandidateV1逐边核验及实际Receipt，未满足返回HOLD/403/503符合现有状态分类，不调用Provider；H13仍HOLD。不得新增并行服务/第二关系或记录真源。

### 18.1 API-019 与 CompareSurface 的现行边界（Batch-14 / WP-G5-01）

**EXP-011 只准入既有只读服务和有限前端适配。** GET /api/explore/spatial/compare 维持原请求及 ok、available、timeline、coverage。原返回只能证明时间投影可用程度，不能推定已有跨对象比较服务。禁止为此增加查询参数、后端对齐或差异服务、表与持久化；H-12 保留。以下状态在当前页面内存计算，不写入 Session/Trail，不改变 HTTP 契约。

1. 用户在 ExploreWorkbench / ExplorePresentation 明确选择左右对象、时间口径和比较维度。只列当前已获准的合格投影，逐侧保留 TypedRef@Revision、时期、精度、来源、Evidence、资格及权利。跨期须明确不同时间范围；不可拿同一快照与自身重复比较。
2. 未选齐时提示补选。没有合法输入或缺独立引用时解释该侧缺失，禁止据计数、Demo 或另一侧资料填充。任一侧失效时停止展示该侧受限信息及派生比较，重读走原服务重新验权，禁止静默换版。
3. 两侧均有合法依据但单位、尺度、时期或维度不可对齐时标记 INCOMPARABLE 并说明原因，不计算差值、不推因果。口径可对照时并列表达两侧原值、限制和独立出处。切换选择后迟到响应不得覆盖新选择。
4. 验收分别取同对象异期、两合法对象同口径、口径冲突、单侧缺证及撤权。核网络调用没有新查询或持久写入。若现有投影不足以形成真实正例，只验可用分支，按缺失的源对象或受限服务记录阻断，禁止以空态结案。跨对象后端能力仍为独立 HOLD。
