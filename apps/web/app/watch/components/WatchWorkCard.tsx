"use client";

import type { WatchWorkViewModel } from "../../lib/watch/watch-view-model";

export default function WatchWorkCard({
  work,
  onOpen,
}: {
  work: WatchWorkViewModel;
  onOpen: (work: WatchWorkViewModel) => void;
}) {
  return (
    <button type="button" className="watch-world-card" onClick={() => onOpen(work)}>
      <span className="watch-world-card__top">
        <span className="watch-world-card__type">{work.contentTypeLabel}</span>
        {work.demo && <span className="watch-world-card__demo">演示样例</span>}
      </span>
      <span className="watch-world-card__title">{work.title}</span>
      <span className="watch-world-card__subtitle">{work.subtitle}</span>
      <span className="watch-world-card__summary">{work.summary}</span>
      <span className="watch-world-card__meta">
        <span>{work.revisionLabel}</span>
        {work.chapterCount > 0 && <span>· {work.chapterCount} 章</span>}
      </span>
    </button>
  );
}
