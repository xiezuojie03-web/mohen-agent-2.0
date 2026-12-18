# MAB第五步第一阶段步骤1.4｜第八十六批 KNO-010 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`
- 分支：`main`
- 起始HEAD：`866cd775009c968a8b97d2c1ffef734f8f9391f2`
- 执行依据：PLAN V4.49 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：KNO-010｜历史事实与体验分离
- 批次类型：单项独立施工准入核验（继承完整设计依据；不新增A/B/C任务）
- 步骤1.4计数：92/308 → 93/308
- 策略总表原始行序下一项：KNO-011｜来源可回溯

## 1. 核验结论

**KEEP_INHERIT_NO_NEW_TASK_PRESERVE_ENGINEERING_PRODUCTION_HOLD**

KNO-010按第四步分类来源保持第1类“设计依据完整”。B3 V1.42稳定条款B3-CL-RUNTIME-001/B3-CL-ACC-001（第5.2节、第7.1节、第8.3节）及第四步反向审查收口报告已明确World Truth与L5只读体验投影的对象、权限、资格和消费边界；现有`world.*`与`read_model.*`分层、G5消费者资格校验及Admin只读知识链视图可继承。没有新的设计缺项，不新增A/B/C任务。

**体验记录、用户输入、研究线索和候选主张不能自动写成MoHen已确认的历史事实。** 用户贡献可成为研究线索，但必须回到来源、原始材料、精确Evidence及D03身份/主张审查流程；不能因用户陈述、Agent总结、体验状态或L5投影存在而自动确认为World Truth。

FE/BE/DATA仍为部分实现：当前分层和读取资格存在，但尚未证明所有体验写入路径都无法回写World Truth，也没有真实生产E2E证明体验状态变化不会改写既有Truth/ClaimRevision。设计完整不等于工程/生产PASS。

## 2. 权威依据

