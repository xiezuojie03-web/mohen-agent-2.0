// STC-06 Batch-08 第二轮定点整改（02-05 / 02-06 / API §13 / STD-D02·D03·D04）：
// 受控投稿（preflight_digest + idempotency_key + 显式确认）与投稿/裁决只读投影、
// 旧 /api/works/:id/submit 对 Studio 作品禁止 operator 旁路与空体默认 latest。
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const db = vi.hoisted(() => ({ queryRows: vi.fn(), queryValue: vi.fn(), run: vi.fn() }));
const auth = vi.hoisted(() => ({ verifyStudioWorkActor: vi.fn() }));
const pub = vi.hoisted(() => ({ submitOwnedWork: vi.fn(), submitWork: vi.fn() }));
const routeAccess = vi.hoisted(() => ({ guard: vi.fn(), session: vi.fn(), allowed: vi.fn(), operator: vi.fn() }));

vi.mock("@mohen/data-access", () => db);
vi.mock("../../apps/web/lib/studio-object-authorization", () => ({
  verifyStudioWorkActor: auth.verifyStudioWorkActor,
  canonicalActorId: (v: unknown) => typeof v === "string" ? v.toLowerCase() : null,
}));
vi.mock("../../apps/web/lib/publication", () => ({
  submitOwnedWork: pub.submitOwnedWork,
  submitWork: pub.submitWork,
}));
vi.mock("../../apps/web/lib/guard", () => ({ guardRoute: routeAccess.guard }));
vi.mock("../../apps/web/lib/session", () => ({
  getSession: routeAccess.session,
  isOperatorSession: routeAccess.operator,
}));
vi.mock("../../apps/web/lib/ownership", () => ({ canAccess: routeAccess.allowed }));

import {
  parseStudioSubmissionRequest,
  readWorkSubmissionState,
  isStudioOwnedWork,
  snapshotIdForKey,
  submitStudioWork,
} from "../../apps/web/lib/studio-submission";
import { studioDeliveryPreflight } from "../../apps/web/lib/studio-delivery-preflight";
import {
  POST as submissionsPost,
  GET as submissionsGet,
} from "../../apps/web/app/api/studio/works/[id]/submissions/route";
import { POST as legacySubmitPost } from "../../apps/web/app/api/works/[id]/submit/route";

const WID = "667253ab-c080-4434-ab47-d626636116aa";
const REV = "0edb7dd4-e929-49b6-96e2-8310d72e2908";
const OTHER_REV = "0edb7dd4-e929-49b6-96e2-8310d72e2909";
const ACTOR = "44444444-4444-4444-8444-444444444444";
const PROJECT = "ca12b00c-34df-4b15-a650-7876d3af69fe";
const PLAN = "33333333-3333-4333-8333-333333333333";
const IDEM = "11111111-1111-4111-8111-111111111111";
const SNAP = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const HEX = "a".repeat(64);
const params = () => ({ params: Promise.resolve({ id: WID }) });
const FULL_BODY = { revision_id: REV, preflight_digest: HEX, idempotency_key: IDEM, confirmed: true };
const post = (body: unknown, url = "http://test.invalid/submission") => new Request(url, {
  method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
});

function readyRevisionRow(latest = 3) {
  return [{
    revision_id: REV, revision_no: 3, title: "金泽水网",
    content: JSON.stringify({ director_source: { plan_id: PLAN, selected: "A" }, content_hash: HEX }),
    latest_revision_no: latest,
  }];
}

function readyPreflightRows(latest = 3) {
  return [
    readyRevisionRow(latest),
    [{ project_id: PROJECT }],
    [{ run_id: "run-1" }],
    [{ gate_audit_id: "g4", qualification_digest: "d4", artifact_revision: "r4" }],
    [{ gate_audit_id: "g5", qualification_digest: "d5", artifact_revision: "r5" }],
    [{ original_id: "o1" }],
  ];
}

function queuePreflight(latest = 3) {
  for (const rows of readyPreflightRows(latest)) db.queryRows.mockResolvedValueOnce(rows);
}

function snapshotRow(overrides: Record<string, unknown> = {}) {
  return [{
    snapshot_id: SNAP, work_id: WID, revision_id: REV, revision_no: 3,
    created_at: "2026-12-28T00:00:00.000Z", artifact_revision: "art-1",
    knowledge_gate_audit_id: "kg-1", publication_eligible: false, gaps: [], submitted_by: ACTOR,
    ...overrides,
  }];
}

