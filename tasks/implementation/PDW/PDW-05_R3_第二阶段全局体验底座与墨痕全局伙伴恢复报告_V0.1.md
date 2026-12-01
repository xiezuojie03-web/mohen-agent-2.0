# 墨痕 PDW-05 R3 第二阶段｜全局体验底座与墨痕全局伙伴恢复报告

> 报告版本：V0.1  
> 日期：2026-12-01  
> 仓库：`xiezuojie03-web/mohen-agent-2.0`  
> 分支：`main`  
> 基线盘查报告：`PDW-05_R3_全平台整合原型恢复基线盘查报告_V0.1.md`  
> 基线盘查提交：`be94a734ee8e4f2f18ecd3d6c04f365ec99e1887`  
> 阶段状态：`STAGE2_PROTOTYPE_DELIVERED / STATIC_SOURCE_CHECK_COMPLETE / OWNER_REVIEW_PENDING / BROWSER_NOT_TESTED`  
> 性质：HTML原型恢复与本地模拟交互；未修改生产UI、API、数据库、Schema、RLS、权限、Agent Runtime或部署。

---

## 0｜阶段结论

第二阶段已交付一个以PDW-04 R5整合原型为父壳、按PDW-00正式规范恢复全局导航与统一墨痕能力的可操作HTML基础版本。

本次只调整全局承载层、全局墨痕面板及其本地情境/交接演示，不重做或替换HOME、EXP、Studio、Admin等页面主体，不移植个人空间五区主体，不接生产服务。

**核心交付：**
- 保留PDW-04父壳原有全局Header、Footer、账户菜单、工作面容器和统一墨痕唯一入口。
- 将移动端主导航调整为PDW-00规定的五项：HOME、EXP、Studio、WATCH、个人入口；Admin收纳到角色入口。
- Admin桌面入口及账户入口按体验预览角色显隐；角色预览只改变原型可见性，不代表真实身份或权限。
- 在唯一全局墨痕面板中补入六种工作面情境、Context Envelope演示、交接历史、用户主动请求/墨痕建议分区、静音和自动提示控制。
- 保留PDW-04全局视野优先、安静在场、面板展开/收起及现有页面专属上下文回调机制。
- 全部情境与交接数据均为本地演示夹具，不调用真实Agent Runtime、数据库或权限服务。

本阶段停止于Owner体验审核，不启动第三阶段前序页面恢复。

---

## 1｜正式基线与实际读取

### 1.1 正式输入

| 文件 | main Blob SHA | 本次用途 |
|---|---|---|
| PDW-00正式入口V0.9 | `6a7d81f45c8b31e2eedbfcd23e3c2304c537abf3` | 全局导航、Token、墨痕行为与ContextEnvelope规范 |
| PDW-00全局底座原型 | `4bb03f7365d5e1d5ff8aa536dbb3d44820c0fec9` | 基础组件与交互参照 |
| PDW-04 Admin R5整合原型 | `1479f99adb2ef4eb880804d30a13a026b1b309c5` | 本阶段全局父壳 |
| PDW-05 R3个人空间原型 | `a7c3a4b1644ff43cfce17088e11ad345d0521916` | 核对现有导航视觉和墨痕局部设计；不移植个人空间主体 |
| 第一阶段基线盘查报告 | `c3e9da897113f02b966f4f854e0af289bb3b690c` | 继承路径、缺口和边界 |

同时回读PDW-04正式入口与PDW-00相关章节，重点复核GlobalNav、AccountMenu、MobilePrimaryNav、GlobalFooter、MohenHost、MohenMark、MohenHint、MohenPanel、ContextEnvelope、三个独立状态轴和移动端导航规范。

### 1.2 基线裁决

- 父壳继续使用PDW-04 R5，不修改其原件。
- 全局视觉继续采用温润浅纸/浅青灰、深青绿焦点、低饱和暖色少量点缀；不建立第二套Token。
- R3中与父壳一致的导航字色、品牌字形和浅色层级保留；本次未将R3个人空间主体嵌入父壳。
- PDW-00规定的五项移动主导航优先于PDW-04原型中旧有的六项移动导航。Admin通过账户/角色入口显现。
- 全局墨痕维持单一宿主；六种工作面只是同一墨痕的情境适配，不是六个Agent。

---

## 2｜本阶段实际恢复内容

### 2.1 全局导航与账户入口

