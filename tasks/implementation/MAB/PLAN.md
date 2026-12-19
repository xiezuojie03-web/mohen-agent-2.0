# 墨痕 MoHen 2.0｜唯一权威全景施工计划

版本：V5.99｜更新：2026-12-18（UTC+8）
适用仓库：`xiezuojie03-web/mohen-agent-2.0`｜唯一正式分支：`main`

> **本文件是墨痕2.0唯一权威施工计划。** 本文件统领M0—M8完整建设主线，并在M5准出前统筹PDW专项及其阶段A/B/C。任何专项计划、审计、施工图、状态镜像和报告均不得另行定义全局主线、阶段顺序或跨阶段依赖。当前MAB第五步的专项执行规则也纳入本计划的从属范围。

## 1. 项目目标与唯一建设主线

墨痕2.0的目标是在既有真实工程和生产能力之上，完成产品体验升级、能力接续、必要补强、系统集成、真实业务验证及受控投运。它不是重新开发M5，也不是只完成设计文档、原型、施工图或能力清单。

**唯一建设主线：M0 → M1 → M2 → M3 → M4 → M5 → M6 → M7 → M8。**

- M0—M8是唯一项目建设阶段序列。不得用WP-0—WP-6、三条主线或其他新阶段体系替代。
- PDW不是第二条建设主线，不是M0—M8之外的新阶段；它是因M5原有UI产品体验不能满足全平台目标，在M5准出前插入的专项。
- PDW分阶段A、B、C，分别承接产品设计、工程交接准备、工程实施与验证。它们是PDW内部阶段，不与M0—M8并列。
- **MAB整体是服务于STC-06的工程审计、设计依据补强与施工交接准备专项。** 前四步形成并核验工程基线、能力差异、生产证据和设计依据；第五步完成308项能力的最终定点补充、施工任务组织及一次性交接收口。MAB不是独立工程施工线，也不承担STC-06本地工程实施、真实运行、跨工作面集成回归和最终系统验收。
- MAB第五步是MAB专项的收官步骤，负责把前序成果转化为可执行、可追溯、边界清晰的STC-06施工输入；它不是另起一个工程施工阶段。
- PDW阶段C仍由STC-00—06承担工程实施与验证；MAB为STC-06提供完整施工依据和交接包，不替代、不重复STC-06的施工批次及验收体系。

全局层级固定为：

`M0—M8唯一建设主线 → M5准出前插入PDW专项 → PDW阶段C（STC-00—06）`

`MAB整体作为服务STC-06的审计与施工交接准备专项 → 前四步形成依据 → 第五步完成定点补充与一次性交接收官 → STC-06按既有批次实施、集成、回归和最终验收`

### 1.1 不可变工程原则

1. M5已有真实业务对象、生产链、数据、服务、任务/回执、D/L/G、Runner/Registry、研究创作、作品修订、发布与消费能力必须先核实、继承和复用；优先KEEP/ADAPT，只有证据证明真实缺失时才ADD。
2. PDW解决全平台产品体验、工作面组织和体验—工程衔接问题，不以新界面尚未接入为由否定M5既有后端或业务能力，也不构成重建M5的理由。
3. 设计完成、代码存在、隔离验证、真实运行、生产授权、专业Gate签发和Owner验收是不同状态，不得相互替代。
4. 真实业务能力不得以Demo、静态原型、模拟数据、Fixture或单一接口成功代替。
5. 已完成并正式验收的成果直接继承；只对受新证据、代码、合同、数据、环境或Owner正式决策影响的范围定点复核。
6. 未解除的HOLD、NOT_VERIFIED、NOT_RUN、DEFER及专业Gate限制必须如实保留，不得因计划修订或阶段名称变化自动解除。

## 2. M0—M8唯一建设主线

本章是项目阶段定义、依赖、交付和准出的唯一全局依据。M阶段历史准出状态是历史成果继承基线，当前状态必须结合最新正式成果和真实证据更新，不得机械恢复旧快照。

### M0｜工程基线审计与目标差异责任归属

**目标：** 查明既有工程现场、当前代码/数据/服务能力与批准目标之间的差异，明确能力归属和责任边界。

**核心任务：** 既有系统盘点；目标与现状差异核对；能力、模块、数据和责任映射；已存在成果与真实缺口区分。

**输入：** 原始工程、合同/设计基线、既有审计与测试证据。
**输出：** 工程基线、差异责任归属和后续M1—M8施工输入。
**历史状态：** `M0_AUDIT_EXIT_PASS`。已完成成果直接继承；只有后续代码、合同或真实证据发生影响性变化时才定向复核，不重做全量盘点。

### M1｜身份、安全、权限与恢复底座

**目标：** 建立真实主体身份、会话、安全边界、授权控制、撤权和可恢复底座。

**核心任务：** Creator/Owner身份与项目归属；Web/Worker身份边界；最小权限、匿名及跨Owner拒绝；会话撤权、旧凭据失效；备份、恢复和失败关闭。

**输入：** M0差异责任基线及身份/安全专业合同。
**输出：** 可供M2—M8复用的身份、授权、安全与恢复能力及证据。
**历史状态：** `M1_CONDITIONAL_EXIT`，不是完整安全PASS。M1-C01—C04等生产身份、会话撤权、旧凭据失效和安全恢复条件，按原责任与最迟关闭点约束相应动作。

### M2｜原件持久化、载体读取与授权复用

**目标：** 建立合法来源、原件字节、私有持久化、载体读取、精确版本及授权复用能力。

**核心任务：** Source/Version/Raw及原件字节与SHA核验；私有Storage；非文本载体读取与定位；权利、用途、consumer、scope和授权复用；备份恢复及使用记录。

**输入：** M1身份/权限/恢复底座及来源权利合同。
**输出：** 可追溯、可验证、可授权复用的原件与读取能力。
**历史状态：** `M2_CONDITIONAL_EXIT`，仅限定UTF8候选和最小持久层范围。真实原件/私有Storage、非UTF8载体读取、授权复用等M2-C01—C03继续按原合同关闭；临时文件、ref/hash或元数据不等于原件字节PASS。

### M3｜D00—D05、Registry与独立Gate

**目标：** 建立并验证统一知识生产阶段、Runner/Registry执行绑定和独立资格审查链。

**核心任务：** D00—D05阶段输入输出和连续执行；L0—L8知识层级与对象关系；G0—G5独立Gate；Registry唯一执行绑定；资格签发、撤权、消费和恢复。

**输入：** M1/M2身份、原件、权利及持久化能力。
**输出：** 可追溯的生产阶段、知识对象、Receipt、资格及消费边界。
**历史状态：** `M3_CONDITIONAL_EXIT`，仅限定代码/隔离服务工程范围。正式独立Reviewer、资格签发/撤权/消费与恢复条件未满足前，相关动作保持HOLD，不得由Producer/Operator代签。

### M4｜混合Agent与受控Provider执行器

**目标：** 建立内部Agent与外部Provider在同一任务Root下的受控协作和可审计执行。

**核心任务：** 委托、执行器、Provider适配；精确输入输出与来源权利；模型/版本/费用；ExecutionReceipt；超时、未知响应、失败关闭及恢复。

**输入：** M1—M3提供的身份、权限、知识生产、资格和数据基础。
**输出：** 可追溯、可核验、受费用和权限控制的混合执行能力。
**历史状态：** `M4_CONDITIONAL_EXIT`；真实双主体协作曾为`MIXED_NOT_VERIFIED`。既有计划、候选收包、协调与恢复能力可继承；真实Provider、合法最小外发、实际费用、永久Receipt及真实中断恢复按M4-C01—C04与M5准入要求关闭。Owner对既有API/模型调用的授权不等于真实混合协作已通过。

### M5｜Studio创作、Admin、发布与WATCH

**目标：** 在M0—M4既有真实能力之上，形成同一真实作品从委托、研究、认识、创作、治理、发布到WATCH消费的完整业务链，并完成PDW专项插入后的全平台体验升级和M5整体准出。

**既有能力与任务继承：**
- 继承Project、ResearchTask/Event、Asset/Revision、DirectorPlan、Delegation、ExecutionReceipt、Work/WorkRevision、SubmissionSnapshot、PublishedPointer及既有服务/API/数据真源。
- 继承D00—D05、L0—L8、G0—G5、Runner/Registry、来源权利、资格、发布与消费机制。
- 既有M5业务合同ST-01—ST-09的动作和依赖继续有效；按真实缺口接线和局部验证，不因PDW插入而重建。
- M5原有生产能力继续推进；PDW阶段门不得追溯撤销既有独立授权，也不得将M0—M5无关工作全部改为等待PDW完成后才可执行。

**核心业务链：**
1. Creator受权委托与研究意图 → Brief/Plan及真实项目绑定。
2. 合法来源、原件、知识资产检索与读取 → 按实际缺口选择D00—D05必要工序。
3. 取得对应独立G0—G5资格 → 形成可追溯证据、主张、关系和人文解释。
4. 同一作品进入Studio导演、创作、局部修改、保存/恢复并形成不可变WorkRevision。
5. Admin对真实条目、来源、证据、认识状态、权利、用途、版本、缺口和撤回进行治理。
6. 由具名Operator、独立Reviewer/Gate及媒资逐动作许可完成精确WorkRevision审核与发布。
7. WATCH消费同一已发布修订；逐请求复核当前资格、rights、purpose、consumer、scope和source；撤权后阻断新消费并处理可控缓存。

**八个整体验收维度：** 自然语言创作入口；内外AI混合协作；真实来源/证据/D-L-G生产；13类知识资产生命周期；Studio真实创作（H1/H2/H3及19组件适用性）；Admin知识资产治理；独立G5、媒资权利与发布；WATCH同修订合法消费与撤权。八维必须由同一真实作品贯通，不能用八个互不相关的Demo拼成PASS。各维度分别保留能力实现、上下游集成、环境验证、同一任务证据和Owner体验状态。

**M5准出条件：**
- 同一真实作品贯通八维业务链，适用对象、版本、来源、权限、Receipt、状态和恢复均可追溯。
- 既有M5能力得到保全；应补能力完成实际实现和适用集成，不以界面存在或代码存在代替。
- 适用正向、负向、幂等、并发、撤权、失败恢复及真实业务验证通过。
- PDW阶段A/B/C达到各自准出要求；PDW成果已由现行MHKA/专业合同和B3吸收，阶段C适用集成及真实验证完成。
- 适用专业Gate/独立Reviewer职责完成；HOLD、DEFER、NOT_RUN、NOT_VERIFIED及生产限制明确披露。
- Owner基于真实系统、真实测试账户、实际数据和可追溯证据完成正式验收。

**并行边界：** M5既有业务能力、安全、数据完整性、CI和已授权施工批次可按原依赖继续；PDW设计和阶段B/C不得复制、改写M5业务真源或合同。一个未完成能力只阻塞其真实下游，不得扩大为全局停工；涉及身份、权利、Gate、生产写入或部署的动作仍须满足对应专项授权。

### M6｜全量合同回归与延期能力闭环

**依赖：** M5真实作品八维准出，且适用安全与专业条件有有效回执。

**核心任务：**
- 85个API逐ID核对合法/错误/鉴权/版本并发/幂等/wire兼容。
- 152个动作逐ID核对前端触发、handler、API/事件、持久化/授权和界面状态，覆盖62模块及五图归属。
- 63方法/19 Skill、H1/H2/H3、19组件及专业验收条款分别映射测试或明确延期。
- Skill自生长按真实回执采集、候选生成、Owner具名确认后激活逐段验收。
- 验证AT-01—16、X1 A01—A07、Gate合同及相关安全反例。
- L6—L8及完整EXP按设计冻结、实现、测试、启用分别登记；延期项提交具名排期。
- 完成类型检查、构建、既有回归、集成、E2E和设备体验检查；7份代际合同及3份requirements验收矩阵完成逐字段差异合并，生效切换留待M8授权。

**输出/准出：** 全部适用分母逐行有结果与证据；核心链路无未关闭P0/P1或关键NOT_RUN；延期项明确标记，不计入完整运行验收通过。

### M7｜KAD5关联双课题真实验收

**依赖：** M6核心链路通过，合法原件、真实Provider权限/预算和Gate启用范围具备。

**双课题：**
- A：隋唐大运河及江南水路连接。
- B：宋代江南运河沿线的城镇与日常生活。

**核心任务：** A以合法可校验原件、可回放读取和材料观察形成有据主张及人文解释，保存真实研究资产和委托回执；B合法检索并精确复用A的稳定修订，完成跨项目鉴权，新增来源、读取、关系或人文发现；通过创作、Admin条目、合法发布/观看、撤权和恢复，保留Provider/版本/费用、DB迁移及Gate决定证据。

**输出/准出：** 保留KAD5原编号A1/A2/A3/A4/B1/B2/P1/G1/O1及跨题复用关系证据。真实研究若缺原件或资格，可形成诚实失败报告，但不得签署`KAD5_VERIFIED_LIVE`。

### M8｜生产授权启用、旧运行代际退役与交接

**依赖：** M6/M7结果及具体投运范围审定；延期项明确作为核心范围阶段交付。

**核心任务：** 形成准确commit、构建/测试、Schema差分、备份与恢复、权限/策略、风险和回退发布包；分别核验权威入口切换、真实DB/Storage变更、Gate启用、main推送和生产部署授权；隔离/预发兼容验证后，按授权窗口执行生产迁移、切换和部署；受控退役旧运行代际；以真实浏览器、真实角色和真实数据验证Owner首用户私有入口、登录、Studio、Admin、独立审核/发布、WATCH、已启用探索角色及POS/NEG/AUTH、恢复和撤权。

**输出/准出：** 生产运行资格、旧代际/权限/数据兼容路径和回退方案均有证据；公众开放与Owner私有入口分别受控；未覆盖角色/功能保持HOLD，不得宣称全功能开放。

## 3. M5准出前插入的PDW专项

### 3.1 专项定位与范围

PDW因M5原有UI产品体验不能满足全平台产品目标而插入，目的是完成六个工作面与唯一全局MoHen的产品体验升级，并将已签收设计成果转化为可施工、可集成、可真实验收的工程输入。

PDW：
- 是M5准出前专项，不是独立建设主线或M0—M8之外的阶段。
- 不否定M5既有真实生产能力，不重建M5业务真源、数据对象、API、Runner/Registry、D/L/G或发布消费链。
- 不替代M5原有业务施工、专业Gate、生产验证和M5整体准出。
- 不自动授权生产代码、数据库、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据或部署变更。
- 与M5既有任务按真实依赖并行衔接；PDW只阻断必须依赖其设计/工程交接/体验验收的工作，不阻断无关且已获授权的M0—M5任务。

### 3.2 阶段A｜PDW-00—06产品设计与体验交付

**目标：** 完成全平台产品体验设计及设计—工程交接。阶段A已完成，PDW-00—06均正式关闭并获Owner签收；PDW-06 R4为唯一完整全平台整合交互原型基线。

| 工作包 | 责任范围 | 当前继承状态 |
|---|---|---|
| PDW-00 | 全平台统一体验底座、全局MoHen、导航、视觉Token、共用组件及中性工作面占位 | 已签收；不包含六个工作面的专属业务设计 |
| PDW-01 | HOME CEI继承性完善与全局体验规则映射 | 已关闭；既有HOME专项成果继承 |
| PDW-02 | Studio五阶段委托—研究—认识—创作—交付、U0—U4人工决策关口及舞台体验 | 已关闭；继承双组件和R4整合基线 |
| PDW-03 | EXP对象驱动探索、证据/时间/空间/关系及探索旅程 | 已关闭成果继承；不以主题双组件试验替代完整工作包 |
| PDW-04 | Admin治理工作面、角色权限、队列、审核/退回/发布/撤回 | 已关闭成果继承 |
| PDW-05 | Personal Space个人体验、数据对象、授权、恢复及工程依赖 | 已关闭并获Owner认可 |
| PDW-06 | WATCH作品世界、浏览、沉浸消费及全平台整合 | 后续增补的第七工作包，已关闭；R4为唯一完整整合HTML原型 |

**阶段A交付：** PDW-00—06正式签收成果、唯一R4整合原型、五层设计—工程交接材料、各工作包责任/行为/数据/权限/异常与验收依据。

**阶段A准出：** 七个工作包均完成设计交接和Owner签收；阶段A已满足。原型只作为体验设计表达，不代表工程实现或真实运行通过。

### 3.3 阶段B｜全平台工程交接与施工准备

**目标：** 将R4、PDW-00—06专项设计责任、MHKA/专业合同和M5当前真实工程能力映射为完整工程施工基线，使执行方无需猜测产品意图、工程边界、依赖和验收条件。

**准入：** 阶段A全部关闭、R4和专项签收成果可核验、M5阶段B既有审查基线可继承。已完成的设计不重开；只对具体冲突或遗漏定点处理。

**内部任务顺序：**
1. **B0｜权威基线定稿与差异审查：** 核实Owner裁决、MHKA、PDW、专业合同及现有工程事实的权威关系，确定唯一现行规范链。
2. **B1｜设计需求与既有工程能力映射：** 按能力/Mapping逐项核验产品要求、当前源码/服务/数据/权限及证据；区分继承、适配、缺失和证据受限。
3. **B2｜差异裁决与实施分类：** 对差异确定KEEP/ADAPT/REPLACE/ADD/DEFER/HOLD等处理方式、责任、依赖和授权边界；未决事项不自动转为施工许可。
4. **B3｜跨层一致性核查与唯一工程施工图册定点修正：** 本次仅对既有B3施工图册作定点修正，先厘清原有专业施工依据与PDW阶段B形成的B3之间的关系，再据此梳理B3；不新增专项阶段，不重开阶段B整体审查。

   **（1）修正原因**
   - 墨痕在PDW启动前已形成多份可直接指导工程实施的专业设计规范和技术合同；PDW阶段B又形成覆盖全平台的B3施工图册，两者存在内容重合、引用、补充及潜在冲突的可能。
   - 必须先查清两套施工依据的职责、继承和权威关系，避免把形成时间较晚或表述更具体误当作自动优先，也避免施工方面对重复或矛盾要求。

   **（2）施工任务与顺序**
   1. **还原文件体系：** 定向核对MHKA-00—05、既有专业设计规范/技术合同、B3及已签署的PDW阶段B成果，明确各文件的形成背景、适用范围、定义责任和相互引用；不重审已签收的PDW阶段A设计。
   2. **逐专业对照：** 以专业领域和具体设计事项为单位，对照原有专业施工依据与B3，识别继承、引用、补充、重复、差异、冲突及可能的替代关系；确认哪些原有专业文件本身就是有效施工依据。
   3. **确定权威归属：** 为每类设计事项明确唯一规范性定义来源及B3的执行转译责任。已有Owner决策和正式变更作为裁决依据；无授权依据的差异不得由执行方自行择一，未决事项列明影响并提交Owner裁决或保持受限。
   4. **定点修正B3：** 保留有效施工要求；对重复定义改为准确引用；将已批准的必要补充纳入对应原有位置；纠正冲突、失效指针和不清晰的施工入口。保持原B3文档身份和Mapping追溯，不另建并列图册，不在文末堆加内容或另起独立章节。
   5. **独立复核与收口：** 检查权威归属是否唯一、引用是否可定位、冲突是否有正式处理结论、B3是否仍能指导施工方完成任务；形成修订后的唯一B3及必要的核查证据和遗留问题清单。
   
   **完成条件：** 原有专业施工依据与B3的关系可逐项解释；重复、冲突、补充和替代事项均有明确处理结果或显式保留的Owner待决状态；修订后的B3职责清楚、引用准确、施工入口明确，并经独立复核。

   **（3）施工控制**
   - 本任务是PDW阶段B原B3工作项的定点修正，不新增阶段、不重做B0—B2、不推翻阶段B已签署成果，也不改变PDW阶段C和MAB第五步既有任务授权。
   - 不预设原有专业合同或B3天然具有整体优先权；按具体事项确定定义权威。未经Owner正式决策，不得静默修改MHKA、专业合同或既有签收设计。
   - 优先定向读取与具体事项直接相关的文件和章节，不全量重读历史档案；保留原Mapping ID、有效结论及HOLD/DEFER/NOT_VERIFIED等状态，不以文档修订解除工程限制。
   - 修订期间B3同一文件只允许单一执行方写入main；与MAB第五步在用依据协调版本切换，明确已完成批次的历史依据，不追溯改写既有核查结论。
   - 本任务仅涉及设计文件体系核查和B3文档修订，不授权代码、数据库、权限、Runtime、生产环境或部署变更。
