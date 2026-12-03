# CURRENT｜墨痕 2.0 当前工程状态

更新时间：2026-12-03（UTC+8）
唯一仓库：xiezuojie03-web/mohen-agent-2.0
唯一分支：main
当前施工计划：tasks/implementation/MAB/PLAN.md V1.49
当前阶段：MAB阶段B，H1｜H-17/H-18实际工程实施（已完成）

## 1. 当前授权与状态

Owner已于2026-12-03明确授权H1实际工程实施。H1只负责H-17/H-18及直接相关CI/合同/施工图同步，不启动B4、B5或阶段C。

| 工作项 | 当前状态 | 说明 |
|---|---|---|
| H1.1 H-17通知隔离与生命周期 | IMPLEMENTED_H2_READY | Repository、GET/PATCH API、RLS/Policy/GRANT、真实回执触发器及GlobalNav已写入；跨用户正向测试留H2 |
| H1.2 H-18空间证据服务 | IMPLEMENTED_WITH_DATA_GAP_H2_PARTIAL | 关联表、只读服务及API已写入；真实空间主张/适用证据当前为0，几何验证与地图投影未实现 |
| H1.3 CI权威路由检查 | FIXED | 过时检查逻辑已对齐当前AGENTS、AUTHORITY_INDEX、PLAN和执行协议 |
| H1.4 权威文件同步 | COMPLETE | 专业合同、B3施工图、阶段B总报告、状态索引及H1正式报告均已回写 |
| H2专项测试 | READY_TO_START | H1报告建议启动；H-17跨用户测试优先，H-18先测真实空数据/拒绝伪造路径 |

## 2. 数据库实际状态

Supabase项目fwrhxddcpkibsnmddcfl已执行Migration 20261203093956_h1_notifications_spatial_evidence。

- public.notifications：RLS ENABLED + FORCED；SELECT/UPDATE仅授予mohen_app_runtime；无INSERT；匿名、普通认证及service_role直接访问已撤销。
- 无有效Session Token的应用角色探针：current_app_user_id() = NULL、通知可见行数0、无INSERT权限。
- world.historical_space_claim_evidence：已建立并启用/强制RLS；应用角色不能直接读取。
- world.read_historical_space_evidence(text)：应用角色可EXECUTE。
- 真实空间数据：实体106、文字位置98、历史空间主张0、关联0、材料证据177、空间适用证据0、PostGIS未安装。

## 3. 验收边界

- H-17尚缺两个有效用户之间的跨用户读取/更新正向测试及真实回执事件端到端测试。
- H-18尚缺真实空间证据样本、正向关联、权利核验、几何验证和地图投影；没有写入/采集授权路径。
- H1完成不等于H-17/H-18最终验收，也不等于B3通过。
- B3继续PARTIAL；B4保持HOLD；B5和阶段C未启动。
- 未授权Vercel生产部署策略变更；本轮仅写入GitHub main并执行已授权数据库Migration。

## 4. 下一阶段建议

1. H1正式报告已签发，H1实施阶段收口。
2. 下一项建议启动H2：先验证H-17两个有效用户之间的隔离与真实事件生命周期。
3. H-18仅验证空数据与拒绝伪造路径；正向测试等待真实证据和授权。
4. B3仍PARTIAL，H2不自动使B3通过。