| 能力 | 实际处理 | 边界 |
|---|---|---|
| 桌面顶部导航 | 保留PDW-04现有统一导航、当前项状态与工作面切换函数 | 页面主体保持父壳原状 |
| Footer | 保留统一品牌、来源/权利/隐私信息入口 | 未新增未经确认的政策链接 |
| 移动主导航 | 修正为五项固定入口：HOME、EXP、Studio、WATCH、个人空间 | 不再把Admin挤入底栏 |
| Admin入口 | 桌面入口和账户菜单入口仅在Reviewer/Operator体验预览时显示 | 仅为UI预览，不是授权判断 |
| 账户菜单 | 保留账户资料、角色情境和个人空间入口 | 不伪造真实登录/角色权限 |
| 全局状态 | 由现有工作面状态驱动墨痕情境同步 | 本地原型状态，不持久化 |

### 2.2 全局布局与视觉

- 继承PDW-04现有70px桌面Header、统一工作面容器、Footer与全局浮层层级。
- 继承浅纸、浅青灰、深青绿、细分隔线、圆角和低干扰阴影。
- 移动端沿用窄屏Header、固定底部导航与安全区内边距；新增墨痕面板在窄屏内限制高度并独立滚动。
- 新增情境控制区使用全局现有Token，不另建品牌色、字体或间距系统。
- 保留可见焦点轮廓、Escape关闭账户菜单/面板等父壳已有交互。

### 2.3 统一墨痕组件

仍然只有一个全局入口 `#agentAnchor`、一个全局面板 `#agentPanel` 和一个提示容器 `#agentHint`。

恢复/补足：
- 展开、收起和继续主动唤起。
- 当前工作面与当前对象情境。
- 全局视野优先；页面情境作为辅助上下文。
- 六种情境的切换预览。
- 用户主动请求与墨痕建议分区显示。
- 静音/恢复提示；静音不影响主动打开墨痕。
- 自动轻提示开关；关闭后不再展示自动轻提示。
- 条件提示测试入口；仅在未静音且允许提示时展示。
- 面板状态、交互状态和任务状态不混为一谈；本阶段不伪造真实任务生命周期。

---

## 3｜六种情境数据与展示规则

| 工作面 | 演示对象/焦点 | 墨痕建议方向 |
|---|---|---|
| HOME | 发现主题、历史文化线索、当前关注 | 从地方线索发现跨时期、跨地域及当代生活联系 |
| EXP | 探索对象、关系、证据、路径 | 区分来源记载、解释和待证假说，再决定扩展路径 |
| Studio | 项目、作品修订、创作阶段、当前任务 | 确认阶段目标与证据缺口，再形成洞察或叙事 |
| WATCH | 发布作品、精确修订、章节/播放位置 | 从当前内容细节追溯相关线索，不自动跳离观看 |
| Admin | 治理对象、审核事项、任务队列 | 核对精确修订、证据与责任边界；建议不代替治理决定 |
| 个人空间 | 用户兴趣线索、旅程、Checkpoint、继续体验 | 发现个人探索脉络之间的联系；读取个人数据仍需用户授权 |

情境切换预览不会把尚未恢复的页面伪装成已完成页面；它只改变墨痕演示情境和ContextEnvelope目标，不改变生产路由或权限。

---

## 4｜Context Envelope结构与传递验证

原型提供 `window.MOHEN_CONTEXT_ENVELOPE.create(from,to)` 和可读的当前Envelope对象。其字段包括：

- `protocol / version / simulation_only`
- `sequence / created_at`
- `source.surface / source.label / source.object`
- `target.surface / target.label / target.object`
- `current_object.id / title / revision`
- `focus.label / focus.description`
- `related_evidence[]`
- `user_task`
- `return_anchor.surface / object / focus / restorable_in_prototype`
- `handoff_reason`
- `authorization`
- `provenance`

### 验证逻辑

1. 选择当前情境和目标情境。
2. 点击“生成上下文交接”。
3. 原型生成递增序号、时间戳、来源/目标、当前对象、焦点、证据、用户任务和返回锚点。
4. JSON面板展示完整Envelope，交接历史展示来源→目标和顺序。
5. 点击“恢复来源情境”，回到Envelope记录的来源情境并保留返回锚点说明。

**安全边界：** Envelope明确标注 `simulation_only`，并声明不是权限Token；目标端生产授权复核不在本阶段模拟，也没有传递真实聊天历史或私有资料。

---

## 5｜统一状态与组件接口

全局状态入口：`window.MOHEN_GLOBAL_STATE`。

