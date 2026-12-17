# MAB第五步第一阶段步骤1.2｜第三批10项代码路径定位报告

- 日期：2026-12-17（UTC+8）
- 版本：V0.1
- 状态：BATCH_3_10_OF_121_PATHS_LOCATED_WITH_REMAINING_GAPS
- 唯一施工计划：PLAN V3.60 §4.2第一阶段步骤1.2
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 本批起始HEAD：`8973942af509e047e3a7e4f75bf7fc7c945b0ef0`
- 策略总表写入前Blob SHA：`2206913fdd26778294d5d54bfc0bed3418bc21ce`

## 1. 本批范围

按策略总表原行序完成第三批10项：EXP-013、WAT-012、WAT-018、WAT-014、PER-004、PER-005、PER-006、PER-009、PER-012、PER-013。累计30/121，剩余91项。前两批20项不重复定位。

## 2. 逐项直接路径证据

| 能力ID | 能力 | FE直接路径 | BE直接路径 | DATA/边界路径 |
|---|---|---|---|---|
| EXP-013 | 发现与解释呈现 | `ProductionDiscovery.tsx#L14-L50`；通用Live `ExploreWorkbench.tsx#L667-L710` | `retrieve.ts#L117-L138`；通用Live未消费ProductionDiscovery | story_seeds/openQuestions/present_connections有读取路径；无通用Live发现解释聚合 |
| WAT-012 | 作品与EXP连接 | `WatchGallery.tsx#L470-L487` | Watch adapter `WatchGallery.tsx#L108-L145`；Explore sessions POST `#L8-L35`及return `#L8-L34` | explore_sessions存origin_snapshot；Watch→EXP交接状态未形成 |
| WAT-018 | 进入Personal Space | `WatchGallery.tsx#L489-L497`；全局入口`GlobalNav.tsx#L441-L451` | `personal/collections/route.ts#L10-L20`；collection items `#L26-L51`；无Watch专用上下文交接 | `personal-objects-repository.mjs#L1-L11,L55-L72`；`personal_03_personal_objects.sql#L1-L8,L128-L140`（仅本地隔离环境，生产须专项授权） |
| WAT-014 | 收藏作品 | `WatchGallery.tsx#L489-L497`（Watch收藏入口禁用） | `api/personal/saves/route.ts#L14-L53`；`saves/[saveId]/route.ts#L14-L61`；`personal-objects-repository.mjs#L55-L58,L113-L126` | `personal_03_personal_objects.sql#L101-L128`（personal_saves/唯一关系键；生产应用需专项授权） |
| PER-004 | 兴趣脉络 | `LiveRegionPanels.tsx#L43-L105`；`personal-space.ts#L70-L76,L117-L125` | `personal-space.ts#L70-L76`明确未接；通用tags/assignments API `#L10-L20`/`#L11-L38` | 通用标签对象存在，未定位正式兴趣关系/证据生命周期模型 |
| PER-005 | 兴趣主题整理 | `LiveRegionPanels.tsx#L43-L105` | `tags/route.ts#L10-L42`；`tag-assignments/route.ts#L11-L38`仅允许SAVE/COLLECTION/ACTION_NOTE | 通用PersonalTag不等于兴趣主题实体/关系模型 |
| PER-006 | 候选兴趣联系 | `LiveRegionPanels.tsx#L71-L83`明确候选未接入 | `personal-space.ts#L70-L76`；未定位候选兴趣服务 | 未定位CandidateInterest及来源证据/置信边界/确认状态数据对象 |
| PER-009 | 恢复EXP体验 | `LiveRegionPanels.tsx#L108-L145`明确HOLD | `api/explore/sessions/[id]/route.ts#L11-L30`；`sessions/[id]/return/route.ts#L8-L34`；未定位Personal会话列表/恢复编排API | explore_sessions有origin_snapshot等元数据；无PersonalResumeCheckpoint聚合对象 |
| PER-012 | 我的旅程 | `LiveRegionPanels.tsx#L147-L172`明确HOLD | `personal-space.ts#L84-L87,L130-L132`明确未接；未定位旅程API | 未定位PersonalJourney/Stage/Checkpoint生产对象 |
| PER-013 | 旅程阶段与Checkpoint | `LiveRegionPanels.tsx#L147-L172` | `personal-space.ts#L84-L87,L130-L132`；未定位阶段/Checkpoint服务 | 未定位旅程阶段、Checkpoint、回顾卡片生产表/字段/事件 |

## 3. 本批源码Blob核验

