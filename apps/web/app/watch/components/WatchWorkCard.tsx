"use client";

import type { WatchWorkViewModel } from "../../lib/watch/watch-view-model";

/**
 * R4 作品卡（B3 §11.8.2 A4）：封面身份 + 内容类型/资格 + 标题 + 导读 + 进入作品。
 * 只接受 ViewModel；卡片上的资格标签是展示信息，不是访问授权。
 */
export default function WatchWorkCard({
  work,
  onOpen,
}: {
  work: WatchWorkViewModel;
  onOpen: (work: WatchWorkViewModel) => void;
}) {
  return (
    <button type="button" className="watch-world-card" onClick={() => onOpen(work)}>
      <span className="watch-world-card__cover" aria-hidden="true">
        <span className="watch-world-card__cover-theme">{work.themeLabel}</span>
        <strong className="watch-world-card__cover-title">{work.title}</strong>
        <span className="watch-world-card__cover-mark">{work.demo ? "演示" : "已发布"}</span>
      </span>
      <span className="watch-world-card__copy">
        <span className="watch-world-card__meta">
          <span className="watch-world-card__type">{work.contentTypeLabel}</span>
          {work.demo && <span className="watch-world-card__demo">演示样例</span>}
        </span>
        <span className="watch-world-card__title">{work.title}</span>
        <span className="watch-world-card__subtitle">{work.subtitle}</span>
        <span className="watch-world-card__summary">{work.summary}</span>
        <span className="watch-world-card__meta">
          <span>{work.revisionLabel}</span>
          {work.chapterCount > 0 && <span>· {work.chapterCount} 章</span>}
          <span className="watch-world-card__status">{work.qualificationLabel}</span>
        </span>
        <span className="watch-world-card__open">进入作品 →</span>
      </span>
    </button>
  );
}
