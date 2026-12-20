# 墨痕2.0｜MAB第五步第二阶段 G7｜数据库、权限、Runtime身份与部署安全范围核定及工作包分解报告

版本：V0.3｜日期：2026-12-21（UTC+8；G7六个工作包全部完成MAB审查）
范围核定起点main HEAD：5bed38d79dc6b70bb252794980d664cc4e0ea6cd
唯一分支：main
依据：PLAN V6.21 §4.2—§4.3；TASK_EXECUTION_PROTOCOL V0.8；CP-5 V2.1；308项能力最终处置策略表V0.2；第四步权限安全能力映射报告V1.0；CP-4 V0.2及其Migration/RLS/Runtime/Deployment只读增量报告；B3范围核定时正文V1.66；G7最终定点补充后B3正文V1.69。
范围：CP-5定义的G7共享工程对象——Migration账本、生产角色/成员关系、RLS/GRANT、Storage、Runtime身份、部署源包。六个工作包按这六类共享对象分解，不重开G1—G6，不把跨组接口能力重复计为新的能力ID。

## 1. G7范围与分母

G7核验**6个工作包**，主要能力引用集为**10项既有能力ID**：
- 身份/角色/跨面授权：GL-014、ADM-018、ADM-021、ADM-030、XWK-014、XWK-016。
- Studio私有持久化函数与权限：STD-C01、STD-C06、STD-C11、STD-D04。

其中XWK-014已在G6按Personal消费者授权重验计入；G7只核验平台身份/角色底座与运行授权，不重复G6 Personal消费端。其余9项为G7新增主责能力引用。STD四项均在308母集中，不新增能力ID或Mapping。

## 2. 六个工作包及顺序

| 工作包 | CP-5共享工程对象 | 主要能力引用 | 范围 |
|---|---|---|---|
| WP-G7-01 | Migration目录/生产账本/Schema来源 | STD-C01/C06/C11/D04（跨包依赖）；XWK-018（G6迁移接口） | main migration文件、生产ledger、七个重点M5 Migration、Personal迁移、Schema与权限效果来源归因 |
| WP-G7-02 | 生产角色/成员关系/身份映射 | GL-014、ADM-018、ADM-021、ADM-030、XWK-014、XWK-016 | LOGIN/NOLOGIN、角色继承、成员关系、Owner/Operator/Reviewer/Agent机器身份与多角色隔离 |
| WP-G7-03 | RLS/GRANT/Policy/SECURITY DEFINER函数ACL | STD-C01、STD-C06、STD-C11、STD-D04 | RLS开关、Policy生效、表GRANT、函数ACL、SECURITY DEFINER、Actor/Owner约束 |
| WP-G7-04 | Storage原件、对象映射、备份/恢复 | KNO-001/002/003（G1源端依赖，不转移能力归属） | 私有原件、Storage对象、校验/版本、孤立对象、备份/恢复证据 |
| WP-G7-05 | Runtime身份/数据库连接工厂/Cloud Executor | DLG-007/008/009、MOH-014（运行消费者依赖，不新增G7能力ID） | 连接URL选择、实际LOGIN、current_user/session_user、角色切换、环境变量与运行时证据 |
| WP-G7-06 | Vercel部署源包与敏感文件边界 | 共享部署工程对象，无新增能力ID | 实际READY部署文件树、.env/.secrets包含、忽略规则、环境变量敏感标记、部署来源与公开可达性证据 |

**合计：6个工作包。** 工作包1/3共享STD能力工程落点，但能力ID只计一次；XWK-014跨G6/G7按消费者端与平台身份底座拆分责任，不重复计入总能力母集。Storage/Runtime/部署包使用已有跨组能力作为依赖，不制造新的能力ID或Mapping。

## 3. 跨组责任边界

- G1持有Knowledge/World原件、Claim/Evidence和Studio源对象；G7只审Storage/DB/权限/备份，不接管内容事实或来源责任。
- G3持有WATCH会话行为及来源能力；G7只审WATCH生产Schema、Migration/RLS/GRANT，不重做G3业务设计。
- G4持有Global导航/入口；GL-014身份角色底座归G7，GL-013等已完成范围不重审。
- G5持有EXP Session/资格/失效链；G7只审底层身份/数据库连接/Schema，不重做G5资格结论。
- G6持有Personal目标端授权/Resume/数据权利；XWK-018三份Personal Migration来源、备份恢复由G7核验，不重做G6 Personal产品合同。
- XWK-014：G6核验Personal消费者逐次重验；G7核验平台Principal/Account/Role/Session来源和多角色隔离。
- DLG-007/008/009的执行语义仍由其原专业工作面负责；G7只核验运行身份、连接和部署环境，不把Runtime身份审查扩成全域Runtime重审。

