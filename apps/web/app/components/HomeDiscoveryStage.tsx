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
  type HomeCardViewModel,
} from "../../lib/home-card";
import { HOME_DEMO_DISCLAIMER } from "../../lib/home-demo-fixtures";
import { isDemoMode } from "../lib/mohen/demo/demo-session";
import { readHomeDiscoveryFeedAction } from "../actions/home-feed";
import {
  notifyWorkfaceContextChange,
  registerWorkfaceAdapterIfAbsent,
  unregisterWorkfaceAdapter,
} from "../lib/mohen/adapter-contract";

// 自动漫游每帧推进的像素（约 0.9px/帧 @60fps ≈ 54px/s），轨道位置连续推进，非定时切换视角。
const ROAM_SPEED_PX_PER_FRAME = 0.9;
// 用户交互后的临时暂停时长（悬停/聚焦/滚动/拖拽期间静止，离开后按原播放态恢复）。
const TEMP_PAUSE_MS = 700;
// 附近线索最多 4 条（§11.3.3）。
const MAX_NEARBY_CUES = 4;
// 轨道高度（用于多尺度卡片的纵向错落偏移）。
const TRACK_HEIGHT_PX = 380;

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

function storyQuestion(card: HomeCardViewModel): string {
  return card.question || card.excerpt || "如果从这里开始，还会遇见什么？";
}

function stateBadge(card: HomeCardViewModel): string {
  if (card.qualification === "S1") return "可回看馆藏出处";
  if (card.qualification === "S2") return "研究夹具 · 未认证";
  return "一段值得追问的故事";
}

