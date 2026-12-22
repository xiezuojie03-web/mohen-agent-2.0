# CURRENT｜墨痕 2.0 当前工程状态

2026-12-22（UTC+8） · GitHub main 核验基线 `c1535117`（部署 `mohen-agent-2-0-b5f84aigd-napoles1.vercel.app`，别名 `mohen-agent-2-0.vercel.app`，READY）；本轮工程与生产验证记录见[原回执](tasks/implementation/MAB/progress.md)末条；生产库已应用迁移 `20261222100000`、`20261222110000`（迁移账 54 条）。

## 当前断点

**STC06_IMPLEMENTATION_IN_PROGRESS / STC06_INTEGRATION_ACCEPTANCE_NOT_READY**。阶段C未关闭，不提交Owner最终签收。

最近完成（2026-12-22）：① H-09 剩余 7 张关闭 RLS 表的生产对齐（启用 RLS、按迁移补授权、editorial_operator 只读策略；写前备份还原演练 `BACKUP_RESTORE_DRILL_PASS` 135 表、dump SHA256 `2ba4f6ad…`；逐角色实测同主允许/越权拒绝）；② WATCH 匿名公开投影在生产复验中发现 `studio_beats` 原文与正文内嵌内部出处的残留泄露并二次修复部署，修复后目录/详情/节目单/资格/相关 0 命中；③ Personal 札记生产验证（创建 201、清空/空白正文 422、陈旧版本 409、标题清空 200、跨用户 PATCH/DELETE 404、软删除 200 且列表移除）；④ 跨用户隔离（QA 作品/任务对 PEER 不可见、任务状态 PEER 403 匿名 401）；⑤ R4 生产真实浏览器实测（桌面/平板/手机 12 组页面 200、无溢出、单导航/单 Host；键盘 14 个可见焦点；减少动态停止漫游；触屏目标 44px；Admin 子组件 16 张表补齐 `.admin__table-wrap` 且三视口无溢出；真实读屏 **NOT_VERIFIED**、真机与 200% 缩放 **NOT_RUN**）；⑥ MOH-005/PD-03 账号级偏好持久化（迁移 `20261222110000` 新表 `personal.account_preferences` 与追加式 `personal.preference_change_events`，RLS 本人策略、Runtime 仅 S/I/U 且事件仅 S/I；写前备份演练 `PRE_PREF` PASS、dump SHA256 `b372d7ee…`；API `GET/PUT /api/personal/preferences` + `POST .../restore` 的 CAS/无变化不递增/幂等/恢复/必须送达类型不可关闭，经 QA/PEER 真实 HTTP 验证；Personal 控制区偏好面板保存→重载核值→恢复→复位经生产浏览器验证；Host 只消费账号偏好、局部切换仅工作面临时覆盖不回写、静音不再隐藏视觉提示、切面恢复账号设置）。全部 STC-06/STC-04/host 单测 38 文件 263 项（含新增 MOH-005 20 项）、web typecheck、生产构建通过。

## 下一动作

按[整改指引 §3](tasks/results/MAB/STC-06/REMEDIATION.md)继续剩余工程：
1. Personal PER-022 导出 / PER-023 删除（PD-02/08：范围预览、ZIP+Manifest、7 天私有可撤销下载与到期清理、删除先撤 Grant 再清关系、LegalHold/审计保留例外、幂等回执；仅隔离测试对象验证）与兴趣/旅程/授权生命周期。
2. 六面最小合法情境与协作正反例（HOME/EXP/Admin/WATCH/Personal 当前适配器无本人项目绑定 `projectRef`，需真实对象上下文 + 用户明确确认选本人项目；不得统一填测试项目 ID 或把锚点当授权）。
3. HOME 逐卡合格投影与 `countQualifiedCards`（生产无 `G5|visual_stage` 资格与候选，需按专业 Gate 数据生产链产出真实合格数据后再验）。
4. H-04 `public.watch_sessions` 旧三列迁移隔离（studio 修订兼容与权限）、API-081 进度与 WatchGallery/Personal 续看接线、WAT-020 真实媒资字节。
5. 材料资格重验/同项目续办、搜索/通知/提示交互（G-02）、EXP 路径/失效恢复。
6. R4：浏览器桌面/平板/键盘/触屏/减少动态效果/Admin 逐表已实测，仍缺真实读屏软件、真机与 200% 缩放（NOT_VERIFIED / NOT_RUN），R4 不得标整体 PASS。
7. Batch-20 的 8 连接、13 回归、40 Mapping、R4 逐项判定；全部适用必验项通过后才提交 Owner 最终签收。

## 可继承证据与未通过范围

- 生产可继承：部署 `c1535117`；MOH-005 账号级偏好迁移/仓库/路由/面板与 Host 消费（证据 `tasks/results/MAB/STC06_PERSONAL_PREFERENCES_HTTP_VERIFY_20261222.json`、`STC06_PERSONAL_PREFERENCES_UI_VERIFY_20261222.json`、`STC06_PERSONAL_PREFERENCES_UI_RELOAD_VERIFY_20261222.json`）；部署 `90f01ea8` 的 WATCH 公开投影；H-09 7 表 RLS/授权与角色矩阵；备份还原证据 `tasks/results/MAB/STC06_BACKUP_RESTORE_DRILL_20261222_PRE_RLS.json`、`STC06_BACKUP_RESTORE_DRILL_20261222_PRE_PREF.json`；匿名 WATCH 公开投影 0 泄露；Personal 札记正反例；跨用户作品/任务/札记/偏好隔离。
- 生产 NOT_RUN / 未完成：全局墨痕六面真实委托（仅 Studio 可经 Host 新建本人项目委托）、HOME/EXP 真实合格知识投影、材料资格重验、WATCH 进度与 Personal 续接、导出/删除、兴趣/旅程、媒资字节、R4 辅助技术与设备实测。
- 先查[能力快照](CAPABILITY_STATUS.md)，按[PLAN §3.4](tasks/implementation/MAB/PLAN.md)和 B3 §18.6 判定。证据按卡定位[原回执](tasks/implementation/MAB/progress.md)，不重跑无变化的历史批次。
