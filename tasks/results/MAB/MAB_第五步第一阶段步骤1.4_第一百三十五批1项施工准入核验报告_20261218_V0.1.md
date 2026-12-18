# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百三十五批 STD-R03 外部来源发现施工准入核验报告

> 日期：2026-12-18（UTC+8）
> 仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`
> 本报告是步骤1.4施工准入核验，不是代码整改完成报告，也不是生产运行验收。

## 一、任务与执行基线

- **唯一计划：** PLAN V5.00 §4.2第一阶段步骤1.4；本批状态同步后更新为V5.01，仅更新实际计数、当前断点和下一项，不改变308项母集、顺序或准入标准。
- **执行协议：** `tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md` V0.5。
- **起始main HEAD：** `47c561ab115f9591ae22299cffd3ed1c92906910`。
- **入口文件Blob：** AGENTS `17de0608cfc2bc7a02c58dc2a0d6ea71dc660a0c`；PLAN `175f392eefb15014ae6ab35309e05e490a960de9`；AUTHORITY_INDEX（本批前）`6a4241a98bed105604dbf59277f26974a1827c1c`；TASK_EXECUTION_PROTOCOL `de0c191c44877294e09977efef06fb0512f97a41`；CURRENT（本批前）`d59acea586970b524b1b441f990e5d61c455fe5b`。
- **能力身份：** `STD-R03`。唯一策略总表和第四步II-2矩阵名称为“外部来源发现”；PLAN V5.00当前指针的显示名称为“研究结果与知识边界”。能力ID及策略表原始行序一致，本批按`STD-R03`执行，不重排、不扩大范围，也不在本批静默改写历史命名。
- **批次位置：** 第一百三十五批；前一批STD-R02已完成。本批之前步骤1.4累计154/308，本批完成后155/308。

## 二、设计依据核验

### 2.1 B3及专业方法合同

- 唯一B3：`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`，内容V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`。
- 稳定条款：`B3-CL-STUDIO-001`、`B3-CL-ACC-001`；当前定位为第3.3节、第5.2节、附录C.2、第5.1节。直接适用条款还包括§11.5.11.3研究阶段、§11.5.11.4 M5映射、§19.1.3.1 D00账本/接口映射、§19.1.5—§19.1.6 FE/BE状态与验收、§19.8.4 D00候选路由及状态边界。
- D00专业合同：`specs/data-production/MoHen_Data_Production_Protocol.md` §11.2。Y01—Y08的职责、search_trace/source_candidate/acquisition_attempt等输出类型、Y07方法身份、逐动作权利和G0独立签发边界均有明确规定。
- **设计结论：** 设计依据完整，不属于设计缺项；本批只核对工程实现差异，不重开B3、不修改B3、不把生产HOLD转成设计缺项。

### 2.2 第四步、第二步证据继承

- 第四步II-2能力级B3反向审查矩阵：`tasks/results/MAB/MAB_第四步II-2批次63项能力级B3设计依据逐项审查矩阵_20261216_V1.0.csv`，Blob `f9822bbd4ebcf3f0114fe118a06c1cb22baa7e9a`，STD-R03对应CSV-row-33。
- 第二步工程实现逐项审计矩阵V5.04：Blob `af0ac32e5f0c4933ac72cd8998d7d656a8775c10`，STD-R03对应行127及独立复核汇总行888。
- 唯一施工策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，Blob `f67a064e95eac8ac7fd8c63cf3b3bac5b0ffbea9`，STD-R03原始行序保持不变。

## 三、当前main工程事实

### 3.1 FE｜部分实现

- `apps/web/app/studio/StudioWorkbench.tsx` Blob `68369dce2026a6d193e994c1450b97eb5f8b9007`：接收`research_leads`并映射Provider许可/权利/可用性提示；没有接收或呈现逐渠道`search_trace`、Y01需求诊断和逐渠道缺口回执。
- `apps/web/app/api/studio/research-tasks/route.ts` Blob `3f525a7497bc1ac3ff3adea8deac8a291ae24311`：响应包含`research_leads`及`knowledge_route`，没有`trace`/`need`字段。

### 3.2 BE｜部分实现

