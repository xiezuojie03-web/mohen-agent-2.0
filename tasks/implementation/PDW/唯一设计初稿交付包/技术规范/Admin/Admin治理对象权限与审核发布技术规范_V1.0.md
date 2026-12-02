# Admin治理对象、权限与审核发布技术规范

版本：V1.0  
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
