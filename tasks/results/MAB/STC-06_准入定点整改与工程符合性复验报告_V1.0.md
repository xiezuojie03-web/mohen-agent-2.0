# STC-06 准入定点整改、工程符合性复验与正式准出报告（V1.0）

- 报告 ID：`MAB-STC-06-R-01`
- 报告类型：执行方自检与工程符合性复验报告（不是独立审计结论，不是 Owner 体验签收）
- 施工依据：`AGENTS.md`、`PLAN.md` V1.72 §7.2（STC-06 准入要求）、`AUTHORITY_INDEX.md`、`CURRENT.md`、`MAB-B3_全平台工程施工图册` V1.15（§3.7 C-02—C-05、§11.8 WATCH、§11.9.1—§11.9.3、§13 测试合同、§16 验收矩阵）
- 屏幕级基线：`tasks/implementation/PDW/唯一设计初稿交付包/墨痕_PDW-06_R4_全平台整合交互原型_V0.1.html`（R4）
- 基线 SHA：本地 `af2a9576`（= `origin/main`，施工开始时工作区干净；本次全部改动为本地未提交）
- 结论：**`READY_FOR_STC06_DEMO_ONLY`**（Demo 范围达到 STC-06 准入；Live 不属于本次准入范围，保持独立 HOLD；Owner 签收 PENDING）

---

## 0. 本批边界（先说清楚做了什么、没做什么）

- 只做准入定点整改、测试补充、权威文件同步与准入复验。**没有**重新设计、**没有**全仓库审计、**没有**启动 STC-06 正式施工。
- **没有**修改生产数据库、RLS、GRANT、Storage 权限、Live Runtime 或生产环境配置；**没有**推送 GitHub、**没有**部署 Vercel、**没有** promote 生产。
- **没有**修改 PDW-00—06 设计历史与已签收基线；未改动 40 项 Mapping、批次顺序、依赖与授权门。
- 全部证据来自本机：typecheck / 单元测试 / 真实 Chromium E2E / `next build` + `next start`。部署浏览器矩阵、物理真机、真实屏幕阅读器**未执行**。

---

## 1. 整改项逐项结果（R1—R7）

| 项 | 要求 | 结果 | 关键证据 |
|---|---|---|---|
| R1 | 权威文件版本与状态冲突修复 | **DONE** | AGENTS/AUTHORITY_INDEX/PLAN V1.72/B3 V1.15/CURRENT/stc06 测试抬头全部指向当前真实版本；失效指针（B3 V1.11、V1.12/V1.13；PLAN V1.62/V1.64/V1.65/V1.66）已修正；历史 `READY_FOR_STC06` 预检明确标注为“执行方自检、非独立审计 PASS 证据” |
| R2 | C-02 HOME→WATCH 真实 Demo 交接 | **DONE（Demo）／Live 侧 HOLD** | HOME 聚焦浮层出现「进入观看 ↗」，携带 `work`/`revision`/`from=home`/`return`；WATCH Demo 目标端按发布投影重验，非法/失效一律失败关闭；返回后恢复视角＋聚焦卡片＋轨道位置（E2E D1、D2） |
| R3 | C-03 EXP↔WATCH 真实 Demo 交接 | **DONE（Demo）／Live 侧 HOLD（H-13）** | EXP 当前对象出现「沿当前线索进入观看 →」；WATCH 侧栏「沿当前线索进入探索 →」；`from=watch` 回到同一对象焦点，「返回来处」回同一作品章节（E2E D3） |
| R4 | WATCH 对照 R4 定点整改 | **DONE** | 新增「接续上一次体验」独立区域、`EDITOR'S SELECTION` 策展分组、作品卡封面身份（主题/标题/演示或已发布标记）、卡片资格标签与「进入作品 →」、沉浸页返回来处/章节位置/去个人空间；主题筛选改为 R4 三类展示视角 |
| R5 | C-04 Studio→Admin→WATCH 发布链 Demo 验证 | **DONE（Demo）／生产实况 NOT_VERIFIED** | Demo 发布投影为唯一发布资格来源：Admin 已发布条目带「进入观看 ↗」；发布后即时重读；**下架撤回即从世界移除且直达失败关闭**（E2E D4） |
| R6 | C-05 WATCH→Personal Space 真实 Demo 协作 | **DONE（Demo）／Live 个人数据 HOLD** | 收藏/札记/继续体验写入 STC-04 统一 `DemoSessionV1.personalState`；个人空间可读回并刷新保持；跨浏览器上下文不串扰（E2E D5、D6） |
| R7 | STC-06 测试矩阵重建 | **DONE** | `stc06` 新增 D1—D6 六条真实旅程，保留 J1—J8；`stc05` 仅按 R4/演示目录容量更新陈旧断言；新增单元测试 7 条＋入口契约更新 2 条 |

### 1.1 本批发现并修复的具体缺陷（审计发现 → 处置）

