# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第四十六批EXP-029施工准入核验报告

- **能力：** EXP-029｜空间不确定性表达
- **批次：** 第四十六批，按策略总表原始行序单项批次
- **核验日期：** 2026-12-17（UTC+8）
- **依据：** PLAN V4.09 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.4
- **核验基线HEAD：** `8f91ed7d2190e32c898cb18647ba1e0536562920`
- **策略总表Blob：** `aab4de9443db1bafc5f30c27fc7e3e9d36292464`
- **B3 V1.42 Blob：** `7a82f6410396a44193484311eafc095c3b4c95ee`
- **MHKA-03 Blob：** `337647e00de9d1e7927eb130bc16e4465eb3d4b3`
- **产品体验合同Blob：** `0db641a25048096aa31cf8e557489b5d3d06a536`
- **DATA_CONTRACT Blob：** `b6ecd2cd57b3add5bf08e876c03ac79b50330595`

## 1. 设计依据与范围

- 原始分类：第1类“设计依据完整”；责任线“继承/不新增”。
- 专业依据：MHKA-03 §4空间语义；产品体验合同§4.4五种证据约束型空间呈现；DATA_CONTRACT §7及§7.1—§7.2；B3 V1.42 X-04（EXP历史空间证据S1—S5）。
- 核心规则：文字位置、空间关系、几何主张是不同对象；Geometry is a Claim。证据不足时必须显示UNKNOWN/缺失/未验证，不得把现代坐标、视觉贴合或推测几何冒充历史空间事实。
- 本能力仅覆盖空间不确定性与证据状态的诚实呈现，不等于历史地图配准、GIS重建或空间几何验证完成。

## 2. 共享证据清单

| 来源 | Blob SHA | 读取范围 | 适用能力 |
|---|---|---|---|
| 308项唯一施工策略总表 | `aab4de9443db1bafc5f30c27fc7e3e9d36292464` | EXP-029原始分类、FE/BE/DATA/E2E、生产限制、代码路径 | EXP-029 |
| B3 V1.42 | `7a82f6410396a44193484311eafc095c3b4c95ee` | X-04｜EXP历史空间证据S1—S5；H-18；H1/H2落点 | EXP-029 |
| MHKA-03 | `337647e00de9d1e7927eb130bc16e4465eb3d4b3` | §4空间主张、Geometry is a Claim、证据/认识/有效范围 | EXP-029 |
| MOHEN_PRODUCT_EXPERIENCE_CONTRACT | `0db641a25048096aa31cf8e557489b5d3d06a536` | §4.4 S1全局配准、S2局部配准、S3锚点关联、S4解释性重建、S5原图叙事 | EXP-029 |
| DATA_CONTRACT | `b6ecd2cd57b3add5bf08e876c03ac79b50330595` | §7逻辑元数据；§7.1 H1字段映射；§7.2 H2验证与生产数据边界 | EXP-029 |
| ExploreWorkbench.tsx | `d03155de1620c57046b149f6f838a516daabc015` | #34导入；#149—150、#212—248 Live只读API接线；#601—610 Live舞台；#727—751空间证据面板 | EXP-029 |
| ExploreSpatialPanel.tsx | `50b5ff8e79a948e87df7735fb3931af10a8293c3` | 认识状态、几何状态、空间关系、位置类型、成熟度、缺失字段与证据状态呈现 | EXP-029 |
| spatial-evidence-view.ts | `24f8a7b4c4adf6b7eaf7b9686fa1e9350bdd609e` | 纯函数ViewModel；几何可渲染只接受明确true；缺字段和未验证状态回退 | EXP-029 |
| API-018 route | `19124b16f255e4f94f9e213fd6173afc74f8c378` | Session认证、只读读取、private no-store、401/503失败关闭 | EXP-029 |
| historical-space-evidence-repository.mjs | `ac6a24c522a231838e02b7d6fce70d7095c6ddbb` | 缺失物理字段列表；geometryRenderable固定false；几何验证/重建未实现 | EXP-029 |
| H1 Migration | `9012cbabb3491e89274df5ba88de198808306737` | claim-evidence关系表及read_historical_space_evidence只读函数 | EXP-029 |
| H2 Migration | `406fe973405be7ced1d90a798f80f0038a6118ac` | topic-scoped coverage、文字位置、缺失字段、geometryRenderable=false | EXP-029 |
| 基础World Objects Migration | `879b3da0932017d128ca6c6bf99909fcc17bb6e7` | historical_spatial_slices/features/anchors基础结构 | EXP-029 |
| 空间证据ViewModel单测 | `87f6c7a868a65100ff312710e39495a2c87a1847` | 空数据、缺字段、文字位置、未验证几何不渲染 | EXP-029 |
| 空间证据E2E测试 | `215e5f219afad8aac0c1694b93fdb26c53b656a6` | 仅认证API 401拒绝测试，不覆盖完整Live浏览器旅程 | EXP-029 |

