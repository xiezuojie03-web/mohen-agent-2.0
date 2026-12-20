# 墨痕2.0｜MAB第五步第二阶段 WP-G7-04｜Storage原件、对象映射与备份恢复定点审查报告

版本：V0.1｜日期：2026-12-20（UTC+8）
起始main HEAD：147869be0f0fa3686213ab61d8f3f6d63b04a84d
生产只读目标：Supabase项目mohen-cloud（ref fwrhxddcpkibsnmddcfl；ap-southeast-1；PostgreSQL 17.11）
能力/设计依赖：KNO-001、KNO-002、KNO-003；DLG-001/002/003阶段能力交接依赖；无新增能力ID或Mapping
B3：`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`，正文V1.67，Blob SHA `cfc4d6522b9bcce4012f9df58c412545b6de3fd0`
持久化合同：`specs/data-production/PERSISTENCE_BINDING_CONTRACT.md` V2.1

## 1. 准出结论

**WP-G7-04：READY_WITH_LIMITATIONS。**

本包完成Storage Bucket/对象目录、private_originals登记、AssetRevision引用、Storage RLS/Policy/GRANT、对象版本与生命周期、Migration来源、当前WAL归档状态、历史托管备份记录、本地备份脚本及数据库恢复演练的交叉审查，并形成可执行的后续工程验收与整改准入依据。

当前存在重大持久化限制：91条STORED_VERIFIED原件登记中，仅8条与云端Bucket对象按bucket/key匹配且metadata size一致，另83条没有对应Bucket对象；6条PENDING也均无Bucket对象。83条未匹配不等于永久丢失，但当前不能认定其云端可读或已具备可恢复备份。当前Bucket不启用对象版本控制，也无生命周期规则；历史数据库恢复演练不覆盖Storage字节，历史托管备份记录显示PITR关闭且无Restore Point。本次没有下载原件字节、重算SHA、执行上传/删除、运行恢复或修改任何生产配置。

本包MAB依据准出不代表Storage/备份生产能力PASS，也不代表STC施工已完成。

## 2. 范围与设计依据

### 2.1 本包范围

按G7范围核定报告，本包仅负责：
- 私有原件登记与Storage对象精确映射；
- Bucket private/public、允许MIME、文件大小限制、versioning/lifecycle；
- storage.objects与storage.buckets RLS、Policy、GRANT及服务端访问边界；
- private_originals、AssetRevision与Storage对象的关联完整性；
- 原件上传、回读、SHA/长度验证、失败补偿与恢复路径；
- 数据库备份、Storage对象字节备份、离线/异盘副本和恢复演练证据；
- 生产Migration Ledger与Bucket来源记录的交叉引用。

不重新审查WP-G7-01 Migration目录全量账本，不重做WP-G7-03一般Studio表RLS/GRANT审查，不重做G1知识/来源内容语义，也不把DLG阶段能力交接缺口扩成新的G7能力或Mapping。

### 2.2 既有能力与Mapping边界

- KNO-001：L0原件身份、私有原件、字节校验与来源登记。
- KNO-002：L1载体读取、ReadRun/ReadUnit、定位和恢复。
- KNO-003：L2材料理解、Evidence身份及G2交接。
- DLG-001/002/003分别对应D00/D01/D02阶段能力；沿用第四步领域01报告结论，不将其改写成KNO的别名或新增并列能力。
- G7只核验底层Storage、对象映射、备份/恢复和运行安全，不接管G1内容事实、来源质量或Evidence专业判断。

308项能力母集不新增ID、不新增Mapping。KNO-001/002/003的设计依据已在B3现有章节完整定义；本包新增的是生产对象映射、字节和备份恢复证据边界。

### 2.3 设计依据充分性

