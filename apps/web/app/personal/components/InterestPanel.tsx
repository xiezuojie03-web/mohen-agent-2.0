"use client";

import { useState } from "react";
import type { PersonalDemoSnapshot } from "../../lib/personal/demo-personal-fixtures";
import { PERSONAL_INTEREST_SOURCE_LABELS } from "../../lib/personal/demo-personal-fixtures";
import { personalDemoRepository } from "../../lib/personal/demo-personal-repository";
import { visibleInterests, type InterestViewKind } from "../../lib/personal/personal-view-model";

// STC-04 P-01/P-03 兴趣脉络（Demo）：聚焦关系地图/时间演变双视图 + 候选确认生命周期。
export default function InterestPanel({ snapshot }: { snapshot: PersonalDemoSnapshot }) {
  const [view, setView] = useState<InterestViewKind>("RELATION");
  const confirmed = visibleInterests(snapshot).filter((i) => i.status === "CONFIRMED");
  const candidates = snapshot.interests.filter((i) => i.status === "CANDIDATE");

  return (
    <div className="personal__interest">
      <div className="personal__view-toggle" role="group" aria-label="兴趣视图切换">
        <button
          type="button"
          className={`personal__view-toggle-btn${view === "RELATION" ? " is-active" : ""}`}
          aria-pressed={view === "RELATION"}
          onClick={() => setView("RELATION")}
        >
          关系地图
        </button>
        <button
          type="button"
          className={`personal__view-toggle-btn${view === "TIMELINE" ? " is-active" : ""}`}
          aria-pressed={view === "TIMELINE"}
          onClick={() => setView("TIMELINE")}
        >
          时间演变
        </button>
      </div>

      {confirmed.length === 0 ? (
        <p className="personal__empty-note">还没有确认的兴趣；只有你确认的兴趣才会进入脉络。</p>
      ) : view === "RELATION" ? (
        <ul className="personal__interest-relation" aria-label="已确认兴趣关系">
          {confirmed.map((i) => (
            <li key={i.id} className="personal__interest-node">
              <strong className="personal__interest-node-name">{i.label}</strong>
              <span className="personal__interest-node-summary">{i.summary}</span>
              <span className="personal__interest-source">
                来源：{PERSONAL_INTEREST_SOURCE_LABELS[i.source]}
              </span>
              <span className="personal__interest-refs">
                关联对象 {i.objectRefs.length} · 证据 {i.evidenceRefs.length}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="personal__interest-timeline" aria-label="已确认兴趣时间线">
          {confirmed.map((i) => (
            <li key={i.id} className="personal__interest-timeline-item">
              <span className="personal__interest-timeline-time">
                {new Date(i.updatedAt).toLocaleString("zh-CN")}
              </span>
              <span className="personal__interest-timeline-name">{i.label}</span>
            </li>
          ))}
        </ul>
      )}

      {candidates.length > 0 && (
        <section className="personal__candidates" aria-labelledby="personal-candidates">
          <h2 className="personal__panel-title" id="personal-candidates">
            待确认候选
          </h2>
          <p className="personal__panel-desc">候选来自 Agent 建议，标注「推测 · 待确认」，只有确认才正式化。</p>
          <ul className="personal__candidate-list">
            {candidates.map((c) => (
              <li key={c.id} className="personal__candidate">
                <div className="personal__candidate-body">
                  <strong className="personal__candidate-name">{c.label}</strong>
                  <span className="personal__candidate-summary">{c.summary}</span>
                  <span className="personal__candidate-source">
                    来源：{PERSONAL_INTEREST_SOURCE_LABELS[c.source]} · 推测 · 待确认
                  </span>
                </div>
                <div className="personal__candidate-actions">
                  <button
                    type="button"
                    className="personal__action personal__action--confirm"
                    onClick={() => personalDemoRepository.confirmInterest(c.id)}
                  >
                    确认
                  </button>
                  <button
                    type="button"
                    className="personal__action"
                    onClick={() => personalDemoRepository.rejectInterest(c.id)}
                  >
                    拒绝
                  </button>
                  <button
                    type="button"
                    className="personal__action"
                    onClick={() => personalDemoRepository.hideInterest(c.id)}
                  >
                    隐藏
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
