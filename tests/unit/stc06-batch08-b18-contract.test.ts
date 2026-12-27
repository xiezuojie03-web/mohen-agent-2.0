import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const db = vi.hoisted(() => ({ queryRows: vi.fn(), queryValue: vi.fn(), run: vi.fn() }));
const access = vi.hoisted(() => ({ guard: vi.fn(), session: vi.fn() }));
const auth = vi.hoisted(() => ({ verifyStudioWorkActor: vi.fn() }));
const compare = vi.hoisted(() => ({ compareExactWorkRevisions: vi.fn() }));
const director = vi.hoisted(() => ({ selectMediaCandidates: vi.fn() }));

vi.mock("@mohen/data-access", () => db);
vi.mock("../../apps/web/lib/guard", () => ({ guardRoute: access.guard }));
vi.mock("../../apps/web/lib/session", () => ({ getSession: access.session }));
vi.mock("../../apps/web/lib/studio-object-authorization", () => ({
  verifyStudioWorkActor: auth.verifyStudioWorkActor,
  canonicalActorId: (v: unknown) => typeof v === "string" ? v.toLowerCase() : null,
}));
vi.mock("../../apps/web/lib/admin-work-revision-compare", () => ({
  compareExactWorkRevisions: compare.compareExactWorkRevisions,
}));
vi.mock("../../apps/web/lib/studio-director", () => ({
  selectMediaCandidates: director.selectMediaCandidates,
}));

import { studioDeliveryPreflight } from "../../apps/web/lib/studio-delivery-preflight";
import { GET as preflightGet } from "../../apps/web/app/api/studio/works/[id]/preflight/route";
import { GET as compareGet } from "../../apps/web/app/api/studio/works/[id]/revisions/compare/route";
import { GET as candidatesGet } from "../../apps/web/app/api/studio/works/[id]/media-candidates/route";

const WID = "667253ab-c080-4434-ab47-d626636116aa";
const REV = "0edb7dd4-e929-49b6-96e2-8310d72e2908";
const BASE = "11111111-1111-4111-8111-111111111111";
const TARGET = "22222222-2222-4222-8222-222222222222";
const PROJECT = "ca12b00c-34df-4b15-a650-7876d3af69fe";
const PLAN = "33333333-3333-4333-8333-333333333333";
const ACTOR = "44444444-4444-4444-8444-444444444444";
const HEX = "a".repeat(64);
const params = () => ({ params: Promise.resolve({ id: WID }) });

function revisionRow(content: Record<string, unknown>, overrides: Record<string, unknown> = {}) {
  return [{
    revision_id: REV, revision_no: 3, title: "金泽水网", content: JSON.stringify(content),
    latest_revision_no: 4, ...overrides,
  }];
}

function happyQueries(content: Record<string, unknown> = {
  director_source: { plan_id: PLAN, selected: "A" }, content_hash: HEX,
}) {
  db.queryRows
    .mockResolvedValueOnce(revisionRow(content))
    .mockResolvedValueOnce([{ project_id: PROJECT }])
    .mockResolvedValueOnce([{ ok: 1 }])
    .mockResolvedValueOnce([{ gate_audit_id: "g4-audit" }])
    .mockResolvedValueOnce([{ gate_audit_id: "g5-projection" }])
    .mockResolvedValueOnce([{ ok: 1 }]);
}

function expectPrivate(response: Response, status: number) {
  expect(response.status).toBe(status);
  expect(response.headers.get("cache-control")).toBe("no-store");
}

beforeEach(() => {
  vi.resetAllMocks();
  access.guard.mockResolvedValue(null);
  access.session.mockResolvedValue({ uid: ACTOR, r: [] });
  auth.verifyStudioWorkActor.mockResolvedValue({ ok: true, workId: WID, ownerUserId: ACTOR, projectId: PROJECT });
  db.queryRows.mockResolvedValue([]);
  director.selectMediaCandidates.mockResolvedValue({ assets: [], note: "registered only" });
  compare.compareExactWorkRevisions.mockResolvedValue({
    ok: true, schema: "mohen.admin-work-revision-compare.v1", source: "publication_revision_truth_tables",
    work_id: WID,
    base: { revision_id: BASE, revision_no: "1" },
    target: { revision_id: TARGET, revision_no: "2" },
    diff: { title_changed: true },
  });
});

