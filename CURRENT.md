# CURRENT｜墨痕 2.0 当前工程状态

2026-12-22（UTC+8）· 本轮自 main `4fc44353`（云端施工体系校准）本地连续施工，已推送提交 `d9df5506`；当前生产部署 `mohen-agent-2-0-3xom76g6l-napoles1`（别名 `mohen-agent-2-0.vercel.app`，READY）。生产库迁移账 58 条（本轮应用 `20261222170000`，写前备份还原演练 `PRE_P03_ED` PASS）。

## 当前断点

**STC06_IMPLEMENTATION_IN_PROGRESS / STC06_INTEGRATION_ACCEPTANCE_NOT_READY**。阶段C未关闭，不提交Owner最终签收。

**Batch-06｜主项目D00动态执行受阻。** 项目 `ca12b00c-34df-4b15-a650-7876d3af69fe`，任务 `0b287f41-7d06-4702-9b52-4e896ad88ce6`，原件 84f942a5…，作品 667253ab…，运行 `d7e37393-d1c8-433d-9efa-ff499a96a21a`。批准已登记，领取动态令牌返回403（EXECUTION_DYNAMIC_TOKEN_REJECTED → CLOUD_EXECUTOR_PROCESS_FAILED）。本轮复核 `mohen-d00-authority`/`mohen-gate-signer` 线上响应仍为旧版，现有 Vercel 令牌对两个项目仍 404/403，无部署权。主站READY不能证明两服务已更新。

**本轮增量（Batch-12 / Batch-17，提交 `ac59c1b9`，生产部署 `mohen-agent-2-0-eu6rzartg-napoles1`）：** ① WAT-010 慢恢复竞态已修：恢复 GET 晚于手动切章时保留用户所选章节并如实提示（`decideWatchRestore`），生产 Playwright/Chromium 复验（延迟 3.5s GET + 先点第 3 章）通过，`已保留你刚选择的章节`，并保存 `playhead=2/row_version=13`；② PER-022/PER-023 范围闭合：P-03 六表（兴趣主题/候选/关系、Resume、旅程、领域事件）纳入导出类别 `personal_experience`、删除预览计数与受控删除函数（迁移 `20261222170000`，新增 skip 类别 `EXPERIENCE`，事件触发器仅在受控删除上下文放行本人 DELETE）；隔离库 8/8 PASS、写前备份还原演练 `PRE_P03_ED` PASS（152 表、dump SHA256 `9ebb453b…`）、生产迁移已应用并回读、生产只读预览核验 PASS。阶段C未准出，D00 外部阻断保持；其余 §3 项继续按原卡推进。

**本轮增量（Batch-17 / WP-G6-04，提交 `d9df5506`，生产部署 `mohen-agent-2-0-3xom76g6l-napoles1`）：** WATCH 来源 Resume 适配（PER-010/XWK-010 主、PER-008 联动）。数据访问层新增 `resolveWatchResumeCheckpoint`/`isValidWatchCheckpoint`/`verifyExternalCheckpoint`，源适配器注册表启用 WATCH（EXP/STUDIO 仍 `SOURCE_NOT_READY`），`watch-session-repository.mjs` 新增 `listOwnProgress`；Route 注入 `createWatchResumeVerifier`（先 `listWatchEligible()`+`isWatchEligibleRevision` 重核发布资格，再经 WATCH 正式 Checkpoint 服务 `readProgress` 核对本人/精确作品修订/设备作用域/行版本，不直连 `watch_sessions`、不写源表）；新增 `GET /api/personal/resume/watch-sources`；Personal「继续体验」面板支持 WATCH 来源创建（仅 Checkpoint 引用，不含 playhead/chapter_ref）、恢复与返回锚点链接（`/watch?work=…&revision=…`）。全量单测 188 文件 1434 项 PASS、typecheck PASS；隔离库 9/9 PASS（`STC06_PERSONAL_RESUME_WATCH_ISOLATED_VERIFY_20261222.json`）；生产真实验证 verdict true（`STC06_17_PERSONAL_RESUME_WATCH_PROD_VERIFY_20261222.json`：QA 测试账号对其测试作品创建/恢复/返回锚点，负例错版本 409 不落库，测试 Resume 已软删除，观看进度未变）。PER-009/PER-011 未做；C-05 其余个人行为仍禁用；D00 外部阻断保持。

## 下一动作

