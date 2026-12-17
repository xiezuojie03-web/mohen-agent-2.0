"use client";

// 签核总览（运营只读）：全部门审计都在这里，包括机器签发与历史无身份记录。
// 判定只认内容绑定：`current` = 该签发所指内容仍是当前内容；内容一变即失效，不按日历过期。
// 「到期日」只做记录展示：长期资格显示复审依据，写了日期的显示日期，日期过了也不产生失效。
// 本视图不签发、不撤回任何门。

import { useCallback, useEffect, useRef, useState } from "react";

type Audit = {
  audit_id: string;
  gate_code: string;
  object_type: string;
  object_label: string;
  object_id: string;
  result: string;
  decision_origin: string;
  consumer: string | null;
  signed_at: string | null;
  signer_identity: string | null;
  signer_email: string | null;
  signer_kind: "machine" | "human" | "unknown";
  current: boolean;
  content_moved: boolean | null;
  long_term: boolean;
  valid_until: string | null;
  invalid_reason: "content_changed" | "other" | null;
  recorded_at: string | null;
  bound_work_title: string | null;
};
type Summary = { gate_code: string; decision_origin: string; consumer: string | null; n: number; current: number };

const GATES = ["G0", "G1", "G2", "G3", "G4", "G5"];
const ORIGINS: Array<{ key: string; label: string }> = [
  { key: "", label: "全部来源" },
  { key: "independent_gate", label: "独立签发" },
  { key: "legacy_untrusted", label: "历史无身份" },
];
const CONSUMERS: Array<{ key: string; label: string }> = [
  { key: "", label: "全部消费方" },
  { key: "producer", label: "生产" },
  { key: "watch", label: "观看" },
  { key: "visual_stage", label: "视觉舞台" },
  { key: "agent", label: "智能体" },
];
const PAGE = 30;

function signerLabel(a: Audit): string {
  // 身份串是数据库身份名，长且技术味重；有账号邮箱时以邮箱为准，既短又能追到人。
  if (a.signer_kind === "machine") return `机器 · ${a.signer_email ?? a.signer_identity ?? ""}`.trim();
  if (a.signer_kind === "human") return `人工 · ${a.signer_email ?? a.signer_identity ?? ""}`.trim();
  return "无身份记录（历史行）";
}

/** 解析库内 text 时间戳：Postgres 会给出 `+00` 这种两位时区偏移，`Date.parse` 直接不认。 */
function parseDbTime(value: string): number {
  const m = value.trim().replace(" ", "T")
    .match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?)(?:([+-])(\d{2})(?::?(\d{2}))?)?$/);
  if (!m) return NaN;
  if (!m[2]) return Date.parse(`${m[1]}Z`);
  return Date.parse(`${m[1]}${m[2]}${m[3]}:${m[4] ?? "00"}`);
}

/** 到期日是否已过：只用于提示「此日期不再触发失效」，不参与任何判定。 */
function isPastDate(value: string): boolean {
  const t = parseDbTime(value);
  return Number.isFinite(t) && t < Date.now();
}

