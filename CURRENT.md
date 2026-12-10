# CURRENT｜墨痕 2.0 当前工程状态

更新时间：2026-12-09（UTC+8）
本轮MAB-STC06-AUDIT-RECTIFY-01代码/生产审计基线：GitHub main HEAD `37265d51d3802d1bb14771a472550e8902c9a0f4`（含`f7a7a53f` Personal Route级鉴权＋EXP Live接线）。
最新唯一施工计划：PLAN V1.76；唯一B3施工图：V1.18。M5→PDW能力接续结论：M5既有Project/Research/Asset/DirectorPlan/Runner/WorkRevision/Publish/WATCH等真源保留，必须优先KEEP/ADAPT；PDW是体验与接续升级，不是重新开发M5。
最新CI：run `48214424807`（head `37265d51`）SUCCESS，Auth Coverage Gate 已转绿（`missing_route_auth=0`）；历史红灯 run `48197991716/48194928853` 为修复前记录，不撤销。另有历史长期红灯工作流 `MAB M1 isolated authenticated HTTP acceptance` 不属本批。
2026-12-09 `MAB-STC06-PROD-GUARD-01`（已推送，提交`f7a7a53f`）：10条Personal Route已改为Route级`getSession()`判空+`personalTokenOf(session)`，仓储全部update/delete显式带`principal_id = identity.current_app_principal_id()`并把跨Owner/不存在校正为404，新增负向测试；本地严格门`missing_route_auth=0`，远端CI已复核转绿。报告`tasks/results/MAB/STC06_生产保障缺口整改与本地接续报告_20261209_V1.0.md`。
最新生产部署：`dpl_Rgd28poskdXp9MHBvtZWdRpuXLDq`，source commit `37265d51`，target=production，状态READY，生产别名`mohen-agent-2-0.vercel.app`；只读读回`/`=200（标题正确）、`/explore`=200、`/studio|/personal`=307（跳登录）。READY不等于真实业务链验收，登录态与真实Owner数据表现仍需Owner本人核验。
本轮审计报告：`tasks/results/MAB/STC06_M5_PDW_能力继承与真实接续断点审计报告_20261209_V1.0.md`。当前结论：`M5_CAPABILITY_PRESERVATION_CONFIRMED / PDW_LIVE_INTEGRATION_PARTIAL / STC06_IMPLEMENTATION_IN_PROGRESS / STC06_INTEGRATION_ACCEPTANCE_NOT_READY / OWNER_ACCEPTANCE_NOT_RUN`。
生产真实Owner体验入口按裁决`MAB-LIVE-FIRST-PROD-ACCEPT-01`使用现有生产Supabase＋Vercel，不再新建LIVE_TEST云端环境；当前完整备份/还原证据仍为PARTIAL，跨Owner/匿名负向证明已于2026-12-09在生产实测取得（匿名401、跨账户403、他人项目列表为空），未满足的最终准入/验收证据只剩备份还原、R-01—R-13逐项回归与Owner本人签收。专用真实测试账户存在（`stc06.qa@mohen.test`、`stc06.peer@mohen.test`）；体验期只新建测试Project/作品，不触碰既有真实业务数据。
生产安全告警：11张业务表RLS未启用、20个mutable search_path函数；非public schema对anon/authenticated的USAGE/直接DML只读核验未发现开放，但RLS纵深防御缺口仍需独立专业处理。不得未经授权批量修改RLS/GRANT。
本轮B3 V1.18 / PLAN V1.76定点纠偏已将旧LIVE_TEST前置标为历史，明确生产真实体验入口与备份/隔离/CI现状；未修改应用代码、生产数据库/Schema/Migration/RLS/GRANT、Storage、Runtime、Provider、Vercel配置或部署。

本轮STC-01独立设计基线审查起始main HEAD：880da1598677b0a6acd2540c595bffa44809605f
本轮审查报告与权威状态同步提交序列：见progress.md MAB-STC-01-DESIGN-AUDIT-01回执
STC-01代码/测试/文档提交：SHA见progress.md最新回执（MAB-STC-01-V15-01）
STC-01-R定点整改与独立复验：代码ce2ea3f2、测试533689ab、文档见progress.md最新回执（MAB-STC-01-R-01）；报告tasks/results/MAB/墨痕_STC-01-R_定点整改与独立复验报告_20261205_V1.0.md
STC-01第二批定点整改与第三批真实浏览器复验：代码/测试4011d48f、文档02410a86、回执062f4382（起始HEAD 5bfdcc40）；见progress.md MAB-STC-01-RECTIFY-01回执；证据层`LOCAL_BROWSER_VERIFIED`
STC-01本批验收地址与部署读回（MAB-STC-01-ACCEPT-ADDR-01）：页尾AA修复8a53e075；指定验收地址`https://mohen-agent-2-0-boiiomknd-napoles1.vercel.app`（`dpl_EyFG27fQDxcXUGqFPMUaYgGEdv2m`，preview/READY，源HEAD 8a53e075）；见progress.md对应回执；证据层`DEPLOY_READBACK_VERIFIED`（内容级），部署浏览器矩阵/真机/读屏NOT_RUN
STC-01收口＋STC-02自身能力＋C-01连续自主施工（MAB-STC-02-EXECUTE-01，Owner 2026-12-06授权）：代码与测试提交`7675c9c3`（父`551150b7`），文档提交`4c16a8de`；CI `build` SUCCESS（代码 run 47622133281、文档 run 47623116793）；本地真实Chromium复核与生产构建通过；证据层`LOCAL_BROWSER_VERIFIED`＋`PRODUCTION_BUILD_VERIFIED`；部署浏览器矩阵、正式验收地址、真机/读屏与Owner体验签收仍NOT_RUN；见progress.md对应回执
唯一仓库：xiezuojie03-web/mohen-agent-2.0
唯一分支：main
当前施工计划：tasks/implementation/MAB/PLAN.md V1.76
阶段B唯一总报告：tasks/results/MAB/墨痕_全平台统一工程交接审查与实施基线_20261201_V1.1.md（内容版本V1.2；V1.1 Owner签署历史保留）
B3唯一施工图：tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md（内容版本V1.18；HOME §11.3、EXP §11.4、Studio §11.5、Admin §11.6、Personal Space §11.7、WATCH §11.8.1—§11.8.8及C-02—C-05 §11.9.1—§11.9.2施工依据已补全；§11.2已回填G-01/G-03/G-04/G-06当前工程事实与屏幕级参数；§11.5.10/§11.6.12已回填STC-03首轮工程事实）
当前生产别名代码基线：936aa28c（STC-01-R2；生产别名 https://mohen-agent-2-0.vercel.app 当前指向实例 mohen-agent-2-0-38152buug-napoles1.vercel.app；Vercel CLI 2026-12-05只读核验）。该别名不含STC-02整改代码，未promote。
本轮验收预览（2026-12-06，最新）：`https://mohen-agent-2-0-kak9ly5u6-napoles1.vercel.app`（target=preview、READY；源main HEAD `42fa39d1`，含`7675c9c3`整改、`MAB-STC-02-R4-LIVE-EMPTY-01`HOME空态对齐与`MAB-STC-02-EXP-R4-STAGE-01`EXP沉浸式单舞台；`/explore` 服务端骨架含`explore r4-exp`，CSS产物`dfe5b3e5474ba375.css`含`r4-exp-caption`/`r4-exp-demo-stage`）；未promote、未改生产别名与Vercel配置；部署已开启Deployment Protection（Vercel Authentication），执行方以`vercel curl`旁路读回，匿名访问仍302。上一版预览`https://mohen-agent-2-0-iojwbki9r-napoles1.vercel.app`（源`cc7dada0`）已被取代。
历史活动任务快照：以下STC-03/02任务记录仅保留12月6日历史，不代表当前活动任务；当前任务以本节“当前断点”和本次审计报告为准。

