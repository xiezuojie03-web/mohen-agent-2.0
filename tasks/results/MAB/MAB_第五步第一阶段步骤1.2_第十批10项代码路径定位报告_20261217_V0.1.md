# MAB第五步第一阶段步骤1.2｜第十批10项代码路径定位报告

- 日期：2026-12-17（UTC+8）
- 版本：V0.1
- 状态：BATCH_10_10_OF_121_PATHS_LOCATED_WITH_REMAINING_GAPS
- 唯一施工计划：PLAN V3.60 §4.2第一阶段步骤1.2
- 仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 本批起始HEAD：`4387ce47daffa5a0f9e21d9594100aeb810a8959`
- 策略总表写入前Blob SHA：`465d876d6a004bcc297111ac641f6fc1e5c0c2d9`

## 1. 本批范围

按策略总表待定位记录原行序完成第十批10项：MOH-019、GAT-004、GAT-005、GAT-006、GAT-007、GAT-008、GAT-009、GAT-010、AST-003、AST-005。累计100/121，剩余21项。

## 2. 逐项直接路径证据

| 能力ID | 能力 | FE直接路径 | BE直接路径 | DATA/边界路径 |
|---|---|---|---|---|
| MOH-019 | 跨工作面状态同步 | `host-context.tsx#L238-L249`只按registryVersion重读activeAdapter.getContext；六面适配器分别定位 | `adapter-contract.ts#L17-L33`定义subscribeTaskState，但六面实现no-op | 未定位跨工作面事件/状态订阅总线与消费确认 |
| GAT-004 | G3世界资格 | 无生产Reviewer签核UI；Preview route受控 | `d04-g3-qualification.mjs#L1-L45`；`gate-stage-qualification.mjs#L22-L73` | exact claim_revision/G3 audit/ReviewerBinding/current PASS/consumer/digest绑定 |
| GAT-005 | G4人文资格 | 无生产Reviewer签核UI；Preview route受控 | `d05-g4-qualification.mjs#L1-L36`；gate-stage-qualification#L47-L73 | exact finding/G4 audit/ReviewerBinding/current PASS/consumer/digest绑定 |
| GAT-006 | G5发布资格 | D05无已接通六类L5正式发布工作面 | `d05-read-model-publication.mjs#L103-L130` | publishReadModels未注入固定HOLD；无候选同样HOLD |
| GAT-007 | 独立Reviewer服务 | Web生产端无签发入口；internal gate-review仅Preview、Production永不生效 | independent-gate-service/runtime/decision-handler | 单独TLS/SignerPool/ReaderPool/DB身份/ReviewerBinding；生产部署凭据未核验 |
| GAT-008 | Gate状态管理 | Admin只读Gate记录 | `independent-gate-current-handler.mjs#L10-L34`；`gate-stage-qualification.mjs#L41-L73` | 五态枚举；qualification_current当前指针；内容/依赖/Reviewer/策略启用校验 |
| GAT-009 | Reviewer资格绑定 | Web端无生产签发面 | `independent-gate-decision-handler.mjs#L30-L58`；`gate-authority-repository.mjs#L1-L21,L46-L67` | gate_reviewer_bindings限定身份/DB role/purpose/scope/consumer/有效期；sign_gate_candidate校验精确候选/修订/依赖/CAS |
| GAT-010 | Gate撤销与阻断 | Operator兼容API返回503 HOLD，禁止Operator冒充Reviewer | `independent-gate-revocation-handler.mjs#L13-L68`；`gate-revoke.ts#L1-L8,L23-L30` | `revoke_gate_qualification`删除当前资格并追加invalidation_events，权限仅mohen_gate_signer |
| AST-003 | 研究资产证据引用 | `ProjectNotebook.tsx#L86-L95,L127-L139`仅发title/text，不发source_refs | `api/studio/assets#L66-L80`；`studio-asset-repository.mjs#L268-L295` | evidence-bearing asset无source_refs直接STUDIO_SOURCE_REFERENCE_REQUIRED |
| AST-005 | 时空候选结构化 | ProjectNotebook#L127-L139只有类型/标题/文本，没有时空字段 | `api/studio/assets#L56-L63,L74-L80`可浏览/保存spacetime_candidate | 通用JSON payload可保存，但未定位专用时空候选schema/验证器/typed refs写入链 |

## 3. 本批源码Blob核验

