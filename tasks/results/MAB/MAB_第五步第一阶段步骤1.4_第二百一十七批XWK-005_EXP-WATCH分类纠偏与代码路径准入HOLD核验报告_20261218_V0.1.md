# MAB第五步第一阶段步骤1.4｜第二百一十七批 XWK-005 EXP→WATCH 分类纠偏与代码路径准入HOLD核验报告

- 日期：2026-12-18（UTC+8）
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 起始main HEAD：`a18993f8ee097c783cca7adf9d3705d0f387f1d6`
- 唯一施工计划：PLAN V5.88 §4.2第一阶段步骤1.4
- 执行协议：TASK_EXECUTION_PROTOCOL V0.5；AUTHORITY_INDEX §4.4
- 策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，写入前Blob SHA `9e19d9f717da58d9d9a6fa42d433ccc99c97f800`
- B3唯一施工图：V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`

## 1. 本批对象与顺序
- 严格承接第二百一十六批XWK-004（策略总表原始行293）。
- 本批唯一对象：XWK-005｜EXP→WATCH（策略总表原始行294）。
- 原始行295的XWK-006是下一项；不得按能力ID数字顺序重排。
- 本批只做施工准入核验与分类证据校准，不实施代码、Schema、Migration、DB/RLS/GRANT、Storage、Runtime、Provider、生产数据或部署变更。

## 2. 当前B3 V1.42直接设计依据
- §11.9.1明确列出C-03｜EXP↔WATCH，定义用户从EXP Focus/Source打开作品，或从WATCH明确继续探索的双向交接。
- C-03明确输入：explorationSessionId、focusRef、evidenceRefs、workId、revisionId、chapterRef/timecode、sourceSurface、ReturnAnchor；仅传可公开/可读TypedRef。
- 目标端处理：WATCH验证公开作品与章节；EXP验证Focus/Source权限；双方返回明确接收回执；失败返回拒绝/过期状态。
- 返回与恢复：WATCH→EXP取消/失败回到原作品/章节；EXP→WATCH返回原Focus/Trail位置；Checkpoint过期不得恢复旧权限。
- 责任与依赖：STC-05负责WATCH端，STC-02负责EXP端；依赖STC-02 EXP、H-13证据边和W-01。
- §11.9.2进一步定义沿用G-05既有ContextEnvelope/Receipt的最小追踪信息、精确TypedRef、身份/Owner/Grant/Revision/G5/rights复核、失败恢复、可追溯性及用户明确触发验收。
- §11.4.10明确EXP↔WATCH接口兼容边界：WATCH→EXP传精确WorkRevision、chapterRef/播放时码、合法对象/来源引用及WATCH ReturnAnchor；返回时重验PublishedPointer、Revision、rights/qualification。
- C-03是连接Mapping/合同标识，不是B3稳定条款ID；本报告不把C-03伪装为能力专属稳定条款ID。

## 3. 分类纠偏
第四步2026-12-15分类文件第129行将XWK-005列第7类，理由是未找到能力ID级精确条款/未建立可验证关系。当前B3 V1.42已存在C-03直接连接合同，原“无设计依据/仅证据不足”的第7类依据不再成立。按分类标准V0.5，第5类用于设计依据完整但FE/BE/DATA等存在工程差异的能力。本项Live差异为EXP侧对象到公开WorkRevision映射与入口仍为Demo/未接通、缺Live handoff service/交接记录；WATCH目标端精确Revision/G5/rights能力部分继承。因此将XWK-005由第7类纠正为第5类，进入B线工程缺陷处理范围，不重开B3补图。
分类统计调整为36/3/0/42/173/15/39；步骤1.3原始历史统计36/3/0/41/172/15/41保留。

## 4. 代码路径与准入判断
- 策略行描述了ExploreWorkbench、linkForExpObject、buildWatchHref/parseWatchEntry、published_pointers和WATCH session等模块/对象，但没有XWK-005当前main的FE/BE/DATA精确文件、代码段和Blob SHA。
- 步骤1.2第十二批路径定位报告Blob `5ba578dae3ec5eb1fdf82d71329084343f8304ca`包含XWK-001、XWK-002、XWK-006等10项，不包含XWK-005。
- 不以XWK-006路径、模块名称或相邻能力实现代替XWK-005直接定位；不臆造文件路径。
- 因分类纠正为第5类后，B线工程准入仍须满足直接路径定位。本批结论：`HOLD_DIRECT_CODE_PATH_LOCATION_REQUIRED`。先补XWK-005自身FE/BE/DATA路径定位，再依据精确落点重新判断B线具体整改范围。

## 5. 依赖与限制
- 依赖：STC-02 EXP源端、STC-05 WATCH目标端、W-01 PublishedPointer/精确Revision、G5资格与rights/consumer/purpose/scope复核、H-13证据边。
- G229保持G_HOLD_RETAINED；A_G=G；85项历史触发NOT_VERIFIED；E2E NOT_VERIFIED。
- H-13、W-01/G5/rights及所有既有HOLD/DEFER/NOT_VERIFIED状态不因本次分类纠偏而解除。
- 本批未运行测试、E2E、CI或构建；未执行生产请求、数据库操作、Migration、权限变更、Runtime、Provider或部署。

## 6. 策略总表登记
仅更新XWK-005对应行：分类第7类→第5类；设计依据定位B3 V1.42 §11.9.1 C-03/§11.9.2/§11.4.10；B3稳定条款ID留空；代码路径标记未定位；步骤1.4四字段登记HOLD、限制及本报告定位。CSV仍为39列，其余能力行不改。

## 7. 本批结果
- 步骤1.4正式累计：293/308（含HOLD结果）。
- 四字段全空：15项；部分写入：0。
- 当前下一项：XWK-006（策略总表原始行295）。
- 本批不构成XWK-005代码实施授权，不改变任何生产、专业Gate或Owner验收状态。
