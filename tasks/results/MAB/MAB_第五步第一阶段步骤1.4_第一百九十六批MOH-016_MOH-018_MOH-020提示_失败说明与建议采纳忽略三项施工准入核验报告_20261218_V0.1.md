# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百九十六批MOH-016/MOH-018/MOH-020三项施工准入核验报告

- 日期：2026-12-18（UTC+8）；仓库/分支：`xiezuojie03-web/mohen-agent-2.0` / `main`
- 执行计划：PLAN V5.67 §4.2第一阶段步骤1.4；起始main HEAD：`7b4bc2eae33aa9022b87360fc48a565e3b0f8619`；执行协议：TASK_EXECUTION_PROTOCOL V0.5
- 原始顺序：MOH-016（策略表原始行262）→ MOH-018（原始行263）→ MOH-020（原始行264）。三项连续，均属全局MoHen/提示与协作体验领域；共享B3、Experience和Host证据，但分别按A/C/A作出准入判断。
- 起始断点：MOH-015/017/019已按原始行259—261完成；本批三项四个步骤1.4字段均为空；下一领域GAT-001位于原始行265，须等本批之后处理。
- 本批为只读施工准入核验；未修改应用代码、API、Schema/Migration、DB、RLS/GRANT、Storage、Runtime、生产数据、环境变量或部署；未运行测试/E2E/生产操作；未调用Provider、未产生费用。

## 一、固定证据

| 来源 | Blob SHA | 本批用途 |
|---|---|---|
| B3 V1.42 | 7a82f6410396a44193484311eafc095c3b4c95ee | §2.2 Host/HINT、§5.2 Runtime、§7—8验收边界；B3-CL-UX/ENV/RUNTIME/ACC |
| Owner产品决策MAB-OWNER-PD-20261216-01 | 6f556dd6dba9ce815373b47a8d5ec3e0b48ca25b | PD-03账户默认值、工作面/会话覆盖、提示类型控制与不可静音通知 |
| MOHEN_PRODUCT_EXPERIENCE_CONTRACT | 0db641a25048096aa31cf8e557489b5d3d06a536 | §2.4主动提示的事件证据、理由、有效期、去重键、可选动作及失败关闭 |
| EXPERIENCE_CONTRACT | 9d001366ffaf8a262abc7883cc5885e0e15bc495 | §10.1呈现/交互/任务三轴分离、真实事件和回执边界 |
| AGENT_CONTRACT | 55acae846b894bedd1337c51e7bf698f04bb3610 | Agent建议与执行状态分离；Agent不得直接改写Truth/任务/治理决定 |
| 第三步85项历史触发矩阵 | 4b9c19f5228dcd6de00b599ef876c8301a04b18f | MOH-018原始触发状态、历史Production证据缺口 |
| 98项Ⅲ类条件触发核实总表 | 8bafe25f0613fd531383ae71f3d3563423cb8f11 | MOH-018触发条件与C类承接边界 |
| 第四步II-2 63项能力级B3审查矩阵 | f9822bbd4ebcf3f0114fe118a06c1cb22baa7e9a | MOH-016/020的设计覆盖、触发状态与G229约束 |

## 二、MOH-016｜自动提示与轻提示

**策略基线**
- 第4类“设计依据部分覆盖”；责任A线。
- B3 §11.2定义HINT/轻提示、事件依据及用户忽略/关闭；MOHEN_PRODUCT_EXPERIENCE_CONTRACT §2.4规定主动提示必须有可核验事件、证据引用、原因、有效期、去重键和可选动作。

**Owner已批准的偏好政策**
- PD-03（原始决策对象MOH-005）已接受“账户默认值 + 工作面/会话临时覆盖 + 提示类型控制”。
- 账户级设置构成长期默认偏好；工作面/会话级设置只临时覆盖，不反向静默改写账户偏好。
- 研究建议、一般主动提示、任务通知、审批通知、安全/权限/治理通知按类型分别控制。
- 用户可降低或关闭非必要研究建议和一般主动提示；必须送达的安全、权限、治理及关键审批通知不得被普通静音全部屏蔽。
- 偏好变更应可查看、可恢复并记录作用范围。本批复用既有PD-03，不新增Owner决策。