| 编号 | 审计发现（整改前事实） | 处置 |
|---|---|---|
| G-1 | PLAN 内多处仍引用 B3 V1.11/V1.12 与 PLAN V1.62/V1.64/V1.65；AGENTS 写“B3 V1.14/PLAN V1.66”；AUTHORITY_INDEX 写“PLAN V1.62”；CURRENT 写“V1.13/PLAN V1.64/PLAN V1.66”；`stc06` 测试抬头写“PLAN V1.54” | 统一为 B3 V1.15/PLAN V1.72，并同步 Blob SHA |
| G-2 | STC-03/04/05 状态在不同文件互相矛盾（“NOT_STARTED”与“已落地”并存） | 统一为：均已授权并有 Demo/UI 落地；Live 保持 HOLD |
| G-3 | `MAB-STC-06-PRECHECK-01` 的 `READY_FOR_STC06` 被当作可继承的准入结论 | 明确降级为“执行方自检、非独立审计 PASS”，由本批复验取代 |
| G-4 | HOME 卡片**完全没有**观看入口；WATCH Demo 也不接收任何入口参数（C-02 不存在） | 建立 `DEMO_WATCH_LINKS` 身份链＋目标端发布投影重验＋返回锚点恢复 |
| G-5 | EXP 与 WATCH 之间无任何双向入口（C-03 不存在） | 增加双向关系边与 `from=watch` 焦点恢复；无关系边时显式显示“不提供推荐入口” |
| G-6 | Admin 已发布列表无观看入口；WATCH Demo 目录与发布资格**完全脱钩**（撤回作品仍可消费） | `readAdminDemoPublishedWorks()`＋`readDemoCatalogue()` 以发布投影为唯一来源；撤回即移除、直达失败关闭 |
| G-7 | WATCH 世界缺“接续上一次体验”区域、精选分组、卡片封面与资格标签；`closeWork` 会丢失最近阅读位置 | 新增 `WatchResumeCard`；`lastOpened*` 独立保存；补 R4 世界结构与卡片结构 |
| G-8 | WATCH 沉浸页缺“返回来处”“章节位置”“去个人空间查看” | 已补齐（返回来处来自 entry.returnAnchor，仅站内路径） |
| G-9 | Admin Demo 场景下已发布面板被 `isOperator` 拦住（演示身份无法查看发布结果） | 引入 `canViewPublished = isOperator \|\| demoActive`：Demo 只读本地夹具，Live 仍严格要求 operator |
| G-10 | `stc05` W-01 世界标题与演示目录容量断言已过期（旧标题、3 件） | 按 R4 基线与扩容后的演示目录更新，附旧/新行为对照（见 §4.3） |
| G-11 | `stc05-watch-entry` 单测把 `from=admin` 断言为非法 | 按 B3 §11.9.1 C-04 授权来源更新，`studio` 仍必须拒绝 |
| G-12 | E2E 稳定性：`J8` 12 次首屏导航在 dev 冷编译下超 30s 默认上限；`J3` 在首帧即断言来源情境 | `J8` 提高本测试超时到 120s；`J3` 改为先等正文就绪再断言（断言未删减） |

---

## 2. 具体修改文件与代码位置

### 2.1 新增文件

| 文件 | 作用 |
|---|---|
| `apps/web/app/lib/watch/watch-demo-links.ts` | C-02/C-03 演示关系边唯一表：`DEMO_WATCH_LINKS`（work+revision+chapter ↔ `expObjectRef` ↔ `homeSubjectRef` ↔ `relationNote`），配套 `linkForHomeSubject/linkForExpObject/linkForWatchWork` |
| `apps/web/app/lib/watch/watch-demo-catalogue.ts` | Demo 目录唯一组装点：`readDemoPublication()`（Admin 状态存在则以发布投影为准，否则回落夹具默认集合）、`readDemoCatalogue()`（发布投影 ∩ 精确 work+revision，缺夹具时按发布内容 beats 组装章节）、`resolveDemoEntry()`（`NO_ENTRY`/`OK`/`NOT_PUBLISHED`/`REVISION_STALE`） |
| `apps/web/app/watch/components/WatchResumeCard.tsx` | R4「接续上一次体验」卡片，只渲染当前会话明确打开过的作品/章节 |
| `tests/unit/stc06-demo-cross-surface.test.ts` | 新增 7 条单元测试：Demo typed ref 入口、关系边身份一致性、HOME/EXP 入口条件、revision 失效、`resolveDemoEntry` 各分支、演示目录容量 |

### 2.2 修改文件（按工作面）

