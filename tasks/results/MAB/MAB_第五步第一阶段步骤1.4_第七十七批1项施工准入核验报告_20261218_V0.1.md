# MAB第五步第一阶段步骤1.4｜第七十七批 KNO-018 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0
- 分支：main
- 起始HEAD：91018e7bb78e117cbdea1d3f260c5b0ae5360c2b
- 执行依据：PLAN V4.40 §4.2；TASK_EXECUTION_PROTOCOL V0.5
- 能力：KNO-018｜空间主张管理
- 批次类型：单项独立施工准入核验（设计依据继承；不新增A/B/C任务）
- 步骤1.4计数：83/308 → 84/308
- 策略总表原始行序下一项：KNO-019｜视觉材料身份管理

## 1. 核验结论

**KEEP_INHERIT_NO_NEW_TASK_PRESERVE_ENGINEERING_PRODUCTION_HOLD**

KNO-018按第五批C分类及策略总表保持第1类“设计依据完整”。B3 V1.42 §19.12/§19.14已完整规定TextualPositionClaim、SpatialRelationClaim、GeometryClaim三类空间主张分离，ClaimRevision版本化、CRS/坐标来源/控制依据/误差/有效时期、证据与权利、G3用途分离、地图消费者边界及撤权/身份变化后的定向失效。本批不重复补充B3，不新增A线设计任务，也不单独派发B线工程整改任务。

**空间位置能显示，不等于历史空间主张和几何验证已经建立。** 当前API-018为登录态只读接口；空间Evidence Repository明确把文字位置、空间关系、几何主张分开，并将`geometryRenderable=false`、`geometryValidationStatus=NOT_IMPLEMENTED`、`mapProjectionStatus=NOT_IMPLEMENTED`作为失败关闭状态。前序生产观察`world.historical_space_claims`为0条、PostGIS未安装；106条实体中98条spatial_scope非空但仅有textual_position键，89条relation_claims的space_scope为空对象，MaterialEvidence的spatial_applicability全部NULL。EXP空间证据ViewModel能够诚实显示无主张、缺失字段和不可渲染状态；当前地图组件主要展示有来源的当前锚点和人文拓扑关系，不是历史几何验证/重建工作台。E2E测试仅验证未登录401，单元测试为无DB纯函数；没有取得登录态真实空间主张/几何验证E2E回执，E2E保持NOT_VERIFIED。

## 2. 设计依据与权威边界

