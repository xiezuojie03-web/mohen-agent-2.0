# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第二百零一批AST-003阅读笔记资产准入核验报告

- 日期：2026-12-18（UTC+8）；仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 执行依据：PLAN V5.72 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 起始main HEAD：`d5da9d9cd52db85a19f51178f69be1313756a78f`
- 策略总表原始行276；单项独立核验。
- 结论：`B_REMEDIATION_REQUIREMENT_SPECIFIED_ONLY`。仅准入B线整改要求，不准入代码/Schema/Runtime/Production实施。

## 一、设计依据与当前B3定位

- 第四步I-3能力级B3审查矩阵原始CSV行7将AST-003判为设计依据完整；能力级合同引用KALC `reading_note`、DATA_CONTRACT、MHKA-03/04。
- KALC当前文件Blob SHA：`ea96bd0c5519e2f2dd0470f67daf841489ea44d7`。§10定义reading_note必须指向L1 ReadUnit、页/图幅和识读限制；§16定义不可变StudioAssetRevisionV1及来源引用、依赖、权利、状态字段。
- B3当前正文V1.42 Blob SHA：`7a82f6410396a44193484311eafc095c3b4c95ee`。稳定条款索引B3-CL-STUDIO-001仅定位Studio单一中心舞台、五阶段和资料抽屉的总体体验边界，不作为AST-003能力专属稳定条款ID；能力级设计依据定位为当前新结构§3.3 S-03、KALC §10/§16 reading_note及来源引用合同。
- 设计依据完整不代表工程闭环；本项继续第5类工程实现缺陷，不改为设计缺项。

## 二、当前main直接代码核验

- `apps/web/app/studio/desk/ProjectNotebook.tsx` 当前Blob SHA `b3c4b3b30293cf81ecb64b5ec0c8d98ca9538e04`。组件可创建/读取/编辑reading_note并显示版本/冲突/未保存状态，但Draft仅含title/text/kind；保存请求只提交payload:{title,text}，没有来源选择控件，也没有source_refs/dependency_refs。
- `apps/web/app/api/studio/assets/route.ts` 当前Blob SHA `3e2720d3648262b4fb322f1cfd5ffd7c409220b8`。POST Route接收body.source_refs并传给Repository，没有在Route层补造来源。
- `packages/data-access/src/studio-asset-repository.mjs` 当前Blob SHA `ba22cff59f0da30ebebe5cf904586230bcbdc65b`。reading_note的epistemic_class为observation；evidence-bearing asset缺少来源引用时抛出`STUDIO_SOURCE_REFERENCE_REQUIRED`；`normalizeReferences`仅规范化`type/id/revision`并交给`studio.resolve_asset_references`解析。
- 因此现状不是“后端允许无来源笔记”，而是后端正确拒绝无来源观察；真正的用户入口缺少来源引用选择，无法满足后端前置条件。

## 三、发现的合同形状对齐问题

- KALC §16的规范性`source_refs`对象形状为`{source_id, version, locator_type, locator}`。
- 当前Repository的通用引用规范化形状为`{type, id, revision}`；当前POST Route未见将KALC来源/版本/locator显式映射为Repository typed ref的转换逻辑。
- 本批不擅自选择哪一层改名，也不静默修改KALC。后续B线整改必须先由工程设计明确映射/适配规则，确保来源ID、版本和页/图幅locator不丢失，再实现前端选择与保存。若映射需要变更合同/Schema，另按相应权限核准。
- DATA已有asset_heads/asset_revisions及source_refs/dependency_refs持久化能力，BE有通用解析与失败关闭；但字段可存储不等于KALC语义形状已对齐。

## 四、准入范围与限制

**准入：** `B_REMEDIATION_REQUIREMENT_SPECIFIED_ONLY`。
1. ProjectNotebook增加可操作的来源/ReadUnit选择器，显示并绑定精确L1 ReadUnit、页/图幅定位、识读方法/限制及来源版本。
2. 保存请求提交精确来源引用和适用依赖快照；不得以自由文本标题代替引用。
3. 先明确KALC source_refs与Repository typed ref的显式映射，保留locator和版本；不得默默改动权威合同。
4. 复用现有Studio资产API/Repository/修订数据模型，不新建第二资产库或第二来源目录。
5. 完成后须以真实隔离项目验证创建、回读、修订、CAS/幂等、缺来源拒绝、引用失效阻断和跨项目/跨Owner隔离；当前E2E未取得，不得标记PASS。

**不准入：** 本批不授权应用代码、API、Schema/Migration、DB/RLS/GRANT、Storage、Runtime、Production或部署变更；不执行真实来源获取/读取或用户数据写入。

**既有限制：** G229=`G_HOLD_RETAINED`；A_G=G；11领域关系E00；E2E=`NOT_VERIFIED`。86/85/79等前序状态按策略总表和第三步记录继承，不因本批准入改变。

## 五、策略总表和状态同步

- 仅写入AST-003当前B3稳定条款/版本定位字段及四个步骤1.4字段；保留原分类“5 工程实现缺陷，但设计依据完整”和既有FE/BE/DATA/E2E状态。
- 本批后正式累计275/308；策略表33项四字段全空，从AST-004（原始行277）及之后开始；部分写入行0。
- 下一项严格按策略总表原始行序为AST-004（原始行277）。

## 六、异常回读纠正

- 第二百批提交后逐文件回读发现CURRENT状态镜像的计划版本及基准HEAD仍滞后一版；本批同步将CURRENT修正为PLAN V5.73，并把状态核验基准HEAD更新为本批起始HEAD `d5da9d9cd52db85a19f51178f69be1313756a78f`。该修正仅恢复状态镜像一致性，不改变第二百批AST-002结论或策略行。
- 本批原子提交范围：本报告、策略总表、progress、CURRENT、PLAN V5.73、AUTHORITY_INDEX；提交SHA由Git历史核验，不在本报告自引用。
