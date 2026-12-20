# 墨痕2.0｜MAB第五步第二阶段 WP-G6-01｜PersonalDataGrant主体/用途/范围/期限/撤权与授权状态可见定点审查报告

版本：V0.1｜日期：2026-12-20（UTC+8）
起始main HEAD：82c93e4a9bc1f211ea309cf0411172142eccac7d
G6范围报告：V0.1（31项能力、7个工作包）
能力分母：PER-001、PER-002、PER-024、GL-015、XWK-014（5项）
原专业责任：STC-04；跨面身份/权限底座与DB/Persistence由G7对应专业责任方负责。
生产边界：只读Schema/权限/聚合数据核验；未创建/撤回Grant，未读取个人内容，未改生产数据或权限。

## 1. 准出结论

**WP-G6-01：READY_WITH_LIMITATIONS。** 已完成设计依据回溯、现有main读取/申请/撤权链核对、生产只读数据与RLS/GRANT核验、KEEP/ADAPT/ADD及不准入、专业责任、验收判据和执行方分离式反向复核。

当前默认DENY得到真实工程保障：生产Grant、Grant事件、purpose/grantee注册表均为0；创建申请会因purpose未注册被拒绝；Grant激活接口保持503/HOLD。没有证据支持任何Agent或服务已经获得Personal数据读取授权。**这属于安全关闭状态，不是生产Grant激活PASS。**

XWK-014跨面身份/Account/Principal/Session/岗位/Grant变更及撤销链仍为生产证据HOLD；本包不制造身份样本或把Project Membership当成PersonalDataGrant。

## 2. 设计依据回溯

- B3 V1.63 §11.7.2（Personal访问/主体）、§11.7.3（PersonalDataGrant对象/状态机/消费重验/审计）、§11.7.6（RLS/GRANT）、§11.7.7.1（Principal）、§11.7.7.3（Grant API）、§11.7.7.5（错误码）、§11.7.8（隐私边界）。
- SECURITY_ACCESS_CONTRACT §12：可信身份、ProjectMembership/ProjectRole、ManagementRole/GovernanceGrant、ReviewerCredential/GateCredential分离；不能由用户等级或普通账户关系推导个人数据授权。
- API_TOOL_CONTRACT §10.1：PersonalProfile/Preference等逻辑个人对象操作；Grant申请不等于生效授权。
- PERSISTENCE_BINDING_CONTRACT §6.1/§6.5：Personal数据域和Preference对象边界；物理Schema/持久化状态需以真实生产证据核验。
- CP-5 V2.1 G6范围：PersonalDataGrant、Owner/Consumer/用途/期限/撤权及跨工作面数据授权，默认DENY。
- 308项策略表V0.2：PER-001分类1；PER-002/PER-024/GL-015分类5；XWK-014分类6。GL-015只准入现有Grant字段只读投影与状态可见差异，不新增API/表/列/Migration/RLS/GRANT，不开放Grant激活。

## 3. 当前main实现逐项审查

### 3.1 身份与主体

- `GET /api/personal/principal`从服务端Session取得Account/Principal，不接受客户端principal_id或owner_user_id；Principal非ACTIVE拒绝Personal域读写。
- `packages/data-access/src/personal-grant-repository.mjs`通过`createAppTransaction`执行用户Session绑定事务；Grant列表与事件读取按当前主体隔离。
- `MyAccessPanel.tsx`调用`/api/personal/access`，处理项目Membership、平台权限申请/邀请；这是Project/Platform Access，不是PersonalDataGrant。不得将其状态作为个人数据授权。

### 3.2 Grant申请、激活、撤权与审计

