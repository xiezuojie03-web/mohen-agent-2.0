# Admin治理对象、权限与审核发布技术规范

版本：V1.6  
文件身份：PDW-04已签收设计成果的工程继承整理件。  
适用范围：Admin治理工作面、治理队列、对象审查、权限授予/撤回、审核发布与审计。

## 1. 产品责任

Admin是平台治理与运营工作面，不是普通内容管理后台。其核心是围绕真实治理对象、任务、责任人、决策和审计记录组织工作。工作面与全局墨痕协同，但不得把墨痕建议当成治理决定。

## 2. 队列与治理任务

治理信息架构包含八个工作区、四类治理队列和七条核心治理路径；精确命名、职责、队列进入/离开条件及路径见本规范第9.1—9.3节。PDW-04最终签收成果仅作来源追溯。

按PDW-04最终信息架构组织治理队列、任务详情、对象上下文、归属与迁移轨迹。队列视图只提供治理任务的发现和处理入口；每项操作必须落到明确对象、版本、操作者、权限和决策记录。不得把队列数量或状态标签当成真实服务端完成凭证。

## 3. 角色与权限分离

- **ProductLevel**（Reader/Explorer/Creator）只表示平台账户级产品能力上限；不代表项目成员资格、管理岗位、治理授权、作品审核或专业Gate资格。平台等级申请由平台政策指定的ProductLevel Approver处理，不从项目Owner/Operator身份推导审批权。
- **ProjectMembership/ProjectRole**绑定具体Project，表示成员资格和项目内普通身份；邀请须由用户接受，申请/邀请、审批、ACTIVE生效、退出、暂停、移除、撤销及到期分别留痕。成员资格不自动授予管理权限。
- **ManagementRole/GovernanceGrant**分离：岗位/角色名描述职责，实际操作权限仅由有效Grant决定；Grant必须限定grantee、项目/对象、动作、用途、期限、issuer、authority_ref及转授权上限。Owner可任职管理，也可授权他人；管理人员不取得项目所有权。
- **ReviewerCredential/GateCredential**分别是作品审核资格与专业Gate资格，由对应专业政策指定Issuer认定；ReviewerDecision与GateDecision仍是针对具体对象/修订的不同决定。
- 普通审批节点去重只服从SECURITY_ACCESS_CONTRACT §14.3.1；不得按ManagementRole名称、Reviewer/Gate标签或UI角色显示值合并审批责任。
- 内容使用者/Creator负责研究、认识、浏览、创作和投稿；内容活动不自动授予Membership、ManagementRole或GovernanceGrant。Owner/管理人员参与创作仍按Creator规则处理。
- Reviewer对具体作品修订作独立审核决定；作者（包括Owner本人作为Creator）不得自审；ReviewerDecision不等于独立专业Gate签发。
- 专业Gate必须由合同要求的独立资格主体执行；UI隐藏按钮不能替代服务端对Session、Membership、Grant、Credential和对象范围的重新鉴权。

## 4. 关键治理对象与决策边界

治理任务必须精确关联WorkRevision/SubmissionSnapshot/AssetRevision、Membership/Invite、ManagementRole/GovernanceGrant、ReviewerCredential/GateCredential、ReviewerDecision、OwnerReleaseConfirmation、AssetReviewDecision、质量检查/报告及审计事件。每项请求/决定/授权/执行应分别记录请求发起者（requester）、授权主体（grantor/issuer）、审批主体（approver/decision maker）、实际执行者（executor/actor）和最终责任主体（accountable human），并关联对象/修订、项目/范围、动作、用途、期限、政策版本、理由/证据、时间、结果和后续动作。Agent代发起或系统代执行不得覆盖真实主体与授权来源。对象的最终Schema、状态机、接口和唯一真源以SECURITY_ACCESS_CONTRACT及其他对应专业合同为准，本整理件不新增字段。

**同一账户连续普通审批节点去重：** 其唯一权限语义见SECURITY_ACCESS_CONTRACT §14.3.1。本规范只约束Admin工作面如何呈现原始链、实际审批节点、被跳过节点/原因及授权依据，不以岗位名称或角色标签自行识别账户，也不另定义Grant或审批算法。

## 5. 审核、发布与撤回流程

