# 墨痕 2.0｜STC-01｜全局底座设计基线符合性专项审查报告

- **报告版本：** V1.0
- **内容版本：** V1.2（2026-12-06 执行方追加 §15 整改复验记录、§16 准出判定；V1.0 审查判定与 §0—§14 证据原样保留，不撤销）
- **任务编号：** MAB-STC-01-DESIGN-AUDIT-01
- **审查日期：** 2026-12-06（UTC+8）
- **仓库/分支：** xiezuojie03-web/mohen-agent-2.0 / main
- **审查基线HEAD：** 880da1598677b0a6acd2540c595bffa44809605f
- **当前施工计划/施工图：** PLAN V1.65 / B3 V1.13
- **独立审查总判定：** **FAIL**
- **当前状态判定（2026-12-06 §16，Owner 委托技术核验后出具）：** **`PASS_WITH_LIVE_HOLDS`**。上方 V1.0 FAIL 为历史基线且不撤销；STC-01 当前是否达到成熟准出，以 §16 为准（仅限 STC-01 授权范围；Live Runtime/DB/RLS/GRANT/Storage 等专业 HOLD 继续显式登记）。
- **本次生产代码变更：** 无。仅交付审查报告及治理状态同步；未修改应用代码、测试、数据库、API、权限、Runtime、Vercel配置或部署。
- **Owner设计裁决：** D-01/D-02/D-03已于2026-12-06由Owner正式裁决，记录见§14；原审查发现、证据和FAIL总判定保留。

---

## 0. 执行结论

本次按Owner授权，以PDW-00—PDW-06最终签收成果为产品体验验收依据，以PDW-06 R4为屏幕级布局、视觉层级和交互基线，对当前main代码、B3 V1.11、测试和部署证据开展独立审查。

**当前工程实现尚未达到PDW最终设计基线。**

| 验收维度 | 判定 | 结论 |
|---|---|---|
| 设计权威完整性 | FAIL | 移动导航入口数量、页尾最终形态、墨痕入口定位仍有待Owner裁决的差异 |
| 施工图符合性 | FAIL | B3全局G-01/G-03/G-04/G-06及§11.2缺少最新视觉参数、完整响应式合同和逐工作面验收矩阵；部分工程事实已过时 |
| 工程代码符合性 | FAIL | 顶部导航、页尾、墨痕面板及Studio协作界面存在明确偏离或遗漏 |
| 产品视觉与交互符合性 | NOT_VERIFIED | 未取得本轮真实浏览器会话；六工作面桌面/移动页面实际表现均未执行 |

总判定为FAIL，不是仅因浏览器验证未执行，而是已有可由签收设计、施工图和当前代码直接证明的不符合项。浏览器未执行意味着产品视觉与交互维度不能升级为PASS。

**历史状态边界：** STC-01原工程批次在B3 V1.5/PLAN V1.55冻结输入下的STC-01_PASS_WITH_LIVE_HOLDS及STC-01-R整改复验结论保留为历史事实，不篡改原报告；但不等于本次针对PDW最终设计基线及当前B3 V1.11的独立符合性审查通过。PLAN V1.62 §7.2已明确旧批次结果不自动构成当前B3 V1.11范围的准入或验收。

## 1. 审查范围与方法

核查顶部导航、GlobalFooter、MobilePrimaryNav、唯一MohenHost、全局Token/CSS、六工作面连接、当前main代码、测试、CI和可用Preview。按“设计权威→B3施工图→代码→页面验证→差异归因”执行。

本轮没有取得可用浏览器会话，以下全部标记NOT_RUN：1440×900及390×844下HOME、EXP、Studio、WATCH、Admin、Personal Space实际观察/操作；补充视口；截图；滚动、菜单、Host打开/收起、Dock切换、焦点返回、遮挡、溢出、键盘、读屏和触屏验证。没有产生截图，也没有把DOM、CSS或CI成功写成视觉通过。

## 2. 权威依据及版本核实

### 2.1 产品体验权威

- 根目录AGENTS.md及Owner任务级裁决MAB-PDW-RETRANSLATION-01：本专项以PDW-00—PDW-06最终签收成果为产品体验验收依据，PDW-06 R4为屏幕级布局/交互基线；不改变MHKA-00—05架构权威。
- PDW-00最终入口V0.9，Blob SHA 07b72d3ec958c2b569450212c8c51a65f88c142d；§10.21确认2026-11-28正式签收，§10.20记录后续全局底座优化。
- PDW-06 R4整合交互原型，Blob SHA 0102249b419409ee6696347db81ce9527b0e9435。
- 当前体验合同V1.0，Blob SHA cb096f2affd53a99f8ce0c07334acae794c9638e；仍是MHKA-02下位ACTIVE合同。其§1.2规定五项移动导航、§1.3规定正式Token、§1.4规定共享组件职责。PDW通常为历史设计来源，但本任务存在Owner明确的任务级例外，不能以一般历史效力声明排除本次PDW验收。

### 2.2 工程与治理依据

| 文件 | 实际版本/Blob SHA | 用途 |
|---|---|---|
| PLAN.md | V1.62 / 1eebb52bbf6c8d3ff362ce9fed1e2d5ba5cd3686 | 阶段C批次状态及旧STC结果适用范围 |
| B3唯一施工图 | V1.11 / a9bf1e49741b663f66ec1a8f91d01ceca5c116a6 | G-01/G-03/G-04/G-06、§11.2、§11.5.6 |
| STC-01交付报告 | V1.0 / 274af6da76876dfb5aca31fec71864f626a690b4 | 历史工程证据；原依据B3 V1.5、PLAN V1.55 |
| STC-01-R复验报告 | V1.0 / 2542582caa6d232894ae4f18110a77020476ddea | 历史定点整改证据；原依据B3 V1.5、PLAN V1.55 |
| AGENTS.md | 2b0c7400ed0ef49d9c36fdd6f921d44fd9b98322 | 权威入口及任务级PDW裁决 |
| CURRENT.md | 43faf1e2190eae5b87b41070c4a2fab7d19bb525 | 发现版本与状态镜像滞后 |
| AUTHORITY_INDEX.md | 4a934a07e44543964b431aeb90b584fd5e52ade4 | 尚无本次独立审查任务路由 |
| OWNERSHIP_MAP.md | 39a1a1553158172ca4655590a439be3323b81d97 | 报告归属tasks/results/MAB，无须改变目录职责 |

### 2.3 当前main与部署版本