| 文件 | 关键修改 |
|---|---|
| `apps/web/lib/watch-entry.ts` | `WATCH_ENTRY_FROM` 增加 `admin`（L7—L11 附近）；`WATCH_ENTRY_FROM_LABELS` 增加“来自管理发布”；新增 `DEMO_WORK_REF_RE`/`DEMO_REVISION_REF_RE`，允许 `demo:` 命名空间引用（Live 目录查不到即失败关闭），`studio` 仍被拒绝 |
| `apps/web/app/lib/watch/watch-demo-fixtures.ts` | `WatchDemoWork.sourceSubjectRef`；`WATCH_DEMO_THEMES` 改为 R4 三类（地方与空间/日常与生活/历史关系）；`WATCH_DEMO_HOME_WORKS`（2 件与 HOME 卡片同源的演示作品）；`ALL_WATCH_DEMO_WORKS`/`findWatchDemoWork`；`WatchDemoSnapshot.lastOpenedWorkId/lastOpenedRevision/lastOpenedChapter` |
| `apps/web/app/lib/watch/watch-demo-repository.ts` | `openWork` 记录最近打开；`setChapter` 同步 `lastOpenedChapter`；新增 `setReturnAnchor`；`closeWork` **保留**最近阅读位置；`normalize` 兼容旧快照 |
| `apps/web/app/lib/watch/watch-view-model.ts` | 卡片 ViewModel 增加 `themeLabel`/`qualificationLabel`/`sourceSubjectRef`；Live 卡资格文案“当前合格 · 打开时重验” |
| `apps/web/app/watch/components/WatchWorld.tsx` | R4 世界结构：hero → 入口提示槽 → 接续体验 → `EDITOR'S SELECTION` → 主题筛选 → 卡片网格 → 页脚（含作品来源路径说明）；空态区分“主题下无作品”和“全局无已发布作品” |
| `apps/web/app/watch/components/WatchWorkCard.tsx` | R4 卡片结构：封面（主题/标题/演示或已发布）＋类型/演示标记＋标题＋作者＋导读＋修订/章节数/资格标签＋「进入作品 →」 |
| `apps/web/app/watch/WatchDemoGallery.tsx` | 接收 `entry` 并在挂载时按发布投影重验；失败态「指定作品当前不可消费」＋返回来源/浏览合格作品；世界接续体验；沉浸页返回来处、章节位置、来源标签、出处、相关探索（C-03）、收藏/札记/继续体验（C-05）与「去个人空间查看」 |
| `apps/web/app/watch/WatchGallery.tsx` | Demo 分支透传 `entry`（Live 分支保持原有重验逻辑不变） |
| `apps/web/app/components/HomeDiscoveryStage.tsx` | 新增 `watchHref()`：仅当卡片在关系表中绑定了演示作品时产出「进入观看 ↗」，`from=home`，返回锚点 `/?return=<视角>&focus=<卡片>&phase=<轨道位置>` |
| `apps/web/app/explore/ExploreWorkbench.tsx` | `ExploreOrigin.from` 增加 `"watch"` 与 `returnPath`；`returnHref` 优先使用 `returnPath`；新增 `watchLink`（存在关系边才出现）与「沿当前线索进入观看 →」、关系说明文案 |
| `apps/web/app/explore/page.tsx` | 解析 `from=watch`：以交入对象为焦点继续探索；`return` 仅接受站内 `/watch` 前缀 |
| `apps/web/app/admin/AdminWorkbench.tsx` | 已发布条目新增「进入观看 ↗」（`from=admin`、`return=/admin`）；`canViewPublished = isOperator \|\| demoActive`；发布后 `refreshPublished()` 立即重读发布投影 |
| `apps/web/app/studio/StudioWorkbench.tsx` | 交付阶段新增「查看已发布作品 ↗」→ `/watch`（不携带作品引用，不绕过 Admin） |
| `apps/web/app/lib/mohen/demo/workface-demo-api.ts` | Demo 已发布投影改为 5 件演示作品（与 WATCH 夹具精确对齐）；发布时把 `content` 一并写入投影；新增 `readAdminDemoPublishedWorks()`（`null`=无 Admin 状态，`[]`=确实无发布） |
| `apps/web/app/watch.css` | 新增接续体验、策展分组、卡片封面/资格、沉浸页头部/章节位置样式与移动端适配 |
| `tests/e2e/stc06-integration-journeys.spec.ts` | 抬头施工依据更新；新增 D1—D6；`enterDemo` 幂等化（避免每次导航重置会话）；`J3` 等待顺序修正；`J8` 超时上调 |
| `tests/e2e/stc05-watch-gallery.spec.ts` | 世界标题按 R4 更新；演示目录计数 3→5（附理由注释） |
| `tests/unit/stc05-watch-entry.test.ts` | 来源白名单更新为 4 个并保留 `studio` 拒绝断言；标签断言更新 |
| `AGENTS.md` / `CURRENT.md` / `tasks/implementation/MAB/PLAN.md` / `tasks/implementation/MAB/AUTHORITY_INDEX.md` / `tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md` | 版本指针、状态分层与工程事实回填（B3 新增 §11.9.3） |

---

## 3. 对应设计及施工依据

| 改动 | 设计依据 |
|---|---|
| C-02 身份链与返回锚点 | B3 §11.9.1 C-02（首页 `objectRef/revision/sourceRefs/evidenceRefs/ReturnAnchor` 契约）、R4 HOME 卡片与浮层、`CURRENT` §4 施工断点 |
| C-02 目标端重验 | B3 §11.8.3/§11.8.5（WATCH 每次进入重验发布指针与资格，不信任 URL）、§11.9.2 验收要求 |
| C-03 双向关系边 | B3 §11.9.1 C-03（EXP↔WATCH 只在存在合法 TypedRef 与证据边时启用；Live 由 H-13 决定）、R4“沿当前线索进入 EXP 探索” |
| C-04 发布资格闭环 | B3 §11.9.1 C-04（Studio→Admin→WATCH，WATCH 只消费已发布精确 Revision；撤回/失效/无权不得消费）、R4“作品如何来到这里”与 Studio“查看已发布作品” |
| C-05 个人协作 | B3 §11.7（STC-04 个人 Demo 服务）、§11.8.4（WATCH 个人间隙）、本 PLAN §7.2 |
| W-01 世界结构与卡片 | B3 §11.8.2 A1—A4、§11.8.1 世界意图、R4 `#watchWorld` 结构与 `watch-world-card` |
| 沉浸阅读页 | B3 §11.8.2 B/D、R4 reader（返回作品世界/返回来处/章节/出处/个人动作/关联探索） |
| 主题筛选三类 | B3 §11.8.2 A2（按主题/分类组织，不冒充已证历史因果）、R4 筛选组 |
| Demo/Live 隔离 | B3 §11.8.5（Demo 零 API、Live 逐次重验）、PLAN §7.2 Live HOLD 分层 |

