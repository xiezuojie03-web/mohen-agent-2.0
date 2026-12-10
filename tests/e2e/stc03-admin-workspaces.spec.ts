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
  // 签核记录已直读签发真源（control.gate_audits），八个工作区中只剩「质控与治理规则」为 HOLD。
  await expect(page.locator(".admin__nav-hold")).toHaveCount(1);
  await expect(page.locator(".admin__nav-item").filter({ hasText: "质控与治理规则" }).locator(".admin__nav-hold")).toBeVisible();
  await expect(page.locator(".admin__nav-item").filter({ hasText: "治理记录" }).locator(".admin__nav-hold")).toHaveCount(0);
  await expect(page.locator(".admin__migration-note")).toContainText("八工作区重组");
});

test("A-01 governance overview renders six paths and six decision identities", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.locator("h1")).toHaveText("治理总览");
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
});

test("A-01 work-to-govern shows four queues, only independent review live", async ({ page }) => {
  await page.goto("/admin");
  await page.getByRole("button", { name: /待治理工作/ }).click();
  await expect(page.locator("h1")).toHaveText("待治理工作");
  // A-02 填充后「待治理工作」= 1 个统一治理任务投影 + 4 个队列面板。
  await expect(page.locator(".admin__panel")).toHaveCount(5);
  await expect(page.locator(".admin__panel h2", { hasText: "统一治理任务投影" })).toBeVisible();
  for (const label of ["Agent自动处理队列", "Owner待决策队列", "独立审核/专业Gate等待队列", "异常与风险处理队列"]) {
    await expect(page.locator(".admin__panel h2", { hasText: label })).toBeVisible();
  }
  await expect(page.locator(".admin__panel").filter({ has: page.locator("h2", { hasText: "独立审核/专业Gate等待队列" }) })).toContainText("请用审核者账号登录。");
  await expect(page.getByText(/到门即停：本批次不新增表、Route、RLS 或权限（H-13\/HOLD）。/)).toHaveCount(3);
});

test("A-02 quality control and records stay honest HOLD until H-13 closes", async ({ page }) => {
  await page.goto("/admin");
  await page.getByRole("button", { name: /质控与治理规则/ }).click();
  await expect(page.locator("h1")).toHaveText("质控与治理规则");
  await expect(page.getByText(/尚未接入（H-13 未关闭）/)).toBeVisible();
  await expect(page.getByText(/在 H-13 关闭前不创建治理真源/)).toBeVisible();
  await page.getByRole("button", { name: /治理记录/ }).click();
  await expect(page.locator("h1")).toHaveText("治理记录");
  // 六门签发记录已接通；跨域统一审计索引仍属 H-13，须如实标注不可冒充已接通。
  await expect(page.getByText(/已接通：六门签发记录/)).toBeVisible();
  await expect(page.getByText(/仍属 H-13\/未接通：跨域统一审计索引/)).toBeVisible();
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
  await expect(page.locator("h1")).toHaveText("治理记录");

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
  await expect(page.locator("h1")).toHaveText("用户与权限治理");
  await expect(page.locator(".admin__panel h2", { hasText: "账户与授权生命周期（A-04 · H-14/HOLD）" })).toBeVisible();
  await expect(page.getByText(/尚未接入（H-14\/HOLD）/)).toBeVisible();
  await expect(page.getByText(/到门即停：本批次不新增表\/API、不改身份权限\/RLS。/)).toBeVisible();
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
  await expect(page.locator(".admin__panel")).toHaveCount(5);
  await expect(page.locator(".admin__queue-state")).toHaveCount(4);

  const agent = page.locator(".admin__panel").filter({ has: page.locator("h2", { hasText: "Agent自动处理队列" }) });
  await expect(agent).toContainText("control.production_runs");
  await expect(agent).toContainText("未接入HOLD");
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
