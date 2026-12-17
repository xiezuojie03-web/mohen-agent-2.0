# 墨痕 PDW-04｜R6 Admin设计—工程映射与技术差距审查报告

> 报告版本：V0.1  
> 核验日期：2026-11-30  
> 仓库：xiezuojie03-web/mohen-agent-2.0  
> 唯一分支：main  
> 本轮核验HEAD：ad5d18dd96e707c019390de99d26c67760a709ed  
> 唯一施工计划：tasks/implementation/MAB/PLAN.md V1.19  
> 正式设计基线：PDW-04 R3 V0.5、R4 V0.1、R5最新Owner签收HTML  
> 执行性质：阶段A设计—工程映射与交接准备；不授权任何生产工程施工。

## 0. 结论摘要

R6已将R3治理业务架构、R4信息表达/交互契约及R5唯一整合HTML，与本轮main中Admin页面、组件、API、服务、数据访问和迁移文件进行静态映射。

**R6结论：COMPLETE / TECHNICAL_SELF_CHECK_PASS_WITH_LIMITATIONS。**

当前Admin生产实现仍是既有九入口运营后台，并非R5目标八工作区；已有作品投稿/Reviewer/发布、图片素材台账、Studio私有知识资产Inspector、用户账户角色、Gate审计、运行任务/配置检查和来源健康等分散能力。统一治理队列、完整资产治理决定、Owner Release Confirmation、CheckRun/QualityReport统一读模型、ImpactAssessment、完整Membership/Grant/Invite、跨域AuditEvent和平台健康监控等目标能力，不能从现有代码推定已实现。

本报告所有工程结论均限于**当前main源码与迁移文件静态证据**。未连接生产数据库、未验证迁移实际应用状态、未执行RLS/真实身份权限攻击、未运行生产API或端到端。迁移文件存在不等于云端已应用；API/函数存在不等于生产可用。

## 1. 核验范围、基线与方法

### 1.1 实际核验基线

| 项目 | main实证 |
|---|---|
| 仓库/分支 | xiezuojie03-web/mohen-agent-2.0 / main |
| 核验HEAD | ad5d18dd96e707c019390de99d26c67760a709ed |
| PLAN | tasks/implementation/MAB/PLAN.md，V1.19 |
| PDW-04入口 | tasks/implementation/PDW/PDW-04_Admin完整治理工作面设计正式入口_V0.1.md |
| R3 | tasks/implementation/PDW/PDW-04_R3_Admin治理工作面信息架构与功能组织设计_V0.1.md，V0.5 |
| R4 | tasks/implementation/PDW/PDW-04_R4_Admin治理信息可视化与交互表达架构设计_V0.1.md，V0.1 |
| R5报告 | tasks/implementation/PDW/PDW-04_R5_Admin完整HTML交互原型制作与体验验收报告_V0.1.md |
| R5唯一HTML | tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-04_Admin_R5_V0.1.html |
| R5 HTML Blob | 1479f99adb2ef4eb880804d30a13a026b1b309c5 |
| CURRENT / progress | 根目录CURRENT.md；tasks/implementation/MAB/progress.md |

### 1.2 本轮直接读取的关键工程文件

**Admin UI与全局父壳**
- apps/web/app/admin/page.tsx
- apps/web/app/admin/AdminWorkbench.tsx
- apps/web/app/admin/KnowledgeAssetInspector.tsx
- apps/web/app/admin/knowledge-asset-view.ts
- apps/web/app/admin/ExecutionReadiness.tsx
- apps/web/app/admin.css
- apps/web/app/layout.tsx
- apps/web/app/components/GlobalNav.tsx

**Admin API**
- apps/web/app/api/admin/acl/route.ts
- apps/web/app/api/admin/assets/route.ts
- apps/web/app/api/admin/assets/candidates/route.ts
- apps/web/app/api/admin/assets/[id]/promote/route.ts
- apps/web/app/api/admin/assets/[id]/invalidation-requests/route.ts
- apps/web/app/api/admin/submissions/route.ts
- apps/web/app/api/admin/submissions/[id]/decision/route.ts
- apps/web/app/api/admin/publications/route.ts
- apps/web/app/api/admin/publications/[id]/unpublish/route.ts
- apps/web/app/api/admin/users/route.ts
- apps/web/app/api/admin/users/[id]/status/route.ts
- apps/web/app/api/admin/gates/audits/route.ts
- apps/web/app/api/admin/jobs/route.ts
- apps/web/app/api/admin/metrics/route.ts
- apps/web/app/api/admin/settings/route.ts
- apps/web/app/api/admin/session/route.ts
- apps/web/app/api/admin/rights/invalidate/route.ts
- apps/web/app/api/admin/sources/route.ts

