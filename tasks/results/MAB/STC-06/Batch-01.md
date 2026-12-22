# 01｜对象授权与两组受限操作

STC-03／安全，平台证据由 STC-00 核验。00 后可先做隔离反例。授权整改只收紧五条入口及对应服务，禁止以全局放行、全局删除角色或新身份体系处理。

**依赖与并行**　隔离反例可先行。真实读写逐动作依赖02有效身份。

**主责能力（5）**　DLG-008 GL-014 STD-008 XWK-014 XWK-016

**整卡准出**　五入口核本人、岗位切换、暂停恢复及幂等。以同主允许、越权拒绝且零写入证明权限边界。09承担管理界面，08承担作品语义。 仅原五处及适用授权。缺Grant或资格继续拒绝，不能将拒绝当成功正例。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## WP-G7-02 · REV-G7-02-01 至 06

GL-014 ADM-018 ADM-021 ADM-030 XWK-014 XWK-016

- 依据见 B3 AUTH-01@6756、SEC §12、§14。
- 定位 `apps/web/lib/guard.ts` → `apps/web/lib/session.ts` → `apps/web/lib/ownership.ts` → `apps/web/lib/admin-access-governance.ts`
- 搜索 `getAccessGovernance` L159。
- 仅核证。六项均为第6类待补生产证据。旧 roles[] 与真实 Principal、在职成员、治理授权和请求角色没有等价关系。逐动作核对授权来源，保留缺证项，不据此开六项改造。
- **验收**　同账户切换岗位不能继承上一请求权限。缺有效主体或范围立即拒绝，生产缺证补验，确有外部阻断按执行协议§5处置。
- [整改原件](../MAB_第五步第二阶段WP-G7-02_生产PrincipalAccountProjectMembershipGovernanceGrant与机器身份定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G7-02_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G1-01 · REV-G1-01-01

STD-C07 STD-D01

- 依据见 B3 S-02@1375+6444/S-04@1395+6470、SEC §12、§14。
- 定位 `apps/web/app/api/studio/works/[id]/beat-order/route.ts` → `apps/web/app/api/studio/works/[id]/submissions/route.ts` → `apps/web/lib/studio-director.ts` → `apps/web/lib/publication.ts` → `apps/web/app/studio/StudioWorkbench.tsx`
- 搜索 `reorderBeats` L432、`submitWork` L1167。
- 原包级限制针对跨 Owner 风险。复用已加固守卫，补验排序与投稿默认路径，发现越权立即修复。服务端逐请求绑定作品、项目、修订、可信主体及该动作所需的 Owner、有效成员或专项 Grant。解除后才接 reorderBeats 与提交，预检按真实资格和权利显示缺项。
- **验收**　匿名、异主 Operator、撤权、错项目均拒绝且不写。合法全序只追加一次修订，缺项、重复或旧版本拒绝。无资格不能投稿。
- [整改原件](../MAB_第五步第二阶段WP-G1-01本阶段必做事项复核与第一批闭环报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G1-01_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G1-04 · REV-G1-04-01

STD-008 DLG-008 STD-R15

- 依据见 B3 S-03@1385+6457、§13.6.1、SEC §12。
- 定位 `apps/web/app/api/studio/research-tasks/[id]/status/route.ts` → `apps/web/app/api/studio/research-tasks/[id]/events/route.ts` → `apps/web/app/api/studio/research-tasks/[id]/resume/route.ts` → `apps/web/lib/studio-research.ts` → `apps/web/app/studio/StudioWorkbench.tsx`
- 搜索 `getTaskEvents` L867、`resumeResearchTask` L583。
- 04 的直接依赖。复用已收紧的本人访问与缓存策略，查清每个端点实际覆盖，补齐缺口。status/events/resume 逐层校验 Task→Project→主体，查询也带范围，私有响应 private, no-store。将用户 PAUSE/STOP 与系统 HOLD 分离，接真实事件及 D00—D05 失败节点。 以真实任务验证同主合法续接、异主与撤权拒绝、失联恢复和重试不重复执行。无有效对象授权不得开放，不能以旧包级限制停止接线。
- **验收**　异主看不到状态、事件、快照且不可恢复。合法暂停从原检查点恢复一次，STOP 保留历史且不可续跑。费用或回执未知先对账，禁止重复执行。
- [整改原件](../MAB_第五步第二阶段WP-G1-04本阶段必做事项复核与第四批闭环报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G1-04_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-01、R-02、R-03、R-10。