async function digestFor(latest = 3): Promise<string> {
  queuePreflight(latest);
  const pf = await studioDeliveryPreflight({ workId: WID, actorUserId: ACTOR, revisionId: REV });
  if (!pf.ok) throw new Error(pf.reason);
  db.queryRows.mockClear();
  return pf.preflight_digest;
}

beforeEach(() => {
  vi.resetAllMocks();
  db.queryRows.mockResolvedValue([]);
  auth.verifyStudioWorkActor.mockResolvedValue({ ok: true, workId: WID, ownerUserId: ACTOR, projectId: PROJECT });
  routeAccess.guard.mockResolvedValue(null);
  routeAccess.session.mockResolvedValue({ uid: ACTOR, r: [] });
  routeAccess.allowed.mockResolvedValue(true);
  routeAccess.operator.mockReturnValue(false);
  pub.submitOwnedWork.mockResolvedValue({ ok: true, work_id: WID, revision_id: REV, status: "submitted", formal: true });
  pub.submitWork.mockResolvedValue({ ok: true, work_id: WID, revision_id: REV, status: "submitted" });
});

describe("受控投稿请求严格解析（API §13）", () => {
  it("接受完整请求并规范化 UUID/摘要大小写", () => {
    expect(parseStudioSubmissionRequest({
      revision_id: REV.toUpperCase(), preflight_digest: HEX.toUpperCase(),
      idempotency_key: IDEM.toUpperCase(), confirmed: true,
    })).toEqual({ ok: true, revisionId: REV, preflightDigest: HEX, idempotencyKey: IDEM });
  });

  it.each([
    ["未知字段", { ...FULL_BODY, operator_override: true }, "bad_request"],
    ["缺修订", { preflight_digest: HEX, idempotency_key: IDEM, confirmed: true }, "revision_id_required"],
    ["修订非法", { ...FULL_BODY, revision_id: "latest" }, "invalid_revision_id"],
    ["缺预检摘要", { revision_id: REV, idempotency_key: IDEM, confirmed: true }, "preflight_digest_required"],
    ["摘要非法", { ...FULL_BODY, preflight_digest: "abc" }, "invalid_preflight_digest"],
    ["缺幂等键", { revision_id: REV, preflight_digest: HEX, confirmed: true }, "idempotency_key_required"],
    ["幂等键非法", { ...FULL_BODY, idempotency_key: "key-1" }, "invalid_idempotency_key"],
    ["未显式确认", { revision_id: REV, preflight_digest: HEX, idempotency_key: IDEM }, "explicit_confirmation_required"],
    ["确认值非 true", { ...FULL_BODY, confirmed: "true" }, "explicit_confirmation_required"],
  ])("%s 被拒绝且不产生写入", (_name, body, reason) => {
    expect(parseStudioSubmissionRequest(body)).toEqual({ ok: false, reason });
  });

  it("幂等键派生的快照身份确定且稳定", () => {
    expect(snapshotIdForKey(IDEM)).toBe(snapshotIdForKey(IDEM.toUpperCase()));
    expect(snapshotIdForKey(IDEM)).toMatch(/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/);
    expect(snapshotIdForKey(IDEM)).not.toBe(snapshotIdForKey(OTHER_REV));
  });
});

