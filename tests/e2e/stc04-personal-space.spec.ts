import { test, expect } from "@playwright/test";
import { registerBrowserSession } from "./mab-browser-request";

// STC-04 P-01/P-02/P-03/W-05/C-06（B3图册V1.4 §3.6 / 体验合同§7）：
// 个人空间五区域诚实空态、PersonalDataGrant 默认 DENY、H-09/H-10/H-14/H-15 到门即停、
// 个人行为契约未接线、personal 工作面注册到全局宿主。

test("P-01 anonymous /personal redirects to login", async ({ page }) => {
  await page.goto("/personal");
  await expect(page).toHaveURL(/\/login/);
});

test("P-01 five regions render with honest overview and no invented data", async ({ page }) => {
  await registerBrowserSession(page, "stc04");
  await page.goto("/personal");
  await expect(page.locator("h1.personal__title")).toHaveText("个人空间");
  const tabs = page.locator(".personal__region-tab");
  await expect(tabs).toHaveCount(5);
  await expect(page.locator(".personal__regions")).toContainText("探索概览");
  await expect(page.locator(".personal__regions")).toContainText("兴趣脉络");
  await expect(page.locator(".personal__regions")).toContainText("继续体验");
  await expect(page.locator(".personal__regions")).toContainText("我的旅程");
  await expect(page.locator(".personal__regions")).toContainText("个人资料与控制");
  // 默认区域为探索概览：R4 双栏六项（B3 §11.7.1 第3条），左栏主线/值得继续/兴趣连接，右栏候选/旅程/札记。
  await expect(page.locator(".personal__overview-grid")).toHaveCount(1);
  await expect(page.locator(".personal__overview-col")).toHaveCount(2);
  await expect(page.locator(".personal__thread-card")).toContainText("YOUR CURRENT THREAD");
  await expect(page.locator(".personal__panel-card")).toHaveCount(7);
  await expect(page.locator(".personal__panel-card .personal__panel-title")).toContainText([
    "值得继续",
    "兴趣脉络 · 最近的连接",
    "可能的新联系",
    "我的旅程",
    "最近留下的札记",
    "最近收藏",
    "专题集",
  ]);
  // 未接入面板如实标注 HOLD，不以空态冒充已接通。
  await expect(page.locator(".personal__hold-block")).toHaveCount(4);
  for (const status of await page.locator(".personal__hold-block .personal__status").allTextContents()) {
    expect(status).toContain("未接入");
  }
  // Personal Rail：引语块与「墨痕在场」是 R4 版面的一部分。
  await expect(page.locator(".personal__rail")).toContainText("YOUR EXPLORATION WORLD");
  await expect(page.locator(".personal__rail-foot")).toContainText("墨痕在场");
  await expect(page.locator(".personal__overview")).toContainText("不展示任何伪造的兴趣、进度或收藏");
  // 页面不得出现伪造的推荐/兴趣/进度内容。
  const body = await page.locator("body").innerText();
  expect(body).not.toContain("你可能喜欢");
  expect(body).not.toContain("兴趣已生成");
  expect(body).not.toContain("观看进度");
  // 接线状态诚实：WATCH 个人关系端点未接入。
  await expect(page.locator(".personal__wiring")).toContainText("未接入");
  await expect(page.locator(".personal__wiring")).toContainText("WATCH 个人关系端点 未接入");
});

test("P-03 interest/continue/journey show honest HOLD empty states", async ({ page }) => {
  await registerBrowserSession(page, "stc04");
  await page.goto("/personal");
  await page.getByRole("tab", { name: "兴趣脉络" }).click();
  await expect(page.locator(".personal__empty")).toContainText("未接入 HOLD · H-14/H-15");
  await expect(page.locator(".personal__empty")).toContainText("兴趣必须由你确认");
  await expect(page.locator(".personal__empty")).toContainText("点击、停留与观看不会被当作兴趣");
  await page.getByRole("tab", { name: "继续体验" }).click();
  await expect(page.locator(".personal__empty")).toContainText("未接入 HOLD · H-14");
  await expect(page.locator(".personal__empty")).toContainText("重新核验");
  await page.getByRole("tab", { name: "我的旅程" }).click();
  await expect(page.locator(".personal__empty")).toContainText("未接入 HOLD · H-14");
  await expect(page.locator(".personal__empty")).toContainText("不会用推断行为拼凑旅程记录");
});

