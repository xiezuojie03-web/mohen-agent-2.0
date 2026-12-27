// STC-06 Batch-04 A18 增量：API-021 / API-064 合同闭合 + G07-FINAL-05/06 通知迟到响应与 401 私有状态清理。
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const m = vi.hoisted(() => ({
  getSession: vi.fn(),
  createConversation: vi.fn(),
  getHelpArticle: vi.fn(),
}));
vi.mock("../../apps/web/lib/session", () => ({ getSession: m.getSession }));
vi.mock("../../apps/web/lib/fine-capabilities", () => ({
  createConversation: m.createConversation,
  getHelpArticle: m.getHelpArticle,
}));

import { POST as createConversationRoute } from "../../apps/web/app/api/studio/conversations/route";
import { GET as helpArticleRoute } from "../../apps/web/app/api/help/articles/[id]/route";
import {
  clearedNotificationState,
  shouldApplyNotificationMutation,
} from "../../apps/web/lib/notification-pagination";

const uid = "123e4567-e89b-42d3-a456-426614174001";
const postConv = (body: unknown) =>
  createConversationRoute(new Request("http://localhost/api/studio/conversations", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  }));
const getArticle = (id: string) =>
  helpArticleRoute(new Request("http://localhost/api/help/articles/" + id), { params: Promise.resolve({ id }) });

beforeEach(() => {
  for (const fn of Object.values(m)) fn.mockReset();
  m.getSession.mockResolvedValue({ uid });
  m.createConversation.mockResolvedValue("conv-1");
  m.getHelpArticle.mockResolvedValue(null);
});

describe("API-064 POST /api/studio/conversations", () => {
  it("未登录返回 401，不落库", async () => {
    m.getSession.mockResolvedValueOnce(null);
    const res = await postConv({ title: "t" });
    expect(res.status).toBe(401);
    expect(m.createConversation).not.toHaveBeenCalled();
  });

  it("合法请求返回 201，Owner 只取可信会话主体并忽略请求体 owner", async () => {
    const res = await postConv({
      title: "新对话",
      messages: [{ role: "user", content: "你好" }],
      owner: "attacker",
      owner_user_id: "attacker",
    });
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ ok: true, conversation_id: "conv-1" });
    expect(m.createConversation).toHaveBeenCalledWith("新对话", [{ role: "user", content: "你好" }], uid);
  });

  it("空标题/缺省消息保持原兼容", async () => {
    const res = await postConv({});
    expect(res.status).toBe(201);
    expect(m.createConversation).toHaveBeenCalledWith("", [], uid);
    const nulls = await postConv({ title: null, messages: null });
    expect(nulls.status).toBe(201);
  });

  it("标题超 120 明确 400（不静默截断），120 边界通过", async () => {
    const over = await postConv({ title: "x".repeat(121) });
    expect(over.status).toBe(400);
    expect((await over.json()).reason).toBe("invalid_title");
    expect(m.createConversation).not.toHaveBeenCalled();
    expect((await postConv({ title: "x".repeat(120) })).status).toBe(201);
  });

  it("消息超过 200 条 400", async () => {
    const res = await postConv({ messages: Array.from({ length: 201 }, () => ({ role: "user", content: "a" })) });
    expect(res.status).toBe(400);
    expect((await res.json()).reason).toBe("invalid_messages");
    expect(m.createConversation).not.toHaveBeenCalled();
    const ok = await postConv({ messages: Array.from({ length: 200 }, () => ({ role: "user", content: "a" })) });
    expect(ok.status).toBe(201);
  });

  it("非法角色、超长内容与非法消息项一律拒绝而不是静默过滤", async () => {
    const bads: unknown[] = [
      { role: "system", content: "a" },
      { role: "user", content: "x".repeat(10001) },
      { role: "user", content: 1 },
      "nope",
      null,
    ];
    for (const bad of bads) {
      const res = await postConv({ messages: [bad] });
      expect(res.status).toBe(400);
      expect((await res.json()).reason).toBe("invalid_messages");
    }
    expect(m.createConversation).not.toHaveBeenCalled();
    expect((await postConv({ messages: [{ role: "assistant", content: "x".repeat(10000) }] })).status).toBe(201);
  });

  it("非数组消息与非法 JSON 返回 400", async () => {
    expect((await postConv({ messages: "hello" })).status).toBe(400);
    expect((await postConv("not-json")).status).toBe(400);
    expect(m.createConversation).not.toHaveBeenCalled();
  });

  it("数据库写失败不得返回成功", async () => {
    m.createConversation.mockRejectedValueOnce(new Error("db down"));
    const res = await postConv({ title: "t" });
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false, reason: "conversation_write_failed" });
  });
});

describe("API-021 GET /api/help/articles/:id", () => {
  it("无文章返回 404（不以 200/available:false 或 500 充当空态）", async () => {
    const res = await getArticle("no-such-article");
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ ok: false, article_id: "no-such-article", available: false, reason: "article_not_found" });
  });

  it("超长 ID 400 且不查询文章库，200 字符边界仍可查询", async () => {
    const res = await getArticle("a".repeat(201));
    expect(res.status).toBe(400);
    expect((await res.json()).reason).toBe("invalid_article_id");
    expect(m.getHelpArticle).not.toHaveBeenCalled();
    expect((await getArticle("a".repeat(200))).status).toBe(404);
  });

  it("命中文章返回 200 与真实标题正文", async () => {
    m.getHelpArticle.mockResolvedValueOnce({ article_id: "art-1", title: "帮助", content: "正文" });
    const res = await getArticle("art-1");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, article_id: "art-1", available: true, title: "帮助", content: "正文" });
  });
});

describe("G07-FINAL-05/06 通知迟到响应与 401 私有状态清理", () => {
  it("只有发起请求的同一账户才可把 PATCH 结果写回本地状态", () => {
    expect(shouldApplyNotificationMutation("acct-a", "acct-a")).toBe(true);
    expect(shouldApplyNotificationMutation("acct-a", "acct-b")).toBe(false);
    expect(shouldApplyNotificationMutation("acct-a", null)).toBe(false);
    expect(shouldApplyNotificationMutation(null, null)).toBe(false);
  });

  it("401 清理同时清空列表、未读数、游标、失败游标与续页错误", () => {
    expect(clearedNotificationState()).toEqual({
      notifications: [], unreadCount: 0, cursor: null, pageError: false, failedCursor: null,
    });
  });

  it("GlobalNav 的已读 PATCH 与续页/重试 401 使用上述规则", () => {
    const src = readFileSync(resolve(process.cwd(), "apps/web/app/components/GlobalNav.tsx"), "utf8");
    expect(src).toContain("shouldApplyNotificationMutation");
    expect(src).toContain("clearPrivateNotificationState");
    expect(src).toContain("clearedNotificationState");
    // 续页/重试 401 分支不得只改状态而保留私有列表
    expect(src).not.toContain("setNotificationStatus(\"auth_required\");\n        setNotificationPageError(false);");
  });
});
