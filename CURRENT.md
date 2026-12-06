# CURRENT｜墨痕 2.0 当前工程状态

更新时间：2026-12-06（UTC+8）
本轮STC-01独立设计基线审查起始main HEAD：880da1598677b0a6acd2540c595bffa44809605f
本轮审查报告与权威状态同步提交序列：见progress.md MAB-STC-01-DESIGN-AUDIT-01回执
STC-01代码/测试/文档提交：SHA见progress.md最新回执（MAB-STC-01-V15-01）
STC-01-R定点整改与独立复验：代码ce2ea3f2、测试533689ab、文档见progress.md最新回执（MAB-STC-01-R-01）；报告tasks/results/MAB/墨痕_STC-01-R_定点整改与独立复验报告_20261205_V1.0.md
STC-01第二批定点整改与第三批真实浏览器复验：代码/测试4011d48f、文档02410a86、回执062f4382（起始HEAD 5bfdcc40）；见progress.md MAB-STC-01-RECTIFY-01回执；证据层`LOCAL_BROWSER_VERIFIED`
STC-01本批验收地址与部署读回（MAB-STC-01-ACCEPT-ADDR-01）：页尾AA修复8a53e075；指定验收地址`https://mohen-agent-2-0-boiiomknd-napoles1.vercel.app`（`dpl_EyFG27fQDxcXUGqFPMUaYgGEdv2m`，preview/READY，源HEAD 8a53e075）；见progress.md对应回执；证据层`DEPLOY_READBACK_VERIFIED`（内容级），部署浏览器矩阵/真机/读屏NOT_RUN
唯一仓库：xiezuojie03-web/mohen-agent-2.0
唯一分支：main
当前施工计划：tasks/implementation/MAB/PLAN.md V1.64
阶段B唯一总报告：tasks/results/MAB/墨痕_全平台统一工程交接审查与实施基线_20261201_V1.1.md（内容版本V1.2；V1.1 Owner签署历史保留）
B3唯一施工图：tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md（内容版本V1.12；HOME §11.3、EXP §11.4、Studio §11.5、Admin §11.6、Personal Space §11.7、WATCH §11.8.1—§11.8.8及C-02—C-05 §11.9.1—§11.9.2施工依据已补全；§11.2已回填G-01/G-03/G-04/G-06当前工程事实与屏幕级参数）
当前生产别名代码基线：936aa28c（STC-01-R2；生产别名 https://mohen-agent-2-0.vercel.app 当前指向实例 mohen-agent-2-0-38152buug-napoles1.vercel.app；Vercel CLI 2026-12-05只读核验）。该别名不是STC-02 Owner验收地址，也不含本次第二批整改代码。
当前活动任务：`MAB-STC-01-RECTIFY-01`第二批定点整改与第三批真实浏览器复验已完成，起始main HEAD `5bfdcc40cbb4194ef16d3c7e43a90bfd69e00c8d`，结论`RECTIFY_BATCH2_DONE / LOCAL_BROWSER_VERIFIED`：Header（56/54/50、浅纸、teal-700 22px品牌与副标、12px导航激活态、图标+标签工具、移除常驻演示入口）、Footer（30/28/0单行信息条＋真实公开链接）、Mark/Dock/面板（D-03参数）、Live用户可见离线表达并保留未发送输入、Studio单一委托回执调用全局Host、member不再显示“访客”、Admin来源健康移入工具区、新增公开`/about`。证据为本地隔离实例真实Chromium六工作面×1440×900/390×844实测与`tests/e2e/stc01-global-shell.spec.ts`16/16通过，属`LOCAL_BROWSER_VERIFIED`；Vercel部署读回、正式唯一验收地址、屏幕阅读器/真机触屏及Owner体验签收仍NOT_RUN/NOT_DONE。`MAB-STC-01-DESIGN-AUDIT-01`FAIL总判定不撤销。STC-02 HOME/EXP独立产品体验验收报告V1.0仍为FAIL（4项P1、3项P2），未被本批复验覆盖，Owner签收未完成；STC-03 Studio/Admin生产代码NOT_STARTED；按Owner 2026-12-06执行冻结门，须等待STC-01与STC-02均达到成熟准出并获明确授权后启动；STC-04 Personal Space施工图PASS_WITH_HOLDS、代码NOT_STARTED；STC-05 WATCH施工图PASS_WITH_HOLDS、代码NOT_STARTED、产品体验验收NOT_STARTED。STC-02主责Mapping G-02、H-01、H-02、X-01—X-04、C-01；施工及验收证据见progress.md。

