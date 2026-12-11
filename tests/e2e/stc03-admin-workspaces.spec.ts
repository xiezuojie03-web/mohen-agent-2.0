import { test, expect } from "@playwright/test";

// STC-03 A-01/A-02/A-03/A-04（B3图册V1.4 §3.5 / 体验合同§6）：
// Admin 八工作区、四类主队列、六条治理路径、决策身份分离；H-13/H-14 到门即停（诚实 HOLD）。

test("A-01 Admin shows eight workspaces with honest HOLD badges and migration note", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.locator(".admin__nav-item")).toHaveCount(8);
  await expect(page.locator(".admin__nav")).toContainText("治理总览");
  await expect(page.locator(".admin__nav")).toContainText("待治理工作");
  await expect(page.locator(".admin__nav")).toContainText("作品治理");
  await expect(page.locator(".admin__nav")).toContainText("知识资产治理");
  await expect(page.locator(".admin__nav")).toContainText("用户与权限治理");
  await expect(page.locator(".admin__nav")).toContainText("质控与治理规则");
  await expect(page.locator(".admin__nav")).toContainText("治理记录");
  await expect(page.locator(".admin__nav")).toContainText("平台运行");
  // 《Admin屏幕级施工图补充》§2.1：主标题是「治理工作面」，工作区名是其下的分区标题。
  await expect(page.locator("h1")).toHaveText("治理工作面");
  await expect(page.locator(".admin__sect-title")).toHaveText("治理总览");
  // 八个工作区都没有整区 HOLD：真实状态为 已接通／部分接通，只以分区状态标签表达 HOLD 领域。
  await expect(page.locator(".admin__nav-hold")).toHaveCount(0);
  await page.locator(".admin__nav-item").filter({ hasText: "质控与治理规则" }).click();
  await expect(page.locator(".admin__sect-title")).toHaveText("质控与治理规则");
  await expect(page.locator(".admin__sect")).toContainText("部分接通 · H-13");
  await expect(page.locator(".admin__migration-note").first()).toContainText("八工作区重组");
});

test("A-01 governance overview renders six paths and six decision identities", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.locator("h1")).toHaveText("治理工作面");
  await expect(page.locator(".admin__sect-title")).toHaveText("治理总览");
  await expect(page.locator(".admin__path")).toHaveCount(6);
  await expect(page.locator(".admin__path-status")).toHaveCount(6);
  await expect(page.locator(".admin__identities li")).toHaveCount(6);
  await expect(page.locator(".admin__identities")).toContainText("Creator");
  await expect(page.locator(".admin__identities")).toContainText("Reviewer");
  await expect(page.locator(".admin__identities")).toContainText("Operator");
  await expect(page.locator(".admin__identities")).toContainText("Owner");
  await expect(page.locator(".admin__identities")).toContainText("专业Gate");
  await expect(page.locator(".admin__identities")).toContainText("Agent");
  // UXD7 精确文本：独立资格不由运营代签，也不得出现机器门禁自动把关的表述。
  await expect(page.getByText("历史知识资格由独立专业Reviewer签发；运营审核与作品发布不能代签G0—G5。")).toBeVisible();
  await expect(page.getByText(/机器门禁.*自动把关/)).toHaveCount(0);
});

