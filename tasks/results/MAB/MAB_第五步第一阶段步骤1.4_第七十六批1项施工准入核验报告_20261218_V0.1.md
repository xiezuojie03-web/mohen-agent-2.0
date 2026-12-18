# MAB第五步第一阶段步骤1.4｜第七十六批 KNO-017 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0
- 分支：main
- 起始HEAD：856ecfd42e8d64c1dd730df2949e2461c1ea9f69
- 执行依据：PLAN V4.39 §4.2；TASK_EXECUTION_PROTOCOL V0.5
- 能力：KNO-017｜时间主张管理
- 批次类型：单项独立施工准入核验（设计依据继承；不新增A/B/C任务）
- 步骤1.4计数：82/308 → 83/308
- 策略总表原始行序下一项：KNO-018｜空间主张管理

## 1. 核验结论

**KEEP_INHERIT_NO_NEW_TASK_PRESERVE_ENGINEERING_PRODUCTION_HOLD**

KNO-017按第五批C分类及策略总表保持第1类“设计依据完整”。B3 V1.42 §19.11/§19.14已完整规定八类时间语义、ClaimRevision版本化、原始纪年保留、历法换算规则/版本/误差、开闭区间、精度/不确定性、竞争时间主张、时序关系、权限、审计和D04消费边界。本批不重复补充B3，不新增A线设计任务，也不单独派发B线工程整改任务。

**真实时间投影已有历史成果，但完整时间主张管理尚未形成。** 2026-10-17的SAMPLE-TRIAL-14报告记录真实生产运行、真实D03 W02时间抽取和D05 P03时间投影，历史运行报告记载G5双消费端PASS；当前main保留P03只读读取桥和时间轴组件，可消费有G5资格的投影。该成果证明材料明文年代抽取（exact_year/era/unknown）及有限时间轴，不证明B3要求的八类时间语义、历法转换、精度区间、竞争时间主张及ClaimRevision版本化管理均已完成。现有D03旧适配器把时间放入Entity temporal_scope/Change time_scope；Change未建立独立ClaimRevision时间版本。MAB私有W07写入虽把time_scope复制到asserted_time_json，但仅验证JSON对象类型，没有time_kind/calendar_system/normalized range等结构化校验。前序生产观察为97条ClaimRevision仅8条asserted_time_json非空、89条关系主张time_scope为空、106条实体99条temporal_scope非空；这些均为前序审计快照，本批未重新查询实时生产数据库。测试文件未覆盖八类时间语义与历法转换闭环，E2E保持NOT_VERIFIED。

## 2. 设计依据与权威边界

