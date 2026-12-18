# MAB第五步第一阶段步骤1.4｜第八十八批 KNO-021 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`
- 分支：`main`
- 起始HEAD：`09609de55aeaa1908aee1647fdb8b1f31b4681e2`
- 执行依据：PLAN V4.51 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：KNO-021｜依赖关系追踪
- 批次类型：单项独立施工准入核验（第4类部分覆盖；A线有限设计补充准入）
- 步骤1.4计数：94/308 → 95/308
- 策略总表原始行序下一项：KNO-022｜精准失效与撤权

## 1. 核验结论

**ADMIT_A_DESIGN_ONLY_LIMITED**

附加限制：**HOLD_B_ENGINEERING_PENDING_DESIGN_REVIEW_AND_STAGE_C_AUTHORIZATION；KEEP_G229_G_HOLD；KEEP_86_NOT_VERIFIED；KEEP_79_RELATION_CONFIRMED_PRODUCTION_EVIDENCE_HOLD。**

KNO-021按第四步第五批C分类来源为第4类“设计依据部分覆盖”。B3 V1.42第4章原§19.15.2—§19.15.6/§19.18已定义`world.dependency_edges`、来源主链、三类依赖图、部分精确Revision与影响分析；但跨World/Studio/L5的精确Revision依赖映射、统一依赖快照、变更/撤权触发与未知依赖失败关闭/重审顺序仍未形成完整能力级矩阵。

本批**仅准入A线有限设计补充**：把已有唯一依赖真源和各域Revision真源做精确映射，明确TypedRef、版本锚点、依赖快照、变更事件及向KNO-022/KNO-023的责任交接。不得重写B3已有三图模型，不新建第二依赖图，不提前实施失效/撤权/局部重算代码。KNO-022负责精准失效与撤权，KNO-023负责局部重算；KNO-021不重复它们的执行设计。

## 2. 权威依据与已有覆盖

