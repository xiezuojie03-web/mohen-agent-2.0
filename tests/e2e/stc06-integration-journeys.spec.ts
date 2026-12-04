import { test, expect } from "@playwright/test";
import { registerBrowserSession } from "./mab-browser-request";

// STC-06 全平台集成旅程（PLAN V1.54 §7.2 / R-01—R-13）：
// 六路由统一壳、HOME→WATCH 型化往返、撤回 fail-closed、搜索→WATCH、
// Studio→Admin 链、EXP 匿名/会话、个人空间与 WATCH 个人间隙、
// 宿主全旅程诚实态、多视口无横向溢出。

const WORK_A = {
  work_id: "11111111-1111-4111-8111-111111111111",
  revision_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  revision_no: "3",
  title: "集成作品甲",
  creator: "测试",
  published_at: "2026-11-01",
  content: JSON.stringify({
    beats: [
      { title: "甲第一章", visual: "甲一画面", narration: "甲一旁白", directorTimecodeMs: 0 },
      { title: "甲第二章", visual: "甲二画面", narration: "甲二旁白", directorTimecodeMs: 8000 },
    ],
  }),
};
const WORK_B = {
  work_id: "22222222-2222-4222-8222-222222222222",
  revision_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  revision_no: "1",
  title: "集成作品乙",
  creator: "测试",
  published_at: "2026-11-02",
  content: JSON.stringify({
    beats: [{ title: "乙章", visual: "乙画面", narration: "乙旁白", directorTimecodeMs: 0 }],
  }),
};

async function mockCatalogue(page: import("@playwright/test").Page, works: unknown[]) {
  await page.route("**/api/works/published", route => route.fulfill({ json: { works } }));
}

test("J1 R-01/R-12 unified shell renders on all six workface routes", async ({ page }) => {
  await registerBrowserSession(page, "stc06-j1");
  for (const path of ["/", "/explore", "/studio", "/admin", "/personal", "/watch"]) {
    await page.goto(path);
    await expect(page.locator(".mo-nav")).toHaveCount(1);
    await expect(page.locator(".mo-global-footer")).toHaveCount(1);
    await expect(page.locator(".mo-mobile-nav")).toHaveCount(1);
    await expect(page.locator(".mohen-host__seal")).toHaveCount(1);
  }
});

test("J2 R-04 HOME→WATCH typed entry selects exact work and returns home via anchor", async ({ page }) => {
  await mockCatalogue(page, [WORK_A, WORK_B]);
  await page.goto(`/watch?work=${WORK_A.work_id}&revision=${WORK_A.revision_id}&from=home&return=%2F`);
  await expect(page.locator(".watch__entry-context")).toContainText("来自首页");
  await expect(page.getByText("已发布 · 版本 3")).toBeVisible();
  const back = page.locator(".watch__entry-context").getByRole("link", { name: "返回锚点" });
  await expect(back).toHaveAttribute("href", "/");
  await back.click();
  await expect(page.locator(".mo-discovery")).toHaveCount(1);
  await expect(page.locator(".mo-discovery__tab[aria-selected='true']")).toBeVisible();
});

test("J2 R-04/R-08 withdrawn entry fails closed and the gallery stays usable", async ({ page }) => {
  await mockCatalogue(page, [WORK_A]);
  await page.goto(`/watch?work=${WORK_B.work_id}&revision=${WORK_B.revision_id}&from=home&return=%2F`);
  await expect(page.locator(".watch__entry-failed")).toContainText("指定作品当前不可消费");
  await expect(page.locator(".watch__entry-failed").getByRole("link", { name: "返回来源页面" })).toHaveAttribute("href", "/");
  await page.locator(".watch__entry-failed").getByRole("button", { name: "浏览当前合格作品" }).click();
  await expect(page.locator(".watch__worklist")).toContainText("集成作品甲");
  await expect(page.locator(".watch__entry-failed")).toHaveCount(0);
});

test("J3 R-04 search result carries a typed WATCH reference back to the search origin", async ({ page }) => {
  await mockCatalogue(page, [WORK_A, WORK_B]);
  await page.route("**/api/search**", route =>
    route.fulfill({
      json: {
        ok: true,
        query: "集成",
        works: [
          { work_id: WORK_A.work_id, revision_id: WORK_A.revision_id, title: WORK_A.title, revision_no: WORK_A.revision_no },
        ],
        knowledge: [],
        degraded: false,
      },
    }),
  );
  await page.goto("/");
  await page.locator('button.mo-nav__tool[title="搜索"]').click();
  await page.locator(".mo-nav__search-input").fill("集成");
  await page.locator(".mo-nav__search-go").click();
  const link = page.locator("a.mo-nav__result").first();
  await expect(link).toBeVisible();
  const href = (await link.getAttribute("href")) ?? "";
  expect(href).toContain(`/watch?work=${WORK_A.work_id}`);
  expect(href).toContain("from=search");
  expect(href).toContain("return=%2F");
  await link.click();
  await expect(page.locator(".watch__entry-context")).toContainText("来自搜索");
  await expect(page.getByText("已发布 · 版本 3")).toBeVisible();
});

