# 墨痕 PDW-02｜Studio工作空间重构正式入口

> 正式入口编号：PDW-02-20261127-01  
> 现行内容版本：V1.1（PDW-02正式收口；五层交接自检PASS_WITH_NOT_RUN；Owner认可Studio V0.2原型基线）

> **2026-12-10现行效力澄清：** 本文件是PDW-02设计研究、方案比较、历史原型和Owner裁决的沿革档案，不是本轮STC-03的屏幕级施工入口。凡本文件中与PDW-06 R4及B3 V1.21 §11.5.1—§11.5.11不一致的旧描述，均只保留历史证据效力，不得作为当前施工指令。特别包括§3/§4/§11.2/§11.5.1—§11.5.2中的旧三工作区、左中右栏、四阶段/旧阶段轴、手机三工作区切换，以及§13.6中尚待Owner体验裁决的固定并列/自由拖动提案；这些内容不得覆盖R4的单一中心舞台、五阶段、按需资料抽屉和全局墨痕唯一对话入口。§31所记Studio V0.2仅是PDW-02阶段签收原型，现已由PDW-06 R4全平台最终整合原型取代，不再是现行最终视觉基线。当前唯一屏幕级施工入口为GitHub main中的`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`内容版本V1.21 §11.5.1—§11.5.11；现行体验为单一中心视觉舞台＋五阶段旅程＋按需项目资料抽屉＋唯一全局墨痕。不得恢复旧三栏、独立聊天区域或未经R4确认的面板布局提案。  
> 历史首轮工程只读审查基线：GitHub main 7ebacda9a9c3f718778462b87c2d8fad21006e5f；历史继承核验基线：main@99f004c99cff2003917f6321061b68d38cd8d486
> 本轮定向补强执行起始基线：main@d28b3f98c622fa84a7bf15f7f50f1db469ba9045；本轮最终原型Blob SHA：5d5befb2c47039f3b83c3fbc31f49d3553db78b1；原型最新提交：7aef47b42efb31e6a93022ff96ca59adf713ab42  
> 审查日期：2026-11-29（本轮源码复核与原型定向补强）  
> 原自检诊断状态：**PASS_WITH_GAPS / OWNER_REVIEW_REQUIRED**  
> PDW-02整体状态：**CLOSED / DESIGN_COMPLETE / HANDOFF_READY / OWNER_APPROVED / IMPLEMENTATION_NOT_STARTED**  
> 本轮收口基线：Studio V0.2原型Blob SHA 3034b6964a0c03da6c737ab2dbff96793e5a963a；原型提交104f890ae72e176327f405e35c220c62a0b3df4d。  
> 范围：设计交付收口与技术材料自检；未修改Studio业务代码、数据库、API、权限、CI或部署。

## 1. 既有自检诊断结论（保留为设计输入）

| 维度 | 结论 | 判断 |
|---|---|---|
| 设计完整度 | PARTIAL | 桌面三工作区和四阶段主线已存在，但项目、研究、知识资产、作品编辑与恢复尚未构成连贯的创作环境。 |
| 工程实现度 | PARTIAL / P0_BLOCKED | 项目、研究、来源获取、生产调用、导演方案、修订、审核和WATCH读取均有真实代码；关键Schema与云端资格链存在阻断。 |
| 运行验证 | NOT_RUN | 当前没有与本次main基线一致的READY部署；未能进行当前main的登录浏览器实测。数据库只读Schema与数量核验已完成。 |
| Studio真实生产闭环 | NOT_PASS | 不能据现有证据认定用户可以在当前云端环境稳定完成从自然语言委托到WATCH发布消费的全流程。 |

**最终判定：PDW-02 = PASS_WITH_GAPS / OWNER_REVIEW_REQUIRED。**

该状态只表示本轮自检已形成可追溯的设计—代码—数据库差距判断和后续施工建议；不表示Studio工程完成、生产闭环通过、数据库迁移获批或云端运行PASS。

### 核心结论

1. Studio并非空壳。项目管理、Agent研究、来源候选、合法原件保存、D00—D05生产调用、A/B导演方案、分镜生成、作品修订、Admin审核与WATCH消费已有真实代码和持久化模型。
2. 现有能力没有被组织成完整的创作体验。聊天上下文不连续、研究过程反馈不足、研究记录与知识资产分离、作品编辑界面缺失、恢复不完整，用户仍需跨入口和技术阶段自行推进。
3. 当前云端交付链有P0阻断：正式投稿资格补齐代码仅允许loopback隔离数据库；连接的mohen-cloud数据库又缺少main代码要求的项目/正式修订绑定列。
4. Admin与WATCH的正式业务连接值得继承，不应为Studio改版重建；优先修复Studio上游与M5既有合同的集成缺口。

## 2. 审查依据与方法

### 2.1 正式设计依据

- 历史审查时适用：MAB PLAN V1.8 §3.6（当时的PDW-02编号；仅作审查沿革）：真实创作旅程、代码级证据、根因分类、Owner可判断的用户任务及M5缺口回归主线。
- MHKA-02《Humanistic Product and Experience》§3、§7、§9：Studio三工作区、连续创作、角色职责、状态与异常表达。
- MHKA-03《Knowledge World and Data Architecture》：知识资产身份、来源、版本、资格、回流和可追溯性。
- MHKA-04《Agent and Professional Capabilities》：情境感知、任务理解、工具执行、持续跟踪、确认与恢复。
- KAD2《混合任务委托、执行、成果回流与Studio全链合同》：Studio从委托到作品交付的合同边界。
- CEI E《Studio与Admin专项》：已提出的Studio体验问题，作为历史设计证据；本报告重新核对代码，不直接沿用其结论。
- PDW-01正式入口报告V0.1（现行内容V0.3）：全站视觉方向为整体明亮、清润，深青绿局部沉浸，弱化暖金。

### 2.2 工程与运行证据

- GitHub main：审查基线 7ebacda9a9c3f718778462b87c2d8fad21006e5f；按CURRENT、PLAN、PDW-01入口定位文件后定向读取页面、组件、API、服务、数据库调用与正式发布链。
- Vercel：最新READY Preview对应代码提交e563161c；与本次main基线比较，main领先175个提交。该Preview不能代表本次main运行状态。
- Supabase：对已连接的mohen-cloud执行只读表结构、迁移记录、数据量、RLS与角色权限查询；未执行DDL、DML或数据修复。
- 浏览器：未完成当前main版本的登录后浏览器实测；不得把静态代码或旧部署推断为运行PASS。

### 2.3 审查边界

本轮只沿Studio调用、状态传递和交付衔接检查必要代码；不重新验收D00—D05、Gate、Runner底层能力，不改业务代码，不改数据库，不启动其他PDW工作包。

## 3. Studio用户旅程审查

| 用户步骤 | 当前体验与实现 | 主要差距 | 结论 |
|---|---|---|---|
| 第一次进入Studio | 主入口为创作Studio；桌面三栏分别承载对话、研究进展、作品；顶部有四阶段状态轴。 | 定位可理解，但页面没有把项目、任务、材料、知识成果、作品版本解释成一个完整工作空间。 | 部分符合 |
| 发起创作 | 输入一句话后自动创建Project并创建Research Task；Owner身份由服务端会话确定。 | 前端对话记录没有随新问题传给后端；每次提问实际创建独立研究任务。 | 有真实能力，协作连续性不足 |
| 继续已有项目 | 可列出、改名、重新打开项目；恢复时核验任务与Project绑定。 | 仅恢复一个研究任务、研究结论和生产状态；没有恢复A/B方案、已选方案、分镜编辑状态和作品修订。 | 部分符合 |
| 提交来源材料 | 有附件读取、来源候选、许可提示、原件获取、来源登记和页码绑定能力；/studio/desk另有导入与资料记录。 | 主工作台与资料台是分开的入口；用户需理解原件、来源版本、绑定状态和页码等工程概念。 | 工程较完整，体验割裂 |
| 等待研究 | 后端保存研究任务、checkpoint、事件和工具回执。 | 前端没有消费research-tasks/:id/events；研究请求等待完整HTTP结果，无法连续展示真实研究事件。 | 反馈不足 |
| 查看证据与知识成果 | 主界面展示材料类别、认识状态、来源和缺口；资料台有项目笔记与研究计划。 | 研究任务结果主要保存在checkpoint/事件中；没有证据证明主流程会自动把研究发现转成可复用、可版本化的知识资产。 | 部分符合 |
| 选择创作方向 | H1/H2生成A/B导演方案，用户可选方案；H3生成分镜。 | 方案与分镜主要是只读展示，缺少可见的逐段编辑、局部重写和保存体验。 | 部分符合 |
| 修改、保存、恢复作品 | 后端有rewrite-beat、panel、revision、restore等API。 | StudioWorkbench没有调用这些编辑API，也没有分镜编辑控件；项目恢复不恢复作品编辑上下文。 | 不符合 |
| 提交审核 | 有作品草稿、不可变修订、正式资格、投稿快照和审核API。 | 当前main的云端资格链和数据库Schema有P0阻断；不能证明用户能在云端完成提交。 | 未通过 |
| Admin审核与发布 | Admin界面、独立Reviewer签核、正式裁决和发布调用链存在。 | 上游Studio投稿阻断，且当前main无匹配READY部署，无法完成同一作品现场验收。 | 代码链存在，运行未验证 |
| WATCH消费 | WATCH读取正式可消费作品，并有撤权/发布指针逻辑。 | 无法证明本次main生成的同一Studio作品已在当前部署中完整经历发布与消费。 | 代码链存在，运行未验证 |

## 4. 设计要求—工程实现对照

| 设计要求 / 来源 | 代码位置与实际实现 | 运行证据 | 差距与结论 |
|---|---|---|---|
| Studio是研究室与创作编辑部；MHKA-02 §3 | apps/web/app/studio/page.tsx、StudioWorkbench.tsx；桌面三栏对话/研究/作品。 | 静态代码；无当前main浏览器实测。 | 桌面空间骨架符合；项目、材料、知识资产、作品编辑和恢复没有形成统一工作空间。PARTIAL |
| Project/Root/Task绑定；KAD2 | /api/studio/projects、/api/studio/research-tasks；studio-research.ts；Studio项目Owner由服务端会话核验。 | Supabase实际存在17个Projects、44个Research Tasks。 | 有真实持久化；恢复逻辑只重建研究任务，不重建完整作品上下文。PARTIAL |
| Agent理解与持续协作；MHKA-04 | StudioWorkbench.ask()只向/api/studio/research-tasks提交当前prompt、topic、project_id和幂等键；未提交前端messages或conversation_id。 | 静态调用链。 | 页面聊天记录与后端任务上下文不一致；连续对话主要是UI连续，不是同一Agent会话连续。P1 |
| 研究过程反馈；MHKA-02 §9 | 后端有research_events与GET /api/studio/research-tasks/:id/events。 | 代码确认事件API存在。 | StudioWorkbench没有调用events接口；用户看不到连续事件进度。P1 |
| 合法来源与原件绑定；KAD2 / 来源权利合同 | source-selection、source-acquisition、attachments、studio-commons-acquisition.ts、studio-shl-acquisition.ts。 | 静态代码；未进行浏览器/真实Provider操作。 | 权利提示、原件保存和来源登记的工程基础可继承；主工作台与/studio/desk入口割裂。PARTIAL |
| D00—D05/G0—G5生产调用；既有M5合同 | /api/studio/research-tasks/:id/production、studio-production.ts及现有生产运行/回执接口。 | 仅追踪Studio调用和状态读取；不重新验收底层生产能力。 | 调用入口存在；本轮不据此宣称当前main云端生产通过。NOT_RUN |
| 知识资产与研究成果回流；MHKA-03 | /api/studio/assets、ProjectNotebook、ResearchPlan、studio/assets相关存储；研究任务checkpoint/receipt保存研究状态。 | Supabase存在项目、研究任务及知识相关表；未做逐条资产质量验收。 | 项目笔记/资产接口存在，但主研究任务结果到版本化知识资产的自动衔接证据不足。PARTIAL |
| H1/H2/H3导演方案；MHKA-04 / KAD2 | /api/studio/director-plans、studio-director.ts：创建A/B方案、保存选择和beats；有Project、delegation、root task及research snapshot绑定设计。 | main代码存在；数据库字段核验发现缺失。 | 生成与持久化设计存在，但当前mohen-cloud Schema不满足代码要求。P0 |
| 作品修订与编辑；KAD2 | /api/studio/works/:id/revisions、rewrite-beat、revision/panel等API；commitWorkRevision写入publication.work_revisions并做版本冲突核验。 | 静态代码。 | 主界面没有调用rewrite-beat、panel编辑或revision恢复API；预览不能等同可编辑工作台。P1 |
| 正式投稿资格；ST-08 | publication.ts submitWork()调用studio-formal-qualification.ts ensureStudioWorkQualification()。 | 静态代码明确确认隔离条件。 | isolatedDatabaseOk()只接受loopback且数据库名含dev/isolat/test；云端不满足时失败关闭。P0 |
| Admin独立审核与发布；ST-09 | AdminWorkbench.tsx → /api/governance/gates/decisions → gate-review.ts signWorkPublication() → formalDecide()；发布调用publishWork()→formalPublish()。 | 静态调用链；数据库有5条editorial_decisions、3条publication_snapshots。 | 正式业务链存在，值得继承；当前main云端运行未验证。PARTIAL |
| WATCH合法消费；M5 / WATCH合同 | WatchGallery.tsx调用/api/works/published；路由调用listWatchEligible()，正式修订通过资格过滤。 | 静态调用链；无当前main浏览器实测。 | 消费入口与正式发布模型连接；同一Studio作品端到端未验证。PARTIAL |
| 窄屏三工作区；MHKA-02 §3 | apps/web/app/studio.css：max-width:1100px时studio__body变为单列；max-width:767px时顶部阶段轴换行。 | 静态CSS。 | 三工作区纵向堆叠，不是合同要求的窄屏工作区切换。P2 |
| 明亮清润视觉；PDW-01 | studio.css使用mo-paper-50、mo-white、teal token；局部作品预览保留深色沉浸表达。 | 静态CSS；无当前main视觉实测。 | 基础色彩方向总体一致；后续应先解决结构和交互，再微调密度、层级与局部沉浸面。P3 |

## 5. 生产闭环逐阶段核验

| 阶段 | 当前入口/处理/持久化 | 下一阶段衔接 | 验证状态 |
|---|---|---|---|
| Creator/Owner进入Studio | 登录会话与角色校验；/studio主入口。 | 创建或选择Project。 | 代码存在；未浏览器实测 |
| Project/Root | /api/studio/projects、research_tasks；Root/委托绑定由studio.delegations承载。 | 研究任务和合法来源。 | 数据库有17个Projects、44个Tasks；完整恢复未通过 |
| 合法来源素材 | 附件读取、候选选择、来源获取、rights提示、私有原件和来源版本绑定。 | D00/G0。 | 代码存在；真实上传/Provider未运行 |
| D00/G0 | Studio生产申请调用既有生产入口和资格前置检查。 | D01/G1。 | 只核调用衔接；底层不重验 |
| D01/G1 | 通过既有生产运行与状态读取衔接。 | D02持久化回执。 | 只核调用衔接；底层不重验 |
| D02 | 任务状态、checkpoint、receipt、事件记录有持久化结构。 | D03—D05。 | Schema/运行环境未完成同一任务实测 |
| D03—D05 | 继续使用既有生产运行与Gate链；Studio读取生产状态。 | 合格知识资产。 | 不重新审计底层；Studio端到端未验证 |
| 知识资产 | assets API与项目笔记存在；研究结果保存在任务checkpoint/receipt。 | H1/H2/H3。 | 自动回流和版本化资产衔接证据不足 |
| H1/H2/H3 | director-plans创建A/B方案、选择方案、生成beats并持久化。 | 作品修订。 | main代码存在；mohen-cloud缺绑定字段 |
| 作品修订/编辑 | 创建草稿、commitWorkRevision、revision API；主UI展示分镜。 | 投稿审核。 | 编辑UI未接线；DB缺project_id/formal_revision_id |
| Admin审核/发布 | Reviewer签核、正式裁决、发布指针与权利核验。 | WATCH。 | 代码链存在；当前main运行未验证 |
| WATCH消费 | /api/works/published读取合格正式作品；撤权接口存在。 | 撤权后停止消费。 | 代码链存在；同一作品实测NOT_RUN |

**闭环判断：** 不是底层生产模块不存在，而是Studio前端协作与编辑体验、正式资格链的云端执行条件、当前数据库Schema和可运行部署尚未形成一致的可验收闭环。

## 6. P0/P1/P2/P3问题分级

### P0｜阻断核心生产闭环

**P0-01｜正式作品资格补齐仅允许loopback隔离数据库。**

- 证据：apps/web/lib/studio-formal-qualification.ts中的isolatedDatabaseOk()检查DATABASE_URL主机为localhost/127.0.0.1/::1且数据库名含dev/isolat/test；ensureG5Signed()在非隔离环境返回machine_signing_isolation_required。
- 调用关系：apps/web/lib/publication.ts的submitWork()调用ensureStudioWorkQualification()；Studio投稿入口最终进入该路径。
- 影响：Vercel/云端数据库不满足loopback条件时，Studio正式作品无法通过该资格补齐路径完成投稿。
- 处理：将正式资格补齐接入既有独立Reviewer/Gate授权服务；保留Producer/Reviewer分离，不删除隔离保护、不自签、不绕过G5。

**P0-02｜连接的mohen-cloud Schema不满足当前main正式作品绑定合同。**

- 数据库迁移记录最新为20261120045054；main已有20261123120000_mab_m5_st05_st07_project_and_body_authority.sql与20261123130000_mab_m5_director_plan_formal_body_authority.sql。
- 实际缺少publication.works.project_id；public.director_plans缺delegation_id、root_task_ref、research_snapshot_hash、research_source_refs；studio.work_revisions缺formal_revision_id。
- 代码影响：createWorkDraft()、isDirectorPlanProjectBindingReady()及ensureStudioWorkQualification()依赖上述字段，缺失时会失败关闭或无法建立正式修订封套。
- 处理：先确认持久化非生产集成环境与Vercel Preview的实际数据库映射；按PLAN迁移纪律在隔离环境验证上述迁移，不得未经授权直接应用到生产数据库。

### P1｜严重影响核心使用体验或后续施工

**P1-01｜连续对话未形成连续Agent上下文。** StudioWorkbench.ask()只提交当前prompt和Project标识，不提交历史messages/conversation_id；每次新提问重置currentResearch并创建新研究任务。

**P1-02｜研究事件未进入界面。** 后端events API已存在，主工作台未消费；研究过程反馈不是实时可观察的阶段事件。

**P1-03｜作品预览缺少真正编辑与保存体验。** rewrite-beat、panel和revision API存在，但StudioWorkbench未接线；界面没有可用的分镜编辑器。作品提交路径承担了草稿创建/修订提交，用户无法自然地在同一工作面持续编辑。

**P1-04｜项目恢复不完整。** reopenProject()只恢复一个研究任务、decision和production readback；不恢复导演方案、已选A/B、beats、作品修订及未完成编辑。

**P1-05｜RLS与Project隔离防线需补强。** Supabase Security Advisor标记10张表未启用RLS。只读权限查询未发现这些非公开Schema向anon/authenticated开放USAGE或表权限，因此没有证据证明直接公众泄漏；但Studio/Publication关键表仍缺数据库行级防御，且部分mohen_app_runtime策略为宽泛USING true。必须设计Project/Owner作用域策略后再处理。

### P2｜重要体验与结构改进

**P2-01｜内部工程术语直接暴露。** 主工作台研究详情显示D00—D05、G0—G5、H1/H2/H3等；普通创作者不应需要理解这些内部代号才能判断下一步。

**P2-02｜主工作台与资料台分离。** /studio自动创建项目；/studio/desk又提供项目笔记、研究计划、材料导入和记录入口。应合并为同一Project工作空间中的不同视图，而不是两个独立的主入口。

**P2-03｜窄屏工作区机械纵向堆叠。** CSS在1100px以下将三栏变成单列；没有实现三工作区切换，长页面会降低连续操作效率。

### P3｜一般视觉与细节优化

**P3-01｜视觉基础可继承，但需后续细化。** 当前使用浅纸、白色、青绿令牌，整体方向与PDW-01一致；后续在完成工作流和信息层级修复后，再调整密度、字号、状态强调与局部沉浸预览，不应先做纯装饰性改版。

## 7. 数据库权限核验补充

### 7.1 实际数据规模

| 数据对象 | 行数 |
|---|---:|
| studio.projects | 17 |
| public.research_tasks | 44 |
| public.director_plans | 21（其中仅2条project_id非空） |
| publication.works | 16 |
| publication.work_revisions | 24 |
| studio.director_plans | 3 |
| studio.work_revisions | 5 |
| studio.submission_snapshots | 5 |
| publication.editorial_decisions | 5 |
| publication.publication_snapshots | 3 |

这证明数据库有既有数据，不应以“空库”作为重建理由；但旧对象与当前正式Project绑定合同并不完全一致，不得按题名或Owner弱信息自动回填。

### 7.2 RLS判断

Supabase Security Advisor标记以下10张表RLS未启用：

- publication.publication_schedules
- studio.work_revisions
- studio.director_plans
- control.artifact_content_columns
- studio.submission_snapshots
- studio.execution_controls
- studio.execution_control_events
- publication.editorial_decisions
- publication.publication_snapshots
- publication.withdrawals

额外只读权限查询显示：上述非公开Schema没有向anon/authenticated开放Schema USAGE和表级权限；因此Advisor关于这些表已全部对公众开放的概括性提示未被本次权限查询证实。public.director_plans与public.research_tasks启用RLS但没有策略，默认拒绝anon/authenticated行访问。

仍需补强RLS。以下仅为Advisor提出的RLS启用语句，**不是可直接执行的完整修复**。启用前必须先定义并验证Owner/Project/Reviewer/Operator作用域策略，特别要修正宽泛的USING true策略；本轮没有执行：

```
ALTER TABLE "publication"."publication_schedules" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "studio"."work_revisions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "studio"."director_plans" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "control"."artifact_content_columns" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "studio"."submission_snapshots" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "studio"."execution_controls" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "studio"."execution_control_events" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "publication"."editorial_decisions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "publication"."publication_snapshots" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "publication"."withdrawals" ENABLE ROW LEVEL SECURITY;
```

## 8. 运行验证边界

| 项目 | 结果 | 说明 |
|---|---|---|
| GitHub main | VERIFIED | 审查基线为 7ebacda9a9c3f718778462b87c2d8fad21006e5f。 |
| 真实代码调用关系 | VERIFIED_STATIC | 关键页面、API、服务、发布与WATCH调用已追踪。 |
| Supabase Schema/迁移/数量/权限 | VERIFIED_READ_ONLY | 已连接mohen-cloud执行只读查询；未做写入。 |
| Vercel当前main部署 | NOT_VERIFIED | 最新READY Preview为e563161c；与本次main相差175个提交。 |
| 当前main浏览器操作 | NOT_RUN | 未取得与main一致的READY部署，浏览器自动化本轮未能启动；没有登录或提交任何表单。 |
| 同一Project端到端 | NOT_RUN | 未验证同一作品从Studio到Admin再到WATCH的线上连续旅程。 |

