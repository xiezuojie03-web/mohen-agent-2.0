# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百四十四批 STD-R13 研究资料与权利查看施工准入核验报告

> 日期：2026-12-18（UTC+8）  
> 仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`  
> 本报告为施工准入核验，不表示任何来源已获得新的许可，也不代表生产权利配置或E2E通过。

## 一、任务与基线

- **唯一施工依据：** PLAN V5.09 §4.2第一阶段步骤1.4。
- **执行协议：** `tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md` V0.5。
- **起始main HEAD：** `1b2bdb435ccc29b2b11f16fe715e9b5ee8f43306`。
- **能力：** `STD-R13｜研究资料与权利查看`；策略总表原始行序上一项STD-R12已完成，本项为第144批；下一项STD-R14。
- **计数：** 163/308 → 164/308。
- **批次组织：** 单项核验。权利展示涉及来源版本、原件、Owner决策、用途和有效权利投影，必须与相邻的资产分类浏览独立判断，避免把“可读到材料”误当作“所有用途均获许可”。

## 二、设计依据与继承边界

- **B3稳定条款：** `B3-CL-STUDIO-001`、`B3-CL-ACC-001`；B3 V1.42第3.3节Studio工作面与第5.2节API/专业合同接线，以及第7—8章实现、隔离验证、真实运行和资格验收层级。
- **B3能力级审查：** 第四步II-2能力级B3反向审查矩阵CSV-row-42，Blob `f9822bbd4ebcf3f0114fe118a06c1cb22baa7e9a`；第二步V5.04工程审计矩阵STD-R13行；步骤1.2第八批路径定位报告STD-R13项。
- **专业权威：** `specs/KNOWLEDGE_ASSET_LIFECYCLE_CONTRACT.md`（KALC）；`specs/SECURITY_ACCESS_CONTRACT.md`；`packages/data-access/src/rights-actions.mjs`。SECURITY_ACCESS_CONTRACT当前标注`DESIGN_CANDIDATE_NOT_APPLIED`，不得把合同或迁移文件存在当作生产权限已激活。
- **唯一权利词典：** Blob `2b83bb95632da5decb016542dfe9dfb032e58eb2`；九动作：access_view、machine_read、retain、download、quote、display、adapt、redistribute、external_processing；四取值：allowed、denied、unknown、restricted；缺失动作=unknown。不得另建词典或从CC标签、Provider类别、来源类型推断许可。
- **关键语义：** KALC规定access_view仅表示本项目内部研究读取；unknown在该动作上不自动阻断，但项目归属、access_state、content_state、依赖解析和原件绑定仍须通过。该语义不授予quote、display、download、machine_read、retain、adapt、redistribute或external_processing；其他动作只有显式allowed才放行。

## 三、当前main工程事实

### 3.1 FE｜部分实现

- `apps/web/app/studio/StudioWorkbench.tsx` Blob `68369dce2026a6d193e994c1450b97eb5f8b9007`：研究材料卡显示类型、认识状态、来源，并显示许可/权利/内容可得性提示。
- `leadRights`数据来自`research_leads[].acquisition_candidate.provider_license_hint / provider_rights_hint / content_availability`，属于Provider元数据提示，不是Owner逐动作权利决定、SourceVersion不可变快照或当前有效权利投影。
- 无提示时界面显示`RIGHTS_UNKNOWN`，这是安全方向正确的保守空态；但目前没有九动作逐项矩阵、rights_evidence、permission_scope、SourceVersion快照、有效权利变更/撤回和缺项原因的统一展示。

### 3.2 BE｜部分实现

- `apps/web/app/api/studio/research-tasks/[id]/materials/route.ts` Blob `8ddf2bd68e8b8e53366e32b55947a5e0199515c9`：登录、任务Owner/Project guard和当前任务材料回读已存在；响应仅返回materials与researchLeads，没有逐来源rights_by_action/rights_evidence投影。
- `apps/web/lib/studio-task-material-read.ts` Blob `3d5491dfad88c26ed5c4565e58ef7cea8a7a2a4b`：按精确L0-L4对象/修订重验G0-G4及Agent/read用途；它是资格/当前材料复核，不等于完整的逐动作权利视图。
- `apps/web/lib/studio-research-read.ts` Blob `e1fa8bdf23076e275fff129212e2561fb200581c`：私有项目资产按`assetConsumptionDecision(...,"read")`执行用途判定；返回`externalProcessingAllowed:false`。原件投影目前标注`DECLARED_UNVERIFIED`，没有将SourceVersion权利矩阵交给Studio显示。
- `packages/data-access/src/private-source-registration-repository.mjs` Blob `537a42a356d3756d5842aa0bd067f8ddf1b12a9e`：已有Owner/Session事务保护的`lookup(originalId, token)`，读取`studio.private_source_registration`，校验精确Original/Project/SourceVersion/RawItem/Revision及rights_by_action、rights_snapshot、rights_evidence；但目前只在原件获取readback流程中使用，没有向Studio研究材料GET响应提供统一权利详情。
- `apps/web/app/api/studio/research-tasks/[id]/source-acquisition/route.ts` Blob `90e94d2fd76f710405320df3777cde20e2d91e6c`：GET只做上游原件/Storage诊断及是否已登记的状态回读，不返回逐动作权利矩阵。
- `studio-commons-acquisition.ts` Blob `755b7a2df885d80b387729ebef80d25ed15d1105`、`studio-shl-acquisition.ts` Blob `732acbc38599a82a6f5c72973cf1888d55d15863`：已有两个明确Provider的原件登记和精确SourceVersion rights_snapshot写入/读取校验；不能据此宣称通用来源权利服务已完成。

### 3.3 DATA｜部分实现

- `supabase/migrations/20261108110000_mab_m5_source_rights_actions.sql` Blob `6f3c9ce586a6f65cf0ce053216b0145b750718b1`：定义`source.sources.rights_by_action`、`rights_evidence`及不可变`source.source_versions.rights_snapshot`；注释明确该候选迁移只用于本地隔离库，生产应用另行授权。
- `supabase/migrations/20261122170000_m5_effective_rights_projection.sql` Blob `10f1e78668cd3ec2a82304fdf234ad98874feb10`：定义`source.effective_rights_by_action`并将其用于`studio.private_source_registration`返回投影。有效权利只允许由完整Owner决定证据支持的非拒绝/非受限动作扩展；不得覆盖版本快照中钉死的denied/restricted。
- `supabase/migrations/20261102105810_mab_studio_assets.sql`已有Studio AssetRevision权利/范围/访问字段；`rights-actions.mjs`提供唯一九动作归一与判定。
- 当前源码与Migration能够证明设计/实现构件存在，不能证明目标生产环境已应用全部迁移、Owner权利决定已完整登记，或所有来源均有精确SourceVersion权利快照。数据覆盖仍为部分实现，不准据此宣称权利底座生产PASS。

### 3.4 E2E｜无法验证

- `tests/data-production/private-source-registration-rights.test.mjs` Blob `c38d7f4f34b553ec6879c0397b245e62b25f9fd4`覆盖快照/有效权利一致、Owner显式决定证据、不得放宽pinned denied/restricted、不得降级已允许动作及结构错误拒绝；本批未运行。
- 未取得真实Owner登录态逐来源查看九动作、跨Owner/Project拒绝、撤权/有效期变化后刷新回读、Agent/Provider用途分离和未知权利失败关闭的Studio E2E回执；保持`NOT_VERIFIED`。

## 四、施工准入结论

### 4.1 准入

**准入B线应用层FE+BE定点整改：Studio研究资料逐来源权利视图与当前有效权利回读。**

1. 在现有研究材料只读链路上扩展权利投影，优先复用`GET /api/studio/research-tasks/[id]/materials`与`createPrivateSourceRegistrationRepository.lookup`；按当前Session、Owner、Project、精确Original/SourceVersion/AssetRevision读取，不以source title、URL或Provider名称进行模糊拼接。
2. 对有合法登记绑定的来源，显示唯一九动作及四取值、不可变SourceVersion快照、当前有效权利、rights_evidence、permission_scope、来源版本/时间和未知/撤回/受限/缺失原因；有效权利必须遵循既有`source.effective_rights_by_action`与KALC规则。
3. 对没有登记、没有精确版本、缺少权利证据或读取失败的来源，逐项显示unknown/UNKNOWN/HOLD；Provider license/right hints只能作为“来源提供方元数据提示”单独展示，不能覆盖或替代正式权利字段。
4. 对每项材料明确区分access_view与machine_read；不得把项目内部研究读取资格推导为quote、display、download、retain、adapt、redistribute或external_processing许可。
5. 权利变化后重新读取当前有效权利；SourceVersion rights_snapshot保持不可变。只有现有合同允许且存在完整Owner决定证据的动作扩展才显示有效allowed；pinned denied/restricted永不被扩宽。
6. 前端补齐加载、空态、部分权利、未知、撤回、过期、版本失配、FORBIDDEN和服务不可用状态；不把未知压缩为“无版权问题”或单一绿色许可徽标。

### 4.2 不准入/保持HOLD

- 不新增权利动作词典、第二套rights状态机、Schema/Migration/表/索引、RLS/GRANT或Storage对象；不直接写Owner权利决定或SourceVersion快照。
- 不改变`rights-actions.mjs`九动作/四取值、不从CC/Provider/来源类别/自由文本自动推断许可。
- 不放宽不可变SourceVersion快照；不允许pinned denied/restricted被后续决定覆盖；不把Owner内部研究授权外推为公开展示、下载、改编、再分发或外部Provider处理许可。
- 不以Studio材料读取资格、G0-G4、G5、AssetRevision保存状态或Provider诊断结果替代逐动作权利许可；权利许可、知识资格、Owner/Project访问是不同判断。
- 不执行生产Migration、数据回填、Owner权利标定/写入、生产DB/Storage查询或写入、测试、Gate、Runtime、Provider调用或部署；SECURITY_ACCESS_CONTRACT生产应用状态仍未证。
- 85项NOT_VERIFIED、G229 G_HOLD_RETAINED及其他HOLD/DEFER继续继承。

### 4.3 Owner决策边界

- 九动作权利词典、默认unknown/deny、不可变版本快照及显式Owner证据规则均已有权威合同和现有实现；本批不新增Owner产品决策。
- 若需新增许可动作、改变权利默认值、追认来源许可、放宽已固定拒绝或扩大跨Project/公众/Provider用途，必须另行取得Owner与专业权限授权。

## 五、整改完成验收标准

1. 每条显示的权利均绑定精确Source/SourceVersion/Original/AssetRevision及当前Project；没有精确绑定时显示UNKNOWN/HOLD。
2. 九动作完整呈现；缺失键按unknown；access_view与machine_read分开；其余动作只有显式allowed才能显示放行。
3. 每项权利可回溯rights_evidence、决定人、决定时间、依据/范围；没有证据不得仅凭rights字段自由文本显示许可。
4. 版本快照与当前有效权利分列；权利更新后旧SourceVersion快照不变，新投影能正确显示有效变化；pinned denied/restricted不可被放宽。
5. Provider提示与正式权利证据视觉/语义分离；用户不能误认为Provider许可标签就是平台授权。
6. 跨Owner/Project、无登记、撤权、过期、SourceVersion变化、服务不可用及未知字段均失败关闭；不泄露其他用户的来源权利记录。
7. 获授权隔离环境完成Owner正向、越权负向、九动作、缺失/unknown、Owner显式扩展、pinned denied/restricted、权利变化回读和Provider用途隔离测试；真实生产E2E另按专项授权验收。

## 六、本批执行记录与下一项

- 本批为只读施工准入核验；未修改源码、Migration、数据库、权限或Owner权利记录；未运行测试、生产查询/写入、Gate、Runtime或部署。
- **准入状态：** `ADMIT_B_LINE_FE_BE_RIGHTS_VIEW_REUSE_CANONICAL_RIGHTS_ACTIONS; HOLD_SCHEMA_PRODUCTION_AND_RIGHTS_MUTATION; KEEP_85_NOT_VERIFIED; KEEP_G229_G_HOLD`。
- **计数：** 164/308。
- **下一项：** `STD-R14｜研究缺口识别`（唯一策略总表原始行序下一项）。
- **报告路径：** `tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百四十四批1项施工准入核验报告_20261218_V0.1.md`。
