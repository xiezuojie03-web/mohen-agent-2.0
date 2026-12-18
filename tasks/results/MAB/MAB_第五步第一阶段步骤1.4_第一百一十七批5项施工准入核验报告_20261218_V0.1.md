# MAB第五步第一阶段步骤1.4｜第一百一十七批 PER-012—PER-016 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`3b32567c7c95ce81faadacc6a8da7518d3f4b5d6`
- 执行依据：PLAN V4.82 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：PER-012｜我的旅程；PER-013｜旅程阶段与Checkpoint；PER-014｜旅程分叉；PER-015｜旅程暂停与恢复；PER-016｜旅程归档
- 步骤1.4计数：123/308 → 128/308
- 策略总表原始行序下一项：PER-017｜个人札记列表

## 1. 本批结论

| 能力 | 独立结论 | 本项增量边界 |
|---|---|---|
| PER-012 我的旅程 | `ADMIT_B_DEPENDENT_ON_PER004_STC04` | P-03基础PersonalJourney聚合、Goal、用户确认Node/Edge及基础创建/读取/编辑。 |
| PER-013 旅程阶段与Checkpoint | `ADMIT_B_DEPENDENT_ON_PER012_AND_VERIFIED_SOURCE_CHECKPOINTS_STC04` | JourneyStage、阶段状态/进度/回顾及经验证的精确CheckpointRef；源模块继续拥有Checkpoint。 |
| PER-014 旅程分叉 | `ADMIT_B_DEPENDENT_ON_PER012_STC04` | JourneyBranch的parent/fork/head/status及CREATE_BRANCH/SWITCH_BRANCH。 |
| PER-015 旅程暂停与恢复 | `ADMIT_B_DEPENDENT_ON_PER012_STC04` | 用户显式PAUSE/RESUME及状态、版本、事件。不是PER-009跨工作面Resume。 |
| PER-016 旅程归档 | `ADMIT_B_DEPENDENT_ON_PER012_STC04` | 用户显式ARCHIVE/REOPEN、软归档和历史保留。 |

五项均为第5类“工程实现缺陷、设计依据完整”，不需要新增A线设计。五项共用一个PersonalJourney聚合、一个Repository、一个commands入口和一个LiveJourneyPanel；每个能力ID只实现其明确的增量操作，不得按能力重复建表、Repository、服务或状态机。P-03由STC-04负责开发，MAB不接管，STC-06只负责最终集成验证。

## 2. 共同权威依据

