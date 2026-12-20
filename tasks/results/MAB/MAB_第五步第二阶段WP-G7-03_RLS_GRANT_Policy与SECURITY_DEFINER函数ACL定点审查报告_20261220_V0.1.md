# 墨痕2.0｜MAB第五步第二阶段 WP-G7-03｜RLS、GRANT、Policy与SECURITY DEFINER函数ACL定点审查报告

版本：V0.3｜更新：2026-12-21（限定Studio表/函数设计依据范围并补充B3 V1.69继承影响）
起始main HEAD：28cfee4d9b515b99fd7145dfc7c8d4978e011a2b
生产只读目标：Supabase项目 `mohen-cloud`（ref `fwrhxddcpkibsnmddcfl`，PostgreSQL 17.11）
能力引用：STD-C01、STD-C06、STD-C11、STD-D04
B3：`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`，当前正文V1.69，Blob SHA `d9ce91293b164bcd2b0a9fe0068c3b0a0d65baa9`；本报告原始审查基线为V1.66。
策略表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，Blob SHA `8c1fff38ab6f3100313ac20e60cb1adcdc72babb`

## 1. 准出结论

**WP-G7-03：READY_WITH_LIMITATIONS。**

本包已经完成MAB第二阶段要求的设计依据回溯、真实生产只读核验、代码路径对照、工程差异定位、KEEP/ADAPT/ADD/不准入判断、责任与依赖、验收标准及独立反向复核。当前主要问题不是缺少设计定义，而是生产RLS开关、Policy表达式、函数ACL与函数内部Actor/Owner校验没有完整落实现行设计合同。

本包不声称生产权限安全PASS，不要求STC施工已经完成。后续整改必须先核实WP-G7-05确认的实际连接身份，再由相应DB/Security专业责任方在另行授权下施工。本包未修改代码、API、Schema、Migration、RLS、GRANT、Policy、函数、生产数据或部署。

## 2. 范围、能力与设计依据

### 2.1 本包范围

按G7范围核定报告，本包只审查Studio私有持久化/受控提交共享工程对象：
- RLS启用状态与FORCE状态；
- Policy是否存在、适用角色、命令范围、USING/WITH CHECK表达式及其是否实际生效；
- Schema USAGE与表级SELECT/INSERT/UPDATE/DELETE等GRANT；
- SECURITY DEFINER函数Owner、search_path、proacl、有效EXECUTE权限；
- 函数内部可信调用者、Project/Owner/Revision绑定；
- 现有API/Repository调用链与生产数据库函数之间的差异。

不重新审查WP-G7-01 Migration来源归因，不重做WP-G7-02身份架构，不将Studio正文真源或业务语义从STC-03移交给G7。

### 2.2 能力与Mapping

| 能力ID | 能力名称 | 既有分类 | 本包判断 |
|---|---|---|---|
| STD-C01 | 导演方案生成 | 第5类：工程实现缺陷、设计依据完整 | KEEP现有H1/H2/DirectorPlan；ADAPT数据库调用身份与项目范围防护 |
| STD-C06 | 素材选择与权利约束 | 第5类：工程实现缺陷、设计依据完整 | KEEP来源/权利真源；本包仅核查其受保护函数与权限边界，不解除既有触发状态HOLD |
| STD-C11 | 版本保存 | 第5类：工程实现缺陷、设计依据完整 | KEEP WorkRevision/CAS及publication正文真源；ADAPT数据库权限和函数调用边界 |
| STD-D04 | 受控提交 | 第5类：工程实现缺陷、设计依据完整 | KEEP精确Revision/G5/投稿快照/审核发布分离；ADAPT受控提交函数身份和ACL |

Mapping：AUTH-02、S-03、S-04。策略表中的原始能力分类、第三步证据状态与限制全部继承；本包不将E2E无法验证改写为工程未实现，也不解除STD-C06历史触发状态未核实的限制。

### 2.3 设计依据充分性

- B3 V1.69 §3.3 S-03/S-04：明确唯一D/L/G链、DirectorPlan、研究Snapshot、WorkRevision、CAS、SubmissionSnapshot与精确Revision关系（本包对应条款在V1.66时已具备，后续V1.67—V1.69未改变该业务链定义）。
- B3 V1.69 §13.5.2（数据库权限矩阵及逐表准出模板）：明确每张表必须核验RLS enabled/forced、Policy角色及表达式、Schema USAGE、表级权限、函数EXECUTE与Owner、调用Route/Repository、Owner正反例、跨Owner/Project/禁用账户/撤权负例；SECURITY DEFINER必须核验固定search_path、PUBLIC默认EXECUTE、调用者身份派生和输入对象范围。
- B3 §13.5.2同时明确：普通Runtime不得通过宽泛表权限绕过对象范围；Policy必须同时覆盖USING与WITH CHECK；专业Gate/Execution/Operator角色不得相互复制权限；生产安全修复需STC-00专业责任和独立工程授权。
- SECURITY_ACCESS_CONTRACT §12、§14：可信Session派生主体，权限必须结合Account/Principal、Project、Owner、有效Membership/Grant、对象、动作与时点；Owner不自动等同管理岗位；Agent/机器不能冒充人类Actor或专业签发人。
- API_TOOL_CONTRACT §10.5仅承载API传输与回读表达，不覆盖上述数据库权限语义。

