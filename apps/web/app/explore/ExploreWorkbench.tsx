"use client";

import { useEffect, useRef, useState } from "react";
import ExplorePresentation from "./ExplorePresentation";
import ExploreSpatialPanel from "./ExploreSpatialPanel";
import type { ProductionRelationSummary } from "../../lib/read-model-bridge";
import type { AgentDecision } from "@mohen/agent-runtime";
import type { InsightGraph } from "../../lib/studio-creation";
import { humanEpistemic } from "../experience/jinze-water-net/humanLabels";
import { deriveSpatialPanelState, type SpatialPanelState } from "../../lib/spatial-evidence-view";
import { classifyRelationEdges, type RelationEdgeView } from "../../lib/relation-edge-evidence";
import { applyExplorationEvent, createExplorationModel, type ExplorationModelState } from "../../lib/exploration-model";
import {
  notifyWorkfaceContextChange,
  registerWorkfaceAdapterIfAbsent,
  unregisterWorkfaceAdapter,
} from "../lib/mohen/adapter-contract";

class ExplorationRequestError extends Error {}

type View = "relation" | "timeline" | "spatial" | "story";

const VIEWS: { key: View; label: string }[] = [
  { key: "relation", label: "关系" },
  { key: "timeline", label: "时间" },
  { key: "spatial", label: "空间" },
  { key: "story", label: "故事" },
];

const PRED_HUMAN: Record<string, string> = {
  sister_bridge_with: "互为姐妹桥",
  spans_same_waterway: "同跨一条水道",
  spans_waterway: "跨越",
  same_waterway_as: "同跨一河",
  temple_bridge_association: "关联（未证实）",
  former_site_of: "原址为",
  founded_on_former_residence_of: "建于其故宅",
  built_on_site_of: "建于其故宅",
  named_after: "得名于",
  located_in: "位于",
  located_on: "位于",
  similar_form_to: "形制相仿",
  relative_position_south_of: "在南",
  has_bridges: "桥群含",
  formerly_named: "旧名",
  traces_origin_to: "前身可追溯到（非同一建筑，待证）",
  crosses: "横切",
  designed: "由……设计",
  designed_renovation_of: "设计改造了",
  planned_to_cross: "规划横穿",
  part_of: "属于",
  adjacent_to: "紧邻",
  opened: "开放",
  renovated: "改造了",
};

