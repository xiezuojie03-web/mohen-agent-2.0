# MAB第五步第一阶段步骤1.2｜第五批10项代码路径定位报告

- 日期：2026-12-17（UTC+8）
- 版本：V0.1
- 状态：BATCH_5_10_OF_121_PATHS_LOCATED_WITH_REMAINING_GAPS
- 唯一施工计划：PLAN V3.60 §4.2第一阶段步骤1.2
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 本批起始HEAD：`d793832d35cc45679b7b161aff0311a50fb3c77d`
- 策略总表写入前Blob SHA：`b6b1855493bdb2f4892830e364069b40b56eac0d`

## 1. 本批范围

按策略总表仍待定位记录原行序完成第五批10项：EXP-021、EXP-032、EXP-031、EXP-006、EXP-027、DLG-008、DLG-009、PER-007、PER-014、PER-015。累计50/121，剩余71项。

## 2. 逐项直接路径证据

| 能力ID | 能力 | FE直接路径 | BE直接路径 | DATA/边界路径 |
|---|---|---|---|---|
| EXP-021 | 返回起点与上一步 | `ExploreWorkbench.tsx#L601-L640`（Live只返回来处）；`#L768-L830`（Demo路径控件） | `sessions/[id]/return/route.ts#L8-L34` | 仅origin_snapshot；无Live路径栈/分支游标历史 |
| EXP-032 | EXP会话恢复 | `ExploreWorkbench.tsx#L629-L639`（Live未接会话恢复） | `sessions/route.ts#L8-L35`仅POST；`sessions/[id]/route.ts#L11-L84`按ID GET/PATCH；return#L8-L34；query#L8-L23 | explore_sessions只存会话元数据，不含完整路径/焦点/证据/布局恢复状态 |
| EXP-031 | 资料或资格失效降级 | `ExploreWorkbench.tsx#L601-L639,L727-L750`；`ExploreSpatialPanel.tsx#L26-L90` | search#L8-L18；spatial#L13-L56；实体/事件/关系详情各#L7-L13返回423 | G5资格/历史空间证据路径已定位；无Session级失效对象状态和恢复记录 |
| EXP-006 | 时空连续表达 | `ProductionTimeline.tsx#L24-L80`；通用Live仅空间面板`ExploreWorkbench.tsx#L727-L750` | spatial#L13-L51；spatial/compare#L8-L22 | read_model.map_timeline_projections；通用Live未整合时间线与空间主张 |
| EXP-027 | 跨面返回锚点 | `HomeDiscoveryStage.tsx#L85-L118`；`explore/page.tsx#L57-L113`；`watch-entry.ts#L66-L76` | ExplorePage安全解析HOME/WATCH来源；session return#L8-L34；Watch相关探索入口仍disabled | URL含HOME视角/card/phase与WATCH work/revision/chapter/return anchor；无Live完整状态快照 |
| DLG-008 | 失败回到责任阶段 | `StudioWorkbench.tsx#L774-L790,L1956-L1968` | resume route#L10-L56；`studio-research.ts#L583-L668`；D03/D04/D05独立resume authorizer | research_tasks checkpoint/events/receipts及D03-D05 resume grant journal |
| DLG-009 | 生产候选与正式成果分离 | `StudioWorkbench.tsx#L42-L44,L1280-L1340`；`AdminWorkbench.tsx#L892-L900,L1040-L1055` | `governance/gates/decisions/route.ts#L8-L66`；`works/[id]/publish/route.ts#L11-L16`；`publication.ts#L206-L330` | gate_candidates/gate_audits/qualification_current与published_pointers分离，见K3迁移#L1-L60及publication.ts#L327-L330 |
| PER-007 | 确认加入兴趣 | `LiveRegionPanels.tsx#L71-L83`（候选未接入）；`demo-personal-repository.ts#L34-L42`（Demo确认/拒绝） | 未定位CandidateInterest确认/拒绝生产API；personal-space.ts#L70-L76标明未接 | 未定位候选转正式兴趣的生产数据结构 |
| PER-014 | 旅程分叉 | `LiveRegionPanels.tsx#L147-L172`（Live HOLD）；`JourneyPanel.tsx#L7-L82`（Demo无分叉操作） | 未定位PersonalJourney fork/branch API | Demo repository仅sessionStorage；无生产parent/branch关系表 |
| PER-015 | 旅程暂停与恢复 | `LiveRegionPanels.tsx#L147-L172`；`JourneyPanel.tsx#L45-L82`（Demo暂停/恢复/归档/重开） | 未定位PersonalJourney状态迁移API | `demo-personal-repository.ts#L1-L23,L59-L67`仅sessionStorage |

## 3. 本批源码Blob核验

