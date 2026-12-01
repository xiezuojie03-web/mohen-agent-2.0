# 墨痕 PDW-06｜WATCH浏览与内容消费工作面完整继承设计正式入口

版本：V0.8（PLAN V1.30同步版）  
更新日期：2026-12-01  
状态：CLOSED / DESIGN_COMPLETE / HANDOFF_READY / OWNER_APPROVED / SELF_CHECK_PASS_WITH_LIMITATIONS / IMPLEMENTATION_NOT_STARTED  
**权威关系：** PLAN V1.30 §6为唯一施工权威；本入口仅提供PDW-06基线索引和执行说明，不独立改变任务顺序、阶段准入/准出、交付或关闭条件。若本入口与PLAN不一致，以PLAN为准，并须先修订同步后再执行。  
仓库：xiezuojie03-web/mohen-agent-2.0  
分支：main

## 1. 工作包定位

PDW-06负责WATCH浏览与内容消费工作面的产品体验设计、全平台继承研究、M5工程合同映射和完整设计交付。

WATCH采用“正式作品体验舞台 + 全局墨痕”双组件。墨痕是全平台唯一智能伙伴；WATCH不建立独立Agent或第二套个人数据体系。

M5继续负责作品/修订真源、Admin发布治理、媒资权利、消费资格、撤权、服务端接口与运行合同。PDW-06不复制或改写M5合同。

## 2. 两层设计权威与继承顺序

**第一层｜唯一全平台整合基线**
- 唯一全平台整合原型：tasks/implementation/PDW/prototypes/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html。
- Blob SHA：aa2a31a6238d42d793a75ab2db1fdce8104e00a。
- R4在PDW-05全平台整合父壳基础上继续整合WATCH，完整包含、继承并优化PDW-00全局体验底座；全局墨痕、导航、页尾、移动端承载、视觉表达及全部工作面共存关系，均以R4作为当前唯一整合表达基线。PDW-05 V1.1是继承链中的历史父版本，不再作为当前全平台主基线；不得另将PDW-00列为与R4并列的全局基线。

**第二层｜各工作包专项细节与独有责任**
- PDW-00至PDW-06各自最新正式入口、最终关闭报告及各自唯一最终签收成果，用于确认整合HTML未完整表达的专项细节、行为/数据/权限合同、设计责任、工程映射、依赖和未关闭事项。
- 各专项成果属于同一全平台基线下的细节依据，不构成七套并列产品基线。R4已完整表达且未变化的内容不重复审查；仅对专项独有内容、整合遗漏、变化或冲突进行必要核验。

**工程约束**
- 当前GitHub main生产代码及M5等专业业务/工程合同用于确认工程能力、业务真源和实施约束，不构成第三层产品设计基线，也不替代已签收产品设计。
- 如R4整合表达与专项签收成果出现真实冲突，须定位最小证据、判断是否为整合遗漏或专项版本失效，并登记影响与待裁决事项；不得静默覆盖或擅自改写专业合同。
- 不整体退回早期原型，不重做HOME、EXP、Studio、Admin或个人空间，不破坏全局底座。

## 3. 已确认Owner原则

1. WATCH简单直接：进入后看到当前可消费作品，选择即可沉浸式观看。
2. 墨痕理解当前/历史观看情境，适时提供相关内容提示；安静优先，不强制聊天或频繁打断。
3. WATCH有意义行为进入PDW-05个人空间数据体系，不另建个人数据系统。
4. 页面简单，后台情境理解可以复杂；当前作品/精确修订/来源/进度/收藏/重复访问/关联内容在授权范围内理解。
5. 原型必须延续PDW-05 V1.1全平台父壳和全部已完成工作面。

## 4. 阶段成果

### R0｜WATCH现状与全平台设计继承基线盘查

报告：PDW-06_R0_WATCH现状与全平台设计继承基线盘查报告_V0.1.md。  
状态：R0_COMPLETE。确认M5已有受资格控制的作品消费基础，但WatchGallery尚未接入API-081；收藏/关注/个人空间记录未接线；related API不构成语义关系；生产全局墨痕接线未证；API-081资格复核和watch_sessions迁移应用状态登记为M5 HOLD。

### R1｜WATCH作品世界与沉浸式消费体验架构设计

