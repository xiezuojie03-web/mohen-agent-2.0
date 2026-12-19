# MAB第五步第二阶段｜WP-G1-05 Source/Original获取与用途权利视图共享对象定点整改依据报告

版本：V1.0｜日期：2026-12-19（UTC+8）
仓库/分支：xiezuojie03-web/mohen-agent-2.0 / main
编制基线HEAD：6559cb893070539c726aca3df62f77d0da8cd539
唯一施工计划：tasks/implementation/MAB/PLAN.md V6.18 §4.2—§4.3
工作包：WP-G1-05
所属对象组：G1｜Studio研究/导演/作品修订/资产
原专业责任：STC-03
任务性质：工程定点整改依据编制；不实施代码、数据库、权限、Storage、Provider或部署施工。

## 1. 结论摘要

**WP-G1-05工程定点整改依据已形成，状态为BASIS_READY_WITH_LIMITATIONS。**

本包围绕同一SourceVersion/Original/SourceRegistration/rights-by-action链，关联：

- STD-B03｜来源与材料指定
- STD-R13｜研究资料与权利查看

二者共用来源候选、候选选择、提供方适配器、私有原件、Source/SourceVersion/Raw登记、不可变AssetRevision、Owner回读和用途权利快照。按能力分开验收，合并形成一个工作包，避免重复建立来源获取和权利系统。

**关键裁决：** 当前main已经存在来源候选选择UI、source-selection API、Commons/上海图书馆专用获取适配器、私有原件上传/下载、Source登记和精确读回校验。不能把本项描述为“完全没有来源选择或获取能力”，也不得新建Provider、第二来源服务、第二原件流程或扩展现有许可范围。

当前未闭合的重点是：Studio端完整材料指定/上传/登记/回查体验尚未证实；私有原件上传开关、Storage bucket/策略、生产Migration应用状态及真实Owner读回尚未核验；缺少统一的逐来源、逐动作权利视图。

本包不新增B3设计依据。B3 V1.42 §3.3 S-03及§11.5.11.3 B已规定来源/原件/权利/证据边界，现有专业合同和rights-actions.mjs是唯一权利词典与判定器。

## 2. 能力范围与对象边界

| 能力 | 本包处理 | 明确边界 |
|---|---|---|
| STD-B03 | 主项 | 复用既有来源候选、选择、Commons/SHL获取、私有Original、Source登记和回读 |
| STD-R13 | 主项 | 复用既有SourceRegistration与rights-actions，补齐Studio逐来源/逐动作权利展示和限制解释 |
| STD-R01 | 排除 | G5合格知识检索与Owner项目正式知识检索属于独立检索入口，不并入来源获取 |
| STD-R12 | 排除 | 13类Asset浏览抽屉只读投影属于后续Asset工作包 |
| STD-R15 | 交叉引用 | 补证AssetRevision和研究结论关联留待后续Asset工作包 |
| STD-R10/R14/R16 | 排除 | 笔记、缺口和研究成果保存属于后续Asset/ResearchResult链 |

对象真源必须保持：

- research_tasks.checkpoint：候选线索、当前选择及获取回执。
- source.sources / source.source_versions / source.raw_items：既有L0来源登记真源。
- studio.private_originals：私有原件字节、SHA、Owner/Project归属和存储状态。
- studio.asset_revisions：原件关联的不可变资产修订。
- studio.private_source_registration(original_id)：原件到Source/Version/Raw的精确绑定与权利快照读取。
- rights-actions.mjs：九个规范权利动作的唯一词典与判定器。
- 既有G0—G5及用途级消费判定：资格和消费决定真源，不由Studio UI替代。

## 3. 权威设计依据核验

### 3.1 B3已有要求

B3 V1.42 §11.5.11.3 B要求研究阶段展示真实Source/SourceVersion/Raw/Original、locator、取得方式、原件校验、阅读范围、来源质量、权利/用途、候选/已保存/已资格化状态、缺口与冲突。

