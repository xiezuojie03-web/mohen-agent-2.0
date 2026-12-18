# MAB第五步第一阶段步骤1.4｜第五十六批EXP-011施工准入核验报告

- **能力：** EXP-011｜对照与比较
- **批次：** 第五十六批，单项独立核验
- **日期：** 2026-12-18（UTC+8）；启动PLAN V4.19 §4.2；TASK_EXECUTION_PROTOCOL V0.5
- **核验基线main HEAD：** 9fbe03d6f32f09aba3b103630fc2cbefd282348a
- **B3 V1.42 Blob：** 7a82f6410396a44193484311eafc095c3b4c95ee
- **PDW-03 EXP设计入口Blob：** f8c27ff3402e8149b42f1b8e280e11e28da48eeb
- **H1/H2/H3组件合同Blob：** 2f92da3bbdce5ae98fdd53980eb719e1bca25afb
- **EXP-011步骤1.2路径报告Blob：** 7e74eae43e3a31f5326d07870530714ab9f21eea
- **EXPERIENCE_CONTRACT Blob：** 9d001366ffaf8a262abc7883cc5885e0e15bc495

## 1. 前序与策略行序

第五十五批EXP-010已完成并回读，步骤1.4累计62/308。策略总表原始行序中EXP-011紧随EXP-010，下一行是EXP-013（EXP-012此前已完成），因此本批只执行EXP-011，不按数字顺序推断下一项。EXP-011四个步骤1.4字段此前为空。

## 2. B3设计依据、Mapping与专业合同

- **B3 V1.42 §11.4.9 CompareSurface：** 比较必须明确比较对象、维度、时间口径、证据和可比性；两侧独立来源，不把并置关系解释成因果；不可比对象不得强行对齐。
- **B3 V1.42 §11.4.4：** ComparisonSet是探索知识对象，必须通过TypedRef/来源引用标识；比较关系须说明对象、维度、时间口径和可比性；Focus、Claim、SourceVersion、EvidenceContext、Rights/Qualification保持一致。
- **B3 V1.42 §11.4.12：** 时间/比较/当代联系/未知仍未形成完整动态Surface；要求按需对象驱动表达，不以Demo或固定标签代替Live能力。
- **B3 V1.42 §11.4.13：** 复用现有EXP工作面、read_model/G5和现有Explore API；不新增第二Agent或第二知识真源。
- **PDW-03 EXP-S04 CompareSurface：** 输入比较对象、维度、时间口径和证据，输出并置或差异视图；用户选择维度、增删对象并查看差异依据；对象数量受视域约束，每侧独立来源，不暗示因果。
- **PDW-03比较情境/规则：** 比较要说明范围、时间口径、材料可比性和不成立的推论；不能把两份材料并排当作已完成比较。
- **H1/H2/H3_AND_COMPONENTS_CONTRACT §4.1 W06：** 比较输入为两组被比较对象、时间/语义/来源范围；必须看出异同及不可比项；材料不可比时退回并列描述，不做强行对齐。
- **EXPERIENCE_CONTRACT：** map.compare、time.compare、image.compare为交互动作语义；动作名称不等于已有比较服务或持久化已实现。
- **定位说明：** 策略总表现有UX Contract §4.4指针对应可定位的历史空间证据呈现，不作为比较能力唯一直接条款。本批以B3 §11.4.9/§11.4.4、PDW-03 EXP-S04及W06为比较行为直接依据；不改变既有B3设计完整结论。

## 3. FE/BE/DATA/E2E与当前main代码证据

### FE｜部分实现

- `apps/web/app/explore/ExploreSurface.tsx`，Blob `73ee1fa1b7b62ac35445ffc4e1c9abd9b5906f62`，L199-L253：Demo CompareSurface可选择当前对象与其连接对象，显示双方时代/区域/来源，并提示不同口径不构成因果；无第二对象时说明需独立身份与来源。
- `apps/web/app/explore/ExploreWorkbench.tsx`，Blob `d03155de1620c57046b149f6f838a516daabc015`：Live分支L603-L642没有比较对象/维度选择和CompareSurface；Demo分支L768-L835包含本地路径/比较交互。
- 策略表另记Jinze专用冲突/时间比较Surface，但专用主题体验不等于通用EXP Live。
- **FE结论：** Demo/专用体验存在局部比较呈现；通用Live EXP缺少比较UI与显式维度/对象选择。FE部分实现。

### BE｜部分实现

