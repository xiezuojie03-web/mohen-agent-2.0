"use client";

import { useState, type ReactNode } from "react";

// R4 expWorld 沉浸式单舞台（B3 §11.4.2 / PDW-06 R4 #expWorld）：
// - stage：全幅视觉舞台铺满导航与页脚之间，不套白卡片；
// - tools：右上按需工具（探索路径 / 依据与原件 / 返回来处），不常驻文字栏；
// - caption：左下说明卡（等价 R4 exp-world-caption 的 kicker/h2/p），承载当前焦点与诚实说明；
// - drawers：叙述与证据仍为按需浮层，默认关闭；
// - 墨痕由全局 MohenHost 浮动圆圈承载，不在此重复实现。
//
// EXP-016（Batch-15 A18 增量，FE only）：叙事面板四级临时状态 closed → hint（轻提示）→
// summary（摘要）→ expanded（展开），任意级 Escape 或「关闭」回到 closed；
// 只复用既有 narrative 内容，只在本页内存保持：不写服务端、不持久化、不跨刷新恢复（H-12 保持）。
type NarrativeStage = "closed" | "hint" | "summary" | "expanded";

const NARRATIVE_STAGE_NOTE = "探索路径面板状态只在本页临时保持：不写服务端、不持久化，也不跨刷新恢复（H-12 保持）。";

const NARRATIVE_TOOL_LABEL: Record<NarrativeStage, string> = {
  closed: "探索路径",
  hint: "探索路径轻提示",
  summary: "探索路径摘要",
  expanded: "收起探索路径",
};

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
  const [narrativeStage, setNarrativeStage] = useState<NarrativeStage>("closed");
  const narrativeVisible = narrativeStage === "summary" || narrativeStage === "expanded";
  return (
    <div
      className="explore r4-exp"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          if (evidenceOpen) {
            event.preventDefault();
            onToggleEvidence(false);
          } else if (narrativeStage !== "closed") {
            setNarrativeStage("closed");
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
            aria-expanded={narrativeVisible}
            aria-label={NARRATIVE_TOOL_LABEL[narrativeStage]}
            title="探索路径"
            onClick={() =>
              setNarrativeStage((current) =>
                current === "closed" ? "hint" : current === "hint" ? "summary" : current === "summary" ? "expanded" : "closed",
              )
            }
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

        {narrativeStage === "hint" && (
          <aside
            id="explore-narrative-hint"
            className="r4-exp-narrative-hint"
            aria-label="探索路径轻提示"
            role="status"
            data-narrative-stage="hint"
          >
            <div className="r4-exp-narrative-head">
              <strong>探索路径轻提示</strong>
              <button type="button" onClick={() => setNarrativeStage("summary")} aria-label="展开探索路径摘要">
                展开摘要
              </button>
              <button type="button" onClick={() => setNarrativeStage("closed")} aria-label="关闭探索路径轻提示">
                关闭
              </button>
            </div>
            <p className="r4-exp-narrative-hint__note">
              轻提示只是中间态：摘要与全文都沿用页面已有叙述，不在这里生成新内容。{NARRATIVE_STAGE_NOTE}
            </p>
          </aside>
        )}

        {narrativeStage === "summary" && (
          <aside
            id="explore-narrative"
            className="r4-exp-narrative r4-exp-narrative--summary"
            aria-label="探索路径摘要"
            data-narrative-stage="summary"
          >
            <div className="r4-exp-narrative-head">
              <strong>探索路径摘要</strong>
              <button type="button" onClick={() => setNarrativeStage("expanded")} aria-label="展开探索路径全文">
                展开全文
              </button>
              <button type="button" onClick={() => setNarrativeStage("closed")} aria-label="关闭探索路径摘要">
                关闭
              </button>
            </div>
            <p className="r4-exp-narrative-hint__note">{NARRATIVE_STAGE_NOTE}</p>
            {narrative}
          </aside>
        )}

        {narrativeStage === "expanded" && (
          <aside
            id="explore-narrative"
            className="r4-exp-narrative"
            aria-label="探索路径明细"
            data-narrative-stage="expanded"
          >
            <div className="r4-exp-narrative-head">
              <strong>探索路径</strong>
              <button type="button" onClick={() => setNarrativeStage("summary")} aria-label="收起为探索路径摘要">
                收起为摘要
              </button>
              <button type="button" onClick={() => setNarrativeStage("closed")} aria-label="收起路径明细">
                关闭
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
