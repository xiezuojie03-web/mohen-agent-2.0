# CURRENT｜墨痕 2.0 当前工程状态

更新时间：2026-12-20（UTC+8；MAB第五步第二阶段G1/G2准出语义纠偏）
本文件只镜像状态，不定义工作范围、阶段顺序、准入/准出或授权。冲突时以PLAN及现行成果标准、正式工作包成果为准。

## 当前权威文件
- 唯一施工计划：tasks/implementation/MAB/PLAN.md V6.21。
- MAB第五步成果标准：tasks/implementation/MAB/MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD.md V1.3。
- 执行协议：TASK_EXECUTION_PROTOCOL.md V0.8。
- B3工程设计依据：MAB-B3全平台工程施工图册，当前正文V1.49（含G3-01/W-01、G3-02/W-02/W-03及G3-03/W-04定点补充）。
- G1/G2准出矩阵：正文V2.3。
- G1/G2组级审查报告：正文V0.4。
- WP-G1-08专项报告：正文V0.4。

## 当前MAB阶段与G1—G3状态
- 当前阶段：MAB第五步第二阶段，正在按G1—G7组织设计依据补充与工程定点整改依据编制。
- G1/G2适用范围40项能力（G1 32、G2 8），共11个工作包；11/11均达到本阶段依据准出，状态均为READY_WITH_LIMITATIONS。
- G1：10/10 READY_WITH_LIMITATIONS；G2共享工作包WP-G1G2-02：READY_WITH_LIMITATIONS。
- G1/G2组内工作包收敛、共享对象和组级交叉核对已完成；成果进入第二阶段全局证据限制汇总和跨组完整性核对。
- G3：现有4个候选工作包中WP-G3-01/02/03已准出READY_WITH_LIMITATIONS；WP-G3-04未执行；WAT-012/WAT-013跨面能力仍待定点映射，故G3最终包数尚未冻结，G3整体未完成。
- 下一步：WP-G3-04，先核定W-05/C-05与WAT-012/WAT-013的责任边界，再继续G4—G7；不重复G1/G2或已准出的G3-01/G3-02/G3-03。无依赖的其他组范围核对不受局部限制阻断。
- MAB第二阶段G1—G7全部完成后，才进入第三阶段独立复核和一次性交付准备。第三阶段完成后，才一次性交付STC。
- **禁止阶段倒置：** 不向STC提前分批交付、派工或施工；不要求STC先施工/先通过生产E2E才能判定MAB第二阶段工作包准出。

## WP-G1-08当前状态与交接后限制
- MAB本阶段状态：READY_WITH_LIMITATIONS。正文唯一真源、Studio封套职责、生产历史现状、代码差异、Migration/Schema差异、定点整改落点、责任/依赖、禁止事项和验收判据已形成。
- 生产只读事实（观察时点2026-12-20 17:54 UTC+8）：studio.work_revisions 5条、publication.work_revisions 26条，精确身份匹配0、formal_revision_id非空0；3条PublicationSnapshot引用Studio封套；6条PublishedPointer均对应Publication正式Revision但未与Snapshot精确关联；Migration Ledger 50条，最新20261209140000，main存在20261123120000 Migration文件但Ledger无该版本登记，Schema已有formal_revision_id及validated外键。
- 5条无法精确映射的历史Studio封套保持unbound并隔离；不得弱匹配、回填、删除或进入正式资格/发布/消费。
- WATCH/Admin正文读取归一、历史GET/Restore、CAS/幂等、Fork后封套绑定、Snapshot/Pointer一致性、Migration来源只读核对及真实E2E尚待STC接收完整交付包后按原专业责任施工/验证。
- 上述未施工/未验证事项继续限制相关工程动作，不代表生产PASS；但不得再作为MAB第二阶段工作包HOLD或准出前置条件。

## 其他交接后动作级限制
1. STD-B02：设计依据完整；P1-02/E-04专业Runtime授权未取得，Live动作HOLD。
2. STD-005：13类资产设计映射完整；真实用户读取、生产投影及跨Owner权限NOT_VERIFIED。
3. ADM-008：真实发布/撤回E2E、Snapshot/Pointer完整绑定和撤回后WATCH拒绝消费未验证。
4. ADM-031：人类Gate签发/撤销及Reviewer/Operator有效身份授权链未验证。
5. WP-G1-09/10、G2 ADM-007/008及G3 WATCH依赖精确Revision身份链的具体动作，在真实施工验证前继续受限；不阻断不依赖的MAB设计依据工作。

## CI与生产部署
- 最近已记录的workflow run 50611198364中，MHKA工程权威路由Guard失败：NO_CROSS_TOOL_AUTHORITY及PLAN_RUNTIME_SCOPE_MISSING；Typecheck/Tests/Build均跳过。不得标记为通过。
- 生产域名mohen-agent-2-0.vercel.app当前指向2026-12-11 READY部署commit 7c301d1496083bfec0f6b0be48b0950047ce1bb1；当前main核验基线不是该部署commit。
- 本轮修改B3设计依据、G3范围报告、WP-G3-03报告、AUTHORITY_INDEX及CURRENT；仅对mohen-cloud执行只读Storage/资产/rights/Policy/GRANT查询，未修改业务代码、Schema/Migration、RLS/GRANT、生产数据、Storage或Runtime；未运行真实E2E。

## 唯一正确交接顺序
MAB第二阶段G1—G7全部完成 → MAB第三阶段独立复核、成果完整性核对与一次性交付准备 → 一次性交付STC → STC按既有体系施工、集成、回归和真实验证 → MAB依据真实证据进行最终验收。