test("A-01 governance overview shows risk items and recent decisions as read-only projections", async ({ page }) => {
  // 本用例只固定「呈现契约」：字段形状与 lib/admin-overview 一致，数字为样本，不是生产数字。
  // 真实数字由线上运营账号复验，不用演示夹具冒充。
  await page.route("**/api/auth/me", (route) => route.fulfill({
    json: { authenticated: true, user: { user_id: "u-operator-sample", email: "operator@example.com", username: "运营", roles: ["operator"] } },
  }));
  await page.route("**/api/admin/overview", (route) => route.fulfill({
    json: {
      ok: true,
      overview: {
        users: { total: 4, active: 3, real: 1, test: 1, machine: 1, probe: 1 },
        works: { total: 2, published: 1, watchable: 1, needsResign: 0, neverQualified: 0, unpublished: 1 },
        knowledge: { kinds: 1, rows: 5, validObjects: 3, notCurrent: 2 },
        gates: { audits: 9, current: 3, independent: 2, legacyUntrusted: 6, machineSigned: 1, ownerSigned: 1 },
        candidates: { submitted: 1, consumed: 2, hold: 0 },
        risk: {
          invalidationTotal: 3,
          blocked: 2,
          unknownDependency: 1,
          lastAt: "2026-11-12 22:02:40",
          byDisposition: [
            { disposition: "BLOCKED", n: 2, lastAt: "2026-11-12 22:02:40" },
            { disposition: "UNASSESSED", n: 1, lastAt: null },
          ],
        },
        recent: [
          { gate_code: "G5", object_type: "work_revision", object_label: "作品修订", object_id: "aaaaaaaa-1111", result: "PASS", decision_origin: "independent_gate", signer_kind: "machine", current: true, at: "2026-11-12 22:02:40" },
          { gate_code: "G0", object_type: "source", object_label: "来源", object_id: "bbbbbbbb-2222", result: "PASS", decision_origin: "legacy_untrusted", signer_kind: "unknown", current: false, at: "2026-10-29 15:32:08" },
        ],
        weekly: {
          weeks: ["12-01~12-07", "12-08~12-14"],
          groups: [
            {
              group: "agent", label: "Agent（生产运行）",
              basis: "进入＝started_at；关闭＝finished_at 有值即视为已结束。",
              gaps: [],
              weeks: [
                { weekStart: "2026-12-01", label: "12-01~12-07", newCount: 3, closedCount: 2, backlogEnd: 1, avgDwellHours: 6, dwellSampleSize: 2 },
                { weekStart: "2026-12-08", label: "12-08~12-14", newCount: 1, closedCount: 1, backlogEnd: 1, avgDwellHours: 4, dwellSampleSize: 1 },
              ],
              totals: { newCount: 4, closedCount: 3, backlogEnd: 1, avgDwellHours: 5 },
            },
            {
              group: "risk", label: "异常与风险（失效事件）",
              basis: "进入＝created_at；关闭＝无处置时间字段，故不统计关闭与停留。",
              gaps: ["invalidation_events 没有处置时间：关闭件数与平均停留不可算。"],
              weeks: [
                { weekStart: "2026-12-01", label: "12-01~12-07", newCount: 2, closedCount: 0, backlogEnd: 2, avgDwellHours: null, dwellSampleSize: 0 },
                { weekStart: "2026-12-08", label: "12-08~12-14", newCount: 0, closedCount: 0, backlogEnd: 2, avgDwellHours: null, dwellSampleSize: 0 },
              ],
              totals: { newCount: 2, closedCount: 0, backlogEnd: 2, avgDwellHours: null },
            },
          ],
          readAt: "2026-12-10T01:00:00.000Z",
          note: "只回放真实时间字段，不新增事件表、不估算缺失时间。",
        },
        readAt: "2026-12-10T01:00:00.000Z",
      },
    },
  }));

  await page.goto("/admin");
  const risk = page.locator(".admin__panel").filter({ has: page.locator("h2", { hasText: "风险项（只读 · control.invalidation_events）" }) });
  await expect(risk).toBeVisible();
  await expect(risk.locator("tbody tr")).toHaveCount(2);
  await expect(risk).toContainText("BLOCKED");
  await expect(risk).toContainText("共 3 条，其中 BLOCKED 2 条、未知依赖 1 条");
  await expect(risk).toContainText("不派发重审、不改处置状态");

  const recent = page.locator(".admin__panel").filter({ has: page.locator("h2", { hasText: "近期决策时间序（只读 · control.gate_audits）" }) });
  await expect(recent).toBeVisible();
  await expect(recent.locator(".admin__audit")).toHaveCount(2);
  await expect(recent).toContainText("机器签发 · 当前有效");
  await expect(recent).toContainText("历史无身份 · 非当前有效");
  // 只读回看，不得出现任何代签入口。
  await expect(recent.getByRole("button", { name: /签/ })).toHaveCount(0);

  // §6.9 周视角：按责任方分组给新进/关闭/积压/平均停留；算不出来的写「不可算」，不用 0 冒充。
  const weeklyPanel = page.locator(".admin__panel").filter({ has: page.locator("h2", { hasText: "负责人周视角" }) });
  await expect(weeklyPanel).toBeVisible();
  await expect(weeklyPanel).toContainText("Agent（生产运行）");
  await expect(weeklyPanel).toContainText("近 8 周合计：新进 4 · 关闭 3 · 当前积压 1 · 平均停留 5 小时");
  await expect(weeklyPanel).toContainText("异常与风险（失效事件）");
  await expect(weeklyPanel).toContainText("平均停留不可算");
  await expect(weeklyPanel).toContainText("不可算说明");
  await expect(weeklyPanel).toContainText("不生成个人处理量排行");
});

