# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百七十三批STD-D02/D03/D05三项施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0；分支：main
- 执行计划：PLAN V5.40 §4.2第一阶段步骤1.4
- 起始main HEAD：b82c7301138969e5029128e7509430ccde15761c
- 批次：第一百七十三批；按策略总表原始行序核验STD-D02（168）、STD-D03（169）、STD-D05（170）。
- 批次性质：只读施工准入核验。未修改应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime、Provider配置、生产数据、环境变量或部署；未运行测试/E2E/生产操作。

## 一、断点与历史追溯

- PLAN V5.40与CURRENT确认步骤1.4累计229/308；最近完成第一百七十二批STD-C08/C10/C12/C14。
- 39项历史断档矩阵第九/第十批覆盖D02/D03/D05；三项步骤1.4准入四字段均为空，无正式跳过/不适用裁决。
- 本批按唯一策略表原始行168—170顺序执行。虽然D02/D03与D05在历史专业分组中属于不同组，但均为Studio交付生命周期能力，合并共享证据、分别独立判断；不跨越原始顺序。
- 本批完成后步骤1.4累计232/308；39项历史断档已补核验28项，剩余11项；策略表四字段全空能力由79项降为76项，其中11项为剩余断档，另65项位于MOH-001及之后。

## 二、固定入口与共享证据Blob SHA

| 来源 | Blob SHA | 本批用途 |
|---|---|---|
| PLAN.md | 92e36f6eccf5bb12fd35de4e925fbb2f2773be2f | V5.40；步骤1.4范围、顺序及V0.5方法 |
| CURRENT.md | bb532beb435dfcb2fa25abb22c91564aff286026 | 本批起始断点 |
| AUTHORITY_INDEX.md | 7c27f0e3bf14e13208c0dd905f54f6e32544ca64 | 权威导航 |
| progress.md | d54f6dec43450cff5f74e49f16ecf7cc2d09380c | D域历史及前序批次 |
| 唯一308项策略总表 | bebf39f2431c759806900c334433d012cbffb3bb | 原始行168—170；准入字段原为空 |
| 39项历史追溯矩阵 | 6a3bd69f7802cde3ebb1dd81c3be77464c33ffb2 | 第九/第十批D域历史 |
| 第二步工程审计矩阵 | af0ac32e5f0c4933ac72cd8998d7d656a8775c10 | D02/D03/D05工程证据 |
| 第四步I-2 B3反向审查矩阵 | bdd530df8c8b7b4b175137dae7d7359f1bee4f26 | 三项设计依据完整 |
| B3全平台工程施工图册V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee | §11.5.11.3 E交付、预检、授权与后续审核边界 |
| KALC D00—D05 | ea96bd0c5519e2f2dd0470f67daf841489ea44d7 | 不可变修订、冻结投稿快照、EditorialDecision及发布指针边界 |
| MHKA-04 | 1adfc849a2643deea5bf4bbf6c76464808df9a83 | Agent/专业能力职责与Gate/运营身份分离 |

## 三、当前main工程证据

| 文件 | Blob SHA | 核验事实 |
|---|---|---|
| apps/web/app/studio/StudioWorkbench.tsx | 68369dce2026a6d193e994c1450b97eb5f8b9007 | 交付预检列出内容完整、精确修订、来源证据、媒资权利、G4/G5、项目权限和提交材料；媒资/G4/G5明确NOT_CONNECTED。提交错误只显示通用失败信息 |
| apps/web/lib/studio-formal-qualification.ts | ea73ec13506f85a076c0ed4a31bf7d6dfd8ec3bf | 精确revision资格链；缺少项目/plan G5/work G5/当前资格等条件失败关闭，返回结构化reason |
| apps/web/lib/publication.ts | 324e529f98f4d121082eba9b9b2f0e34ff9d9a83 | submitWork支持显式revision_id；校验资格、权利、最新版本并返回reason code |
| apps/web/lib/formal-publication-chain.ts | 4962b42216ca79705d8a575953745875937ab527 | ST-08冻结精确修订投稿快照；ST-09 formalDecide支持APPROVED/CHANGES_REQUESTED/REJECTED及notes，Operator与Creator分离 |
| apps/web/app/api/studio/works/[id]/submissions/route.ts | fe9d3e3b412e0415b5f2406a7410a499ed2f80d9 | 投稿API要求明确revision_id并调用submitWork |
| apps/web/app/api/admin/submissions/[id]/decision/route.ts | 92990033134d2f11bf3a1c88493a103a41ee890d | 当前HTTP决策路由仅接受approve/reject；不处理CHANGES_REQUESTED，不接收退修notes |
| supabase/migrations/20261114180000_mab_m5_st08_submission_snapshot.sql | 18bb2477bb0290c96b8940bf63455508d1328aea | ST-08 append-only冻结投稿快照，绑定精确revision/资格/权利/缺口 |
| supabase/migrations/20261114190000_mab_m5_st09_editorial_publish_withdraw.sql | 713820ed6b845d60d668ac2adc359c397f4ce8df | DB层支持EditorialDecision/CHANGES_REQUESTED、精确发布/撤回及身份分离；迁移文件存在不证明生产已应用 |
| supabase/migrations/20261107210000_mab_m3_private_gate_candidate_submission.sql | 61a469164a44dad9c47a50bc207019526457113c | Gate候选提交与签发权分离；Producer不得自签Gate |

## 四、逐项施工准入结论

### STD-D02｜阻断原因说明

