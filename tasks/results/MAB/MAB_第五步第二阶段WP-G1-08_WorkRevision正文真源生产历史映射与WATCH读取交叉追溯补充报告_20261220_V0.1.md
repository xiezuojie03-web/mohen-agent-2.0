# MAB第五步第二阶段｜WP-G1-08 WorkRevision正文真源、生产历史映射与WATCH读取交叉追溯补充报告

版本：V0.4｜日期：2026-12-20（UTC+8）
仓库/分支：xiezuojie03-web/mohen-agent-2.0 / main
核验基线HEAD：9372b806590190879ec0d1450eeea4c8bd2db95e
工作包：WP-G1-08｜STD-C09、STD-C13；STD-C11继承
原专业责任：STC-03；跨端集成/真实生产核验按STC-06既有责任体系接续
性质：继承既有报告后的定点追溯、设计依据补充、代码差异定位及整改依据编制；不实施代码、Schema、Migration、权限、生产数据或部署变更。

## 1. 本轮结论

**WP-G1-08当前状态：READY_WITH_LIMITATIONS（MAB第二阶段设计/工程整改依据已形成；STC施工与生产验证限制保留）。**

本轮继承2026-12-19既有审计，已于2026-12-20直接读取Supabase生产Schema、Migration Ledger及业务记录，并复核当前main代码和B3 V1.46；不重做全量Revision审计，不实施代码、Schema、Migration、权限、生产数据或部署变更。

结论分为四层：

1. **规范性设计已明确：** B3 V1.46 §3.3 S-04及§11.5.10 S-04明确 publication.work_revisions 是正式WorkRevision正文真源；studio.work_revisions仅是Studio资格/发布封套和关联层，旧content/beats只能作为历史封套快照，不得成为第二正文真源。
2. **当前代码差异已定位：** Studio正式资格准备会从Publication正文建立Studio封套并写入formal_revision_id；但WATCH发布列表及Admin已裁决列表仍从Studio封套读取content/title/beats，存在明确的正文读取职责偏差。
3. **2026-12-20生产只读核验确认历史双链仍未建立：** studio.work_revisions有5行、publication.work_revisions有26行；按revision_id及work_id+revision_id精确匹配均为0，formal_revision_id非空0。三条PublicationSnapshot均关联Studio封套Revision，而不是Publication正式Revision。
4. **本阶段依据准出成立：** 生产数据与代码差异已足以形成确定的整改目标和安全处理规则。5条无法精确映射的历史封套保持unbound并隔离，不弱匹配、不回填、不删除、不进入正式资格/发布/消费；WATCH/Admin正文读取归一、Snapshot/Pointer精确关联、历史GET/Restore、CAS/幂等及Migration差异均已定位到具体对象、代码/Schema落点、责任专业、禁止事项和验收判据。上述工程尚未实施及真实E2E未通过，属于MAB一次性交付后的STC施工/验证限制，不是MAB第二阶段未完成事项。

本报告不把“设计目标明确”包装成“工程已经符合”，也不把2026-12-19历史生产快照冒充2026-12-20实时数据。

## 2. 继承成果与权威依据

### 2.1 继承的既有成果

- WP-G1-08原报告：tasks/results/MAB/MAB_第五步第二阶段WP-G1-08_WorkRevision历史差异与Fork恢复共享对象定点整改依据报告_20261219_V1.0.md，Blob 87ad1a00。
- WP-G1-09认识工作面报告：tasks/results/MAB/MAB_第五步第二阶段WP-G1-09_认识工作面Claim证据解释比较共享对象定点整改依据报告_20261219_V1.0.md，Blob d0e4119a。
- WP-G1-10视觉叙事报告：tasks/results/MAB/MAB_第五步第二阶段WP-G1-10_视觉叙事与MediaSelection共享对象定点整改依据报告_20261219_V1.0.md，Blob de11660c。
- G2 ADM-005/ADM-007补充报告：tasks/results/MAB/MAB_第五步第二阶段WP-G1G2-02_G2剩余范围核对与ADM005_ADM007定点补充报告_20261219_V1.0.md，Blob ddb8bc0e。
- 2026-12-19 ST-08/ST-09生产数据与历史脚本来源核验报告，Blob fb8ca98e。
- 2026-12-19 Supabase生产Migration目录与账本全量对账报告，Blob ebac0827。
- 2026-12-19 七个重点M5 Migration生产差异定点归因报告，Blob 6f825301。

