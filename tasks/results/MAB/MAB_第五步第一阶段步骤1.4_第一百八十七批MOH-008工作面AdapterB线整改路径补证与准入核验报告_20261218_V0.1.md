# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百八十七批MOH-008工作面Adapter B线整改路径补证与准入核验报告

- 日期：2026-12-18（UTC+8）；仓库：xiezuojie03-web/mohen-agent-2.0；分支：main
- 执行计划：PLAN V5.56 §4.2第一阶段步骤1.4；起始main HEAD：8781fdf2ee67efabec1b1a3457fb72126b28d729；协议：TASK_EXECUTION_PROTOCOL V0.5
- 批次：MOH-008｜工作面Adapter（策略总表原始行252）
- 最终分类：第5类“设计依据完整、工程存在缺陷”；责任主线B｜工程缺陷定点整改。
- 本批性质：B线整改要求与代码路径补证，不是B线代码施工授权；未修改代码/API/Schema/DB/Migration/RLS/GRANT/Storage/Runtime/生产数据/环境变量/部署；未运行测试/E2E/生产操作；未调用Provider、未产生费用。

## 一、断点与设计分类

- 起始正式步骤1.4累计250/308；39项历史断档39/39完成；策略表58项四字段全空。
- 原始策略表、第二步工程矩阵、第四步II-1审查矩阵及第九批路径定位报告均对应MOH-008“工作面Adapter”；无编号/名称错位。
- B3 V1.42已有唯一GlobalMoHenHost、六工作面Adapter职责、最小上下文、allowed actions、ReturnAnchor、任务状态订阅和全局Runtime边界，设计依据完整，不转A线。
- 本轮确认六个Adapter的FE注册和最小上下文路径已定位，但允许动作均为空、任务状态订阅均为no-op；BE动作派发/事件回执及DATA持久化映射未形成可验证链。B线整改要求可明确，但独立Reviewer与依赖未闭合，暂不准入代码实施。

## 二、关键来源Blob SHA

| 来源 | Blob SHA |
|---|---|
| 起始main HEAD | 8781fdf2ee67efabec1b1a3457fb72126b28d729 |
| PLAN V5.56 | c9eb493d4918c5c09b0e78fe87e3836770f1043d |
| CURRENT | e67bc7e7e8f24d393a77feee2640b0ab769901fb |
| 策略总表 | dee00f525c2e633b30864e5db1b217d146378394 |
| 第二步工程审计矩阵 | af0ac32e5f0c4933ac72cd8998d7d656a8775c10 |
| 第二步至第四步主判定矩阵 | fead5f3d4d94982a3d29b227711374bcdffb8ffd |
| 第四步II-1设计审查矩阵 | ac7a7a588f87de50ee4d0dd74717068da0b1c2bc |
| 第九批路径定位报告 | 0d229bf6866cf594c3d9b7b6cad0d6d94840160f |
| B3 V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee |
| adapter-contract.ts | 2c41a65cfed4944e86263bf01a69844c62cf670a |
| HOME Adapter | 76833f4e1f0047ea182af0cc3b24fb3372cfef12 |
| EXP Adapter | d03155de1620c57046b149f6f838a516daabc015 |
| Studio Adapter | 68369dce2026a6d193e994c1450b97eb5f8b9007 |
| Admin Adapter | ec6ff6b5bdac92bdab8c5a3023021f30188b2586 |
| Personal Adapter | c9028c9c460d20bc3581cd1ec7f433fffce2feff |
| WATCH Adapter | 51ba93eb8ba40059a040885e0b1949223c2c60a9 |
| host-context.tsx | 725a7b80f755af1176f96c0351d80ec5cf2ccbeb |
| MohenHost.tsx | dc02569d74e38bcf29cd48ebc1ba82385cd8d872 |
| types.ts | 270a8e7bf99a74d9dd7b34fabc84a68c5217dc1c |

## 三、B3设计依据与当前代码

### 1. 已覆盖设计

- B3-CL-UX-001、B3-CL-RUNTIME-001、B3-CL-HOST-001及B3 V1.42 §1.1/§2.2/§3.7/附录C.2定义唯一Host、六工作面Adapter、Adapter输入/输出、最小上下文、允许动作、返回锚点、任务状态订阅和Runtime协作边界。
- Adapter只负责提供工作面情境、经授权的动作能力、返回锚点和任务状态订阅；不得自建Agent、全局任务状态或绕开Owner/Role/Project权限。
- 当前问题属于FE/BE/DATA工程实现差异，不是设计缺项。

### 2. FE｜六工作面注册路径已定位

