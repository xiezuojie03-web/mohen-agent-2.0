# V0.1勘误｜StudioWorkbench 32项能力增量复核报告

日期：2026-12-19（UTC+8）
本勘误修正`MAB_第五步第一阶段StudioWorkbench共享对象能力级调用链与生产边界增量复核报告_20261219_V0.1.md`中因后续源码定点复核而需要更新的结论。原报告对WorkRevision请求字段不匹配、双表生产零交集、资产抽屉未接线等判断继续有效。

## 1. U0用户关口：从“未证实”纠正为“真实存在”

原报告§3.7称结构化委托字段和独立U0确认未证实，表述过宽。当前StudioWorkbench源码明确：
- U0—U4五道用户关口由真实页面状态派生；
- U0由用户发出第一句委托确认；打开页面或切换阶段不算确认；
- U1为接受当前证据边界，U2采纳导演方向，U3确认精确作品修订，U4授权正式投稿；
- U0—U4不替代D00—D05和G0—G5正式知识资格。
因此，**U0关口存在**。但U0当前以自由文本prompt、generic topic、project_id、idempotency_key为主；API未单独接收成果形式/验收预期字段，结构化委托完整性仍需按产品验收标准核对。

## 2. ResearchEvent：API存在，UI时间线未接线

当前main有`GET /api/studio/research-tasks/[id]/events`，调用getTaskEvents；StudioWorkbench不调用该Route，页面明确把ResearchEvent时间线标记为NOT_CONNECTED。五节点进度是派生摘要，不是事件历史。

另有ResearchTask创建、status GET、resume POST；无独立pause/stop Route，UI也明确没有独立暂停/停止入口。当前仅有服务端HOLD和用户继续原委托的路径。

详见`MAB_第五步第一阶段StudioResearchTask_U0事件时间线与暂停停止边界定点复核报告_20261219_V0.1.md`。

## 3. Studio Assets：API存在，UI抽屉未接线

原报告称13类Repository存在、Studio资产抽屉未接线，结论仍成立，但应补充：
- `GET/POST /api/studio/assets`已存在；
- 支持项目资产列表、browse、history、references、use_events、revision读取和保存；
- `/api/studio/assets/withdraw`提供consented_feedback撤回；
- Repository事务通过`SET LOCAL ROLE mohen_app_runtime`、session token及current_app_user_id建立Owner身份。
- StudioWorkbench不调用`/api/studio/assets`，资产抽屉明确未接入只读投影。
详见`MAB_第五步第一阶段Studio资产Repository与API接线边界定点复核报告_20261219_V0.1.md`。

## 4. DirectorPlan正式正文与Studio封套：纠正旧映射判断

原报告§4及§9把生产artifact_revision_for映射public描述为与main Migration不一致，并称当前main拟切换studio。该说法被后续正式Migration取代：
- KALC §19.1及Migration `20261123130000_mab_m5_director_plan_formal_body_authority.sql`明确public.director_plans是正式正文权威，studio.director_plans是私有资格/引用封套；
- 生产artifact_revision_for映射public符合后续设计；
- 生产public.director_plans RLS ON/0 Policy，Gate Authority虽有SELECT GRANT，仍无法读取，抽样artifact_revision_for返回NULL；
- public 21行、studio 3行、plan_id交集0，生产对象关系仍未形成可识别配对。
不得再以“应把artifact_revision_for切换到studio”作为修复方向。

## 5. 私有SECURITY DEFINER函数权限：新增安全阻断

`studio.persist_private_director_plan`与`studio.persist_private_work_revision`均为postgres Owner、SECURITY DEFINER、生产proacl=NULL。对应Migration `20261114120000`和`20261114150000`明确REVOKE PUBLIC/anon/authenticated/service_role/mohen_producer/mohen_gate_signer，并只GRANT mohen_app_runtime；生产ACL与Migration设计不一致。mohen_gate_signer_m5_machine和mohen_d01_attestor_login实际具有studio Schema USAGE及两个函数EXECUTE权限；函数内部没有调用者Actor/Project Owner绑定。当前应用未发现调用这两个函数的路径，不能据此认定Studio UI已接通；但不得接通，须先完成权限和Actor/Owner边界整改。

详见：
- `MAB_第五步第一阶段Studio私有持久化函数权限与Gate资格阻断增量复核报告_20261219_V0.1.md`
- `MAB_第五步第一阶段Studio私有持久化函数ACL与Migration设计差异追加报告_20261219_V0.1.md`

## 6. Migration ledger全量差异

原报告只列举部分重点版本。后续全量对账发现：main有84个带版本号Migration文件，生产ledger50条，精确匹配19项；65个main文件无同版本登记，31个ledger-only版本。不能将65项全部认定为未执行，须逐项区分未执行、已执行未登记、后续版本替代、历史文件缺失、dev/test专用等。

详见`MAB_第五步第一阶段Supabase生产Migration目录与账本全量对账报告_20261219_V0.1.md`。

## 7. 保持有效的工程断点

- WorkRevision UI新建修订与恢复请求字段仍与Route不一致；
- Studio WorkRevision Live历史读取未接通；
- public正文与studio封套、publication WorkRevision与studio WorkRevision生产样本零交集；
- 资格链不是跨步骤原子事务，Gate Authority正式正文指纹读取受RLS阻断；
- Formal editorial decision当前运营API链缺失；
- 资产抽屉和ResearchEvent时间线均未接线；
- 没有独立暂停/停止入口；
- 32项能力级STC责任、Schema、状态转换、真实生产E2E与验收判据仍未全部闭合。

本勘误不改变308项唯一策略总表，不改变能力分类/A-B-C/步骤1.4准入，不授权代码/数据库/权限/Migration/Runtime/部署修改。所有实际工程施工仍回归STC-06既有任务管理。

**第一阶段仍HOLD；第二阶段NOT_READY。**
