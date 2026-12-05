"use client";

import { useEffect, useRef, useState } from "react";
import {
  HOME_PERSPECTIVES,
  ROAM_ALL_PERSPECTIVE,
  type HomePerspective,
  type PerspectiveFeedState,
} from "../../lib/home-perspectives";
import {
  notifyWorkfaceContextChange,
  registerWorkfaceAdapterIfAbsent,
  unregisterWorkfaceAdapter,
} from "../lib/mohen/adapter-contract";

const ROAM_INTERVAL_MS = 6000;

// H-01/H-02：HOME 发现舞台。连续横向策展漫游、多尺度卡片、六视角 + 漫游全部。
// 自动漫游可暂停/继续（用户暂停后不自动恢复）；键盘可操作；减少动态偏好下默认不自动漫游。
// 卡片只引用通过 G5(visual_stage) 资格的真实内容；无资格时诚实空态，不展示设计样例。
export default function HomeDiscoveryStage({
  feeds,
  initialPerspective,
  initialFocus,
}: {
  feeds: Record<string, PerspectiveFeedState>;
  initialPerspective?: string | null;
  initialFocus?: string | null;
}) {
  const perspectives: HomePerspective[] = [ROAM_ALL_PERSPECTIVE, ...HOME_PERSPECTIVES];
  const validInitial =
    initialPerspective && perspectives.some((p) => p.key === initialPerspective)
      ? initialPerspective
      : ROAM_ALL_PERSPECTIVE.key;
  const [selectedKey, setSelectedKey] = useState<string>(validInitial);
  const [playing, setPlaying] = useState<boolean>(false);
  const playingRef = useRef(playing);
  playingRef.current = playing;
  const selectedRef = useRef(selectedKey);
  selectedRef.current = selectedKey;

  // C-06 适配器V2：HOME 只向唯一墨痕宿主提供最小情境与返回锚点；
  // 真实事件接线（P1-02/E-04）授权前 getAllowedActions 为诚实空列表。
  useEffect(() => {
    registerWorkfaceAdapterIfAbsent({
      id: "home",
      label: "首页 HOME",
      getContext: () => ({
        surface: "home",
        label: "首页 HOME",
        typedObjectRefs: [],
        intent: playingRef.current ? "auto_roaming" : "browsing",
        purpose: "discovery",
        scope: [],
        returnAnchor: { surface: "home", path: "/", viewKey: selectedRef.current },
        updatedAt: new Date().toISOString(),
      }),
      getAllowedActions: () => [],
      getReturnAnchor: () => ({ surface: "home", path: "/", viewKey: selectedRef.current }),
      subscribeTaskState: () => () => {},
    });
    return () => unregisterWorkfaceAdapter("home");
  }, []);

  // 情境变化（视角切换/漫游状态）通知宿主重读 getContext；不产生事件或回执。
  useEffect(() => {
    notifyWorkfaceContextChange();
  }, [selectedKey, playing]);

  useEffect(() => {
    // 减少动态偏好：默认不自动漫游。
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
    }
  }, []);

  // H-02：返回锚点恢复。失效锚点（视角/卡片不存在）安全降级，不强行恢复旧卡片。
  useEffect(() => {
    if (!initialFocus) return;
    const card = document.getElementById(`discovery-card-${initialFocus}`);
    if (!card) return;
    card.focus({ preventScroll: false });
    card.scrollIntoView({ block: "nearest" });
    // 仅在挂载时恢复一次焦点
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFocus]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      if (!playingRef.current) return;
      const current = perspectives.findIndex((p) => p.key === selectedRef.current);
      const next = perspectives[(current + 1) % perspectives.length];
      setSelectedKey(next.key);
    }, ROAM_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [playing, perspectives]);

  const selected = perspectives.find((p) => p.key === selectedKey) ?? ROAM_ALL_PERSPECTIVE;
  const feed = feeds[selected.key];

  function onKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const current = perspectives.findIndex((p) => p.key === selectedKey);
      const next = perspectives[(current + direction + perspectives.length) % perspectives.length];
      setSelectedKey(next.key);
    } else if (event.key === " " || event.key === "Spacebar") {
      event.preventDefault();
      setPlaying((value) => !value);
    }
  }

  return (
    <section
      className="mo-discovery"
      aria-label="发现舞台：六个发现视角与漫游全部"
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <div className="mo-discovery__head">
        <h2 className="mo-section__title">发现舞台</h2>
        <div className="mo-discovery__controls">
          <button
            type="button"
            className="mo-discovery__play"
            aria-pressed={playing}
            aria-label={playing ? "暂停自动漫游" : "开始自动漫游"}
            onClick={() => setPlaying((value) => !value)}
          >
            {playing ? "暂停漫游" : "开始漫游"}
          </button>
          <span className="mo-discovery__hint">
            键盘：左右方向键切换视角，空格暂停/继续
          </span>
        </div>
      </div>

      <div className="mo-discovery__tabs" role="tablist" aria-label="发现视角">
        {perspectives.map((p) => (
          <button
            key={p.key}
            type="button"
            role="tab"
            aria-selected={p.key === selectedKey}
            className={`mo-discovery__tab${p.key === selectedKey ? " is-active" : ""}`}
            onClick={() => setSelectedKey(p.key)}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="mo-discovery__stage" role="tabpanel" aria-label={selected.label}>
        <p className="mo-discovery__desc">{selected.description}</p>
        {!feed || feed.kind === "EMPTY_NO_QUALIFIED_CONTENT" ? (
          <div className="mo-discovery__empty" role="status">
            <span className="mo-empty__mark">—</span>
            <p>
              {selected.label}暂无通过资格的内容：没有绑定真实来源、修订与公开展示资格的数据。
              不会用设计样例或未验证内容充数。
            </p>
          </div>
        ) : (
          <div className="mo-discovery__cards">
            {feed.cards.map((card, i) => (
              <a
                key={card.cardId}
                id={`discovery-card-${card.cardId}`}
                className={`mo-discovery__card mo-discovery__card--${card.kind}${i % 5 === 0 ? " is-large" : ""}`}
                href={
                  card.topicRef
                    ? `/explore?topic=${encodeURIComponent(card.topicRef)}&from=home&return=${encodeURIComponent(selected.key)}`
                    : `/explore?from=home&return=${encodeURIComponent(selected.key)}`
                }
              >
                <span className="mo-discovery__card-kind">
                  {card.kind === "story" ? "故事" : card.kind === "visual" ? "影像" : "对象"}
                </span>
                <span className="mo-discovery__card-title">{card.title}</span>
                <span className="mo-discovery__card-excerpt">{card.excerpt}</span>
                <span className="mo-discovery__card-source">{card.sourceRef}</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
