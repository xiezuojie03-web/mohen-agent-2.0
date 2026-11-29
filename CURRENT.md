# 墨痕｜当前施工断点

> 当前核验日期：2026-11-29（PDW-01 HOME继承性完善设计交接）  
> PDW-00范围按Owner最新裁决收敛为全局体验底座：统一墨痕Agent、顶部导航、全局页尾、移动端底部导航；六个页面仅保留中性占位，不开展页面专属继承研究。  
> Studio业务代码审查基线：2388af125300efb73e27b3c3804982a56f5a9d36；其后main提交仅新增/修订PDW-02设计原型与概念图，未修改Studio业务代码。  
> 唯一施工计划：tasks/implementation/MAB/PLAN.md V1.15 §6；唯一main执行。PDW-00至PDW-05采用“全工作面设计与交接准备→全平台统一工程交接审查→统一授权后施工”三阶段门。

## 1. 当前产品深化状态

### PDW-00｜全平台统一体验底座设计补强
状态：DESIGN_COMPLETE / HANDOFF_READY / OWNER_APPROVED / IMPLEMENTATION_NOT_STARTED。Owner已于2026-11-28正式签收PDW-00五层设计交接成果，确认HTML原型维持此前暂时认可版本。签收仅代表设计与工程交接，不代表真实浏览器、多视口、键盘/屏幕阅读器、Agent Runtime、真实服务或权限运行验收通过；相关NOT_RUN状态继续有效。PDW-00唯一入口：[PDW-00正式入口V0.9](tasks/implementation/PDW/PDW-00_全平台统一体验底座设计补强正式入口_V0.1.md)。签收只允许启动PDW-01设计，不授权全局组件或任何PDW页面代码施工。

### PDW-01｜HOME CEI工程衔接
既有HOME专项设计交付CLOSED / OWNER_APPROVED历史签收继续有效，不重做。本轮PDW-00签收后的HOME继承性完善已按PLAN V1.15完成S1—S6五层设计交接，当前状态：DESIGN_REVIEW / OWNER_REVIEW_REQUIRED / IMPLEMENTATION_NOT_STARTED。Owner尚未签收本轮继承性完善，不能标记OWNER_APPROVED或CLOSED。
- 正式入口：[PDW-01入口V0.6](tasks/implementation/PDW/PDW-01_HOME_CEI工程衔接入口与审查报告_V0.1.md)
- 可操作原型：[PDW-01 HOME继承性完善HTML原型](tasks/implementation/PDW/prototypes/PDW-01_HOME_继承性完善_可操作原型.html)
- 五层交接：设计规范、组件/行为契约、设计—工程映射、HTML原型、工程实施与验收标准均已归档。
- 技术自检：HTML脚本编译、DOM ID、主要标签配对、模块ID、手动无缝循环、组别视角、reduced-motion及原型模拟边界静态检查PASS。
- NOT_RUN：真实浏览器、多视口、触屏、键盘/屏幕阅读器、真实L5/G5/rights、HOME→EXP往返、真实Agent/任务/权限。
- Owner需重点审查V1.8.3的最小动效调整：保留组别文字、悬停聚焦、左下操作组和无缝循环，将默认自动流动改为手动循环；该项登记为OWNER_REVIEW_REQUIRED。
- 本轮未修改业务页面、API、数据库、Schema、权限/RLS、Agent Runtime、D/L/G、CI或部署。Owner签收后仅允许启动PDW-02设计，不授权HOME或PDW-00代码施工。

### PDW-02｜Studio工作空间结构重构
状态：NOT_STARTED / WAITING_PDW00_AND_PDW01。原自检和设计交付作为历史输入；新结构重构尚未启动。

唯一入口：[PDW-02 Studio工作空间重构正式入口V0.5](tasks/implementation/PDW/PDW-02_Studio工作空间重构正式入口_V0.1.md)。

PDW-00正式入口保留既有Agent专项和沪上经纬研究依据，不再另设并列方向裁决文件。

PDW-02仅承担Studio工作空间结构重构。其前置为PDW-00完成及PDW-01继承性完善签收；不再包含全局体验底座设计。详细标准见PDW-02正式入口和PLAN V1.15 §6。

原型：[完整可操作Studio工作空间](tasks/implementation/PDW/prototypes/PDW-02_Studio_完整创作工作空间_可操作原型.html)。历史SVG概念图仅作归档，不再更新或验收。

等待Owner实际体验与签收；未签收前不得标记CLOSED / OWNER_APPROVED。

### PDW-03—PDW-05
均为NOT_STARTED。必须等待PDW-02 CLOSED / OWNER_APPROVED后，才可启动PDW-03 EXP；不得提前设计EXP、Admin或个人空间。

## 2. PDW统一施工阶段门与M5独立边界

