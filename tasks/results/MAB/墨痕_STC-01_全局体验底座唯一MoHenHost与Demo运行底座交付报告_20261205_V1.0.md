# 墨痕 STC-01 全局体验底座、唯一 MoHen Host 与 Demo 运行底座交付报告

**版本：** V1.0（2026-12-05）
**任务编号：** MAB-STC-01-V15-01
**授权依据：** MAB-STAGE-C-AUTH-02（Owner 2026-12-05《MAB Stage C 正式施工指令》第 3 条：STC-00 通过后进入 STC-01）
**施工合同：** PLAN V1.55 §7.2 STC-01（10 条）
**施工依据：** B3 V1.5 §11.2、§12、§13.1—§13.3、§13.6、§13.9；PDW-00、PDW-06 R4；MHKA-02/04/05；EXPERIENCE_CONTRACT、AGENT_CONTRACT、AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT、SECURITY_ACCESS_CONTRACT

**准出判定：STC-01_PASS_WITH_LIVE_HOLDS**

全局底座、Demo 隔离和通用适配合同全部通过；Live Agent Runtime 真实事件接线按 PLAN §7.2 STC-01 第 7/10 条保持 HOLD（E-04、P1-02），不以静态组件或 Adapter 注册冒充 Live 通过。允许推进 STC-02—STC-05；C-06 各工作面渐进适配随对应批次继续。

---

## 1. 完成内容对照（PLAN §7.2 STC-01 合同）