describe("submitStudioWork 受控投稿（绑定 → 预检 → 幂等 → 快照）", () => {
  it("对象绑定失败直接返回 403 且不查询任何表", async () => {
    auth.verifyStudioWorkActor.mockResolvedValueOnce({ ok: false, reason: "forbidden" });
    const result = await submitStudioWork({ workId: WID, actorUserId: ACTOR, revisionId: REV, preflightDigest: HEX, idempotencyKey: IDEM });
    expect(result).toEqual({ ok: false, status: 403, reason: "forbidden" });
    expect(db.queryRows).not.toHaveBeenCalled();
    expect(auth.verifyStudioWorkActor).toHaveBeenCalledWith(WID, ACTOR, REV);
  });

  it("同幂等键已落同修订快照 → 幂等回放 200，不重复预检或提交", async () => {
    db.queryRows.mockResolvedValueOnce(snapshotRow());
    const result = await submitStudioWork({ workId: WID, actorUserId: ACTOR, revisionId: REV, preflightDigest: HEX, idempotencyKey: IDEM });
    expect(result).toMatchObject({
      ok: true, status: 200, replayed: true, formal: true, state: "submitted",
      work_id: WID, revision_id: REV, revision_no: 3,
      submission: { snapshot_id: SNAP, publication_eligible: false },
    });
    expect(db.queryRows).toHaveBeenCalledTimes(1);
    expect(String(db.queryRows.mock.calls[0][0])).toContain("from studio.submission_snapshots");
    expect(db.queryRows.mock.calls[0][1]).toEqual({ sid: snapshotIdForKey(IDEM) });
    expect(pub.submitOwnedWork).not.toHaveBeenCalled();
  });

  it("同幂等键被复用于其它修订/作品 → 409 idempotency_key_reused", async () => {
    db.queryRows.mockResolvedValueOnce(snapshotRow({ revision_id: OTHER_REV }));
    const result = await submitStudioWork({ workId: WID, actorUserId: ACTOR, revisionId: REV, preflightDigest: HEX, idempotencyKey: IDEM });
    expect(result).toEqual({ ok: false, status: 409, reason: "idempotency_key_reused" });
    expect(pub.submitOwnedWork).not.toHaveBeenCalled();
  });

  it("预检摘要过期 → 409 preflight_stale 并回传当前摘要与阻断项，零写入", async () => {
    const currentDigest = await digestFor(3);
    db.queryRows.mockResolvedValueOnce([]); // 无同键快照
    queuePreflight(3);
    const result = await submitStudioWork({
      workId: WID, actorUserId: ACTOR, revisionId: REV, preflightDigest: "b".repeat(64), idempotencyKey: IDEM,
    });
    expect(result).toMatchObject({ ok: false, status: 409, reason: "preflight_stale", current_preflight_digest: currentDigest, blocking: [] });
    expect(pub.submitOwnedWork).not.toHaveBeenCalled();
  });

  it("预检有阻断项 → 409 preflight_not_ready（不进入提交）", async () => {
    const blockingRevision = [{
      revision_id: REV, revision_no: 3, title: "t",
      content: JSON.stringify({ content_hash: HEX }), latest_revision_no: 3,
    }];
    db.queryRows
      .mockResolvedValueOnce(blockingRevision)
      .mockResolvedValueOnce([]) // run
      .mockResolvedValueOnce([]) // g4
      .mockResolvedValueOnce([]) // g5
      .mockResolvedValueOnce([]); // original
    const pf = await studioDeliveryPreflight({ workId: WID, actorUserId: ACTOR, revisionId: REV });
    expect(pf.ok).toBe(true);
    if (!pf.ok) return;
    db.queryRows.mockClear();
    db.queryRows
      .mockResolvedValueOnce([]) // 无同键快照
      .mockResolvedValueOnce(blockingRevision)
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([]);
    const result = await submitStudioWork({
      workId: WID, actorUserId: ACTOR, revisionId: REV, preflightDigest: pf.preflight_digest, idempotencyKey: IDEM,
    });
    expect(result).toMatchObject({ ok: false, status: 409, reason: "preflight_not_ready" });
    if (!result.ok) expect(result.blocking).toContain("director_source");
    expect(pub.submitOwnedWork).not.toHaveBeenCalled();
  });

  it("同一修订已有此前冻结快照（另一幂等键）→ 返回原快照且不重复创建", async () => {
    const digest = await digestFor(3);
    db.queryRows.mockResolvedValueOnce([]); // 无同键快照
    queuePreflight(3);
    db.queryRows.mockResolvedValueOnce(snapshotRow()); // 同修订已有快照
    const result = await submitStudioWork({
      workId: WID, actorUserId: ACTOR, revisionId: REV, preflightDigest: digest, idempotencyKey: IDEM,
    });
    expect(result).toMatchObject({ ok: true, status: 200, replayed: true, submission: { snapshot_id: SNAP } });
    expect(pub.submitOwnedWork).not.toHaveBeenCalled();
  });

  it("正向：预检摘要一致且为最新 → submitOwnedWork(快照身份由幂等键派生) → 回执含真实快照", async () => {
    const digest = await digestFor(3);
    db.queryRows.mockResolvedValueOnce([]); // 无同键快照
    queuePreflight(3);
    db.queryRows.mockResolvedValueOnce([]); // 同修订无已有快照
    db.queryRows.mockResolvedValueOnce(snapshotRow()); // 提交后回执读取
    const result = await submitStudioWork({
      workId: WID, actorUserId: ACTOR, revisionId: REV, preflightDigest: digest, idempotencyKey: IDEM,
    });
    expect(result).toMatchObject({
      ok: true, status: 200, formal: true, replayed: false, state: "submitted",
      work_id: WID, revision_id: REV, revision_no: 3, preflight_digest: digest, idempotency_key: IDEM,
      submission: {
        snapshot_id: SNAP, work_id: WID, revision_id: REV, revision_no: 3,
        artifact_revision: "art-1", knowledge_gate_audit_id: "kg-1",
        publication_eligible: false, gaps: [], submitted_by: ACTOR,
      },
    });
    expect(pub.submitOwnedWork).toHaveBeenCalledWith(WID, REV, ACTOR, { snapshotId: snapshotIdForKey(IDEM) });
    expect(db.queryRows).toHaveBeenCalledTimes(9);
  });

  it("修订不是最新版且预检就绪 → 409 revision_not_latest 并给出最新版本号", async () => {
    const digest = await digestFor(4);
    db.queryRows.mockResolvedValueOnce([]); // 无同键快照
    queuePreflight(4);
    const result = await submitStudioWork({
      workId: WID, actorUserId: ACTOR, revisionId: REV, preflightDigest: digest, idempotencyKey: IDEM,
    });
    expect(result).toEqual({ ok: false, status: 409, reason: "revision_not_latest", latest_revision_no: 4 });
    expect(pub.submitOwnedWork).not.toHaveBeenCalled();
  });

  it("正式资格链失败原因与 detail 透传（不伪报已提交）", async () => {
    const digest = await digestFor(3);
    db.queryRows.mockResolvedValueOnce([]);
    queuePreflight(3);
    db.queryRows.mockResolvedValueOnce([]);
    pub.submitOwnedWork.mockResolvedValueOnce({ ok: false, reason: "qualification_unavailable", detail: "machine_signing_isolation_required" });
    const result = await submitStudioWork({
      workId: WID, actorUserId: ACTOR, revisionId: REV, preflightDigest: digest, idempotencyKey: IDEM,
    });
    expect(result).toEqual({
      ok: false, status: 409, reason: "qualification_unavailable", detail: "machine_signing_isolation_required",
    });
  });

  it("提交成功但回执快照读不到 → 503 snapshot_receipt_unavailable（不伪称已冻结）", async () => {
    const digest = await digestFor(3);
    db.queryRows.mockResolvedValueOnce([]);
    queuePreflight(3);
    db.queryRows.mockResolvedValueOnce([]);
    db.queryRows.mockResolvedValueOnce([]); // 回执读取为空
    const result = await submitStudioWork({
      workId: WID, actorUserId: ACTOR, revisionId: REV, preflightDigest: digest, idempotencyKey: IDEM,
    });
    expect(result).toEqual({ ok: false, status: 503, reason: "snapshot_receipt_unavailable" });
  });

  it("存储异常转为 503 submission_unavailable", async () => {
    db.queryRows.mockRejectedValueOnce(new Error("db down"));
    const result = await submitStudioWork({
      workId: WID, actorUserId: ACTOR, revisionId: REV, preflightDigest: HEX, idempotencyKey: IDEM,
    });
    expect(result).toEqual({ ok: false, status: 503, reason: "submission_unavailable" });
  });
});

