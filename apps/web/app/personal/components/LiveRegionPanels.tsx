"use client";

import { useState } from "react";
import { derivePersonalRegionState } from "../../../lib/personal-space";

// STC-04 P-03：Live 模式的兴趣脉络 / 继续体验 / 我的旅程。
// B3 §11.7.1 第4—6条规定了这三屏的 R4 结构（双视图、来源区分、候选生命周期、
// Resume 的 TypedRef/Revision/Checkpoint 与目标端重验、Journey 的多旅程与状态生命周期），
// 但兴趣/继续/旅程服务仍未接入（H-14/H-15）：这里只交付结构与诚实 HOLD，
// 不列出任何推断项，也不以空态冒充「已接通但没有数据」。

const INTEREST_VIEWS = [
  { key: "RELATION", label: "关系地图" },
  { key: "TIMELINE", label: "时间演变" },
] as const;

type InterestView = (typeof INTEREST_VIEWS)[number]["key"];

const INTEREST_VIEW_NOTES: Record<InterestView, string> = {
  RELATION: "关系地图视图：已确认兴趣之间的关系、关联对象与证据。当前没有任何已确认兴趣，因此不绘制节点。",
  TIMELINE: "时间演变视图：已确认兴趣随时间的形成与调整。当前没有任何已确认兴趣，因此不绘制时间线。",
};

const INTEREST_SOURCES = [
  { key: "EXPRESSION", label: "主动表达", note: "你明确说出的关注，可以直接成为正式兴趣。" },
  { key: "ORGANIZE", label: "主动整理", note: "你主动收藏、归类或写下札记时形成的关注。" },
  { key: "EVIDENCE", label: "合格行为证据", note: "只有在满足证据标准时才作为依据；点击、停留与观看不单独立项。" },
  { key: "CANDIDATE", label: "Agent 候选", note: "服务端建议，标注「推测 · 待确认」，你确认后才正式化。" },
];

const RESUME_TARGETS = [
  { key: "ALL", label: "全部" },
  { key: "EXP", label: "探索 EXP" },
  { key: "WATCH", label: "观看 WATCH" },
  { key: "STUDIO", label: "创作 Studio" },
  { key: "JOURNEY", label: "个人旅程" },
] as const;

type ResumeTarget = (typeof RESUME_TARGETS)[number]["key"];

const JOURNEY_STATUSES = ["草稿", "进行中", "暂停", "归档"];

export function LiveInterestPanel() {
  const [view, setView] = useState<InterestView>("RELATION");
  const state = derivePersonalRegionState("interest");

  return (
    <div className="personal__interest">
      <div className="personal__view-toggle" role="group" aria-label="兴趣视图切换">
        {INTEREST_VIEWS.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`personal__view-toggle-btn${view === item.key ? " is-active" : ""}`}
            aria-pressed={view === item.key}
            onClick={() => setView(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="personal__empty">
        <p className="personal__empty-note">
          <span className="personal__status">未接入 HOLD · {state.holdId}</span>
          {state.note}
        </p>
        <p className="personal__empty-detail">{INTEREST_VIEW_NOTES[view]}</p>
      </div>

      <section className="personal__panel-card" aria-labelledby="personal-live-interest-candidates">
        <div className="personal__panel-head">
          <div>
            <h2 className="personal__panel-title" id="personal-live-interest-candidates">
              待确认候选
            </h2>
            <p className="personal__panel-sub">候选来自 Agent 建议，标注「推测 · 待确认」</p>
          </div>
          <span className="personal__status">候选未接入</span>
        </div>
        <p className="personal__empty-note">
          候选服务未接入，这里不列出任何候选。候选应可查看依据并逐一确认/拒绝/隐藏，只有你确认后才成为正式兴趣。
        </p>
      </section>

      <section className="personal__panel-card" aria-labelledby="personal-live-interest-sources">
        <div className="personal__panel-head">
          <div>
            <h2 className="personal__panel-title" id="personal-live-interest-sources">
              兴趣来源
            </h2>
            <p className="personal__panel-sub">来源必须可区分，行为证据不等同于你主动表达的兴趣</p>
          </div>
        </div>
        <ul className="personal__empty-list">
          {INTEREST_SOURCES.map((source) => (
            <li key={source.key}>
              <strong>{source.label}</strong>
              {source.note}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function LiveResumePanel() {
  const [filter, setFilter] = useState<ResumeTarget>("ALL");
  const state = derivePersonalRegionState("continue");
  const filterLabel = RESUME_TARGETS.find((target) => target.key === filter)?.label ?? "全部";

  return (
    <div className="personal__resume">
      <div className="personal__filter" role="group" aria-label="继续体验筛选">
        {RESUME_TARGETS.map((target) => (
          <button
            key={target.key}
            type="button"
            className={`personal__filter-btn${filter === target.key ? " is-active" : ""}`}
            aria-pressed={filter === target.key}
            onClick={() => setFilter(target.key)}
          >
            {target.label}
          </button>
        ))}
      </div>

      <div className="personal__empty">
        <p className="personal__empty-note">
          <span className="personal__status">未接入 HOLD · {state.holdId}</span>
          {state.note}
        </p>
        <p className="personal__empty-detail">
          当前筛选：{filterLabel}。该来源下没有可恢复的体验——继续体验服务未接入，这里不按浏览痕迹推断或补齐恢复项。
        </p>
        <p className="personal__empty-detail">
          每一项恢复都必须带源 TypedRef、精确 Revision、Checkpoint（焦点/章节位置）、下一步与目标工作面、返回锚点；
          新 Revision 并列呈现由你选择，禁止静默切换；目标端恢复时重新核验 Owner、Principal、Revision、
          ACL/Membership、Grant、资格、权利与撤权，任一项缺失即标为不可恢复。
        </p>
      </div>
    </div>
  );
}

export function LiveJourneyPanel() {
  const state = derivePersonalRegionState("journey");

  return (
    <div className="personal__journey">
      <div className="personal__empty">
        <p className="personal__empty-note">
          <span className="personal__status">未接入 HOLD · {state.holdId}</span>
          {state.note}
        </p>
        <p className="personal__empty-detail">
          旅程记录支持多旅程与主干/分支节点，每个节点带阶段、Checkpoint 与未解决问题；Agent 建议不会自动成为正式节点。
        </p>
        <ul className="personal__empty-list">
          <li>
            <strong>状态</strong>
            {JOURNEY_STATUSES.join(" / ")}
          </li>
          <li>
            <strong>可操作</strong>
            创建、编辑、分支、接受候选、暂停、恢复、归档、重开与回顾（服务未接入时全部不可用）
          </li>
        </ul>
      </div>
    </div>
  );
}