注意：mohen-cloud是否就是当前READY Preview实际使用的DATABASE_URL，未通过解密环境变量或线上请求确认。因此本报告将数据库Schema差异作为已连接数据库的确定事实，将其与当前Preview的运行关系标记为未验证。

## 9. 后续施工建议

### 9.1 继承、修改、重构与暂不触碰

| 处理 | 对象 | 裁决 |
|---|---|---|
| 继承 | Project/Task存储、Owner校验、来源候选/权利/原件绑定、D00—D05生产调用、tool ledger、导演生成、作品正式发布模型、Admin审核与WATCH读取 | 保留现有业务能力和数据权威，不另建第二套生产链。 |
| 修改 | StudioWorkbench的Agent上下文、事件反馈、项目恢复、用户状态说明 | 在现有主入口上补齐连续协作和任务推进体验。 |
| 重构 | /studio与/studio/desk的信息架构；只读分镜预览到可编辑工作区；研究成果到资产的衔接 | 统一Project工作空间和作品版本管理，不复制数据库正文。 |
| 暂不触碰 | D00—D05/Gate/Runner底层已验收能力、知识库权威结构、正式发布/WATCH数据模型 | 除Studio调用链发现明确问题外，不重审、不推倒、不建立平行系统。 |
| 暂不施工 | 大面积视觉翻新、EXP、HOME、Admin整体重设计、个人空间 | 不属于PDW-02。 |

### 9.2 建议施工顺序与可验收交付

| 顺序 | 施工阶段 | 必须交付的可验证结果 |
|---|---|---|
| S0 | M5云端集成前置条件 | 确认持久非生产集成环境、Vercel Preview实际DB映射、两份迁移的隔离验证结果；正式Gate签发路径不再依赖loopback，且Producer/Reviewer分离。 |
| S1 | Project与材料入口统一 | 从Studio创建/打开一个Project；在同一空间提交合法来源；材料、权利、原件和来源版本状态清晰可见。 |
| S2 | Agent连续协作与过程反馈 | 同一Project会话保留对话上下文；跟踪真实研究事件；能澄清、确认、暂停、续跑，并解释证据和缺口。 |
| S3 | 研究成果与知识资产衔接 | 研究发现可从任务结果转为有来源、版本、认识状态和资格边界的正式资产；不得把候选线索冒充合格知识。 |
| S4 | 作品编辑与版本恢复 | 用户可修改分镜/面板、局部重写、保存新修订、查看版本差异、恢复指定版本；刷新后仍可继续编辑。 |
| S5 | Admin/WATCH真实交付 | 同一Project同一WorkRevision完成独立资格、正式投稿快照、Admin审核、发布指针、WATCH消费和撤权；全链可追溯。 |
| S6 | 视觉、响应式与可访问性 | 明亮清润、深青绿局部沉浸；桌面三栏、窄屏工作区切换；完成键盘、焦点、空态、错误、权限和不同视口测试。 |

### 9.3 Owner体验验收任务

后续工程方自验后，Owner只需按真实用户任务检查：

1. 新建一个历史人文Project，直接用自然语言描述目标；墨痕能否理解并提出有针对性的必要澄清？
2. 添加一份合法来源材料；能否看懂来源、权利、原件与证据状态？
3. 继续追问；墨痕是否记得当前研究问题、已经找到的材料和未解决缺口？
4. 观察研究过程；能否知道正在做什么、完成什么、为什么暂停、如何恢复？
5. 查看研究成果；能否形成可复用的知识资产，并看见它与作品的关系？
6. 选择导演方向、修改具体分镜、保存版本、刷新后继续编辑；是否不需要重新生成或重新寻找入口？
7. 提交Admin审核，完成独立资格审核与运营发布；WATCH能否消费同一正式修订？撤权后是否停止消费？
8. 在390px窄屏下继续同一Project；工作区是否可以切换，而不是只能不断向下滚动？

### 9.4 施工纪律

- P0-01、P0-02回归M5主线，需先完成环境、迁移与独立Reviewer授权边界核验；不在PDW-02报告中直接授权修改。
- 不把缺失迁移直接应用到生产，不绕过G5，不由Producer自签。
- 不新建第二套Agent Runtime、知识库、作品正文或发布系统。
- 每阶段按PLAN现有规则提交测试、真实运行和失败/恢复证据；没有运行证据写NOT_RUN。
- 在Owner审阅本报告前，不启动代码施工，不启动PDW-03或其他PDW工作包。

## 10. 本轮变更与最终状态

- 新增唯一正式结论文件：本报告。
- 历史同步记录：当时更新MAB PLAN V1.8 §3.6、CURRENT.md、MAB progress.md；现行任务范围与顺序以PLAN V1.11 §6及本文件第12节为准。
- 未修改业务代码、数据库Schema/数据、API、权限、CI、Vercel部署或环境变量。
- 本轮数据库查询全部只读；没有执行上述RLS SQL或两份迁移。

**PDW-02最终状态：PASS_WITH_GAPS / OWNER_REVIEW_REQUIRED。**

关闭含义：审查交付完成，根因和施工建议有代码/数据库证据，Owner可以据此判断后续任务。Studio工程仍为PARTIAL，真实生产闭环为NOT_PASS，当前main云端运行验证为NOT_RUN。

---

## 11. Studio完整产品设计交付（历史设计交付输入V0.2）

> 本节起为PDW-02完整设计交付；第1—10节既有自检报告保留为诊断证据，不重复改写。  
> 设计基线：Studio业务代码 main 2388af125300efb73e27b3c3804982a56f5a9d36。从自检基线 7ebacda9a9c3f718778462b87c2d8fad21006e5f 到该SHA的比较结果为6个提交，变更仅涉及CURRENT、PLAN、progress和自检报告，无Studio业务代码变更。随后原型/概念图提交也仅增加设计文件。

### 11.1 工作面职责与边界

**Studio定位：** 墨痕的历史人文研究室与创作编辑部。用户通过自然语言提出研究/创作目标；墨痕承担情境理解、必要澄清、合法研究组织、证据整理、知识工作资产沉淀、H1/H2/H3编导和作品持续修改。Studio不是D/L/G后台控制台，也不是一个聊天框加若干功能卡片。

| 角色 | Studio内职责 | 明确不拥有的职责 |
|---|---|---|
| Creator / Owner | 创建/选择项目、表达目标、确认研究范围、选择导演方案、编辑作品、授权必要外发、决定是否提交 | 不代替独立Reviewer/Gate签发；不因Owner身份自动获得其他项目访问权 |
| 墨痕Agent（CTX-STUDIO） | 理解目标、读取当前授权项目材料、组织研究、提出澄清/建议、展示依据与缺口、协助H1/H2/H3、接收修改、管理可恢复任务 | 不直接修改正式Truth、不签G0—G5、不替用户授权外发、不越权提交/发布 |
| 内部生产链D00—D05 / L0—L5 / G0—G5 | 按现有Registry/Runner和授权执行受控生产与资格判定 | 不在Studio另建平行生产链 |
| Admin Reviewer / Operator | 接收正式投稿快照，按各自独立职责审核、签发或运营发布 | 不并入Creator的Studio权限；Studio不代行审核和发布 |
| WATCH | 消费合法发布的精确WorkRevision及当前允许分面 | 不读取私有草稿、候选或失效内容 |

边界关系：HOME负责发现与入口；Studio负责研究和创作；EXP是独立探索工作面，本轮不设计；Admin负责治理/审核/运营，本轮只定义交接；个人空间负责用户长期连续性，本轮只保留项目归属和恢复交接，不设计其独立工作面；WATCH合法消费/撤权仍归M5及既有合同。

### 11.2 信息架构与工作空间组织

#### 11.2.1 桌面主工作台

采用**三工作区协同**，继承MHKA-02 F02的左—中—右工作面关系，但不把当前三栏直接等比例保留：

| 工作区 | 主职责 | 用户看到的内容 | 主要动作 |
|---|---|---|---|
| 左：委托与墨痕协作 | 项目上下文、目标理解、持续对话、Agent主动反馈 | 当前项目/项目切换、用户目标、必要澄清、Agent判断、项目动态/事件摘要 | 新建/切换/重命名项目；补充目标；回答澄清；纠正方向；暂停/继续/取消 |
| 中：研究与知识工作区 | 研究过程、证据、知识资产、导演方案 | 研究事件流、资料/来源、证据定位、事实/解释/未知、缺口、资产版本与资格身份、H1/H2/H3方案 | 查看事件；追溯来源；核验材料；查看资产修订；比较/选择导演方案 |
| 右：作品舞台 | 作品逐步形成、可编辑内容、版本与提交准备 | 当前作品、段落/分镜/面板、材料引用、选中段落编辑、保存状态、版本差异、恢复、资格/权利缺口 | 编辑段落；局部重写；保存修订；比较/恢复版本；检查提交条件 |

**组织原则：**
- 项目是所有视图的上下文根。切换项目时，左/中/右三工作区必须同时切换到同一project_id，禁止项目A的材料与项目B的作品混显。
- 三栏不是三套独立页面，也不是后端模块列表。左侧持续承担人机委托关系；中侧根据当前任务在研究进展/证据资料/知识资产/导演方案间切换；右侧始终优先显示正在形成的作品。
- /studio/desk中的资料导入、项目笔记和研究计划能力应收敛为同一Project工作空间的资料/研究视图，不再成为另一个主入口；其有效能力继续继承，不删除业务数据或API。
- 研究与作品双输出并行：研究候选/知识工作资产与作品正文修订分别显示身份、版本和状态，不能将作品生成等同知识资格通过。
- D/L/G、Runner、Registry、内部Executor和数据库字段不作为Creator主导航或主要操作术语；必要时置于“技术详情/依据”二级信息中。

#### 11.2.2 项目进入与项目总览

项目入口提供：新建项目、最近项目、继续上次工作、项目状态、最近研究事件、当前作品修订、待用户决策和待补证事项。创建项目时以自然语言目标为主，不强迫用户填写技术型研究表。用户可在创建后补充受众、范围、口吻、时间/地域、来源偏好与预算边界；系统只在对研究路径有实质影响时澄清。

项目状态不是单一completed：至少分别显示研究任务状态、来源/权利状态、知识资产成熟度、导演方案状态、作品修订状态、投稿状态。项目结束/取消不得删除已保存资产或不可变修订。

#### 11.2.3 中间工作区的四个视图

1. **研究进展：** 展示当前目标、已完成动作、正在执行、排队、失败、暂停、需要Owner决策的事件；事件按真实回执更新，不以进度百分比冒充完成证据。
2. **证据资料：** 来源版本、原件取得状态、locator、摘录/主张、证据支持/反证、权利/用途限制、材料是否仅为候选。可从主张反向追到材料和来源。
3. **知识资产：** 13类工作资产封套、asset@revision、来源/依赖、认识类别、当前资格、引用关系和使用回执；工作资产不是正式L0—L5知识对象，候选不得显示为G5合格。
4. **导演方案：** H1认识主线、H2至少两种有实质差别的导演选择、H3作品母本与联合返查；比较方案的承诺、入口、揭示顺序、节奏、声画、收束、优势/代价/风险。用户选择后可继续修改或返回H1补证。

#### 11.2.4 右侧作品视图

右侧提供三个上下文视图：
- **认识主线：** 当前作品目标、H1发现、必要理解、证据边界与待核事项。
- **导演方案：** 方案A/B比较、已选方案、节拍/段落结构与每段材料引用。
- **作品编辑：** 正文/分镜/面板局部编辑、局部重写、版本保存、版本差异和恢复。改动历史含义/人物行动/时间/地点/关系/因果/引文含义或证据范围时必须回H1复核；只改变表达、顺序、构图或节奏可由H2受控修改。

### 11.3 端到端用户旅程

| 序号 | 用户动作 | 墨痕/系统响应 | 可观察结果与持久身份 |
|---|---|---|---|
| 1 | 进入Studio | 服务端确认登录会话和Creator权限；列出本人项目 | 项目列表/空态；不泄露他人项目 |
| 2 | 新建或选择项目 | 创建/读取studio.projects并加载项目上下文 | 同一Project身份贯穿全部视图 |
| 3 | 自然语言描述目标 | Agent提炼主题、核心问题、期望认识增量和限制 | 可读的“我理解你想做什么”摘要 |
| 4 | 必要澄清 | 只询问影响研究方向/权限/预算/作品目标的必要问题 | 用户确认/纠正；保留原始目标和修订 |
| 5 | 提出研究计划 | Agent说明检索方向、预期材料、风险/缺口和预计动作 | 用户确认后执行；高风险外发另行授权 |
| 6 | 开始持续研究 | 复用授权项目读取和既有生产入口 | 真实任务ID、Root/Delegation及状态；UI消费研究事件 |
| 7 | 查看材料进入 | 展示来源候选、精确版本、原件/读取/locator、权利状态 | 材料身份与资格分开，不把目录记录当原件 |
| 8 | 查看证据与认识增量 | Agent区分事实、解释、假说、争议、未知、反证与适用范围 | 每个主张可回链到证据；缺口有具体下一步 |
| 9 | 沉淀知识资产 | 用户/Agent将研究成果保存为对应工作资产修订 | asset@revision、source/dependency refs、epistemic class、rights状态 |
| 10 | 组织H1/H2/H3 | 先明确认识主线，再比较导演方案，生成可检查节拍 | 方案A/B可比较；H3作品母本可返查 |
| 11 | 形成作品草稿 | 右侧舞台随研究/导演结果逐步形成场景、段落、图像/地图/旁白/互动结构 | 正文写入唯一publication.work_revisions；Studio封套仅引用 |
| 12 | 编辑和局部重写 | 对选中段落执行编辑；改动涉及史实则返回H1，表达调整由H2处理 | 作品内容与当前revision清楚对应 |
| 13 | 保存/比较/恢复 | 以不可变revision、CAS/幂等和父版本关系保存 | 可看差异、恢复指定修订、刷新后继续 |
| 14 | 检查投稿资格/权利 | 汇总来源/媒资逐动作权利、资格、缺口和当前版本 | 未满足时显示阻断原因和可行补证，不显示假成功 |
| 15 | 提交Admin审核 | Creator明确提交精确WorkRevision和所需快照 | 正式投稿快照、提交状态与Admin交接引用 |
| 16 | 返回项目继续工作 | 重新加载Project、Root/Task、来源、资产、方案、作品revision及未完成编辑恢复提示 | 恢复到同一对象和精确版本；撤权对象不复活 |

### 11.4 Agent交互合同与人工控制点

#### 11.4.1 Agent状态

| 状态 | Agent行为 | 用户可做的事 |
|---|---|---|
| CONTEXT_READY | 说明当前项目/问题/来源/作品上下文 | 继续、纠正或切换项目 |
| UNDERSTANDING | 归纳目标、受众、问题与预期认识增量 | 修正理解 |
| NEEDS_CLARIFICATION | 只提出影响结果的必要问题 | 回答、跳过可选项或缩小范围 |
| PLAN_PROPOSED | 提出研究计划、预期材料、成本/权利/风险边界 | 确认、修改、拒绝 |
| WAITING_USER | 等待项目范围、外发、方案选择或提交等决策 | 确认/拒绝/纠正 |
| EXECUTING | 在当前授权内检索、读取、整理和委托 | 观察、暂停、取消或补充问题 |
| EVENT_UPDATING | 把真实research event/receipt映射为人类可理解进展 | 展开依据、继续追问 |
| HOLD / BLOCKED | 解释失败原因、缺少权限/材料/预算/资格 | 补证、申请授权、改走合法替代路径 |
| PAUSED | 停止新执行，保留已保存结果和事件 | 继续或取消 |
| COMPLETED | 仅表示本任务所定义的动作完成，不推导知识资格或作品发布 | 查看结果、沉淀资产或进入下一步 |

#### 11.4.2 主动执行与必须等待的边界

**可主动执行（在既有项目授权范围内）：** 项目级合法内部研究读取、已授权的来源检索/比对、证据归整、缺口提示、研究事件汇总、H1候选组织、导演备选建议、局部表达改写建议。

**必须等待用户决策/授权：** 改变研究目标或范围；扩大预算；向外部Provider发送资料；对某来源/媒资新增展示、下载、改编等动作；选择导演主方案；采用会改变历史含义的修改；提交精确作品修订供Admin审核。

**Agent不得执行：** 绕过项目ACL；将候选写成正式Truth；自签Gate；以Creator权限代替Reviewer/Operator；把模型生成、任务排队或计划完成显示为原件已取得/研究已完成/资格已通过/作品已发布。

#### 11.4.3 人机交互表达

- Agent建议必须带“为什么建议、依据是什么、未知什么、可能影响什么”；能查看依据、纠正、拒绝和撤销。
- 主动提示短、具体、贴合当前焦点；不以固定长篇聊天占据右侧作品舞台。
- Agent不可用时，项目、资料、作品的已保存状态仍可查看和编辑；错误不清空用户输入。
- 暂停/取消停止后续执行，不删除历史资产/作品revision；恢复时重核身份、ACL、租约、预算、权利与撤权状态，禁止旧checkpoint复活。
- 内部D/L/G/Runner/Registry术语仅放在“技术详情”，主UI使用“资料获取、证据核对、知识整理、作品修订、审核状态”等用户语言。

### 11.5 视觉与交互设计规范

#### 11.5.1 视觉方向

- 基调：温润浅纸/浅青灰/暖白，明亮、清润、中式雅致；不使用大面积纯白刺眼背景，也不做普通后台式白底卡片堆叠。
- 深青绿：用于关键焦点、当前工作区、Agent局部沉浸面、主要行动按钮与状态锚点；不铺满全屏。
- 暖金：降为极少量细节提示，不承担大面积边框/主强调。
- 文字：深青黑为主，灰绿为辅助；正文保持适合长时间阅读的行高和层级。
- 纹理/图像：真实来源材料优先；地图、典籍、器物、人物、遗址和生活材料按认知任务呈现。示意/复原/当代观察必须标识身份；没有合法材料时用诚实占位，不生图冒充史料。
- 三工作区应有整体连续的纸面/案头感，边界轻、层次清楚；避免等高卡片墙、厚重金边、暗色后台和过多分割线。

#### 11.5.2 交互与状态

- 桌面：左委托/Agent、中研究、右作品；右侧作品始终为主要视觉主体。
- 平板：保留三工作区语义，可调整宽度和折叠辅助区，不机械挤压。
- 手机：改为“委托/研究/作品”三工作区切换，当前项目、任务状态、作品版本和返回路径持续可见；不得将三栏简单纵向堆叠成长页。
- 视口验收：1440×900、768px、390px；320px防横向溢出。
- 空态、加载、成功、失败、无权、撤权、候选、权利待核、暂停、继续、取消、Agent离线、网络中断、保存冲突、恢复失败、投稿被拒等状态均须有独立文案与下一动作。
- 键盘可达、焦点可见、弹层关闭后焦点返回；支持Enter/Space、Escape、减少动态效果、放大字体和触控目标。
- 研究百分比只有在真实事件/可量化阶段有明确定义时才展示；否则优先显示具体事件与已完成/未完成动作，不能用虚构进度条制造“研究已完成”错觉。

#### 11.5.3 完整工作面概念图

- **历史概念图：** `concepts/PDW-02_Studio整体工作面概念图.svg`仅作历史设计档案，不是现行交付物，不要求更新或验收。
- **概念图说明：** 一张完整桌面工作面构图，呈现项目/Agent委托、研究事件与证据、右侧作品舞台、版本和投稿状态；不是多个模块图拼贴。
- HTML交互原型采用Owner已接受的HOME视觉方向：明亮浅纸/浅青灰、深青绿局部强调、弱化暖金。它是设计表达，不代表真实数据或运行能力。

### 11.6 既有设计/工程继承裁决

| 对象 | 裁决 | 理由与后续处理 |
|---|---|---|
| /studio登录保护与Studio主入口 | KEEP | 服务端会话校验和登录重定向继续保留 |
| StudioWorkbench.tsx三工作区骨架 | ADAPT | 保留项目/对话/研究/作品基础，补连续上下文、事件、证据/资产视图、真实编辑和完整恢复 |
| /studio/desk及ImportForm/ProjectNotebook/ResearchPlan | ADAPT | 有效资料导入/笔记/研究计划能力并入同一Project视图，不保留割裂的第二主入口 |
| studio.css与现有mo-paper/teal token | KEEP + ADAPT | 保留浅纸、青绿和现有三列布局基底；细化层级、密度、移动工作区切换和状态 |
| Project/Task/Owner校验及研究任务服务 | KEEP | 复用studio.projects、Research Task和现有Owner校验，不重建项目身份 |
| 来源候选、原件上传、来源注册和权利提示 | KEEP + ADAPT | 复用attachments/source-selection/source-acquisition等链；把身份、版本、locator和权利呈现在同一上下文 |
| 研究事件API与checkpoint/receipt | KEEP + ADAPT | 后端事件/回执存在，主工作台需接入并可视化；不把事件日志当长期知识资产 |
| Studio资产封套与正式知识资产合同 | KEEP | 复用13类资产及asset@revision、links/use_events；不建第二知识库 |
| H1/H2/H3导演服务与正式导演正文 | KEEP + ADAPT | 复用public.director_plans及现有服务；补可比较/可选择/可编辑的UI；不以Studio平行表复制正式正文 |
| 正式作品正文/修订 | KEEP | publication.work_revisions仍为作品正文权威；Studio只用受控封套/引用关联，不复制第二份正文 |
| rewrite/panel/revision/restore服务 | KEEP + ADAPT | 服务端入口存在；将编辑、局部重写、版本对比、恢复接入主工作台 |
| Admin审核/正式发布/WATCH消费 | KEEP | 复用现有独立Reviewer/Gate、formal publication pointer和WATCH资格读取链；Studio仅提供正式交接 |
| Owner指定整合HTML原型（Blob 52334737...） | REFERENCE_ONLY | 归档存在及历史核验结论可继承；本轮GitHub读取接口对约2.4MB文件返回空内容，未能重新解码workflow-source，故不据此臆定Studio细节或直接复制Base64/iframe封装 |
| 旧门户式、工程模块清单式或单独资料台主入口 | DROP（作为主导航组织方式） | 不删除现有API/数据；只取消用户必须跨入口完成同一项目的体验方式 |

### 11.7 自检报告P0/P1/P2/P3逐项设计处置

