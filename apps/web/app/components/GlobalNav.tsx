"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { buildWatchHref } from "../../lib/watch-entry";
import { useMohenHost } from "../lib/mohen/host-context";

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
type Notification = { id: string; type: string; title: string; body: string; read: boolean; created_at: string };
type SessionUser = { user_id: string; email: string; username: string; roles: string[] };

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
  const [searched, setSearched] = useState(false);
  const [searching, setSearching] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notificationUnreadCount, setNotificationUnreadCount] = useState(0);
  const [notificationStatus, setNotificationStatus] = useState<"idle" | "loading" | "ready" | "auth_required" | "error">("idle");
  const userIdRef = useRef<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const searchBtnRef = useRef<HTMLButtonElement>(null);
  const notifyBtnRef = useRef<HTMLButtonElement>(null);
  const userBtnRef = useRef<HTMLButtonElement>(null);

  const refreshSession = useCallback(async () => {
    // 演示模式：不读取真实账户身份（DemoActor 由固定横幅标识，不映射 public.users）。
    if (demoModeRef.current === "DEMO") {
      userIdRef.current = null;
      setNotifications([]);
      setNotificationUnreadCount(0);
      setNotificationStatus("idle");
      setOpenMenu((current) => current === "notify" ? "" : current);
      return "unauthenticated" as const;
    }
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

  // 模式切换：进入演示清除真实身份状态（不混用身份）；退出演示恢复真实会话。
  const prevModeRef = useRef<"LIVE" | "DEMO" | null>(null);
  useEffect(() => {
    const prev = prevModeRef.current;
    prevModeRef.current = demoMode;
    if (prev === null || prev === demoMode) return;
    if (demoMode === "DEMO") {
      userIdRef.current = null;
      setUser(null);
      setNotifications([]);
      setNotificationUnreadCount(0);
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
          {searched && !hasResults && (
            <div className="mo-nav__empty">没有找到匹配的作品或知识。</div>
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
        <div className="mo-nav__panel" role="dialog" aria-label="账户菜单">
          {user ? (
            <>
              <div className="mo-nav__result-label">{user.email}</div>
              <div className="mo-nav__user-line">
                {roles.map((r) => ROLE_LABELS[r] || r).join(" · ") || "成员"}
              </div>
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
