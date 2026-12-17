import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { browserRequests } from "./mab-browser-request";

// STC-02 X-03：EXP 私有会话默认 Owner-only（SECURITY §12 默认拒绝基线）。
// 真实注册双账户：他人（即使未来获得 operator 角色）无具名 Grant 不得读/改我的会话。

test("STC-02 X-03 anonymous cannot read an explore session", async ({ request }) => {
  const response = await request.get("/api/explore/sessions/11111111-1111-4111-8111-111111111111");
  expect(response.status()).toBe(401);
});

test("STC-02 X-03 another registered user cannot read or rename my explore session", async ({ page, browser }) => {
  const ownerRequest = await browserRequests(page);
  const ownerEmail = `stc02-x03-owner-${randomUUID()}@example.invalid`;
  const registration = await ownerRequest.post("/api/auth/register", {
    data: { email: ownerEmail, username: "X03会话Owner", password: `Synthetic-${randomUUID()}` },
  });
  expect(registration.status()).toBe(200);

  const created = await ownerRequest.post("/api/explore/sessions", {
    data: { intent: "X03 owner-only fixture" },
  });
  expect(created.status()).toBe(200);
  const sessionId = (await created.json()).session_id as string;
  expect(sessionId).toMatch(/^[a-f0-9-]{36}$/);

  const ownRead = await ownerRequest.get(`/api/explore/sessions/${sessionId}`);
  expect(ownRead.status()).toBe(200);

  const otherContext = await browser.newContext({
    baseURL: process.env.MOHEN_E2E_BASE_URL ?? "http://127.0.0.1:3000",
  });
  try {
    const otherPage = await otherContext.newPage();
    const otherRequest = await browserRequests(otherPage);
    const foreignRegistration = await otherRequest.post("/api/auth/register", {
      data: { email: `stc02-x03-other-${randomUUID()}@example.invalid`, username: "X03他人", password: `Synthetic-${randomUUID()}` },
    });
    expect(foreignRegistration.status()).toBe(200);

    const foreignRead = await otherRequest.get(`/api/explore/sessions/${sessionId}`);
    expect(foreignRead.status()).toBe(403);

    const foreignPatchStatus = await otherPage.evaluate(async (url) => {
      const response = await fetch(url, {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: "越权改名" }),
      });
      return response.status;
    }, `/api/explore/sessions/${sessionId}`);
    expect(foreignPatchStatus).toBe(403);

    // Owner 的会话未被他人改动
    const after = await ownerRequest.get(`/api/explore/sessions/${sessionId}`);
    expect(after.status()).toBe(200);
    const json = await after.json();
    expect(String(json.session.title ?? "")).not.toContain("越权改名");
  } finally {
    await otherContext.close();
  }
});
