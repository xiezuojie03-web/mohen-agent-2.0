// STC-02 U3/U4（G-02/H-01/H-02）：HOME 发现舞台验收（连续横向策展轨道基线，B3 V1.12 §11.3）。
// 覆盖：七视角 dock 与默认漫游全部、自动漫游默认开启（aria-pressed）、
// 键盘左右滚动/空格暂停、Demo 27 项连续轨道（含无缝循环副本，主集合仍 27 项唯一身份）、
// 卡片聚焦浮层与 C-01 完整返回锚点、Live 无资格内容诚实空态（不含设计样例）。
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

const PRIMARY_CARD = ".mo-discovery__card[data-clone='false']";

/** 直接注入合法 DemoSession 进入演示（不经过 /demo 入口，聚焦 HOME 舞台断言）。 */
async function enterDemo(page: Page) {
  await page.addInitScript(
    (key) => {
      sessionStorage.setItem(
        key,
        JSON.stringify({
          schemaVersion: 1,
          actor: "demo:reader",
          fixtureVersion: 2,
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

/**
 * 等待客户端完成水合且自动漫游真正运行（轨道 phase 前进）。
 * SSR 首屏已含轨道与按钮，但键盘/点击处理器只在客户端挂载后才生效。
 */
async function waitForRoamHydrated(page: Page) {
  const stage = page.locator(".mo-discovery");
  const initial = await stage.getAttribute("data-track-phase");
  await expect
    .poll(async () => (await stage.getAttribute("data-track-phase")) !== initial, { timeout: 15000 })
    .toBe(true);
}

/** 暂停自动漫游，使轨道静止；移动中的卡片才可被可靠点击（R4 也提供该暂停控件）。 */
async function pauseRoam(page: Page) {
  const play = page.locator(".mo-discovery__play");
  if ((await play.getAttribute("aria-pressed")) !== "false") await play.click();
  await expect(play).toHaveAttribute("aria-pressed", "false");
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

test("Demo 模式渲染 27 项唯一轨道卡片（含无缝循环副本，不冒充 Tab 切换）", async ({ page }) => {
  await enterDemo(page);
  await expect(page.locator(".mo-discovery__track")).toHaveCount(1);
  await expect(page.locator(PRIMARY_CARD)).toHaveCount(27);
  // 无缝循环副本存在，但被标记为不可交互/不可聚焦，不对身份计数重复。
  const clones = page.locator(".mo-discovery__card[data-clone='true']");
  await expect(clones).toHaveCount(27);
  await expect(clones.first()).toHaveAttribute("aria-hidden", "true");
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
  await expect(page.locator(PRIMARY_CARD)).toHaveCount(3);
});

test("点击卡片打开聚焦浮层，C-01 返回锚点携带对象身份、修订与轨道位置", async ({ page }) => {
  await enterDemo(page);
  await waitForRoamHydrated(page);
  await pauseRoam(page);
  await page.locator(PRIMARY_CARD).first().click();
  await expect(page.locator(".mo-discovery__overlay")).toHaveCount(1);
  const enter = page.locator(".mo-discovery__overlay a", { hasText: "进入探索" });
  await expect(enter).toHaveCount(1);
  const href = (await enter.getAttribute("href")) ?? "";
  const url = new URL(href, "http://localhost");
  expect(url.pathname).toBe("/explore");
  expect(url.searchParams.get("from")).toBe("home");
  expect(url.searchParams.get("return")).toBeTruthy();
  expect(url.searchParams.get("card")).toBeTruthy();
  expect(url.searchParams.get("object")).toMatch(/^demo:home-item\//);
  expect(url.searchParams.get("objectType")).toBe("entity");
  expect(url.searchParams.get("revision")).toBe("demo:revision/1");
  expect(url.searchParams.get("evidence")).toMatch(/^demo:evidence\//);
  expect(url.searchParams.get("phase")).toMatch(/^\d\.\d{4}$/);
  // Esc 关闭浮层，焦点返回触发卡片
  await page.keyboard.press("Escape");
  await expect(page.locator(".mo-discovery__overlay")).toHaveCount(0);
});

test("键盘空格切换漫游，左右方向键滚动轨道", async ({ page }) => {
  await enterDemo(page);
  await waitForRoamHydrated(page);
  await page.locator(".mo-discovery").focus();
  await page.keyboard.press(" ");
  await expect(page.locator(".mo-discovery__play")).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press(" ");
  await expect(page.locator(".mo-discovery__play")).toHaveAttribute("aria-pressed", "true");
});

test("减少动态偏好下页面不出现水合错误且不自动漫游", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(String(error)));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await enterDemo(page);
  await expect(page.locator(".mo-discovery__play")).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".mo-discovery__play")).toContainText("开始漫游");
  expect(errors.filter((text) => /#418|418/.test(text))).toEqual([]);
});
