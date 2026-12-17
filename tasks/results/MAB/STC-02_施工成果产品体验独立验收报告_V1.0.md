# STC-02｜HOME / EXP 施工成果产品体验质量独立验收报告 V1.0

- **验收结论：`FAIL`**（V1.0 历史基线，不撤销）
- **当前状态判定（2026-12-06 §14，Owner 委托技术核验后出具）：** **`PASS_WITH_LIVE_HOLDS`（成熟准出达成）**；Owner 已于 2026-12-06 在部署 `https://mohen-agent-2-0-kak9ly5u6-napoles1.vercel.app` 上完成 HOME/EXP 体验并认可。Live/HOLD 边界见 §14.5。
- **验收时间：** 2026-12-06（UTC+8）
- **验收仓库：** `xiezuojie03-web/mohen-agent-2.0`
- **验收分支：** `main`
- **本次审计HEAD：** `c2aec6b64f088c112e4fb9cb3e4fa4f9e23ea83e`
- **STC-02施工代码提交：** `5f32da2a4ce44ccea9c454812a88df11194d7b66`
- **Owner体验签收：** **已完成（2026-12-06，HOME/EXP/底座均已认可；见 §14.1）**
- **STC-03：** 冻结门的"STC-01/STC-02 成熟"条件已满足；启动仍须 Owner 明确批次启动指令
- **内容版本：** V1.2（2026-12-06 执行方追加 §12 整改复验、§13 EXP 版式重做、§14 准出判定；V1.0 判定与其证据作为历史保留，不撤销）

> 本报告是对STC-02施工成果的独立产品体验验收，不是施工方自检报告复核。结论依据当前main实际代码、签署设计基线和B3施工图合同。由于当前READY Preview不包含STC-02代码，本次没有把旧页面冒充为当前验收对象；视觉和真实浏览器交互项均如实标记NOT_RUN。代码证据已足以确认多项P1核心体验缺陷，因此总体结论为FAIL，而不是仅因部署缺失判定NOT_VERIFIED。
>
> **追加说明（V1.1）：** Owner 于 2026-12-06 授权连续自主施工后，执行方已按 §10 顺序完成定点整改并在本地真实 Chromium 上复核；整改事实、逐项关闭证据与新增缺陷见 §12。§4—§7 的 V1.0 表格原样保留为历史基线，§12.8 给出逐项状态迁移。**总体判定不变：仍未通过产品体验签收。**

## 1. 验收依据与权威身份

### 1.1 当前main权威入口

| 文件 | 当前版本/身份 | 当前Blob SHA |
|---|---|---|
| 根目录 `AGENTS.md` | 仓库级权威入口 | `5499315f02f574765f26bbad36172b08edad4263` |
| `CURRENT.md` | 当前状态镜像 | `d739dcc96e5ff4e76739cba03a51297a44545b67` |
| `tasks/implementation/MAB/PLAN.md` | V1.60 | `e6dae112dbba194516c211eb0b7438146efcf361` |
| `tasks/implementation/MAB/AUTHORITY_INDEX.md` | 当前权威索引 | `f8b656a50a53498c88ef1baa89df087d1c7934d2` |
| `tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md` | 当前执行协议 | `2fad741a4d465a086d997f2d2c88cd656d64a7ae` |
| `tasks/implementation/MAB/progress.md` | 追加式过程证据账 | `00097c7b7956031323cf718e43f7e9395a56a889` |
| B3唯一施工图册 | V1.9，§11.3、§11.4、§13、§14 | `19f2f76f32d80c6eeec149ff2f42fde81dc79596` |

### 1.2 体验设计权威

| 文件 | 本次读取范围/用途 | 当前Blob SHA |
|---|---|---|
| PDW-06 R4全平台整合交互原型 | 完整HTML；EXP工作面DOM、CSS、交互脚本 | `0102249b419409ee6696347db81ce9527b0e9435` |
| PDW-01 HOME正式交付入口 | §23.2—§24.6、§27；V1.8.3主体、27项、六视角、连续漫游和交接 | `5e9fc3d0cf07734751d689bb90d54283a62da588` |
| PDW-03 EXP正式设计入口 | §13、§14、§16及R7最终有效合同；对象驱动、动态Surface、用户确认、路径/证据语义 | `f8c27ff3402e8149b42f1b8e280e11e28da48eeb` |
| PDW-00全平台统一体验底座 | §9.2—§9.6、§10.16.2—§10.16.4；唯一Host、ContextEnvelope、状态轴和降级 | `07b72d3ec958c2b569450212c8c51a65f88c142d` |
| STC-01全局底座交付报告 | §1—§8；唯一MohenHost、Adapter V2、Demo隔离及Live HOLD | `274af6da76876dfb5aca31fec71864f626a690b4` |

**冲突处理：** 本次未发现需要Owner重新裁决的设计权威冲突。PDW-01 V1.8.3是HOME主体基线，PDW-00提供全局承载；PDW-03定义EXP对象驱动探索与双组件协作；PDW-06 R4是屏幕级最终整合基线；B3 V1.9负责工程化合同。任何当前代码实现均不能反向降低上述体验要求。

### 1.3 本次审计的主要代码与测试实体

| 实体 | 当前Blob SHA |
|---|---|
| `apps/web/app/components/HomeDiscoveryStage.tsx` | `f3cb0bdf92d11a194d75ea58ab80b20bbb8acdef` |
| `apps/web/lib/home-demo-fixtures.ts` | `d5c63eb8e2d792868053a52635a10d09c765bd35` |
| `apps/web/lib/home-card.ts` | `746fac9f690c097c0a97b0169162a8b0a05407f8` |
| `apps/web/lib/home-perspectives.ts` | `eb273ec441f3923287a4c5d78749cc1b41eae8f3` |
| `apps/web/app/five-ui.css` | `7feb02d1ac4720d45bb27b5d13b7157230fbefc6` |
| `apps/web/app/explore/page.tsx` | `886cd295fc076d423d51edbbdf88a1edf830da7c` |
| `apps/web/app/explore/ExploreWorkbench.tsx` | `4df8398efa4b5becf2b11f9086733a49dbc1e7ec` |
| `apps/web/app/explore/ExplorePresentation.tsx` | `084180022f56ef03d59fcb2024368aa6328466de` |
| `apps/web/app/lib/exploration/demo-exploration-repository.ts` | `b07a8d1f4a3b9d855dd58e27944953f60c674b61` |
| `apps/web/lib/exploration-model.ts` | `7859b3ebdc016570254b87f4c4c6b8e44aac764b` |
| `apps/web/app/explore.css` | `a0c4fdf470102d8e08dee1e9d9f6e4b1a55a253b` |
| `apps/web/app/components/MohenHost.tsx` | `4fde330ff8eb32e6c121fb9decd0c9ca6ec23112` |
| `apps/web/app/layout.tsx` | `0461e4d696323d2177c0bdd64f49b6aba4672880` |
| `tests/e2e/stc02-home-discovery.spec.ts` | `10b612843e69a49d49670a206db154948bbda776` |
| `tests/e2e/stc02-exp-origin-context.spec.ts` | `c0bf2fa1bde128dd642438017fafd47feb0baf45` |
| `tests/e2e/stc02-explore-spatial-evidence.spec.ts` | `215e5f219afad8aac0c1694b93fdb26c53b656a6` |

## 2. 代码提交、Preview与CI核验

### 2.1 代码版本

