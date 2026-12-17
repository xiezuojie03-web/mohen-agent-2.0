# MAB第五步第一阶段步骤1.4｜第三批1项逐项施工准入核验报告

版本：V0.1｜日期：2026-12-17（UTC+8）
执行依据：唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.63 §4.2第一阶段步骤1.4
仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`
本批范围：按唯一策略总表原行序，仅核验GL-007（1/308）；不跳号、不预判GL-008及后续能力。

## 1. 核验目标与边界

GL-007涉及通知身份隔离、通知读取、事件持久化及全局入口。本项必须同时核验：
1. B3及产品/API/安全/持久化专业合同；
2. H1/H2报告中的真实测试环境、真实账户、真实API、真实数据库角色和CI执行证据；
3. H2测试基线与当前main代码之间的差异；
4. 当前可准入的具体FE/BE/DATA任务范围、专业依赖和专项权限。

本轮仅作施工准入核验，不执行实际整改，不修改应用代码、API、Schema/Migration、数据库、RLS/GRANT、Storage、Runtime、生产数据、部署或费用配置。

## 2. 起始基线与定向输入

- **起始main HEAD：** `8a0682226d739a9a936d13559acdbdc79f6cddc5`。
- **PLAN：** V3.63，Blob `d4b9f98f8c0ec01dc4db56014fa5422dcbb6f269`，§4.2步骤1.4要求核验设计依据、来源、代码定位、依赖、任务范围、验收证据、专业复核及所需专项权限。
- **唯一策略总表：** Blob `1a4c29d82970d9b12eb0e06febf1113af29f4f76`，GL-007行。
- **统一承接矩阵：** Blob `16fc88c4fc282ce3c9bf72d5bf652626e725fbdf`，GL-007行；G类关系保持G_HOLD_RETAINED，E00依赖待核实。
- **第二步工程审计矩阵：** `tasks/results/MAB/308项全平台能力工程实现逐项审计矩阵_20261212_V0.1.md`，Blob `af0ac32e5f0c4933ac72cd8998d7d656a8775c10`，GL-007 §L49。
- **第四步I-1设计依据审查矩阵：** `tasks/results/MAB/MAB_第四步I-1批次42项能力级B3设计依据逐项审查矩阵_20261216_V1.0.csv`，Blob `8e6278d8943f07accb727012db64ecaca0d01662`，GL-007行；执行方第二轮内部复核完成，正式独立Reviewer签署仍待办。
- **唯一B3：** V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`，G-07、§9、§10.9.2及H-17状态/授权边界。
- **产品体验合同：** `specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md`，Blob `0db641a25048096aa31cf8e557489b5d3d06a536`，§10.2—§10.3。
- **API合同：** `specs/API_TOOL_CONTRACT.md`，Blob `f21fdd2c134726bda7adfae4b25fd6a183438942`，§11.2—§11.3。
- **安全合同：** `specs/SECURITY_ACCESS_CONTRACT.md`，Blob `98839d2246689c31f6afcf36870119ff75db1802`，§13.2—§13.3。
- **持久化合同：** `specs/data-production/PERSISTENCE_BINDING_CONTRACT.md`，Blob `ba9b1ef96a94f10086bb63821dce52d900ac598b`，§7。
- **H1正式报告：** `tasks/results/MAB/H1_H17_H18工程实施报告_V1.0.md`，Blob `6c00b298fc45f39c272690346d527076e32a3041`。
- **H2正式报告：** `tasks/results/MAB/H2_H17_H18专项真实测试与闭合验证报告_V1.0.md`，Blob `75a72a474ab77b5cf700e92623c9d73dc3bb240d`。
- **H1/H2测试文件：** `tests/e2e/h1-notifications-spatial.spec.ts`，当前Blob `72077917aea8fd44d34c12107f0a6702db7bb60a`。
- **当前main核心代码：** GlobalNav Blob `445599b78908d0cf774965cbf38b7e2e8548e3f5`；通知API Route Blob `659a79f3814ea203fdfd736d00e601f2168470ce`；NotificationRepository Blob `86a57e800305db58e7854ec7d90bfc4b194967b5`；H1 Migration Blob `9012cbabb3491e89274df5ba88de198808306737`；app-transaction Blob `bd3b494ab58471d633a97f43a131475f8d3235b5`；session.ts Blob `abecfa1bef76245add5c7f6d3721de6f92a04e73`；auth.ts Blob `1d774d82cbe3fd8919125783f417d4663281b5f8`。
- **H2基线与当前main对照：** H2代码基线提交 `4f049ae01712cd7429a59d842c899b0206070d44`；当前main对照HEAD `8a0682226d739a9a936d13559acdbdc79f6cddc5`。

