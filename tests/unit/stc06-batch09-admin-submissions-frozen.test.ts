import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const db = vi.hoisted(() => ({ queryRows: vi.fn(), queryValue: vi.fn() }));
const auth = vi.hoisted(() => ({ getSessionUser: vi.fn(), signDatabaseSessionToken: vi.fn() }));

vi.mock("@mohen/data-access", () => db);
vi.mock("../../apps/web/lib/auth", () => ({
  OPERATOR_COOKIE: "mohen_op",
  getSessionUser: auth.getSessionUser,
  signDatabaseSessionToken: auth.signDatabaseSessionToken,
}));

import { listAdminSubmissionQueue, readAdminSubmissionDetail } from "../../apps/web/lib/admin-submissions";
import { formalDecide } from "../../apps/web/lib/formal-publication-chain";
import { GET as listGet } from "../../apps/web/app/api/admin/submissions/route";
import { GET as detailGet } from "../../apps/web/app/api/admin/submissions/[id]/route";

const WORK = "667253ab-c080-4434-ab47-d626636116aa";
const REV_A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const REV_B = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const SNAP_A = "11111111-1111-4111-8111-111111111111";
const SNAP_B = "22222222-2222-4222-8222-222222222222";
const LEGACY_WORK = "01168ebf-c0c1-42ce-ab55-c0adbe909f60";

function formalRow(overrides: Record<string, unknown> = {}) {
  return {
    work_id: WORK, revision_id: REV_A, revision_no: "17", created_at: "2026-12-23T12:49:01.646849+00",
    title: "金泽水网", content: "{\"beats\":[]}", status: "submitted", content_hash: "hash-17",
    artifact_revision: "artifact-1", knowledge_gate_audit_id: "gate-audit-1", submitted_by: "stc06.qa@mohen.test",
    snapshot_id: SNAP_A, submission_id: SNAP_A, revision_status: "submitted",
    submission_content_hash: "hash-17", ...overrides,
  };
}

function legacyRow(overrides: Record<string, unknown> = {}) {
  return {
    work_id: LEGACY_WORK, revision_id: REV_B, revision_no: "2", title: "历史作品",
    content: "{\"legacy\":true}", created_at: "2026-12-20T08:00:00+00", status: "submitted", ...overrides,
  };
}

function makeReq(url: string) {
  return {
    cookies: { get: () => ({ value: "sess" }) },
    nextUrl: new URL(url, "https://mohen.example"),
  } as never;
}

const params = (id: string) => ({ params: Promise.resolve({ id }) });

beforeEach(() => {
  vi.resetAllMocks();
  db.queryRows.mockResolvedValue([]);
  auth.getSessionUser.mockResolvedValue({ uid: "2029d87a-8222-468e-94a2-dced6d5ed81d", r: ["operator", "reviewer"], email: "qa@mohen.test" });
});

