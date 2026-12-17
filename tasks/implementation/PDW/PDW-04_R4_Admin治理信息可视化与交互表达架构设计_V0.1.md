# 墨痕 PDW-04｜R4 Admin治理信息可视化与交互表达架构设计

> 报告版本：V0.1  
> 执行日期：2026-11-30  
> 唯一基线：xiezuojie03-web/mohen-agent-2.0 / main  
> 核验HEAD：5baccb9ea824e5867efb706dbae7b287535eb5f9  
> 上位计划：tasks/implementation/MAB/PLAN.md V1.19 §6、§6.1.1、§6.1.2  
> 治理业务基线：PDW-04 R3 V0.5，Blob SHA aebd270ab1bd4033e609479db23dad75bd6b77b1  
> 执行性质：PDW阶段A设计深化与交接准备；本报告不授权阶段B/C或任何生产工程施工。

## 0. 执行结论与状态

R4已完成治理数据可用性静态核验、Admin整体信息表达架构、八个工作区深化、四类任务队列表达、六条核心治理路径、视觉语义、组件与交互行为契约、全局墨痕协作契约、设计—工程映射及R5原型任务书。

**正式建议状态：**

R4_COMPLETED / SELF_CHECK_PASS_WITH_LIMITATIONS / OWNER_REVIEW_PENDING  
R5_NOT_STARTED / ADMIN_IMPLEMENTATION_NOT_STARTED

本阶段没有制作HTML原型，没有修改Admin生产UI、CSS、API、数据库Schema、RLS、权限、Agent Runtime、D/L/G、Runner、Registry、专业Gate或部署配置。未运行真实浏览器、云端数据库、RLS、真实Agent和生产端到端；相关状态均保持NOT_RUN / NOT_VERIFIED。

R4的核心设计判断：

1. Admin是围绕治理任务、治理对象、证据、责任和决定组织的专业治理工作面，不是传统数据大屏。
2. 八个一级工作区是八种治理职责，不是八个相互隔绝的后台页面。
3. 四类唯一主队列必须保持责任语义和唯一归属，不能退化为普通待办列表。
4. 作品、知识资产、专业Gate、作品Reviewer、Owner发布责任确认、用户权限和审计记录均保持独立身份与真源。
5. 现有数据、部分数据、目标设计和未验证能力必须在表达层明确区分。
6. 全局墨痕仍是唯一Agent主体；Admin不采用双组件模式，不新增Admin专属Agent。
7. R5只制作一份继承PDW全局父壳的完整Admin HTML交互原型。

## 1. 权威基线与继承范围

### 1.1 当前main核验

| 项目 | 核验结果 |
|---|---|
| 仓库 | xiezuojie03-web/mohen-agent-2.0 |
| 分支 | main |
| 启动HEAD | 5baccb9ea824e5867efb706dbae7b287535eb5f9 |
| 唯一施工计划 | tasks/implementation/MAB/PLAN.md V1.19 |
| PDW-04 R3 | V0.5 |
| R3-S4最终提交 | 09bf29d6632e43bbea35398f5a7b60d44d34f23d |
| R4 | 本报告完成前未形成正式成果 |
| R5 | 未启动 |
| 生产工程施工 | 未授权 |

启动时已读取CURRENT、PLAN、PDW-04正式入口、R3 V0.5，以及PDW-00、PDW-01、PDW-02、PDW-03正式入口和PDW-03 R6/R7报告。R3 §36—§46及§15.1 R4建议输入已逐项回读。

### 1.2 继承裁决

| 正式基线 | R4继承内容 | 本阶段裁决 |
|---|---|---|
| PDW-00 V0.9 | 唯一全局墨痕、统一导航、全局Token、Context Envelope、呈现/交互/任务三状态轴、隐私/权限/权利边界 | KEEP；Admin仅提供合法情境输入 |
| PDW-01 V1.5 / HOME V0.3 | 明亮、温润、雅致方向；发现情境组织；HOME→EXP受控交接 | KEEP；Admin不复制策展发现结构 |
| PDW-02 V1.1 / Studio V0.2 | 项目驱动工作空间、五阶段创作旅程、U0—U4人工关口、作品与资产生产关系 | KEEP；Admin不复制Studio五阶段 |
| PDW-03正式入口 / R6-R7 | 证据意识、认识状态、UNKNOWN/冲突/推断边界、关系发现、精确证据回查、EXP受控交接 | KEEP；Admin不复制EXP探索舞台 |
| M5 WATCH | 精确发布修订、资格、权利、consumer及撤权合同 | KEEP；WATCH不是PDW-04子工作区 |

### 1.3 R3业务基线不变

R4完整继承R3 V0.5：
- 三大治理业务领域：Studio作品治理、知识资产治理、用户与平台治理。
- 八个一级工作区：治理总览、待治理工作、作品治理、知识资产治理、用户与权限治理、质控与治理规则、治理记录、平台运行。
- 四类唯一主队列：Agent自动处理、Owner待决策、独立审核/专业Gate等待、异常与风险处理。
- 一名Owner + MoHen Agent的单人基础运营模式。
- Reviewer、专业Gate、Owner责任确认、普通用户等级、项目角色、Governance Grant彼此分离。
- Owner自创作品不生成虚假ReviewerDecision。
- 每条活动GovernanceTask只有一个primary_queue；协作者只改变assignee，不形成第五队列。

## 2. 数据可用性与工程约束矩阵

### 2.1 状态口径

- **CODE_EXISTS_STATIC_UNVERIFIED**：当前main有明确源码/API/数据库迁移，但本轮没有验证目标云端数据库、RLS或真实运行。
- **PARTIAL**：已有局部对象或服务，但完整治理闭环、数据范围或操作链缺失。
- **TARGET_NOT_FOUND**：在本轮定向核验的正式代码、API、迁移和数据合同中未找到足以证明目标能力已实现的证据；不将其写成已实现。
- **CONFIG_ONLY**：只证明配置检查或配置读取，不证明服务探活、任务执行或生产资格。
- **NOT_RUN / NOT_VERIFIED**：本轮未执行真实数据库、权限、浏览器或端到端验证。

### 2.2 数据可用性矩阵

