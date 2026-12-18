# MAB第五步第一阶段步骤1.4｜第六十三批 DLG-007 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0
- 分支：main
- 起始HEAD：218458b22b6dba8ca3143382a5ab1ba37372e78e
- 执行依据：PLAN V4.26 §4.2；TASK_EXECUTION_PROTOCOL V0.5
- 能力：DLG-007｜阶段责任与交接
- 批次类型：单项独立核验（A线设计依据补充；跨D00—D05）
- 步骤1.4计数：69/308 → 70/308
- 策略总表原始行序下一项：DLG-008（以策略表原始顺序为准）

## 1. 核验结论

**PARTIAL_ADMIT_A_DLG007_STAGE_RESPONSIBILITY_HANDOFF_CONTRACT_MAPPING_ONLY**

DLG-007保留第四步既定第4类“设计依据部分覆盖”。准入A线在唯一D00—D05链内，逐阶段补齐责任岗位/权责/账户、输入/输出TypedRef、状态与资格分离、事件/Receipt/Checkpoint、交接条件、失败归属/回退/恢复、终态及审计映射。

本项不是建立第二套工作流、任务引擎、审批系统或Receipt表。B3 §9 S-03已确定唯一D00—D05/L0—L5/G0—G5链；§13.6.1已要求Host复用ResearchTask/Event/Delegation/ExecutionReceipt/Checkpoint。现有Owner决策MAB-OWNER-PD-20261216-01已批准Position—Authority—Account分离、账户可兼任岗位和同账户普通审批去重。本项缺口是把这些已批准规则与既有阶段合同组合成DLG-007可逐项验收的阶段责任/交接矩阵。

**不准入：** B线代码/API/Schema/Migration/RLS/GRANT/Storage变更；生产Runtime、真实任务执行、Provider、费用、部署或生产数据操作。第三步对本项的86项能力级状态保持NOT_VERIFIED；79项关系经第四步反向审查确认只代表设计依赖关系，不等于Production PASS。真实Host Live与完整D00—D05阶段E2E继续HOLD/NOT_VERIFIED。

## 2. 本项来源与Owner决策

- 唯一策略总表：tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv，Blob be58d4684fc1c47fa74646d711498e552082a992；DLG-007原始行序及四个步骤1.4字段此前为空。
- 第四步第五批C分类：tasks/results/MAB/MAB_第四步全平台补充_第五批C_联合能力映射与B3七类分类_20261215_V1.0.md，Blob d8c323319925dca6554a87a22e3d4657b68a6186，#L119；维持第4类设计依据部分覆盖。
- DLG/KNO跨阶段关系：tasks/results/MAB/MAB_第四步全平台补充_第三批B_领域09_DLG与KNO跨阶段关联审查_20261214_V1.0.md，Blob 4fa46acb2bf511ec95ec38b119eeb4f0c1d4e94d；DLG-007是跨阶段责任与交接能力，不替代DLG-001—006阶段能力，也不合并KNO编号。
- Owner正式决策：tasks/results/MAB/MAB_Owner专项产品决策与岗位权责账户治理机制裁决_20261216_V0.1.md，Blob 6f556dd6dba9ce815373b47a8d5ec3e0b48ca25b，§3—§5及§7；决策ID MAB-OWNER-PD-20261216-01。
- KAD2唯一混合任务委托/执行/回流合同：tasks/implementation/MAB/inputs/mab-package-20261102/evidence_only/KAD2_混合任务委托、执行、成果回流与Studio全链合同_现行.md，Blob 0a50063e00f94b37e3ab3045cfab3b0e89add005。

## 3. 当前有效设计依据

- 唯一B3 V1.42：tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md，Blob 7a82f6410396a44193484311eafc095c3b4c95ee；重点§9 S-03、§13.6.1、§13.7—§13.9。
- M5 D/L/G唯一链合同及六Stage Registry：specs/data-production/production-registry.json，Blob eca1c511148a8bfbb5787c727e8b515a4c8cabf6。
- 阶段顺序/层/门/输出与handoff校验：pipelines/data-production/orchestrator/contracts.mjs，Blob c57fea72897044d97fdcde8ca89030d315bf3e76。
- MAB正式执行协议：tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md，Blob de0c191c44877294e09977efef06fb0512f97a41。

## 4. 现有工程事实与缺口

### 4.1 已有唯一链与既有对象

当前production-registry定义且registry.mjs强制校验恰好六个Stage Owner，D00—D05唯一且不重复；各Stage只写自己的L层并对应独立Gate：

