// EXP-032（Batch-15 / WP-G5-02，REV-G5-02-04）：Explore 的只读会话元数据入口适配。
// 仅消费既有 Owner-only GET /api/explore/sessions/:id 的已有元数据；
// 不恢复 Focus/Trail/Branch/Transition/Checkpoint 等未持久化状态，
// 不读取 owner_user_id，不提供会话列表，不产生任何写请求。

export type ExploreSessionMetaHttpStatus = "login_required" | "forbidden" | "not_found" | "unavailable";

export interface ExploreSessionMetaView {
  sessionId: string;
  intent: string | null;
  title: string | null;
  archived: boolean;
  createdAt: string | null;
  /** origin_snapshot 的顶层键（仅展示已有元数据，不把快照当作可恢复状态）。 */
  originKeys: string[];
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asTrimmed(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function exploreSessionMetaHttpStatus(status: number): ExploreSessionMetaHttpStatus {
  if (status === 401) return "login_required";
  if (status === 403) return "forbidden";
  if (status === 404) return "not_found";
  return "unavailable";
}

/** 白名单投影：只取公开元数据字段，显式丢弃 owner_user_id 等任何其他字段。 */
export function parseExploreSessionMeta(payload: unknown): ExploreSessionMetaView | null {
  const record = asRecord(payload);
  if (!record || record.ok !== true) return null;
  const session = asRecord(record.session);
  if (!session) return null;
  const sessionId = asTrimmed(session.session_id);
  if (!sessionId) return null;
  const origin = asRecord(session.origin_snapshot);
  return {
    sessionId,
    intent: asTrimmed(session.intent),
    title: asTrimmed(session.title),
    archived: session.archived === true,
    createdAt: asTrimmed(session.created_at),
    originKeys: origin ? Object.keys(origin).sort() : [],
  };
}

export function exploreSessionMetaStatusText(kind: ExploreSessionMetaHttpStatus): string {
  switch (kind) {
    case "login_required":
      return "请先登录后再读取探索会话元数据（401）；未登录时不展示替代内容。";
    case "forbidden":
      return "当前账号无权读取该探索会话（403）；不降级展示，也不以演示数据替代。";
    case "not_found":
      return "未找到该探索会话（404）；不回退到其他会话或演示数据。";
    case "unavailable":
      return "会话元数据服务暂不可用；不恢复任何状态。";
  }
}