**服务与权限**
- apps/web/lib/auth.ts
- apps/web/lib/session.ts
- apps/web/lib/publication.ts
- apps/web/lib/formal-publication-chain.ts
- apps/web/lib/gate-review.ts
- apps/web/lib/admin-assets.ts
- apps/web/lib/gate-revoke.ts
- apps/web/lib/studio-execution-authority.ts
- apps/web/lib/read-model-bridge.ts

**迁移证据（文件存在，不代表已应用）**
- supabase/migrations/202610280900_publication_work_revisions.sql
- supabase/migrations/202610280940_assets.sql
- supabase/migrations/202610290000_work_publication_decisions.sql
- supabase/migrations/202611010900_k3_independent_gate_authority.sql
- supabase/migrations/20261102105810_mab_studio_assets.sql
- supabase/migrations/20261103095024_mab_web_session_revocation.sql
- supabase/migrations/20261110100000_mab_gate_audits_rls.sql
- supabase/migrations/20261123120000_mab_m5_st05_st07_project_and_body_authority.sql

### 1.3 证据等级

| 等级 | 本报告用法 |
|---|---|
| CODE_PRESENT | main存在明确页面/组件/API/服务/SQL定义 |
| PARTIAL | 仅覆盖部分对象、流程或数据范围 |
| TARGET_NOT_FOUND | 定向读取的相关main文件未发现足以证明目标能力的实现 |
| CONFIG_ONLY | 仅有配置读取/就绪检查，不代表真实服务探活 |
| STATIC_UNVERIFIED | 源码可见，但数据库应用、RLS、线上角色与运行结果未核验 |
| NOT_VERIFIED / NOT_TESTED | 本轮没有足够证据或没有执行该类验证 |

不使用“生产已实现”“RLS通过”“权限安全通过”等超出证据等级的表述。

## 2. 全局底座继承审查

### 2.1 设计合同

PDW-00唯一全局底座包含统一墨痕Agent、顶部导航、账户/角色入口、全局页尾、移动端导航、基础Token和共用交互规则。PDW-04 Admin只能提供治理情境上下文，不建立第二套全局壳或第二个Agent。

R5 HTML以PDW-03全平台整合HTML副本作为父壳，继承HOME、Studio、EXP与唯一全局墨痕；Admin是同一产品中的新增工作面。R5 Owner签收版本Blob为1479f99adb2ef4eb880804d30a13a026b1b309c5。

### 2.2 当前生产代码映射

| 设计合同 | 当前main证据 | 判断 | 未来交接要求 |
|---|---|---|---|
| 全局根布局 | apps/web/app/layout.tsx 引入全站样式并挂载GlobalNav | CODE_PRESENT | Admin不得另建Header/Footer/导航根壳 |
| 全局导航与账户入口 | apps/web/app/components/GlobalNav.tsx；导航含首页、Studio、WATCH、EXP；Operator账户菜单提供/admin入口 | PARTIAL | 对照PDW-00签收壳核验Footer、移动导航、安全区和墨痕宿主；Admin入口须服从全局导航合同 |
| 全局墨痕 | 当前根布局与所读取Admin页面未证明已存在PDW-00完整统一全局Agent Host/Context Envelope生产接入 | NOT_VERIFIED / 需阶段B核验 | Admin只提供最小、合法、授权的治理情境，不新增Admin Agent；不得把原型模拟反馈描述为Runtime能力 |
| 全局Token | styles.css、five-ui.css、admin.css在根布局统一加载；Admin CSS引用全局mo变量 | CODE_PRESENT（样式引用） | 不复制新Token，不以Admin局部CSS覆盖全局语义 |
| Admin旧工作面 | apps/web/app/admin/AdminWorkbench.tsx | CODE_PRESENT | R6目标八区与现有九入口必须明确重组，不直接沿用旧NAV_ITEMS |
| 原型父壳空间规则 | R5 HTML内共享壳规则；PDW-00正式入口§10.20 | 设计/原型已定义 | 生产全局壳统一交接时实施；本轮不修改 |

**结论：** R5原型的父壳继承关系在设计资产层成立；生产代码层只能确认根布局和GlobalNav等局部全局设施存在，不能据此证明PDW-00完整体验壳和全局墨痕Runtime已落地。该差异是阶段B/C全局交接依赖，不是Admin独立复制组件的理由。

## 3. 八工作区设计—工程映射矩阵

R3将既有九入口重组为八种治理职责。下表中的“目标区”是R5/R4设计，不代表生产页面已按八区实现。

