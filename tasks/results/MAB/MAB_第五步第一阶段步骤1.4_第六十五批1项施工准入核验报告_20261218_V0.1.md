# MAB第五步第一阶段步骤1.4｜第六十五批 DLG-009 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0
- 分支：main
- 起始HEAD：48e9c24523d418bc3f12506185b18eeecdc453cc
- 执行依据：PLAN V4.28 §4.2；TASK_EXECUTION_PROTOCOL V0.5
- 能力：DLG-009｜生产候选与正式成果分离
- 批次类型：单项独立核验（B线FE定点整改准入）
- 步骤1.4计数：71/308 → 72/308
- 策略总表原始行序下一项：DLG-004｜D03历史世界建构

## 1. 核验结论

**ADMIT_B_FE_TARGETED_REMEDIATION_E2E_NOT_VERIFIED**

DLG-009保留第四步既定第5类“工程实现缺陷，但设计依据完整”。B3 V1.42第6章Mapping M5-01及第5章（原§13.6—§13.9）已完整规定生产候选、独立Gate资格、正式发布指针与消费端权限分离；BE和DATA实现路径已存在。本批只准入FE定点整改，不对BE/DATA重复施工。

**准入范围：** Studio/Admin/WATCH前端补齐D00—D05各阶段候选修订、独立Gate资格、正式发布指针及消费者读取状态之间的精确版本关系展示；清楚区分“候选已提交”“Gate已PASS”“编辑/发布审批已通过”“正式发布指针已安装”“消费者当前可读”五种事实。

**不准入：** BE/API/Schema/Migration/RLS/GRANT/Storage改动；新建Candidate/Gate/Publication表或第二发布服务；改变G0—G5、Reviewer、Operator、Owner或媒体权利边界；任何生产Runtime、真实数据、Provider、费用、部署操作。真实候选→独立Gate→正式发布→WATCH消费/撤回E2E仍NOT_VERIFIED。

## 2. 本项来源与设计依据

- 唯一策略总表：tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv，Blob 0c61d72f7c472eb1b968dcdaac0b0aab36def4b6；DLG-009原始行序及四个步骤1.4字段此前为空。
- 第四步第五批C分类：tasks/results/MAB/MAB_第四步全平台补充_第五批C_联合能力映射与B3七类分类_20261215_V1.0.md，Blob d8c323319925dca6554a87a22e3d4657b68a6186，#L121；确认第5类工程实现缺陷、设计依据完整。
- 第二步第五批10项代码路径定位报告：tasks/results/MAB/MAB_第五步第一阶段步骤1.2_第五批10项代码路径定位报告_20261217_V0.1.md，Blob 49e340a2738b1befbf34e7126f20b872981f0fa5，DLG-009小节；FE部分实现，BE/DATA已实现，E2E无法验证。
- 唯一B3 V1.42：tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md，Blob 7a82f6410396a44193484311eafc095c3b4c95ee；第6章Mapping M5-01及第5章原§13.6—§13.9。

## 3. 当前main直接代码与数据证据

### 3.1 FE：有状态入口，缺跨对象版本关系

- apps/web/app/studio/StudioWorkbench.tsx，Blob 68369dce2026a6d193e994c1450b97eb5f8b9007：StudioProductionReadback只承载status/current_stage及terminal的stage/gate_code/disposition/independent_gate_audit_id/reason；生产面板显示当前阶段与终态门信息，另提供“查看已发布作品”入口；没有逐Stage候选candidate_id/artifact_revision与published pointer精确关系的完整呈现。
- 同文件U0—U4阶段入口是Studio创作工作流，不等于D00—D05生产阶段；不能将五阶段UI的状态误认作六阶段Gate状态。
- apps/web/app/admin/AdminWorkbench.tsx，Blob ec6ff6b5bdac92bdab8c5a3023021f30188b2586：GateAudit时间序展示gate_code/object_id/result/current和签发身份；候选区展示submitted/consumed/HOLD数量；发布管理区另行展示published pointer及revision。现有面板分别展示这些真源，但没有稳定、逐项地把GateCandidate→artifact revision→GateAudit/qualification_current→published pointer→WATCH消费者读取串成一条可回查的版本关系。
- FE缺口因此限定为呈现与导航：Studio/Admin应显示候选修订和正式发布修订的差异、当前Gate及审核身份、发布指针目标、WATCH当前可读状态；不能在前端自行推断PASS或拼接不存在的指针。

### 3.2 BE：既有分离链已实现，本批不重复施工

- apps/web/app/api/governance/gates/decisions/route.ts，Blob 9a62d5dbb80a61467c3ce78c791025b41481ab3d：Reviewer身份校验，签发作品级编辑/发布决策并绑定精确work_id/revision_id；该Editorial决策不等于G0—G5专业Gate。
- apps/web/app/api/works/[id]/publish/route.ts，Blob c353bd1f2a9a5c37033633e093249db9ecdd2dba：Operator身份校验后调用publishWork；Operator不能代签Reviewer或专业Gate。
- apps/web/lib/publication.ts，Blob 324e529f98f4d121082eba9b9b2f0e34ff9d9a83，#L206-L330：校验submitted revision、provenance refs、绑定同一revision的最新Reviewer approved、媒体权利、Reviewer与Publisher两把钥匙及当前独立G5；随后原子地将精确revision转为published并安装published_pointers；WATCH只读已发布指针。
- pipelines/data-production/orchestrator/d05-fact-publish.mjs，Blob 8edcd653028144d8cfcbb68777e0f3bbe809cf25：D05确定性产出P02 world_projection候选，qualification仍为UNASSESSED；P03/P06方法绑定仍HOLD时如实不产出，不伪造正式读模型或G5。

