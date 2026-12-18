# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第二百一十批AST-001研究委托资产准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 执行依据：PLAN V5.82 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 起始main HEAD：`17ceed1f30bf2e8a61bd77f5d7ea2eafdccc3b47`
- 策略总表原始行：287；本批单项独立核验。
- 结论：`PARTIAL_ADMIT_B_STUDIO_BRIEF_VERSION_AND_REFERENCE_PROJECTION_ONLY; KEEP_EXISTING_BACKEND_AND_DATA; HOLD_PRODUCTION_E2E`。
- 分类继承：第5类；FE部分实现、BE已实现、DATA已实现、E2E无法验证。仅准入FE定点整改要求，不准入代码/API/Schema/数据库/权限/生产实施。

## 一、设计依据与前序结论

1. 第二步308项能力至第四步承接矩阵及第四步II-2能力级B3矩阵原始行59（Blob `f9822bbd4ebcf3f0114fe118a06c1cb22baa7e9a`）判定AST-001设计依据完整；FE存在入口呈现差异，BE/DATA已有实现证据，E2E未取得生产执行日志。
2. 当前B3 V1.42 Blob SHA：`7a82f6410396a44193484311eafc095c3b4c95ee`。稳定条款`B3-CL-STUDIO-001`定义Studio单一舞台、五阶段及全局MoHen边界；`B3-CL-ACC-001`定义设计、代码、隔离验证、真实运行、生产验收、专业Gate和Owner签收的证据层级。
3. 当前定位：B3 §3.3 Studio；§7—§8证据/验收层级；§11.5.11.3—§11.5.11.5保留委托Brief、U0及五阶段衔接的详细设计/历史差距依据。旧章节中标注的历史工程事实不得当作当前main实现事实。
4. 设计目标包括：委托Brief明确研究对象/范围/成果/验收预期；真实Project、ResearchTask和Brief持久化后才确认U0；精确Project、Brief版本、来源范围和用户目标进入研究阶段；不得建立第二套Project/Brief真源。

## 二、当前main代码直接核验

### FE：部分实现，存在可定位差异

- `apps/web/app/studio/StudioWorkbench.tsx` Blob SHA `68369dce2026a6d193e994c1450b97eb5f8b9007`：`ask()`向`POST /api/studio/research-tasks`提交prompt、project_id和idempotency_key；前端响应类型未声明`brief_asset_ref`，成功/暂停回执只呈现委托文本、task_id和研究判断，未呈现精确Brief asset/revision身份、版本号及来源/依赖引用。
- `apps/web/app/studio/desk/ProjectNotebook.tsx` Blob SHA `b3c4b3b30293cf81ecb64b5ec0c8d98ca9538e04`：可创建/编辑研究提纲，保存不可变修订，显示revision_no，打开历史版本并保护CAS冲突；但当前Asset类型和表单没有呈现source_refs、dependency_refs、origin_task_id、origin_task_snapshot，也未将独立研究提纲与ResearchTask canonical Brief精确绑定。
- 结论：不是缺少Brief创建或版本保存能力；缺口是委托工作面没有把已由服务端创建并返回的精确Brief版本身份和引用关系投影给用户，通用研究记录入口也未提供同等引用/任务关系视图。

### BE：已实现，保持原样

- `apps/web/app/api/studio/research-tasks/route.ts` Blob SHA `3f525a7497bc1ac3ff3adea8deac8a291ae24311`：服务端Session派生身份，核验Project，使用五分钟DB Session token，调用既有`createResearchTask`，返回`task_id`及`brief_asset_ref`。
- `apps/web/lib/studio-research.ts` Blob SHA `f0cdf9f3537be2b035af1b469ffbae58a1333a29`：以幂等任务ID确定Brief asset ID；先通过`saveRevision`持久化`research_brief`，再把精确asset_id/revision_id/revision_no写入ResearchTask checkpoint和事件；同一幂等请求复用任务与Brief，不自动启动ST-04正式生产。
- `apps/web/app/api/studio/assets/route.ts` Blob SHA `3e2720d3648262b4fb322f1cfd5ffd7c409220b8`：已有精确revision读取、history、references、use_events接口。
- 不重复派发BE整改，不改变既有服务、路由、幂等和Owner/Project校验。

