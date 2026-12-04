# CURRENT｜墨痕 2.0 当前工程状态

更新时间：2026-12-04（UTC+8）
唯一仓库：xiezuojie03-web/mohen-agent-2.0
唯一分支：main
当前施工计划：tasks/implementation/MAB/PLAN.md V1.54
当前阶段：MAB阶段B已正式准签关闭｜阶段C已获Owner启动授权（2026-12-04）｜STC-00准入核验PASS｜STC-01批次已验收（TASK_ACCEPTED，本地HEAD 7ee20ab7）｜STC-02批次已验收（TASK_ACCEPTED，本地HEAD 9f4889be）｜STC-03批次已验收（TASK_ACCEPTED，本地HEAD 535ea19d）｜STC-04批次已验收（TASK_ACCEPTED，本地HEAD 37373e84）｜STC-05批次已验收（TASK_ACCEPTED，本地HEAD 06e07508）｜STC-06已获Owner正式批次授权（2026-12-04，MAB-STC-02-06-AUTH-01），按PLAN §7.2依赖顺序继续执行；真实Runtime接线停在P1-02门保持HOLD

## 1. 当前授权与状态

B0—B5全部完成并达到阶段B交接准出条件。B5在阶段B唯一总报告V1.1 §B5完成整体继承、权威一致性、40项Mapping、STC-00—STC-06、R-01—R-13、未决事项及交接完整性自检，结论B5_PASS。Owner已于2026-12-04正式准签并签署阶段B唯一交接基线，阶段B状态为STAGE_B_SIGNED / OWNER_APPROVED。HOLD/PARTIAL/DEFER/NOT_RUN/NOT_VERIFIED继续按各自责任和关闭条件管理，不构成阶段B未准签。未启动H3/H4或阶段C，未执行任何C批次施工或R-01—R-13新测试。

Owner已于2026-12-04正式授权启动阶段C（决策ID：MAB-STAGE-C-AUTH-01）。本轮授权范围仅覆盖阶段C启动与STC-00准入核验执行（含本地执行宿主实机验收）；STC-01—STC-06建设批次仍须Owner逐批明确授权，本授权不自动获准任何建设批次。

