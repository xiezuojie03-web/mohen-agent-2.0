# 墨痕2.0｜MAB第五步第二阶段｜WP-G4-05 Global Navigation、Account、Session定点审查报告

版本：V0.1｜日期：2026-12-20（UTC+8）
起始main HEAD：df8ecffe446cd8a34daf7661401b017b66ffddaf
唯一施工计划：PLAN V6.21
执行协议：TASK_EXECUTION_PROTOCOL V0.8
成果标准：MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD V1.3
范围来源：CP-5 V2.1、G4范围核定报告正文V0.7、308项最终处置策略表V0.2
B3起始正文：V1.57；本包原位更新G-03/§2.2/§2.3至V1.58

## 1. 工作包结论

**READY_WITH_LIMITATIONS**

本包按G4范围报告核定，覆盖GL-001、GL-002（仅导航呈现依赖）、GL-004、GL-010、GL-011、GL-012、GL-018，共7项能力。已逐项对照B3原有G-03、§2.2屏幕级导航合同、§2.3/§11.10响应式与无障碍规则、308策略表、SECURITY/API/PERSISTENCE合同及当前main的RootLayout、GlobalNav、MobilePrimaryNav、GlobalFooter、Session API、注册/登录/登出API与CSS。

本包准出表示MAB设计依据与工程定点整改依据完整；不表示浏览器、多视口、读屏、真实注册/登录、生产会话撤销或生产环境配置已通过。GL-013 ProductLevel Approver局部限制不在本包重开；P1-02/E-04 Live Host限制继承WP-G4-04，不阻断本包。

## 2. 范围与明确排除

| 能力 | 本包准入边界 |
|---|---|
| GL-001 Global Navigation | 继承现有全局品牌、导航和入口；不重新设计全平台信息架构 |
| GL-002 Admin Navigation | 只核导航入口呈现/位置；Admin服务端授权与Grant归G7及已准出依据，本包不重审 |
| GL-004 Responsive Navigation | 核桌面/平板/手机导航布局、断点和五项移动底栏；仅前端呈现 |
| GL-010 Account Status Summary | 只补账户状态摘要；不做账户详情页、用户偏好页、ProductLevel展示或身份模型重构 |
| GL-011 Registration Mode | 只补现有注册页可选邀请码输入；不改变Owner既有open默认注册裁决，不读取生产环境配置 |
| GL-012 Logout Revocation | 核现有登出UI/API与可选服务端撤销的真实边界；不新增Session服务、不做全设备登出 |
| GL-018 Accessibility | 只补字体放大控制设计依据；不授权FE/BE/DATA代码施工，不增加服务端偏好持久化 |

**不重开事项：**
- 普通用户移动导航固定五项：HOME、EXP、Studio、WATCH、Personal Space；Admin不进入普通用户底栏；独立墨痕锚点不计入第六底栏项。
- 注册模式默认open来自Owner 2026-10-30既有裁决；环境可按既有配置覆盖为invite/closed，但本包不改变政策。
- Owner、ManagementRole、ProjectRole、ProductLevel、GovernanceGrant、Content User、PrincipalStatus、LinkStatus的定义以现行SECURITY_ACCESS_CONTRACT及已完成Owner治理为准；本包只核验UI/API如何消费，不重构身份架构。
- GL-013 ProductLevel Approver尚有局部限制，仅影响HOM-013/C-07 Studio入口；本包不指定、不替代、不重审Approver。
- GL-002 Admin服务端授权已经由独立工作包/专业合同负责；导航显隐不是授权，本包不重复核验Admin权限实现。

## 3. 权威设计依据

### 3.1 B3既有原章节

- B3 G-03（原§3.1 Mapping）：全局桌面/移动导航、账户身份入口、页尾、Admin入口显隐与真实授权分离。
- B3 §2.2：GlobalNav、五项移动导航、GlobalFooter、唯一Host、全局组件屏幕级参数。
- B3 §2.3/原§11.10：Desktop≥1280、Tablet 768—1279、Mobile<768、最小320px、键盘/焦点/aria/reduced-motion。
- B3 §3.1、§11.2：全局共享壳及导航组件的唯一设计依据。
- B3 §2.1/§2.4：Principal/Account/Session/AccountStatus与身份授权边界。

