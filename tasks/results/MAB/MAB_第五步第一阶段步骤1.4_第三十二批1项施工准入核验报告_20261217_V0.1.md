# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第三十二批1项施工准入核验报告

- **能力项：** HOM-015｜HOME与WATCH情境交接
- **核验日期：** 2026-12-17（UTC+8）
- **执行依据：** 唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.94 §4.2第一阶段步骤1.4
- **核验基线HEAD：** `a4843bafb9432ae9e435a88a75addbcf6d902af4`
- **策略总表基线Blob：** `c7af422700d178001d19c13daeb0d0edae913d29`
- **B3 V1.42 Blob：** `7a82f6410396a44193484311eafc095c3b4c95ee`
- **步骤1.2第二批代码路径报告Blob：** `7e74eae43e3a31f5326d07870530714ab9f21eea`
- **HOM-012第二十九批报告Blob：** `1716582219547e59326c7528b176d17a534b71bb`
- **第三步85/G229矩阵Blob：** `962d474567b5123fa6746ed92c71dfd64f640776`
- **核验边界：** 本批只读核验与任务去重判断；不修改代码/API/Schema/Migration/RLS/GRANT/Storage/数据库/生产数据/Runtime/Provider/部署；不发起生产请求，不制造用户行为/事件/Receipt，不签发G0—G5专业Gate。

## 1. 原始分类与工程差异

1. 策略总表将HOM-015列为第5类“工程实现缺陷，但设计依据完整”，主线B｜工程缺陷定点整改；FE/BE/DATA均部分实现，E2E无法验证。
2. 原始工程差异为：WATCH精确修订入口、资格重验及HOME返回锚点结构已存在；但HOME Live卡片和subject→PublishedPointer/WorkRevision映射缺失，生产情境交接未闭环。
3. HOM-012第二十九批已对共享上游缺口作有限准入：HOME源端只消费HOM-010合格Live公开作品卡片携带的精确WorkRef，并复用现有`buildWatchHref()`；不从知识对象ID/Demo subject推导作品身份。HOM-015不得重复创建第二套WorkRef映射。

## 2. ReturnAnchor现有实现核验

### 2.1 HOME源端已存在的上下文封装

- `apps/web/app/components/HomeDiscoveryStage.tsx` Blob `76833f4e1f0047ea182af0cc3b24fb3372cfef12`：
  - L111-L117：ReturnAnchor包含原HOME perspectiveKey、cardId、track phase，并由`buildWatchHref()`携带；同时传递chapter。
  - L123-L128、L143-L147：页面支持initialFocus/initialPhase。
  - L291-L317：恢复逻辑按phase恢复横向轨道scrollLeft，并按cardId恢复焦点卡片。
- `apps/web/lib/watch-entry.ts` Blob `25053cf98c53058c846d857c291f152d3f13c5a7`：
  - L41-L63解析精确work/revision、来源、ReturnAnchor和chapter；
  - L66-L76构造WATCH入口，ReturnAnchor通过safeReturnAnchor做安全站内路径校验。
- `apps/web/app/watch/WatchGallery.tsx` Blob `51ba93eb8ba40059a040885e0b1949223c2c60a9`：
  - L102-L108、L178-L184接收并保留安全ReturnAnchor；
  - L309-L310、L368-L386提供返回来源页面/返回锚点入口。
- B3 V1.42 §3.1、§3.7及附录C.2要求跨工作面只传最小合法上下文、精确对象/Revision和安全ReturnAnchor；ReturnAnchor不能成为权限凭证。现有Demo路径已实现基本的原视角、卡片焦点和轨道位置恢复。

### 2.2 尚未闭合的Live路径

- `apps/web/app/lib/watch/watch-demo-links.ts`仍是Demo专用HOME subject→作品关系表；不能用于Live。
- HOM-015的FE/BE/DATA差异与HOM-012共享同一上游缺口：Live HOME卡片尚未提供可信WorkRef，故已有ReturnAnchor结构无法在真实Live HOME作品卡上运行。
- HOM-012已限定负责Live WorkRef输入适配；HOM-015不再新增subject→PublishedPointer映射，不另建ReturnAnchor API、表或第二套状态存储。
- HOM-010 Live公开作品元数据卡片尚未实际施工；没有真实WorkRef时不得使用Demo链接或推断关系补位。

## 3. 跨工作面责任边界

