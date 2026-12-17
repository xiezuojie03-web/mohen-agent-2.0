# MAB第五步第一阶段步骤1.2｜第九批10项代码路径定位报告

- 日期：2026-12-17（UTC+8）
- 版本：V0.1
- 状态：BATCH_9_10_OF_121_PATHS_LOCATED_WITH_REMAINING_GAPS
- 唯一施工计划：PLAN V3.60 §4.2第一阶段步骤1.2
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 本批起始HEAD：`46c0dbfe62f8fd7b3dac2e1c6791a1051a5995ec`
- 策略总表写入前Blob SHA：`61d2f7fd72da7e949df547207d622d90c44270f6`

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
| MOH-011 | Demo任务执行 | `MohenHost.tsx#L214-L237`只在Demo显示消息/建议/回执 | `demo-session.ts#L1-L4,L84-L110`；`DemoMohenAdapter.ts#L119-L165,L168-L189` | sessionStorage；明确不写生产API/DB/对象存储/Provider |
| MOH-012 | 跨面上下文交接 | `host-context.tsx#L349-L386`仅Demo可请求handoff/return | `types.ts#L48-L67`；`host-context.tsx#L349-L378` | actorRef=demo_actor、scope=demo:simulated、sourceRefs/evidenceRefs为空；handoffTrail仅DemoSession |
| MOH-014 | 用户确认后执行 | `MohenHost.tsx#L214-L237`Demo建议/确认；Live显示HOLD | `host-context.tsx#L282-L284,L341-L347`；`DemoMohenAdapter.ts#L168-L182` | 确认只改变Demo task/session；无Live确认命令/生产TaskReceipt |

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

## 4. 定位结论与保留缺口

1. **10/10项均已定位直接仓库路径。** 策略总表对应10行更新为`REPO_PATH_LOCATED`，FE/BE/DATA证据字段及来源谱系增加本报告指针。
2. ADM-031：Reviewer签核、Owner责任确认、Operator正式发布分别有独立入口/源对象；不得把治理动作账本中的记录视为Owner决定或G5签发。
3. ADM-002：四队列按production_runs/delegations/gate_candidates/owner_reviews/research_tasks/invalidation_events实时投影，每条任务一个primary_queue；不新建队列真源。
4. ADM-003：Gate审计、跨域审计、质检报告、迁移事件与治理动作账本可分源读取；缺源/权限不足明确提示，不以0或Demo补位。
5. ADM-022：Owner队列读取未决owner_reviews与HOLD研究任务；管理台动作仅记录/派发边界，不替代对象所属责任主体执行。
6. ADM-032：风险项只读展示失效事件与失败运行，未知依赖失败关闭；不自动派发重审、不自动恢复，也不将未处置事件显示为已恢复。
7. MOH-006/008：六工作面适配器合同与注册路径存在，但契约明确Live接线前不产生事件/回执；六个工作面当前allowedActions为空、task-state订阅为no-op。
8. MOH-011：Demo任务消息、阶段推进、回执和Checkpoint为确定性模拟，DemoSession只在当前Tab sessionStorage保存；不能当作M5生产执行。
9. MOH-012：ContextEnvelope类型字段完整，但当前requestHandoff只在DEMO模式执行，使用demo_actor/demo:simulated，sourceRefs/evidenceRefs为空，handoffTrail仅写DemoSession。
10. MOH-014：待确认Proposal与确认/拒绝状态机存在于Demo；Live confirmPendingAction被mode检查拦截，不能将模拟确认解释为生产用户授权。
11. 本批不改变Owner、Reviewer、Operator、G0-G5责任与授权状态；所有路径定位不等于业务能力PASS。

## 5. 执行边界

- 仅读取当前main的Admin治理工作面、治理记录API、六工作面适配器、Host/ContextEnvelope与Demo运行时。
- 未修改应用代码、API、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据或部署。
- 未执行治理动作、真实任务执行或生产验证。
- 下一批继续按策略总表待定位记录原行序，每批最多10项。
