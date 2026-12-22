"use client";

import { forwardRef, type ReactNode } from "react";
import type { MohenVisibleState } from "../../lib/mohen/types";

// 共享组件（体验合同§1.4）：统一唤起、条件轻提示、协作面板、任务状态与授权确认、
// 证据身份与真实运行状态表达。组件只呈现，不产生事件/回执，不拥有业务真源。

/** 状态 → 徽标语义（状态不得只依靠颜色表达，必须配文字）。 */
const STATE_META: Record<MohenVisibleState, { label: string; tone: "quiet" | "hint" | "ok" | "warn" | "danger" | "info" }> = {
  QUIET: { label: "安静在场", tone: "quiet" },
  HINT: { label: "轻提示", tone: "hint" },
  OPEN: { label: "已展开", tone: "info" },
  COLLABORATING: { label: "协作中", tone: "info" },
  WAITING_CONFIRMATION: { label: "等待确认", tone: "warn" },
  RUNNING: { label: "执行中", tone: "info" },
  WAITING_INPUT: { label: "等待输入", tone: "warn" },
  BLOCKED: { label: "已阻塞", tone: "danger" },
  RESULT: { label: "结果", tone: "ok" },
  ERROR: { label: "错误", tone: "danger" },
};

export function StatusBadge({ state, simulated = false, className = "" }: { state: MohenVisibleState | "NOT_CONNECTED" | "HOLD" | "DEMO_ADAPTER" | "SIMULATED" | "LIVE_TASK"; simulated?: boolean; className?: string }) {
  if (state === "NOT_CONNECTED" || state === "HOLD") {
    return (
      <span className={`mohen-status-badge mohen-status-badge--warn ${className}`} data-simulated={simulated || undefined}>
        {state === "HOLD" ? "HOLD" : "未接入"}
      </span>
    );
  }
  if (state === "LIVE_TASK") {
    return (
      <span className={`mohen-status-badge mohen-status-badge--ok ${className}`} data-simulated={simulated || undefined}>
        已接入 · M5 研究任务
      </span>
    );
  }
  if (state === "DEMO_ADAPTER") {
    return (
      <span className={`mohen-status-badge mohen-status-badge--simulated ${className}`} data-simulated="true">
        演示适配器
      </span>
    );
  }
  if (state === "SIMULATED") {
    return (
      <span className={`mohen-status-badge mohen-status-badge--simulated ${className}`} data-simulated="true">
        SIMULATED · 演示
      </span>
    );
  }
  const meta = STATE_META[state];
  return (
    <span className={`mohen-status-badge mohen-status-badge--${meta.tone} ${className}`} data-simulated={simulated || undefined}>
      {meta.label}
    </span>
  );
}

/** 统一唤起标记：墨痕封印按钮 + 状态点（不依赖颜色单独表达状态）。 */
export const MohenMark = forwardRef<HTMLButtonElement, {
  expanded: boolean;
  visibleState: MohenVisibleState;
  simulated: boolean;
  onClick: () => void;
  className?: string;
}>(function MohenMark({ expanded, visibleState, simulated, onClick, className = "" }, ref) {
  const meta = STATE_META[visibleState];
  return (
    <button
      ref={ref}
      type="button"
      className={`mohen-host__seal ${className}`}
      aria-label="唤起全局墨痕"
      aria-expanded={expanded}
      aria-haspopup="dialog"
      title={`墨痕 · ${meta.label}${simulated ? "（演示）" : ""}`}
      onClick={onClick}
    >
      墨
      <span className={`mohen-host__dot mohen-host__dot--${meta.tone}`} aria-hidden="true" />
    </button>
  );
});

/** 条件轻提示气泡（PDW-00 §9.2）：低干扰建议/线索，可忽略。 */
export function MohenHint({ text, onDismiss, onOpen }: { text: string; onDismiss: () => void; onOpen: () => void }) {
  return (
    <div className="mohen-host__hint" role="status" aria-live="polite">
      <button type="button" className="mohen-host__hint-main" onClick={onOpen}>
        <small>墨痕 · 轻提示</small>
        <span>{text}</span>
      </button>
      <button type="button" className="mohen-host__hint-dismiss" onClick={onDismiss}>
        先不打扰
      </button>
    </div>
  );
}