用户可以查看来源/原件、选择候选、申请获取和补充资料；每次动作必须显示精确对象、版本、回执、原因和下一步。没有Receipt不得显示完成。

B3 §3.3 S-03要求保留M5来源、原件、证据和权利链，Studio只适配体验，不重建来源真源。来源权利未知、原件未绑定、获取适配器不支持或资格不足时必须HOLD。

### 3.2 权利词典与判定规则

当前main的packages/data-access/src/rights-actions.mjs定义九个规范动作：

1. access_view
2. machine_read
3. retain
4. download
5. quote
6. display
7. adapt
8. redistribute
9. external_processing

只有显式allowed才允许；缺失、unknown、restricted、denied一律不能放行。不得从CC标签、来源类别、public_domain_secondary_use自述或默认值推断许可。

private-source-registration-repository.mjs进一步校验：

- 原件ID、Project、Source、SourceVersion、Raw、AssetRevision、SHA、字节大小和内容类型；
- rights_by_action与不可变rights_snapshot；
- rights_evidence及Owner对单一动作的明确决定；
- 只有完整、可核验的Owner决策才允许对非denied/nonrestricted动作进行单项扩大。

本包只呈现现有判定结果，不改写权利词典、不替Owner作权利决定、不扩大许可。

## 4. 当前main工程事实与差异

### 4.1 来源候选选择与获取

| 工程落点 | 当前Blob SHA | 已核验事实 |
|---|---|---|
| apps/web/app/studio/StudioWorkbench.tsx | 68369dce2026a6d193e994c1450b97eb5f8b9007 | 已有研究线索/来源候选显示、选择/改选、项目私有原件清单及生产原件选择入口 |
| apps/web/app/api/studio/research-tasks/[id]/source-selection/route.ts | 5492cf19038b3b5a618d5d7365c1377749fa3685 | GET/POST按登录Session和Task Owner/Operator权限读取、保存精确候选选择 |
| apps/web/app/api/studio/research-tasks/[id]/source-acquisition/route.ts | 90e94d2fd76f710405320df3777cde20e2d91e6c | 按已选候选的provider分派Commons或SHL适配器；不匹配适配器失败关闭；提供获取诊断与真实Receipt |
| apps/web/lib/studio-commons-acquisition.ts | 755b7a2df885d80b387729ebef80d25ed15d1105 | 仅接受受限Commons原件定位，校验CC BY-SA 3.0、署名、许可URL、原件SHA/字节及候选一致性；上传私有原件并精确回读Source登记 |
| apps/web/lib/studio-shl-acquisition.ts | 732acbc38599a82a6f5c72973cf1888d55d15863 | 仅接受SHL开放数据DMZ特定正文；内部研究授权四项允许，展示/下载/改编/再分发/外部处理保持HOLD；原样保存响应字节并精确回读 |
| apps/web/app/api/studio/attachments/route.ts | 680119afd3a369469b7d616acf14548b5e78b953 | 私有原件POST/GET已存在；上传需MOHEN_PRIVATE_ORIGINAL_UPLOAD_ENABLED=true及Owner Session，上传返回rights_status=declared_unverified；GET只返回Owner范围元数据并再次核验Source登记 |

**已实现部分：**

- 来源候选与选择API存在，按Task Owner和精确candidate_id读写。
- Commons与SHL各有独立、受限的来源获取适配器；不支持的locator/provider失败关闭。
- 获取前重新核对候选、Task、Project；获取后校验原件字节、SHA、SourceVersion、Raw和AssetRevision绑定。
- 私有原件下载仅在Owner RLS会话下执行，不暴露公开Storage URL或Storage key。
- 已有幂等、重复获取读回、选择变化冲突和来源登记校验。

**仍未闭合部分：**

- Studio端尚未证实形成完整的“材料指定—上传/获取—登记—回读—权利审查”一体化体验；不能因为分段API存在就认定全闭环。
- MOHEN_PRIVATE_ORIGINAL_UPLOAD_ENABLED、生产Storage bucket/策略和相关Migration是否在当前生产环境启用，本轮未重新读取。
- 当前支持的来源提供方有限；不得新增适配器或把不支持的线索伪装成已获取。
- 上传接口的rights_declared只表示用户声明，不等于来源权利已核验或G0通过。

