import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  diffRevisionSides,
  compareExactWorkRevisions,
  type RevisionCompareSide,
} from "../../apps/web/lib/admin-work-revision-compare";

const mocks = vi.hoisted(() => ({
  queryRows: vi.fn(),
  queryValue: vi.fn(),
}));

vi.mock("@mohen/data-access", () => ({
  queryRows: mocks.queryRows,
  queryValue: mocks.queryValue,
}));

import { signWorkPublication } from "../../apps/web/lib/gate-review";
import { formalDecide } from "../../apps/web/lib/formal-publication-chain";

const WORK = "667253ab-c080-4434-ab47-d626636116aa";
const BASE = "11111111-1111-4111-8111-111111111111";
const TARGET = "22222222-2222-4222-8222-222222222222";

function side(overrides: Partial<RevisionCompareSide> = {}): RevisionCompareSide {
  return {
    source_table: "studio.work_revisions",
    work_id: WORK,
    revision_id: BASE,
    revision_no: "15",
    title: "金泽水网",
    status: "draft",
    qualification: "NOT_VERIFIED",
    content_hash: "hash-15",
    created_at: "2026-12-23T12:00:00Z",
    beat_count: 2,
    beats: [
      { index: 0, text: "第一段" },
      { index: 1, text: "第二段" },
    ],
    provenance_refs: ["ref-a"],
    media: [{ asset_id: "asset-1" }],
    rights_acknowledged: null,
    director_source: { plan_id: "plan-1" },
    source_and_rights_refs: [],
    depends_on_director_plan: "plan-1",
    ...overrides,
  };
}

describe("STC-06 Batch-09 ADM-007 精确双修订比较（只读正文真源）", () => {
  beforeEach(() => {
    mocks.queryRows.mockReset();
    mocks.queryValue.mockReset();
  });

  it("逐项计算 Beat、来源引用、媒体、权利与导演方案差异", () => {
    const base = side();
    const target = side({
      revision_id: TARGET,
      revision_no: "17",
      title: "金泽水网（修订）",
      content_hash: "hash-17",
      beats: [{ index: 0, text: "第一段已改写" }, { index: 1, text: "第二段" }, { index: 2, text: "新增第三段" }],
      provenance_refs: ["ref-b"],
      media: [{ asset_id: "asset-2" }],
      rights_acknowledged: true,
      depends_on_director_plan: "plan-2",
    });
    const diff = diffRevisionSides(base, target);
    expect(diff.title_changed).toBe(true);
    expect(diff.content_hash_changed).toBe(true);
    expect(diff.beats).toEqual({ added: [2], removed: [], changed: [0], unchanged_count: 1 });
    expect(diff.provenance_refs).toEqual({ base_only: ["ref-a"], target_only: ["ref-b"], identical: false });
    expect(diff.media).toEqual({ base_only: ["asset-1"], target_only: ["asset-2"], identical: false });
    expect(diff.rights_acknowledged).toEqual({ base: null, target: true, changed: true });
    expect(diff.director_plan_changed).toBe(true);
  });

  it("非法 UUID 与同修订选择器失败关闭且不触发任何查询", async () => {
    expect(await compareExactWorkRevisions({ work_id: "bad", base_revision_id: BASE, target_revision_id: TARGET }))
      .toEqual({ ok: false, status: 400, reason: "invalid_revision_selector" });
    expect(await compareExactWorkRevisions({ work_id: WORK, base_revision_id: BASE, target_revision_id: BASE }))
      .toEqual({ ok: false, status: 400, reason: "identical_revision_selector" });
    expect(mocks.queryRows).not.toHaveBeenCalled();
  });

  it("跨 Work 或缺失修订只读回 404，不猜测不拼封套", async () => {
    mocks.queryRows
      .mockResolvedValueOnce([{
        source_table: "studio.work_revisions", work_id: WORK, revision_id: BASE, revision_no: "15",
        title: "金泽水网", status: "draft", qualification: null, content_hash: "hash-15",
        created_at: "2026-12-23T12:00:00Z", content: "{}",
        source_and_rights_refs: null, depends_on_director_plan: null,
      }])
      .mockResolvedValueOnce([]);
    const result = await compareExactWorkRevisions({ work_id: WORK, base_revision_id: BASE, target_revision_id: TARGET });
    expect(result).toEqual({ ok: false, status: 404, reason: "revision_work_mismatch_or_not_found" });
  });
});