### 当前断点（2026-12-10｜`MAB-STC06-PROD-CHAIN-LIVE-01`）

- **当前阶段：** STC-06已获Owner按生产真实验收路线授权并处于实施中；`STC06_IMPLEMENTATION_IN_PROGRESS / STC06_INTEGRATION_ACCEPTANCE_NOT_READY`。不得宣称全平台集成通过或Owner已签收。
- **当前HEAD：** `268e7d79`（生产 web 部署 `mohen-agent-2-0-7lgd7y990-napoles1`，别名 `mohen-agent-2-0.vercel.app`，READY；d00-authority 与 gate-signer 上一轮按 run 绑定部署的记录保持不变）。
- **管理台演示入口撤除＋总览风险项/近期决策（2026-12-10，`MAB-STC06-ADMIN-DEMO-RETIRE-01`＋`MAB-STC06-ADMIN-RISK-TIMELINE-01`，提交 `6a3ef728`、`268e7d79`）：** 按 `MAB-LIVE-FIRST-01` 撤除 `/admin?demo=1` 演示入口与全部演示投影（四队列/知识/质控/治理记录/平台运行），管理台只剩真实数据一条路；「治理总览」新增两块**只读**投影——`control.invalidation_events` 风险项（生产 22 条全 BLOCKED、未知依赖 0、最近 2026-11-12）与 `control.gate_audits` 最近 6 条决策时间序（2026-12-09 G0—G5，机器签发且当前有效）；两者折进原有的一次聚合往返，未新增表/Route/域服务，面板内无签批入口。证据层：`LOCAL_BROWSER_VERIFIED`＋`LIVE_PRODUCTION_VERIFIED`（QA 账户真实登录 + 生产浏览器真实渲染）；stc03 11/11、全量 e2e 98 passed/23 skipped/1 failed（`J5 R-10` 已用 stash 在未改代码上复现，属既有缺陷）。Owner 体验签收 NOT_RUN。
- **C-04 用例转 NOT_RUN（同批，如实登记）：** `stc06 D4 C-04（Admin 已发布 → WATCH 精确修订 → 下架撤回 → 世界移除）` 原由管理台演示投影驱动，入口撤除后无法在本地复现，已标 `test.fixme` 并写明 NOT_RUN；须在真实运营会话＋真实已发布作品上复证，不得据此宣称 C-04 通过。
- **管理台真实化（2026-12-10，`MAB-STC06-ADMIN-PLATFORM-01`）：** 「治理总览」改为真实存量卡＋「墨痕现在有什么（硬事实）」表（知识 20 类 1654 行/有效 16、作品 18 部/发布 6/可观看 0、签发 820 条/当前有效 16、账号 11）；「治理记录」新增签核总览，直读 `control.gate_audits`，含机器签发身份（101 条）与历史无身份行（711 条），可按门/来源/消费方/当前有效筛选；用户列表逐条标真实/测试/机器/探针分类。同时把三处与事实不符的「未接入」文案改为据实陈述。证据层 `LIVE_PRODUCTION_VERIFIED`（QA 账户真实登录 + 真实渲染），Owner 本人签收 NOT_RUN。
- **生产连接预算告警（2026-12-10 实测，已缓解未根治）：** 期间需登录接口一度全部 `503 auth_dependency_unavailable`，根因是 Supabase session 模式池化器整项目 15 客户端上限与 serverless 每实例池上限 5 冲突（`EMAXCONNSESSION`）。已把远端池降为每实例 2、空闲 5s 归还、并减少管理台非必要读取；复验 200。15 上限属架构级约束，长方案（transaction 模式池化或分服务连接预算）需 Owner 与专业授权，不得自行切换。
- **生产真实六阶段贯通（2026-12-09 UTCC，`MAB-STC06-PROD-CHAIN-LIVE-01`，本轮最高价值成果）：** 在生产 Supabase＋生产 Vercel 上以专用测试账户 `stc06.qa@mohen.test` 对一份真实原件（上海图书馆开放数据 dmz type=3「金泽」，1015 B，`sha256=b6f03053…`）完成 D00—D05：run `8b54dee9-cab2-43b1-8d30-eafd74a18350` 终态 `PASS`、`current_stage=D05`；**六门全部 `decision_origin=independent_gate`、`current_valid=true`**（G0 `07546f3c`、G1 `84a4ddae`、G2 `1769788a`、G3 `4fee2042`、G4 `fed2a997`、G5 `804f6860`），产出对象链 source_version→read_unit→material_evidence→claim_revision→finding→world_projection 全部 `CONSUMED`，`consumer=producer` 六条资格 CURRENT 有效。证据与排障全过程见 `tasks/results/MAB/STC06_真实生产D00-D05贯通取证报告_20261209_V1.0.md`；证据层 `LIVE_PRODUCTION_VERIFIED`，不构成 Owner 签收或 40 项 Mapping 最终验收。
- **跨Owner/匿名负向证明（2026-12-09 生产实测，状态由 NOT_VERIFIED 转为 VERIFIED）：** 匿名读任务生产状态 `401 login_required`；第二真实测试账户 `stc06.peer@mohen.test`（member）项目列表 `{"ok":true,"projects":[]}`、读他人任务生产状态 `403 forbidden`、派发他人任务生产 `403 forbidden`。生产库 RLS 未启用仍是独立专业 HOLD，不因本项被视为已解决。
- **施工依据：** 唯一PLAN V1.75；唯一B3 V1.17；M5→PDW初始接续报告V1.0仅作为12月8日历史基线；当前能力矩阵和断点以本轮审计报告V1.0为准。
- **Owner生产路线裁决：** `MAB-LIVE-FIRST-PROD-ACCEPT-01`生效；不新建LIVE_TEST云端环境，以现有Supabase生产库＋Vercel生产部署作为Owner真实体验入口。仅使用专用真实测试账户；体验期只新增专用测试Project/作品及其测试数据，不修改既有真实业务记录。生产RLS/GRANT整改仍为并行独立安全任务，未因本裁决自动授权。
- **当前能力事实：** M5 Project/Research/Asset/DirectorPlan/WorkRevision/Runner/Publish/WATCH真实能力仍在；Personal G1—G3已落生产，Live UI已接入6个真实读取API；Studio Web已有来源选择/获取/生产执行/Gate入口。不得再使用“Personal Live未接线”或“Web无D00—D05入口”的旧结论。
- **上一工程断点（2026-12-09 `MAB-STC06-PROD-EXECUTOR-01`，已由上方六阶段贯通取代，保留为历史）：** 生产云执行器已真实接通并从 HOLD 推进到「研究→候选→原件」全 PASS：`MOHEN_PRODUCER_DATABASE_URL`／`MOHEN_PRIVATE_WORKER_DATABASE_URL`（pooler 低权登录，只读核验身份约束全部满足）、`MOHEN_CLOUD_EXECUTOR_URL`／`_CREDENTIAL` 已写入 production；`MOHEN_G5_CONTEXTS.agent.scope` 去掉钉死的 `project_id`（原值使其他 Project 的研究被 `retrieve-formal.ts` L35—L37 硬拒；改后仍逐项目核对 G5 作用域，不扩大读取）。证据 `tasks/results/MAB/STC06_ACCEPTANCE_JOURNEY_EVIDENCE_20261209T04354.json`：30 PASS／3 NOT_VERIFIED／1 FAIL／1 HOLD，研究 `leads=14 done`、选中 `Wan'anqiao.jpg`、原件获取 PASS。**决定性剩余阻断已不是配置：** D00 阶段令牌由独立部署 `https://mohen-d00-authority.vercel.app` 签发，该部署不在本方可访问的 Vercel 团队内；`/api/readiness` 返回 `gateReader: identity_rejected`，`/api/token` 对本轮真实运行返回 `403 D00_EXECUTION_AUTHORITY_DENIED`（授权器只对唯一预置批准绑定签发），故运行 `2d390dc6` 以 `CLOUD_EXECUTOR_PROCESS_FAILED / EXECUTION_DYNAMIC_TOKEN_REJECTED:403` 真实 HOLD。执行方不自签执行授权、不自建替代授权服务、不代签 G5。
- **当前CI断点：** `ci` 在 `f735da79`/`319b3cec` SUCCESS；`MAB isolated PostgreSQL 17 verification` 在 `319b3cec` **SUCCESS**（Personal G2 迁移的角色守卫修复生效，根因是 `grant … to mohen_app` 在全新隔离库因该维护角色不存在而整链中断）。`MAB M1 isolated authenticated HTTP acceptance` 仍红且属 PLAN V1.76 已注明的历史长期红灯、不属本批：本轮把它定位为“HTTP 链 `psql -f` 未加 `ON_ERROR_STOP` → 个别迁移静默失败 → 隔离库缺 `control.qualification_current` 等对象 → 读取接口 500 → 7 条 e2e 假红”，未改该链。同时已把 `supabase/migrations/**` 纳入两条隔离链触发输入（`319b3cec`），迁移变更不再绕过隔离验收。
- **当前备份断点（2026-12-09，含 Owner 裁决）：** Owner 裁决「原件保留本地、不购买云端存储」，故不补传、不清空云端 3 个对象。托管备份实际为 `backups: []`、`pitr_enabled=false`、`walg_enabled=true` → **`NO_MANAGED_RESTORE_POINT`**（无任何可用托管还原点）。已实现并跑通唯一备份方案 `scripts/local-backup.mjs`（`pnpm backup:local`）：一次快照 = 生产库只读 `pg_dump`（13 Schema，1,485,573 字节，SHA256 `1cfdd736…`）＋ 原件目录（工位 `D:\MoHen\data\private_originals` 与云端已缓存对象，按 key 去重）**84 个 / 33,742,271 字节**，`manifest.json` 记逐文件 sha256 并按份数清理旧快照。覆盖率：`STORED_VERIFIED` 86 条中 **84 条逐字节一致、0 条不一致、2 条本机与云端都没有（字节已不可恢复）**。仍成立缺口：①2 条丢失行的登记状态未改（生产写入待授权；读到即 `ORIGINAL_NOT_FOUND` 失败关闭）；②快照默认与原件同盘，不能防盘损，需把 `--out` 指向移动硬盘；③Vercel 生产环境读不到工位本地原件，这 84 份只能在本机工具链被 D01 读取。证据 `tasks/results/MAB/STC06_BACKUP_AND_STORAGE_EVIDENCE_20261209.json`。
- **当前生产安全状态：** Supabase Advisor报告11张业务表RLS未启用、20个mutable search_path告警。只读权限核验未发现这些非public Schema对anon/authenticated开放USAGE或直接SELECT/INSERT；告警仍须保留为独立生产安全任务，不得擅自批量启用RLS。
- **当前工作面接续（2026-12-09 实测更正）：** 已真实成立——登录与角色回读、匿名 401 基线、伪造 Owner 403／伪造 Revision 409、EXP 只读（`/api/explore/search`、`/api/explore/spatial`，当前 `degraded=true`、命中 0）、Admin 三队列真实 200、Personal 收藏／专题集／札记／标签真实持久化与读回、Studio Project 与研究任务落库并诚实 HOLD、WATCH 与 Personal 的 typed ref 绑定（`work_revision` 为唯一已登记类型）。仍 HOLD/NOT_VERIFIED：WATCH 详情／节目单／相关（0 件可消费）、Studio 研究执行与来源获取、MoHen 即时问答、API-081 播放进度（W-02/W-03）、PersonalDataGrant（三项语义未签认）、HOME 空态（需 G5 合格逐卡 typed ref）、全局 MoHen Host 真实事件。
- **当前载体断点（2026-12-09 更正）：** C02 影像PDF 在 L0 落地层**已成立**（`tools/land-shl-original.mjs` 按发布方单页 PDF 的 `/Filter /DCTDecode` 流按 `/Length` 字节直通取出 JPEG，`reencoded=false`）；本轮把抽取器抽到 `tools/lib/shl-page-pdf.mjs` 并加三条拒绝条件（间接`/Length`、缺`FFD9`、整册容器候选>16），新增测试7/7 PASS，真实101个本地PDF抽检96成功/5如实拒绝。仍不支持且属设计级扩展：整册多页PDF作为单一原件、C01+C02混合PDF（父子与位置变换）、Web采集入口PDF获取。
- **下一步：** ①回读 `319b3cec` 上两条隔离链 CI 结论；②把本次 `world_projection` 走到 publish/WATCH 正向链路（需另行确认生产发布动作）；③执行 R-01—R-13 逐项回归；④补完整备份与可验证还原演练（当前 PARTIAL）；⑤Owner 在生产域名 `mohen-agent-2-0.vercel.app` 上用测试账户走一遍并签收；⑥三项 Personal 产品语义仍需 Owner 签认；⑦R-01 Host Runtime 提供 task-bound ledger 前，`/api/mohen/ask` 保持 HOLD；⑧生产 RLS/GRANT 整改为独立专业任务。
- **本轮边界：** 代码与文档按 Owner 授权推进；生产侧只改 Vercel production 环境变量（含执行方自己先前新增的键）与一次部署 `mohen-agent-2-0-kug2ywf31-napoles1.vercel.app`；未改生产DB/Schema/Migration/RLS/GRANT/Storage权限/Runtime/Provider；未自签执行授权或 G5；未触碰既有真实业务记录。