### 4.2 来源权利展示

当前Studio研究材料卡展示来源、候选和部分认识状态，但没有统一的逐来源九动作权利矩阵，未能完整展示：

- 精确SourceVersion/Original及权利快照；
- rights_by_action九动作逐项状态；
- rights_evidence和许可/Owner决定依据；
- permission_scope、用途限制、有效状态及撤权/过期/缺失原因；
- 某个动作为什么为UNKNOWN/HOLD/RESTRICTED/DENIED；
- 当前研究、机器读取、引用、展示、下载、改编、再分发、外部处理是否分别允许。

当前已有packages/data-access/src/private-source-registration-repository.mjs Blob 537a42a356d3756d5842aa0bd067f8ddf1b12a9e，通过受控helper读取精确SourceRegistration并校验权利快照；rights-actions.mjs Blob 2b83bb95632da5decb016542dfe9dfb032e58eb2提供唯一九动作判定器。

**定点整改目标：** Studio只读呈现上述既有真源和判定结果；不得在前端重新计算许可、合并权利或将Provider提示当作权利证据。

### 4.3 当前明确的权利边界

- Commons适配器仅接受经验证的CC BY-SA 3.0原件及其署名/来源/许可/改编义务；权利矩阵未明确允许的动作仍按unknown处理。
- SHL适配器的Owner授权范围为项目内部研究；access_view、machine_read、retain、quote按既有授权记录，display、download、adapt、redistribute、external_processing继续HOLD。
- 任何未核验来源、缺失rights_evidence、未绑定SourceVersion或原件校验不一致均不得作为合格来源消费。
- 不能从“上传成功”“获取成功”推导权利PASS、G0 PASS或G1—G5任何资格通过。

## 5. 工程定点整改依据

| 整改项 | 现状/差异 | 目标与完成判据 | 原专业责任 |
|---|---|---|---|
| G1-05-A｜既有来源流程完整接续 | 候选选择、获取、登记和回读分段存在；生产激活/一体化体验未验证 | Studio使用现有候选选择、source-acquisition、attachments及登记回读流程；精确candidate/Task/Project/SourceVersion/Original/AssetRevision/SHA一致；失败明确HOLD | STC-03 |
| G1-05-B｜私有原件启用条件 | 上传/获取受MOHEN_PRIVATE_ORIGINAL_UPLOAD_ENABLED和Storage配置控制；生产状态未知 | 由授权工程执行方核验既有Migration、Storage bucket/策略、环境开关和Owner RLS读回；不满足则保留NOT_CONNECTED/HOLD，不假称已启用 | STC-03；STC-06集成验收 |
| G1-05-C｜九动作权利视图 | 权利真源/判定器存在，Studio展示不完整 | 对每个精确SourceVersion/Original展示九动作状态、rights_snapshot、rights_evidence、permission_scope、限制和UNKNOWN原因；仅消费显式allowed | STC-03 |
| G1-05-D｜获取/登记回执 | 适配器有真实获取/回读代码，但生产正向回执未核验 | 显示获取状态、SHA、字节、登记身份、SourceVersion/Raw/AssetRevision及失败原因；幂等重放不得生成重复原件或错绑候选 | STC-03 |

### 5.1 最小实现边界

- 复用source-selection、source-acquisition、attachments现有Route及Commons/SHL适配器。
- 不新增Provider、不更改现有Provider locator白名单、不扩大权利范围。
- 复用private-source-registration-repository.lookup和rights-actions.mjs；Studio只呈现精确真源结果。
- 上传成功必须保留rights_status=declared_unverified；后续权利审查与G0资格仍独立。
- 生产启用核验仅检查既有Migration、Storage、环境开关、Owner读回和原件/Source登记配对；若需要新增Schema/RLS/GRANT/Storage策略，必须另行按专业合同和授权处理，不属于本包。
- 不把本包转成生产数据回填、批量原件迁移或权限放宽任务。

