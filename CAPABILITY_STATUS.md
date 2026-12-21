# 墨痕 MoHen｜能力状态权威基线

> 本文件是“墨痕开发到现在具备哪些能力、哪些条件已经解决”的唯一权威快照。
> **设立目的**：防止执行方把已经解决、已经验证、已经决策的事项当成缺口，反复提交 Owner 或反复询问。
> **性质**：状态快照，不是施工计划、不是进度日志、不是新决策。事实来源见各条“依据”。与 PLAN/MHKA 的“应该是什么”不同，这里只记“现在已经是什么”。
> **强制读取**：AGENTS §1 将其列为必读。任何执行窗口在判断“某能力是否已解决/是否具备/是否需要提交 Owner”之前，必须先读本文件。这是判断“是否还缺什么”的第一入口，先于 progress 和历史 HOLD 清单。
> **维护责任**：能力状态发生实质变化时才更新（原地替换，不追加历史）；历史过程仍进 progress。

---

## 1. 已具备且已验证的能力（不要再当缺口提出）

### 1.1 底座、身份与授权边界
- 账号体系、注册/登录/会话/登出、邀请码、账户状态投影均已实现；登出服务端撤销按既有开关与迁移如实表达。（依据：progress STC-06 Batch-04）
- 五条跨 Owner 入口已收紧为 Owner-only，旧 `roles[]` 的 Operator 跨 Owner 旁路已阻断。（依据：STC-06 Batch-01）
- 岗位/权责/账户三层模型：同一自然人可兼任多岗位，岗位与 Grant 分别定义、授权、审计、撤回。（依据：MHKA-00 §1.1、§2；MAB-OWNER-GOV-20261221-01）

### 1.2 真实数据生产链（M3 D链）
- D00—D05 经 `run.mjs` 真实端到端落库，候选一律 UNASSESSED 待门签；6 个 M5 方法唯一绑定，其余 57 个显式 HOLD（无 `TO_VERIFY_IN_M0` 残留）；适配器指向真实私有证据适配器。（依据：progress M3 D链批次回执）
- D01 消费前必须取得 G0 批准的 method_plan 并逐条自洽校验，缺批准即失败关闭。（依据：progress `D01_METHOD_PLAN_CONSUMPTION_PROVEN` 回执）

### 1.3 独立 Gate 与资格链（已解决，反复提出是错误的）
- **独立 Reviewer 身份已配置**：Owner 登记为唯一 Reviewer，G0—G5 绑定 + 专用 signer 登录 `mohen_gate_signer_m5_owner`；`VERIFY_3_ROLE_OWNER_SIGNER PASS`。（依据：progress“核查更正：独立Reviewer与专业Gate早已解决”回执）
- **G0—G5 独立签发已跑通**：规则评审器逐阶段签发，G0/G5正式回执存在；非 Producer/Operator 自签。（依据：progress 同上回执）
- **当前资格消费已验证**：`qualification_allows` 逐请求 true；`current_qualification_is_valid` / `read_gate_stage_qualification` / `revoke_gate_qualification` 函数齐全。（依据：progress 同上回执；2026-12-21生产库只读实测）
- **撤权与精准失效已验证**：`revoke_gate_qualification` 生效；重签后作品出现、撤权后立即消失、再签立即恢复。（依据：progress 同上回执）
- **负例已验证**：Producer/Operator代签被拒，旧PASS/错consumer不复活。（依据：progress 同上回执）
- 结论：**“需要独立Reviewer / 专业Gate才具备签发能力”不是当前建设缺口。** 不得要求虚构第二自然人或第二账户。具体作品/修订/消费者当前是否持有有效资格，仍须逐对象实时核验。

### 1.4 受控 Provider（M4）
- 正道解阻断、真实派发/费用/Receipt闭环，句柄与Studio grant双通道；无句柄/无grant恒阻断。（依据：progress M4批次回执，`VERIFY_4_ALL_PASS`）

