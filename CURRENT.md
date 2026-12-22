# CURRENT｜墨痕 2.0 当前工程状态

2026-12-22（UTC+8） · GitHub main 核验基线 `9bfb87bd7c668170a7ade0fb562d3ae5efb48873`（同步后 `origin/main` 无新提交），本轮本地工程提交见[原回执](tasks/implementation/MAB/progress.md)末条；未部署、未写生产库。

## 当前断点

**STC06_IMPLEMENTATION_IN_PROGRESS / STC06_INTEGRATION_ACCEPTANCE_NOT_READY**。阶段C未关闭，暂不提交Owner最终签收。MAB已交付，旧波次回执保留为分项证据。

本地连续施工中（STC06-HOST-20261222 生效）：已完成全局墨痕 Live 接线工程实施（preview→确认→既有 M5 研究任务→status/events 投影→TaskReceipt/检查点/幂等/重连/无权清理；六面订阅同一 store；status/events/resume 私有 no-store 与 Owner-only）；并已修匿名 WATCH 公开出处泄露（服务端白名单投影剔除内部标识/文件名/UUID，studio 出处改取面向读者的著录位置与版本）、Personal 札记清空/免手填UUID（清空正文明确拒绝并提示，新建改为选择本人作品精确修订）与 G5 应用层残留日历过期条件（改为委托权威 `control.current_qualification_is_valid`）。隔离单测 179 文件 1303 项（含隔离库真实 SQL 执行）、web typecheck/build 通过。仅 Studio 可经全局墨痕新建本人项目发起委托；HOME/EXP/Admin/WATCH/Personal 适配器尚无本人项目绑定 `projectRef`，Live 委托按规则拒绝。生产真实验证、部署与六面协作实测 **NOT_RUN**，G-04/G-05/C-06 尚无生产通过证据。MOH-005、PER-022/023 决策已接受，不重问。

## 下一动作

按[整改指引 §3](tasks/results/MAB/STC-06/REMEDIATION.md)继续剩余工程：各面最小合法情境与协作正反例、H-09 RLS/权限逐表复核、搜索/通知/提示交互、材料资格重验、匿名参考资料内部文件名收紧、HOME/EXP 真实投影、Personal 偏好与导出删除、H-04 watch_sessions、R4 平板桌面与辅助技术实测；具备环境后执行真实生产验证并再次核验远端后写回 main。完成 Batch-20 前不进入最终签收。

## 可继承证据与未通过范围

- 已有Studio、Admin、WATCH的生产分项证据，旧测试项目两件作品分别覆盖发布消费和撤回重发。不能替代本轮同一新项目、同一作品修订的完整正反例。
- 唯一Host Live 接线已实施并有隔离单测证据；真实输入到 M5 执行、回执与恢复的生产实测未做。HOME逐卡、EXP路径、WATCH进度、个人续接和授权、公开出处字段与消费资格、数据库隔离、备份范围及辅助技术等仍需按对象施工或复验。
- 先查[能力快照](CAPABILITY_STATUS.md)，按[PLAN §3.4](tasks/implementation/MAB/PLAN.md)和B3 §18.6判定。证据按卡定位[原回执](tasks/implementation/MAB/progress.md)，不重跑无变化的历史批次。
