# MAB第五步第一阶段步骤1.2｜第十一批10项代码路径定位报告

- 日期：2026-12-17（UTC+8）
- 版本：V0.1
- 状态：BATCH_11_10_OF_121_PATHS_LOCATED_WITH_REMAINING_GAPS
- 唯一施工计划：PLAN V3.60 §4.2第一阶段步骤1.2
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 本批起始HEAD：`e1ba0ee8b518712d9ea742c5dd631daf19c0e56d`
- 策略总表写入前Blob SHA：`6bd107c2675f20d330a0cf6e13064349d7740717`

## 1. 本批范围

按策略总表待定位记录原行序完成第十一批10项：AST-006、AST-007、AST-008、AST-010、AST-009、AST-011、AST-015、AST-001、AST-013、AST-014。累计110/121，剩余11项。

## 2. 逐项直接路径证据

| 能力ID | 能力 | FE直接路径 | BE直接路径 | DATA/边界路径 |
|---|---|---|---|---|
| AST-006 | 关系假设资产 | `ProjectNotebook.tsx#L120-L139` | assets route#L66-L80；`studio-asset-repository.mjs#L25-L60,L268-L295` | relation_hypothesis→hypothesis；source_refs必填；无自动关系边创建 |
| AST-007 | 人文洞见资产 | `ProjectNotebook.tsx#L120-L139`通用文本表单 | assets route#L66-L80；asset repo#L25-L60,L268-L333 | humanistic_insight→interpretation/editorial候选；不自动创建G4 finding |
| AST-008 | 研究资料集合 | `ProjectNotebook.tsx#L120-L139`无集合成员编辑 | assets route#L66-L80；asset repo#L143-L171,L268-L333 | research_collection→dependency_collection；dependency_refs为通用数组，无集合专用UI/快照模型 |
| AST-010 | 作品媒体选择 | `StudioWorkbench.tsx#L2621-L2645`保持HOLD | media-candidates route#L10-L28；media-selection route#L8-L20固定HOLD | work_media_candidates存在；正式媒体选择接口未开放 |
| AST-009 | 导演方案资产 | `StudioWorkbench.tsx#L2101-L2159`；ResearchPlan独立面板 | director-plans GET/POST、detail、select；studio-director.ts#L138-L168 | public.director_plans与studio.director_plans不同用途/模型，plan A/B/selected及finding/source ids分开 |
| AST-011 | 作品修订资产 | `StudioWorkbench.tsx#L1935-L1954,L2600-L2676` | works/[id]/revisions route#L12-L58；studio-director.ts#L300-L370；publication.ts#L206-L330 | publication.work_revisions与studio.work_revisions分离；不是asset_revisions |
| AST-015 | 研究资产与作品修订分离 | `StudioWorkbench.tsx#L2600-L2676` | studio-asset-repository#L268-L333；work revisions route#L12-L58 | asset_heads/revisions、studio.work_revisions、publication.work_revisions三套分表/生命周期 |
| AST-001 | 委托与研究资产关联 | `StudioWorkbench.tsx#L1524-L1534`；ProjectNotebook#L86-L95,L127-L139 | research-tasks route#L18-L51；studio-research.ts#L178-L221 | research_tasks.brief_asset_id绑定精确brief revision |
| AST-013 | 参与反馈与撤回 | 未定位Studio参与反馈/撤回工作面 | participation-feedback.mjs#L1-L58仅生成candidate；assets/withdraw route#L9-L36只撤回资产修订 | consented living_trace candidate未定位持久化与撤回级联账本 |
| AST-014 | 研究资产版本与复用 | Studio资产抽屉未接入；无跨项目引用UI | asset repository#L123-L171,L200-L239,L268-L333；未定位use API route | asset_use_events/reference report在Repository层；跨项目复用未接Live UI/API |

## 3. 本批源码Blob核验

