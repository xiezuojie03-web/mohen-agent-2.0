import { test, expect } from "@playwright/test";

// STC-01 全局体验底座验收（G-01/G-03—G-07/C-06）：
// 唯一壳、全路由统一导航、移动五入口、焦点管理、唯一宿主诚实态、无横向溢出。

const DESKTOP_NAV_LABELS = ["首页 HOME", "探索 EXP", "创作 Studio", "观看 WATCH"];
const MOBILE_NAV_LABELS = ["首页", "探索", "创作", "观看", "我的"];

test.describe("STC-01 global shell", () => {
  test("shared shell on every route with contract nav order", async ({ page }) => {
    for (const path of ["/", "/explore", "/studio", "/watch"]) {
      await page.goto(path);
      await expect(page.locator(".mo-nav")).toHaveCount(1);
      await expect(page.locator(".mo-global-footer")).toHaveCount(1);
      await expect(page.locator(".mo-mobile-nav")).toHaveCount(1);
      await expect(page.locator(".mohen-host__seal")).toHaveCount(1);
      expect(await page.locator(".mo-nav__link").allTextContents()).toEqual(DESKTOP_NAV_LABELS);
    }
  });

  test("mobile nav shows five fixed entries with aria-current", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const mobileNav = page.locator(".mo-mobile-nav");
    await expect(mobileNav).toBeVisible();
    await expect(page.locator(".mo-mobile-nav__item")).toHaveCount(5);
    for (const label of MOBILE_NAV_LABELS) {
      await expect(page.locator(".mo-mobile-nav__item", { hasText: label })).toHaveCount(1);
    }
    await expect(page.locator(".mo-mobile-nav__item[aria-current='page']")).toHaveCount(1);
    await expect(page.locator(".mo-nav__links")).toBeHidden();
    await expect(page.locator(".mo-mobile-nav__glyph").first()).toHaveAttribute("aria-hidden", "true");
  });

  test("search panel closes on Escape and returns focus", async ({ page }) => {
    await page.goto("/");
    const searchBtn = page.locator('button.mo-nav__tool[title="搜索"]');
    await searchBtn.click();
    await expect(page.locator(".mo-nav__panel")).toBeVisible();
    await expect(searchBtn).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(page.locator(".mo-nav__panel")).toHaveCount(0);
    await expect(searchBtn).toBeFocused();
  });

  test("MohenHost stays honest: disconnected, context adapter registered, no mohen API calls", async ({ page }) => {
    const mohenCalls: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("/api/mohen")) mohenCalls.push(request.url());
    });
    await page.goto("/");
    const seal = page.getByRole("button", { name: "唤起全局墨痕" });
    await expect(seal).toHaveCount(1);
    await expect(seal).toHaveAttribute("aria-expanded", "false");
    await seal.click();
    const panel = page.getByRole("dialog", { name: "墨痕助手面板" });
    await expect(panel).toBeVisible();
    // 未接入 Live Runtime 的诚实态：绝不显示 RUNNING/COMPLETED。
    await expect(panel).toContainText("未接入");
    await expect(panel).toContainText("已注册工作面 1/6");
    await expect(panel).toContainText("首页 HOME · 情境适配器已注册，事件尚未接线");
    await expect(panel).toContainText("真实 Agent Runtime 事件接线尚未获得专业授权");
    await expect(panel).not.toContainText("COMPLETED");
    await expect(seal).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(panel).toHaveCount(0);
    await expect(seal).toBeFocused();
    expect(mohenCalls).toEqual([]);
  });

  test("desktop workface docks MoHen side-by-side with width adjustment (A)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/explore");
    // 记录打开前舞台宽度，用于断言「并列让位」真的收缩了舞台（视觉几何，非仅属性存在）。
    const mainBefore = await page.evaluate(() => document.querySelector(".mo-shell-main")?.getBoundingClientRect().width ?? 0);
    const seal = page.getByRole("button", { name: "唤起全局墨痕" });
    await seal.click();
    // EXP 为并列工作面：桌面端默认并列协作，工作舞台收缩让位。
    await expect(page.locator("body[data-mohen-docked='true']")).toHaveCount(1);
    await expect(page.locator(".mohen-host--docked")).toHaveCount(1);
    // 视觉几何：面板固定右侧、宽度≈384px，工作舞台实际收缩≈384px。
    const geo = await page.evaluate(() => {
      const host = document.querySelector(".mohen-host--docked");
      const main = document.querySelector(".mo-shell-main");
      if (!host || !main) return null;
      const hr = host.getBoundingClientRect();
      return { vw: window.innerWidth, hostRight: hr.right, hostWidth: hr.width, mainWidth: main.getBoundingClientRect().width };
    });
    expect(geo).not.toBeNull();
    expect(geo!.vw - geo!.hostRight).toBeLessThanOrEqual(1); // 面板右缘贴视口右缘
    expect(Math.abs(geo!.hostWidth - 384)).toBeLessThanOrEqual(2); // 面板宽度=默认384px
    expect(Math.abs(mainBefore - geo!.mainWidth - 384)).toBeLessThanOrEqual(4); // 舞台让位≈384px
    // R4 面板宽度调节：320—520px。
    const slider = page.locator("#mohenDockWidth");
    await expect(slider).toBeVisible();
    await expect(slider).toHaveAttribute("min", "320");
    await expect(slider).toHaveAttribute("max", "520");
    // 并列 ↔ 浮动切换。
    const toggle = page.locator(".mohen-host__dock-toggle");
    await expect(toggle).toHaveText("浮动");
    await toggle.click();
    await expect(page.locator("body[data-mohen-docked='true']")).toHaveCount(0);
    await expect(page.locator(".mohen-host--docked")).toHaveCount(0);
    await expect(toggle).toHaveText("并列");
  });

  test("home keeps low-interference floating (no dock) (A)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const seal = page.getByRole("button", { name: "唤起全局墨痕" });
    await seal.click();
    await expect(page.locator(".mohen-host--docked")).toHaveCount(0);
    await expect(page.locator(".mohen-host__dock-toggle")).toHaveCount(0);
  });

  test("mobile keeps bottom overlay without dock (A)", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/explore");
    const seal = page.getByRole("button", { name: "唤起全局墨痕" });
    await seal.click();
    await expect(page.locator(".mohen-host--docked")).toHaveCount(0);
    // 并列切换在移动端被 CSS 隐藏（display:none），保留底部浮层/抽屉形式。
    await expect(page.locator(".mohen-host__dock-toggle")).toBeHidden();
  });

  test("no horizontal overflow across contract viewports", async ({ page }) => {
    await page.goto("/");
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    }
  });

  test("personal space requires login", async ({ page }) => {
    await page.goto("/personal");
    await expect(page).toHaveURL(/\/login/);
  });
});
