import { test, expect } from "@playwright/test";
import { registerBrowserSession } from "./mab-browser-request";

// STC-01 全局体验底座验收（G-01/G-03—G-07/C-06）。
// 2026-12-06 第二批定点整改后更新：依据 Owner 裁决 D-01/D-02/D-03
// （MAB-STC-01-DESIGN-RULING-01）与 PDW-06 R4 最终父壳末层生效规则。
// D-01：五项移动底栏 + 独立墨痕锚点 = 六个可见入口，底栏保持五项。
// D-02：30px 单行信息条为唯一可见 Footer；必要入口为真实公开链接。
// D-03：桌面 Mark bottom 42px；移动 right 14px / bottom calc(80px + safe-area)。

const DESKTOP_NAV_LABELS = ["首页 HOME", "探索 EXP", "创作 Studio", "观看 WATCH"];
const MOBILE_NAV_LABELS = ["首页", "探索", "创作", "观看", "我的"];
const SHELL_ROUTES = ["/", "/explore", "/studio", "/watch", "/about"];

test.describe("STC-01 global shell", () => {
  // dev 模式下首访路由要现编译，轨道式多路由断言需要更宽的窗口；生产构建下不受影响。
  test.describe.configure({ timeout: 120_000 });

  test("shared shell on every route with contract nav order", async ({ page }) => {
    for (const path of SHELL_ROUTES) {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await expect(page.locator(".mo-nav")).toHaveCount(1);
      await expect(page.locator(".mo-global-footer")).toHaveCount(1);
      await expect(page.locator(".mo-mobile-nav")).toHaveCount(1);
      await expect(page.locator(".mohen-host__seal")).toHaveCount(1);
      expect(await page.locator(".mo-nav__link").allTextContents()).toEqual(DESKTOP_NAV_LABELS);
    }
  });

  test("desktop header matches R4 final parent shell (56px, light paper, teal brand)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const nav = page.locator(".mo-nav");
    const box = await nav.boundingBox();
    expect(box).not.toBeNull();
    expect(Math.round(box!.height)).toBe(56);

    const metrics = await page.evaluate(() => {
      const navEl = document.querySelector(".mo-nav") as HTMLElement | null;
      const brand = navEl?.querySelector(".mo-nav__brand strong") as HTMLElement | null;
      const brandSub = navEl?.querySelector(".mo-nav__brand span") as HTMLElement | null;
      const link = document.querySelector(".mo-nav__link") as HTMLElement | null;
      const active = document.querySelector(".mo-nav__link.is-active") as HTMLElement | null;
      if (!navEl || !brand || !link) return null;
      return {
        navBg: getComputedStyle(navEl).backgroundColor,
        brandColor: getComputedStyle(brand).color,
        brandSize: getComputedStyle(brand).fontSize,
        brandSubText: brandSub?.textContent ?? "",
        linkSize: getComputedStyle(link).fontSize,
        linkColor: getComputedStyle(link).color,
        activeBg: active ? getComputedStyle(active).backgroundColor : "",
        activeColor: active ? getComputedStyle(active).color : "",
        toolCursor: getComputedStyle(navEl.querySelector(".mo-nav__tool") as HTMLElement).cursor,
      };
    });
    expect(metrics).not.toBeNull();
    // 浅纸/暖白底，而不是历史深色 ink-900 (#203B39)。
    expect(metrics!.navBg.replace(/\s/g, "")).toBe("rgba(255,254,250,0.93)");
    // 品牌 teal-700 #2C665E，22px。
    expect(metrics!.brandColor).toBe("rgb(44, 102, 94)");
    expect(metrics!.brandSize).toBe("22px");
    expect(metrics!.brandSubText).toBe("历史文化 · 当下发现");
    // 导航 12px，激活态 teal-100 浅底 + 深青字。
    expect(metrics!.linkSize).toBe("12px");
    expect(metrics!.activeBg).toBe("rgb(227, 238, 232)");
    expect(metrics!.activeColor).toBe("rgb(44, 102, 94)");
    // 工具入口是真实可交互按钮。
    expect(metrics!.toolCursor).toBe("pointer");
  });

  test("header tools use icons with labels and no global demo link", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".mo-nav__tool svg")).toHaveCount(3);
    await expect(page.locator(".mo-nav__tool-label")).toHaveText(["搜索", "通知"]);
    await expect(page.locator(".mo-nav__tool--demo")).toHaveCount(0);
    await expect(page.locator(".mo-nav__links")).not.toContainText("演示");
    // 账户入口指向真实公开信息页（D-02：手机端由账户菜单承接页尾必要入口）。
    await page.locator(".mo-nav__tool--avatar").click();
    const userPanel = page.getByRole("dialog", { name: "账户菜单" });
    await expect(userPanel).toBeVisible();
    await expect(userPanel.locator('a[href="/about"]')).toHaveCount(1);
  });

  test("footer is the 30px single-line info bar with real public links", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const footer = page.locator(".mo-global-footer");
    const box = await footer.boundingBox();
    expect(box).not.toBeNull();
    expect(Math.round(box!.height)).toBe(30);
    // 完整三组内容不常驻。
    await expect(page.locator(".mo-global-footer__inner")).toBeHidden();
    // 必要入口为真实公开目标，不得是占位 "/"。
    const hrefs = await page.locator(".mo-global-footer__nav a").evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("href"))
    );
    expect(hrefs).toEqual(["/about#about", "/about#help", "/about#rights", "/about#privacy"]);
    await expect(page.locator('.mo-global-footer__nav a[href="/"]')).toHaveCount(0);
    // 治理页不得充当公开来源页。
    await expect(page.locator('.mo-global-footer a[href="/admin/sources"]')).toHaveCount(0);
    // 9px 小字必须达到 WCAG AA 4.5:1（历史 --mo-muted 只有 3.84:1）。
    const ratios = await footer.evaluate((node) => {
      const parse = (value: string) => {
        const nums = value.match(/rgba?\(([^)]+)\)/)![1].split(",").map((v) => parseFloat(v.trim()));
        return { r: nums[0], g: nums[1], b: nums[2], a: nums.length > 3 ? nums[3] : 1 };
      };
      const lum = (c: { r: number; g: number; b: number }) => {
        const f = (v: number) => {
          const x = v / 255;
          return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
        };
        return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
      };
      const blend = (fg: ReturnType<typeof parse>, bg: ReturnType<typeof parse>) => ({
        r: fg.r * fg.a + bg.r * (1 - fg.a),
        g: fg.g * fg.a + bg.g * (1 - fg.a),
        b: fg.b * fg.a + bg.b * (1 - fg.a),
        a: 1,
      });
      const bodyBg = parse(getComputedStyle(document.body).backgroundColor);
      const rawBg = parse(getComputedStyle(node).backgroundColor);
      const bg = rawBg.a < 1 ? blend(rawBg, bodyBg) : rawBg;
      const ratio = (el: Element | null) => {
        if (!el) return 0;
        const fgRaw = parse(getComputedStyle(el).color);
        const fg = fgRaw.a < 1 ? blend(fgRaw, bg) : fgRaw;
        const l1 = lum(fg) + 0.05;
        const l2 = lum(bg) + 0.05;
        return Math.max(l1, l2) / Math.min(l1, l2);
      };
      return {
        meta: ratio(node.querySelector(".mo-global-footer__meta")),
        link: ratio(node.querySelector(".mo-global-footer__nav a")),
      };
    });
    expect(ratios.meta).toBeGreaterThanOrEqual(4.5);
    expect(ratios.link).toBeGreaterThanOrEqual(4.5);
  });

  test("public info page exposes about/help/rights/privacy anchors", async ({ page }) => {
    await page.goto("/about");
    for (const id of ["about", "help", "rights", "privacy"]) {
      await expect(page.locator(`section#${id}`)).toHaveCount(1);
    }
    await expect(page.locator(".mo-about h1")).toHaveText("关于与帮助");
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

  test("mobile shell geometry: 50px header, hidden footer, safe-area host offset", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const navBox = await page.locator(".mo-nav").boundingBox();
    expect(navBox).not.toBeNull();
    expect(Math.round(navBox!.height)).toBe(50);
    // 手机端页尾不占主布局高度。
    await expect(page.locator(".mo-global-footer")).toBeHidden();
    // 工具标签在窄屏收起，图标保留。
    await expect(page.locator(".mo-nav__tool-label").first()).toBeHidden();
    // D-03：right 14px、bottom 80px + safe-area（Playwright 下 safe-area 为 0）。
    const sealBox = await page.locator(".mohen-host__seal").boundingBox();
    expect(sealBox).not.toBeNull();
    expect(Math.round(sealBox!.width)).toBe(56);
    expect(Math.round(sealBox!.height)).toBe(56);
    expect(Math.round(390 - sealBox!.x - sealBox!.width)).toBe(14);
    expect(Math.round(844 - sealBox!.y - sealBox!.height)).toBe(80);
    // 墨痕锚点不遮挡底栏（底栏约 56px + safe-area 区域）。
    const mobileNavBox = await page.locator(".mo-mobile-nav").boundingBox();
    expect(mobileNavBox).not.toBeNull();
    expect(sealBox!.y + sealBox!.height).toBeLessThanOrEqual(mobileNavBox!.y);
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

  test("live panel is user-facing, keeps input, and never claims runtime", async ({ page }) => {
    const mohenCalls: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("/api/mohen")) mohenCalls.push(request.url());
    });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const seal = page.getByRole("button", { name: "唤起全局墨痕" });
    await expect(seal).toHaveCount(1);
    await expect(seal).toHaveAttribute("aria-expanded", "false");
    // D-03 桌面几何：56×56、bottom 42px、right 25px。
    const sealBox = await seal.boundingBox();
    expect(sealBox).not.toBeNull();
    expect(Math.round(sealBox!.width)).toBe(56);
    expect(Math.round(sealBox!.height)).toBe(56);
    expect(Math.round(900 - sealBox!.y - sealBox!.height)).toBe(42);
    expect(Math.round(1440 - sealBox!.x - sealBox!.width)).toBe(25);

    await seal.click();
    const panel = page.getByRole("dialog", { name: "墨痕助手面板" });
    await expect(panel).toBeVisible();
    // E-04：用户可见的离线表达为白话，不暴露 Adapter/Runtime/数据库/权限等内部信息。
    await expect(panel).toContainText("墨痕暂时无法回应");
    await expect(panel).not.toContainText("已注册工作面");
    await expect(panel).not.toContainText("事件尚未接线");
    await expect(panel).not.toContainText("Agent Runtime");
    await expect(panel).not.toContainText("持久化存储");
    // 诚实态：绝不显示 RUNNING/COMPLETED。
    await expect(panel).not.toContainText("RUNNING");
    await expect(panel).not.toContainText("COMPLETED");
    // E-05：Live 与 Demo 共用同一面板骨架，保留输入区并明示未发送/未执行。
    const liveInput = panel.getByRole("textbox", { name: "墨痕输入（当前未接通）" });
    await expect(liveInput).toBeVisible();
    await liveInput.fill("我想先问一个问题");
    await panel.getByRole("button", { name: "发送（未接通）" }).click();
    await expect(panel).toContainText("未发送");
    await expect(liveInput).toHaveValue("我想先问一个问题");

    await page.keyboard.press("Escape");
    await expect(panel).toHaveCount(0);
    await expect(seal).toBeFocused();
    expect(mohenCalls).toEqual([]);
  });

  test("studio keeps a single delegation receipt instead of a second message thread", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    // /studio 有服务端会话门（未登录 307 → /login）：用真实注册建立签名会话后再进工作面。
    await registerBrowserSession(page, "stc01-shell");
    await page.goto("/studio");
    // STC-03 屏幕级施工后旧 `studio__col--chat` 栏语义已删除，委托入口与回执落在唯一的中心舞台委托阶段。
    const chatCol = page.locator('.studio__stage-panel--delegation');
    await expect(chatCol).toBeVisible();
    // E-06：不存在"和墨痕说话"常驻聊天区与本地消息线程。
    await expect(chatCol).not.toContainText("和墨痕说话");
    await expect(page.locator(".studio__msg--mohen")).toHaveCount(0);
    await expect(page.locator(".studio__msg--user")).toHaveCount(0);
    // 委托入口与回执语义保留（真实研究任务业务能力不得删除）。
    await expect(chatCol.locator(".studio__composer input")).toHaveCount(1);
    await expect(chatCol.getByRole("button", { name: "提交委托" })).toHaveCount(1);
    // 「询问墨痕当前情境」调用全局唯一 Host。
    await chatCol.getByRole("button", { name: "询问墨痕当前情境" }).click();
    await expect(page.getByRole("dialog", { name: "墨痕助手面板" })).toHaveCount(1);
    await expect(page.locator(".mohen-host__seal")).toHaveCount(1);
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
    // D-03：Dock top 56px、默认宽 400px，面板贴右缘，舞台实际让位≈400px。
    const geo = await page.evaluate(() => {
      const host = document.querySelector(".mohen-host--docked");
      const main = document.querySelector(".mo-shell-main");
      if (!host || !main) return null;
      const hr = host.getBoundingClientRect();
      return {
        vw: window.innerWidth,
        hostTop: hr.top,
        hostRight: hr.right,
        hostWidth: hr.width,
        mainWidth: main.getBoundingClientRect().width,
      };
    });
    expect(geo).not.toBeNull();
    expect(Math.round(geo!.hostTop)).toBe(56);
    expect(geo!.vw - geo!.hostRight).toBeLessThanOrEqual(1);
    expect(Math.abs(geo!.hostWidth - 400)).toBeLessThanOrEqual(2);
    expect(Math.abs(mainBefore - geo!.mainWidth - 400)).toBeLessThanOrEqual(4);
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
    // 浮动面板为 R4 精确屏幕值 410px / 70vh 上限。
    const panelBox = await page.locator(".mohen-host__panel").boundingBox();
    expect(panelBox).not.toBeNull();
    expect(Math.abs(panelBox!.width - 410)).toBeLessThanOrEqual(2);
    expect(panelBox!.height).toBeLessThanOrEqual(900 * 0.7 + 1);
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

  test("admin health entry lives inside the admin tool area, not the global header", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto("/admin");
    // /admin 可能因未登录或数据不可用而重定向/拒绝；只在到达工作台时校验位置。
    if (response && response.ok() && (await page.locator(".admin__header").count()) === 1) {
      const link = page.locator(".admin__tool-link");
      await expect(link).toHaveCount(1);
      const position = await link.evaluate((node) => getComputedStyle(node).position);
      expect(position).not.toBe("fixed");
      const top = await link.evaluate((node) => (node as HTMLElement).style.top);
      expect(top).toBe("");
      const box = await link.boundingBox();
      const navBox = await page.locator(".mo-nav").boundingBox();
      expect(box).not.toBeNull();
      expect(navBox).not.toBeNull();
      expect(box!.y).toBeGreaterThanOrEqual(navBox!.y + navBox!.height - 1);
    }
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