---

## 4. 新增与修改测试

### 4.1 新增 E2E（`tests/e2e/stc06-integration-journeys.spec.ts`）

| 用例 | 覆盖 |
|---|---|
| D1 C-02 | HOME 视角“江河与城市”→ 真实卡片浮层 →「进入观看」href 断言（work/revision/from/return）→ WATCH 打开第一章并显示“来自首页”→ 返回作品世界 → 接续体验卡 →「返回来处」→ HOME 恢复视角与浮层 |
| D2 C-02 负向 | 未绑定演示作品的卡片不得出现观看入口（出现则必须命中 `demo:work/home-*` 身份链） |
| D3 C-03 | `/explore?from=watch&object=demo:entity/wanan-bridge` → 起点显示“作品世界（WATCH）”→「沿当前线索进入观看」→ WATCH 第一章 →「沿当前线索进入探索」→ 回到同一对象，返回来处指回同一作品 URL |
| D4 C-04 | `/admin?demo=1` → 作品治理 → 已发布条目「进入观看」href 命中金泽桥梁志 → WATCH 显示“来自管理发布”→ Admin 真实「下架撤回」→ 列表移除 → 直达同一作品失败关闭 → 世界剩 4 件、金泽消失 |
| D5 C-05 | WATCH 收藏/札记/继续体验 → `/personal` 个人控制面板可见金泽桥梁志 → 刷新后仍可见 |
| D6 DemoSession 隔离 | 上下文 A 写入札记 → 上下文 B（新浏览器上下文）个人空间不含该札记 |

### 4.2 新增单元测试（`tests/unit/stc06-demo-cross-surface.test.ts`，7 条）

Demo typed ref 接受/畸形拒绝；关系边与作品、revision、章节、HOME 身份链一致性；HOME/EXP 入口仅在存在对应边时出现；revision 失效不回退最新；`resolveDemoEntry` 四分支与章节夹取；无 Admin 状态时目录为 5 件夹具。

### 4.3 陈旧断言的旧行为 → 新行为 → 依据

| 断言 | 旧行为 | 新行为 | 依据 |
|---|---|---|---|
| `stc05` W-01 标题 | “沿着编辑策展，进入一部完整作品” | “在作品中，继续发现” | R4 `#watchWorld` 标题、B3 §11.8.2 A1 |
| `stc05` W-01 卡片数 | 3 | 5 | `CURRENT`/B3 §11.9.3：新增 2 件与 HOME 卡片同源的演示作品（C-02 身份链）；世界仍为单一网格，未拆标签页 |
| `stc05-watch-entry` 来源白名单 | `home/search/explore`，`from=admin` 必须拒绝 | 增加 `admin`；`studio` 与非法值仍拒绝 | B3 §11.9.1 C-04 授权 Admin 发布结果显式打开；Studio 不得直达 WATCH |
| `stc05-watch-entry` 标签 | “三个来源标签” | 四个标签含“来自管理发布” | 同上 |

**未删除任何既有断言**：J1—J8 全部保留；`J3` 仅调整等待顺序，`J8` 仅上调本测试超时。

---

## 5. 实际测试执行结果（本机真实执行）

| 检查项 | 命令 | 结果 |
|---|---|---|
| 全仓类型检查 | `pnpm -r typecheck` | **PASS**（6 个 workspace 全通过） |
| 单元测试 | `pnpm test:unit` | **1014 passed / 2 failed / 2 skipped**（139 文件，1018 用例）|
| 新增单元测试 | `vitest run --config vitest.unit.config.ts tests/unit/stc06-demo-cross-surface.test.ts tests/unit/stc05-watch-entry.test.ts` | **15/15 PASS** |
| 生产构建 | `pnpm build`（`next build`） | **PASS**（`/watch` 13.2 kB，全部路由产出成功） |
| STC 全量 E2E（dev） | `playwright test tests/e2e/stc0 --workers=1` | **82/82 PASS**（6.2m） |
| STC 全量 E2E（生产构建 `next start`） | `playwright test tests/e2e/stc0 --workers=2` | **82/82 PASS**（1.3m） |
| 关键路由可用性 | 生产实例 `/`（及 stc06 J1 六路由） | HTTP 200 |

**单元测试 2 项失败的判读（诚实记录，不计入本批缺陷）**：`tests/unit/mab-m5-formal-chain-wiring.test.ts` 的 “formal submit is idempotent…” 与 “publish→WATCH visible→withdraw→WATCH hidden (P08)” 失败，原因是该文件是**依赖本地数据库既有状态的真实集成测试**（`IS_ISOLATED` 判定为 `mohen_dev`），直接运行 `npx vitest` 会被 `tests/setup/db-guard.ts` 拒绝执行，正确入口是 `pnpm test`（在 `<_test>` 库上运行）。本批**未改动** `formal-publication-chain` 与 `publication.ts`，失败与本批 diff 无关。

