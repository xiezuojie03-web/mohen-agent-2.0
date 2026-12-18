# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百五十二批 STD-R16 研究成果保存施工准入核验报告

> 日期：2026-12-18（UTC+8）｜仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`  
> 本报告为施工准入核验，不表示真实Owner研究成果保存/跨阶段引用E2E已通过。

## 一、任务与基线

- 唯一施工依据：PLAN V5.17 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5。
- 起始main HEAD：`608286ba97cef8585ab1830b01fd655dbd1e1a32`。
- 能力：`STD-R16｜研究成果保存`；策略表上一项STD-R15已完成，本项第152批；下一项`ADM-007｜作品版本比较`。
- 计数：171/308 → 172/308。

## 二、设计依据

- B3 V1.42：B3-CL-STUDIO-001、B3-CL-ACC-001；§11.5.11.1—§11.5.11.7、§13.6；AGENT_CONTRACT、AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT、API_TOOL_CONTRACT §10.4、DATA_CONTRACT、SECURITY_ACCESS_CONTRACT §12、PERSISTENCE_BINDING_CONTRACT、KALC。
- 原策略：B3设计依据完整；保留M5任务、research_brief、13类资产版本Repository、Checkpoint和Director/Work规范真源；只补研究成果归档、资产投影与下游引用，不重建资产系统。

## 三、当前main工程事实

### FE｜部分实现

- `StudioWorkbench.tsx` Blob `68369dce2026a6d193e994c1450b97eb5f8b9007` L2667-L2676明确资产抽屉尚未接入13类资产只读投影；当前研究结果主要通过任务Checkpoint/回执呈现，未见Creator主动命名、版本化、浏览/管理研究成果的完整入口。
- Studio虽有研究材料、导演方案和作品修订分区，但没有把完成的研究结果作为可恢复成果资产展示并供下游精确引用的闭环。

### BE｜输入Brief已保存，研究结果仍在Checkpoint

- `apps/web/lib/studio-research.ts` Blob `f0cdf9f3537be2b035af1b469ffbae58a1333a29` L178-L220在研究启动前保存不可变`research_brief` AssetRevision；L225-L237将研究决策、材料、缺口、路线等写入ResearchTask Checkpoint并追加完成事件/回执。
- `POST/GET /api/studio/assets` Blob `3e2720d3648262b4fb322f1cfd5ffd7c409220b8`支持项目资产browse、history、revision读取和保存；但没有证据证明研究任务完成会自动生成结果资产，或Studio有Creator主动保存研究成果的UI入口。
- `packages/data-access/src/studio-asset-repository.mjs` Blob `ba22cff59f0da30ebebe5cf904586230bcbdc65b`支持saveRevision、origin_task_id、origin_task_snapshot、source_refs、dependency_refs、idempotency_key和CAS；其13类kind包括research_collection、humanistic_insight、evidence_note、relation_hypothesis等，但没有`research_result`kind；director_plan/media_selection/work_revision受canonical binding保护。
- 因此研究结果不能直接写成一个未经定义的新资产类型；应使用现有`research_collection`作为聚合成果资产，必要时引用已分型的子资产。

### DATA｜不可变资产底座完整，结果归档与引用链未闭合

- `supabase/migrations/20261102105810_mab_studio_assets.sql` Blob `09dff5192c36fee5648c5006c923f428f3e0fac3`定义13类`studio.asset_heads/asset_revisions`，包含revision_no/supersedes、content_hash、source_refs、dependency_refs、origin_task_snapshot、validation、rights_by_action、permission_scope和幂等键。
- `202610280920_research_tasks.sql` Blob `1facb2b48a7bc5c22eb72acd17d32f5f6e930d60`以ResearchTask Checkpoint保存研究过程/结果；Checkpoint更新不等同不可变成果版本。
- 资产Repository的`research_collection`可承载用户保存的聚合研究成果；`humanistic_insight`、`evidence_note`、`relation_hypothesis`、`source_anchor`等类型可保持各类认识/证据对象的本体分类。
- 当前没有证明research task result → research_collection revision → Studio资产浏览 → DirectorPlan/WorkRevision精确引用的完整链路。

### E2E｜无法验证

- `tests/data-production/studio-assets.integration.mjs` Blob `933d59ebf60b86598a5ecb6a7fcaabde819a4272`覆盖隔离数据库、Owner隔离和不可变AssetRevision；`tests/unit/studio-research-read.test.ts` Blob `83e5604ba0b0ea06ce0b097c6501614eff83018a`覆盖研究项目资产读取。
- 本批未运行测试；未取得真实Owner完成研究后主动保存/命名成果、创建research_collection新Revision、刷新重开读取同一Revision并在DirectorPlan/WorkRevision引用的E2E回执。

## 四、施工准入结论

**准入B线FE/BE/DATA定点整改；复用现有13类资产版本Repository，不新增research_result类型或第二资产系统。**

1. 研究任务完成后，Checkpoint和ResearchEvent继续作为过程/结果回执；由Creator明确选择“保存研究成果”，将当次结果快照保存为`research_collection` AssetRevision。
2. Collection payload记录标题/摘要、task_id、checkpoint/result snapshot、research_brief ref、结果状态、child asset refs、source/evidence/gap refs；Repository写入origin_task_id、origin_task_snapshot、source_refs、dependency_refs、content_hash、validation和idempotency。
3. 具体洞见、证据、关系假设、时空候选、来源锚点等继续使用既有typed asset kind；Collection仅作聚合和索引，不把异质对象压成一个无类型长文本。
4. 每次保存/修订创建不可变AssetRevision，采用expectedRevisionId/CAS和idempotency；历史成果不被覆盖，重开任务可读取原始结果快照。
5. Studio资产抽屉接入项目资产browse、history、detail、references和use-events读取；显示名称、Revision、来源、证据、验证/权利状态、依赖及下游使用记录。
6. DirectorPlan、WorkRevision只引用精确collection/child AssetRevision ID和revision_id，不依赖“当前最新资产”或Checkpoint可变内容。
7. 保存成果不代表知识事实、正式L资格、G0-G5 PASS、用户U1/U2确认、作品Revision或发布完成；各专业资格仍走独立流程。

## 五、不准入与限制

- 不新增`research_result`资产kind/表/Schema/Migration，不新建资产库；复用research_collection及既有typed assets。
- 不把research_brief输入当作研究结果；不把Checkpoint更新当作不可变成果版本。
- 不自动把research_leads/insights转成已证实事实、qualified_L_ref或可发布作品。
- 不覆盖旧AssetRevision；不让下游依赖“最新版本”而失去精确引用。
- 本批不运行测试、生产查询/写入、Gate、Runtime、Provider或部署；85 NOT_VERIFIED、G229 G_HOLD_RETAINED及其他HOLD/DEFER继续。

## 六、本批记录与下一项

- 本批只读准入核验；未修改源码、Migration、数据库、权限或成果资产。
- 准入状态：`ADMIT_B_LINE_RESEARCH_COLLECTION_RESULT_ARCHIVE_AND_STUDIO_ASSET_PROJECTION; REUSE_EXISTING_13_ASSET_KINDS; NO_NEW_SCHEMA; KEEP_E2E_NOT_VERIFIED; KEEP_85_NOT_VERIFIED; KEEP_G229_G_HOLD`。
- 计数：172/308。
- 下一项：`ADM-007｜作品版本比较`（唯一策略表原始顺序）。
- 报告路径：`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百五十二批1项施工准入核验报告_20261218_V0.1.md`。
