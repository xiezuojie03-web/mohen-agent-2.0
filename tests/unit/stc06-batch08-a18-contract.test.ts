import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

// STC-06 Batch-08 A18 / WP-G1-08·WP-G1-10：改稿决定的独立采纳/拒绝（API-079）、
// restore/fork 严格外部 CAS 与幂等键（S04-F03.a/b）、写入的服务级对象绑定（S04-F02.a）、
// 以及精确单修订只读 GET（API-044）。全部为隔离反例/正例，不连生产、不调 Provider。
const m = vi.hoisted(() => ({
  queryRows: vi.fn(),
  queryValue: vi.fn(),
  run: vi.fn(),
  getSession: vi.fn(),
  guardRoute: vi.fn(),
  verifyStudioWorkActor: vi.fn(),
  forkWorkRevision: vi.fn(),
}));
vi.mock("../../packages/data-access/src/index.mjs", () => ({
  queryRows: m.queryRows,
  queryValue: m.queryValue,
  run: m.run,
  createPrivateOriginalRepository: vi.fn(),
  createPrivateTextReadingRepository: vi.fn(),
  getNodePgPool: vi.fn(),
}));
vi.mock("../../apps/web/lib/session", () => ({ getSession: m.getSession }));
vi.mock("../../apps/web/lib/guard", () => ({ guardRoute: m.guardRoute }));
vi.mock("../../apps/web/lib/studio-object-authorization", () => ({ verifyStudioWorkActor: m.verifyStudioWorkActor }));
vi.mock("../../apps/web/lib/publication", () => ({ forkWorkRevision: m.forkWorkRevision }));

import { parseForkRevisionParams } from "../../apps/web/lib/studio-revision-params";
import { POST as rewriteDecisions } from "../../apps/web/app/api/studio/works/[id]/rewrite-decisions/route";
import { GET as revisionRead } from "../../apps/web/app/api/studio/works/[id]/revisions/[rev]/route";
import { reviseBeat } from "../../apps/web/lib/studio-director";

const WID = "11111111-1111-4111-8111-111111111111";
const REV = "22222222-2222-4222-8222-222222222222";
const PREV = "33333333-3333-4333-8333-333333333333";
const OP = "44444444-4444-4444-8444-444444444444";
const context = (rev = "2") => ({ params: Promise.resolve({ id: WID, rev }) });
const post = (body: unknown) => new Request("http://localhost/decision", {
  method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
});

