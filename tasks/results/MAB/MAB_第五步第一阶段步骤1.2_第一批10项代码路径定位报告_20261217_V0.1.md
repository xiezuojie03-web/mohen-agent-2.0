# MAB第五步第一阶段步骤1.2｜第一批10项代码路径定位报告

- 日期：2026-12-17（UTC+8）
- 版本：V0.1
- 状态：BATCH_1_10_OF_121_PATHS_LOCATED_WITH_REMAINING_GAPS
- 唯一施工计划：`tasks/implementation/MAB/PLAN.md` V3.60 §4.2第一阶段步骤1.2
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 本批起始HEAD：`8c4c28baec472879b51491b17064c2283ffd706f`
- 唯一策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`（写入前Blob SHA `bfd47767a6bc4f51b96ca35a29e70c5d3d9f6168`）

## 1. 范围核定

策略总表308项中，第5类共170项。代码路径字段统计为：

| 状态 | 数量 | 本步骤处理 |
|---|---:|---|
| `REPO_PATH_LOCATED` | 49 | 已有直接仓库路径，不重复定位 |
| `MODULE_REFERENCE_ONLY_PATH_RESOLUTION_REQUIRED` | 81 | 本步骤须下钻到具体文件/代码段 |
| `NO_DIRECT_CODE_PATH_EVIDENCE_TARGETED_LOCATOR_REQUIRED` | 40 | 本步骤须补齐直接路径证据 |

因此，本步骤目标为 **81 + 40 = 121项**。现有40项“缺少直接路径证据”全部包含在121项目标内，不是额外加算为161项。后续按能力ID去重；49项既有直接路径证据不重复定位。

本批按策略总表原行序完成前10项：GL-003、GL-006、GL-007、GL-008、GL-009、GL-010、GL-012、GL-015、HOM-003、HOM-004。本批不修改应用代码，不执行API/数据库/权限/生产操作；代码路径定位不等于能力实现或验收PASS。

## 2. 逐项直接路径证据

| 能力ID | 能力 | FE直接路径 | BE直接路径 | DATA/边界路径 |
|---|---|---|---|---|
| GL-003 | 当前工作面识别 | `apps/web/app/components/GlobalNav.tsx#L34-L40,L285-L304`；`apps/web/app/components/MobilePrimaryNav.tsx#L16-L28` | `GlobalNav.tsx#L34-L40`（pathname/Host Adapter上下文；不据此推定独立后端服务） | 路由派生，无独立导航数据对象 |
| GL-006 | 搜索反馈与恢复 | `GlobalNav.tsx#L159-L174` | `apps/web/app/api/search/route.ts#L8-L21`；`apps/web/lib/mohen-agent/retrieve.ts#L13-L17` | 请求反馈为临时状态，无独立搜索持久化对象 |
| GL-007 | 全局通知入口 | `GlobalNav.tsx#L51-L53,L177-L210,L323-L342,L411-L438` | `apps/web/app/api/notifications/route.ts#L52-L80`；`packages/data-access/src/notification-repository.mjs#L19-L56` | Repository `#L6-L11,L37-L55`；迁移 `supabase/migrations/20261203093956_h1_notifications_spatial_evidence.sql#L34-L75,L77-L124` |
| GL-008 | 通知已读管理 | `GlobalNav.tsx#L213-L254,L411-L438` | `notifications/route.ts#L82-L120`；`notification-repository.mjs#L59-L82` | 同一Repository更新路径及H1迁移RLS约束 |
| GL-009 | 通知异常恢复 | `GlobalNav.tsx#L177-L210,L419-L426` | `notifications/route.ts#L48-L80` | 请求级异常状态；通知真源沿用既有表 |
| GL-010 | 账户入口与身份摘要 | `GlobalNav.tsx#L34-L54,L343-L360,L441-L479` | `apps/web/app/api/session/me/route.ts#L7-L34` | 使用当前用户身份字段；等级/等级申请聚合缺口保留 |
| GL-012 | 账户退出 | `GlobalNav.tsx#L256-L274,L441-L463` | `apps/web/app/api/auth/logout/route.ts#L7-L15` | `supabase/migrations/20261103095024_mab_web_session_revocation.sql#L1-L46`（候选迁移，生产应用仍须专项授权） |
| GL-015 | 授权状态可见 | `apps/web/app/personal/MyAccessPanel.tsx#L51-L90,L194-L230` | `apps/web/app/api/personal/access/route.ts#L28-L36`；`apps/web/app/api/personal/grants/route.ts#L73-L84,L86-L152`；`packages/data-access/src/personal-grant-repository.mjs#L52-L126` | `supabase/migrations/20261208121000_personal_02_grant_and_audit.sql#L80-L154` |
| HOM-003 | 多主题内容发现 | `apps/web/app/components/HomeDiscoveryStage.tsx#L130-L184,L273-L277` | `apps/web/app/actions/home-feed.ts#L19-L44`；`apps/web/lib/home-perspectives.ts#L29-L96,L138-L175` | G5摘要读取；Live逐卡集合尚未接入 |
| HOM-004 | 主题/作品卡片浏览 | `HomeDiscoveryStage.tsx#L85-L100,L130-L184,L273-L277` | `home-feed.ts#L19-L44`；`home-perspectives.ts#L120-L175` | Live卡片集合未形成；当前Live显式使用空数组 |

