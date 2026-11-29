# 墨痕｜当前施工断点

> 当前核验日期：2026-11-29（PDW-02基于真实工程能力的Studio体验定向补强）  
> PDW-00范围按Owner最新裁决收敛为全局体验底座：统一墨痕Agent、顶部导航、全局页尾、移动端底部导航；六个页面仅保留中性占位，不开展页面专属继承研究。  
> 本轮PDW-02执行起始HEAD：main@d28b3f98c622fa84a7bf15f7f50f1db469ba9045；本轮只修改唯一整合HTML原型及设计治理文件，未修改Studio业务代码。源码证据按本轮main逐文件读取，见PDW-02入口V0.8 §21.4。  
> 唯一施工计划：tasks/implementation/MAB/PLAN.md V1.16 §6；唯一main执行。PDW-00至PDW-05采用“全工作面设计与交接准备→全平台统一工程交接审查→统一授权后施工”三阶段门。

## 1. 当前产品深化状态

### PDW-00｜全平台统一体验底座设计补强
状态：DESIGN_COMPLETE / HANDOFF_READY / OWNER_APPROVED / IMPLEMENTATION_NOT_STARTED。Owner已于2026-11-28正式签收PDW-00五层设计交接成果，确认HTML原型维持此前暂时认可版本。签收仅代表设计与工程交接，不代表真实浏览器、多视口、键盘/屏幕阅读器、Agent Runtime、真实服务或权限运行验收通过；相关NOT_RUN状态继续有效。PDW-00唯一入口：[PDW-00正式入口V0.9](tasks/implementation/PDW/PDW-00_全平台统一体验底座设计补强正式入口_V0.1.md)。签收只允许启动PDW-01设计，不授权全局组件或任何PDW页面代码施工。

### PDW-01｜HOME CEI工程衔接

既有CEI HOME专项设计`CLOSED / OWNER_APPROVED`历史签收继续有效，不重做。本轮PDW-01已正式关闭。唯一主体基线为CEI整合原型内嵌HOME V1.8.3；PDW-00 V0.9为全局共享承载规范。Owner仅验收原型效果，已认可V0.3；技术文件和五层交接材料由执行方自检，结果PASS。

**正式状态：** `CLOSED / DESIGN_COMPLETE / HANDOFF_READY / OWNER_APPROVED / IMPLEMENTATION_NOT_STARTED`。

- 唯一正式入口：[PDW-01入口V1.5](tasks/implementation/PDW/PDW-01_HOME_CEI工程衔接入口与审查报告_V0.1.md)
- 唯一HOME主体基线：[CEI全工作面继承整合原型（内嵌HOME V1.8.3）](tasks/research/CEI-01/prototypes/墨痕_全工作面继承整合_HTML原型_明亮雅致版.html)
- PDW-00全局约束：[PDW-00正式入口V0.9](tasks/implementation/PDW/PDW-00_全平台统一体验底座设计补强正式入口_V0.1.md)
- **唯一交付及Owner体验验收原型：** [PDW-01 HOME V0.3可操作HTML](tasks/implementation/PDW/prototypes/PDW-01_HOME_CEI_V1.8.3_PDW00视觉统一校准_可操作原型_V0.3.html)
- V0.3提交：`86a7567e2e19575753589ac6bea6b1b4d6d567d4`；Blob SHA：`77738a04b25a8364194adddf17a571eaefe88ce3`。V0.1/V0.2仅作历史记录。
- Owner原型效果验收：认可。五层交付材料、技术文件、工程映射、版本路径与验证边界：执行方自检PASS。
- 浏览器真实运行/交互、多视口、触屏、键盘/屏幕阅读器、系统减少动态偏好运行时变化：NOT_RUN；真实EXP、Agent、账户/角色/权限及生产数据：NOT_RUN / OUT_OF_SCOPE。
- 未修改HOME或其他业务页面代码、API、数据库、Schema、数据、RLS/权限、Agent Runtime、D/L/G、Runner/Registry、CI、部署或生产资格。
- **下一步：** PDW-01已关闭，PDW-02 Studio设计前置条件已满足，可按PLAN V1.16启动。不得启动HOME施工；PDW-00至PDW-05全部签收后仍须阶段B统一工程交接审查及阶段C Owner明确施工授权。

### PDW-02｜Studio工作空间重构与工程能力匹配

状态：DESIGN_REVIEW / OWNER_REVIEW_REQUIRED / IMPLEMENTATION_NOT_STARTED。2026-11-29已完成基于main真实源码的Studio工程能力事实基线、用户旅程与差距审查、KEEP/REORGANIZE/ADAPT/REBUILD/ADD裁决、设计—工程双向映射、唯一整合HTML原型定向补强及执行方自检。Owner尚未体验签收，因此PDW-02未关闭。