| 工作面 | 当前文件/代码段 | 当前实现 |
|---|---|---|
| HOME | HomeDiscoveryStage.tsx#L209-L270 | getContext/getAllowedActions/getReturnAnchor/subscribeTaskState |
| EXP | ExploreWorkbench.tsx#L260-L329 | 同一V2接口；另有onSuggestionAdopted占位 |
| Studio | StudioWorkbench.tsx#L161-L201 | 提供Project/WorkRevision上下文 |
| Admin | AdminWorkbench.tsx#L133-L160 | 提供当前选中Work/Revision |
| Personal | PersonalSpaceWorkbench.tsx#L180-L195 | 个人域服务未接线，动作空列表 |
| WATCH | WatchGallery.tsx#L115-L145 | 提供Work/Revision和返回锚点 |
| 统一接口 | apps/web/app/lib/mohen/adapter-contract.ts#L17-L33 | 定义getContext/getAllowedActions/getReturnAnchor/subscribeTaskState及可选onSuggestionAdopted |

**逐项当前事实：**
- 六个Adapter均已注册，具备最小上下文和ReturnAnchor。
- 六个getAllowedActions均返回空数组；六个subscribeTaskState均为空退订函数。
- EXP有onSuggestionAdopted占位，但不能据此认定建议采纳已进入真实业务动作或产生回执。
- 空allowed actions本身不必然是缺陷：没有经授权的动作时，空列表是正确安全状态；不得为通过验收而虚构动作。

### 3. BE｜真实动作与任务事件链未定位

- 当前Adapter契约只定义方法接口；具体实现未接入统一服务端动作派发、任务状态事件流和TaskReceipt/ExecutionReceipt回传。
- B3定义了Runtime/Host/Adapter职责，但当前main未发现可验证的统一Adapter action dispatch或subscribeTaskState服务端实现路径。
- 本轮不把工作面已有业务API自动等同于Adapter统一动作服务；需要逐项映射现有业务API、权限、前置条件、结果和回执，无法定位的接口标记待补证。

### 4. DATA｜Adapter持久化映射未定位

- Adapter仅从工作面当前客户端状态组装TypedRef和ReturnAnchor；未见独立Adapter数据存储或统一服务端映射。
- Personal不传对象引用；HOME/EXP部分引用属于Demo数据模式。
- 未定位Adapter业务记录与主体/对象/状态/版本/时间/来源审计关系的统一物理映射；不得臆造表名、列名或Migration。
- 应优先复用各工作面既有业务记录、ExperienceState、事件和Checkpoint；是否需要新持久化结构须由真实Schema只读核验后决定。

## 四、B线整改要求与准入

**B线整改要求已明确，但本轮不准入代码实施。**

后续B线应限定为：

1. 六个Adapter逐项映射B3合同：getContext、getAllowedActions、getReturnAnchor、subscribeTaskState、onSuggestionAdopted（适用时）。
2. allowed actions仅返回当前主体、角色、对象状态和业务规则确实允许的动作；空列表可作为合法结果，不为UI展示或测试伪造动作。
3. subscribeTaskState连接真实任务状态事件，定义版本/序号/取消订阅/断线恢复/去重；不得用页面焦点变化事件冒充任务状态事件。
4. 每项动作调用必须经过服务端身份、Owner、ProjectMembership、对象状态和适用范围核验，产生可追溯结果/Receipt；Adapter不直接成为权限真源。
5. DATA优先复用工作面既有业务记录、ExperienceState和事件/Checkpoint；不得为Adapter单独建立第二套任务或状态真源。
6. E2E覆盖六工作面真实注册、动态上下文、允许动作、任务状态订阅、撤权/失效、跨面返回、Receipt及断线恢复。

**本轮不准入B代码实施的原因：**
- 第四步正式第二轮独立Reviewer待签。
- 依赖关系仍未建立可验证关系。
- 86 NOT_VERIFIED、G229 G_HOLD、A_G未闭合、E2E未验证。
- 现有路径虽已定位，但BE动作派发/任务事件与DATA持久化映射尚无完整可核验链。

登记结论：B_REMEDIATION_REQUIREMENT_SPECIFIED_ONLY；HOLD_B_IMPLEMENTATION_PENDING_DEPENDENCY_VERIFICATION_AND_INDEPENDENT_REVIEW。不是B线工程PASS，也不是生产HOLD解除。

## 五、策略表登记与下一项

- MOH-008四个步骤1.4字段独立写入；原分类、FE/BE/DATA/E2E、依赖和生产状态不变。
- 本批后正式步骤1.4累计251/308；四字段全空57项；39项历史断档39/39完成。
- 下一项：MOH-009（策略总表原始行253）。
- 未修改代码/API/Schema/DB/Migration/RLS/GRANT/Storage/Runtime/生产数据/部署；未运行测试/E2E/生产操作；未调用Provider、未产生费用。

## 六、提交与回读

- 本批原子写入：本报告、策略总表MOH-008四字段、progress、CURRENT、PLAN V5.57。
- 提交后回读核对308×39、逐行39列、251/308、57项空白、MOH-008报告定位、39/39历史断档、下一项MOH-009。
- 提交SHA由Git历史核验，不在本报告自引用。