## 3. 当前main逐层核验

- **FE｜已实现（限诚实状态呈现）：** 当前main的ExploreWorkbench已导入ExploreSpatialPanel；仅LIVE分支请求GET /api/explore/spatial，消费spatialEvidence并在“依据与原件”中渲染。401/403/5xx、空数据和缺失字段如实表达；Demo数据不会注入Live。B3 V1.42 X-04段落仍记录了一个较早快照（当时UI尚未接线）；当前main的ExploreWorkbench Blob已显示接线，故FE状态以当前main代码为准，设计边界仍以B3/体验合同为准。
- **BE｜已实现（只读证据服务）：** API-018要求Session认证，读取readProductionRelationSummary与historical-space-evidence repository；返回private no-store；失败返回401/503。Repository仅读取world.read_historical_space_evidence，不把文本位置转坐标。
- **DATA｜已实现（证据关联及状态字段，不等于几何）：** H1建立world.historical_space_claim_evidence，support_type限定supports/contradicts/contextualizes；H1/H2函数返回来源、版本、定位、空间适用性、权利元数据和认识状态缺口。Repository明确将geometryRenderable设为false，并返回七项缺失物理字段；H2 Migration亦显式返回geometryValidationStatus=NOT_IMPLEMENTED、mapProjectionStatus=NOT_IMPLEMENTED。
- **E2E｜NOT_VERIFIED：** 单元测试验证ViewModel诚实呈现；现有Playwright测试只验证未认证请求返回401。本批未运行测试，未取得已登录Live浏览器空间证据旅程执行回执。
- **生产证据边界：** B3/DATA_CONTRACT的2026-12-03 H2记录曾报告历史空间主张0、主张—证据关联0、空间适用证据0、PostGIS未安装。该数字是既有带日期证据，不是本批实时查询；本批未连接生产数据库或Runtime，不将其冒充当前生产状态。
- **H-18：** B3 X-04保持PARTIAL/BLOCKED_REAL_DATA，只阻断依赖真实空间数据/几何方法的高级能力，不阻断基本状态呈现。解除高级能力HOLD需要真实来源/版本/定位/权利、主张—证据关联、空间适用性、方法/范围/控制依据/CRS/精度/不确定性及生产正向验证。

## 4. 独立准入结论

**`KEEP_IMPLEMENTED_NO_NEW_TASK; KEEP_LIVE_E2E_NOT_VERIFIED; KEEP_G229_G_HOLD; KEEP_H18_PARTIAL_BLOCKED_REAL_DATA`**

- **继承范围：** 保留当前FE/BE/DATA空间证据状态展示、只读API、证据关联和几何失败关闭行为；不新增设计或工程任务。
- **不代表：** 不代表历史地图配准、S1—S4几何能力、GIS重建、空间投影或真实数据覆盖已完成；S1—S5按各自证据条件启用，缺少依据时保持UNKNOWN/禁用。
- **限制：** H-18仍为PARTIAL/BLOCKED_REAL_DATA；G229保持G_HOLD_RETAINED；PostGIS和几何验证/地图投影状态未在本批生产复核；Live E2E保持NOT_VERIFIED。不得因FE/BE/DATA基础实现而推定生产资格PASS。

## 5. 批次结论与下一项

1. EXP-029完成能力级设计依据、当前main实现和限制核验；结论为继承现有实现、不新增任务。
2. 本批未运行测试/E2E，未查询生产数据库或Runtime，未修改应用代码/API/Schema/Migration/RLS/GRANT/Storage/生产数据/Provider/部署。
3. 步骤1.4累计由50/308更新为51/308。
4. 下一项按策略总表原始行序为EXP-030｜关系不确定性表达，原始分类第5类“工程实现缺陷，但设计依据完整”，FE/BE/DATA部分实现、代码路径已定位；与本批类别和证据边界不同，应作为独立B线工程缺陷准入核验。
