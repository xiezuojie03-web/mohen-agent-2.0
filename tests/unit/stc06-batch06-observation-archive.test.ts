import { describe, expect, it, vi, beforeEach } from "vitest";

// STC-06 Batch-06 / WP-G1-07：观察编辑与主动归档写入契约的隔离单测。
// 不连接生产、不调用 Provider/费用链、不写数据库。
const m = vi.hoisted(() => ({
  getSession: vi.fn(),
  signDatabaseSessionToken: vi.fn(),
  studioAssetStore: vi.fn(),
  studioObjectBody: vi.fn(),
  studioAssetFailure: vi.fn(),
  saveRevision: vi.fn(),
}));
vi.mock("../../apps/web/lib/session", () => ({ getSession: m.getSession }));
vi.mock("../../apps/web/lib/auth", () => ({ signDatabaseSessionToken: m.signDatabaseSessionToken }));
vi.mock("../../apps/web/lib/studio-assets", () => ({
  studioAssetStore: m.studioAssetStore,
  studioObjectBody: m.studioObjectBody,
  studioAssetFailure: m.studioAssetFailure,
}));

import { POST as assetsPost } from "../../apps/web/app/api/studio/assets/route";
import {
  buildObservationWriteRequest,
  buildResearchCollectionWriteRequest,
  buildSourceRefs,
  projectRightsDecisions,
} from "../../apps/web/lib/studio-observation-archive";

const projectId = "123e4567-e89b-42d3-a456-426614174000";
const assetId = "123e4567-e89b-42d3-a456-426614174001";
const taskId = "123e4567-e89b-42d3-a456-426614174002";
const originalId = "123e4567-e89b-42d3-a456-426614174003";
const sourceVersionId = "123e4567-e89b-42d3-a456-426614174004";
const sha256 = "b6f030537b165b5da0973f87b7ebf031e47628419f13c715bb9ace2bf08b10cb";
const bound = { original_id: originalId, sha256, content_type: "text/plain", registration_state: "BOUND" as const, source_version_id: sourceVersionId };

beforeEach(() => {
  for (const fn of [m.getSession, m.signDatabaseSessionToken, m.studioAssetStore,
    m.studioObjectBody, m.studioAssetFailure, m.saveRevision]) fn.mockReset();
  m.getSession.mockResolvedValue({ uid: "owner" });
  m.signDatabaseSessionToken.mockReturnValue("server-signed");
  m.studioAssetStore.mockReturnValue({ saveRevision: m.saveRevision });
  m.studioObjectBody.mockImplementation(async (req: Request) => ({ ...(await req.json()) }));
  m.studioAssetFailure.mockImplementation((err: unknown) =>
    new Response(JSON.stringify({ ok: false, reason: err instanceof Error ? err.message : "unknown" }),
      { status: 409, headers: { "cache-control": "no-store" } }));
  m.saveRevision.mockResolvedValue({ asset_id: assetId, revision_id: "rev-1", revision_no: 1, content_hash: sha256 });
});

