# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第二十九批1项施工准入核验报告

- **能力项：** HOM-012｜WATCH观看入口
- **核验日期：** 2026-12-17（UTC+8）
- **执行依据：** 唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.91 §4.2第一阶段步骤1.4
- **核验基线HEAD：** `2404ab4bfa1ae72c11cb1e3396da52079653e8a1`
- **策略总表基线Blob：** `b894f6c37dd4312f106607b34892f74c81833070`
- **第二步工程审计矩阵V5.04 Blob：** `af0ac32e5f0c4933ac72cd8998d7d656a8775c10`
- **第四步II-2 B3矩阵Blob：** `f9822bbd4ebcf3f0114fe118a06c1cb22baa7e9a`
- **第四步II-2独立复核Blob：** `ba548a67f68db00b29e75b37209ea52ff7cbb9ed`
- **B3 V1.42 Blob：** `7a82f6410396a44193484311eafc095c3b4c95ee`
- **步骤1.2第二批代码路径报告Blob：** `7e74eae43e3a31f5326d07870530714ab9f21eea`
- **第三步85/G229矩阵Blob：** `962d474567b5123fa6746ed92c71dfd64f640776`
- **核验边界：** 本批只读核验和有限B线施工准入；不修改应用代码、API、Schema、Migration、RLS/GRANT、Storage、数据库/生产数据、Runtime、Provider、环境变量或部署；不执行生产请求/发布/G5资格变更，不签发G0—G5专业Gate。

## 1. 原始分类与工程差异

1. 策略总表将HOM-012列为第5类“工程实现缺陷，但设计依据完整”，成熟度`ENGINEERING_DIFFERENCE_SPECIFIED_READY_FOR_REMEDIATION_REQUIREMENT`，责任主线B｜工程缺陷定点整改。
2. B3 V1.42当前定位为B3-CL-RUNTIME-001，§3.1、§3.7、附录C.2；HOME→WATCH为C-02。
3. FE/BE/DATA均为部分实现；E2E无法验证。第二步原始工程差异已定位，E2E无法验证不得推断功能未实现。
4. 当前缺口不是WATCH目标端没有入口或资格验证，而是HOME Live内容没有生产subject→PublishedPointer/WorkRevision映射；现有HOME入口使用Demo关系表，不能从生产HOME内容形成真实观看入口。
5. 本批不重审B3设计，不把HOM-012重新归类为设计缺项。

## 2. 当前main代码证据

### 2.1 HOME源端入口

- `apps/web/app/components/HomeDiscoveryStage.tsx` Blob `76833f4e1f0047ea182af0cc3b24fb3372cfef12`：
  - L103-L118：`watchHref()`通过`linkForHomeSubject(card.objectRef.id)`查询Demo映射，再调用`buildWatchHref()`构造精确work/revision、from=home和返回参数。
  - L348-L350：只有策展卡绑定演示作品时才提供“进入观看”；其他卡片不伪造入口。
  - L655：渲染“进入观看”链接。
- `apps/web/app/lib/watch/watch-demo-links.ts` Blob `cd6a1a8e9498992d4b2962c041449ebd47672ebf` L1-L8、L23-L66、L71-L73：文件明确是Demo关系边；注释明确Live模式下一律不生效，`linkForHomeSubject`只查询演示homeSubjectRef。不得将此表改造成Live关系真源。
- `apps/web/lib/watch-entry.ts` Blob `25053cf98c53058c846d857c291f152d3f13c5a7` L1-L5、L66-L76：已有精确WorkRef入口解析/构造；URL参数不是授权凭证，返回路径做同源相对路径安全校验。
- `apps/web/app/watch/WatchGallery.tsx` Blob `51ba93eb8ba40059a040885e0b1949223c2c60a9` L162-L184：目标端读取`/api/works/published`合格目录，按精确work_id+revision_id匹配；未匹配时失败关闭。
- `apps/web/app/api/works/published/route.ts` Blob `4c5414668941eb72b46f055442211ff4c46e1908`：复用`listWatchEligible()`返回合格公开作品目录；不创建第二发布目录。
- `apps/web/lib/publication.ts` Blob `324e529f98f4d121082eba9b9b2f0e34ff9d9a83` L421-L450：已有`listPublished()`和`listWatchEligible()`；目标端应继续复用，不复制PublishedPointer/G5/rights资格逻辑。
- 步骤1.2第二批代码路径报告L20、L57确认：HOM-012/HOM-015共享的HOME subject→WATCH work映射明确位于Demo关系表；WATCH端精确work/revision目录重验已定位，但不等于HOME Live入口接通。