**本包五张Studio目标表/五个目标函数的设计依据完整，无需新增平行规范，也无需本包修改B3。** 此结论仅限本包Studio表/函数范围；B3 V1.68新增Cloud Control身份与`control.production_runs`最小claim/hold/read边界属于独立控制面，由WP-G7-05承接，不得以本包五表/五函数审查代替其核验。

## 3. 生产真实证据与核验结果

证据来自本次对 `mohen-cloud` PostgreSQL 17.11 的只读系统目录查询。查询仅读取pg_class、pg_policies、information_schema、pg_proc、pg_roles及函数定义；没有读取个人正文、凭证Token或Secret，没有执行写操作。

### 3.1 目标表RLS与Policy

生产中以下五张Studio表均为RLS关闭、FORCE RLS关闭：

| 表 | RLS | FORCE | 生产Policy现状 |
|---|---:|---:|---|
| studio.director_plans | OFF | OFF | app_runtime ALL true；gate_authority SELECT true |
| studio.work_revisions | OFF | OFF | app_runtime ALL true；gate_authority SELECT true |
| studio.submission_snapshots | OFF | OFF | app_runtime ALL true；gate_authority SELECT true |
| studio.execution_controls | OFF | OFF | execution_authority ALL true；app_runtime SELECT为Owner/ACTIVE Project条件 |
| studio.execution_control_events | OFF | OFF | execution_authority ALL true；app_runtime SELECT按关联delegation存在性判断 |

关键判断：
1. Policy文本确实存在，但RLS关闭时Policy不会执行。不得将“存在Policy”当作生产隔离已经生效。
2. director_plans、work_revisions、submission_snapshots的app_runtime ALL true没有Project/Owner行级限制；即使未来只简单开启RLS，这些宽泛Policy仍不能提供目标Owner隔离。
3. execution_controls的Owner SELECT条件比前述Policy更窄，但execution_authority ALL true仍须核对该角色的实际连接和职责；execution_control_events的app_runtime SELECT只检查关联delegation是否存在，不能单独证明调用者是该Project Owner。
4. 五张表均未启用FORCE RLS。是否需要FORCE必须结合表Owner、SECURITY DEFINER函数和维护路径逐表决定，不能一概而论。

### 3.2 表级GRANT与Schema USAGE

对五张目标表执行has_table_privilege核验：
- `mohen_app_runtime`：五张表均无直接/有效SELECT、INSERT、UPDATE、DELETE权限。
- `anon`与`authenticated`：五张表均无SELECT权限。
- `mohen_gate_authority`：仅对studio.work_revisions观察到SELECT权限；其他目标表无SELECT。
- 查询到的直接表级GRANT中，目标表权限主要由postgres持有。

Schema USAGE：
- anon/authenticated对studio、publication、control、identity均无USAGE；
- mohen_app_runtime对studio/control/identity有USAGE；
- mohen_gate_authority对studio/control/publication有USAGE。

因此，当前证据**不支持**声称anon/authenticated可直接通过这些Schema访问目标表；也不能因为表RLS关闭就直接推断公开数据可读。风险集中在受信服务/特权函数路径、未来RLS启用时的宽泛Policy，以及当前连接身份尚未闭合的情形。

### 3.3 SECURITY DEFINER函数与ACL

生产中以下五个目标函数均为SECURITY DEFINER、Owner为postgres、`proacl IS NULL`：
- studio.apply_execution_control(text,jsonb)
- studio.persist_private_director_plan(...)
- studio.persist_private_submission_snapshot(...)
- studio.persist_private_work_revision(...)
- studio.private_work_rights_summary(...)

当前权限函数核验显示五个函数的anon/authenticated EXECUTE结果为true（继承默认PUBLIC执行权限），但anon/authenticated没有studio Schema USAGE，不能仅凭EXECUTE结果推断它们可通过PostgREST直接调用。mohen_app_runtime与mohen_gate_authority具有studio Schema USAGE，且对上述函数的EXECUTE检查为true，因此这些函数对已获Schema USAGE的服务角色形成实际可调用面。

