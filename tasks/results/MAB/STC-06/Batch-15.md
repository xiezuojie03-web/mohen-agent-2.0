# 15｜EXP 私有会话与路径

STC-02。只在 14 有效结果范围内展示，身份依赖 01、02。可独立核现有只读入口。

## WP-G5-02 · REV-G5-02-01 至 06

EXP-016 EXP-017 EXP-019 EXP-020 EXP-021 EXP-022 EXP-023 EXP-032

- 依据见 B3 X-02@868+6390/X-03@882+6403、B3-CL-HOST-001。
- 定位 `apps/web/app/api/explore/sessions/route.ts` → `apps/web/app/api/explore/sessions/[id]/route.ts` → `apps/web/app/api/explore/sessions/[id]/query/route.ts` → `apps/web/app/api/explore/sessions/[id]/return/route.ts` → `apps/web/app/explore/ExploreWorkbench.tsx` → `apps/web/lib/exploration-model.ts` → `tests/unit/stc02-exp-session-owner-only.test.ts`
- 搜索 `createBranch` L518。
- EXP-032 只接已有 Owner GET 元数据，origin_snapshot 不代表状态恢复。017/019 复用唯一 Host。023 只继承私有发现记录设计，不开写入。
- **验收**　异主和无权 Operator 不得读取。无 Checkpoint 不显示可续，Demo 分支不可进入 Live。H-10 数据隔离、H-12 Trail/Branch 持久化保持 HOLD。
- [整改原件](../MAB_第五步第二阶段WP-G5-02_ExploreSessionTrailBranchTransitionCheckpoint与Owner会话定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G5-02_AI辅助独立技术复核记录_20261221_V0.1.md)

仅限所列动作，既有迁移只作证据。追溯 3.2 整改条目 R-08。
