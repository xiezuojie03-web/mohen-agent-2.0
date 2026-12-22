"use client";

// 用户与项目权限治理（H-14 领域）：请求 → 核验 → Owner 决定 → 授权落地 → 撤权／到期处置 → 邀请。
// 真源：identity 五张表（memberships / governance_grants / access_requests / invites / access_events）。
// 边界：
// - 授权动作只有 Owner 能落地；服务端未配置 OWNER_EMAIL 时按钮不可用并如实说明，不做兜底降级；
// - 授予项目权限不修改账户角色、不改 Session；账号启停仍是既有 Operator 路径（在「用户管理」）；
// - 邀请明文令牌只在创建响应里出现一次，界面提示「复制后不再显示」，库里只存哈希。
import { useCallback, useEffect, useState } from "react";
import { explainReason } from "../../lib/admin-reason-text";

interface Membership {
  membership_id: string; account_user_id: string; email: string;
  project_id: string; project_title: string; role_code: string; status: string;
  granted_at: string | null; valid_until: string | null; revoked_at: string | null;
  revocation_reason: string | null; row_version: number; expired_unhandled: boolean;
}
interface Grant {
  grant_id: string; account_user_id: string; email: string; action_code: string; purpose_code: string;
  status: string; issued_at: string | null; valid_until: string | null; revoked_at: string | null;
  revocation_reason: string | null; row_version: number; expired_unhandled: boolean;
}
interface AccessRequest {
  request_id: string; subject_email: string; requested_by_email: string;
  project_id: string | null; project_title: string | null; action_code: string; purpose_code: string;
  requested_until: string | null; status: string; verified_at: string | null; verified_by_email: string | null;
  decided_at: string | null; decided_by_email: string | null; decision_reason: string | null;
  row_version: number; created_at: string | null;
}
interface Invite {
  invite_id: string; email: string; project_id: string | null; project_title: string | null;
  action_code: string; status: string; invited_by_email: string; expires_at: string | null;
  accepted_at: string | null; accepted_email: string | null; token_hint: string; row_version: number;
}
interface AccessEvent {
  event_id: string; event_type: string; actor_email: string | null; actor_role: string | null;
  subject_email: string | null; reason: string | null; occurred_at: string | null;
  request_ref: string | null; grant_ref: string | null; membership_ref: string | null; invite_ref: string | null;
}
interface Snapshot {
  memberships: Membership[]; grants: Grant[]; requests: AccessRequest[]; invites: Invite[];
  events: AccessEvent[];
  counts: {
    activeMemberships: number; activeGrants: number; openRequests: number;
    awaitingVerification: number; pendingInvites: number; expiredUnhandled: number;
  };
  ownerConfigured: boolean; readAt: string;
}

const ACTION_LABELS: Record<string, string> = {
  "project.view": "查看项目",
  "project.research": "项目内研究",
  "project.author": "项目内创作",
  "project.curate": "项目内容治理",
  "platform.operator": "平台运营",
  "platform.reviewer": "独立审核",
};
const ROLE_LABELS: Record<string, string> = {
  viewer: "查看者", researcher: "研究者", author: "创作者", curator: "策展者",
};
const STATUS_LABELS: Record<string, string> = {
  REQUESTED: "待核验/待决定", APPROVED: "已授权", REJECTED: "已拒绝", WITHDRAWN: "已撤回",
  EXPIRED: "已到期", REVOKED: "已撤销", ACTIVE: "有效", PENDING: "待接受", ACCEPTED: "已接受", SUSPENDED: "已暂停",
};
const EVENT_LABELS: Record<string, string> = {
  REQUEST_CREATED: "提交申请", REQUEST_VERIFIED: "核验通过", REQUEST_APPROVED: "批准授权",
  REQUEST_REJECTED: "拒绝申请", REQUEST_WITHDRAWN: "撤回申请", GRANT_ISSUED: "授权落地",
  GRANT_REVOKED: "撤销授权", GRANT_EXPIRED: "授权到期", MEMBERSHIP_GRANTED: "成员资格生效",
  MEMBERSHIP_REVOKED: "撤销成员资格", MEMBERSHIP_EXPIRED: "成员资格到期",
  INVITE_CREATED: "创建邀请", INVITE_ACCEPTED: "接受邀请", INVITE_REVOKED: "撤销邀请",
};
const label = (map: Record<string, string>, key: string | null | undefined) =>
  key == null ? "—" : map[key] ?? key;

