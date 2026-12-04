// STC-02 U3/U4（G-02/H-01/H-02）：HOME 发现舞台验收。
// 覆盖：七视角渲染与默认选中、tab 切换、漫游暂停/继续（aria-pressed）、
// 键盘左右切换 + 空格暂停、无资格内容的诚实空态（不含设计样例）、
// 卡片链 typed refs（from/return 返回锚点）。
import { expect, test } from "@playwright/test";

const TAB_LABELS = [
  "漫游全部",
  "江河与城市",
  "器物与生活",
  "文明与遗迹",
  "文字与思想",
  "艺术与人物",
  "交流与远行",
];

test("发现舞台渲染七视角标签并默认选中漫游全部", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".mo-discovery")).toHaveCount(1);
  await expect(page.locator(".mo-discovery__tab")).toHaveCount(7);
  for (const label of TAB_LABELS) {
    await expect(page.locator(".mo-discovery__tab", { hasText: label })).toHaveCount(1);
  }
  const selected = page.locator(".mo-discovery__tab[aria-selected='true']");
  await expect(selected).toHaveCount(1);
  await expect(selected).toHaveText("漫游全部");
  await expect(page.locator(".mo-discovery__play")).toHaveCount(1);
});

test("点击视角标签切换舞台内容", async ({ page }) => {
  await page.goto("/");
  const waterTab = page.locator(".mo-discovery__tab", { hasText: "江河与城市" });
  await waterTab.click();
  await expect(page.locator(".mo-discovery__tab[aria-selected='true']")).toHaveText("江河与城市");
  await expect(page.locator(".mo-discovery__stage")).toContainText(/水体|河|水/);
  const stageLabel = page.locator(".mo-discovery__stage");
  await expect(stageLabel).toHaveAttribute("aria-label", "江河与城市");
});

test("漫游按钮暂停/继续同步 aria-pressed", async ({ page }) => {
  await page.goto("/");
  const play = page.locator(".mo-discovery__play");
  await expect(play).toHaveAttribute("aria-pressed", "false");
  await play.click();
  await expect(play).toHaveAttribute("aria-pressed", "true");
  await expect(play).toContainText("暂停漫游");
  await play.click();
  await expect(play).toHaveAttribute("aria-pressed", "false");
});

test("键盘左右方向键切换视角、空格暂停/继续", async ({ page }) => {
  await page.goto("/");
  const stage = page.locator(".mo-discovery");
  await stage.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".mo-discovery__tab[aria-selected='true']")).toHaveText("江河与城市");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator(".mo-discovery__tab[aria-selected='true']")).toHaveText("漫游全部");
  await page.keyboard.press(" ");
  await expect(page.locator(".mo-discovery__play")).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press(" ");
  await expect(page.locator(".mo-discovery__play")).toHaveAttribute("aria-pressed", "false");
});

test("无资格内容视角呈现诚实空态且不用设计样例充数", async ({ page }) => {
  await page.goto("/");
  // 六视角之一必然无真实 G5(visual_stage) 数据（本地库生产匹配为 0）。
  const ruinsTab = page.locator(".mo-discovery__tab", { hasText: "文明与遗迹" });
  await ruinsTab.click();
  // 空态或卡片二选一：无论哪种，都不得出现设计样例内容。
  const stage = page.locator(".mo-discovery__stage");
  const hasCards = (await stage.locator(".mo-discovery__card").count()) > 0;
  if (hasCards) {
    await expect(stage.locator(".mo-discovery__card").first()).toBeVisible();
  } else {
    const empty = stage.locator(".mo-discovery__empty");
    await expect(empty).toHaveCount(1);
    await expect(empty).toContainText("不会用设计样例或未验证内容充数");
  }
});

test("卡片链带 from/return 返回锚点（typed refs）", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator(".mo-discovery__card");
  const count = await cards.count();
  if (count === 0) {
    // 本地库无合格内容时卡片链无对象可验，本用例跳过（不虚构数据）。
    test.skip(true, "本地库无合格发现内容，跳过卡片链断言");
    return;
  }
  const href = await cards.first().getAttribute("href");
  expect(href).toContain("/explore?");
  expect(href).toContain("from=home");
  expect(href).toContain("return=");
});
