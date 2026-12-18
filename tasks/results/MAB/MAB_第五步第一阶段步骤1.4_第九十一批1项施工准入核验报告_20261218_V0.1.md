# MAB第五步第一阶段步骤1.4｜第九十一批 KNO-025 施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`
- 分支：`main`
- 起始HEAD：`443161a23112971c966d63a344bf990086a9b6f0`
- 执行依据：PLAN V4.54 §4.2第一阶段步骤1.4；TASK_EXECUTION_PROTOCOL V0.5
- 能力：KNO-025｜双消费者用途区分
- 批次类型：单项独立施工准入核验（第2类设计依据缺项；仅准入A线定点设计补充）
- 步骤1.4计数：97/308 → 98/308
- 策略总表原始行序下一项：KNO-004｜L3历史世界建构

## 1. 核验结论

**ADMIT_A_DESIGN_ONLY_LIMITED**

KNO-025按第五批C最新分类来源及策略总表保持第2类“设计依据缺项”。缺口不是G5完全没有consumer/purpose/scope字段，也不是重新裁决资格到期日语义；缺口是B3没有把Agent与visual_stage作为两个独立消费者，完整转译为可施工的资格绑定模型、逐请求核验合同、操作权利映射、状态/失效边界及验收条件。现有代码已有部分实现，不能将其重复设计或夸大为生产闭环。

**仅准入A线定点设计补充**，补齐B3唯一施工图册中KNO-025缺失的能力级设计依据，并与G0—G5专业合同、M5-01及现有Repository/Reader代码作一致性核对。A线完成后须按既有制度完成适用的独立复核，形成可交接的工程要求。**本批不执行A线设计补充本身，不准入B线代码/Schema/权限施工，不准入C线生产取证或任何生产资格签发/撤销。**

## 2. 权威依据与关键政策

- 唯一施工计划：PLAN V4.54 §4.2第一阶段步骤1.4。
- 唯一策略总表：`tasks/results/MAB/MAB_308项能力最终处置策略总表_20261216_V0.2.csv`，执行前Blob `ccbf253a14b5327eedd957d346c58385551e528c`；KNO-025第2类、`DESIGN_GAP_CONFIRMED_READY_FOR_TASK_BREAKDOWN`，主线A。
- 第四步第五批C分类来源：`tasks/results/MAB/MAB_第四步全平台补充_第五批C_联合能力映射与B3七类分类_20261215_V1.0.md#L111`，Blob `d8c323319925dca6554a87a22e3d4657b68a6186`。
- 第二步/第三步继承：KNO-025历史工程与生产差异见`tasks/implementation/MAB/progress.md`历史KNO-025核验段；本批复用已记录的能力级事实，不重新审计全域生产数据。
- 唯一B3：V1.42；第9章S-03、第6章Mapping M5-01及第5章G5消费者资格/用途边界（原§13.6—§13.9）；Blob `7a82f6410396a44193484311eafc095c3b4c95ee`。
- 专业合同：`specs/data-production/gates/G0-G5_MACHINE_GATE_CONTRACT_V3.0.md`，文件正文V3.1，Blob `46b3d5a5eb0dc162b1c4c1ca88cb8fb53004c192`；重点§3.3双读消费者、§5资格有效性/依赖变更、§6状态机与阶段交接。
- Owner既有资格政策：`tasks/implementation/MAB/progress.md`中2026-12-10 `MAB-STC06-GATE-QUALIFICATION-CONTENT-BOUND-01`记录（本次读取Blob `753ad723ea48b7f09612c4a1d4a3709c5007f4b2`，Owner指示及五类复审条件见该记录）；B3 V1.42对应长期资格设计段保留同一口径。
- 现行Owner政策明确：资格失效以内容/依赖、权利或范围、用途/消费方、政策版本等变化为触发；资格`valid_until`不因日历经过而自动失效。长期资格必须有合法`long_term_basis`及五类`re_review_on`条件（`content_changed`、`dependency_changed`、`rights_or_scope_changed`、`purpose_or_consumer_changed`、`policy_version_changed`）。不得把历史日期样本重新定性为本能力设计冲突。
- **重要区分：** G5资格的`valid_until`语义与具体版权/媒资/操作许可的`rights_valid_until`或媒体权利期限不是同一字段、不是同一判据。后者仍按对应权利合同单独核验；不得借资格日期政策绕过真实权利期限。

## 3. 当前main实现证据（静态源码核验）

