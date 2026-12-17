// STC-02 C-01：EXP 入口 typed refs（topic/from/return/card/object/phase）与返回锚点验收。
// 覆盖：来自首页的最小情境条、返回来处锚点、失效/缺省参数安全降级、ReturnAnchor 往返恢复视角。
import { expect, test } from "@playwright/test";

test("带 topic 的首页入口显示视角情境条与完整的返回来处锚点", async ({ page }) => {
  await page.goto(
    "/explore?topic=home-water-city&from=home&return=water-city&card=demo%3Ahome%2Fvase&phase=0.4200",
  );
  const origin = page.locator(".explore__origin");
  await expect(origin).toHaveCount(1);
  await expect(origin).toContainText("来自首页「江河与城市」视角");

  const back = page.locator(".r4-exp-tool-btn", { hasText: "返回来处" });
  await expect(back).toHaveCount(1);
  const href = (await back.getAttribute("href")) ?? "";
  const url = new URL(href, "http://localhost");
  expect(url.pathname).toBe("/");
  expect(url.searchParams.get("return")).toBe("water-city");
  expect(url.searchParams.get("card")).toBe("demo:home/vase");
  expect(url.searchParams.get("phase")).toBe("0.4200");
});

test("无 topic 时已登记 return 视角沿用名称，未登记值不编造视角名", async ({ page }) => {
  await page.goto("/explore?from=home&return=objects-life");
  const origin = page.locator(".explore__origin");
  await expect(origin).toHaveCount(1);
  // return 指向已登记视角：沿用其正式名称，不算编造。
  await expect(origin).toContainText("来自首页「器物与生活」视角");
  const href = (await page.locator(".r4-exp-tool-btn", { hasText: "返回来处" }).getAttribute("href")) ?? "";
  expect(new URL(href, "http://localhost").searchParams.get("return")).toBe("objects-life");

  // 未登记视角：退回最小情境，不编造视角名称，但仍保留原始 return 以便往返。
  await page.goto("/explore?from=home&return=no-such-perspective");
  const minimal = page.locator(".explore__origin");
  await expect(minimal).toHaveText(/来自首页发现舞台/);
  await expect(minimal).not.toContainText("「");
  const minimalHref = (await page.locator(".r4-exp-tool-btn", { hasText: "返回来处" }).getAttribute("href")) ?? "";
  expect(new URL(minimalHref, "http://localhost").searchParams.get("return")).toBe("no-such-perspective");
});

test("直接访问 EXP 不显示首页情境条", async ({ page }) => {
  await page.goto("/explore");
  await expect(page.locator(".explore__origin")).toHaveCount(0);
  await expect(page.locator("body")).toContainText(/探索/);
});

test("返回锚点往返：EXP 返回后首页恢复原视角标签", async ({ page }) => {
  await page.goto("/explore?topic=home-art-people&from=home&return=art-people");
  const origin = page.locator(".explore__origin");
  await expect(origin).toContainText("来自首页「艺术与人物」视角");
  await page.locator(".r4-exp-tool-btn", { hasText: "返回来处" }).click();
  await expect(page.locator(".mo-discovery")).toHaveCount(1);
  await expect(page.locator(".mo-discovery__dock-btn[aria-pressed='true']")).toHaveText("艺术与人物");
});
