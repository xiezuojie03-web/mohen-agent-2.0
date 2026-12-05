# CURRENT｜墨痕 2.0 当前工程状态

更新时间：2026-12-05（UTC+8）
STC-01代码/测试/文档提交：SHA见progress.md最新回执（MAB-STC-01-V15-01）
STC-01-R定点整改与独立复验：代码ce2ea3f2、测试533689ab、文档见progress.md最新回执（MAB-STC-01-R-01）；报告tasks/results/MAB/墨痕_STC-01-R_定点整改与独立复验报告_20261205_V1.0.md
唯一仓库：xiezuojie03-web/mohen-agent-2.0
唯一分支：main
当前施工计划：tasks/implementation/MAB/PLAN.md V1.60
阶段B唯一总报告：tasks/results/MAB/墨痕_全平台统一工程交接审查与实施基线_20261201_V1.1.md（内容版本V1.2；V1.1 Owner签署历史保留）
B3唯一施工图：tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md（内容版本V1.9；HOME §11.3、EXP §11.4、Studio §11.5、Admin §11.6、Personal Space §11.7施工依据已补全）
当前生产别名代码基线：936aa28c（STC-01-R2；生产别名 https://mohen-agent-2-0.vercel.app 当前指向实例 mohen-agent-2-0-38152buug-napoles1.vercel.app；Vercel CLI 2026-12-05只读核验）。该别名不是STC-02 Owner验收地址。
当前活动任务：STC-02 HOME知识世界与EXP对象驱动探索（R4基线骨架修复已提交main：5f32da2a；typecheck/build PASS，相关E2E 17/19通过，2项经未修改HEAD复跑确认为既有失败。Owner尚未验收本地运行效果，OWNER_UX_SIGNOFF保持未通过；部署及唯一验收地址复验待完成。当前STC-02输入为B3 V1.9 §11.3.1—§11.4.13 + PLAN V1.60 §7.2）。STC-03 Studio/Admin施工图已完成独立技术审查，但生产代码NOT_STARTED；Owner明确要求STC-02效果验收前暂不启动STC-03（B3 V1.9 §11.5.1—§11.5.10、§11.6.1—§11.6.12 + PLAN V1.60）。STC-04 Personal Space施工图已完成独立技术审查（PASS_WITH_HOLDS），生产代码NOT_STARTED且本轮文档授权不构成代码施工授权。STC-02主责Mapping G-02、H-01、H-02、X-01—X-04、C-01；施工提交见progress.md MAB-STC-02-01回执。STC-01 PASS_WITH_LIVE_HOLDS及STC-01-R整改复验状态保持不变。

## 1. 当前授权与状态

- 阶段B V1.1已于2026-12-04由Owner正式签署；V1.2是同一总报告的签署后补充版本，不撤销V1.1签署。
- Owner于2026-12-05授权本专项：PDW-00—06最终签收成果作为本专项产品体验验收依据，PDW-06 R4作为屏幕级布局/视觉/交互基线；技术合同完整性、架构一致性和工程可实现性由执行方负责。
- Owner于2026-12-05另正式下达Stage C新范围授权（MAB-STAGE-C-AUTH-02）：基于B3 V1.5与PLAN V1.55重新启动阶段C，先执行STC-00，通过后按PLAN推进STC-01—06；所有提交必须推送main。后续B3 V1.6/PLAN V1.56、B3 V1.7/V1.8/V1.9及PLAN V1.57/V1.58/V1.60仅为HOME/EXP/Studio/Admin施工图依据补全和指针同步，不扩大授权。Live生产权限、数据库修改、Vercel部署、付费服务调用不自动获批，逐项按授权条件执行。
- Owner于2026-12-05正式授权STC-02建设批次（MAB-STC-02-AUTH-01）：按PLAN V1.57 §7.2与B3 V1.7 §11.3.1—§11.4.13执行HOME/EXP自身能力及C-01，完成后推送main并部署供Owner审核。本批仅授权Demo/UI与既有只读Live能力；生产DB/Schema/RLS/GRANT、Storage、付费模型、真实Agent Runtime接线（P1-02/E-04）、H-13/H-18证据门不随本批自动获批。
- 本专项授权（MAB-PDW-RETRANSLATION-01）仅覆盖阶段B文档修订、B3施工图补全、PLAN/STC修订、技术完整性审查和本地开发平台交接；不授权生产代码、数据库、Schema/Migration、RLS/GRANT、Storage、Vercel配置、部署或Stage C施工。
- 阶段C旧授权范围内STC-00—STC-06已执行；旧代码基线0dfc0924已推送、CI build success并部署生产；Owner真实体验签收仍待完成。旧批次PASS只对B3 V1.4当时授权范围有效，不等于PDW完整体验通过。
- B3 V1.9及PLAN V1.60为当前STC-00—STC-06任务合同与施工依据；STC-00/01执行时所依据的V1.5/V1.55保留为历史输入。STC-00重新准入于2026-12-05判定PASS（STC-00_PASS_WITH_LIVE_HOLDS）；STC-01于2026-12-05判定PASS（STC-01_PASS_WITH_LIVE_HOLDS）：全局底座、Demo隔离、通用适配合同通过，Live Runtime接线保持HOLD。40项基线25 PARTIAL/12 FAIL/3 HOLD/0 PASS，D-01—D-06与E-01—E-08按STC-00报告登记。
- 2026-12-05 STC-01生产部署后已重新验证生产：HTTP `/`与`/demo`均200；Playwright浏览器级MoHenHost/Demo验收16/16 PASS（DEPLOY_PASS，证据见progress.md MAB-STC-01-PROD-DEPLOY-01回执）。MAB M1 isolated HTTP仍红灯（E-07，移交维护批次；run 175 @ fd65726e FAILURE，最后绿灯run 173 @ 4f049ae，红灯始于旧批次899256c）。