- 唯一施工计划：PLAN V4.39 §4.2第一阶段步骤1.4；本批仅作逐项准入核验。
- 唯一策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，执行前Blob `50c3cd02e6e06e623743865083e382e15647897f`；KNO-017为第1类、`INHERIT_READY_NO_DESIGN_REPEAT`。
- 第五批C分类：`tasks/results/MAB/MAB_第四步全平台补充_第五批C_联合能力映射与B3七类分类_20261215_V1.0.md`，Blob `d8c323319925dca6554a87a22e3d4657b68a6186`，#L103。
- 步骤1.3复核：`tasks/results/MAB/MAB_第五步第一阶段步骤1.3_308项策略总表复核报告_20261217_V0.1.md`，Blob `190440fa469f6a9dedc4bbe4c522f54621afb8a7`，#L81。
- 唯一B3：`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`，V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`，§19.11/§19.14。
- 八类时间语义：event_time、record_time、source_created_time、source_published_time、observation_time、decision_time、qualification_time、current_system_time。不得合并成一个date/timestamp；历史事件时间不能从资料出版/拍摄时间推断，系统时间和G3资格时间不得混入历史时间轴。
- 依赖边界：KNO-017复用KNO-015 Event/Change Anchor、KNO-014 EntityRevision、KNO-016 RelationClaim及KNO-013 ClaimRevision认识状态；Mapping未建立/待核实不得推定无依赖。
- 策略表既有关系记录79已由第四步反向审查确认并按规则继承；不重复第四步关系审查。

## 3. 当前main代码与数据证据

### 3.1 FE：P03时间轴可消费有限投影，不是多重时间语义工作台

- `apps/web/app/experience/jinze-water-net/surfaces/ProductionTimeline.tsx`，Blob `fc2a14a568a8868992f24a14835ffc81a667a796`：消费P03/G5时间投影，显示entity、change_type、after_state、dynasty、year、precision；era显示“约”，unknown不渲染虚构年份。
- `apps/web/lib/read-model-bridge.ts`，Blob `020b40af3123211432e81959641cc57f832bfc07`：只读查询`read_model.map_timeline_projections`，按G5 visual_stage资格和当前投影读取events数组；时间事件类型仅含entity/change_type/after_state/dynasty/year/precision，不含八类time_kind、历法/转换依据、区间边界及不确定范围。
- `apps/web/lib/admin-knowledge-assets.ts`，Blob `2f3e70a796237235b797a3bc7ad8f2b93bdbc569`：可查看主张修订与变化记录，但为只读资产治理；未发现分别维护八类时间语义、历法转换与竞争时间主张的统一管理界面。

### 3.2 BE：旧W02可抽取明文年代，MAB W07时间写入仅做JSON透传

- `pipelines/data-production/adapters/layer1-adapters.mjs`，Blob `78d4b919e2ad4e2a2d2cc9be5963d385b13dff97`：旧D03 W02提示只抽取材料明文纪年，precision取exact_year/era/decade/unknown；将时间写入Entity temporal_scope和Change time_scope，并生成P03投影year/dynasty/precision。该代码没有区分event_time/record_time/source_created_time/source_published_time/observation_time/decision_time/qualification_time/current_system_time，也没有把每条Change时间判断独立写成ClaimRevision。
- `supabase/migrations/20261122190000_artifact_revision_claim_revision.sql`，Blob `7d099590ef74e2c91eedbf3d274814202005859d`：私有W07写入把p_claim.time_scope原样复制到`world.claim_revisions.asserted_time_json`，只校验time_scope为JSON object；没有验证time_kind、calendar_system、normalized_start/end、boundary_inclusive、precision、conversion_method/version、uncertainty等B3字段合同。
- `packages/data-access/src/read-model-repository.mjs`，Blob `16fd61ef442d403a47f525ad303f5252e696d078`：只负责按G5 consumer/purpose/scope读取合格读模型，不是时间主张写入、历法转换或冲突裁决服务。

### 3.3 DATA：存在局部时间字段，六类时间语义与ClaimRevision覆盖不足

- 前序生产观察：`world.claim_revisions`共97条，其中仅8条`asserted_time_json`非空；`world.relation_claims`89条的`time_scope`均为空对象；106条实体中99条有非空`temporal_scope`。非空字段不等于八类时间语义分别建模或通过校验。
- 旧D03 W02将实体时间写入`temporal_scope`，变化时间写入`world.changes.time_scope`；P03把变化对象的year/dynasty/precision投影到时间轴。它证明有局部时间记录与消费，但不能替代ClaimRevision级时间主张版本真源。
- MAB W07私有写入为Change创建ClaimRevision，并把原始time_scope复制进asserted_time_json；当前写入不包含B3规定的完整版本化时间语义Schema与转换依据。旧`time_scope`应作为兼容投影保留，不得覆盖原始纪年。
- 本批未重新查询生产数据库；97/8、89、106/99均作为前序审计快照继承，不描述为本批实时值。

### 3.4 历史生产运行与测试边界

- `tasks/results/SAMPLE-TRIAL-14_LAYER3-TEMPORAL_RESULT.md`，Blob `9d8e5aa6d15c89c51a00588ebcc48a1e7676b958`：2026-10-17历史报告记录真实DeepSeek调用、真实写库和真实预览自检；D03 W02抽取材料明文年代，D05 P03发布map_timeline_projections，报告记载G5双消费端PASS。该报告作为真实历史成果继承，不视为本批重新执行，也不扩大为八类时间语义管理已完成。
- `tests/experience/cultural-world-projection.test.ts`，Blob `862502bd26f748d82fb605f28886d2f98b947b1f`：明确不连DB，使用008 cultural_*冻结只读投影副本；其time_scope_start/end/unknown只验证体验投影，不验证M5 ClaimRevision时间语义。
- `tests/data-production/world-meaning-adapter.test.mjs`，Blob `0d25f3adb7a84f4c15804c0f120d87a570e60b7d`：覆盖D03/D04 Adapter方法合同，不覆盖八类时间语义、历法换算和时间冲突闭环。
- 本批未运行测试、未连接生产数据库；没有取得八类时间语义分离、历法规则/版本、边界精度、竞争时间冲突、ClaimRevision修订及D04真实消费的本轮E2E回执。E2E保持`NOT_VERIFIED`。

## 4. 依赖、准入范围与限制

- **设计：** B3 V1.42 §19.11/§19.14完整；不新增A线设计补充。
- **工程：** 继承旧D03 W02明文年代抽取、Change/Entity局部time_scope、MAB W07 asserted_time_json透传、P03/G5只读时间投影及历史SAMPLE-TRIAL-14真实生产成果；不新增B线整改任务，不新建第二时间轴/时间数据库。
- **时间边界：** event_time、record_time、source_created_time、source_published_time、observation_time、decision_time、qualification_time、current_system_time继续分离；不得从资料出版时间推断事件时间，不将系统/G3资格时间写入历史时间轴。
- **精度边界：** 原始纪年必须保留；约数、单边界、未知、区间开闭和历法换算误差不得伪造精确日期；多来源冲突保留竞争TimeClaim/Revision，不平均、不取中点、不自动补全中间年份。
- **生产：** 97/8、89、106/99为前序审计快照；SAMPLE-TRIAL-14为历史真实生产运行，本批不重跑、不宣称当前G5资格仍有效。
- **依赖：** 继承KNO-014/KNO-015/KNO-016/KNO-013相关合同；Mapping未建立仍为待核实，不得推定无依赖；不重复第四步审查。
- **Gate与授权：** 不签发G3，不解除G229=`G_HOLD_RETAINED`及其他既有HOLD/NOT_VERIFIED；生产时间回填、历法转换规则写入、Migration/RLS/GRANT、Storage、Runtime、Provider、费用、部署均不在本批授权内。
- **Owner：** 不新增Owner决策；本报告不是正式独立Reviewer或专业Gate签署。

## 5. 最终准入结论

**KEEP_INHERIT_NO_NEW_TASK_PRESERVE_ENGINEERING_PRODUCTION_HOLD**

继承既有完整设计依据、旧W02有限抽取、P03/G5时间投影及SAMPLE-TRIAL-14真实历史成果；不重复补图、不新增A/B/C施工任务。将八类时间语义、ClaimRevision时间版本、历法转换规则/版本、精度/不确定区间、竞争时间主张、时序冲突及D04消费闭环作为既有工程/生产差异继续保留，等待其既定处理主线与专项授权。

## 6. 自检

- [x] 按策略总表原始行序核对KNO-017，未跳项；下一项为KNO-018。
- [x] 核对B3 V1.42 §19.11/§19.14，不重复设计。
- [x] 直接读取当前main的W02适配器、W07写入迁移、P03读桥、时间轴组件及相关测试/历史生产报告并记录Blob SHA。
- [x] 区分历史真实生产P03时间投影、当前只读G5投影能力、冻结008体验测试及B3八类时间语义合同。
- [x] 不将历史SAMPLE-TRIAL-14扩大解释为完整时间主张管理，不将前序生产快照解释为本批实时查询。
- [x] 未运行测试，未连接/写入生产数据库，未修改代码、Migration、权限、Storage、Runtime、Provider或部署。
