# 墨痕 2.0｜B0—B3施工图标准符合性与成果完整性定点审查（作废历史记录）

> **作废声明（2026-12-03，优先于本文全部后续内容）**：本附件的UI权威审查对象识别错误，将CEI-01/CEI-UI-ITERATION专项文件误当作现行MHKA体系下的既有UI设计依据。由此形成的CEI身份判断、KEEP/ADAPT/REPLACE差异矩阵、B0/B2回补责任、38项Codex就绪分类及其整体PARTIAL结论均未在正确的五图UI权威基准下完成复核，**全部作废，不得用于Owner决策、Codex施工、B4准入或B0—B3回补**。本文仅保留为错误审查过程的历史记录；不得将其引用为当前有效审查成果。正确权威指向以MHKA-02 §11及`specs/experience-ui/README.md`中的UNRESOLVED_REFERENCE/HOLD说明为准。

> 文档身份：阶段B总报告V1.1的审查附件；不是第二份阶段B总报告，不是第二套Mapping，不是新施工图册。
> 文档ID：MAB-B0-B3-AUDIT-01
> 版本：V1.0
> 审查基线：GitHub仓库 xiezuojie03-web/mohen-agent-2.0，main
> 审查起始HEAD：9a3391f218d6e726865753fc557761e2b8d587dd
> 审查日期：2026-12-03
> 执行边界：只审查、证据核对、责任裁定和回补方案设计；未修改B0/B1/B2/B3既有成果、PLAN、PDW、MHKA、专业合同或生产工程。

## 0. 审查结论摘要

**整体结论：PARTIAL。现有B0—B3已经形成工程施工图册和38项技术责任卡，但尚未达到阶段B总报告V1.1《B3施工图定义、编制要求与验收标准》所要求的“完整、可直接约束Codex的全平台施工图”标准。**

本轮将38项稳定Mapping作为工程追溯骨架，同时逐一核对R4六个工作面区域、全局底座和七份PDW专项技术规范，并检查原有CEI视觉设计规范。审查不是以38项是否存在作为通过标准。

| 结论维度 | 数量/结果 |
|---|---:|
| B3稳定Mapping | 38/38已存在并有责任卡 |
| Codex直接开发就绪 | READY 0项 |
| Codex直接开发部分就绪 | PARTIAL 14项 |
| 当前不可直接交Codex自行发挥 | NOT_READY 24项 |
| 七项施工图准出标准 | 0项可判完整PASS；7项均为PARTIAL |
| 生产运行验证 | 继续NOT_RUN / NOT_VERIFIED / HOLD，不因本审查升级 |

**这里的0项READY不是说现有文档没有价值。** 它表示：按“整项Mapping可直接交给Codex且无需其自行补做关键设计或技术语义”的严格口径，当前没有任何一项全范围Mapping能够整体宣告READY。部分UI-only子任务可以在明确范围、继承R4/PDW精确规则、补齐最小引用并获得独立施工授权后执行；不得把这些局部可施工性扩大为全工作面准出。

## 1. 权威输入、版本与证据基线

### 1.1 主要权威文件

| 文件 | 当前main身份/版本 | 本轮用途 |
|---|---|---|
| 根目录AGENTS.md | 当前main；Blob 95b34530cebbdf87cffa52e861dc4641b528aea6 | 仓库权威和执行治理 |
| PLAN | V1.45；Blob b3e0f7764998f7850da765d295d0de3d3cd09ebf | 唯一施工顺序、阶段门和授权边界 |
| AUTHORITY_INDEX | 当前main；Blob 6ea310bb80ee488febd06edb25cacc667c34080c | 正式文件身份、版本和读取路线 |
| TASK_EXECUTION_PROTOCOL | 当前main；Blob 2fad741a4d465a086d997f2d2c88cd656d64a7ae | 文件读取、证据、执行和验收规则 |
| CURRENT.md | 当前main；Blob 514c6ef8929bc394641657ea7a0452f72bdff6fd | 当前状态和下一动作 |
| progress.md | 当前main；Blob 50513f1d8bc3dd83b05d1cda2c38ab432fa7cfec | B0—B3历史执行、证据和状态记录 |
| 阶段B唯一总报告 | V1.1；当前main Blob d9a27c58c3a7099ae7c7a5c9bffb1e46fde613b2 | 七项施工图标准、B0—B3正式成果及阶段状态 |
| B0.2专属报告 | V1.0；Blob 0b3648d1af69c78863795cb373e5971b57ab1b16 | MHKA/专业合同双向核查、Owner裁决和B0.3修订依据 |
| B3唯一施工图册 | 内容V1.1；Blob 105841ed92de78745e87cd382e0a61c4bc2db6b7 | 38项施工责任卡和工程约束 |
| PDW唯一交付包总索引 | 正文V1.1；Blob 1d84be4b551019437d9f7ce8e2dd864cc8f4f64e | R4和七份专项技术规范唯一读取路线 |
| PDW-06 R4整合HTML | 唯一原型；Blob aa2a31a6238d42d793a75d6bb1fdffce8104e00a | 全平台视觉/结构基线和各工作面原型区域 |
| PDW统一设计—工程交接标准 | 当前文件；Blob a82870e31024ba1b465a6d816047aef9f821dc0 | PDW五层交付和设计—工程映射要求 |

### 1.2 PDW七份V1.1专项规范

| 专项 | 文件Blob SHA | 本轮核验重点 |
|---|---|---|
| 全局底座 | f43b32204439a646a025a6d816047aef9f821dc0 | 组件职责、三轴状态、Token、导航、响应式、无障碍、异常 |
| HOME | 3b547f57952cb9bf028a15120a88713ace5f2e6e | 六视角、27项数据、HOME-00—08、漫游、附近线索、EXP交接 |
| EXP | fba5ec29070130716a563b613bbd1ba5d2a8b278 | 12×10意图矩阵、八类对象、事件状态、23项验收、证据同步 |
| Studio | 05abd72e0cb17e479d9637c03a45f7c352a9a206 | 五阶段、U0—U4、13类资产、项目/修订/交付 |
| Admin | 8d450b80587941fea26168f36cf63142d85b8a8a | 八工作区、四队列、六路径、治理责任和决策边界 |
| Personal Space | 715b6381b6eb4c0c55ed24ab32928431156370ad | 五区域、A—H对象、兴趣/Resume/隐私/授权 |
| WATCH | f7ffe7430b76dc9e69a89f3e7fd8da3151e2d21e | PublishedPointer、WorkRevision、章节、进度、权利、跨面交接 |

### 1.3 原有UI设计规范核验结果

发现并读取了仍标记为现行的：

- CEI视觉设计规范：tasks/implementation/CEI-UI-ITERATION/CEI_公众体验与个人空间视觉设计规范_现行V1.0.md，Blob 6b30160fd3eee159170280c30da1b908cb6d7fb0。
- CEI UI工程迭代交付包：tasks/implementation/CEI-UI-ITERATION/CEI_UI工程迭代交付包_现行.md，Blob 389efd58bb72d31bc504daf7cbe74b8f10f7a049。
- 旧版MOHEN_EXPERIENCE_UI_BASELINE_V1.0位于specs/archive/，按归档文件处理，不作为当前UI权威。

CEI视觉规范自身状态仍为DESIGN_STANDARD_READY / ENGINEERING_HANDOFF_PENDING_IMPLEMENTATION；CEI UI交付包仍将其列为HOME/EXP/WATCH/Agent/Personal Space/导航/共用底座的视觉施工输入，但明确排除Studio/Admin内部布局。

**关键治理发现：CEI视觉规范和CEI UI交付包没有被阶段B AUTHORITY_INDEX及B0.10 PDW设计权威基线正式登记为“旧设计依据及其与PDW的继承关系”。** 因此，不能直接宣称该规范已经整体失效，也不能让Codex把它与PDW并列选择。该缺口由B0负责正式确认其身份、适用范围及被PDW替代/保留的规则。

### 1.4 工程事实与静态原型证据边界

R4 HTML静态结构核验：
- HTML约505,003字符；包含globalAccountMenu、studioWorkspace、expWorkspace、adminWorkspace、watchWorkspace、personalWorkspace、agentPanel等全平台区域。
- 12个style块，CSS约177,969字符；静态扫描发现59条media query、17个不同宽度阈值，并包含prefers-reduced-motion规则。
- R4根级Token与PDW全局底座V1.1 §9.3中的paper/ink/teal/gold等核心值一致；局部舞台存在局部主题变量，不能误当成全局Token。
- R4有viewport-fit=cover声明；静态CSS存在不代表真实浏览器、多视口、触屏、读屏或Reduced Motion已通过。