### 3.2 专业合同

- SECURITY_ACCESS_CONTRACT §12、§14：AccountStatus、ProductLevel、ManagementRole、ProjectRole、GovernanceGrant、Owner、Principal与实际授权分离。
- API_TOOL_CONTRACT §10.5.1及认证接口约束：身份响应只提供必要投影；客户端角色标签不构成授权。
- PERSISTENCE_BINDING_CONTRACT：Session撤销、失效与可恢复状态边界。
- MHKA-02 §13.1：五项移动主导航Owner裁决。
- MOHEN_PRODUCT_EXPERIENCE_CONTRACT及H1/H2/H3共享组件合同：键盘、焦点、读屏、Reduced Motion、触控与全局体验一致性。
- PDW-00 §9.4.2/§9.4.7：全局底座/可访问性要求；只作为既有设计来源，不另立规范。

## 4. 当前main工程事实与证据

核验为静态源码、接口、CSS和Migration文件审阅；未读取生产环境变量、生产用户/账户数据或生产Migration Ledger，未执行真实注册、登录、登出、撤销或浏览器辅助技术测试。

| 工程落点 | 当前main Blob SHA | 当前事实 |
|---|---|---|
| RootLayout | apps/web/app/layout.tsx — 0461e4d696323d2177c0bdd64f49b6aba4672880 | GlobalNav、MobilePrimaryNav、GlobalFooter与唯一Host均已在根壳装配 |
| GlobalNav | apps/web/app/components/GlobalNav.tsx — 445599b78908d0cf774965cbf38b7e2e8548e3f5 | 使用/api/session/me读取Session摘要；fetch no-store并在pathname/focus变化时刷新；账户菜单展示email/username/roles，没有AccountStatus；Admin入口按现有roles标签显示，仅为导航呈现 |
| MobilePrimaryNav | apps/web/app/components/MobilePrimaryNav.tsx — b7676b78c5a982f0e42375d233cf0c9e49f343d1 | 五项固定底栏、顺序正确，Admin不在底栏；使用aria-current |
| GlobalFooter | apps/web/app/components/GlobalFooter.tsx — 0b2b869cb17da2dad2e234d2c3850a69e7213d0e | 单行信息条已存在；手机端隐藏并由账户菜单承接入口 |
| Global CSS | apps/web/app/five-ui.css — 6244a8040705c255def9d97605e9a4a21b6ec8ae | 已有focus-visible、prefers-reduced-motion和移动端断点；仅max-width:900px收紧顶部导航，901—1279px仍沿用完整desktop布局；无font-scale控件且大量字号使用固定px |
| Session API | apps/web/app/api/session/me/route.ts — 582bbe2d9667228ad78c7e315c6c99f21b69b112 | GlobalNav实际调用；有效数据库账户返回user/roles，但没有account_status；inactive用户返回unauthenticated；env-admin为虚拟身份 |
| Auth API | apps/web/app/api/auth/me/route.ts — e9835467ec32c895a3d946ef959d8ab912f10069 | 与session/me提供重复身份读取；同样未返回account_status；env-admin不查数据库 |
| Registration API | apps/web/app/api/auth/register/route.ts — db6357b20d3189bafbb3c9ed8915152c767f417c | 支持MOHEN_REGISTRATION_MODE=open/invite/closed及invite_code；默认open与Owner 2026-10-30裁决一致；文件顶部旧注释仍称默认关闭，与实际代码/Owner决定冲突 |
| Registration UI | apps/web/app/register/page.tsx — b01e7295323686645e8ae184ed2be491d9d209eb | 表单只有email/username/password；已映射invalid_invite错误，但没有invite_code输入，用户无法完成邀请模式重试 |
| Login API/UI | apps/web/app/api/auth/login/route.ts — 26028d85a86c432146136206c6c378d3e6727c1c；apps/web/app/login/page.tsx — 8b26f1058bb9116f471e3dcdacbfdebd2433078f | 现有登录流程；inactive账户拒绝登录，不另建身份入口 |
| Auth/Session实现 | apps/web/lib/auth.ts — 1d774d82cbe3fd8919125783f417d4663281b5f8；apps/web/lib/session.ts — abecfa1bef76245add5c7f6d3721de6f92a04e73 | Session TTL 24h；revocableSessionsEnabled仅在MOHEN_REVOCABLE_SESSIONS_ENABLED=true时开启；旧auth.ts头部注释仍写邀请制，与实际open默认裁决不一致 |
| Logout API | apps/web/app/api/auth/logout/route.ts — c745d8fac0a03fdb9d7eadb6285efa2bf83873c0 | 仅在revocation开关启用时调用revokeSessionToken；失败返回503且不清cookie；开关关闭时仅清当前cookie，不撤销服务端token |
| Revocation Migration | supabase/migrations/20261103095024_mab_web_session_revocation.sql — 2792387a4f86d1924df3f27393c941a354a3c8f6 | 文件头标注HP02 candidate only、须生产授权后应用；仓库有Migration不代表生产已应用，生产开关/应用状态未核实 |