test("A-02 governance queues project who waits, what blocks and the next step", async ({ page }) => {
  // 呈现契约（体验合同 §6.5—§6.8）：每件待办必须写清谁在等/卡在哪/风险/下一步，并标出超承诺时限。
  // 数字与编号为样本，真实投影由运营账号在线上复验。
  await page.route("**/api/auth/me", (route) => route.fulfill({
    json: { authenticated: true, user: { user_id: "u-operator-sample", email: "operator@example.com", username: "运营", roles: ["operator"] } },
  }));
  const task = (over: Record<string, unknown>) => ({
    task_id: "X-00000000", queue: "independent", title: "样例任务",
    object_type: "source_version", object_id: "00000000-0000", object_revision: "rev-1", status: "SUBMITTED",
    who: "独立审核者 / 专业 Gate", wait: "等待独立主体签发", risk: "无有效资格时下游消费必须被拒绝",
    next: "等待独立签发回执", created_at: "2026-12-08 10:00:00", updated_at: "2026-12-08 10:00:00",
    stale_hours: 10, overdue: false, stalled_days: null, ...over,
  });
  await page.route("**/api/admin/overview", (route) => route.fulfill({
    json: {
      ok: true,
      overview: {
        users: { total: 1, active: 1, real: 1, test: 0, machine: 0, probe: 0 },
        works: { total: 0, published: 0, watchable: 0, needsResign: 0, neverQualified: 0, unpublished: 0 },
        knowledge: { kinds: 0, rows: 0, validObjects: 0, notCurrent: 0 },
        gates: { audits: 0, current: 0, independent: 0, legacyUntrusted: 0, machineSigned: 0, ownerSigned: 0 },
        candidates: { submitted: 35, consumed: 0, hold: 10 },
        risk: { invalidationTotal: 22, blocked: 22, unknownDependency: 0, lastAt: "2026-11-12 14:02:40", byDisposition: [] },
        recent: [],
        queues: [
          { key: "agent", total: 0, overdue: 0, byResponsible: [], tasks: [], lastAt: null },
          { key: "owner", total: 0, overdue: 0, byResponsible: [], tasks: [], lastAt: null },
          {
            key: "independent", total: 35, overdue: 1, lastAt: "2026-12-09 14:12:21",
            byResponsible: [{ who: "独立审核者 / 专业 Gate", n: 1, overdue: 1 }],
            tasks: [
              task({
                task_id: "CAND-aaaaaaaa", title: "来源版本 G0 候选", overdue: true, stale_hours: 130,
                object_label: "来源版本",
              }),
              task({
                task_id: "RRV-cccccccc", title: "G0 资格复审 · 内容变化", object_label: "来源版本",
                object_id: "cccccccc-3333", status: "须复审", overdue: false, stale_hours: null,
                review_workface: "作品复核",
                allowed_decisions: ["要求补证", "驳回修订", "限制公开范围", "观察"],
                forbidden: "由系统自动判合格",
                review_type: "content_changed",
              }),
            ],
          },
          {
            key: "risk", total: 22, overdue: 0, lastAt: "2026-11-12 14:02:40",
            byResponsible: [{ who: "Owner + 墨痕协作", n: 1, overdue: 0 }],
            tasks: [task({
              task_id: "INV-bbbbbbbb", queue: "risk", title: "来源撤权导致资格失效",
              object_type: "invalidation_event", object_label: "失效事件",
              object_id: "bbbbbbbb-2222", object_revision: null, status: "BLOCKED",
              who: "Owner + 墨痕协作", wait: "失效事件未处置（BLOCKED），受影响消费保持阻断",
              next: "核对受影响对象；修复后按原业务服务重验",
            })],
          },
        ],
        overdueTasks: 1,
        reReview: {
          tasks: 1,
          declaredLongTerm: 0,
          buckets: [
            {
              type: "content_changed", label: "内容变化", workface: "作品复核", queue: "independent",
              allowed: ["要求补证", "驳回修订", "限制公开范围", "观察"], forbidden: "由系统自动判合格", n: 1,
            },
            {
              type: "undetermined", label: "类别未判定", workface: "异常与风险处理", queue: "risk",
              allowed: ["补许可", "限制公开", "停止公开"],
              forbidden: "默认允许复用；未查明类别即按某一类处理", n: 0,
            },
          ],
          note: "内容变化由内容指纹自动判定；依赖、权利或作用域、用途或消费方、政策版本四类目前没有自动触发源。",
        },
        readAt: "2026-12-10T02:00:00.000Z",
      },
    },
  }));

  await page.goto("/admin");
  await page.getByRole("button", { name: /待治理工作/ }).click();
  await expect(page.locator(".admin__sect-title")).toHaveText("待治理工作");

  // 投影汇总：每件只属一个队列，逾期按承诺时限计算。
  const projection = page.locator(".admin__panel").filter({ has: page.locator("h2", { hasText: "统一治理任务投影" }) });
  await expect(projection).toContainText("独立审核/专业Gate等待队列");
  await expect(projection).toContainText("35");
  await expect(projection).toContainText("22");
  await expect(projection).toContainText("Owner待决策 2 个工作日");

  // 空队列如实说明，不填样例。
  const agentPanel = page.locator(".admin__panel").filter({ has: page.locator("h2", { hasText: "Agent自动处理队列" }) });
  await expect(agentPanel).toContainText("该队列真实为空");

  // 有任务时必须写明谁在等、卡在哪、风险、下一步，并标出超承诺时限。
  const independent = page.locator(".admin__panel").filter({ has: page.locator("h2", { hasText: "独立审核/专业Gate等待队列" }) });
  await expect(independent).toContainText("CAND-aaaaaaaa");
  for (const label of ["谁在等", "卡在哪", "风险", "下一步", "时间线"]) {
    await expect(independent).toContainText(label);
  }
  await expect(independent).toContainText("等待独立主体签发");
  await expect(independent).toContainText("超承诺时限");

  // §6.5 任务身份信息：对象类型在卡片上只出现一次，标题带了就不再重复补标签。
  const candCard = independent.locator(".admin__asset").filter({ hasText: "CAND-aaaaaaaa" });
  await expect(candCard.locator(".admin__asset-meta")).not.toContainText("来源版本");
  await expect(candCard.locator(".admin__asset-meta")).toContainText("00000000");

  const riskPanel = page.locator(".admin__panel").filter({ has: page.locator("h2", { hasText: "异常与风险处理队列" }) });
  await expect(riskPanel).toContainText("INV-bbbbbbbb");
  await expect(riskPanel).toContainText("失效事件未处置");
  // 标题未含类型名时，标签行照常给出类型，不因上面的规则丢掉信息。
  const invCard = riskPanel.locator(".admin__asset").filter({ hasText: "INV-bbbbbbbb" });
  await expect(invCard.locator(".admin__asset-meta")).toContainText("失效事件");

  // §6.7：复审条目必须写清复核工作面与「允许决定／不得」，且仍然没有可点的决定入口。
  const reviewCard = independent.locator(".admin__asset").filter({ hasText: "RRV-cccccccc" });
  await expect(reviewCard).toContainText("复核工作面");
  await expect(reviewCard).toContainText("作品复核");
  await expect(reviewCard).toContainText("允许决定");
  await expect(reviewCard).toContainText("要求补证");
  await expect(reviewCard).toContainText("由系统自动判合格");

  // 五类复审对照：即使某类当下一件都没有，也必须列出工作面、主队列与允许决定。
  const reReviewPanel = page.locator(".admin__panel").filter({ has: page.locator("h2", { hasText: "五类复审变化" }) });
  await expect(reReviewPanel).toContainText("进入队列 1 件");
  await expect(reReviewPanel).toContainText("作品复核");
  await expect(reReviewPanel).toContainText("异常与风险处理队列");
  await expect(reReviewPanel).toContainText("停止公开");
  await expect(reReviewPanel).toContainText("没有自动触发源");

  // 只读投影：队列面板内不得出现派发或决定入口。
  await expect(page.locator(".admin__panel").getByRole("button", { name: /派发|决定|批准/ })).toHaveCount(0);
});

