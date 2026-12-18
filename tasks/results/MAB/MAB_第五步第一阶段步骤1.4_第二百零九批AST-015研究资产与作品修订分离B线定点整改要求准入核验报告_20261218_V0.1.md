# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第二百零九批AST-015研究资产与作品修订分离准入核验报告

- 日期：2026-12-18（UTC+8）；仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 执行依据：PLAN V5.81 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 起始main HEAD：`7dafa822ccbbfc9e78be5e3b41c94426abec52cd`；策略总表原始行286；单项独立核验。
- 结论：`PARTIAL_ADMIT_B_TARGETED_FE_BE_CROSS_OBJECT_IMPACT_AND_INDEPENDENT_GATE_REVOCATION_ENTRY_REMEDIATION_REQUIREMENTS_ONLY`。仅准入B线FE/BE定点整改要求；DATA保持已实现，不重复施工；86 PASS不重测、G229 HOLD保留，不授权代码/Schema/权限或生产实施。

## 一、设计依据与分类

1. 第四步II-1能力级B3反向审查矩阵CSV原始行33（Blob `ac7a7a588f87de50ee4d0dd74717068da0b1c2bc`）判定设计依据完整；能力要求是作品删除/撤回不自动删除合法知识资产，知识资格撤销触发下游依赖影响处理。
2. 当前B3 V1.42 Blob SHA：`7a82f6410396a44193484311eafc095c3b4c95ee`；§3.3 S-03/S-04明确Studio 13类知识资产、WorkRevision唯一正文真源、不可变修订、依赖/资格边界及Gate专业职责。
3. KALC当前Blob SHA：`ea96bd0c5519e2f2dd0470f67daf841489ea44d7`；§10/§16分别定义资产生命周期、来源/依赖引用、资格与失效边界。
4. DATA状态按既有审计保持“已实现”：`studio.asset_heads/asset_revisions`与`publication.work_revisions`分离；作品撤回/删除不级联删除研究资产；Gate撤销按dependency_snapshot递归失效下游资格。仅FE/BE部分实现形成B线差异，不重复施工DATA。

## 二、当前main代码直接核验

- **FE：** `apps/web/app/studio/StudioWorkbench.tsx` Blob SHA `68369dce2026a6d193e994c1450b97eb5f8b9007`，L2600—L2676资产抽屉说明研究资产与正式作品Revision分面呈现；当前工作面未接入studio.asset_heads/asset_revisions只读投影，也没有跨对象关系/影响清单。
- **资产/作品存储：** `packages/data-access/src/studio-asset-repository.mjs` Blob SHA `ba22cff59f0da30ebebe5cf904586230bcbdc65b`支持资产Revision和依赖引用；`publication.work_revisions`继续由作品服务管理，不与Studio研究资产共用修订身份。
- **Operator失效申请：** `apps/web/app/api/admin/assets/[id]/invalidation-requests/route.ts` Blob SHA `54a1d3781f500a4f676d84d6f967354e9456c7c6`只允许Operator进入，但调用legacy `revokeGate` wrapper。
- **Gate撤销Route：** `apps/web/app/api/governance/gates/revoke/route.ts` Blob SHA `f94ceac7b2d9117edff6502712a1595c6c8d0102`同样调用legacy wrapper；`apps/web/lib/gate-revoke.ts` Blob SHA `9950e3935a6f9e75d80e88bae01062251eb0064b`明确返回`INDEPENDENT_GATE_REVOCATION_REQUIRED`，因此当前API返回503 HOLD。该HOLD是保护，不得以直接更新或删除资格记录绕过。
- **独立Gate authority：** `packages/data-access/src/gate-authority-repository.mjs` Blob SHA `31521195e389e5b143a2e2d5e87c57b992388b03`要求独立、最小权限signer连接，并要求Reviewer身份、精确auditId、requestId和reason；可调用`control.revoke_gate_qualification`。
- **影响计算：** `packages/data-access/src/invalidation.mjs` Blob SHA `18c2d46f8e22b0fb7bdd10b3a222ae48a235a99a`中的`computePreciseInvalidation`是纯计算函数，按反向依赖闭包生成受影响发布修订、用途/范围/消费者、暂停请求和重审请求；不修改Gate裁决、不追加REVOKED审计。未知依赖失败关闭。
- **DATA既有机制：** 第二步工程矩阵V5.04#L330及I-3矩阵CSV行33记录FK restrict/不级联删除、gate_audits/supersedes/current_valid与dependency_snapshot递归失效下游资格、保留源研究资产及历史版本。此层保持已实现，不据FE/BE缺口重复派发DATA任务。
- **E2E：** 现有测试定义覆盖反馈撤回/历史脱敏和Gate依赖失效算法；未取得生产环境“作品删除/撤回后研究资产仍可读”以及“知识资格撤销后下游作品/投影即时失效并展示影响清单”的真实运行回执。