### 3.1 已有能力，不重复建设

- `packages/data-access/src/qualification-read-context.mjs` Blob `5e66a539e7e8e9438740299e36c24a6c626033c9`：已校验consumer白名单、purpose namespace/code/version及非空scope；缺少任一项失败关闭。
- `packages/data-access/src/read-model-repository.mjs` Blob `16fd61ef442d403a47f525ad303f5252e696d078`：已映射六类L5；支持`visual_stage`、`agent`、`evidence_on_demand`独立consumer上下文，并调用`qualification_allows`读取当前G5资格。
- `packages/agent-runtime/src/read-model-client.mjs` Blob `767afd2dc6e654a414e9c7358565513327b70125`：Agent客户端限制六类L5资源，默认consumer=`agent`，调用方可显式覆盖consumer。
- `apps/web/lib/kad1-policy.mjs` Blob `b895f371fdfd1f5fa977cf1960fd9fb93205121f`：已从各consumer配置读取purpose/scope，并校验引用记录中的consumer、purpose和scope；视觉/Agent/Evidence on Demand使用不同上下文。
- `apps/web/lib/read-model-bridge.ts` Blob `020b40af3123211432e81959641cc57f832bfc07`：视觉舞台按`consumer=visual_stage`读取，并调用`qualification_allows`匹配purpose/scope。
- `packages/data-access/src/work-qualification-reader.mjs` Blob `dd4e631208edcfdb624d11c7c8bde7949bc8449e`：对WorkRevision执行G5独立资格检查，绑定精确WorkRevision、consumer、purpose、scope及rights-by-operation；当前动作映射为watch/visual_stage→display、agent→access_view、evidence_on_demand→quote。
- `apps/web/lib/work-publish-qualification.ts` Blob `144fd429667c0b5a119623386b531054d8ba5ea8`：已有按指定consumer调用WorkRevision G5 Reader的入口。

以上证明代码具备若干独立上下文和消费校验基础；不证明所有消费者入口都已接通、生产资格已签发、权限与Reviewer配置完整或真实读回E2E通过。

### 3.2 仍缺少的能力级设计依据（A线范围）

B3须新增一处能力级定点补充，至少明确：

1. **消费者身份与边界矩阵：** 以`agent`和`visual_stage`作为本项双消费者；同一L5对象/Revision可以分别有资格，但不得互相继承。已有`watch`与`evidence_on_demand`保持独立consumer，不并入这两个消费者或扩大本项范围。
2. **资格绑定键：** 每一份G5资格分别绑定精确对象类型/ID/Revision、`consumer`、purpose namespace/code/version、非空且明确的scope、rights-by-action、dependency snapshot、规则版本、独立Reviewer决定及适用的长期依据/复审条件。不得用`audience`替代consumer，不得用客户端自报资格引用或布尔值授权。
3. **逐请求消费合同：** Agent和visual_stage每次读取均由目标端重新验证当前主体/对象Owner与Project范围、精确Revision、独立G5资格、consumer/purpose/scope、具体rights action、依赖快照和撤权状态；目标端不得信任来源端资格快照、缓存、其他consumer PASS或Producer状态。
4. **权利动作映射：** 至少明确visual_stage展示与Agent读取各自所需的权利动作；引用/访问/展示/下载/机器读取/外传不可互推。按现有`rights-actions.mjs`唯一动作词典，不另建动作枚举。媒资/许可自身的期限与G5资格日期分开核验。
5. **状态、失效和恢复：** 按consumer独立维护UNASSESSED/PASS/HOLD/REJECT/REVOKED及当前活动投影；Revision、内容、依赖、rights/scope、purpose/consumer或政策变化时，只阻断受影响消费分面，先阻断后复审；新Revision/新用途需新决定，旧PASS不可复活。
6. **Owner资格政策：** 有限`valid_until`不因日历经过自动失效；无到期日的长期资格必须提交合法`long_term_basis`与五类复审条件。不得恢复旧版“日历到期即自动失效”的冲突结论；不得把rights_valid_until混为资格valid_until。
7. **唯一真源与接口映射：** 复用M5唯一D/L/G、`control.gate_audits`、`control.qualification_current`、`control.qualification_allows`、现有Repository/Reader及Reviewer Binding；不新建第二Gate、第二资格表、第二发布链或平行权限服务。
8. **失败/异常与验收：** 缺consumer/purpose/scope、错consumer、错purpose版本、scope越界、Revision变化、权利撤回、依赖未知、资格缺失或Reviewer无效均失败关闭；列出正反例、跨消费者隔离、恢复/重审和审计验收。验收至少覆盖Agent PASS而visual_stage拒绝、visual_stage PASS而Agent拒绝、purpose/scope/Revision错配拒绝、单一consumer撤权不误伤无关合法分面、长期资格五类复审触发及rights期限独立检查。

