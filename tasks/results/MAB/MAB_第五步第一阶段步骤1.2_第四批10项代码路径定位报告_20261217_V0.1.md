# MAB第五步第一阶段步骤1.2｜第四批10项代码路径定位报告

- 日期：2026-12-17（UTC+8）
- 版本：V0.1
- 状态：BATCH_4_10_OF_121_PATHS_LOCATED_WITH_REMAINING_GAPS
- 唯一施工计划：PLAN V3.60 §4.2第一阶段步骤1.2
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 本批起始HEAD：`7fb418593e8ef8f0172bc84c1e673814337f72ea`
- 策略总表写入前Blob SHA：`8ce29fb057c0cd76426e998b08c2a87401131411`

## 1. 本批范围

按策略总表中仍待定位的记录原行序完成第四批10项：GL-017、GL-011、HOM-011、HOM-016、HOM-010、HOM-013、EXP-001、EXP-002、EXP-004、EXP-020。累计40/121，剩余81项。前三批30项不重复定位。

## 2. 逐项直接路径证据

| 能力ID | 能力 | FE直接路径 | BE直接路径 | DATA/边界路径 |
|---|---|---|---|---|
| GL-017 | 统一消息与操作反馈 | `MohenHost.tsx#L30-L42,L90-L100,L207-L237`；`GlobalNav.tsx#L43-L53,L159-L175` | `host-context.tsx#L38-L41,L98-L134`（Live messages/receipt恒为null） | 各域通知/回执分别存在；未定位统一跨域反馈事件模型 |
| GL-011 | 注册与登录入口 | `login/page.tsx#L13-L89`；`register/page.tsx#L17-L105` | `api/auth/login/route.ts#L14-L51`；`api/auth/register/route.ts#L25-L116` | `public.users`写入/角色分配见register route#L95-L110；未读取部署配置 |
| HOM-011 | EXP探索入口 | `HomeDiscoveryStage.tsx#L85-L100,L130-L144`；`explore/page.tsx#L6-L10,L63-L113` | `ExploreWorkbench.tsx#L134-L150,L601-L639`；`api/explore/search#L8-L18`；`api/explore/spatial` | HOME交入对象在ExplorePage#L71-L78标记DEMO；实体/事件/关系详情API以423失败关闭 |
| HOM-016 | HOME内容稀疏状态 | `HomeDiscoveryStage.tsx#L130-L144,L530-L542,L594-L607` | `home-feed.ts#L19-L48` | G5摘要可判断READY/EMPTY/ERROR；Live卡片数组仍为空 |
| HOM-010 | 公开作品发现 | `GlobalNav.tsx#L159-L175`；`WatchGallery.tsx#L158-L188` | `api/search/route.ts#L8-L20`；`api/works/published/route.ts#L7-L10` | 复用listWatchEligible/发布指针；HOME未消费为Live卡片 |
| HOM-013 | Studio创作入口 | `GlobalNav.tsx#L9-L15`；`studio/page.tsx#L7-L23` | Studio页面服务端Session校验与登录跳转 | 入口按登录Session放行；未定位统一creator资格状态映射 |
| EXP-001 | 多入口自主探索 | `explore/page.tsx#L6-L10,L63-L113`；`ExploreWorkbench.tsx#L134-L150,L601-L639` | `api/explore/search#L8-L18`；entities/events/relations各route#L7-L13 | G5及explore_sessions存在；Live详情端点423、Live路径不持久化 |
| EXP-002 | 自然语言追问 | `ExploreWorkbench.tsx#L149-L210,L646-L665` | `api/explore/search#L8-L18`（Live调用）；`sessions/[id]/query/route.ts#L8-L23`（runResearch但Live未调用） | Live不保存连续追问/澄清历史 |
| EXP-004 | 墨痕叙事引导 | `ExploreWorkbench.tsx#L601-L639,L667-L710`；`ProductionDiscovery.tsx#L14-L50` | `sessions/[id]/query/route.ts#L8-L23` | G5故事种子/未决问题可读；Live未形成叙事节点与确认记录 |
| EXP-020 | 探索轨迹 | `ExploreWorkbench.tsx#L601-L639,L768-L840` | `exploration-model.ts#L75-L90,L107-L141`为内存模型；Session API只存元数据 | 未发现path_nodes/branch/transition/focus history持久化字段 |

## 3. 本批源码Blob核验

