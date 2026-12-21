# 04｜全局导航、唯一墨痕与消息

STC-01，任务接入由 STC-06 集成。00 后先做界面。订阅受 01 的 Task 授权及 02 的身份约束。复用单一 Host 和现有搜索、通知服务。STD-B02 的 Live 委托入口受同一 Runtime 门约束。

## WP-G4-05 · REV-G4-05-01 至 06

GL-001 GL-002 GL-004 GL-010 GL-011 GL-012 GL-018

- 依据见 B3 G-01@256+6261/G-03@283+6287/G-06@328+6326。
- 定位 `apps/web/app/layout.tsx` → `apps/web/app/components/GlobalNav.tsx` → `apps/web/app/components/MobilePrimaryNav.tsx` → `apps/web/app/api/session/me/route.ts` → `apps/web/app/register/page.tsx` → `apps/web/app/api/auth/logout/route.ts`
- 搜索 `refreshSession` L60。
- 核导航装配、账户状态与可选邀请码。复用 users.status，不展示 ProductLevel，不改变注册模式。登出按真实撤销开关及迁移结果呈现。补平板紧凑导航与字号控制。
- **验收**　桌面、平板、手机仅一套有效导航，移动五项、Admin 可见性与服务授权分开。100%—200% 缩放无失焦或遮挡，登出失败不报全端撤销。
- [整改原件](../MAB_第五步第二阶段WP-G4-05_GlobalNavigationAccountSession定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G4-05_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G4-04 · REV-G4-04-01 至 06

GL-003 GL-017 XWK-012

- 依据见 B3 G-04@299+6300/G-05@312+6313、C-06@3145+6704、§13.6.1。
- 定位 `apps/web/app/lib/mohen/host-context.tsx` → `apps/web/app/components/MohenHost.tsx` → `apps/web/app/lib/mohen/adapter-contract.ts` → `apps/web/app/lib/mohen/host-state.ts` → `apps/web/lib/studio-research.ts`
- 搜索 `MohenHost` L44。
- Live 六个适配器动作和订阅未接通。由可信 Session 提供上下文，消费原 Task/Event/Checkpoint/Receipt，切面释放旧订阅。状态与事件接口只由 01 修正。
- **验收**　六面切换仍为同一 Host，同一任务不断链、不重复订阅。撤权清除私有投影，断连可见。P1-02/E-04 未授权保留 NOT_CONNECTED，禁止 Demo 代发。
- [整改原件](../MAB_第五步第二阶段WP-G4-04_GlobalHostContextSession连续性定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G4-04_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G4-06 · REV-G4-06-01 至 03

GL-005 GL-006 GL-007 GL-008 GL-009

- 依据见 B3 G-07@335+6339。
- 定位 `apps/web/app/components/GlobalNav.tsx` → `apps/web/app/api/search/route.ts` → `apps/web/app/api/notifications/route.ts` → `packages/data-access/src/notification-repository.mjs`
- 搜索 `runSearch` L159、`openNotify` L177。
- 保留本人通知、已读与 API。补搜索空、错误、降级状态和通知 cursor 续页、面板重试。GL-005 只继承生产证据 HOLD。
- **验收**　空结果与超时显示不同。续页不漏不重，重试保留已有项，换账户不串读，通知点击重新鉴权。
- [整改原件](../MAB_第五步第二阶段WP-G4-06_GlobalSearch与Notification定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G4-06_AI辅助独立技术复核记录_20261221_V0.1.md)

仅限所列动作，既有迁移只作证据。追溯 3.2 整改条目 R-01、R-07。