- `apps/web/app/explore/ExploreWorkbench.tsx` — `d03155de1620c57046b149f6f838a516daabc015`
- `apps/web/app/api/explore/sessions/route.ts` — `ab46bbd67dcfcf750a37abbbdba7eb7e8b89e89a`
- `apps/web/app/api/explore/sessions/[id]/route.ts` — `fbf79069fea09b8675d87985e451256dc0238b4c`
- `apps/web/app/api/explore/sessions/[id]/return/route.ts` — `825ddb37c4eb4e0a62a93285ac70dd96973e36eb`
- `apps/web/app/api/explore/sessions/[id]/query/route.ts` — `37b88bfd99fb4034b1d21d6234920f1adc7081e6`
- `apps/web/app/api/explore/search/route.ts` — `48658cd3c570b4b04570be3bbe84d602e04dec0b`
- `apps/web/app/api/explore/spatial/route.ts` — `19124b16f255e4f94f9e213fd6173afc74f8c378`
- `apps/web/app/api/explore/spatial/compare/route.ts` — `bb5802694c04d57f1051b5d7f6477749ccde34f5`
- `apps/web/app/explore/ExploreSpatialPanel.tsx` — `50b5ff8e79a948e87df7735fb3931af10a8293c3`
- `apps/web/app/components/HomeDiscoveryStage.tsx` — `76833f4e1f0047ea182af0cc3b24fb3372cfef12`
- `apps/web/app/explore/page.tsx` — `72d3d87e035b855e830bf8d76d62bc1eb4611af4`
- `apps/web/lib/watch-entry.ts` — `25053cf98c53058c846d857c291f152d3f13c5a7`
- `apps/web/app/watch/WatchGallery.tsx` — `51ba93eb8ba40059a040885e0b1949223c2c60a9`
- `apps/web/app/experience/jinze-water-net/surfaces/ProductionTimeline.tsx` — `fc2a14a568a8868992f24a14835ffc81a667a796`
- `apps/web/app/studio/StudioWorkbench.tsx` — `68369dce2026a6d193e994c1450b97eb5f8b9007`
- `apps/web/app/api/studio/research-tasks/[id]/resume/route.ts` — `888a91a9211c00ef780db2b4dc89206d20c937a9`
- `apps/web/lib/studio-research.ts` — `f0cdf9f3537be2b035af1b469ffbae58a1333a29`
- `pipelines/data-production/orchestrator/d03-resume-authorizer.mjs` — `c9981703fc67edcae0db154939b285f701446d0a`
- `pipelines/data-production/orchestrator/d04-resume-authorizer.mjs` — `3007f92716271188f977cbc9303d93182f801a77`
- `pipelines/data-production/orchestrator/d05-resume-authorizer.mjs` — `2f012abab9594e1827782fd297ec3b82c3cacdd4`
- `apps/web/app/personal/components/LiveRegionPanels.tsx` — `7fea4790cae1d43b03c117cc7186879fe2fe7328`
- `apps/web/app/personal/components/JourneyPanel.tsx` — `e2645d9b679f26a637e4e07167140aa11c19afe3`
- `apps/web/app/lib/personal/demo-personal-repository.ts` — `5595e370285b3f174dc669b400e2519b99f396ec`
- `apps/web/lib/personal-space.ts` — `644e69a3ec579e47c6456db2db24d00a51e37561`
- `apps/web/app/api/governance/gates/decisions/route.ts` — `9a62d5dbb80a61467c3ce78c791025b41481ab3d`
- `apps/web/app/api/works/[id]/publish/route.ts` — `c353bd1f2a9a5c37033633e093249db9ecdd2dba`
- `apps/web/lib/publication.ts` — `324e529f98f4d121082eba9b9b2f0e34ff9d9a83`
- `apps/web/app/admin/AdminWorkbench.tsx` — `ec6ff6b5bdac92bdab8c5a3023021f30188b2586`
- `supabase/migrations/202610310910_k3_gate_candidates.sql` — `1ecc7f10085b42755e1cbb8c369810d5d338ab8f`

## 4. 定位结论与保留缺口

1. **10/10项均已定位到直接代码路径。** 策略总表对应10行更新为`REPO_PATH_LOCATED`，FE/BE/DATA证据字段及来源谱系增加本报告指针。
2. EXP-021/032：Demo有路径回退控件；Live明确不持久化路径。Session创建、按ID读取/归档、query/return API存在，但`GET /api/explore/sessions`列表路由未见；不能把按ID读取误作会话列表或完整恢复。
3. EXP-031：检索与空间面板区分错误/无主张/未验证；实体/事件/关系详情API失败关闭423。尚未定位结果级失效事件、受影响对象状态快照及保留其他合法结果的统一降级服务。
4. EXP-006：空间API确实返回timeline投影数据，专用ProductionTimeline组件存在；通用EXP Live只呈现ExploreSpatialPanel，不等于时空连续舞台已接入。
5. EXP-027：HOME参数与WATCH安全返回锚点解析路径存在，但HOME传入对象仍标记DEMO，WATCH→EXP“相关探索”入口disabled；URL契约存在不等于跨面生产交接可用。
6. DLG-008：Studio研究任务与D01-D05续跑路径存在，研究任务checkpoint和阶段独立resume authorizer可定位；续跑仍受预算/前置资格/独立授权限制，不能把“有resume接口”解释为任意失败均可恢复。
7. DLG-009：候选Gate、独立Gate审计/当前资格、作品Reviewer决策、Operator正式发布及published pointer分层存在；候选不等于正式成果，发布仍要求当前独立G5与精确修订。
8. PER-007/014/015：Live兴趣候选与旅程功能保持HOLD；Demo确认兴趣和旅程状态修改仅写sessionStorage，未定位生产兴趣确认或个人旅程分叉/暂停恢复服务。
9. 所有既有HOLD/DEFER/NOT_VERIFIED/专业Gate状态保持不变；本批只证明代码路径可定位。

## 5. 执行边界

- 仅读取当前main相关组件、页面、API、Repository、模型、迁移及独立Stage resume authorizer。
- 未修改应用代码、API、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据或部署。
- 未执行功能测试、生产验证或资格签发。
- 下一批继续按策略总表待定位记录原行序，每批最多10项。
