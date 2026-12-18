# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百四十九批 STD-C13 历史版本恢复施工准入核验报告

> 日期：2026-12-18（UTC+8）｜仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`  
> 本报告只记录新证据触发的定点重开，不表示历史恢复已实现或Live E2E已通过。

## 一、任务与基线

- 唯一施工依据：PLAN V5.14 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5。
- 起始main HEAD：`d98f24df6212f4507b90e6b3d9229283f6ccbe9c`。
- 能力：`STD-C13｜历史版本恢复`；原始策略表上一项STD-C09已完成，本项第149批；下一项`STD-D08｜交付后继续研究`。
- 计数：168/308 → 169/308。
- 原始策略结论：`INHERIT_READY_NO_DESIGN_REPEAT`。本批发现新证据表明该结论把publication旧链恢复误认为M5私有WorkRevision恢复，因此按变更控制定点重开；不重复补充B3设计。

## 二、设计依据继承

- B3 V1.42：B3-CL-STUDIO-001、B3-CL-ACC-001；§11.5.11.1—§11.5.11.7、§13.6；AGENT_CONTRACT、AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT、API_TOOL_CONTRACT §10.4、DATA_CONTRACT、SECURITY_ACCESS_CONTRACT §12、PERSISTENCE_BINDING_CONTRACT、KALC。
- B3恢复语义：精确指定历史Revision，恢复必须形成新的不可变修订，不静默覆盖当前或历史Revision；操作绑定当前Work/Project/Owner，执行CAS、幂等和可回读回执。
- 原始策略表STD-C13记录设计依据完整、FE/BE/DATA已实现、E2E未验证，并要求继承现有M5 fork/restore，不新增恢复系统。本批仅因发现“实现证据落在旧publication表而非M5私有WorkRevision”这一新证据而重开。

## 三、新证据与真实边界

### 3.1 现有恢复测试实际落点

- `tests/unit/mab-m5-fork-restore.test.ts` Blob `9de2e4fced90339a16d269a0112ddfd199efbd84`直接导入`forkWorkRevision`自`apps/web/lib/publication.ts`，并断言SQL插入`publication.work_revisions`；覆盖精确source revision、CAS、operation ID幂等和fork_source，但不是`studio.work_revisions`私有表恢复。
- `apps/web/lib/studio-director.ts` Blob `9255fb5db8b26596b04df3bdd04be5a323684db3`的`reviseBeat/reorderBeats`读取和写入`publication.work_revisions`；`tests/unit/mab-m5-revision-cas.test.ts` Blob `be511ef1cb2f9303da08d6ea862eccfdafdaa255`测试的也是这条旧表路径。
- `apps/web/app/api/studio/works/[id]/restore/route.ts` Blob `6e89f402c2b4b9426f5c1a8c6a0e4a4df7bd1d11`调用`publication.forkWorkRevision`，故其source_revision_id/expected_revision_no/operation_id能力不能证明M5私有WorkRevision恢复已实现。

### 3.2 M5私有WorkRevision真实实现

- `supabase/migrations/20261114150000_mab_m5_st07_work_revision.sql` Blob `d269d95fe441d4c9652ad3a3b9ed3aaf59013540`定义`studio.work_revisions`和唯一函数`studio.persist_private_work_revision`。
- 该函数具备：Project ACTIVE校验、DirectorPlan绑定、G5 current PASS校验、expected_revision_no CAS、content_hash、revision_id advisory lock幂等、不可变新Revision插入和artifact_revision回执。
- 但该迁移中没有`fork_private_work_revision`或restore函数，也没有专门的`restore_from_revision_id/source_revision_id`关系；payload仅记录schema、qualification、method、original_ids、content_hash、depends_on_director_plan和expected_revision_no。
- 因此当前M5私有层具备“创建新Revision”的基础，不等于具备“从指定历史Revision恢复为新Revision”的完整能力。

### 3.3 E2E证据边界

- `tests/e2e/mab-m5-private-revisions.spec.ts` Blob `6ee3f124b791b4e71edda5d859c21fd30ea9e0e2`带有`MOHEN_E2E_ISOLATED`环境条件skip；其restore请求进入现有`/api/studio/works/:id/restore`路径，该Route调用publication.forkWorkRevision，不能作为studio.work_revisions私有恢复证据。
- 未取得隔离环境真实写入`studio.work_revisions`、从指定历史Revision创建新fork、回读restore来源、并发CAS、幂等重放及G5重验的执行回执；E2E继续NOT_VERIFIED。
- Studio Live修订历史/恢复仍受H-08专业HOLD约束，Demo或旧publication表测试不得解除。

## 四、定点施工准入

**新证据触发B线定点重开：补齐M5私有WorkRevision历史fork/restore，不重复设计，不新建恢复系统。**

1. 在`studio.work_revisions`中读取指定source_revision_id，校验该Revision属于同一work_id、project_id和Owner；拒绝跨Work/Project/Owner及不在历史链上的来源。
2. 基于历史Revision复制content、beats、source_and_rights_refs及合法依赖，创建新的revision_id和revision_no；旧Revision保持不变。
3. 在现有payload/回执中持久化restore_from_revision_id、source revision hash、operation/idempotency identity和恢复时间；不新增表/列。
4. 使用现有`studio.persist_private_work_revision`CAS/幂等底座，或在其上增加私有fork wrapper；expected_revision_no必须等于当前最高版本，冲突不得报告成功。
5. 新Revision的qualification重置为UNASSESSED、publication_status保持draft；必须重新验证当前DirectorPlan G5、Source/SourceVersion权利、依赖和Project状态，不继承历史PASS。
6. Studio UI恢复请求与服务端契约统一，回执包含source_revision_id/new_revision_id/new_revision_no/current revision和下一合法动作；刷新后可回读。
7. 保留旧publication.forkWorkRevision作为既有旧链能力，但不将其测试或数据作为M5私有恢复完成证据。

## 五、不准入与限制

- 不重复补充B3设计，不新建独立恢复系统、表、Schema、Migration、RLS或GRANT。
- 不原地覆盖旧Revision，不删除历史，不把旧publication表恢复等同M5私有恢复。
- 不将历史G5 PASS、权利许可或发布状态自动复制为新Revision的当前有效状态。
- 不解除H-08 Live HOLD；本批不运行测试、生产查询/写入、Gate、Runtime或部署。
- 85 NOT_VERIFIED、G229 G_HOLD_RETAINED及其他HOLD/DEFER继续；A_G跨域关系未证不推定无依赖。

## 六、本批记录与下一项

- 本批为只读核验和准入修正；未修改源码、Migration、数据库、权限或Revision记录。
- 准入状态：`REOPEN_B_LINE_M5_PRIVATE_FORK_RESTORE; KEEP_H08_LIVE_HOLD; NO_NEW_SCHEMA_OR_RESTORE_SYSTEM; KEEP_E2E_NOT_VERIFIED; KEEP_85_NOT_VERIFIED; KEEP_G229_G_HOLD`。
- 计数：169/308。
- 下一项：`STD-D08｜交付后继续研究`（唯一策略表原始顺序）。
- 报告路径：`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百四十九批1项施工准入核验报告_20261218_V0.1.md`。