以下流程必须分别路由，不得合并为通用审批动作：
1. **ProductLevel申请：** 本人申请目标等级→机器按平台政策核验账户/条件→Agent解释与整理→平台政策指定的ProductLevel Approver人工决定，或仅在政策明示时由确定性规则自动决定→ProductLevelDecision写入并回读→生效；未指定审批主体时`PENDING_AUTHORITY/HOLD`，不得默认交项目Owner。
2. **ProjectMembership：** Owner/有效成员管理者邀请并由用户接受，或用户本人申请→核验主体/Project/邀请/期限→Owner或有效`membership.approve` Grant持有人决定→Membership/ProjectRole及事件写入并回读为ACTIVE；用户可退出，Owner/有效成员管理者可暂停、移除或撤销。
3. **ManagementRole/GovernanceGrant：** Owner任命岗位并确定最小权限→Owner或明确授权且不超委托上限的GrantIssuer决定→RoleAssignment与Grant分别写入并回读；岗位名不自动授予权限，转授权仅在原Grant明示允许且不扩大动作/对象/用途/期限时成立。
4. **Reviewer/Gate资格：** 申请人提交能力/独立性证据→机器核验政策、范围、期限与冲突→Agent汇总路由→对应ReviewerCredentialIssuer/GateCredentialIssuer认定→独立Credential写入并回读；Issuer未指定、证据不足或冲突时保持HOLD。
5. **内容审核与发布：** Creator提交精确WorkRevision→机器前置检查→Agent整理证据/提示风险→独立Reviewer依据有效ReviewerCredential作ReviewerDecision→如适用由专业Gate人员依据GateCredential作GateDecision→获有效GovernanceGrant的Operator执行发布→写入并回读精确PublishedPointer。作者不得自审，Owner作为Creator同样不得自审；普通内容可按有效政策由同一非作者管理人员兼任审核与发布，但分别留痕，专业Gate必须独立。
6. **撤回与Owner保留事项：** 具备相应`publication.revoke` Grant的Operator可撤回/处置；OwnerReleaseConfirmation只在有效政策明确保留给Owner的事项中触发，不是所有发布的普遍前置条件。机器可按规则先阻断非法消费，但不得伪造人类撤回决定。

审核通过不等于发布；OwnerReleaseConfirmation、ReviewerDecision、AssetReviewDecision、GateDecision、Operator发布/撤回动作分别记录。发布前必须核对精确修订、必要质量/权利/资格条件和正式发布指针；撤回/下架应针对精确修订或发布指针，失败关闭并保留审计。

**连续普通审批节点去重的流程约束：** 仅对原始链中相邻、同一AccountRef、政策明确允许合并的普通审批节点执行去重；系统必须先验证最高适用节点所需Grant，不能用较低节点Grant补足高级权限。只有验证通过，才由同一账户在最高适用节点完成一次审批，并把低级节点记录为跳过。若最高节点Grant无效或缺失，不得把低级节点决定当作高级节点完成，相关高级节点保持PENDING_AUTHORITY/HOLD。独立Reviewer、专业Gate、Owner明确保留决定和双人控制均不得跳过或折叠为普通审批；Reviewer与Publisher在既有政策允许的普通内容场景下即使由同一非作者管理人员分别承担，也必须保留两个独立动作和审计记录。

## 6. 四类治理责任与人机分工

- **人类有权人员：** 按事项对应的政策与有效Grant作出ProductLevel人工决定、Membership决定、Grant授予/变更、Reviewer/Gate资格认定、具体作品审核/专业判断及Owner保留事项，并承担相应最终责任。Owner只处理项目归属、管理授权边界和明确保留事项，不是所有流程默认终签人。
- **Agent：** 理解意图、解释规则、选择路径、整理材料、提示缺项/冲突/风险、路由待决事项、代表真实主体发起已授权请求并解释结果；不得自我授权、把用户意图视为Grant、成为Grant grantee、冒充Reviewer/Gate签发人或替代人类治理决定。代发起必须保留真实Principal、明确意图和有效委托/Grant。
- **系统机器：** 按批准政策执行身份/账户/条件校验、对象/动作/用途/范围/期限校验、Membership/Grant/Credential状态重验、冲突规则、队列调度、已批准操作的受控状态变更和不可覆盖审计；机器可计算连续同AccountRef普通审批节点的去重结果，但不得作出人类审批决定；机器规则执行不等于机器拥有治理决定权。
- 每项流程必须区分requester、grantor/issuer、approver、executor/actor和accountable human。授权依据缺失、审批主体未配置、证据不足、利益冲突、状态未知或审计失败时失败关闭；Agent/机器不得补位。