beforeEach(() => {
  for (const fn of Object.values(m)) fn.mockReset();
  m.guardRoute.mockResolvedValue(null);
  m.getSession.mockResolvedValue({ uid: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" });
  m.verifyStudioWorkActor.mockResolvedValue({ ok: true, workId: WID, ownerUserId: "owner", projectId: "p" });
  m.forkWorkRevision.mockResolvedValue({ ok: true, revisionId: OP, revisionNo: 4 });
});

describe("严格 restore/fork 参数（S04-F03.a/b）", () => {
  it("接受显式来源、CAS 期望版本与幂等键", () => {
    expect(parseForkRevisionParams({ source_revision_id: PREV, expected_revision_no: 3, operation_id: OP }))
      .toEqual({ ok: true, expectedRevisionNo: 3, operationId: OP, sourceRevisionId: PREV });
    expect(parseForkRevisionParams({ expected_revision_no: 0, operation_id: OP.toUpperCase() }))
      .toEqual({ ok: true, expectedRevisionNo: 0, operationId: OP });
  });

  it("拒绝缺版本、缺幂等键、非法输入与未知字段", () => {
    expect(parseForkRevisionParams({ operation_id: OP })).toEqual({ ok: false, reason: "expected_revision_no_required" });
    expect(parseForkRevisionParams({ expected_revision_no: 3 })).toEqual({ ok: false, reason: "operation_id_required" });
    expect(parseForkRevisionParams({ expected_revision_no: -1, operation_id: OP })).toEqual({ ok: false, reason: "invalid_expected_revision_no" });
    expect(parseForkRevisionParams({ expected_revision_no: 1.5, operation_id: OP })).toEqual({ ok: false, reason: "invalid_expected_revision_no" });
    expect(parseForkRevisionParams({ expected_revision_no: 3, operation_id: "op" })).toEqual({ ok: false, reason: "invalid_operation_id" });
    expect(parseForkRevisionParams({ expected_revision_no: 3, operation_id: OP, source_revision_id: "x" })).toEqual({ ok: false, reason: "invalid_source_revision_id" });
    expect(parseForkRevisionParams({ expected_revision_no: 3, operation_id: OP, extra: 1 })).toEqual({ ok: false, reason: "bad_request" });
  });
});

describe("API-079 改稿决定：独立采纳/拒绝（STD-C10）", () => {
  it("采纳绑定精确当前修订并返回独立决定回执（no-store）", async () => {
    m.queryRows.mockResolvedValueOnce([{ revision_id: REV, revision_no: 2 }])
      .mockResolvedValueOnce([{ revision_id: REV, revision_no: 2 }]);
    const res = await rewriteDecisions(post({ action: "accept", revision_id: REV, expected_revision_no: 2 }), context());
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({
      ok: true, decision: "accept", kept: true, work_id: WID, revision_id: REV, revision_no: 2,
    });
    expect(m.guardRoute).toHaveBeenCalledWith(expect.anything(), "publication.works", true);
    expect(m.verifyStudioWorkActor).toHaveBeenCalledWith(WID, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", REV);
    expect(m.forkWorkRevision).not.toHaveBeenCalled();
  });

  it("拒绝必须给出上一版、CAS 与幂等键，缺任一项返回 400 且不触碰数据", async () => {
    const cases: Array<[Record<string, unknown>, string]> = [
      [{ action: "reject", revision_id: REV }, "source_revision_id_required"],
      [{ action: "reject", revision_id: REV, source_revision_id: PREV }, "expected_revision_no_required"],
      [{ action: "reject", revision_id: REV, source_revision_id: PREV, expected_revision_no: 2 }, "operation_id_required"],
      [{ action: "reject", revision_id: REV, source_revision_id: REV, expected_revision_no: 2, operation_id: OP }, "invalid_source_revision_id"],
      [{ action: "accept" }, "revision_id_required"],
      [{ action: "accept", revision_id: "nope" }, "invalid_revision_id"],
      [{ action: "accept", revision_id: REV, source_revision_id: PREV }, "bad_request"],
      [{ action: "forget", revision_id: REV }, "invalid_action"],
      [{ action: "accept", revision_id: REV, unexpected: true }, "bad_request"],
    ];
    for (const [body, reason] of cases) {
      const res = await rewriteDecisions(post(body), context("2"));
      expect(res.status).toBe(400);
      expect((await res.json()).reason).toBe(reason);
    }
    expect(m.queryRows).not.toHaveBeenCalled();
    expect(m.forkWorkRevision).not.toHaveBeenCalled();
  });

  it("拒绝以精确上一版开新草稿并回读新修订号", async () => {
    m.queryRows.mockResolvedValueOnce([{ revision_id: REV, revision_no: 2 }])
      .mockResolvedValueOnce([{ revision_id: REV, revision_no: 2 }])
      .mockResolvedValueOnce([{ revision_id: PREV, revision_no: 1 }]);
    const res = await rewriteDecisions(post({
      action: "reject", revision_id: REV, source_revision_id: PREV, expected_revision_no: 2, operation_id: OP,
    }), context());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      ok: true, decision: "reject", kept: false, work_id: WID,
      rejected_revision_id: REV, source_revision_id: PREV, revision_id: OP, revision_no: 4,
    });
    expect(m.forkWorkRevision).toHaveBeenCalledWith(WID, {
      sourceRevisionId: PREV, expectedRevisionNo: 2, operationId: OP,
    });
  });

  it("fork 返回 ok:false 时不得以 200 或对象冒充 revision_id（旧 truthy 缺陷回归）", async () => {
    m.queryRows.mockResolvedValueOnce([{ revision_id: REV, revision_no: 2 }])
      .mockResolvedValueOnce([{ revision_id: REV, revision_no: 2 }])
      .mockResolvedValueOnce([{ revision_id: PREV, revision_no: 1 }]);
    m.forkWorkRevision.mockResolvedValueOnce({ ok: false, reason: "version_conflict", revisionNo: 3 });
    const res = await rewriteDecisions(post({
      action: "reject", revision_id: REV, source_revision_id: PREV, expected_revision_no: 2, operation_id: OP,
    }), context());
    expect(res.status).toBe(409);
    const body = await res.json();
    expect(body).toMatchObject({ ok: false, reason: "version_conflict", revision_no: 3 });
    expect(typeof body.revision_id).not.toBe("string");
  });

  it("非当前修订与 CAS 不匹配一律 409，不写任何新版本", async () => {
    m.queryRows.mockResolvedValueOnce([{ revision_id: PREV, revision_no: 1 }])
      .mockResolvedValueOnce([{ revision_id: REV, revision_no: 2 }]);
    const stale = await rewriteDecisions(post({ action: "accept", revision_id: PREV }), context());
    expect(stale.status).toBe(409);
    expect((await stale.json()).reason).toBe("revision_not_current");
    m.queryRows.mockResolvedValueOnce([{ revision_id: REV, revision_no: 2 }])
      .mockResolvedValueOnce([{ revision_id: REV, revision_no: 2 }]);
    const conflict = await rewriteDecisions(post({ action: "accept", revision_id: REV, expected_revision_no: 1 }), context());
    expect(conflict.status).toBe(409);
    expect((await conflict.json()).reason).toBe("version_conflict");
    expect(m.forkWorkRevision).not.toHaveBeenCalled();
  });

  it("上一版不存在时不 fork 并返回 409；对象绑定失败按 403/409 失败关闭", async () => {
    m.queryRows.mockResolvedValueOnce([{ revision_id: REV, revision_no: 2 }])
      .mockResolvedValueOnce([{ revision_id: REV, revision_no: 2 }])
      .mockResolvedValueOnce([]);
    const missing = await rewriteDecisions(post({
      action: "reject", revision_id: REV, source_revision_id: PREV, expected_revision_no: 2, operation_id: OP,
    }), context());
    expect(missing.status).toBe(409);
    expect((await missing.json()).reason).toBe("source_revision_not_found");
    expect(m.forkWorkRevision).not.toHaveBeenCalled();

    m.verifyStudioWorkActor.mockResolvedValueOnce({ ok: false, reason: "forbidden" });
    const foreign = await rewriteDecisions(post({ action: "accept", revision_id: REV }), context());
    expect(foreign.status).toBe(403);
    expect((await foreign.json()).reason).toBe("forbidden");
    m.verifyStudioWorkActor.mockResolvedValueOnce({ ok: false, reason: "revision_not_bound" });
    const wrongRev = await rewriteDecisions(post({ action: "accept", revision_id: REV }), context());
    expect(wrongRev.status).toBe(409);
    expect(m.queryRows).toHaveBeenCalledTimes(3);
  });
});

describe("API-044 精确单修订只读 GET", () => {
  it("按修订号或修订 ID 只读返回精确修订正文（Owner 本人，no-store）", async () => {
    m.queryRows.mockResolvedValueOnce([{
      revision_id: REV, revision_no: 2, title: "作品", status: "draft", created_at: "2026-12-27T00:00:00Z",
      content: { beats: [{ title: "第一章", narration: "有出处的旁白" }], plan: { angle: "角度" }, brief: "委托原话" },
      plan_brief: null,
    }]);
    const res = await revisionRead(new Request("http://localhost/rev"), context("2"));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.work_id).toBe(WID);
    expect(body.revision).toMatchObject({
      revisionId: REV, revisionNo: 2, title: "作品", bodyText: "第一章\n有出处的旁白",
      plan: { angle: "角度" }, brief: "委托原话",
    });
    expect(m.guardRoute).toHaveBeenCalledWith(expect.anything(), "publication.works", true);
    expect(String(m.queryRows.mock.calls[0][0])).toContain("w.owner_user_id=:'uid'::uuid");
  });

  it("非法修订标识 400、异主或不存在 404、不泄露内容", async () => {
    const bad = await revisionRead(new Request("http://localhost/rev"), context("1e2"));
    expect(bad.status).toBe(400);
    expect((await bad.json()).reason).toBe("invalid_revision");
    m.queryRows.mockResolvedValueOnce([]);
    const missing = await revisionRead(new Request("http://localhost/rev"), context(REV));
    expect(missing.status).toBe(404);
    expect((await missing.json()).reason).toBe("revision_not_found");
    const sql = String(m.queryRows.mock.calls[0][0]);
    expect(sql).toContain("w.owner_user_id=:'uid'::uuid");
    expect(sql).toContain("r.revision_id=:'rev'::uuid");
  });
});

