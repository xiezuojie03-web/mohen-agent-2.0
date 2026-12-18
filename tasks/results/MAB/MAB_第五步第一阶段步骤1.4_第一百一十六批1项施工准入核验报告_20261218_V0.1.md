# MAB第五步第一阶段步骤1.4｜第一百一十六批 PER-009 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`edbf4e26a640d2e7b8eef2050fcf202b7003b4e4`
- 执行依据：PLAN V4.81 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：PER-009｜恢复EXP体验
- 步骤1.4计数：122/308 → 123/308
- 策略总表原始行序下一项：PER-012｜我的旅程

## 1. 核验结论

**ADMIT_B_DEPENDENT_ON_INTEREST_JOURNEY_AND_EXP_CHECKPOINT_STC04**

PER-009继承第5类“工程实现缺陷，但设计依据完整”。B3 V1.42、EXPERIENCE_CONTRACT、API_TOOL_CONTRACT及PERSISTENCE_BINDING_CONTRACT已定义ResumeItem、CheckpointRef、RecoveryContext、RecoveryAttempt、精确TypedRef/Revision、源模块Checkpoint适配、恢复前重新核验权限/资格/权利及ReturnAnchor，不需要新增A线设计。

**准入B线依赖任务，责任归STC-04；但实际实施必须等待兴趣与Journey前置能力完成，EXP源Checkpoint通过后才能启用EXP恢复适配器。**

依赖顺序按B3 §11.7.11.6执行：PER-004—PER-007兴趣服务 → PER-012/PER-013 Journey能力 → Resume索引及已验证源适配器。策略总表原始行序仍按PER-009、PER-012、PER-013逐项核验，本批不调整308项顺序。

当前main有ExploreSession读取和OriginSnapshot返回接口，但没有可证明的EXP CheckpointRef、探索焦点/Trail/Branch持久化或Personal Resume恢复编排。**ExploreSession及origin_snapshot不能直接冒充Checkpoint。** 因此本次准入只释放未来本地隔离环境中的Resume索引/Registry/恢复编排范围；EXP源适配器保持HOLD，直到正式Session/Checkpoint服务通过源码和隔离测试核验。来源未就绪时必须显示“来源暂不可恢复”/BLOCKED，不伪造恢复成功。

## 2. 权威设计依据与依赖