| 工作项 | 当前状态 | 证据/说明 |
|---|---|---|
| 阶段B Owner签署 | STAGE_B_SIGNED / OWNER_APPROVED | V1.1签署回执保留；当前总报告内容V1.2 |
| B3旧版V1.4 | HISTORICAL_PASS | 仅对原基础施工范围有效，不证明PDW完整体验 |
| B3 V1.6 | HISTORICAL_BLUEPRINT_VERSION | HOME A—F补全先由V1.7继承、现由V1.8继续继承；保留历史版本 |
| B3 V1.8 | HISTORICAL_BLUEPRINT_VERSION | 已由B3 V1.9继承；保留Studio/Admin历史施工图及版本元数据纠正记录 |
| B3 V1.9 | HOME_EXP_STUDIO_ADMIN_PERSONAL_BLUEPRINT_COMPLETE_WITH_LIVE_HOLDS | 继承HOME §11.3、EXP §11.4、Studio §11.5、Admin §11.6，并补齐Personal Space §11.7；不改变40项Mapping与批次授权 |
| 40项核心Mapping | 25 PARTIAL / 12 FAIL / 3 HOLD / 0 PASS | 全局计数维持至STC-06统一复核；STC-01七项分段状态见STC-01报告§3 |
| Stage C旧范围 | EXECUTOR_ACCEPTED / DEPLOYED / OWNER_ACCEPTANCE_PENDING | 旧批次J1—J8 PASS只代表旧验收范围 |
| Stage C新范围 | REAUTHORIZED（MAB-STAGE-C-AUTH-02） | Owner 2026-12-05正式指令原始依据为B3 V1.5+PLAN V1.55；当前施工依据为B3 V1.9+PLAN V1.60；STC-02代码已提交main但Owner本地效果验收/部署待完成；STC-03图册补全后按Owner安排暂缓；STC-04图册PASS_WITH_HOLDS、代码NOT_STARTED |
| STC-00重新准入 | PASS（STC-00_PASS_WITH_LIVE_HOLDS） | 四项准出条件满足；40项基线冻结25/12/3/0；D-01—D-06待Owner决策、E-01—E-08继续HOLD；允许进入STC-01 |
| STC-01全局底座 | PASS（STC-01_PASS_WITH_LIVE_HOLDS） | 统一状态宿主+六工作面V2适配合同+Demo运行底座全通过；G-01/G-03/G-06 Demo/UI段PASS，G-04/G-05/C-06 Live段HOLD（E-04）；API/Schema/权限零变更 |
| Demo/UI施工包 | READY_FOR_OWNER_REAUTHORIZATION → 已获授权 → STC-01已准出 | B3 V1.9 §11—§16、PLAN V1.60 §7.2；STC-02—STC-05各批次继续推进 |
| HOME施工图定点补全 | DOCS_COMPLETE / INDEPENDENT_REVIEW_PASS | B3 V1.9 §11.3.1—§11.3.7；未修改生产代码/API/DB/权限/部署 |
| EXP施工图定点补全 | DOCS_COMPLETE / INDEPENDENT_REVIEW_PASS | B3 V1.9 §11.4.1—§11.4.13；PLAN V1.60；未修改生产代码/API/Schema/RLS/Runtime/部署 |
| Studio施工图定点补全 | DOCS_COMPLETE / INDEPENDENT_REVIEW_PASS | B3 V1.9 §11.5.1—§11.5.10；STC-03生产代码NOT_STARTED |
| Admin施工图定点补全 | DOCS_COMPLETE / INDEPENDENT_REVIEW_PASS | B3 V1.9 §11.6.1—§11.6.12；STC-03生产代码NOT_STARTED |
| Personal Space施工图定点补全 | DOCS_COMPLETE / INDEPENDENT_REVIEW_PASS / PASS_WITH_HOLDS | B3 V1.9 §11.7.1；Demo/UI达到直接施工深度；P-02/H-09/H-10/H-14/H-15及Live个人数据仍HOLD；STC-04代码NOT_STARTED且本轮不授权开工 |
| STC-02 HOME/EXP | DEMO_TECHNICAL_SELF_CHECK_PASS / OWNER_UX_SIGNOFF_PENDING / DEPLOY_PENDING | 代码提交已进入main，执行方记录typecheck/build及本批相关单测通过；Owner尚未验收本地运行效果，部署与Owner体验签收待完成；Live写入与H-13/E-04保持HOLD |
| STC-03 Studio/Admin | BLUEPRINT_DOCS_COMPLETE / CODE_NOT_STARTED / BATCH_HELD_BY_OWNER | 施工图已补全与独立技术审查；Owner明确要求先完成STC-02本地效果验收，STC-03暂不启动；仍须取得STC-03批次授权，不授权代码/API/DB/RLS/Runtime/部署 |
| Live服务施工 | CONDITIONAL_HOLD | RLS/GRANT、Personal Schema、WATCH进度Schema、Host Runtime等门未关闭 |
| Stage C全面重新启动 | IN_PROGRESS（STC-00/STC-01通过；STC-02执行方技术自检记录DEMO_PASS但Owner本地效果验收待完成；STC-03按Owner要求暂缓；STC-04施工图PASS_WITH_HOLDS、代码NOT_STARTED） | 生产代码/DB/权限/Storage/Vercel/部署/付费模型不随本授权自动获批 |
| H-17 | PASS / CLOSED | 历史H2证据继承 |
| H-18 | PARTIAL / BLOCKED_REAL_DATA | 真实空间主张/关联/适用证据不足；高级空间能力保持HOLD |

