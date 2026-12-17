# MAB第五步第一阶段步骤1.4｜第八批1项逐项施工准入核验报告

版本：V0.1｜日期：2026-12-17（UTC+8）
执行依据：唯一施工计划 `tasks/implementation/MAB/PLAN.md` V3.68 §4.2第一阶段步骤1.4
仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`
本批范围：严格按唯一施工策略总表原始行序，仅核验GL-017｜统一消息与操作反馈（1/308）。
核验基线HEAD：`4a725fae83e03abb7421c1cbadfb16fcc08abdd6`

## 1. 核验目标与边界

核验GL-017的B3设计完整性、FE/BE/DATA代码路径、既有通知/回执服务边界、Host Live Runtime连接状态、依赖、专业复核及专项权限，判断B线工程缺陷定点整改是否具备释放条件。

本轮只做只读准入核验与登记，不执行B线代码整改；不修改B3、专业合同、应用代码/API、Schema/Migration、RLS/GRANT、Storage、Runtime、生产数据、部署或费用；不运行E2E，不执行生产操作。

## 2. 策略总表与前序证据继承

- 唯一策略总表GL-017原始分类为第5类“工程实现缺陷，但设计依据完整”，策略状态`ENGINEERING_DIFFERENCE_SPECIFIED_READY_FOR_REMEDIATION_REQUIREMENT`；责任主线为B｜工程缺陷定点整改要求。
- 第四步I-1能力级B3审查矩阵V1.0 GL-017行（Blob `8e6278d8943f07accb727012db64ecaca0d01662`）给出B3稳定条款ID `B3-CL-UX-001`、`B3-CL-RUNTIME-001`，当前B3 V1.42位置第2.2节、第5.2节；设计判断为完整，FE/BE/DATA均部分实现，E2E无法验证。
- 第二步原始工程差异、FE/BE/DATA证据和路径定位继承，不重新开展308项工程审计或第四步B3反向审查。
- 步骤1.2第四批代码路径定位报告V0.1 GL-017行已定位MohenHost、GlobalNav、host-context当前main路径；本轮按当前main重新读取这些文件及相关API路径。
- 策略总表的A-G跨域依赖仍未建立可验证关系，不能推定无依赖；G229保持`G_HOLD_RETAINED`。E2E无法验证不得推断未实现或生产失败；该项无需单独第三步生产验证，不等于能力完整或Live运行通过。

## 3. B3设计依据与既有能力边界

### 3.1 B3稳定条款与G-05

- **B3-CL-UX-001（第2.2节）：** 全局视觉参数、导航/Footer/移动底栏共享参数，为全局反馈呈现提供共享UI基础。
- **B3-CL-RUNTIME-001（第2.2、3.7、5.2、6.1节及附录A）：** Host UI、Adapter、类型、Live Runtime、Task/Event/Receipt的证据层级。
- **B3 G-05 Mapping与§13.6.1唯一MoHen Host接线合同：** 目标为统一跨工作面最小上下文、任务事件、不可变Receipt和恢复Checkpoint，服务端维护任务真源；复用M5 Root/Task/Receipt/Checkpoint，不建第二任务库或第二Receipt系统。数据流为源面Envelope→服务端验证→目标面重新鉴权→Runtime按Root/Task处理→Receipt记录结果→Checkpoint恢复。malformed/stale reference、unauthenticated、forbidden、revoked、conflict、runtime unavailable、partial result均不得静默成功。
- **G-05当前状态：** H-11；H-07/H-11保持HOLD、NOT_RUN。真实Runtime、事件写入、Receipt/Checkpoint持久化、Provider调用和恢复均未执行/未验证。B3要求真实Owner测试账户创建真实ResearchTask并逐项核对DB任务、事件、Brief Asset、Checkpoint、ProductionRun（若授权）、Delegation/ExecutionReceipt（若实际发生）、Host TaskReceipt与ReturnAnchor；不能以合同存在代替工程接通。

### 3.2 G-07 NotificationCenter已实现部分必须继承

- **B3 G-07 Mapping（§2.1）：** GlobalSearch与NotificationCenter既有Mapping，施工策略为ADAPT_EXTEND/ADAPT；通知Repository、API-022 GET/PATCH、数据库Receipt事件触发器及GlobalNav通知入口已实现；B3 V1.42 §10.8记录H-17历史专项H2曾在隔离PG17/Next.js/Chromium中以两个真实注册账户完成通知隔离与生命周期验证，并记为PASS/CLOSED。该历史结果不等于当前main回归：node-pg-client连接池变化后，当前main尚未重跑H2/H-17及503故障恢复测试；本轮也未执行测试，当前E2E仍NOT_VERIFIED。
- G-07已关闭仅针对本人通知隔离和生命周期，不代表G-05 Host Live Runtime、TaskReceipt、跨工作面操作反馈整体完成。
- 本项不得重复建设第二套NotificationCenter，不得重建通知Repository/API-022或绕开既有通知事件触发器。后续B线若获准，只能复用既有通知能力，并补齐缺失的Host任务/操作反馈聚合。

## 4. 当前main代码与数据路径

### 4.1 FE

- `apps/web/app/components/MohenHost.tsx` Blob `dc02569d74e38bcf29cd48ebc1ba82385cd8d872`：Live分支明确提示未发送/未执行，不创建任务或回执；messages、TaskStatus、TaskConfirmation、结果引用及ExecutionReceipt展示均在Demo分支并明确标记模拟。
- `apps/web/app/components/GlobalNav.tsx` Blob `445599b78908d0cf774965cbf38b7e2e8548e3f5`：已有独立NotificationCenter入口、未读数、loading/auth_required/error/empty状态、单条/全部已读操作。它不是跨工作面TaskReceipt/操作状态聚合器。

### 4.2 BE / Runtime

- `apps/web/app/lib/mohen/host-context.tsx` Blob `725a7b80f755af1176f96c0351d80ec5cf2ccbeb`：Live连接状态为NOT_CONNECTED；messages和receipt由taskSnapshot派生，当前Live未接Runtime事件/Receipt。文件明确写明P1-02/E-04专业授权未取得，Live只显示HOLD，不产生任务、事件或回执。
- `apps/web/app/api/studio/research-tasks/[id]/events/route.ts` Blob `9e1a9b8bb9890f4963479ca3408779fbb02405ee`：既有M5研究事件Route存在，并通过guardRoute保护Task Owner范围；它是业务域事件读取接口，不是全局Host统一消息/操作反馈聚合服务。
- `apps/web/app/api/notifications/route.ts` Blob `659a79f3814ea203fdfd736d00e601f2168470ce`：既有API-022使用可信Session、数据库Session Token和NotificationRepository；GET本人通知、PATCH单条/全部已读，private/no-store。它不能替代TaskReceipt或跨域操作状态。
- `/api/mohen/ask`是同步问答接口，不能证明创建持久ResearchTask/ProductionRun/ExecutionReceipt，也不能生成“任务已完成”TaskReceipt。不得把它当作Live Host任务网关。

### 4.3 DATA / Persistence

- `PERSISTENCE_BINDING_CONTRACT.md` §6.1/§7.1（Blob `ba9b1ef96a94f10086bb63821dce52d900ac598b`）：NotificationCenter本人隔离、已读状态和cursor应由服务端持久化/权威事件投影提供；通知记录只引用源业务对象，不复制正文或授予权限。
- 既有`public.notifications`、`studio.execution_receipts`、identity访问事件、PersonalDataGrant事件和各业务域状态分别持久化；通知事件可由真实ExecutionReceipt触发，事件键唯一。
- 未发现统一消息/操作反馈事件模型，能够统一记录用户动作、状态迁移、等待/阻断原因、恢复条件和跨域追踪ID。不得因此擅自新建第二套Task/Receipt/ExecutionReceipt真源；需按B3复用M5既有对象并先核清物理Schema和实际调用链。

## 5. 准入阻塞与专业授权

PLAN §4.2和《MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD.md》§5要求：具体能力只有在其适用的设计依据、来源、代码定位、依赖、策略交叉核验及专项权限条件满足后，才释放实际施工任务。

本项已满足设计依据完整、原始来源继承及FE/BE/DATA路径定位条件，但尚不满足以下释放条件：

1. **Runtime专项授权缺失：** B3 G-05的H-07/H-11仍HOLD；当前Host代码明确P1-02/E-04真实Runtime事件接线尚未获专业授权。该授权不能由第五步总体条件性授权或本次准入核验替代。
2. **依赖关系未闭合：** A-G跨域关系、来源范围和能力级证据尚未建立可验证关系；不得假定Host任务聚合与G229/其他工作面没有依赖。G229继续G_HOLD。
3. **独立复核状态：** 第四步I-1执行方内部第二轮复核完成；正式独立Reviewer签署仍待办。不得写成正式Reviewer已签或Gate PASS。
4. **E2E证据：** 当前只有各工作面局部测试定义，未取得统一成功/失败/等待/阻断/可继续反馈的跨工作面真实运行日志。E2E保持无法验证；不推断功能未实现，也不将其作为生产失败结论。
5. **不释放惰性前端任务：** 单独制作没有Live事件/Receipt服务支撑的FE消息面板会形成不可用展示壳，不能闭合本能力；本轮不释放此类FE-only任务。

**Owner决策边界：** 策略总表明确不预设新增Owner决策；只有后续方案超出已批准产品政策/权责边界时才提交Owner。本轮阻塞来自专业Runtime授权、依赖和证据条件，不擅自制造新的产品决策事项。

## 6. 逐项准入结论

**准入结论：`HOLD_RUNTIME_AUTHORIZATION_AND_DEPENDENCY_REQUIRED`。**

- **已确认：** B3设计依据完整；FE/BE/DATA代码路径已定位；G-07 NotificationCenter/API-022既有能力真实存在，必须继承且不重建。B3记录的H-17历史H2为PASS/CLOSED，但当前main相关H2回归未重跑（node-pg-client连接池变化后H2/H-17及503故障恢复仍NOT_VERIFIED）；本轮不将历史结果作为当前main通过证据。
- **暂不释放：** B线实际代码/Runtime/API/Schema/Migration/RLS/GRANT/生产施工。G-05的Live Runtime、Task/Event/Receipt/Checkpoint接线受H-07/H-11及P1-02/E-04授权门限制，A-G依赖尚未核清。
- **后续解锁条件：** 由对应专业责任方完成P1-02/E-04及H-07/H-11授权/解除；核实GL-017与A-G/G229的真实依赖边界；确认M5 Root/Task/Receipt/Checkpoint与既有通知服务的复用映射及物理Schema；正式独立复核按适用Gate执行。满足后重新评估B线定点整改准入。
- **限制：** 不重开H-17；不新建第二NotificationCenter、Task库或Receipt系统；不把Demo回执/同步问答/本地状态当作真实任务；不因本项无需单独第三步生产验证而标记能力完成。
- 本项未标记CAPABILITY_COMPLETE、生产PASS或任何Gate PASS。

## 7. 本批写入与回读

- 策略总表GL-017行四个步骤1.4字段已写入原有39列；写入提交`a46c5cae18e0f5e9707cfe395dcc9af9ebbf2e8c`，新Blob `9dec3fa888efd9a271db53bed06bc70704929505`。提交后重新读取，确认39列、准入状态、范围、限制和报告定位正确。
- 本报告与策略总表分开写入、分开回读。

## 8. 本批结论与下一项

| 能力ID | 准入结论 | 处理 |
|---|---|---|
| GL-017 | HOLD_RUNTIME_AUTHORIZATION_AND_DEPENDENCY_REQUIRED | B3设计完整、路径已定位；G-05 Live Runtime授权与依赖未闭合，B线实际施工暂不释放；继承G-07通知中心，不重复建设 |

本批完成准入核验 **1/308**；步骤1.4累计 **10/308**（含此前9项及GL-013/GL-016保留状态）。本项核验完成不等于工程整改已准入或能力完成。

**下一项：** 按策略总表紧随GL-017的下一行进入 **GL-018｜无障碍与交互可达**；不补造或重排能力ID。
