# 墨痕2.0｜MAB第五步第二阶段｜G5 EXP对象/空间/Trail范围核定及工作包分解报告

版本：V0.2｜日期：2026-12-20（UTC+8；G5五包全部准出）
核验HEAD：c80219a46adced042645cfae986b7db4b7629611
唯一施工计划：PLAN V6.21
执行协议：TASK_EXECUTION_PROTOCOL V0.8
G1—G7共享工程对象范围依据：CP-5 V2.1
308项最终处置策略表：V0.2
B3起始正文：V1.59

## 1. 范围核定结论

**G5范围核定完成；工作包分母为5。**

G5不是32项能力各自拆成32个工作包，也不是按历史STC-02任务编号直接恢复旧任务。G5按CP-5 V2.1所定义的共享工程对象——对象、关系、事件、空间证据、Explore Session、Checkpoint和Owner会话——结合B3现有X-01—X-04、B3-CL-API-001、B3-CL-HOST-001、跨工作面C-01/C-03及XWK-001/004/005/008责任边界、当前main实际代码调用链和共享工程落点，形成5个互不重复的MAB工作包。

G5工作包分母5；当前已准出0、剩余5。当前唯一下一工作包为WP-G5-01。工作包顺序为WP-G5-01→WP-G5-02→WP-G5-03→WP-G5-04→WP-G5-05；当前组未闭环前不跳入G6。

## 2. 权威输入与事实基线

| 输入 | 当前有效事实 |
|---|---|
| main | c80219a46adced042645cfae986b7db4b7629611 |
| PLAN | tasks/implementation/MAB/PLAN.md，正文V6.21 |
| TASK_EXECUTION_PROTOCOL | 当前权威路径下V0.8 |
| CP-5 | tasks/results/MAB/MAB_第五步第一阶段CP-5_第二阶段首批STC06施工输入与阶段门核对报告_20261219_V1.0.md；正文含G1—G7共享工程对象范围映射V2.1 |
| 308项策略表 | tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv；当前main Blob SHA 8c1fff38ab6f3100313ac20e60cb1adcdc72babb；共308数据行，其中EXP能力ID 32项 |
| B3 | tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md；正文V1.59，Blob SHA 2bc2e9eb6f1b8d835e18b7747616dfb17deb6fef |
| EXP原始专业规范 | tasks/implementation/PDW/唯一设计初稿交付包/技术规范/EXP/EXP探索导演与探索对象状态技术规范_V1.1.md，Blob SHA 1defe6824136befda326052ea08c9e30cb74a288 |
| 共享工程落点聚合 | tasks/results/MAB/MAB_308项能力共享工程落点聚合初筛_20261219_V0.1.md；仅作为路径交叉引用初筛，不替代当前main调用链核验 |
| 已完成相邻组 | G4范围报告V0.9、WP-G4-03、WP-G3-05及G1/G2既有范围/准出成果；按其明确的源端/目标端责任直接继承，不重复审查 |

CP-5 V2.1将G5定义为“EXP对象/空间/Trail”，原专业责任STC-02；关联对象、关系、事件、空间证据、Explore Session、Checkpoint和Owner会话。CP-5特别要求EXP-017按B3-CL-HOST-001定位，不为填充Mapping母集虚构能力关系。

## 3. 308项能力母集核对

当前308项策略表中EXP能力共32项，分类分布如下：

| 第四步最终分类 | 数量 | G5处置原则 |
|---|---:|---|
| 1 设计依据完整 | 2 | KEEP既有设计/实现，不因E2E未运行而重做 |
| 4 设计依据部分覆盖 | 1 | 仅按既有准入形成有限设计补充 |
| 5 工程实现缺陷、设计依据完整 | 17 | 按既有B线准入范围形成定点整改依据；保留HOLD/依赖 |
| 7 证据不足、待核实 | 12 | KEEP_UNVERIFIED_NO_NEW_TASK；不按主题相似推断Mapping |
| **合计** | **32** | **32项全部有明确处置归属** |

### 3.1 纳入5个工作包的能力

