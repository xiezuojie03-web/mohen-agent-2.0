# 墨痕2.0｜MAB第五步第二阶段 WP-G7-01｜Migration目录、生产账本与Schema来源对账报告

版本：V0.1｜日期：2026-12-20（UTC+8）
起始main HEAD：5bed38d79dc6b70bb252794980d664cc4e0ea6cd
范围：CP-5 G7的Migration账本/生产Schema来源共享工程对象。
能力引用：STD-C01、STD-C06、STD-C11、STD-D04（Studio私有持久化/权限接口）；XWK-018（G6 Personal迁移来源交叉依赖）。不新增能力ID或Mapping。

## 1. 准出结论

**WP-G7-01：READY_WITH_LIMITATIONS。** 已重新核对当前main迁移目录、生产Migration ledger、七个重点M5 Migration原文/Blob SHA/生产效果，以及G6三份Personal Migration；形成明确的版本分母、来源未决项、效果差异、专业责任、KEEP/ADAPT/ADD及不准入和独立反向复核。

**Migration来源归因仍有HOLD：** 七个重点M5版本全部未登记，且生产对象/权限效果存在不一致；不能证明由原Migration执行，也不能证明由等效SQL执行。Personal三份迁移同样未登记，但对应表已存在。任何补登记、重跑、回滚或生产修复均不在授权范围。

## 2. 当前main与生产ledger全量分母

| 对象 | 当前数量 | 说明 |
|---|---:|---|
| main supabase/migrations SQL文件 | 126 | 125个有14位版本前缀，另1个历史文件无时间戳 |
| production supabase_migrations.schema_migrations | 50 | 当前只读ledger |
| 精确版本匹配 | 19 | 仅版本号匹配，不证明执行内容/顺序/结果完全一致 |
| main文件版本未在ledger中出现 | 107 | 包含1个无时间戳历史文件；不能解释为全部应执行 |
| ledger版本在main无同版本文件 | 31 | 需追溯历史执行源/重命名/归档 |
| 七个重点M5 Migration | 7/7未登记 | 来源继续UNRESOLVED_SOURCE |
| G6 Personal Migration | 3/3未登记 | 对应Personal/Identity Schema与表已存在 |

当前main迁移文件数从CP-4 V0.2所记录的84份增加到126份；因此旧84/50/19/31/65快照不能作为当前分母。当前精确对账为126/50/19/107/31。文件版本不在ledger不等于可以自动补执行；ledger有版本不等于当前main必须保留同名SQL。

## 3. 七个重点M5 Migration逐项归因

| Migration版本 | main Blob SHA | 生产只读结果 | 当前归因 |
|---|---|---|---|
| 20261114120000_mab_m5_director_plan.sql | a012162b537c806a440b27587eac65dddfdcd7df | studio.director_plans存在，RLS OFF，2条Policy不生效；当前app_runtime/Gate Authority无该表直接CRUD；persist_private_director_plan为postgres Owner、SECURITY DEFINER、ACL NULL | NOT_REGISTERED + EFFECT_DRIFT + SOURCE_UNRESOLVED |
| 20261114150000_mab_m5_st07_work_revision.sql | d269d95fe441d4c9652ad3a3b9ed3aaf59013540 | studio.work_revisions存在，RLS OFF，2条Policy不生效；app_runtime无直接CRUD；Gate Authority SELECT效果存在，但来源不能归因；persist_private_work_revision ACL NULL | NOT_REGISTERED + EFFECT_DRIFT + SOURCE_UNRESOLVED |
| 20261114180000_mab_m5_st08_submission_snapshot.sql | 18bb2477bb0290c96b8940bf63455508d1328aea | studio.submission_snapshots存在，RLS OFF，2条Policy不生效；app_runtime/Gate Authority无直接表权限 | NOT_REGISTERED + EFFECT_DRIFT + SOURCE_UNRESOLVED |
| 20261114190000_mab_m5_st09_editorial_publish_withdraw.sql | 713820ed6b845d60d668ac2adc359c397f4ce8df | publication三张表存在，RLS OFF，Policy不生效；app_runtime/editorial_operator无直接SELECT；publication三个操作函数ACL为默认PUBLIC EXECUTE | NOT_REGISTERED + EFFECT_DRIFT + SOURCE_UNRESOLVED |
| 20261123120000_mab_m5_st05_st07_project_and_body_authority.sql | 1673db8ede4333e5990a5ab6ef9b857745baf5c | Gate Authority对publication.work_revisions SELECT存在；public/studio对象配对关系不完整：DirectorPlan 21/3行交集0，WorkRevision 26/5行交集0，studio formal_revision_id 0/5 | NOT_REGISTERED + PARTIAL_EFFECT_WITH_RELATION_GAP + SOURCE_UNRESOLVED |
| 20261123130000_mab_m5_director_plan_formal_body_authority.sql | e9ed9b8c7bda25fb4ab29ff990426281d4c58a71 | Gate Authority对public.director_plans与control.artifact_content_columns SELECT存在；public.director_plans RLS ON/0 Policy，artifact_revision_for抽样返回NULL | NOT_REGISTERED + PARTIAL_EFFECT_WITH_RLS_BLOCK + SOURCE_UNRESOLVED |
| 20261210150000_grant_gate_authority_studio_work_revision_read.sql | 270eefd38c16a223c737ea344605a6c603e5a99e | Gate Authority对studio.work_revisions SELECT及Studio USAGE效果存在，与目标相符，但无法确认来源 | NOT_REGISTERED + MATCHING_EFFECT_SOURCE_UNRESOLVED |

