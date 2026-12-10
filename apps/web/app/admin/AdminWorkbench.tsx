"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ProductionRelationSummary } from "../../lib/read-model-bridge";
import type { AdminOverview } from "../../lib/admin-overview";
import type { DecidedWork, SubmittedWork } from "../../lib/publication";
import type { Beat } from "../../lib/studio-creation";
import KnowledgeAssetInspector from "./KnowledgeAssetInspector";
import KnowledgeChainAssets from "./KnowledgeChainAssets";
import GovernanceLedger from "./GovernanceLedger";
import GovernanceRecordsIndex from "./GovernanceRecordsIndex";
import GovernanceTaskActions from "./GovernanceTaskActions";
import AccessGovernance from "./AccessGovernance";
import QualityGovernance from "./QualityGovernance";
import ExecutionReadiness from './ExecutionReadiness';
import EngagementStats from './EngagementStats';
import {
  ADMIN_WORKSPACES,
  DECISION_IDENTITIES,
  GOVERNANCE_PATHS,
  GOVERNANCE_QUEUES,
  PATH_STATUS_LABELS,
  QUEUE_STATE_LABELS,
} from "../../lib/admin-workspaces";
import { registerWorkfaceAdapterIfAbsent, notifyWorkfaceContextChange } from "../lib/mohen/adapter-contract";
import type { TypedRefV1 } from "../lib/mohen/types";
import Link from "next/link";
import { buildWatchHref } from "../../lib/watch-entry";

function parseBeats(content: string): Beat[] {
  try {
    const c = JSON.parse(content || "{}") as { beats?: Beat[] };
    return Array.isArray(c.beats) ? c.beats : [];
  } catch {
    return [];
  }
}

const REVIEW_TABS = ["待审核", "待修改", "已通过", "已拒绝"];
const PUBLISH_TABS = ["已发布", "定时发布", "下架撤回"];

type SessionUser = { user_id: string; email: string; username: string; roles: string[] };
type PendingWork = {
  work_id: string;
  revision_id: string;
  title: string;
  revision_no: string;
  content: string;
  created_at: string;
};
type AdminUser = {
  user_id: string;
  email: string;
  username: string;
  roles: string[];
  status: string;
  created_at: string;
  class?: "real" | "test" | "machine" | "probe";
};
/** 账号分类标签：真实运营 / 测试 / 机器评审 / 探针，全部是真实注册行。 */
const ACCOUNT_CLASS_LABELS: Record<"real" | "test" | "machine" | "probe", string> = {
  real: "真实账号",
  test: "测试账号",
  machine: "机器身份",
  probe: "探针账号",
};
/** 总览四态文案：读取中与读不到要分开，不能用「—」含糊。 */
const OVERVIEW_FALLBACK: Record<"idle" | "loading" | "ok" | "failed", string> = {
  idle: "尚未读取",
  loading: "正在读取库内真实数字…",
  ok: "总览为空",
  failed: "读不到总览（无权限或服务异常）",
};
type PublishedWork = {
  work_id: string;
  revision_id: string;
  title: string;
  revision_no?: string | number;
  published_at?: string;
};

