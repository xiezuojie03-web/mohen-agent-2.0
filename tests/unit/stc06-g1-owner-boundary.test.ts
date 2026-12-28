import { beforeEach, describe, expect, it, vi } from "vitest";

// STC-06 Batch-01 隔离反例：WP-G1-01 / WP-G1-04 五条入口从旧 roles[] 的
// Operator 跨 Owner 旁路收紧为最小 Owner 路径。不查询生产、不改全局 helper。
const m = vi.hoisted(() => ({
  getSession: vi.fn(),
  isOperatorSession: vi.fn(),
  canAccess: vi.fn(),
  isOwnedBy: vi.fn(),
  guardRoute: vi.fn(),
  getTaskEvents: vi.fn(),
  getTaskStatus: vi.fn(),
  getTaskReceipts: vi.fn(),
  resumeResearchTask: vi.fn(),
  reorderBeats: vi.fn(),
  submitWork: vi.fn(),
  signDatabaseSessionToken: vi.fn(),
  verifyStudioWorkActor: vi.fn(),
}));
vi.mock("../../apps/web/lib/session", () => ({
  getSession: m.getSession, isOperatorSession: m.isOperatorSession, hasRole: vi.fn(),
}));
vi.mock("../../apps/web/lib/ownership", () => ({
  canAccess: m.canAccess, isOwnedBy: m.isOwnedBy, getOwner: vi.fn(), isOwnedByTable: vi.fn(),
}));
vi.mock("../../apps/web/lib/guard", () => ({ guardRoute: m.guardRoute }));
vi.mock("../../apps/web/lib/auth", () => ({ signDatabaseSessionToken: m.signDatabaseSessionToken }));
vi.mock("../../apps/web/lib/studio-research", () => ({
  getTaskEvents: m.getTaskEvents, getTaskStatus: m.getTaskStatus, getTaskReceipts: m.getTaskReceipts,
  resumeResearchTask: m.resumeResearchTask,
}));
vi.mock("../../apps/web/lib/studio-director", () => ({ reorderBeats: m.reorderBeats }));
vi.mock("../../apps/web/lib/publication", () => ({ submitOwnedWork: m.submitWork, submitWork: m.submitWork }));
vi.mock("../../apps/web/lib/studio-object-authorization", () => ({
  verifyStudioWorkActor: m.verifyStudioWorkActor,
  canonicalActorId: (v: unknown) => typeof v === "string" ? v.toLowerCase() : null,
}));

import { POST as beatOrder } from "../../apps/web/app/api/studio/works/[id]/beat-order/route";
import { POST as submissions } from "../../apps/web/app/api/studio/works/[id]/submissions/route";
import { GET as status } from "../../apps/web/app/api/studio/research-tasks/[id]/status/route";
import { GET as events } from "../../apps/web/app/api/studio/research-tasks/[id]/events/route";
import { POST as resume } from "../../apps/web/app/api/studio/research-tasks/[id]/resume/route";

const id = "123e4567-e89b-42d3-a456-426614174001";
const revisionId = "123e4567-e89b-42d3-a456-426614174002";
const idempotencyKey = "123e4567-e89b-42d3-a456-426614174003";
const params = Promise.resolve({ id });
const post = (body: unknown) => new Request("http://localhost/route", {
  method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
});
const get = () => new Request("http://localhost/route");

const realGuard = (await vi.importActual<typeof import("../../apps/web/lib/guard")>(
  "../../apps/web/lib/guard"
)).guardRoute;