1. 经[唯一入口](tasks/results/MAB/STC-06/README.md)按00仅纳入未同步差异，按[原卡复用规则](tasks/results/MAB/STC-06/README.md#reuse)继承有效证据，先回读同项目、Root、任务、原件版本、运行与预算。按[06 的 WP-G1-05](tasks/results/MAB/STC-06/Batch-06.md#wp-g1-05-scope)核来源、执行与资格交接，联查02运行身份、03两独立服务目标/权限/线上版本与请求绑定。获准且具备权限后按原保护规则对齐、验证及保留回滚。核清旧运行及幂等边界才按生产协议§10续办，必要时使用 renew_authorization 经09重新批准，禁止盲目重发。
2. 若该外部阻断仍在，先做06中可独立的权利与证据缺口，再接09治理队列及04与各面适配、17慢恢复等已具备条件的动作。不要等待凭据停工。解除后即回原任务接D00—D05及G0—G5，按同一来源与修订重验受影响的认识、改稿、提交、审核、发布和消费。不能拼接 b62fa88e… 或其他旧项目。
3. 最近体验目标为真实创作交付。主链仍缺正式研究、合格证据成稿及可提交的精确交付回执。其余三项目标亦未整体核准。按[PLAN §3.4](tasks/implementation/MAB/PLAN.md)触发体验，不据此派工。

## 可继承证据与未通过范围

- 继承既有Host→M5、预算对账、D00授权正反例、重开续作、第14版恢复、并发保护、预检与资格拒绝。409 g4_dependency_required 证明拦截，未完成投稿。版本以回读为准。既有迁移、RLS、偏好、札记及R4分项按原证据复用。
- 本轮新增证据：`tasks/results/MAB/STC06_P03_EXPORT_DELETE_ISOLATED_VERIFY_20261222.json`（8/8）、`STC06_BACKUP_RESTORE_DRILL_20261222_PRE_P03_ED.json`（152 表 PASS）、`STC06_12_WAT010_P03_PROD_VERIFY_20261222.json`（生产浏览器 WAT-010 + P-03 导出/删除只读预览 PASS）、`STC06_PERSONAL_RESUME_WATCH_ISOLATED_VERIFY_20261222.json`（隔离库 9/9 PASS）、`STC06_17_PERSONAL_RESUME_WATCH_PROD_VERIFY_20261222.json`（生产 WATCH Resume 创建/恢复/UI 返回锚点 verdict true）。P-03 生产正向写入与三面板浏览器逐项点击仍 NOT_RUN（隔离库 + 生产只读核验）。
- 生产证据分界（含已通过与待验动作）：生产正向导出下载/撤销/到期清理与真实删除（仅隔离库验证，生产只读零副作用）；Personal 导出/删除面板与 P-03 兴趣/继续体验/旅程三面板均未在生产浏览器逐项点击（继续体验面板的 WATCH 来源创建/恢复已生产浏览器单路径实测，详见本轮增量），P-03 未在生产正向写入（仅隔离库验证）；观看进度生产正向写入与 `WatchGallery` 页面续看已于 2026-12-22 生产复验（QA 切章保存、刷新恢复第 3 章并见提示、再切章推进版本；证据 `STC06_WATCH_PROGRESS_PROD_POSITIVE_VERIFY_20261222.json`），C-05 收藏/札记/继续体验按钮仍按 C-05 DEFER 禁用（未接入），Personal 续接中的 WATCH 来源适配器已启用并经 WATCH 正式 Checkpoint 服务重核（生产 QA 复验通过、测试项已软删除）；PersonalDataGrant 生产未执行创建/激活/撤回（默认 DENY、激活 503 HOLD），Grant 行生命周期仅隔离库验证；全局墨痕六面真实委托（仅 Studio 可经 Host 新建本人项目委托）、HOME/EXP 真实合格知识投影、材料资格重验、WAT-020 真实媒资字节、账户注销、PersonalDataGrant 激活保持 HOLD、R4 辅助技术与设备实测。
- 先查[能力快照](CAPABILITY_STATUS.md)，按[原回执](tasks/implementation/MAB/progress.md)与[余量核定回执](tasks/implementation/MAB/progress.md#stc06-delta-20261222)核差额。旧星号定位由[主责卡与包内分类行](tasks/results/MAB/STC-06/Sources.md)取代。[审计记录](tasks/results/MAB/STC-06/REMEDIATION.md)只作追溯。前版完整分项证据见[原状态快照](https://github.com/xiezuojie03-web/mohen-agent-2.0/blob/0c70dd4442cbce722385c3ab5c659d2ffa47b4a1/CURRENT.md)。
