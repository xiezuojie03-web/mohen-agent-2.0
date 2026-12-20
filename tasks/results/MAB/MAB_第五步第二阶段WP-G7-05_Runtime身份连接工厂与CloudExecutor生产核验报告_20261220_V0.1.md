# 墨痕2.0｜MAB第五步第二阶段 WP-G7-05｜Runtime身份、连接工厂与Cloud Executor生产核验报告

版本：V0.1｜日期：2026-12-20（UTC+8）
起始main HEAD：c1c0b7a3e478fbe6a7262bc9f962ac1900e0e61a
生产数据库：Supabase项目mohen-cloud（ref fwrhxddcpkibsnmddcfl；PostgreSQL 17.11）
Vercel项目：mohen-agent-2-0
既有能力依赖：DLG-007/008/009、MOH-014（运行消费者依赖，不新增G7能力ID）
B3：`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`，正文V1.68，Blob SHA `fe4dcffbb88ec394019da0cd0078f8813100293c`

## 1. 准出结论

**WP-G7-05：READY_WITH_LIMITATIONS。**

本包已完成生产LOGIN/角色继承、Producer/Private Worker/Gate连接身份、Cloud Executor路由与配置预检、Runner子进程环境白名单、Vercel项目环境变量、最新READY部署、生产Run/Claim记录和当前数据库活动Session的只读交叉核验，并完成B3原有§13.5、§13.6.1、§13.8定点补充。

**Cloud Executor当前不能被认定为已具备可运行的生产能力。** 主要阻断不是Producer/Worker角色定义缺失，而是Cloud Executor父控制面仍通过通用`queryRows`/ `DATABASE_URL`直接UPDATE `control.production_runs`；该连接路径被定义为只读消费连接，当前数据库没有任何合格的最小权限Writer角色或受控claim/hold函数。若用postgres/supabase_admin补足，会违反最小权限边界。当前项目环境清单未返回DATABASE_URL与MOHEN_CLOUD_EXECUTION_ENABLED；Cloud Execution readiness另要求的Private Storage配置也未在返回清单中观察到。项目环境清单存在截断警告，部署级变量快照未取得，因此对这些变量的状态按NOT_VERIFIED处理，不将“未观察到”冒充已证实缺失。

本包MAB设计审查和整改准入依据已闭环；Cloud Executor运行态、实际连接身份、生产执行及独立Gate资格保持NOT_VERIFIED。没有修改代码、数据库、Schema、Migration、GRANT、环境变量或Vercel部署。

## 2. 范围与设计依据

### 2.1 本包范围

按G7范围核定报告，WP-G7-05仅核验：
- 生产数据库连接URL选择、连接工厂和实际LOGIN；
- current_user/session_user、LOGIN、角色继承、SET/INHERIT、BYPASSRLS/SUPERUSER及危险角色成员关系；
- Producer、Private Worker、Gate与普通Web消费身份隔离；
- Cloud Executor POST/GET、启用开关、Credential、配置预检；
- 父控制面claim/read/hold与子Runner生产执行连接；
- 子进程环境变量白名单与高权限凭证隔离；
- Vercel项目环境变量名称/target/敏感标记和实际READY部署；
- 当前生产Run/Claim与活动连接证据。

不重新审查G1—G6业务语义，不重做WP-G7-02身份架构，不把DLG-007/008/009的执行语义移交G7，不审查WP-G7-06完整部署源文件树。

### 2.2 设计依据

- B3 V1.68 §13.5：数据库角色、RLS、GRANT、函数ACL与最小权限。
- B3 V1.68 §13.6.1：唯一MoHen Host到M5生产任务链的精确接线。
- B3 V1.68 §13.8：部署与环境合同。
- SECURITY_ACCESS_CONTRACT §12/§14：可信Actor、Session、Project、Owner、Membership/Grant、动作范围和时点。
- `cloud-execution-readiness.mjs`：Producer/Worker/Execution Authority/Independent Gate/Private Storage配置检查。
- `producer-identity.mjs`、`private-worker-pool.mjs`、`gate-service-connection.mjs`：实际连接身份与角色边界。
- `cloud-production-server.mjs`、`cloud-production-runtime.mjs`：Cloud Executor父控制面与子Runner执行路径。

设计依据充分；本次在B3既有章节中补齐Cloud Control身份边界，不新增平行Runtime规范、第二套Runner或第二套Gate。

## 3. 生产数据库角色与连接身份

### 3.1 当前角色属性与成员关系