5. **B4｜施工批次、顺序与回归依赖：** 将STC-00—06及R-01—R-13映射到施工图ID、前置依赖、并行条件、授权门、测试和关闭条件。
6. **B5｜阶段B整合、自检与Owner签署：** 将B0—B4成果整合为唯一可执行交接基线，完成一致性、自检、HOLD/DEFER披露并由Owner正式签署。

**阶段B交付：** 唯一阶段B正式总报告及其B0—B5成果、唯一B3工程施工图册、Mapping/差异裁决、施工批次依赖矩阵、R-01—R-13回归矩阵和阶段C交接清单。B0—B5的详细过程、交付与验收证据由阶段B总报告承载；本计划只定义全局顺序、责任、依赖和阶段门。

**阶段B准出：** B0—B5全部完成；全工作面和跨面关键旅程均有工程依据；B3施工图达到可施工深度；遗留限制、责任、授权和依赖明确；Owner正式签署。阶段B不实施代码，不解除HOLD/DEFER/NOT_RUN/NOT_VERIFIED，不自动授权阶段C。

**当前状态：** 阶段B已完成并由Owner正式签署；其成果直接继承，不重做B0—B5。本次仅按B3原工作项开展设计文件体系关系核查与施工图册定点修正，不重开阶段B整体审查。

**B3工作项正式收口与后续冻结规则（2026-12-17）：** B3内部第1—5项均已完成；第五项最终状态为`PASS_WITH_LIMITATIONS`，唯一B3为V1.42，正式记录见阶段B唯一总报告V1.13 §B3.14。B3专项现已正式收口，后续任务不得以结构优化、章节重排、迁移质量再审、一般性可读性改进或重复权威核查为由重新启动B3整体审查或继续优化B3结构。后续第五步及阶段C任务只按具体能力ID和所需条款定向读取B3 V1.42，将其作为唯一现行施工图依据；定向引用核验不等于重开B3结构审查。

只有出现以下任一实质触发，才允许提出有限复核：①可定位的新原始证据证明具体B3条款存在错误、冲突或失效引用；②Owner或有权专业责任方作出正式复核/变更指令；③实际施工或验收暴露出前序设计未覆盖且确实阻断具体能力的问题。复核须限定能力ID、具体条款、触发证据和影响范围；未经相应授权不得改变设计定义，不得扩大为全册结构审查。

### 3.4 阶段C｜全平台工程实施与验证

**目标：** 按阶段B批准的B3、Mapping和批次依赖，实施全平台体验工程、接续既有M5真实能力、完成跨工作面集成、真实系统回归和Owner最终验收。

**准入：** 阶段B全部准出并经Owner签署；Owner另行明确阶段C启动授权；本轮批次、范围、main/CI、环境、数据库、权限、部署和禁止变更项冻结。每一受控操作仍须其自身专项授权。

**唯一施工批次：**
- **STC-00｜阶段C重新准入、授权与施工基线冻结：** 核对Owner授权、B3/Mapping、main、CI、环境、数据库、权限、部署和回退基线。
- **STC-01｜全局体验底座、唯一MoHen Host与真实测试环境接入：** 六工作面统一壳、唯一全局MoHen、真实Runtime/任务状态和测试环境边界。
- **STC-02｜HOME知识世界与EXP对象驱动探索：** HOME六视角知识世界、稳定内容身份、EXP对象/证据/空间/时间/关系探索及HOME→EXP真实交接。
- **STC-03｜Studio五阶段生产舞台与Admin治理工作台：** Studio真实委托至交付、Admin真实治理队列/决策/审计，复用M5作品、任务、修订、发布真源。
- **STC-04｜Personal Space个人体验与私有数据服务：** Principal/Account、兴趣、Resume、Journey、Save、Note、Grant、导出/删除/撤销和真实个人数据服务。
- **STC-05｜WATCH作品世界、正式消费与跨工作面连接：** 精确发布修订消费、播放进度、媒资权利、撤权及HOME/EXP/Studio/Personal跨面交接。
- **STC-06｜全平台真实系统集成、回归、最终验收与Owner签收：** 负责全平台六工作面、唯一全局MoHen、真实M5业务链和跨面旅程集成；完成R-01—R-13回归、真实系统/业务验证、缺陷收口、最终验收和Owner签收。

**阶段C并行与依赖：**
- STC-00完成后进入STC-01；STC-01通过后，STC-02、STC-03、STC-04按自身Mapping及共享写入条件推进，不建立无依据的整批串行依赖。
- STC-05正式消费依赖STC-03合法发布链；C-02/C-03依赖STC-02源端；C-05依赖STC-04真实个人数据/Grant端点。
- STC-06必须在相关上游能力、M5→PDW既有能力接续依据及真实体验环境条件满足后承担对应集成/回归；不得代替前序批次重建能力或以Demo补洞。
- 单一能力未完成只阻塞其真实下游；无关且已获准任务可继续。生产RLS/GRANT、数据库迁移、Storage、Runtime、环境变量和部署仍须独立专业授权。

**STC与B3施工图责任映射：** 各STC批次的详细施工单元、接口/数据/权限/事件、Mapping、异常恢复、测试和准出证据以唯一B3 V1.42及其后续正式修订为准，不在本计划复制施工图正文。对应关系为：STC-01→B3 G-01—G-07/全局底座；STC-02→H-01—H-02、X-01—X-04；STC-03→S-01—S-04、A-01—A-04及M5-03；STC-04→P-01—P-03；STC-05→W-01—W-05及C-02/C-03/C-05；STC-06→C-01—C-06、全平台回归及R-01—R-13。阶段B总报告V1.13承载B0—B5的阶段级成果和交接证据；B3施工图册承载STC各批次的工程施工要求，二者均不得替代本计划。

**当前状态：** PDW阶段A已完成，PDW-00—06均正式关闭并签收；阶段B已完成并由Owner签署；阶段C按既有授权进入工程实施与验证，当前MAB第五步位于STC-06范围内。STC-01—05各项施工/验收状态以其正式批次报告和B3证据为准，不因本计划修订推定为全部通过。

**阶段C真实验收：** 使用真实认证测试账户、真实服务和可追溯业务数据；验证同一Creator/Project/Root/原件版本/WorkRevision在Studio、Admin、WATCH、Personal及EXP/HOME相关旅程中连续流转；逐项验证对象Revision、来源/证据、身份权限重验、Receipt/事件、持久化、ReturnAnchor、撤权、失败回退和恢复。Fixture/Mock只用于自动化测试，不能作为Owner体验入口或真实业务验收。

**阶段C状态层级：** TASK_IMPLEMENTED、TASK_ACCEPTED、LIVE_TEST_ACCEPTED、LIVE_PRODUCTION_ACCEPTED、INTEGRATION_ACCEPTED、FINAL_ACCEPTANCE_PASS、OWNER_ACCEPTED分别记录；不得相互替代。只有Owner正式签收后阶段C方可关闭。阶段C完成不自动解除历史M5 HOLD，只能关闭授权范围内且证据充分的事项。

## 4. STC-06内嵌的MAB工程审计专项

### 4.1 第五步定位与成果继承

MAB整体服务于PDW阶段C的STC-06：其工作目的不是另行建设一套工程，而是为STC-06提供完整、可靠、可执行的一次性交接依据。MAB前四步分别形成工程基线与能力母集、工程差异判断、生产证据状态、设计依据及其适用关系；第五步在继承这些成果的基础上完成308项能力的定点补充、施工落点组织、共享落点合并、依赖和边界核对，最终形成可直接交由STC-06执行的施工交接包。

MAB第五步是MAB收官步骤，不是STC-06之外的工程施工线。MAB负责审计、设计依据补充、工程差异识别、施工任务包定义、交接完整性核查及Owner对交接成果的签收；STC-06负责按既有STC批次执行代码/数据/服务等工程实施，完成环境与权限条件下的真实运行、跨工作面集成、E2E/回归、专业Gate及最终系统验收。MAB不得另建一套本地施工、真实运行或系统验收流程。

前四步已完成并由Owner验收，其成果直接继承；第五步不重复开展前序已完成的盘点、工程差异审计、生产证据审计和设计依据审查，只对具体能力ID及其确有必要的条款、代码落点和证据限制定点处理。原有HOLD、NOT_VERIFIED、G-HOLD及权限限制继续有效。

审计结论、设计补充、施工任务包准入、STC-06工程实施和真实系统验收属于不同状态。MAB给出的施工要求或准入结论不等于STC-06施工授权；代码完成也不等于真实验收通过。

### 4.2 第五步施工计划

第五步按三个阶段推进：第一阶段完成施工准备与逐项准入；第二阶段按A/B/C主线处理设计、工程和证据问题；第三阶段完成单项、集成及整体验收。阶段内任务按能力ID和真实依赖组织，不把无关任务强制串行。

#### 第一阶段｜施工准备与准入

| 步骤 | 工作内容 | 本步交付/结束条件 |
|---|---|---|
| 1.1 B3来源核查 | 17项来源核查已完成，按6/6/5批次独立核查、写入与回读 | 17项均有来源核查结论及限制记录；不得无新证据重复核查 |
| 1.2 代码路径定位 | 原第5类121项代码路径定位已完成，相关40项直接路径证据已补齐；步骤1.3新增转入第5类的ADM-004、ADM-006不在原121项集合内，须在步骤1.4前补充直接路径定位 | 原121项均有可核验代码路径；ADM-004/006路径定位已于2026-12-19补充完成（见`tasks/results/MAB/MAB_第五步第一阶段步骤1.2_ADM-004_ADM-006新增第5类直接代码路径补充定位报告_20261219_V0.1.md`）；记录晚于步骤1.4启动的顺序偏差，不倒改历史批次；无法定位的明确记录原因、影响及后续处理 |
| 1.3 策略总表复核 | 逐项核对308项策略总表中的能力ID、分类、前序继承依据、B3/合同、工程差异、来源核查、代码定位、依赖、A/B/C处理任务及验收要求 | 308项策略记录完成核对；错误已修正，未决项明确标注。本步汇总前序核查结果，不重复开展来源核查或代码定位 |
| 1.4 施工准入 | 按能力ID核验设计依据、来源、代码定位、依赖、任务范围、验收证据、专业复核及所需专项权限 | 形成逐项准入结论；具备条件的进入第二阶段，不具备条件的记录阻塞原因、责任及解锁条件 |

**第一阶段结束条件：** 17项来源核查、121项代码路径定位及相关40项路径证据补齐、308项策略总表复核全部完成；逐项施工准入结论明确。Owner确认准备阶段收口后，进入第二阶段。

**逐项准入与阶段整体收口的区别：** 上述条件是第一阶段整体准备收口及全面转入第二阶段的条件，不得误读为所有能力共同的串行门槛。按本计划§5.2及《MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD.md》§7，具体能力仍按能力ID独立核验；其自身适用的来源、设计、代码路径、依赖、专业复核和专项权限条件满足后，可依Owner既有条件性授权释放该能力任务，不必等待与其无关的其他能力完成准备。未满足条件的能力只阻塞自身及真实下游。

#### 第二阶段｜A/B/C定点补充与施工交接准备

A/B/C是针对不同问题的三条准备与处置主线，不是MAB在此阶段实施代码施工的三条工程线，也不是必须依次完成的三个串行步骤。各能力按第一阶段准入结论进入适用主线，并按能力ID、共享代码落点和真实依赖推进；不适用的主线不安排任务。

| 主线 | MAB负责的工作 | 本线交付/结束条件 |
|---|---|---|
| **A｜设计依据补充** | 对经核实需要补充设计的能力，定点补充B3及适用专业合同；明确行为、对象/版本、FE/BE/DATA责任边界、权限/状态、事件/Receipt、失败恢复、依赖及验收要求。完成ChatGPT技术自检/交叉核验，由Owner进行项目级设计增量确认；不设MAB项目级外部Reviewer。G0—G5专业Gate Reviewer职责不变 | 设计增量正式回写唯一权威设计依据，完成技术自检/交叉核验和Owner确认，形成可交由STC-06执行的工程要求 |
| **B｜工程差异识别与定点施工任务包编制** | 对经准入确认存在工程差异的能力，核实真实代码/数据/服务落点，区分KEEP/ADAPT/REPAIR/ADD/DEFER/HOLD；明确允许修改的文件/模块、目标行为、复用真源、禁止新增或修改项、共享落点、先后依赖、权限前置条件及验证要求。按共享代码落点合并施工包，避免一能力一任务造成重复修改 | 形成可执行的定点施工任务包及其能力ID追溯、文件落点、共享依赖、修改边界、完成标准和STC批次映射；不在MAB内实施代码、数据或环境变更 |
| **C｜证据受限核实与解锁条件定义** | 对证据受限能力，核对已有可用证据；如有新证据、新来源、新授权或明确解锁条件，形成可追溯判断；不能在当前条件下核实的，明确所缺证据、责任主体、取得方式及对STC-06施工/验收的影响 | 形成证据结论、限制状态和可执行的补证/解锁条件；不得仅凭推测解除HOLD/NOT_VERIFIED，也不得为补证而擅自执行生产操作 |

**主线交接规则：**
- A形成的正式设计增量作为B编制施工任务包的依据；B发现设计依据确有缺失时，将对应能力定点交回A。
- C核实后，按结果转入A补充设计、B编制施工任务包，或维持受限并记录解锁条件。
- 同一能力可以先后涉及多条主线，但以能力ID登记唯一处理状态和完整交付证据，不重复计数。
- 代码、数据库/Schema/Migration、RLS/GRANT、Storage、Runtime、环境变量、部署、真实生产数据及真实业务运行均由STC-06按其既有批次、授权和专业控制实施；MAB只提供明确的施工要求、落点和验证映射。

**第二阶段结束条件：** 308项能力均有明确处理状态；适用A/B/C事项均有设计结论、定点施工任务包或证据限制结论；共享代码落点已合并，依赖、修改边界、前置授权、STC批次映射和完成标准明确；未决限制及责任清晰。所有需要本地工程实施的事项均已形成STC-06可接收的施工输入，不要求在MAB内完成代码修复或真实运行验证。

#### 第三阶段｜交接包独立核查与MAB收官

| 步骤 | 工作内容 | 本步交付/结束条件 |
|---|---|---|
| 3.1 单项交接完整性核查 | 按能力ID检查设计依据、代码落点、差异结论、任务包、依赖、修改边界、前置授权、完成标准和证据限制 | 每项均有明确处理状态和可追溯交接依据；缺项退回A/B/C定点补齐，不以代码实施结果代替 |
| 3.2 共享落点与跨工作面一致性核查 | 核查多个能力共用文件/模块/数据真源时的任务合并、修改顺序、责任边界及跨面依赖，排除重复施工、互相覆盖和遗漏 | 形成唯一合并后的施工包目录、依赖顺序和冲突处理结论；未决冲突明确提交Owner或保留HOLD |
| 3.3 STC-06施工与验收映射核查 | 将每个施工包映射到既有STC批次、专业Gate、真实运行/E2E及回归验收要求；检查MAB交付与STC-06责任无遗漏、无重复 | 每个需实施事项均有明确STC责任批次、授权前置、验证方式和验收归属；STC-06原有全平台集成与最终验收职责完整保留 |
| 3.4 MAB一次性交接收官 | 汇总308项状态、设计增量、合并施工任务包、证据限制、依赖/权限边界和STC映射，提交Owner审阅 | Owner签收完整交接包后，MAB第五步及MAB专项收官。此签收只确认交接依据完整、清晰、可执行，不代表代码已实施、真实运行已通过或STC-06最终验收完成 |

### 4.3 施工控制与当前状态

