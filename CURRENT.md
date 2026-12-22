# CURRENT｜墨痕 2.0 当前工程状态

2026-12-22（UTC+8）· 本轮自 main `4fc44353`（云端施工体系校准）本地连续施工，已推送提交 `5bf1e939`；当前生产部署 `mohen-agent-2-0-gwswg751n-napoles1`（别名 `mohen-agent-2-0.vercel.app`，READY）。生产库迁移账 60 条（本轮应用 `20261222180000`，写前备份还原演练 `PRE_WATCH_END` PASS）。

## 当前断点

**STC06_IMPLEMENTATION_IN_PROGRESS / STC06_INTEGRATION_ACCEPTANCE_NOT_READY**。阶段C未关闭，不提交Owner最终签收。

**Batch-06｜主项目D00动态执行受阻。** 项目 `ca12b00c-34df-4b15-a650-7876d3af69fe`，任务 `0b287f41-7d06-4702-9b52-4e896ad88ce6`，原件 84f942a5…，作品 667253ab…，运行 `d7e37393-d1c8-433d-9efa-ff499a96a21a`。批准已登记，领取动态令牌返回403（EXECUTION_DYNAMIC_TOKEN_REJECTED → CLOUD_EXECUTOR_PROCESS_FAILED）。本轮复核 `mohen-d00-authority`/`mohen-gate-signer` 线上响应仍为旧版，现有 Vercel 令牌对两个项目仍 404/403，无部署权。主站READY不能证明两服务已更新。

**本轮增量（Batch-12 / Batch-17，提交 `ac59c1b9`，生产部署 `mohen-agent-2-0-eu6rzartg-napoles1`）：** ① WAT-010 慢恢复竞态已修：恢复 GET 晚于手动切章时保留用户所选章节并如实提示（`decideWatchRestore`），生产 Playwright/Chromium 复验（延迟 3.5s GET + 先点第 3 章）通过，`已保留你刚选择的章节`，并保存 `playhead=2/row_version=13`；② PER-022/PER-023 范围闭合：P-03 六表（兴趣主题/候选/关系、Resume、旅程、领域事件）纳入导出类别 `personal_experience`、删除预览计数与受控删除函数（迁移 `20261222170000`，新增 skip 类别 `EXPERIENCE`，事件触发器仅在受控删除上下文放行本人 DELETE）；隔离库 8/8 PASS、写前备份还原演练 `PRE_P03_ED` PASS（152 表、dump SHA256 `9ebb453b…`）、生产迁移已应用并回读、生产只读预览核验 PASS。阶段C未准出，D00 外部阻断保持；其余 §3 项继续按原卡推进。

**本轮增量（Batch-17 / WP-G6-04，提交 `d9df5506`，生产部署 `mohen-agent-2-0-3xom76g6l-napoles1`）：** WATCH 来源 Resume 适配（PER-010/XWK-010 主、PER-008 联动）。数据访问层新增 `resolveWatchResumeCheckpoint`/`isValidWatchCheckpoint`/`verifyExternalCheckpoint`，源适配器注册表启用 WATCH（EXP/STUDIO 仍 `SOURCE_NOT_READY`），`watch-session-repository.mjs` 新增 `listOwnProgress`；Route 注入 `createWatchResumeVerifier`（先 `listWatchEligible()`+`isWatchEligibleRevision` 重核发布资格，再经 WATCH 正式 Checkpoint 服务 `readProgress` 核对本人/精确作品修订/设备作用域/行版本，不直连 `watch_sessions`、不写源表）；新增 `GET /api/personal/resume/watch-sources`；Personal「继续体验」面板支持 WATCH 来源创建（仅 Checkpoint 引用，不含 playhead/chapter_ref）、恢复与返回锚点链接（`/watch?work=…&revision=…`）。全量单测 188 文件 1434 项 PASS、typecheck PASS；隔离库 9/9 PASS（`STC06_PERSONAL_RESUME_WATCH_ISOLATED_VERIFY_20261222.json`）；生产真实验证 verdict true（`STC06_17_PERSONAL_RESUME_WATCH_PROD_VERIFY_20261222.json`：QA 测试账号对其测试作品创建/恢复/返回锚点，负例错版本 409 不落库，测试 Resume 已软删除，观看进度未变）。PER-009/PER-011 未做；C-05 其余个人行为仍禁用；D00 外部阻断保持。

