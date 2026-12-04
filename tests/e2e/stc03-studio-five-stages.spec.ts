import { test, expect } from "@playwright/test";
import { registerBrowserSession } from "./mab-browser-request";

// STC-03 S-01（B3图册V1.4 §3.4 / 体验合同§5.1）：Studio 五阶段与 U0—U4 决策关口。
// 全部状态由真实页面动作派生：打开页面不等于确认；宿主面板只显示诚实的「未接线」。

test("S-01 Studio renders five stages with all gates pending on entry", async ({ page }) => {
  await registerBrowserSession(page, "stc03-s01");
  await page.goto("/studio");
  await expect(page.locator(".studio__stage")).toHaveCount(5);
  await expect(page.locator(".studio__stage-gate")).toHaveText([
    /U0 待确认/, /U1 待确认/, /U2 待确认/, /U3 待确认/, /U4 待确认/,
  ]);
  await expect(page.locator(".studio__gate-legend")).toContainText("D00—D05");
  await expect(page.locator(".studio__gate-legend")).toContainText("G0—G5");
  await expect(page.locator(".studio__gate-hint")).toContainText("下一步关口 U0 委托确认（待确认）");
  await expect(page.locator(".mohen-host__seal")).toHaveCount(1);
  await page.locator(".mohen-host__seal").click();
  await expect(page.locator(".mohen-host__meta")).toContainText("已注册工作面 1/6");
  await expect(page.locator(".mohen-host__adapter")).toContainText("创作 Studio · 尚未接线");
});

test("S-01 driving U0→U1→U2 reject→U2 adopt derives gate and stage states", async ({ page }) => {
  await registerBrowserSession(page, "stc03-s01-drive");
  await page.route("**/api/studio/projects", route => route.request().method() === "POST"
    ? route.fulfill({ json: { ok: true, project: { project_id: "stc03-project", project_title: "STC03五阶段" } } })
    : route.fulfill({ json: { ok: true, projects: [] } }));
  await page.route("**/api/studio/research-tasks", route => route.fulfill({
    json: { ok: true, task_id: "stc03-task", status: "done", decision: { mohenLine: "夹具发现", materials: [], gaps: [] } },
  }));
  await page.route("**/api/studio/director-plans", route => route.fulfill({
    json: { ok: true, plan_id: "stc03-plan", facts: [],
      planA: { angle: "从空间看变化", points: ["观察地点"] },
      planB: { angle: "从日常生活进入", points: ["观察活动"] } },
  }));
  await page.route("**/api/studio/director-plans/stc03-plan/select", route => route.fulfill({
    json: { ok: true, beats: [{ title: "首章", visual: "预览画面", narration: "预览旁白", provenanceRefs: [], directorTimecodeMs: 0 }] },
  }));
  await page.route("**/api/studio/director-plans/stc03-plan/panels", route => route.fulfill({ status: 503, json: { ok: false } }));
  await page.goto("/studio");

  // U0：发出第一句委托后确认，进入「研究」阶段。
  await page.getByLabel("向墨痕委托或提问").fill("研究城市生活");
  await page.getByRole("button", { name: "发送", exact: true }).click();
  await expect(page.locator(".studio__stage-gate").nth(0)).toContainText("U0 已确认");
  await expect(page.locator(".studio__stage.is-active")).toHaveCount(1);
  await expect(page.locator(".studio__stage.is-active")).toContainText("研究");
  await expect(page.locator(".studio__gate-hint")).toContainText("下一步关口 U1 研究充分性（待确认）");

  // U1：点「生成方案」= 研究材料足够，进入「认识」阶段。
  await page.getByRole("button", { name: "生成方案", exact: true }).click();
  await expect(page.locator(".studio__stage-gate").nth(1)).toContainText("U1 已确认");
  await expect(page.locator(".studio__stage.is-active")).toContainText("认识");
  await expect(page.locator(".studio__stage-gate").nth(2)).toContainText("U2 待确认");

  // U2 拒绝返回：预览方案 A 后「取消比较」，原作品未改变。
  await page.locator(".studio__plan--a").click();
  await expect(page.getByRole("button", { name: "采纳方案 A", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "取消比较", exact: true }).click();
  await expect(page.locator(".studio__stage-gate").nth(2)).toContainText("U2 拒绝返回");
  await expect(page.locator(".studio").getByRole("status").filter({ hasText: "已返回" })).toBeVisible();
  await expect(page.locator(".studio__gate-hint")).toContainText("下一步关口 U2 认识与方向确认（拒绝返回）");

  // U2 确认：重新比较并采纳方案 A，进入「创作」阶段，U3 仍待确认。
  await page.locator(".studio__plan--a").click();
  await page.getByRole("button", { name: "采纳方案 A", exact: true }).click();
  await expect(page.locator(".studio__preview-visual")).toHaveText("预览画面");
  await expect(page.locator(".studio__stage-gate").nth(2)).toContainText("U2 已确认");
  await expect(page.locator(".studio__stage.is-active")).toContainText("创作");
  await expect(page.locator(".studio__stage-gate").nth(3)).toContainText("U3 待确认");
  await expect(page.locator(".studio__gate-hint")).toContainText("下一步关口 U3 作品版本确认（待确认）");
});
