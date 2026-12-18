# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百七十五批STD-R05单项施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0；分支：main
- 执行计划：PLAN V5.43 §4.2第一阶段步骤1.4
- 起始main HEAD：580bde378a60f76bee813edd9693cc03b7ee9447
- 批次：第一百七十五批；STD-R05｜内外Agent协作；策略总表原始行171。
- 批次性质：只读施工准入核验。未调用外部Provider、未产生费用、未运行测试/E2E/生产操作；未修改应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime、生产数据、环境变量或部署。

## 一、当前断点与历史追溯

- PLAN V5.43/CURRENT已完成顺序纠偏：正式完成232/308；39项历史断档正式完成28/39，剩余11项；下一项STD-R05（原始行171）。
- 原第一百七十四批D06/D07预审已撤销正式登记，不计入完成数；其报告仅保留为预审证据。当前按原始行171恢复执行。
- 39项历史追溯矩阵第十一批明确STD-R05此前无正式步骤1.4报告、策略表四字段为空；前序第二步、第三步和第四步成果不能替代本步骤准入。
- 本批完成后步骤1.4累计233/308；39项历史断档正式完成29项，剩余10项；策略表四字段全空能力由76项降为75项，其中10项属于剩余断档，另65项位于MOH-001及之后。

## 二、固定入口与共享证据Blob SHA

| 来源 | Blob SHA | 本批用途 |
|---|---|---|
| PLAN.md | 462065279552f4ea30c5a02492c02752c07063c0 | V5.43；步骤1.4范围、原始顺序及纠偏状态 |
| CURRENT.md | d355544f55c89eb00f4a4fb30fecbce2e99d5e0d | 正式断点232/308、下一项R05 |
| AUTHORITY_INDEX.md | 15a95749f2d3d9419883502927ddb74726729e95 | 权威导航 |
| progress.md | add607ffe686364b555ac26f0b327bff231fb808 | 顺序纠偏与前序正式批次 |
| 唯一308项策略总表 | c6d90dd0da1a5d127b1d8f8bf4941e1f66975e3b | 原始行171 STD-R05；四准入字段原为空 |
| 39项历史追溯矩阵 | 6a3bd69f7802cde3ebb1dd81c3be77464c33ffb2 | 第十一批R05历史 |
| 第二步工程审计矩阵 | af0ac32e5f0c4933ac72cd8998d7d656a8775c10 | R05 FE/BE/DATA/E2E原始证据 |
| 第四步衔接审查报告 | 8f6974df6d250174566835d6b5ffbc4208f9994b | 委托/执行治理基础与真实多Agent生产证据缺口 |
| B3全平台工程施工图册V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee | Studio研究计划、委托、执行授权、候选回传和证据责任 |
| MHKA-04 | 1adfc849a2643deea5bf4bbf6c76464808df9a83 | Agent与专业能力边界、人工决策和不可越权要求 |

## 三、当前main工程证据

