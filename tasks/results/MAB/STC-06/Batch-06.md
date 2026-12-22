# 06｜来源、原件与研究资产

STC-03／来源权利。依赖 05 的项目身份。03 约束字节与备份，01 约束补证任务。只接现有来源链和资产库。STD-C14 交叉引用资产抽屉，STD-005 仅依既有投影核证，不加任务。

**依赖与并行**　依赖05项目、03合法原件、02运行身份。01负责恢复鉴权，09提供D00运营授权动作。

**主责能力（31）**　AST-002 AST-003 AST-004 AST-008 AST-014 DLG-001 DLG-002 DLG-003 GAT-001 GAT-002 GAT-003 KNO-002 KNO-003 KNO-009 KNO-011 KNO-020 KNO-021 KNO-023 STD-005 STD-B03 STD-R02 STD-R03 STD-R07 STD-R08 STD-R09 STD-R10 STD-R11 STD-R12 STD-R13 STD-R15 STD-R16

**[已有实现与余项](README.md#reuse)**　继承同项目原件、选源与批准登记，按CURRENT回读旧运行。领取令牌403只定位失败环节，先核02/03，再按幂等规则续办。未获成功回执不得推定研究或Gate已过。

**整卡准出**　接M5原专业完成来源登记、读取、观察、笔记、证据、补证、版本依赖与局部重算。原件仅元数据时同一项目补充合格材料，保留版本谱系并重验受影响授权。按生产协议§10核动态授权、D00—D02与G0—G2精确交接及反例，07接合格快照。 仅有元数据不能替代正文。L8线索按原合同处理。403须核02/03部署与绑定，旧运行、预算、幂等未清不得重发。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

- **正式生产（05/06）。** 按[生产协议 §10 第2项](../../../../specs/data-production/MoHen_Data_Production_Protocol.md)追踪 studio-production.ts、d00-approved-run.mjs、独立授权服务及 execution-authority.mjs。区分配置缺失、格式错误、输入不符和授权拒绝。核实原入口，缺接线按既有授权补齐。专案绑定仅作受控恢复，另以获准不同输入验证无逐项目改部署、错绑/过期/撤权拒绝及重试不重复。不得改写他项许可、自行签发或降低门槛。

## WP-G1-05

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