function RelationGraph({ relations }: { relations: string[] }) {
  const edges = classifyRelationEdges(relations);
  const nodes = [...new Set(edges.flatMap((e) => [e.a, e.b]))];
  if (nodes.length === 0) {
    return <div className="explore__empty">还没有关系数据。</div>;
  }
  const W = 640;
  const H = 420;
  const cx = W / 2;
  const cy = H / 2;
  const R = Math.min(W, H) / 2 - 60;
  const pos = new Map<string, { x: number; y: number }>();
  nodes.forEach((n, i) => {
    const angle = (i / nodes.length) * 2 * Math.PI - Math.PI / 2;
    pos.set(n, { x: cx + R * Math.cos(angle), y: cy + R * Math.sin(angle) });
  });
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: "100%", height: "auto", display: "block" }}>
        {edges.map((e: RelationEdgeView, i: number) => {
          const p1 = pos.get(e.a)!;
          const p2 = pos.get(e.b)!;
          return (
            <g key={i}>
              <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#D9E2DF" strokeWidth={1.5} strokeDasharray="5 4" />
              <text x={(p1.x + p2.x) / 2} y={(p1.y + p2.y) / 2 - 4} textAnchor="middle" fontSize={11} fill="#687B7D">
                {PRED_HUMAN[e.pred] ?? e.pred}
              </text>
              <text x={(p1.x + p2.x) / 2} y={(p1.y + p2.y) / 2 + 12} textAnchor="middle" fontSize={9.5} fill="#A97836">
                未验证
              </text>
            </g>
          );
        })}
        {nodes.map((n) => {
          const p = pos.get(n)!;
          return (
            <g key={n}>
              <circle cx={p.x} cy={p.y} r={26} fill="#F2F1EB" stroke="#24786D" strokeWidth={1.5} />
              <text x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle" fontSize={12} fill="#263F47">
                {n.length > 6 ? `${n.slice(0, 6)}…` : n}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="explore__legend" role="note">
        关系边来自知识库摘要文本，缺少逐边证据（来源/证据/两端修订/出处/资格），
        按 X-01 全部以「未验证」呈现，不作为已验证历史关系。
      </p>
    </div>
  );
}

const NODE_COLORS: Record<string, string> = {
  bridge: "#2a7f74",
  temple: "#a06b3f",
  place: "#5b7f3a",
  waterway: "#3f6f96",
  person: "#b06a3a",
  event: "#a04a4a",
  other: "#7a7f84",
};

function InsightGraphView({ graph }: { graph: InsightGraph }) {
  const nodes = graph.nodes;
  const edges = graph.edges;
  const W = 640;
  const H = 420;
  const cx = W / 2;
  const cy = H / 2;
  const R = Math.min(W, H) / 2 - 60;
  const pos = new Map<string, { x: number; y: number }>();
  nodes.forEach((n, i) => {
    const angle = (i / nodes.length) * 2 * Math.PI - Math.PI / 2;
    pos.set(n.id, { x: cx + R * Math.cos(angle), y: cy + R * Math.sin(angle) });
  });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: "100%", height: "auto", display: "block" }}>
      {edges.map((e, i) => {
        const p1 = pos.get(e.from);
        const p2 = pos.get(e.to);
        if (!p1 || !p2) return null;
        return (
          <g key={i}>
            <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#C9D4D1" strokeWidth={1.5} />
            <text x={(p1.x + p2.x) / 2} y={(p1.y + p2.y) / 2 - 4} textAnchor="middle" fontSize={10.5} fill="#5f7070">
              {e.label}
            </text>
          </g>
        );
      })}
      {nodes.map((n) => {
        const p = pos.get(n.id)!;
        const color = NODE_COLORS[n.type] ?? NODE_COLORS.other;
        return (
          <g key={n.id}>
            <circle cx={p.x} cy={p.y} r={24} fill="#F5F4EE" stroke={color} strokeWidth={2} />
            <text x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle" fontSize={11.5} fill="#263F47">
              {n.label.length > 6 ? `${n.label.slice(0, 6)}…` : n.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function ExploreWorkbench({
  summary,
  origin,
}: {
  summary: ProductionRelationSummary;
  origin?: { from: string; returnKey: string | null; perspectiveLabel: string | null } | null;
}) {
  const requestVersion = useRef(0);
  const [surfaces, setSurfaces] = useState<View[]>(["relation"]);

  // 自然语言探索
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [answer, setAnswer] = useState<AgentDecision | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [askError, setAskError] = useState<string | null>(null);
  const [lastQuestion, setLastQuestion] = useState("");

  // X-02 八类对象内存模型：候选/路径/观察分离；H-12 未开放持久化，仅本地暂存
  const [model, setModel] = useState<ExplorationModelState | null>(null);

  // 动态图见
  const [insightGraph, setInsightGraph] = useState<InsightGraph | null>(null);
  const [insightLoading, setInsightLoading] = useState(false);
  const [insightError, setInsightError] = useState<string | null>(null);

  // X-04 空间证据（API-018）：首次打开空间观察时读取一次，各状态诚实呈现
  const [spatialState, setSpatialState] = useState<SpatialPanelState>({ kind: "loading" });
  const spatialFetched = useRef(false);

  // C-06 适配器V2：EXP 只向唯一墨痕宿主提供最小情境（当前问题/会话引用）与返回锚点；
  // 真实事件接线授权前 getAllowedActions 为诚实空列表。
  const sessionRef = useRef<string | null>(null);
  sessionRef.current = sessionId;
  const questionRef = useRef("");
  questionRef.current = question;
  useEffect(() => {
    registerWorkfaceAdapterIfAbsent({
      id: "exp",
      label: "探索 EXP",
      getContext: () => ({
        surface: "exp",
        label: "探索 EXP",
        typedObjectRefs: sessionRef.current
          ? [{ dataMode: "LIVE", type: "exploration_session", id: sessionRef.current }]
          : [],
        intent: questionRef.current ? "user_question" : undefined,
        purpose: "exploration",
        scope: [],
        returnAnchor: { surface: "exp", path: "/explore", panelState: "open" },
        updatedAt: new Date().toISOString(),
      }),
      getAllowedActions: () => [],
      getReturnAnchor: () => ({ surface: "exp", path: "/explore" }),
      subscribeTaskState: () => () => {},
    });
    return () => unregisterWorkfaceAdapter("exp");
  }, []);

  // 情境变化（提问/会话建立）通知宿主重读 getContext；不产生事件或回执。
  useEffect(() => {
    notifyWorkfaceContextChange();
  }, [sessionId, question]);

  function retrySpatialEvidence() {
    spatialFetched.current = false;
    setSpatialState({ kind: "loading" });
  }

  useEffect(() => {
    if (!surfaces.includes("spatial") || spatialFetched.current) return;
    spatialFetched.current = true;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/explore/spatial", { cache: "no-store" });
        if (cancelled) return;
        if (res.status === 401) {
          setSpatialState({ kind: "login_required" });
          return;
        }
        if (!res.ok) {
          setSpatialState({ kind: "service_unavailable" });
          return;
        }
        const json = (await res.json()) as { spatialEvidence?: unknown };
        setSpatialState(deriveSpatialPanelState(json.spatialEvidence));
      } catch {
        if (!cancelled) setSpatialState({ kind: "service_unavailable" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [surfaces, spatialState]);

  async function ask() {
    const q = question.trim();
    if (!q || asking) return;
    const version = ++requestVersion.current;
    setInsightLoading(false);
    setAsking(true);
    setAskError(null);
    setInsightError(null);
    try {
      let sid = sessionId;
      if (!sid) {
        const res = await fetch("/api/explore/sessions", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ intent: q }),
        });
        if (!res.ok) throw new ExplorationRequestError(res.status === 401 ? "请先登录后再探索。" : "暂时无法建立探索会话。");
        const json = (await res.json()) as { session_id?: string };
        if (typeof json.session_id !== "string" || !json.session_id) throw new ExplorationRequestError("暂时无法建立探索会话。");
        sid = json.session_id;
        setSessionId(sid);
        setModel(createExplorationModel({
          sessionId: sid,
          intent: q,
          createdAt: new Date().toISOString(),
        }));
      }
      const res = await fetch(`/api/explore/sessions/${sid}/query`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      if (version !== requestVersion.current) return;
      if (!res.ok) {
        if ([401, 403, 404, 410, 423].includes(res.status)) { setAnswer(null); setInsightGraph(null); }
        throw new ExplorationRequestError(res.status === 401 ? "请先登录后再探索。" : [403, 404, 410, 423].includes(res.status) ? "当前内容暂不可访问，请重新验证权限。" : "探索暂时不可用，上一次发现已保留，可以重试。");
      }
      const json = (await res.json()) as { ok?: boolean; decision?: AgentDecision; degraded?: boolean };
      if (json.ok && json.decision && typeof json.decision.mohenLine === "string") {
        setAnswer(json.decision);
        setLastQuestion(q);
        setInsightGraph(null);
        // 提问只更新临时观察状态，不写入采纳路径（体验合同 §4.2）
        setModel((current) =>
          current
            ? applyExplorationEvent(current, {
                type: "OBSERVATION_UPDATED",
                eventId: crypto.randomUUID(),
                idempotencyKey: crypto.randomUUID(),
                actor: "viewer",
                occurredAt: new Date().toISOString(),
                viewState: { question: q },
              }).state
            : current,
        );
      } else {
        setAskError("没有查到相关内容，可以换个问法试试。");
      }
    } catch (error) {
      setAskError(error instanceof ExplorationRequestError ? error.message : "探索暂时不可用，上一次发现已保留，可以重试。");
    } finally {
      setAsking(false);
    }
  }

  async function generateGraph() {
    if (!lastQuestion || !sessionId || insightLoading || asking) return;
    const version = requestVersion.current;
    setInsightLoading(true);
    setInsightError(null);
    try {
      const res = await fetch(`/api/explore/sessions/${sessionId}/insight-views`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: lastQuestion }),
      });
      if (version !== requestVersion.current) return;
      if ([401, 403, 404, 410, 423].includes(res.status)) {
        requestVersion.current++;
        setAnswer(null);
        setInsightGraph(null);
        setLastQuestion("");
        setInsightLoading(false);
        setAskError("当前内容不可访问，请重新验证权限后再探索。");
        return;
      }
      const json = (await res.json()) as { ok?: boolean; graph?: InsightGraph };
      if (version !== requestVersion.current) return;
      if (res.ok && json.ok && json.graph) setInsightGraph(json.graph);
      else setInsightError("没有足够材料生成关系图。");
    } catch {
      if (version === requestVersion.current) setInsightError("生成失败，请重试。");
    } finally {
      if (version === requestVersion.current) setInsightLoading(false);
    }
  }

  const timelineEvents = (summary.timeline?.events ?? []).slice().sort((a, b) => {
    const ay = a.year ?? 9999;
    const by = b.year ?? 9999;
    return ay - by;
  });

  return (
    <ExplorePresentation narrative={<>
          {origin && (
            <div className="explore__origin" role="note">
              {origin.perspectiveLabel
                ? <>来自首页「{origin.perspectiveLabel}」视角</>
                : <>来自首页发现舞台</>}
              {origin.returnKey && (
                <a
                  className="explore__origin-back"
                  href={`/?return=${encodeURIComponent(origin.returnKey)}`}
                >
                  返回发现舞台
                </a>
              )}
            </div>
          )}

          <div className={`explore__status${summary.available ? "" : " is-sparse"}`}>
            <i />
            {summary.available ? "已连上合格历史知识库" : "知识库暂无已发布成果"}
          </div>

          <h2>向墨痕提问</h2>
          <div className="explore__ask">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void ask();
              }}
              placeholder="问一个历史问题，比如：万安桥和普济桥是什么关系？"
              aria-label="向墨痕提问"
            />
            <button onClick={() => void ask()} disabled={asking || question.trim().length === 0}>
              {asking ? "查…" : "探索"}
            </button>
          </div>

          {askError && <p role="alert" className="explore__note" style={{ color: "#b0413e" }}>{askError}</p>}

          {answer && (
            <div className="explore__answer">
              <div className="explore__answer-text">{answer.mohenLine}</div>
              {answer.clarifyQuestion && (
                <div className="explore__answer-clarify">{answer.clarifyQuestion}</div>
              )}
              {answer.materials?.map((mat) => (
                <div className="explore__material" key={mat.id}>
                  <span className="explore__material-badge">{humanEpistemic(mat.epistemic, false)}</span>
                  <div className="explore__material-snippet">{mat.snippet}</div>
                  <div className="explore__material-source">{mat.sourceRef}</div>
                </div>
              ))}
              {answer.gaps?.map((g) => (
                <div className="explore__gap" key={g}>还缺：{g}</div>
              ))}
              <button
                className="explore__insight-btn"
                onClick={() => void generateGraph()}
                disabled={insightLoading || asking}
              >
                {insightLoading ? "生成关系图…" : "生成关系图"}
              </button>
              {insightError && <p className="explore__note" style={{ color: "#b0413e" }}>{insightError}</p>}
              {insightGraph && (
                <div className="explore__insight-graph">
                  <InsightGraphView graph={insightGraph} />
                  {insightGraph.edges.map((e, i) => (
                    <div className="explore__insight-src" key={i}>
                      {e.from}—{e.label}—{e.to}
                      {e.source ? `（${e.source}）` : ""}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <h2>知识库里的对象</h2>
          {summary.entities.length ? (
            <div className="explore__entity-list">
              {summary.entities.map((e) => (
                <span className="explore__entity" key={e}>
                  {e}
                </span>
              ))}
            </div>
          ) : (
            <p className="explore__note">还没有登记的对象。</p>
          )}

          {model && (
            <div className="explore__path">
              <h2>探索路径</h2>
              <ul className="explore__path-meta">
                <li>会话 {model.session.sessionId.slice(0, 8)}</li>
                <li>采纳路径 {model.transitions.length} 步（已提交 {model.transitions.filter((t) => t.committed).length}）</li>
                <li>分支 {model.branches.length}</li>
                <li>观察 {model.observation.lastUpdatedAt ? "有" : "无"}</li>
              </ul>
              <p className="explore__note">
                探索路径仅在本地暂存，尚未持久化（H-12 未开放）：刷新页面后不保留。
                候选只有经你确认才会进入采纳路径；提问与布局操作只改变观察状态，不写入路径。
              </p>
            </div>
          )}

          <p className="explore__note">
            这里展示的是当前合格历史知识库的真实内容——关系、时间、空间与可讲的故事。
            覆盖不足时会如实说明，不会用作品脚本或虚构内容充数。
          </p>
        </>} stage={<>
          <div className="explore__viewbar">
            {VIEWS.map((v) => (
              <label key={v.key} className="explore__viewtab">
                <input type="checkbox" checked={surfaces.includes(v.key)} onChange={() =>
                  setSurfaces((current) => current.includes(v.key) ? current.filter((key) => key !== v.key) : [...current, v.key])
                } /> {v.label}
              </label>
            ))}
          </div>

          <section className="explore__canvas">
            {surfaces.includes("relation") && (
              <>
                <h3>关系观察</h3>
                {summary.relations.length ? (
                  <div className="explore__graph">
                    <RelationGraph relations={summary.relations} />
                  </div>
                ) : (
                  <div className="explore__empty">知识库里还没有可展示的关系。</div>
                )}
              </>
            )}

            {surfaces.includes("timeline") && (
              <>
                <h3>时间观察</h3>
                {timelineEvents.length ? (
                  <div className="explore__timeline">
                    {timelineEvents.map((e, i) => (
                      <div className="explore__tl-item" key={i}>
                        <div className="explore__tl-year">
                          {e.dynasty ? `${e.dynasty} · ` : ""}
                          {e.year ?? "年代不详"}
                        </div>
                        <div className="explore__tl-text">
                          {e.entity}：{e.change_type}
                          {e.after_state ? ` → ${e.after_state}` : ""}
                        </div>
                        {e.precision && e.precision !== "unknown" && (
                          <div className="explore__tl-meta">精度：{e.precision}</div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="explore__empty">没有带着录年代的时间记录。</div>
                )}
              </>
            )}

            {surfaces.includes("spatial") && (
              <ExploreSpatialPanel
                state={spatialState}
                visuals={summary.visuals}
                onRetry={retrySpatialEvidence}
              />
            )}

            {surfaces.includes("story") && (
              <>
                <h3>故事观察</h3>
                {summary.stories.length ? (
                  <div className="explore__list">
                    {summary.stories.map((s, i) => (
                      <div className="explore__item" key={i}>
                        <p className="explore__item-title">{s.title}</p>
                        <p className="explore__item-text">{s.statement}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="explore__empty">还没有可讲的故事种子。</div>
                )}
              </>
            )}
          </section>
        </>} evidence={<>
          <div className="explore__section">
            <h2 className="explore__section-title">史料原文</h2>
            {summary.evidence.length ? (
              <div className="explore__list">
                {summary.evidence.map((e, i) => (
                  <div className="explore__item" key={i}>
                    <p className="explore__item-text">{e.excerpt}</p>
                    <div className="explore__item-source">{e.sourceTitle}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="explore__note">还没有史料原文。</p>
            )}
          </div>

          <div className="explore__section">
            <h2 className="explore__section-title">两种说法并存</h2>
            {summary.conflicts.length ? (
              summary.conflicts.map((c) => (
                <div className="explore__conflict" key={c.key}>
                  <div className="explore__conflict-subject">{c.subject}</div>
                  {c.variants.map((v, i) => (
                    <div className="explore__conflict-var" key={i}>
                      {v.value}
                      <div className="explore__conflict-src">{v.source}</div>
                    </div>
                  ))}
                </div>
              ))
            ) : (
              <p className="explore__note">没有登记的分歧。</p>
            )}
          </div>

          <div className="explore__section">
            <h2 className="explore__section-title">还没有答案的问题</h2>
            {summary.openQuestions.length ? (
              summary.openQuestions.map((q) => (
                <div className="explore__question" key={q.question}>
                  <div className="explore__question-q">{q.question}</div>
                  <div className="explore__question-gap">缺：{q.missingEvidence}</div>
                </div>
              ))
            ) : (
              <p className="explore__note">没有登记的未决问题。</p>
            )}
          </div>
        </>} />
  );
}
