# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第五十二批EXP-006施工准入核验报告

- **能力：** EXP-006｜时空连续表达
- **批次：** 第五十二批，复杂跨层能力单项核验
- **核验日期：** 2026-12-18（UTC+8）
- **启动计划：** PLAN V4.15 §4.2第一阶段步骤1.4
- **执行协议：** TASK_EXECUTION_PROTOCOL V0.5
- **核验基线main HEAD：** 8ea7488d5f459c7b050b0fc2a712410b343098e8
- **PLAN V4.15 Blob：** 63ede3a7c0905d86621ea4870ccb43559c9b6053
- **TASK_EXECUTION_PROTOCOL V0.5 Blob：** de0c191c44877294e09977efef06fb0512f97a41
- **AUTHORITY_INDEX Blob：** 5aa417f928b35af7d92551f787b81b96bfd9f74b
- **CURRENT Blob：** 1aa3afc8b58893576f73eaf6cdce40560a8f60ad
- **策略总表基线Blob：** eea7fe1e2b233001e53e37715efa882c2729030f
- **B3 V1.42 Blob：** 7a82f6410396a44193484311eafc095c3b4c95ee
- **第四步II-2能力级B3矩阵Blob：** f9822bbd4ebcf3f0114fe118a06c1cb22baa7e9a
- **步骤1.2第五批路径报告Blob：** 49e340a2738b1befbf34e7126f20b872981f0fa5
- **PDW-03 EXP正式入口Blob：** f8c27ff3402e8149b42f1b8e280e11e28da48eeb
- **PDW-03 R6/R7映射报告Blob：** f0b6c6d9edaa2983e3257244eb1f897e18771b1d
- **DATA_CONTRACT Blob：** b6ecd2cd57b3add5bf08e876c03ac79b50330595
- **API_TOOL_CONTRACT Blob：** f21fdd2c134726bda7adfae4b25fd6a183438942

## 1. 前序状态与策略行序核验

1. main HEAD为`8ea7488d5f459c7b050b0fc2a712410b343098e8`，为第五十一批EXP-005文档原子同步提交；当前PLAN V4.15、协议V0.5及策略总表Blob均已核验。
2. 第五十一批EXP-005已完成并逐文件回读，步骤1.4累计57/308；本批不重复该项。
3. 策略总表原始行序中EXP-006紧随EXP-005，位于EXP-007之前；EXP-006四个步骤1.4字段此前为空，故本批为当前唯一下一项。
4. EXP-006属于跨FE/BE/DATA的时空连续表达能力，存在共享代码与数据投影，但需要分别核对各层责任；按复杂能力采用单项批次，不与相邻能力凑批。
5. 第四步II-2矩阵EXP-006行判定为第5类“工程实现缺陷，但设计依据完整”；本批继承其设计完整结论及第二步直接代码证据，不重新开展308项审计或第三步生产触发核查。

## 2. B3设计依据、Mapping与专业合同

### 2.1 B3 V1.42现行精确依据

- **B3 §3.2 X-01：** 对象驱动探索舞台与逐边证据/时空/关系表达；规定关系端点、TypedRef、Revision、Source/Evidence、认识状态、权利/资格及未知边界。X-01是关系/证据依赖，不等于EXP-006拥有独立关系详情权限。
- **B3 §3.2 X-04：** 历史空间证据S1—S5；明确文字位置、空间关系、几何主张分离，几何验证/地图投影未实现，空间高级能力受H-18限制。
- **B3 §11.4.2：** R4单一动态主舞台；时间、空间、关系、比较、原件与未知留白按当前焦点/意图/证据动态呈现，不得退化为固定多Tab。
- **B3 §11.4.9：** TimeSurface必须表达时间点/区间/精度/来源/空档；SpatialSurface须表达空间证据与精度边界；CompareSurface需说明对象、维度、时间口径和可比性；未知/冲突必须保留。
- **B3 §11.4.12：** 当前工程差距矩阵明确记载“时间/比较/当代联系/未知”尚未形成完整动态Surface；要求按PDW-03 S02/S04/S05/S06定点实现，不以固定标签替代对象驱动表达。
- **B3 §11.4.7：** EXP API/数据/持久化合同及当前代码事实；时间投影、空间证据及Session/Focus/Trail持久化责任分层。
- **B3 §11.4.13：** 施工范围要求复用read_model/G5、现有Explore API、ExperienceEngine和explore_sessions；不创建第二真源/第二Agent。Live持久化和HOLD范围仍受专业授权门约束。
- **B3 §5.2 / B3-CL-API-001：** API目标合同与当前Route事实必须分离；不能把目标字段或API合同写成当前已上线事实。
- **B3附录C.2：** 属于B3历史自检/限制记录，不单独构成EXP-006产品行为依据。

