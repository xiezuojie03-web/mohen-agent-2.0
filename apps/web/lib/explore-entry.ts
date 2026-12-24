// STC-06 Batch-18 / EXP-027 + HOM-011（FE 返回锚点与 C-01 目标端入口适配）纯函数：
// - 复用 watch-entry 的安全站内锚点规则（长度/协议相对/反斜杠/控制字符拒绝）；
// - 当前 URL 显式交入的视角/卡片锚点优先于 sessionStorage 旧入口锚点，避免跨次入口串锚；
// - C-03 EXP→WATCH 的 returnAnchor 回到 EXP 自身入口（保留原 from/视角/卡片/对象/phase/返回链），
//   不把返回地址伪装成 from=watch 的新来源交入，也不携带任何权限字段；
// - 仅做导航引用与参数保留，不解析授权、不推导 WorkRef、不访问 API/DB/Storage。

import { MAX_RETURN_ANCHOR_LENGTH, safeReturnAnchor } from "./watch-entry";

export interface ExploreAnchorInput {
  from: "home" | "watch" | null;
  perspectiveKey?: string | null;
  cardId?: string | null;
  trackPhase?: number | null;
  question?: string | null;
  returnPath?: string | null;
}

export interface ExploreHomeAnchorFields {
  perspectiveKey?: string | null;
  cardId?: string | null;
  trackPhase?: number | null;
  question?: string | null;
}

export interface ExploreSelfHrefInput extends ExploreAnchorInput {
  topicKey?: string | null;
  chapter?: number | null;
  objectRef?: { type: string; id: string; revision?: string } | null;
  evidenceRefs?: string[] | null;
}

export interface ExploreFocusedObjectRef {
  id: string;
  type?: string;
  revision?: string;
  evidenceRefs?: string[];
}

/** 轨道位置与 HOME 自身恢复口径一致：有限数值收敛到 [0,1]。 */
export function clampTrackPhase(value: number | null | undefined): number | null {
  if (value == null || !Number.isFinite(value)) return null;
  return Math.min(1, Math.max(0, value));
}

/**
 * 安全站内返回路径：沿用 WATCH safeReturnAnchor（≤512 字符、以 / 开头、非 // 或 /\、无控制字符与反斜杠），
 * 并限制 pathname 只能是 HOME(/)、WATCH(/watch) 或 EXP(/explore)，拒绝跳向无关工作面。
 */
export function safeExploreReturnAnchor(
  raw: string | null | undefined,
  allowedPathnames?: readonly string[],
): string | null {
  if (typeof raw !== "string") return null;
  const value = raw.trim();
  if (!value) return null;
  const safe = safeReturnAnchor(value);
  if (!safe) return null;
  const pathname = value.split(/[?#]/, 1)[0] ?? "";
  const allowed = allowedPathnames ?? ["/", "/watch", "/explore"];
  if (!allowed.includes(pathname)) return null;
  return safe;
}

/** 生成回到 HOME 的 URL 锚点：return=视角、card/focus=卡片、phase=轨道位置、question=问题。 */
export function buildHomeReturnHref(anchor: ExploreHomeAnchorFields | null | undefined): string | null {
  if (!anchor || (!anchor.perspectiveKey && !anchor.cardId)) return null;
  const params = new URLSearchParams();
  if (anchor.perspectiveKey) params.set("return", anchor.perspectiveKey);
  if (anchor.cardId) {
    params.set("card", anchor.cardId);
    params.set("focus", anchor.cardId);
  }
  const phase = clampTrackPhase(anchor.trackPhase);
  if (phase != null) params.set("phase", phase.toFixed(4));
  if (anchor.question) params.set("question", anchor.question);
  const query = params.toString();
  return query ? `/?${query}` : "/";
}

/**
 * EXP「返回来处」目标解析（优先级从高到低）：
 * 1) 来自 WATCH 时经严格校验的 /watch 返回路径（含精确 work/revision/chapter）；
 * 2) 当前 URL 明确携带的视角/卡片锚点（本次入口优先，不被旧 sessionStorage 锚点覆盖）；
 * 3) 当前 Demo 会话已持久化的入口锚点（用户在 EXP 内继续探索后仍保留来源返回能力）。
 */
export function resolveExploreReturnHref(
  current: ExploreAnchorInput,
  storedAnchor?: ExploreHomeAnchorFields | null,
): string | null {
  if (current.from === "watch" && current.returnPath) {
    const watchHref = safeExploreReturnAnchor(current.returnPath, ["/watch"]);
    if (watchHref) return watchHref;
  }
  if (current.perspectiveKey || current.cardId) {
    return buildHomeReturnHref(current);
  }
  return buildHomeReturnHref(storedAnchor ?? null);
}

function buildSelfParams(input: ExploreSelfHrefInput, focused: ExploreFocusedObjectRef | null | undefined, minimal: boolean) {
  const params = new URLSearchParams();
  if (input.from) params.set("from", input.from);
  if (input.from === "watch" && input.returnPath) {
    params.set("return", input.returnPath);
  } else if (input.perspectiveKey) {
    params.set("return", input.perspectiveKey);
  }
  if (!minimal && input.topicKey) params.set("topic", input.topicKey);
  if (input.cardId) {
    params.set("card", input.cardId);
    params.set("focus", input.cardId);
  }
  const targetId = focused?.id ?? input.objectRef?.id ?? null;
  const sameAsOriginObject = Boolean(targetId && targetId === input.objectRef?.id);
  if (targetId) {
    params.set("object", targetId);
    params.set("objectType", focused?.type ?? input.objectRef?.type ?? "entity");
    const revision = focused?.revision ?? (sameAsOriginObject ? input.objectRef?.revision : undefined);
    if (revision) params.set("revision", revision);
  }
  // phase 属于 EXP-027 核心返回锚点（card/perspective/phase），精简档仍保留。
  const phase = clampTrackPhase(input.trackPhase);
  if (phase != null) params.set("phase", phase.toFixed(4));
  if (input.chapter != null && Number.isInteger(input.chapter) && input.chapter >= 0 && input.chapter <= 100_000) {
    params.set("chapter", String(input.chapter));
  }
  if (!minimal) {
    const evidence = focused?.evidenceRefs ?? (sameAsOriginObject ? input.evidenceRefs : null);
    if (evidence && evidence.length > 0) params.set("evidence", evidence.join("|"));
    if (input.question) params.set("question", input.question);
  }
  return params;
}

/**
 * EXP 自身可恢复的站内 URL（用于 C-03 交给 WATCH 的 returnAnchor 及 Host 返回锚点）。
 * 保证返回地址本身长度不超过 WATCH safeReturnAnchor 上限（512），超长时先降级省略非关键参数，
 * 再极端情况下省略 return 反指参数，确保 WATCH parseWatchEntry 不会丢弃 returnAnchor。
 */
export function buildExploreSelfHref(
  input: ExploreSelfHrefInput,
  focused?: ExploreFocusedObjectRef | null,
): string {
  const full = `/explore?${buildSelfParams(input, focused, false).toString()}`;
  if (full.length <= MAX_RETURN_ANCHOR_LENGTH) return full;
  const compact = `/explore?${buildSelfParams(input, focused, true).toString()}`;
  if (compact.length <= MAX_RETURN_ANCHOR_LENGTH) return compact;
  const bare = new URLSearchParams();
  if (input.from) bare.set("from", input.from);
  const targetId = focused?.id ?? input.objectRef?.id ?? null;
  if (targetId) bare.set("object", targetId);
  return `/explore?${bare.toString()}`.slice(0, MAX_RETURN_ANCHOR_LENGTH);
}