### 4.1 关键工程差异

1. **GL-001：** 全局导航、品牌入口、账户入口、MobilePrimaryNav、GlobalFooter已在RootLayout装配；不需要新增导航系统。
2. **GL-002：** Admin入口只属于导航呈现；角色标签决定是否展示入口，不等于服务端授权。本包不重审Admin Route/Grant。
3. **GL-004：** 既有设计定义Tablet 768—1279px，但CSS仅在≤900px调整导航高度，901—1279px仍使用完整desktop布局；缺少明确平板紧凑导航规则。
4. **GL-010：** public.users.status和findUserById已存在；两个身份API均未向前端返回account_status；GlobalNav只展示email/username/roles。ProductLevel不在本包开放。
5. **GL-011：** API支持邀请码和open/invite/closed，但UI缺invite_code输入；invalid_invite错误已存在，可直接复用以显示输入框；两个源码注释仍保留旧邀请制文字。
6. **GL-012：** 当前浏览器cookie可清除；服务端token撤销依赖feature flag与Migration；flag关闭时不能宣称token已服务端撤销；Migration文件candidate状态不代表生产已应用。
7. **GL-018：** 当前有focus-visible、aria、Escape/焦点回收、Reduced Motion等基础，但没有全局字号缩放控件；H-16真实浏览器/读屏/键盘回归仍NOT_RUN。

## 5. B3原章节定点补充（正文V1.57→V1.58）

### 5.1 G-03账户状态与注册/登出边界

- 在既有/api/session/me与/api/auth/me响应中增加同名account_status投影，来源仅为public.users.status。
- 仅对有效的数据库账户返回状态；env-admin虚拟身份不伪造数据库状态；inactive/deleted/anonymous不返回私有账户状态。
- authenticated表示当前Session是否有效，account_status表示数据库账户状态，两者不得混为一项。
- ProductLevel仍受GL-013既有局部限制，不显示在账户菜单；ManagementRole/GovernanceGrant、ProjectRole、Project Owner、Content User、PrincipalStatus、LinkStatus保持独立；旧roles数组只作既有展示/导航投影，不成为授权来源。
- 注册模式保持Owner 2026-10-30 open默认裁决；仅在现有API返回invalid_invite时显示邀请码输入并随原注册请求提交invite_code；registration_disabled显示注册关闭，不通过新API探测环境配置。
- 登出只代表当前浏览器Session退出；服务端撤销仅在既有revocableSessionsEnabled开启且Migration有效时成立。flag关闭时不宣称服务端token已撤销；flag开启但撤销失败时保持失败提示，不清cookie、不宣称成功。没有全设备撤销承诺。

