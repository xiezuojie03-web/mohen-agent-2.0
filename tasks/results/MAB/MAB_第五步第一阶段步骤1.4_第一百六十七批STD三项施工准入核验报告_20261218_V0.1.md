# 墨痕2.0｜MAB第五步第一阶段步骤1.4｜第一百六十七批STD三项施工准入核验报告

- 日期：2026-12-18（UTC+8）
- 仓库：`xiezuojie03-web/mohen-agent-2.0`；分支：`main`
- 执行计划：PLAN V5.34 §4.2第一阶段步骤1.4
- 起始main HEAD：`8c893e6027dfc972f9ec71755fd5f12645eb2054`
- 批次：第一百六十七批；按策略总表原始行序核验STD-003、STD-004、STD-008。
- 批次性质：只读施工准入核验；未修改应用代码、数据库、权限、Runtime、生产数据或部署；未运行测试/E2E/生产操作。

## 一、执行入口与断档追溯

| 文件 | 本轮Blob SHA | 核验 |
|---|---|---|
| `AGENTS.md` | `17de0608cfc2bc7a02c58dc2a0d6ea71dc660a0c` | 完整读取；执行边界 |
| `tasks/implementation/MAB/PLAN.md` | `876fef7a68d27c4464c280c5c0a1d5c77bdf792e` | 完整读取；V5.34；步骤1.4方法V0.5 |
| `tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md` | `de0c191c44877294e09977efef06fb0512f97a41` | 完整读取 |
| `tasks/implementation/MAB/AUTHORITY_INDEX.md` | `9f40e0d0873e501288933d1cf3608959c2e94be3` | 完整读取；权威路由未变 |
| `CURRENT.md` | `e3c542305ee861f60e138bd20609b751ea403c26` | 顶部摘要及当前任务块 |
| `MAB_STEP5_CLASSIFICATION_AND_ACCEPTANCE_STANDARD.md` | `4b836b42fb8c56a93d17ea98d7611636c7466526` | V0.5；沿用既有分类/准入标准 |
| `MAB_第五步第一阶段步骤1.4_39项执行断档历史追溯矩阵_20261218_V0.1.md` | `6a3bd69f7802cde3ebb1dd81c3be77464c33ffb2` | STD第三专业域组；本批仅处理原始行149—151 |
| 唯一策略总表 | `df2f695daf39b64d423e8abe9f7756f80dcf4b91` | STD-003原始行149、STD-004行150、STD-008行151；四字段均为空 |
| `308项全平台能力工程实现逐项审计矩阵_20261212_V0.1.md` | `af0ac32e5f0c4933ac72cd8998d7d656a8775c10` | V5.04相关行111、112、116；FE/BE/DATA/E2E原始定位 |

本批三项均为39项历史追溯矩阵中的断档能力：有第二步工程证据及第四步B3审查承接，但缺少正式步骤1.4报告及四字段登记；无正式步骤1.4跳过/不适用依据。三项均按策略总表原始行序执行。

## 二、共享设计与工程证据

| 来源 | Blob SHA | 本批适用范围 |
|---|---|---|
| `tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`（正文V1.42） | `7a82f6410396a44193484311eafc095c3b4c95ee` | §3.3 S-01—S-02；§11.5.11.2—§11.5.11.7；五阶段、中心舞台、用户暂停/停止与M5边界 |
| `Studio研究创作与作品交付技术规范_V1.1.md`（文件路径保留，正文V1.2） | `41784ec473d35c2e3ada2b451c1a37562a17993c` | §1—§2、§9.1、§9.3—§9.6；五阶段、U0—U4、单舞台、PAUSED/STOPPED/CANCELLED未实现边界 |
| `apps/web/app/studio/StudioWorkbench.tsx` | `68369dce2026a6d193e994c1450b97eb5f8b9007` | STD-003/004/008；五个tab、单stage-panel、U门、研究状态及无独立暂停/停止入口 |
| `apps/web/app/studio.css` | `711d5389b610467a6d1d29b05e0f414f565d61ad` | STD-004；单一stage-root/stage-panel布局及响应式样式 |
| `tests/e2e/stc03-studio-five-stages.spec.ts` | `3f17de93c0bd3bcf40adc3d0cbfb548cde8ab674` | STD-003/004；五tab、单面板、无旧三栏DOM及390px窄屏断言；测试源码非运行结果 |
| `apps/web/app/api/studio/research-tasks/[id]/resume/route.ts` | `888a91a9211c00ef780db2b4dc89206d20c937a9` | STD-008；只接受status=hold的受控续跑 |
| `apps/web/app/api/studio/research-tasks/[id]/status/route.ts` | `1f46a2efbd5b45e49bdc5ab61ef4ff535824a545` | STD-008；当前只有GET状态读取 |
| `apps/web/lib/studio-research.ts` | `f0cdf9f3537be2b035af1b469ffbae58a1333a29` | STD-008；hold/running/done及checkpoint、Receipt、Event、预算/前提恢复 |
| `supabase/migrations/202610280920_research_tasks.sql` | `1facb2b48a7bc5c22eb72acd17d32f5f6e930d60` | STD-008；research_tasks.status CHECK仅created/running/hold/done |
| `supabase/migrations/20261102105810_mab_studio_assets.sql` | `09dff5192c36fee5648c5006c923f428f3e0fac3` | STD-008；studio.projects.lifecycle_status仅ACTIVE/ARCHIVED |

