# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第十八批1项施工准入核验报告

- **能力项：** HOM-004｜主题/作品卡片浏览
- **核验日期：** 2026-12-17（UTC+8）
- **执行依据：** 唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.79 §4.2第一阶段步骤1.4
- **核验基线：** `main` HEAD `887359cff53ab194eb5904153015bbb7ce9880b1`
- **策略总表基线：** `tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv` Blob `df45f91d50027728b6e3b55581757885c98085aa`
- **核验边界：** 只读核验与B线定点整改准入；不读取/制造生产卡片内容，不写入L5/G5，不修改Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据、环境变量或部署；不实现完整WATCH C-02，不签发G0—G5 Gate。

## 1. 原始能力要求与B3设计依据

1. 原始308项能力清单要求主题/作品卡片具备明确字段、材料身份、焦点、来源/证据和进入EXP/WATCH的受控入口。
2. 策略总表将HOM-004列为第5类“工程实现缺陷，但设计依据完整”；FE/BE/DATA均为部分实现，E2E无法验证；责任主线为B线定点整改。
3. B3 V1.42 HOME卡片与行为合同（§11.3.2—§11.3.6、B3-CL-ACC-001）要求稳定cardId、typed objectRef@revision、材料类型、来源/证据、资格/权利状态、焦点及返回锚点；卡片进入EXP时传递typed refs、revision、source/evidence refs、question和returnAnchor，目标端重新鉴权。
4. HOME→WATCH为C-02，归STC-05；STC-02/HOME卡片浏览不得新增Watch API或替代STC-05验收。只有具备精确workId/revision的合法作品卡片才可提供观看入口，目标端仍须重新核验发布投影。
5. Demo 27项Fixture与Live真实卡片必须隔离；卡片相邻、点击路径或主题共现不自动构成历史关系。

## 2. 当前main工程差异

### 2.1 FE：ViewModel与卡片浏览

- `apps/web/lib/home-card.ts` Blob `a109f46d03ef3446d0aa73a0ea2f948d72177ab9`：已有`HomeCardViewModel`，包含稳定cardId、typed objectRef、材料类型、标题/摘要、年代/地区/分类、sourceRefs/evidenceRefs、qualification、connections、question、perspectiveKey和demoOnly；当前Builder只生成Demo卡片。
- `apps/web/app/components/HomeDiscoveryStage.tsx` Blob `76833f4e1f0047ea182af0cc3b24fb3372cfef12`：Demo卡片具备焦点浮层、来源摘要、资格标签、附近线索、键盘Enter/Space、Escape关闭和焦点返回；Live卡片集合仍为空。
- 当前焦点浮层展示对象ID和来源，但未完整展示evidenceRefs、rightsStatus、更新时间及必要限制；`stateBadge`只识别Demo S1/S2，Live G5状态会落入通用文案。
- 当前C-01 `exploreHref`已传递object type/id/revision、source/evidence、question、topic、card和轨道phase；可作为既有交接路径继承，不新增EXP API。
- 当前C-02 `watchHref`依赖`linkForHomeSubject`中的演示作品映射，只对绑定精确work/revision的演示卡提供入口；这不代表Live WATCH链路已经接通。

### 2.2 全局情境适配器的Live边界差异

- 同一`HomeDiscoveryStage.tsx`的HOME适配器`getContext`当前仅通过`demoCards.find`解析焦点卡，并硬编码`dataMode: DEMO`；sourceRefs/evidenceRefs也被重新构造为`demo:source`和`demo:evidence`引用。
- 因此，HOM-003后续即使接入Live卡片，当前适配器也无法正确传递Live焦点对象和真实来源/证据引用；必须按当前实际显示的`cards`集合解析焦点，并保留卡片自身的dataMode及原始typed refs，不得把Live引用改写为Demo命名空间。
- 该适配器只向唯一全局MoHen Host提供最小情境，不是授权凭证；目标工作面仍须重新核验身份、对象、修订、资格、权利和权限。

### 2.3 与HOM-003的边界

- HOM-003负责G5合法逐卡数据投影、topicKey隔离和完整Live卡片输入；HOM-004负责消费该输入、卡片浏览/聚焦/来源证据呈现和既有交接参数。
- HOM-003当前仍保持真实逐卡数据与跨主题关系证明HOLD；本项不能绕过该前置条件，用`home-perspectives.ts`的字符串/索引卡片直接填充Live。
- C-02完整WATCH接线继续归STC-05；本项仅保留精确作品引用存在时的入口呈现边界，不扩张到WATCH业务实现。

## 3. 精确差异与施工准入