| 信息对象 | 所需信息 | 当前main来源 | 数据范围 | 权限条件 | 当前状态 | 缺失内容与设计影响 | 后续责任 |
|---|---|---|---|---|---|---|---|
| Admin工作台 | 当前入口、导航、现有业务模块 | apps/web/app/admin/page.tsx；AdminWorkbench.tsx | 平台Admin入口 | 当前会话及角色 | CODE_EXISTS_STATIC_UNVERIFIED | 当前仍为九入口旧导航，未重组为R3八工作区；R5不得把旧导航误作目标架构 | R5原型继承重组 |
| Work | work_id、creator、owner、project、标题、生命周期 | publication.works；apps/web/lib/publication.ts | 作品业务域 | Operator/既有服务端规则 | CODE_EXISTS_STATIC_UNVERIFIED | 旧作品与Studio正式作品存在兼容路径；展示必须标明对象来源 | 复用既有作品服务 |
| WorkRevision | 精确revision、revision_no、正文、创建时间、正式修订绑定 | publication.work_revisions；studio.work_revisions；formal-publication-chain.ts | 单作品/项目 | 服务端按对象和项目验证 | CODE_EXISTS_STATIC_UNVERIFIED | 必须区分Studio审核封套与publication权威正文，不可产生第二正文真源 | 复用M5正式链 |
| SubmissionSnapshot | snapshot_id、revision、project、content_hash、artifact_revision、Gate审计、提交人、gaps | studio.submission_snapshots；ST-08迁移 | 精确修订/项目 | 私有运行角色及Gate Authority | CODE_EXISTS_STATIC_UNVERIFIED | 只读冻结快照；不可用最新正文覆盖历史快照 | R5模拟详情；工程复用 |
| ReviewerDecision | 精确修订、决定、Reviewer、理由、时间 | publication.editorial_decisions；control.work_publication_decisions；gate-review.ts | 作品及精确修订 | Reviewer身份；正式链自审冲突检查 | CODE_EXISTS_STATIC_UNVERIFIED | 正式链与legacy链分离；作品审核不是专业G0—G5资格 | 复用既有决定真源 |
| Owner Release Confirmation | Owner真实责任主体、精确修订、确认依据、前置状态、确认回执 | 本轮未找到独立决定类型及完整接口 | 平台Owner/作品 | Owner身份与硬性独立Gate约束 | TARGET_NOT_FOUND | 不得复用ReviewerDecision；不得显示真实已确认记录 | 后续工程另行映射；R5仅标注模拟 |
| PublishedPointer / Publication | publication_id、精确revision、发布人、发布时间、撤回关系 | publication.published_pointers；formal-publication-chain.ts；publication.ts | 平台发布域 | Operator及服务端资格/权利校验 | CODE_EXISTS_STATIC_UNVERIFIED | 发布事件与历史撤回回执需按正式表结构回查；不把当前指针当完整历史时间线 | 复用M5发布链 |
| Professional Gate | gate_audit_id、run_id、stage、gate_code、result、current_valid、reason_codes、时间 | control.gate_audits；/api/admin/gates/audits；/api/governance/gates/requests | Gate对象/平台审计范围 | Operator/Reviewer及Gate专业权限 | CODE_EXISTS_STATIC_UNVERIFIED | 最新50条读取不等于完整审计索引；真实资格仍需重新校验 | 复用Gate Authority |
| GovernanceTask | task_id、primary_queue、对象/版本、assignee、责任身份、等待原因、下一动作、迁移历史 | 未找到完整跨域GovernanceTask聚合/分派服务 | 目标为跨域 | Owner/有效Grant/独立Reviewer | TARGET_NOT_FOUND | 四类队列不能冒充真实在线队列；R5必须标SIMULATED | 后续治理服务/读模型 |
| CheckRun / QualityReport | 检查批次、覆盖范围、规则版本、执行状态、结果摘要 | 未找到完整统一Admin质检读模型；部分专业执行记录分散 | 项目/对象/修订 | Agent授权、Owner查看 | TARGET_NOT_FOUND | 不得虚构检查次数、质量分数、通过率或覆盖率 | 后续质控服务/读模型 |
| Finding | finding_id、问题、解释、支持对象、反面观点、缺失证据、不确定性、发现方法 | meaning.findings；D04 persist_private_humanistic_finding | 项目/精确Finding | 生产运行与原件/Claim绑定条件 | PARTIAL | Finding真实存在，但没有统一CheckRun/人工处置闭环；不得把Finding自动等同待办 | 复用现有Finding；补充处置合同 |
| Claim / Evidence / Source | claim_revision、evidence_ids、material_evidence、source_version、read_unit、locator及来源校验 | world.claim_revisions；evidence.material_evidence；source.*；read_unit_evidence_links | 项目及原件来源 | 私有原件权限、来源/证据资格 | PARTIAL | 有引用链和证据关联，但跨域聚合、定位精度及全量覆盖需逐项核验 | R5模拟关系；后续读模型 |
| Studio Asset / AssetRevision | asset_id、revision_id、epistemic_class、payload、source_refs、dependency_refs、rights_by_action、permission_scope、content/access/freshness/validation状态 | studio.asset_heads；studio.asset_revisions；studio-asset-repository.mjs | 当前会话可访问项目 | 项目Owner RLS及当前会话 | CODE_EXISTS_STATIC_UNVERIFIED | Admin Inspector当前按当前会话与项目Owner RLS读取，不是平台所有项目总览 | 复用资产仓储；未来治理范围扩展另授权 |
| Asset Source / Dependency | 引用类型、对象ID、revision、解析结果、MATCH/UNVERIFIED/阻断 | studio.reference_kinds；studio.resolve_asset_references；CP2-F迁移 | 精确资产修订 | 项目Owner RLS及引用对象权限 | PARTIAL | 可解析引用不等于来源可信或专业资格通过；空引用不等于无依赖 | R5展示解析状态；后续补齐缺失引用 |
| Asset UseEvent / Rights | consumer、purpose、requested_action、rights_decision_ref、时间、逐动作权利结果 | studio.use_events；studio.asset_consumption_disposition | 项目/精确资产修订 | 项目Owner、权利合同及动作资格 | CODE_EXISTS_STATIC_UNVERIFIED | 空事件不代表获准复用；权利未知/受限必须保留 | 复用UseEvent与权利服务 |
| Asset Backlink / ImpactAssessment | 反向引用、直接/间接/候选/未知影响、受影响WorkRevision、复核任务 | 资产引用解析和部分UseEvent；未找到完整ImpactAssessment及作品影响任务服务 | 目标跨项目/跨作品 | 每个对象重新验权 | PARTIAL | 现有回链报告主要返回来源/依赖解析及使用计数，不能冒充受影响作品完整清单 | 后续Impact读模型/任务服务 |
| Legacy public.assets | 图片资产title/kind/source/license/author/rights/intended_use/status | public.assets；/api/admin/assets；admin-assets.ts | 平台图片资产台账 | Operator | CODE_EXISTS_STATIC_UNVERIFIED | 与Studio知识资产不是同一对象；promote当前失败关闭返回independent_gate_required | R5区分图片素材台账与知识资产 |
| AssetReviewDecision | 资产审核责任人、精确AssetRevision、用途分级、理由、存档/限制决定 | 未找到完整人工资产审核/存档工作流 | 目标资产治理域 | Owner或有效资产审核Grant；专业Gate另行校验 | TARGET_NOT_FOUND | 不能把资产保存、Validation或Gate PASS伪装成资产人工审核决定 | 后续资产治理服务 |
| Principal / Account / Session | 稳定Principal、账户、登录凭据、角色、状态、Session/JTI、撤销 | public.users；apps/web/lib/auth.ts；control.web_session_revocations | 平台账户 | 当前会话及账户状态 | PARTIAL | 当前以users.user_id为主要身份锚点，未见完整Principal与Account分离模型 | 后续身份架构工程核验 |
| User Level | L1/L2/L3及能力范围 | 未找到独立等级数据模型 | 用户全局 | Owner规则 | TARGET_NOT_FOUND | 不能把member/creator/operator/reviewer显示成L1/L2/L3 | 后续身份/等级服务 |
| Project Membership | Principal、Project、Project Role、成员状态、范围 | studio.projects.owner_user_id；项目服务 | 当前项目Owner | 当前项目所有者会话 | PARTIAL | 项目创建/所有者绑定存在；完整成员邀请、加入、移交和项目角色未证实 | 后续项目成员服务 |
| Governance Grant | 责任身份、业务域、对象/项目、动作、purpose、scope、期限、撤销 | 未找到独立限域治理Grant模型；Agent执行授权不是用户治理Grant | 目标跨项目/对象 | Owner签发及服务端逐动作校验 | TARGET_NOT_FOUND | 不得把roles数组、Project Owner或D轴Execution Grant当作Governance Grant | 后续治理授权服务 |
| Invite / Redemption | Token摘要、类型、次数、有效期、绑定范围、撤销、兑换主体 | /api/auth/register；MOHEN_INVITE_CODE等环境变量 | 注册入口 | 注册模式、静态配置及Owner Setup Token | PARTIAL | 静态邀请码不是Invite对象；无完整邀请生命周期及兑换审计 | 后续Invite服务 |
| AuditEvent / GovernanceRecord | actor、责任身份、Grant、对象版本、动作、理由、策略版本、时间、结果 | control.gate_audits、production_runs、editorial_decisions、submission_snapshots、use_events、execution_receipts等分散记录 | 多业务域 | 各业务域原始权限 | PARTIAL | 尚未证实统一跨域AuditEvent索引；聚合不得复制业务真源 | 后续审计索引/读模型 |
| Production Runs / Jobs | run_id、status、current_stage、started_at、运行回执 | control.production_runs；/api/admin/jobs | 平台最近运行记录 | Operator | PARTIAL | API仅读取最近50条部分字段；不能代表完整任务监控 | 复用现有读取；补充运行读模型 |
| Gate Audits | gate_audit_id、阶段、Gate、结果、理由、检查时间 | /api/admin/gates/audits；control.gate_audits | 最近50条平台Gate记录 | Operator | CODE_EXISTS_STATIC_UNVERIFIED | 不等于所有专业Gate记录和资格当前状态的完整检索 | 复用Gate审计源 |
| ExecutionReadiness | 配置组件、缺少配置、configuration_ready | cloud-execution-readiness.mjs；/api/admin/metrics；ExecutionReadiness.tsx | 当前部署环境配置 | Operator | CONFIG_ONLY | 模块明确runtime_verified=false；不得表示服务已探活或任务成功 | 保留配置就绪独立视图 |
| Platform Health | 应用/数据库/Agent/Runner/外部依赖真实探活、延迟、异常 | 未找到完整平台服务健康聚合；/api/admin/sources仅探测外部来源 | 平台运行域 | Operator/运行权限 | TARGET_NOT_FOUND | 外部来源健康不能替代墨痕平台健康 | 后续运行监控服务 |
| Metrics | works/published/assets/research_tasks计数及时间 | /api/admin/metrics | 平台全局计数 | Operator | CODE_EXISTS_STATIC_UNVERIFIED | 仅基础计数，不是治理KPI、任务积压或服务健康；无数据时不得将0解释为真实空状态 | 只作辅助数据 |
| Governance Rules / RuleVersion | 规则身份、版本、适用对象、覆盖范围、变更历史 | 专业合同和部分规则配置分散 | 跨治理域 | Owner/规则管理授权 | PARTIAL | 未找到统一Admin规则注册与版本管理工作面 | 后续规则治理服务 |
| External Source Health | 来源状态、HTTP状态、耗时、检查时间 | /api/admin/sources | 配置中的外部来源 | Operator | CODE_EXISTS_STATIC_UNVERIFIED | 仅来源健康探测；manual来源不是在线探活 | 可纳入运行区的外部依赖分组 |

### 2.3 重点工程核验结论