## 4. 当前main与生产只读基线

### 4.1 Migration账本

当前main `supabase/migrations`有126个SQL文件（125个带14位版本前缀，另1个历史文件无时间戳）；生产`supabase_migrations.schema_migrations`有50条记录。按版本号精确匹配19条，main文件版本未在生产ledger中出现107项，生产ledger中无main同版本文件31项。该差异仅表示版本/来源未对齐，**不表示107个文件都应该执行**。

CP-4旧报告的84文件基线已被当前main的126文件取代；不得沿用旧分母，也不得把文件存在/ledger缺失自动解释为未执行或应补执行。

七个重点M5 Migration均未登记；其中多项生产对象存在但RLS/GRANT/函数ACL效果与原SQL不一致，七项来源类别继续UNRESOLVED_SOURCE。G6确认的三份Personal Migration同样不在生产ledger，但Personal/Identity表已存在；由WP-G7-01统一归因，不在G6重复施工。

### 4.2 角色与实际连接

生产存在mohen_app_runtime（NOLOGIN、NOBYPASSRLS）、mohen_m5_worker_login（LOGIN、NOINHERIT，成员为app_runtime）、mohen_m5_producer_login、mohen_gate_signer_m5_machine、mohen_d01_attestor_login、mohen_d00_authority_login、mohen_d00_gate_reader_login、mohen_runner_reader_v2等角色。mohen_gate_authority为NOLOGIN，当前角色成员关系中仅见postgres成员；mohen_gate_signer_m5_machine为LOGIN且NOBYPASSRLS，D01 attestor login属于其成员链。

当前pg_stat_activity聚合快照仅观察到authenticator/PostgREST、postgres管理连接、supabase_admin、pgbouncer等会话，未观察到mohen_*应用/机器登录会话。不能据角色定义或环境变量存在认定Vercel真实运行身份已验证。

### 4.3 RLS/GRANT/函数ACL

- 当前发现11张表RLS关闭：control 2、publication 4、studio 5；本次核验这些表没有直接授予anon/authenticated/mohen_app_runtime/mohen_private_worker/mohen_producer表权限。RLS关闭仍需核验SECURITY DEFINER函数和特权角色访问路径。
- public中另有11张表RLS开启但0条Policy，同时anon/authenticated具有SELECT表权限；RLS开启且无Policy默认拒绝行访问，不得将GRANT存在解释为数据可读，也不得把Policy文本存在解释为已生效。
- 当前SECURITY DEFINER函数清单35个；其中8个非Trigger函数proacl为NULL、anon/authenticated有效EXECUTE为true：publication.decide_editorial、publish_exact_revision、withdraw_publication；studio.apply_execution_control、persist_private_director_plan、persist_private_submission_snapshot、persist_private_work_revision、private_work_rights_summary。
- anon/authenticated对studio/publication Schema没有USAGE，因此不能仅凭函数EXECUTE推断其可通过PostgREST直接调用；mohen_app_runtime有studio/control/identity/personal/public USAGE但无publication USAGE；mohen_gate_authority有publication USAGE但为NOLOGIN。函数内部Actor/Owner校验与实际服务调用身份必须逐项审查。
- apply_execution_control内部调用control.current_app_user_id并检查Project Owner；其余若干私有持久化/出版函数存在调用方传入creator/operator/submitted_by字段而未发现同等数据库内调用者绑定的情况，必须独立反向复核，不能只看API层校验。

### 4.4 Storage与备份

- 私有Bucket `mohen-private-originals`为private；versioning_status=DISABLED；无lifecycle_configuration。
- studio.private_originals 97行，91行verified_at非空，97行有bucket/key；与storage.objects精确匹配仅8行，83行未匹配。
- studio.asset_revisions中91行存在payload_storage_ref，91行均可关联private_originals，但对应storage.objects精确匹配仍仅8行。
- storage.objects与storage.buckets均启用RLS、0条Policy。当前无可核验的生产备份/恢复演练证据；不能把本地PG/模拟备份或对象表记录当成可恢复备份。
- 83条不匹配不等于原件已丢失；需由对象字节/Hash/外部存储/备份来源逐项归因。

### 4.5 Runtime与Vercel