describe("STC-06 Batch-09 API §15.1 投稿队列（冻结快照 + 历史投稿，只读）", () => {
  it("limit / source 非法直接 400，不查库", async () => {
    expect(await listAdminSubmissionQueue({ actorUserId: "u1", limit: "0" })).toEqual({ ok: false, status: 400, reason: "invalid_limit" });
    expect(await listAdminSubmissionQueue({ actorUserId: "u1", limit: "51" })).toEqual({ ok: false, status: 400, reason: "invalid_limit" });
    expect(await listAdminSubmissionQueue({ actorUserId: "u1", limit: "abc" })).toEqual({ ok: false, status: 400, reason: "invalid_limit" });
    expect(await listAdminSubmissionQueue({ actorUserId: "u1", source: "canceled" })).toEqual({ ok: false, status: 400, reason: "invalid_source" });
    expect(db.queryRows).not.toHaveBeenCalled();
  });

  it("非法游标 400 invalid_cursor；跨账号或筛选口径变化的游标 409 cursor_reset_required", async () => {
    expect(await listAdminSubmissionQueue({ actorUserId: "u1", cursor: "!!!not-base64!!!" }))
      .toEqual({ ok: false, status: 400, reason: "invalid_cursor" });
    const foreign = Buffer.from(JSON.stringify({
      v: 1, scope: "operator:other", source: "all",
      after: { created_at: "2026-12-23T12:49:01.646849+00", work_id: WORK, revision_id: REV_A },
    }), "utf8").toString("base64url");
    expect(await listAdminSubmissionQueue({ actorUserId: "u1", cursor: foreign }))
      .toEqual({ ok: false, status: 409, reason: "cursor_reset_required" });
    const ownAll = Buffer.from(JSON.stringify({
      v: 1, scope: "operator:u1", source: "all",
      after: { created_at: "2026-12-23T12:49:01.646849+00", work_id: WORK, revision_id: REV_A },
    }), "utf8").toString("base64url");
    expect(await listAdminSubmissionQueue({ actorUserId: "u1", cursor: ownAll, source: "formal" }))
      .toEqual({ ok: false, status: 409, reason: "cursor_reset_required" });
    expect(db.queryRows).not.toHaveBeenCalled();
  });

  it("合并冻结快照与历史投稿：来源类型、真实 submission_id 与绑定字段如实投影，不伪造历史快照", async () => {
    db.queryRows.mockImplementation((sql: string) => {
      const s = String(sql);
      if (s.includes("studio.submission_snapshots")) return Promise.resolve([formalRow()]);
      return Promise.resolve([legacyRow()]);
    });
    const r = await listAdminSubmissionQueue({ actorUserId: "u1" });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.items).toHaveLength(2);
    expect(r.submissions).toEqual(r.items);
    expect(r.source).toBe("all");
    expect(r.page).toEqual({ limit: 20, has_more: false, next_cursor: null });
    // 按提交时间倒序：Studio 快照 12-23 在历史投稿 12-20 前。
    expect(r.items[0]).toMatchObject({
      work_id: WORK, revision_id: REV_A, source_type: "studio_snapshot", formal: true,
      submission_id: SNAP_A, submission_bound: true, submission_content_hash: "hash-17",
    });
    expect(r.items[1]).toMatchObject({
      work_id: LEGACY_WORK, revision_id: REV_B, source_type: "legacy_submission", formal: false,
      submission_id: null, submission_bound: false, submission_content_hash: null,
    });
    const sqls = db.queryRows.mock.calls.map((c) => String(c[0]));
    const formalSql = sqls.find((s) => s.includes("studio.submission_snapshots"));
    expect(formalSql).toContain("not exists");
    expect(formalSql).toContain("publication.editorial_decisions");
    const legacySql = sqls.find((s) => s.includes("pr.status = 'submitted'"));
    expect(legacySql).toContain("formal_revision_id");
    for (const s of sqls) expect(s).not.toMatch(/\b(insert|update|delete)\b/i);
  });

  it("source=formal / legacy 只查询对应来源；limit 截断时返回 next_cursor 且续页不重不漏", async () => {
    db.queryRows.mockImplementation((sql: string) => {
      const s = String(sql);
      if (s.includes("studio.submission_snapshots")) return Promise.resolve([formalRow()]);
      return Promise.resolve([legacyRow()]);
    });
    const formalOnly = await listAdminSubmissionQueue({ actorUserId: "u1", source: "formal" });
    expect(formalOnly.ok).toBe(true);
    if (formalOnly.ok) {
      expect(formalOnly.items.every((i) => i.source_type === "studio_snapshot")).toBe(true);
      expect(db.queryRows).toHaveBeenCalledTimes(1);
    }
    db.queryRows.mockClear();
    const legacyOnly = await listAdminSubmissionQueue({ actorUserId: "u1", source: "legacy" });
    expect(legacyOnly.ok).toBe(true);
    if (legacyOnly.ok) {
      expect(legacyOnly.items.every((i) => i.source_type === "legacy_submission")).toBe(true);
      expect(db.queryRows).toHaveBeenCalledTimes(1);
    }

    db.queryRows.mockClear();
    db.queryRows.mockImplementation((sql: string) => {
      const s = String(sql);
      if (s.includes("studio.submission_snapshots")) return Promise.resolve([formalRow()]);
      return Promise.resolve([legacyRow()]);
    });
    const page1 = await listAdminSubmissionQueue({ actorUserId: "u1", limit: 1 });
    expect(page1.ok).toBe(true);
    if (!page1.ok) return;
    expect(page1.items).toHaveLength(1);
    expect(page1.page.has_more).toBe(true);
    expect(page1.page.next_cursor).toBeTruthy();
    const page2 = await listAdminSubmissionQueue({ actorUserId: "u1", limit: 1, cursor: page1.page.next_cursor });
    expect(page2.ok).toBe(true);
    if (!page2.ok) return;
    expect(page2.items).toHaveLength(1);
    expect(page2.items[0].revision_id).toBe(REV_B);
    expect(page2.page.has_more).toBe(false);
    expect(page2.page.next_cursor).toBeNull();
  });

  it("读库失败返回 503 submissions_unavailable", async () => {
    db.queryRows.mockRejectedValue(new Error("db down"));
    expect(await listAdminSubmissionQueue({ actorUserId: "u1" }))
      .toEqual({ ok: false, status: 503, reason: "submissions_unavailable" });
  });
});

