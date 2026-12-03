"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

const NAV_ITEMS = [
  { href: "/", label: "首页" },
  { href: "/studio", label: "创作 Studio" },
  { href: "/watch", label: "观看 WATCH" },
  { href: "/explore", label: "探索 EXP" },
];

const ROLE_LABELS: Record<string, string> = {
  member: "访客",
  creator: "创作者",
  operator: "运营",
  reviewer: "审核",
};

type SearchWorks = { work_id: string; title: string; revision_no: string }[];
type SearchKnowledge = { id: string; kind: string; snippet: string }[];
type Notification = { id: string; type: string; title: string; body: string; read: boolean; created_at: string };
type SessionUser = { user_id: string; email: string; username: string; roles: string[] };

export default function GlobalNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [logoutError, setLogoutError] = useState(false);
  const [openMenu, setOpenMenu] = useState<"" | "search" | "notify" | "user">("");
  const [searchQ, setSearchQ] = useState("");
  const [works, setWorks] = useState<SearchWorks>([]);
  const [knowledge, setKnowledge] = useState<SearchKnowledge>([]);
  const [searched, setSearched] = useState(false);
  const [searching, setSearching] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notificationUnreadCount, setNotificationUnreadCount] = useState(0);
  const [notificationStatus, setNotificationStatus] = useState<"idle" | "loading" | "ready" | "auth_required" | "error">("idle");
  const userIdRef = useRef<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const refreshSession = useCallback(async () => {
    try {
      const response = await fetch("/api/session/me", { cache: "no-store" });
      if (!response.ok) {
        userIdRef.current = null;
        setNotifications([]);
        setNotificationUnreadCount(0);
        setNotificationStatus("error");
        setOpenMenu((current) => current === "notify" ? "" : current);
        return "unavailable" as const;
      }
      const result = await response.json();
      const nextUser = result.authenticated ? result.user as SessionUser : null;
      const nextUserId = nextUser?.user_id ?? null;
      if (!nextUser || !nextUserId) {
        userIdRef.current = null;
        setUser(null);
        setNotifications([]);
        setNotificationUnreadCount(0);
        setNotificationStatus("idle");
        setOpenMenu((current) => current === "notify" ? "" : current);
        return "unauthenticated" as const;
      }
      if (userIdRef.current !== nextUserId) {
        userIdRef.current = nextUserId;
        setNotifications([]);
        setNotificationUnreadCount(0);
        setNotificationStatus("idle");
        setOpenMenu((current) => current === "notify" ? "" : current);
      }
      setUser(nextUser);
      return "authenticated" as const;
    } catch {
      // If identity cannot be refreshed, discard private notification state rather than reuse it.
      userIdRef.current = null;
      setNotifications([]);
      setNotificationUnreadCount(0);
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

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpenMenu("");
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  async function runSearch() {
    const q = searchQ.trim();
    if (!q) return;
    setSearching(true);
    setSearched(true);
    try {
      const res = await fetch("/api/search?q=" + encodeURIComponent(q));
      const json = (await res.json()) as { ok?: boolean; works?: SearchWorks; knowledge?: SearchKnowledge };
      setWorks(json.works ?? []);
      setKnowledge(json.knowledge ?? []);
    } catch {
      setWorks([]);
      setKnowledge([]);
    } finally {
      setSearching(false);
    }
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
      return;
    }
    setNotificationStatus("loading");
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (res.status === 401) {
        userIdRef.current = null;
        setUser(null);
        setNotifications([]);
        setNotificationUnreadCount(0);
        setNotificationStatus("auth_required");
        return;
      }
      if (!res.ok) throw new Error("NOTIFICATION_READ_FAILED");
      const json = (await res.json()) as { notifications?: Notification[]; unread_count?: number };
      setNotifications(json.notifications ?? []);
      setNotificationUnreadCount(Number(json.unread_count ?? 0));
      setNotificationStatus("ready");
    } catch {
      setNotifications([]);
      setNotificationUnreadCount(0);
      setNotificationStatus("error");
    }
  }

  async function markNotificationRead(notificationId: string) {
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
      if (result.notification) {
        setNotifications((current) => current.map((item) => item.id === notificationId ? result.notification! : item));
      }
      setNotificationUnreadCount(Number(result.unread_count ?? 0));
    } catch {
      setNotificationStatus("error");
    }
  }

  async function markAllNotificationsRead() {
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
      setNotifications((current) => current.map((item) => ({ ...item, read: true })));
      setNotificationUnreadCount(0);
    } catch {
      setNotificationStatus("error");
    }
  }

  async function logout() {
    setLogoutError(false);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      const result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error("LOGOUT_NOT_ACKNOWLEDGED");
    } catch {
      setLogoutError(true);
      return;
    }
    userIdRef.current = null;
    setUser(null);
    setNotifications([]);
    setNotificationUnreadCount(0);
    setNotificationStatus("idle");
    setOpenMenu("");
    router.push("/");
    router.refresh();
  }

  const roles = user?.roles ?? [];
  const isOperator = roles.includes("operator") || roles.includes("reviewer");
  const hasResults = works.length > 0 || knowledge.length > 0;
  const modeNavigation = pathname === "/" ? [] : NAV_ITEMS;
  const visibleNav = isOperator
    ? [...modeNavigation, { href: "/admin", label: "运营管理 Admin" }]
    : modeNavigation;

  return (
    <div className="mo-nav-wrap" ref={wrapRef}>
      <nav className="mo-nav">
        <Link href="/" className="mo-nav__brand">
          <strong>墨痕</strong>
          <span>MoHen</span>
        </Link>

        <div className="mo-nav__links">
          {visibleNav.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`mo-nav__link${active ? " is-active" : ""}`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="mo-nav__tools">
          <button
            className="mo-nav__tool"
            title="搜索"
            aria-label="搜索"
            onClick={() => setOpenMenu(openMenu === "search" ? "" : "search")}
          >
            搜
          </button>
          <button className="mo-nav__tool" title={notificationUnreadCount > 0 ? "通知，" + notificationUnreadCount + "条未读" : "通知"} aria-label={notificationUnreadCount > 0 ? "通知，" + notificationUnreadCount + "条未读" : "通知"} onClick={() => void openNotify()}>
            讯{notificationUnreadCount > 0 ? " " + (notificationUnreadCount > 99 ? "99+" : String(notificationUnreadCount)) : ""}
          </button>
          <button
            className="mo-nav__tool mo-nav__tool--avatar"
            title={user ? user.username : "登录"}
            aria-label="用户"
            onClick={() => setOpenMenu(openMenu === "user" ? "" : "user")}
          >
            {user ? (user.username || user.email).slice(0, 1) : "登"}
          </button>
        </div>
      </nav>

      {openMenu === "search" && (
        <div className="mo-nav__panel">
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
          {searched && !hasResults && (
            <div className="mo-nav__empty">没有找到匹配的作品或知识。</div>
          )}
          {works.length > 0 && (
            <div className="mo-nav__result-group">
              <div className="mo-nav__result-label">作品</div>
              {works.map((w) => (
                <Link key={w.work_id} href="/watch" className="mo-nav__result">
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
        <div className="mo-nav__panel">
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
            <div className="mo-nav__empty" role="alert">通知暂不可用，请重新打开查看。</div>
          ) : notifications.length === 0 ? (
            <div className="mo-nav__empty">暂无通知。</div>
          ) : (
            notifications.map((n) => (
              <div key={n.id} className={"mo-nav__notify" + (n.read ? " is-read" : "")}>
                <strong>{n.title}</strong>
                <span>{n.body}</span>
                {n.read ? <small>已读</small> : (
                  <button type="button" onClick={() => void markNotificationRead(n.id)}>标记已读</button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {openMenu === "user" && (
        <div className="mo-nav__panel">
          {user ? (
            <>
              <div className="mo-nav__result-label">{user.email}</div>
              <div className="mo-nav__user-line">
                {roles.map((r) => ROLE_LABELS[r] || r).join(" · ") || "访客"}
              </div>
              {isOperator && (
                <Link href="/admin" className="mo-nav__user-action">
                  进入运营后台
                </Link>
              )}
              {logoutError && <p role="alert">退出未完成，请重试。</p>}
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
            </>
          )}
        </div>
      )}
    </div>
  );
}
