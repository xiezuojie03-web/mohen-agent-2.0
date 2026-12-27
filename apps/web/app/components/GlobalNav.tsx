"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { buildWatchHref } from "../../lib/watch-entry";
import { useMohenHost } from "../lib/mohen/host-context";
import { classifySearchResult, type SearchStatus } from "../../lib/search-feedback";
import {
  applyNotificationPage,
  clearedNotificationState,
  resolveNotificationFailureState,
  resolveRetryRequest,
  shouldApplyNotificationMutation,
  type NotificationItem,
} from "../../lib/notification-pagination";

// GL-006：搜索请求超时上限；超时与网络失败同样进入 ERROR（不得伪装成空结果）。
const SEARCH_TIMEOUT_MS = 8000;

// 桌面主导航顺序（体验合同§1.2）：HOME、EXP、Studio、WATCH；
// Personal Space经账户入口进入，Admin仅向获授权身份显示入口（显隐不构成授权）。
const NAV_ITEMS = [
  { href: "/", label: "首页 HOME" },
  { href: "/explore", label: "探索 EXP" },
  { href: "/studio", label: "创作 Studio" },
  { href: "/watch", label: "观看 WATCH" },
];

// 角色标签（PDW-00 §10.18.2）：member 是已登录的普通成员，不是访客；
// "访客/尚未登录"只用于未登录分支。
const ROLE_LABELS: Record<string, string> = {
  member: "成员",
  creator: "创作者",
  operator: "运营",
  reviewer: "审核",
};

type SearchWorks = { work_id: string; revision_id: string; title: string; revision_no: string }[];
type SearchKnowledge = { id: string; kind: string; snippet: string }[];
type Notification = NotificationItem;
type SessionUser = { user_id: string; email: string; username: string; roles: string[]; account_status?: string };

// GL-006：搜索反馈必须与 HTTP 失败/来源降级/正常空态区分（SearchStatus 来自 lib/search-feedback）。

const ROLE_LABELS_ACCOUNT: Record<string, string> = {
  active: "正常",
  inactive: "未激活",
  disabled: "已停用",
  deleted: "已删除",
};

type ToolMenu = "" | "search" | "notify" | "user";

