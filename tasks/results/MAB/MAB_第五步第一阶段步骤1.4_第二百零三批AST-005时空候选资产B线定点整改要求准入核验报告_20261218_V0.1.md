# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第二百零三批AST-005时空候选资产准入核验报告

- 日期：2026-12-18（UTC+8）；仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 执行依据：PLAN V5.74 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 起始main HEAD：`ff11463ffa76f925c2dd5a3f251186f4914e62df`
- 策略总表原始行：278；能力ID：AST-005；本批单项独立核验。
- 结论：`PARTIAL_ADMIT_B_TARGETED_FE_BE_DATA_SPACETIME_CANDIDATE_REMEDIATION_REQUIREMENTS_ONLY`。只准入B线定点整改要求，不授权代码、Schema或生产实施。

## 一、设计依据核验

1. 第四步I-3能力级B3反向审查矩阵CSV原始行8（Blob `b4d6bc5a50e94f3507e6c9508e3e4650b196be44`）将AST-005设计依据判为完整；能力要求为保存待验证的时间/空间候选主张。
2. 当前B3 V1.42 Blob SHA：`7a82f6410396a44193484311eafc095c3b4c95ee`。§3.3 S-03明确继承唯一D00—D05/L0—L5/G0—G5生产链、13类资产、来源/版本/定位/权利/用途/使用史与不可变修订；KEEP既有链，只对证实的接线断点最小ADAPT。
3. KALC当前Blob SHA：`ea96bd0c5519e2f2dd0470f67daf841489ea44d7`。§10定义spacetime_candidate保留原纪年、精度、地名、推断，地图几何不是事实；§16定义StudioAssetRevisionV1、13类资产和来源/依赖/权利/状态/验证字段及不可变修订。
4. DATA_CONTRACT当前Blob SHA：`b6ecd2cd57b3add5bf08e876c03ac79b50330595`。§7定义空间Claim的source_ref@revision、claim_kind、method_ref@version、valid_extent、control_basis、spatial_reference、accuracy_or_uncertainty、temporal_scope、epistemic_status、rights_and_qualification_refs和provenance；§7.1区分历史空间实体、空间主张、证据材料、来源版本及主张—证据关系。逻辑合同不等于已存在相同物理字段或写入服务。
5. 因此本项保持第5类“工程实现缺陷，但设计依据完整”，不转为设计缺项，也不以E2E未验证推定设计或工程全部不存在。

## 二、当前main代码/数据直接证据

- **FE：** `apps/web/app/studio/desk/ProjectNotebook.tsx` Blob SHA `b3c4b3b30293cf81ecb64b5ec0c8d98ca9538e04`。第8—10行Draft仅title/text/kind；第10行包含spacetime_candidate类型。第16—17行读取也只还原title/text/kind；第43行dirty判定只比较这三个字段；第91—92行保存仅提交`payload:{title,text}`。没有原始纪年、时间范围/精度、地名/替代定位、推断边界、认识状态或来源/证据编辑字段，也没有source_refs/dependency_refs提交。
- **API：** `apps/web/app/api/studio/assets/route.ts` Blob SHA `3e2720d3648262b4fb322f1cfd5ffd7c409220b8`。GET允许spacetime_candidate类型；POST透传payload、source_refs、dependency_refs至Repository，不承担专用时空字段校验。
- **BE：** `packages/data-access/src/studio-asset-repository.mjs` Blob SHA `ba22cff59f0da30ebebe5cf904586230bcbdc65b`。第5—6行注册13类资产；第32行将spacetime_candidate映射为hypothesis；第42—58行只做通用typed ref格式归一；第283—290行校验来源/依赖引用可解析，hypothesis缺来源时拒绝；未见本项专用payload schema/时空字段验证器或与历史空间ClaimRevision的typed link。
- **DATA：** 既有Studio通用`asset_heads/asset_revisions`可保存资产payload、来源/依赖引用和不可变修订；历史空间数据另有`world.historical_space_claims`及`world.historical_space_claim_evidence`等逻辑/物理对象。第二步审计指出两者未形成统一typed asset link，Studio资产payload未强制时空字段结构、CRS/认识状态与空间主张Revision绑定。不能把通用JSON可存储等同专用结构化能力已实现。
- **E2E：** 第二步矩阵与I-3审查记录为无法验证；未取得用户创建候选、绑定来源/证据、修订时间/空间精度并回读空间主张关系的真实E2E运行回执。本批不重复运行测试，不把测试定义当作运行PASS。