export default function HomeDiscoveryStage({
  initialPerspective,
  initialFocus,
}: {
  initialPerspective?: string | null;
  initialFocus?: string | null;
}) {
  const [dataMode, setDataMode] = useState<"DEMO" | "LIVE" | "loading">("loading");
  const [liveStatus, setLiveStatus] = useState<"empty" | "error">("empty");
  const [demoCards] = useState<HomeCardViewModel[]>(() => buildDemoHomeCards());
  const [liveCards, setLiveCards] = useState<HomeCardViewModel[]>([]);

  const validInitial =
    initialPerspective && PERSPECTIVES.some((p) => p.key === initialPerspective)
      ? initialPerspective
      : ROAM_ALL_PERSPECTIVE.key;
  const [perspectiveKey, setPerspectiveKey] = useState<string>(validInitial);
  // 默认自动流动（§11.3.3：V1.8.3 默认流动）；减少动态偏好启用时不自动流动。
  const [playing, setPlaying] = useState<boolean>(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? false
      : true,
  );
  const [focusedCardId, setFocusedCardId] = useState<string | null>(null);
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  const trackRef = useRef<HTMLDivElement | null>(null);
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
  const flowPauseUntilRef = useRef(0);
  const lastProgrammaticScrollAtRef = useRef(0);
  const lastFocusCardRef = useRef<HTMLElement | null>(null);

  // 数据模式判定 + Live 读取（仅 Live 模式调用服务端 G5 读模型）。
  useEffect(() => {
    let cancelled = false;
    if (isDemoMode()) {
      setDataMode("DEMO");
      return () => {
        cancelled = true;
      };
    }
    setDataMode("LIVE");
    readHomeDiscoveryFeedAction()
      .then((feed) => {
        if (cancelled) return;
        // 当前 G5 无合格逐卡 typed ref，Live 卡片恒为空（诚实空态，不伪造）。
        setLiveStatus(feed.status === "ERROR" ? "error" : "empty");
        setLiveCards([]);
      })
      .catch(() => {
        if (!cancelled) setLiveStatus("error");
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

  // reduced-motion 启用时禁止自动流动。
  useEffect(() => {
    if (reducedMotion) setPlaying(false);
  }, [reducedMotion]);

  // C-06 适配器：HOME 只向唯一墨痕宿主提供最小情境与返回锚点。
  useEffect(() => {
    registerWorkfaceAdapterIfAbsent({
      id: "home",
      label: "首页 HOME",
      getContext: () => ({
        surface: "home",
        label: "首页 HOME",
        typedObjectRefs: focusedCardId
          ? demoCards.filter((c) => c.cardId === focusedCardId).map((c) => c.objectRef)
          : [],
        intent: playingRef.current ? "auto_roaming" : "browsing",
        purpose: "discovery",
        scope: [],
        returnAnchor: {
          surface: "home",
          path: "/",
          viewKey: perspectiveRef.current,
          cardId: focusedCardId ?? undefined,
        },
        updatedAt: new Date().toISOString(),
      }),
      getAllowedActions: () => [],
      getReturnAnchor: () => ({
        surface: "home",
        path: "/",
        viewKey: perspectiveRef.current,
        cardId: focusedCardId ?? undefined,
      }),
      subscribeTaskState: () => () => {},
    });
    return () => unregisterWorkfaceAdapter("home");
  }, [demoCards, focusedCardId]);

  useEffect(() => {
    notifyWorkfaceContextChange();
  }, [perspectiveKey, playing, focusedCardId]);

  // 初始焦点恢复（返回锚点）；失效卡片安全降级。
  useEffect(() => {
    if (!initialFocus) return;
    const card = document.getElementById(`discovery-card-${initialFocus}`);
    if (!card) return;
    lastFocusCardRef.current = card;
    card.focus({ preventScroll: false });
    card.scrollIntoView({ block: "nearest", inline: "center" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFocus]);

  // 自动漫游：轨道位置连续推进（rAF），悬停/聚焦/拖拽/滚动时临时静止。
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
          const max = track.scrollWidth - track.clientWidth;
          if (max > 0) {
            let next = track.scrollLeft + ROAM_SPEED_PX_PER_FRAME;
            if (next >= max) next = 0; // 无缝循环
            lastProgrammaticScrollAtRef.current = Date.now();
            track.scrollLeft = next;
          }
        }
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [playing]);

  const cards = dataMode === "DEMO" ? demoCardsForPerspective(demoCards, perspectiveKey) : liveCards;
  const focused = cards.find((c) => c.cardId === focusedCardId) ?? null;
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

  function onTrackScroll() {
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
  }, []);

  const isDemo = dataMode === "DEMO";

  return (
    <section className="mo-discovery" aria-label="发现舞台：连续横向策展漫游" tabIndex={0} onKeyDown={onKeyDown}>
      <div className="mo-discovery__head">
        <div>
          <p className="mo-discovery__eyebrow">墨痕 · 发现舞台</p>
          <h2 className="mo-section__title">让历史文化，流动起来。</h2>
        </div>
        <div className="mo-discovery__controls">
          <button
            type="button"
            className="mo-discovery__play"
            aria-pressed={playing}
            aria-label={playing ? "暂停自动漫游" : "开始自动漫游"}
            onClick={() => setPlaying((v) => !v)}
          >
            {playing ? "暂停漫游" : "开始漫游"}
          </button>
          <span className="mo-discovery__hint">键盘：左右方向键浏览，空格暂停/继续</span>
        </div>
      </div>

      <div className="mo-discovery__dock" role="group" aria-label="发现视角">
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
      </div>

      {isDemo && (
        <p className="mo-discovery__disclaimer" role="status">
          演示模式 · 数据均为模拟 · 不会写入真实业务 · {HOME_DEMO_DISCLAIMER}
        </p>
      )}

      {!isDemo && liveStatus === "error" ? (
        <div className="mo-discovery__empty" role="status">
          <span className="mo-empty__mark">—</span>
          <p>读取真实发现内容失败。不会用设计样例或未验证内容充数。</p>
        </div>
      ) : cards.length === 0 ? (
        <div className="mo-discovery__empty" role="status">
          <span className="mo-empty__mark">—</span>
          <p>
            {isDemo
              ? "当前视角暂无演示内容。"
              : "暂无通过资格的内容：没有绑定真实来源、修订与公开展示资格的数据。不会用设计样例或未验证内容充数。"}
          </p>
        </div>
      ) : (
        <div
          className="mo-discovery__track"
          ref={trackRef}
          onScroll={onTrackScroll}
          onPointerDown={onTrackPointerDown}
          onMouseLeave={() => setHoveredCardId(null)}
          role="region"
          aria-label={`${PERSPECTIVES.find((p) => p.key === perspectiveKey)?.label ?? ""} 策展轨道`}
        >
          <div className="mo-discovery__cards">
            {cards.map((card, i) => {
              const pattern = CARD_PATTERN[i % CARD_PATTERN.length];
              return (
                <article
                  key={card.cardId}
                  id={`discovery-card-${card.cardId}`}
                  className={`mo-discovery__card mo-discovery__card--${card.kind} mo-discovery__card--${pattern.scale}`}
                  style={{
                    width: pattern.w,
                    height: pattern.h,
                    marginTop: Math.max(0, Math.round((TRACK_HEIGHT_PX - pattern.h) * pattern.y)),
                  }}
                  tabIndex={0}
                  onMouseEnter={() => {
                    setHoveredCardId(card.cardId);
                    pauseTemporarily();
                  }}
                  onMouseLeave={() => setHoveredCardId(null)}
                  onFocus={() => {
                    setHoveredCardId(card.cardId);
                    pauseTemporarily();
                  }}
                  onBlur={() => setHoveredCardId(null)}
                  onClick={() => openFocus(card, null)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openFocus(card, e.currentTarget);
                    }
                  }}
                >
                  <div className="mo-discovery__card-type">
                    {card.era} · {card.category}
                  </div>
                  <h3 className="mo-discovery__card-title">{card.title}</h3>
                  <p className="mo-discovery__card-excerpt">{storyQuestion(card)}</p>
                  <span className="mo-discovery__card-badge">{stateBadge(card)}</span>
                  {hoveredCardId === card.cardId && card.connections.length > 0 && (
                    <span className="mo-discovery__near-hint">看看附近线索</span>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {focused && (
        <div className="mo-discovery__overlay" role="dialog" aria-modal="true" aria-label={focused.title}>
          <div className="mo-discovery__overlay-backdrop" onClick={closeFocus} />
          <div className="mo-discovery__overlay-panel">
            <button type="button" className="mo-discovery__overlay-close" aria-label="关闭" onClick={closeFocus}>
              ×
            </button>
            <p className="mo-discovery__overlay-type">
              {focused.era} · {focused.region} · {focused.category}
            </p>
            <h3 className="mo-discovery__overlay-title">{focused.title}</h3>
            <p className="mo-discovery__overlay-question">{focused.question}</p>
            <p className="mo-discovery__overlay-summary">{focused.excerpt}</p>
            {focused.sourceRefs.length > 0 && (
              <p className="mo-discovery__overlay-source">来源：{focused.sourceRefs.join("；")}</p>
            )}
            <p className="mo-discovery__overlay-state">资格状态：{stateBadge(focused)}</p>

            {nearby.length > 0 && (
              <div className="mo-discovery__nearby" aria-label="附近线索">
                <p className="mo-discovery__nearby-title">继续看看（策展线索）</p>
                <ul className="mo-discovery__nearby-list">
                  {nearby.map((n) => (
                    <li key={n.cardId}>
                      <button type="button" onClick={() => openFocus(n, null)}>
                        {n.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mo-discovery__overlay-actions">
              <Link
                className="mo-btn mo-btn--primary"
                href={`/explore?from=home&return=${encodeURIComponent(perspectiveKey)}&card=${encodeURIComponent(focused.cardId)}&question=${encodeURIComponent(focused.question)}`}
              >
                进入探索 ↗
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
