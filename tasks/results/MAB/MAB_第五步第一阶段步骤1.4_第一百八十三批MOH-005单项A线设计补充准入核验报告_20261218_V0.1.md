# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百八十三批MOH-005单项A线设计补充准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：xiezuojie03-web/mohen-agent-2.0；分支：main
- 执行计划：PLAN V5.52 §4.2第一阶段步骤1.4；起始main HEAD：816768566cf38b296003175114c215863a2cce94
- 执行协议：TASK_EXECUTION_PROTOCOL V0.5
- 批次：MOH-005｜静音与提示偏好（策略总表原始行248）
- 最终分类：第4类“设计依据部分覆盖”；策略成熟度GAP_SPECIFIED_READY_FOR_DESIGN_TASK_BREAKDOWN；责任主线A｜设计依据补充。
- 本批性质：A线设计补充准入判断；只登记设计任务边界，不执行设计合同改写、不修改代码/API/Schema/数据库/权限/Runtime/部署；未运行测试/E2E/生产操作；未调用Provider、未产生费用。

## 一、断点与本批判断

- 起始正式步骤1.4累计246/308；39项历史断档已39/39完成；策略表62项四字段全空。
- 本项不是第1类继承项，不能沿用MOH-001/003/004结论。第四步I-3能力级设计审查已将本项判为第4类，存在明确的持久化偏好对象、粒度、默认值和跨设备同步设计缺口。
- 本轮确认B3 V1.42已定义即时呈现状态、静音/收起及主动提示的原则，但没有定义对应的持久化偏好对象；Experience合同的uiPreferences只覆盖布局偏好；API/Persistence合同已有Personal Space Preference逻辑对象及操作责任，可作为复用入口，不能另建第二套Preference真源。
- **准入结论：ADMIT_A_DESIGN_ONLY_LIMITED。** 只准入A线补充偏好语义和合同；B线工程保持HOLD，等待A设计完成、正式独立Reviewer签署及Stage C专项授权。

## 二、入口与来源Blob SHA

| 来源 | Blob SHA | 本批用途 |
|---|---|---|
| 起始main HEAD | 816768566cf38b296003175114c215863a2cce94 | 唯一执行基线 |
| PLAN V5.52 | 496238b06451e6163a50af5afd2b46df4c06f982 | 当前步骤、顺序和准入边界 |
| CURRENT | 60fa660389d73fcf540c24541052769da46ba4fe | 起始断点246/308、下一项MOH-005 |
| 唯一308项策略总表 | 1b115c910843938c1eb999d5b251a3974102e85c | MOH-005原始行248及既有分类/主线/缺项 |
| 39项断档矩阵 | 6a3bd69f7802cde3ebb1dd81c3be77464c33ffb2 | 历史断档已完成，与本项无关 |
| 第二步至第四步主判定矩阵 | fead5f3d4d94982a3d29b227711374bcdffb8ffd | CSV-row-248，工程与生产状态继承 |
| 第四步I-3设计依据审查矩阵 | b4d6bc5a50e94f3507e6c9508e3e4650b196be44 | row 5，确认偏好持久化设计缺口及独立Reviewer待签 |
| 分类与能力完成标准 | 4b836b42fb8c56a93d17ea98d7611636c7466526 | 第4类与A/B/C准入边界 |
| B3 V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee | B3-CL-UX-001 §2.2/§1.1、G-04 |
| MOHEN_PRODUCT_EXPERIENCE_CONTRACT | 0db641a25048096aa31cf8e557489b5d3d06a536 | §1.4、§2.2—§2.4 |
| EXPERIENCE_CONTRACT V2.2 | 9d001366ffaf8a262abc7883cc5885e0e15bc495 | uiPreferences；文件状态TARGET_NOT_APPLIED |
| API_TOOL_CONTRACT | f21fdd2c134726bda7adfae4b25fd6a183438942 | §10.1 PersonalProfile/Preference逻辑读写操作 |
| PERSISTENCE_BINDING_CONTRACT | ba9b1ef96a94f10086bb63821dce52d900ac598b | §6.1 Preference个人域归属；§6.5物理映射未验证 |
| SECURITY_ACCESS_CONTRACT | 98839d2246689c31f6afcf36870119ff75db1802 | §12.1—§12.3 Principal/Account/授权边界 |
| H1/H2/H3_AND_COMPONENTS_CONTRACT | 2f92da3bbdce5ae98fdd53980eb719e1bca25afb | 专业方法/I组件合同；无提示偏好持久化定义 |
| apps/web/app/components/MohenHost.tsx | dc02569d74e38bcf29cd48ebc1ba82385cd8d872 | 当前静音/自动提示控件 |
| apps/web/app/lib/mohen/host-context.tsx | 725a7b80f755af1176f96c0351d80ec5cf2ccbeb | muted/autoHint本地状态 |
| apps/web/app/lib/mohen/host-state.ts | 2a4d3ac0059be04dcb628a91cf25adb9c904d338 | HINT显示条件 |
| tests/unit/mohen/host-state.test.ts | 9cbe575dba7acc7e72e91c8facc946dab2307cfb | 纯函数测试定义；本轮未取得执行日志 |