describe("isStudioOwnedWork 与投稿/裁决只读投影（02-06）", () => {
  it("非法作品标识不查询；非 Studio 作品返回 false", async () => {
    expect(await isStudioOwnedWork("not-a-uuid")).toBe(false);
    expect(db.queryRows).not.toHaveBeenCalled();
    db.queryRows.mockResolvedValueOnce([]);
    expect(await isStudioOwnedWork(WID)).toBe(false);
    expect(String(db.queryRows.mock.calls[0][0])).toContain("join studio.projects p");
  });

  it("Studio 作品返回 true", async () => {
    db.queryRows.mockResolvedValueOnce([{ ok: 1 }]);
    expect(await isStudioOwnedWork(WID)).toBe(true);
  });

  it("投稿/裁决投影：非本人绑定失败 403 且不查询", async () => {
    auth.verifyStudioWorkActor.mockResolvedValueOnce({ ok: false, reason: "forbidden" });
    expect(await readWorkSubmissionState({ workId: WID, actorUserId: ACTOR }))
      .toEqual({ ok: false, status: 403, reason: "forbidden" });
    expect(db.queryRows).not.toHaveBeenCalled();
  });

  it("无投稿、无裁决时如实返回空投影", async () => {
    db.queryRows
      .mockResolvedValueOnce([{ revision_id: REV, revision_no: 3, title: "金泽水网", status: "draft" }])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([]);
    const state = await readWorkSubmissionState({ workId: WID, actorUserId: ACTOR });
    expect(state).toMatchObject({
      ok: true, work_id: WID, project_id: PROJECT,
      latest_revision: { revision_id: REV, revision_no: 3, status: "draft" },
      latest_submission: null, editorial_decision: null, editorial_decisions: [],
      returned_revision: null, published_revision_id: null,
    });
    expect(db.queryRows).toHaveBeenCalledTimes(4);
  });

  it("退修（CHANGES_REQUESTED）给出被退精确修订与理由，旧裁决可回查", async () => {
    db.queryRows
      .mockResolvedValueOnce([{ revision_id: REV, revision_no: 3, title: "金泽水网", status: "submitted" }])
      .mockResolvedValueOnce(snapshotRow())
      .mockResolvedValueOnce([
        {
          decision_id: "d-2", decision: "CHANGES_REQUESTED", revision_id: REV, notes: "补充桥梁年代出处",
          created_at: "2026-12-28T01:00:00.000Z", rights_gaps: [{ code: "provenance_missing" }], revision_no: 3,
        },
        { decision_id: "d-1", decision: "APPROVED", revision_id: OTHER_REV, notes: "", created_at: "2026-12-27T01:00:00.000Z", rights_gaps: [], revision_no: 2 },
      ])
      .mockResolvedValueOnce([{ revision_id: OTHER_REV }]);
    const state = await readWorkSubmissionState({ workId: WID, actorUserId: ACTOR });
    expect(state.ok).toBe(true);
    if (!state.ok) return;
    expect(state.returned_revision).toEqual({ revision_id: REV, revision_no: 3, notes: "补充桥梁年代出处" });
    expect(state.editorial_decision?.decision).toBe("CHANGES_REQUESTED");
    expect(state.editorial_decision?.is_current_revision).toBe(true);
    expect(state.editorial_decision?.rights_gaps).toEqual(["provenance_missing"]);
    expect(state.editorial_decisions).toHaveLength(2);
    expect(state.latest_submission?.snapshot_id).toBe(SNAP);
    expect(state.published_revision_id).toBe(OTHER_REV);
  });

  it("存储异常返回 503 submission_state_unavailable", async () => {
    db.queryRows.mockRejectedValueOnce(new Error("db down"));
    expect(await readWorkSubmissionState({ workId: WID, actorUserId: ACTOR }))
      .toEqual({ ok: false, status: 503, reason: "submission_state_unavailable" });
  });
});