| 角色 | LOGIN | INHERIT | 关键成员关系/SET | 安全属性 |
|---|---:|---:|---|---|
| mohen_app_runtime | 否 | — | 基础应用运行角色 | NOLOGIN、NOBYPASSRLS |
| mohen_private_worker | 否 | — | 由mohen_m5_worker_login SET | NOLOGIN、NOBYPASSRLS |
| mohen_producer | 否 | — | 由mohen_m5_producer_login继承 | NOLOGIN、NOBYPASSRLS |
| mohen_m5_worker_login | 是 | 否 | SET mohen_app_runtime、mohen_private_worker | 非SUPERUSER、非BYPASSRLS |
| mohen_m5_producer_login | 是 | 是 | 仅继承mohen_producer | 非SUPERUSER、非BYPASSRLS |
| mohen_gate_signer | 否 | — | Gate签发基础角色 | NOLOGIN、NOBYPASSRLS |
| mohen_gate_signer_m5_machine | 是 | 是 | 继承mohen_gate_signer | 非SUPERUSER、非BYPASSRLS |
| mohen_gate_authority | 否 | — | 专业Gate Authority | NOLOGIN、NOBYPASSRLS |
| mohen_gate_reader | 否 | — | 专业Gate Reader | NOLOGIN、NOBYPASSRLS |

实际角色图与代码中的Producer/Private Worker隔离设计基本一致：
- Producer连接由`assertProducerIdentity`核验实际current_user/session_user一致、LOGIN有效、属于mohen_producer，且不得具备GateSigner/GateReader/GateAuthority/AppRuntime、SUPERUSER、BYPASSRLS、pg_read_all_data/pg_write_all_data等权限。
- Private Worker连接由`assertPrivateWorkerIdentity`核验实际LOGIN、mohen_app_runtime与mohen_private_worker成员关系、SET能力、角色自身无危险属性、无危险继承，并在事务内SET LOCAL ROLE mohen_private_worker。
- Gate连接由`withIndependentGateConnection`独立核验签发/读取LOGIN、期望基础角色和危险继承。
- 本次未发现Producer、Worker或Gate角色互相继承的直接冲突；未观察到SUPERUSER/BYPASSRLS赋予上述专用LOGIN。

### 3.2 当前活动Session

本次pg_stat_activity按mohen_% LOGIN聚合查询：
- 当前没有观察到任何mohen_%活动数据库Session。
- Supabase只读核验连接自身为postgres，不代表Web、Producer、Worker或Gate的生产运行身份。

因此，角色定义与成员关系可以核验；**当前实际应用连接是否使用这些专用LOGIN，尚无活动Session证据**。配置URL存在不能代替实际连接身份验证。

## 4. Cloud Executor代码与连接工厂

### 4.1 当前部署代码路径

当前main与最后READY生产部署（commit `7c301d1496083bfec0f6b0be48b0950047ce1bb1`）中以下文件Blob SHA一致：
- `apps/web/app/api/internal/production-execute/route.ts` — `a0678684a8bf99c9bdcbb4e0f8f7a7fc914752ab`
- `pipelines/data-production/orchestrator/cloud-production-server.mjs` — `0ded709eb8fb8e49707adf47d80e8d8b64fb2428`
- `pipelines/data-production/orchestrator/cloud-production-runtime.mjs` — `4be7ed7554c4ce84230692678531de1cdc2b6d9f`
- `pipelines/data-production/orchestrator/cloud-execution-readiness.mjs` — `6abc08bf9ebdf71e46d725a461727505c343daf6`
- `packages/data-access/src/node-pg-client.mjs` — `824a9f79e5cacf6825b015fd108c5337406281cd`
- `packages/data-access/src/private-worker-pool.mjs` — `ad07f331332a1327a6a7cecf1cc78528d97b19f1`
- `packages/data-access/src/producer-identity.mjs` — `623521feb2acf4921f70a9cd6cc380d858c0069a`

因此，下列关键代码路径不仅存在于main，也存在于当前最后READY生产部署的Git Source commit；本包没有把“main有代码”误写成“生产已经执行”。

### 4.2 正确的隔离部分

- Cloud Executor POST要求`MOHEN_CLOUD_EXECUTION_ENABLED==='true'`、内部Credential、Producer URL、项目根目录和数据库适配器；缺少必要项返回503。
- 生产GET返回404；Runner探针GET仅允许Preview且需要独立Preview开关。
- POST执行前，cloud-production-server先核验Producer真实连接身份，再核验Private Worker身份与Owner原件/Revision/Hash/Method绑定，然后才尝试claim RUNNING记录。
- Runner子进程使用Producer专用URL作为其DATABASE_URL，另传Private Worker专用URL；环境白名单明确排除Gate数据库/签发凭证、执行私钥、SUPABASE_SERVICE_ROLE_KEY及父Web通用DATABASE_URL。
- Producer/Worker远程连接要求TLS证书校验，连接身份由SQL实际查询，不只信任环境变量里的用户名。
- cloudExecutionReadiness只做静态配置诊断，不执行网络/SQL；其返回值固定为`runtime_verified:false`、`gate_qualification:'NOT_VERIFIED'`。配置齐全不能代替实际生产运行或Gate资格。