**判断：** R4是有价值且相当完整的可操作视觉/交互原型，不是仅有概念图；但它不能独立证明所有页面状态、真实数据、权限、服务行为和运行验收。B3必须把R4精确区域与专项规范转成可追溯施工卡，而不能只写“按R4实现”。

## 2. 七项施工图准出标准逐项审查

| 准出条件 | 结论 | 已有证据 | 具体缺口 | 是否影响Codex直接开发 | 是否阻断全平台施工图准出 |
|---|---|---|---|---|---|
| 1. 产品设计完整 | PARTIAL | R4唯一全平台原型；七份PDW V1.1专项规范；HOME/EXP/Studio/Admin/Personal/WATCH均有产品责任和对象定义 | Studio/Admin/Personal/WATCH的页面区域、组件属性、视口变化、逐组件状态及操作反馈尚未全部转为可定位施工规则；不能仅凭原型静态画面让Codex自行补齐 | YES | YES |
| 2. 新旧设计关系闭合 | PARTIAL | B0.10确立R4+七份PDW专项层级；CEI视觉规范和CEI UI交付包可查 | CEI规范仍标现行但未进入B0权威登记；CEI与PDW的Token、导航、Personal Space IA等差异没有逐项KEEP/ADAPT/REPLACE/ADD/DEFER结论 | YES | YES |
| 3. 系统支撑明确 | PARTIAL | B0.11/B1/B2/B3已覆盖MHKA、专业合同、38项工程事实、真源、权限和HOLD | 部分UI要求仍未绑定具体组件状态/事件/Receipt；多个系统能力保持HOLD或NOT_VERIFIED，不能作为已实现支撑 | YES | YES |
| 4. 工程任务可执行 | PARTIAL | 38项施工责任卡具备当前事实、实施分类、处理动作、依赖、责任、验收和授权门 | 多项只明确“做什么能力”，缺精确UI结构、组件属性/状态、R4定位、响应式规则和可复现验收；关键细节仍需Codex推断 | YES | YES |
| 5. 视觉与行为可判定 | PARTIAL | 全局Token、HOME漫游、EXP对象/事件、Studio U门、Admin队列、WATCH章节/权利等已有规则 | 页面级布局、组件状态、移动端转换、键盘/读屏/触屏和异常恢复未全部形成逐项预期结果；运行验证仍NOT_RUN | YES | YES |
| 6. 追溯与文件治理完整 | PARTIAL | R4、七份专项、MHKA、专业合同、38项Mapping及B3图册均有稳定路径/版本 | CEI旧UI规范未进入权威索引；B3多数UI责任卡没有引用到R4精确区域/组件或具体样式规则；AUTHORITY_INDEX/CURRENT报告Blob SHA滞后 | YES | YES |
| 7. 未决事项真实受控 | PARTIAL | H-01—H-16、D-01—D-03及各Mapping有HOLD/DEFER/NOT_RUN边界 | 已登记的系统HOLD较完整，但旧UI规范冲突和页面设计深度缺口未作为正式HOLD/回补项登记；不能只以已有HOLD数量证明所有未决设计均受控 | YES | YES |

**七项全部为PARTIAL；没有一项可据本轮证据判定完整PASS。** 这不否定B0—B3既有阶段完成记录，只说明在新增施工图质量标准下，独立审查尚未确认其达到Codex全范围直接开发深度。

## 3. 新旧设计继承与差异裁决矩阵

| 规则域 | 原有规范及版本 | PDW新规则及版本 | 建议裁决 | 证据/说明 |
|---|---|---|---|---|
| 视觉方向 | CEI视觉规范V1.0 §1—§2：明亮、清润、中式雅致；禁止全站暗色、厚重金色、卡片墙 | PDW-06 R4全平台；全局底座V1.1 §9.3；HOME/EXP/WATCH/Personal专项 | KEEP | 审美方向一致；局部沉浸深色只允许在内容舞台，不可成为全站父壳默认。 |
| 共享色彩Token | CEI V1.0 §2.1：Canvas #F5F2EA、Ink #27382F、Pine #476B56、Celadon #B8CCBE、Bronze #A77F4F等 | PDW全局底座V1.1 §9.3：paper-50 #F7F8F4、ink-900 #203B39、teal-700 #2C665E、teal-100 #E3EEE8、warm-accent #B49A70等；R4根Token吻合 | REPLACE / ADAPT | 旧色彩语义保留为审美意图；全局精确值以PDW Token为准。CEI旧值不应与PDW Token并行。 |
| 字体与排版 | CEI V1.0 §2.2—§2.4 | PDW全局底座V1.1 §9.3及R4 CSS | ADAPT | 保留标题衬线、正文无衬线、图像身份区分；统一字体回退、字重/字号层级与数字对齐引用。 |
| 间距/圆角/边框 | CEI V1.0 §2.3：4px基础；8/12/16px圆角 | PDW全局底座V1.1 §9.3：4px基础；8–10/14–20/20–24px圆角 | ADAPT / REPLACE | 4px间距基础KEEP；全局圆角精确值采用PDW；页面原有特殊值只有R4明确表达时才保留为局部例外。 |
| 桌面导航顺序 | CEI V1.0 §4.6及CEI UI交付包§3：HOME→EXP→WATCH→Studio | PDW全局底座V1.1 §9.2；R4；B0.2 Owner裁决及B3 G-03 | REPLACE | 桌面顺序以PDW/R4 HOME→EXP→Studio→WATCH；不得保留旧顺序。 |
| 移动主导航 | CEI旧导航输入与PDW-00历史五/六入口文字 | B0.2 Owner正式裁决：五项HOME、EXP、Studio、WATCH、Personal Space；Admin经账户/工作身份/授权入口 | REPLACE | 五项为唯一规则；PDW-00 §10.20历史六入口为裁决前快照，不得重新解释为第六项。 |
| HOME | CEI HOME V1.8.3与CEI视觉规范V1.0 §4.1 | PDW-01 HOME规范V1.1 §1、§9.1—§9.6；R4 homeFrame | KEEP / ADAPT | V1.8.3连续横向漫游和多视图主体KEEP；按PDW补充六视角/27项身份/内容资格/附近线索/EXP返回。 |
| EXP | CEI EXP V1.1与视觉规范V1.0 §4.2 | PDW-03 EXP规范V1.1 §9.1—§9.7；R4 expWorkspace | ADAPT | 保留舞台优先、不固定三栏；新增导演四层、12×10意图矩阵、八类对象、用户确认、证据同步、Trail/Branch/Checkpoint。 |
| WATCH | CEI视觉规范V1.0 §4.3及CEI-4-5 | PDW-06 WATCH规范V1.1 §1—§9；R4 watchWorkspace/w4Reader | ADAPT | 保留内容优先、章节/依据、真实媒体或诚实图文降级；PDW精确PublishedPointer/WorkRevision/rights与复杂媒介DEFER优先。 |
| Personal Space信息架构 | CEI视觉规范V1.0 §4.4及CEI UI交付包§3：六个入口/区域 | PDW-05 Personal规范V1.1 §8.1—§8.5；R4 personalWorkspace | REPLACE / ADAPT | 以PDW五个体验区域为最终组织；CEI六区只作历史输入，需把旧项目/贡献/私人知识等内容映射到五区而非保留双套导航。 |
| 全局墨痕 | CEI视觉规范V1.0 §4.5：Ambient/Guide/Dialogue介入方式 | PDW全局底座V1.1 §3—§5、§9.4—§9.6：呈现/交互/任务三轴独立 | ADAPT | CEI介入强度可作为场景策略；状态语义必须按PDW三轴拆分，静音/收起不改变任务事实。 |
| Studio/Admin | CEI视觉规范V1.0明确排除Studio/Admin内部布局 | PDW-02 Studio规范V1.1 §1—§9；PDW-04 Admin规范V1.1 §1—§9；R4两工作面区域 | ADD / REPLACE | CEI不构成这两面内部布局依据；PDW专项是唯一设计来源。仍需B3补齐响应式和组件状态细节。 |
| 响应式/可访问性 | CEI视觉规范V1.0 §5：1440、768、390、320；键盘/触控/替代文本/减少动态 | PDW全局底座V1.1 §9.6：1440×900、1024×768、768×1024、390×844、320×720、横屏/安全区、Tab/Enter/Space/Escape、WCAG AA、44×44px、Reduced Motion | ADAPT / ADD | 继承CEI原则，采用PDW更完整视口和可访问性验收；页面专项必须给出视口下布局变化。 |
| 状态与组件 | CEI视觉规范V1.0 §3：加载/待确认/受限/空态/错误/危险动作 | PDW全局底座V1.1 §3—§5、各专项§9状态/异常 | ADAPT | CEI状态语义保留；按PDW精确拆分事实/认识/运行状态及各页状态机，不把无数据/无权限/服务失败合并。 |
| 局部沉浸色彩 | CEI视觉规范V1.0 §1.3允许内容局部深色 | R4局部舞台主题CSS；PDW全局底座V1.1 §9.3全局浅纸Token | KEEP / ADAPT | 局部沉浸主题可保留，但不得覆盖全局父壳Token；R4局部CSS变量需标明作用域。 |