- B3 V1.42 §3.7/附录C.2将HOME→WATCH定义为C-02：STC-02负责HOME源端，STC-05负责WATCH接收；目标端重新核验当前PublishedPointer、精确WorkRevision、G5及rights。
- B3 §11.3.6规定STC-02不得实施C-02完整业务接线、不得新增Watch API或替代STC-05验收。
- HOM-012只处理HOME源端WorkRef入口适配；HOM-015的ReturnAnchor现有封装/恢复随同一源端入口保留；STC-05仍负责目标端接收、撤回/资格失效拒绝、Unavailable/HOLD回执及完整端到端验收。
- HOM-015不提前接管STC-05目标端，也不把源端Demo返回测试当作C-02 Live闭环。
- 正式独立Reviewer/Owner验收与适用专业Gate仍独立有效。

## 4. 第三步生产证据与限制

1. **85历史触发：** `NOT_VERIFIED / TRIGGER_UNDETERMINED_KEEP_NOT_VERIFIED`；原触发状态未核实。仅当取得覆盖原触发时间窗的既存Production日志/归档，并能关联部署、capability_id、主体、对象/Revision、请求及终态回执时重开；不得制造新的用户行为/事件/数据替代历史证据。
2. **G229：** `G_HOLD_RETAINED / KEEP_G_HOLD_NO_RELEASE`；不得批量解除，不得生产释放。
3. **A-G/E00：** 跨域关系、来源范围或能力级证据仍未闭合；不得推定无依赖或仅凭关系名称宣称Production关系已确认。
4. **E2E：** 未取得HOME真实公开卡片→WATCH目标资格重验→章节定位→返回原HOME卡片/轨道位置的生产E2E日志；保持NOT_VERIFIED。
5. **正式复核：** 第四步II-2执行方内部复核不替代正式独立Reviewer签署及Owner验收。

## 5. 本批施工准入结论

**`INHERIT_HOM012_SHARED_WORKREF_ADAPTER_NO_DUPLICATE_TASK; HOLD_C02_STC05_LIVE_E2E; KEEP_G229_AND_85_HOLD`**

- HOME ReturnAnchor封装与基础恢复代码已存在；不新增独立ReturnAnchor实现任务。
- HOM-015继承HOM-012的唯一Live WorkRef源端适配；要求其保留现有perspectiveKey/cardId/phase/chapter，不改变ReturnAnchor语义。
- HOM-010真实Live公开作品卡片和HOM-012 WorkRef适配完成前，不得启用Live WATCH入口或使用Demo WorkRef。
- C-02目标端接收、当前PublishedPointer/G5/rights重验、撤回失败关闭和完整Live E2E继续由STC-05负责。
- G229保持G_HOLD_RETAINED，85保持NOT_VERIFIED；不做生产发布、真实生产E2E或Gate PASS声明。
- 不新增API/Schema/数据库/权限/Storage，不修改WatchGallery、PublishedPointer或WATCH Session；不新增Owner决策。

## 6. HOM-015独立验收要求（继承，不新增实现）

在HOM-010与HOM-012实际施工完成、STC-05 C-02目标端准入后，HOM-015仍须独立核验：

1. 从HOME原视角/卡片/轨道位置生成ReturnAnchor，携带chapter及合法来源字段；
2. WATCH目标端仅接受安全站内ReturnAnchor，不将URL作为权限凭证；
3. 返回后恢复原HOME perspectiveKey、cardId和track phase，不回到首页顶部或错误卡片；
4. HOME卡片撤回、WorkRevision变化或G5/rights失效时，目标端失败关闭，不因ReturnAnchor绕过重新授权；
5. Demo与Live隔离，Live无合格WorkRef时不显示可用入口；
6. 完整C-02目标接收和生产E2E由STC-05验收，本批不替代。

## 7. 写入与验证边界

- 本报告只记录HOM-015去重、继承及C-02责任边界，不表示Live情境交接或生产E2E已经完成。
- 本批只读核对当前main策略总表、B3、步骤1.2代码路径报告、HOME/WatchEntry/WatchGallery代码及HOM-012前序准入报告；未运行测试/E2E，未访问生产数据库/Runtime，未修改代码/API/数据库/权限/生产数据/部署。
- 本批完成后仅更新策略总表HOM-015原有四个步骤1.4登记字段；不新增代码路径，不改变B3或STC责任。
- 步骤1.4累计数按已完成准入核验项计数，包含继承/有限准入/HOLD；本批完成后为34/308。下一项按策略总表原始行序寻找第一个尚未完成的能力ID，不重复已完成项。