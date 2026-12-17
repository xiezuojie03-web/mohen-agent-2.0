"use client";

// 待治理任务卡上的动作面板：派发责任 / 观察 / 回执 / 复审决定。
// 边界（体验合同 §6.4／§6.7／§6.8）：
// - 本面板只往治理动作账本追加一条记录，不改任何源对象状态列；
// - 复审决定里除「观察」外，真正的业务效果（补证、驳回修订、限制/停止公开）必须在
//   对应责任主体的服务里执行，这里会如实显示「已记录，业务效果未落地」；
// - 管理台不代签 Gate、不代 Operator 下架、不代 Studio 补证。
import { useMemo, useState } from "react";
import type { GovernanceTask } from "../../lib/admin-governance-tasks";
import { explainReason } from "../../lib/admin-reason-text";

/** DB 允许的复审决定码与中文措辞；只展示与任务「允许决定」对得上的那几项。 */
const DECISION_CODES: Array<{ code: string; label: string }> = [
  { code: "observe", label: "观察" },
  { code: "request_evidence", label: "要求补证" },
  { code: "reject_revision", label: "驳回修订" },
  { code: "restrict_publication", label: "限制公开范围" },
  { code: "stop_publication", label: "停止公开" },
];

const KIND_OPTIONS: Array<{ code: "DISPATCH" | "OBSERVE" | "RECEIPT"; label: string }> = [
  { code: "DISPATCH", label: "派发责任" },
  { code: "OBSERVE", label: "记录观察" },
  { code: "RECEIPT", label: "记录回执" },
];

const EFFECT_TEXT: Record<string, string> = {
  RECORDED: "已记录（对象状态未变）。",
  ROUTED: "已记录并派发到责任方。",
  RECORDED_NOT_ROUTED: "已记录，但业务效果未落地：须由对应责任主体在各自服务里执行。",
};

export default function GovernanceTaskActions({ task }: { task: GovernanceTask }) {
  const target = task.action_target;
  const [kind, setKind] = useState<"DISPATCH" | "OBSERVE" | "RECEIPT" | "REREVIEW_DECISION">(
    task.review_type ? "REREVIEW_DECISION" : "OBSERVE"
  );
  // 只保留与任务允许决定文字完全一致的决定码；对不上就不给按钮，避免发明决定。
  const allowedCodes = useMemo(() => {
    const allowed = new Set(task.allowed_decisions ?? []);
    return DECISION_CODES.filter((d) => allowed.has(d.label));
  }, [task.allowed_decisions]);
  const [decisionCode, setDecisionCode] = useState(allowedCodes[0]?.code ?? "");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  if (!target) {
    return (
      <div className="admin__empty">
        该任务来源未登记到可写的真实业务表，管理台不提供写动作，也不猜表名。请在对象所属业务面处理。
      </div>
    );
  }

  const submit = async () => {
    if (reason.trim().length < 2) {
      setResult({ ok: false, text: "请填写理由（至少 2 个字）：治理动作必须留下原因，便于事后追溯。" });
      return;
    }
    if (kind === "REREVIEW_DECISION" && decisionCode === "") {
      setResult({ ok: false, text: "该类复审在当前工作面没有可记录的决定码，请改用派发／观察／回执，或在对象所属业务面处理。" });
      return;
    }
    setBusy(true);
    setResult(null);
    try {
      const res = await fetch("/api/admin/governance/actions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({
          action_kind: kind,
          task_ref: task.task_id,
          source_table: target.source_table,
          source_id: target.source_id,
          object_revision: task.object_revision,
          decision_code: kind === "REREVIEW_DECISION" ? decisionCode : null,
          reason: reason.trim(),
          idempotency_key: crypto.randomUUID(),
        }),
      });
      const json = (await res.json()) as { ok?: boolean; reason?: string; effect_state?: string | null };
      if (!res.ok || !json.ok) {
        setResult({ ok: false, text: explainReason(json.reason) });
      } else {
        const effect = json.effect_state ?? "";
        setResult({
          ok: true,
          text: `${EFFECT_TEXT[effect] ?? "已记录。"}${effect ? `（${effect}）` : ""}`,
        });
        setReason("");
      }
    } catch (e) {
      setResult({ ok: false, text: `请求失败：${e instanceof Error ? e.message : String(e)}` });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin__decision">
      <h3>记录治理动作</h3>
      <p className="admin__asset-meta">
        动作只写入账本（源表 {target.source_table} · 行 {target.source_id.slice(0, 8)}），不改变对象状态与可见性。
        复审决定中的「观察」只记录；其余决定的业务效果须由对应责任主体执行，管理台不代签、不代下架、不代补证。
      </p>
      <div className="admin__login-row">
        <select
          className="admin__login-input"
          value={kind}
          onChange={(e) => setKind(e.target.value as typeof kind)}
          aria-label="动作类型"
        >
          {task.review_type
            ? <option value="REREVIEW_DECISION">记录复审决定</option>
            : null}
          {KIND_OPTIONS.map((o) => (
            <option key={o.code} value={o.code}>{o.label}</option>
          ))}
        </select>
        {kind === "REREVIEW_DECISION" ? (
          allowedCodes.length > 0 ? (
            <select
              className="admin__login-input"
              value={decisionCode}
              onChange={(e) => setDecisionCode(e.target.value)}
              aria-label="复审决定"
            >
              {allowedCodes.map((d) => (
                <option key={d.code} value={d.code}>{d.label}</option>
              ))}
            </select>
          ) : (
            <span className="admin__pill is-warn">该类复审没有可记录的决定码</span>
          )
        ) : null}
      </div>
      <div className="admin__login-row" style={{ marginTop: 8 }}>
        <input
          className="admin__login-input"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="理由（必填，写入账本）"
          aria-label="理由"
        />
        <button className="admin__send" onClick={() => void submit()} disabled={busy}>
          {busy ? "提交中…" : "记录"}
        </button>
      </div>
      {result ? (
        <p className={result.ok ? "admin__asset-meta" : "admin__login-err"}>{result.text}</p>
      ) : null}
    </div>
  );
}
