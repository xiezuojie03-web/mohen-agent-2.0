# MAB第五步第一阶段步骤1.4｜第一百三十四批 STD-R02 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0；分支：main
- 起始HEAD：efcbc5da1b7102cfbeae371dbc74ecf2b33cc009
- 执行依据：PLAN V4.99 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：STD-R02｜项目授权研究读取
- 步骤1.4计数：153/308 → 154/308
- 策略总表原始行序下一项：STD-R03｜研究结果与知识边界

## 1. 核验结论

**ADMIT_B_LINE_FE_PROJECT_KNOWLEDGE_COVERAGE_AND_TRUNCATION_PRESENTATION; REUSE_EXISTING_OWNER_READ_API; NO_BACKEND_SCHEMA_CHANGE; KEEP_85_NOT_VERIFIED; KEEP_G229_G_HOLD**

STD-R02的B3设计依据完整，BE现有实现已具备Owner/Project校验、逐Revision读取资格裁决、use_event记录、私有原件与SourceVersion/RawItem/SHA/字节绑定、L1/L2受控读取及预算上限。当前缺口主要在Studio前端：没有完整呈现项目L0-L5覆盖、私有资产/原件、read units、blocked refs、rights/use状态、截断和缺口。

因此准入FE-only定点适配，复用现有/api/studio/research-read和readStudioResearchProject，不新增后端读取、数据模型、权限或Storage逻辑。R01与R02合并为共享实施包STUDIO_KNOWLEDGE_SEARCH_01：R01负责入口及G5/当前Owner Project G0-G4检索，R02负责当前项目私有L0-L5覆盖与截断呈现，按顺序串行施工，避免同一Studio页面重复改写。

## 2. 设计依据

- B3 V1.42 Blob 7a82f6410396a44193484311eafc095c3b4c95ee，B3-CL-STUDIO-001与B3-CL-ACC-001，第3.3节、第5.2节、附录C.2、第5.1节。
- Studio技术规范V1.1 Blob 41784ec473d35c2e3ada2b451c1a37562a17993c §9.2—§9.6：研究材料来源、原件、阅读范围、证据关系、资格状态、缺口/冲突、异常恢复与状态表达。
- SECURITY_ACCESS_CONTRACT §12、PERSISTENCE_BINDING_CONTRACT、KALC及API_TOOL_CONTRACT规定Owner/Project、Session、精确Revision、当前rights与use event的授权和回读边界。

## 3. 当前main工程证据（只读）

- apps/web/app/api/studio/research-read/route.ts Blob eced1a98e9b53e3d9787fe58fb59cbcd9d75d444：POST要求登录，验证project_id并调用readStudioResearchProject，返回private no-store结果。
- apps/web/lib/studio-research-read.ts Blob e1fa8bdf23076e275fff129212e2561fb200581c：读取当前ACTIVE Owner Project的资产和私有原件；逐Revision调用assetConsumptionDecision，记录read use_event；私有原件要求Project、AssetRevision、SourceVersion、RawItem、SHA及字节绑定一致；L1/L2受控读取最多50 read units，超过时标记truncated。
- apps/web/app/studio/StudioWorkbench.tsx Blob 68369dce2026a6d193e994c1450b97eb5f8b9007：展示委托后材料、来源身份与缺口，但没有完整L0-L5覆盖、截断、blocked refs和rights/use状态工作台。
- apps/web/lib/mohen-agent/research.ts Blob a797c16c9af86324aa2e99eb1e9a6525a4b408fe：将项目读取与G5及正式G0-G4检索串入研究链路；不创建第二读取引擎。

## 4. 准入任务与验收

1. FE-only：在共享检索界面展示L0-L5覆盖摘要、当前Project资产/原件、精确Revision、read units、evidence refs、blocked refs、rights/use状态、截断和缺口。
2. 对每条材料区分已读取、已绑定、受阻、权利未确认、候选、未资格化；L1/L2保持UNASSESSED，L3/L4保持项目候选，不自动升格为事实/合格知识。
3. 显示真实读取上限与截断原因；不得用空数组/0冒充真实完整覆盖。读取失败、权限不足、数据不可用分别呈现ERROR/FORBIDDEN/DEGRADED/HOLD。
4. R02作为STUDIO_KNOWLEDGE_SEARCH_01第2步，复用R01入口及已有Owner读取API；不另建检索入口、不复制数据、不改变后端读取权限。
5. 不改变Owner/Project范围、rights/qualification/use_event判定，不跨Project读取私有L0-L4；不修改Schema/Migration/RLS/GRANT/Storage，不执行生产读取/HTTP/Runtime测试或部署。

## 5. 生产证据限制

- 当前策略仍为85项NOT_VERIFIED、G229 G_HOLD_RETAINED；真实Owner项目从授权读取、逐条权利复核到材料回读的完整E2E回执未取得。
- 生产Migration/权限实际激活状态未由本轮运行回执证明；本批只依据main代码路径作准入，不连接或读取生产数据。
- R01/R02 B线准入不代表生产权限生效，不解除85/G229状态。

## 6. 下一项

步骤1.4累计154/308。按唯一策略总表原始行序，下一项为STD-R03｜研究结果与知识边界。
