"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { PublishedWork } from "../../lib/publication";
import type { Beat } from "../../lib/studio-creation";
import { WATCH_ENTRY_FROM_LABELS, type WatchEntry } from "../../lib/watch-entry";
import { WATCH_PROGRESS_DEFAULT_SCOPE, buildWatchProgressPayload, buildWatchSessionEndPayload, decideWatchRestore, newWatchIdempotencyKey, resolveRestoredChapter } from "../../lib/watch-progress";
import { countWorkBeats, startWatchExploreHandoff } from "../../lib/watch-explore-handoff";
import { notifyWorkfaceContextChange, registerWorkfaceAdapterIfAbsent, unregisterWorkfaceAdapter } from "../lib/mohen/adapter-contract";
import { subscribeLiveTaskState } from "../lib/mohen/live-task-store";
import { isDemoMode, subscribeDemoSession } from "../lib/mohen/demo/demo-session";
import WatchDemoGallery from "./WatchDemoGallery";
import WatchWorld from "./components/WatchWorld";
import { toLiveWorkViewModel } from "../lib/watch/watch-view-model";

function parseBeats(content: string): Beat[] {
  try {
    const c = JSON.parse(content || "{}") as { beats?: Beat[] };
    return Array.isArray(c.beats) ? c.beats.filter((beat): beat is Beat => Boolean(beat && typeof beat.title === "string" && typeof beat.narration === "string")) : [];
  } catch {
    return [];
  }
}

/** 作品修订里逐件已核权利的真实媒体（由服务端 /api/works/media 供图）。 */
type WorkMedia = {
  asset_id: string;
  kind?: string;
  title?: string;
  license?: string;
  rights_status?: string;
  src?: string;
  caption?: string;
  provenance?: Record<string, unknown>;
};

function parseMedia(content: string): WorkMedia[] {
  try {
    const c = JSON.parse(content || "{}") as { media?: unknown };
    if (!Array.isArray(c.media)) return [];
    return c.media.filter((item): item is WorkMedia => {
      if (!item || typeof item !== "object") return false;
      const m = item as WorkMedia;
      return typeof m.asset_id === "string" && m.asset_id.length > 0
        && typeof m.src === "string" && m.src === `/api/works/media/${m.asset_id}`
        && typeof m.license === "string" && m.license.trim().length > 0
        && m.rights_status === "cleared";
    });
  } catch {
    return [];
  }
}

