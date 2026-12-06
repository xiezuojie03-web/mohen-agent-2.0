# STC-02｜HOME / EXP 施工成果产品体验质量独立验收报告 V1.0

- **验收结论：`FAIL`**
- **验收时间：** 2026-12-06（UTC+8）
- **验收仓库：** `xiezuojie03-web/mohen-agent-2.0`
- **验收分支：** `main`
- **本次审计HEAD：** `c2aec6b64f088c112e4fb9cb3e4fa4f9e23ea83e`
- **STC-02施工代码提交：** `5f32da2a4ce44ccea9c454812a88df11194d7b66`
- **Owner体验签收：** 未完成
- **STC-03：** 继续暂缓

> 本报告是对STC-02施工成果的独立产品体验验收，不是施工方自检报告复核。结论依据当前main实际代码、签署设计基线和B3施工图合同。由于当前READY Preview不包含STC-02代码，本次没有把旧页面冒充为当前验收对象；视觉和真实浏览器交互项均如实标记NOT_RUN。代码证据已足以确认多项P1核心体验缺陷，因此总体结论为FAIL，而不是仅因部署缺失判定NOT_VERIFIED。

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
