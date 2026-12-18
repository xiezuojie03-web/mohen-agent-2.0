# MAB第五步第一阶段步骤1.4｜第二百一十八批 XWK-006 Studio→Admin→WATCH B线定点整改要求准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 起始main HEAD：`18fd4d486283f13ebdd299185c4f601849654a61`
- 唯一施工计划：PLAN V5.89 §4.2第一阶段步骤1.4
- 执行协议：TASK_EXECUTION_PROTOCOL V0.5；AUTHORITY_INDEX §4.4
- 策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，写入前Blob SHA `0e8a22af77e5643effb7e497027d3ea5402ee855`
- B3唯一施工图：V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`

## 1. 本批对象与顺序
- 严格承接第二百一十七批XWK-005（策略总表原始行294）。
- 本批唯一对象：XWK-006｜Studio→WATCH（策略总表原始行295）。
- 下一项XWK-007（原始行296）；不得按能力ID数字顺序重排。
- 本批为施工准入核验，不实施代码、Schema、Migration、DB/RLS/GRANT、Storage、Runtime、Provider、生产数据或部署变更。

## 2. B3 V1.42直接设计依据
- §3.7 C-04及§11.9.1 C-04定义的不是Studio直达WATCH，而是**Studio→Admin→WATCH**：Creator提交后由Admin治理/正式发布，用户仅从Admin发布结果显式打开WATCH。
- C-04输入追踪对象包括projectId、workId、workRevisionId、submissionSnapshotId、decisionId、PublishedPointer逻辑ref及ReturnAnchor；这些引用仅用于追踪，不代表批准或授权。
- WATCH仅在当前PublishedPointer存在且G5/rights合格时消费精确Revision；不得接受Studio草稿或提交快照直接观看。
- 失败、撤回或资格失效时拒绝消费并回到Admin安全页面；Studio不得绕过Admin。
- §11.9.2规定沿用G-05 Envelope/Receipt，逐项核验身份/Owner/Grant/Revision/G5/rights，追踪源端、目标端、对象版本和接收结果；不得另建跨面事件表。
- B3 C-04设计依据完整，XWK-006保持第5类，不转A线、不重开B3补图。

## 3. 当前main直接工程证据

| 层 | 当前main路径与Blob SHA | 核验事实 |
|---|---|---|
| FE｜Studio | `apps/web/app/studio/StudioWorkbench.tsx`，`68369dce2026a6d193e994c1450b97eb5f8b9007`，L2551—L2555 | Studio交付区只有通用`href="/watch"`目录入口，没有当前作品精确修订与Admin决策结果锚点。 |
| FE｜Admin | `apps/web/app/admin/AdminWorkbench.tsx`，`ec6ff6b5bdac92bdab8c5a3023021f30188b2586`，L1794—L1800 | 已发布条目已有显式入口，使用`buildWatchHref`传精确work/revision、`from=admin`及`return=/admin`；这是C-04正确来源端。 |
| FE｜WATCH | `apps/web/app/watch/WatchGallery.tsx`，`51ba93eb8ba40059a040885e0b1949223c2c60a9`，L486 | C-03仍诚实显示EXP↔WATCH未接入；不把C-03与C-04混为一谈。 |
| BE｜入口合同 | `apps/web/lib/watch-entry.ts`，`25053cf98c53058c846d857c291f152d3f13c5a7`，L1—L8、L44—L67 | 允许来源为home/search/explore/admin；没有studio，明确禁止Studio直达WATCH。 |
| BE｜Published API | `apps/web/app/api/works/published/route.ts`，`4c5414668941eb72b46f055442211ff4c46e1908`，L1—L9 | 只调用`listWatchEligible`并返回no-store目录。 |
| BE｜资格服务 | `apps/web/lib/publication.ts`，`324e529f98f4d121082eba9b9b2f0e34ff9d9a83`，L421—L449及后续 | 读取当前已发布作品，并逐件检查Studio修订与当前资格。 |
| DATA｜发布指针/快照 | `apps/web/lib/publication-watch-sql.mjs`，`898f6b86dd4abeeb226f122328d9f48e677bce1c`，L9—L88 | 读取唯一`publication.published_pointers`、`publication.publication_snapshots`、`studio.work_revisions`及G5当前有效审查；不建立第二发布真源。 |
| 测试定义 | `tests/e2e/stc05-watch-gallery.spec.ts`，`e339545f880e3fe96fbd864056bdff0e566681de` | 当前可见C-02/C-03/W-01等测试定义；未见本轮C-04真实端到端运行日志，不能记PASS。 |

### 3.1 真实差异
1. Studio的通用`/watch`入口没有绑定Admin发布结果；它不能替代C-04要求的Admin已发布条目显式入口。需按C-04修正Studio入口，不得添加`from=studio`或携带草稿/SubmissionSnapshot直达WATCH。
2. Admin已发布条目已有精确work/revision WATCH入口，需保留并核验其tracking refs、decision/snapshot关联和ReturnAnchor；仅从当前可见代码确认work/revision/from/return，其他C-04追踪字段仍须按现有Admin/Publication真源补齐，不得臆造。
3. WATCH入口已拒绝studio来源；Published API/资格服务已按PublishedPointer和G5过滤。保留目标端重新核验，不新增旁路。
4. DATA复用PublishedPointer、PublicationSnapshot、Studio WorkRevision及既有G-05 Receipt/审计机制；不得新增第二发布指针、跨面事件表或Watch进度真源。旧`watch_sessions`迁移不构成C-04 handoff Receipt，不得冒充。

## 4. B线准入要求
- 修正Studio交付区通用WATCH入口，使其不构成绕过Admin的C-04路径；用户只从Admin正式发布结果显式打开对应WATCH作品。
- Admin入口绑定精确work/revision，并按现有真源补齐C-04所需project/work/revision/submissionSnapshot/decision/PublishedPointer追踪引用及安全ReturnAnchor/Receipt。
- WATCH目标端继续按当前PublishedPointer、精确Revision、G5及rights/consumer/purpose/scope逐请求复核；Studio草稿/提交快照、伪造引用、撤回/失效Revision必须拒绝。
- 发布失败/撤回/资格失效时返回Admin安全页；不允许Studio直达、绕过Reviewer/Operator或由URL参数授予权限。
- 只复用现有Publication、EditorialDecision、SubmissionSnapshot、G5、rights与G-05 Receipt真源；无现有来源的字段先定位，不新建平行Schema/账本。

## 5. 准入结论与限制
- 准入：`BLINE_ADMIT_FE_BE_DATA_TARGETED_REMEDIATION_REQUIREMENTS_ONLY`。
- 仅准入C-04链路FE/BE/DATA定点整改要求；**不授权代码实施、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据、Provider、费用或部署**。
- 依赖：STC-03 Studio/Admin源链、STC-05 WATCH目标端、H-01/H-02/H-06/H-07/H-09、M5 Identity/Gate/Publication。
- G229保持G_HOLD_RETAINED；A_G=G；E2E NOT_VERIFIED；正式Reviewer/Owner最终验收与适用专业Gate限制保持。
- 本批未运行测试、CI、构建、生产请求或真实浏览器验收。

## 6. 本批结果
- 步骤1.4正式累计：294/308（含准入HOLD/部分准入结果）。
- 四字段全空：14项；部分写入：0。
- 当前下一项：XWK-007（策略总表原始行296）。
- 本批不代表C-04已实现或通过集成验收，不解除任何HOLD/DEFER/NOT_VERIFIED。
