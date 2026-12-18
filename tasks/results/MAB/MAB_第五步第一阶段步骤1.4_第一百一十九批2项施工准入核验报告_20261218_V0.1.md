# MAB第五步第一阶段步骤1.4｜第一百一十九批 PER-021、PER-024 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`5d5fb4f6af813bd64cac33bb11c0083d40c778c8`
- 执行依据：PLAN V4.84 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：PER-021｜个人资料与控制；PER-024｜个人隐私边界
- 步骤1.4计数：129/308 → 131/308
- 策略总表原始行序下一项：PER-008｜恢复体验

## 1. 本批结论

| 能力 | 独立结论 | 准入边界 |
|---|---|---|
| PER-021 个人资料与控制 | `ADMIT_B_LIMITED_PROFILE_FIELDS_REUSE_PER005_PER024_STC04` | 仅实现PDW-05 R3已明确的展示名称display_name与个人简介bio；身份真源不复制，兴趣偏好复用PER-005，隐私/授权控制复用PER-024。 |
| PER-024 个人隐私边界 | `ADMIT_B_FE_ONLY_REUSE_EXISTING_GRANT_PRIVACY_SERVICES_STC04` | 只补齐PersonalDataGrant透明度Live面板，复用既有Grant GET/events/revoke和RLS；不新增授权语义、数据表或审批服务。 |

两项共用Personal Space控制区，但职责不混合：PER-021负责用户个人展示资料；PER-024负责个人数据授权透明度。MyAccessPanel中的Project/Platform权限不是PersonalDataGrant，不得混为一谈。

## 2. 权威设计依据

- 第四步II-1批次35项能力级B3设计依据矩阵V1.0，Blob `ac7a7a588f87de50ee4d0dd74717068da0b1c2bc` CSV-row-7/9：PER-021第5类、FE/BE/DATA部分实现；PER-024第5类、FE部分实现而BE/DATA已有，第三步86状态分别为NOT_VERIFIED和PASS。
- Personal Space技术规范V1.1，Blob `715b6381b6eb4c0c55ed24ab32928431156370ad` §5/§8.2—§8.5：A类对象包括Principal/AccountIdentityRef/PersonalProfile/PersonalPreference/PersonalPrivacySetting；认证身份不复制，个人资料/偏好/隐私由个人域维护；个人对象默认私有。
- PDW-05 R3个人空间原型，Blob `a7c3a4b1644ff43cfce17088e11ad345d0521916`：基本资料页明确展示名称与个人简介；邮箱、roles、账户状态和治理权限由身份系统负责，不在个人资料页编辑；兴趣、授权和隐私分别有独立控制区。该原型只作为产品体验/字段范围来源，不作为真实数据或实现证据。
- API_TOOL_CONTRACT，Blob `f21fdd2c134726bda7adfae4b25fd6a183438942` §10.1：PersonalProfile/Preference读写、PersonalDataGrant申请/查询/撤回属于Personal Space逻辑操作；只有确认不存在等价服务时才冻结唯一Route，不按每个按钮机械建接口。
- SECURITY_ACCESS_CONTRACT，Blob `98839d2246689c31f6afcf36870119ff75db1802` §12.2—§12.5：PersonalDataGrant唯一授权语义、默认DENY、主体/受托方/数据范围/用途/动作/期限、撤回后阻断后续读取/推断/外传/缓存复用。
- PERSISTENCE_BINDING_CONTRACT，Blob `ba9b1ef96a94f10086bb63821dce52d900ac598b` §6.1/§6.5：PersonalProfile/Preference/PrivacySetting属于个人域；认证真源不复制；本节只定义逻辑对象到持久化约束，不声明当前物理Schema已经具备字段，必须先核当前Schema/Repository再决定最小物理映射。

## 3. 当前main工程证据

