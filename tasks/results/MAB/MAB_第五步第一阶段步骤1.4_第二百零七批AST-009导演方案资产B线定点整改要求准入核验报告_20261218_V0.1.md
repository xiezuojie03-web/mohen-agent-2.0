# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第二百零七批AST-009导演方案资产准入核验报告

- 日期：2026-12-18（UTC+8）；仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 执行依据：PLAN V5.78 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 起始main HEAD：`cf4f8a2670f02699e1e3d95df8f6354a69d97d4a`；策略总表原始行284；单项独立核验。
- 结论：`PARTIAL_ADMIT_B_TARGETED_FE_BE_DATA_DIRECTOR_PLAN_REVISION_AND_SELECTION_REASON_REMEDIATION_REQUIREMENTS_ONLY`。仅准入B线FE/BE/DATA定点整改要求；86 NOT_VERIFIED及G229 HOLD原样继承，不授权代码、Schema、RLS或生产实施。

## 一、设计依据核验

1. 第四步II-1能力级B3反向审查矩阵CSV原始行31（Blob `ac7a7a588f87de50ee4d0dd74717068da0b1c2bc`）判定AST-009设计依据完整，原审查定位为B3 V1.39 §11.5.4/§11.5.8及KALC §10/§16 director_plan；当前版本迁移至B3 V1.42 §3.3 S-04。B3-CL-UX-001仅是全局视觉参数稳定条款，不是DirectorPlan能力专属条款ID，本项不将其记为稳定Mapping ID。
2. 当前B3 V1.42 Blob SHA：`7a82f6410396a44193484311eafc095c3b4c95ee`；当前能力级定位为§3.3 S-04，明确DirectorPlan绑定同一Project、delegation、Root及服务端research snapshot/source refs；KEEP现有DirectorPlan/Work/Revision服务，补齐缺失绑定和语义，不建第二导演方案系统。B3-CL-UX-001不作为本项能力级稳定条款ID。
3. KALC当前Blob SHA：`ea96bd0c5519e2f2dd0470f67daf841489ea44d7`；§10/§16定义director_plan为H1/H2/H3来源、导演选择、节拍及合法参考的专属资产，且与普通StudioAsset通用保存分离。
4. 第二步工程审计矩阵V5.04#L324及步骤1.2第十一批代码路径报告L23定位当前FE/BE/DATA代码。设计依据完整不代表工程链已闭合或Production已通过。

## 二、当前main直接代码核验

- **FE：** `apps/web/app/studio/StudioWorkbench.tsx` Blob SHA `68369dce2026a6d193e994c1450b97eb5f8b9007`。L2101—L2159显示A/B方案比较、预览和用户显式采纳入口；尚未形成选择理由输入/持久化及统一Revision历史入口。预览与采纳已有区分，不应把预览误作U2采纳。
- **ResearchPlan区别：** `apps/web/app/studio/desk/ResearchPlan.tsx` Blob SHA `594cb10fb2f63aeeee2206f3592090ec29091aaf`是研究计划/委托入口，不等于DirectorPlan，不得把其计划保存/恢复功能冒充导演方案资产。
- **BE创建：** `apps/web/app/api/studio/director-plans/route.ts` Blob SHA `0068479978294530389c254bfa7271abdef87f35`；创建路径校验Project/Delegation，服务端读取项目真实材料，要求外发grant、研究snapshot hash和source refs。
- **BE读取/选择：** detail GET Blob SHA `81023702a9268c40e3f0a9210a2a978aad189403`；select POST Blob SHA `02551f77467466d0ee0797e1e4d0f7fbd8115f09`，输入为which和delegation_id。
- **服务：** `apps/web/lib/studio-director.ts` Blob SHA `9255fb5db8b26596b04df3bdd04be5a323684db3`。L70—L118校验Project Owner、ACTIVE状态、Delegation/Root及研究snapshot/source refs并写入`public.director_plans`；L138—L168选择服务读取A/B并生成beats，随后只更新`selected`和`beats`，未见selection_reason持久化。
- **DATA：** `public.director_plans`保存planA/planB/facts/finding/selected/beats、Project/Delegation/Root、source_ids和research_snapshot_hash/source_refs；`studio.director_plans`另有H1 discovery refs、H2 decisions/alternative reasons、H3 beats、media refs和依赖投影。当前未证明两模型共享同一canonical plan_id/revision链；选择理由与来源快照的跨版本一致性回读不足。
- **E2E/Production：** 测试定义和脚本存在，但未取得真实A/B生成、选择理由持久化、研究快照/来源版本回读、节拍/四面板续接的Production E2E回执。