test("A-01 work-to-govern shows four queues, only independent review live", async ({ page }) => {
  await page.goto("/admin");
  await page.getByRole("button", { name: /待治理工作/ }).click();
  await expect(page.locator(".admin__sect-title")).toHaveText("待治理工作");
  // A-02 填充后「待治理工作」= 1 个统一治理任务投影 + 4 个队列面板。
  await expect(page.locator(".admin__panel")).toHaveCount(6);
  await expect(page.locator(".admin__panel h2", { hasText: "统一治理任务投影" })).toBeVisible();
  for (const label of ["Agent自动处理队列", "Owner待决策队列", "独立审核/专业Gate等待队列", "异常与风险处理队列"]) {
    await expect(page.locator(".admin__panel h2", { hasText: label })).toBeVisible();
  }
  await expect(page.locator(".admin__panel").filter({ has: page.locator("h2", { hasText: "独立审核/专业Gate等待队列" }) })).toContainText("请用审核者账号登录。");
  // §3.2 第2条：四类队列始终同屏展开，入口只定位当前队列，不隐藏其余队列。
  await expect(page.locator(".admin__tabs[aria-label='四类主队列入口'] button")).toHaveCount(4);
  await expect(page.getByText(/责任投影已接通/)).toHaveCount(3);
});

