// STC-05 C-02/C-03/C-04（体验合同§8.2 / B3 §3.6/§3.7/§11.9.1）：WATCH typed ref 入口契约。
// URL 参数只是导航引用，不是授权凭证：WatchGallery 每次进入/继续都经 /api/works/published
// 重新核验发布指针与资格；引用作品不在当前合格目录时失败关闭，并只向通过安全检查的返回锚点回退。
// B3 §11.9.1：admin 是 Owner 授权的来源端（发布结果显式打开）；studio 必须被拒绝，
// Studio 不得直达 WATCH 绕过 Admin 治理与发布指针。
export const WATCH_ENTRY_FROM = ["home", "search", "explore", "admin"] as const;
export type WatchEntryFrom = (typeof WATCH_ENTRY_FROM)[number];

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/**
 * Demo 命名空间引用（例：demo:work/jinze-bridges-chronicle）。
 * Demo 引用只可能在 Demo 目录里被解析；Live 目录永远查不到，因此目标端必然失败关闭，
 * 不需要在参数层额外区分模式，也就不存在「demo 引用冒充 Live 作品」的通道。
 */
const DEMO_WORK_REF_RE = /^demo:work\/[a-z0-9][a-z0-9._-]*$/i;
const DEMO_REVISION_REF_RE = /^demo:revision\/[a-z0-9][a-z0-9._-]*$/i;
export const MAX_RETURN_ANCHOR_LENGTH = 512;

export interface WatchEntry {
  workId: string | null;
  revisionId: string | null;
  from: WatchEntryFrom | null;
  /** 仅同源相对路径且通过安全检查；任何外域/协议相对/控制字符锚点一律拒绝。 */
  returnAnchor: string | null;
  chapter: number | null;
}

export function safeReturnAnchor(raw: string): string | null {
  if (raw.length > MAX_RETURN_ANCHOR_LENGTH) return null;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return null;
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f\\]/.test(raw)) return null;
  return raw;
}

function first(value: string | string[] | undefined): string | null {
  if (typeof value === "string" && value.trim().length > 0) return value.trim();
  return null;
}

export function parseWatchEntry(params: {
  work?: string | string[];
  revision?: string | string[];
  from?: string | string[];
  return?: string | string[];
  chapter?: string | string[];
}): WatchEntry {
  const workRaw = first(params.work);
  const revisionRaw = first(params.revision);
  const fromRaw = first(params.from);
  const returnRaw = first(params.return);
  const chapterRaw = first(params.chapter);
  const workId =
    workRaw && (UUID_RE.test(workRaw) || DEMO_WORK_REF_RE.test(workRaw)) ? workRaw.toLowerCase() : null;
  const revisionId =
    revisionRaw && (UUID_RE.test(revisionRaw) || DEMO_REVISION_REF_RE.test(revisionRaw))
      ? revisionRaw.toLowerCase()
      : null;
  const from = fromRaw && (WATCH_ENTRY_FROM as readonly string[]).includes(fromRaw) ? (fromRaw as WatchEntryFrom) : null;
  const returnAnchor = returnRaw ? safeReturnAnchor(returnRaw) : null;
  const chapterValue = chapterRaw && /^\d+$/.test(chapterRaw) ? Number.parseInt(chapterRaw, 10) : Number.NaN;
  const chapter = Number.isFinite(chapterValue) && chapterValue >= 0 && chapterValue <= 100_000 ? chapterValue : null;
  return { workId, revisionId, from, returnAnchor, chapter };
}

export function buildWatchHref(
  work: { work_id: string; revision_id: string },
  options: { from: WatchEntryFrom; returnAnchor: string; chapter?: number },
): string {
  const params = new URLSearchParams();
  params.set("work", work.work_id);
  params.set("revision", work.revision_id);
  params.set("from", options.from);
  params.set("return", options.returnAnchor);
  if (typeof options.chapter === "number") params.set("chapter", String(options.chapter));
  return `/watch?${params.toString()}`;
}

export const WATCH_ENTRY_FROM_LABELS: Record<WatchEntryFrom, string> = {
  home: "来自首页",
  search: "来自搜索",
  explore: "来自探索",
  admin: "来自管理发布",
};