报告：PDW-06_R1_WATCH最小完整体验架构设计报告_V0.2.md（V0.1为历史研究版本，V0.2为当前唯一权威基线）。  
状态：R1_COMPLETE / DESIGN_SELF_CHECK_PASS_WITH_LIMITATIONS / OWNER_ACCEPTED。

R1确立WATCH是有编辑立场、有作品关系、有个人记忆的历史人文作品世界；明确其不是视频播放器入口，也不是第二个HOME。编辑策展构成作品展示的稳定组织，个人记忆延续真实观看经历，沉浸式消费以作品本身为主体，全局墨痕理解当前作品与经授权的观看情境。作品展示、作品进入和沉浸式体验是连续状态，不要求机械拆成三个独立页面。报告中的产品架构结论不代表所有媒介、个人数据或Agent能力已经生产实现。Owner已正式签收R1 V0.2。

### R2｜WATCH核心体验结构与交互行为深化

报告：[PDW-06_R2_WATCH核心体验结构与交互行为深化设计报告_V0.1.md](PDW-06_R2_WATCH核心体验结构与交互行为深化设计报告_V0.1.md)。  
状态：`R2_COMPLETE / DESIGN_SELF_CHECK_PASS / R3_READY`。

R2将R1架构落实为两种连续主状态：作品世界/浏览与作品体验/沉浸；作品进入信息保持轻量，不另建复杂详情中心。完成首次/再次进入、浏览/选择/进入、文本与图像适配及视频/音频/地图时间线DEFER、进度保存和修订变化、收藏/稍后继续/笔记与PDW-05交接、全局墨痕情境输入和轻提示门槛、跨工作面进入/返回、组件职责、完整用户旅程、状态转换和异常恢复矩阵。M5精确WorkRevision、published pointer、G5、rights、purpose、consumer、scope及撤权合同不变；API-081、watch_sessions迁移和进度映射继续HOLD。未制作HTML原型，未修改父原型或生产工程。执行方自检通过，R3准入满足；本次停止于R3_READY，不自动启动R3。

## 5. R3正式完成、准出与后续顺序

**R3已完成并通过执行方独立自检。** 正式报告：[PDW-06 R3跨工作面关系、数据边界与设计—工程映射报告V0.1](PDW-06_R3_跨工作面关系数据边界与设计—工程映射报告_V0.1.md)。

本阶段完成四组跨工作面旅程及六条连接边；明确页面导航、对象引用、业务交接、Agent情境和用户主动行为的区别；完成Work/WorkRevision/published pointer、Watch Session/Progress、个人关系/兴趣证据、ContextEnvelope、来源引用与返回锚点的唯一真源、生命周期和权限边界；明确全局墨痕最小情境输入、提示门槛、授权和失效规则；对R2重要要求建立当前main代码/测试映射及KEEP / ADAPT / REPLACE / ADD / DEFER裁决；完成M5合同一致性矩阵和HOLD/DEFER责任表。

**R3准出状态：** `R3_COMPLETE / DESIGN_SELF_CHECK_PASS / R4_READY_TO_START`。当前main定向源码/测试证据已核验；R3所有未实现能力、M5 HOLD和媒介DEFER均已登记责任及关闭条件，不存在未登记关键设计空白。API-081资格复核、watch_sessions迁移应用状态、进度单位/章节映射及生产浏览器/DB/RLS/Agent/E2E仍为原有M5 HOLD，R3不解除。

**R4已完成并获Owner体验签收（2026-12-01）。** 唯一原型及其Blob SHA保持不变；Owner明确认可该整合原型，R5准入条件满足。 唯一原型：[墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html](prototypes/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html)，Blob SHA `aa2a31a6238d42d793a75d6bb1fdffce8104e00a`，提交 `ff54afba317dc829b1b7448374d6c8137f2f039e`。R4交付与自检报告：[PDW-06 R4全平台整合HTML交互原型交付与自检报告V0.1](PDW-06_R4_全平台整合HTML交互原型交付与自检报告_V0.1.md)。父原型其余内容经逆向还原逐字节一致；静态结构、6段脚本语法、新增ID、跨面交互绑定和响应式规则自检通过。浏览器、多视口、键盘/读屏、触屏和生产运行仍NOT_RUN/NOT_TESTED。当前状态`R4_COMPLETE / DESIGN_SELF_CHECK_PASS / OWNER_ACCEPTED`。Owner已签收；R5已按PLAN V1.30完成。