- `apps/web/app/personal/PersonalSpaceWorkbench.tsx`，Blob `c9028c9c460d20bc3581cd1ec7f433fffce2feff` L620-L702：LiveControl只读展示认证账户用户名/邮箱/角色、Principal状态及Grant摘要；没有个人资料编辑表单，也没有统一隐私透明度面板。
- `apps/web/app/personal/MyAccessPanel.tsx`，Blob `e14e15facc32a9fd159fbbc0444045756cb52a1a`：管理项目/平台权限申请、Membership与邀请；不是PersonalProfile或PersonalDataGrant控制面板。
- `apps/web/app/api/personal/principal/route.ts`，Blob `317166220e8a17d2881d8101b204cdb3421602d8`：GET仅从可信Session派生Principal，返回principal_id/status/link_status/row_version等最小身份映射；无profile/preferences读写。
- `apps/web/app/api/personal/grants/route.ts`，Blob `2d57976e3929be70a4979ea8d2e89e18166f2fed`：GET读取本人Grant；POST只创建REQUESTED申请，不直接激活。
- `apps/web/app/api/personal/grants/[grantId]/revoke/route.ts`，Blob `ce5149039899094bb961359a3dad87837288cfbc`：本人撤回须有reason和expected_version，服务端派生Principal。
- `apps/web/app/api/personal/grants/[grantId]/events/route.ts`，Blob `918b2d1901919c5bb01c88fe47925087daf3e8e8`：读取本人Grant事件摘要，不返回被读取内容。
- `apps/web/app/api/personal/grants/[grantId]/approve/route.ts`，Blob `e3fbfec4a90be319dc744ce317c8c6b4bdc903ab`：固定返回503 `GRANT_ACTIVATION_HOLD`；注释明确Owner尚未签认授权粒度与默认期限，不能开放激活。
- 当前main没有独立PersonalProfile/Preference读写Route；现有Principal/Grant服务不能被误称为资料/偏好已实现。

## 4. PER-021｜个人资料与控制

**结论：** `ADMIT_B_LIMITED_PROFILE_FIELDS_REUSE_PER005_PER024_STC04`

1. **唯一准入字段：** PDW-05 R3基本资料页明确的展示名称`display_name`和个人简介`bio`。账户邮箱、roles、账户状态、Principal/Account链接及治理权限继续由Identity/Account真源提供，只读呈现，不复制到个人资料表。
2. **偏好边界：** 兴趣偏好与隐藏主题复用PER-005兴趣服务；个人数据授权/隐私控制复用PER-024。当前设计未定义独立通用Preference或通知偏好字段，本批不新建泛化PersonalPreference表，不擅自添加通知、语言、时区、Agent风格等字段。
3. **API：** 当前无等价PersonalProfile读写Route；按API_TOOL_CONTRACT先复核现有Repository/Schema等价性，再冻结一个Profile读写逻辑Route，不为每个字段创建独立接口。可信Session→Principal派生，客户端不得覆盖Owner。
4. **DATA：** PersonalProfile按Principal Owner隔离，display_name/bio带row_version、时间和审计；先核当前PG/Repository映射，只有不存在等价对象时才提出一个最小个人资料聚合；不复制认证账户真源，不创建独立Preference/Privacy/Grant表。
5. **验收：** 本人读取/修改/刷新回读一致；第二Owner、匿名、伪造Principal/Owner、过期Session拒绝；expected_version冲突和幂等回执符合P-03合同；账号邮箱/角色/状态不可从Profile接口修改。

## 5. PER-024｜个人隐私边界

**结论：** `ADMIT_B_FE_ONLY_REUSE_EXISTING_GRANT_PRIVACY_SERVICES_STC04`

1. 在Personal Space控制区补齐统一隐私透明度面板，显示本人Grant的status、grantee、data_scope、purpose、allowed_actions、expires_at及撤回状态/影响；显示默认私有和未授权时默认DENY。
2. 复用现有`GET /api/personal/grants`、`GET /api/personal/grants/[grantId]/events`、`POST /api/personal/grants/[grantId]/revoke`、Grant Repository和现有RLS；不新增Grant API、表、Policy或审批服务。
3. 明确区分PersonalDataGrant、ProjectMembership、ProjectAccess和平台角色；任何角色/等级/Operator身份均不自动授予读取个人数据的权利。
4. REQUESTED不等于ACTIVE；`approve`端点继续503 GRANT_ACTIVATION_HOLD；面板不得提供或模拟激活授权的按钮。本人可按既有接口撤回自己的Grant。
5. 只展示授权元数据/审计摘要，不展示被读取的个人内容；撤回后显示消费阻断状态和事件时间，不删除必要审计事实。

## 6. 第三步状态继承、限制与下一项

- **PER-021：** 第三步86=NOT_VERIFIED，G229=G_HOLD_RETAINED；不得把当前B线准入当作生产PASS，也不重复搜索或重跑第三步已完成的生产核验。
- **PER-024：** 第三步86=PASS/KEEP_EXISTING_PASS_NO_RETEST；该PASS只对第三步观察到的主体/对象/时间/证据范围成立，不外推为全时段全平台保证。G229仍G_HOLD_RETAINED，不解除。
- 两项均仅准入STC-04本地隔离PG/Live UI范围；不应用生产Migration、不改生产Schema/RLS/GRANT、不访问生产DB/Storage、不执行生产HTTP/Runtime、不部署。
- 不修改Security Access合同、Grant授权语义、默认DENY、RLS/最小GRANT或任何专业Gate。
- 步骤1.4累计131/308；下一项严格按策略总表原始行序为PER-008｜恢复体验。