**当前状态与下一步**
- **步骤1.1｜B3来源核查：** 第一批6/6、第二批6/6、第三批5/5均已完成，累计17/17。第三批按两组独立核查、独立写入和回读验证；报告：`tasks/results/MAB/MAB_第五步第一阶段第三批5项B3来源核查与施工准入核验报告_20261217_V0.2.md`。本步完成不代表A/B/C实际施工已准入，也不解除HOLD/NOT_VERIFIED/G-HOLD。
- **步骤1.2｜代码路径定位：** 原121/121已完成；按策略总表原行序形成12批各10项及XWK-011单项收口，13份报告均已写入main。相关40项直接路径证据已补齐；路径定位不改变FE/BE/DATA/E2E或生产证据状态。步骤1.3新增转入第5类的ADM-004、ADM-006不在原121项集合内；其直接路径已于2026-12-19补充定位，见`tasks/results/MAB/MAB_第五步第一阶段步骤1.2_ADM-004_ADM-006新增第5类直接代码路径补充定位报告_20261219_V0.1.md`。该补充晚于步骤1.4启动，作为顺序偏差记录；ADM-004继续OwnerReleaseConfirmation专项HOLD，ADM-006既有formalDecide接线准入保持。
- **步骤1.3｜308项策略总表复核：** 已完成308/308；复核报告：`tasks/results/MAB/MAB_第五步第一阶段步骤1.3_308项策略总表复核报告_20261217_V0.1.md`；当前分类36/3/0/41/172/15/41，A/B/C主线44/172/56。
- **步骤1.4｜逐项施工准入：** 已完成，正式累计308/308项逐项准入核验记录（含HOLD/NOT_VERIFIED/无A-B/C准入结论）。第一百九十四批MOH-015（259）；第一百九十五批MOH-017/019（260—261）；第一百九十六批MOH-016/018/020（262—264）；第一百九十七批GAT-001/002/003（265—267）；第一百九十八批GAT-004—008（268—272）；第一百九十九批GAT-009/010（273—274）；第二百批AST-002（275）；第二百零一批AST-003（276）；第二百零二批AST-004（277）；第二百零三批AST-005（278）；第二百零四批AST-006/007/008（279—281）；第二百零五批AST-010（282）；第二百零六批AST-012（283）；第二百零七批AST-009（284）；第二百零八批AST-011（285）；第二百零九批AST-015（286）；第二百一十批AST-001（287）；第二百一十一批AST-013（288，HOLD）；第二百一十二批AST-014（289，B线FE/BE/DATA整改要求准入）；第二百一十三批XWK-001（290，C-01适配要求准入，H-11/H-12/G-02未闭合前不实施代码）；第二百一十四批XWK-002（291，C-02适配要求准入，G-02未证/D-02 DEFER前不实施代码）；第二百一十五批XWK-003（292，A线HOME→Studio设计补充）；第二百一十六批XWK-004（293，按B3 V1.42直接条款将第7类纠正为第4类，A线EXP→Studio设计补充）；第二百一十七批XWK-005（294）依据B3 V1.42 §11.9.1 C-03/§11.9.2将第7类纠正为第5类；设计依据完整，但未完成直接代码路径定位，保持HOLD_DIRECT_CODE_PATH_LOCATION_REQUIRED，不释放B线代码整改；第二百一十八批XWK-006（295）依据B3 V1.42 C-04准入B线FE/BE/DATA定点整改要求，必须保持Studio→Admin→WATCH唯一正式发布链，禁止Studio草稿/提交快照直达WATCH；第二百一十九批XWK-007（296）依据Owner决策PD-06及B3 V1.42 Personal/跨面规则，准入A线Studio→Personal设计补充，明确引用/复制/私有收藏三种操作边界，不准入代码；第二百二十批XWK-010（297）依据B3 V1.42 §11.7.1 P-03及§11.7.11.2—.6将原第7类纠正为第5类，准入Personal Resume服务与源Checkpoint适配器B线定点整改要求；源适配器须逐源验证，未通过者保持不可恢复；第二百二十一批XWK-012（298）按B3-CL-ENV-001/HOST-001/RUNTIME-001准入全局Host Live Runtime、动作授权、任务订阅与跨面持久化接续B线定点整改要求；P1-02/E-04仍为实施前置门；第二百二十二批XWK-014（299）维持第6类生产证据HOLD，只登记补证路径，不转A/B/C整改，不改判PASS；第二百二十三批XWK-015（300）依据B3 V1.42 W-03/C-04准入B线WATCH状态按Owner+WorkRevision隔离整改要求，watch_sessions迁移/Route/RLS及两条历史孤儿处理保持HOLD，需独立专业授权；第二百二十四批XWK-017（301）按B3 W-01/C-04/G5合同准入作品发布指针与独立观看资格精确Revision绑定B线定点整改要求；当前6个生产发布指针均无有效WATCH G5，保持拒绝消费，不得因发布状态放行；第二百二十五批XWK-018（302）按B3 Personal/Knowledge真源分离合同准入B线定点整改要求，保持Personal与world独立、TypedRef精确Revision、Grant默认DENY，并先解决生产迁移账本与既有表/数据不一致；第二百二十六批XWK-019（303）按B3失败解释/恢复合同准入B线定点整改要求，统一错误原因、可重试条件、Receipt/Checkpoint/ReturnAnchor投影，保留各工作面状态真源，不新建第二恢复账本；第二百二十七批XWK-020（304）按B3 C-04/KNO来源谱系与依赖边合同准入修订级依赖连续性B线定点整改要求，复用world.dependency_edges作为领域依赖真源并桥接Studio/Publication版本，不新建第二依赖图；第二百二十八批XWK-008（305）按B3 C-03准入WATCH→EXP方向B线定点整改要求，STC-05负责WATCH端、STC-02负责EXP端，依赖H-13/W-01，EXP目标端仍固定DEMO时不得单侧启用Live入口；第二百二十九批XWK-009（306）按B3 C-05准入WATCH→Personal Adapter要求，W-05服务归STC-04，STC-05仅做Adapter，H-09/H-10/H-14/H-15及W-02保持HOLD；第二百三十批XWK-011（307）按B3 §11.6.7/§11.6.14准入Admin对象上下文与返回锚点B线定点整改要求；复用各域真源和G-05 Envelope/Receipt，不新建治理对象目录/第二治理表，且不覆盖C-04/C-05；第二百三十一批XWK-016补漏核验：原始顺序紧随XWK-015、先于XWK-017，此前漏写；现补登记第6类生产证据HOLD，不转A/B/C；第二百三十二批XWK-013最后一项保持第7类证据不足待核实，不准入A/B/C。39项历史断档39/39完成；策略表308条数据记录四字段空白0、部分写入0；ADM-004/ADM-006新增第5类直接路径定位已补齐，顺序偏差另行登记。
  - **GAT-009：** 第5类/B线，BE/DATA精确用途/对象/修订/范围/消费者/政策/依赖绑定及当前资格检查已实现；FE缺Reviewer完整绑定操作页。准入仅补FE与真实生产Reviewer回执，不重建BE/DATA。86 PASS/独立复核PASS仅限已观察样本；G229 HOLD、A_G=G、11领域E00。
  - **GAT-010：** 第5类/B线，DATA追加式撤销、递归下游失效与当前资格阻断已实现；独立Gate撤销handler存在，旧Web Operator路径安全HOLD/503；FE缺Reviewer撤销页/受影响对象/blocked_count，Production闭环未验证。准入仅补缺失FE/生产接线，不新建撤销账本。86 PASS/独立复核PASS仅限已观察样本；G229 HOLD、A_G=G、11领域E00。
  - **B3定位：** GAT-009/010的占位稳定ID已修正为B3-CL-ACC-001共享Gate/Owner验收层级；能力具体判据仍按原有章节，Mapping边不因此自动成立。
  - **共同限制：** 86 PASS不等于全平台E2E；85/79 NO、G229 G_HOLD_RETAINED、A_G=G、11领域E00、E2E NOT_VERIFIED保持；未取得新Production证据。
  - **授权边界：** B线整改要求准入不等于代码实施授权；待依赖核验、Owner项目级最终验收及Runtime专项授权。MAB项目级外部Reviewer门槛取消不影响G0—G5专业Gate Reviewer职责。
  - **前序限制：** GAT-001—003仍C类未核实；GAT-004—008 B线要求准入但代码未准入；MOH-016/020 A线设计准入不证明历史Production触发；MOH-018仍C类未知。
  - **STD-C07、STD-D01、STD-D07：** B3设计覆盖完整，但策略表仍为第4类/A线，具体任务又明确不安排A线并提出第5类候选。步骤1.3已关闭，均保持HOLD_CLASSIFICATION_AND_WORKSTREAM_INCONSISTENCY_NO_A_B_ADMISSION，不静默改类或越过A/B归属。
  - **STD-C11：** FE/BE/DATA精确Revision保存、CAS、不可变正文及正式封套绑定已实现；不新增版本库或第二正文真源。E2E NOT_VERIFIED；86/79生产限制、A_G待核实和G229 G_HOLD继续。
  - **STD-D04：** 准入B线仅收紧Studio受控提交授权：Owner本人显式授权，或Operator持有当前对象/Revision/submit动作的有效GovernanceGrant；服务端绑定Actor与authority_ref，复用现有SubmissionSnapshot/submitted_by、确定性快照ID和G5/rights复核；不新增Schema/第二提交账本，保持ST-09审核/发布分离。
  - **STD-D06：** B3缺少Studio对Admin审核/发布结果的回读呈现设计；准入A线仅补Studio结果回执状态映射、精确Revision及SubmissionSnapshot/EditorialDecision/PublicationSnapshot/PublishedPointer/Withdrawal关联、决定主体/时间/理由/下一动作与刷新恢复。复用M5真源，不建第二Receipt/状态表；B线待设计复核和Stage C授权。
  - **顺序纠偏保持：** 第一百七十四批D06/D07预审不计入正式进度；已在第一百八十批按原始行178/179正式重新核验。第一百九十四批V0.1下一项指针错误已由V0.2纠正。
  - **AST-005：** 第5类/B线；仅准入FE/BE/DATA时空候选结构化、校验及空间ClaimRevision关联的定点整改要求，不准入代码/Schema/Production实施；普通文字位置不强制坐标，GeometryClaim必须满足DATA_CONTRACT §7的来源、方法、有效范围、控制依据、CRS、精度/不确定性、时间、认识状态、权利/资格及provenance要求；G229 G_HOLD、A_G=G、11领域E00、E2E NOT_VERIFIED保持。
  - **AST-006—AST-008：** 第5类/B线，分别准入关系假设、L4人文洞察、跨L研究集合的FE/BE/DATA定点整改要求；保持关系候选不越G3事实化、洞察候选不自动取得G4、集合只保存精确Revision引用且逐项验权，不复制子项或批量继承资格。三项均不准入代码/Schema/Production实施；G229 G_HOLD、A_G=G、11领域E00、E2E NOT_VERIFIED保持。
  - **AST-010：** 第5类/B线；准入FE/BE/DATA媒体选择定点整改要求，复用public.assets候选目录与WorkRevision，建立专用canonical media_selection Revision、精确素材/来源/作品版本及九动作权利/用途/期限/依赖快照。当前media-selection POST 503 HOLD必须保持至服务端当前权利与canonical binding具备；不准入代码/Schema/Production实施；G229 G_HOLD、A_G=G、11领域E00、E2E NOT_VERIFIED保持。
  - **AST-012：** 第7类/C线证据不足待核实；无领域01/02直接证据、无能力ID级B3精确条款、无可验证Mapping。保持不新增A/B/C任务；G229 G_HOLD、A_G=G、11领域E00、E2E NOT_VERIFIED保持。
  - **AST-009：** 第5类/B线；准入DirectorPlan的FE/BE/DATA定点整改要求，重点补选择理由持久化、唯一canonical plan_id/revision链及H1/H2/H3/来源快照一致性；保持86 NOT_VERIFIED、G229 G_HOLD、A_G=G、11领域E00、E2E NOT_VERIFIED，H-02/H-06/H-08不解除，不准入代码/Schema/RLS实施。
  - **AST-011：** 第5类/B线；准入WorkRevision Live历史/对比/恢复及双层封套绑定FE/BE/DATA定点整改要求；publication.work_revisions保持唯一正文真源，studio.work_revisions仅作封套；H-08/H-02/H-06、86 NOT_VERIFIED、G229 G_HOLD、A_G=G、11领域E00、E2E NOT_VERIFIED保持；不准入代码/Schema/RLS实施。
  - **AST-013：** 第5类；B3 V1.42 §19.2.11仍要求第二轮合同交叉核对及正式独立Reviewer签署，且与策略表source_lineage的复核状态描述不一致。仅完成只读核验，HOLD，不准入A/B/C施工；85 NOT_VERIFIED、G229 G_HOLD_RETAINED、A_G=G、E2E NOT_VERIFIED保持。
  - **AST-013：** 第5类；B3 V1.42 §19.2.11仍要求第二轮合同交叉核对及正式独立Reviewer签署，且与策略表source_lineage的复核状态描述不一致。仅完成只读核验，HOLD，不准入A/B/C施工；85 NOT_VERIFIED、G229 G_HOLD_RETAINED、A_G=G、E2E NOT_VERIFIED保持。
  - **AST-014：** B3 §3.3/§11.5.4/§11.5.9/§11.5.11及KALC §10—§12/§16/§19设计依据完整；策略表BE/DATA“已实现”及`/api/studio/assets/use`、`studio.project_grants`、`asset_use_events`描述与当前main不符，已纠正为BE/DATA部分实现。准入B线FE/BE/DATA定点整改要求，不准入代码实施。
  - **XWK-001：** B3 §3.7 C-01及§11.4.10/§11.4.12/§11.9设计依据完整；Live HOME无合格逐卡TypedRef，EXP对象ref固定DEMO；基础ExploreSession API存在但未接入Live handoff，ContextEnvelopeV1/接收确认/持久化闭环未贯通。准入B线C-01交接适配要求；H-11/H-12/G-02未闭合前不实施代码。
  - **XWK-002：** B3 §3.7 C-02及§11.9/§11.9.1/§11.9.2设计依据完整；WATCH目标端精确WorkRevision/PublishedPointer/G5/rights重验已实现，HOME映射仅Demo，Live HOME Feed未接。准入B线C-02源端适配要求；G-02未证、D-02 DEFER解除前不实施代码，不修改W-01发布服务/API/G5。
  - **XWK-003：** 分类4，设计依据部分覆盖。Owner决策MAB-OWNER-PD-20261216-01 §PD-05已批准HOME→Studio发现入口及用户确认后创建Project/ResearchTask；B3缺专属交接合同。准入A线设计依据补充要求，不准入B线代码；不重复提交Owner产品决策。
  - **XWK-003：** 分类4，设计依据部分覆盖。Owner决策MAB-OWNER-PD-20261216-01 §PD-05已批准HOME→Studio发现入口及用户确认后创建Project/ResearchTask；B3缺专属交接合同。准入A线设计依据补充要求，不准入代码；不重复提交Owner产品决策。
  - **XWK-004：** 第四步第五批C原列第7类，但当前B3 V1.42 §11.4.10明确存在EXP→Studio直接要求，§11.4.12明确未实现并归STC-03；按分类标准纠正为第4类，当前分类统计相应调整为36/3/0/42/173/15/39。准入A线专属设计补充；H-13保持HOLD，不准入B线代码。
  - **下一项：** XWK-005（策略总表原始行294）；39项历史断档已全部完成，不再返回断档队列。
  - **最近正式报告：** `tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二百一十六批XWK-004_EXP_Studio分类纠偏及设计依据补充准入核验报告_20261218_V0.1.md`。
2. PDW阶段A必须完成全部设计包并签收，方可进入阶段B；阶段B完成B0—B5并获Owner签署，且Owner另行授权后方可进入阶段C。
3. 阶段C按STC-00—06和真实依赖推进；批次授权、施工完成、批次验收、集成验收、生产验收和Owner签收分别记录。
4. MAB第五步遵循§4.2逐项准备与准入、§4.3施工控制及《MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD.md》§7条件性授权规则，不改变STC-06整体职责或其余批次责任。
5. 阶段完成必须有对应交付物、证据、限制披露和有权责任方签收；不得用计划文件存在或报告完成替代工程准出。

### 5.2 并行、串行、依赖与阻断

- 串行仅用于存在真实前置依赖或明确阶段门的任务；不得把局部依赖扩展为全局串行。
- M0—M5既有已授权任务可继续；PDW专项仅阻断依赖其设计/工程交接/体验成果的范围。
- 阶段B设计包按既定顺序；阶段C STC-01通过后，STC-02/03/04可按Mapping和共享写入条件推进；STC-05依赖真实发布链，STC-06承担集成与最终验收。
- MAB A/B/C按能力ID、共享代码落点和真实依赖交叉推进，职责限于设计依据补充、工程差异识别/施工包编制和证据限制处理；本地工程实施、真实运行及工程验收由STC-06按既有批次负责。一个能力未形成交接条件只阻塞其自身及真实下游。
- 缺失授权、权利、身份、证据、环境或专业Gate时，相关动作HOLD；其他不依赖工作继续。
- 同一时间只允许一个执行方写入GitHub main；不得并发修改同一权威文件。

### 5.3 Owner、专业Gate与责任边界

- Owner决定产品方向、重大规则/范围变化、风险接受、阶段授权及正式签收。
- 专业合同及G0—G5 Gate按其职责独立生效；ChatGPT技术自检、自动化测试和Owner产品验收不得代替专业签发。
- 岗位、权责、账户分离；账户可兼任岗位，但不得合并独立Reviewer、专业Gate或法定/合规双人控制。
- 任何阶段或专项的总体授权均不自动扩大数据库、生产数据、权限、Storage、Runtime、部署、费用或外部Provider权限。

### 5.4 真实验证、证据、变更与回退

- 真实业务验收必须有真实认证身份、真实服务、真实权限、真实持久化数据、可追溯对象/Revision、请求/事件/Receipt和终态证据。
- Demo、静态原型、Fixture/Mock、代码存在、CI绿灯、部署READY、数据行数或HTTP 200不能单独证明真实业务通过。
- 每项证据注明环境、commit、主体/角色、对象与Revision、执行入口、正反结果、持久化/审计回执及限制；未运行记NOT_RUN，证据不足记NOT_VERIFIED，授权/依赖阻断记HOLD。
- 设计、代码、数据、权限、Runtime、发布、生产配置的变更必须定位影响范围、上游/下游、测试、备份/回退和责任人；受控操作先取得专项授权。
- 新证据不得覆盖历史结论；变更或复核保留原始记录、触发原因、影响范围和结果。回退不得破坏合法既有数据、审计和不可变修订。

### 5.5 文档权威和维护规则

- 本文件是唯一全景施工计划；任何专项计划只能定义本专项内部执行细节，不得改变M0—M8、PDW阶段、STC批次或全局依赖。
- B3是唯一全平台工程施工图册，不是施工计划；MHKA及专业合同定义产品/技术约束。
- MAB整体专项分类标准、策略总表、矩阵、批次报告和AUTHORITY_INDEX分别承载标准、逐项登记、承接事实、过程证据和导航，不构成第二份全景计划；MAB最终交付以一次性交接包为准，STC-06施工与验收仍以本计划定义的STC批次和专业合同为准。
- CURRENT.md只镜像当前状态、阻断和下一动作；progress.md只追加过程证据；专项报告只承载其范围内结论。
- 只在本计划维护全局阶段、顺序、依赖、准入/准出、责任和整体状态；同一规则只在一个权威位置完整定义，其他文件引用。
- 详细历史审计过程、批次记录和证据保留在专项成果文件；本计划不追加流水账。

## 6. 唯一权威输入与专项索引