- `apps/web/lib/mohen-agent/source-discovery.ts` Blob `da6547e77e128eddcbd7f3295748bf7c4d531aa3`：已实现Y03查询梯子、多渠道调用、相关性分层、逐渠道`trace`/`gaps`/`need`。当前实际调用上海图书馆、Wikimedia Commons、维基文库；Commons图像不足时追加LOC。Y04聚合目录原机构回溯仍明确未接。
- `apps/web/lib/mohen-agent/research.ts` Blob `a797c16c9af86324aa2e99eb1e9a6525a4b408fe`：在Studio知识路由确认来源缺口时触发外部发现；将leads转为`RESEARCH_LEAD`并保留gaps，但没有把`discovery.trace`和`discovery.need`继续传出。`RESEARCH_LEAD`保持候选线索身份，不是已取得原件或合格知识。
- `apps/web/lib/studio-research.ts` Blob `f0cdf9f3537be2b035af1b469ffbae58a1333a29`：把`researchLeads`、`knowledgeRoute`和决策写入既有`research_tasks.checkpoint`，研究事件仅记录材料数/外部线索数/路由摘要；没有持久化逐渠道Trace/Need。
- `apps/web/app/api/studio/research-tasks/[id]/source-acquisition/route.ts` Blob `90e94d2fd76f710405320df3777cde20e2d91e6c`：当前只显式分派上海图书馆；其他Provider默认落入Commons适配器。维基文库和LOC候选不能被误送入Commons获取链，必须增加显式Provider白名单及失败关闭结果。

### 3.3 DATA｜部分实现

- `packages/data-access/src/source-discovery-repository.mjs` Blob `6da5e5414b278e865c9e00f5ce954071eb877705`：已有Y01需求、Y02目录、Y03核查、Y04回源轨迹、Y06优先级、Y07获取尝试、Y08覆盖等追加式写入口；`packages/data-access/src/index.mjs` Blob `45418f6f6508a48b6265ad5ea71acff0751770db`已导出该Repository。
- 但当前Studio发现主链`research.ts`/`studio-research.ts`没有调用该Repository的证据；不能因Repository函数存在就认定D00账本已接通。
- `supabase/migrations/20261110110000_mab_d00c_source_discovery_ledger.sql` Blob `233cc4d4cfd244b80ba3b30512be1fbdcd15ec43`定义了`source.source_needs`、`source.acquisition_methods`、`source.acquisition_attempts`及追加不可变约束；B3明确标注该Migration为本地隔离候选，生产应用未证。
- **数据边界：** 允许在后续工程整改中复用既有Repository与既有ResearchTask Checkpoint/Event/Receipt；不得新建平行来源账本。只有在隔离Schema确实存在、数据映射核验通过且取得对应专项权限后，才可验证D00写入；本批不执行数据库操作。

### 3.4 E2E｜无法验证

- 既有`source-need-diagnosis.test.mjs`、`source-acquisition-record.test.mjs`等测试源码只证明规则测试存在；本批没有运行测试。
- 没有本轮多渠道实时发现、Trace持久化、D00账本写入、Provider获取及原件回读的真实E2E回执。状态保持`NOT_VERIFIED`，不推断功能不存在，也不推断生产失败。

## 四、施工准入结论

### 4.1 准入

**部分准入B线应用层定点整改**，限于以下范围：

1. 保留现有Provider适配器及发现逻辑；把实际查询计划/检索词、各渠道真实调用状态/返回数量/失败或跳过原因、`gaps`、Y01 `need`及可获得的分页/请求摘要从`source-discovery.ts`贯通至`research.ts`、`studio-research.ts`、ResearchTask Checkpoint/Event/Receipt、API和Studio界面。数据缺失时明确标记未知，不补造页数、总量或响应哈希。
2. Studio展示真实渠道覆盖和缺口，区分`ok`、`empty`、`unavailable`、主动跳过等状态；不把五节点阶段摘要当作研究事件轨迹。
3. 来源获取路由改为显式Provider allowlist：当前仅对已验证适配器进行SHL/Commons分派；维基文库、LOC等未接入获取适配器的候选必须返回明确`unsupported_provider`/HOLD，不得默认送入Commons。
4. D00账本接线只复用`createSourceDiscoveryRepository`及现有`source.source_needs`、`resource_catalog`、`candidate_verifications`、`acquisition_attempts`、`acquisition_coverages`等对象；Y07尝试须绑定真实method_key@version、Project/Need、请求摘要、分页/结果、逐动作权利和真实取得状态。`acquired_verified`必须具备真实字节数与SHA-256。不得新建`source_leads`、`search_trace`等平行表。
5. Y05来源身份/版本/依赖及后续正式登记继续复用既有Source/SourceVersion/RawItem与登记链；不得在发现阶段自行生成正式来源身份。Y04暂不纳入实际实施，等待有明确聚合目录Provider、原机构定位及可核验provenance输入后再单独复核准入。
6. 所有候选继续标记`RESEARCH_LEAD`；D00生产者不得签发G0，候选发现/目录命中/获取成功均不得直接成为正式L0、G0 PASS或D01可读资格。

