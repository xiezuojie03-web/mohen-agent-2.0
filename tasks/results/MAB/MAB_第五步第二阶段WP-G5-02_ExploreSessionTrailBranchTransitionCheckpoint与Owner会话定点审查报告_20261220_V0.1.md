# MAB第五步第二阶段｜WP-G5-02 ExploreSession、Trail/Branch/Transition/Checkpoint与Owner会话定点审查报告

版本：V0.1  
审查日期：2026-12-20（UTC+8）  
准出状态：**READY_WITH_LIMITATIONS**  
所属阶段：MAB第五步第二阶段——必要设计补充、独立复核与定点整改准入

## 1. 审查结论

WP-G5-02适用能力分母为**8项**：EXP-016、EXP-017、EXP-019、EXP-020、EXP-021、EXP-022、EXP-023、EXP-032；8/8均已逐项形成KEEP/ADAPT/ADD及准入边界。

**本包准出：READY_WITH_LIMITATIONS。** B3 X-02、X-03、B3-CL-HOST-001及既有Experience/Security/Persistence专业合同已充分定义八类EXP状态对象、事件、版本/幂等、Owner隔离和Host偏好边界。唯一需要补足的A线设计缺口是EXP-023：明确私有DiscoveryRecord与D04 L4 Finding、Studio humanistic_insight资产、PersonalSave及CandidateAccepted的不同身份、修订、证据、权利和交接生命周期。该补充已原位整合至B3 V1.60 §11.4.6，不新增Mapping、不新增平行合同。

本包没有把H-12全量Session/Trail/Branch/Checkpoint持久化、EXP-032完整状态恢复、EXP-023的B线工程实现或Owner数据库权限施工纳入准入。EXP-032仅允许未来FE复用现有Owner GET接口读取会话元数据；BE/API与物理Schema保持不变。

## 2. 权威基线与范围

### 2.1 main与专业依据

- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`。
- 本包审查起始HEAD：`94454013c98732fb85841e0ddd618cc99870f2d7`。
- PLAN V6.21；TASK_EXECUTION_PROTOCOL V0.8；G5范围核定报告V0.1；308项策略总表V0.2。
- B3起始版本V1.59，Blob `2bc2e9eb6f1b8d835e18b7747616dfb17deb6fef`；本包完成唯一B3原位补充后升为V1.60。
- EXPERIENCE_CONTRACT V2.2（TARGET_NOT_APPLIED）；SECURITY_ACCESS_CONTRACT §12.2、§12.4—§12.5；PERSISTENCE_BINDING_CONTRACT §6.1—§6.2；KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT §1—§4、§11—§13；MHKA-03 §2—§5；MHKA-04 §2、§4—§5。
- 冻结映射：X-02、X-03、B3-CL-HOST-001。EXP-017/019沿用B3-CL-HOST-001，不新增Mapping。

### 2.2 工作包分母与边界

本包能力分母为8项，不等于G5工作包分母。G5总分母仍为5个工作包。EXP-023为A_LINE_DESIGN_SUPPLEMENT_ONLY；EXP-032仅为FE对现有Owner会话元数据GET入口适配。EXP-017/019不创建新的Host/Mapping；EXP-020/021/022保留Demo路径模型，Live持久化仍受H-12限制。

明确不纳入本包：完整Trail/Branch/Transition事件服务和物理存储；Focus/Candidate/EvidenceContext/ObservationState完整持久化；Checkpoint表或API；会话列表；新的Host/Agent/Runtime；EXP→HOME/Studio/WATCH完整跨面恢复（WP-G5-04）；D03高级自动分支；任何代码、API、Schema、Migration、RLS/GRANT、Storage、生产数据或部署修改。

## 3. 当前main工程核验

### 3.1 Demo模型与Live模型严格区分

- `apps/web/lib/exploration-model.ts`是纯内存模型：包含Session/Focus/Candidate/Transition/Trail/Branch/ObservationState/EvidenceContext及expectedSessionVersion/idempotency检查；TransitionRecord的`committed`固定为false，源码注释明确没有Live持久化，不能显示为服务端已提交。
- `apps/web/app/lib/exploration/demo-exploration-repository.ts`复用纯函数，所有对象使用`demo:`命名空间；通过统一DemoSession的`expState`保存演示状态，不调用fetch/API/Supabase/Storage/Provider。
- `apps/web/app/lib/mohen/demo/demo-session.ts`仅使用`sessionStorage`键`mohen:demo-session:v1`，并有独立`expState`。这是Demo恢复，不是Live会话存储。
- `ExploreWorkbench.tsx`仅在DEMO模式创建和更新探索模型；Live分支不调用`/api/explore/sessions`，不创建或绑定服务端Session，也不具备Live Trail/Branch/Transition。
- `ExplorePresentation.tsx`的`narrativeOpen`为页面本地React state；`evidenceOpen`由Workbench本地state控制。二者可独立开合、ESC关闭，但不形成跨刷新或跨设备持久化的用户布局偏好。

因此：模型类型/纯函数存在，不等于Live状态服务、事件持久化、Checkpoint或恢复已实现；Demo路径可用不等于Live路径可用。

### 3.2 现有Owner会话API真实范围

| 路径 | 当前行为 | 本包认定 |
|---|---|---|
| POST `/api/explore/sessions` | 登录后以当前`session.uid`写入Owner、intent、origin_snapshot | KEEP既有创建入口；不新增创建服务 |
| GET `/api/explore/sessions/:id` | `isOwnedBy`核验后只返回session_id/intent/title/archived/origin_snapshot/created_at | KEEP；这是EXP-032唯一可复用的元数据读取入口 |
| PATCH同路径 | Owner核验后只改title/archived | KEEP；不是Trail/Focus/Branch状态写入 |
| POST `/:id/query` | Owner-only后调用`runResearch(question)` | 只证明有Owner保护的研究调用；不接收连续Focus/Trail上下文，不追加Transition或保存回答 |
| GET `/:id/surfaces` | Owner-only后读取现有关系/实体/时间/视觉/证据摘要 | 不是Session状态恢复 |
| POST `/:id/return` | Owner-only；只从origin_snapshot识别`work_id` | 仅WATCH来源返回，不是内部Trail回退；跨面精确返回归WP-G5-04 |

当前不存在GET `/api/explore/sessions`会话列表Route，也不存在`/events`状态事件Route、Checkpoint Route或Live Trail/Branch API。ExplorePage当前不接收`session_id`参数；Workbench没有调用现有sessions API。现有GET元数据接口未被入口适配，故EXP-032仍是FE缺口。

### 3.3 Owner-only代码与数据库权限证据

**应用层代码核验：**

- POST创建会话时从服务端登录Session派生`owner_user_id`。
- GET/PATCH `/sessions/:id`直接调用`isOwnedBy`。
- query/return/surfaces Route调用`guardRoute(..., true)`，明确走Owner-only分支。
- 通用`canAccess`仍允许Operator跨Owner，但上述ExploreSession Route没有使用该Operator分支；没有具名PersonalDataGrant时Operator不得跨Owner读取。
- 这说明现有Route层Owner检查已经存在；不能再笼统描述为“EXP Route允许Operator跨Owner”。

**Supabase当前连接项目只读核验（未读取任何会话内容）：**

| 项目 | 实际结果 |
|---|---|
| `public.explore_sessions`列 | 7列：session_id UUID NOT NULL、intent TEXT、origin_snapshot JSONB NOT NULL、created_at TIMESTAMPTZ NOT NULL、title TEXT、archived BOOLEAN NOT NULL、owner_user_id UUID nullable |
| 行数 | 1；owner_user_id为空的行数0 |
| RLS | enabled=true；force_rls=false；policy_count=0 |
| anon/authenticated | 表级SELECT/INSERT/UPDATE/DELETE grant均存在；但无RLS policy时受RLS默认拒绝 |
| `mohen_app_runtime` | 当前无该表SELECT/INSERT/UPDATE/DELETE权限 |
| `service_role`/postgres | 具备表权限并绕过RLS |

`node-pg-client.mjs`通过环境变量`DATABASE_URL`建立直连Pool；现有会话Route的queryRows/queryValue使用该读取路径，没有调用`createAppTransaction`或设置`mohen_app_runtime`请求级身份上下文。当前部署实际DATABASE_URL连接角色未读取；若使用mohen_app_runtime则没有该表权限，若使用service_role/postgres则绕过RLS。因此，应用层Owner检查已核实，但**数据库层Owner隔离及部署连接身份尚未证明**，不得宣称RLS/GRANT已完整通过。H-10保持HOLD。

仓库有`202610281000_explore_sessions.sql`、`202610291500_explore_session_manage.sql`、`202610292000_content_ownership.sql`三份相关Migration；当前Supabase Migration Ledger有50条记录，但未记录上述三个版本。数据库表及相应列实际存在，说明仅凭当前Ledger无法追溯完整迁移来源；本包不推测其未执行或手工执行，不重放Migration，不做Schema修复。

### 3.4 测试证据边界

仓库存在`tests/unit/stc02-exploration-model.test.ts`、`tests/unit/stc02-exp-session-owner-only.test.ts`及`tests/e2e/stc02-exp-session-owner-only.spec.ts`。E2E脚本覆盖匿名401、Owner可读、其他注册用户读/改403；没有覆盖Operator+Grant完整策略、数据库RLS隔离、Live session_id入口、Trail/Branch/Checkpoint持久化和恢复。本次没有运行这些测试，也没有浏览器/API实测；测试文件存在不等于测试通过。

## 4. EXP-023 A线设计补充

### 4.1 唯一身份与归属

`DiscoveryRecord`定义为用户明确保存的**私有发现记录**，逻辑归属MHKA-03的L7参与记录语义；触发保存的`SAVE_INSIGHT`属于L6体验事件。它不是Experience Contract八类核心状态对象之一，不是Session/Focus/Candidate/Transition/Trail/Branch/ObservationState/EvidenceContext，也不是Checkpoint。

### 4.2 必须区分的四种对象

1. **EXP DiscoveryRecord：** 用户私有、明确保存的观察、解释草稿、个人认识或未决问题；不构成历史事实或正式知识资格。
2. **Studio `humanistic_insight`：** KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT定义的13类Studio工作资产之一，具有项目/资产/修订身份；可作为研究草稿，但不等于D04正式L4成果。
3. **D04 L4 Finding/PresentConnection：** 由D04 A01—A12专业生产链产生的正式人文发现/解释对象，具有独立Finding身份与Revision，并由G4独立审查资格。
4. **PersonalSave/Bookmark/ReadLater/Follow与CandidateAccepted：** PersonalSave只是对已有对象的收藏/指针；CandidateAccepted只是用户确认一条探索转换。二者均不自动创建DiscoveryRecord。

### 4.3 逻辑字段与证据关联

DiscoveryRecord至少需要稳定`record_id`、不可变`record_revision`/supersedes、Owner Principal、作者/创建时间、记录类型、用户原文/备注、认识类型、可选origin_session_ref与focus_ref、subject TypedRefs@Revision、source_refs@Revision及locator、claim_refs、evidence_refs、冲突/未决问题引用、rights/qualification引用快照和生命周期状态。所有引用以TypedRef与精确Revision为身份；不得以标题、裸字符串或数组下标代替。不得复制来源原件字节，不得将AI建议来源伪装为用户原创。

### 4.4 生命周期与失效

- `DRAFT`：未明确保存的临时输入，不形成持久记录。
- `PRIVATE_SAVED`：用户明确执行SAVE_INSIGHT后形成Owner私有记录；每次修改产生新revision，不覆盖旧版。
- `HANDOFF_REQUESTED`：用户明确确认提交D04研究；只生成对既有D04受控请求的引用，不代表D04已接受或已产出。
- `HANDED_OFF`：既有D04流程真实接受该请求后记录交接引用；不代表L4或G4通过。
- `WITHDRAWN`：用户撤回该记录或交接意图；保留依法需要的审计，不再允许新的下游使用。

来源/证据/资格有效性独立于记录生命周期，至少区分CURRENT、STALE、INVALIDATED、REPLACED、UNKNOWN。上游Revision、权利或资格失效时，DiscoveryRecord可继续作为用户自己的历史笔记保存，但相关引用必须标失效，阻断后续D04交接和其他消费者使用，直到重新核验。

### 4.5 权利与D04晋级边界

DiscoveryRecord默认OWNER_PRIVATE。Agent、Operator、Studio项目成员或其他主体不得因登录、角色或存在session_id自动读取；跨主体处理必须有用户明确动作及适用PersonalDataGrant（主体、受托方、范围、用途、动作、期限、撤回）与服务端复核。保存本身不授予Provider外传、公开展示、作品发布或D/L/G写入权。

DiscoveryRecord永不直接晋级L4/G4。用户明确handoff后，D04仍须按原A01—A12生产独立FindingRevision；G4仍由独立Reviewer按原资格合同决定。D04结果应引用DiscoveryRecord作为输入来源，但拥有自己的对象身份、修订、证据链、认识状态和资格。Studio humanistic_insight也不得直接转换成D04 Finding或绕过G4。

该补充只完善逻辑对象、生命周期、权利和交接语义；物理映射仍归PERSISTENCE_BINDING/MHKA-05，当前不指定新表或字段落地，不授权API、Schema、Migration、RLS/GRANT、Storage或生产施工。

## 5. 八项能力逐项结论

| 能力ID | 名称 | 当前工程事实 | 处置 |
|---|---|---|---|
| EXP-016 | 叙事面板状态控制 | Narrative/Evidence开合和ESC关闭为页面本地状态；BE/DATA未实现 | ADAPT：仅保留获准FE临时提示/概览/展开状态；不写服务端，不持久化Session或布局偏好 |
| EXP-017 | 双组件独立布局 | 两个抽屉可独立开合；无拖拽、停靠、尺寸/位置自定义持久化 | KEEP：继承B3-CL-HOST-001既有Dock/Overlay宽度与Stage reflow；仅FE响应式验证，不新增Host或布局工程 |
| EXP-019 | 用户布局偏好保持 | 页面局部React state及Root Host部分SPA状态；无跨刷新/跨设备偏好存储 | KEEP/ADAPT：只保持现有Root Host偏好语义；不新增Preference API/Schema/服务 |
| EXP-020 | 探索轨迹 | Demo纯内存模型与sessionStorage Demo存档；Live无Session绑定和Trail事件存储 | KEEP Demo；Live完整Trail/Transition持久化H-12 HOLD，不准入工程 |
| EXP-021 | 返回起点与上一步 | Demo支持BACK/FORWARD/RETURN_START；Live仅有有限origin_snapshot返回 | KEEP Demo控制；Live内部路径栈/Focus历史恢复H-12 HOLD；跨工作面精确返回归WP-G5-04 |
| EXP-022 | 分支探索 | Demo分支模型可运行于本地仓库；Live无Branch API/物理存储 | KEEP Demo；Live Branch创建/切换/提交不准入；D03高级自动分支继续DEFER |
| EXP-023 | 发现记录 | 当前没有Live DiscoveryRecord真源；PersonalSave、Demo候选和Studio humanistic_insight不能替代 | ADD：只完成B3 A线逻辑设计补充；B线工程HOLD |
| EXP-032 | EXP会话恢复 | Owner GET元数据接口存在；ExplorePage不接收session_id，Workbench不调用sessions API；无完整状态恢复 | ADAPT：仅准入FE接收session_id并复用现有Owner GET读取元数据；不新增API、无完整状态恢复 |

## 6. KEEP / ADAPT / ADD与定点准入

### KEEP

- KEEP八类Experience对象、事件语义、版本/幂等/expected_session_version、append-only Trail、分支head和ObservationState分离的既有B3目标合同。
- KEEP Demo探索状态仅存统一DemoSession的expState，保持demo:命名空间、网络隔离与模拟标记。
- KEEP唯一全局MohenHost及B3-CL-HOST-001；不创建第二Host、第二偏好服务或第二套Session。
- KEEP现有Owner-only会话API与服务端身份派生；Operator例外未有PersonalDataGrant时继续DENY。

### ADAPT

- EXP-016仅调整页面局部提示/概览/展开/ESC状态，不形成服务端状态写入。
- EXP-017仅做现有Overlay/Dock/Stage reflow响应式验证，不准入拖拽、自定义位置、宽度持久化。
- EXP-019只继承既有Root Host SPA状态，不新增跨刷新/跨设备Preference存储。
- EXP-032在ExplorePage/Workbench增加可选session_id入口适配；Live调用现有GET元数据Route；401/403/404分别呈现，不以Demo数据兜底、不暴露owner_user_id、不提供会话列表。origin_snapshot仅展示已有元数据；实际返回目标仍由目标工作面重新核验，精确跨面恢复归WP-G5-04。

### ADD（仅设计依据）

- B3 V1.60 §11.4.6新增EXP-023 DiscoveryRecord A线定义。
- B3 §11.4.7补入当前main与Supabase只读会话Owner/RLS/Migration证据；§11.4.12更新当前差距与A线补充状态；X-03当前工程事实同步。
- 不新增Mapping；不改变X-02、X-03、B3-CL-HOST-001的身份与HOLD/DEFER。

### 不准入

- 不新增或修改代码、API Route、Schema、Migration、RLS/GRANT、Storage、生产数据、Runtime、Provider、费用或部署。
- 不新增GET /sessions列表、/events、Checkpoint API、Trail/Branch API或第二套会话真源。
- 不持久化完整Focus/Candidate/Transition/Trail/Branch/ObservationState/EvidenceContext，不新增state_version/state_payload。
- 不把EXP-032扩展为完整Session恢复；不把EXP-023扩展为Studio资产生产、D04自动生产或L4/G4晋级。
- 不解除H-10/H-12/G229 G_HOLD，不提前启动STC或第三阶段。

## 7. 专业责任与验收判据

| 专业责任 | 落点 | 验收判据 |
|---|---|---|
| EXP/Experience Owner | ExplorePage、ExploreWorkbench、ExplorePresentation、Experience Contract | Live仅按session_id读取Owner元数据；面板/偏好局部状态与Trail分离 |
| Identity/Security Owner | session.ts、guard.ts、ownership.ts、SECURITY_ACCESS | Owner允许；匿名/他人/无Grant/过期/撤回拒绝；Operator不得默认跨Owner |
| Persistence Owner | explore_sessions、PERSISTENCE_BINDING | 当前元数据表与逻辑对象分离；无获授权Migration前不得新增状态字段/事件表 |
| Knowledge/D04 Owner | DiscoveryRecord、D04 A01—A12、G4 | 私有记录与L4 Finding身份独立；明确handoff；D04独立生产、G4独立资格 |
| Host Owner | B3-CL-HOST-001、ExplorePresentation | 唯一Host、独立抽屉、SPA偏好；不新增Host或偏好服务 |

后续获授权施工的最低验收：

1. EXP-032：合法Owner传入session_id后仅读取元数据；其他用户/匿名/不存在ID分别返回正确拒绝；不恢复未持久化状态。
2. EXP-016/017/019：面板开合、ESC、独立抽屉和SPA行为正确；刷新后不伪称已恢复；不写服务器。
3. EXP-020/021/022：任何Live Transition/Branch必须有真实服务端事件回执、expectedVersion与幂等；没有授权持久化时UI保持NOT_PERSISTED/HOLD，不以Demo结果替代。
4. EXP-023：同一记录revision不可覆盖；来源引用精确到Revision/locator；无权读取拒绝；失效来源阻断handoff；明确handoff后产生独立D04请求；不得自动产生L4/G4资格。
5. Owner安全：数据库实际连接角色、RLS/GRANT、匿名/跨Owner/Operator无Grant/Grant过期撤回必须在真实PG/API双账户负测中证明；本报告未执行这些测试。

## 8. 证据限制与独立反向复核

### 8.1 限制

- 本次读取了Supabase表结构、RLS、Policy、角色权限、迁移Ledger与非敏感行数；未读取任何会话内容，未写入任何生产数据。
- 部署DATABASE_URL实际角色未读取；未执行真实HTTP/浏览器/生产E2E；未运行单元测试。
- explore_sessions只有元数据列；没有完整Trail/Branch/Transition/Checkpoint数据结构。RLS enabled但无策略；mohen_app_runtime无表权限；service_role/postgres绕过RLS；H-10继续HOLD。
- 相关Migration文件存在但未出现在当前50条Supabase Ledger中，迁移来源仍需后续核对。
- H-12全量Session/Trail/Branch/Checkpoint持久化继续HOLD；D03高级自动分支继续DEFER；G229 G_HOLD及E00跨域依赖未决保持原状态。

### 8.2 独立反向复核

1. 8项能力分母完整；EXP-017/019没有虚构Mapping；EXP-023仅A线设计；EXP-032没有扩大为完整状态恢复。
2. Demo状态、纯内存模型、Owner元数据CRUD、真实PG结构四类证据分别认定，没有把Demo或类型定义当成Live持久化。
3. 当前ExploreSession Route实际使用Owner-only检查；未将通用canAccess的Operator分支误判为当前路由开放。
4. 数据库RLS无策略与部署角色未验证如实披露；没有声称数据库Owner隔离PASS。
5. DiscoveryRecord与Studio humanistic_insight、D04 L4 Finding、PersonalSave、CandidateAccepted各自身份区分；没有让用户私有笔记自动晋级历史知识。
6. 未新增Mapping、API、Schema、Migration或STC任务；未向STC交接，未启动第三阶段。

反向复核未发现需要退回修改的实质性问题；本记录是执行方分离式技术复核，不冒充第三阶段独立Reviewer签署。

## 9. WP-G5-02正式准出

- 工作包分母：1个；能力分母8项；8/8逐项完成审查。
- 正式状态：**READY_WITH_LIMITATIONS，1/1**。
- B3：V1.59→V1.60，唯一原位补充EXP-023 A线设计，并更新X-03当前Owner/RLS/数据库证据。
- 工程修改：0；API/Schema/Migration/RLS/GRANT/生产数据/Runtime/Provider/部署修改：0。
- 仍存限制：H-10数据库Owner隔离与运行连接身份未证明；H-12完整Session状态持久化HOLD；EXP-032仅元数据FE入口适配；EXP-023 B线工程HOLD；D03高级分支DEFER；E2E NOT_RUN；G229 G_HOLD。
- G5累计：2/5准出，剩余3包。
- 下一工作包：**WP-G5-03｜历史空间证据S1—S5**。
- G1—G4累计22/22已准出；G6/G7尚未核定分母。
- 第三阶段未启动；未向STC交接、派工或施工。

本报告与B3 V1.60、AUTHORITY_INDEX、CURRENT、progress在同一原子提交中写回；提交后回读所有变更文件。提交SHA以Git历史核验，不在本报告中自引用。