- `GET /api/personal/grants`只返回本人Grant摘要。
- `POST /api/personal/grants`创建REQUESTED申请，不直接激活；校验granteeType、scopeMode、purposeCode、consentBasis、policyVersion、allowedActions、data_scope及请求期限；拒绝客户端覆盖Owner。
- `createPersonalGrantRepository.createRequest`调用`personal.create_personal_data_grant`；用途或受托方注册表未准入时返回PURPOSE_NOT_ALLOWED。空scope不解释为通配符。
- `POST /api/personal/grants/[grantId]/revoke`调用既有撤权函数；`GET /api/personal/grants/[grantId]/events`只返回事件类型、用途、动作、request_ref、时间和策略版本，不返回被读取内容。
- 当前批准/激活入口仍返回503/GRANT_ACTIVATION_HOLD；没有把REQUESTED提升为ACTIVE的可用路径。
- Live PersonalControl明确写明默认DENY、purpose/grantee注册表尚未签认、申请会被拒绝；读取失败与空列表有区分。LiveGrantRow/展示目前只呈现granteeType、granteeRef、purposeCode、status、allowedActions，未呈现data_scope、consent_basis、issued_at、expires_at、revoked_at、policyVersion、grantVersion、auditRef等现有字段。

### 3.3 隐私边界与状态可见

- PER-002/024要求本人主体、数据用途、范围、允许动作、期限、撤销与审计可解释；不得由ProjectRole、平台角色或Agent推断授权。
- GL-015的准入范围是现有字段的只读投影，且要区分读取失败与成功空列表；不增加聚合授权API，不宣称跨工作面统一授权已经接通。
- Personal Space的Live入口与Demo Control分离；DemoActor不映射真实用户。当前真实Grant列表为空，Live页面展示“当前没有任何授权记录”，而不是用Demo授权填充。

## 4. 生产只读证据

| 对象 | 只读结果 | 解释 |
|---|---:|---|
| identity.principals | 4行 | 仅聚合数量，不读取主体信息 |
| identity.principal_accounts | 4行，全部VERIFIED | 证明当前Account↔Principal映射行存在，不证明跨面角色授权 |
| identity.project_memberships | 0行 | 无可核验项目成员样本 |
| identity.governance_grants | 0行 | 无可核验平台治理授权样本 |
| personal.personal_data_grants | 0行 | 无生产PersonalDataGrant样本 |
| personal.personal_data_grant_events | 0行 | 无生产Grant事件样本 |
| personal.grant_purpose_registry | 0行 | 用途未注册，默认拒绝 |
| personal.grant_grantee_registry | 0行 | 受托方未注册，默认拒绝 |
| personal.typed_ref_registry | 1种启用source_type | 仅work_revision；revision_required=true；用于saves/collections/notes |

identity与personal共19张表均启用RLS、每表有1条Policy；本次未发现anon/authenticated对两个Schema的USAGE或直接表GRANT。mohen_app_runtime对Grant及GrantEvent表仅有SELECT权限，未见直接INSERT/UPDATE/DELETE授权。RLS启用不等于Policy语义已完整验证；运行身份和函数SECURITY DEFINER边界留给G7核验。

## 5. XWK-014生产证据判断

XWK-014当前分类6，真实生产证据不足。现有Principal/Account映射不能证明项目Membership、岗位、治理Grant、Session变更、授权回执或撤权后跨面拒绝消费。当前project_memberships和governance_grants均为0；本次没有可核验的真实角色变更/撤销样本。

**保持HOLD，不制造样本，不将代码/表/Policy存在视为生产PASS。** 后续只有真实Production身份、Session、角色/Grant、请求、运行结果和终态回执能够精确关联能力ID时才可重新判断。平台身份/多角色底座由G7核验；G6只核验Personal消费者在每次读取时重新校验Owner/Consumer/用途/范围/期限/撤权。

## 6. KEEP / ADAPT / ADD / 不准入

### KEEP
- 现有Principal可信Session映射与拒绝非ACTIVE主体的规则；
- PersonalDataGrant、GrantEvent、purpose/grantee registry及其默认DENY模型；
- REQUESTED不等于ACTIVE；Grant撤权与消费端逐次重验；最小Grant事件审计；
- ProjectMembership/ProjectRole、GovernanceGrant与PersonalDataGrant分离；
- 现有RLS/GRANT现状，不在本包修改。