### 5.2 平板导航

- Desktop ≥1280px：完整品牌副标、四项主导航、搜索/通知标签和账户入口。
- Tablet 768—1279px：54px紧凑单行顶部导航；保留HOME/EXP/Studio/WATCH四项；隐藏品牌副标和搜索/通知文字标签、缩小间距与padding；Admin仍只从账户/工作身份入口进入；不启用五项移动底栏。
- Mobile <768px：顶部工作面主导航隐藏，保留五项固定底栏；Admin不进入底栏；独立墨痕锚点不计为第六项。
- 320—1440px验收；不得挤压、遮挡、溢出或改变五项底栏Owner裁决。

### 5.3 全局字号放大（GL-018设计补充）

- 在全局壳提供A−、A+和重置控制；五档100%、125%、150%、175%、200%，默认100%。
- 对匿名与登录用户均可用；字号状态由根壳统一持有，在六工作面、GlobalNav、Host、弹层和表单间一致；仅当前应用会话有效，刷新/新会话回到100%，重置立即恢复100%。
- 只缩放文字及必要行高，不放大装饰图形；共享文本Token采用可缩放CSS变量/rem/em，禁止工作面局部CSS绕开全局字号设置。
- 浏览器自身缩放继续有效；应用不得覆盖浏览器缩放或操作系统辅助技术。
- 200%字号与320px视口下无文字裁切、控件遮挡、非必要横向滚动；触控目标≥44×44 CSS px；缩放控件键盘可达、有可访问名称并通过aria-live播报当前比例。
- 不新增账户偏好API、数据库表/列、Migration、RLS/GRANT或服务端持久化；本项只补设计依据，代码施工不在本包授权内。

## 6. KEEP / ADAPT / ADD

### KEEP
- RootLayout唯一GlobalNav/MobilePrimaryNav/GlobalFooter和唯一MoHen Host。
- 五项移动主导航及Admin不占普通用户底栏的Owner裁决。
- 现有/api/session/me、/api/auth/me、/api/auth/register、/api/auth/login、/api/auth/logout；不新建身份/注册/Session API。
- 现有public.users.status、Session cookie、revocableSessionsEnabled及session revocation Migration候选。
- 当前账户角色展示、Admin入口显隐只作为呈现；服务端授权仍由既有SECURITY/G7合同负责。

### ADAPT
- 两个既有身份响应一致提供account_status；GlobalNav只展示账户状态，不展示未准入的ProductLevel。
- 注册表单在既有invalid_invite错误下显示邀请码输入，并随原请求提交；open默认注册保持不变。
- 登出提示区分“当前浏览器cookie已清除”和“服务端token已撤销”；不声称全部设备/全部Session退出。
- Tablet 768—1279px实现紧凑单行顶部导航；Mobile <768px保留五项固定底栏。
- 全局字体缩放按§2.3/§11.10设计；不在本包施工代码。

### ADD（不新增后端对象）
- 只补现有API响应字段和注册表单输入；不新增API、表、列、Migration或授权模型。
- 只补根壳字体缩放设计；不新增用户偏好服务或服务器持久化。

## 7. 身份与账户展示防混淆规则

| 概念 | 本包展示/使用规则 |
|---|---|
| AccountStatus | 只表示数据库账户状态，来源public.users.status；不表示Session是否有效 |
| Session authenticated | 只表示当前cookie/session是否有效；不能反推账户等级或管理权限 |
| ProductLevel | 既有独立产品等级；GL-013限制未解除前不在账户菜单展示、不由roles推断 |
| ManagementRole / GovernanceGrant | 管理岗位与动作/对象/用途/范围/期限授权分开；角色名不自动授予Grant |
| ProjectRole / Project Owner | 项目范围内身份；Owner是项目拥有者，不因Owner身份自动成为平台管理者 |
| Content User | 内容使用情境，不新增为管理角色 |
| PrincipalStatus / LinkStatus | Personal/连接器主体与连接状态，不是AccountStatus |
| Agent/Machine identity | 机器/Agent主体与自然人账户分离，不显示为普通用户等级 |