**Mapping裁定：** EXP-006的产品行为由B3 §11.4.2、§11.4.9、§11.4.12及PDW-03 EXP-S02/S03/S04共同约束；X-01/X-04提供关系证据与空间证据依赖；B3-CL-API-001约束API目标/事实分离。不得把B3-CL-API-001单独解释为完整时空连续表达Mapping，也不得将X-01/X-04扩大为未经授权的关系或几何能力。

### 2.2 上位体验与专业合同

- **PDW-03 EXP正式入口 §14.4—§14.5：** DynamicSurfaceCanvas按当前焦点、认识任务、证据资格和媒介选择视觉表达；EXP-S02 TimeSurface表达时间演变、同时代比较和证据空档；EXP-S03 SpatialSurface表达空间、历史地图和现代地点；EXP-S04 CompareSurface表达明确发起的跨时期/跨地域比较。时间与空间是同一对象驱动舞台中的动态表达，不是固定Tab。
- **PDW-03 R6/R7 §3.1：** 时间变化、空间关系、时间节点、历史关系线索及当代生活对象均纳入10类探索意图与元素组合；候选方向必须由证据、用户意图、权利及可比性门控，不构成自动路线。
- **DATA_CONTRACT §1：** `map_timeline_projections`属于L5六类投影之一；投影消费必须携带对象身份/修订和资格引用，不能把视觉投影误作独立知识真源。
- **DATA_CONTRACT §7：** 空间表达须追溯claim/source@revision/method/valid_extent/control_basis/spatial_reference/accuracy_or_uncertainty/temporal_scope/rights/qualification/provenance；文字位置、空间关系和几何主张不能混同。该合同标记DESIGN_TARGET_NOT_APPLIED，不证明物理Schema或生产数据已经具备。
- **API_TOOL_CONTRACT §10.3：** EXP Session/Focus/Candidate/Transition/Trail/Branch/Observation/EvidenceContext的目标事件合同；写入需要event_id、idempotency_key、expected_session_version和服务端Actor。该目标合同不等于现有Live持久化已实现。
- **API_TOOL_CONTRACT API-018/019：** 现有空间读取与比较Route分别返回空间证据/覆盖和时间投影；不得伪造无充分历史时段的可比较地理对象。
- **KALC及G5资格边界：** 只消费当前有效、适用purpose/scope/consumer的来源与投影；来源/资格未闭合时显示UNKNOWN/缺口，不得绕过G5或以冻结Fixture代替生产事实。

## 3. FE/BE/DATA/E2E与当前main直接代码证据

### 3.1 FE｜部分实现

