"use client";

// 知识链资产治理（运营只读）：入库即可见。
// 覆盖来源、来源版本、原始条目、读取批次/单元、材料证据、证据指针、实体/事件/关系/变化/
// 主张修订、发现/今昔连接/开放问题、世界投影/故事种子/语料/发现路径/时空投影。
// 资格分三种如实显示：资格有效 / 签过但已失效·须重签 / 从未签发。
// 本视图不签发也不代签任何 G0—G5：签发由独立签发服务完成。

import { useCallback, useEffect, useState } from "react";

type KindCount = {
  kind: string; label: string; layer: string;
  total: number; audits: number; validObjects: number; staleObjects: number;
};
type Row = {
  kind: string; id: string; label: string; meta: string;
  qualification: "valid" | "stale" | "unsigned";
  qualificationLabel: string; auditCount: number; validGates: string[];
};
type Audit = {
  gate_code: string; result: string; decision_origin: string; consumer: string;
  signed_at: string | null; current: boolean;
  artifact_revision: string | null; live_revision: string | null;
};
type Detail = {
  kind: string; id: string; label: string; payload: unknown;
  qualification: "valid" | "stale" | "unsigned"; qualificationLabel: string;
  audits: Audit[];
};

const LAYERS = ["原始资料", "读取", "世界", "意义", "证据", "读模型"];
const PAGE = 20;

function badgeTone(q: Row["qualification"]): string {
  if (q === "valid") return "#2f7a4d";
  if (q === "stale") return "#a33";
  return "#777";
}