**准入结论：`PARTIAL_ADMIT_B_HOME_CARD_VIEWMODEL_FOCUS_AND_C01_HANDOFF_ONLY; HOLD_LIVE_CARD_INPUT_AND_WATCH_C02`。**

### 3.1 本次准入范围

1. 复用现有`HomeCardViewModel`和`HomeDiscoveryStage`卡片组件，不另建第二套卡片模型；接收HOM-003提供的完整合格Live卡片输入。
2. 补齐ViewModel/卡片焦点展示所需的`rightsStatus`、`updatedAt`及必要限制字段；完整呈现对象身份、材料类型、年代/地区、来源/证据、资格/权利状态和当前卡片焦点。
3. 稳定cardId必须由真实对象/修订或上游稳定ID提供，不得用数组下标生成；对象引用必须保留精确type/id/revision和dataMode。
4. 修复HOME全局情境适配器：按当前实际展示的cards集合解析焦点卡，传递其真实typedObjectRefs/sourceRefs/evidenceRefs、dataMode及returnAnchor；不得硬编码DEMO或合成demo命名空间引用。
5. 继承现有C-01 EXP交接参数；对Live卡片传递真实对象/主题引用、适用revision、source/evidence refs、question、焦点和returnAnchor；EXP目标端重新鉴权。
6. 保留焦点浮层、键盘/触屏交互、Escape关闭和焦点返回；没有合格Live卡片时继续诚实空态，不以Demo卡片替代。
7. WATCH入口仅在已有精确workId/revision且满足既有呈现规则时显示；不新增Watch API，不实现C-02完整业务链，不替代STC-05验收。

### 3.2 保留HOLD范围

- HOM-003完整G5逐卡输入尚未形成；在其提供完整typed ref/provenance/qualification/rights前，HOM-004 Live卡片浏览继续空态/待补证。
- Live卡片的真实来源/证据/权利、修订和资格状态尚无生产端E2E回执；Demo 27项Fixture仅用于Demo验收。
- WATCH C-02完整业务接线、Live作品发布资格与消费端重验归STC-05；本次不新增Watch API/状态机。
- 不创建新卡片数据库、表、API、Migration、RLS/GRANT或生产内容；不读取/写入生产L5/G5，不执行生产发布、Runtime或Provider调用。
- G229保持G_HOLD_RETAINED，85保持NOT_VERIFIED；E2E/Live与正式Reviewer/Gate仍按各自合同独立核验。

### 3.3 后续施工验收证据要求

- 每张卡有稳定cardId、objectRef(type,id,revision)、sourceRefs、evidenceRefs、qualificationStatus、rightsStatus、updatedAt；无任一关键字段不得作为Live正式卡片。
- 焦点浮层正确展示材料身份、年代/地区、来源、证据、资格/权利和限制；缺来源/证据时不提供已核验探索入口。
- HOME→EXP传递真实typed refs、适用revision、source/evidence refs、question和returnAnchor；EXP端对当前主体/对象/修订/权利重新核验，返回后恢复原视角/焦点/轨道位置。
- 全局MoHen适配器在DEMO与LIVE下保留各自dataMode和原始引用；不得把Live对象改写为demo:引用。
- 键盘Enter/Space聚焦、Escape关闭、关闭后焦点返回触发卡片；附近线索最多4条且必须有可验证关系依据。
- WATCH入口只对精确work/revision存在的合法作品显示；C-02端到端验证另归STC-05。
- Demo/Live网络与状态隔离；Live无合格内容时显示空态，不自动回退Demo。

## 4. 内部独立复核

- 已对照原始能力清单HOM-004、策略总表、步骤1.2第一批代码路径报告、B3 V1.42 HOME卡片/交接合同、UX合同及当前main的ViewModel/舞台/适配器实现。
- 确认HOM-004与HOM-003不同：HOM-003负责G5逐卡数据投影；HOM-004负责卡片消费、呈现、焦点和C-01交接。不得重复建设Feed，也不得绕过HOM-003的Live数据HOLD。
- 确认当前适配器硬编码DEMO及只从demoCards查找焦点，是Live卡片接入前必须修复的边界缺口；WATCH完整C-02不得并入本项。
- 此为执行方内部复核，不代替正式独立Reviewer签发。

## 5. 本批写入与回读

- 本报告只记录HOM-004逐项施工准入结论，不表示Live主题/作品卡片或WATCH端到端能力已完成。
- 策略总表只更新HOM-004原有39列中的四个步骤1.4登记字段；报告与策略表分别写入、分别回读并核对能力ID、范围、限制和报告定位。
- 步骤1.4累计数按已完成准入核验项计数；本批完成后由PLAN、AUTHORITY_INDEX、CURRENT及progress同步为20/308，下一项严格按策略总表原始行序为HOM-005。