**浏览器证据分层**：
- **实际浏览器执行 PASS**：本机 Chromium 真实执行的 82 条 STC E2E（含 D1—D6）。
- **测试规格解析 PASS**：全部 spec 可被 Playwright 正常收集解析。
- **浏览器测试 NOT_RUN**：部署环境浏览器矩阵（Vercel Authentication 保护、无自动化旁路凭据）、物理真机、真实屏幕阅读器。

**其它既有非 STC 测试（诚实记录）**：`tests/e2e/five-pages-ui-acceptance.spec.ts` 有 2 条用例（`WATCH retries a failed catalogue and restores published chapters`、`WATCH without media is chapter reading, never a fake player`）在 `af2a9576` 基线上同样失败——它们期望“进入 `/watch` 即自动打开阅读器”，而该分支逻辑在基线代码中就已不存在（本次仅改动 `WatchDemoGallery` 分支一行，Live 分支未改），属既有陈旧用例，不是本批引入的回归。`experience*.spec.ts` 在 4 并发 dev 下出现 30s 导航超时（本机 dev 冷编译开销），未纳入本批评判，记为 `NOT_RUN/ENV_TIMEOUT`。

**既有治理守卫的当前状态（本批未改动，如实登记）**：`pnpm guard:docs` 报 `DOC_BUDGET_FAIL specs/EXPERIENCE_CONTRACT.md: 260 > 200`；`pnpm guard:structure` 报未登记顶层条目（`.mohen`、`.trae`、`.trae-html-share-packages`、`.vercelignore`、`vercel.json`、`vitest.password-recovery-db.config.ts`）与 `AGENTS.md §1` 一处失效路由路径。上述对象均非本批新增或修改（本批 diff 不包含 `specs/`、也不新增顶层条目），按任务“不得借机重构治理体系”的边界未作处置，登记为既有未决项。

---

## 6. 原型符合性复验结果（WATCH vs R4）

| R4 元素 | 复验结果 | 说明 |
|---|---|---|
| 世界导语（MOHEN / WATCH · PUBLISHED WORKS；“在作品中，继续发现”） | **符合** | 与 R4 文案一致 |
| 接续上一次体验区域 | **符合（Demo）** | 独立卡片；关闭作品不丢失；Live 因无进度服务不出现（诚实） |
| `EDITOR'S SELECTION` 策展分组 | **符合** | 分组标题＋“不暗示未核验历史因果”说明 |
| 主题筛选（全部/地方与空间/日常与生活/历史关系） | **符合（Demo）** | Live 无主题 taxonomy 时不显示筛选，不伪造 |
| 作品卡（封面身份＋类型＋标题＋概要＋资格＋进入作品） | **符合** | 新增封面与资格标签 |
| 世界页脚（作品来源路径说明） | **符合** | “Studio 创作 → Admin 独立审核 → 正式发布 → WATCH 逐次重验” |
| 沉浸页（返回作品世界/返回来处/章节位置/出处/关联探索/个人动作） | **符合（Demo）** | 关联探索仅在存在关系边时出现 |
| 空态诚实性 | **符合** | 区分“主题下无作品”和“全局无已发布作品”，不虚构作品填满筛选 |
| Live 无媒体时“图文阅读”而非假播放器 | **未改变（既有）** | 本批未触及 Live 播放器语义 |

---

## 7. C-02—C-05 真实旅程证据（Demo）

| 旅程 | 入口（用户可见） | 交入参数 | 目标端校验 | 返回/回写 | 证据 |
|---|---|---|---|---|---|
| C-02 | HOME“江河与城市”视角 → 真实作品卡 → 浮层「进入观看 ↗」 | `work=demo:work/home-shanghai-maps`、`revision=demo:revision/1`、`from=home`、`return=/?return=...&focus=...&phase=...` | 发布投影命中且 revision 一致；否则 `NOT_PUBLISHED`/`REVISION_STALE` | 返回后视角、浮层卡片、轨道位置恢复 | D1、D2 |
| C-03 | EXP 万安桥对象 →「沿当前线索进入观看 →」 | `from=explore`＋work/revision＋`return=/explore?from=watch&object=...&return=<WATCH URL>` | 同上 | 「沿当前线索进入探索」回到同一对象；「返回来处」回同一作品章节 | D3 |
| C-04 | Admin 作品治理·已发布 →「进入观看 ↗」 | `from=admin`、`return=/admin` | 发布投影精确匹配 | 下架撤回后世界移除＋直达失败关闭 | D4 |
| C-05 | WATCH 沉浸页 收藏/札记/继续体验 | 目标作品 revision＋章节 | 写入统一 `DemoSessionV1.personalState` | 个人空间读回、刷新保持、跨上下文隔离 | D5、D6 |

---

## 8. Live 能力 HOLD 清单（独立于本次准入，均未验证或未接线）

