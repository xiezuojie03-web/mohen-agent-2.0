"use client";

// STC-04 P-01 探索概览（Demo）：只汇总 Demo 子树，不伪造真实兴趣/进度/收藏。
import type { PersonalDemoSnapshot } from "../../lib/personal/demo-personal-fixtures";
import { deriveOverview } from "../../lib/personal/personal-view-model";

export default function OverviewPanel({ snapshot }: { snapshot: PersonalDemoSnapshot }) {
  const m = deriveOverview(snapshot);

  return (
    <div className="personal__overview">
      <div className="personal__demo-summary" aria-label="个人空间概览">
        <SummaryCard label="已确认兴趣" value={m.confirmedInterestCount} />
        <SummaryCard label="待确认候选" value={m.pendingCandidateCount} hint="推测·待确认" />
        <SummaryCard label="继续体验" value={m.resumeCount} />
        <SummaryCard label="进行中旅程" value={m.inProgressJourneyCount} />
        <SummaryCard label="收藏" value={m.saveCount} />
        <SummaryCard label="札记" value={m.noteCount} />
        <SummaryCard label="有效授权" value={m.activeGrantCount} />
      </div>

      {m.pendingCandidateCount > 0 && (
        <p className="personal__overview-note">
          有 {m.pendingCandidateCount} 条兴趣候选待你确认：候选仅标注为「推测 · 待确认」，只有你确认后才进入正式兴趣脉络。
        </p>
      )}

      {snapshot.notes.length > 0 && (
        <section className="personal__recent" aria-labelledby="personal-recent-notes">
          <h2 className="personal__panel-title" id="personal-recent-notes">
            最近札记
          </h2>
          <ul className="personal__recent-list">
            {snapshot.notes.slice(0, 3).map((n) => (
              <li key={n.id} className="personal__recent-item">
                <span className="personal__recent-body">{n.body}</span>
                <span className="personal__recent-meta">演示札记 · 仅本页</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {snapshot.resumes.length > 0 && (
        <section className="personal__recent" aria-labelledby="personal-recent-resume">
          <h2 className="personal__panel-title" id="personal-recent-resume">
            值得继续的 Checkpoint
          </h2>
          <ul className="personal__recent-list">
            {snapshot.resumes.slice(0, 3).map((r) => (
              <li key={r.id} className="personal__recent-item">
                <span className="personal__recent-body">
                  {r.focus} · {r.checkpoint}
                </span>
                <span className="personal__recent-meta">{r.nextStep}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function SummaryCard({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div className="personal__summary-card">
      <span className="personal__summary-value">{value}</span>
      <span className="personal__summary-label">{label}</span>
      {hint && <span className="personal__summary-hint">{hint}</span>}
    </div>
  );
}
