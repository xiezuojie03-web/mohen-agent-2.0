# MAB第五步第一阶段｜Studio私有持久化函数权限与Gate资格阻断增量复核报告

日期：2026-12-19（UTC+8）
仓库：`xiezuojie03-web/mohen-agent-2.0`，分支`main`
审查基线：main HEAD `d9978682d6996400c12e082415d7f62eb9df77f0`（本报告写入前读取）
生产项目：Supabase `mohen-cloud`（project id `fwrhxddcpkibsnmddcfl`）
任务性质：承接StudioWorkbench共享对象复核，对私有DirectorPlan/WorkRevision持久化函数的实际执行权限、调用者边界、Gate资格读取及迁移账本进行只读增量核验。

## 1. 结论摘要

1. **两个私有持久化函数的生产执行权限超出main迁移所定义的最小范围。** `studio.persist_private_director_plan`与`studio.persist_private_work_revision`均为`SECURITY DEFINER`、Owner=`postgres`、生产`proacl=NULL`。PostgreSQL对ACL为NULL的函数采用默认EXECUTE PUBLIC权限。生产实际权限探针显示，`mohen_gate_signer_m5_machine`和`mohen_d01_attestor_login`两个机器登录角色都具有`studio` Schema USAGE及这两个函数的EXECUTE权限；两者均属于`mohen_gate_signer`角色成员。main迁移明确要求撤销PUBLIC及gate_signer等角色执行权、仅授予`mohen_app_runtime`，生产实际状态与该要求不一致。
2. 匿名、authenticated、service_role虽然函数层面的`has_function_privilege`为true，但三者没有`studio` Schema USAGE，不能据此认定其可直接调用函数。真正需要关注的是具备Schema USAGE的机器登录身份和内部角色。
3. 两个SECURITY DEFINER函数体均未把调用者Session/Actor绑定到目标Project Owner。DirectorPlan函数检查Project ACTIVE、部分上游对象存在和引用，但不验证调用者是否为Project Owner；WorkRevision函数检查Project ACTIVE、DirectorPlan同Project、G5当前PASS和CAS，但没有校验调用者Actor/Owner，`p_creator_id`只是传入字段。当前应用代码没有调用这两个函数，因此本报告不认定已有公开UI利用路径；但不应将其接入应用或开放给机器身份，直至执行权限与数据库内Actor/Owner边界完成专业整改。
4. **纠正此前关于artifact_revision_for映射的过时判断。** B3/KALC后续正式依据及main Migration `20261123130000_mab_m5_director_plan_formal_body_authority.sql`明确：`public.director_plans`是正式DirectorPlan正文权威，`studio.director_plans`是私有资格/引用封套。该Migration将`control.artifact_revision_for('director_plan')`映射到`public.director_plans`；当前生产函数也映射public，故“生产映射public与最新main设计不一致”的旧结论应撤销。当前真实阻断是：生产`public.director_plans` RLS开启但0条Policy；Gate Authority虽有SELECT GRANT，却无法通过RLS读取，抽样3个现存plan_id调用`artifact_revision_for`均返回NULL。
5. 生产对象关系仍未闭合：`public.director_plans` 21行、`studio.director_plans` 3行，plan_id交集0；`publication.work_revisions` 26行、`studio.work_revisions` 5行，revision_id交集0，studio表5行的formal_revision_id全部NULL。当前应用写public正文并在投稿资格路径另写studio封套，但生产现存样本尚不能证明两层对象已建立稳定关联。
6. 生产Migration ledger共50条，最新登记版本为`20261209140000`。`20261114120000`、`20261123120000`、`20261123130000`、`20261210150000`均未登记；但生产函数定义与部分未登记Migration内容相符。不得盲目重跑或补登记，必须由DB Owner追溯实际执行来源和Schema/ACL差异。
7. 第一阶段继续HOLD；第二阶段NOT_READY。本轮未修改应用代码、生产Schema、Migration、RLS、GRANT、生产数据、Runtime或部署。

## 2. 证据来源与当前源码定位

### 2.1 当前main源码

| 文件 | 当前Blob SHA | 关键事实 |
|---|---|---|
| `apps/web/lib/studio-formal-qualification.ts` | `ea73ec13506f85a076c0ed4a31bf7d6dfd8ec3bf` | `ensureStudioWorkQualification`读取public DirectorPlan，按同一plan_id创建studio封套，再调用artifact_revision_for与G5 |
| `apps/web/lib/studio-director.ts` | `9255fb5db8b26596b04df3bdd04be5a323684db3` | `createDirectorPlan`写public.director_plans；`commitWorkRevision`写publication.work_revisions |
| `apps/web/app/studio/StudioWorkbench.tsx` | `68369dce2026a6d193e994c1450b97eb5f8b9007` | Studio UI编辑/恢复请求与Route字段仍不一致；Live历史读取保持H-08 HOLD |
| `packages/data-access/src/node-pg-client.mjs` | `824a9f79e5cacf6825b015fd108c5337406281cd` | 通用Node PG池直接使用DATABASE_URL；本文件未统一执行SET LOCAL ROLE |
| `apps/web/app/api/studio/works/[id]/revisions/route.ts` | `2d52f4f321306aba0dc551bb84f5ecc8c5f84a31` | POST要求plan_id；缺少plan_id返回400 |
| `apps/web/app/api/studio/works/[id]/restore/route.ts` | `6e89f402b9bd97db463806a1b101b1938bffdd0a` | 只接受source_revision_id、expected_revision_no、operation_id |

