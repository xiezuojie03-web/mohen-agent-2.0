# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百四十六批 STD-I09 认识方向选择施工准入核验报告

> 日期：2026-12-18（UTC+8）  
> 仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`  
> 本报告为施工准入核验，不表示真实Owner U2选择E2E已通过。

## 一、任务与基线

- **唯一施工依据：** PLAN V5.11 §4.2第一阶段步骤1.4。
- **执行协议：** `tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md` V0.5。
- **起始main HEAD：** `750833443612c3fd6dcb5085749495b7ab00b17e`。
- **能力：** `STD-I09｜认识方向选择`；策略总表原始行序上一项STD-R14已完成，本项为第146批；下一项`STD-C06｜素材选择与权利约束`。
- **计数：** 165/308 → 166/308。
- **批次组织：** 单项核验。U2是用户认识/叙事方向决策，不等同导演方案生成、分镜生成、知识资格或作品确认；必须单独核对用户动作、持久化回执、证据边界和失败恢复。

## 二、设计依据与继承边界

- **B3稳定条款：** `B3-CL-STUDIO-001`、`B3-CL-RUNTIME-001`、`B3-CL-ACC-001`；B3 V1.42 §11.5.3（五阶段/U0—U4）、§11.5.11.3 C（认识舞台）、§11.5.11.4—§11.5.11.7及§13.6.1。
- **U2权威语义：** 用户明确采纳一个认识/叙事方向，或拒绝并返回研究补证；采纳必须收到DirectorPlan选择回执。预览、切换阶段、打开方案均不构成确认。选择结果必须绑定当前Project与研究快照；未选方案保留，不覆盖。
- **专业合同：** AGENT_CONTRACT、AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT、API_TOOL_CONTRACT §10.4、DATA_CONTRACT、SECURITY_ACCESS_CONTRACT §12、PERSISTENCE_BINDING_CONTRACT、KALC。TaskReceipt必须可回读，幂等重试不得重复副作用；Actor由服务端Session派生。
- **前序承接：** 第二步V5.04工程审计矩阵STD-I09行；第四步II-2能力级B3反向审查矩阵CSV-row-44，Blob `f9822bbd4ebcf3f0114fe118a06c1cb22baa7e9a`；步骤1.2认识域路径定位报告STD-I09项。

## 三、当前main工程事实

### 3.1 FE｜部分实现

- `apps/web/app/studio/StudioWorkbench.tsx` Blob `68369dce2026a6d193e994c1450b97eb5f8b9007`，L2101-L2159已具备A/B方案预览、采纳、取消比较、改选和返回研究补证提示；按钮受研究完成、证据接受、忙碌状态等门控。
- `choosePlan()`调用现有`POST /api/studio/director-plans/:id/select`；只有响应包含beats后才设置`adoptedPlanId`、`selectedPlan`、`directionReturned=false`。因此U2本地状态依赖下游分镜生成成功；分镜生成失败时用户的明确采纳没有独立回执。
- `directionReturned`和`adoptedPlanId`用于本地`deriveUGates`；“取消比较”仅改变前端状态，没有持久化U2退回事件。全文件检索只发现Studio调用select与panels两个POST路径，没有调用现有GET详情路由恢复selected状态的代码；刷新后的U2恢复未获证明。
- UI没有展示可回签的证据边界摘要/研究快照身份，也没有向用户呈现独立的U2 decision receipt。

### 3.2 BE｜部分实现

- `apps/web/app/api/studio/director-plans/[id]/select/route.ts` Blob `02551f77467466d0ee0797e1e4d0f7fbd8115f09`：Route有Owner资源guard、A/B白名单；若请求携带delegation_id，则按Project/source_ids申请`llm_director_h3` Grant。delegation_id目前是条件分支而非必填；无Grant时下游`generateBeats`失败关闭，但返回`plan_not_found_or_llm`，没有明确U2 HOLD/receipt。
- `apps/web/lib/studio-director.ts` Blob `9255fb5db8b26596b04df3bdd04be5a323684db3`：`selectDirectorPlan`读取A/B方案和facts，先调用`generateBeats`，成功后才一次性更新`public.director_plans.selected/beats`；没有独立U2决策写入、选择/退回事件、TaskReceipt、expected-version或幂等回执。
- `apps/web/app/api/studio/director-plans/[id]/route.ts` Blob `81023702a9268c40e3f0a9210a2a978aad189403`已有受保护GET详情，返回selected、beats及Project/Delegation/RootTask/研究快照字段；当前Studio UI没有调用它恢复已持久化选择。
- 现有创建链已绑定Project、Delegation、RootTask、research_snapshot_hash和research_source_refs；选择链应沿用服务端存储的绑定，不接受客户端改写绑定。Grant的delegation必须与plan行绑定一致。

### 3.3 DATA｜部分实现

- `supabase/migrations/202610280930_director_plans.sql` Blob `8e69144acc6baed3aa88ae448bbdfc601ceb9e80`定义`public.director_plans.selected`和`beats`当前状态；`20261108090000_director_plans_source_ids.sql` Blob `d3384c27a2aa3757612ea794857fd07c03aad91a`绑定服务端source_ids；`20261108100000_mab_m5_director_plan_project_binding.sql` Blob `6c223d2700c35f7b7f9daea7d67bdd41ff5725e6`增加Project绑定。
- `apps/web/lib/studio-director.ts`有`isDirectorPlanProjectBindingReady`运行时列检查，要求project_id、delegation_id、root_task_ref、research_snapshot_hash、research_source_refs五列齐全；当前源码有fail-closed检查，但本批未查询生产Schema。
- `public.research_events`已有研究事件表，可作为与精确RootTask绑定的U2决策事件候选；使用前必须验证root_task_ref确实指向对应research_tasks.task_id，不能仅凭字段名推断。
- 另有`20261114120000_mab_m5_director_plan.sql` Blob `a012162b537c806a440b27587eac65dddfdcd7df`定义独立的`studio.director_plans`私有隔离对象/H2决策模型；当前Live选择Route使用的是`public.director_plans`。两者不得静默合并、双写或当成同一对象；本批不改变其权威关系。
- 当前缺少独立U2决策回执、证据边界签收和方向选择历史；`selected`只是当前指针，不能单独承担完整审计。

### 3.4 E2E｜无法验证

- `tests/unit/studio-director-project-binding.test.ts` Blob `060cf894e623c389ca8cdc146395a45ba11f7194`覆盖Project/Delegation/RootTask/研究快照绑定和缺列fail-closed。
- `tests/unit/studio-director-project-route.test.ts` Blob `05b33cb743df0c8fe995e0c8814a1026061ab821`覆盖项目授权和外部处理前置；`tests/unit/studio-director-transfer-boundary.test.ts` Blob `fa93d0a915e3525c973eee06dd8f3eabce34f8fe`覆盖权利/Grant边界。
- 未发现针对select Route的U2回执、退回事件、幂等重放、刷新恢复及证据边界签收的测试；本批未运行任何测试。真实Owner登录态正向/负向E2E保持`NOT_VERIFIED`。

## 四、施工准入结论

### 4.1 准入

**准入B线FE+BE+DATA定点整改：在现有DirectorPlan选择链上补齐U2决策回执、事件与恢复。**

1. 保留现有A/B DirectorPlan、Project/Delegation/RootTask/研究快照/source_refs绑定、受控Grant和当前selected指针；不重建方向选择引擎。
2. 用户采纳时先持久化U2选择决定及回执，再执行下游beats生成；beats生成失败应返回“U2已确认、分镜生成HOLD/ERROR”的分离状态，不能抹掉用户已经作出的方向选择。
3. 用户拒绝并返回研究时，持久化`U2_RETURNED`事件/回执，保留A/B方案和旧事件；“取消比较”的本地状态不得冒充持久化返回。
4. 决策回执必须绑定plan_id、project_id、delegation_id、root_task_ref、research_snapshot_hash、research_source_refs、用户确认的证据边界摘要、选中A/B或返回动作、服务端Actor、时间、expected version/idempotency key及TaskReceipt。
5. 复用现有ResearchTask/Event或项目执行Receipt作为审计承载；只有在精确root_task_ref归属验证通过后才能写入对应事件。不得新增U2表或第二DirectorPlan真源。
6. FE在确认前展示当前研究快照、已接受的证据/缺口边界及A/B差异；确认后显示服务端回执，并通过既有GET详情/事件读取恢复已选方向。改选应追加新事件，旧决策保留。
7. 每次Grant都必须使用plan行存储的Project/Delegation/source_ids，客户端delegation_id不得替换服务端绑定；无Grant/绑定缺失返回明确HOLD，不返回模糊的成功或普通模型失败。
8. U2只确认用户的认识/叙事方向，不代表主张已成为事实、知识资格PASS、G5签发、作品Revision确认或U3/U4完成。

### 4.2 不准入/保持HOLD

- 不重建DirectorPlan、H1/H2/H3或Agent方向生成引擎；不新增表/Schema/Migration/RLS/GRANT/独立决策服务。
- 不把`public.director_plans`与`studio.director_plans`私有隔离对象静默合并、双写或相互推断；不改变现有Owner/Project授权边界。
- 不允许前端本地`adoptedPlanId`、按钮点击、预览或分镜生成成功替代U2服务端决策回执。
- 不允许beats生成失败覆盖/抹除已持久化的U2选择；不允许无证据的返回、改选或重复提交覆盖旧决策事件。
- 本批不执行生产查询/写入、测试、Gate、Runtime、Provider调用或部署；85项NOT_VERIFIED、G229 G_HOLD_RETAINED及其他HOLD/DEFER继续。

### 4.3 Owner决策边界

- U2采纳/退回、证据边界摘要、DirectorPlan精确绑定和事件回执均由B3定义，本批不新增Owner产品决策。
- 若要求将`public.director_plans`与`studio.director_plans`改为统一真源，须另行专项审议；本批不擅自裁定两者合并。

## 五、整改完成验收标准

1. 用户明确采纳A/B后，即使beats生成失败，仍能回读U2决策和独立下游状态；拒绝返回研究也有真实回执。
2. U2回执完整绑定Project/Delegation/RootTask/研究快照/source refs和证据边界摘要；Actor由服务端Session派生。
3. 选择、返回、改选和幂等重放均产生可追溯、无重复副作用的事件；旧方案和旧决策历史不被覆盖。
4. 刷新/重新进入Studio后，通过真实GET/Event回读恢复selected、U2状态和下一合法动作；不依赖React本地状态。
5. 跨Owner/Project、旧/空Project绑定、Delegation不匹配、Grant缺失、快照过期、版本冲突和Provider失败均失败关闭并显示准确原因。
6. A/B比较与U2摘要显示精确研究快照、证据边界、未解决缺口和来源引用；不能把方案观点显示成已证明事实。
7. 获授权隔离环境完成Owner正向采纳、拒绝返回、改选、刷新恢复、幂等重放、跨Owner负向、beats失败隔离和U2/U3/U4独立性测试；真实生产E2E另按专项授权验收。

## 六、本批执行记录与下一项

- 本批为只读施工准入核验；未修改源码、Migration、数据库、权限或Owner决策；未运行测试、生产查询/写入、Gate、Runtime或部署。
- **准入状态：** `ADMIT_B_LINE_U2_DECISION_RECEIPT_AND_RESTORE_REUSE_DIRECTOR_PLAN_AND_RESEARCH_EVENTS; HOLD_NEW_SCHEMA_AND_ENGINE; KEEP_85_NOT_VERIFIED; KEEP_G229_G_HOLD`。
- **计数：** 166/308。
- **下一项：** `STD-C06｜素材选择与权利约束`（唯一策略总表原始行序下一项）。
- **报告路径：** `tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百四十六批1项施工准入核验报告_20261218_V0.1.md`。
