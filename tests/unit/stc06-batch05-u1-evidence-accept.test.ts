// STC-06 Batch-05 / 02-01：U1 证据接受决定服务端持久化与回读。
import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ queryRows: vi.fn(), run: vi.fn() }));
const ledger = vi.hoisted(() => ({ writeReceipt: vi.fn(async () => {}) }));
const auth = vi.hoisted(() => ({ guardRoute: vi.fn(), getSession: vi.fn() }));
vi.mock("../../packages/data-access/src/index.mjs", () => db);
vi.mock("../../apps/web/lib/studio/tool-ledger", () => ledger);
vi.mock("../../apps/web/lib/guard", () => ({ guardRoute: auth.guardRoute }));
vi.mock("../../apps/web/lib/session", () => ({ getSession: auth.getSession }));

import {
  computeEvidenceSnapshotDigest,
  readEvidenceAcceptProjection,
  recordEvidenceAcceptDecision,
} from "../../apps/web/lib/studio-evidence-accept";
import { POST } from "../../apps/web/app/api/studio/research-tasks/[id]/evidence-accept/route";

const TASK = "9ab37577-1789-4e5a-9d5a-9e629cffdbf7";
const ACTOR = "11111111-1111-4111-8111-111111111111";
const PROJECT = "33333333-3333-4333-8333-333333333333";
const KEY = "44444444-4444-4444-8444-444444444444";

const checkpoint = {
  studio: { project_id: PROJECT, root_task_id: TASK },
  decision: { verdict: "cannot_answer", mohenLine: "证据边界说明", materials: [{ id: "m1" }], gaps: ["g1"] },
  materialRead: { state: "CURRENT" },
  gapProjection: { gaps: [{ id: "g1" }] },
};

function row(cp: Record<string, unknown> = checkpoint) {
  return [{ status: "done", checkpoint: cp }];
}

let currentCheckpoint: Record<string, unknown>;

beforeEach(() => {
  vi.resetAllMocks();
  ledger.writeReceipt.mockResolvedValue(undefined);
  db.run.mockResolvedValue(undefined);
  currentCheckpoint = { ...checkpoint };
  db.queryRows.mockImplementation(async (sql: string, params?: Record<string, unknown>) => {
    if (sql.includes("select t.status, t.checkpoint")) return row(currentCheckpoint);
    if (sql.includes("update public.research_tasks")) {
      currentCheckpoint = JSON.parse(String(params?.next));
      return [{ task_id: TASK }];
    }
    return [];
  });
});