## 3. 本批源码Blob核验

以下Blob SHA对应本批读取的main源码；路径和行号均以这些Blob为准。

- `apps/web/app/components/GlobalNav.tsx` — `445599b78908d0cf774965cbf38b7e2e8548e3f5`
- `apps/web/app/components/MobilePrimaryNav.tsx` — `b7676b78c5a982f0e42375d233cf0c9e49f343d1`
- `apps/web/app/api/search/route.ts` — `889350f839b7a98a459ead813aeb2c7274087c63`
- `apps/web/lib/mohen-agent/retrieve.ts` — `79ba042c6966a2e49d0f2f250c7b4d3fb9e8c8b9`
- `apps/web/app/api/notifications/route.ts` — `659a79f3814ea203fdfd736d00e601f2168470ce`
- `packages/data-access/src/notification-repository.mjs` — `86a57e800305db58e7854ec7d90bfc4b194967b5`
- `supabase/migrations/20261203093956_h1_notifications_spatial_evidence.sql` — `9012cbabb3491e89274df5ba88de198808306737`
- `apps/web/app/api/session/me/route.ts` — `582bbe2d9667228ad78c7e315c6c99f21b69b112`
- `apps/web/app/api/auth/logout/route.ts` — `c745d8fac0a03fdb9d7eadb6285efa2bf83873c0`
- `supabase/migrations/20261103095024_mab_web_session_revocation.sql` — `2792387a4f86d1924df3f27393c941a354a3c8f6`
- `apps/web/app/personal/MyAccessPanel.tsx` — `e14e15facc32a9fd159fbbc0444045756cb52a1a`
- `apps/web/app/api/personal/access/route.ts` — `8d9cdb301acbf2343f70362d1d8c293fd3dcf0c1`
- `apps/web/app/api/personal/grants/route.ts` — `2d57976e3929be70a4979ea8d2e89e18166f2fed`
- `packages/data-access/src/personal-grant-repository.mjs` — `f63da0a5b3bca266a4067b716a5cbe89e1e53b1c`
- `supabase/migrations/20261208121000_personal_02_grant_and_audit.sql` — `9bdbe3e1852a30eae9b52eb571f066d5355a8eba`
- `apps/web/app/actions/home-feed.ts` — `8530ecca4e37a4ca5c92b4a720326f0cd592b9cb`
- `apps/web/lib/home-perspectives.ts` — `bff8fa825fbbeeabce3ab91c5aa548aa694cdee4`
- `apps/web/app/components/HomeDiscoveryStage.tsx` — `76833f4e1f0047ea182af0cc3b24fb3372cfef12`

## 4. 定位结论与保留缺口

1. **10/10项已找到直接仓库路径。** 对应策略总表行的`code_path_locator_status`更新为`REPO_PATH_LOCATED`，并在FE/BE/DATA证据字段及来源谱系中回写本报告指针。
2. **定位不等于实现完成。** GL-006前端仍未读取API返回的`degraded`并区分失败与空结果；GL-007通知事件源目前只证明执行回执触发路径；GL-009未见面板内显式重试按钮；GL-010缺用户等级/等级申请聚合；GL-012撤销迁移仍标注候选，生产激活状态未核验；GL-015保留Grant激活HOLD及生产迁移授权限制；HOM-003/HOM-004 Live逐卡内容集合仍为空。
3. GL-003的工作面识别由路由和Host Adapter上下文实现；本批没有据此推定存在独立后端工作面解析服务，也没有新增数据模型建议。
4. 原有HOLD、NOT_VERIFIED、G-HOLD、E2E无法验证及专业Gate状态均不改变；本批未开展真实生产运行验证。

## 5. 本批执行边界

- 仅读取当前main源码、策略表对应行及其现有证据字段。
- 未修改任何应用代码、API、Schema/Migration定义、RLS/GRANT、Storage、Runtime、生产数据或部署。
- 未执行功能测试或生产验证；本批结果只证明代码路径可定位，不证明功能通过。
- 后续批次继续按策略总表原行序，每批不超过10项，完成后立即写入报告、策略行、CURRENT、AUTHORITY_INDEX及progress。
