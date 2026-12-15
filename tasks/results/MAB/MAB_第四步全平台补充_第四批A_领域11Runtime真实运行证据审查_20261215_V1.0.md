# 墨痕 2.0｜MAB第四步全平台补充第四批A｜领域11 Runtime真实运行证据审查

- 版本：V1.0
- 日期：2026-12-15（UTC+8）
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 状态：`DOMAIN_11_RUNTIME_AUDIT_COMPLETE_WITH_PRODUCTION_IDENTITY_AND_EXECUTION_HOLDS`
- 审查基线：main HEAD `64a8b9544431eed3d506d845b0b3c4007bbdfa92`（2026-12-14 14:45:09Z）
- 本报告只读；不修改生产代码、数据库、API、配置、B3或既有设计成果。

## 1. 审查范围与权威依据

本报告承接第四步前三批，不重做领域08、09、10原审查。实际读取并核对：

1. `tasks/implementation/MAB/PLAN.md`：V3.28，Blob `4c9139ff780fe10e0b035b5fc226c280727de99b`。
2. `tasks/results/MAB/MAB_生产环境关键差异定向核查台账_20261213_V0.1.md`：第三步领域11原始审查材料§35—§36。
3. `tasks/results/MAB/308项全平台能力工程实现逐项审计矩阵_20261212_V0.1.md`：V5.04，§4.56—§4.57。
4. 第四步第一批基线与证据索引报告。
5. 第四步第二批A、B、正式收口报告及跨域依赖与第五步影响清单。
6. 第四步第三批A、B、C、D及正式收口报告。
7. `tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`：内容版本V1.39，Blob `9765a49514d01fb382b7129dd12a47f2a2044e4b`。
8. `tasks/results/MAB/MAB_第五步启动前完整准备审查报告_20261214_V1.0.md`。
9. 308项全平台设计能力清单、全平台真实运行能力总清单及308项—40 Mapping追溯表。
10. 当前main中的Studio生产路由、Runtime调度、Cloud Executor、D00—D05恢复Provider及StudioWorkbench实现。

## 2. 当前生产部署与配置核查

| 对象 | 当前核查结果 |
|---|---|
| 主应用生产部署 | READY：`dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM` |
| 主应用部署代码 | `7c301d1496083bfec0f6b0be48b0950047ce1bb1` |
| 当前main HEAD | `64a8b9544431eed3d506d845b0b3c4007bbdfa92` |
| 部署代码与main差异 | 36个文件变化，全部为Markdown文档；无应用源码文件变化 |
| 主应用Runtime Logs | 最近50分钟无记录 |
| 主应用Runtime Errors | 最近24小时无记录 |
| D00 Authority Runtime Logs | 最近50分钟无记录；最近7天无错误组 |
| Gate Signer Runtime Logs | 最近50分钟无记录 |

Gate Signer最近7天存在3个错误组，均发生于2026-12-09：

- `/api/verify`：`REVIEWER_IDENTITY_REQUIRED`，5次错误记录。
- 同一错误的诊断堆栈组：2条诊断记录；与前一组不相加为独立请求数。
- `/api/verify`：`self-signed certificate in certificate chain`，1条错误记录。

这些是生产服务实际收到请求后的失败证据，不是成功签核或完整M5生产运行证据。

### 2.1 当前主应用生产环境变量

只读取变量名称、类型和目标，不解密或输出任何密钥值。当前生产环境共101项变量，未发现隐藏的Production变量：

| 变量 | 当前状态 |
|---|---|
| `MOHEN_CLOUD_EXECUTOR_URL` | 存在 |
| `MOHEN_CLOUD_EXECUTOR_CREDENTIAL` | 存在 |
| `MOHEN_CLOUD_EXECUTION_ENABLED` | 不存在 |
| `MOHEN_D01_ISSUE_URL` | 不存在 |
| `MOHEN_D01_ISSUE_CREDENTIAL` | 不存在 |
| `MOHEN_D02_ISSUE_URL` | 存在 |
| `MOHEN_D03_ISSUE_URL` | 存在 |
| `MOHEN_D04_ISSUE_URL` | 存在 |
| `MOHEN_D05_ISSUE_URL` | 存在 |

当前部署代码的Cloud Production Server要求`MOHEN_CLOUD_EXECUTION_ENABLED=true`；否则返回`cloud_executor_not_configured`并由路由返回503。Cloud开关关闭时，主应用转入本地执行授权检查，而本地执行授权明确拒绝Production环境。D01恢复Provider要求D01 Issue URL及Credential；D02 Provider也使用共享的D01 Credential。因此，当前生产配置不能通过既有Cloud路径启动新的D00生产运行，D01/D02恢复Provider配置也不完整。

