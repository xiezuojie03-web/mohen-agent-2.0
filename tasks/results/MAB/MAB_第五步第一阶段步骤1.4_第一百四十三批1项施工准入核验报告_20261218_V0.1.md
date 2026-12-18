# 墨痕 2.0｜MAB第五步第一阶段步骤1.4｜第一百四十三批 STD-R12 研究资产分类查看施工准入核验报告

> 日期：2026-12-18（UTC+8）  
> 仓库：`xiezuojie03-web/mohen-agent-2.0`｜分支：`main`  
> 本报告为施工准入核验，不代表资产真实数据完整、资格通过或生产E2E通过。

## 一、任务与基线

- **唯一施工依据：** PLAN V5.08 §4.2第一阶段步骤1.4。
- **执行协议：** `tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md` V0.5。
- **起始main HEAD：** `154badac072c920259ecb05f7effce626e77ed2c`。
- **能力：** `STD-R12｜研究资产分类查看`；策略总表原始行序前项STD-R11已完成，本项为第143批；下一项STD-R13。
- **计数：** 162/308 → 163/308。
- **批次组织：** 本项单独核验。虽然与相邻STD-R13同属Studio资料抽屉，但本项聚焦资产类型/版本读取投影，需单独判定13类资产真源边界，避免把资产浏览与权利审查合并为一个准入结论。

## 二、设计依据与继承边界

- **B3稳定条款：** `B3-CL-STUDIO-001`（B3 V1.42 §3.3中的Studio工作面/ProjectMaterialDrawer/AssetTypeShelf组件职责）；`B3-CL-ACC-001`（B3 V1.42 §7—§8的实现、隔离验证、真实运行与资格验收层级）。
- **B3屏幕合同：** ProjectMaterialDrawer按需承载sources、evidence、assets、plans、研究事件和版本历史；AssetTypeShelf须区分10类通用资产与DirectorPlan、WorkRevision、MediaSelection三个专属真源，不得把13类都写入同一个通用saveRevision。
- **专业合同：** KALC、AGENT_CONTRACT、API_TOOL_CONTRACT、DATA_CONTRACT、SECURITY_ACCESS_CONTRACT、PERSISTENCE_BINDING_CONTRACT。资产身份/修订/权利/用途仍由原有专业真源管理，Studio只做合法读取与呈现。
- **前序承接：** 第二步V5.04工程审计矩阵STD-R12行；第四步II-2能力级B3反向审查矩阵CSV-row-41，Blob `f9822bbd4ebcf3f0114fe118a06c1cb22baa7e9a`；步骤1.2第八批路径定位报告STD-R12项。
- **唯一设计图册：** B3 V1.42 Blob `7a82f6410396a44193484311eafc095c3b4c95ee`。

## 三、当前main工程事实

### 3.1 FE｜部分实现

- `apps/web/app/studio/StudioWorkbench.tsx` Blob `68369dce2026a6d193e994c1450b97eb5f8b9007`，L45-L50定义“13类知识资产”抽屉入口。
- 同文件L2667-L2676明确说明资产正文与13类身份应按`studio.asset_heads / asset_revisions`读取，但Studio当前未接入只读投影，因此不列出资产条目；目前是明确的未接入空态，不是完整分类浏览。
- 对当前StudioWorkbench完整源码检索，未发现对`/api/studio/assets`的调用；现有资产入口尚未接通已有API/Repository。

### 3.2 BE｜已实现

- `apps/web/app/api/studio/assets/route.ts` Blob `3e2720d3648262b4fb322f1cfd5ffd7c409220b8`，GET要求真实Session，使用签名数据库Session；按Project读取。已有`browse=1`分类/搜索/游标分页、精确Revision读取、history、references、use_events只读入口；kind白名单覆盖13个asset_kind。
- `packages/data-access/src/studio-asset-repository.mjs` Blob `ba22cff59f0da30ebebe5cf904586230bcbdc65b`，L5-L6定义13种kind；L123-L154提供按Project/当前Revision的分类检索；L156-L171提供使用事件读取；历史Revision与引用读取也已有Repository能力。
- API/Repository使用当前Project和Session作用域；不得把客户端提交的Owner标识当作授权依据。

### 3.3 DATA｜已实现

- `supabase/migrations/20261102105810_mab_studio_assets.sql` Blob `09dff5192c36fee5648c5006c923f428f3e0fac3`，已定义`studio.asset_heads`、`studio.asset_revisions`及资产修订、来源/依赖引用、认识状态、访问/权利状态等字段和关联索引。
- 现有数据结构支持13类资产身份及不可变Revision链；本项没有发现需要新增Schema或Migration才能完成Studio只读呈现的证据。
- DirectorPlan、WorkRevision、MediaSelection仍须保留各自规范真源；不得因其出现在资产分类体系中，就将其改造成通用资产写入对象或创建副本。

