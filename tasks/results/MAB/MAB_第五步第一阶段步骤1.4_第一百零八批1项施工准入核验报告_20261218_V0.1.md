# MAB第五步第一阶段步骤1.4｜第一百零八批 WAT-011 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 起始HEAD：`b503f0d6bf3625bba277f9ad463a438a69aa607c`
- 执行依据：PLAN V4.72 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：WAT-011｜作品依据查看
- 步骤1.4计数：114/308 → 115/308
- 策略总表原始行序下一项：WAT-014｜收藏作品

## 1. 核验结论

**ADMIT_A_DESIGN_ONLY_LIMITED**

WAT-011属于第4类“设计依据部分覆盖”。B3 W-01已经定义章节/出处与EvidenceDrawer，当前WatchGallery也有“依据”和“参考资料”侧栏；但公开原件、L1 ReadUnit、Claim/Evidence聚合回查、精确来源定位和返回链尚未形成完整、可执行的能力合同。该缺口在六项B3设计依据分类冲突复核报告§3.3中已明确裁决，不属于第7类专项证据不足。

当前代码只展示媒体证据元数据和`beat.provenanceRefs`文本字符串；原件详情明确提示尚未开放。公开作品集合API仅返回当前合格WorkRevision内容，没有公开来源/原件/Claim/Evidence聚合读取API。Studio私有资产报告不能直接复用于公众WATCH。

**仅准入A线设计补充。** 保留已有章节/出处/EvidenceDrawer、WorkRevision、Evidence Bridge和Source/ReadUnit/Claim/Evidence真源；不重复补图，不另建证据数据库，不准入代码/API/Schema/权限/Storage/生产施工。G0/G1/G5与rights限制保持。

## 2. 继承的能力级分类与设计依据

- 六项B3设计依据分类冲突与统一裁决报告，Blob `d0463abe6784a39f38703b4cb3d66f336cdb04a0` §3.3：WAT-011第4类；B3 §3.6 W-01/原§11.8.6已定义章节、出处和EvidenceDrawer，但公开原件、ReadUnit、Claim/Evidence聚合回查未完整定义。第五批C的第7类只说明专项领域01/02未取得直接证据，不改变全平台第4类。
- B3 V1.42，Blob `7a82f6410396a44193484311eafc095c3b4c95ee`：§3.6 W-01规定作品世界、章节/依据呈现、精确WorkRevision、当前PublishedPointer及G5/rights逐请求检查；§3.7 C-04规定跨面来源白名单与返回锚点；原§11.8.6要求章节/出处和EvidenceDrawer。
- KALC，Blob `ea96bd0c5519e2f2dd0470f67daf841489ea44d7` §4—§7：Source/SourceVersion/RawItem/ReadUnit、Evidence/Claim及WorkRevision/PublicationSnapshot状态与权限边界；公众WATCH只能消费当前合法已发布WorkRevision的轻量图文/出处，不得穿透Studio项目内研究权限。
- SECURITY_ACCESS_CONTRACT，Blob `98839d2246689c31f6afcf36870119ff75db1802` §12.3—§12.4：对象Owner、会话、用途、scope和授权状态必须由服务端校验；撤回/失权阻止后续读取和缓存复用；WATCH对象按精确WorkRevision及consumer隔离。
- G0—G5 MACHINE_GATE_CONTRACT V3.1，Blob `46b3d5a5eb0dc162b1c4c1ca88cb8fb53004c192`：G0逐动作权利（读取/保存/公开展示/再分发等）独立；G1 ReadUnit读取质量与用途限定；G5区分visual_stage与agent消费者，展示资格不能从引用资格推导。

## 3. 当前main工程证据

- `apps/web/app/watch/WatchGallery.tsx`，Blob `51ba93eb8ba40059a040885e0b1949223c2c60a9`：侧栏“依据”仅在存在media时启用，显示`mediaEvidence`中的媒体元数据；“参考资料”显示`beat.provenanceRefs`文本字符串，并明确提示“原件详情尚未开放”。没有从引用定位到ReadUnit、Claim/Evidence或原件页/段落的结构化回查。
- `apps/web/app/api/works/published/route.ts`，Blob `4c5414668941eb72b46f055442211ff4c46e1908`：只返回`listWatchEligible()`合格作品集合；未提供公开Evidence/ReadUnit/Claim聚合读取API。
- `apps/web/app/api/studio/assets`私有资产报告路径受Studio项目授权约束，不能作为公众WATCH的来源/原件接口；不能暴露StudioResearchRead、Storage Key、私有签名URL或未授权原件字节。
- B3 §19.7.2明确区分L1 `ReadUnit`（D01技术读取单元，read_unit_id）与L2 `ReadingUnit`（D02专业阅读单元，reading_unit_id）；WAT-011的原件定位必须使用正确L1 ReadUnit身份，若同时展示L2阅读单元须保留两个不同类型的TypedRef，不得混用。

