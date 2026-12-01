# 墨痕 PDW-06｜WATCH浏览与内容消费工作面完整继承设计正式入口

版本：V0.3（PLAN V1.25同步版）  
更新日期：2026-12-01  
状态：IN_PROGRESS / R1_COMPLETE / R1_OWNER_ACCEPTED / R2_COMPLETE / DESIGN_SELF_CHECK_PASS / R3_READY_TO_START  
**权威关系：** PLAN V1.24 §6为唯一施工权威；本入口仅提供PDW-06基线索引和执行说明，不独立改变任务顺序、阶段准入/准出、交付或关闭条件。若本入口与PLAN不一致，以PLAN为准，并须先修订同步后再执行。  
仓库：xiezuojie03-web/mohen-agent-2.0  
分支：main

## 1. 工作包定位

PDW-06负责WATCH浏览与内容消费工作面的产品体验设计、全平台继承研究、M5工程合同映射和完整设计交付。

WATCH采用“正式作品体验舞台 + 全局墨痕”双组件。墨痕是全平台唯一智能伙伴；WATCH不建立独立Agent或第二套个人数据体系。

M5继续负责作品/修订真源、Admin发布治理、媒资权利、消费资格、撤权、服务端接口与运行合同。PDW-06不复制或改写M5合同。

## 2. 唯一基线与继承顺序

- 唯一主原型：tasks/implementation/PDW/prototypes/墨痕_PDW-05_全平台整合原型_V1.1.html。
- Blob SHA：da0fe228dea58b0cd1b6a89664491666a08e49c5。
- PDW-00至PDW-04正式成果仅作补充设计参考和继承缺失审查材料。
- 当前GitHub main生产代码用于确认工程能力和合同，不替代已签收产品设计。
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

## 5. 当前停止点与后续顺序

**R2已完成；当前停止点为R3准入就绪。** R1 V0.2已由Owner正式签收；R2 V0.1已形成完整体验/交互行为契约并通过执行方自检，状态为`R2_COMPLETE / DESIGN_SELF_CHECK_PASS / R3_READY`。

**下一阶段：R3｜跨工作面关系、数据边界与设计—工程映射。** R3须在单独正式启动后，按PLAN V1.25 §6执行：细化HOME→WATCH、EXP↔WATCH、Studio→Admin→WATCH、WATCH↔个人空间及全局墨痕的对象引用、最小ContextEnvelope、返回锚点、用户确认、授权范围和目标端重新鉴权；明确Work、精确WorkRevision、published pointer、Watch Session/Progress、个人关系/兴趣证据的唯一真源与引用边界；对R2每项重要设计要求建立当前main代码/测试证据映射及KEEP / ADAPT / REPLACE / ADD / DEFER裁决；完成M5合同一致性矩阵和HOLD责任核验。R3继承R0已有盘查证据，只定向核验新增要求和当前main变化，不重做无变化范围的全量盘查。

只有R2与R3均达到PLAN V1.25 §6规定的原型准入条件，才进入R4｜全平台整合HTML交互原型。R4必须以PDW-05 V1.1为唯一父原型，保留所有已完成工作面和全局底座，只在同一整合父壳中加入WATCH。R4交付后由Owner审核完整HTML体验；未签收前不进入R5。

Owner完成R4体验签收后，执行方进入R5｜五层交付自检与正式收口。R5须对照PLAN §6.1.1核验五层交付及所有附属矩阵，合格后正式关闭PDW-06。

当前不制作WATCH HTML原型，不启动PDW专项生产工程施工，不修改API、数据库、Schema、迁移、RLS、权限或Agent Runtime，不改变M5发布、精确修订、G5、rights、consumer、purpose、scope和撤权合同。
## 6. 全局阶段门

PDW-00至PDW-06全部完成并逐包签收后，进入阶段B全平台统一工程交接审查；阶段C须Owner另行签署统一实施基线并明确施工授权。PDW-06签收不等于WATCH生产实现或M5验收通过。
