import { beforeEach, describe, expect, it, vi } from "vitest";

// STC-06 Batch-06 / WP-G1-07 STD-R15：补证回写与证据快照重评的隔离单测。
// 不连接生产、不写数据库、不调用 Provider。
const db = vi.hoisted(() => ({ queryRows: vi.fn(), run: vi.fn() }));
const getTaskStatusMock = vi.hoisted(() => vi.fn());
vi.mock("@mohen/data-access", () => db);
vi.mock("../../apps/web/lib/studio/tool-ledger", () => ({
  writeReceipt: vi.fn().mockResolvedValue(undefined),
  useTool: vi.fn(),
  getTool: vi.fn(),
  createBudget: vi.fn(),
  BudgetHoldError: class extends Error {},
  ToolExecutionUncertainError: class extends Error {},
  ToolReceiptPersistenceError: class extends Error {},
}));
vi.mock("../../apps/web/lib/mohen-agent/research", () => ({
  runResearch: vi.fn(), resolveTopic: (t: unknown) => t,
}));
vi.mock("../../apps/web/lib/studio-production", () => ({ triggerProduction: vi.fn() }));
vi.mock("../../apps/web/lib/studio-assets", () => ({ studioAssetStore: () => ({ saveRevision: vi.fn() }) }));
vi.mock("../../apps/web/lib/mohen-agent/research-prerequisites", () => ({
  ResearchPrerequisiteHold: class extends Error {},
}));
vi.mock("../../apps/web/lib/studio-research", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../apps/web/lib/studio-research")>();
  return { ...actual, getTaskStatus: getTaskStatusMock };
});

import {
  computeEvidenceSnapshotDigest, readEvidenceAcceptProjection,
} from "../../apps/web/lib/studio-evidence-accept";
import {
  recordSupplementOnOriginTask, verifyOriginTaskForSupplement,
} from "../../apps/web/lib/studio-supplement";
import { withEvidenceLedger } from "../../apps/web/lib/studio-research";

const TASK = "123e4567-e89b-42d3-a456-426614174001";
const OWNER = "123e4567-e89b-42d3-a456-426614174002";
const PROJECT = "123e4567-e89b-42d3-a456-426614174003";
const OTHER_PROJECT = "123e4567-e89b-42d3-a456-426614174004";
const ASSET = "123e4567-e89b-42d3-a456-426614174005";
const REV = "123e4567-e89b-42d3-a456-426614174006";
const HASH = "b6f030537b165b5da0973f87b7ebf031e47628419f13c715bb9ace2bf08b10cb";

const baseCheckpoint = () => ({
  prompt: "金泽水道",
  topic: "jinze",
  studio: { project_id: PROJECT, brief_asset: { asset_id: ASSET, revision_id: REV } },
  decision: { verdict: "PASS", mohenLine: "line", materials: [{ id: "m1" }], gaps: [] },
  materialRead: { state: "CURRENT" },
  gapProjection: { gaps: [] },
});

