// X-02：EXP 八类对象与事件语义（纯内存模型，无 IO、无持久化）。
// 对齐 B3 §11.4.3—§11.4.5：
// - 候选路径、实际采纳路径和观察历史严格分离；
// - 用户明确接受后才提交 Transition；拒绝建议不得改变 Focus；
// - Trail 只由已提交 Transition 形成，且 append-only；回退/前进只移动分支 head，
//   不删除历史、不跳入其他分支、不把知识关系混入路径；
// - 回到起点移动到本次分支根焦点，不等于返回 HOME，也不结束会话；
// - Branch 由用户明确创建；创建时继承分叉点的既有路径，各分支独立保留；
// - 缩放/平移/局部观察/面板开合只改变临时观察状态，不写 Trail；
// - 写操作具备 event_id/idempotency_key/expected_session_version；
// - 无 COMMITTED 回执不得显示成功（committed 恒 false，Live 持久化未开放）。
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
  /** 候选目标对象（typed ref）；为空表示该候选不指向明确对象。 */
  targetRef: string | null;
  /** 提出候选的来源：本地规则夹具 / 全局墨痕建议（用户明确采纳后才提交）。 */
  proposedBy: "demo_rule" | "mohen_suggestion";
  /** 推荐理由与证据边界（候选不等于已证关系）。 */
  rationale: string | null;
  /** 证据引用（Demo 为 demo: 命名空间）。 */
  evidenceRefs: string[];
}

export interface TransitionRecord {
  transitionId: string;
  eventId: string;
  idempotencyKey: string;
  sessionVersion: number;
  transitionType: "CANDIDATE_ACCEPTED" | "FOCUS_SET";
  branchId: string;
  candidateRef: string | null;
  from: string | null;
  /** 进入该转换前的完整 Focus 快照：回退时精确恢复，不重新推断。 */
  fromFocus: FocusState | null;
  to: string;
  /** 该转换提交后的完整 Focus 快照。 */
  toFocus: FocusState;
  /** 可读标签（仅用于路径导航展示；身份仍以 subjectRef 为准）。 */
  label: string | null;
  actor: string;
  occurredAt: string;
  /** 无服务端回执时为 false：不得显示为已持久化/已提交到服务端。 */
  committed: boolean;
}