## 2. 本次生产数据库只读复核

Supabase项目：fwrhxddcpkibsnmddcfl；PostgreSQL 17；项目状态ACTIVE_HEALTHY。本轮仅执行只读Schema、Policy、GRANT、索引、角色和安全Issue查询。

- M5真实资产存在：17个Studio项目、44个ResearchTask、331个ResearchEvent、375个StudyAssetReceipt、112个AssetHead、113个AssetRevision、26个Delegation、27个ExecutionReceipt、16个Publication Work、24个Publication WorkRevision、6个PublishedPointer、134个GateCandidate、811个GateAudit、56个QualificationCurrent、22个InvalidationEvent。
- 当前没有personal、governance、experience独立Schema。
- public.explore_sessions有Owner字段；RLS开启但无行策略。
- public.watch_sessions只有work_id主键、playhead和updated_at；没有Owner、Revision、chapter和device scope；RLS开启但无行策略。
- public.work_engagement只有作品聚合计数，不是用户收藏/札记真源。
- 9张表存在策略但RLS未启用：control.artifact_content_columns、publication.editorial_decisions、publication.publication_snapshots、publication.withdrawals、studio.director_plans、studio.execution_control_events、studio.execution_controls、studio.submission_snapshots、studio.work_revisions。
- public.explore_sessions、public.watch_sessions及public.users存在需进一步最小化的表级GRANT；mohen_app_runtime/mohen_execution_authority/mohen_gate_authority为非LOGIN且不BYPASSRLS角色；service_role/postgres具有BYPASSRLS，不得作为普通浏览器数据通道。
- Supabase安全Issue另提示20个mutable search_path函数和12组重复宽松策略。
- 以上是安全/Schema合同未闭合证据，不等于已证明发生公开数据泄露；在逐表RLS、GRANT、负向权限测试通过前，相关Live写入保持HOLD。

## 3. 当前产品体验与工程差距

