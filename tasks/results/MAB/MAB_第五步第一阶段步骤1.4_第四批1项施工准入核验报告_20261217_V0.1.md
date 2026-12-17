# MAB第五步第一阶段步骤1.4｜第四批1项逐项施工准入核验报告

版本：V0.1｜日期：2026-12-17（UTC+8）
执行依据：唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.64 §4.2第一阶段步骤1.4
仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`
本批范围：按唯一策略总表原行序，仅核验GL-008（1/308）；不跳号、不预判GL-009及后续能力。

## 1. 核验目标

GL-008｜通知已读管理，独立核验单条已读、全部已读、服务端确认、当前Principal隔离、持久化与幂等。不得将GL-007分页续读或GL-009错误恢复重复计入本项。

本轮仅作施工准入判断，不执行代码整改，不修改API、Repository、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据或部署。

## 2. 定向输入与当前main

- 起始main HEAD：`62b10919d234588405405d4c674cdbaaf9bfffc4`。
- PLAN V3.64 §4.2第一阶段步骤1.4；唯一策略总表GL-008行；第二步工程审计矩阵V5.04#L50；第四步I-1矩阵GL-008行。
- B3 V1.42 G-07、§9、§10.9.2；产品体验合同§10.2—§10.3；API_TOOL_CONTRACT §11.2—§11.3；SECURITY_ACCESS_CONTRACT §13.2—§13.3；PERSISTENCE_BINDING_CONTRACT §7。
- 当前main GlobalNav Blob `445599b78908d0cf774965cbf38b7e2e8548e3f5`；通知API Route Blob `659a79f3814ea203fdfd736d00e601f2168470ce`；NotificationRepository Blob `86a57e800305db58e7854ec7d90bfc4b194967b5`；H1 Migration Blob `9012cbabb3491e89274df5ba88de198808306737`；app-transaction Blob `bd3b494ab58471d633a97f43a131475f8d3235b5`；H1/H2 E2E文件Blob `72077917aea8fd44d34c12107f0a6702db7bb60a`。
- H2测试基线提交`4f049ae01712cd7429a59d842c899b0206070d44`；当前main node-pg-client Blob `824a9f79e5cacf6825b015fd108c5337406281cd`，相对H2基线发生连接池配置变化，当前main尚无H2回归重跑证据。

## 3. 专业合同与实现逐项核验

### 3.1 专业合同要求

- EXPERIENCE_CONTRACT §10.2—§10.3：单条/全部已读只有在服务端确认后才更新真实状态；未读数来自当前账户服务端结果；Session失效或账户切换不得复用旧账户缓存。
- API_TOOL_CONTRACT §11.2—§11.3：单条已读与全部已读使用明确请求形状；由可信当前Session派生Principal；服务端返回持久化结果/未读数；错误不得伪装成功。
- SECURITY_ACCESS_CONTRACT §13.2—§13.3：单条/全部已读操作必须按当前Principal授权；跨账户猜测ID或修改必须拒绝；通知已读不等于治理批准或权限授予。
- PERSISTENCE_BINDING_CONTRACT §7：已读状态由服务端持久化；客户端状态只是服务端结果的投影，不是真源；Repository更新必须同时受当前Principal与RLS约束。

### 3.2 当前main前端

- `markNotificationRead(notificationId)`调用`PATCH /api/notifications`，请求只包含目标notification_id与`read:true`。
- 收到401时刷新Session并退出当前操作；非成功HTTP响应进入error；成功响应后只按服务端返回的notification和unread_count更新UI。
- `markAllNotificationsRead()`调用同一PATCH API，使用`mark_all_read:true`；收到401刷新Session；只有HTTP成功后才将当前面板项目更新为已读并清零未读数。
- 当前GlobalNav的单条/全部已读处理函数体与H2测试基线完全一致；其后GlobalNav新增Demo模式清理与焦点/ARIA改动，不改变这两个LIVE处理函数。

### 3.3 当前main后端与持久化

- `PATCH /api/notifications`先通过服务端`getSession()`取得Session并签发DB session token，不接受客户端传入user_ref。
- 单条操作校验UUID、只允许`read:true`，调用Repository；不存在或不属于当前用户返回404，异常返回503。
- 全部已读操作只在`mark_all_read:true`且未同时传notification_id时执行。
- Repository单条更新SQL同时使用`id=$1 AND user_ref=$2`；全部已读使用`user_ref=$1 AND read=false`；二者都运行在签名Session事务、`SET LOCAL ROLE mohen_app_runtime`及`control.current_app_user_id()`身份边界内。
- H1 Migration对notifications启用并强制RLS；UPDATE Policy要求`user_ref=control.current_app_user_id()::text`，并撤销PUBLIC/anon/authenticated/service_role权限，仅向mohen_app_runtime授予所需SELECT/UPDATE权限。

## 4. H2真实测试证据与当前main适用性

H2报告V1.0 §4—§6、§8及当前H2 E2E文件证明：
- 两个真实注册应用账户在隔离PG17/真实Next.js API/Chromium环境中完成单条已读和全部已读；
- 两个账户分别读取自己的通知和未读数；
- 跨用户尝试修改对方通知返回404，原账户未读数不变；
- 单条已读后服务端返回记录与未读数；全部已读后服务端未读数归零；
- GlobalNav实际通过PATCH API更新界面；账户A→B→A切换不复用另一账户通知缓存；
- H2运行47089622097（主CI）、47089622216（隔离PG17）、47089622117（HTTP/Chromium）均success；H2报告记29项中28 passed、1 skipped。

**当前main适用性限制：**
- GlobalNav的单条/全部已读函数体、API Route、Repository、Migration、app-transaction和E2E测试文件与H2测试基线相同。
- node-pg-client在H2之后发生远端池上限、连接超时/空闲超时、keepAlive及只读重试配置变化；通知Repository使用pool.connect()进入app-transaction。旧H2运行没有覆盖当前main连接池配置。
- 因此H2足以证明既有单条/全部已读链在H2隔离基线中的真实运行结果，但当前main仍须重跑H2回归后才能把E2E状态更新为PASS。
- 生产notifications当时为0行，生产Receipt通知事件未运行；不构成生产已读操作正向证据。

## 5. GL-008自身差异与相邻能力边界

- GL-008自身的单条/全部已读FE/BE/DATA链已建立，且H2真实隔离测试已验证服务端确认、本人隔离与持久化生命周期。
- 当前策略表中描述的分页续读缺口归GL-007，不在GL-008重复施工。
- 错误/重试与恢复体验由GL-009独立核验；不将其缺口重复分配给GL-008。
- 本轮未发现GL-008自身存在需要新增FE/BE/DATA代码施工的独立差异。E2E当前main回归仍未验证，但按分类标准，E2E无法验证不能推断工程未实现。

## 6. 准入结论

**`INHERIT_NO_NEW_TASK`：GL-008不新增A/B/C代码施工任务，继承当前main已存在的单条/全部已读实现及H2已验证的隔离PG17既有证据。**

保留条件：
1. 当前main H2 H-17回归必须在最终能力验收前重新执行，以覆盖H2之后的node-pg-client连接池配置变化。
2. E2E状态继续NOT_VERIFIED，直到当前main真实执行证据写入；不得标记CAPABILITY_COMPLETE。
3. G229继续`G_HOLD_RETAINED`；E00依赖待核实；正式独立Reviewer签署待办。
4. 不新增数据库、Migration、RLS/GRANT、Runtime、生产数据、通知事件源或部署权限。
5. 本项不改变GL-007分页续读和GL-009错误恢复的独立责任边界。

## 7. 本批结论与下一项

| 能力ID | 准入结论 | 处理 |
|---|---|---|
| GL-008 | INHERIT_NO_NEW_TASK | 不新增A/B/C代码任务；继承已实现链及H2既有真实隔离证据；当前main回归作为最终验收前置 |

本批完成核验 **1/308**；步骤1.4累计 **6/308**。本项未标记CAPABILITY_COMPLETE或生产PASS，未执行A/B/C实际施工。

**下一项：** 按策略总表原行序进入GL-009｜通知错误与恢复反馈，独立核验其状态语义、重试路径、当前main证据和与GL-007/GL-008的边界。