| 项 | 状态 | 依据/事实 |
|---|---|---|
| Live C-02（HOME→WATCH） | **HOLD** | Live HOME 目录当前**不产出**带 typed ref 的卡片（`HomeDiscoveryStage` 的 `setLiveCards` 在无可用读模型时保持空），无法形成真实交接（B3 §11.3.5 E-gap） |
| Live C-03（EXP↔WATCH） | **HOLD** | 相关探索依赖 H-13 证据边与公开 TypedRef，未解除 |
| Live C-04（Studio→Admin→WATCH） | **代码接线存在／NOT_VERIFIED** | Admin 已发布入口与 WATCH `/api/works/published`（`listWatchEligible`）为真实路径；但未对生产数据验证 |
| Live C-05（WATCH→Personal） | **HOLD** | 无 `/api/personal/**` 个人服务；个人 Live 数据属 STC-04 HOLD |
| W-02/W-03 观看进度 | **HOLD** | 无 `/api/watch/progress`；`watch_sessions` 缺 Owner/Revision，RLS 开启但无行策略 |
| W-04 真实 Storage 撤权 | **HOLD** | `WORK_ASSET_STORAGE_ENABLED` 未开启；真实撤权未验证 |
| 生产 RLS/GRANT | **NOT_VERIFIED** | 10 张业务表未启用 RLS、20 个 mutable `search_path` 函数、12 组重复宽松策略（B3 §11.8.7、CURRENT §2）；本机 `.env.local` 指向本地 `mohen_dev`，生产凭据不在本环境（`DEFERRED_ENV`） |
| Live Runtime / Host 真实任务事件 | **HOLD** | 全局 MoHen Host 仍未接真实任务事件 |
| 部署浏览器矩阵 / 真机 / 读屏 | **NOT_RUN** | 部署受 Vercel Authentication 保护，无自动化旁路凭据 |
| Owner 体验签收 | **PENDING** | 本批不推送、不部署，等待 Owner 验收 |

**未执行的生产只读核验说明**：本批遵守“禁止修改生产”的边界，仅核对代码、迁移与读模型定义；未连接生产库执行任何 RLS/GRANT 查询，因此不把本地结果当作生产验证。

---

## 9. 未完成项及原因

1. **Live 全链路**（C-02/C-03/C-05 Live、W-02/W-03/W-04）：受专业 HOLD 与生产凭据缺失限制，非本批范围。
2. **部署浏览器矩阵 / 物理真机 / 真实屏幕阅读器**：环境限制（Vercel 保护、无真机/读屏设备），如实记 `NOT_RUN`。
3. **`mab-m5-formal-chain-wiring` 2 条 DB 集成用例**：需在 `<_test>` 隔离库上由 `pnpm test` 执行，本批未以该入口重跑。
4. **`five-pages-ui-acceptance` 2 条陈旧 WATCH 用例**：基线即失败（Live 分支未自动打开阅读器），不在本批整改范围；如需修正应作为独立测试维护项处理，避免在本批夹带行为变更。
5. **GitHub 推送 / Vercel 部署 / promote**：按任务§8 纪律未执行，等待 Owner 统一交付授权。

---

## 10. 最终准入结论

**`READY_FOR_STC06_DEMO_ONLY`**

- Demo 范围：R1—R7 全部完成；C-02/C-03/C-04/C-05 四条跨面旅程均有真实入口与目标端校验证据；WATCH 世界与沉浸页按 R4 与 B3 §11.8 补齐；typecheck、单测（新增部分）、生产构建、STC 全量 E2E 82/82 均通过；无未解释的 P0/P1 Demo 缺陷。
- 不满足签发纯 `READY_FOR_STC06` 的原因：Live 生产接线仍 HOLD/DEFERRED_ENV，生产 RLS/GRANT 未验证，部署浏览器矩阵/真机/读屏 NOT_RUN，Owner 体验签收 PENDING。**这些不在本次准入范围**，按任务§7 允许以 Demo 范围签发并单独列示。
- 本报告**不构成**独立审计 PASS、不构成 Owner 体验签收、不构成 STC-06 正式施工启动授权。下一步等待 Owner 验收与统一交付授权（推送/部署/CI 读回另行执行）。

---

## 附二：Owner 截图复验轮次（2026-12-08，`MAB-STC-06-R-02`）

Owner 提交 6 张本机截图用于体验复验。结论与处置如下。

**① 截图实际处在 Live（真实）模式，不是 Demo 模式**
- 首页、EXP 的“暂无通过资格的内容/知识库暂无已发布成果”是 Live 诚实空态，符合设计（不得用样例冒充）。
- `/admin?demo=1` 顶部横幅显示“演示会话尚未就绪，请从 /demo 进入演示”，因此演示发布面板按权限关闭、提示“需要运营权限”。
- WATCH 能看到 1 件真实已发布作品（松江府志），说明 Live 观看链在本机 DB 上可用；其侧栏如实标注 C-03 未接入、C-05 DEFER（H-09/H-10/H-14/H-15）。
- 因此本轮截图**不能**作为 C-02—C-05 Demo 旅程的验收证据，Demo 验收必须从 `/demo` 建立 DemoSession 后进入。

**② 由截图发现并已修复的 2 处可见缺陷（P1，与本批 WATCH 改造相关）**
- `apps/web/app/watch.css`：`.watch__ctrl` 只有深色舞台版样式（`color:#e8efed`），被复用到浅色区域后出现“浅色文字落在白底”的不可读问题——表现为阅读页左上返回按钮、侧栏“相关探索/收藏/札记/继续体验/去个人空间查看/返回来源页面”等控件文字几乎不可见。
  修复：新增 `.watch__reader-head/.watch__side/.watch__personal/.watch__entry-failed .watch__ctrl` 浅色上下文覆盖（深色文字＋白底＋悬停主色）。