| 工作项 | 当前状态 | 说明 |
|---|---|---|
| H1工程实施 | COMPLETE | H1报告V1.0及代码/Migration存在于main |
| H-17通知身份隔离与生命周期 | PASS / CLOSED | H2证据完整继承；不重复测试 |
| H-18历史空间证据服务 | PARTIAL / BLOCKED_REAL_DATA | 受控服务、空数据、隔离Fixture、权限与topic-scoped统计通过；生产真实主张0、关联0、空间适用证据0，PostGIS未安装 |
| H2总体 | PARTIAL | H-17闭合；H-18真实数据正向验收未满足条件 |
| B0 | PASS | 本轮融合后再核验通过 |
| B1 | PASS_WITH_LIMITATIONS | 原38项继承并增量Mapping，总计40项 |
| B2 | PASS_WITH_LIMITATIONS | 双轴分类与授权边界已核验 |
| B3 | PASS | 施工图V1.4；七项标准全部PASS（基础工程范围；高级空间能力条件性开放） |
| B4 | PASS | 唯一阶段B总报告V1.1 §13；STC-00—STC-06与R-01—R-13整合完成；仅施工组织准出 |
| H3跨系统回归 | NOT_READY / NOT_AUTHORIZED | H-18真实数据正向验收未完成；不得启动 |
| B5 | PASS / SELF_CHECK_PASS | 唯一阶段B总报告V1.1 §B5；Owner已签署阶段B基线 |
| 阶段B签署 | STAGE_B_SIGNED / OWNER_APPROVED | Owner于2026-12-04正式签署V1.1唯一基线；阶段B正式准出 |
| 阶段C | STC-00_PASS / STC-01_ACCEPTED / STC-02_ACCEPTED / STC-03_ACCEPTED / STC-04_ACCEPTED / STC-05_ACCEPTED / STC-06_AUTHORIZED_PENDING_EXECUTION | Owner于2026-12-04授权启动（MAB-STAGE-C-AUTH-01）；STC-00准入核验判定PASS（2026-12-04，本地HEAD 6e693b52）；STC-01批次执行完成、批次验收TASK_ACCEPTED（2026-12-04，本地HEAD 7ee20ab7，提交e99b03af/c085296d/defb7009/7ee20ab7，回执见progress.md；G-01/G-03—G-07/C-06按B3图册V1.4实施；真实Runtime事件接线分段停在P1-02门保持HOLD/NOT_VERIFIED）；STC-02批次执行完成、批次验收TASK_ACCEPTED（2026-12-04，本地HEAD 9f4889be，回执见progress.md；G-02/H-01/H-02/X-01—X-04/C-01按B3图册V1.4实施，涉表RLS/GRANT零变更，付费模型零调用）；STC-03批次执行完成、批次验收TASK_ACCEPTED（2026-12-04，本地HEAD 535ea19d，回执见progress.md；S-01—S-04/A-01—A-04/M5-01/M5-03按B3图册V1.4实施：Studio五阶段U0—U4纯派生、Admin八工作区/四队列/六路径/六身份、A-02/A-04到门即停H-13/H-14诚实HOLD、S-02/S-03/S-04/M5-03 KEEP边界核验零变更、C-06 studio/admin注册；涉表RLS/GRANT零变更，付费模型零调用，five-pages 7项预存Studio失败全部消除）；STC-04批次执行完成、批次验收TASK_ACCEPTED（2026-12-04，本地HEAD 37373e84，回执见progress.md；P-01—P-03/W-05/C-06按B3图册V1.4实施：五区域诚实空态零私有数据读取、PersonalDataGrant默认DENY到门即停H-09/H-10/H-14、兴趣/继续/旅程不伪造内容、W-05行为契约模块WATCH端点NOT_CONNECTED、C-06 personal注册1/6；涉表RLS/GRANT零变更，付费模型零调用）；STC-05批次执行完成、批次验收TASK_ACCEPTED（2026-12-04，本地HEAD 06e07508，回执见progress.md；W-01—W-04/C-02—C-05/C-06按B3图册V1.4 §3.7实施：W-01型化入口白名单解析+逐请求重验+fail-closed撤回拒绝+安全返回锚点、C-02 HOME预览与搜索型化链接、C-03 chapter参数与双向诚实不连接、C-04 Admin诚实链说明零链代码变更、C-05收藏/札记/继续体验禁用+诚实DEFER、W-02/W-03 API-081/迁移零变更、W-04媒体代理KEEP零变更云端撤权NOT_RUN、C-06 watch注册1/6；涉表RLS/GRANT零变更，付费模型零调用）；STC-06已获Owner正式批次授权（2026-12-04，MAB-STC-02-06-AUTH-01，范围=PLAN V1.54 §7.2各批次定义及对应Mapping，批次内P1-01/P1-02/H-03—H-05/W-04/H-18条件门继续有效），按PLAN §7.2依赖顺序继续执行 |

## 2. H2工程与CI基线

- H2测试与Migration提交：`449979ab7688686e527844fa7bc6b0e3bc0d4af3`。
- Migration文件名与Supabase远端版本对齐后的提交：`4f049ae01712cd7429a59d842c899b0206070d44`。
- H2 Migration：`supabase/migrations/20261203104507_h2_spatial_evidence_coverage_scope.sql`；Supabase Migration Ledger已登记并验证函数定义已更新。
- 主CI运行 `47089622097`：PASS。
- 隔离PG17数据库回归运行 `47089622216`：PASS。
- 隔离HTTP/Chromium运行 `47089622117`：PASS，29项中28 PASS、1项既有Storage配置测试SKIPPED；H2新增H-17/H-18两项均PASS。
- H2报告：`tasks/results/MAB/H2_H17_H18专项真实测试与闭合验证报告_V1.0.md`。

## 3. 生产数据库真实状态

Supabase项目 `fwrhxddcpkibsnmddcfl` 已应用H1与H2 Migration。H2只修正只读服务的topic-scoped覆盖统计，没有写入或回填生产业务数据。

| 数据对象 | 当前真实记录数 |
|---|---:|
| `public.notifications` | 0 |
| `studio.execution_receipts` | 27 |
| `world.entities` | 106 |
| `world.historical_space_claims` | 0 |
| `world.historical_space_claim_evidence` | 0 |
| `evidence.material_evidence` | 177 |
| `spatial_applicability IS NOT NULL` | 0 |
| PostGIS | 未安装 |

