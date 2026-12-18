# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百五十三批 ADM-007 作品版本比较施工准入核验报告

> 日期：2026-12-18（UTC+8）｜仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`  
> 本报告针对Admin治理工作面；不等同Studio创作工作面的Revision差异能力。

## 一、任务与基线

- 唯一施工依据：PLAN V5.18 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5。
- 起始main HEAD：`5f656102ddcbc4bc44efa3b556fbf4d6c1e10391`。
- 能力：`ADM-007｜作品版本比较`；原始策略表上一项STD-R16已完成，本项第153批；下一项`ADM-013｜知识资产检索`。
- 计数：172/308 → 173/308。

## 二、设计依据

- B3 V1.42：B3-CL-ADMIN-001、B3-CL-ACC-001；§11.6.5、§11.6.13—§11.6.14；Admin屏幕级施工图补充§3.3；WorkRevision/SubmissionSnapshot合同、API_TOOL_CONTRACT、DATA_CONTRACT、SECURITY_ACCESS_CONTRACT、PERSISTENCE_BINDING_CONTRACT。
- Admin治理比较要求：同一Work下选择两个精确Revision；展示基准/目标版本、增删改差异、投稿快照和治理时间线；不能把最新版本当作提交版本，也不能把Studio创作工作面的局部正文diff视为Admin治理比较。
- 数据真源按Admin投稿/发布治理链使用`publication.work_revisions`；不新增版本库。

## 三、当前main工程事实

### FE｜未实现

- `apps/web/app/admin/AdminWorkbench.tsx` Blob `ec6ff6b5bdac92bdab8c5a3023021f30188b2586`，L1622-L1626明确写明“两个精确Revision之间的正文差异比较服务尚未接通”，内容与版本分区仅展示单个Revision的Beat预览；没有基准/目标双版本选择、差异视图。
- Admin投稿详情可显示work_id、revision_id、revision_no，但没有两个版本的并排选择和治理差异面板。
- 同页SubmissionSnapshot分区状态为not_connected，未暴露快照ID、冻结时间、内容哈希及当时Gate/rights状态。

### BE｜未实现

- Admin API路径中作品相关仅有`GET /api/admin/works/inventory`和qualification；未发现接受两个revision_id并返回差异的Admin比较Route/服务。
- `GET /api/admin/submissions/[id]` Blob `8b9562f5aa20a5dcd7be8db5fa5f9fe7de68c4a0`只调用`getLatestRevision(work_id)`，返回最新修订；没有按提交行所带精确revision_id回读，也没有比较两个Revision。
- `GET /api/admin/works/inventory` Blob `364d36e8ac9d87170913a3762faa7523d597590c`仅返回运营作品清单，不提供版本比较。
- Studio端diff仅服务于创作修改，不能替代Admin治理审核的精确双版本比较。

### DATA｜版本数据已实现

- `supabase/migrations/202610280900_publication_work_revisions.sql` Blob `f0397b2f231eee90c0ed8c3c2a5b3680817653e7`建立`publication.works`、不可变`publication.work_revisions`及PublishedPointer；Revision包含revision_id、work_id、revision_no、title、description、content、status、created_at，并有同Work revision_no唯一约束。
- B3 §11.6.5列明Admin投稿/发布治理真源包括publication.work_revisions、submission snapshots、editorial decisions、published pointers和withdrawals。
- 当前M5 ST-08迁移`20261114180000_mab_m5_st08_submission_snapshot.sql` Blob `18bb2477bb0290c96b8940bf63455508d1328aea`创建的是`studio.submission_snapshots`，绑定`studio.work_revisions`；不得拿它冒充Admin publication版本的SubmissionSnapshot。Admin页面的快照区仍诚实标注not_connected；若publication侧没有精确快照记录，应保持未连接，不得回填当前Gate/rights状态。
- 本批不新增比较结果表或版本Schema。

### E2E｜无法验证

- 当前测试树存在Admin工作区/投稿/授权相关测试，但未发现专门覆盖双revision_id比较服务和Admin差异UI的测试证据。
- 未取得真实Operator/Reviewer在Admin选择两个精确publication Revision、比较正文/Beat/引用并核对投稿快照/治理时间线的E2E回执；本批未运行测试。

## 四、施工准入结论

**准入B线FE/BE定点整改；复用publication.work_revisions现有不可变版本，不新建版本库。**

1. FE在Admin“内容与版本”区增加同一work_id下的基准Revision和目标Revision选择；两个版本必须显示revision_id、revision_no、status和created_at。
2. BE提供Admin受保护比较入口，输入work_id/base_revision_id/target_revision_id；服务端分别读取两条精确Revision并校验同属一个Work、调用者具备现有Admin内容读取权限、对象未撤销/无越权。
3. 比较服务返回结构化新增/删除/修改差异，至少覆盖title、description、content、Beat顺序/内容、来源/证据/媒体引用及当前Revision可读取的权利/资格引用；未知或缺失字段不得推断。
4. 结果标明基准与目标的精确Revision身份，不使用getLatestRevision替代；不能比较不同work_id的两个Revision。
5. 如精确SubmissionSnapshot/EditorialDecision/治理事件存在，关联展示其snapshot_id、冻结时间、hash和当时Gate/rights状态及时间线；缺失时显示NOT_CONNECTED，不以studio.submission_snapshots替代publication链。
6. Admin比较只读，不签发Reviewer/Gate/Owner决定，不改变submission、published pointer或作品Revision；比较结果按需计算，不持久化为第二版本真源。
7. 既有Operator/Reviewer授权边界不扩展；服务端角色校验，前端显隐不构成权限。

## 五、不准入与限制

- 不把Studio正文diff、Demo或单个latest Revision预览当作Admin双版本比较。
- 不新建WorkRevision/版本库/比较结果表；不修改既有publication.work_revisions。
- 不以getLatestRevision回填用户提交时的精确revision_id；不把studio.submission_snapshots与Admin publication快照混同。
- 不在比较中自动批准/拒绝/发布或签发G0-G5；比较是只读治理辅助。
- 本批不运行测试、生产查询/写入、Gate、Runtime或部署；G229 G_HOLD_RETAINED及其他HOLD/DEFER继续。

## 六、本批记录与下一项

- 本批只读准入核验；未修改源码、Migration、数据库、权限或版本记录。
- 准入状态：`ADMIT_B_LINE_ADMIN_EXACT_TWO_REVISION_COMPARE; REUSE_PUBLICATION_WORK_REVISIONS; NO_NEW_VERSION_STORE; KEEP_E2E_NOT_VERIFIED; KEEP_G229_G_HOLD`。
- 计数：173/308。
- 下一项：`ADM-013｜知识资产检索`（唯一策略表原始顺序）。
- 报告路径：`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百五十三批1项施工准入核验报告_20261218_V0.1.md`。
