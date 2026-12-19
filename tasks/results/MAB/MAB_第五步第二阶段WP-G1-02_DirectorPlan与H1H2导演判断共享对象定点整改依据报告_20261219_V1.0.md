# MAB第五步第二阶段｜WP-G1-02 DirectorPlan与H1/H2导演判断共享对象定点整改依据报告

版本：V1.0｜日期：2026-12-19（UTC+8）
仓库/分支：xiezuojie03-web/mohen-agent-2.0 / main
编制基线HEAD：7bf5621ba632fda2563fa04480070af4db168a10
唯一施工计划：tasks/implementation/MAB/PLAN.md V6.18 §4.2—§4.3
工作包：WP-G1-02
所属对象组：G1｜Studio研究/导演/作品修订/资产
原专业责任：STC-03
任务性质：工程定点整改依据编制；不实施代码、数据库、权限、Runtime或部署施工。

## 1. 结论摘要

**WP-G1-02工程定点整改依据已形成，状态为BASIS_READY_WITH_LIMITATIONS。**

本工作包围绕同一DirectorPlan共享对象链，关联以下能力：

- STD-C01｜导演方案生成
- STD-C02｜导演方案比较
- STD-C03｜H2导演判断

三项能力共享StudioWorkbench、DirectorPlan、H1/H2生成服务、受控Provider授权、研究Snapshot及DirectorPlan选择回执，不拆成三个互相修改同一UI/API/Service/数据对象的独立工作包。

**STD-C11｜版本保存**作为下游WorkRevision依赖继承，不在本工作包重复建立整改任务。308项策略总表当前将STD-C11标为KEEP_IMPLEMENTED_NO_NEW_TASK；其真实Owner保存、CAS冲突、正式封套关联和刷新恢复E2E仍NOT_VERIFIED。

本工作包不补充新的B3设计依据。B3 V1.42 §3.3的S-03/S-04、M5-03及§11.5.11已提供DirectorPlan、研究Snapshot、H1/H2、用户明确采纳、WorkRevision和CAS的设计要求。当前问题属于既有设计下的工程接线、结构化表达、决策留痕及真实运行证据不足。

## 2. 组织依据与范围边界

### 2.1 G1归属

CP-5 G1—G7共享工程对象映射报告V2.1将G1定义为Studio研究/导演/作品修订/资产，关联StudioWorkbench 32项能力及Project、ResearchTask、Source/Attachment、DirectorPlan、WorkRevision、Asset等对象，原专业责任STC-03。

本工作包属于G1内部定点工作包，不改变308项能力母集、第四步七类分类或原STC责任。

### 2.2 能力关联与交叉引用

| 能力 | 本包处理 | 边界 |
|---|---|---|
| STD-C01 | 主项 | H1/H2受控生成、研究快照绑定、DirectorPlan持久化与真实回执 |
| STD-C02 | 主项 | A/B方案多维比较、差异说明、用户选择及决策留痕 |
| STD-C03 | 主项 | D1—D7导演判断结构、逐项依据、校验和用户审查 |
| STD-C11 | 继承依赖 | 保留现有WorkRevision/CAS/正式封套，不新建版本任务 |
| DLG-009 | 下游交叉引用 | 生产候选与正式成果分离仍按原HOLD处理，不在本包关闭 |
| STD-D01、STD-D07、ADM-006、ADM-004 | 既有工作包交叉引用 | 不重做WP-G1-01、WP-G1G2-02或ADM-004专项 |

本工作包不处理ResearchTask/Source/Asset完整读取链，不处理Studio版本历史GET/恢复参数差异，不处理Admin Reviewer/Owner/Operator发布链，也不启动G3—G7。

## 3. 权威设计依据核验

### 3.1 已完整覆盖的设计要求

B3 V1.42 §3.3及其S-03/S-04明确：

