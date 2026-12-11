import { test, expect } from "@playwright/test";
import { registerBrowserSession } from "./mab-browser-request";

// STC-03 S-01/S-07/S-09（B3 §11.5.2—§11.5.3、§11.5.6）：Studio 单一中心舞台、五阶段旅程、
// 项目资料抽屉与全局唯一 Host 适配。全部状态由真实页面动作派生：打开页面不等于确认。

test("S-01 Studio renders one center stage with five operable stage entries", async ({ page }) => {
  await registerBrowserSession(page, "stc03-s01");
  await page.goto("/studio");

  // 五阶段是可操作阶段入口（role=tab），不是不可点的进度投影。
  const journey = page.getByRole("tablist", { name: "Studio五阶段工作旅程" });
  await expect(journey).toBeVisible();
  await expect(journey.getByRole("tab")).toHaveCount(5);
  await expect(page.locator(".studio__stage-gate")).toHaveText([
    /U0 待确认/, /U1 待确认/, /U2 待确认/, /U3 待确认/, /U4 待确认/,
  ]);

  // 同一时刻只有一个中心舞台；旧「对话/研究资料/创作生产」三栏不再是默认主体。
  await expect(page.locator(".studio__stage-panel")).toHaveCount(1);
  await expect(page.locator(".studio__body")).toHaveCount(0);
  await expect(page.locator(".studio__stage-root")).toHaveAttribute("role", "tabpanel");
  await expect(page.locator('.studio__stage-panel[data-stage="0"]')).toBeVisible();
  // §11.5.11.2 第2条：旧「对话/研究/作品」列语义与 data-legacy-col 必须已清除。
  await expect(page.locator('[data-legacy-col]')).toHaveCount(0);
  await expect(page.locator('.studio__stage-panel[class*="studio__col--"]')).toHaveCount(0);
  await expect(page.locator(".studio__stage-head")).toHaveCount(1);

  await expect(page.locator(".studio__gate-legend")).toContainText("D00—D05");
  await expect(page.locator(".studio__gate-legend")).toContainText("G0—G5");
  await expect(page.locator(".studio__gate-hint")).toContainText("下一步关口 U0 委托确认（待确认）");

  // 唯一全局 Host：只有一枚墨痕入口，Studio 不另建常驻聊天区。
  await expect(page.locator(".mohen-host__seal")).toHaveCount(1);
  await page.locator(".mohen-host__seal").click();
  // STC-01 收口后的唯一 Host：只声明最小情境，并如实显示 Live 未接通（不伪造任务/回执）。
  await expect(page.locator(".mohen-context-summary strong")).toHaveText("创作 Studio");
  await expect(page.locator(".mohen-host__hold")).toContainText("墨痕暂时无法回应");
  await expect(page.locator(".mohen-host")).not.toContainText("RUNNING");
  await expect(page.locator(".mohen-host")).not.toContainText("COMPLETED");
});

test("S-01 switching stage tabs keeps one stage and does not confirm any U gate", async ({ page }) => {
  await registerBrowserSession(page, "stc03-s01-switch");
  await page.goto("/studio");

  const journey = page.getByRole("tablist", { name: "Studio五阶段工作旅程" });
  // 服务端渲染已带 aria-selected，但点击要等客户端水合完成；否则会点到尚未挂上事件的面板
  // （组合执行下的顺序相关偶发失败即由此产生）。这里等待真实水合标记，不放宽任何断言。
  await expect(journey).toHaveAttribute("data-stage-interactive", "true");
  const tabs = journey.getByRole("tab");
  await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");

  await tabs.nth(3).click();
  await expect(tabs.nth(3)).toHaveAttribute("aria-selected", "true");
  await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "false");
  await expect(page.locator(".studio__stage-panel")).toHaveCount(1);
  await expect(page.locator('.studio__stage-panel[data-stage="3"]')).toBeVisible();
  // 切换阶段只是换舞台，不是确认关口。
  await expect(page.locator(".studio__stage-gate")).toHaveText([
    /U0 待确认/, /U1 待确认/, /U2 待确认/, /U3 待确认/, /U4 待确认/,
  ]);

  // 项目资料抽屉：按需展开，Escape 关闭。
  await page.getByRole("button", { name: "项目资料与知识资产" }).click();
  const drawer = page.getByRole("dialog", { name: "项目资料与知识资产" });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole("tab")).toHaveCount(4);
  await expect(drawer).toContainText("来源资料");
  await expect(drawer).toContainText("13类知识资产");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "项目资料与知识资产" })).toHaveCount(0);
});