该结论是当前代码与当前Production变量清单的直接对照结果，不是根据数据库空记录推断。此处属于生产配置/接线缺陷，不等同于B3设计依据缺项。

## 3. Supabase项目身份与日志证据

- 当前Supabase项目：`mohen-cloud`，Project Ref `fwrhxddcpkibsnmddcfl`，状态`ACTIVE_HEALTHY`。
- 数据库审查时间：2026-12-15 07:49左右（UTC+8）。
- 最近24小时Supavisor日志共17条；可识别到`mohen_d00_authority_login`与`mohen_d00_gate_reader_login`身份。
- 最近24小时未观察到D01—D05、M5 Producer、M5 Worker或Gate Signer Machine身份的Supavisor登录记录。

结论：D00 Authority/Gate Reader到`mohen-cloud`的身份对应关系沿用第三步已确认结论，并得到本轮日志复核支持；不能把D00映射扩大为D01—D05及主应用Producer/Worker/Gate Machine的完整数据库身份映射。主应用相关数据库URL变量虽存在，但本轮没有解密其值，也没有获得对应数据库登录身份的生产日志证据。

## 4. 数据库候选记录总量

以下均为`mohen-cloud`当前可读取记录。除已确认的D00连接身份外，其余记录按“生产数据库候选记录”处理，不自动升级为当前墨痕生产真实运行证据。

| 数据对象 | 记录数 | 主要状态/说明 |
|---|---:|---|
| `control.production_runs` | 152 | PASS 14；HOLD 54；FAILED 16；RUNNING 68 |
| `public.research_tasks` | 63 | done 49；hold 14 |
| `public.research_events` | 465 | 200条带Run ID；265条不带Run ID；全部有Task ID |
| `control.gate_audits` | 820 | independent_gate 109；legacy_untrusted 711 |
| `studio.delegations` | 27 | 仅2条可关联到研究Task |
| `studio.execution_receipts` | 28 | ACCEPT_AS_CANDIDATE 25；HOLD 3 |
| `studio.execution_controls` | 4 | 全部REVOKED，且有M4 close test标记 |
| `studio.execution_control_events` | 11 | 关联上述4个测试Delegation |
| D00—D05 Grant Journals | 21 | D00 8条；D01—D05共13条；全部已消费且已过期 |

### 4.1 production_runs与Task/Event关联

- 152个Run：PASS 14、HOLD 54、FAILED 16、RUNNING 68。
- 68个RUNNING的启动时间范围为2026-11-07至2026-11-13；68个metadata均为空对象，67个current_stage为空。
- 68个RUNNING中，0个关联Research Event、0个关联Gate Audit、0个关联Task Checkpoint。它们不是当前运行中的任务证据。
- 63个Task中，9个Checkpoint包含production_run_id；这9个Task状态均为done，但对应Run状态为PASS 1、HOLD 6、FAILED 2。
- 465条Research Event中，200条含Run ID，涉及34个不同Run；这34个Run状态为PASS 1、HOLD 18、FAILED 15。
- 业务运行表的最新Task/Event/Run活动均落在2026-12-09；12月14日D00 readiness探测属于基础设施探测，不是新的M5业务运行。

### 4.2 Gate审计证据质量与Run关联

| Gate记录类型 | 行数 | 独立Run数 | 质量判断 |
|---|---:|---:|---|
| `independent_gate` | 109 | 27 | 全部PASS、已签署、current_valid；108条有decision_request_id |
| `legacy_untrusted` | 711 | 18 | 缺reviewer_db_identity、decision_request_id及signed_at，不作为独立Gate签核证据 |

109条independent_gate的reviewer_db_identity分布为：机器身份101条、Owner身份7条、通用身份1条。44个Gate Audit关联的唯一Run状态为PASS 14、HOLD 27、FAILED 3。Gate Audit自身PASS不能等同于Run PASS。

200条带Run ID的Event涉及34个Run；其中仅6个Run与Gate Audit Run ID重合（4个independent_gate、2个legacy_untrusted）。因此28个Event Run没有Gate Audit关联，38个Gate Run没有Event Run关联。Event与Gate之间尚未形成全域连续证据链。

### 4.3 Delegation、Receipt、Grant与撤权

