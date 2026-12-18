# MAB第五步第一阶段步骤1.4｜第九十三批 KNO-005 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`6cdd405e77e09d7fa7ac13993be5f90b1ae051e9`
- 执行依据：PLAN V4.57 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：KNO-005｜L4人文发现与解释
- 步骤1.4计数：99/308 → 100/308
- 策略总表原始行序下一项：KNO-023｜局部重算

## 1. 核验结论

**PARTIAL_ADMIT_B_D04_G3_D05_G4_QUALIFICATION_POLICY_ALIGNMENT_ONLY**

KNO-005保持第1类“设计依据完整”。B3 V1.42第4章原§19.20/§19.21已完整定义L4解释对象、FindingRevision、understanding_delta、替代解释、未决问题、不确定性、当下联系、A01—A12方法、N01—N06执行层、G4五用途独立资格、Reviewer职责、D05交接及失败/HOLD边界。本批不新增A线设计补充，不重复补图。

但当前main静态源码显示D04 G3、D05 G4恢复资格链仍把资格`valid_until`直接按日历比较；D04/D05恢复输入SQL也有同类过滤；对应G3/G4 checker测试将过去日期直接判为无效。这与Owner已接受的资格有效性政策不一致。该问题属于D04/D05恢复读取链的窄工程缺陷，不构成B3设计缺项。

**仅准入B线定点修正D04 G3与D05 G4资格检查/恢复输入及对应测试**；不准入完整D04人文推理、A01—A12/N01—N06实现、L4工作台、G4五用途全面Reviewer绑定、D05生产投影或G5消费。

## 2. 权威依据

