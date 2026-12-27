// STC-06 Batch-01 / WP-G1-04：用户 PAUSE / STOP 入口的对象级网关与私有缓存头。
import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({
  guardRoute: vi.fn(),
  getSession: vi.fn(),
  pauseResearchTask: vi.fn(),
  stopResearchTask: vi.fn(),
}));
vi.mock("../../apps/web/lib/guard", () => ({ guardRoute: m.guardRoute }));
vi.mock("../../apps/web/lib/session", () => ({ getSession: m.getSession }));
vi.mock("../../apps/web/lib/studio-research", () => ({
  pauseResearchTask: m.pauseResearchTask,
  stopResearchTask: m.stopResearchTask,
}));

import { POST as pauseRoute } from "../../apps/web/app/api/studio/research-tasks/[id]/pause/route";
import { POST as stopRoute } from "../../apps/web/app/api/studio/research-tasks/[id]/stop/route";

const TASK = "123e4567-e89b-42d3-a456-426614174001";
const params = Promise.resolve({ id: TASK });
const post = () => new Request("http://localhost/pause", { method: "POST" });

beforeEach(() => {
  for (const fn of [m.guardRoute, m.getSession, m.pauseResearchTask, m.stopResearchTask]) fn.mockReset();
  m.guardRoute.mockResolvedValue(null);
  m.getSession.mockResolvedValue({ uid: "owner", r: ["operator"] });
  m.pauseResearchTask.mockResolvedValue({ ok: true, userState: "PAUSED", replayed: false });
  m.stopResearchTask.mockResolvedValue({ ok: true, userState: "STOPPED", replayed: false });
});

describe("WP-G1-04 暂停/停止入口", () => {
  it("pause 与 stop 都以 ownerOnly 守卫调用（旧 operator 不跨 Owner）", async () => {
    await pauseRoute(post(), { params });
    await stopRoute(post(), { params });
    expect(m.guardRoute).toHaveBeenCalledWith(expect.anything(), "public.research_tasks", true);
    expect(m.guardRoute).toHaveBeenCalledTimes(2);
  });

  it("守卫拒绝时直接返回私有缓存头，不调用服务、不写任何状态", async () => {
    m.guardRoute.mockResolvedValueOnce(new Response(JSON.stringify({ ok: false, reason: "forbidden" }), { status: 403 }));
    const res = await pauseRoute(post(), { params });
    expect(res.status).toBe(403);
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    expect(m.pauseResearchTask).not.toHaveBeenCalled();
    const deniedStop = new Response(JSON.stringify({ ok: false, reason: "forbidden" }), { status: 403 });
    m.guardRoute.mockResolvedValueOnce(deniedStop);
    const resStop = await stopRoute(post(), { params });
    expect(resStop.status).toBe(403);
    expect(resStop.headers.get("cache-control")).toBe("private, no-store");
    expect(m.stopResearchTask).not.toHaveBeenCalled();
  });

  it("pause 以可信主体调用并返回 private, no-store", async () => {
    const res = await pauseRoute(post(), { params });
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    expect(await res.json()).toEqual({ ok: true, user_state: "PAUSED", replayed: false });
    expect(m.pauseResearchTask).toHaveBeenCalledWith(TASK, "owner");
  });

  it("stop 以可信主体调用并返回 private, no-store", async () => {
    const res = await stopRoute(post(), { params });
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    expect(await res.json()).toEqual({ ok: true, user_state: "STOPPED", replayed: false });
    expect(m.stopResearchTask).toHaveBeenCalledWith(TASK, "owner");
  });

  it.each([
    ["task_not_accessible", 403],
    ["task_not_hold", 409],
    ["task_stopped", 409],
    ["task_state_conflict", 409],
  ] as const)("失败原因 %s 映射为 %s", async (reason, status) => {
    m.stopResearchTask.mockResolvedValueOnce({ ok: false, reason });
    const res = await stopRoute(post(), { params });
    expect(res.status).toBe(status);
    expect(await res.json()).toEqual({ ok: false, reason });
  });

  it("未登录时不调用服务", async () => {
    m.getSession.mockResolvedValueOnce(null);
    const res = await pauseRoute(post(), { params });
    expect(res.status).toBe(401);
    expect(m.pauseResearchTask).not.toHaveBeenCalled();
  });
});
