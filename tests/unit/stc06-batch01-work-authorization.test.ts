// STC-06 Batch-01 / WP-G1-01 隔离测试：作品写入与投稿的对象级授权绑定。
// 覆盖：同主允许；异主 Operator / 错项目 / 停用项目 / 错修订拒绝且零写入；
// 合法全序只追加一次修订；缺项、重复、越界或旧版本拒绝；无资格不能投稿。
import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ queryRows: vi.fn(), queryValue: vi.fn(), run: vi.fn() }));
const qual = vi.hoisted(() => ({ ensureStudioWorkQualification: vi.fn() }));
vi.mock("../../packages/data-access/src/index.mjs", () => db);
vi.mock("../../apps/web/lib/studio-formal-qualification", () => ({ ensureStudioWorkQualification: qual.ensureStudioWorkQualification }));
vi.mock("../../apps/web/lib/formal-publication-chain", () => ({
  getFormalRevision: vi.fn(async () => null),
  formalSubmit: vi.fn(),
  formalPublish: vi.fn(),
  formalWithdraw: vi.fn(),
  getLatestFormalRevisionByWork: vi.fn(async () => null),
  listFormalSubmitted: vi.fn(async () => []),
  listFormalPendingReview: vi.fn(async () => []),
  formalDecide: vi.fn(),
}));

import { verifyStudioWorkActor } from "../../apps/web/lib/studio-object-authorization";
import { submitOwnedWork } from "../../apps/web/lib/publication";
import { reorderBeats } from "../../apps/web/lib/studio-director";

const WORK = "9ab37577-1789-4e5a-9d5a-9e629cffdbf7";
const REV = "4790013f-43ed-422e-b047-d3f8ddbf22c3";
const ACTOR = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";
const PROJECT = "33333333-3333-4333-8333-333333333333";
const bindingRow = { owner_user_id: ACTOR, project_id: PROJECT, project_active: true };
const latestRevision = {
  rid: REV, revision_no: 1, title: "私密正文", description: "",
  content: { beats: [{ title: "a" }, { title: "b" }, { title: "c" }] },
};

beforeEach(() => {
  vi.resetAllMocks();
  db.queryRows.mockResolvedValue([]);
  db.queryValue.mockResolvedValue(null);
  qual.ensureStudioWorkQualification.mockResolvedValue({ ok: true, revisionId: REV, planId: "", planG5: "", workG5: "" });
});

describe("WP-G1-01 作品绑定（verifyStudioWorkActor）", () => {
  it("同主本人且项目 ACTIVE 正向绑定", async () => {
    db.queryRows.mockResolvedValueOnce([bindingRow]);
    expect(await verifyStudioWorkActor(WORK, ACTOR)).toEqual({ ok: true, workId: WORK, ownerUserId: ACTOR, projectId: PROJECT });
    expect(db.queryRows).toHaveBeenCalledTimes(1);
    expect(db.queryRows.mock.calls[0][0]).toContain("publication.works");
    expect(db.queryRows.mock.calls[0][1]).toEqual({ work: WORK });
  });

  it("异主（包括旧 Operator 身份）一律 forbidden，且不查询修订", async () => {
    db.queryRows.mockResolvedValueOnce([{ owner_user_id: OTHER, project_id: PROJECT, project_active: true }]);
    expect(await verifyStudioWorkActor(WORK, ACTOR)).toEqual({ ok: false, reason: "forbidden" });
    expect(db.queryRows).toHaveBeenCalledTimes(1);
  });

  it("主体不是可信标识时直接拒绝且不查询", async () => {
    expect(await verifyStudioWorkActor(WORK, "not-a-uuid")).toEqual({ ok: false, reason: "forbidden" });
    expect(db.queryRows).not.toHaveBeenCalled();
  });

  it("遗留空项目作品保持 HOLD（project_binding_required），不推断回填", async () => {
    db.queryRows.mockResolvedValueOnce([{ owner_user_id: ACTOR, project_id: null, project_active: false }]);
    expect(await verifyStudioWorkActor(WORK, ACTOR)).toEqual({ ok: false, reason: "project_binding_required" });
  });

  it("项目停用/归档（撤权）立即拒绝", async () => {
    db.queryRows.mockResolvedValueOnce([{ owner_user_id: ACTOR, project_id: PROJECT, project_active: false }]);
    expect(await verifyStudioWorkActor(WORK, ACTOR)).toEqual({ ok: false, reason: "forbidden" });
  });

  it("指定修订必须属于同一作品，否则 revision_not_bound", async () => {
    db.queryRows.mockResolvedValueOnce([bindingRow]).mockResolvedValueOnce([]);
    expect(await verifyStudioWorkActor(WORK, ACTOR, REV)).toEqual({ ok: false, reason: "revision_not_bound" });
    expect(db.queryRows).toHaveBeenCalledTimes(2);
    expect(db.queryRows.mock.calls[1][1]).toEqual({ rev: REV, work: WORK });
  });
});