### 2.2 关键Migration

- `supabase/migrations/20261114120000_mab_m5_director_plan.sql`，Blob SHA `a012162b537c806a440b27587eac65dddfdcd7df`：创建studio.director_plans与persist_private_director_plan；明确REVOKE PUBLIC/anon/authenticated/service_role/mohen_producer/mohen_gate_signer，并只向mohen_app_runtime授予EXECUTE；该版本的artifact_revision_for曾将director_plan映射到studio。
- `supabase/migrations/20261123130000_mab_m5_director_plan_formal_body_authority.sql`，Blob SHA `e9ed9b8c7bda25fb4ab29ff990426281d4c58a71`：依据KALC §19.1明确public.director_plans为正式正文权威、studio.director_plans为封套/引用层；将artifact_revision_for映射回public.director_plans，并REVOKE PUBLIC、仅向mohen_producer/mohen_gate_signer/mohen_app_runtime授予执行权。该后续Migration取代早期“director_plan指纹读取studio表”的映射口径。
- `supabase/migrations/20261123120000_mab_m5_st05_st07_project_and_body_authority.sql`，Blob SHA `1673db8ede4333e5990a5aab6ef9b857745baf5c`：与正式正文/Project绑定调整相关；其生产执行登记仍需与ledger逐项对账。

## 3. 生产函数权限探针

### 3.1 实际函数元数据

| 函数 | Owner | SECURITY DEFINER | 生产ACL |
|---|---|---|---|
| studio.persist_private_director_plan | postgres | true | NULL |
| studio.persist_private_work_revision | postgres | true | NULL |

ACL为NULL意味着采用函数默认EXECUTE PUBLIC权限；不能把NULL误读成“无人可执行”。

### 3.2 角色有效权限

| 角色 | studio Schema USAGE | 两个函数EXECUTE | 说明 |
|---|---:|---:|---|
| anon | 否 | 函数层为true | 缺Schema USAGE，不能直接调用 |
| authenticated | 否 | 函数层为true | 缺Schema USAGE，不能直接调用 |
| service_role | 否 | 函数层为true | 缺Schema USAGE，不能直接调用 |
| mohen_app_runtime | 是 | 是 | main迁移预期的唯一执行角色 |
| mohen_gate_signer_m5_machine | 是 | 是 | LOGIN；属于mohen_gate_signer；超出迁移预期 |
| mohen_d01_attestor_login | 是 | 是 | LOGIN；属于mohen_gate_signer；超出迁移预期 |
| mohen_gate_authority | 是 | 是 | NOLOGIN内部角色；不是普通应用登录身份 |
| mohen_m5_worker_login | 否（NOINHERIT） | 函数层为true | 虽为app_runtime成员，但不继承其Schema权限；需SET ROLE后才获得对应权限 |

角色成员关系核验显示：mohen_gate_signer_m5_machine与mohen_d01_attestor_login均为mohen_gate_signer成员；mohen_m5_worker_login为mohen_app_runtime成员且NOINHERIT。当前Vercel实际DATABASE_URL身份仍未直接观测。

### 3.3 函数内调用者边界不足

- `persist_private_director_plan`参数中没有Actor/Session/Owner身份；函数校验Project存在且ACTIVE、上游对象存在及部分来源关系，但没有验证调用者是该Project Owner，也没有将输入引用统一绑定到同一Owner/Project。
- `persist_private_work_revision`参数中没有Actor/Session；函数校验Project ACTIVE、DirectorPlan属于同一Project、DirectorPlan G5当前PASS、revision CAS及引用存在，但没有验证调用者Actor/Owner；`p_creator_id`是调用参数，未与当前认证主体绑定。
- 两函数均为postgres Owner的SECURITY DEFINER。只要调用身份具备Schema USAGE和EXECUTE，就由高权限函数执行内部写入；不能以调用方UI隐藏或普通Route guard代替数据库函数自身的Actor/Owner边界。

### 3.4 当前应用调用情况

当前main代码未发现Studio UI/API调用`persist_private_director_plan`或`persist_private_work_revision`的调用点。应用实际路径是：
- `createDirectorPlan`写public.director_plans；
- `commitWorkRevision`写publication.work_revisions；
- `ensureStudioWorkQualification`在投稿前读取public DirectorPlan，并直接INSERT studio.director_plans与studio.work_revisions封套；
- 资格链调用control.artifact_revision_for与G5服务。
因此，本报告确认的是数据库函数的有效权限暴露与潜在绕过边界，不宣称当前Studio UI已经调用这些函数。