## 三、B线定点整改要求准入

**FE**
1. 建立跨对象影响视图，关联Studio研究资产AssetRevision、WorkRevision、PublishedPointer、Gate资格和精确依赖路径。
2. 明确显示作品撤回/删除不级联删除合法研究资产；知识资格撤销会影响哪些下游作品修订、发布分面、用途/范围/消费者，以及暂停/重审状态。
3. Operator失效申请须显示HOLD、原因、所需Reviewer/授权信息及待办状态，不显示虚假的撤销成功。

**BE**
1. 保留现有Operator申请入口与只读影响计算；legacy `revokeGate`返回503必须继续失败关闭。
2. 只有在独立Reviewer身份、精确signed gate_audit_id、幂等request_id、理由及独立最小权限signer连接齐备后，才接入`createGateAuthorityRepository.revoke`/`control.revoke_gate_qualification`。
3. 不允许Operator直接UPDATE gate_audits/current_valid或直接DELETE qualification_current；不允许普通Web/Producer数据库连接充当Gate signer。
4. `computePreciseInvalidation`只计算影响与暂停/重审请求，不签发或撤销Gate；未知依赖仍BLOCKED，不推断无依赖。

**DATA**
- 保持已实现状态：研究资产与WorkRevision独立身份/生命周期；FK restrict；Gate撤销递归失效下游资格但不删除源研究资产。
- 不新增表、第二资产库或第二Gate真源；不重复做DATA整改。

## 四、限制与验收

- 86=`PASS`/`KEEP_EXISTING_PASS_NO_RETEST`，仅限原真实Production样本观察范围，不外推为所有对象/时间的不变式。
- G229=`G_HOLD_RETAINED`/`KEEP_G_HOLD_NO_RELEASE`；A_G=G；11领域E00待核实，不推定无依赖。
- E2E=`NOT_VERIFIED`；需真实验证作品撤回/删除不删除研究资产、精确Gate资格撤销、依赖闭包、受影响分面暂停/重审、未知依赖失败关闭、Reviewer独立签署、Operator无权直接撤销、撤销幂等及跨Project隔离。
- 本批不授权代码/API/Schema/Migration/DB/RLS/GRANT/Storage/Runtime/生产数据/Provider/费用/部署操作；不运行测试/E2E，不调用Provider。

## 五、策略表与状态同步

- 仅写入AST-015的B3 V1.42章节定位及四个步骤1.4字段；保留第5类、FE/BE部分实现、DATA已实现、E2E无法验证、86 PASS、G229 G_HOLD和A_G=G。
- 本批后正式累计285/308；策略表23项四字段全空，从AST-001（原始行287）及之后开始；部分写入行0。
- 下一项严格按策略总表原始行序为AST-001（原始行287）。
- 原子写入本报告、策略总表、progress、CURRENT、PLAN V5.82、AUTHORITY_INDEX；提交SHA由Git历史核验，不在本报告自引用。
