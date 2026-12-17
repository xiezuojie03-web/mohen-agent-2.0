# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第十二批1项施工准入核验报告

- **能力项：** GL-010｜账户入口与身份摘要
- **核验日期：** 2026-12-17（UTC+8）
- **执行依据：** 唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.73 §4.2第一阶段步骤1.4
- **核验基线：** `main` HEAD `86d350ef178a4dc84fd7342ac71ca710668e36ed`
- **策略总表基线：** `tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv` Blob `d3eb6483dc17b9fb627f7e6d7026927753ff630e`
- **核验边界：** 只读核验与准入登记；不修改B3、专业合同、应用代码/API、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据、部署或费用；不运行E2E/生产验证，不签发G0—G5 Gate。

## 1. 原始能力要求与前序结论

1. 原始308项能力清单 `STC06_墨痕全平台设计能力完整清单_20261212_V1.0.md`（Blob `e804c27136bc7e4c394e6b2800116c0a9ee06fcf`）对GL-010的明确要求是：查看当前账户、身份、等级、角色和账户状态摘要。
2. 第二步—第四步机器可读承接矩阵（Blob `fead5f3d4d94982a3d29b227711374bcdffb8ffd`）将本项标记为第三步生产验证条件触发项；E2E无法验证，不得推定未发生或已通过。
3. 第四步II-2能力级B3设计依据审查矩阵（Blob `f9822bbd4ebcf3f0114fe118a06c1cb22baa7e9a`）判定B3设计依据完整；FE/BE/DATA部分实现，真实运行与E2E未验证。原矩阵引用B3 V1.39，本报告按当前有效B3 V1.42复核，不沿用旧版章节号作为当前权威位置。
4. GL-013第六批报告（Blob `2faa5c675f0a1e4d3ed71f09a9a56d96275fa453`）结论为`HOLD_OWNER_DECISION_REQUIRED`。Owner决策PD-01要求ProductLevel等级定义、适用范围、岗位授权矩阵、申请状态机、撤销与审计规则在后续Admin/权限合同中具体化；因此GL-010中的ProductLevel及等级申请状态子范围不能自行补造或提前施工。

## 2. 当前设计依据核验

### 2.1 B3与体验设计

- **B3 V1.42**（Blob `7a82f6410396a44193484311eafc095c3b4c95ee`）G-03明确：账户入口通过全局导航/账户菜单承接；Account、Role、ProductLevel只作展示摘要；导航不建立独立业务Schema；每个Route/API必须服务端独立鉴权，前端显隐不构成授权。
- B3 §11.7.2.1定义Principal、Account、AccountStatus、ProductLevel等身份边界；§3.5 A-04明确ProductLevel与Membership、Grant、Invite及账户生命周期的区分。ProductLevel不能被解释为系统角色或资源授权。
- B3 G-03的现行设计表面是既有GlobalNav账户菜单和Personal Space入口/控制区。本项没有证据要求另建一个独立完整账户详情页；不得把“没有独立账户页”自动转化为新页面施工任务。
- `MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md`（Blob `0db641a25048096aa31cf8e557489b5d3d06a536`）与Personal Space既有体验规则承接账户入口及身份摘要；当前设计不要求把账户、Principal、角色、ProductLevel合并为单一身份字段。

### 2.2 专业合同边界

- `SECURITY_ACCESS_CONTRACT.md` §12.1—§12.3（Blob `98839d2246689c31f6afcf36870119ff75db1802`）明确AccountStatus与ProductLevel分离；ProductLevel使用reader/explorer/creator无层号枚举，不是系统角色、ProjectMembership、GovernanceGrant、PersonalDataGrant或G0—G5资格。角色名称与ProductLevel同名时也不得互相推定。
- `API_TOOL_CONTRACT.md` §10.2（Blob `f21fdd2c134726bda7adfae4b25fd6a183438942`）规定ProductLevel接口可返回`current_product_level`、`level_status`及申请/审核回执，但这是目标合同语义，不证明当前API或数据模型已经实现。
- `PERSISTENCE_BINDING_CONTRACT.md` §6.1（Blob `ba9b1ef96a94f10086bb63821dce52d900ac598b`）定义Personal Space A—H对象持久化责任；它不构成ProductLevel申请、决定或等级历史模型。
- `PersonalSpaceWorkbench`中展示的`principal_status`、`link_status`属于Principal/AccountLink状态，不等于`public.users.status`所代表的AccountStatus，也不等于ProductLevel。

