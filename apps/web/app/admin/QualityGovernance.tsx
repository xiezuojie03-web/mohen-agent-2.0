"use client";

// 质控与治理规则（H-13 领域）：质量规则、机审范围、升级规则、机器检查记录、读质量检查。
// 依据 G0-G5 机器门合同：`approved_machine_checks`／`escalation_rules` 必须由治理责任方签发，
// 执行方不得自行认定口径。边界：
// - 机器检查记录只能由机器执行身份写入（管理界面连该函数执行权都没有），这里只读；
// - 机器判定不是人工决定，失败项须由责任主体在各自工作面处置，管理台不代处置；
// - 没有治理依据就不签发：检查项与阈值口径属治理决定，不在界面里自定默认值。
import { useCallback, useEffect, useState } from "react";
import { explainReason } from "../../lib/admin-reason-text";

interface Rule {
  rule_id: string; rule_code: string; rule_name: string; scope_kind: string; scope_ref: string | null;
  severity: string; policy_version: string; statement: string | null; status: string;
  issued_by: string | null; issued_at: string | null; retired_at: string | null;
  retire_reason: string | null; row_version: number;
}
interface Approval {
  approval_id: string; gate_code: string; check_code: string; basis: string; status: string;
  approved_by: string | null; approved_at: string | null; valid_until: string | null;
  revoked_at: string | null; row_version: number;
}
interface Escalation {
  rule_id: string; rule_code: string; trigger_kind: string; threshold_hours: number | null;
  target_queue: string; basis: string; status: string; approved_by: string | null;
  approved_at: string | null; retired_at: string | null; row_version: number;
}
interface CheckRun {
  check_run_id: string; check_code: string; object_type: string; object_id: string;
  artifact_revision: string | null; rule_version: string; result: string;
  finding_summary: string | null; machine_identity: string;
  human_decision_ref: string | null; occurred_at: string | null;
}
interface ReadCheck {
  check_id: string; read_run_id: string | null; metric: string; population_n: number | null;
  sampled_n: number | null; error_n: number | null; actual: string | null; result: string | null;
  created_at: string | null;
}
interface Snapshot {
  rules: Rule[]; approvals: Approval[]; escalations: Escalation[]; checkRuns: CheckRun[];
  readQualityChecks: ReadCheck[];
  counts: { activeRules: number; approvedChecks: number; activeEscalations: number; checkRuns: number; readQualityRows: number };
  readQualityNote: string | null;
  ownerConfigured: boolean;
  readAt: string;
}

const SEVERITY_LABELS: Record<string, string> = { BLOCK: "阻断", WARN: "警告", INFO: "提示" };
const SCOPE_LABELS: Record<string, string> = { GLOBAL: "全局", GATE: "按门", OBJECT_TYPE: "按对象类型" };
const TRIGGER_LABELS: Record<string, string> = {
  SLA_OVERDUE: "承诺时限逾期", MACHINE_CHECK_FAILED: "机器检查失败", UNKNOWN_RESULT: "结果未知",
  DEPENDENCY_INVALIDATED: "依赖失效", RIGHTS_REVOKED: "权利撤销",
};
const QUEUE_LABELS: Record<string, string> = {
  agent: "Agent自动处理队列", owner: "Owner待决策队列",
  independent: "独立审核/专业Gate等待队列", risk: "异常与风险处理队列",
};
const STATUS_LABELS: Record<string, string> = { ACTIVE: "生效中", RETIRED: "已退休", APPROVED: "已批准", REVOKED: "已撤销" };
const label = (map: Record<string, string>, key: string | null | undefined) =>
  key == null ? "—" : map[key] ?? key;