describe("S04-F02.a 改稿服务自身对象绑定", () => {
  it("服务在读取修订前独立校验可信主体，绑定失败返回 forbidden 且零读取", async () => {
    m.verifyStudioWorkActor.mockResolvedValueOnce({ ok: false, reason: "forbidden" });
    const denied = await reviseBeat(WID, 1, [{ index: 0, patch: { narration: "改" } }], "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa");
    expect(denied).toMatchObject({ forbidden: true, revisionId: "" });
    expect(m.verifyStudioWorkActor).toHaveBeenCalledWith(WID, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa");
    expect(m.queryRows).not.toHaveBeenCalled();
  });

  it("未绑定用处保持旧调用兼容（不访问绑定、直接按 CAS 读修订）", async () => {
    m.queryRows.mockResolvedValueOnce([{ rid: REV, revision_no: 5, title: "t", description: "d", content: { beats: [] } }]);
    const result = await reviseBeat(WID, 1, [{ index: 0, patch: { narration: "改" } }]);
    expect(result).toEqual({ revisionId: "", revisionNo: 5, conflict: true });
    expect(m.verifyStudioWorkActor).not.toHaveBeenCalled();
  });
});

describe("路由与守卫源码约束", () => {
  const src = (path: string) => readFileSync(path, "utf8");
  it("改写/恢复/派生/旁白/单修订写入均按对象 Owner 放行并传可信主体", () => {
    expect(src("apps/web/app/api/studio/works/[id]/restore/route.ts"))
      .toContain('guardRoute(params, "publication.works", true)');
    expect(src("apps/web/app/api/studio/works/[id]/fork/route.ts"))
      .toContain("parseForkRevisionParams(input)");
    expect(src("apps/web/app/api/studio/works/[id]/rewrite-decisions/route.ts"))
      .toContain("verifyStudioWorkActor(id, session.uid, revisionId)");
    for (const path of [
      "apps/web/app/api/studio/works/[id]/narration/route.ts",
      "apps/web/app/api/studio/works/[id]/rewrite-beat/route.ts",
      "apps/web/app/api/studio/works/[id]/revisions/[rev]/route.ts",
    ]) {
      const code = src(path);
      expect(code).toContain("session.uid");
      expect(code).toContain('guardRoute(params, "publication.works", true)');
      expect(code).toContain('if (result.forbidden) return privateJson({ ok: false, reason: "forbidden" }, { status: 403 });');
    }
    expect(src("apps/web/app/api/studio/works/[id]/revisions/[rev]/route.ts"))
      .toContain("export async function GET(");
  });
});