export default function GovernanceLedger() {
  const [gate, setGate] = useState("");
  const [origin, setOrigin] = useState("");
  const [consumer, setConsumer] = useState("");
  const [onlyCurrent, setOnlyCurrent] = useState(false);
  const [rows, setRows] = useState<Audit[]>([]);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState<Summary[]>([]);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // 用 ref 记「聚合是否已取」：放进 load 的依赖会让首屏多打一次请求（取自更新又触发重取）。
  const summaryLoaded = useRef(false);

  const load = useCallback(async (signal?: AbortSignal) => {
    const params = new URLSearchParams({ limit: String(PAGE), offset: String(offset) });
    if (gate) params.set("gate", gate);
    if (origin) params.set("origin", origin);
    if (consumer) params.set("consumer", consumer);
    if (onlyCurrent) params.set("current", "1");
    // 聚合与筛选无关：只在第一次读取时取，翻页与筛选不再重复算同一批聚合。
    if (!summaryLoaded.current) params.set("summary", "1");
    const res = await fetch(`/api/admin/governance/audits?${params.toString()}`, {
      credentials: "same-origin", cache: "no-store", signal,
    });
    const json = (await res.json()) as { ok?: boolean; total?: number; rows?: Audit[]; summary?: Summary[]; reason?: string };
    if (!res.ok || !json.ok) throw new Error(json.reason ?? "audits_failed");
    setTotal(Number(json.total ?? 0));
    setRows(json.rows ?? []);
    if (json.summary) { summaryLoaded.current = true; setSummary(json.summary); }
  }, [gate, origin, consumer, onlyCurrent, offset]);

  useEffect(() => {
    const c = new AbortController();
    setError("");
    setLoading(true);
    void (async () => {
      try { await load(c.signal); }
      catch (e) { if (!c.signal.aborted) setError(e instanceof Error ? e.message : "读取失败"); }
      finally { if (!c.signal.aborted) setLoading(false); }
    })();
    return () => c.abort();
  }, [load]);

  const agg = {
    audits: summary.reduce((s, x) => s + x.n, 0),
    current: summary.reduce((s, x) => s + x.current, 0),
    independent: summary.filter((x) => x.decision_origin === "independent_gate").reduce((s, x) => s + x.n, 0),
    legacy: summary.filter((x) => x.decision_origin === "legacy_untrusted").reduce((s, x) => s + x.n, 0),
  };

  return (
    <>
      <div className="admin__stat-grid">
        <div className="admin__stat">
          <div className="admin__stat-label">签发总量</div>
          <div className="admin__stat-value">{agg.audits}</div>
          <div className="admin__stat-note">六门累计审计行</div>
        </div>
        <div className="admin__stat">
          <div className="admin__stat-label">当前有效</div>
          <div className="admin__stat-value">{agg.current}</div>
          <div className="admin__stat-note">内容未变、依赖未断</div>
        </div>
        <div className="admin__stat">
          <div className="admin__stat-label">独立签发</div>
          <div className="admin__stat-value">{agg.independent}</div>
          <div className="admin__stat-note">独立签发服务/身份</div>
        </div>
        <div className="admin__stat">
          <div className="admin__stat-label">历史无身份</div>
          <div className="admin__stat-value">{agg.legacy}</div>
          <div className="admin__stat-note">legacy_untrusted，不计为合格</div>
        </div>
      </div>

      <div className="admin__filters">
        <select className="admin__select" value={gate} onChange={(e) => { setGate(e.target.value); setOffset(0); }}>
          <option value="">全部门</option>
          {GATES.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
        <select className="admin__select" value={origin} onChange={(e) => { setOrigin(e.target.value); setOffset(0); }}>
          {ORIGINS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
        </select>
        <select className="admin__select" value={consumer} onChange={(e) => { setConsumer(e.target.value); setOffset(0); }}>
          {CONSUMERS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
        </select>
        <label className="admin__check">
          <input type="checkbox" checked={onlyCurrent} onChange={(e) => { setOnlyCurrent(e.target.checked); setOffset(0); }} />
          只看当前有效
        </label>
      </div>

      {error && <p className="admin__login-err">{error}</p>}
      <p className="admin__asset-meta">匹配 {total} 条 · 第 {offset + 1}–{Math.min(offset + PAGE, total)} 条</p>

      {loading ? (
        <div className="admin__empty">加载中…</div>
      ) : rows.length === 0 ? (
        <div className="admin__empty">没有匹配的签发记录。</div>
      ) : (
        <div className="admin__table-wrap">
          <table className="admin__table">
            <thead>
              <tr>
                <th>门</th>
                <th>对象</th>
                <th>绑定作品</th>
                <th>签发来源</th>
                <th>签发身份</th>
                <th>消费方</th>
                <th>签署时间</th>
                <th>到期日（仅记录）</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.audit_id}>
                  <td><strong>{a.gate_code}</strong></td>
                  <td>
                    {a.object_label}
                    <span className="admin__mono">{a.object_id.slice(0, 8)}</span>
                  </td>
                  <td>{a.bound_work_title ? `《${a.bound_work_title.slice(0, 18)}》` : "—"}</td>
                  <td>
                    <span className={`admin__pill${a.decision_origin === "independent_gate" ? " is-ok" : " is-warn"}`}>
                      {a.decision_origin === "independent_gate" ? "独立签发" : "历史无身份"}
                    </span>
                  </td>
                  <td>{signerLabel(a)}</td>
                  <td>{a.consumer ?? "—"}</td>
                  <td className="admin__mono">
                    {a.recorded_at ? a.recorded_at.slice(0, 19) : "—"}
                    {a.recorded_at && !a.signed_at ? <span className="admin__stat-note">（记录时间，无签署时间）</span> : null}
                  </td>
                  <td>
                    {a.long_term ? (
                      <>
                        长期
                        <span className="admin__stat-note">（按五类复审条件）</span>
                      </>
                    ) : a.valid_until ? (
                      <>
                        <span className="admin__mono">{a.valid_until.slice(0, 19)}</span>
                        {isPastDate(a.valid_until) ? <span className="admin__stat-note">已过 · 不据此失效</span> : null}
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>
                    {a.current ? (
                      <span className="admin__pill is-ok">当前有效</span>
                    ) : a.decision_origin === "legacy_untrusted" ? (
                      <span className="admin__pill is-warn">历史行 · 不计合格</span>
                    ) : a.invalid_reason === "content_changed" ? (
                      <span className="admin__pill is-bad">内容已变</span>
                    ) : (
                      <span className="admin__pill is-bad">已失效 · 依赖/撤权/绑定</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="admin__filters">
        <button className="admin__send" type="button" disabled={offset === 0 || loading} onClick={() => setOffset(Math.max(0, offset - PAGE))}>上一页</button>
        <button className="admin__send" type="button" disabled={offset + PAGE >= total || loading} onClick={() => setOffset(offset + PAGE)}>下一页</button>
      </div>
    </>
  );
}