## 三、B3与专业合同逐项核对

### 1. 已覆盖的设计依据

- B3 V1.42 B3-CL-UX-001 §2.2及G-04定义唯一MohenHost、Mark/Hint/Panel；安静在场优先，用户可收起/静音/主动询问；呈现、交互和任务三轴分离，静音不停止任务、收起不丢失任务。
- MOHEN_PRODUCT_EXPERIENCE_CONTRACT §1.4定义MohenHost/MohenMark/MohenHint/MohenPanel职责；§2.2明确呈现轴/交互轴/任务轴不能互相推断；§2.4规定主动提示必须有可核验事件、证据引用、原因、有效期、去重键和可选动作，无证据/无收益/无权限不提示。
- EXPERIENCE_CONTRACT已有uiPreferences字段，但目前仅列dock mode、visibility、size、position；并标记TARGET_NOT_APPLIED。它没有定义静音、自动提示、轻提示或声音偏好的持久化对象、粒度、默认值和跨设备同步。
- B3当前即时状态及用户控制已有依据，不需要重复补写“可收起/静音/主动询问”或三轴分离原则。

### 2. 已发现的具体设计缺项

**缺项A｜偏好对象与唯一真源**
- PERSISTENCE_BINDING_CONTRACT §6.1已将Preference列入Personal Space个人域A“身份与控制”；API_TOOL_CONTRACT §10.1已定义PersonalProfile/Preference读写逻辑操作。
- 但现有合同未明确墨痕提示偏好是否作为现有Preference的子类别/扩展，还是与uiPreferences建立映射；不得另建第二个Preference对象、第二张偏好表或第二套真源。
- 需明确偏好归属Principal/Account、账户级/设备级/会话级范围，以及全局设置与工作面覆盖关系。

**缺项B｜语义与字段粒度**
- 当前host-context.tsx默认muted=false、autoHint=true，均为组件本地状态；host-state.ts仅在非muted且autoHint开启且存在hint时显示HINT。
- 当前“静音”实际抑制视觉HINT；没有声音播放/音量控制实现。不能把现有muted状态解释成已具备音频静音功能。
- A线需区分：主动提示总开关、提示呈现/静音、单次忽略、工作面级覆盖，以及未来是否存在独立声音通道；明确各自默认值、优先级、持久性和互相覆盖关系。若没有声音能力，不得为当前产品虚构声音控制功能。

**缺项C｜用户流程、权限与API**
- API_TOOL_CONTRACT §10.1已有PersonalProfile/Preference逻辑读写操作，但明确当前没有专属Personal Space领域Route；必须先核验现有等价服务，不能为每个按钮机械新增接口。
- 请求主体必须来自可信当前Session/Principal；个人Preference按Principal Owner隔离；客户端不得提交或覆盖principal_ref/owner_user_id。ProductLevel、Operator或Agent建议均不能替代本人授权。
- A线需定义逻辑读取/更新请求与响应、版本/幂等/冲突语义、更新成功回执、失败状态及跨工作面读取规则；不冻结新HTTP路径，不执行接口接线。

