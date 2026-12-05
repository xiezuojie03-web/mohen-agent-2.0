import { test, expect } from "@playwright/test";

// STC-05 W-01/W-02/W-03/C-02/C-03/C-05/C-06（B3图册V1.4 §3.6/§3.7 / 体验合同§8）：
// WATCH 策展与精确修订消费、typed ref 入口目标端重验与失败关闭、
// 进度/收藏/札记到门即停、watch 工作面注册到全局宿主。

const WORK_A = {
  work_id: "11111111-1111-4111-8111-111111111111",
  revision_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  revision_no: "3",
  title: "夹具作品甲",
  creator: "测试",
  published_at: "2026-11-01",
  content: JSON.stringify({
    beats: [
      { title: "第一章", visual: "甲一画面", narration: "甲一旁白", directorTimecodeMs: 0 },
      { title: "第二章", visual: "甲二画面", narration: "甲二旁白", directorTimecodeMs: 8000 },
    ],
  }),
};
const WORK_B = {
  work_id: "22222222-2222-4222-8222-222222222222",
  revision_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  revision_no: "1",
  title: "夹具作品乙",
  creator: "测试",
  published_at: "2026-11-02",
  content: JSON.stringify({
    beats: [{ title: "乙章", visual: "乙画面", narration: "乙旁白", directorTimecodeMs: 0 }],
  }),
};

async function mockCatalogue(page: import("@playwright/test").Page, works: unknown[]) {
  await page.route("**/api/works/published", route => route.fulfill({ json: { works } }));
}

test("W-01 gallery renders curated works and chapter reading with honest HOLD notes", async ({ page }) => {
  await mockCatalogue(page, [WORK_A, WORK_B]);
  await page.goto("/watch");
  await expect(page.locator(".watch__worklist .watch__work")).toHaveCount(2);
  await expect(page.getByText("已发布 · 版本 3")).toBeVisible();
  await expect(page.locator(".watch__worklist")).toContainText("夹具作品乙");
  // W-02/W-03 进度 HOLD：章节位置只在本页有效，不冒充观看进度。
  await expect(page.getByText(/观看进度与继续观看尚未接入/)).toBeVisible();
  await expect(page.getByText(/不会被保存或恢复/)).toBeVisible();
  // C-05 到门即停：收藏/札记/继续体验禁用且说明诚实。
  await expect(page.getByRole("button", { name: "收藏", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "札记", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "继续体验", exact: true })).toBeDisabled();
  await expect(page.getByText(/观看与停留不会自动形成兴趣或收藏/)).toBeVisible();
  // C-03 目标端缺口诚实说明。
  await expect(page.getByText(/EXP↔WATCH 双向连接尚未接入（C-03）/)).toBeVisible();
});

test("C-02 typed entry selects the exact work and shows source context", async ({ page }) => {
  await mockCatalogue(page, [WORK_A, WORK_B]);
  await page.goto(`/watch?work=${WORK_B.work_id}&revision=${WORK_B.revision_id}&from=home&return=/`);
  await expect(page.getByText("已发布 · 版本 1")).toBeVisible();
  await expect(page.getByRole("heading", { name: "乙章", exact: true })).toBeVisible();
  await expect(page.locator(".watch__entry-context")).toContainText("来自首页");
  await expect(page.locator(".watch__entry-context").getByRole("link", { name: "返回锚点" })).toHaveAttribute("href", "/");
});

test("C-02 withdrawn work fails closed with safe return anchor only", async ({ page }) => {
  await mockCatalogue(page, [WORK_A]);
  await page.goto(`/watch?work=${WORK_B.work_id}&revision=${WORK_B.revision_id}&from=home&return=%2F`);
  await expect(page.locator(".watch__entry-failed")).toContainText("指定作品当前不可消费");
  await expect(page.locator(".watch__entry-failed")).toContainText("已被撤回、资格失效或尚未发布");
  await expect(page.locator(".watch__entry-failed").getByRole("link", { name: "返回来源页面" })).toHaveAttribute("href", "/");
  // 其余合格作品仍可浏览。
  await expect(page.locator(".watch__worklist")).toContainText("夹具作品甲");
});

test("C-02 unsafe anchors and unknown sources are ignored", async ({ page }) => {
  await mockCatalogue(page, [WORK_A, WORK_B]);
  await page.goto(`/watch?work=${WORK_A.work_id}&from=admin&return=https%3A%2F%2Fevil.example%2Fx`);
  // 无来源情境、无返回链接；作品仍按默认目录选中（首部作品）。
  await expect(page.locator(".watch__entry-context")).toHaveCount(0);
  await expect(page.getByText("已发布 · 版本 3")).toBeVisible();
  await expect(page.locator(".watch__entry-failed")).toHaveCount(0);
});

test("C-02 invalid work reference is rejected without failing the gallery", async ({ page }) => {
  await mockCatalogue(page, [WORK_A, WORK_B]);
  await page.goto("/watch?work=not-a-uuid&from=home&return=/");
  await expect(page.locator(".watch__entry-failed")).toHaveCount(0);
  await expect(page.locator(".watch__worklist .watch__work")).toHaveCount(2);
});

test("C-06 watch registers on the global host (1/6) and unregisters on leave", async ({ page }) => {
  await mockCatalogue(page, [WORK_A]);
  await page.goto("/watch");
  await page.locator(".mohen-host__seal").click();
  await expect(page.locator(".mohen-host__meta")).toContainText("已注册工作面 1/6");
  await expect(page.locator(".mohen-host__adapters")).toContainText("观看 WATCH");
  await expect(page.locator(".mohen-host__adapters")).toContainText("尚未接线");
  await page.getByRole("button", { name: "收起面板" }).click();
  await page.goto("/");
  await page.locator(".mohen-host__seal").click();
  // WATCH adapter 随页面卸载注销；首页注册自己的 HOME adapter（1/6）。
  await expect(page.locator(".mohen-host__meta")).toContainText("已注册工作面 1/6");
  await expect(page.locator(".mohen-host__adapters")).toContainText("首页 HOME");
  await expect(page.locator(".mohen-host__adapters")).not.toContainText("观看 WATCH");
});

test("C-02 HOME watch card shows honest curated works preview", async ({ page }) => {
  await page.goto("/");
  const card = page.locator(".mo-mode-card--watch");
  await expect(card.locator(".mo-mode-card__preview-head")).toBeVisible();
  const links = card.locator(".mo-mode-card__preview-list a");
  const empty = card.locator(".mo-mode-card__preview-empty");
  const linkCount = await links.count();
  const emptyCount = await empty.count();
  expect(linkCount + emptyCount).toBeGreaterThan(0);
  if (linkCount > 0) {
    for (let i = 0; i < linkCount; i++) {
      const href = await links.nth(i).getAttribute("href");
      expect(href).toContain("/watch?work=");
      expect(href).toContain("from=home");
      expect(href).toContain("return=%2F");
    }
  }
});