| 工作包 | 能力ID | 原处置边界 |
|---|---|---|
| WP-G5-01 | EXP-001、EXP-002、EXP-004、EXP-006、EXP-009、EXP-011、EXP-013、EXP-018、EXP-030 | X-01、B3-CL-API-001及现有Live只读ExploreStage/关系/时空/比较读取；EXP-018为KEEP，不新增任务 |
| WP-G5-02 | EXP-016、EXP-017、EXP-019、EXP-020、EXP-021、EXP-022、EXP-023、EXP-032 | X-02、X-03及B3-CL-HOST-001；EXP-023仅A线设计补充，B线继续HOLD；EXP-017/019不得另造X Mapping |
| WP-G5-03 | EXP-029 | X-04历史空间证据S1—S5；KEEP现有诚实呈现与几何失败关闭，H18真实数据限制保留 |
| WP-G5-04 | EXP-027；交叉能力XWK-001、XWK-004、XWK-005、XWK-008 | C-01 EXP目标端、C-03 EXP端、EXP→Studio专属连接设计补充；只处理EXP端，不重审G4/G3/G1已完成的另一端 |
| WP-G5-05 | EXP-031 | CROSS_CUTTING_NO_SINGLE_MAPPING；只处理结果级失效/资格降级消费边界，不新增Mapping或第二依赖图 |

### 3.2 第7类能力：不准入新工作包、不虚构映射

以下12项全部保持原分类7及G229 G_HOLD；当前没有A/B/C任务准入：

**EXP-003、EXP-005、EXP-007、EXP-008、EXP-010、EXP-012、EXP-014、EXP-015、EXP-024、EXP-025、EXP-026、EXP-028。**

这些能力缺少能力ID级领域01/02直接证据、精确B3条款和可验证Mapping。不得把通用X-01/X-04、Demo Surface、Jinze专用组件、原件资产链或相邻XWK能力按主题相似套用。EXP-025/026不得因XWK-004/005存在就被自动认定已有能力级Mapping；XWK能力只作为独立跨面责任线索核对。

### 3.3 既有稳定Mapping与限制

- EXP-030：按B3 X-01；关系详情/API-014保持423 fail-closed，直至qualified relation projection、逐边来源/证据/端点Revision和授权核验完成。
- EXP-032：按B3 X-02；仅准入现有Owner会话元数据读取入口适配，不准入完整Trail/Branch/Focus/Checkpoint持久化。
- EXP-017、EXP-019：只按B3-CL-HOST-001；不得创建新的EXP Mapping。
- EXP-006、EXP-009、EXP-011：按B3-CL-API-001及现有时空/比较只读合同；不得新增平行API/Schema。
- EXP-031：明确为CROSS_CUTTING_NO_SINGLE_MAPPING；只作为跨包共同约束，不补造X-05等Mapping。
- EXP-023：仅准入A线设计补充，定义EXP私有DiscoveryRecord与D04/L4 finding/asset之间的身份、Revision、证据关联、状态、权利和晋级/交接边界；不准入代码、物理Schema、Migration、RLS/GRANT或生产任务。

## 4. 5个工作包的真实边界

