# CURRENT｜墨痕 2.0 当前工程状态

更新时间：2026-12-03（UTC+8）
唯一仓库：xiezuojie03-web/mohen-agent-2.0
唯一分支：main
当前施工计划：tasks/implementation/MAB/PLAN.md V1.49（本轮不修改PLAN）
当前阶段：MAB阶段B｜H2专项测试已执行，结论PARTIAL

## 1. 当前授权与状态

Owner已明确授权H2仅处理H-17/H-18专项真实测试、直接缺陷修复和必要证据同步。本轮未启动H3、H4、B3重新验收、B4、B5或阶段C。

| 工作项 | 当前状态 | 说明 |
|---|---|---|
| H1工程实施 | COMPLETE | H1报告V1.0已签发；H1代码和Migration存在于main |
| H-17通知身份隔离与生命周期 | PASS / CLOSED | 两个真实注册测试账户、实际Session、Receipt触发、GET/PATCH、双向越权拒绝、幂等、已读生命周期、GlobalNav切换与失效账户401均通过隔离PG17/HTTP/Chromium测试 |
| H-18历史空间证据服务 | PARTIAL / BLOCKED_REAL_DATA | 认证API、空数据、隔离Fixture、证据关系语义和运行角色权限验证通过；生产真实主张0、关联0、空间适用证据0，PostGIS未安装 |
| H2总体 | PARTIAL | H-17闭合；H-18真实数据正向验收未满足条件 |
| H3跨系统回归 | NOT_READY / NOT_AUTHORIZED | H-18未闭合，B3仍PARTIAL；不得启动 |
| B3 | PARTIAL（未变化） | H-17专项关闭不等于B3七项标准全部通过；本轮未进行B3重新验收 |
| B4 | HOLD / NOT_STARTED | 不启动 |
| B5 | NOT_STARTED | 不启动 |
| 阶段C | NOT_AUTHORIZED | 不启动 |

## 2. H2工程与CI基线

- H2测试与Migration提交：`449979ab7688686e527844fa7bc6b0e3bc0d4af3`。
- Migration文件名与Supabase远端版本对齐后的提交：`4f049ae01712cd7429a59d842c899b0206070d44`。
- H2 Migration：`supabase/migrations/20261203104507_h2_spatial_evidence_coverage_scope.sql`；Supabase Migration Ledger已登记并验证函数定义已更新。
- 主CI运行 `47089622097`：PASS。
- 隔离PG17数据库回归运行 `47089622216`：PASS。
- 隔离HTTP/Chromium运行 `47089622117`：PASS，29项中28 PASS、1项既有Storage配置测试SKIPPED；H2新增H-17/H-18两项均PASS。
- H2报告：`tasks/results/MAB/H2_H17_H18专项真实测试与闭合验证报告_V1.0.md`。

## 3. 生产数据库真实状态

Supabase项目 `fwrhxddcpkibsnmddcfl` 已应用H1与H2 Migration。H2只修正只读服务的topic-scoped覆盖统计，没有写入或回填生产业务数据。

| 数据对象 | 当前真实记录数 |
|---|---:|
| `public.notifications` | 0 |
| `studio.execution_receipts` | 27 |
| `world.entities` | 106 |
| `world.historical_space_claims` | 0 |
| `world.historical_space_claim_evidence` | 0 |
| `evidence.material_evidence` | 177 |
| `spatial_applicability IS NOT NULL` | 0 |
| PostGIS | 未安装 |

- `mohen_app_runtime.rolbypassrls=false`；无有效Session Token时`current_app_user_id()=NULL`，通知可见行数0。
- `public.notifications` RLS ENABLED + FORCED；应用角色无INSERT权限。
- 应用角色不能直接SELECT `world.historical_space_claim_evidence`，但可EXECUTE `world.read_historical_space_evidence(text)`。
- H2 Migration已在生产登记；函数所有者为postgres；生产数据计数与Migration前一致。

## 4. 未完成事项与准入边界

1. H-18真实数据正向验收BLOCKED：必须先具备真实历史空间主张、真实证据关联、来源及版本、原始定位、来源权利、空间适用性和不确定性资料；不得以Fixture或推断补造生产数据。
2. PostGIS未安装；真实数据到位后，仍需独立评估空间扩展、坐标参考、几何验证和地图投影需求，不得把文字位置转为坐标。
3. Vercel生产托管浏览器测试NOT_RUN：H2测试在隔离Next.js/PG17/Chromium环境完成；本轮未触发生产部署。
4. 当前会话只有GitHub远端仓库工具，没有本地checkout；本地工作树状态NOT_VERIFIABLE。远端main提交SHA可核验。
5. 另有5张无RLS表的Supabase安全顾问告警，已作为独立风险记录；本轮未修改其权限。

## 5. 下一步边界

下一步不是H3。先解决H-18真实历史空间数据及其来源、权利和数据责任问题；真实数据与必要空间能力条件满足后，再对H-18进行生产数据正向验证。只有H-18闭合且Owner另行授权，才可评估H3。

**H2结论：PARTIAL。H-17：PASS/CLOSED。H-18：PARTIAL/BLOCKED_REAL_DATA。B3：PARTIAL（未变化）。H3：NOT_READY。**
