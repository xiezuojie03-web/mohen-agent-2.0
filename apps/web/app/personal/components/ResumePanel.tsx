"use client";

import { useState } from "react";
import type { PersonalDemoSnapshot, PersonalResumeTarget } from "../../lib/personal/demo-personal-fixtures";
import { RESUME_TARGET_LABELS } from "../../lib/personal/personal-view-model";

const TARGETS: Array<PersonalResumeTarget | "ALL"> = ["ALL", "EXP", "WATCH", "STUDIO", "JOURNEY"];

// STC-04 P-03 继续体验（Demo）：按源工作面筛选；每项含源 TypedRef、精确 Revision、Checkpoint、下一步、返回锚点。
export default function ResumePanel({ snapshot }: { snapshot: PersonalDemoSnapshot }) {
  const [filter, setFilter] = useState<PersonalResumeTarget | "ALL">("ALL");
  const items = snapshot.resumes.filter((r) => filter === "ALL" || r.target === filter);

  return (
    <div className="personal__resume">
      <div className="personal__filter" role="group" aria-label="继续体验筛选">
        {TARGETS.map((t) => (
          <button
            key={t}
            type="button"
            className={`personal__filter-btn${filter === t ? " is-active" : ""}`}
            aria-pressed={filter === t}
            onClick={() => setFilter(t)}
          >
            {t === "ALL" ? "全部" : RESUME_TARGET_LABELS[t]}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <p className="personal__empty-note">该来源下没有可恢复的体验。</p>
      ) : (
        <ul className="personal__resume-list">
          {items.map((r) => (
            <li key={r.id} className="personal__resume-item">
              <div className="personal__resume-head">
                <strong className="personal__resume-title">{r.focus}</strong>
                <span className="personal__resume-target">{RESUME_TARGET_LABELS[r.target]}</span>
              </div>
              <dl className="personal__resume-meta">
                <div className="personal__resume-row">
                  <dt>源对象</dt>
                  <dd>{r.sourceRef.type} · {r.sourceRef.id}</dd>
                </div>
                <div className="personal__resume-row">
                  <dt>精确修订</dt>
                  <dd>{r.revision}</dd>
                </div>
                <div className="personal__resume-row">
                  <dt>Checkpoint</dt>
                  <dd>{r.checkpoint}</dd>
                </div>
                <div className="personal__resume-row">
                  <dt>下一步</dt>
                  <dd>{r.nextStep}</dd>
                </div>
                <div className="personal__resume-row">
                  <dt>返回锚点</dt>
                  <dd>{r.returnAnchor}</dd>
                </div>
              </dl>
              <button type="button" className="personal__action personal__action--confirm" disabled>
                恢复（Demo 模拟 · 目标端重验后恢复）
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
