# MAB第五步第一阶段步骤1.4｜第六十七批 DLG-005 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0
- 分支：main
- 起始HEAD：12cfe0faf2359daef6bcbc74b5f9d08493ad794b
- 执行依据：PLAN V4.30 §4.2；TASK_EXECUTION_PROTOCOL V0.5
- 能力：DLG-005｜D04人文发现
- 批次类型：单项独立核验（A线设计依据补充）
- 步骤1.4计数：73/308 → 74/308
- 策略总表原始行序下一项：DLG-006｜D05可信发布/Read Model

## 1. 核验结论

**PARTIAL_ADMIT_A_D04_STAGE_SPECIFIC_CONTRACT_MAPPING_ONLY**

DLG-005保留第四步既定第4类“设计依据部分覆盖”。P4 D04主规、A01—A12专业方法、L4持久化/G4五用途/D05交接契约及B3 V1.42 §19.20/§19.21/§9 S-03均已存在；本项不重写P4或重复KNO-005。缺口是这些专业合同尚未逐项映射为DLG-005独立能力的D04阶段输入资格、方法选择/输出、L4版本与理解增量、证据/反证/竞争解释、事件/Receipt、责任、失败恢复、终态及D04→D05消费交接验收。

**准入范围：** A线定点补齐D04能力级输入/输出、A01—A12方法边界、L4解释/Revision、G4五用途资格引用、事件/Receipt/责任、失败回退/恢复、终态及D04→D05映射；复用P4/B3，不新增第二套解释或Gate模型。

**不准入：** N01—N06 AI推理作业代码施工、DDL/Migration/Schema、G4生产签发、真实历史解释生产、Provider、费用、Runtime、部署或生产权限操作。当前Adapter明确N01—N06尚未实现；D04 resume输入目前只有A06/BE一条有效实现绑定，其余A方法仍HOLD；P4目标逻辑对象和真实G4/PG运行仍工程待验。

## 2. 本项来源与有效设计依据

- 唯一策略总表：tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv，Blob bbbbeefb7a9ade54964d1ade04f0fd0ddca5bd26；DLG-005原始行序及四个步骤1.4字段此前为空。
- 第四步第五批C分类：tasks/results/MAB/MAB_第四步全平台补充_第五批C_联合能力映射与B3七类分类_20261215_V1.0.md，Blob d8c323319925dca6554a87a22e3d4657b68a6186，#L117；维持第4类设计依据部分覆盖。
- 唯一B3 V1.42：tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md，Blob 7a82f6410396a44193484311eafc095c3b4c95ee；§9 S-03、§19.20 KNO-005、§19.21。
- P4 D04 A01—A12人文发现主规：specs/data-production/standards/d04/主规_P4_A01-A12人文发现机制与专业方法.md，Blob d3c485e0531d8a0013119b43e848fc65ec5a60a9。
- P4 L4持久化/独立G4/D05交接契约：specs/data-production/standards/d04/契约_P4_L4持久化_独立G4与D05交接.md，Blob 9c980e30baf2198b2ce778c6ddacf319ab436530。
- D04泛化持久化迁移：supabase/migrations/20261113190000_mab_m5_d04_meaning_finding_generalize.sql，Blob d4bfa28e7f20a904f1c69037c26e5e03eeb45ae5；仅作为现有代码/迁移证据，不代表生产PG结构或全部A方法已运行。

## 3. DLG-005阶段能力级映射（A线设计增量）

以下为既有P4/B3合同到DLG-005的能力级映射，不是新增物理Schema或十二步流水线。A01—A12按问题选择，可单法、并行、组合及定向补证；五种G4用途与十二种A方法是多对多关系，不自动PASS。