beforeEach(() => {
  for (const fn of [m.getSession, m.isOperatorSession, m.canAccess, m.isOwnedBy, m.guardRoute,
    m.getTaskEvents, m.getTaskStatus, m.getTaskReceipts, m.resumeResearchTask, m.reorderBeats, m.submitWork,
    m.signDatabaseSessionToken, m.verifyStudioWorkActor]) fn.mockReset();
  m.getSession.mockResolvedValue({ uid: "owner", r: ["operator"] });
  m.isOperatorSession.mockReturnValue(true);
  m.guardRoute.mockResolvedValue(null);
  m.canAccess.mockResolvedValue(true);
  m.isOwnedBy.mockResolvedValue(true);
  m.signDatabaseSessionToken.mockReturnValue("server-signed");
  m.getTaskEvents.mockResolvedValue([]);
  m.getTaskStatus.mockResolvedValue({ status: "hold" });
  m.getTaskReceipts.mockResolvedValue([]);
  m.resumeResearchTask.mockResolvedValue({ status: "done" });
  m.reorderBeats.mockResolvedValue({ revisionId: "r", revisionNo: 2, conflict: false });
  m.submitWork.mockResolvedValue({ ok: true, work_id: id, revision_id: "r", status: "submitted" });
  m.verifyStudioWorkActor.mockResolvedValue({ ok: true, workId: id, ownerUserId: "owner", projectId: "p" });
  m.getTaskEvents.mockResolvedValue([]);
});