## 1. 当前授权与状态

- 阶段B V1.1已于2026-12-04由Owner正式签署；V1.2是同一总报告的签署后补充版本，不撤销V1.1签署。
- Owner于2026-12-05授权本专项：PDW-00—06最终签收成果作为本专项产品体验验收依据，PDW-06 R4作为屏幕级布局/视觉/交互基线；技术合同完整性、架构一致性和工程可实现性由执行方负责。
- Owner于2026-12-05另正式下达Stage C新范围授权（MAB-STAGE-C-AUTH-02）：基于B3 V1.5与PLAN V1.55重新启动阶段C，先执行STC-00，通过后按PLAN推进STC-01—06；所有提交必须推送main。后续B3 V1.6/PLAN V1.56、B3 V1.7/V1.8/V1.9及PLAN V1.57/V1.58/V1.60仅为HOME/EXP/Studio/Admin施工图依据补全和指针同步，不扩大授权。Live生产权限、数据库修改、Vercel部署、付费服务调用不自动获批，逐项按授权条件执行。
- Owner于2026-12-05正式授权STC-02建设批次（MAB-STC-02-AUTH-01）：按PLAN V1.57 §7.2与B3 V1.7 §11.3.1—§11.4.13执行HOME/EXP自身能力及C-01，完成后推送main并部署供Owner审核。本批仅授权Demo/UI与既有只读Live能力；生产DB/Schema/RLS/GRANT、Storage、付费模型、真实Agent Runtime接线（P1-02/E-04）、H-13/H-18证据门不随本批自动获批。
- Owner于2026-12-06正式授权MAB-STC-01-DESIGN-AUDIT-01：按PDW-00—PDW-06最终签收成果及PDW-06 R4屏幕级基线，对当前main/B3 V1.11开展只读独立符合性审查。审查总判定FAIL；不授权整改、STC-02重启、STC-03施工、Live Runtime、数据库/权限、Vercel配置或部署。
- 本专项授权（MAB-PDW-RETRANSLATION-01）仅覆盖阶段B文档修订、B3施工图补全、PLAN/STC修订、技术完整性审查和本地开发平台交接；不授权生产代码、数据库、Schema/Migration、RLS/GRANT、Storage、Vercel配置、部署或Stage C施工。
- 阶段C旧授权范围内STC-00—STC-06已执行；旧代码基线0dfc0924已推送、CI build success并部署生产；Owner真实体验签收仍待完成。旧批次PASS只对B3 V1.4当时授权范围有效，不等于PDW完整体验通过。
- B3 V1.12及PLAN V1.63为当前STC-00—STC-06任务合同与施工依据；STC-00/01执行时所依据的V1.5/V1.55保留为历史输入。STC-00重新准入于2026-12-05判定PASS（STC-00_PASS_WITH_LIVE_HOLDS）；STC-01于2026-12-05的原工程批次结论为PASS（STC-01_PASS_WITH_LIVE_HOLDS），适用输入为B3 V1.5/PLAN V1.55；该历史结论不等于当前B3 V1.12范围的PDW/R4设计基线通过。2026-12-06独立审查判定FAIL，详见本报告；同日的第二批整改复验仅为代码级与本地浏览器级证据。40项基线25 PARTIAL/12 FAIL/3 HOLD/0 PASS，D-01—D-06与E-01—E-08按STC-00报告登记。
- 2026-12-05 STC-01生产部署与Playwright 16/16 PASS为历史部署/历史构建证据（见progress.md MAB-STC-01-PROD-DEPLOY-01），不替代本次审查HEAD/当前Preview的真实页面验证；2026-12-06第二批已取得本地真实浏览器六工作面两视口实测，但仍不等于部署或Owner签收。MAB M1 isolated HTTP仍红灯（E-07，移交维护批次）：run 176 @ 062f4382 FAILURE（本次，因`GlobalNav.tsx`/`AdminWorkbench.tsx`命中其路径过滤器而重跑，失败步骤为step 7“Assert synthetic instance marker and run actual HTTP/browser suite”，与既有红灯同源待维护批次定位；失败日志匿名访问不可得，属证据缺口）、run 175 @ fd65726e FAILURE、run 174 @ 899256c FAILURE，最后绿灯run 173 @ 4f049ae；该红灯与本批STC-01整改无因果关系，但本批未修复它。