| 问题 | 影响Studio设计 | 设计处理 | 工程归属/依赖 | 是否回归M5 | Owner授权 |
|---|---|---|---|---|---|
| P0-01 loopback限定机器G5 | 投稿准备与失败状态必须可解释，不能显示“已可提交” | 显示资格阻断原因、独立Reviewer/Gate责任和补救路径；Creator不可自签 | studio-formal-qualification.ts、publication.ts、既有Gate服务 | 是，原M5资格主线 | 代码/权限/资格修改另行授权 |
| P0-02 Schema缺Project/Root/Revision字段 | 项目、导演方案和作品身份必须连续 | UI明确项目/委托/研究快照/作品revision关联；历史无绑定对象HOLD，不猜测回填 | 既有迁移、studio.projects、public.director_plans、publication.work_revisions、Studio envelope | 是，原M5 Schema/迁移主线 | DDL/数据迁移另行授权 |
| P1-01 Agent上下文不连续 | 用户会觉得墨痕遗忘问题 | 设计持续项目会话/任务上下文，恢复后显示原问题、澄清、研究状态 | /api/studio/conversations、research task messages及既有Task/Root合同；现Workbench只提交当前prompt/Project | 是，M5 Studio接线 | 业务代码另行授权 |
| P1-02 研究事件未展示 | 用户看不到研究正在做什么 | 中区事件流按真实event/receipt更新，失败/暂停可观察 | /api/studio/research-tasks/[id]/events；主UI当前未消费 | 是，M5 Studio接线 | 业务代码另行授权 |
| P1-03 作品不可编辑 | 作品预览与创作脱节 | 右区编辑器接入rewrite-beat/panels/revisions/restore，逐段编辑并保留引用 | /api/studio/works/[id]/rewrite-beat、panels、revisions、restore | 是，M5作品修订主线 | 业务代码另行授权 |
| P1-04 项目恢复不完整 | 跨会话不能继续工作 | 恢复Project/Root/Task、材料/权利、资产rev、导演方案、作品revision和未保存编辑恢复提示 | /api/studio/projects、tasks、status、director-plans、works；现恢复逻辑只重建一个研究任务/生产readback | 是，M5恢复主线 | 业务代码另行授权 |
| P1-05 RLS/Project隔离防线 | 私有项目、资产和作品状态必须按身份隔离 | UI显示无权/项目不存在/权限失效；绝不以隐藏按钮代替服务端拒绝 | SECURITY_ACCESS_CONTRACT、Owner/Project RLS与服务端授权 | 是，M5安全主线 | RLS/权限修改另行授权 |
| P2-01 内部术语暴露 | Creator需理解技术代号 | 主UI使用人文研究语言，技术细节折叠 | StudioWorkbench文案与组件 | 是，M5 UI接线 | UI代码另行授权 |
| P2-02 /studio与/studio/desk割裂 | 同项目跨入口、上下文断裂 | 统一Project上下文，以视图/抽屉承载资料台能力 | StudioWorkbench.tsx、desk/page.tsx及其子组件 | 是，M5 UI接线 | UI代码另行授权 |
| P2-03 窄屏纵向堆叠 | 研究和作品难以连续操作 | 移动端切换委托/研究/作品三工作区 | studio.css和Workbench状态 | 是，M5 UI接线 | UI代码另行授权 |
| P3-01 视觉细节 | 影响长时间使用与全站一致性 | 保留浅纸/青绿token，细化留白、状态密度和局部沉浸，不做全页暗色或金边 | studio.css、全局token | 是，M5 UI接线 | UI代码另行授权 |

### 11.8 设计—工程逐项映射表

> 静态已存在仅说明代码/路由/数据合同可定位，不代表真实运行通过。运行未实测统一标NOT_RUN或NOT_VERIFIED。

| 设计要求 | 用户旅程 | 页面/视图 | 组件 | API/服务 | 数据与权限合同 | 当前实现证据 | 裁决/后续施工动作 | 验收方式 |
|---|---|---|---|---|---|---|---|---|
| 登录后进入本人Studio | 1 | Studio入口 | page.tsx | getSession() | session/Creator | apps/web/app/studio/page.tsx服务端无会话重定向/login | KEEP；继承服务端门禁 | 未登录拒绝/登录进入，浏览器NOT_RUN |
| 创建/切换/重命名Project | 2 | 项目选择器/项目总览 | StudioWorkbench项目状态 | GET/POST/PATCH /api/studio/projects | studio.projects、Owner ACL | projects/route.ts与Workbench调用存在 | KEEP + ADAPT；补项目总览/同项目上下文切换 | 同Owner正向、跨Owner拒绝；真实DB NOT_RUN |
| 目标理解与必要澄清 | 3—5 | 左侧委托/Agent | 对话、澄清卡、计划确认 | POST /api/studio/research-tasks；/api/studio/conversations | brief@rev、Project、Root/Delegation | Workbench ask()提交prompt/project/idempotency；conversation API存在但当前主流程未形成连续上下文 | ADAPT；统一会话/任务关系，不新建Agent Runtime | 多轮追问保留上下文，Agent真实调用NOT_RUN |
| 研究任务与状态恢复 | 6、16 | 左动态/中研究进展 | 事件流、任务状态、恢复条 | /api/studio/tasks、research-tasks/[id]/status、resume | Root/Task/lease/idempotency/ACL | API及studio-research.ts存在；当前恢复只还原单个任务和production readback | ADAPT；恢复完整Project工作面 | 刷新/跨会话恢复，真实运行NOT_RUN |
| 研究事件可见 | 6、8 | 中研究进展 | 事件时间线、进度/异常状态 | /api/studio/research-tasks/[id]/events | research_events、receipts；事件不是永久资产 | 事件API存在；Workbench当前未消费 | ADAPT；按真实event更新，不伪造百分比 | 真实事件与UI状态一致，NOT_RUN |
| 来源/原件/权利 | 7 | 中证据资料 | 来源列表、原件状态、locator、权利提示 | attachments、source-selection、source-acquisition、materials | source/version/bytes/hash/locator/rights_by_action | 上传/登记/选择/获取路由和服务存在；本轮未做真实上传/Provider | KEEP + ADAPT；一处查看完整来源链 | 原件/权利正反测试，NOT_RUN |
| 证据与缺口 | 8 | 中证据资料 | 主张—证据链、反证/未知、研究缺口 | research-read、task materials/events | source refs、locator、epistemic class、资格分轴 | 代码与读取服务可定位；没有浏览器运行证据 | ADAPT；区分事实/解释/候选/未知 | 每个主张可回链、无证降级，NOT_RUN |
| 知识工作资产 | 9 | 中知识资产 | Asset list/detail/revision/ref | /api/studio/assets | studio.asset_heads/revisions/links/use_events；13类封套 | assets API与studio-assets服务存在 | KEEP；不建第二知识库；补版本/来源/用途视图 | 同项目版本与引用正反验证，NOT_RUN |
| H1/H2/H3导演方案 | 10 | 中导演方案/右导演视图 | 方案比较、选择、节拍编辑 | /api/studio/director-plans、[id]/select、[id]/panels | 正式public.director_plans；delegation/root/snapshot refs | studio-director.ts及路由存在；mohen-cloud Schema缺绑定列 | KEEP + ADAPT；不复制正式导演正文 | 方案差异/选择/返H1测试，NOT_RUN |
| 作品正文与修订 | 11—13 | 右作品舞台/编辑 | Beat/Panel editor、Revision history | /api/works、/api/studio/works/[id]/revisions | publication.work_revisions唯一正文；CAS/幂等 | publication.ts创建草稿/修订服务存在；UI缺完整编辑接线 | KEEP + ADAPT；右区逐段编辑并引用证据 | 编辑/保存/版本差异/恢复，NOT_RUN |
| 局部改写与恢复 | 12—13 | 右作品编辑 | 局部重写、面板编辑、恢复选择器 | rewrite-beat、panels、restore、fork | 不覆盖旧revision；变更含义返回H1 | 相关API目录存在；主Workbench未接完整编辑体验 | ADAPT；先合同核对再接线 | 改一段不污染其他段，旧版可恢复，NOT_RUN |
| 投稿资格/权利检查 | 14 | 右侧提交准备 | Checklist、阻断原因、补证动作 | /api/works/[id]/submit、ensureStudioWorkQualification() | G5独立签发、rights、精确WorkRevision | publication.ts调用资格补齐；studio-formal-qualification.ts仅loopback隔离机器签发 | 设计上显示真实阻断；工程P0回M5 | 正向/反向资格测试，NOT_RUN |
| Admin交接 | 15 | 投稿回执/交接状态 | 精确revision摘要、提交receipt | formalSubmit、formal review/decision chain | Reviewer/Gate/Operator角色分离、submission snapshot | Admin调用链代码存在；同一作品未实测 | KEEP；Studio只交接，不重做Admin | 独立Reviewer正反测试，NOT_RUN |
| WATCH消费与撤权回链 | 15之后 | 交接回执/返回项目 | 发布指针状态、撤权提示 | formalPublish、listWatchEligible、withdraw | 同一WorkRevision与当前资格/权利 | 代码链存在；当前main同一作品端到端NOT_RUN | KEEP；仍归M5/WATCH合同 | 同一修订消费/撤权阻断，NOT_RUN |
| 窄屏与无障碍 | 全旅程 | 三工作区切换 | Mobile workspace switch、focus/status | 前端状态/CSS | 视图偏好与语义状态分离 | studio.css在1100px以下纵向单列；不满足切换要求 | ADAPT；移动端切换委托/研究/作品 | 1440×900/768/390/320、键盘实测NOT_RUN |

#### 11.8.1 关键数据权威约束

- 项目身份首期继续使用studio.projects；Root/Task/Delegation使用现有任务/委托身份和精确回执。
- 工作资产继续使用studio.asset_heads、studio.asset_revisions、studio.asset_links、studio.use_events；任务级research_events/checkpoint不能替代长期资产。
- 导演正文使用public.director_plans；作品正文使用publication.work_revisions；媒资正文使用public.assets。Studio封套/引用只建立关联，不复制正文。
- delegation_id/root_task_ref/research_snapshot_hash/research_source_refs等绑定缺口按既有迁移合同回归M5，不在PDW-02新增字段或写迁移。
- Studio研究读取可按项目授权范围复用合法L0—L4及私有候选；这不等于公众展示、正式史学G资格或媒资许可。
- Creator不能代签专业Gate；Admin运营审核不能替代知识资格；Agent不得直接写正式Truth。

### 11.9 原型真实性与可操作范围

**历史原型源：** [PDW-02 Studio完整创作工作空间HTML原型](prototypes/PDW-02_Studio_完整创作工作空间_可操作原型.html)，仅作第11节历史交互内容参考。**唯一Owner体验原型：** [PDW-00—PDW-02全平台整合原型](prototypes/墨痕_PDW_全平台整合原型_PDW-02_Studio_V0.1.html)，本轮继续在同一文件上形成V0.2体验修订。

**已实现的本地模拟交互：**
- 新建项目、项目切换/列表入口；
- 自然语言输入、对话追加、澄清选项选择；
- 研究进展/证据资料/知识资产/导演方案四视图切换；
- 方案A/B选择；
- 研究暂停、继续、取消的状态反馈；
- 作品认识主线/导演方案/编辑视图切换；
- 段落选择、局部改写、段落编辑；
- 草稿保存、版本选择、版本差异提示、恢复最近保存点；
- 模拟提交预检与资格/权利缺口阻断；
- 桌面三工作区与窄屏委托/研究/作品切换。

**真实性声明：**
- 项目、材料、证据、资产、研究事件、导演方案、作品正文和资格缺口均为明确的设计夹具。
- 所有按钮只在浏览器本地改变演示状态，不调用真实Agent、Provider、数据库、D/L/G、Admin或WATCH。
- HTML的JavaScript语法检查为PASS；结构检查确认核心视图、按钮、移动切换、编辑/恢复、模拟提交和模拟标识均存在。
- 原V0.1未在真实浏览器中执行点击/视口验收。V0.2新增视口优先布局、阶段切换稳定性、墨痕对话历史和舞台决策摘要的本地演示交互；本轮尚未取得真实浏览器点击/多视口证据，浏览器运行状态仍为NOT_RUN。原型不连接真实Agent/API/数据库/Provider/D-L-G/Admin/WATCH。

### 11.10 Owner体验验收任务与失败判据

| 任务 | 起始条件 | 操作步骤 | 预期体验/可观察结果 | 失败判据 | 当前验证层 |
|---|---|---|---|---|---|
| O1 新建研究项目 | 打开HTML原型，处于Studio主工作面 | 新建项目→输入名称和自然语言目标→确认 | 项目标题/当前上下文更新；事件流出现创建记录 | 创建后标题不更新、状态混乱或要求填写技术字段 | HTML模拟可操作；真实Project创建NOT_RUN |
| O2 Agent理解与澄清 | 进入已有项目 | 阅读Agent理解摘要→选择方向→输入补充问题→发送 | Agent回应与当前项目/目标一致；用户可纠正 | Agent忽略当前上下文、只弹固定话术或清空用户输入 | HTML模拟可操作；真实Agent NOT_RUN |
| O3 研究事件和暂停恢复 | 当前研究进行中 | 查看事件→暂停→继续→取消 | 能看见正在做/已做/缺口；暂停不丢项目和已保存资料 | 只显示转圈/百分比；暂停后丢失历史或取消删除资产 | HTML模拟可操作；真实事件流NOT_RUN |
| O4 证据与权利判断 | 中区证据资料 | 打开每项材料，区分来源版本、候选、原件和权利状态 | 用户知道什么已取得、什么待核、什么不可公开 | 将候选/目录/示意材料显示为正式史料或G5合格 | HTML模拟可操作；真实材料/权利NOT_RUN |
| O5 知识资产沉淀 | 中区知识资产 | 查看资产类型、revision、来源/缺口/资格说明 | 能区分工作资产与正式知识对象 | 把研究笔记、作品正文和正式Truth混成一个对象 | HTML模拟可操作；真实资产写入NOT_RUN |
| O6 比较H1/H2/H3方案 | 中区导演方案 | 比较A/B→选择→回看认识主线→进入作品 | 两方案有实质差异，选择不改史实/证据边界 | 仅换标题/颜色；方案无法回到证据或H1 | HTML模拟可操作；真实导演API NOT_RUN |
| O7 编辑、保存、对比、恢复 | 右侧作品 | 选段→编辑/局部重写→保存→查看差异→恢复 | 只改目标段落；保存产生新版本；恢复后可继续编辑 | 编辑覆盖其他段、版本不可区分、刷新后丢失或恢复旧权限 | HTML模拟可操作；真实WorkRevision NOT_RUN |
| O8 投稿准备与Admin交接 | 作品草稿已保存 | 点击模拟提交→查看资格/权利阻断 | 明确看到待核项和不能自签的原因 | 未满足资格仍显示已提交/已发布，或Creator可自签 | HTML模拟阻断可操作；真实Admin交接NOT_RUN |
| O9 窄屏连续工作 | 390px及320px视口 | 在委托/研究/作品间切换，编辑并返回 | 主要操作可达，当前项目/任务/版本连续，320无横向溢出 | 三栏纵向堆叠导致无法回到当前任务或横向溢出 | 原型有切换逻辑；视口实测NOT_RUN |

**签收记录：** Owner体验后，按O1—O9记录PASS/FAIL和具体意见；任何误导性证据、对象错配、权限泄漏、不可恢复的关键操作失败均不得平均通过。Owner意见在本入口内修订，不另建平行缺陷报告。

### 11.11 未决事项、风险与工程移交顺序

1. P0-01/P0-02及P1-05仍是M5既有主线问题，不属于PDW-02设计施工；必须由原M5授权批次处理。
2. P1-01—P1-04、P2-01—P2-03、P3-01是后续Studio工程接线/体验实现项；设计已给出归属和验收，不在本轮修改业务代码。
3. 当前main的真实浏览器、Agent、DB/权限、Provider、同一WorkRevision到Admin/WATCH端到端均未验证。
4. Owner未签收前，PDW-02保持DESIGN_REVIEW / OWNER_REVIEW_REQUIRED；PDW-03/04/05保持NOT_STARTED。
5. 后续工程施工应以本入口第11.8映射为接续依据，先处理M5 P0依赖，再按Project/来源→Agent/事件→知识资产→导演方案→作品编辑/恢复→投稿交接→响应式的顺序接线；不得另建第二套D/L/G生产链。

### 11.12 历史交付文件索引（已由§14—§18更新）

本节仅记录原Studio设计阶段的历史材料，不再作为当前Owner交付入口。现行内容版本为V0.6；当前五层交付、整合原型和Owner验收标准以本文件§14—§18为准。

- 唯一正式入口仍为本文件：tasks/implementation/PDW/PDW-02_Studio工作空间重构正式入口_V0.1.md。
- 历史概念图：tasks/implementation/PDW/concepts/PDW-02_Studio整体工作面概念图.svg；依§12.6仅保留历史档案身份，不作为交付或验收条件。
- 历史Studio独立HTML：tasks/implementation/PDW/prototypes/PDW-02_Studio_完整创作工作空间_可操作原型.html；仅供设计回溯，不是本轮Owner体验入口。
- 当前唯一Owner体验原型见§18.1：tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-02_Studio_V0.1.html。
- 原自检诊断证据仍保留在本文件第1—10节；当前设计裁决与交接结果以§14—§18为准。

### 11.13 原Studio设计阶段结论快照（历史状态，不代表现行任务状态）

**历史阶段设计交付状态：** DESIGN_REVIEW / OWNER_REVIEW_REQUIRED（该状态对应旧Studio设计阶段，已被本文件顶部的现行PDW-02整体状态及第12节执行门禁取代）。

已完成：Studio职责边界、信息架构、端到端旅程、Agent交互合同、视觉规范、完整工作面可操作HTML交互原型、P0—P3逐项处置、设计—工程映射、Owner体验任务。

尚未完成：Owner实际体验并签收；真实浏览器验收；真实Agent/数据库/权限/同一作品发布链运行验收（后者属于M5工程施工，不是PDW-02关闭条件）。

**历史验收任务说明：** 第11.10节O1—O9针对旧三栏原型，保留为历史诊断材料，不作为现行PDW-02的完整验收任务。原PDW-02-B与PDW-02-SR拆分方式已废止；全平台统一体验底座现归PDW-00，Studio工作空间重构完整归PDW-02。现行唯一执行标准为第12节，前置门禁为PDW-00与PDW-01继承性完善均经Owner签收。Owner未签收不得标记CLOSED / OWNER_APPROVED，不得启动PDW-03。

**明确声明：** PDW-02关闭只代表Studio产品设计交付和工程移交完成；不代表Studio代码施工完成、M5真实生产闭环通过、Admin/WATCH运行验收通过或公众开放。


### 11.14｜历史方向裁决与任务归属索引（不再作为执行标准）

本节仅保留历史决策背景。原全平台统一体验底座任务已升格为PDW-00，唯一入口为[PDW-00正式入口](PDW-00_全平台统一体验底座设计补强正式入口_V0.1.md)。Studio工作空间重构完整归入本PDW-02，执行标准以第12节为准。原有子任务拆分方式已废止，不得在新任务中继续使用。

## 12. PDW-02｜Studio工作空间结构重构正式执行标准（V0.4）

### 12.1 任务定位与前置条件

PDW-02是Studio工作空间结构重构的唯一独立任务，继承原PDW-02诊断、自检、设计资产和工程映射，但不把旧三栏布局视为既定答案。PDW-00已完成并经Owner签收，PDW-01已完成继承性完善并正式关闭；启动前置条件已满足。PDW-02不重新设计全局墨痕、全局导航或全站视觉底座，统一遵循PDW-00正式规范。

### 12.2 既有输入与继承边界

- 既有Studio自检报告第1—10节及原完整体验设计第11节保留为诊断和历史设计输入，不自动视为最终布局裁决。
- 既有三工作区职责、16步创作旅程、Agent状态/人工控制点、视觉要求、设计—工程映射、概念图和HTML原型均需复审；不得因文件存在就默认继承。
- 继承PDW-00的墨痕全局组件、导航、视觉Token、响应式与可访问性规范；Studio可保有自身任务气质，但不得另造全局组件体系。
- 保留既有Project/Task/Owner校验、来源/原件链、D/L/G唯一生产链、13类知识资产合同、正式导演方案/作品正文、Admin/WATCH治理链；不重建业务合同。

### 12.3 核心设计问题与约束

- 重新评估原五图UI、原三栏布局及其继承价值；不得预设三栏、两栏或单栏，也不得预设左侧固定墨痕。
- 以创作者完整任务为组织依据，验证“目标被理解—研究发现—认识形成—作品逐渐成熟—依据可回查—用户可干预”的连续体验。
- 研究进展、证据资料、知识资产、导演方案四类能力必须完整承载，保留业务身份、数据身份、版本、权限、资格及可追溯关系；可按创作情境采用工作面、抽屉、回查或阶段视图，不要求常驻并列。
- 作品舞台是核心创作成果的主要呈现对象，但是否作为唯一默认主舞台，须通过方案比较与旅程验证决定。
- Studio不能退化为聊天窗口，也不能把四类研究能力降为聊天记录。

### 12.4 必须完成的研究与设计步骤

1. 深读PDW-00正式规范及PDW-01继承性完善成果，形成Studio适配约束清单。
2. 盘点现有五图UI、Studio三栏HTML、概念图、Owner意见和真实main代码，逐项标记KEEP/ADAPT/REBUILD/DROP/REFERENCE_ONLY。
3. 至少提出两种完整工作空间结构方案，使用同一组用户任务和验收标准比较；说明认知负担、创作连续性、资料回查、Agent在场、屏幕空间和响应式代价。
4. 完成角色/任务矩阵、信息架构、完整创作旅程、关键状态、人工控制点、异常/恢复和跨页面交接。
5. 完成Studio完整视觉与交互设计，严格继承PDW-00全局设计系统。
6. 交付一份完整可操作Studio工作面HTML交互原型，覆盖项目进入、委托、研究过程、证据/资产回查、导演方案、作品生成/局部编辑、保存/版本差异/恢复、暂停/继续/取消、资格阻断和窄屏切换；模拟功能显式标注。
7. 完成设计—工程逐项映射，说明既有实现继承、需适配/重构的代码、接口/数据依赖和M5回归归属；不得擅自修改业务代码或既有合同。
8. 完成Owner体验任务、失败判据、签收记录及PDW-02关闭回执。

### 12.5 交付清单与关闭条件

交付：既有成果继承清单、至少两种方案比较、最终结构裁决、完整角色/任务/旅程、信息架构、Agent与人工控制合同、视觉交互规范、可操作HTML交互原型、设计—工程映射、Owner验收任务和关闭回执。

关闭：PDW-00与PDW-01已签收；两种以上方案比较完整；四类研究能力均有明确承载；作品创作主线完整可操作；PDW-00全局组件/视觉/导航一致；HTML交互原型完整；工程映射及M5回归归属明确；Owner完成体验并明确签收。关闭不代表业务代码施工或M5运行验收通过。


## 12.6 原型交付标准修订（Owner 2026-11-27裁决）

PDW-02及后续设计任务不再制作或要求交付概念图图片。唯一视觉/交互原型交付物为完整、可操作的HTML交互原型。HTML必须直接呈现整体页面构图、信息层级、视觉语言、关键状态、响应式行为和交互路径；不得以静态图片替代，也不得将历史SVG概念图列为准出条件。既有概念图只保留历史档案身份，不再更新、不再验收。


### 12.7 PDW全局统一施工阶段门（历史版本；现行以PLAN V1.16 §6.1.2为准）

PDW-02是设计工作包，不是单包完成后即可开工的施工授权。Studio工作空间设计与本入口规定的五层交接全部完成并经Owner签收后，本包状态记为`DESIGN_COMPLETE / HANDOFF_READY / IMPLEMENTATION_NOT_STARTED`；该状态不代表Studio代码施工已获授权。