## 三、逐项施工准入结论

### STD-003｜五阶段旅程导航

**继承分类：** 第1类“设计依据完整”；FE已实现，BE/DATA不适用，E2E无法验证；G229 G_HOLD、A_G=G待核实保留。

**当前证据：**
- `StudioWorkbench.tsx`定义委托、研究、认识、创作、交付五个可操作tab；每个tab带role=tab、aria-selected和U Gate状态。
- 同一`studio__stage-root`承担role=tabpanel；阶段切换只改变当前舞台展示，不调用后端阶段迁移，也不自动确认U0—U4。
- UI明确说明U0—U4是用户决策关口，D00—D05/G0—G5为独立生产/资格链，二者互不替代。
- E2E规格定义五tab、阶段切换、U门独立、单舞台及Demo隔离；第二步矩阵说明部分场景使用route mock，本轮未运行测试。

**独立结论：** `ADMIT_INHERIT_EXISTING_IMPLEMENTATION_NO_NEW_A_B_C_TASK`。继承现有五阶段导航，不新增导航状态机或后端阶段API。

**准入范围：** 仅保留现有tab导航与项目上下文；阶段点击不等于任务阶段迁移、U门确认或生产Gate。

**限制：** 真实生产登录态下跨刷新阶段/项目上下文恢复及U0—U4服务端回执未验证；G229 G_HOLD、A_G待核实保留；不宣称完整生产旅程PASS。

### STD-004｜单一中心视觉舞台

**继承分类：** 第1类“设计依据完整”；FE已实现，BE/DATA不适用，E2E无法验证；G229 G_HOLD、A_G=G待核实保留。

**当前证据：**
- 当前DOM只有一个`role=tabpanel`的`studio__stage-root`，通过条件渲染一次只出现一个`studio__stage-panel`。
- `studio.css`以stage-root/stage-panel组织单一中心舞台；局部内容可使用双列/自适应网格，不等于全局旧三栏。
- 当前Workbench无`data-legacy-col`和旧`studio__col--chat/research/work`类；E2E规格明确断言旧列标记为0、stage-panel仅1个。
- E2E规格还定义390px窄屏无横向溢出；本轮未运行，不能将断言源码视为浏览器验收。

**独立结论：** `ADMIT_INHERIT_EXISTING_IMPLEMENTATION_NO_NEW_A_B_C_TASK`。继承当前单一中心舞台，不新增第二舞台、不恢复旧三栏。

**准入范围：** 保留单一舞台、按需资料抽屉及唯一全局Host；舞台内部局部信息网格不改变全局单舞台责任。

**限制：** 桌面/平板/手机真实部署视觉和操作仍未验证；G229 G_HOLD、A_G待核实保留，不宣称R4完整体验PASS。

### STD-008｜项目暂停/继续/停止

**继承分类：** 第5类“工程实现缺陷，但设计依据完整”；FE/BE/DATA部分实现，E2E无法验证；G229 G_HOLD、A_G=G待核实保留。

**当前证据：**
- `StudioWorkbench.tsx`有研究HOLD提示和“继续研究”入口，但明确写明“本工作面没有独立的暂停/停止入口，任务状态由服务端决定”。
- 源码存在通用`STATE_TAGS.PAUSED`显示标签，但`currentResearch`持久状态类型仍仅为`done|hold`；展示标签不等于数据库状态。
- `POST /api/studio/research-tasks/[id]/resume`只接受服务端task.status=hold；没有用户主动pause/stop命令。status Route当前只有GET。
- `studio-research.ts`将预算不足、研究前提缺失、执行/Receipt不确定等系统原因写为hold，并用checkpoint、Receipt、Event和预算约束恢复；HOLD是系统阻断，不是用户主动暂停。
- `public.research_tasks.status`数据库CHECK仅允许created/running/hold/done；`studio.projects.lifecycle_status`仅ACTIVE/ARCHIVED。不得把Project归档、ResearchTask HOLD或生产Gate HOLD当作用户暂停/停止。