| 工作项 | 当前状态 | 证据/说明 |
|---|---|---|
| 阶段B Owner签署 | STAGE_B_SIGNED / OWNER_APPROVED | V1.1签署回执保留；当前总报告内容V1.2 |
| B3旧版V1.4 | HISTORICAL_PASS | 仅对原基础施工范围有效，不证明PDW完整体验 |
| B3 V1.6 | HISTORICAL_BLUEPRINT_VERSION | HOME A—F补全先由V1.7继承、现由V1.8继续继承；保留历史版本 |
| B3 V1.8 | HISTORICAL_BLUEPRINT_VERSION | 已由B3 V1.9继承；保留Studio/Admin历史施工图及版本元数据纠正记录 |
| B3 V1.9 | HISTORICAL_BLUEPRINT_VERSION | 已由B3 V1.11继承；保留Personal Space施工图及历史版本元数据 |
| 40项核心Mapping | 25 PARTIAL / 12 FAIL / 3 HOLD / 0 PASS | 全局计数维持至STC-06统一复核；STC-01七项分段状态见STC-01报告§3 |
| Stage C旧范围 | EXECUTOR_ACCEPTED / DEPLOYED / OWNER_ACCEPTANCE_PENDING | 旧批次J1—J8 PASS只代表旧验收范围 |
| Stage C新范围 | REAUTHORIZED（MAB-STAGE-C-AUTH-02） | Owner 2026-12-05正式指令原始依据为B3 V1.5+PLAN V1.55；当前施工依据为B3 V1.12+PLAN V1.63；STC-02独立体验验收FAIL，最新骨架查看Preview已可用但非正式验收签收地址，Owner签收未完成；STC-03按Owner安排暂缓；STC-04/STC-05施工图PASS_WITH_HOLDS、代码NOT_STARTED |
| STC-00重新准入 | PASS（STC-00_PASS_WITH_LIVE_HOLDS） | 四项准出条件满足；40项基线冻结25/12/3/0；D-01—D-06待Owner决策、E-01—E-08继续HOLD；允许进入STC-01 |
| STC-01全局底座（历史工程批次） | PASS_WITH_LIVE_HOLDS（仅原B3 V1.5/PLAN V1.55范围） | 历史工程批次结论保留；不等于当前PDW/R4设计基线符合性通过。当前独立审查FAIL，见下一行 |
| STC-01全局底座设计基线独立审查 | FAIL（总判定不撤销） | 报告V1.0；Header、Footer、Host及Studio协作存在明确偏差；D-01/D-02/D-03已由Owner裁决并完成第二批整改，但FAIL总判定只由后续独立复验结论处理，本批实测仅为`LOCAL_BROWSER_VERIFIED` |
| STC-01第二批定点整改与真实浏览器复验 | RECTIFY_BATCH2_DONE / LOCAL_BROWSER_VERIFIED | MAB-STC-01-RECTIFY-01；E-01—E-08按D-01/D-02/D-03落地；本地隔离实例六工作面×两视口实测与E2E 16/16通过；部署读回、正式验收地址、屏幕阅读器/真机与Owner签收NOT_RUN |
| Demo/UI施工包 | STC-01历史工程批次已准出；当前设计基线审查FAIL | B3 V1.12 §11—§16、PLAN V1.63 §7.2；第二批定点整改已完成（`LOCAL_BROWSER_VERIFIED`），后续独立复验仍须另行安排 |
| HOME施工图定点补全 | DOCS_COMPLETE / INDEPENDENT_REVIEW_PASS | B3 V1.12 §11.3.1—§11.3.7；未修改生产代码/API/DB/权限/部署 |
| EXP施工图定点补全 | DOCS_COMPLETE / INDEPENDENT_REVIEW_PASS | B3 V1.12 §11.4.1—§11.4.13；PLAN V1.63；未修改生产代码/API/Schema/RLS/Runtime/部署 |
| Studio施工图定点补全 | DOCS_COMPLETE / INDEPENDENT_REVIEW_PASS | B3 V1.12 §11.5.1—§11.5.10；STC-03生产代码NOT_STARTED |
| Admin施工图定点补全 | DOCS_COMPLETE / INDEPENDENT_REVIEW_PASS | B3 V1.12 §11.6.1—§11.6.12；STC-03生产代码NOT_STARTED |
| Personal Space施工图定点补全 | DOCS_COMPLETE / INDEPENDENT_REVIEW_PASS / PASS_WITH_HOLDS | B3 V1.12 §11.7.1；Demo/UI达到直接施工深度；P-02/H-09/H-10/H-14/H-15及Live个人数据仍HOLD；STC-04代码NOT_STARTED且本轮不授权开工 |
| B3 V1.10 | HISTORICAL_BLUEPRINT_VERSION | 已由B3 V1.11继承；保留WATCH施工图首次补充及版本元数据 |
| B3 V1.11 | HISTORICAL_BLUEPRINT_VERSION | 已由B3 V1.12继承；保留WATCH施工图当前代码行号、发布/修订生命周期与Vercel发布HOLD记录 |
| B3 V1.12 | G01_G03_G04_G06_FACT_BACKFILL / STC05_LIVE_HOLDS_UNCHANGED | §9与§3.1回填G-01/G-03/G-04/G-06当前工程事实与证据，§11.2新增2026-12-06屏幕级参数表与Token消费映射；不改变40项Mapping/责任/授权门 |
| STC-02 HOME/EXP | INDEPENDENT_AUDIT_FAIL / OWNER_UX_SIGNOFF_PENDING / CURRENT_PREVIEW_READY_NOT_ACCEPTED | 独立验收报告V1.0判定FAIL：4项P1、3项P2；最新Preview fb2f7a69包含STC-02代码且与审查HEAD应用源码等价；尚未被Owner指定为正式验收地址；视觉/交互NOT_RUN |
| STC-05 WATCH | BLUEPRINT_DOCS_COMPLETE / PASS_WITH_HOLDS / CODE_NOT_STARTED / UX_ACCEPTANCE_NOT_STARTED | B3 V1.12 §11.8.1—§11.8.8、§11.9.1—§11.9.2；W-02/W-03 Live进度Schema/RLS/GRANT HOLD；W-04云端Storage撤权未验证；C-02依赖STC-02 HOME；C-03依赖STC-02 EXP/H-13；C-04依赖STC-03发布链；C-05只调用STC-04 W-05服务；C-06 Host底座归STC-01；STC-06负责最终集成；本轮不授权代码施工 |
| STC-03 Studio/Admin | BLUEPRINT_DOCS_COMPLETE / CODE_NOT_STARTED / BATCH_HELD_BY_OWNER | 施工图已补全与独立技术审查；STC-02独立体验审计FAIL，整改/有效Preview复验及Owner签收未完成；STC-03继续暂缓，仍须取得STC-03批次授权 |
| Live服务施工 | CONDITIONAL_HOLD | RLS/GRANT、Personal Schema、WATCH进度Schema、Host Runtime等门未关闭 |
| Stage C全面重新启动 | IN_PROGRESS（STC-00历史准入PASS；STC-01原工程批次PASS但当前设计基线独立审查FAIL；STC-02独立产品体验验收FAIL、Owner签收未完成；STC-03继续暂缓；STC-04/STC-05施工图PASS_WITH_HOLDS、代码NOT_STARTED） | 本次审查不改变批次顺序或授权门；生产代码/DB/权限/Storage/Vercel/部署/付费模型不随本授权自动获批 |
| H-17 | PASS / CLOSED | 历史H2证据继承 |
| H-18 | PARTIAL / BLOCKED_REAL_DATA | 真实空间主张/关联/适用证据不足；高级空间能力保持HOLD |