test("J4 R-06/R-07 Studio→Admin chain shows five stages, eight workspaces and the publish chain note", async ({ page }) => {
  await registerBrowserSession(page, "stc06-j4");
  await page.goto("/studio");
  await expect(page.locator(".studio__stage")).toHaveCount(5);
  await expect(page.locator(".studio__gate-hint")).toBeVisible();
  await page.goto("/admin");
  await expect(page.locator(".admin__nav-item")).toHaveCount(8);
  await page.getByRole("button", { name: /作品治理/ }).click();
  await expect(page.locator(".admin__publish-chain-note")).toContainText("Studio→Admin→WATCH 唯一链");
  await expect(page.locator(".admin__publish-chain-note")).toContainText("发布成功不等于端到端验证通过");
});

test("J5 R-10 EXP journey: anonymous honest state, session stage and no forged context", async ({ page }) => {
  await page.goto("/explore");
  await page.locator(".explore__viewtab", { hasText: "空间" }).click();
  await expect(page.locator(".explore__canvas")).toContainText("请先登录后再查看空间证据");
  await expect(page.locator(".explore__origin")).toHaveCount(0);
  await registerBrowserSession(page, "stc06-j5");
  await page.goto("/explore");
  await page.locator(".explore__viewtab", { hasText: "空间" }).click();
  await expect(page.locator(".explore__canvas")).not.toContainText("请先登录后再查看空间证据");
  await expect(page.locator(".explore__origin")).toHaveCount(0);
});

test("J6 R-09/R-11 personal space and WATCH personal gap stay honest under one session", async ({ page }) => {
  await registerBrowserSession(page, "stc06-j6");
  await page.goto("/personal");
  await expect(page.locator(".personal__region-tab")).toHaveCount(5);
  await expect(page.locator(".personal__wiring")).toContainText("未接入");
  await page.getByRole("tab", { name: "个人资料与控制" }).click();
  await expect(page.locator(".personal__services")).toContainText("默认 DENY");
  await mockCatalogue(page, [WORK_A]);
  await page.goto("/watch");
  await expect(page.getByRole("button", { name: "收藏", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "札记", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "继续体验", exact: true })).toBeDisabled();
  await expect(page.getByText(/收藏、札记与继续体验尚未接入/)).toBeVisible();
});

test("J7 R-02 host stays honest across the whole journey with zero mohen API calls", async ({ page }) => {
  const mohenCalls: string[] = [];
  page.on("request", request => {
    if (request.url().includes("/api/mohen")) mohenCalls.push(request.url());
  });
  await page.goto("/");
  await page.locator(".mohen-host__seal").click();
  await expect(page.locator(".mohen-host__meta")).toContainText("已注册工作面 0/6");
  await page.locator(".mohen-host__ctrl", { hasText: "收起" }).click();
  await mockCatalogue(page, [WORK_A]);
  await page.goto("/watch");
  await page.locator(".mohen-host__seal").click();
  await expect(page.locator(".mohen-host__meta")).toContainText("已注册工作面 1/6");
  await expect(page.locator(".mohen-host__adapters")).toContainText("观看 WATCH");
  await page.locator(".mohen-host__ctrl", { hasText: "收起" }).click();
  await registerBrowserSession(page, "stc06-j7");
  await page.goto("/admin");
  await page.locator(".mohen-host__seal").click();
  await expect(page.locator(".mohen-host__meta")).toContainText("已注册工作面 1/6");
  await expect(page.locator(".mohen-host__adapters")).toContainText("运营管理 Admin");
  expect(mohenCalls).toHaveLength(0);
});

test("J8 R-12 viewport matrix: no horizontal overflow and mobile nav on small screens", async ({ page }) => {
  const routes = ["/", "/explore", "/watch", "/login"];
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport);
    for (const path of routes) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${path} @ ${viewport.width}px overflows by ${overflow}px`).toBeLessThanOrEqual(1);
    }
    await page.goto("/");
    if (viewport.width < 640) {
      await expect(page.locator(".mo-mobile-nav")).toBeVisible();
      await expect(page.locator(".mo-mobile-nav__item")).toHaveCount(5);
    } else {
      await expect(page.locator(".mo-mobile-nav")).toBeHidden();
      await expect(page.locator(".mo-nav__links")).toBeVisible();
    }
  }
});
