# 15｜EXP 私有会话与路径

STC-02。只在 14 有效结果范围内展示，身份依赖 01、02。可独立核现有只读入口。

**依赖与并行**　依赖14有效结果，真实持久化另需01/02。布局可独立。

**主责能力（9）**　EXP-016 EXP-017 EXP-019 EXP-020 EXP-021 EXP-022 EXP-023 EXP-024 EXP-032

**[已有实现与余项](README.md#reuse)**　已有 explore_sessions 创建、读取、查询和返回路由，创建写入本人归属与来源快照。核实真实轨迹、分支、发现写入及重开，不重复建会话。

**整卡准出**　核双组件、偏好、轨迹、分支、发现写入、回退、异主隔离与刷新。向17提供本人检查点，18处理跨面返回。 内存分支、URL或Demo存储不能证明Live持久恢复。资格失效须降级。 按[统一准出](README.md#card-close)核对本卡每项适用证据，未通过列余项。

## WP-G5-02 · REV-G5-02-01 至 06

<a id="wp-g5-02-scope"></a>

**施工承接**　主核 9 项。原复核 PASS_WITH_LIMITATIONS，仅限原范围。按[承接规则](README.md#wp-use)核当前差额。

- 核补充范围｜EXP-023
- 定点整改｜EXP-016 EXP-017 EXP-019 EXP-020 EXP-021 EXP-022 EXP-032
- 追溯不增项｜EXP-024

**本轮补充的对象、动作及验法**（受上列准入边界约束，不追改原复核）

- EXP-024｜X-02/03，沿获准焦点继续探索，核分支归属与原路径返回；无权对象不得沿旧会话继续。

**原整改与关联范围**　EXP-016 EXP-017 EXP-019 EXP-020 EXP-021 EXP-022 EXP-023 EXP-032

- 依据见 B3 X-02@868+6390/X-03@882+6403、B3-CL-HOST-001。
- 定位 `apps/web/app/api/explore/sessions/route.ts` → `apps/web/app/api/explore/sessions/[id]/route.ts` → `apps/web/app/api/explore/sessions/[id]/query/route.ts` → `apps/web/app/api/explore/sessions/[id]/return/route.ts` → `apps/web/app/explore/ExploreWorkbench.tsx` → `apps/web/lib/exploration-model.ts` → `tests/unit/stc02-exp-session-owner-only.test.ts`
- 搜索 `createBranch` L518。
- EXP-032 只接已有 Owner GET 元数据，origin_snapshot 不代表状态恢复。017/019 复用唯一 Host。023 只继承私有发现记录设计，不开写入。
- **验收**　异主和无权 Operator 不得读取。无 Checkpoint 不显示可续，Demo 分支不可进入 Live。H-10 数据隔离、H-12 Trail/Branch 持久化保持 HOLD。
- [整改原件](../MAB_第五步第二阶段WP-G5-02_ExploreSessionTrailBranchTransitionCheckpoint与Owner会话定点审查报告_20261220_V0.1.md) · [独立复核](../MAB_第五步第三阶段_WP-G5-02_AI辅助独立技术复核记录_20261221_V0.1.md)

上述WP限制仅适用于原整改动作，既有迁移只作证据。追溯 3.2 整改条目 R-08。