## 2. 本次生产数据库只读复核

Supabase项目：fwrhxddcpkibsnmddcfl；PostgreSQL 17；项目状态ACTIVE_HEALTHY。本轮仅执行只读Schema、Policy、GRANT、索引、角色和安全Issue查询。

- M5真实资产存在：17个Studio项目、44个ResearchTask、331个ResearchEvent、375个StudyAssetReceipt、112个AssetHead、113个AssetRevision、26个Delegation、27个ExecutionReceipt、16个Publication Work、24个Publication WorkRevision、6个PublishedPointer、134个GateCandidate、811个GateAudit、56个QualificationCurrent、22个InvalidationEvent。
- 当前没有personal、governance、experience独立Schema。
- public.explore_sessions有Owner字段；RLS开启但无行策略。
- public.watch_sessions只有work_id主键、playhead和updated_at；没有Owner、Revision、chapter和device scope；RLS开启但无行策略。
- public.work_engagement只有作品聚合计数，不是用户收藏/札记真源。
- Supabase Security Advisor当前报告10张业务表RLS关闭（Critical）：publication.publication_schedules、studio.work_revisions、studio.director_plans、control.artifact_content_columns、studio.submission_snapshots、studio.execution_controls、studio.execution_control_events、publication.editorial_decisions、publication.publication_snapshots、publication.withdrawals。watch_sessions和explore_sessions为RLS开启但0条policy；watch_sessions表级GRANT对anon/authenticated包含SELECT/INSERT/UPDATE/DELETE/REFERENCES/TRIGGER/TRUNCATE。
- public.explore_sessions、public.watch_sessions及public.users存在需进一步最小化的表级GRANT；mohen_app_runtime/mohen_execution_authority/mohen_gate_authority为非LOGIN且不BYPASSRLS角色；service_role/postgres具有BYPASSRLS，不得作为普通浏览器数据通道。
- Supabase安全Issue另提示20个mutable search_path函数和12组重复宽松策略。
- 以上是安全/Schema合同未闭合证据，不等于已证明发生公开数据泄露；在逐表RLS、GRANT、负向权限测试通过前，相关Live写入保持HOLD。