export default function KnowledgeChainAssets() {
  const [kinds, setKinds] = useState<KindCount[]>([]);
  const [layer, setLayer] = useState<string>(LAYERS[0]);
  const [kind, setKind] = useState<string>("");
  const [rows, setRows] = useState<Row[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [detail, setDetail] = useState<Detail | null>(null);
  const [loading, setLoading] = useState("kinds");
  const [error, setError] = useState("");

  const loadKinds = useCallback(async (signal?: AbortSignal) => {
    const res = await fetch("/api/admin/knowledge", { credentials: "same-origin", cache: "no-store", signal });
    const json = (await res.json()) as { ok?: boolean; kinds?: KindCount[]; reason?: string };
    if (!res.ok || !json.ok) throw new Error(json.reason ?? "kind_failed");
    setKinds(json.kinds ?? []);
    const first = (json.kinds ?? []).find((k) => k.layer === layer);
    setKind((old) => (old && (json.kinds ?? []).some((k) => k.kind === old) ? old : first?.kind ?? ""));
  }, [layer]);

  useEffect(() => {
    const c = new AbortController();
    setError("");
    setLoading("kinds");
    void (async () => {
      try { await loadKinds(c.signal); }
      catch (e) { if (!c.signal.aborted) setError(e instanceof Error ? e.message : "读取失败"); }
      finally { if (!c.signal.aborted) setLoading(""); }
    })();
    return () => c.abort();
  }, [loadKinds]);

  useEffect(() => {
    if (!kind) return;
    const c = new AbortController();
    setRows([]);
    setDetail(null);
    setError("");
    setLoading("rows");
    void (async () => {
      try {
        const params = new URLSearchParams({ kind, limit: String(PAGE), offset: String(offset) });
        if (query) params.set("q", query);
        const res = await fetch(`/api/admin/knowledge?${params.toString()}`, { credentials: "same-origin", cache: "no-store", signal: c.signal });
        const json = (await res.json()) as { ok?: boolean; rows?: Row[]; total?: number; reason?: string };
        if (!res.ok || !json.ok) throw new Error(json.reason ?? "rows_failed");
        if (c.signal.aborted) return;
        setRows(json.rows ?? []);
        setTotal(Number(json.total ?? 0));
      } catch (e) { if (!c.signal.aborted) setError(e instanceof Error ? e.message : "读取失败"); }
      finally { if (!c.signal.aborted) setLoading(""); }
    })();
    return () => c.abort();
  }, [kind, offset, query]);

  async function openDetail(row: Row) {
    setError("");
    setLoading("detail");
    try {
      const params = new URLSearchParams({ kind: row.kind, id: row.id });
      const res = await fetch(`/api/admin/knowledge/asset?${params.toString()}`, { credentials: "same-origin", cache: "no-store" });
      const json = (await res.json()) as { ok?: boolean; asset?: Detail; reason?: string };
      if (!res.ok || !json.ok || !json.asset) throw new Error(json.reason ?? "detail_failed");
      setDetail(json.asset);
    } catch (e) { setError(e instanceof Error ? e.message : "详情读取失败"); }
    finally { setLoading(""); }
  }

  const layerKinds = kinds.filter((k) => k.layer === layer);
  const current = kinds.find((k) => k.kind === kind);

  return (
    <div className="admin__panel">
      <h2>知识链资产（入库即可见 · 只读）</h2>
      <p className="admin__asset-text">
        这里列出所有已入库的知识资产，不论是否签发过资格。资格只有三种状态：<strong>资格有效</strong>（当前有独立签发且内容未变）、
        <strong>签过但已失效·须重签</strong>（内容或依赖变了）、<strong>从未签发</strong>。
        本视图不签发也不代签 G0—G5；签发仍由独立签发服务完成，管理界面只负责让它可查、可审、可追踪。
      </p>

      <div className="admin__tabs">
        {LAYERS.map((l) => (
          <button
            key={l}
            className={`admin__tab${layer === l ? " is-active" : ""}`}
            onClick={() => { setLayer(l); setOffset(0); setSearch(""); setQuery(""); const first = kinds.find((k) => k.layer === l); setKind(first?.kind ?? ""); }}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="admin__tabs">
        {layerKinds.map((k) => (
          <button
            key={k.kind}
            className={`admin__tab${kind === k.kind ? " is-active" : ""}`}
            onClick={() => { setKind(k.kind); setOffset(0); setSearch(""); setQuery(""); }}
          >
            {k.label} {k.total} · 有效 {k.validObjects}
          </button>
        ))}
        {layerKinds.length === 0 && loading !== "kinds" && <span className="admin__asset-meta">该层暂无资产类型。</span>}
      </div>

      {error && <p className="admin__login-err">{error}</p>}

      {current && (
        <>
          <form
            onSubmit={(e) => { e.preventDefault(); setOffset(0); setQuery(search.trim()); }}
            style={{ display: "flex", gap: 8, margin: "8px 0" }}
          >
            <input
              className="admin__login-input"
              placeholder={`在「${current.label}」里检索`}
              value={search}
              maxLength={120}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className="admin__send" type="submit" disabled={Boolean(loading)}>检索</button>
            {query && <button className="admin__send" type="button" onClick={() => { setSearch(""); setQuery(""); setOffset(0); }}>清除</button>}
          </form>
          <p className="admin__asset-meta">
            共 {total} 条 · 已签发审计 {current.audits} 条 · 当前有效对象 {current.validObjects} · 未获当前资格 {current.staleObjects}
            {query ? ` · 检索「${query}」` : ""}
          </p>

          {loading === "rows" ? (
            <div className="admin__empty">加载中…</div>
          ) : rows.length === 0 ? (
            <div className="admin__empty">{query ? "没有匹配的记录。" : "该类型暂无记录。"}</div>
          ) : (
            <div className="admin__assets">
              {rows.map((r) => (
                <div className="admin__asset" key={r.id}>
                  <div className="admin__asset-head">
                    <span className="admin__asset-title">{r.label}</span>
                    <span className="admin__badge" style={{ color: badgeTone(r.qualification), borderColor: badgeTone(r.qualification) }}>
                      {r.qualificationLabel}
                    </span>
                  </div>
                  <p className="admin__asset-meta">{r.meta}</p>
                  <p className="admin__asset-meta">
                    {r.kind} · {r.id.slice(0, 8)}
                    {r.auditCount > 0 ? ` · 有 ${r.auditCount} 条门审计` : " · 无任何门审计"}
                    {r.validGates.length > 0 ? ` · 当前有效 ${r.validGates.join("/")}` : ""}
                  </p>
                  <button className="admin__send" type="button" disabled={loading === "detail"} onClick={() => void openDetail(r)}>
                    查看全文与审计
                  </button>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <button className="admin__send" type="button" disabled={offset === 0 || Boolean(loading)} onClick={() => setOffset(Math.max(0, offset - PAGE))}>上一页</button>
            <button className="admin__send" type="button" disabled={offset + PAGE >= total || Boolean(loading)} onClick={() => setOffset(offset + PAGE)}>下一页</button>
          </div>
        </>
      )}

      {detail && (
        <div className="admin__panel">
          <h3>{detail.label}</h3>
          <p className="admin__asset-meta">
            {detail.kind} · {detail.id} · <strong>{detail.qualificationLabel}</strong>
          </p>
          <p className="admin__asset-meta">门审计 {detail.audits.length} 条（current = 是否仍随内容有效）</p>
          {detail.audits.length === 0 ? (
            <p className="admin__asset-meta">该对象从未签发过任何门：可以在知识生产中继续使用，但不能作为已签发的专业结论被消费。</p>
          ) : (
            detail.audits.map((a, i) => (
              <p className="admin__asset-meta" key={`${a.gate_code}-${a.signed_at}-${i}`}>
                {a.gate_code} · {a.result} · {a.decision_origin} · 消费方 {a.consumer} · 签署 {a.signed_at ?? "未记录"} ·{" "}
                <strong style={{ color: a.current ? "#2f7a4d" : "#a33" }}>{a.current ? "当前有效" : "已失效"}</strong>
                {a.artifact_revision && a.live_revision && a.artifact_revision !== a.live_revision
                  ? ` · 内容指纹已变（${a.artifact_revision.slice(0, 8)}→${a.live_revision.slice(0, 8)}）`
                  : ""}
              </p>
            ))
          )}
          <p className="admin__asset-meta">原始字段（未删减，只读）</p>
          <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", maxHeight: 320, overflow: "auto" }}>
            {JSON.stringify(detail.payload, null, 2)}
          </pre>
          <button className="admin__send" type="button" onClick={() => setDetail(null)}>收起详情</button>
        </div>
      )}
    </div>
  );
}