- 27条Delegation中，只有2条root_task_id能匹配研究Task；28条Execution Receipt中，只有5条能经这2条Delegation关联到具体Task及Run，另23条不能建立该关联。
- 28条Receipt中25条为`ACCEPT_AS_CANDIDATE`，3条为HOLD；候选接受不是正式发布或最终成功。
- 21条Grant Journal（D00 8条、D01—D05 13条）均已消费且已过期；binding JSON未提供`db_identity`或`request_id`字段。第三批A已确认13条D01—D05 Grant中12条关联4个Run、1条孤立；本批不重复计数。
- 4条Execution Control全部带M4 close test撤销原因；11条Control Event均关联这4个测试Delegation。4条Control均未发生external_attempted或费用消耗，不能作为生产撤权闭环。

## 5. 前端状态与后端真实状态

当前StudioWorkbench代码将ResearchTask状态与ProductionRun状态分开呈现：研究任务显示“已结束/暂停”，受控生产单独显示Run的PASS/HOLD/FAILED/RUNNING；生产GET路径读取`getProductionStatus(runId)`，从`control.production_runs`返回状态及终态信息。代码没有把Task `done`直接当成Run PASS。

数据库中9个Task均为done，但对应Run有6个HOLD、2个FAILED、1个PASS，证明两个状态域不能合并。当前没有Owner登录态下的生产页面实时读回测试，因此前端与后端的实时一致性仍为HOLD；静态代码只能证明状态分层设计存在。

## 6. Runtime真实运行链逐项判定

| 环节 | 本轮判定 |
|---|---|
| 生产服务真实请求 | 有限存在：D00 readiness/D01 issue探测及Gate Signer `/api/verify`失败请求；没有可验证的主应用业务请求全链 |
| 请求→唯一Task | 候选数据库存在63个Task；没有完整主应用HTTP request ID关联 |
| Task→Runtime Run | 9个Task Checkpoint关联Run；但数据库身份映射未覆盖主应用Producer/Worker |
| Runtime调度/Agent/Worker | 代码路径存在；仅5条Receipt能关联2个Task/Run，不能证明全链实际生产执行 |
| Stage/Event连续性 | 200条Event含Run ID，但仅34个Run；大量Event无Run ID |
| Gate及依据 | 109条独立Gate候选签核记录；与Event Run仅4个独立Gate Run重合 |
| Grant消费/撤销 | 21条Grant Journal已消费；生产撤权闭环未证明；4条Execution Control为M4测试 |
| 真实终态 | 有84条已终态候选Run；34个Event Run中仅1个PASS；68个RUNNING无关联 |
| 超时/失败/中断/重试/恢复 | 代码路径存在，历史HOLD/FAILED候选记录存在；无可验证的生产请求到恢复终态闭环 |
| 数据库与生产身份对应 | 仅D00 Authority/Gate Reader确认；D01—D05及M5主应用身份HOLD |
| 前端与后端状态一致性 | 代码分层正确；Owner登录态实时读回未验证 |

第三批A已经保留一条历史候选D00—D05 PASS链及三条HOLD链。本批不推翻该历史记录，也不把它升级为已确认的当前生产真实运行链：D01—D05数据库身份、主应用请求关联和当前Cloud执行配置仍未闭合。

## 7. 证据层级与最终结论

1. **原始生产请求/运行证据：** D00基础探测及Gate Signer生产`/api/verify`失败请求可验证；没有完整M5业务请求到终态证据。
2. **生产数据库候选记录：** 152 Runs、63 Tasks、465 Events、820 Gate Audits、27 Delegations、28 Receipts、21 Grant Journals；由于主应用及D01—D05身份未映射，整体保持候选级。
3. **测试记录：** 4条M4测试Execution Control及其11条Control Event，不计入生产闭环。
4. **静态代码证据：** 当前main的Studio生产路由、Runtime、Cloud Executor、Stage Resume和状态读取实现存在；部署与main之间36个差异文件全部是Markdown，未发现应用源码差异。
5. **设计/合同证据：** B3 V1.39及专业合同提供D00—D05、TaskReceipt、ExecutionReceipt、Checkpoint、Gate、PublishedPointer和恢复设计依据。
6. **未验证推断：** 不以候选数据库记录、静态接口、测试通过或Gate单项PASS推断生产Runtime贯通。

**最终判定：** 存在有限生产服务请求及大量Runtime候选记录；不存在足以证明当前墨痕主应用已形成“请求→Task→Run→Agent/Worker→Stage/Event→Gate→Grant→真实终态→失败恢复”的完整生产真实运行证据。当前Cloud执行配置缺失是新的明确生产阻断。

本报告未修改任何生产代码、数据库、API、环境变量、B3正文或第五步成果。