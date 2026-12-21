# 05｜Studio 委托、启动与知识缺口

STC-03。00 后处理委托。任务读取与恢复依赖 01，真实执行身份依赖 02。沿用同一 Project/Root。STD-002/003/004 继承项目入口、阶段和舞台导航，只验证关联路径。

## WP-G1-03 · REV-G1-03-01

STD-B01 STD-B04 STD-B06

- 依据见 B3 S-01@1365+6431/S-02@1375+6444、§11.5.3。
- 定位 `apps/web/app/studio/StudioWorkbench.tsx` → `apps/web/app/api/studio/research-tasks/route.ts` → `apps/web/lib/studio-research.ts` → `supabase/migrations/202610280920_research_tasks.sql`
- 搜索 `createResearchTask` L122。
- 本地文字提前确认，研究在回执前启动。让结构化 Brief、约束和精确修订进入请求指纹与快照。用户明确提交并取得持久化 U0 回执后才启动研究。
- **验收**　刷新可回读同一 Brief/Task，重复点击只启动一次，改约束使旧确认失效。拒绝、超时或未确认均不得启动。
- [整改原件](../MAB_第五步第二阶段WP-G1-03本阶段必做事项复核与第三批闭环报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G1-03_AI辅助独立技术复核记录_20261221_V0.1.md)

## WP-G1-06

STD-R01 STD-R14

- 依据见 B3 S-03@1385+6457、M5-01@6717。
- 定位 `apps/web/lib/mohen-agent/knowledge-routing.mjs` → `apps/web/lib/mohen-agent/retrieve.ts` → `apps/web/lib/mohen-agent/retrieve-formal.ts` → `apps/web/app/api/studio/research-read/route.ts` → `apps/web/lib/studio-research-read.ts`
- 搜索 `planStudioKnowledgeRoute` L12。
- 补独立只读检索及结构化缺口投影。区分合格 G5/L5 与 Owner/Project 范围 G0—G4，复用路由、事件和检查点。
- **验收**　命中合格版本可追溯且不重复生产。缺口显示阶段、原因和下一动作。越权不泄露命中，跨 Project 低层复用未证保持受限。
- [整改原件](../MAB_第五步第二阶段WP-G1-06本阶段必做事项复核与第六批闭环报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G1-06_AI辅助独立技术复核记录_20261221_V0.1.md)

仅限所列动作，既有迁移只作证据。追溯 3.2 整改条目 R-02。