### 3.3 DATA：候选、Gate与正式指针已分离

- supabase/migrations/202610310910_k3_gate_candidates.sql，Blob 1ecc7f10085b42755e1cbb8c369810d5d338ab8f，#L1-L60：control.gate_candidates绑定run/stage/gate/object/artifact_revision/purpose/scope/consumer/dependency/evidence_refs/input_fingerprint；control.gate_audits绑定candidate及签发信息；qualification_current保存当前用途级资格。生产候选、Gate审计与当前资格并非同一对象。
- publication.published_pointers由publication.ts在检查通过后精确指向已发布work/revision；WATCH listPublished只读取正式发布指针，并对Studio正式作品走相应映射/失效处理。
- DATA按第二步结论为已实现，本批不新增字段、表、索引、策略或Migration；若后续发现实际Catalog与本报告证据不符，应另行回到数据差异核验，不在本项预防性扩建。

### 3.4 E2E：NOT_VERIFIED

- 已有测试：tests/data-production/gate-enforcement.test.mjs Blob e262fea1ac9516b86076c0d92da943e8119e5b50；gate-stage-candidate-selection.test.mjs Blob 47be9960dcddc317e3e068678285b5d080796d54；gate-stage-output-attestation.test.mjs Blob b1bf7ce851e7131065880f2aca973f8944437de0；tests/data-production/d05-fact-publish.test.mjs Blob 6252cb77969139c208133a6dc6cda90e07f3c357。
- 这些测试覆盖候选选择、Gate lineage、输出指纹、D05确定性候选等局部合同；本批未运行测试，也未取得真实候选提交→独立Reviewer/G5签核→Operator/发布审批→指针安装→WATCH消费→撤回/失效的生产E2E日志。

## 4. FE定点整改准入清单

| 任务 | 定点整改 | 完成标准 |
|---|---|---|
| FE-1 Studio阶段候选视图 | 对D00—D05逐阶段显示候选对象ID、artifact_revision、stage/job、candidate状态、Gate code/current qualification、GateAudit引用与用途/范围；无候选时明确显示未生成。 | 不以当前stage或terminal摘要代替六阶段对象状态；候选始终标记为候选/未发布。 |
| FE-2 Admin治理关系 | 将GateCandidate、精确artifact revision、GateAudit/qualification_current和正式published pointer以稳定ID关联呈现；区分专业Gate签发与作品Editorial Reviewer决策。 | Reviewer/Operator可追溯同一候选的输入指纹、版本、签发者、当前资格、编辑审批及正式发布目标；不把两个审批体系合并。 |
| FE-3 D05发布与WATCH消费状态 | 展示D05候选、G5资格、Editorial/Owner治理批准、媒体权利、Operator发布及published pointer安装的独立状态；WATCH显示实际消费的pointer/revision与当前资格。 | G5 PASS不自动显示“已发布”；只有正式指针存在且消费端资格有效才显示可读；撤回/失效后不回退消费候选。 |
| FE-4 版本差异与失效说明 | 当candidate revision与published revision不同、旧指针被supersede、Gate失效或无当前资格时显示差异和原因。 | 前端只使用服务端真实refs/status，不推测、拼接或从历史PASS复活当前状态。 |

## 5. 强制边界与验收

1. Candidate、GateCandidate、GateAudit、qualification_current、Editorial decision、published revision/pointer、WATCH消费状态是不同事实，不得合并成一个approved/published字段。
2. G0—G5仍由独立Reviewer签发；Operator仅执行发布；Reviewer不能同时作为Publisher（受控例外按既有规则）；Owner治理批准与媒体权利检查独立。
3. 每个状态必须绑定精确object_id/artifact_revision/input_fingerprint/purpose/scope/consumer及当前Gate audit；旧revision或历史PASS不得覆盖当前状态。
4. 中间D00—D04候选没有正式公开指针时应显示“候选/未发布”，不得构造published pointer；D05也只有完成全部发布条件后才可显示正式指针。
5. WATCH只能消费published pointer指向的精确revision，并重新核验当前资格/失效状态；不能回退到candidate或预览数据。
6. BE/DATA已实现，本批不改API、Schema、RLS、GRANT或发布逻辑；E2E保持NOT_VERIFIED，不得用局部测试推断生产全链PASS。

## 6. 准入结论与限制

**准入：** B线FE定点整改，范围为FE-1至FE-4。BE/DATA保持既有实现与权限边界；E2E作为后续验证，不在本批声称完成。

**限制：** 不新增Candidate/Gate/Publication对象或表；不改BE/DATA/权限/Storage；不改变G0—G5、Reviewer/Operator/Owner、媒体权利与WATCH消费规则；不执行生产Runtime/部署。

## 7. 自检

- [x] 设计依据完整，继承第四步第五批C分类，不重复补设计。
- [x] FE部分实现、BE/DATA已实现、E2E无法验证分别判断；仅对FE提出整改。
- [x] 区分专业Gate、Editorial审批、Operator发布和正式指针。
- [x] 未把候选、G5 PASS、局部测试或预览写成正式发布/生产PASS。
- [x] 下一项按策略总表原始行序为DLG-004。