**当前main工程证据**
- `host-context.tsx`（Blob `725a7b80f755af1176f96c0351d80ec5cf2ccbeb`）仅在DEMO、工作面变化且无任务时，从`DEMO_MOHEN_SUGGESTIONS`生成提示；`dismissedHintSurfaceRef`只记录当前内存中的工作面忽略状态。
- `host-state.ts`（Blob `2a4d3ac0059be04dcb628a91cf25adb9c904d338`）按muted/autoHint/hint推导HINT；它是显示状态计算，不是持久化偏好服务。
- `MohenHost.tsx`（Blob `dc02569d74e38bcf29cd48ebc1ba82385cd8d872`）显示可忽略/打开的轻提示；Live不生成真实情境提示。
- BE未见Live情境分析、提示调度、频率/相关性策略或后台Agent提示服务；DATA未持久化账户级偏好、已忽略记录或提示触发原因；E2E无法验证。

**准入结论**
- `ADMIT_A_DESIGN_SUPPLEMENT_ONLY`；只准入A线设计补充，B线工程不准入。
- A线补充：账户默认偏好、工作面/会话临时覆盖及优先级；提示类型控制；安全/权限/治理/关键审批通知不可静音边界；偏好变更/查看/恢复/同步/重置；频率、相关性、去重与再次提示抑制；提示来源/理由/有效期/证据引用/可选动作。
- 必须保持呈现轴、交互轴、任务轴分离；静音/忽略不得改变任务状态。优先复用现有Host HINT状态和Experience事件合同，不建立第二提示偏好或通知真源。
- 第三步85项矩阵对MOH-016仍为`TRIGGER_UNDETERMINED_KEEP_NOT_VERIFIED`，G229保持`G_HOLD_RETAINED`，A_G=G；本次A线设计准入不等于已证明历史Production提示触发，也不释放生产验证。

## 三、MOH-018｜失败与不可执行说明

**策略基线**
- 第7类“证据不足，待核实”；责任C线。第三步85项矩阵与98项条件触发总表均要求保持触发状态未知，不自动纳入第五步。

**原始触发条件**
- 只有真实Provider/工具/权限/任务失败或不可执行时，才核验错误分类、责任方、目标对象/版本、解除条件、允许重试/禁止重试及用户可理解说明。
- 未接通与运行失败必须区分；不能把当前诚实HOLD、Demo取消态或静态错误文案当作真实Production失败事件。

**第三步历史证据核对**
- 85项历史触发矩阵中MOH-018：`TRIGGER_UNDETERMINED_KEEP_NOT_VERIFIED`；`confirmed_trigger=NO`且`confirmed_not_triggered=NO`，表示既未确认发生，也未确认未发生。
- 缺失证据包括覆盖原始触发时间窗的Production日志/归档、Vercel主应用与Supabase生产DB身份映射、真实用户/请求/事件/Runtime关联、能力对象/Revision/Owner/Gate回执。
- 历史候选Supabase项目未映射到Production DB，相关payload/details无capability_id，不能逐项证明MOH-018触发。第三步记录的Vercel Production日志留存窗口有限且当时未取得能力ID级证据；该历史检查不等于本轮重新查询当前Production。
- 本轮没有生产数据库/运行日志访问授权和可验证的身份映射；没有制造事件、没有以Demo/测试替代Production证据。

**准入结论**
- `C_REMAINS_UNVERIFIED_NO_A_B_ADMISSION`；不准入A线设计补充，也不准入B线工程。
- 保持HOLD；不得因代码存在诚实HOLD文案就推定真实失败能力已实现，也不得因未找到日志推定触发从未发生。
- 只有取得覆盖原始触发时间窗的完整历史日志/归档，并能关联Production部署、capability_id、主体、对象/Revision、请求与终态回执时，才按原标准重新打开第三步能力级核验。若要证明未触发，必须有完整日志/配置/功能开关/对象状态证据。
- 86状态沿用`NOT_APPLICABLE_TO_II-2_85_TRIGGER_BATCH`；G229继续G_HOLD，A_G=G；E2E NOT_VERIFIED。未获得新证据，不改变任何生产触发结论。