**函数内部身份校验差异：**
- apply_execution_control：调用control.current_app_user_id()；要求可信Actor存在且public.users.status为active；读取目标delegation所属Project，并核验project.owner_user_id与Actor一致、Project为ACTIVE。该函数有数据库内Actor/Owner绑定逻辑。
- persist_private_director_plan：核验Project存在且ACTIVE、输入来源对象存在/部分项目关系；未发现从可信Session/数据库调用角色派生当前Actor并与Project Owner绑定的等价检查。
- persist_private_work_revision：核验Project ACTIVE、DirectorPlan属于同一Project、DirectorPlan当前G5、CAS和幂等；未发现函数内部可信调用者/Project Owner绑定。
- persist_private_submission_snapshot：核验精确Revision与Project、最新Revision、当前G5、原件状态和逐动作权利；`p_submitted_by`作为调用参数写入快照，未发现等价的数据库内调用者绑定。
- private_work_rights_summary：核验Revision/Project及原件权利，但函数本身未发现可信调用者/Owner绑定。

因此，不能把业务API层存在Session/Owner校验当作数据库函数本身也完成了Actor绑定；也不能把SECURITY DEFINER函数的存在当作安全调用链已经成立。

### 3.4 当前应用代码调用链与数据库函数的差异

- `apps/web/app/api/studio/director-plans/route.ts`：从服务端Session取用户；在项目委托分支核验受控Grant、项目材料和研究Snapshot，再调用createDirectorPlan。
- `apps/web/lib/studio-director.ts`：createDirectorPlan先按project_id、owner_user_id、ACTIVE状态及delegation_id查询绑定，随后通过普通SQL向`public.director_plans`写入；当前读取到的这条应用路径不是对studio.persist_private_director_plan的调用证据。
- `apps/web/app/api/studio/works/[id]/revisions/route.ts`：校验Session并调用commitWorkRevision；后者在应用层核验Plan/Work同Project与Owner、Revision CAS后，向`publication.work_revisions`写入。该路径不等同于调用studio.persist_private_work_revision。
- `apps/web/lib/formal-publication-chain.ts`：formalSubmit适配器明确调用studio.persist_private_submission_snapshot，并将submittedBy作为参数传入。该代码证明存在调用适配器，不单独证明本轮生产请求已实际触发。
- 本包没有取得完整Production Runtime连接身份、请求日志与函数调用回执；函数是否在当前部署中被哪些角色实际调用，须由WP-G7-05继续核验，不作推断。

## 4. 设计与工程差异

| 差异ID | 已证实现状 | 目标 | 定点整改依据 |
|---|---|---|---|
| G7-03-A | 五张目标表RLS均OFF；Policy虽存在但不生效 | 按B3逐表建立可验证行级边界；Owner/Project/动作范围明确 | 先按实际读写调用链划分表职责，再分别设计RLS与最小GRANT；不能直接批量ENABLE |
| G7-03-B | 三张核心Studio表的app_runtime ALL Policy为true | Runtime只能访问可信Actor拥有/有效Membership或Grant覆盖的Project与对象 | 替换宽泛true表达式；USING与WITH CHECK均覆盖Project/Owner/对象归属；负例验证跨Owner/跨Project |
| G7-03-C | execution_authority在execution_controls与events上有ALL true Policy | 机器执行角色只可在专属受控动作范围读写 | 与WP-G7-05的真实连接身份、角色继承和连接工厂核对后再确定最小策略；不得凭角色名授权 |
| G7-03-D | 五个SECURITY DEFINER函数proacl NULL，PUBLIC默认EXECUTE有效 | 仅经核实的最小数据库角色拥有必要EXECUTE；无PUBLIC/anon/authenticated宽泛执行入口 | 逐函数撤销PUBLIC默认执行并按实际调用路径授予最小角色；未证明调用者身份的函数须先补可信Actor/Project绑定 |
| G7-03-E | 部分函数只校验对象存在/Project ACTIVE/G5/权利，不校验DB调用者与Project Owner | 函数内部从可信上下文派生Actor，并绑定Project/Owner/Revision/动作；调用参数不能自报Actor | 优先复用现有可信DB Session/身份机制；不得把p_creator_id、p_submitted_by、p_operator_id或客户端ActorRef当作可信身份 |
| G7-03-F | 表级GRANT当前较窄，但Schema USAGE与函数EXECUTE共同形成受信函数入口 | 表直读、函数执行、Schema可见性三者分别最小化 | 逐角色/逐函数/逐表核验effective privileges，保留业务必须的服务端调用，避免误撤导致生产中断 |