test("A-02 quality control and records stay honest HOLD until H-13 closes", async ({ page }) => {
  await page.goto("/admin");
  await page.getByRole("button", { name: /质控与治理规则/ }).click();
  await expect(page.locator(".admin__sect-title")).toHaveText("质控与治理规则");
  await expect(page.locator(".admin__sect")).toContainText("部分接通 · H-13");
  // §3.6 分区顺序：Finding 与人工处置未接入时如实标注，不以统计数字替代证据。
  for (const label of ["检查范围", "CheckRun", "QualityReport", "Finding", "规则与 RuleVersion", "人工处置与复核"]) {
    await expect(page.locator(".admin__layer-title", { hasText: label })).toBeVisible();
  }
  await expect(page.locator(".admin__layer").filter({ has: page.locator(".admin__layer-title", { hasText: "人工处置与复核" }) })).toHaveAttribute("data-layer-state", "not_connected");
  await page.getByRole("button", { name: /治理记录/ }).click();
  await expect(page.locator(".admin__sect-title")).toHaveText("治理记录");
  // 六门签发记录已接通；跨域统一审计索引仍属 H-13，须如实标注不可冒充已接通。
  await expect(page.getByText(/已接通：六门签发记录/)).toBeVisible();
  await expect(page.locator(".admin__layer").filter({ has: page.locator(".admin__layer-title", { hasText: "跨域事件时间线" }) })).toHaveAttribute("data-layer-state", "partial");
  await expect(page.locator(".admin__layer").filter({ has: page.locator(".admin__layer-title", { hasText: "原始真源回查" }) })).toHaveAttribute("data-layer-state", "live");
});

test("A-02 ledger separates content-change invalidation from dependency invalidation", async ({ page }) => {
  // 呈现契约：失效只由内容/依赖变化触发，日历不做判定轴；长期资格显示复审依据而不是倒计时。
  // 数字为样本，真实行由运营账号在线上复验。
  await page.route("**/api/auth/me", (route) => route.fulfill({
    json: { authenticated: true, user: { user_id: "u-operator-sample", email: "operator@example.com", username: "运营", roles: ["operator"] } },
  }));
  const base = {
    object_type: "work_revision", object_label: "作品修订", result: "PASS",
    consumer: "watch", signer_email: "gate@mohen.local", bound_work_title: null,
  };
  await page.route(/\/api\/admin\/governance\/audits/, (route) => route.fulfill({
    json: {
      ok: true,
      total: 4,
      rows: [
        { ...base, audit_id: "a1", gate_code: "G5", object_id: "aaaaaaaa-1111", decision_origin: "independent_gate", signer_identity: "mohen_gate_signer_m5_machine", signer_kind: "machine", current: true, content_moved: false, long_term: true, valid_until: null, invalid_reason: null, signed_at: "2026-12-09 10:00:00", recorded_at: "2026-12-09 10:00:00" },
        { ...base, audit_id: "a2", gate_code: "G5", object_id: "bbbbbbbb-2222", decision_origin: "independent_gate", signer_identity: "mohen_gate_signer_m5_machine", signer_kind: "machine", current: false, content_moved: true, long_term: false, valid_until: "2026-12-01 23:10:22.289+00", invalid_reason: "content_changed", signed_at: "2026-12-08 10:00:00", recorded_at: "2026-12-08 10:00:00" },
        { ...base, audit_id: "a3", gate_code: "G2", object_id: "cccccccc-3333", decision_origin: "independent_gate", signer_identity: "mohen_gate_signer_m5_machine", signer_kind: "machine", current: false, content_moved: false, long_term: false, valid_until: null, invalid_reason: "other", signed_at: "2026-12-07 10:00:00", recorded_at: "2026-12-07 10:00:00" },
        { ...base, audit_id: "a4", gate_code: "G0", object_id: "dddddddd-4444", decision_origin: "legacy_untrusted", signer_identity: null, signer_email: null, signer_kind: "unknown", current: false, content_moved: null, long_term: false, valid_until: null, invalid_reason: "other", signed_at: null, recorded_at: "2026-10-29 15:32:08" },
      ],
      summary: [{ gate_code: "G5", decision_origin: "independent_gate", consumer: "watch", n: 4, current: 1 }],
    },
  }));

  await page.goto("/admin");
  await page.locator(".admin__nav-item").filter({ hasText: "治理记录" }).click();
  await expect(page.locator(".admin__sect-title")).toHaveText("治理记录");

  const rows = page.locator(".admin__table").first().locator("tbody tr");
  await expect(rows).toHaveCount(4);
  await expect(rows.nth(0)).toContainText("当前有效");
  await expect(rows.nth(0)).toContainText("长期");
  await expect(rows.nth(0)).toContainText("按五类复审条件");
  await expect(rows.nth(1)).toContainText("内容已变");
  await expect(rows.nth(1)).toContainText("2026-12-01 23:10:22");
  // 已过的到期日不得被读成「过期失效」，必须明示它不产生失效。
  await expect(rows.nth(1)).toContainText("已过 · 不据此失效");
  await expect(rows.nth(2)).toContainText("已失效 · 依赖/撤权/绑定");
  await expect(rows.nth(3)).toContainText("历史行 · 不计合格");
  // 只读：本页不得出现签发或撤回入口。
  await expect(page.locator(".admin__table").first().getByRole("button")).toHaveCount(0);
});