## 4. A线准入范围

仅补充WAT-011公开证据回查合同，定点完善B3 §3.6 W-01/§3.7 C-04及WATCH EvidenceDrawer接口定义；与KALC、SECURITY_ACCESS_CONTRACT和G0—G5合同保持一致。至少覆盖：

1. **可追溯对象链：** 定义`WorkRevision@rev → Chapter/Beat@rev → ClaimRef → EvidenceRef → SourceVersion@rev → L1 ReadUnit@rev → RawItem/Original locator`；每条关系具有稳定TypedRef、Revision、关系类型（supports/contradicts/contextualizes等）、来源版本、精确定位、状态和权利信息。不得用自由文本字符串代替结构化对象身份。
2. **L1/L2身份隔离：** L1 `read_unit_id`指向D01技术读取单元；L2 `reading_unit_id`指向D02专业阅读单元；二者不得共表、共字段或凭相同字符串互认。Evidence与Claim各自保持D02/D03语义，不能把ReadUnit本身当作历史主张或G资格。
3. **公开读取投影/API：** 定义只读、按精确WorkRevision/Chapter/Beat聚合的PublicWatchEvidenceView及其请求/响应字段、分页/缺项和回执；每次由服务端校验PublishedPointer、Owner/Revision、consumer=visual_stage、purpose/scope、G0/G1/G5及当前rights。优先复用既有Evidence Bridge/Source/ReadUnit/Claim/Evidence，不新建第二套知识真源。
4. **公开原件权限：** 区分引用/书目展示、短摘录、原件页图展示、下载、保存和再分发等动作；只有G0当前明确允许display且G1 ReadUnit对该用途有效、G5 visual_stage通过时才可呈现原件。仅允许引用时只显示合法元数据/引用，不展示原件；不得因媒体已绑定或曾有PASS推导当前公开权。
5. **EvidenceDrawer体验：** 从当前章节/beat/Claim明确进入，展示来源身份、版本、作者/形成时间、引用、Evidence关系、ReadUnit定位、原件可用性、权利/资格状态及不确定/冲突边界；打开/关闭后返回同一WorkRevision、章节、beat和阅读位置，不将来源陈述直接标为史实。
6. **异常状态：** 至少区分无出处、无Claim/Evidence关系、ReadUnit缺失、原件仅可引用、原件无展示权、来源/Revision过期、rights撤回、G1/G5不匹配、服务暂不可用。禁止降级为无版本字符串或私有原件URL；撤权后阻断新读取与缓存复用。
7. **API/权限/持久化边界：** 公开WATCH只读投影不得调用Studio私有资产报告或StudioResearchRead；不向浏览器暴露Storage Key/私有签名URL；定义服务端审计与请求关联字段、最小返回字段、幂等/错误码和缓存失效。任何新Route须先在API_TOOL合同中冻结，不在本批实现。
8. **验收边界：** 精确WorkRevision与章节引用、Claim/Evidence双向关系、ReadUnit精确页/段落/图幅定位、G0仅引用权/无display权、G1用途不匹配、G5 visual_stage拒绝、跨Owner、旧Revision、来源撤权、ReadUnit缺失、Evidence冲突、返回锚点恢复及缓存不复活等正反用例。

## 5. 不准入与专业限制

- 不准入B线：不修改WatchGallery、API Route、Evidence Bridge、Source/Claim/Evidence/ReadUnit Repository或任何生产代码。
- 不准入Schema/Migration/RLS/GRANT、Storage、公开URL、生产数据、Runtime、Provider、费用或部署；不访问生产DB/Storage，不运行测试。
- 不建立第二套Evidence/Claim/Source数据库，不复制私有Studio原件到公开存储，不把书目/引用权扩大为原件展示/下载权。
- 85 NOT_VERIFIED、79 RELATION_CONFIRMED_PRODUCTION_EVIDENCE_HOLD、G229 G_HOLD_RETAINED及G0/G1/G5/rights专业Gate继续保持；真实用户从作品依据进入原件/ReadUnit/Claim/Evidence并在撤权后拒绝的E2E仍未验证。

## 6. Owner决策边界与自检

- 本批不预设新增Owner决策；仅复用已批准的Source/Evidence/Claim/ReadUnit真源和既有权利/Gate政策。任何新增公开原件权利、跨项目授权或数据复制须另行授权。
- [x] 保留已覆盖的章节/出处/EvidenceDrawer，不重复设计。
- [x] 明确公开原件、ReadUnit、Claim/Evidence聚合回查和精确返回的缺口。
- [x] 严格区分L1 ReadUnit与L2 ReadingUnit；不暴露私有Studio资产/Storage。
- [x] 仅准入A线设计补充；未准入代码/API/Schema/权限/Storage/生产操作。
- [x] 下一项按策略总表原始行序为WAT-014｜收藏作品。