describe("STC-06 Batch-08 STD-D02 服务端交付预检投影（只读，不代判 Gate）", () => {
  it("非法 revision_id 直接拒绝且不触发任何查询", async () => {
    const result = await studioDeliveryPreflight({ workId: WID, actorUserId: ACTOR, revisionId: "not-a-uuid" });
    expect(result).toEqual({ ok: false, reason: "invalid_revision" });
    expect(auth.verifyStudioWorkActor).not.toHaveBeenCalled();
    expect(db.queryRows).not.toHaveBeenCalled();
  });

  it("对象/修订绑定失败时原样返回原因且不查询", async () => {
    auth.verifyStudioWorkActor.mockResolvedValueOnce({ ok: false, reason: "revision_not_bound" });
    const result = await studioDeliveryPreflight({ workId: WID, actorUserId: ACTOR, revisionId: REV });
    expect(result).toEqual({ ok: false, reason: "revision_not_bound" });
    expect(db.queryRows).not.toHaveBeenCalled();
  });

  it("精确修订不存在返回 revision_not_found 并保留读取的精确 revision 参数", async () => {
    auth.verifyStudioWorkActor.mockResolvedValueOnce({ ok: false, reason: "revision_not_bound" });
    expect(await studioDeliveryPreflight({ workId: WID, actorUserId: ACTOR, revisionId: REV }))
      .toEqual({ ok: false, reason: "revision_not_bound" });

    auth.verifyStudioWorkActor.mockResolvedValueOnce({ ok: true, workId: WID, ownerUserId: ACTOR, projectId: PROJECT });
    db.queryRows.mockResolvedValueOnce([]);
    expect(await studioDeliveryPreflight({ workId: WID, actorUserId: ACTOR, revisionId: REV }))
      .toEqual({ ok: false, reason: "revision_not_found" });
    expect(String(db.queryRows.mock.calls[0][0])).toContain("from publication.work_revisions");
    expect(db.queryRows.mock.calls[0][1]).toMatchObject({ wid: WID, rid: REV });
  });

  it("逐层返回导演来源/内容指纹/生产/G4/投影/原件状态，媒体与 G5 签发如实标为未接入", async () => {
    happyQueries();
    const result = await studioDeliveryPreflight({ workId: WID, actorUserId: ACTOR, revisionId: REV });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.revision_id).toBe(REV);
    expect(result.revision_no).toBe(3);
    expect(result.latest_revision_no).toBe(4);
    expect(result.is_latest).toBe(false);
    expect(result.explicit_revision).toBe(true);
    expect(result.blocking).toEqual([]);
    expect(result.unverified).toEqual(["media_rights", "gate_signing"]);
    expect(result.submit_ready).toBe(true);
    const byCode = new Map(result.items.map((item) => [item.code, item.state]));
    expect(byCode.get("owner_binding")).toBe("pass");
    expect(byCode.get("director_source")).toBe("pass");
    expect(byCode.get("content_hash")).toBe("pass");
    expect(byCode.get("production_run")).toBe("pass");
    expect(byCode.get("g4_dependency")).toBe("pass");
    expect(byCode.get("qualified_projection")).toBe("pass");
    expect(byCode.get("verified_original")).toBe("pass");
    expect(byCode.get("media_rights")).toBe("not_connected");
    expect(byCode.get("gate_signing")).toBe("not_connected");
    expect(result.note).toContain("预检通过不替代发布资格");
    expect(db.queryRows).toHaveBeenCalledTimes(6);
  });

  it("缺少导演来源绑定为 missing 阻断；含媒体引用时媒资权利为 HOLD 阻断", async () => {
    db.queryRows
      .mockResolvedValueOnce(revisionRow({ content_hash: HEX, media: [{ asset_id: "asset-1" }] }))
      .mockResolvedValueOnce([{ ok: 1 }])
      .mockResolvedValueOnce([{ gate_audit_id: "g4-audit" }])
      .mockResolvedValueOnce([{ gate_audit_id: "g5-projection" }])
      .mockResolvedValueOnce([{ ok: 1 }]);
    const result = await studioDeliveryPreflight({ workId: WID, actorUserId: ACTOR, revisionId: REV });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.blocking).toEqual(["director_source", "media_rights"]);
    expect(result.unverified).toEqual(["gate_signing"]);
    expect(result.submit_ready).toBe(false);
    const media = result.items.find((item) => item.code === "media_rights");
    expect(media?.state).toBe("hold");
    expect(media?.detail).toContain("media_selection_requires_current_rights_and_revision_binding");
    expect(media?.responsible).toBe("owner");
  });

  it("缺少 G4 依赖、原件或生产记录时逐项标为 missing 并给出恢复动作与责任", async () => {
    db.queryRows
      .mockResolvedValueOnce(revisionRow({ director_source: { plan_id: PLAN }, content_hash: HEX }))
      .mockResolvedValueOnce([{ project_id: PROJECT }])
      .mockResolvedValueOnce([]) // 无 production_run
      .mockResolvedValueOnce([]) // 无 G4
      .mockResolvedValueOnce([]) // 无投影 G5
      .mockResolvedValueOnce([]); // 无原件
    const result = await studioDeliveryPreflight({ workId: WID, actorUserId: ACTOR, revisionId: REV });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.blocking).toEqual([
      "production_run", "g4_dependency", "qualified_projection", "verified_original",
    ]);
    for (const code of result.blocking) {
      const item = result.items.find((i) => i.code === code);
      expect(item?.state).toBe("missing");
      expect(item?.recovery.length).toBeGreaterThan(0);
      expect(item?.responsible).toBeTruthy();
    }
  });

  it("存储异常转为 preflight_unavailable，不伪报预检通过", async () => {
    db.queryRows.mockRejectedValueOnce(new Error("db down"));
    expect(await studioDeliveryPreflight({ workId: WID, actorUserId: ACTOR, revisionId: REV }))
      .toEqual({ ok: false, reason: "preflight_unavailable" });
  });
});

