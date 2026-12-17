# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第二十四批1项施工准入核验报告

- **能力项：** HOM-010｜公开作品发现
- **批次：** 第二十四批，单项独立核验
- **核验日期：** 2026-12-17（UTC+8）
- **执行依据：** 唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.86 §4.2第一阶段步骤1.4
- **核验起始HEAD：** `d15b3f5a88df4c6bc2e0c3c1b2b9b9e8f71a6f4d`
- **策略总表起始Blob：** `a7f3b73246aaead3534acc8ec67955c887ba3d40`
- **B3基线：** `tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`，正文V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`
- **核验范围：** 只读核验HOME公开作品发现的设计完整性、现有发布目录/资格/精确修订路径、HOME缺失的列表投影、C-02责任边界和可准入整改范围；本报告不是代码施工成果、C-02端到端验收或生产PASS。

## 1. 策略表原始任务与分类确认

策略总表V0.2中HOM-010原始记录：
- 分类：第5类“工程实现缺陷，但设计依据完整”；
- 策略成熟度：`ENGINEERING_DIFFERENCE_SPECIFIED_READY_FOR_REMEDIATION_REQUIREMENT`；
- 责任主线：`B｜工程缺陷定点整改要求`；
- 设计结论：公开作品发现的产品行为、业务规则、数据、权限、异常恢复与专业合同均有明确覆盖；
- FE/BE/DATA：均部分实现；E2E：无法验证；
- 现有覆盖：全局搜索可展示已发布作品；WATCH可从typed ref进入指定作品；发布指针与精确WorkRevision、G5/rights资格链存在；
- 真实缺口：HOME首页本身没有Live公开作品卡片列表；搜索按标题包含完整查询，不等于策展式公开作品发现；HOME没有消费现有合格发布目录生成公开作品卡片。
- 直接代码路径已在步骤1.2第四批定位，本批不得重新归类为设计缺项。

## 2. 已有设计依据与责任边界

### 2.1 HOME公开作品发现及精确作品身份

- B3 V1.42 §3.1/H-01/H-02、§11.3.1—§11.3.6和§14保留HOME发现舞台、策展分组、作品卡片入口、精确作品修订身份及返回锚点。
- `specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` §3和§8明确：HOME可以发现并由用户明确选择合法可消费作品；普通主题/知识卡不等于已发布作品；WATCH只消费正式发布指针指向的精确WorkRevision。
- B3 §11.3.6明确HOME→WATCH为C-02，归STC-05；STC-02不得实施C-02完整业务接线、不得新增Watch API或替代STC-05验收。
- B3 §11.9.1 C-02规定：HOME源端传递Work TypedRef（workId+revisionId）、sourceSurface=home、cardId、perspectiveKey、卡片组/轨道位置ReturnAnchor；WATCH目标端重新读取当前PublishedPointer和精确WorkRevision，复核G5/rights，返回明确接收或Unavailable/HOLD；作品撤回/资格失效时拒绝并保留HOME可用入口。

设计依据完整；本批不得重做HOME设计，也不得把C-02完整交接并入HOM-010。

### 2.2 作品发布与消费专业合同

`KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT.md`区分WorkRevision、PublicationSnapshot、PublishedPointer和知识对象；作品编辑/运营通过不等于史学G PASS；WATCH只消费当前合法PublishedPointer指向的精确WorkRevision。发布指针、修订和权利/资格是不同对象，撤权/撤回必须优先于缓存。

现有`listWatchEligible()`是WATCH合法公开作品目录入口：
- `listPublished()`读取唯一`publication.published_pointers`，连接`publication.work_revisions`或Studio精确修订；
- 每件作品逐条重新核验当前资格：Legacy修订调用`requireCurrentWorkConsumerQualification(work_id, revision_id, "watch", content)`；Studio修订核验精确PublishedPointer、PublicationSnapshot、G5 current_valid及artifact revision；
- 未知资格/缺失资格fail-closed，不进入合格目录；
- 目录按`published_at DESC`排序；
- WATCH每次进入/继续再次读取合格目录，按精确`work_id + revision_id`匹配，不匹配则拒绝。

该目录是唯一发布真源的合格投影，不应另建HOME公开作品目录或重复发布资格逻辑。

## 3. 当前main代码事实与工程差异

以下为静态源码核对，不是本轮代码运行或生产验收：

1. `apps/web/app/components/GlobalNav.tsx` Blob `445599b78908d0cf774965cbf38b7e2e8548e3f5`：全局搜索调用`/api/search?q=...`，展示搜索返回作品/知识结果；需要用户输入完整查询，不是HOME策展式公开作品发现入口。
2. `apps/web/app/api/search/route.ts` Blob `889350f839b7a98a459ead813aeb2c7274087c63`：复用`listWatchEligible()`，但作品过滤是`title.includes(q)`，最多12项；没有HOME公开作品Feed。
3. `apps/web/app/api/works/published/route.ts` Blob `4c5414668941eb72b46f055442211ff4c46e1908`：调用`listWatchEligible()`并返回作品列表；该响应包含content，HOME不应直接把完整作品正文作为发现卡片输出。
4. `apps/web/lib/publication.ts` Blob `324e529f98f4d121082eba9b9b2f0e34ff9d9a83`：已有`listPublished()`和`listWatchEligible()`，逐件核验当前发布资格；是现有唯一作品目录服务。
5. `apps/web/lib/publication-watch-sql.mjs` Blob `898f6b86dd4abeeb226f122328d9f48e677bce1c`：`PUBLISHED_WORKS_SQL`连接唯一`publication.published_pointers`与精确WorkRevision，按`published_at DESC`；不创建第二发布表。
6. `apps/web/app/watch/WatchGallery.tsx` Blob `51ba93eb8ba40059a040885e0b1949223c2c60a9`：进入/继续时重新GET合格作品目录，按精确work_id+revision_id匹配；首次typed ref只在合格目录内匹配，失败关闭；定期重验当前资格。
7. `apps/web/app/components/HomeDiscoveryStage.tsx` Blob `76833f4e1f0047ea182af0cc3b24fb3372cfef12`：HOME Live知识卡片当前保持空态，没有消费公开作品目录生成Live公开作品卡片。
8. `apps/web/lib/home-card.ts` Blob `a109f46d03ef3446d0aa73a0ea2f948d72177ab9`：HomeCardViewModel以知识对象typedRef为身份，不应把WorkRevision混装成知识对象卡片；公开作品需要独立WorkRef/作品卡片投影。
9. 第二步工程审计矩阵V5.04第70行：FE/BE/DATA部分实现；HOME没有Live公开作品卡片；E2E虽有WATCH目录/精确修订测试定义，但未取得公开目录生产样本、撤权后不再展示及搜索到观看的E2E执行日志。

## 4. 真实工程缺陷

1. **HOME列表缺失：** HOME没有读取现有合格公开作品目录并生成Live公开作品卡片。
2. **FE身份模型缺失：** HOME当前知识卡片使用objectRef；公开作品必须使用独立`WorkRef(work_id, revision_id)`，不能伪装成Entity/KnowledgeObject。
3. **BE投影缺失：** HOME feed没有复用`listWatchEligible()`形成最小公开作品元数据列表。
4. **内容最小化缺失：** `/api/works/published`返回完整content；HOME发现卡片只需要合法公开的标题、描述、发布信息及精确WorkRef，不应把完整作品正文或私有媒资送入HOME。
5. **排序/策展边界缺失：** 现有目录已有`published_at DESC`顺序；HOME不得另造未经批准的语义推荐或热门排序。发现卡片应明确是公开作品目录，不是历史知识事实卡片或个性化推荐。
6. **C-02未完成：** HOME源端公开作品卡片与WATCH目标端之间的完整精确修订交接、ReturnAnchor恢复和撤回失败恢复仍由STC-05负责；不得把现有WATCH目录存在等同HOME→WATCH端到端已通过。

## 5. B线工程整改准入范围

**准入结论：`PARTIAL_ADMIT_B_HOME_PUBLIC_WORK_METADATA_CARDS_ONLY; HOLD_HOME_TO_WATCH_C02_HANDOFF_STC05`。**

设计依据完整，准入HOME源端公开作品列表/卡片的最小只读投影；不准入C-02完整跨面接线。

### 5.1 准入的定点整改

1. **BE目录复用：** HOME现有Feed/Server Action复用`listWatchEligible()`作为唯一合格公开作品来源；不复制PublishedPointer读取、G5/rights资格逻辑，不创建新作品目录或新API。
2. **最小元数据投影：** 服务端将合格目录映射为公开作品卡片最小字段：`work_id`、`revision_id`、title、允许公开的description、revision_no、published_at、source_schema；不得把完整content、私有媒资或内部资格审计详情发送到HOME。若现有公开范围不允许某字段，则省略/保持HOLD。
3. **FE独立作品卡片：** 建立独立`PublishedWorkCardViewModel`/等价类型，使用精确`WorkRef(work_id, revision_id)`；不复用知识对象HomeCardViewModel的objectRef，不把作品转为历史事实卡。
4. **HOME列表呈现：** 在既有HOME发现舞台/策展组中增加公开作品发现列表，保留六视角、横向轨道、多尺度卡片及Demo/Live隔离；Live列表只来自当前合格PublishedPointer目录。沿用既有`published_at DESC`顺序，不新增推荐/热度/个性化排序。
5. **撤回/资格失效：** HOME每次加载使用当前合格目录；不缓存旧资格作为授权。目标WATCH仍按现有机制重新核验精确WorkRevision、PublishedPointer、G5和rights。
6. **测试：** 隔离环境验证精确WorkRef、目录资格过滤、撤回/失效不显示、最小字段不泄露正文、空目录、Demo/Live隔离、排序沿用发布目录顺序。测试定义和执行结果分开记录。

### 5.2 明确HOLD的C-02与其他范围

- HOME作品卡片的点击跳转、ContextEnvelope/ReturnAnchor完整交接、WATCH目标端接收确认、返回恢复、撤回后恢复和跨面E2E属于C-02，归STC-05；本批不实施、不新增Watch API、不改WatchGallery。
- 不增加`published_pointer_id`或其他字段到物理Schema；现有WorkRef以精确work_id+revision_id为基础。若后续C-02确需可选publication_id追踪，按C-02原合同另行处理。
- 不创建第二发布目录、第二PublishedPointer、第二WorkRevision或HOME作品正文缓存。
- 不直接把`/api/works/published`完整content响应返回HOME；使用服务端最小元数据映射。
- 不改变`listWatchEligible()`现有逐件资格判断，不绕过G5/rights；不将WATCH资格扩张为任意消费者资格。
- 不做作品推荐、语义关联、热度/个性化排序或用户行为追踪。
- 不新建数据库表/字段、Schema、Migration、RLS/GRANT、Storage、Provider、Runtime或生产数据写入。
- 不修改B3、MHKA、KALC、API、SECURITY和R4/PDW签收文件；不改变STC-05 C-02责任。

## 6. 依赖与后续交接

- **Publication/KALC：** 唯一`publication.published_pointers`及精确WorkRevision是公开作品真源；`listWatchEligible()`继续逐件核验当前资格。
- **HOME源端：** 本批仅准入公开作品元数据卡片投影；作品身份必须是WorkRef，不得冒充知识对象typedRef。
- **WATCH目标端：** 继续使用现有`/api/works/published`、`listWatchEligible()`和WatchGallery精确修订重验；本批不修改。
- **C-02/STC-05：** 完整HOME→WATCH交接、ReturnAnchor、目标端接收确认和失败恢复仍归STC-05；不得提前完成或宣称端到端通过。
- **85/G229：** 85触发状态`NOT_VERIFIED`、G229 `G_HOLD_RETAINED`保持；未找到证据不等于未发生，不制造生产行为/事件/数据。
- **A_G：** 原始策略未建立可验证依赖关系，保持待核实；不得推定无依赖。

## 7. 内部复核与本批结论

- 已交叉核对策略总表HOM-010原行、第二步工程审计矩阵V5.04第70行、B3 V1.42 §3.1/H-01/H-02/§11.3.6/§11.9.1 C-02、体验合同§3/§8、KALC PublishedPointer/WorkRevision、GlobalNav/WatchGallery/API/publication目录和HOME Live Feed源码。
- 已确认设计依据完整；工程缺陷是HOME未消费现有合格公开作品目录形成独立WorkRef卡片，不是需要重做作品发布/资格设计。
- 已确认C-02完整接线归STC-05；本批仅可准入HOME源端公开作品元数据列表，不准入点击交接和WATCH目标端修改。
- 执行方内部复核支持有限B线整改准入；不代替正式独立Reviewer、Publication Owner或G5专业Gate签发。
- 本批未修改代码/数据库/生产数据，未运行测试或生产E2E；E2E继续无法验证。85 NOT_VERIFIED及G229 G_HOLD_RETAINED保持。

## 8. 本批登记与结束状态

- 策略总表仅更新HOM-010原有四个步骤1.4字段：`step1_4_admission_status`、`step1_4_admitted_scope`、`step1_4_hold_or_limit`、`step1_4_report_locator`。
- 报告与策略表分别写入、分别回读，核对能力ID、准入结论、范围、限制、报告定位和Blob SHA。
- 本批完成后步骤1.4累计26/308；下一项按策略总表原始行序为HOM-011。
- 本批不修改B3正文、MHKA/PDW签收文件、应用代码、数据库、Schema/Migration、RLS/GRANT、Storage、Runtime、Provider、生产数据或部署。