- B3 V1.67 §11.8.7.2：当前Storage Bucket、原件登记、Storage对象、权限、媒体读取路径和备份证据的唯一当前事实补充位置。
- B3 V1.66及其继承设计：原件私有存储、服务端读取、当前发布Revision/权利/hash守卫、缺失失败关闭和不暴露私有URL。
- PERSISTENCE_BINDING_CONTRACT V2.1 §5/§6.5：DB与对象存储不共享事务；必须遵循PENDING→上传不可变对象→服务端回读SHA/长度→STORED_VERIFIED；备份恢复必须覆盖数据库快照、对象清单/字节、Policy与权限版本；恢复后默认不开Gate或公众读取。
- P4_BACKUP_AND_RECOVERY_PLAN：本地pg_dump与原件目录一并备份；备份文件不入Git；恢复演练需在临时库核对行数和摘要。
- Owner 2026-12-09存储决策：原件暂时保留本地、不购买云端存储、不补传当时81个本地副本、当时云端3个对象保持原样。

**设计依据完整，不需新增平行规范。** 本次只在B3既有§11.8.7.2原位刷新当前事实，不改变原件、权利、来源或业务对象语义。

## 3. 生产真实证据

证据来自本次对mohen-cloud PostgreSQL 17.11的只读系统目录和聚合查询；没有读取Storage对象字节、原件正文、对象名称、Storage key、source_url或单条资产身份。

### 3.1 Bucket与对象目录

| 核验项 | 生产结果 |
|---|---|
| Bucket | mohen-private-originals，public=false |
| file_size_limit | 10,485,760 bytes（10MiB） |
| allowed_mime_types | application/pdf、text/plain、image/png、image/jpeg、image/webp、application/octet-stream |
| versioning_status | DISABLED |
| lifecycle_configuration | NULL |
| Storage对象 | 8个，metadata size合计2,802,011 bytes |
| is_versioned / archived_at | 8个均is_versioned=false，archived_at均为空 |
| 对象元数据 | 8个均有ETag；没有SHA-256 metadata key |
| 对象匹配 | 8/8按bucket/key匹配数据库登记，8/8 metadata size一致；无孤立对象 |

ETag不是SHA-256证明；对象metadata size一致也不能证明字节完整。本次没有执行GET或重新计算SHA/长度。

### 3.2 数据库登记与对象映射

| 对象 | 生产结果 |
|---|---:|
| studio.private_originals | 97 |
| STORED_VERIFIED | 91 |
| PENDING | 6 |
| verified记录匹配Storage对象 | 8 |
| verified记录无Storage对象匹配 | 83 |
| PENDING记录匹配Storage对象 | 0 |
| studio.asset_revisions | 138 |
| 有mohen-private-originals payload_storage_ref | 91 |
| 上述91条关联private_originals | 91 |
| 上述91条关联Storage对象 | 8 |

83条缺少Bucket对象匹配不等于永久丢失。可能存在本地原件、其他存储或历史备份，但本次没有当前本地目录/外部盘盘点证据，不能推断其位置。6条PENDING没有对象匹配，不得被标记为已验证。当前Published WorkRevision有一个display=allowed媒资引用缺少Bucket对象，按B3既有合同必须MEDIA_UNAVAILABLE并失败关闭。

### 3.3 Storage RLS、Policy与GRANT

- storage.buckets与storage.objects均RLS enabled，FORCE RLS=false，Policy数量均为0。
- anon/authenticated在storage.buckets和storage.objects上存在表级CRUD GRANT；但因RLS开启且无Policy，不获得任何行的可访问范围。
- service_role拥有目标Storage表完整CRUD权限，且rolbypassrls=true。
- mohen_app_runtime没有Storage表直接CRUD权限。
- Bucket public=false；浏览器不得直接访问私有Bucket。现有设计由服务端Storage helper使用服务端凭证访问，不得将凭证、私有对象路径或Storage URL暴露给客户端。

storage.objects RLS开启且0 Policy与“浏览器不直连、服务端受控代理”的既有设计一致；不得为了让浏览器直接读对象而新增宽泛Policy。service_role BYPASSRLS意味着服务端身份、请求资格、对象引用、权利与字节校验必须由服务端路径承担。

### 3.4 private_originals与服务端读取代码