| R5目标工作区 | 既有main能力与证据 | 当前状态 | 处理裁决 |
|---|---|---|---|
| 01 治理总览 | admin/page.tsx；AdminWorkbench；/api/admin/metrics；/api/admin/jobs；/api/admin/gates/audits；/api/admin/sources；read-model-bridge | PARTIAL：基础计数、最近任务、Gate审计和来源探测分散存在；ExecutionReadiness仅配置检查 | **重组+复用**。指标注明统计口径；来源探测不等于平台健康；配置就绪不等于Runtime健康 |
| 02 待治理工作 | /api/admin/submissions；/api/admin/gates/audits；/api/admin/jobs；作品与Gate各自独立队列/记录 | PARTIAL：存在多个业务列表，但没有统一GovernanceTask、primary_queue和迁移账本 | **新增目标读模型/任务服务**。不可把多列表前端拼接冒充统一主队列 |
| 03 作品治理 | /api/admin/submissions、/decision；/api/admin/publications、/unpublish；publication.ts；formal-publication-chain.ts；gate-review.ts | PARTIAL至CODE_PRESENT：投稿、Reviewer决定、发布/下架链有真实代码；Owner Release Confirmation未发现独立正式记录 | **保留并重组**。精确WorkRevision、SubmissionSnapshot、ReviewerDecision和Owner责任确认保持不同真源 |
| 04 知识资产治理 | KnowledgeAssetInspector.tsx；knowledge-asset-view.ts；/api/studio/projects、Studio资产读取API；/api/admin/assets；admin-assets.ts；studio.asset_heads/asset_revisions迁移 | PARTIAL：Studio私有资产Inspector与public.assets图片台账并存，数据范围不同；缺完整资产审核/存档决定与ImpactAssessment | **保留并拆清对象**。不得把图片素材台账等同13类Studio知识资产；不得把当前项目Owner RLS读取说成平台全域治理 |
| 05 用户与权限治理 | /api/admin/users、users/[id]/status、acl；auth.ts；session.ts；kad1_change_account调用；会话撤销迁移 | PARTIAL：账户列表、角色/状态修改、账户级保护和撤销机制有代码/迁移依据；Membership/Grant/Invite全生命周期未证实 | **重组+新增治理对象**。区分Account/Role与Project Membership/Governance Grant/Invite |
| 06 质控与治理规则 | meaning.findings及D04 Finding持久化；control.gate_audits；Gate Authority/规则迁移；Admin没有统一CheckRun/QualityReport工作面 | PARTIAL：Finding、Gate审计与规则分散存在；无完整跨域质控聚合 | **复用原始Finding/Gate真源，新增聚合读模型**；不制造第二套专业Gate |
| 07 治理记录 | editorial_decisions、submission_snapshots、gate_audits、production_runs、use_events、execution_receipts、invalidation_events等分域记录 | PARTIAL：各业务有原始记录，但未证实统一AuditEvent索引和跨域审计时间线 | **新增索引/读模型**，只引用原始业务记录，不复制或替代其决定真源 |
| 08 平台运行 | ExecutionReadiness.tsx；/api/admin/metrics；/jobs；/sources；/settings | PARTIAL：配置检查、最近50条运行记录、外部来源探测、设置读写存在；完整平台健康/Agent/Runner服务探活未证实 | **保留并重组**。将配置、服务探活、任务执行、Gate审计分层；不得把CONFIGURED写成HEALTHY |

### 3.1 九入口到八工作区的一致性

| 既有九入口 | R3/R4八区归属 | 处理 |
|---|---|---|
| 运行概览 | 01 治理总览 | 保留并升级 |
| 资格审核 | 03 作品治理（Reviewer作品审核）/专业Gate只读关联 | 从作品Reviewer与专业G0—G5分离表达 |
| 作品审核 | 03 作品治理 | 保留 |
| 发布管理 | 03 作品治理 | 合并 |
| 知识资产 | 04 知识资产治理 | 保留并扩展 |
| 权限与撤权 | 05 用户与权限治理 | 合并 |
| 用户管理 | 05 用户与权限治理 | 合并 |
| 数据统计 | 01治理总览/各业务区分析 | 取消独立一级入口 |
| 系统设置 | 08平台运行 | 重组为平台运行就绪；设置编辑需另按真实权限与审计核验 |

R5八区不是把九个旧菜单机械改名。未来实现需建立八区信息架构、跨区对象详情和统一导航，不改变原有业务数据真源。

## 4. 四类唯一主队列映射

| R3/R4队列 | 当前main可复用来源 | 缺口/目标合同 | 结论 |
|---|---|---|---|
| Agent自动处理队列 | control.production_runs、D/L/G执行记录、Findings与运行回执 | 缺统一治理任务身份、Agent责任声明、可自动动作白名单、超时/重试/失败状态聚合 | NOT_IMPLEMENTED（统一队列） |
| Owner待决策队列 | 投稿退回/确认、账号变更、资产撤权申请、发布前置业务对象等分散待处理事项 | 缺统一OwnerDecision任务模型、截止时间、证据快照、迁移记录和回执 | NOT_IMPLEMENTED（统一队列） |
| 独立审核/专业Gate等待队列 | control.work_publication_decisions；control.gate_audits；gate reviewer binding/policy | 两条专业语义必须分离：作品Reviewer决定与专业Gate资格不可合并；缺统一等待队列 | PARTIAL |
| 异常与风险处理队列 | production_runs、Finding、Gate失败/撤销事件、来源失败、资产权利疑点 | 缺跨域风险任务、关闭条件、责任迁移和失败恢复统一索引 | PARTIAL |