## 7. 未实现与未验证边界

PDW-04正式关闭不代表统一GovernanceTask、Owner Release Confirmation正式服务、AssetReviewDecision、ImpactAssessment、CheckRun/QualityReport、完整Membership/Grant/Invite、跨域AuditEvent、全局墨痕生产Host及平台健康监控均已实现。真实浏览器按签收报告为NOT_TESTED；工程差距须按阶段B/C和Owner授权处理。

## 8. 权威来源

- PDW-04正式入口：`tasks/implementation/PDW/PDW-04_Admin完整治理工作面设计正式入口_V0.1.md`，Blob `841610e20373b23a7762ec84bdbd3e26e6ea4a0e`，重点§3.1、§15—§21。
- PDW-04 R7最终交付自检：`tasks/implementation/PDW/PDW-04_R7五层交付自检与正式收口报告_V0.1.md`，Blob `e33d7ae71d9a94905205ac198fc492fff2431511`。
- PDW-04专项HTML R5：`tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-04_Admin_R5_V0.1.html`，Blob `1479f99adb2ef4eb880804d30a13a026b1b309c5`（仅专项历史溯源）。
- 适用上位章程：`governance/mhka/MHKA-00_Governance_Charter.md` §2.1（治理权归属与责任边界）、`governance/mhka/MHKA-02_Humanistic_Product_and_Experience.md` §15.4（产品体验表达）。
- 唯一身份/权限/授权/资格合同：`specs/SECURITY_ACCESS_CONTRACT.md` §12、§14；本规范只作Admin工作面派生表达。
- 其他适用专业合同：`specs/API_TOOL_CONTRACT.md`、`specs/KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT.md`。

## 9. 独立工程衔接补充（V1.1）

> **V1.5定点补充（2026-12-20）：** 同一账户连续普通审批节点去重的唯一权限规则见SECURITY_ACCESS_CONTRACT §14.3.1；本文件仅规定Admin队列、详情、决定和审计的派生展示，不新增身份/授权语义。

### 9.1 三大治理业务域与八个工作区

三大业务域：作品治理、知识资产治理、用户与平台治理。目标为八个一级工作区，不是现有九入口改名，也不新增第九工作区。每个治理对象只有一个主责工作区；总览、任务、记录可以聚合，不复制业务真源。

| 工作区 | 唯一职责 | 主要对象 |
|---|---|---|
| 01 治理总览 | 全局治理态势、优先级、风险、积压、待决策 | 跨域任务摘要、硬阻断、近期变化 |
| 02 待治理工作 | 统一检索、分流、责任和状态 | GovernanceTask、责任人、队列、下一动作 |
| 03 作品治理 | Work投稿、修订、审核、发布/撤回/复核 | Work、WorkRevision、SubmissionSnapshot、ReviewerDecision、Owner Release Confirmation、PublishedPointer、PublicationEvent |
| 04 知识资产治理 | Asset版本、来源/权利、人工审核存档、影响复核 | Asset、AssetRevision、SourceRef、DependencyRef、Rights、UseEvent、AssetReviewDecision、ImpactAssessment |
| 05 用户与权限治理 | 账户、邀请、等级、项目成员、治理授权 | Principal、Account、Session、Invite、User Level、Project Membership/Role、Governance Grant |
| 06 质控与治理规则 | 跨域机器质检、Finding、规则版本、阻断/提示条件 | CheckRun、QualityReport、Finding、GovernanceRule、RuleVersion |
| 07 治理记录 | 跨域决策/操作审计检索与时间线 | AuditEvent、GovernanceRecord及业务记录引用 |
| 08 平台运行 | 平台运行就绪、服务状态、运行异常 | ExecutionReadiness、服务/任务回执、配置状态、运行告警 |

当前生产Admin仍为旧九入口；目标八工作区尚未完成生产重组。

### 9.2 四类唯一主队列