- 审查HEAD：880da1598677b0a6acd2540c595bffa44809605f。
- Preview：https://mohen-agent-2-0-b8se95oku-napoles1.vercel.app
- Vercel部署ID：dpl_3k6BiFN1XBtiyiSBLHXGskrWurqp；状态READY；构建提交fb2f7a6906eb320e4d1380d783be807e795b9f86；无生产alias。
- GitHub比较fb2f7a69至审查HEAD：领先18个提交，差异仅AGENTS、CURRENT、AUTHORITY_INDEX、PLAN、progress、STC-02报告和B3施工图等文档/报告/状态文件，没有应用源码、测试或样式变化。因此Preview应用源码与审查HEAD等价，但部署提交不是审查HEAD本身，也未被Owner指定为正式产品体验验收地址。
- 生产别名不是本次审查对象。

## 3. 设计文件冲突与Owner裁决事项

### D-01｜移动端导航入口数量

- 当前体验合同V1.0 §1.2：五项移动主导航。
- B3 V1.11 G-03：五项移动导航，并记录Owner批准五项。
- PDW-00 §9.3.3：五项固定底栏。
- PDW-00 §10.20.2：写明“固定六入口移动导航”。
- R4 HTML：MobileNav实际标记五个按钮，独立墨痕入口位于MobileNav之外；R4最终CSS却将MobileNav网格改为六列。

当前main实现五项导航加独立墨痕入口。它可能符合“六个可见入口”的整体意图，但不能擅自把六入口解释成五项导航加墨痕。

**分类：DESIGN_CONFLICT；严重程度P2。** 原问题为“六入口”计数口径未定义；**Owner裁决：见§14，采用“五项底栏+独立墨痕入口=六可见入口”，底栏保持五项。**

### D-02｜完整页尾与30px紧凑信息条

- PDW-00 §10.7：品牌使命、认识墨痕、来源与信任三组完整结构；Studio/Admin使用紧凑版；移动端三组纵向堆叠或折叠。
- PDW-00 §10.20.2：桌面底部30px单行信息条、平板28px、手机页尾不占主布局高度。
- R4 HTML后续CSS：桌面Footer高度30px并隐藏footer-inner，仅显示footer-bottom；手机隐藏Footer。
- 当前体验合同V1.0 §1.4：GlobalFooter仍承担品牌、帮助、来源/权利/隐私入口。

完整Footer是否仍应在最终页面可见、是否由30px信息条取代、必要政策链接由何处承接，未形成一致且可直接实施的最终表达。

**分类：DESIGN_CONFLICT；严重程度P2。** 原问题为完整三组Footer与30px父壳信息条关系未定；**Owner裁决：见§14，采用30/28/0紧凑信息条为唯一可见形态，必要链接由信息条真实入口或账户菜单承接。**

### D-03｜墨痕桌面入口底部定位

- PDW-00 §9.2.1建议桌面入口距右/下边缘24px。
- R4最终父壳CSS将桌面Agent入口底部调整为42px，以适配30px底部信息条；手机使用66px加安全区。
- 当前main桌面入口为right24/bottom24，手机为right10及calc(64px + 16px + safe-area)。

这是PDW-00通用定位与R4最终父壳定位之间的屏幕级差异。

**分类：DESIGN_CONFLICT；严重程度P2。** 原问题为桌面bottom24px与R4最终42px不一致；**Owner裁决：见§14，桌面取42px，移动端取right14px与bottom calc(80px + safe-area)。**

### 已有明确后续裁决的项目

PDW-00 §9.3.2曾建议桌面导航64—68px；后续Owner优化§10.20.2明确桌面56px、平板54px、手机50px，R4最终父壳CSS也采用56/54/50px。后续优化已给出明确继承关系，不需要再次裁决。当前main仍为64px，属于工程偏差。

Token方面，PDW-00 §10.8与当前体验合同§1.3正式值一致；当前CSS变量值也一致。旧建议值不构成当前Token冲突。

## 4. B3施工图符合性

### 4.1 已有正确合同

- G-01：统一根布局与全局一次装配。
- G-03：桌面导航、移动五项导航、账户入口与页尾。
- G-04：唯一全局MohenHost。
- G-06：共享Token、原语和可访问性。
- §11.2：六工作面统一AppShell；EXP/Studio/WATCH桌面并列；HOME/Admin/Personal Space低干扰；移动浮层/抽屉。
- §11.5.6：Studio只注册SurfaceContextAdapter，不实例化局部Agent、第二消息线程或常驻聊天区。

### 4.2 施工图缺口

1. G-03没有把最终Header高度、品牌副标、导航激活态、工具入口图形/文字、页尾尺寸和完整/紧凑规则转成逐项参数合同。
2. G-03没有裁决PDW-00 §10.20.2的“六入口”表述。
3. G-03没有把Footer在桌面、移动、工作型页面中的具体可见结构和必要链接承载方式写成可验收标准。
4. G-06没有给出每个全局组件的Token消费映射、局部覆盖检查和视觉参数验收表。
5. §11.2没有充分转译PDW-00 §9.2.3、§10.16.2、§10.16.4关于面板结构、Live离线输入保留、未发送提示和用户可理解降级表达的要求。
6. B3 G-01/G-03/G-04中的“当前工程事实”仍保留STC-01施工前描述：G-01称根布局只挂GlobalNav；G-03称MobilePrimaryNav/GlobalFooter未证完整装配；G-04称根布局无唯一Host。这些描述与审查HEAD实际根布局代码不一致。

**分类：CONTRACT_GAP；严重程度P1。** 根因是B3后续版本主要补充工作面施工合同，没有把STC-01落地后的全局底座代码事实、PDW-00后续优化和逐项视觉验收标准完整回填到G-01/G-03/G-04/G-06。

## 5. 当前main代码核查

### 5.1 根布局装配与重复组件

代码证据：apps/web/app/layout.tsx Blob 0461e4d696323d2177c0bdd64f49b6aba4672880，第1—35行。

根布局装配GlobalNav、GlobalFooter、MobilePrimaryNav、MohenHostProvider、MohenHost各一次。MobilePrimaryNav在桌面由CSS隐藏、在移动端固定显示；与桌面GlobalNav承担不同设备职责。GlobalFooter内部inner和bottom是一个组件内的两个视觉区域，不是两个Footer实例。

已检查HOME、EXP、Studio、WATCH、Admin、Personal Space页面组件及对应CSS，未发现第二个GlobalNav、GlobalFooter或MohenHost根级实例；工作面样式文件中也未发现对这些全局类名的独立重定义。

**结论：** “重复挂载两个全局页尾/两个全局Host”没有代码证据。当前页尾问题是结构和视觉不符合，而不是实例数量重复。

### 5.2 顶部导航

代码证据：
- apps/web/app/components/GlobalNav.tsx Blob 7f4b36b085d29a5b024f4eef93402e08ff7ea0fa，第10—25、275—350行。
- apps/web/app/five-ui.css Blob 7feb02d1ac4720d45bb27b5d13b7157230fbefc6，第60—135行。

