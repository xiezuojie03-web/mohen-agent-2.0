"use client";

// STC-04 P-01 探索概览（Demo）：按 R4 双栏六项汇总 Demo 子树（B3 §11.7.1 第3条），
// 只读 DemoSession，不伪造真实兴趣/进度/收藏；候选标注「推测 · 待确认」，确认后才进入正式脉络。
import type { PersonalDemoSnapshot } from "../../lib/personal/demo-personal-fixtures";
import { PERSONAL_INTEREST_SOURCE_LABELS } from "../../lib/personal/demo-personal-fixtures";
import { personalDemoRepository } from "../../lib/personal/demo-personal-repository";
import {
  JOURNEY_STATUS_LABELS,
  RESUME_TARGET_LABELS,
  visibleInterests,
} from "../../lib/personal/personal-view-model";
import type { PersonalRegionKey } from "../../../lib/personal-space";

export default function OverviewPanel({
  snapshot,
  onGoZone,
}: {
  snapshot: PersonalDemoSnapshot;
  onGoZone: (zone: PersonalRegionKey) => void;
}) {
  const confirmed = visibleInterests(snapshot).filter((i) => i.status === "CONFIRMED");
  const candidates = snapshot.interests.filter((i) => i.status === "CANDIDATE");
  const activeJourneys = snapshot.journeys.filter((j) => j.status === "IN_PROGRESS" || j.status === "PAUSED");
  const thread = confirmed[0] ?? null;

  return (
    <div className="personal__overview">
      <p className="personal__overview-note">
        演示模式：以下内容来自本次演示会话的模拟夹具，不写真实业务；兴趣必须由你确认，点击与停留不会被当作兴趣。
      </p>

      <div className="personal__overview-grid">
        <div className="personal__overview-col">
          <article className="personal__thread-card">
            <span className="personal__thread-eyebrow">YOUR CURRENT THREAD</span>
            <p className="personal__thread-quote">
              {thread ? `你正在从「${thread.label}」继续行走。` : "还没有确认的主线；你在探索里的主动表达会成为主线起点。"}
            </p>
            <p className="personal__thread-subline">
              {thread
                ? `${thread.summary} · 关联对象 ${thread.objectRefs.length} · 证据 ${thread.evidenceRefs.length}`
                : "只有你确认的兴趣才会进入主线；候选仅标注「推测 · 待确认」。"}
            </p>
          </article>

          <section className="personal__panel-card" aria-labelledby="personal-demo-continue">
            <div className="personal__panel-head">
              <div>
                <h2 className="personal__panel-title" id="personal-demo-continue">
                  值得继续
                </h2>
                <p className="personal__panel-sub">从上一次有效的 Checkpoint 接着走</p>
              </div>
              <button type="button" className="personal__link-btn" onClick={() => onGoZone("continue")}>
                全部查看 →
              </button>
            </div>
            {snapshot.resumes.length === 0 ? (
              <p className="personal__empty-note">还没有可恢复的 Checkpoint。</p>
            ) : (
              <ul className="personal__stack">
                {snapshot.resumes.slice(0, 2).map((resume) => (
                  <li key={resume.id} className="personal__stack-row">
                    <span className="personal__tag">{RESUME_TARGET_LABELS[resume.target] ?? resume.target}</span>
                    <span className="personal__stack-body">
                      <strong>{resume.checkpoint}</strong>
                      <small>
                        {resume.focus} · 下一步：{resume.nextStep}
                      </small>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="personal__panel-card" aria-labelledby="personal-demo-interest">
            <div className="personal__panel-head">
              <div>
                <h2 className="personal__panel-title" id="personal-demo-interest">
                  兴趣脉络 · 最近的连接
                </h2>
                <p className="personal__panel-sub">从一个主题，看见相邻的问题</p>
              </div>
              <button type="button" className="personal__link-btn" onClick={() => onGoZone("interest")}>
                展开脉络 →
              </button>
            </div>
            {confirmed.length === 0 ? (
              <p className="personal__empty-note">还没有确认的兴趣；只有你确认的兴趣才会进入脉络。</p>
            ) : (
              <ul className="personal__stack">
                {confirmed.map((interest) => (
                  <li key={interest.id} className="personal__stack-row">
                    <span className="personal__stack-body">
                      <strong>{interest.label}</strong>
                      <small>
                        来源：{PERSONAL_INTEREST_SOURCE_LABELS[interest.source]} · 关联对象{" "}
                        {interest.objectRefs.length} · 证据 {interest.evidenceRefs.length}
                      </small>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="personal__overview-col">
          <section className="personal__panel-card" aria-labelledby="personal-demo-candidates">
            <div className="personal__panel-head">
              <div>
                <h2 className="personal__panel-title" id="personal-demo-candidates">
                  可能的新联系
                </h2>
                <p className="personal__panel-sub">墨痕提出的候选，等你决定</p>
              </div>
              <span className="personal__tag personal__tag--warm">{candidates.length} 项待确认</span>
            </div>
            {candidates.length === 0 ? (
              <p className="personal__empty-note">当前没有待确认的候选。</p>
            ) : (
              <ul className="personal__candidate-list">
                {candidates.map((candidate) => (
                  <li key={candidate.id} className="personal__candidate">
                    <div className="personal__candidate-body">
                      <strong className="personal__candidate-name">{candidate.label}</strong>
                      <span className="personal__candidate-summary">{candidate.summary}</span>
                      <span className="personal__candidate-source">
                        {PERSONAL_INTEREST_SOURCE_LABELS[candidate.source]} · 推测 · 待确认
                      </span>
                    </div>
                    <div className="personal__candidate-actions">
                      <button
                        type="button"
                        className="personal__action personal__action--confirm"
                        onClick={() => personalDemoRepository.confirmInterest(candidate.id)}
                      >
                        确认加入
                      </button>
                      <button type="button" className="personal__action" onClick={() => onGoZone("interest")}>
                        查看依据
                      </button>
                      <button
                        type="button"
                        className="personal__action"
                        onClick={() => personalDemoRepository.rejectInterest(candidate.id)}
                      >
                        忽略
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="personal__panel-card" aria-labelledby="personal-demo-journey">
            <div className="personal__panel-head">
              <div>
                <h2 className="personal__panel-title" id="personal-demo-journey">
                  我的旅程
                </h2>
                <p className="personal__panel-sub">正在展开的个人探索</p>
              </div>
              <button type="button" className="personal__link-btn" onClick={() => onGoZone("journey")}>
                全部旅程 →
              </button>
            </div>
            {activeJourneys.length === 0 ? (
              <p className="personal__empty-note">还没有正在进行中的旅程。</p>
            ) : (
              <ul className="personal__stack">
                {activeJourneys.map((journey) => (
                  <li key={journey.id} className="personal__stack-row">
                    <span className="personal__tag">{JOURNEY_STATUS_LABELS[journey.status] ?? journey.status}</span>
                    <span className="personal__stack-body">
                      <strong>{journey.title}</strong>
                      <small>
                        {journey.summary} · 节点 {journey.nodes.length}
                        {journey.nodes.some((n) => n.unresolved) ? " · 含未解决问题" : ""}
                      </small>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="personal__panel-card" aria-labelledby="personal-demo-notes">
            <div className="personal__panel-head">
              <div>
                <h2 className="personal__panel-title" id="personal-demo-notes">
                  最近留下的札记
                </h2>
                <p className="personal__panel-sub">你明确写下的个人内容，默认私有</p>
              </div>
              <span className="personal__panel-count">{snapshot.notes.length}</span>
            </div>
            {snapshot.notes.length === 0 ? (
              <p className="personal__empty-note">还没有札记。</p>
            ) : (
              <ul className="personal__note-list">
                {snapshot.notes.slice(0, 5).map((note) => (
                  <li key={note.id} className="personal__note">
                    <span className="personal__note-body">{note.body}</span>
                    <span className="personal__recent-meta">演示札记 · 仅本页</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