| 队列 | 进入条件 | 责任主体与规则 |
|---|---|---|
| Agent自动处理队列 | 有明确规则、对象范围和有效授权，系统机器可可靠执行 | Agent负责理解/组织/路由或在授权范围内协作执行；系统机器按规则执行并留痕；异常或需人类判断时升级 |
| Owner待决策队列 | 仅存在项目所有权、授权边界、Grant扩大/转授权边界或有效政策明确保留给Owner的人类判断/责任确认 | Owner处理并记录理由；一般ProductLevel、Membership、Reviewer/Gate资格及普通内容审批不得仅因进入Admin而默认转交Owner；可退回补证/暂缓 |
| 独立审核/专业Gate等待队列 | 规则/合同/风险要求真实独立Reviewer或专业Gate，当前回执缺失 | 以硬性等待/阻断展示；Owner/Agent不得伪造通过 |
| 异常与风险处理队列 | 执行失败/超时/未知、版本/对象不一致、权利/来源/依赖不明、权限异常、质检过期、冲突或重大风险 | Agent诊断和准备材料；Owner处置；需要时转独立主体 |

可选治理协作者是任务责任分派方式，不是第五类队列；协作者缺席时应按事项政策指定替代责任人或保持HOLD，不得一概由Owner接管，也不得形成无授权自动通过。

审批链去重后仍须保留独立审核/专业Gate等待队列；任何不可合并节点缺少有效责任主体或资格时，必须以硬性等待/阻断展示，不得因同一账户在普通审批链中重复出现而清空等待队列。

### 9.3 七条核心治理路径

1. Studio提交精确WorkRevision → 冻结SubmissionSnapshot → 机器前置检查 → 适用Reviewer审核/专业Gate → 获授权Operator发布 → 精确PublishedPointer进入WATCH；仅在有效政策明确保留Owner责任时增加Owner责任确认。
2. Reviewer要求修改/拒绝 → 记录精确修订和理由 → Studio创建新WorkRevision → 新SubmissionSnapshot → 重新质检/复审；旧修订和决定不覆盖。
3. Asset/AssetRevision提交治理 → 机器结构/来源/权利/依赖预检 → 资产人工审核/存档决定 → 专业Gate独立核资格 → 形成可用范围；资产审核不等于专业Gate。
4. AssetRevision/权利/来源/资格变化 → 解析引用关系 → ImpactAssessment → 形成受影响作品复核任务 → 人工判断修订/复审/限制/撤回；依赖不完整时标未知，不把无回链解释为无影响。
5. 用户/项目权限与资格请求按类型分流：ProductLevel由平台政策指定Approver处理；ProjectMembership由Owner或有效membership.approve Grant持有人处理；ManagementRole/GovernanceGrant由Owner或有效GrantIssuer处理；Reviewer/Gate Credential由对应专业政策指定Issuer处理。机器校验条件/范围/期限，Agent解释与路由；正式决定和记录写入回读后生效，缺少审批主体时PENDING_AUTHORITY/HOLD。不得以ProductLevel替代Membership、Grant或Credential。
6. 授权/资格变更与审计：授予、续期、缩小、暂停、撤销、到期均按原授权主体/明确委托边界办理；每次记录requester、grantor/issuer、approver、executor、accountable human、对象/范围、动作、用途、期限、理由/证据、政策版本和结果；撤权后服务端即时重验并使旧Session/队列缓存失效。
7. 从对象/任务/全局审计进入 → 按对象/用户/动作/时间/项目检索 → 读取精确版本和事件 → 展示请求发起者、授权主体、审批主体、实际执行者、最终责任主体及前后状态 → 关联后续任务/发布/撤回/权限变化。

审批链去重后仍须能回查原始链、跳过节点/原因、实际审批节点、AccountRef、GrantRef/版本和policy_version。

### 9.4 对象与责任不变量

