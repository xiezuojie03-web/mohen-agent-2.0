# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第二百零四批AST-006—AST-008三项研究资产准入核验报告

- 日期：2026-12-18（UTC+8）；仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 执行依据：PLAN V5.75 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 起始main HEAD：`3c242979eff5f6aa0a175dbdf5ecb36b31ebf286`；策略总表原始行279—281；同域三项分别独立判断。
- 批次结论：三项均为第5类“工程实现缺陷，但设计依据完整”，分别准入B线FE/BE/DATA定点整改要求；均不授权代码、Schema或Production实施。

## 一、共享证据与读取复用

- B3 V1.42当前Blob SHA：`7a82f6410396a44193484311eafc095c3b4c95ee`；§3.3 S-03保留唯一D00—D05/L0—L5/G0—G5生产链、13类资产、来源/版本/定位/权利/用途/使用史和不可变修订；只允许最小ADAPT，不重建链。
- KALC当前Blob SHA：`ea96bd0c5519e2f2dd0470f67daf841489ea44d7`；§10/§16明确relation_hypothesis、humanistic_insight、research_collection三类资产的不同语义和守卫。
- ProjectNotebook Blob SHA：`b3c4b3b30293cf81ecb64b5ec0c8d98ca9538e04`；assets API Route Blob SHA：`3e2720d3648262b4fb322f1cfd5ffd7c409220b8`；Studio Asset Repository Blob SHA：`ba22cff59f0da30ebebe5cf904586230bcbdc65b`。三份源码在本批起始HEAD均未变化，按协议复用同一精确范围，不重复全文读取。
- 步骤1.2第十一批代码路径报告Blob SHA：`05e7d784c650aeca27c2ba3a9b53d9c25335a199`，L19—L21及L33—L34、L56分别定位AST-006/007/008。
- I-3能力级B3反向审查矩阵Blob SHA：`b4d6bc5a50e94f3507e6c9508e3e4650b196be44`，CSV原始行9—11分别判定三项设计依据完整。第二步工程审计矩阵V5.04#L321—L323提供FE/BE/DATA/E2E差异。
- **承接矩阵时点差异：** 统一承接矩阵V0.3原始行279—281仍保留“第四步能力级B3结论未接收/待核实”的前置状态字段；该字段与随后完成的第四步I-3逐项矩阵行9—11及当前308项策略总表第5类/设计完整结论不一致。本批按较新的I-3能力级审查成果及当前策略总表执行，不把旧字段当作反证，也不擅自改写上游承接矩阵；该镜像差异留待其权威维护任务处理。三项E00仍待核实，不推定无依赖。

## 二、AST-006｜关系假设资产

**设计依据：** KALC §10/§16定义主客体、谓词/方向、时间、证据/反证，未通过G3不得事实化；B3 V1.42 §3.3 S-03保留资产唯一链。I-3矩阵CSV行9判定设计依据完整。

**当前工程事实：**
- FE：ProjectNotebook只有通用标题/正文和关系假说类型，无主体/客体typed refs、谓词/方向、时空限定、认识状态、支持/反证引用控件。
- BE：Repository将relation_hypothesis映射为hypothesis，通用typed refs可解析且强制来源引用；无专用关系假设字段验证、端点对象/Revision、谓词方向及冲突/反证校验服务。
- DATA：Studio通用asset Revision与world relation/claim revision、relation-edge-evidence分别存在；未形成Studio关系假设Revision—两端对象Revision—关系主张Revision—证据边的强类型关联。
- E2E：未取得真实关系假设创建、两端精确对象绑定、反证修订和回读执行回执。

**准入范围：** `PARTIAL_ADMIT_B_TARGETED_FE_BE_DATA_RELATION_HYPOTHESIS_REMEDIATION_REQUIREMENTS_ONLY`。
1. FE结构化编辑/回读主体、客体、谓词、方向、时间/空间范围、假设状态、支持/反证/语境化证据和不确定性。
2. BE校验端点类型与精确Revision、谓词/方向、项目作用域、来源/依赖、冲突与反证并存、CAS/幂等；保持hypothesis身份。
3. DATA明确与既有world relation/claim revision、两端对象版本、relation-edge-evidence及冲突状态的typed映射和反向追溯。
4. 不新建第二关系图，不自动创建正式关系边；任何候选不得绕过独立G3事实化。

## 三、AST-007｜人文洞察资产

**设计依据：** KALC §10/§16定义L4比较口径、当下连接、反观点/竞争解释，编辑选择不等于G4；MoHen_Data_Production_Protocol §6.3/§11.6定义human_question、interpretive_statement、understanding_delta、upstream_L3_refs、support/counterevidence、competing_interpretations、scope/limits及A12当下线索。I-3矩阵CSV行10判定设计依据完整。