- studio.private_originals RLS enabled；mohen_app_runtime有SELECT/INSERT及受限UPDATE。Owner Policy通过control.current_app_user_id与ACTIVE Project条件约束；studio.projects另有Owner RLS Policy。
- `packages/data-access/src/app-transaction.mjs`：事务内SET LOCAL ROLE mohen_app_runtime，设置可信session token，再通过control.current_app_user_id()取得Actor。
- `packages/data-access/src/private-original-repository.mjs`：reserve/finalize/getStored按可信Actor和原件状态执行；PENDING与STORED_VERIFIED状态分离。
- `packages/data-access/src/private-original-storage.mjs`：服务端MOHEN_PRIVATE_STORAGE_SERVICE_KEY；对象Key受UUID格式约束；上传x-upsert=false；上传后readVerified重新读取字节并校验SHA/长度；下载同样验证字节；失败关闭。
- `apps/web/app/api/works/media/[assetId]/route.ts`：先核当前WATCH合格发布引用、asset verified、display allowed、原件STORED_VERIFIED、asset/original SHA一致和图片MIME，再服务端readVerified；返回no-store；任何缺失或错误统一失败关闭。
- 本次只确认上述代码结构，不确认生产Vercel环境中服务端Key/本地Storage模式变量的实际值，不声称当前生产HTTP读取成功；这些运行环境证据由WP-G7-05/06核验。

### 3.5 Bucket Migration来源

main存在`supabase/migrations/20261116173500_mab_m5_dev_private_original_bucket.sql`，文件注释明确为M5开发环境Bucket，不代表生产发布。生产Migration Ledger共50条、最新20261209140000，该版本不在Ledger；但生产Bucket当前存在。

因此，不能把该Migration文件当作生产Bucket创建/变更来源证明。此项来源未决已在WP-G7-01 Migration来源核对范围内记录；WP-G7-04继承该结论，不重做Migration全账审计，不重放或补登记。

### 3.6 备份与恢复证据

**当前生产WAL归档只读事实：**
- archive_mode=on；
- wal_level=logical；
- archive_timeout=2min；
- pg_stat_archiver archived_count=1084、failed_count=0；
- last_archived_time=2026-12-20 14:06:15 UTC。

WAL归档统计不能证明PITR启用、归档保留周期、可用Restore Point或可完成灾难恢复。本次Supabase get_project只返回项目健康状态、区域和PostgreSQL版本，没有提供当前托管备份清单；当前托管Restore Point状态NOT_VERIFIED。

**历史托管备份证据（2026-12-09）：**
- Management API记录WALG enabled；
- PITR disabled；
- restore_points=0；
- daily_logical_backups=0；
- 结论为NO_MANAGED_RESTORE_POINT。
此为历史快照，不能直接替代2026-12-20当前托管备份状态。

**历史本地备份证据（2026-12-09）：**
- `scripts/local-backup.mjs`生成pg_dump custom快照1,485,573 bytes；
- 原件目录复制84份；
- 当时86条STORED_VERIFIED中84条字节一致、2条本地缺失；
- 快照默认位于与原件同盘的位置；脚本支持`--out`指定另一块盘，但历史回执没有证明使用异盘目标；
- 当前没有取得2026-12-20最新本地快照、外置盘Manifest或异地备份回执。

**历史数据库恢复演练（2026-12-09）：**
- `scripts/backup-restore-drill.mjs`将生产自管Schema和Migration Ledger导出并恢复到本机临时库；
- 125张自管表、1311列、589约束、95函数、251索引、160 Policy、49触发器、2视图及48条迁移账本记录均一致；
- 演练结果BACKUP_RESTORE_DRILL_PASS。
- 脚本明确排除Supabase托管Storage Schema和对象字节；不证明Storage原件可恢复、PITR可用或生产库可原地恢复。

## 4. KEEP / ADAPT / ADD / 不准入

### 4.1 KEEP