- 全局MoHen：STC-01已将静态宿主升级为唯一统一状态宿主，六工作面V2适配合同（getContext/getAllowedActions/getReturnAnchor/subscribeTaskState）与Demo运行底座（进入/退出/重置、网络隔离、模拟任务全链路）已通过；Host仍无真实/api/mohen任务事件链，Live段保持诚实HOLD（E-04/P1-02），Adapter注册不等于Runtime接线。
- HOME：当前以六视角切换和单视角Feed为主，未完整复现R4连续横向策展、多尺度卡片、附近线索和27项Demo。
- EXP：关系/时间/空间/证据视图和内存对象模型存在；完整对象生命周期、持久化、刷新恢复和跨面恢复不足。
- Studio：五阶段存在，但主体仍保留旧三栏布局，必须按R4改为中心工作舞台+唯一全局MoHen。
- Admin：八工作区和四队列呈现存在，但只有部分队列接入真实业务；可优先投影现有control表，不创建第二治理真源。
- Personal Space：页面五区域存在，但没有完整个人数据服务；Personal Live保持HOLD。
- WATCH：PublishedPointer、WorkRevision、发布资格和媒资读取存在；观看进度未接入API-081，watch_sessions结构不足。
- M5真实生产/执行资产必须保留；缺陷是PDW工作面与唯一全局MoHen没有完整呈现/接线，不是M5资产不存在。

## 4. 唯一当前权威入口

1. 根AGENTS.md。
2. tasks/implementation/MAB/PLAN.md V1.59。
3. tasks/implementation/MAB/AUTHORITY_INDEX.md，尤其MAB-PDW-RETRANSLATION-01、MAB-B3-V18-01、MAB-STC-03-BLUEPRINT-01、MAB-STC-V18-01、MAB-EXP-BLUEPRINT-01、MAB-PROD-DB-AUDIT-01、MAB-STC-V15-01、MAB-STC-REENTRY-01。
4. 本文件CURRENT.md。
5. tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md。
6. B3 V1.9 §11—§16。
7. 阶段B总报告V1.2 §14。
8. PDW-00—06最终签收成果及PDW-06 R4；MHKA-00—05和现行专业合同。

## 5. 当前断点与下一步

STC-01-R定点整改与独立复验完成（2026-12-05，MAB-STC-01-R-01）：五项审计缺陷（A 并列布局 / B 刷新恢复 / C 重复与计时器竞争 / D 网络隔离补强 / E Live OPEN 与身份校验）全部消除；typecheck 7/7、静态守卫 PASS、build PASS、mohen 单测 49/49、e2e 14/14。核验HEAD见progress.md回执（代码 ce2ea3f2、测试 533689ab、文档后续提交）。STC-01 仍为 PASS_WITH_LIVE_HOLDS，本次不自动等同于 STC-01 正式通过——正式准出仍受 Live 段（E-04/P1-02）与 Owner UX 签收（STC-06）约束。生产 DB 零写入的行数前后对照标记 NOT_VERIFIED（无只读 DB 授权）。

- 唯一Owner验收地址：`https://mohen-agent-2-0-nbvcind2e-napoles1.vercel.app`（Vercel preview部署`dpl_3XsEBfYDqspA3AR5HAfwqWtfXeBH`，构建提交`c4012b95f464194bf2378cab199f42061a3c7994`，创建于2026-12-05 21:26:40 UTC+8）。本地址是STC-02 UI验收唯一基线；生产别名`https://mohen-agent-2-0.vercel.app`当前指向`mohen-agent-2-0-38152buug-napoles1.vercel.app`（`936aa28c`，STC-01-R2），不得作为STC-02验收证据。Owner已在唯一验收地址检查并明确不满意；图纸判定为自洽（R4原型DOM与B3 §11.3.2/§11.4.2一致），已按图补齐HOME/EXP骨架，等待Owner在唯一验收地址复验，OWNER_UX_SIGNOFF未通过。
- 下一任务：将本轮骨架修复提交main并等待Owner复验；若Owner仍判不满足，则按R4逐屏细化卡片和EXP动态Surface。STC-02验收前STC-03保持暂停，且仍需STC-03明确批次授权后方可施工。Live写入、H-13/E-04接线仍HOLD。
- Owner决策项（D-01—D-06）未获批前：不修改生产数据库/Schema/RLS/GRANT、不动Storage/Vercel配置、不部署、不调用未授权付费模型。
- E-04/P1-02（全局MoHen真实Runtime事件链）继续HOLD：Host只呈现QUIET+诚实HOLD态；D-01/D-02获批前不接线。
- STC-06最终验收分层：DEMO_PASS/LIVE_PASS/CI_PASS/DEPLOY_PASS/OWNER_UX_SIGNOFF互不替代；Owner签收以真实运行产品为准。