export default function GlobalNav() {
  const pathname = usePathname();
  const router = useRouter();
  // Demo隔离（B3 §12.2）：演示身份不读取真实账户。演示模式下导航不请求
  // /api/session/me，不显示真实身份；退出演示后恢复真实会话刷新。
  const host = useMohenHost();
  const demoMode: "LIVE" | "DEMO" = host.mode === "DEMO" ? "DEMO" : "LIVE";
  const demoModeRef = useRef<"LIVE" | "DEMO">(demoMode);
  demoModeRef.current = demoMode;
  const [user, setUser] = useState<SessionUser | null>(null);
  const [logoutError, setLogoutError] = useState(false);
  const [openMenu, setOpenMenu] = useState<ToolMenu>("");
  const [searchQ, setSearchQ] = useState("");
  const [works, setWorks] = useState<SearchWorks>([]);
  const [knowledge, setKnowledge] = useState<SearchKnowledge>([]);
  const [searchStatus, setSearchStatus] = useState<SearchStatus>("idle");
  const [searching, setSearching] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notificationUnreadCount, setNotificationUnreadCount] = useState(0);
  const [notificationStatus, setNotificationStatus] = useState<"idle" | "loading" | "ready" | "auth_required" | "error">("idle");
  const [notificationCursor, setNotificationCursor] = useState<string | null>(null);
  // GL-007/GL-009 REV-G4-06-RETRY：记录失败游标与请求发起时的 actor；
  // 重试从失败游标续页并保留已加载页；账户切换时旧请求结果写回前被 actor 校验丢弃。
  const notificationFailedCursorRef = useRef<string | null>(null);
  const notificationActorRef = useRef<string | null>(null);
  const [notificationLoadingMore, setNotificationLoadingMore] = useState(false);
  // GL-009 续页失败：保留已加载通知并在列表下方原位重试，不把整块列表替换成错误态。
  const [notificationPageError, setNotificationPageError] = useState(false);
  const [logoutNotice, setLogoutNotice] = useState<"cookie_only" | "server_revoked" | "">("");
  const userIdRef = useRef<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const searchBtnRef = useRef<HTMLButtonElement>(null);
  const notifyBtnRef = useRef<HTMLButtonElement>(null);
  const userBtnRef = useRef<HTMLButtonElement>(null);

  const refreshSession = useCallback(async () => {
    // 演示模式：不读取真实账户身份（DemoActor 由固定横幅标识，不映射 public.users）。
    if (demoModeRef.current === "DEMO") {
      userIdRef.current = null;
      notificationFailedCursorRef.current = null;
      setNotifications([]);
      setNotificationUnreadCount(0);
      setNotificationCursor(null);
      setNotificationPageError(false);
      setNotificationStatus("idle");
      setOpenMenu((current) => current === "notify" ? "" : current);
      return "unauthenticated" as const;
    }
    try {
      const response = await fetch("/api/session/me", { cache: "no-store" });
      if (!response.ok) {
        userIdRef.current = null;
        notificationFailedCursorRef.current = null;
        setNotifications([]);
        setNotificationUnreadCount(0);
        setNotificationCursor(null);
        setNotificationPageError(false);
        setNotificationStatus("error");
        setOpenMenu((current) => current === "notify" ? "" : current);
        return "unavailable" as const;
      }
      const result = await response.json();
      const nextUser = result.authenticated ? result.user as SessionUser : null;
      const nextUserId = nextUser?.user_id ?? null;
      if (!nextUser || !nextUserId) {
        userIdRef.current = null;
        notificationFailedCursorRef.current = null;
        setUser(null);
        setNotifications([]);
        setNotificationUnreadCount(0);
        setNotificationCursor(null);
        setNotificationPageError(false);
        setNotificationStatus("idle");
        setOpenMenu((current) => current === "notify" ? "" : current);
        return "unauthenticated" as const;
      }
      if (userIdRef.current !== nextUserId) {
        userIdRef.current = nextUserId;
        notificationFailedCursorRef.current = null;
        setNotifications([]);
        setNotificationUnreadCount(0);
        setNotificationCursor(null);
        setNotificationPageError(false);
        setNotificationStatus("idle");
        setOpenMenu((current) => current === "notify" ? "" : current);
      }
      setUser(nextUser);
      return "authenticated" as const;
    } catch {
      // If identity cannot be refreshed, discard private notification state rather than reuse it.
      userIdRef.current = null;
      notificationFailedCursorRef.current = null;
      setNotifications([]);
      setNotificationUnreadCount(0);
      setNotificationCursor(null);
      setNotificationPageError(false);
      setNotificationStatus("error");
      setOpenMenu((current) => current === "notify" ? "" : current);
      return "unavailable" as const;
    }
  }, []);

  useEffect(() => {
    void refreshSession();
    const onFocus = () => { void refreshSession(); };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [pathname, refreshSession]);

  // 模式切换：进入演示清除真实身份状态（不混用身份）；退出演示恢复真实会话。
  const prevModeRef = useRef<"LIVE" | "DEMO" | null>(null);
  useEffect(() => {
    const prev = prevModeRef.current;
    prevModeRef.current = demoMode;
    if (prev === null || prev === demoMode) return;
    if (demoMode === "DEMO") {
      userIdRef.current = null;
      notificationFailedCursorRef.current = null;
      setUser(null);
      setNotifications([]);
      setNotificationUnreadCount(0);
      setNotificationCursor(null);
      setNotificationPageError(false);
      setNotificationStatus("idle");
      setOpenMenu((current) => (current === "notify" || current === "user") ? "" : current);
    } else {
      void refreshSession();
    }
  }, [demoMode, refreshSession]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpenMenu("");
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // 焦点管理（体验合同§10.3）：Escape关闭当前面板并把焦点还给触发入口。
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape" || !openMenu) return;
      const closing = openMenu;
      setOpenMenu("");
      if (closing === "search") searchBtnRef.current?.focus();
      else if (closing === "notify") notifyBtnRef.current?.focus();
      else userBtnRef.current?.focus();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [openMenu]);

  async function runSearch() {
    const q = searchQ.trim();
    if (!q) return;
    setSearching(true);
    setSearchStatus("loading");
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timeout = controller ? setTimeout(() => controller.abort(), SEARCH_TIMEOUT_MS) : null;
    try {
      const res = await fetch("/api/search?q=" + encodeURIComponent(q), {
        cache: "no-store",
        signal: controller?.signal,
      });
      if (!res.ok) throw new Error("SEARCH_HTTP_FAILED");
      const json = (await res.json()) as {
        ok?: boolean;
        works?: SearchWorks;
        knowledge?: SearchKnowledge;
        degraded?: boolean;
      };
      if (json.ok === false) throw new Error("SEARCH_FAILED");
      const foundWorks = json.works ?? [];
      const foundKnowledge = json.knowledge ?? [];
      setWorks(foundWorks);
      setKnowledge(foundKnowledge);
      // 只有所有适用来源正常完成且零结果才算 EMPTY；degraded 时即使有部分结果也如实提示。
      setSearchStatus(classifySearchResult({ worksCount: foundWorks.length, knowledgeCount: foundKnowledge.length, degraded: json.degraded }));
    } catch {
      // 失败不得伪装成“没有找到”：清空结果并进入 error。
      setWorks([]);
      setKnowledge([]);
      setSearchStatus("error");
    } finally {
      if (timeout) clearTimeout(timeout);
      setSearching(false);
    }
  }

  // G07-FINAL-06：401 身份失效时同步清除全部私有通知状态（列表/未读数/游标/失败游标/续页错误）。
  function clearPrivateNotificationState() {
    const cleared = clearedNotificationState();
    notificationFailedCursorRef.current = cleared.failedCursor;
    setNotifications(cleared.notifications);
    setNotificationUnreadCount(cleared.unreadCount);
    setNotificationCursor(cleared.cursor);
    setNotificationPageError(cleared.pageError);
    setNotificationLoadingMore(false);
  }

  async function openNotify() {
    if (openMenu === "notify") {
      setOpenMenu("");
      return;
    }
    const sessionState = await refreshSession();
    setOpenMenu("notify");
    if (sessionState !== "authenticated") {
      setNotificationStatus(sessionState === "unauthenticated" ? "auth_required" : "error");
      setNotifications([]);
      setNotificationUnreadCount(0);
      setNotificationCursor(null);
      setNotificationPageError(false);
      return;
    }
    notificationActorRef.current = userIdRef.current;
    notificationFailedCursorRef.current = null;
    setNotificationStatus("loading");
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (res.status === 401) {
        userIdRef.current = null;
        setUser(null);
        setNotifications([]);
        setNotificationUnreadCount(0);
        setNotificationCursor(null);
        setNotificationPageError(false);
        notificationFailedCursorRef.current = null;
        setNotificationStatus("auth_required");
        return;
      }
      if (!res.ok) throw new Error("NOTIFICATION_READ_FAILED");
      const json = (await res.json()) as {
        notifications?: Notification[];
        unread_count?: number;
        next_cursor?: string | null;
      };
      // 首屏读取：账户若在请求期间切换则丢弃结果，不写回新账户。
      if (notificationActorRef.current !== userIdRef.current) return;
      const applied = applyNotificationPage({ current: [], page: json, append: false });
      setNotifications(applied.notifications);
      setNotificationUnreadCount(applied.unreadCount);
      setNotificationCursor(applied.cursor);
      setNotificationStatus("ready");
    } catch {
      if (notificationActorRef.current !== userIdRef.current) return;
      setNotifications([]);
      setNotificationUnreadCount(0);
      setNotificationCursor(null);
      setNotificationPageError(false);
      notificationFailedCursorRef.current = null;
      setNotificationStatus("error");
    }
  }

  // GL-007：续页按 next_cursor 追加，稳定倒序、去重；不漏不重。
  async function loadMoreNotifications() {
    if (!notificationCursor || notificationLoadingMore) return;
    const cursor = notificationCursor;
    notificationActorRef.current = userIdRef.current;
    setNotificationLoadingMore(true);
    try {
      const res = await fetch("/api/notifications?cursor=" + encodeURIComponent(cursor), { cache: "no-store" });
      if (res.status === 401) {
        await refreshSession();
        clearPrivateNotificationState();
        setNotificationStatus("auth_required");
        return;
      }
      if (!res.ok) throw new Error("NOTIFICATION_PAGE_FAILED");
      const json = (await res.json()) as {
        notifications?: Notification[];
        unread_count?: number;
        next_cursor?: string | null;
      };
      if (notificationActorRef.current !== userIdRef.current) return;
      setNotifications((current) => applyNotificationPage({ current, page: json, append: true }).notifications);
      const applied = applyNotificationPage({ current: [], page: json, append: false });
      setNotificationUnreadCount(applied.unreadCount);
      setNotificationCursor(applied.cursor);
      notificationFailedCursorRef.current = null;
      setNotificationPageError(false);
    } catch {
      if (notificationActorRef.current !== userIdRef.current) return;
      // 失败游标 = 本次尝试的游标；保留已加载页，重试从此游标继续而非回到首屏。
      notificationFailedCursorRef.current = cursor;
      const failure = resolveNotificationFailureState({ hasLoadedItems: notifications.length > 0 });
      setNotificationStatus(failure.status);
      setNotificationPageError(failure.pageError);
    } finally {
      setNotificationLoadingMore(false);
    }
  }

  // GL-009 REV-G4-06-RETRY：面板内显式重试。续页失败后从失败游标继续并保留已加载页，
  // 首屏失败才从首屏重读；账户切换时旧请求结果被丢弃，不写回新账户。
  async function retryNotifications() {
    const sessionState = await refreshSession();
    if (sessionState !== "authenticated") {
      setNotificationStatus(sessionState === "unauthenticated" ? "auth_required" : "error");
      setNotificationPageError(false);
      return;
    }
    const actor = userIdRef.current;
    const retry = resolveRetryRequest({
      failedCursor: notificationFailedCursorRef.current,
      hasLoadedPages: notifications.length > 0,
    });
    notificationActorRef.current = actor;
    if (retry.append) {
      // 续页重试：保留已加载列表，仅标记正在加载。
      setNotificationPageError(false);
      setNotificationLoadingMore(true);
    } else {
      setNotificationStatus("loading");
    }
    try {
      const url = retry.cursor
        ? "/api/notifications?cursor=" + encodeURIComponent(retry.cursor)
        : "/api/notifications";
      const res = await fetch(url, { cache: "no-store" });
      if (res.status === 401) {
        await refreshSession();
        clearPrivateNotificationState();
        setNotificationStatus("auth_required");
        return;
      }
      if (!res.ok) throw new Error("NOTIFICATION_RETRY_FAILED");
      const json = (await res.json()) as {
        notifications?: Notification[];
        unread_count?: number;
        next_cursor?: string | null;
      };
      if (notificationActorRef.current !== userIdRef.current || actor !== userIdRef.current) return;
      setNotifications((current) => applyNotificationPage({ current, page: json, append: retry.append }).notifications);
      const applied = applyNotificationPage({ current: [], page: json, append: false });
      setNotificationUnreadCount(applied.unreadCount);
      setNotificationCursor(applied.cursor);
      notificationFailedCursorRef.current = null;
      setNotificationPageError(false);
      setNotificationStatus("ready");
    } catch {
      if (notificationActorRef.current !== userIdRef.current || actor !== userIdRef.current) return;
      if (retry.append) {
        const failure = resolveNotificationFailureState({ hasLoadedItems: true });
        setNotificationStatus(failure.status);
        setNotificationPageError(failure.pageError);
      } else {
        setNotificationStatus("error");
        setNotificationPageError(false);
      }
    } finally {
      if (retry.append) setNotificationLoadingMore(false);
    }
  }

  async function markNotificationRead(notificationId: string) {
    // G07-FINAL-05：绑定请求发起时的账户；迟到的 PATCH 响应不得写回切换后的账户。
    const actor = userIdRef.current;
    try {
      const response = await fetch("/api/notifications", {
        method: "PATCH",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notification_id: notificationId, read: true }),
      });
      if (response.status === 401) {
        await refreshSession();
        return;
      }
      if (!response.ok) throw new Error("NOTIFICATION_UPDATE_FAILED");
      const result = await response.json() as { notification?: Notification; unread_count?: number };
      if (!shouldApplyNotificationMutation(actor, userIdRef.current)) return;
      if (result.notification) {
        setNotifications((current) => current.map((item) => item.id === notificationId ? result.notification! : item));
      }
      setNotificationUnreadCount(Number(result.unread_count ?? 0));
    } catch {
      if (!shouldApplyNotificationMutation(actor, userIdRef.current)) return;
      setNotificationStatus("error");
    }
  }

  async function markAllNotificationsRead() {
    const actor = userIdRef.current;
    try {
      const response = await fetch("/api/notifications", {
        method: "PATCH",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mark_all_read: true }),
      });
      if (response.status === 401) {
        await refreshSession();
        return;
      }
      if (!response.ok) throw new Error("NOTIFICATION_UPDATE_FAILED");
      if (!shouldApplyNotificationMutation(actor, userIdRef.current)) return;
      setNotifications((current) => current.map((item) => ({ ...item, read: true })));
      setNotificationUnreadCount(0);
      setNotificationCursor(null);
      setNotificationPageError(false);
    } catch {
      if (!shouldApplyNotificationMutation(actor, userIdRef.current)) return;
      setNotificationStatus("error");
    }
  }

  async function logout() {
    setLogoutError(false);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      const result = await response.json() as { ok?: boolean; server_revoked?: boolean };
      if (!response.ok || result.ok !== true) throw new Error("LOGOUT_NOT_ACKNOWLEDGED");
      // GL-012：如实呈现当前浏览器退出与服务端撤销的区别，不冒充全设备登出。
      setLogoutNotice(result.server_revoked === true ? "server_revoked" : "cookie_only");
    } catch {
      setLogoutError(true);
      return;
    }
    userIdRef.current = null;
    setUser(null);
    setNotifications([]);
    setNotificationUnreadCount(0);
    setNotificationCursor(null);
    setNotificationPageError(false);
    setNotificationStatus("idle");
    setOpenMenu("");
    router.push("/");
    router.refresh();
  }

  const roles = user?.roles ?? [];
  const isOperator = roles.includes("operator") || roles.includes("reviewer");
  const visibleNav = isOperator
    ? [...NAV_ITEMS, { href: "/admin", label: "运营管理 Admin" }]
    : NAV_ITEMS;

  return (
    <div className="mo-nav-wrap" ref={wrapRef}>
      <nav className="mo-nav" aria-label="全局主导航">
        <Link href="/" className="mo-nav__brand">
          <strong>墨痕</strong>
          <span>历史文化 · 当下发现</span>
        </Link>

        <div className="mo-nav__links">
          {visibleNav.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`mo-nav__link${active ? " is-active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="mo-nav__tools">
          <button
            ref={searchBtnRef}
            className="mo-nav__tool"
            title="搜索"
            aria-label="搜索"
            aria-expanded={openMenu === "search"}
            aria-haspopup="dialog"
            onClick={() => setOpenMenu(openMenu === "search" ? "" : "search")}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <circle cx="11" cy="11" r="6.5" />
              <path d="M16 16l4.5 4.5" />
            </svg>
            <span className="mo-nav__tool-label">搜索</span>
          </button>
          <button
            ref={notifyBtnRef}
            className="mo-nav__tool"
            title={notificationUnreadCount > 0 ? "通知，" + notificationUnreadCount + "条未读" : "通知"}
            aria-label={notificationUnreadCount > 0 ? "通知，" + notificationUnreadCount + "条未读" : "通知"}
            aria-expanded={openMenu === "notify"}
            aria-haspopup="dialog"
            onClick={() => void openNotify()}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M6 9a6 6 0 1112 0c0 4 1.5 5.5 1.5 5.5H4.5S6 13 6 9z" />
              <path d="M10 18.5a2 2 0 004 0" />
            </svg>
            <span className="mo-nav__tool-label">通知</span>
            {notificationUnreadCount > 0 && (
              <span className="mo-nav__count" aria-hidden="true">
                {notificationUnreadCount > 99 ? "99+" : notificationUnreadCount}
              </span>
            )}
          </button>
          <button
            ref={userBtnRef}
            className="mo-nav__tool mo-nav__tool--avatar"
            title={user ? user.username : "登录"}
            aria-label="用户"
            aria-expanded={openMenu === "user"}
            aria-haspopup="dialog"
            onClick={() => setOpenMenu(openMenu === "user" ? "" : "user")}
          >
            {user ? (
              (user.username || user.email).slice(0, 1)
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <circle cx="12" cy="8.5" r="3.6" />
                <path d="M4.8 20c1.1-3.4 3.9-5.2 7.2-5.2s6.1 1.8 7.2 5.2" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {logoutNotice && (
        <p className="mo-nav__logout-notice" role="status">
          {logoutNotice === "server_revoked"
            ? "已退出当前浏览器，并撤销本设备会话令牌。"
            : "已退出当前浏览器（未启用服务端会话撤销）。其他设备会话不受影响。"}
        </p>
      )}

      {openMenu === "search" && (
        <div className="mo-nav__panel" role="dialog" aria-label="搜索面板">
          <div className="mo-nav__search-row">
            <input
              className="mo-nav__search-input"
              placeholder="搜作品或历史知识…"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void runSearch();
              }}
              autoFocus
            />
            <button className="mo-nav__search-go" onClick={() => void runSearch()} disabled={searching}>
              {searching ? "…" : "搜索"}
            </button>
          </div>
          {searchStatus === "loading" && (
            <div className="mo-nav__empty" role="status">正在搜索…</div>
          )}
          {searchStatus === "error" && (
            <div className="mo-nav__empty" role="alert">搜索暂不可用，请重试。</div>
          )}
          {searchStatus === "empty" && (
            <div className="mo-nav__empty">没有找到匹配的作品或知识。</div>
          )}
          {searchStatus === "degraded" && (
            <div className="mo-nav__empty" role="status">部分来源暂不可用，以下为已找到的结果。</div>
          )}
          {works.length > 0 && (
            <div className="mo-nav__result-group">
              <div className="mo-nav__result-label">作品</div>
              {works.map((w) => (
                <Link
                  key={w.work_id}
                  href={buildWatchHref(w, { from: "search", returnAnchor: pathname || "/" })}
                  className="mo-nav__result"
                >
                  {w.title}
                </Link>
              ))}
            </div>
          )}
          {knowledge.length > 0 && (
            <div className="mo-nav__result-group">
              <div className="mo-nav__result-label">知识</div>
              {knowledge.map((k) => (
                <div key={k.id} className="mo-nav__result mo-nav__result--knowledge">
                  {k.snippet}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {openMenu === "notify" && (
        <div className="mo-nav__panel" role="dialog" aria-label="通知面板">
          <div className="mo-nav__notify-head">
            <strong>通知{notificationUnreadCount > 0 ? " · " + notificationUnreadCount + "条未读" : ""}</strong>
            {notificationUnreadCount > 0 && (
              <button type="button" onClick={() => void markAllNotificationsRead()}>全部已读</button>
            )}
          </div>
          {notificationStatus === "loading" ? (
            <div className="mo-nav__empty">正在读取通知…</div>
          ) : notificationStatus === "auth_required" ? (
            <div className="mo-nav__empty">请先登录后查看通知。</div>
          ) : notificationStatus === "error" ? (
            <div className="mo-nav__empty" role="alert">
              通知暂不可用。
              <button type="button" className="mo-nav__retry" onClick={() => void retryNotifications()}>重试</button>
            </div>
          ) : notifications.length === 0 ? (
            <div className="mo-nav__empty">暂无通知。</div>
          ) : (
            <>
              {notifications.map((n) => (
                <div key={n.id} className={"mo-nav__notify" + (n.read ? " is-read" : "")}>
                  <strong>{n.title}</strong>
                  <span>{n.body}</span>
                  {n.read ? <small>已读</small> : (
                    <button type="button" onClick={() => void markNotificationRead(n.id)}>标记已读</button>
                  )}
                </div>
              ))}
              {notificationPageError ? (
                <div className="mo-nav__empty" role="alert">
                  加载更多通知失败。
                  <button type="button" className="mo-nav__retry" onClick={() => void retryNotifications()}>重试</button>
                </div>
              ) : notificationCursor ? (
                <button
                  type="button"
                  className="mo-nav__more"
                  disabled={notificationLoadingMore}
                  onClick={() => void loadMoreNotifications()}
                >
                  {notificationLoadingMore ? "加载中…" : "加载更多"}
                </button>
              ) : null}
            </>
          )}
        </div>
      )}

      {openMenu === "user" && (
        <div className="mo-nav__panel" role="dialog" aria-label="账户菜单">
          {user ? (
            <>
              <div className="mo-nav__result-label">{user.email}</div>
              <div className="mo-nav__user-line">
                {roles.map((r) => ROLE_LABELS[r] || r).join(" · ") || "成员"}
              </div>
              {user.account_status && (
                <div className="mo-nav__account-status" aria-label="账户状态">
                  账户状态：{ROLE_LABELS_ACCOUNT[user.account_status] ?? user.account_status}
                </div>
              )}
              <Link href="/personal" className="mo-nav__user-action">
                个人空间 Personal Space
              </Link>
              {isOperator && (
                <Link href="/admin" className="mo-nav__user-action">
                  进入运营后台
                </Link>
              )}
              {logoutError && <p role="alert">退出未完成，请重试。</p>}
              <Link href="/about" className="mo-nav__user-action">
                关于与帮助
              </Link>
              <button className="mo-nav__user-action mo-nav__user-logout" onClick={() => void logout()}>
                退出登录
              </button>
            </>
          ) : (
            <>
              <div className="mo-nav__result-label">尚未登录</div>
              <Link href="/login" className="mo-nav__user-action">
                登录
              </Link>
              <Link href="/register" className="mo-nav__user-action">
                注册
              </Link>
              <Link href="/about" className="mo-nav__user-action">
                关于与帮助
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