- 当前main HEAD：`c2aec6b64f088c112e4fb9cb3e4fa4f9e23ea83e`，提交信息为STC-04施工图权威记录同步。
- STC-02施工代码提交：`5f32da2a4ce44ccea9c454812a88df11194d7b66`，提交信息为`feat(stc02): align HOME and EXP skeletons with R4 blueprint`。
- STC-02代码提交已包含在当前main历史中；本次审计读取的是当前main文件，而不是旧窗口或旧本地副本。

### 2.2 Vercel Preview

| 项目 | 核验结果 |
|---|---|
| 最近查询到的READY Preview URL | `https://mohen-agent-2-0-nbvcind2e-napoles1.vercel.app` |
| Deployment ID | `dpl_3XsEBfYDqspA3AR5HAfwqWtfXeBH` |
| Deployment状态 | READY |
| 构建Commit | `c4012b95f464194bf2378cab199f42061a3c7994` |
| 创建时间 | 2026-12-05 21:26:40（UTC+8） |
| 是否包含STC-02代码提交 | 否 |

GitHub提交比较确认：从Preview构建提交`c4012b95`到STC-02代码提交`5f32da2a`，后者领先12个提交；当前main HEAD领先该Preview 15个提交。因此该READY Preview不是当前STC-02施工成果的运行版本。按STC-02代码提交及当前HEAD查询部署记录，未取得可确认包含这些提交的READY Preview记录。

生产别名`https://mohen-agent-2-0.vercel.app`指向STC-01-R2代码`936aa28c`，不是本次验收对象。

**结论：** 本次没有有效的当前STC-02 Preview可供实际运行验收。旧Preview不得作为当前代码的视觉/交互证据；本次不打开旧页面冒充验收，也未执行任何部署、alias或promote操作。

### 2.3 GitHub Actions CI

| Commit | Workflow | Run | 结果 |
|---|---|---:|---|
| STC-02代码提交`5f32da2a` | ci | #2788 / `47534292246` | completed / success |
| 当前main HEAD`c2aec6b6` | ci | #2791 / `47535626721` | completed / success |

两次CI的build job均成功。需要明确：CI步骤名为**“Playwright isolated specifications parse (no DB/browser)”**，它只解析隔离Playwright规格，不代表浏览器已启动、页面已渲染或用户旅程已实际执行。CI_GREEN只能证明该CI合同内的检查成功，不能证明本报告中的P1体验缺陷不存在。

## 3. 验收状态标记

- `CODE_VERIFIED`：直接读取当前main代码、组件调用、状态和测试代码后确认。
- `VISUAL_VERIFIED`：通过本次有效部署的真实渲染页面核实。
- `INTERACTION_VERIFIED`：在本次有效部署上实际操作核实。
- `NOT_RUN`：本次没有实际执行。
- `OWNER_REVIEW_REQUIRED`：需要Owner在有效运行产品上确认的体验判断。

本次所有代码结论均不冒充视觉或交互实测。由于没有包含STC-02代码的READY Preview，HOME/EXP实际页面渲染、多视口、触屏、键盘和完整跨页面操作均为NOT_RUN。

## 4. HOME逐项验收

| 验收项 | R4/PDW要求与B3合同 | 当前代码证据及判断 | 结论 |
|---|---|---|---|
| HOME主体与策展身份 | 首屏直接进入历史人文策展世界；不采用门户Hero、功能入口墙或工作面入口卡 | `page.tsx`装配`HomeDiscoveryStage`；组件有策展标题、说明、全宽轨道、组别身份层。代码结构已脱离旧门户主体 | **PASS / CODE_VERIFIED** |
| 六视角与漫游全部 | 六个专题视角+“漫游全部”；切换只改变策展组，不将视角做成独立页面 | `HomeDiscoveryStage.tsx`定义七个Dock入口；`home-perspectives.ts`提供视角定义；测试断言七项入口 | **PASS / CODE_VERIFIED** |
| 27项Demo身份 | 27项稳定ID、原顺序、内容身份和资格限制完整；Demo不得冒充Live | `home-demo-fixtures.ts`包含27项；`home-card.ts`生成稳定Demo TypedRef与cardId；组件显示Demo标记和S1/S2/S3状态 | **PASS / CODE_VERIFIED** |
| 横向连续轨道与多尺度卡片 | 连续横向策展漫游；多尺度错落；不得改为纵向信息流或等宽网格 | `HomeDiscoveryStage.tsx`使用横向viewport/track和八种尺寸模板；CSS使用flex轨道。但自动漫游到达末端后直接将`scrollLeft`重置为0，未建立无缝循环的重复轨道；属于可定位的体验连续性缺口 | **PARTIAL / CODE_VERIFIED / P2** |
| 自动漫游、暂停与手动控制 | 轨道位置连续推进；用户暂停、拖动、聚焦优先；减少动态偏好有效 | rAF推进、暂停按钮、左右控制、键盘空格/方向键和Reduced Motion监听均有代码实现；但实际速度、滚动连续性、触摸手势和运行时偏好切换未在浏览器验证 | **PARTIAL / CODE_VERIFIED；运行行为NOT_RUN** |
| 卡片材料与内容层次 | 卡片应按材料身份异质组织，形成主叙事、地点/地图、器物/图像、关系与同时代线索等内容层次 | 当前组件有narrative/object/map/scene类型、不同尺寸和底色；缩略区主要使用“文/器/图/景”字符及渐变，不足以仅凭代码证明已完整继承V1.8.3原型的视觉材料表达与内容节奏 | **NOT_VERIFIED / OWNER_REVIEW_REQUIRED** |
| 对象聚焦与附近线索 | 聚焦后显示当前对象、问题、来源/限制；最多4条线索；无证关系不得包装成因果或地理邻近 | 聚焦浮层、来源文字、资格状态、最多4条connections及中性“继续看看”按钮已实现；但每条线索没有独立展示关系谓词/证据定位，且实际视觉层次未运行验证 | **PARTIAL / CODE_VERIFIED** |
| HOME→EXP交接 | 传递typed objectRef@revision、source/evidence refs、问题/意图、焦点、视角、轨道phase及ReturnAnchor | 当前链接只传`return`视角、`card`卡片ID和`question`；没有传对象revision、sourceRefs、evidenceRefs或trackPhase。返回端也未获得完整焦点/轨道位置 | **FAIL / CODE_VERIFIED / P1** |
| EXP→HOME返回 | 恢复原视角、原卡片、轨道位置、问题和必要观察状态；目标端重新核验 | EXP返回链接只携带`returnKey`视角；HOME只从`focus`参数恢复卡片焦点，而返回链接未传`focus`。没有trackPhase恢复 | **FAIL / CODE_VERIFIED / P1** |
| Live资格与空态 | 只呈现G5/rights合格真实内容；无合格数据时保持诚实空态，不回退Demo | Live分支保持空态、不把27项Demo写入Live；与当前G5资格HOLD边界一致。实际G5数据恢复后的动态Feed读取能力仍未由本次验证 | **PARTIAL / CODE_VERIFIED / LIVE_HOLD** |
| 响应式与全局壳 | 桌面/平板/手机结构合理；320px无页面级溢出；不重复导航/Footer/MohenHost | 根布局唯一装配GlobalNav、Footer、MobilePrimaryNav和MohenHost；HOME CSS有窄屏规则。没有本次有效部署的多视口渲染证据 | **NOT_VERIFIED / CODE_VERIFIED结构；视觉NOT_RUN** |

