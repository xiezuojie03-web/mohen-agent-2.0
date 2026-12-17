# MAB第五步第一阶段步骤1.2｜第十二批10项代码路径定位报告

- 日期：2026-12-17（UTC+8）
- 版本：V0.1
- 状态：BATCH_12_10_OF_121_PATHS_LOCATED_WITH_REMAINING_GAPS
- 唯一施工计划：PLAN V3.60 §4.2第一阶段步骤1.2
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 本批起始HEAD：`0f6f373ed00b4224d7afd9326dab403864b734bc`
- 策略总表写入前Blob SHA：`f6e5a1bf337b35fcb1e001467875d5ea2b2c8f18`

## 1. 本批范围

按策略总表待定位记录原行序完成第十二批10项：XWK-001、XWK-002、XWK-006、XWK-012、XWK-015、XWK-018、XWK-019、XWK-020、XWK-008、XWK-009。累计120/121，剩余1项。

## 2. 逐项直接路径证据

| 能力ID | 能力 | FE直接路径 | BE直接路径 | DATA/边界路径 |
|---|---|---|---|---|
| XWK-001 | HOME→EXP | `HomeDiscoveryStage.tsx#L86-L100`传递对象/来源/证据/问题/视角 | `explore/page.tsx#L63-L83`将HOME对象固定DEMO；Live ExploreWorkbench只读检索 | 无Live handoff receipt/上下文快照持久化 |
| XWK-002 | HOME→WATCH | `HomeDiscoveryStage.tsx#L108-L118`通过Demo subject映射生成精确work/revision链接 | `watch-entry.ts#L66-L76`；WatchGallery#L162-L188重验published pointer | published_pointers是真源；HOME映射仍Demo |
| XWK-006 | Studio→WATCH | `StudioWorkbench.tsx#L2551-L2555`只跳转通用/watch目录 | 公开作品API/listWatchEligible；无当前Studio work/revision交接服务 | 无Studio→Watch entry reason/return anchor/handoff receipt |
| XWK-012 | 全局Host跨面接续 | `MohenHost.tsx#L207-L237`；六面Adapter声明 | `host-context.tsx#L238-L249`；adapter-contract#L17-L33 | Live无统一conversation/task/handoff/accepted-choice持久化模型 |
| XWK-015 | 跨面状态不串用 | Personal/EXP/Watch/Studio各自状态UI；Personal Resume/Journey HOLD | 各域API独立；watch/sessions#L12-L59按owner/work/revision读写 | watch_sessions迁移仅work_id/playhead/updated_at，与API要求的owner_user_id/revision_id不一致 |
| XWK-018 | 用户数据与知识真源分离 | `PersonalSpaceWorkbench.tsx#L74-L84,L123-L130` | `personal-objects-repository.mjs#L160-L200`；`personal-api.ts#L5-L6,L70-L78` | personal.typed_ref_registry只登记work_revision；personal与world schema分离 |
| XWK-019 | 失败可解释与可恢复 | `WatchGallery.tsx#L162-L188`；`StudioWorkbench.tsx#L774-L790`；Live Explore错误态 | personal-api#L15-L44；Watch sessions API；Studio resume route；invalidation#L94-L102 | write_receipts/各域events分散；无统一Host failure/recovery ledger |
| XWK-020 | 统一版本与依赖连续性 | Studio资产修订、Watch精确Revision、Personal typed refs分别可读 | studio-asset-repository#L123-L171,L268-L333；work-qualification-reader#L12-L50；invalidation#L41-L134 | publication/studio/world三套修订分表；dependency_edges虽有revision列，未形成统一跨面依赖索引 |
| XWK-008 | WATCH→EXP | `WatchDemoGallery.tsx#L178-L188,L294-L304`仅Demo生成；Live WatchGallery#L474-L486 disabled | `explore/page.tsx#L84-L100`解析from=watch但objectRef固定DEMO | 无Live Watch→EXP handoff snapshot/receipt |
| XWK-009 | WATCH→Personal Space | Demo WatchGallery#L78-L115,L306-L313；Live WatchGallery#L489-L496 disabled | Personal saves/action-notes/collections API存在；Live Watch未调用 | personal_saves/action_notes与watch_sessions分表，无跨面handoff事件 |

## 3. 本批源码Blob核验