## 3. 当前产品体验与工程差距

- 全局MoHen：STC-01已将静态宿主升级为唯一统一状态宿主，六工作面V2适配合同（getContext/getAllowedActions/getReturnAnchor/subscribeTaskState）与Demo运行底座（进入/退出/重置、网络隔离、模拟任务全链路）已通过；Host仍无真实/api/mohen任务事件链，Live段保持诚实HOLD（E-04/P1-02），Adapter注册不等于Runtime接线。
- HOME：已实现R4全宽策展骨架、七视角入口、27项Demo、多尺度卡片、聚焦浮层和基础漫游；独立验收发现漫游末端跳变（P2）、HOME→EXP对象身份/返回锚点不完整（P1）；视觉和真实交互未验证。
- EXP：已实现R4单舞台外壳、Demo对象状态、候选和证据抽屉；独立验收发现未实现R4对象驱动动态视觉Surface（P1）、HOME入口对象未成为EXP Focus（P1）、回退/分支导航缺陷（P1）；视觉和真实交互未验证。
- Studio：五阶段存在；2026-12-06已移除局部第二消息线程，左栏改为单一「创作委托」回执并可调用全局唯一Host；主体仍为三栏布局，按R4改为中心工作舞台需在STC-03内完成。
- Admin：八工作区和四队列呈现存在，但只有部分队列接入真实业务；可优先投影现有control表，不创建第二治理真源。
- Personal Space：页面五区域存在，但没有完整个人数据服务；Personal Live保持HOLD。
- WATCH：PublishedPointer、WorkRevision、发布资格和媒资读取存在；观看进度未接入API-081，watch_sessions结构不足。
- M5真实生产/执行资产必须保留；缺陷是PDW工作面与唯一全局MoHen没有完整呈现/接线，不是M5资产不存在。

## 4. 唯一当前权威入口