- 仓库规则入口：`AGENTS.md`。
- 唯一全景施工计划：本文件 `tasks/implementation/MAB/PLAN.md`。
- 当前状态镜像：根目录 `CURRENT.md`。
- 任务导航：`tasks/implementation/MAB/AUTHORITY_INDEX.md`。
- 通用执行协议：`tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md`。
- MAB第五步分类及能力完成标准：`tasks/implementation/MAB/MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD.md`。
- 唯一308项母集/前序承接总账：`tasks/results/MAB/MAB_第二步—第三步—第四步完整承接关系矩阵_20261216_V0.3.csv`。
- 唯一308项施工策略登记：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`。
- 唯一B3施工图册：`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`（当前正文V1.42）。
- PDW阶段A设计来源：`tasks/implementation/PDW/`下PDW-00—06正式入口、关闭报告及PDW-06 R4；R4为唯一完整全平台整合原型。
- 阶段B成果：`tasks/results/MAB/墨痕_全平台统一工程交接审查与实施基线_20261201_V1.1.md`（当前内容V1.13；V1.1 Owner签署历史保留）。
- M0—M4历史准出复盘：`tasks/results/MAB/M5_M0_M4_GATE_RETROSPECTIVE_20261106.md`。
- 清理前完整全景计划快照：`tasks/results/MAB/archive/PLAN_V3.50_PRE_CLEANUP_20261216.md`，仅供历史追溯，不是当前执行入口。
- MAB第五步第一批6项来源核查报告：`tasks/results/MAB/MAB_第五步第一阶段第一批6项B3来源核查与施工准入核验报告_20261216_V0.1.md`。
- MAB第五步第三批5项来源核查报告：`tasks/results/MAB/MAB_第五步第一阶段第三批5项B3来源核查与施工准入核验报告_20261217_V0.2.md`。
- MAB第五步第一阶段步骤1.3复核报告：`tasks/results/MAB/MAB_第五步第一阶段步骤1.3_308项策略总表复核报告_20261217_V0.1.md`。

**读取原则：** 每次任务先读取AGENTS、本计划、AUTHORITY_INDEX、TASK_EXECUTION_PROTOCOL及CURRENT规定范围；其余文件按当前能力ID、批次和具体问题定向读取。不得无目的通读历史档案或无关专业合同。

## 7. 本次修订状态

本版记录PLAN §3.3阶段B原B3工作项第五项“独立复核与收口”的完成结果及B3后续冻结边界：对B3 V1.41实施独立复核，完成重复章节标题、历史阶段C准入状态标注、当前施工入口/阅读路线和版本引用的定点修正，形成唯一B3 V1.42。原文档ID与路径、40项Mapping、16个KNO稳定ID、11个B3稳定条款ID及全部HOLD/DEFER/NOT_RUN/NOT_VERIFIED状态保持；不重做B0—B2或B3前四项，不重开阶段B整体审查，不修改MHKA/专业合同定义、PDW签收成果、代码、数据库、权限、Runtime、生产数据或部署，不改变阶段C/MAB第五步既有授权。

第五项独立复核结论、核查证据、必要修正、遗留限制和未核查范围见阶段B唯一总报告V1.13 §B3.14。本计划只更新全局当前版本指针和任务状态，不复制审查过程。B3第五项正式收口后，后续不得无触发重开B3结构审查；具体触发条件与定向复核边界见§3.3。

V3.61：根据Owner授权完成MAB第五步第一阶段步骤1.3｜308项策略总表复核。308/308唯一ID及能力名称与前序母集一致，策略总表分类、字段、来源、依赖、B3 V1.42定位及验收要求已逐项复核和修正；最终分类为36/3/0/41/172/15/41，A/B/C主线为44/172/56。复核报告见 `tasks/results/MAB/MAB_第五步第一阶段步骤1.3_308项策略总表复核报告_20261217_V0.1.md`。步骤1.4尚未启动；ADM-004/ADM-006新增第5类路径定位待补；原121/121路径定位结论不变。本次仅更新策略登记、分类标准与计划状态，不修改B3正文、代码、数据库或生产，不释放施工权限。

V3.62：根据Owner授权启动MAB第五步第一阶段步骤1.4。首批GL-001、GL-003、GL-004完成准入核验，报告及策略表已独立写入并回读；步骤1.4继续进行，下一批从GL-006开始。仅同步任务状态和逐项准入结果，不修改B3正文、应用代码、数据库、权限、Runtime、生产数据或部署。

V3.63：步骤1.4第二批GL-006单项准入核验完成，结论`ADMIT_B_FE_ONLY`，仅释放GlobalNav搜索反馈/错误/空态/重试提示及对应隔离测试；API/检索资格、DATA和生产范围未准入。独立报告及策略总表四个准入字段已写入main并回读；步骤1.4累计4/308，下一项GL-007须独立核验API/SECURITY/PERSISTENCE合同及H1/H2证据与当前实现，不以历史测试报告单独放行。

V3.64：步骤1.4第三批GL-007单项核验完成，结论`ADMIT_B_FE_ONLY`，仅释放GlobalNav通知面板cursor分页续读及对应隔离测试，并要求当前main重新执行H2 H-17身份隔离回归。H1/H2既有Receipt链测试为隔离PG17真实注册用户/真实API/真实Receipt；生产notifications为0且生产Receipt事件未运行；H2后GlobalNav与node-pg-client变更未在当前main重跑。API/Repository/Schema/Migration/RLS/GRANT、其他事件生产者及生产范围不准入；G229、E00、E2E NOT_VERIFIED及正式Reviewer待签保留。报告及策略总表四个准入字段已独立写入main并回读；步骤1.4累计5/308，下一项GL-008。

V3.65：步骤1.4第四批GL-008单项核验完成，结论`INHERIT_NO_NEW_TASK`。当前main单条/全部已读FE/BE/DATA链及H2隔离PG17真实测试证据继承，不新增A/B/C代码任务；当前main H2回归仍是最终验收前置，E2E保持NOT_VERIFIED，生产通知事件未验证。独立报告及策略总表四个登记字段已写入main并回读；步骤1.4累计6/308，下一项GL-009。

V3.66：步骤1.4第五批GL-009单项核验完成，结论`INHERIT_NO_NEW_TASK`。现有401/AUTH_REQUIRED、503/ERROR_RETRYABLE区分及重新打开通知面板重试路径满足当前产品/API合同，不新增按钮、诊断字段、API或DATA对象；503故障注入恢复E2E未运行，当前main回归未完成，E2E保持NOT_VERIFIED。独立报告及策略表四个登记字段已写入main并回读；步骤1.4累计7/308，下一项按策略表原行序为GL-013。

V3.67：步骤1.4第六批GL-013单项核验完成，结论`HOLD_OWNER_DECISION_REQUIRED`；Owner决策PD-01要求等级定义/范围/岗位授权矩阵/申请状态机/撤销审计后续具体化，旧L1/L2/L3与reader/explorer/creator规范口径未统一，未释放A/B/C施工。报告与策略表四个登记字段已独立写入main并回读；步骤1.4累计8/308，下一项按策略表原行序为GL-016。

V3.68：步骤1.4第七批GL-016单项核验完成，结论`KEEP_UNVERIFIED_NO_NEW_TASK`。B3 V1.42虽有通用ReturnAnchor/跨面旅程条款，仍无GL-016能力ID级稳定条款/可验证Mapping；Host交接仅DEMO，未取得Live六工作面往返证据，保持第7类待核实，不自动加入第五步具体施工。报告与策略表四个登记字段已独立写入main并回读；步骤1.4累计9/308，下一项按策略表原行序为GL-017。

V3.69：步骤1.4第八批GL-017单项核验完成，结论`HOLD_RUNTIME_AUTHORIZATION_AND_DEPENDENCY_REQUIRED`。B3设计完整且FE/BE/DATA路径已定位，但G-05 H-07/H-11与P1-02/E-04 Host Live Runtime专项授权未满足，A-G依赖未核实；G-07 NotificationCenter/API-022/H-17既有能力继承，不重复建设。报告与策略表四个登记字段已独立写入main并回读；步骤1.4累计10/308，下一项按策略表原行序为GL-018。

V3.70：步骤1.4第九批GL-018核验完成，准入结论`ADMIT_A_DESIGN_ONLY_LIMITED`，仅补充字体放大设计依据，其他无障碍能力继承，不释放代码施工。报告与策略表四个登记字段已独立写入main并回读；步骤1.4累计11/308，下一项按策略总表原行序为GL-002。

V3.71：完成GL-018准入记录的证据定位补充（加入MHKA-02 §7上位要求，并澄清当前体验合同§11与旧§11.3指针差异），同步策略表及报告；修正当前下一任务指针为GL-002。GL-018仍仅准入A线字体放大设计补充，不释放FE/BE/DATA代码施工；步骤1.4累计11/308，其他HOLD/NOT_VERIFIED/G-HOLD及专项权限边界不变。

V3.71：步骤1.4第十批GL-002核验完成，结论`ADMIT_B_ADMIN_PAGE_SERVER_AUTH_ONLY`，仅准入/admin页面服务端授权补齐；不重做导航、不新增导航数据模型或角色。报告及策略表四个准入字段已独立写入main并回读；步骤1.4累计12/308，下一项按策略总表原行序为GL-005。

V3.72：步骤1.4第十一批GL-005核验完成，结论`HOLD_PRODUCTION_EVIDENCE_ONLY_NO_PRODUCTION_ACTION`；继承第四步最新G5/Studio生产证据HOLD，仅登记真实Production补证路径，不执行生产行为。报告与策略表四个准入字段已独立写入main并回读；步骤1.4累计13/308，下一项按策略总表原行序为GL-010。

V3.73：修正当前下一任务指针为GL-010，与步骤1.4进度段、AUTHORITY_INDEX、CURRENT及策略总表原始行序一致；GL-002报告补充Plan版本、Session撤销开关条件及API/Persistence合同章节定位纠正，策略表对应限制字段同步补证。GL-005保持生产证据HOLD，不执行生产行为；步骤1.4累计13/308，其他HOLD/NOT_VERIFIED/G-HOLD及专项权限边界不变。

V3.74：第十二批GL-010完成独立准入核验，结论`PARTIAL_ADMIT_B_ACCOUNT_STATUS_ONLY; HOLD_PRODUCTLEVEL_AND_LEVEL_APPLICATION_STATUS_PENDING_GL013_PD01`；仅准入复用现有身份API与`public.users.status`补齐账户状态摘要，ProductLevel及等级申请状态继续受GL-013 PD-01阻断。同步更新步骤1.4累计14/308及当前下一任务指针GL-011；不新增账户页、身份API或Schema，不改变任何HOLD/NOT_VERIFIED/G-HOLD和专项权限边界。


V3.75：步骤1.4第十三批GL-011完成独立准入核验，结论`PARTIAL_ADMIT_B_REGISTER_FORM_OPTIONAL_INVITE_CODE_ONLY; HOLD_LIVE_REGISTRATION_MODE_AND_INVITE_AUDIT_LIFECYCLE`；仅准入现有注册表单可选邀请码输入并复用既有注册API，登录/Session/public.users继承，不新增API或Schema；实际部署注册模式、完整Invite生命周期、注册审计及真实E2E/Live验证继续HOLD。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第十三批1项施工准入核验报告_20261217_V0.1.md`；策略总表GL-011四个步骤1.4字段已独立写入并回读。同步步骤1.4累计15/308及当前下一任务GL-012；GL-010不重做，GL-013 ProductLevel决策不构成GL-011基础注册/登录的直接前置依赖；既有HOLD/NOT_VERIFIED/G-HOLD和专项权限边界保持。


V3.76：步骤1.4第十四批GL-012完成独立准入核验，结论`PARTIAL_ADMIT_B_EXISTING_LOGOUT_UI_AND_COOKIE_CLEAR_ONLY; HOLD_SERVER_SESSION_REVOCATION_ACTIVATION_AND_LIVE_MULTI_SESSION_VERIFICATION`；仅继承现有GlobalNav退出入口、退出API及当前Cookie清理/错误反馈，不新增API/Schema/Session服务。`MOHEN_REVOCABLE_SESSIONS_ENABLED`生产值、候选撤销Migration应用状态、旧Cookie重放与多会话真实验证继续HOLD。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第十四批1项施工准入核验报告_20261217_V0.1.md`；策略总表GL-012四个步骤1.4字段已独立写入并回读。同步步骤1.4累计16/308及当前下一任务GL-014；GL-013此前第六批已完成，不重复执行；既有HOLD/NOT_VERIFIED/G-HOLD和专项权限边界保持。
V3.77：独立复核并纠正GL-011第十三批报告及策略登记：确认forgot/reset-password页面、API与Migration已存在；区分B3 A-04 Project Membership Invite域与MOHEN_INVITE_CODE全局注册门禁；无明确合同要求前不新增全局邀请码使用账或注册审计模型。GL-011结论更新为`PARTIAL_ADMIT_B_REGISTER_FORM_OPTIONAL_INVITE_CODE_ONLY; HOLD_PRODUCTION_REGISTRATION_MODE_UNVERIFIED`，只准入FE可选邀请码输入，实际生产注册模式及生产验证继续HOLD。步骤1.4累计16/308，下一项仍为GL-014；GL-012第十四批结论及既有HOLD/NOT_VERIFIED/G-HOLD保持不变。


V3.77：步骤1.4第十五批GL-014完成准入核验，保持第6类生产证据HOLD，结论`HOLD_PRODUCTION_EVIDENCE_ONLY_KEEP_CLASS_6_NO_PRODUCTION_ACTION`。第四步权限安全映射仅提供AUTH-01/§13.5相关引用，不构成GL-014能力级B3审查完成；308×11承接矩阵明确第四步B3结论未接收/待核实，不得推定设计完整或不适用。仅定义真实Production身份/Account/Principal/Session/岗位/Grant/变更撤销/请求与终态回执及SEC-001—SEC-0xx别名追溯补证路径；85保持NOT_VERIFIED、79旧别名映射未闭合；不制造身份样本、不执行生产请求、不重审B3、不转为第5类。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第十五批1项施工准入核验报告_20261217_V0.1.md`；策略总表GL-014四个步骤1.4字段已独立写入并回读。同步步骤1.4累计17/308及当前下一任务GL-015；既有HOLD/NOT_VERIFIED/G-HOLD和专项权限边界保持。
V3.78：完成GL-011纠错状态在权威摘要中的统一：当前步骤1.4摘要采用`PARTIAL_ADMIT_B_REGISTER_FORM_OPTIONAL_INVITE_CODE_ONLY; HOLD_PRODUCTION_REGISTRATION_MODE_UNVERIFIED`；密码恢复链路已存在，B3 A-04 Project Membership Invite与全局注册邀请码分开。GL-014第十五批报告、策略表和progress已回读，保持第6类Production Evidence HOLD。累计17/308，当前下一项GL-015；本次仅统一当前状态摘要，不改变GL-014结论及其他HOLD/NOT_VERIFIED/G-HOLD。


V3.78：步骤1.4第十六批GL-015完成独立准入核验，结论`PARTIAL_ADMIT_B_PERSONAL_GRANT_STATUS_SCOPE_DISPLAY_AND_READ_FAILURE_SEPARATION_ONLY; HOLD_PRODUCTION_GRANT_ACTIVATION_AND_CROSS_WORKFACE_AUTHORIZATION_AGGREGATION`。仅准入复用现有PersonalDataGrant读取链补齐授权范围元数据投影、状态/期限/撤销信息呈现及读取失败与成功空列表区分；不新增API/Schema/Migration/RLS/GRANT，不开放Grant激活，不新增跨工作面聚合服务。用途/受托方注册表默认DENY、生产Migration/DB权限状态和跨工作面E2E/Live继续HOLD。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第十六批1项施工准入核验报告_20261217_V0.1.md`；策略总表GL-015四个步骤1.4字段已独立写入并回读。同步步骤1.4累计18/308及当前下一任务HOM-003；既有HOLD/NOT_VERIFIED/G-HOLD和专项权限边界保持。
V3.79：统一步骤1.4当前摘要中的GL-011状态，采用纠正后的`PARTIAL_ADMIT_B_REGISTER_FORM_OPTIONAL_INVITE_CODE_ONLY; HOLD_PRODUCTION_REGISTRATION_MODE_UNVERIFIED`；密码恢复已存在，B3 A-04 Project Membership Invite与全局注册邀请码分开。GL-015第十六批已完成并回读，累计18/308，当前下一项HOM-003；本次仅同步GL-011纠错，不改变GL-014/GL-015结论或其他HOLD/NOT_VERIFIED/G-HOLD。


V3.79：步骤1.4第十七批HOM-003完成独立准入核验，结论`PARTIAL_ADMIT_B_G5_LIVE_TYPED_CARD_PROJECTION_ONLY; HOLD_REAL_CARD_DATA_AND_CROSS_TOPIC_RELATIONSHIP_PROOF`。仅准入复用现有G5 visual_stage读模型补齐逐卡objectRef(type,id,revision)、sourceRefs、evidenceRefs、qualificationStatus、rightsStatus、updatedAt及topicKey隔离，并由HOME消费完整合格卡片；当前Live空态保护继续保留，27项Demo Fixture不混入Live。若既有read_model无法提供必需字段则保持空态/待补证，不新增Schema/数据；真实逐卡数据、跨主题推荐依据/关系证明保持HOLD，D-02继续DEFER。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第十七批1项施工准入核验报告_20261217_V0.1.md`；策略总表HOM-003四个步骤1.4字段已独立写入并回读。同步步骤1.4累计19/308及当前下一任务HOM-004；既有HOLD/NOT_VERIFIED/G-HOLD和专项权限边界保持。


V3.80：步骤1.4第十八批HOM-004完成独立准入核验，结论`PARTIAL_ADMIT_B_HOME_CARD_VIEWMODEL_FOCUS_AND_C01_HANDOFF_ONLY; HOLD_LIVE_CARD_INPUT_AND_WATCH_C02`。仅准入复用HomeCardViewModel/HomeDiscoveryStage消费HOM-003完整合格Live卡片，补齐rightsStatus/updatedAt/来源证据/焦点呈现，修复HOME全局情境适配器按当前cards集合解析焦点并保留原始dataMode/typed refs，继承C-01 EXP交接；HOM-003 Live卡片输入未形成前继续空态。WATCH C-02完整业务接线归STC-05，不新增Watch API。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第十八批1项施工准入核验报告_20261217_V0.1.md`；策略总表HOM-004四个步骤1.4字段已独立写入并回读。同步步骤1.4累计20/308及当前下一任务HOM-005；既有HOLD/NOT_VERIFIED/G-HOLD和专项权限边界保持。


V3.81：依据GL-011第十三批独立复核纠错，统一当前步骤1.4状态摘要：`PARTIAL_ADMIT_B_REGISTER_FORM_OPTIONAL_INVITE_CODE_ONLY; HOLD_PRODUCTION_REGISTRATION_MODE_UNVERIFIED`。明确B3 A-04 Project Membership Invite域与`MOHEN_INVITE_CODE`全局注册门禁分开；现有forgot/reset-password页面、API及Migration已存在，不重复建设；无明确合同要求前不新增全局邀请码使用账或注册审计模型。仅保留注册表单可选邀请码输入，生产注册模式与真实E2E/Live继续HOLD。该修正不改变GL-010/012/014/015/HOM-003/HOM-004结论，不改变累计20/308及下一项HOM-005。

V3.82：步骤1.4第十九批HOM-005｜多视图浏览完成单项独立施工准入核验，结论`ADMIT_A_DESIGN_ONLY_LIMITED`。确认六主题视角/策展漫游已有设计，真实缺项为HOME同一对象的空间/地图、时间/演变、关系/比较知识组织视图及跨视图对象/焦点/主题/问题/来源证据上下文保持合同。仅准入A线定点设计补充；不表示A线成果完成，不准入B线代码/数据施工，不授权API/Schema/Migration/RLS/GRANT/Storage/Runtime/Provider/生产数据/部署。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第十九批1项施工准入核验报告_20261217_V0.1.md`；策略总表HOM-005四个步骤1.4字段已写入main并回读。步骤1.4累计21/308，下一项按策略总表原始行序为HOM-006；既有HOLD/NOT_VERIFIED/G-HOLD和专业Gate限制保持。


V3.83：步骤1.4第二十批HOM-006｜多尺度内容组织完成单项独立施工准入核验，结论`ADMIT_A_DESIGN_ONLY_LIMITED`。确认R4/B3已有卡片视觉多尺度错落、材料类型异质编排、typed refs及HOME→EXP交接，但没有宏观主题→地方/空间→对象→事件/变化→材料/具体线索的语义层级、关系谓词/证据、多父路径、逐级导航/返回及异常降级合同。仅准入A线定点设计补充，不代表设计增量完成，不准入B线FE/BE/DATA或生产操作；明确视觉卡片尺度不代表事实等级，L0—L8不是HOME内容层级，数据库外键/同名地名/GIS距离/算法相似度/Demo connections不能自动成为语义父子关系。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二十批1项施工准入核验报告_20261217_V0.1.md`；策略总表HOM-006四个登记字段已独立写入main并回读。步骤1.4累计22/308，下一项按策略表原始行序为HOM-007；既有HOLD/NOT_VERIFIED/G-HOLD及专业Gate限制保持。


V3.84：步骤1.4第二十一批HOM-007｜推荐内容发现完成单项独立施工准入核验，结论`ADMIT_A_DESIGN_ONLY_LIMITED`。确认六主题策展发现与Demo附近线索已有局部实现，但没有Live上下文/已确认兴趣推荐服务、推荐理由/证据、排序/抑制及用户控制合同。仅准入A线定点设计补充；D-02自动语义相关作品推荐继续DEFER；85项历史触发状态保持NOT_VERIFIED、G229保持G_HOLD_RETAINED；不准入B线推荐算法/FE/BE/DATA、API、个人数据读取、生产事件或部署。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二十一批1项施工准入核验报告_20261217_V0.1.md`；策略总表HOM-007四个登记字段已独立写入main并回读。步骤1.4累计23/308，下一项按策略总表原始行序为HOM-008；既有HOLD/NOT_VERIFIED/G-HOLD及专业Gate限制保持。