## 3. 当前main代码与数据证据

### 3.1 FE

- `apps/web/app/components/GlobalNav.tsx` Blob `445599b78908d0cf774965cbf38b7e2e8548e3f5`：账户菜单已有当前用户email、用户名首字母、member/creator/operator/reviewer角色标签和Personal Space入口；未展示AccountStatus或ProductLevel。
- `apps/web/app/personal/PersonalSpaceWorkbench.tsx` Blob `c9028c9c460d20bc3581cd1ec7f433fffce2feff`：Personal Space Control已有username/email/roles及Principal/AccountLink状态投影；未展示AccountStatus或ProductLevel。Principal状态、Link状态不能充当账户状态。
- 因此，既有账户入口和身份/角色摘要不应重做；可定位的FE差异是现有摘要缺少明确的账户状态字段。ProductLevel展示受GL-013 PD-01阻断。

### 3.2 BE与身份API

- `apps/web/app/api/session/me/route.ts` Blob `582bbe2d9667228ad78c7e315c6c99f21b69b112`：调用`getSessionUser`与`findUserById`；账户不存在或`status !== "active"`时返回未认证；active用户响应仅返回user_id/email/username/roles，不返回AccountStatus或ProductLevel。
- `apps/web/app/api/auth/me/route.ts` Blob `e9835467ec32c895a3d946ef959d8ab912f10069`：Personal Space使用的相近身份读取接口，同样检查账户active状态，但响应不返回AccountStatus或ProductLevel。
- `apps/web/lib/auth.ts` Blob `1d774d82cbe3fd8919125783f417d4663281b5f8`：AuthUser已有`status`字段；`resolveSession`基于当前数据库用户状态/角色校验。现有接口可以复用该字段，不需要新身份服务。
- 两个既有身份API服务不同消费端；本项不得新增第三个身份API。后续实施应使两个现有响应对AccountStatus的语义一致。

### 3.3 DATA与边界对象

- `supabase/migrations/202610291300_users_auth.sql` Blob `f84c7fde2adaf78351f493f3a6292d07adf3c5ac`：`public.users`已有email、username、roles、status、created_at、updated_at；status默认active。当前账户状态可复用既有字段，不需要新增表或列。
- `apps/web/app/api/admin/users/[id]/status/route.ts` Blob `699fad492e6d5f570ceb5fa9e4bf3c3f8b11cba6`：既有账户启用/禁用操作使用active/disabled；它是AccountStatus操作，不是ProductLevel变更。
- 当前没有ProductLevel/等级申请完整持久化模型。个人空间的`MyAccessPanel`（Blob `e14e15facc32a9fd159fbbc0444045756cb52a1a`）处理项目/平台访问申请，不是ProductLevel申请；不得复用其REQUESTED/APPROVED等状态作为等级申请状态。
- 环境兜底`env-admin`是虚拟身份，没有对应`public.users`记录；不得为其伪造数据库账户状态。

## 4. 精确差异与准入边界

本项并非需要重做账户系统。现有账户入口、身份字段、角色摘要和数据库账户状态均已存在。唯一可以独立准入的B线缺项是：将既有`public.users.status`作为明确的`account_status`摘要，通过现有身份API提供给已认证的数据库账户，并在现有账户菜单/Personal Space Control中清晰展示。

**ProductLevel与等级申请状态不属于本次准入范围。** GL-013仍为`HOLD_OWNER_DECISION_REQUIRED`；在PD-01完成前，不得推定默认等级、不得把creator角色映射成creator ProductLevel、不得显示猜测等级或申请状态，也不得新增ProductLevel字段/表/API。

