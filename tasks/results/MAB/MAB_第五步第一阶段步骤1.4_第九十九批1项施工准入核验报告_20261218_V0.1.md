# MAB第五步第一阶段步骤1.4｜第九十九批 WAT-013 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`3e21220775128a72c41165c895ecdee1d6c32784`
- 执行依据：PLAN V4.63 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：WAT-013｜带版本起源锚点
- 步骤1.4计数：105/308 → 106/308
- 策略总表原始行序下一项：WAT-018｜进入Personal Space

## 1. 核验结论

**KEEP_UNVERIFIED_EVIDENCE_GAP_NO_NEW_TASK**

WAT-013按第四步第五批C分类保持第7类“证据不足，待核实”。308项能力清单将其定义为：由WATCH进入EXP时保留作品修订与来源锚点，返回时恢复原作品情境；并要求对应业务记录保存主体、对象引用、状态/版本、时间及必要来源/审计关系，不能把界面临时状态当作业务真源。

B3 V1.42确有通用C-03 EXP↔WATCH合同，规定typed refs、精确Revision、chapterRef/timecode、sourceSurface、ReturnAnchor及目标端重新鉴权；WAT-012也已按C-03准入B线。但当前未找到WAT-013能力ID级独立B3条款或明确Mapping关系，不能仅凭主题相似把C-03等同于WAT-013完整能力，也不能自动认定WAT-012的B线整改覆盖WAT-013。

**保持证据不足待核实，不新增A/B/C任务，不判为设计缺项或独立工程缺陷。** 后续只有取得精确能力级条款/Mapping关系，或能够直接证明WAT-013业务记录契约的代码/API/Schema/真实回执，才可重新分类。

## 2. 能力定义与分类来源

- 308项能力清单：`tasks/results/MAB/STC06_墨痕全平台设计能力完整清单_20261212_V1.0.md`，Blob `e804c27136bc7e4c394e6b2800116c0a9ee06fcf`，WAT-013所在行定义版本化作品起源锚点、主体/对象/状态版本/时间/来源审计记录。
- 第四步第五批C分类：`tasks/results/MAB/MAB_第四步全平台补充_第五批C_联合能力映射与B3七类分类_20261215_V1.0.md#L73`，Blob `d8c323319925dca6554a87a22e3d4657b68a6186`：明确没有取得WAT-013对应领域01/02直接证据、未找到能力ID级精确条款、不能按主题相似补图；关系保持待核实，不等于无依赖。
- 唯一B3：V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`；存在通用B3-CL-RUNTIME-001 §3.7/§3.6及C-03交接合同，但B3正文未出现WAT-013能力ID或“带版本起源锚点”能力级独立条款。
- WATCH专业合同V1.1：Blob `f7ffe7430b76dc9e69a89f3e7fd8da3151e2d21e`；§9.4描述EXP↔WATCH跨面交接和ReturnAnchor，但没有建立WAT-013能力ID映射。
- EXP体验合同：`specs/EXPERIENCE_CONTRACT.md`，Blob `9d001366ffaf8a262abc7883cc5885e0e15bc495`；§10.3规定用户主动确认、typed refs、精确revision、最小intent、purpose/scope、rights/qualification refs和return anchor，属于通用跨面合同，不单独证明WAT-013映射完成。

## 3. 当前main证据（只用于辨别缺失类型）

- `apps/web/app/watch/WatchGallery.tsx` Blob `51ba93eb8ba40059a040885e0b1949223c2c60a9`：Watch adapter可输出当前work/revision typed ref和本地ReturnAnchor；`getAllowedActions: () => []`，EXP入口disabled。ReturnAnchor当前是work/revision路径和viewKey索引，没有明确chapterRef/timecode持久化回执。
- `apps/web/app/api/explore/sessions/route.ts` Blob `ab46bbd67dcfcf750a37abbbdba7eb7e8b89e89a`：创建Owner ExploreSession并写入任意JSON origin_snapshot；未对WAT-013所需的对象Revision、章节锚点、状态版本、来源/审计字段建立完整校验合同。
- `apps/web/app/api/explore/sessions/[id]/return/route.ts` Blob `825ddb37c4eb4e0a62a93285ac70dd96973e36eb`：仅检查origin中是否存在work_id并返回来源；没有验证精确Revision、chapterRef/timecode或目标端资格/权利，也没有证明原作品情境已恢复。
- `supabase/migrations/202610281000_explore_sessions.sql` Blob `b7bfe557f9a9fb7b8e62d8cf9d85bd1adc1bad7a`：ExploreSession有`session_id`、`intent`、`origin_snapshot`、`created_at`；后续管理迁移增加title/archived，Owner字段另有既有实现。现有origin_snapshot可能是未来载体，但没有证据证明它已满足WAT-013完整业务记录契约。
- 上述代码证据与WAT-012 C-03存在交叉，但尚不足以建立WAT-013独立能力的B3/Mapping归属；不能据此自行拆分第二套起源锚点业务表，也不能把WAT-012准入自动扩展为WAT-013准入。

## 4. 待核实边界与后续补证条件

仅保留以下待核实问题，不在本批转成任务：

1. **能力级设计归属：** 是否存在明确B3条款/专业合同章节，逐项覆盖WAT-013能力定义，而非仅有C-03通用交接字段。
2. **Mapping关系：** 是否存在WAT-013到B3-CL-RUNTIME-001、C-03或其他Mapping的明确关系边；必须有精确ID和来源，不按语义相似推定。
3. **业务记录归属：** 既有ExploreSession/origin_snapshot是否就是WAT-013所要求的业务记录；若是，需证明其主体、对象Revision、状态/版本、时间、章节/片段来源和审计关系均有明确字段/合同与持久化回执。
4. **WAT-012交叉覆盖：** WAT-012 B线实施完成后，可凭实际代码/API/Schema/隔离测试回读判断是否覆盖WAT-013；当前不能预先认定。
5. **生产必要性：** 真实跨面交接E2E仍未验证；79关系SCOPE_ONLY/RELATION_UNRESOLVED_HOLD，85 NOT_VERIFIED，G229 G_HOLD_RETAINED。

## 5. 最终处理结论

**KEEP_UNVERIFIED_EVIDENCE_GAP_NO_NEW_TASK**

- 不新增A线：未证明能力级B3设计缺项。
- 不新增B线：未建立WAT-013独立工程缺陷/明确整改范围；WAT-012 C-03任务不得自动扩展。
- 不新增C线：无新的真实生产触发/执行回执。
- 不判定无依赖：保持待核实，不得把证据缺失等同于无关系。
- 本批未运行测试、未访问生产DB/Storage、未发起HTTP/Runtime、未修改代码/Schema/权限/生产数据。

## 6. 自检

- [x] 按策略总表原始行序：WAT-012之后进入WAT-013；下一项WAT-018。
- [x] 回读308项能力清单、第五批C分类、B3、WATCH合同、EXP体验合同及当前main代码。
- [x] 区分通用C-03设计与WAT-013能力级独立条款/Mapping关系。
- [x] 不将WAT-012 B线准入自动扩展到WAT-013。
- [x] 保持证据不足待核实，不推定无依赖，不新增A/B/C任务。
- [x] 未运行测试、未访问生产DB/Storage、未修改代码或生产数据。