- **唯一正式入口：** [PDW-02 Studio工作空间重构正式入口V0.8](tasks/implementation/PDW/PDW-02_Studio工作空间重构正式入口_V0.1.md)。
- **唯一Owner体验原型：** [PDW-00—PDW-02全平台整合原型V0.1](tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-02_Studio_V0.1.html)。
- **当前原型Blob SHA：** 8e533306cf298bb7c040c29a9fafa8148da7f8eb；最新原型提交：6138b4ea4bad0938054468447cf7f1a2502565f1。
- **基线：** 本轮执行起始main HEAD为d28b3f98c622fa84a7bf15f7f50f1db469ba9045；PLAN V1.16、PDW-00 V0.9、PDW-01 V1.5及V0.3均已核对。
- **工程事实：** 已确认项目、研究任务、事件、来源/权利、13类知识资产、H1/H2/H3、作品修订、恢复、Admin和WATCH等能力真实存在；同时确认媒资选择仍HOLD、完整修订正文读取接口不足、任务持久状态有限、asset_links应用层语义不完整、生产根布局尚未挂载全局墨痕宿主。
- **五类裁决：** KEEP既有业务能力；REORGANIZE项目上下文和五阶段工作旅程；ADAPT证据关系、作品编辑、状态映射、全局墨痕和WATCH正文投影；REBUILD当前Studio UI组织；ADD精确修订正文读取、正式媒资选择及Owner确认后必要的任务控制能力。具体理由和代码落点见入口§22—§26。
- **HOME继承：** PDW-02内嵌HOME srcdoc与PDW-01 V0.3逐字一致；27条DATA、六种发现视角、nearPanel、自动流动/暂停、HOME→EXP交接保留。全局导航、Footer、Tokens和外层唯一墨痕宿主均完成静态继承核对。
- **原型能力：** 两个独立项目夹具、五阶段旅程、来源/证据/权利追溯、13类资产及专属持久化模式、作品编辑/差异/恢复、状态情境、媒资HOLD、交付HOLD/PASS及唯一全局墨痕入口。
- **自检：** HTML标签结构、JavaScript静态解析、23个动作处理器、项目/Owner/Task隔离、13类资产、九项权利、来源哈希、关系引用、导演方案、作品修订、研究事件、HOME继承、全局Shell、响应式和焦点/Escape代码检查PASS。
- **NOT_RUN：** 真实浏览器渲染与点击、多视口截图、键盘全流程、读屏、触屏、真实Studio API、Supabase实际数据、Agent Runtime、Admin/M5/WATCH端到端及生产资格。静态检查不冒充运行验收。
- **工程边界：** 本轮没有修改Studio业务代码/API/数据库/Schema/RLS/Agent Runtime/D-L-G/Runner/Registry/Admin/WATCH/CI/部署/生产资格；没有启动PDW-03或阶段B/C。
- **下一步：** Owner只需打开唯一整合HTML，体验项目切换、五阶段旅程、证据追溯、13类资产、作品编辑diff/恢复、状态恢复和HOLD/PASS。Owner签收前保持当前状态，不启动PDW-03或Studio业务施工。

### PDW-03—PDW-05
均为NOT_STARTED。必须等待PDW-02 CLOSED / OWNER_APPROVED后，才可启动PDW-03 EXP；不得提前设计EXP、Admin或个人空间。

## 2. PDW统一施工阶段门与M5独立边界

- **阶段A（当前）：** PDW-00至PDW-05按顺序完成设计和五层交接准备；单包状态达到`DESIGN_COMPLETE / HANDOFF_READY / IMPLEMENTATION_NOT_STARTED`后继续下一包设计，不启动对应专项代码施工。
- **阶段B：** 全部PDW逐包签收后，开展全局组件、跨页旅程、导航、Agent状态、数据/权限、工程映射、依赖、冲突和回归范围的统一审查；同时将M5 WATCH纳入跨工作面一致性核对，检查其正式作品体验舞台与全局墨痕组件、精确发布修订/资格/权利/consumer边界及EXP↔Studio↔WATCH受控交接。该核对不把WATCH转为PDW工作包、不重开M5合同或扩大M5授权。形成唯一工程实施基线。
- **阶段C：** 仅在Owner签署统一实施基线并明确授权后启动PDW专项施工；发现设计缺口须退回相应PDW补充。
- **例外边界：** 以上门禁不暂停M5既有合同、已授权工程及必要阻断修复。WATCH仍按M5既有合同和授权执行，不并入PDW-00至PDW-05；但PDW-00全局墨痕宿主的统一设计与阶段C接入覆盖WATCH，不得因此改写WATCH内部作品舞台或消费合同。