test("P-02 control shows identity, A—H domains, grant default DENY and service HOLDs", async ({ page }) => {
  await registerBrowserSession(page, "stc04");
  await page.goto("/personal");
  await page.getByRole("tab", { name: "个人资料与控制" }).click();
  // 账户身份展示（来自认证接口 /api/auth/me）。
  await expect(page.locator(".personal__identity")).toContainText("stc04验收用户");
  // A—H 八个逻辑责任分组。
  await expect(page.locator(".personal__domain")).toHaveCount(8);
  await expect(page.locator(".personal__domains")).toContainText("身份与控制");
  await expect(page.locator(".personal__domains")).toContainText("兴趣脉络");
  await expect(page.locator(".personal__domains")).toContainText("体验与收藏");
  await expect(page.locator(".personal__domains")).toContainText("恢复与Resume");
  await expect(page.locator(".personal__domains")).toContainText("个人旅程");
  await expect(page.locator(".personal__domains")).toContainText("成长与里程碑");
  await expect(page.locator(".personal__domains")).toContainText("收藏、专题集与札记");
  await expect(page.locator(".personal__domains")).toContainText("Agent建议、个人数据授权与撤回");
  await expect(page.locator(".personal__control")).toContainText("不等于八张表");
  // 个人服务全部未接入，PersonalDataGrant 默认 DENY。
  await expect(page.locator(".personal__service")).toHaveCount(6);
  for (const status of await page.locator(".personal__service .personal__status").allTextContents()) {
    expect(status).toContain("未接入");
  }
  await expect(page.locator(".personal__services")).toContainText("PersonalDataGrant 授权与撤回");
  await expect(page.locator(".personal__services")).toContainText("默认 DENY");
  await expect(page.locator(".personal__services")).toContainText("阻止后续读取、推断、外传与缓存复用");
  await expect(page.locator(".personal__services")).toContainText("导出、删除与撤回");
  // W-05 个人行为契约：仅用户明确动作、精确修订、Grant 默认 DENY、WATCH 端点未接入。
  await expect(page.locator(".personal__behavior")).toHaveCount(5);
  await expect(page.locator(".personal__behaviors")).toContainText("仅用户明确动作");
  await expect(page.locator(".personal__behaviors")).toContainText("Grant 默认 DENY");
  await expect(page.locator(".personal__behaviors")).toContainText("WATCH 端点未接入");
});

test("C-06 personal registers on the global host and unregisters on leave", async ({ page }) => {
  await registerBrowserSession(page, "stc04");
  await page.goto("/personal");
  await page.locator(".mohen-host__seal").click();
  await expect(page.locator(".mohen-context-summary strong")).toHaveText("个人空间 Personal Space");
  // 收起面板后离开个人空间：adapter 随页面卸载注销，首页注册自己的 HOME adapter。
  await page.getByRole("button", { name: "收起面板" }).click();
  await page.goto("/");
  await page.locator(".mohen-host__seal").click();
  await expect(page.locator(".mohen-context-summary strong")).toHaveText("首页 HOME");
});

test("STC-04 Demo: personal space shows DemoActor identity and five-zone Demo interactions without /api/auth/me", async ({ page }) => {
  // 真实会话满足 /personal 登录门；随后进入演示模式（客户端 sessionStorage，身份来自 DemoActor）。
  await registerBrowserSession(page, "stc04");
  await page.goto("/demo");
  await page.locator(".mo-demo-entry__role", { hasText: "演示创作者" }).click();
  await expect(async () => {
    const enter = page.getByRole("button", { name: "进入演示体验" });
    if (await enter.count()) await enter.click();
    else await page.getByRole("button", { name: "继续演示" }).click();
    await expect(page).toHaveURL(/\/$/);
  }).toPass({ timeout: 30000 });

  // 网络隔离：演示模式不得请求 /api/auth/me（身份来自 DemoActor）。
  const authMeCalls: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/auth/me")) authMeCalls.push(request.url());
  });

  await page.goto("/personal");
  await expect(page.locator(".personal__demo-banner")).toContainText("演示模式｜数据均为模拟｜不会写入真实业务");

  // 概览按 R4 双栏呈现：主线来自已确认兴趣（不是推断），候选标注「推测 · 待确认」。
  await expect(page.locator(".personal__thread-card")).toContainText("你正在从「水乡古桥」继续行走");
  await expect(page.locator(".personal__panel-card").first()).toContainText("值得继续");
  await expect(page.locator(".personal__panel-card").first()).toContainText("金泽水乡脉络");
  await expect(page.locator(".personal__panel-card .personal__candidate").first()).toContainText("推测 · 待确认");
  await expect(page.locator(".personal__panel-card .personal__panel-title")).toContainText([
    "值得继续",
    "兴趣脉络 · 最近的连接",
    "可能的新联系",
    "我的旅程",
    "最近留下的札记",
  ]);

  // 控制区展示 DemoActor 身份，不映射真实用户。
  await page.getByRole("tab", { name: "个人资料与控制" }).click();
  await expect(page.locator(".personal__control")).toContainText("演示身份");
  await expect(page.locator(".personal__control")).toContainText("演示创作者");

  // 兴趣脉络：候选明确标注「推测 · 待确认」，并提供确认/拒绝/隐藏动作（确认变更逻辑由单测覆盖）。
  await page.getByRole("tab", { name: "兴趣脉络" }).click();
  await expect(page.locator(".personal__candidate").first()).toBeVisible();
  await expect(page.locator(".personal__candidate").first()).toContainText("推测 · 待确认");
  await expect(page.locator(".personal__candidate").first().getByRole("button", { name: "确认" })).toBeVisible();

  // 网络隔离断言：演示模式全程无 /api/auth/me 请求（身份来自 DemoActor）。
  expect(authMeCalls).toEqual([]);
});
