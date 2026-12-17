"use client";

import type { WatchWorkViewModel } from "../../lib/watch/watch-view-model";
import { WATCH_DEMO_DISCLAIMER } from "../../lib/watch/watch-demo-fixtures";
import WatchResumeCard, { type WatchResumeModel } from "./WatchResumeCard";
import WatchWorkCard from "./WatchWorkCard";

export interface WatchWorldTheme {
  key: string;
  label: string;
}

/**
 * R4 策展作品世界（B3 §11.8.2 A）：
 * 策展导语 → 接续上一次体验（仅当前会话有明确记录时）→ 编辑精选分组 → 主题筛选 → 作品卡 → 世界页脚。
 * 只消费 ViewModel，不直接请求数据库；空目录保留舞台结构并显示真实空态。
 */
export default function WatchWorld({
  works,
  themes,
  activeFilter,
  onFilterChange,
  onOpenWork,
  onResume,
  resume,
  demo,
  entryNotice,
}: {
  works: WatchWorkViewModel[];
  themes: WatchWorldTheme[];
  activeFilter: string | null;
  onFilterChange: (key: string | null) => void;
  onOpenWork: (work: WatchWorkViewModel) => void;
  onResume?: (resume: WatchResumeModel) => void;
  resume?: WatchResumeModel | null;
  demo: boolean;
  /** 来源交接结果（C-02/C-03/C-04 被拒绝或已接受时的诚实说明）。 */
  entryNotice?: React.ReactNode;
}) {
  const filtered = activeFilter ? works.filter((w) => w.theme === activeFilter) : works;
  return (
    <div className="watch-world">
      <header className="watch-world__hero">
        <span className="watch-world__kicker">MOHEN / WATCH · PUBLISHED WORKS</span>
        <h1 className="watch-world__title">在作品中，继续发现</h1>
        <p className="watch-world__intro">
          从一件作品进入一段历史人文体验。先看作品，再决定是否继续追问。
        </p>
      </header>

      {entryNotice}

      {resume && onResume && <WatchResumeCard resume={resume} onResume={onResume} />}

      <div className="watch-world__editorial">
        <div>
          <span className="watch-world__kicker">EDITOR&apos;S SELECTION</span>
          <h2 className="watch-world__editorial-title">从地方空间，看见日常生活</h2>
        </div>
        <p className="watch-world__editorial-note">
          按表达主题组织作品，不暗示作品之间存在未经核验的历史因果关系。
        </p>
      </div>

      {themes.length > 0 && (
        <div className="watch-world__filters" role="group" aria-label="作品展示视角">
          <button
            type="button"
            className={`watch-world__filter${activeFilter === null ? " is-active" : ""}`}
            aria-pressed={activeFilter === null}
            onClick={() => onFilterChange(null)}
          >
            全部作品
          </button>
          {themes.map((t) => (
            <button
              key={t.key}
              type="button"
              className={`watch-world__filter${activeFilter === t.key ? " is-active" : ""}`}
              aria-pressed={activeFilter === t.key}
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
          <p>
            {activeFilter
              ? "当前主题下没有已发布作品；切换主题或回到全部作品继续查看。"
              : "当有作品在创作 Studio 里完成、并通过 Admin 治理审核发布后，这里会呈现它的主题与精选。目前没有可观看的作品。"}
          </p>
        </section>
      ) : (
        <section className="watch-world__grid" aria-label="作品列表">
          {filtered.map((w) => (
            <WatchWorkCard key={`${w.workId}@${w.revision}`} work={w} onOpen={onOpenWork} />
          ))}
        </section>
      )}

      <footer className="watch-world__foot">
        <span>
          {demo
            ? `作品只有在正式审核、发布且当前资格与权利有效时才可进入真实 WATCH 消费。${WATCH_DEMO_DISCLAIMER}`
            : "作品只有在正式审核、发布且当前资格与权利有效时，才可进入真实 WATCH 消费。"}
        </span>
        <span className="watch-world__pipeline">
          作品路径：Studio 创作 → Admin 独立审核 → 正式发布 → WATCH 逐次重验（资格、权利、精确修订）。
        </span>
      </footer>
    </div>
  );
}