- `apps/web/app/api/explore/spatial/compare/route.ts`，Blob `bb5802694c04d57f1051b5d7f6477749ccde34f5`：GET无比较对象/维度参数，仅返回当前`timeline`及timelineEventCount/entityCount/relationCount覆盖计数；它不是通用跨对象、跨地域、同时代比较服务。
- **BE结论：** 现有只读时间/空间投影接口可供有限消费，但跨对象比较查询、对齐和差异生成服务未定位。不得把当前Route改写为已具备比较服务；新增API不在本批授权范围。

### DATA｜部分实现

- 当前G5 world/timeline projections、entities/relations及conflict data可提供局部比较素材。
- 未定位Live比较任务、ComparisonSet对象集合、比较维度、比较结果及来源版本的统一持久化记录；H-12仍限制完整Session/Focus/Trail/Branch持久化。
- **DATA结论：** 有可读取的比较素材，缺少通用Live比较上下文/结果闭环。只准入既有合格数据的只读消费与临时UI选择，不准入持久化比较记录或新Schema。

### E2E｜NOT_VERIFIED

- `tests/e2e/stc02-c01-home-exp-journey.spec.ts`，Blob `0acf9a7ec3576afa0f27031fbf8c3e0bfdf0617a`覆盖Demo compare Surface，不访问Live API/DB/Provider。
- `tests/e2e/stc02-explore-spatial-evidence.spec.ts`，Blob `215e5f219afad8aac0c1694b93fdb26c53b656a6`只验证未登录401，不覆盖Live比较。
- 本批未运行测试；Live纵向、横向、跨地域、同时代和跨对象比较E2E保持NOT_VERIFIED。

## 4. 独立施工准入结论

**PARTIAL_ADMIT_B_FE_DATA_EXISTING_READONLY_COMPARE_UI_ONLY; HOLD_BE_CROSS_OBJECT_COMPARE_SERVICE; KEEP_H12_G229_HOLD; KEEP_85_NOT_VERIFIED; KEEP_TIME_BOUNDARY; KEEP_EXP_E2E_NOT_VERIFIED**

### 4.1 准入范围

- **FE：** 在现有ExploreWorkbench/ExplorePresentation中准入Live比较入口及CompareSurface有限适配；只允许用户明确选择的对象/维度，且两侧均有独立TypedRef、Revision、Source/Evidence和当前资格时呈现比较。
- **BE：** 只允许复用当前已存在的只读spatial/compare Route及其真实字段；当前compare Route仅有时间投影/覆盖计数，不准入新的跨对象/跨地域比较服务或平行API。现有接口不能提供合法比较输入时，必须显示不可比较/缺口。
- **DATA：** 只读消费当前G5合格world/timeline/entities/relations/conflict projections；比较对象集合与维度可暂存于当前页面内存，不得写入Live Session或新增持久化记录。
- **验收要求：** 每侧对象身份/修订/来源独立可回查；比较维度、时间范围和来源口径明确；材料不兼容时标记INCOMPARABLE并退回并列描述；没有共同口径时不生成定量差异；并置不暗示传播、先后或因果；用户必须明确选择比较对象和维度。

### 4.2 禁止范围与未解除限制

- **BE服务限制：** 通用跨对象/跨地域/同时代比较查询、对齐、差异生成服务未实现且需要新增/变更API，当前不准入；须另行取得API/专业Owner授权后再评估。
- **H-12：** Live Session/Focus/ComparisonSet/Trail/Branch持久化继续HOLD；本批不准入新Schema/API事件写入或迁移。
- **G229：** G_HOLD_RETAINED；85历史触发保持NOT_VERIFIED；跨域关系/来源范围未闭合，不得推定无依赖。
- **时间边界：** 保留原始时间精度、时间口径、区间和来源差异；不得把并置或相似性变成历史因果。
- **E2E：** Live比较E2E NOT_VERIFIED；Demo/Fixture和Jinze专用比较不能替代通用EXP生产证据。
- 不授权新增API、Schema、Migration、RLS/GRANT、Storage、生产DB/Runtime/Provider/费用/部署操作；不运行测试、不修改代码、不解除HOLD/NOT_VERIFIED/DEFER。

### 4.3 Owner与专业责任

本批FE/DATA有限只读范围依据已签收B3设计，不需新增产品决策。跨对象比较服务需要新增/变更API、比较数据合同或持久化时，必须提交相应Owner/API/Data专业责任方授权；本批不替代其签发。

## 5. 执行边界与回读

本批只读核验与文档登记；未运行测试、未访问生产DB/Runtime/Provider/费用，未修改代码/API/Schema/Migration/RLS/GRANT/Storage/生产数据/部署。
写入本报告、EXP-011策略表四字段、progress、CURRENT、PLAN、AUTHORITY_INDEX；按V0.5原子提交并逐项回读。提交SHA不回填本批自身文件。