### 4.3 关键控制面缺陷：通用只读连接承担DML

现有调用链：
1. `apps/web/app/api/internal/production-execute/route.ts`从`@mohen/data-access`导入`queryRows`，并作为`db.queryRows`注入createCloudProductionServer。
2. `packages/data-access/src/index.mjs`在Vercel无psql时走node-pg-client，连接`DATABASE_URL`。
3. `node-pg-client.mjs`将该路径定义为Web/消费层直连查询；函数未实现SQL只读命令限制。
4. `cloud-production-server.mjs`将同一个db.queryRows用于readTerminal SELECT、holdRun UPDATE。
5. `cloud-production-runtime.mjs`的claimCloudProductionRun也通过db.queryRows直接UPDATE control.production_runs。

生产数据库实际状态：
- control.production_runs：RLS enabled、FORCE RLS=false、Owner postgres。
- Policy仅有mohen_gate_signer_m5_machine SELECT；无Cloud Executor UPDATE Policy。
- 表级权限：mohen_gate_signer_m5_machine仅SELECT；mohen_app_runtime、mohen_private_worker、mohen_producer、mohen_runner_reader_v2、mohen_m5_worker_login、mohen_m5_producer_login均无SELECT/UPDATE；postgres作为Owner有完整权限。
- 当前未发现control Schema中专门的production_run claim/hold SECURITY DEFINER函数。

因此，父控制面要完成claim/hold，现有最小权限角色并没有对应UPDATE能力。若DATABASE_URL使用普通消费身份，DML会被权限/RLS拒绝；若使用postgres/supabase_admin补足，则违反最小权限并绕过现有控制面设计。当前项目环境清单未返回DATABASE_URL；即使其部署级值存在，也必须证明其不是高权角色且有明确最小权限来源。

**此项是WP-G7-05最主要的工程差异。** 不能以Producer或Gate身份代替Cloud Control身份，也不能因Runner子进程已经隔离Producer/Worker就忽略父控制面的写入权限。

## 5. Vercel环境、部署与运行证据

### 5.1 项目环境变量只读清单

Vercel项目级环境变量清单本次返回：
- 101条项目环境变量总记录；
- 37条target包含production；
- 15条被Vercel元数据标记`readable-secret`；
- hiddenProductionEnvCount=0；
- 响应包含数组截断警告（25项）；未解密任何Secret，也未输出任何Secret值。

可见的production配置包括：
- MOHEN_CLOUD_EXECUTOR_URL、MOHEN_CLOUD_EXECUTOR_CREDENTIAL；
- MOHEN_PRODUCER_DATABASE_URL、MOHEN_PRODUCER_DATABASE_PASSWORD；
- MOHEN_PRIVATE_WORKER_DATABASE_URL、MOHEN_PRIVATE_WORKER_DATABASE_PASSWORD；
- MOHEN_GATE_MACHINE_DATABASE_URL；
- MOHEN_EXECUTION_AUTH_PUBLIC_KEY、VERIFY/DYNAMIC URL与Credential；
- MOHEN_INDEPENDENT_GATE_VERIFY_URL与Credential。

当前返回清单中未观察到：
- DATABASE_URL；
- MOHEN_CLOUD_EXECUTION_ENABLED；
- MOHEN_PRIVATE_STORAGE_SERVICE_KEY；
- MOHEN_SUPABASE_URL；
- MOHEN_ORIGINAL_BRIDGE_SECRET、MOHEN_ORIGINAL_BRIDGE_KEY_VERSION。

由于Vercel响应有截断警告且未取得部署级环境变量快照，上述变量状态记录为**NOT_VERIFIED / 未在返回清单观察到**，不把它们写成已证实缺失。但它们是代码中的明确运行前置条件：
- MOHEN_CLOUD_EXECUTION_ENABLED不是true时，route返回503；
- MOHEN_PRIVATE_STORAGE_SERVICE_KEY、MOHEN_SUPABASE_URL、Original Bridge Secret/Key Version缺失时，private_storage配置组件不能CONFIGURED；
- DATABASE_URL未配置时，父控制面通用queryRows无法建立预期连接。