### 4.1 KEEP

- KEEP现有DirectorPlan、WorkRevision/CAS、SubmissionSnapshot、G5与审核/发布分离的业务对象及唯一正文真源。
- KEEP现有studio.projects、delegations、publication.work_revisions与studio资格/发布封套的职责划分。
- KEEP apply_execution_control内部可信Actor、active Account及Owner/ACTIVE Project检查模式，作为数据库内主体绑定的可复用参考，不将其误认成其他函数已经具备同等保护。
- KEEP当前目标表无anon/authenticated直接表SELECT及无Schema USAGE的已观察事实；不为了“开启RLS”盲目新增浏览器直连权限。

### 4.2 ADAPT

1. 先由WP-G7-05确认实际运行连接、角色继承、DATABASE_URL/专用连接选择和调用者身份传递方式，再定最终GRANT名单。
2. 对五张表逐表形成RLS/Policy矩阵，区分普通Runtime、Execution Authority、Gate Authority、DB Owner和受控维护身份；Policy不能使用无范围的true替代Owner/Project条件。
3. 对目标SECURITY DEFINER函数逐项审查调用者、Project/Owner/Revision、输入Actor字段、search_path、函数Owner、动态SQL和执行权限；函数内部不能仅依赖上游API guard。
4. 对`persist_private_submission_snapshot`保留精确Revision/G5/rights检查，同时将提交主体绑定到可信服务端身份；不能仅记录调用方提供的submitted_by。
5. 对director_plan/work_revision持久化函数，若确认当前应用路径不再使用，应由专业责任方决定保留、收敛或停用的授权施工方案；MAB不自行删除或撤销。
6. 启用RLS前必须审查所有依赖函数和表Owner；若策略需要可信身份上下文，必须由数据库可信通道设置，不接受客户端任意SET的GUC作为身份凭证。

### 4.3 ADD

- 不新增能力ID、Mapping、身份库、权限服务、第二套Policy目录或平行安全规范。
- 如后续工程发现既有可信Session无法在DB侧验证，可由STC-00/DB专业方形成最小必要合同差异并单独申请工程授权；本包不预设新增列、表或Migration。

### 4.4 不准入

- 不允许仅以“RLS已开启”或“Policy已存在”作为安全PASS。
- 不允许把Policy的USING true / WITH CHECK true用于普通Runtime跨Project访问。
- 不允许将SECURITY DEFINER函数的PUBLIC默认EXECUTE作为业务授权。
- 不允许将API层guard、客户端传入的creator/operator/submitted_by、Account标签或Agent身份替代数据库可信Actor。
- 不允许在WP-G7-05运行身份核验前最终确定Runtime/Execution/Gate函数GRANT名单。
- 不允许本阶段修改生产RLS、GRANT、Policy、函数、Schema/Migration或生产数据。

## 5. 责任、依赖与验收

### 5.1 专业责任

- STC-00 / Security与DB权限专业责任：RLS、Policy、Schema USAGE、GRANT、SECURITY DEFINER、函数Owner与数据库可信身份边界。
- STC-03 / Studio专业责任：DirectorPlan、WorkRevision、SubmissionSnapshot的业务真源、Owner/Project/Revision关系及现有应用调用链。
- DB Owner：生产函数/策略现状、实际连接身份、迁移/变更来源和生产操作授权。
- WP-G7-05：实际Runtime身份、连接工厂、登录角色、角色继承、真实会话与函数调用身份的后续核验。
- MAB本包：设计与工程差异定位、整改依据、限制和验收判据；不代替STC专业签发或Owner工程授权。

### 5.2 跨工作包依赖

- WP-G7-01：继承Migration/Schema来源账本，不重复追溯。
- WP-G7-02：继承Principal/Account/角色/机器身份设计边界，不重开身份架构。
- WP-G7-05：在确定Runtime/Execution/Gate的最终函数EXECUTE与表GRANT名单前，必须先确认实际运行连接身份；不阻断本包形成条件化整改依据，也不阻断WP-G7-04/WP-G7-06。
- G1/G6：仅按Studio私有对象/Personal授权消费者边界交叉引用；不重开其工作包。

### 5.3 可验证验收标准

