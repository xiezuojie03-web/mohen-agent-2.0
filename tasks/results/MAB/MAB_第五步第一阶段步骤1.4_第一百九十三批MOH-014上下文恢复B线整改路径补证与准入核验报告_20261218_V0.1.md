# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百九十三批MOH-014上下文恢复B线整改路径补证与准入核验报告

- 日期：2026-12-18（UTC+8）；仓库：xiezuojie03-web/mohen-agent-2.0；分支：main
- 执行计划：PLAN V5.62 §4.2第一阶段步骤1.4；起始main HEAD：4fc97b3a55a2ba3dfa9614ffcce02b338895c60a；协议：TASK_EXECUTION_PROTOCOL V0.5
- 批次：MOH-014｜上下文恢复（策略总表原始行258）
- 最终分类：第5类“工程实现缺陷，但设计依据完整”；责任主线B｜工程缺陷定点整改要求。
- 本批性质：B线整改要求核验与源模块恢复能力边界确认，不是代码/Schema/DB/RLS/GRANT/Runtime/生产施工授权；未修改应用代码、API、Schema、Migration、权限、Storage、生产数据、环境变量或部署；未运行测试/E2E/生产操作；未调用Provider、未产生费用。

## 一、能力身份、设计依据与前序审查

- 当前策略总表、第二步主判定矩阵row258及第四步II-1矩阵row20均将MOH-014定义为“上下文恢复”；第四步分类为第5类，执行方初审完成、待第二轮独立Reviewer。第九批路径报告V0.1曾将MOH-014错写为“用户确认后执行”，现由V0.2纠偏；本批以纠偏后的能力ID/名称和路径为准。
- B3 V1.42 §11.7.10定义P-03兴趣脉络/继续体验/我的旅程Live服务缺口合同；ResumeItem、CheckpointRef、RecoveryContext、RecoveryAttempt只保存源对象TypedRef、精确Revision、Checkpoint引用、合法ReturnAnchor和最小恢复摘要，源模块继续拥有真实会话/任务状态，目标端恢复时重新核验身份、Owner、Project、Revision、资格、权利和撤权。
- B3 V1.42 §11.7.11定义P-03本地施工级技术合同，明确新增表/Route仅为目标设计，不代表当前存在或已获生产DDL/RLS/GRANT授权；复用identity/Principal、PersonalDataGrant、typed_ref_registry、write_receipts及G3 Save/Collection/Note/Tag；EXP/WATCH/Studio任务、Session、Checkpoint继续由源模块持有。
- B3-CL-ACC-001是“设计完成、代码存在、隔离验证、真实运行、生产验收、专业Gate及Owner签收层级”的证据/验收稳定条款，不可将其误读为Resume运行PASS。具体恢复语义仍以B3 §11.7.10—§11.7.11和下列专业合同为准。
- MOHEN_PRODUCT_EXPERIENCE_CONTRACT V1.8 §7.4要求Resume关联明确目标对象/修订、来源工作面、Checkpoint和返回锚点；源工作面拥有真实状态，目标端恢复时重新核验对象、主体、权限、权利和资格；失效对象不得自动复活。
- EXPERIENCE_CONTRACT V2.2 §9.3区分ContextEnvelope、TaskReceipt、Agent Context Projection、DelegationEnvelope/ExecutionReceipt/Checkpoint、API transport和Physical binding；ContextEnvelope不是权限凭据，TaskReceipt是用户可理解的任务投影，不等于专业执行回执或Gate决定。§9.4明确设计合同不证明当前数据库/API/Owner隔离/Checkpoint恢复已实现。
- PERSISTENCE_BINDING_CONTRACT V2.1 §6.1规定ResumeItem/RecoveryContext只索引源模块Checkpoint和最小恢复摘要；源模块继续拥有真实状态，目标端重新核权。§6.5规定相关新增字段/索引/表/RLS及恢复状态仍须后续授权工程验证。
- API_TOOL_CONTRACT §10.1明确Personal Space逻辑操作包括PersonalExperience/Resume读取与恢复申请，但当前仓库未发现专属Personal Space领域Route；这些是目标API合同，不等于当前Live实现。
- SECURITY_ACCESS_CONTRACT §12.1—§12.5要求主体、账户、Project/Owner、动作、purpose/scope、PersonalDataGrant有效期与撤回状态分离判断；默认DENY，撤回后阻止后续读取/推断/外传和缓存复用。恢复不能依赖客户端提交的Owner或历史导航参数。

