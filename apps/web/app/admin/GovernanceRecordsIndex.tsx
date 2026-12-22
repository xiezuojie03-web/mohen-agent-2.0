"use client";

// 治理记录区的三块统一索引（H-13 遗留补齐）：跨域统一审计索引、质检报告聚合、迁移事件索引。
// 这三块都只读、都直读各域真源：
// - 合并的是「记录」，不是「责任」：门签发结论、权限变更、治理动作各自仍由责任主体作出；
// - 缺源或对当前角色不可读时如实说明，不显示成 0 件，也不用演示数据补位。
import { useCallback, useEffect, useState } from "react";

interface Entry {
  domain: string; domain_label: string; event: string; actor: string;
  object_type: string; object_id: string; state: string | null; at: string | null; ref: string;
}
interface AuditIndex {
  entries: Entry[]; counts: Record<string, number>; note: string;
}
interface Group {
  kind: string; kind_label: string; code: string; result: string | null; n: number; last_at: string | null;
}
interface QualityIndex {
  groups: Group[]; machineTotal: number; readTotal: number; failed: number; unknown: number;
  readNote: string | null; note: string;
}
interface MigrationIndex {
  available: boolean;
  entries: Array<{ version: string; name: string | null; applied_at: string | null }>;
  note: string;
}
interface Records {
  audit: AuditIndex; quality: QualityIndex; migration: MigrationIndex; readAt: string;
}
interface ActionRow {
  action_id: string; action_kind: string; task_ref: string; source_table: string; source_id: string;
  object_revision: string | null; actor_email: string | null; actor_role: string; decision_code: string | null;
  reason: string; effect_state: string; effect_note: string | null; occurred_at: string | null;
}

const ACTION_LABELS: Record<string, string> = {
  DISPATCH: "派发责任", OBSERVE: "观察", RECEIPT: "回执", REREVIEW_DECISION: "复审决定",
};
const DECISION_LABELS: Record<string, string> = {
  observe: "观察", request_evidence: "要求补证", reject_revision: "驳回修订",
  restrict_publication: "限制公开范围", stop_publication: "停止公开",
};
const EFFECT_LABELS: Record<string, string> = {
  RECORDED: "已记录", ROUTED: "已记录并派发", RECORDED_NOT_ROUTED: "已记录，业务效果未落地",
};