### 2.2 相关能力边界

- HOM-010第二十四批已有限准入HOME源端公开作品最小元数据卡片；其Live卡片实际施工尚未完成，C-02完整点击交接/返回恢复仍保持STC-05 HOLD。
- HOM-015是独立能力“HOME与WATCH情境交接”，其范围包含情境/返回锚点与恢复；本批不提前处理HOM-015的上下文合同、ReturnAnchor语义或返回恢复。
- HOM-012只核验HOME观看入口的精确WorkRef来源和入口构造，不得把HOM-010的卡片列表、HOM-015的情境恢复或STC-05的WATCH接收验收合并为一个任务。

## 3. B3与跨工作面责任核验

- **B3 V1.42 §3.7 / C-02：** HOME→WATCH交接对象是精确WorkRevision、来源情境及HOME策展组/卡片/位置返回锚点；目标端重新核验PublishedPointer、G5和rights；撤回后拒绝并回到可用HOME位置。
- **B3 §11.3.6：** STC-02不得实施C-02完整业务接线、不得新增Watch API或替代STC-05验收；R4呈现该入口时，只保留已批准的呈现/对象身份契约，不得伪称端到端可用。
- **B3附录C.2：** C-02由STC-02负责HOME源端、STC-05负责WATCH接收；依赖STC-02 HOME验收及W-01。目标端必须重新读取当前PublishedPointer和精确WorkRevision，再检查G5/rights，并返回WatchEntryAccepted或明确Unavailable/HOLD。
- **HOM-010边界：** 已准入HOME源端公开作品最小元数据卡片，不包含完整C-02端到端验收。
- **HOM-015边界：** HOME/WATCH情境交接、上下文和返回恢复单独处理；本批不修改其合同或实现。
- **专业复核：** 第四步II-2执行方第二轮复核完成，但正式独立Reviewer签署PENDING、Owner验收PENDING；本批执行方核验不替代正式签署。

## 4. 第三步证据与限制

1. **85历史触发：** `NOT_VERIFIED / TRIGGER_UNDETERMINED_KEEP_NOT_VERIFIED`。没有取得能力ID级历史Production证据；仅当取得覆盖原触发时间窗的既存日志导出/归档，并能关联Production部署、capability_id、主体、对象/Revision、请求和终态回执时重开。不得推定已触发或未触发，不得制造生产行为/事件/数据。
2. **G229资格/关系：** `G_HOLD_RETAINED / KEEP_G_HOLD_NO_RELEASE`。没有新增证据满足G类资格解除条件；能力PASS、Gate审计或候选对象均不自动等于G资格PASS。仅当原有G类解除条件的合格证据齐备并经独立复核后，逐项重新评估，不批量解除。
3. **A-G关系：** 仍为G类跨域关系、来源范围或能力级证据未闭合；不得推定无依赖。
4. **E2E：** 未取得生产HOME→WATCH、撤权后拒绝及返回原卡片/章节的执行日志；保持NOT_VERIFIED。
5. **生产边界：** 不查询生产数据库、不发起真实WATCH请求、不读取候选Supabase项目冒充Production、不改变G5资格、不部署、不做生产发布。

## 5. 本批施工准入结论

**`PARTIAL_ADMIT_B_HOME_WATCH_WORKREF_SOURCE_ADAPTER_ONLY; HOLD_C02_WATCH_TARGET_ACCEPTANCE_STC05; HOLD_G229_AND_85_PRODUCTION_RELEASE`**

### 5.1 有限准入范围

仅准入HOME源端观看入口的WorkRef适配：

