"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ExplorePresentation from "./ExplorePresentation";
import type { ExplorationModelState } from "../../lib/exploration-model";
import {
  applyDemoExpEvent,
  createDemoExpSession,
  demoEntityForFocus,
  demoFocusFor,
  DEMO_EXP_ACTOR,
  DEMO_EXPLORATION_ENTITIES,
  getOrCreateDemoExpState,
  proposeDemoCandidates,
  resetDemoExpState,
} from "../lib/exploration/demo-exploration-repository";
import { isDemoMode } from "../lib/mohen/demo/demo-session";
import {
  notifyWorkfaceContextChange,
  registerWorkfaceAdapterIfAbsent,
  unregisterWorkfaceAdapter,
} from "../lib/mohen/adapter-contract";

type Origin = {
  from: string;
  returnKey: string | null;
  perspectiveLabel: string | null;
  card: string | null;
  question: string | null;
} | null;

function now(): string {
  return new Date().toISOString();
}

export default function ExploreWorkbench({ origin }: { origin: Origin }) {
  const [dataMode, setDataMode] = useState<"DEMO" | "LIVE" | "loading">("loading");
  const [model, setModel] = useState<ExplorationModelState | null>(null);
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [focusHistory, setFocusHistory] = useState<string[]>([]);

  const focusRef = useRef(model?.focus?.subjectRef ?? null);
  focusRef.current = model?.focus?.subjectRef ?? null;

  // Demo/Live 分流：DEMO 走本地仓库；LIVE 不再由服务端 G5 预取（H-13 未关闭前不默认接通 Agent 推理）。
  useEffect(() => {
    if (isDemoMode()) {
      setDataMode("DEMO");
      setModel(getOrCreateDemoExpState(origin?.question ?? null));
    } else {
      setDataMode("LIVE");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // C-06 适配器：EXP 只向唯一墨痕宿主提供最小情境（当前聚焦对象）与返回锚点。
  useEffect(() => {
    registerWorkfaceAdapterIfAbsent({
      id: "exp",
      label: "探索 EXP",
      getContext: () => ({
        surface: "exp",
        label: "探索 EXP",
        typedObjectRefs: focusRef.current
          ? [{ dataMode: "DEMO", type: "entity", id: focusRef.current, sourceSurface: "exp" }]
          : [],
        intent: origin?.question ?? undefined,
        purpose: "exploration",
        scope: [],
        returnAnchor: { surface: "exp", path: "/explore", panelState: evidenceOpen ? "open" : "closed" },
        updatedAt: now(),
      }),
      getAllowedActions: () => [],
      getReturnAnchor: () => ({ surface: "exp", path: "/explore" }),
      subscribeTaskState: () => () => {},
    });
    return () => unregisterWorkfaceAdapter("exp");
  }, [origin, evidenceOpen]);

  useEffect(() => {
    notifyWorkfaceContextChange();
  }, [model, evidenceOpen]);

  const entity = model ? demoEntityForFocus(model.focus) : null;
  const proposed = model
    ? model.candidates.filter((c) => c.status === "PROPOSED")
    : [];

  // 焦点变化后，为新焦点提出候选（幂等：同 idempotencyKey 不会重复写入）。
  useEffect(() => {
    if (!model || dataMode !== "DEMO") return;
    const suggestions = proposeDemoCandidates(model);
    let next = model;
    let changed = false;
    for (const s of suggestions) {
      const result = applyDemoExpEvent(next, {
        type: "CANDIDATE_PROPOSED",
        eventId: crypto.randomUUID(),
        idempotencyKey: `demo:prop:${s.candidateId}`,
        expectedSessionVersion: next.session.version,
        actor: DEMO_EXP_ACTOR,
        occurredAt: now(),
        candidateId: s.candidateId,
        label: s.label,
        summary: s.summary,
      });
      if (result.outcome.status === "APPLIED") {
        next = result.state;
        changed = true;
      }
    }
    if (changed) setModel(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model?.focus?.subjectRef, dataMode]);

  function dispatchEvent(event: Parameters<typeof applyDemoExpEvent>[1]): boolean {
    if (!model) return false;
    const result = applyDemoExpEvent(model, event);
    if (result.outcome.status === "APPLIED") {
      setModel(result.state);
      return true;
    }
    setNotice(result.outcome.status === "VERSION_CONFLICT" ? "状态已变化，请重试。" : "操作未生效。");
    return false;
  }

  const setFocus = useCallback(
    (entityId: string, fromId: string | null) => {
      const target = DEMO_EXPLORATION_ENTITIES[entityId];
      if (!target || !model) return;
      setFocusHistory((h) => [...h, fromId ?? model.focus?.subjectRef ?? null].filter((x): x is string => Boolean(x)));
      const ok = dispatchEvent({
        type: "FOCUS_SET",
        eventId: crypto.randomUUID(),
        idempotencyKey: `demo:focus:${entityId}:${Date.now()}`,
        expectedSessionVersion: model.session.version,
        actor: DEMO_EXP_ACTOR,
        occurredAt: now(),
        focus: demoFocusFor(target),
      });
      if (ok) setNotice(null);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [model],
  );

  function acceptCandidate(candidateId: string, targetId: string) {
    if (!model) return;
    const accept = applyDemoExpEvent(model, {
      type: "CANDIDATE_ACCEPTED",
      eventId: crypto.randomUUID(),
      idempotencyKey: `demo:accept:${candidateId}`,
      expectedSessionVersion: model.session.version,
      actor: DEMO_EXP_ACTOR,
      occurredAt: now(),
      candidateId,
    });
    if (accept.outcome.status !== "APPLIED") {
      setNotice("采纳未生效，请重试。");
      return;
    }
    const fromId = model.focus?.subjectRef ?? null;
    setModel(accept.state);
    // 采纳后移动到候选目标对象（FOCUS_SET 到新对象）。
    const target = DEMO_EXPLORATION_ENTITIES[targetId];
    if (target) {
      const focus = applyDemoExpEvent(accept.state, {
        type: "FOCUS_SET",
        eventId: crypto.randomUUID(),
        idempotencyKey: `demo:focus:${targetId}:${Date.now()}`,
        expectedSessionVersion: accept.state.session.version,
        actor: DEMO_EXP_ACTOR,
        occurredAt: now(),
        focus: demoFocusFor(target),
      });
      setFocusHistory((h) => [...h, fromId].filter((x): x is string => Boolean(x)));
      setModel(focus.outcome.status === "APPLIED" ? focus.state : accept.state);
    }
    setNotice(null);
  }

  function rejectCandidate(candidateId: string) {
    dispatchEvent({
      type: "CANDIDATE_REJECTED",
      eventId: crypto.randomUUID(),
      idempotencyKey: `demo:reject:${candidateId}`,
      expectedSessionVersion: model?.session.version ?? 0,
      actor: DEMO_EXP_ACTOR,
      occurredAt: now(),
      candidateId,
    });
  }

  function createBranch() {
    if (!model) return;
    dispatchEvent({
      type: "BRANCH_CREATED",
      eventId: crypto.randomUUID(),
      idempotencyKey: `demo:branch:${Date.now()}`,
      expectedSessionVersion: model.session.version,
      actor: DEMO_EXP_ACTOR,
      occurredAt: now(),
      branchId: `demo:branch/${Date.now()}`,
      name: `分支 ${model.branches.length + 1}`,
    });
  }

  function backtrack() {
    if (!model) return;
    const prev = focusHistory[focusHistory.length - 1];
    if (!prev) {
      setNotice("已经在起点，无法继续回退。");
      return;
    }
    setFocusHistory((h) => h.slice(0, -1));
    setFocus(prev, null);
  }

  function reset() {
    resetDemoExpState();
    const fresh = createDemoExpSession(origin?.question ?? null);
    setModel(fresh);
    setFocusHistory([]);
    setNotice(null);
  }

  if (dataMode === "loading") {
    return <div className="explore r4-exp" aria-busy="true" />;
  }

  // LIVE 空态也保留 R4 expWorkspace 单舞台骨架：骨架常在，只在舞台内容区显示诚实空态。
  if (dataMode === "LIVE") {
    return (
      <ExplorePresentation
        evidenceOpen={evidenceOpen}
        onToggleEvidence={setEvidenceOpen}
        narrative={<p className="explore__note">当前没有可回放的探索路径。</p>}
        stage={
          <>
            {origin && (
              <div className="explore__origin" role="note">
                {origin.perspectiveLabel ? <>来自首页「{origin.perspectiveLabel}」视角</> : <>来自首页发现舞台</>}
                {origin.returnKey && (
                  <a className="explore__origin-back" href={`/?return=${encodeURIComponent(origin.returnKey)}`}>
                    返回发现舞台
                  </a>
                )}
              </div>
            )}
            <div className="explore__status is-sparse">
              <i />
              知识库暂无已发布成果
            </div>
            <p className="explore__note">
              探索真实知识库需要已获 G5 资格的内容与已关闭的推理证据门（H-13）。当前不会用演示样例或未验证内容充数。
            </p>
          </>
        }
        evidence={<p className="explore__note">当前没有可展示的依据。</p>}
      />
    );
  }

  const trail = model?.transitions ?? [];
  const branchCount = model?.branches.length ?? 0;

  return (
    <ExplorePresentation
      evidenceOpen={evidenceOpen}
      onToggleEvidence={setEvidenceOpen}
      narrative={
        <>
          <h2 className="explore__section-title">探索路径</h2>
          <ul className="explore__path-meta">
            <li>会话 {model?.session.sessionId.slice(-8)}</li>
            <li>采纳路径 {trail.length} 步</li>
            <li>分支 {branchCount}</li>
          </ul>
          {trail.length > 0 && (
            <ol className="explore__trail">
              {trail.map((t, i) => (
                <li key={i} className="explore__trail-step">
                  <span className="explore__trail-type">
                    {t.transitionType === "CANDIDATE_ACCEPTED" ? "采纳" : t.transitionType === "FOCUS_SET" ? "聚焦" : "分支"}
                  </span>
                  {t.from ? `${t.from} → ` : ""}
                  {t.to}
                </li>
              ))}
            </ol>
          )}
          <p className="explore__note">
            探索路径仅在本地暂存，尚未持久化（H-12 未开放）：刷新后仍会恢复本地演示状态，但不会写入真实业务。
            候选只有经你确认才会进入采纳路径；观察与布局操作不写入路径。
          </p>
        </>
      }
      stage={
        <>
          {origin && (
            <div className="explore__origin" role="note">
              {origin.perspectiveLabel ? <>来自首页「{origin.perspectiveLabel}」视角</> : <>来自首页发现舞台</>}
              {origin.returnKey && (
                <a className="explore__origin-back" href={`/?return=${encodeURIComponent(origin.returnKey)}`}>
                  返回发现舞台
                </a>
              )}
            </div>
          )}

          <div className="explore__status is-demo">
            <i />
            演示模式 · 对象为模拟夹具，不代表正式知识结论或 G5 资格
          </div>

          {entity ? (
            <>
              <header className="explore__focus">
                <p className="explore__focus-kind">
                  {entity.kind === "bridge" ? "桥" : entity.kind === "temple" ? "寺" : entity.kind === "dock" ? "渡口" : "水道"}
                </p>
                <h2 className="explore__focus-title">{entity.label}</h2>
                <p className="explore__focus-question">{entity.question}</p>
                <div className="explore__focus-actions">
                  <button type="button" className="explore__focus-btn" onClick={() => setEvidenceOpen(true)}>
                    查看依据
                  </button>
                  <button type="button" className="explore__focus-btn" onClick={backtrack}>
                    回退一步
                  </button>
                  <button type="button" className="explore__focus-btn" onClick={createBranch}>
                    建立分支
                  </button>
                  <button type="button" className="explore__focus-btn" onClick={reset}>
                    重置演示
                  </button>
                </div>
              </header>

              <section className="explore__canvas" aria-label="对象观察">
                <p className="explore__claim">{entity.claim}</p>
                <p className="explore__claim-meta">认识状态：未验证（演示） · 来源：{entity.source}</p>
              </section>

              <section className="explore__cues" aria-label="发现候选">
                <h3 className="explore__section-title">接下来，可以转向</h3>
                {proposed.length === 0 ? (
                  <p className="explore__note">没有更多候选方向。</p>
                ) : (
                  <ul className="explore__cue-list">
                    {proposed.map((c) => (
                      <li key={c.candidateId} className="explore__cue">
                        <div>
                          <p className="explore__cue-label">{c.label}</p>
                          <p className="explore__cue-summary">{c.summary}</p>
                        </div>
                        <div className="explore__cue-actions">
                          <button
                            type="button"
                            className="explore__cue-accept"
                            onClick={() => acceptCandidate(c.candidateId, c.candidateId.split("->")[1] ?? "")}
                          >
                            采纳
                          </button>
                          <button type="button" className="explore__cue-reject" onClick={() => rejectCandidate(c.candidateId)}>
                            拒绝
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          ) : (
            <div className="explore__empty">没有聚焦对象。</div>
          )}

          {notice && (
            <p role="alert" className="explore__note" style={{ color: "#b0413e" }}>
              {notice}
            </p>
          )}
        </>
      }
      evidence={
        entity ? (
          <>
            <p className="explore__section-title">史料原文（演示）</p>
            <p className="explore__item-text">{entity.evidence}</p>
            <div className="explore__item-source">{entity.source}</div>
            <p className="explore__section-title">主张</p>
            <p className="explore__item-text">{entity.claim}</p>
            <p className="explore__note">演示数据不代表正式知识结论；证据边界与出处需在真实来源中重新核验。</p>
          </>
        ) : (
          <p className="explore__note">没有可展示的证据。</p>
        )
      }
    />
  );
}