- `apps/web/app/lib/mohen/host-context.tsx` — `725a7b80f755af1176f96c0351d80ec5cf2ccbeb`
- `apps/web/app/lib/mohen/adapter-contract.ts` — `2c41a65cfed4944e86263bf01a69844c62cf670a`
- `apps/web/app/components/HomeDiscoveryStage.tsx` — `76833f4e1f0047ea182af0cc3b24fb3372cfef12`
- `apps/web/app/explore/ExploreWorkbench.tsx` — `d03155de1620c57046b149f6f838a516daabc015`
- `apps/web/app/studio/StudioWorkbench.tsx` — `68369dce2026a6d193e994c1450b97eb5f8b9007`
- `apps/web/app/admin/AdminWorkbench.tsx` — `ec6ff6b5bdac92bdab8c5a3023021f30188b2586`
- `apps/web/app/personal/PersonalSpaceWorkbench.tsx` — `c9028c9c460d20bc3581cd1ec7f433fffce2feff`
- `apps/web/app/watch/WatchGallery.tsx` — `51ba93eb8ba40059a040885e0b1949223c2c60a9`
- `pipelines/data-production/orchestrator/d04-g3-qualification.mjs` — `a9e5849a08e780a80f9ea18fdd4387c90838bcbe`
- `pipelines/data-production/orchestrator/d05-g4-qualification.mjs` — `85f8bed8d4c68baa959f5aaf4d2e38f9d4bf10a5`
- `packages/data-access/src/gate-stage-qualification.mjs` — `7e120c7a33b13615cd88d41e7d65698cc656670d`
- `pipelines/data-production/adapters/d05-read-model-publication.mjs` — `9f44c5886422beedb164bf6139db6df8fc39bf40`
- `pipelines/data-production/orchestrator/independent-gate-service.mjs` — `cc2f63d4cfee92fd3ddd7605a50f89b23d4040e3`
- `pipelines/data-production/orchestrator/independent-gate-service-runtime.mjs` — `354a7f7b4ed51c2a30b8682449f6abff571427dd`
- `pipelines/data-production/orchestrator/independent-gate-decision-handler.mjs` — `593340330fbdb49a1ec5608311c65cc044cbcd55`
- `pipelines/data-production/orchestrator/independent-gate-current-handler.mjs` — `0a5777ba7f6844e8a5a2c1734ce3bf0151c9f092`
- `pipelines/data-production/orchestrator/independent-gate-revocation-handler.mjs` — `c47b5ca35de3697e26669b46aa281908bb32b5ee`
- `packages/data-access/src/gate-authority-repository.mjs` — `31521195e389e5b143a2e2d5e87c57b992388b03`
- `apps/web/app/api/internal/gate-review/route.ts` — `ce2626032433ad0b9def7c1b7e898dba7719da5b`
- `apps/web/app/api/governance/gates/revoke/route.ts` — `f94ceac7b2d9117edff6502712a1595c6c8d0102`
- `apps/web/lib/gate-revoke.ts` — `9950e3935a6f9e75d80e88bae01062251eb0064b`
- `supabase/migrations/202610160300_six_stage_gate_audits.sql` — `2e5aa5bb3ee383f4878a9f5cbd8d6cb922b2b205`
- `supabase/migrations/202611010900_k3_independent_gate_authority.sql` — `dd8e091c6302e8f8a1b10ee98f9033417991652e`
- `supabase/migrations/20261107210000_mab_m3_private_gate_candidate_submission.sql` — `61a469164a44dad9c47a50bc207019526457113c`
- `supabase/migrations/20261210120000_gate_qualification_content_bound_validity.sql` — `eb874dd18f502c758284c3574a9917f3bcd0e7fa`
- `apps/web/app/studio/desk/ProjectNotebook.tsx` — `b3c4b3b30293cf81ecb64b5ec0c8d98ca9538e04`
- `apps/web/app/api/studio/assets/route.ts` — `3e2720d3648262b4fb322f1cfd5ffd7c409220b8`
- `packages/data-access/src/studio-asset-repository.mjs` — `ba22cff59f0da30ebebe5cf904586230bcbdc65b`

## 4. 定位结论与保留缺口

1. **10/10项均已定位直接仓库路径。** 策略总表对应10行更新为`REPO_PATH_LOCATED`，FE/BE/DATA证据字段及来源谱系增加本报告指针。
2. MOH-019：Host只重读当前工作面的getContext；六面虽然声明adapter合同，但allowedActions为空、subscribeTaskState为no-op；跨面状态同步仍未形成生产事件总线。
3. GAT-004/005：G3/G4续跑检查器会严格读取当前独立PASS并绑定exact claim_revision/finding、Reviewer、job、consumer和digest；这证明检查代码存在，不证明生产独立Reviewer服务已部署或实际签发。
4. GAT-006：D05发布组合在publishReadModels未注入时明确PUBLICATION_NOT_IMPLEMENTED/HOLD；即使调用成功，仍需候选与独立G5资格，不能把D05阶段存在等同六类L5发布。
5. GAT-007：独立Gate service需要独立TLS、SignerPool、ReaderPool、databaseSessionKey和有效Reviewer凭据；runtime默认enabled=false。Web内部Review路由仅Preview+显式开关+凭据，Production永不生效；本轮未读取生产密钥或验证独立服务部署。
6. GAT-008/009：资格当前指针、五态结果、精确artifact revision、依赖快照、purpose/scope/consumer、ReviewerBinding、CAS和幂等均有底层代码/SQL路径；生产有效性仍取决于实际部署与当前签发记录。
7. GAT-010：撤销只允许独立Reviewer签发身份；旧Operator API兼容层固定返回HOLD/503，不得绕过独立服务。SQL撤销会删除qualification_current并写invalidation_events，依赖资格随之失效。
8. AST-003：ProjectNotebook UI提交title/text，不提交source_refs；Repository对evidence-bearing asset无source_refs直接拒绝，故观察/证据类记录不能通过该UI完成有效保存。
9. AST-005：Studio资产API接受spacetime_candidate kind，但ProjectNotebook只提供通用标题/文本；未定位专用时空实体、时间范围、空间坐标、来源绑定和验证器，不能把泛JSON保存视为结构化时空候选。
10. 迁移文件与代码路径不代表已在生产应用；未读取或变更生产数据库、独立Reviewer凭据、部署服务或G5资格状态。

## 5. 执行边界

- 仅读取当前main的Gate资格检查/独立Reviewer服务/撤销边界、Studio ProjectNotebook/资产Repository、Host状态同步适配器及必要迁移。
- 未修改应用代码、API、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据或部署。
- 未执行Gate签发/撤销、生产服务部署核验、资产写入或功能测试。
- 下一批继续按策略总表待定位记录原行序，每批最多10项。