1. **四类队列：** 当前有投稿、Reviewer、Gate和异常记录等局部来源；没有完整统一GovernanceTask、唯一primary_queue和跨域迁移账本。
2. **Finding：** meaning.findings存在；其支持对象、缺失证据和不确定性可用于Finding详情；不能据此声称CheckRun/QualityReport完整存在。
3. **证据链：** Studio资产引用解析可关联source、material_evidence、claim_revision、finding、entity、event、relation_claim等类型；引用解析状态和专业资格必须分开。
4. **资产影响：** 已有引用反查和UseEvent；尚不能给出完整受影响作品清单及直接/间接/候选影响闭环。
5. **Owner自创发布：** 正式发布链、Reviewer决定及专业Gate存在；独立Owner Release Confirmation记录和路径尚未找到。
6. **用户权限：** public.users.roles和账户状态存在；KAD1角色/状态变更函数存在；Owner独立身份、L1/L2/L3、Project Membership和Governance Grant未形成完整目标模型。
7. **邀请：** 注册API通过配置和静态邀请码控制；不等于Invite对象、次数、有效期、撤销及兑换账本。
8. **审计：** Gate、作品、投稿、资产使用、执行回执分散在不同真源；尚未证明统一AuditEvent聚合。
9. **运行：** production_runs与gate_audits有局部读取；ExecutionReadiness是配置诊断，runtime_verified=false；外部来源探测不等于平台探活。
10. **权限范围：** 用户列表和部分Admin API为平台Operator范围；Studio私有资产读取仍由当前会话和项目Owner RLS控制。Admin身份不能自动扩展私有项目读取权。

本轮只做静态源码与迁移核验，没有连接目标云端数据库、执行RLS、真实API或浏览器。因此矩阵中所有CODE_EXISTS均不等于生产可用PASS。

## 3. Admin整体信息表达架构

### 3.1 总体组织原则

Admin围绕四个连续问题组织：

1. **发生了什么：** 哪个治理对象或运行事件触发了治理。
2. **为什么需要处理：** 证据、Finding、权利、资格、版本、规则或异常依据。
3. **谁承担责任：** Agent、Owner、独立Reviewer、专业Gate或有效协作者。
4. **下一步会发生什么：** 决定、授权、退回、等待、发布、撤回、复核或恢复。

界面不以模块数量、统计卡片数量或AI评分制造专业感。总览负责发现，队列负责推进，业务工作区负责专业判断，治理记录负责回查，平台运行负责诊断。

### 3.2 全局父壳与Admin工作区

桌面端采用统一全局父壳承载：

- PDW-00全局顶部导航、账户/角色入口和页尾；
- Admin本地八项工作区导航；
- 主治理工作区域；
- 按需出现的对象详情、证据详情或决策侧层；
- PDW-00唯一全局墨痕入口/面板。

Admin不设置固定的第二个Agent侧栏，不将全局墨痕与Admin治理舞台并列。对象详情可采用主内容替换、局部展开或临时侧层；关闭后必须恢复原任务、筛选和滚动锚点。

桌面主工作区优先保证完整治理视域。左侧Admin导航保持稳定，中心内容随任务变化；详情侧层只在比较、定位和确认时按需打开。不得同时常驻多个窄栏压缩证据阅读区域。

### 3.3 八工作区职责关系

| 工作区 | 主要入口问题 | 主责对象 | 主要输出/去向 |
|---|---|---|---|
| 01 治理总览 | 当前哪些事项真正需要关注？ | 跨域任务摘要、风险、近期变化 | 02任务、03作品、04资产、05权限、06质控、08运行 |
| 02 待治理工作 | 谁需要做什么，为什么在这里等待？ | GovernanceTask及队列迁移 | 对应业务对象详情或独立责任主体 |
| 03 作品治理 | 这个精确版本能否进入下一发布阶段？ | Work、WorkRevision、Snapshot、ReviewerDecision、Owner Release Confirmation、PublishedPointer | Studio修订、Reviewer/Gate、WATCH发布消费 |
| 04 知识资产治理 | 这个知识来自哪里、凭什么成立、能否被怎样使用？ | Asset、AssetRevision、SourceRef、DependencyRef、Rights、UseEvent、AssetReviewDecision、ImpactAssessment | Studio、作品复核、质控与治理记录 |
| 05 用户与权限治理 | 谁在什么范围内拥有什么能力？ | Principal、Account、Session、Level、Membership、Grant、Invite | 账户处置、项目协作、治理任务 |
| 06 质控与治理规则 | 机器检查了什么、发现什么、规则依据是什么？ | CheckRun、QualityReport、Finding、Rule、RuleVersion | 02任务、03/04对象处置 |
| 07 治理记录 | 某个决定或动作究竟发生过什么？ | AuditEvent、GovernanceRecord及各业务记录引用 | 返回原始业务真源 |
| 08 平台运行 | 配置、服务、任务实际处于什么状态？ | Readiness、服务探活、ProductionRun、GateAudit、异常回执 | 恢复、阻断、Owner决策或返回任务 |

### 3.4 统一对象上下文与跨区跳转

每个工作区必须支持从任务进入对象，也支持从对象返回任务。跨区交接至少保留：

- 当前task引用（如适用）；
- object_type、object_id及精确revision；
- project_id及已核验的数据范围；
- 来源事件、Finding或审计记录引用；
- 当前primary_queue、责任主体及下一动作；
- 返回锚点、筛选条件和视图状态；
- 当前用户访问依据及重新验权要求。

跨区跳转只传稳定引用和最小情境，不复制原件字节、完整私聊历史或客户端权限声明。目标区重新核验身份、对象版本、项目范围、权利和资格。

### 3.5 统一数据状态条

所有关键数据视图统一显示：
- 数据来源/业务真源；
- 当前读取范围（平台、项目、对象或当前用户）；
- 精确对象版本；
- 最近更新时间或检查时间（来源未提供则显示未知）；
- 数据完整性/覆盖限制；
- 当前权限状态；
- 当前实现状态（真实来源、部分来源、模拟、目标未实现）。

“0条”“无风险”“无影响”“全部通过”只有在数据源、范围、分页完整性和检查覆盖均已确认时才允许表达。空响应、权限拒绝、API失败、未接入和真实空集合必须是不同状态。

## 4. 四类任务队列的统一表达架构

### 4.1 四队列固定语义

| 队列 | 视觉语义 | 主要责任 | 不得误读为 |
|---|---|---|---|
| Agent自动处理 | 执行中/自动准备/等待外部回执 | MoHen Agent在有效授权内执行 | Owner已完成判断 |
| Owner待决策 | 明确问题、待确认对象、决策后果 | Owner | Agent可自行批准 |
| 独立审核/专业Gate等待 | 外部独立主体、资格条件、等待回执 | 合格Reviewer/专业Gate | Owner可自行接管完成 |
| 异常与风险处理 | 失败、未知、冲突、过期、权限或权利阻断 | Agent诊断；Owner判断；必要时独立主体 | 普通待办或可忽略警告 |

四类队列采用四个清晰分区/筛选入口，不采用一条混合待办列表。每项活动任务只能有一个primary_queue；对象可关联多项不同任务，但同一task不得在多个队列生成重复活动副本。

### 4.2 任务卡片信息组成

任务卡片按以下视觉顺序组织：

1. **任务问题：** 需要解决什么，而不是只显示任务类型代码。
2. **主队列与状态：** 当前唯一队列、生命周期状态。
3. **对象锚点：** 作品/资产/用户/运行对象及精确版本。
4. **触发依据：** 投稿、Finding、来源变化、权限事件、运行失败等。
5. **责任主体：** 当前责任人、责任身份、执行者；Agent不能显示为Reviewer。
6. **等待原因：** 缺少证据、等待Reviewer、专业Gate、Owner确认、权限、外部回执等。
7. **下一动作：** 明确可执行动作或等待条件。
8. **风险与时效：** 阻断/需判断/关注；创建/更新时间、超时或过期依据。
9. **数据可信度：** 来源、版本、范围和数据新鲜度。

卡片不以虚构分数排序；优先级由硬阻断、风险影响、时效、任务依赖和Owner责任共同决定。排序理由必须可解释。

### 4.3 任务详情与迁移轨迹

任务详情采用“当前状态—对象与证据—责任与等待—可执行动作—迁移历史”结构。

每次队列迁移追加：
- 原队列、新队列；
- 触发事件；
- 操作者/Agent；
- 时间；
- 理由；
- 当前责任主体与assignee；
- 下一动作；
- 关联对象及revision；
- 幂等回执或失败信息。

不得通过修改当前标签抹除历史责任。Owner接管普通人类治理任务时，记录接管事件但不改写原责任历史。独立Reviewer/专业Gate等待任务不能被Owner接管为已完成。

### 4.4 任务操作契约