| 工作包 | 共享工程对象/Mapping | 核心代码与数据路径 | 本包责任及排除 |
|---|---|---|---|
| WP-G5-01｜Live ExploreStage、时空/比较与关系证据读取 | X-01；B3-CL-API-001 | ExploreWorkbench、ExplorePresentation、/api/explore/search、/api/explore/spatial、/api/explore/spatial/compare、read-model-bridge、retrieve.ts、relation-edge-evidence、/api/explore/relations/:id | 核查多入口/追问/叙事/发现解释、时空时间精度、比较口径、逐边关系证据及UNKNOWN；不调用Agent/Provider，不开放未经资格验证的实体/关系/事件原始行 |
| WP-G5-02｜ExploreSession、Trail/Branch/Transition/Checkpoint与Owner会话 | X-02 + X-03；B3-CL-HOST-001 | exploration-model、ExploreWorkbench、public.explore_sessions、sessions API、ownership.ts、guard.ts、相关Migration | 一并核对会话状态模型、Owner-only/Operator Grant、布局偏好、发现记录、会话恢复及持久化边界；不新增第二会话真源，不提前实施Schema/API/Runtime |
| WP-G5-03｜历史空间证据与S1—S5 SpatialSurface | X-04 | /api/explore/spatial、historical-space-evidence-repository、spatial-evidence-view、ExploreSpatialPanel、历史空间Evidence字段 | 核对S1—S5证据门槛、来源/版本/控制依据/有效范围/权利/资格与几何失败关闭；不把文字位置或关系主张渲染成几何，不新增PostGIS/配准/重建施工 |
| WP-G5-04｜EXP跨工作面接入、交接与返回 | C-01 EXP目标端、C-03 EXP端、拟补充C-08；XWK-001/004/005/008；EXP-027 | ExplorePage、ExploreWorkbench、HomeDiscoveryStage、WatchGallery/WatchPage、Studio U0既有入口、ContextEnvelope/TypedRef/ReturnAnchor | 只审EXP端：接收HOME/WATCH来源、输出至Studio/WATCH、目标端重新鉴权和精确返回；不重审G4 HOME源端、G3 WATCH端、G1 Studio端，不将EXP-025/026按相似主题准入 |
| WP-G5-05｜资料/资格失效的结果级降级 | CROSS_CUTTING_NO_SINGLE_MAPPING；EXP-031 | ExploreWorkbench、G5 qualification/rights/revision读取、control.invalidation_events、dependency_edges、qualification_current及相关审计/撤销接口 | 明确逐结果失效、停止受影响内容、其他合法内容继续、恢复和审计边界；独立Gate撤销/生产传播继续HOLD，依赖G7与独立Gate Reviewer，不建第二依赖图 |

**工作包分母确定为5的依据：** X-01关系/探索证据、X-02/X-03会话状态与Owner访问、X-04历史空间证据、EXP跨工作面适配、EXP-031无单一Mapping的结果级降级，是五组不同的设计责任/工程调用链。X-02与X-03合并为一个包，是因为它们共用ExploreSession、Owner检查和同一组Session API/Migration；在包内保留Experience/Persistence与Security两个专业责任，不重复审查或拆成两个共享对象施工项。EXP-031单独成包但不新建Mapping。其余12项第7类不准入，不构成额外包。

## 5. 跨组责任与继承边界

| 跨面能力 | G5责任 | 已完成相邻组责任 | 本组不得重复 |
|---|---|---|---|
| XWK-001 / C-01 HOME→EXP | EXP目标端：消费精确TypedRef@Revision、source/evidence refs与ReturnAnchor，重新核验资格/权利 | G4 WP-G4-03负责HOME源端 | 不重审HOME源端，不把Demo参数当Live |
| XWK-004 EXP→Studio | EXP源端：用户明确发起、最小问题/对象/Revision/Claim/Source/Evidence/保存理解/未解决问题 | Studio目标端由G1/STC-03负责 | 不借用Owner PD-05作为EXP→Studio产品决策，不自动创建Project/ResearchTask |
| XWK-005 EXP→WATCH | EXP源端：只输出精确WorkRevision TypedRef及必要Focus/Source/Evidence/ReturnAnchor | G3 WP-G3-05负责WATCH目标端 | 不重审WATCH资格/PublishedPointer，不把EXP私有会话写入作品 |
| XWK-008 WATCH→EXP | EXP目标端：接收WATCH来源与精确章节/时码/WorkRevision，重新核验 | G3负责WATCH源端 | 不重审WATCH源端，不以Demo objectRef替代Live对象 |

C-01与C-03已有B3条款；XWK-004的第一阶段报告明确指出B3 §3.7/§11.9缺少EXP→Studio专属连接ID/完整Mapping。WP-G5-04须在不改变既有最小字段和用户确认原则的前提下，补齐专属Mapping；拟使用下一个未占用连接ID C-08，最终以B3原位核对结果为准。

## 6. G5工作包执行顺序与准出规则

1. WP-G5-01先核查当前Live ExploreStage、关系/时空/比较只读读取和资格边界。
2. WP-G5-02再核查会话、Trail、Branch、Checkpoint、Owner-only、Operator Grant与DiscoveryRecord设计补充。
3. WP-G5-03核查历史空间证据S1—S5及现有SpatialSurface。
4. WP-G5-04核查EXP端跨工作面接入与返回，形成C-08必要设计补充。
5. WP-G5-05最后核查EXP-031结果级失效/资格降级及G7依赖。