### 3.1 权威层级建议

1. 全平台视觉/结构整合表达：PDW-06 R4唯一HTML。
2. 专项设计责任：PDW-00—PDW-06七份正式签收成果及其V1.1工程继承规范。
3. 旧CEI视觉规范：作为既有设计输入和可继承规则来源，需由B0明确哪些仍有效、哪些已被PDW替代；不与R4/PDW形成并列全平台基线。
4. MHKA及专业合同：约束系统职责、数据/权限/Agent/专业流程，不作为产品UI视觉规范。
5. B3施工图：将上述设计权威与系统合同整合为Codex实施依据，不自行改写上位设计或合同。

### 3.2 关键裁决建议

- CEI视觉基调KEEP；全局精确Token以PDW全局底座V1.1 §9.3和R4根Token为准。
- CEI旧桌面导航顺序由PDW/R4新顺序替代；移动导航以B0.2 Owner五项裁决为唯一依据。
- HOME V1.8.3主体KEEP并按PDW-01适配；不得把它替换为旧门户或纵向栏目。
- EXP保留舞台优先，按PDW-03增加探索导演/证据/路径对象规则。
- WATCH保留内容优先和图文降级，按PDW-06增加精确发布修订/权利/消费规则。
- CEI Personal Space六区组织由PDW-05五区域替代；内容需映射，不保留两套导航。
- CEI Agent Ambient/Guide/Dialogue可作为场景介入强度描述，状态机以PDW全局三轴为准。
- CEI对Studio/Admin内部布局明确排除；其页面设计只继承PDW-02/PDW-04及R4。

## 4. Codex直接开发就绪矩阵（38项稳定Mapping全覆盖）

READY：整项可直接交Codex实现，且不需要自行补做关键设计/技术语义。
PARTIAL：已有明确设计/工程基础，但必须先补齐本行缺口或限定为安全的局部UI-only子任务。
NOT_READY：关键设计/系统/权限/数据/专业合同缺口或明确HOLD，不能交Codex自行发挥。
“开发阻断=YES”指该Mapping的完整目标范围被阻断，不代表其下所有安全UI子项均不能单独授权。

