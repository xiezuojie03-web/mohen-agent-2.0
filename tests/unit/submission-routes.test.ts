import { beforeEach, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ queryRows: vi.fn(), queryValue: vi.fn(), run: vi.fn() }));
const access = vi.hoisted(() => ({ session: vi.fn(), allowed: vi.fn(), guard: vi.fn(), operator: vi.fn() }));
const qual = vi.hoisted(() => ({ ensureStudioWorkQualification: vi.fn() }));
const workAuth = vi.hoisted(() => ({ verifyStudioWorkActor: vi.fn() }));
vi.mock("../../apps/web/lib/studio-object-authorization", () => ({
  verifyStudioWorkActor: workAuth.verifyStudioWorkActor,
  canonicalActorId: (v: unknown) => typeof v === "string" ? v.toLowerCase() : null,
}));
vi.mock("../../packages/data-access/src/index.mjs", () => db);
vi.mock("../../apps/web/lib/session", () => ({ getSession: access.session, isOperatorSession: access.operator }));
vi.mock("../../apps/web/lib/ownership", () => ({ canAccess: access.allowed }));
vi.mock("../../apps/web/lib/guard", () => ({ guardRoute: access.guard }));
vi.mock("../../apps/web/lib/auth", () => ({ findUserById: async () => ({ email: "creator@example.invalid" }) }));
vi.mock("../../apps/web/lib/studio-formal-qualification", () => ({ ensureStudioWorkQualification: qual.ensureStudioWorkQualification }));
// These route tests target the legacy path. Force the formal-chain probe to
// report "not a formal object" so the mock queryRows sequence stays aligned.
vi.mock("../../apps/web/lib/formal-publication-chain", () => ({
  getFormalRevision: vi.fn().mockResolvedValue(null),
  formalSubmit: vi.fn(),
  formalPublish: vi.fn(),
  formalWithdraw: vi.fn(),
  listFormalSubmitted: vi.fn().mockResolvedValue([]),
  formalDecide: vi.fn(),
}));
import { POST as submitPublic } from "../../apps/web/app/api/works/[id]/submit/route";
import { POST as submitStudio } from "../../apps/web/app/api/studio/works/[id]/submissions/route";
import { POST as create } from "../../apps/web/app/api/works/route";

const work = "9ab37577-1789-4e5a-9d5a-9e629cffdbf7";
const revision = "4790013f-43ed-422e-b047-d3f8ddbf22c3";
const idempotencyKey = "55555555-5555-4555-8555-555555555555";
const HEX = "a".repeat(64);
const params = () => ({ params: Promise.resolve({ id: work }) });
const project = "11111111-1111-4111-8111-111111111111";
const req = (body?: unknown) => new Request("http://test.invalid/submission", {
  method: "POST", ...(body === undefined ? {} : { body: JSON.stringify(body) }),
});
const strictBody = {
  revision_id: revision,
  preflight_digest: HEX,
  idempotency_key: idempotencyKey,
  confirmed: true,
};
const boundProject = (owner = true) => {
  db.queryRows.mockResolvedValueOnce([{ ready: "true" }]);
  db.queryRows.mockResolvedValueOnce(owner ? [{ project_id: project }] : []);
};
beforeEach(() => {
  vi.resetAllMocks();
  workAuth.verifyStudioWorkActor.mockResolvedValue({ ok: true, workId: work, ownerUserId: "creator", projectId: project });
  access.session.mockResolvedValue({ uid: "creator", r: ["creator"] });
  access.allowed.mockResolvedValue(true);
  access.guard.mockResolvedValue(null);
  access.operator.mockReturnValue(false);
  db.queryRows.mockResolvedValue([]);
  db.queryValue.mockResolvedValue(null);
  qual.ensureStudioWorkQualification.mockResolvedValue({ ok: true, revisionId: revision, planId: "", planG5: "", workG5: "" });
});

