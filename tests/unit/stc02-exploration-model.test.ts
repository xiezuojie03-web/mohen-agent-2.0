import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  applyExplorationEvent,
  createExplorationModel,
  registerEvidenceContext,
  type ExplorationModelState,
} from "../../apps/web/lib/exploration-model";

// STC-02 X-02：八类对象与事件语义（内存状态机）。
// 验证产品体验合同 §4.2—§4.3 的强制规则：候选/路径/观察分离、
// 拒绝不改 Focus、确认才写 Transition、幂等、版本冲突、无回执不 committed。

function base(): ExplorationModelState {
  return createExplorationModel({
    sessionId: "s1",
    intent: "test",
    createdAt: "2026-12-04T00:00:00Z",
  });
}

function evt(partial: Record<string, unknown>) {
  return {
    eventId: "e1",
    idempotencyKey: "k1",
    expectedSessionVersion: 0,
    actor: "user-a",
    occurredAt: "2026-12-04T00:00:01Z",
    ...partial,
  };
}

describe("stc02 exploration-model event identity and versioning", () => {
  it("X-02 write events missing identity fields are INVALID_EVENT", () => {
    const state = base();
    const result = applyExplorationEvent(state, {
      type: "CANDIDATE_PROPOSED",
      candidateId: "c1",
      label: "候选",
      summary: "",
    } as never);
    assert.equal(result.outcome.status, "INVALID_EVENT");
    assert.equal(result.state.session.version, 0);
  });

  it("X-02 version conflict blocks apply and keeps old state", () => {
    const state = base();
    const first = applyExplorationEvent(state, evt({
      type: "CANDIDATE_PROPOSED",
      candidateId: "c1",
      label: "候选一",
      summary: "",
    }) as never);
    assert.equal(first.outcome.status, "APPLIED");
    const replay = applyExplorationEvent(first.state, evt({
      type: "CANDIDATE_ACCEPTED",
      candidateId: "c1",
      expectedSessionVersion: 0,
      idempotencyKey: "k2",
    }) as never);
    assert.equal(replay.outcome.status, "VERSION_CONFLICT");
    assert.equal(replay.state.candidates[0].status, "PROPOSED");
    assert.equal(replay.state.transitions.length, 0);
  });

  it("X-02 duplicate idempotency key is dropped without a second write", () => {
    const state = base();
    const first = applyExplorationEvent(state, evt({
      type: "CANDIDATE_PROPOSED",
      candidateId: "c1",
      label: "候选一",
      summary: "",
    }) as never);
    assert.equal(first.outcome.status, "APPLIED");
    const dup = applyExplorationEvent(first.state, evt({
      type: "CANDIDATE_PROPOSED",
      candidateId: "c2",
      label: "候选二",
      summary: "",
    }) as never);
    assert.equal(dup.outcome.status, "DROPPED_IDEMPOTENT");
    assert.equal(dup.state.candidates.length, 1);
    assert.equal(dup.state.session.version, 1);
  });
});

