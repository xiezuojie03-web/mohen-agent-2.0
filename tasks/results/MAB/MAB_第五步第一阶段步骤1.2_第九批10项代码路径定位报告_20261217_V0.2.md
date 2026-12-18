# MAB第五步第一阶段步骤1.2｜第九批10项代码路径定位报告

- 日期：2026-12-17（UTC+8）
- 版本：V0.2
- 状态：BATCH_9_10_OF_121_PATHS_LOCATED_WITH_REMAINING_GAPS
- 唯一施工计划：PLAN V3.60 §4.2第一阶段步骤1.2
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 本批起始HEAD：`46c0dbfe62f8fd7b3dac2e1c6791a1051a5995ec`
- 策略总表写入前Blob SHA：`61d2f7fd72da7e949df547207d622d90c44270f6`

## V0.2修订说明

本版本仅纠正MOH-011、MOH-012、MOH-014三项能力名称与直接代码路径的对应关系；原V0.1保留为历史证据，其余七项、批次范围和90/121完成数不变。MOH-013不属于第九批10项范围，不新增到本报告。

## 1. 本批范围

按策略总表待定位记录原行序完成第九批10项：ADM-031、ADM-002、ADM-003、ADM-022、ADM-032、MOH-006、MOH-008、MOH-011、MOH-012、MOH-014。累计90/121，剩余31项。

## 2. 逐项直接路径证据

| 能力ID | 能力 | FE直接路径 | BE直接路径 | DATA/边界路径 |
|---|---|---|---|---|
| ADM-031 | Reviewer/Owner/Operator责任分离 | `AdminWorkbench.tsx#L1040-L1055,L1153-L1203`；`GovernanceLedger.tsx#L3-L6,L10-L30` | Reviewer decisions route#L8-L66；Operator publish route#L11-L16；Owner review source#L434-L442 | gate_audits/owner_reviews/published_pointers分离 |
| ADM-002 | 四类治理队列 | `AdminWorkbench.tsx#L1153-L1203` | `admin-governance-tasks.ts#L406-L480` | 四队列实时投影，不复制任务真源 |
| ADM-003 | 治理记录账本 | `GovernanceLedger.tsx#L3-L6,L70-L100`；`GovernanceRecordsIndex.tsx#L3-L6,L48-L64,L79-L100` | audits route#L8-L29；records route#L12-L47 | Gate审计/跨域审计/质检/迁移/动作账本分源只读 |
| ADM-022 | Owner责任队列 | `AdminWorkbench.tsx#L1153-L1203`；`GovernanceTaskActions.tsx#L34-L100,L103-L155` | `admin-governance-tasks.ts#L434-L442`；governance actions route#L40-L96 | owner_reviews与research_tasks为源对象；动作账本不自动改源状态 |
| ADM-032 | 风险阻断与治理 | `AdminWorkbench.tsx#L822-L849`只读风险项 | `admin-governance-tasks.ts#L444-L452`；overview route#L8-L15 | invalidation_events/FAILED production_runs；未处置不等于恢复 |
| MOH-006 | Live与Demo连接态 | `MohenHost.tsx#L207-L214`；`host-context.tsx#L277-L289` | host-context将LIVE置NOT_CONNECTED、DEMO置DEMO_ADAPTER | Live任务/回执/消息无生产连接；Demo独立存储 |
| MOH-008 | 六工作面适配器 | Home#L209-L270；EXP#L260-L326；Studio#L161-L201；Admin#L133-L160；Personal#L180-L195；Watch#L115-L145 | `adapter-contract.ts#L17-L33` | 六面getAllowedActions均空、subscribeTaskState均no-op；注册只声明上下文/动作边界 |
| MOH-011 | 建议与用户确认 | `MohenHost.tsx#L214-L237`仅Demo呈现建议/确认卡片；Live显示HOLD | `host-context.tsx#L341-L347`仅DEMO调用模拟确认；`DemoMohenAdapter.ts#L135-L165,L169-L189`生成Proposal并处理确认/拒绝 | `demo-session.ts#L91-L110`使用sessionStorage；DemoActor不映射真实用户，未写生产API/DB/Provider |
| MOH-012 | 受授权动作执行 | `MohenHost.tsx#L208-L210`Live明确HOLD；六Adapter的getAllowedActions均为空（HOME `components/HomeDiscoveryStage.tsx#L260-L268`；EXP `ExploreWorkbench.tsx#L313-L326`；Studio `StudioWorkbench.tsx#L199-L201`；Admin `AdminWorkbench.tsx#L158-L160`；Personal `PersonalSpaceWorkbench.tsx#L193-L195`；WATCH `WatchGallery.tsx#L135-L143`） | `host-context.tsx#L324-L347`的submitUserInput/confirmPendingAction仅DEMO；Studio专用生产POST Route `research-tasks/[id]/production/route.ts#L28-L116`及`studio-production.ts#L169-L182`有Owner/Project/原件/Gate边界，不是全局Host动作入口 | `studio-research.ts`持有ResearchTask/Event；`studio-delegation-repository.mjs#L45-L117`持久化Delegation/Receipt但不dispatch Provider；`production-registry.json#L6-L8`仅M5本地隔离激活，不授权生产部署 |
| MOH-014 | 上下文恢复 | `MohenHost.tsx#L270-L321`的交接/返回面板仅在Demo呈现；Live显示HOLD | `host-context.tsx#L349-L386`的requestHandoff仅DEMO；returnToOrigin仅读取returnAnchor.path并router.push | `demo-session.ts#L91-L110,L168-L190`从/写入当前Tab sessionStorage；`types.ts#L36-L67`定义ReturnAnchor/ContextEnvelope字段，但未恢复完整viewKey/cardId/cursor/scrollOffset/panelState或校验过期/失效 |