describe("POST/GET /api/studio/works/:id/submissions 路由", () => {
  it("守卫拒绝保留 no-store 且不读取或提交", async () => {
    routeAccess.guard.mockResolvedValueOnce(new Response(JSON.stringify({ ok: false, reason: "forbidden" }), { status: 403 }));
    const res = await submissionsPost(post(FULL_BODY), params());
    expect(res.status).toBe(403);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(routeAccess.session).not.toHaveBeenCalled();
    expect(db.queryRows).not.toHaveBeenCalled();
  });

  it("无会话 401；空体 400 revision_id_required；非法 JSON 400；缺预检摘要 400", async () => {
    routeAccess.session.mockResolvedValueOnce(null);
    const anon = await submissionsPost(post(FULL_BODY), params());
    expect(anon.status).toBe(401);
    expect(anon.headers.get("cache-control")).toBe("no-store");

    const empty = await submissionsPost(new Request("http://test.invalid/s", { method: "POST" }), params());
    expect(empty.status).toBe(400);
    expect(await empty.json()).toEqual({ ok: false, reason: "revision_id_required" });

    const bad = await submissionsPost(new Request("http://test.invalid/s", { method: "POST", body: "{" }), params());
    expect(bad.status).toBe(400);
    expect(await bad.json()).toEqual({ ok: false, reason: "bad_request" });

    const missing = await submissionsPost(post({ revision_id: REV }), params());
    expect(missing.status).toBe(400);
    expect(await missing.json()).toEqual({ ok: false, reason: "preflight_digest_required" });
    expect(db.queryRows).not.toHaveBeenCalled();
    expect(pub.submitOwnedWork).not.toHaveBeenCalled();
  });

  it("对象绑定失败 403 且无任何表读取", async () => {
    auth.verifyStudioWorkActor.mockResolvedValueOnce({ ok: false, reason: "forbidden" });
    const res = await submissionsPost(post(FULL_BODY), params());
    expect(res.status).toBe(403);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ ok: false, reason: "forbidden" });
    expect(db.queryRows).not.toHaveBeenCalled();
  });

  it("预检摘要过期 409 携带 current_preflight_digest 与 blocking", async () => {
    const digest = await digestFor(3);
    db.queryRows.mockResolvedValueOnce([]); // 同键快照
    queuePreflight(3);
    const res = await submissionsPost(post({ ...FULL_BODY, preflight_digest: "c".repeat(64) }), params());
    expect(res.status).toBe(409);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const body = await res.json() as { ok?: boolean; reason?: string; current_preflight_digest?: string; blocking?: string[] };
    expect(body).toMatchObject({ ok: false, reason: "preflight_stale", current_preflight_digest: digest, blocking: [] });
    expect(pub.submitOwnedWork).not.toHaveBeenCalled();
  });

  it("正向 200 返回真实投稿快照回执与 no-store", async () => {
    const digest = await digestFor(3);
    db.queryRows.mockResolvedValueOnce([]);
    queuePreflight(3);
    db.queryRows.mockResolvedValueOnce([]);
    db.queryRows.mockResolvedValueOnce(snapshotRow());
    const res = await submissionsPost(post({ ...FULL_BODY, preflight_digest: digest }), params());
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toMatchObject({
      ok: true, work_id: WID, revision_id: REV, revision_no: 3, status: "submitted",
      state: "submitted", formal: true, replayed: false, preflight_digest: digest, idempotency_key: IDEM,
      submission: { snapshot_id: SNAP, publication_eligible: false, gaps: [] },
    });
    expect(pub.submitOwnedWork).toHaveBeenCalledWith(WID, REV, ACTOR, { snapshotId: snapshotIdForKey(IDEM) });
  });

  it("GET 守卫拒绝/no-store、无会话 401、正向投影 200", async () => {
    routeAccess.guard.mockResolvedValueOnce(new Response(JSON.stringify({ ok: false, reason: "forbidden" }), { status: 403 }));
    const denied = await submissionsGet(new Request("http://test.invalid/s"), params());
    expect(denied.status).toBe(403);
    expect(denied.headers.get("cache-control")).toBe("no-store");
    routeAccess.session.mockResolvedValueOnce(null);
    const anon = await submissionsGet(new Request("http://test.invalid/s"), params());
    expect(anon.status).toBe(401);

    db.queryRows
      .mockResolvedValueOnce([{ revision_id: REV, revision_no: 3, title: "金泽水网", status: "draft" }])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([]);
    const ok = await submissionsGet(new Request("http://test.invalid/s"), params());
    expect(ok.status).toBe(200);
    expect(ok.headers.get("cache-control")).toBe("no-store");
    expect(await ok.json()).toMatchObject({ ok: true, work_id: WID, returned_revision: null });
  });
});