V3.85：步骤1.4第二十二批HOM-008｜附近线索发现完成单项独立施工准入核验，结论`ADMIT_A_DESIGN_ONLY_LIMITED`。确认现有HOME附近线索是Demo connections驱动的对象关联/策展线索，不是地理附近搜索；真实缺项为用户位置/手动地点/焦点对象三类中心区分、位置来源和主动授权/退出、精度/范围/有效期、SpatialEvidenceClaim与资格联合过滤、地理接近与历史/文化关系分离及失效降级合同。仅准入A线定点设计补充；不授权设备定位、HOME附近API/地理查询服务、数据库/Schema/Migration、PostGIS、生产数据或部署。H-18保持PARTIAL/BLOCKED_REAL_DATA，85触发状态NOT_VERIFIED、G229保持G_HOLD_RETAINED。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二十二批1项施工准入核验报告_20261217_V0.1.md`；策略总表HOM-008四个登记字段已独立写入main并回读。步骤1.4累计24/308，下一项按策略表原始行序为HOM-009；既有HOLD/NOT_VERIFIED/G-HOLD及专业Gate限制保持。


V3.86：步骤1.4第二十三批HOM-009｜当下生活切入完成单项独立施工准入核验，结论`PARTIAL_ADMIT_B_HOME_PRESENT_CONNECTIONS_PROJECTION_ADAPTER_ONLY; HOLD_CARD_RENDERING_AND_LIVE_CONTENT_PENDING_HOM003_G4_PL`。确认产品与B3设计依据完整，工程缺陷在于现有L5 world_projections.payload.present_connections未进入HOME visual_stage→read-model bridge→feed→HomeCardViewModel→HomeDiscoveryStage逐卡链。仅准入现有只读链的present_connections适配，保留同run/topic、父对象typedRef@revision、source/evidence refs、逐条L4 FindingRevision/G4 purpose=PL、G5 visual_stage、rights/purpose/scope；不新增API或物理Schema。Live卡片呈现和真实内容等待HOM-003逐卡typed ref/G5及G4-PL证据链；不得用Agent retrieve、agent_context、story_seed、Demo或G5父投影资格替代。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二十三批1项施工准入核验报告_20261217_V0.1.md`；策略总表HOM-009四个登记字段已独立写入main并回读。步骤1.4累计25/308，下一项按策略表原始行序为HOM-010；既有G229 G_HOLD_RETAINED、E00及专业Gate限制保持。


V3.87：步骤1.4第二十四批HOM-010｜公开作品发现完成单项独立施工准入核验，结论`PARTIAL_ADMIT_B_HOME_PUBLIC_WORK_METADATA_CARDS_ONLY; HOLD_HOME_TO_WATCH_C02_HANDOFF_STC05`。确认现有GlobalNav搜索、/api/works/published、listWatchEligible和WATCH精确WorkRevision重验已存在，但HOME无Live公开作品卡片列表。仅准入HOME源端公开作品最小元数据卡片投影，复用listWatchEligible唯一合格目录，使用独立WorkRef(work_id,revision_id)，不暴露完整content、不新建发布目录/Schema；C-02完整HOME→WATCH点击交接、ReturnAnchor和目标端接收/返回归STC-05，继续HOLD。报告`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第二十四批1项施工准入核验报告_20261217_V0.1.md`；策略总表HOM-010四个登记字段已独立写入main并回读。步骤1.4累计26/308，下一项按策略表原始行序为HOM-011；既有HOLD/NOT_VERIFIED/G-HOLD及专业Gate限制保持。

V3.96：步骤1.4第三十三批EXP-001完成独立施工准入核验，结论`HOLD_DEPENDENCY_AND_RUNTIME_AUTHORIZATION_REQUIRED`；仅继承现有Live只读检索/空间证据入口，不释放多类型对象入口、Live Session/Trail/Branch持久化或自主探索Runtime。HOM-003、PDW03-H13、H-12及423失败关闭限制保持；报告和策略总表四字段已写入并回读。步骤1.4累计35/308，下一项按策略总表原始行序为EXP-002。

V3.97：步骤1.4第三十四批EXP-002完成独立施工准入核验，结论`HOLD_LIVE_CONTEXTUAL_FOLLOWUP_PENDING_SESSION_AND_PURPOSE_BINDING`；仅继承现有无状态Live检索输入/结果，不释放Session Query/Research Agent接线、连续上下文/追问历史或新Runtime。H-12/H-13及API-059 session/consumer/purpose合同限制保持；报告及策略总表四字段已写入并回读。步骤1.4累计36/308，下一项按策略总表原始行序为EXP-003。

V3.98：步骤1.4第三十五批EXP-003完成独立施工准入核验，结论`KEEP_UNVERIFIED_NO_NEW_TASK; HOLD_CAPABILITY_LEVEL_B3_CLAUSE_AND_MAPPING; KEEP_G229_G_HOLD`。第四步第五批C明确无能力ID级精确B3条款及可验证Mapping关系；不按语义相似推定、不自动新增施工任务。报告及策略总表四字段已写入并回读。步骤1.4累计37/308，下一项按策略总表原始行序为EXP-004。

V3.99：步骤1.4第三十六批EXP-004完成独立施工准入核验，结论`HOLD_GENERIC_LIVE_DISCOVERY_ADAPTER_AND_SESSION_RUNTIME_REQUIRED`；现有ProductionDiscovery仅在Jinze专用visual_stage路径运行，不能据此推定通用EXP已获G5 Consumer/purpose授权。X-01/H-13、X-02/H-12限制保持。报告及策略总表四字段已写入并回读。步骤1.4累计38/308，下一项按策略总表原始行序为EXP-015。

V4.00：步骤1.4第三十七批EXP-015完成独立施工准入核验，结论`KEEP_UNVERIFIED_NO_NEW_TASK; HOLD_CAPABILITY_LEVEL_B3_CLAUSE_AND_MAPPING; KEEP_G229_G_HOLD`。第四步第五批C明确无能力ID级精确B3条款及可验证Mapping关系；不按语义相似推定、不自动新增施工任务。报告及策略总表四字段已写入并回读。步骤1.4累计39/308，下一项按策略总表原始行序为EXP-016。

V4.01：步骤1.4第三十八批EXP-016完成独立施工准入核验，结论`PARTIAL_ADMIT_B_FE_ONLY_NARRATIVE_PANEL_TRANSIENT_STATE; HOLD_H12_SESSION_PERSISTENCE_AND_CROSS_REFRESH_RESTORE`。仅准入ExplorePresentation本地临时多级面板显示状态及Escape/关闭交互；不准入服务端状态事件、Session字段、布局偏好、跨刷新恢复或API/Schema/Migration/RLS/GRANT/Storage。报告及策略总表四字段已写入并回读。步骤1.4累计40/308，下一项按策略总表原始行序为EXP-017。

V4.02：步骤1.4第三十九批EXP-017完成独立施工准入核验，结论`PARTIAL_ADMIT_B_FE_EXISTING_DOCKED_OVERLAY_LAYOUT_VALIDATION_ONLY; HOLD_UI_PREFERENCE_PERSISTENCE_AND_RESTORE`。补充核验确认唯一全局MohenHost已实现EXP/Studio/WATCH桌面并列、浮动、宽度调节、窄屏降级和舞台让位；只准入现有FE布局定向验证/局部缺陷修正，不重复建设。ExperienceState uiPreferences用户级持久化/恢复继续HOLD；策略总表当前B3定位纠正为B3-CL-HOST-001。报告及策略表已写入并回读。步骤1.4累计41/308，下一项按策略总表原始行序为EXP-018。

V4.03：步骤1.4第四十批EXP-018完成独立施工准入核验，结论`KEEP_IMPLEMENTED_NO_NEW_TASK; KEEP_LIVE_E2E_NOT_VERIFIED; KEEP_G229_G_HOLD`。当前main已实现主舞台优先、辅助面板默认关闭及重新唤醒；不新增设计/工程任务。Live多视口浏览器E2E未运行，保持NOT_VERIFIED，不据此推断未实现或生产失败。报告及策略表四字段已写入并回读。步骤1.4累计42/308，下一项按策略总表原始行序为EXP-019。

V4.04：步骤1.4第四十一批EXP-019完成独立施工准入核验，结论`PARTIAL_ADMIT_B_EXISTING_ROOT_HOST_PREFERENCE_RETENTION_ONLY; HOLD_CROSS_REFRESH_USER_UI_PREFERENCE_PERSISTENCE`。根级Host在同一SPA生命周期内临时保持dock/width/visibility，但无正式用户uiPreferences持久化服务；不准入跨刷新、跨设备及历史快照偏好恢复。策略表B3定位定点纠正为B3-CL-HOST-001。报告及策略登记已写入并回读。步骤1.4累计43/308，下一项按策略总表原始行序为EXP-020。

V4.05：步骤1.4第四十二批EXP-020完成独立施工准入核验，结论`HOLD_LIVE_TRAIL_BRANCH_PERSISTENCE_AND_SESSION_OWNER_CONTEXT_H12; KEEP_DEMO_ONLY_PATH`。Demo路径/分支仅为当前标签页状态，Live无Session绑定、轨迹/分支事件写入或恢复；H-12完整持久化HOLD，D-03继续DEFER，X-01/H-13证据资格依赖保持。报告及策略表四字段已写入并回读。步骤1.4累计44/308，下一项按策略总表原始行序为EXP-021。


V4.07：步骤1.4第四十三批EXP-021｜返回起点与上一步、EXP-022｜分支探索完成2项逐项独立施工准入核验。两项均保持H-12下Live路径/分支持久化HOLD，仅继承现有Demo控件/模型；D-03继续DEFER，X-01/H-13、G229及Live E2E限制原样保留。报告及策略总表四个登记字段分别写入并回读。步骤1.4累计46/308，下一项按策略总表原始行序为EXP-023｜发现记录。同步更新CURRENT与AUTHORITY_INDEX；不修改应用代码、API、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据或部署。


V4.08：步骤1.4第四十四批EXP-023｜发现记录完成单项独立施工准入核验，结论`ADMIT_A_DESIGN_ONLY_LIMITED; HOLD_B_ENGINEERING_PENDING_DESIGN_REVIEW_AND_STAGE_C_AUTHORIZATION; KEEP_G229_G_HOLD`。仅准入A线补充EXP私人发现记录与D04/L4正式发现资产之间的身份、证据/关联、版本/状态、权利/权限及D04候选交接合同；不准入B线FE/BE/DATA或任何API/Schema/Migration/RLS/GRANT/Storage/生产/Runtime/Provider/部署。D04/L4/G4仍为DESIGN_TARGET_NOT_APPLIED，G229保持G_HOLD_RETAINED，E00待核实，Live E2E NOT_VERIFIED。报告及策略总表四字段已写入并回读。步骤1.4累计47/308，下一项EXP-024｜以对象继续探索。


V4.09：步骤1.4第四十五批EXP-024｜以对象继续探索、EXP-025｜EXP与Studio交接、EXP-028｜证据不足的诚实表达完成3项逐项独立准入核验，均保持`KEEP_UNVERIFIED_NO_NEW_TASK; HOLD_CAPABILITY_LEVEL_B3_CLAUSE_AND_MAPPING; KEEP_G229_G_HOLD`。C5报告L63—L65明确无领域01/02直接证据、无能力ID级精确条款及Mapping；不按主题相似推定，不新增A/B/C任务。E00待核实不等于无依赖，G229保持G_HOLD_RETAINED。报告及策略总表四字段分别写入并回读。步骤1.4累计50/308，下一项按策略总表原始行序为EXP-029｜空间不确定性表达。


V4.10：步骤1.4第四十六批EXP-029｜空间不确定性表达完成单项独立准入核验。设计依据完整，当前main已接通FE空间证据面板、API-018只读服务、H1/H2证据关联及几何失败关闭；不新增设计/工程任务。明确该能力不等于历史地图配准/GIS重建；H-18 PARTIAL/BLOCKED_REAL_DATA、G229 G_HOLD_RETAINED、Live E2E NOT_VERIFIED保持。报告及策略表四字段写入并回读。步骤1.4累计51/308，下一项EXP-030｜关系不确定性表达。

V4.11：步骤1.4第四十七批EXP-030｜关系不确定性表达完成单项独立施工准入核验，结论PARTIAL_ADMIT_B_TARGETED_FE_BE_DATA_RELATION_EVIDENCE_REMEDIATION_REQUIREMENTS_ONLY；B3 V1.42现行依据精确定位为§3.2 X-01、§11.4.4、§11.4.9。准入B线FE/BE/DATA定点整改范围，不授权本批实际代码、API、Schema/Migration、RLS/GRANT/Storage、生产数据、Runtime、Provider、费用或部署操作。关系详情423 fail-closed、PDW03-H13、G229 G_HOLD_RETAINED、D-02 DEFER、Live E2E NOT_VERIFIED保持。报告及策略表四字段和B3定位已写入并回读。步骤1.4累计56/308，下一项按策略总表原始行序为EXP-032｜EXP会话恢复。

V4.12：步骤1.4第四十八批EXP-032｜EXP会话恢复完成单项独立施工准入核验，结论PARTIAL_ADMIT_B_FE_SESSION_ID_ENTRY_AND_EXISTING_OWNER_METADATA_READ_ADAPTER_ONLY；B3 V1.42现行依据精确定位为X-02（§3.2）、§11.4.4—§11.4.7、§11.4.12。仅准入复用现有Owner-scoped会话元数据读取的FE恢复入口适配；完整Focus/Trail/Branch/EvidenceContext状态持久化、事件模型及新API/Schema继续受H-12和专业Owner专项授权限制。D-03继续DEFER，G229 G_HOLD_RETAINED，Live恢复E2E NOT_VERIFIED。步骤1.4累计56/308；下一项严格按策略总表原始行序为EXP-012｜典籍与原件线索（EXP-031位于EXP-014之后，不得提前）。

V4.13：步骤1.4第四十九批EXP-012｜典籍与原件线索、EXP-014｜证据面板按需查看完成同批独立核验。二者均继承第四步第五批C的第7类证据不足分类：无领域01/02直接证据、无能力ID级B3精确条款、无可验证Mapping；结论KEEP_UNVERIFIED_NO_NEW_TASK，不自动加入A/B/C施工，不以相似能力代码补位。两项分别登记策略表四字段。步骤1.4累计56/308；下一项严格按策略总表原始行序为EXP-031｜资料或资格失效降级。

V4.14：步骤1.4第五十批EXP-031｜资料或资格失效降级完成单项独立施工准入核验。B3 V1.42按跨层/跨能力设计依据定位，不伪造单一Mapping；现行依据包括§1.1、§3.2 X-01/X-02依赖、§7.1 H-01/H-12、§7.3、§11.4.8—§11.4.10、§19.14—§19.15及G0—G5合同。准入FE/BE/DATA逐结果失效降级整改要求；独立Gate撤销服务、生产传播与Reviewer签发继续HOLD，86 NOT_VERIFIED、G229 G_HOLD_RETAINED、D-02 DEFER保持。步骤1.4累计56/308；下一项按策略总表原始行序为EXP-005｜视觉舞台呈现。

V4.15：步骤1.4第五十一批EXP-005｜视觉舞台呈现完成单项独立施工准入核验。继承第四步第五批C第56行第7类证据不足结论；无领域01/02直接证据、无能力ID级B3精确条款、无可验证Mapping。B3 V1.42中的ExploreSurface为Demo历史事实，Visual Stage为跨域依赖引用，不构成EXP-005能力级设计映射。结论KEEP_UNVERIFIED_NO_NEW_TASK，不新增A/B/C任务；G229 G_HOLD_RETAINED、85 NOT_VERIFIED、E00待核实及Live E2E NOT_VERIFIED保持。步骤1.4累计57/308；下一项按策略总表原始行序为EXP-006｜时空连续表达。

V4.16：步骤1.4第五十二批EXP-006｜时空连续表达完成单项独立施工准入核验。B3 V1.42 §3.2 X-01/X-04、§11.4.2、§11.4.9、§11.4.12及PDW-03明确动态时空表达要求。现有时间投影、空间证据和读取API存在，但通用EXP Live仅消费spatialEvidence，未形成时间—空间连续舞台。部分准入FE/BE/DATA只读集成要求；复用现有API/read_model/G5，不新增API/Schema/Migration/写入。H-12/H-13/H-18/G229/85/D-03及Live E2E限制保持。步骤1.4累计58/308；下一项按策略总表原始行序为EXP-007｜地图与空间线索。

V4.17：步骤1.4第五十三批EXP-007/EXP-008｜地图与空间线索、历史地图与原图叙事完成双能力独立施工准入核验。两项分别继承第四步第五批C第57/58行第7类证据不足结论；均无领域01/02直接证据、无能力ID级B3精确条款、无可验证Mapping。通用B3 X-04/SpatialSurface及既有空间模块不能替代能力级设计映射。两项均KEEP_UNVERIFIED_NO_NEW_TASK，不新增A/B/C任务；G229 G_HOLD_RETAINED、85 NOT_VERIFIED、时间边界和Live E2E限制保持。步骤1.4累计60/308；下一项按策略总表原始行序为EXP-009｜时间线与年代表达。

V4.18：步骤1.4第五十四批EXP-009｜时间线与年代表达完成单项独立施工准入核验。依据B3 V1.42 §11.4.9/§11.4.4/§11.4.12、MHKA-03 §4及W03时间节拍轴合同，部分准入FE/BE/DATA只读时间投影集成；复用现有read_model/G5/Explore API，不新增API/Schema/Migration/写入。H-12、G229、85、时间边界和Live E2E限制保持。并纠正V4.17状态指针中的EXP-009名称，正式名称为“时间线与年代表达”。步骤1.4累计61/308；下一项按策略总表原始行序为EXP-010｜人物/事件/地点关系探索。

V4.19：步骤1.4第五十五批EXP-010｜人物/事件/地点关系探索完成单项独立施工准入核验。继承第四步第五批C第59行第7类证据不足结论；无领域01/02直接证据、无能力ID级B3精确条款、无可验证Mapping。通用X-01、关系详情API 423、Jinze专用ProductionRelationCanvas及关系数据模型不构成EXP-010能力级设计映射。结论KEEP_UNVERIFIED_NO_NEW_TASK，不新增A/B/C任务；G229 G_HOLD_RETAINED、85 NOT_VERIFIED、时间边界和Live E2E限制保持。步骤1.4累计62/308；下一项按策略总表原始行序为EXP-011｜对照与比较。

V4.20：步骤1.4第五十六批EXP-011｜对照与比较完成单项独立施工准入核验。B3 V1.42 §11.4.9/§11.4.4、PDW-03 EXP-S04及W06定义比较对象/维度/时间口径/证据/可比性。Demo/专用体验有局部比较Surface，通用Live缺少比较UI，现有compare Route仅返回timeline/coverage，缺少跨对象比较服务与统一比较记录。部分准入FE/DATA只读比较UI；复用现有Route，不新增API；BE跨对象/跨地域/同时代比较服务HOLD；H-12/G229/85/时间边界及Live E2E限制保持。步骤1.4累计63/308；下一项按策略总表原始行序为EXP-013｜发现与解释呈现。

V4.21：步骤1.4第五十七批EXP-013｜发现与解释呈现完成单项独立施工准入核验。依据B3 V1.42 §11.4.4/§11.4.9/§11.4.12、MHKA-04 D04/L4/G4及KALC L4 humanistic_insight合同，部分准入FE/BE/DATA G5只读发现解释集成；复用现有read_model/retrieve，不新增API/Schema/持久化，不调用Research Agent/Provider。H-12、G229、85、时间边界及Live E2E限制保持；Session/Agent流程继续HOLD。步骤1.4累计64/308；下一项按策略总表原始行序为EXP-026｜EXP与WATCH交接。

V4.22：步骤1.4第五十八批EXP-026｜EXP与WATCH交接完成单项独立施工准入核验。继承第四步第五批C第65行第7类证据不足结论；无领域01/02直接证据、无能力ID级B3精确条款、无可验证关系。EXP Live仅Demo生成WATCH链接；WATCH目标端已有精确作品/修订入口与资格重验，但不能反向证明EXP源侧交接设计完整。结论KEEP_UNVERIFIED_NO_NEW_TASK，不新增A/B/C任务；G229 G_HOLD_RETAINED、时间边界和Live EXP→WATCH E2E限制保持。步骤1.4累计65/308；下一项按策略总表原始行序为EXP-027｜跨面返回锚点。