| 映射项 | DLG-005承接的既有对象/字段 | 阶段责任与验收含义 |
|---|---|---|
| 输入与上游资格 | RootTask/ProductionRun/Project；当前独立G3 GateAudit/qualification_current；精确world claim revision、evidence snapshot、source/ReadUnit refs、G3 purpose/scope、input fingerprint、rule version、dependency snapshot、consumer | D04启动、候选提交及G4审核前均重核同一当前G3 PASS和精确claim revision/用途/范围；G3失效或世界主张变更时，相关L4候选/资格停止消费并定向重评。 |
| 方法选择与执行 | A01—A12 method IDs/versions、method-binding、实际调用子集、单法/组合关系、B0/B1/B2比较基线 | 按人文问题选择方法，不强制串行十二关；记录方法版本、输入/输出digest、组合贡献和停止条件。方法/Agent运行成功不等于解释成立或G4 PASS。 |
| L4候选与解释版本 | discovery lead/open question、humanistic_finding_revision、human_question、interpretive_statement、understanding_delta、finding type、purpose code、uncertainty | 区分线索/开放问题、解释候选和已审核解释；理解增量必须相对B0事实复述或B1单法解释有可检验的非同义新增，不以文风或视觉包装替代。 |
| 证据、反证与竞争解释 | 精确L3 claim revision/G3用途、支持/反对/语境证据、source group/independence、counter_view_or_alternative、missing_evidence、uncertainty、组合依赖 | 解释必须回指上游证据和用途范围；保留反证、替代解释和未决问题；不把共现、聚类、同页出现或同源转引升级为确定关系/因果。 |
| 当下联系 | present connection、历史端/当下端引用、观察时间、适用范围、有效期/复审条件 | A12当下端须有可核验来源和时效；现实点位/图像不能反证古代材料连续；当下端失效只影响对应当下联系用途，不自动否定历史端。 |
| G4五用途 | finding revision、G4 audit/current eligibility、purpose、scope、upstream G3 snapshot、input fingerprint、ruleset version、validity window | G4只审核指定解释版本×用途×范围×上游有效快照；五用途分别裁决，不能互相继承。D04 Producer/Agent/Owner不得自签G4。 |
| 事件与Receipt | RootTask/ProductionRun/stage/job_id/attempt、input/output digest、typed refs/revisions、A method versions、dependency snapshot、G3/G4 audit refs、ResearchEvent/ExecutionReceipt/Checkpoint refs | 记录问题发现、方法调用、候选创建、组合增量、反证/补证、候选提交、G4裁决、D05交接；Receipt证明执行可追溯，不是G4资格。事件名仅作语义映射，不新增事件表。 |
| 责任 | D04 Stage Owner/Producer、A方法执行器/Agent、独立G4 Reviewer、上游D03 Owner、下游D05 Consumer | D04负责解释和理解增量，不改写L3事实；独立G4 Reviewer审核用途/范围；D05只能消费当前G4 PASS版本，不能在呈现层补造解释。 |
| 失败与恢复 | G3失效/claim换版、方法未绑定、无新理解增量、证据不足、缺反证/竞争解释、比较口径不一致、A12当下端过期、权利/依赖变化、G4 HOLD/REJECT/REVOKED | 上游事实/身份/时空问题回D03；原文/锚点问题回D01/D02；D04解释缺口在L4保留HOLD/开放问题并定向补证；旧版本和G4审计保留，新版本重新审核；只失效受影响的解释×用途×范围。 |
| 终态与D05交接 | finding revision、当前G4 audit/eligibility、G3 upstream snapshot、purpose/scope、method/rule version、D05 consumer request | 候选默认UNASSESSED；G4独立PASS/HOLD/REJECT/REVOKED；仅当前G4 PASS且精确绑定finding revision、用途/范围、G3快照和规则版本时可供D05消费。HOLD的问题可在权利许可范围内作为未决问题呈现，不得将HOLD解释写成确定结论。 |

## 4. G4五用途与能力边界

| G4用途 | 允许消费的理解内容 | 不得越界 |
|---|---|---|
| BE｜bounded_explanation 有界解释 | 有依据的有界人文解释 | 不自动授权史实重建或比较 |
| BC｜bounded_comparison 有界比较 | 可比口径、对象、时间和尺度下的比较解释 | 不把不同尺度硬作因果比较 |
| RF｜relationship_focus 有证关系焦点 | 以已证关系为基础的限定焦点解释 | 不把同页共现当作已证关系 |
| PS｜process_sequence 有界过程序列 | 有证据支持的阶段/过程解释 | 不补造缺失阶段或连续过程 |
| PL｜present_link 合格当下联系 | 有来源、时效和范围的历史—当下联系 | 不将类比/联想说成历史连续性 |

