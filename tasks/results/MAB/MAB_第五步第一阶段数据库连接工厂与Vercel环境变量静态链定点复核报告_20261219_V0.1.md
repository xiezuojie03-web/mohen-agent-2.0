# MAB第五步第一阶段｜数据库连接工厂与Vercel环境变量静态链定点复核

版本：V0.1｜日期：2026-12-19（UTC+8）
仓库：\`xiezuojie03-web/mohen-agent-2.0\`｜分支：\`main\`
审查范围：当前main的\`@mohen/data-access\`包、Vercel项目级生产环境变量名称，以及最近READY生产部署对应的同一数据访问文件。只读静态核验，不读取Secret，不执行应用请求、数据库写操作或部署。

## 1. 核心结论

**已建立通用数据访问层的静态连接链，但不能据此确认生产实际登录角色。**

1. \`packages/data-access/package.json\`将包入口导出为\`./src/index.mjs\`。
2. \`packages/data-access/src/index.mjs\`的\`queryRows/run\`在Vercel Serverless无本地psql时选择Node PG路径，调用\`node-pg-client.mjs\`的\`pgQueryRows/pgRun\`。
3. \`packages/data-access/src/node-pg-client.mjs\`的\`getNodePgPool()\`只从\`process.env.DATABASE_URL\`读取连接串；若未设置会直接抛出\`DATABASE_URL 未设置（serverless 消费层需显式注入）\`。可选\`MOHEN_DATABASE_PASSWORD\`仅在连接串密码为空时补入。
4. 该连接池没有执行\`SET ROLE\`或\`SET LOCAL ROLE\`。因此实际数据库登录身份由\`DATABASE_URL\`中用户名决定，不能由应用层注释或Supabase角色设计推断。
5. Vercel当前项目级production环境变量中：\`DATABASE_URL\`、\`MOHEN_DATABASE_PASSWORD\`、\`MOHEN_DATABASE_CA_CERT\)、\`MOHEN_DB_DRIVER\`均不存在；三个专用连接变量\`MOHEN_PRIVATE_WORKER_DATABASE_URL\`、\`MOHEN_PRODUCER_DATABASE_URL\`、\`MOHEN_GATE_MACHINE_DATABASE_URL\`存在。
6. 在本次审查的通用数据访问层中，没有看到对上述三个专用URL变量的选择或读取。不能将它们自动等同于\`DATABASE_URL\`，也不能断言全仓库其他专用模块没有独立读取它们。
7. 两个数据访问文件的Blob SHA与最近READY生产部署SHA \`7c301d1496083bfec0f6b0be48b0950047ce1bb1\`下的对应文件完全一致。这说明该READY部署使用相同的通用连接代码；但部署当时环境变量快照无法从当前项目变量列表还原，实际运行角色继续\`NOT_VERIFIED\`。

## 2. 静态证据定位

| 文件 | Blob SHA | 关键位置 | 结论 |
|---|---|---|---|
| \`packages/data-access/package.json\` | \`030b46b45bfd5ff2703ec0439f3acc83f3509782\` | exports | 包入口为\`src/index.mjs\` |
| \`packages/data-access/src/index.mjs\` | \`45418f6f6508a48b6265ad5ea71acff0751770db\` | 133—140 | Vercel无psql时\`run\`回退Node PG |
| 同上 | 同上 | 174—190 | \`queryRows\`在pg路径调用\`pgQueryRows\` |
| 同上 | 同上 | 64—70 | 本机psql连接配置也从\`DATABASE_URL\`读取 |
| \`packages/data-access/src/node-pg-client.mjs\` | \`824a9f79e5cacf6825b015fd108c5337406281cd\` | 25—38 | PG Pool读取\`DATABASE_URL\`，可选密码覆盖变量为\`MOHEN_DATABASE_PASSWORD\` |
| 同上 | 同上 | 63—80 | 连接池建立时直接使用连接串；本文件未见角色切换语句 |

### 2.1 运行选择逻辑

- \`run()\`与\`queryRows()\`均依据\`MOHEN_DB_DRIVER\`及本地psql二进制是否存在选择驱动。
- Vercel Serverless按代码注释属于无psql场景，因此默认走Node PG；只有显式\`MOHEN_DB_DRIVER=psql\`等条件改变选择，但当前项目环境变量列表未发现该变量。
- \`runMany()\`仍走psql执行路径；本报告不据此推断该方法的生产调用状态。
- Node PG Pool使用\`DATABASE_URL\`作为完整连接串，SSL远端强制校验；未见在Pool创建后切换到\`mohen_app_runtime\`、\`mohen_gate_signer_m5_machine\`或其他角色。

### 2.2 环境变量对照

| 变量 | Vercel项目级production元数据 | 通用Node PG路径是否直接读取 |
|---|---|---|
| \`DATABASE_URL\` | 不存在 | 是，必需 |
| \`MOHEN_DATABASE_PASSWORD\` | 不存在 | 是，可选密码覆盖 |
| \`MOHEN_DATABASE_CA_CERT\` | 不存在 | 是，可选CA |
| \`MOHEN_DB_DRIVER\` | 不存在 | 是，驱动选择 |
| \`MOHEN_PRIVATE_WORKER_DATABASE_URL\` | 存在 | 本文件未见读取 |
| \`MOHEN_PRODUCER_DATABASE_URL\` | 存在 | 本文件未见读取 |
| \`MOHEN_GATE_MACHINE_DATABASE_URL\` | 存在 | 本文件未见读取 |

**解释边界：** 当前项目级环境变量清单不能还原历史部署创建时注入的完整环境快照，也不能排除部署级/其他运行配置来源。因此本结论是“当前项目配置与通用连接代码存在明显变量名不匹配，必须追溯”，不是“已证明生产运行必然缺少DATABASE_URL”。

## 3. 与生产运行证据交叉

- 最近READY生产部署的两个数据访问文件Blob SHA与当前main一致。
- 最近50分钟Vercel运行日志无记录；本次Supabase当前连接快照未观察到墨痕应用角色会话。
- 最近24小时Postgres日志检索未获得可归属墨痕应用登录角色的连接授权记录；命中的是本次/近期Supabase管理API查询日志，\`parsed.user_name=postgres\`、\`parsed.application_name=mgmt-api\`，不属于Vercel应用连接证据。
- 这些观测共同说明：目前没有足够的运行时证据将Vercel部署与某个Postgres LOGIN角色绑定。它们不证明应用从未运行或历史连接从未发生。

## 4. 风险与阶段影响

1. 若当前生产部署没有另行注入\`DATABASE_URL\`，通用Node PG路径会在Pool初始化时失败；该路径不是自动从三个专用URL变量中选择连接。
2. 若部署曾有\`DATABASE_URL\`但现已从项目配置删除，仍须恢复历史部署配置证据，才能判断当前线上实例的实际运行身份。
3. 因Pool没有显式角色切换，不能把\`mohen_app_runtime\`的NOBYPASSRLS属性当作实际连接身份结论；也不能将\`postgres/supabase_admin\`的BYPASSRLS属性推断为应用使用。
4. 不得通过解密Secret、复制连接串或临时改变生产环境变量来补证；不得在未授权情况下发起会改变生产状态的探针请求。

**阶段门：** Vercel实际登录角色、成员关系及BYPASSRLS仍为\`NOT_VERIFIED\`；第一阶段保持HOLD，第二阶段保持NOT_READY。

## 5. 下一步

1. 只读追溯三个专用URL变量在全仓库的具体引用点及对应连接工厂，确认它们是否属于独立路径、是否被当前生产代码调用；不重复已确认的通用Node PG路径。
2. 追溯最近READY部署创建时的环境变量变更历史或可验证运行时证据。若无可用证据，保留\`NOT_VERIFIED\`，不猜测、不解密Secret。
3. 继续按既定顺序对七个重点M5 Migration逐文件归因；不要因本次发现变量不匹配而擅自修改配置或生产代码。
4. 后续所有需要实际整改的事项仍回归STC-06既有任务管理和对应专业责任方；本报告不构成第二阶段准入或施工授权。

**本报告是数据库连接身份的静态链补充，不是生产运行验收，也不解除既有HOLD。**
