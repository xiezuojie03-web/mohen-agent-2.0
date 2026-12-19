# MAB第五步第一阶段｜CP-4 Migration、数据库运行身份与部署安全证据归因报告

版本：V0.1｜日期：2026-12-19（UTC+8）
仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
依据：PLAN V6.15 §4.2/§4.3.0；Owner待决事项V1.0；七个重点M5 Migration定点归因V0.1；Vercel环境元数据与连接工厂既有报告。
性质：只读静态追溯及责任归属；不执行数据库、凭据、部署或权限变更。

## 1. CP-4当前判定

**CP-4：CLOSED_WITH_LIMITATIONS。**
七个重点Migration的SQL/生产差异定点归因已继承，不重做；本轮补充三个专用数据库URL变量的代码引用和连接工厂关系，并再次只读核对Vercel变量元数据。生产实际登录身份、七个Migration历史执行来源及部署源包风险处置仍未获得足够证据/授权，保持NOT_VERIFIED或SOURCE_UNRESOLVED。

## 2. 三个专用数据库URL变量的Vercel元数据

本轮调用Vercel项目`mohen-agent-2-0`环境变量列表，明确设置`decrypt=false`。只读取变量名称、类型、目标环境和元数据；未调用单变量解密接口。

| 变量名 | Vercel元数据 | 代码引用结果 | 连接工厂/身份约束 |
|---|---|---|---|
| `MOHEN_PRIVATE_WORKER_DATABASE_URL` | encrypted；target=production；decrypted=false；元数据securityIssues含readable-secret | 已在`pipelines/data-production/orchestrator/cloud-production-runtime.mjs`读取；`apps/web/lib/studio-production.ts`将其透传给子进程 | `packages/data-access/src/private-worker-pool.mjs`导出`createPrivateWorkerPool(connectionString)`；严格解析PostgreSQL URL、TLS rejectUnauthorized、最多2连接；`assertPrivateWorkerIdentity`检查真实current_user/session_user、mohen_private_worker成员/SET资格及危险角色继承；查询池以事务级SET LOCAL ROLE切换。函数接收参数，不自行读取该环境变量 |
| `MOHEN_PRODUCER_DATABASE_URL` | encrypted；target=production；decrypted=false；元数据securityIssues含readable-secret | 已在`pipelines/data-production/orchestrator/cloud-production-runtime.mjs`读取并经`resolveMachineDatabaseUrl`解析；子进程将其作为`DATABASE_URL`并设`MOHEN_DB_DRIVER=pg`。`apps/web/lib/studio-production.ts`在执行Producer子进程时将其映射到`DATABASE_URL` | `packages/data-access/src/index.mjs`/ `node-pg-client.mjs`通用消费连接读取`DATABASE_URL`；`packages/data-access/src/producer-identity.mjs`检查实际连接身份、非superuser、非BYPASSRLS、不得具Gate签名/全读写角色；云端要求专用Producer成员且禁止app_runtime/Gate角色继承 |
| `MOHEN_GATE_MACHINE_DATABASE_URL` | encrypted；target=production；decrypted=false；元数据securityIssues含readable-secret | 在本轮已读取的相关连接工厂、云端生产Runtime、Studio Producer启动链中未发现引用；GitHub代码搜索返回0结果但标记incomplete，不能据此证明全仓库绝对不存在引用 | 当前`pipelines/data-production/orchestrator/independent-gate-service-runtime.mjs`实际读取的是`MOHEN_GATE_SIGNER_DATABASE_URL`与`MOHEN_GATE_READER_DATABASE_URL`，分别建立Signer/Reader Pool；`independentGatePoolOptions`执行严格TLS/URL校验，`withIndependentGateConnection`验证真实LOGIN、角色成员和危险继承。未证实`MOHEN_GATE_MACHINE_DATABASE_URL`与这两个变量有映射关系 |

**重要区别：** Vercel中存在加密环境变量，不证明应用实际读取；代码接受连接字符串参数，不证明运行时已传入正确变量；静态角色检查逻辑，不证明生产当前连接使用该角色。

## 3. 数据库运行身份证据

继承既有报告，不重做生产权限快照：
- 最近可确认READY生产部署SHA为`7c301d1496083bfec0f6b0be48b0950047ce1bb1`；最新部署记录为CANCELED，不能把READY部署等同当前main。
- 最近观测窗口Vercel运行日志无记录；Supabase当时`pg_stat_activity`未观察到墨痕应用角色会话。观测窗口之外的历史身份仍未知。
- `mohen_app_runtime`、`mohen_m5_worker_login`、`mohen_d01_attestor_login`、`mohen_gate_authority`、`mohen_gate_signer_m5_machine`的角色快照为NOBYPASSRLS；`postgres`/`supabase_admin`具BYPASSRLS。
- Vercel实际DATABASE_URL登录角色未直接观测；项目环境变量列表响应存在截断，本轮不根据不完整列表对其他变量是否存在作否定判断。

**结论：生产实际运行身份、当前部署注入来源及历史环境快照均为NOT_VERIFIED。** 静态代码期望的Producer/Private Worker/Independent Gate身份不能替代实际连接的current_user/session_user证据。DB Owner需在获得授权后提供不含凭据的角色身份/成员关系/会话证据；不得通过读取Secret来推断用户名。

## 4. 七个重点M5 Migration归因（继承，不重跑）

权威报告：`tasks/results/MAB/MAB_第五步第一阶段七个重点M5Migration生产差异定点归因报告_20261219_V0.1.md`（Blob `6f8253017823ba9180a17ce1e6105f5c26a2e83e`）。

七个版本：`20261114120000`、`20261114150000`、`20261114180000`、`20261114190000`、`20261123120000`、`20261123130000`、`20261210150000`。