**设计依据：**
- B3 §11.5.11.3 B明确用户可选择继续补充、暂停/停止或接受证据边界；暂停/停止不确认U1。
- Studio技术规范V1.2 §9.3明确PAUSED、STOPPED/CANCELLED若后端无独立持久化状态，只能作为模拟，不得宣称生产状态已实现。
- B3 §11.5.11.4和M5既有任务/Checkpoint/Receipt/Event/预算链为唯一执行真源；不重建研究任务或Runner。

**独立结论：** `ADMIT_B_LINE_USER_PAUSE_STOP_CONTINUE_RESEARCH_TASK_STATE_MACHINE`。准入现有ResearchTask的用户主动暂停/继续/停止定点补齐；不改变Project生命周期，不替换M5 HOLD/续跑。

**准入范围：**
1. FE增加独立用户暂停、继续、停止操作和状态呈现；HOLD状态不得显示为用户主动暂停。
2. BE在现有ResearchTask/Checkpoint/Receipt/Event真源上增加受Session/Owner约束、幂等的用户状态迁移。
3. DATA按既有任务状态合同持久化独立PAUSED与STOPPED/CANCELLED语义并记录事件/回执；实际状态值及迁移遵循M5合同。
4. Continue必须恢复同一task与checkpoint，不新建任务、不自动增加预算；HOLD继续走现有前提核验/预算/Receipt续跑路径。
5. Stop/CANCELLED不得删除Project、Task或研究资产，不自动退款；历史和结算记录保留。若未来涉及删除、外部副作用或退款/预算政策变化，另行提交Owner。
6. `studio.projects.lifecycle_status`继续ACTIVE/ARCHIVED，不在本项新增项目级生命周期状态。

**限制：** 当前状态CHECK无PAUSED/STOPPED，未来需要经过授权的Migration及状态迁移实现；本轮不修改Schema/Migration/API/代码。G229 G_HOLD、A_G待核实、E2E无法验证保留；不得宣称暂停/停止已实现或生产PASS。

## 四、策略总表登记

仅修改STD-003、STD-004、STD-008三个能力的四个步骤1.4字段，共12个单元格；308项能力母集、能力ID、原始顺序、原分类、FE/BE/DATA/E2E及其他列保持不变。

| 能力 | 步骤1.4准入状态 | 准入范围 | 保留限制 |
|---|---|---|---|
| STD-003 | ADMIT_INHERIT_EXISTING_IMPLEMENTATION_NO_NEW_A_B_C_TASK | 继承五阶段tab导航，不新增任务 | E2E未验证；G229 G_HOLD、A_G待核实 |
| STD-004 | ADMIT_INHERIT_EXISTING_IMPLEMENTATION_NO_NEW_A_B_C_TASK | 继承单一中心舞台，不新增任务 | 真实多视口未验证；G229 G_HOLD、A_G待核实 |
| STD-008 | ADMIT_B_LINE_USER_PAUSE_STOP_CONTINUE_RESEARCH_TASK_STATE_MACHINE | ResearchTask用户暂停/继续/停止定点补齐 | 系统HOLD分离；未来Migration需授权；G229 G_HOLD、A_G待核实 |

## 五、顺序与下一项

本批严格按策略表原始行序：STD-003（149）→ STD-004（150）→ STD-008（151）。

完成本批后下一项为STD-I01（原始行152）。39项矩阵第三专业域组内STD-001/002虽然与本批同属Studio基础能力，但其原始行180/181，必须等原始行152—179之间的STD-I、STD-C、STD-D及STD-R05断档能力全部完成后再执行。

## 六、限制与边界

1. 本批只形成步骤1.4施工准入结论，不代表实际工程施工、能力完成、生产PASS、专业Gate签发或Owner验收。
2. 不修改308项能力母集、原始顺序或已完成204项结论；本批完成后步骤1.4累计213/308。
3. 不解除HOLD、DEFER、NOT_VERIFIED、NOT_RUN或G-HOLD；三项G229 G_HOLD、A_G待核实及E2E限制原样保留。
4. 不修改B3、MHKA、专业合同、应用代码、数据库、Migration、RLS/GRANT、Storage、Runtime、生产数据或部署。
5. 不运行测试/E2E/生产操作；不将E2E测试源码视为运行结果。
6. 本批无须新增Owner裁决；如后续Stop动作涉及删除、外部副作用或退款/预算政策变化，必须另行提交Owner。

## 七、提交与回读要求

- 本批写入：本报告、策略总表三项12字段、progress追加记录、CURRENT状态镜像、PLAN当前进度/下一项。
- AUTHORITY_INDEX权威来源及导航未变化，保持不修改。
- 所有变更在同一main原子提交；提交后回读报告、CSV、progress、CURRENT和PLAN，核对12个单元格、308行数据、39列、原始行序、213/308计数和下一项STD-I01。
- 本报告不自引用提交SHA；提交SHA由提交后Git历史核验并在任务回执中报告。
