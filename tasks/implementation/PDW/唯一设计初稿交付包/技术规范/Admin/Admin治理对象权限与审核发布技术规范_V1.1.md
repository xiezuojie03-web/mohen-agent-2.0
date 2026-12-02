# Admin治理对象、权限与审核发布技术规范

版本：V1.1  
文件身份：PDW-04已签收设计成果的工程继承整理件。  
适用范围：Admin治理工作面、治理队列、对象审查、权限授予/撤回、审核发布与审计。

## 1. 产品责任

Admin是平台治理与运营工作面，不是普通内容管理后台。其核心是围绕真实治理对象、任务、责任人、决策和审计记录组织工作。工作面与全局墨痕协同，但不得把墨痕建议当成治理决定。

## 2. 队列与治理任务

PDW-04签收的治理信息架构包含八个工作区、四类治理队列和六条核心治理路径。队列用于区分Agent自动预检/处理、Owner决策、独立专业角色等待及风险例外；各工作区、队列与路径的精确命名和转换关系以PDW-04最终签收成果为准。

按PDW-04最终信息架构组织治理队列、任务详情、对象上下文、归属与迁移轨迹。队列视图只提供治理任务的发现和处理入口；每项操作必须落到明确对象、版本、操作者、权限和决策记录。不得把队列数量或状态标签当成真实服务端完成凭证。

## 3. 角色与权限分离

- Creator负责创作/投稿，不因创作身份获得Reviewer或Operator权限。
- Reviewer对具体作品修订作通过/拒绝决定；此决定不等于独立专业Gate签发。
- Operator负责运营队列、发布/下架、账号状态和授权范围内的运营动作；不得代签独立Reviewer或专业Gate。
- Owner保留平台治理裁决及明确的Owner Release Confirmation职责。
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

1. Studio提交精确WorkRevision → 冻结SubmissionSnapshot → 机器前置检查 → Reviewer审核（适用时）/Owner自创作品发布责任确认 → Operator在前置满足后发布 → 精确PublishedPointer进入WATCH。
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

责任边界：Owner是唯一最高治理身份并直接承担人类治理判断；Agent是受控协作者，不是Reviewer/Gate或最终人类责任主体；Reviewer审核精确作品修订且不得自审；资产审核是独立责任；专业Gate须由具备资格的真实主体签发。Owner可处理其有权完成的普通治理工作，但不能绕过硬性独立审核、专业Gate、权利或法定限制。Owner自创作品使用独立Owner Release Confirmation路径，不生成伪造ReviewerDecision。

### 9.5 工程实现真实性与验收

统一GovernanceTask/队列迁移、Owner Release Confirmation服务、AssetReviewDecision、ImpactAssessment、CheckRun/QualityReport聚合、完整Membership/Grant/Invite、跨域AuditEvent和平台健康聚合当前未实现或未证实。原型状态不得冒充生产能力。验收须逐项核对精确WorkRevision、快照、Finding、责任身份、授权依据、权利/Gate、发布指针和审计；版本变化、资格过期、权利未知、Reviewer利益冲突或专业Gate缺失均失败关闭。

本规范前文所列PDW-04正式入口、R3/R4/R5/R6/R7报告仅作来源追溯；八工作区、四队列、六路径、对象和责任规则已内化，无需回读PDW历史材料。
