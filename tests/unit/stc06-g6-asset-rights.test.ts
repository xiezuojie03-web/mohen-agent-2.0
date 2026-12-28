import { describe, expect, it, vi, beforeEach } from "vitest";

// STC-06 Batch-06 隔离反例：WP-G1-07 补证 Task 快照透传 + 九动作 fail-closed，
// WP-G1-05 上传 rights 声明契约。不连接生产、不改数据、不调用 Provider/费用链。
const m = vi.hoisted(() => ({
  getSession: vi.fn(),
  signDatabaseSessionToken: vi.fn(),
  studioAssetStore: vi.fn(),
  studioObjectBody: vi.fn(),
  studioAssetFailure: vi.fn(),
  saveRevision: vi.fn(),
  verifyOrigin: vi.fn(),
  recordSupplement: vi.fn(),
}));

vi.mock("../../apps/web/lib/session", () => ({ getSession: m.getSession }));
vi.mock("../../apps/web/lib/auth", () => ({ signDatabaseSessionToken: m.signDatabaseSessionToken }));
vi.mock("../../apps/web/lib/studio-assets", () => ({
  studioAssetStore: m.studioAssetStore,
  studioObjectBody: m.studioObjectBody,
  studioAssetFailure: m.studioAssetFailure,
}));
vi.mock("../../apps/web/lib/studio-supplement", () => ({
  verifyOriginTaskForSupplement: m.verifyOrigin,
  recordSupplementOnOriginTask: m.recordSupplement,
}));

import { POST as assetsPost } from "../../apps/web/app/api/studio/assets/route";
import {
  RIGHTS_ACTIONS,
  normalizeRightsSnapshot,
  decideRightsAction,
} from "../../packages/data-access/src/rights-actions.mjs";

const taskId = "123e4567-e89b-42d3-a456-426614174002";
const baseBodyProject = "123e4567-e89b-42d3-a456-426614174001";
const post = (body: unknown) => new Request("http://localhost/api/studio/assets", {
  method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
});

beforeEach(() => {
  for (const fn of [m.getSession, m.signDatabaseSessionToken, m.studioAssetStore,
    m.studioObjectBody, m.studioAssetFailure, m.saveRevision, m.verifyOrigin, m.recordSupplement]) fn.mockReset();
  m.getSession.mockResolvedValue({ uid: "owner" });
  m.signDatabaseSessionToken.mockReturnValue("server-signed");
  m.studioAssetStore.mockReturnValue({ saveRevision: m.saveRevision });
  m.studioObjectBody.mockImplementation(async (req: Request) => ({ ...(await req.json()) }));
  m.studioAssetFailure.mockImplementation((error: unknown) =>
    new Response(JSON.stringify({ ok: false, reason: error instanceof Error ? error.message : "error" }),
      { status: 400, headers: { "content-type": "application/json" } }));
  m.saveRevision.mockResolvedValue({ asset_id: "asset", revision_id: "rev", revision_no: 1 });
  m.verifyOrigin.mockResolvedValue({
    ok: true,
    task: { task_id: taskId, project_id: baseBodyProject, status: "done",
      snapshot: { schema: "mohen.studio-task-snapshot.v1", task_id: taskId, project_id: baseBodyProject, status: "done" } },
  });
  m.recordSupplement.mockResolvedValue({
    ok: true,
    supplement: { supplement_id: "sup-1" },
    evidence_snapshot: { current_digest: "d".repeat(64), checkpoint_version: 0, decision: null },
  });
});