- PDW-02必须按顺序等待PDW-00全局底座及PDW-01 HOME继承性完善均完成设计并经Owner签收后，方可启动Studio设计。
- PDW-02交接完成后，仍须等待PDW-03 EXP、PDW-04 Admin、PDW-05个人空间全部完成设计交接并经Owner签收。
- 随后执行PLAN V1.16 §6.1.2阶段B全平台统一工程交接审查；只有Owner签署统一实施基线并明确授权后，才可进入阶段C启动PDW专项施工。
- 施工中发现设计缺口、跨页面冲突或关键状态遗漏，暂停受影响事项并退回本入口补充；工程执行方不得自行改写已签收设计。
- 本阶段门不暂停M5既有合同、已授权工程或必要阻断修复；Studio既有M5业务合同、权限、数据与D/L/G生产链仍按各自原合同执行。WATCH仍遵循M5原合同。

本段记录2026-11-28阶段门写入时的历史状态快照。PDW-00/01前置条件现已满足，PDW-02当前状态及后续任务以本入口顶部、§19—§20、PLAN V1.16和CURRENT为准；不得继续使用本段旧状态。阶段A/B/C门禁仍以PLAN V1.16 §6.1.2为现行权威，不授权任何超出阶段C明确授权范围的业务代码、API、数据库、Schema、权限/RLS、CI、部署或生产变更。


---

## 13. PDW-02启动前置条件更新（2026-11-29）

- PDW-00：已完成并经Owner签收。
- PDW-01：已完成并正式关闭；Owner已认可V0.3原型效果，五层技术交付由执行方自检PASS。
- PDW-02状态：`NOT_STARTED / READY_TO_START`。
- 本状态只表示允许启动PDW-02设计，不表示PDW-02设计已开始或已交付，也不授权Studio业务代码施工。
- 启动后严格按本入口第12节执行；Owner只需验收最终可操作HTML原型效果，技术文件和工程映射由执行方自检。


---

## 14. PDW-02本轮正式执行｜继承性审查与Studio结构裁决（2026-11-29）

### 14.1 本轮实际读取与基线

本轮按PLAN V1.15和本入口执行，直接读取main最新版本，不以聊天摘要代替原件：

- PLAN：tasks/implementation/MAB/PLAN.md，V1.15；重点核对§0、§6.1.1、§6.1.2。
- CURRENT：PDW-00已签收、PDW-01已关闭、PDW-02为NOT_STARTED / READY_TO_START。
- progress：核对PDW-00、PDW-01的原始交付与状态沿革。
- PDW-00正式入口：现行内容V0.9，OWNER_APPROVED。
- PDW-01正式入口：现行内容V1.5，§27为唯一关闭记录。
- PDW-02正式入口：本文件原V0.5；本轮补充后升级V0.6。
- PDW-01唯一原型：PDW-01_HOME_CEI_V1.8.3_PDW00视觉统一校准_可操作原型_V0.3.html，Blob SHA 77738a04b25a8364194adddf17a571eaefe88ce3。
- CEI HOME主体来源：tasks/research/CEI-01/prototypes/墨痕_全工作面继承整合_HTML原型_明亮雅致版.html，Blob SHA 52334737b590d2cb0b7068b1c45d9ad0e144bbfa；本轮通过Git Blob读取完整内容（约2,399,164字符）。
- 当前main最新提交（本轮设计启动时）：99f004c99cff2003917f6321061b68d38cd8d486。

PLAN V1.15 §6.1.2阶段A允许启动PDW-02设计；本轮未启动任何Studio业务代码施工。

### 14.2 全局继承审查结论

**裁决：KEEP；Studio只增加页面专属工作空间，不复制或改写PDW-00全局框架。**

PDW-01 V0.3的外层结构实际包含：

- 桌面全局顶部导航：HOME、EXP、WATCH、Studio、Admin及个人入口；
- 同一全局内容舞台与全局页尾；
- 移动端底部导航；
- 外层墨痕印记、轻提示及服务面板；
- HOME iframe/srcdoc容器；
- HOME→EXP交接浮层及返回锚点处理。

本轮新原型继续使用V0.3同一外层HTML、导航、页尾、移动端导航和HOME iframe，不另建第二套全局外壳。Studio作为同一stage中的并列工作面加入，页面切换由现有全局导航控制。

**墨痕继承处理：** Studio不增加独立Agent、独立头像或独立聊天框，直接调用V0.3外层墨痕入口与面板，并在打开时更新当前Studio项目/阶段情境。V0.3嵌入的CEI HOME原始源码本身保留HOME局部墨痕入口；为避免HOME工作面出现外层与内层两个同时可见的入口，新原型在HOME状态隐藏外层墨痕，在Studio状态使用外层统一入口。HOME原有局部交互不删除、不重写。此处理属于原型层的可见入口协调，不代表生产Agent Runtime或全局宿主已完成工程统一。

**全局视觉继承：** Studio使用PDW-00 V0.9正式Token：paper-50 #F7F8F4、paper-100 #EEF3EF、surface #FFFEFA、ink-900 #203B39、ink-700 #49625D、teal-700 #2C665E、teal-100 #E3EEE8、line #DCE5DE、muted #71817B；暖金仅作为少量材料提示，不承担主操作色。Studio保留创作工作面的独立空间气质，但不另建全局配色、字体或状态语义。

### 14.3 HOME完整性审查结论

**裁决：完整继承，不重做、不替换、不弱化。**

对V0.3内嵌HOME srcdoc实际解码检查：

| HOME要求 | 源码核验结果 | 裁决 |
|---|---|---|
| CEI V1.8.3主体 | V0.3的homeFrame.srcdoc直接承载CEI主体 | KEEP |
| 六种发现视角 | 六个具体视角组；另有“漫游全部”总览，共七个组入口 | KEEP |
| 27条设计数据 | 实际识别27个不同story id | KEEP |
| 多尺度错落卡片 | 卡片按不同宽、高、垂直位置生成，并复制为连续漫游序列 | KEEP |
| 自动流动与显式暂停 | 默认flowing状态、requestAnimationFrame连续流动、flowToggle显式暂停/恢复 | KEEP |
| 附近线索浮层 | nearPanel、openNear、关联线索按钮及关闭行为存在 | KEEP |
| HOME→EXP交接 | CEI_NAV_EXP postMessage，传递对象/问题等上下文 | KEEP |
| 返回锚点 | CEI_HOME_CAPTURE、CEI_HOME_PAUSE、CEI_HOME_RESTORE保留视角、焦点及横向位置 | KEEP |
| 明亮清润的外层统一 | V0.3外层采用PDW-00浅纸/浅青灰；HOME内部原有沉浸色彩保持原样 | KEEP |

**明确保护措施：** 新原型以V0.3文件为源生成；HOME iframe的srcdoc主体不作内容重写，原有27条数据、六种视角、漫游、暂停、附近线索及EXP返回机制均保留。Studio显示时只隐藏HOME iframe，不卸载、不重建、不重置HOME状态；返回HOME后继续使用原有iframe实例。

### 14.4 整合原型技术结构审查

V0.3采用单一父HTML外壳，HOME内容通过iframe的srcdoc载入；父页面监听来自HOME iframe的postMessage，并调用HOME暴露的capture/pause/restore接口。该方式是当前已签收基线，不应将Studio再做成第二份独立HTML。

本轮采用以下整合方式：

1. 保留原父页面shell、HOME iframe/srcdoc、EXP浮层、导航、Footer和外层墨痕组件。
2. 在同一父页面stage中新增Studio工作空间section；Studio不再单独生成第二个HTML文件。
3. HOME与Studio通过同一全局导航切换；切换时只改变显示状态，不重新加载HOME iframe。
4. Studio专属CSS使用pdw02-studio-integration作用域标识及studio前缀，避免污染HOME iframe样式。
5. Studio交互脚本在父页面初始化，使用独立的studio状态变量；不依赖iframe内DOM，不通过postMessage传递Studio业务状态。
6. HOME原有postMessage仅继续承担HOME→EXP交接；Studio不复用该消息通道冒充真实跨页业务服务。
7. 全局页尾、顶部导航、移动端底部导航和外层墨痕均保持单份；Studio不重复绘制。

**技术风险与处理：** V0.3历史上曾出现iframe内嵌脚本提前终止。本轮不重新拼接或解析HOME内部脚本，而是原样继承V0.3已修复的homeSource字符串和frame.srcdoc赋值结构；Studio脚本置于父页面原脚本中。静态语法检查分别覆盖父页面脚本与可提取的HOME脚本。真实浏览器加载、控制台和交互仍为NOT_RUN，不以静态检查推定通过。

---

## 15. Studio工作空间结构方案比较与最终裁决

### 15.1 方案A｜项目驱动的阶段焦点工作台（采用）

以一个持续项目为工作上下文，以“委托—研究—认识—创作—交付”组织用户旅程。每个阶段只突出当前最重要的工作对象；资料、证据、知识资产和导演方案作为可随时打开的项目资料抽屉，按需回查，不常驻并列。墨痕通过PDW-00全局入口提供情境协作。

### 15.2 方案B｜固定多工作区并列（不采用）

将对话/委托、研究资料、作品舞台固定为多个常驻栏位，所有内容同时显示。

### 15.3 同一用户任务比较

| 评价维度 | 方案A：阶段焦点工作台 | 方案B：固定多工作区并列 |
|---|---|---|
| 新建项目与发起委托 | 委托阶段集中说明目标、材料和期望成果 | 输入区与其他工作区并列，首次进入需理解多个区域 |
| 研究进展 | 研究阶段以真实事件和当前问题为主 | 研究信息容易被其他栏位压缩 |
| 资料/证据/资产回查 | 通过同一资料抽屉按类型切换，保持当前任务上下文 | 常驻展示更直观，但长列表、版本和资格信息易形成密集面板 |
| 导演方案与认识形成 | 独立认识阶段比较方案并回到依据 | 容易把导演方案压缩为研究栏中的一张卡片 |
| 作品编辑 | 创作阶段让作品成为主舞台 | 作品栏长期占据固定空间，研究阶段也无法充分利用屏幕 |
| 墨痕在场 | 全局入口负责协作；页面只呈现必要观察和任务状态 | 容易再次把墨痕固定成一栏或聊天窗口 |
| 桌面屏幕空间 | 当前任务优先，资料抽屉按需出现 | 三栏宽度互相竞争，内容密度高 |
| 移动端 | 同一阶段切换，抽屉全屏展开 | 多栏纵向堆叠后任务连续性弱 |
| 用户理解成本 | 按自然工作过程理解，不要求学习内部流水线 | 用户必须同时辨认多个工作区及其关系 |

**方案A胜出原因：** Studio的核心不是同时监看多个内部模块，而是让一个项目从问题逐步发展成有依据、可修订、可交付的作品。阶段焦点可以保持认知连续性；按需资料抽屉则确保研究进展、证据资料、知识资产、导演方案不被聊天记录吞并，也不需要固定三栏。

### 15.4 最终空间架构

- **全局层：** PDW-00顶部导航、页尾、移动端导航、墨痕唯一可见入口。
- **项目层：** 当前项目名称、项目切换、新建项目、本地演示/真实服务状态提示。
- **旅程层：** 委托、研究、认识、创作、交付五个阶段入口；阶段表达用户工作，不直接暴露D00—D05或G0—G5。
- **主舞台：** 单一当前工作面。研究阶段展示任务问题、研究事件、当前判断和暂停/继续/结束控制；认识阶段展示时间、空间、关系、比较和当下连接；创作阶段展示作品结构、段落编辑、版本保存与恢复；交付阶段展示资格、来源、媒资权利和审核缺口。
- **项目资料抽屉：** 资料、证据、知识资产、导演方案四类回查视图。打开抽屉不离开当前阶段，关闭后返回原工作位置。
- **墨痕协作：** 通过全局入口唤起，当前情境随项目与阶段更新；不在Studio内部再放一个独立Agent。
- **移动端：** 阶段导航横向可滚动；主舞台单列；资料抽屉全屏；不把桌面多个工作区纵向堆叠。

### 15.4.1 Studio在三模式双组件体验架构中的职责与约束

PDW-02是Studio模式的专属设计工作包。Studio采用“Studio研究/创作视觉舞台 + 全平台统一墨痕体验组件”的双组件体验组织形式，但不采用固定左右双栏或常驻双面板作为默认布局。方案A“项目驱动的阶段焦点工作台”继续有效：视觉舞台以当前项目和五阶段旅程为主线，随委托、研究、认识、创作、交付呈现不同的核心对象与进展。

- **视觉舞台是Studio的工作主体：** 必须让用户看见研究如何推进、认识如何形成、作品如何逐渐成形及如何进入受控交付；不能只展示导航、表单、任务列表或内部D/L/G流程状态。
- **墨痕是全局组件，不是Studio自有组件：** 使用PDW-00唯一墨痕入口、身份、视觉形象、状态语义、交互规则和Context Envelope；不得增加Studio Agent、第二头像、独立聊天框或另一套情境感知规则。
- **Studio提供模式情境输入：** 包括当前Project/Owner、五阶段位置、当前研究问题/任务、选中材料/证据/知识资产/导演方案、作品及精确修订引用、用户意图和当前授权范围。具体字段、合法性、失效与权限判断服从PDW-00全局Context Envelope及服务端既有合同；本入口不得自行改写全局标准。
- **二级组件只服务Studio职能：** 项目阶段主舞台、研究进展、证据回查、知识资产、导演方案、作品编辑/预览、版本差异/恢复和交付检查等，依据Studio旅程独立组织。不得直接移植EXP的自由探索工具体系，也不得把WATCH的正式消费播放器/公开内容浏览控件作为Studio主工作流。
- **跨模式连接采用受控交接：** 可引用EXP明确选择的探索对象/问题，也可将经正式审核发布的精确作品修订交由WATCH消费；必须重新校验用户确认、对象版本、资格、权利、consumer与scope。双组件连续性不意味着功能混合或数据自动共享。

本节落实PLAN V1.16 §6.1.1的三模式体验组织约束。它不改变PDW-02方案A，不构成Studio业务代码施工授权，也不提前启动PDW-03。

### 15.5 完整用户旅程与人工控制点

| 阶段 | 用户目标 | Studio主要承载 | 墨痕/系统协作 | 用户控制点 |
|---|---|---|---|---|
| 委托 | 说明想弄明白的问题 | 项目创建、自然语言目标、材料与成果预期 | 理解、澄清、建议研究范围 | 修改问题、确认委托、补充材料 |
| 研究 | 看见研究如何推进 | 研究事件、资料候选、证据缺口、暂停/继续/结束 | 按授权读取资料并沿唯一D/L/G主线组织研究 | 追问、补充、暂停、停止、查看依据 |
| 认识 | 理解发现意味着什么 | 认识主线、时间/空间/关系/比较、导演方案 | 区分事实、证据、解释和推测；提出可回查的表达方向 | 比较方案、选择方向、退回补证 |
| 创作 | 将认识变成作品 | 作品结构、段落编辑、局部修改、版本差异和恢复 | 按选定导演方案辅助组织与改写 | 编辑、拒绝建议、保存、恢复 |
| 交付 | 判断能否交接审核 | 作品版本、来源/权利/资格预检、交付状态 | 检查缺口并说明不能提交/发布的原因 | 补充材料、继续修改、发起正式交接 |

### 15.6 关键状态与异常/恢复规则

- 项目：未创建、已创建、打开、归档/不可访问；项目身份必须由真实服务端Owner校验，原型不得假称创建成功。
- 委托：草拟、待用户确认、已确认、需澄清、已取消。
- 研究：待开始、排队、进行中、等待用户、暂停、部分完成、完成、HOLD/失败、已停止。关闭墨痕面板不等于停止研究。
- 资料：候选、已取得原件、版本/定位待核、权利待核、不可用；不得把候选材料显示成正式史料。
- 认识/知识资产：工作笔记、证据引用、研究解释、关系候选与正式知识资产身份分开；资格状态不得由前端自行提升。
- 导演方案：候选、比较中、已选、需调整；选择方案不改变史料事实或来源资格。
- 作品：草稿、已保存修订、待预检、阻断、正式投稿、审核退回/通过、发布、撤回；正式状态只能来自真实服务端回执。
- 交付失败：保留当前项目、已保存资料和版本；明确缺口、责任和恢复动作，不用“完成”动画掩盖HOLD。

---

## 16. 组件与行为契约层

| 组件/区域 | 职责与行为 | 状态/边界 |
|---|---|---|
| GlobalHeader / MobilePrimaryNav | 沿用PDW-00全局导航与当前页状态 | 不在Studio内复制 |
| GlobalFooter | 沿用PDW-00全局页尾 | Studio不另建页尾 |
| MohenHost / MohenPanel | 使用PDW-00全局唯一服务入口；按全局Context Envelope接收最小Project/阶段/对象/意图/授权情境输入 | 不新增Studio Agent或局部情境感知规则；关闭面板不取消任务，全局身份/状态/权限语义不变 |
| StudioProjectHeader | 当前项目、切换、新建、状态提示 | 真实Project和Owner校验由服务端负责 |
| StudioJourney | 委托/研究/认识/创作/交付切换 | 阶段为用户工作视图，不代表D/L/G Gate状态 |
| StudioStageCanvas | 当前阶段主舞台 | 同时只有一个阶段主视图激活 |
| ResearchEventStream | 按时间呈现真实研究事件、缺口与回执 | 原型事件为夹具；生产端应消费既有events接口 |
| ProjectMaterialDrawer | 资料、证据、知识资产、导演方案四视图 | 保留对象身份、版本、来源、权利和资格区分 |
| InsightCanvas | 时间/空间/关系/比较与当下生活连接 | 事实、证据、解释、推测必须分层 |
| DirectorPlanChoice | 比较并选择导演方案 | 复用既有DirectorPlan；不另造导演数据源 |
| WorkEditor | 作品结构、段落编辑、局部修改 | 正文仍以publication.work_revisions为正式权威，不复制第二正文 |
| RevisionControls | 保存、版本差异、恢复 | CAS/幂等/不可变修订由服务端实现 |
| DeliveryPreflight | 展示来源、资格、媒资权利及交接缺口 | UI预检不能替代独立Reviewer/G5或正式发布资格 |
| StudioToast / Modal / Drawer | 本地操作反馈、确认与抽屉 | 键盘可达、Escape关闭、焦点返回；真实浏览器验证NOT_RUN |

**Agent行为约束：** 墨痕可理解项目目标、提出澄清、总结研究进展、指出证据缺口、比较叙事方向、协助修改作品；涉及新任务、外发资料、付费调用、正式提交、审核、发布、撤回等副作用时，必须依现有合同获得用户确认或对应独立权限。不得让UI显隐代替服务端权限判断。

---

## 17. 设计—工程映射层

本轮只读核对当前main。main从既有Studio业务审查基线2388af125300efb73e27b3c3804982a56f5a9d36到设计启动HEAD 99f004c99cff2003917f6321061b68d38cd8d486，比较结果为229个提交、18个文件差异；差异仅涉及治理文档、PDW入口和原型文件，未发现Studio业务源码路径变更。因此既有代码审查仍可作为当前代码基线，但本轮仍重新读取关键文件确认路径与SHA。

| 设计要求 | 当前main实际代码/证据 | 处理裁决 | 后续工程约束与验收 |
|---|---|---|---|
| Studio登录与工作面入口 | apps/web/app/studio/page.tsx，服务端getSession后渲染StudioWorkbench；SHA 4cb36fc1f8cfa9b3e30ef12ae37b3ebb1fbb5530 | KEEP | 保留服务端会话门禁，不在客户端伪造身份 |
| 项目、研究与主工作台 | apps/web/app/studio/StudioWorkbench.tsx；SHA 9150a48d4988681172c45d3452444659ef061cb4 | ADAPT | 保留既有API与项目/任务绑定；补齐连续上下文、事件消费、项目恢复与工作阶段呈现 |
| 资料台/项目笔记 | apps/web/app/studio/desk/page.tsx；SHA c9c1bed0f2db170f98d68125397b887c37f86c8f | ADAPT | 资料导入、项目笔记和研究计划纳入同一Project上下文视图；不再要求用户理解独立资料台入口 |
| Studio现有视觉与响应式 | apps/web/app/studio.css；SHA 7764393532d2d9a9e9962285c4033b5c16b5b638 | ADAPT | 既有Token可复用；取消机械纵向堆叠，按阶段焦点和抽屉方式实现窄屏 |
| 双组件体验组织与模式职能隔离 | 本入口§15.4.1；PDW-00全局墨痕合同；EXP/Studio/WATCH三模式边界见专题参考 | ADAPT | Studio舞台呈现研究与创作过程；只使用Studio专属二级组件；墨痕使用全局唯一组件和Context Envelope；不得混入EXP探索工作流或WATCH正式消费工作流 |
| 全局导航与根布局 | apps/web/app/components/GlobalNav.tsx，SHA 758c0fb9f25c8f2807a1ff26290095f2aa64d6a5；apps/web/app/layout.tsx，SHA 837c8451e905cdc110343a2fdfe2902e0dec3d5d | KEEP / STAGE-B REVIEW | PDW-02只消费PDW-00设计合同；不修改GlobalNav或根布局，不在本轮施工 |
| 研究事件流 | 既有/api/studio/research-tasks/:id/events；旧StudioWorkbench未消费连续事件流（见本入口§4） | ADAPT | 接入既有事件API；状态只展示服务端事件与回执，不做假进度 |
| 资料/证据/知识资产 | 既有/api/studio/assets、ProjectNotebook、ResearchPlan及来源/原件链 | ADAPT | 使用现有资产身份、revision、来源/权利与use_events；不新建同义Truth库 |
| 导演方案 | 既有/api/studio/director-plans与studio-director.ts | KEEP / ADAPT | 复用正式DirectorPlan、Project/Delegation/Root绑定；不另建导演方案存储 |
| 作品编辑与修订 | 既有works/revisions、rewrite-beat、panel、restore等API；旧主UI未接齐编辑能力 | ADAPT | 作品正文继续以publication.work_revisions为权威；版本保存遵循CAS/幂等 |
| Admin审核/发布 | 既有AdminWorkbench、formalDecide、formalPublish及独立Reviewer/Gate链 | KEEP / DEFER_TO_M5 | Studio只做正式交接；不重建Admin、不代签、不改变G5和媒资权利 |
| WATCH消费与撤权 | 既有listWatchEligible、发布指针及撤权链 | KEEP / OUT_OF_SCOPE | WATCH只消费合法发布的同一WorkRevision；不改WATCH消费合同 |
| D/L/G与Runner/Registry | 现有唯一生产链和专业合同 | KEEP / OUT_OF_SCOPE | Studio UI只表达用户可理解的任务状态；不新增第二Runner/Registry/Gate，不修改D/L/G |
| 13类知识资产、RLS/Schema | 既有资产合同和数据权限边界 | KEEP / DEFER_TO_AUTHORIZED_M5 | 不新增字段、不写迁移、不改RLS；所有真实数据访问仍由服务端校验 |

### 17.1 本轮代码施工边界

本轮只新增设计交接HTML原型与设计交付材料；不修改apps/web业务代码、API、数据库、Schema、RLS、Agent Runtime、D/L/G、Runner/Registry、Admin、WATCH、CI、部署或生产资格。上表中的ADAPT均是后续阶段C设计交接建议，不是本轮施工授权。