| 操作 | 前置显示 | 成功反馈 | 失败/恢复 |
|---|---|---|---|
| Owner接管 | 原责任、接管原因、是否允许接管 | 新责任主体和迁移回执 | 无权限或独立性硬门时拒绝并解释 |
| 委派协作者 | Grant、项目/对象范围、动作、purpose、期限 | 分派记录及责任范围 | Grant缺失/过期/越界时阻断 |
| 暂缓 | 对象精确版本、理由、重启条件 | 暂缓状态及时间 | 不允许无理由隐藏任务 |
| 退回补证 | 缺少内容、定位、补充责任人、重入条件 | 退回回执与关联修订/补证任务 | 不得把退回伪装为拒绝或完成 |
| 处理完成 | 决定、执行结果、对象前后状态、回执 | 完成或部分完成的真实回执 | 超时/未知结果先核对，不盲目重放 |
| 转独立审核 | 必须独立的规则/资格依据、目标主体 | 等待独立回执 | 无合格主体时保持等待/阻断 |

当前main未实现统一GovernanceTask操作服务；上述是R4目标交互契约。R5只能用明确标注的模拟状态演示，不调用生产动作。

## 5. Admin视觉表达规范

### 5.1 全局视觉继承

继承PDW-00 V0.9：
- paper-50 #F7F8F4；
- paper-100 #EEF3EF；
- surface #FFFEFA；
- ink-900 #203B39；
- ink-700 #49625D；
- teal-700 #2C665E；
- teal-100 #E3EEE8；
- line #DCE5DE；
- muted #71817B；
- warm-accent #B49A70，仅作极少量材料细节；
- success #34775F、warning #A97836、danger #A64F4B，必须配合文字与图标。

采用4px基础间距倍数，浅层边框与背景分区优先于重阴影。保持温润、清晰、克制；避免传统深色企业后台模板、霓虹色和过度KPI卡片。

### 5.2 状态颜色语义

| 语义 | 建议表达 | 使用边界 |
|---|---|---|
| 已确认/成功 | 深青绿/绿色 + 明确文字/图标 | 仅真实决定或真实回执 |
| 等待/需要注意 | 暖金/琥珀 + 等待原因 | 不能表示失败或已阻断 |
| 硬阻断/失败/权限拒绝 | 暗红 + 阻断原因 | 不得只显示红色圆点 |
| 处理中/当前选择 | 青绿/浅青灰 | 处理中不等于成功 |
| UNKNOWN/未验证 | 中性灰 + 未知/未检查/未验证 | 不用绿色，不推断通过 |
| 冲突/多版本并存 | 双列/并列结构 + 冲突标记 | 不用单一颜色替代冲突内容 |
| 推断/候选 | 虚线/开放轮廓 + 候选/推断标签 | 不与已确认关系同样实线呈现 |

颜色永远不是唯一编码。状态必须同时具有文字、图形/图标或结构差异，并支持键盘焦点和辅助技术识别。

### 5.3 认识状态与证据语义

认识状态至少区分：
- 原始材料（original_material）；
- 观察（observation）；
- 主张（claim）；
- 假设（hypothesis）；
- 编辑/解释性内容（editorial）；
- 合格L引用（qualified_L_ref）；
- UNKNOWN；
- 冲突；
- 推断/候选；
- 未检查/未验证。

这些类别不构成简单线性等级。专业资格、来源解析、认识类型、人工审核和作品质量必须分别显示。

证据关系表达遵循：
- 实线：已有明确可解析引用；
- 带版本标记：精确revision已匹配；
- 虚线：候选或待验证关系；
- 断线/警示：不可解析、版本不匹配或撤权；
- UNKNOWN节点：缺少证据或无法确定，不得删除。

来源—证据—主张—解释关系采用逐层展开，先显示当前对象及关键证据，再按需展开原件、locator、Claim Revision、Finding、反面观点和缺失证据。不得默认一次铺满全部关系。

### 5.4 权利、风险与数据完整性

权利逐动作显示allowed / denied / unknown / restricted；purpose、scope、actor、期限和证据随动作展示。任何未知权利不得默认放行。

资产内容状态、访问状态、新鲜度、Validation和专业Gate是独立轴：
- content_state：WORKING / SNAPSHOTTED / REUSE_READY / ARCHIVED；
- access_state：AUTHORIZED / RESTRICTED / REVOKED；
- freshness_state：CURRENT / STALE / UNKNOWN_DEPENDENCY；
- validation：展示原始规则版本和检查状态；
- G0—G5：独立专业资格状态。

不合并为一个“绿色合格”徽章。资产已存档不代表所有使用动作获许可；存储Validation不代表独立G资格；作品审核通过不代表史实正确。

### 5.5 数据可用性标签

全Admin统一采用：
- 真实数据：显示来源、范围和时间；
- 部分数据：明确缺失字段/范围；
- 未接入：显示尚无真实数据源；
- 模拟数据：显著标记SIMULATED；
- 运行未验证：显示NOT_VERIFIED / NOT_RUN；
- 权限不可见：显示“当前身份/范围无权读取”，不得显示为0条；
- 读取失败：显示错误与重试/恢复方式。

## 6. 八个工作区深化规格

### 6.1｜01 治理总览

**用户目标：** 迅速理解平台当前治理态势，优先发现真正需要Owner处理的事项。

**信息层级：**
1. Owner现在必须处理的事项（仅真实Owner队列数据可用时展示）；
2. 硬阻断与重大风险；
3. 四类队列分布及各自责任/等待；
4. 近期关键治理变化；
5. Agent自动处理摘要与异常；
6. 平台配置/运行状态摘要；
7. 数据覆盖、更新时间和未接入能力。

**核心模块：**
- Owner待决策入口：明确“要决定什么、为什么、影响什么”。
- 四队列状态条：各自显示数量、更新时间和数据来源；当前无真实GovernanceTask时显示“统一队列服务未接入”，不显示虚构数量。
- 风险与阻断：按权利、证据、版本、权限、专业Gate、运行异常分组。
- Agent工作摘要：区分执行中、等待确认、等待外部回执、完成、失败/未知；没有Runtime真实事件时不展示假进度。
- 近期变化：仅列出可回查的真实业务记录。
- 运行就绪摘要：配置就绪、真实探活、任务执行分别展示。

**视觉原则：** 第一视域突出“需要谁处理的什么问题”，而不是四个大数字。模块按重要性纵向排列；低频统计折叠到次级信息。

**交互：** 总览条目可直接进入对应任务、对象、Finding或记录详情，并保留返回锚点。

**空态/异常：** 没有任务数据源时说明尚未接入统一治理任务；读取失败与真实空集合区分；来源时间缺失显示未知。

**数据与权限：** 当前main基础计数来自/api/admin/metrics；作品、Gate、用户和资产有各自读取范围。不同来源不能直接相加形成“平台总治理任务”。

**交接：** 02处理任务；03/04/05处理业务对象；06处理Finding/规则；07回查；08诊断运行。

### 6.2｜02 待治理工作

**用户目标：** 看清每项任务唯一归属、当前责任、等待原因和下一动作。

**主要对象：** GovernanceTask、primary_queue、对象引用、责任身份、队列迁移、任务Receipt。

**视觉结构：**
- 四个固定队列入口；
- 当前队列任务列表；
- 选中任务详情；
- 对象/证据/责任/迁移历史；
- 允许的下一步动作。

**任务卡片：** 按§4.2完整字段呈现。队列入口显示独立语义和真实数据覆盖，不将Reviewer等待混入Owner待办。

**关键交互：** 进入任务、查看依据、Owner接管、按有效Grant委派、暂缓、退回补证、转独立审核、完成或阻断。

**状态变化：** 每次操作必须产生事件、责任变化和回执；未收到回执不得乐观显示成功。超时/未知响应先查询原操作结果和幂等键，不重复执行副作用。

**异常/空态：** 无统一任务服务时显示目标结构说明或R5模拟标记；无责任人、循环退回、过期、权限撤回、对象版本变化均进入异常语义。

**数据与权限：** 当前main没有完整GovernanceTask聚合服务；现有投稿/Gate/运行记录只能作为局部来源，不可直接冒充统一队列。

**交接：** 任务可进入03作品、04资产、05权限、06质控或08运行；完成后可进入07记录。

### 6.3｜03 作品治理

**用户目标：** 判断一个精确作品修订为何进入治理、依据是否充分、由谁承担决定以及发布后会发生什么。

**对象结构：**
- Work稳定身份；
- WorkRevision精确版本；
- SubmissionSnapshot冻结投稿快照；
- ReviewerDecision；
- Owner Release Confirmation；
- CheckRun/Finding引用；
- 引用AssetRevision及权利/资格；
- PublishedPointer/Publication及撤回记录。

**详情视图：**
1. 作品身份头部：作品ID、Creator、项目、当前修订、投稿/发布状态。
2. 内容预览：按章节/Beat呈现正文与内容结构。
3. 版本比较：当前修订与提交修订并列；新增/删除/修改逐段定位；明确比较基准和修订ID。
4. 投稿快照：冻结时间、快照ID、内容哈希、Gate引用、当时的权利缺口；不能随最新正文变化。
5. 引用知识资产：AssetRevision、来源、证据、权利和使用目的；点击回到04。
6. Finding与问题：按正文位置/引用/版本定位；保留原始Finding和人工处置分离。
7. 发布前置条件：精确修订、快照、当前专业资格、Reviewer决定、权利、独立Gate和发布管线校验分别列出。
8. 治理时间线：投稿、修订、机器检查、Reviewer决定、Owner责任确认、发布/撤回回执。