- 第四步I-2批次39项能力级B3设计依据矩阵V1.0，Blob `bdd530df8c8b7b4b175137dae7d7359f1bee4f26` CSV-row-6：PER-009第5类；FE/BE/DATA部分实现、E2E无法验证；现有ExploreSession与origin_snapshot/return API可KEEP，Personal Resume索引/恢复编排需ADAPT。
- B3 V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`：
  - §11.7.10：ResumeItem、CheckpointRef、RecoveryContext、RecoveryAttempt及源对象/精确修订引用边界。
  - §11.7.11.2：Resume索引必须包含TypedRef、精确Revision、CheckpointRef、ReturnAnchor；Personal Space不拥有源模块业务状态。
  - §11.7.11.3：定义`GET/POST /api/personal/resume`、`GET/PATCH/DELETE /api/personal/resume/[resumeItemId]`和`POST /api/personal/resume/[resumeItemId]/recover`；请求/响应、expected_version、UUID Idempotency-Key、Receipt及错误码。
  - §11.7.11.4：Registry适配器必须实现resolveCheckpoint、authorizeRecovery、buildRecoveryContext、recordRecoveryAttempt；EXP仅在正式Session/Checkpoint服务通过后启用；缺适配器时显示来源暂不可恢复。
  - §11.7.11.5—§11.7.11.6：Principal/Owner隔离、逐次重核权限/资格/rights/撤权、本地隔离PG及施工顺序。
- EXPERIENCE_CONTRACT，Blob `9d001366ffaf8a262abc7883cc5885e0e15bc495` §9.3—§9.4、§10.3—§10.4：TaskReceipt的checkpoint ref不能替代源Checkpoint；现有explore_sessions/API-059未证明实现Checkpoint及完整体验状态；跨面恢复必须由用户明确触发并携带typed refs、精确revision、purpose/scope、rights/qualification refs和return anchor，目标端重新核权。
- API_TOOL_CONTRACT，Blob `f21fdd2c134726bda7adfae4b25fd6a183438942` §10.1、§10.3—§10.4：Personal Resume是目标逻辑操作；EXP Session/Focus/Candidate/Transition/Trail/Branch/ObservationState/EvidenceContext须由源模块负责，写操作须有session主体、event/idempotency/expected_session_version和COMMITTED receipt。
- PERSISTENCE_BINDING_CONTRACT，Blob `ba9b1ef96a94f10086bb63821dce52d900ac598b` §6.1、§6.2、§6.5：ResumeItem/RecoveryContext只索引源模块Checkpoint和最小摘要；EXP源对象/事件/checkpoint由Experience拥有；物理Schema、RLS和Migration应用状态仍NOT_VERIFIED。
- Personal Space技术规范V1.1，Blob `715b6381b6eb4c0c55ed24ab32928431156370ad` §4、§8.2—§8.5：恢复关联目标对象/修订、来源工作面、返回锚点和最小上下文；恢复时重新核验对象、资格与权利；不复制源正文或权限Token。

## 3. 当前main工程证据

以下源码Blob在本批起始HEAD均已直接读取：

- `apps/web/app/personal/components/LiveRegionPanels.tsx`，Blob `7fea4790cae1d43b03c117cc7186879fe2fe7328` L108-L145：LiveResumePanel仍显示HOLD，不列出可恢复项；明确要求源TypedRef、精确Revision、Checkpoint、焦点/章节位置、下一步、目标工作面和ReturnAnchor，并要求目标端重新核权。
- `apps/web/lib/personal-space.ts`，Blob `644e69a3ec579e47c6456db2db24d00a51e37561`：resume服务NOT_CONNECTED；没有Personal Resume服务状态。
- `apps/web/app/api/explore/sessions/route.ts`，Blob `ab46bbd67dcfcf750a37abbbdba7eb7e8b89e89a`：POST只创建ExploreSession并写入intent/origin_snapshot/owner_user_id；没有CheckpointRef、Focus/Trail/Branch状态或恢复摘要。
- `apps/web/app/api/explore/sessions/[id]/route.ts`，Blob `fbf79069fea09b8675d87985e451256dc0238b4c`：GET按Owner读取session_id、intent、title、archived、origin_snapshot、created_at；PATCH仅重命名/归档。
- `apps/web/app/api/explore/sessions/[id]/return/route.ts`，Blob `825ddb37c4eb4e0a62a93285ac70dd96973e36eb`：POST只读取合法origin_snapshot并返回来源锚点；不是Checkpoint解析或探索状态恢复。
- `apps/web/app/api/explore/sessions/[id]/query/route.ts`，Blob `37b88bfd99fb4034b1d21d6234920f1adc7081e6`：调用runResearch并返回decision/research_leads，没有把Focus/Trail/Branch/Checkpoint持久化到ExploreSession。
- `apps/web/app/api/explore/sessions/[id]/insight-views/route.ts`，Blob `4943cd3f57e2b6bfb30a13480c248926409cb130`：生成图见后返回graph，没有持久化为会话Checkpoint。
- `apps/web/app/api/explore/events/[id]/route.ts`，Blob `bb0b00cd4b490bdfed13fa5caa117ebab953908d`：当前失败关闭并返回423 `qualified_projection_required`，不能作为可恢复Trail/事件服务证据。
- `supabase/migrations/202610281000_explore_sessions.sql`，Blob `b7bfe557f9a9fb7b8e62d8cf9d85bd1adc1bad7a`：初始迁移只定义session_id、intent、origin_snapshot、created_at；`202610291500_explore_session_manage.sql` Blob `e0c1ef5c658f9a8f40c82b7e872c004edbb3a98f`只增加title/archived。两份迁移不包含Checkpoint/Focus/Trail/Branch字段；也不能单独据此推断当前生产PG完整Schema。
- `apps/web/app/api/studio/research-tasks/[id]/resume/route.ts`是Studio ResearchTask续跑，不是Personal Space的EXP Resume；`apps/web/app/api/internal/self-test-resume/route.ts`是Preview建设期自检通道，不是普通用户恢复服务。

## 4. B线准入范围（依赖兴趣/Journey及EXP源Checkpoint、责任STC-04）

1. **Personal Resume索引：** 在前置P-03能力完成后，按B3建立ResumeItem索引和读取/创建/更新/软删除逻辑；每条可恢复记录必须同时具备source_surface、TypedRef(source_type/source_id/source_revision)、CheckpointRef、必要恢复摘要、next_step和合法ReturnAnchor。不得只凭ExploreSession ID、浏览历史、浏览器URL或猜测的M5 task ID创建可恢复记录。
2. **Registry适配器：** 建立personal-resume-source-registry；适配器必须实现resolveCheckpoint、authorizeRecovery、buildRecoveryContext、recordRecoveryAttempt。源模块继续拥有ExploreSession、Focus、Trail、Branch和Checkpoint；Personal Space只保存引用、最小摘要及恢复尝试，不复制EXP正文或业务状态。
3. **EXP适配器启用门：** 只有EXP正式Session/Checkpoint服务在当前main中具备可核验的CheckpointRef、读取/恢复能力和隔离测试后，才允许注册/启用EXP adapter。当前session GET和origin return仅可用于读取源元数据/合法返回锚点，不可将origin_snapshot当作Checkpoint；在Checkpoint缺失时返回SOURCE_NOT_READY/RECOVERY_BLOCKED，前端显示来源暂不可恢复。
4. **恢复编排：** 用户显式发起恢复；目标端逐次重核Owner/Principal、Project/Membership、Grant（如涉及Agent）、consumer/purpose/scope、精确Revision、资格、rights和撤权；只返回最小RecoveryContext与站内ReturnAnchor。源Revision变化或权限/权利失效时BLOCKED，不静默切换latest、不复活失效对象。
5. **API：** 复用B3唯一Resume逻辑操作：GET/POST `/api/personal/resume`、GET/PATCH/DELETE `/api/personal/resume/[resumeItemId]`、POST `/api/personal/resume/[resumeItemId]/recover`；创建/命令带UUID Idempotency-Key，更新/恢复带expected_version；UNKNOWN_COMMIT_RESULT先查write_receipts，不盲重试。不得为EXP另建第二套Resume API。
6. **FE：** LiveResumePanel显示真实Resume索引、来源工作面/对象修订/焦点位置/下一步/ReturnAnchor及恢复状态；无Checkpoint时明确显示不可恢复及原因，不把ExploreSession元数据或Demo ResumePanel显示为可恢复项。
7. **前置顺序：** 按B3 §11.7.11.6，先完成PER-004—PER-007兴趣能力，再完成PER-012/PER-013 Journey能力，最后实施Resume索引及已验证源适配器。本批只按策略表原始行序完成PER-009准入核验，不改变308项行序；前置能力未完成时不得启动PER-009实际实现。
8. **验收：** 合法TypedRef/精确Revision/CheckpointRef/ReturnAnchor；双Owner/匿名/伪造Owner/过期Session/Grant撤回/Revision失效/来源不可用/Checkpoint缺失均有本地隔离PG负测；恢复前重核权限/权利/资格；刷新后Resume索引和RecoveryAttempt一致；源模块状态不被Personal Space复制或覆盖。

## 5. 不准入事项与限制

- 不准入A线；B3 V1.42已定义Resume对象、API、Registry适配器、安全、依赖顺序和验收。
- 不将ExploreSession、origin_snapshot、浏览历史、Focus前端状态或浏览器URL直接当作Checkpoint；当前EXP adapter保持HOLD。
- 不复制ExploreSession/ExplorationTrail/Branch/Focus/EvidenceContext源正文或业务状态；不创建第二套EXP Session/Checkpoint真源。
- 不提前于PER-004—PER-007及PER-012/PER-013启动实际Resume实现；不把Studio Resume、自检Resume混作Personal Resume。
- 仅本地隔离PG；不应用生产Migration，不改生产Schema/RLS/GRANT，不访问生产DB/Storage，不执行生产HTTP/Runtime，不部署。
- G229继续G_HOLD_RETAINED；85 NOT_VERIFIED、79关系生产证据限制、PersonalDataGrant默认DENY及生产E2E NOT_VERIFIED继续保持。

## 6. 最终结论与自检

**ADMIT_B_DEPENDENT_ON_INTEREST_JOURNEY_AND_EXP_CHECKPOINT_STC04**

- 准入范围：B线依赖任务；先兴趣PER-004—PER-007，再Journey PER-012/PER-013，再Resume索引及EXP已验证源适配器；责任归STC-04。
- 当前EXP Session/OriginSnapshot API不构成Checkpoint；EXP source adapter保持HOLD，缺失时显示SOURCE_NOT_READY/RECOVERY_BLOCKED。
- [x] Resume只索引源Checkpoint，不复制EXP状态或正文。
- [x] 每次恢复重新核验Owner/Principal/Revision/资格/rights/撤权。
- [x] 前置兴趣/Journey完成前不启动实际Resume实施。
- [x] 下一项按策略总表原始行序为PER-012｜我的旅程。
