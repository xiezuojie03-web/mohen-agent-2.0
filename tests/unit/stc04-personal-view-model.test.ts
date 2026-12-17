import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  createInitialPersonalDemoSnapshot,
  type PersonalDemoSnapshot,
} from "../../apps/web/app/lib/personal/demo-personal-fixtures";
import { deriveOverview, visibleInterests } from "../../apps/web/app/lib/personal/personal-view-model";

// STC-04 P-03 个人空间 ViewModel（B3 §11.7.1）：纯投影，候选不混入正式兴趣，不推导隐式行为。

function snapshotWith(overrides: Partial<PersonalDemoSnapshot>): PersonalDemoSnapshot {
  return { ...createInitialPersonalDemoSnapshot(), ...overrides };
}

describe("STC-04 personal view model", () => {
  it("derives overview counts from a demo snapshot", () => {
    const s = createInitialPersonalDemoSnapshot();
    const m = deriveOverview(s);
    assert.equal(m.confirmedInterestCount, 1);
    assert.equal(m.pendingCandidateCount, 1);
    assert.equal(m.resumeCount, 2);
    assert.equal(m.inProgressJourneyCount, 1);
    assert.equal(m.saveCount, 1);
    assert.equal(m.noteCount, 1);
    assert.equal(m.activeGrantCount, 1);
  });

  it("excludes hidden and rejected interests from the visible interest trail", () => {
    const s = createInitialPersonalDemoSnapshot();
    const candidate = s.interests.find((i) => i.status === "CANDIDATE")!;
    s.interests = s.interests.map((i) =>
      i.id === candidate.id ? { ...i, status: "HIDDEN" as const } : i,
    );
    const visible = visibleInterests(s);
    assert.ok(visible.every((i) => i.status === "CONFIRMED"));
    assert.ok(visible.every((i) => i.status !== "HIDDEN" && i.status !== "REJECTED"));
  });

  it("keeps candidates clearly separated and never promoted implicitly", () => {
    const s = createInitialPersonalDemoSnapshot();
    const candidate = s.interests.find((i) => i.status === "CANDIDATE")!;
    assert.equal(candidate.source, "AGENT_CANDIDATE");
    const confirmed = deriveOverview(s).confirmedInterestCount;
    assert.equal(confirmed, 1); // 候选不计入正式兴趣
  });

  it("produces a schemaVersion-1 snapshot with all six state subtrees", () => {
    const s = createInitialPersonalDemoSnapshot();
    assert.equal(s.schemaVersion, 1);
    assert.ok(Array.isArray(s.interests));
    assert.ok(Array.isArray(s.resumes));
    assert.ok(Array.isArray(s.journeys));
    assert.ok(Array.isArray(s.saves));
    assert.ok(Array.isArray(s.notes));
    assert.ok(Array.isArray(s.grants));
  });
});