1. KEEP私有Bucket、public=false、10MiB限制与允许MIME白名单。
2. KEEP服务端Storage代理；不新增浏览器直接Storage读写Policy，不公开私有URL/Key。
3. KEEPprivate_originals的Owner/可信Session事务与PENDING→STORED_VERIFIED状态机。
4. KEEP上传不覆盖、服务端回读字节、SHA/长度校验、下载前后登记复核及失败关闭。
5. KEEP无自动删除生命周期规则；在Owner保留策略未变更前，不自动清理私有原件。
6. KEEP当前Bucket versioning DISABLED作为现状，不将“启用对象版本控制”擅自作为本阶段新设计要求；不可变对象、外部备份和恢复验证必须独立成立。

### 4.2 ADAPT

1. 对91条STORED_VERIFIED逐项形成受控对象清单：云端Bucket、可信本地原件目录、异盘备份、其他已验证位置、UNKNOWN/LOST。不得用数据库登记状态代替实际对象位置。
2. 对83条无Bucket匹配记录逐条追溯原件来源、Owner/Project、AssetRevision、SHA、字节数、权利和备份位置；先确认字节，再决定后续恢复/迁移；不批量上传、不批量改状态。
3. 对8个Bucket对象执行经授权的服务端GET、实际字节长度和SHA-256重算；ETag只作辅助元数据，不作为SHA证明。
4. 对6条PENDING逐项保留或进入经授权的失败补偿；只有实际上传并回读SHA/长度、数据库原子确认后才可转STORED_VERIFIED。
5. 将本地备份脚本输出目录明确指向独立物理介质；生成数据库dump与原件字节同一Snapshot Manifest；Manifest记录文件Key、字节数、SHA、来源、覆盖的数据库登记版本及缺失项。
6. 恢复演练必须同时还原数据库和Storage对象字节；还原后逐对象验证Key、长度、SHA、private_originals与AssetRevision引用，再验证Owner/权利/资格与服务端访问；恢复完成默认关闭公开消费，直到重新核验。
7. 对当前Published WorkRevision引用的缺失媒资维持MEDIA_UNAVAILABLE；只有同一Revision合法对象恢复并完成SHA/rights/资格验证后才可恢复展示。

### 4.3 ADD

- ADD一份当前Storage对象/原件/AssetRevision/备份覆盖的可审计Manifest及恢复演练回执；它是证据交付，不新增业务对象或第二原件目录。
- ADD备份/恢复准出项：数据库快照、对象字节、Policy/GRANT版本、角色依赖、恢复后默认关闭消费的检查项。
- 不新增Bucket、原件表、对象存储服务、备份平台或Mapping。

### 4.4 不准入

- 不准入将83条无Bucket匹配记录批量上传、批量回填或批量改为LOST/VERIFIED。
- 不准入删除6条PENDING或用空对象/占位文件替代原件。
- 不准入将Bucket设为public、给anon/authenticated增加Storage对象Policy、把service_role凭证放入客户端。
- 不准入以ETag、metadata size、数据库STORED_VERIFIED或asset_revision存在推断原件字节可用。
- 不准入把WAL归档活动、数据库dump或本机同盘快照称为完整灾难恢复能力。
- 不准入未经Owner/专业授权改变“不购买云端存储、原件暂留本地”的既有决策；本包不上传、不删除、不迁移、不恢复任何原件。

## 5. 责任、依赖与验收

### 5.1 专业责任

- STC-00 / Storage、Security与DB专业责任：Bucket配置、Storage RLS/Policy/GRANT、服务端凭证边界、备份/恢复安全门。
- STC-01 / M5原件与来源持久化责任：PrivateOriginal、AssetRevision、SHA/字节、D00/D01/D02来源链。
- DB/Storage Owner：生产对象清单、实际对象位置、备份策略、Bucket变更来源和恢复授权。
- WP-G7-05/06：实际Vercel Runtime、Storage服务端Key、LocalFS开关、连接身份和部署源包证据。
- MAB本包：设计/证据差异、恢复准入条件和验收标准；不代替STC施工、Owner生产操作授权或原件权利裁决。

### 5.2 依赖与交叉边界

