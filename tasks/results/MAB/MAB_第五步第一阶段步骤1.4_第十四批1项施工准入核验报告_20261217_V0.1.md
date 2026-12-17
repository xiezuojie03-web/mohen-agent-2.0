# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第十四批1项施工准入核验报告

- **能力项：** GL-012｜账户退出
- **核验日期：** 2026-12-17（UTC+8）
- **执行依据：** 唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.75 §4.2第一阶段步骤1.4
- **核验基线：** `main` HEAD `1321f1b97e63fb26241078994a38ffca46b15a5f`
- **策略总表基线：** `tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv` Blob `91642081898de9bf1749d32ee2400c423f6b3094`
- **代码与测试边界：** 只读核验与准入登记；不修改应用代码/API、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据、环境变量或部署；不执行真实退出/撤权生产请求，不应用候选迁移，不运行E2E/Live验证，不签发G0—G5 Gate。

## 1. 原始能力要求与前序结论

1. 原始308项能力清单对GL-012的要求是：提供明确退出当前账户的操作。
2. 策略总表将GL-012列为第5类“工程实现缺陷，但设计依据完整”，FE/BE/DATA均为部分实现，E2E无法验证；责任主线为B线工程定点整改。
3. 步骤1.2第一批代码路径定位报告已定位GlobalNav退出按钮、`POST /api/auth/logout`、认证Session实现及候选撤销Migration；路径定位不等于生产迁移已应用或服务端撤销已启用。
4. 策略总表原始行序确认GL-012之后紧接GL-014｜身份与角色上下文；GL-013此前已在第六批完成核验，不能因数字相邻而重新插入或重复执行。

## 2. 当前main代码与测试核验

### 2.1 FE：账户菜单退出动作

- `apps/web/app/components/GlobalNav.tsx` Blob `445599b78908d0cf774965cbf38b7e2e8548e3f5`：账户菜单提供“退出登录”按钮；调用现有`POST /api/auth/logout`。只有服务端响应成功且`ok=true`后，才清除当前用户、通知列表、未读数和菜单状态，并跳转首页刷新。
- 服务端失败时保留当前登录态并显示“退出未完成，请重试。”；不会在服务端撤销未确认时先把客户端伪装成已退出。
- Demo模式与真实账户状态分离，不把Demo退出当作真实Session撤销。

### 2.2 BE：现有退出API与撤销开关

- `apps/web/app/api/auth/logout/route.ts` Blob `c745d8fac0a03fdb9d7eadb6285efa2bf83873c0`：当`MOHEN_REVOCABLE_SESSIONS_ENABLED=true`时，先调用`revokeSessionToken`写入服务端撤销记录；失败返回503及`session_revocation_unavailable`，不清Cookie。否则直接返回成功并将HttpOnly Cookie的maxAge设为0。
- `apps/web/lib/auth.ts` Blob `1d774d82cbe3fd8919125783f417d4663281b5f8`：`revokeSessionToken`只保存原Token的SHA-256摘要、user_id和expires_at；启用撤销开关后，`resolveSession`会核对签发时间、会话撤销记录及`session_not_before`，账户状态/角色/密码变更可使旧会话失效；数据库异常失败关闭。
- **关键差异：** 撤销开关关闭时，退出动作只清除当前浏览器Cookie，已复制的旧签名Token仍可能在过期前有效；不能将“当前浏览器看起来已退出”解释为所有旧Token已服务端失效。

### 2.3 DATA：候选撤销Migration

- `supabase/migrations/20261103095024_mab_web_session_revocation.sql` Blob `2792387a4f86d1924df3f27393c941a354a3c8f6`文件头明确标记HP02 candidate only，要求取得明确生产授权后才可应用。
- 迁移拟增加`public.users.session_not_before`、`control.web_session_revocations`、token摘要唯一键、撤销/过期索引、RLS/GRANT及账户状态/角色/密码变更触发器；这些是候选定义，不证明当前生产数据库已应用。
- 本轮没有读取生产Migration Ledger、部署环境变量或真实DB目录；`MOHEN_REVOCABLE_SESSIONS_ENABLED`生产值和迁移激活状态均保持未验证。

### 2.4 测试证据