## 3. 专业合同核验

### 3.1 产品体验合同 §10.2—§10.3

- NotificationCenter绑定当前有效登录Session，只返回当前账户本人有权读取的事件及未读数。
- 不得混入其他用户通知、跨账户事件或未授权治理私信。
- 未读数必须来自服务端当前账户结果；已读/全部已读只有在服务端确认后才能更新为真实状态。
- 状态至少包括CLOSED、LOADING、READY、EMPTY、ERROR_RETRYABLE、AUTH_REQUIRED。
- Session失效后不得展示缓存私有通知或旧未读数。
- 通知入口与搜索入口位于Header工具区；浮层共享焦点管理，同一时刻只展开一个；打开后焦点进入面板，Escape/关闭后返回触发入口；入口必须有可访问名称和键盘焦点。

### 3.2 API_TOOL_CONTRACT §11.2—§11.3

- API身份必须来自可信当前Session/Principal，不接受客户端指定其他用户Owner。
- 逻辑输出包括本人通知事件摘要、时间、已读状态、服务端未读数及下一cursor。
- 已读/全部已读是写操作，必须有服务端授权、幂等和持久化回执后才能更新UI真实状态。
- 搜索/通知面板状态与服务端错误必须分离；服务端失败关闭；不得以HTTP成功但业务失败的模糊响应伪装完成。
- 本项仅涉及通知入口和分页读取，不改写GL-008的已读管理任务。

### 3.3 SECURITY_ACCESS_CONTRACT §13.2—§13.3

- 通知列表、未读数、已读/全部已读和分页cursor均按当前账户隔离。
- 跨账户读取、猜测ID读取和过期Session必须拒绝。
- 未读数以服务端当前账户结果为准；登出、Session失效或账户切换后不得复用其他账户缓存。
- 通知不授予读取源业务对象的权限；点击通知进入对象仍需目标服务单独授权。
- 通知已读回执不代表用户同意、作品批准、Gate签发或权限授予。

### 3.4 PERSISTENCE_BINDING_CONTRACT §7

- 通知记录按可信Principal/Account隔离。
- 未读数、已读状态和cursor由服务端持久化或可重建的权威事件投影提供，浏览器local state不能成为真实状态。
- 账户切换、Session失效和撤权后不得复用其他账户缓存。
- 通知事件可引用源业务对象，但不复制源对象正文，不授予对象访问权限。

**专业合同结论：** 现有身份隔离、持久化、事件幂等与缓存边界有明确专业定义；本轮未发现必须新增专业合同或改变其语义的设计缺项。API已提供cursor/next_cursor，但GlobalNav尚未消费分页游标，是可定位的FE工程差异。

## 4. H1/H2真实验证证据核验

### 4.1 H1实际实施事实

H1报告记录Owner授权下完成：
- NotificationRepository：真实通知读取、未读数、单条已读、全部已读。
- API-022：GET/PATCH通知API。
- GlobalNav：通知入口、未读数、通知列表、已读操作、Session刷新、账户切换时清理私有通知缓存。
- H1 Migration `20261203093956_h1_notifications_spatial_evidence.sql`已在Supabase项目登记并执行。
- `public.notifications`增加event_key/source_type/source_ref；删除user_ref默认值；唯一event_key索引；强制RLS及按当前身份的SELECT/UPDATE Policy；应用角色无INSERT权限。
- 新通知由`studio.execution_receipts` AFTER INSERT触发，收件人从有效delegation.requester及active用户解析；不回填历史Receipt。

### 4.2 H2真实测试范围与结果

H2报告V1.0 §4—§6、§8记录实际执行：
- 两个通过真实`/api/auth/register`注册的应用账户及有效Session；
- 一次性隔离PostgreSQL 17、真实Next.js API服务和Playwright Chromium；
- 真实`studio.execution_receipts`表INSERT触发通知；
- 双向GET本人隔离、双向跨用户PATCH 404；
- 重复Receipt事件以event_key保持幂等；
- 单条已读、全部已读、未读数与持久化状态一致；
- GlobalNav账户A→B→A切换时不复用其他账户通知；
- 禁用账户调用通知API返回401。