export interface BranchState {
  branchId: string;
  name: string;
  parentBranchId: string | null;
  /** 分叉点转换（分支创建时活动分支的 head）；主线为 null。 */
  forkTransitionId: string | null;
  /** 分支根焦点：回到起点即恢复该焦点。 */
  rootFocus: FocusState | null;
  /** 本分支已提交的转换序列（append-only，不因回退删除）。 */
  transitionIds: string[];
  /** 当前 head 指针；-1 表示停在分支根焦点。 */
  headIndex: number;
  status: "OPEN" | "MERGED" | "ABANDONED";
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
  activeBranchId: string;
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

interface EventIdentity {
  eventId: string;
  idempotencyKey: string;
  expectedSessionVersion: number;
  actor: string;
  occurredAt: string;
}

export type ExplorationEvent =
  | (EventIdentity & { type: "CANDIDATE_PROPOSED"; candidateId: string; label: string; summary: string; targetRef?: string | null; proposedBy?: "demo_rule" | "mohen_suggestion"; rationale?: string | null; evidenceRefs?: string[] })
  | (EventIdentity & { type: "CANDIDATE_ACCEPTED"; candidateId: string; focus: FocusState; label?: string | null })
  | (EventIdentity & { type: "CANDIDATE_REJECTED"; candidateId: string })
  | (EventIdentity & { type: "CANDIDATE_EXPIRED"; candidateId: string })
  | (EventIdentity & { type: "FOCUS_SET"; focus: FocusState; label?: string | null })
  | (EventIdentity & { type: "BACK_STEP" })
  | (EventIdentity & { type: "FORWARD_STEP" })
  | (EventIdentity & { type: "RETURN_START" })
  | (EventIdentity & { type: "BRANCH_CREATED"; branchId: string; name: string })
  | (EventIdentity & { type: "BRANCH_SWITCHED"; branchId: string })
  | (Omit<EventIdentity, "expectedSessionVersion"> & { type: "OBSERVATION_UPDATED"; expectedSessionVersion?: number; viewState: Record<string, unknown> })
  | (EventIdentity & { type: "EVIDENCE_INVALIDATED"; evidenceContextId: string });

export type ApplyOutcome =
  | { status: "APPLIED" }
  | { status: "DROPPED_IDEMPOTENT" }
  | { status: "VERSION_CONFLICT"; expected: number; actual: number }
  | { status: "INVALID_EVENT"; reason: string };

export const MAIN_BRANCH_ID = "main";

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

function isCompleteFocus(value: unknown): value is FocusState {
  if (!FOCUS_REQUIRED_FIELDS.every((field) => hasField(value, field))) return false;
  const refs = (value as FocusState).evidenceRefs;
  return Array.isArray(refs);
}

export function createExplorationModel(session: {
  sessionId: string;
  intent: string | null;
  createdAt: string;
}): ExplorationModelState {
  return {
    session: { ...session, version: 0 },
    activeBranchId: MAIN_BRANCH_ID,
    focus: null,
    candidates: [],
    transitions: [],
    trailHead: null,
    branches: [
      {
        branchId: MAIN_BRANCH_ID,
        name: "主线",
        parentBranchId: null,
        forkTransitionId: null,
        rootFocus: null,
        transitionIds: [],
        headIndex: -1,
        status: "OPEN",
        createdFromTrailHead: null,
        createdAt: session.createdAt,
      },
    ],
    observation: { viewState: {}, lastUpdatedAt: null },
    evidenceContexts: [],
    appliedKeys: [],
    audit: [],
  };
}

export function activeBranch(state: ExplorationModelState): BranchState {
  return (
    state.branches.find((b) => b.branchId === state.activeBranchId) ?? state.branches[0]
  );
}

/** 分支当前可视路径节点（根焦点 + 到 head 为止的已提交转换）。 */
export function branchPath(
  state: ExplorationModelState,
  branchId: string,
): { transitionId: string | null; to: string; label: string | null; type: string; isRoot: boolean }[] {
  const branch = state.branches.find((b) => b.branchId === branchId);
  if (!branch) return [];
  const nodes: { transitionId: string | null; to: string; label: string | null; type: string; isRoot: boolean }[] = [];
  if (branch.rootFocus) {
    nodes.push({
      transitionId: null,
      to: branch.rootFocus.subjectRef,
      label: null,
      type: "ROOT",
      isRoot: true,
    });
  }
  for (let i = 0; i <= branch.headIndex && i < branch.transitionIds.length; i += 1) {
    const transition = state.transitions.find((t) => t.transitionId === branch.transitionIds[i]);
    if (!transition) continue;
    nodes.push({
      transitionId: transition.transitionId,
      to: transition.to,
      label: transition.label,
      type: transition.transitionType,
      isRoot: false,
    });
  }
  return nodes;
}

export function canStepBack(state: ExplorationModelState): boolean {
  return activeBranch(state).headIndex >= 0;
}

export function canStepForward(state: ExplorationModelState): boolean {
  const branch = activeBranch(state);
  return branch.headIndex < branch.transitionIds.length - 1;
}

function focusForBranchPosition(
  state: ExplorationModelState,
  branch: BranchState,
  headIndex: number,
): FocusState | null {
  if (headIndex < 0) return branch.rootFocus;
  const transition = state.transitions.find((t) => t.transitionId === branch.transitionIds[headIndex]);
  return transition ? transition.toFocus : branch.rootFocus;
}

function replaceBranch(state: ExplorationModelState, branch: BranchState): BranchState[] {
  return state.branches.map((b) => (b.branchId === branch.branchId ? branch : b));
}

export function applyExplorationEvent(
  state: ExplorationModelState,
  event: ExplorationEvent,
): { state: ExplorationModelState; outcome: ApplyOutcome } {
  const isWrite = event.type !== "OBSERVATION_UPDATED";

  if (!event.eventId || !event.idempotencyKey || !event.actor || !event.occurredAt) {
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

  /** 提交一个 Focus 转换：主线/分支根首次聚焦建立根焦点，其后 append-only 追加转换。 */
  const commitFocusTransition = (
    next: ExplorationModelState,
    input: {
      focus: FocusState;
      transitionType: "CANDIDATE_ACCEPTED" | "FOCUS_SET";
      candidateRef: string | null;
      label: string | null;
      event: EventIdentity;
    },
  ): ExplorationModelState => {
    const branch = activeBranch(next);
    const fromFocus = next.focus;
    const buildsRoot = branch.rootFocus === null && branch.transitionIds.length === 0;
    if (buildsRoot) {
      const rooted: BranchState = { ...branch, rootFocus: { ...input.focus }, headIndex: -1 };
      return {
        ...next,
        branches: replaceBranch(next, rooted),
        focus: { ...input.focus },
        trailHead: input.label,
        audit: [...next.audit, `${input.transitionType.toLowerCase()}_root:${input.focus.subjectRef}`],
      };
    }
    const transition: TransitionRecord = {
      transitionId: `exp-transition/${input.event.eventId}`,
      eventId: input.event.eventId,
      idempotencyKey: input.event.idempotencyKey,
      sessionVersion: next.session.version,
      transitionType: input.transitionType,
      branchId: branch.branchId,
      candidateRef: input.candidateRef,
      from: fromFocus?.subjectRef ?? null,
      fromFocus: fromFocus ? { ...fromFocus } : null,
      to: input.focus.subjectRef,
      toFocus: { ...input.focus },
      label: input.label,
      actor: input.event.actor,
      occurredAt: input.event.occurredAt,
      committed: false,
    };
    // 从历史中间点发起新转换：截断 head 之后的视图指针由新转换接管（历史记录保留在 transitions 中）。
    const kept = branch.transitionIds.slice(0, branch.headIndex + 1);
    const nextBranch: BranchState = {
      ...branch,
      transitionIds: [...kept, transition.transitionId],
      headIndex: kept.length,
    };
    return {
      ...next,
      branches: replaceBranch(next, nextBranch),
      focus: { ...input.focus },
      transitions: [...next.transitions, transition],
      trailHead: input.label,
      audit: [...next.audit, `${input.transitionType.toLowerCase()}:${input.focus.subjectRef}`],
    };
  };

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
          targetRef: event.targetRef ?? null,
          proposedBy: event.proposedBy ?? "demo_rule",
          rationale: event.rationale ?? null,
          evidenceRefs: event.evidenceRefs ?? [],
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
      if (!isCompleteFocus(event.focus)) {
        return { state, outcome: { status: "INVALID_EVENT", reason: "candidate_target_focus_missing" } };
      }
      if (candidate.targetRef && candidate.targetRef !== event.focus.subjectRef) {
        return { state, outcome: { status: "INVALID_EVENT", reason: "candidate_target_mismatch" } };
      }
      const next = commit();
      next.candidates = state.candidates.map((c) =>
        c.candidateId === event.candidateId
          ? { ...c, status: "ACCEPTED" as CandidateStatus, decidedAt: event.occurredAt }
          : c,
      );
      return {
        state: commitFocusTransition(next, {
          focus: event.focus,
          transitionType: "CANDIDATE_ACCEPTED",
          candidateRef: event.candidateId,
          label: event.label ?? candidate.label,
          event: event as EventIdentity,
        }),
        outcome: { status: "APPLIED" },
      };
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
      if (!isCompleteFocus(event.focus)) {
        const missing = FOCUS_REQUIRED_FIELDS.find((field) => !hasField(event.focus, field)) ?? "evidenceRefs";
        return { state, outcome: { status: "INVALID_EVENT", reason: `focus_${missing}_missing` } };
      }
      if (state.focus && state.focus.subjectRef === event.focus.subjectRef) {
        return { state, outcome: { status: "INVALID_EVENT", reason: "focus_unchanged" } };
      }
      const next = commit();
      return {
        state: commitFocusTransition(next, {
          focus: event.focus,
          transitionType: "FOCUS_SET",
          candidateRef: null,
          label: event.label ?? null,
          event: event as EventIdentity,
        }),
        outcome: { status: "APPLIED" },
      };
    }

    case "BACK_STEP": {
      const branch = activeBranch(state);
      if (branch.headIndex < 0) {
        return { state, outcome: { status: "INVALID_EVENT", reason: "already_at_branch_root" } };
      }
      const next = commit();
      const headIndex = branch.headIndex - 1;
      const restored = focusForBranchPosition(state, branch, headIndex);
      if (!restored) {
        return { state, outcome: { status: "INVALID_EVENT", reason: "branch_previous_focus_missing" } };
      }
      return {
        state: {
          ...next,
          branches: replaceBranch(next, { ...branch, headIndex }),
          focus: { ...restored },
          audit: [...state.audit, `back_step:${restored.subjectRef}`],
        },
        outcome: { status: "APPLIED" },
      };
    }

    case "FORWARD_STEP": {
      const branch = activeBranch(state);
      if (branch.headIndex >= branch.transitionIds.length - 1) {
        return { state, outcome: { status: "INVALID_EVENT", reason: "already_at_branch_head" } };
      }
      const next = commit();
      const headIndex = branch.headIndex + 1;
      const restored = focusForBranchPosition(state, branch, headIndex);
      if (!restored) {
        return { state, outcome: { status: "INVALID_EVENT", reason: "branch_next_focus_missing" } };
      }
      return {
        state: {
          ...next,
          branches: replaceBranch(next, { ...branch, headIndex }),
          focus: { ...restored },
          audit: [...state.audit, `forward_step:${restored.subjectRef}`],
        },
        outcome: { status: "APPLIED" },
      };
    }

    case "RETURN_START": {
      const branch = activeBranch(state);
      if (!branch.rootFocus) {
        return { state, outcome: { status: "INVALID_EVENT", reason: "branch_root_focus_missing" } };
      }
      const next = commit();
      return {
        state: {
          ...next,
          branches: replaceBranch(next, { ...branch, headIndex: -1 }),
          focus: { ...branch.rootFocus },
          audit: [...state.audit, `return_start:${branch.rootFocus.subjectRef}`],
        },
        outcome: { status: "APPLIED" },
      };
    }

    case "BRANCH_CREATED": {
      if (!event.branchId || !event.name) {
        return { state, outcome: { status: "INVALID_EVENT", reason: "branch_identity_missing" } };
      }
      if (state.branches.some((b) => b.branchId === event.branchId)) {
        return { state, outcome: { status: "INVALID_EVENT", reason: "branch_id_duplicate" } };
      }
      const parent = activeBranch(state);
      const next = commit();
      // 分叉点继承：保留父分支到当前 head 的可视路径，其余分支独立保留。
      const inherited = parent.transitionIds.slice(0, parent.headIndex + 1);
      const branch: BranchState = {
        branchId: event.branchId,
        name: event.name,
        parentBranchId: parent.branchId,
        forkTransitionId: inherited.length > 0 ? inherited[inherited.length - 1] : null,
        rootFocus: parent.rootFocus ? { ...parent.rootFocus } : null,
        transitionIds: inherited,
        headIndex: inherited.length - 1,
        status: "OPEN",
        createdFromTrailHead: state.trailHead,
        createdAt: event.occurredAt,
      };
      return {
        state: {
          ...next,
          branches: [...state.branches, branch],
          activeBranchId: branch.branchId,
          audit: [...state.audit, `branch_created:${branch.branchId}`],
        },
        outcome: { status: "APPLIED" },
      };
    }

    case "BRANCH_SWITCHED": {
      const branch = state.branches.find((b) => b.branchId === event.branchId);
      if (!branch) {
        return { state, outcome: { status: "INVALID_EVENT", reason: "branch_not_found" } };
      }
      if (branch.branchId === state.activeBranchId) {
        return { state, outcome: { status: "INVALID_EVENT", reason: "branch_already_active" } };
      }
      const restored = focusForBranchPosition(state, branch, branch.headIndex);
      if (!restored) {
        return { state, outcome: { status: "INVALID_EVENT", reason: "branch_focus_missing" } };
      }
      const next = commit();
      return {
        state: {
          ...next,
          activeBranchId: branch.branchId,
          focus: { ...restored },
          audit: [...state.audit, `branch_switched:${branch.branchId}`],
        },
        outcome: { status: "APPLIED" },
      };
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