### 3.4 E2E｜无法验证

- 策略表指向的Repository集成测试与路由单测覆盖分类资产、筛选/分页、版本历史、引用及Owner隔离，但本批未执行测试。
- 未取得真实Owner登录态在Studio中浏览13类资产、跨Project拒绝、Revision历史/引用/使用记录回读的E2E回执；保持`NOT_VERIFIED`。
- 代码/API/Schema存在不代表真实Project中已有13类资产数据，也不代表资产均有可读正文、合法权利或G5资格。

## 四、施工准入结论

### 4.1 准入

**准入B线FE-only：Studio ProjectMaterialDrawer资产只读投影与AssetTypeShelf。**

1. 在现有Studio资产抽屉中接入`GET /api/studio/assets`，使用当前已鉴权Project上下文；不得从客户端传入Owner身份或绕过Session/Project校验。
2. 实现13类资产分类入口/列表，并提供分类筛选、搜索、游标分页、当前Revision、精确修订详情、历史、references和use_events的只读浏览。
3. 按B3区分10类通用资产与DirectorPlan、WorkRevision、MediaSelection三个专属真源。专属对象只能以各自规范对象的typed ref/Revision投影呈现；无法证明投影来源时显示缺失/未接入，不得伪造资产条目。
4. 清楚呈现认识状态、访问状态、权利/用途状态和未知字段；`UNASSESSED`、`UNKNOWN`、`REVOKED`不得展示为可复用、已授权或G5合格。
5. 补齐加载、空态、错误、FORBIDDEN、HOLD、NOT_CONNECTED和过期/Revision不一致等状态；Project切换后清空旧Project列表与派生焦点，避免跨Project残留。
6. 只读浏览不触发资产保存、Gate签发、资格晋级、使用动作或作品发布；所有受控动作仍调用原有专属服务并重新鉴权。

### 4.2 不准入/保持HOLD

- 不新增后端API、Repository、数据库表、Migration、Schema、RLS/GRANT或Storage对象；不建立第二资产库。
- 不把13类都写入通用`saveRevision`；不复制DirectorPlan、WorkRevision、MediaSelection的规范正文/状态。
- 不把列表可见等同资产内容完整、来源权利合法、允许Agent处理、可引用、可发布或G5 PASS。
- 不把候选资产、UNASSESSED资产或Fixture/Demo数据混入Live结果；没有合法读取资格时失败关闭。
- 本批不执行测试、Runtime、生产DB/Storage查询或写入、Gate、Provider、部署；85项NOT_VERIFIED、G229 G_HOLD_RETAINED及既有HOLD/DEFER保持。

### 4.3 Owner决策边界

- 13类资产分类浏览及10+3真源区分已由B3定义，本批不新增Owner产品决策。
- 若后续要求跨Project共享、改变资产资格/权利、统一改写专属对象真源或自动晋级Gate，须另行专项授权。

## 五、整改完成验收标准

1. Studio资产入口接入真实GET接口，列表绑定当前Project及精确asset/revision ID。
2. 13类资产分类和10+3真源区分准确；专属对象不被通用Repository复制。
3. 分类筛选、搜索、分页、详情、Revision历史、引用和使用事件均使用现有API能力。
4. Project切换、会话失效、跨Owner/Project、无权访问、资产撤回/未知状态均正确失败关闭；不泄露旧Project数据。
5. 加载/空态/错误/HOLD/UNKNOWN等状态清晰；没有Fixture/Demo冒充Live资产。
6. 未经独立资格/权利验证的资产不得显示为可复用或G5合格；读取本身不产生写入或Gate状态变化。
7. 完成获授权隔离环境下的Owner正向、跨Owner负向、筛选分页、Revision历史、引用、使用记录及Project切换验证；真实生产E2E另按专项授权验收。

## 六、本批执行记录与下一项

- 本批为只读施工准入核验；没有修改源码、Migration、数据库、权限、生产证据或read_model，没有运行测试、Gate或部署。
- **准入状态：** `ADMIT_B_FE_ONLY_STUDIO_ASSET_SHELF_READ_PROJECTION; KEEP_10_GENERIC_AND_3_SPECIALIZED_SOURCE_OF_TRUTH; HOLD_SCHEMA_BE_DATA_PERMISSION_AND_PRODUCTION`。
- **计数：** 163/308。
- **下一项：** `STD-R13｜研究资料与权利查看`（唯一策略总表原始行序下一项）。
- **报告路径：** `tasks/results/MAB/MAB_第五步第一阶段步骤1.4_第一百四十三批1项施工准入核验报告_20261218_V0.1.md`。