test("A-04 user workspace keeps account lifecycle HOLD until H-14 closes", async ({ page }) => {
  await page.goto("/admin");
  await page.getByRole("button", { name: /用户与权限治理/ }).click();
  await expect(page.locator(".admin__sect-title")).toHaveText("用户与权限治理");
  // §3.5：Principal / Account-Session / Level / Membership / Grant / Invite 六层分别呈现，不得用账号角色冒充项目权限。
  for (const label of ["Principal", "Account 与 Session", "User Level", "Project Membership", "Governance Grant", "Invite／Access Request"]) {
    await expect(page.locator(".admin__layer-title", { hasText: label })).toBeVisible();
  }
  await expect(page.locator(".admin__layer").filter({ has: page.locator(".admin__layer-title", { hasText: "Principal" }) })).toHaveAttribute("data-layer-state", "not_connected");
  await expect(page.getByText(/账户角色与项目权限是两件不同的事/)).toBeVisible();
  await expect(page.getByText(/账户启停不等于项目 Membership 或 GovernanceGrant/)).toBeVisible();
});

test("A-01 Admin declares its workface on the unique host without pretending wiring", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.locator(".mohen-host__seal")).toHaveCount(1);
  await page.locator(".mohen-host__seal").click();
  // STC-01 收口后的唯一 Host：Admin 只提供最小情境；Live 未接通如实 HOLD。
  await expect(page.locator(".mohen-context-summary strong")).toHaveText("运营管理 Admin");
  await expect(page.locator(".mohen-host__hold")).toContainText("墨痕暂时无法回应");
  await expect(page.locator(".mohen-host")).not.toContainText("RUNNING");
});

test("A-02 four queues expose real source tables, entry condition and honest state", async ({ page }) => {
  await page.goto("/admin");
  // B3 §11.6.2：四类主队列是主体首屏的一部分。
  await expect(page.locator(".admin__queue-overview-item")).toHaveCount(4);
  await expect(page.locator(".admin__read-at").first()).toContainText("读取时间");

  await page.getByRole("button", { name: /待治理工作/ }).click();
  await expect(page.locator(".admin__panel")).toHaveCount(6);
  await expect(page.locator(".admin__queue-state")).toHaveCount(4);

  const agent = page.locator(".admin__panel").filter({ has: page.locator("h2", { hasText: "Agent自动处理队列" }) });
  await expect(agent).toContainText("control.production_runs");
  // B3 §11.6.2：部分接通不得写成「未接入」，HOLD 领域单独标出。
  await expect(agent).toContainText("部分接通 · H-13");
  await expect(agent).toContainText("进入条件");
  await expect(agent).toContainText("动作边界");

  const gate = page.locator(".admin__panel").filter({ has: page.locator("h2", { hasText: "独立审核/专业Gate等待队列" }) });
  await expect(gate).toContainText("control.gate_candidates");
  await expect(gate).toContainText("部分接通");

  const owner = page.locator(".admin__panel").filter({ has: page.locator("h2", { hasText: "Owner待决策队列" }) });
  await expect(owner).toContainText("control.owner_reviews");
  const risk = page.locator(".admin__panel").filter({ has: page.locator("h2", { hasText: "异常与风险处理队列" }) });
  await expect(risk).toContainText("control.invalidation_events");
});