| 阶段 | 层 | 独立Gate | 当前Registry输入 | 输出 | 资格写入Owner |
|---|---|---|---|---|---|
| D00 来源接收 | L0 | G0 | research_intent、scope | source_asset | independent-G0 |
| D01 载体读取 | L1 | G1 | typed_artifact_refs、current_qualification_refs、dependency_snapshot、purpose、consumer | reading_unit | independent-G1 |
| D02 材料理解 | L2 | G2 | typed_artifact_refs、current_qualification_refs、dependency_snapshot、purpose、consumer | material_observation | independent-G2 |
| D03 历史世界建构 | L3 | G3 | typed_artifact_refs、current_qualification_refs、dependency_snapshot、purpose、consumer | world_claim_revision | independent-G3 |
| D04 人文发现 | L4 | G4 | typed_artifact_refs、current_qualification_refs、dependency_snapshot、purpose、consumer | humanistic_finding_revision | independent-G4 |
| D05 可信发布/Read Model | L5 | G5 | typed_artifact_refs、current_qualification_refs、dependency_snapshot、purpose、consumer | world_projections、agent_contexts、story_seeds、discovery_paths、map/timeline projections、evidence_pointers | independent-G5 |

### 4.2 当前代码与数据证据

- pipelines/data-production/orchestrator/contracts.mjs，Blob c57fea72897044d97fdcde8ca89030d315bf3e76：固定D00→D01→D02→D03→D04→D05；每阶段绑定唯一Layer/Gate/Input/Output；assertHandoff只接受既有资格语义，PASS必须携带合同输出，HOLD必须给missing_requirement，REJECT必须给reason_code。
- pipelines/data-production/orchestrator/registry.mjs，Blob 89cf8b7bffbcf0517ee21e47b961df96b3fc3030：校验六个Stage Owner、阶段不重复、顺序完整及Layer/Gate/write_scope一致。
- pipelines/data-production/orchestrator/orchestrator.mjs，Blob f8b1edd9738d368ec30b898e2055bfc4a44b5119：Stage结果逐步追加；每阶段需独立资格验证；非PASS即停止后续阶段；只有声明的合同输出成为下一阶段输入；私有路径缺少typed next-stage request时显式HOLD，不推测交接。
- pipelines/data-production/orchestrator/run-persistence.mjs，Blob 7dc6850e2568f446e43af40be55cf70bf690f729：持久化当前Stage与终态摘要（stage/gate/disposition/独立Gate audit/reason）；当前并非完整规范化跨阶段Receipt关系表。
- apps/web/lib/studio-research.ts，Blob f0cdf9f3537be2b035af1b469ffbae58a1333a29：ResearchTask绑定Project与幂等请求；ResearchEvent以task_id/stage/event/payload追加；Checkpoint保存研究状态、预算、缺项及Studio上下文。
- packages/data-access/src/studio-delegation-repository.mjs，Blob bfeaf023a66b5cd8fa7a75ed4aaffdef371f4671：Delegation绑定Project/Root/Subtask/Executor/Provider/权限/预算/幂等键；ExecutionReceipt以request_hash/result_hash、attempt_no、候选引用及成本置信度留痕，重放与冲突检查存在。
- pipelines/data-production/orchestrator/cloud-production-runtime.mjs，Blob 4be7ed7554c4ce84230692678531de1cdc2b6d9f：是既有CLI的请求生命周期适配，不是第二Runner/队列；Production Registry当前ACTIVE_AUTHORIZED仅为M5 isolated local activation，生产部署并未授权。

### 4.3 尚未闭合的能力级缺口

1. 六阶段Registry已有Stage Owner、输入/输出、Layer、Gate和写入范围，但没有在DLG-007能力层形成一张统一的逐阶段责任矩阵，明确岗位、权责、实际账户、Agent/外部执行主体及独立Reviewer之间的责任关系。
2. ResearchEvent、ExecutionReceipt、production_runs.stage_results/terminal摘要和Checkpoint分别存在；但StageReceipt作为语义结果包与这些既有真源之间的逐阶段引用关系、必填审计字段和用户可见状态映射尚未统一说明。不得因此新增第二Receipt表。
3. 阶段状态、Run状态、Gate资格、任务状态、审批状态是不同状态轴。现有合同有部分约束，但缺少DLG-007逐阶段的统一解释和交接状态推导规则。
4. D00—D05各阶段输入/输出TypedRef、交接前置条件、责任归属、失败责任域、回退目的阶段、Checkpoint恢复和终态判定尚未逐项映射。
5. Owner已批准的Position—Authority—Account分离与同账户普通审批去重尚未转译到适用审批字段/审计；不能将其误用为合并G0—G5独立Reviewer、Owner最终治理批准或法定双人控制。