1. DirectorPlan绑定同一Project、Delegation、RootTask及服务端研究Snapshot/Source refs。
2. H1形成历史叙事母题与认识增量；H2形成A/B导演方案。模型输出不得新增未经材料支持的历史事实，不得替代用户确认或G0—G5资格。
3. 用户必须明确采纳一个方向；预览、打开方案或切换阶段不构成确认。
4. 采纳结果必须绑定当前Project和研究Snapshot；未采纳方案保留，不覆盖既有结果。
5. DirectorPlan及其来源/选择结果进入WorkRevision；WorkRevision是唯一作品正文修订真源，按现有CAS/幂等规则追加不可变修订。
6. H1/H2建议不能签发专业Gate、不能将候选认识自动升格为历史事实或正式知识。

B3 V1.42 §11.5.11.3的认识阶段明确A/B方案比较、用户选择、拒绝返回研究和选择回执；M5-03明确H1/H2/H3及19组件职责边界。

因此，本包不重写产品方向、不新增导演引擎、不新建第二方案库，也不将导演方案比较与历史替代解释比较混为一谈。

### 3.2 无需新增设计补充

本包未发现必须通过Owner新增产品规则才能确定的设计缺口。当前差异可依据既有B3和专业合同形成工程整改依据。

如后续工程实现发现既有设计条款相互冲突或需要改变用户可见行为，应先保留HOLD并提交具体产品选择；本包不预设此类变化。

## 4. 当前main工程事实与真实差异

### 4.1 H1/H2生成与DirectorPlan持久化

当前main源码定位：

| 工程落点 | 当前Blob SHA | 已核验事实 |
|---|---|---|
| apps/web/app/studio/StudioWorkbench.tsx | 68369dce2026a6d193e994c1450b97eb5f8b9007 | 存在A/B方案生成、并列展示、预览、采纳和返回研究入口 |
| apps/web/app/api/studio/director-plans/route.ts | 0068479978294530389c254bfa7271abdef87f35 | API-065要求登录、Project、Delegation及受控Grant；读取项目材料和研究Snapshot后调用生成服务 |
| apps/web/lib/studio-director.ts | 9255fb5db8b26596b04df3bdd04be5a323684db3 | 校验Project Owner、ACTIVE状态、Delegation及RootTask绑定；将A/B方案、facts/finding、Project、Delegation、RootTask、Snapshot hash和source refs写入public.director_plans |
| apps/web/lib/studio-creation.ts | 56e4c25b823d3b06aee24523db0831c1a4360091 | H1识别母题，H2生成A/B方案；外部模型调用必须通过受控Dispatcher/Grant |
| apps/web/app/api/studio/director-plans/[id]/select/route.ts | 02551f77467466d0ee0797e1e4d0f7fbd8115f09 | API-066接收A/B选择，带Delegation时重新取得受控Grant，再调用选择服务 |

**已实现部分：** 真实服务端入口、Project/Delegation绑定、研究Snapshot字段、受控Provider授权、A/B持久化和选择服务均存在；无授权、无材料或Snapshot不可用时有HOLD/失败关闭路径。

**仍需整改/验证部分：**

- 真实Owner授权下的完整H1/H2生成、服务端持久化和刷新回读没有本轮新的生产E2E证据。
- 生成失败、Grant拒绝、Snapshot失效、超时/未知结果的用户可见原因与重试恢复，需按既有授权/幂等合同逐项验收。
- 不得以代码存在、隔离Fixture或单次HTTP成功代替真实Owner运行回执。

### 4.2 STD-C02｜A/B比较与用户选择

StudioWorkbench当前以相同字段并列展示方案A/B，字段包括angle、points、motif、cover和directorDecisions；提供预览、采纳、取消比较、改选及返回研究操作。

当前比较仍主要是两份JSON方案并列，缺少以下可审查维度：

- 目标受众与用户委托目标；
- 证据边界、来源覆盖及尚未解决的问题；
- A/B叙事角度、结构和主要差异；
- 制作约束、成本和媒资/权利限制；
- 风险、优势、代价及适用条件。

