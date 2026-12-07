"use client";

import { useCallback, useEffect, useState } from "react";
import { subscribeDemoSession } from "../lib/mohen/demo/demo-session";
import {
  createInitialWatchDemoSnapshot,
  WATCH_DEMO_DISCLAIMER,
  WATCH_DEMO_THEMES,
  WATCH_DEMO_WORKS,
} from "../lib/watch/watch-demo-fixtures";
import { readWatchDemoState, watchDemoRepository } from "../lib/watch/watch-demo-repository";
import { toDemoWorkViewModel } from "../lib/watch/watch-view-model";
import WatchWorld from "./components/WatchWorld";

export default function WatchDemoGallery() {
  const [, force] = useState(0);
  const refresh = useCallback(() => force((n) => n + 1), []);
  useEffect(() => subscribeDemoSession(refresh), [refresh]);

  const state = readWatchDemoState() ?? createInitialWatchDemoSnapshot();
  const openWork = WATCH_DEMO_WORKS.find(
    (w) => w.workId === state.openWorkId && w.revision === state.openRevision,
  ) ?? null;
  const chapterIndex = Math.min(Math.max(0, state.chapter), (openWork?.chapters.length ?? 1) - 1);
  const chapter = openWork?.chapters[chapterIndex] ?? null;

  if (!openWork || !chapter) {
    const works = WATCH_DEMO_WORKS.map(toDemoWorkViewModel);
    const themes = WATCH_DEMO_THEMES.map((t) => ({ key: t.key, label: t.label }));
    return (
      <main className="watch">
        <WatchWorld
          works={works}
          themes={themes}
          activeFilter={state.filter}
          onFilterChange={(key) => watchDemoRepository.setFilter(key)}
          onOpenWork={(work) => watchDemoRepository.openWork(work.workId, work.revision)}
          demo
        />
      </main>
    );
  }

  const chapters = openWork.chapters;

  return (
    <main className="watch">
      <div className="watch__body watch__body--player">
        <div className="watch__main">
          <div className="watch__entry-context">
            <span>演示模式 · {WATCH_DEMO_DISCLAIMER}</span>
          </div>
          <div className="watch__stage">
            <div className="watch__stage-meta">
              <span className="watch__status">演示样例 · {openWork.revisionLabel}</span>
              <span className="watch__stage-count">
                {String(chapterIndex + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}
              </span>
            </div>

            <div className="watch__stage-visual">
              <div className="watch__stage-frame">
                <span className="watch__stage-frame-label">画面</span>
                <p>{chapter.visual}</p>
              </div>
              <div className="watch__stage-narration">
                <h2>{chapter.title}</h2>
                <p>{chapter.narration}</p>
              </div>
            </div>

            <p className="watch__reading-notice">图文阅读 · 演示内容无真实原件扫描页</p>

            <div className="watch__controls">
              <button
                type="button"
                className="watch__ctrl"
                onClick={() => watchDemoRepository.setChapter(chapterIndex - 1)}
                disabled={chapterIndex === 0}
                aria-label="上一章"
              >
                ⏮ 上一章
              </button>
              <button
                type="button"
                className="watch__ctrl watch__ctrl--play"
                onClick={() => watchDemoRepository.closeWork()}
                aria-label="返回作品世界"
              >
                返回作品世界
              </button>
              <button
                type="button"
                className="watch__ctrl"
                onClick={() => watchDemoRepository.setChapter(chapterIndex + 1)}
                disabled={chapterIndex >= chapters.length - 1}
                aria-label="下一章"
              >
                下一章 ⏭
              </button>
            </div>

            <div className="watch__timeline" aria-label="章节位置">
              <div className="watch__timeline-progress" style={{ width: `${((chapterIndex + 1) / chapters.length) * 100}%` }} />
              {chapters.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  className={`watch__chapter${i === chapterIndex ? " is-active" : ""}`}
                  onClick={() => watchDemoRepository.setChapter(i)}
                >
                  <span className="watch__chapter-no">{String(i + 1).padStart(2, "0")}</span>
                  <span className="watch__chapter-title">{c.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <aside className="watch__side">
          <div className="watch__info">
            <strong>{openWork.title}</strong>
            {openWork.author}
          </div>
          <div className="watch__info">
            <strong>本章出处（演示）</strong>
            {chapter.provenance.length ? (
              <ul>{chapter.provenance.map((ref) => <li key={ref}>{ref}</li>)}</ul>
            ) : (
              <p>本章未提供可读出处。</p>
            )}
          </div>
          <div className="watch__personal" aria-label="个人收藏与继续">
            <button type="button" className="watch__ctrl" disabled aria-describedby="watch-personal-gap">收藏</button>
            <button type="button" className="watch__ctrl" disabled aria-describedby="watch-personal-gap">札记</button>
            <button type="button" className="watch__ctrl" disabled aria-describedby="watch-personal-gap">继续体验</button>
          </div>
          <p id="watch-personal-gap" className="watch__info">
            收藏、札记与继续体验尚未接入（C-05 DEFER：个人数据服务由 STC-04 负责）。观看与停留不会自动形成兴趣或收藏。
          </p>
          <div className="watch__info">
            <strong>观看说明</strong>
            演示进度只在本 Session 内恢复；真实观看进度（W-02/API-081）尚未接入，继续观看为演示模拟，不写入真实数据。
          </div>
        </aside>
      </div>
    </main>
  );
}
