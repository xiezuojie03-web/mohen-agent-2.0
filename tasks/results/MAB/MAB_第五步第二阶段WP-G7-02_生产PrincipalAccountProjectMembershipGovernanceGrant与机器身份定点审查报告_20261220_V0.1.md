# 墨痕2.0｜MAB第五步第二阶段 WP-G7-02｜生产Principal/Account/ProjectMembership/GovernanceGrant与机器身份定点审查报告

版本：V0.2｜更新：2026-12-21（仅定点纠正308策略边界与B3版本继承）
起始main HEAD：bcda539776bd8ff05366308ea6519d490a8abaea
能力引用：GL-014、ADM-018、ADM-021、ADM-030、XWK-014、XWK-016；XWK-014仅核平台Principal/Role底座，G6负责Personal消费者端重验。

## 1. 准出结论

**WP-G7-02：READY_WITH_LIMITATIONS。** 当前架构权威已经明确Owner、管理角色/岗位、内容使用者、用户等级、Reviewer/Gate凭证及机器/Agent身份的分离；本包没有重新讨论或重写身份架构，而是以现行合同审查当前main代码与生产身份数据。发现当前生产数据和权限代码仍大量依赖旧`public.users.roles[]`，Principal映射不完整，ProjectMembership/GovernanceGrant无生产记录，且Operator仍存在跨Owner通用访问旁路。Gate Reviewer与机器Service Credential虽有真实记录，但账户到Principal映射不完整，部分有效期状态与active标志不一致。

本包确认的平台级身份架构合同可用于解释生产差异，但**不等于六项能力已完成能力级B3设计审查，也不构成工程整改准入**。308项策略表中GL-014、ADM-018、ADM-021、ADM-030、XWK-014、XWK-016仍全部为第6类“生产证据HOLD”；原步骤1.4记录均未准入A/B/C工程整改。G7-02在这些能力上的代码/数据发现只作为生产事实和技术差异证据保留，不改变七类主分类、不新增工程任务、不授权生产动作。六项能力逐项边界见§4.1。本包不修改代码、Schema、Migration、RLS、GRANT或生产数据。

## 2. 现行权威设计依据

- `specs/SECURITY_ACCESS_CONTRACT.md` §12、§14.1—§14.5：Owner是项目所有权/最高治理权，不是日常管理岗位；ManagementRole/Position是管理岗位标签，实际权限必须来自可追溯GovernanceGrant；ContentUser/Creator是内容活动身份；ProductLevel独立；ReviewerCredential与GateCredential独立；Machine/Agent身份独立，不得冒充人类审批者。
- B3当前唯一版本V1.69（Blob SHA `d9ce91293b164bcd2b0a9fe0068c3b0a0d65baa9`）§1.2、§2.3、§5.2、§11.6.4—§11.6.6：Account/Principal、Owner、管理授权、ProjectMembership、Gate/Reviewer与机器身份边界。相关身份治理修订V1.43、V1.45、V1.46已包含在V1.66之前；V1.67—V1.69后续增量分别属于Storage/备份、Cloud Control/Runtime及部署源包，不推翻本包已核验的Account/Principal/Owner/Grant事实。V1.68新增Cloud Control机器身份属于WP-G7-05控制面核验边界，本包不宣称已验证该运行连接身份。
- `tasks/results/MAB/MAB_第五步第二阶段平台Owner管理角色内容使用者统一治理专项报告_20261220_V1.0.md`（正文V1.1）：Owner/管理角色/岗位/内容使用者/用户等级/机器Agent职责已统一。
- 308项策略表V0.2与第四步权限安全能力映射V1.0：GL-014、ADM-018、ADM-021、ADM-030、XWK-014、XWK-016均为既有能力，不新增Mapping或能力ID。

## 3. 当前生产身份数据（仅聚合，不读取账户隐私字段）

### 3.1 Account与Principal

- `public.users`：11个账户记录，其中5 active、6 disabled。
- `identity.principals`：4个Principal；`identity.principal_accounts`：4条VERIFIED主账户链接。
- 当前11个Account中只有4个已建立Verified Principal映射；其余7个没有在该表中找到Verified映射。
- `studio.projects`：35个Project，35个均有owner_user_id；其中31个Owner Account能映射到Verified Principal，4个Owner Account未映射。
- Owner以`studio.projects.owner_user_id`表达，不是`project_memberships`中的管理角色。这一结构符合“Owner不等于管理岗位”的现行设计方向，但4个Owner缺少Principal映射，不能完成统一身份授权判定。

### 3.2 ProjectMembership与GovernanceGrant