export default function QualityGovernance({ enabled }: { enabled: boolean }) {
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [ruleForm, setRuleForm] = useState({
    rule_code: "", rule_name: "", scope_kind: "GLOBAL", scope_ref: "",
    severity: "WARN", policy_version: "", statement: "",
  });
  const [checkForm, setCheckForm] = useState({ gate_code: "", check_code: "", basis: "", valid_until: "" });
  const [escForm, setEscForm] = useState({
    rule_code: "", trigger_kind: "SLA_OVERDUE", threshold_hours: "", target_queue: "owner", basis: "",
  });

  const load = useCallback(async (signal?: AbortSignal) => {
    const res = await fetch("/api/admin/quality-governance", {
      credentials: "same-origin", cache: "no-store", signal,
    });
    const json = (await res.json()) as Snapshot & { ok?: boolean; reason?: string };
    if (!res.ok || !json.ok) throw new Error(json.reason ?? "quality_governance_failed");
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
      const res = await fetch("/api/admin/quality-governance", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({ ...payload, idempotency_key: crypto.randomUUID() }),
      });
      const json = (await res.json()) as { ok?: boolean; reason?: string };
      setMsg(res.ok && json.ok
        ? { ok: true, text: "已生效。" }
        : { ok: false, text: explainReason(json.reason) });
      await load();
    } catch (e) {
      setMsg({ ok: false, text: `请求失败：${e instanceof Error ? e.message : String(e)}` });
    } finally {
      setBusy("");
    }
  };

  if (!enabled) return <div className="admin__empty">需要运营或审核权限才能查看质控与治理规则。</div>;
  if (loading) return <div className="admin__empty">读取中…</div>;
  if (error) {
    return (
      <div className="admin__empty">
        质控与治理规则读取失败：{error}
        <br />
        常见原因是本部署尚未应用质控迁移（须单独的生产授权）。此处不显示任何演示数据。
      </div>
    );
  }
  if (!snap) return null;

  const ownerReady = snap.ownerConfigured;

  return (
    <>
      <div className="admin__panel">
        <div className="admin__queue-head">
          <h2>质控现状</h2>
          <span className="admin__queue-state admin__queue-state--partial">读取时间 {snap.readAt.slice(0, 16)}</span>
        </div>
        <div className="admin__kpis">
          <div className="admin__kpi"><div className="admin__kpi-label">生效规则</div><div className="admin__kpi-value">{snap.counts.activeRules}</div></div>
          <div className="admin__kpi"><div className="admin__kpi-label">已批准机审范围</div><div className="admin__kpi-value">{snap.counts.approvedChecks}</div></div>
          <div className="admin__kpi"><div className="admin__kpi-label">生效升级规则</div><div className="admin__kpi-value">{snap.counts.activeEscalations}</div></div>
          <div className="admin__kpi"><div className="admin__kpi-label">机器检查记录</div><div className="admin__kpi-value">{snap.counts.checkRuns}</div></div>
          <div className="admin__kpi"><div className="admin__kpi-label">读质量检查</div><div className="admin__kpi-value">{snap.counts.readQualityRows}</div></div>
        </div>
        {!ownerReady ? (
          <p className="admin__hint">
            服务端未配置 OWNER_EMAIL：规则签发、机审范围批准、升级规则签发全部不可用（失败关闭）。
            这不是权限不足，而是缺少 Owner 身份声明。
          </p>
        ) : null}
        {msg ? <p className={msg.ok ? "admin__asset-meta" : "admin__login-err"}>{msg.text}</p> : null}
        <p className="admin__asset-meta">
          机器判定不是人工决定：机审失败只代表有 Finding，能否放行仍由对应责任主体按各门规则处置。
          管理台不代处置、不代签发资格。
        </p>
      </div>
      <div className="admin__panel">
        <h2>机审范围（approved machine checks）</h2>
        <p className="admin__asset-meta">
          只有被批准的「门 + 检查项」才允许机器签发；未列出的机审不得作为通过依据。
          批准必须写依据：口径由治理责任方定，执行方不得自行认定。
        </p>
        {snap.approvals.length === 0 ? (
          <div className="admin__empty">还没有批准的机审范围（真实为空；空 = 没有机审被授权作为通过依据）。</div>
        ) : (
          <div className="admin__table-wrap"><table className="admin__table">
            <thead>
              <tr><th>门</th><th>检查项</th><th>依据</th><th>状态</th><th>批准</th><th>有效期</th><th>撤销</th></tr>
            </thead>
            <tbody>
              {snap.approvals.map((a) => (
                <tr key={a.approval_id}>
                  <td className="admin__mono">{a.gate_code}</td>
                  <td className="admin__mono">{a.check_code}</td>
                  <td>{a.basis}</td>
                  <td>{label(STATUS_LABELS, a.status)}</td>
                  <td className="admin__mono">{a.approved_at ? `${a.approved_at.slice(0, 16)} · ${a.approved_by ?? "—"}` : "—"}</td>
                  <td className="admin__mono">{a.valid_until ? a.valid_until.slice(0, 16) : "无期限"}</td>
                  <td>
                    <div className="admin__login-row">
                      <input className="admin__login-input" value={reasons[`a-${a.approval_id}`] ?? ""}
                        onChange={(e) => setReasons((p) => ({ ...p, [`a-${a.approval_id}`]: e.target.value }))}
                        placeholder="撤销理由" aria-label="撤销理由" />
                      <button className="admin__send"
                        disabled={!ownerReady || a.status !== "APPROVED" || busy === `a-${a.approval_id}`}
                        onClick={() => void post(`a-${a.approval_id}`, {
                          action: "revoke-check", approval_id: a.approval_id,
                          reason: reasons[`a-${a.approval_id}`] ?? "", expected_version: a.row_version,
                        })}>
                        撤销
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
        <div className="admin__sub-panel">
          <h3>批准机审范围（Owner）</h3>
          <div className="admin__login-row">
            <input className="admin__login-input" value={checkForm.gate_code}
              onChange={(e) => setCheckForm({ ...checkForm, gate_code: e.target.value })}
              placeholder="门编码（G0—G5）" aria-label="门编码" />
            <input className="admin__login-input" value={checkForm.check_code}
              onChange={(e) => setCheckForm({ ...checkForm, check_code: e.target.value })}
              placeholder="检查项编码" aria-label="检查项编码" />
            <input className="admin__login-input" value={checkForm.basis}
              onChange={(e) => setCheckForm({ ...checkForm, basis: e.target.value })}
              placeholder="治理依据（必填）" aria-label="治理依据" />
            <input className="admin__login-input" value={checkForm.valid_until}
              onChange={(e) => setCheckForm({ ...checkForm, valid_until: e.target.value })}
              placeholder="有效期（可空，YYYY-MM-DDTHH:mm）" aria-label="有效期" />
            <button className="admin__send" disabled={!ownerReady || busy === "approve-check"}
              onClick={() => void post("approve-check", { action: "approve-check", ...checkForm, scope: {} })}>
              批准
            </button>
          </div>
        </div>
      </div>
      <div className="admin__panel">
        <h2>机器检查记录（只读）</h2>
        <p className="admin__asset-meta">
          这些记录只能由机器执行身份写入，管理界面没有写入权限，因此这里不能手填任何「检查结果」。
          「人工决定」列为空表示尚无人工处置：机器判定不构成人工决定。
        </p>
        {snap.checkRuns.length === 0 ? (
          <div className="admin__empty">还没有机器检查记录（真实为空）。</div>
        ) : (
          <div className="admin__table-wrap"><table className="admin__table">
            <thead>
              <tr><th>时间</th><th>检查项</th><th>对象</th><th>结果</th><th>规则版本</th><th>机器身份</th><th>人工决定</th></tr>
            </thead>
            <tbody>
              {snap.checkRuns.map((c) => (
                <tr key={c.check_run_id}>
                  <td className="admin__mono">{c.occurred_at ? c.occurred_at.slice(0, 16) : "—"}</td>
                  <td className="admin__mono">{c.check_code}</td>
                  <td>{c.object_type} · <span className="admin__mono">{c.object_id.slice(0, 8)}</span></td>
                  <td>
                    <span className={`admin__pill${c.result === "PASS" ? " is-ok" : c.result === "FAIL" ? " is-bad" : " is-warn"}`}>
                      {c.result}
                    </span>
                  </td>
                  <td className="admin__mono">{c.rule_version}</td>
                  <td>{c.machine_identity}</td>
                  <td>{c.human_decision_ref ? c.human_decision_ref.slice(0, 8) : "尚无"}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </div>
      <div className="admin__panel">
        <h2>读质量检查（既有真源，只读）</h2>
        {snap.readQualityNote ? (
          <div className="admin__empty">{snap.readQualityNote}</div>
        ) : snap.readQualityChecks.length === 0 ? (
          <div className="admin__empty">还没有读质量检查记录（真实为空）。</div>
        ) : (
          <div className="admin__table-wrap"><table className="admin__table">
            <thead>
              <tr><th>时间</th><th>指标</th><th>总体</th><th>抽样</th><th>错误</th><th>实际</th><th>结果</th></tr>
            </thead>
            <tbody>
              {snap.readQualityChecks.map((c) => (
                <tr key={c.check_id}>
                  <td className="admin__mono">{c.created_at ? c.created_at.slice(0, 16) : "—"}</td>
                  <td>{c.metric}</td>
                  <td>{c.population_n ?? "—"}</td>
                  <td>{c.sampled_n ?? "—"}</td>
                  <td>{c.error_n ?? "—"}</td>
                  <td className="admin__mono">{c.actual ?? "—"}</td>
                  <td>{c.result ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </div>
      <div className="admin__panel">
        <h2>Finding（位置、严重性、证据、机器解释）</h2>
        <p className="admin__asset-meta">
          §3.6 顺序：CheckRun 与 QualityReport 之后是 Finding。Finding 尚无独立读模型（H-13），
          机器解释与人工处置不得合并，因此本区不列 Finding 明细，也不生成综合质量分或通过率。
          可追溯证据只来自上方「机器检查记录」与「读质量检查」的真实行。
        </p>
        <div className="admin__empty">
          未接入：Finding 对象读取服务（H-13）。不以统计数字替代 Finding 证据，也不把机器判定写成人工结论。
        </div>
      </div>
      <div className="admin__panel">
        <h2>质量规则</h2>
        <p className="admin__asset-meta">
          规则由治理责任方签发，写明范围、严重度与政策版本。规则本身不改变任何对象状态，只是判定口径。
        </p>
        {snap.rules.length === 0 ? (
          <div className="admin__empty">还没有质量规则（真实为空）。</div>
        ) : (
          <div className="admin__table-wrap"><table className="admin__table">
            <thead>
              <tr><th>编码</th><th>名称</th><th>范围</th><th>严重度</th><th>政策版本</th><th>状态</th><th>签发</th><th>退休</th></tr>
            </thead>
            <tbody>
              {snap.rules.map((r) => (
                <tr key={r.rule_id}>
                  <td className="admin__mono">{r.rule_code}</td>
                  <td>{r.rule_name}</td>
                  <td>{label(SCOPE_LABELS, r.scope_kind)}{r.scope_ref ? ` · ${r.scope_ref}` : ""}</td>
                  <td>{label(SEVERITY_LABELS, r.severity)}</td>
                  <td className="admin__mono">{r.policy_version}</td>
                  <td>{label(STATUS_LABELS, r.status)}</td>
                  <td className="admin__mono">{r.issued_at ? `${r.issued_at.slice(0, 16)} · ${r.issued_by ?? "—"}` : "—"}</td>
                  <td>
                    <div className="admin__login-row">
                      <input
                        className="admin__login-input"
                        value={reasons[r.rule_id] ?? ""}
                        onChange={(e) => setReasons((p) => ({ ...p, [r.rule_id]: e.target.value }))}
                        placeholder="退休理由"
                        aria-label="退休理由"
                      />
                      <button
                        className="admin__send"
                        disabled={!ownerReady || r.status !== "ACTIVE" || busy === `r-${r.rule_id}`}
                        onClick={() => void post(`r-${r.rule_id}`, {
                          action: "retire-rule", rule_id: r.rule_id,
                          reason: reasons[r.rule_id] ?? "", expected_version: r.row_version,
                        })}
                      >
                        退休
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
        <div className="admin__sub-panel">
          <h3>签发新规则（Owner）</h3>
          <div className="admin__login-row">
            <input className="admin__login-input" value={ruleForm.rule_code}
              onChange={(e) => setRuleForm({ ...ruleForm, rule_code: e.target.value })}
              placeholder="规则编码" aria-label="规则编码" />
            <input className="admin__login-input" value={ruleForm.rule_name}
              onChange={(e) => setRuleForm({ ...ruleForm, rule_name: e.target.value })}
              placeholder="规则名称" aria-label="规则名称" />
            <select className="admin__login-input" value={ruleForm.scope_kind}
              onChange={(e) => setRuleForm({ ...ruleForm, scope_kind: e.target.value })} aria-label="适用范围">
              {Object.entries(SCOPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <input className="admin__login-input" value={ruleForm.scope_ref}
              onChange={(e) => setRuleForm({ ...ruleForm, scope_ref: e.target.value })}
              placeholder="范围引用（按门/按类型时填）" aria-label="范围引用" />
            <select className="admin__login-input" value={ruleForm.severity}
              onChange={(e) => setRuleForm({ ...ruleForm, severity: e.target.value })} aria-label="严重度">
              {Object.entries(SEVERITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <input className="admin__login-input" value={ruleForm.policy_version}
              onChange={(e) => setRuleForm({ ...ruleForm, policy_version: e.target.value })}
              placeholder="政策版本" aria-label="政策版本" />
            <input className="admin__login-input" value={ruleForm.statement}
              onChange={(e) => setRuleForm({ ...ruleForm, statement: e.target.value })}
              placeholder="规则原文（可空）" aria-label="规则原文" />
            <button className="admin__send" disabled={!ownerReady || busy === "issue-rule"}
              onClick={() => void post("issue-rule", { action: "issue-rule", ...ruleForm,
                scope_ref: ruleForm.scope_ref, statement: ruleForm.statement })}>
              签发
            </button>
          </div>
        </div>
      </div>
      <div className="admin__panel">
        <h2>升级规则</h2>
        <p className="admin__asset-meta">
          升级规则把「什么情况、超多久」转到哪个队列写清楚。阈值属治理决定：留空即「不按小时计时」，不要用猜测值填。
        </p>
        {snap.escalations.length === 0 ? (
          <div className="admin__empty">还没有升级规则（真实为空）。</div>
        ) : (
          <div className="admin__table-wrap"><table className="admin__table">
            <thead>
              <tr><th>编码</th><th>触发</th><th>阈值（小时）</th><th>目标队列</th><th>依据</th><th>状态</th><th>退休</th></tr>
            </thead>
            <tbody>
              {snap.escalations.map((e) => (
                <tr key={e.rule_id}>
                  <td className="admin__mono">{e.rule_code}</td>
                  <td>{label(TRIGGER_LABELS, e.trigger_kind)}</td>
                  <td>{e.threshold_hours == null ? "不计时" : e.threshold_hours}</td>
                  <td>{label(QUEUE_LABELS, e.target_queue)}</td>
                  <td>{e.basis}</td>
                  <td>{label(STATUS_LABELS, e.status)}</td>
                  <td>
                    <div className="admin__login-row">
                      <input className="admin__login-input" value={reasons[`e-${e.rule_id}`] ?? ""}
                        onChange={(ev) => setReasons((p) => ({ ...p, [`e-${e.rule_id}`]: ev.target.value }))}
                        placeholder="退休理由" aria-label="退休理由" />
                      <button className="admin__send"
                        disabled={!ownerReady || e.status !== "ACTIVE" || busy === `e-${e.rule_id}`}
                        onClick={() => void post(`e-${e.rule_id}`, {
                          action: "retire-escalation", rule_id: e.rule_id,
                          reason: reasons[`e-${e.rule_id}`] ?? "", expected_version: e.row_version,
                        })}>
                        退休
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
        <div className="admin__sub-panel">
          <h3>签发升级规则（Owner）</h3>
          <div className="admin__login-row">
            <input className="admin__login-input" value={escForm.rule_code}
              onChange={(e) => setEscForm({ ...escForm, rule_code: e.target.value })}
              placeholder="规则编码" aria-label="规则编码" />
            <select className="admin__login-input" value={escForm.trigger_kind}
              onChange={(e) => setEscForm({ ...escForm, trigger_kind: e.target.value })} aria-label="触发类型">
              {Object.entries(TRIGGER_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <input className="admin__login-input" value={escForm.threshold_hours}
              onChange={(e) => setEscForm({ ...escForm, threshold_hours: e.target.value })}
              placeholder="阈值小时（留空=不计时）" aria-label="阈值小时" />
            <select className="admin__login-input" value={escForm.target_queue}
              onChange={(e) => setEscForm({ ...escForm, target_queue: e.target.value })} aria-label="目标队列">
              {Object.entries(QUEUE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <input className="admin__login-input" value={escForm.basis}
              onChange={(e) => setEscForm({ ...escForm, basis: e.target.value })}
              placeholder="治理依据（必填）" aria-label="治理依据" />
            <button className="admin__send" disabled={!ownerReady || busy === "issue-escalation"}
              onClick={() => void post("issue-escalation", {
                action: "issue-escalation", ...escForm,
                threshold_hours: escForm.threshold_hours === "" ? null : Number(escForm.threshold_hours),
              })}>
              签发
            </button>
          </div>
        </div>
      </div>
      <div className="admin__panel">
        <h2>人工处置与复核（责任主体、理由、回执）</h2>
        <p className="admin__asset-meta">
          §3.6 末段：人工追加处置必须写明责任主体与理由，并取得持久化回执；没有回执不显示成功，
          也不以界面按钮代替治理决定。规则与机审范围由 Owner 签发／撤销，处置本身仍走各责任主体的服务。
        </p>
        <div className="admin__empty">
          未接入：人工处置回执链路（H-13）。本页不提供「标记已处理」「判定通过」一类按钮。
        </div>
      </div>
    </>
  );
}
