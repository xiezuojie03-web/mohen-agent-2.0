"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  HOME_PERSPECTIVES,
  ROAM_ALL_PERSPECTIVE,
  type HomePerspective,
} from "../../lib/home-perspectives";
import {
  buildDemoHomeCards,
  demoCardsForPerspective,
  publishedWorkWatchHref,
  type HomeCardViewModel,
  type PublishedWorkCardViewModel,
} from "../../lib/home-card";
import { HOME_DEMO_DISCLAIMER } from "../../lib/home-demo-fixtures";
import { isDemoMode } from "../lib/mohen/demo/demo-session";
import {
  readHomeDiscoveryFeedAction,
  type HomePublishedWorksStatus,
} from "../actions/home-feed";
import type { TypedRefV1 } from "../lib/mohen/types";
import { buildWatchHref } from "../../lib/watch-entry";
import { linkForHomeSubject } from "../lib/watch/watch-demo-links";
import {
  notifyWorkfaceContextChange,
  registerWorkfaceAdapter,
  unregisterWorkfaceAdapter,
} from "../lib/mohen/adapter-contract";
import { subscribeLiveTaskState } from "../lib/mohen/live-task-store";

// 自动漫游每帧推进的像素（约 0.9px/帧 @60fps ≈ 54px/s），轨道位置连续推进，非定时切换视角。
const ROAM_SPEED_PX_PER_FRAME = 0.9;
// 用户交互后的临时暂停时长（悬停/聚焦/滚动/拖拽期间静止，离开后按原播放态恢复）。
const TEMP_PAUSE_MS = 700;
// 附近线索最多 4 条（§11.3.3）。
const MAX_NEARBY_CUES = 4;
// 轨道高度（用于多尺度卡片的纵向错落偏移）。
const TRACK_HEIGHT_PX = 380;
// 与 .r4-cards 的 gap 保持一致：用于计算一圈轨道（一份卡片集合）的宽度。
const CARD_SET_GAP_PX = 24;

// 多尺度错落卡片：宽度/高度/纵向位置按材料身份异质编排（继承 V1.8.3 节奏）。
const CARD_PATTERN = [
  { w: 246, h: 325, y: 0.10, scale: "large" },
  { w: 190, h: 235, y: 0.54, scale: "small" },
  { w: 208, h: 272, y: 0.18, scale: "medium" },
  { w: 272, h: 310, y: 0.33, scale: "large" },
  { w: 222, h: 340, y: 0.03, scale: "medium" },
  { w: 197, h: 222, y: 0.56, scale: "small" },
  { w: 258, h: 298, y: 0.27, scale: "large" },
  { w: 180, h: 270, y: 0.10, scale: "small" },
] as const;

const PERSPECTIVES: HomePerspective[] = [ROAM_ALL_PERSPECTIVE, ...HOME_PERSPECTIVES];

// R4 curatedFace 六视角主题映射：只驱动卡片装饰色，不改写 Fixture 的来源/限制/身份。
const PERSPECTIVE_THEME: Record<string, string> = {
  "water-city": "city",
  "objects-life": "object",
  "ruins-civilization": "civil",
  "writing-thought": "words",
  "art-people": "art",
  "exchange-journey": "cross",
};

// R4 story 卡片的材料字符与底色（按材料类型，非新增内容事实）。
const CARD_ART: Record<string, string> = {
  narrative: "文",
  object: "器",
  map: "图",
  scene: "景",
};
const CARD_ART_BG: Record<string, string> = {
  narrative: "linear-gradient(150deg,#eef1e8,#c4cec0)",
  object: "linear-gradient(150deg,#f2ece0,#d6c7ad)",
  map: "linear-gradient(150deg,#e6efe9,#b8cfc2)",
  scene: "linear-gradient(150deg,#e8eff0,#bccdce)",
};

function storyQuestion(card: HomeCardViewModel): string {
  return card.question || card.excerpt || "如果从这里开始，还会遇见什么？";
}

function stateBadge(card: HomeCardViewModel): string {
  if (card.qualification === "S1") return "可回看馆藏出处";
  if (card.qualification === "S2") return "研究夹具 · 未认证";
  return "一段值得追问的故事";
}