beforeEach(() => {
  vi.clearAllMocks();
});
describe("R15 补证回写与 U1 快照重评", () => {
  it("补证加入证据快照摘要：新增修订即改变摘要，旧决定的 snapshot_digest 不再匹配", () => {
    const saved = baseCheckpoint();
    const digestBefore = computeEvidenceSnapshotDigest(saved, TASK);
    const withDecision = {
      ...saved,
      u1Decision: { receipt_id: "r1", decision: "Accept", snapshot_digest: digestBefore, checkpoint_version: 1 },
      u1DecisionHistory: [{ receipt_id: "r1", decision: "Accept", snapshot_digest: digestBefore, checkpoint_version: 1 }],
    };
    expect(readEvidenceAcceptProjection(withDecision, TASK).decision?.current_valid).toBe(true);
    // 无补证时摘要口径不变：不因新增空数组字段就把未变化的旧决定判为失效。
    expect(computeEvidenceSnapshotDigest({ ...saved, supplements: [] }, TASK)).toBe(digestBefore);
    const supplemented = {
      ...withDecision,
      supplements: [{ supplement_id: "s1", asset_id: ASSET, revision_id: REV, content_hash: HASH }],
    };
    expect(computeEvidenceSnapshotDigest(supplemented, TASK)).not.toBe(digestBefore);
    const projection = readEvidenceAcceptProjection(supplemented, TASK);
    expect(projection.decision?.current_valid).toBe(false);
    expect(projection.history).toHaveLength(1);
    expect(projection.checkpoint_version).toBe(1);
  });

  it("来源任务逐请求核验：异主/缺失、跨项目、不可写、伪造快照全部拒绝", async () => {
    db.queryRows.mockResolvedValueOnce([]);
    expect(await verifyOriginTaskForSupplement({ originTaskId: TASK, projectId: PROJECT, actorUserId: OWNER }))
      .toEqual({ ok: false, reason: "origin_task_not_accessible" });

    db.queryRows.mockResolvedValueOnce([{ task_id: TASK, status: "done", project_id: PROJECT }]);
    expect(await verifyOriginTaskForSupplement({ originTaskId: TASK, projectId: OTHER_PROJECT, actorUserId: OWNER }))
      .toEqual({ ok: false, reason: "origin_task_project_mismatch" });

    db.queryRows.mockResolvedValueOnce([{ task_id: TASK, status: "running", project_id: PROJECT }]);
    expect(await verifyOriginTaskForSupplement({ originTaskId: TASK, projectId: PROJECT, actorUserId: OWNER }))
      .toEqual({ ok: false, reason: "origin_task_not_settled" });

    db.queryRows.mockResolvedValueOnce([{ task_id: TASK, status: "done", project_id: PROJECT }]);
    expect(await verifyOriginTaskForSupplement({
      originTaskId: TASK, projectId: PROJECT, actorUserId: OWNER,
      clientSnapshot: { schema: "mohen.studio-task-snapshot.v1", task_id: TASK, project_id: OTHER_PROJECT, status: "done" },
    })).toEqual({ ok: false, reason: "origin_task_snapshot_mismatch" });

    db.queryRows.mockResolvedValueOnce([{ task_id: TASK, status: "done", project_id: PROJECT }]);
    const ok = await verifyOriginTaskForSupplement({
      originTaskId: TASK, projectId: PROJECT, actorUserId: OWNER,
      clientSnapshot: { schema: "mohen.studio-task-snapshot.v1", task_id: TASK, project_id: PROJECT, status: "hold" },
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) expect(ok.task.snapshot.status).toBe("done");
    expect(await verifyOriginTaskForSupplement({ originTaskId: "bad", projectId: PROJECT, actorUserId: OWNER }))
      .toEqual({ ok: false, reason: "origin_task_not_accessible" });
  });

  it("回写补证：追加式写入 checkpoint、回执与事件，并返回重评后的证据快照", async () => {
    const saved = baseCheckpoint();
    const digest = computeEvidenceSnapshotDigest(saved, TASK);
    const stored = {
      ...saved,
      u1Decision: { receipt_id: "r1", decision: "Accept", snapshot_digest: digest, checkpoint_version: 1 },
      u1DecisionHistory: [{ receipt_id: "r1", decision: "Accept", snapshot_digest: digest, checkpoint_version: 1 }],
    };
    db.queryRows
      .mockResolvedValueOnce([{ checkpoint: JSON.stringify(stored) }])
      .mockResolvedValueOnce([{ task_id: TASK }])
      .mockResolvedValueOnce([]);
    getTaskStatusMock.mockResolvedValueOnce({
      task_id: TASK,
      checkpoint: JSON.stringify({
        ...stored,
        supplements: [{ supplement_id: "sup-new", asset_id: ASSET, revision_id: REV, content_hash: HASH }],
      }),
    });
    const result = await recordSupplementOnOriginTask({
      taskId: TASK, projectId: PROJECT, actorUserId: OWNER, assetKind: "reading_note",
      asset: { asset_id: ASSET, revision_id: REV, revision_no: 2, content_hash: HASH },
      originalIds: ["123e4567-e89b-42d3-a456-426614174007"],
      sessionToken: "server-signed",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.supplement.revision_id).toBe(REV);
      expect(result.evidence_snapshot.decision?.current_valid).toBe(false);
      expect(result.evidence_snapshot.decision?.receipt_id).toBe("r1");
      expect(result.evidence_snapshot.checkpoint_version).toBe(1);
    }
    const update = db.queryRows.mock.calls[1];
    expect(String(update[0])).toContain("t.checkpoint = :'expected'::jsonb");
    const next = JSON.parse((update[1] as { next: string }).next) as { supplements: unknown[]; u1DecisionHistory: unknown[] };
    expect(next.supplements).toHaveLength(1);
    expect(next.u1DecisionHistory).toHaveLength(1);
    const event = db.queryRows.mock.calls[2];
    expect((event[1] as { stage: string; event: string }).event).toBe("supplement_archived");
  });

  it("同一资产同一修订重放不重复登记补证、不再写事件或回执", async () => {
    const saved = {
      ...baseCheckpoint(),
      supplements: [{ supplement_id: "s1", asset_id: ASSET, revision_id: REV, content_hash: HASH }],
    };
    db.queryRows.mockResolvedValueOnce([{ checkpoint: JSON.stringify(saved) }]);
    const result = await recordSupplementOnOriginTask({
      taskId: TASK, projectId: PROJECT, actorUserId: OWNER, assetKind: "reading_note",
      asset: { asset_id: ASSET, revision_id: REV, revision_no: 2, content_hash: HASH },
    });
    expect(result).toMatchObject({ ok: true, replayed: true });
    expect(db.queryRows).toHaveBeenCalledTimes(1);
  });

  it("并发冲突重试仍失败时返回 checkpoint_conflict，不伪造成功", async () => {
    db.queryRows
      .mockResolvedValueOnce([{ checkpoint: JSON.stringify(baseCheckpoint()) }])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ checkpoint: JSON.stringify(baseCheckpoint()) }])
      .mockResolvedValueOnce([]);
    const result = await recordSupplementOnOriginTask({
      taskId: TASK, projectId: PROJECT, actorUserId: OWNER, assetKind: "research_collection",
      asset: { asset_id: ASSET, revision_id: REV },
    });
    expect(result).toEqual({ ok: false, reason: "checkpoint_conflict" });
  });

  it("checkpoint 整份重写仍保留 U1 决定/历史/补证账本", () => {
    const saved = {
      u1Decision: { receipt_id: "r1" },
      u1DecisionHistory: [{ receipt_id: "r1" }],
      supplements: [{ supplement_id: "s1" }],
      prompt: "old", topic: "jinze",
    };
    const rewritten = withEvidenceLedger({ prompt: "new", topic: "jinze", decision: null }, saved);
    expect(rewritten.u1Decision).toEqual({ receipt_id: "r1" });
    expect(rewritten.u1DecisionHistory).toEqual([{ receipt_id: "r1" }]);
    expect(rewritten.supplements).toEqual([{ supplement_id: "s1" }]);
    expect(rewritten.prompt).toBe("new");
    expect(withEvidenceLedger({ prompt: "x" }, null)).toEqual({ prompt: "x" });
  });
});
