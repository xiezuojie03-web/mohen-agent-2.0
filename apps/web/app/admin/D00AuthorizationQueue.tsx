"use client";
// STC-06 §5.3：D00 首次执行授权的产品化待决队列。
// 产品内申请 → 运营主体（operator）逐项批准或拒绝 → 批准绑定精确输入/Registry/hold epoch 并限期
// → 独立执行授权服务一次性消费。本面板不代签专业 Gate，不接受通配条件，申请人不能自批。
import { useCallback, useEffect, useState } from "react";

type AuthorizationView = {
  authorizationId: string;
  runId: string;
  projectId: string;
  rootTaskId: string;
  originalId: string;
  pageNumber: number;
  sourceVersionId: string;
  assetRevisionId: string;
  rawSha256: string;
  inputDigest: string;
  registryDigest: string;
  holdEpoch: string;
  status: string;
  requestedBy: string;
  requestedAt: string;
  decidedBy: string | null;
  decidedAt: string | null;
  decisionReason: string | null;
  authorizedConditions: Record<string, unknown> | null;
  expiresAt: string | null;
  revokedAt: string | null;
  revokedBy: string | null;
  revocationReason: string | null;
  consumedAt: string | null;
};

type QueueResponse = {
  ok?: boolean;
  reason?: string;
  pending?: AuthorizationView[];
  recent?: AuthorizationView[];
  required_conditions?: string[];
  registry_digest?: string | null;
  can_decide?: boolean;
};

type EventView = { eventType: string; actor: string; reason: string | null; occurredAt: string };

const STATUS_LABEL: Record<string, string> = {
  pending: "待批准",
  approved: "已批准（待消费）",
  rejected: "已拒绝",
  revoked: "已撤回",
  expired: "已过期",
  consumed: "已消费",
};
const STATUS_CLASS: Record<string, string> = {
  pending: "is-warn",
  approved: "is-ok",
  rejected: "is-bad",
  revoked: "is-bad",
  expired: "is-warn",
  consumed: "is-ok",
};

function at(value: string | null): string {
  if (!value) return "—";
  return value.replace("T", " ").slice(0, 19);
}
function short(value: string | null | undefined, n = 12): string {
  if (!value) return "—";
  return value.length > n ? `${value.slice(0, n)}…` : value;
}