**本轮增量（Batch-17 / WP-G3-02，提交 `5bf1e939`，生产部署 `mohen-agent-2-0-gwswg751n-napoles1`）：** WAT-017 / WAT-019 / XWK-015 观看会话结束状态与幂等回执（迁移 `20261222180000`，迁移账 60）。`public.watch_sessions` 增 `session_state`（ACTIVE/ENDED）、`ended_at`、`completion_state`（NOT_MARKED/USER_MARKED_COMPLETE）、`exit_reason`，唯一约束改为仅覆盖 ACTIVE 的部分唯一索引（ENDED 历史与新 ACTIVE 并存）；新建 append-only `public.watch_session_mutation_receipts`（唯一 `(owner_user_id, idempotency_key)`，最小快照不含 playhead/chapter_ref，Runtime 仅 SELECT/INSERT，触发器拒绝 UPDATE/DELETE/TRUNCATE）。Repository/Route：`action` 支持 `SAVE_POSITION`（默认）与 `END_SESSION`（必须带 `expected_version`+幂等键），END_SESSION 同事务写最终位置、`ended_at`、ENDED、`USER_END`、`completion_state='NOT_MARKED'` 与回执；同键回放原结果（`replayed_without_progress:true`）、异摘要 409 `IDEMPOTENCY_KEY_REUSED`；ENDED 后 SAVE_POSITION 缺版本 409 `SESSION_ENDED`、旧版本 409 `VERSION_CONFLICT`、`expected_version=0` 视为显式继续并新建 ACTIVE；`MARK_COMPLETE` 未授权不接受。`WatchGallery` 新增显式「结束本次体验」/「继续观看」按钮与提示（无 `sendBeacon`/`beforeunload` 结束推断）；Personal Resume WATCH 来源对 ENDED 返回 `CHECKPOINT_INVALID` 且来源列表排除 ENDED。全量单测 189 文件 1443 项 PASS、typecheck PASS；隔离库 **10/10 PASS**（`STC06_WATCH_SESSION_END_ISOLATED_VERIFY_20261222.json`）；写前备份还原演练 `PRE_WATCH_END` **PASS**（152 表、dump SHA256 `495fb532…`）；生产迁移已应用回读；生产真实验证 **verdict true**（`STC06_17_WATCH_SESSION_END_PROD_VERIFY_20261222.json`：`end_probe` 作用域全链路 + 默认作用域真实点击结束/继续；生产 `default` 作用域终态为原行 ENDED v15 + 新 ACTIVE v2，`end_probe` 留 2 条 ENDED 历史行）。

## 当前唯一主施工Batch

**Batch-01｜对象授权与两组受限操作。** Batch-00仅完成一次性差异同步，按现有状态记录视为已完成。Batch-01至Batch-20均不得因历史上曾有局部代码实现、生产验证或跨卡施工记录而推定整卡准出；当前重新按唯一顺序逐卡收口。

此前Batch-12、Batch-17已有的局部实现、迁移、测试及生产证据全部保留，作为未来推进到对应Batch时的可继承成果；它们不代表Batch-12或Batch-17整卡准出，也不授权当前继续施工这些卡。Batch-06的D00动态令牌403及独立服务部署权限问题保留在Batch-06原卡，尚未到达该卡，不构成Batch-01当前施工阻断。

## 下一动作

1. 从Batch-01开始，按[01原卡](tasks/results/MAB/STC-06/Batch-01.md)逐项核验五个受限入口、主体与岗位、Grant、暂停/恢复、幂等和跨项目隔离。
2. 先继承已有guardRoute、getSession及岗位判断实现和原复核证据；对原卡标记HOLD或PASS_WITH_LIMITATIONS的施工承接项，逐项核当前实际差额。拒绝路径通过不能替代同主体合法允许的正向证据。
3. 只完成Batch-01范围内的实现、测试、授权内验证及证据回执。若本卡适用必验项存在真实阻断，完成本卡其他可执行动作后停止全部后续Batch施工；不得转做Batch-02或任何其他卡。
4. Batch-01按原卡全部适用条件正式整卡准出后，下一张唯一允许启动的卡为Batch-02。后续严格按README及PLAN固定顺序逐卡推进。

