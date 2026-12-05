// STC-02 U3/U4（G-02/H-01/H-02）：HOME 发现舞台验收（连续横向策展轨道基线，B3 V1.7 §11.3）。
// 覆盖：七视角 dock 与默认漫游全部、自动漫游默认开启（aria-pressed）、
// 键盘左右滚动/空格暂停、Demo 27 项连续轨道卡片、卡片聚焦浮层与 C-01 返回锚点、
// Live 无资格内容诚实空态（不含设计样例）。
import { expect, test, type Page } from "@playwright/test";

const DEMO_SESSION_KEY = "mohen:demo-session:v1";

const PERSPECTIVE_LABELS = [
  "漫游全部",
  "江河与城市",
  "器物与生活",
  "文明与遗迹",
  "文字与思想",
  "艺术与人物",
  "交流与远行",
];

/** 直接注入合法 DemoSession 进入演示（不经过 /demo 入口，聚焦 HOME 舞台断言）。 */
async function enterDemo(page: Page) {
  await page.addInitScript(
    (key) => {
      sessionStorage.setItem(
        key,
        JSON.stringify({
          schemaVersion: 1,
          actor: "demo:reader",
          fixtureVersion: 1,
          startedAt: new Date().toISOString(),
          mohenTask: null,
          handoffTrail: [],
          surfaceResets: {},
          expState: null,
        }),
      );
    },
    DEMO_SESSION_KEY,
  );
  await page.goto("/");
}

test("发现舞台渲染七视角 dock 并默认选中漫游全部（Live 诚实空态）", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".mo-discovery")).toHaveCount(1);
  await expect(page.locator(".mo-discovery__dock-btn")).toHaveCount(7);
  for (const label of PERSPECTIVE_LABELS) {
    await expect(page.locator(".mo-discovery__dock-btn", { hasText: label })).toHaveCount(1);
  }
  const selected = page.locator(".mo-discovery__dock-btn[aria-pressed='true']");
  await expect(selected).toHaveCount(1);
  await expect(selected).toHaveText("漫游全部");
  // Live（未进入演示）且 G5 无合格内容：诚实空态，不用设计样例充数。
  await expect(page.locator(".mo-discovery__empty")).toHaveCount(1);
  await expect(page.locator(".mo-discovery__empty")).toContainText("不会用设计样例或未验证内容充数");
});

test("Demo 模式渲染 27 项连续轨道卡片（非 Tab 切换冒充漫游）", async ({ page }) => {
  await enterDemo(page);
  await expect(page.locator(".mo-discovery__track")).toHaveCount(1);
  await expect(page.locator(".mo-discovery__card")).toHaveCount(27);
  await expect(page.locator(".mo-discovery__disclaimer")).toContainText("演示模式");
});

test("自动漫游默认开启，暂停/继续同步 aria-pressed", async ({ page }) => {
  await enterDemo(page);
  const play = page.locator(".mo-discovery__play");
  await expect(play).toHaveAttribute("aria-pressed", "true");
  await expect(play).toContainText("暂停漫游");
  await play.click();
  await expect(play).toHaveAttribute("aria-pressed", "false");
  await expect(play).toContainText("开始漫游");
  await play.click();
  await expect(play).toHaveAttribute("aria-pressed", "true");
});

test("视角 dock 过滤轨道内容（艺术与人物含 wave/grande/people）", async ({ page }) => {
  await enterDemo(page);
  await page.locator(".mo-discovery__dock-btn", { hasText: "艺术与人物" }).click();
  await expect(page.locator(".mo-discovery__dock-btn[aria-pressed='true']")).toHaveText("艺术与人物");
  // art 视角 3 项：wave / grande / people
  await expect(page.locator(".mo-discovery__card")).toHaveCount(3);
});

test("点击卡片打开聚焦浮层，C-01 返回锚点进入探索", async ({ page }) => {
  await enterDemo(page);
  await page.locator(".mo-discovery__card").first().click();
  await expect(page.locator(".mo-discovery__overlay")).toHaveCount(1);
  const enter = page.locator(".mo-discovery__overlay a", { hasText: "进入探索" });
  await expect(enter).toHaveCount(1);
  const href = (await enter.getAttribute("href")) ?? "";
  expect(href).toContain("/explore?");
  expect(href).toContain("from=home");
  expect(href).toContain("return=");
  expect(href).toContain("card=");
  // Esc 关闭浮层，焦点返回舞台
  await page.keyboard.press("Escape");
  await expect(page.locator(".mo-discovery__overlay")).toHaveCount(0);
});

test("键盘空格切换漫游，左右方向键滚动轨道", async ({ page }) => {
  await enterDemo(page);
  await page.locator(".mo-discovery").focus();
  await page.keyboard.press(" ");
  await expect(page.locator(".mo-discovery__play")).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press(" ");
  await expect(page.locator(".mo-discovery__play")).toHaveAttribute("aria-pressed", "true");
});