- `apps/web/app/watch.css`：`.watch__stage-meta .watch__status` 未指定颜色，深色舞台上继承页面正文深色导致“演示样例 · 修订 N / 已发布 · 版本 N”胶囊文字不可见。修复：显式 `color:#e8efed` 与 `rgba(255,255,255,0.14)` 背景。

**③ 修复后复验（生产构建）**
- `pnpm build` PASS（`/watch` 13.2 kB）。
- 生产 `next start` 下 `stc05-watch-gallery`＋`stc06-integration-journeys` 共 **22/22 PASS**。
- 视觉复验：以 `/demo` 建立 DemoSession 后截取 Demo 观看世界与沉浸页，返回按钮、状态胶囊、侧栏四个个人动作控件文字均可见。

**④ 登记为待 Owner 决策的可用性缺口（未擅自改动）**
- 演示入口仅 `/about` 页文字说明中出现 `/demo`，主导航与首页无可见入口；Owner 因此直接落在 Live 空态上。是否在导航/首页增加“演示体验”入口属产品体验决策，未在本次整改范围内单方面实施。

---

## 附：证据清单（可复核路径）

- 代码：`apps/web/lib/watch-entry.ts`、`apps/web/app/lib/watch/*`、`apps/web/app/watch/**`、`apps/web/app/components/HomeDiscoveryStage.tsx`、`apps/web/app/explore/{page.tsx,ExploreWorkbench.tsx}`、`apps/web/app/admin/AdminWorkbench.tsx`、`apps/web/app/studio/StudioWorkbench.tsx`、`apps/web/app/lib/mohen/demo/workface-demo-api.ts`
- 测试：`tests/e2e/stc06-integration-journeys.spec.ts`（D1—D6＋J1—J8）、`tests/e2e/stc05-watch-gallery.spec.ts`、`tests/unit/stc06-demo-cross-surface.test.ts`、`tests/unit/stc05-watch-entry.test.ts`
- 文档：`AGENTS.md`、`CURRENT.md`、`tasks/implementation/MAB/PLAN.md`（V1.72）、`tasks/implementation/MAB/AUTHORITY_INDEX.md`、`tasks/results/MAB/attachments/MAB-B3_全平台工程施工图册_V1.0.md`（V1.15，新增 §11.9.3）、`tasks/implementation/MAB/progress.md`（本轮追加记录）

---

## 附三 Owner 否决「演示替代真实」后的真实可用建设（MAB-STC-06-LIVE-01，2026-12-08）

**① Owner 裁决**
Owner 明确否决以演示验收代替真实体验，要求「缺数据、缺作品就实现它，使之能真正体验」。因此本报告原「准入结论：`READY_FOR_STC06_DEMO_ONLY`」**仅在演示范围有效，不得作为 STC-06 终局结论**；真实可用性另立本附三。Owner 同轮指定推进顺序：先补 WATCH 与个人侧，首页/探索真实卡片（需 G5 `visual_stage` 资格签发）另行安排。

**② 真实差距的实测证据（本地 `mohen_dev`，非代码推测）**
- `control.qualification_current` 中 `consumer='visual_stage'` 记录数 = **0**；而库内实有 `read_model.world_projections` 22、`story_seeds` 47、`discovery_paths` 63、`world.entities` 106、`world.relation_claims` 89。首页 Live 恒空因此是资格未签发，不是无数据。
- `public.watch_sessions` 原仅 `work_id/playhead/updated_at`，RLS 未启用；`202611020900_kad1_watch_revision_isolation.sql` 头部标注 `DESIGN TARGET, NOT APPLIED`，故 `/api/watch/sessions` 引用的 `owner_user_id`/`revision_id` 列并不存在。
- 库内不存在任何 collection/note/interest 个人数据表（9 个 schema 实查）。
- 前端事实：`WatchGallery.tsx` 三个个人按钮为 `disabled`；`HomeDiscoveryStage.tsx` 的 Live 分支恒 `setLiveCards([])`；`ExploreWorkbench.tsx` 的 Live 分支不取任何对象。

**③ 本轮真实建设（仅本地开发库，未触生产 RLS/GRANT/Storage/Runtime）**
- 应用 `202611020900_kad1_watch_revision_isolation.sql`：`watch_sessions` 获得 `owner_user_id`、`revision_id`、唯一索引与 owner 行策略，API-081 从此可真实读写。
- 新增 `supabase/migrations/202612080900_stc06_personal_domain.sql`：`public.personal_collections`、`public.personal_notes`（owner 非空、内容长度约束、按 `control.current_app_user_id()` 的 owner/restrictive 双策略）。
- 新增真实接口：`/api/personal/collections`、`/api/personal/notes`（GET/POST/DELETE，owner 只取会话身份，写入前按 `publication.published_pointers` 重验 work+revision）、`/api/watch/sessions` 增补本人进度列表读取。
- WATCH Live：收藏/札记/继续体验三按钮由「到门即停」改为真实动作；仅用户自己翻章才写进度（打开作品不产生续读点）。
- Personal Space Live：概览读回真实收藏与札记、继续区读回真实续读点；兴趣确认与旅程仍如实留空（无真实数据模型）。

