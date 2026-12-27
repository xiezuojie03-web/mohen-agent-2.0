"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import ExplorePresentation from "./ExplorePresentation";
import ExploreSurface from "./ExploreSurface";
import {
  MAIN_BRANCH_ID,
  activeBranch,
  branchPath,
  canStepBack,
  canStepForward,
  type ExplorationModelState,
  type ExplorationEvent,
  type FocusState,
} from "../../lib/exploration-model";
import {
  applyDemoExpEvent,
  demoFocusFor,
  demoObjectByRef,
  demoObjectsForSurface,
  getOrCreateDemoExpState,
  proposeDemoCandidates,
  readDemoEntryAnchor,
  resetDemoExpState,
  selectDemoSurface,
  DEMO_EXP_ACTOR,
  type DemoExpEntry,
  type DemoExplorationObject,
  type DemoSurfaceKind,
} from "../lib/exploration/demo-exploration-repository";
import { isDemoMode } from "../lib/mohen/demo/demo-session";
import { buildWatchHref } from "../../lib/watch-entry";
import { buildExploreSelfHref, resolveExploreReturnHref } from "../../lib/explore-entry";
import { linkForExpObject } from "../lib/watch/watch-demo-links";
import ExploreSpatialPanel from "./ExploreSpatialPanel";
import { deriveSpatialPanelState, spatialEvidenceUrl, type SpatialPanelState } from "../../lib/spatial-evidence-view";
import {
  LIVE_COMPARE_DIMENSIONS,
  LIVE_TIMELINE_BOUNDARY,
  buildLiveCompare,
  deriveLiveRelationEdges,
  deriveLiveTimelineView,
  groupLiveMaterials,
  liveMaterialStatusLine,
  toCompareSide,
  type LiveCompareDimension,
  type LiveRelationEdgeView,
  type LiveTimelineView,
} from "../../lib/explore-live-views";
import {
  notifyWorkfaceContextChange,
  registerWorkfaceAdapter,
  unregisterWorkfaceAdapter,
} from "../lib/mohen/adapter-contract";
import { subscribeLiveTaskState } from "../lib/mohen/live-task-store";
import {
  exploreSessionMetaHttpStatus,
  exploreSessionMetaStatusText,
  parseExploreSessionMeta,
  type ExploreSessionMetaHttpStatus,
  type ExploreSessionMetaView,
} from "../../lib/explore-session-meta";
import {
  parseWatchOriginVerification,
  requestWatchSessionReturn,
  type WatchOriginVerification,
} from "../../lib/watch-explore-handoff";

/** 事件草稿：身份字段、版本、Actor 与时间由 commit() 统一派生。 */
type EventSeed = { type: ExplorationEvent["type"] } & Record<string, unknown>;

/** C-01/C-03 入口：来源工作面交入的最小上下文（typed refs + 问题/意图 + ReturnAnchor）。 */
export interface ExploreOrigin {
  from: "home" | "watch" | null;
  perspectiveKey: string | null;
  perspectiveLabel: string | null;
  cardId: string | null;
  question: string | null;
  /** URL 交入的对象引用（不含 dataMode：模式由运行时 isDemoMode() 决定，URL 不可自报模式）。 */
  objectRef: { type: string; id: string; revision?: string } | null;
  evidenceRefs: string[] | null;
  sourceRefs: string[] | null;
  trackPhase: number | null;
  /** C-03：WATCH 交入或返回链中的章节序号（导航引用，不是观看授权）。 */
  chapter?: number | null;
  /** WP-G5-01：入口主题键（typed ref），Live 空间/时间读取据此隔离，避免静默回退全局最新投影。 */
  topicKey?: string | null;
  /** EXP-032（WP-G5-02）：可选探索会话引用，仅用于 Live 只读元数据入口，不是权限凭据。 */
  sessionId?: string | null;
  /** C-03：来自 WATCH 时的返回来处（仅接受 /watch 站内路径）。 */
  returnPath?: string | null;
}

function now(): string {
  return new Date().toISOString();
}