**唯一归属规则：** 每条活动GovernanceTask只能有一个primary_queue。可选协作者是Owner任务/委派的责任分配方式，不是第五队列。队列变化必须写迁移事件；对象状态、机器检查、人工决定、专业资格、权利状态、发布状态仍各自独立，不可用一个task status覆盖多轴状态。

**当前工程判断：** main没有证据证明统一GovernanceTask/primary_queue/队列迁移服务已实现。四类队列在R5 HTML中属于SIMULATED体验，不得映射为已上线功能。

## 5. 六条核心治理路径映射

| 路径 | 设计起点与闭环 | 当前main映射 | 关键差距与安全条件 |
|---|---|---|---|
| P1 Agent发现作品问题→Owner退回→Creator修订→复检→复审 | 精确WorkRevision/SubmissionSnapshot→Finding/QualityReport→Owner退回→新修订→Reviewer复审 | submissions、formal-publication-chain、publication.ts、gate-review、work_publication_decisions | 投稿/Reviewer部分存在；统一Finding到Owner任务/修订差异/复检的治理闭环未证实 |
| P2 Owner自创作品→Agent质检→Owner发布责任确认→Reviewer/专业资格→发布 | Owner责任确认绑定精确revision/snapshot；ReviewerDecision和Gate仍独立；发布前置条件全部满足 | formal-publication-chain、gate-review、Gate Authority、publishWork/formalPublish | **Owner Release Confirmation独立表/服务未发现**。不得以ReviewerDecision冒充Owner确认；不得由Owner确认替代独立Reviewer或专业Gate。若既有Owner=Creator人文终签例外适用，也不等于Reviewer/Gate通过 |
| P3 新知识资产→来源/证据核验→Owner确认→用途分级→存档 | AssetRevision、source/evidence、Rights、Finding、AssetReviewDecision、Archive | studio.asset_heads/asset_revisions、reference resolver、UseEvent、rights projection、public.assets | 资产存储/引用/权利有部分代码；AssetReviewDecision、用途分级/存档的完整人工治理链未证实 |
| P4 资产来源/版本变化→Agent识别影响→Owner复核 | 精确AssetRevision变化→ImpactAssessment→受影响WorkRevision→Owner复核任务 | asset backlink、dependency resolver、UseEvent、invalidation/revoke相关能力 | 现有回链/使用记录不等于完整受影响作品闭包；ImpactAssessment与复核任务服务未证实；不得机器自动下架 |
| P5 用户申请/邀请→Agent检查→Owner授权→生效→撤权 | Principal/Account/Project/Membership/Grant/Invite→Owner决策→服务端授权→Audit | auth、users、acl、kad1_change_account、register invite code、session revocation | Account/角色状态变更存在；Project Membership、对象/动作/purpose/scope/期限Grant及Invite生命周期不完整或未证实；角色不等于对象访问权 |
| P6 机器异常→Agent诊断→Owner处理→恢复/阻断 | CheckRun/ProductionRun/Failure→风险任务→Owner决定→恢复重验/失败关闭→审计 | /api/admin/jobs、Gate audits、production_runs、ExecutionReadiness、sources | 现有数据只覆盖部分运行记录/配置；无统一故障任务、重试租约、关闭条件和跨域Audit聚合证据 |

### 5.1 Owner自创作品硬性隔离

- Owner Release Confirmation是作品作者/Owner对自身作品责任承担的独立记录，不是ReviewerDecision。
- ReviewerDecision必须由独立Reviewer作出，且针对精确WorkRevision与提交快照；专业Gate由独立资格主体签发。
- Owner确认不得签发或替代G5，不得绕过独立Reviewer，不得直接把Finding/UNKNOWN变为PASS。
- 发布动作只能消费全部独立前置条件通过的精确修订。
- 已发布修订撤回必须绑定精确WorkRevision、发布指针和撤回事件；不得以Work ID泛化撤回未发布或不同版本。
- R5原型已有上述分离的模拟交互，均为SIMULATED；生产独立记录/服务仍未证实。

## 6. 治理对象与数据模型映射

下表以R3对象合同和R4数据可用性矩阵为设计基线；“存在”只表示当前main有对应数据结构/服务证据。