- 唯一施工计划：PLAN V4.40 §4.2第一阶段步骤1.4；本批仅作逐项准入核验。
- 唯一策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，执行前Blob `d7d754299bdcfe729c31e3bdb8f93b27133cc383`；KNO-018为第1类、`INHERIT_READY_NO_DESIGN_REPEAT`。
- 第五批C分类：`tasks/results/MAB/MAB_第四步全平台补充_第五批C_联合能力映射与B3七类分类_20261215_V1.0.md`，Blob `d8c323319925dca6554a87a22e3d4657b68a6186`，#L104。
- 步骤1.3复核：`tasks/results/MAB/MAB_第五步第一阶段步骤1.3_308项策略总表复核报告_20261217_V0.1.md`，Blob `190440fa469f6a9dedc4bbe4c522f54621afb8a7`，#L82。
- 唯一B3：`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`，V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`，§19.12/§19.14。
- 三类空间主张：TextualPositionClaim保留原文、方向参照、单位、记载时期与不确定性；SpatialRelationClaim表达实体间有方向/时间/依据的空间关系；GeometryClaim必须有CRS、坐标来源、控制依据、误差/精度、方法版本、有效时期、权利和G3资格。三者不可相互替代。
- 依赖边界：KNO-018复用KNO-003 MaterialEvidence/ReadUnit、KNO-014 EntityRevision、KNO-016关系主张、KNO-017时间主张及G3用途资格；Mapping未建立/待核实不得推定无依赖。
- 策略表既有关系记录79已由第四步反向审查确认并按规则继承；不重复第四步关系审查。

## 3. 当前main代码与数据证据

### 3.1 FE：诚实显示空间证据状态，不伪造历史几何

- `apps/web/lib/spatial-evidence-view.ts`，Blob `24f8a7b4c4adf6b7eaf7b9686fa1e9350bdd609e`：纯函数ViewModel把API-018负载映射为no_spatial_claims或claims_present_unverified；保留NOT_RECORDED、UNVERIFIED_CLAIM_ONLY、RELATION_ONLY_NOT_GEOMETRY、缺失物理字段和证据资格状态，不生成坐标/地图几何。
- `apps/web/app/experience/jinze-water-net/surfaces/SpatialSurfaces.tsx`，Blob `d91d6f6be7a322b005ed80df4b6d8ca668dfff41`：CurrentMapSurface只投影有来源、与图框GCJ-02坐标系一致的当前对象锚点；明确没有水道/道路/POI线面几何时不画。RelationalSpaceSurface表达拓扑/语义关系，不把关系符号当作历史几何。
- 当前定位到的空间FE能够展示当前锚点、拓扑关系和未验证空间证据状态；未发现完整历史空间主张创建、Revision修订、控制点管理、几何验证和G3用途申请工作台。

### 3.2 BE：API-018登录态只读，空间服务明确不做几何转换

- `apps/web/app/api/explore/spatial/route.ts`，Blob `19124b16f255e4f94f9e213fd6173afc74f8c378`：GET要求登录态，使用签名数据库Session调用历史空间Evidence Repository；不提供写入、几何验证或坐标转换。服务不可用时返回503。
- `packages/data-access/src/historical-space-evidence-repository.mjs`，Blob `ac6a24c522a231838e02b7d6fce70d7095c6ddbb`：只读调用`world.read_historical_space_evidence`；明确不将文字位置或空间关系转换为几何；geometryStatus只区分NO_GEOMETRY_CLAIM/UNVERIFIED_CLAIM_ONLY，geometryRenderable恒为false；缺失method_ref、valid_extent、control_basis、spatial_reference、epistemic_status、rights_and_qualification_refs、claim_provenance等字段。
- Repository在PostGIS未安装、没有空间适用Evidence或无主张时返回相应gaps；`geometryValidationStatus`和`mapProjectionStatus`均为`NOT_IMPLEMENTED`。这是诚实失败关闭，不是可用的几何生产/验证服务。
- `apps/web/app/api/explore/spatial/compare/route.ts`为时间投影只读比较入口，不构成空间几何主张或多时段空间重建服务。

### 3.3 DATA：历史空间主张为零，实体文字位置不等于空间主张

- 前序生产观察：`world.historical_space_claims`为0条；PostGIS未安装；106条`world.entities`中98条spatial_scope非空，但JSON键仅`textual_position`；89条`world.relation_claims`的space_scope均为空对象；`evidence.material_evidence.spatial_applicability`全部NULL。
- `spatial_scope.textual_position`仅能证明有文字位置记录，不能作为GeometryClaim或历史坐标；关系的space_scope为空不能推断关系必然错误，只能说明当前没有足够的空间适用范围记录。
- B3指出旧`historical_features`/`historical_feature_anchors`/`historical_change_records`属于旧历史空间切片/工程域，不与`world.historical_space_claims`自动等同；本批不做跨域合并或自动晋级。
- 本批未重新查询生产数据库；0/98/89及spatial_applicability NULL均作为前序审计快照继承，不描述为本批实时值。

### 3.4 E2E：只证明鉴权与ViewModel诚实映射

- `tests/unit/stc02-spatial-evidence-view.test.ts`，Blob `87f6c7a868a65100ff312710e39495a2c87a1847`：纯函数无DB测试，覆盖无主张、缺失字段、geometry不可渲染及状态映射。
- `tests/e2e/stc02-explore-spatial-evidence.spec.ts`，Blob `215e5f219afad8aac0c1694b93fdb26c53b656a6`：仅验证未登录请求API-018返回401；测试注释明确Live空间表面在H-13/G5资格门关闭前保持HOLD。
- 本批未运行测试、未连接生产数据库；没有取得登录态真实空间主张读取、写入、CRS/控制点/误差校验、几何验证、G3用途资格或撤权失效传播的E2E回执。E2E保持`NOT_VERIFIED`。

## 4. 依赖、准入范围与限制

- **设计：** B3 V1.42 §19.12/§19.14完整；不新增A线设计补充。
- **工程：** 继承API-018登录态只读、历史空间Evidence Repository、ViewModel诚实状态和CurrentMap/RelationalSpace现有显示；不新增B线整改任务，不在本批新增空间Schema/Migration/PostGIS/GeometryValidation服务。
- **空间边界：** TextualPosition、SpatialRelation、GeometryClaim分离；文字位置不强制GIS化，空间关系可在无坐标时表达，未验证GeometryClaim不得变成GeoJSON/地图叠层。
- **几何边界：** 带坐标GeometryClaim必须具备CRS/轴顺序/单位、坐标来源、控制点/独立检查点、配准模型/残差/误差、有效范围、方法版本、来源和权利；缺关键字段继续UNVERIFIED/HOLD。
- **生产：** 0条历史空间主张、PostGIS未安装、98/106实体文字位置、89条关系space_scope为空、Evidence spatial_applicability NULL均为前序审计快照；本批未重新查询、不补造坐标。
- **依赖：** 继承KNO-003/KNO-014/KNO-016/KNO-017及G3资格合同；Mapping未建立仍为待核实，不得推定无依赖；不重复第四步审查。
- **Gate与授权：** 不签发G3，不解除H-13/G229=`G_HOLD_RETAINED`及其他既有HOLD/NOT_VERIFIED；空间主张写入、几何验证、PostGIS、Schema/Migration/RLS/GRANT、Storage、Runtime、Provider、费用、部署均不在本批授权内。
- **Owner：** 不新增Owner决策；本报告不是正式独立Reviewer或专业Gate签署。

## 5. 最终准入结论

**KEEP_INHERIT_NO_NEW_TASK_PRESERVE_ENGINEERING_PRODUCTION_HOLD**

继承既有完整设计依据和当前部分实现；不重复补图、不新增A/B/C施工任务。继续保持文字位置/空间关系/几何主张分离、geometry不可渲染、PostGIS与几何验证未实现、历史空间主张生产记录为零及G3用途资格HOLD，等待其既定处理主线与专项授权。

## 6. 自检

- [x] 按策略总表原始行序核对KNO-018，未跳项；下一项为KNO-019。
- [x] 核对B3 V1.42 §19.12/§19.14，不重复设计。
- [x] 直接读取当前main的空间Evidence Repository、API-018、Spatial ViewModel、SpatialSurfaces和单元/E2E测试并记录Blob SHA。
- [x] 区分文字位置、空间关系、GeometryClaim、当前地图锚点与历史空间主张。
- [x] 不将旧历史空间切片表自动晋级为world.historical_space_claims，不将文字位置转换为坐标，不将测试定义解释为生产E2E PASS。
- [x] 未运行测试，未连接/写入生产数据库，未修改代码、Migration、PostGIS、权限、Storage、Runtime、Provider或部署。