- `identity.project_memberships`：0行。
- `identity.governance_grants`：0行。
- `identity.access_requests`、`identity.access_events`、`identity.invites`：均0行。
- `admin-access-governance.ts`已有Grant/Membership/Request/Invite读取与部分撤销/审批函数，但没有独立的Grant签发/ProjectMembership创建函数；当前生产表也没有有效记录。
- 因此目前没有生产证据证明Owner可通过正式Grant授予管理岗位权限，也没有Project成员身份和授权审计链可供验证。不能把`public.users.roles[]`当作GovernanceGrant。

### 3.3 旧角色数组与多角色

当前`public.users.roles[]`仍包含member、creator、operator、reviewer等旧角色标签。聚合结果：
- 5个active账户中，2个账户同时含member/creator/operator/reviewer，2个仅member，1个仅reviewer。
- 6个disabled账户均为member。
- 当前没有独立的per-request active_role字段或RoleContext记录。

`apps/web/lib/auth.ts`的SessionPayload携带`uid`与角色数组`r[]`；`hasRole/isOperatorSession/isReviewerSession`直接按数组中是否包含标签判定。一个账户含多个标签时，代码不要求本次请求显式选择并验证ActiveRole，也没有把ManagementRole与ReviewerCredential分离。

### 3.4 Owner/Operator资源访问旁路

`apps/web/lib/ownership.ts`的`canAccess`采用`owner === uid || isOperator`；`apps/web/lib/guard.ts`的`guardRoute`将`isOperatorSession`传入该判断。结果是只要Session角色数组含operator，即可跨Owner访问被该函数保护的资源，而不是按具体资源、动作、用途、期限与范围检查GovernanceGrant。

这与现行SECURITY_ACCESS_CONTRACT §12/§14“Operator必须具备明确、有限、可审计Grant，默认DENY”的要求不一致；代码注释也已写明不得用Operator默认旁路，但实际`canAccess`仍保留该旁路。此项为已证实工程差异，不因Grant表当前为空而消失。

### 3.5 Reviewer/Gate与机器身份

- `control.gate_reviewer_bindings`：56行，当前active=true均为56行；其中13行valid_until已过期，只有43行仍在有效时间窗内。共2个Reviewer Account，其中仅1个映射到Verified Principal。
- `control.gate_service_credentials`：14行，6行已撤销、8行未撤销；8行未撤销中7行在当前有效时间窗内、1行已过期但尚未撤销。关联2个Account标识，其中仅1个映射到Verified Principal。
- 上述Gate Reviewer Binding与Gate Service Credential是凭证/机器服务身份，不是ManagementRole，也不是`identity.governance_grants`。本次未读取token_hash、密钥、个人姓名或邮箱。
- 当前未发现独立通用ReviewerCredential表；`public.users.roles[]`中的reviewer标签不能替代按Gate/用途/范围/有效期绑定的Reviewer/Gate凭证。
- DB角色图中：mohen_app_runtime为NOLOGIN/NOBYPASSRLS；mohen_m5_worker_login为LOGIN/NOINHERIT并属于app_runtime；mohen_m5_producer_login为LOGIN；mohen_gate_signer_m5_machine为LOGIN/NOBYPASSRLS；mohen_d01_attestor_login属于gate_signer_m5_machine；mohen_gate_authority为NOLOGIN，当前成员关系中仅见postgres。当前pg_stat_activity快照未观察到mohen_*应用/机器登录会话；实际Vercel运行身份由WP-G7-05继续核验。

### 3.6 ProductLevel与Agent边界

当前`public.users`及identity表中未发现ProductLevel字段/表/生产等级记录。用户等级不能从member/creator/operator/reviewer标签推导。Machine/Agent的DB角色与Gate Service Credential应保持独立，不能被计为人类管理角色或Owner审批资格。

## 4. 六项能力逐项判断

**下表是G7-02生产事实与技术差异观察，不是308项七类主分类、能力级B3审查结论或工程整改准入。** 对应能力的正式分类及步骤1.4处置，以308项策略总表V0.2和原准入记录为准。

| 能力ID | 结论 | 主要差异 |
|---|---|---|
| GL-014 | PARTIAL / HOLD | Account→Principal仅4/11；Owner映射31/35；Session仍携带旧角色数组 |
| ADM-018 | NOT_IMPLEMENTED_WITH_LEGACY_BYPASS | GovernanceGrant 0行；Operator通用访问旁路仍存在 |
| ADM-021 | NOT_IMPLEMENTED | Membership/Grant无生产记录；签发服务缺口；旧角色数组仍承担授权 |
| ADM-030 | PARTIAL / HOLD | 同账户多角色已存在，但没有请求级ActiveRole/授权隔离 |
| XWK-014 | PARTIAL / HOLD | G6 Personal消费端设计已完成；平台身份/Grant/跨面复核基础记录缺失 |
| XWK-016 | NOT_IMPLEMENTED_WITH_LEGACY_BYPASS | 多角色数组按any-of授权，缺少按请求激活/验证的角色上下文 |