| 项目 | 当前main代码 | PDW-00/R4最终基线 | 结论 |
|---|---|---|---|
| 桌面高度 | 64px | 56px | 偏高8px |
| 平板高度 | 无54px规则，仍64px | 54px | 不符合 |
| 手机高度 | 仍64px | 50px | 不符合 |
| 背景 | ink-900深色整条背景 | 浅纸/暖白背景 | 明确偏离 |
| 品牌字标 | 白色“墨痕” | teal-700 #2C665E | 明确偏离 |
| 品牌副标 | “MoHen” | R4“历史文化 · 当下发现” | 文案不一致 |
| 品牌字号 | 20px | R4桌面22px、手机19px | 不一致 |
| 导航字号 | 14px | R4 12px | 不一致 |
| 激活态 | teal-700深底、白字 | teal-100浅底、深青绿字；PDW-00 §9.3.2另要求短下划线 | 不符合 |
| 工具入口 | “搜”“讯”“登”文字字符 | R4图形图标与“搜索”“通知”标签、账户入口 | 视觉表达不一致 |
| 演示入口 | 全局导航常驻“演示”链接 | R4主导航没有演示模式入口 | 增加非一级工作面入口 |

工具按钮还设置cursor:default，与可交互按钮身份不一致。

**问题STC01-E01｜ENGINEERING_DEVIATION｜P1。** 根因：现有全局导航仍保留深色历史样式，Token更新没有带来组件实际使用方式更新。建议按签收基线定点修复Header，不重建导航业务逻辑。

### 5.3 页尾与移动端导航

代码证据：
- apps/web/app/components/GlobalFooter.tsx Blob 5ffa8d466db945b64e0f93f8d33938013b2b2be0，第1—21行。
- apps/web/app/components/MobilePrimaryNav.tsx Blob b7676b78c5a982f0e42375d233cf0c9e49f343d1，第1—34行。
- five-ui.css第788—891行。

确认事项：

1. GlobalFooter只在根布局装配一次；inner和bottom是一个Footer的两个视觉区域，不是重复组件。
2. 当前Footer内容区是两栏布局；PDW-00 §10.7完整方案是三组信息，R4最终父壳CSS又将内容区隐藏为30px底部信息条。当前实现没有匹配其中任何一个最终表达。
3. 当前Footer仍有40px上下留白，未实现桌面30px、平板28px、手机不占主布局高度的最终父壳规则。
4. 当前Footer没有HOME/EXP/WATCH完整版与Studio/Admin紧凑版的路由差异。
5. Footer品牌短句为“历史文化与当下生活的连接”，不是R4完整页尾使命短句“在广阔的历史知识中，探寻当下生活的乐趣与意义。”
6. “帮助”“来源与权利”“隐私说明”三个链接均指向首页，不是真实目标。
7. JSX用span承载品牌副标，但CSS选择器为.mo-global-footer__brand p，该规则没有匹配当前标记。
8. 移动端CSS仅增加底部留白，没有将内容区纵向堆叠/折叠，也没有按R4最终父壳隐藏Footer。
9. MobilePrimaryNav实际五项，顺序HOME/EXP/Studio/WATCH/Personal Space；Admin不占底栏，符合体验合同V1.0 §1.2及B3 G-03。第六入口口径待D-01裁决。

**问题STC01-E02｜ENGINEERING_OMISSION｜P2。** 根因：页尾停留在两栏简化版，既未完成PDW-00三组完整内容，也未继承R4最终30px父壳；链接仍是占位目标。建议先由Owner裁决D-02，再按唯一结果定点调整Footer；必要政策链接必须有真实目标。

### 5.4 唯一MohenHost与墨痕组件

代码证据：
- apps/web/app/components/MohenHost.tsx Blob 4fde330ff8eb32e6c121fb9decd0c9ca6ec23112，第85—205、208—280行。
- apps/web/app/components/mohen/MohenShared.tsx Blob 98507fc8d33bba8701b7d72a9f4dbefb4cf27794，第53—135行。
- apps/web/app/lib/mohen/host-context.tsx Blob e3c92600380d88d9287a028ea6f2ce9835f914f5，第159—168、275—300行。
- apps/web/app/lib/mohen/host-state.ts Blob c4369f14120c84c846e1b51ca300954bd8acaf49，第20—28行。
- five-ui.css第905—1040、1483—1562行。

**架构与工作面连接：** 全局MohenHost根级唯一实例，PASS。Docked工作面为EXP、Studio、WATCH，符合B3 §11.2；HOME、Admin、Personal Space保持低干扰方向。窄视口不提供Docked模式，代码转为浮层，逻辑方向正确。当前Host没有真实Runtime事件链，Live为NOT_CONNECTED/HOLD；这是既有专业授权门，不得由本次审查越权接线。

**视觉差异：**
- 当前Mark桌面52×52px、移动44×44px，2px warm-accent边框；R4入口56×56px、浅色细边、低强度阴影。
- 当前桌面Mark bottom24px，R4最终父壳bottom42px；移动端right10px、bottom为80px加安全区，R4最终样式right14px、bottom66px加安全区。
- 当前Docked Host top64px，R4最终Header为56px，顶部对齐不一致。
- 当前Dock默认宽384px，R4初始值400px。
- 当前面板宽384px/max-height72vh；R4约410px/max-height70vh。384px仍在PDW-00建议范围内，但不等于R4精确屏幕值。

**问题STC01-E03｜ENGINEERING_DEVIATION｜P2。** 根因：Host按早期通用范围参数施工，未完整继承R4后续父壳尺寸和位置微调。D-03裁决后定点调整Mark、Dock顶部和移动安全距离。

### 5.5 Live/Demo面板结构与技术状态暴露

当前Live分支（MohenHost.tsx第182—205行）显示未接入状态、专业授权原因、工作面适配器信息及“不连接真实Agent Runtime、数据库、权限服务或持久化存储”等内部边界说明。这些内容可作为工程审计证据，但不是普通用户应看到的面板主体。PDW-00 §9.2.7、§10.16.4要求Agent离线时表达“墨痕暂时无法回应”，保留用户输入，不伪造回答或任务完成。

Demo分支（MohenHost.tsx第208—280行）有消息、建议、任务状态、确认、结果和输入区；Live分支没有同等输入区。Demo与Live不是同一面板骨架下的内容/状态差异，而是主要内容结构不同。

**问题STC01-E04｜VISUAL_HIERARCHY｜P1。** Live面板暴露Adapter、Runtime、数据库、权限、持久化等开发内部信息，墨痕表现更像技术控制台。应保留真实NOT_CONNECTED事实，但将用户可见说明收敛为可理解的服务状态，不在普通面板展示内部专业授权编号和基础设施清单。