**HOME判断：** 页面主体骨架、七视角、27项Demo和基础控制已实现；不能据此判定HOME体验完整通过。C-01对象交接/返回锚点不完整是P1；漫游循环存在P2；视觉继承与响应式仍需有效部署后核验。

## 5. EXP逐项验收

| 验收项 | R4/PDW要求与B3合同 | 当前代码证据及判断 | 结论 |
|---|---|---|---|
| 单一主舞台结构 | “单一探索主舞台+按需辅助组件+唯一全局MoHen”；不采用固定三栏/四Tab | `ExplorePresentation.tsx`具备topline、stage、path foot和默认关闭的evidence drawer；没有重复创建EXP专属MoHen | **PASS / CODE_VERIFIED（结构层）** |
| Focus与HOME入口对象继承 | HOME选中的对象/问题/来源应成为EXP当前Focus，保持精确身份与Revision | `ExplorePage`解析`card`参数并放入origin；但`ExploreWorkbench`初始化只调用`getOrCreateDemoExpState(origin?.question)`，不使用`origin.card`；Demo仓库固定以`wanan-bridge`为起始对象。HOME选择的对象不能被证明成为EXP Focus | **FAIL / CODE_VERIFIED / P1** |
| 动态视觉Surface | 根据对象、意图、证据和资格动态呈现关系、时间、空间、比较、当代联系或未知留白等一个主要视觉表达 | R4 EXP DOM包含动态舞台、对象热点、场景图形、时间节点、对象/媒介卡片和继续线索；当前`ExploreWorkbench`实际舞台主要是对象文字、主张、来源说明和候选列表，未装配相应的动态视觉Surface组件。舞台外壳存在，不等于舞台体验完成 | **FAIL / CODE_VERIFIED / P1** |
| Discovery Cues与用户确认 | 每条候选说明目标、理由和证据边界；用户确认后才改变Focus；拒绝不改变Focus | Demo候选事件、采纳/拒绝事件和按钮存在；候选由固定Demo关系生成，理由/证据引用较弱；Demo不代表真实Agent推理 | **PARTIAL / CODE_VERIFIED** |
| Trail/Branch/Back/Root | 支持上一步、前进、回到起点、分支创建/切换/恢复；路径不混入知识关系 | `backtrack()`先删除历史项，再调用`setFocus()`；但历史栈保存的是`demo:entity/...`完整subjectRef，而`setFocus()`按裸entityId查询`DEMO_EXPLORATION_ENTITIES`，会因查找不到目标而提前返回；同时`setFocus(prev, null)`中的null会触发当前Focus回填逻辑，修复类型后仍会重新压入当前项。界面可创建分支并显示数量，但未提供完整分支切换、回到根和路径节点导航 | **FAIL / CODE_VERIFIED / P1** |
| EvidenceDrawer | 当前Focus对应的主张、来源、版本、定位、认识状态、冲突、未知、权利/资格限制；焦点变化同步 | Demo证据抽屉显示当前Demo对象的来源文字、主张和证据说明；没有完整呈现来源稳定引用、版本定位、rights/qualification和撤权/失效状态。Live空态诚实，但Live证据闭环未接通 | **PARTIAL / CODE_VERIFIED** |
| 空状态与Live边界 | G5无合格内容时显示Live空态，不注入Demo；Runtime未接通不伪造Agent运行 | Live分支显示知识库暂无已发布成果并保留单舞台结构；Demo有模拟标识；Live Host仍按STC-01合同保持HOLD | **PASS / CODE_VERIFIED（诚实降级）；LIVE能力HOLD** |
| 空间/时间/比较/当代联系 | 按需呈现有证据边界的动态Surface；无geometry不绘制历史精确地图 | 当前EXP Demo UI未形成完整动态Surface；X-04 E2E规格只验证未认证请求返回401，不证明空间体验实现 | **PARTIAL / CODE_VERIFIED** |
| 响应式与可访问性 | 1440/1280/1024/768/390/320视口；焦点管理、ESC、触控目标、Reduced Motion | CSS存在移动断点，Escape可关闭证据/路径面板；但实际渲染、焦点陷阱/回焦、触控尺寸、窄屏可读性均未本次实测 | **NOT_VERIFIED / 运行NOT_RUN** |

**EXP判断：** 当前实现具备R4舞台容器和部分Demo状态/候选机制，但尚未实现R4所要求的对象驱动动态视觉探索主体；HOME选中对象未进入EXP Focus，回退/分支导航也不完整。两项核心体验能力不能判定通过。

## 6. 全局MoHen协作与跨工作面连接

| 验收项 | 代码证据与判断 | 结论 |
|---|---|---|
| 全局唯一身份/宿主 | `layout.tsx`根布局只装配一个MohenHost；HOME/EXP不创建第二Agent。 | **PASS / CODE_VERIFIED** |
| HOME情境适配 | HOME Adapter提供surface、Demo对象引用、intent、purpose及视角/卡片ReturnAnchor；但不包含对象revision、来源/证据refs和轨道phase。 | **PARTIAL / CODE_VERIFIED** |
| EXP情境适配 | EXP Adapter提供当前Demo Focus引用及EXP路径；ReturnAnchor只包含`/explore`，不能恢复完整HOME来源锚点；引用无精确revision。 | **PARTIAL / CODE_VERIFIED** |
| 呈现/交互/任务状态轴 | MohenHost具备面板、静音、Dock/浮动、Demo模拟任务等控制；Live无Runtime时显示HOLD。 | **PASS / CODE_VERIFIED（底座继承）** |
| Demo建议与EXP舞台动作 | 全局Demo建议通过`submitUserInput`形成模拟任务；EXP候选接受/拒绝由独立EXP事件处理。当前未证明全局MoHen建议与EXP舞台候选之间形成统一的“建议—用户确认—舞台动作”闭环。 | **PARTIAL / P2** |
| Live任务事件 | HOME/EXP Adapter的`getAllowedActions`为空、`subscribeTaskState`为空实现；STC-01报告明确Live Runtime接线受E-04/P1-02授权门约束。此项按既有授权门保持HOLD，不作为擅自要求本批越权接线的理由。 | **HOLD / NOT_IN_SCOPE越权解除** |

## 7. 实际用户旅程验收

| 旅程 | 代码/测试证据 | 结论 |
|---|---|---|
| 进入HOME→看到27项策展内容 | Demo Fixture和测试规格存在；测试未在本次浏览器执行 | **CODE_VERIFIED；VISUAL/INTERACTION NOT_RUN** |
| HOME切换视角、暂停/继续、横向浏览 | 对应控件和状态处理存在；循环末端重置问题已定位 | **PARTIAL；INTERACTION NOT_RUN** |
| 聚焦卡片→查看附近线索 | 聚焦浮层、connections映射和最多4条线索存在 | **CODE_VERIFIED；VISUAL/INTERACTION NOT_RUN** |
| HOME选中对象→EXP继续探索同一对象 | card参数被解析，但EXP初始化忽略origin.card并固定默认对象 | **FAIL / P1** |
| EXP接受/拒绝候选 | Demo事件模型和按钮存在；没有真实运行证据 | **PARTIAL / NOT_RUN** |
| EXP回退/分支/回到起点 | 回退重新压入历史栈；缺分支切换和完整路径导航 | **FAIL / P1** |
| EXP返回HOME原卡片/原轨道位置 | 仅返回视角参数；未传焦点和轨道phase | **FAIL / P1** |
| EXP唤起全局MoHen | 根布局唯一Host和工作面Adapter代码存在；Live保持HOLD，Demo为模拟 | **PARTIAL / NOT_RUN** |