- 唯一施工计划：PLAN V4.49 §4.2第一阶段步骤1.4。
- 唯一策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，执行前Blob `3bcb735b2a53a963fce2ff45b9ad4e5b00097573`；KNO-010第1类、`INHERIT_READY_NO_DESIGN_REPEAT`。
- 分类来源：`tasks/results/MAB/MAB_第四步B3施工依据反向审查收口报告_20261214_V1.0.md#L104`，Blob `4845d2d44fc57ad06ff4bb29ef7c7ab63e3e96cc`。
- 唯一B3：V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`；B3-CL-RUNTIME-001/B3-CL-ACC-001，第5.2节/§7.1/§8.3。
- 专业合同：KALC及G0—G5 Machine Gate Contract；World实体/主张/修订为权威真源，read_model只作为带Revision、来源、用途、范围、消费者和当前资格的投影。
- Mapping/依赖：策略表标记跨域关系、来源范围或能力级证据未闭合；保持待核实，不等于无依赖。不得在本批推定或新增依赖。

## 3. 当前main工程与数据证据

### 3.1 FE：只读知识链视图存在

- `apps/web/app/admin/KnowledgeChainAssets.tsx`，Blob `4a0711522a17c2bab1cc4319d91fc85174997c8e`：明确为只读视图，不签发/代签G0—G5；可查看不同层对象、资格状态及Gate审计。
- 未发现用户侧对Truth与体验状态边界的完整管理/审查界面；只读Admin视图不证明所有工作面都无法发起越权写入。

### 3.2 BE：ReadModel读取强制资格，但全写入边界未证明

- `packages/data-access/src/read-model-repository.mjs`，Blob `16fd61ef442d403a47f525ad303f5252e696d078`：明确六类L5 read_model对象及`visual_stage`、`agent`、`evidence_on_demand`消费者；缺少consumer/purpose/scope资格上下文或空scope时拒绝读取；逐对象核验当前G5资格。
- `apps/web/lib/read-model-bridge.ts`，Blob `020b40af3123211432e81959641cc57f832bfc07`：视觉舞台只读六类L5成果，强制`consumer='visual_stage'`及purpose/scope；G5缺失时返回不可用，不静默编造。
- 该读取链证明投影消费边界，不证明所有EXP/Agent/Admin/API写入都不能直接修改`world.*`，也不证明World Truth的所有更新/撤权/失效传播均已通过真实运行验证。

### 3.3 DATA：结构分层存在，不等于全路径隔离证明

继承第三步历史生产观察（本批未实时查询生产数据库）：

- `world.entities` 106条、`world.relation_claims` 89条、`world.claim_revisions` 97条。
- 六类L5 read_model投影表独立存在。
- World事实/主张与L5体验投影的表结构分离成立；但仅凭表分离不能证明全部写入、更新、撤权、失效、重算和消费者回读路径均符合隔离边界。

### 3.4 E2E：存在测试资产，无本批运行回执

- `tests/data-production/read-model-qualification.integration.mjs`，Blob `e3d07b32884a0f260929e03031c5ca216cfa09ff`：定义真实PG G0→G5资格链、consumer/purpose/scope隔离、缺上游依赖拒绝和当前资格读取。
- `tests/experience/cultural-world-projection.test.ts`，Blob `862502bd26f748d82fb605f28886d2f98b947b1f`：覆盖文化世界投影、证据片段Gate、claim epistemic status及体验侧投影行为。
- 未取得本轮实际执行日志；未验证体验状态变更后World Entity/Claim/ClaimRevision保持不可变、跨面写入隔离和生产撤权闭环。E2E保持`NOT_VERIFIED`。
- 本批未运行测试、未访问生产数据库。

## 4. 不可变边界与知识治理规则

- `world.*`保存经相应专业流程处理的权威实体、关系主张、事实主张及其不可变Revision；`read_model.*`只保存面向特定消费者的L5投影，不能反向成为World Truth写入源。
- L5投影必须携带精确对象Revision、来源/证据引用、当前G5资格、consumer、purpose、scope及有效状态；缺失字段或资格过期时保持不可用。
- 用户陈述、上传材料、研究问题、体验Trail、Agent摘要、Research Proposition、候选实体及未决主张均可作为研究线索/待审材料；不得自动生成或覆盖World Entity/Claim/ClaimRevision。
- 体验消费不得修改来源、Evidence、Claim或World Truth；若用户提出事实修正，应进入有来源证据、精确定位、身份/主张审查和独立资格的正式工作流。
- G5资格由独立Gate签发；Admin只读视图、ReadModel Repository或体验前端不得代签G0—G5。
- 86项既有PASS保持原范围，不重测；G229继续G_HOLD_RETAINED；第三步生产证据未完成前保持HOLD；79关系按第四步确认继承、生产证据HOLD；85 NOT_VERIFIED及专业Gate限制保持。

## 5. 最终准入结论

**KEEP_INHERIT_NO_NEW_TASK_PRESERVE_ENGINEERING_PRODUCTION_HOLD**

继承B3 V1.42 B3-CL-RUNTIME-001/B3-CL-ACC-001完整设计依据及既有FE/BE/DATA/E2E状态，不新增A/B/C任务。继续保留所有体验写入路径隔离证明、World Truth不可变性、撤权/失效传播及真实生产E2E限制。用户贡献、体验记录和Agent输出仅可作为研究线索/待审材料，不自动成为已确认历史事实。

## 6. 自检

- [x] 按策略总表原始行序：KNO-007完成后进入KNO-010；下一项KNO-011。
- [x] 继承第四步第1类分类与B3 V1.42稳定条款，不重复设计审查。
- [x] 读取当前main KnowledgeChainAssets、read-model-repository、read-model-bridge及G0—G5资格测试资产。
- [x] 区分World Truth与L5只读投影，区分读取资格与全路径写入隔离证明。
- [x] 用户贡献、体验状态、Agent输出不自动升级为已确认历史事实。
- [x] 106/89/97仅按前序生产快照继承，本批未实时查询。
- [x] E2E NOT_VERIFIED；未运行测试、未访问生产DB、未修改代码/Schema/权限/生产数据或部署。