**审核表达：** ReviewerDecision必须显示真实Reviewer主体、精确WorkRevision、决定类型、理由和时间。CHANGES_REQUESTED与REJECTED不得合并。

**Owner自创作品独立表达：**
- 显示Creator真实Principal识别结果；
- 标记“Owner自创作品责任确认路径”；
- Agent机器质检与Finding单独显示；
- Owner确认区显示精确修订、快照、规则版本、权利、Gate和独立审核条件；
- 明确该决定不是ReviewerDecision；
- 若必须独立Reviewer或专业Gate，显示等待/阻断，不提供绕过按钮；
- 当前没有独立Owner Release Confirmation记录接口时，R5只可演示SIMULATED，不得显示真实已确认状态。

**关键操作：** 查看版本差异、退回修改、拒绝、Reviewer签核、Owner责任确认（目标能力）、发布前校验、发布、撤回、发起发布后复核。每项操作前显示对象、版本、影响范围和责任。

**异常：** 版本变化、快照过期、权利未知、Gate缺失、Reviewer利益冲突、发布未知响应、撤回失败均阻断或进入异常处理。

**数据与权限：** 当前作品链存在代码；formal/legacy路径必须分别识别。Reviewer和Operator权限不可互相代替；Owner自创不能走自审。

**交接：** Studio负责修订；04负责引用资产；06负责Finding/规则；07负责记录；WATCH只消费合法发布的精确修订。

### 6.4｜04 知识资产治理

**用户目标：** 理解资产从何而来、凭什么成立、有哪些不确定性、被谁使用以及变化会影响什么。

**对象身份：** Asset与AssetRevision独立；公共图片资产public.assets、Studio私有研究资产studio.asset_heads/asset_revisions、G5合格公开知识投影read_model必须分开呈现。

**详情结构：**
1. 身份头部：资产ID、类型、项目、修订号、当前修订、认识类别。
2. 内容/原件：原件或payload预览；私有原件按权利和项目权限读取。
3. 来源链：SourceRef、SourceVersion、RawItem、locator、校验状态。
4. 证据链：Evidence、ReadUnit、原文/图像局部及定位信息。
5. 主张与解释：ClaimRevision、支持证据、Finding、解释陈述、反面观点、缺失证据。
6. 认识状态：原始材料、观察、主张、假设、编辑/解释、合格L引用、UNKNOWN、冲突、推断。
7. 权利矩阵：read/quote/display/download/adapt/external_processing等动作逐项显示权利值、purpose和范围。
8. 依赖与回链：SourceRef/DependencyRef解析状态、使用事件、引用对象。
9. 版本历史：AssetRevision时间线、supersedes关系、内容差异。
10. 影响分析：直接、间接、候选和未知影响；只显示真实可解析对象。未接入ImpactAssessment时明确显示“影响分析服务未接入”，不得用空列表声称无影响。
11. 人工资产审核/存档：独立AssetReviewDecision区域；当前未实现时显示目标状态，不冒充已审核。

**关系表达：** 先展示当前资产及其最重要来源/证据/主张，再按需展开关系网络。关系边必须显示引用类型、对象身份、revision和解析状态。无法解析的引用保留为缺口，不自动删除。

**认识状态规则：**
- UNKNOWN不是失败，也不是通过；
- 冲突必须并列显示来源及不同说法；
- 推断必须显示推断依据与解释边界；
- Finding不是Claim的替代；
- 机器Validation不是人工资产审核；
- G0—G5资格不是资产人工存档决定。

**关键操作：** 查看版本、查看原件/locator、核对来源、限制用途、退回补证、请求独立Gate、人工资产审核/存档（目标能力）、创建影响复核任务（目标能力）。

**异常：** 来源断链、revision mismatch、权利撤回、依赖未知、私有项目不可访问、Gate过期分别显示；不得以“无引用”或“无影响”替代未知。

**数据与权限：** Studio资产API通过当前会话及项目Owner RLS；Admin Operator不自动取得全部用户私有资产读取权。资产回链目前有解析能力，但完整受影响作品清单未证实。

**交接：** 03作品引用；06质控；07审计；Studio继续修订；EXP仅消费有资格且有权的知识。

### 6.5｜05 用户与权限治理

**用户目标：** 理解真实主体、账户、项目、角色、Grant、邀请和会话的关系，并准确判断某人实际可以做什么。

**信息结构：**
1. 用户/主体身份；
2. Account与Session状态；
3. User Level及产品能力；
4. Project Membership/Role；
5. Governance Grant/责任身份；
6. 有效授权范围和动作；
7. purpose、期限、对象范围、项目范围；
8. 到期、暂停、撤销、恢复和影响；
9. 历史角色/Grant/会话变化；
10. 用户申诉/安全事件（目标能力，未接入时标记）。

**权限表达：** 采用“能力来源分层图”：
- 平台账户身份；
- 普通用户Level；
- 项目Membership；
- Governance Grant；
- Owner身份；
- Reviewer/专业Gate独立责任。

展示“能力从何而来—对哪个对象—允许什么动作—为哪个目的—有效到何时”。不得只显示“管理员/审核员”标签就暗示全部权限。

**权限详情：** 可用能力、禁止动作、范围、期限、依据、冲突、撤销影响分别列出。无法从真实服务端计算有效权限时显示“有效权限尚无法完整计算”，不生成假矩阵。

**关键交互：** 角色调整、账户启停、邀请创建/撤销/兑换、项目成员加入/移除/移交、Grant创建/变更/暂停/撤销/恢复、Session撤销。每项高风险操作须显示目标用户、动作、范围、期限、影响、不可逆性和确认。

**异常：** 自我提权、最后一名Operator/Reviewer保护、Reviewer双钥匙、Grant越界/过期、跨项目访问、会话撤销失败均需显式阻断。

**当前工程限制：** public.users角色数组不等于User Level或Governance Grant；KAD1角色/状态变更存在代码和迁移，但本轮未运行验证；静态邀请码不等于Invite生命周期；Project Membership完整闭环未证实。

**交接：** 02治理任务、03作品责任、04项目资产、06权限规则、07授权审计。

### 6.6｜06 质控与治理规则

**用户目标：** 理解机器检查了什么、覆盖了什么、依据什么规则、发现了什么问题，以及人工处置是否改变了原始机器记录。

**信息层级：**
1. 检查对象和精确revision；
2. CheckRun身份与执行状态；
3. 检查范围/覆盖率及未检查部分；
4. Rule/RuleVersion；
5. QualityReport；
6. Finding及证据定位；
7. 风险等级和硬阻断依据；
8. 人工处置及追加历史；
9. 规则变化和历史结果比较。

**机器与人工分离：**
- 原始机器Finding只读保留；
- 人工处置以独立记录追加；
- 误报、补证、风险接受和待复核不得覆盖原始Finding；
- 风险接受必须绑定对象、版本、范围、期限、理由和规则版本；
- 权利、身份、版本、权限、资格、专业Gate和独立审核硬门不能由普通风险接受绕过。

**Finding详情：** 问题、解释、支持对象、反面观点、缺失证据、不确定性、发现方法、来源和定位；如果没有真实CheckRun或RuleVersion引用，明确显示“该Finding未提供检查批次/规则版本关联”。

**交互：** 查看证据、定位对象、要求补证、标记误报、确认风险、发起复核、查看规则历史。任何处置均不得删除原Finding。

**异常/空态：** 检查未运行、检查部分完成、结果未知、规则版本过期、权限不允许、Finding缺少证据均使用不同状态。

**当前工程限制：** meaning.findings和D04写入存在；完整CheckRun/QualityReport/统一处置服务未证实。R5只模拟未实现层，并标SIMULATED。

**交接：** 02任务；03作品；04资产；05权限；07记录。

### 6.7｜07 治理记录

**用户目标：** 从任一治理对象、任务或主体追溯真实发生过的决定、授权、操作和结果。

**信息结构：**
- 全局检索：对象、revision、Principal、责任身份、动作、项目、时间、结果；
- 事件列表：事件类型、来源真表、主体、责任身份、对象版本、时间、结果；
- 事件详情：原始记录字段、关联任务、前后状态、理由、策略版本、Receipt；
- 对象时间线：仅合并可验证的记录，按真实时间排序；
- 关联回查：跳回作品、资产、权限、Gate或运行原始记录。

**真源原则：** 07只做跨域索引/投影，不复制业务真源，不提供编辑原始决定的入口。纠错只能追加更正/补充事件，不能覆盖原始记录。

**关键组件：** 过滤器、事件行、来源标签、对象/版本锚点、责任主体摘要、时间线、原始记录展开。

**异常：** 来源不可读、关联缺失、事件顺序异常、主体无法识别、当前无权访问时保留缺口并解释原因。不能将未接入记录域标记为“无历史”。

**当前工程限制：** Gate审计、作品决定、投稿快照、发布、UseEvent、ExecutionReceipt等记录分散；统一AuditEvent索引未证实。R5展示模拟聚合时必须标SIMULATED并标明每条记录的模拟来源。

