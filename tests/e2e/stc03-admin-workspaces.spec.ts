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
  await expect(page.locator(".admin__nav-hold")).toHaveCount(2);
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
  await expect(page.locator(".admin__panel").filter({ hasText: "独立审核/专业Gate等待队列" })).toContainText("请用审核者账号登录。");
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
  await expect(page.getByText(/统一审计索引尚未接入（H-13\/HOLD）/)).toBeVisible();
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

  const agent = page.locator(".admin__panel").filter({ hasText: "Agent自动处理队列" });
  await expect(agent).toContainText("control.production_runs");
  await expect(agent).toContainText("未接入HOLD");
  await expect(agent).toContainText("进入条件");
  await expect(agent).toContainText("动作边界");

  const gate = page.locator(".admin__panel").filter({ hasText: "独立审核/专业Gate等待队列" });
  await expect(gate).toContainText("control.gate_candidates");
  await expect(gate).toContainText("部分接通");

  const owner = page.locator(".admin__panel").filter({ hasText: "Owner待决策队列" });
  await expect(owner).toContainText("control.owner_reviews");
  const risk = page.locator(".admin__panel").filter({ hasText: "异常与风险处理队列" });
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

  const gate = page.locator(".admin__panel").filter({ hasText: "独立审核/专业Gate等待队列" });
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

test("A-11 Admin demo fixture drives independent queue with zero /api/** and restores after refresh", async ({ page }) => {
  const sessionKey = "mohen:demo-session:v1";
  await page.addInitScript((key) => {
    // reload() 也会执行 init script；只在首次进入时种入会话，否则会抹掉待验证的持久化状态。
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, JSON.stringify({
      schemaVersion: 1,
      actor: "demo:reviewer",
      fixtureVersion: 1,
      startedAt: new Date().toISOString(),
      mohenTask: null,
      handoffTrail: [],
      surfaceResets: {},
      expState: null,
      studioState: null,
      adminState: null,
    }));
  }, sessionKey);

  const apiCalls: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/")) apiCalls.push(request.url());
  });
  await page.goto("/admin?demo=1");
  await expect(page.locator(".admin__demo-banner")).toContainText("四队列与治理动作均为模拟投影");

  await page.getByRole("button", { name: /待治理工作/ }).click();
  const gate = page.locator(".admin__panel").filter({ hasText: "独立审核/专业Gate等待队列" });
  await expect(gate).toContainText("演示作品 · 金泽桥寺");
  await gate.getByRole("button", { name: "查看任务详情" }).first().click();
  await expect(gate.locator(".admin__task-detail")).toContainText("work demo:work/jinze-bridges");
  await gate.getByRole("button", { name: "签核通过" }).first().click();
  await expect(gate.locator(".admin__asset")).toHaveCount(1);

  await page.reload();
  await page.getByRole("button", { name: /待治理工作/ }).click();
  const restored = page.locator(".admin__panel").filter({ hasText: "独立审核/专业Gate等待队列" });
  await expect(restored).toContainText("演示作品 · 寺与水道");
  expect(await page.evaluate((key) => sessionStorage.getItem(key), sessionKey)).toBeTruthy();
  expect(apiCalls).toEqual([]);
});

test("A-11 Live independent queue stays empty and never injects demo tasks", async ({ page }) => {
  await page.goto("/admin");
  await page.getByRole("button", { name: /待治理工作/ }).click();
  const gate = page.locator(".admin__panel").filter({ hasText: "独立审核/专业Gate等待队列" });
  await expect(gate).toContainText("请用审核者账号登录。");
  await expect(gate).not.toContainText("演示作品 · 金泽桥寺");
});
