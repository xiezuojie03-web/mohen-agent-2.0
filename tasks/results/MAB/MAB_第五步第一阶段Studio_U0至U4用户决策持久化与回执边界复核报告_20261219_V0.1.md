# MAB第五步第一阶段｜Studio U0—U4用户决策持久化与回执边界复核报告

日期：2026-12-19（UTC+8）
仓库：`xiezuojie03-web/mohen-agent-2.0` / `main`
审查基线HEAD：`f386f64afdb9134f889ce7e9ba3e54560e698247`
范围：对StudioWorkbench U0—U4用户关口的前端状态、服务端持久化、不可变记录和可恢复性进行只读复核。

## 1. 结论摘要

StudioWorkbench确实有U0—U4五道用户关口，但**“页面有五道关口”不等于“五个用户决策都有可回放的服务端Receipt”**。当前持久化程度不一致：

| 关口 | 当前用户动作 | 服务端持久化 | 当前判断 |
|---|---|---|---|
| U0 委托确认 | 发出第一句委托 | ResearchTask与research_brief创建/复用，带Project、Owner、幂等键 | 有服务端任务记录；自由文本为主，交付形式/验收预期未作为独立字段 |
| U1 接受证据边界 | 点击“接受当前证据边界” | 仅`setEvidenceAccepted(true)`前端状态；未调用API、未写服务端Receipt | 临时UI状态，不是持久化决策 |
| U2 采纳导演方向 | 选择A/B | `public.director_plans.selected`、beats、updated_at被更新 | 服务端有当前选择状态，但为可变方案行字段；未发现独立不可变决策Receipt |
| U3 确认精确修订 | 保存精确WorkRevision | 写入`publication.work_revisions`不可变修订；`versionConfirmed`仍为前端状态 | 内容修订持久化；“用户确认该修订”的独立Receipt未证，且Live历史回读断点仍在 |
| U4 授权正式投稿 | 点击提交 | `formalSubmit`写入`studio.submission_snapshots`并返回受理状态 | 有正式投稿快照/受理链；运营决策与公开发布仍是独立后续链 |

因此，U0—U4在UI层存在，但不能统一宣称全部是可回放的持久化用户决策。特别是U1仅为页面状态；U2为可变字段；U3保存了正文修订但没有单独确认回执。是否要求每个U门都有独立不可变Receipt，应回到既有B3/KALC产品合同，不由本报告新增要求。

## 2. 当前main源码证据

| 文件 | Blob SHA | 证据 |
|---|---|---|
| `apps/web/app/studio/StudioWorkbench.tsx` | `68369dce2026a6d193e994c1450b97eb5f8b9007` | U0—U4由页面状态派生；U1点击只setEvidenceAccepted；U3 setVersionConfirmed；U4提交后setSubmitted |
| `apps/web/app/api/studio/research-tasks/route.ts` | `3f525a7497bc1ac3ff3adea8deac8a291ae24311` | U0创建/复用ResearchTask与research_brief，Project Owner和幂等校验 |
| `apps/web/app/api/studio/director-plans/[id]/select/route.ts` | `02551f77467466d0ee0797e1e4d0f7fbd8115f09` | U2选择A/B并调用selectDirectorPlan |
| `apps/web/lib/studio-director.ts` | `9255fb5db8b26596b04df3bdd04be5a323684db3` | U2更新public.director_plans.selected、beats、updated_at |
| `apps/web/app/api/works/[id]/submit/route.ts` | `09b70e8d4bc0418a1f58e5a6133f4b96125ac3d0` | U4正式提交API入口 |
| `apps/web/lib/publication.ts` | `324e529f98f4d121082eba9b9b2f0e34ff9d9a83` | publishWork进入formalSubmit |
| `apps/web/lib/formal-publication-chain.ts` | `4962b42216ca79705d8a575953745875937ab527` | formalSubmit创建正式submission snapshot |

## 3. 各关口持久化核验

### 3.1 U0：ResearchTask已持久化，但输入结构有限

UI的`ask()`提交prompt、topic=generic、project_id、idempotency_key。API校验Session和Project Owner，调用createResearchTask创建/复用ResearchTask与research_brief。API明确不自动派发D00—D05生产，正式生产需用户另行授权。

因此U0不是缺失，但当前入口仍以自由文本为主；project_scope从项目读取，没有单独提交成果形式、交付结构和验收预期字段。是否需要补齐结构化输入，应对照B3 §11.5.11.3 A的产品要求。

### 3.2 U1：前端临时状态，没有服务端回执

UI点击处理为`setEvidenceAccepted(true)`；没有调用API、Repository或服务端决策写入。状态由React页面state派生，刷新/重建工作面不会自动获得已接受证据边界的持久记录。

该动作只表达当前页面上的用户判断，不等于来源资格、权利PASS或事实证明。若B3/KALC要求U1决策可审计、可恢复，则这是直接工程缺口。

### 3.3 U2：有持久化选择，但没有独立不可变Receipt

UI选择A/B调用`POST /api/studio/director-plans/{id}/select`。Route通过Session/Owner guard后调用selectDirectorPlan；Service更新`public.director_plans.selected`、`beats`、`updated_at`。

这证明当前选择写入服务端正式Plan正文；但选择存于可变Plan行，没有单独的不可变decision receipt、决策版本或明确的回退历史证据。不能把“有selected字段”自动等同于完整审计回执。

### 3.4 U3：修订内容持久化，确认动作未独立持久化

UI保存后创建`publication.work_revisions`精确修订，并在前端设置`versionConfirmed=true`。修订内容有服务端不可变Revision，但“用户显式确认该Revision”的状态仍由前端state表示。当前WorkRevision历史GET/恢复接口契约仍不匹配，Live历史回读未闭合。

因此，内容修订可持久化与U3用户确认Receipt是两个不同问题，不能混为一谈。

### 3.5 U4：正式提交有服务端快照

UI调用`POST /api/works/{id}/submit`，校验返回work_id、revision_id和submitted状态后设置前端submitted。服务层`publishWork`进入`formalSubmit`，创建`studio.submission_snapshots`正式投稿快照。U4比U1/U2/U3有更完整的服务端持久化证据。

但U4提交成功不等于EditorialDecision已完成，更不等于Publication公开发布；ST09正式运营决策API缺口和WATCH published_pointer缺口仍独立存在。

## 4. 对产品/工程验收的影响

1. U0—U4 UI五关口存在性可确认；持久化、可恢复性和不可变审计程度必须逐关分开。
2. U1当前只有本地状态；若要求跨刷新/设备恢复或审计，需服务端Receipt。
3. U2当前有可变Plan选择状态；是否需要独立Receipt须按B3/KALC合同确定。
4. U3有精确Revision，但确认行为没有独立Receipt；还需解决Revision Live GET/恢复契约。
5. U4正式Submission Snapshot有证据，但后续EditorialDecision/Publication仍未闭环。
6. 不得因为UI gate显示“已确认”就将生产资格、Owner审批或事实证明视为通过。

## 5. 后续任务边界

- 回到B3 §11.5.11.3与KALC既有合同，逐项确认U1/U2/U3是否必须产生服务端不可变Receipt；不新增平行决策体系。
- 若需要，按现有STC-06原任务与STC-01—05专业责任方补齐最小Receipt模型、Owner/Actor绑定、版本/内容哈希、回退与审计读取。
- 先完成设计合同和隔离验证；本报告不授权代码、Schema、Migration、RLS/GRANT、生产数据或部署修改。
- 第一阶段仍HOLD；第二阶段NOT_READY。

**本报告为用户决策持久化边界复核，不是新产品设计批准或施工授权。**
