import { beforeEach, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ queryRows: vi.fn(), queryValue: vi.fn(), run: vi.fn() }));
const access = vi.hoisted(() => ({ session: vi.fn(), allowed: vi.fn(), guard: vi.fn() }));
const qual = vi.hoisted(() => ({ ensureStudioWorkQualification: vi.fn() }));
const workAuth = vi.hoisted(() => ({ verifyStudioWorkActor: vi.fn() }));
vi.mock("../../apps/web/lib/studio-object-authorization", () => ({
  verifyStudioWorkActor: workAuth.verifyStudioWorkActor,
  canonicalActorId: (v: unknown) => typeof v === "string" ? v.toLowerCase() : null,
}));
vi.mock("../../packages/data-access/src/index.mjs", () => db);
vi.mock("../../apps/web/lib/session", () => ({ getSession: access.session, isOperatorSession: () => false }));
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
const params = () => ({ params: Promise.resolve({ id: work }) });
const project = "11111111-1111-4111-8111-111111111111";
const req = (body?: unknown) => new Request("http://test.invalid/submission", {
  method: "POST", ...(body === undefined ? {} : { body: JSON.stringify(body) }),
});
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
  db.queryRows.mockResolvedValue([]);
  db.queryValue.mockResolvedValue(revision);
  qual.ensureStudioWorkQualification.mockResolvedValue({ ok: true, revisionId: revision, planId: "", planG5: "", workG5: "" });
});

for (const [name, submit] of [["public", submitPublic], ["studio", submitStudio]] as const) {
  it(`${name} submission reports conflict when the target was not submitted`, async () => {
    const r = await submit(req({ revision_id: revision }), params());
    expect(r.status).toBe(409);
    expect(await r.json()).toEqual({ ok: false, reason: "revision_not_submittable" });
  });
  it(`${name} submission rejects invalid JSON before changing any revision`, async () => {
    const r = await submit(new Request("http://test.invalid/submit", { method: "POST", body: "{" }), params());
    expect(r.status).toBe(400);
    expect(db.queryRows).not.toHaveBeenCalled();
  });
  it(`${name} submission turns a storage failure into a retryable response`, async () => {
    db.queryRows.mockRejectedValueOnce(new Error("storage unavailable"));
    const r = await submit(req({ revision_id: revision }), params());
    expect(r.status).toBe(503);
    expect(await r.json()).toEqual({ ok: false, reason: "submission_unavailable" });
  });
  it(`${name} submission returns the acknowledged exact revision`, async () => {
    db.queryRows.mockResolvedValueOnce([{ work_id: work, revision_id: revision, status: "submitted" }]);
    const r = await submit(req({ revision_id: revision }), params());
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true, work_id: work, revision_id: revision, status: "submitted" });
  });
  it(`${name} submission preserves legacy no-body requests but binds the resolved revision`, async () => {
    if (name === "studio") {
      db.queryRows.mockResolvedValueOnce([{ revision_id: revision }]);
    }
    db.queryRows.mockResolvedValueOnce([{ work_id: work, revision_id: revision, status: "submitted" }]);
    const r = await submit(req(), params());
    expect(r.status).toBe(200);
    expect(await r.json()).toMatchObject({ revision_id: revision, status: "submitted" });
  });
}

for (const [reason, status, message] of [
  ["forbidden", 403, "forbidden"],
  ["project_binding_required", 409, "project_binding_required"],
  ["revision_not_bound", 409, "revision_not_bound"],
] as const) {
  it(`studio submission rejects ${message} without writing any revision`, async () => {
    workAuth.verifyStudioWorkActor.mockResolvedValueOnce({ ok: false, reason });
    const r = await submitStudio(req({ revision_id: revision }), params());
    expect(r.status).toBe(status);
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
