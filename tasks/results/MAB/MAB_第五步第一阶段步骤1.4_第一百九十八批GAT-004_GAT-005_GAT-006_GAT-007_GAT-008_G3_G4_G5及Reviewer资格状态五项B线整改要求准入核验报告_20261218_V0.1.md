# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百九十八批GAT-004—GAT-008五项B线整改要求准入核验报告

- 日期：2026-12-18（UTC+8）；仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 执行计划：PLAN V5.69 §4.2第一阶段步骤1.4；起始main HEAD：`fcc7aa86bf22f2039b449bde29aff90f8423c95d`；执行协议：TASK_EXECUTION_PROTOCOL V0.5
- 原始顺序：GAT-004（策略表原始行268）→ GAT-005（269）→ GAT-006（270）→ GAT-007（271）→ GAT-008（272）。五项连续且同属GAT资格/独立Reviewer领域，共享Gate服务、资格表与生产证据；逐项判断、分别登记。
- 起始断点：GAT-001—003已在第一百九十七批按原始行265—267保持C类；本批五项步骤1.4字段全空；GAT-009为原始行273，必须等本批之后处理。
- 本批只准入B线整改要求，不准入代码执行；未修改应用代码、API、Schema/Migration、DB、RLS/GRANT、Storage、Runtime、生产数据、环境变量或部署；未运行测试/E2E/生产操作；未调用Provider、未产生费用。

## 一、固定证据与B3稳定条款定位

| 来源 | Blob SHA | 用途 |
|---|---|---|
| B3 V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee | G3/G4/G5资格判据章节、Gate责任和验收层级 |
| 第四步II-1 35项B3审查矩阵 | ac7a7a588f87de50ee4d0dd74717068da0b1c2bc | GAT-004—008能力级设计依据完整性 |
| 第三步229项G类HOLD矩阵 | 04f150a155029868168e07b00e9bb4854cdf2b7e | 86/G229/A_G状态及Production证据限制 |
| GAT批次8A继承/生产验证必要性报告 | ae82a992ab8de130118198281972cacf480a3678 | 第二步工程差异及第三步真实生产验证必要性 |
| Gate资格读取数据层 | 7e120c7a33b13615cd88d41e7d65698cc656670d | 当前资格、Reviewer binding与撤销状态读取 |
| G3资格恢复校验 | a9e5849a08e780a80f9ea18fdd4387c90838bcbe | D04消费前精确claim_revision/G3资格 |
| G4资格恢复校验 | 85f8bed8d4c68baa959f5aaf4d2e38f9d4bf10a5 | D05消费前精确finding/G4资格 |
| G5发布Adapter | 9f44c5886422beedb164bf6139db6df8fc39bf40 | 六类L5候选、P01—P08边界与G5独立审核 |
| AdminWorkbench | ec6ff6b5bdac92bdab8c5a3023021f30188b2586 | Admin只读Gate时间序，禁止代签 |
| 独立Gate决策处理器 | 593340330fbdb49a1ec5608311c65cc044cbcd55 | Reviewer身份、binding、决定及审计 |
| 独立Gate当前资格处理器 | 0a5777ba7f6844e8a5a2c1734ce3bf0151c9f092 | Consumer身份和当前资格精确读取 |
| 独立Gate撤销处理器 | c47b5ca35de3697e26669b46aa281908bb32b5ee | Reviewer撤销、理由与阻断回执 |
| 独立Gate服务 | cc2f63d4cfee92bd3ddd7605a50f89b23d4040e3 | /decide、/revoke、/current隔离服务 |

**B3稳定ID纠正**
- GAT-004—008原策略行的`current_B3_stable_clause_id`是“按能力ID/专业Mapping稳定身份定位”占位文字，并非稳定条款ID。
- B3 V1.42稳定条款索引中，直接覆盖G0—G5专业Gate与Owner签收层级的共享稳定条款为`B3-CL-ACC-001`（第7—8章）。
- 本批将五项的当前稳定条款ID修正为`B3-CL-ACC-001`；各项原有B3能力判据章节定位保留，并追加第7—8章作为共享验收/责任层级定位。
- 该共享稳定条款不冒充G3/G4/G5各自独立业务Mapping；308×11的A_G=G及11领域E00继续保留，不建立虚假Mapping边。

## 二、共同工程与生产边界

