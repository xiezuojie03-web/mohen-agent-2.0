# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百八十六批MOH-006情境感知B线整改路径补证与准入核验报告

- 日期：2026-12-18（UTC+8）；仓库：xiezuojie03-web/mohen-agent-2.0；分支：main
- 执行计划：PLAN V5.55 §4.2第一阶段步骤1.4；起始main HEAD：c783f17610dc533d31b49b91e78c0d340a7fc850；协议：TASK_EXECUTION_PROTOCOL V0.5
- 批次：MOH-006｜情境感知（策略总表原始行251）
- 最终分类：第5类“设计依据完整、工程存在缺陷”；责任主线B｜工程缺陷定点整改。
- 本批性质：B线整改要求与代码路径补证，不是B线代码施工授权；未修改代码/API/Schema/DB/Migration/RLS/GRANT/Storage/Runtime/生产数据/环境变量/部署；未运行测试/E2E/生产操作；未调用Provider、未产生费用。

## 一、编号与来源核查

- 起始正式步骤1.4累计249/308；39项历史断档39/39完成；策略表59项四字段全空。
- 原始308项能力清单第381行、第二步工程审计矩阵第256行及策略总表均确认MOH-006名称为“情境感知”，ID/名称没有错位。
- 第九批路径报告中的“MOH-006｜Live与Demo连接态”只覆盖连接状态子切片（MohenHost连接态、host-context LIVE/DEMO状态），不是MOH-006完整情境感知能力的路径定位证明。
- 本批保留历史报告指针，补充六工作面Adapter的当前main直接路径，并明确BE服务端Context Projection与DATA持久化Schema尚未定位。策略总表source_lineage追加范围说明，防止把子切片误当完整能力路径。

## 二、关键来源Blob SHA

| 来源 | Blob SHA |
|---|---|
| 起始main HEAD | c783f17610dc533d31b49b91e78c0d340a7fc850 |
| PLAN V5.55 | 07731f22d7e53165c09d739d17ae09fb36bc4dbb |
| CURRENT | fa7f1c3e694f954aa8c8639f09b9e339ad7de54e |
| 策略总表 | d1f2ba863a9b3b0cc0c98c4886f166bb3d8bf52c |
| 原始308项清单 | e804c27136bc7e4c394e6b2800116c0a9ee06fcf |
| 第二步工程审计矩阵 | af0ac32e5f0c4933ac72cd8998d7d656a8775c10 |
| 第二步至第四步主判定矩阵 | fead5f3d4d94982a3d29b227711374bcdffb8ffd |
| 第四步II-1设计审查矩阵 | ac7a7a588f87de50ee4d0dd74717068da0b1c2bc |
| 第九批路径定位报告 | 0d229bf6866cf594c3d9b7b6cad0d6d94840160f |
| B3 V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee |
| AGENT_CONTRACT | 55acae846b894bedd1337c51e7bf698f04bb3610 |
| EXPERIENCE_CONTRACT | 9d001366ffaf8a262abc7883cc5885e0e15bc495 |
| API_TOOL_CONTRACT | f21fdd2c134726bda7adfae4b25fd6a183438942 |
| PERSISTENCE_BINDING_CONTRACT | ba9b1ef96a94f10086bb63821dce52d900ac598b |
| SECURITY_ACCESS_CONTRACT | 98839d2246689c31f6afcf36870119ff75db1802 |

## 三、设计完整性

- B3-CL-UX-001/B3-CL-ENV-001及B3 §1.1/§2.2/§3.7 C-06/§6.1定义唯一全局Host、六工作面最小情境、TypedRef@Revision、source/evidence refs、intent/purpose/scope、ReturnAnchor、ContextEnvelope及Adapter职责。
- AGENT_CONTRACT §7/§8定义服务端权限过滤后的Agent Context Projection；Experience Contract §9.3、API_TOOL_CONTRACT §10.4定义ContextEnvelope/TaskReceipt传输；PERSISTENCE_BINDING_CONTRACT §6.2定义L6 ExperienceState/事件/版本/Checkpoint持久化责任。
- 设计覆盖完整，不转A线；当前差异属于工程实现。

## 四、当前main工程路径

### FE｜路径已定位

| 文件与代码段 | 现状 |
|---|---|
| apps/web/app/lib/mohen/host-context.tsx#L240-L249 | 浏览器Host Provider调用activeAdapter.getContext()，不是服务端权限过滤投影 |
| apps/web/app/lib/mohen/adapter-contract.ts#L17-L33 | 定义getContext/getAllowedActions/getReturnAnchor/subscribeTaskState；动作为空、订阅为no-op |
| apps/web/app/lib/mohen/types.ts#L173-L190 | WorkfaceContext定义surface/label/typedObjectRefs/sourceRefs/evidenceRefs/projectRef/taskRef/intent/purpose/scope/returnAnchor/updatedAt |
| apps/web/app/components/HomeDiscoveryStage.tsx#L209-L270 | HOME上下文由本地Demo焦点卡片构造 |
| apps/web/app/explore/ExploreWorkbench.tsx#L260-L326 | EXP上下文由本地Demo焦点对象构造 |
| apps/web/app/studio/StudioWorkbench.tsx#L161-L201 | Studio提供project/work_revision引用和阶段intent/scope |
| apps/web/app/admin/AdminWorkbench.tsx#L133-L160 | Admin只传当前选中work/revision，主体/项目/任务上下文不完整 |
| apps/web/app/personal/PersonalSpaceWorkbench.tsx#L180-L195 | Personal Adapter当前typedObjectRefs恒为空 |
| apps/web/app/watch/WatchGallery.tsx#L115-L145 | WATCH提供当前work/revision引用及intent |