现有public.director_plans保存plan_a、plan_b、共同facts/finding和selected；选择服务更新selected及beats。当前证据未证明存在独立的多维比较快照、逐维差异说明和完整用户决策历史/回执。

**定点整改目标：** 复用现有DirectorPlan双方案和共同研究依据，补齐可解释的多维比较与明确选择结果；保留未选方案，不建立第二方案库，不把导演方向比较升级为历史解释真伪裁决。

### 4.3 STD-C03｜D1—D7导演判断

当前H2生成提示要求A/B差异来自导演取舍D1—D7，但输出结构仅包含2—3条directorDecisions字符串；validPlan主要执行结构校验。StudioWorkbench显示这些字符串，未形成D1—D7逐项可审查的判断、依据和约束面板。

**定点整改目标：**

- 依B3既有D1—D7定义逐项呈现判断，不以2—3条概括性字符串替代七项完整判断。
- 每项判断能回查支持素材/证据引用、适用范围、理由、风险和限制。
- 缺少依据时明确显示UNKNOWN/待补证，不允许模型补造历史事实。
- 用户可审阅、要求调整、拒绝或返回研究；用户未确认前不将模型建议当作已采纳决定。
- 复用现有DirectorPlan JSON与版本链；若后续证明既有持久化结构不能承载，须由本地执行方提出最小实现方案，不在MAB中预设新表或新状态机。

### 4.4 WorkRevision及资格封套边界

必须保持以下对象职责分离：

- public.director_plans：DirectorPlan正文及A/B方案、共同研究材料和选择状态。
- studio.director_plans：既有私有资格/发布封套，不是第二DirectorPlan正文。
- publication.work_revisions：唯一作品正文修订真源。
- studio.work_revisions：与同一revision_id绑定的资格/发布封套，不是第二作品正文。
- control.gate_audits：独立G0—G5资格审计真源。

studio-director.ts的commitWorkRevision已将选定DirectorPlan、选择侧、Project/Delegation/RootTask和研究Snapshot hash绑定到新WorkRevision，并采用content hash/CAS、幂等重试及Owner/Project一致性检查。

studio-formal-qualification.ts在投稿前校验DirectorPlan、WorkRevision及其资格依赖，并建立既有封套关系；任何Gate签发仍必须由独立专业Gate完成。

**禁止事项：** 不合并public/studio双对象；不创建第二DirectorPlan、第二WorkRevision或第二G5；不把资格封套当正文；不通过本包解除G229或任何专业Gate HOLD。

## 5. 工程定点整改依据

| 整改项 | 现状/差异 | 目标与完成判据 | 原专业责任 |
|---|---|---|---|
| G1-02-A｜真实生成与回执 | 生成代码链存在，真实Owner生产闭环未验证 | 有效Owner/Project/Delegation/Grant/SourceSnapshot下完成生成；结果持久化并可刷新回读；拒绝/超时/失败有真实状态和可恢复回执 | STC-03 |
| G1-02-B｜A/B多维比较 | 仅有有限字段并列，缺多维差异解释和完整决策留痕 | 同一比较维度呈现A/B差异、证据边界、成本/约束、风险/利弊；用户明确选择，未选方案保留，选择结果可追溯 | STC-03 |
| G1-02-C｜D1—D7判断 | 2—3条字符串概括，缺逐项结构化审查与证据约束 | D1—D7逐项显示判断、理由、证据引用、适用范围、风险/限制；缺证据保持UNKNOWN；用户确认与拒绝均有可追溯结果 | STC-03 |
| G1-02-D｜跨对象绑定与资格 | 双对象链已有实现，但生产配对/权限证据受限 | 同一Project、Plan、Revision、研究Snapshot及封套引用精确一致；Gate独立、失败关闭；不合并双对象 | STC-03；STC-06集成验收 |

### 5.1 依赖

