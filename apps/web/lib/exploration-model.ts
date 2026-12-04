// X-02：EXP 八类对象与事件语义（纯内存模型，无 IO、无持久化）。
// 对齐产品体验合同 §4.2—§4.3：
// - 候选路径、实际采纳路径和观察历史严格分离；
// - 用户明确接受后才提交 Transition；拒绝建议不得改变 Focus；
// - Trail 只记录实际采纳路径；Branch 由用户明确创建；
// - 缩放/平移/局部观察只改变临时观察状态，不自动写入路径；
// - 写操作具备 event_id/idempotency_key/expected_session_version；
// - 无 COMMITTED 回执不得显示成功。
// H-12 未关闭前不开放完整持久化：本模块是内存状态机，刷新即失，
// UI 层必须如实标注「未持久化」，不得把内存模型冒充服务端真源。

export interface ExplorationSessionModel {
  sessionId: string;
  intent: string | null;
  createdAt: string;
  version: number;
}

export interface FocusState {
  subjectRef: string;
  claimRef: string;
  sourceRef: string;
  sourceRevision: string;
  evidenceRefs: string[];
  epistemicStatus: string;
  conflictStatus: string;
  rightsStatus: string;
  qualificationStatus: string;
}

export type CandidateStatus = "PROPOSED" | "ACCEPTED" | "REJECTED" | "EXPIRED";

export interface CandidateState {
  candidateId: string;
  label: string;
  summary: string;
  status: CandidateStatus;
  proposedAt: string;
  decidedAt: string | null;
}

export interface TransitionRecord {
  eventId: string;
  idempotencyKey: string;
  sessionVersion: number;
  transitionType: "CANDIDATE_ACCEPTED" | "FOCUS_SET" | "BRANCH_CREATED";
  from: string | null;
  to: string;
  actor: string;
  occurredAt: string;
  committed: boolean;
}

export interface BranchState {
  branchId: string;
  name: string;
  createdFromTrailHead: string | null;
  createdAt: string;
}

export interface ObservationState {
  viewState: Record<string, unknown>;
  lastUpdatedAt: string | null;
}

export interface EvidenceContextState {
  evidenceContextId: string;
  claimRef: string;
  sourceRef: string;
  sourceVersion: string;
  evidenceRef: string;
  invalidated: boolean;
  invalidatedAt: string | null;
}

export interface ExplorationModelState {
  session: ExplorationSessionModel;
  focus: FocusState | null;
  candidates: CandidateState[];
  transitions: TransitionRecord[];
  trailHead: string | null;
  branches: BranchState[];
  observation: ObservationState;
  evidenceContexts: EvidenceContextState[];
  appliedKeys: string[];
  audit: string[];
}

export type ExplorationEvent =
  | { type: "CANDIDATE_PROPOSED"; eventId: string; idempotencyKey: string; expectedSessionVersion: number; actor: string; occurredAt: string; candidateId: string; label: string; summary: string }
  | { type: "CANDIDATE_ACCEPTED"; eventId: string; idempotencyKey: string; expectedSessionVersion: number; actor: string; occurredAt: string; candidateId: string }
  | { type: "CANDIDATE_REJECTED"; eventId: string; idempotencyKey: string; expectedSessionVersion: number; actor: string; occurredAt: string; candidateId: string }
  | { type: "CANDIDATE_EXPIRED"; eventId: string; idempotencyKey: string; expectedSessionVersion: number; actor: string; occurredAt: string; candidateId: string }
  | { type: "FOCUS_SET"; eventId: string; idempotencyKey: string; expectedSessionVersion: number; actor: string; occurredAt: string; focus: FocusState }
  | { type: "BRANCH_CREATED"; eventId: string; idempotencyKey: string; expectedSessionVersion: number; actor: string; occurredAt: string; branchId: string; name: string }
  | { type: "OBSERVATION_UPDATED"; eventId: string; idempotencyKey: string; actor: string; occurredAt: string; viewState: Record<string, unknown> }
  | { type: "EVIDENCE_INVALIDATED"; eventId: string; idempotencyKey: string; expectedSessionVersion: number; actor: string; occurredAt: string; evidenceContextId: string };

export type ApplyOutcome =
  | { status: "APPLIED" }
  | { status: "DROPPED_IDEMPOTENT" }
  | { status: "VERSION_CONFLICT"; expected: number; actual: number }
  | { status: "INVALID_EVENT"; reason: string };