describe("STC-06 Batch-08 STD-D02 预检路由（Owner 绑定 + 私有 no-store）", () => {
  it("权限拒绝先于读取并保留 no-store", async () => {
    access.guard.mockResolvedValueOnce(new Response(JSON.stringify({ ok: false, reason: "forbidden" }), { status: 403 }));
    const res = await preflightGet(new Request("http://test.invalid/preflight"), params());
    expectPrivate(res, 403);
    expect(auth.verifyStudioWorkActor).not.toHaveBeenCalled();
  });

  it("无会话返回 401 login_required", async () => {
    access.session.mockResolvedValueOnce(null);
    const res = await preflightGet(new Request("http://test.invalid/preflight"), params());
    expectPrivate(res, 401);
    expect(await res.json()).toEqual({ ok: false, reason: "login_required" });
  });

  it("按 revision_id 精确投影并回传 200 no-store", async () => {
    happyQueries();
    const res = await preflightGet(new Request(`http://test.invalid/preflight?revision_id=${REV}`), params());
    expectPrivate(res, 200);
    const body = await res.json() as { ok?: boolean; revision_id?: string; items?: unknown[] };
    expect(body.ok).toBe(true);
    expect(body.revision_id).toBe(REV);
    expect(body.items?.length).toBeGreaterThan(5);
    expect(access.guard).toHaveBeenCalledWith(expect.any(Promise), "publication.works", true);
  });

  it("非法 revision 参数 400、绑定失败 409、不可用 503", async () => {
    const bad = await preflightGet(new Request("http://test.invalid/preflight?revision_id=oops"), params());
    expectPrivate(bad, 400);
    expect(await bad.json()).toEqual({ ok: false, reason: "invalid_revision" });

    auth.verifyStudioWorkActor.mockResolvedValueOnce({ ok: false, reason: "revision_not_bound" });
    const unbound = await preflightGet(new Request(`http://test.invalid/preflight?revision_id=${REV}`), params());
    expectPrivate(unbound, 409);
    expect(await unbound.json()).toEqual({ ok: false, reason: "revision_not_bound" });

    auth.verifyStudioWorkActor.mockResolvedValueOnce({ ok: false, reason: "forbidden" });
    const forbidden = await preflightGet(new Request(`http://test.invalid/preflight?revision_id=${REV}`), params());
    expectPrivate(forbidden, 403);

    db.queryRows.mockRejectedValueOnce(new Error("db down"));
    const unavailable = await preflightGet(new Request(`http://test.invalid/preflight?revision_id=${REV}`), params());
    expectPrivate(unavailable, 503);
    expect(await unavailable.json()).toEqual({ ok: false, reason: "preflight_unavailable" });
  });
});

