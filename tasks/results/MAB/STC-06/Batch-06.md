# 06｜来源、原件与研究资产

STC-03／来源权利。依赖 05 的项目身份。03 约束字节与备份，01 约束补证任务。只接现有来源链和资产库。STD-C14 交叉引用资产抽屉，STD-005 仅依既有投影核证，不加任务。

**本卡依赖**　依赖05项目、03合法原件、02运行身份。01负责恢复鉴权，先回读 CURRENT 既有 D00 批准及适用范围，09负责治理入口。现证不成立停在06，禁止提前操作09。

**主责能力（31）**　AST-002 AST-003 AST-004 AST-008 AST-014 DLG-001 DLG-002 DLG-003 GAT-001 GAT-002 GAT-003 KNO-002 KNO-003 KNO-009 KNO-011 KNO-020 KNO-021 KNO-023 STD-005 STD-B03 STD-R02 STD-R03 STD-R07 STD-R08 STD-R09 STD-R10 STD-R11 STD-R12 STD-R13 STD-R15 STD-R16

**[已有实现与余项](README.md#reuse)**　继承同项目原件、选源与批准登记，按CURRENT回读旧运行。领取令牌403只定位失败环节，先核02/03，再按幂等规则续办。未获成功回执不得推定研究或Gate已过。

**整卡准出**　接M5原专业完成来源登记、读取、观察、笔记、证据、补证、版本依赖与局部重算。原件仅元数据时同一项目补充合格材料，保留版本谱系并重验受影响授权。按生产协议§10核动态授权、D00—D02与G0—G2精确交接及反例，07接合格快照。 仅有元数据不能替代正文。L8线索按原合同处理。403须核02/03部署与绑定，旧运行、预算、幂等未清不得重发。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

- **正式生产（05/06）。** 按[生产协议 §10 第2项](../../../../specs/data-production/MoHen_Data_Production_Protocol.md)追踪 studio-production.ts、d00-approved-run.mjs、独立授权服务及 execution-authority.mjs。区分配置缺失、格式错误、输入不符和授权拒绝。核实原入口，缺接线按既有授权补齐。专案绑定仅作受控恢复，另以获准不同输入验证无逐项目改部署、错绑/过期/撤权拒绝及重试不重复。不得改写他项许可、自行签发或降低门槛。

## 本卡施工速查

**动工边界**　原 A 线设计范围 DLG-001 DLG-002 DLG-003 KNO-021。原保留、继承或补证范围 KNO-009 KNO-002 KNO-003 KNO-011 KNO-023 STD-005 STD-B03 AST-002 AST-003 AST-004。[按本卡筛准入](Sources.md#scope-filter)，后续明确授权仅覆盖对应动作；未列项也须核原限制。

**与07的交接**　用同一 Project/Root/Task 验证 UNBOUND → 真实来源绑定 → 合法读取 → 研究快照 → evidence_accept。按 API §13 回读决定与快照指纹；未绑定、撤权或版本改变时拒绝沿用旧决定。06交回执，07核消费，不另建确认表。

先核下表对应的现有回执，仍有差额才动工。左列定位原范围、代码与验收，右列核设计增量、限制和明细。中列是重点用例，整卡准出仍覆盖全部适用项。按 [专业合同索引](Sources.md#contracts) 取对应条款。

| 工作包 | 核差动作与预期结果 | 设计与明细 |
|---|---|---|
| [WP-G1-05](#wp-g1-05-scope) · 来源 | 核原 D00 批准范围，逐来源登记并用 Reader 读回精确位置。无权或仅元数据不得签发可用证据，留来源及读取结果。 | [资产 §21](../../../../specs/KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT.md) · [API §12](../../../../specs/API_TOOL_CONTRACT.md) · [阶段交接 §11.8.4](../../../../specs/data-production/MoHen_Data_Production_Protocol.md) · [逐项验法](#wp-g1-05-delta) |
| [WP-G1-07](#wp-g1-07-scope) · 证据 | 同 Root 补料后只重算受影响依赖。按 B3 §11.5.11.3.2 记录 U1 快照决定，刷新读回，快照变化后旧决定不得继续生效。 | [资产 §21](../../../../specs/KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT.md) · [API §13](../../../../specs/API_TOOL_CONTRACT.md) · [B3 §11.5.11.3.2](../../../../tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md) · [逐项验法](#wp-g1-07-delta) |

## WP-G1-05

**A18现行增量**：同卡末节 “A18 WP-G1-05 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g1-05-scope"></a>

**施工承接**　主核 16 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 继承核差｜KNO-002 KNO-003 KNO-009
- 核补充范围｜DLG-001 DLG-002 DLG-003
- 定点整改｜STD-B03 STD-R02 STD-R03 STD-R07 STD-R08 STD-R13
- 追溯不增项｜AST-002 GAT-001 GAT-002 GAT-003

**复用**　KNO-002 ← [WP-G7-04](Batch-03.md#wp-g7-04-scope)，KNO-003 ← [WP-G7-04](Batch-03.md#wp-g7-04-scope)，DLG-001 ← [WP-G7-04](Batch-03.md#wp-g7-04-scope)，DLG-002 ← [WP-G7-04](Batch-03.md#wp-g7-04-scope)，DLG-003 ← [WP-G7-04](Batch-03.md#wp-g7-04-scope)。共享证据按动作引用。

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- STD-R02 STD-R03 STD-R07 STD-R08 AST-002 KNO-009｜S-03、§19.8，按授权显示项目覆盖及截断，分开外部候选、L8线索和正式原件。核登记回执、哈希、来源与读取定位，未授权字节不落库。R02复用本人读取接口，仅补界面；R03账本按已核Schema，R07不把通用上传冒充来源登记，R08只在获准生产运行中写读取单元。
- DLG-001 DLG-002 DLG-003 KNO-002 KNO-003 GAT-001 GAT-002 GAT-003｜M5-01、§19.5/7，03供原件，02供执行身份。逐段核D00接收、D01读取单元、D02观察及G0—G2签发，错版或缺资格回责任阶段，不能用登记成功代签。

**原整改与关联范围**　STD-B03 STD-R13

- 依据见 B3 S-03@1385+6457、§11.8.7.2。
- 定位 `apps/web/app/studio/StudioWorkbench.tsx` → `apps/web/app/api/studio/attachments/route.ts` → `apps/web/app/api/studio/research-tasks/[id]/source-selection/route.ts` → `apps/web/app/api/studio/research-tasks/[id]/source-acquisition/route.ts` → `packages/data-access/src/private-source-registration-repository.mjs` → `packages/data-access/src/rights-actions.mjs`
- 搜索 `selectSource` L509、`acquireSource` L478。
- 手动上传、候选获取和用途视图缺接线。分别核九动作权利，合法获取后回读字节 SHA，追到 Source/Version/Raw、私有原件及 original_id。
- **验收**　上传与外部获取可追至同一版本和权利快照。来源不明、未授权、哈希不符不得登记成功，失败重试不重复登记。
- [整改原件](../MAB_第五步第二阶段WP-G1-05本阶段必做事项复核与第五批闭环报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G1-05_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G1-07 · REV-G1-07-01

**A18现行增量**：同卡末节 “A18 WP-G1-07 定点工程依据” 为本WP当前审计后依据；仍遵原卡及现行专业授权。

<a id="wp-g1-07-scope"></a>

**施工承接**　主核 15 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 继承核差｜KNO-011 KNO-023
- 核补充范围｜KNO-021
- 定点整改｜AST-003 AST-008 AST-014 KNO-020 STD-R09 STD-R10 STD-R11 STD-R12 STD-R15 STD-R16
- 追溯不增项｜AST-004 STD-005

**复用**　STD-R15 ← [WP-G1-04](Batch-01.md#wp-g1-04-scope)。共享证据按动作引用。

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- STD-005 STD-R09 STD-R11 AST-003 AST-004 AST-008｜S-03、§19.15—18，资料抽屉按准入展示阅读笔记、证据笔记与集合。抽查主张到原件的定位、反证与异主拒绝。私有候选与G5按需证据分开，反证比较不得自动裁决。07处理认识判断，禁止由笔记直接生成事实。
- KNO-011 KNO-020 KNO-021 KNO-023 AST-014｜S-03、§19.15，核资产版本、来源链、依赖和复用。替换一条来源仅重算受影响下游，未变化引用不改版，依赖未知不能放行。

**原整改与关联范围**　STD-R10 STD-R12 STD-R15 STD-R16

- 依据见 B3 S-03@1385+6457、§11.5.9。
- 定位 `apps/web/app/studio/StudioWorkbench.tsx` → `apps/web/app/api/studio/assets/route.ts` → `packages/data-access/src/studio-asset-repository.mjs` → `apps/web/lib/studio-research-read.ts`
- 搜索 `readStudioResearchProject` L64。
- 资料抽屉接13类资产的浏览、观察编辑、主动归档。补证透传 Task 快照，复用 Head/Revision、Link、UseEvent 与 CAS。暂停恢复由 01 负责。
- **验收**　保存后刷新仍可追原件、观察与补证任务。旧版本写入冲突不覆盖，拒绝越项目引用，重复归档不重复建资产。
- [整改原件](../MAB_第五步第二阶段WP-G1-07本阶段必做事项复核与第七批闭环报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G1-07_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-04、R-11。

## A18审计后现行工程定点依据（W6b；原卡承接增量）

本节承接唯一综合审计§12.14—12.15及原308策略表a18_现行字段，原WP/主责/顺序、已验正证与准入纪律不变。下列精确单元按原责任落位，每ID仅此一主记录，其余为配合/共享、保留或检验，不是新施工计划或根因计数。若有冲突，仅按现行正式专业合同、A17收窄、真实差额核定。先看本卡直接适用段和原角色/授权。原旧实现状态只作形成时证据。

<a id="wp-g1-05-delta"></a>

### A18 WP-G1-05 定点工程依据

**现行主核：16项。** DLG-001 DLG-002 DLG-003 KNO-009 KNO-002 KNO-003 STD-B03 STD-R02 STD-R03 STD-R07 STD-R08 STD-R13 GAT-001 GAT-002 GAT-003 AST-002 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W2a Protocol §11.8.4、KALC §21/Reader与合法来源、原D00已授权范围（须回读）及W4b L8具体合法D00接收候选。已有效原件/读回保留；无Registry/来源权利不启动，L8不扩大M5-01。

<details>
<summary>展开 WP-G1-05 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接16条；不是16个新工程任务）**：

- **S02-FINAL-03**（原E2；配合WP-G7-02）：Asset通用读写ACTIVE守门不一致；验法：在 apps/web/app/api/studio/ 下分测 assets/route.ts 的 GET（project_id 列表、browse 分页、revision_id 反查真实所属项目）、POST saveRevision 和 projects/route.ts 的 PATCH updateProjectTitle。按服务端实际项目重核主体、作用域和 ACTIVE。获准同主 ACTIVE 成功，停用后复用旧请求和错项目修订均不得读出资产或产生版本、标题变更。已有守卫复用，项目目录显示生命周期不等于可读资产。
- **WP-G1-05-S6-01**（原E3待精确合同）：Studio用户可读正式来源身份/版本/定位/rights及UNBOUND→Evidence→登记回执不全；验法：同Task精确来源登记、读取、权利与证据回执；UNBOUND不得装作合法；A17 E3已明确登记/来源投影＋具体D00运营接口校核：已获准项目内来源身份/版本/定位/权利、手动UNBOUND→正式绑定既有规则明确；实际登记入口/用户可读回执缺；仅确实未明的手动绑定字段/来源证明流程补设计；现行W2a §12.5 / AGENT_PRO KAD6.2 / Protocol §11.8.4 / 仅补精确委托/恢复、计划、源/Reader绑定；原已明确义务保留E。
- **WP-G1-05-S6-02**（原D2候选）：Commons/SHL/LOC/Wikisource适用范围、九类rights矩阵与资产动作具体绑定需定点核决；不将无授权provider缺代码判E；验法：逐来源授权、检索/读取/登记/引用许可与失败条件；A17 E2/E3已明Provider限制＋D3合法无授权路径候选：Commons retrieval-only、LOC/Wikisource无Registry授权明确，不开放；逐来源用户不可用原因和合法人工入账策略若缺才D，不为未批准Provider补工程；现行W2a §12.5 / AGENT_PRO KAD6.2 / Protocol §11.8.4 / 仅补精确委托/恢复、计划、源/Reader绑定；原已明确义务保留E。
- **WP-G1-05-S6-03**（原E3待精确合同）：来源选择未充分绑定当前任务与用户、阅读空间精确定位、Commons discovery与检索only边界；验法：合法任务与来源定位回执，已批准检索边界不可越过；A17 E3既有任务/来源绑定＋HOLD：选择不是取得；源/Task/Actor/locator逐项绑定已明，Commons discovery违反限制；缺合法Provider仍拒绝。
- **STD-R07-S6-01**（原E1/E3）：E1/E3；验法：从合法UNBOUND原件用户明确补齐来源身份/版本/定位/权利与证明，复用既有登记真源并返回BOUND回执；未核权仍unknown/deny，不越G0；现行W2a §12.5 / AGENT_PRO KAD6.2 / Protocol §11.8.4 / 仅补精确委托/恢复、计划、源/Reader绑定；原已明确义务保留E。
- **STD-R08-S6-01**（原E1/E3/HOLD及D3校准）：E1/E3/HOLD及D3校准；验法：仅按B线获准原件预览/定位草稿，逐请求权利及同精确修订，正式ReadUnit仅授权Worker；具体适配器须按专业合同和单独许可，不能由浏览器伪造，不再重做多载体整体设计；现行W2a §12.5 / AGENT_PRO KAD6.2 / Protocol §11.8.4 / 仅补精确委托/恢复、计划、源/Reader绑定；原已明确义务保留E。
- **DLG-002-S6-01**（原E1/E3/HOLD；D3限物理具体适配器候选；配合WP-G1-07）：STD-R08实读B3 §19.5.2—.9已具Reader逻辑/质量/定位合同；撤多载体方法全缺D2/D3判断；验法：按获准载体类型明确定位、读取输出/质量及缺页/不可读/低置信处理与验收；不擅增外部OCR或未授权来源；现行W2a §12.5 / AGENT_PRO KAD6.2 / Protocol §11.8.4 / 仅补精确委托/恢复、计划、源/Reader绑定；原已明确义务保留E。 **现行定点纠偏：** STD-R08实读B3 §19.5.2—.9已具Reader逻辑/质量/定位合同；撤多载体方法全缺D2/D3判断。
- **KNO-002-S6-01**（原E3/E5候选；配合WP-G1-07）：E3/E5候选；验法：按既有ReadRun/ReadUnit/质量回执、错误定位补读与引用核验，禁止重复原件真源；多载体设计引用DLG002；A17 E5＋具体工程差额按明确合同：读取质量/定位/异常和交接逻辑已有；历史0质量记录不能单证未实现，精确当前读回/补读链有待验，保留历史单原件真实签发。
- **GAT-001-S6-01**（原E2/E5与来源前置）：E2/E5与来源前置；验法：复用既有独立签发及授权链；真实原件/来源版本/许可、用途范围、Owner归属、Reviewer及依赖同源绑定，缺权/撤权/错版须拒；有效Credential须独立验证，不能用历史G0回执推全链。
- **GAT-002-S6-01**（原E3/E5与证据范围）：E3/E5与证据范围；验法：同一原件版本、ReadRun/ReadUnit及质量方向/粒度/Locator/Checksum/修正/交接与G1审计可回读，合法来源/范围/签发身份及异常/复审分离；按证据明确当前失效原因。
- **AST-002-S6-01**（原E3/E5）：E3/E5；验法：按KALC §10/16、B3 S-03精确保存来源版本、原件页/图幅或明确未定位及持有/展示权，真实回读/引用/撤权，UNBOUND不能赋G0；不造第二锚点。
- **RC-REVIEW-21.a**（原E4/HOLD）：原件元数据与Storage字节匹配/合法权利前置不足；验法：按合法来源/校验版本/字节hash和存储匹配补足，不读未授权正文，不把101原件数当正向。
- **DLG-003-S6-01**（原D2/E3待分；配合WP-G1-06/WP-G1-07）：D2/E3待分；验法：定位现行可施工观察字段和用户审查要求、明确遗漏合同及合法同源观察/证据/撤回/恢复；仅明确义务交工程；A17 E3/E5已有主体设计；D3仅未明具体执行绑定：D02对象、结构树/声音/证据、候选审查、角色、异常、回读/验收已经明确；不增加整套D02工作台设计任务；确需新方法物理绑定才定点D；现行W2a §12.5 / AGENT_PRO KAD6.2 / Protocol §11.8.4 / 仅补精确委托/恢复、计划、源/Reader绑定；原已明确义务保留E。
- **GAT-003-S6-01**（原E3/E5）：E3/E5；验法：保留真实G2局部签发；同一材料Evidence@Revision、引文原文/来源、反证、独立性、质量与晋级状态，验证当前授权及来源拒绝；禁止将G2 PASS直接当知识事实。
- **KNO-009-S6-01**（原E3/HOLD；配合WP-G6-03）：E3/HOLD；验法：显式贡献或撤回只走既有资产与来源候选，合法D00核准后才进入L0，不把同意/兴趣/线索当历史事实；现行W4b §12.11 / Personal V1.2 §9 / SECURITY §12.2.2 / L5_L8 §6 / API §17 / 个人权利/保留清除和真实同意/D00具体设计；真实政策/生产、L7/8公开/贡献准入未获证。
- **S02-FINAL-09**（原RELATION；配合WP-G7-02）：STD-R02 G1-05已定位；S02功能及G7安全分责；验法：以精确项目读授权验收，G7不另建功能WP。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：DLG-007-S6-01→WP-G7-05；KNO-001-S6-01→WP-G7-04；KNO-011-S6-01→WP-G1-07；WAT-020-S6-01→WP-G3-03；S01-FINAL-09→WP-G1-03；S01-FINAL-10→WP-G1-04；S02-FINAL-01→WP-G7-02；S02-FINAL-07→WP-G7-02；S02-FINAL-08→WP-G1-03；S03-FINAL-01→WP-G1-03；S03-FINAL-09→WP-G1-03。

**API原逐ID核验入口**（同一服务只做一次；源handler兼容、真实角色/对象/负例；未准入不运行）：
- API-037 GET /api/studio/research-tasks/:id/materials（P/E5）：真实research-read，503 HOLD、no-store；S-03/AST-003/004；精确源和材料状态；原动作 API-037→FA-019-01。 [查路由](../../../../apps/web/app/api/studio/research-tasks/[id]/materials/route.ts)
- API-049 POST /api/admin/assets/candidates（P/E2_CANDIDATE）：候选标题kind与自由来源/许可字段，缺显式Actor/版本/幂等；不证明正式资格；A17 E2候选：addAssetCandidate仅登记public.assets status=candidate，非自动Gate。title/kind/free source/许可字段、无具名Actor/版本/幂等现证；合法候选字段对应源登记规范，不扩大正式资格；原动作 API-049→FA-058-01。 [查路由](../../../../apps/web/app/api/admin/assets/candidates/route.ts)
- API-063 POST /api/studio/attachments（P/E5）：真实私有字节、项目、幂等、Owner token及源绑定；不自动授权公开；S-03/AST-002；hash、恢复和权利；原动作 API-063→FA-015-02/FA-X-011。 [查路由](../../../../apps/web/app/api/studio/attachments/route.ts)

**U07动作验收引用**（不是授权或新增旧页面；按原ID对应真实业务行为正反例）：
- FA-015-02 上传/关联合法材料附件 [P/HOLD]：S-03/AST-002/MH-A09-E4-001；关联API-063。
- FA-019-01 按类别浏览研究筛选素材 [P/E3]：AST-002—008/AST-014/S-03，合法来源引用；关联API-037。
- FA-058-01 登记新的候选资料 [P/E2_CANDIDATE]：A-02/S-03/API049；关联API-049。
- FA-X-006 关键历史素材分类标签 [P/E3]：S-03/AST-002—008。
- FA-X-011 画面建议缩略图后的加号 [HOLD]：AST-010/API042/072；关联API-063/API-072/API-042。

**API035 来源域主承接（WP-G7-04/03及权限配合）：**
- API-035 GET /api/studio/materials/:id（E2_CANDIDATE）：guardRoute(null,null)仅认证，public.assets按id读元数据，无对象Owner/资格/版本检查；A17 E2候选：guardRoute(table=null)只认证；SQL public.assets按id取元数据。实际合法公开域、DB权限来源需核，不能声称私有数据泄露；按真实作用域/对象资格、最小字段验证；原动作 API-035→FA-019-02。 [查路由](../../../../apps/web/app/api/studio/materials/[id]/route.ts)
- FA-019-02 展开素材证据与使用权 [P/E2_CANDIDATE]：AST-002/004、AUTH-02、API035；关联API-035。

</details>

[回到 WP-G1-05 施工范围与验收](#wp-g1-05-scope) · [统一准出](README.md#card-close)

<a id="wp-g1-07-delta"></a>

### A18 WP-G1-07 定点工程依据

**现行主核：15项。** KNO-020 KNO-011 KNO-021 KNO-023 STD-005 STD-R09 STD-R10 STD-R11 STD-R12 STD-R15 STD-R16 AST-003 AST-004 AST-008 AST-014 逐项查同一现行策略CSV的a18_字段与原准入，原卡实现和已验正证只复用、不重做。

**新增适用权威及具体边界**：W2a精确source/Reader/L1/L2与集合引用、W2b1依赖/P08、W2b2 U1/I回读；保留原材料记录、R15/R16已有规则，精确locator/权限/依赖修订，不写新图真源。

<details>
<summary>展开 WP-G1-07 本包逐项核差与验法（按编号查，历史判断以当前合同及证据校正）</summary>

**原A16精确责任单元（原位承接15条；不是15个新工程任务）**：

- **KNO-021-S6-01**（原D3候选；配合WP-G5-05）：D3候选；验法：现有图中精确边合同及LEGACY_UNPINNED处理、正反影响集合；不能弱匹配名称补历史；A17 E3/E4；D3仅精确物理绑定候选：依赖图、精确端点和传播义务已明；964旧边不可猜，现物理写/回读/资产绑定实际缺口和LEGACY_UNPINNED隔离；不再造图；现行W2b1 §12.6 / AGENT_PRO KAD6.3 / P5 §9.6—9.7 / W/A/P真实method/job/input/output与目标consumer、P08精确闭包；旧候选与真实运行/权限依然各自HOLD。
- **KNO-023-S6-01**（原E3/HOLD；配合WP-G5-05）：E3/HOLD；验法：按批准现有任务/队列/Receipt真源，精确集合/幂等/失败及资格重签、未影响保持；未授权方法保持HOLD。
- **AST-003-S6-01**（原E3/E5）：E3/E5；验法：复用studio-research-read与observation写入，按KALC §10/16恢复精确ReadUnit@Revision/locator、方法与限制；无源、错版、撤权拒绝；验证手动编辑/重开及CAS，不重复自动笔记。
- **WP-G1-07-S6-02**（原E3）：R09/R11私有Claim→Evidence及反证比对未接（与I01读模型共依赖，非重复后端任务）；验法：共用合法读模型，具体阅读、比对、反证回查。
- **KNO-011-S6-01**（原E3/E4候选；配合WP-G1-05/WP-G1-09/WP-G1-08）：E3/E4候选；验法：按§19.15/19.18同精确Revision/字节/定位、证据出处反查与下游来源回读，缺链接诚实降级，勿人工猜填存量；A17 E3/E4限定＋待验：合法精确双向谱系、源Version/Raw/ReadUnit/Evidence/Claim/WorkRevision设计已有；现旧版本边和locator验证不足，具体工程差额与撤权传播分别。
- **AST-004-S6-01**（原E3/E5）：E3/E5；验法：现有AssetRevision/源引用内精确原句、位置、说话者/转引、反证、版本权利及撤权，保存回读，不把候选变正式L2。
- **WP-G1-07-S6-05**（原E2待精确合同）：AST004 L2定位与引用内容冲突未严格校验；验法：已明确引用与locator约束须拒绝或显式标识不匹配；A17 E2现行精确L2合同：原句位置、声音/转引/反证、精确锚点与内容冲突已有约束，不能任意接受通用JSON；按已明字段进行校验，不新增第二证据模型。
- **WP-G1-07-S6-01**（原E2）：R10笔记可重绑来源使读解证据追溯丢失；验法：来源不可静默重绑；变更创建新修订且保留证据链。
- **WP-G1-07-S6-04**（原D2/E3待分）：R15同任务补料局部重算及同源恢复；R16/AST008成员顺序快照与还原需独立状态合同；验法：先保存 A@1、B@2 的精确成员引用及已支持的顺序，补料产生 A@2，旧快照仍指 A@1；撤销 B 权限后回读须限制该项，不重绑新版。R15 仅重算受影响项；R16 在原已支持顺序的范围验恢复，不增手动排序功能；A17 E3已有补证/集合规则；D3仅确需精确顺序语义：R15补证版本/原Task/快照、R16正式跨L引用与逐项验权已有；精确服务器验证与回读是E；一般成员顺序如未明确用户必须编辑/还原，先确认适用再D，禁止新表；现行W2b2 §12.7 / H1H2H3 §5 / KALC §22 / API §13 / 阶段判断、导演/媒体、精确版本/预检/投稿/续研按新合同；旧实际媒体/专业门未解除。
- **STD-R15-S6-01**（原E2/E3；配合WP-G1-04）：E2/E3；验法：按安全Checkpoint策略核用户请求/原因及真实回执；服务端核Task/Project/Owner/Checkpoint，保存精准Revision并回同Task合法补证重评、局部重算；不得伪造或越权。
- **STD-R16-S6-01**（原E1/E3及字段校准）：E1/E3及字段校准；验法：显式保存合法当前任务完整结果快照、权威Checkpoint/精确Source/ReadUnit/Evidence/子资产与hash，区分源对象数/ref数，刷新读回、历史/UseEvent、下游精确引用；不另建research_result类型。
- **AST-008-S6-01**（原E3/E5）：E3/E5；验法：复用已有归档和AssetRevision，成员typed refs/精确版/顺序、源和Task快照，回读与逐成员权利/资格失效；不复制、批量晋级成员。
- **WP-G1-07-S6-03**（原E3）：R12 History/UseEvent API有而界面未接；验法：从当前资产打开历史和使用记录，选择旧修订后只展示其来源及实际使用事件。撤权重开不返回私有详情，空记录与加载失败分开。
- **AST-014-S6-01**（原E3/E5）：E3/E5；验法：以既有历史、UseEvent、Owner/目标Project权限和逐动作权利复用精确版本；证明KAD5两主题真实合法A→B复用，拒绝跨Owner/用途越权，不复制真源。
- **KNO-020-S6-01**（原E3/E4候选；配合WP-G7-04）：E3/E4候选；验法：精确AssetRevision与字节/来源/依赖/权利绑定，unknown默认拒绝，合法权利变化影响消费且版本保留；仅有合同的欠接线归工程；A17 E3/E4限定：资产精确身份/权利/freshness/Storage应分别验证；全unknown合法拒绝与未实现不同，物理链/依赖验证按已明范围。

**共用/配合引用**（只核本WP实际端口及独立验法，不重复源实施）：KNO-016-S6-01→WP-G1-09；KNO-012-S6-01→WP-G1-09；DLG-002-S6-01→WP-G1-05；KNO-002-S6-01→WP-G1-05；DLG-003-S6-01→WP-G1-05；WAT-011-S6-01→WP-G3-01。

</details>

[回到 WP-G1-07 施工范围与验收](#wp-g1-07-scope) · [统一准出](README.md#card-close)