## 三、B线定点整改要求准入

**FE**
1. 在A/B比较中显示精确plan_id/Revision、Project/Delegation/Root、研究snapshot/source refs、方案差异和未选方案。
2. 用户显式采纳时提供并保存选择理由、替代方案判断；显示采纳回执、Revision、冲突/失效/权限HOLD状态。
3. 预览不等于采纳；只有显式U2采纳后才能进入H3节拍/四面板，未选方案及其比较记录继续保留。

**BE**
1. 保持Project、Delegation、Root、服务端研究snapshot/source refs与逐次外发授权校验；外部LLM调用不得绕过grant、预算或用途限制。
2. 选择接口必须持久化selection_reason、精确Plan Revision和用户采纳事件；按现有合同实现CAS/幂等/冲突恢复，不能仅更新selected/beats后丢失理由。
3. H1发现、H2导演判断、H3节拍保持分层；导演选择不能改写历史事实、证据资格或来源许可。

**DATA**
1. 明确`public.director_plans`与`studio.director_plans`唯一canonical plan identity/revision链；若一方为另一方的投影，必须有明确typed relation和版本映射，不允许两套独立真源。
2. 统一A/B候选、facts/finding、H1 discovery refs、H2 decisions/alternative reasons、H3 beats、研究snapshot/source refs、selection_reason及依赖的精确Revision回读。
3. 不新建第三套DirectorPlan表或第二方案引擎；保留WorkRevision唯一正文真源。Schema差异、studio.director_plans RLS/权限与跨会话恢复分别受H-02/H-06/H-08约束，本批不授权变更。

## 四、限制与验收

- 86=`NOT_VERIFIED`/`CURRENT_SOURCE_SEARCH_EXHAUSTED_KEEP_NOT_VERIFIED`；G229=`G_HOLD_RETAINED`/`KEEP_G_HOLD_NO_RELEASE`；A_G=G；11领域E00待核实，不推定无依赖。
- 第三步AUDIT_COMPLETE_WITH_HOLDS不等于本项PASS；必须取得真实Production DB身份映射、主体/对象/Revision、请求、Runtime/Receipt和终态回执后，才可按原条件定点复核。
- E2E=`NOT_VERIFIED`；实际施工后须验证Project/Delegation/Root/来源快照绑定、A/B方案生成、用户选择理由持久化、未选方案保留、CAS/幂等/冲突恢复、精确Revision历史、节拍/四面板接续、跨Project隔离、外发grant/预算/权利失败关闭。
- 正式独立Reviewer签署及Owner阶段验收仍PENDING；内部第二轮复核不得冒充正式独立签署。
- 本批不授权代码/API/Schema/Migration/DB/RLS/GRANT/Storage/Runtime/生产数据/Provider/费用/部署操作；未运行测试/E2E、未调用Provider。

## 五、策略表与状态同步

- 仅写入AST-009当前B3 V1.42 §3.3 S-04章节定位及四个步骤1.4字段；能力专属稳定条款ID仍按策略表占位字段保留，不将B3-CL-UX-001误作能力Mapping；保留第5类、FE/BE/DATA部分实现、E2E无法验证、86 NOT_VERIFIED、G229 G_HOLD及A_G=G。
- 本批后正式累计283/308；策略表25项四字段全空，从AST-011（原始行285）及之后开始；部分写入行0。
- 下一项严格按策略总表原始行序为AST-011（原始行285）。
- 原子写入本报告、策略总表、progress、CURRENT、PLAN V5.79、AUTHORITY_INDEX；提交SHA由Git历史核验，不在本报告自引用。
