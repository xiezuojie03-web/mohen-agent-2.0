"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { subscribeDemoSession } from "../lib/mohen/demo/demo-session";
import { personalDemoRepository } from "../lib/personal/demo-personal-repository";
import type { TypedRefV1 } from "../lib/mohen/types";
import type { WatchEntry } from "../../lib/watch-entry";
import { WATCH_ENTRY_FROM_LABELS } from "../../lib/watch-entry";
import {
  readDemoCatalogue,
  resolveDemoEntry,
} from "../lib/watch/watch-demo-catalogue";
import {
  WATCH_DEMO_DISCLAIMER,
  WATCH_DEMO_THEMES,
} from "../lib/watch/watch-demo-fixtures";
import { linkForWatchWork } from "../lib/watch/watch-demo-links";
import { readWatchDemoState, watchDemoRepository } from "../lib/watch/watch-demo-repository";
import { toDemoWorkViewModel } from "../lib/watch/watch-view-model";
import WatchWorld from "./components/WatchWorld";
import type { WatchResumeModel } from "./components/WatchResumeCard";

/**
 * WATCH Demo 工作面（W-01 + C-02/C-03/C-04 + C-05 Demo 端）。
 * - 目录只消费 Demo 发布投影（readDemoCatalogue），不调用 /api/**、不读 Supabase/Storage；
 * - 交入的 work/revision 在目标端按精确发布条目重验，失败关闭并显示明确状态；
 * - 收藏/札记/继续体验只调用 STC-04 个人 Demo Repository，写统一 DemoSessionV1.personalState。
 */
