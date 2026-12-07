"use client";

import type { WatchWorkViewModel } from "../../lib/watch/watch-view-model";
import { WATCH_DEMO_DISCLAIMER } from "../../lib/watch/watch-demo-fixtures";
import WatchWorkCard from "./WatchWorkCard";

export interface WatchWorldTheme {
  key: string;
  label: string;
}

export default function WatchWorld({
  works,
  themes,
  activeFilter,
  onFilterChange,
  onOpenWork,
  demo,
}: {
  works: WatchWorkViewModel[];
  themes: WatchWorldTheme[];
  activeFilter: string | null;
  onFilterChange: (key: string | null) => void;
  onOpenWork: (work: WatchWorkViewModel) => void;
  demo: boolean;
}) {
  const filtered = activeFilter ? works.filter((w) => w.theme === activeFilter) : works;
  return (
    <div className="watch-world">
      <header className="watch-world__hero">
        <span className="watch-world__kicker">观看 · 策展作品世界</span>
        <h1 className="watch-world__title">沿着编辑策展，进入一部完整作品</h1>
        <p className="watch-world__intro">
          这里呈现经过策展的作品世界：主题、精选与可信来源，带你沉浸观看一部已发布的作品。
        </p>
      </header>

      {themes.length > 0 && (
        <div className="watch-world__filters" aria-label="主题筛选">
          <button
            type="button"
            className={`watch-world__filter${activeFilter === null ? " is-active" : ""}`}
            onClick={() => onFilterChange(null)}
          >
            全部
          </button>
          {themes.map((t) => (
            <button
              key={t.key}
              type="button"
              className={`watch-world__filter${activeFilter === t.key ? " is-active" : ""}`}
              onClick={() => onFilterChange(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <section className="watch-world__empty" role="status">
          <strong>暂无已发布作品</strong>
          <p>当有作品在创作 Studio 里完成、并通过运营审核发布后，这里会呈现它的主题与精选。目前没有可观看的作品。</p>
        </section>
      ) : (
        <section className="watch-world__grid" aria-label="作品列表">
          {filtered.map((w) => (
            <WatchWorkCard key={`${w.workId}@${w.revision}`} work={w} onOpen={onOpenWork} />
          ))}
        </section>
      )}

      <footer className="watch-world__foot">
        <span>{demo ? WATCH_DEMO_DISCLAIMER : "观看消费的是已发布作品；未绑定原件的作品以文字描述呈现。"}</span>
      </footer>
    </div>
  );
}
