"use client";

import { useState, type ReactNode } from "react";

// 单一探索主舞台（B3 V1.7 §11.4.2）：不再使用固定三栏/四 Tab。
// - 主舞台（stage）居中，承载 Focus 头、动态表面、候选与路径导航；
// - 探索路径（narrative）为可折叠左栏，默认收起；
// - 证据抽屉（evidence）由工作台按聚焦对象控制，默认关闭（绑定当前 Focus）。
export default function ExplorePresentation({
  narrative,
  stage,
  evidence,
  evidenceOpen,
  onToggleEvidence,
}: {
  narrative: ReactNode;
  stage: ReactNode;
  evidence: ReactNode;
  evidenceOpen: boolean;
  onToggleEvidence: (open: boolean) => void;
}) {
  const [narrativeOpen, setNarrativeOpen] = useState(false);
  return (
    <div
      className="explore"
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
      <div className="explore__presentation-controls" aria-label="探索布局">
        <button
          aria-controls="explore-narrative"
          aria-expanded={narrativeOpen}
          onClick={() => setNarrativeOpen((v) => !v)}
        >
          {narrativeOpen ? "收起路径" : "探索路径"}
        </button>
        <button
          aria-controls="explore-evidence"
          aria-expanded={evidenceOpen}
          onClick={() => onToggleEvidence(!evidenceOpen)}
        >
          查看依据
        </button>
      </div>
      <div className="explore__body">
        {narrativeOpen && (
          <aside
            id="explore-narrative"
            aria-label="墨痕叙事与探索路径"
            className="explore__col explore__side explore__narrative"
          >
            {narrative}
          </aside>
        )}
        <section aria-label="视觉舞台" className="explore__col explore__main">
          {stage}
        </section>
      </div>
      {evidenceOpen && (
        <aside
          id="explore-evidence"
          aria-label="辅助证据"
          className="explore__drawer"
          role="dialog"
          aria-modal="false"
        >
          <div className="explore__drawer-head">
            <span>证据</span>
            <button type="button" onClick={() => onToggleEvidence(false)} aria-label="关闭证据">
              返回舞台
            </button>
          </div>
          {evidence}
        </aside>
      )}
    </div>
  );
}
