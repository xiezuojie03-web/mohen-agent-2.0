# 墨痕 MoHen｜能力状态权威基线

> 本文件是"墨痕开发到现在具备哪些能力、哪些条件已经解决"的唯一权威快照。
> **设立目的**：防止执行方把已经解决、已经验证、已经决策的事项当成缺口，反复提交 Owner 或反复询问。
> **性质**：状态快照，不是施工计划、不是进度日志、不是新决策。事实来源见各条"依据"。与 PLAN/MHKA 的"应该是什么"不同，这里只记"现在已经是什么"。
> **强制读取**：AGENTS §1 将其列为必读。任何执行窗口在判断"某能力是否已解决/是否具备/是否需要提交 Owner"之前，必须先读本文件。这是判断"是否还缺什么"的第一入口，先于 progress 和历史 HOLD 清单。
> **维护责任**：能力状态发生实质变化时才更新（原地替换，不追加历史）；历史过程仍进 progress。

---

## 1. 已具备且已验证的能力（不要再当缺口提出）

### 1.1 底座、身份与授权边界
- 账号体系、注册/登录/会话/登出、邀请码、账户状态投影均已实现；登出服务端撤销按既有开关与迁移如实表达。（依据：progress STC-06 Batch-04）
- 五条跨 Owner 入口已收紧为 Owner-only，旧 `roles[]` 的 Operator 跨 Owner 旁路已阻断。（依据：STC-06 Batch-01）
- 岗位/权责/账户三层模型：同一自然人可兼任多岗位，岗位与 Grant 分别定义、授权、审计、撤回。（依据：MHKA-00 §1.1、§2；MAB-OWNER-GOV-20261221-01）

### 1.2 真实数据生产链（M3 D 链）
- D00—D05 经 `run.mjs` 真实端到端落库，候选一律 UNASSESSED 待门签；6 个 M5 方法唯一绑定，其余 57 个显式 HOLD（无 `TO_VERIFY_IN_M0` 残留）；适配器指向真实私有证据适配器。（依据：progress M3 D链批次回执）
- D01 消费前必须取得 G0 批准的 method_plan 并逐条自洽校验，缺批准即失败关闭。（依据：progress `D01_METHOD_PLAN_CONSUMPTION_PROVEN` 回执）

### 1.3 独立 Gate 与资格链（**已解决，反复提出是错误的**）
- **独立 Reviewer 身份已配置**：Owner 登记为唯一 Reviewer，G0—G5 绑定 + 专用 signer 登录 `mohen_gate_signer_m5_owner`；`VERIFY_3_ROLE_OWNER_SIGNER PASS`。（依据：progress「核查更正：独立Reviewer与专业Gate早已解决」回执；原始验证工具名与细节见历史归档 `tasks/implementation/MAB/LOCAL-BUILD-LEDGER.md`，该文件仅作历史追溯、非当前施工记录入口）
- **G0—G5 独立签发已跑通**：规则评审器逐阶段签发，G0 `00ef6451…`、G5 `c1792c87…` 等；非 Producer/Operator 自签。（依据：progress 同上回执）
- **当前资格消费已验证**：`qualification_allows` 逐请求 true；`current_qualification_is_valid` / `read_gate_stage_qualification` / `revoke_gate_qualification` 函数齐全。（依据：progress 同上回执；2026-12-21 生产库只读实测）
- **撤权与精准失效已验证**：`revoke_gate_qualification` 生效；`VERIFY_5M_ALL_PASS`——重签后真实作品出现、撤权后立即消失、再签立即恢复。（依据：progress 同上回执）
- **负例已验证**：Producer/Operator 代签被拒（42501），旧 PASS/错 consumer 不复活。（依据：progress 同上回执）
- **生产库实配**：Reviewer 绑定 56 条、Gate 服务凭据 14 条。（依据：2026-12-21 生产库只读实测）
- 结论：**"需要独立 Reviewer / 专业 Gate 才能跑真实闭环"不是缺口**。此能力 2026-11 已具备并验证。

### 1.4 受控 Provider（M4）
- 正道解阻断、真实派发/费用/Receipt 闭环，句柄与 Studio grant 双通道；无句柄/无 grant 恒阻断。（依据：progress M4 批次回执，`VERIFY_4_ALL_PASS`）

### 1.5 资产、权利、作品与工作面
- 13 类 Asset 真源、Revision/CAS/UseEvent、`origin_task_id` 快照透传、九动作权利词典（缺失一律 unknown）已接线。（依据：STC-06 Batch-06）
- 过期 GateAudit 应用层与数据库同判（`valid_until` 过期不复用）；EXP 可信上下文注入、裸字符串关系边降格为 `UNVERIFIED_STRING_EDGE`/`UNKNOWN`。（依据：STC-06 Batch-09、Batch-14）
- HOME Feed 四态 fail-closed、Personal 授权状态可见与 Tags、札记展开已实现。（依据：STC-06 Batch-13、Batch-10）
- 以上均有隔离测试：18 个 STC-06 测试文件共 121 项全通过，`tsc --noEmit` 退出码 0。（依据：main 提交 `64806ee4`）