---

## 18. 可操作整合原型、执行方自检与Owner体验

### 18.1 唯一原型交付物

**唯一全平台整合原型：**

tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-02_Studio_V0.1.html

当前Blob SHA：b5d45f6877dc9631f445c9755a96af4f6e532512；最近交互修订提交：af250579088dab3f6b8e56c34358751b200ad8b3。

该文件由PDW-01 V0.3直接继承形成，包含HOME和Studio两个工作面，使用同一全局导航切换。不得另将旧Studio独立原型作为本轮Owner交付入口。

旧Studio独立原型 PDW-02_Studio_完整创作工作空间_可操作原型.html 降为历史设计参考，不再作为本轮交付或Owner体验入口。

### 18.2 Studio关键交互覆盖

| 用户动作 | 原型表现 | 模拟边界 |
|---|---|---|
| 切换/新建项目 | 项目菜单、项目名称更新、新建项目弹窗 | 本地状态，不创建真实Project |
| 发起委托 | 输入自然语言目标、选择示例问题、确认委托 | 不调用真实Agent或Research Task |
| 查看研究进展 | 研究事件流、当前观察、缺口和任务状态 | 演示事件，不消费真实events API |
| 暂停/继续/结束 | 控件改变本地演示状态 | 不调用Runner或服务端停止接口 |
| 提供资料 | 资料抽屉可选择本地文件并显示选择反馈 | 仅浏览器本地选择，不上传、不保存、不外发 |
| 回查证据/知识资产 | 资料抽屉四类视图切换 | 设计夹具，不创建真实资产或Gate |
| 选择导演方案 | A/B方案比较与选择状态 | 不创建或更新真实DirectorPlan |
| 编辑作品 | 段落选择、文本编辑、保存新版本、版本选择和恢复 | 本地文本状态，不创建WorkRevision |
| 交付预检 | 展示来源/资格/媒资缺口并保持HOLD | 不调用Admin、Reviewer、G5、发布或WATCH |

### 18.3 执行方静态自检

| 检查项 | 结果 | 证据/限制 |
|---|---|---|
| 最新基线与规定文件读取 | PASS | main最新文件SHA、版本和状态已核对 |
| PDW-00全局继承 | STATIC PASS | 同一外层导航、Footer、移动导航、墨痕组件与Token |
| HOME V0.3继承 | STATIC PASS | V0.3为生成源；HOME iframe/srcdoc主体未重写；27条数据及交互接口保留 |
| 整合原型单文件结构 | STATIC PASS | 单一HTML、一个HOME iframe、一个Studio section、一个外层全局导航体系 |
| Studio无独立Agent | STATIC PASS | Studio不新增Agent组件；使用外层全局Agent入口 |
| 关键交互结构 | STATIC PASS | 项目、委托、研究、抽屉、导演方案、编辑、版本、预检等控件存在 |
| 父页面JavaScript语法 | PASS | V8 Function构造静态编译通过；未执行浏览器交互 |
| HOME srcdoc内嵌JavaScript语法 | PASS | 从继承的homeSource提取后独立静态编译通过；未改变HOME脚本内容 |
| HTML DOM完整性/浏览器渲染 | NOT_RUN | 未运行真实浏览器DOM解析与视觉检查 |
| HOME/Studio导航点击与状态保持 | NOT_RUN | 未进行浏览器实际点击 |
| 桌面/平板/移动端视口 | NOT_RUN | 仅完成响应式CSS静态检查 |
| 键盘/触屏/屏幕阅读器/焦点 | NOT_RUN | 未执行辅助技术实测 |
| 真实Agent、Project、资料上传、D/L/G、Admin/WATCH | NOT_RUN / OUT_OF_SCOPE | 原型全部为本地模拟，不连接生产服务 |
| 业务代码/API/数据库/Schema/RLS/CI/部署改动 | NONE | 本轮未修改 |

**重要真实性声明：** HTML原型的可操作性不等于生产能力接通。项目、资料、事件、资产、导演方案、作品版本和交付预检均是设计夹具与本地模拟。真实业务能力必须在后续获得授权的工程阶段按既有合同接线和验收。

### 18.4 Owner体验任务与失败判据

1. **HOME继承：** 从全局导航进入HOME，体验六种发现视角、27条内容、连续漫游、暂停、附近线索及EXP交接/返回。失败：HOME内容或滚动位置丢失、卡片数据减少、暂停失效或返回锚点错位。
2. **项目进入与新建：** 进入Studio，切换项目并创建演示项目。失败：项目上下文不清、操作结果无反馈或把本地模拟误称真实创建。
3. **自然语言委托：** 输入一个研究问题并确认。失败：必须填写D/L/G等内部字段、用户不能修改问题或委托结果与当前项目脱节。
4. **研究过程控制：** 查看事件、暂停、继续、结束。失败：只显示装饰性进度、结束任务导致项目或资料消失，或模拟状态被误认为真实后台任务。
5. **资料/证据/资产回查：** 打开资料抽屉并切换四种视图；选择本地资料。失败：候选资料被当成正式史料、事实/解释混淆、文件被误认为已上传。
6. **认识与方案选择：** 查看时间、空间、关系、比较及当下连接，比较A/B方案。失败：方案只是换标题/颜色，或缺少回到证据依据的路径。
7. **作品编辑与恢复：** 切换段落、修改文字、保存新版本、选择版本和恢复最近保存点。失败：无法编辑、版本状态不清、恢复操作覆盖未保存内容或误称真实WorkRevision。
8. **交付阻断：** 执行模拟预检。失败：来源、资格、媒资权利未满足却显示已提交、已审核、已发布或可被WATCH消费。
9. **响应式体验：** 在窄屏切换阶段、打开资料抽屉、编辑段落并返回。失败：横向溢出、关键操作不可达、工作上下文丢失或抽屉无法关闭。

### 18.5 本轮状态与下一步

本轮完成继承审查、结构方案比较、最终空间架构、五层交接材料首版及单文件整合HTML原型首版。当前状态为：

DESIGN_REVIEW / OWNER_REVIEW_REQUIRED / IMPLEMENTATION_NOT_STARTED

Owner仅需体验上述唯一整合原型并反馈视觉、结构和操作体验；五层材料、源码映射、版本、路径和技术验证边界由执行方负责。收到Owner意见后，在本入口内定向修订，不重开PDW-00或PDW-01，不另建Studio独立原型。

本工作包仍处于PLAN V1.15 §6.1.2阶段A。PDW-02未签收前不得启动PDW-03；PDW-02签收后也不得启动Studio业务代码施工。必须等待PDW-00至PDW-05全部设计签收，之后进入阶段B全平台统一工程交接审查；阶段B通过并取得Owner明确阶段C授权后，才可开展PDW专项业务代码施工。


---

## 19. 跨工作面体验架构专题参考与PDW-02约束

新增专题文件：

`tasks/research/PDW/墨痕双组件体验范式与跨工作面体验架构专题_V0.1.md`

文件编号：`PDW-EXPERIENCE-ARCH-01`；文档版本：V0.2（仓库路径沿用V0.1初始文件名以保持既有引用稳定）；状态：`PROPOSAL / OWNER_REVIEW_REQUIRED / NOT_A_DESIGN_AUTHORITY`。

该专题记录“EXP、Studio与WATCH三种模式共享双组件体验组织形式”的上位体验架构：双组件仅是三种模式的体验组织形式；墨痕是全平台统一体验组件。三个模式各司其职，分别呈现探索过程、研究与创作过程、正式作品体验过程；三种视觉舞台及其二级组件体系必须依据各自职能独立设计，不能相互混杂或套用。墨痕在三个模式下提供相应情境服务，但全局情境感知标准统一，不得由模式局部改写。HOME、ADMIN和个人空间不采用双组件组织形式，但仍使用全局墨痕组件。

**本轮Owner已要求将上述上位体验约束纳入PLAN V1.16 §6.1.1/§6.1.2；本PDW-02入口V0.7进一步落实其中Studio部分。** 专题文档是解释性参考材料，不取代PLAN、PDW-02本入口、PDW-00已签收的全局组件标准或M5既有WATCH业务合同。专题仍不构成EXP/WATCH的具体设计签收，也不产生额外工作包或施工授权。

当前PDW-02方案A“项目驱动的阶段焦点工作台”继续有效。Studio必须体现“Studio研究/创作视觉舞台 + 全局墨痕体验组件”的双组件组织关系，但不要求固定左右双栏；舞台及二级组件只服务Studio职能，墨痕使用PDW-00全局唯一组件和Context Envelope，不新增Studio Agent或局部情境感知规则。

- 不修改PDW-00、PDW-01已签收成果；
- 不改变PDW-02方案A，不另建Studio原型；
- PDW-02未完成Owner体验签收前，不启动PDW-03 EXP；
- WATCH继续归M5既有合同与授权，不新建WATCH PDW工作包；
- 不启动任何业务代码施工，仍须遵守PLAN阶段A/B/C门禁。

后续定向补强应在本入口及唯一整合HTML原型内完成；不得另建平行施工计划或重复的页面设计权威文件。

---
## 20. 下一步唯一任务｜PDW-02设计交付定向补强与整合原型完善

**任务状态：** READY_FOR_CONTINUATION / DESIGN_REVIEW / IMPLEMENTATION_NOT_STARTED。该任务是PDW-02当前设计审查的续作，不是新建PDW工作包，不重启PDW-00/01，也不授权Studio业务代码施工。

**唯一目标：** 在方案A“项目驱动的阶段焦点工作台”和现有全平台整合HTML原型基础上，补齐首轮交付审查发现的关键体验缺口，使Studio真正呈现连续的研究与创作过程，并符合PLAN V1.16 §6.1.1的双组件与全局墨痕约束。

**必须完成的定向补强：**

1. **项目上下文真实切换：** 至少两个演示项目使用完整且互不相同的演示夹具；切换项目时，研究事件、证据、知识资产、导演方案、作品段落、版本和交付状态必须整体切换，不能只更新项目名称。
2. **证据可追溯：** 以具体研究主张为入口，能回查原始材料/来源、版本、定位、权利状态及其支持/限制/反驳关系；清楚区分原文、事实主张、解释、推断和未知。
3. **知识资产身份：** 体现13类知识资产的类型身份、代表性内容、revision/依赖/来源/资格状态和引用关系；不得将证据、研究解释、知识资产与作品正文混为一体，也不得为凑数伪造资产。
4. **作品编辑与版本：** 体现作品结构、段落级编辑、材料引用、修改建议、保存、真实内容差异比较和恢复流程；明确原型模拟与正式 publication.work_revisions 权威的边界。
5. **研究状态与恢复：** 明确排队、等待用户、进行中、暂停、部分完成、失败/HOLD、完成、停止/取消等状态；状态变化应有原因、用户控制和恢复路径，不得把装饰性动画当作真实事件。
6. **交付双分支：** 同时呈现资格/权利未满足时的HOLD阻断，以及条件满足时可发起正式交接的PASS预检路径；明确PASS预检不等于Admin审核通过或发布成功，不真实调用Admin/M5。
7. **响应式与可访问性：** 移动端阶段导航可横向滚动、主舞台单列、资料抽屉全屏；核验键盘操作、焦点顺序、Escape关闭/焦点返回、读屏语义、减少动态效果和触屏可达性。
8. **五层映射补齐：** §17逐项映射须满足PLAN V1.16 §6.1.1字段要求，明确设计ID、用户情境、可观察验收表现、组件职责、当前代码/目标落点、证据、KEEP/ADAPT/REPLACE/ADD/DEFER、依赖、验证方法、状态、责任和关闭条件；未知路径不得猜测。

**唯一原型约束：** 只修改§18.1指定的全平台整合HTML原型；保留同一外壳、同一全局导航、同一Footer、同一全局墨痕入口及HOME V1.8.3继承主体。不得新建独立Studio HTML，不得重做HOME，不得另建平行原型或任务文档。

**墨痕与舞台约束：** Studio舞台必须呈现研究/创作活动；墨痕继续使用PDW-00全局组件和Context Envelope。各阶段可以提供不同情境输入和服务任务，但不得新增Studio Agent、第二个服务入口或修改全局情境感知、权限、状态与用户控制标准。Studio专属二级组件不得移植EXP/WATCH的核心工作流。

**验证与交付：** 执行方分别报告HTML/脚本静态检查、真实浏览器DOM与交互、桌面/平板/移动端、键盘/读屏/触屏及可访问性验证；未执行项目明确标NOT_RUN。模拟数据、Agent、Project、Storage、D/L/G、Admin和WATCH行为必须继续显式标注，不得宣称真实接通。提交唯一原型更新、入口五层材料更新、CURRENT与progress同步记录。

**关闭条件：** 上述补强全部完成；五层交付相互一致；无未登记的关键设计缺口；执行方自检及实际可执行的浏览器/多视口/交互验证完成并如实记录；Owner体验唯一整合原型并明确签收。Owner签收前保持 DESIGN_REVIEW / OWNER_REVIEW_REQUIRED / IMPLEMENTATION_NOT_STARTED，不得启动PDW-03。PDW-02签收后仍须依PLAN V1.16完成PDW-03至PDW-05，进入阶段B全平台统一工程交接审查并取得阶段C明确授权后，方可启动PDW专项施工。


---

## 21. 2026-11-29定向补强现行效力与基线

### 21.1 本节效力

本节及§22—§30为PDW-02 V0.8现行设计交付。它们基于main最新源码核验结果，补充并在冲突时优先于历史§14—§18中的旧工程判断、旧五类裁决词汇及旧映射结论。

- §15方案A“项目驱动的阶段焦点工作台”继续有效，不重新讨论产品架构。
- §15.4.1双组件职责继续有效；本轮进一步把全局墨痕生产代码尚未接入的事实列为工程适配项。
- 原§17中的REPLACE/DEFER属于历史裁决词汇；本轮统一采用KEEP / REORGANIZE / ADAPT / REBUILD / ADD。
- 本轮仅修改唯一整合HTML原型和本入口、CURRENT、progress等设计治理文件；未修改Studio业务代码、API、数据库、Schema、RLS、Agent Runtime、D/L/G、Runner/Registry、Admin/WATCH业务实现、CI、部署或生产资格。
- 本节不改变PLAN V1.16 §6.1.1、§6.1.2的五层交付标准和阶段门，不授权阶段B或阶段C。

### 21.2 最新基线复核

| 对象 | main核验结果 | 效力 |
|---|---|---|
| MAB施工计划 | PLAN V1.16，Blob SHA 0725f30274df33a0928c516fce02db770c3c268c | 上位施工与阶段门权威 |
| PDW-00正式入口 | V0.9，Blob SHA 6c57bc7d605e864ad00d0e1519a9608b71764472 | 全局体验底座权威 |
| PDW-01正式入口 | V1.5，Blob SHA 5e9fc3d0cf07734751d689bb90d54283a62da588 | HOME继承与关闭权威 |
| PDW-01 V0.3整合原型 | Blob SHA 77738a04b25a8364194adddf17a571eaefe88ce3 | 已认可的HOME整合主体 |
| CEI HOME V1.8.3原始文件 | Blob SHA 52334737b590d2cb0b7068b1c45d9ad0e144bbfa | 原文件约2.4MB；当前GitHub文件读取接口未返回正文，故以PDW-01 V0.3内嵌HOME源文及其正式签收结果作为本轮可直接核验的继承依据 |
| PDW-02正式入口 | V0.7原Blob SHA e76d97780878b2198cc2874ea62512ebb3f79adc，本轮升级为V0.8 | 本文件 |
| 唯一整合HTML原型 | Blob SHA 8e533306cf298bb7c040c29a9fafa8148da7f8eb；最新原型提交6138b4ea4bad0938054468447cf7f1a2502565f1 | 唯一Owner体验入口 |

本轮执行起始HEAD为main@d28b3f98c622fa84a7bf15f7f50f1db469ba9045。所有后续修改均在同一原型路径内完成，没有新增Studio独立HTML或第二套平行原型。

### 21.3 PDW-00与PDW-01继承核验

已对PDW-01 V0.3和本轮PDW-02整合原型进行源级比较：

1. 两者内嵌的HOME srcdoc字符串完全一致；逐字比较结果为TRUE。
2. HOME DATA数组实际解析为27条。
3. 六种发现视角均保留；“漫游全部”作为总览入口另行存在。
4. HOME原有nearPanel附近发现浮层、自动流动与显式暂停、HOME→EXP消息交接及返回锚点均保留。
5. PDW-01 V0.3与PDW-02原型的全局导航、Footer、根级Visual Tokens、导航结构、外层墨痕入口及外层墨痕面板逐项比较一致。
6. 顶部预览标记文字随工作包从PDW-01调整为PDW-02；这是工作包标识，不改变全局导航、Footer或HOME主体。
7. 原型中只有一个外层agentAnchor和一个agentPanel。Studio通过全局宿主提供项目情境，不新增第二头像、第二聊天框或Studio专属Agent。

### 21.4 Studio源码审查范围与证据锚点

本轮从main真实源码沿页面、组件、API、服务、数据访问、迁移和权限关系核对。关键文件包括：

| 代码落点 | main Blob SHA / 核验内容 |
|---|---|
| apps/web/app/studio/StudioWorkbench.tsx | 9150a48d4988681172c45d3452444659ef061cb4；当前四阶段工作台及三工作区交互 |
| apps/web/app/studio/page.tsx | 4cb36fc1f8cfa9b3e30ef12ae37b3ebb1fbb5530；服务端会话入口 |
| apps/web/app/studio.css | 7764393532d2d9a9e9962285c4033b5c16b5b638；现有Studio布局和视觉实现 |
| apps/web/app/layout.tsx | 837c8451e905cdc110343a2fdfe2902e0dec3d5d；当前根布局未挂载PDW-00全局墨痕宿主 |
| apps/web/app/components/GlobalNav.tsx | 758c0fb9f25c8f2807a1ff26290095f2aa64d6a5；当前导航组件本身未实现全局墨痕宿主 |
| apps/web/lib/studio-research-read.ts | e1fa8bdf23076e275fff129212e2561fb200581c；L0—L5研究读取、来源引用与资格读取路径 |
| apps/web/lib/studio-director.ts | 9255fb5db8b26596b04df3bdd04be5a323684db3；正式导演方案、作品修订、局部改稿与顺序调整服务 |
| apps/web/lib/studio-creation.ts | 56e4c25b823d3b06aee24523db0831c1a4360091；H1/H2/H3生成与导演服务 |
| apps/web/lib/watch-studio-content.ts | 94b9fe00bac55596d427a00139fa8a0069e201fb；WATCH内容投影兼容层 |
| apps/web/app/api/studio/works/[id]/revisions/route.ts | 2d52f4f321306aba0dc551bb84f5ecc8c5f84a31；正式修订创建入口 |
| apps/web/app/api/studio/works/[id]/revisions/[rev]/route.ts | c79bc6661698a98e2741d90f32db9d042861f9d5；beat_diff局部改稿入口 |
| apps/web/app/api/studio/works/[id]/stages/route.ts | de1ebd3b9b40ecab2a20d2b11b738e4b9a427cb3；Owner范围内读取任务、导演方案及修订元数据 |
| apps/web/app/api/studio/works/[id]/restore/route.ts | 6e89f402b9bd97db463806a1b101b1938bffdd0a；从历史修订fork为新修订 |
| apps/web/app/api/studio/works/[id]/media-candidates/route.ts | a0271bf0e9b57cd2019f4c0e79bcfa72b1c933d6；媒资候选读取 |
| apps/web/app/api/studio/works/[id]/media-selection/route.ts | 089e35df72526e89f3212539570cade242a31073；正式选择当前明确HOLD |
| apps/web/app/api/works/[id]/submit/route.ts | 09b70e8d4bc0418a1f58e5a6133f4b96125ac3d0；正式投稿 |
| apps/web/app/api/admin/submissions/[id]/decision/route.ts | 92990033134d2f11bf3a1c88493a103a41ee890d；Admin独立审核 |
| apps/web/app/api/public/works/[id]/route.ts | 292e0c3c1fd213670057e9b701ffa60bf32feac4；WATCH公开消费入口 |

注：上表中未完整记录的服务文件SHA不构成源码未读；实际审查以main读取的完整文件及其调用关系为准。本轮没有将CURRENT、progress或文件名当作业务能力实现证据。

---

## 22. Studio工程能力事实基线

### 22.1 当前真实用户旅程

当前工程可以还原出以下实际链路：

1. Owner进入Studio，读取或创建项目。
2. 用户提交研究主题与委托文本，服务端创建research task，并将项目关联信息写入任务checkpoint中的studio上下文。
3. 系统进入来源候选、原件/来源版本登记、原文定位、权利用途判断与研究生产。
4. 研究任务产生事件和持久化回执；L0—L5研究读取服务形成可供后续理解的研究上下文。
5. H1/H2形成认识与导演方案；Owner选择正式方案，H3生成作品节拍。
6. 作品服务将内容修订写入publication.work_revisions；局部改稿、节拍重排和恢复均通过不可变修订及版本冲突控制。
7. 用户提交精确作品修订，进入独立资格、权利、Admin审核、正式发布与WATCH消费边界。

这条链路已有大量真实服务，但当前Workbench没有将它们组织成连续、容易理解和可恢复的工作体验。用户需要在多个面板、阶段、状态标签和技术术语之间自行拼接任务上下文。

### 22.2 工程能力清单

能力完整度标记：

- A：核心业务链路已经实现。
- B：业务能力存在，但UI入口、信息组织或交互体验不足。
- C：能力存在，但受权限、权利、资格或依赖条件约束。
- D：部分实现，尚未形成完整用户流程。
- E：当前未发现可验证的实现。
- F：能力重复、断裂或组织不合理。