## 8. 问题清单与严重等级

### P1｜必须整改

| 编号 | 问题 | 代码位置/证据 | 用户影响 |
|---|---|---|---|
| STC02-P1-01 | HOME→EXP没有继承选中对象。HOME只传card/question/return；EXP解析card却不使用；Demo EXP固定从`wanan-bridge`开始 | `HomeDiscoveryStage.tsx`交接Link；`explore/page.tsx` origin解析；`ExploreWorkbench.tsx`初始化；`demo-exploration-repository.ts`的`DEMO_EXPLORATION_START_ID`与`getOrCreateDemoExpState` | 用户从一个历史对象进入后，EXP可能显示无关默认对象；“沿线索继续探索”旅程不成立 |
| STC02-P1-02 | EXP未实现R4对象驱动动态视觉舞台，只有舞台壳和文字化主张/候选列表 | R4 HTML EXP DOM/脚本；B3 §11.4.2—§11.4.6；`ExplorePresentation.tsx`；`ExploreWorkbench.tsx`舞台内容；`explore.css` | EXP退化为文字信息工作台，缺少对象/关系/时间/空间等主要视觉表达 |
| STC02-P1-03 | EXP回退语义错误且分支导航不完整 | `ExploreWorkbench.tsx`的`backtrack()`与`setFocus()`：history存完整`subjectRef`，但`setFocus()`按裸ID查找，目标无法命中；且`null`触发当前Focus回填。当前界面只有创建分支/显示数量，没有分支切换、回到根、路径节点恢复 | 用户无法可靠回到前一探索焦点，不能稳定理解和恢复探索路径 |
| STC02-P1-04 | C-01返回锚点不完整 | HOME返回只接受`focus`参数；EXP返回链接只携带`returnKey`；Adapter未提供trackPhase和精确来源对象 | 返回HOME无法恢复原卡片、原焦点及横向轨道位置 |

### P2｜体验质量与验证缺口

| 编号 | 问题 | 代码位置/证据 | 用户影响 |
|---|---|---|---|
| STC02-P2-01 | HOME自动漫游到末端直接跳回0，没有无缝循环 | `HomeDiscoveryStage.tsx`自动漫游tick：`if (next >= max) next = 0`；单一卡片集合，无循环副本 | 连续策展漫游在末端出现可感知跳变风险 |
| STC02-P2-02 | 全局MoHen Demo建议与EXP舞台候选没有统一动作闭环；Adapter上下文缺revision/source/evidence引用 | `MohenHost.tsx`的`adoptSuggestion`；HOME/EXP Adapter的`getContext` | 用户可见“采纳建议”不一定意味着舞台按同一对象/证据上下文变化；上下文精度不足 |
| STC02-P2-03 | 关键旅程测试断言不足，不能证明对象身份和返回锚点 | `stc02-home-discovery.spec.ts`只检查链接包含card参数；`stc02-exp-origin-context.spec.ts`只检查视角返回；缺少同一对象Focus、revision、轨道phase、回退和分支端到端断言 | 测试通过也可能漏掉当前P1体验断裂 |

**P0：** 本次未发现需要定为P0的证据。  
**P1：** 4项。  
**P2：** 3项。

## 9. 浏览器、视觉、交互和测试真实执行状态

| 检查项 | 状态 | 说明 |
|---|---|---|
| 当前main源代码/组件/状态核验 | `CODE_VERIFIED` | 直接读取当前main文件及Blob SHA |
| PDW/R4/B3合同对照 | `CODE_VERIFIED` | 读取对应正式章节与完整R4 HTML实体 |
| 当前STC-02 READY Preview定位 | `CODE_VERIFIED` | 最新READY Preview为c4012b95，不包含STC-02代码 |
| 当前STC-02 Preview页面加载 | `NOT_RUN` | 没有有效的当前代码Preview，不访问旧页面冒充 |
| HOME桌面/平板/手机真实渲染 | `NOT_RUN` | 无当前版本有效部署 |
| EXP桌面/平板/手机真实渲染 | `NOT_RUN` | 无当前版本有效部署 |
| HOME卡片聚焦/附近线索/漫游实际操作 | `NOT_RUN` | 未实际操作当前部署 |
| HOME→EXP→HOME端到端操作 | `NOT_RUN` | 未实际执行；代码层已确认P1断点 |
| EXP候选确认/拒绝/回退/分支操作 | `NOT_RUN` | 未实际操作当前部署；代码层已确认回退/分支缺陷 |
| 320px横向溢出/安全区/触控目标 | `NOT_RUN` | CSS存在不等于真机/浏览器验证 |
| CI #2788/#2791 | `PASS` | 构建与CI工作流成功；Playwright仅解析规格，不启动浏览器 |
| Owner真实体验签收 | `OWNER_REVIEW_REQUIRED` | 必须在包含当前STC-02代码的有效Preview上完成 |

历史progress记录的STC-02本地运行/浏览器结构核验和17/19 E2E结果仅作为施工过程证据，不替代本次独立验收；本次未重新执行这些本地环境测试，也不把历史截图视为当前main线上运行证据。

## 10. 整改建议与顺序

本次仅提出定点整改建议，不执行整改。

1. **先修复C-01对象身份与ReturnAnchor：** 以HOME实际选中对象为EXP初始Focus；传递Demo/Live正确TypedRef、精确revision、source/evidence refs、问题/意图、perspective、cardId、trackPhase和originReturn；目标端重新核验；返回恢复原卡片和轨道位置。不得只传标题、topic或question。
2. **补齐EXP动态视觉Surface：** 以R4实际EXP场景和B3 §11.4.2—§11.4.10为基线，建立对象驱动的主视觉表达和按需Surface；关系、时间、空间、比较、当代联系和未知状态必须有证据/资格边界；不得只把文字主张包在单舞台容器里。
3. **修复探索路径状态机：** 将backtrack改为真实历史恢复而不是再次追加FOCUS_SET；补齐分支切换、回到起点、已访问节点恢复及路径/Focus/Evidence同步；确保观察布局不误写Trail。
4. **修复HOME无缝循环：** 按V1.8.3与PDW-01最终合同实现无缝循环或等效无跳变轨道；同时验证用户暂停状态、手动滚动、焦点/悬停和Reduced Motion运行时变化。
5. **补齐MoHen情境协作：** Adapter提供最小、准确且有版本的对象/来源/证据上下文；Demo建议接受后必须走用户确认动作并作用于当前EXP舞台；Live Runtime仍遵守P1-02授权门，不得伪造。
6. **补齐自动化验收规格：** 至少增加“任意HOME卡片→EXP同一对象Focus→改变焦点→回退→分支切换→返回HOME原卡片/轨道phase”的端到端断言；覆盖撤权/Revision失效、候选拒绝不改变Focus、Demo网络隔离、Live空态。
7. **取得有效Preview后再做实际运行验收：** Preview必须明确构建自当前main或包含STC-02提交的后继commit；逐项完成1440×900、1280、1024、768、390、320视口、键盘、触屏、Reduced Motion和完整用户旅程；保留真实截图/运行日志，并与源码SHA对应。