**交接：** 所有工作区均可进入07；07必须返回原始业务对象与来源。

### 6.8｜08 平台运行

**用户目标：** 区分配置就绪、服务实际可用、任务真实执行成功和异常恢复。

**三层运行信息：**
1. 配置层：密钥/角色/服务配置是否满足静态要求。
2. 服务层：数据库、Agent、Gate、Runner、存储和外部依赖是否真实探活。
3. 执行层：具体任务是否开始、完成、失败、部分完成、等待回执或结果未知。

**现有数据表达：**
- ExecutionReadiness：明确标记“配置检查”，显示configuration_ready、组件和missing_keys；runtime_verified=false时不得使用服务健康绿灯。
- ProductionRun：显示run_id、status、current_stage、started_at及数据源覆盖限制。
- GateAudit：显示gate_audit_id、stage、gate_code、result、reason_codes和checked_at。
- Metrics：只作为基础计数，显示查询范围和时间，不作为平台健康KPI。
- External Source Health：独立分组；manual来源标记手工维护，不显示在线探活。

**关键交互：** 刷新配置检查、查看运行记录、查看Gate审计、查看失败原因、复制诊断信息、发起授权范围内恢复建议。重试前先核对幂等Receipt和外部真实结果。

**异常：** 配置缺失、服务探活失败、任务失败、任务超时未知、Gate阻断、数据库不可读分别显示。没有真实探活服务时显示“未接入”，不能显示“正常”。

**当前工程限制：** /api/admin/jobs最近50条；/api/admin/gates/audits最近50条；/api/admin/metrics为基础计数与配置诊断；/api/admin/sources探测外部来源。没有完整平台健康聚合。

**交接：** 01总览显示摘要；02接收异常任务；07记录真实运行和恢复回执。

## 7. 组件与交互行为契约

| 组件 | 主要职责 | 必需信息/输入 | 交互与状态要求 |
|---|---|---|---|
| AdminLocalNavigation | 八工作区局部导航 | 当前区、未处理提示（仅真实数据） | 保留当前任务/筛选/返回锚点 |
| GovernanceContextHeader | 当前治理情境头部 | 对象、项目、版本、来源、责任 | 面包屑、范围与数据新鲜度 |
| DataAvailabilityStrip | 说明数据真源和可用性 | source、scope、timestamp、coverage、status | 失败、权限不可见、空集合分开 |
| QueueLane | 四类唯一主队列 | primary_queue、任务数量、范围 | 队列切换不复制任务 |
| GovernanceTaskCard | 快速理解任务 | 对象、状态、责任、等待、下一动作 | 进入详情；无真实任务源时SIMULATED |
| TaskDetailPanel | 完整任务处理 | 当前状态、证据、责任、迁移、Receipt | 允许动作按权限和硬门控制 |
| ObjectIdentityHeader | 对象稳定身份和精确版本 | object_id、revision、project、creator/owner | 版本切换需明确确认 |
| RevisionCompare | 版本差异 | base revision、target revision | 标明比较基准，逐段定位 |
| SubmissionSnapshotView | 冻结投稿快照 | snapshot_id、hash、revision、时间 | 只读；不随正文变化 |
| EvidenceLocator | 原件/证据定位 | source、version、locator、evidence ref | 无locator时明确未提供 |
| EpistemicBadge | 认识状态 | epistemic_class、UNKNOWN/conflict/inference | 不与资格/审核状态合并 |
| RelationExplorer | 对象关系分层展开 | node refs、edge refs、resolution、revision | 真实边/候选边/未知边区分 |
| RightsMatrix | 逐动作权利 | action、decision、purpose、scope、expiry | unknown/restricted不放行 |
| FindingInspector | Finding详情 | question、statement、evidence、uncertainty | 原始Finding只读，处置追加 |
| DecisionPanel | 决策前检查 | 对象版本、责任、依据、影响、硬门 | 提交前二次确认，成功需Receipt |
| AccessMatrix | 用户有效权限解释 | Level、Membership、Grant、scope、action | 无完整服务端计算时显示不可判定 |
| GovernanceTimeline | 跨对象记录 | event、actor、responsibility、target、time | 每项可回查原始真源 |
| RuntimeStatusPanel | 配置/探活/执行分层 | readiness、health、run、gate | 三层不得合并为单一健康状态 |
| GlobalMohenHost | 唯一全局墨痕 | 合法Context Envelope | 继承PDW-00，不另建Admin Agent |

### 7.1 高风险操作统一确认

任何会产生发布、撤回、授权、撤权、账号停用、权限变更、风险接受或其他不可逆副作用的操作，确认前必须展示：

- 真实操作主体与责任身份；
- 目标对象和精确版本；
- 动作及purpose；
- 项目/对象/数据范围；
- 当前权利、资格、独立审核和硬阻断；
- 影响对象/受影响范围；
- 可逆性及失败恢复方式；
- 确认后将产生的记录类型。

提交按钮只有在服务端返回真实成功回执后才进入成功状态。超时/未知结果显示“结果待核实”，不得直接显示失败后重试，也不得假定成功。

### 7.2 通用空态、异常与恢复

- **真实空集合：** 数据源已确认、范围完整且返回0条。
- **未接入：** 当前没有正式数据源。
- **无权限：** 数据存在但当前主体不可读取。
- **读取失败：** API/数据库错误，保留错误码或可理解原因。
- **部分数据：** 显示覆盖范围和缺失项。
- **未知结果：** 操作可能已发生，先核对Receipt/对象状态。
- **硬阻断：** 显示具体阻断条件和合法责任主体。
- **等待独立主体：** 不提供Owner代签入口。
- **过期版本：** 显示原版本和当前版本差异，要求重新检查。

## 8. 六条核心治理路径的端到端表达规格

### 8.1 Agent发现作品问题 → Owner退回 → Creator修订 → 重新检查 → 复审

1. 作品进入03，顶部显示Work、精确WorkRevision和SubmissionSnapshot。
2. Agent Finding出现在问题定位层，显示问题、原文位置、支持证据、缺失证据、规则/检查覆盖可用性。
3. 若Finding尚无真实CheckRun/QualityReport关联，明确显示缺少检查批次信息。
4. 任务进入异常与风险队列；若需要Owner判断，再迁入Owner待决策队列，迁移原因留痕。
5. Owner查看证据和版本后选择退回修改；确认对象、revision、修改要求和责任人。
6. Studio产生新WorkRevision；Admin显示旧/新版本差异，旧快照和Finding不被覆盖。
7. 重新检查绑定新revision；未实现检查服务时R5标SIMULATED。
8. Reviewer/Owner按真实Creator身份与利益冲突规则复审；硬性独立Gate继续等待。
9. 最终显示新决定、精确版本和完整迁移/决定时间线。

**结束状态：** 新修订进入下一合法审核/发布阶段，或明确拒绝/阻断；不得把旧版本决定沿用到新版本。

### 8.2 Owner自创作品 → Agent质检 → Owner发布责任确认 → 发布

1. 03识别Creator真实Principal和Owner身份，进入专属责任确认路径。
2. Agent质检展示真实检查覆盖、Finding、权利和版本；机器PASS不等于史实正确。
3. 检查是否要求独立Reviewer或专业Gate；要求存在时保持独立等待。
4. Owner责任确认区展示精确WorkRevision、SubmissionSnapshot、最新检查、规则版本、权利、Gate和未解决风险。
5. Owner作出责任确认时，必须使用独立决定类型，不写ReviewerDecision。
6. 发布前重新校验精确版本、资格、权利和独立审核条件。
7. 既有发布管线执行并返回Publication回执；失败时保留Owner确认及失败原因。
8. WATCH只消费合法发布指针指向的精确修订。
9. 07回查Creator、Agent质检主体、Owner责任人、独立主体（如适用）和发布事件。

**当前限制：** Owner Release Confirmation尚未找到独立实现；R5只模拟流程和责任边界，不模拟生产成功。

### 8.3 新知识资产进入 → 来源/证据核验 → Owner确认 → 用途分级 → 存档

1. 04进入新Asset/AssetRevision，显示身份、项目、来源类型、认识状态和当前修订。
2. Agent核验来源、版本、locator、Claim/Evidence引用、依赖、权利动作和未知项。
3. 关系展开显示来源→证据→主张→解释，未解析/冲突/UNKNOWN保持可见。
4. Owner在独立AssetReviewDecision目标区域查看机器材料和专业资格边界。
5. Owner确认用途等级、允许动作、purpose、scope、期限和存档决定；当前缺少该服务时标为模拟。
6. 资产存档状态与访问/权利/资格状态分别展示。
7. 07记录资产修订、检查结果和人工决定。

**结束状态：** 存档、退回补证、用途限制或等待独立Gate；存档不自动扩大许可。

### 8.4 资产来源/版本变化 → Agent识别影响 → Owner复核