**问题STC01-E05｜ENGINEERING_OMISSION｜P1。** Live缺少主动询问输入区和“未发送/未执行”提示；Demo/Live结构明显分叉。应保留统一面板骨架和输入区；Live不可用时允许用户输入但明确不发送，或明确显示输入暂不可提交，不得假装接入Runtime。

**问题STC01-R01｜RUNTIME_LIMITATION｜P1/HOLD。** 当前Host真实Runtime事件、任务和Receipt尚未接通。这是已知专业授权HOLD，不在本次修复范围；Demo通过或Host唯一不代表Live通过。

### 5.6 Studio局部聊天与唯一墨痕身份

代码证据：apps/web/app/studio/StudioWorkbench.tsx Blob 73472f96a4d615cee6e2af8fda0aa22f538b8757，第127—128、1072—1175行；B3 V1.11 §11.5.6。

Studio仍保留独立messages/input状态、“和墨痕说话”聊天区、本地消息列表及发送入口。这不是只把对象引用交给全局Host的快捷按钮，而是独立消息线程与输入状态。

B3 §11.5.6明确规定Studio只注册SurfaceContextAdapter，不实例化局部Agent、第二消息线程或常驻聊天区；PDW-00 §9.2.1也禁止并列Agent身份和重复聊天记录。

根布局虽然只有一个MohenHost实例，但Studio仍存在第二条局部墨痕对话路径。

**问题STC01-E06｜ENGINEERING_DEVIATION｜P1。** 根因：自检只检查根级Host实例数量，没有独立检查唯一消息真源。建议按B3 §11.5.6定点处理Studio局部聊天区；“向墨痕询问当前情境”应调用全局Host，不得保留第二消息线程。

### 5.7 账户角色显示

代码证据：GlobalNav.tsx第18—23行，ROLE_LABELS.member映射为“访客”。PDW-00 §10.18.2明确要求member不是访客。

**问题STC01-E07｜ENGINEERING_DEVIATION｜P2。** 按签收身份语义更正角色标签，不改变服务端授权逻辑。

### 5.8 Admin页面局部浮动入口

代码证据：apps/web/app/admin/page.tsx Blob b182ab4bc141d9d40acfdd10af54fcd32888fd88，第10—27行。“来源健康”入口使用position:fixed、top:10px、z-index:60；全局导航为sticky、z-index:20。该局部入口固定在全局Header区域之上，侵入全局工具入口空间。

**问题STC01-E08｜VISUAL_HIERARCHY｜P2。** 建议将来源健康入口纳入Admin自身页面工具区，不得悬浮覆盖全局Header。

## 6. 全局Token与CSS一致性

### 6.1 Token定义

five-ui.css第10—38行正式值与当前体验合同V1.0 §1.3一致：paper-50 #F7F8F4、paper-100 #EEF3EF、surface #FFFEFA、ink-900 #203B39、ink-700 #49625D、teal-700 #2C665E、teal-100 #E3EEE8、line #DCE5DE、muted #71817B、warm-accent #B49A70。字体族采用系统无衬线与Noto Serif SC/Songti SC方向；焦点与减少动态规则存在。

**Token值定义本身基本符合正式合同。**

### 6.2 实际消费

GlobalNav将ink-900用作整条Header背景，并用teal-700作深色激活底，违背PDW-00 §10.8浅纸/暖白、teal-100激活底的组合；品牌字标未使用teal-700；Mark使用2px warm-accent主边框，与R4浅色细边不一致；页尾品牌副标CSS选择器与实际DOM标签不匹配。

### 6.3 重复CSS与局部覆盖

已检查根布局导入的styles.css、five-ui.css、studio.css、explore.css、watch.css、admin.css、auth.css、personal.css。未发现工作面CSS另行实现GlobalNav、GlobalFooter、MobilePrimaryNav或MohenHost实例，也未发现这些工作面CSS重新定义对应全局类名的证据。five-ui.css存在分段响应式规则和历史样式层叠，但未发现由此产生第二个全局组件实例。无浏览器渲染证据，不能对最终层叠结果、实际遮挡或像素级视觉作PASS判断。

**结论：** Token定义基本正确；全局组件消费和视觉实现不符合最终基线。

## 7. 六工作面跨面一致性

| 工作面 | 根布局共享组件 | 代码层面发现 | 本轮实际页面 |
|---|---|---|---|
| HOME | 继承同一Nav/Footer/MobileNav/Host | Host低干扰浮层；未发现第二套全局组件 | 桌面/移动NOT_RUN |
| EXP | 继承同一Nav/Footer/MobileNav/Host | Host支持桌面Docked；未发现第二套全局组件 | 桌面/移动NOT_RUN |
| Studio | 继承同一Nav/Footer/MobileNav/Host | 另有独立本地聊天消息线程，违反B3 §11.5.6 | 桌面/移动NOT_RUN |
| WATCH | 继承同一Nav/Footer/MobileNav/Host | Host支持桌面Docked；未发现第二套全局组件 | 桌面/移动NOT_RUN |
| Admin | 继承同一Nav/Footer/MobileNav/Host | “来源健康”固定入口侵入Header区域 | 桌面/移动NOT_RUN |
| Personal Space | 继承同一Nav/Footer/MobileNav/Host | 路由受登录状态控制；共享底座由根布局提供 | 桌面/移动NOT_RUN |

host-state.ts将EXP、Studio、WATCH列为Docked工作面；HOME、Admin、Personal Space保持低干扰方向，代码结构与B3总体分配一致。此表是静态代码/组件关系核查，不是实际页面视觉验收。

## 8. 测试、CI与部署证据

### 8.1 当前main CI

- GitHub Actions CI Run #2806，Run ID 47593671061，结果completed/success。
- 覆盖依赖安装、权威路由守卫、开发技能检查、Typecheck、Unit tests、Production boundary regression、K3 traceability、静态DB fixture preflight、Build、Auth coverage gate及信息性MAB target audit。
- Playwright步骤名称为“Playwright isolated specifications parse (no DB/browser)”，只执行规格解析/登记，不启动浏览器。
- CI未执行数据库集成测试，也未执行本轮六工作面视觉验收。

### 8.2 现有STC-01测试覆盖边界

tests/e2e/stc01-global-shell.spec.ts Blob 68302e4c5e847002169694e8da4735cb3e6ee009包含根壳数量、四个主要路由、五项移动导航、Host状态、EXP Docked、HOME低干扰、移动浮层和部分视口溢出断言。

但它没有覆盖六工作面各自在1440×900和390×844的真实视觉验收；Admin没有进入共享壳全路由循环，Personal Space仅验证未登录跳转；页尾内容、Header精确高度/颜色/字体、Footer形态、Demo/Live面板结构和HostMark视觉没有像素级基线断言。

