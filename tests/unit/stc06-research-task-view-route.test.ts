import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({
  getSession: vi.fn(),
  canAccess: vi.fn(),
  getTaskStatus: vi.fn(),
  getTaskReceipts: vi.fn(),
  signDatabaseSessionToken: vi.fn(),
}));
vi.mock("../../apps/web/lib/session", () => ({ getSession: m.getSession }));
vi.mock("../../apps/web/lib/ownership", () => ({ canAccess: m.canAccess }));
vi.mock("../../apps/web/lib/auth", () => ({ signDatabaseSessionToken: m.signDatabaseSessionToken }));
vi.mock("../../apps/web/lib/studio-research", () => ({
  getTaskStatus: m.getTaskStatus,
  getTaskReceipts: m.getTaskReceipts,
}));

import { GET as status } from "../../apps/web/app/api/studio/research-tasks/[id]/status/route";

const TASK = "123e4567-e89b-42d3-a456-426614174001";
const RECEIPT = "123e4567-e89b-42d3-a456-426614174002";
const params = Promise.resolve({ id: TASK });
const req = () => new Request("http://localhost/api/studio/research-tasks/" + TASK + "/status");

describe("STC-06 research task status route: receipts + server next actions", () => {
  beforeEach(() => {
    for (const fn of [m.getSession, m.canAccess, m.getTaskStatus, m.getTaskReceipts, m.signDatabaseSessionToken]) fn.mockReset();
    m.getSession.mockResolvedValue({ uid: "owner", r: ["operator"] });
    m.canAccess.mockResolvedValue(true);
    m.signDatabaseSessionToken.mockReturnValue("server-signed");
    m.getTaskReceipts.mockResolvedValue([]);
  });

  it("returns private, no-store with settled receipt and server-derived allowed actions", async () => {
    m.getTaskStatus.mockResolvedValue({
      task_id: TASK,
      status: "done",
      checkpoint: {
        decision: { verdict: "answered", materials: [{ id: "m1", snippet: "证据" }] },
        materialRead: { state: "CURRENT" },
      },
    });
    m.getTaskReceipts.mockResolvedValue([{ receipt_id: RECEIPT, kind: "checkpoint", stage: "D04", status: "settled" }]);
    const res = await status(req() as never, { params });
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.task.task_id).toBe(TASK);
    expect(body.receipts).toEqual([{ receipt_id: RECEIPT, kind: "checkpoint", stage: "D04", status: "settled" }]);
    expect(body.next_allowed_actions).toEqual(["open_result", "return_anchor"]);
    expect(m.getTaskStatus).toHaveBeenCalledWith(TASK, "server-signed", "owner");
    expect(m.getTaskReceipts).toHaveBeenCalledWith(TASK, "owner");
  });

  it("hold task exposes only return_anchor and never resume/retry automatically", async () => {
    m.getTaskStatus.mockResolvedValue({
      task_id: TASK,
      status: "hold",
      checkpoint: { holdReason: "research_prerequisites", missingRequirements: ["REAL_PROVIDER_UNAVAILABLE"] },
    });
    const res = await status(req() as never, { params });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.next_allowed_actions).toEqual(["return_anchor"]);
    expect(body.next_allowed_actions).not.toContain("resume");
    expect(body.next_allowed_actions).not.toContain("retry");
  });

  it("does not query receipts or return private data when not the task owner", async () => {
    m.canAccess.mockResolvedValue(false);
    const res = await status(req() as never, { params });
    expect(res.status).toBe(403);
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    expect(m.getTaskStatus).not.toHaveBeenCalled();
    expect(m.getTaskReceipts).not.toHaveBeenCalled();
  });

  it.each([
    ["PAUSED", "PAUSED"],
    ["STOPPED", "STOPPED"],
  ])("exposes server-side user_state %s separately from system HOLD", async (userState, expected) => {
    m.getTaskStatus.mockResolvedValue({
      task_id: TASK,
      status: "hold",
      checkpoint: { holdReason: "research_prerequisites", userState, userStateAt: "t", userStateBy: "owner" },
    });
    const res = await status(req() as never, { params });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.user_state).toBe(expected);
    expect(body.next_allowed_actions).toEqual(["return_anchor"]);
  });

  it("returns null user_state for a plain system HOLD", async () => {
    m.getTaskStatus.mockResolvedValue({
      task_id: TASK,
      status: "hold",
      checkpoint: { holdReason: "research_prerequisites" },
    });
    const body = await (await status(req() as never, { params })).json();
    expect(body.user_state).toBeNull();
  });
});