Owner完成R4体验签收后，执行方进入R5｜五层交付自检与正式收口。R5已对照PLAN V1.30 §6.1.1核验五层交付及所有附属矩阵，并完成PDW-06正式关闭。

R4仅交付设计级整合HTML原型与自检报告；未启动R5、PDW阶段B/C或PDW专项生产工程施工，未修改API、数据库、Schema、迁移、RLS、权限或Agent Runtime，不改变M5发布、精确修订、G5、rights、consumer、purpose、scope和撤权合同。
## 6. 全局阶段门

PDW-00至PDW-06全部完成并逐包签收后，进入阶段B全平台统一工程交接审查；阶段C须Owner另行签署统一实施基线并明确施工授权。PDW-06签收不等于WATCH生产实现或M5验收通过。

## 7. R5五层交付自检与正式关闭回执

**正式状态：** `CLOSED / DESIGN_COMPLETE / HANDOFF_READY / OWNER_APPROVED / SELF_CHECK_PASS_WITH_LIMITATIONS / IMPLEMENTATION_NOT_STARTED`。

**R5最终报告：** [PDW-06 R5五层交付自检与正式收口报告V0.1](PDW-06_R5_五层交付自检与正式收口报告_V0.1.md)。

**五层自检结论：**
1. 产品设计与体验规范：PASS。R1签收定位、R2双状态连续体验、R3跨面与数据边界、R4原型表达一致；WATCH保持正式发布作品浏览与沉浸消费，不扩展为管理后台、第二HOME或独立Agent。
2. 组件与行为契约：PASS。浏览/选择/进入/沉浸、章节与依据、进度、个人主动行为、墨痕提示门槛、跨面交接、返回、撤权/失效和异常恢复均有可追溯契约；原型模拟不冒充生产事件。
3. 设计—工程映射：PASS_WITH_LIMITATIONS。R3的W-01—W-20映射及M5合同矩阵经当前main源码定向回读复核；KEEP / ADAPT / REPLACE / ADD / DEFER均有范围和依赖。生产能力未验证项仍保持HOLD/NOT_VERIFIED。
4. 全平台整合HTML原型：PASS_WITH_LIMITATIONS。R4唯一原型完整继承PDW-05 V1.1父壳及HOME、EXP、Studio、Admin、个人空间、PDW-00全局底座；Owner已签收。静态检查与R4报告证据继承；真实浏览器、多视口、键盘/读屏、触屏仍NOT_RUN。
5. 工程实施与验收准备：PASS_WITH_LIMITATIONS。实施边界、依赖、顺序、正反向验收和责任归属已明确；工程尚未实施，M5 HOLD及媒介DEFER保持有效。

**跨工作面核验：** HOME→WATCH、EXP↔WATCH、Studio→Admin→WATCH、WATCH↔个人空间以及全局墨痕情境输入/返回锚点均有正式设计和原型表达；目标端重新鉴权，不把导航、ContextEnvelope、历史或返回锚点当授权凭证。

**M5不变量：** 精确WorkRevision、唯一published pointer、独立G5、rights、purpose、consumer、scope、逐请求媒资核验、撤权失败关闭及已交付字节边界均未修改。H-M5-01至H-M5-04继续由M5负责，不因PDW-06关闭而解除。

**R4原型Owner签收：** 已于2026-12-01明确认可。签收范围为原型体验效果，不代表浏览器运行、真实Agent、数据库/RLS或生产E2E通过。

**正式关闭裁决：** PLAN V1.30规定的R5工作已完成；五层交付一致且关键限制均已登记；不存在阻断PDW-06设计收口的未披露问题。PDW-06正式关闭。关闭仅代表设计交付与工程交接准备完成，不授权阶段C工程施工，不代表WATCH生产能力或M5工程准出。

**下一阶段：** 按PLAN V1.30 §6.1.2，PDW-00至PDW-06阶段A设计交接均已完成，下一项正式任务为阶段B「全平台统一工程交接审查」。本入口不启动阶段B，也不构成阶段C施工授权。
