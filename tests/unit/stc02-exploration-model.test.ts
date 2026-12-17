import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  applyExplorationEvent,
  branchPath,
  canStepBack,
  canStepForward,
  createExplorationModel,
  registerEvidenceContext,
  type ExplorationModelState,
  type FocusState,
} from "../../apps/web/lib/exploration-model";

// STC-02 X-02：八类对象与事件语义（内存状态机）。
// 验证 B3 §11.4.3—§11.4.5 的强制规则：候选/路径/观察分离、
// 拒绝不改 Focus、确认才写 Transition、幂等、版本冲突、无回执不 committed、
// 回退/前进只移动分支 head（不删除历史）、回到起点、分支创建/切换与精确 Focus 快照恢复。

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

function focusFor(subject: string): FocusState {
  return {
    subjectRef: subject,
    claimRef: `claim-${subject}`,
    sourceRef: `src-${subject}`,
    sourceRevision: `rev-${subject}`,
    evidenceRefs: [`ev-${subject}`],
    epistemicStatus: "RECORDED",
    conflictStatus: "NONE",
    rightsStatus: "OK",
    qualificationStatus: "QUALIFIED",
  };
}

/** 提交一个 FOCUS_SET，返回新状态（自动使用当前版本）。 */
function focus(state: ExplorationModelState, subject: string | undefined, eventId: string) {
  return applyExplorationEvent(state, {
    eventId,
    idempotencyKey: `focus-${eventId}`,
    expectedSessionVersion: state.session.version,
    actor: "user-a",
    occurredAt: "2026-12-04T00:00:02Z",
    type: "FOCUS_SET",
    focus: focusFor(subject ?? `obj-${eventId}`),
    label: subject ?? `obj-${eventId}`,
  } as never);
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
      focus: focusFor("obj-a"),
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
      targetRef: "obj-b",
    }) as never);
    assert.equal(result.outcome.status, "APPLIED");
    assert.equal(result.state.candidates.length, 1);
    assert.equal(result.state.candidates[0].targetRef, "obj-b");
    assert.equal(result.state.transitions.length, 0);
    assert.equal(result.state.trailHead, null);
  });

  it("X-02 acceptance writes a committed-path transition but stays uncommitted without receipt", () => {
    const rooted = focus(base(), "obj-a", "e1");
    assert.equal(rooted.outcome.status, "APPLIED");
    const proposed = applyExplorationEvent(rooted.state, {
      ...evt({ type: "CANDIDATE_PROPOSED", candidateId: "c1", label: "候选一", summary: "s", targetRef: "obj-b" }),
      idempotencyKey: "k2",
      expectedSessionVersion: rooted.state.session.version,
    } as never);
    const accepted = applyExplorationEvent(proposed.state, {
      ...evt({ type: "CANDIDATE_ACCEPTED", candidateId: "c1", focus: focusFor("obj-b"), label: "候选一" }),
      idempotencyKey: "k3",
      expectedSessionVersion: proposed.state.session.version,
    } as never);
    assert.equal(accepted.outcome.status, "APPLIED");
    assert.equal(accepted.state.candidates[0].status, "ACCEPTED");
    assert.equal(accepted.state.transitions.length, 1);
    assert.equal(accepted.state.transitions[0].committed, false);
    assert.equal(accepted.state.transitions[0].to, "obj-b");
    assert.equal(accepted.state.transitions[0].candidateRef, "c1");
    assert.equal(accepted.state.focus?.subjectRef, "obj-b");
    assert.equal(accepted.state.trailHead, "候选一");
  });

  it("X-02 acceptance requires the candidate target focus and rejects identity mismatch", () => {
    const rooted = focus(base(), "obj-a", "e1");
    const proposed = applyExplorationEvent(rooted.state, {
      ...evt({ type: "CANDIDATE_PROPOSED", candidateId: "c1", label: "候选一", summary: "", targetRef: "obj-b" }),
      idempotencyKey: "k2",
      expectedSessionVersion: rooted.state.session.version,
    } as never);
    const missingFocus = applyExplorationEvent(proposed.state, {
      ...evt({ type: "CANDIDATE_ACCEPTED", candidateId: "c1" }),
      idempotencyKey: "k3",
      expectedSessionVersion: proposed.state.session.version,
    } as never);
    assert.equal(missingFocus.outcome.status, "INVALID_EVENT");
    const wrongTarget = applyExplorationEvent(proposed.state, {
      ...evt({ type: "CANDIDATE_ACCEPTED", candidateId: "c1", focus: focusFor("obj-zzz") }),
      idempotencyKey: "k4",
      expectedSessionVersion: proposed.state.session.version,
    } as never);
    assert.equal(wrongTarget.outcome.status, "INVALID_EVENT");
  });

  it("X-02 rejection changes candidate status but never focus or trail", () => {
    const rooted = focus(base(), "obj-a", "e1");
    const proposed = applyExplorationEvent(rooted.state, {
      ...evt({ type: "CANDIDATE_PROPOSED", candidateId: "c1", label: "候选一", summary: "", targetRef: "obj-b" }),
      idempotencyKey: "k2",
      expectedSessionVersion: rooted.state.session.version,
    } as never);
    const rejected = applyExplorationEvent(proposed.state, {
      ...evt({ type: "CANDIDATE_REJECTED", candidateId: "c1" }),
      idempotencyKey: "k3",
      expectedSessionVersion: proposed.state.session.version,
    } as never);
    assert.equal(rejected.outcome.status, "APPLIED");
    assert.equal(rejected.state.candidates[0].status, "REJECTED");
    assert.equal(rejected.state.focus?.subjectRef, "obj-a");
    assert.equal(rejected.state.transitions.length, 0);
    assert.equal(rejected.state.trailHead, "obj-a");
  });

  it("X-02 accepting a missing or already-decided candidate is invalid", () => {
    const state = base();
    const missing = applyExplorationEvent(state, {
      ...evt({ type: "CANDIDATE_ACCEPTED", candidateId: "nope", focus: focusFor("obj-a") }),
    } as never);
    assert.equal(missing.outcome.status, "INVALID_EVENT");
    assert.equal(missing.state.session.version, 0);
  });
});