对应当前Blob SHA：host-context 725a7b80f755af1176f96c0351d80ec5cf2ccbeb；adapter-contract 2c41a65cfed4944e86263bf01a69844c62cf670a；types 270a8e7bf99a74d9dd7b34fabc84a68c5217dc1c；HOME 76833f4e1f0047ea182af0cc3b24fb3372cfef12；EXP d03155de1620c57046b149f6f838a516daabc015；Studio 68369dce2026a6d193e994c1450b97eb5f8b9007；Admin ec6ff6b5bdac92bdab8c5a3023021f30188b2586；Personal c9028c9c460d20bc3581cd1ec7f433fffce2feff；WATCH 51ba93eb8ba40059a040885e0b1949223c2c60a9；MohenHost dc02569d74e38bcf29cd48ebc1ba82385cd8d872。

### BE｜服务端实现路径未定位

- host-context.tsx仅为浏览器侧Adapter聚合；MohenHost LIVE保持NOT_CONNECTED。
- 精确仓库搜索ContextProjection、context projection service、ContextSnapshot、/api/mohen，未发现对应实现或Route。
- AGENT_CONTRACT §7/§8是目标合同，不是已实现服务；API_TOOL_CONTRACT §10.4是传输合同，不证明服务端投影已接通。
- 按计划将BE记为待补证，不臆造route、handler或服务文件位置。

### DATA｜持久化路径未定位

- types.ts只定义前端TypedRef、ContextEnvelopeV1和WorkfaceContext类型；注释明确不是权限凭据或业务真源。
- 当前上下文由页面状态即时构造；未定位统一持久化ContextSnapshot物理对象、表、Repository或恢复路径。
- PERSISTENCE_BINDING_CONTRACT §6.2定义L6 ExperienceState/事件/Checkpoint持久化责任，但不等于已有MOH-006专属快照表或绑定。
- 不猜测表名、列名、Migration或数据库现状。

## 五、B线整改要求与准入

**B线整改要求已明确，但本轮不准入代码实施。**

后续B线应限定为：
1. 按B3逐项核定六工作面的Actor/Role、Project、Task、Focus Object@Revision、source/evidence refs、intent/purpose/scope、ReturnAnchor；Personal/Admin缺项及Home/EXP Demo数据不得伪装为Live。
2. 服务端Context Projection从可信Session/Principal取身份，按ProjectMembership、对象Owner、Revision、用途/范围过滤；客户端TypedRef只作定位提示，不作授权。
3. 先核验现有ExperienceState、事件、Checkpoint及真实Schema，再决定上下文快照的版本/失效/恢复语义；不预设新表。
4. Live Runtime只有在P1-02/E-04及Runtime专项授权后才可消费服务端投影。
5. 验收覆盖六工作面动态焦点/项目/任务变化、身份/Owner隔离、撤权/过期Revision、UNKNOWN、上下文恢复、真实Runtime接收与Receipt。

**本轮不准入B代码实施的原因：**
- BE服务端Context Projection路径未定位。
- DATA持久化快照/Schema路径未定位。
- 依赖关系仍未建立可验证关系。
- 第四步正式第二轮独立Reviewer待签。
- 86 NOT_VERIFIED、G229 G_HOLD、A_G未闭合、E2E未验证。

因此登记：B_REMEDIATION_REQUIREMENT_SPECIFIED_ONLY；HOLD_B_IMPLEMENTATION_PENDING_BE_DATA_PATH_AND_DEPENDENCY_VERIFICATION_AND_INDEPENDENT_REVIEW。该结论不是工程PASS，也不是生产HOLD解除。

## 六、策略表写入与下一项

- MOH-006四个步骤1.4字段独立写入；source_lineage追加说明：第九批MOH-006仅定位Live/Demo连接态子切片，本批补齐六工作面FE路径并标明BE/DATA未定位。
- 其他分类、FE/BE/DATA/E2E、依赖和生产状态字段不变。
- 本批后正式步骤1.4累计250/308；四字段全空58项；39项历史断档39/39完成。
- 下一项：MOH-008（原始行252）。
- 未修改代码/API/Schema/DB/Migration/RLS/GRANT/Storage/Runtime/生产数据/部署；未运行测试/E2E/生产操作；未调用Provider、未产生费用。

## 七、提交与回读

- 本批原子写入：本报告、策略总表MOH-006四字段及source_lineage补充、progress、CURRENT、PLAN V5.56。
- 提交后回读核对308×39、逐行39列、250/308、58项空白、MOH-006报告定位与来源说明、39/39历史断档、下一项MOH-008。
- 提交SHA由Git历史核验，不在本报告自引用。