### 2.2 B3 V1.46与Migration职责演变

| 时间/文件 | 直接定义 | 当前效力 |
|---|---|---|
| 2026-10-28 / 202610280900_publication_work_revisions.sql | 建立publication.works及publication.work_revisions，正式正文存于publication.work_revisions.content | 正式Publication正文链的初始物理实现 |
| 2026-11-14 / 20261114150000_mab_m5_st07_work_revision.sql | 建立studio.work_revisions，包含content、beats、content_hash、source_and_rights_refs及私有持久化函数 | 历史ST-07私有修订实现；其正文职责后来被归位，不得单独当作当前规范 |
| 2026-11-23 / 20261123120000_mab_m5_st05_st07_project_and_body_authority.sql | 增加studio.work_revisions.formal_revision_id，外键关联publication.work_revisions；将Studio表注释为封套/关联层；旧content/beats明确为LEGACY ENVELOPE SNAPSHOT ONLY | 正文权威归位的关键Migration设计依据 |
| 2026-11-23 / 20261123130000_mab_m5_director_plan_formal_body_authority.sql | 对DirectorPlan正式正文真源作对称归位；work_revision分支继续解析Publication正文 | 证明正文权威归位是M5统一设计，而非单一注释变更 |

20261123120000对work_revision指纹的要求是：传入publication revision_id时直接读取publication.work_revisions；传入Studio封套ID时解析formal_revision_id；无法解析时返回NULL并失败关闭，不回退到studio.content/beats。

B3 §11.5.10 S-04还明确规定：旧Revision不可覆盖；恢复产生新的不可变Revision；Studio封套不得成为第二正文真源。

### 2.3 对象身份与字段职责

| 对象 | 身份/关键字段 | 本阶段应遵守的职责 |
|---|---|---|
| publication.works | work_id、project_id、owner_user_id | Work身份及Project绑定 |
| publication.work_revisions | revision_id、work_id、revision_no、title、description、content、status | 唯一正式正文及不可变Revision历史 |
| studio.work_revisions | revision_id、formal_revision_id、project_id、creator_id、qualification、source_and_rights_refs等 | Studio资格/发布封套；formal_revision_id精确指向Publication正文；旧content/beats不是正文真源 |
| studio.submission_snapshots | snapshot_id、work_id、revision_id、project_id、content_hash、artifact_revision | 精确Revision的投稿快照；Revision身份沿用Studio封套引用，正式正文指纹须可追溯到Publication正文 |
| publication.editorial_decisions | decision_id、work_id、revision_id、submission_snapshot_id、decision、operator_id、artifact_revision | 精确Revision的Reviewer/Editorial决定 |
| publication.publication_snapshots | publication_id、work_id、revision_id、project_id、decision_id、submission_snapshot_id、artifact_revision | 正式发布快照，关联精确Revision及审核/投稿记录 |
| publication.published_pointers | work_id、source_schema、revision_id或studio_revision_id、publication_id | 唯一当前发布指针；Studio链指向封套身份，不另建第二发布指针 |
| publication.withdrawals | withdrawal_id、publication_id、reason、idempotency_key | 撤回追加记录；撤回与指针移除按既有事务规则处理 |

对正式Studio Revision，目标关联应为同一精确revision_id可从Studio封套解析到publication.work_revisions；不得仅凭work_id相同、标题相同或revision_no相同建立映射。

## 3. 当前main代码与精确调用链

