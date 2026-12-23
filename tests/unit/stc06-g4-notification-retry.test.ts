import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  applyNotificationPage,
  mergeNotificationPage,
  resolveNotificationFailureState,
  resolveRetryRequest,
  type NotificationItem,
  type NotificationPage,
} from "../../apps/web/lib/notification-pagination";

// STC-06 Wave-1 REV-G4-06-RETRY：GL-007 续页去重 + GL-009 失败游标续页行为测试。
// 纯逻辑，不连数据库、不启动浏览器；覆盖「前两页成功、第三页失败后重试」与账户切换写回防护。

const n = (id: string): NotificationItem => ({
  id, type: "receipt", title: id, body: "", read: false, created_at: `2026-01-01T00:00:0${id}Z`,
});
const page = (ids: string[], nextCursor: string | null, unread = 0): NotificationPage => ({
  notifications: ids.map(n), next_cursor: nextCursor, unread_count: unread,
});

describe("STC-06 Wave-1 REV-G4-06-RETRY GL-007 续页去重", () => {
  it("合并两页按 id 去重、不丢已加载项", () => {
    const p1 = [n("1"), n("2")];
    const p2 = [n("2"), n("3")]; // 重复 id=2 模拟游标边界重叠
    expect(mergeNotificationPage(p1, p2).map((x) => x.id)).toEqual(["1", "2", "3"]);
  });

  it("追加不改动既有项（已读状态来自本地更新不被覆盖）", () => {
    const loaded = [{ ...n("1"), read: true }];
    const incoming = [n("1"), n("2")];
    const merged = mergeNotificationPage(loaded, incoming);
    expect(merged[0].read).toBe(true);
    expect(merged.map((x) => x.id)).toEqual(["1", "2"]);
  });
});

describe("STC-06 Wave-1 REV-G4-06-RETRY GL-009 失败游标续页", () => {
  it("前两页成功、第三页失败：重试从第三页游标继续而非回到首屏", () => {
    // 首屏 -> cursor A；第二页 -> cursor B；第三页请求游标 B 失败 → failedCursor=B。
    const retry = resolveRetryRequest({ failedCursor: "B", hasLoadedPages: true });
    expect(retry).toEqual({ cursor: "B", append: true });
  });

  it("首屏失败（无已加载页、无失败游标）：从首屏重读并替换", () => {
    expect(resolveRetryRequest({ failedCursor: null, hasLoadedPages: false }))
      .toEqual({ cursor: null, append: false });
  });

  it("重试追加时保留已加载页并去重，unread_count 以后端为准", () => {
    const loaded = [n("1"), n("2")];
    const applied = applyNotificationPage({
      current: loaded,
      page: page(["2", "3"], "C", 4),
      append: true,
    });
    expect(applied.notifications.map((x) => x.id)).toEqual(["1", "2", "3"]);
    expect(applied.unreadCount).toBe(4);
    expect(applied.cursor).toBe("C");
  });

  it("账户切换场景：调用方丢弃旧结果时状态不变（actor 校验由组件承担，逻辑不写 actor）", () => {
    // 组件在 applyNotificationPage 前校验 notificationActorRef === userIdRef；
    // 此测试锁定 helper 本身不携带/改写 actor，无法被旧请求静默写回新账户。
    const loaded = [n("acct-a-1")];
    const applied = applyNotificationPage({ current: loaded, page: page(["acct-b-1"], null), append: true });
    // helper 只产出纯状态，不含任何 actor 字段；是否落盘由调用方决定。
    expect(Object.keys(applied).sort()).toEqual(["cursor", "notifications", "unreadCount"]);
    expect(applied.notifications.map((x) => x.id)).toEqual(["acct-a-1", "acct-b-1"]);
  });
});

describe("STC-06 Batch-04 GL-007/GL-009 续页失败保留已加载项", () => {
  it("已有加载项时续页失败保持 ready 并标记 pageError（不整体替换为错误态）", () => {
    const state = resolveNotificationFailureState({ hasLoadedItems: true });
    expect(state).toEqual({ status: "ready", pageError: true });
  });
  it("首屏失败（尚无加载项）才进入整体 error", () => {
    expect(resolveNotificationFailureState({ hasLoadedItems: false })).toEqual({ status: "error", pageError: false });
  });
  it("GlobalNav 在 pageError 时仍渲染已加载通知并在列表下方原位重试", () => {
    const src = readFileSync(resolve(process.cwd(), "apps/web/app/components/GlobalNav.tsx"), "utf8");
    expect(src).toContain("resolveNotificationFailureState");
    expect(src).toContain("notificationPageError ?");
    expect(src).toContain("加载更多通知失败。");
    expect(src).toContain("setNotificationPageError");
    // 续页失败分支不得再把整体状态置为 error（保留已加载项）
    expect(src).not.toContain("notificationFailedCursorRef.current = cursor;" + String.fromCharCode(10) + "      setNotificationStatus(\"error\");");
  });
});