describe("STC-06 Batch-01 最小 Owner 边界", () => {
  it("ownerOnly 守卫拒绝异主 Operator 且不调用 canAccess 旁路", async () => {
    m.getSession.mockResolvedValue({ uid: "foreign-operator", r: ["operator"] });
    m.isOwnedBy.mockResolvedValue(false);
    const res = await realGuard(Promise.resolve({ id }), "publication.works", true);
    expect(res?.status).toBe(403);
    expect(m.isOwnedBy).toHaveBeenCalledWith("publication.works", id, "foreign-operator");
    expect(m.canAccess).not.toHaveBeenCalled();
    expect(m.isOperatorSession).not.toHaveBeenCalled();
  });

  it("匿名请求在归属查询前被拒绝", async () => {
    m.getSession.mockResolvedValue(null);
    const res = await realGuard(Promise.resolve({ id }), "publication.works", true);
    expect(res?.status).toBe(401);
    expect(m.isOwnedBy).not.toHaveBeenCalled();
    expect(m.canAccess).not.toHaveBeenCalled();
  });

  it.each([
    ["beat-order", () => beatOrder(post({ expected_revision_no: 1, order: [0] }), { params }), "publication.works"],
    ["submissions", () => submissions(post({ revision_id: "r" }), { params }), "publication.works"],
    ["events", () => events(get() as never, { params }), "public.research_tasks"],
    ["resume", () => resume(post({}), { params }), "public.research_tasks"],
  ])("%s 入口以 ownerOnly=true 调用守卫（%s）", async (_name, invoke, table) => {
    await (invoke as () => Promise<unknown>)();
    expect(m.guardRoute).toHaveBeenCalledWith(expect.anything(), table, true);
  });

  it("status 以 isOperator=false 校验对象 Owner，异主 Operator 得 403", async () => {
    m.canAccess.mockResolvedValue(false);
    const res = await status(get() as never, { params });
    expect(res.status).toBe(403);
    expect(m.canAccess).toHaveBeenCalledWith("public.research_tasks", id, "owner", false);
    expect(m.getTaskStatus).not.toHaveBeenCalled();
  });

  it("status Owner 正向返回私有 private, no-store 响应", async () => {
    const res = await status(get() as never, { params });
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    expect(m.getTaskStatus).toHaveBeenCalledWith(id, "server-signed", "owner");
    expect(m.getTaskReceipts).toHaveBeenCalledWith(id, "owner");
  });

  it("events 正向响应带 private, no-store", async () => {
    const res = await events(get() as never, { params });
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("private, no-store");
  });

  it("events 读取带可信主体范围，不跨 Owner 返回 payload", async () => {
    await events(get() as never, { params });
    expect(m.getTaskStatus).toHaveBeenCalledWith(id, "server-signed", "owner");
    expect(m.getTaskEvents).toHaveBeenCalledWith(id, "owner");
  });

  it("events 在任务范围不可读（项目停用/异主）时返回 403，不读取事件 payload", async () => {
    m.getTaskStatus.mockResolvedValueOnce(null);
    const res = await events(get() as never, { params });
    expect(res.status).toBe(403);
    expect((await res.json()).reason).toBe("forbidden");
    expect(m.getTaskEvents).not.toHaveBeenCalled();
  });

  it("events 守卫拒绝（异主 403）响应同样带 private, no-store，不泄露私有事件", async () => {
    m.guardRoute.mockResolvedValueOnce(new Response(JSON.stringify({ ok: false, reason: "forbidden" }), {
      status: 403, headers: { "content-type": "application/json" },
    }));
    const res = await events(get() as never, { params });
    expect(res.status).toBe(403);
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    expect(m.getTaskStatus).not.toHaveBeenCalled();
    expect(m.getTaskEvents).not.toHaveBeenCalled();
  });

  it("resume 守卫拒绝（异主 403）响应同样带 private, no-store，且不触发恢复", async () => {
    m.guardRoute.mockResolvedValueOnce(new Response(JSON.stringify({ ok: false, reason: "forbidden" }), {
      status: 403, headers: { "content-type": "application/json" },
    }));
    const res = await resume(post({}), { params });
    expect(res.status).toBe(403);
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    expect(m.resumeResearchTask).not.toHaveBeenCalled();
  });

  it("beat-order 以可信主体调用 reorderBeats；forbidden 映射 403 且不报告修订", async () => {
    m.reorderBeats.mockResolvedValue({ revisionId: "", revisionNo: 0, conflict: false, forbidden: true });
    const res = await beatOrder(post({ expected_revision_no: 1, order: [0] }), { params });
    expect(m.reorderBeats).toHaveBeenCalledWith(id, 1, [0], "owner");
    expect(res.status).toBe(403);
  });

  it("submissions 以可信主体调用对象绑定；异主/Operator 绑定失败映射 403 且不进入提交", async () => {
    m.verifyStudioWorkActor.mockResolvedValueOnce({ ok: false, reason: "forbidden" });
    const res = await submissions(post({
      revision_id: revisionId, preflight_digest: "a".repeat(64),
      idempotency_key: idempotencyKey, confirmed: true,
    }), { params });
    expect(m.verifyStudioWorkActor).toHaveBeenCalledWith(id, "owner", revisionId);
    expect(res.status).toBe(403);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(m.submitWork).not.toHaveBeenCalled();
    expect(m.canAccess).not.toHaveBeenCalled();
  });

  it("submissions 缺少预检摘要/显式确认在读取前拒绝", async () => {
    const missing = await submissions(post({ revision_id: revisionId }), { params });
    expect(missing.status).toBe(400);
    expect(await missing.json()).toEqual({ ok: false, reason: "preflight_digest_required" });
    const unconfirmed = await submissions(post({
      revision_id: revisionId, preflight_digest: "a".repeat(64), idempotency_key: idempotencyKey,
    }), { params });
    expect(unconfirmed.status).toBe(400);
    expect(await unconfirmed.json()).toEqual({ ok: false, reason: "explicit_confirmation_required" });
    expect(m.verifyStudioWorkActor).not.toHaveBeenCalled();
    expect(m.submitWork).not.toHaveBeenCalled();
  });

  it("resume 路由按可信主体范围读取任务并传给恢复服务", async () => {
    m.resumeResearchTask.mockResolvedValue({ status: "done" });
    const res = await resume(post({}), { params });
    expect(res.status).toBe(200);
    expect(m.getTaskStatus).toHaveBeenCalledWith(id, "server-signed", "owner");
    expect(m.resumeResearchTask).toHaveBeenCalledWith(id, undefined, "server-signed", undefined, "owner");
  });
});