## 11. 执行边界与最终裁决

- 本次未修改任何生产代码、API、数据库、Schema、Migration、RLS、GRANT、Storage、Live Runtime、G5或Vercel部署配置。
- 本次未创建部署、未修改Preview/Production alias、未promote、未启动STC-03、STC-04或STC-05施工。
- 本次只形成独立验收报告并同步当前状态/权威索引/过程账。
- STC-02的Demo技术自检和CI通过不构成产品体验通过。
- 由于P1核心旅程缺陷已由当前代码证据确认，本次总体结论为：

# `FAIL`

**STC-02未通过产品体验质量独立验收。** 当前存在4项P1、3项P2；HOME/EXP真实视觉和交互仍未验证；Owner仍需在有效Preview上完成体验签收。STC-03继续暂缓。后续整改、有效Preview部署和任何下一批施工均须按Owner后续明确决定执行。

## 12. 整改复验记录（内容版本 V1.1 · 2026-12-06）

本节由执行方在 Owner 授权的连续自主施工（STC-01 全局底座收口 + STC-02 自身能力 + C-01 连接）中追加，登记针对 §8 问题清单的整改落地与本地真实浏览器复核结果。§1—§11 的 V1.0 判定与证据保持原样，本节只追加事实，不覆盖历史。

### 12.1 整改提交与生命周期

| 项 | 内容 |
|---|---|
| 整改代码提交 | `7675c9c3`（父提交 `551150b7`；唯一分支 `main`） |
| 施工依据 | PDW-06 R4（屏幕级基线）、PDW-01 V1.8.3、PDW-03、PDW-00；B3 V1.13（本批回填后的内容版本，施工时基线为 V1.12）；PLAN V1.64 |
| 未新建 | 未新建平行施工计划、未新建平行验收报告、未新建分支/PR |
| 未触碰 | 生产 DB / Schema / Migration / RLS / GRANT / Storage / Live Runtime / G5 / Vercel 配置 |

### 12.2 P1 逐项关闭证据

| 编号 | V1.0 问题 | 整改内容 | 代码与测试证据 | 当前状态 |
|---|---|---|---|---|
| STC02-P1-01 | HOME→EXP 未继承选中对象 | C-01 链接改为携带 `object/objectType/revision/evidence/source/question/card/return/topic/phase`；EXP 端按 typed ref 逐项重核（模式、`demo:` 命名空间、对象存在、revision 一致、证据引用一致），解析成功即以该对象建立初始 Focus；同一 Manifest 同时含金泽 4 项与 HOME 27 项 | `HomeDiscoveryStage.tsx` `exploreHref`；`explore/page.tsx`；`demo-exploration-repository.ts` `resolveDemoEntryRef`/`createDemoExpSession`；`tests/e2e/stc02-c01-home-exp-journey.spec.ts` 步骤 1、`tests/unit/stc02-demo-exp-fixture.test.ts` | **已整改 / CODE_VERIFIED + LOCAL_BROWSER_VERIFIED** |
| STC02-P1-02 | EXP 只有舞台壳，未实现对象驱动动态视觉 | 新增 `ExploreSurface.tsx`：按对象/意图/证据选择一个主 Surface（object / relation / time / spatial / compare / present / unknown）；空间精度阶梯（无经验证几何不绘历史地图）、时间口径与缺环、并置比较的可比性说明、未知留白；"换一种看法"只列当前对象有证据支撑的表达 | `ExploreSurface.tsx`；`ExploreWorkbench.tsx` surface 选择；`explore.css`；E2E 断言 `.exp-surface[data-surface='time'|'unknown']` 与单主视觉计数 | **已整改 / CODE_VERIFIED + LOCAL_BROWSER_VERIFIED；视觉审美仍 OWNER_REVIEW_REQUIRED** |
| STC02-P1-03 | 回退语义错误、分支导航不完整 | `exploration-model.ts` 改为 append-only Trail：`TransitionRecord` 增 `transitionId/fromFocus/toFocus/branchId/candidateRef`，`BranchState` 增 `parentBranchId/forkTransitionId/rootFocus/transitionIds/headIndex`；回退/前进只移动分支 head，不删除历史；新增 `BACK_STEP/FORWARD_STEP/RETURN_START/BRANCH_SWITCHED`；分支切换恢复各自 Focus | `apps/web/lib/exploration-model.ts`；`ExploreWorkbench.tsx` 路径控件；`tests/unit/stc02-exploration-model.test.ts`（17 项）；E2E 步骤 3—6（回退、前进、另开分支、切换分支、回到起点） | **已整改 / CODE_VERIFIED + LOCAL_BROWSER_VERIFIED** |
| STC02-P1-04 | C-01 返回锚点不完整 | HOME 侧恢复 `return/card/focus/phase/question`；EXP 返回链接同时携带 `return/card/focus/phase/question`；`phase` 按 HOME 同一规范 `toFixed(4)` 序列化；HOME 恢复轨道相位后再恢复卡片焦点，且只在卡片不可见时滚动，避免覆盖已恢复相位；Adapter V2 提供 `sourceRefs/evidenceRefs/selectedRef/revision` | `ExploreWorkbench.tsx` `returnHref`；`HomeDiscoveryStage.tsx` 返回锚点恢复；`app/page.tsx` 解析 `phase`；`adapter-contract.ts`；E2E 步骤 7 断言恢复原卡片、原标题与 `phase` 参数/`data-track-phase` | **已整改 / CODE_VERIFIED + LOCAL_BROWSER_VERIFIED** |

### 12.3 P2 逐项关闭证据

| 编号 | V1.0 问题 | 整改内容 | 证据 | 当前状态 |
|---|---|---|---|---|
| STC02-P2-01 | 自动漫游末端跳回 0，无无缝循环 | 轨道渲染两份卡片集合，副本 `aria-hidden="true"`、`tabIndex=-1`、`data-clone="true"`、无事件处理器；`phase` 归一化到 `[0,1)` 并按副本宽度回卷，越过一份即回卷，末端不跳变；主集合仍为 27 项唯一身份 | `HomeDiscoveryStage.tsx`；`five-ui.css` `.mo-discovery__card--clone`；E2E 断言主集合 27、副本 27 且副本不可交互 | **已整改 / LOCAL_BROWSER_VERIFIED** |
| STC02-P2-02 | Demo 建议与 EXP 候选无统一闭环；Adapter 上下文缺 revision/来源/证据 | Adapter V2 提供 revision/source/evidence 与 `onSuggestionAdopted`；全局墨痕采纳建议后只通知未来工作面，EXP 仅据此生成"待用户确认候选"，不改舞台、不伪造已提交状态；舞台改变仍须用户面内确认 | `adapter-contract.ts` `notifySuggestionAdopted`；`MohenHost.tsx` `adoptSuggestion`；`ExploreWorkbench.tsx` `onSuggestionAdopted` | **已整改（语义层）/ CODE_VERIFIED；真实 Agent 推理仍 HOLD** |
| STC02-P2-03 | 关键旅程测试断言不足 | 新增 `tests/e2e/stc02-c01-home-exp-journey.spec.ts`（5 项：完整旅程、未绑定来源诚实 HOLD、对象不可用、跨模式拒绝、无交入参数不注入 Live）；重写 `stc02-home-discovery.spec.ts`、`stc02-exp-origin-context.spec.ts`；新增 `tests/unit/stc02-demo-exp-fixture.test.ts`（9 项） | 见 §12.5 执行计数 | **已整改** |

