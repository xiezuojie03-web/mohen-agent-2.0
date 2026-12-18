# MAB第五步第一阶段步骤1.4｜第一百三十三批 STD-R01 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`a415e4620806b94d6afa0aa66f2fc36947400e09`
- 执行依据：PLAN V4.98 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：STD-R01｜既有知识检索
- 步骤1.4计数：152/308 → 153/308
- 策略总表原始行序下一项：STD-R02｜正式知识检索与项目内知识

## 1. 核验结论

**ADMIT_B_LINE_STUDIO_READ_ONLY_KNOWLEDGE_SEARCH_ENTRY; REUSE_G5_AND_OWNER_PROJECT_QUALIFIED_READS; CROSS_PROJECT_L0_L4_NOT_ADMITTED; KEEP_85_NOT_VERIFIED; KEEP_G229_G_HOLD**

STD-R01的B3设计依据完整，当前M5检索和资格适配器已经存在，缺口是Studio没有独立的知识检索入口，检索目前只在提交委托后由服务端自动触发。准入窄范围B线，作为共享实施包STUDIO_KNOWLEDGE_SEARCH_01第1步：在Studio增加独立、只读、Owner/Project受限的检索入口，复用现有G5合格L5成果检索及当前Owner项目G0-G4独立资格读取；项目私有L0-L5覆盖/截断呈现由STD-R02作为第2步扩展，不建设第二知识库、索引或Agent。

跨Project共享L0-L4覆盖明确为NOT_VERIFIED，当前不准入跨项目私有知识共享，也不授权扩展身份/ACL/RLS/GRANT。85项触发状态和G229保持原HOLD，不以本次B线准入解除生产证据限制。

## 2. 设计依据

- B3 V1.42 Blob `7a82f6410396a44193484311eafc095c3b4c95ee`，`B3-CL-STUDIO-001`、`B3-CL-ACC-001`，定位第3.3节、第5.2节、附录C.2及第5.1节：Studio研究阶段应有可操作的检索入口，并严格区分已资格化知识、项目候选和外部线索。
- `AGENT_CONTRACT`、`AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT`、`API_TOOL_CONTRACT` §10.4、`DATA_CONTRACT`、`SECURITY_ACCESS_CONTRACT` §12、`PERSISTENCE_BINDING_CONTRACT`与KALC共同要求唯一Agent、精确消费者/用途/范围、当前独立Gate、来源版本和Owner/Project授权。
- 第四步II-2能力级B3反向审查矩阵Blob `f9822bbd4ebcf3f0114fe118a06c1cb22baa7e9a`（CSV-row-31）确认B3设计完整；第二步FE/BE/DATA差异保留为工程整改依据。

## 3. 当前main工程证据（只读）

- `apps/web/lib/mohen-agent/research.ts` Blob `a797c16c9af86324aa2e99eb1e9a6525a4b408fe`：委托研究链先调用`retrieveMaterials`，再调用`retrieveQualifiedFormalProject`，最后裁决；Studio检索目前依赖提交委托后自动触发。
- `apps/web/lib/mohen-agent/retrieve.ts` Blob `79ba042c6966a2e49d0f2f250c7b4d3fb9e8c8b9`：只读读取六类L5发布成果；每项重新检查当前G5独立资格、consumer、purpose和scope；最多24条，最多8个检索词；数据库不可用时明确degraded，不静默编造。
- `apps/web/lib/mohen-agent/retrieve-formal.ts` Blob `d9e4c91f0a48cf402bcfa62e482323b0539828aa`：仅对当前签名Owner与ACTIVE Project执行G0-G4独立Gate读取；同一事务核验Owner/Project；明确写明跨项目共享L0-L4仍NOT_VERIFIED，不能因服务端数据库凭据可读就视为已共享。
- `apps/web/lib/mohen-agent/knowledge-routing.mjs` Blob `6346fdbe4eff2c7fe858903acb98421954e395fc`：将当前G5成果、当前项目正式资格结果、项目候选和跨项目共享覆盖分开；`sharedL0L4CoverageComplete:false`保持共享覆盖NOT_VERIFIED。
- `apps/web/app/studio/StudioWorkbench.tsx` Blob `68369dce2026a6d193e994c1450b97eb5f8b9007`：展示委托后的研究材料/来源身份/资格结果；没有独立搜索入口。
- 以上证明既有检索/资格链可复用，但不证明跨项目共享L0-L4已经授权或完整。

## 4. B线准入范围与验收

1. Studio提供独立只读检索入口，绑定当前真实Session、Owner和Project；输入查询词与明确用途，不创建第二常驻聊天或局部Agent。
2. L5只调用现有`retrieveMaterials`，逐项保留当前G5资格、精确Revision、source_ref、consumer/purpose/scope；最多24条并显示截断状态。
3. G0-G4只调用现有`retrieveQualifiedFormalProject`，同一签名事务验证Owner/Project及独立Gate；只返回当前Project范围结果。
4. 项目候选、外部线索、已资格化成果分层显示；候选不得自动升格为事实或合格知识；数据库不可用、权限不足、覆盖不完整时显式显示HOLD/DEGRADED/NOT_VERIFIED。
5. 不跨Project读取私有L0-L4，不改变sharedL0L4CoverageComplete，不新增知识库/索引/Agent，不修改Schema/Migration/RLS/GRANT，不做生产读取、HTTP/Runtime测试或部署。
6. 本地代码与隔离测试完成后，需独立复核消费者/用途/范围、撤权即时生效、Revision精确性、截断/降级状态和候选不升格；E2E无法验证继续单独标记，不推断生产通过。

## 5. 触发状态与限制

- 第三步85历史触发状态：`TRIGGER_UNDETERMINED_KEEP_NOT_VERIFIED`；未取得真实Owner登录态下从查询到合格知识回读的E2E执行日志。
- G229：`G_HOLD_RETAINED`；跨Project合法共享L0-L4覆盖未闭合。
- B线准入只授权当前Owner Project与既有G5合格读模型的Studio只读入口，不授权跨项目私有知识共享或生产权限变更。

## 6. 下一项

步骤1.4累计153/308。按唯一策略总表原始行序，下一项为**STD-R02｜正式知识检索与项目内知识**。


### R01/R02共享实施边界修订（2026-12-18，随第一百三十四批核验）

R01与R02共用STUDIO_KNOWLEDGE_SEARCH_01，由同一实施责任组串行修改StudioWorkbench与检索呈现接口：R01负责独立检索入口及G5/current Owner Project G0-G4资格结果；R02负责将现有Owner/Project私有资产与原件读取的L0-L5覆盖、blocked refs、rights/use状态、截断和缺口呈现。R02不得重复创建检索入口、改写后端读取权限或扩展跨Project L0-L4范围。