STC-01-R报告所载历史本地E2E通过记录保留为历史证据，但不能替代本次当前HEAD/当前Preview真实浏览器观察。

### 8.3 部署版本

当前Preview为https://mohen-agent-2-0-b8se95oku-napoles1.vercel.app，Vercel状态READY，构建提交fb2f7a69；与审查HEAD的18个后续提交仅涉及文档/报告/状态文件，因此应用源码等价。该Preview尚未由Owner指定为正式验收地址，也未完成本轮浏览器验证。

**视觉和交互验证：NOT_RUN。**

## 9. 问题清单与严重程度

| ID | 问题 | 分类 | 严重程度 | Owner裁决 |
|---|---|---|---|---|
| D-01 | 五项移动导航与“六入口”表述不一致 | DESIGN_CONFLICT | P2 | 已完成（§14）：五项底栏+独立墨痕=六可见入口 |
| D-02 | 完整三组Footer与30px紧凑信息条关系不明确 | DESIGN_CONFLICT | P2 | 已完成（§14）：30/28/0紧凑信息条为唯一可见形态 |
| D-03 | 墨痕入口桌面bottom24px与R4最终bottom42px不一致 | DESIGN_CONFLICT | P2 | 已完成（§14）：桌面42px、移动端80px+safe-area/right14px |
| C-01 | B3全局视觉参数、验收矩阵及当前工程事实不完整/过时 | CONTRACT_GAP | P1 | 需批准必要合同修订 |
| E-01 | Header高度、背景、字标、激活态、工具入口偏离R4/PDW | ENGINEERING_DEVIATION | P1 | 否 |
| E-02 | Footer结构、链接目标、响应式及紧凑形态不完整 | ENGINEERING_OMISSION | P2 | D-02已裁决（§14） |
| E-03 | HostMark、Dock顶部、默认宽度及安全距离偏离R4 | ENGINEERING_DEVIATION | P2 | D-03已裁决（§14） |
| E-04 | Live面板暴露内部技术状态，层级像技术控制台 | VISUAL_HIERARCHY | P1 | 否 |
| E-05 | Live缺少输入保留/未发送提示，Demo/Live结构分叉 | ENGINEERING_OMISSION | P1 | 否 |
| E-06 | Studio仍有局部第二消息线程 | ENGINEERING_DEVIATION | P1 | 否，B3已明确 |
| E-07 | member被显示为“访客” | ENGINEERING_DEVIATION | P2 | 否 |
| E-08 | Admin来源健康固定入口侵入全局Header | VISUAL_HIERARCHY | P2 | 否 |
| R-01 | Live Agent Runtime未接通 | RUNTIME_LIMITATION | P1/HOLD | 需独立专业授权 |
| V-01 | 六工作面桌面/移动真实页面未执行 | NOT_VERIFIED | P1/验收阻断 | 后续真实浏览器验证 |

## 10. 根因分析

1. STC-01及STC-01-R原工程批次以B3 V1.5/PLAN V1.55为冻结施工输入，历史PASS只证明当时批次范围；PLAN V1.62明确要求不能自动继承为B3 V1.11范围的最终体验通过。
2. STC-01施工自检主要证明根级唯一Host、Demo隔离和状态诚实性，没有充分证明R4最终Header/Footer/Host视觉参数逐项一致。
3. B3 V1.11后续补充工作面施工合同，但G-01/G-03/G-04/G-06没有完整回填STC-01落地后的代码事实和最新视觉参数。
4. 现有CSS保留深色Header等历史样式；Token变量更新不自动意味着组件实际使用方式已更新。
5. CI的Playwright步骤只解析规格，不能替代浏览器运行；现有测试也没有覆盖六工作面×桌面/移动的完整视觉矩阵。
6. Studio局部聊天状态未在STC-01唯一Host自检中被识别，说明“唯一Host实例”与“唯一消息线程/唯一协作身份”没有被作为两个独立检查项。

## 11. 整改建议与顺序

**执行状态（2026-12-06）：** 第一批Owner设计裁决已完成，见§14；第二批定点整改与第三批真实浏览器复验须另行取得批次授权，不得由本报告自动启动。

### 第一批：Owner设计裁决（已完成，见§14）

1. D-01：确认移动端五项导航还是六项；明确是否把独立墨痕入口计入六入口。
2. D-02：确认完整Footer与30px底部信息条关系、工作面差异及移动端承载方式。
3. D-03：确认墨痕Mark桌面最终bottom位置采用24px还是R4最终42px。

### 第二批：按现有签收基线定点修复

- E-01：Header浅纸背景、56/54/50px尺寸、品牌teal-700、R4品牌副标、导航激活态、工具图标与演示入口位置。
- E-04/E-05：Live面板采用用户可理解的离线状态，保留输入并标明未发送/未执行；统一Demo/Live面板骨架，不暴露内部Runtime/数据库/权限专业编号。
- E-06：移除Studio局部第二消息线程，改为调用全局Host。
- E-07：修正member角色显示。
- E-08：将Admin来源健康入口移入Admin自身工具区。
- E-03：在D-03裁决后调整Mark尺寸、边框、阴影、Dock顶部、默认宽度和移动安全距离。
- E-02：在D-02裁决后补齐Footer唯一结构、真实链接目标、工作面紧凑形态和移动端适配。

### 第三批：独立浏览器复验

1440×900与390×844；HOME、EXP、Studio、WATCH、Admin、Personal Space；Header、Footer、MobilePrimaryNav、Host入口/面板、Dock/Overlay；真实菜单、滚动、键盘焦点、Escape、触屏、安全区和横向溢出。截图必须来自实际部署并记录URL、部署ID、构建提交和视口。测试结果区分PASS、FAIL、NOT_RUN，不得以CI build替代视觉验收。

## 12. 对STC-02、STC-03及后续批次的影响

**STC-02：** 全局Header、Footer、Host和移动底栏是HOME/EXP共同依赖，也影响内容舞台空间与MoHen协作方式。本次问题会直接影响STC-02产品体验验收。STC-02独立产品体验验收报告V1.0仍为FAIL（4项P1、3项P2）；在全局底座问题整改/裁决及真实页面复验前，不应将HOME/EXP体验签收标记为通过。

**STC-03：** 继续暂缓。当前全局底座FAIL、Studio存在第二消息线程、STC-02仍FAIL，均不支持启动Studio/Admin生产代码施工。施工图文档完成不等于代码批次准入。

**后续授权边界：** 本报告不授权任何整改、STC-02重启、STC-03施工、Live Runtime接线、数据库/Schema/RLS/GRANT/Storage修改、Vercel配置或部署。后续必须由Owner另行授权。

