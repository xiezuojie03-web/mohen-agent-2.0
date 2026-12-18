# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第四十七批EXP-030施工准入核验报告

- **能力：** EXP-030｜关系不确定性表达
- **批次：** 第四十七批，按策略总表原始行序单项执行
- **核验日期：** 2026-12-18（UTC+8）
- **唯一施工计划：** PLAN V4.10 §4.2第一阶段步骤1.4（本批状态同步后计划版本升为V4.11）
- **执行协议：** TASK_EXECUTION_PROTOCOL V0.5
- **核验基线main HEAD：** 89d799d28340c0c57d285f7d65cef64e08631984
- **B3 V1.42 Blob：** 7a82f6410396a44193484311eafc095c3b4c95ee
- **策略总表核验Blob：** 7cdcceb05ebdfdc0a3f2d4d4ddcc6aeb9249e7a3

## 1. 启动与前序状态核验

1. 从main最新HEAD 89d799d28340c0c57d285f7d65cef64e08631984启动；该提交为2026-12-18最新治理修正，确认TASK_EXECUTION_PROTOCOL V0.5、执行方法优化记录V0.2均已生效。
2. PLAN启动版本为V4.10；AUTHORITY_INDEX、AGENTS及协议的权威关系未发生本批范围变化。CURRENT顶部摘要及当前任务块显示51/308、EXP-030；其核验HEAD早于最新治理提交，但状态与最新PLAN、优化记录、第四十六批报告及策略表一致，不存在需要先纠正的累计数冲突。
3. 步骤1.4真实累计为51/308。第四十六批EXP-029报告存在且策略表四字段已登记；其结论为继承空间证据状态呈现与几何失败关闭，不新增任务，H-18 PARTIAL/BLOCKED_REAL_DATA、G229 G_HOLD_RETAINED、Live E2E NOT_VERIFIED保持。
4. 按策略总表原始行序，EXP-030是第四十七批唯一下一项。此前步骤1.2出现EXP-030仅代表代码路径定位已完成，不替代步骤1.4准入核验。
5. 本批为复杂、独立关系能力，按单项批次执行；不与EXP-032会话恢复或EXP-031资料/资格失效降级强行合并。

## 2. 唯一设计依据及专业合同核对

### 2.1 B3 V1.42精确条款

唯一设计依据为 tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md（当前正文V1.42，Blob 7a82f6410396a44193484311eafc095c3b4c95ee）。

- **§3.2 X-01｜探索舞台与逐边证据/时空/关系表达（PDW03-H13强制继承）：** Mapping为X-01，最终裁决ADAPT_EXTEND + ADAPT。每条关系边至少具备稳定source_id/evidence_id、两端typed refs、两端适用revision、relation_type/方向、provenance ownership、认识/冲突状态、资格/权利快照；缺任一项即UNKNOWN/DEFER，不得作为已验证关系展示。关系详情在PDW03-H13未关闭前不得作为已验证关系；D-02语义推荐继续DEFER；423 fail-closed继续。
- **§11.4.4：** ExplorationFocus绑定typed object@revision；EvidenceContext保存claim/source/evidence/conflict/epistemic/rights/qualification精确引用及版本快照，来源修订、权利变化或资格撤销后旧EvidenceContext失效并重新核验。历史知识关系必须有谓词、时空范围、Claim和Source/Evidence依据；用户从A到B的导航/路径关系不自动证明A与B存在历史联系。
- **§11.4.9：** Relationship Surface只显示具谓词、范围、Claim/Evidence引用的历史知识关系；导航关系与历史关系分开。无稳定Evidence/Source ID或端点归属未核验时不得标为正式历史关系。UnknownGap允许留白、冲突并列和缺证说明，不得为视觉完整补造关系。
- **附录C.1：** 属历史API/数据/事件边界说明，不替代当前X-01及§11.4.4/§11.4.9的现行设计条款。本批将策略表的当前B3定位收敛到上述现行条款；历史B3 V1.39定位只保留追溯用途。

### 2.2 专业合同与语义责任

- MHKA-03 §4：关系合法性来自有专业含义的谓词、对象身份、时间/空间范围、支持/反证和可回溯依据；数据库外键、同名地名、算法相似度或GIS距离不能自动成立历史关系；允许不同解释和冲突并存。
- EXPERIENCE_CONTRACT §9.1：Focus、Candidate、Transition、EvidenceContext各有独立语义；EvidenceContext保留claim/source/evidence/conflict/epistemic/rights/qualification及版本快照，每次消费重新核权。
- KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT §1/§2/§13：relation_hypothesis是Studio工作资产候选，不等于正式历史关系；D03负责正式relation/spacetime，D04负责finding/present_connection。D04的人文发现或当代联系不得反向替代D03关系主张及其资格。
- SECURITY_ACCESS_CONTRACT §1/§12.4：EXP对象按可信主体Owner、Session、用途及当前授权隔离；登录或可猜测Session UUID本身不构成授权。
- API_TOOL_CONTRACT §1/§5：API实际权限与响应必须由当前Route和服务实现核验；API存在不等于合法读取已通过。
- PERSISTENCE_BINDING_CONTRACT §2—§4：物理Schema必须按真实限定名、字段、PK/FK、权限、版本及迁移映射；引用必须绑定对象和精确修订；未知依赖失败关闭，不得猜测DDL。
- DATA_CONTRACT §1/§7：正式L3关系/主张与证据链须保持独立资格和用途边界；空间主张证据关联不自动成为通用关系边证据模型。