| 能力ID | 现有能力与真实落点 | 输入、输出、状态及限制 | 完整度 |
|---|---|---|---|
| ENG-01 Project/Owner | studio.projects；GET/POST/PATCH /api/studio/projects；publication.works.project_id | 项目由Owner拥有，具有生命周期状态；项目可创建、读取和更新。作品有project_id。research_tasks没有直接project_id列，项目关联通过checkpoint.studio.project_id保存。 | A；UI为B |
| ENG-02 Research Task | POST /api/studio/research-tasks；apps/web/lib/studio-research.ts | 输入研究主题、prompt、work_id及项目上下文；创建任务、研究brief资产和任务checkpoint。任务持久状态为created/running/hold/done。 | A/C |
| ENG-03 Research Events | GET /api/studio/research-tasks/:id/events；public.research_events | 事件按task_id记录stage、event、payload、created_at；已有持久化事件读取能力，但现有主工作台没有把事件时间线充分组织为用户旅程。 | A/B |
| ENG-04 Task Recovery | resume接口与任务状态服务 | 当前可恢复hold任务；没有独立的持久pause、stop、cancel状态及对应完整API合同。 | C/D |
| ENG-05 Sources/Originals | 来源、private_originals、source_versions、raw_items、read_units、material_evidence及相关引用服务 | 支持原件、来源版本、字节校验、原文定位、权利用途和来源引用；不同用途分别判定，不允许由访问权推导引用或再分发权。 | A/C |
| ENG-06 Rights | packages/data-access/src/rights-actions.mjs | 九项用途：access_view、machine_read、retain、download、quote、display、adapt、redistribute、external_processing；read是access_view别名，public_display是display别名。 | A/C |
| ENG-07 L0—L5 Research Read | apps/web/lib/studio-research-read.ts及研究读取服务 | 通过来源引用、依赖关系、当前权限和研究回执读取正式知识上下文；未核验的证据候选仍应显示UNASSESSED。 | A/C |
| ENG-08 Generic Knowledge Assets | studio.asset_heads、studio.asset_revisions、packages/data-access/src/studio-asset-repository.mjs | 13类资产有统一分类和版本字段；通用saveRevision路径拒绝director_plan、media_selection、work_revision三种类型，必须走各自正式服务或目录路径。 | A/C |
| ENG-09 Asset Relations | studio.asset_links | 数据表具有source_revision_id、target_kind、target_ref、target_revision_ref、link_role等字段；当前未找到完整Studio应用层关系读取/写入与角色词表约束。 | D |
| ENG-10 Director Plans | public.director_plans、studio.director_plans封套、POST /api/studio/director-plans、apps/web/lib/studio-director.ts | H1/H2/H3服务已存在；正式导演正文以public.director_plans为权威，Studio封套承载资格与依赖元数据；方案绑定Owner、Project、delegation、root_task_ref、research_snapshot_hash和research_source_refs。 | A/C |
| ENG-11 Media Candidates | public.assets及GET /api/studio/works/:id/media-candidates | 候选可读取，返回REGISTERED_CANDIDATES，但selection_state为HOLD。目录登记不代表已形成正式媒资选择。 | C/D |
| ENG-12 Media Selection | POST /api/studio/works/:id/media-selection | 当前明确返回503及HOLD，原因media_selection_requires_current_rights_and_revision_binding；不能把候选卡片或前端选择冒充正式持久化选择。 | D |
| ENG-13 Work Draft | publication.works、POST /api/studio/works | 作品可绑定Owner和Project，形成草稿。 | A |
| ENG-14 Work Revision | publication.work_revisions；commitWorkRevision、reviseBeat、reorderBeats、forkWorkRevision | 保存不可变修订，使用revision_no、CAS和精确revision_id；局部beat改稿、顺序调整和从历史修订fork为新修订已有服务。 | A/C |
| ENG-15 Revision Read/Diff | GET /api/studio/works/:id/stages | 当前返回任务、导演方案及revision_id、revision_no、title、status、created_at等修订元数据；没有找到按revision_id读取完整正文的GET接口，不能支撑真正的历史正文diff。 | D |
| ENG-16 Owner Text Editing | POST /api/studio/works/:id/revisions/:rev | 当前通过beat_diff进行局部改稿，CAS冲突返回409；作品创建修订入口以plan_id和expected_revision_no为核心，尚未形成完整Owner自由编辑工作台。 | C/D |
| ENG-17 Revision Restore | POST /api/studio/works/:id/restore | 使用source_revision_id、expected_revision_no、operation_id，从历史修订fork为新修订，不覆盖历史。 | A |
| ENG-18 Admin Review | 投稿、Admin decision、正式资格及发布服务 | Studio投稿、Reviewer决策、Operator发布分别独立；PASS不等于Admin审核通过或发布成功。 | A/C |
| ENG-19 WATCH | listWatchEligible、STUDIO_REVISION_WATCHABLE_SQL、public works route | WATCH按精确work_id/revision_id、发布指针、撤回、当前G5和artifact revision重新核验；不消费任意草稿。 | A/C |
| ENG-20 Global Mohen Host | PDW-00全局宿主设计合同；apps/web/app/layout.tsx、GlobalNav.tsx | 生产根布局当前没有全局墨痕宿主，导航也没有实现该宿主；不能把Studio旧聊天列当成全局墨痕。 | E/D |
| ENG-21 Existing Workbench UI | StudioWorkbench.tsx、studio.css | 当前为四阶段和多工作区组织，存在局部对话和多个工作区域；与目标五阶段、单主舞台、全局墨痕职责不一致。 | B/F |

### 22.3 13类知识资产的真实分类

正式资产类型为：

1. research_brief
2. source_anchor
3. reading_note
4. evidence_note
5. spacetime_candidate
6. relation_hypothesis
7. humanistic_insight
8. research_collection
9. director_plan
10. media_selection
11. work_revision
12. citation_snapshot
13. consented_feedback

这13类是统一知识资产分类，不意味着13类全部通过同一个通用资产保存接口。

- 通用资产注册与不可变修订：research_brief、source_anchor、reading_note、evidence_note、spacetime_candidate、relation_hypothesis、humanistic_insight、research_collection、citation_snapshot、consented_feedback。
- director_plan：由正式导演服务写入public.director_plans；studio.director_plans作为封套/资格关联，不应再用通用asset save伪造正文。
- work_revision：正文唯一权威为publication.work_revisions；Studio正式流程及发布审核可通过studio.work_revisions封套关联精确正式修订。
- media_selection：候选来源于public.assets媒资目录；当前选择接口明确HOLD，不能呈现为已完成的正式选择。

### 22.4 作品正文唯一权威及WATCH映射风险

正式作品正文唯一权威为publication.work_revisions。

studio.work_revisions不得被设计成第二套互相竞争的作品正文权威；当前formal-publication-chain.ts明确把它定义为review envelope，通过formal_revision_id关联正式正文。

但源码还存在需要工程阶段核对的映射风险：

- publication.ts与publication-watch-sql.mjs的Studio WATCH读取分支会读取studio.work_revisions的content和beats字段，再通过watch-studio-content.ts转换为画廊结构。
- formal-publication-chain.ts明确规定publication.work_revisions是唯一作品正文权威，studio.work_revisions只是review envelope。
- 因此，后续工程交接必须确认WATCH所用的content/beats是正式正文的受控投影，而不是另一个可独立变更的正文副本；必要时应从publication.work_revisions精确revision读取正文，再由封套提供审核元数据。

本轮只记录此合同一致性风险，不修改M5/WATCH业务实现，不改变既有发布或消费合同。

---

## 23. 用户体验差距与五类裁决

### 23.1 现有体验的主要问题

| 问题ID | 用户实际障碍 | 根因 | 目标体验 |
|---|---|---|---|
| UX-01 | 用户无法始终确认当前项目、研究问题、任务和作品属于同一个上下文 | 项目、任务、来源、作品虽有数据关系，但界面没有统一上下文表达 | 项目上下文固定可见，切换项目时全部派生内容整体切换 |
| UX-02 | 用户看到的是多个功能区域，而不是一条连续研究旅程 | 当前四阶段和多区域布局没有按委托、研究、认识、创作、交付形成阶段焦点 | 五阶段单主舞台，当前任务和下一步清楚 |
| UX-03 | 用户难以从一个历史主张追到具体原文 | 来源、证据、主张、权利和作品引用分散 | 主张→证据→原件→版本→定位→权利→作品段落可往返追溯 |
| UX-04 | 用户难以理解13类知识资产的区别及其价值 | 资产分类、正式对象和通用Registry混在一起 | 按知识角色展示，同时区分通用资产、专属服务和未完成能力 |
| UX-05 | 用户编辑作品后无法完整理解修订历史 | 修订元数据可读，完整正文读取接口不足 | 编辑、保存、真实内容diff、历史恢复形成连续体验 |
| UX-06 | 用户看到暂停、失败、完成等状态时不清楚是否真实持久化 | 后台只有created/running/hold/done等核心状态 | UI明确区分工程持久状态与体验状态投影 |
| UX-07 | 用户可能误把媒资候选当作已经完成选择 | 候选接口存在，正式选择接口仍HOLD | 候选可看、原因可解释，未完成选择不得进入正式作品引用 |
| UX-08 | 用户可能误以为预检PASS就是发布成功 | Studio、Admin、发布和WATCH消费被压缩成一个交付概念 | 明确区分预检、正式提交、Admin审核、发布指针和WATCH资格 |
| UX-09 | Studio内嵌聊天容易与全局墨痕混淆 | 当前Workbench局部对话与PDW-00全局宿主职责不一致 | 只有一个全局墨痕入口，Studio只提供项目上下文 |
| UX-10 | 手机端难以完成复杂研究与创作操作 | 当前桌面工作区结构不能简单缩小 | 阶段导航横向滚动、主舞台单列、资料抽屉全屏 |

### 23.2 五类裁决

| 裁决 | 采用范围 | 关键理由 |
|---|---|---|
| KEEP | Project/Owner、来源/原件/版本/权利、D/L/G生产能力、L0—L5、10类通用资产、H1/H2/H3正式服务、publication.work_revisions、CAS、历史修订fork、Admin/WATCH合同 | 业务能力已有真实实现，保留并改善呈现 |
| REORGANIZE | 项目上下文、五阶段旅程、研究事件、证据与资产入口、导演方案入口、交付预检 | 保留业务能力但重新组织用户任务和信息结构 |
| ADAPT | asset_links关系读取/写入、Owner编辑与现有beat_diff、媒体候选解释、研究状态映射、全局墨痕宿主集成、WATCH正式正文投影一致性 | 复用现有数据与服务，通过适配和局部工程调整完成 |
| REBUILD | 当前Studio UI工作台的信息架构和交互组织 | 旧UI组织方式无法满足阶段焦点和连续体验；重建的是UI层，不是重建研究生产业务链 |
| ADD | 完整修订正文读取接口；正式媒资选择能力；如Owner确认需要，再增加持久化暂停/停止/取消合同 | 现有服务缺少目标体验必需的接口或状态；不能靠前端模拟冒充 |

### 23.3 REBUILD与ADD边界

REBUILD仅针对当前Studio界面结构和交互组织，不代表重写Studio业务服务、D/L/G生产链、Registry或M5发布合同。

ADD仅针对已证实的缺口：

1. 修订正文读取：新增Owner范围内的精确revision正文读取能力，或扩展现有stages读取合同；必须按work_id、revision_id、Owner和no-store边界校验。
2. 媒资正式选择：复用public.assets候选、来源和权利数据，补足当前selection HOLD所缺的权利与不可变修订绑定；在正式服务PASS之前，UI必须保持HOLD。
3. 任务暂停/停止/取消：当前任务状态不支持这些独立持久状态。若未来确认它们是必须的真实控制，需新增服务端状态迁移、事件记录、Owner授权、幂等与恢复语义；本原型中的暂停/停止/取消只属于体验模拟。

---

## 24. Studio目标体验规范

### 24.1 五阶段项目旅程

| 阶段 | 用户语言 | 用户主要任务 | 系统内部能力但不暴露给用户 |
|---|---|---|---|
| 01 委托 | 我想研究什么 | 明确问题、范围、目标、项目上下文和交付预期 | Project、Owner、research_brief、task creation |
| 02 研究 | 我找到什么 | 来源、原件、版本、权利、研究事件、材料处理、失败恢复 | D00—D05、G0—G5、L0—L5 |
| 03 认识 | 我现在理解了什么 | 主张、证据、解释、推断、反证、时间空间关系、导演方案 | evidence、claim_revision、asset_links、H1/H2 |
| 04 创作 | 我如何把认识表达出来 | 作品结构、段落编辑、证据引用、墨痕建议、保存和修订 | H3、publication.work_revisions、CAS |
| 05 交付 | 这份作品现在能做什么 | 预检、定位阻断、正式提交准备 | 权利、资格、G5、Admin、发布指针、WATCH消费资格 |

D/L/G是内部生产和资格机制，不是用户操作语言。

### 24.2 工作空间总体结构

- 顶部固定显示当前项目、Owner、项目状态和项目切换。
- 项目上下文之下是五阶段旅程导航。
- 当前阶段的核心任务进入主舞台；主舞台只突出当前最重要的工作。
- 来源、证据、知识资产、导演方案进入同一个项目资料抽屉，按需打开。
- 研究事件和关键阻断保持可发现，不得为了视觉简洁而隐藏。
- 保存、恢复、继续、返回研究和交付预检均在当前项目上下文内完成。
- 不新增Studio局部Agent；墨痕只使用PDW-00全局宿主。

### 24.3 证据追溯模型

每项研究主张至少呈现：

- claim_revision或明确标识的演示主张；
- epistemic class：事实主张、历史解释、推断、未知/待核；
- material_evidence；
- source_read_unit；
- source与source_version；
- private_original；
- locator schema与原文定位；
- rights_by_action；
- 支持、限制、反驳等关系；
- 资格状态及核验限制；
- 被哪些作品段落引用。

asset_links现有link_role字段可承载关系角色，但正式角色词表、读写服务和跨主张查询仍需工程补强。原型关系词汇只作演示，不声称数据库已完成语义约束。

### 24.4 知识资产呈现

13类资产必须保留类型身份，不得改造成普通文件列表。

资产详情至少显示：

- asset_kind或专属canonical object类型；
- 项目上下文；
- asset_id/revision_id或明确的专属对象引用；
- revision/version；
- epistemic class；
- source_refs与dependency_refs；
- rights_by_action；
- content/access/freshness/validation状态；
- 使用记录或“该对象不走通用use_events”的明确说明；
- 正式存储路径和当前限制。

通用Registry、public.director_plans、publication.work_revisions、public.assets媒资候选必须区分显示。

### 24.5 作品编辑与版本管理

- 作品正文以publication.work_revisions为唯一权威。
- 用户编辑段落、引用证据、调整顺序后，形成新的不可变修订。
- 保存必须携带expected_revision_no，发生CAS冲突时明确提示并允许刷新。
- 版本列表显示revision_id、revision_no、状态和时间。
- 差异展示必须比较两个真实修订正文，不得只比较标题或版本标签。
- 恢复操作必须从指定历史修订fork为新修订，不能覆盖历史。
- 现有beat_diff与beat-order服务可复用；完整正文diff需要新增精确修订读取接口。
- 原型保存、差异和恢复均为本地演示，不写入publication.work_revisions。

### 24.6 状态与异常映射

| 用户体验状态 | 当前工程映射 | 处理原则 |
|---|---|---|
| QUEUED | created | 等待生产调度 |
| RUNNING | running | 显示最近事件与当前工作 |
| WAITING_USER | hold + 具体原因 | 显示用户需要确认的事项 |
| PARTIAL | hold或running + checkpoint/事件 | 显示已完成部分和未完成部分 |
| HOLD | hold | 显示正式阻断原因和恢复条件 |
| COMPLETED | done | 显示研究回执和下一步 |
| FAILED | hold或生产事件中的失败原因 | 不伪造research_tasks独立failed枚举 |
| PAUSED | 当前没有独立持久化状态 | 原型模拟，工程未实现 |
| STOPPED/CANCELLED | 当前没有独立持久化状态 | 原型模拟，工程未实现 |

所有异常必须回答：发生了什么、影响什么、用户能做什么、恢复后会发生什么。不能只显示红色错误标签。

### 24.7 交付边界

- HOLD：权利、资格、来源或媒资条件不满足时保持阻断，并提供返回处理路径。
- PASS：仅表示当前精确对象的预检条件满足；不能等同Admin审核通过、正式发布成功或WATCH可消费。
- 当前原型PASS分支的媒资前提是作品没有引用尚未完成正式选择的媒资候选。
- 不允许前端勾选、状态标签或演示数据解除正式HOLD。

### 24.8 视觉与表达

- 继承PDW-00/PDW-01明亮、清润、中式雅致的全局风格。
- 以清晰的信息层级、适度留白、轻量边界和适度空间感组织复杂工作。
- 深青绿作为重点沉浸和状态强调，弱化暖金。
- 不采用沉闷控制台、密集卡片墙或技术流水线视觉。
- 视觉节奏必须服务阅读、追溯、编辑和任务连续性。

---

## 25. 组件与行为契约

| 组件 | 职责 | 数据与交互契约 |
|---|---|---|
| StudioProjectContext | 当前项目上下文 | project_id、owner_user_id、project_title、lifecycle_status、research_scope；切换项目后全部派生状态重置 |
| StudioJourneyTabs | 五阶段导航 | 委托、研究、认识、创作、交付；支持键盘导航和横向滚动 |
| StageCanvas | 当前阶段主舞台 | 只显示当前阶段核心任务，不隐藏必须完成的条件 |
| ProjectMaterialDrawer | 项目资料抽屉 | sources、evidence、assets、plans；桌面侧滑，移动端全屏 |
| ResearchTimeline | 研究事件与状态 | task_id、event_id、stage、event、payload、created_at；清楚标注工程持久状态 |
| ClaimEvidenceTrace | 主张与证据追溯 | claim_revision、material_evidence、source_read_unit、source_version、locator、rights、asset_links |
| AssetTypeShelf | 13类知识资产 | 区分STUDIO_ASSET_REGISTRY、DIRECTOR_PLAN_SERVICE、PUBLICATION_WORK_REVISION、MEDIA_CANDIDATE_CATALOGUE |
| DirectorPlanPanel | 认识与导演方案 | H1/H2/H3正式对象；plan_id、project_id、delegation_id、root_task_ref、research_snapshot_hash、research_source_refs |
| WorkRevisionEditor | 作品创作 | work_id、revision_id、revision_no、content.beats；编辑、保存、diff、fork restore |
| ResearchRecoveryPanel | 状态与异常恢复 | 持久状态和体验投影分离；没有后端能力时显示NOT_PERSISTED |
| DeliveryPreflight | 交付预检 | 精确work/revision、来源权利、资格、媒资选择；HOLD/PASS双分支 |
| GlobalMohenHost | 全局墨痕 | 唯一全局入口；Studio只传递当前项目和工作上下文，不创建局部Agent |

所有按钮必须具有明确动作；不能用装饰性控件冒充可操作能力。所有本地演示行为必须在界面中可识别，不得静默伪装为服务端成功。

---

## 26. 设计—工程双向映射

下表是后续工程交接的唯一Studio映射基线。现有代码证据与目标变更必须区分；所有当前原型行为均不代表已完成真实API集成。

| 设计ID | 用户情境与任务 | 可观察验收条件 | 组件职责 | 真实代码/目标落点 | 现有证据与裁决 | 依赖、风险与关闭条件 |
|---|---|---|---|---|---|---|
| PDW02-01 | Owner进入并切换项目 | 项目标题、任务、来源、资产、导演方案、作品版本、交付状态整体切换，无串项目 | ProjectContext | studio.projects；projects API；StudioWorkbench | 项目模型KEEP，界面REORGANIZE | Owner/Project权限与所有查询scope一致；两个不同项目回归 |
| PDW02-02 | 提交研究委托 | 委托明确绑定当前Project、Owner、brief和task | BriefStage | research-tasks route；studio-research.ts | 任务创建KEEP，入口REORGANIZE | 保持现有幂等、权限和任务创建合同 |
| PDW02-03 | 查看研究进度 | 用户看到事件时间线、当前状态、最近原因和下一步 | ResearchTimeline | research_events、events route | 事件能力KEEP，UI ADAPT | 不得把前端状态模拟写成持久状态 |
| PDW02-04 | 暂停/停止/取消研究 | 只有服务端确实持久化后才显示为正式成功 | RecoveryPanel | research task state API（待新增） | 当前未实现；ADD待Owner确认 | 明确状态机、权限、事件、幂等和恢复条件 |
| PDW02-05 | 查看来源和原件 | 能区分source、private_original、source_version、raw_item、read_unit | SourceDetail | source tables、Studio assets/read服务 | KEEP/REORGANIZE | 权利与原件字节验证保持服务端权威 |
| PDW02-06 | 判断某用途是否允许 | 九项权利逐项显示，不以read推导quote或display | RightsDetail | rights-actions.mjs、assetConsumptionDecision | KEEP | 未知/拒绝状态不得显示为允许 |
| PDW02-07 | 从主张追到证据 | 可从主张到material_evidence、read_unit、版本、locator往返 | ClaimEvidenceTrace | studio.asset_links、world.claim_revisions、evidence tables | ADAPT | link_role正式词表及读写API需补齐 |
| PDW02-08 | 浏览13类知识资产 | 13类均可识别，专属对象与通用Registry区分 | AssetTypeShelf | studio asset repository、public.director_plans、publication.work_revisions、public.assets | KEEP/REORGANIZE | 不得把三类专属对象写入通用saveRevision |
| PDW02-09 | 查看媒资候选 | 显示REGISTERED_CANDIDATES与selection HOLD | MediaCandidatePanel | media-candidates route、public.assets | KEEP/ADAPT | 候选不是正式选择 |
| PDW02-10 | 正式选择媒资 | 只有正式选择服务返回成功后才能显示已选择 | MediaSelection | media-selection route（当前503 HOLD） | ADD/ADAPT | 权利与不可变revision绑定通过前保持HOLD |
| PDW02-11 | 形成认识和导演方案 | 可查看H1/H2结果、A/B方案和选择依据 | DirectorPlanPanel | public.director_plans、studio-director.ts、studio-creation.ts | KEEP/REORGANIZE | plan绑定Owner、Project、delegation和research snapshot |
| PDW02-12 | 将研究转为作品 | 作品段落可追溯到导演方案和研究来源 | WorkCanvas | createWork、commitWorkRevision | KEEP/ADAPT | 正式正文仍写入publication.work_revisions |
| PDW02-13 | 编辑作品段落 | beat_diff局部改稿、重排和CAS冲突可理解 | WorkRevisionEditor | revisions/[rev]、beat-order | ADAPT | 保留revision_no CAS与不可变修订 |
| PDW02-14 | 查看历史修订正文 | 可读取指定revision_id的完整正文 | RevisionReader | 新增Owner-scoped GET revision body或扩展stages | ADD | 不可仅凭列表元数据伪造diff |
| PDW02-15 | 比较两个版本 | 真实正文差异可逐段定位 | RevisionDiff | RevisionReader + WorkRevisionEditor | ADD/ADAPT | diff必须基于两个精确publication.work_revisions.content |
| PDW02-16 | 恢复历史版本 | 恢复后产生新revision，不覆盖历史 | RevisionRestore | restore route、forkWorkRevision | KEEP | 必须有source_revision_id、expected_revision_no、operation_id |
| PDW02-17 | 交付条件不满足 | 显示HOLD原因，返回来源/权利/媒资/研究处理 | DeliveryPreflight | 权利与资格服务、media-selection | KEEP/ADAPT | 前端不得解除正式HOLD |
| PDW02-18 | 交付预检通过 | 精确对象显示PASS，正式提交仍需用户确认 | DeliveryPreflight | submission route、formal-publication-chain | KEEP | PASS不等于Admin或发布成功 |
| PDW02-19 | Admin审核与发布 | Studio不能替Admin审核或替Operator发布 | HandoffBoundary | admin decision、publication chain | KEEP | 不修改M5资格与发布合同 |
| PDW02-20 | WATCH消费作品 | 只消费精确正式发布修订并重验资格 | WatchBoundary | listWatchEligible、publication pointers、G5 | KEEP/ADAPT | 核对WATCH正文投影与publication.work_revisions唯一权威一致 |
| PDW02-21 | 使用墨痕 | Studio情境在唯一全局墨痕宿主中生效 | GlobalMohenHost | PDW-00宿主；layout.tsx目标集成 | 全局设计KEEP，工程ADAPT | 生产根布局当前未挂载全局宿主，不得新增局部Agent |
| PDW02-22 | 手机/平板使用Studio | 主舞台单列、阶段导航可横滚、抽屉全屏 | ResponsiveShell | studio.css及全局Tokens | REBUILD/ADAPT | 实际视口回归、触屏和键盘验证后关闭 |
| PDW02-23 | 键盘/读屏操作 | 焦点可见、Escape关闭、焦点返回、语义关系正确 | AccessibilityLayer | HTML语义、ARIA、焦点管理 | ADAPT | 真实浏览器和辅助技术验证后关闭 |
| PDW02-24 | HOME与Studio切换 | HOME主体、全局导航/Footer/墨痕宿主无重复或丢失 | GlobalShell | PDW-00/01整合原型 | KEEP | HOME srcdoc必须与PDW-01 V0.3保持一致 |