- FE：Admin近期Gate决策时间序只读显示`gate_code/result/current_valid`、签署身份类型和时间；明确不代签G0—G5。未发现独立Reviewer对G3/G4/G5候选、精确修订、用途、范围、消费者和政策版本执行正式审查/签署/拒绝/撤销的产品工作台。
- BE：G3/G4恢复校验器分别绑定精确`claim_revision_id`/`finding_id`、job、Reviewer binding、consumer、Gate audit、artifact revision和有效期；独立Gate service提供隔离`/decide`、`/revoke`、`/current`。这些代码不证明服务已在Production部署或凭据有效。
- DATA：`gate_candidates`、`gate_audits`、`qualification_current`、`gate_reviewer_bindings`、`gate_policy_versions`保存资格候选、主体、修订、用途/范围、Reviewer、决定、有效期、撤销和依赖指纹；本批未查询生产DB，不将main迁移/Schema定义当作生产应用证明。
- Web `/api/internal/gate-review`仍是Preview专用入口，Production禁用；Admin只读时间序不是专业Reviewer签发界面。
- GAT-004—006第三步86 PASS按既有样本范围继承；GAT-007第三步86 NOT_VERIFIED；GAT-008第三步86 PASS。五项均G229=G_HOLD_RETAINED、A_G=G、11领域E00、85/79=NO、E2E无法验证。
- MAB项目级外部Reviewer门槛已按Owner裁决取消；G0—G5专业Gate Reviewer独立签署职责不变。

## 三、逐项核验与B线整改要求

### GAT-004｜G3历史世界资格

- **设计依据：** B3 V1.42 §1.1、§2.1、§3.2；G0—G5 Machine Gate Contract G3/§3.1；KALC D03。B3-CL-ACC-001作为共享Gate/Owner验收层级。
- **FE缺口：** 缺独立Reviewer针对精确claim_revision审查事实、实体、事件、关系主张、用途/范围并签署/拒绝的正式页面。
- **BE缺口：** `d04-g3-qualification.mjs`已精确校验D03 claim revision及G3 PASS；D03核心AI抽取未实现，候选供给受上游HOLD约束；Production服务/Reviewer签署未验证。
- **DATA边界：** world.claim_revisions、entities/events/relations及Gate资格表已定义；生产候选与真实签署数据回执未核实。
- **第三步：** 86 PASS（样本范围继承、不重测）；85/79 NO；G229 HOLD；A_G=G；11领域E00。
- **结论：** `B_REMEDIATION_REQUIREMENT_SPECIFIED_ONLY`。B线要求补G3 Reviewer页面、Production独立Gate服务/凭据与签署/拒绝/撤销回执，并打通D04仅消费当前有效G3资格；D03候选供给是上游依赖。代码实施待依赖核验、Owner最终验收及Runtime专项授权。

### GAT-005｜G4人文解释资格

- **设计依据：** B3 V1.42 §1.1、§3.1、§3.2；G0—G5 Machine Gate Contract G4/§3.2；KALC D04。B3-CL-ACC-001作为共享Gate/Owner验收层级。
- **FE缺口：** 缺Reviewer逐条审查finding、比较、替代解释、反证、当下联系及用途边界并签署/拒绝G4的正式页面。
- **BE缺口：** `d05-g4-qualification.mjs`已精确校验D04 finding与G4 PASS；D04 AI推理N01—N06未实现，缺真实finding候选；Production服务/签署未验证。
- **DATA边界：** meaning.claim_revisions/finding revisions及Gate资格表已定义；生产解释候选、签署/撤销记录未核实。
- **第三步：** 86 PASS（样本范围继承、不重测）；85/79 NO；G229 HOLD；A_G=G；11领域E00。
- **结论：** `B_REMEDIATION_REQUIREMENT_SPECIFIED_ONLY`。B线要求补G4 Reviewer页面、Production独立签署/撤销与D05当前资格消费回执；D04 N01—N06候选生成是上游依赖。代码实施待依赖核验、Owner最终验收及Runtime专项授权。

### GAT-006｜G5公开消费资格

- **设计依据：** B3 V1.42 §1.1、§3.2、§3.3；G0—G5 Machine Gate Contract G5/§3.3；M5 Publication/PublishedPointer合同。B3-CL-ACC-001作为共享Gate/Owner验收层级。
- **FE缺口：** 缺Reviewer针对指定L5分面、精确修订、用途/消费者及上游资格执行G5审查/签署的正式页面；作品审核Reviewer不能替代专业G5。
- **BE缺口：** D05发布链要求当前G5、精确artifact revision、purpose/scope/consumer和上游依赖指纹；P01—P07组合生成尚未实现，P03/P06明确HOLD。P08失效分析是独立控制职责，不应混作P01—P07发布生成。
- **DATA边界：** published_pointers、六类L5候选和Gate资格表已定义；六类投影生产覆盖不完整，生产资格快照/撤销记录未核实。
- **第三步：** 86 PASS（样本范围继承、不重测）；85/79 NO；G229 HOLD；A_G=G；11领域E00。
- **结论：** `B_REMEDIATION_REQUIREMENT_SPECIFIED_ONLY`。B线要求补G5 Reviewer页面、六类L5候选/投影的生产供给、按visual_stage与agent分面独立资格消费及撤权即时失效回执。代码实施待D05依赖核验、Owner最终验收及Runtime专项授权。