V4.23：步骤1.4第五十九批EXP-027｜跨面返回锚点完成单项独立施工准入核验。依据B3 V1.42 §11.4.10/§11.4.11/§3.7/§11.9及MHKA-02/UX Contract，部分准入FE/BE/DATA复用现有URL ReturnAnchor与origin_snapshot；不新增API/Session写入/ResumeCheckpoint。H-12完整Live路径/焦点/证据/布局恢复HOLD，H-13关系证据边界、G229、时间边界及Live E2E限制保持。步骤1.4累计66/308；下一项按策略总表原始行序为DLG-001｜D00来源接收。


V4.24：步骤1.4第六十批DLG-001｜D00来源接收完成单项A线设计依据补充准入核验。复用B3 §9 S-03/§19.1/§19.21、P0/P0.3、DATA/PERSISTENCE/G0-G5既有合同，补齐能力级D00输入/输出、事件/Receipt、责任、失败回退/恢复、终态与D00→D01 handoff映射；不重复KNO-001、不改代码。production-registry仅M5 isolated local activation；D00历史real-run为mohen_dev isolated且G0 HOLD；86 PASS保持原范围、79生产证据HOLD保持；当前生产G0/HTTP/Runtime/完整回执及E2E继续HOLD。步骤1.4累计67/308；下一项按策略总表原始行序为DLG-002｜D01载体读取。

V4.25：步骤1.4第六十一批DLG-002｜D01载体读取完成单项A线设计依据补充准入核验。复用B3 V1.42 §9 S-03/§19.5/§19.21及P1 D01生命周期、C01—C08、G1、D01→D02交接与L1持久化合同；仅补齐DLG-002能力级输入/输出、责任、事件/Receipt、质量与定位、失败分类、恢复/重启、终态及D01→D02映射，不重复KNO-002或ReadRun/ReadUnit模型。现有FE/BE/DATA为局部实现；真实多载体覆盖、生产G0/G1、完整D01→D02 Live E2E继续HOLD/NOT_VERIFIED；不准入代码、API、Schema/Migration、权限或生产操作。步骤1.4累计68/308；下一项按策略总表原始行序为DLG-003｜D02材料理解。

V4.26：步骤1.4第六十二批DLG-003｜D02材料理解完成单项A线设计依据补充准入核验。复用B3 V1.42 §9 S-03/§19.7/§19.21及P2 D02主规、H01—H25专业分类、L2持久化、G2与D02→D03交接合同；仅补齐DLG-003能力级输入/输出、责任、事件/Receipt、材料观察/来源锚点/认识边界、G2、失败恢复/终态及D02→D03映射，不重复KNO-003或证据模型。现有FE/BE/DATA为局部实现，当前生成器聚焦H05/C01 text；生产G2、178条历史关联缺口、完整H类覆盖及D02→D03 Live E2E继续HOLD/NOT_VERIFIED；不准入代码、API、Schema/Migration、权限或生产操作。步骤1.4累计69/308；下一项按策略总表原始行序为DLG-007｜阶段责任与交接。

V4.27：步骤1.4第六十三批DLG-007｜阶段责任与交接完成单项A线设计依据补充准入核验。复用B3 V1.42 §9 S-03/§13.6.1及唯一M5 D00—D05/L0—L5/G0—G5链、KAD2和Owner决策MAB-OWNER-PD-20261216-01；补齐六阶段责任岗位/权责/账户、输入输出TypedRef、状态轴、StageReceipt与Event/ExecutionReceipt/Checkpoint关系、交接条件、失败回退/恢复和终态映射。StageReceipt仅为既有真源语义包，不新增表/工作流/审批系统；普通审批去重不得合并独立Reviewer/G0—G5/Owner最终治理/Editorial/法定双人控制。第三步本项86项NOT_VERIFIED、79项关系仅设计确认；Host Live与真实阶段E2E继续HOLD/NOT_VERIFIED。不准入代码、Schema/Migration、权限或生产操作。步骤1.4累计70/308；下一项按策略总表原始行序为DLG-008。

V4.28：步骤1.4第六十四批DLG-008｜失败回到责任阶段完成单项B线工程整改准入核验。B3 V1.42 §9 S-03/§13.6.1设计依据完整，不重复补设计；准入FE-1/2、BE-1/2/3、DATA-1/2定点整改，复用现有M5唯一Runner/Registry、ResearchTask/Event/Checkpoint、ProductionRun、Stage resume authorizer/journal、GateAudit及ExecutionReceipt；补齐失败责任阶段/补证导航、统一stage-specific correction/retry dispatch、恢复前资格/依赖重验、幂等对账及恢复历史。E2E-1整改后验证项，当前NOT_VERIFIED。不新增Runner/Registry/失败表，不绕过G0—G5，不授权生产Runtime/DB/Provider/部署。步骤1.4累计71/308；下一项按策略总表原始行序为DLG-009｜生产候选与正式成果分离。

V4.29：步骤1.4第六十五批DLG-009｜生产候选与正式成果分离完成单项B线工程整改准入核验。B3 V1.42 Mapping M5-01设计依据完整；FE部分实现，准入FE-1至FE-4，补齐Studio/Admin/WATCH对逐阶段candidate revision、独立G0—G5资格、Editorial审批、Operator发布、published pointer及消费者当前可读状态的精确版本关系展示。BE/DATA已实现，不重复施工；D05 P02候选保持UNASSESSED，P03/P06现有方法HOLD不扩入本项。真实候选→独立Gate→正式发布→WATCH消费/撤回E2E继续NOT_VERIFIED；不准入BE/DATA/API/Schema/Migration/权限/生产操作。步骤1.4累计72/308；下一项按策略总表原始行序为DLG-004｜D03历史世界建构。

V4.30：步骤1.4第六十六批DLG-004｜D03历史世界建构完成单项A线设计依据补充准入核验。复用B3 V1.42 §9 S-03/§19.19/§19.21及P3 D03主规、W01—W10、L3持久化/G3七用途/D04交接合同；补齐DLG-004能力级G2输入快照、W方法执行边界、L3候选/Revision/来源依赖、G3用途资格、事件/Receipt/责任、失败回退/恢复/终态及D03→D04映射，不重写P3或新增模型/Schema。N01—N06抽取器未实现，真实PG/G3/历史资料和D03→D04 Live E2E继续HOLD/NOT_VERIFIED；不准入代码或生产操作。步骤1.4累计73/308；下一项按策略总表原始行序为DLG-005｜D04人文发现。

V4.31：步骤1.4第六十七批DLG-005｜D04人文发现完成单项A线设计依据补充准入核验。复用B3 V1.42 §9 S-03/§19.20/§19.21及P4 A01—A12、L4持久化/G4五用途/D05交接合同；补齐DLG-005能力级G3输入快照、方法选择/组合、L4解释/Revision/理解增量、支持/反证/竞争解释、G4五用途、事件/Receipt/责任、失败恢复/终态及D04→D05映射，不重写P4或新增模型/Schema。N01—N06推理未实现，当前resume仅A06/BE有实现绑定；真实G4和D04→D05 Live E2E继续HOLD/NOT_VERIFIED；不准入代码或生产操作。步骤1.4累计74/308；下一项按策略总表原始行序为DLG-006｜D05可信发布/Read Model。

V4.32：步骤1.4第六十八批DLG-006｜D05可信发布/Read Model完成单项A线设计依据补充准入核验。复用B3 V1.42 §9 S-03/§19.21及P5 D05主规、P01—P08、L5持久化/G5双消费者契约；补齐D05输入资格、六类L5 Revision、双消费者G5、P08精准失效、事件/Receipt/责任、失败恢复/终态及视觉舞台/Agent交接映射，不重写P5或新增Schema。P08算法已实现不重复建设；P01—P07/N01—N06、P03/P06绑定、56条BR边、真实G5/MIG-01、M0与生产双读E2E继续HOLD/NOT_VERIFIED；不准入代码或生产操作。步骤1.4累计75/308；下一项按策略总表原始行序为KNO-008｜L7参与记录。

V4.33：步骤1.4第六十九批KNO-008｜L7参与记录完成单项施工准入核验。B3 V1.42 §19.2已形成完整B线整改合同，但第二轮合同交叉核对及正式独立Reviewer签署仍PENDING；依据§4.2专业复核准入条件，当前HOLD_FORMAL_INDEPENDENT_REVIEWER_PENDING，不释放代码/数据库施工。保留B线候选范围：复用consented_feedback/StudioAssetRevisionV1，补Live参与入口、完整ConsentSnapshot/九动作、Reviewer对象授权、持久化与P08撤回传播；不新建L7/Consent表或平行API。G229=G_HOLD_RETAINED。正式Reviewer签署后重做准入；不新增Owner决策。步骤1.4累计76/308；下一项KNO-009。

V4.34：步骤1.4第七十批KNO-009｜L8活态文化新痕迹完成单项准入核验。按B3 V1.42 §19.8及第五批C/步骤1.3分类保持第1类KEEP_INHERIT_NO_NEW_TASK；不新增A/B任务，不建L8/Participation表或平行API。L8仅为研究线索候选，复用KNO-008 consented_feedback/StudioAssetRevisionV1，回流D00 source_needs/resource_catalog/candidate_verifications/acquisition_attempts/acquisition_coverages，经独立G0 PASS后方可进入L0/下游。FE/DATA缺失、BE纯函数、Live E2E无法验证继承KNO-008/D00；KNO-008正式独立Reviewer未签、B线未释放，G229=G_HOLD_RETAINED。步骤1.4累计77/308；下一项KNO-012。

V4.42：步骤1.4第七十八批KNO-019｜视觉材料身份管理完成单项准入核验，结论`KEEP_INHERIT_NO_NEW_TASK_PRESERVE_ENGINEERING_PRODUCTION_HOLD`。B3 V1.42第4章§19.13/§19.14设计依据完整，不新增A/B/C任务；继承当代照片/G5 visual_stage只读消费及Admin通用知识资产检视，保留多类别视觉身份、Revision/原件/定位、描绘身份、真实性、权利用途与G3/G5资格链限制；旧visual_assets域不得自动晋级world.visual_objects；14条today_photo为前序生产快照，85 NOT_VERIFIED/G229/专业Gate限制保持。步骤1.4累计85/308；下一项KNO-020｜版本化资产身份。

V4.43：步骤1.4第七十九批KNO-020｜版本化资产身份完成B线定点工程整改准入核验。B3 V1.42与KALC §4—§7设计依据完整；准入FE-1现有Studio资产版本检视补强、BE-1外部payload受控读回/Hash/引用解析、DATA-1既有Head/Revision/Storage/依赖完整性核验；E2E-1作为整改后独立验收，当前NOT_VERIFIED。复用既有Studio AssetRevision、world.dependency_edges、WorkRevision/Publication真源，不新建第二系统。137/138、47/91及1条非空dependency_refs为前序快照；79生产证据HOLD、85 NOT_VERIFIED/G229限制保持。步骤1.4累计86/308；下一项KNO-026｜研究读取与公开消费分离。

V4.44：步骤1.4第八十批KNO-026｜研究读取与公开消费分离完成单项准入核验。B3 V1.42 B3-CL-RUNTIME-001/B3-CL-ACC-001及KALC/G0—G5合同设计依据完整，不新增A/B/C任务；继承Studio项目内私有研究读取与Public Evidence-on-Demand独立API、evidence_on_demand G5消费者及purpose/scope/action隔离和fail-closed逻辑。FE/BE/DATA部分实现、E2E NOT_VERIFIED；前序生产观察无evidence_on_demand G5资格记录，本批未实时查询。79关系生产证据HOLD、85 NOT_VERIFIED/G229限制保持。步骤1.4累计87/308；下一项KNO-001｜L0来源与原始资产。

V4.45：步骤1.4第八十一批KNO-001｜L0来源与原始资产完成单项准入核验。B3 V1.42第4章原§19.1设计依据完整，不新增A/B/C任务；继承Studio来源候选/取得、PrivateOriginal私有原件、Source/SourceVersion/RawItem绑定、九动作权利、字节SHA校验、D00获取账及独立G0边界。FE/BE/DATA部分实现、E2E NOT_VERIFIED；97条原件记录、91 STORED_VERIFIED/6 PENDING、8个Bucket对象、8匹配/83未匹配、89/97元数据匹配为前序快照，本批未实时查询；实际字节/SHA、备份恢复、上传开关/候选Migration激活继续HOLD。86既有PASS不重测，79关系生产证据HOLD，85 NOT_VERIFIED/G229限制保持。步骤1.4累计88/308；下一项KNO-002｜L1载体技术读取。

V4.46：步骤1.4第八十二批KNO-002｜L1载体技术读取完成单项准入核验。B3 V1.42第4章原§19.5设计依据完整，不新增A/B/C任务；继承C01文本/C02扫描页局部持久化和字节定位、MethodPlan/G0/G1独立资格边界；C03—C08完整覆盖、前端读取质量闭环及生产ReadRun/ReadUnit/G0关联仍未证明。28/263、17、28、1、68为前序生产快照，本批未实时查询；第三步生产HOLD、E2E NOT_VERIFIED、第五步最终独立Reviewer/专业Gate验收要求保持。步骤1.4累计89/308；下一项KNO-003｜L2材料理解与证据观察。

V4.47：步骤1.4第八十三批KNO-003｜L2材料理解与证据观察完成单项准入核验。B3 V1.42第4章原§19.7设计依据完整，不新增A/B/C任务；继承L1/L2/Evidence分层、C01/H05观察生成、精确ReadUnit Evidence Bridge、G1/G2独立资格和D02→D03边界。FE证据工作台、观察类型/引用范围、178条MaterialEvidence关联、Worker生产激活与真实运行证据继续受限；178/11/167/1为前序生产快照，本批未实时查询。H05保持UNASSESSED，不自动转历史事实；86既有PASS不重测、79关系生产证据HOLD、85 NOT_VERIFIED/G229限制保持。步骤1.4累计90/308；下一项KNO-006｜L5可信发布分面。

V4.48：步骤1.4第八十四批KNO-006｜L5可信发布分面完成A线设计补充准入核验。B3 V1.42 D05基础存在，但P01—P08×六类L5完整矩阵、G5消费者资格字段、失效/重算/撤权边界缺项；仅准入A线定点补充，不重写专业D05合同。A线需补方法×成果矩阵、六类投影字段、G5资格键、visual_stage/agent双读隔离、P08精准失效及M5/API/持久化/权限/恢复/验收映射。B线待设计完成和Reviewer复核后另行准入，Stage C/G5/生产操作继续HOLD；86 NOT_VERIFIED、79关系生产证据HOLD、G229保持。步骤1.4累计91/308；下一项KNO-007｜L6运行体验记录。

V4.49：步骤1.4第八十五批KNO-007｜L6运行体验记录完成A线设计补充准入核验。B3 V1.42第3.2节/第5章有分域EXP/WATCH Session基础，但缺统一Agent运行Trace、事件、终态记录、重规划/回放及对象/Revision/Receipt映射；仅准入A线设计补充，复用ExperienceSession/Event/TaskReceipt与Agent WorkflowEvent/Checkpoint/ExecutionReceipt唯一Owner，不新建第二事件账/Receipt/Agent Runtime。A线需补对象Owner矩阵、五条状态轴、事件字段/幂等/顺序、Replan/Checkpoint/Replay、终态、跨面权限隐私、持久化/API/异常恢复及验收；B线待设计完成及Reviewer复核后另行准入，Stage C保持HOLD。86既有PASS不重测，79关系生产证据HOLD、G229保持。步骤1.4累计92/308；下一项KNO-010｜历史事实与体验分离。

V4.50：步骤1.4第八十六批KNO-010｜历史事实与体验分离完成单项准入核验。B3 V1.42 B3-CL-RUNTIME-001/B3-CL-ACC-001设计依据完整，不新增A/B/C任务；继承World Truth与L5只读体验投影分层、G5消费者资格校验和Admin只读知识链视图。FE/BE/DATA部分实现，所有体验写入路径不可回写Truth的完整证明及真实E2E未完成；106/89/97为前序生产快照，本批未实时查询。用户贡献/体验记录/Agent输出仅为研究线索或待审材料，不自动成为已确认历史事实。86既有PASS不重测，G229 HOLD、79关系生产证据HOLD、85 NOT_VERIFIED保持。步骤1.4累计93/308；下一项KNO-011｜来源可回溯。

V4.51：步骤1.4第八十七批KNO-011｜来源可回溯完成单项准入核验。B3 V1.42第4章原§19.15/§19.18来源主链、三类依赖图、反向追踪、正向影响、精准失效/撤权传播及权限验收设计完整，不新增A/B/C任务。继承178条MaterialEvidence仅11条三项关联、91条STORED_VERIFIED原件历史仅8/91匹配Storage、964条dependency_edges缺ClaimRevision两端绑定等生产快照；本批未实时查询，禁止猜测补链。关键Repository SHA与前序批次一致；E2E NOT_VERIFIED。86既有PASS不重测，79关系生产证据HOLD，85 NOT_VERIFIED/G229保持。步骤1.4累计94/308；下一项KNO-021｜依赖关系追踪。

V4.52：步骤1.4第八十八批KNO-021｜依赖关系追踪完成A线有限设计补充准入核验。B3 V1.42原§19.15.2—§19.15.6/§19.18已有world.dependency_edges与部分依赖设计，但跨World/Studio/L5精确Revision映射、依赖快照、变更/撤权触发与未知依赖fail-closed/重审顺序仅部分覆盖；仅准入A线有限补充，复用唯一依赖真源，不新建第二图。A线明确TypedRef/Revision、依赖快照、LEGACY_UNPINNED/UNKNOWN、事件来源及向KNO-022失效撤权、KNO-023局部重算的责任交接；B线待设计/Reviewer/Stage C授权，C线保持HOLD。964条dependency_edges端点Revision全空、138条Studio Revision仅1条dependency_refs为前序生产快照，本批未实时查询；86 NOT_VERIFIED、79关系生产证据HOLD、G229保持。步骤1.4累计95/308；下一项KNO-022｜精准失效与撤权。

V4.53：步骤1.4第八十九批KNO-022｜精准失效与撤权完成单项准入核验。B3 V1.42第5章原§13.5.1、第4章原§19.15.4/§19.18.3设计完整，不新增A/B/C任务；继承P08反向依赖闭包、精准受影响Revision/purpose/scope/consumer、先阻断后重审、未知依赖BLOCKED、不改写Gate、不复活旧Revision、不全局清空。FE/BE/DATA部分实现，22条invalidation_events及20条字段完整记录为前序生产快照，本批未实时查询；实际消费者阻断仍需与consumption_blocks/G5/Agent/visual_stage/WATCH/API逐项对账，E2E NOT_VERIFIED。86 NOT_VERIFIED、79关系生产证据HOLD、G229保持。步骤1.4累计96/308；下一项KNO-024｜六类L5消费表达。

V4.54：步骤1.4第九十批KNO-024｜六类L5消费表达完成单项准入核验。B3 V1.42 B3-CL-ACC-001及第5章原§13.6—§13.9、G0—G5消费者资格合同已覆盖六类L5消费表达、精确Revision、consumer/purpose/scope/rights/依赖快照和逐次资格校验；设计依据完整，不新增A/B/C任务、不重复补图。FE/BE/DATA部分实现；六类L5表历史数据计数20/44/46/63/9/132，Agent/visual_stage/evidence_on_demand当前G5资格未获前序生产证据证明；数据为继承快照，本批未实时查询。E2E NOT_VERIFIED，未运行测试或访问生产DB/Storage。86 NOT_VERIFIED、79关系生产证据HOLD、G229保持。步骤1.4累计97/308；下一项KNO-025｜双消费者用途区分。

