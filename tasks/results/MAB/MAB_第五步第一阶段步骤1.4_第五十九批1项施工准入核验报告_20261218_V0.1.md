# MAB第五步第一阶段步骤1.4｜第五十九批EXP-027施工准入核验报告

- **能力：** EXP-027｜跨面返回锚点
- **批次：** 第五十九批，单项独立核验
- **日期：** 2026-12-18（UTC+8）；启动PLAN V4.22 §4.2；TASK_EXECUTION_PROTOCOL V0.5
- **核验基线main HEAD：** e7fcd8a5bef0c6ac4674126e7f6edfaa02da10cc
- **B3 V1.42 Blob：** 7a82f6410396a44193484311eafc095c3b4c95ee
- **MHKA-02 Blob：** 1500c00e0084294b1c88f6ad867b9f56ce14cf7c
- **UX Contract Blob：** 0db641a25048096aa31cf8e557489b5d3d06a536

## 1. 前序与策略行序

第五十八批EXP-026已完成并回读，步骤1.4累计65/308。策略总表原始行序确认EXP-027紧随EXP-026，下一项为DLG-001｜D00来源接收；EXP-027四个步骤1.4字段此前为空。本批按原始行序单项核验。

## 2. B3与专业体验合同依据

- **B3 V1.42 §11.4.10：** 跨工作面交接须传递最小typed object@revision、source/evidence refs、用户意图及ReturnAnchor；目标端重新核验权限/资格/权利；失效对象不得静默切换。
- **B3 V1.42 §11.4.11：** 返回来源时恢复合法ReturnAnchor；Session过期/Revision变化须重新核验；错误、HOLD、not-connected、stale等状态必须区分。
- **B3 V1.42 §3.7/§11.9：** 跨工作面旅程与交接归一；同一TaskReceipt/ContextEnvelope和合法ReturnAnchor可追溯，但ReturnAnchor、URL或历史上下文不是权限凭证。
- **B3 V1.42 §2.4：** ContextEnvelope、TaskReceipt、ExecutionReceipt、Checkpoint分工不同；Checkpoint和持久化恢复由专业合同/授权工程阶段负责。
- **MHKA-02 §2.3：** ContextEnvelope仅携带当前任务所需的最小typed refs、精确revision、Actor/Session、源/目标工作面、意图、purpose/scope、rights/qualification引用、返回锚点及失效标记；目标端必须重新核验。
- **MOHEN_PRODUCT_EXPERIENCE_CONTRACT §3.3/§9：** HOME→EXP需保留原视图、卡片位置和必要舞台状态；跨面旅程必须保持源/目标工作面、typed object@revision、意图、purpose/scope和ReturnAnchor可追溯。
- **MOHEN_PRODUCT_EXPERIENCE_CONTRACT §4.5：** 刷新恢复、回退、撤权、修订失效和焦点恢复须按真实状态验收；不以Demo或URL参数替代Live服务端Checkpoint。
- **设计裁定：** B3 V1.42 §11.4.10—§11.4.11及§3.7/§11.9提供精确能力依据；本批不把ReturnAnchor扩大为权限票据，也不把URL恢复等同完整Session/Trail恢复。

## 3. FE/BE/DATA/E2E与当前main代码证据

### FE｜部分实现

- `apps/web/app/components/HomeDiscoveryStage.tsx`，Blob `76833f4e1f0047ea182af0cc3b24fb3372cfef12`：HOME→EXP URL携带perspectiveKey、cardId、objectRef、revision、source/evidence refs、question及track phase。
- `apps/web/app/explore/page.tsx`，Blob `72d3d87e035b855e830bf8d76d62bc1eb4611af4`：解析HOME/WATCH来源、对象引用和安全站内returnPath；参数对象不等于Live会话恢复。
- `apps/web/lib/watch-entry.ts`，Blob `25053cf98c53058c846d857c291f152d3f13c5a7`：校验work/revision/from/returnAnchor/chapter并构建WATCH入口。
- `apps/web/app/explore/ExploreWorkbench.tsx`，Blob `d03155de1620c57046b149f6f838a516daabc015`：Live有安全returnHref，但明确Live路径持久化未获授权；无完整path/focus/evidence/layout状态恢复。
- **FE结论：** 有URL级来源锚点与安全回退；Live不能恢复上一次完整探索节点、焦点、证据和布局。FE部分实现。

### BE｜部分实现