describe("STC-06 Batch-09 API §15.1 投稿详情（精确冻结对象，无 200/null 回退）", () => {
  function mockDetail(o: {
    works?: unknown[]; formal?: unknown[]; decision?: unknown[]; legacy?: unknown[]; legacyDecision?: unknown[];
  }) {
    db.queryRows.mockImplementation((sql: string) => {
      const s = String(sql);
      if (s.includes("from publication.works where work_id")) return Promise.resolve(o.works ?? [{ ok: 1 }]);
      if (s.includes("from studio.submission_snapshots ss")) return Promise.resolve(o.formal ?? []);
      if (s.includes("from publication.editorial_decisions d")) return Promise.resolve(o.decision ?? []);
      if (s.includes("and pr.status = 'submitted'")) return Promise.resolve(o.legacy ?? []);
      if (s.includes("from control.work_publication_decisions")) return Promise.resolve(o.legacyDecision ?? []);
      return Promise.resolve([]);
    });
  }

  it("非法 UUID 参数直接 400，不查库", async () => {
    expect(await readAdminSubmissionDetail({ workId: "bad" })).toEqual({ ok: false, status: 400, reason: "invalid_work_id" });
    expect(await readAdminSubmissionDetail({ workId: WORK, revisionId: "bad" }))
      .toEqual({ ok: false, status: 400, reason: "invalid_revision_id" });
    expect(await readAdminSubmissionDetail({ workId: WORK, submissionId: "bad" }))
      .toEqual({ ok: false, status: 400, reason: "invalid_submission_id" });
    expect(db.queryRows).not.toHaveBeenCalled();
  });

  it("作品不存在返回 404 not_found（不以 200/null）", async () => {
    mockDetail({ works: [] });
    expect(await readAdminSubmissionDetail({ workId: WORK })).toEqual({ ok: false, status: 404, reason: "not_found" });
  });

  it("正式项未裁决：返回快照精确绑定且可裁决动作 = approved/changes_requested/rejected", async () => {
    mockDetail({ formal: [formalRow()], decision: [] });
    const r = await readAdminSubmissionDetail({ workId: WORK, revisionId: REV_A, submissionId: SNAP_A });
    expect(r.ok).toBe(true);
    if (!r.ok || "status" in r) return;
    expect(r.source_type).toBe("studio_snapshot");
    expect(r.formal).toBe(true);
    expect(r.submission_id).toBe(SNAP_A);
    expect(r.submission_bound).toBe(true);
    expect(r.submission).toMatchObject({
      snapshot_id: SNAP_A, work_id: WORK, revision_id: REV_A, revision_no: "17",
      content_hash: "hash-17", artifact_revision: "artifact-1",
      knowledge_gate_audit_id: "gate-audit-1", submitted_by: "stc06.qa@mohen.test",
    });
    expect(r.revision).toMatchObject({ revision_id: REV_A, work_id: WORK, revision_no: "17" });
    expect(r.decision).toBeNull();
    expect(r.approvable).toBe(true);
    expect(r.actions).toEqual(["approved", "changes_requested", "rejected"]);
    expect(r.note).toContain("只读");
    const sqls = db.queryRows.mock.calls.map((c) => String(c[0]));
    for (const s of sqls) expect(s).not.toMatch(/\b(insert|update|delete)\b/i);
  });

  it("正式项已裁决：回读决定与权利缺口，approvable=false、actions 为空（不再显示为可批准）", async () => {
    mockDetail({
      formal: [formalRow()],
      decision: [{
        decision_id: "d-1", decision: "CHANGES_REQUESTED", notes: "引用不足", created_at: "2026-12-24T00:00:00+00",
        operator_id: "peer@mohen.test", content_hash: "hash-17", artifact_revision: "artifact-1",
        knowledge_gate_audit_id: "gate-audit-1", submission_snapshot_id: SNAP_A,
        rights_gaps: JSON.stringify([{ code: "media_rights_unverified" }, "display_rights_missing"]),
      }],
    });
    const r = await readAdminSubmissionDetail({ workId: WORK, submissionId: SNAP_A });
    expect(r.ok).toBe(true);
    if (!r.ok || "status" in r) return;
    expect(r.decision).toMatchObject({
      decision_id: "d-1", decision: "CHANGES_REQUESTED", notes: "引用不足", submission_snapshot_id: SNAP_A,
      rights_gaps: ["media_rights_unverified", "display_rights_missing"],
    });
    expect(r.approvable).toBe(false);
    expect(r.actions).toEqual([]);
  });

  it("多快照且未带精确引用 → 409 ambiguous_submission_refs；引用与对象不匹配 → 409 binding_mismatch", async () => {
    const second = formalRow({ revision_id: REV_B, snapshot_id: SNAP_B, submission_id: SNAP_B, revision_no: "16" });
    mockDetail({ formal: [formalRow(), second], decision: [] });
    expect(await readAdminSubmissionDetail({ workId: WORK }))
      .toEqual({ ok: false, status: 409, reason: "ambiguous_submission_refs" });
    mockDetail({ formal: [formalRow({ revision_id: REV_A, snapshot_id: SNAP_B, submission_id: SNAP_B }), second], decision: [] });
    expect(await readAdminSubmissionDetail({ workId: WORK, revisionId: REV_A, submissionId: SNAP_A }))
      .toEqual({ ok: false, status: 409, reason: "binding_mismatch" });
    mockDetail({ formal: [formalRow()], decision: [] });
    expect(await readAdminSubmissionDetail({ workId: WORK, revisionId: REV_B, submissionId: SNAP_A }))
      .toEqual({ ok: false, status: 409, reason: "binding_mismatch" });
  });

  it("历史投稿项：不伪造正式快照字段，submission=null、submission_bound=false；已裁决则不可批准", async () => {
    mockDetail({ formal: [], legacy: [legacyRow()], legacyDecision: [] });
    const r = await readAdminSubmissionDetail({ workId: LEGACY_WORK });
    expect(r.ok).toBe(true);
    if (!r.ok || "status" in r) return;
    expect(r.source_type).toBe("legacy_submission");
    expect(r.formal).toBe(false);
    expect(r.submission).toBeNull();
    expect(r.submission_id).toBeNull();
    expect(r.submission_bound).toBe(false);
    expect(r.revision.revision_id).toBe(REV_B);
    expect(r.decision).toBeNull();
    expect(r.approvable).toBe(true);

    mockDetail({
      formal: [],
      legacy: [legacyRow()],
      legacyDecision: [{
        decision: "APPROVED", reviewer: "reviewer@mohen.test", note: "历史批准", reviewed_at: "2026-12-21T00:00:00+00",
      }],
    });
    const decided = await readAdminSubmissionDetail({ workId: LEGACY_WORK, revisionId: REV_B });
    expect(decided.ok).toBe(true);
    if (!decided.ok || "status" in decided) return;
    expect(decided.decision).toMatchObject({
      decision: "APPROVED", notes: "历史批准", operator_id: "reviewer@mohen.test",
      decision_id: null, content_hash: null, submission_snapshot_id: null, rights_gaps: [],
    });
    expect(decided.approvable).toBe(false);
    expect(decided.actions).toEqual([]);
  });

  it("历史项带 submission_id / 错修订 / 多候选 / 无已投稿修订均明确拒绝", async () => {
    mockDetail({ formal: [], legacy: [legacyRow()] });
    expect(await readAdminSubmissionDetail({ workId: LEGACY_WORK, submissionId: SNAP_A }))
      .toEqual({ ok: false, status: 409, reason: "binding_mismatch" });
    expect(await readAdminSubmissionDetail({ workId: LEGACY_WORK, revisionId: REV_A }))
      .toEqual({ ok: false, status: 409, reason: "binding_mismatch" });
    mockDetail({ formal: [], legacy: [legacyRow(), legacyRow({ revision_id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc" })] });
    expect(await readAdminSubmissionDetail({ workId: LEGACY_WORK }))
      .toEqual({ ok: false, status: 409, reason: "ambiguous_submission_refs" });
    mockDetail({ formal: [], legacy: [] });
    expect(await readAdminSubmissionDetail({ workId: LEGACY_WORK }))
      .toEqual({ ok: false, status: 404, reason: "not_found" });
  });

  it("读库失败返回 503 submission_detail_unavailable", async () => {
    db.queryRows.mockRejectedValue(new Error("db down"));
    expect(await readAdminSubmissionDetail({ workId: WORK }))
      .toEqual({ ok: false, status: 503, reason: "submission_detail_unavailable" });
  });
});

describe("STC-06 Batch-09 API §15.1 路由鉴权与错误映射", () => {
  it("GET /api/admin/submissions：未登录 401 login_required；非 operator 403 forbidden；均 no-store 且不查库", async () => {
    auth.getSessionUser.mockResolvedValue(null);
    const r1 = await listGet(makeReq("/api/admin/submissions"));
    expect(r1.status).toBe(401);
    expect(r1.headers.get("cache-control")).toBe("no-store");
    expect(await r1.json()).toEqual({ ok: false, reason: "login_required" });
    auth.getSessionUser.mockResolvedValue({ uid: "u1", r: ["member", "creator"], email: "c@mohen.test" });
    const r2 = await listGet(makeReq("/api/admin/submissions"));
    expect(r2.status).toBe(403);
    expect(await r2.json()).toEqual({ ok: false, reason: "forbidden" });
    expect(db.queryRows).not.toHaveBeenCalled();
  });

  it("GET /api/admin/submissions：operator 200 no-store；非法参数 400 无 requery_required；游标冲突 409 带 requery_required", async () => {
    db.queryRows.mockResolvedValue([formalRow()]);
    const ok = await listGet(makeReq("/api/admin/submissions?limit=5&source=formal"));
    expect(ok.status).toBe(200);
    expect(ok.headers.get("cache-control")).toBe("no-store");
    const json = (await ok.json()) as { ok: boolean; items: Array<{ source_type: string }>; page: { limit: number } };
    expect(json.ok).toBe(true);
    expect(json.page.limit).toBe(5);
    expect(json.items[0].source_type).toBe("studio_snapshot");

    const bad = await listGet(makeReq("/api/admin/submissions?limit=999"));
    expect(bad.status).toBe(400);
    expect(await bad.json()).toEqual({ ok: false, reason: "invalid_limit" });

    const foreign = Buffer.from(JSON.stringify({
      v: 1, scope: "operator:someone-else", source: "all",
      after: { created_at: "2026-12-23T12:49:01.646849+00", work_id: WORK, revision_id: REV_A },
    }), "utf8").toString("base64url");
    const conflict = await listGet(makeReq(`/api/admin/submissions?cursor=${foreign}`));
    expect(conflict.status).toBe(409);
    expect(await conflict.json()).toEqual({ ok: false, reason: "cursor_reset_required", requery_required: true });
  });

  it("GET /api/admin/submissions/:id：未登录 401、非 operator 403、非法 id 400、成功 200 no-store、错配 409 带 requery_required、不存在 404", async () => {
    auth.getSessionUser.mockResolvedValue(null);
    const anon = await detailGet(makeReq("/api/admin/submissions/x"), params(WORK));
    expect(anon.status).toBe(401);
    expect(anon.headers.get("cache-control")).toBe("no-store");

    auth.getSessionUser.mockResolvedValue({ uid: "u1", r: ["creator"], email: "c@mohen.test" });
    const forbidden = await detailGet(makeReq("/api/admin/submissions/x"), params(WORK));
    expect(forbidden.status).toBe(403);
    expect(db.queryRows).not.toHaveBeenCalled();

    auth.getSessionUser.mockResolvedValue({ uid: "u1", r: ["operator"], email: "op@mohen.test" });
    const bad = await detailGet(makeReq("/api/admin/submissions/x"), params("not-a-uuid"));
    expect(bad.status).toBe(400);
    expect(await bad.json()).toEqual({ ok: false, reason: "invalid_work_id" });

    db.queryRows.mockImplementation((sql: string) => {
      const s = String(sql);
      if (s.includes("from publication.works where work_id")) return Promise.resolve([{ ok: 1 }]);
      if (s.includes("from studio.submission_snapshots ss")) return Promise.resolve([formalRow()]);
      return Promise.resolve([]);
    });
    const ok = await detailGet(makeReq(`/api/admin/submissions/${WORK}?revision_id=${REV_A}&submission_id=${SNAP_A}`), params(WORK));
    expect(ok.status).toBe(200);
    expect(ok.headers.get("cache-control")).toBe("no-store");
    const det = (await ok.json()) as { ok: boolean; submission_id: string; approvable: boolean };
    expect(det.ok).toBe(true);
    expect(det.submission_id).toBe(SNAP_A);
    expect(det.approvable).toBe(true);
    const passedSql = db.queryRows.mock.calls.map((c) => c[1]);
    expect(passedSql[0]).toEqual({ wid: WORK });

    const mismatch = await detailGet(makeReq(`/api/admin/submissions/${WORK}?revision_id=${REV_B}&submission_id=${SNAP_A}`), params(WORK));
    expect(mismatch.status).toBe(409);
    expect(await mismatch.json()).toEqual({ ok: false, reason: "binding_mismatch", requery_required: true });

    db.queryRows.mockResolvedValue([]);
    const missing = await detailGet(makeReq(`/api/admin/submissions/${WORK}`), params(WORK));
    expect(missing.status).toBe(404);
    expect(await missing.json()).toEqual({ ok: false, reason: "not_found" });
  });
});

describe("STC-06 Batch-09 A-03-finding-3 自审按真实主体（同账号 / 同 Principal 跨账号）拒绝", () => {
  it("作者字符串不同但映射到同一 Principal（跨账号同人）仍拒绝且不触发裁决写入", async () => {
    db.queryRows.mockResolvedValueOnce([{
      creator_id: "creator-main@mohen.test", decision_id: null, decision: null,
      creator_uid: "2029d87a-8222-468e-94a2-dced6d5ed81d", creator_principal: "da1aa0a4-0000-4000-8000-000000000001",
      operator_uid: "8909fac2-62d1-4c93-a95b-586a95901b4a", operator_principal: "da1aa0a4-0000-4000-8000-000000000001",
    }]);
    expect(await formalDecide(REV_A, REV_A, "APPROVED", "operator-alt@mohen.test", "跨账号自审"))
      .toEqual({ ok: false, reason: "operator_conflict_self_review" });
    expect(db.queryRows).toHaveBeenCalledTimes(1);
    const sql = String(db.queryRows.mock.calls[0][0]);
    expect(sql).toContain("identity.principal_accounts");
    expect(sql).toContain("creator_principal");
    expect(sql).toContain("operator_principal");
    expect(sql).not.toContain("decide_editorial");
  });

  it("同 user_id 不同邮箱亦拒绝", async () => {
    db.queryRows.mockResolvedValueOnce([{
      creator_id: "creator@mohen.test", decision_id: null, decision: null,
      creator_uid: "2029d87a-8222-468e-94a2-dced6d5ed81d", creator_principal: null,
      operator_uid: "2029d87a-8222-468e-94a2-dced6d5ed81d", operator_principal: null,
    }]);
    expect(await formalDecide(REV_A, REV_A, "CHANGES_REQUESTED", "other@mohen.test", "同账号"))
      .toEqual({ ok: false, reason: "operator_conflict_self_review" });
    expect(db.queryRows).toHaveBeenCalledTimes(1);
  });

  it("不同真实主体放行进入正式裁决（decide_editorial），不被误伤", async () => {
    db.queryRows
      .mockResolvedValueOnce([{
        creator_id: "creator@mohen.test", decision_id: null, decision: null,
        creator_uid: "2029d87a-8222-468e-94a2-dced6d5ed81d", creator_principal: "da1aa0a4-0000-4000-8000-000000000001",
        operator_uid: "8909fac2-62d1-4c93-a95b-586a95901b4a", operator_principal: "a60ed09e-0000-4000-8000-000000000002",
      }])
      .mockResolvedValueOnce([{ result: JSON.stringify({ decision_id: "decision-ok", decision: "APPROVED" }) }]);
    const ok = await formalDecide(REV_A, REV_A, "APPROVED", "independent@mohen.test", "独立复核通过");
    expect(ok).toEqual({ ok: true, decisionId: "decision-ok", formal: true });
    expect(String(db.queryRows.mock.calls[1][0])).toContain("publication.decide_editorial");
  });
});

describe("STC-06 Batch-09 Admin 审核队列与冻结详情回读（源码约束）", () => {
  const src = readFileSync(resolve(process.cwd(), "apps/web/app/admin/AdminWorkbench.tsx"), "utf8");

  it("审核队列改读 /api/admin/submissions（API §15.1），不再调用旧的 /api/works/submitted 列表", () => {
    expect(src).toContain('apiFetch("/api/admin/submissions?limit=50&source=all")');
    expect(src).not.toContain("/api/works/submitted");
    expect(src).toContain("json.ok === true");
    expect(src).toContain("json.items ?? json.submissions");
  });

  it("详情按精确 work_id + revision_id(+submission_id) 读取，缺失精确修订时明确拒绝不自猜", () => {
    expect(src).toContain("/api/admin/submissions/${encodeURIComponent(workId)}?${qs.toString()}");
    expect(src).toContain('new URLSearchParams({ revision_id: revisionId })');
    expect(src).toContain('if (submissionId) qs.set("submission_id", submissionId)');
    expect(src).toContain("缺少精确 revision_id，不能读取投稿详情。");
    expect(src).toContain("ambiguous_submission_refs");
    expect(src).toContain("binding_mismatch");
    expect(src).toContain("not_found");
  });

  it("冻结详情如实区分 Studio 快照与历史投稿，不伪造快照字段，已裁决不再显示为可批准", () => {
    expect(src).toContain("冻结投稿详情（只读）");
    expect(src).toContain("读取冻结快照详情");
    expect(src).toContain("查看冻结投稿详情");
    expect(src).toContain("Studio 冻结投稿快照");
    expect(src).toContain("历史投稿（无正式快照）");
    expect(src).toContain("历史投稿（无可验证的正式投稿快照，不伪造）");
    expect(src).toContain("历史项未记录正式快照字段");
    expect(src).toContain("已退回/已裁决，不再显示为可批准");
    expect(src).toContain("尚无编辑裁决；等待独立 Reviewer 决定");
  });

  it("frontend 层不直接写编辑裁决/发布指针（仅调用既有治理路由）", () => {
    expect(src).toContain("/api/governance/gates/decisions");
    expect(src).not.toMatch(/insert\s+into\s+publication\.editorial_decisions/i);
    expect(src).not.toMatch(/insert\s+into\s+publication\.published_pointers/i);
    expect(src).not.toMatch(/update\s+publication\.published_pointers/i);
  });
});