- 上游：Project、Owner/Session、Delegation、RootTask、ResearchTask及服务端研究Snapshot、Source refs和逐来源权利。
- 同包：DirectorPlan A/B、H1 finding、H2判断、选择结果及受控Provider调用Receipt。
- 下游：WorkRevision、studio资格封套、独立G5、正式投稿链。
- 交叉依赖：DLG-009生产候选/正式成果分离；STD-C11现有WorkRevision/CAS；G2正式发布链。
- 专业责任：STC-03负责Studio源端；STC-06负责后续全平台集成与验收。

### 5.2 不在本包执行的事项

- 不修改B3或专业合同；本包没有新增设计依据。
- 不实施代码、API、Schema、Migration、RLS/GRANT、Storage、Runtime、Provider配置或部署修改。
- 不执行真实Provider付费调用，不消耗生产预算。
- 不创建STC-06任务号、派工单或平行施工队列。
- 不修改StudioWorkbench其他研究/资产/版本历史能力。
- 不重做STD-C07、STD-D01、STD-D07、ADM-006或ADM-004。
- 不提前启动G2后续工作、G3—G7或第三阶段。

## 6. 证据限制与状态继承

1. **E2E：NOT_VERIFIED。** 本轮只读main源码和既有报告，没有使用真实Owner账户执行H1/H2生成、A/B比较、选择、刷新恢复及后续WorkRevision闭环。
2. **生产资格/权限：HOLD。** 第一阶段32项能力调用链报告记录了Plan正文与studio资格封套的生产配对、RLS/Policy及artifact_revision_for读取问题；该生产快照不是本轮重新读取的数据库结果，继续作为历史证据和待复核限制，不宣称当前数据库状态已重新验证。
3. **86项生产能力：NOT_VERIFIED；79项安全关系：SECURITY_DOMAIN_RELATION_MAPPED_LEGACY_ALIAS_UNRESOLVED；G229：G_HOLD_RETAINED。** 不因本工作包形成整改依据而解除。
4. **Provider/外部处理：** 必须使用真实Delegation、Grant、逐来源权利、用途和预算；本轮未调用Provider。
5. **STD-C11：** 继承KEEP_IMPLEMENTED_NO_NEW_TASK；其真实Owner保存、CAS冲突、封套关联和刷新恢复仍NOT_VERIFIED。
6. **Owner决定：** 本包未发现必须提交Owner的新产品规则决定。技术实现方案、权限、Migration、数据配对和运行证据由专业责任方判断；若改变用户可见产品行为再提交Owner。

## 7. 策略总表与任务登记一致性

- 当前308项策略总表Blob SHA：8c1fff38ab6f3100313ac20e60cb1adcdc72babb。
- 本包不改变STD-C01/C02/C03的既有分类、工程差异或策略，不修改308项母集，不增加能力ID。
- STD-C11既有KEEP_IMPLEMENTED_NO_NEW_TASK结论继续继承。
- 策略总表没有独立的第二阶段WP执行状态字段；其职责仍是308项能力分类与处理策略登记。第二阶段工作包状态由本报告、progress.md和CURRENT.md共同记录，不把历史A/B/C字段转换为G1—G7工作包状态。
- 本次无策略总表行级变更，因此不改写策略CSV；这不是漏登记，而是保持唯一能力策略表的原有职责边界。

## 8. 工作包结论与下一任务

**WP-G1-02：BASIS_READY_WITH_LIMITATIONS。**

- 已形成STD-C01/C02/C03共享DirectorPlan对象链的工程定点整改依据。
- 无需新增设计依据；不需要Owner作出产品规则决定。
- 真实Owner生产运行、权限/资格配对和E2E限制全部保留。
- 未实施任何工程施工或生产操作。
- STD-C11按原策略继承，不重复施工。

**下一项有效任务：** 继续G1内ResearchTask/Source/Asset共享对象链的工作包范围核定，优先核对STD-B01/B02/B03/B04/B06、STD-R01/R10/R12/R13/R14/R15/R16及DLG-008等能力的真实共享对象和前置依赖；先按CP-5 G1映射、策略总表及原始代码证据确定最小工作包，不机械合并全部能力，也不重复本包。

本报告不代表G1整体完成、G2整体完成或第二阶段准出。