test("A-02 selected governance task shows precise revision, decision panel and audit timeline", async ({ page }) => {
  await page.route("**/api/auth/me", route => route.fulfill({
    json: { authenticated: true, user: { user_id: "u-reviewer", email: "reviewer@example.com", username: "审", roles: ["reviewer"] } },
  }));
  await page.route("**/api/governance/gates/pending", route => route.fulfill({
    json: {
      works: [{
        work_id: "work-abc123",
        revision_id: "rev-0007",
        title: "水巷之间",
        revision_no: "7",
        content: JSON.stringify({ beats: [{ title: "首章", narration: "旁白", visual: "画面" }] }),
        created_at: "2026-12-06 10:00",
      }],
    },
  }));
  await page.goto("/admin");
  await page.getByRole("button", { name: /待治理工作/ }).click();

  const gate = page.locator(".admin__panel").filter({ has: page.locator("h2", { hasText: "独立审核/专业Gate等待队列" }) });
  await expect(gate).toContainText("水巷之间");
  await gate.getByRole("button", { name: "查看任务详情" }).click();

  const detail = gate.locator(".admin__task-detail");
  await expect(detail).toBeVisible();
  await expect(detail).toContainText("work work-abc123");
  await expect(detail).toContainText("rev-0007");
  await expect(detail).toContainText("expectedVersion");
  await expect(detail.locator(".admin__decision")).toContainText("决策面板");
  await expect(detail.locator(".admin__decision")).toContainText("决定理由");
  await expect(detail.locator(".admin__audit")).toContainText("审计时间线");
  await expect(detail.locator(".admin__audit")).toContainText("2026-12-06 10:00");
  // 理由未持久化必须如实说明，不伪装已写入真源。
  await expect(detail.locator(".admin__decision")).toContainText("不写入真源");
  await expect(gate.getByRole("button", { name: "收起详情" })).toBeVisible();
});

test("A-11 Admin has no demo entry: ?demo=1 renders the live surface only", async ({ page }) => {
  // MAB-LIVE-FIRST-01（2026-12-10）：管理台只有真实数据一条路，`?demo=1` 演示入口已撤除。
  const apiCalls: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/")) apiCalls.push(request.url());
  });
  await page.goto("/admin?demo=1");
  await expect(page.locator(".admin__demo-banner")).toHaveCount(0);
  await expect(page.locator(".admin__nav-item")).toHaveCount(8);

  await page.getByRole("button", { name: /待治理工作/ }).click();
  const gate = page.locator(".admin__panel").filter({ has: page.locator("h2", { hasText: "独立审核/专业Gate等待队列" }) });
  await expect(gate).toContainText("请用审核者账号登录。");
  await expect(gate).not.toContainText("演示作品 · 金泽桥寺");
  // 演示夹具曾以「零 /api/** 请求」为特征；撤除后真实读取路径必须仍然生效。
  expect(apiCalls.length).toBeGreaterThan(0);
});

test("A-11 Live independent queue stays empty and never injects demo tasks", async ({ page }) => {
  await page.goto("/admin");
  await page.getByRole("button", { name: /待治理工作/ }).click();
  const gate = page.locator(".admin__panel").filter({ has: page.locator("h2", { hasText: "独立审核/专业Gate等待队列" }) });
  await expect(gate).toContainText("请用审核者账号登录。");
  await expect(gate).not.toContainText("演示作品 · 金泽桥寺");
});

