# MAB第五步第一阶段步骤1.4｜第九十二批 KNO-004 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`c1e959e5272d0da50f33f750f51ae772d1a217db`
- 执行依据：PLAN V4.56 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：KNO-004｜L3历史世界建构
- 步骤1.4计数：98/308 → 99/308
- 策略总表原始行序下一项：KNO-005｜L4人文发现与解释

## 1. 核验结论

**PARTIAL_ADMIT_B_D03_G2_QUALIFICATION_POLICY_ALIGNMENT_ONLY**

KNO-004保持第1类“设计依据完整”。B3 V1.42第4章（原§19.19、§19.21）、B3-CL-REG-001/B3-CL-AGENT-001、KALC及G0—G5合同已覆盖D03世界建构工作台、W01—W10方法、N01—N06技术执行层、L3对象/ClaimRevision、G3七用途、独立Reviewer、D04精确Revision交接及失败/HOLD边界。本批不新增A线设计补充，不重复补图。

新发现一项具体工程不一致：D03 G2恢复资格检查仍把资格`valid_until`直接按日历比较；对应单测也将日期已过判为无效。这与Owner已接受的资格有效性政策（资格`valid_until`不因日历经过自动失效；长期资格须有合法依据及复审触发条件）不一致。该问题属于D03恢复读取路径的窄工程缺陷，不构成B3设计缺项。

**仅准入B线定点修正D03 G2恢复资格检查及对应测试**；不准入完整D03工作台、W01—W10/N01—N06抽取实现、G3七用途全面接通、Schema/权限/生产操作或部署。

## 2. 权威依据

