# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百三十九批 STD-R08 原件与读取定位施工准入核验报告

> 日期：2026-12-18（UTC+8）
> 仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`
> 本报告为施工准入核验，不代表实际原件读取、L1/L2晋级或Gate验收。

## 一、任务与基线

- **唯一施工依据：** PLAN V5.04 §4.2第一阶段步骤1.4；本批状态同步后更新为V5.05，仅更新实际进度、断点和下一项。
- **执行协议：** `tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md` V0.5。
- **起始main HEAD：** `bbbff268291407369bfbcd093883c2c3ed91875c`。
- **能力：** `STD-R08｜原件与读取定位`；唯一策略表原始行序下一项为`STD-R09｜证据追溯`。
- **计数：** 158/308 → 159/308；第一百三十九批。

## 二、设计依据

- **B3稳定条款：** `B3-CL-STUDIO-001`、`B3-CL-ACC-001`；B3 V1.42当前定位第3.3节、第5.2节、附录C.2、第5.1节。
- **直接适用：** B3 §11.5.11.3研究/认识阶段、§13.6.1 M5 ResearchTask/Read/Receipt边界；读取定位必须绑定具体原件、来源版本、RawItem、字节/页码及可核验摘要，阅读记录不能自动成为L2证据或G1 PASS。
- **第二步工程审计：** V5.04矩阵STD-R08行132、独立复核行893；第四步II-2矩阵CSV-row-37。
- **设计结论：** 设计完整，工程差异是Studio交互和现有受控读取路径衔接不足；不重建读取引擎，不改变D01/G1权限。

## 三、当前main工程事实

### 3.1 FE｜部分实现

- `apps/web/app/studio/StudioWorkbench.tsx` Blob `68369dce2026a6d193e994c1450b97eb5f8b9007`：在正式Production请求区可选择已绑定原件并填写页码；该字段是ProductionRun输入，不是研究阶段原件阅读器，也不提供文本选区、扫描页预览、区域框或Locator回读。
- `apps/web/app/api/studio/attachments/route.ts`已有Owner受控原件字节读取Route，可作为阅读预览入口；当前Studio没有将它组织成完整阅读器/定位交互。

### 3.2 BE｜部分实现

- `apps/web/lib/studio-research-read.ts` Blob `e1fa8bdf23076e275fff129212e2561fb200581c`：`readStudioResearchProject`通过`private-text-reading-repository.listByOriginal`读取已经存在的read_units，并生成`reading_note`资产；它是研究项目读模型/回读，不创建新的read_run/read_unit。
- `apps/web/app/api/studio/research-read/route.ts` Blob `eced1a98e9b53e3d9787fe58fb59cbcd9d75d444`：POST调用项目级`readStudioResearchProject`，不是带原件、页码/字节范围的交互式读取写入Route。
- `packages/data-access/src/private-text-reading-repository.mjs` Blob `8ff1140b6e5b8bf5089727d2946ab965a57005ba`：已实现`utf8_byte_range/v1`，验证原件字节、SHA-256、精确byte range、quote SHA、SourceVersion/RawItem绑定和HMAC Worker Attestation；写入read_run/read_unit并保持`UNASSESSED`。
- `packages/data-access/src/private-scanned-page-reading-repository.mjs` Blob `1ffd57d5472e2f5d79ca2bbdb049fad9b8ffb7af`：已实现`scanned_page/v1`页码定位、原件/page SHA、SourceVersion/RawItem绑定及Attestation；locator只包含page_number，不含bbox/crop/layout text box。
- `pipelines/data-production/workers/private-evidence-stage.mjs` Blob `e2ef35a2e713ba790a1079bf31fc92432dd7508a`：D01 `readScannedPage`要求G0审计、D01批准方法计划和真实Stage授权；不是普通Studio研究界面的直接读写接口。

### 3.3 DATA｜已有能力但研究界面未接通

- Migration `supabase/migrations/20261103143451_mab_m2_private_text_reading.sql` Blob `afd99b946a4961966fbc4ddc77616486fd42e0f9`：`persist_private_text_reading`要求真实`control.production_runs`，且Project必须匹配；要求原件字节Attestation、准确byte range/quote hash、SourceVersion/RawItem绑定。
- Migration `supabase/migrations/20261107120000_mab_m2_private_scanned_page.sql` Blob `6e5c4b6b25d1ec4c0efe6d50a55b0a265138e8ee`：扫描页写入同样要求真实production_run和字节Attestation；只支持`scanned_page/v1`页码，不能凭空扩展bbox。
- `studio-research-read.ts`只调用`listByOriginal`；没有从Studio调用Repository的`save`。Repository写入需要受信任Worker HMAC Attestation，不能由浏览器直接构造。
- `tests/data-production/private-text-reading.integration.mjs` Blob `9b67c1be831239ac3db05accb50620ae9dbbb80a`证明隔离PG下byte-range、Source/Raw绑定、HMAC、幂等、UNASSESSED及权限边界的测试逻辑存在；它使用真实隔离`production_run`，不是普通ResearchTask。
- `tests/data-production/private-scanned-page-worker.test.mjs` Blob `d5abf78eda7cd5c60323353675d5f329e8e1c738`证明D00来源核验和D01页码读取Worker的授权/拒绝逻辑；页码定位没有区域坐标。

### 3.4 E2E｜无法验证

- 本批没有运行Studio浏览器阅读、真实PDF/图片页码/文本定位、read_unit写入回读或D01/G1 Stage；测试源码不等于本轮真实运行回执。
- `read_unit.qualification=UNASSESSED`，提交Gate Candidate也不等于G1审计通过；不能把阅读、摘录或页面打开标记为证据合格。

## 四、施工准入结论

### 4.1 准入

**部分准入B线：Studio原件阅读/预览和定位交互；正式read_unit持久化按既有生产授权条件执行。**

1. 以Owner受控原件读取Route为唯一字节入口，建立Studio阅读器/预览；只显示当前Owner/Project有权读取的原件，不暴露storage_ref、bucket/key或签名URL。
2. 文本定位采用现有`utf8_byte_range/v1`语义：原件SHA、start/end byte、精确quote和quote SHA必须一致；界面可生成定位草稿，但没有受信任Worker Attestation及真实production_run时，不得写入正式read_unit。
3. 扫描原件采用现有`scanned_page/v1`页码定位；只有真实C02/D01 Stage授权和production_run存在时，才能调用既有Worker持久化。当前不支持bbox/crop/layout text box；没有OCR/版面坐标证据时必须显示不支持，不得生成虚构坐标。
4. 研究阶段可预览和暂存未认证定位，但必须标注`DRAFT/UNASSESSED`，不能伪装为持久read_unit、L1合格、L2 Evidence或G1 PASS；正式持久化须使用现有Repository/Worker和Attestation。
5. 继续区分Source/SourceVersion/RawItem、PrivateOriginal、ReadRun、ReadUnit、ReadingNote、Evidence；阅读笔记只引用真实Locator和原件身份，不能把阅读笔记直接提升为历史事实。
6. 对下游模型处理、引用、展示、下载、外部处理等动作，逐项读取有效rights_by_action；未知/拒绝/受限时保持HOLD。Owner私有预览不等于外部处理或公开传播许可。

### 4.2 不准入/保持HOLD

- 不伪造`control.production_runs`、D01 Stage授权、G0审计或Worker HMAC Attestation；不得将ResearchTask ID伪装成production_run_id。
- 不新增read_run/read_unit/locator表或Migration/Schema/RLS/GRANT，不把正式持久化绕过现有Worker。
- 不新增bbox、裁切坐标、版面文字框或OCR坐标数据模型；待真实OCR/Layout输出、坐标原点/缩放/旋转/页尺寸与来源哈希合同明确后再单独核验。
- 不自动生成L2 Evidence、G1 PASS或事实资格；`UNASSESSED`保持。
- 不执行生产原件读取、Storage/RLS/GRANT、真实Provider、Runtime、部署或Gate操作；85项NOT_VERIFIED、G229 G_HOLD_RETAINED及历史HOLD/DEFER继承。

### 4.3 Owner决策边界

- 原件预览与定位草稿属于既有B3阅读体验，不新增产品决策。
- 若要把正式read_unit持久化从现有production_run/D01范围扩展到ResearchTask阶段，或增加OCR/版面识别/外部处理/新增locator schema，必须先完成专业合同与专项授权，不得由本批自行改变。

## 五、整改完成验收标准

1. BOUND原件预览始终通过Owner/Project受控Route；UNBOUND/rights unknown的来源不被误认为正式来源或获准处理。
2. 文本定位精确回读原件SHA、byte range、quote和quote SHA；刷新后定位仍指向同一不可变原件版本。
3. 扫描页定位回读page_number、original/page SHA、SourceVersion/RawItem；不支持的bbox/区域定位明确显示未接入。
4. 正式read_run/read_unit写入只能在真实production_run、授权D01方法、有效Stage grant和Worker Attestation全部通过后执行；幂等重放返回同一持久化对象。
5. ReadUnit保持UNASSESSED；只有后续独立Gate审计才能改变资格。ReadingNote、Evidence和GateAudit不得混用。
6. rights_by_action逐动作校验；私有预览、内部阅读、引用、展示、下载、外部处理不得互相推定许可。
7. 真实隔离环境完成文本、扫描页、哈希不匹配、错误页码、未绑定Source、过期授权、重复请求和跨Owner拒绝测试；本批未运行。

## 六、本批执行记录与下一项

- 本批只读施工准入核验；没有修改源码、Migration、数据库、Storage、RLS/GRANT或生产配置，没有读取真实原件、写入read_unit、运行Worker/Provider/Gate或部署。
- **准入状态：** `ADMIT_B_LINE_STUDIO_ORIGINAL_READER_AND_LOCATOR_PREVIEW; CONDITIONAL_READ_UNIT_PERSISTENCE_ONLY_UNDER_REAL_PRODUCTION_RUN_G0_D01_AUTHORITY; HOLD_RESEARCH_STAGE_FORMAL_READ_UNIT_WRITES_AND_BBOX_OCR; KEEP_85_NOT_VERIFIED; KEEP_G229_G_HOLD`。
- **计数：** 159/308。
- **下一项：** `STD-R09｜证据追溯`（唯一策略总表原始行序下一行）。
- **报告路径：** `tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百三十九批1项施工准入核验报告_20261218_V0.1.md`。