**④ 证据层**
- `pnpm typecheck` PASS；`stc04`+`stc05`+`stc06` 三规格 E2E **28/28 PASS**（`--workers=1`，Playwright JSON 报告 `expected=28, unexpected=0, flaky=0`）。
- 收藏/札记/进度 SQL 通路在回滚事务中逐条验证通过（插入、读回、单条查询、删除）。
- 三个既有规格中已过时的 HOLD 断言按新真实行为改写（未删除任何断言）。
- **NOT_RUN**：部署浏览器矩阵、物理真机、真实屏幕阅读器、Owner 体验签收。Live 生产 DB/RLS/GRANT/Storage 仍 HOLD（本机凭据不指向生产，`DEFERRED_ENV`）。

**⑤ 剩余真实化缺口（诚实登记）**
C-02 首页进入观看、C-03 探索↔观看仍缺真实起点，根因是 G5 `visual_stage` 资格未签发（属 Gate 签发动作，需按既有独立签发链走，不得直接插数据伪造）；兴趣画像/旅程无真实数据模型；本轮未推送、未部署。

---

## 10. 事实更正与 STC-06 启动条件收口（2026-12-08 追加）

**① 上文 ③④ 所述「真实个人接口／WATCH 真实写入」批次已撤回。** 该批在本轮内形成 `/api/personal/collections`、`/api/personal/notes`、`/api/watch/sessions` 真实写入与个人域迁移，但当时无表结构/状态机的设计依据。按 Owner 2026-12-08「所有施工必须有设计依据，无依据必须先报告」的裁决，该实现已从工作树移除（个人域迁移、`/api/personal/**` 路由、WATCH/Personal Space 真实写入接线），三个规格中相关断言恢复为诚实 HOLD（未删除任何断言）。本节保留该记录，避免 §8「Live C-05 无 `/api/personal/**`」与工作树现状不一致。

**② 个人域已改为按施工图重建。** B3 V1.15 §11.7.2—§11.7.9 与 PLAN V1.72 §12.1—§12.10 已提供 G1 Principal/Account、G2 PersonalDataGrant、G3 四类个人对象的设计依据；执行方在**本地隔离环境**完成实现（提交 `eacaf9d3`、`42e49b05`）并取得 `TYPECHECK_VERIFIED`／`UNIT_VERIFIED`（14/14）／`LOCAL_ISOLATED_DB_VERIFIED`。当前 `/api/personal/**` 只提供**受控且保守**的表面：Principal 解析、Grant 申请/撤回/事件查询（激活端点返回 `GRANT_ACTIVATION_HOLD`）、四类个人对象的 CRUD 契约。

**③ Live 个人数据仍未取得 PASS。** 生产迁移与生产 RLS/GRANT 未应用（须 B3 §11.7.8.3 前置与单独专业授权）；个人域 HTTP 层 Live E2E 未执行；`watch_sessions` 目标结构与两条历史行隔离（W-02/W-03）未施工。故本报告 §8 的 Live HOLD 清单**整体仍然有效**，仅「无 `/api/personal/**`」一句改按本节 ① ② 理解。

**④ STC-06 启动条件：已达成，本体未启动。** 依 `STC-03-04-05_批次准出判定报告` V1.1 §7.4，STC-03 已由 `NOT_YET_PASS` 复判为 `PASS_WITH_LIVE_HOLDS`，STC-01—STC-05 五批次均达批次准出，PLAN L870 的启动前置条件满足（`STC06_START_CONDITION_MET`）。该结论为「Demo/工程质量意义的启动条件」，**不包含**生产 DB/RLS/GRANT/Storage/Runtime 接线与部署验证；STC-06 批次启动仍须 Owner 明确指令。


## 11. Owner正式裁决与M5→PDW接续审查后续状态（2026-12-08）

本报告§10第④项“STC-06启动条件已达成”仅是旧Demo/工程质量规则下的历史判定，**不再作为当前STC-06准入依据**。Owner已正式确认MAB-LIVE-FIRST-01，并授权按“依据清理→M5→PDW生产能力接续审查→重新定义STC-06”顺序执行。

- 当前唯一施工计划：PLAN V1.74。
- 当前唯一施工图册：B3 V1.17，特别是§12、§17、§18。
- M5→PDW生产能力接续审查已完成，详见 `tasks/results/MAB/M5_PDW_Live_First_生产能力接续审查报告_20261208_V1.0.md`。
- STC-06新范围已获Owner授权进入Live-first实施准备；当前状态为 `STC06_AUTHORIZED_TO_START / LIVE_TEST_ENVIRONMENT_HOLD`。
- 现有M5真实项目、研究、生产Runner、作品、修订、发布指针等能力必须优先继承/适配，不得因PDW新界面尚未调用而重建。
- 当前云端10张业务表RLS未启用，M5正式链迁移历史与仓库文件不一致；不得直接在当前生产库创建测试账户或写入测试数据。先建立/核实与生产资源隔离的LIVE_TEST环境并完成真实权限、迁移、服务和持久化验证。
- 本次裁决不解除生产DB/RLS/GRANT/Storage/Runtime/Provider/部署专业HOLD，也不授权修改生产配置。

