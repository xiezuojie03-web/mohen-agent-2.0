import { describe, it, beforeEach, vi } from "vitest";
import assert from "node:assert/strict";
import type { PersonalDemoSnapshot } from "../../apps/web/app/lib/personal/demo-personal-fixtures";
import { createInitialPersonalDemoSnapshot } from "../../apps/web/app/lib/personal/demo-personal-fixtures";

// 以内存实现替换 session 存储，使仓库变更逻辑可在 Node 环境隔离验证（B3 §11.7.1）。
const state = vi.hoisted(() => ({ snapshot: null as PersonalDemoSnapshot | null }));

vi.mock("../../apps/web/app/lib/personal/demo-personal-session", () => ({
  readPersonalDemoState: () => state.snapshot,
  writePersonalDemoState: (next: PersonalDemoSnapshot) => {
    state.snapshot = next;
  },
}));

import { personalDemoRepository } from "../../apps/web/app/lib/personal/demo-personal-repository";

describe("STC-04 personal demo repository", () => {
  beforeEach(() => {
    state.snapshot = createInitialPersonalDemoSnapshot();
  });

  it("confirms a candidate interest only on explicit action", () => {
    const candidate = state.snapshot!.interests.find((i) => i.status === "CANDIDATE")!;
    personalDemoRepository.confirmInterest(candidate.id);
    const after = state.snapshot!.interests.find((i) => i.id === candidate.id)!;
    assert.equal(after.status, "CONFIRMED");
  });

  it("rejects a candidate without promoting it", () => {
    const candidate = state.snapshot!.interests.find((i) => i.status === "CANDIDATE")!;
    personalDemoRepository.rejectInterest(candidate.id);
    assert.equal(state.snapshot!.interests.find((i) => i.id === candidate.id)!.status, "REJECTED");
  });

  it("revokes a grant and leaves other records intact", () => {
    const grant = state.snapshot!.grants.find((g) => g.status === "ACTIVE")!;
    const interestCount = state.snapshot!.interests.length;
    personalDemoRepository.revokeGrant(grant.id);
    assert.equal(state.snapshot!.grants.find((g) => g.id === grant.id)!.status, "REVOKED");
    assert.equal(state.snapshot!.interests.length, interestCount);
  });

  it("transitions a journey status explicitly", () => {
    const journey = state.snapshot!.journeys.find((j) => j.status === "IN_PROGRESS")!;
    personalDemoRepository.setJourneyStatus(journey.id, "PAUSED");
    assert.equal(state.snapshot!.journeys.find((j) => j.id === journey.id)!.status, "PAUSED");
  });

  it("removes a save and a note by id", () => {
    const save = state.snapshot!.saves[0];
    const note = state.snapshot!.notes[0];
    personalDemoRepository.removeSave(save.id);
    personalDemoRepository.removeNote(note.id);
    assert.ok(!state.snapshot!.saves.some((x) => x.id === save.id));
    assert.ok(!state.snapshot!.notes.some((x) => x.id === note.id));
  });
});