15项readable-secret标记涉及的环境变量敏感性/可见性需在WP-G7-06继续核查。当前仅记录元数据标记；不推断密钥已经泄露，不读取、复制、打印或修改密钥值。

### 5.2 当前READY部署与生产别名

- Vercel项目元数据：最新部署尝试为CANCELED，项目字段live=false。
- 生产别名`mohen-agent-2-0.vercel.app`仍指向最后READY部署`dpl_5LYw6pbhmu7angjPXA6hkHcDDvjM`。
- 最后READY部署Git commit：`7c301d1496083bfec0f6b0be48b0950047ce1bb1`。
- 当前main HEAD：`c1c0b7a3e478fbe6a7262bc9f962ac1900e0e61a`，未部署。
- 上述Cloud Executor/身份/连接代码在最后READY部署与当前main中Blob SHA一致。
- 本次未触发部署、Promotion、Alias修改或环境变量修改。

### 5.3 生产执行与运行观测

Supabase生产control.production_runs只读聚合：
- 总计152条；
- PASS 14、HOLD 54、FAILED 16、RUNNING 68；
- 68条RUNNING的finished_at全部为空，最晚started_at为2026-11-13 06:58:56 UTC；本包不自动认定为当前正在执行，也不自动改状态。
- 17条记录存在cloud_dispatch metadata，其中15条存在claimed_at：14条HOLD、1条PASS。
- 最新cloud_dispatch claim时间为2026-12-09 20:02:56 UTC。
- 当前pg_stat_activity未观察到mohen_% LOGIN活动Session。

Vercel观察：
- production-execute路由最近30分钟未返回可用runtime log记录；
- 最近7天该路由未返回runtime error记录。
- 无日志/无错误不能证明执行成功；与数据库最新claim时间及无活动Session合并判断，当前没有Cloud Executor正在运行或近期成功运行的证据。

## 6. KEEP / ADAPT / ADD / 不准入

### 6.1 KEEP

1. KEEP Producer、Private Worker、Gate独立LOGIN和连接工厂。
2. KEEP Producer与Private Worker实际current_user/session_user核验、TLS verify-full、危险继承拒绝。
3. KEEP Gate签发/读取连接独立身份和事务边界。
4. KEEP Cloud Executor POST Credential、生产GET 404、Preview专用探针。
5. KEEP Runner子进程环境白名单，禁止Gate凭证、服务角色密钥和父Web通用数据库连接进入Producer。
6. KEEP cloudExecutionReadiness静态诊断与runtime_verified/Gate qualification分离。
7. KEEP生产运行记录的run_id、architecture_generation、intent、scope、input_digest、status、claimed_at精确匹配和单次claim前置校验。

### 6.2 ADAPT

1. 将父Cloud Executor控制面从通用queryRows/DATABASE_URL移出；不能用Web只读消费连接承担claim/hold DML。
2. 由STC-00/DB安全专业方确定最小实现：专用Cloud Control LOGIN与连接工厂，或固定search_path、严格调用者身份、精确run条件的SECURITY DEFINER函数。不得预设postgres/supabase_admin。
3. 控制面仅能claim一条已预登记RUNNING且input_digest/scope/intent/generation完全匹配、尚未claim的run；hold只能更新同一run；readTerminal只读；所有动作可审计、幂等、可回滚。
4. 重新核验Vercel deployment-specific环境变量快照，确认启用开关、DATABASE_URL、Private Storage与Original Bridge配置；未确认前Cloud Executor保持CONFIGURATION_HOLD。
5. 处理Vercel 15项readable-secret元数据标记，逐项核验visibility、用途、调用方、生产/Preview范围和泄漏面；不因标记本身直接认定泄露。
6. 对68条历史RUNNING记录按既有Run状态机和证据追溯；不得自动批量改为HOLD/PASS或重新claim。

### 6.3 ADD

- ADD一个独立的Cloud Control最小写入边界（专用LOGIN/连接工厂或等价受控函数），只暴露production_runs的单条claim、hold/terminal更新与必要只读能力。
- ADD该控制面身份的实际连接验证、权限负向测试、run claim幂等/重放/跨run拒绝证据。
- 这是既有Cloud Executor内部控制面缺失的最小安全边界，不新增能力ID、第二Runner、第二Gate、第二任务表或第二生产执行系统。

### 6.4 不准入