- `mohen_app_runtime.rolbypassrls=false`；无有效Session Token时`current_app_user_id()=NULL`，通知可见行数0。
- `public.notifications` RLS ENABLED + FORCED；应用角色无INSERT权限。
- 应用角色不能直接SELECT `world.historical_space_claim_evidence`，但可EXECUTE `world.read_historical_space_evidence(text)`。
- H2 Migration已在生产登记；函数所有者为postgres；生产数据计数与Migration前一致。

## 4. B3最终准出证据

- 唯一施工图册：`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`，内容版本V1.4。
- 阶段B唯一总报告：`tasks/results/MAB/墨痕_全平台统一工程交接审查与实施基线_20261201_V1.1.md` §10.9。
- H-17：PASS/CLOSED；H2隔离PG17/HTTP/Chromium真实双账户证据继承，不重复测试。
- H-18：PARTIAL/BLOCKED_REAL_DATA；只阻断依赖真实空间数据/几何方法的高级能力启用，不阻断基础空间观察/空态/受控读取/缺失信息披露/未验证几何不渲染。
- 七项标准：产品设计、设计关系、系统支撑（基础范围）、工程可执行（基础范围）、视觉行为、追溯治理、未决事项受控，全部PASS。
- H-18条件性责任：真实来源/版本/定位/权利、主张—证据关联、空间适用性、方法/有效范围/控制依据/坐标参考/精度/不确定性及生产正向验证；PostGIS/几何验证/地图投影另行评估。禁止补造坐标/控制点/精度/历史边界、强制套合或擅自安装PostGIS/回填生产数据。

## 5. 下一步边界

- PLAN V1.54已记录Owner正式准签阶段B，并按工作面工程量重排阶段C：STC-02为HOME/EXP自身能力（含C-01）；STC-03为Studio/Admin；STC-04为Personal Space（W-05个人行为服务）；STC-05为WATCH及C-02—C-05跨工作面连接；C-06全局Host/通用适配基础归STC-01，各工作面适配渐进接入。STC-02/03/04在STC-01通过后按各自依赖推进，不强制串行；WATCH真实消费依赖Studio/Admin合法发布链。阶段B签署状态不变；阶段C已获Owner启动授权（2026-12-04），STC-00准入核验判定PASS（2026-12-04，本地HEAD 6e693b52；冻结项/环境/宿主验收见progress.md STC-00回执）。Owner已于2026-12-04正式授权STC-01批次（MAB-STC-01-AUTH-01），STC-01已执行完成并判定TASK_ACCEPTED（2026-12-04，本地HEAD 7ee20ab7；G-01/G-03—G-07/C-06全部达成，回执见progress.md）：全局壳/导航/页尾/移动五入口/设计令牌/唯一宿主静态蓝图/宿主载体与六工作面适配器注册契约已交付并验收；真实Agent Runtime事件接线分段停在P1-02专业授权门（HOLD/NOT_VERIFIED，关闭条件=H-07/H-11专业授权后按事件契约接线并做真实事件验收）；涉表RLS按P1-01逐表门（本批次零变更）；本地DB fixture formal链状态先对齐。Owner已于2026-12-04正式授权STC-02—STC-06（MAB-STC-02-06-AUTH-01）。STC-02 HOME/EXP已执行完成并判定TASK_ACCEPTED（2026-12-04，本地HEAD 9f4889be；G-02/H-01/H-02/X-01—X-04/C-01全部达成，回执见progress.md）：六视角发现舞台与诚实空态、逐边未验证关系呈现、探索内存模型、Owner-only私有会话、空间证据五态面板、typed refs返回锚点已交付并验收。STC-03 Studio/Admin已执行完成并判定TASK_ACCEPTED（2026-12-04，本地HEAD 535ea19d；S-01—S-04/A-01—A-04/M5-01/M5-03全部达成或到门即停，回执见progress.md）：Studio五阶段与U0—U4纯派生关口（页面进入≠确认、U2拒绝返回、与D00—D05/G0—G5独立资格不混淆）、Admin八工作区与四类主队列/六条治理路径/六决策身份（旧入口全部映射不删除）、A-02质控/A-04账户生命周期到门即停（H-13/H-14诚实HOLD，不建真源/表/Route/RLS）、S-02/S-03/S-04/M5-03 KEEP边界内容级核验（会话/签名DB会话/D-L-G链/CAS/DirectorPlan绑定零变更）、C-06 studio/admin工作面向宿主诚实注册（1/6·尚未接线）、five-pages 7项预存Studio会话失败修复清零。STC-04 Personal Space已执行完成并判定TASK_ACCEPTED（2026-12-04，本地HEAD 37373e84；P-01—P-03/W-05/C-06全部达成或到门即停，回执见progress.md）：五区域页面结构与安全空态（零Schema/Route/API新增、零私有数据读取，唯一身份展示来自认证接口/api/auth/me）、兴趣脉络/继续体验/我的旅程诚实HOLD（H-14/H-15，不伪造兴趣/进度/收藏）、PersonalDataGrant默认DENY到门即停（H-09/H-10/H-14，零Grant表/Route/RLS/身份权限变更）、W-05个人行为契约模块（仅用户明确动作+精确源对象@修订+Grant默认DENY+WATCH端点NOT_CONNECTED纯派生）、C-06 personal工作面向宿主诚实注册（1/6·尚未接线，离开注销实测）。STC-05 WATCH已执行完成并判定TASK_ACCEPTED（2026-12-04，本地HEAD 06e07508；W-01—W-04/C-02—C-05/C-06全部达成或到门即停，回执见progress.md）：W-01型化入口（UUID白名单/来源白名单/安全返回锚点≤512字符）+逐请求资格重验+fail-closed撤回拒绝（role=alert诚实原因+安全返回+浏览当前合格作品）、C-02 HOME模式卡预览与搜索型化链接（from/returnAnchor）+目标端重验、C-03 chapter参数目标端一次性定位+EXP↔WATCH双向诚实不连接（EXP无作品对象）、C-04 Admin发布管理诚实链说明（Studio→Admin→WATCH唯一链、八维闭环验证未运行、发布成功≠端到端验证通过）零链代码变更、C-05收藏/札记/继续体验禁用+诚实DEFER（H-09/H-10/H-14/H-15，观看停留不自动形成兴趣）、W-02/W-03到门即停（API-081/进度Schema/迁移/legacy行零变更）、W-04 KEEP（媒体代理逐请求守卫零变更、云端Storage撤权NOT_RUN）、C-06 watch工作面向宿主诚实注册（1/6·尚未接线，离开注销实测）。后续按PLAN §7.2执行STC-06（全平台集成、R-01—R-13回归、最终验收报告与Owner真实体验签收）；批次内P1-01/P1-02条件门及H-03—H-05、W-04 rights/Storage、H-18高级空间能力门继续有效；生产DB/Storage/RLS/部署、生产数据迁移与付费模型调用不随本授权自动获准。

