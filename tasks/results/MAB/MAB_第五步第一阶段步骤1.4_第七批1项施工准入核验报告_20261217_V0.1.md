# MAB第五步第一阶段步骤1.4｜第七批1项逐项施工准入核验报告

版本：V0.1｜日期：2026-12-17（UTC+8）
执行依据：唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.67 §4.2第一阶段步骤1.4
仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`
本批范围：严格按唯一施工策略总表原始行序，仅核验GL-016｜全局回退与返回锚点（1/308）。
核验基线HEAD：`01ddce21f43285f6cc806248d8480bee54b9bbe2`

## 1. 核验目标与边界

核验GL-016是否存在能力ID级B3设计条款、可验证Mapping、明确的跨工作面回退/返回锚点责任边界、当前FE/BE/DATA代码路径及E2E/生产证据；区分通用ReturnAnchor设计、工作面局部实现、Demo演示与Live Runtime能力。

本轮仅进行既有B3、专业合同、当前main代码及测试定义的只读核验与策略登记。不修改B3、专业合同、代码/API、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据、部署或费用；不运行E2E，不执行生产操作。

## 2. 前序分类与继承结论

- 唯一策略总表GL-016原始行分类为第7类“证据不足，待核实”，策略成熟度`EVIDENCE_GAP_PATH_DEFINED_KEEP_UNVERIFIED`；`current_B3_stable_clause_id`与`current_B3_V1_42_location`均未登记，Mapping关系未建立。
- 第四步全平台补充第五批C报告V1.0 §3 GL-016行（Blob `d8c323319925dca6554a87a22e3d4657b68a6186`）明确：未取得该能力对应领域01/02直接证据；未找到能力ID级精确B3条款；不能据主题相似判缺项；Mapping未建立可验证关系；不自动加入第五步，仅记录依赖/交叉影响。
- 第二步—第三步—第四步承接矩阵V0.3（Blob `16fc88c4fc282ce3c9bf72d5bf652626e725fbdf`）明确本项不需要单独第三步能力级生产验证；第二步E2E仍无法验证。A-G跨域关系、来源范围或能力级证据未闭合；E00未取得能力级证据；G229继续`G_HOLD_RETAINED`。
- 本轮继承上述第7类结论，不重新分类，不因发现通用条款或局部代码而将其升级为设计完整、工程完整或生产PASS。

## 3. B3 V1.42及专业合同核验

### 3.1 找到的通用设计依据

- **B3 §2.4：** 定义最小交接Envelope、Receipt与Checkpoint责任；跨面适配器可提供ReturnAnchor，目标端重新读取Session、对象、Revision、Owner/Project、Membership/Grant、G5、purpose、consumer、scope和rights。该节是通用交接原则，不是GL-016能力ID级Mapping。
- **B3 §3.7 C-01—C-06：** 分别描述HOME→EXP、HOME→WATCH、EXP↔WATCH、Studio→Admin→WATCH、WATCH↔Personal Space、六工作面↔唯一墨痕。它们是具体旅程/工作面Mapping，不等于已证明GL-016与其中某一项或多项的正式关系。
- **B3 §11.9：** 给出各跨工作面旅程的必要传递对象和返回锚点，包括HOME视角/卡片/轨道位置、EXP Focus/Trail位置、WATCH作品/章节/进度、Studio交付阶段/修订等；并规定ReturnAnchor只允许安全站内路径，不含秘密或权限令牌，版本/权利/授权撤销使旧上下文失效。
- **B3 §13.1：** 定义通用`ReturnAnchorV1`结构，字段包括surface、path、viewKey、cardId、cursor、scrollOffset、selectedRef、panelState；只允许站内安全路径，且明确不构成权限或资格。它是公共类型，不是GL-016能力级稳定条款。
- **B3当前Blob：** `7a82f6410396a44193484311eafc095c3b4c95ee`（V1.42）。

因此，当前B3存在可引用的通用返回锚点和跨面旅程设计，但没有可据此直接填入GL-016的稳定能力ID/Mapping。不能把C-01、C-06或G-05按语义相似自动认定为GL-016。

### 3.2 专业合同

- `MOHEN_PRODUCT_EXPERIENCE_CONTRACT.md` §2.3/§9（Blob `0db641a25048096aa31cf8e557489b5d3d06a536`）：ContextEnvelope包含最小typed refs、精确revision、Actor/Session、源/目标工作面、purpose/scope、rights/qualification、return anchor、有效期和失效标记；目标端重核。§9列出六工作面的连续旅程，但没有将GL-016单独注册为某条Mapping。
- `API_TOOL_CONTRACT.md` §10.4（Blob `f21fdd2c134726bda7adfae4b25fd6a183438942`）：规定ContextEnvelope的return_anchor传输字段、校验、鉴权及幂等；不定义GL-016专属业务接口或统一回退服务。
- `EXPERIENCE_CONTRACT.md` §9.2（Blob `9d001366ffaf8a262abc7883cc5885e0e15bc495`）：定义EXP领域的BACKTRACK、EXIT_TO_ORIGIN、RECOVER等事件及回执/版本语义；这是EXP体验状态合同，不能直接推定为六工作面通用回退服务。
- `PERSISTENCE_BINDING_CONTRACT.md` §6.2/§6.5（Blob `ba9b1ef96a94f10086bb63821dce52d900ac598b`）：定义EXP Session/事件/Checkpoint等持久化边界及未验证状态；未形成六工作面通用ReturnAnchor的持久化真源与恢复服务。

## 4. 当前main代码路径核验

- `apps/web/app/lib/mohen/adapter-contract.ts` Blob `2c41a65cfed4944e86263bf01a69844c62cf670a`：Adapter V2定义getContext、getAllowedActions、getReturnAnchor、subscribeTaskState；接口存在不代表已产生Live交接事件或回执。
- `apps/web/app/components/HomeDiscoveryStage.tsx` Blob `76833f4e1f0047ea182af0cc3b24fb3372cfef12`：HOME Adapter返回本地视角、卡片及路径锚点；HOME→EXP使用当前路由参数携带焦点/轨道位置。
- `apps/web/app/explore/ExploreWorkbench.tsx` Blob `d03155de1620c57046b149f6f838a516daabc015`：EXP Adapter返回`/explore`路径及当前selectedRef；来源上下文从入口参数解析。
- `apps/web/app/studio/StudioWorkbench.tsx` Blob `68369dce2026a6d193e994c1450b97eb5f8b9007`：Studio Adapter当前返回`/studio`路径，未见完整阶段/焦点/任务恢复状态由通用ReturnAnchor服务持久化。
- `apps/web/app/watch/WatchGallery.tsx` Blob `51ba93eb8ba40059a040885e0b1949223c2c60a9`及`apps/web/lib/watch-entry.ts` Blob `25053cf98c53058c846d857c291f152d3f13c5a7`：WATCH支持精确Work/Revision入口、同源安全return path及返回链接；这是局部入口/路径能力，不等于全局统一锚点服务。
- `apps/web/app/lib/mohen/host-context.tsx` Blob `725a7b80f755af1176f96c0351d80ec5cf2ccbeb`：`requestHandoff`明确在`mode !== "DEMO"`时直接返回；Demo模式构造`ContextEnvelopeV1`并追加DemoHandoffRecord。`returnToOrigin`只对合法站内path调用router.push，不执行通用Live恢复服务。
- `apps/web/app/lib/mohen/demo/demo-session.ts` Blob `0730af876ba2d6e7d666694ca06daa2433444b1a`：DemoSession保存handoffTrail等模拟状态；这是Demo本地状态，不是Live生产持久化。
- `apps/web/app/api/explore/sessions/[id]/return/route.ts` Blob `825ddb37c4eb4e0e62a93285ac70dd96973e36eb`：存在EXP会话级返回接口，读取该EXP Session的origin_snapshot并返回原始来源；它不是六工作面通用回退/返回服务。

当前main能证明部分工作面的局部锚点、路径安全检查和Demo交接；不能证明六工作面Live统一回退、完整视图状态持久化、失效锚点的统一安全降级及跨面运行闭环。

## 5. 测试定义与真实运行证据

- `tests/unit/stc01-host-adapter-contract.test.ts` Blob `a798dc0bd2f30ec91249b4a7df3322723a6bda36`：验证Adapter注册/查询/隔离及getReturnAnchor接口；文件明确不构造事件或回执，P1-02前保持HOLD。
- `tests/e2e/stc02-c01-home-exp-journey.spec.ts` Blob `0acf9a7ec3576afa0f27031fbf8c3e0bfdf0617a`：覆盖HOME→EXP→回退/分支→返回HOME，但通过enterDemo启动，并断言整个旅程没有/api、Supabase或模型Provider请求；证明的是Demo流程，不是Live Runtime。
- `tests/e2e/stc02-exp-origin-context.spec.ts` Blob `72d0a040752373bcf89b70eb817e939e89566ff1`：验证EXP来源标签、URL返回参数及安全降级，不证明通用Live持久化。
- `tests/e2e/stc05-watch-gallery.spec.ts` Blob `e339545f880e3fe96fbd864056bdff0e566681de`：使用Mock catalogue验证WATCH入口、来源标签和返回链接；未形成六工作面Live往返。
- `tests/unit/stc05-watch-entry.test.ts` Blob `31ddfb23bac4f5d172bdd37a9c2d4e171aeed2c4`：验证同源return path解析、安全拒绝和href往返。
- 以上是测试定义，不是本轮实际执行回执。继承矩阵E2E状态仍为“无法验证”；未取得HOME→EXP→WATCH→来源工作面的Live浏览器往返运行日志或生产Runtime/Receipt证据。本轮未运行测试，不把源码/测试定义升级为PASS。

## 6. 依赖、限制与准入结论

策略总表和承接矩阵中的A-G跨域关系尚未建立可验证关系；E00仍待核实，G229继续`G_HOLD_RETAINED`。本项不需要单独第三步能力级生产验证，不代表设计、工程或运行已经完成。

**准入结论：`KEEP_UNVERIFIED_NO_NEW_TASK`。**

- **处理范围：** 仅完成现有B3通用条款、专业合同、当前main代码与测试定义的只读核对；保留第7类“证据不足，待核实”。
- **不释放施工：** 不新增A/B/C实际施工任务，不自动加入第五步具体施工；不新增全局ReturnAnchor服务、API、Schema、Migration、RLS/GRANT或Runtime接线。
- **不得推断：** 不因B3存在通用ReturnAnchor类型就判GL-016设计完整；不因各工作面存在局部路径/Adapter就判全局能力实现；不因Demo E2E定义存在就判Live或Production通过；不按主题相似建立GL-016与C-01/C-06/G-05的Mapping。
- **后续重新评估条件：** 取得GL-016能力ID级直接设计/Mapping依据，或新的可核验跨域关系、当前main Live实现证据、真实E2E/Runtime/Receipt/持久化证据；按原证据责任方核验后再决定是否改变第7类状态。
- 本项未标记CAPABILITY_COMPLETE、生产PASS或任何Gate PASS。

## 7. 本批写入与回读

- 策略总表GL-016行四个步骤1.4字段已写入原有39列；写入提交`8e45bab2480e013ec8d72255e71a470685a9afd1`，新Blob `5d8a13bb9dc41b419c02479a3fe72bd1da3ae761`。提交后重新读取，确认39列、准入状态、范围、限制及报告定位正确。
- 本报告与策略总表分开写入、分开回读。

## 8. 本批结论与下一项

| 能力ID | 准入结论 | 处理 |
|---|---|---|
| GL-016 | KEEP_UNVERIFIED_NO_NEW_TASK | 只读核对通用条款/局部代码/测试定义；无能力级稳定条款或可验证Mapping，保持第7类，不新增A/B/C施工 |

本批完成准入核验 **1/308**；步骤1.4累计 **9/308**（含此前8项及GL-013的HOLD结论）。本项核验完成不等于能力准入或能力完成。

**下一项：** 按策略总表紧随GL-016的下一行进入 **GL-017｜统一消息与操作反馈**；不补造或重排能力ID。