1. 04显示资产修订或来源变化事件，明确前后revision。
2. Agent读取可解析SourceRef/DependencyRef/UseEvent并生成影响候选。
3. 影响分为直接引用、间接依赖、候选关系和未知范围；每条关系必须有来源引用。
4. Owner查看受影响Work/WorkRevision、影响原因、证据和未知边界。
5. Owner选择创建复核任务、要求补证、限制用途或保持观察。
6. 不自动下架；作品Reviewer/专业Gate按各自责任处理。
7. 每个受影响对象的处置结果回写关联任务和记录。

**当前限制：** ImpactAssessment及完整受影响作品读模型未证实；R5仅用标注模拟数据演示。

### 8.5 用户申请/邀请 → Agent检查 → Owner授权 → 生效 → 撤权

1. 05显示Principal/Account/Session身份和当前权限来源。
2. Invite、User Level、Project Membership、Governance Grant分层展示。
3. Agent检查对象范围、动作、purpose、期限、冲突和安全条件。
4. Owner确认具体授权；界面展示授予对象、范围、期限、限制及影响。
5. 服务端返回授权创建回执后才显示生效。
6. 后续撤权显示待处理会话、在途任务和影响范围。
7. 撤权后阻止新动作，保留历史决定；未收到独立撤权服务回执时显示HOLD。
8. 07记录授权/撤权主体、依据、范围、时间和结果。

**当前限制：** 完整Membership/Grant/Invite目标模型未实现；专业Gate撤权兼容接口当前失败关闭，不得模拟真实撤权成功。

### 8.6 机器执行异常 → Agent诊断 → Owner处理 → 恢复/阻断

1. 08读取真实运行记录或配置检查；显示其数据来源和时间。
2. 任务失败、超时未知、配置缺失、服务探活失败和Gate阻断分别分类。
3. Agent给出错误来源、已执行动作、部分成功情况、幂等键和安全恢复建议。
4. 需要副作用的重试必须先核实外部结果和Receipt。
5. Owner确认恢复范围和动作；独立Gate/专业条件仍由真实主体处理。
6. 执行后等待真实回执，分别显示完成、部分完成、失败、阻塞或结果未知。
7. 07记录诊断、Owner确认、执行事件和恢复结果。

**结束状态：** 真实恢复成功，或保持明确HOLD/阻断；不得用动画或虚构进度表示服务已恢复。

## 9. 全局墨痕在Admin中的协作契约

### 9.1 唯一主体与职责

墨痕继续是全平台唯一的情境感知、人文发现与智能创作伙伴。Admin不新增专属Agent、不另造第二套墨痕、不使用墨痕聊天框替代治理信息可视化。

墨痕可：
- 解释当前治理状态及其来源；
- 定位Finding和相关证据；
- 汇总作品版本差异；
- 整理来源、权利和认识状态；
- 分析资产引用和潜在影响（仅基于已授权可读数据）；
- 准备Owner决策材料；
- 建议下一步及所需责任主体；
- 在明确授权范围内执行可自动化动作并提供Receipt。

墨痕不能：
- 代替Owner作最终治理决定；
- 代签ReviewerDecision；
- 代签专业Gate；
- 伪造Owner Release Confirmation；
- 扩大私有项目读取范围；
- 将机器PASS解释为史实正确；
- 把候选关系说成已确认事实。

### 9.2 Admin情境输入白名单

按需传递：
- actor/session引用及role snapshot引用；
- 当前页面/工作区；
- 当前task引用；
- object_ref及精确revision；
- project/root引用（适用时）；
- purpose、scope、action；
- rights/qualification引用；
- 当前队列和等待原因；
- 证据/来源引用；
- return anchor、expiry、correlation id。

不得默认传递完整私聊历史、私有原件字节、密钥、未授权跨项目资料或客户端自述权限。目标端必须重新验证身份、权限、对象版本、权利和资格。

### 9.3 建议、授权、确认、执行和回执

统一协作步骤：
1. 观察：墨痕说明看到什么及来源。
2. 解释：区分事实、证据、解释、推断和UNKNOWN。
3. 建议：给出可选下一步、前置条件和风险。
4. 草案：展示任务目标、对象、范围、动作和副作用。
5. 确认：需要人类决定/授权时由Owner明确确认。
6. 执行：仅在合法授权和服务可用时执行。
7. 回执：显示真实执行结果、完成范围、未解决项和下一步。

建议与执行分开。用户可采纳、忽略、拒绝或要求解释。墨痕面板收起不代表任务停止；任务真实状态按PDW-00三状态轴表达。

### 9.4 与其他工作面交接

- HOME：接收合法发现对象/主题引用；Admin不回写策展内容。
- Studio：接收作品/资产/修订/投稿引用；不接管D/L/G内部生产阶段。
- EXP：接收对象/证据/关系引用；不复制探索路径和舞台。
- WATCH：只读取已发布且有资格/权利的精确作品引用；不修改消费合同。
- 全部跨页交接必须保留返回锚点并在目标端重新验权。

## 10. 响应式、可访问性与操作安全

### 10.1 桌面端

桌面优先保证完整治理视域：稳定Admin导航、中心主工作区、按需详情侧层。证据阅读和版本比较优先获得宽度；复杂关系可分层展开，不以多个固定侧栏挤压主内容。

### 10.2 平板端

Admin导航可折叠为可召回导航；任务列表与详情按需切换或使用可关闭侧层。证据和版本比较采用分步查看，保持精确对象与返回锚点。

### 10.3 手机端

优先展示当前任务、对象身份、硬阻断、责任主体和下一动作；复杂关系图转为分层列表/可展开关系链；版本比较采用逐段切换；高风险确认单独全屏呈现。不得把桌面多栏直接缩窄。

### 10.4 可访问性

- 键盘焦点明确、顺序合理；
- Escape关闭临时侧层并返回触发器；
- 状态不只靠颜色；
- 动效尊重系统减少动态偏好；
- 任务/证据/决定的标题语义清楚；
- 表格和关系图提供文本等价信息；
- 失败、阻断和确认反馈可被辅助技术读取；
- 不自动抢焦点、不自动跳转、不用闪烁催促。

## 11. 设计—工程映射与后续工程落点

| R3目标/设计要求 | R4表达方案 | 当前main证据 | 当前状态 | 后续落点 | 验收方法 |
|---|---|---|---|---|---|
| 八工作区 | 八项局部导航+跨区对象上下文 | AdminWorkbench旧九入口 | 目标重组未施工 | R5原型；阶段C再接工程 | 八区职责唯一、互跳保留上下文 |
| 治理总览 | Owner事项、阻断、队列、近期变化、运行摘要 | metrics、submissions、users、Gate等分散API | 部分 | 聚合读模型/真实GovernanceTask | 来源/范围/时间/覆盖可追溯 |
| 四类唯一队列 | 四个固定队列，不混合 | 无统一GovernanceTask | 目标未实现 | GovernanceTask服务/读模型 | 单任务单primary_queue；迁移留痕 |
| 作品治理 | 版本、快照、审核、资产引用、发布前置 | publication.ts、formal-publication-chain.ts、ST-08/ST-09 | 部分至已有 | 复用M5服务；补齐Admin读模型 | 精确revision、snapshot、决定、发布一致 |
| Owner自创路径 | 独立责任确认视图 | 未找到独立Owner决定接口 | 目标未实现 | Owner Release Confirmation服务/记录 | 不生成ReviewerDecision；硬门不可绕过 |
| 知识资产 | 来源—证据—Claim—Finding—认识状态 | studio asset repository、CP2-F回链、D04 Finding | 部分 | 统一资产治理读模型 | 引用解析、版本、权利和UNKNOWN正确 |
| 资产人工审核 | 独立AssetReviewDecision | 未找到完整工作流 | 目标未实现 | 资产审核服务/记录 | 责任与Reviewer/Gate分离 |
| 资产影响分析 | 直接/间接/候选/未知关系 | 引用解析和UseEvent | 部分 | ImpactAssessment及受影响作品读模型 | 每条影响有依据；未知不当作无影响 |
| 质控与规则 | CheckRun/QualityReport/Finding/RuleVersion分层 | meaning.findings；专业合同分散 | 部分 | 质控聚合读模型/处置服务 | Finding原始记录不可被覆盖 |
| 用户与权限 | Level/Membership/Grant/Invite分层 | public.users、ACL、register、KAD1 | 部分 | 身份/邀请/成员/Grant服务 | 服务端权限与界面解释一致 |
| 治理记录 | 跨域索引、对象时间线 | Gate、作品、投稿、UseEvent等分散真源 | 部分 | Audit索引/读模型 | 每条记录回查原始真源 |
| 平台运行 | 配置/探活/执行三层 | ExecutionReadiness、jobs、metrics、sources | 部分/配置级 | Health/Runner/Agent运行读模型 | 不把配置PASS等同服务PASS |
| 全局墨痕 | Admin情境输入及协作契约 | PDW-00正式设计；全局Runtime未验证 | 设计继承/运行未验证 | 阶段C全局接入；不得新增Agent | Context最小化、重新验权、回执真实 |
| 响应式 | 桌面优先，平板/手机合理降级 | PDW-00全局规则 | 设计规范 | R5原型、阶段C实现 | 多视口、键盘、读屏、减少动态验证 |