### 4.2 不准入/保持HOLD

- 不准入任何新表、新Migration、新Schema字段、RLS/GRANT/Storage变更；不应用上述候选Migration到生产。
- 不执行生产数据库写入、生产Provider请求、真实Runtime/Runner、真实原件获取、部署、费用或G0—G5签发。
- Y04聚合目录原机构回溯保持HOLD；当前没有已识别的聚合目录Provider及原机构回源链，不能伪造`RESOLVED`或来源持有信息。
- D00账本的应用级写入验证须等待隔离Schema状态核实及专项权限；生产激活状态仍未知。
- 第三步85项`NOT_VERIFIED`触发状态、G229 `G_HOLD_RETAINED`及既有HOLD/DEFER限制全部继承，不因本次准入改变。

### 4.3 Owner决策边界

- 本次窄范围整改不需要新增Owner产品决策；已有B3已规定候选身份、来源权利、D00/G0职责和Studio呈现边界。
- 若后续需要新增聚合目录Provider、扩展来源访问/外传权利、跨Project共享、增加费用、扩大Runtime/生产操作或改变Gate职责，必须先取得相应Owner/专业授权，不得由执行方自行推定。

## 五、整改完成验收标准

1. 从一次真实的受控研究请求可追溯到实际查询计划、各渠道调用/跳过/失败、返回数量语义、候选与缺口；没有发生的渠道不显示为已检索。
2. Trace/Need在ResearchTask Checkpoint/Event/Receipt中可持久化、可回读、可幂等重放；前端显示与后端回执一致。
3. 未支持Provider明确失败关闭，不会调用其他Provider适配器；当前已支持Provider仍保持原有获取与权利检查链。
4. D00账本只使用既有对象与追加写入；Need、Catalog、Verification、Attempt、Coverage身份不混用；更正追加新行，不覆盖历史。
5. `acquired_verified`仅在真实字节读取、长度与SHA-256核验通过后成立；缺权利动作等价`unknown`并HOLD。
6. Y04未取得原机构证据时只能记录`UNRESOLVED`/HOLD，不能生成虚构馆藏身份；RESEARCH_LEAD不得升级为正式Source或G0资格。
7. 定向单测、隔离API/DB验证及必要的真实运行证据分别记录；任何未执行项目保持`NOT_RUN`/`NOT_VERIFIED`，不得用Demo或源码存在替代。

## 六、本批执行记录与下一项

- 本批为只读施工准入核验；没有修改应用源码、Migration或数据库，没有运行测试、Provider、Runtime、部署或生产操作。
- 本批结论：`ADMIT_B_LINE_STUDIO_SOURCE_DISCOVERY_TRACE_AND_PROVIDER_ROUTING_FIX; CONDITIONAL_D00_LEDGER_WIRING_AFTER_SCHEMA_AND_SPECIAL_PERMISSION; HOLD_Y04_AGGREGATED_CATALOG_BACKTRACE; HOLD_SCHEMA_MIGRATION_RLS_GRANT_PRODUCTION_DB_RUNTIME_PROVIDER_DEPLOYMENT; KEEP_85_NOT_VERIFIED; KEEP_G229_G_HOLD`。
- **计数：** 155/308。
- **下一项：** `STD-R04｜研究计划与任务拆解`，严格按唯一策略总表原始行序继续。
- **报告路径：** `tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百三十五批1项施工准入核验报告_20261218_V0.1.md`。