## 5. DLG-007逐阶段责任与交接矩阵（A线设计增量）

以下为现有合同的语义映射，不是新增角色硬编码、物理Schema或第二套工作流。Stage Owner/Producer只负责本Stage候选及L层；Gate Reviewer独立签发资格；Host/Agent只作受控编排和状态投影。

| 阶段 | 输入与前置资格 | 责任岗位/主体 | 本Stage输出与责任边界 | 交接条件 |
|---|---|---|---|---|
| D00/L0/G0 | RootTask、Project、research_intent、scope、来源候选、原件/版本/权利、当前请求动作及必要方法预选 | D00 Stage Owner/Producer负责来源身份/取得候选；Creator确认研究意图/价值与必要的特殊外发；Agent可检索/规划但不能伪造来源；独立G0 Reviewer签资格 | source_asset及来源身份、版本、原件、权利/用途、取得与不确定性回执；不把目录/节录/URL/hash当全文原件 | 当前G0 PASS绑定精确source/version/input/output、用途/范围/consumer、权利和依赖；输出typed source refs后方可进入D01 |
| D01/L1/G1 | 精确source/version/raw item/private original、当前G0 PASS、方法计划/版本、purpose/consumer/allowed extent及依赖快照 | D01 Stage Owner/Producer负责技术读取候选；专业方法/Adapter受控执行；独立G1 Reviewer审读取定位、完整性/准确性及有界用途 | ReadRun/ReadUnit及原件页/区域/字节/时码定位、方法/工具版本、质量/未读范围与限制；不解释历史事实 | 当前G1 PASS绑定同一ReadUnit revision、input/output digest、method/version、purpose/extent；仅传递获准ReadUnit refs给D02 |
| D02/L2/G2 | 当前G0/G1快照、ReadRun/ReadUnit、精确来源版本/定位、H分类字典/方法版本、purpose/scope/依赖 | D02 Stage Owner/Producer负责专业材料观察和证据候选；Agent/外部AI只能在授权动作内协助；独立G2 Reviewer签材料观察质量 | L2 ReadingUnit、MaterialEvidence revision、L1有序链接、话语声音/陈述性质/时间层次/来源依赖/不确定性；不得产出D03历史事实 | 当前G2 PASS绑定精确Evidence revision、input fingerprint、用途/范围、G0/G1依赖及manifest；才可向D03交付受限材料主张 |
| D03/L3/G3 | 当前G2 PASS的MaterialEvidence及精确版本、L2阅读单元/来源锚点/依赖、用途/范围 | D03 Stage Owner/Producer负责实体/事件/时空/关系候选与世界对象修订；独立G3 Reviewer审身份、时空、来源独立性及关系证据 | WorldClaim/对象Revision及ClaimEvidence/依赖关系；不覆盖L2原文观察，不由Producer自签G3 | 当前G3 PASS绑定精确WorldClaim revision、证据/依赖快照、purpose/scope；才可向D04传递有界世界对象引用 |
| D04/L4/G4 | 当前G3 PASS的世界对象/关系修订、证据依赖、指定人文发现purpose code与scope | D04 Stage Owner/Producer负责解释/发现候选；Owner/Creator按产品政策确认价值性选择，不代签G4；独立G4 Reviewer签解释质量/用途边界 | HumanisticFinding revision及解释范围、反例/限制、来源/对象依赖；不得改写L3正式世界对象或冒充用户已确认作品 | 当前G4 PASS绑定Finding revision、G3依赖、purpose/scope及限制；才可交D05生成受控Read Model候选 |
| D05/L5/G5 | 当前G4 PASS的Finding refs、精确依赖闭包、消费者/用途、发布/可见范围与失效状态 | D05 Stage Owner/Producer负责Read Model投影与消费者分面；独立G5 Reviewer签发运行/消费资格；发布运营/Owner治理批准按独立事项执行 | World projections、Agent contexts、story seeds、discovery paths、map/timeline projections、evidence pointers；不反向改写L0—L4，不将投影当新事实源 | 当前G5 PASS绑定精确投影revision、consumer/purpose/scope及依赖；消费者按G5重新核验，撤权/上游失效定向阻断 |

## 6. 状态、Receipt、审批与恢复规则

### 6.1 必须分离的状态轴