- `apps/web/app/experience/jinze-water-net/surfaces/ProductionDiscovery.tsx` — `95bffe13f5c1e56a154012f013e9da7616f9449c`
- `apps/web/app/explore/ExploreWorkbench.tsx` — `d03155de1620c57046b149f6f838a516daabc015`
- `apps/web/lib/mohen-agent/retrieve.ts` — `79ba042c6966a2e49d0f2f250c7b4d3fb9e8c8b9`
- `apps/web/app/watch/WatchGallery.tsx` — `51ba93eb8ba40059a040885e0b1949223c2c60a9`
- `apps/web/app/api/explore/sessions/route.ts` — `ab46bbd67dcfcf750a37abbbdba7eb7e8b89e89a`
- `apps/web/app/api/explore/sessions/[id]/route.ts` — `fbf79069fea09b8675d87985e451256dc0238b4c`
- `apps/web/app/api/explore/sessions/[id]/return/route.ts` — `825ddb37c4eb4e0a62a93285ac70dd96973e36eb`
- `apps/web/app/lib/watch/watch-demo-links.ts` — `cd6a1a8e9498992d4b2962c041449ebd47672ebf`
- `apps/web/lib/watch-entry.ts` — `25053cf98c53058c846d857c291f152d3f13c5a7`
- `apps/web/app/components/GlobalNav.tsx` — `445599b78908d0cf774965cbf38b7e2e8548e3f5`
- `apps/web/app/personal/components/LiveRegionPanels.tsx` — `7fea4790cae1d43b03c117cc7186879fe2fe7328`
- `apps/web/lib/personal-space.ts` — `644e69a3ec579e47c6456db2db24d00a51e37561`
- `apps/web/app/api/personal/collections/route.ts` — `37f7274302e9ba7ae0d6efab270fbc81c69e529a`
- `apps/web/app/api/personal/collections/[collectionId]/items/route.ts` — `207e7e984fbcd3879349e36fc0e5b4203459d199`
- `apps/web/app/api/personal/saves/route.ts` — `4ef4208d9227bad5106061dbf11199247a14a8c0`
- `apps/web/app/api/personal/saves/[saveId]/route.ts` — `fa914fb6df2094c88a2855ab2291fbe58a142619`
- `packages/data-access/src/personal-objects-repository.mjs` — `ec51fbb6d084a3d3e49928978c55ec4bf94a8121`
- `apps/web/app/api/personal/tags/route.ts` — `6ecf268f499903db8ac39e8de1c517543a66122a`
- `apps/web/app/api/personal/tag-assignments/route.ts` — `4dc5c75ca9a3ea3f282406e9cae361a0abb75024`
- `supabase/migrations/20261208122000_personal_03_personal_objects.sql` — `726f47421163edf363959e5bc9df0ef78dc84fbc`

## 4. 定位结论与保留缺口

1. **10/10项均已定位直接仓库路径。** 策略总表对应10行更新为`REPO_PATH_LOCATED`，并在FE/BE/DATA证据字段及来源谱系中增加本报告指针。
2. EXP-013的ProductionDiscovery是专用体验Surface；通用EXP Live目前呈现检索材料列表和空间证据面板，未消费该发现Surface。路径存在不代表通用Live发现工作台已完成。
3. WAT-012的Watch侧相关探索入口明确disabled；Explore Session创建/返回API存在，但Watch adapter不提供可用动作，未形成Watch→EXP交接。
4. WAT-018的Watch收藏/札记/继续体验入口明确disabled。全局Personal Space导航入口存在，但没有带当前作品/章节TypedRef的Watch专用上下文交接。
5. WAT-014后端PersonalSave及收藏API路径存在，但Watch UI仍禁用；personal_03迁移文件注明仅本地隔离环境，生产应用须另行专业授权，不据代码路径推定生产数据表已应用。
6. PER-004/005/006：Live兴趣脉络明确HOLD；通用Tag/TagAssignment API存在，但target_type仅允许SAVE/COLLECTION/ACTION_NOTE，不能等同兴趣主题/关系/候选服务。
7. PER-009：Explore Session按ID读取和来源返回API存在，但没有Personal Space可恢复会话列表/Checkpoint聚合与恢复编排；LiveResumePanel仍HOLD。
8. PER-012/013：LiveJourneyPanel与personal-space状态明确未接入，未定位个人旅程及阶段/Checkpoint生产对象。
9. 所有HOLD/DEFER/NOT_VERIFIED/专业Gate保持原状；本批不把“找到相邻底层API”误记为目标能力完成。

## 5. 执行边界

- 仅读取当前main相关组件、API、Repository、模型及迁移片段。
- 未修改应用代码、API、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据或部署。
- 未执行功能测试或生产验证；路径定位不代表能力PASS。
- 下一批继续按策略总表原行序，最多10项。