- ProductLevel、ProjectMembership/ProjectRole、ManagementRole/GovernanceGrant、ReviewerCredential/GateCredential四类身份/资格并列独立，不相互推导；平台等级不是项目成员资格、管理权限或专业审核资格。
- Principal与Account分离；Membership绑定具体Project；岗位名称不自动授予权限，所有治理动作必须有范围、动作、用途、期限明确且当前有效的Grant。
- Work与WorkRevision分离；审核/发布绑定精确WorkRevision和SubmissionSnapshot。Asset与AssetRevision分离；来源、依赖、权利和UseEvent绑定精确修订。
- ReviewerDecision、OwnerReleaseConfirmation、AssetReviewDecision、Professional Gate Decision是不同决定类型，不得合并；资格认定与具体对象决定也必须分离。
- Creator（包括Owner本人作为Creator）不得审核自己的作品；普通审核/发布是否可兼任依有效政策和利益冲突控制，专业Gate必须独立。
- 每项请求/决定/授权/执行可追溯requester、grantor/issuer、approver、executor/actor、accountable human及authority_ref；Agent/机器不能成为实际授权/人工审批主体。
- 去重审计必须同时可回查原始审批链、被跳过节点及原因、实际审批节点、AccountRef、所用GrantRef/版本和policy_version；只保留去重后的结果而无法还原原始链，视为审计不完整。
- 同一AccountRef只用于识别同一账户；双人控制按政策核验不同PrincipalRef，不能用同一自然人的多个账户制造双人审批。
- Agent CheckRun/Finding是机器结果，不是人工Decision；人工处置追加记录，不覆盖原始Finding。PublishedPointer必须指向精确获准修订；跨域AuditEvent是追加式审计索引，不替代业务真源。

责任边界：Owner是项目归属与最高保留治理权主体，但不是日常管理操作的必然执行人；Owner可授权其他管理岗位。管理人员按有效Grant执行权限，不取得项目所有权。Reviewer审核精确作品修订且不得自审；资产审核是独立责任；专业Gate须由具备资格的真实主体签发。Owner自创作品按Creator规则处理，不因Owner身份自动获得自审资格；OwnerReleaseConfirmation仅在政策明确保留Owner责任时触发，不生成伪造ReviewerDecision。

### 9.5 工程实现真实性与验收

统一GovernanceTask/队列迁移、条件性OwnerReleaseConfirmation服务（仅当有效政策明确保留具体Owner决定时才需要）、AssetReviewDecision、ImpactAssessment、CheckRun/QualityReport聚合、完整Membership/Grant/Invite、跨域AuditEvent和平台健康聚合当前未实现或未证实。当前未发现有效政策明确设置OwnerReleaseConfirmation触发场景；因此该服务当前不属于普通发布必需能力，其未实现本身不构成当前发布链工程缺陷，也不得据此增加默认Owner终签门禁。若未来政策明确新增Owner保留场景，再按该政策补充精确对象、责任、决定和审计要求。原型状态不得冒充生产能力。验收须逐项核对精确WorkRevision、快照、Finding、责任身份、授权依据、权利/Gate、发布指针和审计；版本变化、资格过期、权利未知、Reviewer利益冲突或专业Gate缺失均失败关闭。

本规范前文所列PDW-04正式入口、R3/R4/R5/R6/R7报告仅作来源追溯；八工作区、四队列、六路径、对象和责任规则已内化，无需回读PDW历史材料。


### 9.6 A18身份和产品等级的具名治理路径（施工设计；未运行）

保留八工作区/四队列/七路径。ProductLevel申请在现有用户/平台治理工作区按具名对象呈现：等待政策/Approver→异常与权限阻断（非默认Owner队列）；已具名审批权限的待办才露出审查/批准/拒绝动作。本人申请/条件检查/已决定待生效/实际生效/暂停撤销分别展示；详情链接真实application/decision/current refs及policy、审批人/原因/版本、期限，不能把creator标签表示成角色授权。已指定的平台Approver仅对有效范围操作；项目Owner与GrantIssuer的Membership/岗位任命及专业证书流程分别维持原路径。同一账户多岗位只按SECURITY §14.4.1逐请求授权，不强制另开工作面或新增通用审批对象。身份控制区仍展示本人Grant申请/活跃/暂停/撤回状态、用途/范围/期限/来源和遮蔽正文的最小事件。个人数据主体本人确认，不因Admin操作角色替代同意。UI显示待审、不明/失败、已生效与回读不一致状态；按钮显隐不代替服务端鉴权。

关联API_TOOL §10.2.1/10.5.2及SECURITY §12.1.1/12.2.1/14.4.1，物理PERSISTENCE §6.1.1；现有队列只投影权威决定，不另写审批结果。验收：普通member、不同项目及同账号多岗位各自范围，审批主体缺失不自动Owner、跨对象拒绝、申请后未批准不能Creator、真源失败不显示批准、重试同一回执、撤权后刷新与链接访问拒绝；受控Viewer只见许可摘要。GL013实际策略缺失、PersonalGrant激活的Owner签认和消费方完整验收仍HOLD，工程及生产验证未运行。
