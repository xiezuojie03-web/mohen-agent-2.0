# MAB第五步第一阶段步骤1.2补充｜ADM-004 / ADM-006新增第5类直接代码路径定位报告

- 日期：2026-12-19（UTC+8）
- 仓库/分支：xiezuojie03-web/mohen-agent-2.0 / main
- 起始main HEAD：6ffee751387ff2d43a418527b163cd21f8199210
- 依据：PLAN V5.99 §4.2第一阶段步骤1.2前置补充要求；步骤1.3分类复核；步骤1.4第一阶段收口条件。
- 本报告只补充路径定位与证据边界，不修改代码、数据库、生产或既有施工准入结论。

## 1. ADM-004｜作品治理入口

### FE
- `apps/web/app/admin/AdminWorkbench.tsx` — Blob SHA `ec6ff6b5bdac92bdab8c5a3023021f30188b2586`
- L154—159：Admin Adapter只暴露当前workspace的purpose/scope与`returnAnchor: { surface: "admin", path: "/admin" }`，没有OwnerReleaseConfirmation TypedRef、独立状态或Receipt。
- L964：页面明确标记“OwnerReleaseConfirmation独立记录未接入（HOLD）”。
- L219—258：治理任务选择状态仅为selectedTaskId/work_id/revision_id页面上下文，未建立OwnerReleaseConfirmation记录关联。

### BE / DATA
- `apps/web/app/api/admin/governance/actions/route.ts` — Blob SHA `5b743beb997aee8a69d5569e4101ff20ecc176e4`
- L20—27、L59—88：治理动作API接收taskRef/sourceTable/sourceId/objectRevision/actionKind/reason/evidenceRefs/expectedVersion/idempotencyKey并记录治理动作；该账本不等于OwnerReleaseConfirmation。
- 当前仓库递归路径定位未找到独立OwnerReleaseConfirmation route/service；`control.owner_reviews`作为治理动作来源之一，不足以证明其语义、责任、对象Revision及审计Receipt等同OwnerReleaseConfirmation。
- 未发现独立持久化真源；AdminWorkbench明确标记该能力未接入。

### 结论
- 直接代码路径及缺口已定位。
- ADM-004原步骤1.4状态继续：`HOLD_OWNER_RELEASE_CONFIRMATION_SOURCE_AND_PERSISTENCE_UNVERIFIED; NO_NEW_SCHEMA_OR_TASK`。
- 不以EditorialDecision、Reviewer G5、GovernanceAction、control.owner_reviews或Operator动作代替Owner责任确认；不新增表/Migration/RLS/GRANT。

## 2. ADM-006｜作品审核

### FE
- `apps/web/app/admin/AdminWorkbench.tsx` — Blob SHA `ec6ff6b5bdac92bdab8c5a3023021f30188b2586`
- L489—507：Reviewer独立资格签核调用`/api/governance/gates/decisions`；这是G5资格签核，不是EditorialDecision。
- L600—607：理由字段当前不被既有gate decisions接口接收，仅留在页面，不写入真源。

### BE
- `apps/web/app/api/admin/submissions/[id]/decision/route.ts` — Blob SHA `92990033134d2f11bf3a1c88493a103a41ee890d`
- L8—31：API-055仅接受approve/reject；approve直接调用`publishWork`，reject调用`rejectWork`；没有CHANGES_REQUESTED分支，也没有调用formalDecide。
- `apps/web/lib/formal-publication-chain.ts` — Blob SHA `4962b42216ca79705d8a575953745875937ab527`
- L143—174：既有`formalDecide(workId, revisionId, decision, operatorId, notes)`调用`publication.decide_editorial`，支持APPROVED/CHANGES_REQUESTED/REJECTED、幂等键及no-self-review错误映射；函数存在但未由API-055接通。
- `apps/web/app/api/governance/gates/decisions/route.ts` — Blob SHA `9a62d5dbb80a61467c3ce78c791025b41481ab3d`，L8—68：仅处理独立Reviewer知识/媒体权利Gate签核，不是EditorialDecision。
- `supabase/migrations/20261114190000_mab_m5_st09_editorial_publish_withdraw.sql` — Blob SHA `713820ed6b845d60d668ac2adc359c397f4ce8df`，L106—157：`publication.editorial_decisions`为append-only核签记录，绑定精确revision、submission snapshot、decision、operator、notes与幂等键；Publish仍是单独步骤并重新核验G5/rights。

### 结论
- 直接代码路径已定位：FormalDecision能力已存在，Admin API-055未接入；approve不得直接等同Publish，Reviewer G5与Operator EditorialDecision必须分离。
- ADM-006原步骤1.4状态继续：`ADMIT_B_LINE_FORMAL_EDITORIAL_DECISION_ROUTE_WIRING_TO_FORMALDECIDE; KEEP_PUBLISH_SEPARATE`。
- 只确认路径和差异，不实施接线；不新建EditorialDecision表/第二出版链，不执行生产发布/E2E。

## 3. 顺序偏差与阶段门槛

- PLAN V5.99要求ADM-004/ADM-006作为步骤1.3新增第5类能力，在步骤1.4前补充直接路径定位；此前未完成即进入步骤1.4，构成执行顺序偏差。
- 本报告现补齐两项路径定位，不倒改历史批次，不声称此前顺序合规；ADM-004的OwnerReleaseConfirmation HOLD、ADM-006的B线接线准入边界均保持。
- 至此，步骤1.2原121/121路径定位、相关40项直接路径证据及ADM-004/ADM-006新增路径定位均有记录；步骤1.4 308/308逐项准入核验已完成。
- 第一阶段整体收口仍须由Owner确认；本报告不构成Owner确认，不授权第二阶段启动。