## 3. 当前最前工程阻断（回归M5，不属于PDW-02代码施工授权）

1. **P0｜云端投稿资格链：** studio-formal-qualification.ts 的机器G5签发仅允许loopback隔离数据库；云端非隔离环境失败关闭。后续必须回归M5原主线，接入获授权的独立Reviewer/Gate服务，不得取消隔离保护或自签。
2. **P0｜数据库Schema：** 已连接mohen-cloud缺少当前main要求的 publication.works.project_id、public.director_plans委托/研究快照绑定字段及studio.work_revisions.formal_revision_id。已有迁移尚未出现在该数据库迁移记录中；须先确认持久化非生产环境与Preview DB映射，再按隔离验证和迁移授权处理。
3. **P1｜Agent上下文与研究事件：** 当前Workbench没有把完整连续对话上下文作为同一研究任务的连续输入；后端事件读取API存在，主界面未消费。
4. **P1｜作品编辑与恢复：** rewrite-beat、panel、revision、restore等服务入口存在，但主工作台缺少完整可编辑、版本差异和跨会话恢复体验。
5. **P1｜数据隔离：** 10张私有Schema表RLS未启用；既有只读检查未发现其向anon/authenticated直接开放Schema/table权限，但部分服务端策略宽泛，需按Owner/Project作用域回归M5补强。
6. **真实运行验证：** 当前main浏览器登录、Agent真实调用、真实DB权限、同一Project到Admin/WATCH的全链均为NOT_RUN；历史READY Preview不能替代当前main运行证据。

## 4. 下一步唯一任务

**当前唯一任务：Owner体验验收PDW-02唯一整合HTML原型。**

- **正式入口：** [PDW-02 Studio工作空间重构正式入口V0.8](tasks/implementation/PDW/PDW-02_Studio工作空间重构正式入口_V0.1.md)。
- **唯一原型：** [PDW-00—PDW-02全平台整合原型V0.1](tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-02_Studio_V0.1.html)，Blob SHA 8e533306cf298bb7c040c29a9fafa8148da7f8eb。
- **建议体验路径：** 切换两个项目→完成五阶段浏览→打开主张查看原件/版本/定位/权利→查看13类资产及专属对象状态→编辑作品并查看真实演示diff→恢复历史版本为新演示修订→体验研究状态和异常→分别体验HOLD与PASS交付分支。
- **Owner验收职责：** 只判断原型的视觉、结构、交互和工作旅程是否符合预期；技术文件、源码证据、工程映射和验证报告由执行方负责。
- **状态与门禁：** PDW-02继续保持DESIGN_REVIEW / OWNER_REVIEW_REQUIRED / IMPLEMENTATION_NOT_STARTED。Owner签收前不得启动PDW-03，不得启动Studio业务代码施工；PDW-03至PDW-05仍须依序完成，之后才进入阶段B。
- **M5并行边界：** M5既有授权工作继续独立推进；PDW设计阶段门不冻结M5，也不改变WATCH既有发布/消费合同。

## 5. 既有历史审计入口

- [MAB工程全面审计报告 2026-11-26 V1.0](tasks/results/MAB/audits/MAB_工程全面审计报告_20261126_V1.0.md)。
- [MAB UI反向工程审计与产品完整性评估 2026-11-26 V1.0](tasks/results/MAB/audits/MAB_UI反向工程审计与产品完整性评估_20261126_V1.0.md)。
- [MAB施工计划 V1.16](tasks/implementation/MAB/PLAN.md)是唯一施工计划；tasks/implementation/MAB/progress.md记录追加式执行证据。
- 2026-11-28 Owner反馈后补强：修复全局导航事件绑定；移除顶部“体验轻提示”，将其归位为墨痕呈现状态；把墨痕状态分为呈现、交互、任务三个独立状态轴及用户控制偏好。最新原型与正式入口已更新，等待Owner复验；真实浏览器验收仍NOT_RUN。


## PDW-01正式关闭状态（2026-11-29）

PDW-01已关闭：Owner仅对V0.3原型效果验收并认可；五层技术交付材料由执行方自检PASS。V0.3为唯一交付原型，V0.1/V0.2仅作历史。浏览器、多视口、触屏、键盘/屏幕阅读器、减少动态偏好运行时验证NOT_RUN。详细记录见PDW-01正式入口V1.5 §27。PDW-02设计前置条件满足，当前状态NOT_STARTED / READY_TO_START；HOME施工仍冻结。