describe("STC-06 Batch-08 STD-C12 Studio 精确双修订比较路由（Owner 绑定，只读）", () => {
  const req = (query = "") => new Request(`http://test.invalid/revisions/compare${query}`);

  it("权限拒绝/无会话先于读取", async () => {
    access.guard.mockResolvedValueOnce(new Response(JSON.stringify({ ok: false, reason: "forbidden" }), { status: 403 }));
    expectPrivate(await compareGet(req("?base=a&target=b"), params()), 403);
    access.session.mockResolvedValueOnce(null);
    expectPrivate(await compareGet(req("?base=a&target=b"), params()), 401);
    expect(db.queryRows).not.toHaveBeenCalled();
    expect(compare.compareExactWorkRevisions).not.toHaveBeenCalled();
  });

  it("缺 base/target 返回 400 且不查询", async () => {
    const res = await compareGet(req("?base=only"), params());
    expectPrivate(res, 400);
    expect(await res.json()).toEqual({ ok: false, reason: "revision_selectors_required" });
    expect(db.queryRows).not.toHaveBeenCalled();
  });

  it("异主或非本人作品返回 403 且不调用比较服务", async () => {
    db.queryRows.mockResolvedValueOnce([]);
    const res = await compareGet(req(`?base=${BASE}&target=${TARGET}`), params());
    expectPrivate(res, 403);
    expect(await res.json()).toEqual({ ok: false, reason: "forbidden" });
    expect(String(db.queryRows.mock.calls[0][0])).toContain("owner_user_id = :'uid'");
    expect(db.queryRows.mock.calls[0][1]).toEqual({ wid: WID, uid: ACTOR });
    expect(compare.compareExactWorkRevisions).not.toHaveBeenCalled();
  });

  it("比较服务 400/404 原因透传，成功回传结构化差异且 no-store 不缓存", async () => {
    db.queryRows.mockResolvedValueOnce([{ work_id: WID }]);
    compare.compareExactWorkRevisions.mockResolvedValueOnce({ ok: false, status: 400, reason: "identical_revision_selector" });
    const identical = await compareGet(req(`?base=${BASE}&target=${BASE}`), params());
    expectPrivate(identical, 400);
    expect(await identical.json()).toEqual({ ok: false, reason: "identical_revision_selector" });

    db.queryRows.mockResolvedValueOnce([{ work_id: WID }]);
    compare.compareExactWorkRevisions.mockResolvedValueOnce({ ok: false, status: 404, reason: "revision_work_mismatch_or_not_found" });
    const missing = await compareGet(req(`?base=${BASE}&target=${TARGET}`), params());
    expectPrivate(missing, 404);

    db.queryRows.mockResolvedValueOnce([{ work_id: WID }]);
    const ok = await compareGet(req(`?base=${BASE}&target=${TARGET}`), params());
    expectPrivate(ok, 200);
    expect(await ok.json()).toMatchObject({ ok: true, diff: { title_changed: true } });
    expect(compare.compareExactWorkRevisions).toHaveBeenLastCalledWith({
      work_id: WID, base_revision_id: BASE, target_revision_id: TARGET,
    });
  });

  it("存储异常 503 revision_compare_unavailable", async () => {
    db.queryRows.mockRejectedValueOnce(new Error("db down"));
    const res = await compareGet(req(`?base=${BASE}&target=${TARGET}`), params());
    expectPrivate(res, 503);
    expect(await res.json()).toEqual({ ok: false, reason: "revision_compare_unavailable" });
  });
});

