import { describe, expect, it, vi, beforeEach } from "vitest";

// STC-06 Batch-07 隔离反例：WP-G1-02 U2 选择读回核对回执 + H1 finding 证据边界，
// WP-G1-09 Claim 读取 HOLD（app_runtime 无 SELECT 权限）。不连接生产、不调用 Provider。
const m = vi.hoisted(() => ({
  getSession: vi.fn(),
  signDatabaseSessionToken: vi.fn(),
  guardRoute: vi.fn(),
  grantForStudioLlm: vi.fn(),
  getDirectorPlan: vi.fn(),
  selectDirectorPlan: vi.fn(),
}));

vi.mock("../../apps/web/lib/guard", () => ({ guardRoute: m.guardRoute }));
vi.mock("../../apps/web/lib/session", () => ({ getSession: m.getSession }));
vi.mock("../../apps/web/lib/auth", () => ({ signDatabaseSessionToken: m.signDatabaseSessionToken }));
vi.mock("../../apps/web/lib/studio/dispatch-grant", () => ({ grantForStudioLlm: m.grantForStudioLlm }));
vi.mock("../../apps/web/lib/studio-director", () => ({
  getDirectorPlan: m.getDirectorPlan,
  selectDirectorPlan: m.selectDirectorPlan,
}));

import { POST as selectPlan } from "../../apps/web/app/api/studio/director-plans/[id]/select/route";

const planId = "123e4567-e89b-42d3-a456-426614174010";
const snapshotHash = "a".repeat(64);
const post = () => new Request(`http://localhost/api/studio/director-plans/${planId}/select`, {
  method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ which: "A" }),
});
const params = Promise.resolve({ id: planId });

const persistedRow = {
  plan_id: planId, selected: "A", beats: [{ title: "章", narration: "文" }],
  research_snapshot_hash: snapshotHash, project_id: "project", delegation_id: "delegation",
  root_task_ref: "root",
};

beforeEach(() => {
  for (const fn of [m.getSession, m.signDatabaseSessionToken, m.guardRoute,
    m.grantForStudioLlm, m.getDirectorPlan, m.selectDirectorPlan]) fn.mockReset();
  m.guardRoute.mockResolvedValue(null);
  m.selectDirectorPlan.mockResolvedValue({ beats: [{ title: "章", narration: "文" }] });
  m.getDirectorPlan.mockResolvedValue({ ...persistedRow });
});

describe("STC-06 Batch-07 WP-G1-02 U2 选择读回核对回执", () => {
  it("读回一致时返回持久化的 plan_id/selected/snapshot 绑定回执", async () => {
    const res = await selectPlan(post(), { params });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.plan_id).toBe(planId);
    expect(body.selected).toBe("A");
    expect(body.research_snapshot_hash).toBe(snapshotHash);
    expect(body.project_id).toBe("project");
    expect(body.delegation_id).toBe("delegation");
    expect(body.root_task_ref).toBe("root");
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("selected 读回不一致时失败关闭，不返回 ok", async () => {
    m.getDirectorPlan.mockResolvedValue({ ...persistedRow, selected: "B" });
    const res = await selectPlan(post(), { params });
    expect(res.status).toBe(409);
    const body = await res.json();
    expect(body.ok).toBe(false);
    expect(body.reason).toBe("selection_readback_mismatch");
  });

  it("快照绑定缺失时失败关闭", async () => {
    m.getDirectorPlan.mockResolvedValue({ ...persistedRow, research_snapshot_hash: null });
    const res = await selectPlan(post(), { params });
    expect(res.status).toBe(409);
    expect((await res.json()).reason).toBe("selection_readback_mismatch");
  });

  it("beats 持久化条数不符时失败关闭", async () => {
    m.getDirectorPlan.mockResolvedValue({ ...persistedRow, beats: [] });
    const res = await selectPlan(post(), { params });
    expect(res.status).toBe(409);
    expect((await res.json()).reason).toBe("selection_readback_mismatch");
  });

  it("读回行不存在时失败关闭", async () => {
    m.getDirectorPlan.mockResolvedValue(null);
    const res = await selectPlan(post(), { params });
    expect(res.status).toBe(409);
    expect((await res.json()).reason).toBe("selection_readback_mismatch");
  });

  it("selectDirectorPlan 失败时不读回、直接返回失败", async () => {
    m.selectDirectorPlan.mockResolvedValue(null);
    const res = await selectPlan(post(), { params });
    expect(res.status).toBe(200);
    expect((await res.json()).reason).toBe("plan_not_found_or_llm");
    expect(m.getDirectorPlan).not.toHaveBeenCalled();
  });
});

describe("STC-06 Batch-07 WP-G1-02 H1 finding 证据边界契约", () => {
  it("Studio 接收 finding 并在缺项时显示 UNKNOWN（源码契约）", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const src = fs.readFileSync(path.resolve(
      process.cwd(), "apps/web/app/studio/StudioWorkbench.tsx"), "utf8");
    expect(src).toContain("finding?: H1Finding");
    expect(src).toContain("supportScope");
    expect(src).toContain("limitations");
    expect(src).toContain("不得据此升格为事实");
  });

  it("director-plans 响应携带 finding（源码契约）", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const src = fs.readFileSync(path.resolve(
      process.cwd(), "apps/web/app/api/studio/director-plans/route.ts"), "utf8");
    expect(src).toContain("facts: created.facts, finding: created.finding");
  });
});

describe("STC-06 Batch-07 WP-G1-09 Claim 读取 HOLD 核证", () => {
  it("studio-research-read 不含 claim_revisions 通用读取（源码契约）", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const src = fs.readFileSync(path.resolve(
      process.cwd(), "apps/web/lib/studio-research-read.ts"), "utf8");
    expect(src).not.toMatch(/from\s+world\.claim_revisions/);
    expect(src).not.toMatch(/from\s+world\.claim_evidence_links/);
  });
});
