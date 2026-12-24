import { test, expect } from "@playwright/test";

// STC-05 W-01/W-02/W-03/C-02/C-03/C-05/C-06（B3图册V1.4 §3.6/§3.7 / 体验合同§8）：
// WATCH 策展作品世界与精确修订消费、typed ref 入口目标端重验与失败关闭、
// 进度/收藏/札记到门即停、watch 工作面注册到全局宿主。
// W-01 首次进入为策展作品世界（不再自动打开阅读器）；Demo 模式走 DemoSession 夹具、不调用 Live API。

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

test("W-01 gallery renders curated world then immersive reader with honest HOLD notes", async ({ page }) => {
  await mockCatalogue(page, [WORK_A, WORK_B]);
  await page.goto("/watch");
  // 首次进入：策展作品世界（不自动打开阅读器）。
  // STC-06-R R4 定点整改：世界标题按 PDW-06 R4 `#watchWorld` 与 B3 §11.8.2 A1 改为「在作品中，继续发现」
  // （旧行为：「沿着编辑策展，进入一部完整作品」）。属于原型基线对齐，非能力删减。
  await expect(page.getByRole("heading", { name: "在作品中，继续发现" })).toBeVisible();
  await expect(page.locator(".watch-world__grid .watch-world-card")).toHaveCount(2);
  await expect(page.locator(".watch-world__grid")).toContainText("夹具作品甲");
  await expect(page.locator(".watch-world__grid")).toContainText("夹具作品乙");
  // 点击作品卡进入沉浸阅读。
  await page.locator(".watch-world-card", { hasText: "夹具作品甲" }).click();
  await expect(page.getByText("已发布 · 版本 3")).toBeVisible();
  await expect(page.locator(".watch__worklist .watch__work")).toHaveCount(2);
  // W-02/W-03 进度 HOLD：章节位置只在本页有效，不冒充观看进度。
  await expect(page.getByText(/观看进度与继续观看尚未接入/)).toBeVisible();
  await expect(page.getByText(/不会被保存或恢复/)).toBeVisible();
  // C-05 到门即停：收藏/札记/继续体验禁用且说明诚实。
  await expect(page.getByRole("button", { name: "收藏", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "札记", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "继续体验", exact: true })).toBeDisabled();
  await expect(page.getByText(/观看与停留不会自动形成兴趣或收藏/)).toBeVisible();
  // C-03 显式交接口径说明（Batch-19 WAT-012 局部准入）；EXP 侧 423/H-12/H-13 仍如实标注未开放。
  await expect(page.getByTestId("watch-c03-boundary-note")).toContainText("WATCH→EXP 显式交接入口");
  await expect(page.getByTestId("watch-c03-boundary-note")).toContainText("H-12");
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
  // 其余合格作品仍可在策展世界浏览。
  await expect(page.locator(".watch-world__grid")).toContainText("夹具作品甲");
});

test("C-02 unsafe anchors and unknown sources are ignored", async ({ page }) => {
  await mockCatalogue(page, [WORK_A, WORK_B]);
  await page.goto(`/watch?work=${WORK_A.work_id}&from=admin&return=https%3A%2F%2Fevil.example%2Fx`);
  // 无来源情境、无返回链接；入口作品仍按精确 work 选中。
  await expect(page.locator(".watch__entry-context")).toHaveCount(0);
  await expect(page.getByText("已发布 · 版本 3")).toBeVisible();
  await expect(page.locator(".watch__entry-failed")).toHaveCount(0);
});

test("C-02 invalid work reference is rejected without failing the gallery", async ({ page }) => {
  await mockCatalogue(page, [WORK_A, WORK_B]);
  await page.goto("/watch?work=not-a-uuid&from=home&return=/");
  await expect(page.locator(".watch__entry-failed")).toHaveCount(0);
  await expect(page.locator(".watch-world__grid .watch-world-card")).toHaveCount(2);
});

test("C-06 watch registers on the global host and unregisters on leave", async ({ page }) => {
  await mockCatalogue(page, [WORK_A]);
  await page.goto("/watch");
  await page.locator(".mohen-host__seal").click();
  await expect(page.locator(".mohen-context-summary strong")).toHaveText("观看 WATCH");
  await page.getByRole("button", { name: "收起面板" }).click();
  await page.goto("/");
  await page.locator(".mohen-host__seal").click();
  // WATCH adapter 随页面卸载注销；首页注册自己的 HOME adapter。
  await expect(page.locator(".mohen-context-summary strong")).toHaveText("首页 HOME");
  await expect(page.locator(".mohen-context-summary")).not.toContainText("观看 WATCH");
});

test("W-01 Demo curated world renders fixtures and opens a demo work", async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("mohen:demo-session:v1", JSON.stringify({
      schemaVersion: 1,
      actor: "demo:reader",
      fixtureVersion: 1,
      startedAt: new Date().toISOString(),
      mohenTask: null,
      handoffTrail: [],
      surfaceResets: {},
      expState: null,
      studioState: null,
      adminState: null,
      watchState: null,
    }));
  });
  await page.goto("/watch");
  // STC-06-R：演示目录新增 2 件与 HOME 策展卡绑定的演示作品（C-02 身份链），
  // 计数由 3 更新为 5；世界仍为单一策展网格，不拆成标签页。
  await expect(page.locator(".watch-world__grid .watch-world-card")).toHaveCount(5);
  await expect(page.locator(".watch-world")).toContainText("演示样例");
  // 打开一个演示作品，进入演示阅读器。
  await page.locator(".watch-world-card", { hasText: "金泽桥梁志" }).click();
  await expect(page.getByText("演示样例 · 修订 3")).toBeVisible();
  await expect(page.getByRole("heading", { name: "第一章 · 万安桥" })).toBeVisible();
  await expect(page.getByText(/演示进度只在本 Session 内恢复/)).toBeVisible();
});
