# MAB第五步第一阶段步骤1.4｜第六批1项逐项施工准入核验报告

版本：V0.1｜日期：2026-12-17（UTC+8）
执行依据：唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.66 §4.2第一阶段步骤1.4
仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`
本批范围：严格按唯一施工策略总表原始行序，仅核验GL-013｜个人等级与申请（1/308）；本批不合并其他能力。
核验基线HEAD：`ff9e0770c74679c63cc3684e5132957c56a35f8d`

## 1. 核验目标与边界

核验GL-013的ProductLevel设计依据、个人等级与申请的语义边界、Owner审批权责、申请/审核/生效/降级/撤回状态、FE/BE/DATA实现路径、依赖、验收证据、专业复核和专项权限。

本轮只做只读准入核验及必要登记，不开展A/B/C实际施工；不修改B3正文、专业合同、应用代码/API、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据、部署或费用。准入核验不等于设计补充已完成、能力已实现或真实运行通过。

## 2. 前序成果与策略总表原始记录

- 唯一策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，核验前Blob `11cf38ba340436cf699f4571afe5781f051d4421`；GL-013原行分类为第4类“设计依据部分覆盖”，A线设计依据补充。
- GL-013原始缺口：B3定义ProductLevel枚举/身份边界，但缺正式等级申请实体、状态机、资格规则、审核决定/回执及等级历史合同；FE/BE/DATA未实现，E2E无法验证。
- 统一承接矩阵：`tasks/results/MAB/MAB_第二步—第三步—第四步完整承接关系矩阵_20261216_V0.3.csv`，Blob `16fc88c4fc282ce3c9bf72d5bf652626e725fbdf`。本项不需要单独第三步能力级生产验证；第二步E2E仍无法验证。G229保持`G_HOLD_RETAINED`；A-G跨域依赖未建立可验证关系，不能推定无依赖。
- 第四步I-1能力级B3审查矩阵：`tasks/results/MAB/MAB_第四步I-1批次42项能力级B3设计依据逐项审查矩阵_20261216_V1.0.csv`，Blob `8e6278d8943f07accb727012db64ecaca0d01662`。该结论作为继承证据，不重做第四步审查。

## 3. 设计依据与专业合同核验

### 3.1 B3现有覆盖

- B3 V1.42 §3.5 A-04将User Level、Membership、Grant、Invite与账户生命周期纳入同一设计责任，明确ProductLevel仅采用`reader`/`explorer`/`creator`无层号枚举，并要求等级不产生Project Membership、GovernanceGrant或PersonalDataGrant权限。
- B3 §11.7.2.1定义Principal、Account、PrincipalAccountLink、ProjectMembership/Role、GovernanceGrant和ProductLevel之间的身份边界；该节没有定义ProductLevel申请实体、资格条件、申请状态机、审批回执或等级历史。
- B3 V1.42 Blob：`7a82f6410396a44193484311eafc095c3b4c95ee`。

### 3.2 专业合同已有规则

- `specs/SECURITY_ACCESS_CONTRACT.md` §12.1（Blob `98839d2246689c31f6afcf36870119ff75db1802`）：ProductLevel为reader/explorer/creator，表示产品能力开放上限；不得替代AccountStatus、ProjectMembership、ProjectRole、GovernanceGrant、Reviewer身份或G0—G5资格。默认等级、申请、审核、生效、降级、撤回均须记录Actor、Decision、Reason、时间和审计；申请中/待审批不得提前获得目标等级能力。
- `specs/API_TOOL_CONTRACT.md` §10.2（Blob `f21fdd2c134726bda7adfae4b25fd6a183438942`）：API可返回current_product_level、level_status及申请/审核回执；不得将其解释为数据库role、ProjectMembership、GovernanceGrant、Operator/Reviewer或Gate资格。该节没有定义完整请求/响应、状态转换、决定主体或持久化字段。
- `specs/data-production/PERSISTENCE_BINDING_CONTRACT.md` §6.1（Blob `ba9b1ef96a94f10086bb63821dce52d900ac598b`）：定义Personal Space A—H对象的持久化责任，但未形成ProductLevel申请/决定/历史的物理模型；§6.5明确新增字段、表、RLS及迁移的应用状态仍需核验。
- `specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` §7.3（Blob `0db641a25048096aa31cf8e557489b5d3d06a536`）仍使用L1 Reader、L2 Explorer、L3 Creator表述。

### 3.3 Owner决策与未决事项

Owner正式决策`MAB-OWNER-PD-20261216-01`之PD-01（文件Blob `6f556dd6dba9ce815373b47a8d5ec3e0b48ca25b`）明确：
- ProductLevel申请审核、批准、撤销和例外处理权责应配置到岗位；普通项目范围内事项可由获授权的项目管理岗位处理，跨项目、跨用户、全局治理、高风险或超出授权范围事项由Owner批准。
- MoHen Agent负责资格与材料检查、证据整理、冲突提示、审批建议及执行已批准操作，不自行成为最终审批主体。
- ProductLevel等级定义、适用范围、岗位授权矩阵、申请状态机、撤销和审计规则，须在后续Admin/权限合同具体化。

因此，现有合同虽然定义了枚举和必须审计的原则，但仍缺少完成施工所需的具体批准规则。Personal Space技术规范V1.1 §5/§8.4（Blob `715b6381b6eb4c0c55ed24ab32928431156370ad`）仍以L1/L2/L3描述等级，并提出Agent前置检查、Owner审核/预先批准规则；它与Security/API/B3采用的无层号枚举及PD-01的岗位权责审批框架尚未完成统一。旧规范中“新用户默认L1”不能在未统一命名和Owner决策前直接转写为正式默认值。

具体缺口：
1. 产品等级的规范显示名、机器枚举、旧L1/L2/L3文案的统一映射及默认等级尚未形成单一无歧义规则。
2. reader/explorer/creator各自开放的具体产品能力、适用范围、申请资格条件及可核验依据不完整；现有宽泛描述不能代替可执行的资格规则。
3. 申请、撤回、核验、批准/拒绝、生效、降级、撤销、到期及历史留存的状态集合、转换条件、幂等/并发和回执字段未闭合。
4. 申请决定主体与岗位—权责—账户配置矩阵尚未具体化；Agent建议不得成为最终决定。
5. 等级变更的生效时间、决定理由、审计记录、重新申请及异常恢复边界未完整定义。
6. ProductLevel与Principal/Account、ProjectMembership、GovernanceGrant、PersonalDataGrant、AccountStatus的关联/隔离规则已有原则，但缺少完整的等级申请业务对象和物理持久化绑定。

## 4. 当前main工程路径与实现核验

本轮按能力相关路径定向读取，不作全仓代码审计。

- `apps/web/app/personal/PersonalSpaceWorkbench.tsx` Blob `c9028c9c460d20bc3581cd1ec7f433fffce2feff`：个人空间包含个人数据授权与MyAccessPanel；未发现ProductLevel展示或等级申请闭环。
- `apps/web/app/personal/MyAccessPanel.tsx` Blob `e14e15facc32a9fd159fbbc0444045756cb52a1a`：现有申请是项目/平台访问权限申请，状态包含REQUESTED/APPROVED/REJECTED等；该申请针对项目访问/授权，不是ProductLevel申请。
- `apps/web/lib/personal-access.ts` Blob `68cf07a170b2a02a2bee2ebf3e038261352b1f8b`：`requestMyAccess`写入既有identity.access_requests流程，面向项目Membership/访问授权；不能复用为个人等级申请。
- `apps/web/app/api/personal/access/route.ts` Blob `8d9cdb301acbf2343f70362d1d8c293fd3dcf0c1`：处理本人项目/平台访问申请与接受邀请，不是ProductLevel API。
- `apps/web/app/api/personal/principal/route.ts` Blob `317166220e8a17d2881d8101b204cdb3421602d8`：负责可信Session到Principal映射，不处理等级申请。
- `apps/web/app/api/personal/grants/route.ts` Blob `2d57976e3929be70a4979ea8d2e89e18166f2fed`：负责PersonalDataGrant，不是ProductLevel。
- `apps/web/app/api/admin/users/[id]/status/route.ts` Blob `699fad492e6d5f570ceb5fa9e4bf3c3f8b11cba6`：账户启用/禁用状态操作，不是产品等级变更。
- 当前Personal相关迁移`20261208120000_personal_01_identity_principal_mapping.sql`、`20261208121000_personal_02_grant_and_audit.sql`、`20261208122000_personal_03_personal_objects.sql`分别承载G1身份映射、G2 PersonalDataGrant、G3个人对象；未发现ProductLevel申请/决定/等级历史模型。迁移Blob依次为`713fe193bf68f0d8e97a6c0895ff4c3200d716f7`、`9bdbe3e1852a30eae9b52eb571f066d5355a8eba`、`726f47421163edf363959e5bc9df0ef78dc84fbc`。
- 继承第四步FE/BE/DATA未实现、E2E无法验证的能力级结论；本轮没有取得新的ProductLevel真实运行或E2E回执。以上代码路径的存在不构成等级能力已实现。

## 5. 依赖、专业复核与专项权限

- 已知设计依赖包括Security身份与审批授权、API请求/回执合同、Persistence物理绑定，以及Admin岗位—权责—账户治理。
- 策略表与承接矩阵中的A-G跨域关系仍未建立可验证关系；必须保持待核实，不得推定无依赖。G229继续`G_HOLD_RETAINED`，不因本项设计核验而解除。
- A线正式设计补充至少须完成Security/API/Persistence及Admin权责合同的一致性核对，并按PLAN完成独立复核。Owner决策PD-01要求的等级政策和审批细则未形成之前，不能把缺项由执行方自行补成已批准规则。
- 本轮没有数据库、Migration、RLS/GRANT、Storage、生产数据、Runtime、部署、费用或Gate专项授权；不得执行相关变更。此准入报告不签发G0—G5专业Gate，也不替代正式独立Reviewer。

## 6. 逐项准入结论

**准入结论：`HOLD_OWNER_DECISION_REQUIRED`。**

理由：B3和专业合同已有ProductLevel枚举、身份/权限隔离及审计原则，但Owner PD-01明确要求的等级定义、适用范围、岗位授权矩阵、申请状态机、撤销和审计细则尚未在Admin/权限合同中具体化；现有Personal Space规范/体验合同的L1/L2/L3表达与Security/API/B3无层号枚举也未完成规范统一。关键政策和审批边界未闭合，不能释放A线正式设计补充，更不能进入B线代码/API/数据施工。

- **准入范围：** 无A/B/C实际施工准入；仅完成本次只读核验、缺口定位和Owner待决事项整理。
- **解除条件：** Owner确认ProductLevel的规范等级定义/显示与机器枚举、默认等级、各级能力范围及资格依据；确认申请审批权责矩阵和Agent边界；授权将申请状态机、降级/撤销/到期及审计规则写入唯一Admin/权限合同；完成Personal Space规范与产品体验合同的冲突统一；Security/API/Persistence完成一致性复核，并建立/核清本项依赖关系。随后方可重新评估A线准入。
- **保留限制：** 不将项目权限申请或PersonalDataGrant当作等级申请；不把ProductLevel映射为系统角色、ProjectMembership或G0—G5资格；不新增表/API、不修改身份权限/RLS/GRANT/生产；G229、E00、A-G依赖未核实及E2E NOT_VERIFIED继续保留。
- 本项未标记CAPABILITY_COMPLETE、生产PASS或任何Gate PASS。

## 7. 本批写入与回读

- 策略总表GL-013行四个步骤1.4登记字段已写入原有39列；写入提交`83b4c57fe2d495d5a8cd04b8189391f04130c192`，新Blob `f10f122bc8928229e2c89233fd43111e686007c6`。提交后重新读取并确认GL-013仍为39列，四个字段位置、状态、限制和报告定位均正确。
- 本报告为第六批单项报告；与策略总表分开写入、分开回读。

## 8. 本批结论与下一项

| 能力ID | 准入结论 | 处理 |
|---|---|---|
| GL-013 | HOLD_OWNER_DECISION_REQUIRED | 缺少Owner批准的ProductLevel定义/适用范围/岗位授权矩阵/申请状态机/撤销审计细则；不释放A/B/C实际施工 |

本批完成准入核验 **1/308**；步骤1.4累计 **8/308**（含此前7项）。GL-013的HOLD是已完成核验后的明确结论，不计为准入或能力完成。

**下一项：** 按策略总表紧随GL-013的下一行进入 **GL-016｜全局回退与返回锚点**；严格以原始行序继续，不补造GL-014/GL-015，也不改变能力ID顺序。
