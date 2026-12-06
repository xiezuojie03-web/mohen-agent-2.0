// STC-02 C-01 / P1-01 / P1-03 / P1-04：HOME→EXP 同一对象身份 → 候选确认 → 路径回退/前进 →
// 分支切换 → 返回 HOME 原卡片与原轨道位置（B3 §11.3.3 / §11.4.5 / §11.4.10）。
// 全部在 Demo 模式内运行：不访问任何 Live API/DB/Provider。
import { expect, test, type Page } from "@playwright/test";

const DEMO_SESSION_KEY = "mohen:demo-session:v1";
const PRIMARY_CARD = ".mo-discovery__card[data-clone='false']";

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

/** 等待客户端水合且自动漫游真正运行（轨道 phase 前进），确保后续交互作用于已挂载的处理器。 */
async function waitForRoamHydrated(page: Page) {
  const stage = page.locator(".mo-discovery");
  const initial = await stage.getAttribute("data-track-phase");
  await expect
    .poll(async () => (await stage.getAttribute("data-track-phase")) !== initial, { timeout: 15000 })
    .toBe(true);
}

/** 暂停自动漫游，使轨道静止后再选择卡片（移动中的卡片无法可靠点击）。 */
async function pauseRoam(page: Page) {
  const play = page.locator(".mo-discovery__play");
  if ((await play.getAttribute("aria-pressed")) !== "false") await play.click();
  await expect(play).toHaveAttribute("aria-pressed", "false");
}

test("HOME 任意卡片 → EXP 同一对象 Focus → 候选采纳 → 回退 → 分支 → 返回原卡片与轨道位置", async ({ page }) => {
  const apiRequests: string[] = [];
  page.on("request", (request) => {
    const url = request.url();
    if (/\/api\/|supabase\.co|openai|deepseek|anthropic/.test(url)) apiRequests.push(url);
  });

  await enterDemo(page);
  await waitForRoamHydrated(page);
  await pauseRoam(page);
  // 选择已绑定来源的卡片：未绑定来源的策展主题无法形成可核验焦点（另行验证诚实拒绝）。
  const cardId = "demo:home/grande";
  const card = page.locator(`[id="discovery-card-${cardId}"]`);
  expect(await card.getAttribute("id")).toBe(`discovery-card-${cardId}`);
  await card.click();
  const overlay = page.locator(".mo-discovery__overlay");
  await expect(overlay).toHaveCount(1);
  const homeTitle = (await overlay.locator(".mo-discovery__overlay-title").innerText()).trim();
  const homeObject = (await overlay.locator(".mo-discovery__overlay-object").innerText()).replace("对象引用：", "").trim();

  const exploreHref = (await overlay.locator("a", { hasText: "进入探索" }).getAttribute("href")) ?? "";
  const handoff = new URL(exploreHref, "http://localhost");
  const handedPhase = handoff.searchParams.get("phase") ?? "0.0000";

  await page.goto(exploreHref);

  // 1) EXP 初始 Focus 与被选中的 HOME 对象身份一致（不是固定默认对象）。
  const stageTitle = page.locator(".r4-exp .r4-exp-stage-heading h1");
  await expect(stageTitle).toHaveText(homeTitle);
  await expect(page.locator(".explore__origin")).toContainText("来自首页");
  await expect(page.locator(".exp-surface")).toHaveCount(1);
  await expect(page.locator(".exp-surface-boundary")).toContainText(homeObject);
  // 初始路径只有根焦点；上一步不可用。
  await expect(page.locator(".r4-exp-path-btn", { hasText: "上一步" })).toBeDisabled();

  // 2) 对象驱动的动态 Surface：意图切换只换主视觉，不丢对象身份。
  await page.locator(".exp-surface-chip", { hasText: "时间纵深" }).click();
  await expect(page.locator(".exp-surface[data-surface='time']")).toHaveCount(1);
  await expect(page.locator(".exp-time-item").first()).toBeVisible();
  await page.locator(".exp-surface-chip", { hasText: "未知与待证" }).click();
  await expect(page.locator(".exp-surface[data-surface='unknown']")).toHaveCount(1);
  await expect(page.locator(".r4-exp-stage-heading h1")).toHaveText(homeTitle);

  // 3) 候选只有经用户确认才改变 Focus；确认后写入路径。
  const firstCandidate = page.locator(".explore__cue").first();
  await expect(firstCandidate).toBeVisible();
  const targetLabel = (await firstCandidate.locator(".explore__cue-label").innerText()).split("\n")[0].trim();
  await firstCandidate.locator(".explore__cue-accept").click();
  await expect(stageTitle).toHaveText(targetLabel);
  await expect(page.locator(".r4-exp-path-btn", { hasText: "上一步" })).toBeEnabled();

  // 4) 回退恢复原对象与原有证据（不删除历史、不重复写入）。
  await page.locator(".r4-exp-path-btn", { hasText: "上一步" }).click();
  await expect(stageTitle).toHaveText(homeTitle);
  await page.locator(".r4-exp-path-btn", { hasText: "前一步" }).click();
  await expect(stageTitle).toHaveText(targetLabel);

  // 5) 另开分支：主线保留，分支可切换并恢复各自 Focus。
  await page.locator(".r4-exp-path-btn", { hasText: "另开分支" }).click();
  const branches = page.locator(".r4-exp-branch-chip");
  await expect(branches).toHaveCount(2);
  await expect(page.locator(".r4-exp-branch-chip[aria-pressed='true']")).toContainText("分支 2");
  await page.locator(".r4-exp-branch-chip", { hasText: "主线" }).click();
  await expect(stageTitle).toHaveText(targetLabel);
  await page.locator(".r4-exp-branch-chip", { hasText: "分支 2" }).click();
  await expect(stageTitle).toHaveText(targetLabel);

  // 6) 回到起点：恢复分支根焦点，不等于返回 HOME。
  await page.locator(".r4-exp-path-btn", { hasText: "回到起点" }).click();
  await expect(stageTitle).toHaveText(homeTitle);
  await expect(page).toHaveURL(/\/explore/);

  // 7) 返回 HOME：恢复原视角、原卡片焦点与轨道位置。
  await page.locator(".r4-exp-tool-btn", { hasText: "返回来处" }).click();
  await expect(page).toHaveURL(/\/\?/);
  await expect(page.locator(".mo-discovery")).toHaveCount(1);
  const restored = page.locator(".mo-discovery__overlay");
  await expect(restored).toHaveCount(1);
  await expect(restored.locator(".mo-discovery__overlay-title")).toHaveText(homeTitle);
  await expect(page.locator(`[id="discovery-card-${cardId}"]`)).toHaveCount(1);
  const restoreUrl = new URL(page.url());
  expect(restoreUrl.searchParams.get("phase")).toBe(handedPhase);
  await expect
    .poll(async () => Number(await page.locator(".mo-discovery").getAttribute("data-track-phase")), { timeout: 5000 })
    .toBeCloseTo(Number(handedPhase), 2);

  // Demo 网络隔离：整个旅程没有任何 /api、Supabase 或模型 Provider 请求。
  expect(apiRequests).toEqual([]);
});