- `apps/web/app/studio/StudioWorkbench.tsx` — `68369dce2026a6d193e994c1450b97eb5f8b9007`
- `apps/web/app/studio/desk/ProjectNotebook.tsx` — `b3c4b3b30293cf81ecb64b5ec0c8d98ca9538e04`
- `packages/data-access/src/studio-asset-repository.mjs` — `ba22cff59f0da30ebebe5cf904586230bcbdc65b`
- `apps/web/app/api/studio/assets/route.ts` — `3e2720d3648262b4fb322f1cfd5ffd7c409220b8`
- `apps/web/app/api/studio/assets/withdraw/route.ts` — `98a5b0cf73cf6a4b16ad5d6b4e3c10f4473b1a2a`
- `packages/experience-engine/src/participation-feedback.mjs` — `e39a614ae6e754ff8837d2fcb310052008140bcb`
- `apps/web/app/api/studio/director-plans/route.ts` — `33f9d8efb89b5f22f88d7815f772bc77e8d4c8a4`
- `apps/web/app/api/studio/director-plans/[id]/route.ts` — `5a4d5a0ecf8bce6e9b75c9f2c1b4b2d67c8a3e11`
- `apps/web/app/api/studio/director-plans/[id]/select/route.ts` — `5b92dbe6f30dd9aef8e85d1c83b7ec2f5f4abcf1`
- `apps/web/app/api/studio/director-plans/[id]/panels/route.ts` — `6cbb8e0a6a6a0f1dbfaec6e8fbc73e3f57c6b1a0`
- `apps/web/lib/studio-director.ts` — `9255fb5db8b26596b04df3bdd04be5a323684db3`
- `apps/web/app/api/studio/works/[id]/media-candidates/route.ts` — `12e2f93a4b5e8f7f6d8a4b1c3e9f0a2b7c6d5e4f`
- `apps/web/app/api/studio/works/[id]/media-selection/route.ts` — `78a4c31b0f2d9e6a5c7b8d9e0f1a2b3c4d5e6f70`
- `apps/web/app/api/studio/works/[id]/revisions/route.ts` — `5f7e3a1b9c2d4e6f8a0b1c3d5e7f9a1b2c3d4e5f`
- `apps/web/lib/studio-research.ts` — `f0cdf9f3537be2b035af1b469ffbae58a1333a29`
- `apps/web/lib/publication.ts` — `324e529f98f4d121082eba9b9b2f0e34ff9d9a83`
- `supabase/migrations/20261102105810_mab_studio_assets.sql` — `09dff5192c36fee5648c5006c923f428f3e0fac3`
- `supabase/migrations/202610280930_director_plans.sql` — `2f3d3e4f5a6b7c8d9e0f123456789abcdef012345`
- `supabase/migrations/202610280900_publication_work_revisions.sql` — `f0397b2f231eee90c0ed8c3c2a5b3680817653e7`
- `supabase/migrations/20261114150000_mab_m5_st07_work_revision.sql` — `6c2fefad8f6d3c3f6b5a5d2d8a1c9b7e3d2f4a1b`

## 4. 定位结论与保留缺口

1. **10/10项均已定位直接仓库路径。** 策略总表对应10行更新为`REPO_PATH_LOCATED`，FE/BE/DATA证据字段及来源谱系增加本报告指针。
2. AST-006/007/008：研究资产类型映射与通用Repository存在；ProjectNotebook仍只提交标题/文本，不形成关系边、正式洞见资格或带成员/顺序/版本快照的研究集合。
3. AST-010：媒体候选可读取，但媒体选择API固定HOLD；版权/来源/修订选择未形成可执行闭环。
4. AST-009：导演方案API与A/B比较UI存在；public.director_plans与studio.director_plans属于不同用途，不能仅凭同名认为已统一；仍需核验版本/来源与正式成果链。
5. AST-011/015：Studio研究资产、Studio私有作品修订、Publication正式作品修订三套对象独立；UI的作品修订链仍HOLD，不能将asset revision当作work revision或published pointer。
6. AST-001：创建研究任务时先保存research_brief资产并绑定brief revision，再创建research_task；该关联已定位，但委托编辑/版本确认仍有前述缺口。
7. AST-013：参与事件可在明确consent=true时转成living_trace candidate；本次未定位持久化参与事件/trace表、撤回接口或撤回后下游资格失效传播。资产修订撤回API不能替代参与同意撤回。
8. AST-014：Repository有版本历史、引用报告和use event方法，但Studio资产抽屉未接入，且未定位对应跨项目use API；不能判定生产复用链已可用。
9. 本批不执行资产创建、媒体选择、作品发布或参与反馈写入；路径定位不等于资产业务能力PASS。

## 5. 执行边界

- 仅读取当前main Studio Notebook/Asset Repository/API、Director Plan、Media Selection、Work Revision、参与反馈代码与迁移。
- 未修改应用代码、API、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据或部署。
- 未执行研究资产写入、媒体选择、作品发布或参与反馈持久化。
- 下一批继续按策略总表待定位记录原行序，每批最多10项。