**当前工程事实：**
- FE：Notebook可保存自由文本humanistic_insight，但没有L4发现类型、解释/理解增量、反证/竞争解释、当下联系、认识状态和来源结构化编辑。
- BE：Repository将humanistic_insight映射editorial，允许source_refs为空；支持通用Revision/refs，但未见专用L4校验和Notebook insight Revision到D04 finding Revision的统一typed binding。不得误报为来源缺失必然触发STUDIO_SOURCE_REFERENCE_REQUIRED。
- DATA：studio.asset_revisions与meaning.findings/claim_revisions、G4资格对象分别存在，尚未形成Notebook insight asset→D04 finding Revision→G4资格的强类型回链。
- D04 N01—N06候选推理作业未实现；专用ProductionDiscovery的story seed/openQuestions不等于正式L4 finding。
- E2E：未取得洞察资产与D04 finding/证据/反证/当下联系绑定、修订和回读执行回执。

**准入范围：** `PARTIAL_ADMIT_B_TARGETED_FE_BE_DATA_HUMANISTIC_INSIGHT_REMEDIATION_REQUIREMENTS_ONLY`。
1. FE结构化表达L4最小字段、比较口径、当下连接、反观点和精确上游L3引用。
2. BE校验L3/G3输入、精确Revision、用途范围与依赖快照；保存为editorial候选并建立显式D04 finding Revision链接。
3. DATA分别保留Studio insight Revision、meaning.findings/L4 Revision与G4资格对象，支持双向版本/来源/依赖追溯。
4. 不将自由文本洞察/story seed自动升级为正式finding或G4；本项不启用N01—N06。

## 四、AST-008｜研究集合资产

**设计依据：** KALC §10/§16定义research_collection为带版本的跨L引用索引，不复制子项、不批量晋级资格，逐项验权和失效。DATA_CONTRACT §1/§2/§6定义L对象、artifact_ref type/id/revision、dependency_snapshot及物理绑定责任。I-3矩阵CSV行11判定设计依据完整。

**当前工程事实：**
- FE：Notebook只有标题/正文类型入口，无项目资料/笔记/证据/洞察/作品成员选择、添加/移除/排序、版本/来源状态及集合快照回读。
- BE：Repository支持通用dependency_refs与引用解析、Revision；Notebook POST不发送dependency_refs；未见集合专用成员管理API、精确版本锁定/刷新或复用服务。
- DATA：studio.asset_revisions可存research_collection与dependency_refs，但未见规范化成员/集合快照模型；不能把通用JSON文本等同可操作集合。
- E2E：未取得成员增删/排序、精确Revision锁定、跨项目拒绝与集合回读执行回执。

**准入范围：** `PARTIAL_ADMIT_B_TARGETED_FE_BE_DATA_RESEARCH_COLLECTION_REMEDIATION_REQUIREMENTS_ONLY`。
1. FE提供同一Project内成员选择、添加/移除/排序、成员类型/精确Revision/来源摘要/可用状态及集合Revision回读。
2. BE以typed refs精确锁定对象Revision，校验项目/Owner、依赖闭包、逐项权利/用途/资格和失效状态；无效引用或撤权时标记STALE/UNKNOWN_DEPENDENCY或阻断复用。
3. DATA将成员引用和顺序纳入不可变research_collection Revision快照；优先复用KALC dependency_refs/StudioAssetRevision。
4. 不复制子项内容、不批量继承子项G资格、不新建第二资产库；若通用payload/refs不能承载所需快照，先提交最小物理差异由Persistence Owner另行授权，不在本批授权Schema。

## 五、共同限制与验收

- 三项均继承G229=`G_HOLD_RETAINED`/`KEEP_G_HOLD_NO_RELEASE`、A_G=G、11领域E00、E2E=`NOT_VERIFIED`；不要求单独第三步能力级Production验证不等于Production PASS。
- I-3内部第二轮复核已完成，但正式独立Reviewer签署PENDING、Owner阶段验收PENDING；不得将内部复核冒充外部/正式独立签署。
- 实际施工后，AST-006须验证精确端点/Revision、谓词方向、支持/反证、G3不越级及关系Revision追溯；AST-007须验证L3/G3输入、L4候选结构、当下连接/竞争解释、D04 Revision和G4资格分离；AST-008须验证集合成员精确Revision、顺序快照、依赖失效、逐项权利及跨项目隔离。
- 本批不授权代码/API/Schema/Migration/DB/RLS/GRANT/Storage/Runtime/生产数据/Provider/费用/部署操作；不运行测试/E2E，不读取或写入生产数据库，不调用Provider。

## 六、策略表与状态同步

- 逐项写入AST-006、AST-007、AST-008各自当前B3定位、V1.42版本及四个步骤1.4字段；保留三项原第5类分类、FE/BE/DATA“部分实现”、E2E“无法验证”、第三步状态及G229。
- 本批后正式累计280/308；策略表28项四字段全空，从AST-010（原始行282）及之后开始；部分写入行0。
- 下一项严格按策略总表原始行序为AST-010（原始行282）。
- 原子写入本报告、策略总表、progress、CURRENT、PLAN V5.76、AUTHORITY_INDEX；提交SHA由Git历史核验，不在本报告自引用。