describe("STC-06 Batch-08 STD-C05/C06 登记候选精确投影与 HOLD 保护", () => {
  it("候选路由只在 guard 通过后返回，保留 selection_state=HOLD 且不外泄口令类字段", async () => {
    director.selectMediaCandidates.mockResolvedValueOnce({
      assets: [{
        assetId: "asset-1", title: "万安桥", license: "CC-BY", author: "县志", intendedUse: "画面",
        kind: "image", status: "verified", state: "REGISTERED_CANDIDATE", selectionState: "HOLD",
        rightsStatus: "HOLD", holdReason: "exact_revision_and_rights_binding_required", declaredTextOnly: true,
        revisionId: null, bindingState: "MISSING_REVISION_AND_RIGHTS",
      }],
      note: "only candidates",
    });
    const res = await candidatesGet(new Request("http://test.invalid/candidates"), params());
    expectPrivate(res, 200);
    expect(await res.json()).toMatchObject({
      ok: true,
      state: "REGISTERED_CANDIDATES",
      selection_state: "HOLD",
      assets: [{
        assetId: "asset-1", selectionState: "HOLD", rightsStatus: "HOLD",
        holdReason: "exact_revision_and_rights_binding_required", declaredTextOnly: true,
      }],
    });
  });

  it("源码锁定：候选目录返回精确登记 ID 并标注 HOLD；正式选择入口仍 503/HOLD", () => {
    const directorSrc = readFileSync(resolve(process.cwd(), "apps/web/lib/studio-director.ts"), "utf8");
    const fn = directorSrc.slice(directorSrc.indexOf("export async function selectMediaCandidates"));
    expect(fn).toContain("asset_id::text as asset_id");
    expect(fn).toContain('state: "REGISTERED_CANDIDATE" as const');
    expect(fn).toContain('selectionState: "HOLD" as const');
    expect(fn).toContain('rightsStatus: "HOLD" as const');
    expect(fn).toContain('holdReason: "exact_revision_and_rights_binding_required" as const');
    expect(fn).toContain("declaredTextOnly: true as const");
    const selection = readFileSync(resolve(process.cwd(), "apps/web/app/api/studio/works/[id]/media-selection/route.ts"), "utf8");
    expect(selection).toContain("status:503");
    expect(selection).toContain("media_selection_requires_current_rights_and_revision_binding");
    expect(selection).not.toMatch(/insert\s+into/i);
  });
});

describe("STC-06 Batch-08 前端接线源码约束", () => {
  const wb = readFileSync(resolve(process.cwd(), "apps/web/app/studio/StudioWorkbench.tsx"), "utf8");

  it("版本历史接线服务端多维比较并明示只读与未接入范围", () => {
    expect(wb).toContain("/revisions/compare?base=");
    expect(wb).toContain("compareRevisions");
    expect(wb).toContain("服务端精确版本多维比较（只读）");
    expect(wb).toContain("逐 Beat 字段级明细与发布影响对照尚未接入时不显示为已核对");
    expect(wb).toContain("setCompareView(null)");
  });

  it("交付阶段接线服务端预检投影并保留本地预检不代判声明", () => {
    expect(wb).toContain("/preflight?revision_id=");
    expect(wb).toContain("服务端交付预检投影");
    expect(wb).toContain("预检通过不替代发布资格");
    expect(wb).toContain("预检只断言本页可核验的事实");
  });

  it("候选素材卡显示精确登记 ID、HOLD 状态与原因，不冒充已选媒体", () => {
    expect(wb).toContain("登记资产：");
    expect(wb).toContain("仅登记候选，不是已选媒体；登记许可文字不构成逐动作授权。");
    expect(wb).toContain("m.holdReason");
  });
});