- `apps/web/app/api/explore/sessions/[id]/return/route.ts`，Blob `825ddb37c4eb4e0a62a93285ac70dd96973e36eb`：Owner会话鉴权后读取`explore_sessions.origin_snapshot`并返回WATCH来源锚点；无记录时404。
- **BE结论：** 已有Owner会话来源快照读取Route；但Live ExploreWorkbench不创建/绑定Session，Route不能独立构成跨面服务端校验、保存和恢复闭环。只准入复用现有Route，不新增API或Session写入。

### DATA｜部分实现

- `explore_sessions.origin_snapshot`可保存来源锚点；URL可携带HOME视角/card/phase与WATCH work/revision/chapter/return anchor。
- 未发现统一跨面ReturnAnchor事件/表；未保存EXP路径节点、当前焦点、证据展开、分支及布局状态。完整Live恢复仍受H-12持久化门约束。
- **DATA结论：** 来源快照和参数存在，完整ExploreResumeCheckpoint及跨面状态持久化未闭合。DATA部分实现。

### E2E｜NOT_VERIFIED

- `tests/e2e/stc02-c01-home-exp-journey.spec.ts`，Blob `0acf9a7ec3576afa0f27031fbf8c3e0bfdf0617a`覆盖Demo HOME→EXP→返回卡片/轨道位置，不访问Live API/DB/Provider。
- `tests/unit/stc05-watch-entry.test.ts`，Blob `31ddfb23bac4f5d172bdd37a9c2d4e171aeed2c4`验证TypedRef参数、来源白名单和安全返回锚点；不证明Live跨面状态恢复。
- 本批未运行测试；Live从HOME/WATCH返回并恢复对象/路径/证据/焦点的E2E保持NOT_VERIFIED。

## 4. 独立施工准入结论

**PARTIAL_ADMIT_B_FE_DATA_RETURN_ANCHOR_ONLY; HOLD_H12_FULL_LIVE_EXPLORE_RESUME_STATE; KEEP_G229_G_HOLD; KEEP_H13_RELATION_EVIDENCE_BOUNDARY; KEEP_TIME_BOUNDARY; KEEP_EXP_E2E_NOT_VERIFIED**

### 4.1 准入范围

- **FE：** 复用现有HOME/WATCH安全URL锚点，保留来源工作面、card/perspective/phase、精确对象/作品Revision、章节及必要source/evidence refs；返回目标端重新核验；只恢复实际存在且仍有效的锚点。
- **BE：** 复用现有`/api/explore/sessions/:id/return`及Owner会话来源快照读取；仅在已存在且合法的Session上下文中使用，不新增API，不创建/写入新Session。
- **DATA：** 仅消费已有`origin_snapshot`和URL参数；不新增ResumeCheckpoint、事件、表、字段、Migration或持久化状态。
- **验收要求：** ReturnAnchor仅是导航/恢复引用，不是权限凭证；仅允许安全站内路径；精确对象/Revision/来源仍有效时恢复对应卡片/章节；撤权、删除或Revision失效时清除失效焦点并回退到安全来源；不得静默切换相似对象；不得宣称完整路径/证据/布局已恢复。

### 4.2 禁止范围与未解除限制

- **H-12：** 完整Live Session/Focus/Trail/Branch/Observation/布局状态及ExploreResumeCheckpoint持久化继续HOLD；本批不准入新Schema/API事件写入或Migration。
- **H-13：** 关系/证据回链未满足时，不恢复或呈现为已验证的关系焦点；ReturnAnchor不绕过逐边证据要求。
- **G229：** G_HOLD_RETAINED；跨域关系/来源范围未闭合，不得推定无依赖。
- **时间边界：** 保留原始时间范围和证据精度；返回不得将旧时间/旧焦点当作当前有效状态。
- **E2E：** Live跨面返回E2E NOT_VERIFIED；Demo和单元测试不替代生产证据。
- 不授权新增API、Schema、Migration、RLS/GRANT、Storage、生产DB/Runtime/Provider/费用/部署操作；不运行测试、不修改代码、不解除HOLD/NOT_VERIFIED/DEFER。

### 4.3 Owner与专业责任

本批复用现有锚点和来源快照，不涉及新增产品政策决策。若后续需创建Live Session、持久化完整路径/焦点/证据/布局Checkpoint或新增跨面事件/API，须由Owner及相应Persistence/API专业责任方另行授权；本批不替代其签发。

## 5. 执行边界与回读

本批只读核验与文档登记；未运行测试、未访问生产DB/Runtime/Provider/费用，未修改代码/API/Schema/Migration/RLS/GRANT/Storage/生产数据/部署。
写入本报告、EXP-027策略表四字段、progress、CURRENT、PLAN、AUTHORITY_INDEX；按V0.5原子提交并逐项回读。提交SHA不回填本批自身文件。