七个版本的main原文、预期效果和生产对照均沿用CP-4七Migration定点归因报告的原始SHA/逐项结论；本次重新确认当前main仍保留上述Blob内容，生产ledger仍无七个版本。没有重跑原Migration，也没有把旧报告的来源未决升级为已执行。

## 4. G6 Personal三份Migration交叉归因

以下main文件均存在，但生产ledger未见对应版本；生产personal/identity表已经存在且有数据：
- 20261208120000_personal_01_identity_principal_mapping.sql
- 20261208121000_personal_02_grant_and_audit.sql
- 20261208122000_personal_03_personal_objects.sql

G6已确认Personal/Identity共19张生产表均启用RLS，Grant表默认DENY；这些表的存在不证明三份Migration按原文执行。G7只负责迁移来源/Schema/权限/备份核验，不重做G6 Personal产品设计，不修改生产。

## 5. 设计/工程处置

### KEEP
- 生产ledger只作为已记录Migration版本的事实源；main文件只作为当前仓库声明的迁移源；两者必须分开呈现。
- 七个重点M5 Migration逐项保留原Blob SHA、预期设计效果、生产效果和UNRESOLVED_SOURCE状态。
- G6 Personal三份迁移来源与G6产品设计分开；XWK-018的产品真源分离不替代DB迁移来源归因。
- RLS、Policy、GRANT、函数ACL和对象行数是不同证据维度，不互相替代。

### ADAPT
- 建立逐版本Migration provenance记录：main路径/Blob SHA、ledger版本、执行来源证据、执行人/角色、部署/审计记录、对象效果、差异和回退依据。
- 对107个file-only与31个ledger-only项按来源类别分层归因；先辨别历史归档、等效SQL、改名、未执行、生产漂移，不直接重跑。
- 对七个重点M5 Migration和三份Personal Migration由DB Owner查阅可验证部署记录、数据库审计、变更单、执行身份和对象效果；无法证实则持续UNRESOLVED_SOURCE。
- 对象/权限/函数效果由WP-G7-02/03继续核验，避免在本包重复。

### ADD
- 本包不新增Migration文件、能力ID、Mapping或第二Migration ledger。

### 不准入
- 补登记、重跑、回滚、手工补做DDL/DML、重建Policy、GRANT/REVOKE或函数替换；
- 以表/函数/Policy存在推断Migration已执行；
- 以ledger缺少版本推断生产对象不存在；
- 将107个file-only项视为107项待执行任务；
- 把七个重点M5 Migration拆成七次STC施工批次；
- 读取/复制/解密生产Secret或修改部署配置。

## 6. 专业责任、验收标准与独立反向复核

- DB Owner：Migration执行来源、生产ledger、Schema变更历史与数据库审计。
- Studio/STC-03：DirectorPlan/WorkRevision/SubmissionSnapshot的业务真源与原始设计语义。
- G7-02/03：角色/成员关系、RLS/GRANT/Policy/函数ACL与运行身份。
- G6：Personal对象与授权产品合同；G7不得改变G6产品设计。

验收至少要求：
1. 每个版本有唯一main路径/Blob SHA和production ledger状态；
2. 执行来源有部署/审计/执行角色证据，不以对象存在代替；
3. file-only、ledger-only、版本匹配、等效SQL、历史归档和来源未决分别分类；
4. 关键表RLS开关、Policy实际生效、表GRANT、函数ACL、对象配对关系逐项对应；
5. 任何生产补登记/重跑/回滚前有DB Owner专项授权、隔离验证、回退计划；
6. 不以本包设计准出表述为Migration已完成或生产安全PASS。

反向复核确认：未把126/50差异直接当作待执行列表；未把19个版本匹配解释为完整执行；未把31个ledger-only解释为无效历史；未把七个M5 Migration或三份Personal Migration的对象存在解释为已按原文执行；未补登记、重跑或修改生产。

**最终状态：READY_WITH_LIMITATIONS。** 当前Migration分母、重点版本、生产差异和责任边界已明确；七个重点M5 Migration及三份Personal Migration来源继续UNRESOLVED_SOURCE。该来源限制进入后续G7-02/03交叉核验，不阻断G7其他工作包继续。

本包未执行Migration/DDL/DML/GRANT/REVOKE/RLS/函数替换/生产数据回填；未读取Secret；未修改生产或部署；未启动第三阶段或STC交接。