- **Run状态：** RUNNING及真实终态（由ProductionRun/Runner持久化）；它描述一次运行是否结束，不代表Gate通过。
- **Stage候选/结果：** 由Stage结果、候选引用及本Stage输出表达；候选默认UNASSESSED，必须与Gate裁决分离。
- **Gate资格：** G0—G5分别由独立Reviewer形成PASS/HOLD/REJECT/REVOKED；仅当前PASS且绑定精确版本/指纹/用途/范围时有效。
- **ResearchTask状态：** 描述Studio研究委托和Checkpoint，不得用task done代替D00—D05全链完成。
- **审批状态：** 普通岗位审批、Owner治理决策、Editorial发布审批和独立专业Gate是不同控制；不能合并成一个approved字段。
- **交接状态：** 不新增独立枚举；从上游Gate当前资格、typed output refs、依赖快照和下一Stage请求完整性推导。任一不满足即不允许交接。

### 6.2 StageReceipt与既有真源的关系

- StageReceipt是每个Stage结果的语义回执包，不另建独立Receipt表；其内容由ProductionRun/Stage result、ResearchEvent（适用时）、真实ExecutionReceipt（发生委托执行时）、GateAudit及Checkpoint refs共同支撑。
- ExecutionReceipt证明一次受控委托/执行尝试及其request/result hash、候选引用、成本置信度和错误；不能替代StageReceipt的Stage输入/输出/资格，也不能代替G0—G5。
- ResearchEvent记录ResearchTask业务事件；不是Provider执行回执或Gate资格。
- Checkpoint记录可恢复位置和依赖快照；不是Stage PASS。
- TaskReceipt是Host根据真实ResearchTask/ProductionRun/Gate/Event/Receipt/Checkpoint合成的前端投影；不得自行生成TaskID或凭本地状态显示COMPLETED。

### 6.3 统一StageReceipt最小语义字段

StageReceipt逻辑包应至少可追溯：root_task_id、research_task_id（适用时）、production_run_id、stage/job_id、stage_attempt、project_id、stage_owner/producer主体、actor_account/principal、position_ref、authority_ref/revision、delegation_ref（适用时）、input_typed_refs及fingerprint、output_typed_refs及revision、dependency_snapshot、stage disposition、gate_code/current gate audit ref、execution_receipt_refs（适用时）、research_event_refs、checkpoint_ref、idempotency_key、started/finished时间、reason/missing_requirement及下一允许动作。

以上为语义字段，不声称当前每项均有独立物理列。优先复用现有对象和审计字段；真实物理映射必须在Schema阶段对照当前Catalog，不在本批授权新增列或表。

### 6.4 Position—Authority—Account审批与审计

- Position定义职责位置；Authority定义资源范围内可执行/审核/批准/撤销的权责及版本/有效期；Account绑定真实主体并承载实际操作人。ProductLevel、Project Membership、Position、Authority、Account不可混同。
- 一个Account可兼任多个Position，但每个任职必须有适用范围、有效期和对应Authority；Agent是受控代理执行主体，不是自然人Account，必须关联触发用户/任务及授权来源。
- 同一Account在可合并的普通层级审批链中重复出现时，只在其覆盖的最高适用Position/Authority节点完成一次审批；审计保留完整原审批链、跳过节点及原因、实际审批Position/Authority/Account和权责版本。
- 独立G0—G5 Reviewer、Owner最终治理批准、Editorial发布批准及法定/依约双人控制不得自动合并；Producer/Agent/Owner不得代签专业Gate。
- 岗位撤任、Authority过期、Account停用、Project Membership撤销、Grant/权利/Gate失效时，阻断受影响后续动作并按真实依赖范围复核。

### 6.5 失败归属、回退与恢复

| 失败类型 | 责任归属/处理 | 回退与恢复条件 |
|---|---|---|
| 身份/Project/Membership/Authority/Grant无效 | 身份与权限服务；阻断写入/读取 | 仅在服务端重新核验有效主体、项目与权责后重试 |
| 来源/原件/权利/G0无效 | D00 Owner或来源权利责任方 | 回D00补证/重新取得；G0当前PASS前不得进入D01 |
| D01读取/定位/质量或G1 HOLD | D01 Stage Owner/方法责任方 | 回D01修正或重读；新ReadRun/ReadUnit按版本合同追加，重新G1 |
| D02观察/来源声音/依赖/认识边界或G2 HOLD | D02 Stage Owner/专业阅读责任方 | 回D02补充观察/核校；追加Evidence revision与链接，重新G2 |
| D03实体/时空/关系证据或G3 HOLD | D03 Stage Owner | 回D03补证/消歧；WorldClaim revision追加并重新G3，不改写D02原观察 |
| D04解释/用途边界或G4 HOLD | D04 Stage Owner | 回D04补反例/限制或收窄purpose；新Finding revision并重新G4 |
| D05投影/依赖闭包/消费者范围或G5 HOLD | D05 Stage Owner/消费者资格责任方 | 回D05修订投影/依赖；重新G5，未通过不得供消费者读取 |
| Provider超时/未知结果/费用不确定 | Delegation执行责任方与账本 | 先按idempotency/request hash对账；未知提交结果不得盲目重试或重复计费 |
| 并发/重复/部分提交 | 原副作用唯一Owner与对应Repository | 相同幂等键/请求体回放原结果；同Key不同体冲突；按Checkpoint/已提交Revision恢复，不删除已留痕事实 |
| Gate撤权/输入或依赖换版 | 对应Gate/上游Stage及下游依赖Owner | 旧资格保留历史但不可消费；仅重审实际依赖对象×用途×范围，重新生成当前TypedRef/资格 |