实际GitHub Actions运行记录：
| 运行ID | Job | 结果 | H2报告记录 |
|---|---|---|---|
| 47089622097 | build | success | 主CI PASS |
| 47089622216 | isolated-pg | success | 隔离PG17 PASS；22 baseline migrations、711 synthetic legacy rows unchanged、Migration可重复执行 |
| 47089622117 | isolated-m1-http | success | HTTP/Chromium PASS；29 tests中28 passed、1 skipped；H2新增H-17/H-18两项通过 |

上述三项运行均关联H2代码基线提交`4f049ae01712cd7429a59d842c899b0206070d44`。H2报告结论为H-17 PASS/CLOSED；H2总体PARTIAL是因为H-18真实空间数据缺口，不否定H-17专项测试结果。

### 4.3 H2生产数据库只读证据及其边界

H2报告§3、§7记录：
- 生产数据库`public.notifications`当时为0行；`studio.execution_receipts`为27行。
- 生产运行角色`mohen_app_runtime`的`rolbypassrls=false`；无有效Session Token时`control.current_app_user_id()`为NULL、通知可见行数为0、无INSERT权限。
- H2测试未向生产用户或生产通知表写入数据；生产业务记录在Migration前后未变化。
- 生产真实Receipt通知事件未运行；Vercel生产托管浏览器测试NOT_RUN。

因此，H2对隔离环境中的真实注册用户、真实API、真实Receipt触发和身份隔离有实际验证；生产侧只读探针证明无身份时fail-closed，但不构成生产真实通知事件的正向验证。

## 5. H2测试基线与当前main差异复核

本轮对H2基线提交`4f049ae01712cd7429a59d842c899b0206070d44`与当前main HEAD `8a0682226d739a9a936d13559acdbdc79f6cddc5`逐文件对照：

| 文件/模块 | H2基线与当前main | 影响判断 |
|---|---|---|
| `apps/web/app/api/notifications/route.ts` | Blob相同：`659a79f3814ea203fdfd736d00e601f2168470ce` | GET/PATCH身份读取、503/no-store及响应语义未变 |
| `notification-repository.mjs` | Blob相同：`86a57e800305db58e7854ec7d90bfc4b194967b5` | user_ref显式本人过滤、分页cursor及已读事务未变 |
| H1 Migration | Blob相同：`9012cbabb3491e89274df5ba88de198808306737` | RLS/Policy/GRANT/Receipt触发器未变 |
| `app-transaction.mjs` | Blob相同：`bd3b494ab58471d633a97f43a131475f8d3235b5` | SET LOCAL ROLE mohen_app_runtime及签名Session Token身份核验未变 |
| `session.ts` / `auth.ts` | Blob均相同 | 通知API服务端Session解析基础未变 |
| H1/H2 E2E测试文件 | Blob相同：`72077917aea8fd44d34c12107f0a6702db7bb60a` | 测试定义仍在当前main |
| `GlobalNav.tsx` | H2 Blob `f2e9c67c56096a723bac63166d83fbba05e8d5a5`；当前Blob `445599b78908d0cf774965cbf38b7e2e8548e3f5` | 文件有后续修改；openNotify、单条/全部已读函数体保持一致；新增Demo模式身份清理及焦点/ARIA处理。当前MohenHostProvider在无DemoSession时为LIVE；H2测试新建浏览器上下文且未建立DemoSession，测试路径对应LIVE分支 |
| `node-pg-client.mjs` | H2 Blob `1a48966e4221d5f1430943b146f8125894e75dd5`；当前Blob `824a9f79e5cacf6825b015fd108c5337406281cd` | H2后发生连接池配置变化：远端默认池上限从5调整为2，增加空闲/连接超时、keepAlive和只读瞬时错误重试；通知Repository通过pool.connect进入app-transaction。身份SET ROLE逻辑未变，但当前连接池配置未由H2旧运行重新验证 |
| `guard.ts` | 文件有后续修改 | 通知API Route直接使用session.ts的getSession，不导入guard.ts；该变更不直接替换通知API身份链 |

**当前代码证据判断：**
1. 通知API、Repository、Migration、app-transaction、Session/Auth和H2测试定义与H2测试基线一致。
2. GlobalNav的LIVE通知读取与生命周期处理函数体保持一致；新增Demo模式分支在无DemoSession时不改变LIVE路径。
3. node-pg-client连接池配置在H2后发生变化，当前main尚无本轮H2重新执行证据；不得把旧H2运行直接写成当前main完整回归PASS。
4. H2测试文件虽仍存在，但“测试定义存在”不能替代在当前main和当前连接池配置下重新执行。