V4.55：步骤1.4第九十一批KNO-025｜双消费者用途区分完成单项准入核验，结论`ADMIT_A_DESIGN_ONLY_LIMITED`。B3 V1.42第9章S-03、第6章M5-01及第5章G5消费者资格条款已有D/L/G唯一链与双读资格基础，但缺少Agent/visual_stage独立consumer/purpose/scope绑定、逐请求资格校验、权利动作、状态/失效/恢复及验收的能力级转译；仅准入A线定点补充，不重建Gate/资格表/Reader。FE/BE部分实现，DATA历史观察中Agent/visual_stage当前独立G5资格均为0，legacy_untrusted不计资格；E2E NOT_VERIFIED。本批未实时查询生产DB或运行测试。Owner既有valid_until政策保持，不重新引入日历自动失效。步骤1.4累计98/308；下一项KNO-026｜研究读取与公开消费分离。

V4.56：纠正第九十一批KNO-025后的下一项指针。回读唯一策略总表原始行序及第八十批报告，确认KNO-026已于第八十批完成（86/308→87/308），不得重复执行；KNO-025之后第一个未完成项为KNO-004｜L3历史世界建构。步骤1.4累计98/308不变；下一项KNO-004。

V4.57：步骤1.4第九十二批KNO-004｜L3历史世界建构完成单项准入核验。B3 V1.42设计依据完整，不新增A线补图；新证据发现D03 G2恢复资格检查仍按资格valid_until日历比较，与Owner现行政策不一致。仅准入B线定点修正d03-g2-qualification.mjs、d03-resume-input.mjs及对应测试，使用既有共享资格有效性判定，权利期限独立核验；不准入完整D03工作台、W01—W10/N01—N06全套执行、G3七用途全面接通或生产操作。步骤1.4累计99/308；下一项KNO-005｜L4人文发现与解释。

V4.58：步骤1.4第九十三批KNO-005｜L4人文发现与解释完成单项准入核验。B3 V1.42设计依据完整，不新增A线补图；新证据发现D04 G3与D05 G4恢复资格checker/input仍按资格valid_until日历比较，与Owner现行政策不一致。仅准入B线定点修正D04 G3、D05 G4资格检查/恢复输入及四组对应测试，使用既有共享资格有效性判定，权利期限独立核验；不准入完整D04人文推理、A01—A12/N01—N06、G4五用途全面Reviewer绑定、D05生产投影或G5真实消费。步骤1.4累计100/308；下一项KNO-023｜局部重算。

V4.59：步骤1.4第九十四批KNO-023｜局部重算完成单项准入核验，结论`KEEP_INHERIT_NO_NEW_TASK_PRESERVE_ENGINEERING_PRODUCTION_HOLD`。B3设计完整；D05 P08精准失效分析有代码，P01—P07发布组合未实现，P08不等于局部重算。152条run/68条历史RUNNING为前序历史快照，79关系生产证据HOLD、85触发NOT_VERIFIED、E2E NOT_VERIFIED保持；本批无新变化，不新增A/B/C任务。步骤1.4累计101/308；下一项WAT-002｜作品分类发现。

V4.60：步骤1.4第九十五批WAT-002｜作品分类发现完成单项准入核验，结论`ADMIT_A_DESIGN_ONLY_LIMITED`。R4/B3已有三类主题理念，但缺Live分类ID/元数据、来源权威、标签映射/聚合、PublishedWork精确Revision关联、服务端筛选及空态/异常合同。Live Gallery传入空themes、ViewModel默认all、PublishedWork/API/SQL无分类字段或查询；Demo样例不算Live。仅准入B3 A线定点补充，不准入代码/Schema/权限/生产操作。步骤1.4累计102/308；下一项WAT-007｜章节与片段导航。

V4.61：步骤1.4第九十六批WAT-007｜章节与片段导航完成单项准入核验，结论`KEEP_INHERIT_NO_NEW_TASK_PRESERVE_ENGINEERING_PRODUCTION_HOLD`。B3/WATCH设计完整；章节轴基于精确PublishedWorkRevision beats，goTo先重验再切章，切换作品/播放/依据也重验。FE/BE/DATA定位链已实现；真实生产E2E仍无法验证。79关系SCOPE_ONLY/RELATION_UNRESOLVED_HOLD、85 NOT_VERIFIED、G229保持；不新增A/B/C任务。步骤1.4累计103/308；下一项WAT-008｜节目时码与历史时间区分。

V4.62：步骤1.4第九十七批WAT-009｜章节目录完成单项准入核验，结论`ADMIT_A_DESIGN_ONLY_LIMITED`。已有WAT-007章节轴/精确Revision定位，但缺独立目录/索引、章节导语字段/投影、章节层级与片段分组合同。当前Beat仅有title/narration/visual/directorTimecodeMs/provenanceRefs；Studio映射为平铺beats，无章节ID/导语/分组。仅准入B3 A线定点补充，复用WorkRevision beats唯一真源，不新建章节库。步骤1.4累计104/308；下一项WAT-012｜作品与EXP连接。

V4.63：步骤1.4第九十八批WAT-012｜作品与EXP连接完成单项准入核验，结论`PARTIAL_ADMIT_B_WATCH_EXP_HANDOFF_AND_RETURN_RESTORE`。B3/EXP/WATCH的C-03双向交接设计完整；Watch adapter无allowedActions、相关探索入口disabled；ExploreSession创建/返回API只部分实现origin_snapshot，不校验完整typed ref/精确Revision/章节锚点/G5/rights，也不恢复原章节。仅准入B线定点接通Watch→EXP与EXP→WATCH返回恢复，复用ExploreSession，不重建EXP Session系统。步骤1.4累计105/308；下一项WAT-013｜带版本起源锚点。

V4.64：步骤1.4第九十九批WAT-013｜带版本起源锚点完成单项核验，结论`KEEP_UNVERIFIED_EVIDENCE_GAP_NO_NEW_TASK`。308能力清单要求保存主体、对象Revision、状态/版本、时间和来源/审计关系；B3有通用C-03交接合同，但未找到WAT-013能力ID级独立条款或明确Mapping。当前Watch adapter只有work/revision typed ref与本地ReturnAnchor，EXP Session origin_snapshot未证明满足该能力的持久化业务记录合同。不得将WAT-012 B线准入自动扩展至WAT-013；不新增A/B/C任务，保持待核实、不推定无依赖。步骤1.4累计106/308；下一项WAT-018｜进入Personal Space。


V4.65：步骤1.4第一百批WAT-018｜进入Personal Space完成单项准入核验，结论`HOLD_C05_DEPENDENCIES_NOT_READY_NO_TASK_ADMITTED`。B3 V1.42设计完整；当前GlobalNav仅有通用`/personal`入口，Watch侧个人行为入口禁用，PersonalSpaceWorkbench不接收WATCH对象上下文，Resume服务未接入。C-05依赖STC-04 W-05、P-02/P-03、W-02及H-03—H-05/H-09/H-10/H-14/H-15专业门，保持HOLD/DEFER；不准入A/B/C任务，不修改代码/数据/权限。步骤1.4累计107/308；下一项WAT-019｜结束本次体验。


V4.66：步骤1.4第一百零一批WAT-019｜结束本次体验完成单项准入核验，结论`ADMIT_A_DESIGN_ONLY_LIMITED`。R4已有结束体验按钮，但B3/WATCH/API-081只定义进度保存，缺少显式会话结束事件、结束状态/时间/原因、幂等回执及最后位置原子保存语义。仅准入A线补充B3与API-081相关设计合同，明确会话结束不等于作品完成；不准入代码/API/Schema/Migration/RLS/GRANT或生产验证，W-02/H-03/H-04/H-05保持HOLD。步骤1.4累计108/308；下一项WAT-020｜媒体缺失与权利降级。


V4.67：步骤1.4第一百零二批WAT-020｜媒体缺失与权利降级完成单项准入核验，结论`ADMIT_A_DESIGN_ONLY_LIMITED`。已有媒资代理逐请求检查资格、display rights、原件状态和hash并失败关闭；当前前端没有图片加载失败后的逐项降级、同一精确WorkRevision内合法字幕/文本替代优先级及用户可见状态。仅准入A线补充B3 §11.8.4/§11.8.7与产品体验合同§8；不改API/代码/Schema/Storage/权限，W-04云端Storage撤权/缓存仍NOT_RUN/HOLD，复杂媒介DEFER。步骤1.4累计109/308；下一项WAT-021｜公开作品撤权处理。


V4.68：步骤1.4第一百零三批WAT-021｜公开作品撤权处理继承第四步第二批B和第三步生产验证HOLD，结论`HOLD_PRODUCTION_EVIDENCE_NOT_READY_NO_RETEST`。当前main已有正式撤回/指针同事务移除、WATCH周期/焦点重验、媒资请求失败关闭路径；真实生产消费者/Operator、撤回receipt、撤回后新请求拒绝及已打开页面停止消费的完整E2E证据仍缺失。只定义C线补证路径，不执行生产操作/HTTP/Runtime/DB，不运行测试，不改判PASS。步骤1.4累计110/308；下一项严格按策略总表原始行序回读。


V4.69：步骤1.4第一百零四批WAT-003｜作品详情保持`KEEP_UNVERIFIED_NO_A_B_C_ADMISSION`。第四步第五批C为第7类证据不足；B3无WAT-003能力ID级条款、Mapping关系未建立；第二步3A规定的Live正式Studio WorkRevision详情/来源证据/原件Claim回查触发条件未取得真实证据。现有基础简介和W-01一般条款不推定为覆盖；不准入A/B/C任务。步骤1.4累计111/308；下一项按策略总表原始行序为WAT-005。


V4.70：步骤1.4第一百零五批WAT-005｜沉浸式作品阅读/播放保持继承第5类工程差异分类，准入结论`HOLD_D01_SCOPE_CONFLICT_NO_B_ADMISSION`。策略行所称完整音视频播放缺口与WATCH V1.1 §9.1“不是视频播放器入口”及B3 D-01复杂视频/音频/地图/时间线DEFER冲突；现行图像/扫描页、beat旁白、导演时码和章节推进已有实现。当前不准入A/B/C，不扩展D-01；85 NOT_VERIFIED、79生产证据HOLD继续保持。步骤1.4累计112/308；下一项WAT-006｜播放控制。


V4.71：步骤1.4第一百零六批WAT-006｜播放控制继承第6类生产证据HOLD，结论`PRODUCTION_EVIDENCE_PATH_DEFINED_KEEP_HOLD`。WatchGallery播放状态为本地状态且未调用API-081；GET/POST路由存在，KAD1迁移标注DESIGN TARGET, NOT APPLIED。真实播放控制、playhead持久化/恢复、Owner/Revision隔离及撤权停止消费生产回执缺失。仅定义C线补证路径，不执行生产操作/HTTP/Runtime/DB，不运行测试，不重分类。步骤1.4累计113/308；下一项WAT-010｜阅读进度。


V4.72：步骤1.4第一百零七批WAT-010｜阅读进度继承第6类生产证据HOLD，结论`PRODUCTION_EVIDENCE_PATH_DEFINED_KEEP_HOLD`。WatchGallery章节位置仅为页面本地状态且未调用API-081；GET/POST路由存在，KAD1迁移标注DESIGN TARGET, NOT APPLIED。真实用户保存、离开、重新进入并恢复精确章节/片段/时码的生产E2E回执缺失。仅定义C线补证路径，不执行生产操作/HTTP/Runtime/DB，不运行测试，不重分类；与WAT-006共享依赖但分别验收播放控制与阅读进度。步骤1.4累计114/308；下一项WAT-011｜作品依据查看。


V4.73：步骤1.4第一百零八批WAT-011｜作品依据查看完成单项准入核验，结论`ADMIT_A_DESIGN_ONLY_LIMITED`。B3 W-01已有章节/出处/EvidenceDrawer，但公开原件、L1 ReadUnit、Claim/Evidence聚合回查及精确来源返回未形成完整合同；当前WatchGallery只展示媒资元数据和provenanceRefs字符串，原件详情未开放，公开API仅有合格作品集合读取。仅准入A线补充B3 W-01/C-04公开证据回查合同，复用现有知识真源并明确G0/G1/G5、visual_stage、L1/L2隔离、动作级权利、返回锚点和异常状态；不准入代码/API/Schema/权限/Storage/生产施工。步骤1.4累计115/308；下一项WAT-014｜收藏作品。


V4.74：步骤1.4第一百零九批WAT-014｜收藏作品保留第5类工程差异分类，结论`HOLD_C05_DEPENDENCY_DEFER_NO_B_ADMISSION`。Watch收藏按钮因C-05及H-09/H-10/H-14/H-15明确禁用；PersonalSave/BOOKMARK、PersonalCollection/CollectionItem和幂等回执代码存在，但个人对象/Grant迁移仅本地隔离环境，生产需独立专业授权。未来优先复用PersonalSave/BOOKMARK，不新增收藏表；当前不释放B线、不启用按钮、不调用API。步骤1.4累计116/308；下一项WAT-015｜稍后继续。


V4.75：步骤1.4第一百一十批WAT-015｜稍后继续保留第5类工程差异分类，结论`HOLD_C05_DEPENDENCY_DEFER_NO_B_ADMISSION`。PersonalSave/READ_LATER后端与数据已实现，Personal LiveOverview可读；缺口仅在Watch入口/目标端重验。B3 C-05及H-03—H-05/H-09/H-10/H-14/H-15仍HOLD/DEFER，不释放B线、不启用按钮、不调用API；未来复用READ_LATER，不复制WAT-010阅读进度。步骤1.4累计117/308；下一项WAT-016｜个人札记。


V4.76：步骤1.4第一百一十一批WAT-016｜个人札记保持第5类工程差异分类，结论`HOLD_C05_DEPENDENCY_DEFER_NO_B_ADMISSION`。PersonalActionNote API/数据已有，正文默认PRIVATE且Agent不得静默保存；Watch入口仍disabled，C-05及H-03—H-05/H-09/H-10/H-14/H-15未关闭，不释放B线，不扩展chapter/beat Schema。原始行序下一行WAT-020已于第一百零二批提前完成并回读，已更正其报告下一项为WAT-022，不重复执行。步骤1.4累计118/308；下一项未完成能力WAT-022。


V4.77：原始行序复核纠正。完整解析308项策略CSV（含带引号字段内换行）确认WAT-020之后为PER-004｜兴趣脉络，不存在WAT-022。WAT-020已于第一百零二批提前完成，WAT-016于第一百一十一批完成；两份报告中的下一项指针及CURRENT/PLAN已更正为PER-004。步骤1.4计数保持118/308，不重复执行WAT-020，不创建WAT-022虚构任务。


V4.78：步骤1.4第一百一十二批PER-004｜兴趣脉络准入B线本地隔离实施，结论`ADMIT_B_STC04_LOCAL_IMPLEMENTATION_ONLY`。B3 §11.7.10—§11.7.11已冻结P-03兴趣对象、模型、API、安全和本地验收合同；LiveInterestPanel仅HOLD骨架，Tag/TagAssignment不等于兴趣。P-03开发责任STC-04，MAB不接管，STC-06只做最终集成。只实施兴趣域Topic/Candidate/Relation/Events；用户确认后才形成正式兴趣；Agent候选须ACTIVE PersonalDataGrant且G2通过，否则关闭。生产Schema/RLS/GRANT/Agent Runtime不准入。步骤1.4累计119/308；下一项PER-005。


V4.79：步骤1.4第一百一十三批PER-005｜兴趣主题整理准入依赖B线，结论`ADMIT_B_DEPENDENT_ON_PER004_STC04`。B3已定义InterestTopic/Relation字段、状态、Owner约束和API；当前LiveInterestPanel仅本地视图切换/HOLD，通用Tag不是兴趣主题。必须PER-004先完成P-03兴趣服务；PER-005只复用其模型/API，提供主题查看、整理、SUPPRESSED/ARCHIVED状态迁移和关系维护，不新增表/Route。STC-04负责，MAB不接管，STC-06只集成。步骤1.4累计120/308；下一项PER-006。


V4.80：步骤1.4第一百一十四批PER-006｜候选兴趣联系准入依赖B线，结论`ADMIT_B_DEPENDENT_ON_PER004_STC04`。PER-004负责Candidate基础表/Repository/API原语；PER-006只负责候选来源生成/资格校验/候选卡片与依据呈现；PER-007负责用户决策/正式兴趣晋升，避免重复。Agent候选须ACTIVE PersonalDataGrant且G2通过，否则关闭；候选始终PENDING，不直接形成正式兴趣。STC-04负责，MAB不接管，STC-06只集成。步骤1.4累计121/308；下一项PER-007。


V4.81：步骤1.4第一百一十五批PER-007｜确认加入兴趣准入依赖B线，结论`ADMIT_B_DEPENDENT_ON_PER004_PER006_STC04`。PER-004提供Candidate基础对象/事务原语，PER-006提供候选来源/呈现，PER-007只负责用户ACCEPT/REJECT/HIDE/WITHDRAW及ACCEPT后同事务晋升正式InterestTopic。Demo确认/拒绝不计Live；Agent不得代替用户决策。STC-04负责，MAB不接管，STC-06只集成。步骤1.4累计122/308；下一项PER-009。


V4.91：步骤1.4第一百二十五批PER-001｜个人空间入口完成单项准入核验，结论`HOLD_C_PRODUCTION_EVIDENCE_NOT_VERIFIED_NO_NEW_TASK`。B3设计依据完整，当前main已有入口、登录门、PersonalSpaceWorkbench、workface adapter及Principal/个人对象读取代码链，不重复补图、不派发新的A/B任务；真实认证用户跨工作面进入、读取本人数据、返回原工作面并恢复viewKey/状态的生产E2E回执未取得，86项PASS仅限原观察范围，G229继续G_HOLD_RETAINED。报告及策略总表四个步骤1.4字段已写入；步骤1.4累计141/308，下一项按策略总表原始行序为STD-005｜项目资料抽屉。


V4.92：步骤1.4第一百二十六批STD-005｜项目资料抽屉保持第7类证据不足，结论`KEEP_UNVERIFIED_NO_NEW_TASK; HOLD_CAPABILITY_LEVEL_B3_MAPPING_AND_TRIGGER_EVIDENCE; KEEP_G229_G_HOLD`。当前抽屉、私有资产API/Repository及资产模型存在；B3-CL-STUDIO-001仅作为候选Studio级条款，不自动认定为STD-005能力级映射；生产触发条件未核实，不准入A/B/C施工，不制造生产事件。报告及策略总表四字段已写入；步骤1.4累计142/308，下一项按策略总表原始行序为STD-006｜唯一全局墨痕对话。


V4.93：步骤1.4第一百二十七批STD-006｜唯一全局墨痕对话完成单项准入核验。B3设计依据完整，当前Host UI/Adapter/Demo及Live NOT_CONNECTED状态已实现；Live Runtime事件接线尚未取得P1-02/E-04专业授权，BE仅部分实现、DATA持久化无法验证，结论`HOLD_P1_02_E04_RUNTIME_AUTHORIZATION_AND_TRIGGER_UNDETERMINED; NO_A_B_C_ADMISSION; KEEP_85_NOT_VERIFIED; KEEP_G229_G_HOLD`。不释放Runtime/持久化B线，不以即时问答API或Demo代替Live闭环。报告及策略表四字段已写入；步骤1.4累计143/308，下一项为STD-007｜研究进展与状态。