## 4. DirectorPlan正文/封套与Gate读取

### 4.1 正式职责

按KALC §19.1及Migration `20261123130000`：
- `public.director_plans`：正式导演方案正文权威；
- `studio.director_plans`：资格、来源、依赖与发布封套；
- `control.artifact_revision_for('director_plan')`应读取public正式正文生成精确指纹。

### 4.2 生产事实

- public.director_plans：21行；RLS ON；0 Policy；Gate Authority有SELECT GRANT。
- studio.director_plans：3行；RLS OFF；存在2条Policy定义；Gate Authority无直接SELECT GRANT。
- 两表plan_id交集：0。
- 对最近3条public plan_id调用control.artifact_revision_for('director_plan', plan_id)，返回均为NULL。
- 当前生产artifact_revision_for函数映射public.director_plans，与后续正式Migration映射一致；NULL由Gate Authority作为函数Owner无法穿过public.director_plans的RLS ON/0 Policy读取导致。GRANT本身不等于RLS允许读取。

### 4.3 WorkRevision封套事实

- publication.work_revisions：26行；
- studio.work_revisions：5行；
- revision_id交集：0；
- studio.work_revisions.formal_revision_id非空：0/5；
- 当前应用正文写入publication.work_revisions，Studio资格路径再尝试创建studio封套；生产样本尚无可识别的一对一正式封套关系。

## 5. 仍存在的Studio前后端契约断点

本次回读确认以下问题仍在当前main：
1. StudioWorkbench `saveNewRevision`发送`{body_text}`；Route要求`plan_id`，会返回`plan_id_required`。
2. StudioWorkbench `restoreRevision`发送`{revision_id}`；Route只接受`source_revision_id`、`expected_revision_no`、`operation_id`。
3. revisions Route当前只有POST，没有Live GET；StudioWorkbench在非Demo模式明确把修订历史/恢复保持H-08 HOLD。
4. 以上不授权当前修复；需要在STC-06原任务体系中，由Studio专业Owner明确唯一Revision/Envelope合同后再施工。

## 6. Migration ledger与生产漂移

生产`supabase_migrations.schema_migrations`共50条记录，最新版本`20261209140000`。下列版本未登记：
- 20261114120000
- 20261123120000
- 20261123130000
- 20261210150000

但生产中可观察到相关函数/Schema对象存在，且artifact_revision_for函数体与后续20261123130000正式正文映射相符。该组合说明生产Schema/函数/ACL与Migration ledger不是一条可直接重放的完整历史。禁止盲目重跑、补登记或回滚；由DB Owner追溯实际SQL执行来源、执行时间、函数ACL、RLS/Policy和表GRANT后，形成差异与回退方案。

## 7. 责任、限制与Owner/专业待决

| 事项 | 责任方 | 当前判断 |
|---|---|---|
| 两个SECURITY DEFINER函数的EXECUTE最小权限 | DB/Security Owner | HOLD：生产ACL NULL，机器Gate/Attestor登录角色可执行；需核实并收敛到批准角色 |
| 函数内部Actor/Owner/Project边界 | DB/Security + Studio/M5 Owner | HOLD：函数自身未绑定调用者身份；接入前必须补齐 |
| public.director_plans Gate Authority可读策略 | Security/DB + Gate Owner | HOLD：RLS ON/0 Policy导致artifact_revision_for返回NULL；不能只靠SELECT GRANT |
| 正文与Studio封套关系 | Studio/M5专业Owner | 规范职责已有依据；生产21+3行零交集，需补稳定映射与生命周期证据 |
| WorkRevision正文与封套 | Studio/M5/DB Owner | 26+5行零交集，5条formal_revision_id均NULL |
| Migration执行来源与ledger修复 | DB Owner | HOLD：4个版本未登记，Schema/function部分效果已存在 |
| Vercel DATABASE_URL实际登录角色 | Runtime/DB Owner | NOT_VERIFIED；不得由Supabase MCP postgres会话推定 |

**禁止动作：** 本报告不授权REVOKE/GRANT、RLS/Policy、Migration、生产数据回填、函数接线、Runtime或部署修改。任何整改必须先有专业设计、最小权限方案、隔离验证、回退和独立验收，并纳入STC-06原任务管理。

## 8. 对第一阶段/第二阶段的影响

- 第一阶段独立验收继续HOLD；第二阶段NOT_READY。
- StudioWorkbench 32项能力不能因共享UI、API或函数存在而视为完成；Studio正式资格、Revision封套、Gate可读性及生产身份仍有阻断。
- 本次新发现的函数执行权限范围问题增加一个安全专业HOLD；不改变唯一308项策略总表中的能力状态，不改变A/B/C分类，不启动第二阶段实际施工。
- MAB第五步仍服务STC-06；所有实际施工必须回归STC-06既有任务管理与STC-01—05原专业责任方，不建立平行施工队列。

**本报告为只读增量复核与安全边界补充，不是第一阶段最终验收或第二阶段施工授权。**
