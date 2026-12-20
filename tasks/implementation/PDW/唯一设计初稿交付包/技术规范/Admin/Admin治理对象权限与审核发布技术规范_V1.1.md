# Admin治理对象、权限与审核发布技术规范

版本：V1.3  
文件身份：PDW-04已签收设计成果的工程继承整理件。  
适用范围：Admin治理工作面、治理队列、对象审查、权限授予/撤回、审核发布与审计。

## 1. 产品责任

Admin是平台治理与运营工作面，不是普通内容管理后台。其核心是围绕真实治理对象、任务、责任人、决策和审计记录组织工作。工作面与全局墨痕协同，但不得把墨痕建议当成治理决定。

## 2. 队列与治理任务

治理信息架构包含八个工作区、四类治理队列和六条核心治理路径；精确命名、职责、队列进入/离开条件及路径见本规范第9.1—9.3节。PDW-04最终签收成果仅作来源追溯。

按PDW-04最终信息架构组织治理队列、任务详情、对象上下文、归属与迁移轨迹。队列视图只提供治理任务的发现和处理入口；每项操作必须落到明确对象、版本、操作者、权限和决策记录。不得把队列数量或状态标签当成真实服务端完成凭证。

## 3. 角色与权限分离

- 内容使用者/Creator负责研究、认识、浏览、创作和投稿；内容活动不自动授予管理权限。
- 项目Owner代表项目归属并保留项目级治理权责；Owner可亲自承担管理岗位，也可授权其他管理人员，不必亲自执行每次审核、发布或撤回。
- 管理人员/Operator仅依据Owner授予的有效岗位/Grant，在限定项目、对象、动作和期限内执行账户管理、内容审核、发布、撤回及运营动作；管理身份不转移项目所有权。
- Reviewer对具体作品修订作独立审核决定；作者不得自审；ReviewerDecision不等于独立专业Gate签发。
- 专业Gate必须由合同要求的独立权限主体执行；UI隐藏按钮不能替代服务端授权。

## 4. 关键治理对象与决策边界

PDW-04最终成果要求区分并精确关联治理任务、WorkRevision/SubmissionSnapshot/AssetRevision、ReviewerDecision、Owner Release Confirmation、Grant/Invite/撤权记录、质量检查/报告及审计事件。每项决策应指向明确对象修订，保留发起主体、决策主体、时间、理由、结果和后续动作。对象的最终Schema、状态机、接口和唯一真源以专业合同为准，本整理件不新增字段。

## 5. 审核、发布与撤回流程

审核通过不等于发布；Owner Release Confirmation与ReviewerDecision分离；专业Gate与普通Reviewer分离。发布前必须核对精确修订、必要质量/权利/资格条件和正式发布指针；撤回/下架应针对精确修订或发布指针，失败关闭并保留审计。授权授予、邀请、角色变更和撤权属于高风险动作，必须明确对象范围、有效期、确认与审计。

## 6. 四类治理责任与人机分工

治理处理必须区分Agent可自动预检/整理的事项、Owner必须裁决的事项、独立专业角色必须签发的事项和风险例外/阻断事项。Agent不得自我授予权限、替代Owner裁决或代替独立专业Gate。队列/自动化建议不能突破治理合同。

## 7. 未实现与未验证边界

PDW-04正式关闭不代表统一GovernanceTask、Owner Release Confirmation正式服务、AssetReviewDecision、ImpactAssessment、CheckRun/QualityReport、完整Membership/Grant/Invite、跨域AuditEvent、全局墨痕生产Host及平台健康监控均已实现。真实浏览器按签收报告为NOT_TESTED；工程差距须按阶段B/C和Owner授权处理。

## 8. 权威来源

- PDW-04正式入口：`tasks/implementation/PDW/PDW-04_Admin完整治理工作面设计正式入口_V0.1.md`，Blob `841610e20373b23a7762ec84bdbd3e26e6ea4a0e`，重点§3.1、§15—§21。
- PDW-04 R7最终交付自检：`tasks/implementation/PDW/PDW-04_R7五层交付自检与正式收口报告_V0.1.md`，Blob `e33d7ae71d9a94905205ac198fc492fff2431511`。
- PDW-04专项HTML R5：`tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-04_Admin_R5_V0.1.html`，Blob `1479f99adb2ef4eb880804d30a13a026b1b309c5`（仅专项历史溯源）。
- 适用专业合同：`specs/SECURITY_ACCESS_CONTRACT.md`、`specs/API_TOOL_CONTRACT.md`、`specs/KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT.md`。

## 9. 独立工程衔接补充（V1.1）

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
| Agent自动处理队列 | 有明确规则、对象范围和有效授权，机器可可靠执行 | Agent自动处理并留痕；异常或需判断时升级 |
| Owner待决策队列 | 机器已准备材料，存在必须由Owner承担的人类判断/授权/责任确认 | Owner处理并记录理由；可退回补证/暂缓 |
| 独立审核/专业Gate等待队列 | 规则/合同/风险要求真实独立Reviewer或专业Gate，当前回执缺失 | 以硬性等待/阻断展示；Owner/Agent不得伪造通过 |
| 异常与风险处理队列 | 执行失败/超时/未知、版本/对象不一致、权利/来源/依赖不明、权限异常、质检过期、冲突或重大风险 | Agent诊断和准备材料；Owner处置；需要时转独立主体 |

