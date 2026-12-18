# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百三十八批 STD-R07 来源资料登记施工准入核验报告

> 日期：2026-12-18（UTC+8）
> 仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`
> 本报告为施工准入核验，不代表生产Storage/RLS/权利或G0验收。

## 一、任务与基线

- **唯一施工依据：** PLAN V5.03 §4.2第一阶段步骤1.4；本批状态同步后更新为V5.04，仅更新进度、断点和下一项。
- **执行协议：** `tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md` V0.5。
- **起始main HEAD：** `283a0390ed4961d017d3c202807c9145b53b852b`。
- **能力：** `STD-R07｜来源资料登记`；唯一策略表原始行序下一项为`STD-R08｜原件与读取定位`。
- **计数：** 157/308 → 158/308；第一百三十八批。
- **本批前策略表Blob：** `41fef2a48379c9d571f4ec32d686a39ca31a0b6e`；B3 V1.42 Blob `7a82f6410396a44193484311eafc095c3b4c95ee`；第二步V5.04工程矩阵Blob `af0ac32e5f0c4933ac72cd8998d7d656a8775c10`。

## 二、设计依据

- **B3稳定条款：** `B3-CL-STUDIO-001`、`B3-CL-ACC-001`；当前定位第3.3节、第5.2节、附录C.2、第5.1节。
- **设计合同：** AGENT_CONTRACT、AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT、API_TOOL_CONTRACT §10.4、DATA_CONTRACT、SECURITY_ACCESS_CONTRACT §12、PERSISTENCE_BINDING_CONTRACT、KALC。来源身份、来源版本、原件字节、逐动作权利和Gate资格相互独立。
- **第四步II-2：** `tasks/results/MAB/MAB_第四步II-2批次63项能力级B3设计依据逐项审查矩阵_20261216_V1.0.csv` CSV-row-36，Blob `f9822bbd4ebcf3f0114fe118a06c1cb22baa7e9a`。
- **第二步工程审计：** V5.04矩阵STD-R07行131；第四步独立复核§4.19 STD-R07—STD-R14，明确记录Storage风险：91条`STORED_VERIFIED`记录中83条未匹配对象；不能推断这些原件永久丢失。
- **设计结论：** B3设计完整，第5类工程实现差异；KEEP M5来源与原件真源，ADAPT登记信息完整呈现和来源扩展边界，不重建来源系统。

## 三、当前main工程事实

### 3.1 FE｜部分实现

- `apps/web/app/studio/StudioWorkbench.tsx` Blob `68369dce2026a6d193e994c1450b97eb5f8b9007`：提供候选选择、改选、“核验并保存原件”、项目私有原件列表及BOUND/UNBOUND展示；但附件对象仅呈现文件名、哈希、类型、registration_state、source_version_id等少量字段，没有完整来源登记面板。
- `apps/web/app/api/studio/attachments/route.ts` Blob `680119afd3a369469b7d616acf14548b5e78b953`：列表GET调用Registration Repository并核对Project/Original ID，但只向前端返回`registration_state`与`source_version_id`，丢弃Provider、Title、Source/Raw身份、Locator、Provenance、ContentAvailability及rights快照/证据等信息。

### 3.2 BE｜部分实现

- `apps/web/lib/studio-commons-acquisition.ts` Blob `755b7a2df885d80b387729ebef80d25ed15d1105`及`apps/web/lib/studio-shl-acquisition.ts` Blob `732acbc38599a82a6f5c72973cf1888d55d15863`：已对选定Commons/上海图书馆候选执行上游获取、私有原件上传、Source/SourceVersion/RawItem绑定、任务Checkpoint回写和登记回读。两条链必须保留。
- `packages/data-access/src/private-source-registration-repository.mjs` Blob `537a42a356d3756d5842aa0bd067f8ddf1b12a9e`：只读调用`studio.private_source_registration`；校验schema、Project/Source/Version/Raw/AssetRevision UUID、SHA-256、字节数、content_type、Locator、Provenance、ContentAvailability、rights_by_action、rights_snapshot及rights_evidence。
- `private_source_registration`通过精确Original/Raw/SourceVersion/AssetRevision和SHA/字节绑定验证后，返回provider、title、source_type、carrier_type、rights、effective rights_by_action、immutable rights_snapshot、rights_evidence、original_locator、provenance_status、content_availability及artifact revisions。
- 当前只覆盖已接入的两个来源获取适配器；其他Provider/来源类型没有本批可核验的专用获取合同。STD-R03已单独准入Provider显式分派/失败关闭整改，本批不重复修改该路由。

### 3.3 DATA｜部分实现

- 普通上传Route `apps/web/app/api/studio/attachments/route.ts`返回`state=STORED_VERIFIED`及`rights_status=declared_unverified`；列表中如果没有匹配Source/Version/Raw注册回读则为`UNBOUND`。这是正确的安全边界，不是应自动修复的错误。
- Migration `20261119110000_m5_private_source_rights_projection.sql` Blob `84d60d7d215dd74e3f6fe17e15c695973ae72508`增加逐动作权利与不可变Version快照；`20261122170000_m5_effective_rights_projection.sql` Blob `10f1e78668cd3ec2a82304fdf234ad98874feb10`定义有效权利投影：只允许有完整Owner决定证据的单动作放大，不能覆盖已固定的denied/restricted。
- `studio.private_source_registration`的SECURITY DEFINER权限仅授予`mohen_app_runtime`，不向public/anon/authenticated/service_role开放；本批不调整ACL或生产RLS/GRANT。
- **语义边界：** `STORED_VERIFIED`仅说明私有字节存储/完整性验证；`BOUND`说明Source/Version/Raw与原件/资产修订回读绑定通过；两者均不代表G0 PASS、来源所有权、所有用途allowed或D01可读。

### 3.4 E2E｜无法验证

- `tests/e2e/private-original-http.spec.ts` Blob `8009e267cfe8feb30577f0fc5f2aaddf799e0ad1`要求`MOHEN_E2E_ISOLATED=1`及隔离Storage，使用合成字节并测试登录、上传、哈希、幂等、读取和Owner隔离；未提供本轮实际执行日志。
- `tests/data-production/private-original-workflow.integration.mjs` Blob `e03e99be72ab7e285d0b6b60b51afd70da80e40b`使用隔离PG与本地官方Storage、合成原件和故障注入；本批未执行，也未取得真实Owner从候选选择至登记回读的完整E2E。
- 生产Storage历史记录中91条`STORED_VERIFIED`有83条未匹配对象风险；不能据此认定原件丢失，也不得执行删除、重传、恢复或对象清理。

## 四、施工准入结论

### 4.1 准入

**准入B线FE/API定点整改：完整呈现已经核验的来源登记信息，并严格区分存储、绑定、权利和Gate。**

1. 复用既有`private_source_registration`只读结果，在附件列表API返回经过白名单筛选的登记元数据：Source/SourceVersion/Raw IDs、Provider、Title、SourceType、CarrierType、OriginalLocator、ProvenanceStatus、ContentAvailability、SHA-256、byte_size、content_type、rights_by_action、rights_snapshot、rights_evidence及ArtifactRevision。
2. Studio对`BOUND`原件显示完整登记信息和版本/原件对应关系；`UNBOUND`原件明确显示“已存储、未完成来源登记”，不展示虚构Provider/来源身份。
3. API绝不向浏览器返回`storage_ref`、bucket/key、服务密钥、签名URL或内部对象路径；原件读取继续使用既有Owner受控下载Route。
4. 权利呈现严格区分legacy自由文本`rights`、不可变`rights_snapshot`和带Owner证据的`effective rights_by_action`；不得从许可证名称、Provider类别或`rights`文本推断allowed。`denied/restricted`快照不可被事后决定覆盖。
5. 保留Commons/上海图书馆现有获取、绑定、幂等和回读逻辑；新增Provider必须先有具体Provider/Method/Locator/rights/provenance合同及专项准入，不能在本批臆造第三方适配器。
6. 普通附件不自动登记。只有用户明确提供并确认来源身份、版本、原始定位、来源证明和逐动作权利，且通过既有验证链后，才可进入BOUND；信息不足继续UNBOUND。
7. `BOUND`不升级G0，不自动开放read/quote/display/download/adapt/external_processing，不改变D01资格；STD-R13完整权利查看面板不在本批重复施工。

### 4.2 不准入/保持HOLD

- 不新增Source/Version/Raw/Registration/Provider表或第二套登记系统；不新增Migration/Schema/RLS/GRANT/Storage配置，不修改私有Source Registration函数ACL。
- 不自动把所有上传附件登记为来源，不从文件名、哈希、网页标题或Provider类别推断来源身份、权利、版本或原始出处。
- 不新增具体第三方Provider；STD-R03 Provider失败关闭路由整改仍按其原准入范围执行，本批不重复触碰。
- 不执行生产Storage清理、删除、重传、恢复、对象迁移或权限修改；91/83对象差异保持HOLD，未匹配不等于丢失。
- 85项`NOT_VERIFIED`、G229 `G_HOLD_RETAINED`及历史HOLD/DEFER/A-G未闭合依赖全部继承；E2E仍`NOT_VERIFIED`。

### 4.3 Owner决策边界

- 本批只读呈现已验证登记元数据，不新增Owner产品决策。
- 新增Provider、扩大访问/外发权利、跨Project绑定、来源所有权声明、生产Storage/RLS/GRANT或对象恢复/删除，必须另行取得Owner及对应专业专项授权。

## 五、整改完成验收标准

1. BOUND原件的API/Studio字段与`private_source_registration`回读逐项一致；Project/Original/Source/Version/Raw/AssetRevision/SHA/byte_size均能交叉核对。
2. UNBOUND普通上传保持`declared_unverified`；不得因`STORED_VERIFIED`而显示Source/Version/G0资格。
3. UI展示Provider、SourceType、CarrierType、Title、Locator、Provenance、ContentAvailability、rights_snapshot、effective rights_by_action、rights_evidence及版本/原件Hash；未知值明确显示unknown。
4. 不向浏览器暴露storage_ref/bucket/key/服务密钥/签名URL；读取始终经Owner受控Route，响应no-store。
5. rights_snapshot不可变；effective rights只在完整Owner决定证据满足时按单动作放大，denied/restricted不得覆盖。
6. 新Provider没有完整方法/权利/定位/来源证据前必须保持UNSUPPORTED/HOLD；不回落到其他Provider。
7. 隔离测试覆盖BOUND/UNBOUND、跨Owner/Project拒绝、哈希/字节不匹配、登记回读失败、rights unknown/denied/restricted及幂等；真实生产对象差异另行授权核查。

## 六、本批执行记录与下一项

- 本批只读施工准入核验；未修改应用源码、数据库、Migration、ACL/RLS/GRANT、Storage或生产配置，未执行上传、删除、恢复、Provider、Runtime、部署或E2E。
- **准入状态：** `ADMIT_B_LINE_SOURCE_REGISTRATION_METADATA_API_AND_STUDIO_PROJECTION; KEEP_GENERIC_UPLOAD_UNBOUND; HOLD_NEW_PROVIDER_AND_PRODUCTION_STORAGE_OPERATIONS; KEEP_85_NOT_VERIFIED; KEEP_G229_G_HOLD`。
- **计数：** 158/308。
- **下一项：** `STD-R08｜原件与读取定位`（唯一策略总表原始行序下一行）。
- **报告路径：** `tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百三十八批1项施工准入核验报告_20261218_V0.1.md`。
