import { test, expect } from "@playwright/test";
import { registerBrowserSession } from "./mab-browser-request";

// STC-06 全平台集成旅程（施工依据：PLAN V1.71 §7.2 STC-06；B3 施工图册 V1.14 §11.9.1 C-02—C-05、§11.8 WATCH、§16 验收矩阵）：
// 六路由统一壳、HOME→WATCH 型化往返、撤回 fail-closed、搜索→WATCH、
// Studio→Admin 链、EXP 匿名/会话、个人空间与 WATCH 个人间隙、
// 宿主全旅程诚实态、多视口无横向溢出；
// 以及 STC-06-R 新增：Demo 真实入口的 C-02/C-03/C-04/C-05 跨面旅程与 DemoSession 隔离。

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

/* ------------------------------------------------------------------ *
 * STC-06-R：Demo 真实入口跨面旅程（C-02—C-05）
 * 统一从用户可见入口发起，禁止直接构造目标端 URL 冒充交接；
 * 唯一例外是「撤回作品拒绝」负向用例：它必须从一个被拒绝的地址进入以证明失败关闭。
 * ------------------------------------------------------------------ */
const DEMO_SESSION_KEY = "mohen:demo-session:v1";

async function enterDemo(page: import("@playwright/test").Page) {
  await page.addInitScript((key) => {
    // reload()/页面内跳转也会执行 init script；只在首次进入时种入会话，否则会抹掉待验证的跨面持久化状态。
    if (sessionStorage.getItem(key)) return;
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
        studioState: null,
        adminState: null,
        watchState: null,
      }),
    );
  }, DEMO_SESSION_KEY);
}

async function pauseRoam(page: import("@playwright/test").Page) {
  const play = page.locator(".mo-discovery__play");
  if ((await play.getAttribute("aria-pressed")) !== "false") await play.click();
  await expect(play).toHaveAttribute("aria-pressed", "false");
}

test("D1 C-02：HOME 策展卡 → WATCH 精确作品 → 返回恢复视角与卡片浮层", async ({ page }) => {
  await enterDemo(page);
  await page.goto("/");
  await pauseRoam(page);
  await page.locator(".mo-discovery__dock-btn", { hasText: "江河与城市" }).click();
  await page
    .locator(".mo-discovery__card[data-clone='false']", { hasText: "黄浦江畔的两张城市地图" })
    .first()
    .click();
  await expect(page.locator(".mo-discovery__overlay")).toHaveCount(1);

  const watchLink = page.locator(".mo-discovery__overlay a", { hasText: "进入观看" });
  await expect(watchLink).toHaveCount(1);
  const href = (await watchLink.getAttribute("href")) ?? "";
  const url = new URL(href, "http://localhost");
  expect(url.pathname).toBe("/watch");
  expect(url.searchParams.get("work")).toBe("demo:work/home-shanghai-maps");
  expect(url.searchParams.get("revision")).toBe("demo:revision/1");
  expect(url.searchParams.get("from")).toBe("home");
  expect(url.searchParams.get("return")).toMatch(/^\/\?return=/);

  await watchLink.click();
  await expect(page.locator(".watch__entry-context")).toContainText("来自首页");
  await expect(page.getByRole("heading", { name: /第一章 · 两张图面/ })).toBeVisible();

  await page.getByRole("button", { name: /返回作品世界/ }).click();
  await expect(page.locator(".watch-world")).toHaveCount(1);
  // 「接续上一次体验」保留刚打开的作品，不从世界丢失。
  await expect(page.locator(".watch-world__resume")).toContainText("黄浦江畔的两张城市地图");

  await page.getByRole("button", { name: /黄浦江畔的两张城市地图/ }).first().click();
  await page.getByRole("link", { name: /返回来处/ }).click();
  await expect(page.locator(".mo-discovery")).toHaveCount(1);
  await expect(page.locator(".mo-discovery__dock-btn[aria-pressed='true']")).toHaveText("江河与城市");
  await expect(page.locator(".mo-discovery__overlay")).toHaveCount(1);
});

test("D2 C-02 负向：未绑定演示作品的 HOME 卡片不出现观看入口", async ({ page }) => {
  await enterDemo(page);
  await page.goto("/");
  await pauseRoam(page);
  await page.locator(".mo-discovery__card[data-clone='false']").first().click();
  await expect(page.locator(".mo-discovery__overlay")).toHaveCount(1);
  const hasWatch = await page.locator(".mo-discovery__overlay a", { hasText: "进入观看" }).count();
  const cardId = await page.locator(".mo-discovery__card[data-clone='false']").first().getAttribute("data-card-id");
  if (hasWatch > 0) {
    // 只有显式绑定演示作品的卡片才允许出现观看入口。
    const href = (await page.locator(".mo-discovery__overlay a", { hasText: "进入观看" }).getAttribute("href")) ?? "";
    expect(href).toMatch(/work=demo%3Awork%2Fhome-|work=demo:work\/home-/);
    expect(cardId).toBeTruthy();
  } else {
    await expect(page.locator(".mo-discovery__overlay")).toContainText("进入探索");
  }
});

