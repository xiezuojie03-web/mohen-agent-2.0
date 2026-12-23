// GL-007/GL-009 通知分页与重试的纯逻辑（STC-06 Wave-1 REV-G4-06-RETRY）。
//
// 从 GlobalNav 抽出为纯函数，便于用行为测试锁定：
//   - 续页/重试只按当前 Principal 的游标前进，追加时按 id 去重、不丢已加载页；
//   - 重试从「失败游标」继续（第三页失败后重试第三页，而不是回到第一页清空）；
//   - 账户切换时旧请求不得写回新账户（applyNotificationPage 由调用方在 actor 未变时调用）。
// 不引入任何 API/Schema/事件总线，纯前端状态逻辑。

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  read: boolean;
  created_at: string;
}

export interface NotificationPage {
  notifications: NotificationItem[];
  unread_count?: number;
  next_cursor?: string | null;
}

/**
 * 合并一页到已加载列表：按 id 去重，稳定保留已加载页顺序（服务端按 (created_at,id) 倒序）。
 * 重复 id 不重复追加，且不改动既有项（已读状态等来自本地更新不被覆盖）。
 */
export function mergeNotificationPage(
  current: readonly NotificationItem[],
  page: readonly NotificationItem[],
): NotificationItem[] {
  const seen = new Set(current.map((n) => n.id));
  const merged = [...current];
  for (const n of page) {
    if (seen.has(n.id)) continue;
    seen.add(n.id);
    merged.push(n);
  }
  return merged;
}

export interface RetryRequest {
  /** 重试应请求的游标；null 表示从首屏重新读取。 */
  cursor: string | null;
  /** true=追加到已加载页（保留已加载项）；false=以本次结果替换。 */
  append: boolean;
}

/**
 * 决定重试请求：若存在「失败游标」（loadMore 在游标 C 处失败），则从 C 继续并追加，
 * 已加载页得以保留；否则（首屏失败）从首屏读取并以结果替换。
 */
export function resolveRetryRequest(input: {
  failedCursor: string | null;
  hasLoadedPages: boolean;
}): RetryRequest {
  if (input.failedCursor) {
    return { cursor: input.failedCursor, append: input.hasLoadedPages };
  }
  return { cursor: null, append: false };
}

/**
 * 把一次分页结果应用到状态。仅在「请求发起时的 actor」与「当前 actor」一致时调用，
 * 账户切换时调用方必须丢弃旧结果（本函数不写 actor，只产出下一状态）。
 */
/**
 * 续页/重试失败的呈现判定（GL-007/GL-009）：已有加载项时保持 ready 并标记 pageError，
 * 不把已加载通知从界面抹掉；只有首屏失败（尚无已加载项）才进入整体 error。
 */
export function resolveNotificationFailureState(input: {
  hasLoadedItems: boolean;
}): { status: "ready" | "error"; pageError: boolean } {
  return input.hasLoadedItems
    ? { status: "ready", pageError: true }
    : { status: "error", pageError: false };
}

export function applyNotificationPage(input: {
  current: readonly NotificationItem[];
  // 网络响应解析为防御式可选字段；本函数用 ?? 归一化，不要求调用方断言必填。
  page: Partial<NotificationPage>;
  append: boolean;
}): { notifications: NotificationItem[]; unreadCount: number; cursor: string | null } {
  const notifications = input.append
    ? mergeNotificationPage(input.current, input.page.notifications ?? [])
    : (input.page.notifications ?? []);
  return {
    notifications,
    unreadCount: Number(input.page.unread_count ?? 0),
    cursor: typeof input.page.next_cursor === "string" ? input.page.next_cursor : null,
  };
}