export default function WatchDemoGallery({ entry }: { entry?: WatchEntry }) {
  const [, force] = useState(0);
  const [personalFeedback, setPersonalFeedback] = useState<string | null>(null);
  const [entryFailure, setEntryFailure] = useState<string | null>(null);
  const refresh = useCallback(() => force((n) => n + 1), []);
  useEffect(() => subscribeDemoSession(refresh), [refresh]);

  const state = readWatchDemoState();
  const catalogue = readDemoCatalogue();
  const openWork = state?.openWorkId
    ? catalogue.find((item) => item.work.workId === state.openWorkId && item.work.revision === state.openRevision)?.work ?? null
    : null;

  // 目标端重验交入引用（C-02/C-03/C-04）：只在首次挂载时解析一次，不自动跟随新修订。
  useEffect(() => {
    if (!entry || (!entry.workId && !entry.returnAnchor)) return;
    if (entry.workId) {
      const resolved = resolveDemoEntry(entry.workId, entry.revisionId, entry.chapter);
      if (resolved.status === "OK") {
        watchDemoRepository.openWork(resolved.work.workId, resolved.work.revision);
        if (resolved.chapter > 0) watchDemoRepository.setChapter(resolved.chapter);
        if (entry.returnAnchor) watchDemoRepository.setReturnAnchor(entry.returnAnchor);
        setEntryFailure(null);
      } else if (resolved.status !== "NO_ENTRY") {
        setEntryFailure(resolved.reason);
      }
    } else if (entry.returnAnchor) {
      watchDemoRepository.setReturnAnchor(entry.returnAnchor);
    }
    // 仅按入口参数解析一次：后续用户操作不重复触发目标端校验。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chapterIndex = openWork
    ? Math.min(Math.max(0, state?.chapter ?? 0), Math.max(0, openWork.chapters.length - 1))
    : 0;
  const chapter = openWork?.chapters[chapterIndex] ?? null;

  const currentWorkRef: TypedRefV1 | null = openWork
    ? {
        dataMode: "DEMO",
        type: "work_revision",
        id: `demo:work-revision/${openWork.workId.replace(/^demo:work\//, "")}`,
        revision: openWork.revision,
        sourceSurface: "watch",
      }
    : null;

  const onSave = useCallback(() => {
    if (!openWork || !chapter || !currentWorkRef) return;
    personalDemoRepository.addSave({
      id: `demo:save/${openWork.workId}-${chapterIndex}`,
      label: `${openWork.title}（${openWork.revisionLabel}）`,
      objectRef: currentWorkRef,
      revision: openWork.revision,
      savedAt: new Date().toISOString(),
    });
    setPersonalFeedback("已加入演示收藏（仅本 Session，不写真实数据）");
  }, [openWork, chapter, chapterIndex, currentWorkRef]);

  const onNote = useCallback(() => {
    if (!openWork || !chapter || !currentWorkRef) return;
    personalDemoRepository.addNote({
      id: `demo:note/${openWork.workId}-${chapterIndex}`,
      body: `关于「${chapter.title}」的一条演示札记：${chapter.narration.slice(0, 32)}…`,
      objectRef: currentWorkRef,
      revision: openWork.revision,
      createdAt: new Date().toISOString(),
    });
    setPersonalFeedback("已写入演示札记（仅本 Session，不写真实数据）");
  }, [openWork, chapter, chapterIndex, currentWorkRef]);

  const onResume = useCallback(() => {
    if (!openWork || !chapter || !currentWorkRef) return;
    personalDemoRepository.addResume({
      id: `demo:resume/${openWork.workId}-${chapterIndex}`,
      target: "WATCH",
      sourceRef: currentWorkRef,
      revision: openWork.revision,
      checkpoint: chapter.title,
      focus: chapter.title,
      nextStep: "继续观看下一章",
      returnAnchor: "/watch",
      updatedAt: new Date().toISOString(),
    });
    setPersonalFeedback("已加入演示继续体验（仅本 Session，不写真实数据）");
  }, [openWork, chapter, chapterIndex, currentWorkRef]);

  const resumeModel = useMemo<WatchResumeModel | null>(() => {
    if (!state?.lastOpenedWorkId) return null;
    const work = catalogue.find(
      (item) =>
        item.work.workId === state.lastOpenedWorkId && item.work.revision === state.lastOpenedRevision,
    )?.work;
    if (!work) return null;
    const index = Math.min(Math.max(0, state.lastOpenedChapter ?? 0), Math.max(0, work.chapters.length - 1));
    const chapterTitle = work.chapters[index]?.title ?? "章节内容未提供";
    return {
      workId: work.workId,
      revision: work.revision,
      title: work.title,
      chapterLabel: `停在 ${work.revisionLabel} · ${chapterTitle}`,
      demo: true,
    };
  }, [catalogue, state?.lastOpenedWorkId, state?.lastOpenedRevision, state?.lastOpenedChapter]);

  if (!openWork || !chapter) {
    const works = catalogue.map((item) => toDemoWorkViewModel(item.work));
    const themes = WATCH_DEMO_THEMES.map((t) => ({ key: t.key, label: t.label }));
    return (
      <main className="watch">
        <WatchWorld
          works={works}
          themes={themes}
          activeFilter={state?.filter ?? null}
          onFilterChange={(key) => watchDemoRepository.setFilter(key)}
          onOpenWork={(work) => watchDemoRepository.openWork(work.workId, work.revision)}
          resume={resumeModel}
          onResume={(resume) => watchDemoRepository.openWork(resume.workId, resume.revision)}
          entryNotice={
            entryFailure ? (
              <div className="watch__entry-failed" role="alert">
                <strong>指定作品当前不可消费</strong>
                <p>{entryFailure}</p>
                <div className="watch__entry-failed-actions">
                  {state?.returnAnchor ? (
                    <Link className="watch__ctrl" href={state.returnAnchor}>
                      返回来源页面
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    className="watch__ctrl"
                    onClick={() => setEntryFailure(null)}
                  >
                    浏览当前合格作品
                  </button>
                </div>
              </div>
            ) : null
          }
          demo
        />
      </main>
    );
  }

  const chapters = openWork.chapters;
  const workLink = linkForWatchWork(openWork.workId);
  const returnAnchor = state?.returnAnchor ?? null;
  const exploreHref =
    workLink && workLink.expObjectRef
      ? `/explore?from=watch&object=${encodeURIComponent(workLink.expObjectRef)}&relation=${encodeURIComponent(
          workLink.workId,
        )}&chapter=${chapterIndex}&return=${encodeURIComponent(
          `/watch?work=${encodeURIComponent(openWork.workId)}&revision=${encodeURIComponent(openWork.revision)}&chapter=${chapterIndex}`,
        )}`
      : null;

  return (
    <main className="watch">
      <div className="watch__body watch__body--player">
        <div className="watch__main">
          <div className="watch__reader-head">
            <button type="button" className="watch__ctrl" onClick={() => watchDemoRepository.closeWork()}>
              ← 返回作品世界
            </button>
            {returnAnchor ? (
              <Link className="watch__ctrl" href={returnAnchor}>
                返回来处 ↗
              </Link>
            ) : (
              <span className="watch__info watch__reader-return-gap">本次进入没有来源锚点</span>
            )}
            <span className="watch__reader-mark">WATCH / 沉浸体验</span>
            <span className="watch__info">演示作品 · 非生产发布</span>
          </div>
          {entryFailure ? (
            <div className="watch__entry-failed" role="alert">
              <strong>指定作品当前不可消费</strong>
              <p>{entryFailure}</p>
            </div>
          ) : null}
          <div className="watch__entry-context">
            <span>演示模式 · {WATCH_DEMO_DISCLAIMER}</span>
            {entry?.from ? <span>{WATCH_ENTRY_FROM_LABELS[entry.from]}</span> : null}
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
              <span className="watch__chapter-position">
                第 {String(chapterIndex + 1).padStart(2, "0")} 章 · {chapter.title}
              </span>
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
                  aria-current={i === chapterIndex ? "true" : undefined}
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
          <div className="watch__info">
            <strong>相关探索</strong>
            {exploreHref ? (
              <>
                <Link className="watch__ctrl" href={exploreHref}>
                  沿当前线索进入探索 →
                </Link>
                <p className="watch__info">{workLink?.relationNote}</p>
              </>
            ) : (
              <p>本作品暂无可追溯的探索关系边，不提供推荐入口。</p>
            )}
          </div>
          <div className="watch__personal" aria-label="个人收藏与继续">
            <button type="button" className="watch__ctrl" onClick={onSave} aria-describedby="watch-personal-gap">收藏</button>
            <button type="button" className="watch__ctrl" onClick={onNote} aria-describedby="watch-personal-gap">札记</button>
            <button type="button" className="watch__ctrl" onClick={onResume} aria-describedby="watch-personal-gap">继续体验</button>
            <Link className="watch__ctrl" href="/personal">去个人空间查看 →</Link>
          </div>
          <p id="watch-personal-gap" className="watch__info">
            收藏、札记与继续体验在演示模式下接入 STC-04 个人 Demo 服务（写入统一 DemoSession，可到「个人空间」查看）。
            演示个人动作不写真实个人数据；观看与停留不会自动形成兴趣或收藏。
          </p>
          {personalFeedback ? <p className="watch__info" role="status">{personalFeedback}</p> : null}
          <div className="watch__info">
            <strong>观看说明</strong>
            演示进度只在本 Session 内恢复；真实观看进度（W-02/API-081）尚未接入，继续观看为演示模拟，不写入真实数据。
          </div>
        </aside>
      </div>
    </main>
  );
}