### DATA：已实现，保持原样

- `packages/data-access/src/studio-asset-repository.mjs` Blob SHA `ba22cff59f0da30ebebe5cf904586230bcbdc65b`：保存研究资产时核验Project、typed source/dependency refs可解析性、expectedRevision CAS、不可变revision、originTaskId及originTaskSnapshot；Brief采用独立AssetRevision身份。
- 继承第二步V5.04对应Schema/权限/数据证据：`studio.projects`、`studio.asset_heads`、`studio.asset_revisions`及ResearchTask的brief_asset_id/精确Brief revision关联已判定实现。
- 不新增表、不复制Brief真源、不重复DATA施工。

## 三、B线定点整改要求

**仅FE准入：**

1. Studio委托提交成功和HOLD回执都应显示服务端返回的精确`brief_asset_ref`：asset_id、revision_id、revision_no，并与project_id、task_id明确关联。
2. 从既有`/api/studio/assets`读取能力呈现Brief当前版本/历史版本、来源source_refs、依赖dependency_refs、引用报告和使用记录；每个引用保留typed ref及精确revision。
3. 明确区分“无引用”“未提供”“引用无法解析”“读取失败/无权读取”；未知或读取失败不得显示成空列表或“无依赖”。
4. ProjectNotebook如继续承担研究Brief入口，应明确它是canonical task Brief还是独立研究提纲；如为canonical Brief，必须打开精确asset/revision并呈现关联ResearchTask，不得另建第二份任务Brief；如为独立研究记录，应保留独立身份并避免误称为当前委托Brief。
5. 复用现有Route、Repository、AssetRevision、CAS、幂等和Owner/Project权限；本次不新增API/Schema/Migration/RLS/GRANT，不改变BE/DATA既有结论。

**验收边界：** 代码整改后需定向验证成功与HOLD两类委托回执均呈现精确Brief引用；历史revision不被静默替换；来源/依赖引用精确到revision；无引用、失效引用、跨Project/Owner和读取失败分别正确呈现；用户编辑冲突不覆盖历史版本。以上为后续整改验收条件，本批不执行测试。

## 四、生产证据与限制

- E2E：`NOT_VERIFIED`。现有`tests/e2e/mab-notebook.spec.ts`及Studio asset/task tests定义创建、保存、历史版本和项目隔离合同；本轮没有取得真实生产研究委托创建、Brief revision回读、来源/依赖变化及任务继续使用指定版本的执行日志。
- 85项历史触发状态：`NOT_VERIFIED / TRIGGER_UNDETERMINED`；G229：`G_HOLD_RETAINED`；A_G=G。未找到证据不等于事件未发生；不得制造生产事件、请求或数据。
- 不运行E2E/CI/构建，不连接生产数据库，不执行Migration/RLS/GRANT/Storage/Runtime/Provider/费用/部署动作。
- 不因E2E无法验证将已实现的BE/DATA误判为未实现；不因静态代码存在宣称生产链通过。

## 五、策略表与状态同步

- 仅更新AST-001策略表原始行287的四个步骤1.4字段，并将B3 V1.42位置纠正为§3.3、§7—§8及保留的详细设计依据；稳定条款ID`B3-CL-STUDIO-001`/`B3-CL-ACC-001`保留。
- 本批后步骤1.4正式累计286/308；四字段全空22项；部分写入行0。
- 下一项严格按策略表原始行序为AST-013（原始行288）。
- 本批不改变其他能力状态、85项历史触发、G229、86项总体状态或Owner/专业Gate边界。
- 原子提交：本报告、策略总表、progress、CURRENT、AUTHORITY_INDEX；提交后逐文件回读。提交SHA由Git历史确定，不在本报告自引用。