### GAT-007｜独立Reviewer决策

- **设计依据：** B3 V1.42附录A.1、附录C.1、§3.4、§3.1及B3-CL-ACC-001共享Gate/Owner验收层级。
- **FE缺口：** Admin仅显示只读Gate时间序；缺Reviewer查看候选、精确修订、用途/范围/消费者/政策版本并签署、拒绝、撤销的正式产品页面。
- **BE现状：** 独立Gate service有隔离signer/reader pool和`/decide`、`/revoke`、`/current`；Web Preview route不是Production Reviewer入口；独立服务部署/凭据未核实。
- **DATA现状：** gate_reviewer_bindings、credentials、gate_candidates、gate_audits、qualification_current及policy_versions已定义；生产服务账户与Reviewer真实签署记录未核实。
- **第三步：** 86 NOT_VERIFIED；原因是存在历史APPROVED记录但未证明决策者身份/独立Reviewer归属，QA样本账号同时有operator与reviewer角色，Gate审计为machine signer；85/79 NO；G229 HOLD；A_G=G；11领域E00。
- **结论：** `B_REMEDIATION_REQUIREMENT_SPECIFIED_ONLY`。B线要求补独立Reviewer工作台、服务端Session派生身份、Reviewer binding/凭据、决定/拒绝/撤销及审计回执；不得把Operator/Owner/Agent/机器签发当独立Reviewer。86保持NOT_VERIFIED，不重复搜索同一历史来源；新生产身份映射/真实回执出现后才定点复核。代码实施待Owner最终验收及Runtime专项授权。

### GAT-008｜资格状态管理

- **设计依据：** B3 V1.42附录A.1、§1.1、§7.1、§3.2及B3-CL-ACC-001共享Gate/Owner验收层级。
- **FE缺口：** Admin只读决策列表只显示部分result/current_valid；缺完整资格工作区呈现PASS/HOLD/REJECT/REVOKED/UNASSESSED、原因、范围、上游依赖、历史版本、撤销事件及合法重审操作。
- **BE现状：** control.gate_result支持五态；独立Gate handlers支持decide/revoke/current；current_qualification_is_valid按current_valid、decision_origin、Reviewer binding、内容修订/依赖快照和策略判定。Web legacy revokeGate明确返回HOLD，只有独立Gate service可撤销；部署状态未核实。
- **DATA现状：** gate_audits追加式保存结果/原因/签署时间/current_valid/supersedes；qualification_current提供当前资格投影，五态和撤销/重签审计模型已实现，不重建数据层。
- **第三步：** 86 PASS（样本范围继承、不重测）；85/79 NO；G229 HOLD；A_G=G；11领域E00。
- **结论：** `B_REMEDIATION_REQUIREMENT_SPECIFIED_ONLY`。B线只补完整状态管理UI、合法撤销/重审入口和当前/历史/失效原因投影；复用现有资格数据真源，不新建状态表。代码实施待Owner最终验收及Runtime专项授权。

## 四、策略总表写入与顺序核验

- 本批严格按原始行268→272完成GAT-004—GAT-008；GAT-009原始行273是下一项。
- 五项均登记B线整改要求准入，但没有任何一项获得本批代码实施授权。
- 仅写入五项各自四个步骤1.4字段，并将五项占位文字`按能力ID/专业Mapping稳定身份定位`修正为真实共享稳定条款`B3-CL-ACC-001`；具体能力判据仍按原有B3章节定位。未修改分类、FE/BE/DATA、86状态、85/79、G229、A_G、依赖或其他字段。
- 本批后正式步骤1.4累计271/308；策略表37项四字段全空，均从GAT-009（原始行273）及之后开始；部分写入行0。
- 86 PASS只继承既有样本范围；GAT-007保留86 NOT_VERIFIED；五项G229 G_HOLD_RETAINED、A_G=G、11领域E00、E2E无法验证保持。
- 不把B线整改要求准入解释为代码实施授权；须待依赖核验、Owner项目级最终验收及Runtime专项授权。G0—G5专业Gate Reviewer独立签署职责不变。
- 未修改应用代码/API/Schema/Migration/DB/RLS/GRANT/Storage/Runtime/生产数据/部署；未执行Reviewer签署/撤销/资格消费；未运行测试/E2E/生产操作；未调用Provider、未产生费用。
- 本批原子写入：本报告、策略总表、progress、CURRENT、PLAN V5.70、AUTHORITY_INDEX导航指针。提交后逐文件回读，提交SHA由Git历史核验，不在本报告自引用。