- **继承分类：** 第五类；FE/BE/DATA部分实现，E2E无法验证。
- **核验事实：** Studio已有七项本地预检，并区分pass/hold/not_connected；媒资权利和G4/G5明确标NOT_CONNECTED。后端资格链会返回knowledge_not_qualified、rights_not_allowed、not_latest_revision、qualification_unavailable等结构化reason，但前端submitWork catch统一显示“投稿暂未成功”，未向用户解释具体门项、证据缺失和恢复动作。
- **准入结论：** ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION。
- **准入范围：** 复用deliveryPreflight、studio-formal-qualification、submitWork及ST-08精确投稿链，补齐按G0—G5/媒资权利/精确修订/项目权限分层的阻断原因投影：显示具体门项、缺失证据、来源/修订、当前状态、恢复动作和责任边界；明确区分HOLD、NOT_CONNECTED、缺失和服务不可用，不由前端代判Gate。
- **限制：** G229 G_HOLD；A_G待核实；E2E未验证。服务端reason尚未完整投影，前端不得把NOT_CONNECTED显示为PASS。

### STD-D03｜交付版本选择

- **继承分类：** 第五类；FE/BE/DATA部分实现，E2E无法验证。
- **核验事实：** 后端submitWork支持显式revision_id，对精确版本重新核验资格、权利和最新版本；Studio显示savedWork当前revision并把该ID传入投稿。未见用户从历史版本列表直接选择任一既有revision、查看该版本完整内容/权利/知识资格/来源快照并确认的闭环；restore会生成新修订，不等于选择历史版本直接投稿。
- **准入结论：** ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION。
- **准入范围：** 复用不可变publication.work_revisions/studio.work_revisions历史及ST-08 snapshot，补齐交付前明确选择精确revision、查看对应内容/权利/知识资格/来源快照、确认该revision并提交；提交必须绑定用户明确选择的revision_id，保持CAS、当前资格和权利复核，不默认静默切换最新版本。
- **限制：** G229 G_HOLD；A_G待核实；E2E未验证。当前只支持确认已保存的当前修订，未完成历史修订直接选择投稿流程。

### STD-D05｜退修与补充

- **继承分类：** 第五类；FE/BE/DATA部分实现，E2E无法验证。
- **核验事实：** ST-08已冻结精确投稿快照；数据库formalDecide支持APPROVED/CHANGES_REQUESTED/REJECTED并接收notes；但当前Admin HTTP decision route只处理approve/reject且不接收退修notes。Studio未见退修原因回传、逐项补充、生成新修订、重新预检和再次投稿闭环。
- **准入结论：** ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION。
- **准入范围：** 复用ST-08冻结投稿快照、ST-09 EditorialDecision及WorkRevision链，补齐CHANGES_REQUESTED/退修意见回传、创作者逐项确认/补充、生成新不可变修订、重新预检和再次投稿闭环；Operator/Creator/Gate signer身份与决策权限保持分离，退修不等于知识资格失效或公开拒绝。
- **限制：** G229 G_HOLD；A_G待核实；E2E未验证。新增Schema/权限/迁移须另行授权；不以Studio自助操作替代Operator正式决策。

## 五、策略总表登记

仅更新STD-D02/D03/D05三项各自四个步骤1.4字段，共12个单元格。308项数据记录、39列、唯一ID、原始顺序、分类、FE/BE/DATA/E2E、来源和依赖等其他字段保持不变。

| 能力 | 步骤1.4准入状态 | 准入范围摘要 | 保留限制 |
|---|---|---|---|
| STD-D02 | ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION | 分层展示G/权利/版本/权限阻断原因与恢复动作 | NOT_CONNECTED不得冒充PASS；G229/A_G/E2E限制保留 |
| STD-D03 | ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION | 精确选择历史/当前WorkRevision并绑定投稿快照 | 不静默切换最新版本；G229/A_G/E2E限制保留 |
| STD-D05 | ADMIT_B_LINE_TARGETED_ENGINEERING_REMEDIATION | CHANGES_REQUESTED退修、补充、新修订、复核与重新投稿 | Operator/Creator/Gate身份分离；G229/A_G/E2E限制保留 |

本批只形成步骤1.4准入结论，不表示代码施工完成、生产PASS、G0—G5签发或Owner验收。

## 六、顺序与限制

- 本批顺序：STD-D02（168）→ STD-D03（169）→ STD-D05（170）。
- 下一项：STD-D06（策略总表原始行171）。D01/D04如在后续原始行出现，按原始行序执行，不提前。
- 本批后步骤1.4累计232/308；39项历史断档已补核验28项，剩余11项；策略表76项四字段全空，其中11项为剩余断档，另65项位于MOH-001及之后。
- 三项A_G依赖均未建立可验证关系；保持待核实，不得认定无依赖。
- G229 G_HOLD保留；E2E无法验证；不解除HOLD/DEFER/NOT_VERIFIED/NOT_RUN或专业Gate限制。
- 本轮未运行测试/E2E/生产操作，未修改应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime、Provider配置、生产数据、环境变量或部署；无新增Owner裁决事项。

## 七、提交与回读

- 本批写入：本报告、策略总表三项12字段、progress、CURRENT、PLAN V5.41、AUTHORITY_INDEX。
- 同一main原子提交；提交后回读报告、CSV、progress、CURRENT、PLAN及AUTHORITY_INDEX。
- 回读核对：308项数据记录、39列、原始行序不变；三项12字段完整；步骤1.4累计232/308；断档28/39、剩余11；76项四字段全空；下一项STD-D06。
- 本报告不自引用提交SHA；提交SHA通过Git历史核验。
