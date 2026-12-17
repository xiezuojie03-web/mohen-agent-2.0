# MAB第五步第一阶段步骤1.2｜第二批10项代码路径定位报告

- 日期：2026-12-17（UTC+8）
- 版本：V0.1
- 状态：BATCH_2_10_OF_121_PATHS_LOCATED_WITH_REMAINING_GAPS
- 唯一施工计划：PLAN V3.60 §4.2第一阶段步骤1.2
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 本批起始HEAD：`6d037375855205def9115d044404c5a1128cb7f2`
- 策略总表写入前Blob SHA：`e1dec364c5673de401ce261c341c05f5c5b99f8b`

## 1. 本批范围

按策略总表原行序完成第二批10项：HOM-009、HOM-012、HOM-015、EXP-016、EXP-017、EXP-019、EXP-022、EXP-030、EXP-009、EXP-011。累计20/121，剩余101项。第一批10项不重复读取或定位；本批40项无直接路径证据集合与81项模块级引用集合仍按能力ID去重。

## 2. 逐项直接路径证据

| 能力ID | 能力 | FE直接路径 | BE直接路径 | DATA/边界路径 |
|---|---|---|---|---|
| HOM-009 | 当下生活切入 | `HomeDiscoveryStage.tsx#L130-L184,L273-L277`；`home-perspectives.ts#L29-L96` | `home-feed.ts#L19-L44`；`retrieve.ts#L117-L138` | G5过滤的present_connections等来源已定位；Live逐卡消费集合仍未接入 |
| HOM-012 | WATCH观看入口 | `HomeDiscoveryStage.tsx#L103-L118` | `watch-entry.ts#L66-L76`；`WatchGallery.tsx#L156-L184`；`api/works/published/route.ts#L7-L9` | `watch-demo-links.ts#L1-L8,L23-L66,L71-L73`明确为Demo映射、Live不生效 |
| HOM-015 | HOME与WATCH情境交接 | `HomeDiscoveryStage.tsx#L103-L118,L130-L184` | `watch-entry.ts#L1-L5,L66-L76`；`WatchGallery.tsx#L156-L184` | HOME subject映射仍是Demo关系；WATCH端精确修订重验已定位 |
| EXP-016 | 叙事面板状态控制 | `ExplorePresentation.tsx#L36-L76,L96-L124`；`ExploreWorkbench.tsx#L88-L95,L612-L642` | Live分支仅传本地状态，未定位面板状态API：`ExploreWorkbench.tsx#L629-L639` | `explore_sessions.sql#L3-L9`及`explore_session_manage.sql#L1-L5`仅定义会话元信息/标题/归档 |
| EXP-017 | 双组件独立布局 | `ExplorePresentation.tsx#L36-L76,L96-L124`；`ExploreWorkbench.tsx#L88-L95,L641-L642` | 未定位布局偏好保存/恢复服务；Live只读边界见`ExploreWorkbench.tsx#L629-L639` | 两份会话迁移未定义dock/float/width/position字段 |
| EXP-019 | 用户布局偏好保持 | `ExplorePresentation.tsx#L36-L76,L96-L124`；`ExploreWorkbench.tsx#L603-L642` | 未定位布局偏好API；Live会话/路径持久化未授权 | 会话迁移仅含intent、origin_snapshot、created_at、title、archived，无布局偏好字段 |
| EXP-022 | 分支探索 | `ExploreWorkbench.tsx#L518-L527,L768-L835`（分支控件）；Live分支`#L603-L639` | `exploration-model.ts#L1-L14,L75-L90,L129-L141`为内存状态模型，Live持久化未开放 | 会话迁移未定义branch/fork/transition/head历史表或字段 |
| EXP-030 | 关系不确定性表达 | `relation-edge-evidence.ts#L1-L17,L25-L50`；`ExploreSpatialPanel.tsx#L57-L90` | `api/explore/relations/[id]/route.ts#L8-L14`；`ExploreWorkbench.tsx#L635-L637` | 关系摘要当前为字符串；逐边证据字段要求见`relation-edge-evidence.ts#L8-L17` |
| EXP-009 | 时间线与年代表达 | `ProductionTimeline.tsx#L24-L31,L46-L80`；通用Live`ExploreWorkbench.tsx#L727-L750` | `api/explore/spatial/route.ts#L26-L50`；`spatial/compare/route.ts#L8-L22` | map_timeline_projections路径已定位；通用Live只呈现空间证据面板，未消费timeline |
| EXP-011 | 对照与比较 | `ExploreSurface.tsx#L199-L253`；`ExploreWorkbench.tsx#L603-L642,L768-L835` | `spatial/compare/route.ts#L8-L22`仅返回现有timeline/coverage，非通用跨对象比较服务 | 未定位Live比较任务/对象集合/维度/结果统一持久化记录 |