- 唯一策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，执行前Blob `1fdba6318e68bf832d30cbb66e945ceea0dded3e`；KNO-005第1类、`INHERIT_READY_NO_DESIGN_REPEAT`。
- 第四步第五批C分类来源：`tasks/results/MAB/MAB_第四步全平台补充_第五批C_联合能力映射与B3七类分类_20261215_V1.0.md#L93`，Blob `d8c323319925dca6554a87a22e3d4657b68a6186`。
- 唯一B3：V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`；B3-CL-AGENT-001、B3-CL-REG-001，第4章KNO-005原§19.20/§19.21。
- G0—G5专业合同：`specs/data-production/gates/G0-G5_MACHINE_GATE_CONTRACT_V3.0.md`，正文V3.1，Blob `46b3d5a5eb0dc162b1c4c1ca88cb8fb53004c192`。
- Owner资格有效性政策：`tasks/implementation/MAB/progress.md`中2026-12-10 `MAB-STC06-GATE-QUALIFICATION-CONTENT-BOUND-01`，Blob `753ad723ea48b7f09612c4a1d4a3709c5007f4b2`；资格`valid_until`不因日历经过自动失效，长期资格须有合法`long_term_basis`及五类`re_review_on`条件。
- 共享资格内容绑定/长期资格迁移：Blob `eb874dd18f502c758284c3574a9917f3bcd0e7fa`及`9ca1cd117d082d482149e275c8a4724adffa34ef`；本批只读其设计与源码，不执行迁移，不推断已应用生产。
- 资格`valid_until`与权利/媒资/操作许可自身的`rights_valid_until`分开处理；本批不改变任何权利期限。

## 3. 当前main工程证据

- `pipelines/data-production/adapters/d04-humanistic-discovery.mjs` Blob `df33bf6d1034c7d356b78ccf371c7dbd8c2db2fc`：支持A01—A12方法ID检查；无`context.extractHumanisticFinding`时返回`EXTRACTION_NOT_IMPLEMENTED`/HOLD；不自签G4。
- `pipelines/data-production/orchestrator/d04-g3-qualification.mjs` Blob `a9e5849a08e780a80f9ea18fdd4387c90838bcbe`：校验独立G3、D03 job、Reviewer Binding、consumer、精确ClaimRevision、audit和revision；同时要求`valid_until`为未来日期。
- `pipelines/data-production/orchestrator/d04-resume-input.mjs` Blob `3fc670092afddad489204f39762317fc8951f64f`：按run scope、当前G3及精确ClaimRevision重建A06/BE候选；G3 SQL仍对`qualification_current.valid_until`与`gate_audits.valid_until`做日历过滤。
- `pipelines/data-production/orchestrator/d05-g4-qualification.mjs` Blob `85f8bed8d4c68baa959f5aaf4d2e38f9d4bf10a5`：校验独立G4、D04 job、Reviewer Binding、consumer、精确Finding、audit和revision；同时要求`valid_until`为未来日期。
- `pipelines/data-production/orchestrator/d05-resume-input.mjs` Blob `8b7c68aafefc317aef86ee648402b8460a6a88c8`：重建D05投影时，对G4与上游G3资格查询均使用`q.valid_until > now()`/`a.valid_until > now()`日历过滤。
- 对应checker测试：`tests/data-production/d04-g3-qualification.test.mjs` Blob `7f6e3d04eeec3f209145be8bb3ba4c5493795dc5`、`tests/data-production/d05-g4-qualification.test.mjs` Blob `e5fb5c8e11313f3e8c9bad5190777df1cbc2e802`，均将过去的资格valid_until作为拒绝条件。
- 对应恢复输入测试：`tests/data-production/d04-resume-input.test.mjs` Blob `2f506a25fbca736ff3609f99ffa396235a352d4a`、`tests/data-production/d05-resume-input.test.mjs` Blob `7ef11534147f900597b5d53d6996ae83c8f12afe`，覆盖scope、精确对象、G3/G4和Reviewer绑定，但未覆盖Owner批准的长期/有限日期语义；本批未运行测试。
- D04当前仅有A06窄确定性恢复输入，不代表A01—A12/N01—N06推理实现；D04 FE工作台、FindingRevision完整链、G4五用途独立Reviewer绑定和真实D05消费均未生产证明。

## 4. B线定点整改准入范围

仅允许以下最小修正：

1. `d04-g3-qualification.mjs`：移除本地资格`valid_until > Date.now()`判据，使用既有共享当前资格/内容绑定有效性判定；保留独立G3 PASS、D03 stage/job、Reviewer Binding、producer consumer、精确ClaimRevision、audit和revision绑定。
2. `d04-resume-input.mjs`：移除G3资格记录的日历日期过滤，改用共享当前资格判定；保留run/project/source scope、ClaimRevision、evidence link、G3独立审计、A06/BE和UNASSESSED候选边界。
3. `d05-g4-qualification.mjs`：移除本地G4资格日期比较，使用共享当前资格判定；保留独立G4 PASS、D04 job、Reviewer Binding、producer consumer、精确Finding、audit和revision绑定。
4. `d05-resume-input.mjs`：对G4与上游G3读取统一使用共享当前资格合同，不再重复比较资格valid_until日历日期；保留run scope、G3 ClaimRevision、G4 Finding、Reviewer/Job、Evidence及投影依赖绑定。
5. 对应四组测试：有限日期已过但共享资格仍当前有效时应通过；合法长期资格（`valid_until=null`且具`long_term_basis`和五类复审触发条件）应通过；缺资格、错误Reviewer/Job/Stage/对象/Revision、HOLD/REVOKED/依赖失效仍须失败关闭。
6. 不修改G4五用途政策、不创建新资格表/函数/第二Gate；不将权利/媒资许可期限与资格有效性混同。

## 5. 不准入与限制

- 不准入A线：B3设计依据完整，不重复补图。
- 不准入超出上述路径的B线：不实现A01—A12/N01—N06人文推理、不建设完整L4工作台、不补全FindingRevision持久化链、不扩展G4五用途Reviewer Binding、不建设D05完整生产投影或G5消费者。
- 不准入Schema/Migration/RLS/GRANT/Reviewer Binding/Service Credential/Storage/生产数据/Runtime/Provider/费用/部署。
- 不准入C线生产取证、G3/G4资格签发/撤销、生产读取及真实E2E。
- 79项关系生产证据HOLD；85项历史触发NOT_VERIFIED；G229 G_HOLD_RETAINED；专业Gate、独立Reviewer和Owner权限边界保持。
- 本批未连接生产DB/Storage、未运行测试、未发起HTTP/Runtime请求；仅确认静态代码路径，不宣称已造成生产记录拒绝或生产事故。

## 6. 最终准入结论

**PARTIAL_ADMIT_B_D04_G3_D05_G4_QUALIFICATION_POLICY_ALIGNMENT_ONLY**

KNO-005设计依据完整；仅因新发现的D04/G3与D05/G4恢复资格路径日历有效期比较和Owner现行政策不一致，释放限定B线修正。D04完整人文发现、G4五用途独立资格、D05生产投影及G5真实消费仍为未完成/HOLD/NOT_VERIFIED。

## 7. 自检

- [x] 按策略总表原始行序：KNO-004之后进入KNO-005；下一项KNO-023。
- [x] 继承B3 V1.42第1类设计完整结论，不重复B3反向审查或补图。
- [x] 直接读取D04 Adapter、G3 checker/resume input、D05 G4 checker/resume input及四组测试。
- [x] 将资格valid_until与权利/媒资rights期限分开。
- [x] 只准入D04/G3、D05/G4恢复资格检查和对应测试的窄B线修正；不扩展完整D04/D05建设。
- [x] 未运行测试、未访问生产DB/Storage、未修改代码/Schema/RLS/GRANT/Reviewer/生产数据/Runtime/部署；生产状态HOLD、E2E NOT_VERIFIED保持。