| 对象 | 当前main数据/代码证据 | 字段/关系覆盖判断 | 权限/隔离证据与缺口 |
|---|---|---|---|
| Principal | 未见独立Principal表；auth.ts以user_id为身份锚点 | NOT_FOUND：Principal与Account分离模型未证实 | 不得将user_id直接宣称为完整Principal模型 |
| Account | public.users；/api/admin/users | PARTIAL：email、username、roles、status等 | Operator读取；角色/状态写经kad1_change_account；云端函数与RLS未运行核验 |
| Project | studio.projects迁移；owner_user_id、lifecycle_status | CODE_PRESENT | Owner绑定存在；完整Membership/共享项目访问未证实 |
| Membership | 未见完整Membership表/服务 | TARGET_NOT_FOUND | 不可由Project Owner或roles推定项目成员关系 |
| Grant | 未见治理Grant；D轴执行授权与治理授权不同 | TARGET_NOT_FOUND | 不可把Agent Execution Grant复用成用户治理Grant |
| Invite | 注册邀请码配置/Owner Setup Token | PARTIAL | 静态邀请码不是具名Invite对象，无完整兑换、撤销、次数与审计 |
| Work | publication.works；publication.ts | CODE_PRESENT | Owner/Project字段与legacy路径并存；精确对象必须继续服务端校验 |
| Revision | publication.work_revisions；studio.work_revisions封套 | CODE_PRESENT | 20261123120000迁移明确正文权威为publication.work_revisions；Studio表不是第二正文 |
| Asset | studio.asset_heads；public.assets（图片素材台账） | 两类对象不同；不可合并 | Studio资产按项目Owner会话读取；public.assets由Operator API读取 |
| AssetRevision | studio.asset_revisions | CODE_PRESENT | 不可变revision、source/dependency refs、rights_by_action、permission_scope、validation等字段有迁移证据；应用状态未核验 |
| Rights | asset_revisions.rights_by_action；rights projection/use events | PARTIAL至CODE_PRESENT | 逐动作权利数据存在；实际授权决策需逐请求/consumer/scope重验 |
| Finding | meaning.findings、D04 persist_private_humanistic_finding | PARTIAL | 有Finding对象，但统一CheckRun/人工处置任务闭环未证实 |
| Decision | control.work_publication_decisions；editorial_decisions正式链 | CODE_PRESENT（作品Reviewer轴） | 精确revision与独立Reviewer；不是Owner责任确认，也不是专业Gate |
| Gate | control.gate_audits、gate_policy_versions、gate_reviewer_bindings | CODE_PRESENT（专业资格基础） | 迁移定义独立权限/策略；当前启用与资格状态未运行验证 |
| GovernanceTask | 未找到统一表/服务 | TARGET_NOT_FOUND | 四队列不可称为真实任务系统 |
| Rule | Gate policy versions及分散规则合同 | PARTIAL | 缺统一Admin规则注册、范围、版本和变更工作面 |
| AuditEvent | 分散Gate审计、投稿快照、决定、运行、撤权、UseEvent、Receipt | PARTIAL | 未证实统一跨域AuditEvent；原始业务真源不可被聚合索引替代 |
| CheckRun | 分散生产运行/Gate执行数据 | PARTIAL | 无统一检查覆盖与检查对象revision读模型 |
| QualityReport | 未发现完整统一Admin QualityReport服务/数据对象 | TARGET_NOT_FOUND | R5样例为模拟聚合 |
| ImpactAssessment | backlink/dependency/use event部分数据 | PARTIAL | 无完整影响闭包及受影响作品清单服务 |
| SubmissionSnapshot | studio.submission_snapshots及正式链 | CODE_PRESENT | 精确冻结快照；应用/RLS状态未验证 |
| PublishedPointer | publication.published_pointers | CODE_PRESENT | 单一发布指针表；撤回历史完整性仍需按正式链核验 |
| UseEvent | studio.use_events及消费判定 | CODE_PRESENT | 有consumer/purpose/action记录设计；当前数据库应用与RLS未核验 |

### 6.1 正文与资格真源不得重复

- 作品正文：publication.work_revisions。
- Studio作品修订表：studio.work_revisions仅为关联/封套，不是第二正文权威。
- 发布真源：publication.published_pointers。
- 作品Reviewer决定：control.work_publication_decisions及正式链editorial decision。
- 专业知识资格：control.gate_audits与独立Gate Authority，不等于作品Reviewer。
- 图片素材台账：public.assets，不等于13类Studio知识资产。
- Studio知识资产：studio.asset_heads / studio.asset_revisions。
- Admin审计聚合只能建立引用索引，不复制上述业务决定或不可变记录。

## 7. 角色、权限与单人运营映射