test("D3 C-03：EXP 对象 → WATCH 作品 → 沿线索返回 EXP 原对象", async ({ page }) => {
  await enterDemo(page);
  await page.goto("/explore?from=watch&object=demo%3Aentity%2Fwanan-bridge&return=%2Fwatch");
  await expect(page.getByText(/起点：作品世界（WATCH）/)).toBeVisible();

  const toWatch = page.getByRole("link", { name: /沿当前线索进入观看/ });
  await expect(toWatch).toHaveCount(1);
  const href = (await toWatch.getAttribute("href")) ?? "";
  const url = new URL(href, "http://localhost");
  expect(url.searchParams.get("work")).toBe("demo:work/jinze-bridges-chronicle");
  expect(url.searchParams.get("revision")).toBe("demo:revision/3");
  expect(url.searchParams.get("from")).toBe("explore");

  await toWatch.click();
  await expect(page.getByRole("heading", { name: /第一章 · 万安桥/ })).toBeVisible();
  await expect(page.locator(".watch__entry-context")).toContainText("来自探索");

  await page.getByRole("link", { name: /沿当前线索进入探索/ }).click();
  await expect(page.getByText(/起点：作品世界（WATCH）/)).toBeVisible();
  const back = page.getByRole("link", { name: /返回来处/ });
  await expect(back).toHaveAttribute("href", /^\/watch\?work=demo(%3A|:)work/);
});

// NOT_RUN（2026-12-10，MAB-LIVE-FIRST-01）：本用例原先由 Admin `?demo=1` 演示投影驱动 C-04 链，
// 该演示入口已按 Live-first 撤除，管理台只剩真实数据一条路。C-04 须在真实运营会话 + 真实已发布作品上复证，
// 本地无该环境，故标记 fixme；不得据此宣称 C-04 通过。
test.fixme("D4 C-04：Admin 已发布结果 → WATCH 精确修订；下架撤回后世界移除并拒绝直达", async ({ page }) => {
  await enterDemo(page);
  await page.goto("/admin?demo=1");
  await page.getByRole("button", { name: /作品治理/ }).click();
  const publishedLinks = page.locator(".admin__asset a", { hasText: "进入观看" });
  await expect(publishedLinks.first()).toBeVisible();
  const hrefs = await publishedLinks.evaluateAll((nodes) =>
    nodes.map((node) => (node as HTMLAnchorElement).getAttribute("href") ?? ""),
  );
  expect(hrefs.some((href) => href.includes("demo%3Awork%2Fjinze-bridges-chronicle") || href.includes("demo:work/jinze-bridges-chronicle"))).toBe(true);

  const jinzeLink = page.locator(".admin__asset", { hasText: "金泽桥梁志" }).getByRole("link", { name: /进入观看/ });
  await jinzeLink.click();
  await expect(page.getByRole("heading", { name: /第一章 · 万安桥/ })).toBeVisible();
  await expect(page.locator(".watch__entry-context")).toContainText("来自管理发布");

  // 下架撤回：走 Admin 真实的撤回动作（Demo 走 demoFetch 的发布投影），不是静态文案替换。
  await page.goto("/admin?demo=1");
  await page.getByRole("button", { name: /作品治理/ }).click();
  const jinzeRow = page.locator(".admin__asset", { hasText: "金泽桥梁志" });
  await jinzeRow.getByRole("button", { name: /下架撤回/ }).click();
  await expect(page.locator(".admin__assets")).not.toContainText("金泽桥梁志");

  await page.goto("/watch?work=demo%3Awork%2Fjinze-bridges-chronicle&revision=demo%3Arevision%2F3&from=admin&return=%2Fadmin");
  await expect(page.locator(".watch__entry-failed")).toContainText("指定作品当前不可消费");
  await page.getByRole("button", { name: "浏览当前合格作品" }).click();
  await expect(page.locator(".watch-world__grid")).not.toContainText("金泽桥梁志");
  // 演示发布投影仍是其余作品的有效来源，世界不因单件撤回而变空。
  await expect(page.locator(".watch-world__grid .watch-world-card")).toHaveCount(4);
});

test("D5 C-05：WATCH 收藏/札记/继续体验写入统一 DemoSession，个人空间可读回", async ({ page }) => {
  // /personal 是账户级工作面，服务端要求真实会话；演示身份由客户端 DemoSession 提供。
  await enterDemo(page);
  await registerBrowserSession(page, "stc06-d5");
  await page.goto("/watch");
  await page.locator(".watch-world-card", { hasText: "金泽桥梁志" }).click();
  await page.getByRole("button", { name: "收藏", exact: true }).click();
  await page.getByRole("button", { name: "札记", exact: true }).click();
  await page.getByRole("button", { name: "继续体验", exact: true }).click();

  await page.goto("/personal");
  await expect(page.locator(".personal__wiring")).toBeVisible();
  await page.getByRole("tab", { name: /个人资料与控制/ }).click();
  await expect(page.locator("body")).toContainText("金泽桥梁志");

  // 刷新后仍可恢复（统一 DemoSessionV1.personalState，不是组件内存态）。
  await page.reload();
  await page.getByRole("tab", { name: /个人资料与控制/ }).click();
  await expect(page.locator("body")).toContainText("金泽桥梁志");
});