describe("STC-06 Batch-09 ADM-006 退回修改与理由持久化（正式链）", () => {
  beforeEach(() => {
    mocks.queryRows.mockReset();
    mocks.queryValue.mockReset();
  });

  it("changes_requested 映射为 CHANGES_REQUESTED，理由进入正式裁决并返回可回读 decision_id", async () => {
    mocks.queryRows
      // getFormalRevision
      .mockResolvedValueOnce([{ revision_id: BASE, work_id: WORK }])
      // formalDecide 当前裁决周期与 creator 查询
      .mockResolvedValueOnce([{ creator_id: "stc06.qa@mohen.test" }])
      // formalDecide -> publication.decide_editorial
      .mockResolvedValueOnce([{ result: JSON.stringify({ decision_id: "decision-1", decision: "CHANGES_REQUESTED" }) }]);
    const result = await signWorkPublication(WORK, BASE, "changes_requested", "stc06.peer@mohen.test", "引用缺少来源");
    expect(result).toEqual({ ok: true, decisionId: "decision-1", formal: true });
    const sql = String(mocks.queryRows.mock.calls[2][0]);
    expect(sql).toContain("publication.decide_editorial");
    expect(mocks.queryRows.mock.calls[2][1]).toMatchObject({ dec: "CHANGES_REQUESTED", notes: "引用缺少来源" });
    expect(formalDecide).toBeTypeOf("function");
  });

  it("退回后重新批准按新裁决周期生成新记录，不被历史 APPROVED 幂等键吞掉；同裁决重放仍幂等", async () => {
    const prior = "e3b84d7d-1e28-c551-7986-9f3a27f93b19";
    mocks.queryRows
      .mockResolvedValueOnce([{ creator_id: "stc06.qa@mohen.test", decision_id: prior, decision: "CHANGES_REQUESTED" }])
      .mockResolvedValueOnce([{ result: JSON.stringify({ decision_id: "decision-approved-2", decision: "APPROVED" }) }]);
    const reapprove = await formalDecide(WORK, BASE, "APPROVED", "stc06.peer@mohen.test", "补核通过");
    expect(reapprove).toEqual({ ok: true, decisionId: "decision-approved-2", formal: true });
    expect(String(mocks.queryRows.mock.calls[1][1].idem)).toContain(prior);

    mocks.queryRows.mockResolvedValueOnce([{ creator_id: "stc06.qa@mohen.test", decision_id: "decision-approved-2", decision: "APPROVED" }]);
    expect(await formalDecide(WORK, BASE, "APPROVED", "stc06.peer@mohen.test", "重复提交"))
      .toEqual({ ok: true, decisionId: "decision-approved-2", formal: true });
  });

  it("作者自审在同裁决幂等回放路径也必须拒绝（不绕过 OPERATOR_CONFLICT）", async () => {
    mocks.queryRows.mockResolvedValueOnce([{
      creator_id: "stc06.qa@mohen.test",
      decision_id: "e3b84d7d-1e28-c551-7986-9f3a27f93b19",
      decision: "CHANGES_REQUESTED",
    }]);
    expect(await formalDecide(WORK, BASE, "CHANGES_REQUESTED", "stc06.qa@mohen.test", "自审"))
      .toEqual({ ok: false, reason: "operator_conflict_self_review" });
    expect(mocks.queryRows).toHaveBeenCalledTimes(1);
  });

  it("非冻结投稿的 legacy 修订请求退回修改失败关闭，不降级为 REJECTED、不改 legacy 约束", async () => {
    mocks.queryRows.mockResolvedValueOnce([]);
    const result = await signWorkPublication(WORK, BASE, "changes_requested", "stc06.peer@mohen.test", "理由");
    expect(result).toEqual({ ok: false, reason: "changes_requested_requires_formal_submission" });
    expect(mocks.queryRows).toHaveBeenCalledTimes(1);
  });
});
