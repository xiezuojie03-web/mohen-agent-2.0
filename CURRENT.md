# 墨痕｜当前施工断点

> 当前核验日期：2026-11-29（PDW-01 HOME继承性完善设计交接）  
> PDW-00范围按Owner最新裁决收敛为全局体验底座：统一墨痕Agent、顶部导航、全局页尾、移动端底部导航；六个页面仅保留中性占位，不开展页面专属继承研究。  
> Studio业务代码审查基线：2388af125300efb73e27b3c3804982a56f5a9d36；其后main提交仅新增/修订PDW-02设计原型与概念图，未修改Studio业务代码。  
> 唯一施工计划：tasks/implementation/MAB/PLAN.md V1.15 §6；唯一main执行。PDW-00至PDW-05采用“全工作面设计与交接准备→全平台统一工程交接审查→统一授权后施工”三阶段门。

## 1. 当前产品深化状态

### PDW-00｜全平台统一体验底座设计补强
状态：DESIGN_COMPLETE / HANDOFF_READY / OWNER_APPROVED / IMPLEMENTATION_NOT_STARTED。Owner已于2026-11-28正式签收PDW-00五层设计交接成果，确认HTML原型维持此前暂时认可版本。签收仅代表设计与工程交接，不代表真实浏览器、多视口、键盘/屏幕阅读器、Agent Runtime、真实服务或权限运行验收通过；相关NOT_RUN状态继续有效。PDW-00唯一入口：[PDW-00正式入口V0.9](tasks/implementation/PDW/PDW-00_全平台统一体验底座设计补强正式入口_V0.1.md)。签收只允许启动PDW-01设计，不授权全局组件或任何PDW页面代码施工。

### PDW-01｜HOME CEI工程衔接

既有CEI HOME专项设计`CLOSED / OWNER_APPROVED`历史签收继续有效，不重做。本轮PDW-01唯一主体基线为CEI整合原型内嵌HOME V1.8.3；PDW-00 V0.9作为全局共享承载规范。五层交付材料自检已完成，Owner已对V0.3原型效果作阶段性认可，但尚未对整个PDW-01交接包作最终签收。

**当前状态：** `V0.3_PREVIEW_BASELINE / FIVE_LAYER_HANDOFF_SELF_CHECK_COMPLETE / OWNER_STAGE_ACCEPTED / OWNER_FINAL_SIGNOFF_PENDING / IMPLEMENTATION_NOT_STARTED`。

- 唯一正式入口：[PDW-01入口V1.4](tasks/implementation/PDW/PDW-01_HOME_CEI工程衔接入口与审查报告_V0.1.md)
- 唯一HOME主体基线：[CEI全工作面继承整合原型（内嵌HOME V1.8.3）](tasks/research/CEI-01/prototypes/墨痕_全工作面继承整合_HTML原型_明亮雅致版.html)
- PDW-00全局约束：[PDW-00正式入口V0.9](tasks/implementation/PDW/PDW-00_全平台统一体验底座设计补强正式入口_V0.1.md)
- **唯一当前交付预览/最终验收对象：** [PDW-01 HOME V0.3可操作HTML](tasks/implementation/PDW/prototypes/PDW-01_HOME_CEI_V1.8.3_PDW00视觉统一校准_可操作原型_V0.3.html)
- V0.3提交：`86a7567e2e19575753589ac6bea6b1b4d6d567d4`；Blob SHA：`77738a04b25a8364194adddf17a571eaefe88ce3`。
- V0.1/V0.2保留为历史迭代记录，不再作为当前预览、交付或验收版本。
- V1.8.3主体保留六种发现视角（另有“漫游全部”总览）、27条设计数据、横向连续轨道、多尺度卡片、自动流动/暂停、附近线索浮层、HOME→EXP交接及返回锚点；全局导航、移动端底栏、页尾和唯一墨痕服务主体由PDW-00统一承载。
- 静态源码与iframe装载修复核验：PASS。Owner原型体验：阶段性认可，非最终签收。
- 浏览器真实加载/控制台/渲染与交互、多视口、触屏、键盘/屏幕阅读器、系统减少动态偏好运行时变化：均为NOT_RUN；真实EXP、Agent、账户/角色/权限及生产数据：NOT_RUN / OUT_OF_SCOPE。
- 本轮未修改HOME或其他业务页面代码、API、数据库、Schema、数据、RLS/权限、Agent Runtime、D/L/G、Runner/Registry、CI、部署或生产资格；未启动任何页面施工。
- **唯一下一步：** 等待Owner对PDW-01五层交接包作明确最终签收。签收后仅启动PDW-02 Studio设计；不得启动HOME施工。PDW-00至PDW-05全部签收后仍须经过阶段B统一工程交接审查及阶段C Owner明确施工授权。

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

- **当前唯一断点：PDW-01最终Owner签收待确认。** V0.3是唯一当前预览和验收对象；五层交付材料自检完成，Owner已阶段性认可原型效果。执行方已将版本、路径、状态和提交引用同步至PLAN V1.15、PDW-01正式入口及progress。等待Owner明确最终签收，不将阶段性认可提前记为OWNER_APPROVED。
- **Owner最终签收后：** 将PDW-01更新为`DESIGN_COMPLETE / HANDOFF_READY / OWNER_APPROVED / IMPLEMENTATION_NOT_STARTED`，随后依据PLAN V1.15 §6.1.2启动PDW-02 Studio设计。
- **施工阶段门保持不变：** PDW-01签收不授权HOME施工。PDW-00至PDW-05全部逐包签收后进入阶段B全平台统一工程交接审查；Owner签署统一工程实施基线并另行明确授权后，才进入阶段C PDW专项施工。
- **未执行验证：** 浏览器、多视口、触屏、键盘/屏幕阅读器及减少动态偏好运行时测试保持NOT_RUN；真实Agent、EXP、权限和生产服务测试不属于本轮原型交付PASS。
- P0/P1业务和Schema问题继续归M5原施工主线，需按其自身授权处理；PDW-01收口不修改业务代码、数据库、RLS、CI、部署或生产资格。

## 5. 既有历史审计入口

- [MAB工程全面审计报告 2026-11-26 V1.0](tasks/results/MAB/audits/MAB_工程全面审计报告_20261126_V1.0.md)。
- [MAB UI反向工程审计与产品完整性评估 2026-11-26 V1.0](tasks/results/MAB/audits/MAB_UI反向工程审计与产品完整性评估_20261126_V1.0.md)。
- [MAB施工计划 V1.15](tasks/implementation/MAB/PLAN.md)是唯一施工计划；tasks/implementation/MAB/progress.md记录追加式执行证据。
- 2026-11-28 Owner反馈后补强：修复全局导航事件绑定；移除顶部“体验轻提示”，将其归位为墨痕呈现状态；把墨痕状态分为呈现、交互、任务三个独立状态轴及用户控制偏好。最新原型与正式入口已更新，等待Owner复验；真实浏览器验收仍NOT_RUN。


## PDW-01最终交付收口状态（2026-11-29）

V0.3是唯一当前预览及验收对象；V0.1/V0.2仅作历史迭代记录。Owner已阶段性认可V0.3原型效果，PDW-01最终Owner签收待明确确认。静态源码/iframe装载修复核验PASS；浏览器、多视口、触屏、键盘/屏幕阅读器、减少动态偏好运行时验证NOT_RUN。详细交付、五层一致性自检及签收记录见PDW-01正式入口V1.4 §27。不得提前关闭PDW-01或启动PDW-02；不得启动HOME施工。

