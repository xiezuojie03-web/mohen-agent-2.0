# CURRENT｜墨痕 2.0 当前工程状态

2026-12-21（UTC+8） · 本轮准备核验基线 `7366f5e702de8d17a77cf3faececa7e56185fd5d`（GitHub main）。

## 当前断点

本地HEAD `028cf3ab`（`git push origin main` 已完成）。当前线上部署 `mohen-agent-2-0-2cvfldhnx-napoles1.vercel.app`（Ready，别名 `mohen-agent-2-0.vercel.app`）。阶段C保持未关闭。

- 波次1已准出：四处代码缺陷 + Batch-09两项Fixture失败 + 原HTTP 21通过/7失败（CI run #225 → 28 passed / 0 failed）已闭合；详见 progress STC-06 Wave-1。
- 波次2已准出：备份/还原/哈希（`PRE_WAVE3` 与当前时点均 PASS）、运行身份/权限/迁移来源/对象字节/Host 等逐项核实并如实登记对象级限制；详见 progress STC-06 Wave-2 与写前段。
- 波次3已产出连续真实生产链证据：对测试项目 `b62fa88e-50ba-4fb2-adb0-e72ef6173fe4`（已有 D00—D05 与 1 条 STORED_VERIFIED 原件）真实 HTTP 完成 research-read（snapshot_hash `7b0ad724…`，L0—L5 覆盖与 gaps）→ dispatch-authorizations（delegation `672012b7-5bb8-4461-b94d-896908a193fc`，6 条回执）→ director-plans（plan `a1750f0f-4224-479b-9a97-10d612d23548`）→ select（A，4 beats）→ works（`931d4ae0-ce89-4509-8cb8-d2d484cba730`）/ CAS 409 / revision 2（`0a5702a8-8f52-4e50-b6dd-4069f8270996`）→ submit **200 `formal:true`**；库内新增 plan G5 `d93d353e-7142-4706-bb50-a1e951cbed0d`、work_revision G5 `0ed57264-b81d-4a30-8fb5-910491f8122c`（机器签发独立登录）与 ST-08 提交快照 `f3eb5939-4bf0-3b85-90fb-20cd05b26488`。期间修复三处真实阻塞：四路由令牌TTL（`127fc79a`）、`mohen_gate_authority` 正文表读策略迁移 `20261221193500`（已应用生产，迁移账 51 条）、机器签发改专用低权限连接池并补齐评审器内容绑定（`028cf3ab`）。快照 `publication_eligible=false`、5 条 gaps（原件媒体权利四动作 unknown + 知识用途 production 非 publication），仅证明「Studio 生产→投稿快照」主链接通；G1-03 幂等/改约束、G1-05/G1-07/G1-09/G1-10 细项本波未全量重放，保留动作级待补证。详见 progress STC-06 Wave-3。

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

1. 波次1已准出：run #225=28 passed/0 failed success，HTTP 7项全部闭合（详见progress Wave-1回执），四处代码缺陷+Batch-09 Fixture+HTTP 7项均已复验通过。
2. 波次2已准出：真实环境与底座核实完成——备份/还原/哈希当前时点演练 PASS，写前 `PRE_WAVE3` PASS；其余底座项复用 G7/G4 当前正式证据，限制项如实登记为对象级限制，不扩大停工、不伪造消除。
3. 波次3连续生产链主链已走通至提交快照（见当前断点与progress Wave-3）；未全量重放的 WP 细项记为动作级待补证，不宣称全部 WP 通过。
4. 下一步进入波次4（Batch-09/16/17，Admin 审核、发布与撤回、WATCH 正式消费）：先基于 `PRE_WAVE3` 之后的真实写入刷新生产备份/还原基线，再沿同一作品 `931d4ae0…`/修订 `0a5702a8…` 做审核决定→发布→WATCH 消费→撤回拒绝；快照 5 条 gaps（媒体权利四动作 unknown、知识用途 production 非 publication）须按对象级真实依赖处理，不得绕过 Gate 或伪造可发布。
5. 波次4完成后再安排Owner受控线上核心闭环体验（检查点，非阶段C准出）；每波按真实证据准出并更新progress/CAPABILITY_STATUS/本文件；阶段C保持未关闭，直至Batch-20适用验收完成并经Owner正式签收。