function newEventId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `evt-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function surfaceChipToIntent(kind: DemoSurfaceKind): string {
  switch (kind) {
    case "time":
      return "看时间与年代";
    case "spatial":
      return "看空间位置";
    case "compare":
      return "并置比较";
    case "present":
      return "联系今天";
    case "unknown":
      return "哪些还没证实";
    case "relation":
      return "看关系线索";
    default:
      return "看这个对象";
  }
}

export default function ExploreWorkbench({ origin }: { origin: ExploreOrigin }) {
  const [dataMode, setDataMode] = useState<"DEMO" | "LIVE" | "loading">("loading");
  const [model, setModel] = useState<ExplorationModelState | null>(null);
  const [entryStatus, setEntryStatus] = useState<string | null>(null);
  const [entryReason, setEntryReason] = useState<string | null>(null);
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [surfaceIntent, setSurfaceIntent] = useState<string | null>(origin.question);
  const [surfaceOverride, setSurfaceOverride] = useState<DemoSurfaceKind | null>(null);

  // 仅在 isDemoMode() 分支传给本地 Demo 仓库：DEMO 模式与来源表面如实标注（watch 来源不再冒充 home）。
  const originRef = origin.objectRef;
  const originEntry = useMemo<DemoExpEntry>(
    () => ({
      intent: origin.question,
      returnAnchor: {
        perspectiveKey: origin.perspectiveKey,
        cardId: origin.cardId,
        trackPhase: origin.trackPhase,
        question: origin.question,
      },
      originRef: originRef
        ? {
            dataMode: "DEMO",
            type: originRef.type,
            id: originRef.id,
            revision: originRef.revision,
            sourceSurface: origin.from === "watch" ? "watch" : "home",
          }
        : null,
      evidenceRefs: origin.evidenceRefs,
    }),
    [origin.from, origin.question, origin.perspectiveKey, origin.cardId, origin.trackPhase, originRef, origin.evidenceRefs],
  );

  const focusRef = useRef<FocusState | null>(null);
  focusRef.current = model?.focus ?? null;
  const evidenceRef = useRef(false);
  evidenceRef.current = evidenceOpen;
  const surfaceIntentRef = useRef<string | null>(surfaceIntent);
  surfaceIntentRef.current = surfaceIntent;
  const surfaceOverrideRef = useRef<DemoSurfaceKind | null>(surfaceOverride);
  surfaceOverrideRef.current = surfaceOverride;
  const originQuestionRef = useRef<string | null>(origin.question);
  originQuestionRef.current = origin.question;
  const anchorRef = useRef<ReturnType<typeof readDemoEntryAnchor> | null>(null);
  const proposeMohenCandidateRef = useRef<(() => void) | null>(null);

  // Demo/Live 分流：DEMO 只走本地仓库（零 /api 请求）；LIVE 只调用既有只读接口，
  // 不接任何推理、写入或会话持久化（H-13/H-12 未关闭）。
  useEffect(() => {
    if (isDemoMode()) {
      setDataMode("DEMO");
      const resolved = getOrCreateDemoExpState(originEntry);
      setModel(resolved.state);
      setEntryStatus(resolved.status);
      setEntryReason(resolved.reason ?? null);
      anchorRef.current = readDemoEntryAnchor();
    } else {
      setDataMode("LIVE");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Live 只读接线（仅 LIVE 分支执行）：GET /api/explore/search 取真实检索结果，
  // GET /api/explore/spatial 取真实空间证据。401/403/5xx/降级一律如实说明，不注入 Demo 内容。
  const [liveQuery, setLiveQuery] = useState(origin.question ?? "");
  const [liveSearch, setLiveSearch] = useState<LiveSearchState>({ kind: "idle" });
  const [liveSpatial, setLiveSpatial] = useState<LiveSpatialState>({ kind: "loading" });
  const [liveSpatialNonce, setLiveSpatialNonce] = useState(0);
  const liveSearchSeq = useRef(0);
  // EXP-011：并置对照两侧与维度只存在页面内存（ComparisonSet 不持久化），由用户明确选择。
  const [compareA, setCompareA] = useState<LiveMaterial | null>(null);
  const [compareB, setCompareB] = useState<LiveMaterial | null>(null);
  const [compareDimension, setCompareDimension] = useState<LiveCompareDimension>("time");

  const runLiveSearch = useCallback(async (raw: string) => {
    const query = raw.trim();
    if (!query) {
      setLiveSearch({ kind: "idle" });
      return;
    }
    const seq = liveSearchSeq.current + 1;
    liveSearchSeq.current = seq;
    setLiveSearch({ kind: "loading" });
    try {
      const response = await fetch(`/api/explore/search?q=${encodeURIComponent(query)}`, {
        headers: { accept: "application/json" },
        cache: "no-store",
      });
      // 丢弃过期响应：只有最后一次检索可以落地，避免旧结果覆盖新问题。
      if (seq !== liveSearchSeq.current) return;
      if (response.status === 401) {
        setLiveSearch({ kind: "error", reason: "login_required" });
        return;
      }
      if (response.status === 403) {
        setLiveSearch({ kind: "error", reason: "forbidden" });
        return;
      }
      if (response.status === 400) {
        setLiveSearch({ kind: "error", reason: "bad_request" });
        return;
      }
      if (!response.ok) {
        setLiveSearch({ kind: "error", reason: "unavailable" });
        return;
      }
      const payload: unknown = await response.json();
      if (seq !== liveSearchSeq.current) return;
      const record = asRecord(payload);
      setLiveSearch({
        kind: "result",
        materials: toLiveMaterials(record?.materials),
        degraded: record?.degraded === true,
      });
      // 新一轮检索后旧的对照侧不再属于本次结果：清空，避免引用过期材料。
      setCompareA(null);
      setCompareB(null);
    } catch {
      if (seq !== liveSearchSeq.current) return;
      setLiveSearch({ kind: "error", reason: "network" });
    }
  }, []);

  // 交入问题时自动检索一次（Live 入口来自 HOME/WATCH 的具体问题），不额外编造问题。
  useEffect(() => {
    if (dataMode !== "LIVE") return;
    const seed = origin.question?.trim();
    if (!seed) return;
    void runLiveSearch(seed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataMode]);

  useEffect(() => {
    if (dataMode !== "LIVE") return;
    let cancelled = false;
    setLiveSpatial({ kind: "loading" });
    (async () => {
      try {
        const response = await fetch(spatialEvidenceUrl(origin.topicKey), {
          headers: { accept: "application/json" },
          cache: "no-store",
        });
        if (cancelled) return;
        if (response.status === 401) {
          setLiveSpatial({ kind: "login_required" });
          return;
        }
        if (response.status === 403) {
          setLiveSpatial({ kind: "error", reason: "forbidden" });
          return;
        }
        if (!response.ok) {
          setLiveSpatial({ kind: "error", reason: "unavailable" });
          return;
        }
        const payload: unknown = await response.json();
        if (cancelled) return;
        const record = asRecord(payload);
        setLiveSpatial({
          kind: "ready",
          panel: deriveSpatialPanelState(record?.spatialEvidence),
          timeline: deriveLiveTimelineView(record?.timeline),
          relationEdges: deriveLiveRelationEdges(record?.relations),
        });
      } catch {
        if (!cancelled) setLiveSpatial({ kind: "error", reason: "network" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [dataMode, liveSpatialNonce, origin.topicKey]);

  // EXP-032（WP-G5-02）：Live 仅读取既有 Owner-only GET 会话元数据；不恢复任何未持久化状态，
  // 不创建会话、不列出会话、不写 Trail/Branch/Checkpoint，也不以 Demo 数据兜底。
  // Batch-19 / WAT-012：同一响应中的 origin_verification 为服务端对 WATCH 来源快照的当前资格重核结果，
  // 供 C-03 会话模式展示已核验来源边界与经 /return 回执的返回恢复；非会话深链仍走下方 URL 锚点分支。
  const [liveSessionMeta, setLiveSessionMeta] = useState<LiveSessionMetaState>({ kind: "idle" });
  const [watchOriginVerification, setWatchOriginVerification] = useState<WatchOriginVerification | null>(null);
  const [sessionReturnBusy, setSessionReturnBusy] = useState(false);
  const [sessionReturnError, setSessionReturnError] = useState<string | null>(null);
  useEffect(() => {
    if (dataMode !== "LIVE") return;
    const sessionId = origin.sessionId?.trim();
    if (!sessionId) {
      setLiveSessionMeta({ kind: "idle" });
      setWatchOriginVerification(null);
      setSessionReturnError(null);
      return;
    }
    let cancelled = false;
    setLiveSessionMeta({ kind: "loading" });
    setWatchOriginVerification(null);
    setSessionReturnError(null);
    (async () => {
      try {
        const response = await fetch(`/api/explore/sessions/${encodeURIComponent(sessionId)}`, {
          headers: { accept: "application/json" },
          cache: "no-store",
        });
        if (cancelled) return;
        if (!response.ok) {
          setLiveSessionMeta({ kind: "error", status: exploreSessionMetaHttpStatus(response.status) });
          setWatchOriginVerification(null);
          return;
        }
        const payload: unknown = await response.json();
        if (cancelled) return;
        const session = parseExploreSessionMeta(payload);
        if (!session) {
          setLiveSessionMeta({ kind: "error", status: "unavailable" });
          setWatchOriginVerification(null);
          return;
        }
        setLiveSessionMeta({ kind: "ready", session });
        setWatchOriginVerification(parseWatchOriginVerification(payload));
      } catch {
        if (!cancelled) {
          setLiveSessionMeta({ kind: "error", status: "network" });
          setWatchOriginVerification(null);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [dataMode, origin.sessionId]);

  const retryLiveSearch = useCallback(() => {
    void runLiveSearch(liveQuery);
  }, [runLiveSearch, liveQuery]);

  const retryLiveSpatial = useCallback(() => {
    setLiveSpatialNonce((nonce) => nonce + 1);
  }, []);

  // WAT-012：会话模式返回须经 Owner-only /return 服务端重核（会话未归档 + 当前发布资格 + 精确 Revision + ReturnAnchor）。
  const returnToWatchViaVerifiedSession = useCallback(async () => {
    const sessionId = origin.sessionId?.trim();
    if (!sessionId || sessionReturnBusy) return;
    setSessionReturnBusy(true);
    setSessionReturnError(null);
    try {
      const result = await requestWatchSessionReturn(sessionId);
      if (result.ok) {
        window.location.assign(result.watchHref);
        return;
      }
      setSessionReturnError(result.message);
    } catch {
      setSessionReturnError("返回重核请求异常，未离开当前探索页面。");
    } finally {
      setSessionReturnBusy(false);
    }
  }, [origin.sessionId, sessionReturnBusy]);

  // C-06 适配器：EXP 只向唯一墨痕宿主提供最小情境（当前焦点对象 + 来源/证据引用）与返回锚点。
  useEffect(() => {
    registerWorkfaceAdapter({
      id: "exp",
      label: "探索 EXP",
      getContext: () => {
        const current = focusRef.current;
        const currentObject = demoObjectByRef(current?.subjectRef ?? null);
        return {
          surface: "exp",
          label: "探索 EXP",
          typedObjectRefs: current
            ? [
                {
                  dataMode: "DEMO",
                  type: "entity",
                  id: current.subjectRef,
                  revision: current.sourceRevision,
                  sourceSurface: "exp",
                },
              ]
            : [],
          sourceRefs: current
            ? [
                {
                  dataMode: "DEMO",
                  type: "source",
                  id: `demo:source/${current.subjectRef.replace(/^demo:/, "")}`,
                  revision: current.sourceRevision,
                },
              ]
            : [],
          evidenceRefs: (current?.evidenceRefs ?? []).map((ref) => ({
            dataMode: "DEMO" as const,
            type: "evidence",
            id: ref,
          })),
          intent: surfaceIntentRef.current ?? originQuestionRef.current ?? undefined,
          purpose: "exploration",
          scope: currentObject ? [`demo:qualification/${currentObject.qualificationStatus}`] : [],
          returnAnchor: {
            surface: "exp",
            path: "/explore",
            viewKey: surfaceOverrideRef.current ?? undefined,
            cardId: current?.subjectRef,
            cursor:
              anchorRef.current?.trackPhase != null ? String(anchorRef.current.trackPhase) : undefined,
            selectedRef: current
              ? { dataMode: "DEMO", type: "entity", id: current.subjectRef, revision: current.sourceRevision }
              : undefined,
            panelState: evidenceRef.current ? "open" : "closed",
          },
          updatedAt: now(),
        };
      },
      getAllowedActions: () => [],
      getReturnAnchor: () => ({
        surface: "exp",
        path: "/explore",
        selectedRef: focusRef.current
          ? {
              dataMode: "DEMO",
              type: "entity",
              id: focusRef.current.subjectRef,
              revision: focusRef.current.sourceRevision,
            }
          : undefined,
      }),
      subscribeTaskState: (listener) => subscribeLiveTaskState(listener),
      // P2-02：墨痕建议被用户明确采纳后，EXP 只把它变成「待用户确认的候选」，
      // 不直接移动舞台；舞台改变仍须用户在 EXP 中确认候选。
      onSuggestionAdopted: () => {
        proposeMohenCandidateRef.current?.();
      },
    });
    return () => unregisterWorkfaceAdapter("exp");
  }, []);

  useEffect(() => {
    notifyWorkfaceContextChange();
  }, [model, evidenceOpen, surfaceOverride]);

  const object = demoObjectByRef(model?.focus?.subjectRef ?? null);
  const allObjects = demoObjectsForSurface();
  const surface = useMemo(() => {
    const selected = selectDemoSurface(object, surfaceIntent);
    if (surfaceOverride && browserAvailable(object, surfaceOverride)) {
      return { ...selected, kind: surfaceOverride, reason: `你选择了「${surfaceOverride}」视角继续观察这个对象。` };
    }
    return selected;
  }, [object, surfaceIntent, surfaceOverride]);

  const proposed = useMemo(
    () =>
      (model?.candidates ?? []).filter(
        (candidate) =>
          candidate.status === "PROPOSED" &&
          (!candidate.targetRef || object?.connections.includes(candidate.targetRef)),
      ),
    [model?.candidates, object],
  );

  const trail = activeBranchSafe(model);
  const path = model ? branchPath(model, model.activeBranchId) : [];

  // 焦点变化后：过期上一焦点遗留的候选，并为新焦点提出本地确定性候选（幂等、同一目标不重复提出）。
  useEffect(() => {
    if (!model || dataMode !== "DEMO") return;
    let next = model;
    let changed = false;
    const allowedTargets = new Set(demoObjectByRef(next.focus?.subjectRef ?? null)?.connections ?? []);
    for (const candidate of next.candidates) {
      if (candidate.status !== "PROPOSED" || !candidate.targetRef) continue;
      if (allowedTargets.has(candidate.targetRef)) continue;
      const expired = applyDemoExpEvent(next, {
        type: "CANDIDATE_EXPIRED",
        eventId: newEventId(),
        idempotencyKey: `demo:expire:${candidate.candidateId}`,
        expectedSessionVersion: next.session.version,
        actor: DEMO_EXP_ACTOR,
        occurredAt: now(),
        candidateId: candidate.candidateId,
      });
      if (expired.outcome.status === "APPLIED") {
        next = expired.state;
        changed = true;
      }
    }
    const suggestions = proposeDemoCandidates(next);
    for (const suggestion of suggestions) {
      if (suggestion.alreadyProposed) continue;
      const result = applyDemoExpEvent(next, {
        type: "CANDIDATE_PROPOSED",
        eventId: newEventId(),
        idempotencyKey: `demo:prop:${suggestion.candidateId}`,
        expectedSessionVersion: next.session.version,
        actor: DEMO_EXP_ACTOR,
        occurredAt: now(),
        candidateId: suggestion.candidateId,
        label: suggestion.label,
        summary: suggestion.summary,
        targetRef: suggestion.targetRef,
        proposedBy: "demo_rule",
        rationale: "本地规则夹具提出的策展方向：候选不等于已证历史关系。",
        evidenceRefs: suggestion.evidenceRefs,
      });
      if (result.outcome.status === "APPLIED") {
        next = result.state;
        changed = true;
      }
    }
    if (changed) setModel(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model?.focus?.subjectRef, model?.session.sessionId, dataMode]);

  /** 顺序提交多个事件：每个事件使用前一事件的新版本，冲突即停止并保留原子前状态。 */
  const commit = useCallback(
    (events: EventSeed[]): boolean => {
      if (!model) return false;
      let next = model;
      let applied = false;
      for (const partial of events) {
        const result = applyDemoExpEvent(next, {
          ...partial,
          eventId: newEventId(),
          idempotencyKey: `demo:${partial.type}:${newEventId()}`,
          expectedSessionVersion: next.session.version,
          actor: DEMO_EXP_ACTOR,
          occurredAt: now(),
        } as unknown as ExplorationEvent);
        if (result.outcome.status === "APPLIED") {
          next = result.state;
          applied = true;
          continue;
        }
        setNotice(
          result.outcome.status === "VERSION_CONFLICT"
            ? "状态已变化，请重试。"
            : result.outcome.status === "DROPPED_IDEMPOTENT"
              ? null
              : "操作未生效。",
        );
        break;
      }
      if (applied) {
        setModel(next);
        setNotice(null);
      }
      return applied;
    },
    [model],
  );

  const moveFocus = useCallback(
    (subjectRef: string, candidateId?: string) => {
      const target = demoObjectByRef(subjectRef);
      if (!target) {
        setNotice("目标对象不在当前演示 Fixture 中，未移动焦点。");
        return;
      }
      const focus = demoFocusFor(target);
      if (candidateId) {
        commit([{ type: "CANDIDATE_ACCEPTED", candidateId, focus, label: target.label }]);
      } else {
        commit([{ type: "FOCUS_SET", focus, label: target.label }]);
      }
      setSurfaceOverride(null);
    },
    [commit],
  );

  function proposeMohenCandidate() {
    if (!model) return;
    const current = demoObjectByRef(model.focus?.subjectRef ?? null);
    if (!current || current.connections.length === 0) {
      setNotice("当前对象没有可继续的策展线索，墨痕不会补造方向。");
      return;
    }
    const nextRef = current.connections[0];
    const target = demoObjectByRef(nextRef);
    if (!target) return;
    const candidateId = `demo:candidate/mohen-${current.subjectRef.replace(/^demo:/, "")}->${target.subjectRef.replace(/^demo:/, "")}`;
    if (model.candidates.some((c) => c.candidateId === candidateId && c.status !== "EXPIRED")) {
      setNotice("墨痕已经提出过这个方向，请在候选里决定采纳或拒绝。");
      return;
    }
    commit([
      {
        type: "CANDIDATE_PROPOSED",
        candidateId,
        label: target.label,
        summary: `墨痕建议：沿当前对象「${current.label}」的策展线索继续观察「${target.label}」。这条建议基于演示夹具的策展关系，不代表已证历史关系。`,
        targetRef: target.subjectRef,
        proposedBy: "mohen_suggestion",
        rationale: `上下文与当前焦点一致：${current.subjectRef}`,
        evidenceRefs: target.evidenceRefs,
      },
    ]);
    setNotice("墨痕提出了一条方向，尚未改变舞台；请确认或拒绝。");
  }
  proposeMohenCandidateRef.current = proposeMohenCandidate;

  function stepBack() {
    if (!model || !canStepBack(model)) return;
    commit([{ type: "BACK_STEP" }]);
    setSurfaceOverride(null);
  }

  function stepForward() {
    if (!model || !canStepForward(model)) return;
    commit([{ type: "FORWARD_STEP" }]);
    setSurfaceOverride(null);
  }

  function returnStart() {
    if (!model) return;
    commit([{ type: "RETURN_START" }]);
    setSurfaceOverride(null);
  }

  function createBranch() {
    if (!model) return;
    const index = model.branches.length + 1;
    commit([{ type: "BRANCH_CREATED", branchId: `demo:branch/${index}`, name: `分支 ${index}` }]);
  }

  function switchBranch(branchId: string) {
    if (!model || branchId === model.activeBranchId) return;
    commit([{ type: "BRANCH_SWITCHED", branchId }]);
    setSurfaceOverride(null);
  }

  function rejectCandidate(candidateId: string) {
    commit([{ type: "CANDIDATE_REJECTED", candidateId }]);
  }

  function reset() {
    resetDemoExpState();
    const resolved = getOrCreateDemoExpState(originEntry);
    setModel(resolved.state);
    setEntryStatus(resolved.status);
    setEntryReason(resolved.reason ?? null);
    anchorRef.current = readDemoEntryAnchor();
    setSurfaceOverride(null);
    setNotice(null);
  }

  // EXP-027：当前 URL 入口锚点优先于旧 sessionStorage 锚点；WATCH 来源走严格校验的 /watch 返回路径。
  const returnHref = useMemo(
    () =>
      resolveExploreReturnHref(
        {
          from: origin.from,
          perspectiveKey: origin.perspectiveKey,
          cardId: origin.cardId,
          trackPhase: origin.trackPhase,
          question: origin.question,
          returnPath: origin.returnPath,
        },
        anchorRef.current,
      ),
    [
      origin.from,
      origin.returnPath,
      origin.perspectiveKey,
      origin.cardId,
      origin.trackPhase,
      origin.question,
      model?.session.sessionId,
    ],
  );

  // C-03：当前探索对象 → 其对应演示作品（只在存在关系边时出现，不推测推荐）。
  // EXP→WATCH 传精确 WorkRevision 引用与回到 EXP 当前上下文的 returnAnchor（EXP-027 返回锚点适配），
  // 不把返回地址伪装成 from=watch 新交入；WATCH 目标端与消费侧适配/反向返回分别由 Batch-16/19 核验。
  const watchLink = useMemo(() => {
    if (dataMode !== "DEMO") return null;
    const link = linkForExpObject(object?.subjectRef ?? null);
    if (!link || !object) return null;
    const selfHref = buildExploreSelfHref(
      {
        from: origin.from,
        perspectiveKey: origin.perspectiveKey,
        cardId: origin.cardId,
        trackPhase: origin.trackPhase,
        question: origin.question,
        returnPath: origin.returnPath,
        topicKey: origin.topicKey,
        chapter: origin.chapter ?? null,
        objectRef: origin.objectRef,
        evidenceRefs: origin.evidenceRefs,
      },
      {
        id: object.subjectRef,
        type: origin.objectRef?.id === object.subjectRef ? origin.objectRef.type : "entity",
        revision: object.sourceRevision,
        evidenceRefs: object.evidenceRefs,
      },
    );
    return {
      link,
      selfHref,
      href: buildWatchHref(
        { work_id: link.workId, revision_id: link.revision },
        { from: "explore", returnAnchor: selfHref, chapter: link.chapter },
      ),
    };
  }, [
    dataMode,
    object,
    origin.from,
    origin.perspectiveKey,
    origin.cardId,
    origin.trackPhase,
    origin.question,
    origin.returnPath,
    origin.topicKey,
    origin.chapter,
    origin.objectRef,
    origin.evidenceRefs,
  ]);

  if (dataMode === "loading") {
    return <div className="explore r4-exp" aria-busy="true" />;
  }

  // LIVE：保留 R4 单舞台骨架，调用既有只读接口展示真实结果；
  // 接口不可用、降级或无命中时只呈现诚实说明与重试，不注入 Demo、不伪造材料。
  if (dataMode === "LIVE") {
    const queryText = liveQuery.trim();
    const spatialPanelState: SpatialPanelState =
      liveSpatial.kind === "ready"
        ? liveSpatial.panel
        : liveSpatial.kind === "login_required"
          ? { kind: "login_required" }
          : { kind: "loading" };
    return (
      <ExplorePresentation
        focusKicker={liveFocusKicker(liveSearch)}
        focusTitle={queryText ? `「${queryText}」` : "从具体问题出发，检索真实知识库"}
        originState={
          origin.from === "home"
            ? "起点：首页策展漫游"
            : origin.from === "watch"
              ? "起点：作品世界（WATCH）"
              : "起点：自由探索"
        }
        originActions={
          origin.from === "watch" && origin.sessionId ? (
            <span className="explore__session-return-actions">
              <button
                type="button"
                className="r4-exp-tool-btn"
                onClick={() => void returnToWatchViaVerifiedSession()}
                disabled={sessionReturnBusy}
                data-testid="exp-return-watch-session"
              >
                {sessionReturnBusy ? "正在重核返回资格…" : "返回原作品（重核会话与资格）"}
              </button>
              {sessionReturnError ? (
                <small className="explore__note" role="alert" data-testid="exp-return-watch-session-error">{sessionReturnError}</small>
              ) : null}
            </span>
          ) : returnHref ? (
            <Link className="r4-exp-tool-btn" href={returnHref}>
              返回来处
            </Link>
          ) : null
        }
        pathControls={
          origin.from === "watch" && origin.sessionId ? (
            <span className="explore__path-note">Live C-03 最小来源快照已复用既有 ExploreSession；完整 EXP 焦点/轨迹持久化仍未开放（H-12/H-13）</span>
          ) : (
            <span className="explore__path-note">Live 会话与路径持久化未获授权（H-12/H-13）</span>
          )
        }
        narrative={
          <>
            <section className="explore__session-meta" aria-label="探索会话元数据">
              <p className="explore__section-title">
                会话元数据 · GET /api/explore/sessions{origin.sessionId ? `/${origin.sessionId}` : "（未传入 session_id）"}
              </p>
              {!origin.sessionId && (
                <p className="explore__note">未传入 session_id：本页不读取任何真实探索会话元数据，也不提供会话列表。</p>
              )}
              {origin.sessionId && liveSessionMeta.kind === "loading" && (
                <p className="explore__note" role="status">正在读取会话元数据…</p>
              )}
              {origin.sessionId && liveSessionMeta.kind === "error" && (
                <p className="explore__note" role="status">
                  {liveSessionMeta.status === "network"
                    ? "网络请求失败，未取得会话元数据；不恢复任何状态。"
                    : exploreSessionMetaStatusText(liveSessionMeta.status)}
                </p>
              )}
              {origin.sessionId && liveSessionMeta.kind === "idle" && (
                <p className="explore__note">正在准备会话元数据读取…</p>
              )}
              {origin.sessionId && liveSessionMeta.kind === "ready" && (
                <>
                  <dl className="explore__evidence-facts">
                    <div><dt>会话</dt><dd>{liveSessionMeta.session.sessionId}</dd></div>
                    <div><dt>意图</dt><dd>{liveSessionMeta.session.intent ?? "未登记"}</dd></div>
                    <div><dt>标题</dt><dd>{liveSessionMeta.session.title ?? "未命名"}</dd></div>
                    <div><dt>归档</dt><dd>{liveSessionMeta.session.archived ? "已归档" : "未归档"}</dd></div>
                    <div><dt>创建时间</dt><dd>{liveSessionMeta.session.createdAt ?? "未记录"}</dd></div>
                    <div>
                      <dt>来源快照键</dt>
                      <dd>
                        {liveSessionMeta.session.originKeys.length > 0
                          ? liveSessionMeta.session.originKeys.join("、")
                          : "无"}
                      </dd>
                    </div>
                  </dl>
                  <p className="explore__note">
                    仅展示已有会话元数据：不恢复焦点、轨迹、分支或检查点（H-12 未开放，完整状态恢复未获授权）；
                    session_id 不是读取授权，目标对象仍须目标工作面重新核验。
                  </p>
                </>
              )}
            </section>
            <p className="explore__note">
              检索与空间证据都是只读请求，不写入任何会话、路径或焦点；因此 Live 下没有可回放的探索路径。
            </p>
            <p className="explore__note">
              对象、关系与事件详情接口（/api/explore/entities|relations|events）在资格投影生产方就绪前失败关闭返回 423，
              本页因此不呈现未经资格校验的原始行。
            </p>
          </>
        }
        evidenceOpen={evidenceOpen}
        onToggleEvidence={setEvidenceOpen}
        stage={
          <div className="r4-exp-demo-stage">
            <div className="r4-exp-demo-surface">
              <form
                className="explore__ask"
                role="search"
                onSubmit={(event) => {
                  event.preventDefault();
                  void runLiveSearch(liveQuery);
                }}
              >
                <input
                  type="search"
                  value={liveQuery}
                  aria-label="在真实知识库中检索"
                  placeholder="输入对象名、地名或一个具体问题，例如：万安桥"
                  autoComplete="off"
                  onChange={(event) => setLiveQuery(event.target.value)}
                />
                <button type="submit" disabled={liveSearch.kind === "loading" || queryText.length === 0}>
                  {liveSearch.kind === "loading" ? "检索中…" : "检索"}
                </button>
              </form>

              <div className="exp-surface" data-surface="object" aria-label="真实检索结果" aria-live="polite">
                <div className="exp-surface-head">
                  <small>LIVE SEARCH · 真实只读检索</small>
                  <p className="exp-surface-reason">{liveSearchHeadline(liveSearch, queryText)}</p>
                </div>

                {liveSearch.kind === "result" && liveSearch.materials.length > 0 && (
                  <>
                    {groupLiveMaterials(liveSearch.materials).map((group) => (
                      <section
                        key={group.key}
                        className="explore__live-group"
                        aria-label={`结果分组：${group.label}`}
                        data-group={group.key}
                      >
                        <h3 className="explore__section-title">
                          {group.label}（{group.items.length}）
                        </h3>
                        <p className="explore__note">{group.note}</p>
                        <ul className="explore__list">
                          {group.items.map((material, index) => (
                            <li className="explore__material" key={`${material.id}-${index}`}>
                              <span className="explore__material-badge">{liveMaterialBadge(material)}</span>
                              <p className="explore__material-snippet">{material.snippet}</p>
                              <p className="explore__material-source">来源：{material.sourceRef || "未标注来源"}</p>
                              <p className="explore__material-status">{liveMaterialStatusLine(material)}</p>
                              <span className="explore__compare-pick">
                                <button
                                  type="button"
                                  className="explore__insight-btn"
                                  aria-pressed={compareA?.id === material.id}
                                  onClick={() => setCompareA(material)}
                                >
                                  {compareA?.id === material.id ? "已选对照 A" : "选为对照 A"}
                                </button>
                                <button
                                  type="button"
                                  className="explore__insight-btn"
                                  aria-pressed={compareB?.id === material.id}
                                  onClick={() => setCompareB(material)}
                                >
                                  {compareB?.id === material.id ? "已选对照 B" : "选为对照 B"}
                                </button>
                              </span>
                            </li>
                          ))}
                        </ul>
                      </section>
                    ))}
                  </>
                )}

                {liveSearch.kind === "error" && (
                  <p className="explore__gap" role="status">
                    {liveSearchErrorText(liveSearch.reason)}
                  </p>
                )}

                <p className="exp-surface-boundary">
                  材料来自既有只读接口 GET /api/explore/search，只含通过 G5 独立资格校验的已发布成果；未命中处如实留白。
                </p>
              </div>

              <section className="exp-surface" aria-label="并置对照" data-compare-surface="live">
                <div className="exp-surface-head">
                  <small>LIVE COMPARE · 并置对照（EXP-011 有限适配）</small>
                  <p className="exp-surface-reason">
                    由用户明确选择两侧对象与对照维度；两侧字段只来自本次检索已返回的只读数据，不新增比较接口。
                  </p>
                </div>
                <div className="explore__compare-dimensions" role="group" aria-label="对照维度">
                  {LIVE_COMPARE_DIMENSIONS.map((dimension) => (
                    <button
                      key={dimension.key}
                      type="button"
                      className="explore__insight-btn"
                      aria-pressed={compareDimension === dimension.key}
                      onClick={() => setCompareDimension(dimension.key)}
                    >
                      对照维度：{dimension.label}
                    </button>
                  ))}
                </div>
                {compareA && compareB ? (
                  <LiveCompareResult a={compareA} b={compareB} dimension={compareDimension} />
                ) : (
                  <p className="explore__note" role="status">
                    {compareA ? "已选对照侧 A" : "尚未选择对照侧 A"}；{compareB ? "已选对照侧 B" : "尚未选择对照侧 B"}。
                    两侧都选好后才会给出对照结论；不足两侧时不给结论，也不自动配对。
                  </p>
                )}
              </section>
            </div>

            <div className="r4-exp-demo-aside">
              {(liveSearch.kind === "error" ||
                (liveSearch.kind === "result" && liveSearch.degraded)) && (
                <button type="button" className="explore__insight-btn" onClick={retryLiveSearch}>
                  重试检索
                </button>
              )}
              <p className="explore__note">
                检索只读、不写库也不保存会话。结果只含已发布且通过资格校验的材料，因此「没有命中」是合法结果，不会用相近内容顶替。
              </p>
              <p className="explore__note">
                空间证据与本页检索相互独立；在「依据与原件」中可查看接口真实返回的空间主张与缺口。
              </p>
            </div>
          </div>
        }
        caption={
          <>
            {origin.from === "home" && (
              <div className="explore__origin" role="note">
                {origin.perspectiveLabel ? <>来自首页「{origin.perspectiveLabel}」视角</> : <>来自首页发现舞台</>}
                {origin.cardId ? <> · 对象 {origin.cardId}</> : null}
              </div>
            )}
            {origin.from === "watch" && origin.sessionId && (
              <section
                className="explore__watch-origin-check"
                aria-label="WATCH 来源会话核验"
                data-testid="exp-watch-origin-check"
                data-check-status={watchOriginVerification?.status ?? (liveSessionMeta.kind === "error" ? "SESSION_READ_FAILED" : "CHECKING")}
                data-origin-eligible={watchOriginVerification?.eligible ? "true" : "false"}
              >
                {liveSessionMeta.kind === "error" ? (
                  <p className="explore__note" role="status">
                    无法读取本人交接会话（{liveSessionMeta.status === "network" ? "网络失败" : liveSessionMeta.status}）；不展示未经核验的来源作品恢复入口。
                  </p>
                ) : watchOriginVerification ? (
                  watchOriginVerification.eligible && watchOriginVerification.watch_href ? (
                    <>
                      <p className="explore__section-title">WATCH 来源已重核（LIVE · {watchOriginVerification.receipt.status}）</p>
                      <p className="explore__note">
                        来源作品：{watchOriginVerification.title ?? "未命名"}（{watchOriginVerification.work_id} @ {watchOriginVerification.revision_id}）
                      </p>
                      <p className="explore__note">
                        原章节：第 {(watchOriginVerification.chapter ?? 0) + 1} 章（chapter={watchOriginVerification.chapter}）
                        {watchOriginVerification.receipt.verified_at ? ` · 重核时间 ${watchOriginVerification.receipt.verified_at}` : ""}
                      </p>
                      <p className="explore__note">
                        来源快照只作导航上下文，不授予资格：EXP 未把该作品冒充为已通过 G5 agent/visual_stage 资格的 EXP 焦点对象，
                        不自动请求 423 详情接口；返回时仍经服务端 /return 再次重核当前发布指针、精确修订与章节。
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="explore__section-title">WATCH 来源当前不可恢复（{watchOriginVerification.status}）</p>
                      <p className="explore__note">
                        {watchOriginVerification.reason ?? "来源资格重核未通过"} 不静默切换到其他修订或其他作品，也不恢复旧缓存权限。
                      </p>
                      <Link className="r4-exp-tool-btn" href="/watch">前往 WATCH 浏览当前合格作品</Link>
                    </>
                  )
                ) : (
                  <p className="explore__note" role="status">正在经服务端核验会话来源作品与精确修订的当前消费资格…</p>
                )}
              </section>
            )}
            {(origin.objectRef || (origin.sourceRefs && origin.sourceRefs.length > 0) || (origin.evidenceRefs && origin.evidenceRefs.length > 0) || origin.chapter != null) && (
              <section
                className="explore__origin-refs"
                aria-label="入口交入引用"
                data-object-mode="LIVE"
                data-entry-object={origin.objectRef?.id ?? ""}
              >
                <p className="explore__section-title">入口交入引用（LIVE · 未作为已核验焦点）</p>
                {origin.objectRef && (
                  <p className="explore__note">
                    对象引用：{origin.objectRef.type}:{origin.objectRef.id} @ {origin.objectRef.revision ?? "未指定修订"}
                  </p>
                )}
                {origin.chapter != null && <p className="explore__note">交入章节：{origin.chapter}</p>}
                {origin.sourceRefs && origin.sourceRefs.length > 0 && (
                  <p className="explore__note">来源引用：{origin.sourceRefs.join("、")}</p>
                )}
                {origin.evidenceRefs && origin.evidenceRefs.length > 0 && (
                  <p className="explore__note">证据引用：{origin.evidenceRefs.join("、")}</p>
                )}
                <p className="explore__note">
                  URL 引用不是权限凭证；Live 下未经资格/Revision/来源重核通过前不绑定为当前焦点、不推导 WATCH 作品入口，
                  对象详情 423 与 H-12 会话持久化 HOLD 保持不变。
                </p>
              </section>
            )}
            <p className="r4-exp-caption__note">
              真实只读检索 · 只呈现知识库中通过 G5 资格校验的已发布材料；未命中的部分如实留白，不用演示样例或未验证内容充数。
              推理与证据闭环（H-13）、会话持久化（H-12）仍保持专业 HOLD。
            </p>
          </>
        }
        evidence={
          <>
            <p className="explore__section-title">
              空间证据 · GET /api/explore/spatial{origin.topicKey ? ` · 主题 ${origin.topicKey}` : " · 未指定主题（全局只读投影）"}
            </p>
            {liveSpatial.kind === "error" ? (
              <div className="explore__spatial-note explore__spatial-note--strong" role="status">
                <p>
                  {liveSpatial.reason === "forbidden"
                    ? "当前账号无权读取空间证据（403）；不做降级展示，也不以演示内容替代。"
                    : "空间证据服务暂不可用；可以继续检索，不生成地图。"}
                </p>
                <button type="button" className="explore__spatial-retry" onClick={retryLiveSpatial}>
                  重试
                </button>
              </div>
            ) : (
              <ExploreSpatialPanel
                state={spatialPanelState}
                visuals={[]}
                onRetry={retryLiveSpatial}
              />
            )}
            {liveSpatial.kind === "ready" && (
              <>
                <section className="explore__live-timeline" aria-label="时间投影（只读）">
                  <p className="explore__section-title">
                    时间线索 · 复用 GET /api/explore/spatial 的 timeline
                    {liveSpatial.timeline.kind === "present" ? ` · ${liveSpatial.timeline.title}` : ""}
                  </p>
                  {liveSpatial.timeline.kind === "present" ? (
                    <>
                      <ul className="explore__list">
                        {liveSpatial.timeline.events.map((event, index) => (
                          <li className="explore__timeline-event" key={`${event.entity}-${index}`}>
                            <span className="explore__material-badge">
                              {event.nodeKind === "change" ? "有据变化节点" : "年代标签（无变化证据）"} · {event.precisionLabel}
                            </span>
                            <p className="explore__material-snippet">
                              {event.entity}
                              {event.dynasty ? ` · ${event.dynasty}` : ""}
                              {event.year != null ? ` · ${event.year}` : ""}
                            </p>
                            {event.nodeKind === "change" && (
                              <p className="explore__material-source">
                                变化类型：{event.changeType || "未在摘要中提供"} · 变化后状态：
                                {event.afterState || "未在摘要中提供"}
                              </p>
                            )}
                          </li>
                        ))}
                      </ul>
                      <p className="explore__note">{LIVE_TIMELINE_BOUNDARY}</p>
                    </>
                  ) : (
                    <p className="explore__note" role="status">
                      {liveSpatial.timeline.kind === "absent"
                        ? "当前响应没有时间投影（timeline 为空）：不补造年份、不推断年代变化。"
                        : "时间投影存在但没有带实体的年代节点：只有有据变化才形成节点，空投影按无着录呈现。"}
                    </p>
                  )}
                </section>
                <section className="explore__live-relations" aria-label="关系边证据状态（只读）">
                  <p className="explore__section-title">
                    关系线索 · 复用 GET /api/explore/spatial 的 relations（逐边证据状态）
                  </p>
                  {liveSpatial.relationEdges.length > 0 ? (
                    <>
                      <ul className="explore__list">
                        {liveSpatial.relationEdges.map((edge, index) => (
                          <li className="explore__relation-edge" key={`${edge.text}-${index}`}>
                            <span className="explore__material-badge">{edge.stateLabel}</span>
                            <p className="explore__material-source">
                              {edge.a} · {edge.pred || "未记录谓词"} · {edge.b}
                            </p>
                            <p className="explore__note">
                              缺 {edge.missingFieldCount} 项逐边证据字段（来源/证据/两端修订/方向/出处/冲突/权利资格快照）；
                              冲突并存字段未提供，不推断为「无冲突」。
                            </p>
                          </li>
                        ))}
                      </ul>
                      <p className="explore__note">
                        关系详情接口（/api/explore/relations/:id）在合格关系投影就绪前仍返回 423；
                        这些字符串边只作未验证线索，不当作已验证关系，也不彼此覆盖。
                      </p>
                    </>
                  ) : (
                    <p className="explore__note" role="status">
                      当前响应没有关系摘要（relations 为空）：不补造关系边。
                    </p>
                  )}
                </section>
              </>
            )}
            <p className="explore__note">
              本面板只呈现真实返回的空间主张、证据状态与缺口；几何验证与地图投影均未实现，因此不绘制历史地图。
            </p>
          </>
        }
      />
    );
  }

  const entryUnresolved = entryStatus === "ORIGIN_UNRESOLVED";
  const entryUnbound = entryStatus === "ORIGIN_UNBOUND";
  const focusKicker = object
    ? `${object.kindLabel} · ${object.era || "年代未登记"} · ${object.qualificationStatus}`
    : "FOCUS · 当前探索对象";
  const focusTitle = object
    ? object.label
    : entryUnbound
      ? "该策展主题尚未绑定来源与证据"
      : "没有可核验的当前对象";

  return (
    <ExplorePresentation
      focusKicker={focusKicker}
      focusTitle={focusTitle}
        originState={
          entryUnbound
            ? "起点：交入对象尚未绑定来源"
            : entryUnresolved
              ? "起点：交入对象不可用"
              : origin.from === "home"
                ? "起点：首页策展漫游"
                : origin.from === "watch"
                  ? "起点：作品世界（WATCH）"
                  : "起点：自由探索"
        }
      originActions={
        returnHref ? (
          <Link className="r4-exp-tool-btn" href={returnHref}>
            返回来处
          </Link>
        ) : null
      }
      evidenceOpen={evidenceOpen}
      onToggleEvidence={setEvidenceOpen}
      pathControls={
        <>
          <button
            type="button"
            className="r4-exp-path-btn"
            onClick={stepBack}
            disabled={!model || !canStepBack(model)}
            aria-label="上一步"
          >
            上一步
          </button>
          <button
            type="button"
            className="r4-exp-path-btn"
            onClick={stepForward}
            disabled={!model || !canStepForward(model)}
            aria-label="前一步"
          >
            前一步
          </button>
          <button type="button" className="r4-exp-path-btn" onClick={returnStart} aria-label="回到起点">
            回到起点
          </button>
          <button type="button" className="r4-exp-path-btn" onClick={createBranch} aria-label="另开分支">
            另开分支
          </button>
          <nav className="r4-exp-branch-nav" aria-label="探索分支">
            {(model?.branches ?? []).map((branch) => (
              <button
                key={branch.branchId}
                type="button"
                className="r4-exp-branch-chip"
                aria-pressed={branch.branchId === model?.activeBranchId}
                onClick={() => switchBranch(branch.branchId)}
              >
                {branch.name}
                {branch.branchId === MAIN_BRANCH_ID ? "（根）" : ""}
              </button>
            ))}
          </nav>
        </>
      }
      narrative={
        <>
          <ul className="explore__path-meta">
            <li>会话 {model?.session.sessionId.slice(-8)}</li>
            <li>版本 v{model?.session.version ?? 0}</li>
            <li>当前分支 {trail?.name ?? "主线"}</li>
            <li>路径节点 {Math.max(0, path.length - 1)}</li>
          </ul>
          <ol className="explore__trail">
            {path.map((node, index) => (
              <li
                key={node.transitionId ?? `root-${index}`}
                className="explore__trail-step"
                aria-current={index === path.length - 1 ? "step" : undefined}
              >
                <span className="explore__trail-type">
                  {node.isRoot ? "起点" : node.type === "CANDIDATE_ACCEPTED" ? "采纳" : "聚焦"}
                </span>
                {demoObjectByRef(node.to)?.label ?? node.label ?? node.to}
              </li>
            ))}
          </ol>
          <p className="explore__note">
            路径只由你确认的焦点变化形成；观察、缩放、布局与证据开合不写入路径。演示路径保存在当前标签页，
            尚未写入真实业务（H-12 未开放）。回退只移动当前分支的位置，不删除历史，也不会跳入其他分支。
          </p>
          {origin.sessionId && (
            <p className="explore__note">演示模式不读取真实探索会话元数据；session_id 只在 Live 只读入口使用。</p>
          )}
        </>
      }
      caption={
        <>
          {origin.from === "home" && (
            <div className="explore__origin" role="note">
              {origin.perspectiveLabel ? <>来自首页「{origin.perspectiveLabel}」视角</> : <>来自首页发现舞台</>}
              {origin.cardId ? <> · 卡片 {origin.cardId}</> : null}
              {origin.trackPhase != null ? <> · 轨道位置 {origin.trackPhase.toFixed(3)}</> : null}
            </div>
          )}
          <p
            className="r4-exp-caption__note"
            data-entry-status={entryStatus ?? undefined}
            data-origin-mode="DEMO"
            data-return-href={returnHref ?? undefined}
          >
            演示模式 · 对象为模拟夹具，不代表正式知识结论或 G5 资格
            {entryUnbound
              ? " · 该策展主题尚未绑定来源与证据，无法形成可核验焦点；未编造来源、未静默替换为其他对象"
              : entryUnresolved
                ? " · 交入对象不可用，未静默替换为其他对象"
                : ""}
            {(entryUnbound || entryUnresolved) && entryReason ? `（${entryReason}）` : ""}
          </p>
        </>
      }
      stage={
        <div className="r4-exp-demo-stage">
          <div className="r4-exp-demo-surface">
            <ExploreSurface
              object={object}
              surface={surface.kind}
              reason={surface.reason}
              objects={allObjects}
              onDirectTurn={(subjectRef) => moveFocus(subjectRef)}
              onSelectSurface={(kind) => {
                setSurfaceOverride(kind);
                setSurfaceIntent(surfaceChipToIntent(kind));
              }}
            />
          </div>

          <div className="r4-exp-demo-aside">
            <section className="explore__cues" aria-label="发现候选">
              <h3 className="explore__section-title">接下来，可以转向</h3>
              {proposed.length === 0 ? (
                <p className="explore__note">
                  当前没有可依据的候选方向。停留在这个对象、查看依据或换一种看法都是合法结果。
                </p>
              ) : (
                <ul className="explore__cue-list">
                  {proposed.map((candidate) => (
                    <li key={candidate.candidateId} className="explore__cue">
                      <div>
                        <p className="explore__cue-label">
                          {candidate.label}
                          {candidate.proposedBy === "mohen_suggestion" && (
                            <span className="explore__cue-origin">墨痕建议 · 待你确认</span>
                          )}
                        </p>
                        <p className="explore__cue-summary">{candidate.summary}</p>
                        {candidate.rationale && (
                          <p className="explore__cue-rationale">理由：{candidate.rationale}</p>
                        )}
                      </div>
                      <div className="explore__cue-actions">
                        <button
                          type="button"
                          className="explore__cue-accept"
                          onClick={() => {
                            if (!candidate.targetRef) {
                              setNotice("该候选没有明确目标对象，无法采纳。");
                              return;
                            }
                            moveFocus(candidate.targetRef, candidate.candidateId);
                          }}
                        >
                          采纳
                        </button>
                        <button
                          type="button"
                          className="explore__cue-reject"
                          onClick={() => rejectCandidate(candidate.candidateId)}
                        >
                          拒绝
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {notice && (
              <p role="alert" className="explore__note explore__notice">
                {notice}
              </p>
            )}

            <div className="explore__demo-actions">
              {watchLink ? (
                <Link className="explore__focus-btn" href={watchLink.href}>
                  沿当前线索进入观看 →
                </Link>
              ) : null}
              <button type="button" className="explore__focus-btn" onClick={reset}>
                重置演示
              </button>
              <span className="explore__note">重置只清除当前标签页的演示探索状态，不影响真实业务。</span>
            </div>
            {watchLink ? (
              <p className="explore__note">相关作品为演示关系：{watchLink.link.relationNote}</p>
            ) : null}
          </div>
        </div>
      }
      evidence={
        object && model?.focus ? (
          <>
            <p className="explore__section-title">当前焦点证据</p>
            <dl className="explore__evidence-facts">
              <div>
                <dt>对象</dt>
                <dd>{object.subjectRef}</dd>
              </div>
              <div>
                <dt>来源</dt>
                <dd>{model.focus.sourceRef}</dd>
              </div>
              <div>
                <dt>来源修订</dt>
                <dd>{model.focus.sourceRevision}</dd>
              </div>
              <div>
                <dt>证据引用</dt>
                <dd>{model.focus.evidenceRefs.join("；") || "无登记证据"}</dd>
              </div>
              <div>
                <dt>认识状态</dt>
                <dd>{model.focus.epistemicStatus}</dd>
              </div>
              <div>
                <dt>冲突状态</dt>
                <dd>{model.focus.conflictStatus}</dd>
              </div>
              <div>
                <dt>权利状态</dt>
                <dd>{model.focus.rightsStatus}</dd>
              </div>
              <div>
                <dt>资格状态</dt>
                <dd>{model.focus.qualificationStatus}</dd>
              </div>
            </dl>
            <p className="explore__item-text">{object.claim}</p>
            <p className="explore__section-title">未知与限制</p>
            <p className="explore__item-text">{object.unknownNote}</p>
            <p className="explore__note">
              演示数据不代表正式知识结论；证据边界与出处需在真实来源中重新核验。Live 证据闭环（H-13）与个人数据服务仍保持专业 HOLD。
            </p>
          </>
        ) : (
          <p className="explore__note">没有可展示的证据。</p>
        )
      }
    />
  );
}

function activeBranchSafe(model: ExplorationModelState | null) {
  return model ? activeBranch(model) : null;
}

function browserAvailable(object: DemoExplorationObject | null, kind: DemoSurfaceKind): boolean {
  return Boolean(object && object.availableSurfaces.includes(kind));
}

/** Live 检索响应中的材料：只保留本页真正渲染的字段，字段缺失即如实留空。 */
interface LiveMaterial {
  id: string;
  kind: string;
  snippet: string;
  sourceRef: string;
  epistemic: string;
  year: number | null;
}

type LiveSearchError = "login_required" | "forbidden" | "bad_request" | "unavailable" | "network";

type LiveSearchState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "result"; materials: LiveMaterial[]; degraded: boolean }
  | { kind: "error"; reason: LiveSearchError };

type LiveSpatialState =
  | { kind: "loading" }
  | { kind: "login_required" }
  | { kind: "error"; reason: "forbidden" | "unavailable" | "network" }
  | {
      kind: "ready";
      panel: SpatialPanelState;
      timeline: LiveTimelineView;
      relationEdges: LiveRelationEdgeView[];
    };

type LiveSessionMetaState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; status: ExploreSessionMetaHttpStatus | "network" }
  | { kind: "ready"; session: ExploreSessionMetaView };

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

/** 逐条校验材料结构；空摘要不冒充结果，避免占位噪声。 */
function toLiveMaterials(value: unknown): LiveMaterial[] {
  if (!Array.isArray(value)) return [];
  const materials: LiveMaterial[] = [];
  for (const item of value) {
    const record = asRecord(item);
    if (!record) continue;
    const snippet = typeof record.snippet === "string" ? record.snippet.trim() : "";
    if (!snippet) continue;
    materials.push({
      id: typeof record.id === "string" ? record.id : snippet,
      kind: typeof record.kind === "string" ? record.kind : "",
      snippet,
      sourceRef: typeof record.sourceRef === "string" ? record.sourceRef : "",
      epistemic: typeof record.epistemic === "string" ? record.epistemic : "",
      year: typeof record.year === "number" && Number.isFinite(record.year) ? record.year : null,
    });
  }
  return materials;
}

const LIVE_KIND_LABELS: Record<string, string> = {
  claim: "断言",
  relation: "关系",
  event: "事件",
  present: "今日联系",
  fragment: "探索路径",
  evidence: "证据",
};

const LIVE_EPISTEMIC_LABELS: Record<string, string> = {
  FACT_EVIDENCED: "有据可依",
  SUPPORTED_CANDIDATE: "有据候选",
  CONFLICTED: "着录分歧",
  RESEARCH_LEAD: "研究线索",
  UNSUPPORTED: "无支撑",
  OPEN_QUESTION: "未决问题",
  UNKNOWN: "认识档位未登记",
};

function liveMaterialBadge(material: LiveMaterial): string {
  const parts = [
    LIVE_KIND_LABELS[material.kind] ?? (material.kind || "未分类"),
    LIVE_EPISTEMIC_LABELS[material.epistemic] ?? (material.epistemic || "认识档位未登记"),
  ];
  if (material.year != null) parts.push(String(material.year));
  return parts.join(" · ");
}

function liveFocusKicker(state: LiveSearchState): string {
  switch (state.kind) {
    case "idle":
      return "LIVE · 只读检索";
    case "loading":
      return "LIVE · 正在检索";
    case "error":
      return "LIVE · 检索不可用";
    case "result":
      if (state.degraded) return "LIVE · 降级无材料";
      return state.materials.length === 0 ? "LIVE · 无命中" : `LIVE · 命中 ${state.materials.length} 条`;
  }
}

function liveSearchHeadline(state: LiveSearchState, query: string): string {
  switch (state.kind) {
    case "idle":
      return "输入对象名、地名或一个具体问题，检索真实知识库";
    case "loading":
      return `正在检索「${query}」…`;
    case "error":
      return liveSearchErrorText(state.reason);
    case "result":
      if (state.degraded) return "知识库当前不可用：这次检索没有返回任何材料";
      if (state.materials.length === 0) return `真实知识库中没有与「${query}」匹配的已发布材料`;
      return `命中 ${state.materials.length} 条已发布材料`;
  }
}

function liveSearchErrorText(reason: LiveSearchError): string {
  switch (reason) {
    case "login_required":
      return "请先登录后再检索真实知识库（401）；未登录时不展示替代内容。";
    case "forbidden":
      return "当前账号无权读取该检索结果（403）；不做降级展示。";
    case "bad_request":
      return "检索词为空或无效（400）；请输入具体对象名或问题。";
    case "unavailable":
      return "检索服务暂不可用或被降级，未取得任何材料；可以重试。";
    case "network":
      return "网络请求失败，未取得任何材料；可以重试。";
  }
}

/** EXP-011：并置对照结论（两侧各自独立引用、独立来源；口径不一致标 INCOMPARABLE）。 */
function LiveCompareResult({
  a,
  b,
  dimension,
}: {
  a: LiveMaterial;
  b: LiveMaterial;
  dimension: LiveCompareDimension;
}) {
  const view = buildLiveCompare(toCompareSide(a), toCompareSide(b), dimension);
  return (
    <div className="explore__compare-result" role="status" data-compare-verdict={view.verdict}>
      <dl className="explore__evidence-facts">
        <div>
          <dt>对照侧 A</dt>
          <dd>
            {view.a.side.ref} · {view.a.side.label} · 来源 {view.a.side.sourceRef || "未标注来源"} ·{" "}
            {view.a.value ?? view.a.missingReason ?? "无值"}
          </dd>
        </div>
        <div>
          <dt>对照侧 B</dt>
          <dd>
            {view.b.side.ref} · {view.b.side.label} · 来源 {view.b.side.sourceRef || "未标注来源"} ·{" "}
            {view.b.value ?? view.b.missingReason ?? "无值"}
          </dd>
        </div>
        <div>
          <dt>对照维度</dt>
          <dd>{view.dimensionLabel}</dd>
        </div>
      </dl>
      <p className="explore__note">{view.verdictText}</p>
      <p className="explore__note">{view.boundary}</p>
    </div>
  );
}