- WP-G7-01：继承20261116173500 Migration文件不在生产Ledger、Bucket创建来源未证明的事实；不重开Migration全账。
- WP-G7-03：继承一般RLS/GRANT/函数ACL准出；本包仅核Storage表和private_originals相关权限，不重开已闭环目标表。
- WP-G7-05：确认生产Runtime实际选择Supabase Storage还是LocalFS、服务端Key与连接身份；本包不推断环境变量当前值。
- G1：继续拥有原件内容、来源、权利和Evidence语义；G7不接管。
- G5/WATCH：消费端必须重新核验PublishedPointer、Revision、资格、display rights、原件状态和字节Hash；当前缺失媒资保持不可用。

### 5.3 可验证验收标准

工程接手后至少完成：
1. 对91条STORED_VERIFIED逐项给出唯一可信字节位置与SHA/长度验证；无法找到字节的记录不得继续宣称可用。
2. 对8个当前Bucket对象逐项实际GET并重算SHA/长度；对83条缺失对象逐项追溯来源和可恢复位置；不得用metadata匹配替代。
3. 对6条PENDING逐项核验上传是否完成；无真实字节及服务端回读证明不得转STORED_VERIFIED。
4. 对Bucket versioning/lifecycle给出基于不可变对象与保留策略的专业结论；不得自动启用版本或生命周期删除。
5. 验证storage.objects/buckets RLS与Policy仍保持浏览器不可直连；anon/authenticated负例拒绝，服务端服务角色只由受控后端使用。
6. 验证Storage服务端Key不进入客户端Bundle、日志、公开API、Git或部署制品；实际环境变量由WP-G7-06核验。
7. 对数据库dump与全部受保护原件字节形成同一Manifest；备份至少落在独立物理介质，不得与唯一原件同盘。
8. 在隔离目标库与Storage目标中执行完整恢复演练，逐对象SHA/长度一致；验证private_originals、AssetRevision、Bucket对象和权限版本关联一致。
9. 恢复后默认关闭Gate/公众读取；只有重新验证Owner、Project、rights、资格和对象Hash后才开放。
10. 生产HTTP真实媒资读取：当前合法PublishedRevision/rights可读；缺对象、错误Hash、撤权、跨Revision、跨Owner、服务不可用均失败关闭；Cache-Control no-store；不暴露私有URL。
11. 生产操作必须有独立Owner/专业授权、变更前备份、回滚方案、操作回执和变更后回读；MAB本阶段不执行这些操作。

## 6. 独立反向复核

独立反向检查确认：
- 没有把83条未匹配对象认定为永久丢失；只判定为当前Bucket无对象匹配。
- 没有把8条key/size匹配认定为字节完整；没有读取字节或重算SHA。
- 没有把ETag当作SHA-256。
- 没有把6条PENDING当作已上传或已验证。
- 没有把private_originals/AssetRevision数据库记录当作Storage对象存在证明。
- 没有把Bucket private/public=false等同于服务端凭证安全；service_role BYPASSRLS与服务端Key仍需运行身份和部署证据。
- 没有把RLS enabled/0 Policy写成匿名可读；Storage对象表仍由RLS阻断浏览器角色，服务端角色另行受控。
- 没有把WAL归档统计当作PITR或Restore Point。
- 没有把12月9日自管Schema数据库恢复演练写成Storage对象恢复PASS。
- 没有把本机同盘备份写成异盘/异地备份。
- 没有把开发环境Bucket Migration文件写成生产已应用Migration。
- 没有改变Owner不购买云端存储的历史决策，也没有执行上传、删除、恢复或配置变更。

**最终状态：READY_WITH_LIMITATIONS。** MAB第二阶段Storage/备份设计依据与定点整改准入条件已闭环；83条原件对象映射、实际字节SHA、当前异盘备份、托管Restore Point、完整Storage恢复及生产HTTP证据仍保持限制。当前没有必须转交Owner的新产品决策；后续任何存储策略改变或生产原件操作必须另行取得明确授权。