- 不准入用postgres、supabase_admin、service_role或其他BYPASSRLS角色作为Cloud Executor普通控制面。
- 不准入将mohen_gate_signer_m5_machine、mohen_m5_producer_login、mohen_m5_worker_login或mohen_app_runtime直接授予control.production_runs宽泛UPDATE。
- 不准入用通用DATABASE_URL/read-only queryRows执行DML。
- 不准入将配置Ready、代码存在、部署READY、模拟测试或历史Run PASS宣称为当前Runtime Verified。
- 不准入把GateSigner凭证、Gate数据库URL、执行私钥或Supabase服务角色密钥传入Producer子进程。
- 不准入为消除68条RUNNING记录而批量修改状态或重新执行生产任务。
- 不准入本阶段修改生产角色、GRANT、函数、环境变量、部署或生产Run数据。

## 7. 责任、依赖与验收

### 7.1 专业责任

- STC-00 / DB Security：Cloud Control身份、control.production_runs最小权限、受控函数、函数ACL与RLS。
- STC-03 / M5 Production Runtime：Cloud Executor父控制面、Producer/Worker连接工厂、Run状态机与子进程环境。
- STC-06 / 部署与运维：Vercel环境变量、部署版本、运行日志、凭证可见性和Alias。
- Gate专业责任：Independent Gate身份、资格和真实签发证据；不得被Cloud Executor代替。
- MAB本包：设计补充、生产差异、准入条件；不代替STC施工和Owner生产授权。

### 7.2 可验证验收标准

1. Web DATABASE_URL只读，不能执行INSERT/UPDATE/DELETE；Cloud Control使用独立最小身份/受控函数。
2. Cloud Control角色/函数只允许单条Run精确claim、read、hold/terminal操作；跨run、错误digest、错误scope、非RUNNING、重复claim全部拒绝。
3. 实际生产连接中current_user/session_user、LOGIN、角色继承、SET、SUPERUSER/BYPASSRLS、危险角色成员关系均与合同一致。
4. Producer只能拥有Producer职责；Private Worker只能执行受Owner/Session限制的私有来源读取/验证；Gate角色独立签发/读取；无角色交叉冒充。
5. Cloud Executor缺少启用开关、内部Credential、Producer/Worker/Authority/Gate/Storage任一必要配置时CONFIGURATION_HOLD；不得Demo兜底。
6. Runner子进程环境中不存在Web通用DATABASE_URL、Gate DB URL/签发凭证、执行私钥、SUPABASE_SERVICE_ROLE_KEY；只包含明确白名单。
7. 真实生产Run从合法RUNNING记录开始，经Producer/Worker真实身份验证、单次claim、真实M5执行、终态回执和审计记录完成；不使用Fixture/Demo/模拟数据。
8. 独立Gate必须由独立真实身份和证据链完成；Cloud Executor配置或自身返回值不能给自己签发Gate PASS。
9. Vercel环境变量逐部署核对target、更新时间、visibility与Secret范围；readable-secret警告逐项关闭或有Owner批准的明确例外。
10. 当前68条历史RUNNING记录逐项形成追溯与合法状态结论；不得在没有来源证据时自动清理。
11. 真实生产HTTP、Vercel运行日志、Supabase连接Session、control.production_runs和Receipt必须互相印证；缺一项保持NOT_VERIFIED。

## 8. 独立反向复核

- 没有把LOGIN角色存在当成生产应用正在使用该角色；当前无mohen_%活动Session。
- 没有把Producer/Worker连接身份验证通过当成Cloud Control控制面身份已成立。
- 没有把Runner子进程环境白名单当成父控制面连接已最小化。
- 没有把node-pg-client文件注释中的“只读”当成SQL执行器具备DML阻断；代码没有该命令级限制。
- 没有把Vercel环境变量名称/target当成部署级运行值已验证；没有解密任何Secret。
- 没有把15个readable-secret标记直接认定为已泄露；只记录待核权限风险。
- 没有把Cloud Executor URL/Credential存在当成启用开关已打开。
- 没有把Vercel最新READY部署当成当前main已部署；别名仍指向旧READY commit。
- 没有把17条cloud_dispatch/15条claim当成当前正在运行；最新claim为12月9日。
- 没有把68条RUNNING记录当成当前执行中的68个任务；其finished_at为空、最新started_at为11月13日。
- 没有把configuration_ready当成runtime_verified或Gate PASS。
- 没有修改生产代码、数据库、Schema/Migration、RLS/GRANT、环境变量、部署或Run状态。

**最终状态：READY_WITH_LIMITATIONS。** WP-G7-05的MAB设计与差异审查已完成；Cloud Executor父控制面写入身份、部署级配置完整性和真实生产运行证据仍未准入。当前没有必须由Owner决定的产品事项；Cloud Control最小权限实现属于STC-00/DB与STC-03 Runtime专业设计/施工，不应反复转交Owner。
