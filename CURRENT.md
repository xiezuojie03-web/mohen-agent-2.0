# CURRENT｜墨痕 2.0 当前工程状态

2026-12-21（UTC+8） · 本轮准备核验基线 `7366f5e702de8d17a77cf3faececa7e56185fd5d`（GitHub main）。

## 当前断点

MAB第五步已完成一次性交付；本地执行方已记录Batch-00—20共21条回执，并在提交 `64806ee4230e9fdaeda91781d7bdb111cc0c94be` 写回main。后续治理提交已将能力状态快照纳入必读入口。当前不是“等待本地接收/重新执行Batch-00”的状态。

一次性差异同步已完成：本地HEAD从审计基线 `7366f5e702de8d17a77cf3faececa7e56185fd5d` 快进到最新main `7db8a05825a15049d4046463e09792106a6e991e`（5提交，仅审计后新增/修改差异，保留本地成果）。

STC-06波次1已施工并已提交推送：审计四处代码缺陷（Batch-09 SQL注释、Batch-13 HOME聚合、Batch-07导演读回、Batch-04通知重试）源码层修复并有隔离行为测试；Batch-09两项Fixture失败定点复核为代码回归（四个发布链业务函数残留日历过期判断），新增迁移 `20261221170000_stc06_content_bound_formal_chain.sql` 改为委托权威内容绑定判定，已应用到两隔离库并复跑通过。full-suite 172 files/1243 tests PASS（连续2次）、官方 `pnpm test` 串行隔离路径 1277/1279 PASS（2项mail失败与STC-06无关）、`pnpm -r typecheck` PASS、隔离fixture guard PASS。21文件变更已提交为 `1cf8e245944f05ecab1c00231f0c726b3bc16629` 并推送 origin/main，HEAD由 `7db8a058...` 前进到 `1cf8e245...`。推送触发 MAB M1 isolated HTTP CI run #210（`https://github.com/xiezuojie03-web/mohen-agent-2.0/actions/runs/50762968906`），用于复验原7项HTTP失败，状态 In progress、结果待回读；此前DEFERRED_ENV系本机Windows无Linux socket所致，已改由CI的ubuntu-24.04容器承担，非产品缺陷。仍缺HTTP/Live层复验结论及波次2—7真实运行证据；详见 `tasks/results/MAB/STC-06/REMEDIATION.md` 与progress STC-06 Wave-1回执。

## 有效依据

- [能力状态权威快照](CAPABILITY_STATUS.md)：当前已具备/已验证能力、已决策事项、真实技术缺口与Owner保留权的唯一权威快照；先读它，禁止把已验证能力或已决策事项当缺口重复提出。
- [STC-06独立审计问题定点纠偏与本地连续施工指引](tasks/results/MAB/STC-06/REMEDIATION.md)：审计整改导航和本地连续施工约束，不是第二套施工计划。
- [PLAN](tasks/implementation/MAB/PLAN.md) V6.26 §3.4、§4.2；[B3](tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md) V1.71；原STC-06 Batch-00—20继续有效。
- [AGENTS](AGENTS.md)、[执行协议](tasks/implementation/MAB/TASK_EXECUTION_PROTOCOL.md)、[AUTHORITY_INDEX](tasks/implementation/MAB/AUTHORITY_INDEX.md)按各自权威职责适用。

## 必须保留的限制

1. 四处审计缺陷和7项HTTP失败须按REMEDIATION逐项修复/复验；121项隔离测试通过不能替代这些行为验收。
2. Host真实任务链、C-01—C-08、R-01—R-13、40项Mapping适用结果及R4可访问性尚无完整最终验收证据。
3. H-09、H-04、GL-013、H-13/H-18、XWK-009及WP-G7-06等限制按CAPABILITY_STATUS、B3和原专业责任逐项生效；不得扩大为全局停工或未经证据解除。
4. 6条历史PublishedPointer当前无有效WATCH消费资格，不等于独立Gate签发能力缺失；不得将历史指针直接当作可消费作品。

## 当前下一动作

1. 波次1收尾：run #210 已回读=21 passed/7 failed（与基线一致，四处代码修复无回归），7项根因已定位为测试准备/定位器失配（WATCH5须点作品卡片选中、Studio委托label变更、Admin知识资产入口更名），已按真实界面修3个测试文件并保留全部行为断言；下一步提交推送触发新一轮CI，拿到7项全通过日志前不宣称成功、不伪造通过。
2. 波次2起按真实依赖连续推进：真实环境与底座（Batch-01—04）、Studio真实生产、Admin/WATCH发布消费、HOME/EXP、Personal/Host、全平台集成与Batch-20 Owner验收准备。
3. 波次4完成后安排Owner受控线上核心闭环体验（检查点，非阶段C准出）。
4. 每波按真实证据准出并更新progress/CAPABILITY_STATUS/本文件；阶段C保持未关闭，直至Batch-20适用验收完成并经Owner正式签收。