export default function AdminWorkbench({ summary }: { summary: ProductionRelationSummary }) {
  // 管理台只走真实接口：没有演示旁路，也没有「拿不到就不发请求」的降级。
  const apiFetch = useCallback(
    (input: RequestInfo | URL, init?: RequestInit) => fetch(input, init),
    [],
  );
  const adminWorkspaceRef = useRef(0);
  const adminTaskRef = useRef<{ workId: string; revisionId: string } | null>(null);
  // C-06 适配器V2：Admin 只向唯一墨痕宿主提供最小情境与返回锚点；
  // 真实治理协作事件接线授权前 getAllowedActions 为诚实空列表，不产生事件/回执。
  // A-10（B3 §11.6.7）：选中治理任务后最小传递 taskRef 与工作面身份，不传明文凭据。
  useEffect(() => {
    registerWorkfaceAdapterIfAbsent({
      id: "admin",
      label: "运营管理 Admin",
      getContext: () => {
        const typedObjectRefs: TypedRefV1[] = [];
        if (adminTaskRef.current) {
          typedObjectRefs.push({
            dataMode: "LIVE",
            type: "work",
            id: adminTaskRef.current.workId,
            revision: adminTaskRef.current.revisionId,
            sourceSurface: "admin",
          });
        }
        return {
          surface: "admin",
          label: "运营管理 Admin",
          typedObjectRefs,
          intent: "governance_overview",
          purpose: "admin_work",
          scope: [ADMIN_WORKSPACES[adminWorkspaceRef.current]?.label ?? "治理总览"],
          returnAnchor: { surface: "admin", path: "/admin" },
          updatedAt: new Date().toISOString(),
        };
      },
      getAllowedActions: () => [],
      getReturnAnchor: () => ({ surface: "admin", path: "/admin" }),
      subscribeTaskState: () => () => {},
    });
  }, []);

  const [active, setActive] = useState(0);
  const [reviewTab, setReviewTab] = useState(0);
  const [publishTab, setPublishTab] = useState(0);

  // 登录状态
  const [user, setUser] = useState<SessionUser | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState(false);

  // 审核队列（operator）
  const [submitted, setSubmitted] = useState<SubmittedWork[]>([]);
  const [submittedLoading, setSubmittedLoading] = useState(false);

  // 已有编辑裁决（operator）：待修改 / 已通过待发布 / 已拒绝
  const [decided, setDecided] = useState<DecidedWork[]>([]);
  const [decidedLoading, setDecidedLoading] = useState(false);

  // 资格审核队列（reviewer）
  const [pending, setPending] = useState<PendingWork[]>([]);
  const [pendingLoading, setPendingLoading] = useState(false);

  // 用户列表
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  // 账号列表分页与筛选：库里有几百个探针/测试账号，一次全渲染会把权限治理区压到页面底部。
  const [userQuery, setUserQuery] = useState("");
  const [userClass, setUserClass] = useState<"all" | "real" | "test" | "machine" | "probe">("all");
  const [userStatus, setUserStatus] = useState<"all" | "active" | "disabled">("all");
  const [userPage, setUserPage] = useState(0);

  // 已发布作品（operator）：接 /api/admin/publications
  const [published, setPublished] = useState<PublishedWork[]>([]);
  const [publishedLoading, setPublishedLoading] = useState(false);
  const [unpublishing, setUnpublishing] = useState<string | null>(null);
  // 已发布作品的观看资格现状：内容一变即失效、须重签；内容不变就一直有效（不按日历到期）。
  const [qualification, setQualification] = useState<Record<string, { label: string; reason: string; state: string }>>({});
  // 全部作品清单（含草稿与未发布）：库里每一部作品都要能被看到。
  const [inventory, setInventory] = useState<Array<{
    work_id: string; title: string; latest_status: string | null;
    revisions: number; pointers: number; label: string; reason: string; published: boolean;
  }>>([]);
  // 平台真实总览（作品/知识资产/签核/账号/风险/近期决策）：回答「墨痕现在有什么」。
  // 类型以 lib/admin-overview 为准，避免前端再抄一份字段表造成漂移。
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  // 总览读取状态：「读取中」「读到了」「读不到」三态分开，不用「—」含糊过去。
  const [overviewStatus, setOverviewStatus] = useState<"idle" | "loading" | "ok" | "failed">("idle");

  // 操作反馈
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // A-02（B3 §11.6.3）：选中治理任务后展示对象身份、精确 Revision、权限依据与可执行动作。
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [decisionReason, setDecisionReason] = useState("");
  // 读取时间在挂载后写入，避免服务端/客户端时间不同造成水合不一致（HYD-01 同类缺陷）。
  const [queueReadAt, setQueueReadAt] = useState<string | null>(null);
  useEffect(() => {
    setQueueReadAt(new Date().toLocaleString("zh-CN", { hour12: false }));
  }, []);

  const roles = user?.roles ?? [];
  const isOperator = roles.includes("operator");
  const isReviewer = roles.includes("reviewer");

  const knowledgeCount = summary.entities.length + summary.stories.length;

  // 体验合同 §6.5—§6.8（MAB-ADMIN-GOV-SUPPLEMENT-01）：四类队列是真实责任投影；
  // 读不到就返回 null，由界面如实说明，不用静态卡片或样例顶替。
  const queueProjection = (key: string) => overview?.queues?.find((q) => String(q.key) === key) ?? null;

  // 账号列表：先筛后分页。计数始终按真实全集显示，筛选只影响「这一页看哪几条」，不影响合计。
  const USER_PAGE_SIZE = 20;
  const userMatched = users.filter((u) => {
    if (userClass !== "all" && (u.class ?? "real") !== userClass) return false;
    if (userStatus !== "all" && u.status !== userStatus) return false;
    const q = userQuery.trim().toLowerCase();
    if (!q) return true;
    return `${u.email ?? ""} ${u.username ?? ""} ${(u.roles ?? []).join(" ")}`.toLowerCase().includes(q);
  });
  const userPageCount = Math.max(1, Math.ceil(userMatched.length / USER_PAGE_SIZE));
  const userPageSafe = Math.min(userPage, userPageCount - 1);
  const userPageRows = userMatched.slice(userPageSafe * USER_PAGE_SIZE, userPageSafe * USER_PAGE_SIZE + USER_PAGE_SIZE);

  // A-10：把当前工作区与选中治理任务同步给唯一宿主的最小情境（通知重读，不产生事件）。
  adminWorkspaceRef.current = active;
  const selectedPending = pending.find((w) => w.work_id === selectedTaskId) ?? null;
  adminTaskRef.current = selectedPending
    ? { workId: selectedPending.work_id, revisionId: selectedPending.revision_id }
    : null;
  useEffect(() => {
    notifyWorkfaceContextChange();
  }, [active, selectedTaskId]);

  const refreshUser = useCallback(async () => {
    try {
      const res = await apiFetch("/api/auth/me");
      const json = (await res.json()) as { authenticated?: boolean; user?: SessionUser };
      setUser(json.authenticated ? json.user ?? null : null);
    } catch {
      setUser(null);
    }
  }, []);

  const refreshSubmitted = useCallback(async () => {
    setSubmittedLoading(true);
    try {
      const res = await apiFetch("/api/works/submitted");
      if (res.ok) {
        const json = (await res.json()) as { works?: SubmittedWork[] };
        setSubmitted(json.works ?? []);
      } else {
        setSubmitted([]);
      }
    } catch {
      setSubmitted([]);
    } finally {
      setSubmittedLoading(false);
    }
  }, []);

  const refreshDecided = useCallback(async () => {
    setDecidedLoading(true);
    try {
      const res = await apiFetch("/api/works/decided");
      if (res.ok) {
        const json = (await res.json()) as { works?: DecidedWork[] };
        setDecided(json.works ?? []);
      } else {
        setDecided([]);
      }
    } catch {
      setDecided([]);
    } finally {
      setDecidedLoading(false);
    }
  }, []);

  const refreshPending = useCallback(async () => {
    setPendingLoading(true);
    try {
      const res = await apiFetch("/api/governance/gates/pending");
      if (res.ok) {
        const json = (await res.json()) as { works?: PendingWork[] };
        setPending(json.works ?? []);
      } else {
        setPending([]);
      }
    } catch {
      setPending([]);
    } finally {
      setPendingLoading(false);
    }
  }, []);

  const refreshUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const res = await apiFetch("/api/admin/users");
      if (res.ok) {
        const json = (await res.json()) as { users?: AdminUser[] };
        setUsers(json.users ?? []);
      } else {
        setUsers([]);
      }
    } catch {
      setUsers([]);
    } finally {
      setUsersLoading(false);
    }
  }, []);

  const refreshPublished = useCallback(async () => {
    setPublishedLoading(true);
    try {
      const res = await apiFetch("/api/admin/publications");
      if (res.ok) {
        const json = (await res.json()) as { publications?: PublishedWork[] };
        setPublished(json.publications ?? []);
      } else {
        setPublished([]);
      }
      // 资格现状与列表同批读取，保证「能看到」与「为何看不到」出自同一时刻。
      try {
        const qres = await apiFetch("/api/admin/works/qualification");
        if (qres.ok) {
          const qjson = (await qres.json()) as {
            works?: Array<{ work_id: string; label?: string; reason?: string; state?: string }>;
          };
          const map: Record<string, { label: string; reason: string; state: string }> = {};
          for (const w of qjson.works ?? []) {
            map[w.work_id] = { label: w.label ?? "", reason: w.reason ?? "", state: w.state ?? "" };
          }
          setQualification(map);
        } else {
          setQualification({});
        }
      } catch {
        setQualification({});
      }
      try {
        const ires = await apiFetch("/api/admin/works/inventory");
        if (ires.ok) {
          const ijson = (await ires.json()) as { works?: typeof inventory };
          setInventory(ijson.works ?? []);
        } else {
          setInventory([]);
        }
      } catch {
        setInventory([]);
      }
    } catch {
      setPublished([]);
    } finally {
      setPublishedLoading(false);
    }
  }, []);

  // 平台真实总览：与队列无关的另一条读路径，失败就显示「读不到」，不用旧数字顶替。
  const refreshOverview = useCallback(async () => {
    setOverviewStatus("loading");
    try {
      const res = await apiFetch("/api/admin/overview");
      if (res.ok) {
        const json = (await res.json()) as { overview?: typeof overview };
        setOverview(json.overview ?? null);
        setOverviewStatus(json.overview ? "ok" : "failed");
      } else {
        setOverview(null);
        setOverviewStatus("failed");
      }
    } catch {
      setOverview(null);
      setOverviewStatus("failed");
    }
  }, []);

  useEffect(() => {
    // 治理总览与待治理工作共用这份聚合（待治理工作的四类队列投影也在其中）：
    // 只在两个工作区读取，其余工作区不必多占一次库连接。
    if (isOperator && (active === 0 || active === 1)) void refreshOverview();
  }, [isOperator, active, refreshOverview]);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    if (isOperator) {
      void refreshSubmitted();
      void refreshDecided();
    }
  }, [isOperator, refreshSubmitted, refreshDecided]);

  useEffect(() => {
    if (isReviewer) void refreshPending();
  }, [isReviewer, refreshPending]);

  // 已发布列表只对运营身份开放；没有演示身份这一说。
  const canViewPublished = isOperator;

  useEffect(() => {
    if (active === 2 && canViewPublished) void refreshPublished();
  }, [active, canViewPublished, refreshPublished]);

  async function unpublish(workId: string, title: string) {
    setFeedback(null);
    setUnpublishing(workId);
    try {
      const res = await apiFetch(`/api/admin/publications/${encodeURIComponent(workId)}/unpublish`, {
        method: "POST",
      });
      const json = (await res.json()) as { ok?: boolean; reason?: string };
      if (res.ok && json.ok) {
        setFeedback({ ok: true, text: `已下架《${title}》，WATCH 将不再展示。` });
        await refreshPublished();
      } else {
        setFeedback({ ok: false, text: `下架失败：${json.reason ?? "未知原因"}` });
      }
    } catch {
      setFeedback({ ok: false, text: "下架失败：网络或服务端错误" });
    } finally {
      setUnpublishing(null);
    }
  }

  async function login() {
    setLoginBusy(true);
    setLoginError(false);
    try {
      const res = await apiFetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (res.ok) {
        setPassword("");
        await refreshUser();
      } else {
        setLoginError(true);
      }
    } catch {
      setLoginError(true);
    } finally {
      setLoginBusy(false);
    }
  }

  async function logout() {
    setFeedback(null);
    try {
      const response = await apiFetch("/api/auth/logout", { method: "POST" });
      const result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error("LOGOUT_NOT_ACKNOWLEDGED");
    } catch {
      setFeedback({ok:false,text:"退出未完成，请重试。"});
      return;
    }
    setUser(null);
    setSubmitted([]);
    setPending([]);
  }

  async function decide(workId: string, revisionId: string, decision: "approved" | "rejected") {
    setFeedback(null);
    const res = await apiFetch("/api/governance/gates/decisions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ work_id: workId, revision_id: revisionId, decision }),
    });
    const json = (await res.json()) as { ok?: boolean; reason?: string };
    if (res.ok && json.ok) {
      setFeedback({ ok: true, text: decision === "approved" ? "已签核通过，可交给运营发布。" : "已签核拒绝。" });
    } else {
      setFeedback({ ok: false, text: json.reason === "reviewer_forbidden" ? "无独立审核权限" : json.reason === "operator_conflict_self_review" ? "不能签核自己创作的作品（不代签、不自审）" : "签核失败" });
    }
    await refreshPending();
    if (isOperator) await refreshDecided();
  }

  async function publish(workId: string) {
    setFeedback(null);
    const res = await apiFetch(`/api/works/${workId}/publish`, { method: "POST" });
    const json = (await res.json()) as { ok?: boolean; reason?: string };
    if (res.ok && json.ok) {
      setFeedback({ ok: true, text: "已发布，作品对公众可见。" });
    } else {
      const zh: Record<string, string> = {
        reviewer_not_approved: "独立审核者尚未签核通过，暂不能发布。",
        no_submitted_revision: "没有待审修订。",
        no_provenance_refs: "作品缺少来源引用，暂不能发布。",
        decision_required: "该修订还没有通过编辑裁决，请先在资格审核里签核。",
        publish_eligibility_hold: "发布资格被门禁拦住（知识资格或权利状态变化），指针未动。",
        knowledge_not_current: "该修订的当前知识资格已失效，需重新走资格签发。",
        submission_required: "该修订缺少投稿冻结快照，不能发布。",
        operator_conflict_self_review: "发布人不能是作品创作者本人，请换运营账号操作。",
      };
      setFeedback({ ok: false, text: zh[json.reason ?? ""] ?? "发布失败" });
    }
    await refreshSubmitted();
    await refreshDecided();
    // 发布后立即重读已发布列表，保证「进入观看」链接与发布结果是同一次真实状态转换。
    if (canViewPublished) await refreshPublished();
  }

  async function toggleUserStatus(userId: string, status: "active" | "disabled") {
    setFeedback(null);
    const res = await apiFetch(`/api/admin/users/${userId}/status`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setFeedback({ ok: true, text: status === "disabled" ? "已禁用该账号。" : "已启用该账号。" });
    } else {
      setFeedback({ ok: false, text: "操作失败" });
    }
    await refreshUsers();
  }

  function showLogin(): boolean {
    return !user;
  }

  const legacyChip = (legacy: string[]) =>
    legacy.length === 0 ? null : (
      <span className="admin__badge admin__badge--muted">原入口：{legacy.join(" · ")}</span>
    );

  // A-02（B3 §11.6.3）：任务详情必须显示对象身份、精确 Revision、来源证据、当前状态、
  // 权限依据、可执行动作与失败/恢复条件；缺失对象不伪装已实现。
  const taskDetail = (w: PendingWork) => (
    <div className="admin__task-detail">
      <div className="admin__task-head">
        <strong>治理任务详情 · {w.title}</strong>
        <span className="admin__badge">primary_queue · independent</span>
      </div>
      <dl className="admin__task-grid">
        <div>
          <dt>对象身份</dt>
          <dd>work {w.work_id}</dd>
        </div>
        <div>
          <dt>精确 Revision</dt>
          <dd>{w.revision_id} · 版本 {w.revision_no}</dd>
        </div>
        <div>
          <dt>来源与证据</dt>
          <dd>正文来自 Studio 提交的不可变 WorkRevision；逐条来源与证据见下方分镜，未取得独立资格前不作为已签发史实。</dd>
        </div>
        <div>
          <dt>当前状态</dt>
          <dd>待独立签核（尚未产生 Reviewer 决定）</dd>
        </div>
        <div>
          <dt>权限依据</dt>
          <dd>服务端 Session 派生 Reviewer 身份，不接受客户端自报角色；Owner/Operator/Agent 不得代签。</dd>
        </div>
        <div>
          <dt>expectedVersion</dt>
          <dd>{w.revision_id}</dd>
        </div>
      </dl>
      <div className="admin__decision">
        <h3>决策面板</h3>
        <p className="admin__asset-meta">
          当前操作者：{user?.email ?? "未登录"}（Reviewer）· 影响对象：上面这一个精确 work + revision
        </p>
        <label className="admin__decision-label" htmlFor={`admin-reason-${w.work_id}`}>
          决定理由
        </label>
        <input
          id={`admin-reason-${w.work_id}`}
          className="admin__login-input"
          value={decisionReason}
          onChange={(e) => setDecisionReason(e.target.value)}
          placeholder="例如：某条引用缺少可回查来源"
        />
        <p className="admin__asset-meta">
          理由字段当前不被既有 gate decisions 接口接收，因此只在本页可见、不写入真源；该缺口如实登记为 HOLD，不伪造已持久化。
        </p>
        <div className="admin__decision-actions">
          <button className="admin__send" onClick={() => void decide(w.work_id, w.revision_id, "approved")}>
            确认签核通过
          </button>
          <button className="admin__send" onClick={() => void decide(w.work_id, w.revision_id, "rejected")}>
            退回并拒绝
          </button>
        </div>
      </div>
      <div className="admin__audit">
        <h3>审计时间线</h3>
        <ol className="admin__audit-list">
          <li>
            <span>{w.created_at}</span>Studio 提交精确修订 {w.revision_id}（版本 {w.revision_no}）
          </li>
          <li>
            <span>当前</span>进入独立审核队列，尚未产生 Reviewer 决定
          </li>
        </ol>
        <p className="admin__asset-meta">
          只显示真实提交时间与当前状态；跨域 AuditEvent 索引尚未接入（H-13/HOLD），不伪造历史决策记录。六门签发记录本身已在「治理记录」直读真源可查。
        </p>
      </div>
    </div>
  );

  return (
    <div className="admin">
      <div className="admin__body">
        <aside className="admin__sidebar">
          <div className="admin__sidebar-brand">运营管理 · 墨痕</div>
          <nav className="admin__nav" aria-label="治理工作区">
            {ADMIN_WORKSPACES.map((item, i) => (
              <button
                key={item.key}
                className={`admin__nav-item${active === i ? " is-active" : ""}`}
                onClick={() => {
                  setActive(i);
                  setFeedback(null);
                  if (i === 4 && isOperator) void refreshUsers();
                }}
              >
                {item.label}
                {item.kind === "hold" && <span className="admin__nav-hold">HOLD</span>}
              </button>
            ))}
          </nav>
          <div className="admin__auth">
            {user ? (
              <>
                <span className="admin__auth-role">
                  {/* PDW-00 §10.18.2：member 是已登录的普通成员，不是访客；"未登录"才是访客分支。 */}
                  {roles.map((r) => ({ member: "成员", creator: "创作者", operator: "运营", reviewer: "审核" }[r] || r)).join(" · ")}
                </span>
                <span style={{ fontSize: 11, color: "var(--mo-muted)" }}>{user.email}</span>
                <button className="admin__auth-btn" onClick={() => void logout()}>
                  退出登录
                </button>
              </>
            ) : (
              <span className="admin__auth-role">未登录</span>
            )}
          </div>
        </aside>

        <main className="admin__content">
          <div className="admin__header">
            <div className="admin__header-top">
              <h1>{ADMIN_WORKSPACES[active].label}</h1>
              {/* E-08：来源健康入口归入 Admin 自身工具区，不再以固定浮层覆盖全局 Header。 */}
              <a className="admin__tool-link" href="/admin/sources">
                来源健康
              </a>
            </div>
            <p>运营负责人工作台 · 八工作区 / 四类队列 / 六条治理路径</p>
            <p className="admin__migration-note">
              信息架构已按八工作区重组（体验合同§6）；原「运行概览/资格审核/作品审核/发布管理/知识资产/权限与撤权/用户管理/数据统计/系统设置」入口已全部映射至对应工作区，功能未删除。
            </p>
          </div>

          {feedback && (
            <div
              className="admin__hint"
              style={{ color: feedback.ok ? "#2f6b4f" : "#b0413e", borderColor: feedback.ok ? "#bfd8c9" : "#e6c3c0" }}
            >
              {feedback.text}
            </div>
          )}

          {/* 1 治理总览 */}
          {active === 0 && (
            <>
              <div className="admin__stat-grid">
                <div className="admin__stat">
                  <div className="admin__stat-label">知识资产</div>
                  <div className="admin__stat-value">{overview ? overview.knowledge.rows : "—"}</div>
                  <div className="admin__stat-note">
                    {overview
                      ? `${overview.knowledge.kinds} 类 · 当前有效 ${overview.knowledge.validObjects} 个对象`
                      : OVERVIEW_FALLBACK[overviewStatus]}
                  </div>
                </div>
                <div className="admin__stat">
                  <div className="admin__stat-label">作品</div>
                  <div className="admin__stat-value">{overview ? overview.works.total : "—"}</div>
                  <div className="admin__stat-note">
                    {overview
                      ? `已发布 ${overview.works.published} · 可观看 ${overview.works.watchable}`
                      : OVERVIEW_FALLBACK[overviewStatus]}
                  </div>
                </div>
                <div className="admin__stat">
                  <div className="admin__stat-label">签发记录</div>
                  <div className="admin__stat-value">{overview ? overview.gates.audits : "—"}</div>
                  <div className="admin__stat-note">
                    {overview
                      ? `当前有效 ${overview.gates.current} · 机器签发 ${overview.gates.machineSigned}`
                      : OVERVIEW_FALLBACK[overviewStatus]}
                  </div>
                </div>
                <div className="admin__stat">
                  <div className="admin__stat-label">账号</div>
                  <div className="admin__stat-value">{overview ? overview.users.total : (isOperator ? users.length : "—")}</div>
                  <div className="admin__stat-note">
                    {overview
                      ? `真实 ${overview.users.real} · 测试 ${overview.users.test} · 机器 ${overview.users.machine} · 探针 ${overview.users.probe}`
                      : OVERVIEW_FALLBACK[overviewStatus]}
                  </div>
                </div>
              </div>

              {overview && (
                <>
                <div className="admin__panel">
                  <div className="admin__panel-head">
                    <h2>墨痕现在有什么（硬事实）</h2>
                    <button className="admin__send" type="button" onClick={() => void refreshOverview()}>
                      重新读取
                    </button>
                  </div>
                  <div className="admin__table-wrap">
                    <table className="admin__table">
                      <thead>
                        <tr><th>面</th><th>存量</th><th>当前可用</th><th>缺口</th></tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>作品</td>
                          <td>{overview.works.total} 部（已发布 {overview.works.published}）</td>
                          <td>可观看 {overview.works.watchable} 部</td>
                          <td>需重签 {overview.works.needsResign} · 从未取得资格 {overview.works.neverQualified} · 未发布 {overview.works.unpublished}</td>
                        </tr>
                        <tr>
                          <td>知识资产</td>
                          <td>{overview.knowledge.rows} 行（{overview.knowledge.kinds} 类）</td>
                          <td>当前有效 {overview.knowledge.validObjects} 个对象</td>
                          <td>未获当前资格 {overview.knowledge.notCurrent}</td>
                        </tr>
                        <tr>
                          <td>签发</td>
                          <td>{overview.gates.audits} 条（独立签发 {overview.gates.independent}）</td>
                          <td>当前有效 {overview.gates.current}</td>
                          <td>历史无身份 {overview.gates.legacyUntrusted} · 机器签发 {overview.gates.machineSigned} · Owner 签发 {overview.gates.ownerSigned}</td>
                        </tr>
                        <tr>
                          <td>账号</td>
                          <td>{overview.users.total} 个（活跃 {overview.users.active}）</td>
                          <td>真实 {overview.users.real} · 测试 {overview.users.test} · 机器 {overview.users.machine}</td>
                          <td>探针账号 {overview.users.probe}（已停用）</td>
                        </tr>
                        <tr>
                          <td>待签候选</td>
                          <td>submitted {overview.candidates.submitted}</td>
                          <td>已消费 {overview.candidates.consumed}</td>
                          <td>HOLD {overview.candidates.hold}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <p className="admin__asset-meta">
                    读取时间 {overview.readAt.slice(0, 19)}；全部数字来自库内真实行与真实审计，「可观看/当前有效」只认内容绑定的资格，不按日历。
                  </p>
                </div>

                {/* 风险项：只读 control.invalidation_events（P08 精准失效）。不派发、不重审、不改状态。 */}
                <div className="admin__panel">
                  <h2>风险项（只读 · control.invalidation_events）</h2>
                  {overview.risk.invalidationTotal === 0 ? (
                    <div className="admin__empty">当前没有失效事件记录。失效只由内容/依赖指纹变化触发，不按日历产生。</div>
                  ) : (
                    <>
                      <div className="admin__table-wrap">
                        <table className="admin__table">
                          <thead>
                            <tr><th>处置状态</th><th>条数</th><th>最近一次</th></tr>
                          </thead>
                          <tbody>
                            {overview.risk.byDisposition.map((d) => (
                              <tr key={d.disposition}>
                                <td>{d.disposition}</td>
                                <td>{d.n}</td>
                                <td>{d.lastAt ? d.lastAt.slice(0, 19) : "—"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <p className="admin__asset-meta">
                        共 {overview.risk.invalidationTotal} 条，其中 BLOCKED {overview.risk.blocked} 条、未知依赖 {overview.risk.unknownDependency} 条
                        {overview.risk.lastAt ? `；最近一次 ${overview.risk.lastAt.slice(0, 19)}` : ""}。
                        这里是只读投影：不派发重审、不改处置状态；未处置的失效事件不等于已恢复，「未知依赖」按失败关闭处理。
                      </p>
                    </>
                  )}
                </div>

                {/* 近期决策：直读签发真源最近若干行，用于时间序；不复制 Receipt、不替代各域台账。 */}
                <div className="admin__panel">
                  <h2>近期决策时间序（只读 · control.gate_audits）</h2>
                  {overview.recent.length === 0 ? (
                    <div className="admin__empty">当前没有签发记录。</div>
                  ) : (
                    <>
                      <ul className="admin__audit-list">
                        {overview.recent.map((r) => (
                          <li className="admin__audit" key={`${r.gate_code}-${r.object_id}-${r.at ?? ""}`}>
                            <span className="admin__mono">{r.at ? r.at.slice(0, 19) : "未记录时间"}</span>
                            <span>
                              {r.gate_code} · {r.object_label} · {r.object_id.slice(0, 8)} · {r.result}
                            </span>
                            <span className="admin__badge admin__badge--muted">
                              {r.signer_kind === "machine" ? "机器签发" : r.signer_kind === "human" ? "人工身份" : "历史无身份"}
                              {r.current ? " · 当前有效" : " · 非当前有效"}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <p className="admin__asset-meta">
                        只列最近 {overview.recent.length} 条，按签署时间倒序（无签署时间的历史行退化为记录时间）。「历史无身份」行不可计为合格；
                        此处为只读回看，签批动作仍走独立签发与专业 Gate，不在此代签。
                      </p>
                    </>
                  )}
                </div>
                </>
              )}

              {/* B3 §11.6.2 第2条：四类主队列是主体首屏的一部分，不只藏在侧边栏目录里。 */}
              <div className="admin__panel">
                <h2>四类主队列概览</h2>
                <ul className="admin__queue-overview">
                  {GOVERNANCE_QUEUES.map((q) => {
                    const p = queueProjection(q.key);
                    return (
                      <li key={q.key}>
                        <button type="button" className="admin__queue-overview-item" onClick={() => { setActive(1); setFeedback(null); }}>
                          <span className={`admin__queue-state admin__queue-state--${q.state}`}>
                            {QUEUE_STATE_LABELS[q.state]}
                          </span>
                          <strong>{q.label}</strong>
                          <span className="admin__queue-overview-note">
                            {p
                              ? `待办 ${p.total} 件${p.overdue > 0 ? ` · 列出样本内超承诺时限 ${p.overdue} 件` : ""}${p.lastAt ? ` · 最近进展 ${p.lastAt.slice(0, 16)}` : " · 暂无进展记录"}`
                              : "待办数读取中或读取失败"}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <p className="admin__asset-meta">
                  待办数为真实业务行的责任分流投影（按队列规则从生产运行、研究任务、委托、门候选、失效事件推出），不是平台 KPI；
                  未接通状态指该队列的处置动作尚未接入，不等于队列为空。
                  <span className="admin__read-at">读取时间：{queueReadAt ?? "—"}</span>
                </p>
              </div>

              <div className="admin__panel">
                <h2>负责人周视角（体验合同§6.9）</h2>
                <p className="admin__asset-meta">
                  按周回放真实时间字段：新进、关闭、周末积压、平均停留，按责任方分组。
                  算不出来的项如实标注不可算，不用 0 冒充；这些数字用于发现问题，不生成个人处理量排行、不做绩效评分、不以处理数量驱动优先级。
                </p>
                {(overview?.weekly?.groups ?? []).map((g) => (
                  <div key={g.group}>
                    <h3>{g.label}</h3>
                    <p className="admin__asset-meta">
                      近 8 周合计：新进 {g.totals.newCount} · 关闭 {g.totals.closedCount} · 当前积压 {g.totals.backlogEnd}
                      {g.totals.avgDwellHours == null ? " · 平均停留不可算" : ` · 平均停留 ${g.totals.avgDwellHours} 小时`}
                    </p>
                    <table className="admin__table">
                      <thead>
                        <tr><th>周</th><th>新进</th><th>关闭</th><th>周末积压</th><th>平均停留</th></tr>
                      </thead>
                      <tbody>
                        {g.weeks.map((w) => (
                          <tr key={`${g.group}-${w.weekStart}`}>
                            <td className="admin__mono">{w.label}</td>
                            <td>{w.newCount}</td>
                            <td>{w.closedCount}</td>
                            <td>{w.backlogEnd}</td>
                            <td>
                              {w.avgDwellHours == null
                                ? "不可算"
                                : w.avgDwellHours === 0
                                  ? `不足 1 小时（${w.dwellSampleSize} 件）`
                                  : `${w.avgDwellHours} 小时（${w.dwellSampleSize} 件）`}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p className="admin__hint">口径：{g.basis}</p>
                    {g.gaps.map((gap) => (
                      <p className="admin__hint" key={gap}>不可算说明：{gap}</p>
                    ))}
                  </div>
                ))}
                <p className="admin__hint">{overview?.weekly?.note}</p>
              </div>

              <div className="admin__panel">
                <h2>运营说明</h2>
                <div className="admin__hint">
                  历史知识资格由独立专业Reviewer签发；运营审核与作品发布不能代签G0—G5。
                  作品发布前还需独立审核知识引用与媒体权利。此处作品签核不等于知识资格签发；知识覆盖只反映当前读取结果。
                </div>
              </div>

              <div className="admin__panel">
                <h2>六条核心治理路径（体验合同§6.3）</h2>
                <ol className="admin__paths">
                  {GOVERNANCE_PATHS.map((p) => (
                    <li className="admin__path" key={p.no}>
                      <span className={`admin__path-status admin__path-status--${p.status}`}>
                        {PATH_STATUS_LABELS[p.status]}
                      </span>
                      <span className="admin__path-title">{p.title}</span>
                      <span className="admin__path-note">{p.note}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="admin__panel">
                <h2>决策身份分离（体验合同§6.4）</h2>
                <ul className="admin__identities">
                  {DECISION_IDENTITIES.map((d) => (
                    <li key={d.role}>
                      <strong>{d.role}</strong>
                      <span>{d.note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          {/* 2 待治理工作：四类主队列（责任分流投影，不复制业务真源） */}
          {active === 1 && (
            <>
              <p className="admin__migration-note">
                队列是跨工作区任务入口，不是第五种工作区；每条任务只有一个 primary_queue，聚合为只读投影并引用原始表主键与版本，不复制决定真源。
                <span className="admin__read-at">读取时间：{queueReadAt ?? "—"}</span>
              </p>
              <div className="admin__panel">
                <h2>统一治理任务投影</h2>
                {overviewStatus === "failed" ? (
                  <div className="admin__empty">治理任务投影读取失败，未以静态卡片冒充。</div>
                ) : !overview ? (
                  <div className="admin__empty">读取中…</div>
                ) : (
                  <>
                    <table className="admin__table">
                      <thead>
                        <tr><th>队列</th><th>待办</th><th>样本内超时限</th><th>最近进展</th></tr>
                      </thead>
                      <tbody>
                        {(overview.queues ?? []).map((q) => (
                          <tr key={q.key}>
                            <td>{GOVERNANCE_QUEUES.find((x) => x.key === q.key)?.label ?? q.key}</td>
                            <td><strong>{q.total}</strong></td>
                            <td>{q.overdue}</td>
                            <td className="admin__mono">{q.lastAt ? q.lastAt.slice(0, 16) : "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p className="admin__asset-meta">
                      共 {(overview.queues ?? []).reduce((s, q) => s + q.total, 0)} 件待办，其中列出样本内 {overview.overdueTasks} 件超过承诺时限。
                      每件只有一个队列归属，编号为原始行主键前 8 位，可在沟通与审计中引用。
                      承诺时限：Owner待决策 2 个工作日、独立审核/专业Gate 5 个工作日、异常与风险 24 小时（体验合同 §6.6）；逾期只做提醒，系统不代任何责任方决定。
                    </p>
                  </>
                )}
              </div>
              <div className="admin__panel">
                <div className="admin__queue-head">
                  <h2>五类复审变化：复核工作面与允许决定</h2>
                  <span className="admin__pill is-warn">
                    进入队列 {overview?.reReview?.tasks ?? 0} 件
                  </span>
                </div>
                <p className="admin__asset-meta">
                  依据体验合同 §6.7／§6.7.1：每类变化进入固定的复核工作面，并按责任分离归入四类主队列之一。
                  这里只说明「允许什么决定、不得什么」，决定本身须在对象所属业务面按身份作出，管理台不代做。
                  当前仍有效、已声明复审条件的长期资格 {(overview?.reReview?.declaredLongTerm ?? 0)} 条（未触发不计任务）。
                </p>
                <table className="admin__table">
                  <thead>
                    <tr>
                      <th>变化类型</th><th>复核工作面</th><th>进入主队列</th><th>件数</th><th>允许决定</th><th>不得</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(overview?.reReview?.buckets ?? []).map((b) => (
                      <tr key={b.type}>
                        <td>{b.label}</td>
                        <td>{b.workface}</td>
                        <td>{GOVERNANCE_QUEUES.find((x) => x.key === b.queue)?.label ?? b.queue}</td>
                        <td><strong>{b.n}</strong></td>
                        <td>{b.allowed.join(" / ")}</td>
                        <td>{b.forbidden}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="admin__hint">{overview?.reReview?.note}</p>
              </div>
              {GOVERNANCE_QUEUES.map((q) => (
                <div className="admin__panel" key={q.key}>
                  <div className="admin__queue-head">
                    <h2>{q.label}</h2>
                    <span className={`admin__queue-state admin__queue-state--${q.state}`}>
                      {QUEUE_STATE_LABELS[q.state]}{q.holdId ? ` · ${q.holdId}` : ""}
                    </span>
                  </div>
                  <dl className="admin__queue-meta">
                    <div><dt>真实数据来源</dt><dd>{q.sourceTables.join(" · ")}</dd></div>
                    <div><dt>进入条件</dt><dd>{q.entryCondition}</dd></div>
                    <div><dt>动作边界</dt><dd>{q.actionBoundary}</dd></div>
                  </dl>
                  {(() => {
                    const p = queueProjection(q.key);
                    if (!p) return null;
                    if (p.total === 0) {
                      return (
                        <div className="admin__empty">
                          该队列真实为空：源表当前没有匹配行，不以演示数据填充。
                        </div>
                      );
                    }
                    return (
                      <>
                        <p className="admin__asset-meta">
                          共 {p.total} 件，列出最近 {p.tasks.length} 件（按最近进展倒序）。
                        </p>
                        <div className="admin__assets">
                          {p.tasks.map((t) => (
                            <div className="admin__asset" key={t.task_id}>
                              <div className="admin__asset-head">
                                <span className="admin__asset-title">{t.task_id} · {t.title}</span>
                                <span style={{ display: "flex", gap: 6 }}>
                                  {t.overdue ? <span className="admin__pill is-bad">超承诺时限</span> : null}
                                  {t.stalled_days != null ? (
                                    <span className="admin__pill is-warn">{t.stalled_days} 天无进展</span>
                                  ) : null}
                                </span>
                              </div>
                              <div className="admin__asset-meta">
                                {/* 体验合同 §6.5：类型只出现一次。标题已带类型名时，这里不再重复。 */}
                                {t.title.includes(t.object_label) ? "" : `${t.object_label} · `}
                                <span className="admin__mono">{t.object_id.slice(0, 8)}</span>
                                {t.object_revision ? ` · 修订 ${t.object_revision.slice(0, 12)}` : ""} · 状态 {t.status}
                              </div>
                              <dl className="admin__queue-meta">
                                {t.review_workface ? (
                                  <div><dt>复核工作面</dt><dd>{t.review_workface}（体验合同 §6.7）</dd></div>
                                ) : null}
                                {t.allowed_decisions?.length ? (
                                  <div><dt>允许决定</dt><dd>{t.allowed_decisions.join(" / ")}</dd></div>
                                ) : null}
                                {t.forbidden ? (
                                  <div><dt>不得</dt><dd>{t.forbidden}</dd></div>
                                ) : null}
                                <div><dt>谁在等</dt><dd>{t.who}</dd></div>
                                <div><dt>卡在哪</dt><dd>{t.wait}</dd></div>
                                <div><dt>风险</dt><dd>{t.risk}</dd></div>
                                <div><dt>下一步</dt><dd>{t.next}</dd></div>
                                <div>
                                  <dt>时间线</dt>
                                  <dd>
                                    {t.created_at ? `创建 ${t.created_at.slice(0, 16)}` : "创建时间未知"}
                                    {t.updated_at ? ` · 最近进展 ${t.updated_at.slice(0, 16)}` : ""}
                                  </dd>
                                </div>
                              </dl>
                              <GovernanceTaskActions task={t} />
                            </div>
                          ))}
                        </div>
                      </>
                    );
                  })()}
                  {q.live ? (
                    <>
                      <h3 className="admin__queue-sub">可签核作品（独立审核动作）</h3>
                      {showLogin() ? (
                        <div className="admin__login">
                          <p className="admin__login-tip">请用审核者账号登录。</p>
                        </div>
                      ) : !isReviewer ? (
                        <div className="admin__empty">
                          你的账号没有独立审核权限。
                          <br />
                          独立审核者负责签核作品的「知识引用 + 媒体权利」，与运营分权，不能互相代签。
                        </div>
                      ) : pendingLoading ? (
                        <div className="admin__empty">加载中…</div>
                      ) : pending.length === 0 ? (
                        <div className="admin__empty">暂无待签核作品（队列真实为空，不以演示数据填充）。</div>
                      ) : (
                        <div className="admin__assets">
                          {pending.map((w) => (
                            <div className={`admin__asset${selectedTaskId === w.work_id ? " is-selected" : ""}`} key={w.work_id}>
                              <div className="admin__asset-head">
                                <span className="admin__asset-title">{w.title}</span>
                                <span style={{ display: "flex", gap: 6 }}>
                                  <button className="admin__send" onClick={() => { setSelectedTaskId(selectedTaskId === w.work_id ? null : w.work_id); setDecisionReason(""); }}>
                                    {selectedTaskId === w.work_id ? "收起详情" : "查看任务详情"}
                                  </button>
                                  <button className="admin__send" onClick={() => void decide(w.work_id, w.revision_id, "approved")}>
                                    签核通过
                                  </button>
                                  <button className="admin__send" onClick={() => void decide(w.work_id, w.revision_id, "rejected")}>
                                    拒绝
                                  </button>
                                </span>
                              </div>
                              <div className="admin__asset-meta">版本 {w.revision_no} · 提交于 {w.created_at}</div>
                              {selectedTaskId === w.work_id && taskDetail(w)}
                              {parseBeats(w.content).length > 0 && (
                                <div className="admin__asset-beats">
                                  {parseBeats(w.content).map((b, i) => (
                                    <div className="admin__asset-beat" key={i}>
                                      <strong>
                                        {String(i + 1).padStart(2, "0")} · {b.title}
                                      </strong>
                                      <span>{b.narration}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                      <p className="admin__hint">{q.note}</p>
                    </>
                  ) : (
                    <div className="admin__empty">
                      {q.note}
                      <br />
                      派发、观察、回执与复审决定已接通：填写理由后只写入治理动作账本，不改源对象状态；
                      真正的处置仍由对应责任主体在各自服务执行（{q.holdId ?? "H-13"}/HOLD 范围），管理台不代做。
                    </div>
                  )}
                </div>
              ))}
            </>
          )}


          {/* 3 作品治理：审核队列 + 发布管理 */}
          {active === 2 && (
            <>
              <div className="admin__panel">
                <h2>作品审核队列 {legacyChip(["作品审核"])}</h2>
                {showLogin() ? (
                  <div className="admin__login">
                    <p className="admin__login-tip">审核与发布需要运营负责人登录。</p>
                    <div className="admin__login-row">
                      <input
                        className="admin__login-input"
                        placeholder="邮箱"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                      <input
                        className="admin__login-input"
                        placeholder="密码"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") void login();
                        }}
                      />
                      <button className="admin__send" disabled={loginBusy} onClick={() => void login()}>
                        {loginBusy ? "登录中…" : "登录"}
                      </button>
                    </div>
                    {loginError && <p className="admin__login-err">邮箱或密码不对。</p>}
                  </div>
                ) : !isOperator ? (
                  <div className="admin__empty">你的账号没有运营权限。</div>
                ) : (
                  <>
                    <div className="admin__tabs">
                      {REVIEW_TABS.map((t, i) => (
                        <button
                          key={t}
                          className={`admin__tab${reviewTab === i ? " is-active" : ""}`}
                          onClick={() => setReviewTab(i)}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                    {reviewTab === 0 && (
                      submittedLoading ? (
                        <div className="admin__empty">加载中…</div>
                      ) : submitted.length === 0 ? (
                        <div className="admin__empty">
                          暂无投稿作品。
                          <br />
                          作品在创作 Studio 里“提交审核”后，会进入这里等待处理。
                        </div>
                      ) : (
                        <div className="admin__assets">
                          {submitted.map((w) => (
                            <div className="admin__asset" key={w.work_id}>
                              <div className="admin__asset-head">
                                <span className="admin__asset-title">{w.title}</span>
                                <span className="admin__badge">待独立审核者签核</span>
                              </div>
                              <div className="admin__asset-meta">版本 {w.revision_no} · 提交于 {w.created_at}</div>
                              <p className="admin__asset-text">独立审核者在“待治理工作”签核通过后，可到「已通过」子页发布。</p>
                              {parseBeats(w.content).length > 0 && (
                                <div className="admin__asset-beats">
                                  {parseBeats(w.content).map((b, i) => (
                                    <div className="admin__asset-beat" key={i}>
                                      <strong>
                                        {String(i + 1).padStart(2, "0")} · {b.title}
                                      </strong>
                                      <span>{b.narration}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )
                    )}

                    {reviewTab === 1 && (
                      decidedLoading ? (
                        <div className="admin__empty">加载中…</div>
                      ) : decided.filter((w) => w.decision === "CHANGES_REQUESTED").length === 0 ? (
                        <div className="admin__empty">暂无退回修改的作品。</div>
                      ) : (
                        <div className="admin__assets">
                          {decided.filter((w) => w.decision === "CHANGES_REQUESTED").map((w) => (
                            <div className="admin__asset" key={w.work_id}>
                              <div className="admin__asset-head">
                                <span className="admin__asset-title">{w.title}</span>
                                <span className="admin__badge">待修改</span>
                              </div>
                              <div className="admin__asset-meta">版本 {w.revision_no} · 裁决于 {w.decision_at}</div>
                            </div>
                          ))}
                        </div>
                      )
                    )}

                    {reviewTab === 2 && (
                      decidedLoading ? (
                        <div className="admin__empty">加载中…</div>
                      ) : decided.filter((w) => w.decision === "APPROVED").length === 0 ? (
                        <div className="admin__empty">暂无已通过签核的作品。</div>
                      ) : (
                        <div className="admin__assets">
                          {decided.filter((w) => w.decision === "APPROVED").map((w) => (
                            <div className="admin__asset" key={w.work_id}>
                              <div className="admin__asset-head">
                                <span className="admin__asset-title">{w.title}</span>
                                {w.published ? (
                                  <span className="admin__badge">已发布</span>
                                ) : (
                                  <button className="admin__send" onClick={() => void publish(w.work_id)}>
                                    发布
                                  </button>
                                )}
                              </div>
                              <div className="admin__asset-meta">版本 {w.revision_no} · 签核于 {w.decision_at}</div>
                              {parseBeats(w.content).length > 0 && (
                                <div className="admin__asset-beats">
                                  {parseBeats(w.content).map((b, i) => (
                                    <div className="admin__asset-beat" key={i}>
                                      <strong>
                                        {String(i + 1).padStart(2, "0")} · {b.title}
                                      </strong>
                                      <span>{b.narration}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )
                    )}

                    {reviewTab === 3 && (
                      decidedLoading ? (
                        <div className="admin__empty">加载中…</div>
                      ) : decided.filter((w) => w.decision === "REJECTED").length === 0 ? (
                        <div className="admin__empty">暂无被拒绝的作品。</div>
                      ) : (
                        <div className="admin__assets">
                          {decided.filter((w) => w.decision === "REJECTED").map((w) => (
                            <div className="admin__asset" key={w.work_id}>
                              <div className="admin__asset-head">
                                <span className="admin__asset-title">{w.title}</span>
                                <span className="admin__badge">已拒绝</span>
                              </div>
                              <div className="admin__asset-meta">版本 {w.revision_no} · 裁决于 {w.decision_at}</div>
                            </div>
                          ))}
                        </div>
                      )
                    )}
                  </>
                )}
              </div>

              <div className="admin__panel">
                <h2>发布管理 {legacyChip(["发布管理"])}</h2>
                <div className="admin__tabs">
                  {PUBLISH_TABS.map((t, i) => (
                    <button
                      key={t}
                      className={`admin__tab${publishTab === i ? " is-active" : ""}`}
                      onClick={() => setPublishTab(i)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                {/* C-04 Studio→Admin→WATCH 唯一链（HOLD 呈现）：发布后由 WATCH 按 PublishedPointer 精确消费；
                    同一真实作品八维闭环与独立Reviewer/Owner终签未运行（H-01/H-02/H-06/H-07/H-09），此处不冒充端到端通过。 */}
                <p className="admin__publish-chain-note">
                  Studio→Admin→WATCH 唯一链：运营发布后，WATCH 只消费 PublishedPointer 指向的精确版本并逐请求重验资格；
                  同一作品从创作到观看的八维闭环验证尚未运行（H-01/H-02/H-06/H-07/H-09），发布成功不等于端到端验证通过。
                </p>
                {publishTab === 0 && (
                  !canViewPublished ? (
                    <div className="admin__empty">需要运营权限才能查看已发布作品。</div>
                  ) : publishedLoading ? (
                    <div className="admin__empty">加载中…</div>
                  ) : published.length === 0 ? (
                    <div className="admin__empty">暂无已发布作品。作品在“作品审核”里通过后，会显示在这里。</div>
                  ) : (
                    <div className="admin__assets">
                      {published.map((w) => (
                        <div className="admin__asset" key={w.work_id}>
                          <div className="admin__asset-head">
                            <span className="admin__asset-title">{w.title || "未命名作品"}</span>
                            <span className="admin__badge">已发布 · 版本 {w.revision_no ?? "?"}</span>
                          </div>
                          <p className="admin__asset-text">作品 ID {w.work_id.slice(0, 8)} · 版本 {String(w.revision_id).slice(0, 8)}</p>
                          {w.published_at && <p className="admin__asset-meta">发布于 {w.published_at}</p>}
                          {qualification[w.work_id] && (
                            <p className="admin__asset-meta">
                              <strong>{qualification[w.work_id].label}</strong>
                              {qualification[w.work_id].state !== "current" && ` — ${qualification[w.work_id].reason}`}
                            </p>
                          )}
                          {/* C-04：发布结果的显式观看入口——只对「已发布」条目出现，携带精确 work+revision。 */}
                          <Link
                            className="admin__send"
                            href={buildWatchHref(
                              { work_id: w.work_id, revision_id: w.revision_id },
                              { from: "admin", returnAnchor: "/admin" },
                            )}
                          >
                            进入观看 ↗
                          </Link>
                          <button
                            className="admin__send"
                            style={{ borderColor: "#a33", color: "#a33" }}
                            disabled={unpublishing === w.work_id}
                            onClick={() => void unpublish(w.work_id, w.title)}
                          >
                            {unpublishing === w.work_id ? "下架中…" : "下架撤回"}
                          </button>
                        </div>
                      ))}
                    </div>
                  )
                )}
                {publishTab === 1 && (
                  <div className="admin__empty">定时发布暂未配置可用的任务列表数据源（NOT_RUN）。</div>
                )}
                {publishTab === 2 && (
                  <div className="admin__empty">下架记录暂未配置可用的历史数据源；下架操作请在“已发布”列表执行。</div>
                )}
              </div>

              <div className="admin__panel">
                <h2>全部作品（含草稿与未发布 · 只读）</h2>
                <p className="admin__hint">
                  库里每一部作品都在这里，未发布也列出。未发布作品不进 WATCH、不构成产品内容；已发布的给出当前观看资格与卡点。
                </p>
                {!canViewPublished ? (
                  <div className="admin__empty">需要运营权限才能查看作品清单。</div>
                ) : publishedLoading ? (
                  <div className="admin__empty">加载中…</div>
                ) : inventory.length === 0 ? (
                  <div className="admin__empty">暂无作品。</div>
                ) : (
                  <div className="admin__assets">
                    {inventory.map((w) => (
                      <div className="admin__asset" key={w.work_id}>
                        <div className="admin__asset-head">
                          <span className="admin__asset-title">{w.title || "未命名作品"}</span>
                          <span className="admin__badge">{w.published ? w.label : "未发布"}</span>
                        </div>
                        <p className="admin__asset-meta">
                          作品 ID {w.work_id.slice(0, 8)} · 修订 {w.revisions} 条 · 最新状态 {w.latest_status ?? "无"} · 发布指针 {w.pointers} 条
                        </p>
                        <p className="admin__asset-text">{w.reason}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* 4 知识资产治理 */}
          {active === 3 && (
            <div className="admin__panel">
              <h2>知识资产 {legacyChip(["知识资产"])}</h2>
              <p className="admin__hint">私有研究资产与正式G5发布分面分别展示，不能互相替代；运营权限不自动赋予跨用户资料读取权。</p>
              {isOperator && (
                <>
                  <KnowledgeChainAssets />
                  <KnowledgeAssetInspector />
                </>
              )}
              <p className="admin__asset-meta">
                资产审核决定（AssetReviewDecision）、存档（Archive）与影响评估（ImpactAssessment）三个决定对象仍无领域服务（A-05/H-01），此处不生成、不模拟。
              </p>
              <h3>合格公开知识投影（只读）</h3>
              {summary.available ? (
                <div className="admin__assets">
                  <div className="admin__asset">
                    <div className="admin__asset-head">
                      <span className="admin__asset-title">
                        {summary.title ? `世界投影 · ${summary.title}` : "世界投影"}
                      </span>
                      <span className="admin__badge">合格已发布</span>
                    </div>
                    <p className="admin__asset-text">
                      登记对象：{summary.entities.join("、") || "（无）"}
                    </p>
                    <div className="admin__asset-meta">
                      关系 {summary.relations.length} 条 · 史料 {summary.evidence.length} 条
                    </div>
                  </div>

                  {summary.stories.map((s, i) => (
                    <div className="admin__asset" key={i}>
                      <div className="admin__asset-head">
                        <span className="admin__asset-title">故事 · {s.title}</span>
                        <span className="admin__badge">合格已发布</span>
                      </div>
                      <p className="admin__asset-text">{s.statement}</p>
                    </div>
                  ))}

                  {summary.timeline && (
                    <div className="admin__asset">
                      <div className="admin__asset-head">
                        <span className="admin__asset-title">时间投影 · {summary.timeline.title}</span>
                        <span className="admin__badge">合格已发布</span>
                      </div>
                      <div className="admin__asset-meta">事件 {summary.timeline.events.length} 条</div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="admin__empty">知识库暂无已发布的合格资产。</div>
              )}
            </div>
          )}

          {/* 5 用户与权限治理 */}
          {active === 4 && (
            <>
              <div className="admin__panel">
                <h2>用户管理 {legacyChip(["用户管理"])}</h2>
                {!isOperator ? (
                  <div className="admin__empty">需要运营权限。</div>
                ) : usersLoading ? (
                  <div className="admin__empty">加载中…</div>
                ) : users.length === 0 ? (
                  <div className="admin__empty">暂无注册用户。</div>
                ) : (
                  <>
                    <p className="admin__asset-meta">
                      共 {users.length} 个账号 · 真实 {users.filter((u) => (u.class ?? "real") === "real").length}
                      {" · "}测试 {users.filter((u) => u.class === "test").length}
                      {" · "}机器 {users.filter((u) => u.class === "machine").length}
                      {" · "}探针（已停用） {users.filter((u) => u.class === "probe").length}
                      。测试账号与探针账号是真实注册行，只是用途不同，照实列出、不隐藏。
                    </p>
                    <div className="admin__login-row" style={{ marginTop: 8, flexWrap: "wrap", gap: 8 }}>
                      <input
                        className="admin__login-input"
                        aria-label="搜索账号"
                        placeholder="搜索邮箱／用户名／角色"
                        value={userQuery}
                        onChange={(e) => { setUserQuery(e.target.value); setUserPage(0); }}
                      />
                      <select
                        className="admin__login-input"
                        aria-label="按账号类别筛选"
                        value={userClass}
                        onChange={(e) => { setUserClass(e.target.value as typeof userClass); setUserPage(0); }}
                      >
                        <option value="all">全部类别</option>
                        <option value="real">真实</option>
                        <option value="test">测试</option>
                        <option value="machine">机器</option>
                        <option value="probe">探针（已停用）</option>
                      </select>
                      <select
                        className="admin__login-input"
                        aria-label="按账号状态筛选"
                        value={userStatus}
                        onChange={(e) => { setUserStatus(e.target.value as typeof userStatus); setUserPage(0); }}
                      >
                        <option value="all">全部状态</option>
                        <option value="active">正常</option>
                        <option value="disabled">已停用</option>
                      </select>
                    </div>
                    <p className="admin__asset-meta">
                      命中 {userMatched.length} 个账号 · 第 {userPageSafe + 1}／{userPageCount} 页（每页 {USER_PAGE_SIZE}）。
                      筛选只改变本页显示哪几条，上方合计始终是全量真实计数。
                    </p>
                    {userMatched.length === 0 ? (
                      <div className="admin__empty">没有符合筛选条件的账号。</div>
                    ) : (
                      <>
                        <div className="admin__assets">
                          {userPageRows.map((u) => (
                            <div className="admin__asset" key={u.user_id}>
                              <div className="admin__asset-head">
                                <span className="admin__asset-title">{u.username || u.email}</span>
                                <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
                                  <span className="admin__badge">{u.status === "active" ? "正常" : "已停用"}</span>
                                  <button
                                    className="admin__send"
                                    onClick={() => void toggleUserStatus(u.user_id, u.status === "active" ? "disabled" : "active")}
                                  >
                                    {u.status === "active" ? "禁用" : "启用"}
                                  </button>
                                </span>
                              </div>
                              <div className="admin__asset-meta">
                                <span className={`admin__pill${(u.class ?? "real") === "real" ? " is-ok" : (u.class === "probe" ? "" : " is-warn")}`}>
                                  {ACCOUNT_CLASS_LABELS[u.class ?? "real"]}
                                </span>
                                {" "}
                                {u.email} · 角色 {u.roles.length ? u.roles.join(" / ") : "无"}
                                {u.created_at ? ` · 注册于 ${u.created_at.slice(0, 10)}` : ""}
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="admin__login-row" style={{ marginTop: 8 }}>
                          <button
                            className="admin__send"
                            disabled={userPageSafe <= 0}
                            onClick={() => setUserPage(Math.max(0, userPageSafe - 1))}
                          >
                            上一页
                          </button>
                          <button
                            className="admin__send"
                            disabled={userPageSafe >= userPageCount - 1}
                            onClick={() => setUserPage(Math.min(userPageCount - 1, userPageSafe + 1))}
                          >
                            下一页
                          </button>
                          <span className="admin__asset-meta">
                            {userPageSafe * USER_PAGE_SIZE + 1}–{Math.min((userPageSafe + 1) * USER_PAGE_SIZE, userMatched.length)}／{userMatched.length}
                          </span>
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>

              <div className="admin__panel">
                <h2>权限与撤权 {legacyChip(["权限与撤权"])}</h2>
                <p className="admin__hint">
                  账户角色与项目权限是两件不同的事：下方「权限治理」管的是 Project Membership / GovernanceGrant /
                  Invite，授予项目权限不修改账户角色、不改 Session；账户启停与角色仍走上方「用户管理」。
                  知识资格撤权走独立审核链，避免 Operator 代签。
                </p>
              </div>

              <AccessGovernance enabled={isOperator || isReviewer} />
            </>
          )}

          {/* 6 质控与治理规则 */}
          {active === 5 && (
            <QualityGovernance enabled={isOperator || isReviewer} />
          )}

          {/* 7 治理记录 */}
          {active === 6 && (
            <div className="admin__panel">
              <h2>签核与治理记录 {legacyChip([])}</h2>
              <p className="admin__hint">
                直接读取各域签发真源（control.gate_audits），不复制 Receipt、不另建第二治理真源。
                「当前有效」只认内容绑定：签发所指内容一变即失效，不按日历过期；撤权按签发身份状态即时生效。
              </p>
              <p className="admin__asset-meta">
                已接通：六门签发记录（含机器签发身份与历史无身份行）＋ 下方三块统一索引（跨域审计、质检聚合、迁移账本）＋ 治理动作账本。
                索引合并的是记录不是责任；某一域读不到时如实标注，不显示成 0 件。
              </p>
              {isOperator || isReviewer ? (
                <>
                  <GovernanceLedger />
                  <GovernanceRecordsIndex enabled />
                </>
              ) : (
                <div className="admin__empty">需要运营或审核权限才能查看签核与治理记录。</div>
              )}
            </div>
          )}

          {/* 8 平台运行 */}
          {active === 7 && (
            <>
              <div className="admin__panel">
                <h2>数据统计 {legacyChip(["数据统计"])}</h2>
                <EngagementStats enabled={isOperator} />
              </div>
              <div className="admin__panel">
                <h2>系统设置与运行状态 {legacyChip(["系统设置"])}</h2>
                <ExecutionReadiness enabled={isOperator} />
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