### 12.4 整改中新增发现并已修复的缺陷

| 编号 | 问题 | 影响 | 修复 | 状态 |
|---|---|---|---|---|
| STC02-HYD-01 | 演示模式下刷新页面触发 React 水合不匹配（横幅与 seal 演示标记按 `mode` 分支，服务端为 LIVE，客户端首帧为 DEMO），React 整体重建该子树 | 演示模式真实用户刷新即可能出现内容闪动与状态丢失 | 横幅与 seal 演示标记改为挂载后渲染；宿主仍在首个 layout effect 安装 Demo 网络隔离守卫，保证隔离不退化 | **已修复 / LOCAL_BROWSER_VERIFIED（零 console/pageerror；Demo 模式零 `/api` 请求）** |
| STC02-MOB-01 | ≤767px 时 R4 视角 dock 与漫游控件落入 STC-01 固定底部主导航之后（dock y=790—882 被 z=30 导航覆盖），窄屏不可用；墨痕轻提示近乎通栏压住左侧控件 | 手机端无法切换视角、无法暂停漫游 | 按 R4 窄屏取值叠加主导航高度与安全区：dock/漫游控件上移到导航之上、dock 左对齐并让出右侧墨痕标记位置、收窄轻提示、触屏隐藏方向键提示与左右按钮（滑动替代） | **已修复 / LOCAL_BROWSER_VERIFIED（390/320 无重叠、无横向溢出）** |
| STC02-CFG-01 | 20/27 项 HOME Demo 卡片为未绑定来源的策展主题（`source=""`），无法形成 Focus 契约要求的 `sourceRef` | V1.0 未覆盖该边界：C-01 会对这些卡片产出"没有可核验的当前对象"的笼统空态 | HOME 侧对未绑定来源卡片不再承诺探索入口，就地说明原因；EXP 侧新增 `ORIGIN_UNBOUND` 状态，深链交入时诚实 HOLD 并说明"尚未绑定来源与证据"，不编造 demo 来源、不静默替换对象 | **已修复 / LOCAL_BROWSER_VERIFIED** |

### 12.5 本地真实执行矩阵

| 检查 | 命令/环境 | 结果 |
|---|---|---|
| 类型检查 | `pnpm --filter @mohen/web typecheck` | PASS（exit 0，无诊断） |
| 全量单元测试 | `pnpm test:unit` | 993 过 / 2 败；2 败均为 `tests/unit/mab-m5-formal-chain-wiring.test.ts` 第 2/3 项，属本地 `.env.local` 隔离环回库 formal 链数据依赖（progress.md 自 2348 行起长期登记，CI 无 `.env.local` 时全 SKIP），非本批回归 |
| STC-01/STC-02 E2E（本地真实 Chromium，单 worker） | `stc01-global-shell`(21) + `stc01-demo-mohen`(5) + `stc02-c01-home-exp-journey`(5) + `stc02-home-discovery`(7) + `stc02-exp-origin-context`(4) + `stc02-exp-session-owner-only`(2) + `stc02-explore-spatial-evidence`(1) | 40 项中 39 过；唯一失败为 `stc01-demo-mohen` 首个用例在 dev 冷编译下 15s 内未完成导航（隔离复跑 5/5 过，且已把该等待上限提到 30s 以免把编译延迟判成缺陷） |
| 真实浏览器水合与网络隔离 | Chromium；`/`、`/explore`、`/personal` × 1440×900 与 390×844 × Demo/Live | console error 0、pageerror 0、横向溢出 0；Demo 模式 `/api` 请求 0；Live 模式仅一次 `/api/session/me` |
| 窄屏几何 | 390×844、320×640 | dock/漫游控件/墨痕标记/轻提示互不重叠，dock 位于固定主导航之上，无横向溢出 |
| 生产构建 | `pnpm --filter @mohen/web build` | PASS（`/explore` 按需服务端渲染） |

详细运行时间戳、失败原文与修复过程见 `tasks/implementation/MAB/progress.md` 对应回执。

### 12.6 部署与 CI 状态

| 检查 | 状态 | 说明 |
|---|---|---|
| 整改提交 CI | 见 §12.9 回写行 | 推送 `7675c9c3` 后 GitHub Actions `build` 工作流已触发 |
| 包含本批代码的 READY Preview | **NOT_RUN** | 本次未创建、未指定新的唯一验收地址；`fb2f7a69` 之前的 Preview 不含本批代码，不得充当当前验收地址 |
| 部署侧浏览器矩阵 | **NOT_RUN** | 无部署地址即不执行，不以本地结果冒充线上 |
| 物理真机 / 真实屏幕阅读器 | **NOT_RUN** | 本次仅有本机 Chromium 模拟视口 |

### 12.7 仍未关闭 / 维持 HOLD

- Owner 产品体验签收：**未完成**（必须先有包含本批代码的有效运行地址）。
- Live Runtime / TaskReceipt / ExecutionReceipt / Checkpoint：HOLD（E-04/P1-02 授权门）。
- Live 数据面（生产 DB / Schema / Migration / RLS / GRANT / Storage）：HOLD；本次未写任何生产表。
- H-12（EXP 会话持久化）、H-13（关系图证据回链）、H-18（空间几何）：HOLD；Demo 仍只在当前标签页内保存探索状态。
- STC-03/04/05：未启动，受 `MAB-STC-03-OWNER-SEQUENCE-GATE-01` 冻结。

### 12.8 §4—§7 结论状态迁移（供快速对照）

| V1.0 条目 | V1.0 结论 | 当前结论 |
|---|---|---|
| HOME 横向连续轨道 / 无缝循环 | PARTIAL（P2-01） | PASS / LOCAL_BROWSER_VERIFIED（无缝循环 + 副本不可交互） |
| HOME→EXP 交接 | FAIL（P1-01） | PASS / LOCAL_BROWSER_VERIFIED（同一对象身份、修订、证据、相位往返） |
| EXP→HOME 返回 | FAIL（P1-04） | PASS / LOCAL_BROWSER_VERIFIED（原视角/原卡片/原轨道位置） |
| EXP Focus 与 HOME 入口对象继承 | FAIL（P1-01） | PASS / LOCAL_BROWSER_VERIFIED |
| EXP 动态视觉 Surface | FAIL（P1-02） | PARTIAL→PASS（结构层）/ LOCAL_BROWSER_VERIFIED；视觉审美 OWNER_REVIEW_REQUIRED |
| Trail/Branch/Back/Root | FAIL（P1-03） | PASS / LOCAL_BROWSER_VERIFIED |
| Discovery Cues 与用户确认 | PARTIAL | PARTIAL：候选仅经用户确认后才改变 Focus 已由测试覆盖；候选推理仍为 Demo 规则，真实 Agent 推理 HOLD |
| EvidenceDrawer | PARTIAL | PARTIAL：Demo 呈现主张/来源/证据边界；来源稳定引用、rights/qualification 与撤权链路仍待 HOLD 解除 |
| 响应式与可访问性 | NOT_RUN | 本地 Chromium 1440/768/390/320 结构与溢出已实测；**部署矩阵、真机、屏幕阅读器仍 NOT_RUN** |
| 未绑定来源策展主题 | 未覆盖 | 新增诚实 HOLD 路径（CFG-01） |

### 12.9 CI 回写