test("未绑定来源的策展主题：HOME 不承诺探索入口，交入 EXP 亦诚实 HOLD", async ({ page }) => {
  await enterDemo(page);
  await waitForRoamHydrated(page);
  await pauseRoam(page);
  await page.locator('[id="discovery-card-demo:home/egypt"]').click();
  const overlay = page.locator(".mo-discovery__overlay");
  await expect(overlay).toHaveCount(1);
  // 未绑定来源：不提供探索入口，直接说明原因（不编造 demo 来源）。
  await expect(overlay.locator("a", { hasText: "进入探索" })).toHaveCount(0);
  await expect(overlay.locator(".mo-discovery__overlay-unbound")).toContainText("尚未绑定来源与证据");

  // 直接深链交入（例如旧链接）：EXP 端同样拒绝编造，停在诚实 HOLD。
  await page.goto(
    "/explore?from=home&return=ruins-civilization&card=demo%3Ahome%2Fegypt&object=demo%3Ahome-item%2Fegypt&objectType=entity&revision=demo%3Arevision%2F1&evidence=demo%3Aevidence%2Fegypt",
  );
  await expect(page.locator(".r4-exp-state")).toContainText("尚未绑定来源");
  await expect(page.locator(".explore__status")).toContainText("尚未绑定来源与证据");
  await expect(page.locator(".r4-exp-stage-heading h1")).toHaveText("该策展主题尚未绑定来源与证据");
  await expect(page.locator(".exp-surface")).toHaveCount(1);
  await expect(page.locator(".explore__cue")).toHaveCount(0);
});

test("交入对象不可用时 EXP 诚实 HOLD，不静默替换为相似对象", async ({ page }) => {
  await enterDemo(page);
  await page.goto(
    "/explore?from=home&return=water-city&card=demo:home/not-exist&object=demo:home-item/not-exist&objectType=entity",
  );
  await expect(page.locator(".r4-exp-state")).toContainText("交入对象不可用");
  await expect(page.locator(".explore__status")).toContainText("交入对象不可用");
  await expect(page.locator(".r4-exp-stage-heading h1")).toHaveText("没有可核验的当前对象");
  await expect(page.locator(".exp-surface")).toHaveCount(1);
  await expect(page.locator(".explore__cue")).toHaveCount(0);
});

test("跨模式或缺少命名空间的对象引用被拒绝", async ({ page }) => {
  await enterDemo(page);
  await page.goto("/explore?from=home&card=x&object=entity%2Freal-uuid&objectType=entity");
  await expect(page.locator(".r4-exp-state")).toContainText("交入对象不可用");
  await expect(page.locator(".explore__status")).toContainText("交入对象不可用");
});

test("DEMO 引用不会因缺少交入参数而把 Live 内容注入舞台", async ({ page }) => {
  await page.goto("/explore");
  await expect(page.locator(".explore__status")).toContainText("知识库暂无已发布成果");
  await expect(page.locator(".explore__cue")).toHaveCount(0);
  await expect(page.locator(".exp-surface")).toHaveCount(0);
});