## 1. 当前授权与状态

> **2026-12-08 Owner正式裁决：MAB-LIVE-FIRST-01与MAB-LIVE-FIRST-PROD-ACCEPT-01。** 本项目不建设Demo产品；以现有生产库＋Vercel部署作为Owner真实体验入口，不再以新建LIVE_TEST云端环境作为STC-06前置。真实测试账户、既有业务数据保护、当前Schema备份/恢复证据和跨Owner/匿名隔离证明仍须按PLAN V1.75核验。所有历史Demo/UI PASS和旧STC06_START_CONDITION_MET仅作历史证据。

- 阶段B V1.1已于2026-12-04由Owner正式签署；V1.2是同一总报告的签署后补充版本，不撤销V1.1签署。
- Owner于2026-12-05授权本专项：PDW-00—06最终签收成果作为本专项产品体验验收依据，PDW-06 R4作为屏幕级布局/视觉/交互基线；技术合同完整性、架构一致性和工程可实现性由执行方负责。
- Owner于2026-12-05另正式下达Stage C新范围授权（MAB-STAGE-C-AUTH-02）：基于B3 V1.5与PLAN V1.55重新启动阶段C，先执行STC-00，通过后按PLAN推进STC-01—06；所有提交必须推送main。后续B3 V1.6/PLAN V1.56、B3 V1.7/V1.8/V1.9及PLAN V1.57/V1.58/V1.60仅为HOME/EXP/Studio/Admin施工图依据补全和指针同步，不扩大授权。Live生产权限、数据库修改、Vercel部署、付费服务调用不自动获批，逐项按授权条件执行。
- Owner于2026-12-06明确要求简化协作（`MAB-OWNER-SIMPLIFY-01`）：常规施工动作——改代码、跑测试、创建/更新预览部署并读回、推送main、更新状态文档——按本轮已下的范围授权直接做完，不再逐项请示授权；只有①切生产别名/对外公开发布、②生产DB/Schema/RLS/GRANT/Storage变更、③真实Agent Runtime接线、④费用支出，须事前单独确认。
- Owner于2026-12-06完成STC-01/STC-02体验签收并作出准出裁决（`MAB-STC-01-02-GATE-PASS-01`）：在部署`https://mohen-agent-2-0-kak9ly5u6-napoles1.vercel.app`（源`42fa39d1`）上以登录态体验后明确「前端 home、exp 及底座，我认可了」，并要求执行方检查背后技术支撑后正式判断STC-01、STC-02通过。执行方据此完成技术核验并出具判定：STC-01 `PASS_WITH_LIVE_HOLDS`（报告§16）、STC-02 `PASS_WITH_LIVE_HOLDS`（报告§14）。同次Owner裁决桌面主导航维持现状（首页/探索/创作/观看四项，管理员登录后出现「管理」标签），**不新增「我的」**；该裁决与B3 §11.2「Admin仅对获授权身份显示」一致，无需改施工图。本裁决不解除任何Live专业HOLD，不构成STC-03启动授权。
- Owner于2026-12-06正式授权启动STC-03（Studio/Admin）（`MAB-STC-03-AUTH-01`）：`MAB-STC-03-OWNER-SEQUENCE-GATE-01` 冻结门的启动条件已满足（STC-01/STC-02 均 `PASS_WITH_LIVE_HOLDS` 且 Owner 已完成真实浏览器签收）。授权范围为 B3 V1.13 §11.5.1—§11.5.10、§11.6.1—§11.6.12 与 PLAN §7.2 STC-03，主责 Mapping S-01—S-04、A-01—A-04、M5-01、M5-03。不解除 Live Runtime/DB/RLS/GRANT/Storage 与 H-12/H-13/H-18 专业 HOLD，不授权 STC-04/STC-05。
- Owner于2026-12-06正式授权启动STC-04（Personal Space）（`MAB-STC-04-AUTH-01`）：范围 PLAN §7.2 STC-04 与 B3 §11.7.1，主责 Mapping P-01/P-02/P-03/W-05，与 STC-03、STC-05 并行施工。仅授权 Demo/UI 与既有只读 Live 能力；P-02 Principal/Account、identity/personal Schema、RLS/GRANT、Personal API、Grant 到期/撤销/审计及 Live 个人数据继续 HOLD；不授权 STC-05 代码施工（STC-05 仍 NOT_STARTED、须另行批次授权）；C-05 归 STC-05 不提前施工。实际 main 写入仍受 `TASK_EXECUTION_PROTOCOL` §5.1 单 main 纪律约束（不同窗口并发写 main 须先受控交接）。
- Owner于2026-12-06正式授权启动STC-05（WATCH）（`MAB-STC-05-AUTH-01`）：范围 PLAN §7.2 STC-05 与 B3 §11.8.1—§11.8.8、§11.9.1—§11.9.2，主责 Mapping W-01—W-04、C-02—C-05，与 STC-03、STC-04 并行施工。仅授权 Demo/UI 与既有只读 Live 能力；W-02/W-03（API-081 进度 + watch_sessions Schema/RLS/GRANT）、W-04 真实 Storage 撤权、C-02—C-05 跨面连接与 H-03—H-05/H-12/H-13/H-18 继续 HOLD/依赖；W-05 个人行为服务主体归 STC-04，STC-05 仅负责 WATCH 端 Adapter/C-05 调用与验证。实际 main 写入仍受 `TASK_EXECUTION_PROTOCOL` §5.1 单 main 纪律约束（不同窗口并发写 main 须先受控交接）。
- Owner于2026-12-05正式授权STC-02建设批次（MAB-STC-02-AUTH-01）：按PLAN V1.57 §7.2与B3 V1.7 §11.3.1—§11.4.13执行HOME/EXP自身能力及C-01，完成后推送main并部署供Owner审核。本批仅授权Demo/UI与既有只读Live能力；生产DB/Schema/RLS/GRANT、Storage、付费模型、真实Agent Runtime接线（P1-02/E-04）、H-13/H-18证据门不随本批自动获批。
- Owner于2026-12-06正式授权MAB-STC-01-DESIGN-AUDIT-01：按PDW-00—PDW-06最终签收成果及PDW-06 R4屏幕级基线，对当前main/B3 V1.11开展只读独立符合性审查。审查总判定FAIL；不授权整改、STC-02重启、STC-03施工、Live Runtime、数据库/权限、Vercel配置或部署。
- 本专项授权（MAB-PDW-RETRANSLATION-01）仅覆盖阶段B文档修订、B3施工图补全、PLAN/STC修订、技术完整性审查和本地开发平台交接；不授权生产代码、数据库、Schema/Migration、RLS/GRANT、Storage、Vercel配置、部署或Stage C施工。
- 阶段C旧授权范围内STC-00—STC-06已执行；旧代码基线0dfc0924已推送、CI build success并部署生产；Owner真实体验签收仍待完成。旧批次PASS只对B3 V1.4当时授权范围有效，不等于PDW完整体验通过。
- B3 V1.13及PLAN V1.64为当前STC-00—STC-06任务合同与施工依据；STC-00/01执行时所依据的V1.5/V1.55保留为历史输入。STC-00重新准入于2026-12-05判定PASS（STC-00_PASS_WITH_LIVE_HOLDS）；STC-01于2026-12-05的原工程批次结论为PASS（STC-01_PASS_WITH_LIVE_HOLDS），适用输入为B3 V1.5/PLAN V1.55；该历史结论不等于当前B3 V1.13范围的PDW/R4设计基线通过。2026-12-06独立审查判定FAIL，详见本报告；同日的第二批整改复验仅为代码级与本地浏览器级证据。40项基线25 PARTIAL/12 FAIL/3 HOLD/0 PASS，D-01—D-06与E-01—E-08按STC-00报告登记。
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
| Stage C新范围 | REAUTHORIZED（MAB-STAGE-C-AUTH-02） | Owner 2026-12-05正式指令；当前施工依据为B3 V1.13+PLAN V1.65。**STC-00/STC-01/STC-02均为PASS_WITH_LIVE_HOLDS**：STC-01见其报告§16、STC-02见其报告§14（2026-12-06 `MAB-STC-01-02-GATE-PASS-01`）；两份报告V1.0 FAIL总判定保留为历史基线、不撤销。Owner已于2026-12-06在部署`42fa39d1`上完成真实浏览器体验并签收HOME/EXP/底座。执行方脚本化部署浏览器矩阵、物理真机、真实屏幕阅读器仍NOT_RUN。STC-03冻结门的成熟条件已满足但**未启动**（待Owner明确批次启动指令）；STC-04/STC-05施工图PASS_WITH_HOLDS、代码NOT_STARTED |
| STC-00重新准入 | PASS（STC-00_PASS_WITH_LIVE_HOLDS） | 四项准出条件满足；40项基线冻结25/12/3/0；D-01—D-06待Owner决策、E-01—E-08继续HOLD；允许进入STC-01 |
| STC-01全局底座（历史工程批次） | PASS_WITH_LIVE_HOLDS（仅原B3 V1.5/PLAN V1.55范围） | 历史工程批次结论保留；不等于当前PDW/R4设计基线符合性通过。当前独立审查FAIL，见下一行 |
| STC-01全局底座设计基线独立审查 | FAIL（总判定不撤销） | 报告V1.0；Header、Footer、Host及Studio协作存在明确偏差；D-01/D-02/D-03已由Owner裁决并完成第二批整改，但FAIL总判定只由后续独立复验结论处理，本批实测仅为`LOCAL_BROWSER_VERIFIED` |
| STC-01第二批定点整改与真实浏览器复验 | RECTIFY_BATCH2_DONE / LOCAL_BROWSER_VERIFIED | MAB-STC-01-RECTIFY-01；E-01—E-08按D-01/D-02/D-03落地；本地隔离实例六工作面×两视口实测与E2E 16/16通过；部署读回、正式验收地址、屏幕阅读器/真机与Owner签收NOT_RUN |
| STC-01收口复验（本批） | REVERIFIED_LOCAL / FAIL判定未撤销 | MAB-STC-02-EXECUTE-01；E-01—E-08在`7675c9c3`复核仍成立，`stc01-global-shell`21项本机Chromium通过；另修复HYD-01水合与MOB-01窄屏重叠；部署矩阵/真机/读屏/Owner签收NOT_RUN；报告§15为追加复验记录，不改写§0判定 |
| Demo/UI施工包 | STC-01历史工程批次已准出；当前设计基线审查FAIL | B3 V1.13 §11—§16、PLAN V1.65 §7.2；第二批定点整改已完成（`LOCAL_BROWSER_VERIFIED`），后续独立复验仍须另行安排 |
| HOME施工图定点补全 | DOCS_COMPLETE / INDEPENDENT_REVIEW_PASS | B3 V1.12 §11.3.1—§11.3.7；未修改生产代码/API/DB/权限/部署 |
| EXP施工图定点补全 | DOCS_COMPLETE / INDEPENDENT_REVIEW_PASS | B3 V1.12 §11.4.1—§11.4.13；PLAN V1.63；未修改生产代码/API/Schema/RLS/Runtime/部署 |
| Studio施工图定点补全 | DOCS_COMPLETE / INDEPENDENT_REVIEW_PASS | B3 V1.12 §11.5.1—§11.5.10；STC-03生产代码NOT_STARTED |
| Admin施工图定点补全 | DOCS_COMPLETE / INDEPENDENT_REVIEW_PASS | B3 V1.12 §11.6.1—§11.6.12；STC-03生产代码NOT_STARTED |
| Personal Space施工图定点补全 | DOCS_COMPLETE / INDEPENDENT_REVIEW_PASS / PASS_WITH_HOLDS | B3 V1.12 §11.7.1；Demo/UI达到直接施工深度；P-02/H-09/H-10/H-14/H-15及Live个人数据仍HOLD；STC-04代码NOT_STARTED且本轮不授权开工 |
| STC-04 Personal Space | IN_PROGRESS（`MAB-STC-04-AUTH-01` 已授权；首轮 `MAB-STC-04-EXECUTE-01` Demo/UI 施工完成；`MAB-STC-03-04-05-FILL-01` 完成 personalState 回迁） | R4 五区 Demo/UI 已落地（Demo/Live 分流、DemoActor 身份、兴趣候选确认/Resume/Journey/收藏/札记/Grant 撤回 Demo 交互）；personalState 已从独立键 `mohen:demo-personal:v1` 回迁到统一 `DemoSessionV1.personalState`（复用 `mohen:demo-session:v1`）；证据层 `LOCAL_BROWSER_VERIFIED`＋`PRODUCTION_BUILD_VERIFIED`＋单测（stc04 E2E 6/6）；Live 个人数据（P-02/Schema/RLS/GRANT/API/Grant）继续 HOLD；C-05 归 STC-05 |
| B3 V1.10 | HISTORICAL_BLUEPRINT_VERSION | 已由B3 V1.11继承；保留WATCH施工图首次补充及版本元数据 |
| B3 V1.11 | HISTORICAL_BLUEPRINT_VERSION | 已由B3 V1.12继承；保留WATCH施工图当前代码行号、发布/修订生命周期与Vercel发布HOLD记录 |
| B3 V1.12 | HISTORICAL_BLUEPRINT_VERSION | 已由B3 V1.13继承；V1.12曾于§9与§3.1回填G-01/G-03/G-04/G-06当前工程事实与证据，并在§11.2新增2026-12-06屏幕级参数表与Token消费映射 |
| B3 V1.13 | STC02_HOME_EXP_ENGINEERING_FACT_BACKFILL / STC05_LIVE_HOLDS_UNCHANGED | §11.3.5与§11.4追加本批工程事实回填（HOME漫游/无缝循环、C-01交入参数、EXP单一manifest与`ORIGIN_UNBOUND`、append-only Trail、`ExploreSurface`、`EXP_DEMO_FIXTURE_VERSION`、≤767px集成参数）；不改变40项Mapping/责任/授权门 |
| STC-02 HOME/EXP | RECTIFIED / LOCAL_BROWSER_VERIFIED / INDEPENDENT_AUDIT_FAIL_UNREVOKED / OWNER_UX_SIGNOFF_PENDING | 独立验收报告V1.0判定FAIL（4项P1、3项P2）为历史基线不撤销；报告已追加§12整改复验（内容版本V1.1）：P1—P2逐项整改与本地真实Chromium证据齐备，另修复HYD-01/MOB-01/CFG-01；包含整改代码提交`7675c9c3`；部署浏览器矩阵、正式验收地址、真机/读屏与Owner签收NOT_RUN |
| STC-05 WATCH | IN_PROGRESS（`MAB-STC-05-AUTH-01` 已授权启动；首轮 `MAB-STC-05-EXECUTE-01` W-01 Demo/UI 完成；`MAB-STC-03-04-05-FILL-01` 完成 C-05 Demo 接线） | B3 §11.8.1—§11.8.8、§11.9.1—§11.9.2；W-01 策展世界 Demo/UI＋既有只读 Live 已落地（首次进入＝策展作品世界；Demo 走 DemoSession 夹具零 `/api/**`）；C-05（WATCH↔Personal）Demo 已接线（收藏/札记/继续体验→STC-04 personalDemoRepository，只写统一 DemoSession、零 `/api/**`）；W-02/W-03 Live进度Schema/RLS/GRANT HOLD；W-04云端Storage撤权未验证；C-02依赖STC-02 HOME（Demo 精确 handoff 待补）；C-03依赖STC-02 EXP/H-13；C-04依赖STC-03发布链；C-06 Host底座归STC-01；STC-06负责最终集成 |
| STC-03 Studio/Admin | IN_PROGRESS（`MAB-STC-03-AUTH-01` 已授权启动；首轮 `MAB-STC-03-EXECUTE-01`＋第二轮 `MAB-STC-03-EXECUTE-01-R2` 代码已落地） | 施工图 V1.13 §11.5.1—§11.6.12 已补全并独立技术审查；首轮完成 Studio 三栏主体→R4 单一中心舞台＋五阶段旅程＋项目资料抽屉（S01/S07/S09）、Admin 四队列真实来源/进入条件/动作边界＋任务详情/决策面板/审计时间线（A01/A02/A10）；第二轮完成 S-10/A-11 版本化 Demo Fixture 与零 API 分流（`demo:` 命名空间、`dataMode=DEMO`、零 `/api/**`、只写 DemoSession、Live 空队列诚实、修复 Demo 方案 ID URL 编码）。证据层 `LOCAL_BROWSER_VERIFIED`＋`PRODUCTION_BUILD_VERIFIED`＋`DEPLOY_READBACK_VERIFIED`（内容级）：STC-03 14/14、STC-01/02 回归 40/40；CI `build` 全绿；Preview `https://mohen-agent-2-0-iomdxzm7f-napoles1.vercel.app` READY 并读回。部署浏览器矩阵/真机/读屏 NOT_RUN；未取得 Demo/Live 全旅程验收与 Owner 体验签收；`MAB-STC-03-04-05-FILL-01` 补齐 S-02（U2 拒绝返回持久化）＋A-02（统一 GovernanceTask/primary_queue/迁移事件 Demo 投影）；`MAB-STC-03-FILL-02`（提交 `cb65afca`）补齐 S-04（版本历史/diff/restore）＋A-05（AssetReviewDecision/Archive/ImpactAssessment）＋A-07（CheckRun/QualityReport）＋A-08（跨域 AuditEvent 索引）Demo 投影；A-06（Membership/Grant/Invite）继续 Live HOLD 不施工。`MAB-STC-06-PRECHECK-01`（提交 `937349ea`）修复 stc06 3 项陈旧测试、全量 STC E2E 76/76、已推送 main、已部署 Preview `https://mohen-agent-2-0-eakmbv3et-napoles1.vercel.app`（`dpl_68kzgNu987tQAKeUV6ib24cxAieA`）；STC-06 启动条件预检 `READY_FOR_STC06`（Demo/工程质量；Live 生产接线继续后续独立授权批次） |
| Live服务施工 | CONDITIONAL_HOLD | RLS/GRANT、Personal Schema、WATCH进度Schema、Host Runtime等门未关闭 |
| Stage C全面重新启动 | IN_PROGRESS（STC-00历史准入PASS；STC-01原工程批次PASS但当前设计基线独立审查FAIL；STC-02整改已完成（`LOCAL_BROWSER_VERIFIED`）、独立验收FAIL未撤销、Owner签收未完成；STC-03继续暂缓；STC-04/STC-05施工图PASS_WITH_HOLDS、代码NOT_STARTED） | 本次审查不改变批次顺序或授权门；生产代码/DB/权限/Storage/Vercel/部署/付费模型不随本授权自动获批 |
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
2. tasks/implementation/MAB/PLAN.md V1.64。
3. tasks/implementation/MAB/AUTHORITY_INDEX.md，尤其MAB-STC-03-AUTH-01、MAB-STC-03-EXECUTE-01、MAB-STC-02-EXECUTE-01、MAB-STC-03-OWNER-SEQUENCE-GATE-01、MAB-STC-01-02-GATE-PASS-01、MAB-STC-01-RECTIFY-01、MAB-STC-01-DESIGN-RULING-01、MAB-STC-01-DESIGN-AUDIT-01、MAB-PDW-RETRANSLATION-01、MAB-STC-02-UX-AUDIT-01、MAB-B3-V110-01、MAB-STC-V21-01、MAB-STC-03-BLUEPRINT-01、MAB-STC-05-BLUEPRINT-01、MAB-EXP-BLUEPRINT-01、MAB-PROD-DB-AUDIT-01。
4. 本文件CURRENT.md。
5. tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md。
6. B3 V1.13 §11—§16。
7. 阶段B总报告V1.2 §14。
8. PDW-00—06最终签收成果及PDW-06 R4；MHKA-00—05和现行专业合同。