**缺项D｜持久化与恢复**
- PERSISTENCE_BINDING_CONTRACT §6.1确认Preference属于个人域；§6.5要求新增/变更对象定义Owner、关联键、版本、幂等、删除/匿名化、审计、备份/恢复及负例，但当前物理字段/表/迁移状态NOT_VERIFIED。
- A线需明确账户级还是设备级、跨刷新/跨工作面/跨设备保持策略、默认值回退、版本冲突和撤权后的缓存失效。
- 不新建表/字段/索引/迁移；物理映射须由后续专业Owner基于当前真实PG与现有服务只读核验，再另行授权。

**缺项E｜异常与验收边界**
- 需定义未登录/会话失效、读取失败、更新失败、版本冲突、跨设备旧值、撤权和服务不可用时的默认状态、用户提示、重试及恢复方式；未持久化成功不得显示为已保存。
- 验收需覆盖：默认偏好、开关行为、工作面切换、刷新恢复、账户切换隔离、版本冲突、未授权读写拒绝；若定义账户级跨设备偏好，再验证设备间一致性。
- 静音/收起/忽略提示不得改变TaskReceipt、任务执行或用户授权；声音能力未实现前不得以声音测试替代视觉提示验收。

## 四、A线设计任务准入与边界

**准入：ADMIT_A_DESIGN_ONLY_LIMITED。**

A线交付物应为对现有Personal Space Preference和Experience uiPreferences的定点补充，至少包含：

1. 唯一语义Owner、偏好对象映射和账户/设备/会话/工作面作用域。
2. 静音、自动提示、单次忽略、视觉提示与声音通道的独立语义及默认/优先级。
3. 用户设置入口、读取/更新流程、确认/失败回执和跨工作面状态同步。
4. Principal Owner权限、Session失效、跨账户拒绝和Agent/Operator边界。
5. 复用API_TOOL_CONTRACT §10.1逻辑操作的请求/响应、版本/幂等/冲突语义；只有证明没有等价服务后才提出最小Route建议。
6. 复用Personal Space Preference逻辑对象的物理映射要求；不提出未经核验的新表/DDL。
7. 缺省、离线、读取失败、写入失败、冲突、撤权、缓存失效和恢复规则。
8. 可执行验收矩阵与明确的E2E/生产验证前置条件。

**明确禁止：**
- 不重新设计B3已覆盖的三轴状态、收起/静音/主动询问原则和主动提示证据条件。
- 不建立第二Preference对象、第二偏好服务或通知中心替代品。
- 不在本批改代码、增加Route、Schema、Migration、RLS/GRANT、Storage或生产数据。
- 不接通声音播放、Agent Runtime、Provider或跨设备服务。
- 不进入B线工程实施；须待A线设计完成、正式独立Reviewer签署、设计复核及Stage C专项授权。
- 不解除G229 G_HOLD、A_G待核实或E2E NOT_VERIFIED。
- 不新增Owner产品方向决策；按既有MAB-OWNER-PD-20261216-01转译。

## 五、策略总表登记与下一项

- MOH-005四个步骤1.4字段独立写入；分类、FE/BE/DATA/E2E、来源、依赖、Owner边界及其他既有字段不变。
- 本批后正式步骤1.4累计247/308；四字段全空61项。
- 39项历史断档追溯保持39/39完成。
- 下一项：MOH-007（策略总表原始行249）；不得跳过或重排。
- 本批未运行测试/E2E/生产操作；测试源文件存在不代表本轮测试PASS。

## 六、提交与回读

- 本批原子写入：本报告、策略总表MOH-005四字段、progress、CURRENT、PLAN V5.53。
- 提交后回读核对308×39、逐行39列、247/308、61项空白、MOH-005报告定位、39/39历史断档和下一项MOH-007。
- 提交SHA由Git历史核验，不在本报告自引用。