| 稳定ID | 设计对象 | PDW来源 | 原有设计依据 | 当前施工图依据 | Codex开发深度 | 缺口描述 | 缺口类型 | 主责回补阶段 | 配合阶段 | 回补动作 | 验收证据 | 开发阻断 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| G-01 | 全局根壳与一次性装配 | R4全局父壳；全局底座V1.1 §9.1、§9.6 | CEI视觉规范V1.0 §0、§2、§4.6、§4.7（适用） | B3 §3.1 G-01 | PARTIAL | 父壳责任明确，但B3未把R4根壳区域、组件装配顺序、页内插槽和各视口布局转成可定位施工规则；GlobalFooter/MobilePrimaryNav/Host尚未实现。 | UI/组件/响应式/工程 | B3 | B0、B1、B2 | 补充根壳组件树、装配顺序、R4区域锚点、桌面/平板/手机布局及组件复用约束；保持唯一根壳。 | 根布局组件树与R4区域逐项对应；六工作面仅装配一次；各视口布局和焦点顺序有可复现验收。 | YES |
| G-02 | HOME六视角、27项数据与L5/G5读模型 | R4 homeFrame；HOME规范V1.1 §9.1—§9.6 | CEI HOME V1.8.3继承；CEI视觉规范V1.0 §4.1 | B3 §3.1 G-02 | NOT_READY | 当前证据显示G5 visual_stage为0、27项设计键精确匹配0、Bridge仅消费四类且未传topicKey；无已证HOME专属Feed。UI不能绑定真实合格内容。 | 系统/数据/API/权限/验收 | B1 | B0、B2、B3 | 逐项映射27项设计身份与现有读模型字段、来源/修订/资格/权利及topic隔离；仅列最小缺失字段和真实工程落点，不虚构Feed/API。 | 27项逐项匹配表、六视角数据映射、G5/rights正反用例、无真实数据则保持安全空态。 | YES |
| G-03 | 桌面/移动导航、账户入口与页尾 | R4 globalHeader/globalAccountMenu；全局底座V1.1 §9.2、§9.6 | CEI视觉规范V1.0 §4.6及CEI UI交付包§1、§3 | B3 §3.1 G-03 | PARTIAL | 五项移动导航已有Owner裁决，但CEI旧桌面顺序、PDW-00历史六入口表述、旧Token及当前导航组件之间缺少统一继承矩阵；页尾/账户状态细节未形成完整卡。 | UI/导航/响应式/治理 | B0 | B1、B2、B3 | 正式记录CEI旧规则被PDW与Owner裁决如何继承/替代；补齐桌面四项、移动五项、Admin账户入口、未登录/权限变化/菜单键盘状态和页尾内容源。 | 桌面/移动导航顺序唯一；五项移动入口、Admin不占底栏；账户状态真实；320px无溢出；键盘/Escape/焦点恢复验收。 | YES |
| G-04 | 唯一全局MohenHost及Mark/Hint/Panel | R4 agentPanel；全局底座V1.1 §9.1、§9.4—§9.6 | CEI视觉规范V1.0 §4.5 | B3 §3.1 G-04 | NOT_READY | 设计三状态轴已有定义，但全局生产Host不存在；B3没有完整列出Mark/Hint/Panel各组件的视觉尺寸、展开/收起、移动端覆盖、提示去重与失败状态UI。 | 组件/交互/Agent/权限 | B3 | B0、B1、B2 | 以全局底座规范为唯一行为依据，补齐组件树、输入输出、状态轴映射、桌面/移动呈现、静音/收起/失败/无权限反馈；不新建第二Agent。 | 每个工作面最多一个Host；三状态轴互不替代；无权限/Runtime离线失败关闭；用户控制与任务回执分离。 | YES |
| G-05 | ContextEnvelope、Receipt与Checkpoint | 全局底座V1.1 §9.4—§9.6；EXP规范V1.1 §9.4—§9.6 | CEI视觉规范V1.0 §4.1—§4.5交接原则 | B3 §3.1 G-05 | NOT_READY | 最小字段、目标端重新鉴权、Receipt层级已有合同；全局统一服务/Host接线未实现，且UI任务状态与任务事件/Receipt的展示映射仍缺组件级施工卡。 | 系统/事件/交互/权限/恢复 | B0 | B1、B2、B3 | 先确认专业合同Owner与字段真源，再补任务草拟/确认/执行/阻塞/部分完成/失败/撤权等UI状态和Receipt呈现映射；不得把Checkpoint当授权。 | 真实Root/Task/Receipt/Checkpoint引用一致；重复请求幂等；未知结果不显示完成；目标端重新鉴权。 | YES |
| G-06 | 共享Token、原语、状态与可访问性 | R4 CSS全局Token；全局底座V1.1 §9.3、§9.6 | CEI视觉规范V1.0 §1—§5（仍标现行） | B3 §3.1 G-06 | PARTIAL | PDW Token值已明确且R4根Token吻合，但CEI V1.0仍标现行，颜色/圆角/导航等差异未登记KEEP/ADAPT/REPLACE；共享Button/Input/Focus/Empty/Error等只有名称，缺属性/状态规格。 | 视觉/组件/响应式/可访问性/治理 | B0 | B1、B2、B3 | 完成CEI→PDW Token差异裁决；补充Token唯一源、组件状态/尺寸/焦点/禁用/错误/加载/Reduced Motion规则；不重写页面CSS。 | 所有Token只从一个源引用；组件状态可复现；WCAG AA、44×44触控、键盘/读屏/减少动态和多视口验收。 | YES |
| H-01 | HOME发现舞台与六视角Feed | R4 homeFrame；HOME规范V1.1 §9.1—§9.4 | CEI HOME V1.8.3；CEI视觉规范V1.0 §4.1 | B3 §3.2 H-01 | PARTIAL | 产品结构/六视角/卡片漫游清楚；Feed真实读模型、内容资格、卡片对象字段与生产空态未闭合；B3未把每种卡片层级/视觉焦点精确定位到R4区域。 | 产品UI/数据/内容资格/状态 | B1 | B0、B2、B3 | 逐项映射六视角与27项设计夹具；明确主导发现、次级卡片、附近线索、材料观察等视觉层级及数据身份；样例不得冒充生产内容。 | 六视角/27身份逐项匹配；合格内容才展示；空Feed、部分缺源、权利失效、无更多结果均有明确状态。 | YES |
| H-02 | 漫游、暂停、焦点与EXP返回 | R4 homeFrame；HOME规范V1.1 §9.4—§9.6 | CEI视觉规范V1.0 §4.1、§5 | B3 §3.2 H-02 | PARTIAL | 自动漫游/暂停/用户操作/返回锚点原则明确；缺少每个控件状态、手动/键盘/触屏事件优先级、页面隐藏和Reduced Motion的组件级验收表。 | 交互/响应式/恢复 | B3 | B1、B2 | 补齐漫游控制状态机、用户交互中断规则、卡片焦点/滚动位置恢复和失效锚点降级。 | 暂停后不自动恢复；用户输入优先；返回恢复原视角/卡片/焦点；失效对象安全降级。 | YES |
| X-01 | EXP探索舞台、关系/证据/时空表达 | R4 expWorkspace；EXP规范V1.1 §9.1—§9.3 | CEI视觉规范V1.0 §4.2 | B3 §3.3 X-01 | PARTIAL | 探索导演与逐边证据约束清楚，但舞台Surface在不同对象/意图下的主次布局、切换反馈、焦点变化后的视觉同步、窄屏收纳仍未成为可直接施工的页面规则；PDW03-H13仍有HOLD。 | 产品UI/交互/证据/响应式 | B3 | B1、B2 | 以R4 EXP区域和EXP 12×10意图矩阵为依据，补齐舞台区域/Surface选择/焦点同步/证据抽屉/UNKNOWN表达及移动端布局；保留H13门禁。 | 23项EXP规格有明确UI预期；每条关系边来源/修订/方向/权利正确；未知/冲突不伪装为事实。 | YES |
| X-02 | Candidate/Focus/Claim/Source/Trail/Branch/Transition/Checkpoint | EXP规范V1.1 §9.4—§9.6；R4 expWorkspace | CEI视觉规范V1.0 §4.2 | B3 §3.3 X-02 | NOT_READY | 对象与事件语义完整，但服务端持久化、幂等、版本冲突、Receipt、Checkpoint及23项运行验收未实现/未验证；UI无法据此显示真实提交路径。 | 状态/事件/持久化/交互/权限 | B1 | B0、B2、B3 | 保持逻辑对象与专业合同映射；先补工程能力差异与状态展示规则，不允许用前端状态模拟已提交Trail。 | 真实服务端事件与Receipt驱动状态；拒绝候选不入Trail；焦点/证据同步；23项验收实际运行。 | YES |
| X-03 | EXP私有会话Owner-only与Operator Grant | EXP规范V1.1 §3—§7、§9.4—§9.7；Personal规范V1.1 §3、§8 | CEI视觉规范V1.0 §4.2、§4.4 | B3 §3.3 X-03 | NOT_READY | Owner-only/Grant边界已定义，但Operator跨Owner风险、explore_sessions RLS无policy、PersonalDataGrant未实现；权限失败和会话隔离不能交由前端设计推断。 | 权限/数据安全/状态 | B0 | B1、B2、B3 | 由Security合同唯一确定Grant/RLS/Owner语义；B3只补安全状态与错误呈现，服务端未关闭前保持HOLD。 | 匿名/跨Owner/无Grant拒绝；本人可访问；撤权后旧Session失效；无私有数据泄露。 | YES |
| S-01 | Studio U0—U4五阶段及双组件 | R4 studioWorkspace；Studio规范V1.1 §1—§2、§9.1 | CEI视觉规范V1.0明确排除Studio内部布局；CEI交付包§3 | B3 §3.4 S-01 | PARTIAL | 五阶段和U0—U4关口清楚，R4有工作面布局；但中部研究区/右侧作品区、阶段切换、窄屏切换、U门视觉状态/按钮/反馈等缺少尺寸与组件状态卡。 | UI/组件/交互/响应式 | B3 | B1、B2 | 以R4 Studio区域及Studio规范为基准，补齐五阶段导航、工作区比例/切换、U0—U4状态与回退、墨痕面板并行规则。 | 五阶段状态可从真实项目恢复；每个U门确认/拒绝/返回/HOLD明确；桌面/窄屏操作不丢上下文。 | YES |
| S-02 | User/Project/Owner/Membership | Studio规范V1.1 §3、§9.2；Security/Data合同 | CEI不适用Studio内部 | B3 §3.4 S-02 | NOT_READY | Owner/Project/ACTIVE Membership合同与当前云端ACL/RLS未验证；身份展示与真实授权不可混同。 | 身份/权限/数据作用域 | B0 | B1、B2、B3 | 按Security/Data合同明确服务端Principal/Project/Owner/Membership真源及UI可见状态；无完整Membership时只允许已验证Owner路径。 | Owner正向、匿名/跨Owner/非ACTIVE/撤销成员/停用Project负向均有真实服务证据。 | YES |
| S-03 | D/L/G生产链、Runner/Registry与13类资产 | Studio规范V1.1 §3—§5、§9.2；D/L/G合同 | CEI不适用Studio内部 | B3 §3.4 S-03 | NOT_READY | 工程合同和唯一链边界有描述，但13类资产在Studio界面中的输入/输出、可见状态、权限、失败/恢复与用户语言映射不完整；M5 HOLD不得绕过。 | 系统/专业流程/状态/UI | B1 | B0、B2、B3 | 逐项映射13类资产与用户可见动作/状态，明确D/L/G专业状态如何翻译为用户语言；不重建生产链。 | 每类资产可追溯唯一真源/修订；Gate/Runner/Registry不被UI替代；失败和待核状态真实。 | YES |
| S-04 | DirectorPlan/研究Snapshot/WorkRevision/CAS/恢复 | Studio规范V1.1 §5、§9.3；API/Data/Persistence合同 | CEI不适用Studio内部 | B3 §3.4 S-04 | NOT_READY | CAS/修订/冲突语义有定义，但当前Schema、版本并发、跨会话恢复和保存回执未验证；作品编辑器组件行为与错误恢复细节不足。 | 数据/修订/交互/恢复 | B1 | B0、B2、B3 | 补充编辑器/版本列表/差异/冲突/保存失败/恢复的用户可见行为；后端严格复用publication.work_revisions唯一正文真源。 | CAS竞争一个成功一个Conflict；历史修订不可覆盖；保存失败不显示成功；恢复绑定精确Revision。 | YES |
| M5-03 | H1/H2/H3与19个组件的创作呈现 | R4 studioWorkspace；Studio规范V1.1 §9.2；H1/H2/H3合同 | CEI不适用Studio内部 | B3 §3.4 M5-03 | PARTIAL | 方法责任和禁止事项明确，但19组件如何在Studio舞台中组合、输入输出、可编辑状态、局部改稿与确认反馈缺少完整UI映射。 | 组件/创作交互/专业合同 | B3 | B1、B2 | 将H1/H2/H3及19组件映射为用户可见任务与组件状态，不把内部组件变成19个Gate/页面。 | 每项输出可回溯Source/Claim/UNKNOWN；用户拒绝不改正文；确认后进入WorkRevision CAS。 | YES |
| A-01 | Admin八工作区、四队列与导航 | R4 adminWorkspace；Admin规范V1.1 §9.1—§9.3 | CEI视觉规范V1.0排除Admin内部布局；CEI交付包§3 | B3 §3.5 A-01 | PARTIAL | 八工作区/四队列/六路径清楚，但各工作区页面布局、队列列表/详情、筛选/排序/批量动作、窄屏布局和空/错误状态未细化；旧九入口需映射。 | UI/信息架构/交互/响应式 | B3 | B1、B2 | 补齐八工作区信息架构、四队列列表/详情/对象上下文/责任迁移组件及旧入口迁移表；不能静默删除旧功能。 | 八工作区与四队列对象唯一；旧功能无丢失；权限不足服务端拒绝；桌面/平板/移动布局明确。 | YES |
| A-02 | GovernanceTask/QualityReport/ImpactAssessment/Audit索引 | Admin规范V1.1 §4、§9.1—§9.5；Security/API/Persistence合同 | CEI不适用Admin内部 | B3 §3.5 A-02 | NOT_READY | 治理聚合服务、统一任务/质检/影响/审计索引未证；10张业务表RLS关闭；前端不能显示不存在的治理真源。 | 治理对象/数据/权限/状态 | B1 | B0、B2、B3 | 映射每个聚合对象到原始业务决策与审计真源；仅在服务端能力获授权实现后接入UI。 | 对象修订可追溯；报告随修订失效；Agent Finding不等于人工Decision；RLS/跨角色正反测试。 | YES |
| A-03 | Owner/Reviewer/Operator/专业Gate职责分离 | Admin规范V1.1 §3—§6、§9.4 | CEI不适用Admin内部 | B3 §3.5 A-03 | NOT_READY | 独立Reviewer、Owner终签、专业Gate分离有规则，但身份/授权与RLS运行闭环未证明；界面不可用一个审核状态代替。 | 权限/治理/决策/审计 | B0 | B1、B2、B3 | 补齐每种决定的发起主体、精确对象修订、操作入口、状态反馈和拒绝原因；保持独立责任主体。 | Creator不能自审；Reviewer不得代签Gate；Owner Release Confirmation与ReviewerDecision独立；越权拒绝。 | YES |
| A-04 | ProductLevel/Membership/GovernanceGrant/Invite/账户生命周期 | Admin规范V1.1 §9.4—§9.5；Personal规范V1.1 §8.4 | CEI视觉规范V1.0 §4.4、§4.6（部分） | B3 §3.5 A-04 | NOT_READY | User Level、Membership、Grant、Invite服务未证；R4 U-006等级样例与目标语义不一致，B3仅修正映射未修改原型；申请/授予/撤回/过期UI状态不足。 | 身份/权限/生命周期/UI | B0 | B1、B2、B3 | 以Security合同为唯一语义源，补齐账户状态与ProductLevel/Grant/Membership/Invite状态呈现及确认流程；不得用R4旧样例发明规则。 | 申请不等于授予；等级不授予权限；Grant有对象/动作/期限/撤回；UI与服务端状态一致。 | YES |
| W-01 | WATCH作品世界、PublishedPointer与沉浸消费 | R4 watchWorkspace/w4Reader；WATCH规范V1.1 §9.1—§9.5 | CEI视觉规范V1.0 §4.3 | B3 §3.6 W-01 | PARTIAL | 作品世界/沉浸阅读/章节/依据清楚，PublishedPointer真源明确；作品策展/筛选的详细组件、章节状态和图文降级视觉规则仍需精确映射；复杂媒介DEFER。 | UI/内容资格/版本/媒体 | B1 | B2、B3 | 补齐作品卡片、筛选、阅读舞台、章节/依据抽屉、撤权/修订变化/无媒体状态的视觉与操作规则。 | 只消费PublishedPointer指向的精确WorkRevision；撤权后新请求拒绝；图文降级不伪装音视频。 | YES |
| W-02 | 观看进度与API-081资格 | WATCH规范V1.1 §4、§7、§9.2、§9.5 | CEI视觉规范V1.0 §4.3 | B3 §3.6 W-02 | NOT_READY | API-081调用listPublished而非listWatchEligible；真实watch_sessions仅三列；Route读写字段与Schema不一致；RLS零策略；迁移未应用。 | API/数据/权限/恢复 | B0 | B1、B2、B3 | 先由B0核验API/Persistence/Security合同与云端真实Schema；B1补精确差异映射；B2保持HOLD；B3只画真实状态，不写假进度。 | 迁移/Schema/RLS/资格闭环经授权实测；playhead单位、章节映射、Owner/Revision隔离明确；失败不显示已保存。 | YES |
| W-03 | watch_sessions迁移、RLS与历史孤儿隔离 | WATCH规范V1.1 §7、§9.2、§9.5；Persistence/Security合同 | CEI视觉规范V1.0 §4.3 | B3 §3.6 W-03 | NOT_READY | 迁移未应用、RLS开启但0策略、两条历史记录缺Owner/Revision；LEGACY_UNATTRIBUTED不得猜测。 | 数据库/RLS/数据治理 | B0 | B1、B2、B3 | 保持历史孤儿隔离；先完成迁移账/备份/Schema/策略核验；UI显示不可恢复/未知时不得自行关联用户。 | 云端迁移与RLS策略真实核验；两条历史行保持隔离直至合法归属证据；跨用户负例拒绝。 | YES |
| W-04 | 私有媒资代理与逐请求rights | WATCH规范V1.1 §2、§6、§9.2、§9.5；KALC/API/Security | CEI视觉规范V1.0 §4.3 | B3 §3.6 W-04 | PARTIAL | 服务端代理和rights守卫存在，但云端Storage撤权/缓存行为未实测；无媒资/权利失效/Provider异常等页面状态需逐项明确。 | 媒资/权利/状态/验收 | B1 | B0、B2、B3 | 补齐无媒资、权利受限、撤权、加载失败、缓存失效和重试状态；保留逐请求服务端权利判断。 | 每次读取重验purpose/consumer/scope/rights/G5；私有Storage URL不外泄；撤权后缓存不能继续访问。 | YES |
| W-05 | 用户主动收藏、札记与继续体验 | WATCH规范V1.1 §4、§9.3；Personal规范V1.1 §8 | CEI视觉规范V1.0 §4.3—§4.4 | B3 §3.6 W-05 | NOT_READY | PersonalSave/ReadLater/Note/Resume/Interest服务未实现；观看/停留不能推断喜欢或兴趣；没有真实个人数据写入与回执。 | 个人数据/交互/授权 | B0 | B1、B2、B3 | 先关闭PersonalDataGrant和个人服务合同；B3补用户主动动作、成功/失败/撤回反馈；服务未授权前不得接写入。 | 用户主动点击才写入；回执真实；撤回后不可读；对象修订变化后指向精确版本。 | YES |
| P-01 | Personal Space五区域与路由 | R4 personalWorkspace；Personal规范V1.1 §8.1 | CEI视觉规范V1.0 §4.4及CEI交付包§3（六区旧布局） | B3 §3.6 P-01 | PARTIAL | PDW五区域已定义，CEI旧六区仍在现行文件中；五区内部信息层级、卡片/列表/详情布局、导航与窄屏模式、各区空态不足。当前无正式/me路由。 | 产品UI/路由/隐私/响应式 | B3 | B0、B1、B2 | 正式裁决CEI六区到PDW五区的替代关系；补五区结构、首屏、返回恢复、个人控制与安全空态；不接入私有数据。 | 五区边界无重叠；匿名只见安全入口；登录本人只见本人数据；无Grant时安全空态；无虚构兴趣/进度。 | YES |
| P-02 | PersonalDataGrant、Owner、RLS与撤回 | Personal规范V1.1 §3、§8.3—§8.5；Security §12.2 | CEI视觉规范V1.0 §4.4（隐私原则） | B3 §3.6 P-02 | NOT_READY | PersonalDataGrant服务/表未证明，默认DENY；10张业务表RLS关闭；EXP Operator跨Owner风险未关闭。 | 权限/私有数据/安全 | B0 | B1、B2、B3 | 由Security合同唯一拥有Grant语义；补UI授权说明/确认/撤回/失效状态；未关闭前禁止个人数据聚合。 | 默认DENY；授权限定主体/对象/用途/动作/期限；撤回阻止后续访问并审计；跨Owner拒绝。 | YES |
| P-03 | 兴趣证据、Resume、Journey、收藏与札记 | Personal规范V1.1 §8.2—§8.5；WATCH规范V1.1 §9.3 | CEI视觉规范V1.0 §4.4 | B3 §3.6 P-03 | NOT_READY | A—H仅为目标对象语义，无等价Repository/Service/Route/表；D01—D05 grant journal不等于Personal Resume；WatchSession不等于个人收藏。 | 个人数据/持久化/恢复/隐私 | B1 | B0、B2、B3 | 补来源对象/Revision/Checkpoint的引用与用户主动行为映射；不复制EXP Trail、Work正文或Watch进度；先满足P-02。 | 用户确认兴趣才生效；Resume恢复精确对象/修订/Checkpoint并重新核权；撤回/删除/失效后不可读。 | YES |
| C-01 | HOME→EXP显式交接与返回 | HOME规范V1.1 §9.5；EXP规范V1.1 §6；全局底座V1.1 §9.5 | CEI视觉规范V1.0 §4.1—§4.2 | B3 §3.7 C-01 | NOT_READY | 交接字段清楚，但全局ContextEnvelope/Checkpoint未实现；用户操作、目标端重新核权、失效/返回UI状态缺端到端证据。 | 跨面交互/上下文/权限/恢复 | B1 | B0、B2、B3 | 补显式交接动作、上下文摘要、目标端拒绝/过期状态、返回锚点和焦点恢复；复用唯一Envelope。 | 仅用户主动触发；对象/问题/焦点/锚点一致；目标端重新鉴权；失效时安全回退。 | YES |
| C-02 | HOME→WATCH精确作品交接 | HOME规范V1.1 §9.5；WATCH规范V1.1 §9.4 | CEI视觉规范V1.0 §4.1、§4.3 | B3 §3.7 C-02 | PARTIAL | PublishedPointer/WorkRevision规则清楚，HOME到WATCH选择与返回锚点的UI流程不完整；全局Envelope未实现。 | 跨面交互/作品版本/权限 | B3 | B1、B2 | 补卡片动作、作品选择、资格失败提示、返回HOME位置恢复；不得将普通主题卡作为已发布作品。 | 精确WorkRevision与published pointer一致；资格/权利失败关闭；返回位置恢复但不携带授权。 | YES |
| C-03 | EXP↔WATCH对象/章节/时码交接 | EXP规范V1.1 §6；WATCH规范V1.1 §9.4 | CEI视觉规范V1.0 §4.2—§4.3 | B3 §3.7 C-03 | NOT_READY | 需要EXP Trail/Focus与WATCH精确Revision/章节/时码，且W-02/API-081与X-02仍HOLD；无真实双向Checkpoint。 | 跨面状态/数据/权限/恢复 | B1 | B0、B2、B3 | 先完成X-02/W-02前置；再补显式动作、交接摘要、失败和双向返回状态。 | 精确对象/Revision/章节/时码；目标端重新核权；Checkpoint失效安全降级。 | YES |
| C-04 | Studio→Admin→WATCH作品发布旅程 | Studio规范V1.1 §6；Admin规范V1.1 §9.3—§9.5；WATCH规范V1.1 §9.2 | CEI不适用Studio/Admin内部；WATCH部分适用 | B3 §3.7 C-04 | NOT_READY | 同一真实作品闭环、独立Reviewer/Gate、10张RLS关闭业务表、Runtime/Receipt未验证；UI不能模拟发布通过。 | 跨面业务/权限/发布/授权 | B0 | B1、B2、B3 | 先核验专业合同与真实业务链；B3补精确Revision交接和各失败状态；不复制Work/Publication真源。 | 同一Creator/Project/Root/WorkRevision贯穿；Reviewer/Owner/Gate分离；PublishedPointer精确；WATCH逐请求核验。 | YES |
| C-05 | WATCH↔Personal Space收藏/继续/札记 | WATCH规范V1.1 §9.3—§9.5；Personal规范V1.1 §8 | CEI视觉规范V1.0 §4.3—§4.4 | B3 §3.7 C-05 | NOT_READY | WatchSession/API-081未闭环，个人域服务/Grant不存在；用户主动行为和个人Resume不能建立。 | 跨面个人数据/授权/恢复 | B0 | B1、B2、B3 | 先关闭W-02/W-03/P-02/P-03；再定义主动收藏/札记/继续的确认与回执UI。 | 仅用户主动操作；PersonalDataGrant有效；源对象精确引用；撤权后停止读取。 | YES |
| C-06 | 六工作面与唯一全局墨痕协作 | 全局底座V1.1 §9.1—§9.6；六份专项规范各自情境输入 | CEI视觉规范V1.0 §4.5 | B3 §3.7 C-06 | NOT_READY | 唯一Host、统一ContextEnvelope、TaskReceipt/ExecutionReceipt/Checkpoint服务未实现；六面适配器和不同介入程度缺运行证据。 | Agent/组件/跨面状态/权限 | B0 | B1、B2、B3 | 补六面情境输入/输出、Host状态、任务Receipt映射和目标端重新核权；不得建立六个Agent。 | 六路由唯一Host；同Root跨面；静音不停止任务；不同用户/Project隔离；无权拒绝。 | YES |
| M5-01 | 唯一D/L/G与作品发布消费链 | M5专业合同、Studio规范V1.1 §3—§6、Admin规范V1.1 §9.3—§9.5 | CEI UI规范不决定专业链 | B3 §3.8 M5-01 | NOT_READY | 既有链条需按M5合同保留，但H-01—H-16及Gate/Runner/Registry等限制未关闭；当前不构成可任意修改的施工任务。 | 专业流程/资格/发布/授权 | B1 | B0、B2、B3 | 仅在授权后按专业合同做精确差异映射；施工图明确KEEP/禁止改动及授权门。 | 唯一D/L/G/Registry/Runner；Gate独立；真实Receipt与发布指针；未授权不施工。 | YES |
| M5-02 | Agent与Provider双主体协作 | 全局底座V1.1 §9.4—§9.7；AGENT/AGENT_PRO/API合同 | CEI视觉规范V1.0 §4.5 | B3 §3.8 M5-02 | NOT_READY | Agent/Provider调用、授权、外发、成本/Receipt边界需按专业合同；当前运行与权限状态未验证。 | Agent/Provider/权限/事件/安全 | B0 | B1、B2、B3 | 补UI显示的真实任务/Provider状态与授权边界；不在UI层模拟执行或把Provider输出当专业Gate。 | 每次工具调用核权；授权可撤回；未知响应不伪装成功；真实执行Receipt可追溯。 | YES |
| AUTH-01 | Session/Principal/Account/Owner/Project/Membership | Security/Data合同；Studio规范V1.1 §9.2；Personal规范V1.1 §8.4 | CEI视觉规范V1.0 §4.4、§4.6（身份展示） | B3 §3.8 AUTH-01 | PARTIAL | Session/Account局部存在，但Principal、ProductLevel、Membership、Grant与Owner边界未完整落地；UI可展示的身份摘要与授权判断需要逐项区分。 | 身份/权限/跨面治理 | B0 | B1、B2、B3 | 由B0确认唯一身份/权限合同；B1映射现有Session与缺失模型；B3补登录/角色/项目/等级状态的展示规则。 | 身份展示不授权；Owner/Project/Membership作用域由服务端判定；跨Owner和撤销负例拒绝。 | YES |
| AUTH-02 | 私有Schema/RLS/migration/API-081安全 | Security/Persistence/API合同；WATCH规范V1.1 §7；Personal规范V1.1 §3 | CEI视觉规范V1.0 §4.4隐私原则 | B3 §3.8 AUTH-02 | NOT_READY | 10张业务表RLS关闭、watch_sessions零策略、explore_sessions无policy、API-081/Schema不一致；私有数据不可交给前端或Codex自行决定。 | 数据库/RLS/身份权限/安全 | B0 | B1、B2、B3 | 由B0/专业Owner核验真实Schema/策略；B1映射调用链；B2保持HOLD；B3仅定义失败关闭UI。 | 云端Schema/迁移/RLS真实证据；匿名/跨Owner/撤权拒绝；不猜测历史孤儿归属。 | YES |