describe("WP-G1-01 投稿绑定（submitOwnedWork）", () => {
  it("异主拒绝且不进入资格链、不写任何修订", async () => {
    db.queryRows.mockResolvedValueOnce([{ owner_user_id: OTHER, project_id: PROJECT, project_active: true }]);
    expect(await submitOwnedWork(WORK, REV, ACTOR)).toEqual({ ok: false, reason: "forbidden" });
    expect(qual.ensureStudioWorkQualification).not.toHaveBeenCalled();
    expect(db.queryRows).toHaveBeenCalledTimes(1);
  });

  it("错项目/停用项目拒绝且不进入资格链", async () => {
    db.queryRows.mockResolvedValueOnce([{ owner_user_id: ACTOR, project_id: PROJECT, project_active: false }]);
    expect(await submitOwnedWork(WORK, REV, ACTOR)).toEqual({ ok: false, reason: "forbidden" });
    expect(qual.ensureStudioWorkQualification).not.toHaveBeenCalled();
  });

  it("修订不属于该作品时拒绝", async () => {
    db.queryRows.mockResolvedValueOnce([bindingRow]).mockResolvedValueOnce([]);
    expect(await submitOwnedWork(WORK, REV, ACTOR)).toEqual({ ok: false, reason: "revision_not_bound" });
    expect(qual.ensureStudioWorkQualification).not.toHaveBeenCalled();
  });

  it("无资格不能投稿（资格链失败关闭，不写修订）", async () => {
    db.queryRows.mockResolvedValueOnce([bindingRow]).mockResolvedValueOnce([{ revision_id: REV }]);
    qual.ensureStudioWorkQualification.mockResolvedValueOnce({ ok: false, reason: "machine_signing_isolation_required" });
    expect(await submitOwnedWork(WORK, REV, ACTOR)).toEqual({
      ok: false, reason: "qualification_unavailable", detail: "machine_signing_isolation_required",
    });
    // 只有绑定与修订归属两次只读查询，没有任何更新写入
    expect(db.queryRows).toHaveBeenCalledTimes(2);
  });

  it("同主且具备资格时仅提交精确修订", async () => {
    db.queryRows
      .mockResolvedValueOnce([bindingRow])
      .mockResolvedValueOnce([{ revision_id: REV }])
      .mockResolvedValueOnce([{ work_id: WORK, revision_id: REV, status: "submitted" }]);
    expect(await submitOwnedWork(WORK, REV, ACTOR)).toEqual({
      ok: true, work_id: WORK, revision_id: REV, status: "submitted",
    });
    const update = db.queryRows.mock.calls[2];
    expect(update[0]).toContain("update publication.work_revisions set status = 'submitted'");
    expect(update[1]).toEqual({ wid: WORK, rid: REV });
  });
});

describe("WP-G1-01 排序（reorderBeats）", () => {
  it("合法全序只追加一次新修订（CAS 追加，不覆盖旧版本）", async () => {
    db.queryRows
      .mockResolvedValueOnce([bindingRow])
      .mockResolvedValueOnce([latestRevision])
      .mockResolvedValueOnce([{ revision_id: REV }]);
    const result = await reorderBeats(WORK, 1, [2, 0, 1], ACTOR);
    expect(result).toMatchObject({ revisionId: REV, revisionNo: 2, conflict: false });
    expect(db.queryRows).toHaveBeenCalledTimes(3);
    const insert = db.queryRows.mock.calls[2];
    expect(insert[0]).toContain("insert into publication.work_revisions");
    expect(insert[0]).toContain("where (select coalesce(max(revision_no),0) from publication.work_revisions where work_id=:'wid')=:'expected'");
    expect(insert[0]).toContain("on conflict (work_id,revision_no) do nothing");
    expect(insert[1]).toMatchObject({ wid: WORK, no: 2, expected: 1 });
    expect(JSON.parse(insert[1].content).beats.map((b: { title: string }) => b.title)).toEqual(["c", "a", "b"]);
  });

  it("异主排序拒绝且不读取或写入任何修订", async () => {
    db.queryRows.mockResolvedValueOnce([{ owner_user_id: OTHER, project_id: PROJECT, project_active: true }]);
    const result = await reorderBeats(WORK, 1, [2, 0, 1], ACTOR);
    expect(result).toMatchObject({ forbidden: true, revisionId: "", conflict: false });
    expect(db.queryRows).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["缺项（不完整顺序）", [0, 2]],
    ["重复下标", [0, 0, 1]],
    ["越界下标", [0, 1, 3]],
    ["负数下标", [-1, 0, 1]],
    ["多出下标", [0, 1, 2, 2]],
  ])("%s 被拒绝且不追加修订", async (_name, order) => {
    db.queryRows.mockResolvedValueOnce([bindingRow]).mockResolvedValueOnce([latestRevision]);
    const result = await reorderBeats(WORK, 1, order as number[], ACTOR);
    expect(result).toMatchObject({ invalidOrder: true, revisionId: "", conflict: false });
    expect(db.queryRows).toHaveBeenCalledTimes(2);
  });

  it("旧版本（expected_revision_no 不等于当前最新）返回 conflict 且不写", async () => {
    db.queryRows.mockResolvedValueOnce([bindingRow]).mockResolvedValueOnce([{ ...latestRevision, revision_no: 2 }]);
    const result = await reorderBeats(WORK, 1, [2, 0, 1], ACTOR);
    expect(result).toEqual({ revisionId: "", revisionNo: 2, conflict: true });
    expect(db.queryRows).toHaveBeenCalledTimes(2);
  });

  it("同版本并发竞争时仅最新 CAS 一单成功，后到者得到 conflict", async () => {
    db.queryRows
      .mockResolvedValueOnce([bindingRow])
      .mockResolvedValueOnce([latestRevision])
      .mockResolvedValueOnce([]); // insert 未确认（另一请求已插入下一版本）
    db.queryValue.mockResolvedValue("2");
    expect(await reorderBeats(WORK, 1, [1, 0, 2], ACTOR)).toEqual({ revisionId: "", revisionNo: 2, conflict: true });
  });
});