### 26.1 责任归属

- 设计与原型责任：PDW-02。
- Studio业务服务和数据变更：后续统一工程实施阶段，按本表目标代码落点执行。
- Admin、发布、WATCH消费和资格：继续归M5既有合同与授权。
- 全局墨痕宿主：PDW-00统一设计；具体工程接入按阶段B/C授权。
- Owner：只审查可操作原型的视觉、交互和体验结果；技术映射、源码证据、测试和交接文件由执行方自检负责。

---

## 27. 唯一整合HTML原型数据与行为契约

### 27.1 唯一原型路径

唯一修改文件：

tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-02_Studio_V0.1.html

不创建Studio独立HTML，不创建第二套平行原型，不修改PDW-01 V0.3或CEI HOME V1.8.3原文件。

### 27.2 演示项目与数据关系

原型提供两个相互独立的演示项目。每个项目具有独立project_id、owner_user_id、task_id、研究事件、来源、证据、13类资产、director_plan、work_id、作品修订和交付分支。

项目切换必须改变完整上下文；任何资产、证据、作品或事件不得跨项目串用。

演示对象尽量采用真实字段语义：

- Project：project_id、owner_user_id、project_title、research_scope、lifecycle_status。
- Research Task：task_id、owner_user_id、work_id、topic、prompt、status、checkpoint；项目关系放在checkpoint.studio.project_id，不伪造research_tasks.project_id列。
- Research Event：event_id、task_id、stage、event、payload、created_at。
- Source：source_id、original_id、source_version_id、raw_item_id、locator、rights_by_action。
- Generic Asset：asset_id、project_id、asset_kind、current_revision_id、revision_id、revision_no、actor_id、payload、content_hash、source_refs、dependency_refs、rights_by_action、permission_scope、content_state、access_state、freshness_state、validation、origin_task_id、provenance、use_events。
- Director Plan：plan_id、owner_user_id、project_id、delegation_id、root_task_ref、research_snapshot_hash、research_source_refs、plan_a、plan_b、selected。
- Work：work_id、project_id、owner_user_id、title、description。
- Work Revision：revision_id、work_id、revision_no、title、description、content、status；正文按publication.work_revisions合同表达。

### 27.3 13类资产的演示持久化模式

| 类型 | 原型模式 | 对应真实工程 |
|---|---|---|
| 10类通用资产 | STUDIO_ASSET_REGISTRY | studio.asset_heads / studio.asset_revisions |
| director_plan | DIRECTOR_PLAN_SERVICE | public.director_plans正式正文；Studio封套和资格关联按既有合同 |
| work_revision | PUBLICATION_WORK_REVISION | publication.work_revisions唯一正式正文 |
| media_selection | MEDIA_CANDIDATE_CATALOGUE | public.assets候选目录；当前正式选择接口HOLD |

所有原型ID均为演示夹具ID，不对应生产数据库记录。通用资产和专属对象的持久化模式必须在详情中明确展示。

### 27.4 证据关系

原型使用supports、limits、contradicts三种演示关系角色，映射到studio.asset_links.link_role。现有数据库字段存在，但角色词表和应用层完整读写合同尚未完成；原型不得声称已真实写入asset_links。

### 27.5 作品修订

V1/V2具有独立revision_id、work_id、revision_no和content.beats。编辑、差异和恢复全部在本地演示状态中运行。

- 保存：产生新演示revision，不调用publication.work_revisions。
- 差异：比较两个版本的实际演示段落文本。
- 恢复：从指定历史版本创建新的演示修订，不覆盖历史。
- 正式工程：必须调用既有CAS与不可变修订服务；完整历史正文读取接口仍需新增或扩展。

### 27.6 状态与交付

- 原型显示体验状态和工程持久状态两条信息，不把PAUSED、STOPPED、CANCELLED冒充已持久化状态。
- HOLD分支展示权利、资格、媒资选择等阻断原因。
- PASS分支使用独立演示夹具，并明确当前作品未引用仍处于HOLD的媒资候选。
- 不调用真实G5、Admin、M5、发布、WATCH或Agent Runtime。

---

## 28. 响应式与可访问性规范

### 28.1 响应式

| 视口 | 布局要求 |
|---|---|
| 桌面 | 项目上下文、阶段导航、主舞台、按需侧滑资料抽屉 |
| 平板 | 主舞台优先，阶段导航可横向滚动，资料抽屉按需展开 |
| 手机 | 单列主舞台，阶段导航横向滚动，资料抽屉全屏，关键操作保持可达 |

不允许把桌面三栏直接压缩成手机三栏。

### 28.2 可访问性

- 阶段导航与资料抽屉标签使用明确的tab/tabpanel语义及关联ID。
- 原生button、input、textarea、select承担真实操作。
- 抽屉打开后焦点进入抽屉，关闭后返回触发控件。
- Escape关闭抽屉和弹窗。
- 模态与抽屉不得允许焦点无意逃逸。
- 交互焦点必须可见。
- 动态状态使用适当的aria-live。
- 尊重prefers-reduced-motion。
- 触屏目标具备足够尺寸和间距。
- 实际键盘、读屏和触屏运行验证仍需在浏览器中执行；静态语义存在不等于运行验收PASS。

---

## 29. 本轮自检与验证报告

### 29.1 已执行且通过的静态/夹具检查

| 检查项 | 实际执行内容 | 结果 |
|---|---|---|
| HTML结构扫描 | 去除script/style后扫描标签栈、闭合与重复ID | PASS |
| JavaScript静态语法 | 对完整内联脚本执行V8 Function解析 | PASS |
| 动作处理映射 | 识别23个data-action并逐项核对处理器 | PASS，缺失0 |
| 项目夹具 | 在隔离V8中执行项目构造函数 | PASS，2个项目 |
| 项目ID与Owner | UUID格式、task checkpoint绑定 | PASS |
| 项目数据隔离 | 每个项目的资产、作品、导演方案和研究checkpoint均绑定自身project_id | PASS |
| 13类资产 | 数量、类型和canonical persistence mode | PASS |
| 权利数据 | 九项rights_by_action逐项存在 | PASS |
| 来源与哈希 | source checksum及资产content_hash长度检查 | PASS |
| 引用关系 | private_original、source_version、asset_revision引用类型 | PASS |
| 资产关系 | supports、limits、contradicts三种演示link_role存在 | PASS |
| Director Plan | plan_id、project_id、Owner、delegation、root_task_ref、snapshot和source refs绑定 | PASS |
| 作品修订 | 两个项目均具有work_id和独立revision_id，content包含beats | PASS |
| 研究事件 | event_id、task_id、payload关联 | PASS |
| 媒资边界 | media_selection显示REGISTERED_CANDIDATES/HOLD | PASS |
| 交付边界 | HOLD/PASS分支明确区分媒资未选择、预检与正式发布 | PASS |
| HOME继承 | PDW-01 V0.3与PDW-02内嵌homeSource逐字比较 | PASS，完全一致 |
| HOME数据 | 实际解析DATA数组 | PASS，27条 |
| HOME发现视角 | 六种视角和总览入口 | PASS |
| HOME交接 | nearPanel、自动流动、显式暂停、HOME→EXP交接代码存在且继承未改 | PASS |
| 全局Shell | 导航、Footer、根Tokens、Agent anchor/panel与PDW-01 V0.3比较 | PASS |
| 全局唯一墨痕 | 外层agentAnchor和agentPanel均只有一个 | PASS |
| 响应式规则 | 桌面、平板、手机媒体查询及移动端全屏抽屉规则 | PASS（静态） |
| 动态效果偏好 | prefers-reduced-motion规则存在 | PASS（静态） |
| 焦点与Escape | inert、Escape、焦点管理和关闭路径代码存在 | PASS（静态） |

### 29.2 NOT_RUN项目

| 检查项 | 状态 | 原因 |
|---|---|---|
| 真实浏览器视觉渲染 | NOT_RUN | 本轮未启动浏览器运行环境 |
| 真实浏览器点击全流程 | NOT_RUN | 静态处理器和夹具检查不能代替浏览器交互 |
| 桌面/平板/手机截图验收 | NOT_RUN | 媒体查询存在不等于实际视口运行通过 |
| 键盘全流程 | NOT_RUN | 焦点处理代码存在，未进行浏览器键盘实测 |
| 屏幕阅读器 | NOT_RUN | 未连接辅助技术 |
| 触屏操作 | NOT_RUN | 未进行真实触屏设备测试 |
| 真实Studio API集成 | NOT_RUN | 原型不调用真实后端 |
| Supabase实际数据 | NOT_RUN | 本轮只读源码与迁移，不查询或修改实时数据库 |
| Agent Runtime | NOT_RUN | 原型仅更新全局宿主情境，不调用真实Agent |
| Admin/M5/WATCH端到端 | NOT_RUN | 不属于本轮原型运行范围，且不得越过阶段门 |
| 生产资格与正式发布 | NOT_RUN | 不调用任何真实资格、审核、发布或消费服务 |

静态检查PASS不升级为浏览器PASS；夹具执行PASS不升级为真实后端集成PASS；本轮没有任何生产数据或业务服务运行验收结论。

---

## 30. 工程交接准备、风险和阶段门

### 30.1 建议的未来工程实施顺序

1. 先按阶段B统一审查PDW-00全局墨痕宿主与Studio/其他工作面的接入合同；不在Studio局部新增Agent。
2. 以现有studio.projects、Owner及publication.works.project_id为基础建立统一Project Context，不新建重复项目模型。
3. 将现有research_tasks、research_events和L0—L5读取服务接入五阶段工作台。
4. 复用来源、原件、来源版本、rights_by_action和通用资产Registry。
5. 为studio.asset_links补足受控link_role词表、Owner/Project范围读写和主张回查。
6. 复用public.director_plans与H1/H2/H3服务；不通过通用Registry重建导演方案。
7. 补齐媒资正式选择所需的当前权利和不可变修订绑定；完成前继续HOLD。
8. 为publication.work_revisions增加或扩展精确revision正文读取能力；使用既有CAS、beat_diff、beat-order和fork restore服务完成编辑与版本管理。
9. 核对studio.work_revisions review envelope与publication.work_revisions正式正文的关系，确保WATCH只消费精确正式正文的受控投影。
10. 复用既有投稿、Admin审核、发布指针、撤回和WATCH资格合同；不得由Studio前端代替审核或发布。
11. 完成跨项目隔离、Owner权限、权利、资格、状态恢复、响应式和可访问性回归。

### 30.2 关键风险与关闭条件

| 风险 | 影响 | 关闭条件 |
|---|---|---|
| 项目关联分散在checkpoint和work表 | 项目切换可能产生上下文遗漏 | 所有研究、资产、导演和作品读取均由project_id/Owner scope约束 |
| asset_links角色未受控 | 主张关系可能产生歧义 | 定义正式角色词表、读写合同和回查测试 |
| media-selection仍HOLD | 作品无法正式绑定候选媒资 | 权利和不可变修订绑定通过真实服务验证 |
| revision正文读取不足 | 无法真实diff历史作品 | 精确revision正文GET、Owner权限、no-store和回归测试通过 |
| Studio与WATCH正文投影可能不一致 | 可能违反publication.work_revisions唯一正文权威 | WATCH读取与formal envelope映射通过正式合同审查 |
| 全局墨痕宿主尚未进入生产根布局 | 原型与真实工程不一致 | 阶段C按PDW-00合同完成唯一宿主接入 |
| 任务暂停/取消语义不足 | 用户可能误认为操作已持久化 | 明确状态机与服务端事件后才开放真实控制 |
| 未执行浏览器与辅助技术测试 | 视觉和交互仍有运行时不确定性 | 实际浏览器、多视口、键盘、读屏和触屏验收通过 |

### 30.3 当前阶段门

当前状态继续保持：

DESIGN_REVIEW / OWNER_REVIEW_REQUIRED / IMPLEMENTATION_NOT_STARTED

- 本轮定向补强与技术自检已完成，Owner尚未体验并签收。
- Owner只需审阅唯一整合HTML原型的视觉、交互和完整工作旅程；源码、数据模型、映射、验证与交接文件由执行方负责。
- Owner签收PDW-02之前，不得启动PDW-03，不得开展Studio业务代码施工。
- PDW-02签收后仍按PLAN V1.16依序完成PDW-03至PDW-05。
- PDW-00至PDW-05全部签收后才进入阶段B统一工程交接审查；阶段C仍须Owner明确授权。
- M5既有授权范围内的工作继续独立推进，不受本次PDW设计阶段门冻结。

**PDW-02 V0.8现行结论：工程能力事实基线已建立；五类设计裁决已形成；唯一整合原型已完成定向补强；五层设计交付和工程映射已补齐；静态与夹具自检通过；浏览器和真实后端运行验证保持NOT_RUN；等待Owner体验签收。**


---

## 12. Studio双空间交互与视口适配设计补强（V0.9）

> 本节为Owner于2026-11-29提出的三项体验要求形成的正式补充设计契约。若与第11节中固定三栏、长页面滚动或对话/舞台职责不清的表述存在冲突，以本节为准。它只约束设计与原型，不授权修改Studio业务代码、API、数据库、Agent Runtime或生产链。

### 12.1 总体交互原则

Studio采用“**墨痕对话空间 + 项目创作舞台 + 幕后生产执行**”的双空间协作模型：

- **墨痕对话空间**负责理解用户意图、持续交流、必要澄清、提出建议、解释判断、协商方案，并保留用户表达、关键讨论和重要决策的对话脉络。
- **创作舞台**负责呈现当前项目的阶段性成果、研究证据、知识工作资产、导演方案、作品内容与版本，并提供查看、编辑、选择、确认、恢复和交付等直接操作。
- **幕后生产执行**负责模型/Provider路由、Agent协作、Prompt与上下文构建、工具调用、数据解析、自动化检查、内部质量评估及D/L/G调度。常规技术执行过程不进入用户主视图；只有当执行结果影响用户判断、授权、费用、权利、可信度或下一步行动时，才以人类可理解的摘要、风险或决策请求呈现。

这不是两个独立系统。两者必须共享同一Project、任务、对象引用、当前阶段、状态和决策事件；不得要求用户在对话与舞台之间重复描述或手动同步。

### 12.2 视口优先与稳定舞台

1. Studio以当前设备可用视口作为工作空间边界。桌面和横屏平板的项目标题/项目切换、五阶段旅程、当前工作内容及全局墨痕入口应在一个稳定工作面内组织；不得把Studio设计成长页面后台。
2. 阶段切换在同一舞台容器内完成，不使用页面锚点跳转、自动滚动定位或重新挂载造成的无关位置跳跃。项目切换、打开/关闭墨痕、打开资料抽屉、保存或恢复后，应保留用户原有的工作焦点和上下文。
3. 采用“主内容固定、辅助内容按需呈现”的布局：当前阶段的核心任务和关键成果优先；来源详情、完整证据链、资产元数据、版本差异、技术回执等进入抽屉、侧层、弹层或局部展开区，不与主任务争夺常驻空间。
4. 禁止整个Studio页面滚动。允许资料列表、长文稿、证据详情等确有需要的局部内容在自身容器内滚动；局部滚动不得推动项目标题、阶段导航、舞台边界或墨痕入口离开视口。优先通过摘要、折叠、分页/标签切换和按需展开减少滚动，而不是缩小所有内容。
5. 不以“全部内容同时可见”为视口适配目标。适配的目标是当前任务无需翻阅即可完成；非当前任务信息应按情境隐藏或按需打开。
6. 断点至少覆盖1440×900桌面、768px平板、390px手机，并检查320px窄屏无横向溢出。桌面保持舞台主次；平板允许辅助区折叠；手机将委托/研究/作品切换为独立工作区，不把三栏纵向堆叠成长页面。
7. 原型必须验证：初次进入、五阶段切换、项目切换、抽屉开合、墨痕展开/收起、编辑保存、版本恢复后，舞台没有整页滚动、突发跳位或焦点丢失。

### 12.3 创作过程的用户可见性分级

| 层级 | 内容归属 | 呈现规则 | 典型内容 |
|---|---|---|---|
| A. 用户必须看到/决定 | 主舞台或墨痕对话 | 主动呈现；不得隐藏在技术详情中 | 当前目标理解、关键阶段成果、证据边界、研究缺口、待确认方案、权利/费用/授权请求、异常阻断、作品编辑与保存状态、精确交付对象 |
| B. 用户需要时可查看 | 舞台的抽屉/详情/历史记录，必要时由墨痕解释 | 默认收敛，用户主动展开；保持可追溯 | 来源版本和定位、主张—证据关系、采用/排除理由、资产依赖、版本差异、关键研究事件、执行回执、判断依据 |
| C. 常规幕后执行 | 后台执行层 | 不占据用户主视图；不要求用户理解技术流程 | 模型选择与路由、Agent间协作、Prompt构建、工具参数、格式转换、数据清洗、中间产物、自动化检查细节、D/L/G内部调度 |

补充规则：

- “幕后”不等于不可追溯。用户应能在需要时查看与其成果或决策直接相关的来源、依据、状态和回执。
- 发生模型/工具失败、来源不足、权利不明、费用变化、外发授权、事实冲突、质量不确定或需要人工选择时，必须把影响和下一步明确呈现。
- 不展示虚构进度、虚构模型思考过程或没有真实回执的“正在执行”状态。原型中的模拟内容必须显式标识为本地演示夹具。
- 内部D/L/G、Runner、Registry、Provider等技术术语不作为Creator日常操作语言；只有在用户主动查看技术详情时才显示。

### 12.4 墨痕对话历史与创作舞台的职责分工

| 信息/对象 | 权威呈现位置 | 对话历史应保留什么 | 舞台应呈现/允许什么 |
|---|---|---|---|
| 用户原始目标、补充要求、偏好 | 墨痕对话 | 原话、澄清与修订脉络 | 当前有效目标摘要和范围 |
| 墨痕建议、解释、方案协商 | 墨痕对话 | 建议内容、理由、用户接受/拒绝/修订 | 可执行方案摘要、待决选项及选择入口 |
| 用户重要决定/授权 | 结构化决策事件为权威，双空间引用 | 决策背景、选择、理由、时间与结果摘要 | 对应对象的确认/修改入口、当前生效状态 |
| 研究事件与过程解释 | 任务事件/回执为权威 | 关键转折、需要用户知道的解释、HOLD/恢复协商 | 当前进展、已完成成果、阻断和可执行下一步 |
| 来源、证据、知识资产 | 既有来源/资产对象为权威 | 对来源取舍、证据争议和认识变化的关键讨论 | 完整查看、筛选、追溯、版本和资格状态 |
| 导演方案与作品正文 | 正式导演对象/WorkRevision为权威 | 用户对方向、含义和表达的讨论及决定摘要 | 方案比较、正文编辑、局部重写、版本差异与恢复 |
| 模型调用与内部工具链 | 后台执行回执为权威 | 仅保留影响用户判断的异常或结果解释 | 不展示常规内部调用；必要时显示可理解的执行状态 |
| 投稿、审核、发布与撤权 | 正式资格/投稿/发布回执为权威 | 用户确认提交、收到退回/发布/撤权解释的对话 | 精确修订、资格缺口、提交状态及受控交接入口 |

**双向同步要求：**

- 用户在墨痕对话中改变目标、范围或决策时，舞台必须更新当前项目状态，并明确哪些既有成果仍适用、哪些需要复核。
- 用户在舞台上编辑内容、选择方案、保存版本或执行恢复时，必须形成可追溯的结构化事件；墨痕对话历史引用该事件及结果摘要，不要求复制整份文稿或资产正文。
- 对话历史不是成果仓库；舞台不是聊天记录的可视化副本。二者通过Project/Task/对象引用/决策事件关联。
- 对话记录不得替代正式权限、Gate、资格或不可变版本记录；舞台上的按钮和状态也不得代替服务端授权。

### 12.5 墨痕的在场方式

继承PDW-00统一墨痕服务合同，Studio不另建Studio专属Agent。墨痕在Studio至少具备三种呈现状态：

1. **安静在场：** 仅保留全局入口，不常驻宽侧栏，不遮挡作品舞台，不自动展开长对话。
2. **轻提示：** 仅在有明确决策、重要成果、风险或阻断时出现短提示；用户可忽略、关闭或稍后处理。
3. **展开对话：** 用户主动唤起，或任务确实需要协商时展开；显示当前项目情境、连续对话历史和输入区。关闭后回到原舞台位置，不重置项目/阶段/编辑焦点。

对话面板的展开、收起、静音/恢复沿用PDW-00全局交互语义；不得因Studio阶段切换而产生第二套墨痕身份或对话历史。

### 12.6 原型必须呈现的双空间行为

本轮唯一整合HTML原型应当让Owner亲自验证：

- 舞台默认状态下墨痕安静在场，主要工作区域不被对话面板挤压或遮挡。
- 展开墨痕后，能看见当前Project情境、用户输入和连续对话记录；关闭后舞台位置与编辑状态保持。
- 对话中的目标补充、澄清、方案讨论属于墨痕历史；舞台上的来源追溯、资产查看、方案选择、作品编辑和版本操作属于舞台。
- 舞台上的重要选择/保存/恢复等动作在对话历史中形成简洁决策摘要或事件引用；不复制完整正文。
- 墨痕常规模型/工具执行细节不显示；遇到需用户决定的权利、费用、事实冲突、异常或交付阻断时，呈现明确问题和操作入口。
- 五阶段切换、项目切换、打开资料抽屉、展开墨痕、编辑与保存不得造成页面跳跃；当前任务始终处于稳定视口。

### 12.7 设计—工程映射及边界

| 设计要求 | 现有工程事实/合同落点 | 本轮处理 |
|---|---|---|
| 同一Project上下文贯穿对话与舞台 | 既有studio.projects、Research Task、Root/Delegation、对象引用和Owner ACL | 原型用同一项目夹具展示；真实持久化和权限仍按M5验证 |
| 对话历史与项目成果分离 | 当前Workbench对话上下文连续性仍有P1缺口；来源、资产、导演方案、WorkRevision有既有对象/服务 | 设计明确职责；不在本轮新增Conversation Schema或API |
| 舞台操作形成决策事件 | 现有研究事件、任务回执、导演选择、作品修订/恢复等服务和审计对象 | 原型模拟决策摘要；正式事件持久化接线回归M5 |
| 视口固定、局部滚动 | 当前原型Studio容器存在整区滚动和阶段切换scrollIntoView行为 | 本轮修订原型布局/CSS/交互；业务UI施工留待统一阶段C |
| 后台执行信息分级 | 既有Agent/Provider/Runner/D/L/G合同 | 原型隐藏常规技术细节，仅呈现用户相关状态；真实运行仍NOT_RUN |
| 墨痕全局唯一宿主 | PDW-00全局服务合同；当前2.0根布局真实挂载情况见工程审查 | 原型沿用唯一全局宿主；不新建Studio Agent |