## 四、MOH-020｜用户采纳/忽略建议

**策略基线**
- 第4类“设计依据部分覆盖”；责任A线。
- B3 §11.2/§11.5.11.6明确用户可以忽略建议，Agent不得自动采纳事实/计划、保存WorkRevision或授权提交；产品体验合同§2.4要求提示有事件依据、原因、有效期、去重键和可选动作。

**当前main工程证据**
- `MohenHost.tsx`（Blob `dc02569d74e38bcf29cd48ebc1ba82385cd8d872`）提供Demo“采纳建议”动作。
- Adapter合同`adapter-contract.ts`（Blob `2c41a65cfed4944e86263bf01a69844c62cf670a`）通过`notifySuggestionAdopted`把明确采纳动作交给当前工作面。
- EXP `ExploreWorkbench.tsx`（Blob `d03155de1620c57046b149f6f838a516daabc015`）的回调只生成“待用户确认的候选”；舞台变化仍需用户在EXP中确认，不应把采纳建议直接等同于执行副作用。
- 当前采纳回调为本地Adapter函数，没有Live通用建议服务、采纳/忽略事件API、跨工作面动作处理或持久化决策记录；忽略状态仍写入Host内存引用，候选Demo状态保存在DemoSession。
- E2E定义了Demo闭环，但本批没有执行测试，也没有取得Live采纳/忽略生产回执。

**准入结论**
- `ADMIT_A_DESIGN_SUPPLEMENT_ONLY`；只准入A线设计补充，B线工程不准入。
- A线补充：建议版本/来源/目标工作面/用户主体/时间/理由/证据引用；接受、暂缓、忽略、撤销/过期状态语义；重复建议抑制与再提示条件；用户采纳与目标工作面二次确认分离；采纳与任务执行、修改事实、保存作品或授权提交等副作用分离；决策事件、审计、持久化与跨面回执边界。
- 不新增第二建议服务/事件真源；不把PD-04（情境摘要确认/纠正）扩展解释为已经批准完整建议状态机；超出已批准产品政策的事项才提交Owner。
- 第三步85项矩阵对MOH-020仍为`TRIGGER_UNDETERMINED_KEEP_NOT_VERIFIED`，G229保持`G_HOLD_RETAINED`，A_G=G；本次A线设计准入不等于已证明历史Production采纳/忽略事件触发，也不释放生产验证。

## 五、策略总表写入与顺序核验

- 本批严格按原始行262→263→264完成MOH-016、MOH-018、MOH-020；没有按能力编号重排，也没有跳过MOH-018。
- 仅写入三项各自四个步骤1.4字段，共12个单元格；不修改原分类、FE/BE/DATA/E2E、第三步触发状态、G229、A_G、原始来源和依赖字段。
- 本批后正式步骤1.4累计263/308；策略表45项四字段全空，均从GAT-001（原始行265）及之后开始；部分写入行0。
- MOH-016/020的A线准入与其历史Production触发未验证并存；MOH-018继续C类未决。三者均不得被计为Production PASS。
- 39项历史断档保持39/39；第一百七十四批D06/D07预审不计入完成数，第一百八十批正式核验记录继续有效。
- 未修改应用代码/API/Schema/Migration/DB/RLS/GRANT/Storage/Runtime/生产数据/部署；未运行测试/E2E/生产操作；未调用Provider、未产生费用。
- 本批原子写入：本报告、策略总表、progress、CURRENT、PLAN V5.68、AUTHORITY_INDEX导航指针。提交后逐文件回读，提交SHA由Git历史核验，不在本报告自引用。