## 13. 最终回答

1. 当前全局底座是否符合PDW最终设计基线？**不符合，总判定FAIL。**
2. 顶部导航问题性质？**明确工程实现偏差，且B3对最新参数转译不足。**
3. 页尾问题性质？**不是两个Footer实例；是单个Footer的内容区与底部信息区形成两个视觉层级，当前结构既不符合R4最终30px紧凑条，也不符合PDW完整三组结构。**
4. 墨痕问题性质？**根级唯一Host通过；视觉参数偏差、Live技术信息过度暴露、Live输入缺失、Demo/Live结构分叉；Studio另有第二消息线程。**
5. 是否需要Owner设计裁决？**原为是；D-01/D-02/D-03已于2026-12-06完成裁决，见§14。**
6. 哪些可直接进入定点整改？**Header视觉、Host用户可见降级表达、Live输入区、Studio第二线程、member标签、Admin固定浮层；Footer及Host位置已获裁决（§14），可按第二批统一施工。**
7. 是否影响STC-02？**是，共享底座问题影响其体验签收。**
8. STC-03是否暂缓？**是，继续保持未启动。**

**正式报告路径：** tasks/results/MAB/STC-01_全局底座设计基线符合性专项审查报告_V1.0.md

**审查HEAD：** 880da1598677b0a6acd2540c595bffa44809605f

**CI：** 基线CI #2806成功；Playwright步骤仅解析规格、不启动浏览器。真实页面验证仍NOT_RUN。

**下一项建议任务：** D-01/D-02/D-03已完成Owner裁决（§14）；下一步须由Owner另行下达第二批定点整改与第三批真实浏览器独立复验批次授权。STC-02、STC-03不因本报告或本裁决自动获得新授权。

---

## 14. Owner设计裁决记录（2026-12-06）

- **裁决来源：** Owner在当前对话明确“完全同意你的建议”；裁决对象为§3的D-01/D-02/D-03及§11第一批。裁决ID：`MAB-STC-01-DESIGN-RULING-01`，已登记于`tasks/implementation/MAB/AUTHORITY_INDEX.md` §21。
- **效力边界：** 本记录只解决设计权威冲突并给出第二批施工目标值；不撤销本报告FAIL总判定，不改写原STC-01/STC-01-R历史报告，不自动授权整改、STC-02重启、STC-03施工、Live Runtime接线、数据库/权限、Vercel配置或部署。带日期的PDW历史表述按裁决口径同步，不回改PDW签收原型实体。

### D-01｜移动导航“六入口”计数口径

- **裁决：** 采用“**五项移动底栏 + 独立墨痕入口 = 六个可见入口**”；`MobilePrimaryNav` 保持五项（HOME/EXP/Studio/WATCH/Personal Space），Admin仍收于账户/工作身份入口，搜索/通知不进入底栏。
- **依据：** 体验合同 §1.2 为五项；R4原型实际只有五个MobileNav按钮，墨痕锚点位于其外（R4 HTML `:326`），且最后生效的CSS规则把底栏恢复为五列（`:397`，覆盖`:358`的六列中间层）；PDW-00 §10.20.2“固定六入口”只能解释为可见入口总数。
- **同步动作：** PDW-00 §10.20.2、R4 `:358` 残留六列说明、B3 G-03、体验合同 §1.2 统一写明该计数口径；当前main的`MobilePrimaryNav.tsx`与E2E五项断言无需修改。

### D-02｜Footer最终形态

- **裁决：** 采用R4最终父壳的**30px单行信息条为唯一可见Footer**（桌面30px、平板28px、手机页尾不占主布局高度），`.footer-inner`完整三组内容不再常驻；必要入口必须由信息条内的真实链接或账户菜单承接，不得保留当前`GlobalFooter.tsx`中三个全部指向`/`的占位链接。
- **依据：** PDW-00 §10.20.2明确降低全局Chrome占比且不删除身份/导航/墨痕入口；R4 `:344`、`:351`、`:357` 已实现该父壳；体验合同 §1.4仍要求GlobalFooter承担品牌/帮助/来源与权利/隐私入口，必须补真实目标，不得静默缩减。`/admin/sources`是治理页，不得充当公开来源页。
- **同步动作：** 第二批新增一个公开“关于/来源与权利/帮助/隐私”入口目标（可为单页多锚点或并入账户菜单），并同步修订体验合同 §1.4与B3 G-03，消除常驻完整Footer与30px信息条的冲突。

### D-03｜墨痕入口定位与尺寸

- **裁决：** 桌面`bottom:42px`；移动端`right:14px`、`bottom:calc(80px + env(safe-area-inset-bottom))`。同步采用R4最终视觉参数：Mark 56×56px、浅色细边、低强度阴影；Docked面板`top:56px`、默认宽400px、面板约410px/`max-height:70vh`。
- **依据：** R4桌面锚点`:347`为42px；移动端存在分层规则，`:330`为`right:14px/bottom:calc(76px+safe)`、`:361`为`66px+safe`，但**最后生效规则`:397`为`bottom:80px`**且丢失安全区。裁决取末层80px并补回安全区；当前main纵向`calc(64px+16px+safe)`已等价于80+safe，实际偏差仅`right:10px`。PDW-00 §10.20.3要求所有工作面继承同一父壳规则。
- **同步动作：** 第二批按上述值调整`five-ui.css`、B3 G-04/G-06与§11.2对应参数表，并记录R4中间层与末层差异，避免后续再把中间值误当基线。

---

*本报告为独立审查结论，不修改PDW签收成果，不替代原STC-01/STC-01-R历史报告，也不把历史PASS改写为当前体验PASS。§14为Owner正式裁决记录，与审查结论并存。*

## 15. 整改复验记录（内容版本 V1.1 · 2026-12-06）

Owner 于 2026-12-06 授权“连续自主施工”（STC-01 全局底座最终收口 + STC-02 自身能力 + C-01 连接）。本节由执行方追加，登记 §9 问题清单在当前 main 上的整改现状与本机真实 Chromium 复核结果。**§0—§14 的原判定与 Owner 裁决记录原样保留**；施工方不自行把本报告的 FAIL 改写为 PASS。

### 15.1 复验提交与证据层

| 项 | 内容 |
|---|---|
| 复验提交 | `7675c9c3`（父 `551150b7`，唯一分支 `main`） |
| 代码级证据 | 直接读取当前 main 组件/CSS；`docs` 与 `code` 同步在同一提交序列内 |
| 自动化证据 | `tests/e2e/stc01-global-shell.spec.ts`（21 项）与 `tests/e2e/stc01-demo-mohen.spec.ts`（5 项）在**本机真实 Chromium** 通过 |
| 证据层 | `LOCAL_BROWSER_VERIFIED`（仅本机 Chromium、模拟视口）；**不含**部署浏览器矩阵、物理真机、真实屏幕阅读器 |
| 未触碰 | 生产 DB / Schema / Migration / RLS / GRANT / Storage / Live Runtime / G5 / 部署配置 |

