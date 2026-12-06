"use client";

import type { PersonalDemoSnapshot, PersonalJourneyRecord } from "../../lib/personal/demo-personal-fixtures";
import { personalDemoRepository } from "../../lib/personal/demo-personal-repository";
import { JOURNEY_STATUS_LABELS } from "../../lib/personal/personal-view-model";

// STC-04 P-03 我的旅程（Demo）：多旅程、主干/分支节点、Checkpoint、未解决问题、状态生命周期。
export default function JourneyPanel({ snapshot }: { snapshot: PersonalDemoSnapshot }) {
  return (
    <div className="personal__journey">
      {snapshot.journeys.length === 0 ? (
        <p className="personal__empty-note">还没有旅程记录。</p>
      ) : (
        <ul className="personal__journey-list">
          {snapshot.journeys.map((j) => (
            <JourneyCard key={j.id} journey={j} />
          ))}
        </ul>
      )}
    </div>
  );
}

function JourneyCard({ journey }: { journey: PersonalJourneyRecord }) {
  return (
    <li className="personal__journey-card">
      <div className="personal__journey-head">
        <strong className="personal__journey-title">{journey.title}</strong>
        <span className={`personal__journey-status personal__journey-status--${journey.status.toLowerCase()}`}>
          {JOURNEY_STATUS_LABELS[journey.status] ?? journey.status}
        </span>
      </div>
      <p className="personal__journey-summary">{journey.summary}</p>

      <ol className="personal__journey-nodes">
        {journey.nodes.map((node) => (
          <li key={node.id} className="personal__journey-node">
            <span className="personal__journey-node-label">{node.label}</span>
            <span className="personal__journey-node-note">{node.note}</span>
            {node.unresolved && <span className="personal__journey-node-unresolved">未解决问题</span>}
          </li>
        ))}
      </ol>

      <div className="personal__journey-actions">
        {journey.status === "IN_PROGRESS" && (
          <button
            type="button"
            className="personal__action"
            onClick={() => personalDemoRepository.setJourneyStatus(journey.id, "PAUSED")}
          >
            暂停
          </button>
        )}
        {journey.status === "PAUSED" && (
          <button
            type="button"
            className="personal__action personal__action--confirm"
            onClick={() => personalDemoRepository.setJourneyStatus(journey.id, "IN_PROGRESS")}
          >
            恢复
          </button>
        )}
        {(journey.status === "IN_PROGRESS" || journey.status === "PAUSED") && (
          <button
            type="button"
            className="personal__action"
            onClick={() => personalDemoRepository.setJourneyStatus(journey.id, "ARCHIVED")}
          >
            归档
          </button>
        )}
        {journey.status === "ARCHIVED" && (
          <button
            type="button"
            className="personal__action"
            onClick={() => personalDemoRepository.setJourneyStatus(journey.id, "IN_PROGRESS")}
          >
            重开
          </button>
        )}
      </div>
    </li>
  );
}