- `apps/web/app/components/MohenHost.tsx` — `dc02569d74e38bcf29cd48ebc1ba82385cd8d872`
- `apps/web/app/lib/mohen/host-context.tsx` — `725a7b80f755af1176f96c0351d80ec5cf2ccbeb`
- `apps/web/app/components/GlobalNav.tsx` — `445599b78908d0cf774965cbf38b7e2e8548e3f5`
- `apps/web/app/login/page.tsx` — `8b26f1058bb9116f471e3dcdacbfdebd2433078f`
- `apps/web/app/register/page.tsx` — `b01e7295323686645e8ae184ed2be491d9d209eb`
- `apps/web/app/api/auth/login/route.ts` — `26028d85a86c432146136206c6c378d3e6727c1c`
- `apps/web/app/api/auth/register/route.ts` — `db6357b20d3189bafbb3c9ed8915152c767f417c`
- `apps/web/app/components/HomeDiscoveryStage.tsx` — `76833f4e1f0047ea182af0cc3b24fb3372cfef12`
- `apps/web/app/actions/home-feed.ts` — `8530ecca4e37a4ca5c92b4a720326f0cd592b9cb`
- `apps/web/app/explore/page.tsx` — `72d3d87e035b855e830bf8d76d62bc1eb4611af4`
- `apps/web/app/explore/ExploreWorkbench.tsx` — `d03155de1620c57046b149f6f838a516daabc015`
- `apps/web/app/api/search/route.ts` — `889350f839b7a98a459ead813aeb2c7274087c63`
- `apps/web/app/api/works/published/route.ts` — `4c5414668941eb72b46f055442211ff4c46e1908`
- `apps/web/app/studio/page.tsx` — `2f6e4a0365518cb4661d5fb46aec7f83648f329b`
- `apps/web/app/api/explore/search/route.ts` — `48658cd3c570b4b04570be3bbe84d602e04dec0b`
- `apps/web/app/api/explore/sessions/[id]/query/route.ts` — `37b88bfd99fb4034b1d21d6234920f1adc7081e6`
- `apps/web/app/api/explore/entities/[id]/route.ts` — `bcea83ab7982ecc2f18c02aca6996db25424143a`
- `apps/web/app/api/explore/events/[id]/route.ts` — `bb0b00cd4b490bdfed13fa5caa117ebab953908d`
- `apps/web/app/api/explore/relations/[id]/route.ts` — `21db75c8aa492735b655703634525693939e8cca`
- `apps/web/app/experience/jinze-water-net/surfaces/ProductionDiscovery.tsx` — `95bffe13f5c1e56a154012f013e9da7616f9449c`
- `apps/web/lib/exploration-model.ts` — `d3c00e405cb34fd1f2bf9b3c89eac5713c9b2ffe`

## 4. 定位结论与保留缺口

1. **10/10项均已定位直接仓库路径。** 策略总表对应10行更新为`REPO_PATH_LOCATED`，FE/BE/DATA证据字段和来源谱系增加本报告指针。
2. GL-017：Host Live明确不产生任务/事件/回执；消息和回执呈现属于Demo模拟路径，现有通知与业务回执分散，不等于统一全局消息编排。
3. GL-011：登录和注册UI/API均已定位；注册UI仅提交邮箱/用户名/密码，API另支持invite_code/owner_setup_token。部署注册模式未读取，不作生产配置判断。
4. HOM-011：HOME→EXP URL参数和EXP目标端解析路径存在，但HOME对象当前标记DEMO；Live多入口对象详情API对实体/事件/关系均423失败关闭。
5. HOM-016：HOME能读取G5摘要并区分READY/EMPTY/ERROR，空态如实说明；但Live逐卡数组未由摘要生成，不能把六专题视角和空态等同内容卡片能力。
6. HOM-010：全局搜索和公开作品目录API存在；搜索按标题包含完整查询过滤，HOME未消费公开目录生成Live发现卡片。
7. HOM-013：Studio入口有登录Session门禁，具体项目操作另按Owner/Grant控制；未定位独立creator资格/申请状态映射到入口的服务。
8. EXP-001/002/004/020：Live EXP实际调用只读search/spatial；自然语言session query/runResearch虽有API路径但未接入Live页面；Live明确不写会话/路径/焦点；对象详情端点423。Demo对象驱动、叙事与轨迹不能记为Live生产能力。
9. 所有路径定位均不解除HOLD、NOT_VERIFIED或生产证据状态，不签发PASS。

## 5. 执行边界

- 仅读取当前main相关组件、页面、API及模型。
- 未修改应用代码、API、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据或部署。
- 未执行功能测试或生产验证。
- 下一批继续按策略总表待定位记录原行序，每批最多10项。