- `apps/web/app/explore/ExploreWorkbench.tsx`，Blob `d03155de1620c57046b149f6f838a516daabc015`：Live分支请求`GET /api/explore/spatial`，但响应只提取`payload.spatialEvidence`交给`ExploreSpatialPanel`；没有消费同一响应内的`timeline/entities/relations`，也没有时间与空间连续舞台。
- `apps/web/app/experience/jinze-water-net/surfaces/ProductionTimeline.tsx`，Blob `fc2a14a568a8868992f24a14835ffc81a667a796`：可按实体聚合有着录的时间事件，并按年代精度显示确年/约年/未知；它属于金泽主题体验Surface，不是通用EXP Live舞台。
- `apps/web/app/experience/jinze-water-net/surfaces/EvidenceNarrativeSurfaces.tsx`，Blob `388c82337af209b13f4e10e47e981bf22d956e02`：Jinze TimelineSurface在有生产时间投影时调用ProductionTimeline；该专用Surface不能证明ExploreWorkbench已经接入。
- `apps/web/app/experience/jinze-water-net/surfaceRegistry.tsx`，Blob `6972e2242d64f42390d354d451313c8eb65061b5`：专用体验Registry注册timeline、空间及未知Surface；它不是EXP通用Live Registry。
- **FE结论：** 时间与空间各有呈现基础，但通用EXP Live只接空间证据面板，没有将时间投影与空间变化/证据组织为同一对象驱动、可回查、保留不确定性的连续表达。FE部分实现。

### 3.2 BE｜部分实现

- `apps/web/app/api/explore/spatial/route.ts`，Blob `19124b16f255e4f94f9e213fd6173afc74f8c378`：认证后并行读取`readProductionRelationSummary(topic)`和历史空间证据Repository；响应包含`entities`、`timeline`、`relations`、`visuals`及`spatialEvidence`。路由明确不从文字位置生成坐标，不把未验证JSON作为地图几何。
- `apps/web/app/api/explore/spatial/compare/route.ts`，Blob `bb5802694c04d57f1051b5d7f6477749ccde34f5`：返回当前时间投影和覆盖计数；不能据此推定已具备跨对象、跨时段的完整时空联合编排。
- **BE结论：** 已有只读时间投影/空间证据读取路径；缺少面向EXP连续舞台的明确联合引用/消费编排。优先复用现有Route及响应字段，不新增平行API；若既有数据无法建立合法关联，则返回缺口，不得补造关系。BE部分实现。

### 3.3 DATA｜部分实现

- `apps/web/lib/read-model-bridge.ts`，Blob `020b40af3123211432e81959641cc57f832bfc07`：读取`read_model.map_timeline_projections`，并连接`control.qualification_current`、`control.gate_audits`及`qualification_allows(...,'visual_stage',...)`，只读取当前适用G5资格的时间投影。
- `DATA_CONTRACT §1`定义L5时间投影；空间证据Repository返回claim/source/evidence/temporal scope/precision/uncertainty/rights等信息。时间投影和空间证据目前是分别读取/分别表达的投影，不等于已经建立完整的时空连续叙事真源。
- 当前通用EXP没有保存时间/空间焦点变化、比较状态和连续叙事路径；完整Live Session/Trail/Branch持久化仍受H-12限制。
- **DATA结论：** 时间投影与空间证据数据基础存在；通用EXP消费关系和持久化连续路径尚未闭合。DATA部分实现。不得因合同或查询路径存在推断生产数据量、质量或资格已通过。

### 3.4 E2E｜NOT_VERIFIED

- `tests/e2e/stc02-c01-home-exp-journey.spec.ts`，Blob `0acf9a7ec3576afa0f27031fbf8c3e0bfdf0617a`：文件明确为Demo模式旅程，覆盖时间Surface切换、Focus、路径、分支和HOME返回；断言整个旅程不发起Live API/DB/Provider请求。它不证明Live时空连续表达。
- `tests/unit/stc02-spatial-evidence-view.test.ts`，Blob `87f6c7a868a65100ff312710e39495a2c87a1847`：只验证空间证据面板状态映射、几何不可渲染及缺失字段诚实呈现，不覆盖Live时间—空间联动。
- 本批未运行测试；未取得Live时间/空间同一对象联动的E2E执行回执。E2E保持NOT_VERIFIED，不据此推断未实现或已通过。

## 4. 独立施工准入结论

**PARTIAL_ADMIT_B_FE_BE_DATA_EXP_TIME_SPACE_READONLY_STAGE_INTEGRATION_ONLY; KEEP_H12_H13_H18_G229_HOLD; KEEP_85_NOT_VERIFIED; KEEP_D03_DEFER; KEEP_EXP_E2E_NOT_VERIFIED**