- `apps/web/app/components/HomeDiscoveryStage.tsx` — `76833f4e1f0047ea182af0cc3b24fb3372cfef12`
- `apps/web/app/explore/page.tsx` — `72d3d87e035b855e830bf8d76d62bc1eb4611af4`
- `apps/web/app/explore/ExploreWorkbench.tsx` — `d03155de1620c57046b149f6f838a516daabc015`
- `apps/web/app/studio/StudioWorkbench.tsx` — `68369dce2026a6d193e994c1450b97eb5f8b9007`
- `apps/web/app/watch/WatchGallery.tsx` — `51ba93eb8ba40059a040885e0b1949223c2c60a9`
- `apps/web/app/watch/WatchDemoGallery.tsx` — `ff04b1f8dffb4850b6f1b78b64ac77de678a5f27`
- `apps/web/lib/watch-entry.ts` — `25053cf98c53058c846d857c291f152d3f13c5a7`
- `apps/web/app/api/watch/sessions/route.ts` — `bacbfd73ff4af3a0118d7ab9e1aca0a85075d8f7`
- `supabase/migrations/202610280950_watch_sessions.sql` — `7d422bab498a70b5f4cbc468d8e2c1cd0c4d8b71`
- `apps/web/app/lib/mohen/host-context.tsx` — `725a7b80f755af1176f96c0351d80ec5cf2ccbeb`
- `apps/web/app/lib/mohen/adapter-contract.ts` — `2c41a65cfed4944e86263bf01a69844c62cf670a`
- `apps/web/components/MohenHost.tsx` — `dc02569d74e38bcf29cd48ebc1ba82385cd8d872`
- `apps/web/lib/personal-api.ts` — `dab1d3f3224b5761745cd582a53c092a687d0020`
- `packages/data-access/src/personal-objects-repository.mjs` — `ec51fbb6d084a3d3e49928978c55ec4bf94a8121`
- `supabase/migrations/20261208122000_personal_03_personal_objects.sql` — `726f47421163edf363959e5bc9df0ef78dc84fbc`
- `packages/data-access/src/work-qualification-reader.mjs` — `dd4e631208edcfdb624d11c7c8bde7949bc8449e`
- `packages/data-access/src/invalidation.mjs` — `18c2d46f8e22b0fb7bdd10b3a222ae48a235a99a`
- `packages/data-access/src/studio-asset-repository.mjs` — `ba22cff59f0da30ebebe5cf904586230bcbdc65b`
- `supabase/migrations/202610170700_dependency_edges_align.sql` — `f269eb30680c3c46dc9a82b282a254b16729c4af`
- `apps/web/app/admin/AdminWorkbench.tsx` — `ec6ff6b5bdac92bdab8c5a3023021f30188b2586`
- `apps/web/app/admin/KnowledgeChainAssets.tsx` — `4a0711522a17c2bab1cc4319d91fc85174997c8e`

## 4. 定位结论与保留缺口

1. **10/10项均已定位直接仓库路径。** 策略总表对应10行更新为`REPO_PATH_LOCATED`，FE/BE/DATA证据字段及来源谱系增加本报告指针。
2. XWK-001/002：HOME可构造EXP/Watch URL，但HOME Live对象卡片未形成；EXP将HOME对象固定标记DEMO，HOME→WATCH subject映射也是Demo，不能视为生产跨面交接。
3. XWK-006：Studio仅提供通用/watch目录入口；不会将当前委托对应的work/revision、交付阶段和返回Studio锚点传入Watch。
4. XWK-008/009：WatchDemoGallery有EXP/Personal操作，Live Watch明确禁用相关探索/收藏/札记/继续体验入口；底层Personal API存在不代表Watch已接线。
5. XWK-012：Host有全局组件、ContextEnvelope类型与六工作面Adapter，但Live连接状态NOT_CONNECTED；适配器动作列表为空、task-state订阅no-op，Demo handoff仅sessionStorage。
6. XWK-015：各域分别有会话/任务/个人关系/发布状态；Watch API按owner+work+revision设计，但现有watch_sessions迁移仅定义work_id/playhead/updated_at，API与迁移结构存在明显差异，不能据此确认生产状态隔离链有效。
7. XWK-018：Personal Repository只写personal schema对象，typed_ref_registry精确校验源作品修订，避免将个人札记/收藏写回world知识真源；未登记的源类型默认拒绝。
8. XWK-019：各域错误码、重试、resume和失效计算代码分别存在；但Host没有统一跨面故障/恢复任务、状态、动作和结果事件账本。
9. XWK-020：作品修订、研究资产修订、知识主张修订均有独立模型；精确G5消费校验与依赖失效计算存在，但尚未形成统一跨面修订级依赖索引。
10. 以上结论仅为代码/Schema路径定位，不对生产数据库当前数据量、迁移实际应用、部署状态或功能运行结果作新增判断。

## 5. 执行边界

- 仅读取当前main相关HOME/EXP/Studio/Watch/Personal/Admin组件、API、Repository和迁移。
- 未修改应用代码、API、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据或部署。
- 未执行功能测试、生产验证或数据核验。
- 最后一项XWK-011另作单项收口，保持每批最多10项。