| 身份/角色 | 当前main可证内容 | 目标职责边界 | 差距/限制 |
|---|---|---|---|
| Owner | 首用户/账户Owner语义、账号治理与项目owner_user_id | 最高产品治理责任；必要时兼任Operator/Creator等操作职责 | Owner身份不能自动成为Reviewer或专业Gate |
| Agent | D/L/G与现有Agent/Runner生产链、Finding等 | 自动处理白名单内事项、证据整理、风险识别、建议与回执 | 不能把R5墨痕模拟反馈当真实Admin Agent能力；不得自行批准权利/发布 |
| 普通用户等级 | member/creator角色存在 | R3定义的Level与能力层 | User Level独立模型未发现 |
| 项目角色 | studio.projects.owner_user_id | Project Membership及项目内职责 | 完整成员/角色/移交模型未证实 |
| 治理协作者 | 当前未见完整Grant/委派数据模型 | Owner授权范围内承担指定任务，缺席可由Owner接管 | 不构成第五队列；不得获得全平台私有数据访问权 |
| Reviewer | public.users.roles包含reviewer；gate-review.ts校验Reviewer角色 | 独立作品Reviewer，不能自审 | 生产正式链的数据库独立性需结合formalDecide与DB函数继续验证；角色数组不是专业Gate身份 |
| Operator | isOperator/getSessionUser、Admin API角色检查 | 日常Admin操作身份；Owner可兼具 | Operator不能代签专业Gate；Operator不自动获得所有项目私有资产 |
| 专业Gate | mohen_gate_authority、reviewer bindings、独立Gate函数/审计 | 对特定Gate、purpose、consumer、scope和期限独立签发/撤权 | 不等同作品Reviewer或Operator；当前资格启用与运行未验证 |

### 7.1 当前鉴权证据分层

| 层级 | 证据 | 能证明什么 | 不能证明什么 |
|---|---|---|---|
| 前端控件 | AdminWorkbench根据roles显示入口/操作 | 仅UI可见性 | 不能形成安全边界 |
| API鉴权 | Admin API调用isOperator/getSessionUser/hasRole | 路由存在服务端角色检查 | 不证明对象级/项目级授权完整 |
| 服务端业务校验 | publication.ts、formal-publication-chain.ts、gate-review.ts | 部分精确修订、项目绑定、Reviewer业务规则 | 不证明所有API都一致执行 |
| 数据库函数 | kad1_change_account、Gate Authority、formal ST-08/ST-09函数调用 | 设计了事务级自我修改/末位保护/独立审核等门 | 迁移文件存在不代表云端已应用或函数运行成功 |
| RLS | studio资产迁移、gate_audits RLS、session revocation RLS等 | SQL中定义策略 | 未验证当前云端策略、FORCE RLS、service role及实际请求上下文 |

### 7.2 安全控制重点

- **自我授权：** /api/admin/acl与users/[id]/status把角色/状态变更交给control.kad1_change_account；路由注释声明禁自改、Reviewer双钥匙和末位保护由DB事务执行，迁移存在不等于线上已应用。后续需对同一账号自改、最后Operator、Reviewer双钥匙、并发角色变更做正反测试。
- **末位保护：** 依赖数据库函数事务与并发锁；不可由前端按钮禁用代替。
- **双钥匙：** Reviewer与Operator分离；Owner责任确认也不能取代Reviewer。
- **撤权：** revokeGate与invalidation事件/独立Gate撤权链存在；撤权后每个消费请求必须重新检查当前资格、权利和scope。
- **撤权后访问：** web_session_revocations迁移及账户状态/角色变化触发session_not_before机制有SQL证据；实际云端迁移和旧Cookie失效未测试。
- **跨用户私有资产：** KnowledgeAssetInspector通过/api/studio/projects与项目私有API读取，注释/迁移指向项目Owner RLS；当前Inspector不是平台所有项目的Admin总览。任何跨项目聚合必须重新设计授权，不能扩大现有访问范围。
- **重复操作/失败关闭：** 正式发布链使用精确revision、幂等/事务函数；资产promote当前明确失败关闭为independent_gate_required。不得以Admin UI模拟状态代替服务端门。

## 8. 六类Admin数据服务与接口映射

| 服务域 | 现有入口/服务 | 当前边界 |
|---|---|---|
| 投稿与作品决定 | /api/admin/submissions、/decision；publication.ts；formal-publication-chain.ts；gate-review.ts | legacy与formal双路径并存；formal revision必须走正式快照/Reviewer/发布链 |
| 发布与撤回 | /api/admin/publications、/[id]/unpublish；publication.ts | Operator服务端检查；精确发布修订和当前资格/权利复核由底层链承担 |
| 图片素材台账 | /api/admin/assets、candidates、promote、invalidation-requests；admin-assets.ts | 只管理public.assets图片素材；promote拒绝替代独立Gate；不能视为知识资产治理 |
| Studio知识资产 | KnowledgeAssetInspector与Studio私有API | 受项目Owner权限/当前会话限制；不是跨项目平台Admin读模型 |
| 用户/会话 | /api/admin/users、acl、status、session；auth.ts/session.ts | Operator身份、账户角色与状态、会话失效；缺完整Membership/Grant/Invite |
| 运行/质控/审计 | metrics、jobs、gates/audits、sources、settings | 计数/最近50条任务/最近50条Gate审计/外部来源探测/配置读取；不是统一治理任务、质量报告或平台健康服务 |