### 15.2 §9 问题清单逐项现状

| 编号 | §9 原判定 | 当前代码事实 | 自动化覆盖 | 当前状态 |
|---|---|---|---|---|
| E-01 | P1 偏离 | Header 采用浅纸背景、56/54/50px 三档高度、teal-700 字标、R4 品牌副标、导航激活态与图标工具入口 | `stc01-global-shell` “desktop header matches R4 final parent shell (56px, light paper, teal brand)”“header tools use icons with labels and no global demo link” | 已整改 / LOCAL_BROWSER_VERIFIED |
| E-02 | P2（D-02 已裁决） | 30px 单行信息条为唯一可见 Footer（平板 28px、手机不占主布局高度），三处入口为真实公开链接 `/about#about`、`/about#help`、`/about#rights`、`/about#privacy`，`apps/web/app/about/page.tsx` 提供对应锚点 | “footer is the 30px single-line info bar with real public links”“public info page exposes about/help/rights/privacy anchors” | 已整改 / LOCAL_BROWSER_VERIFIED |
| E-03 | P2（D-03 已裁决） | 桌面 `bottom:42px`、移动端 `right:14px` / `bottom:calc(80px + env(safe-area-inset-bottom))`；Mark 56×56；Docked 默认宽 400px、面板 410px / max-height 70vh | “desktop workface docks MoHen side-by-side with width adjustment (A)”“home keeps low-interference floating (no dock) (A)”“mobile keeps bottom overlay without dock (A)”“mobile shell geometry: 50px header, hidden footer, safe-area host offset” | 已整改 / LOCAL_BROWSER_VERIFIED |
| E-04 | P1 | Live 面板改为用户可理解的离线表达，输入保留并标明“未发送/未执行”，不暴露 Runtime/数据库/权限专业编号 | “live panel is user-facing, keeps input, and never claims runtime” | 已整改 / LOCAL_BROWSER_VERIFIED |
| E-05 | P1 | Demo 与 Live 共用同一面板骨架与输入区，不再结构分叉 | 同上；`stc01-demo-mohen` 5 项 | 已整改 / LOCAL_BROWSER_VERIFIED |
| E-06 | P1 | Studio 不再实例化局部 Agent/第二消息线程；“询问墨痕”调用全局 Host；委托原话来自当前研究回执 | “studio keeps a single delegation receipt instead of a second message thread” | 已整改 / LOCAL_BROWSER_VERIFIED |
| E-07 | P2 | `member` 角色显示为“成员”，“访客/尚未登录”只用于未登录分支 | 代码事实；角色显示未单列自动化断言 | 已整改 / CODE_VERIFIED（断言缺口） |
| E-08 | P2 | Admin“来源健康”移入 Admin 自身工具区，不再以固定浮层覆盖全局 Header | “admin health entry lives inside the admin tool area, not the global header” | 已整改 / LOCAL_BROWSER_VERIFIED |

### 15.3 本批新增修复（本轮复核发现）

| 编号 | 问题 | 修复 | 状态 |
|---|---|---|---|
| STC01-HYD-01 | 演示模式下刷新页面触发 React 水合不匹配（`DemoModeBanner` 与 seal 的演示标记按 `mode` 分支，服务端 LIVE、客户端首帧 DEMO），React 重建该子树 | 两处标记改为挂载后渲染；宿主仍在首个 layout effect 安装 Demo 网络隔离守卫 | 已修复 / LOCAL_BROWSER_VERIFIED（`/`、`/explore`、`/personal` × 1440×900 与 390×844 × Demo/Live：console error 0、pageerror 0；Demo 模式 `/api` 请求 0） |
| STC01-MOB-01 | ≤767px 时 R4 视角 dock 与漫游控件落入固定底部主导航之后（dock `y=790—882` 被 `z=30` 导航覆盖），窄屏不可用 | 按 R4 窄屏取值叠加主导航高度与安全区，dock 左对齐并让出墨痕标记位置，收窄轻提示，触屏隐藏方向键提示与左右按钮 | 已修复 / LOCAL_BROWSER_VERIFIED（390×844、320×640 无重叠、无横向溢出） |

### 15.4 未完成项（不得由本批结论替代）

| 检查 | 状态 |
|---|---|
| 包含本批代码的 READY Preview / 唯一验收地址 | **NOT_RUN**（本次未创建、未指定） |
| 部署侧浏览器矩阵（1440/1280/1024/768/390/320） | **NOT_RUN** |
| 物理真机、真实屏幕阅读器 | **NOT_RUN** |
| Owner 设计基线与体验签收 | **未完成** |
| Live Runtime / TaskReceipt / ExecutionReceipt / Checkpoint | **HOLD**（E-04/P1-02 授权门） |
| 生产 DB / RLS / GRANT / Storage | **HOLD** |

### 15.5 结论表述边界

- 本批已消除 §9 中可由**代码 + 本机真实浏览器**判定的偏差，并新增两项底座级修复（HYD-01、MOB-01）。
- 但这**不等于**本报告 §0 的 FAIL 判定被撤销：该判定属独立审查结论，须由独立复验或 Owner 裁决更新。
- CI 通过（提交 `7675c9c3`，`build` 工作流 run `47622133281` SUCCESS）只证明构建与自动检查成立，不构成设计基线符合性或产品体验通过。

## 16. 准出判定（内容版本 V1.2 · 2026-12-06）

### 16.1 判定触发与授权

| 项 | 内容 |
|---|---|
| Owner 指令（2026-12-06） | 「前端 home、exp 及底座，我认可了，你负责检查背后的技术支撑没问题就可以正式判断 stc-01、stc-02 通过了。」 |
| Owner 体验签收事实 | Owner 于 2026-12-06 以本人登录态打开 `https://mohen-agent-2-0-kak9ly5u6-napoles1.vercel.app`，对 HOME、EXP 与全局底座表示认可；同次并对桌面导航形态作出裁决（保留现四项 + 管理员登录后出现「管理」标签，不新增「我的」） |
| 判定主体与边界 | 依 Owner 委托，由执行方在完成技术核验后出具准出判定；判定只覆盖 STC-01 授权范围（授权 UI/Demo 体验底座），**不覆盖** Live Runtime / 生产 DB / RLS / GRANT / Storage / 真实身份持久化等专业 HOLD |
| 判定对象 | 代码 `42fa39d1`（部署源）＋文档 HEAD `eeaecad6`（唯一分支 main） |