- 7/7生产ledger无同版本登记。
- 14120000/14150000/14180000/14190000：生产目标表RLS OFF、Policy不生效，部分预期权限缺失；14120000/14150000的两个SECURITY DEFINER函数生产ACL NULL。
- 23120000/23130000：正文/资格封套双层对象设计部分反映，但生产对象未形成可识别配对；public.director_plans RLS ON/0 Policy导致Gate指纹读取受阻。
- 20261210150000：Gate Authority SELECT效果可观察，但执行来源未证。
- 所有七项统一保留SOURCE_UNRESOLVED；差异效果分别保留报告中的EFFECT_DRIFT、PARTIAL_EFFECT_WITH_RELATION_GAP、PARTIAL_EFFECT_WITH_RLS_BLOCK或MATCHING_EFFECT_SOURCE_UNRESOLVED。
- 不因对象存在、Policy存在或部分效果相符而推定Migration已执行；不补登记、不重跑、不回滚。

**唯一必要历史动作：** DB Owner只对这七个版本追溯Git/部署/数据库审计来源；不能证明则保持SOURCE_UNRESOLVED。65个main未登记和31个ledger-only全量差异不在本关闭包重复审查范围。

## 5. Vercel部署源包凭据路径风险

权威报告：`tasks/results/MAB/MAB_第五步第一阶段Vercel生产部署源包凭据文件包含风险定点复核报告_20261219_V0.1.md`。

- READY/CLI部署源文件树返回至少52个`src/.secrets/`路径，并包含`src/.env`；总文件树6515项，接口仅返回500项并标记截断，另有321个`src/.secrets/tmp`条目未返回。
- 该部署的`.vercelignore`未排除`.secrets/`、`.env`或`.env.*`；仓库`.gitignore`不等于CLI部署源包过滤。
- 已证实的是凭据文件路径进入部署源包；未证实文件可公开HTTP访问、凭据有效或被滥用。不得写成已证实泄漏/入侵。
- 本轮未打开任何Secret文件，未读取、解密、复制、输出或轮换凭据；未修改忽略规则、删除文件、撤权或重新部署。

**责任与最小处置动作：**
1. Owner/安全责任方：确认部署源包访问范围及风险处置负责人；在新的CLI生产部署前，单独授权并验证忽略规则修复。
2. 部署责任方：经授权后将`.secrets/`、`.env`及适用的`.env.*`加入部署排除，并保留非敏感`.env.example`；受控重建后只核验源文件树路径，不读取文件内容。
3. 安全责任方：评估凭据有效性与可能暴露范围；只有证据和Owner授权支持时才制定轮换/撤权，不由本轮代执行。
4. DB Owner：对七个Migration来源和生产实际连接身份分别提供可审计的非Secret证据。

## 6. Owner/专业责任待决

| 待决事项 | 责任方 | 当前状态 | 解除所需证据/授权 |
|---|---|---|---|
| 七个重点Migration的Git/部署/数据库审计来源 | DB Owner | SOURCE_UNRESOLVED | 对七个版本逐一提供可审计历史来源；无证据则保留未决 |
| Vercel实际Producer/Worker/Gate数据库登录身份 | DB Owner + Runtime Owner | NOT_VERIFIED | 不含凭据的current_user/session_user、角色成员、BYPASSRLS和部署注入来源证据 |
| MOHEN_GATE_MACHINE_DATABASE_URL无已证代码消费点 | Runtime/Gate Owner | NOT_VERIFIED | 确认其用途：废弃/映射/遗漏接线；如需接线须另行设计与授权 |
| Vercel部署源包包含凭据路径 | Owner + Security/Deployment Owner | P0处置候选，未授权变更 | 风险负责人、源包访问范围评估、忽略规则修复授权、受控重建核验；凭据轮换另行授权 |
| RLS/Policy/GRANT/函数ACL/DirectorPlan双对象关系 | DB/Security + STC-03专业Owner | HOLD | 按既有专业合同形成最小权限策略、隔离测试、回退和正式专项授权 |

## 7. 独立复核与结论

- 复核了三个URL变量的Vercel非解密元数据、cloud-production-runtime、studio-production、private-worker-pool、producer-identity、independent-gate-service-runtime及gate-service-connection相关源码。
- 未读取任何Secret值；未执行数据库Migration/DDL/DML、GRANT/REVOKE、RLS、配置、凭据或部署变更。
- 未将静态代码契约当成生产运行身份；未将七个未登记版本归因为已执行未登记；未把源包路径包含夸大为公开泄漏。
- **CP-4：CLOSED_WITH_LIMITATIONS**。本关闭包已完成证据归因和责任边界说明；历史来源继续SOURCE_UNRESOLVED、实际运行身份继续NOT_VERIFIED、源包风险等待Owner/安全责任方授权处置，不把未决状态改判PASS。

第一阶段仍HOLD；第二阶段NOT_READY；实际施工授权NOT_GRANTED。


## 8. 生产角色与近期连接日志补充

本报告V0.2纳入：`tasks/results/MAB/MAB_第五步第一阶段CP-4_生产角色与近24小时连接日志只读补充报告_20261219_V0.2.md`（commit `10d52289ca4bb5d351affd282fb894b71426dc8b`）。该补充读取当前Supabase角色属性、直接角色成员关系、pg_stat_activity及最近24小时Postgres日志；未观察到墨痕应用LOGIN角色生产连接，故Vercel实际运行身份仍NOT_VERIFIED。CP-4按“明确归因、保留SOURCE_UNRESOLVED/NOT_VERIFIED及责任边界”规则关闭为CLOSED_WITH_LIMITATIONS。