## 5. 全平台关键产品体验的补充判断

### 5.1 全局底座

- 可直接继承：R4全局父壳方向、全局浅纸/温润白视觉基调、统一墨痕身份、桌面/移动导航角色原则、PDW Token值、三轴状态语义。
- 必须补齐：CEI旧Token与PDW新Token裁决表；GlobalNav/AccountMenu/MobilePrimaryNav/GlobalFooter/MohenHost/MohenMark/MohenHint/MohenPanel的组件树、关键属性、状态/反馈/键盘行为；全局视口/安全区与每个工作面的实际布局映射。
- 不能交Codex自行决定：导航入口顺序、Admin可见性、墨痕是否主动弹出、静音是否影响任务、提示触发门槛、全局色彩Token和状态语义。

### 5.2 HOME

- 已明确：六种发现视角、27项设计身份、HOME-00—08稳定职责、连续横向漫游、多尺度卡片、附近线索、用户控制、HOME→EXP与返回恢复。
- 未闭合：真实L5/G5读模型、27项身份映射、topicKey隔离；每类卡片在不同视口下的具体布局/内容层级与组件属性未全部在施工图定位。
- 禁止Codex自行发挥：将27项设计夹具当生产内容；将编辑并置当历史因果；将停留/点击写成已确认兴趣；擅自改成纵向门户卡片墙。

