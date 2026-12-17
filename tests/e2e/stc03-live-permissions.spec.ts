import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { registerBrowserSession } from "./mab-browser-request";

// STC-03 Live 权限负向矩阵（PLAN §7.2 STC-03 准出条件："Live 已获准服务及权限测试分别达标"；
// SECURITY_ACCESS 合同：Owner/Project 作用域、身份权限、不得绕过）。
// 三条负向事实：①未登录不得读工作区；②跨 Owner 不得读或改他人 Project；
// ③非所有者不得发布他人作品、普通用户不得进入管理端点。
// 撤回后不可消费一条已由 STC-06 批次在真实发布指针上验证，此处不重复、不伪造。

const UUID = () => randomUUID();

test("P-01 unauthenticated callers cannot read the Studio workspace", async ({ page }) => {
  await page.goto("/");
  const response = await page.evaluate(async () => {
    const r = await fetch("/api/studio/projects", { credentials: "same-origin" });
    return { status: r.status, body: await r.text() };
  });
  expect(response.status).toBe(401);
  expect(response.body).toContain("login_required");
});

test("P-02 another owner cannot read or rename someone else's project", async ({ page, browser }) => {
  const owner = await registerBrowserSession(page, "stc03-perm-owner");
  const projectId = UUID();
  const created = await owner.post("/api/studio/projects", {
    data: { project_id: projectId, title: `权限负向项目-${projectId.slice(0, 8)}` },
  });
  expect(created.status()).toBe(200);

  // 第二个真实会话：必须用独立 BrowserContext，否则两个身份共用同一 Cookie，
  // 会把「同身份读自己」误判成「跨 Owner 读取」。
  const otherContext = await browser.newContext();
  const otherPage = await otherContext.newPage();
  const other = await registerBrowserSession(otherPage, "stc03-perm-other");

  // 他人列表里不得出现该项目。
  const list = await other.get("/api/studio/projects");
  expect(list.status()).toBe(200);
  const listBody = await list.json() as { projects?: Array<{ project_id: string }> };
  expect(Array.isArray(listBody.projects)).toBe(true);
  expect(listBody.projects!.some(p => p.project_id === projectId)).toBe(false);

  // 他人改名必须失败，且不得返回 2xx。
  const rename = await other.post("/api/studio/projects", {
    data: { project_id: projectId, title: "越权改名" },
  });
  // POST 为幂等创建路径：同 id 由他人提交必然不是 200（身份由数据库会话判定，不取 JSON）。
  expect(rename.status()).not.toBe(200);

  const patch = await otherPage.evaluate(async (id: string) => {
    const r = await fetch("/api/studio/projects", {
      method: "PATCH",
      credentials: "same-origin",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ project_id: id, title: "越权改名" }),
    });
    return r.status;
  }, projectId);
  expect([403, 404]).toContain(patch);

  // 原 Owner 读取仍然成功，证明数据未被越权改动。
  const ownerList = await owner.get("/api/studio/projects");
  const ownerBody = await ownerList.json() as { projects?: Array<{ project_id: string; title: string }> };
  const mine = ownerBody.projects!.find(p => p.project_id === projectId);
  expect(mine).toBeTruthy();
  expect(mine!.title).not.toBe("越权改名");

  await otherContext.close();
});

test("P-03 non-owners cannot publish others' work and normal users cannot enter admin endpoints", async ({ page }) => {
  const user = await registerBrowserSession(page, "stc03-perm-user");

  // 未授权发布：对不存在的/非本人作品发布必须失败。
  const publish = await user.post(`/api/works/${UUID()}/publish`, { data: {} });
  expect(publish.status()).not.toBe(200);

  // 普通用户进入管理端点必须被拒。
  const adminSession = await user.get("/api/admin/session");
  expect(adminSession.status()).not.toBe(200);

  const adminPublications = await user.get("/api/admin/publications");
  expect(adminPublications.status()).not.toBe(200);

  await page.goto("/admin");
  // 未获授权的普通身份不得看到管理台主体。
  await expect(page.getByRole("heading", { name: /管理台|管理控制台/ })).toHaveCount(0);
});