### 1.5 资产、权利、作品与工作面
- 13类Asset真源、Revision/CAS/UseEvent、`origin_task_id` 快照透传、九动作权利词典（缺失一律unknown）已接线。（依据：STC-06 Batch-06）
- 过期GateAudit应用层与数据库同判（`valid_until`过期不复用）；EXP可信上下文注入、裸字符串关系边降格为 `UNVERIFIED_STRING_EDGE`/`UNKNOWN`。（依据：STC-06 Batch-09、Batch-14）
- 独立审计四处代码缺陷（Batch-09投稿资格SQL注释、Batch-13 HOME混合专题聚合、Batch-07导演方案读回一致性、Batch-04通知分页重试）已在源码层修复并有"原缺陷可复现、修复后通过"的隔离行为测试；正式发布链另修复四个业务函数残留的日历过期判断，改为委托权威 `current_qualification_is_valid`（内容绑定、不按日历过期）。证据：STC-06 Wave-1 progress 回执、`tests/unit/stc06-w1-*`、full-suite 1243 tests PASS、`pnpm -r typecheck` PASS。（依据：progress STC-06 Wave-1）
- 上述修复已有隔离库源码/行为层证据，并在 CI 的认证 HTTP + Chromium 真实浏览器套件 run #225 达成 28/28（含从真实投稿入口走通的 ST-01 链路）；该结果属隔离合成实例，仍不等于生产/线上真人验收，不得据此宣称 Live/Production 能力通过。（依据：progress STC-06 Wave-1 回执）
- **Studio 真实生产到投稿快照主链已在生产验证**：测试项目 `b62fa88e-50ba-4fb2-adb0-e72ef6173fe4` 经真实 HTTP 完成显式外发委托→研究读取→导演方案/选案→作品与 Revision 2（CAS 冲突 409、正确提交 200）→plan G5（`d93d353e-7142-4706-bb50-a1e951cbed0d`）/work_revision G5（`0ed57264-b81d-4a30-8fb5-910491f8122c`，机器签发独立登录 `mohen_gate_signer_m5_machine`）→ST-08 提交快照（`f3eb5939-4bf0-3b85-90fb-20cd05b26488`，`formal:true`）。快照 `publication_eligible=false`、gaps 5 条（媒体 display/download/adapt/redistribute 权利 unknown；知识用途为 production 非 publication），只证明「Studio 生产→投稿快照」主链接通，不等于审核/发布/WATCH 消费或可发布。证据：progress STC-06 Wave-3；生产迁移账新增 `20261221193500`。（依据：progress STC-06 Wave-3）

### 1.6 交付与工程状态
- MAB第五步完整依据已一次性交付STC-06；Batch-00—20均有执行回执；远程main已接收后续治理更新。
- STC-06已完成本地源码级施工与隔离测试，但独立审计判定未达到最终准出；阶段C保持未关闭。

---

## 2. 已决策、不再提交 Owner 的事项
- 单人运作最高原则；Owner单一账户；Owner可兼任多岗位；不虚构第二自然人/第二账户。（MAB-OWNER-GOV-20261221-01）
- 项目内部复核采用AI辅助独立技术复核 + Owner最终验收，不要求第二自然人。（SECURITY §14.3.2）
- 专业Gate（G0—G5）的独立签发与作品作者自审限制继续有效，且签发能力已按真实合格主体配置完成，见§1.3。
- 唯一体验目标=线上生产可访问的真实闭环；本地/Demo/静态只是验证手段。
- 真实环境只读核验、测试账户与测试项目、备份/还原/哈希、必要迁移、RLS/GRANT策略配置、Provider真实调用及费用、部署到线上：Owner已给出持续专项授权。
- 已正式接受的PD-02、PD-03、PD-08按B3 §11.7.12—§11.7.13及SECURITY/API/PERSISTENCE对应合同的现行正文继承；不得因Batch旧状态、技术未实现或新窗口重新提交同一决策。
- 上述事项按 `OWNER_WORKING_AGREEMENT.md` §6 与AGENTS §6执行。执行方禁止将本节事项再次提交Owner决策或询问。