describe("Batch-06 观察编辑与成果归档写入契约", () => {
  it("只把 BOUND 原件与来源版本写成可解析引用，未登记原件失败关闭", () => {
    expect(buildSourceRefs(bound)).toEqual([
      { type: "private_original", id: originalId },
      { type: "source_version", id: sourceVersionId, revision: sha256 },
    ]);
    expect(() => buildSourceRefs({ ...bound, registration_state: "UNBOUND" })).toThrow("STUDIO_SOURCE_NOT_BOUND");
    expect(() => buildSourceRefs({ ...bound, source_version_id: null })).toThrow("STUDIO_SOURCE_NOT_BOUND");
    expect(() => buildSourceRefs({ ...bound, sha256: "short" })).toThrow("STUDIO_SOURCE_NOT_BOUND");
  });

  it("观察保存携带 CAS、依赖引用与真实 Task 快照，且拒绝空正文", () => {
    const req = buildObservationWriteRequest({
      projectId, assetId, kind: "evidence_note", expectedRevisionId: "123e4567-e89b-42d3-a456-426614174005",
      idempotencyKey: "obs:1", title: "桥墩观察", body: "原件第 2 页记载桥墩尺寸。",
      original: bound, dependencyRevisionIds: [originalId],
      originTask: { taskId, status: "done" },
    });
    expect(req.asset_kind).toBe("evidence_note");
    expect(req.expected_revision_id).toBe("123e4567-e89b-42d3-a456-426614174005");
    expect(req.origin_task_id).toBe(taskId);
    expect(req.origin_task_snapshot).toMatchObject({
      schema: "mohen.studio-task-snapshot.v1", task_id: taskId, project_id: projectId, status: "done",
    });
    expect(req.source_refs).toHaveLength(2);
    expect(req.dependency_refs).toEqual([{ type: "asset_revision", id: originalId }]);
    expect(req.payload).toMatchObject({ schema: "mohen.studio-observation.v1", original_id: originalId });
    expect(() => buildObservationWriteRequest({
      projectId, assetId, kind: "reading_note", expectedRevisionId: null,
      idempotencyKey: "obs:2", title: "", body: "正文", original: bound,
    })).toThrow("STUDIO_OBSERVATION_CONTENT_REQUIRED");
  });

  it("主动归档使用既有 research_collection 类型并绑定来源与 Task 快照", () => {
    const req = buildResearchCollectionWriteRequest({
      projectId, assetId, expectedRevisionId: null, idempotencyKey: "col:1",
      title: "金泽水道研究成果", summary: "基于 BOUND 原件的研究范围快照。",
      originals: [bound], originTask: { taskId, status: "hold" },
    });
    expect(req.asset_kind).toBe("research_collection");
    expect(req.payload).toMatchObject({ schema: "mohen.studio-research-collection.v1", source_count: 2 });
    expect(req.origin_task_snapshot).toMatchObject({ task_id: taskId, status: "hold" });
    expect(() => buildResearchCollectionWriteRequest({
      projectId, assetId, expectedRevisionId: null, idempotencyKey: "col:2",
      title: "空归档", summary: "无来源", originals: [], originTask: null,
    })).toThrow("STUDIO_SOURCE_NOT_BOUND");
  });

  it("九动作决策仅投影真源字段，缺失按 UNKNOWN 与阻断理由呈现", () => {
    const rows = projectRightsDecisions({
      access_view: { disposition: "ELIGIBLE", right: "unknown", blockers: [] },
      display: { disposition: "BLOCKED", right: "unknown", blockers: ["RIGHT_NOT_ALLOWED", "NO_SOURCE_REF"] },
      quote: null,
    });
    expect(rows).toEqual([
      { action: "access_view", disposition: "ELIGIBLE", right: "unknown", blockers: [] },
      { action: "display", disposition: "BLOCKED", right: "unknown", blockers: ["RIGHT_NOT_ALLOWED", "NO_SOURCE_REF"] },
      { action: "quote", disposition: "UNKNOWN", right: undefined, blockers: ["DECISION_UNAVAILABLE"] },
    ]);
    expect(projectRightsDecisions(null)).toEqual([]);
  });

  it("POST /api/studio/assets 将观察写入请求原样透传给 Repository 且 no-store", async () => {
    const req = buildObservationWriteRequest({
      projectId, assetId, kind: "reading_note", expectedRevisionId: null,
      idempotencyKey: "obs:route", title: "阅读笔记", body: "逐段摘录。",
      original: bound, originTask: { taskId, status: "done" },
    });
    const res = await assetsPost(new Request("http://localhost/api/studio/assets", {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(req),
    }));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(m.saveRevision).toHaveBeenCalledWith(
      expect.objectContaining({
        projectId, assetId, kind: "reading_note", originTaskId: taskId,
        sourceRefs: req.source_refs, dependencyRefs: req.dependency_refs,
      }),
      "server-signed",
    );
  });
});