V4.94：步骤1.4第一百二十八批STD-007｜研究进展与状态保持`HOLD_CLASSIFICATION_AND_WORKSTREAM_INCONSISTENCY_NO_A_B_ADMISSION; KEEP_85_NOT_VERIFIED; KEEP_79_RELATION_HOLD`。B3/Studio规范已定义ResearchTimeline、Task/Event/Status、Checkpoint、Receipt和RecoveryPanel，不重复补图；策略表第4类/A主线与specific_execution_task“不安排A线、步骤1.3重分类候选”冲突，步骤1.4不静默改写、不释放A/B任务。85 NOT_VERIFIED、79关系生产证据HOLD保持。报告及策略表四字段已写入；步骤1.4累计144/308，下一项STD-009｜研究与作品双输出。


V4.95：步骤1.4第一百二十九批STD-009｜研究与作品双输出保持第7类证据待核实，结论`KEEP_UNVERIFIED_NO_NEW_TASK; C_LINE_TRIGGER_AND_PRODUCTION_RECEIPT_HOLD; KEEP_85_NOT_VERIFIED; KEEP_79_RELATION_HOLD`。B3/Studio/KALC已覆盖双输出对象、修订、Gate及交接设计；未发现具体工程缺陷。真实生产任务同时形成研究资产与精确WorkRevision并完成提交/发布或终态回执的链路未验证，不新增A/B任务，不制造生产事件。报告及策略表四字段已写入；步骤1.4累计145/308，下一项STD-010｜项目跨工作面交接。


V4.96：步骤1.4第一百三十批STD-010｜项目跨工作面交接保持第7类证据待核实，结论`HOLD_C_CAPABILITY_LEVEL_B3_MAPPING_AND_TRIGGER_EVIDENCE_NO_NEW_TASK; KEEP_85_NOT_VERIFIED; KEEP_G229_G_HOLD`。B3 C-04/C-06及Host/Envelope条款为相关候选来源，但STD-010能力级Mapping未建立；现有Studio Adapter V2/typed refs/ReturnAnchor存在，允许动作和任务订阅为空，Live Host未接通，真实跨面往返与目标端重核未验证。不准入A/B任务。报告及策略表四字段已写入；步骤1.4累计146/308，下一项STD-B01｜结构化委托。


V4.97：步骤1.4第一百三十一批STD-B01/B02/B03三项独立准入核验完成，累计149/308。B01准入窄范围B线结构化Brief FE/BE/DATA适配，复用既有ResearchTask与不可变research_brief，不新增表/第二引擎/自动生产派发；B02因P1-02/E-04 Runtime授权未取得保持HOLD；B03当前main已有来源候选选择UI、API及Commons/SHL私有原件获取适配器，保留既有实现，生产Migration/激活证据HOLD，不重复施工。报告及策略表三项四字段已写入；下一项STD-B04｜研究与证据形成。


V4.98：步骤1.4第一百三十二批STD-B04/B05/B06三项准入B线，并合并为共享实施包STUDIO_U0_BRIEF_PIPELINE_01，按B01→B04→B05→B06串行修改共同文件，禁止并行重复改写。B04复用tool-ledger增加用户成本/时间/范围约束输入与预检；B05复用不可变AssetRevision/CAS完成Brief修订及任务绑定；B06增加精确BriefRevision绑定的U0确认回执，确认后才启动现有研究理解。第一百三十一批B01边界已修订，排除B03来源选择、B04成本范围、B05修订及B06确认门。报告及策略表三项四字段已写入；步骤1.4累计152/308，下一项STD-R01｜研究时间线。


V4.99：步骤1.4第一百三十三批STD-R01｜既有知识检索准入窄范围B线：Studio独立只读检索入口，复用现有G5合格L5读模型及当前Owner Project G0-G4资格检索；不建第二知识库/Agent。跨Project共享L0-L4明确NOT_VERIFIED，不准入；85触发状态NOT_VERIFIED、G229保持HOLD。报告及策略表四字段已写入；步骤1.4累计153/308，下一项STD-R02｜正式知识检索与项目内知识。


V5.00：步骤1.4第一百三十四批STD-R02｜项目授权研究读取准入FE-only定点适配，复用现有Owner/Project读取API，在共享实施包STUDIO_KNOWLEDGE_SEARCH_01中展示L0-L5覆盖、资产/原件/Revision、read units、blocked refs、rights/use、截断与缺口；不新增后端/数据/权限。R01负责入口与G5/G0-G4结果，R02负责私有项目覆盖呈现，串行修改。85 NOT_VERIFIED、G229 HOLD继续。报告及策略表四字段已写入，R01边界同步修订；步骤1.4累计154/308，下一项STD-R03｜研究结果与知识边界。


V5.09：步骤1.4第一百四十三批STD-R12｜研究资产分类查看完成单项施工准入核验，累计163/308。准入B线FE-only，将现有私有GET /api/studio/assets接入Studio ProjectMaterialDrawer/AssetTypeShelf，复用既有13类资产查询、分页、Revision历史、引用及使用记录；严格区分10类通用资产与DirectorPlan、WorkRevision、MediaSelection专属真源。不新增BE/API/Repository/Schema/Migration/RLS/GRANT/Storage，不复制专属对象，不将UNASSESSED/UNKNOWN视为可复用或G5合格；E2E NOT_VERIFIED，85 NOT_VERIFIED、G229 HOLD继续。报告及策略表四字段已写入；下一项STD-R13｜研究资料与权利查看。


V5.10：步骤1.4第一百四十四批STD-R13｜研究资料与权利查看完成单项施工准入核验，累计164/308。准入B线应用层FE+BE定点整改，复用rights-actions唯一九动作/四取值、SourceVersion不可变rights_snapshot、rights_evidence及effective_rights_by_action；Studio研究材料只读链路需展示逐来源权利矩阵、证据、范围和当前有效状态。Provider hints不等于正式许可；无登记/无证据/unknown/restricted/denied均按合同显示并失败关闭。不新增Schema/Migration/RLS/GRANT，不修改Owner决定或SourceVersion快照；生产迁移应用及E2E仍未验证，85 NOT_VERIFIED、G229 HOLD继续。报告及策略表四字段已写入；下一项STD-R14｜研究缺口识别。


V5.11：步骤1.4第一百四十五批STD-R14｜研究缺口识别完成单项施工准入核验，累计165/308。准入B线FE+BE定点整改，复用public.research_tasks.checkpoint与public.research_events建立结构化缺口投影和补证/关闭/重开事件；将材料评分、研究风险护栏、来源发现、知识资格路由及任务前置缺失分别规范化，绑定精确来源/材料/主张/Revision和证据依据。不得将未确认全局来源缺口写成“无来源”，不得无证据关闭缺口；U1接受证据边界不等于关闭缺口或解除权利/Gate HOLD。不新增Gap表/Schema/Migration/独立Gate；E2E NOT_VERIFIED，85 NOT_VERIFIED、G229 HOLD继续。报告及策略表四字段已写入；下一项STD-I09｜认识方向选择。


V5.12：步骤1.4第一百四十六批STD-I09｜认识方向选择完成单项施工准入核验，累计166/308。准入B线FE+BE+DATA定点整改，保留现有A/B DirectorPlan与Project/Delegation/RootTask/研究快照绑定，补齐独立U2采纳/退回决策回执、ResearchTask/事件历史、证据边界摘要、幂等重放及刷新恢复；U2决策先持久化，再运行下游beats生成，失败不得抹除用户选择。不得把public.director_plans与studio.director_plans私有对象静默合并或双写，不新增Schema/决策引擎；E2E NOT_VERIFIED，85 NOT_VERIFIED、G229 HOLD继续。报告及策略表四字段已写入；下一项STD-C06｜素材选择与权利约束。


V5.13：步骤1.4第一百四十七批STD-C06｜素材选择与权利约束完成单项施工准入核验，累计167/308。准入B线FE/BE/DATA定点整改，保留候选只读预览和服务端HOLD；正式选择必须绑定M5精确WorkRevision、studio.asset_revisions媒体AssetRevision、Source/SourceVersion及逐动作rights_by_action，通过当前权限、G5、CAS和幂等校验后才创建不可变media_selection Revision并绑定新WorkRevision。不得以public.assets自由文本许可、旧publication版本链或Provider提示绕过权利判定；不新增Schema/Media库。E2E NOT_VERIFIED，85 NOT_VERIFIED、G229 HOLD继续。报告及策略表四字段已写入；下一项STD-C09｜修改差异呈现。


V5.14：步骤1.4第一百四十八批STD-C09｜修改差异呈现完成单项施工准入核验，累计168/308。准入A线补充Revision语义Diff与影响范围契约，B线接通M5 WorkRevision历史、结构化差异及fork恢复；修正GET/POST字段契约，恢复通过精确source_revision_id创建新Revision并执行CAS/幂等及依赖重验。Live H-08继续HOLD，Demo不作为Live验收；不新增Diff/Restore表或第二Revision服务。E2E NOT_VERIFIED，85 NOT_VERIFIED、G229 HOLD继续。报告及策略表四字段已写入；下一项STD-C13｜历史版本恢复。


V5.15：步骤1.4第一百四十九批STD-C13｜历史版本恢复完成单项施工准入核验，累计169/308。原策略继承结论因新证据定点重开：fork/restore单元测试和Route落在publication.work_revisions；M5私有studio.work_revisions仅有persist_private_work_revision/CAS/幂等，没有私有历史恢复函数或restore_from关系。准入B线复用私有表/持久化函数补齐精确历史fork、restore来源回执、CAS/幂等及G5/权利/依赖重验；不重复B3设计、不新增恢复系统/Schema。Live H-08继续HOLD，E2E NOT_VERIFIED；85 NOT_VERIFIED、G229 HOLD继续。报告及策略表四字段已写入；下一项STD-D08｜交付后继续研究。


V5.16：步骤1.4第一百五十批STD-D08｜交付后继续研究完成单项施工准入核验，累计170/308。准入A线补充精确WorkRevision→同Project新ResearchTask的续研上下文契约，B线复用research_tasks/checkpoint、research_events与studio.asset_revisions；绑定原交付版本、来源/权利、研究快照及未解决缺口，旧WorkRevision/PublishedPointer保持不变。区分续研新任务、恢复旧HOLD任务和Watch继续观看；不新增Schema/Project/Task系统。E2E NOT_VERIFIED，85 NOT_VERIFIED、G229 HOLD继续。报告及策略表四字段已写入；下一项STD-R15｜研究暂停、继续和补证。


V5.17：步骤1.4第一百五十一批STD-R15｜研究暂停、继续和补证完成单项施工准入核验，累计171/308。准入B线FE/BE/DATA定点整改，保留现有ResearchTask/HOLD/Checkpoint/ResearchEvent/预算回执核对/CAS续跑；区分用户暂停/停止与系统HOLD，补证通过不可变AssetRevision关联原task和来源版本，重验旧结论并展示前后差异。不新增任务系统/状态列/Schema；执行不确定和Receipt不确定必须先对账。E2E NOT_VERIFIED，85 NOT_VERIFIED、G229 HOLD继续。报告及策略表四字段已写入；下一项STD-R16｜研究成果保存。


V5.18：步骤1.4第一百五十二批STD-R16｜研究成果保存完成单项施工准入核验，累计172/308。准入B线FE/BE/DATA定点整改，保留research_brief输入、ResearchTask Checkpoint/ResearchEvent过程回执和13类不可变资产Repository；Creator主动保存时以现有research_collection AssetRevision归档结果，子对象继续使用humanistic_insight/evidence_note等typed assets；接通资产抽屉和DirectorPlan/WorkRevision精确引用。不新增research_result类型或第二资产库。E2E NOT_VERIFIED，85 NOT_VERIFIED、G229 HOLD继续。报告及策略表四字段已写入；下一项ADM-007｜作品版本比较。


V5.19：步骤1.4第一百五十三批ADM-007｜作品版本比较完成单项施工准入核验，累计173/308。准入B线FE/BE定点整改，Admin治理工作面增加同一Work下两个精确publication Revision选择和结构化差异服务；复用publication.work_revisions，不新建版本库。Studio正文diff不能替代Admin治理比较；SubmissionSnapshot/治理时间线仅按精确真源展示，缺失保持NOT_CONNECTED。E2E NOT_VERIFIED，G229 HOLD继续。报告及策略表四字段已写入；下一项ADM-013｜知识资产检索。


V5.20：步骤1.4第一百五十四批ADM-013｜知识资产检索完成单项施工准入核验，累计174/308。维持第7类证据不足待核实，不准入A/B/C；现有类型/关键词/状态基础检索不等于来源、对象关系、权利动作等跨域复合检索。未建立能力级B3稳定条款及Mapping关系，不据主题相似推定设计缺项或工程缺陷。保持85 NOT_VERIFIED、G229 G_HOLD_RETAINED及E00关系待核实。报告及策略表四字段已写入；下一项ADM-014｜知识来源追溯。


V5.21：步骤1.4第一百五十五批ADM-014/015/016/017四项同域能力完成独立施工准入核验，累计178/308。四项均保持第7类证据不足待核实，不准入A/B/C；共享Admin知识资产Inspector/治理工作面和M5来源、证据、关系、权利、依赖真源只作为共同核验输入，各项独立判断。B3 V1.42及Admin屏幕级施工补充有上位工作区/状态要求，但未建立四项能力ID级稳定条款和Mapping关系，不按主题相似推定设计缺项、工程缺陷或无依赖。85 NOT_VERIFIED、G229 G_HOLD_RETAINED、E00待核实继续。四项策略登记和批次报告已写入；下一项按原始行序ADM-019｜用户详情。


V5.22：步骤1.4第一百五十六批ADM-019/ADM-020完成双项独立准入核验，累计180/308。ADM-019按完整设计依据准入B线只读用户详情投影，复用Principal/Account/Session/Membership/Grant/Invite/Request/Event真源，不新建身份副本；ADM-020因ProductLevel语义已有但申请状态机/权责矩阵/审计合同部分缺失，仅准入A线设计补充，未完成补充及独立复核前不准入B线。历史策略总表21条步骤1.4记录的列错位/缺失hold字段按对应批次报告修复，所有308条数据行统一39列；原历史准入状态、范围和限制不变。下一项按原始行序ADM-024｜质控规则管理。


V5.23：步骤1.4第一百五十七批ADM-024/025/027/028四项Admin治理能力完成独立准入核验，累计184/308。ADM-024仅部分准入既有CheckRun/QualityReport只读详情，独立Finding对象及人工处置/复核持久化保持HOLD；ADM-025因能力级B3条款/Mapping未建立，保持第7类待核实；ADM-027仅部分准入只读诊断与允许的下一步指引，不建设自动恢复服务/Runner；ADM-028准入FE/BE确认对话框与影响预览，复用expectedVersion、幂等和既有治理动作/源服务，不新增确认/预览Schema。四项分别保留自己的证据、边界和验收条件。下一项按原始行序ADM-004。


V5.24：步骤1.4第一百五十八批ADM-004/005/006/008四项作品治理能力完成独立准入核验，累计188/308。ADM-004因OwnerReleaseConfirmation独立记录/服务未证实，不把EditorialDecision、G5或治理动作账本冒充Owner责任确认，保持专项HOLD；ADM-005仅准入A线补齐作品列表合同，B线待补充及独立复核；ADM-006准入B线将已存在的formalDecide接入精确Revision审核路由，审核与发布分离；ADM-008现有发布/撤回链保持，生产真实E2E继续HOLD，不新增施工。下一项按原始行序ADM-009。


V5.25：步骤1.4第一百五十九批ADM-009/011/012三项Admin内容与知识资产浏览能力完成独立准入核验，累计191/308。ADM-009公开目录管理与ADM-011知识资产列表保留现有FE/BE/DATA实现，生产真实E2E仍HOLD，不重复施工；ADM-012知识资产详情因聚合字段/关系边界/交互合同部分覆盖，仅准入A线设计补充，B线待独立复核。详情页必须链接ADM-014—017专属能力，不复制来源追溯、关系图、权利矩阵或影响分析。下一项按原始行序ADM-018。


V5.26：步骤1.4第一百六十批ADM-018/ADM-021两项身份与权限治理能力完成准入核验，累计193/308。两项均保持第6类生产证据HOLD，当前第三步AUDIT_COMPLETE_WITH_HOLDS不能替代能力级生产PASS；不准入A/B，不新增代码/Schema/Migration任务。需取得真实生产Principal/Account/Session/角色/Grant/成员关系/撤权请求及持久化前后状态和业务Receipt后再复核。下一项按原始行序ADM-026。


V5.27：步骤1.4第一百六十一批ADM-026/ADM-029两项Admin运营可观测与治理队列能力完成独立准入核验，累计195/308。ADM-026准入基于现有production_runs/迁移账本/探针的只读异常诊断投影，未接入服务不得虚报健康；ADM-029准入四类治理队列基于既有源表的投影与动作路由，不新增Queue/Runner/第五队列，Agent task-bound事件账本与持久化保持HOLD。下一项按原始行序ADM-030。


V5.28：步骤1.4第一百六十二批ADM-030/ADM-031两项身份与责任分离能力完成独立准入核验，累计197/308。ADM-030保持第6类真实生产证据HOLD；ADM-031部分准入B线，接通现有K3 sign_gate_candidate/revoke_gate_qualification服务/API，严格使用Principal与有效gate_reviewer_binding，不能误用作品EditorialDecision/formalDecide；不新增Gate表/引擎、不发放或激活Gate service credential。历史109条independent_gate身份异常不回填，须先核实Principal/Account及Owner授权。OwnerReleaseConfirmation继续独立于ReviewerDecision和G0-G5 Gate。下一项按原始行序ADM-001。


V5.29：步骤1.4第一百六十三批ADM-001/002/003三项Admin治理概览、待治理队列与任务轨迹能力完成独立准入核验，累计200/308。三项共用AdminWorkbench、admin-overview、admin-governance-tasks、GovernanceLedger/RecordsIndex及治理动作API。准入范围仅为复用既有真源的概览/队列/事件轨迹整合；ADM-001复用ADM-026运行诊断与ADM-029队列投影，ADM-002复用四类队列及现有动作服务，ADM-003只读聚合既有审计/运行/失效/治理事件。不得重复建设运行源、队列源、第五队列或Agent task-bound事件账本。下一项按原始行序ADM-010。


V5.30：步骤1.4第一百六十四批ADM-010/022/023/032四项Admin知识/Owner/质量/风险能力完成独立准入核验，累计204/308。ADM-010知识资产治理入口与ADM-023质量治理规则现有FE/BE/DATA实现保留，不重复施工，E2E仍NOT_VERIFIED；ADM-022准入Owner决策表单和源服务写回，但必须使用经验证的OwnerReview真源/版本/Receipt，GovernanceAction仅为审计记录；ADM-032准入只读风险详情及现有责任源路由，不新建RiskCase/Appeal Schema、不自动解阻。OwnerReleaseConfirmation继续与一般OwnerDecision分离。下一项按原始行序MOH-001。


V5.31：完成步骤1.4历史证据修复与39项断档追溯。恢复第三十三至第四十一批9份原始报告；补齐STD-B01—STD-B06六项报告定位，CSV仅改变六个locator单元格。39项断档均有前序核验成果但无正式步骤1.4报告/四字段登记，按B类处理；策略表原始行序首个未完成项为WAT-008（第105行），MOH-001位于第245行，须先按原序处理此前39项。步骤1.4累计完成数保持204/308，不执行本轮准入施工，不改变原施工步骤、308项母集或原始顺序。
