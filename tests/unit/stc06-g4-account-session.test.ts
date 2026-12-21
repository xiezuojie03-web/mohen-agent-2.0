import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({ getSessionUser: vi.fn(), revocableSessionsEnabled: vi.fn(), revokeSessionToken: vi.fn() }));
const db = vi.hoisted(() => ({ queryRows: vi.fn() }));
vi.mock("../../apps/web/lib/auth", () => ({
  OPERATOR_COOKIE: "mohen_role",
  getSessionUser: auth.getSessionUser,
  findUserById: vi.fn(async (id: string) => db.users[id] ?? null),
  revocableSessionsEnabled: auth.revocableSessionsEnabled,
  revokeSessionToken: auth.revokeSessionToken,
  sessionCookieOptions: () => ({ httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 }),
}));
db.users = {} as Record<string, unknown>;

import { GET as sessionMe } from "../../apps/web/app/api/session/me/route";
import { GET as authMe } from "../../apps/web/app/api/auth/me/route";
import { POST as logout } from "../../apps/web/app/api/auth/logout/route";
import { NextRequest } from "next/server";

const uid = "9ab37577-1789-4e5a-9d5a-9e629cffdbf7";
const active = { user_id: uid, email: "u@example.invalid", username: "u", roles: ["member"], status: "active" };
const req = () => new NextRequest("https://localhost/api/session/me");

beforeEach(() => {
  vi.clearAllMocks();
  db.users = { [uid]: active };
  auth.getSessionUser.mockResolvedValue({ uid, r: ["member"] });
  auth.revocableSessionsEnabled.mockReturnValue(false);
  auth.revokeSessionToken.mockResolvedValue(undefined);
});

describe("STC-06 Batch-04 GL-010 account_status 投影", () => {
  it.each([sessionMe, authMe])("有效数据库账户返回 account_status 且来源 users.status", async (handler) => {
    const res = await handler(req() as never);
    const body = await res.json();
    expect(body.authenticated).toBe(true);
    expect(body.user.account_status).toBe("active");
  });
  it("env-admin 虚拟身份不伪造数据库 account_status", async () => {
    auth.getSessionUser.mockResolvedValue({ uid: "env-admin", r: ["operator"] });
    const res = await sessionMe(req() as never);
    const body = await res.json();
    expect(body.authenticated).toBe(true);
    expect(body.user.account_status).toBeUndefined();
  });
  it("inactive 账户不返回私有账户状态", async () => {
    auth.getSessionUser.mockResolvedValue(null);
    const res = await sessionMe(req() as never);
    const body = await res.json();
    expect(body.authenticated).toBe(false);
    expect(body.user).toBeNull();
  });
});

describe("STC-06 Batch-04 GL-012 登出撤销状态如实表达", () => {
  it("flag 关闭时 server_revoked=false，只清当前 cookie", async () => {
    const res = await logout(new NextRequest("https://localhost/api/auth/logout", { method: "POST" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, server_revoked: false });
    expect(auth.revokeSessionToken).not.toHaveBeenCalled();
  });
  it("flag 开启且撤销成功时 server_revoked=true", async () => {
    auth.revocableSessionsEnabled.mockReturnValue(true);
    const res = await logout(new NextRequest("https://localhost/api/auth/logout", { method: "POST" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, server_revoked: true });
    expect(auth.revokeSessionToken).toHaveBeenCalledTimes(1);
  });
  it("撤销失败返回 503 且不报告成功", async () => {
    auth.revocableSessionsEnabled.mockReturnValue(true);
    auth.revokeSessionToken.mockRejectedValue(new Error("db down"));
    const res = await logout(new NextRequest("https://localhost/api/auth/logout", { method: "POST" }));
    expect(res.status).toBe(503);
    expect(await res.json()).toMatchObject({ ok: false, reason: "session_revocation_unavailable" });
  });
});
