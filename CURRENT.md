# 墨痕｜当前施工断点

> 当前核验日期：2026-11-29（PDW-02 Studio结构重构首轮设计交付）  
> PDW-00范围按Owner最新裁决收敛为全局体验底座：统一墨痕Agent、顶部导航、全局页尾、移动端底部导航；六个页面仅保留中性占位，不开展页面专属继承研究。  
> Studio业务代码审查基线：2388af125300efb73e27b3c3804982a56f5a9d36；其后main提交仅新增/修订PDW-02设计原型与概念图，未修改Studio业务代码。  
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

### PDW-02｜Studio工作空间结构重构
状态：DESIGN_REVIEW / OWNER_REVIEW_REQUIRED / IMPLEMENTATION_NOT_STARTED。2026-11-29已完成规定文件读取、PDW-00/PDW-01继承性审查、Studio结构方案比较、工作空间设计及五层交接首版；唯一全平台整合HTML原型V0.1已形成。Owner尚未完成原型体验验收，因此本工作包未关闭。

唯一入口：[PDW-02 Studio工作空间重构正式入口V0.7](tasks/implementation/PDW/PDW-02_Studio工作空间重构正式入口_V0.1.md)。
跨工作面体验架构参考提案：[墨痕双组件体验范式与跨工作面体验架构专题V0.2](tasks/research/PDW/墨痕双组件体验范式与跨工作面体验架构专题_V0.1.md)。V0.2明确双组件仅适用于EXP、Studio、WATCH；墨痕是全平台统一体验组件，其全局情境感知标准不由模式局部改写；三个模式舞台及二级组件各自独立，HOME、ADMIN、个人空间不采用双组件但仍使用全局墨痕。经本轮边界审阅，已纠正WATCH工作包归属及响应式设计责任：WATCH归M5既有合同，不设独立PDW；全局墨痕宿主由PDW-00统一承载。专题是解释性参考，PLAN V1.16是施工与交接标准权威。
唯一Owner体验原型：[PDW-00—PDW-02全平台整合原型V0.1](tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-02_Studio_V0.1.html)，当前Blob SHA：b5d45f6877dc9631f445c9755a96af4f6e532512，最近原型修订提交：af250579088dab3f6b8e56c34358751b200ad8b3。
本轮仅新增设计原型与交接材料；未修改Studio业务代码、API、数据库、Schema、RLS、Agent Runtime、D/L/G、Runner/Registry、Admin/WATCH、CI或部署。父页面与HOME srcdoc脚本静态语法检查PASS；真实浏览器、HOME/Studio切换点击、多视口、键盘/触屏/辅助技术验证NOT_RUN。
下一步：Owner体验唯一整合原型并反馈明确的视觉/交互问题；未签收前不得启动PDW-03，也不得启动Studio业务代码施工。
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

**当前唯一任务：PDW-02设计交付定向补强与整合原型完善。**

- **正式入口：** [PDW-02 Studio工作空间重构正式入口V0.7](tasks/implementation/PDW/PDW-02_Studio工作空间重构正式入口_V0.1.md) §20。
- **唯一Owner体验原型：** [PDW-00—PDW-02全平台整合原型V0.1](tasks/implementation/PDW/prototypes/墨痕_PDW_全平台整合原型_PDW-02_Studio_V0.1.html)。只在该原型上定向补强，不新建Studio独立原型，不重做HOME。
- **补强重点：** 两个项目完整夹具切换；主张—原件/来源/版本/定位/权利证据链；13类知识资产身份与revision/资格；作品编辑、真实内容diff与恢复；研究状态矩阵及失败/暂停/部分完成恢复；交付HOLD/PASS预检双分支；移动端横向阶段导航/全屏资料抽屉；键盘、焦点、读屏和触屏验证；§17逐项映射满足PLAN V1.16五层交接字段。
- **架构约束：** Studio采用“研究/创作视觉舞台 + PDW-00全局墨痕组件”；不新增Studio Agent，不修改全局情境感知标准；舞台二级组件只服务Studio职能，不混入EXP或WATCH工作流。
- **交付与验收：** 更新PDW-02唯一正式入口和唯一整合HTML；执行方完成技术/映射自检，分别报告静态、浏览器、多视口、交互和可访问性验证，未运行项标NOT_RUN；Owner只审阅原型体验并明确签收。
- **状态与门禁：** PDW-02继续保持`DESIGN_REVIEW / OWNER_REVIEW_REQUIRED / IMPLEMENTATION_NOT_STARTED`。Owner签收前不得启动PDW-03；不得启动Studio业务代码施工。PDW-02签收后依序完成PDW-03至PDW-05，之后才进入阶段B。
- **M5并行边界：** M5既有主线、WATCH消费/发布/撤权合同及已授权修复继续独立推进；PDW阶段A不冻结M5，也不借双组件专题扩大M5范围。PDW-00全局墨痕在WATCH的统一宿主接入仅在阶段C按全局授权实施。

## 5. 既有历史审计入口

- [MAB工程全面审计报告 2026-11-26 V1.0](tasks/results/MAB/audits/MAB_工程全面审计报告_20261126_V1.0.md)。
- [MAB UI反向工程审计与产品完整性评估 2026-11-26 V1.0](tasks/results/MAB/audits/MAB_UI反向工程审计与产品完整性评估_20261126_V1.0.md)。
- [MAB施工计划 V1.16](tasks/implementation/MAB/PLAN.md)是唯一施工计划；tasks/implementation/MAB/progress.md记录追加式执行证据。
- 2026-11-28 Owner反馈后补强：修复全局导航事件绑定；移除顶部“体验轻提示”，将其归位为墨痕呈现状态；把墨痕状态分为呈现、交互、任务三个独立状态轴及用户控制偏好。最新原型与正式入口已更新，等待Owner复验；真实浏览器验收仍NOT_RUN。


## PDW-01正式关闭状态（2026-11-29）

PDW-01已关闭：Owner仅对V0.3原型效果验收并认可；五层技术交付材料由执行方自检PASS。V0.3为唯一交付原型，V0.1/V0.2仅作历史。浏览器、多视口、触屏、键盘/屏幕阅读器、减少动态偏好运行时验证NOT_RUN。详细记录见PDW-01正式入口V1.5 §27。PDW-02设计前置条件满足，当前状态NOT_STARTED / READY_TO_START；HOME施工仍冻结。