### 3.3 当前工程/生产状态（继承，不升级）

- FE：部分实现；存在视觉舞台与Agent消费入口/桥接，但未证明用户侧能查看、区分和管理两个消费者各自用途/权利边界。
- BE：部分实现；有consumer上下文、资格Reader和逐请求校验代码，但不代表所有请求路径均经过同一安全合同。
- DATA：实现异常；前序生产观察中Agent与visual_stage当前独立G5资格记录均为0；历史Agent 297条、Visual Stage 257条`legacy_untrusted` PASS不能作为独立资格。Evidence on Demand当前资格也为0，但它不是本项双消费者之一。
- E2E：NOT_VERIFIED；未取得同一精确L5 Revision上Agent与visual_stage分别独立授权、交叉错用拒绝、单一撤权隔离及真实消费读回的生产回执。
- 以上为前序审计的历史观察，本批未连接/查询生产DB、未运行测试、未进行HTTP/Runtime消费。

## 4. 准入边界与依赖

**准入：** 仅A｜设计依据补充，能力ID限定KNO-025。B3新增内容必须是能力级补充，不重写整个G5合同或M5-01，不复制已存在的资格字段/Reader实现。

**不准入：**
- B｜FE/BE/DATA代码修改、Schema/Migration、RLS/GRANT、Reviewer Binding/Service Credential、Storage、缓存、API/Runtime接线及部署。
- C｜生产DB/Storage/HTTP/Runtime取证、资格签发/撤销、生产读取或真实消费者请求。
- 任何新增Gate、第二资格真源、Agent/visual_stage资格互授或日历自动过期规则。

**依赖与交接：**
- M5-01为跨域直接覆盖：保持唯一D/L/G链、Runner/Registry、WorkRevision、PublishedPointer及G5资格真源。
- S-03提供唯一D/L/G生产链、Runner/Registry与13类资产边界；不重建阶段或资产真源。
- KNO-024负责六类L5消费表达和生产状态继承；KNO-025只补独立consumer/purpose/scope资格绑定与双消费者隔离，不重复KNO-024。
- 既有G0—G5独立Reviewer职责继续有效；第四步项目级外部Reviewer门槛不恢复。ChatGPT技术自检不代替专业Gate Reviewer。
- 无需新增Owner决策；若后续设计试图改变已批准的valid_until/long_term_basis政策、消费者身份或权利动作词典，立即停止该扩展并提交Owner/专业责任方裁决。

## 5. 最终准入结论

**ADMIT_A_DESIGN_ONLY_LIMITED**

本项仅准入A线定点补充B3，补齐Agent与visual_stage独立consumer/purpose/scope绑定、逐请求资格校验、权利动作、状态/失效/恢复、Owner既有资格有效性政策和验收合同。A线完成及适用独立复核通过前，B线保持HOLD；生产资格与消费者真实运行证据仍HOLD/NOT_VERIFIED。86项NOT_VERIFIED、79项关系生产证据HOLD、G229 G_HOLD_RETAINED及所有专业Gate/专项权限边界保持。

## 6. 自检

- [x] 按策略总表原始行序：KNO-024完成后进入KNO-025；KNO-026已由第八十批完成；下一项KNO-004。
- [x] 采用最新第2类分类，不沿用旧版第3类“日历有效期冲突”描述。
- [x] Owner资格政策来自原始历史记录及当前策略表，不凭记忆重构；区分资格valid_until与rights_valid_until。
- [x] 读取当前main相关B3、G5合同、Repository、Agent Client、consumer policy、WorkQualificationReader和前端视觉桥接源码。
- [x] 明确已有实现，A线只补能力级设计合同；不重复建设Gate/资格表/Reader/发布链。
- [x] FE/BE部分实现、DATA实现异常、E2E NOT_VERIFIED均独立保留。
- [x] 未修改B3正文、应用代码、Schema/Migration/RLS/GRANT/Reviewer Binding/Service Credential/Storage/生产数据/Runtime/部署；未运行测试或生产请求。