### 5.3 EXP

- 已明确：探索导演四层职责、12×10元素/意图矩阵、八类核心对象、Candidate/Transition/Trail/Branch分离、用户确认、Focus/Claim/Source/Evidence同步、23项验收。
- 未闭合：不同Surface在各视口的组合规则、组件主次布局、焦点切换动画/反馈、证据展开/收起和失败恢复的页面级施工细节；逐边证据HOLD未关闭。
- 禁止Codex自行发挥：自动推进焦点；把Candidate当已提交Trail；把相邻对象当历史关系；用解释文本替代需要视觉表达的舞台变化；绕过H13证据门。

### 5.4 Studio

- 已明确：委托→研究→认识→创作→交付五阶段、U0—U4决策关口、双组件、13类资产、WorkRevision/CAS和交付责任。
- 未闭合：阶段导航/研究区/作品舞台的精确布局、工作区比例、移动端切换、组件输入输出、各U门按钮/反馈/禁用/失败/恢复状态；CEI视觉规范明确不覆盖Studio内部。
- 禁止Codex自行发挥：把U0—U4改成D/L/G；把四阶段旧UI直接保留；把Agent建议当用户确认；把保存当发布；建立第二项目/作品/Agent真源。

### 5.5 Admin

- 已明确：八工作区、四队列、六条治理路径、Owner/Reviewer/Operator/专业Gate职责分离。
- 未闭合：各工作区页面结构、队列列表/详情、对象上下文、筛选/搜索/分页/批量动作、迁移旧九入口、桌面/移动适配及状态反馈。
- 禁止Codex自行发挥：保留九入口作为最终结构；将Agent自动处理队列变成人工Reviewer队列；合并Owner/Reviewer/Gate决定；用UI显隐代替服务端权限。