describe("旧 /api/works/:id/submit 对 Studio 作品的分流（02-05）", () => {
  it("无会话 401；判定归属查询失败 503", async () => {
    routeAccess.session.mockResolvedValueOnce(null);
    const anon = await legacySubmitPost(post(FULL_BODY), params());
    expect(anon.status).toBe(401);
    db.queryRows.mockRejectedValueOnce(new Error("db down"));
    const fail = await legacySubmitPost(post(FULL_BODY), params());
    expect(fail.status).toBe(503);
    expect(await fail.json()).toEqual({ ok: false, reason: "submission_unavailable" });
  });

  it("Studio 作品：异主/operator 403，且不解析请求体、不调用 canAccess 旁路", async () => {
    routeAccess.operator.mockReturnValue(true);
    db.queryRows.mockResolvedValueOnce([{ ok: 1 }]); // isStudioOwnedWork = true
    auth.verifyStudioWorkActor.mockResolvedValueOnce({ ok: false, reason: "forbidden" });
    const res = await legacySubmitPost(new Request("http://test.invalid/works/submit", { method: "POST" }), params());
    expect(res.status).toBe(403);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ ok: false, reason: "forbidden" });
    expect(routeAccess.allowed).not.toHaveBeenCalled();
    expect(pub.submitWork).not.toHaveBeenCalled();
    expect(pub.submitOwnedWork).not.toHaveBeenCalled();
  });

  it("Studio 作品：空体不再默认 latest → 400 revision_id_required，零提交", async () => {
    db.queryRows.mockResolvedValueOnce([{ ok: 1 }]);
    const res = await legacySubmitPost(new Request("http://test.invalid/works/submit", { method: "POST" }), params());
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, reason: "revision_id_required" });
    expect(pub.submitOwnedWork).not.toHaveBeenCalled();
    expect(pub.submitWork).not.toHaveBeenCalled();
  });

  it("Studio 作品：仅有 revision_id 而无预检摘要 → 400 preflight_digest_required，零提交", async () => {
    db.queryRows.mockResolvedValueOnce([{ ok: 1 }]);
    const res = await legacySubmitPost(post({ revision_id: REV }), params());
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, reason: "preflight_digest_required" });
    expect(pub.submitOwnedWork).not.toHaveBeenCalled();
    expect(db.queryRows).toHaveBeenCalledTimes(1);
  });

  it("Studio 作品：严格请求进入同一受控链路，修订绑定失败 409 且不提交", async () => {
    db.queryRows.mockResolvedValueOnce([{ ok: 1 }]);
    auth.verifyStudioWorkActor
      .mockResolvedValueOnce({ ok: true, workId: WID, ownerUserId: ACTOR, projectId: PROJECT }) // 路由前置绑定
      .mockResolvedValueOnce({ ok: false, reason: "revision_not_bound" }); // submitStudioWork 绑定
    const res = await legacySubmitPost(post(FULL_BODY), params());
    expect(res.status).toBe(409);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ ok: false, reason: "revision_not_bound" });
    expect(auth.verifyStudioWorkActor).toHaveBeenCalledTimes(2);
    expect(pub.submitOwnedWork).not.toHaveBeenCalled();
  });

  it("历史 editorial 作品（未绑定 studio.projects）保持兼容：空体绑定最新修订并 200", async () => {
    db.queryRows.mockResolvedValueOnce([]); // 非 Studio 作品
    pub.submitWork.mockResolvedValueOnce({ ok: true, work_id: WID, revision_id: REV, status: "submitted" });
    const res = await legacySubmitPost(new Request("http://test.invalid/works/submit", { method: "POST" }), params());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, work_id: WID, revision_id: REV, status: "submitted" });
    expect(routeAccess.allowed).toHaveBeenCalledWith("publication.works", WID, ACTOR, false);
    expect(pub.submitWork).toHaveBeenCalledWith(WID, undefined, ACTOR);
  });

  it("历史 editorial 作品：非法 JSON 400，无权限 403，非可投稿修订 409", async () => {
    db.queryRows.mockResolvedValueOnce([]);
    const bad = await legacySubmitPost(new Request("http://test.invalid/w", { method: "POST", body: "{" }), params());
    expect(bad.status).toBe(400);
    expect(await bad.json()).toEqual({ ok: false, reason: "bad_request" });

    routeAccess.allowed.mockResolvedValueOnce(false);
    db.queryRows.mockResolvedValueOnce([]);
    const denied = await legacySubmitPost(post({ revision_id: REV }), params());
    expect(denied.status).toBe(403);
    expect(pub.submitWork).not.toHaveBeenCalled();

    db.queryRows.mockResolvedValueOnce([]);
    pub.submitWork.mockResolvedValueOnce({ ok: false, reason: "revision_not_submittable" });
    const conflict = await legacySubmitPost(post({ revision_id: REV }), params());
    expect(conflict.status).toBe(409);
    expect(await conflict.json()).toEqual({ ok: false, reason: "revision_not_submittable" });
  });
});