证据返回与Agent追问是跨用途共用能力，不是第六或第七用途。五母题M1—M5是理解质量/消费适配维度，不是G4用途。

## 5. 现有实现与工程状态边界

1. d04-humanistic-discovery adapter可识别A01—A12并提交humanistic_finding_revision候选，但N01—N06推理未实现；缺context.extractHumanisticFinding即EXTRACTION_NOT_IMPLEMENTED→HOLD。
2. d04-resume-input从当前G3 PASS和精确L3 claim revision重建UNASSESSED finding；当前METHOD_ID仅A06、PURPOSE_CODE为BE，其余A01—A12尚无有效implementation_binding，不能把方法路由声明当作十二法已运行。
3. d04-g3-qualification要求当前独立G3 PASS绑定精确claim revision；G3是D03世界门，不是G4人文解释门。
4. D04 executor为通用Stage Executor薄包装；Studio“认识与方向”有研究判断/缺口/材料/方向选择，ProductionDiscovery可显示story seed/open questions，但没有完整逐条编辑/审查解释、理解增量、支持/反证、竞争解释和当下联系的D04工作台。
5. P4将finding、present_connections、open_questions等定义为逻辑信息职责，并明确不等于新增物理表/列；迁移存在不代表运行PG结构、并发/回滚和全部A方法已验证。
6. 现有d04-g3-qualification及G4 stage-output测试使用合成/隔离输入；未取得真实解释/比较/当下联系生成、独立G4签署及D04→D05 Live E2E回执。

## 6. 逐项验收条件

1. DLG-005逐项回指B3 §19.20/§19.21/§9 S-03及P4字段，不与KNO-005合并。
2. 输入精确绑定RootTask/ProductionRun、当前G3 PASS、claim revision、证据快照、purpose/scope和依赖。
3. A01—A12按问题选择，记录实际方法版本、组合贡献、B0/B1/B2理解增量、反证/竞争解释与停止条件；不得把十二法变固定流水线。
4. L4候选、开放问题、解释版本、理解增量、支持/反证、竞争解释和当下联系可版本化回溯；不覆写L3历史事实。
5. G4五用途独立审核，资格绑定精确finding revision、用途、范围、G3快照、规则版本和有效期；不由Adapter/Producer/Owner代签。
6. 失败触发、责任归属、回退目标、补证动作、旧版本保留和G4重新审核完整。
7. D05只消费当前G4 PASS的匹配finding revision/用途/范围；不得在D05补造解释或扩大资格。
8. N01—N06推理、A01—A12完整方法绑定、真实G4签署、运行PG结构和D04→D05 Live E2E继续HOLD/NOT_VERIFIED，须另行授权验证。

## 7. 准入范围与限制

**准入范围：** A线D04能力级输入资格、A01—A12方法边界、L4解释/Revision/理解增量、G4五用途、事件/Receipt/责任、失败恢复、终态及D04→D05交接映射补充；复用P4/B3。

**保持限制：**
- 不重写P4专业方法或L4/G4目标设计；不新增第二套解释、事件或Gate模型。
- 不把候选发现、A方法执行、G3 PASS或D04 adapter返回PASS视为G4 PASS。
- 不执行N01—N06 AI推理作业、Schema/Migration/PG、真实历史解释生产、Runtime/Provider/部署。
- 79项关系确认但生产身份/完整回执仍HOLD；未来真实触发按原时间边界重新进入第三步定点验证。
- 本报告不等于A线补充后的独立复核、B线施工许可、工程实现或生产验收。

## 8. 自检

- [x] 按策略总表原始行序确认DLG-005为第六十七批唯一能力；下一项DLG-006。
- [x] 明确P4设计完成与工程/生产未验收的边界。
- [x] 逐项映射D04输入、A01—A12、L4、G4五用途、事件/Receipt、责任、失败恢复、终态及D05交接。
- [x] 区分D03/G3事实资格与D04/G4解释资格；不把解释候选视为PASS。
- [x] 未修改代码、数据库、权限、Runtime、Provider或部署。