## 二、当前main FE直接证据

### 1. Personal Space Live继续体验明确HOLD

- apps/web/app/personal/PersonalSpaceWorkbench.tsx（Blob c9028c9c460d20bc3581cd1ec7f433fffce2feff）L368-L370将continue区域呈现为LiveResumePanel入口；L429-L443明确显示“未接入HOLD”，不是已接入的Live ResumeItem列表。
- apps/web/app/personal/components/ResumePanel.tsx（Blob 7fc90c03a39391a3119a668e2c9bba416c54b7fe）L9-L12明确为STC-04 P-03继续体验Demo组件，读取PersonalDemoSnapshot中的resumes，不能证明Live Resume服务。
- apps/web/app/watch/components/WatchResumeCard.tsx（Blob 31d4abf33d004078fcaee8e0f46171754a738e5e）L1-L6明确该卡仅展示当前DemoSession内用户打开过的作品；Live观看进度W-02/API-081未解除前不出现，且WATCH Resume与Personal Space Resume是不同业务域。
- apps/web/app/components/MohenHost.tsx（Blob dc02569d74e38bcf29cd48ebc1ba82385cd8d872）L270-L321的交接/返回面板仅Demo呈现；Live保持HOLD。返回按钮存在不代表完整页面情境已恢复。

### 2. BE：Host只有Demo交接和path级返回