### ADAPT
- LiveGrant只读投影按既有字段补全data_scope、consent_basis、issued_at、expires_at、revoked_at、policyVersion、grantVersion、auditRef；
- 明确展示请求/待决定/拒绝/有效/撤销/到期状态，成功空列表与读取失败分别呈现；
- 对每个消费端按可信Principal、grantee、purpose、scope、allowedActions、期限、policyVersion和撤权状态重新判断；未知主体/用途/受托方/范围一律拒绝；
- 跨工作面消费要验证真实Membership/Grant/Session变化与撤权后拒绝，不把XWK-014的证据HOLD变成虚构PASS。

### ADD
- 本包不新增Mapping、API、表、列、Migration、Grant聚合服务或第二身份真源。

### 不准入
- Grant申请/激活/撤回的真实生产操作；
- 填充purpose/grantee registry、创建Grant样本或启用Agent/服务读取个人数据；
- 读取、导出或展示个人内容；
- 生产Schema/Migration/RLS/GRANT/Storage/Runtime/部署修改；
- 把MyAccessPanel项目/平台权限当成PersonalDataGrant；
- 把4条Principal映射或0条Membership/Grant解释成跨面权限生产PASS。

## 7. 专业责任、验收标准与依赖

- STC-04：PersonalDataGrant产品行为、Personal Live授权状态可见、消费端逐次授权重验。
- G7 DB/Persistence/Security/Runtime：身份/角色底座、真实DB角色、RLS/GRANT/SECURITY DEFINER及Migration来源核验。
- STC-03/G1：源端业务对象和Knowledge/Studio真源；不得由Personal关系删除源业务知识。
- STC-01/G4、STC-02/G5、STC-05/G3：各自消费端按自身Owner/Revision/rights/qualification约束接入，不由Personal代替其授权真源。

验收至少要求：
1. Owner只能来自可信Session→Account→Principal；非ACTIVE主体拒绝；
2. Grant精确绑定grantee、purpose、data_scope、allowed_actions、consent_basis、policyVersion和期限；
3. 空用途/受托方/范围、未知source_type、错Revision、无Grant或已撤权均默认DENY；
4. REQUESTED不得读取数据；只有独立授权决策和有效签发后才可ACTIVE；
5. 撤权后每个消费者立即重新校验，不能继续使用缓存/旧上下文；
6. Live授权面展示完整既有字段，读取失败不伪装为空列表；
7. Project Membership/治理Grant/PersonalDataGrant分区清晰；
8. 有真实请求、Receipt、数据库前后状态、消费者拒绝和审计链证据；不得用Demo或孤立测试替代生产证据。

## 8. 独立反向复核与结论

反向核验确认：
- 没有把MyAccessPanel的项目权限申请误当成PersonalDataGrant；
- 没有把REQUESTED误当成ACTIVE；
- 没有把空Grant表或purpose/grantee注册表解释为已授权；
- 没有把4条Principal映射扩张为跨面Membership/Role/Grant已通过；
- 没有把RLS启用等同Policy/运行身份/函数安全完整；
- 没有读取个人内容或生成任何生产授权样本；
- 没有把Owner未签认的用途/受托方注册表或默认期限策略擅自补齐。

**最终状态：READY_WITH_LIMITATIONS。** 设计与工程差异已形成可执行的定点依据；Grant激活继续HOLD，待Owner正式确认用途/受托方注册及适用的期限/复审规则后，才允许独立Gate与后续工程流程评估。XWK-014生产证据继续HOLD。没有其他Owner产品方向决策阻断本包依据准出；上述Grant激活边界只阻断实际授权，不阻断其他G6工作包继续。

本包未修改代码/API/Schema/Migration/RLS/GRANT/生产数据/Storage/Runtime/Provider/部署；未执行Grant申请、激活、撤回或Agent读取；未启动第三阶段或STC交接。