/** C-01 交接：把 typed ref、revision、来源/证据引用、问题、视角、卡片与轨道位置一并传给 EXP。 */
function exploreHref(card: HomeCardViewModel, perspectiveKey: string, phase: number): string {
  const params = new URLSearchParams();
  params.set("from", "home");
  params.set("return", perspectiveKey);
  const perspective = PERSPECTIVES.find((p) => p.key === perspectiveKey);
  if (perspective?.topicKey) params.set("topic", perspective.topicKey);
  params.set("card", card.cardId);
  params.set("focus", card.cardId);
  params.set("object", card.objectRef.id);
  params.set("objectType", card.objectRef.type);
  if (card.objectRef.revision) params.set("revision", card.objectRef.revision);
  if (card.evidenceRefs.length > 0) params.set("evidence", card.evidenceRefs.join("|"));
  if (card.sourceRefs.length > 0) params.set("source", card.sourceRefs.join("|"));
  if (card.question) params.set("question", card.question);
  params.set("phase", phase.toFixed(4));
  return `/explore?${params.toString()}`;
}

/**
 * C-02 交接：只有绑定了演示作品的策展卡才能进入观看。
 * 传递精确 workId + revisionId、来源 surface=home，以及恢复原视角/卡片/轨道位置的返回锚点。
 * 关系边本身不授予消费资格：WATCH 目标端仍按发布投影重验精确修订。
 */
function watchHref(card: HomeCardViewModel, perspectiveKey: string, phase: number): string | null {
  const link = linkForHomeSubject(card.objectRef.id);
  if (!link) return null;
  const returnParams = new URLSearchParams();
  returnParams.set("return", perspectiveKey);
  returnParams.set("focus", card.cardId);
  returnParams.set("phase", phase.toFixed(4));
  return buildWatchHref(
    { work_id: link.workId, revision_id: link.revision },
    { from: "home", returnAnchor: `/?${returnParams.toString()}`, chapter: link.chapter },
  );
}