- 提交 `7675c9c3` 的 GitHub Actions `build` 工作流：**SUCCESS**（run `47622133281`，job `145995366058`，开始 2026-12-06T07:17:42Z，完成 2026-12-06T07:19:09Z）。
- CI 通过只证明构建/自动检查在该提交上成立；**不构成产品体验通过**，也不替代部署浏览器矩阵、真机与屏幕阅读器验证。
- 部署地址与 Owner 体验签收：**NOT_RUN / 未完成**，须由 Owner 指定有效运行地址后执行。

## 13. EXP 版式按 R4 基线重做（内容版本 V1.2 · 2026-12-06）

本节追加于 Owner 指正「主页基本符合、EXP 页面还不太一致」之后，登记 EXP 屏幕级版式重做与随之暴露的两项可操作性缺陷修复。§1—§12 的原判定与证据保持原样，本节只追加事实。

### 13.1 触发与依据

| 项 | 内容 |
|---|---|
| 触发 | Owner 2026-12-06：「主页我看页面基本符合了，但 exp 页面还不太一致……请检查修正」；同日既有口径「只看真实空数据状态、无数据处如实说明」＋`MAB-OWNER-SIMPLIFY-01` |
| 版式基线 | PDW-06 R4 `#expWorkspace`：全幅舞台、右上圆形/胶囊工具、左下 `exp-world-caption`、底部胶囊 dock、按需证据层 |
| 被推翻的旧判断 | `MAB-STC-02-R4-LIVE-EMPTY-01` 中「EXP 结构本就与 R4 一致、未改」；本轮复核确认 EXP 仍为白卡片分栏（`r4-exp-topline`/`r4-exp-workarea`/`r4-exp-stage-head|content|foot`），与 R4 单舞台不一致 |
| 提交 | `42fa39d1`（父 `6884172c`，唯一分支 `main`，已推送） |

### 13.2 重做内容

| 面 | 变更 |
|---|---|
| 舞台结构 | 外层仅 `.explore.r4-exp` > `section.r4-exp-stage`：全幅舞台铺满导航与页脚之间，不套白卡；`.r4-exp-art` 为装饰渐变，不表达地理、距离或历史位置 |
| 工具层 | 右上三枚 34px 胶囊：`≡ 探索路径`、`↗ 依据与原件`、`返回来处`；路径与证据为按需浮层（`r4-exp-narrative`/`r4-exp-evidence-drawer`），默认关闭，Escape 关闭 |
| 说明卡 | 左下 `.r4-exp-caption`：kicker + h1 + 诚实说明 + `.r4-exp-state` 起点状态 + 路径控件（上一步/前一步/回到起点/另开分支/分支 chip） |
| LIVE 空态 | 移入舞台 `.r4-exp-empty`：「知识库暂无已发布成果」＋「没有绑定真实来源、修订与公开展示资格的内容」；不使用演示样例充数；会话/路径 HOLD 说明（H-12/H-13）保留在说明卡 |
| 对象态 | `explore__origin` 与「演示模式 · 模拟夹具，不代表正式知识结论或 G5 资格」说明移入说明卡；舞台只留当前对象 Surface、可转向候选、通知与重置 |
| Demo 舞台内容 | 新增 `.r4-exp-demo-stage` 两栏网格（当前对象 / 可转向候选），避免被舞台 flex 横排成三列并让「重置演示」悬空 |

### 13.3 重做中暴露并修复的版式缺陷

| 编号 | 缺陷 | 证据 | 修复 | 状态 |
|---|---|---|---|---|
| EXP-LAY-01 | 左下说明卡绝对定位压在舞台视角按钮上，拦截点击 | `stc02-c01-home-exp-journey` 实测 `locator.click` 报 `<button aria-label="回到起点"> ... intercepts pointer events`，直接导致主旅程用例 30s 超时 | `.r4-exp-dynamic-stage` 左侧预留说明卡栏位（`clamp(16px,2.4vw,34px) + min(392px,46%) + clamp(16px,2vw,28px)`），交互内容不再落在卡片下方 | **已修复 / LOCAL_BROWSER_VERIFIED（几何量测 `overlap=false`，命中层为舞台）** |
| EXP-LAY-02 | ≤767px 说明卡浮层底部被固定主导航遮挡、正文被 D-03 墨痕 Mark 压住；舞台按视口硬钉高度会被 68px 演示横幅推到底栏之下 | 390×844 截图（文字被 Mark 覆盖）与几何量测（caption 底边落在 788—844 底栏带内） | 说明卡改为流内沉底并 `margin-bottom: calc(88px + env(safe-area-inset-bottom))` 让出 Mark 区域；窄屏舞台改为与 HOME 一致的 `min-height: calc(100vh - 106px - safe-area)` 流式高度，`overflow: visible` | **已修复 / LOCAL_BROWSER_VERIFIED（390×844 LIVE 文档高度 844、说明卡完整可读）** |

### 13.4 本地真实执行矩阵（本批）

| 检查 | 命令/环境 | 结果 |
|---|---|---|
| 类型检查 | `pnpm --filter @mohen/web typecheck` | PASS |
| 生产构建 | `pnpm --filter @mohen/web build` | PASS（多次重建以复核 CSS 产物） |
| E2E（本地真实 Chromium，单 worker，`next start` 生产构建承载） | `stc01-global-shell`(16) + `stc02-c01-home-exp-journey`(5) + `stc02-exp-origin-context`(4) + `stc02-exp-session-owner-only`(2) + `stc02-explore-spatial-evidence`(1) + `stc02-home-discovery`(7) | **35/35 PASS** |
| 版式几何（Chromium） | 1440×900 与 390×844 × LIVE/DEMO | 横向溢出 0；说明卡与视角按钮不重叠；console error 0；1440×900 LIVE 文档高度 900（页脚 870—900），DEMO 936（差值即演示横幅 36px，与 HOME 同形）；390×844 LIVE 844 |
| 规格校准 | `tests/e2e/stc02-c01-home-exp-journey.spec.ts` | 原断言 `.explore__status` 已移入说明卡，改为 `.r4-exp-caption`（诚实 HOLD 文案）与 `.r4-exp-empty`（Live 空态文案）；断言语义未放宽 |

### 13.5 CI 与部署

| 检查 | 状态 | 说明 |
|---|---|---|
| 提交 CI | **SUCCESS** | `ci` run `47649914769` @ `42fa39d1` |
| 包含本批代码的 Preview | **READY** | `https://mohen-agent-2-0-kak9ly5u6-napoles1.vercel.app`（源 `42fa39d1`，未 promote）；`vercel curl` 读回 `/explore` 200、骨架含 `explore r4-exp`，CSS 产物含 `r4-exp-caption`/`r4-exp-demo-stage` |
| 部署侧浏览器矩阵 | **NOT_RUN** | 部署开启 Vercel Authentication 保护，执行方仅做内容级读回 |
| 物理真机 / 真实屏幕阅读器 | **NOT_RUN** | 本批仅有本机 Chromium 模拟视口 |
| Owner 体验签收 | **未完成** | 须 Owner 以登录态打开并指定有效验收地址 |

### 13.6 维持 HOLD 与边界