## 9. Agent治理辅助边界

### 9.1 可自动处理（限已有授权与确定性规则）

- 对已授权治理对象做结构/字段完整性检查、格式和关系一致性检查。
- 读取已授权的D/L/G/生产回执与Finding，聚合证据、标注来源和缺口。
- 对权利未知、对象版本不匹配、确定性约束失败、权限失效等硬条件执行失败关闭。
- 生成任务候选、影响候选、风险提示和审计关联建议；自动任务必须有幂等与责任边界。

### 9.2 只能建议、不得替人决定

- 史实解释质量、语义争议、来源可靠性评价、历史因果与叙事取舍。
- 资产影响范围候选、作品是否需要复核、用户授权建议。
- 作品质量、内容价值与是否值得发布的判断。

### 9.3 必须Owner或独立责任主体确认

- Owner对自身作品的独立责任确认。
- Reviewer对精确作品修订的独立作品审核。
- 专业Gate对其授权范围内的知识资格签发/撤销。
- 权利不明、跨项目授权、账号角色提升、邀请、重大撤权和不可逆发布操作。
- Owner不能兼任自身作品Reviewer或专业Gate；Owner单人运营原则不取消独立性硬门。

### 9.4 数据流

Finding / QualityReport / Rights / Gate / Revision / Evidence → 全局墨痕按当前合法上下文读取 → 输出证据缺口、冲突、风险和可选动作 → 形成GovernanceTask候选 → Owner或独立主体决策 → 业务服务执行 → 原始业务Receipt/Audit记录 → Admin治理记录索引回查。

其中GovernanceTask、统一QualityReport与跨域AuditEvent当前均未证实完整实现。此流程是目标合同，不是当前生产Agent已运行的数据流。

## 10. 审计、追溯与安全边界

### 10.1 当前已存在的分域证据

- 作品：SubmissionSnapshot、ReviewerDecision、published_pointers、撤回/发布记录。
- 专业资格：control.gate_audits、Gate policy/binding、invalidation events。
- 资产：AssetRevision、source/dependency refs、UseEvent、rights decision引用。
- 运行：production_runs、执行Receipt。
- 身份：public.users、角色/状态变更函数、session revocations。
- 来源：/api/admin/sources检查结果（仅外部来源健康探测）。

### 10.2 统一审计缺口

尚未证实统一AuditEvent服务具备：actor/责任身份/Grant、对象与精确修订、动作、时间、前后状态、原因、来源证据、规则/策略版本、执行结果、幂等键、失败回执及跨域关联。治理记录工作区必须引用各业务真源，不得把聚合索引作为唯一审计依据。

### 10.3 安全风险登记

| 风险 | 当前判断 | 未来验收要求 |
|---|---|---|
| 越权访问Admin API | 多数Admin API有Operator检查；仍须逐路由回归 | anon/member/creator/reviewer/operator正反矩阵 |
| 跨用户私有资产读取 | Studio Inspector项目Owner路径存在；跨项目治理范围未证实 | 用户A/B、同名项目、伪造project_id、撤权后访问 |
| 角色提升/自授权 | DB函数目标与路由调用存在 | 自改、末位保护、双钥匙、并发、DB函数缺失失败关闭 |
| 自审 | Reviewer正式链有独立身份检查；实际DB函数需核验 | Creator=Reviewer、Owner=Creator、Owner=Operator及Reviewer分离组合 |
| Reviewer/Gate混淆 | 代码注释与表结构明确分轴 | 不允许Operator或Owner确认替代Gate；Reviewer决定不能签发G5 |
| 重复/重放 | 正式链有幂等/精确对象合同 | 同幂等键重放、并发发布、旧revision、旧snapshot |
| 撤权后访问 | 撤权/会话撤销代码与迁移存在 | 撤权后新请求、旧会话、缓存、短签URL及恢复场景 |
| 失败关闭 | 资产promote拒绝缺Gate；多处DB函数缺失失败关闭 | SQL函数不可用、RLS拒绝、部分事务失败、未知响应不得显示成功 |

## 11. 未来统一工程交接依赖与建议顺序

本节仅为未来阶段B/C输入，不是施工指令。