| 合同条目 | 要求 | 本批结果 |
|---|---|---|
| 2 工程范围 | 全局 AppShell、导航、账户入口、移动导航、页尾、Token/共享组件；唯一 MohenHost；ContextEnvelope/TaskReceipt/ExecutionReceipt/Checkpoint 适配；全局 DemoSessionProvider、ModeBanner、Demo 路由和网络隔离守卫；通用 SurfaceAdapter 注册 | 全部完成 |
| 3 保留资产 | layout、GlobalNav、GlobalFooter、MobileNav、design tokens、MohenHost/host-context/adapter-contract、packages/*、M5 执行/回执 Repository | 全部保留并升级，未重建同义 Runtime |
| 4 必须替换/改造 | 静态悬浮宿主 → 统一状态宿主；清除各工作面第二套常驻 Agent UI；Adapter 从声明式布尔值升级为 getContext/getAllowedActions/getReturnAnchor/subscribeTaskState；Host 必须呈现真实状态或明确 HOLD | 全部完成 |
| 5 API/数据/权限 | B3 §13.1—§13.3 公共类型与错误合同；Demo 使用单一 Fixture graph 和 sessionStorage，不访问 Live API/DB/Provider | 完成；零新增 API、零 Schema/RLS/GRANT 变更 |
| 6 Demo 验收 | 进入/退出/重置 Demo；建议、确认、模拟任务、Receipt、结果返回；跨页面导航不丢任务；网络拦截证明无 Live 调用 | 全部通过（见 §6） |
| 7 Live 验收 | Host 只有真实 Runtime 事件、TaskReceipt 和权限接线通过后才显示 RUNNING/COMPLETED | 诚实 HOLD 态通过（见 §7） |
| 8 回归/证据 | 单一 Host 实例、各路由挂载、状态转换、键盘/移动端、Demo 网络隔离、真实事件与 Receipt、CI 和精确 Commit | UI/Demo 段完成；真实事件段 HOLD（E-04） |
| 9 禁止事项 | 不创建第二 Agent/Runtime/ExecutionReceipt；不使用 service_role/postgres 浏览器通道；不把 Demo 执行标为真实 Provider 执行 | 全部遵守（见 §5） |
| 10 准出条件 | 全局底座、Demo 隔离和通用适配合同通过；Live 未接通能力保留 HOLD | 满足 |

## 2. 对应 PDW 要求

- **PDW-06 R4（屏幕级基线）：** 印章右下角、面板桌面 360–420px / 72vh、移动端 calc(100vw-20px) / 68vh、印章位于 56px 移动导航之上（+safe-area）、低干扰 QUIET/HINT、展开状态、确认交互、结果返回 —— 逐项实现并有 e2e/单元断言（`stc01-global-shell.spec.ts`、`stc01-host-adapter-contract.test.ts`）。
- **PDW-00 全局底座 / PDW-06 跨面上下文：** 唯一全局 MoHen 组件覆盖六工作面；情境感知（`getContext` 返回 TypedRef 列表）；跨工作面上下文继承（ContextEnvelopeV1 交接包、ReturnAnchor 精确返回）。
- **MHKA-04/AGENT 合同：** TaskReceipt 12 状态、可见状态机（QUIET…ERROR + NOT_CONNECTED/HOLD）、ExecutionReceipt/Checkpoint 与 TaskReceipt 分离；Demo 执行明确标记 `simulated: true`，不得混入真实 Provider 执行。

## 3. 40 项 Mapping 本批状态更新（冻结基线见 STC-00 报告 §4）

基线状态列取自 STC-00 冻结值；本批验收状态只针对 STC-01 责任段（Demo/UI 段与 Live 段分离）。

| Mapping | 基线状态 | 本批验收状态 | 说明 |
|---|---|---|---|
| G-01 | PARTIAL | Demo/UI 段 PASS（R-01 全平台回归待 STC-06） | 全局壳按 R4 重组：唯一 layout、四入口导航+账户入口+角色显隐、页尾、移动导航、Token 保留 |
| G-03 | PARTIAL | Demo/UI 段 PASS | 统一状态与导航：激活态、工具面板、Escape 焦点管理、Demo/真实身份隔离刷新 |
| G-04 | FAIL | Demo 段 PASS；Live 段保持 HOLD（E-04/P1-02） | 唯一统一状态宿主 + Demo 全协作链路；Live 事件链未接线，Host 呈现诚实 HOLD 态 |
| G-05 | FAIL | Demo/合同类型段 PASS；Live 段保持 HOLD（E-04） | ContextEnvelopeV1 构建器、TaskReceipt 12 状态、ExecutionReceipt/Checkpoint 类型分离、模拟回执标记；真实事件/回执未接线 |
| G-06 | PARTIAL | Demo/UI 段 PASS | R4 断点/响应式/无障碍：面板尺寸、移动端安全区、Escape+焦点还原、aria 属性 |
| G-07 | PARTIAL | 维持 PARTIAL（Demo 隔离加固） | 搜索/通知跨面动作保留（typed ref → WATCH 返回锚点）；新增 Demo 模式通知身份隔离 |
| C-06 | FAIL | Demo/合同段 PASS；Live 段保持 HOLD（E-04） | 六工作面 Adapter 全部升级 V2 合同（getContext/getAllowedActions/getReturnAnchor/subscribeTaskState），注册/注销/上下文变更通知；真实任务事件订阅保持 HOLD |

七项均不因本批完成而把 Live 段标 PASS；40 项全局计数维持 25 PARTIAL / 12 FAIL / 3 HOLD / 0 PASS 直到 STC-06 统一复核，各批次报告记录分段状态。

## 4. 修改文件清单

**改造（17 文件）：**

- `apps/web/app/layout.tsx` — 唯一 MohenHost 挂载点（移除旧静态宿主）；GlobalNav/DemoModeBanner/MobilePrimaryNav/GlobalFooter 装配。
- `apps/web/app/components/GlobalNav.tsx` — Demo/LIVE 身份隔离刷新、模式切换清理真实身份、通知/搜索保留跨面动作。
- `apps/web/app/components/MohenHost.tsx` — 静态宿主升级为统一状态宿主（QUIET/HINT/面板/协作/确认/结果/HOLD）。
- `apps/web/app/components/HomeDiscoveryStage.tsx`、`app/explore/ExploreWorkbench.tsx`、`app/studio/StudioWorkbench.tsx`、`app/admin/AdminWorkbench.tsx`、`app/personal/PersonalSpaceWorkbench.tsx`、`app/watch/WatchGallery.tsx` — 六工作面 Adapter 全部升级 V2 合同；清除各工作面第二套常驻 Agent UI 注册。
- `apps/web/app/lib/mohen/adapter-contract.ts` — V2 通用 Adapter 合同（getContext/getAllowedActions/getReturnAnchor/subscribeTaskState）。
- `apps/web/app/lib/mohen/host-state.ts` — 统一宿主状态机与注册表。
- `apps/web/app/lib/mohen/host-context.tsx` — 全局 Provider：Live 诚实 HOLD 态、Demo 适配器生命周期、Receipt 投影、ContextEnvelopeV1 交接、enter/exit/reset Demo；layout-effect 安装网络守卫（首挂载即隔离）。
- `apps/web/app/lib/mohen/types.ts`（新增） — TaskReceipt 12 状态、可见状态机、ContextEnvelopeV1、TypedRef、Demo Actor 常量。
- `apps/web/app/lib/mohen/demo/`（新增） — demo-session、demo-network-guard、demo-mohen-adapter。
- `apps/web/app/components/mohen/`（新增） — MohenShared、ContextSummary、DemoModeBanner 等宿主子组件。
- `apps/web/app/components/DemoModeBanner.tsx`（新增） — 固定演示横幅（数据均为模拟、不写真实业务）。
- `apps/web/app/demo/`（新增） — Demo 入口页（角色选择、进入/继续/退出/重置）。
- `apps/web/app/five-ui.css` — 替换旧静态蓝图宿主样式为 V2 宿主/面板/状态/确认/结果/HOLD/Demo 横幅全样式。

**测试（新增/更新）：**

- `tests/unit/stc01-host-adapter-contract.test.ts`（重写）、`tests/unit/mohen/` 4 文件新增（demo-session、demo-network-guard、demo-mohen-adapter、types-contract）。
- `tests/e2e/stc01-global-shell.spec.ts`（更新诚实 HOLD 断言）、`tests/e2e/stc01-demo-mohen.spec.ts`（新增）、`tests/e2e/stc04-personal-space.spec.ts`、`tests/e2e/stc05-watch-gallery.spec.ts`（C-06 宿主注册断言随 V2 更新）。

## 5. 保留资产与替换旧 UI

- **保留：** layout、GlobalNav、GlobalFooter、MobilePrimaryNav、design tokens（five-ui.css 变量体系）、host-context/adapter-contract（原地升级）、packages/agent-runtime、packages/experience-engine、packages/data-access、M5 执行/回执 Repository —— 零删除、零平行真源。
- **替换：** 旧静态悬浮 MohenHost（声明式布尔 Adapter）→ V2 统一状态宿主；六工作面各自注册方式升级为 V2 合同；旧宿主 CSS 块替换。
- **API/Schema/权限变化：零。** 未新增/修改任何 API 路由、数据库 Schema、Migration、RLS、GRANT、Storage、Vercel 配置或部署；未使用 service_role/postgres 作为浏览器通道；Demo 全部数据在 sessionStorage（`mohen:demo-session:v1`），网络守卫拦截一切 `/api/**` 与跨源请求；Demo 执行回执标记 `simulated: true`，不标为真实 Provider 执行；未创建第二 Agent/Runtime/ExecutionReceipt。

## 6. Demo 验收证据

- 进入/退出/重置：Demo 入口 5 角色选择、进入后固定横幅、退出清除 sessionStorage、重置清空任务与交接轨迹（e2e 4 测试 + 单元 7 测试）。
- 建议→确认→模拟任务→Receipt→结果返回：确定性状态机 DRAFT→QUEUED→RUNNING→WAITING_CONFIRMATION→（确认）COMPLETED /（拒绝）CANCELLED；消息全部 `simulated: true` 并带演示样例标注（单元 9 测试）。
- 跨页面导航不丢任务：同一 taskId/上下文在导航后保持（e2e 断言 + demo-session 持久化单测）。
- 网络隔离：Demo 激活期间 `/api/**` 与跨源 fetch/XHR 全部被守卫拦截，测试断言 apiCalls === []（e2e + 单元 7 测试）。

## 7. Live 验收证据

- Host 在无真实 Runtime 事件时永远呈现 QUIET + 诚实 HOLD（NOT_CONNECTED、真实 Agent Runtime 事件接线尚未获得专业授权），不出现 RUNNING/COMPLETED（e2e `stc01-global-shell.spec.ts` 断言）。
- 真实事件链、TaskReceipt 权限接线保持 HOLD（E-04/P1-02）；不因本批通过宣称 C-06 全工作面完成。

## 8. 测试与 CI

- `pnpm -r typecheck`：7/7 PASS（2026-12-05 本地复跑）。
- `pnpm test:unit`：960 测试中 957 PASS；3 个非本批失败：`mab-m5-formal-chain-wiring.test.ts` 2 项（依赖本地隔离 dev 库 M5 数据，属数据环境依赖，历史已知）、`k7-five-themes.test.ts` 1 项（真实外网请求偶发超时，隔离复跑 PASS）。本批全部单元测试（host-adapter-contract 重写 + mohen/ 4 文件 29 测试）PASS。
- `pnpm --filter @mohen/web build`：PASS。
- e2e：`stc01-global-shell.spec.ts`（6）与 `stc01-demo-mohen.spec.ts`（4）共 10 测试全 PASS；受影响 `stc04`/`stc05` C-06 断言更新后全 PASS；`stc02` 相邻回归全 PASS（此前 2 个加载竞态已加固并隔离复跑绿）。
- CI（推送后回读，2026-12-05）：ci.yml run 2715（47496640065 @ fd65726e）COMPLETED/SUCCESS；历史 2705—2714 均绿。
- MAB M1 isolated authenticated HTTP（E-07 销项重跑）：run 175（47496640083 @ fd65726e）COMPLETED/FAILURE，失败步骤「Assert synthetic instance marker and run actual HTTP/browser suite」与旧红灯 run 174（47375439520 @ 899256c）同一步骤签名；该工作流最后绿灯为 run 173 @ 4f049ae，红灯自旧 Stage C 批次推送（899256c）开始，早于本批代码。本批推送路径过滤命中 GlobalNav/AdminWorkbench 触发重跑（E-07 销项要求），重跑结果仍 FAILURE。本批代码对 Live 通知/会话路径为行为中性（Demo 分支仅在 DEMO 模式激活），且 ci.yml 对同一代码 typecheck/unit/build 全绿；但匿名 API 无法读取 runner 日志（logs 403、annotations 空），不能排除与本批代码的相互作用。E-07 保持红灯，根因诊断需 GitHub runner 日志（本机无 gh CLI/令牌），移交后续维护批次。

## 9. 未解决问题与 HOLD

- E-04/P1-02：全局 MoHen Host 真实 Agent Runtime 事件链、真实 TaskReceipt/权限接线 —— Live 段 HOLD，待 Owner 授权（D-01/D-02 范围）。
- E-01—E-03、E-05—E-08 及 D-03—D-06：按 STC-00 报告 §6 继承，本批不涉及、不解除。
- E-07：MAB M1 isolated HTTP 红灯未解除。本批推送后重跑 run 175 FAILURE（同 run 174 失败步骤）；最后绿灯 run 173 @ 4f049ae，红灯始于旧 Stage C 批次推送（899256c），早于本批代码。根因诊断需 runner 日志（匿名 API 403、本机无 gh CLI/令牌），移交后续维护批次，详见 §8。

## 10. 下批次依赖

- STC-02（HOME/EXP 自身能力 + C-01）：依赖本批全局底座、V2 Adapter 合同与 Demo 会话底座，均已就绪。
- STC-03/STC-04：依赖本批底座；按 PLAN V1.55 §7.2 依赖与共享写入条件推进。
- STC-06：R-01/R-02/R-05/R-12/R-13 全平台回归与 Owner 签收；Live 段闭合仍以 D-01—D-06 Owner 决策为前提。

## 11. 准出结论

**STC-01_PASS_WITH_LIVE_HOLDS**：PLAN §7.2 STC-01 第 10 条准出条件（全局底座、Demo 隔离、通用适配合同通过；Live 未接通保持 HOLD）全部满足；禁止事项零违反；API/Schema/权限零变更。下一任务：STC-02（须 Owner 逐批授权）。