可选治理协作者是任务责任分派方式，不是第五类队列；协作者缺席时普通人类任务由Owner接管，不形成死锁。

### 9.3 六条核心治理路径

1. Studio提交精确WorkRevision → 冻结SubmissionSnapshot → 机器前置检查 → 适用Reviewer审核/专业Gate → 获授权Operator发布 → 精确PublishedPointer进入WATCH；仅在有效政策明确保留Owner责任时增加Owner责任确认。
2. Reviewer要求修改/拒绝 → 记录精确修订和理由 → Studio创建新WorkRevision → 新SubmissionSnapshot → 重新质检/复审；旧修订和决定不覆盖。
3. Asset/AssetRevision提交治理 → 机器结构/来源/权利/依赖预检 → 资产人工审核/存档决定 → 专业Gate独立核资格 → 形成可用范围；资产审核不等于专业Gate。
4. AssetRevision/权利/来源/资格变化 → 解析引用关系 → ImpactAssessment → 形成受影响作品复核任务 → 人工判断修订/复审/限制/撤回；依赖不完整时标未知，不把无回链解释为无影响。
5. 用户/项目权限请求 → 核验主体/账号/项目/动作/用途/期限 → Owner授权或拒绝 → 更新Membership/Grant/Session及审计 → 到期/撤销时使权限失效；不得以User Level替代Grant或Membership。
6. 从对象/任务/全局审计进入 → 按对象/用户/动作/时间/项目检索 → 读取精确版本和事件 → 展示执行主体、授权依据、决定、前后状态 → 关联后续任务/发布/撤回/权限变化。

### 9.4 对象与责任不变量

- Principal与Account分离；User Level、Project Membership、Governance Grant三者独立。
- Work与WorkRevision分离；审核/发布绑定精确WorkRevision和SubmissionSnapshot。
- Asset与AssetRevision分离；来源、依赖、权利和UseEvent绑定精确修订。
- ReviewerDecision、Owner Release Confirmation、AssetReviewDecision、Professional Gate Decision是不同决定类型，不得合并。
- Agent CheckRun/Finding是机器结果，不是人工Decision；人工处置追加记录，不覆盖原始Finding。
- PublishedPointer必须指向精确获准修订；跨域AuditEvent是追加式审计索引，不替代业务真源。

责任边界：Owner是项目归属与最高保留治理权主体，但不是日常管理操作的必然执行人；Owner可授权其他管理岗位。管理人员按有效Grant执行权限，不取得项目所有权。Reviewer审核精确作品修订且不得自审；资产审核是独立责任；专业Gate须由具备资格的真实主体签发。Owner自创作品按Creator规则处理，不因Owner身份自动获得自审资格；如适用政策明确保留Owner责任确认，应记录为OwnerReleaseConfirmation，不生成伪造ReviewerDecision。

### 9.5 工程实现真实性与验收

统一GovernanceTask/队列迁移、Owner Release Confirmation服务、AssetReviewDecision、ImpactAssessment、CheckRun/QualityReport聚合、完整Membership/Grant/Invite、跨域AuditEvent和平台健康聚合当前未实现或未证实。原型状态不得冒充生产能力。验收须逐项核对精确WorkRevision、快照、Finding、责任身份、授权依据、权利/Gate、发布指针和审计；版本变化、资格过期、权利未知、Reviewer利益冲突或专业Gate缺失均失败关闭。

本规范前文所列PDW-04正式入口、R3/R4/R5/R6/R7报告仅作来源追溯；八工作区、四队列、六路径、对象和责任规则已内化，无需回读PDW历史材料。


## 10. 项目Owner、管理岗位与内容使用者统一治理（现行补充）

本节承接MHKA-00 §2.1、MHKA-02 §15.4、SECURITY_ACCESS_CONTRACT §14及Owner 2026-12-16岗位—权责—账户正式决策；与本规范旧版中“Owner唯一最高治理身份并直接承担人类治理判断”的宽泛表述不一致处，以本节及现行MHKA/SECURITY合同为准。

1. Owner是项目归属身份及最高保留治理权，不是日常业务操作岗位。Owner可兼任管理岗位，也可授权他人承担管理工作；管理人员不取得项目所有权。
2. Owner保留项目所有权转移、管理Grant授予/调整/收回、转授权边界设置及项目级保留决策。管理人员只能在有效Grant范围内管理账户、成员、内容审核、发布、撤回、运营、项目配置和审计。
3. 内容使用者/Creator与管理岗位分离。创作不自动取得管理权；管理人员仍享有普通内容使用者权益；Owner参与创作也按Creator规则执行。
4. 审核、发布、撤回分别授权。普通内容允许同一管理人员兼任审核与发布；作者自审、高风险、利益冲突及专业Gate等必要独立控制除外。Owner不必亲自逐项审核/发布/撤回。
5. OwnerReleaseConfirmation仅在有效产品政策明确保留Owner责任的事项中触发，不是所有作品发布的普遍默认门禁。ADM-004独立记录缺失仍是工程事实；具体适用范围和结果语义不得由技术执行方擅自推定。
6. 授权、决策、发布和撤回记录真实Actor、授权来源、精确对象/修订、动作、理由/证据、时间、策略版本、结果和后续动作。撤权后重新鉴权，旧会话和队列投影不构成授权。

