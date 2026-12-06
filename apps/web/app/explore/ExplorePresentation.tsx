"use client";

import { useState, type ReactNode } from "react";

// R4 expWorkspace 骨架（B3 §11.4.2）：单一探索主舞台 + 按需辅助组件 + 全局MoHen宿主。
// - topline：探索现场身份、起点状态、返回来处；
// - stage-head：当前 Focus 头与依据入口（随 Focus 变化，不得固定通用标题）；
// - stage-content：动态 Surface（由工作台按当前焦点装配，空态也停在舞台内）；
// - stage-foot：轻量路径导航（上一步/前一步/回到起点/分支切换），不占据主舞台；
// - evidence-drawer：按需右侧抽屉，默认关闭，Focus 变化时同步；
// - 墨痕由全局 MohenHost 浮动圆圈承载，不在此重复实现。
export default function ExplorePresentation({
  focusKicker,
  focusTitle,
  originState,
  originActions,
  pathControls,
  narrative,
  stage,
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
      <header className="r4-exp-topline">
        <div className="r4-exp-identity">
          <span className="r4-exp-mark" aria-hidden="true">探</span>
          <div>
            <strong>探索现场</strong>
            <small>MOHEN · DYNAMIC EXPLORATION</small>
          </div>
        </div>
        <div className="r4-exp-top-actions">
          {originActions}
          <button
            type="button"
            className="r4-exp-tool-btn"
            aria-controls="explore-narrative"
            aria-expanded={narrativeOpen}
            onClick={() => setNarrativeOpen((v) => !v)}
          >
            {narrativeOpen ? "收起路径" : "探索路径"}
          </button>
          <span className="r4-exp-state" role="status">{originState}</span>
        </div>
      </header>

      <div className="r4-exp-workarea">
        <section className="r4-exp-stage" aria-label="持续探索视觉舞台">
          <header className="r4-exp-stage-head">
            <div className="r4-exp-stage-heading">
              <small>{focusKicker}</small>
              <h1>{focusTitle}</h1>
            </div>
            <div className="r4-exp-stage-tools">
              <button
                type="button"
                className="r4-exp-tool-btn r4-exp-evidence-trigger"
                aria-controls="explore-evidence"
                aria-expanded={evidenceOpen}
                onClick={() => onToggleEvidence(!evidenceOpen)}
              >
                依据与原件 ↗
              </button>
            </div>
          </header>

          <div className="r4-exp-stage-content">
            <div className="r4-exp-dynamic-stage" aria-live="polite">{stage}</div>
          </div>

          <footer className="r4-exp-stage-foot">
            <div className="r4-exp-path-controls">{pathControls}</div>
            <span className="r4-exp-stage-foot-note">观察与布局不增加路径节点</span>
          </footer>
        </section>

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
      </div>
    </div>
  );
}