### 5.6 Personal Space

- 已明确：五区域、A—H数据责任、个人数据默认私有、InterestCandidate与用户确认兴趣分离、Resume/Checkpoint引用、授权撤回。
- 未闭合：五区内部布局、首屏内容优先级、兴趣脉络图/旅程/继续体验的可视化组件、空态和移动导航；当前无正式/me路由和个人域服务。
- 禁止Codex自行发挥：沿用CEI六区作为最终信息架构；把点击/停留变成兴趣；把A—H机械建成八张表；默认向Agent开放私人资料。

### 5.7 WATCH

- 已明确：作品世界→沉浸体验→章节/依据→主动收藏/继续/返回；精确WorkRevision/PublishedPointer；复杂媒介DEFER。
- 未闭合：作品世界筛选/策展组件、章节/依据抽屉、播放/阅读进度与图文降级在不同视口下的精确规则；API-081/Schema/RLS未闭合。
- 禁止Codex自行发挥：把自动翻页伪装成视频；以Work ID/标题代替精确修订；以观看停留推断喜欢；绕过rights/G5/consumer检查。


### 5.8 可拆分的UI-only局部任务（不等于整项READY）

以下只说明设计基础相对明确的局部范围，不代表本轮授权Codex施工，也不解除对应Mapping整体PARTIAL/NOT_READY状态：

| 局部范围 | 可继承依据 | 可做边界 | 明确禁止扩张 |
|---|---|---|---|
| G-03桌面/移动导航静态壳 | 全局底座V1.1 §9.2、§9.6；B0.2五项导航Owner裁决；R4 globalHeader | 仅导航结构、选中态、账户入口呈现和安全区布局 | 不推断角色权限、不增加第六项、不改专业账户/权限服务 |
| H-01/H-02 HOME视觉舞台与漫游控制 | HOME规范V1.1 §9.1—§9.6；R4 homeFrame；CEI HOME V1.8.3继承 | 只实现页面视觉/本地交互框架和明确的暂停/手动控制 | 不接入未通过资格核验的Feed、不把27项夹具当生产内容、不模拟EXP持久交接 |
| S-01 Studio五阶段导航壳 | Studio规范V1.1 §9.1；R4 studioWorkspace | 只呈现U0—U4阶段结构和已定义的用户确认入口外观 | 不把UI进入当确认，不改D/L/G，不伪造真实阶段状态 |
| A-01 Admin八工作区/四队列导航壳 | Admin规范V1.1 §9.1—§9.3；R4 adminWorkspace | 只做信息架构和导航呈现，旧九入口映射须保留 | 不实现治理决策/权限/批量操作，不删除未映射旧功能 |
| P-01 Personal Space安全空态骨架 | Personal规范V1.1 §8.1；R4 personalWorkspace | 仅五区域导航、匿名/无数据安全空态，不读取个人数据 | 不建立个人数据服务，不推断兴趣，不绕过PersonalDataGrant |
| W-01 WATCH只读作品呈现框架 | WATCH规范V1.1 §9.1—§9.2；R4 watchWorkspace/w4Reader | 仅对现有合法PublishedPointer内容呈现只读阅读/章节结构 | 不接进度保存、不模拟视频播放器、不绕过逐请求rights |
| W-04媒资异常状态呈现 | WATCH规范V1.1 §6、§9.5；既有代理合同 | 仅呈现真实服务返回的受限/失效/加载失败状态 | 不更改代理、缓存、rights或资格判断 |

这些局部任务在真正交给Codex前，仍需在施工图中给出精确R4区域/组件定位、改动文件、验收步骤和授权范围。未完成这些引用与任务卡之前，不应直接把本表当成可执行任务单。

## 6. B0—B3最小回补任务清单

以下是对既有成果的定点补齐建议，不是新增阶段，不是新的平行Mapping，也不授权立即执行。