- Vercel项目级production环境变量101项；其中15项被Vercel元数据标记readable-secret。本轮未解密任何Secret。
- 通用Node PG路径`packages/data-access/src/node-pg-client.mjs`只读取DATABASE_URL；当前项目级production变量中DATABASE_URL、MOHEN_DATABASE_PASSWORD、MOHEN_DB_DRIVER、MOHEN_DATABASE_CA_CERT均不存在。MOHEN_PRIVATE_WORKER_DATABASE_URL、MOHEN_PRODUCER_DATABASE_URL、MOHEN_GATE_MACHINE_DATABASE_URL存在，但通用Node PG路径未见读取这三个专用URL。历史部署级环境快照不可由当前项目变量清单还原，实际运行身份继续NOT_VERIFIED。
- MOHEN_CLOUD_EXECUTION_ENABLED当前项目级变量不存在；不能据Cloud Executor URL/Credential存在认定Cloud Execution已启用。
- 最新READY生产部署commit为`7c301d1496083bfec0f6b0be48b0950047ce1bb1`；最新生产部署尝试状态CANCELED。最新READY部署与当前main HEAD不同；本轮未部署。

### 4.6 部署源包

最新READY生产部署文件树共6515个文件，工具仅返回500个（截断）。已返回路径中包含52个`.secrets/`文件和2个`.env`文件；`src/.secrets/tmp`目录另有321个未返回文件。本轮未读取任何文件内容，也未测试公网HTTP可达性，故不能声称凭据已公开或已泄露；但这些敏感路径已进入实际READY部署源文件树，构成明确的部署包隔离/排除风险，必须单独整改核验，不据此要求全局停发。

## 5. G7工作包准出规则

六个工作包按WP-G7-01至WP-G7-06依序执行。每包回溯B3/原Migration/308策略/第四步映射，核对当前main与生产真实证据，形成KEEP/ADAPT/ADD/不准入、专业责任、验收证据和独立反向复核；必要时只做B3原位定点补充，不修改生产。

生产Migration/RLS/GRANT/函数ACL/Storage/环境变量/部署源包的任何修改均不在本阶段授权范围。工作包设计审查准出不以STC实际整改完成为前提，但必须明确生产风险、证据缺口和后续整改准入。

## 6. 本次范围核定结论

**G7范围冻结为6个工作包，主要能力引用10项（9项G7独有，XWK-014跨G6/G7分责）。** 本节中的0/6为范围核定时的历史起点；最终执行状态以§8为准。六个共享工程对象范围完整覆盖CP-5 G7定义，不新增能力ID、Mapping或并行权威体系。


## 7. WP-G7-02执行状态更新（V0.2）

WP-G7-02覆盖GL-014、ADM-018、ADM-021、ADM-030、XWK-014、XWK-016，结论READY_WITH_LIMITATIONS；正式成果：tasks/results/MAB/MAB_第五步第二阶段WP-G7-02_生产PrincipalAccountProjectMembershipGovernanceGrant与机器身份定点审查报告_20261220_V0.1.md。发现Principal映射4/11、Project Owner映射31/35、Membership/Grant/AccessRequest/Event/Invite均0行；旧roles[]仍参与Session授权并存在Operator跨Owner旁路；Gate Reviewer Binding 56行中13行active但过期，Gate Service Credential 14行中1行未撤销但过期。G7累计2/6，下一包WP-G7-03。


## 8. G7六个工作包最终闭环状态（V0.3，2026-12-21）

| 工作包 | 共享工程对象 | 最终状态 | 正式成果 |
|---|---|---|---|
| WP-G7-01 | Migration目录/生产账本/Schema来源 | READY_WITH_LIMITATIONS | WP-G7-01 Migration目录账本与生产Schema来源对账报告 |
| WP-G7-02 | 生产Principal/Account/ProjectMembership/GovernanceGrant与机器身份 | READY_WITH_LIMITATIONS | WP-G7-02生产身份与角色映射定点审查报告 |
| WP-G7-03 | RLS/GRANT/Policy/SECURITY DEFINER函数ACL | READY_WITH_LIMITATIONS | WP-G7-03 RLS/GRANT/Policy与函数ACL定点审查报告 |
| WP-G7-04 | Storage原件、对象映射、备份/恢复 | READY_WITH_LIMITATIONS | WP-G7-04 Storage原件对象映射与备份恢复定点审查报告 |
| WP-G7-05 | Runtime身份/连接工厂/Cloud Executor | READY_WITH_LIMITATIONS | WP-G7-05 Runtime身份、连接工厂与Cloud Executor生产核验报告 |
| WP-G7-06 | Vercel部署源包与敏感文件边界 | READY_WITH_LIMITATIONS | WP-G7-06 Vercel部署源包与部署安全定点审查报告 |

**G7最终统计：6/6工作包完成；READY=0，READY_WITH_LIMITATIONS=6，HOLD=0。** 生产Migration来源、身份/权限、Storage/备份、Cloud Control最小权限、真实Runtime和Vercel部署源包安全限制继续保留；部署源包安全子状态HOLD不等于MAB工作包HOLD。第三阶段尚未开始，STC尚未接收或施工。

本次更新只校正范围报告的最终执行状态，不改变六份工作包报告的证据、结论、生产限制或授权边界。