1. 根AGENTS.md。
2. tasks/implementation/MAB/PLAN.md V1.63。
3. tasks/implementation/MAB/AUTHORITY_INDEX.md，尤其MAB-STC-01-RECTIFY-01、MAB-STC-01-DESIGN-RULING-01、MAB-STC-01-DESIGN-AUDIT-01、MAB-PDW-RETRANSLATION-01、MAB-STC-02-UX-AUDIT-01、MAB-B3-V110-01、MAB-STC-V21-01、MAB-STC-03-BLUEPRINT-01、MAB-STC-05-BLUEPRINT-01、MAB-EXP-BLUEPRINT-01、MAB-PROD-DB-AUDIT-01。
4. 本文件CURRENT.md。
5. tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md。
6. B3 V1.12 §11—§16。
7. 阶段B总报告V1.2 §14。
8. PDW-00—06最终签收成果及PDW-06 R4；MHKA-00—05和现行专业合同。

## 5. 当前断点与下一步

STC-01第二批定点整改与第三批真实浏览器复验完成（2026-12-06，`MAB-STC-01-RECTIFY-01`，起始HEAD `5bfdcc40`）：E-01—E-08按Owner裁决D-01/D-02/D-03落地（Header浅纸56/54/50与teal-700品牌、30/28/0单行Footer＋真实公开链接与新增`/about`、Mark/Dock/面板参数、Live用户可见离线表达并保留未发送输入、Studio单一委托回执调用全局Host、member不再显示“访客”、Admin来源健康移入工具区）。证据为本地隔离实例（`http://127.0.0.1:3000`，Next 15.5.28 dev）真实Chromium六工作面×1440×900/390×844实测：Header 56/50、Footer 30/0、Mark right25/bottom42与right14/bottom80、Dock top56宽400且主区1440→1040、浮动面板410宽、移动面板362宽、横向溢出0、无console error、Live面板无RUNNING/COMPLETED；`tests/e2e/stc01-global-shell.spec.ts`16/16通过。该证据层为`LOCAL_BROWSER_VERIFIED`，不等于部署验证或Owner体验签收；`MAB-STC-01-DESIGN-AUDIT-01`FAIL总判定不撤销。Live段（E-04/P1-02）继续HOLD。