- **阶段A（当前）：** PDW-00至PDW-05按顺序完成设计和五层交接准备；单包状态达到`DESIGN_COMPLETE / HANDOFF_READY / IMPLEMENTATION_NOT_STARTED`后继续下一包设计，不启动对应专项代码施工。
- **阶段B：** 全部PDW逐包签收后，开展全局组件、跨页旅程、导航、Agent状态、数据/权限、工程映射、依赖、冲突和回归范围的统一审查，形成唯一工程实施基线。
- **阶段C：** 仅在Owner签署统一实施基线并明确授权后启动PDW专项施工；发现设计缺口须退回相应PDW补充。
- **例外边界：** 以上门禁不暂停M5既有合同、已授权工程及必要阻断修复。WATCH仍按M5既有合同和授权执行，不并入PDW-00至PDW-05。

## 3. 当前最前工程阻断（回归M5，不属于PDW-02代码施工授权）

1. **P0｜云端投稿资格链：** studio-formal-qualification.ts 的机器G5签发仅允许loopback隔离数据库；云端非隔离环境失败关闭。后续必须回归M5原主线，接入获授权的独立Reviewer/Gate服务，不得取消隔离保护或自签。
2. **P0｜数据库Schema：** 已连接mohen-cloud缺少当前main要求的 publication.works.project_id、public.director_plans委托/研究快照绑定字段及studio.work_revisions.formal_revision_id。已有迁移尚未出现在该数据库迁移记录中；须先确认持久化非生产环境与Preview DB映射，再按隔离验证和迁移授权处理。
3. **P1｜Agent上下文与研究事件：** 当前Workbench没有把完整连续对话上下文作为同一研究任务的连续输入；后端事件读取API存在，主界面未消费。
4. **P1｜作品编辑与恢复：** rewrite-beat、panel、revision、restore等服务入口存在，但主工作台缺少完整可编辑、版本差异和跨会话恢复体验。
5. **P1｜数据隔离：** 10张私有Schema表RLS未启用；既有只读检查未发现其向anon/authenticated直接开放Schema/table权限，但部分服务端策略宽泛，需按Owner/Project作用域回归M5补强。
6. **真实运行验证：** 当前main浏览器登录、Agent真实调用、真实DB权限、同一Project到Admin/WATCH的全链均为NOT_RUN；历史READY Preview不能替代当前main运行证据。

## 4. 下一步

- **当前唯一设计断点：PDW-01 HOME继承性完善设计（PDW-00已于2026-11-28正式签收）。** 本轮已在唯一正式入口§10.15—§10.19补齐逐项映射、组件行为契约、实施验收清单、Owner体验任务和未决责任。Owner需体验最新HTML并审阅工程映射与未决边界；浏览器、键盘、屏幕阅读器和多视口实测仍为NOT_RUN。
- **统一设计—工程交接标准：** PLAN V1.15 §6.1.1现已明确PDW-00至PDW-05共同适用的五层交付契约：设计规范、组件/行为契约、设计—工程映射、可操作HTML原型、工程实施与验收。PDW-00入口§10.13落实本阶段准出；PDW-01入口§12.1落实后续HOME继承性完善。该标准是验收门，不代表相关交付已自动通过；PDW-00仍须完成Owner体验与交接完整性验收。
- PDW-00签收后，唯一下一设计任务为PDW-01 HOME继承性完善；PDW-01该项签收后才启动PDW-02 Studio设计，后续PDW-03至PDW-05依次推进。**任何单个PDW签收均不启动对应页面施工。** 全部PDW-00至PDW-05设计与五层交接完成并经Owner逐包签收后，执行全平台统一工程交接审查；Owner签署统一实施基线并明确授权后，才启动PDW专项施工。六页面占位不得提前扩展为页面专属设计。
- 未经Owner签收不得关闭PDW-02；未关闭不得启动PDW-03。
- P0/P1业务和Schema问题继续归M5原施工主线，需另行授权；PDW-02不修改业务代码、数据库、RLS、CI、部署或生产资格。
- 本轮全局方向归档仅新增/更新设计治理文档；未修改业务代码、API、数据库、权限、RLS、CI、部署或生产资格；不代表全局墨痕、导航、Agent或M5闭环已实现/通过。

## 5. 既有历史审计入口

- [MAB工程全面审计报告 2026-11-26 V1.0](tasks/results/MAB/audits/MAB_工程全面审计报告_20261126_V1.0.md)。
- [MAB UI反向工程审计与产品完整性评估 2026-11-26 V1.0](tasks/results/MAB/audits/MAB_UI反向工程审计与产品完整性评估_20261126_V1.0.md)。
- [MAB施工计划 V1.15](tasks/implementation/MAB/PLAN.md)是唯一施工计划；tasks/implementation/MAB/progress.md记录追加式执行证据。
- 2026-11-28 Owner反馈后补强：修复全局导航事件绑定；移除顶部“体验轻提示”，将其归位为墨痕呈现状态；把墨痕状态分为呈现、交互、任务三个独立状态轴及用户控制偏好。最新原型与正式入口已更新，等待Owner复验；真实浏览器验收仍NOT_RUN。
