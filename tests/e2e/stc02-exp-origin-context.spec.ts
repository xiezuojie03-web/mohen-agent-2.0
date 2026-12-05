// STC-02 C-01：EXP 入口 typed refs（topic/from/return）与返回锚点验收。
// 覆盖：来自首页的最小情境条、返回链接、失效/缺省参数安全降级、ReturnAnchor 往返恢复视角。
import { expect, test } from "@playwright/test";

test("带 topic 的首页入口显示视角情境条与返回锚点", async ({ page }) => {
  await page.goto("/explore?topic=home-water-city&from=home&return=water-city");
  const origin = page.locator(".explore__origin");
  await expect(origin).toHaveCount(1);
  await expect(origin).toContainText("来自首页「江河与城市」视角");
  const back = origin.locator("a.explore__origin-back");
  await expect(back).toHaveAttribute("href", "/?return=water-city");
});

test("无 topic 的首页入口仍显示返回锚点（最小情境不编造视角名）", async ({ page }) => {
  await page.goto("/explore?from=home&return=objects-life");
  const origin = page.locator(".explore__origin");
  await expect(origin).toHaveCount(1);
  await expect(origin).toContainText("来自首页发现舞台");
  await expect(origin.locator("a.explore__origin-back")).toHaveAttribute("href", "/?return=objects-life");
});

test("直接访问 EXP 不显示首页情境条", async ({ page }) => {
  await page.goto("/explore");
  await expect(page.locator(".explore__origin")).toHaveCount(0);
  await expect(page.locator("body")).toContainText(/探索|关系|时间|空间|证据/);
});

test("返回锚点往返：EXP 返回后首页恢复原视角标签", async ({ page }) => {
  await page.goto("/explore?topic=home-art-people&from=home&return=art-people");
  const origin = page.locator(".explore__origin");
  await expect(origin).toContainText("来自首页「艺术与人物」视角");
  await origin.locator("a.explore__origin-back").click();
  await expect(page.locator(".mo-discovery")).toHaveCount(1);
  await expect(page.locator(".mo-discovery__dock-btn[aria-pressed='true']")).toHaveText("艺术与人物");
});