### 1.6 交付与工程状态
- MAB 第五步完整依据已一次性交付 STC-06；Batch-00—20 全部执行并登记；远程 `main` 已同步，本地与远端一致。
- STC-06 是"本地源码级执行 + 隔离测试"层，不构成生产运行 PASS——这是证据分层，不是能力缺失。

---

## 2. 已决策、不再提交 Owner 的事项

- 单人运作最高原则；Owner 单一账户；Owner 可兼任多岗位；不虚构第二自然人/第二账户。（MAB-OWNER-GOV-20261221-01）
- 项目内部复核采用 AI 辅助独立技术复核 + Owner 最终验收，不要求第二自然人。（SECURITY §14.3.2）
- 专业 Gate（G0—G5）的独立签发与作品作者自审限制继续有效，但**已按真实合格主体配置完成**，见 §1.3。
- 唯一体验目标 = 线上生产可访问的真实闭环；本地/Demo/静态只是验证手段。
- 真实环境只读核验、测试账户与测试项目、备份/还原/哈希、必要迁移、RLS/GRANT 策略配置、Provider 真实调用及费用、部署到线上：Owner 已给出持续专项授权。
- 上述两项完整记录见 `tasks/implementation/MAB/OWNER_WORKING_AGREEMENT.md` §6 与 AGENTS §6 指针。
- **执行方禁止将本节事项再次提交 Owner 决策或询问。**

---

## 3. 当前真实缺口（技术/数据状态，执行方按专业链处理，不提交 Owner）

> 这些是"现在还没做到"的客观状态，不是能力缺失，也不是决策问题。按持续授权由执行方处理，只在证据/授权确实不足时记录 HOLD。

- **资格续签**：6 个发布指针当前无有效 watch 资格；G5/watch 一条 `valid_until=2026-12-12` 已过期。属重新签发动作，签发能力见 §1.3。（2026-12-21 生产库只读实测）
- **H-09**：11 张业务表 RLS 关闭（清单与 B3 逐表吻合）；部分表有 policy 但 RLS 关闭时不生效。需按 Security/DB Owner 策略矩阵 + 正反测试后启用。
- **H-04**：WATCH 会话隔离迁移 `202611020900_kad1_watch_revision_isolation` 仍不在生产迁移账；两条历史行 `LEGACY_UNATTRIBUTED` 不得回填。
- **GL-013**：ProductLevel 权威来源未解决，HOM-013/C-07 的 HOME→Studio 入口局部 HOLD，不扩大到 C-01/C-02。
- **H-13 / H-18**：EXP 逐边证据回链、真实空间数据（生产主张/关联/空间适用证据为 0，PostGIS 未安装）保留专业 HOLD。
- **XWK-009 B 线**：WATCH→Personal Live Adapter 仍 NOT_CONNECTED。
- **R-12 / 阶段 C**：真实浏览器/多视口/键盘/读屏/触屏回归 NOT_RUN；跨面 C-01—C-08 与 R-01—R-13 真实回归、生产 Gate 签发、Owner 最终签收未完成，阶段 C 不关闭。
- **WP-G7-06**：Vercel 部署源包安全 HOLD / NOT_READY；清洁源包、完整Manifest与部署后回读未完成。
- 完整原始 HOLD 清单见 B3 §11.8.7 专业 HOLD 登记与各 WP 正式报告；本节只列当前仍成立的真实缺口。

---

## 4. 仍需 Owner 保留权的唯一范围

仅以下事项才提交 Owner，其余一律由执行方按专业合同判断：
1. 新增产品方向、功能行为、用户体验或业务规则取舍；
2. 产品权利/授权政策、公众开放范围变更；
3. 单人运作裁决未覆盖的新治理事项；
4. 阶段成果与最终验收的正式签收。

---

## 5. 依据与维护

- 权威顺序：MHKA-00 §1.1/§2 → MAB-OWNER-GOV-20261221-01 → SECURITY §14.3.2 → PLAN §3.4/§4.2 → AUTHORITY_INDEX → 本文件 → progress / 各 WP 正式报告。
- **职责边界**：本文件只做能力判定（结论式），不记录施工过程。施工记录统一在 `tasks/implementation/MAB/progress.md`（追加式过程证据账），不再以 `LOCAL-BUILD-LEDGER.md` 作为施工记录载体；后者仅保留为历史施工台账，不作为当前施工记录或能力判定的依据。
- 本文件不复制原始证据全文；需要施工过程细节时回读 progress，需要能力判定结论时以本文件为准。
- 能力状态变化（新增已验证能力、缺口解除或新增）时原地更新本文件对应条目，并在 progress 留痕。