**历史断点纠正：** 此前CURRENT曾将Batch-06写为当前施工卡，是沿用历史跨Batch施工断点；该状态不符合本轮刚确立的“除00外逐卡完成、逐卡准出”组织方式，现已纠正为Batch-01。Batch-06不得再被当作当前施工入口。

## 可继承证据与未通过范围

- 继承既有Host→M5、预算对账、D00授权正反例、重开续作、第14版恢复、并发保护、预检与资格拒绝。409 g4_dependency_required 证明拦截，未完成投稿。版本以回读为准。既有迁移、RLS、偏好、札记及R4分项按原证据复用。
- 本轮新增证据：`tasks/results/MAB/STC06_P03_EXPORT_DELETE_ISOLATED_VERIFY_20261222.json`（8/8）、`STC06_BACKUP_RESTORE_DRILL_20261222_PRE_P03_ED.json`（152 表 PASS）、`STC06_12_WAT010_P03_PROD_VERIFY_20261222.json`（生产浏览器 WAT-010 + P-03 导出/删除只读预览 PASS）、`STC06_PERSONAL_RESUME_WATCH_ISOLATED_VERIFY_20261222.json`（隔离库 9/9 PASS）、`STC06_17_PERSONAL_RESUME_WATCH_PROD_VERIFY_20261222.json`（生产 WATCH Resume 创建/恢复/UI 返回锚点 verdict true）、`STC06_WATCH_SESSION_END_ISOLATED_VERIFY_20261222.json`（隔离库 10/10 PASS）、`STC06_BACKUP_RESTORE_DRILL_20261222_PRE_WATCH_END.json`（152 表 PASS、dump SHA256 `495fb532…`）、`STC06_17_WATCH_SESSION_END_PROD_VERIFY_20261222.json`（生产 END_SESSION 全链路与 UI 真实点击 verdict true）。P-03 生产正向写入与三面板浏览器逐项点击仍 NOT_RUN（隔离库 + 生产只读核验）。
- 生产证据分界（含已通过与待验动作）：生产正向导出下载/撤销/到期清理与真实删除（仅隔离库验证，生产只读零副作用）；Personal 导出/删除面板与 P-03 兴趣/继续体验/旅程三面板均未在生产浏览器逐项点击（继续体验面板的 WATCH 来源创建/恢复已生产浏览器单路径实测，详见本轮增量），P-03 未在生产正向写入（仅隔离库验证）；观看进度生产正向写入、`WatchGallery` 页面续看、显式「结束本次体验」/「继续观看」、幂等回执与 ENDED 不复活已于 2026-12-22 生产复验（证据 `STC06_WATCH_PROGRESS_PROD_POSITIVE_VERIFY_20261222.json`、`STC06_17_WATCH_SESSION_END_PROD_VERIFY_20261222.json`；QA 测试作品 `default` 作用域终态为 ENDED v15 历史 + ACTIVE v2，`end_probe` 留 2 条 ENDED 历史行，均未删除），`MARK_COMPLETE` 未授权未开放，C-05 收藏/札记/继续体验按钮仍按 C-05 DEFER 禁用（未接入），Personal 续接中的 WATCH 来源适配器已启用并经 WATCH 正式 Checkpoint 服务重核（ENDED 不再作为恢复来源）；PersonalDataGrant 生产未执行创建/激活/撤回（默认 DENY、激活 503 HOLD），Grant 行生命周期仅隔离库验证；全局墨痕六面真实委托（仅 Studio 可经 Host 新建本人项目委托）、HOME/EXP 真实合格知识投影、材料资格重验、WAT-020 真实媒资字节、账户注销、PersonalDataGrant 激活保持 HOLD、R4 辅助技术与设备实测。
- 先查[能力快照](CAPABILITY_STATUS.md)，按[原回执](tasks/implementation/MAB/progress.md)与[余量核定回执](tasks/implementation/MAB/progress.md#stc06-delta-20261222)核差额。旧星号定位由[主责卡与包内分类行](tasks/results/MAB/STC-06/Sources.md)取代。[审计记录](tasks/results/MAB/STC-06/REMEDIATION.md)只作追溯。前版完整分项证据见[原状态快照](https://github.com/xiezuojie03-web/mohen-agent-2.0/blob/0c70dd4442cbce722385c3ab5c659d2ffa47b4a1/CURRENT.md)。
