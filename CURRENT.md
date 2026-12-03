# CURRENT｜墨痕 2.0 当前工程状态

更新时间：2026-12-03（UTC+8）
唯一仓库：xiezuojie03-web/mohen-agent-2.0
唯一分支：main
当前施工计划：tasks/implementation/MAB/PLAN.md V1.50
当前阶段：MAB阶段B｜B4已完成，下一任务为B5

## 1. 当前授权与状态

本轮Owner授权范围仅为B4施工顺序、批次与回归依赖整合。B4已在阶段B唯一总报告V1.1 §13完成C0—C6、40项B3 Mapping、R-01—R-13、依赖/阻塞及阶段C交接矩阵，并通过PLAN V1.50 §7.1规定的B4自检。未启动B5、H3/H4或阶段C；未执行任何C批次施工或R-01—R-13新测试。

| 工作项 | 当前状态 | 说明 |
|---|---|---|
| H1工程实施 | COMPLETE | H1报告V1.0及代码/Migration存在于main |
| H-17通知身份隔离与生命周期 | PASS / CLOSED | H2证据完整继承；不重复测试 |
| H-18历史空间证据服务 | PARTIAL / BLOCKED_REAL_DATA | 受控服务、空数据、隔离Fixture、权限与topic-scoped统计通过；生产真实主张0、关联0、空间适用证据0，PostGIS未安装 |
| H2总体 | PARTIAL | H-17闭合；H-18真实数据正向验收未满足条件 |
| B0 | PASS | 本轮融合后再核验通过 |
| B1 | PASS_WITH_LIMITATIONS | 原38项继承并增量Mapping，总计40项 |
| B2 | PASS_WITH_LIMITATIONS | 双轴分类与授权边界已核验 |
| B3 | PASS | 施工图V1.4；七项标准全部PASS（基础工程范围；高级空间能力条件性开放） |
| B4 | PASS | 唯一阶段B总报告V1.1 §13；C0—C6与R-01—R-13整合完成；仅施工组织准出 |
| H3跨系统回归 | NOT_READY / NOT_AUTHORIZED | H-18真实数据正向验收未完成；不得启动 |
| B5 | NOT_STARTED | PLAN V1.50 §7.1下一任务；本轮未启动 |
| 阶段C | NOT_AUTHORIZED | 须B5完成、Owner签署阶段B，并另获Owner独立启动授权 |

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

## 4. B3最终准出证据

- 唯一施工图册：`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`，内容版本V1.4。
- 阶段B唯一总报告：`tasks/results/MAB/墨痕_全平台统一工程交接审查与实施基线_20261201_V1.1.md` §10.9。
- H-17：PASS/CLOSED；H2隔离PG17/HTTP/Chromium真实双账户证据继承，不重复测试。
- H-18：PARTIAL/BLOCKED_REAL_DATA；只阻断依赖真实空间数据/几何方法的高级能力启用，不阻断基础空间观察/空态/受控读取/缺失信息披露/未验证几何不渲染。
- 七项标准：产品设计、设计关系、系统支撑（基础范围）、工程可执行（基础范围）、视觉行为、追溯治理、未决事项受控，全部PASS。
- H-18条件性责任：真实来源/版本/定位/权利、主张—证据关联、空间适用性、方法/有效范围/控制依据/坐标参考/精度/不确定性及生产正向验证；PostGIS/几何验证/地图投影另行评估。禁止补造坐标/控制点/精度/历史边界、强制套合或擅自安装PostGIS/回填生产数据。

## 5. 下一步边界

B4已通过，PLAN V1.50 §7.1下一任务为**B5｜阶段B整合、自检与Owner签署**。本轮未启动B5。B5完成执行方自检后提交Owner审核；只有Owner明确签署唯一阶段B工程交接基线，才能标记`STAGE_B_SIGNED / OWNER_APPROVED`。阶段C仍须Owner另行独立授权，B4/B5均不自动启动阶段C。

**当前结论：B0 PASS；B1/B2 PASS_WITH_LIMITATIONS；B3 PASS；B4 PASS；H-17 PASS/CLOSED；H-18 PARTIAL/BLOCKED_REAL_DATA；H2 PARTIAL；B5 NOT_STARTED；阶段C NOT_AUTHORIZED。**