工程接手后至少应完成：
1. 五张目标表逐表记录RLS enabled/forced、Policy角色/命令/USING/WITH CHECK、表Owner和维护路径。
2. 对每张表逐角色核验Schema USAGE与SELECT/INSERT/UPDATE/DELETE/REFERENCES/TRIGGER/TRUNCATE权限。
3. 所有目标SECURITY DEFINER函数逐项记录Owner、search_path、proacl、PUBLIC/anon/authenticated/runtime/gate的有效EXECUTE和调用入口。
4. 普通Runtime仅能访问可信Session对应Owner/有效Membership或Grant覆盖的Project；跨Owner、跨Project、禁用账户、无映射、已撤权请求均拒绝。
5. Execution Authority仅能执行明确机器动作；不能读取/修改普通Studio业务对象或代替人类Actor。
6. Gate Authority只读其授权范围的精确Revision/资格对象；不能通过宽泛函数EXECUTE取得Studio写权限。
7. 函数内部Actor必须由可信DB身份派生；任何调用方自报creator/submitted_by/operator字段与真实Actor不一致均拒绝。
8. 通过真实生产角色/真实对象执行正向与负向验证，保留SQL原始结果、请求主体、对象/Revision、审计事件和终态回执；CI/Fixture/隔离测试不能代替生产运行证据。
9. RLS启用与GRANT调整须有逐表回退方案，确认PostgREST/服务端连接实际依赖后再实施；不得因修复权限破坏现有合法业务路径。

## 6. 独立反向复核

独立反向检查确认：
- 没有把Policy存在误判为RLS生效；五张目标表RLS均关闭。
- 没有把RLS关闭直接推断为匿名公开可读；anon/authenticated无Schema USAGE和目标表SELECT。
- 没有把app_runtime表权限缺失误判为无访问路径；SECURITY DEFINER函数仍可由具备studio Schema USAGE的服务角色执行。
- 没有把proacl NULL误写成无EXECUTE；has_function_privilege显示默认PUBLIC执行有效。
- 没有把PUBLIC EXECUTE结果误写成anon/authenticated可经PostgREST直接调用；其Schema USAGE当前为false。
- 没有把apply_execution_control的Actor/Owner校验推广到其他函数。
- 没有把函数定义存在等同实际生产请求调用；只对代码中已定位的适配器作有限陈述。
- 没有把应用层Owner校验当作数据库函数内部可信身份验证。
- 没有将WP-G7-05的Runtime身份未决扩大为G7-03全包HOLD；本包已形成条件化整改依据。
- 没有修改任何生产权限、数据库对象、代码或部署。

**最终状态：READY_WITH_LIMITATIONS。** 本阶段依据工作已闭环；真实Runtime身份、生产函数调用情况、RLS/GRANT/Policy修复和生产正反向验证属于后续STC工程施工/验收限制。当前没有需要Owner作出的产品决策；技术结论由本包按现有B3和专业合同给出。


## 7. B3 V1.69后续增量继承核对（2026-12-21）

本包原始审查基线为B3 V1.66；当前唯一B3已更新至V1.69。按B3尾部增量记录逐项核对：

1. **V1.67（Storage/备份/恢复）：** 更新既有§11.8.7.2，涉及Storage Bucket versioning/lifecycle、对象key/size与SHA、Storage Migration Ledger来源、WAL及备份恢复边界。该增量不改变本包五张Studio目标表和五个目标函数的RLS/GRANT/ACL事实；Storage对象与备份由WP-G7-04负责。该项不构成本包重开条件。
2. **V1.68（Runtime/Cloud Executor）：** 在既有§13.5、§13.6.1、§13.8补充Cloud Control独立身份、`control.production_runs`最小claim/hold/read权限、Producer/Private Worker/Gate身份隔离及只读`DATABASE_URL`边界。此增量与本包数据库权限/函数ACL方法论直接相关，但Cloud Control对象不在本包五张Studio目标表范围内。WP-G7-05已核实`control.production_runs` RLS enabled、仅GateSigner SELECT、没有合格最小写角色或受控claim/hold函数，父控制面仍通过通用`queryRows`/`DATABASE_URL`执行DML；因此V1.68新增设计缺口已由WP-G7-05明确承接，不能把本包五函数ACL核验误读为Cloud Control ACL已完成。
3. **V1.69（Vercel部署源包）：** 更新既有§13.8，增加CLI source package、`.gitignore/.vercelignore`、敏感目录allowlist/denylist与部署后完整文件树验收。该增量不改变数据库表RLS/GRANT或函数`proacl`事实；部署源包安全由WP-G7-06负责，保持独立HOLD。

**继承结论：** 本包原五张Studio表、五个SECURITY DEFINER函数及其调用者校验差异结论继续有效；B3 V1.68新增Cloud Control控制面缺口已由WP-G7-05提供对象级证据和责任承接。G7-03仍为`READY_WITH_LIMITATIONS`，不重开工作包、不执行生产权限修改、不将生产安全判为PASS。