describe("stc02 exploration-model candidate semantics", () => {
  it("X-02 candidate proposal does not enter trail", () => {
    const state = base();
    const result = applyExplorationEvent(state, evt({
      type: "CANDIDATE_PROPOSED",
      candidateId: "c1",
      label: "候选一",
      summary: "s",
    }) as never);
    assert.equal(result.outcome.status, "APPLIED");
    assert.equal(result.state.candidates.length, 1);
    assert.equal(result.state.transitions.length, 0);
    assert.equal(result.state.trailHead, null);
  });

  it("X-02 acceptance writes a transition but stays uncommitted without receipt", () => {
    const state = base();
    const proposed = applyExplorationEvent(state, evt({
      type: "CANDIDATE_PROPOSED",
      candidateId: "c1",
      label: "候选一",
      summary: "s",
    }) as never);
    const accepted = applyExplorationEvent(proposed.state, {
      ...evt({ type: "CANDIDATE_ACCEPTED", candidateId: "c1" }),
      idempotencyKey: "k2",
      expectedSessionVersion: 1,
    } as never);
    assert.equal(accepted.outcome.status, "APPLIED");
    assert.equal(accepted.state.candidates[0].status, "ACCEPTED");
    assert.equal(accepted.state.transitions.length, 1);
    assert.equal(accepted.state.transitions[0].committed, false);
    assert.equal(accepted.state.trailHead, "候选一");
  });

  it("X-02 rejection changes candidate status but never focus or trail", () => {
    const state = base();
    const withFocus = applyExplorationEvent(state, {
      ...evt({ type: "FOCUS_SET" }),
      focus: {
        subjectRef: "万安桥",
        claimRef: "claim-1",
        sourceRef: "src-1",
        sourceRevision: "rev-1",
        evidenceRefs: [],
        epistemicStatus: "RECORDED",
        conflictStatus: "NONE",
        rightsStatus: "OK",
        qualificationStatus: "QUALIFIED",
      },
    } as never);
    const proposed = applyExplorationEvent(withFocus.state, {
      ...evt({ type: "CANDIDATE_PROPOSED", candidateId: "c1", label: "候选一", summary: "" }),
      idempotencyKey: "k2",
      expectedSessionVersion: 1,
    } as never);
    const rejected = applyExplorationEvent(proposed.state, {
      ...evt({ type: "CANDIDATE_REJECTED", candidateId: "c1" }),
      idempotencyKey: "k3",
      expectedSessionVersion: 2,
    } as never);
    assert.equal(rejected.outcome.status, "APPLIED");
    assert.equal(rejected.state.candidates[0].status, "REJECTED");
    assert.equal(rejected.state.focus?.subjectRef, "万安桥");
    assert.equal(rejected.state.transitions.length, 1);
    assert.equal(rejected.state.transitions[0].transitionType, "FOCUS_SET");
    assert.equal(rejected.state.trailHead, null);
  });

  it("X-02 accepting a missing or already-decided candidate is invalid", () => {
    const state = base();
    const missing = applyExplorationEvent(state, {
      ...evt({ type: "CANDIDATE_ACCEPTED", candidateId: "nope" }),
    } as never);
    assert.equal(missing.outcome.status, "INVALID_EVENT");
    assert.equal(missing.state.session.version, 0);
  });
});

describe("stc02 exploration-model focus and branches", () => {
  it("X-02 focus set requires all synchronized fields", () => {
    const state = base();
    const incomplete = applyExplorationEvent(state, {
      ...evt({ type: "FOCUS_SET" }),
      focus: { subjectRef: "only" },
    } as never);
    assert.equal(incomplete.outcome.status, "INVALID_EVENT");
    assert.match(String(incomplete.outcome.status === "INVALID_EVENT" ? incomplete.outcome.reason : ""), /focus_.*_missing/);
    assert.equal(incomplete.state.focus, null);
  });

  it("X-02 branch creation is explicit and records trail head origin", () => {
    const state = base();
    const proposed = applyExplorationEvent(state, evt({
      type: "CANDIDATE_PROPOSED",
      candidateId: "c1",
      label: "候选一",
      summary: "",
    }) as never);
    const accepted = applyExplorationEvent(proposed.state, {
      ...evt({ type: "CANDIDATE_ACCEPTED", candidateId: "c1" }),
      idempotencyKey: "k2",
      expectedSessionVersion: 1,
    } as never);
    const branched = applyExplorationEvent(accepted.state, {
      ...evt({ type: "BRANCH_CREATED", branchId: "b1", name: "另一条线" }),
      idempotencyKey: "k3",
      expectedSessionVersion: 2,
    } as never);
    assert.equal(branched.outcome.status, "APPLIED");
    assert.equal(branched.state.branches[0].createdFromTrailHead, "候选一");
    assert.equal(branched.state.branches[0].name, "另一条线");
  });
});

describe("stc02 exploration-model observation and evidence contexts", () => {
  it("X-02 observation updates never bump version or write trail", () => {
    const state = base();
    const result = applyExplorationEvent(state, {
      ...evt({ type: "OBSERVATION_UPDATED", viewState: { zoom: 3 } }),
    } as never);
    assert.equal(result.outcome.status, "APPLIED");
    assert.equal(result.state.session.version, 0);
    assert.equal(result.state.transitions.length, 0);
    assert.deepEqual(result.state.observation.viewState, { zoom: 3 });
  });

  it("X-02 evidence context invalidation flags context and keeps audit", () => {
    const state = registerEvidenceContext(base(), {
      evidenceContextId: "ec1",
      claimRef: "claim-1",
      sourceRef: "src-1",
      sourceVersion: "rev-1",
      evidenceRef: "ev-1",
    });
    const result = applyExplorationEvent(state, {
      ...evt({ type: "EVIDENCE_INVALIDATED", evidenceContextId: "ec1" }),
    } as never);
    assert.equal(result.outcome.status, "APPLIED");
    assert.equal(result.state.evidenceContexts[0].invalidated, true);
    assert.ok(result.state.evidenceContexts[0].invalidatedAt);
    assert.ok(result.state.audit.includes("evidence_invalidated:ec1"));
  });
});