// 旧 /api/works/:id/submit 对未绑定 studio.projects 的历史 editorial 作品保持原兼容路径。
it("legacy submission reports conflict when the target was not submitted", async () => {
  db.queryRows
    .mockResolvedValueOnce([]) // isStudioOwnedWork = false
    .mockResolvedValueOnce([]) // update 未命中
    .mockResolvedValueOnce([]); // 确认查询也未命中
  const r = await submitPublic(req({ revision_id: revision }), params());
  expect(r.status).toBe(409);
  expect(await r.json()).toEqual({ ok: false, reason: "revision_not_submittable" });
});

it("legacy submission rejects invalid JSON before changing any revision", async () => {
  db.queryRows.mockResolvedValueOnce([]); // isStudioOwnedWork
  const r = await submitPublic(new Request("http://test.invalid/submit", { method: "POST", body: "{" }), params());
  expect(r.status).toBe(400);
  expect(await r.json()).toEqual({ ok: false, reason: "bad_request" });
  expect(db.queryRows).toHaveBeenCalledTimes(1);
});

it("legacy submission turns a storage failure into a retryable response", async () => {
  db.queryRows
    .mockResolvedValueOnce([]) // isStudioOwnedWork
    .mockRejectedValueOnce(new Error("storage unavailable"));
  const r = await submitPublic(req({ revision_id: revision }), params());
  expect(r.status).toBe(503);
  expect(await r.json()).toEqual({ ok: false, reason: "submission_unavailable" });
});

it("legacy submission returns the acknowledged exact revision", async () => {
  db.queryRows
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([{ work_id: work, revision_id: revision, status: "submitted" }]);
  const r = await submitPublic(req({ revision_id: revision }), params());
  expect(r.status).toBe(200);
  expect(await r.json()).toEqual({ ok: true, work_id: work, revision_id: revision, status: "submitted" });
});

it("legacy submission preserves legacy no-body requests but binds the resolved latest revision", async () => {
  db.queryValue.mockResolvedValueOnce(revision);
  db.queryRows
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([{ work_id: work, revision_id: revision, status: "submitted" }]);
  const r = await submitPublic(req(), params());
  expect(r.status).toBe(200);
  expect(await r.json()).toMatchObject({ revision_id: revision, status: "submitted" });
  expect(db.queryValue.mock.calls[0][0]).toContain("order by revision_no desc limit 1");
});

// 旧入口对 Studio 作品：禁止空体默认 latest 与 operator 旁路。
it("legacy submission refuses an empty body for a Studio-owned work (no default latest)", async () => {
  db.queryRows.mockResolvedValueOnce([{ ok: 1 }]); // isStudioOwnedWork = true
  const r = await submitPublic(req(), params());
  expect(r.status).toBe(400);
  expect(r.headers.get("cache-control")).toBe("no-store");
  expect(await r.json()).toEqual({ ok: false, reason: "revision_id_required" });
  expect(db.queryRows).toHaveBeenCalledTimes(1);
});

it("legacy submission refuses operator bypass on a Studio-owned work", async () => {
  access.operator.mockReturnValue(true);
  access.session.mockResolvedValueOnce({ uid: "operator", r: ["operator"] });
  db.queryRows.mockResolvedValueOnce([{ ok: 1 }]);
  workAuth.verifyStudioWorkActor.mockResolvedValueOnce({ ok: false, reason: "forbidden" });
  const r = await submitPublic(req(), params());
  expect(r.status).toBe(403);
  expect(await r.json()).toEqual({ ok: false, reason: "forbidden" });
  expect(access.allowed).not.toHaveBeenCalled();
  expect(workAuth.verifyStudioWorkActor).toHaveBeenCalledWith(work, "operator");
});

it("legacy submission refuses a Studio-owned request without preflight_digest", async () => {
  db.queryRows.mockResolvedValueOnce([{ ok: 1 }]);
  const r = await submitPublic(req({ revision_id: revision }), params());
  expect(r.status).toBe(400);
  expect(await r.json()).toEqual({ ok: false, reason: "preflight_digest_required" });
});