## 3. 本批源码Blob核验

- `apps/web/app/admin/AdminWorkbench.tsx` — `ec6ff6b5bdac92bdab8c5a3023021f30188b2586`
- `apps/web/app/admin/GovernanceLedger.tsx` — `01b38c31d5b4cf98d6f3edb7a4f1e09674a442e4`
- `apps/web/app/admin/GovernanceRecordsIndex.tsx` — `a7415416c3ff7331e2716b64c7913d19f260fe30`
- `apps/web/app/admin/GovernanceTaskActions.tsx` — `13d5087e5528d2c96d9492f3ae024fbbe244b56f`
- `apps/web/lib/admin-governance-tasks.ts` — `2aa6f680d31f068c4d495a4101b1e071475d7633`
- `apps/web/app/api/admin/governance/audits/route.ts` — `a4bce34ed893ee115b834222dab4b3fc791488b3`
- `apps/web/app/api/admin/governance/records/route.ts` — `ddc10d696c96b010320b275084406e970b4e806e`
- `apps/web/app/api/admin/governance/actions/route.ts` — `5b743beb997aee8a69d5569e4101ff20ecc176e4`
- `apps/web/app/api/admin/overview/route.ts` — `962403cee69a6fb076912659c95889106dfd4b13`
- `apps/web/app/api/governance/gates/decisions/route.ts` — `9a62d5dbb80a61467c3ce78c791025b41481ab3d`
- `apps/web/app/api/works/[id]/publish/route.ts` — `c353bd1f2a9a5c37033633e093249db9ecdd2dba`
- `apps/web/lib/publication.ts` — `324e529f98f4d121082eba9b9b2f0e34ff9d9a83`
- `apps/web/app/lib/mohen/host-context.tsx` — `725a7b80f755af1176f96c0351d80ec5cf2ccbeb`
- `apps/web/app/lib/mohen/types.ts` — `270a8e7bf99a74d9dd7b34fabc84a68c5217dc1c`
- `apps/web/app/lib/mohen/adapter-contract.ts` — `2c41a65cfed4944e86263bf01a69844c62cf670a`
- `apps/web/app/lib/mohen/demo/DemoMohenAdapter.ts` — `6daa1dfb98761c15721b5d10ba6fc3bbf8242787`
- `apps/web/app/lib/mohen/demo/demo-session.ts` — `0730af876ba2d6e7d666694ca06daa2433444b1a`
- `apps/web/app/components/MohenHost.tsx` — `dc02569d74e38bcf29cd48ebc1ba82385cd8d872`
- `apps/web/app/components/HomeDiscoveryStage.tsx` — `76833f4e1f0047ea182af0cc3b24fb3372cfef12`
- `apps/web/app/explore/ExploreWorkbench.tsx` — `d03155de1620c57046b149f6f838a516daabc015`
- `apps/web/app/studio/StudioWorkbench.tsx` — `68369dce2026a6d193e994c1450b97eb5f8b9007`
- `apps/web/app/personal/PersonalSpaceWorkbench.tsx` — `c9028c9c460d20bc3581cd1ec7f433fffce2feff`
- `apps/web/app/watch/WatchGallery.tsx` — `51ba93eb8ba40059a040885e0b1949223c2c60a9`