- Live Runtime / TaskReceipt / ExecutionReceipt / Checkpoint：HOLD（E-04/P1-02 授权门）。
- Live 数据面（生产 DB / Schema / Migration / RLS / GRANT / Storage）：HOLD；本批未写任何生产表、未改 Vercel 配置、未 promote 生产别名（仍 `936aa28c`）。
- H-12 / H-13 / H-18：HOLD；Demo 仍在当前标签页内保存探索状态。
- STC-03/04/05：未启动，受 `MAB-STC-03-OWNER-SEQUENCE-GATE-01` 冻结。
- 本节的 PASS 仅指「本地真实浏览器运行 + 生产构建 + CI」，**不得写成部署 PASS、产品体验通过或 Owner 签收**；V1.0 的 FAIL 总判定不撤销，由独立复验或 Owner 裁决更新。

## 14. 准出判定（内容版本 V1.2 · 2026-12-06）

### 14.1 判定触发与授权

| 项 | 内容 |
|---|---|
| Owner 指令（2026-12-06） | 「前端 home、exp 及底座，我认可了，你负责检查背后的技术支撑没问题就可以正式判断 stc-01、stc-02 通过了。」 |
| Owner 体验签收事实 | Owner 以本人登录态打开部署 `https://mohen-agent-2-0-kak9ly5u6-napoles1.vercel.app`（源 `42fa39d1`），确认 HOME 与 EXP 符合基线并认可；同次裁决桌面导航维持现四项 + 管理员登录后出现「管理」标签，不新增「我的」 |
| 判定主体与边界 | 依 Owner 委托，由执行方在技术核验后出具准出判定；覆盖 STC-02 授权范围（HOME/EXP 授权 UI、C-01 连接、Demo 运行底座、诚实 HOLD 路径），**不覆盖** Live 数据面、H-13/H-18、真实 Agent 推理 |
| 判定对象 | 代码 `42fa39d1`（部署源）＋文档 HEAD `eeaecad6` |

### 14.2 与 PLAN §7.2「STC-02 成熟」逐条对照

| PLAN 成熟条件 | 本轮证据 | 状态 |
|---|---|---|
| 在 STC-01 成熟后执行 | STC-01 判定见其报告 §16（同批次，2026-12-06） | **满足** |
| 按最终 R4 与 B3 对 HOME/EXP 独立设计—代码—施工图复验 | HOME 逐视角身份与细提示条（§12）、EXP 沉浸式单舞台（§13）；本轮复验另修复 EXP 说明卡遮挡与窄屏遮挡两项缺陷 | **满足** |
| 修复已确认 P1/P2 差距 | §8 的 4 项 P1、3 项 P2 于 `7675c9c3` 关闭（§12）；EXP 版式差距于 `42fa39d1` 关闭（§13） | **满足** |
| 本地浏览器验证 | 40/40 E2E（`stc01-demo-mohen`5 + `stc01-global-shell`16 + `stc02-*`19，本地生产构建承载）；1440×900 / 390×844 LIVE+DEMO 几何与截图 | **满足** |
| 部署浏览器验证 | 部署资产与本地同源构建逐字节一致（两枚 CSS `cmp` 相同）；Owner 在该部署上完成真实浏览器体验并认可；执行方脚本化矩阵 **NOT_RUN**（Deployment Protection，无旁路密钥） | **满足（Owner 真实浏览器为准）／执行方矩阵 NOT_RUN** |
| Owner 真实体验签收 | 2026-12-06 Owner 明确认可 HOME / EXP / 底座 | **满足** |
| Live / H-13 / H-18 专业 HOLD 按原合同独立保留 | 见 §14.5 | **满足** |

### 14.3 本轮（§14）技术支撑核验

| 检查 | 命令/方式 | 结果 |
|---|---|---|
| 类型检查 / 生产构建 | `pnpm --filter @mohen/web typecheck` / `build` | PASS / PASS |
| 全量单元测试 | `pnpm test:unit` | 993 过 / 2 败（`mab-m5-formal-chain-wiring` 第 2/3 项，本地隔离环回库数据依赖，长期登记、非本批回归） |
| STC-01/STC-02 E2E | 7 份规格 40 项，本地真实 Chromium | **40/40 PASS** |
| C-01 交接与返回锚点 | `stc02-c01-home-exp-journey` 步骤 1—7：同一对象身份、revision、证据、轨道相位往返 | PASS |
| Demo 网络隔离 | 同一规格断言整个旅程 `/api`、Supabase、模型 Provider 请求数 **为 0** | PASS |
| 会话私有性（X-03） | `stc02-exp-session-owner-only`：匿名 401；另一注册用户读/改名本人会话被拒 | PASS |
| 空间证据鉴权（X-04） | `stc02-explore-spatial-evidence`：未认证访问被拒（401） | PASS |
| 所有者判定实现 | `apps/web/lib/ownership.ts`：`isOwnedBy` 以 `owner_user_id = :'uid'` 参数化查询；表/列名仅取自常量映射 | PASS |
| 空间证据读路径 | `apps/web/app/api/explore/spatial/route.ts`：先 `getSession()`，未登录 401，再以 `signDatabaseSessionToken(session)` 走 RLS 会话读 | PASS |
| SQL 参数化 | `packages/data-access/src/index.mjs`：pg 驱动 `$n` 参数化；psql 驱动 `E''` 字面量转义（`\` 与 `'` 双写） | PASS（无拼接注入面） |
| 无伪造运行/知识结论 | `MohenHost.tsx`/`host-context.tsx` Live 不请求 `/api/mohen/*`、不呈现 RUNNING/COMPLETED；演示 receipt 标注「（模拟）」；EXP Live 空态明示「知识库暂无已发布成果」 | PASS |
| 鉴权矩阵 | `pnpm guard:auth` | routes=122 public=23 protected=99，missing_route_auth=0，auth_only_no_owner=0 |
| Gate / Runtime / 跨层写入 / 注册表 / K3 / 隔离夹具 / 物理模型 | 七个守卫 | 全 OK |
| CI | `ci` run `47649914769` @ `42fa39d1`；`47650421093` @ `eeaecad6` | 均 SUCCESS |

### 14.4 判定结论

**STC-02｜HOME 知识世界与 EXP 对象驱动探索：`PASS_WITH_LIVE_HOLDS`（成熟准出达成）**，依据为 Owner 2026-12-06 真实浏览器体验签收 + §12/§13 整改闭环 + 本轮技术核验（§14.3）。V1.0 的 FAIL 历史基线保留、不撤销。

### 14.5 继续 HOLD / 未闭合

| 项 | 状态 |
|---|---|
| H-12 EXP 会话持久化（真实业务写入） | **HOLD**；Demo 仅在当前标签页保存探索状态；`/api/explore/sessions` 存在但 Live 未开放 |
| H-13 关系图证据回链 / 推理证据门 | **HOLD** |
| H-18 空间几何 | **PARTIAL / BLOCKED_REAL_DATA**；空间证据读路径已鉴权，真实空间主张与几何仍为 0 |
| 真实 Agent 推理 | **HOLD**；候选仅由本地确定性规则提出并须用户确认 |
| 生产 DB / RLS / GRANT / Storage | **HOLD**；既有登记：10 张业务表未启 RLS、`explore_sessions`/`watch_sessions` 有 RLS 无策略、`watch_sessions` 缺 Owner/Revision 等（本轮未重新核验，需生产只读连接） |
| 执行方脚本化部署浏览器矩阵、物理真机、真实屏幕阅读器 | **NOT_RUN**（部署受 Vercel Authentication 保护，无自动化旁路密钥） |
| 陈旧 E2E 规格 | 既有红灯，未越权改写；不在本判定证据集内 |