## 6. 当前差异与施工准入判断

### 6.1 已有实现可继承，不重复施工

- **BE身份与读取：** 当前API从服务端getSession()派生身份并签发DB session token；Repository显式按当前actor的user_ref过滤；数据库RLS再按control.current_app_user_id()限制本人。
- **DATA持久化：** notifications表、event_key唯一约束、Receipt触发器及RLS/GRANT已实施；H2隔离PG17验证过实际Receipt插入、事件幂等和用户隔离。
- **通知生命周期：** 单条/全部已读及未读数已在H2隔离环境验证；其后端/持久化已实现部分由GL-008单独承接，不在本项重复准入。

### 6.2 明确未完成的工程差异

- GlobalNav读取第一页通知后没有消费API返回的`next_cursor`，没有继续读取下一页的前端入口；超过默认页大小的通知不能从当前面板继续浏览。
- 当前可见通知事件生产源主要是新建`studio.execution_receipts`；未证明其他领域业务事件均接入。B3当前已明确的Receipt事件链可继承，不据此自行扩展事件类型或新增事件生产者。
- H2的真实测试未覆盖通知分页续读；当前main的GlobalNav与node-pg-client后续变化尚未重新运行H2完整场景。
- 当前生产notifications为0行，生产Receipt事件正向触发及生产托管浏览器通知体验仍未验证。

### 6.3 准入结论

**`ADMIT_B_FE_ONLY`：仅准入GlobalNav现有通知面板的cursor分页续读前端实现及对应隔离测试。**

允许范围：
1. 使用现有`GET /api/notifications`的cursor输入和`next_cursor`输出，在现有通知面板中提供最小继续读取入口；不另建API或通知真源。
2. 追加分页结果时保持当前账户身份边界、顺序和去重；Session/Principal变化时清空旧通知、未读数及旧cursor，不能跨账户复用。
3. 对分页成功、无下一页、分页失败和账户切换编写定向隔离测试；在当前main上重新执行H2 H-17既有真实注册双用户/Receipt/跨用户拒绝/账户切换回归，确认当前GlobalNav和连接池变更没有破坏原身份链。
4. 仅改GlobalNav及对应前端测试，不改变已读操作行为、通知API、Repository、Migration、Schema、RLS/GRANT、DB连接凭据、Receipt触发器或生产数据。

本项不准入：
- API/Repository/Schema/Migration/RLS/GRANT或DB连接凭据/运行角色变更；
- 扩展其他工作面通知事件生产者、历史事件回填或新增通知类型；
- GL-008单条/全部已读管理整改；
- GL-009错误/重试专项整改；
- 生产通知写入、生产用户测试、Vercel部署或费用操作。

### 6.4 保留限制与专业责任

- H-17 PASS/CLOSED仅表示H2已验证的通知本人隔离与生命周期范围；不外推为GL-007全域事件覆盖、当前main完整E2E或生产通知链PASS。
- G229继续`G_HOLD_RETAINED`，不签发或解除任何G0—G5 Gate。
- E00依赖关系仍待核实，不等于无依赖；B3 G-07依赖G-01/G-03/AUTH-01的既有边界继续保留。
- 正式独立Reviewer签署仍待办；本报告是步骤1.4执行侧的范围准入，不代替专业Reviewer/Gate签发。
- 当前main H2回归未运行；E2E状态继续NOT_VERIFIED。生产通知事件及生产浏览器验证继续NOT_RUN。
- 不将GL-007标记为CAPABILITY_COMPLETE，不将H-17以外的G-07能力标记为PASS。

## 7. 本批结论与后续任务

| 能力ID | 准入结论 | 可释放范围 | 未释放范围 |
|---|---|---|---|
| GL-007 | ADMIT_B_FE_ONLY | GlobalNav通知面板cursor分页续读及当前main隔离回归 | API/Repository/Schema/RLS/GRANT、事件生产扩展、生产数据与部署；GL-008/GL-009独立处理 |

本批完成核验 **1/308**；步骤1.4累计 **5/308**。本项未标记CAPABILITY_COMPLETE或生产PASS，未执行A/B/C实际施工。

**下一项：** 按策略总表原行序进入GL-008｜通知已读管理。其FE与BE/DATA实现及H2测试证据虽有继承，但必须按GL-008自身范围独立核验；不得把GL-007的准入结论或H-17关闭直接继承为GL-008完成。
