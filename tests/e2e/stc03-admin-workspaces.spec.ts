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
  await expect(page.locator(".admin__panel")).toHaveCount(4);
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
  await expect(page.locator(".mohen-host__meta")).toContainText("已注册工作面 1/6");
  await expect(page.locator(".mohen-host__adapter")).toContainText("运营管理 Admin · 尚未接线");
});