### 11.1 代码复用与禁止重复实现

- 作品链复用publication与formal-publication-chain，不创建第二发布真源。
- Studio资产复用studio.asset_revisions及studio-asset-repository，不把public.assets当知识资产。
- 专业资格复用control.gate_audits与独立Gate Authority，不在Admin UI自行签发资格。
- 用户账户复用public.users和现有auth服务；未来新增Level/Membership/Grant必须独立建模，不挤入roles数组。
- 治理记录只聚合索引，不复制业务决定。
- 全局墨痕只继承PDW-00，不新增Admin Agent。
- R4不修改任何代码、Schema、RLS、API或配置。

## 12. R5唯一HTML原型制作任务书

### 12.1 原型目标

R5制作一份继承PDW-00全局父壳的完整Admin HTML交互原型，验证R4信息表达和交互连续性。不是制作八份互不相连的页面，也不是生产工程实现。

### 12.2 必须包含的工作区和视图

1. 治理总览：Owner待处理、四队列摘要、阻断/风险、近期变化、运行状态。
2. 待治理工作：四队列切换、任务卡片、任务详情、责任/等待/迁移、模拟接管/暂缓/退回。
3. 作品治理：作品列表、作品详情、版本比较、投稿快照、Finding定位、引用资产、Reviewer决定、Owner自创责任确认、发布前置和发布结果。
4. 知识资产治理：资产列表、资产详情、来源/证据/Claim/Finding关系、UNKNOWN/冲突/推断、权利矩阵、版本历史、影响分析候选。
5. 用户与权限治理：用户详情、账户/角色、Level、Membership、Grant、Invite、授权范围、暂停/撤销确认。
6. 质控与治理规则：检查覆盖、Finding详情、规则版本、人工追加处置、硬阻断。
7. 治理记录：跨对象时间线、事件筛选、原始真源回查入口。
8. 平台运行：配置就绪、服务探活（未接入明确标记）、任务执行、Gate审计和异常恢复。

### 12.3 必须可交互的状态

- 八工作区导航与返回锚点；
- 四队列切换和任务选择；
- 任务详情展开、迁移轨迹；
- 作品版本比较；
- Reviewer与Owner Release Confirmation两种不同决定语义；
- 来源—证据—Claim—Finding分层展开；
- UNKNOWN、冲突、推断、权利未知和版本不匹配状态；
- 用户权限来源与Grant详情；
- 高风险操作确认/取消；
- 治理记录筛选与回查；
- 配置/探活/执行三层运行状态；
- 全局墨痕唤起、建议、采纳/忽略、等待确认/模拟执行/结果查看；
- 桌面、平板、手机响应式降级。

### 12.4 模拟数据规则

- 所有虚构用户、作品、资产、任务、Finding、Grant、事件和Receipt必须明确标注SIMULATED。
- 当前main已存在的数据结构可作为字段和对象关系依据，但不得把虚构记录伪装为生产数据。
- 对尚未实现的GovernanceTask、Owner Release Confirmation、AssetReviewDecision、ImpactAssessment、CheckRun/QualityReport、Invite、Membership、Grant和Audit聚合，必须显示“目标设计/模拟”。
- 不得显示虚构真实KPI、AI评分、任务成功率、服务健康PASS或真实发布成功。
- 不调用生产API，不写数据库，不执行权限、发布、撤回或撤权动作。
- 原型保留R4的真实数据可用性标记，供Owner体验验收。

### 12.5 父壳与继承要求

- 必须继承PDW-00全局导航、账户/角色入口、页尾、移动端导航、视觉Token和唯一全局墨痕宿主。
- HOME/Studio/EXP既有整合父壳内容保持完整，不得丢弃或改写。
- Admin作为父壳中的治理工作面，不采用EXP/Studio双组件布局，不新增Admin专属Agent。
- WATCH继续遵循M5既有合同，不增加Admin内部舞台。
- R5唯一交付物为完整可操作HTML原型；不得另制概念图替代。

### 12.6 R5验收最低要求

- 八工作区职责和入口完整；
- 四队列责任语义与唯一归属可理解；
- 六条治理路径可连续操作演示；
- 作品/资产/证据/权限/审计可回查；
- Owner自创发布路径与Reviewer决定清楚分离；
- 数据模拟和未实现能力标识明显；
- 全局墨痕继承正确；
- 桌面/平板/手机合理降级；
- 键盘焦点、Escape、减少动态偏好及状态文本通过静态和运行检查；
- 不出现虚构生产成功、权限生效、Gate PASS或服务健康状态。

## 13. R4整体自检报告

| 自检项 | 结果 | 说明 |
|---|---|---|
| R3治理对象覆盖 | PASS | 身份、账户、项目、Grant、作品、资产、权利、质控、任务、规则、审计均有表达规格 |
| 八工作区完整性 | PASS | 八区职责、对象、信息、交互、状态、异常、权限和交接均定义 |
| 四队列唯一性 | PASS_WITH_LIMITATIONS | 语义、迁移和责任契约完整；真实统一任务服务未实现 |
| 六条治理路径 | PASS | 六条路径从触发到结束、异常和审计闭环定义 |
| Owner/Agent/Reviewer/专业Gate责任 | PASS | 决定主体和独立性硬门均有视觉/交互区分 |
| Owner自创作品责任确认 | PASS_WITH_LIMITATIONS | 独立表达和硬门完整；真实记录/API未实现 |
| 作品与资产分离 | PASS | 不混淆Work/Asset、Revision、资格和人工决定 |
| 证据与认识状态 | PASS_WITH_LIMITATIONS | 数据关系可表达；完整跨域读模型和覆盖未验证 |
| 用户权限模型 | PASS_WITH_LIMITATIONS | 目标分层清晰；Level/Membership/Grant/Invite缺失 |
| 审计与平台运行 | PASS_WITH_LIMITATIONS | 真源和状态层次清晰；统一索引/平台探活缺失 |
| PDW-00全局墨痕继承 | PASS | 唯一主体、三状态轴、最小Context、权限边界继承 |
| HOME/Studio/EXP/WATCH关系 | PASS | 上下游对象和受控交接清晰，无复制工作流 |
| 数据真实性 | PASS_WITH_LIMITATIONS | 静态源码证据与目标能力明确区分；未执行云端运行 |
| 异常/空态/失败/恢复 | PASS | 空集合、无权限、未接入、失败、未知和硬阻断分开 |
| 桌面/平板/手机策略 | PASS | 三端信息优先级和降级策略完整 |
| R5可继承性 | PASS | 页面、视图、模拟数据、状态、交互、父壳和验收要求明确 |

### 13.1 尚未实现或未验证事项

**当前目标设计未实现/未证实：**
- 统一GovernanceTask、四类主队列和迁移账本；
- CheckRun/QualityReport统一质检聚合；
- Owner Release Confirmation独立记录；
- AssetReviewDecision与用途分级/存档工作流；
- ImpactAssessment及完整受影响作品清单；
- User Level、Project Membership、Governance Grant、完整Invite生命周期；
- 跨域AuditEvent统一索引；
- 完整平台服务健康探活和任务运行监控。

**本轮未运行：**
- 目标云端数据库及迁移应用状态；
- RLS/真实权限和越权测试；
- 真实API调用及各数据范围完整性；
- 真实Agent/全局墨痕Runtime；
- 真实Reviewer/Gate和撤权服务；
- 浏览器、多视口、键盘/屏幕阅读器、触屏；
- 六条路径生产端到端。

以上限制必须传递给R5和后续工程，不构成R4设计内部缺口。

### 13.2 范围保护

本阶段未：
- 制作HTML原型；
- 修改Admin生产UI/CSS/API；
- 修改数据库Schema/RLS/权限；
- 修改Agent Runtime、D/L/G、Runner、Registry或专业Gate；
- 修改HOME、Studio、EXP、WATCH；
- 修改PLAN V1.19；
- 启动PDW-05、阶段B或阶段C；
- 授权任何生产工程施工。

## 14. R4正式交付索引与停止点

**唯一正式R4设计报告：**

tasks/implementation/PDW/PDW-04_R4_Admin治理信息可视化与交互表达架构设计_V0.1.md

本报告包含：
1. R4数据可用性与工程约束矩阵；
2. Admin整体信息表达架构；
3. 八个工作区深化规格；
4. 四类队列表达和交互契约；
5. 视觉表达规范；
6. 组件与交互行为契约；
7. 六条核心治理路径；
8. 全局墨痕协作契约；
9. 设计—工程映射；
10. R5唯一HTML原型制作任务书；
11. R4自检报告。

**正式状态建议：**

R4_COMPLETED / SELF_CHECK_PASS_WITH_LIMITATIONS / OWNER_REVIEW_PENDING  
R5_NOT_STARTED / ADMIN_IMPLEMENTATION_NOT_STARTED

**停止点：** R4设计与自检完成，等待Owner审核或明确授权。不得自动启动R5；不得启动PDW-05、阶段B、阶段C或任何Admin生产工程施工。