### 4.1 准入范围

- **FE：** 在现有ExploreWorkbench/ExplorePresentation内，将Live响应中的合格时间投影与空间证据纳入对象驱动DynamicSurface；同一Focus变化时同步当前时间范围、空间主张、来源/版本、认识状态及证据缺口。复用现有时间/空间表达能力，不把Jinze主题脚本/Fixture当作通用EXP数据。
- **BE：** 复用现有`GET /api/explore/spatial`和`GET /api/explore/spatial/compare`；在既有响应字段范围内完成只读数据映射/编排，不新增平行API。缺少合法对象/修订/时间范围关联时返回UNKNOWN/缺口，不推断历史关系。
- **DATA：** 只读复用`read_model.map_timeline_projections`与历史空间证据Repository；保持G5当前资格、purpose/scope/consumer及来源修订约束。不新增物理表、字段、Migration、写入或第二知识真源。
- **验收要求：** 时间点/区间/精度/来源/空档与空间主张/空间适用范围/权利/资格可回查；只有同一TypedRef/Revision及有依据的时空关联才可连续表达；无证据时显示UNKNOWN；不把文字位置转换为坐标，不渲染未经验证几何，不把并置关系说成因果。Live E2E须另有获授权的真实运行证据后才能改变状态。

### 4.2 禁止范围与未解除限制

- **H-12：** 完整Live Session/Focus/Trail/Branch/Observation持久化继续HOLD；本批不准入任何新Schema/API事件写入或数据库迁移。
- **H-13/X-01：** 关系详情及逐边Source/Evidence/端点Revision/归属校验未闭合前，不把关系演化呈现为已验证历史关系；现有423 fail-closed保持。
- **H-18/X-04：** 空间高级几何验证/配准/地图投影继续PARTIAL/BLOCKED_REAL_DATA；不补造坐标、控制点、历史边界、精度或来源权利。
- **G229：** G_HOLD_RETAINED；85历史触发保持NOT_VERIFIED；D-03保持DEFER。不得以本批代码读取事实解除任何生产资格/关系HOLD。
- 不授权新增API、Schema、Migration、RLS/GRANT、Storage、生产DB/Runtime/Provider/费用/部署操作；不运行测试或生产验证；不修改应用代码。
- API_TOOL_CONTRACT/DATA_CONTRACT的目标合同不等于当前Route/物理Schema/生产数据已应用；不得把Demo、Fixture、Jinze主题体验或单元测试认定为Live生产证据。

### 4.3 Owner与专业责任

本批依据已签收的EXP设计和现行B3合同形成定点整改要求，不涉及新增产品决策，未发现必须暂停并提交Owner的产品政策问题。若后续实现需要新增API、Schema、持久化、RLS/GRANT、生产资格或空间方法/几何专业决策，须先取得相应专业Owner/Reviewer授权；本批不替代其签发职责。

## 5. 本批执行边界

本批只读核验与文档登记。未运行测试；未访问生产数据库、Runtime、Provider或费用数据；未修改代码、API、Schema、Migration、RLS/GRANT、Storage、生产数据或部署；未解除任何HOLD/NOT_VERIFIED/NOT_RUN/DEFER。

## 6. Git同步与回读

- **提交前main HEAD：** 8ea7488d5f459c7b050b0fc2a712410b343098e8
- **本批写入：** 本报告；策略总表EXP-006行四个步骤1.4字段；progress追加记录；CURRENT唯一断点；PLAN实际计数/下一项；AUTHORITY_INDEX导航断点。
- **提交纪律：** 按V0.5以Blob/Tree/Commit更新同一main HEAD；本批提交SHA不回填本批报告或progress自身。
- **回读验收：** 核对报告路径、EXP-006能力ID、策略表四字段、58/308、下一项EXP-007、文件Blob SHA及CURRENT/PLAN/AUTHORITY_INDEX一致性；未完成回读不得标记批次完成。