- `tests/unit/auth-session.test.ts` Blob `e20c6518226a871c594f3f4a618acd95096d0f8d`覆盖Cookie maxAge=0、HttpOnly、SameSite=Lax及生产Secure属性；不等于服务端旧Token撤销通过。
- `tests/e2e/mab-m1-session-revocation.spec.ts` Blob `e548ded9da636c391118c39b3b2ce744b8878a2f`定义退出后私有API拒绝、复制Cookie重放、多会话隔离及撤销失败时UI保留登录态等场景；测试仅在标记隔离环境运行，复制Cookie重放场景还要求撤销开关启用。本轮未取得测试实际运行日志。
- 测试定义、候选Migration存在和代码分支存在均不构成生产运行PASS。

## 3. 精确差异与施工准入

本项已有明确退出入口、客户端状态清理和服务端退出API，不需要另建退出服务。当前只可按已有代码路径作有限准入：

**准入结论：`PARTIAL_ADMIT_B_EXISTING_LOGOUT_UI_AND_COOKIE_CLEAR_ONLY; HOLD_SERVER_SESSION_REVOCATION_ACTIVATION_AND_LIVE_MULTI_SESSION_VERIFICATION`。**

### 3.1 本次准入范围

1. 继承GlobalNav既有“退出登录”入口、现有`POST /api/auth/logout`和客户端退出后清理/跳转行为。
2. 继承服务端成功响应后清除当前浏览器HttpOnly Cookie、失败时返回明确错误并保留客户端登录态的现有行为。
3. 只允许在不改变服务端授权、数据结构和生产配置的前提下，对上述现有退出路径作定点修复及隔离测试；不得新增第二套退出入口或Session服务。
4. 不新增API、表、列、Migration或审计模型；不改变现有Session有效期、身份签发方式或账户/角色权责。

### 3.2 保留HOLD范围

- 服务端即时撤销依赖`MOHEN_REVOCABLE_SESSIONS_ENABLED`及候选Migration；当前生产开关值、生产迁移应用状态和DB运行角色均未核实。
- 复制Cookie重放拒绝、同账户多会话隔离、撤销后重新登录、账户/角色/密码变更后的旧会话失效均未取得本轮实际E2E/Live回执。
- 候选Migration不得因文件存在而自动应用；任何生产Migration、RLS/GRANT、数据库连接身份、环境变量、Runtime或部署变更仍须对应专项授权。
- 当撤销开关关闭时，不得声称退出会使所有已复制Token立即失效；当开关启用但撤销依赖不可用时，必须保持503失败关闭并保留用户可见登录状态。
- 不执行生产退出、用户会话撤销、生产账户变更或迁移；正式独立Reviewer仍待签。

### 3.3 后续施工验收证据要求

- FE：服务端确认成功后才清理用户/通知/菜单状态并跳转；服务端503/错误时保留登录态并显示明确失败反馈。
- API：退出成功清除当前Cookie；撤销开关启用时必须先获得持久化撤销回执，撤销失败返回503，不得假报成功。
- DATA/SECURITY：仅在专项授权并确认候选Migration与真实DB差异后，核验撤销表、session_not_before、RLS/GRANT及可信DB身份；旧Cookie摘要不得明文存储。
- 隔离负测：当前Cookie退出后拒绝；复制Cookie重放拒绝；另一个独立有效Session不被误撤销；账户禁用/角色变更/密码变更后旧Session拒绝；DB撤销写入失败时失败关闭。
- 真实运行：提供标记隔离环境、真实测试账户、请求/响应、Cookie、DB撤销记录和跨会话负例；生产启用另需专项授权及真实部署证据。

## 4. 内部独立复核

- 已对照原始能力清单、策略总表GL-012行、步骤1.2直接路径、B3 V1.42、SECURITY_ACCESS_CONTRACT §12.1—§12.3及候选Migration。
- 确认现有FE退出入口与API已经存在；真实缺口集中在服务端撤销是否启用、候选迁移是否应用及旧Token/多会话真实验证，不应重复建设退出按钮或第二套认证服务。
- 本次准入没有把Cookie清空等同服务端Token撤销，也没有把候选Migration、E2E测试定义或旧测试记录误判为生产通过。
- 此为执行方内部复核，不代替正式独立Reviewer签发。

## 5. 本批写入与回读

- 本报告只记录GL-012逐项准入结论，不表示服务端撤销生产能力已启用或GL-012能力完成。
- 策略总表只更新GL-012原有39列中的四个步骤1.4登记字段；报告与策略表分别写入、分别回读并核对能力ID、范围、限制和报告定位。
- 步骤1.4累计数按已完成准入核验项计数（包含HOLD/有限准入）；本批完成后由PLAN、AUTHORITY_INDEX、CURRENT及progress同步为16/308，下一项严格按策略总表原始行序为GL-014。