describe("stc02 exploration-model focus, trail and branches", () => {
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

  it("X-02 first focus establishes the branch root without inventing a transition", () => {
    const rooted = focus(base(), "obj-a", "e1");
    assert.equal(rooted.outcome.status, "APPLIED");
    assert.equal(rooted.state.transitions.length, 0);
    assert.equal(rooted.state.focus?.subjectRef, "obj-a");
    assert.equal(rooted.state.branches[0].rootFocus?.subjectRef, "obj-a");
    assert.equal(canStepBack(rooted.state), false);
    assert.equal(branchPath(rooted.state, "main").length, 1);
  });

  it("X-02 setting the same subject again is refused (no duplicate identity)", () => {
    const rooted = focus(base(), "obj-a", "e1");
    const again = focus(rooted.state, "obj-a", "e2");
    assert.equal(again.outcome.status, "INVALID_EVENT");
    assert.equal(again.state.session.version, rooted.state.session.version);
  });

  it("X-02 back step restores the previous focus without deleting history; forward returns", () => {
    const step1 = focus(base(), "obj-a", "e1");
    const step2 = focus(step1.state, "obj-b", "e2");
    const step3 = focus(step2.state, "obj-c", "e3");
    assert.equal(step3.state.transitions.length, 2);
    assert.equal(step3.state.focus?.subjectRef, "obj-c");

    const back = applyExplorationEvent(step3.state, {
      ...evt({ type: "BACK_STEP" }),
      idempotencyKey: "back-1",
      expectedSessionVersion: step3.state.session.version,
    } as never);
    assert.equal(back.outcome.status, "APPLIED");
    assert.equal(back.state.focus?.subjectRef, "obj-b");
    assert.equal(back.state.transitions.length, 2, "回退不得删除历史转换");
    assert.equal(canStepForward(back.state), true);

    const forward = applyExplorationEvent(back.state, {
      ...evt({ type: "FORWARD_STEP" }),
      idempotencyKey: "fwd-1",
      expectedSessionVersion: back.state.session.version,
    } as never);
    assert.equal(forward.state.focus?.subjectRef, "obj-c");

    const atRoot = applyExplorationEvent(back.state, {
      ...evt({ type: "BACK_STEP" }),
      idempotencyKey: "back-2",
      expectedSessionVersion: back.state.session.version,
    } as never);
    assert.equal(atRoot.state.focus?.subjectRef, "obj-a");
    assert.equal(canStepBack(atRoot.state), false);
    const beyondRoot = applyExplorationEvent(atRoot.state, {
      ...evt({ type: "BACK_STEP" }),
      idempotencyKey: "back-3",
      expectedSessionVersion: atRoot.state.session.version,
    } as never);
    assert.equal(beyondRoot.outcome.status, "INVALID_EVENT");
  });

  it("X-02 return to start restores the branch root focus and keeps the session", () => {
    const step1 = focus(base(), "obj-a", "e1");
    const step2 = focus(step1.state, "obj-b", "e2");
    const rooted = applyExplorationEvent(step2.state, {
      ...evt({ type: "RETURN_START" }),
      idempotencyKey: "root-1",
      expectedSessionVersion: step2.state.session.version,
    } as never);
    assert.equal(rooted.outcome.status, "APPLIED");
    assert.equal(rooted.state.focus?.subjectRef, "obj-a");
    assert.equal(rooted.state.transitions.length, 1, "回到起点不删除历史");
    assert.equal(rooted.state.branches[0].headIndex, -1);
  });

  it("X-02 branch creation forks the current path and branch switch restores that branch focus", () => {
    const step1 = focus(base(), "obj-a", "e1");
    const step2 = focus(step1.state, "obj-b", "e2");
    const branched = applyExplorationEvent(step2.state, {
      ...evt({ type: "BRANCH_CREATED", branchId: "b1", name: "另一条线" }),
      idempotencyKey: "branch-1",
      expectedSessionVersion: step2.state.session.version,
    } as never);
    assert.equal(branched.outcome.status, "APPLIED");
    const branch = branched.state.branches.find((b) => b.branchId === "b1");
    assert.ok(branch);
    assert.equal(branch?.parentBranchId, "main");
    assert.equal(branch?.transitionIds.length, 1, "分叉继承分叉点的既有路径");
    assert.equal(branched.state.activeBranchId, "b1");
    assert.equal(branched.state.focus?.subjectRef, "obj-b");

    const diverge = focus(branched.state, "obj-x", "e3");
    assert.equal(diverge.state.focus?.subjectRef, "obj-x");
    const mainBranch = diverge.state.branches.find((b) => b.branchId === "main");
    assert.equal(mainBranch?.headIndex, 0, "主线 head 不因分支前进而改变");
    assert.equal(mainBranch?.transitionIds.length, 1);

    const switched = applyExplorationEvent(diverge.state, {
      ...evt({ type: "BRANCH_SWITCHED", branchId: "main" }),
      idempotencyKey: "switch-1",
      expectedSessionVersion: diverge.state.session.version,
    } as never);
    assert.equal(switched.outcome.status, "APPLIED");
    assert.equal(switched.state.activeBranchId, "main");
    assert.equal(switched.state.focus?.subjectRef, "obj-b");
    const backToBranch = applyExplorationEvent(switched.state, {
      ...evt({ type: "BRANCH_SWITCHED", branchId: "b1" }),
      idempotencyKey: "switch-2",
      expectedSessionVersion: switched.state.session.version,
    } as never);
    assert.equal(backToBranch.state.focus?.subjectRef, "obj-x");
  });

  it("X-02 focus snapshot is restored exactly (source/evidence stay bound to the object)", () => {
    const step1 = focus(base(), "obj-a", "e1");
    const step2 = focus(step1.state, "obj-b", "e2");
    const back = applyExplorationEvent(step2.state, {
      ...evt({ type: "BACK_STEP" }),
      idempotencyKey: "back-1",
      expectedSessionVersion: step2.state.session.version,
    } as never);
    assert.deepEqual(back.state.focus, focusFor("obj-a"));
    assert.deepEqual(back.state.transitions[0].toFocus, focusFor("obj-b"));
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
