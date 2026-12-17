# MAB第五步第一阶段步骤1.4｜第十批1项逐项施工准入核验报告

版本：V0.1｜日期：2026-12-17（UTC+8）
执行依据：唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.71 §4.2第一阶段步骤1.4
仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`
本批范围：严格按唯一施工策略总表原始行序，仅核验GL-002｜六工作面全局导航（1/308）。
核验基线HEAD：`93f59434f0e6675441ad083c3a55386350bf7de9`

## 1. 核验目标与边界

核验GL-002的B3设计、六工作面根级装配、桌面/移动导航、账户/Admin入口、服务端身份与角色授权、数据模型及E2E证据；只释放能够由B3和当前main直接证明的定点差异，不将设计明确规定的桌面/移动差异误判为缺陷，不因E2E未验证推断未实现。

本轮只做准入核验与登记，不执行B线代码修复；不修改B3、专业合同、应用代码/API、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据、部署或费用；不运行E2E。

## 2. B3设计基准与前序分类

- 策略总表GL-002原始分类为第5类“工程实现缺陷，但设计依据完整”，责任主线B｜工程缺陷定点整改；策略要求只在已明确差异范围内定点整改，不扩展为全平台导航/权限重做。
- 第四步I-1矩阵V1.0 GL-002行（Blob `8e6278d8943f07accb727012db64ecaca0d01662`）登记B3-CL-UX-001、B3-CL-API-001、B3-CL-ACC-001，设计依据完整。
- B3 V1.42（Blob `7a82f6410396a44193484311eafc095c3b4c95ee`）G-01/G-03/§2.2/§5.1及相关附录规定：六工作面共享唯一根壳；桌面主导航、移动五项底栏、Personal Space账户入口、Admin授权入口各有明确边界；导航显隐不构成授权；每个Route/API服务端独立鉴权；不新增导航业务Schema。
- B3明确G-03部分早期“当前工程事实”是历史快照，须以§11.2最新事实回填及当前main证据为准。G-01已记载GlobalNav、GlobalFooter、MobilePrimaryNav和唯一MohenHost在根layout一次性装配。

## 3. 当前main前端核验

- `apps/web/app/layout.tsx` Blob `0461e4d696323d2177c0bdd64f49b6aba4672880`：RootLayout一次性装配GlobalNav、GlobalFooter、MobilePrimaryNav、MohenHostProvider/MohenHost；六工作面共享根壳。
- `apps/web/app/components/GlobalNav.tsx` Blob `445599b78908d0cf774965cbf38b7e2e8548e3f5`：桌面显示HOME/EXP/Studio/WATCH；Personal Space通过账户入口；Admin仅在当前身份roles含operator或reviewer时显示。
- `apps/web/app/components/MobilePrimaryNav.tsx` Blob `b7676b78c5a982f0e42375d233cf0c9e49f343d1`：普通用户移动底栏固定五项HOME/EXP/Studio/WATCH/Personal Space，不将Admin塞入普通用户底栏。
- 上述桌面四项主导航、移动五项底栏、Personal Space账户入口及Admin角色入口与B3 G-03 Owner裁决一致。桌面/移动结构不同是设计要求，不是FE缺陷。根layout已经挂载GlobalFooter和MobilePrimaryNav，不得按早期快照再次补建或重复装配。

## 4. BE身份与授权核验

- `apps/web/app/api/session/me/route.ts` Blob `582bbe2d9667228ad78c7e315c6c99f21b69b112`：返回当前Session身份/角色展示信息；该接口只用于身份展示，不授予目标Route/API访问权。
- `apps/web/lib/auth.ts` Blob `1d774d82cbe3fd8919125783f417d4663281b5f8`：resolveSession/getSessionUser/hasRole读取当前数据库用户与当前角色并检查账户状态；仅当`MOHEN_REVOCABLE_SESSIONS_ENABLED=true`时查询`control.web_session_revocations`，否则不执行该撤销表检查。本轮未核实部署开关值；签名角色不作为最终授权依据。
- `apps/web/middleware.ts` Blob `c8af6f40c62e8fe33e28d761d6c37671850a474a`：matcher覆盖`/api/:path*`，不覆盖页面路由。
- `apps/web/app/api/admin/navigation/route.ts` Blob `8f625a77125f4817ac509dee18117c52d4ca9a2d`：API-007要求operator角色。当前GlobalNav/AdminWorkbench通过Session角色构建入口和队列，并未发现它们调用该API；该接口的operator-only边界不能单凭与GlobalNav显示条件不同就判为缺陷，不得未经证据改动。
- `apps/web/app/admin/AdminWorkbench.tsx` Blob `ec6ff6b5bdac92bdab8c5a3023021f30188b2586`：客户端加载Session；operator与reviewer分别进入其现有权限范围，未登录显示登录态；敏感数据请求继续由对应API独立鉴权。
- **发现的精确BE差异：** `apps/web/app/admin/page.tsx` Blob `4b9ce882e29a471fb130bde0842aeda96338517c`是Server Component，当前直接执行`readProductionRelationSummary()`并把summary传给AdminWorkbench；页面本身未在该读取前调用服务端Session/Role授权。`apps/web/lib/read-model-bridge.ts` Blob `020b40af3123211432e81959641cc57f832bfc07`中的`readProductionRelationSummary()`读取G5-qualified read model，但不负责Admin用户/角色授权。客户端AdminWorkbench之后才读取Session并显示登录/角色视图。当前未发现`app/admin/layout.tsx`页面级守卫；RootLayout只装配共享壳。由于middleware只覆盖API，不能替代`/admin`页面服务端授权。B3 G-03明确要求每个Route/API分别鉴权，导航显隐不能替代授权。因此只确认这一处可定位的BE定点差异。

## 5. DATA边界与不得扩张事项

- `supabase/migrations/202610291300_users_auth.sql` Blob `f84c7fde2adaf78351f493f3a6292d07adf3c5ac`及当前auth实现已存在用户roles/status与Session撤销机制；角色与身份真源由既有Auth合同负责。
- B3 G-03明确“无业务Schema；导航映射为呈现配置；Account/Role/ProductLevel只作展示摘要”。因此策略总表中“缺少独立导航偏好/入口可用性配置和导航操作审计模型”不能直接转化为新增表/字段任务；当前B3没有要求导航偏好数据库或导航点击审计真源。
- **专业合同定位校核：** 策略总表`current_professional_design_basis`原指针`API_TOOL_CONTRACT §10.2`和`PERSISTENCE_BINDING_CONTRACT §6.1`与当前合同章节不匹配：当前API_TOOL §10.2是ProductLevel机器语义，Admin治理接口在§10.5；PERSISTENCE §6.1是Personal Space对象，Admin治理对象在§6.3。该定位差异不改变本项窄范围结论，也不授权新增导航API/Schema；本项只补`/admin`页面服务端授权。
- 本轮不准入新的导航偏好表、导航审计表、角色字段、Grant/RLS或第二套导航配置服务。若后续发现具体业务政策要求，须先形成来源与B3变更依据，不得在B线擅自扩张。

## 6. 测试、依赖与专业复核

- `tests/e2e/stc01-global-shell.spec.ts` Blob `8107f3a2a913a419b837594f49aced4dbf662079`：有根级共享壳、桌面/移动导航、视口和可达性测试定义。
- `tests/e2e/stc02-exp-session-owner-only.spec.ts` Blob `80fdfd45182a06123550b68c8e0ca51156fc179e`：覆盖EXP Session Owner边界，不等同于六工作面导航角色矩阵的完整真实运行证据。
- 本轮没有取得上述E2E的实际执行回执；E2E保持NOT_VERIFIED，不推断功能未实现，也不标记PASS。
- A-G跨域关系仍未建立完整可验证关系，G229保持`G_HOLD_RETAINED`；85历史触发状态继续`NOT_VERIFIED`。本次B线任务严格限于现有Auth服务上的Admin页面服务端授权，不改变其他工作面或跨域数据。
- I-1内部第二轮复核完成；正式独立Reviewer仍待签。该任务完成后仍须按适用专业复核/Gate执行，不提前签发Gate PASS。

## 7. 逐项准入结论

**准入结论：`ADMIT_B_ADMIN_PAGE_SERVER_AUTH_ONLY`。**

- **准入范围：** 仅准入B线对`/admin`页面的服务端路由授权补齐。在执行`readProductionRelationSummary()`前，使用现有Session/当前数据库角色服务端验证；匿名/普通member不得获得Admin页面summary；operator/reviewer仅按当前既有角色范围访问。保持GlobalNav/MobilePrimaryNav布局不变，不新增角色。
- **不准入范围：** 不重做桌面/移动导航，不新增导航偏好/入口配置/导航审计Schema，不改API-007的operator-only边界，不改Auth角色/Grant/RLS，不改其他工作面，不把E2E未验证解释成FE/BE/DATA全部未实现。
- **后续B线验收：** 匿名、普通member、operator、reviewer真实Session分别验证直接访问/admin；拒绝路径不得向客户端序列化Admin summary；operator/reviewer的现有队列边界分别保持；相关Admin API继续独立鉴权；六工作面根壳只装配一次；桌面/移动导航符合B3。
- **Owner边界：** 本项不预设新增Owner决策；不创建新角色或改变既有角色定义。若后续实现发现当前角色政策与Owner正式裁决冲突，先停在该差异，不自行重定义角色。
- 本项准入不等于代码已修复、E2E通过或能力完成。

## 8. 本批写入与回读

- 策略总表GL-002行四个步骤1.4字段写入原有39列；提交`1471e2c4f3c7bf19369428eaf499d2cbb5405462`，新Blob `d43f89d8de8729f712e432ad74147727c1cee44f`；提交后回读确认39列及四字段正确。
- 本报告与策略总表分开写入、分开回读。

## 9. 本批结论与下一项

| 能力ID | 准入结论 | 处理 |
|---|---|---|
| GL-002 | ADMIT_B_ADMIN_PAGE_SERVER_AUTH_ONLY | 只准入/admin服务端页面授权补齐；不重做导航、不新增数据模型、不改变现有角色 |

本批完成准入核验 **1/308**；步骤1.4累计 **12/308**（含此前11项）。本项B线任务已准入，但代码尚未修改，不能标记工程完成或E2E PASS。

**下一项：** 按策略总表紧随GL-002的下一行进入 **GL-005｜全局搜索入口**；严格按原始行序，不补造或重排能力ID。
