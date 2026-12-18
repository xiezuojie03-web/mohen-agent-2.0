# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百五十九批 ADM-009/011/012 三项施工准入核验报告

> 日期：2026-12-18（UTC+8）｜仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`
> 本批按原始策略表连续顺序核验三项Admin内容/知识资产浏览能力。ADM-009/011为生产证据HOLD，ADM-012为A线设计补充；三项分别裁决。

## 一、任务与基线

- 唯一施工依据：PLAN V5.24 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5。
- 起始main HEAD：`0e7327eac3534b51bd000f19a64a95b0d1ab65b5`。
- 能力：ADM-009｜公开目录管理；ADM-011｜知识资产列表；ADM-012｜知识资产详情。
- 计数：188/308 → 191/308。
- 设计来源：B3 V1.42 Blob `7a82f6410396a44193484311eafc095c3b4c95ee`；Admin屏幕级施工补充V1.0 Blob `adf2b93171b418bdfec640851cbcc23637a21012`；Admin治理对象权限与审核发布技术规范V1.1 Blob `8d450b80587941fea26168f36cf63142d85b8a8a`；SECURITY_ACCESS_CONTRACT §12.3 Blob `98839d2246689c31f6afcf36870119ff75db1802`；API_TOOL_CONTRACT §10.5 Blob `f21fdd2c134726bda7adfae4b25fd6a183438942`。

## 二、ADM-009｜公开目录管理

- **FE：已实现。** AdminWorkbench的已发布作品列表、精确Revision观看入口及下架入口已存在。
- **BE：已实现。** `/api/admin/publications`提供已发布列表和显式run_due；`/api/admin/publications/[id]/unpublish`调用正式撤回链；正式发布/撤回服务已存在。
- **DATA：已实现。** publication.published_pointers是唯一发布真值；PublicationSnapshot与withdrawals保留发布/撤回历史。
- **E2E：未验证。** 真实生产作品发布后进入公开目录、WATCH按精确指针消费、撤回后立即失效的完整闭环未运行；沿用第三步86项/85触发/G229/79关系限制。
- **结论：** `KEEP_PRODUCTION_EVIDENCE_HOLD_NO_NEW_TASK`。现有代码和隔离环境证据不等于真实生产PASS；不重复施工，不触发生产发布/撤回。

## 三、ADM-011｜知识资产列表

- **FE：已实现。** `KnowledgeChainAssets.tsx`与`KnowledgeAssetInspector.tsx`已有按知识类型浏览、检索、分页、资格状态和资产详情入口。
- **BE：已实现。** `/api/admin/knowledge`按kind/q/limit/offset读取资产，`admin-knowledge-assets.ts`按知识kind查询多类真源并返回分页和资格摘要；`/api/admin/assets`提供资产管理读取。
- **DATA：已实现。** 各类知识资产源表、AssetRevision、资格状态和引用字段已有；不同知识kind保持原有真源，不另建库。
- **E2E：未验证。** 未取得真实Operator在生产环境跨知识kind完整浏览、检索、分页并核对来源/权限/资格/撤回状态的端到端回执。
- **结论：** `KEEP_PRODUCTION_EVIDENCE_HOLD_NO_NEW_TASK`。保留现有FE/BE/DATA实现，不重复施工，不将列表/API存在视为生产真实数据和资格闭环PASS。

## 四、ADM-012｜知识资产详情

- **设计：部分覆盖。** B3 V1.42的A-02/C-04、Admin治理规范V1.1和SECURITY_ACCESS/API_TOOL合同规定资产身份、Revision、权限/资格和治理边界；但详情页面各区块字段、跨域汇总、交互和未知/失败语义未形成完整稳定合同。
- **FE：部分实现。** `KnowledgeAssetInspector.tsx` Blob `dbfa76f0589dff5d9e8bbdd07e584744b6b81464` L165-L206展示payload、source_refs、dependency_refs、backlink/consumption摘要、rights_by_action、permission_scope、validation、freshness、Revision历史和UseEvent；未形成原件/ReadUnit、Evidence/ClaimRevision、跨域权利与影响的完整详情投影。
- **BE：部分实现。** `/api/admin/knowledge/asset` Blob `2dcc59da387da685a94efd0bf36c1fe9a221d799`返回单条资产原始字段和资格标签；`/api/admin/knowledge` Blob `c2c05ec51cf5a9e3516e5b8092d13ae1ff294604`提供类型列表和分页；`admin-knowledge-assets.ts`按kind读取不同资产源，没有完整跨域详情聚合服务。
- **DATA：部分实现。** Asset/AssetRevision、source_refs/dependency_refs、rights_by_action、permission_scope、UseEvent、validation/freshness等字段存在；完整来源/证据/ClaimRevision/权利/影响关系须依其各自真源，不能将引用摘要当作已验证关系。
- **E2E：无法验证。** 未取得真实Operator打开单个资产，查看精确Revision、原件/ReadUnit、Evidence/Claim、资格/权利、历史和授权范围的完整回执。
- **结论：** `PARTIAL_ADMIT_A_KNOWLEDGE_ASSET_DETAIL_CONTRACT_SUPPLEMENT_ONLY; HOLD_B_LINE_UNTIL_A_REVIEW`。仅准入A线补齐详情字段、来源、证据、主张、权限/资格、历史、审计和交互合同；详情页只链接ADM-014—017专属能力，不复制其来源追溯、关系查看、权利矩阵或失效影响功能。完成独立复核后再判断B线。

## 五、统一限制与下一项

- 本批只读准入核验；未修改应用源码、数据库、Schema、权限、生产数据或部署。
- ADM-009/011保持生产证据HOLD，不重复施工；ADM-012仅准入A线，不进入B线。
- 不新增资产/证据/关系/权利/影响Schema或第二知识库；不将空引用、无回链或未知权限解释为无依赖或有许可。
- ADM-014—017各自保持独立能力边界，ADM-012详情页只提供入口与摘要，不复制其功能。
- 85项历史触发继续NOT_VERIFIED；G229继续G_HOLD_RETAINED；79项关系既有限制及E00待核实继续。
- 计数：191/308。
- 下一项：`ADM-018`，按唯一策略总表原始行序继续。
- 报告路径：`tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百五十九批3项施工准入核验报告_20261218_V0.1.md`。