## 8. 后续工程责任与验收判据

| 工作项 | 后续责任 | 验收判据 |
|---|---|---|
| GlobalNav/AccountStatus | 前端共享壳Owner + API Owner | active DB user获得account_status；env-admin不伪造；匿名/失效账户不泄露私有状态；Session与AccountStatus分开 |
| Registration | Auth API/UI Owner | open默认不变；invite模式可从invalid_invite显示输入并成功提交；closed返回注册关闭；Owner setup token不进入普通表单；不泄露环境邀请码 |
| Logout/Session revocation | Auth/Persistence/Security Owner | flag关闭只报告当前cookie退出；flag开启且Migration有效时当前token撤销；撤销失败503不清cookie；不宣称全设备撤销 |
| Tablet Navigation | 前端共享壳Owner | 768/900/1024/1279/1280边界无重叠；四项桌面工作面入口保留；Admin不进入普通用户底栏 |
| Font scale | 前端共享壳/QA | 100—200%五档、重置、匿名/登录可用、六面一致；200%+320px无裁切/遮挡；键盘/读屏/aria-live可用 |
| GL-002 | G7/Admin既有责任 | 本包不重审；导航显隐不替代Admin服务端授权 |
| GL-013 | SECURITY/G7既有责任 | 本包不指定ProductLevel Approver，不扩大HOM-013局部限制 |

## 9. 限制与工作包内独立复核

- 未读取生产MOHEN_REGISTRATION_MODE、MOHEN_INVITE_CODE、MOHEN_REVOCABLE_SESSIONS_ENABLED，不能声称生产当前处于open/invite/closed或服务端撤销已启用。
- Migration 20261103095024_mab_web_session_revocation.sql文件头明确HP02 candidate only、须生产授权后应用；仓库文件存在不代表生产Migration已应用。
- 未执行真实注册/登录/登出/撤销、浏览器多视口、键盘、读屏、触控或H-16验收；全部保持NOT_RUN/NOT_VERIFIED。
- GL-018只完成设计补充，未授权FE/BE/DATA代码施工；无服务器偏好持久化。
- GL-013仅限制HOM-013/C-07 Studio入口；本包不重开ProductLevel Approver或Owner/管理角色架构。
- GL-002仅核导航显隐，不重做Admin权限。
- 工作包内独立反向复核确认：五项移动底栏未变；Admin未进入普通底栏；AccountStatus不等于Session/ProductLevel/ManagementRole/PrincipalStatus/LinkStatus；Owner不自动成为平台管理者；open注册Owner裁决未被改写；邀请码输入复用既有API错误；登出不夸大服务端撤销；font scale无新API/DB；H-16保持NOT_RUN。
- **工作包内独立复核：PASS_WITH_LIMITATIONS。** 此为第二阶段工作包技术反向复核，不是第三阶段正式独立复核或专业Gate签发。

## 10. 准出结论与下一任务

**WP-G4-05：READY_WITH_LIMITATIONS。**

准出理由：7项能力范围与G4组映射一致；GL-001/002/004导航责任边界清楚；GL-010仅复用现有账户状态真源；GL-011沿用Owner既有open注册决定及现有邀请码API；GL-012明确当前cookie退出与可选服务端撤销的区别；GL-018已在B3既有§2.3补齐字号放大设计；身份概念与Owner/管理角色关系不重构；工程差异、KEEP/ADAPT/ADD、责任、禁止事项和验收判据完整。生产配置、Migration应用、真实浏览器/辅助技术验证均作为后续工程限制保留，不构成本包MAB HOLD。

下一工作包：**WP-G4-06｜Global Search、Notification定点审查。**

第三阶段未启动；不向STC提前交付、派工或施工。
