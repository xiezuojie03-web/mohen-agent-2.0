# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百四十一批 STD-R10 研究观察与笔记施工准入核验报告

> 日期：2026-12-18（UTC+8）
> 仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`
> 本报告为施工准入核验，不代表笔记已实现、事实已确认或Gate通过。

## 一、任务与基线

- **唯一施工依据：** PLAN V5.06 §4.2第一阶段步骤1.4；本批状态同步后更新为V5.07，仅更新进度、断点和下一项。
- **执行协议：** `tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md` V0.5。
- **起始main HEAD：** `e719c18d527946408ec9018b8fe79c062926d5e8`。
- **能力：** `STD-R10｜研究观察与笔记`；唯一策略表原始行序下一项为`STD-R11｜证据与反证对照`。
- **计数：** 160/308 → 161/308；第一百四十一批。

## 二、设计依据

- **B3稳定条款：** `B3-CL-STUDIO-001`、`B3-CL-ACC-001`；B3 V1.42当前定位第3.3节、第5.2节、附录C.2、第5.1节。
- **专业合同：** AGENT_CONTRACT、AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT、API_TOOL_CONTRACT §10.4、DATA_CONTRACT、SECURITY_ACCESS_CONTRACT §12、PERSISTENCE_BINDING_CONTRACT、KALC。
- **第二步审计：** V5.04矩阵STD-R10行134；第四步独立复核行869；第四步II-2矩阵CSV-row-39，Blob `f9822bbd4ebcf3f0114fe118a06c1cb22baa7e9a`。
- **设计结论：** B3设计完整；KEEP M5不可变资产修订和自动L1阅读笔记机制；ADAPT研究观察工作流接线，不新建第二套笔记存储。

## 三、当前main工程事实

### 3.1 FE｜已有通用编辑器，但来源绑定不完整

- `apps/web/app/studio/desk/ProjectNotebook.tsx` Blob `b3c4b3b30293cf81ecb64b5ec0c8d98ca9538e04`：已经提供研究记录创建、编辑、保存、不可变版本历史、历史版本查看、幂等请求和Revision冲突保护；因此不能简单判定为“完全没有笔记编辑器”。
- 当前kind选择包括research_brief、reading_note、evidence_note、humanistic_insight、relation_hypothesis、spacetime_candidate、research_collection；但保存只提交`payload:{title,text}`，不提交`source_refs`或`dependency_refs`，也不展示引用回读。
- `humanistic_insight`中文标签当前为“人文观察”，但数据层`epistemicByKind.humanistic_insight='editorial'`；这不是observation，标签和认识类别不一致。
- Studio主研究舞台`apps/web/app/studio/StudioWorkbench.tsx` Blob `68369dce2026a6d193e994c1450b97eb5f8b9007`展示委托材料/来源/认识状态，但没有把研究观察编辑、来源绑定和版本历史接入主研究工作流。

### 3.2 BE｜已有自动阅读笔记服务，未接成用户工作流

- `apps/web/lib/studio-research-read.ts` Blob `e1fa8bdf23076e275fff129212e2561fb200581c`：可从已存在的L1 read_unit生成幂等`reading_note`，绑定private_original、source_read_unit、source_version、raw_item及locator/evidence refs；内容明确`interpretation='not_performed'`、`qualification='UNASSESSED'`。
- `apps/web/app/api/studio/research-read/route.ts` Blob `eced1a98e9b53e3d9787fe58fb59cbcd9d75d444`：提供显式POST物化入口，no-store，使用服务端Session；没有调用模型、正式生产、L5晋级或外部处理。
- 当前ProjectNotebook没有显式按钮调用该POST；自动阅读笔记服务不是人工观察编辑器，也没有证据证明它已经接入主研究任务默认流程。

### 3.3 DATA｜资产修订与引用解析能力已存在

- `packages/data-access/src/studio-asset-repository.mjs` Blob `ba22cff59f0da30ebebe5cf904586230bcbdc65b`：`saveRevision`支持sourceRefs、dependencyRefs、originTaskId和originTaskSnapshot；执行引用解析、Owner/Project校验、幂等和expectedRevisionId CAS；保存为不可变asset_revision，validation默认UNASSESSED、freshness UNKNOWN_DEPENDENCY。
- 数据层`epistemicByKind`：`reading_note/evidence_note=observation`；`spacetime_candidate/relation_hypothesis=hypothesis`；`humanistic_insight=editorial`。`observation/hypothesis`属于evidenceBearing，缺少source_refs会直接抛出`STUDIO_SOURCE_REFERENCE_REQUIRED`。
- `apps/web/app/api/studio/assets/route.ts` Blob `3e2720d3648262b4fb322f1cfd5ffd7c409220b8`：POST已经支持`source_refs`、`dependency_refs`；GET已有`?references=1`、`?history=1`、`?use_events=1`，均走Owner RLS/no-store。
- 当前ProjectNotebook未使用这些API能力；选择reading_note/evidence_note/spacetime_candidate/relation_hypothesis却不传source_refs，底层会拒绝保存。`humanistic_insight`则因映射为editorial而可以无来源保存，但不应被称为来源支持的观察。

### 3.4 E2E｜无法验证

- `tests/unit/studio-research-read.test.ts` Blob `83e5604ba0b0ea06ce0b097c6501614eff83018a`覆盖自动生成reading_note、原件/read_unit/source_version/raw_item引用和UNASSESSED候选。
- `tests/unit/studio-research-read-route.test.ts` Blob `206995692961bb7a2524acc704c558a3ebd91dcf`覆盖鉴权、服务端身份和no-store。
- 本批没有实际运行测试；没有真实Owner在Studio创建来源绑定观察、修订、刷新恢复和回溯原件的E2E回执，E2E保持`NOT_VERIFIED`。

## 四、施工准入结论

### 4.1 准入

**准入B线：扩展现有ProjectNotebook的来源绑定、认识状态和自动L1笔记显式物化，不重建编辑器。**

1. 保留ProjectNotebook现有创建/编辑/历史版本/幂等/CAS机制；在编辑器增加来源引用和依赖引用选择器，调用现有`/api/studio/attachments`、既有read_unit上下文及资产引用解析能力。
2. 保存`reading_note/evidence_note/spacetime_candidate/relation_hypothesis`时必须提交至少一个可解析source_ref；source_refs/dependency_refs必须带真实对象类型、ID和版本，不接受裸URL/自由文本伪装为正式引用。
3. 使用`GET /api/studio/assets?references=1`展示已保存引用及缺口；保留source/dependency分离，来源版本和原件修订必须精确。
4. 将`humanistic_insight`界面标签修正为与`editorial`一致的“人文洞见/编辑性表达”；`reading_note/evidence_note`作为observation，`spacetime_candidate/relation_hypothesis`作为hypothesis。不得擅自修改底层认识分类。
5. 增加明确的“从现有L1阅读单元生成阅读笔记”用户操作，调用既有`POST /api/studio/research-read`；结果保持interpretation=not_performed、qualification=UNASSESSED、幂等，不能自动形成解释或事实。
6. 把ProjectNotebook记录入口接回Studio主研究舞台，保持一个笔记编辑/版本系统；不另建第二编辑器或独立笔记库。
7. 若观察没有精确read_unit/locator，只允许明确绑定已知原件/来源版本并标注定位缺失；不得虚构页码、摘录或证据。

### 4.2 不准入/保持HOLD

- 不新增笔记/观察/资产表、资产种类或Migration/Schema/RLS/GRANT/Storage；不重建不可变AssetRevision。
- 不将`humanistic_insight`自动改为observation，不将个人阐释包装成来源支持的观察；不把reading_note/evidence_note自动升级为Claim、L2 Evidence或G1 PASS。
- 不自动调用模型解释原件；自动物化L1笔记必须由用户显式触发，不能在每次研究任务中隐式执行。
- 不允许无source_refs的evidence-bearing资产绕过`STUDIO_SOURCE_REFERENCE_REQUIRED`；不把来源引用缺失降级为普通文本。
- 85项NOT_VERIFIED、G229 G_HOLD_RETAINED、历史HOLD/DEFER及A-G未闭合依赖全部继承；E2E未验证。

### 4.3 Owner决策边界

- 本批来源绑定的观察/笔记修订、认识状态显示和显式L1笔记物化属于B3已定义产品行为，不新增Owner产品决策。
- 若需改变epistemicByKind底层语义、将笔记自动提升为Claim/Evidence/Gate、增加自动解释/外部处理或开放跨Project引用，须另行专项授权。

## 五、整改完成验收标准

1. ProjectNotebook可创建/编辑/修订研究观察和笔记，刷新后历史版本完整保留，CAS/幂等冲突不丢失用户输入。
2. 所有observation/hypothesis/evidence-bearing笔记都绑定真实source_refs；依赖引用可单独回读；失效引用明确显示阻断。
3. `humanistic_insight`显示编辑性洞见，不再标为事实观察；epistemic_class与UI文案一致。
4. 从已有L1 read_unit生成的reading_note精确保留original/read_unit/read_run/source_version/raw_item/locator，且interpretation=not_performed、qualification=UNASSESSED。
5. 没有精确read_unit/locator的记录不得显示为逐字引用或证据；用户手写内容不自动变成Claim或L2 Evidence。
6. Studio主研究舞台可打开同一ProjectNotebook记录；不产生第二份独立资产或冲突版本。
7. 真实隔离环境测试来源引用缺失、失效、跨Project、修订冲突、幂等重放、历史版本、撤销和权限隔离；本批未运行。

## 六、本批执行记录与下一项

- 本批只读施工准入核验；没有修改源码、Schema/Migration、数据库、RLS/GRANT、Storage或生产配置，没有运行测试、自动解释、Claim创建或Gate操作。
- **准入状态：** `ADMIT_B_LINE_PROJECT_NOTEBOOK_SOURCE_BOUND_OBSERVATION_AND_REVISION_WORKFLOW; KEEP_EXISTING_IMMUTABLE_ASSET_REVISIONS; HOLD_UNREFERENCED_EVIDENCE_BEARING_ASSETS_AND_AUTO_INTERPRETATION; KEEP_85_NOT_VERIFIED; KEEP_G229_G_HOLD`。
- **计数：** 161/308。
- **下一项：** `STD-R11｜证据与反证对照`（唯一策略总表原始行序下一行）。
- **报告路径：** `tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百四十一批1项施工准入核验报告_20261218_V0.1.md`。