| 缺口ID | 问题与证据 | 主责阶段 | 需处理的现有文件 | 最小回补动作 | Owner决策 | 前置依赖 | 验收标准 | 下游影响 |
|---|---|---|---|---|---|---|---|---|
| AUD-B0-01 | CEI视觉规范V1.0仍标现行、CEI交付包仍引用；未进入AUTHORITY_INDEX/B0.10 | B0 | 阶段B总报告V1.1、AUTHORITY_INDEX | 登记CEI文件身份/版本/适用范围/状态；形成CEI→PDW继承矩阵；明确不构成并列UI基线 | 已有PDW签收权威可作为原则；若发现R4/PDW未定义而CEI有关键规则，再提交Owner | 读取B0.10/B0.11与PDW七份最终规范 | CEI每个适用规则有KEEP/ADAPT/REPLACE/ADD/DEFER；权威层级唯一 | B1/B2/B3 |
| AUD-B1-01 | 38项Mapping是工程工作单元，不等于完整UI设计需求覆盖；Studio/Admin/Personal/WATCH页面级要求未全部拆解 | B1 | 阶段B总报告V1.1 B1章节及现有Mapping | 在原38项ID下增设必要UI子要求/审查ID；逐一覆盖R4区域和七份专项，不改原38项ID | 否，已签收PDW定义作为输入 | AUD-B0-01 | 每个关键页面/组件/状态均有来源、工程映射、缺口和责任；无漏项 | B2/B3 |
| AUD-B1-02 | 组件输入输出、响应式、异常/恢复、无障碍规则分散在R4和专项规范，B3未逐项映射 | B1 | B1 Mapping及证据索引 | 对全局、HOME、EXP、Studio、Admin、Personal、WATCH及跨面行为建立完整设计需求索引 | 否；缺少的关键产品决策另列 | AUD-B0-01 | 每项有稳定ID、来源、代码/服务事实、测试/验收方式 | B2/B3 |
| AUD-B2-01 | CEI旧规则与PDW规则未逐项形成差异裁决 | B2 | 阶段B总报告V1.1 B2章节 | 对AUD-B0-01形成的继承矩阵逐项裁决KEEP/ADAPT/REPLACE/ADD/DEFER，保持实施性质与处理动作双轴分离 | 仅对上位规则确实冲突且无法从Owner签收成果确定时 | AUD-B0-01、AUD-B1-01 | 无未登记旧规则；冲突均有Owner依据或HOLD | B3 |
| AUD-B2-02 | 部分UI依赖与系统HOLD未在每项UI任务中直接体现 | B2 | B2.2.1、B2.4及现有HOLD登记 | 将H-01—H-16/D-01—D-03及权限/运行限制关联到具体UI子要求，不解除任何既有HOLD | 否 | AUD-B1-02 | 每项被阻断UI有明确阻断原因、依赖和解除证据 | B3/B4 |
| AUD-B3-01 | G-01/G-03/G-06未形成可定位的全局组件/Token/导航施工细则 | B3 | 原B3施工图册V1.1 G-01/G-03/G-06原位更新 | 补组件树、精确R4区域/选择器、唯一Token表、桌面/移动导航、组件状态、键盘/焦点/Reduced Motion | 仅对未定义的视觉例外 | AUD-B0-01、AUD-B2-01 | Codex可按明确组件/Token实现；所有状态可判定；不新增全局壳 | 所有页面 |
| AUD-B3-02 | H/X/S/A/P/W页面工作面设计深度不均；Studio/Admin/Personal/WATCH尤缺布局/响应式/组件状态 | B3 | 原B3施工图册V1.1对应38项卡 | 每个工作面补区域布局、信息层级、组件职责/输入输出、视口变化、关键交互状态、异常/空态/权限/恢复；引用R4及专项精确位置 | 仅在R4和专项均未定义的关键产品选择 | AUD-B1-02、AUD-B2-01 | 六工作面关键旅程和所有页面状态均可由Codex实施、验收者可复现 | B4 |
| AUD-B3-03 | 跨面C-01—C-06和唯一墨痕状态仅有字段/边界描述，缺全链路UI状态/反馈图 | B3 | 原B3施工图册V1.1 C-01—C-06/G-04/G-05 | 补发起/确认/执行/目标端拒绝/返回/锚点失效/撤权/部分完成/失败恢复的状态转换和页面反馈 | 否；只要严格继承现有PDW/专业合同 | AUD-B1-02、AUD-B2-02 | 每条旅程有起点、动作、目标状态、失败分支和恢复预期 | B4 |
| AUD-B3-04 | 现有38项卡的工程落点与UI设计要求未逐项双向追溯；验收步骤不全 | B3 | 原B3施工图册V1.1对应条目及验收/回归部分 | 为每项新增UI子要求写入精确代码路径/组件、实现动作、不可改动项、正反/异常验收及证据形式 | 否 | AUD-B1-02、AUD-B2-01 | 从设计来源能找到施工图和代码落点；从验收用例可回查设计要求 | B4/B5 |
| AUD-GOV-01 | AUTHORITY_INDEX/CURRENT报告Blob SHA仍为102a65d…，而当前main总报告实际Blob为d9a27c…；progress已记录后者 | B0治理配合 | AUTHORITY_INDEX、CURRENT、progress | 同步报告当前Blob SHA、审查附件入口和Owner待审状态；不改PLAN | 否 | 本附件和总报告更新后 | main回读四份文件SHA一致，引用可访问 | B4/B5 |
| AUD-GOV-02 | PLAN V1.45 §7.1 B3首行仍记ISSUED_PENDING_REVIEW / WAITING_B0_B1_B2，与总报告/AGENTS/CURRENT的B3_COMPLETE/B4_READY不一致；progress已记录该差异 | PLAN治理，不属于B0—B3回补施工 | PLAN V1.45 | 本轮不修改；另行授权后定点校正该状态字段，保持阶段顺序不变 | 需要Owner单独授权修改PLAN | 本次审查结论 | PLAN状态与总报告、AUTHORITY_INDEX、CURRENT、AGENTS一致 | B4治理准入 |

## 7. 最终唯一施工图如何形成

最小回补后，不另建第二份施工图册，不新建并列UI规范。最终结构建议为：

1. 阶段B唯一总报告V1.1：继续承载标准、阶段状态、审查结论和成果导航。
2. 唯一B3施工图册MAB-B3-BLUEPRINT-01：在原路径原位更新版本，承载全部38项稳定Mapping及其必要UI子要求、工程落点、权限/数据/Agent约束、验收和授权门。
3. PDW-06 R4：继续作为唯一全平台整合HTML原型。
4. PDW-00—PDW-06七份专项V1.1：继续承担各工作面/全局底座的专项行为、状态、数据权限、交接和验收责任。
5. MHKA-00—05及现行专业合同：只按各自职责约束系统和专业语义。
6. CEI视觉规范V1.0：经B0正式裁决后，仅保留其仍有效的历史规则追溯；不作为与R4/PDW并列的第二UI基线。
7. 本审查附件：作为回补依据和审查记录，不成为新的产品设计规范或施工图册。

**Codex任务必须从唯一施工图册的具体Mapping/子要求出发。** 每次开发任务只带入当前任务所需的R4区域、PDW专项条款、专业合同、当前main代码落点、HOLD/授权门和验收步骤。Codex只可选择不改变产品/合同结果的代码实现细节；遇到未定义的关键视觉、行为、数据或权限语义必须暂停并提交Owner问题，不得自行补设计。

## 8. B4与后续准入建议

- 按PLAN V1.45及既有状态记录，B3原执行方自检为B3_COMPLETE / B4_READY；本审查不擅自改写PLAN或B3历史状态。
- 按本轮新增质量标准，尚未形成经审查确认的完整Codex施工图；因此不建议按“全平台施工图已完全准出”直接进入B4全量批次整合。
- 建议先由Owner审阅本附件并授权最小回补；B0/B1/B2/B3按本附件责任定点完成后，再对修订后的唯一B3施工图做标准复审。
- 若Owner希望B4先对不受影响且已READY的局部内容做批次预排，必须明确排除所有PARTIAL/NOT_READY项目；本轮没有将任何完整Mapping判为READY，因此不能据本报告直接形成全平台B4批次。
- 阶段C仍未授权；本附件不授权代码施工、数据库/RLS/权限变更、Agent Runtime、部署或生产发布。

## 9. 本轮自检与停止点

| 自检项 | 结果 |
|---|---|
| 施工图标准七项准出条件逐项审查 | 完成，7项均PARTIAL |
| PDW全平台六工作面、全局底座及七份专项覆盖 | 完成；R4各工作面区域与专项规范均已核对 |
| 原有UI规范身份、版本、适用范围核验 | 完成；CEI规范发现未进入权威索引的继承缺口 |
| 新旧设计差异与建议处理关系 | 完成；逐项列出KEEP/ADAPT/REPLACE/ADD/DEFER建议 |
| B0—B3责任链和回补主责 | 完成；B0/B1/B2/B3均有定点回补项 |
| Codex就绪矩阵 | 完成；38项覆盖，14 PARTIAL、24 NOT_READY、0 READY |
| 缺口主责/回补动作/验收证据 | 完成 |
| 设计、工程实现、运行验证区分 | 完成；未升级任何NOT_RUN/NOT_VERIFIED |
| 唯一权威与文件治理 | 保持；不新建并列施工图册/规范/总报告 |
| 本轮禁止事项 | 遵守；PLAN/B0/B1/B2/B3/PDW/MHKA/合同/代码/数据库/API/权限/Runtime/部署均未修改 |

**停止点：** 审查和回补方案设计完成，等待Owner审核与下一步授权。不启动回补、不启动B4/B5、不启动阶段C、不进行代码施工或运行测试。

---