每包均执行原始设计依据、当前main代码/数据/API/权限/事件/状态/运行约束、KEEP/ADAPT/ADD、专业责任、整改边界、验收判据、证据限制和分离式技术反向核查。不得把自审记录冒称第三阶段独立Reviewer签发。

## 7. 真实限制与禁止事项

- H-12：Live Explore Session/Focus/Trail/Branch/Observation/Checkpoint完整持久化仍HOLD。
- H-13/X-01：逐边关系Evidence和qualified relation projection未完成，关系详情423继续失败关闭。
- H-18/X-04：真实历史空间数据、空间几何/配准/投影仍PARTIAL/BLOCKED；PostGIS未安装及零生产空间主张的历史证据限制继续保留。
- EXP-023：只准入设计补充；B线工程和物理Schema/Runtime须待设计复核及后续阶段授权。
- EXP-031：独立Gate撤销和生产失效传播不准提前执行；依赖G7和独立Reviewer服务。
- G229 G_HOLD、85 NOT_VERIFIED、23项EXP验收规格NOT_RUN等状态按原策略表/报告继承，不因范围核定解除。
- 不实施代码、API、Schema/Migration、RLS/GRANT、Storage、Runtime、Provider、生产数据或部署修改。
- 不创建STC施工任务号，不要求本地执行方接收或施工，不启动MAB第五步第三阶段，不提前交接STC。

## 8. 正式范围结论

**G5工作包总数：5；已准出：0；剩余：5。**

- WP-G5-01：唯一下一工作包。
- G5范围母集：32项EXP能力；17项分类5、1项分类4、2项分类1、12项分类7。
- 跨组独立核对：XWK-001、XWK-004、XWK-005、XWK-008；EXP-025/026仍为分类7，不自动映射。
- G5组级范围已冻结；后续只允许在工作包内按证据对现有边界作定点补充，不得重新定义组别、扩大能力分母或增加平行工作包。

本报告提交main后，AUTHORITY_INDEX、progress、CURRENT同步更新；提交后回读确认。随后立即进入WP-G5-01，不等待额外确认。


## 9. G5工作包执行闭环更新（V0.2）

本节只更新冻结范围的执行状态，不改变第3—8节已核定的能力母集、五包分母、包内边界和不准入项。

| 工作包 | 能力/连接分母 | 当前结论 | 正式成果 |
|---|---|---|---|
| WP-G5-01 | 9项能力 | READY_WITH_LIMITATIONS | tasks/results/MAB/MAB_第五步第二阶段WP-G5-01_LiveExploreStage时空比较与关系证据读取定点审查报告_20261220_V0.1.md |
| WP-G5-02 | 8项能力 | READY_WITH_LIMITATIONS | tasks/results/MAB/MAB_第五步第二阶段WP-G5-02_ExploreSessionTrailBranchTransitionCheckpoint与Owner会话定点审查报告_20261220_V0.1.md |
| WP-G5-03 | 1项能力 | READY_WITH_LIMITATIONS | tasks/results/MAB/MAB_第五步第二阶段WP-G5-03_历史空间证据S1-S5定点审查报告_20261220_V0.1.md |
| WP-G5-04 | 1项能力、4条XWK连接 | READY_WITH_LIMITATIONS | tasks/results/MAB/MAB_第五步第二阶段WP-G5-04_EXP跨工作面接入交接与返回定点审查报告_20261220_V0.1.md |
| WP-G5-05 | EXP-031 1项能力 | READY_WITH_LIMITATIONS | tasks/results/MAB/MAB_第五步第二阶段WP-G5-05_资料资格失效结果级降级与真实工程保障定点审查报告_20261220_V0.1.md |

**G5正式闭环：5/5工作包均已形成正式成果和执行方分离式反向复核；组级HOLD=0。** READY_WITH_LIMITATIONS不代表Live EXP资格消费、失效传播或E2E已经PASS。H-13/X-01、H-10/H-12、H-18、EXP-031生产传播限制按各包原文保留；不因G5闭环而解除。

下一步按PLAN V6.21、CP-5 V2.1、308项策略表V0.2和B3 V1.63核定G6真实范围与工作包分母；G6/G7尚未核定分母，不预填数量。第三阶段未启动，未向STC交接、派工或施工。
