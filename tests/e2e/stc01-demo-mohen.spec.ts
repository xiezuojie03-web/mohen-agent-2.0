import { test, expect, type Page } from "@playwright/test";

// STC-01 Demo 验收（§12.2/§12.4/§13.6.8）：
// 显式入口进入/退出/重置、固定可见标记、全局MoHen建议/确认/模拟任务/Receipt/结果返回、
// 页面导航后同一Demo任务与上下文不丢失、网络隔离守卫证明零 Live /api/** 调用。
// Demo 与正式业务数据隔离：Demo通过不代表Live通过（Live验收见 P1-02/E-04 接线后）。

const BANNER_TEXT = "演示模式｜数据均为模拟｜不会写入真实业务";
const DEMO_SESSION_KEY = "mohen:demo-session:v1";
// 确定性时序：DRAFT→QUEUED(250ms)→RUNNING(600ms)→WAITING_CONFIRMATION(900ms)→确认后 RUNNING(500ms)→COMPLETED(700ms)
const TO_CONFIRMATION_MS = 250 + 600 + 900;
const TO_COMPLETED_MS = 500 + 700;

/** 显式进入演示（等待客户端水合完成后再点击，避免水合竞态丢失点击）。 */
async function enterDemoFromEntry(page: Page) {
  await expect(async () => {
    await page.locator(".mo-demo-entry__role", { hasText: "演示创作者" }).click();
    await expect(page.locator(".mo-demo-entry__role", { hasText: "演示创作者" })).toHaveClass(/is-active/);
  }).toPass();
  await expect(async () => {
    // 点击后页面可能已切换为「当前已在演示模式」分支；两种分支都能回到首页。
    const enterButton = page.getByRole("button", { name: "进入演示体验" });
    if (await enterButton.count()) {
      await enterButton.click();
    } else {
      await page.getByRole("button", { name: "继续演示" }).click();
    }
    await expect(page).toHaveURL(/\/$/);
    // 30s：dev 首次编译 /demo 与 / 可能超过 15s，避免把冷启动编译延迟判成产品缺陷。
  }).toPass({ timeout: 30_000 });
  await expect(page.locator(".mo-demo-banner")).toContainText(BANNER_TEXT);
}