## 3. 共享证据清单

| 来源 | Blob SHA | 本批读取范围 |
|---|---|---|
| B3 V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee | §3.2 X-01、§11.4.4、§11.4.9 |
| governance/mhka/MHKA-03_Knowledge_World_and_Data_Architecture.md（MHKA-03） | 337647e00de9d1e7927eb130bc16e4465eb3d4b3 | §4关系主张及冲突并存原则 |
| EXPERIENCE_CONTRACT | 9d001366ffaf8a262abc7883cc5885e0e15bc495 | §9.1—§9.2 |
| KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT | ea96bd0c5519e2f2dd0470f67daf841489ea44d7 | §1、§2、§13及D03/D04边界 |
| SECURITY_ACCESS_CONTRACT | 98839d2246689c31f6afcf36870119ff75db1802 | §1、§12.4—§12.5 |
| API_TOOL_CONTRACT | f21fdd2c134726bda7adfae4b25fd6a183438942 | §1、实际API责任边界及§11.4相关读取服务记录 |
| PERSISTENCE_BINDING_CONTRACT | ba9b1ef96a94f10086bb63821dce52d900ac598b | §1—§4、物理映射与版本/撤权边界 |
| DATA_CONTRACT | b6ecd2cd57b3add5bf08e876c03ac79b50330595 | §1、§7关系/证据数据边界 |
| 第四步I-1能力级B3矩阵 | 8e6278d8943f07accb727012db64ecaca0d01662 | EXP-030设计覆盖、准入分类及继承状态 |
| 第二步—第三步继承主判定矩阵 | fead5f3d4d94982a3d29b227711374bcdffb8ffd | EXP-030第二步/第三步继承状态 |
| 步骤1.2第二批代码路径报告 | 7e74eae43e3a31f5326d07870530714ab9f21eea | EXP-030原始路径定位；不重复步骤1.2 |
| 关系边分类纯函数 | 7ddb9164301ff8e2d09d37541d36c6bd51cd7620 | relation-edge-evidence.ts |
| 关系详情API Route | 21db75c8aa492735b655703634525693939e8cca | /api/explore/relations/[id]/route.ts |
| ExploreSurface | 73ee1fa1b7b62ac35445ffc4e1c9abd9b5906f62 | Demo关系Surface |
| ExploreWorkbench | d03155de1620c57046b149f6f838a516daabc015 | Live请求路径及423说明 |
| exploration-model | d3c00e405cb34fd1f2bf9b3c89eac5713c9b2ffe | 内存模型中的Focus/Candidate/EvidenceContext |
| Demo exploration repository | bd592f225a274f8fab99c3338f911cf26612bc97 | Demo命名空间与策展关系数据 |
| 关系边单元测试 | 218da3c438ce665785cbe25ea0de2c6502eb3882 | 字符串边一律未验证的单测断言 |

共享证据只读取一次；上述证据仅服务EXP-030，不据此推定其他能力准入。

## 4. 前序工作继承，不重复审查

1. 继承第二步FE/BE/DATA差异审计及其原始路径定位；不重新开展308项全量工程差异审计。
2. 继承第三步生产状态：G229继续G_HOLD_RETAINED；本能力不因第三步无需单独生产验证而推断关系资格完整。
3. 继承第四步I-1设计依据审查：关系谓词、端点、时空范围、证据和认识状态已有设计；本批不重开B3整体审查，不新增A线设计补充。
4. 继承步骤1.2 EXP-030直接代码路径定位；本批仅在当前main HEAD上复核相关文件Blob和真实调用关系。
5. 不把本批只读核验升级为应用代码、数据库、权限、Runtime或生产操作。

## 5. 当前main逐层工程核验

### 5.1 FE｜部分实现