describe("STC-06 Batch-08 定点整改源码约束（02-03/02-05/02-06）", () => {
  const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

  it("StudioWorkbench 交付提交改走受控 /submissions，并携带预检摘要、幂等键与显式确认", () => {
    const wb = read("apps/web/app/studio/StudioWorkbench.tsx");
    expect(wb).toContain("/api/studio/works/${encodeURIComponent(savedWork.workId)}/submissions");
    expect(wb).not.toContain("/api/works/${encodeURIComponent(savedWork.workId)}/submit");
    expect(wb).toContain("preflight_digest: serverPreflight.preflight_digest");
    expect(wb).toContain("idempotency_key: idempotencyKey");
    expect(wb).toContain("confirmed: true");
    expect(wb).toContain("preflight_stale");
    expect(wb).toContain("!serverPreflight.submit_ready");
    expect(wb).toContain("!serverPreflight.is_latest");
    expect(wb).toContain("投稿快照回执");
    expect(wb).toContain("publication_eligible");
  });

  it("StudioWorkbench 读取投稿/裁决投影并给出退修补改新修订导航", () => {
    const wb = read("apps/web/app/studio/StudioWorkbench.tsx");
    expect(wb).toContain("/api/studio/works/${encodeURIComponent(workId)}/submissions");
    expect(wb).toContain("returned_revision");
    expect(wb).toContain("退修：修订");
    expect(wb).toContain("前往创作阶段补改新修订");
    expect(wb).toContain("被退修订与旧裁决保持不变");
    expect(wb).toContain("重新读取服务端预检");
  });

  it("StudioWorkbench 局部改稿接入 rewrite-decisions 独立用户决定（不再只直调 rewrite-beat）", () => {
    const wb = read("apps/web/app/studio/StudioWorkbench.tsx");
    expect(wb).toContain("/rewrite-decisions");
    expect(wb).toContain('decideRewrite("accept")');
    expect(wb).toContain('decideRewrite("reject"');
    expect(wb).toContain("source_revision_id");
    expect(wb).toContain("operation_id = crypto.randomUUID()");
    expect(wb).toContain("采纳并保留当前修订（不增版）");
    expect(wb).toContain("放弃改动并回退到上一版为新草稿");
    expect(wb).toContain("暂缓改稿");
  });

  it("旧 submit 路由对 Studio 作品分流到受控逻辑，保留 legacy 兼容分支", () => {
    const route = read("apps/web/app/api/works/[id]/submit/route.ts");
    expect(route).toContain("isStudioOwnedWork");
    expect(route).toContain("parseStudioSubmissionRequest");
    expect(route).toContain("submitStudioWork");
    expect(route).toContain("历史 editorial 作品");
    const branchAt = route.indexOf("// 历史 editorial 作品");
    expect(branchAt).toBeGreaterThan(0);
    const studioBranch = route.slice(route.indexOf("if (studioOwned)"), branchAt);
    expect(studioBranch).not.toContain("canAccess(");
    expect(studioBranch).toContain("verifyStudioWorkActor");
    const legacyBranch = route.slice(branchAt);
    expect(legacyBranch).toContain("submitWork(id, revisionId, session.uid)");
  });

  it("受控投稿路由与裁决投影均为 no-store，且未新增建表/写入预检", () => {
    const route = read("apps/web/app/api/studio/works/[id]/submissions/route.ts");
    expect(route).toContain("\"cache-control\": \"no-store\"");
    expect(route).toContain("guardRoute(params, \"publication.works\", true)");
    expect(route).toContain("readWorkSubmissionState");
    expect(route).not.toMatch(/insert\s+into/i);
    const preflight = read("apps/web/lib/studio-delivery-preflight.ts");
    expect(preflight).toContain("preflight_digest");
    expect(preflight).toContain("checked_at");
    expect(preflight).toContain("dependencies");
    expect(preflight).not.toMatch(/insert\s+into|update\s+\w+\s+set/i);
    expect(preflight).toContain("预检通过不替代发布资格");
  });
});