### 4.1 与308项策略表及步骤1.4准入的最终对齐

| 能力ID | 308项最终主分类 | 步骤1.4准入状态 | 本次G7-02发现的效力 |
|---|---|---|---|
| GL-014 | 第6类：生产证据HOLD | `HOLD_PRODUCTION_EVIDENCE_ONLY_KEEP_CLASS_6_NO_PRODUCTION_ACTION` | 仅作为生产身份/Account/Principal/Session证据；不转为设计补充或工程缺陷 |
| ADM-018 | 第6类：生产证据HOLD | `KEEP_PRODUCTION_EVIDENCE_HOLD_NO_NEW_TASK` | 保留Operator旁路等生产事实；不新增A/B/C工程任务 |
| ADM-021 | 第6类：生产证据HOLD | `KEEP_PRODUCTION_EVIDENCE_HOLD_NO_NEW_TASK` | 保留Membership/Grant与旧角色数组事实；不新增A/B/C工程任务 |
| ADM-030 | 第6类：生产证据HOLD | `KEEP_PRODUCTION_EVIDENCE_HOLD_NO_NEW_TASK` | 保留多角色/ActiveRole证据缺口；不新增A/B/C工程任务 |
| XWK-014 | 第6类：生产证据HOLD | `HOLD_PRODUCTION_EVIDENCE_NOT_VERIFIED` | G7仅核平台Principal/Role底座；G6仍负责Personal消费者端；不准入A/B/C整改 |
| XWK-016 | 第6类：生产证据HOLD | `HOLD_PRODUCTION_EVIDENCE_ONLY_NO_A_B_C_ADMISSION_KEEP_CLASS_6` | 保留多角色授权/撤销链未证实；不准入A/B/C整改 |

上述六项的`current_professional_design_basis`、`current_B3_stable_clause_id`及`current_B3_current_version`在策略表中仍为空，`design_coverage_and_gap`仍为“未完成能力级B3审查”。B3 V1.69的通用身份架构条款是平台级约束，不得回填成这六项已完成的能力级B3审查，也不得据此把第6类转为第5类。

## 5. 技术观察、潜在方向与当前不准入边界

### KEEP
- Owner继续由Project所有权字段表达，不把Owner改造成日常管理岗位。
- `identity.principals`与`principal_accounts`作为Account→Principal映射底座。
- `identity.project_memberships`与`identity.governance_grants`作为项目成员与实际管理授权的数据模型。
- `control.gate_reviewer_bindings`与`control.gate_service_credentials`分别表达Gate Reviewer凭证和机器服务凭证；不得与管理Grant混同。
- `producer-identity.mjs`的数据库实际连接身份检查模式；运行会话证据由WP-G7-05核验。

### ADAPT（技术方向记录，不构成当前准入）

以下内容保留为平台级技术差异和未来可能需要核验的方向；不形成当前A/B/C整改任务。只有未来出现新的原始生产证据、策略表正式调整并取得相应阶段授权后，才可重新判断其工程处置。- 所有敏感请求先从可信Session/Account解析Verified Principal；无映射、映射冲突或账户禁用时默认拒绝，不回退到Account ID作为Principal。
- 逐步停止用`public.users.roles[]`直接授予Operator/Reviewer通用权限；管理行为必须按Grant的资源、动作、用途、范围、有效期、签发者、撤销状态逐次判定。
- 将Operator跨Owner旁路替换为明确Grant校验；Owner本人管理也必须使用Owner可授予的明确管理权限，不因Owner身份自动获得所有日常管理岗位。
- 补齐ProjectMembership/GovernanceGrant签发、审批、撤销、过期、审计和并发版本控制服务；当前模块只有读取/部分撤销，不等于完整治理链。
- 为所有Project Owner建立Verified Principal映射；4个未映射Owner必须有来源证据后再处理，不得猜测回填。
- Gate Reviewer Binding与Gate Service Credential逐项检查Principal映射、Gate/用途/范围、valid_from/valid_until、撤销状态；清理active与有效期不一致记录，不能只看active=true。
- ProductLevel、ReviewerCredential、GateCredential、ManagementRole、ContentUser、Machine/Agent分别建模；不以旧角色数组互相替代。
- 为多角色用户建立每次请求的明确RoleContext/ActiveRole，验证该角色在当前资源、动作和Grant范围内有效；角色切换必须有审计与即时撤权机制。

### ADD（架构约束记录，不形成新增工程任务）
- 不新增平行身份库、第二套Owner体系、直接Mapping或新能力ID；优先补齐现有Principal/Account/Membership/Grant/AccessEvent模型及其调用合同。
- 如现有GovernanceGrant表缺少明确authority_ref、delegation边界或Grant签发证据，先由G7-03对Schema/约束/权限差异形成定点准入，不在本包自行新增字段或Migration。