test("D6 DemoSession 隔离：另一个浏览器上下文看不到本会话的个人写入", async ({ browser }) => {
  const contextA = await browser.newContext();
  const pageA = await contextA.newPage();
  await enterDemo(pageA);
  await pageA.goto("/watch");
  await pageA.locator(".watch-world-card", { hasText: "金泽桥梁志" }).click();
  await pageA.getByRole("button", { name: "札记", exact: true }).click();
  const uniqueNote = await pageA.evaluate((key) => {
    const raw = sessionStorage.getItem(key);
    const session = raw ? JSON.parse(raw) : null;
    return session?.personalState?.notes?.length ?? 0;
  }, DEMO_SESSION_KEY);
  expect(uniqueNote).toBeGreaterThan(0);
  const noteText = await pageA.evaluate((key) => {
    const raw = sessionStorage.getItem(key);
    const session = raw ? JSON.parse(raw) : null;
    return session?.personalState?.notes?.at(0)?.body ?? "";
  }, DEMO_SESSION_KEY);
  expect(noteText).toContain("演示札记");
  await contextA.close();

  const contextB = await browser.newContext();
  const pageB = await contextB.newPage();
  await enterDemo(pageB);
  await pageB.goto("/personal");
  await expect(pageB.locator("body")).not.toContainText(noteText);
  await contextB.close();
});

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
  await expect(page.locator(".mo-discovery__dock-btn[aria-pressed='true']")).toBeVisible();
});

test("J2 R-04/R-08 withdrawn entry fails closed and the gallery stays usable", async ({ page }) => {
  await mockCatalogue(page, [WORK_A]);
  await page.goto(`/watch?work=${WORK_B.work_id}&revision=${WORK_B.revision_id}&from=home&return=%2F`);
  await expect(page.locator(".watch__entry-failed")).toContainText("指定作品当前不可消费");
  await expect(page.locator(".watch__entry-failed").getByRole("link", { name: "返回来源页面" })).toHaveAttribute("href", "/");
  await page.locator(".watch__entry-failed").getByRole("button", { name: "浏览当前合格作品" }).click();
  // W-01 后合格作品以策展作品世界（watch-world__grid）呈现，不再有旧 watch__worklist。
  await expect(page.locator(".watch-world__grid")).toContainText("集成作品甲");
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
  // 先等阅读器正文（目录请求 + 选中作品）就绪，再断言来源情境，避免比首帧更早读取。
  await expect(page.getByText("已发布 · 版本 3")).toBeVisible();
  await expect(page.locator(".watch__entry-context")).toContainText("来自搜索");
});

test("J4 R-06/R-07 Studio→Admin chain shows five stages, eight workspaces and the publish chain note", async ({ page }) => {
  await registerBrowserSession(page, "stc06-j4");
  await page.goto("/studio");
  await expect(page.locator(".studio__step")).toHaveCount(5);
  await expect(page.locator(".studio__gate-hint")).toBeVisible();
  await page.goto("/admin");
  await expect(page.locator(".admin__nav-item")).toHaveCount(8);
  await page.getByRole("button", { name: /作品治理/ }).click();
  await expect(page.locator(".admin__publish-chain-note")).toContainText("Studio→Admin→WATCH 唯一链");
  await expect(page.locator(".admin__publish-chain-note")).toContainText("发布成功不等于端到端验证通过");
});

test("J5 R-10 EXP journey: anonymous honest state and no forged context", async ({ page }) => {
  // STC-02 §11.4：EXP 改为单一探索主舞台，空间证据表面由 4-Tab 视图栏改为 Live 路径按需读取（HOLD）。
  await page.goto("/explore");
  await expect(page.locator(".explore__origin")).toHaveCount(0);
  await expect(page.locator(".explore")).toContainText(/暂无已发布成果|探索真实知识库/);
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
  // W-01 后 /watch 首次进入为策展作品世界；先打开作品卡进入沉浸阅读，个人间隙按钮才可见。
  await page.locator(".watch-world-card").first().click();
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
  // STC-02 后宿主不再显示「已注册工作面 X/6」计数与 adapters 列表；
  // Live 段只呈现诚实 HOLD（墨痕暂时无法回应），不请求 /api/mohen、不显示 RUNNING。
  for (const path of ["/", "/watch", "/admin"]) {
    if (path === "/watch") await mockCatalogue(page, [WORK_A]);
    await page.goto(path);
    await page.locator(".mohen-host__seal").click();
    await expect(page.locator(".mohen-host__hold")).toContainText("墨痕暂时无法回应");
    await expect(page.locator(".mohen-host")).not.toContainText("RUNNING");
    await page.locator(".mohen-host__mini-ctrl[aria-label='收起面板']").click();
  }
  expect(mohenCalls).toHaveLength(0);
});

test("J8 R-12 viewport matrix: no horizontal overflow and mobile nav on small screens", async ({ page }) => {
  // 12 次首屏导航在 dev 冷编译下可能超过默认 30s 上限；这是本地 dev 环境耗时，不是页面缺陷。
  test.setTimeout(120_000);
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