- 唯一策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，执行前Blob `6198833a222c1b1f1175364e95823707c3ba31c6`；KNO-004第1类、`INHERIT_READY_NO_DESIGN_REPEAT`。
- 第四步第五批C分类来源：`tasks/results/MAB/MAB_第四步全平台补充_第五批C_联合能力映射与B3七类分类_20261215_V1.0.md#L92`，Blob `d8c323319925dca6554a87a22e3d4657b68a6186`。
- 唯一B3：V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`；B3-CL-REG-001、B3-CL-AGENT-001，第4章KNO-004原§19.19/§19.21。
- G0—G5合同：`specs/data-production/gates/G0-G5_MACHINE_GATE_CONTRACT_V3.0.md`，正文V3.1，Blob `46b3d5a5eb0dc162b1c4c1ca88cb8fb53004c192`。
- Owner资格政策：`tasks/implementation/MAB/progress.md`中2026-12-10 `MAB-STC06-GATE-QUALIFICATION-CONTENT-BOUND-01`，Blob `753ad723ea48b7f09612c4a1d4a3709c5007f4b2`；资格日期不参与日历自动失效，长期资格要求`long_term_basis`与五类`re_review_on`条件。
- 共享资格迁移：`20261210120000_gate_qualification_content_bound_validity.sql` Blob `eb874dd18f502c758284c3574a9917f3bcd0e7fa`；`20261210160000_gate_long_term_qualification.sql` Blob `9ca1cd117d082d482149e275c8a4724adffa34ef`。后者用`coalesce(valid_until,'infinity')`统一长期资格与内容绑定判定；生产迁移状态仍按前序限制，本批不触碰生产迁移。

## 3. 当前main工程证据

- `pipelines/data-production/adapters/d03-world-construction.mjs` Blob `65dfe2c98e691a36c0a31a66f7584f7e7bd0a4be`：支持W01—W10方法ID检查；无`context.extractWorldClaim`时返回`EXTRACTION_NOT_IMPLEMENTED`/HOLD；注入候选才产生Adapter输出，不自签G3。
- `pipelines/data-production/orchestrator/d03-resume-input.mjs` Blob `510e08da545b340572eb9666a9fcaf6b5cb1ce83`：恢复输入从持久化run scope、当前G2和精确L2 MaterialEvidence重建；SQL仍包含`q.valid_until is null or q.valid_until > now()`及`a.valid_until is null or a.valid_until > now()`两个日历过滤。
- `pipelines/data-production/orchestrator/d03-g2-qualification.mjs` Blob `19e775cb16e3806dc97d662d586f83db30f6a282`：检查独立G2、stage/job、Reviewer Binding、consumer、evidence、audit和revision；同时要求`valid_until`可解析且晚于当前时间，导致仅因日期已过的资格被拒，也无法通过无日期的合法长期资格。
- `tests/data-production/d03-g2-qualification.test.mjs` Blob `b34da24eb2d1067c0a3cb881a1bf7ef5608085ce`：当前将过去的`valid_until`作为必须拒绝的测试情形，与Owner政策不一致；本批未运行测试。
- `tests/data-production/world-meaning-adapter.test.mjs` Blob `0d25f3adb7a84f4c15804c0f120d87a570e60b7d`：覆盖未注入抽取器HOLD、注入模拟候选PASS、未知方法HOLD；不证明N01—N06真实抽取已实现。
- B3设计完整，但D03 FE工作台、W01—W10/N01—N06完整执行、全对象G3输出核验及七用途生产资格均未形成证明。

## 4. B线定点整改准入范围

仅允许对以下范围作最小工程修正：

1. `d03-g2-qualification.mjs`：不得自行用`valid_until > Date.now()`判断G2资格当前有效；应依赖既有共享当前资格/内容绑定判定，并继续校验独立G2 PASS、stage/job、Reviewer Binding、consumer、精确evidence、audit和revision。
2. `d03-resume-input.mjs`：不得再以`qualification_current.valid_until`或`gate_audits.valid_until`的日历比较过滤当前G2；改为使用既有共享资格有效性合同，同时保留run scope、project、source version、raw hash、evidence唯一性、G2绑定和UNASSESSED候选约束。
3. 对应测试：增加/调整有限日期已过但共享当前资格仍有效的正向测试；增加合法长期资格（`valid_until=null`且具合法`long_term_basis`及五类复审触发条件）的正向测试；保留缺少资格、错误Reviewer、错误Stage/Job/Evidence/Revision、HOLD/撤权/非当前资格等负向测试。
4. **权利期限不得混淆：** 本项仅处理G2资格`valid_until`；来源/媒资/操作权利自己的有效期和撤权仍按权利合同独立核验。
5. 不修改Owner政策、G0—G5专业合同、G3七用途设计或任何其他能力的状态；不新建资格函数/表/第二Gate。

## 5. 不准入与限制

- 不准入A线：B3设计依据完整，不重复补图。
- 不准入超出上述精确路径的B线：不建设D03完整FE工作台，不实现W01—W10/N01—N06全套方法/作业，不扩展八类L3对象，不接通G3七用途，不重建G3/G2 Reviewer或资格真源。
- 不准入Schema/Migration/RLS/GRANT/Reviewer Binding/Service Credential/Storage/生产数据/Runtime/Provider/费用/部署操作。
- 不准入C线生产取证、G2/G3资格签发或撤销、生产读取及真实生产E2E。
- 79项关系按第四步确认继承，生产证据HOLD；85项历史触发NOT_VERIFIED；G229 G_HOLD_RETAINED；时间边界和所有专业Gate限制保持。
- 本批未连接生产DB/Storage，未运行测试，未发起HTTP/Runtime请求；上述代码不一致是静态源码发现，不宣称已造成生产事故。

## 6. 最终准入结论

**PARTIAL_ADMIT_B_D03_G2_QUALIFICATION_POLICY_ALIGNMENT_ONLY**

KNO-004设计依据完整；仅因新发现的D03 G2恢复路径日历有效期比较与Owner现行政策不一致，释放限定B线修正。B线完成后仍须按原计划完成隔离测试、G2正反资格验证及适用专业复核；D03全能力、G3七用途及真实生产运行仍为未完成/HOLD/NOT_VERIFIED。

## 7. 自检

- [x] 按策略总表原始行序：KNO-025之后进入KNO-004；下一项KNO-005。
- [x] 继承B3 V1.42第1类设计完整结论，不重复B3反向审查或补图。
- [x] 直接读取D03 Adapter、G2 resume checker/builder、对应测试及共享资格迁移。
- [x] 将Owner资格valid_until政策与rights/媒体许可期限分开。
- [x] 只准入D03 G2恢复资格检查和对应测试的窄B线修正；不把它扩大为完整D03实现。
- [x] 未运行测试、未访问生产DB/Storage、未修改代码/Schema/RLS/GRANT/Reviewer/生产数据/Runtime/部署；生产状态HOLD、E2E NOT_VERIFIED保持。