- apps/web/app/lib/mohen/host-context.tsx（Blob 725a7b80f755af1176f96c0351d80ec5cf2ccbeb）L349-L386：requestHandoff在非DEMO模式直接return；DEMO创建ContextEnvelopeV1/DemoHandoffRecord；returnToOrigin只读取returnAnchor.path并执行router.push。
- 没有在上述Host路径中发现Live ResumeItem读取、恢复申请、目标端重新鉴权、恢复尝试持久化或接收Receipt调用。
- apps/web/app/api/studio/research-tasks/[id]/resume/route.ts（Blob 888a91a9211c00ef780db2b4dc89206d20c937a9）L12-L58确实存在POST续跑Route：只接受status=hold的Studio ResearchTask，读取可信Session并调用resumeResearchTask；额外预算不能由客户端直接增加。它是Studio任务续跑，不是跨工作面Personal ResumeItem。
- M5 D01—D05 resume-authorizer（Blob分别为76c1f665032ceabac838b12192987a744579dd89、203a4fa37b448a7b141147ef0b992989396e1d87、c9981703fc67edcae0db154939b285f701446d0a、3007f92716271188f977cbc9303d93182f801a77、2f012abab9594e1827782fd297ec3b82c3cacdd4）是上游阶段通过相应G资格后签发的一次性阶段执行授权；它们恢复的是M5源模块的特定ProductionRun，不是全局Personal Resume服务或跨工作面上下文恢复。
- 当前Git树中的apps/web/app/api/personal/**仅有access、action-notes、collections、grants、principal、saves、tag-assignments、tags等路由；未发现Personal Resume/ResumeItem路由。API_TOOL_CONTRACT §10.1对此也明确记载。

### 3. DATA：DemoSession与类型定义不等于持久Resume

- apps/web/app/lib/mohen/demo/demo-session.ts（Blob 0730af876ba2d6e7d666694ca06daa2433444b1a）L91-L110、L168-L190只在当前Tab sessionStorage读取/写入handoffTrail；没有Live RecoveryAttempt/ResumeItem持久化。
- apps/web/app/lib/mohen/types.ts（Blob 270a8e7bf99a74d9dd7b34fabc84a68c5217dc1c）L36-L67定义ReturnAnchor的viewKey/cardId/cursor/scrollOffset/panelState和ContextEnvelope的expiresAt/invalidatedAt等字段；当前Host恢复仅使用path，未见完整视图状态恢复或过期/失效校验。
- apps/web/lib/personal-api.ts（Blob dab1d3f3224b5761745cd582a53c092a687d0020）提供Personal对象通用Session/Token/Owner/TypedRef/幂等工具，不包含Resume领域服务。
- packages/data-access/src/personal-objects-repository.mjs（Blob ec51fbb6d084a3d3e49928978c55ec4bf94a8121）当前承载PersonalSave、PersonalCollection、PersonalActionNote、Tag及其关系；未承载ResumeItem、RecoveryContext或RecoveryAttempt。
- 因此，现有M5 Studio task resume、D01—D05阶段续跑、WATCH DemoResumeCard和Personal DemoResumePanel分别保留其源域语义；不得合并成一个虚构的全局Resume数据库或把Studio任务状态复制到Personal Space。

## 三、FE/BE/DATA差异与B线整改要求

| 层 | 当前状态 | 已核实缺口 | 整改要求 |
|---|---|---|---|
| FE | 部分实现 | Demo交接/返回控件存在；Personal Space LiveResumePanel明确HOLD；WATCH卡仅Demo | 统一呈现本人可恢复项目、来源工作面、对象@Revision、Checkpoint、下一步和有效返回锚点；失效/撤权时显示HOLD，不展示旧缓存 |
| BE | 部分实现 | Host requestHandoff仅Demo、returnToOrigin仅path；Studio任务resume route为源域专用；无Personal Resume Route | 按B3 P-03合同提供经授权的Resume读取/恢复申请；源模块重新核验Owner/Project/Revision/资格/权利/撤权；目标端不得绕过源模块状态 |
| DATA | 部分实现 | DemoSession sessionStorage；ResumeItem/RecoveryContext/RecoveryAttempt无Live持久化；仅有M5源域Checkpoint/阶段续跑 | ResumeItem只保存源TypedRef、精确Revision、Checkpoint、ReturnAnchor和最小摘要；RecoveryAttempt追加审计；源模块仍是任务/会话真源；使用expected_version/幂等/CAS；不得复制源任务状态 |
| E2E | 无法验证 | 现有Demo刷新恢复、Studio任务续跑测试不能证明Personal Resume/跨面恢复 | 后续获授权后验证跨Owner拒绝、对象/Revision失效、Grant/资格撤回、Checkpoint不存在/过期、精确ReturnAnchor恢复、刷新/重登录恢复、幂等重放和失败关闭；本批不运行测试 |

### 必须保持的恢复边界

1. ResumeItem不是第二套任务或会话状态；只索引源模块的TypedRef、精确Revision、Checkpoint和最小恢复摘要。
2. 目标端必须重新核验当前主体、Owner、Project/Membership/Grant、对象Revision、资格、权利、撤权及目的/范围；ContextEnvelope、ReturnAnchor、路由参数均不是权限凭据。
3. 过期/失效对象不得自动复活；恢复失败必须明确HOLD/拒绝，不可沿用旧缓存或旧授权。
4. RecoveryAttempt、恢复事件和TaskReceipt/ExecutionReceipt/Checkpoint分层；用户可理解TaskReceipt不能冒充专业执行回执。
5. Personal Space只保存引用和必要恢复摘要；Studio/EXP/WATCH源模块继续拥有真实任务、Session、播放/探索状态和Checkpoint。
6. 不新建第二套Agent、ResearchTask、ProductionRun、Checkpoint、Receipt或跨面事件账本。
7. P-03在B3 §11.7.11中归STC-04；本批只做准入核验与整改要求定位，不越权接管原专业开发责任。

## 四、准入结论与解除条件

**结论：B_REMEDIATION_REQUIREMENT_SPECIFIED_ONLY；B线代码实施保持HOLD。**

本轮完成B线整改要求核验，未准入代码/Schema/DB/RLS/GRANT/Runtime施工。解除条件：

- 第四步II-1正式第二轮独立Reviewer复核/签署完成；
- MOH-014与源工作面/Checkpoint/Resume能力的直接依赖关系完成可验证核验；当前A_G未闭合，不按相邻ID推断；
- P1-02/E-04及Personal Resume相关Owner/Runtime专项授权明确满足；
- ResumeItem/RecoveryContext/RecoveryAttempt与源模块Checkpoint、精确Revision、目标端重新鉴权、撤权/失效、幂等/CAS和恢复审计形成可审查合同；
- 后续另行授权的代码实施、隔离测试和必要真实运行验收完成。

保留第三步86项NOT_VERIFIED、G229 G_HOLD、A_G未闭合和E2E NOT_VERIFIED；不解除生产HOLD，不执行数据库迁移、RLS/GRANT、Runtime、Provider、生产数据或部署操作。不新增Owner产品方向决策。

## 五、策略表登记与下一项

- 仅更新唯一策略总表MOH-014四个步骤1.4字段，并将unresolved_issue及FE/BE/DATA直接证据补充为当前main可回读事实；分类、责任主线、依赖和历史来源链不变。
- 本批后正式步骤1.4累计257/308；39项历史断档39/39完成；剩余51项四字段全空，均位于MOH-015（原始行259）及之后。
- 下一项：MOH-015｜用户信号与Agent信号；其当前分类为第4类“设计依据部分覆盖”，按原始顺序补齐设计依据缺口，不沿用MOH-014的B线结论。
- 本批未修改代码/API/Schema/DB/Migration/RLS/GRANT/Storage/Runtime/生产数据/部署；未运行测试/E2E/生产操作；未调用Provider、未产生费用。

## 六、来源Blob SHA

| 来源 | Blob SHA |
|---|---|
| 起始main HEAD | 4fc97b3a55a2ba3dfa9614ffcce02b338895c60a |
| PLAN V5.62 | 1da49f35bc43301e127530add26b718f61cd6a3b |
| CURRENT | de0cd08306ba929c36fc4d12c88036a3ca1105ea |
| TASK_EXECUTION_PROTOCOL V0.5 | de0c191c44877294e09977efef06fb0512f97a41 |
| 策略总表（写入前） | c76e92be37de75dadc07c90d5cc4a9f68b08ae77 |
| B3 V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee |
| 第四步II-1矩阵 | ac7a7a588f87de50ee4d0dd74717068da0b1c2bc |
| 第二步主判定矩阵 | fead5f3d4d94982a3d29b227711374bcdffb8ffd |
| 第三步剩余问题矩阵 | 962d474567b5123fa6746ed92c71dfd64f640776 |
| 第九批路径报告V0.2 | 纠偏提交4fc97b3a55a2ba3dfa9614ffcce02b338895c60a |
| MOHEN_PRODUCT_EXPERIENCE_CONTRACT | 0db641a25048096aa31cf8e557489b5d3d06a536 |
| EXPERIENCE_CONTRACT | 9d001366ffaf8a262abc7883cc5885e0e15bc495 |
| PERSISTENCE_BINDING_CONTRACT | ba9b1ef96a94f10086bb63821dce52d900ac598b |
| API_TOOL_CONTRACT | f21fdd2c134726bda7adfae4b25fd6a183438942 |
| SECURITY_ACCESS_CONTRACT | 98839d2246689c31f6afcf36870119ff75db1802 |
| MohenHost.tsx | dc02569d74e38bcf29cd48ebc1ba82385cd8d872 |
| host-context.tsx | 725a7b80f755af1176f96c0351d80ec5cf2ccbeb |
| demo-session.ts | 0730af876ba2d6e7d666694ca06daa2433444b1a |
| types.ts | 270a8e7bf99a74d9dd7b34fabc84a68c5217dc1c |
| PersonalSpaceWorkbench.tsx | c9028c9c460d20bc3581cd1ec7f433fffce2feff |
| ResumePanel.tsx | 7fc90c03a39391a3119a668e2c9bba416c54b7fe |
| WatchResumeCard.tsx | 31d4abf33d004078fcaee8e0f46171754a738e5e |
| Studio ResearchTask resume Route | 888a91a9211c00ef780db2b4dc89206d20c937a9 |
| personal-api.ts | dab1d3f3224b5761745cd582a53c092a687d0020 |
| personal-objects-repository.mjs | ec51fbb6d084a3d3e49928978c55ec4bf94a8121 |
| D01 resume authorizer | 76c1f665032ceabac838b12192987a744579dd89 |
| D02 resume authorizer | 203a4fa37b448a7b141147ef0b992989396e1d87 |
| D03 resume authorizer | c9981703fc67edcae0db154939b285f701446d0a |
| D04 resume authorizer | 3007f92716271188f977cbc9303d93182f801a77 |
| D05 resume authorizer | 2f012abab9594e1827782fd297ec3b82c3cacdd4 |

## 七、提交与回读

- 本批原子写入：本报告、策略总表MOH-014、progress、CURRENT、PLAN V5.63及AUTHORITY_INDEX当前计划版本指针。
- 回读核对：308个能力记录、39列、MOH-014四字段与报告定位一致；正式累计257/308；空白51项；下一项MOH-015；86/G229/A_G/E2E限制原样保留。
- 提交SHA由Git历史核验，不在本报告自引用。
