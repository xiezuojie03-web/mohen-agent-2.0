# MAB第五步第一阶段步骤1.4｜第五十四批EXP-009施工准入核验报告

- 能力：EXP-009｜时间线与年代表达；单项复杂能力核验。
- 日期：2026-12-18（UTC+8）；启动PLAN V4.17 §4.2；协议TASK_EXECUTION_PROTOCOL V0.5。
- 基线HEAD：93efe86da3dd338c773e96d3eef954a69c634c27
- B3 V1.42：7a82f6410396a44193484311eafc095c3b4c95ee
- MHKA-03：337647e00de9d1e7927eb130bc16e4465eb3d4b3
- H1/H2/H3合同：2f92da3bbdce5ae98fdd53980eb719e1bca25afb
- DATA_CONTRACT：b6ecd2cd57b3add5bf08e876c03ac79b50330595
- API_TOOL_CONTRACT：f21fdd2c134726bda7adfae4b25fd6a183438942

## 1. 前序与顺序

第五十三批EXP-007/008已完成，累计60/308。策略总表原始行序确认EXP-009正式名称为“时间线与年代表达”，位于EXP-008之后、EXP-010之前；四个步骤1.4字段此前为空。第五十三批报告/progress/PLAN V4.17曾误写EXP-009为“地图与时空比较”；本批一并追加勘误。能力ID和原始行序不变。

## 2. B3及专业设计依据

- **B3 V1.42 §11.4.9 TimeSurface：** 时间表达保留时间点/区间、年代精度、来源及证据空档；未知不得填成精确年份。
- **B3 §11.4.4 EvidenceContext：** 焦点变化时，主张、来源/修订、证据、认识/冲突状态、权利和资格同步更新。
- **B3 §11.4.12：** 当前工程差距包括通用EXP Live未消费时间轴/比较结果；专用Surface存在不等于通用EXP完成。
- **B3 §11.4.7/§11.4.13：** 时间投影、EXP消费与Session/Focus/Trail持久化分层；优先复用read_model、G5和现有Explore API。
- **MHKA-03 §4：** 区分事件发生、资料记载、图像拍摄、原件刊行、当代观察、资格有效时间；年代/区间不确定时不得捏造精确年月。
- **H1/H2/H3_AND_COMPONENTS_CONTRACT §4.1 W03：** 时间节拍轴输入有据节点、valid_range、unknown、beat_ref；只有年代无变化证据时仅显示年代标签。
- **DATA_CONTRACT §1：** map_timeline_projections是L5派生投影，须按对象身份/修订及资格消费；不是第二真源。
- **API_TOOL_CONTRACT API-018/019：** 现有空间/比较Route可返回时间投影；无充分历史时段不得伪造可比较对象。
- 策略行原有UX Contract §4.4不是唯一时间语义依据；本批以MHKA-03 §4、W03 §4.1和B3 §11.4.9为直接依据。策略行当前B3 locator仅列§3.2/附录C.1，本报告补充现行B3实际适用的§11.4.9、§11.4.4、§11.4.12。

## 3. FE/BE/DATA/E2E

### FE｜部分实现
- `ProductionTimeline.tsx` Blob `fc2a14a568a8868992f24a14835ffc81a667a796`：按实体聚合事件；确年显示数字、era精度显示“约”、无数值年份显示朝代或“年代不详”；无着录年代不画。属于Jinze专用体验。
- `EvidenceNarrativeSurfaces.tsx` Blob `388c82337af209b13f4e10e47e981bf22d956e02`：专用TimelineSurface有G5投影时调用ProductionTimeline，无投影回落冻结切片；不证明通用EXP Live。
- `ExploreWorkbench.tsx` Blob `d03155de1620c57046b149f6f838a516daabc015`：Live只提取`payload.spatialEvidence`，未消费同一响应的`timeline`。
- 结论：专用时间轴有部分实现，通用EXP Live未呈现时间轴/年代表达；时间区间、来源和证据空档的通用表达未闭合。

### BE｜部分实现
- `/api/explore/spatial/route.ts` Blob `19124b16f255e4f94f9e213fd6173afc74f8c378`返回timeline及事件计数。
- `/api/explore/spatial/compare/route.ts` Blob `bb5802694c04d57f1051b5d7f6477749ccde34f5`返回当前时间投影及覆盖计数；跨对象/跨时段查询与比较口径不完整。
- 结论：现有只读Route存在但通用EXP未消费；只准入复用，不新增平行API。

### DATA｜部分实现
- `read-model-bridge.ts` Blob `020b40af3123211432e81959641cc57f832bfc07`读取`read_model.map_timeline_projections`，连接`qualification_current`、`gate_audits`并通过`qualification_allows(...,'visual_stage',...)`执行G5资格过滤；映射entity/change_type/after_state/dynasty/year/precision。
- 时间投影基础存在，但通用EXP未消费时间投影，也未保存时间焦点/比较/Trail状态。生产数据覆盖量本批未核验。

### E2E｜NOT_VERIFIED
`stc02-c01-home-exp-journey.spec.ts` Blob `0acf9a7ec3576afa0f27031fbf8c3e0bfdf0617a`是Demo旅程并明确不访问Live API/DB/Provider。无通用EXP Live时间轴执行回执。本批未运行测试。

## 4. 独立准入结论

**PARTIAL_ADMIT_B_FE_BE_DATA_EXP_TIMELINE_PRECISION_LIVE_INTEGRATION_ONLY; KEEP_H12_G229_HOLD; KEEP_85_NOT_VERIFIED; KEEP_TIME_BOUNDARY; KEEP_EXP_E2E_NOT_VERIFIED**

- **FE：** 通用EXP Live接通当前G5合格时间投影；分别表达确年、约年、朝代/区间、未知、无着录；焦点变化同步来源/修订、证据和认识状态。Jinze专用Surface仅作参考，冻结切片不得冒充Live事实。
- **BE：** 复用现有spatial/compare只读Route和响应字段；缺少valid_range、来源/定位或可比口径时返回缺口，不补造、不新增API。
- **DATA：** 只读复用map_timeline_projections及G5资格链；不新增物理表、字段、Migration、写入或第二真源。
- **验收：** 区分事件发生/资料记载/拍摄/刊行/当代观察/资格有效时间；只有有据变化形成节点；年代无变化证据时仅显示年代标签；空档留白；比较须具共同时间口径和来源，否则标记不可比/UNKNOWN。
- **HOLD：** H-12 Live Session/Focus/Trail/Branch/Observation持久化；G229 G_HOLD_RETAINED；85 NOT_VERIFIED；保留原始纪年、精度、异文、区间和来源差异；Live E2E NOT_VERIFIED。
- 不授权新增API/Schema/Migration/RLS/GRANT/Storage、生产DB/Runtime/Provider/费用/部署操作；不运行测试，不修改代码，不解除HOLD/NOT_VERIFIED/DEFER。
- 无新增Owner产品决策；改变纪年规则、跨历法口径、资格或Session持久化须另行取得专业Owner/Reviewer授权。

## 5. 执行边界与回读

本批只读核验与文档登记，未运行测试或访问生产DB/Runtime/Provider/费用，未修改代码/API/Schema/Migration/RLS/GRANT/Storage/生产数据/部署。
写入：本报告、EXP-009策略表四字段、第五十三批报告勘误、progress、CURRENT、PLAN、AUTHORITY_INDEX。按V0.5单一原子提交并逐项回读；提交SHA不回填自身文件。