/** 只展示库里确实提供了的字段，缺失即不显示（不补默认、不编造）。 */
function mediaEvidence(media: WorkMedia): Array<{ label: string; value: string; href?: string }> {
  const p = (media.provenance ?? {}) as Record<string, unknown>;
  const text = (key: string) => {
    const value = p[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
    return "";
  };
  const url = text("source_url");
  const rows = [
    { label: "书名", value: text("work_title") },
    { label: "版本", value: text("edition") },
    { label: "馆藏号", value: text("catalog_no") },
    { label: "页码", value: text("page_no") ? `第 ${text("page_no")} 页` : "" },
    { label: "藏地", value: text("held_by") },
    { label: "授权", value: media.license ?? "" },
    { label: "原件指纹", value: text("content_sha256") ? `SHA-256 ${text("content_sha256")}` : "" },
    { label: "来源", value: url, href: /^https?:\/\//.test(url) ? url : undefined },
  ];
  return rows.filter(row => row.value);
}

function formatTimecode(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return "时码未提供";
  const totalSec = Math.round(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// 每章停留时长（毫秒）：优先用相邻章节时码差，否则固定 8 秒
function beatDuration(beats: Beat[], index: number): number {
  const cur = beats[index]?.directorTimecodeMs ?? 0;
  const next = beats[index + 1]?.directorTimecodeMs;
  if (typeof next === "number" && next > cur) return next - cur;
  return 8000;
}

function WatchLiveGallery({ entry }: { entry?: WatchEntry }) {
  const [works, setWorks] = useState<PublishedWork[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [reload, setReload] = useState(0);
  const [selected, setSelected] = useState<PublishedWork | null>(null);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const [sidePanel, setSidePanel] = useState<"overview" | "explore" | "references" | "evidence">("overview");
  // C-03 / WAT-012：仅用户显式点击发起 WATCH→EXP 最小交接；重取资格失败或撤权时留在原作品原章节。
  const [handoffBusy, setHandoffBusy] = useState(false);
  const [handoffError, setHandoffError] = useState<string | null>(null);
  // C-02/C-03 入口引用：URL 参数不是授权凭证。首次合格目录读取后按精确 work/revision 匹配，
  // 匹配不到即失败关闭；只展示经过安全检查的返回锚点。
  const [entryFailed, setEntryFailed] = useState(false);
  const [entryContext, setEntryContext] = useState<{ from: string; returnAnchor: string | null } | null>(null);
  const entryConsumedRef = useRef(false);
  const chapterAppliedRef = useRef(false);
  // WAT-010：用户已手动切章/翻页时，迟到的恢复响应不得覆盖当前章节。
  const manualChapterRef = useRef(false);
  // API-081 观看进度：本人 + 精确作品修订 + 设备作用域；先恢复后保存，未经恢复完成不写回以免覆盖已存进度。
  const [progressState, setProgressState] = useState<"restoring" | "ready" | "guest" | "failed">("restoring");
  const [progressNotice, setProgressNotice] = useState("");
  const progressHydratedRef = useRef("");
  // WAT-017 / WAT-019：行版本用于 CAS 与 END_SESSION；结束本次体验只由用户显式点击触发，不等同作品完成。
  const [sessionEnded, setSessionEnded] = useState(false);
  const [sessionBusy, setSessionBusy] = useState(false);
  const sessionVersionRef = useRef<number | null>(null);

  // C-06 适配器V2：WATCH 只向唯一墨痕宿主提供最小情境（含当前已发布作品的精确 typed ref）与返回锚点；
  // 真实协作动作接线授权前 getAllowedActions 为诚实空列表，不产生事件/回执。
  const currentRef = useRef(current);
  currentRef.current = current;
  const playingRef = useRef(playing);
  playingRef.current = playing;
  useEffect(() => {
    registerWorkfaceAdapterIfAbsent({
      id: "watch",
      label: "观看 WATCH",
      getContext: () => {
        const work = selectedRef.current;
        return {
          surface: "watch",
          label: "观看 WATCH",
          typedObjectRefs: work
            ? [{ dataMode: "LIVE" as const, type: "work" as const, id: work.work_id, revision: work.revision_id, sourceSurface: "watch" }]
            : [],
          intent: playingRef.current ? "watching" : "browsing_work",
          purpose: "watch_published_work",
          scope: [],
          returnAnchor: work
            ? { surface: "watch", path: `/watch?work=${encodeURIComponent(work.work_id)}&revision=${encodeURIComponent(work.revision_id)}`, viewKey: String(currentRef.current) }
            : { surface: "watch", path: "/watch" },
          updatedAt: new Date().toISOString(),
        };
      },
      getAllowedActions: () => [],
      getReturnAnchor: () => (selectedRef.current
        ? {
            surface: "watch",
            path: `/watch?work=${encodeURIComponent(selectedRef.current.work_id)}&revision=${encodeURIComponent(selectedRef.current.revision_id)}`,
            viewKey: String(currentRef.current),
          }
        : { surface: "watch", path: "/watch" }),
      subscribeTaskState: (listener) => subscribeLiveTaskState(listener),
    });
    return () => unregisterWorkfaceAdapter("watch");
  }, []);

  const selectedRef = useRef(selected);
  selectedRef.current = selected;
  // 作品/章节/播放状态变化通知宿主重读情境；不产生事件或回执。
  useEffect(() => {
    notifyWorkfaceContextChange();
  }, [selected?.work_id, selected?.revision_id, current, playing]);
  const requestVersion = useRef(0);

  // Recheck current server eligibility before further consumption. Polling bounds
  // detection to 15s plus request time; it cannot erase bytes already delivered.
  const revalidate = useCallback(async (target?: PublishedWork) => {
    if (isDemoMode()) return null;
    const version = ++requestVersion.current;
    try {
      const response = await fetch("/api/works/published", { cache: "no-store", signal: AbortSignal.timeout(10_000) });
      if (!response.ok) throw new Error("catalogue_unavailable");
      const json = await response.json() as { works?: PublishedWork[] };
      if (!Array.isArray(json.works) || json.works.some(work => !work ||
        typeof work.work_id !== "string" || typeof work.revision_id !== "string" ||
        typeof work.title !== "string" || typeof work.content !== "string")) throw new Error("catalogue_invalid");
      if (version !== requestVersion.current) return null;
      const previous = target ?? selectedRef.current;
      let next = previous ? json.works.find(work => work.work_id === previous.work_id && work.revision_id === previous.revision_id) ?? null : null;
      // typed ref 入口：仅在首次读取时匹配一次；参数不得绕过资格（只从合格目录里找）。
      if (!entryConsumedRef.current && entry?.workId) {
        entryConsumedRef.current = true;
        const match = json.works.find(work =>
          work.work_id === entry.workId && (!entry.revisionId || work.revision_id === entry.revisionId));
        if (match) {
          next = match;
          setEntryContext(entry.from ? { from: WATCH_ENTRY_FROM_LABELS[entry.from], returnAnchor: entry.returnAnchor } : null);
        } else {
          setEntryFailed(true);
          setEntryContext(null);
        }
      }
      setWorks(json.works);
      setSelected(next);
      selectedRef.current = next;
      setLoadFailed(false);
      if (!next) { setPlaying(false); setCurrent(0); }
      return next;
    } catch {
      if (version === requestVersion.current) {
        setWorks([]); setSelected(null); selectedRef.current = null;
        setPlaying(false); setCurrent(0); setLoadFailed(true);
      }
      return null;
    } finally {
      if (version === requestVersion.current) setLoading(false);
    }
  }, [entry]);

  useEffect(() => {
    setLoading(true);
    void revalidate();
    const timer = window.setInterval(() => { if (!document.hidden) void revalidate(); }, 15_000);
    const resume = () => { if (!document.hidden) void revalidate(); };
    window.addEventListener("focus", resume);
    window.addEventListener("pageshow", resume);
    document.addEventListener("visibilitychange", resume);
    return () => {
      ++requestVersion.current;
      window.clearInterval(timer);
      window.removeEventListener("focus", resume);
      window.removeEventListener("pageshow", resume);
      document.removeEventListener("visibilitychange", resume);
    };
  }, [reload, revalidate]);

  const selectedContent = selected?.content;
  const beats = useMemo(() => selectedContent ? parseBeats(selectedContent) : [], [selectedContent]);
  const media = useMemo(() => selectedContent ? parseMedia(selectedContent) : [], [selectedContent]);

  // 切换作品时重置进度
  useEffect(() => {
    setCurrent(0);
    setPlaying(false);
    chapterAppliedRef.current = false;
    manualChapterRef.current = false;
    setProgressNotice("");
    setSessionEnded(false);
    sessionVersionRef.current = null;
  }, [selected?.work_id, selected?.revision_id]);

  // API-081：按 本人 + 精确作品修订 + device_scope 读取已存进度；未登录仅当前页面有效，不写共享记录。
  useEffect(() => {
    if (!selected || beats.length === 0) return;
    const workId = selected.work_id;
    const revisionId = selected.revision_id;
    const key = `${workId}:${revisionId}`;
    let cancelled = false;
    progressHydratedRef.current = "";
    setProgressState("restoring");
    const hasEntryChapter = Boolean(
      entry?.chapter != null && entry?.workId === workId && entryConsumedRef.current && !entryFailed,
    );
    const query = `work_id=${encodeURIComponent(workId)}&revision_id=${encodeURIComponent(revisionId)}&device_scope=${WATCH_PROGRESS_DEFAULT_SCOPE}`;
    fetch(`/api/watch/sessions?${query}`, { cache: "no-store", signal: AbortSignal.timeout(8_000) })
      .then(async (response) => {
        if (cancelled) return;
        if (response.status === 401) {
          setProgressState("guest");
          progressHydratedRef.current = key;
          return;
        }
        if (!response.ok) {
          setProgressState("failed");
          setProgressNotice("进度服务暂时不可用：当前章节仅在页面内有效。");
          progressHydratedRef.current = key;
          return;
        }
        const json: unknown = await response.json();
        if (cancelled) return;
        const state = json && typeof json === "object"
          ? (json as { session_state?: unknown; row_version?: unknown })
          : {};
        sessionVersionRef.current = typeof state.row_version === "number" ? state.row_version : null;
        if (state.session_state === "ENDED") {
          setSessionEnded(true);
          setProgressNotice("上次体验已结束。如需继续观看，请点「继续观看」新建一次观看记录；结束本次体验不代表作品已完成。");
          setProgressState("ready");
          progressHydratedRef.current = key;
          return;
        }
        const restored = resolveRestoredChapter(json, beats.length);
        const decision = decideWatchRestore(restored, {
          hasEntryChapter,
          manuallySelected: manualChapterRef.current,
        });
        if (decision.applyChapter !== null) setCurrent(decision.applyChapter);
        if (decision.notice) setProgressNotice(decision.notice);
        setProgressState("ready");
        progressHydratedRef.current = key;
      })
      .catch(() => {
        if (cancelled) return;
        setProgressState("failed");
        setProgressNotice("进度服务暂时不可用：当前章节仅在页面内有效。");
        progressHydratedRef.current = key;
      });
    return () => { cancelled = true; };
  }, [selected?.work_id, selected?.revision_id, beats.length, entry?.chapter, entry?.workId, entryFailed]);

  // API-081：恢复完成后，章节变化时保存进度到 API-081（按本人 + 精确修订 + 设备作用域）。
  // 携带 expected_version（CAS）与幂等键；已结束的 Session 不再自动保存（ENDED 不复活）。
  useEffect(() => {
    if (!selected || beats.length === 0) return;
    const workId = selected.work_id;
    const revisionId = selected.revision_id;
    const key = `${workId}:${revisionId}`;
    if (progressState !== "ready" || progressHydratedRef.current !== key || sessionEnded) return;
    const timer = window.setTimeout(() => {
      fetch("/api/watch/sessions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        cache: "no-store",
        body: JSON.stringify(buildWatchProgressPayload(workId, revisionId, current, WATCH_PROGRESS_DEFAULT_SCOPE, {
          expectedVersion: sessionVersionRef.current,
          idempotencyKey: newWatchIdempotencyKey(),
        })),
      })
        .then(async (response) => {
          if (response.status === 401) {
            setProgressState("guest");
            return;
          }
          if (response.status === 409) {
            let reason = "";
            try {
              reason = ((await response.json()) as { reason?: string }).reason ?? "";
            } catch { /* ignore */ }
            if (reason === "SESSION_ENDED") {
              setSessionEnded(true);
              setProgressNotice("本次观看已结束，当前章节仅在页面内有效；如需继续请点「继续观看」。");
              return;
            }
            setProgressState("failed");
            setProgressNotice("进度版本冲突：已有较新的保存，当前章节未覆盖；请刷新页面重新同步。");
            return;
          }
          if (!response.ok) {
            setProgressNotice("进度未能保存（作品可能已撤回或资格失效）；当前章节仅在页面内有效。");
            return;
          }
          try {
            const payload = (await response.json()) as { row_version?: unknown; session_state?: unknown };
            if (typeof payload.row_version === "number") sessionVersionRef.current = payload.row_version;
            if (payload.session_state === "ENDED") setSessionEnded(true);
          } catch { /* 响应缺省不覆盖已存版本 */ }
        })
        .catch(() => {
          setProgressNotice("进度未能保存（网络不可用）；当前章节仅在页面内有效。");
        });
    }, 700);
    return () => window.clearTimeout(timer);
  }, [selected?.work_id, selected?.revision_id, beats.length, current, progressState, sessionEnded]);

  // C-03 章节/时码入口：仅在入口引用的作品被选中后应用一次，越界安全降级到末章。
  useEffect(() => {
    if (chapterAppliedRef.current || !entry || entry.chapter == null || !selected || beats.length === 0) return;
    if (entryConsumedRef.current && !entryFailed && entry.workId === selected.work_id) {
      chapterAppliedRef.current = true;
      setCurrent(Math.min(entry.chapter, beats.length - 1));
    }
  }, [beats, entry, entryFailed, selected]);

  useEffect(() => { setSidePanel("overview"); }, [selected?.work_id, selected?.revision_id, current]);

  // 自动播放推进
  useEffect(() => {
    if (!playing || beats.length === 0) return;
    if (current >= beats.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(async () => {
      if (await revalidate()) setCurrent((c) => c + 1);
    }, beatDuration(beats, current));
    return () => clearTimeout(timer);
  }, [playing, current, beats, revalidate]);

  async function selectWork(w: PublishedWork) {
    setPlaying(false);
    setHandoffError(null);
    await revalidate(w);
  }
  async function startExploreHandoff() {
    if (!selected || handoffBusy) return;
    setHandoffError(null);
    setHandoffBusy(true);
    setPlaying(false);
    try {
      // 点击后重新拉取 /api/works/published 重核当前发布指针与精确修订，不信任页面缓存资格。
      const fresh = await revalidate(selected);
      if (!fresh || fresh.work_id !== selected.work_id || fresh.revision_id !== selected.revision_id) {
        setHandoffError("作品已撤回或发布修订已推进，交接已取消；不会切换到其他修订。");
        return;
      }
      const beatCount = countWorkBeats(fresh.content);
      const chapter = currentRef.current;
      const beat = parseBeats(fresh.content)[chapter] ?? null;
      const result = await startWatchExploreHandoff({
        workId: fresh.work_id,
        revisionId: fresh.revision_id,
        chapter,
        beatCount,
        directorTimecodeMs: typeof beat?.directorTimecodeMs === "number" ? beat.directorTimecodeMs : null,
        intent: `继续探索《${fresh.title}》第 ${chapter + 1} 章`,
      });
      if (!result.ok) {
        setHandoffError(result.message);
        return;
      }
      window.location.assign(result.href);
    } catch {
      setHandoffError("交接请求异常；未离开当前作品与原章节。");
    } finally {
      setHandoffBusy(false);
    }
  }
  async function goTo(i: number) {
    manualChapterRef.current = true;
    setPlaying(false);
    if (i >= 0 && i < beats.length && await revalidate()) setCurrent(i);
  }
  async function togglePlay() {
    manualChapterRef.current = true;
    if (playing) { setPlaying(false); return; }
    if (beats.length === 0 || !await revalidate()) return;
    if (current >= beats.length - 1 && !playing) setCurrent(0);
    setPlaying((p) => !p);
  }

  async function openReferences() {
    setPlaying(false);
    if (await revalidate()) setSidePanel("references");
  }

  async function openEvidence() {
    setPlaying(false);
    if (await revalidate()) setSidePanel("evidence");
  }

  // WAT-019：显式结束本次体验（原子保存最终位置 + ENDED + 回执）；只由用户点击触发，不等同作品完成。
  async function endSession() {
    if (!selected || sessionBusy) return;
    setSessionBusy(true);
    try {
      const response = await fetch("/api/watch/sessions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        cache: "no-store",
        body: JSON.stringify(buildWatchSessionEndPayload(selected.work_id, selected.revision_id, current, {
          expectedVersion: sessionVersionRef.current ?? 0,
          idempotencyKey: newWatchIdempotencyKey(),
          deviceScope: WATCH_PROGRESS_DEFAULT_SCOPE,
        })),
      });
      if (response.status === 401) {
        setProgressState("guest");
        return;
      }
      if (!response.ok) {
        let reason = "";
        try {
          reason = ((await response.json()) as { reason?: string }).reason ?? "";
        } catch { /* ignore */ }
        if (reason === "VERSION_CONFLICT") {
          setProgressState("failed");
          setProgressNotice("进度版本冲突：结束未生效，请刷新页面后重试。");
          return;
        }
        setProgressNotice("结束本次体验未能保存（作品可能已撤回或资格失效）。");
        return;
      }
      const payload = (await response.json()) as { row_version?: unknown };
      if (typeof payload.row_version === "number") sessionVersionRef.current = payload.row_version;
      setSessionEnded(true);
      setProgressNotice(`已结束本次体验并保存最终位置（第 ${current + 1} 章）；这不代表作品已完成。如需继续观看请点「继续观看」。`);
    } catch {
      setProgressNotice("结束本次体验未能保存（网络不可用）。");
    } finally {
      setSessionBusy(false);
    }
  }

  // WAT-019：用户再次明确继续时新建 ACTIVE Session（旧 ENDED 行保留，不复活）。
  async function continueAfterEnd() {
    if (!selected || sessionBusy) return;
    setSessionBusy(true);
    try {
      const response = await fetch("/api/watch/sessions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        cache: "no-store",
        body: JSON.stringify(buildWatchProgressPayload(selected.work_id, selected.revision_id, current, WATCH_PROGRESS_DEFAULT_SCOPE, {
          expectedVersion: 0,
          idempotencyKey: newWatchIdempotencyKey(),
        })),
      });
      if (response.status === 401) {
        setProgressState("guest");
        setSessionEnded(false);
        return;
      }
      if (!response.ok) {
        setProgressNotice("无法新建本次观看记录（作品可能已撤回或资格失效）。");
        return;
      }
      const payload = (await response.json()) as { row_version?: unknown };
      sessionVersionRef.current = typeof payload.row_version === "number" ? payload.row_version : null;
      setSessionEnded(false);
      setProgressNotice("已新建本次观看记录，进度将继续保存。");
    } catch {
      setProgressNotice("无法新建本次观看记录（网络不可用）。");
    } finally {
      setSessionBusy(false);
    }
  }

  if (loading) {
    return (
      <main className="watch">
        <div className="watch__loading">加载中…</div>
      </main>
    );
  }

  if (loadFailed) {
    return (
      <main className="watch">
        <div className="watch__body">
          <section className="watch__hero">
            <div className="watch__overlay">
              <p role="alert">作品暂时加载失败，请重试。</p>
              <button className="watch__ctrl" onClick={() => setReload(value => value + 1)}>重试</button>
            </div>
          </section>
        </div>
      </main>
    );
  }

  if (!selected) {
    return (
      <main className="watch">
        {entryFailed && (
          <div className="watch__entry-failed" role="alert">
            <strong>指定作品当前不可消费</strong>
            <p>该作品已被撤回、资格失效或尚未发布；系统已拒绝进入，你仍可浏览下方当前合格作品。</p>
            <div className="watch__entry-failed-actions">
              {entry?.returnAnchor ? (
                <Link className="watch__ctrl" href={entry.returnAnchor}>返回来源页面</Link>
              ) : null}
              <button
                className="watch__ctrl"
                onClick={() => {
                  setEntryFailed(false);
                  void revalidate();
                }}
              >
                浏览当前合格作品
              </button>
            </div>
          </div>
        )}
        <WatchWorld
          works={works.map(toLiveWorkViewModel)}
          themes={[]}
          activeFilter={null}
          onFilterChange={() => {}}
          onOpenWork={(vm) => {
            setEntryFailed(false);
            const target = works.find(w => w.work_id === vm.workId && w.revision_id === vm.revision);
            if (target) selectWork(target);
          }}
          demo={false}
        />
      </main>
    );
  }

  const beat = beats[current] ?? null;
  const provenance = Array.isArray(beat?.provenanceRefs)
    ? [...new Set(beat.provenanceRefs.filter((ref): ref is string => typeof ref === "string" && ref.trim().length > 0))] : [];
  const progress = beats.length ? ((current + 1) / beats.length) * 100 : 0;

  // 真实原件扫描页：字节由 /api/works/media/<assetId> 在每次请求时复核 WATCH 资格后提供。
  const mediaBlock = media.length > 0 ? (
    <div className="watch__stage-media" aria-label="原件扫描页">
      {media.map((item) => (
        <figure className="watch__stage-media-item" key={item.asset_id}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.src} alt={item.caption || item.title || "原件扫描页"} loading="lazy" decoding="async" />
          {(item.caption || item.title) && <figcaption>{item.caption || item.title}</figcaption>}
        </figure>
      ))}
    </div>
  ) : null;

  return (
    <main className="watch">
      <div className="watch__body watch__body--player">
        {/* 主舞台：沉浸式播放 */}
        <div className="watch__main">
          {entryFailed && (
            <div className="watch__entry-failed" role="alert">
              <strong>指定作品当前不可消费</strong>
              <p>该作品已被撤回、资格失效或尚未发布；系统已拒绝进入，你仍可在右侧浏览当前合格作品。</p>
              <div className="watch__entry-failed-actions">
                {entry?.returnAnchor ? (
                  <Link className="watch__ctrl" href={entry.returnAnchor}>返回来源页面</Link>
                ) : null}
                <button
                  className="watch__ctrl"
                  onClick={() => {
                    setEntryFailed(false);
                    void revalidate();
                  }}
                >
                  浏览当前合格作品
                </button>
              </div>
            </div>
          )}
          {!entryFailed && entryContext && (
            <div className="watch__entry-context">
              <span>{entryContext.from}</span>
              {entryContext.returnAnchor && <Link href={entryContext.returnAnchor}>返回锚点</Link>}
            </div>
          )}
          <div className="watch__stage" ref={stageRef}>
            <div className="watch__stage-meta">
              <span className="watch__status">已发布 · 版本 {selected?.revision_no}</span>
              <span className="watch__stage-count">
                {beats.length ? `${String(current + 1).padStart(2, "0")} / ${String(beats.length).padStart(2, "0")}` : "暂无章节"}
              </span>
            </div>

            {beats.length === 0 ? (
              <div className="watch__stage-visual" role="status">
                {mediaBlock}
                <div className="watch__stage-frame">
                  <strong>该作品暂无可阅读章节</strong>
                  <p>已发布记录存在，但没有有效的章节内容；无法播放或自动翻页。可在右侧选择其他作品。</p>
                </div>
              </div>
            ) : (
              <>
            {/* 视觉舞台：画面（文字化）+ 旁白字幕 */}
            <div className="watch__stage-visual">
              {mediaBlock}
              <div className="watch__stage-frame">
                <span className="watch__stage-frame-label">画面</span>
                <p>{beat?.visual || "（本章暂无画面描述）"}</p>
              </div>
              <div className="watch__stage-narration">
                {beat && (
                  <>
                    <h2>{beat.title}</h2>
                    <p>{beat.narration}</p>
                  </>
                )}
              </div>
            </div>

            <p className="watch__reading-notice">
              {media.length > 0 ? `图文阅读 · 含 ${media.length} 页原件扫描页` : "图文阅读 · 暂无可播放媒体"}
            </p>
            {/* 图文章节阅读；自动翻页不是媒体播放。 */}
            <div className="watch__controls">
              <button
                className="watch__ctrl"
                onClick={() => goTo(current - 1)}
                disabled={current === 0}
                aria-label="上一章"
              >
                ⏮ 上一章
              </button>
              <button className="watch__ctrl watch__ctrl--play" onClick={togglePlay} aria-label={playing ? "停止翻页" : "自动翻页"}>
                {playing ? "停止翻页" : "自动翻页"}
              </button>
              <button
                className="watch__ctrl"
                onClick={() => goTo(current + 1)}
                disabled={current >= beats.length - 1}
                aria-label="下一章"
              >
                下一章 ⏭
              </button>
            </div>

            <div className="watch__session" style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 8 }}>
              {progressState === "ready" && (sessionEnded ? (
                <button className="watch__ctrl" onClick={() => void continueAfterEnd()} disabled={sessionBusy} aria-label="继续观看">继续观看</button>
              ) : (
                <button className="watch__ctrl" onClick={() => void endSession()} disabled={sessionBusy} aria-label="结束本次体验">结束本次体验</button>
              ))}
            </div>

            {/* 章节轴 */}
            <div className="watch__timeline" aria-label="章节位置">
              <div className="watch__timeline-progress" style={{ width: `${progress}%` }} />
              {beats.map((b, i) => (
                <button
                  key={i}
                  className={`watch__chapter${i === current ? " is-active" : ""}`}
                  onClick={() => goTo(i)}
                >
                  <span className="watch__chapter-no">{String(i + 1).padStart(2, "0")}</span>
                  <span className="watch__chapter-title">{b.title}</span>
                  <span className="watch__chapter-time">导演时码 {formatTimecode(b.directorTimecodeMs)}</span>
                </button>
              ))}
            </div>
              </>
            )}
          </div>
        </div>

        {/* 侧栏：作品列表 */}
        <aside className="watch__side">
          <div className="watch__tabs">
            <button className={`watch__tab${sidePanel === "overview" ? " is-active" : ""}`} onClick={() => setSidePanel("overview")}>作品简介</button>
            <button
              className={`watch__tab${sidePanel === "explore" ? " is-active" : ""}`}
              onClick={() => { setSidePanel("explore"); setHandoffError(null); }}
              aria-describedby="watch-explore-gap"
            >
              相关探索
            </button>
            <button
              className={`watch__tab${sidePanel === "evidence" ? " is-active" : ""}`}
              disabled={!media.length}
              onClick={openEvidence}
              aria-describedby={!media.length ? "watch-media-gap" : undefined}
            >
              依据
            </button>
            <button className={`watch__tab${sidePanel === "references" ? " is-active" : ""}`} disabled={!provenance.length} onClick={openReferences} aria-describedby={!provenance.length ? "watch-reference-gap" : undefined}>参考资料</button>
          </div>

          <p id="watch-explore-gap" className="watch__info" data-testid="watch-c03-boundary-note">
            {sidePanel === "explore"
              ? "C-03 局部准入范围：由你显式点击发起 WATCH→EXP 最小交接（精确 WorkRevision、章节、导演时码与安全返回锚点），复用既有 ExploreSession 来源快照；EXP 展示前与返回前服务端均重核当前发布资格。EXP 对象详情 423、完整会话焦点/轨迹恢复（H-12）与 PDW03-H13 证据边仍未开放。"
              : "WATCH→EXP 显式交接入口位于「相关探索」面板（C-03 局部准入）；EXP 侧 423、H-12 完整恢复与 H-13 证据边保持原限制。"}
          </p>
          {!media.length && <p id="watch-media-gap" className="watch__info">本作暂未绑定可展示的原件扫描页。</p>}
          {!provenance.length && <p id="watch-reference-gap" className="watch__info">本章未提供可读出处。</p>}
          {/* C-05 到门即停：收藏/札记/继续体验只经 Personal Space 个人关系体系记录，未接入前保持禁用。 */}
          <div className="watch__personal" aria-label="个人收藏与继续">
            <button className="watch__ctrl" disabled aria-describedby="watch-personal-gap">收藏</button>
            <button className="watch__ctrl" disabled aria-describedby="watch-personal-gap">札记</button>
            <button className="watch__ctrl" disabled aria-describedby="watch-personal-gap">继续体验</button>
          </div>
          <p id="watch-personal-gap" className="watch__info">
            收藏、札记与继续体验尚未接入（C-05 DEFER：个人数据服务 H-09/H-10/H-14/H-15 未关闭）。
            观看与停留不会自动形成兴趣或收藏；后续只记录你的明确动作。
          </p>
          {sidePanel === "evidence" && media.length > 0 ? (
            <section className="watch__info" aria-label="原件依据">
              <strong>{selected?.title} · 版本 {selected?.revision_no} · 原件</strong>
              {media.map((item) => {
                const rows = mediaEvidence(item);
                return (
                  <div className="watch__evidence" key={item.asset_id}>
                    <p className="watch__evidence-title">{item.title || item.caption || "原件扫描页"}</p>
                    <dl>
                      {rows.map(row => (
                        <div className="watch__evidence-row" key={`${item.asset_id}-${row.label}`}>
                          <dt>{row.label}</dt>
                          <dd>
                            {row.href
                              ? <a href={row.href} target="_blank" rel="noreferrer noopener">{row.value}</a>
                              : row.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                );
              })}
              <button className="watch__ctrl" onClick={() => setSidePanel("overview")}>返回当前章节</button>
            </section>
          ) : sidePanel === "references" && provenance.length > 0 ? (
            <section className="watch__info" aria-label="当前章节出处">
              <strong>{selected?.title} · 版本 {selected?.revision_no} · {beat?.title}</strong>
              <p>以下为本章记录的出处文字；原件详情尚未开放。</p>
              <ul>{provenance.map(ref => <li key={ref}>{ref}</li>)}</ul>
              <button className="watch__ctrl" onClick={() => setSidePanel("overview")}>返回当前章节</button>
            </section>
          ) : sidePanel === "explore" ? (
            <section className="watch__info" aria-label="WATCH 交接 EXP" data-testid="watch-explore-panel">
              <strong>{selected?.title} · 第 {current + 1} 章</strong>
              <p className="watch__note">
                交接精确版本 {selected?.revision_id} · 章节序号 {current}（第 {current + 1} 章）
                {beat && typeof beat.directorTimecodeMs === "number" ? ` · 导演时码 ${formatTimecode(beat.directorTimecodeMs)}` : ""}
              </p>
              <button
                type="button"
                className="watch__ctrl"
                onClick={() => void startExploreHandoff()}
                disabled={handoffBusy || beats.length === 0}
                data-testid="watch-start-explore-handoff"
              >
                {handoffBusy ? "正在核验并交接…" : "在 EXP 中继续探索"}
              </button>
              {handoffError ? (
                <p className="watch__info" role="alert" data-testid="watch-explore-handoff-error">{handoffError}</p>
              ) : null}
              <p className="watch__info">
                需登录本人账号；服务端会再次核验当前发布指针与消费资格。作品撤回或修订变化时交接失败并留在本页，不切换到其他修订；不传递观看进度，也不写个人空间。
              </p>
            </section>
          ) : <div className="watch__info"><strong>{selected?.title}</strong>{selected?.description || "该作品暂未提供简介。"}</div>}

          <div className="watch__worklist">
            {works.map((w) => (
              <button
                key={w.work_id}
                className={`watch__work${selected?.work_id === w.work_id ? " is-active" : ""}`}
                onClick={() => selectWork(w)}
              >
                <span className="watch__work-title">{w.title}</span>
                <span className="watch__work-meta">版本 {w.revision_no}</span>
              </button>
            ))}
          </div>

          <div className="watch__info">
            <strong>观看说明</strong>
            观看消费的是已发布作品；未绑定原件的作品以文字描述呈现，已绑定真实原件的作品同时展示原件扫描页，可在「依据」中核对来源。
            观看进度：登录后按「本人 + 精确作品修订 + 设备作用域」保存与恢复章节位置；每次读写重新核验当前 WATCH 资格，作品撤回、资格失效或修订变化后不再恢复。“结束本次体验”只由你主动点击触发，会保存最终位置并结束本次观看记录（不代表作品已完成）；结束后旧记录不会复活，点“继续观看”会新建一次观看记录。
            未登录时章节位置仅在当前页面内有效，不写入共享记录。{progressNotice ? ` ${progressNotice}` : ""}
          </div>
        </aside>
      </div>
    </main>
  );
}

export default function WatchGallery({ entry }: { entry?: WatchEntry }) {
  const [isDemo, setIsDemo] = useState(false);
  useEffect(() => {
    setIsDemo(isDemoMode());
    return subscribeDemoSession(() => setIsDemo(isDemoMode()));
  }, []);
  if (isDemo) return <WatchDemoGallery entry={entry} />;
  return <WatchLiveGallery entry={entry} />;
}