describe("02-01 U1 决定持久化", () => {
  it("Accept/Reject/Defer/Continue 分别持久读回并追加真实事件与回执", async () => {
    for (const [i, decision] of (["Accept", "Reject", "Defer", "Continue"] as const).entries()) {
      const digest = computeEvidenceSnapshotDigest(currentCheckpoint, TASK);
      const res = await recordEvidenceAcceptDecision(TASK, ACTOR, {
        decision,
        expected_checkpoint_version: i,
        snapshot_digest: digest,
        idempotency_key: `55555555-5555-4555-8555-${String(i).padStart(12, "0")}`,
        project_id: PROJECT,
        root_task_id: TASK,
      }, currentCheckpoint);
      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.checkpoint_version).toBe(i + 1);
        expect(res.receipt.decision).toBe(decision);
        expect(res.receipt.snapshot_digest).toBe(digest);
      }
      const projection = readEvidenceAcceptProjection(currentCheckpoint, TASK);
      expect(projection.history).toHaveLength(i + 1);
      expect(projection.decision?.decision).toBe(decision);
      expect(projection.decision?.current_valid).toBe(true);
    }
    expect(ledger.writeReceipt).toHaveBeenCalledTimes(4);
    expect(db.run).toHaveBeenCalledTimes(4);
  });

  it("同键同摘要同决定幂等回放不重复写入", async () => {
    const digest = computeEvidenceSnapshotDigest(checkpoint, TASK);
    const input = { decision: "Accept", expected_checkpoint_version: 0, snapshot_digest: digest, idempotency_key: KEY };
    const first = await recordEvidenceAcceptDecision(TASK, ACTOR, input, currentCheckpoint);
    expect(first.ok).toBe(true);
    const updateCalls = db.queryRows.mock.calls.filter((c: unknown[]) => String(c[0]).includes("update public.research_tasks")).length;
    const replay = await recordEvidenceAcceptDecision(TASK, ACTOR, { ...input, expected_checkpoint_version: 1 }, currentCheckpoint);
    expect(replay.ok && first.ok && replay.receipt).toEqual(first.ok ? first.receipt : null);
    expect(replay.ok && replay.replayed).toBe(true);
    expect(db.queryRows.mock.calls.filter((c: unknown[]) => String(c[0]).includes("update public.research_tasks")).length).toBe(updateCalls);
    expect(db.run).toHaveBeenCalledTimes(1);
  });

  it("同键异摘要拒绝且零写入", async () => {
    const digest = computeEvidenceSnapshotDigest(checkpoint, TASK);
    expect((await recordEvidenceAcceptDecision(TASK, ACTOR, {
      decision: "Accept", expected_checkpoint_version: 0, snapshot_digest: digest, idempotency_key: KEY,
    }, currentCheckpoint)).ok).toBe(true);
    const res = await recordEvidenceAcceptDecision(TASK, ACTOR, {
      decision: "Accept", expected_checkpoint_version: 1, snapshot_digest: "different", idempotency_key: KEY,
    }, currentCheckpoint);
    expect(res).toEqual({ ok: false, reason: "idempotency_key_reused" });
    expect(db.run).toHaveBeenCalledTimes(1);
  });

  it("异指纹、陈旧版本、非法决定、无合法材料均失败关闭且零写入", async () => {
    const digest = computeEvidenceSnapshotDigest(checkpoint, TASK);
    expect(await recordEvidenceAcceptDecision(TASK, ACTOR, {
      decision: "Accept", expected_checkpoint_version: 0, snapshot_digest: "stale", idempotency_key: KEY,
    }, currentCheckpoint)).toEqual({ ok: false, reason: "snapshot_digest_mismatch" });
    expect(await recordEvidenceAcceptDecision(TASK, ACTOR, {
      decision: "Accept", expected_checkpoint_version: 5, snapshot_digest: digest, idempotency_key: KEY,
    }, currentCheckpoint)).toEqual({ ok: false, reason: "checkpoint_version_conflict" });
    expect(await recordEvidenceAcceptDecision(TASK, ACTOR, {
      decision: "Approve", expected_checkpoint_version: 0, snapshot_digest: digest, idempotency_key: KEY,
    }, currentCheckpoint)).toEqual({ ok: false, reason: "invalid_decision" });
    const holdCheckpoint = { ...checkpoint, materialRead: { state: "HOLD" } };
    db.queryRows.mockResolvedValueOnce(row(holdCheckpoint));
    expect(await recordEvidenceAcceptDecision(TASK, ACTOR, {
      decision: "Accept", expected_checkpoint_version: 0,
      snapshot_digest: computeEvidenceSnapshotDigest(holdCheckpoint, TASK), idempotency_key: KEY,
    }, holdCheckpoint)).toEqual({ ok: false, reason: "material_basis_required" });
    expect(db.run).not.toHaveBeenCalled();
    expect(ledger.writeReceipt).not.toHaveBeenCalled();
  });

  it("换版后旧决定仅保留历史，当前有效标记失效", async () => {
    const digest = computeEvidenceSnapshotDigest(checkpoint, TASK);
    await recordEvidenceAcceptDecision(TASK, ACTOR, {
      decision: "Accept", expected_checkpoint_version: 0, snapshot_digest: digest, idempotency_key: KEY,
    }, currentCheckpoint);
    const changed = { ...currentCheckpoint, gapProjection: { gaps: [{ id: "g1" }, { id: "g2" }] } };
    const projection = readEvidenceAcceptProjection(changed, TASK);
    expect(projection.history).toHaveLength(1);
    expect(projection.decision?.current_valid).toBe(false);
  });

  it("原始保存检查点与当前核验检查点分歧时以当前核验为准，撤销材料不可接受", async () => {
    const current = {
      ...checkpoint,
      decision: { verdict: "cannot_answer", mohenLine: "证据边界说明", materials: [], gaps: ["g1"] },
      researchLeads: undefined,
      materialRead: { state: "HOLD", reason: "MATERIAL_REVOKED_OR_CHANGED" },
    };
    expect(await recordEvidenceAcceptDecision(TASK, ACTOR, {
      decision: "Accept", expected_checkpoint_version: 0,
      snapshot_digest: computeEvidenceSnapshotDigest(checkpoint, TASK), idempotency_key: KEY,
    }, current)).toEqual({ ok: false, reason: "snapshot_digest_mismatch" });
    expect(await recordEvidenceAcceptDecision(TASK, ACTOR, {
      decision: "Accept", expected_checkpoint_version: 0,
      snapshot_digest: computeEvidenceSnapshotDigest(current, TASK), idempotency_key: KEY,
    }, current)).toEqual({ ok: false, reason: "material_basis_required" });
    expect(db.run).not.toHaveBeenCalled();
    expect(ledger.writeReceipt).not.toHaveBeenCalled();
  });

  it("CAS 更新 SQL 与所有权谓词统一使用 t 别名，避免在 PostgreSQL 上缺失 FROM 子句", async () => {
    await recordEvidenceAcceptDecision(TASK, ACTOR, {
      decision: "Accept", expected_checkpoint_version: 0,
      snapshot_digest: computeEvidenceSnapshotDigest(checkpoint, TASK), idempotency_key: KEY,
    }, currentCheckpoint);
    const sql = String(db.queryRows.mock.calls.find((c: unknown[]) =>
      String(c[0]).includes("update public.research_tasks"))?.[0] ?? "");
    expect(sql).toMatch(/^update public\.research_tasks t\b/);
    expect(sql).toContain("where t.task_id");
    expect(sql).toContain("and t.checkpoint =");
    expect(sql).toContain("returning t.task_id");
    expect(sql).toContain("t.checkpoint->'studio'->>'project_id'");
    expect(sql).not.toContain("and checkpoint = :'expected'");
    expect(sql).not.toMatch(/returning task_id/);
  });
});

describe("evidence-accept 路由", () => {
  const params = Promise.resolve({ id: TASK });
  it("守卫拒绝分支带 private,no-store", async () => {
    auth.guardRoute.mockResolvedValueOnce(new Response(JSON.stringify({ ok: false, reason: "forbidden" }), {
      status: 403,
      headers: { "content-type": "application/json" },
    }));
    const res = await POST(new Request("http://localhost/post", { method: "POST" }), { params });
    expect(res.status).toBe(403);
    expect(res.headers.get("cache-control")).toBe("private, no-store");
  });

  it("合法主体无效 JSON 返回 400 且 private,no-store", async () => {
    auth.guardRoute.mockResolvedValueOnce(null);
    auth.getSession.mockResolvedValueOnce({ uid: ACTOR });
    const res = await POST(new Request("http://localhost/post", { method: "POST", body: "not-json" }), { params });
    expect(res.status).toBe(400);
    expect(res.headers.get("cache-control")).toBe("private, no-store");
  });
});