| 文件/API | Blob SHA | 当前事实及差异 |
|---|---|---|
| apps/web/lib/studio-director.ts | 9255fb5d | commitWorkRevision写入publication.work_revisions；保存director_source、h1Finding、plan、beats及可选media；不是studio正文写入 |
| apps/web/lib/studio-formal-qualification.ts | ea73ec13 | ensureStudioWorkQualification读取Publication正文；满足前置条件后创建studio.work_revisions封套，并设置formal_revision_id=revision_id；同时复制content/beats作为历史封套快照 |
| apps/web/lib/formal-publication-chain.ts | 4962b422 | getFormalRevision识别studio封套及formal_revision_id；formalSubmit/Decide/Publish/Withdraw使用既有ST-08/ST-09对象链 |
| supabase/migrations/20261123120000_mab_m5_st05_st07_project_and_body_authority.sql | 1673db8e | formal_revision_id外键、旧快照注释、artifact_revision_for从Publication正文计算 |
| apps/web/lib/publication-watch-sql.mjs | 898f6b86 | PUBLISHED_WORKS_SQL的Studio分支从studio.work_revisions读取title/content/beats；STUDIO_REVISION_WATCHABLE_SQL按studio_revision_id、PublicationSnapshot和G5检查资格 |
| apps/web/lib/watch-studio-content.ts | 94b9fe00 | WATCH转换函数直接消费传入的Studio content与beatsJson；不能据此证明正文来自Publication |
| apps/web/lib/publication.ts | 324e529f | listPublished对Studio行调用studioContentForWatch；listDecidedWorks读取studio.work_revisions的title/content；forkWorkRevision从publication.work_revisions读取源正文并生成新Publication Revision |
| apps/web/app/api/works/published/route.ts | 4c541466 | WATCH公开目录调用listWatchEligible |
| apps/web/app/api/studio/works/[id]/revisions/route.ts | 2d52f4f3 | 当前仅POST，没有GET历史列表处理器；POST要求plan_id等字段 |
| apps/web/app/api/studio/works/[id]/revisions/[rev]/route.ts | c79bc666 | 当前仅POST局部改稿，不提供历史Revision GET |
| apps/web/app/api/studio/works/[id]/restore/route.ts | 6e89f402 | Restore Route接受source_revision_id、expected_revision_no、operation_id，调用forkWorkRevision |
| apps/web/app/studio/StudioWorkbench.tsx | 68369dce | 继承报告已核实：历史读取请求没有GET处理器；恢复UI发送revision_id且按camelCase读取响应，与Route snake_case合同不一致 |

### 3.1 已证实的设计—工程差异

1. **WATCH正文读取偏离唯一正文真源。** Studio发布指针可精确定位封套，但PUBLISHED_WORKS_SQL的Studio分支直接从studio.work_revisions读取content/beats；这与20261123120000和B3要求的Publication唯一正文真源不一致。
2. **Admin已裁决列表也读取封套正文。** publication.ts的listDecidedWorks从studio.work_revisions读取title/content/revision_no。该列表必须以精确formal_revision_id读取Publication正文；无关联时显示NOT_CONNECTED/HOLD，不得用封套快照补齐。
3. **封套快照复制仍存在。** ensureStudioWorkQualification将Publication content及beats复制到studio.work_revisions旧字段。该复制字段必须严格作为历史封套快照，不得被WATCH、Admin正文比较或正式作品详情当作当前正文来源。
4. **Studio历史GET缺失。** 两个revisions Route均未提供所需历史列表GET；不得用前端Demo历史数组代替。
5. **Restore请求/响应字段不一致。** UI发送revision_id，Route要求source_revision_id；Route返回revision_id/revision_no，UI历史代码读取camelCase。该问题已有精确修复依据。
6. **Fork后封套关联必须按同一Revision身份完成。** forkWorkRevision写入新的publication.work_revisions；后续Studio资格准备必须为该精确revision_id建立/核验封套，并使formal_revision_id指向该正式正文。不得创建Studio私有正文Fork。

### 3.2 不应错误扩大为“所有ST-08/ST-09逻辑都必须改写”