1. 在HOM-010实际形成合格Live公开作品卡片后，入口只消费该卡片携带的精确`WorkRef(work_id, revision_id)`；不从知识对象ID、主题字符串、Demo subject映射或语义关系推导作品身份。
2. 复用现有`buildWatchHref()`构造WorkRef入口和`from=home`来源字段；已有HOME视角/card/phase参数仅按当前合同原样保留，不改变返回锚点语义。
3. Live入口仅能指向当前合格公开作品目录中的精确work/revision；来源缺失、Revision缺失或对象不在合格目录时不显示可用入口，显示诚实不可用状态。
4. `watch-demo-links.ts`继续作为Demo专用关系表，不改造成Live映射；Demo/Live隔离保持。
5. 仅改造HOME源端WorkRef输入/入口适配；不修改WatchGallery、WatchEntry目标端校验、`/api/works/published`、`listWatchEligible()`、PublishedPointer或WATCH Session。
6. 本批不包含HOM-015的情境/返回恢复整改，不包含C-02目标端接收和端到端验收。

本次准入是HOME源端有限适配，不代表C-02完整业务接线、WATCH生产消费或G资格已通过。

### 5.2 继续HOLD的范围

- HOM-010 Live公开作品卡片实际施工完成前，HOM-012不得接入虚构/演示WorkRef；此依赖是工程输入关系，不擅自升级正式Mapping。
- C-02 WATCH目标端接收、当前PublishedPointer/G5/rights重验、Unavailable/HOLD回执、撤回后失败关闭及端到端验收归STC-05；不得修改WATCH端点或替代STC-05签收。
- G229保持`G_HOLD_RETAINED`，不得生产释放；85保持`NOT_VERIFIED`，不得制造历史触发或新生产行为。
- HOM-015的上下文、ReturnAnchor精确恢复和HOME↔WATCH状态恢复不在本批范围。
- 不新增Watch API、数据库表/字段、Schema/Migration、RLS/GRANT、Storage、PublishedPointer、WorkRevision或第二发布目录。
- 不做推荐/排序、历史关系推断、用户行为追踪或生产数据写入；不部署、不触发真实生产事件。
- 正式Reviewer签署与Owner验收仍PENDING；G0—G5专业Gate独立有效。

## 6. 后续整改验收要求

- HOME Live公开作品卡必须由HOM-010的合格发布目录投影提供精确work_id和revision_id；不得由HomeCard.objectRef或DemoWatchLink推导。
- 对无WorkRef、无revision、撤回/资格失效、跨Owner/错误Revision、非当前PublishedPointer和Demo引用进行拒绝测试。
- HOME入口仅生成精确WorkRef和既有来源信息；URL/ReturnAnchor不作为权限凭证。
- WATCH目标端仍需从当前合格目录重新读取并匹配精确work/revision；不匹配明确Unavailable/HOLD。
- 完整C-02端到端测试由STC-05在源端HOME验收、W-01和G5/rights前置满足后执行；覆盖卡片/轨道位置恢复、撤回/资格失效拒绝和安全返回。
- HOM-015情境/ReturnAnchor恢复另按其能力项核验，不以HOM-012入口测试替代。
- G229/85未解除前不做生产E2E或Production PASS声明。

## 7. 写入与验证边界

- 本报告为执行方逐项准入核验记录，不代替正式独立Reviewer、Owner验收或STC-05 C-02目标端签收。
- 本批只读检查GitHub main源码、B3、II-2矩阵/报告、第三步85/G229状态和HOM-010前序报告；未运行测试/E2E，未查询生产数据库，未访问生产运行时，未修改代码/API/数据库/权限/生产数据/部署。
- 本批完成后仅更新策略总表HOM-012原有四个步骤1.4登记字段；报告、策略表、PLAN、AUTHORITY_INDEX、CURRENT及progress分别写入并回读。
- 步骤1.4累计数按已完成准入核验项计数，包含有限准入/HOLD；本批完成后为31/308。下一项按策略总表原始行序寻找第一个尚未完成的能力ID，不重复HOM-013以外的既有完成项。