test("A-09 platform runtime keeps configuration, health and not-connected apart", async ({ page }) => {
  // B3 STC03-A09：三态必须分开；配置齐备不得当成服务健康；未接入服务保持 HOLD。
  await page.route("**/api/auth/me", (route) => route.fulfill({
    json: { authenticated: true, user: { user_id: "u-operator-sample", email: "operator@example.com", username: "运营", roles: ["operator"] } },
  }));
  await page.route("**/api/admin/metrics", (route) => route.fulfill({
    json: {
      ok: true,
      platform_runtime: {
        checked_at: "2026-12-10T06:00:00.000Z",
        configuration: {
          state: "CONFIGURATION_ONLY",
          ready: true,
          note: "配置齐备：这只说明部署里的配置项在，不代表任何服务正在运行。",
          components: [{ id: "independent_gate", status: "CONFIGURED", missing_keys: [] }],
        },
        health: { state: "HEALTHY", probe: "select 1（数据库一次真实往返）", latency_ms: 12, checked_at: "2026-12-10T06:00:00.000Z", error: null },
        not_connected: [{ id: "runner", label: "生产执行 Runner", why: "没有心跳上报通道，无法判断进程是否在跑。" }],
        task_execution: { state: "LIVE", error: null, running: 2, hold: 3, failed: 1, passed: 5, last_started_at: "2026-12-10 01:00:00+00", last_finished_at: null, oldest_running_started_at: "2026-11-13 06:58:56+00" },
        migration_ledger: { count: 50, note: "账本行数；是否与目录一致需单独比对。" },
        note: "三态分开陈述。",
      },
    },
  }));
  await page.route("**/api/admin/metrics/engagement", (route) => route.fulfill({
    json: { ok: true, engagement: { views: 7, favorites: 2, comments: 1, available: true } },
  }));

  await page.goto("/admin");
  await page.locator(".admin__nav-item").filter({ hasText: "平台运行" }).click();

  const runtime = page.locator('section[aria-label="平台运行三态"]');
  await expect(runtime).toBeVisible();
  await expect(runtime).toContainText("① 配置检查（CONFIGURATION ONLY）");
  await expect(runtime).toContainText("配置齐备 · 不代表服务可用");
  await expect(runtime).toContainText("② 实时健康（HEALTH）");
  await expect(runtime).toContainText("数据库往返正常");
  await expect(runtime).toContainText("延迟 12 ms");
  await expect(runtime).toContainText("③ 未接入（NOT CONNECTED · HOLD）");
  await expect(runtime).toContainText("未接入 HOLD");
  await expect(runtime).toContainText("生产执行 Runner");
  // 任务执行用真实行数，不用模拟态；也不给自动修复入口。
  await expect(runtime).toContainText("运行中 2 件");
  await expect(runtime).toContainText("失败 1 件");
  await expect(runtime).toContainText("通过 5 件");
  await expect(runtime).toContainText("最早一件开始于 2026-11-13 06:58:56");
  await expect(runtime).toContainText("账本 50 条");
  await expect(runtime.getByRole("button", { name: /修复|自动修复/ })).toHaveCount(0);

  const stats = page.locator('section[aria-label="观看收藏评论统计"]');
  await expect(stats).toContainText("观看");
  await expect(stats.locator("tbody tr")).toHaveCount(3);
  await expect(stats).toContainText("7");
});

test("ADM-V12 Admin keeps one work surface across viewports and stays keyboard operable", async ({ page }) => {
  // 《Admin屏幕级施工图补充》§6：桌面/平板/手机结构、键盘可达与焦点可见必须有真实浏览器证据。
  // 真实屏幕阅读器实测仍为 NOT_RUN，本用例不冒充无障碍通过。
  const measure = () => page.evaluate(() => {
    const el = document.scrollingElement ?? document.documentElement;
    return { scrollW: el.scrollWidth, clientW: el.clientWidth };
  });

  for (const viewport of [{ width: 1440, height: 900 }, { width: 1024, height: 768 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/admin");
    const box = await measure();
    expect(box.scrollW, `页面横向溢出 @${viewport.width}px`).toBeLessThanOrEqual(box.clientW + 1);
    // 标题区、八工作区导航与当前分区名在三种视口都必须仍在同一工作面内可见。
    await expect(page.locator(".admin__head h1")).toBeVisible();
    await expect(page.locator(".admin__nav-item")).toHaveCount(8);
    await expect(page.locator(".admin__sect-title")).toBeVisible();
  }

  // 键盘：导航可聚焦、Enter 可切换工作区，且切换后分区名同步（不依赖鼠标命中）。
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/admin");
  const navTarget = page.locator(".admin__nav-item").filter({ hasText: "治理记录" });
  await navTarget.focus();
  await expect(navTarget).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator(".admin__sect-title")).toHaveText("治理记录");
  await expect(navTarget).toHaveAttribute("aria-current", "page");
});