ST-08/ST-09数据库函数以studio.work_revisions承载资格/投稿身份及部分封套元数据，并通过control.artifact_revision_for('work_revision', revision_id)取得正式正文指纹。此类身份/资格读取不等于允许将studio.content/beats作为正文真源。

后续专业施工须分别核验：
- revision_id与formal_revision_id的精确关联；
- SubmissionSnapshot的artifact_revision是否与Publication正文指纹一致；
- content_hash在封套/快照之间的具体语义，不得把封套哈希冒充正式正文哈希；
- rights/source refs作为资格封套元数据的合法边界；
- ReviewerDecision、PublicationSnapshot、PublishedPointer仍绑定同一精确Revision身份。

不因WATCH读取偏差而重建ST-08/ST-09状态机或另建发布服务。

## 4. 历史生产证据与Migration来源

### 4.1 2026-12-19生产只读快照（历史基线；当前状态以§10为准）

ST-08/ST-09生产数据专项报告记录：
- publication.work_revisions：26行；
- studio.work_revisions：5行；
- revision_id交集：0；
- work_id交集：0；
- studio.formal_revision_id非空：0；
- studio.submission_snapshots：5行；
- publication.editorial_decisions：5行，全部APPROVED；
- publication.publication_snapshots：3行，全部PUBLIC；
- publication.published_pointers：6行；
- 三条PUBLIC publication_snapshots均未关联published_pointers；
- 当时published_pointers中source_schema=studio为0、studio_revision_id非空为0、publication_id非空为0。

这证明2026-12-19审计时点尚无可验证的正式Studio封套—Publication正文关联实例。它不是2026-12-20实时查询，不能外推为当前数据库绝对状态。

### 4.2 Migration Ledger及脚本来源

2026-12-19生产Migration全量对账报告记录main 84个带版本号Migration、生产Ledger 50个登记版本、仅19个版本号匹配；20261114150000、20261114180000、20261114190000、20261123120000、20261123130000等均无生产同版本登记。

ST-08/ST-09历史生产数据与无隔离保护脚本fixture精确匹配；没有执行日志不能确认具体执行人/时间/环境。对象存在不等于正式Migration按原版本执行并登记。

禁止：
- 补登记Migration掩盖历史来源；
- 重跑Migration；
- 将历史脚本执行推断为真实UI流程；
- 将2026-12-19快照冒充当前实时数据；
- 按标题、Owner、Creator、时间或revision_no弱匹配回填formal_revision_id；
- 删除、覆盖、合并或重建现存Revision/快照/发布指针。

## 5. 定点整改依据

| 整改项 | 精确落点 | 整改目标 | 责任/依赖 |
|---|---|---|---|
| G1-08-A 正文读取归一 | publication-watch-sql.mjs、watch-studio-content.ts、publication.ts | WATCH与Admin正文读取只使用publication.work_revisions；Studio封套只提供资格/关联/权利元数据；封套缺失/不匹配失败关闭 | STC-03；消费时要求精确formal_revision_id；历史无法映射的封套保持隔离，不以映射旧数据作为MAB准出前置 |
| G1-08-B 封套身份关联 | studio-formal-qualification.ts、formal-publication-chain.ts、ST-07/正文权威Migration | 新建/新资格封套必须以同一精确revision_id关联Publication正文；formal_revision_id缺失时不进入正式资格/发布消费；旧unbound记录不猜测回填 | STC-03；新链按精确身份建立，旧历史行按隔离规则处置 |
| G1-08-C 历史读取 | revisions/route.ts、StudioWorkbench.tsx | 在现有Route提供受Owner/Project保护的GET历史读取；只从Publication正文读取；精确revision_id/revision_no及来源引用 | STC-03 |
| G1-08-D 语义比较 | publication.ts、StudioWorkbench.tsx | 比较两个同Work精确Revision；正文/Beat/Plan/Claim/Evidence/Media/rights/资格/投稿影响分别展示；无法证明显示UNKNOWN | STC-03；依赖WP-G1-09/10引用合同 |
| G1-08-E Fork/Restore | restore/route.ts、StudioWorkbench.tsx、forkWorkRevision | UI使用source_revision_id/expected_revision_no/operation_id；响应按revision_id/revision_no解析；新版本写Publication正文，旧版本不可变 | STC-03 |
| G1-08-F Fork后资格封套 | studio-formal-qualification.ts、formal-publication-chain.ts | 新Revision在资格/投稿前建立同身份Studio封套；formal_revision_id精确关联；不继承旧G5/投稿/Reviewer/Owner/发布状态 | STC-03；STC-06集成验证 |
| G1-08-G Admin/Watch消费 | publication.ts、publication-watch-sql.mjs、published/route.ts | Admin已裁决列表和WATCH都以Publication正文为唯一读取源；PublishedPointer仍唯一；资格、权利、撤回按原链逐请求复核 | STC-03；STC-05/06既有下游责任 |
| G1-08-H 生产历史映射 | 生产Migration Ledger、studio/publication历史数据、历史脚本与审计记录 | 先按精确身份核验；能够证明的才建立正式关联，无法证明的旧行保持unbound/隔离并排除正式资格/公开消费；不得弱匹配、回填或删除 | STC-03/06交接后只读核验；生产写入另行授权 |