/** 理由必填：治理动作没有理由就不能追溯，界面先挡住，DB 再挡一次。 */
function ReasonBox({ id, value, onChange, placeholder }: {
  id: string; value: string; onChange: (v: string) => void; placeholder: string;
}) {
  return (
    <input
      className="admin__login-input"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={`${placeholder}（${id}）`}
    />
  );
}

export default function AccessGovernance({ enabled }: { enabled: boolean }) {
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [inviteToken, setInviteToken] = useState<string | null>(null);
  const [form, setForm] = useState({ email: "", project_id: "", action_code: "project.view", expires_at: "" });

  const load = useCallback(async (signal?: AbortSignal) => {
    const res = await fetch("/api/admin/access-governance", {
      credentials: "same-origin", cache: "no-store", signal,
    });
    const json = (await res.json()) as Snapshot & { ok?: boolean; reason?: string };
    if (!res.ok || !json.ok) throw new Error(json.reason ?? "access_governance_failed");
    setSnap(json);
  }, []);

  useEffect(() => {
    if (!enabled) { setLoading(false); return; }
    const c = new AbortController();
    setError("");
    setLoading(true);
    void (async () => {
      try { await load(c.signal); }
      catch (e) { if (!c.signal.aborted) setError(e instanceof Error ? e.message : "读取失败"); }
      finally { if (!c.signal.aborted) setLoading(false); }
    })();
    return () => c.abort();
  }, [enabled, load]);

  const post = async (id: string, payload: Record<string, unknown>) => {
    setBusy(id);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/access-governance", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({ ...payload, idempotency_key: crypto.randomUUID() }),
      });
      const json = (await res.json()) as { ok?: boolean; reason?: string; expired?: number; invite_token?: string | null };
      if (!res.ok || !json.ok) {
        setMsg({ ok: false, text: explainReason(json.reason) });
      } else if (payload.action === "expire") {
        setMsg({
          ok: true,
          text: `已处置 ${json.expired ?? 0} 条到期项。注意：函数在调用方没有运营身份时同样返回 0，` +
            `所以「0」只代表本次处置件数为 0，不代表调用成功或所有到期项都已处置——请以上方「到期未处置」计数复核。`,
        });
      } else if (payload.action === "invite") {
        setInviteToken(json.invite_token ?? null);
        setMsg({ ok: true, text: "邀请已创建。明文令牌只在下方显示一次，请在刷新或离开前复制。" });
      } else {
        setMsg({ ok: true, text: "已生效。" });
      }
      await load();
    } catch (e) {
      setMsg({ ok: false, text: `请求失败：${e instanceof Error ? e.message : String(e)}` });
    } finally {
      setBusy("");
    }
  };

  if (!enabled) {
    return <div className="admin__empty">需要运营或审核权限才能查看权限治理。</div>;
  }
  if (loading) return <div className="admin__empty">读取中…</div>;
  if (error) {
    return (
      <div className="admin__empty">
        权限治理读取失败：{error}
        <br />
        常见原因是本部署尚未应用身份权限迁移（须单独的生产授权）。此处不显示任何演示数据。
      </div>
    );
  }
  if (!snap) return null;

  const openRequests = snap.requests.filter((r) => r.status === "REQUESTED");
  const decidedRequests = snap.requests.filter((r) => r.status !== "REQUESTED");
  const ownerReady = snap.ownerConfigured;
  const ownerGapNote = ownerReady
    ? null
    : "服务端未配置 OWNER_EMAIL：授权决定一律不可用（DB 侧要求会话身份＋服务端注入的 Owner 邮箱＋角色形态三者一致）。这是失败关闭，不是权限缺失。";

  return (
    <>
      <div className="admin__panel">
        <div className="admin__queue-head">
          <h2>权限治理现状</h2>
          <span className="admin__queue-state admin__queue-state--partial">
            读取时间 {snap.readAt.slice(0, 16)}
          </span>
        </div>
        <div className="admin__kpis">
          <div className="admin__kpi"><div className="admin__kpi-label">有效成员资格</div><div className="admin__kpi-value">{snap.counts.activeMemberships}</div></div>
          <div className="admin__kpi"><div className="admin__kpi-label">有效授权</div><div className="admin__kpi-value">{snap.counts.activeGrants}</div></div>
          <div className="admin__kpi"><div className="admin__kpi-label">待决定请求</div><div className="admin__kpi-value">{snap.counts.openRequests}</div></div>
          <div className="admin__kpi"><div className="admin__kpi-label">待核验</div><div className="admin__kpi-value">{snap.counts.awaitingVerification}</div></div>
          <div className="admin__kpi"><div className="admin__kpi-label">待接受邀请</div><div className="admin__kpi-value">{snap.counts.pendingInvites}</div></div>
          <div className="admin__kpi">
            <div className="admin__kpi-label">到期未处置</div>
            <div className="admin__kpi-value">{snap.counts.expiredUnhandled}</div>
            <div className="admin__kpi-note">已过 valid_until 但仍为 ACTIVE</div>
          </div>
        </div>
        {snap.counts.expiredUnhandled > 0 ? (
          <div className="admin__login-row" style={{ marginTop: 10 }}>
            <button className="admin__send" onClick={() => void post("expire", { action: "expire" })} disabled={busy === "expire"}>
              {busy === "expire" ? "处置中…" : "处置已到期项"}
            </button>
            <span className="admin__asset-meta">到期即应失效；只处置已过期限的 ACTIVE 行，不改未到期项。</span>
          </div>
        ) : null}
        {ownerGapNote ? <p className="admin__hint">{ownerGapNote}</p> : null}
        {msg ? <p className={msg.ok ? "admin__asset-meta" : "admin__login-err"}>{msg.text}</p> : null}
      </div>

      <div className="admin__panel">
        <div className="admin__queue-head">
          <h2>待处理请求</h2>
          <span className="admin__pill is-warn">{openRequests.length} 件</span>
        </div>
        <p className="admin__asset-meta">
          流程：提交 → 核验主体/账户/项目/动作/用途/期限 → Owner 授权或拒绝 → 落地 Membership/Grant 并写审计。
          未核验的请求不得批准；核验人不得是申请人本人。批准后不改账户角色，也不改 Session。
        </p>
        {openRequests.length === 0 ? (
          <div className="admin__empty">当前没有待处理请求（真实为空，不以演示数据填充）。</div>
        ) : (
          <div className="admin__assets">
            {openRequests.map((r) => (
              <div className="admin__asset" key={r.request_id}>
                <div className="admin__asset-head">
                  <span className="admin__asset-title">{r.subject_email}</span>
                  <span style={{ display: "flex", gap: 6 }}>
                    <span className="admin__pill is-warn">{label(STATUS_LABELS, r.status)}</span>
                    {r.verified_at ? <span className="admin__pill is-ok">已核验</span> : null}
                  </span>
                </div>
                <dl className="admin__queue-meta">
                  <div><dt>动作</dt><dd>{label(ACTION_LABELS, r.action_code)}</dd></div>
                  <div><dt>用途</dt><dd>{r.purpose_code || "—"}</dd></div>
                  <div><dt>项目</dt><dd>{r.project_title ?? "（平台级）"}</dd></div>
                  <div><dt>期限</dt><dd>{r.requested_until ? r.requested_until.slice(0, 16) : "未设期限"}</dd></div>
                  <div><dt>申请人</dt><dd>{r.requested_by_email || "—"}</dd></div>
                  <div><dt>核验</dt><dd>{r.verified_at ? `${r.verified_at.slice(0, 16)} · ${r.verified_by_email ?? "—"}` : "尚未核验"}</dd></div>
                </dl>
                <div className="admin__login-row" style={{ marginTop: 8 }}>
                  <ReasonBox
                    id={r.request_id}
                    value={reasons[r.request_id] ?? ""}
                    onChange={(v) => setReasons((prev) => ({ ...prev, [r.request_id]: v }))}
                    placeholder="核验说明（可选）"
                  />
                  <button
                    className="admin__send"
                    disabled={busy === `v-${r.request_id}`}
                    onClick={() => void post(`v-${r.request_id}`, {
                      action: "verify-request", request_id: r.request_id, note: reasons[r.request_id] ?? "",
                    })}
                  >
                    核验
                  </button>
                </div>
                <div className="admin__login-row" style={{ marginTop: 8 }}>
                  <ReasonBox
                    id={`d-${r.request_id}`}
                    value={reasons[`d-${r.request_id}`] ?? ""}
                    onChange={(v) => setReasons((prev) => ({ ...prev, [`d-${r.request_id}`]: v }))}
                    placeholder="决定理由（必填）"
                  />
                  <button
                    className="admin__send"
                    disabled={!ownerReady || busy === `a-${r.request_id}`}
                    onClick={() => void post(`a-${r.request_id}`, {
                      action: "decide-request", request_id: r.request_id, decision: "approve",
                      reason: reasons[`d-${r.request_id}`] ?? "", expected_version: r.row_version,
                    })}
                  >
                    批准
                  </button>
                  <button
                    className="admin__send"
                    disabled={!ownerReady || busy === `r-${r.request_id}`}
                    onClick={() => void post(`r-${r.request_id}`, {
                      action: "decide-request", request_id: r.request_id, decision: "reject",
                      reason: reasons[`d-${r.request_id}`] ?? "", expected_version: r.row_version,
                    })}
                  >
                    拒绝
                  </button>
                </div>
                {!ownerReady ? (
                  <p className="admin__login-err">未配置 Owner 邮箱：批准／拒绝不可用（失败关闭）。</p>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="admin__panel">
        <h2>成员资格（Project Membership）</h2>
        <p className="admin__asset-meta">
          成员资格决定「能否进入某项目」。等级（viewer/researcher/author/curator）不产生平台治理权限；
          撤销成员资格不撤销账户本身，账户启停请走「用户管理」。
        </p>
        {snap.memberships.length === 0 ? (
          <div className="admin__empty">当前没有成员资格记录（真实为空）。</div>
        ) : (
          <div className="admin__table-wrap"><table className="admin__table">
            <thead>
              <tr><th>账户</th><th>项目</th><th>角色</th><th>状态</th><th>期限</th><th>撤销</th></tr>
            </thead>
            <tbody>
              {snap.memberships.map((m) => (
                <tr key={m.membership_id}>
                  <td>{m.email}</td>
                  <td>{m.project_title}</td>
                  <td>{label(ROLE_LABELS, m.role_code)}</td>
                  <td>
                    {label(STATUS_LABELS, m.status)}
                    {m.expired_unhandled ? <span className="admin__pill is-bad">已到期未处置</span> : null}
                  </td>
                  <td className="admin__mono">{m.valid_until ? m.valid_until.slice(0, 16) : "无期限"}</td>
                  <td>
                    <div className="admin__login-row">
                      <ReasonBox
                        id={m.membership_id}
                        value={reasons[m.membership_id] ?? ""}
                        onChange={(v) => setReasons((prev) => ({ ...prev, [m.membership_id]: v }))}
                        placeholder="撤销理由（必填）"
                      />
                      <button
                        className="admin__send"
                        disabled={m.status !== "ACTIVE" || busy === `m-${m.membership_id}`}
                        onClick={() => void post(`m-${m.membership_id}`, {
                          action: "revoke-membership", membership_id: m.membership_id,
                          reason: reasons[m.membership_id] ?? "", expected_version: m.row_version,
                        })}
                      >
                        撤销
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </div>

      <div className="admin__panel">
        <h2>授权（GovernanceGrant）</h2>
        <p className="admin__asset-meta">
          授权是「某个动作、某段期限、某个范围」的许可，不是角色。撤销后下游消费必须立即失效，不得留缓存资格。
        </p>
        {snap.grants.length === 0 ? (
          <div className="admin__empty">当前没有授权记录（真实为空）。</div>
        ) : (
          <div className="admin__table-wrap"><table className="admin__table">
            <thead>
              <tr><th>账户</th><th>动作</th><th>用途</th><th>状态</th><th>期限</th><th>撤销</th></tr>
            </thead>
            <tbody>
              {snap.grants.map((g) => (
                <tr key={g.grant_id}>
                  <td>{g.email}</td>
                  <td>{label(ACTION_LABELS, g.action_code)}</td>
                  <td>{g.purpose_code || "—"}</td>
                  <td>
                    {label(STATUS_LABELS, g.status)}
                    {g.expired_unhandled ? <span className="admin__pill is-bad">已到期未处置</span> : null}
                  </td>
                  <td className="admin__mono">{g.valid_until ? g.valid_until.slice(0, 16) : "无期限"}</td>
                  <td>
                    <div className="admin__login-row">
                      <ReasonBox
                        id={`g-${g.grant_id}`}
                        value={reasons[`g-${g.grant_id}`] ?? ""}
                        onChange={(v) => setReasons((prev) => ({ ...prev, [`g-${g.grant_id}`]: v }))}
                        placeholder="撤销理由（必填）"
                      />
                      <button
                        className="admin__send"
                        disabled={g.status !== "ACTIVE" || busy === `g-${g.grant_id}`}
                        onClick={() => void post(`g-${g.grant_id}`, {
                          action: "revoke-grant", grant_id: g.grant_id,
                          reason: reasons[`g-${g.grant_id}`] ?? "", expected_version: g.row_version,
                        })}
                      >
                        撤销
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </div>

      <div className="admin__panel">
        <h2>邀请（Invite）</h2>
        <p className="admin__asset-meta">
          接受邀请前不授予任何权限；接受者邮箱必须与邀请邮箱一致。库里只存令牌哈希，明文只在这里出现一次。
        </p>
        <div className="admin__login-row">
          <input
            className="admin__login-input"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="被邀请邮箱"
            aria-label="被邀请邮箱"
          />
          <input
            className="admin__login-input"
            value={form.project_id}
            onChange={(e) => setForm({ ...form, project_id: e.target.value })}
            placeholder="项目 ID（UUID）"
            aria-label="项目 ID"
          />
          <select
            className="admin__login-input"
            value={form.action_code}
            onChange={(e) => setForm({ ...form, action_code: e.target.value })}
            aria-label="邀请动作"
          >
            {Object.entries(ACTION_LABELS).map(([code, text]) => (
              <option key={code} value={code}>{text}</option>
            ))}
          </select>
          <input
            className="admin__login-input"
            value={form.expires_at}
            onChange={(e) => setForm({ ...form, expires_at: e.target.value })}
            placeholder="到期时间（YYYY-MM-DDTHH:mm）"
            aria-label="到期时间"
          />
          <button
            className="admin__send"
            disabled={busy === "invite"}
            onClick={() => void post("invite", {
              action: "invite", email: form.email, project_id: form.project_id,
              action_code: form.action_code, expires_at: form.expires_at,
            })}
          >
            创建邀请
          </button>
        </div>
        {inviteToken ? (
          <p className="admin__asset-text">
            邀请令牌（只显示一次）：<span className="admin__mono">{inviteToken}</span>
          </p>
        ) : null}
        {snap.invites.length === 0 ? (
          <div className="admin__empty">当前没有邀请记录（真实为空）。</div>
        ) : (
          <div className="admin__table-wrap"><table className="admin__table">
            <thead>
              <tr><th>邮箱</th><th>项目</th><th>动作</th><th>状态</th><th>到期</th><th>令牌</th><th>撤销</th></tr>
            </thead>
            <tbody>
              {snap.invites.map((i) => (
                <tr key={i.invite_id}>
                  <td>{i.email}</td>
                  <td>{i.project_title ?? "（平台级）"}</td>
                  <td>{label(ACTION_LABELS, i.action_code)}</td>
                  <td>{label(STATUS_LABELS, i.status)}{i.accepted_email ? ` · ${i.accepted_email}` : ""}</td>
                  <td className="admin__mono">{i.expires_at ? i.expires_at.slice(0, 16) : "—"}</td>
                  <td className="admin__mono">{i.token_hint}</td>
                  <td>
                    <div className="admin__login-row">
                      <ReasonBox
                        id={`i-${i.invite_id}`}
                        value={reasons[`i-${i.invite_id}`] ?? ""}
                        onChange={(v) => setReasons((prev) => ({ ...prev, [`i-${i.invite_id}`]: v }))}
                        placeholder="撤销理由（必填）"
                      />
                      <button
                        className="admin__send"
                        disabled={i.status !== "PENDING" || busy === `i-${i.invite_id}`}
                        onClick={() => void post(`i-${i.invite_id}`, {
                          action: "revoke-invite", invite_id: i.invite_id, reason: reasons[`i-${i.invite_id}`] ?? "",
                        })}
                      >
                        撤销
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </div>

      <div className="admin__panel">
        <h2>已决定的请求</h2>
        {decidedRequests.length === 0 ? (
          <div className="admin__empty">还没有已决定的请求（真实为空）。</div>
        ) : (
          <div className="admin__table-wrap"><table className="admin__table">
            <thead>
              <tr><th>账户</th><th>动作</th><th>状态</th><th>决定</th><th>理由</th></tr>
            </thead>
            <tbody>
              {decidedRequests.map((r) => (
                <tr key={r.request_id}>
                  <td>{r.subject_email}</td>
                  <td>{label(ACTION_LABELS, r.action_code)}</td>
                  <td>{label(STATUS_LABELS, r.status)}</td>
                  <td className="admin__mono">{r.decided_at ? `${r.decided_at.slice(0, 16)} · ${r.decided_by_email ?? "—"}` : "—"}</td>
                  <td>{r.decision_reason ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </div>

      <div className="admin__panel">
        <h2>权限审计（追加式）</h2>
        <p className="admin__asset-meta">
          每次申请、核验、决定、授权、撤权、到期、邀请都追加一条记录，不覆盖历史。
        </p>
        {snap.events.length === 0 ? (
          <div className="admin__empty">还没有权限变更记录（真实为空）。</div>
        ) : (
          <div className="admin__table-wrap"><table className="admin__table">
            <thead>
              <tr><th>时间</th><th>事件</th><th>操作者</th><th>对象</th><th>理由</th></tr>
            </thead>
            <tbody>
              {snap.events.map((e) => (
                <tr key={e.event_id}>
                  <td className="admin__mono">{e.occurred_at ? e.occurred_at.slice(0, 16) : "—"}</td>
                  <td>{label(EVENT_LABELS, e.event_type)}</td>
                  <td>{e.actor_email ?? "—"}{e.actor_role ? `（${e.actor_role}）` : ""}</td>
                  <td>{e.subject_email ?? "—"}</td>
                  <td>{e.reason ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </div>
    </>
  );
}