export default function HomeDiscoveryStage({
  initialPerspective,
  initialFocus,
  initialPhase,
}: {
  initialPerspective?: string | null;
  initialFocus?: string | null;
  initialPhase?: number | null;
}) {
  const [dataMode, setDataMode] = useState<"DEMO" | "LIVE" | "loading">("loading");
  // STC-06 Wave-1 REV-G4-01-AGG：Live 状态保留 READY/SPARSE/EMPTY/HOLD/ERROR 五态，
  // 不再把 SPARSE/HOLD 折叠成普通空态；合格专题由 feed.topics 原样保留，逐卡资格仍 fail-closed。
  const [liveStatus, setLiveStatus] = useState<"ready" | "sparse" | "empty" | "hold" | "error">("empty");
  const [demoCards] = useState<HomeCardViewModel[]>(() => buildDemoHomeCards());
  const [liveCards, setLiveCards] = useState<HomeCardViewModel[]>([]);
  // HOM-010：公开作品卡独立于知识对象 liveCards 存放与渲染，绝不混入同一卡片真源。
  const [livePublishedWorks, setLivePublishedWorks] = useState<PublishedWorkCardViewModel[]>([]);
  const [publishedWorksStatus, setPublishedWorksStatus] = useState<HomePublishedWorksStatus | "loading">("loading");
  const [liveFeedSettled, setLiveFeedSettled] = useState(false);

  const validInitial =
    initialPerspective && PERSPECTIVES.some((p) => p.key === initialPerspective)
      ? initialPerspective
      : ROAM_ALL_PERSPECTIVE.key;
  const [perspectiveKey, setPerspectiveKey] = useState<string>(validInitial);
  // 默认自动流动（§11.3.3）。初始值必须是确定性常量：减少动态偏好在挂载后的 effect 中读取，
  // 避免服务端与客户端首帧不一致导致水合错误（#418）。
  const [playing, setPlaying] = useState<boolean>(true);
  const [focusedCardId, setFocusedCardId] = useState<string | null>(initialFocus ?? null);
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [trackPhase, setTrackPhase] = useState<number>(
    initialPhase != null && Number.isFinite(initialPhase) ? Math.min(1, Math.max(0, initialPhase)) : 0,
  );

  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardSetRef = useRef<HTMLDivElement | null>(null);
  const playingRef = useRef(playing);
  playingRef.current = playing;
  const perspectiveRef = useRef(perspectiveKey);
  perspectiveRef.current = perspectiveKey;
  const hoverRef = useRef(hoveredCardId);
  hoverRef.current = hoveredCardId;
  const focusRef = useRef(focusedCardId);
  focusRef.current = focusedCardId;
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;
  const phaseRef = useRef(trackPhase);
  phaseRef.current = trackPhase;
  const flowPauseUntilRef = useRef(0);
  const lastProgrammaticScrollAtRef = useRef(0);
  const lastFocusCardRef = useRef<HTMLElement | null>(null);

  // 数据模式判定 + Live 读取（仅 Live 模式调用服务端 G5 读模型与 listWatchEligible 投影）。
  useEffect(() => {
    let cancelled = false;
    if (isDemoMode()) {
      setDataMode("DEMO");
      setLiveFeedSettled(true);
      return () => {
        cancelled = true;
      };
    }
    setDataMode("LIVE");
    readHomeDiscoveryFeedAction()
      .then((feed) => {
        if (cancelled) return;
        // G5 知识专题无逐卡 typed ref@revision/来源/证据/权利字段时 Live 知识卡仍为空（诚实空态，不伪造）。
        // 但整体状态仍逐态呈现：SPARSE 表示部分专题合格、HOLD 表示资格/权利未证，
        // 两者不得被折叠为普通空态或读取失败；逐专题明细在 feed.topics 中保留。
        setLiveStatus(feed.status.toLowerCase() as "ready" | "sparse" | "empty" | "hold" | "error");
        setLiveCards([]);
        // HOM-010：只接收服务端已按 listWatchEligible 投影的最小元数据卡，客户端不再加工正文。
        setLivePublishedWorks(Array.isArray(feed.publishedWorks) ? feed.publishedWorks : []);
        setPublishedWorksStatus(
          feed.publishedWorksStatus ?? (Array.isArray(feed.publishedWorks) && feed.publishedWorks.length > 0 ? "ready" : "empty"),
        );
        setLiveFeedSettled(true);
      })
      .catch(() => {
        if (!cancelled) {
          setLiveStatus("error");
          setPublishedWorksStatus("error");
          setLivePublishedWorks([]);
          setLiveFeedSettled(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // 减少动态偏好：监听运行时变化（§11.3.3），不只在首次挂载读一次。
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(mq.matches);
    apply();
    mq.addEventListener?.("change", apply);
    return () => mq.removeEventListener?.("change", apply);
  }, []);

  // reduced-motion 启用时禁止自动流动（离开该偏好不覆盖用户此前的明确暂停）。
  useEffect(() => {
    if (reducedMotion) setPlaying(false);
  }, [reducedMotion]);

  const cards = dataMode === "DEMO" ? demoCardsForPerspective(demoCards, perspectiveKey) : liveCards;

  // C-06 适配器：HOME 只向唯一墨痕宿主提供最小情境与返回锚点。
  // 焦点按当前 cards 集合或当前合格公开作品集合解析，保留卡片原始 dataMode 与精确引用。
  const dataModeRef = useRef(dataMode);
  dataModeRef.current = dataMode;
  const cardsRef = useRef(cards);
  cardsRef.current = cards;
  const publishedWorksRef = useRef(livePublishedWorks);
  publishedWorksRef.current = livePublishedWorks;

  useEffect(() => {
    registerWorkfaceAdapter({
      id: "home",
      label: "首页 HOME",
      getContext: () => {
        const mode = dataModeRef.current === "DEMO" ? "DEMO" : "LIVE";
        const focused = focusRef.current
          ? cardsRef.current.find((card) => card.cardId === focusRef.current)
          : undefined;
        const focusedWork = mode === "LIVE" && !focused && focusRef.current
          ? publishedWorksRef.current.find((card) => card.cardId === focusRef.current)
          : undefined;

        if (focusedWork) {
          // HOM-010：公开作品向墨痕交精确 Work TypedRef（type=work, id=work_id, revision=revision_id），
          // 不冒充知识对象，也不携带演示来源或知识探索上下文。
          const workRef: TypedRefV1 = {
            dataMode: "LIVE",
            type: "work",
            id: focusedWork.workRef.work_id,
            revision: focusedWork.workRef.revision_id,
            sourceSurface: "home",
          };
          return {
            surface: "home",
            label: "首页 HOME",
            typedObjectRefs: [workRef],
            sourceRefs: [],
            evidenceRefs: [],
            intent: playingRef.current ? "auto_roaming" : "browsing_work",
            purpose: "published_work_discovery",
            scope: [],
            returnAnchor: {
              surface: "home",
              path: "/",
              viewKey: perspectiveRef.current,
              cardId: focusedWork.cardId,
              cursor: phaseRef.current.toFixed(4),
              selectedRef: workRef,
              panelState: "open" as const,
            },
            updatedAt: new Date().toISOString(),
          };
        }

        const kDataMode = focused?.objectRef.dataMode ?? mode;
        return {
          surface: "home",
          label: "首页 HOME",
          typedObjectRefs: focused
            ? [
                {
                  dataMode: kDataMode,
                  type: focused.objectRef.type,
                  id: focused.objectRef.id,
                  revision: focused.objectRef.revision,
                  sourceSurface: "home",
                },
              ]
            : [],
          sourceRefs: (focused?.sourceRefs ?? []).map((ref, index) => ({
            dataMode: kDataMode,
            type: "source",
            id: kDataMode === "DEMO" ? `demo:source/home-${focused?.cardId ?? "none"}-${index}` : ref,
          })),
          evidenceRefs: focused
            ? focused.evidenceRefs.map((id) => ({ dataMode: kDataMode, type: "evidence", id }))
            : [],
          intent: playingRef.current ? "auto_roaming" : "browsing",
          purpose: "discovery",
          scope: focused
            ? [kDataMode === "DEMO" ? `demo:qualification/${focused.qualification}` : focused.qualification]
            : [],
          returnAnchor: {
            surface: "home",
            path: "/",
            viewKey: perspectiveRef.current,
            cardId: focused?.cardId,
            cursor: phaseRef.current.toFixed(4),
            selectedRef: focused
              ? {
                  dataMode: kDataMode,
                  type: focused.objectRef.type,
                  id: focused.objectRef.id,
                  revision: focused.objectRef.revision,
                }
              : undefined,
            panelState: focusRef.current ? ("open" as const) : ("closed" as const),
          },
          updatedAt: new Date().toISOString(),
        };
      },
      getAllowedActions: () => [],
      getReturnAnchor: () => ({
        surface: "home",
        path: "/",
        viewKey: perspectiveRef.current,
        cardId: focusRef.current ?? undefined,
        cursor: phaseRef.current.toFixed(4),
      }),
      subscribeTaskState: (listener) => subscribeLiveTaskState(listener),
    });
    return () => unregisterWorkfaceAdapter("home");
  }, [demoCards]);

  useEffect(() => {
    notifyWorkfaceContextChange();
  }, [perspectiveKey, playing, focusedCardId, dataMode, livePublishedWorks, liveCards]);

  /** 一份卡片集合的宽度（含与下一集合之间的 gap）；用于无缝循环与轨道位置换算。 */
  const loopWidth = useCallback((): number => {
    const set = cardSetRef.current;
    if (!set) return 0;
    const width = set.scrollWidth + CARD_SET_GAP_PX;
    return width > 0 ? width : 0;
  }, []);

  // 返回锚点恢复：先按 phase 恢复轨道位置，再恢复卡片焦点（失效卡片安全降级）。
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const restore = () => {
      // Live Feed 未落定前不判定初始焦点是否失效，防止异步返回前误清公开作品焦点。
      if (dataMode !== "DEMO" && !liveFeedSettled) return;
      if (initialPhase != null && Number.isFinite(initialPhase)) {
        const width = loopWidth();
        if (width > 0) {
          track.scrollLeft = Math.min(1, Math.max(0, initialPhase)) * width;
          phaseRef.current = Math.min(1, Math.max(0, initialPhase));
          setTrackPhase(phaseRef.current);
        }
      }
      if (initialFocus) {
        const card = document.getElementById(`discovery-card-${initialFocus}`);
        if (!card) {
          // 对象在当前组/数据模式下不可用：清除失效焦点，退回仍可访问的组（不复活旧内容）。
          setFocusedCardId(null);
          return;
        }
        lastFocusCardRef.current = card;
        card.focus({ preventScroll: true });
        // inline:"nearest" 只在卡片不可见时才滚动：已按 phase 恢复的轨道位置不被居中覆盖，
        // 卡片确实不在视口内时仍保证可见（不复活旧内容、也不牺牲可访问性）。
        card.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    };
    const raf = window.requestAnimationFrame(restore);
    return () => window.cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFocus, initialPhase, perspectiveKey, dataMode, liveFeedSettled]);

  // 自动漫游：轨道位置连续推进（rAF），悬停/聚焦/拖拽/滚动时临时静止。
  // 无缝循环：卡片集合渲染两份，越过一份宽度后按集合宽度回卷，末端不跳回 0。
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      const track = trackRef.current;
      if (track && reducedRef.current === false) {
        const now = Date.now();
        const paused =
          hoverRef.current !== null || focusRef.current !== null || now < flowPauseUntilRef.current;
        if (!paused) {
          const width = loopWidth();
          const max = track.scrollWidth - track.clientWidth;
          if (max > 0 && width > 0) {
            let next = track.scrollLeft + ROAM_SPEED_PX_PER_FRAME;
            if (next >= width) next -= width;
            lastProgrammaticScrollAtRef.current = Date.now();
            track.scrollLeft = next;
          }
        }
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [playing, loopWidth]);

  const focused = cards.find((c) => c.cardId === focusedCardId) ?? null;
  // C-02：仅当该策展卡绑定了演示作品时才提供「进入观看」；其余卡片不伪造观看入口。
  const watchLink = focused ? watchHref(focused, perspectiveKey, trackPhase) : null;
  const nearby =
    focused && focused.connections.length > 0
      ? focused.connections
          .map((id) => demoCards.find((c) => c.objectRef.id === `demo:home-item/${id}`))
          .filter((c): c is HomeCardViewModel => Boolean(c))
          .slice(0, MAX_NEARBY_CUES)
      : [];

  function pauseTemporarily() {
    flowPauseUntilRef.current = Date.now() + TEMP_PAUSE_MS;
  }

  function updatePhase() {
    const track = trackRef.current;
    const width = loopWidth();
    if (!track || width <= 0) return;
    const phase = Math.min(1, Math.max(0, track.scrollLeft / width));
    if (Math.abs(phase - phaseRef.current) < 0.001) return;
    phaseRef.current = phase;
    setTrackPhase(phase);
  }

  function onTrackScroll() {
    updatePhase();
    // 程序化自动漫游触发的 scroll 不算用户操作，不暂停；用户滚动/拖拽才暂停。
    if (Date.now() - lastProgrammaticScrollAtRef.current < 100) return;
    pauseTemporarily();
  }

  function onTrackPointerDown() {
    pauseTemporarily();
  }

  function openFocus(card: HomeCardViewModel, trigger: HTMLElement | null) {
    lastFocusCardRef.current = trigger;
    pauseTemporarily();
    setFocusedCardId(card.cardId);
  }

  function closeFocus() {
    setFocusedCardId(null);
    // 焦点返回触发卡片。
    requestAnimationFrame(() => {
      lastFocusCardRef.current?.focus();
    });
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    const track = trackRef.current;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      pauseTemporarily();
      if (track) {
        const dir = event.key === "ArrowRight" ? 1 : -1;
        track.scrollBy({ left: dir * 260, behavior: reducedMotion ? "auto" : "smooth" });
      }
    } else if (event.key === " " || event.key === "Spacebar") {
      event.preventDefault();
      setPlaying((v) => !v);
    } else if (event.key === "Escape" && focusedCardId) {
      event.preventDefault();
      closeFocus();
    }
  }

  const selectPerspective = useCallback((key: string) => {
    pauseTemporarily();
    setPerspectiveKey(key);
    setFocusedCardId(null);
    if (trackRef.current) trackRef.current.scrollLeft = 0;
    phaseRef.current = 0;
    setTrackPhase(0);
  }, []);

  const isDemo = dataMode === "DEMO";
  // HOM-002 H01-FINAL-07.b：首请求未落定前不把等待呈现为确认空态（加载与 EMPTY/HOLD/ERROR 分立）。
  const trackAwaitingFeed = dataMode === "loading" || (dataMode === "LIVE" && !liveFeedSettled);
  const focusedWork =
    dataMode === "LIVE" && focusedCardId
      ? livePublishedWorks.find((c) => c.cardId === focusedCardId) ?? null
      : null;
  function openWorkFocus(card: PublishedWorkCardViewModel, trigger: HTMLElement | null) {
    lastFocusCardRef.current = trigger;
    pauseTemporarily();
    setFocusedCardId(card.cardId);
  }
  const theme = PERSPECTIVE_THEME[perspectiveKey] ?? "cross";
  const activePerspective = PERSPECTIVES.find((p) => p.key === perspectiveKey) ?? ROAM_ALL_PERSPECTIVE;
  const canLoop = cards.length > 1;

  function renderCard(card: HomeCardViewModel, index: number, clone: boolean) {
    const pattern = CARD_PATTERN[index % CARD_PATTERN.length];
    const cardId = clone ? undefined : `discovery-card-${card.cardId}`;
    return (
      <article
        key={`${clone ? "clone-" : ""}${card.cardId}`}
        id={cardId}
        data-clone={clone ? "true" : "false"}
        aria-hidden={clone ? "true" : undefined}
        tabIndex={clone ? -1 : 0}
        className={`r4-story mo-discovery__card mo-discovery__card--${card.kind} mo-discovery__card--${pattern.scale}${
          clone ? " mo-discovery__card--clone" : ""
        }`}
        style={{
          width: pattern.w,
          height: pattern.h,
          marginTop: Math.max(0, Math.round((TRACK_HEIGHT_PX - pattern.h) * pattern.y)),
        }}
        onMouseEnter={
          clone
            ? undefined
            : () => {
                setHoveredCardId(card.cardId);
                pauseTemporarily();
              }
        }
        onMouseLeave={clone ? undefined : () => setHoveredCardId(null)}
        onFocus={
          clone
            ? undefined
            : () => {
                setHoveredCardId(card.cardId);
                pauseTemporarily();
              }
        }
        onBlur={clone ? undefined : () => setHoveredCardId(null)}
        onClick={clone ? undefined : (e) => openFocus(card, e.currentTarget)}
        onKeyDown={
          clone
            ? undefined
            : (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openFocus(card, e.currentTarget);
                }
              }
        }
      >
        <div className="r4-thumb" style={{ background: CARD_ART_BG[card.kind] }}>
          <span className="r4-artchar" aria-hidden="true">{CARD_ART[card.kind]}</span>
          {!clone && hoveredCardId === card.cardId && card.connections.length > 0 && (
            <span className="r4-near">看看附近线索</span>
          )}
        </div>
        <div className="r4-paper">
          <div className="r4-type">{card.era} · {card.category}</div>
          <h3>{card.title}</h3>
          <p>{storyQuestion(card)}</p>
          <span className="mo-discovery__card-badge">{stateBadge(card)}</span>
        </div>
      </article>
    );
  }

  return (
    <>
    <section
      className="mo-discovery r4-curated"
      data-theme={theme}
      data-track-phase={trackPhase.toFixed(4)}
      aria-label="发现舞台：连续横向策展漫游"
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      {/* R4 curated-intro：策展世界身份层，常驻于舞台顶部；每组小标/主标题/说明取自 R4 groups */}
      <div className="r4-curated-intro">
        <p className="r4-micro">{activePerspective.micro}</p>
        <h1 className="r4-curated-title">{activePerspective.title}</h1>
        <p className="r4-curated-desc">{activePerspective.intro}</p>
      </div>

      {/* R4 group-identity：当前组别身份，常驻右上角；mark 为 R4 groups.mark（∞/城/物/古/文/艺/海） */}
      <div className="r4-group-identity" aria-hidden="true">
        <div className="r4-number">{activePerspective.mark}</div>
        <span>{activePerspective.meta}</span>
      </div>

      {isDemo && (
        <p className="mo-discovery__disclaimer" role="status">
          演示模式 · 数据均为模拟 · 不会写入真实业务 · {HOME_DEMO_DISCLAIMER}
        </p>
      )}

      {/* R4 viewport + track：全宽横向轨道容器始终存在；空态只替换轨道内容 */}
      <div
        className="r4-viewport"
        ref={trackRef}
        onScroll={onTrackScroll}
        onPointerDown={onTrackPointerDown}
        onMouseLeave={() => setHoveredCardId(null)}
        role="region"
        aria-label={`${activePerspective?.label ?? ""} 策展轨道`}
      >
        <div className="r4-track mo-discovery__track">
          {cards.length === 0 ? (
            <div
              className="r4-track-empty mo-discovery__empty"
              data-testid="home-track-empty"
              data-track-state={isDemo ? "demo" : trackAwaitingFeed ? "loading" : liveStatus}
            >
              <span className="mo-empty__mark" aria-hidden="true">—</span>
              <p role="status">
                {isDemo
                  ? "当前视角暂无演示内容。"
                  : trackAwaitingFeed
                    ? "正在读取真实发现内容…"
                    : liveStatus === "error"
                      ? "读取真实发现内容失败。不会用设计样例或未验证内容充数。"
                      : liveStatus === "hold"
                        ? "部分专题的资格或权利尚未证实，暂不展示候选；其余已完成读取。不会用设计样例或未验证内容充数。"
                        : liveStatus === "sparse" || liveStatus === "ready"
                          ? "部分专题已有合格内容，但当前尚无逐卡可核验的已发布修订引用；按资格门禁不填充卡片。不会用设计样例充数。"
                          : "暂无通过资格的内容：没有绑定真实来源、修订与公开展示资格的数据。不会用设计样例或未验证内容充数。"}
              </p>
              {/* HOM-002 H01-FINAL-07.a：Live 无合格内容时显式提供进入演示体验（复用 /demo 与 DemoSession，不自动切换）。 */}
              {dataMode === "LIVE" && !trackAwaitingFeed && (
                <Link
                  className="mo-discovery__demo-link"
                  href="/demo"
                  data-testid="home-demo-entry"
                >
                  进入演示体验
                </Link>
              )}
            </div>
          ) : (
            <>
              <div className="r4-cards mo-discovery__cards" ref={cardSetRef}>
                {cards.map((card, i) => renderCard(card, i, false))}
              </div>
              {canLoop && (
                <div className="r4-cards mo-discovery__cards mo-discovery__loop-clone" aria-hidden="true">
                  {cards.map((card, i) => renderCard(card, i, true))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* HOM-009：当下联系只读投影适配（逐条 L4 FindingRevision / G4 purpose=PL 未闭合前不呈现内容） */}
      {dataMode === "LIVE" && (
        <p className="mo-discovery__present-note" role="note" data-present-connections="pending-g4-pl">
          当下联系（present_connections）只完成同主题只读投影适配；逐条 L4 FindingRevision / G4-PL 资格与父投影资格未闭合前，不在 Live 卡片中呈现，也不作为历史—当下证据。
        </p>
      )}

      {/* R4 nav-rail：漫游暂停/继续与前进后退，舞台内部浮层 */}
      <div className="r4-nav-rail">
        <button
          type="button"
          className="mo-discovery__play r4-flow-toggle"
          aria-pressed={playing}
          aria-label={playing ? "暂停自动漫游" : "开始自动漫游"}
          onClick={() => setPlaying((v) => !v)}
        >
          {playing ? "暂停漫游" : "开始漫游"}
        </button>
        <button
          type="button"
          className="r4-rail-btn"
          aria-label="向左浏览"
          onClick={() => {
            pauseTemporarily();
            trackRef.current?.scrollBy({ left: -320, behavior: reducedMotion ? "auto" : "smooth" });
          }}
        >
          ←
        </button>
        <button
          type="button"
          className="r4-rail-btn"
          aria-label="向右浏览"
          onClick={() => {
            pauseTemporarily();
            trackRef.current?.scrollBy({ left: 320, behavior: reducedMotion ? "auto" : "smooth" });
          }}
        >
          →
        </button>
        <span className="mo-discovery__hint" aria-hidden="true">左右方向键浏览 · 空格暂停/继续</span>
      </div>

      {/* R4 groupdock：六视角 + 漫游全部，舞台内部底部浮层 */}
      <nav className="r4-groupdock mo-discovery__dock" role="group" aria-label="发现视角">
        {PERSPECTIVES.map((p) => (
          <button
            key={p.key}
            type="button"
            className={`mo-discovery__dock-btn${p.key === perspectiveKey ? " is-active" : ""}`}
            aria-pressed={p.key === perspectiveKey}
            onClick={() => selectPerspective(p.key)}
          >
            {p.label}
          </button>
        ))}
      </nav>

      {/* R4 near-panel：聚焦对象后的附近线索浮层，右侧按需展开 */}
      {focused && (
        <aside className="r4-near-panel mo-discovery__overlay" role="dialog" aria-modal="true" aria-label={focused.title}>
          <button type="button" className="r4-panel-close mo-discovery__overlay-close" aria-label="关闭" onClick={closeFocus}>
            ×
          </button>
          <p className="r4-micro">CONTINUE · 继续发现</p>
          <h2 className="r4-near-title mo-discovery__overlay-title">{focused.title}</h2>
          <p className="r4-near-desc mo-discovery__overlay-question">{focused.question}</p>
          <p className="r4-near-desc mo-discovery__overlay-summary">{focused.excerpt}</p>
          <p className="r4-near-meta mo-discovery__overlay-type">
            {focused.era} · {focused.region} · {focused.category}
          </p>
          <p className="r4-near-meta mo-discovery__overlay-object">对象引用：{focused.objectRef.id}</p>
          {focused.sourceRefs.length > 0 && (
            <p className="r4-near-meta mo-discovery__overlay-source">来源：{focused.sourceRefs.join("；")}</p>
          )}
          <p className="r4-near-meta mo-discovery__overlay-state">资格状态：{stateBadge(focused)}</p>

          {nearby.length > 0 && (
            <div className="r4-near-choices mo-discovery__nearby" aria-label="附近线索">
              {nearby.map((n) => (
                <button type="button" key={n.cardId} className="r4-suggest" onClick={() => openFocus(n, null)}>
                  {n.title}
                  <small>{storyQuestion(n)}</small>
                </button>
              ))}
            </div>
          )}

          <div className="r4-near-actions mo-discovery__overlay-actions">
            {focused.sourceRefs.length > 0 ? (
              <Link
                className="mo-btn mo-btn--primary mo-discovery__explore-link"
                href={exploreHref(focused, perspectiveKey, phaseRef.current)}
              >
                进入探索 ↗
              </Link>
            ) : (
              // 未绑定来源的策展主题无法形成可核验焦点：不提供入口，也不编造 demo 来源。
              <p className="r4-near-meta mo-discovery__overlay-unbound" role="note">
                该策展主题尚未绑定来源与证据：暂无探索入口，不会用演示样例冒充已核验来源。
              </p>
            )}
            {watchLink ? (
              <Link className="mo-btn mo-discovery__watch-link" href={watchLink}>
                进入观看 ↗
              </Link>
            ) : null}
          </div>
        </aside>
      )}
    </section>

    {/* HOM-010：独立公开作品分区，仅在 Live 模式渲染；与六知识专题轨道/状态严格分离，不进入 Demo。 */}
    {dataMode === "LIVE" && (
      <section
        className="mo-published-works"
        aria-label="公开作品发现"
        data-testid="home-published-works"
        data-status={publishedWorksStatus}
        onKeyDown={(e) => {
          if (e.key === "Escape" && focusedWork) {
            e.preventDefault();
            closeFocus();
          }
        }}
      >
        <div className="mo-published-works__head">
          <p className="mo-published-works__kicker">已发布作品 · 实时资格审查</p>
          <h2>公开作品</h2>
          <p>仅展示当前通过发布与观看资格审查的作品，按发布时间倒序排列；作品在观看页每次进入都会重新核验资格。</p>
        </div>

        {publishedWorksStatus === "loading" ? (
          <p className="mo-published-works__status" role="status">正在读取公开作品…</p>
        ) : publishedWorksStatus === "error" ? (
          <p className="mo-published-works__status mo-published-works__status--error" role="alert">
            读取公开作品失败，请稍后重试。不会用演示样例或未验证作品替代。
          </p>
        ) : livePublishedWorks.length === 0 ? (
          <p className="mo-published-works__status" role="status" data-testid="home-published-works-empty">
            当前暂无通过观看资格审查的公开作品；已发布但未通过当前资格或已撤回的作品不会出现在这里。
          </p>
        ) : (
          <ul className="mo-published-works__grid" data-testid="home-published-works-grid">
            {livePublishedWorks.map((card) => (
              <li key={card.cardId} className="mo-published-works__item">
                <article
                  id={`discovery-card-${card.cardId}`}
                  tabIndex={-1}
                  className={`mo-published-works__card${focusedWork?.cardId === card.cardId ? " is-focused" : ""}`}
                  data-testid="home-published-work-card"
                  data-work-id={card.workRef.work_id}
                  data-revision-id={card.workRef.revision_id}
                >
                  <p className="mo-published-works__meta">
                    修订 {card.revision_no || "—"} · {card.source_schema === "studio" ? "创作发布作品" : "公开作品"}
                  </p>
                  <h3>{card.title}</h3>
                  <p className="mo-published-works__desc">{card.description || "（该作品未提供公开简介）"}</p>
                  <p className="mo-published-works__time">
                    发布时间：<time dateTime={card.published_at}>{card.published_at}</time>
                  </p>
                  <div className="mo-published-works__actions">
                    <button
                      type="button"
                      className="mo-published-works__detail-btn"
                      aria-expanded={focusedWork?.cardId === card.cardId}
                      onClick={(e) => openWorkFocus(card, e.currentTarget)}
                    >
                      详情
                    </button>
                    <Link
                      className="mo-btn mo-btn--primary mo-published-works__watch-link"
                      data-testid="home-published-work-watch-link"
                      href={publishedWorkWatchHref(card, perspectiveKey, phaseRef.current)}
                    >
                      进入观看 ↗
                    </Link>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}

        {focusedWork && (
          <aside
            className="mo-published-works__detail"
            role="dialog"
            aria-modal="false"
            aria-label={focusedWork.title}
            data-testid="home-published-work-detail"
          >
            <button
              type="button"
              className="mo-published-works__close"
              aria-label="关闭公开作品详情"
              onClick={closeFocus}
            >
              ×
            </button>
            <p className="mo-published-works__kicker">公开作品 · WorkRef</p>
            <h3>{focusedWork.title}</h3>
            <p className="mo-published-works__desc">{focusedWork.description || "（该作品未提供公开简介）"}</p>
            <p className="mo-published-works__meta">
              work_id：{focusedWork.workRef.work_id} · revision_id：{focusedWork.workRef.revision_id}
            </p>
            <p className="mo-published-works__meta">来源链：{focusedWork.source_schema} · 修订 {focusedWork.revision_no || "—"}</p>
            <p className="mo-published-works__note">进入观看后由观看页重新核验当前发布与观看资格；若作品已撤回或失效将无法观看。</p>
            <div className="mo-published-works__actions">
              <Link
                className="mo-btn mo-btn--primary mo-published-works__watch-link"
                data-testid="home-published-work-detail-watch-link"
                href={publishedWorkWatchHref(focusedWork, perspectiveKey, phaseRef.current)}
              >
                进入观看 ↗
              </Link>
            </div>
          </aside>
        )}
      </section>
    )}
    </>
  );
}