## 3. 当前真实缺口（技术/数据状态，执行方按专业链处理，不提交 Owner）
> 以下状态以2026-12-21独立审计HEAD 7366f5e为基线；后续修复只有在新证据成立后才能更新。

- 四处代码缺陷：已在源码层修复并有隔离行为证据；其中投稿资格链的机器签发与 RLS 读取缺陷已在真实生产 HTTP 投稿路径修复并走通到 ST-08 提交快照（见§1.5）。仍不等于审核/发布/WATCH 全闭环或线上真人验收。
- **认证HTTP验收**：已闭合——独立套件原21通过/7失败，经定位器/等待条件修复（保留全部行为断言、未改产品行为）在 CI run #225（commit `dcb52418`）达成 **28 passed / 0 failed success**（隔离合成实例 + Chromium 真实浏览器）；本机 Windows 无 `/workspace/` socket 的 DEFERRED_ENV 已由 CI ubuntu-24.04 容器承担，非产品缺陷。此为隔离合成实例结果，不等于生产线上真人验收。Batch-09两项本地隔离Fixture失败（投稿资格/发布）已定点复核为代码回归（四个业务函数残留日历过期判断），已修复并复跑通过（mab-m5-formal-chain-wiring 4/4 + 内容绑定回归4项）。
- **Host与跨面真实链**：Live Host曾固定为NOT_CONNECTED；C-01—C-08及R-01—R-13缺完整真实运行证据；40项Mapping需按Batch-20逐项关联当前修订与证据。
- **同一真实作品闭环**：Studio→真实 HTTP→资格链→ST-08 投稿快照主链已在生产测试作品走通（见§1.5）；但同一作品后续审核决定（ST-09）、发布指针（ST-09/WATCH）、撤回拒绝与 WATCH 消费尚未验证，不能宣称整条闭环完成。
- **环境与数据限制**：H-09（11张业务表RLS关闭）、H-04（WATCH会话迁移未入生产账）、GL-013、H-13/H-18、XWK-009及WP-G7-06源包安全HOLD等，按B3和原专业合同逐项处理；仅约束其真实影响动作。备份/还原/哈希已于 2026-12-21 当前时点刷新演练 PASS（生产自管 Schema 135 表逐表一致、dump SHA256 `ee4f9f1d…`、迁移账 50 条一致；证据 `tasks/results/MAB/STC06_BACKUP_RESTORE_DRILL_20261221.json`），写前又留 `PRE_WAVE3`（dump SHA256 `15a1debe…`、迁移账 50 条）；Wave-3 生产写入发生在 `PRE_WAVE3` 之后，下一波写前须重新刷新；不证明 Storage 对象字节/PITR/原地恢复。
- **WATCH资格状态**：2026-12-21只读核查时6条历史PublishedPointer均无当前有效watch资格；这属于具体指针/资格数据状态，不代表G5独立签发能力缺失。不得直接将旧指针视为可消费作品或统一续签。

## 4. 仍需 Owner 保留权的唯一范围
仅以下事项才提交Owner，其余由执行方按专业合同判断：
1. 新增产品方向、功能行为、用户体验或业务规则取舍；
2. 产品权利/授权政策、公众开放范围变更；
3. 单人运作裁决未覆盖的新治理事项；
4. 阶段成果与最终验收的正式签收。

## 5. 依据与维护
- 权威顺序：MHKA-00 §1.1/§2 → MAB-OWNER-GOV-20261221-01 → SECURITY §14.3.2 → PLAN §3.4/§4.2 → AUTHORITY_INDEX → 本文件 → progress/各WP正式报告。
- **职责边界**：本文件只做能力判定（结论式），不记录施工过程。施工记录统一在 `tasks/implementation/MAB/progress.md`（追加式过程证据账）；`LOCAL-BUILD-LEDGER.md`仅作历史追溯。
- 本文件不复制原始证据全文；施工过程细节查progress，能力判定以本文件为准。
- 能力状态变化时原位更新本文件对应条目，并在progress留痕。