## 3. 本批源码Blob核验

- `apps/web/app/components/HomeDiscoveryStage.tsx` — `76833f4e1f0047ea182af0cc3b24fb3372cfef12`
- `apps/web/lib/home-perspectives.ts` — `bff8fa825fbbeeabce3ab91c5aa548aa694cdee4`
- `apps/web/app/actions/home-feed.ts` — `8530ecca4e37a4ca5c92b4a720326f0cd592b9cb`
- `apps/web/lib/mohen-agent/retrieve.ts` — `79ba042c6966a2e49d0f2f250c7b4d3fb9e8c8b9`
- `apps/web/app/lib/watch/watch-demo-links.ts` — `cd6a1a8e9498992d4b2962c041449ebd47672ebf`
- `apps/web/lib/watch-entry.ts` — `25053cf98c53058c846d857c291f152d3f13c5a7`
- `apps/web/app/watch/WatchGallery.tsx` — `51ba93eb8ba40059a040885e0b1949223c2c60a9`
- `apps/web/app/api/works/published/route.ts` — `4c5414668941eb72b46f055442211ff4c46e1908`
- `apps/web/app/explore/ExplorePresentation.tsx` — `5dc40dfcc6592f93a6bce062365be307aa9a81f7`
- `apps/web/app/explore/ExploreWorkbench.tsx` — `d03155de1620c57046b149f6f838a516daabc015`
- `apps/web/app/explore/ExploreSurface.tsx` — `73ee1fa1b7b62ac35445ffc4e1c9abd9b5906f62`
- `apps/web/app/explore/ExploreSpatialPanel.tsx` — `50b5ff8e79a948e87df7735fb3931af10a8293c3`
- `apps/web/lib/exploration-model.ts` — `d3c00e405cb34fd1f2bf9b3c89eac5713c9b2ffe`
- `apps/web/lib/relation-edge-evidence.ts` — `7ddb9164301ff8e2d09d37541d36c6bd51cd7620`
- `apps/web/app/api/explore/relations/[id]/route.ts` — `21db75c8aa492735b655703634525693939e8cca`
- `apps/web/app/api/explore/spatial/route.ts` — `19124b16f255e4f94f9e213fd6173afc74f8c378`
- `apps/web/app/api/explore/spatial/compare/route.ts` — `bb5802694c04d57f1051b5d7f6477749ccde34f5`
- `apps/web/app/experience/jinze-water-net/surfaces/ProductionTimeline.tsx` — `fc2a14a568a8868992f24a14835ffc81a667a796`
- `supabase/migrations/202610281000_explore_sessions.sql` — `b7bfe557f9a9fb7b8e62d8cf9d85bd1adc1bad7a`
- `supabase/migrations/202610291500_explore_session_manage.sql` — `e0c1ef5c658f9a8f40c82b7e872c004edbb3a98f`

## 4. 定位结论与保留缺口

1. **10/10项均已定位到直接仓库路径。** 策略总表对应10行的`code_path_locator_status`更新为`REPO_PATH_LOCATED`，FE/BE/DATA证据字段及来源谱系增加本报告指针。
2. HOM-009已定位G5合格读模型与当下联系素材读取路径，但HOME Live逐卡集合未接入；不能以主题文案或Demo卡片证明真实内容覆盖。
3. HOM-012/HOM-015的HOME→WATCH作品关系映射明确位于Demo关系表，文件明确声明Live不生效；WATCH端精确work/revision目录重验已定位，但不等于HOME Live入口已接通。
4. EXP-016/017/019已定位叙事/证据抽屉的独立本地状态和Live组件入口；未发现持久化布局偏好服务或对应数据字段。双组件独立开合不等于独立停靠/悬浮/拖拽布局。
5. EXP-022的分支模型和分支控件代码存在，但Live分支明确不持久化探索路径；该模型说明Live持久化未开放，不能把Demo/内存状态当作Live能力。
6. EXP-030关系边纯函数把字符串边统一标记为`UNVERIFIED_STRING_EDGE`；关系详情API当前以423失败关闭，不能把关系摘要当作已验证关系。
7. EXP-009时间投影API及专用ProductionTimeline组件已定位；通用EXP Live当前读取空间主张面板而未呈现时间线。EXP-011对象并置组件和时间比较接口均已定位，但通用Live跨对象比较链未形成。
8. 以上均为路径定位结论，不升级实现、E2E、生产证据或专业Gate状态；原有HOLD/NOT_VERIFIED/G-HOLD保持不变。

## 5. 执行边界

- 仅读取当前main相关组件、调用链、API、Repository/模型及必要迁移。
- 未修改应用代码、API、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据或部署。
- 未执行功能测试、生产验证或资格签发。
- 下一批继续按策略总表原行序，最多10项；B3 V1.42保持冻结。