| 文件 | Blob SHA | 核验事实 |
|---|---|---|
| apps/web/app/studio/desk/ResearchPlan.tsx | 594cb10fb2f63aeeee2206f3592090ec29091aaf | L6—L53显示研究计划节点、委托状态、回执、恢复和撤销；保存提示明确“计划尚未执行”，外部授权/预算核准前不能继续 |
| apps/web/lib/studio-plans.ts | bb6e1d9b0c26c6f4dc872c512f4f37459892232f | 生成reuse/delegate/receive-candidate/existing-production DAG；保存ResearchPlan资产及Delegation；固定external_processing DENIED、budget 0、allowedActions prepare_candidate，返回HOLD/execution_authorized=false |
| apps/web/lib/studio/provider-dispatcher.ts | 55246b5a56ffc2b748ec2c2099d92cf2a4044365 | 真实Provider派发必须有一次性授权句柄、外发GRANTED、逐来源rights允许、足额预算、模型价格和输入哈希绑定；失败关闭、不自动重试 |
| apps/web/lib/studio-execution-authority.ts | 9e0266996a374a8b7ad57799f1a108b8db155297 | 明确只在本地隔离环境生效，不授权生产部署、不签Gate、不接触生产密钥 |
| packages/data-access/src/studio-delegation-repository.mjs | bfeaf023a66b5cd8fa7a75ed4aaffdef371f4671 | 保存项目/Root/Series/Provider/allowedActions/transfer rights/budget/幂等委托记录；不派发Provider、不授权花费、不验证候选 |
| packages/data-access/src/studio-execution-repository.mjs | 44be6b6cc54ad1d2a1b9b353bba934963926f001 | GET/REVOKE/CLAIM/CHECKPOINT租约与CAS控制；注释明确Owner协调和证据，不负责Provider派发或花费 |
| apps/web/app/api/studio/plans/route.ts | cfce0362a01a7b63af8057c61a5a508096f8c0e4 | 计划API只保存/读取计划和委托状态；无执行授权时返回HOLD |
| tests/data-production/studio-delegation.integration.mjs | 9eeacb032cb271655b214ca7206b1b629850c1d0 | 隔离数据库测试委托身份、项目绑定、幂等和撤销；fixture使用no-provider-called |
| tests/data-production/studio-execution.integration.mjs | f6feee5f8aa86ff3762b2909e366229393c0046a | 隔离数据库测试租约/CAS/Checkpoint/撤销；不执行真实Provider |
| tests/unit/provider-dispatcher.test.ts | 195a04aea8e32300a7dc13b0cf358aceb011c288 | 单测验证无Grant/无来源权利/预算不足/输入漂移时失败关闭；不是生产协作E2E |
| supabase/migrations/20261104013351_mab_m4_execution_controls.sql | 9c1be9a2ed1d1580dc0bd03d02e3c72b6efdec69 | execution_controls/事件与Owner协调入口；迁移注释明确不派发、不授权花费、不接受回执、不签Gate、不启用生产 |
| packages/agent-runtime/src/studio-plan.mjs | d6a30908d6472b3f9bbf0b0acdb08501f6764a48 | 纯计划构造，无Runner、子进程、网络、Gate或账本访问 |
| packages/data-access/src/private-worker-pool.mjs | ad07f331332a1327a6a7cecf1cc78528d97b19f1 | 私有字节Worker数据库连接池与身份校验，不等于多Agent研究协作执行器 |

## 四、逐项施工准入结论

### STD-R05｜内外Agent协作

**继承分类：** 第五类“工程实现缺陷，但设计依据完整”；FE/BE/DATA均部分实现，E2E无法验证；第三步状态继续NOT_VERIFIED；G229 G_HOLD保留，A_G待核实。

**设计依据：**
- B3已定义内部复用、外部委托、候选接收、既有生产节点、人工授权、来源权利、预算和执行边界。
- MHKA-04明确Agent能力路由、专业职责、证据输入、人工决策与不可越权边界。
- 设计依据完整，不新增Agent治理底座或第二套委托系统。

**工程事实：**
1. **FE：** ResearchPlan可展示计划DAG、委托状态、回执、恢复与撤销；Studio主工作台仍以单次研究回执为主，未展示多个Agent的角色分工、执行进度、候选回包、证据核验和归并过程。
2. **BE：** studio-plans.ts创建reuse/delegate/receive-candidate/existing-production节点；但计划保存时provider为mohen-internal-orchestration，external_processing=DENIED，budget=0，仅允许prepare_candidate，并明确execution_authorized=false。studio-director的H1/H2两次受控模型调用不等于多个独立Agent协作。provider-dispatcher有受控派发实现，但当前计划未获得外发Grant。
3. **DATA：** studio.delegations、execution_controls、execution_receipts已有委托、租约/CAS、撤销及不可变回执基础；但执行控制迁移明确只负责Owner协调，不负责dispatch、spend grant、receipt acceptance、Gate qualification或生产启用。
4. **测试证据：** 隔离集成测试fixture明确no-provider-called；它们验证治理、身份、幂等和并发安全，不证明Agent真实执行与产出。
5. **E2E：** 未取得同一真实研究任务中内部Agent/外部Agent分工、执行、候选回传、来源/证据核验、结果归并及刷新恢复的生产E2E回执。数据生产pipeline的worker和私有字节worker池不能直接冒充多Agent研究协作。