// 新受控入口 /api/studio/works/:id/submissions（API §13）。
it("studio submission rejects invalid JSON before reading any table", async () => {
  const r = await submitStudio(new Request("http://test.invalid/submit", { method: "POST", body: "{" }), params());
  expect(r.status).toBe(400);
  expect(await r.json()).toEqual({ ok: false, reason: "bad_request" });
  expect(db.queryRows).not.toHaveBeenCalled();
});

it("studio submission requires revision_id, preflight_digest, idempotency_key and explicit confirmation", async () => {
  const empty = await submitStudio(req(), params());
  expect(empty.status).toBe(400);
  expect(await empty.json()).toEqual({ ok: false, reason: "revision_id_required" });

  const onlyRevision = await submitStudio(req({ revision_id: revision }), params());
  expect(onlyRevision.status).toBe(400);
  expect(await onlyRevision.json()).toEqual({ ok: false, reason: "preflight_digest_required" });

  const unconfirmed = await submitStudio(req({ ...strictBody, confirmed: false }), params());
  expect(unconfirmed.status).toBe(400);
  expect(await unconfirmed.json()).toEqual({ ok: false, reason: "explicit_confirmation_required" });
  expect(db.queryRows).not.toHaveBeenCalled();
});

it("studio submission turns a storage failure into a retryable 503 and no-store", async () => {
  db.queryRows.mockRejectedValueOnce(new Error("storage unavailable"));
  const r = await submitStudio(req(strictBody), params());
  expect(r.status).toBe(503);
  expect(r.headers.get("cache-control")).toBe("no-store");
  expect(await r.json()).toEqual({ ok: false, reason: "submission_unavailable" });
});

for (const [reason, status, message] of [
  ["forbidden", 403, "forbidden"],
  ["project_binding_required", 409, "project_binding_required"],
  ["revision_not_bound", 409, "revision_not_bound"],
] as const) {
  it(`studio submission rejects ${message} without writing any revision`, async () => {
    workAuth.verifyStudioWorkActor.mockResolvedValueOnce({ ok: false, reason });
    const r = await submitStudio(req(strictBody), params());
    expect(r.status).toBe(status);
    expect(r.headers.get("cache-control")).toBe("no-store");
    expect(await r.json()).toEqual({ ok: false, reason });
    expect(db.queryRows).not.toHaveBeenCalled();
  });
}

it("creation returns the initial saved revision, not only the work id", async () => {
  boundProject();
  db.queryRows.mockResolvedValueOnce([{ work_id: work, revision_id: revision }]);
  const r = await create(req({ title: "保存的作品", content: { beats: [] }, creation_id: work, project_id: project }));
  expect(r.status).toBe(200);
  expect(await r.json()).toEqual({ ok: true, work_id: work, revision_id: revision });
});

it("creation refuses a conflicting creation identity without acknowledging a saved revision", async () => {
  boundProject();
  db.queryRows.mockResolvedValueOnce([]).mockResolvedValueOnce([]);
  const r = await create(req({ title: "保存的作品", content: { beats: [] }, creation_id: work, project_id: project }));
  expect(r.status).toBe(409);
  expect(await r.json()).toEqual({ ok: false, reason: "creation_conflict" });
});

it("creation refuses a request without a project binding", async () => {
  const r = await create(req({ title: "保存的作品", content: { beats: [] }, creation_id: work }));
  expect(r.status).toBe(400);
  expect(await r.json()).toEqual({ ok: false, reason: "project_binding_required" });
  expect(db.queryRows).not.toHaveBeenCalled();
});

it("creation refuses a project not owned ACTIVE by the session owner", async () => {
  boundProject(false);
  const r = await create(req({ title: "保存的作品", content: { beats: [] }, creation_id: work, project_id: project }));
  expect(r.status).toBe(409);
  expect(await r.json()).toEqual({ ok: false, reason: "project_binding_required" });
});