export default function D00AuthorizationQueue({ enabled }: { enabled: boolean }) {
  const [data, setData] = useState<{
    pending: AuthorizationView[];
    recent: AuthorizationView[];
    requiredConditions: string[];
    registryDigest: string | null;
    canDecide: boolean;
  } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionBusy, setActionBusy] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [minutes, setMinutes] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, Record<string, boolean>>>({});
  const [events, setEvents] = useState<Record<string, EventView[]>>({});

  const load = useCallback(async (signal?: AbortSignal) => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/d00-authorizations", { cache: "no-store", signal });
      const json = (await res.json()) as QueueResponse;
      if (!res.ok || json.ok !== true) throw Error(json.reason ?? "");
      if (!signal?.aborted) {
        setData({
          pending: json.pending ?? [],
          recent: json.recent ?? [],
          requiredConditions: json.required_conditions ?? [],
          registryDigest: json.registry_digest ?? null,
          canDecide: json.can_decide === true,
        });
      }
    } catch {
      if (!signal?.aborted) {
        setData(null);
        setError("暂时无法读取 D00 执行授权队列，请稍后刷新。");
      }
    } finally {
      if (!signal?.aborted) setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      setData(null);
      return;
    }
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [enabled, load]);

  const loadEvents = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/admin/d00-authorizations/${encodeURIComponent(id)}/events`, { cache: "no-store" });
      const json = (await res.json()) as { ok?: boolean; events?: EventView[] };
      if (!res.ok || json.ok !== true) throw Error();
      setEvents((prev) => ({ ...prev, [id]: json.events ?? [] }));
    } catch {
      setFeedback({ ok: false, text: "暂无法读取该授权的事件记录。" });
    }
  }, []);

  const decide = useCallback(
    async (id: string, decision: "approve" | "reject" | "revoke") => {
      const reason = (reasons[id] ?? "").trim();
      if (decision !== "approve" && !reason) {
        setFeedback({ ok: false, text: "请填写原因后再提交。" });
        return;
      }
      setActionBusy(id);
      setFeedback(null);
      try {
        const url = `/api/admin/d00-authorizations/${encodeURIComponent(id)}/${decision === "revoke" ? "revoke" : "decision"}`;
        let payload: Record<string, unknown>;
        if (decision === "approve") {
          const conditions: Record<string, boolean> = {};
          for (const key of data?.requiredConditions ?? []) conditions[key] = checked[id]?.[key] === true;
          payload = { decision: "approve", reason, valid_minutes: Number(minutes[id] ?? "30"), conditions };
        } else if (decision === "reject") {
          payload = { decision: "reject", reason };
        } else {
          payload = { reason };
        }
        const res = await fetch(url, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = (await res.json()) as { ok?: boolean; reason?: string };
        if (!res.ok || json.ok !== true) {
          setFeedback({ ok: false, text: `操作失败：${json.reason ?? "未知原因"}` });
        } else {
          setFeedback({
            ok: true,
            text:
              decision === "approve"
                ? "已批准该 D00 执行授权申请；执行方下次请求时消费本次授权。"
                : decision === "reject"
                  ? "已拒绝该 D00 执行授权申请。"
                  : "已撤回该 D00 执行授权。",
          });
          setReasons((prev) => ({ ...prev, [id]: "" }));
        }
        await load();
      } catch {
        setFeedback({ ok: false, text: "网络或服务端错误，请核对队列状态后再重试。" });
      } finally {
        setActionBusy(null);
      }
    },
    [checked, data, load, minutes, reasons],
  );

  if (!enabled) return <p>请以运营或审核角色登录后查看 D00 执行授权队列。</p>;

  return (
    <section aria-label="D00 执行授权队列">
      <p className="admin__asset-meta">
        D00 首次执行申请在此由运营主体（operator）逐项批准或拒绝；批准只绑定该次申请的原件、页码、输入摘要、Registry 与 hold epoch，并在限期内由独立执行授权服务一次性消费。
        本面板不代签专业 Gate，不接受通配条件，申请人与执行方不能自批。
      </p>
      <button type="button" disabled={busy} onClick={() => void load()}>
        {busy ? "读取中…" : "刷新队列"}
      </button>
      {error && <p role="alert">{error}</p>}
      {feedback && <p role={feedback.ok ? "status" : "alert"}>{feedback.text}</p>}
      {data && (
        <>
          <p className="admin__asset-meta">
            当前 Registry D00 摘要：{short(data.registryDigest, 16)} · 要求条件 {data.requiredConditions.length} 项
          </p>
          <h3>待决申请（{data.pending.length}）</h3>
          {data.pending.length === 0 && <p className="admin__asset-meta">当前没有待决的 D00 执行授权申请。</p>}
          {data.pending.length > 0 && data.requiredConditions.length === 0 && (
            <p role="alert">Registry 的 D00 执行条件暂不可读取，处于安全只读状态；此时不能批准。</p>
          )}
          {data.pending.map((item) => {
            const checkedFor = checked[item.authorizationId] ?? {};
            const canApprove =
              data.canDecide &&
              data.requiredConditions.length > 0 &&
              data.requiredConditions.every((key) => checkedFor[key] === true);
            return (
              <article key={item.authorizationId} className="admin__panel" aria-label={`D00 执行授权申请 ${item.authorizationId}`}>
                <p>
                  <span className={`admin__pill ${STATUS_CLASS[item.status] ?? "is-warn"}`}>
                    {STATUS_LABEL[item.status] ?? item.status}
                  </span>{" "}
                  申请 {short(item.authorizationId, 8)} · 申请于 {at(item.requestedAt)}
                </p>
                <ul>
                  <li>运行：{item.runId}</li>
                  <li>项目：{item.projectId} · 研究任务：{item.rootTaskId}</li>
                  <li>
                    原件：{item.originalId} · 页码 {item.pageNumber} · 来源版本 {item.sourceVersionId}
                  </li>
                  <li>输入摘要：{item.inputDigest}</li>
                  <li>
                    Registry 摘要：{item.registryDigest} · hold epoch：{item.holdEpoch}
                  </li>
                  <li>申请人：{item.requestedBy}</li>
                </ul>
                {data.canDecide ? (
                  <>
                    <label>
                      决定原因（拒绝时必填）
                      <input
                        type="text"
                        maxLength={500}
                        value={reasons[item.authorizationId] ?? ""}
                        onChange={(e) =>
                          setReasons((prev) => ({ ...prev, [item.authorizationId]: e.target.value }))
                        }
                      />
                    </label>
                    <fieldset>
                      <legend>批准须逐项确认 Registry 要求的全部执行条件</legend>
                      {data.requiredConditions.map((key) => (
                        <label key={key}>
                          <input
                            type="checkbox"
                            checked={checkedFor[key] === true}
                            onChange={(e) =>
                              setChecked((prev) => ({
                                ...prev,
                                [item.authorizationId]: {
                                  ...(prev[item.authorizationId] ?? {}),
                                  [key]: e.target.checked,
                                },
                              }))
                            }
                          />
                          {key}
                        </label>
                      ))}
                    </fieldset>
                    <label>
                      有效分钟数（1—120）
                      <input
                        type="number"
                        min={1}
                        max={120}
                        step={1}
                        value={minutes[item.authorizationId] ?? "30"}
                        onChange={(e) =>
                          setMinutes((prev) => ({ ...prev, [item.authorizationId]: e.target.value }))
                        }
                      />
                    </label>
                    <div>
                      <button
                        type="button"
                        disabled={actionBusy === item.authorizationId || !canApprove}
                        onClick={() => void decide(item.authorizationId, "approve")}
                      >
                        {actionBusy === item.authorizationId ? "提交中…" : "批准本次 D00 执行"}
                      </button>
                      <button
                        type="button"
                        disabled={
                          actionBusy === item.authorizationId || !(reasons[item.authorizationId] ?? "").trim()
                        }
                        onClick={() => void decide(item.authorizationId, "reject")}
                      >
                        拒绝申请
                      </button>
                    </div>
                  </>
                ) : (
                  <p className="admin__asset-meta">当前账号只读：仅运营（operator）可批准、拒绝或撤回。</p>
                )}
              </article>
            );
          })}

          <h3>近期记录（{data.recent.length}）</h3>
          {data.recent.length === 0 && <p className="admin__asset-meta">还没有已决定的 D00 执行授权记录。</p>}
          {data.recent.length > 0 && (
            <div className="admin__table-wrap">
              <table className="admin__table">
                <thead>
                  <tr>
                    <th>状态</th>
                    <th>申请</th>
                    <th>作用域</th>
                    <th>决定</th>
                    <th>原因</th>
                    <th>有效期／消费／撤回</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recent.map((item) => (
                    <tr key={item.authorizationId}>
                      <td>
                        <span className={`admin__pill ${STATUS_CLASS[item.status] ?? "is-warn"}`}>
                          {STATUS_LABEL[item.status] ?? item.status}
                        </span>
                      </td>
                      <td>
                        {short(item.authorizationId, 8)} · {at(item.requestedAt)}
                      </td>
                      <td>
                        项目 {short(item.projectId, 8)} · 运行 {short(item.runId, 8)} · 页码 {item.pageNumber}
                      </td>
                      <td>{item.decidedBy ? `${short(item.decidedBy, 8)} · ${at(item.decidedAt)}` : "—"}</td>
                      <td>{item.revocationReason ?? item.decisionReason ?? "—"}</td>
                      <td>
                        {item.status === "consumed"
                          ? `消费于 ${at(item.consumedAt)}`
                          : item.status === "revoked"
                            ? `撤回于 ${at(item.revokedAt)}`
                            : `有效至 ${at(item.expiresAt)}`}
                      </td>
                      <td>
                        {data.canDecide && item.status === "approved" && (
                          <>
                            <input
                              type="text"
                              placeholder="撤回原因（必填）"
                              maxLength={500}
                              value={reasons[item.authorizationId] ?? ""}
                              onChange={(e) =>
                                setReasons((prev) => ({ ...prev, [item.authorizationId]: e.target.value }))
                              }
                            />
                            <button
                              type="button"
                              disabled={
                                actionBusy === item.authorizationId ||
                                !(reasons[item.authorizationId] ?? "").trim()
                              }
                              onClick={() => void decide(item.authorizationId, "revoke")}
                            >
                              撤回授权
                            </button>
                          </>
                        )}
                        <button type="button" onClick={() => void loadEvents(item.authorizationId)}>
                          {events[item.authorizationId] ? "刷新事件" : "查看事件"}
                        </button>
                        {events[item.authorizationId] && (
                          <ul>
                            {events[item.authorizationId].map((ev, i) => (
                              <li key={i}>
                                {at(ev.occurredAt)} · {ev.eventType} · {ev.actor}
                                {ev.reason ? ` · ${ev.reason}` : ""}
                              </li>
                            ))}
                          </ul>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
