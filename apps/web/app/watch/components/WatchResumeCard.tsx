"use client";

/**
 * R4「接续上一次体验」（B3 §11.8.2 B）：
 * 只展示当前 DemoSession 内用户明确打开过的作品与章节；Live 观看进度（W-02/API-081）未解除前不出现本卡，
 * 也不读取 Personal Space 的 Resume（两个不同业务域）。
 */
export interface WatchResumeModel {
  workId: string;
  revision: string;
  title: string;
  chapterLabel: string;
  demo: boolean;
}

export default function WatchResumeCard({
  resume,
  onResume,
}: {
  resume: WatchResumeModel;
  onResume: (resume: WatchResumeModel) => void;
}) {
  return (
    <section className="watch-world__resume" aria-label="接续上一次体验">
      <div className="watch-world__resume-copy">
        <small>{resume.demo ? "接续上一次体验 · 演示记录（仅本 Session）" : "接续上一次体验"}</small>
        <h2>{resume.title}</h2>
        <p>{resume.chapterLabel}</p>
      </div>
      <button type="button" className="watch-world__resume-btn" onClick={() => onResume(resume)}>
        继续体验 <span aria-hidden="true">→</span>
      </button>
    </section>
  );
}