包含：
- `activeSurface`、`previewSurface`
- `presentation`、`interaction`、`taskStatus`
- `muted`、`autoHints`
- `userRequest`、`agentSuggestion`
- `currentEnvelope`、`previousEnvelope`、`handoffSequence`
- `context`、`history`
- `simulationOnly`

情境数据入口：`window.MOHEN_CONTEXT_FIXTURES`。

全局Envelope入口：`window.MOHEN_CONTEXT_ENVELOPE`。

页面切换仍由父壳既有 `nav(target)` 负责；新增状态监听页面工作面变化，并同步同一全局墨痕的情境。情境预览和实际页面状态分别保存，避免将模拟预览误认为页面路由。

所有状态均为浏览器内存中的本地模拟；刷新后不保证保留，不构成生产持久化。

---

## 6｜质量自检与验证边界

### 6.1 已完成的源码检查

- 新原型已从GitHub main回读，文件长度与创建版本一致。
- 核对移动端导航五项入口及Admin角色显隐标记。
- 核对六种情境数据均存在。
- 核对Context Envelope字段、序号、时间戳、返回锚点和模拟边界。
- 核对静音、自动提示、用户输入与墨痕建议分区的控件和状态字段。
- 核对原父壳全局导航、账户菜单、Footer、工作面容器和唯一墨痕宿主仍在。
- 新增DOM ID均使用 `mohen` 前缀，且本次新增ID各自唯一。继承的PDW-04父壳源码中存在若干重复字面ID（如 `p2BriefInput`、`p2StatusScenario`、`p2Editor` 及重复SVG渐变ID），它们位于动态模板/替代渲染字符串中；仅凭源码文本无法判断是否同时进入DOM。由于浏览器DOM检查未执行，本阶段不将全文件重复ID检查标记为PASS，相关继承项留待后续浏览器/DOM审查。
- 未发现本次新增的外部库或生产API/数据库调用。

### 6.2 未完成的运行验证

`BROWSER_NOT_TESTED`

当前没有可用的本地真实浏览器执行环境，因此以下项目没有真实运行证据：
- 桌面/平板/手机实际渲染；
- 真实点击、触屏、键盘焦点顺序和Escape操作；
- 控制台运行时错误；
- 六种情境切换、Envelope生成/恢复的浏览器端到端操作；
- 320px窄屏、safe-area和面板滚动的真实视觉验证。

本报告不把源码字符串核对、静态结构检查或GitHub文件回读描述成浏览器验收通过。Owner仍需打开HTML进行实际体验。

---

## 7｜未完成事项与阶段边界

### 本阶段没有做

- 未恢复HOME、EXP、Studio、WATCH、Admin页面主体；父壳已有页面仅作为只读继承背景，不在本阶段重新设计。
- 未将PDW-05 R3个人空间五区主体嵌入父壳。
- 未启动第三阶段前序页面完整恢复与整合。
- 未接入真实Agent Runtime、真实账户/角色服务、权限服务、数据库、API或持久化。
- 未修改生产UI、API、Schema、RLS、权限、数据、CI或部署。
- 未修改PDW-00、PDW-04、PDW-05 R3原始签收原型。

### 当前停止点

`STAGE2_PROTOTYPE_DELIVERED / OWNER_REVIEW_PENDING / BROWSER_NOT_TESTED`

等待Owner体验本阶段唯一HTML原型并审核。只有Owner明确认可后，才能启动第三阶段“前序页面完整恢复与整合”。

---

## 8｜正式交付

- **唯一HTML原型：** `tasks/implementation/PDW/prototypes/墨痕_PDW-05_R3_第二阶段_全局底座与墨痕全局伙伴_V0.1.html`
- **原型创建提交：** `0774f20ea59d81162a79d7d0508d68328ad7e3ef`
- **原型Blob SHA：** `4891bcc0a45af5ca8587dd2fca7fc762237aad77`
- **原型GitHub文件页：** https://github.com/xiezuojie03-web/mohen-agent-2.0/blob/main/tasks/implementation/PDW/prototypes/墨痕_PDW-05_R3_第二阶段_全局底座与墨痕全局伙伴_V0.1.html
- **原型Raw：** https://raw.githubusercontent.com/xiezuojie03-web/mohen-agent-2.0/main/tasks/implementation/PDW/prototypes/墨痕_PDW-05_R3_第二阶段_全局底座与墨痕全局伙伴_V0.1.html

**第二阶段交付完成；等待Owner体验与审核。**