阶段B已由Owner于2026-12-04正式签署，唯一阶段B总报告V1.1为签署基线，状态`STAGE_B_SIGNED / OWNER_APPROVED`。任何签署前的OWNER_REVIEW_REQUIRED / NOT_SIGNED记录均为历史状态，不得继续作为当前阻断。Owner已于2026-12-04正式授权启动阶段C；STC-00准入已PASS、STC-01—STC-05批次已逐批验收，STC-06已获批次授权并按PLAN §7.2继续执行。

**当前结论：B0 PASS；B1/B2 PASS_WITH_LIMITATIONS；B3 PASS；B4 PASS；B5 PASS / SELF_CHECK_PASS；阶段B STAGE_B_SIGNED / OWNER_APPROVED；H-17 PASS/CLOSED；H-18 PARTIAL/BLOCKED_REAL_DATA；H2 PARTIAL；阶段C已获Owner启动授权（2026-12-04，MAB-STAGE-C-AUTH-01）；STC-00准入核验判定PASS（2026-12-04，本地HEAD 6e693b52）；P1-01—P1-08局部条件门保持OPEN；STC-01批次已执行并通过批次验收（TASK_ACCEPTED，2026-12-04，本地HEAD 7ee20ab7）；STC-02批次已执行并通过批次验收（TASK_ACCEPTED，2026-12-04，本地HEAD 9f4889be）；STC-03批次已执行并通过批次验收（TASK_ACCEPTED，2026-12-04，本地HEAD 535ea19d）；STC-04批次已执行并通过批次验收（TASK_ACCEPTED，2026-12-04，本地HEAD 37373e84）；STC-05批次已执行并通过批次验收（TASK_ACCEPTED，2026-12-04，本地HEAD 06e07508）；真实Runtime事件接线停在P1-02门保持HOLD/NOT_VERIFIED；STC-06已获Owner正式批次授权（2026-12-04，MAB-STC-02-06-AUTH-01），按PLAN §7.2依赖顺序继续执行。**