1. **全局父壳依赖**：先核验PDW-00生产GlobalNav/Footer/移动导航/Token/唯一全局墨痕Host；Admin不得单独实现。
2. **权限与对象范围依赖**：明确Owner、Operator、Reviewer、专业Gate、Project Owner及未来Membership/Grant边界；先完成API鉴权与数据库/RLS同一授权模型。
3. **业务真源适配**：复用publication.work_revisions、published_pointers、ReviewerDecision、Gate Authority、studio.asset_heads/revisions、Rights/UseEvent等既有合同；不得新建第二正文、第二Gate或第二发布真源。
4. **治理对象补齐**：按R3/R4合同补齐GovernanceTask/primary_queue/迁移、Owner Release Confirmation、AssetReviewDecision、ImpactAssessment、CheckRun/QualityReport、Membership/Grant/Invite、AuditEvent索引。
5. **八工作区实现**：在统一读模型与权限完成后，将旧九入口重组为八工作区；跨区详情引用统一对象身份。
6. **Agent情境接入**：仅接入PDW-00唯一全局Agent，采用白名单Context Envelope；机器检查、建议、Owner确认、Reviewer和专业Gate分别记录。
7. **审计与异常恢复**：先完成失败关闭、幂等、撤权、审计关联与恢复路径，再开放高风险操作。
8. **统一测试与发布**：以真实用户/项目/作品修订/资产修订/权利/Reviewer/Gate组合执行POS/NEG/AUTH、RLS、并发、撤权与恢复测试；生产迁移/发布须遵守独立授权。

### 11.1 每项工程交接验收最小证据

- 精确main提交与文件/迁移路径；
- API调用者与服务端鉴权；
- DB函数、表/视图、RLS策略及迁移应用证据；
- 对象级/项目级数据范围正反测试；
- 精确Revision/Snapshot/Decision/Gate绑定；
- Owner确认与Reviewer/Gate分离；
- 幂等、并发、失败关闭、撤权后访问与恢复；
- AuditEvent关联与原始业务Receipt回查；
- 浏览器真实体验与响应式/辅助技术验收按阶段B/C授权执行；
- 不使用SIMULATED记录冒充真实生产数据。

## 12. 风险、范围保护与R6自检

### 12.1 风险与遗留项

- 旧九入口生产Admin与R5八工作区目标架构尚未合并，属未来设计施工差距。
- Owner Release Confirmation、统一GovernanceTask、AssetReviewDecision、ImpactAssessment、QualityReport、Membership/Grant/Invite、AuditEvent均不得宣称已实现。
- public.assets图片素材台账与studio资产体系必须分开。
- Reviewer作品决定、专业Gate资格、Owner责任确认是三种不同责任轴。
- Studio资产Inspector当前受项目Owner私有范围约束，不能直接扩大为平台跨项目管理。
- 数据库迁移文件、RLS策略与函数存在不代表当前云端已应用/生效。
- R5 HTML全部模拟记录和模拟操作必须保留SIMULATED标签。
- 真实浏览器验收按Owner裁决保持NOT_TESTED，不阻断本工作包设计交接。

### 12.2 本轮范围保护

本轮只读取main、完成设计—工程映射并形成报告。未修改生产Admin UI/CSS/API、Schema/RLS/权限、Agent Runtime、D/L/G、Runner/Registry、CI、部署或生产数据；未启动PDW-05、阶段B或阶段C；未执行真实浏览器验收。

### 12.3 R6自检

| 自检项 | 结果 |
|---|---|
| R3/R4/R5设计基线一致性 | PASS |
| 全局父壳与唯一墨痕继承边界 | PASS_WITH_LIMITATIONS（生产Host未证实） |
| 八工作区与九入口重组映射 | PASS |
| 四类唯一主队列映射 | PASS_WITH_LIMITATIONS（统一服务未实现/未证实） |
| 六条治理路径映射 | PASS_WITH_LIMITATIONS（目标服务缺口已披露） |
| 治理对象/数据模型映射 | PASS_WITH_LIMITATIONS |
| 角色、权限与单人运营边界 | PASS_WITH_LIMITATIONS |
| Agent自动/建议/确认/独立审核边界 | PASS |
| API/服务/Schema/RLS/审计证据分级 | PASS_WITH_LIMITATIONS |
| NOT_VERIFIED/NOT_TESTED真实性 | PASS |
| 生产施工范围保护 | PASS |

**R6最终状态：COMPLETE / TECHNICAL_SELF_CHECK_PASS_WITH_LIMITATIONS。**

限制均已明确对象、当前证据、未来责任和后续处理位置；不存在需要通过修改生产代码才能完成R6的事项。R6准入R7五层交付最终自检。

## 13. 交付索引

- 唯一R6报告：tasks/implementation/PDW/PDW-04_R6_Admin设计工程映射与技术差距审查报告_V0.1.md
- R3治理业务架构：tasks/implementation/PDW/PDW-04_R3_Admin治理工作面信息架构与功能组织设计_V0.1.md
- R4信息表达与交互契约：tasks/implementation/PDW/PDW-04_R4_Admin治理信息可视化与交互表达架构设计_V0.1.md
- R5唯一HTML：tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-04_Admin_R5_V0.1.html
- R5正式报告：tasks/implementation/PDW/PDW-04_R5_Admin完整HTML交互原型制作与体验验收报告_V0.1.md
- PDW-04唯一入口：tasks/implementation/PDW/PDW-04_Admin完整治理工作面设计正式入口_V0.1.md

R6完成后进入R7五层交付自检；不进入生产工程施工。