- apps/web/lib/relation-edge-evidence.ts：当前输入仍是“甲—谓词—乙”字符串。parseRelationEdge只拆解字符串；classifyRelationEdge始终返回UNVERIFIED_STRING_EDGE、isVerified=false，并把八项逐边证据字段列为缺失。它是保守纯函数，不是Live关系四态服务。
- apps/web/app/explore/ExploreSurface.tsx：关系节点/边来自Demo对象connections，界面明确标注“策展继续发现（未证历史关系）”；属于Demo策展Surface，不是Live关系详情。
- apps/web/app/explore/ExploreWorkbench.tsx：Live分支接入检索和空间证据只读请求；当前不调用/api/explore/relations/:id。Live叙述明确说明对象/关系/事件详情在qualified projection未就绪前423失败关闭，不呈现未经资格校验的原始行。
- apps/web/lib/exploration-model.ts虽有claimRef、sourceRef、sourceRevision、evidenceRefs、epistemicStatus、conflictStatus、rightsStatus、qualificationStatus等字段，但文件注释明确为纯内存模型、无IO、无持久化；不得把这些字段视为Live关系数据模型。

结论：FE有Demo关系结构和保守字符串分类，但没有通用Live四态关系Surface、冲突解释并存和逐边资格状态展示，判定为部分实现。

### 5.2 BE｜部分实现

apps/web/app/api/explore/relations/[id]/route.ts调用guardRoute后固定返回HTTP 423及qualified_projection_required。当前没有从该Route返回合格关系详情的服务投影；423是有意失败关闭，不是可直接删除的普通错误。

结论：Live关系详情读取未接通qualified projection；不得为了让页面“有数据”而绕过423、裸读world原始行或把Demo关系接入Live，判定为部分实现。

### 5.3 DATA｜部分实现

- 既有代码/策略证据表明关系摘要仍为字符串；没有在当前main证据中证明通用关系边已具备source_id/evidence_id、端点typed refs及revision、provenance ownership、冲突状态、rights/qualification快照的完整物理闭环。
- exploration-model.ts中的claim/source/evidence字段属于内存模型，不构成数据库Schema或Live持久化证明。
- DATA_CONTRACT及既有迁移中的world.historical_space_claim_evidence是历史空间主张与证据的关联，support_type为supports/contradicts/contextualizes；它不等同于通用HistoricalRelation边的完整证据资格模型，不得直接把空间Claim关联表当成关系边模型。
- KALC中的relation_hypothesis是Studio候选资产；D03正式关系/时空主张与D04人文发现/当代联系必须分开。物理表、修订、证据关联及权限映射仍须按当前真实Schema逐项确认，不能仅凭逻辑合同或表名推定已实现。

结论：存在主张/修订/证据关联基础，但通用关系边的精确身份、端点版本、出处归属、冲突并存及权利/资格快照尚未形成可核验闭环，判定为部分实现。本批未连接生产数据库，不对线上物理表行数、生产数据或实时权限作断言。

### 5.4 E2E｜NOT_VERIFIED

tests/unit/stc02-relation-edge-evidence.test.ts覆盖字符串边解析、畸形边拒绝及所有字符串边均标记UNVERIFIED_STRING_EDGE。该测试文件是单元测试证据，不是Live浏览器旅程回执。本批未运行测试，也未取得Live关系四态、冲突解释并存及逐边证据资格闭环的E2E执行日志。

结论：E2E保持NOT_VERIFIED；不得将“没有E2E日志”误判为FE/BE/DATA未实现，也不得据单元测试推断Live闭环通过。

## 6. 四态关系表达与冲突并存要求

四态是关系表达层的区分，不是自动升级为历史事实的流水线：

1. **提及（Mention）：** 来源中出现对象或共同出现，只能说明材料提及，不自动形成关系主张；没有谓词/范围/证据时不得画成正式历史关系边。
2. **候选（Candidate）：** 关系假说或候选方向，须显示提出者、理由、来源/证据边界及待核事项；用户采纳候选只代表探索路径选择，不代表历史关系被证实。
3. **结构（Structural）：** 目录、集合、主题组织、导航或其他结构性关联；必须明确标注结构/导航语义，不暗示历史因果、传播、地理邻近或同时代关系。
4. **有证关系（Evidence-linked）：** 关系Claim具备逐边证据闭环后，才可表达为有证据关联；“有证据”仍不等于G3资格PASS、G5消费者可用或已获公众展示权，必须单独显示认识状态、当前资格和用途/范围。

冲突解释必须并存：不同解释保留独立Claim/Revision、谓词、范围、来源、证据、出处归属及支持/反驳/语境化关系；不得用单一conflictStatus覆盖其中一方，不得把冲突压成“已解决”或静默选取一个结论。UnknownGap应允许留白、并列和缺证说明。

每条可显示为有证关系的边，至少核验并绑定：
- 稳定source_id与evidence_id；
- 两端typed refs及两端适用revision；
- relation_type及方向；
- provenance ownership；
- Claim的时间/空间范围、认识状态与冲突引用；
- 当前rights/qualification快照及授权核验引用/时点。