本项不准入：
- 新建独立完整账户详情页、第三身份API或重复账户服务；
- 新建账户状态变更历史、账户偏好聚合或其他数据模型；
- 修改角色模型、Grant、ProjectMembership、PersonalDataGrant、RLS/GRANT或账户启停权责；
- 将PrincipalStatus、LinkStatus、项目访问申请或系统角色解释为AccountStatus/ProductLevel。

## 5. 依赖、证据与未决状态

- GL-013 PD-01是ProductLevel及等级申请状态子范围的明确前置决策；该依赖不阻断本次有限的AccountStatus摘要准入。
- A-G跨域关系仍未建立可验证关系；G229保持`G_HOLD_RETAINED`。第三步85项历史生产触发状态仍为`NOT_VERIFIED`，不得据此推定未发生或已发生。
- `tests/unit/auth-session.test.ts` Blob `e20c6518226a871c594f3f4a618acd95096d0f8d`定义当前角色重查、账户停用/删除拒绝、数据库失败关闭等测试；`tests/e2e/stc01-global-shell.spec.ts` Blob `8107f3a2a913a419b837594f49aced4dbf662079`未覆盖AccountStatus/ProductLevel摘要。以上均为测试定义，不是本轮执行结果。
- 本轮没有取得真实登录账户下的AccountStatus界面读回、身份变更刷新、disabled账户负测或生产回执；E2E/Live Runtime仍`NOT_VERIFIED`。正式独立Reviewer仍待签。
- 本轮不发起任何生产请求，不修改生产账户，不读取或回填生产账户数据。

## 6. 逐项准入结论

**准入结论：`PARTIAL_ADMIT_B_ACCOUNT_STATUS_ONLY; HOLD_PRODUCTLEVEL_AND_LEVEL_APPLICATION_STATUS_PENDING_GL013_PD01`。**

### 6.1 本次准入范围

仅准入B线账户状态摘要补齐：
1. 复用现有GlobalNav账户菜单和Personal Space Control，不新建独立完整账户详情页。
2. 复用`public.users.status`，在现有`/api/session/me`与`/api/auth/me`身份响应中一致提供明确的`account_status`字段；仅对已认证且active的真实数据库账户返回。
3. 在既有账户身份摘要中明确显示“账户状态”，并与角色、PrincipalStatus、LinkStatus分开呈现。
4. 对`env-admin`虚拟身份不伪造数据库账户状态；匿名、停用、删除账户不得获得私有身份/状态摘要。
5. 不新增API、表、列、Migration、状态历史、偏好模型或审计模型。

### 6.2 保留HOLD范围

ProductLevel及等级申请状态继续保持HOLD，等待GL-013既有PD-01 Owner决策及后续专业合同具体化。不得把roles、PrincipalStatus、LinkStatus、ProjectMembership、MyAccessPanel申请或Grant映射为ProductLevel/等级申请状态。

### 6.3 后续施工验收证据要求

- API：active数据库账户的两个既有身份响应对AccountStatus语义一致；匿名、disabled、deleted账户不返回私有状态；env-admin不伪造数据库状态。
- FE：GlobalNav与Personal Space Control使用同一账户状态语义；AccountStatus与roles、PrincipalStatus、LinkStatus清晰区分。
- DATA：只复用`public.users.status`，不新增Schema/Migration/RLS/GRANT；不新增状态历史或偏好模型。
- 隔离测试：覆盖active、disabled、deleted、anonymous、env-admin及会话失效；验证角色与ProductLevel不互相映射。
- 真实运行与E2E须在后续获准施工后提供实际执行回执；测试定义、Demo或静态源码不能替代运行证据。

## 7. 本批写入与回读

- 本报告只记录准入结论，不表示B线施工已启动或GL-010能力完成。
- 策略总表仅写入GL-010原有39列中的四个步骤1.4登记字段；提交与回读结果记录在`tasks/implementation/MAB/progress.md`。
- 步骤1.4累计完成数、PLAN版本、下一项能力指针以本批状态同步后的PLAN/AUTHORITY_INDEX/CURRENT为准。