- 第四步I-2批次39项能力级B3设计依据矩阵V1.0，Blob `bdd530df8c8b7b4b175137dae7d7359f1bee4f26` CSV-row-7—11：PER-012—PER-016均为第5类；当前FE/BE/DATA/E2E未形成真实Live闭环。
- B3 V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee` §11.7.10—§11.7.11.6：定义PersonalJourney、Goal、Node、Edge、Branch、Stage、CheckpointRef、UnresolvedQuestion、状态/命令、事件、幂等、版本和安全边界；Journey以单一`personal.journeys`聚合和`journey_state` JSONB表达，命令入口统一，领域事件追加写入。
- API_TOOL_CONTRACT，Blob `f21fdd2c134726bda7adfae4b25fd6a183438942` §10.1：Journey是Personal Space用户管理的逻辑对象；Agent候选不是用户确认的正式Journey Node/Edge/Branch/Stage。
- PERSISTENCE_BINDING_CONTRACT，Blob `ba9b1ef96a94f10086bb63821dce52d900ac598b` §6.1/§6.5：个人Journey状态与源模块状态分离；CheckpointRef只引用源模块Checkpoint，不复制源对象或源业务状态。
- SECURITY_ACCESS_CONTRACT，Blob `98839d2246689c31f6afcf36870119ff75db1802` §12.1—§12.5：可信Principal、Owner隔离、默认私有、PersonalDataGrant默认DENY、用途/范围/动作/期限及撤回约束。
- Personal Space技术规范V1.1，Blob `715b6381b6eb4c0c55ed24ab32928431156370ad` §8.2—§8.5：Journey由用户管理；阶段、分叉和Checkpoint关联不得替代源模块真实状态，Agent只可提出待确认候选。

## 3. 当前main工程证据

以下源码Blob在本批起始HEAD均已直接读取：

- `apps/web/app/personal/components/LiveRegionPanels.tsx`，Blob `7fea4790cae1d43b03c117cc7186879fe2fe7328` L147-L174：LiveJourneyPanel明确HOLD；无真实Journey列表、阶段、分叉、暂停/恢复或归档操作。
- `apps/web/app/personal/components/JourneyPanel.tsx`，Blob `e2645d9b679f26a637e4e07167140aa11c19afe3`：展示Demo Journey及本地状态按钮，不是Live服务端实现。
- `apps/web/lib/personal-space.ts`，Blob `644e69a3ec579e47c6456db2db24d00a51e37561` L84-L87/L130-L132：journey service为NOT_CONNECTED。
- `apps/web/app/lib/personal/demo-personal-repository.ts`，Blob `5595e370285b3f174dc669b400e2519b99f396ec`：addJourney/setJourneyStatus修改Demo snapshot，不构成数据库持久化、Owner校验或Receipt。
- `supabase/migrations/20261208122000_personal_03_personal_objects.sql`，Blob `726f47421163edf363959e5bc9df0ef78dc84fbc`：未定义`personal.journeys`或Journey领域表；当前main tree未发现`apps/web/app/api/personal/journeys`路由或Journey Repository。
- 因此，Demo JourneyPanel的pause/resume/archive按钮不能证明PER-012—016已实现；当前没有真实Live API/PG/E2E证据。

## 4. PER-012｜我的旅程

**结论：** `ADMIT_B_DEPENDENT_ON_PER004_STC04`

1. 复用PER-004建立的P-03可信Principal、Owner隔离、事务、Receipt和追加事件基础。
2. 建立B3唯一`personal.journeys`聚合，使用`journey_state` JSONB承载Goal、用户确认Node/Edge及后续分支/阶段/问题状态；不拆成JourneyGoal、JourneyNode、JourneyEdge等独立业务表。
3. 本项只负责基础Journey创建、列表、读取、编辑和用户确认的Goal/Node/Edge；分支、Stage/Checkpoint、PAUSE/RESUME、ARCHIVE/REOPEN分别由PER-013—016负责。
4. 复用B3唯一`GET/POST /api/personal/journeys`、`GET/PATCH/DELETE /api/personal/journeys/[journeyId]`及统一commands入口；所有变更带expected_version、UUID Idempotency-Key、write_receipt和追加事件。
5. Agent提出的Node/Edge只能是待确认候选；用户明确确认前不得成为正式Journey内容。

## 5. PER-013｜旅程阶段与Checkpoint

**结论：** `ADMIT_B_DEPENDENT_ON_PER012_AND_VERIFIED_SOURCE_CHECKPOINTS_STC04`

1. 在PER-012的同一Journey聚合内实现JourneyStage、阶段状态/进度/摘要/回顾及CheckpointRef关联，不新建Stage或Checkpoint业务表。
2. CheckpointRef必须是源模块提供的TypedRef、精确Revision和可解析Checkpoint；源模块继续拥有EXP/Studio Session、Focus、Trail、Branch和Checkpoint。
3. JourneyStage是用户旅程中的阶段记录，不等于EXP/Studio源Checkpoint；CheckpointRef只建立可验证关联，不复制源模块状态。
4. EXP正式Session/Checkpoint服务尚未通过验证；Studio来源也须按源模块合同独立核验。未经验证不得创建、显示或恢复为“已验证Checkpoint”。

## 6. PER-014｜旅程分叉

**结论：** `ADMIT_B_DEPENDENT_ON_PER012_STC04`

1. 在同一Journey聚合的`journey_state.branches`中实现parent/fork/head/status。
2. 仅实现用户显式CREATE_BRANCH/SWITCH_BRANCH；分叉锚点必须是本人拥有的有效Journey head，或经验证的精确CheckpointRef。
3. 不新增Branch表/Repository/并列状态机；Agent不得自动创建或切换正式分支。

## 7. PER-015｜旅程暂停与恢复

**结论：** `ADMIT_B_DEPENDENT_ON_PER012_STC04`

1. 只实现用户显式PAUSE/RESUME Journey状态迁移、expected_version、Receipt和追加事件。
2. 复用同一Journey聚合及统一commands入口，不新增Pause/Resume表或独立服务。
3. 这是个人Journey生命周期，不是PER-009的跨工作面Personal Resume；不得通过EXP会话活动或Agent推断自动恢复。

## 8. PER-016｜旅程归档

**结论：** `ADMIT_B_DEPENDENT_ON_PER012_STC04`

1. 只实现用户显式ARCHIVE/REOPEN、软归档、历史保留及追加事件。
2. 复用同一Journey聚合；不得硬删除Journey历史、重建源模块对象或恢复已撤权/失效Checkpoint。
3. 不新增Archive表或第二套状态机；REOPEN只恢复用户自己的Journey聚合。

## 9. 共享代码边界与验收

- **唯一数据真源：** `personal.journeys` + `journey_state` JSONB + `personal.domain_events`；不为五项能力分别新建表。
- **唯一服务/Repository：** 复用P-03 Personal Experience Repository及统一API/commands入口；按能力ID分配命令增量，不建立并列Journey服务。
- **唯一Live呈现：** 由一个LiveJourneyPanel承载五项能力的真实状态与用户操作；Demo JourneyPanel不得作为验收。
- **权限与并发：** Session→Principal可信派生；双Owner隔离；expected_version CAS；UUID Idempotency-Key；write_receipts；append-only domain_events。
- **验收：** 本地隔离PG覆盖双Owner/匿名/伪造Owner/过期Session、Journey CRUD、Goal/Node/Edge、Stage/CheckpointRef、Branch create/switch、PAUSE/RESUME、ARCHIVE/REOPEN、CAS冲突、幂等重放与复用、Checkpoint缺失/Revision失效；刷新及重新登录回读一致。
- **Agent边界：** Agent候选节点/关系/阶段/分支不得自动成为正式内容；PersonalDataGrant默认DENY，G2候选生成/读取限制保持。

## 10. 保留限制与下一项

- 五项仅准入B线本地隔离PG范围；STC-04负责实现，MAB不接管开发，STC-06只做最终集成。
- 不应用生产Migration，不改生产Schema/RLS/GRANT，不访问生产DB/Storage，不执行生产HTTP/Runtime，不部署。
- G229继续G_HOLD_RETAINED；85 NOT_VERIFIED、79关系生产证据限制、H-14/H-15及生产E2E NOT_VERIFIED均不改变。
- 步骤1.4累计128/308；下一项严格按策略总表原始行序为PER-017｜个人札记列表。