## 5. 当前断点与下一步

STC-01收口＋STC-02自身能力＋C-01连续自主施工完成并停止（2026-12-06，`MAB-STC-02-EXECUTE-01`，Owner授权连续自主施工；起始HEAD `551150b7`，代码/测试提交`7675c9c3`，文档提交`4c16a8de`）：STC-02报告§8的4项P1（C-01对象身份、EXP对象驱动主视觉、回退/分支语义、返回锚点）与3项P2（无缝循环、建议—确认闭环、旅程断言）已按§10顺序整改；另修复HYD-01（演示模式刷新水合不匹配）、MOB-01（≤767px视角dock与漫游控件被固定主导航覆盖）、CFG-01（未绑定来源策展主题的诚实HOLD）。STC-01的E-01—E-08在`7675c9c3`复核仍成立。证据层为`LOCAL_BROWSER_VERIFIED`＋`PRODUCTION_BUILD_VERIFIED`＋CI（`build` run 47622133281 SUCCESS）；`pnpm test:unit` 993过/2败（均为`mab-m5-formal-chain-wiring`本地隔离库数据依赖，长期登记、非本批回归）。两份报告分别追加§12/§15复验记录，`MAB-STC-01-DESIGN-AUDIT-01`与STC-02报告V1.0的FAIL总判定不撤销。