## 6. 验收判据

1. 真实Owner只能读取/选择其有权访问的Project和ResearchTask候选；跨Owner/跨Project拒绝。
2. 只允许当前已支持的Commons/SHL适配器；不支持provider/locator、候选变化、无权或Task非就绪均失败关闭。
3. 获取后精确核对Original、Project、Owner、SHA、byte_size、content_type、AssetRevision、SourceVersion和Raw；重复调用读回原Receipt，不重复上传。
4. 上传功能未启用或Storage/迁移不可用时，显示NOT_CONNECTED/HOLD和具体原因，不返回虚假成功。
5. 用户声明rights_declared不等于rights verified；原件Stored不等于Source登记成功；登记成功不等于G0/G1—G5 PASS。
6. 每条来源展示九动作矩阵，缺失动作=unknown；只有显式allowed可消费。
7. Commons和SHL分别按其既有Owner/许可范围展示，不允许从CC标签、来源类别或外部网页说明自动扩大权利。
8. 权利撤回、过期、快照不一致、登记缺失或Owner决定缺失时，及时显示UNKNOWN/HOLD/RESTRICTED/DENIED并禁止相应动作。
9. 不新增Provider、权利词典、Schema/Migration/RLS/GRANT/Storage bucket或第二Source/Original服务。

## 7. 证据限制与Owner边界

- **生产启用：NOT_VERIFIED。** 本轮未重新查询生产环境变量、Storage bucket/策略、Migration Ledger或当前RLS/GRANT。
- **真实Owner读回：NOT_VERIFIED。** 本轮未执行生产上传、获取、下载或登记回读。
- **权利：** Commons按既有CC BY-SA 3.0证据及动作矩阵；SHL按项目内部研究授权。未知/缺失动作保持HOLD。
- **Provider/费用：NOT_RUN。** 本轮未触发真实获取、Provider或生产写入。
- **Owner决定：** 本包不扩大许可、不新增Provider、不改变预算或权利政策，无需新增Owner产品决策。任何许可扩大、跨项目共享、外部处理或Storage/数据权限变化须另行提交Owner及专业责任方。
- **G229 G_HOLD_RETAINED、85 NOT_VERIFIED及既有生产限制继续保留。**

## 8. 策略总表与任务登记

- 当前308项策略总表Blob SHA：8c1fff38ab6f3100313ac20e60cb1adcdc72babb。
- 本包不改变STD-B03、STD-R13既有分类、工程差异和策略，不新增能力ID、不重编号。
- 策略总表没有独立第二阶段WP执行状态字段；工作包状态由本报告、progress.md和CURRENT.md同步记录。
- 本包不修改策略CSV；保持其唯一职责为308项能力分类与处理策略登记。

## 9. 工作包结论与下一任务

**WP-G1-05：BASIS_READY_WITH_LIMITATIONS。**

- 已形成STD-B03来源/原件获取与STD-R13用途权利视图共享对象链的工程定点整改依据。
- 已确认既有候选选择、Commons/SHL适配器、私有原件、Source登记和回读代码存在；不重复建立这些能力。
- 生产Migration/Storage/环境开关/真实Owner读回未验证，全部保持HOLD/NOT_VERIFIED。
- 不新增B3设计依据，不新增Owner产品决策。
- 未实施代码、数据库、Schema/Migration、RLS/GRANT、Storage、Provider或部署施工。

**下一项有效任务：** G1内STD-R01既有知识检索入口与合格结果投影范围核定。只复用retrieveMaterials（当前G5合格L5读模型）和retrieveQualifiedFormalProject（当前Owner/Project G0—G4正式知识），补独立Studio只读检索入口与精确资格/来源引用；跨项目L0—L4共享知识覆盖继续NOT_VERIFIED，不新建知识库、索引或Agent。之后再处理13类Asset浏览/观察笔记/缺口/补证/研究成果保存工作包。

本报告不代表G1整体完成、G2整体完成或第二阶段准出。