describe("STC-06 Batch-06 WP-G1-07 补证 Task 快照透传", () => {
  const baseBody = {
    project_id: baseBodyProject,
    asset_id: "123e4567-e89b-42d3-a456-426614174003",
    asset_kind: "humanistic_insight",
    idempotency_key: "key-12345",
    payload: { schema: "mohen.studio-insight.v1", text: "观察" },
  };

  it("origin_task_id 先经服务端核验，落库快照用服务端真值而非客户端声称", async () => {
    const snapshot = { task_id: taskId, checkpoint: "interpretation", note: "补证快照" };
    const res = await assetsPost(post({ ...baseBody, origin_task_id: taskId, origin_task_snapshot: snapshot }));
    expect(res.status).toBe(200);
    expect(m.verifyOrigin).toHaveBeenCalledWith({
      originTaskId: taskId, projectId: baseBodyProject, actorUserId: "owner", clientSnapshot: snapshot,
    });
    expect(m.saveRevision).toHaveBeenCalledTimes(1);
    const input = m.saveRevision.mock.calls[0][0];
    expect(input.originTaskId).toBe(taskId);
    expect(input.originTaskSnapshot).toEqual({
      schema: "mohen.studio-task-snapshot.v1", task_id: taskId, project_id: baseBodyProject, status: "done",
    });
    expect(m.recordSupplement).toHaveBeenCalledWith(expect.objectContaining({ taskId, projectId: baseBodyProject }));
    expect(m.signDatabaseSessionToken).toHaveBeenCalledWith({ uid: "owner" });
  });

  it("来源任务核验不通过时 409 且零写入", async () => {
    m.verifyOrigin.mockResolvedValueOnce({ ok: false, reason: "origin_task_not_accessible" });
    const res = await assetsPost(post({ ...baseBody, origin_task_id: taskId, origin_task_snapshot: {} }));
    expect(res.status).toBe(409);
    expect(m.saveRevision).not.toHaveBeenCalled();
    expect(m.recordSupplement).not.toHaveBeenCalled();
  });

  it("未提供补证字段时保持 Repository 默认（null / {}），不伪造快照", async () => {
    await assetsPost(post(baseBody));
    const input = m.saveRevision.mock.calls[0][0];
    expect(input.originTaskId).toBeNull();
    expect(input.originTaskSnapshot).toEqual({});
  });

  it("拒绝非 human 的 origin_kind，不调用 Repository", async () => {
    const res = await assetsPost(post({ ...baseBody, origin_kind: "agent" }));
    expect(res.status).toBe(400);
    expect(m.saveRevision).not.toHaveBeenCalled();
  });

  it("私有草稿响应带 no-store", async () => {
    const res = await assetsPost(post(baseBody));
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("匿名请求在写入前被拒绝", async () => {
    m.getSession.mockResolvedValue(null);
    const res = await assetsPost(post(baseBody));
    expect(res.status).toBe(401);
    expect(m.saveRevision).not.toHaveBeenCalled();
  });
});

describe("STC-06 Batch-06 九动作权利 fail-closed", () => {
  it("唯一词典含九个动作且顺序固定", () => {
    expect(RIGHTS_ACTIONS).toEqual([
      "access_view", "machine_read", "retain", "download", "quote",
      "display", "adapt", "redistribute", "external_processing",
    ]);
  });

  it("缺失动作归 unknown，不允许放行", () => {
    const normalized = normalizeRightsSnapshot({ display: "allowed" });
    for (const action of RIGHTS_ACTIONS) {
      if (action === "display") expect(normalized.actions[action]).toBe("allowed");
      else expect(normalized.actions[action]).toBe("unknown");
    }
  });

  it("只有显式 allowed 放行，denied/restricted/unknown 一律拒绝", () => {
    const raw = { access_view: "allowed", machine_read: "denied", retain: "restricted" };
    expect(decideRightsAction(raw, "access_view").allowed).toBe(true);
    expect(decideRightsAction(raw, "machine_read").allowed).toBe(false);
    expect(decideRightsAction(raw, "retain").allowed).toBe(false);
    expect(decideRightsAction(raw, "download").allowed).toBe(false);
  });

  it("无法识别的动作名不得推断为许可", () => {
    const decision = decideRightsAction({ super_power: "allowed" }, "super_power");
    expect(decision.allowed).toBe(false);
    expect(decision.canonical).toBeNull();
    expect(decision.value).toBe("unknown");
    expect(decision.reason).toContain("rights_action_unrecognized");
  });

  it("快照中的未知键记为 issue，不改变任何规范动作取值", () => {
    const normalized = normalizeRightsSnapshot({ super_power: "allowed", display: "allowed" });
    expect(normalized.actions.display).toBe("allowed");
    expect(normalized.actions.machine_read).toBe("unknown");
    expect(normalized.issues.some((i: { code: string }) => i.code === "rights_action_unrecognized")).toBe(true);
  });
});

describe("STC-06 Batch-06 WP-G1-05 上传 rights 声明契约", () => {
  it("attachments POST 未声明 rights_declared 时失败关闭（源码契约）", async () => {
    // 隔离断言：读取上传 Route 源码，确认 rights_declared 必须显式为 true 才放行。
    const fs = await import("node:fs");
    const path = await import("node:path");
    const src = fs.readFileSync(path.resolve(
      process.cwd(), "apps/web/app/api/studio/attachments/route.ts"), "utf8");
    expect(src).toContain('form.get("rights_declared")!=="true"');
    expect(src).toContain('rights_status:"declared_unverified"');
    expect(src).toContain('if(!enabled())return fail("private_original_storage_unavailable",503)');
  });
});