test.describe("STC-01 demo mohen", () => {
  test("explicit entry page offers five demo actors and enters demo with the fixed banner", async ({ page }) => {
    await page.goto("/demo");
    await expect(page.locator(".mo-demo-entry")).toBeVisible();
    await expect(page.locator(".mo-demo-entry__title")).toHaveText("演示体验");
    await expect(page.locator(".mo-demo-entry__role")).toHaveCount(5);
    await expect(page.locator(".mo-demo-entry__notes")).toContainText("禁止任何 /api/** 正式业务请求");

    await enterDemoFromEntry(page);
    const session = await page.evaluate((key) => sessionStorage.getItem(key), DEMO_SESSION_KEY);
    expect(session).toBeTruthy();
  });

  test("full simulated loop: suggestion → confirm → task → receipt → result, with zero /api/** calls", async ({ page }) => {
    // /demo 页本身是 LIVE 挂载（进入演示前）：它的会话刷新由客户端 effect 发起，
    // 可能晚于 networkidle（水合时序），因此显式等该请求结束再开始记账。
    const initialSession = page.waitForResponse((response) => response.url().includes("/api/session/me"));
    await page.goto("/demo");
    await initialSession;
    const apiCalls: string[] = [];
    page.on("request", (request) => {
      const url = request.url();
      if (url.includes("/api/")) apiCalls.push(url);
    });
    await enterDemoFromEntry(page);

    // 唤起全局墨痕：建议卡（home 工作面）
    const seal = page.getByRole("button", { name: "唤起全局墨痕" });
    await seal.click();
    const panel = page.getByRole("dialog", { name: "墨痕助手面板" });
    await expect(panel).toBeVisible();
    await expect(panel.locator(".mohen-status-badge--simulated")).toContainText("SIMULATED");
    const suggestion = panel.locator(".mohen-host__suggestion");
    await expect(suggestion).toBeVisible();
    await suggestion.getByRole("button", { name: "采纳建议" }).click();

    // 确定性推进到等待确认
    await expect(panel.locator(".mohen-task-status")).toContainText("AWAITING_USER_CONFIRMATION", {
      timeout: TO_CONFIRMATION_MS + 3000,
    });
    const confirmation = panel.locator(".mohen-task-confirmation");
    await expect(confirmation).toBeVisible();
    await confirmation.getByRole("button", { name: "确认执行" }).click();

    // 确认后完成：结果返回 + 模拟回执
    await expect(panel.locator(".mohen-host__result")).toBeVisible({ timeout: TO_COMPLETED_MS + 3000 });
    await expect(panel.locator(".mohen-host__result")).toContainText("结果返回 · 模拟");
    await expect(panel.locator(".mohen-host__result")).toContainText("执行回执（模拟）");
    await expect(panel.locator(".mohen-task-status")).toContainText("COMPLETED");

    // 结果引用为Demo证据标签（持续标记演示）
    await expect(panel.locator(".mohen-evidence-label[data-simulated]").first()).toBeVisible();

    // 网络隔离：整个演示循环没有任何 /api/** 请求发出
    expect(apiCalls).toEqual([]);
  });

  test("navigation preserves the same demo task and context", async ({ page }) => {
    await page.goto("/demo");
    await enterDemoFromEntry(page);

    const seal = page.getByRole("button", { name: "唤起全局墨痕" });
    await seal.click();
    const panel = page.getByRole("dialog", { name: "墨痕助手面板" });
    await panel.locator(".mohen-host__suggestion").getByRole("button", { name: "采纳建议" }).click();
    await expect(panel.locator(".mohen-task-status")).toContainText("AWAITING_USER_CONFIRMATION", {
      timeout: TO_CONFIRMATION_MS + 3000,
    });
    const taskId = await panel.locator(".mohen-task-status__meta").textContent();

    // 页面导航：HOME → 探索 EXP（同一Tab，DemoSession 保持）
    await page.keyboard.press("Escape");
    await page.locator(".mo-nav__link", { hasText: "探索 EXP" }).first().click();
    await expect(page).toHaveURL(/\/explore/);
    await expect(page.locator(".mo-demo-banner")).toContainText(BANNER_TEXT);

    // 重新唤起：同一演示任务与回执线索不丢失
    await page.getByRole("button", { name: "唤起全局墨痕" }).click();
    const reopened = page.getByRole("dialog", { name: "墨痕助手面板" });
    await expect(reopened).toBeVisible();
    await expect(reopened.locator(".mohen-task-status")).toContainText("AWAITING_USER_CONFIRMATION");
    expect(await reopened.locator(".mohen-task-status__meta").textContent()).toEqual(taskId);
  });

  test("refresh during a waiting task preserves it and allows continued confirmation (B)", async ({ page }) => {
    await page.goto("/demo");
    await enterDemoFromEntry(page);

    const seal = page.getByRole("button", { name: "唤起全局墨痕" });
    await seal.click();
    const panel = page.getByRole("dialog", { name: "墨痕助手面板" });
    await panel.locator(".mohen-host__suggestion").getByRole("button", { name: "采纳建议" }).click();
    await expect(panel.locator(".mohen-task-status")).toContainText("AWAITING_USER_CONFIRMATION", {
      timeout: TO_CONFIRMATION_MS + 3000,
    });
    const taskId = await panel.locator(".mohen-task-status__meta").textContent();

    // 刷新（同一Tab）：DemoSession 与 TaskId 应保留，且等待确认状态可继续。
    await page.reload();
    await expect(page.locator(".mo-demo-banner")).toContainText(BANNER_TEXT);
    await page.getByRole("button", { name: "唤起全局墨痕" }).click();
    const reopened = page.getByRole("dialog", { name: "墨痕助手面板" });
    await expect(reopened.locator(".mohen-task-status")).toContainText("AWAITING_USER_CONFIRMATION");
    expect(await reopened.locator(".mohen-task-status__meta").textContent()).toEqual(taskId);

    // 刷新后仍可继续用户确认并完成（不丢失、不卡死、不重复执行）。
    await reopened.locator(".mohen-task-confirmation").getByRole("button", { name: "确认执行" }).click();
    await expect(reopened.locator(".mohen-host__result")).toBeVisible({ timeout: TO_COMPLETED_MS + 3000 });
    await expect(reopened.locator(".mohen-task-status")).toContainText("COMPLETED");
  });

  test("reset and exit demo clear the session state", async ({ page }) => {
    await page.goto("/demo");
    await enterDemoFromEntry(page);
    const banner = page.locator(".mo-demo-banner");
    await expect(banner).toBeVisible();

    // 重置演示：清空任务与交接线索，但保持演示模式
    const seal = page.getByRole("button", { name: "唤起全局墨痕" });
    await seal.click();
    await page.getByRole("dialog", { name: "墨痕助手面板" })
      .locator(".mohen-host__suggestion")
      .getByRole("button", { name: "采纳建议" })
      .click();
    await expect(page.getByRole("dialog", { name: "墨痕助手面板" }).locator(".mohen-task-status")).toBeVisible();
    await banner.getByRole("button", { name: "重置演示" }).click();
    await expect(banner).toBeVisible();
    const afterReset = await page.evaluate((key) => {
      const raw = sessionStorage.getItem(key);
      if (!raw) return null;
      const session = JSON.parse(raw) as { mohenTask: unknown };
      return session.mohenTask;
    }, DEMO_SESSION_KEY);
    expect(afterReset).toBeNull();

    // 退出演示：会话清除、标记消失、回到 Live
    await banner.getByRole("button", { name: "退出演示" }).click();
    await expect(page.locator(".mo-demo-banner")).toHaveCount(0);
    const session = await page.evaluate((key) => sessionStorage.getItem(key), DEMO_SESSION_KEY);
    expect(session).toBeNull();
  });
});