## 6. 共享依赖与交叉影响

- WP-G1-09：ClaimRevision/Evidence选择结果可独立形成受控读取和U2记录；若正式作品需要引用这些对象，必须将精确ClaimRevision/Evidence refs绑定到同一WorkRevision，不能只把H1 finding字符串当作证据身份。
- WP-G1-10：MediaSelection必须绑定精确AssetRevision、Source refs、rights snapshot、Beat/slot及WorkRevision；在STC按精确Revision身份链完成施工和真实验证前，选择写入、历史回读和WATCH消费联动保持动作级HOLD；该动作限制不影响MAB依据准出。
- WP-G1G2-02 / ADM-007：两个比较对象必须是同一Work下的精确Publication Revision；Studio封套字段缺失时显示NOT_CONNECTED，不拼接第二正文。
- WP-G1G2-02 / STD-D07、ADM-008、DLG-009：SubmissionSnapshot、EditorialDecision、PublicationSnapshot、PublishedPointer和WATCH均沿用同一精确Revision身份；不得因封套与正文分离而建立第二指针/状态机。
- ADM-004：OwnerReleaseConfirmation仅为未来有效政策明确保留具体Owner决定时的条件性治理决定，不由WorkRevision封套、ReviewerDecision、Gate或Operator发布动作替代；当前无已识别触发政策，不构成WP-G1-08当前依赖或Owner HOLD。

## 7. 验证方法与验收判据

后续专业施工及真实环境验证至少需要：
1. 只读读取当前生产Migration Ledger、相关Schema/函数/权限及历史审计证据；记录时点和环境，不修改数据。
2. 对每条Studio封套读取revision_id、formal_revision_id、work_id、revision_no，并读取对应Publication正文；核验一对一、同Work、同版本、内容指纹和权利/来源引用一致。
3. 对unbound旧记录保留HOLD；不得通过题名/Owner/Creator等弱信息自动映射。
4. 对两个精确Revision执行只读比较，确认正文从Publication读取、封套只展示资格元数据。
5. Restore指定历史Revision，验证CAS/409、operation_id幂等重放、刷新回读、新Revision身份和旧Revision不变。
6. 验证新Revision资格封套关联、SubmissionSnapshot、ReviewerDecision、PublicationSnapshot及PublishedPointer均引用同一精确Revision；旧资格不继承。
7. WATCH按PublishedPointer读取Publication正文，逐请求核验G5、rights、purpose、consumer、scope和withdrawal；撤回后拒绝消费。
8. Admin已裁决列表从Publication正文读取；历史封套未关联时显示NOT_CONNECTED/HOLD。
9. 验证失败、缺失、权限拒绝、超时和不一致均失败关闭，不返回伪成功。

## 8. 本阶段准出与交接后限制

### 8.1 MAB第二阶段已完成的依据工作

