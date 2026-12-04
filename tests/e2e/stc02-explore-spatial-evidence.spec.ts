import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { browserRequests } from "./mab-browser-request";

// STC-02 X-04：EXP 空间证据面板接线（API-018）。
// 只验证诚实状态呈现：401 登录态、空主张态/服务不可用态、且任何状态下不渲染地图几何。

test("STC-02 X-04 spatial evidence API rejects unauthenticated access", async ({ request }) => {
  const response = await request.get("/api/explore/spatial");
  expect(response.status()).toBe(401);
});

test("STC-02 X-04 anonymous spatial panel shows login-required state", async ({ page }) => {
  await page.goto("/explore");
  await page.locator(".explore__viewtab", { hasText: "空间" }).click();
  await expect(page.locator(".explore__canvas")).toContainText("请先登录后再查看空间证据");
});

test("STC-02 X-04 registered user spatial panel shows evidence state, never a map", async ({ page }) => {
  const request = await browserRequests(page);
  const email = `stc02-spatial-${randomUUID()}@example.invalid`;
  const password = `Synthetic-${randomUUID()}`;
  const registration = await request.post("/api/auth/register", {
    data: { email, username: "STC02空间证据用户", password },
  });
  expect(registration.status()).toBe(200);

  await page.goto("/explore");
  await page.locator(".explore__viewtab", { hasText: "空间" }).click();
  // 登录用户必须进入真实证据状态（空主张 / 未验证主张 / 服务不可用），而不是登录提示。
  await expect(page.locator(".explore__canvas")).toContainText(/历史空间主张|空间证据服务暂不可用/);
  await expect(page.locator(".explore__canvas")).not.toContainText("请先登录后再查看空间证据");
  // 诚实性底线：本面板不渲染任何地图几何层。
  await expect(page.locator(".explore__canvas [data-map]")).toHaveCount(0);
});