/** 协作面板容器（PDW-00 §9.2 尺寸合同：桌面360—420px / max-height 72vh；移动 calc(100vw-20px) / 68vh）。 */
export function MohenPanel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`mohen-host__panel ${className}`} role="dialog" aria-label="墨痕助手面板">
      {children}
    </div>
  );
}

/** 当前任务最小情境摘要（C-06：工作面只供最小情境，不替代墨痕的全局视野）。 */
export function ContextSummary({
  context,
  note = "当前页面只补充局部工作情境，不替代墨痕的全局视野。",
}: {
  context: { surface: string; label: string; typedObjectRefs: Array<{ type: string; id: string; dataMode: string; revision?: string }>; intent?: string } | null;
  note?: string;
}) {
  if (!context) {
    return (
      <div className="mohen-context-summary mohen-context-summary--empty">
        <small>当前页面情境</small>
        <p>当前页面未向全局墨痕提供工作面情境。</p>
      </div>
    );
  }
  return (
    <div className="mohen-context-summary">
      <small>当前页面情境 · 辅助上下文</small>
      <strong>{context.label}</strong>
      {context.typedObjectRefs.length > 0 && (
        <p>
          对象：
          {context.typedObjectRefs
            .map((ref) => `${ref.type} ${ref.id}${ref.revision ? `@${ref.revision}` : ""}`)
            .join("、")}
        </p>
      )}
      {context.intent ? <p>意图：{context.intent}</p> : null}
      <p className="mohen-context-summary__note">{note}</p>
    </div>
  );
}

/** 用户可理解的任务状态（体验合同§2.2 任务轴；三轴互不替代）。 */
export function TaskStatus({
  receipt,
  simulated,
}: {
  receipt: { taskId: string; state: string; title: string; progress?: string; blockedReason?: string; nextAllowedActions: string[] };
  simulated: boolean;
}) {
  return (
    <div className="mohen-task-status" role="status" aria-live="polite">
      <div className="mohen-task-status__head">
        <strong>{receipt.title}</strong>
        <span className={`mohen-task-status__state mohen-task-status__state--${receipt.state.toLowerCase()}`}>
          {receipt.state}
        </span>
      </div>
      <p className="mohen-task-status__meta">
        任务 {receipt.taskId}
        {simulated ? " · 模拟" : ""}
      </p>
      {receipt.progress ? <p className="mohen-task-status__progress">{receipt.progress}</p> : null}
      {receipt.blockedReason ? <p className="mohen-task-status__blocked" role="alert">{receipt.blockedReason}</p> : null}
      {receipt.nextAllowedActions.length > 0 ? (
        <p className="mohen-task-status__actions">可执行动作：{receipt.nextAllowedActions.join("、")}</p>
      ) : null}
    </div>
  );
}

/** 授权确认（§11.2 WAITING_CONFIRMATION）：显示待确认动作、影响范围和权限。 */
export function TaskConfirmation({
  proposal,
  simulated,
  onConfirm,
  onReject,
}: {
  proposal: { title: string; summary: string; impactScope: string[] };
  simulated: boolean;
  onConfirm: () => void;
  onReject: () => void;
}) {
  return (
    <div className="mohen-task-confirmation" role="group" aria-label="待确认动作">
      <small>需要你确认 · 墨痕不会自动执行</small>
      <strong>{proposal.title}</strong>
      <p>{proposal.summary}</p>
      <p className="mohen-task-confirmation__scope">
        影响范围：{proposal.impactScope.length > 0 ? proposal.impactScope.join("、") : "未声明"}
      </p>
      {simulated && <p className="mohen-task-confirmation__sim">演示确认：仅写入DemoSession，不产生真实业务副作用。</p>}
      <div className="mohen-task-confirmation__actions">
        <button type="button" className="mohen-host__ctrl mohen-host__ctrl--primary" onClick={onConfirm}>
          确认执行
        </button>
        <button type="button" className="mohen-host__ctrl" onClick={onReject}>
          拒绝
        </button>
      </div>
    </div>
  );
}

/** 证据身份标签：认识类别/证据身份表达；演示证据必须持续标记。 */
export function EvidenceLabel({ label, simulated = false }: { label: string; simulated?: boolean }) {
  return (
    <span className="mohen-evidence-label" data-simulated={simulated || undefined}>
      {label}
      {simulated ? " · 演示" : ""}
    </span>
  );
}
