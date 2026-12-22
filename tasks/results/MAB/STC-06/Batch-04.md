# 04｜全局导航、唯一墨痕与消息

STC-01负责唯一Host与适配，STC-03负责既有M5任务服务，STC-00保障运行身份和发布，STC-06完成接线与集成验证。P1-02/E-04 按工作协议§6的 STC06-HOST-20261222 在Owner另行启动本地后执行，STD-B02 同受Runtime门约束。只联查所涉01/02/03/05动作。

**依赖与并行**　公共壳、适配合同与导航可先做。真实任务按01身份、02运行环境及05任务接入。

**主责能力（39）**　AST-013 GL-001 GL-002 GL-003 GL-004 GL-005 GL-006 GL-007 GL-008 GL-009 GL-010 GL-011 GL-012 GL-013 GL-016 GL-017 GL-018 KNO-007 MOH-001 MOH-002 MOH-003 MOH-004 MOH-006 MOH-007 MOH-008 MOH-009 MOH-010 MOH-011 MOH-012 MOH-013 MOH-014 MOH-015 MOH-016 MOH-017 MOH-018 MOH-019 MOH-020 XWK-012 XWK-019

**[已有实现与余项](README.md#reuse)**　继承单Host、导航、M5任务事件及回执接线和已测R4视口。按页面补对象、允许动作、确认、拒绝与恢复，六面订阅不能当六面真实执行。

**整卡准出**　一次建唯一Host、输入确认、意图、订阅、历史、恢复、反馈和适配合同。核桌面与窄屏、搜索与通知、断线、撤权。10供偏好，05/09/10/13/14/16各接本面合法对象与动作，20合验C-06。 缺业务对象只挂对应接线。公共机制可分项验，六面未通不得报全局通过。GL-013依原准入限制核验，不改变注册模式。禁止凭焦点代授权或硬编码项目。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## WP-G4-05 · REV-G4-05-01 至 06

<a id="wp-g4-05-scope"></a>

**施工承接**　主核 9 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 继承核差｜GL-001
- 核补充范围｜GL-013 GL-018
- 定点整改｜GL-002 GL-004 GL-010 GL-011 GL-012
- 追溯不增项｜GL-016

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- GL-013 GL-016｜G-03，等级申请与登录分开，核原路返回焦点和拒绝回退。GL-013受限时只限制相应申请及C-07，禁止擅改注册策略。

**原整改与关联范围**　GL-001 GL-002 GL-004 GL-010 GL-011 GL-012 GL-018

- 依据见 B3 G-01@256+6261/G-03@283+6287/G-06@328+6326。
- 定位 `apps/web/app/layout.tsx` → `apps/web/app/components/GlobalNav.tsx` → `apps/web/app/components/MobilePrimaryNav.tsx` → `apps/web/app/api/session/me/route.ts` → `apps/web/app/register/page.tsx` → `apps/web/app/api/auth/logout/route.ts`
- 搜索 `refreshSession` L60。
- 核导航装配、账户状态与可选邀请码。复用 users.status，不展示 ProductLevel，不改变注册模式。登出按真实撤销开关及迁移结果呈现。补平板紧凑导航，验证既有缩放行为。GL-018字号放大仅按B3 §2.3保留设计，本卡不授权新增字号功能。
- **验收**　桌面、平板、手机仅一套有效导航，移动五项、Admin 可见性与服务授权分开。100%—200% 缩放无失焦或遮挡，登出失败不报全端撤销。
- [整改原件](../MAB_第五步第二阶段WP-G4-05_GlobalNavigationAccountSession定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G4-05_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G4-04 · REV-G4-04-01 至 06

<a id="wp-g4-04-scope"></a>

**施工承接**　主核 25 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 继承核差｜MOH-001 MOH-003 MOH-004
- 先核设计｜KNO-007
- 核补充范围｜MOH-002 MOH-007 MOH-015 MOH-016 MOH-017 MOH-020
- 定点整改｜AST-013 GL-003 GL-017 MOH-006 MOH-008 MOH-010 MOH-011 MOH-012 MOH-014 MOH-019 XWK-012 XWK-019
- 追溯不增项｜MOH-009 MOH-013 MOH-018

**复用**　MOH-014 ← [WP-G7-05](Batch-02.md#wp-g7-05-scope)。共享证据按动作引用。

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- MOH-001 MOH-002 MOH-003 MOH-004 MOH-019｜G-04，核唯一宿主、展开收起、并列尺寸与小屏降级。切面不得另起会话或改写舞台对象，重复挂载须检出。
- MOH-006 MOH-007 MOH-008 MOH-009 MOH-013 MOH-014｜G-05/C-06，各面适配器只交最小合法情境，逐面核焦点版本、交接、刷新和撤权清理。02供运行身份，目标面重验，不能将情境当授权。
- MOH-010 MOH-011 MOH-012 MOH-018 MOH-020 XWK-019｜G-04/05，意图不明先澄清，再预览和显式确认。核采纳、忽略、失败恢复与重试幂等，拒绝或未确认无业务写入。
- MOH-015 MOH-016 MOH-017 AST-013 KNO-007｜M5-02，区分提示偏好、会话、同意反馈资产和运行记录。核同主体任务事件回放与换号清理。反馈不得推定同意，AST-013按复核限制，L6仅核设计缺口，禁止新建第二事件账。

**原整改与关联范围**　GL-003 GL-017 XWK-012

- 依据见 B3 G-04@299+6300/G-05@312+6313、C-06@3145+6704、§13.6.1。
- 定位 `apps/web/app/lib/mohen/host-context.tsx` → `apps/web/app/components/MohenHost.tsx` → `apps/web/app/lib/mohen/adapter-contract.ts` → `apps/web/app/lib/mohen/host-state.ts` → `apps/web/lib/studio-research.ts`
- 搜索 `MohenHost` L44。
- **先验证一次真实委托。** 由可信Session绑定本人和新测试Project/Root，从Studio页面全局墨痕输入研究问题，经既有委托预览和U0明确确认后调用原ResearchTask。拒绝、未确认、超时不得误启动，提交结果未知先按幂等键查询，重试不得重复建任务或计费。沿用Registry、Runner、Provider及专业Gate。01负责服务端任务鉴权，05负责启动与材料缺口。
- **回到原面板看结果。** 逐事件关联同一Task，显示真实进度、失败原因、可执行下一步和可回读结果。区分Delegation和ExecutionReceipt，按Checkpoint恢复。仅收到请求、显示任务号或显示等待均不算执行成功。核验刷新、断网重连、暂停/停止和失败恢复，停止后不得自动重启。
- **扩至六面。** HOME主题与选中卡、EXP对象与焦点、Studio项目与任务、Admin获准队列对象、WATCH精确作品修订与章节、Personal本人获准对象，分别经现有适配器提交最小合法情境。每面实测一次允许的协作和拒绝路径。切面清理旧订阅，只保留同一任务的一份有效订阅，进入目标面重新鉴权。不得把返回锚点当授权或在各面无条件启动研究。
- **验收**　对齐页面输入与真实输出、服务端事件、执行回执、持久结果和恢复点。补注销、换账号、跨主、撤权、断连反例，清除无权私有投影，失败明确显示未发送或未完成。按G-04、G-05、C-06分别留证。首条任务通过后继续六面，未接通须修复，禁止Demo代发或以单面通过申报全局完成。
- [整改原件](../MAB_第五步第二阶段WP-G4-04_GlobalHostContextSession连续性定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G4-04_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G4-06 · REV-G4-06-01 至 03

<a id="wp-g4-06-scope"></a>

**施工承接**　主核 5 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 定点整改｜GL-006 GL-007 GL-008 GL-009
- 仅核生产证据｜GL-005

**原整改与关联范围**　GL-005 GL-006 GL-007 GL-008 GL-009

- 依据见 B3 G-07@335+6339。
- 定位 `apps/web/app/components/GlobalNav.tsx` → `apps/web/app/api/search/route.ts` → `apps/web/app/api/notifications/route.ts` → `packages/data-access/src/notification-repository.mjs`
- 搜索 `runSearch` L159、`openNotify` L177。
- 保留本人通知、已读与 API。补搜索空、错误、降级状态和通知 cursor 续页、面板重试。GL-005 按原范围补生产检索证据。
- **验收**　空结果与超时显示不同。续页不漏不重，重试保留已有项，换账户不串读，通知点击重新鉴权。
- [整改原件](../MAB_第五步第二阶段WP-G4-06_GlobalSearch与Notification定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G4-06_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-01、R-07。