## 三、B线定点整改要求准入范围

**FE**
1. ProjectNotebook对spacetime_candidate提供专属结构化编辑、列表摘要和精确Revision回读。
2. 明确区分原始纪年文本、规范化时期/时间范围、时间精度；原始地名、替代定位/空间关系、定位精度；推断说明与边界；认识状态；来源/版本/locator。
3. 保留UNKNOWN/不确定/争议，不自动补齐年份、坐标或几何；无坐标的文字地名仍可作为候选内容保存，但不得伪装为几何主张。

**BE**
1. 在既有Studio Asset Repository上增加spacetime_candidate专用类型校验，拒绝字段错型、无效精度、无效引用、未知对象/Revision和越权项目访问；保持epistemic_class=hypothesis。
2. 复用现有来源/依赖解析、Owner/Project隔离、不可变Revision、expected_revision/CAS、幂等和失败关闭；不得建立第二资产Repository或第二Revision机制。
3. 明确spacetime_candidate Revision与历史空间ClaimRevision/证据对象的typed关联、版本快照和反向追溯。空间主张与证据关系必须区分supports/contradicts/contextualizes等语义；关联本身不证明证据有效。

**DATA/空间语义**
1. 普通文字位置、空间关系与GeometryClaim严格分型。只有实际提出GeometryClaim时，才按DATA_CONTRACT §7要求提供适用的source@revision、claim_kind、method@version、valid_extent、control_basis、spatial_reference/CRS、accuracy_or_uncertainty、temporal_scope、epistemic_status、rights_and_qualification_refs和provenance。
2. 缺少控制依据、CRS、误差/精度、有效范围、方法、来源版本、权利/资格或认识状态时，保持UNKNOWN/UNVERIFIED/HOLD；不生成坐标、不渲染确定几何、不把地图贴合当作验证。
3. 复用现有D/L/G与Studio资产真源；不创建第二套历史空间主张真源、第二资产库或新的并行生产链。

**合同交叉风险**
- KALC §16的source_refs规范形状与当前Repository通用typed ref形状的映射问题已在AST-003批次提出。本项引用同一来源合同，不另造字段格式；施工前须按统一受控适配解决并保留locator/version。该共享风险不据此推定AST-003与AST-005存在已验证依赖关系，E00继续待核实。

## 四、HOLD、依赖和验收限制

- G229=`G_HOLD_RETAINED`，保持`KEEP_G_HOLD_NO_RELEASE`；A_G=G；11领域关系E00未决，不推定无依赖。
- 本项不要求单独进行第三步能力级Production验证；这不等于生产PASS，也不解除全域G229或专业Gate限制。
- E2E=`NOT_VERIFIED`；后续实际施工完成后，至少需要真实隔离项目的候选创建、读取、修订、CAS冲突、幂等重放、来源/依赖失效阻断、项目隔离、文字位置与GeometryClaim分型、缺失CRS/控制依据/权利时失败关闭及空间ClaimRevision反向追溯验证。
- 本批只准入B线FE/BE/DATA整改要求；不授权代码/API/Schema/Migration/DB/RLS/GRANT/Storage/Runtime/生产数据/Provider/费用/部署操作。
- 不修改M5 D/L/G、Gate、Runner/Registry、历史空间真源或专业合同；若后续施工发现合同物理字段不足，先提交最小合同差异并按专业Owner授权处理。

## 五、策略总表与状态同步

- 仅写入AST-005当前B3稳定Mapping定位S-03、B3 V1.42版本及四个步骤1.4字段；保留原第5类分类、FE/BE/DATA“部分实现”、E2E“无法验证”、第三步状态和G229限制。
- 本批后正式累计277/308；策略表31项四字段全空，从AST-006（原始行279）及之后开始；部分写入行0。
- 下一项严格按策略总表原始行序为AST-006（原始行279）。
- 原子写入本报告、策略总表、progress、CURRENT、PLAN V5.75、AUTHORITY_INDEX；提交SHA由Git历史核验，不在本报告自引用。