本工作包的MAB必做内容已经形成：
1. 唯一正文真源、Studio资格封套职责及B3/Migration设计演变已明确；
2. 当前代码中的WATCH/Admin正文读取偏差、Studio历史GET缺失、Restore字段不一致、Fork后封套绑定要求均定位到具体文件/API/服务；
3. 生产历史数据现状已只读核验；无法精确映射的5条Studio封套明确采取unbound隔离，不进行弱匹配、回填、删除或伪造正式关联；
4. SubmissionSnapshot、EditorialDecision、PublicationSnapshot、PublishedPointer、Withdrawal的身份关系和现有断点已明确；
5. G1-08-A至G1-08-H已形成精确整改对象、目标、边界、责任/依赖、禁止事项、风险及验证/验收判据；
6. STC-03专业实施责任、STC-05相关权利/发布责任、STC-06集成与真实验收责任已按既有责任链区分；不创建MAB施工任务号。

### 8.2 交接后仍须实施/验证的限制

以下事项尚未在生产工程中完成，但不构成本工作包MAB依据缺口：
- WATCH/Admin切换为Publication唯一正文读取源；
- 历史GET、结构化差异、Fork/Restore、CAS/409、operation_id幂等和刷新回读实现；
- 新Revision的Studio封套精确关联，以及SubmissionSnapshot/ReviewerDecision/PublicationSnapshot/PublishedPointer同一Revision身份链修复；
- 5条unbound历史封套的隔离策略在实际代码/数据消费路径中落实；任何无法证明精确映射的旧记录继续隔离；
- Migration Ledger与Schema执行来源的STC接手后只读核对。不得重跑旧Migration、补登记掩盖历史、弱匹配回填或未经授权写入生产数据；如确需工程变更，只能依据核实后的实际Schema形成前向、可审计、可回退的迁移方案，并另行取得所需授权；
- WATCH资格、rights/purpose/consumer/scope、撤回拒绝消费以及Admin读取的真实正反向E2E。

上述事项在一次性交付后由STC-03/05/06按原专业责任和既有授权实施、集成、回归与验证。MAB不提前派工、不分批交付、不跟踪施工进度，也不以施工结果作为第二阶段准出条件。

### 8.3 仍然有效的动作级限制

在STC完成并通过真实验证前：
- 5条历史unbound封套不得用于正式资格、发布、历史恢复或公开消费；
- 对无法解析到Publication正式Revision的对象必须显示NOT_CONNECTED/HOLD并失败关闭；
- 依赖该身份链的Studio历史恢复/比较、MediaSelection写入、ADM-007比较、ADM-008发布/撤回闭环及WATCH精确消费继续受限；
- 不得宣称当前生产链已PASS，不得用本报告的MAB准出结论代替工程验收。

**工作包准出：READY_WITH_LIMITATIONS。** 本状态仅确认MAB设计与整改依据可交付，不代表代码、生产数据、Migration、部署或E2E已完成。

## 10. 2026-12-20生产只读复核补充

观察时点：2026-12-20 17:54（UTC+8）。Studio Revision 5条、Publication Revision 26条，按revision_id及work_id+revision_id精确匹配均为0；formal_revision_id非空0。SubmissionSnapshot 5条、EditorialDecision 5条、PublicationSnapshot 3条、Withdrawal 1条。三条PublicationSnapshot引用Studio封套Revision而非Publication正式Revision。六条PublishedPointer均精确对应Publication正式Revision，但均无publication_id/studio_revision_id，且无一条与三条Snapshot精确匹配。

生产Migration Ledger 50条，最新20261209140000；main存在20261123120000 Migration文件但Ledger无该版本登记；Schema已有formal_revision_id及validated外键，执行来源未闭合。当前main的WATCH/Admin读取仍存在Studio封套正文路径，Restore UI与Route字段不匹配。该段仅记录真实工程与生产现状，不构成MAB HOLD：迁移来源差异按§8.2交接后只读核对及前向迁移原则处理；5条历史封套保持unbound隔离，不弱匹配、不回填、不删除。