- **STC-01本批正式唯一验收地址（2026-12-06 Owner授权指定）：** `https://mohen-agent-2-0-boiiomknd-napoles1.vercel.app`；部署ID `dpl_EyFG27fQDxcXUGqFPMUaYgGEdv2m`；target=preview、status=READY；创建时间2026-12-06 13:08:16 UTC+8；部署来源为本地干净工作树、HEAD `8a53e0751c17f2ab41aa7475eedf6def946bb9d1`（含第二批整改与页尾AA对比度修复）；未promote、未改生产别名。**部署已开启Vercel Authentication保护**，匿名访问302，Owner需以Vercel登录态打开；部署地址上的浏览器渲染矩阵因此由Owner侧执行或另行授权旁路。
- **已被取代的同批部署：** `https://mohen-agent-2-0-65b37ngn8-napoles1.vercel.app`（`dpl_B7D4f79RYzfMVYaFw3eqNgRkvgsc`，源`cd14bd50`）。保留为过程证据；因随后落地页尾对比度AA修复而落后于HEAD，**不再作为验收地址**。
- **部署读回（2026-12-06）：** 两个部署均READY；验收地址路由读回`/`、`/explore`、`/watch`、`/admin`、`/about`为200，`/studio`、`/personal`为307（登录门，符合预期）；部署CSS与HTML含本批标记（品牌副标“历史文化 · 当下发现”、SVG工具图标+标签、单行页尾与`/about#about|#help|#rights|#privacy`四项真实链接、五项移动底栏、`.mohen-host__seal`、`--mo-teal-700:#2C665E`、`.mo-global-footer{height:30px}`、`.mo-global-footer__nav a{color:var(--mo-ink-700)}`、`min(410px)`、`width:400px`、`calc(80px + env(safe-area-inset-bottom))`）。属内容级部署证据，不等于浏览器渲染级部署验证。
- **辅助技术/响应式核验（本地生产构建`next start`，与部署同源）：** 地标与可访问名称齐全（4个nav均带aria-label、1个main、1个footer、Mark有aria-label与aria-expanded、装饰图标aria-hidden）；对比度品牌6.54、导航6.5、激活态5.57、页尾6.17均达AA（页尾原为3.84，本批已修）；22/21次Tab焦点0处不可见；区序桌面header→main→footer、移动header→main→底栏→Host；搜索面板Escape关闭并回焦PASS；文字放大200%无横向溢出PASS；`prefers-reduced-motion: reduce`下动效时长≈0。**物理真机与真实屏幕阅读器仍NOT_RUN**。
- **新发现的既有缺陷（不在本批范围，未修改）：** `/`在`prefers-reduced-motion: reduce`下稳定触发React水合错误#418（3/3复现；`no-preference`下0/3）。根因在`apps/web/app/components/HomeDiscoveryStage.tsx:99—103`：`useState`初始化直接读`window.matchMedia`，服务端取`true`、客户端取`false`，“暂停漫游/继续漫游”文案不一致。属HOME（STC-02）范围，须另行授权处理。
- **当前验收结论：** STC-02独立产品体验验收报告V1.0判定FAIL（4项P1、3项P2），本批STC-01整改不改变该结论。本批16条E2E为真实浏览器运行（不是CI规格解析）；部署地址、部署读回与本地生产构建浏览器矩阵已完成，但部署地址上的浏览器渲染矩阵、真机与读屏仍NOT_RUN，Owner体验签收NOT_DONE，不得表述为DEPLOY_PASS或OWNER_UX_SIGNOFF。
- **下一步：** Owner用Vercel登录态打开验收地址做体验签收；若需执行方在部署环境跑完整浏览器矩阵，须另行授权关闭该预览部署保护或提供自动化旁路密钥；`HomeDiscoveryStage`水合错误#418是否并入STC-02由Owner决定；STC-01是否关闭以独立复验结论为准。STC-02仍FAIL且Owner签收未完成，STC-03继续暂停。Live写入、H-13/E-04接线仍HOLD。
- **最新骨架查看Preview（非验收签收）：** https://mohen-agent-2-0-b8se95oku-napoles1.vercel.app。部署ID dpl_3k6BiFN1XBtiyiSBLHXGskrWurqp，状态READY，构建提交fb2f7a6906eb320e4d1380d783be807e795b9f86，包含STC-02代码提交5f32da2a。GitHub比较至审查HEAD 880da159的18个后续提交仅修改文档/报告/状态文件，应用源码等价；未执行promote/生产alias，尚未被Owner指定为正式验收地址。本次没有取得浏览器会话，视觉/交互NOT_RUN。
- **当前验收结论：** STC-02独立产品体验验收报告V1.0判定FAIL（4项P1、3项P2），本批STC-01整改不改变该结论。本批16条E2E为真实浏览器运行（不是CI规格解析）；部署地址、部署读回与本地生产构建浏览器矩阵已完成，但部署地址上的浏览器渲染矩阵、真机与读屏仍NOT_RUN，Owner体验签收NOT_DONE，不得表述为DEPLOY_PASS或OWNER_UX_SIGNOFF。
- **下一步：** Owner用Vercel登录态打开验收地址做体验签收；若需执行方在部署环境跑完整浏览器矩阵，须另行授权关闭该预览部署保护或提供自动化旁路密钥；`HomeDiscoveryStage`水合错误#418是否并入STC-02由Owner决定；STC-01是否关闭以独立复验结论为准。STC-02仍FAIL且Owner签收未完成，STC-03继续暂停。Live写入、H-13/E-04接线仍HOLD。
- Owner决策项（D-01—D-06）未获批前：不修改生产数据库/Schema/RLS/GRANT、不动Storage/Vercel配置、不部署、不调用未授权付费模型。
- E-04/P1-02（全局MoHen真实Runtime事件链）继续HOLD：Host只呈现QUIET+诚实HOLD态；D-01/D-02设计裁决不等于Runtime接线授权，仍须P1-02/E-04独立专业授权。
- STC-06最终验收分层：DEMO_PASS/LIVE_PASS/CI_PASS/DEPLOY_PASS/OWNER_UX_SIGNOFF互不替代；Owner签收以真实运行产品为准。