本规范不表示相应Grant模型、UI/API、RLS/GRANT或生产审计已完成实现。

### 10.1 四类身份/资格及其审批归属

| 对象 | 范围 | 审批主体 | 正式记录/生效条件 |
|---|---|---|---|
| ProductLevel | 平台账户级reader/explorer/creator能力上限 | 平台政策指定ProductLevel Approver；明示规则可机器批准 | ProductLevelDecision写入并回读，账户仍ACTIVE |
| ProjectMembership/ProjectRole | 具体Project成员关系 | Project Owner或有效membership.approve Grant持有人；邀请须用户接受 | Membership/邀请/接受/审批事件，状态ACTIVE |
| ManagementRole/GovernanceGrant | 项目/对象/动作/用途/期限 | Project Owner或Owner明确授权且不超上限的GrantIssuer | RoleAssignment与独立GovernanceGrant写入并回读 |
| ReviewerCredential | 作品类型/审核范围 | 对应政策指定ReviewerCredentialIssuer | 资格决定、范围、期限、签发者及状态记录 |
| GateCredential | 指定Gate/对象/专业范围/用途 | 对应Gate政策指定GateCredentialIssuer | 独立资格记录；具体GateDecision另行签发 |

平台ProductLevel Approver不得从项目Owner或Operator身份推导。未指定平台审批主体时保持PENDING_AUTHORITY/HOLD。Reviewer/Gate资格Issuer由专业政策指定，Owner、Operator、Agent不得仅凭其他身份代签。

### 10.2 四条身份申请与变更路径

1. ProductLevel：本人申请目标等级（不要求逐级晋升）→机器检查账户和政策条件→Agent解释、补齐材料并路由→平台ProductLevel Approver或明示自动规则决定→ProductLevelDecision→回读生效；降级/暂停/撤销按平台政策处理。
2. Membership：Owner/有效成员管理者发邀请并由用户接受，或本人申请加入→机器核验主体/Project/邀请/期限→Agent整理并路由→Owner或有效membership.approve持有人决定→Membership/ProjectRole回读生效；本人退出，Owner/有效授权者可暂停、移除或撤销。
3. ManagementRole/Grant：Owner设置岗位并拟定最小Grant→机器检查授权链、范围、动作、用途、期限、成员依赖和冲突→Agent解释并提交→Owner或有效GrantIssuer在委托上限内决定→RoleAssignment+GovernanceGrant回读生效；转授权仅在原Grant明确允许且不扩大边界时可行。
4. Reviewer/Gate资格：申请人提交能力/独立性证据→机器校验材料、政策版本、范围和冲突→Agent汇总路由→对应CredentialIssuer作专业认定→独立Credential回读生效；暂停、缩小、撤销和到期由指定资格治理主体处理。未指定Issuer或证据不足时HOLD。

### 10.3 机器、Agent与有权人员责任

- 机器：身份/账户校验、条件规则检查、权限范围/对象/动作/用途/期限验证、Grant/Credential撤销状态检查、内容格式/完整性/来源/证据前置检查、规则化风险识别、审计留痕及执行已批准动作；越权、过期、冲突、证据不足时拒绝或阻断。机器校验不等于治理决定。
- Agent：理解意图、选择路径、解释条件、整理证据、提示缺失/冲突、路由待决事项、根据决定发起后续流程、解释结果和协助追溯。Agent不自授权限、不代签决定；代发起必须保留真实Principal、意图、授权来源和动作。
- 有权人员：平台ProductLevel Approver处理等级人工申请；Project Owner/有效成员管理者处理Membership；Owner/有效GrantIssuer处理管理授权；ReviewerCredentialIssuer/GateCredentialIssuer处理资格认定；独立Reviewer/专业Gate承担具体专业判断；有效Grant持有人执行发布/撤回。Owner只处理保留事项，不是所有申请默认终签人。

### 10.4 Admin展示与阻断规则

Admin分别呈现申请人、审批主体、授权主体、执行Actor、对象/修订、Grant/Credential/Membership引用、范围、动作、用途、期限、状态、理由、政策版本及审计链。申请中不显示为已授权；批准但正式记录未写入回读不显示生效；Agent已提交不显示已批准；机器Finding不显示为人工Decision。审批主体缺失、授权链断裂、利益冲突、状态未知或审计失败时显示PENDING_AUTHORITY/HOLD并失败关闭。撤权/到期后必须服务端重验，不得依赖旧队列、Session或前端缓存。