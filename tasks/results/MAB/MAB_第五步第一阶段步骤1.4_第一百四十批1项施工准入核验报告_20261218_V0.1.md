# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百四十批 STD-R09 证据追溯施工准入核验报告

> 日期：2026-12-18（UTC+8）
> 仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`
> 本报告为施工准入核验，不代表私有证据Gate、G5发布或生产数据修复。

## 一、任务与基线

- **唯一施工依据：** PLAN V5.05 §4.2第一阶段步骤1.4；本批状态同步后更新为V5.06，仅更新进度、断点和下一项。
- **执行协议：** `tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md` V0.5。
- **起始main HEAD：** `e7b6ac6b6c38362a9de01c2518c027e82c52c481`。
- **能力：** `STD-R09｜证据追溯`；唯一策略表原始行序下一项为`STD-R10｜研究观察与笔记`。
- **计数：** 159/308 → 160/308；第一百四十批。

## 二、设计依据

- **B3稳定条款：** `B3-CL-STUDIO-001`、`B3-CL-ACC-001`；B3 V1.42当前定位第3.3节、第5.2节、附录C.2、第5.1节。
- **专业合同：** AGENT_CONTRACT、AGENT_PROFESSIONAL_CAPABILITIES_CONTRACT、API_TOOL_CONTRACT §10.4、DATA_CONTRACT、SECURITY_ACCESS_CONTRACT §12、PERSISTENCE_BINDING_CONTRACT、KALC。
- **证据关系：** 现有模型区分read_unit_evidence_links（阅读单元到材料证据，带原件Locator/Quote快照/字节验证回执）与claim_evidence_links（ClaimRevision到Evidence，supports/contradicts/contextualizes）；新ClaimRevision必须保留自己的精确证据关系。
- **发布边界：** Evidence on Demand从G5 PASS的Evidence Pointer读取发布链；私有候选证据仍是UNASSESSED，不能把私有候选查询混入G5发布读取。
- **第二步工程审计：** V5.04矩阵STD-R09行133；第四步独立复核行868；第四步II-2矩阵CSV-row-38，Blob `f9822bbd4ebcf3f0114fe118a06c1cb22baa7e9a`。
- **生产数据观察：** 第四步独立复核记录178条material_evidence中仅11条同时具备source_version_id/raw_item_id/reading_unit_id。其余记录尚未证明完整链路，不等于无效、损坏或永久缺失；禁止自动回填/删除/推断。

## 三、当前main工程事实

### 3.1 FE｜部分实现

- `apps/web/app/studio/StudioWorkbench.tsx` Blob `68369dce2026a6d193e994c1450b97eb5f8b9007`：主区展示材料snippet、来源引用、适用范围和反证/限制说明；抽屉只展示矛盾、未知、缺口及待验证来源候选。材料文字不是可回溯Evidence Link，没有从具体Claim/引用点击到read_unit/原件Locator的交互。

### 3.2 BE｜部分实现

- `packages/data-access/src/evidence-bridge-repository.mjs` Blob `fe5de842b9c0fb24dcb10b2ff237e89e633494dd`：提供`linkReading`和`linkClaim`写入方法。`linkReading`核验原件字节、UTF-8 byte range、quote/hash、SourceVersion/RawItem，并通过HMAC Attestation写入read_unit_evidence_links；`linkClaim`绑定精确ClaimRevision及supports/contradicts/contextualizes。没有对应的私有候选证据读取/遍历方法。
- `packages/data-access/src/lineage-read-repository.mjs` Blob `48a29a8e45e06256e470d350d447e54e1acc77e4`：只读从G5 PASS Evidence Pointer开始，读取Finding、World Object、Evidence和Source；不负责Studio私有候选证据。
- `packages/agent-runtime/src/evidence-on-demand.mjs` Blob `9388f91cb9f3aa3c0ecc244f0dacbda8362d8d18`：仅调用G5发布指针链；不得将其改成任意下层Evidence/Claim查询入口。
- `evidence-bridge-repository.linkReading`只接受`utf8_byte_range/v1`和`text/plain`；扫描页read_unit当前没有对应的证据关联接口。不得把扫描页只读回执伪装成文本byte-range链接。

### 3.3 DATA｜已有桥接表，Studio回溯投影未接

- Migration `supabase/migrations/20261102145410_mab_m2_evidence_bridge.sql` Blob `2026eee38c139d2befc22904e12b7d1726b1a65f`：候选桥接写入既有`evidence.read_unit_evidence_links`与`world.claim_evidence_links`，验证Owner/Project、Original、SourceVersion、RawItem、ReadRun、Locator、Quote、ClaimRevision及短时HMAC；文件明确标注candidate-only，须隔离验证及单独授权部署。
- `evidence.read_unit_evidence_links`保存read_unit、read_run、selected_extent、quote_snapshot_hash、link_version、extent_order、allowed_purpose和byte_verification_receipt；`world.claim_evidence_links`支持精确claim_revision_id和关系类型。
- 当前没有已定位的Studio私有候选Evidence只读API；`lineage-read-repository`只读G5发布指针，不能作为Studio私有候选回溯的替代。
- `read_model`的G5 evidence_pointers仍只服务已发布消费方；不得为了Studio预览而降低G5资格或把候选证据写入read_model。

### 3.4 E2E｜无法验证

- `tests/data-production/evidence-bridge.integration.mjs` Blob `b4d00920a1f522e6c4e1b32bc54a9e2c4552f2e2`和`tests/unit/private-evidence-binding.test.ts` Blob `0a05c569685907eb054f775d3d36fd9cf6f959e4`定义隔离字节核验、证据绑定、ClaimRevision、幂等和权限拒绝测试。
- 本批没有运行测试，也没有真实Owner从Studio结论点击到原件Locator并核对支持/反驳证据的E2E回执；保持`NOT_VERIFIED`。

## 四、施工准入结论

### 4.1 准入

**准入B线BE/DATA只读回溯与FE交互整改：复用既有证据桥，不新建证据库。**

1. 新增或补齐Owner/Project范围内的私有候选证据只读查询，直接读取`evidence.read_unit_evidence_links`、`world.claim_evidence_links`及其既有Evidence/ReadUnit/ReadRun/SourceVersion/RawItem/Source关系；按精确ClaimRevision返回，不跨Project。
2. Studio主张/引用改为带真实Evidence Link的可点击对象；回溯面板显示supports/contradicts/contextualizes、Evidence身份、ReadUnit/ReadRun、Locator/Quote快照哈希、原件SHA、SourceVersion/RawItem/Source和权利状态。
3. 点击定位调用STD-R08既有Owner受控原件阅读入口，按真实byte-range/page locator定位；缺少read_unit或locator时明确显示链路缺口，不生成假页码/假引用。
4. 保留ClaimRevision版本隔离：每个Revision读取其自己的evidence links；新Revision不得覆盖旧Revision的关系；更正必须生成新Revision/新关联。
5. 保留候选资格`UNASSESSED`；支持/反驳/语境化关系只表示研究关系，不等于Gate认可、事实确认或G5发布。
6. 私有候选读取API采用Owner/Project权限和`cache-control:no-store`，不暴露storage_ref、bucket/key、HMAC key或服务凭据。
7. Evidence on Demand继续只从G5 PASS Evidence Pointer起读；不扩张lineage-read-repository权限，不把候选证据并入发布read_model。

### 4.2 不准入/保持HOLD

- 不新增evidence、read_unit_evidence_links、claim_evidence_links或其他平行证据表；不新增Migration/Schema/RLS/GRANT/Storage权限，不在本批部署candidate-only migration。
- 扫描页read_unit尚无对应Evidence Bridge；不伪造文本byte-range，不新增bbox/扫描页关联schema，保持HOLD直至Locator/Quote/Attestation合同完整。
- 178条material_evidence中仅11条具备source_version/raw_item/read_unit完整关联的历史差异保持HOLD；不自动回填、不推断其余记录损坏/无效/缺失，不执行生产数据修复。
- 不签G1/G2/G3/G5，不把UNASSESSED候选提升为Evidence PASS或发布内容；85项NOT_VERIFIED、G229 G_HOLD_RETAINED及历史HOLD/DEFER继续继承。
- 不执行生产查询/写入、真实Owner LIVE_TEST、Gate、部署或任何生产行为。

### 4.3 Owner决策边界

- 本批私有候选证据回溯和既有关系呈现属于B3已定义能力，不新增Owner产品决策。
- 如需扩大跨Project访问、公开发布候选证据、修改Gate/权利规则、补写历史生产数据或部署candidate-only Migration，必须另行专项授权。

## 五、整改完成验收标准

1. 每个Studio可点击主张都能定位到真实ClaimRevision；没有ClaimRevision时明确显示为研究观察/材料陈述，不冒充正式Claim。
2. 每条证据关系准确呈现supports/contradicts/contextualizes，能回读精确Evidence/ReadUnit/ReadRun/Locator/Quote/SourceVersion/RawItem/Source。
3. ClaimRevision更正后，新旧Revision的证据关系分别保留；不覆盖历史。
4. 原件定位点击回到STD-R08受控阅读器；byte-range/quote/hash不匹配、缺失Source/Raw/ReadUnit或rights unknown时明确HOLD。
5. 私有候选保持UNASSESSED；G5 Evidence on Demand只显示G5 PASS发布指针，不读取未授权候选。
6. Owner/Project隔离、no-store、幂等、修订隔离、证据支持/反驳/语境化和缺失链路测试在真实隔离环境通过。
7. 对178条历史material_evidence的关联覆盖另行开展只读证据核查；不以自动回填比例作为本批验收条件。

## 六、本批执行记录与下一项

- 本批只读施工准入核验；没有修改源码、Migration、数据库、RLS/GRANT、生产数据或read_model，没有运行测试、Gate、部署或生产查询。
- **准入状态：** `ADMIT_B_LINE_PRIVATE_CANDIDATE_EVIDENCE_READ_TRACE_AND_STUDIO_INTERACTION; KEEP_G5_EVIDENCE_ON_DEMAND_SEPARATE; HOLD_SCANNED_PAGE_EVIDENCE_BRIDGE_AND_PRODUCTION_BACKFILL; KEEP_85_NOT_VERIFIED; KEEP_G229_G_HOLD`。
- **计数：** 160/308。
- **下一项：** `STD-R10｜研究观察与笔记`（唯一策略总表原始行序下一行）。
- **报告路径：** `tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百四十批1项施工准入核验报告_20261218_V0.1.md`。