### 不准入
- Owner自动等同Operator/Admin；Project Owner自动获得所有管理岗位。
- Operator作为跨Owner通用访问旁路。
- Reviewer标签自动等同ReviewerCredential或GateCredential。
- ContentUser/Creator自动拥有管理权；ProductLevel自动转化为管理角色。
- Agent/机器DB角色自动作为人类审批者或Owner。
- 将Account ID直接当Principal ID；将旧角色数组当作Grant；将空Grant表解释为默认授权。
- 未经授权修改用户/Owner/Principal映射、Membership、Grant、ReviewerBinding或ServiceCredential生产数据。

## 6. 专业责任与验收标准

以下责任和验收条件只描述未来在取得独立授权后需要满足的专业边界；不解除六项能力的第6类HOLD，也不授权本阶段采集生产身份数据或实施工程整改。

- Owner：项目所有权与管理Grant签发/委托边界；不替代Reviewer/Gate凭证签发。
- 平台身份专业责任：Account/Principal/Session/ActiveRole/AccountStatus。
- Project专业责任（STC-03）：Project Owner、ProjectMembership、Project范围授权。
- Governance专业责任：GovernanceGrant签发、用途/范围/期限/撤销与审计。
- Gate专业责任：ReviewerBinding/GateCredential及GateQualification；机器Credential另行管理。
- G7：数据库角色、Schema权限、连接身份和生产会话证据。

验收至少要求：
1. 所有active Account与实际Project Owner均有唯一Verified Principal映射；
2. Owner字段与管理岗位/Grant完全分离；
3. Membership/Grant具备签发者、权威依据、资源/动作/用途/范围、有效期、撤销和审计；
4. 旧`roles[]`不再直接作为敏感资源授权依据；
5. Operator无通用跨Owner旁路；正向与反向权限测试均使用真实身份和实际资源；
6. 多角色请求有明确ActiveRole/RoleContext，角色切换和撤权即时生效；
7. ReviewerCredential/GateCredential与ManagementRole分离，所有凭证绑定到Verified Principal并执行有效期/撤销检查；
8. Machine/Agent身份独立，运行数据库角色、实际Session身份与审批主体不可混同；
9. ProductLevel独立建模，不从角色标签推断；
10. 生产验证保留拒绝反例、审计事件和跨工作面回归证据。

## 7. 独立反向复核与结论

反向复核确认：未把Owner当管理角色；未把Project Owner字段误当ProjectMembership；未把Gate Reviewer Binding/Service Credential当GovernanceGrant；未把Reviewer标签当Gate凭证；未把机器DB角色当人类审批者；未把4个Principal映射推广为全体账户已映射；未把31/35 Owner映射推广为所有Project均可用；未把active=true覆盖valid_until；未把角色数组any-of授权描述成ActiveRole；未因Grant表为空而声称系统默认拒绝已经落实（实际Operator旁路仍存在）。

**最终状态：READY_WITH_LIMITATIONS（本包状态不变）。** G7-02生产核验事实与技术差异记录完整；六项能力仍按308项策略表保持第6类生产证据HOLD，当前不准入A/B/C工程整改。平台级身份架构合同可作为后续专业核验的通用约束，但不能替代六项能力级B3审查。Operator旁路、Principal映射、Membership/Grant、ActiveRole及Gate凭证差异作为已取得证据保留；本报告不授权STC施工、生产数据处理或生产权限变更。未来只有在新增证据足以改变能力级判定、策略表经正式更新且取得相应授权后，才重新确定处置路径。

本包未修改代码/API/Schema/Migration/RLS/GRANT/生产身份数据；未读取个人隐私字段、凭证Token或Secret；未创建/撤销任何Grant/ReviewerBinding/ServiceCredential；未部署；未启动第三阶段或STC交接。


## 8. 本次定点纠正记录（2026-12-21）

- 原V0.1第1节“设计依据及整改边界已经明确，可准入后续定点工程整改”容易被误读为六项能力取得A/B/C整改准入；现明确改为“生产事实与技术差异证据”，不改变第6类HOLD。
- 原V0.1第2节B3 V1.66引用更新为当前唯一B3 V1.69，并区分平台级身份架构约束与六项能力级B3审查状态。
- 原V0.1第4节六项技术观察保留，不改写生产数据事实；新增308策略表与步骤1.4准入逐项对齐表。
- 308项策略总表V0.2不修改；六项能力分类、准入字段及生产证据状态均保持原值。
- 本次仅做文档语义纠偏与权威引用同步；未重做G7、未重做308项审计、未启动第三阶段、未修改任何生产系统或工程实现。