- 唯一施工计划：PLAN V4.51 §4.2第一阶段步骤1.4。
- 唯一策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，执行前Blob `6ffeb1ecefee0a108c65bf4aed80d5cecd6e5ac6`；KNO-021第4类、`GAP_SPECIFIED_READY_FOR_DESIGN_TASK_BREAKDOWN`。
- 第五批C分类来源：`tasks/results/MAB/MAB_第四步全平台补充_第五批C_联合能力映射与B3七类分类_20261215_V1.0.md#L107`，Blob `d8c323319925dca6554a87a22e3d4657b68a6186`。
- 唯一B3：V1.42第4章原§19.15.2—§19.15.6/§19.18，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`。
- 专业依据：KALC §4—§7、M5-01/S-03及依赖关系追踪合同；依赖边必须指向精确对象与Revision，Gate dependency_snapshot独立保存资格依据。
- 依赖关系：S-03、S-04、M5-01；第四步反向审查已确认能力依赖关系，按规则继承；生产身份、真实HTTP/Runtime及完整业务回执仍HOLD。

## 3. 当前main实现证据与边界

### 3.1 唯一依赖图已有结构，但跨域接入不完整

- `packages/data-access/src/invalidation.mjs`，Blob `18c2d46f8e22b0fb7bdd10b3a222ae48a235a99a`：P08纯函数按发布分面的`dependency_refs`建立反向索引，输出受影响发布Revision、purpose/scope/consumer、dependency path、暂停和重审请求；未知依赖返回BLOCKED。它不执行DB IO、不改写G3/G4/G5裁决、不自行写入REVOKED审计。
- `packages/data-access/src/studio-asset-repository.mjs`，Blob `ba22cff59f0da30ebebe5cf904586230bcbdc65b`：Studio资产使用`studio.resolve_asset_references`校验自身source_refs/dependency_refs；这是Studio资产域解析，不证明它已与`world.dependency_edges`及六类L5统一版本化接入。
- `supabase/migrations/202610170700_dependency_edges_align.sql`，Blob `f269eb30680c3c46dc9a82b282a254b16729c4af`：为`world.dependency_edges`增加`from_claim_revision_id`、`to_claim_revision_id`修订级锚点和索引；Migration文件存在不证明生产Schema已应用。
- `supabase/migrations/202610170800_invalidation_events.sql`，Blob `274f3ce277e9d199e128584867e316a5f5224ba0`：已有`changed_dependency_ref`、`affected_publication_revisions`、`affected_purpose_scope_consumers`、`dependency_paths`及`unknown_dependency`字段；这是事件输出结构，不等于全域依赖已登记。
- `HISTORICAL_RUN_DEPENDENCY_MAPPING.json`，Blob `4bd565fe1177137a76596cf19a7cf5eb74907bed`：存在历史映射材料；该文件不是生产数据库回填回执，也不能替代逐条证据。
- `tests/data-production/invalidation.test.mjs`，Blob `f9e91a2d35af5c362c9a03b5b9eb303ce1688250`：覆盖发布分面反向索引、精确受影响Revision/consumer和未知依赖BLOCKED；未覆盖World/Studio/L5跨域版本图的真实集成。
- `tests/data-production/world-meaning-adapter.test.mjs`，Blob `0d25f3adb7a84f4c15804c0f120d87a570e60b7d`：测试D03世界构建适配，不证明完整依赖图遍历和修订级影响追踪。

### 3.2 生产数据异常（继承前序第三步快照）

本批未实时查询生产数据库：

- `world.dependency_edges`共964条（816 `derived_from`、148 `supports`），964条的`from_claim_revision_id`与`to_claim_revision_id`均为空。
- `studio.asset_revisions`共138条，仅1条有非空`dependency_refs`。
- 964条对象级边不等于964条修订级依赖；138条Studio Revision存在不等于跨域依赖已完整登记。
- 历史旧边应保持`LEGACY_UNPINNED`；不能根据同名、最新Revision、时间邻近或自由文本推定from/to Revision，也不能批量回填。
- 依赖快照缺失或无法解析时，必须标记UNKNOWN/LEGACY_UNPINNED并失败关闭；不得把“未知依赖”解释成“无依赖”。

## 4. A线有限设计补充范围

**A-KNO-021｜跨World/Studio/L5修订级依赖映射补充**（本报告为准入范围，不是已完成的设计成果）

1. **跨域TypedRef矩阵：** 对World ClaimRevision/EntityRevision、Studio AssetRevision、WorkRevision/PublicationPointer、六类L5 projection Revision、SourceVersion/RawItem/ReadUnit/MaterialEvidence及Agent/EXP消费快照，明确from/to object type、object id、精确Revision、依赖类型、方向、责任Owner和唯一真源。
2. **依赖快照：** 明确L5/Work/Agent消费在创建或资格签发时固化的依赖Revision集合、purpose/scope/consumer、时间和资格版本；Gate dependency_snapshot仍与领域依赖图分离。
3. **变更/撤权触发映射：** 列明Source/SourceVersion、RawItem/ReadUnit、MaterialEvidence、ClaimRevision、Studio AssetRevision、WorkRevision、L5 Revision、G3/G4/G5资格、rights_by_action变化时，哪些TypedRef边和消费者快照可能受影响；只定义事件来源、受影响范围和责任交接，不重写KNO-022失效状态机。
4. **未知/历史边规则：** 定义LEGACY_UNPINNED、UNKNOWN_DEPENDENCY、UNRESOLVED_TYPED_REF及BLOCKED条件；旧边保留原貌，缺少证据不得补写精确Revision或默认无依赖。
5. **责任与重审顺序：** 依赖图负责确定影响闭包；KNO-022负责精准失效/撤权、暂停消费与独立G5重审；KNO-023负责受影响对象局部重算及新Revision；G5重新裁决后消费者才可读取新Revision。各步骤保持独立Owner和回执。
6. **唯一真源与物理映射：** 对照`world.dependency_edges`、`studio.asset_revisions.dependency_refs`、L5投影依赖引用、WorkRevision/PublishedPointer及Gate dependency_snapshot，标记复用字段、缺失映射、候选Migration和生产待核项；不预设新增第二依赖图/第二快照表/DDL。
7. **验收：** 建立World↔Studio↔L5跨域精确Revision正反例、同对象不同Revision、未知依赖、旧边LEGACY_UNPINNED、来源权利撤回、G3/G4/G5变化、只影响相关消费者、KNO-022/023交接与旧Revision不复活等测试矩阵；与M5-01、KALC、D05、KNO-022、KNO-023逐项核对并形成B3唯一条款和独立Reviewer记录。

**不在本次准入范围：** B线Repository/API/Schema/Migration/RLS/GRANT/依赖回填/Worker/缓存施工；C线生产依赖遍历、失效/撤权、局部重算、G5签发、真实E2E或部署。

## 5. 与相邻能力的边界

- **KNO-011来源可回溯：** 负责来源/证据谱系能回到来源、版本、原件、字节、定位和权利；不替代领域Revision依赖图。
- **KNO-021依赖关系追踪：** 负责跨域精确Revision边、依赖快照、变更触发与影响闭包输入；不执行失效或重算。
- **KNO-022精准失效与撤权：** 设计完整；负责影响对象阻断、撤权、审计和独立资格重审。
- **KNO-023局部重算：** 设计完整；负责只重算受影响对象并生成新Revision，不替代依赖边映射。
- **KNO-006 L5可信发布分面：** 负责P01—P08与六类L5/G5双读矩阵；KNO-021提供其精确依赖输入，不重做L5发布设计。

## 6. 最终准入结论

**ADMIT_A_DESIGN_ONLY_LIMITED**

B线保持`HOLD_B_ENGINEERING_PENDING_DESIGN_REVIEW_AND_STAGE_C_AUTHORIZATION`；C线及Stage C生产操作保持HOLD。86项保持NOT_VERIFIED，79关系生产证据HOLD，G229保持。A线只补跨World/Studio/L5的能力级精确Revision依赖映射、依赖快照、触发/交接及未知依赖规则；不重复KNO-011三图模型，不重做KNO-022失效状态机或KNO-023局部重算，不新建第二依赖图。

## 7. 自检

- [x] 按策略总表原始行序：KNO-011完成后进入KNO-021；下一项KNO-022。
- [x] 确认B3已有world.dependency_edges与部分依赖设计，按第4类部分覆盖处理，不将其误判为完全缺失。
- [x] 读取当前main invalidation纯函数、Studio引用解析、两项Migration、历史映射文件及单元测试。
- [x] 964条依赖边修订端点全空、138条Studio Revision仅1条非空dependency_refs只继承历史生产快照，本批未实时查询。
- [x] 明确KNO-021与KNO-022精准失效撤权、KNO-023局部重算、KNO-011来源谱系、KNO-006 L5发布的边界。
- [x] 仅准入A线有限设计补充；B/C/Stage C均HOLD。
- [x] 未运行测试、未访问生产DB/Storage、未修改代码/Schema/Migration/权限/生产数据或部署。
