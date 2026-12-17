"use client";

import { useState, type ReactNode } from "react";

// R4 expWorld 沉浸式单舞台（B3 §11.4.2 / PDW-06 R4 #expWorld）：
// - stage：全幅视觉舞台铺满导航与页脚之间，不套白卡片；
// - tools：右上按需工具（探索路径 / 依据与原件 / 返回来处），不常驻文字栏；
// - caption：左下说明卡（等价 R4 exp-world-caption 的 kicker/h2/p），承载当前焦点与诚实说明；
// - drawers：叙述与证据仍为按需浮层，默认关闭；
// - 墨痕由全局 MohenHost 浮动圆圈承载，不在此重复实现。
export default function ExplorePresentation({
  focusKicker,
  focusTitle,
  originState,
  originActions,
  pathControls,
  narrative,
  stage,
  caption,
  evidence,
  evidenceOpen,
  onToggleEvidence,
}: {
  focusKicker: string;
  focusTitle: string;
  originState: string;
  originActions?: ReactNode;
  pathControls: ReactNode;
  narrative: ReactNode;
  stage: ReactNode;
  caption?: ReactNode;
  evidence: ReactNode;
  evidenceOpen: boolean;
  onToggleEvidence: (open: boolean) => void;
}) {
  const [narrativeOpen, setNarrativeOpen] = useState(false);
  return (
    <div
      className="explore r4-exp"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          if (evidenceOpen) {
            event.preventDefault();
            onToggleEvidence(false);
          } else if (narrativeOpen) {
            setNarrativeOpen(false);
          }
        }
      }}
    >
      <section className="r4-exp-stage" aria-label="持续探索视觉舞台">
        <div className="r4-exp-art" aria-hidden="true" />

        <div className="r4-exp-dynamic-stage" aria-live="polite">{stage}</div>

        <div className="r4-exp-tools">
          <button
            type="button"
            className="r4-exp-icon-btn"
            aria-controls="explore-narrative"
            aria-expanded={narrativeOpen}
            aria-label={narrativeOpen ? "收起探索路径" : "探索路径"}
            title="探索路径"
            onClick={() => setNarrativeOpen((v) => !v)}
          >
            <span aria-hidden="true">≡</span>
            <span className="r4-exp-icon-btn__label">探索路径</span>
          </button>
          <button
            type="button"
            className="r4-exp-icon-btn r4-exp-evidence-trigger"
            aria-controls="explore-evidence"
            aria-expanded={evidenceOpen}
            aria-label="依据与原件"
            title="依据与原件"
            onClick={() => onToggleEvidence(!evidenceOpen)}
          >
            <span aria-hidden="true">↗</span>
            <span className="r4-exp-icon-btn__label">依据与原件</span>
          </button>
          {originActions}
        </div>

        <aside className="r4-exp-caption" aria-label="当前探索说明">
          <div className="r4-exp-stage-heading">
            <small>{focusKicker}</small>
            <h1>{focusTitle}</h1>
          </div>
          {caption}
          <div className="r4-exp-caption-meta">
            <span className="r4-exp-state" role="status">{originState}</span>
          </div>
          <div className="r4-exp-path-controls">{pathControls}</div>
        </aside>

        {narrativeOpen && (
          <aside id="explore-narrative" className="r4-exp-narrative" aria-label="探索路径明细">
            <div className="r4-exp-narrative-head">
              <strong>探索路径</strong>
              <button type="button" onClick={() => setNarrativeOpen(false)} aria-label="收起路径明细">
                收起
              </button>
            </div>
            {narrative}
          </aside>
        )}

        {evidenceOpen && (
          <aside
            id="explore-evidence"
            aria-label="辅助证据"
            className="r4-exp-evidence-drawer explore__drawer"
            role="dialog"
            aria-modal="false"
          >
            <div className="r4-exp-evidence-head">
              <span>依据与原件</span>
              <button type="button" onClick={() => onToggleEvidence(false)} aria-label="关闭证据">
                返回舞台
              </button>
            </div>
            {evidence}
          </aside>
        )}
      </section>
    </div>
  );
}
