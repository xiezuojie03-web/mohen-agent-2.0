# MAB第五步第一阶段步骤1.4｜第二批1项逐项施工准入核验报告

版本：V0.1｜日期：2026-12-17（UTC+8）
执行依据：唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.62 §4.2第一阶段步骤1.4
仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`
本批范围：按唯一策略总表原行序，仅核验GL-006（1/308）；不跳号、不预判GL-007及后续能力。

## 1. 本批核验边界

逐项核验设计依据、来源、代码路径、依赖、任务范围、验收证据、专业复核及专项权限。继承步骤1.1—1.3结论，不重做来源核查、原121项路径定位或308项策略复核。

本批仅作施工准入判断，不实施A/B/C实际施工，不修改应用代码、API、Schema/Migration、数据库、RLS/GRANT、Storage、Runtime、生产数据、部署或费用配置。代码与合同只读核对；既有测试定义不等于测试执行，代码存在不等于能力验收通过。

## 2. 起始基线与定向输入

- **起始main HEAD：** `473b3b949bf4deae6116ba9b77e772910a535f69`。
- **PLAN：** V3.62，Blob `59c536f493b30a470c0a63b6897f64505009c466`；本任务顺序与准入规则以§4.2—§4.3为准。
- **AGENTS：** Blob `21a1ca1e09068e783ad797e98729c8d2aabfbc8c`。
- **AUTHORITY_INDEX：** Blob `0ceae36a240b615baa9a778e52c935896b3eb1fb`。
- **TASK_EXECUTION_PROTOCOL：** V0.3，Blob `10f5f437b7852855e6b3f03b5e08ec10c8ace419`。
- **CURRENT：** Blob `667cd6b1abe10101dbc6124db69b81fa2ad38bbb`；其中“步骤1.4尚未启动”与PLAN V3.62已进行状态冲突，本轮按PLAN和已写入的第一批报告继承，不将该旧镜像语句当作当前事实，收尾时同步修正。
- **分类与能力完成标准：** V0.5，Blob `4b836b42fb8c56a93d17ea98d7611636c7466526`，重点遵守§6—§7；准入不等于CAPABILITY_COMPLETE或生产PASS。
- **唯一策略总表：** Blob `ca1a38f159dd5708a1f2a74e8ebb28a1380115b4`，仅核GL-006行。
- **统一承接矩阵：** Blob `16fc88c4fc282ce3c9bf72d5bf652626e725fbdf`，仅核GL-006行；G类关系仍为G_HOLD_RETAINED，E00依赖待核实，不得推定无依赖。
- **唯一B3：** V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`，定向读取G-07（§9）、§2.2、§5.2及相关验收/依赖条款。
- **产品体验合同：** `specs/experience-ui/MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md`，Blob `0db641a25048096aa31cf8e557489b5d3d06a536`，§10.1、§10.3。
- **API合同：** `specs/API_TOOL_CONTRACT.md`，Blob `f21fdd2c134726bda7adfae4b25fd6a183438942`，§11.1、§11.3。
- **安全合同：** `specs/SECURITY_ACCESS_CONTRACT.md`，Blob `98839d2246689c31f6afcf36870119ff75db1802`，§13.1。
- **持久化合同：** `specs/data-production/PERSISTENCE_BINDING_CONTRACT.md`，Blob `ba9b1ef96a94f10086bb63821dce52d900ac598b`，§7。
- **当前main代码：** `GlobalNav.tsx` Blob `445599b78908d0cf774965cbf38b7e2e8548e3f5`；`/api/search/route.ts` Blob `889350f839b7a98a459ead813aeb2c7274087c63`；`retrieve.ts` Blob `79ba042c6966a2e49d0f2f250c7b4d3fb9e8c8b9`。
- **步骤1.2路径报告：** 第一批10项报告Blob `c2f872e6fa5e543977769c20569a9dcbc13668b5`，GL-006路径定位仅作为本轮代码读取入口，未将旧路径描述当作当前代码事实。

## 3. GL-006｜搜索反馈与恢复

**准入结论：`ADMIT_B_FE_ONLY`｜仅准入全局搜索前端反馈状态与恢复提示的定点整改及对应隔离测试。** 不准入后端搜索资格逻辑、索引、持久化、API契约重构或生产运行变更。

### 3.1 设计依据与来源

- B3 V1.42 G-07（§9）将GlobalSearch与NotificationCenter纳入同一全局底座Mapping；搜索继续KEEP现有API-031公开G5检索链，打开结果时重新核验PublishedPointer、WorkRevision、G5及rights。搜索结果对象/修订、错误/空态、键盘焦点和可访问性按原Mapping处理。
- 产品体验合同§10.1明确搜索状态包括CLOSED、IDLE、LOADING、READY、EMPTY、ERROR_RETRYABLE、QUERY_INVALID；搜索范围及资格由服务端逐次核验。
- API_TOOL_CONTRACT §11.1要求逻辑服务返回当前合法公开结果及可重试错误，明确区分EMPTY与服务失败；§11.3要求前端状态与服务端错误分离，服务端失败关闭。
- SECURITY_ACCESS_CONTRACT §13.1规定仅可返回当前合法公开消费的PublishedWork/授权公共索引内容；打开结果时重核主体、consumer、purpose、scope、rights、qualification和撤权状态。
- PERSISTENCE_BINDING_CONTRACT §7规定搜索索引只是可重建公开检索投影，不得成为Work、WorkRevision、PublishedPointer、资格或权利真源，不得复制私有研究正文。
- 上述合同覆盖搜索反馈/恢复的设计依据；没有发现需要为本项新增产品设计或新增持久化对象的证据。