### 12.8 本轮Owner体验验收补充任务

| 编号 | 体验任务 | 通过标准 | 失败判据 |
|---|---|---|---|
| O10 视口稳定 | 桌面/平板/手机打开Studio，切换五阶段、项目、资料抽屉和墨痕 | 工作面始终适配视口；不发生整页滚动、无关跳位或丢失焦点 | 必须滚动整页才能完成当前任务，或切换后跳到陌生位置 |
| O11 可见性分级 | 体验研究、证据、方案、作品与异常状态 | 用户能看到成果、关键进展和必须决策；不被模型/工具/内部流水线细节干扰 | 用户需要理解D/L/G、模型路由等内部过程才能继续 |
| O12 双空间分工 | 在墨痕中补充目标并查看历史；在舞台选择方案、编辑作品、恢复版本 | 对话保留讨论脉络；舞台保留可操作成果；重要决定有摘要关联；关闭对话不丢工作位置 | 对话变成成果文件柜，或舞台变成聊天记录堆叠，或两边状态不一致 |
| O13 幕后与异常边界 | 查看常规执行与模拟异常/权利HOLD | 常规内部调用不打扰；需人工判断的异常/授权/阻断明确出现 | 隐藏影响用户的风险，或把无意义技术日志暴露为主流程 |

**验收纪律：** O1—O13均由Owner通过同一HTML原型体验；执行方负责文档、代码结构、静态检查和映射自检。真实浏览器、多视口、Agent Runtime、API、数据库、权限和生产运行仍须单独标记NOT_RUN，不能用本地模拟交互冒充真实服务验收。

**状态不变：** **DESIGN_REVIEW / OWNER_REVIEW_REQUIRED / IMPLEMENTATION_NOT_STARTED**。本节不授权Studio业务施工、不启动PDW-03、不启动阶段B/C。


---

## 13. 五阶段创作管控、用户决策清单与视觉舞台信息架构（V1.0）

> Owner于2026-11-29新增四项要求。本节把五阶段从“用户旅程导航”补足为“可理解、可干预、可回退的创作管控模型”。保留五阶段名称，不将其误认为D/L/G内部生产流水线。

### 13.1 五阶段裁决：保留阶段，补足控制关口

**裁决：保留“委托—研究—认识—创作—交付”五阶段。** 这五个阶段符合创作者从提出问题到形成作品并交接审核的自然认知路径；但阶段名称本身不构成完整管控。每阶段必须明确：准入条件、核心产物、用户可见状态、用户决策关口、退出条件、可回退路径。

| 阶段 | 核心任务 | 用户必须能确认的阶段产物 | 人工控制关口 | 允许回退 |
|---|---|---|---|---|
| 委托 | 定义问题、范围和成果预期 | 已确认的Project Brief/委托摘要 | U0 委托确认 | 修改委托，不进入研究 |
| 研究 | 获取、核验和组织来源与证据 | 研究发现、证据关系、缺口/争议、权利边界 | U1 研究充分性判断 | 继续研究、补充材料、暂停/停止 |
| 认识 | 形成可回查的解释与叙事方向 | 核心主张、事实/推断边界、比较框架、Director Plan | U2 认识与方向确认 | 返回研究补证或比较其他方向 |
| 创作 | 把已确认认识转化为作品 | 作品结构、正文、引用、媒资、精确WorkRevision | U3 作品版本确认 | 返回认识调整方向，或回研究补证 |
| 交付 | 检查并交接精确作品修订 | 交付清单、资格/权利结果、精确修订引用 | U4 交付授权 | 返回创作/研究补齐；不得把HOLD切换为PASS |

五阶段是用户工作模型，不是强制单向瀑布流。允许“研究↔认识”“认识↔创作”“创作↔研究”“交付→创作/研究”受控回退。每次回退必须指出受影响的主张、证据、方案或作品修订，不能悄悄覆盖既有成果。

**阶段关口编号采用U0—U4（User Checkpoints），避免与既有G0—G5技术资格链重号。阶段关口不是技术Gate的替代物：** U0—U4是面向Creator的人工决策关口；D00—D05、L0—L5、G0—G5、Runner、Registry及Admin专业审核仍按原工程合同运行。两组编号不得混淆；原型用户界面不展示内部流水线编号作为操作步骤。Admin独立审核、独立Reviewer/G5和正式发布不属于Studio第五阶段的完成动作。G4只允许Owner确认将精确修订提交后续审核，不代表审核通过或发布。

### 13.2 五阶段用户可见与决策清单

以下清单是Owner体验原型的正式内容基线。每阶段分为“必须看到”“必须决定”“幕后执行”；用户无需阅读技术日志或模型思考过程。

| 阶段 | 用户必须看到（主舞台） | 用户必须决定/可干预 | 常规幕后执行 |
|---|---|---|---|
| 委托 | 当前问题、目标摘要、范围（时空/对象/主题）、预期成果形式、材料与权利边界、委托状态 | 修改问题与范围；确认成果形式和验收标准；确认是否启动研究；补充或排除材料 | 意图解析、澄清建议、任务结构化、模型/Agent路由与上下文准备 |
| 研究 | 有意义的进展与发现；来源版本/原件状态；主张—证据覆盖；重要矛盾/缺口；权利、费用或可信度风险；下一步 | 扩大/收缩范围；补充材料；决定继续、暂停、停止；处理权利/事实冲突；判断当前依据是否足以进入认识 | 检索与Provider调用、Agent协作、OCR/解析、数据清洗、证据组织、自动检查和内部D/L/G调度 |
| 认识 | 核心主张；时间/空间/关系/比较结构；事实、证据、推断和观点的区分；备选解释及证据限制；导演方案比较 | 确认/修改核心主张；选择或比较导演方案；确认叙事角度；决定退回研究补证 | 多方案生成、内部评分、关系推演、结构建议及模型协作 |
| 创作 | 作品整体结构与当前焦点段落；关键内容的来源/证据回链；媒资权利提示；当前版本、差异和恢复入口 | 接受/拒绝修改建议；编辑正文；确认结构和表达；保存新版本或恢复为新修订 | 模型改写候选、格式整理、引用解析、版本差异计算和自动一致性检查 |
| 交付 | 精确WorkRevision；来源/引用/媒资用途权利；资格检查矩阵；PASS/HOLD及逐项原因；交付对象与目标审核入口 | 确认精确版本；授权提交后续审核；或返回创作/研究补齐；确认用途范围 | 格式/完整性预检、引用快照、内部资格检查、交付请求准备；独立Admin/G5仍由各自权限主体完成 |

**共同可见项：** 当前项目身份、当前阶段、任务状态、已形成成果、待用户决定事项、暂停/继续/停止/取消的合法操作，以及任何影响用户授权、费用、权利、事实可信度和下一步行动的异常。普通模型路由、Prompt、工具参数和中间产物不进入主舞台。

**舞台表达原则：** 以上是信息内容清单，不是要求把所有文字同时摆在页面上。默认只呈现“当前成果/状态 + 最关键依据或风险 + 下一项用户动作”；完整依据、版本差异和技术回执按需展开。

### 13.3 阶段关口的判定与交互规则

- **U0 委托确认：** 目标、范围、预期成果、验收标准、项目Owner和材料边界已足够清楚。用户确认后才能开始正式研究。若目标仍含糊，保持待澄清，不用Agent自动推断代替Owner确认。
- **U1 研究充分性判断：** 不是要求“所有资料全部读完”，而是说明目前哪些主张有何种依据、哪些仍是推测、有哪些矛盾和缺口、权利是否允许后续用途。用户可决定继续扩展、接受当前边界进入认识、或HOLD处理。证据资格与权利由既有服务/Gate判定，Owner点击不能签发。
- **U2 认识与方向确认：** 用户看见至少一个可回查主张链和备选解释，确认核心认识与导演方向。未经确认的解释不得被界面表述为已定事实；选择方向不抹去其他方案及其依据。
- **U3 作品版本确认：** 以精确WorkRevision为对象。用户可继续编辑、接受/拒绝建议、保存新版本、比较或恢复为新修订。历史修订不可覆盖；确认作品版本不等于交付或发布。
- **U4 交付授权：** 必须展示精确WorkRevision、用途范围和逐项资格/权利结果。任何必要项HOLD或UNKNOWN时，提交授权入口禁用，并提供回到相应阶段的路径。Owner确认仅触发后续受控提交；Admin独立审核、G5资格、发布指针和WATCH消费仍按既有合同完成。

### 13.4 视觉舞台的信息密度与视域

视觉舞台不应成为“把设计文档搬到屏幕上”的长文本页面。默认采用“可视对象 + 结构关系 + 少量关键状态 + 一个当前决策焦点”：

- **委托：** 一张清晰的项目任务卡，聚焦问题、范围、成果类型和确认状态；长描述折叠/编辑时展开。
- **研究：** 以研究事件时间线、证据覆盖、来源状态、缺口/风险标记为主；事件详情和完整来源元数据按需查看，不把长段解释作为主视觉。
- **认识：** 以主张—证据关系、时间/空间线索、备选解释和导演方案对照为主；事实/推断标签清晰，正文解释按需展开。
- **创作：** 以作品结构、当前段落、正文编辑和引用锚点为主；版本差异、全量历史和资产元数据按需展开。
- **交付：** 以精确作品版本和资格检查矩阵为主，使用清楚的PASS/HOLD状态与缺口位置；避免大段规则说明占据主舞台。

**视口规则：** 项目标题、五阶段导航、阶段关口摘要、当前核心视觉对象必须在目标设备视口内形成稳定构图。默认不展示全量决策清单；用紧凑关口条展示当前“等你决定什么”，点击后再展开清单。完整材料、证据、资产、版本和回执使用局部抽屉/详情。禁止为了塞进全部文字而无限缩小字体或把舞台变成滚动长页。

### 13.5 墨痕的全局视野优先与页面情境从属

**优先级裁决：全局视野 > 当前页面情境。** 墨痕是全平台唯一智能伙伴，必须首先理解用户跨页面、跨项目、跨主题的整体目标、持续探索脉络、已形成认识、长期关注和未竟问题；当前页面/当前项目/当前对象只是帮助它在此刻采取正确行动的局部情境输入。进入Studio不能把墨痕降格为“只懂当前Project的页面Agent”。

墨痕的信息层级：

1. **全局视野（始终第一层）：** 用户在墨痕中的整体目标与探索脉络、跨项目主题联系、重要历史对话与决策、持续关注、待续事项，以及在授权/隐私边界内可用的全平台上下文。
2. **当前页面情境（第二层）：** 当前所在工作面、当前Project/Task/阶段、选中材料/证据/方案/作品修订、当前焦点与可执行权限。它帮助墨痕把全局目标落到当前工作，不覆盖或重写全局理解。
3. **即时任务状态（第三层）：** 草拟、待确认、执行、阻塞、完成、停止、取消、失败/恢复等任务生命周期信息。任务状态不等同于墨痕的全局视野或呈现状态。

严格继承PDW-00三轴模型：呈现状态（安静在场/轻提示/面板展开）、交互状态（待唤起/对话/任务协作/结果查看）、任务生命周期（草拟/确认/执行/阻塞/完成等）。不得把Dock/浮动位置模式误建成新的Agent身份或状态轴；它们只是面板的空间呈现方式。

### 13.6 墨痕面板的空间模式：在场状态与位置模式分离

本轮增加两种可体验的位置模式，但不改变PDW-00全局墨痕身份和状态语义：

- **安静在场：** 默认只显示全局墨痕入口，不挤占舞台。
- **浮层展开：** 由用户主动唤起，覆盖在舞台上方；关闭后恢复原工作位置。
- **固定并列（新增待Owner体验裁决）：** 在宽屏桌面中，视觉舞台位于左侧，墨痕固定在右侧；舞台可用宽度随面板宽度收敛，但保持阶段导航和当前工作对象稳定。并列不是新的Agent状态，而是展开面板的布局模式。
- **自由浮动/拖动（新增待Owner体验裁决）：** 用户可拖动墨痕面板到当前页面可用区域；拖动仅改变面板位置，不改变全局视野、对话、任务或页面情境。拖动把手应与面板操作按钮分离，防止误触。
- **窄屏规则：** 平板窄屏/手机不强行左右并列，不压缩舞台；并列请求退化为浮层或全屏工作面。触屏拖动不得与页面滚动冲突。

**全局视野始终优先于页面情境，无论墨痕处于浮层、固定并列还是自由浮动模式。** 墨痕不能只显示Studio项目上下文；全局视野摘要应持续位于面板首层，当前页面情境以次级标签/折叠区呈现。

### 13.7 本轮原型体验与Owner新增验收任务

唯一整合HTML原型须模拟：
- 五阶段关口摘要与每阶段“必须看到/必须决定/幕后执行”清单；允许Owner选择本地演示判断，明确不签发真实Gate、不改变真实任务/资格状态。
- 阶段切换与回退的演示路径；交付HOLD时禁止选择提交，展示返回补齐入口。
- 精简的阶段主视觉与按需展开清单，避免默认显示长文本。
- 墨痕全局视野置于当前页面情境之前；当前Project/Stage只作为次级情境。
- 墨痕浮层、桌面固定右侧并列、自由拖动三种空间体验；关闭/切换布局不得丢失对话和舞台焦点。
- 断点下并列模式自动退化，不挤压窄屏舞台。

新增Owner体验任务：
| 编号 | 体验任务 | 通过标准 |
|---|---|---|
| O14 五阶段管控 | 体验U0—U4、确认/继续/回退及HOLD | 阶段目的、人工关口、可回退路径自然清楚；不与D/L/G技术流水线混淆 |
| O15 用户决策清单 | 逐阶段查看必须看到、必须决定和幕后执行清单 | 不遗漏关键人工决策；清单简洁，用户不必阅读技术日志 |
| O16 舞台视域与信息密度 | 体验五阶段主舞台默认态和按需详情 | 主要视觉对象与当前动作优先；文字不挤占视域，不依赖整页滚动 |
| O17 墨痕全局优先与空间模式 | 比较浮层、固定并列、自由拖动 | 全局视野始终第一层；页面情境从属；并列/拖动不丢焦点、不遮挡关键操作 |

**状态不变：** DESIGN_REVIEW / OWNER_REVIEW_REQUIRED / IMPLEMENTATION_NOT_STARTED。本节只授权设计与原型验证，不授权Studio业务代码、API、数据库、权限、Agent Runtime、D/L/G或生产链施工，不启动PDW-03或阶段B/C。


---

## 31. PDW-02正式收口回执（V1.1｜2026-11-29）

### 31.1 收口依据与Owner确认

Owner于2026-11-29明确要求按MAB PLAN施工计划完成PDW-02收口，确认当前Studio原型暂时认可，并授权执行方全面自检技术文档、确保技术交付与原型效果匹配；若需改变原型效果，必须另行提交Owner审核。

据此，本节将本入口此前§30.3的“等待Owner体验签收”状态更新为已签收。Owner认可范围是**当前Studio V0.2原型作为设计体验基线**，不表示真实浏览器、多设备运行、真实Agent/API/数据库或生产业务链已验收。

### 31.2 唯一有效版本与文件基线

| 对象 | 当前有效版本/标识 | 说明 |
|---|---|---|
| MAB施工计划 | V1.19 | PDW-00—PDW-05顺序、五层交接及阶段A/B/C门禁的上位权威 |
| PDW-00正式入口 | V0.9 | 全局墨痕、导航、视觉底座及状态模型权威 |
| PDW-01正式入口 | V1.5 | HOME继承性完善与签收基线 |
| PDW-02正式入口 | V1.1 | 本文件；§31为现行收口回执 |
| PDW-02唯一Owner体验原型 | `tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-02_Studio_V0.2.html` | 唯一有效Studio原型；V0.1及旧版仅作历史 |
| 原型Blob SHA | `3034b6964a0c03da6c737ab2dbff96793e5a963a` | 当前main精确文件版本 |
| 原型提交 | `104f890ae72e176327f405e35c220c62a0b3df4d` | `PDW-02: optimize Studio five-stage visual workspace prototype V0.2` |

原型文件名中的Studio版本为V0.2；HTML标题中的全平台整合原型标记为V0.4，分别标识Studio定向修订和整合外壳版本。不得将二者误判为版本冲突。

### 31.3 五层交付逐项自检

| PLAN §6.1.1交付层 | PDW-02正式交付位置 | 自检结论 |
|---|---|---|
| 1. 设计规范层 | §13、§24 | **PASS**：五阶段创作旅程、U0—U4人工决策关口、准入/退出、受控回退、用户可见/决策/幕后清单、舞台信息密度、墨痕全局优先及双组件边界均有明确规范 |
| 2. 组件与行为契约层 | §12、§13、§25 | **PASS**：全局墨痕与Studio舞台职责、情境输入、交互/状态/用户控制、权限与数据边界、HOLD/恢复、交付边界和异常表达已定义；没有新增Studio Agent或第二套状态语义 |
| 3. 设计—工程映射层 | §21、§22、§23、§26、§30 | **PASS**：从真实main代码与既有数据合同建立能力事实基线；24项设计ID映射至现有代码/目标落点、处理裁决、依赖、验证及关闭条件；明确KEEP/REORGANIZE/ADAPT/REBUILD/ADD，不把原型模拟冒充真实实现 |
| 4. 可操作原型层 | §27及唯一Studio V0.2 HTML | **PASS（静态与结构层）**：五阶段各有独立视觉渲染入口；阶段决策栏、项目上下文、研究进展、主张/证据关系、导演方案、作品编辑/版本、交付HOLD/PASS与全局墨痕入口均有可操作演示；原型未调用真实业务服务 |
| 5. 工程实施与验收层 | §28、§29、§30 | **PASS_WITH_NOT_RUN**：响应式/可访问性要求、实施顺序、工程边界、风险、通过条件和NOT_RUN项目均有记录；真实浏览器与辅助技术运行验证未执行，明确保留为后续工程验收项 |

### 31.4 原型—文档一致性自检

1. **五阶段一致：** 原型阶段名称、顺序和渲染入口均为“委托—研究—认识—创作—交付”；用户关口使用U0—U4，不与D/L/G内部生产编号混用。
2. **舞台职责一致：** 原型主区域呈现Studio研究与创作过程；阶段说明、状态、关键对象、用户动作和详情按需展开，与§13、§24及§25一致。
3. **双组件一致：** 原型沿用一个全局墨痕入口/面板；Studio舞台提供当前项目与阶段情境，不建立第二个Studio Agent。墨痕全局视野在面板首层，局部情境不能覆盖全局视野。
4. **用户决策一致：** 原型可见的委托确认、研究充分性、认识/方向、作品版本和交付授权，分别对应U0—U4；HOLD/UNKNOWN不允许模拟授权提交。
5. **工程边界一致：** 原型中的Project、来源、证据、资产、导演方案、作品修订、研究状态及交付结果均为本地演示夹具；没有调用真实Agent、Provider、API、Supabase、D/L/G、Admin、发布或WATCH。
6. **视觉基线一致：** V0.2只对Studio五阶段视觉舞台、信息密度与阶段布局进行定向优化；未改变已签收PDW-00全局底座及PDW-01 HOME主体。此次收口未发现必须改变已认可原型效果的设计—文档冲突，故**不提交原型视觉修改**。

### 31.5 V0.2静态自检结果

| 检查项 | 结果 | 说明 |
|---|---|---|
| GitHub文件与Blob版本 | PASS | 已从main重新读取，Blob SHA与当前交付记录一致 |
| HTML标签栈 | PASS | 去除script/style后进行标签开闭栈检查，未发现不匹配或未闭合标签 |
| 内联JavaScript语法 | PASS | 完整内联脚本经V8 Function解析 |
| 五阶段视觉渲染入口 | PASS | `p2VisualBrief`、`p2VisualResearch`、`p2VisualInsight`、`p2VisualCreate`、`p2VisualDelivery`均存在，并由阶段渲染分派使用 |
| 全局墨痕/Studio宿主 | PASS（静态） | 外层`agentAnchor`、`agentPanel`及`studioWorkspace`各一个 |
| 交付HOLD保护 | PASS（静态） | 原型包含HOLD/UNKNOWN阻断表达与模拟提交保护 |
| 响应式与减少动态效果 | PASS（静态） | 存在响应式媒体规则及`prefers-reduced-motion`规则 |
| HTML运行时DOM唯一性 | NOT_RUN | 未在真实浏览器中执行渲染，不能据源码字符串检查宣称活动DOM无重复ID |
| 浏览器视觉、交互及多视口 | NOT_RUN | 未取得真实浏览器渲染/点击及桌面、平板、手机视口证据 |
| 键盘、屏幕阅读器、触屏 | NOT_RUN | 静态规则存在不等于辅助技术与真实设备验收通过 |

### 31.6 未关闭事项与责任边界

以下事项不阻断PDW-02设计交付签收，但不得被写成已通过：

- 真实浏览器视觉渲染、DOM运行时检查、点击全流程、桌面/平板/手机多视口；
- 键盘、屏幕阅读器、触屏及减少动态偏好运行时验证；
- 真实Agent Runtime、API、Supabase数据、Owner/Project权限与状态持久化；
- 真实作品从Studio到Admin独立审核、G5、正式发布、WATCH消费及撤权的端到端运行。

以上分别归入后续统一工程实施和M5既有业务合同的真实验收范围。任何UI状态不得替代服务端权限、正式资格、独立审核或不可变修订。PDW-02关闭不改变M5既有P0/P1责任，不修改Studio业务代码、API、数据库、Schema、RLS、Agent Runtime、D/L/G、Runner/Registry、Admin/WATCH实现、CI、部署或生产资格。

### 31.7 正式关闭状态与下一工作包

**PDW-02正式状态：**

`CLOSED / DESIGN_COMPLETE / HANDOFF_READY / OWNER_APPROVED / IMPLEMENTATION_NOT_STARTED`

- 五层交付齐备且自检完成；设计—原型—工程映射无未登记的关键冲突。
- Owner认可Studio V0.2原型作为当前设计基线，并明确要求完成本任务收口。
- 本次未修改原型效果；如后续工程映射发现必须改变已签收体验，应暂停受影响事项，退回本入口并提交Owner审核。
- **PDW-03 EXP设计研究前置依赖已满足，可按PLAN唯一顺序启动。**
- PDW-03启动仅授权EXP设计研究及其五层设计交付准备，不授权EXP业务代码施工；PDW-04、PDW-05仍按顺序等待前序工作包签收。
- PDW-00至PDW-05全部完成并签收后，才可进入阶段B全平台统一工程交接审查；阶段C仍须Owner签署统一实施基线并明确授权。

**最终结论：PDW-02设计交付正式关闭。** 关闭范围是Studio产品设计与工程交接准备，不代表Studio业务代码施工、真实服务运行、M5生产闭环或生产发布验收通过。