### 6.6 终态与全链准出

- 任一Stage非PASS，编排不得进入下一Stage；HOLD保留missing_requirement/recheck_condition，REJECT保留reason_code，REVOKED使相关依赖停止消费。
- 单次ProductionRun终态由真实Runner与持久化终态记录确定；不得因Stage tab切换、Agent消息、Provider返回或ExecutionReceipt存在而标记完成。
- D00—D05全链完成须六Stage输出均存在且各自当前G0—G5 PASS，所有TypedRef/Revision/依赖快照一致，必需ExecutionReceipt/Checkpoint可追溯，且目标消费者的用途/权利/资格仍有效。
- D05 G5 PASS仅表示精确Read Model/消费者分面在指定用途与范围内可用；不替代Owner/Editorial发布治理批准，也不允许反向写入L0—L4。

## 7. 逐项验收条件

1. 六个Stage与唯一Registry一一对应；每Stage只有一个L层写入Owner和一个独立Gate写入Owner；阶段不可跳过、并行越权或重复建链。
2. 每Stage输入/输出TypedRef、Revision、fingerprint、dependency snapshot、purpose/consumer/scope及交接条件均可追溯。
3. StageReceipt可由现有ProductionRun/Stage result、Event、ExecutionReceipt、GateAudit和Checkpoint重建；不新增第二Receipt真源。
4. Run、Stage candidate、Gate、ResearchTask、Approval和Handoff状态语义分离；Host TaskReceipt仅投影真实记录。
5. Position/Authority/Account三层分离、授权范围/有效期/版本快照可审计；同账户只合并可合并的普通审批节点。
6. G0—G5 Reviewer、Owner最终治理、Editorial发布和法定双人控制保持独立；Agent不得冒充Account或Reviewer。
7. 每类失败有明确Stage/服务责任人、回退目标、重试/对账规则、Checkpoint和终态。
8. 生产Host Live、真实D00—D05输入/输出、阶段Receipt/交接及运行状态E2E继续HOLD/NOT_VERIFIED，需另行授权取证。

## 8. 准入范围与限制

**准入范围：** A线唯一D00—D05链的阶段责任、输入/输出、交接状态、StageReceipt/ExecutionReceipt/Event/Checkpoint关系、失败回退/恢复、终态及Owner已批准岗位—权责—账户规则的能力级映射。

**保持限制：**
- 不新增第二工作流、任务引擎、Runner、Registry、Receipt表、审批系统或Stage状态枚举。
- 不修改Owner已批准的产品政策；不将普通审批去重扩展到独立Reviewer/G0—G5/Owner最终治理/Editorial/法定双人控制。
- 不因production-registry的M5 isolated local activation推定生产Runtime或部署已授权/通过。
- 第三步本项86项NOT_VERIFIED保持；79项关系由第四步反向审查确认，仅为设计依赖关系，不等于Production PASS。
- 本报告不等于A线补充后的独立复核、B线施工许可、工程实现或生产验收。

## 9. 自检

- [x] 按策略总表原始行序确认DLG-007为第六十三批唯一能力；下一项DLG-008。
- [x] D00—D05逐阶段列出输入/输出、责任、Gate、交接、失败/恢复及终态。
- [x] 将StageReceipt定义为既有真源的语义包，不新建Receipt表。
- [x] 将Position/Authority/Account裁决落实为审批与审计映射，不合并独立Reviewer/Gate。
- [x] 区分Run/Task/Stage/Gate/Approval/Handoff状态，不将候选或Receipt写成PASS。
- [x] 未运行测试、未访问生产DB/Runtime/Provider、未修改代码/Schema/权限/部署。