缺任一必要项，或端点归属/修订/权利/资格不可核验，均显示UNKNOWN/DEFER或拒绝读取，不得标记为已验证关系。

## 7. 第二阶段B线定点整改准入要求

本能力设计依据完整，进入B线工程缺陷定点整改范围；只准入下列能力ID级任务，不新增A线设计任务：

- **FE：** 在通用Live EXP关系Surface消费合格关系投影；区分Mention/Candidate/Structural/Evidence-linked；逐边展示谓词、方向、范围、来源/证据、认识/冲突状态、权利/资格与缺口；允许多种冲突解释并列；明确分离用户导航关系与历史关系。禁止把Demo fixture、字符串边或仅有证据引用的关系标为已证历史关系。
- **BE：** 保持当前关系详情Route的423 fail-closed，直到qualified projection及必要授权核验真正就绪。后续只读服务必须核验可信Session、主体Owner、对象/端点归属、consumer、purpose/scope、source/evidence revision、当前rights/qualification；缺失/过期/撤权/跨Owner时拒绝或UNKNOWN。不得直接返回world原始行。
- **DATA：** 先完成当前main真实Schema、迁移、Repository和Route的逐对象映射，确认现有relation/claim/revision/evidence结构可复用范围；优先复用正式D03真源。只有证据证明缺失才提出最小增量，覆盖稳定关系Claim身份/Revision、端点typed refs@revision、谓词/方向/时空范围、逐边source/evidence refs、provenance owner、冲突解释、rights/qualification快照及失效/重核依赖。不得建立第二关系真源，不得把空间Claim证据表直接扩张成通用关系模型。
- **验收证据：** 提交代码/API/Schema精确定位、定向单测与隔离API/DB正反证据；后续按授权执行Live E2E。必要反例至少包括无Evidence、端点不存在、Revision错配、来源撤权、资格失效、跨Owner、冲突解释并存、提及/候选/结构/有证四态区分及423失败关闭。
- **专业Gate：** G0—G5独立资格与Reviewer责任不变；任何证据关联不得替代G3/G5签发。

本批准入仅确定B线整改范围和验收要求，不构成实际代码、API、Schema/Migration、RLS/GRANT、Storage、生产数据、Runtime、Provider、费用或部署操作授权。

## 8. 独立准入结论

**PARTIAL_ADMIT_B_TARGETED_FE_BE_DATA_RELATION_EVIDENCE_REMEDIATION_REQUIREMENTS_ONLY; HOLD_LIVE_RELATION_DETAILS_UNTIL_QUALIFIED_PROJECTION_AND_AUTHORIZATION; KEEP_G229_G_HOLD; KEEP_LIVE_E2E_NOT_VERIFIED; KEEP_D02_DEFER**

- **准入：** B线针对EXP-030的FE/BE/DATA定点整改任务及验收要求。
- **不准入：** 本批直接实施任何代码、API、数据库、Migration、RLS/GRANT、Storage、生产数据、Runtime、Provider、费用或部署变更。
- **保持：** 关系详情423 fail-closed；PDW03-H13逐边证据门未关闭；G229 G_HOLD_RETAINED；D-02 DEFER；Live E2E NOT_VERIFIED。
- **Owner：** 本批未发现需要新增产品决策的事项；后续超出已批准语义/权限边界或涉及专项受控操作时，按原流程另行授权。

## 9. 本批执行与下一项

1. 本批只读核验；未运行测试，未连接生产DB/Runtime，未修改应用代码/API/Schema/Migration/RLS/GRANT/Storage/生产数据/Provider/部署。
2. 精确修正策略总表当前B3定位：稳定Mapping为X-01，当前条款为B3 V1.42 §3.2 X-01、§11.4.4、§11.4.9；历史V1.39定位保留为历史来源，不作为当前施工依据。
3. 策略总表EXP-030的步骤1.4四字段独立登记；步骤1.4累计由51/308更新为52/308。
4. 按策略总表原始行序，下一项为EXP-032｜EXP会话恢复；EXP-031在原始行序中位于其后，不得按编号大小提前执行。
5. 本批耗时未取得可靠的起止计时数据，不虚报具体分钟数；仅记录核验日期和Git提交回执。

## 10. Git同步与回读

- **提交前main HEAD：** 89d799d28340c0c57d285f7d65cef64e08631984
- **预期变更：** 本报告、策略总表、progress、CURRENT、PLAN；同一批次一个原子提交。
- **Git提交SHA：** 不写入本报告或progress自身；通过提交历史/commit对象核验。
- **回读：** 提交后逐文件回读五个变更文件，核对Blob SHA、EXP-030四个步骤1.4字段、B3定位修正、52/308、下一项EXP-032及G229/HOLD/NOT_VERIFIED/D-02限制。回读未通过不得宣布本批完成。