export default function GovernanceRecordsIndex({ enabled }: { enabled: boolean }) {
  const [data, setData] = useState<Records | null>(null);
  const [actions, setActions] = useState<ActionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (signal?: AbortSignal) => {
    const [recordsRes, actionsRes] = await Promise.all([
      fetch("/api/admin/governance/records", { credentials: "same-origin", cache: "no-store", signal }),
      fetch("/api/admin/governance/actions?limit=40", { credentials: "same-origin", cache: "no-store", signal }),
    ]);
    const json = (await recordsRes.json()) as Records & { ok?: boolean; reason?: string };
    if (!recordsRes.ok || !json.ok) throw new Error(json.reason ?? "records_failed");
    setData(json);
    const acts = (await actionsRes.json()) as { ok?: boolean; rows?: ActionRow[] };
    setActions(acts.ok ? acts.rows ?? [] : []);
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

  if (!enabled) return <div className="admin__empty">需要运营或审核权限才能查看治理记录索引。</div>;
  if (loading) return <div className="admin__empty">读取中…</div>;
  if (error) {
    return (
      <div className="admin__empty">
        治理记录索引读取失败：{error}
        <br />
        常见原因是本部署尚未应用治理动作/质控迁移（须单独的生产授权）。此处不显示任何演示数据。
      </div>
    );
  }
  if (!data) return null;

  const { audit, quality, migration } = data;

  return (
    <>
      <div className="admin__panel">
        <h2>治理动作账本（追加式）</h2>
        <p className="admin__asset-meta">
          在「待治理工作」里记录的派发／观察／回执／复审决定都落在这里。动作不改源对象状态：
          {Object.entries(EFFECT_LABELS).map(([k, v]) => `${v}（${k}）`).join(" · ")}。
        </p>
        {actions.length === 0 ? (
          <div className="admin__empty">还没有记录过治理动作（真实为空）。</div>
        ) : (
          <div className="admin__table-wrap"><table className="admin__table">
            <thead>
              <tr><th>时间</th><th>动作</th><th>任务</th><th>源表</th><th>决定</th><th>效果</th><th>理由</th><th>操作者</th></tr>
            </thead>
            <tbody>
              {actions.map((a) => (
                <tr key={a.action_id}>
                  <td className="admin__mono">{a.occurred_at ? a.occurred_at.slice(0, 16) : "—"}</td>
                  <td>{ACTION_LABELS[a.action_kind] ?? a.action_kind}</td>
                  <td className="admin__mono">{a.task_ref}</td>
                  <td className="admin__mono">{a.source_table} · {a.source_id.slice(0, 8)}</td>
                  <td>{a.decision_code ? DECISION_LABELS[a.decision_code] ?? a.decision_code : "—"}</td>
                  <td>
                    <span className={`admin__pill${a.effect_state === "RECORDED_NOT_ROUTED" ? " is-warn" : " is-ok"}`}>
                      {EFFECT_LABELS[a.effect_state] ?? a.effect_state}
                    </span>
                    {a.effect_note ? <div className="admin__asset-meta">{a.effect_note}</div> : null}
                  </td>
                  <td>{a.reason}</td>
                  <td>{a.actor_email ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </div>

      <div className="admin__panel">
        <div className="admin__queue-head">
          <h2>跨域统一审计索引</h2>
          <span className="admin__queue-state admin__queue-state--partial">读取时间 {data.readAt.slice(0, 16)}</span>
        </div>
        <p className="admin__asset-meta">
          {Object.entries(audit.counts).map(([k, n]) => `${audit.entries.find((e) => e.domain === k)?.domain_label ?? k} ${n}`).join(" · ") || "当前没有可合并的记录"}
        </p>
        {audit.entries.length === 0 ? (
          <div className="admin__empty">四个域当前都没有可合并的记录（真实为空）。</div>
        ) : (
          <div className="admin__table-wrap"><table className="admin__table">
            <thead>
              <tr><th>时间</th><th>域</th><th>事件/结论</th><th>主体</th><th>对象</th><th>域状态</th></tr>
            </thead>
            <tbody>
              {audit.entries.map((e) => (
                <tr key={`${e.domain}-${e.ref}`}>
                  <td className="admin__mono">{e.at ? e.at.slice(0, 16) : "—"}</td>
                  <td>{e.domain_label}</td>
                  <td>{e.event}</td>
                  <td>{e.actor}</td>
                  <td>{e.object_type} · <span className="admin__mono">{e.object_id.slice(0, 8)}</span></td>
                  <td className="admin__mono">{e.state ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
        <p className="admin__hint">{audit.note}</p>
      </div>

      <div className="admin__panel">
        <h2>质检报告聚合</h2>
        <p className="admin__asset-meta">
          机器检查 {quality.machineTotal} 条 · 读质量检查 {quality.readTotal} 条 ·
          失败 {quality.failed} 条 · 结果未知/待定 {quality.unknown} 条。
          计数是全量统计，不受列表上限影响。
        </p>
        {quality.readNote ? <div className="admin__empty">{quality.readNote}</div> : null}
        {quality.groups.length === 0 ? (
          <div className="admin__empty">当前没有任何检查记录（真实为空）。</div>
        ) : (
          <div className="admin__table-wrap"><table className="admin__table">
            <thead>
              <tr><th>来源</th><th>检查项/指标</th><th>结果</th><th>件数</th><th>最近一次</th></tr>
            </thead>
            <tbody>
              {quality.groups.map((g) => (
                <tr key={`${g.kind}-${g.code}-${g.result ?? ""}`}>
                  <td>{g.kind_label}</td>
                  <td className="admin__mono">{g.code}</td>
                  <td>
                    <span className={`admin__pill${g.result === "PASS" ? " is-ok" : g.result === "FAIL" ? " is-bad" : " is-warn"}`}>
                      {g.result ?? "（空）"}
                    </span>
                  </td>
                  <td><strong>{g.n}</strong></td>
                  <td className="admin__mono">{g.last_at ? g.last_at.slice(0, 16) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
        <p className="admin__hint">{quality.note}</p>
      </div>

      <div className="admin__panel">
        <h2>迁移事件索引</h2>
        {!migration.available ? (
          <div className="admin__empty">{migration.note}</div>
        ) : migration.entries.length === 0 ? (
          <div className="admin__empty">迁移账本可读，但没有任何行（真实为空）。</div>
        ) : (
          <div className="admin__table-wrap"><table className="admin__table">
            <thead><tr><th>版本</th><th>名称</th><th>应用时间</th></tr></thead>
            <tbody>
              {migration.entries.map((m) => (
                <tr key={m.version}>
                  <td className="admin__mono">{m.version}</td>
                  <td>{m.name ?? "—"}</td>
                  <td className="admin__mono">{m.applied_at ? m.applied_at.slice(0, 16) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
        <p className="admin__hint">{migration.note}</p>
      </div>
    </>
  );
}