test("S-01 driving U0→U1→U2 reject→U2 adopt→U3 confirm derives independent gates", async ({ page }) => {
  await registerBrowserSession(page, "stc03-s01-drive");
  const material = {
    id: "stc03-material", kind: "evidence", entityIds: [], snippet: "夹具证据片段",
    sourceRef: "夹具来源", epistemic: "FACT_LIMITED", year: null, score: 1,
  };
  await page.route("**/api/studio/projects", route => route.request().method() === "POST"
    ? route.fulfill({ json: { ok: true, project: { project_id: "stc03-project", project_title: "STC03五阶段" } } })
    : route.fulfill({ json: { ok: true, projects: [] } }));
  await page.route("**/api/studio/research-tasks", route => route.fulfill({
    json: { ok: true, task_id: "stc03-task", status: "done", decision: { mohenLine: "夹具发现", materials: [material], gaps: ["夹具缺口"] } },
  }));
  await page.route("**/api/studio/director-plans", route => route.fulfill({
    json: { ok: true, plan_id: "stc03-plan", facts: [],
      planA: { angle: "从空间看变化", points: ["观察地点"] },
      planB: { angle: "从日常生活进入", points: ["观察活动"] } },
  }));
  await page.route("**/api/studio/director-plans/stc03-plan/select", route => route.fulfill({
    json: { ok: true, beats: [{ title: "首章", visual: "预览画面", narration: "预览旁白", provenanceRefs: [], directorTimecodeMs: 0 }] },
  }));
  await page.route("**/api/studio/director-plans/stc03-plan/panels", route => route.fulfill({ status: 503, json: { ok: false } }));
  await page.route("**/api/works", route => route.fulfill({ json: { ok: true, work_id: "stc03-work", revision_id: "stc03-rev-1" } }));
  // 同一 Route 同时承担「新建修订」与「读取修订历史」：按方法分流，避免两次注册互相覆盖。
  await page.route("**/api/studio/works/stc03-work/revisions", route => route.request().method() === "POST"
    ? route.fulfill({ json: { ok: true, revisionId: "stc03-rev-2", revisionNo: 2 } })
    : route.fulfill({
      json: {
        ok: true, work_id: "stc03-work", current_revision_id: "stc03-rev-2",
        revisions: [{ revisionId: "stc03-rev-2", revisionNo: 2, title: "五阶段作品", bodyText: "正文", savedAt: new Date().toISOString() }],
      },
    }));
  await page.goto("/studio");

  // U0：发出第一句委托后确认，舞台自动跟随到「研究」。
  await page.getByLabel("创作委托：想做什么").fill("研究城市生活");
  await page.getByRole("button", { name: "提交委托", exact: true }).click();
  await expect(page.locator(".studio__stage-gate").nth(0)).toContainText("U0 已确认");
  await expect(page.locator(".studio__step.is-active")).toHaveCount(1);
  await expect(page.locator(".studio__step.is-active")).toContainText("研究");
  await expect(page.locator('.studio__stage-panel[data-stage="1"]')).toBeVisible();
  await expect(page.locator(".studio__gate-hint")).toContainText("下一步关口 U1 研究充分性（待确认）");

  // U1：必须显式接受证据边界。生成方案在未接受前不可用，且不属于 U1 的动作。
  await expect(page.getByRole("button", { name: "生成方案", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "接受当前证据边界，进入认识", exact: true }).click();
  await expect(page.locator(".studio__stage-gate").nth(1)).toContainText("U1 已确认");
  await expect(page.locator(".studio__step.is-active")).toContainText("认识");
  await expect(page.locator('.studio__stage-panel[data-stage="2"]')).toBeVisible();
  await expect(page.locator(".studio__stage-gate").nth(2)).toContainText("U2 待确认");

  // 认识阶段：主张—证据—解释边界用同一批材料呈现，不以方案卡替代。
  await expect(page.locator(".studio__claim")).toHaveCount(1);
  await expect(page.locator(".studio__claim")).toContainText("夹具证据片段");
  await expect(page.locator(".studio__claim")).toContainText("夹具来源");

  // 生成方案（U1 之后的后续操作，不改变任何关口）。
  await page.getByRole("button", { name: "生成方案", exact: true }).click();
  await expect(page.locator(".studio__plan--a")).toBeVisible();
  await expect(page.locator(".studio__stage-gate").nth(1)).toContainText("U1 已确认");

  // U2 拒绝返回：预览方案 A 后「取消比较」，原作品未改变。
  await page.locator(".studio__plan--a").click();
  await expect(page.getByRole("button", { name: "采纳方案 A", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "取消比较", exact: true }).click();
  await expect(page.locator(".studio__stage-gate").nth(2)).toContainText("U2 拒绝返回");
  await expect(page.locator(".studio").getByRole("status").filter({ hasText: "已返回" })).toBeVisible();
  await expect(page.locator(".studio__gate-hint")).toContainText("下一步关口 U2 认识与方向确认（拒绝返回）");

  // U2 确认：重新比较并采纳方案 A，舞台跟随到「创作」，U3 仍待确认。
  await page.locator(".studio__plan--a").click();
  await page.getByRole("button", { name: "采纳方案 A", exact: true }).click();
  await expect(page.locator(".studio__preview-visual")).toHaveText("预览画面");
  await expect(page.locator(".studio__stage-gate").nth(2)).toContainText("U2 已确认");
  await expect(page.locator(".studio__step.is-active")).toContainText("创作");
  await expect(page.locator('.studio__stage-panel[data-stage="3"]')).toBeVisible();
  await expect(page.locator(".studio__stage-gate").nth(3)).toContainText("U3 待确认");
  await expect(page.locator(".studio__gate-hint")).toContainText("下一步关口 U3 作品版本确认（待确认）");

  // U3：创作阶段对精确修订确认并保存；此动作不得同时提交审核。
  await expect(page.getByRole("button", { name: "进入交付", exact: true })).toBeDisabled();
  await page.getByLabel("作品标题").fill("五阶段作品");
  await page.getByRole("button", { name: "确认并保存此版本", exact: true }).click();
  await expect(page.locator(".studio__stage-gate").nth(3)).toContainText("U3 已确认");
  await expect(page.locator(".studio__stage-gate").nth(4)).toContainText("U4 待确认");
  await expect(page.locator(".studio__block").filter({ hasText: "版本身份" })).toContainText("stc03-rev-2");

  // 进入交付：预检逐项呈现，U4 仍未确认。
  await page.getByRole("button", { name: "进入交付", exact: true }).click();
  await expect(page.locator('.studio__stage-panel[data-stage="4"]')).toBeVisible();
  await expect(page.locator(".studio__preflight-row")).toHaveCount(7);
  await expect(page.locator(".studio__stage-gate").nth(4)).toContainText("U4 待确认");
});

test("S-10 Studio demo fixture runs five stages with zero /api/** and restores after refresh", async ({ page }) => {
  const sessionKey = "mohen:demo-session:v1";
  await page.addInitScript((key) => {
    // reload() 也会执行 init script；只在首次进入时种入会话，否则会抹掉待验证的持久化状态。
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, JSON.stringify({
      schemaVersion: 1,
      actor: "demo:creator",
      fixtureVersion: 1,
      startedAt: new Date().toISOString(),
      mohenTask: null,
      handoffTrail: [],
      surfaceResets: {},
      expState: null,
      studioState: null,
      adminState: null,
    }));
  }, sessionKey);

  const apiCalls: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/")) apiCalls.push(request.url());
  });
  await page.goto("/studio?demo=1");
  await expect(page.locator(".studio__demo-banner")).toContainText("模拟操作只写 DemoSession");

  await page.getByLabel("创作委托：想做什么").fill("演示委托：桥与寺");
  await page.getByRole("button", { name: "提交委托", exact: true }).click();
  await expect(page.locator(".studio__stage-gate").nth(0)).toContainText("U0 已确认");

  // U1 必须由显式接受证据边界确认；生成方案不再代确认。
  await page.getByRole("button", { name: "接受当前证据边界，进入认识", exact: true }).click();
  await expect(page.locator(".studio__stage-gate").nth(1)).toContainText("U1 已确认");

  await page.getByRole("button", { name: "生成方案", exact: true }).click();
  await expect(page.locator(".studio__stage-gate").nth(1)).toContainText("U1 已确认");

  await page.locator(".studio__plan--a").click();
  await page.getByRole("button", { name: "采纳方案 A", exact: true }).click();
  await expect(page.locator(".studio__stage-gate").nth(2)).toContainText("U2 已确认");

  // U3 在创作阶段单独确认精确修订；U4 仍待确认。
  await page.getByLabel("作品标题").fill("演示作品");
  await page.getByRole("button", { name: "确认并保存此版本", exact: true }).click();
  await expect(page.locator(".studio__stage-gate").nth(3)).toContainText("U3 已确认");
  await expect(page.locator(".studio__stage-gate").nth(4)).toContainText("U4 待确认");

  const before = await page.evaluate((key) => sessionStorage.getItem(key), sessionKey);
  expect(before).toBeTruthy();
  expect(JSON.parse(before!).studioState.activePlanId).toMatch(/^demo:plan\//);

  await page.reload();
  await expect(page.locator(".studio__stage-gate").nth(0)).toContainText("U0 已确认");
  await expect(page.locator(".studio__stage-gate").nth(1)).toContainText("U1 已确认");
  await expect(page.locator(".studio__stage-gate").nth(2)).toContainText("U2 已确认");
  await expect(page.locator(".studio__stage-gate").nth(3)).toContainText("U3 已确认");
  await expect(page.locator(".studio__stage-gate").nth(4)).toContainText("U4 待确认");
  expect(await page.evaluate((key) => sessionStorage.getItem(key), sessionKey)).toBeTruthy();
  expect(apiCalls).toEqual([]);
});

test("S-01 Studio keeps one center stage without horizontal overflow on mobile", async ({ page }) => {
  // B3 §11.5.11 响应式：手机视口下仍是唯一中心舞台，五阶段入口可横向浏览，页面不出现横向溢出。
  const sessionKey = "mohen:demo-session:v1";
  await page.addInitScript((key) => {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, JSON.stringify({
      schemaVersion: 1,
      actor: "demo:creator",
      fixtureVersion: 1,
      startedAt: new Date().toISOString(),
      mohenTask: null,
      handoffTrail: [],
      surfaceResets: {},
      expState: null,
      studioState: null,
      adminState: null,
    }));
  }, sessionKey);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/studio?demo=1");
  const box = await page.evaluate(() => {
    const el = document.scrollingElement ?? document.documentElement;
    return { scrollW: el.scrollWidth, clientW: el.clientWidth };
  });
  expect(box.scrollW).toBeLessThanOrEqual(box.clientW + 1);
  await expect(page.locator(".studio__stage-panel")).toHaveCount(1);
  await expect(page.locator(".studio__step")).toHaveCount(5);
  await expect(page.locator(".studio__stage-gate")).toHaveCount(5);
});