### 3.2 当前main实现事实与差异

- `GlobalNav.tsx` 的 `runSearch()` 设置searching/searched，调用`/api/search`，把works/knowledge写入前端状态；catch时清空两类结果，但仍保留searched状态。当前代码未检查`res.ok`，未消费响应中的`degraded`，因而服务失败可能被表现为空结果，缺少清晰ERROR_RETRYABLE及重试/恢复提示。
- `/api/search/route.ts`调用`retrieveMaterials(terms,12)`与`listWatchEligible()`，返回`ok/query/works/knowledge/degraded`；API已有degraded信号，不应在本项为追求统一封套而擅自改写既有响应或增加平行接口。
- `retrieve.ts`的`retrieveMaterials`在检索异常时返回空materials、`degraded:true`及`coverage:"UNAVAILABLE"`；该信号当前未被GlobalNav消费。该异常降级事实不等于真实服务运行验证通过。
- 当前E2E状态为NOT_VERIFIED；策略表未提供本能力专门E2E实际执行日志或真实搜索请求/响应回执。本轮未执行测试，未将测试定义或历史测试报告升级为当前PASS。
- FE/BE原始分类均为部分实现，DATA不适用；本次仅释放FE范围。现有BE `degraded`信号可供前端消费，其他API异常处理/资格路径不在本次授权内。

### 3.3 依赖、限制及专业Gate

- B3 G-07所列G-01/G-03/AUTH-01依赖继承；统一承接矩阵E00关系仍为“待核实”，不等于无依赖。该待核实关系不阻止本次仅限展示层的反馈状态修复，但在进入跨面/服务端权限或资格改动前必须重新核实。
- 第三步G229仍为`G_HOLD_RETAINED`；本次准入不解除G-HOLD，不签发任何G0—G5资格，不宣称搜索结果生产消费链已通过。
- 允许范围不得改变API-031既有查询资格、PublishedPointer/WorkRevision/G5/rights守卫，不得新增/更改搜索索引、Schema、数据库、RLS/GRANT、Storage、Session/Principal、Runtime、部署或生产数据。
- 本次仅前端反馈/错误/空态呈现，不触发独立G0—G5专业Gate签发；若后续任务触及API资格、身份、来源权利、索引持久化或生产权限，必须按相应专业合同另行准入及取得专项授权。

### 3.4 获准范围与验收要求

允许进入第二阶段B线的有限范围：
1. 在现有GlobalNav搜索调用链中区分有效空结果、服务端HTTP失败、`degraded`检索结果及网络异常；不把失败伪装为EMPTY。
2. 按现有体验合同呈现LOADING、READY、EMPTY、ERROR_RETRYABLE及QUERY_INVALID适用状态；错误状态提供明确可理解的重试/重新查询入口。
3. 不改变搜索请求范围、公开资格过滤、作品/知识结果身份与排序语义，不将私有或未获资格材料暴露给前端。
4. 增加/调整仅覆盖上述前端反馈行为的定向隔离测试；记录测试实际运行结果，未执行仍标NOT_RUN。

**验收证据：** 当前main前端代码定位；真实可控的成功/空结果/HTTP错误/degraded/网络异常场景的浏览器或隔离测试结果；确认失败不显示为正常空结果、重试可重新发起请求、键盘焦点与可访问名称可用。此准入报告不代替后续测试和能力验收。

### 3.5 未准入事项

- 后端Route/检索器/查询语义的重构或资格守卫变更；
- 新增索引、数据库对象、持久化状态、Migration、RLS/GRANT或通知相关变更；
- 生产搜索数据、生产服务、Runtime、部署或费用操作；
- 解除G229/G-HOLD、E00待核实关系、E2E NOT_VERIFIED或任何既有生产证据限制。

## 4. 本批结论

| 能力ID | 准入结论 | 可释放范围 | 保留限制 |
|---|---|---|---|
| GL-006 | ADMIT_B_FE_ONLY | GlobalNav搜索反馈/错误/空态/重试提示及对应隔离测试 | BE/API资格逻辑、DATA、生产搜索链不在本次准入；G229 G_HOLD_RETAINED；E00待核实；E2E NOT_VERIFIED |

本批完成核验 **1/308**；步骤1.4累计 **4/308**。本项未标记CAPABILITY_COMPLETE或生产PASS，未执行任何A/B/C实际施工。

## 5. 后续任务

按策略总表原行序，下一项为GL-007｜全局通知入口。该项涉及通知身份隔离与持久化，必须在独立批次中读取API、SECURITY、PERSISTENCE专业合同，并将H1/H2隔离验证与当前main实现、当前实际运行证据逐项对应后再作准入判断；不得把B3设计或历史测试报告单独作为放行依据。GL-008及后续能力不在本报告范围。