const FOCUS_REQUIRED_FIELDS = [
  "subjectRef",
  "claimRef",
  "sourceRef",
  "sourceRevision",
  "epistemicStatus",
  "conflictStatus",
  "rightsStatus",
  "qualificationStatus",
] as const;

function hasField(object: unknown, field: string): boolean {
  return (
    typeof object === "object" &&
    object !== null &&
    typeof (object as Record<string, unknown>)[field] === "string" &&
    String((object as Record<string, unknown>)[field]).trim().length > 0
  );
}

export function createExplorationModel(session: {
  sessionId: string;
  intent: string | null;
  createdAt: string;
}): ExplorationModelState {
  return {
    session: { ...session, version: 0 },
    focus: null,
    candidates: [],
    transitions: [],
    trailHead: null,
    branches: [],
    observation: { viewState: {}, lastUpdatedAt: null },
    evidenceContexts: [],
    appliedKeys: [],
    audit: [],
  };
}

export function applyExplorationEvent(
  state: ExplorationModelState,
  event: ExplorationEvent,
): { state: ExplorationModelState; outcome: ApplyOutcome } {
  const isWrite =
    event.type !== "OBSERVATION_UPDATED";

  if (
    !event.eventId ||
    !event.idempotencyKey ||
    !event.actor ||
    !event.occurredAt
  ) {
    return { state, outcome: { status: "INVALID_EVENT", reason: "missing_event_identity_fields" } };
  }

  if (isWrite && state.appliedKeys.includes(event.idempotencyKey)) {
    return { state, outcome: { status: "DROPPED_IDEMPOTENT" } };
  }

  const expected = (event as { expectedSessionVersion?: number }).expectedSessionVersion;
  if (isWrite && (typeof expected !== "number" || expected !== state.session.version)) {
    return {
      state,
      outcome: {
        status: "VERSION_CONFLICT",
        expected: typeof expected === "number" ? expected : NaN,
        actual: state.session.version,
      },
    };
  }

  const commit = (): ExplorationModelState => ({
    ...state,
    session: { ...state.session, version: state.session.version + 1 },
    appliedKeys: [...state.appliedKeys, event.idempotencyKey],
  });

  switch (event.type) {
    case "CANDIDATE_PROPOSED": {
      if (!event.candidateId || !event.label) {
        return { state, outcome: { status: "INVALID_EVENT", reason: "candidate_identity_missing" } };
      }
      const next = commit();
      next.candidates = [
        ...state.candidates,
        {
          candidateId: event.candidateId,
          label: event.label,
          summary: event.summary ?? "",
          status: "PROPOSED",
          proposedAt: event.occurredAt,
          decidedAt: null,
        },
      ];
      next.audit = [...state.audit, `candidate_proposed:${event.candidateId}`];
      return { state: next, outcome: { status: "APPLIED" } };
    }

    case "CANDIDATE_ACCEPTED": {
      const candidate = state.candidates.find((c) => c.candidateId === event.candidateId);
      if (!candidate || candidate.status !== "PROPOSED") {
        return { state, outcome: { status: "INVALID_EVENT", reason: "candidate_not_accept_pending" } };
      }
      const next = commit();
      next.candidates = state.candidates.map((c) =>
        c.candidateId === event.candidateId
          ? { ...c, status: "ACCEPTED" as CandidateStatus, decidedAt: event.occurredAt }
          : c,
      );
      // 用户确认才写 Transition；内存模型无服务端回执，committed 恒 false（§4.3 无回执不显示成功）。
      const transition: TransitionRecord = {
        eventId: event.eventId,
        idempotencyKey: event.idempotencyKey,
        sessionVersion: next.session.version,
        transitionType: "CANDIDATE_ACCEPTED",
        from: state.trailHead,
        to: candidate.label,
        actor: event.actor,
        occurredAt: event.occurredAt,
        committed: false,
      };
      next.transitions = [...state.transitions, transition];
      next.trailHead = candidate.label;
      next.audit = [...state.audit, `candidate_accepted:${event.candidateId}`];
      return { state: next, outcome: { status: "APPLIED" } };
    }

    case "CANDIDATE_REJECTED": {
      const candidate = state.candidates.find((c) => c.candidateId === event.candidateId);
      if (!candidate || candidate.status !== "PROPOSED") {
        return { state, outcome: { status: "INVALID_EVENT", reason: "candidate_not_reject_pending" } };
      }
      const next = commit();
      // 拒绝建议不得改变 Focus；不写 Transition、不写 Trail。
      next.candidates = state.candidates.map((c) =>
        c.candidateId === event.candidateId
          ? { ...c, status: "REJECTED" as CandidateStatus, decidedAt: event.occurredAt }
          : c,
      );
      next.audit = [...state.audit, `candidate_rejected:${event.candidateId}`];
      return { state: next, outcome: { status: "APPLIED" } };
    }

    case "CANDIDATE_EXPIRED": {
      const candidate = state.candidates.find((c) => c.candidateId === event.candidateId);
      if (!candidate || candidate.status !== "PROPOSED") {
        return { state, outcome: { status: "INVALID_EVENT", reason: "candidate_not_expire_pending" } };
      }
      const next = commit();
      next.candidates = state.candidates.map((c) =>
        c.candidateId === event.candidateId
          ? { ...c, status: "EXPIRED" as CandidateStatus, decidedAt: event.occurredAt }
          : c,
      );
      next.audit = [...state.audit, `candidate_expired:${event.candidateId}`];
      return { state: next, outcome: { status: "APPLIED" } };
    }

    case "FOCUS_SET": {
      for (const field of FOCUS_REQUIRED_FIELDS) {
        if (!hasField(event.focus, field)) {
          return { state, outcome: { status: "INVALID_EVENT", reason: `focus_${field}_missing` } };
        }
      }
      const next = commit();
      next.focus = { ...event.focus };
      const transition: TransitionRecord = {
        eventId: event.eventId,
        idempotencyKey: event.idempotencyKey,
        sessionVersion: next.session.version,
        transitionType: "FOCUS_SET",
        from: state.focus?.subjectRef ?? null,
        to: event.focus.subjectRef,
        actor: event.actor,
        occurredAt: event.occurredAt,
        committed: false,
      };
      next.transitions = [...state.transitions, transition];
      next.audit = [...state.audit, `focus_set:${event.focus.subjectRef}`];
      return { state: next, outcome: { status: "APPLIED" } };
    }

    case "BRANCH_CREATED": {
      if (!event.branchId || !event.name) {
        return { state, outcome: { status: "INVALID_EVENT", reason: "branch_identity_missing" } };
      }
      const next = commit();
      next.branches = [
        ...state.branches,
        {
          branchId: event.branchId,
          name: event.name,
          createdFromTrailHead: state.trailHead,
          createdAt: event.occurredAt,
        },
      ];
      next.audit = [...state.audit, `branch_created:${event.branchId}`];
      return { state: next, outcome: { status: "APPLIED" } };
    }

    case "OBSERVATION_UPDATED": {
      // 观察只改临时状态：不 bump 版本、不写 Trail、不写审计路径。
      const next: ExplorationModelState = { ...state };
      next.observation = { viewState: { ...event.viewState }, lastUpdatedAt: event.occurredAt };
      return { state: next, outcome: { status: "APPLIED" } };
    }

    case "EVIDENCE_INVALIDATED": {
      const context = state.evidenceContexts.find(
        (c) => c.evidenceContextId === event.evidenceContextId,
      );
      if (!context) {
        return { state, outcome: { status: "INVALID_EVENT", reason: "evidence_context_not_found" } };
      }
      const next = commit();
      next.evidenceContexts = state.evidenceContexts.map((c) =>
        c.evidenceContextId === event.evidenceContextId
          ? { ...c, invalidated: true, invalidatedAt: event.occurredAt }
          : c,
      );
      next.audit = [...state.audit, `evidence_invalidated:${event.evidenceContextId}`];
      return { state: next, outcome: { status: "APPLIED" } };
    }
  }
}

export function registerEvidenceContext(
  state: ExplorationModelState,
  context: Omit<EvidenceContextState, "invalidated" | "invalidatedAt">,
): ExplorationModelState {
  const next: ExplorationModelState = { ...state };
  next.evidenceContexts = [
    ...state.evidenceContexts,
    { ...context, invalidated: false, invalidatedAt: null },
  ];
  return next;
}
