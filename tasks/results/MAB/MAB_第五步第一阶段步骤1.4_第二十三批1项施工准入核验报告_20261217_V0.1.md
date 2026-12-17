# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第二十三批1项施工准入核验报告

- **能力项：** HOM-009｜当下生活切入
- **批次：** 第二十三批，单项独立核验
- **核验日期：** 2026-12-17（UTC+8）
- **执行依据：** 唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.85 §4.2第一阶段步骤1.4
- **核验起始HEAD：** `bee90c06d2bec1688c11cefb88a2076df53bdc98`
- **策略总表起始Blob：** `a486bc56883563dccd850d596a905c701e28e459`
- **B3基线：** `tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`，正文V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`
- **核验范围：** 只读核验HOM-009既有设计完整性、FE/BE/DATA真实差异、L4当下联系与L5/G5消费边界、当前main代码路径及整改准入范围；本报告不是代码施工成果、生产数据验收或能力PASS。

## 1. 策略表原始任务与分类确认

策略总表V0.2中HOM-009原始记录：
- 分类：第5类“工程实现缺陷，但设计依据完整”；
- 策略成熟度：`ENGINEERING_DIFFERENCE_SPECIFIED_READY_FOR_REMEDIATION_REQUIREMENT`；
- 责任主线：`B｜工程缺陷定点整改要求`；
- 设计结论：当下生活切入、`present_connections`和明确观察视角已有设计；
- FE：部分实现；BE：部分实现；DATA：部分实现；E2E：无法验证；
- 缺口：L5 `world_projections`可包含`present_connections`，`agent_context`和`story_seeds`可承载当下联系候选；但HOME Live Feed没有逐卡消费集合，未形成旅行/街区/饮食等当下生活入口的完整策展呈现；Live卡片为空。
- 直接代码路径已在步骤1.2第二批定位，不能重新归类为设计缺项。

本批不重复设计，不新建平行数据体系；按现有B3和专业合同将工程差异收敛为可执行、可验证的有限B线整改范围。

## 2. 现有设计依据完整性

### 2.1 产品与HOME体验合同

- `governance/mhka/MHKA-02_Humanistic_Product_and_Experience.md` §2、§15.1：HOME以六种发现视角、连续策展漫游、多尺度内容、关系/比较、材料观察和当下生活延展，让用户从日常入口发现值得理解的问题。
- `specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` §3.1—§3.3：明确六视角、HOME-01主导发现、HOME-02异质主题与横向卡片流、HOME-03关系/材料/生活线索及HOME→EXP交接；不将当下生活延展另建成新工作面或Agent。
- B3 V1.42 §3.1/H-01/H-02、§11.3.5—§11.3.6和§14：明确HOME舞台、六视角、卡片身份、内容消费资格、当下生活线索的展示职责、空态/错误状态及验收边界。设计依据完整，不需要再做A线设计补图。

### 2.2 L4当下联系与G4资格

B3 V1.42 §19.20.4—§19.20.7明确：
- L4 FindingRevision可包含`present_connections`、temporal/spatial/visual scope和`today_link`（适用时）；
- `meaning.present_connections`是既有逻辑职责，不预设独立物理表；
- L4候选/解释/HOLD状态与G4资格分开；
- G4五种用途之一为`PL｜qualified_present_link`；每条G4审查须绑定FindingRevision、purpose、allowed_scope、consumer、上游ClaimRevision/G3快照、Evidence snapshot、方法版本、指纹和规则版本；
- 当下联系是有边界的人文解释，不是L3历史事实，不得由HOME前端或Agent自行升格。

因此，HOME显示“当下联系”时必须继承L4 FindingRevision及G4-PL资格，不得仅凭文案、静态专题说明或普通G5世界投影就宣称当下联系已经专业成立。

### 2.3 L5/G5消费和作品/内容资格

- L5 `world_projections.payload.present_connections`可承载已经发布的当下联系候选；HOME仍须按`visual_stage` consumer、purpose、scope读取当前G5合格投影。
- G5消费资格不能扩大G4 PL的用途/范围，不能把候选状态变成PASS，也不能把L4解释复制成L3事实。
- 当前设计不要求新建`present_connections`物理表；应复用现有L4/L5逻辑对象及发布/资格链。若物理读模型不能提供精确修订、证据和G4/G5关联，必须HOLD并提出最小数据需求，不得自行补造Schema。

## 3. 当前main代码事实与差异定位

以下为静态源码核对，不是本轮代码运行或生产验收：

1. `apps/web/app/components/HomeDiscoveryStage.tsx` Blob `76833f4e1f0047ea182af0cc3b24fb3372cfef12`：Live模式调用`readHomeDiscoveryFeedAction`，但当前无论Feed摘要是否available都将`liveCards`设置为空数组；源码注释说明当前G5无合格逐卡typed ref，Live卡片保持诚实空态。FE未把当下联系投影到卡片。
2. `apps/web/lib/home-perspectives.ts` Blob `bff8fa825fbbeeabce3ab91c5aa548aa694cdee4`：已有六个视角、topicKey及专题文案；“器物与生活”“江河与城市”等表达属于策展入口，不是Live当下联系内容。
3. `apps/web/app/actions/home-feed.ts` Blob `8530ecca4e37a4ca5c92b4a720326f0cd592b9cb`：按六个topicKey和漫游全部调用`readProductionRelationSummary`，返回摘要集合；未将`present_connections`映射为HOME逐卡ViewModel。
4. `apps/web/lib/read-model-bridge.ts` Blob `020b40af3123211432e81959641cc57f832bfc07`：已有`visual_stage` G5只读入口，读取`world_projections`、同run的evidence/story/timeline/visuals，并解析payload；`ProductionRelationSummary`没有`presentConnections`字段，也未向HOME返回投影的精确对象/修订身份和逐条G4-PL证据资格。
5. `apps/web/lib/home-card.ts` Blob `a109f46d03ef3446d0aa73a0ea2f948d72177ab9`：`HomeCardViewModel`已有objectRef、sourceRefs、evidenceRefs、qualification、connections、question和perspectiveKey，但没有当下联系内容/资格的逐卡投影字段；`connections`是对象关联ID，不等于`present_connections`。
6. `apps/web/lib/mohen-agent/retrieve.ts` Blob `79ba042c6966a2e49d0f2f250c7b4d3fb9e8c8b9`：已有Agent检索查询读取`world_projections.payload.present_connections`并标记为`present`/ `SUPPORTED_CANDIDATE`；该路径属于Agent检索上下文，返回的`observed_state`/entities等字段不构成HOME逐卡投影，也没有在该段代码中单独证明每条FindingRevision的G4-PL资格。不能把它直接当作HOME服务或绕过HOME的`visual_stage`消费合同。
7. 第二步工程审计矩阵V5.04第69行：FE、BE、DATA均部分实现；Live feed没有将当下联系素材映射为逐卡内容；E2E不覆盖真实Live当下联系。

## 4. 真实工程缺陷

1. **BE读模型适配缺口：** `readProductionRelationSummary`读取G5投影但未向HOME输出`present_connections`；需要在现有`visual_stage`只读链中传递当下联系及其来源/资格引用。
2. **L4→L5→HOME消费链缺口：** Agent `retrieve.ts`读取当下联系不等于HOME消费者已接通；HOME必须使用自身已授权的`visual_stage`消费上下文，逐项保留L4 FindingRevision/G4-PL与L5/G5关系。
3. **FE ViewModel缺口：** `HomeCardViewModel`没有当下联系的逐卡字段/状态，无法把当下联系与普通摘要、历史关系、Demo connections区分呈现。
4. **HOME Feed映射缺口：** `home-feed.ts`只返回专题摘要；`HomeDiscoveryStage`明确丢弃Live卡片，尚未把合格当下联系映射到对应对象/卡片。
5. **证据/资格链映射缺口：** 需保留精确对象/修订、FindingRevision、source/evidence refs、G4 purpose=PL、G5 visual_stage、rights、purpose/scope、topicKey和updatedAt；任何一环缺失均不能展示为已合格当下联系。
6. **展示语义缺口：** 当下联系应作为对象/主题的生活延展线索，明确其是“今天的人如何使用/理解该对象或地方”的有界解释，不得伪装为历史事实、因果关系、用户兴趣或推荐结果。
7. **验收证据缺口：** 当前E2E只覆盖Demo主题和卡片；没有真实Live present_connections样本、L4/G4-PL/G5链、HOME逐卡呈现和撤权/失效负测证据。

## 5. B线工程整改准入范围

**准入结论：`PARTIAL_ADMIT_B_HOME_PRESENT_CONNECTIONS_PROJECTION_ADAPTER_ONLY; HOLD_CARD_RENDERING_AND_LIVE_CONTENT_PENDING_HOM003_G4_PL`。**

设计依据完整，准入的是现有代码路径上的定点工程整改，不是重新设计或扩大业务能力。Live卡片实际呈现须等HOM-003逐卡typed ref/G5投影及本项L4/G4-PL证据链同时满足。

### 5.1 准入的定点整改

1. **BE/Read-model adapter：** 在现有`readProductionRelationSummary`与`readHomeDiscoveryFeedAction`链上，评估并补充`present_connections`只读字段传递；限定`visual_stage`、当前topicKey和同一run。只读取已有L5投影，不新增HOME专用API或第二真源。
2. **L4/G4-PL资格绑定：** 逐条核对当下联系对应的FindingRevision、G4 purpose=PL、allowed_scope、consumer、上游ClaimRevision/G3、Evidence snapshot、方法/规则版本及失效状态；再核对父投影的G5 visual_stage资格、rights/purpose/scope。若现有L5投影无法追溯该链，保持HOLD，不以父投影G5代替逐条G4-PL。
3. **FE ViewModel映射：** 在现有`HomeCardViewModel`中按B3合同映射当下联系的最小展示字段/资格状态；不把present_connection变成独立历史事实或独立卡片身份，不改变既有objectRef@revision。
4. **HOME呈现：** 在现有对应卡片/主题中增加有边界的“当下联系”呈现；保留六视角、横向轨道、多尺度卡片、聚焦/焦点恢复、HOME→EXP交接及Demo/Live隔离。无合格内容时保持原有诚实空态，不从Agent检索或Demo补位。
5. **DATA：** 只复用现有`world_projections.payload.present_connections`及其既有L4/L5逻辑来源；不新建物理表、字段、Schema、Migration、RLS/GRANT或持久化。若既有字段缺少必要的FindingRevision/G4-PL/evidence refs，先报告数据契约缺口并HOLD，不自行改造底层真源。
6. **定向测试：** 建立隔离Fixture单测/集成测试，验证同run/topic隔离、当下联系与历史关系分离、G4-PL/G5双门、缺证/撤权/失效空态、Demo不进入Live、无合格逐卡typed ref时不呈现。Fixture测试不得冒充生产正向证据。

### 5.2 仍然HOLD的事项

- **HOM-003依赖：** 真实Live逐卡typed objectRef@revision、source/evidence refs、G5资格/rights及topic隔离尚未完全闭合；HOM-009不得绕过HOM-003自行构造HOME卡片身份。
- **真实当下联系内容：** 本批未查询生产数据库，未取得可展示的Live present_connections样本及逐条G4-PL/G5链；不能宣称真实当下生活卡片已实现。
- **生产E2E：** 当前策略标记E2E无法验证；本批只读核验，不运行生产测试。隔离Fixture测试完成也不等于生产数据正向验证。
- **跨域依赖：** 原始策略未建立可验证依赖关系，A_G保持待核实；不得推定无依赖。除HOM-003外，需按代码实际引用确认L4/D04、L5/D05、G4/G5、Security和Persistence责任边界。

### 5.3 明确不准入范围

- 不重新设计HOME六视角、R4卡片、当下生活产品定位或B3既有present_connections语义。
- 不把`retrieve.ts` Agent检索路径直接改作HOME Live服务，不以`agent_context`或`story_seed`替代合格present_connections。
- 不创建第二HOME Feed、第二卡片真源、第二Agent/Runtime或新的生活推荐工作面。
- 不新增数据库表/字段、Schema、Migration、RLS/GRANT、Storage、Provider、Runtime、生产写入或部署。
- 不写入用户兴趣/个人数据，不将当下联系自动升级为历史事实、用户决定或推荐候选。
- 不以Demo fixture、静态主题文案、故事种子或G5父投影资格替代逐条G4-PL与证据链。
- 不解除G229 `G_HOLD_RETAINED`、E00、85 NOT_VERIFIED或任何正式Reviewer/专业Gate限制。

## 6. 依赖与验收完成条件

- **HOM-003：** 先完成/满足逐卡typed ref@revision、source/evidence refs、G5/rights与topic隔离；未满足前本项Live卡片呈现保持HOLD。
- **L4/D04：** 每条当下联系有稳定FindingRevision、来源/证据快照、明确的today_link/present_connections语义、适用范围/不确定性和G4-PL资格；不能以自由文案或无证据Prompt替代。
- **L5/D05：** 通过现有world_projection发布链进入G5 visual_stage，保持精确来源、同run/topic、purpose/scope/consumer和失效状态。
- **HOME FE/BE：** read-model bridge→home-feed action→HomeCardViewModel→HomeDiscoveryStage完整映射；焦点、来源、主题、轨道和C-01返回状态不被破坏。
- **验收：** 每个显示的当下联系可追溯到父对象/修订、FindingRevision、G4-PL、ClaimRevision/G3、Evidence、G5 visual_stage、rights/purpose/scope；无证据/撤权/资格变化时不显示；Live无数据诚实空态；Demo始终显式隔离。正式专业Gate独立签发。

## 7. 内部复核与本批结论

- 已交叉核对策略总表HOM-009原行、第四步I-1能力级审查矩阵第16行、第二步工程审计矩阵V5.04第69行、B3 V1.42 §3.1/H-01/H-02/§11.3.5—§11.3.6/§14/§19.20.4—§19.20.7、MHKA-02 §15.1、UX Contract §3.2、MHKA-03 §5、当前main HOME FE/BE/ViewModel/read-model代码及Demo E2E定义。
- 已确认设计依据完整，缺口是L4 present_connections到L5/G5 HOME卡片消费的工程映射，而不是需要重做产品设计。
- 执行方内部复核支持有限B线工程整改准入；不代替正式独立Reviewer或G4/G5专业Gate签发。
- 本批未修改代码/数据库/合同/生产数据；未运行测试或访问生产数据；E2E继续无法验证。HOM-003 Live卡片输入依赖、G229 G_HOLD_RETAINED及正式专业Gate限制保持。

## 8. 本批登记与结束状态

- 策略总表仅更新HOM-009原有四个步骤1.4字段：`step1_4_admission_status`、`step1_4_admitted_scope`、`step1_4_hold_or_limit`、`step1_4_report_locator`。
- 报告与策略表分别写入、分别回读，核对能力ID、准入结论、范围、限制、报告定位和Blob SHA。
- 本批完成后步骤1.4累计25/308；下一项按策略总表原始行序为HOM-010。
- 本批不修改B3正文、MHKA/PDW签收文件、应用代码、数据库、Schema/Migration、RLS/GRANT、Storage、Runtime、Provider、生产数据或部署。