### 16.2 与 PLAN §7.2「STC-01 成熟」逐条对照

| PLAN 成熟条件 | 本轮证据 | 状态 |
|---|---|---|
| D-01—D-03 设计裁决已落实 | 桌面 56px 壳 / 30px 单行页脚 / 移动五入口与固定底栏 / 墨痕宿主 D-03 定位与尺寸；`stc01-global-shell` 断言通过 | **满足** |
| E-01—E-08 工程整改有本地真实浏览器证据 | `stc01-global-shell` 16 项 + `stc01-demo-mohen` 5 项在本地生产构建（`next start`）上全过 | **满足** |
| 当前 HEAD 的独立设计—代码—施工图复验，无未解决 P1/P2 设计或工程缺陷 | 本轮复验发现并修复 2 项真实缺陷（§16.3），其后再无 P1/P2 缺陷登记；§9 原列偏差已在 §15 关闭 | **满足（本轮新增 2 项已修复）** |
| 部署版本浏览器验证 | 部署产物与本地同源构建逐字节一致（`/_next/static/css/dfe5b3e5474ba375.css` 与 `/_next/static/css/d4fa1bfbf10e5670.css` 两文件 `cmp` 完全相同，HTML 引用同名资产）；Owner 本人已在**该部署**上用真实浏览器完成体验并认可。执行方脚本化浏览器矩阵仍因 Deployment Protection **NOT_RUN** | **满足（Owner 真实浏览器为准）／执行方矩阵 NOT_RUN** |
| Owner 真实体验签收 | 2026-12-06 Owner 明确认可 HOME / EXP / 底座 | **满足** |
| Live 专业 HOLD 显式登记、不伪装关闭 | 见 §16.5 台账；未解除任何 Live HOLD | **满足** |

### 16.3 本轮（§16）技术核验实测

| 检查 | 命令/方式 | 结果 |
|---|---|---|
| 类型检查 | `pnpm --filter @mohen/web typecheck` | PASS |
| 生产构建 | `pnpm --filter @mohen/web build` | PASS |
| 全量单元测试 | `pnpm test:unit` | 993 过 / 2 败（均为 `tests/unit/mab-m5-formal-chain-wiring.test.ts` 第 2/3 项：本地 `.env.local` 隔离环回库 formal 链数据依赖；progress.md 2348 行起长期登记，CI 无 `.env.local` 时全 SKIP，非本批回归） |
| STC-01/STC-02 E2E（本地真实 Chromium，单 worker，生产构建承载） | `stc01-demo-mohen`(5) + `stc01-global-shell`(16) + `stc02-c01-home-exp-journey`(5) + `stc02-exp-origin-context`(4) + `stc02-exp-session-owner-only`(2) + `stc02-explore-spatial-evidence`(1) + `stc02-home-discovery`(7) | **40/40 PASS** |
| 鉴权矩阵 | `pnpm guard:auth` | routes=122 public=23 protected=99，`missing_route_auth=0`，`auth_only_no_owner=0` |
| Gate / Runtime 边界 / 跨层写入 | `guard:gate-enforcement`、`guard:runtime-boundary`、`guard:cross-layer-write` | 全 OK |
| 注册表 / K3 可追溯 / 隔离夹具 / 物理模型 | `guard:registry`(jobs=6)、`guard:k3-traceability`(apis=85/actions=152/modules=62/screens=5)、`guard:isolated-db-fixtures`(migrations=114)、`guard:physical-model` | 全 OK |
| 后端数据访问安全 | 读码核验 `packages/data-access/src/index.mjs`：pg 驱动走 `renderSqlToPg` 的 `$n` 参数化；psql 驱动走 `renderSql` 的 `E''` 字面量转义（反斜杠与单引号双写）；`lib/ownership.ts` 的表名/列名只来自常量映射，不接受外部输入 | **无拼接注入面** |
| 全局宿主诚实性 | 读码核验 `MohenHost.tsx` / `host-context.tsx`：Live 不请求 `/api/mohen/*`，无 Runtime 授权时不呈现 RUNNING/COMPLETED；`receipt` 仅由 `receiptFromSnapshot(taskSnapshot)` 在演示态生成且 UI 标注「（模拟）」 | **无伪造运行态** |
| 部署产物一致性 | `vercel curl` 读回 `/explore`(200) 与两枚 CSS 产物，与本地构建同名文件 `cmp` 完全一致 | **`DEPLOY_ARTIFACT_IDENTICAL`** |
| CI | `ci` run `47649914769` @ `42fa39d1`；run `47650421093` @ `eeaecad6` | 均 **SUCCESS** |

### 16.4 判定结论

**STC-01｜全局体验底座、唯一 MoHen Host 与 Demo 运行底座：`PASS_WITH_LIVE_HOLDS`（成熟准出达成）**，依据为 Owner 2026-12-06 真实浏览器体验签收 + 执行方本轮技术核验（§16.3）。该判定**不撤销** §0 的 V1.0 FAIL 历史基线，也不构成对 Live 数据面、Runtime 或后续批次的授权。

### 16.5 继续 HOLD / 未闭合（不得由本判定替代）

| 项 | 状态 |
|---|---|
| Live Agent Runtime / TaskReceipt / ExecutionReceipt / Checkpoint（E-04/P1-02） | **HOLD**；Host 仅 QUIET + 诚实 HOLD 表达 |
| 生产 DB / Schema / Migration / RLS / GRANT / Storage | **HOLD**；登记事实：10 张业务表 RLS 未启用、`public.explore_sessions`/`public.watch_sessions` 已启 RLS 但无行策略、`watch_sessions` 缺 Owner/Revision、Personal/Identity Schema 未成形、20 个 mutable `search_path` 函数与 12 组重复宽松策略告警（本轮**未重新核验**，需生产只读连接） |
| STC-01 之外的批次（STC-03/04/05） | 未启动；STC-03 的"STC-01/STC-02 成熟"冻结条件已满足，但启动仍须 Owner 明确批次启动指令 |
| 执行方脚本化部署浏览器矩阵（1440/1280/1024/768/390/320） | **NOT_RUN**（Deployment Protection，无自动化旁路密钥）；由 Owner 真实浏览器体验替代，不据此宣称自动化矩阵通过 |
| 物理真机、真实屏幕阅读器 | **NOT_RUN** |
| 陈旧 E2E 规格（`stc03-*`、`stc04-personal-space` C-06、`stc05-watch-gallery` C-06/C-02、`stc06-integration-journeys` J7、`five-pages-ui-acceptance`） | 仍断言已被替换结构，属既有红灯，未越权改写；不在 STC-01/STC-02 证据集内 |