- `apps/web/app/api/studio/research-tasks/[id]/production/route.ts` — `178c077363a5a2b86b86186e800d012658d04f6f`
- `apps/web/lib/studio-production.ts` — `bffb536b00e9da46b32dd3fd44c30984cdf4f87f`
- `apps/web/lib/studio-research.ts` — `f0cdf9f3537be2b035af1b469ffbae58a1333a29`
- `packages/data-access/src/studio-delegation-repository.mjs` — `bfeaf023a66b5cd8fa7a75ed4aaffdef371f4671`
- `pipelines/data-production/orchestrator/cloud-production-runtime.mjs` — `4be7ed7554c4ce84230692678531de1cdc2b6d9f`
- `specs/data-production/production-registry.json` — `eca1c511148a8bfbb5787c727e8b515a4c8cabf6`

## 4. 定位结论与保留缺口

1. **10/10项均已定位直接仓库路径。** 策略总表对应10行更新为`REPO_PATH_LOCATED`，FE/BE/DATA证据字段及来源谱系增加本报告指针。
2. ADM-031：Reviewer签核、Owner责任确认、Operator正式发布分别有独立入口/源对象；不得把治理动作账本中的记录视为Owner决定或G5签发。
3. ADM-002：四队列按production_runs/delegations/gate_candidates/owner_reviews/research_tasks/invalidation_events实时投影，每条任务一个primary_queue；不新建队列真源。
4. ADM-003：Gate审计、跨域审计、质检报告、迁移事件与治理动作账本可分源读取；缺源/权限不足明确提示，不以0或Demo补位。
5. ADM-022：Owner队列读取未决owner_reviews与HOLD研究任务；管理台动作仅记录/派发边界，不替代对象所属责任主体执行。
6. ADM-032：风险项只读展示失效事件与失败运行，未知依赖失败关闭；不自动派发重审、不自动恢复，也不将未处置事件显示为已恢复。
7. MOH-006/008：六工作面适配器合同与注册路径存在，但契约明确Live接线前不产生事件/回执；六个工作面当前allowedActions为空、task-state订阅为no-op。
8. MOH-011：建议与用户确认的建议卡片和确认/拒绝状态机仅在Demo；Live没有真实Proposal、影响范围分析或确认服务。
9. MOH-012：受授权动作执行的全局Host Live入口未接通，六Adapter allowedActions为空；M5 Studio专用生产链存在但受Project/Owner/原件/Gate限制，不是全局Host通用动作派发。
10. MOH-014：上下文恢复仅有DemoSession交接记录读取和path级返回；未恢复完整视图锚点、过期/失效状态，也无Live目标端重新鉴权/持久化恢复服务。
11. 本批不改变Owner、Reviewer、Operator、G0-G5责任与授权状态；所有路径定位不等于业务能力PASS。

## 5. 执行边界

- 仅读取当前main的Admin治理工作面、治理记录API、六工作面适配器、Host/ContextEnvelope与Demo运行时。
- 未修改应用代码、API、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据或部署。
- 未执行治理动作、真实任务执行或生产验证。
- 下一批继续按策略总表待定位记录原行序，每批最多10项。
