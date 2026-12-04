import { beforeEach, describe, expect, it, vi } from "vitest";

// STC-02 X-03：EXP 私有会话默认 Owner-only。
// Operator 无具名 Grant 时不得跨 Owner 访问（默认拒绝基线，SECURITY §12）。
// 本测试用 mock 会话/归属，验证路由与守卫的默认拒绝行为。

const db = vi.hoisted(() => ({ queryRows: vi.fn(), queryValue: vi.fn(), run: vi.fn() }));
vi.mock("../../packages/data-access/src/index.mjs", () => db);

const sessionMock = vi.hoisted(() => ({ getSession: vi.fn(), isOperatorSession: vi.fn() }));
vi.mock("../../apps/web/lib/session", () => sessionMock);

const ownershipMock = vi.hoisted(() => ({ isOwnedBy: vi.fn(), canAccess: vi.fn(), getOwner: vi.fn() }));
vi.mock("../../apps/web/lib/ownership", () => ownershipMock);

import { GET, PATCH } from "../../apps/web/app/api/explore/sessions/[id]/route";
import { guardRoute } from "../../apps/web/lib/guard";

const OWNER = "owner-a";
const OTHER = "other-b";

function requestWith(body?: unknown) {
  return new Request("http://test.invalid/api/explore/sessions/s1", {
    method: body === undefined ? "GET" : "PATCH",
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: body === undefined ? {} : { "content-type": "application/json" },
  });
}

beforeEach(() => {
  db.queryRows.mockReset();
  db.queryValue.mockReset();
  db.run.mockReset();
  sessionMock.getSession.mockReset();
  sessionMock.isOperatorSession.mockReset();
  ownershipMock.isOwnedBy.mockReset();
  ownershipMock.canAccess.mockReset();
  ownershipMock.getOwner.mockReset();
});

describe("stc02 X-03 explore session routes are owner-only", () => {
  it("X-03 GET refuses another user even when they are an operator", async () => {
    sessionMock.getSession.mockResolvedValue({ uid: OTHER, r: ["operator"] });
    sessionMock.isOperatorSession.mockReturnValue(true);
    ownershipMock.isOwnedBy.mockResolvedValue(false);
    const response = await GET(requestWith(), { params: Promise.resolve({ id: "s1" }) });
    expect(response.status).toBe(403);
    expect(ownershipMock.canAccess).not.toHaveBeenCalled();
    expect(db.queryRows).not.toHaveBeenCalled();
  });

  it("X-03 GET allows the owner", async () => {
    sessionMock.getSession.mockResolvedValue({ uid: OWNER, r: [] });
    ownershipMock.isOwnedBy.mockResolvedValue(true);
    db.queryRows.mockResolvedValue([{ session_id: "s1", intent: "q", title: null, archived: false }]);
    const response = await GET(requestWith(), { params: Promise.resolve({ id: "s1" }) });
    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json.ok).toBe(true);
    expect(json.session.session_id).toBe("s1");
  });

  it("X-03 PATCH refuses an operator without a named grant", async () => {
    sessionMock.getSession.mockResolvedValue({ uid: OTHER, r: ["operator"] });
    sessionMock.isOperatorSession.mockReturnValue(true);
    ownershipMock.isOwnedBy.mockResolvedValue(false);
    const response = await PATCH(requestWith({ title: "改名" }), { params: Promise.resolve({ id: "s1" }) });
    expect(response.status).toBe(403);
    expect(db.run).not.toHaveBeenCalled();
  });

  it("X-03 PATCH allows the owner to rename", async () => {
    sessionMock.getSession.mockResolvedValue({ uid: OWNER, r: [] });
    ownershipMock.isOwnedBy.mockResolvedValue(true);
    db.queryValue.mockResolvedValue("s1");
    db.run.mockResolvedValue(undefined);
    const response = await PATCH(requestWith({ title: "新标题" }), { params: Promise.resolve({ id: "s1" }) });
    expect(response.status).toBe(200);
    const update = db.run.mock.calls.find((call) => String(call[0]).includes("set title"));
    expect(update).toBeTruthy();
    expect(update[1].title).toBe("新标题");
  });

  it("X-03 anonymous access is 401 before any ownership check", async () => {
    sessionMock.getSession.mockResolvedValue(null);
    const response = await GET(requestWith(), { params: Promise.resolve({ id: "s1" }) });
    expect(response.status).toBe(401);
    expect(ownershipMock.isOwnedBy).not.toHaveBeenCalled();
  });
});

describe("stc02 X-03 guardRoute ownerOnly keeps operator bypass off for explore sessions", () => {
  it("X-03 ownerOnly guard denies operator without grant", async () => {
    sessionMock.getSession.mockResolvedValue({ uid: OTHER, r: ["operator"] });
    sessionMock.isOperatorSession.mockReturnValue(true);
    ownershipMock.isOwnedBy.mockResolvedValue(false);
    const denied = await guardRoute(Promise.resolve({ id: "s1" }), "public.explore_sessions", true);
    expect(denied?.status).toBe(403);
    expect(ownershipMock.canAccess).not.toHaveBeenCalled();
  });

  it("X-03 ownerOnly guard allows the owner", async () => {
    sessionMock.getSession.mockResolvedValue({ uid: OWNER, r: [] });
    ownershipMock.isOwnedBy.mockResolvedValue(true);
    const denied = await guardRoute(Promise.resolve({ id: "s1" }), "public.explore_sessions", true);
    expect(denied).toBeNull();
  });

  it("X-03 non-ownerOnly guard keeps the legacy operator bypass for other tables", async () => {
    sessionMock.getSession.mockResolvedValue({ uid: OTHER, r: ["operator"] });
    sessionMock.isOperatorSession.mockReturnValue(true);
    ownershipMock.canAccess.mockResolvedValue(true);
    const denied = await guardRoute(Promise.resolve({ id: "w1" }), "publication.works");
    expect(denied).toBeNull();
    expect(ownershipMock.isOwnedBy).not.toHaveBeenCalled();
  });
});