**准入结论：** ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION。

**准入范围：** 复用M4 StudioPlan、Delegation、ExecutionControl/Receipt、ProviderDispatcher及逐来源权利/预算授权真源，接通真实多Agent协作执行：将研究任务拆分为具名角色/能力边界的子任务，按Owner授权和有效Grant派发，记录每个Agent的输入/来源Revision、实际执行、成本/失败/超时、候选回包、证据核验、冲突处理与结果归并；支持撤销、租约/CAS、幂等、刷新恢复及可视化协作回执。不另建Agent治理/委托/执行控制底座，不把DAG计划或单次H1/H2调用当作多Agent协作。

**限制：**
- G229=G_HOLD_RETAINED；不解除。
- A_G=G待核实；未建立可验证依赖，不得推定无依赖。
- E2E=无法验证/NOT_VERIFIED。
- 当前计划默认HOLD；外部处理DENIED、预算0；本批不调用Provider、不发生费用。
- 任何真实外发须独立Grant、逐来源权利、预算和授权审查；不得用本步骤1.4准入替代。
- 不新增第二套Agent治理、委托、执行控制或回执真源。
- 无新增Owner裁决事项。

## 五、策略总表登记

仅更新STD-R05一项四个步骤1.4字段，共4个单元格。308项数据记录、39列、原始顺序、分类、FE/BE/DATA/E2E、来源和依赖等其他字段保持不变。

- step1_4_admission_status：ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION
- step1_4_admitted_scope：复用M4 StudioPlan/Delegation/ExecutionControl/Receipt/ProviderDispatcher，接通真实多Agent分工执行、候选回传、证据核验和结果归并。
- step1_4_hold_or_limit：G229 G_HOLD；A_G待核实；E2E NOT_VERIFIED；当前外发DENIED、预算0、HOLD；真实Provider须独立Grant及权利/预算授权。
- step1_4_report_locator：tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百七十五批STD-R05单项施工准入核验报告_20261218_V0.1.md

本批只形成第一阶段步骤1.4施工准入结论，不表示代码施工完成、真实Agent已执行、生产PASS、G0—G5签发或Owner验收。

## 六、顺序与限制

- 本批正式顺序：STD-R05（策略总表原始行171）。
- 下一项：STD-C01（策略总表原始行172）。
- 本批后步骤1.4累计233/308；39项历史断档正式完成29项，剩余10项；策略表75项四字段全空，其中10项为剩余断档，另65项位于MOH-001及之后。
- 原第一百七十四批D06/D07预审仍不计入正式进度；待原始行178/179时重新核验。
- G229 G_HOLD、A_G待核实、E2E NOT_VERIFIED及所有专业Gate限制继续保持。
- 本轮未运行测试/E2E/生产操作；未修改应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime、Provider配置、生产数据、环境变量或部署。

## 七、提交与回读

- 本批写入：本报告、策略总表STD-R05四字段、progress、CURRENT、PLAN V5.44、AUTHORITY_INDEX。
- 同一main原子提交；提交后回读报告、CSV、progress、CURRENT、PLAN及AUTHORITY_INDEX。
- 回读核对：308项数据记录、39列、原始行序不变；STD-R05四字段完整；步骤1.4累计233/308；断档29/39、剩余10；75项四字段全空；下一项STD-C01。
- 本报告不自引用提交SHA；提交SHA通过Git历史核验。