STC-01第二批定点整改与第三批真实浏览器复验完成（2026-12-06，`MAB-STC-01-RECTIFY-01`，起始HEAD `5bfdcc40`）：E-01—E-08按Owner裁决D-01/D-02/D-03落地（Header浅纸56/54/50与teal-700品牌、30/28/0单行Footer＋真实公开链接与新增`/about`、Mark/Dock/面板参数、Live用户可见离线表达并保留未发送输入、Studio单一委托回执调用全局Host、member不再显示“访客”、Admin来源健康移入工具区）。证据为本地隔离实例（`http://127.0.0.1:3000`，Next 15.5.28 dev）真实Chromium六工作面×1440×900/390×844实测：Header 56/50、Footer 30/0、Mark right25/bottom42与right14/bottom80、Dock top56宽400且主区1440→1040、浮动面板410宽、移动面板362宽、横向溢出0、无console error、Live面板无RUNNING/COMPLETED；`tests/e2e/stc01-global-shell.spec.ts`16/16通过。该证据层为`LOCAL_BROWSER_VERIFIED`，不等于部署验证或Owner体验签收；`MAB-STC-01-DESIGN-AUDIT-01`FAIL总判定不撤销。Live段（E-04/P1-02）继续HOLD。

- **STC-01本批正式唯一验收地址（2026-12-06 Owner授权指定）：** `https://mohen-agent-2-0-boiiomknd-napoles1.vercel.app`；部署ID `dpl_EyFG27fQDxcXUGqFPMUaYgGEdv2m`；target=preview、status=READY；创建时间2026-12-06 13:08:16 UTC+8；部署来源为本地干净工作树、HEAD `8a53e0751c17f2ab41aa7475eedf6def946bb9d1`（含第二批整改与页尾AA对比度修复）；未promote、未改生产别名。**部署已开启Vercel Authentication保护**，匿名访问302，Owner需以Vercel登录态打开；部署地址上的浏览器渲染矩阵因此由Owner侧执行或另行授权旁路。
- **已被取代的同批部署：** `https://mohen-agent-2-0-65b37ngn8-napoles1.vercel.app`（`dpl_B7D4f79RYzfMVYaFw3eqNgRkvgsc`，源`cd14bd50`）。保留为过程证据；因随后落地页尾对比度AA修复而落后于HEAD，**不再作为验收地址**。
- **部署读回（2026-12-06）：** 两个部署均READY；验收地址路由读回`/`、`/explore`、`/watch`、`/admin`、`/about`为200，`/studio`、`/personal`为307（登录门，符合预期）；部署CSS与HTML含本批标记（品牌副标“历史文化 · 当下发现”、SVG工具图标+标签、单行页尾与`/about#about|#help|#rights|#privacy`四项真实链接、五项移动底栏、`.mohen-host__seal`、`--mo-teal-700:#2C665E`、`.mo-global-footer{height:30px}`、`.mo-global-footer__nav a{color:var(--mo-ink-700)}`、`min(410px)`、`width:400px`、`calc(80px + env(safe-area-inset-bottom))`）。属内容级部署证据，不等于浏览器渲染级部署验证。
- **辅助技术/响应式核验（本地生产构建`next start`，与部署同源）：** 地标与可访问名称齐全（4个nav均带aria-label、1个main、1个footer、Mark有aria-label与aria-expanded、装饰图标aria-hidden）；对比度品牌6.54、导航6.5、激活态5.57、页尾6.17均达AA（页尾原为3.84，本批已修）；22/21次Tab焦点0处不可见；区序桌面header→main→footer、移动header→main→底栏→Host；搜索面板Escape关闭并回焦PASS；文字放大200%无横向溢出PASS；`prefers-reduced-motion: reduce`下动效时长≈0。**物理真机与真实屏幕阅读器仍NOT_RUN**。
- **既有缺陷HYD-01（本批已修复）：** `/`在`prefers-reduced-motion: reduce`下曾稳定触发React水合错误#418（3/3复现）。根因是`apps/web/app/components/HomeDiscoveryStage.tsx`的`useState`初始化直接读`window.matchMedia`，服务端取`true`、客户端取`false`，导致“暂停漫游/继续漫游”文案不一致。`MAB-STC-02-EXECUTE-01`改为挂载后门控表达（`mounted`），修后本机Chromium在`reduce`与`no-preference`下均为0条console error/pageerror，并由`tests/e2e/stc02-c01-home-exp-journey.spec.ts`覆盖。
- **当前验收结论：** STC-02独立产品体验验收报告V1.0判定FAIL（4项P1、3项P2）为历史基线且**不撤销**；报告已追加§12整改复验（内容版本V1.1），4项P1、3项P2均已在`7675c9c3`整改并取得本地真实Chromium证据。本批E2E为真实浏览器运行（不是CI规格解析）；部署地址上的浏览器渲染矩阵、物理真机、真实屏幕阅读器与Owner体验签收仍NOT_RUN/NOT_DONE，不得表述为DEPLOY_PASS或OWNER_UX_SIGNOFF。
- **本轮验收预览（2026-12-06，含本批代码、HOME空态与 EXP 单舞台对齐）：** https://mohen-agent-2-0-kak9ly5u6-napoles1.vercel.app 。Preview/READY，源为main HEAD `42fa39d1`，含整改代码`7675c9c3`、`MAB-STC-02-R4-LIVE-EMPTY-01`与`MAB-STC-02-EXP-R4-STAGE-01`；读回`/explore`服务端骨架为`explore r4-exp`，CSS产物`/_next/static/css/dfe5b3e5474ba375.css`含`r4-exp-caption`、`r4-exp-demo-stage`；未promote、生产别名仍为`936aa28c`基线。**该部署保护已开启（Vercel Authentication），Owner需以Vercel登录态打开；执行方以`vercel curl`旁路读回。**
- **已被取代的旧查看地址：** https://mohen-agent-2-0-b8se95oku-napoles1.vercel.app（`dpl_3k6BiFN1XBtiyiSBLHXGskrWurqp`，构建`fb2f7a69`，不含`7675c9c3`）。保留为过程证据，不再作为查看或验收地址。
- **HOME/EXP Live 空态 R4 对齐（`MAB-STC-02-R4-LIVE-EMPTY-01`，2026-12-06）：** 依据Owner“不看演示、只看真实空数据、布局须与R4基线一致、无数据处如实说明”的指令整改：HOME 头部改为 R4 逐视角身份（`micro/title/intro/meta/mark` 取自 PDW-06 R4 `groups`，漫游全部=「一整个世界 · 等你发现」「让历史文化，流动起来。」「在不同年代、地域与生活之间，遇见意想不到的历史。」「时间、地点、人物与器物，在这里彼此相遇。」`∞`；切换视角时主标题、小标、说明与右上身份字符同步变化），不再显示 `00/01…` 序号；空态由约 270px 大白卡片改为单行虚线细提示条（保留「不会用设计样例或未验证内容充数」原话）；漫游开关由圆形改为 R4 胶囊（文字不折行）；外壳高度按 header 56 + 页脚 30 计算（`.mo-shell-main`/`.mo-home`/`.r4-curated`），页脚回到首屏底部。EXP 结构本已与 R4 一致（`依据与原件`、`起点：自由探索`、`返回来处`），本批未改其结构；该项判断随后经Owner指出“exp页面还不太一致”，由`MAB-STC-02-EXP-R4-STAGE-01`推翻并整改（见下条）。证据：本机 Chromium 1440×900 / 1080×528 / 390×844 / 320×640 无横向溢出、无控件重叠，`stc01-global-shell`16 项与 `stc02-home-discovery`+`stc02-c01-home-exp-journey`12 项通过，生产构建 PASS。
- **EXP 沉浸式单舞台 R4 对齐（`MAB-STC-02-EXP-R4-STAGE-01`，2026-12-06，提交`42fa39d1`）：** 依据Owner「exp页面还不太一致，请检查修正」与「只看真实空数据状态、无数据处如实说明」的要求，按 PDW-06 R4 `#expWorkspace` 重写 EXP 版式：外层只保留一个全幅视觉舞台（`r4-exp-stage` + 装饰性`r4-exp-art`，不表达地理/距离），右上三枚胶囊工具（`≡ 探索路径`、`↗ 依据与原件`、`返回来处`），左下说明卡（`r4-exp-caption`：kicker + h1 + 诚实说明 + `r4-exp-state` + 路径控件），叙述与证据改为按需浮层；旧 `r4-exp-topline`/`r4-exp-workarea`/`r4-exp-stage-head|content|foot` 白卡分栏结构移除。LIVE 空态移入舞台（`r4-exp-empty`：「知识库暂无已发布成果」「没有绑定真实来源、修订与公开展示资格的内容」），不再用样例充数；对象态把来源锚点与「演示模式 · 模拟夹具」说明移入说明卡。修正两项版式缺陷：①说明卡绝对定位曾压住舞台视角按钮并拦截点击（`stc02-c01-home-exp-journey` 实测 `element intercepts pointer events`），改为舞台左右分栏预留说明卡栏位；②≤767px 说明卡原浮层压住文字并被底部主导航遮挡，改为流内沉底并按 D-03 让出墨痕 Mark 区域（`margin-bottom: 88px + safe-area`）。验证：`pnpm --filter @mohen/web typecheck` PASS、生产构建 PASS、`stc01-global-shell`+`stc02-*` 共35项 E2E 全过、本机 Chromium 1440×900 与 390×844 的 LIVE/DEMO 截图与几何量测（无横向溢出、说明卡与视角按钮无重叠、console error 0）、CI `ci` SUCCESS（run 47649914769）。部署浏览器矩阵、物理真机、真实屏幕阅读器与Owner体验签收仍NOT_RUN。
- **下一步（唯一当前断点）：** ①`MAB-STC-03-AUTH-01` 已授权，首轮 `MAB-STC-03-EXECUTE-01` 代码落地并停止；**下一动作是完成本批部署读回与 Owner 体验**（如需）：本地生产构建承载的 `stc03-*` 11/11 与 `stc01-*`＋`stc02-*` 39/39 已 PASS，可据此进入 STC-03 剩余内部批次；部署地址浏览器矩阵、物理真机与真实屏幕阅读器仍须另行授权/安排；②STC-03 剩余内部批次（`MAB-STC-03-04-05-FILL-01` 已补 S-02 U2 拒绝返回持久化；仍剩 S-04 历史正文读取/diff/restore、A-02 统一 GovernanceTask/primary_queue/迁移事件投影、A-05 AssetReviewDecision、A-06 Membership/Grant/Invite、A-07 CheckRun/QualityReport、A-08 AuditEvent 索引）尚未施工；③STC-04 已获 Owner 授权启动（`MAB-STC-04-AUTH-01`，与 STC-03/STC-05 并行）；STC-05 已获 Owner 授权启动（`MAB-STC-05-AUTH-01`，与 STC-03/STC-04 并行），首轮 W-01 Demo/UI 已完成（`MAB-STC-05-EXECUTE-01`，代码 `8a2fa23c`）；④执行方脚本化部署浏览器矩阵（受 Vercel Authentication 保护、无自动化旁路密钥）、物理真机与真实屏幕阅读器仍 NOT_RUN，不得据此宣称自动化矩阵通过；⑤切生产别名、生产 DB/权限/RLS/Storage 与 Runtime 接线仍须事前单独确认；Live 写入、H-12/H-13/H-18/E-04 接线仍 HOLD。
- Owner决策项（D-01—D-06）未获批前：不修改生产数据库/Schema/RLS/GRANT、不动Storage/Vercel配置、不部署、不调用未授权付费模型。
- E-04/P1-02（全局MoHen真实Runtime事件链）继续HOLD：Host只呈现QUIET+诚实HOLD态；D-01/D-02设计裁决不等于Runtime接线授权，仍须P1-02/E-04独立专业授权。
- STC-06最终验收分层：DEMO_PASS/LIVE_PASS/CI_PASS/DEPLOY_PASS/OWNER_UX_SIGNOFF互不替代；Owner签收以真实运行产品为准。
