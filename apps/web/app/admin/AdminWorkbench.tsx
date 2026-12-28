"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ProductionRelationSummary } from "../../lib/read-model-bridge";
import type { AdminOverview } from "../../lib/admin-overview";
import type { AdminUserDetail } from "../../lib/admin-user-detail";
import type { AdminSubmissionDetail } from "../../lib/admin-submissions";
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
import D00AuthorizationQueue from './D00AuthorizationQueue';
import {
  ADMIN_WORKSPACES,
  DECISION_IDENTITIES,
  GOVERNANCE_PATHS,
  GOVERNANCE_QUEUES,
  PATH_STATUS_LABELS,
  QUEUE_STATE_LABELS,
  WORKSPACE_ZONES,
  ZONE_STATE_LABELS,
} from "../../lib/admin-workspaces";
import type { ZoneState } from "../../lib/admin-workspaces";
import { registerWorkfaceAdapterIfAbsent, notifyWorkfaceContextChange } from "../lib/mohen/adapter-contract";
import { subscribeLiveTaskState } from "../lib/mohen/live-task-store";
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

/**
 * 《Admin屏幕级施工图补充》§3.3—§3.8：每个工作区内部分区按固定阅读顺序展开。
 * 分区必须自带真实状态与落点说明；未接入的分区如实标注，不以空白、0 或通用面板代替。
 */
function AdminLayer({
  order,
  title,
  state,
  note,
  children,
}: {
  order: number;
  title: string;
  state: ZoneState;
  note?: string;
  children?: React.ReactNode;
}) {
  return (
    <section
      className={`admin__layer admin__layer--${state.replace("_", "-")}`}
      data-layer-state={state}
    >
      <div className="admin__layer-head">
        <span className="admin__layer-no">{String(order).padStart(2, "0")}</span>
        <h3 className="admin__layer-title">{title}</h3>
        <span className={`admin__state admin__state--${state.replace("_", "-")}`}>
          {ZONE_STATE_LABELS[state]}
        </span>
      </div>
      {note ? <p className="admin__layer-note">{note}</p> : null}
      {children}
    </section>
  );
}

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
      subscribeTaskState: (listener) => subscribeLiveTaskState(listener),
    });
  }, []);

  const [active, setActive] = useState(0);
  // §3.2：四类主队列是固定入口/筛选，默认显示第一条队列；切换只改变当前显示的队列，不复制任务。
  const [queueTab, setQueueTab] = useState<string>(GOVERNANCE_QUEUES[0].key);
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
  const [submittedError, setSubmittedError] = useState<string | null>(null);
  // API-010：按精确 Work / Revision / SubmissionSnapshot 读取冻结投稿详情（只读）
  const [submissionDetailFor, setSubmissionDetailFor] = useState<string | null>(null);
  const [submissionDetail, setSubmissionDetail] = useState<AdminSubmissionDetail | null>(null);
  const [submissionDetailError, setSubmissionDetailError] = useState<string | null>(null);
  const [submissionDetailLoading, setSubmissionDetailLoading] = useState(false);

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
  // ADM-019：选中账号的只读聚合详情投影（复用 public.users 与 identity 真源，不写任何行）。
  const [userDetailFor, setUserDetailFor] = useState<string | null>(null);
  const [userDetail, setUserDetail] = useState<AdminUserDetail | null>(null);
  const [userDetailError, setUserDetailError] = useState<string | null>(null);
  const [userDetailLoading, setUserDetailLoading] = useState(false);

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
  // ADM-007：精确双 Revision 比较（只读，直读 Publication 正文真源）
  const [compareWorkId, setCompareWorkId] = useState("");
  const [compareBase, setCompareBase] = useState("");
  const [compareTarget, setCompareTarget] = useState("");
  const [compareResult, setCompareResult] = useState<{
    source?: string;
    work_id?: string;
    base?: { source_table: string; revision_id: string; revision_no: string; title: string | null; content_hash: string | null; beat_count: number; qualification: string | null; depends_on_director_plan: string | null; rights_acknowledged: boolean | null };
    target?: { source_table: string; revision_id: string; revision_no: string; title: string | null; content_hash: string | null; beat_count: number; qualification: string | null; depends_on_director_plan: string | null; rights_acknowledged: boolean | null };
    diff?: {
      title_changed: boolean;
      content_hash_changed: boolean;
      qualification_changed: boolean;
      director_plan_changed: boolean;
      beats: { added: number[]; removed: number[]; changed: number[]; unchanged_count: number };
      provenance_refs: { base_only: string[]; target_only: string[]; identical: boolean };
      media: { base_only: string[]; target_only: string[]; identical: boolean };
      rights_acknowledged: { base: boolean | null; target: boolean | null; changed: boolean };
    };
  } | null>(null);
  const [compareError, setCompareError] = useState<string | null>(null);
  const [compareLoading, setCompareLoading] = useState(false);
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
    setSubmittedError(null);
    try {
      const res = await apiFetch("/api/admin/submissions?limit=50&source=all");
      const json = (await res.json()) as {
        ok?: boolean; items?: SubmittedWork[]; submissions?: SubmittedWork[]; reason?: string;
      };
      if (res.ok && json.ok === true) {
        setSubmitted(json.items ?? json.submissions ?? []);
      } else {
        setSubmitted([]);
        setSubmittedError(
          json.reason === "cursor_reset_required"
            ? "队列筛选或岗位已变化，请重新读取第一页。"
            : `投稿队列读取失败（${json.reason ?? "unknown"}）`
        );
      }
    } catch {
      setSubmitted([]);
      setSubmittedError("投稿队列读取失败：网络或服务端错误");
    } finally {
      setSubmittedLoading(false);
    }
  }, []);

  const submissionDetailKey = (workId: string, revisionId: string, submissionId?: string | null) =>
    `${workId}:${revisionId}:${submissionId ?? ""}`;

  async function openSubmissionDetail(workId: string, revisionId?: string, submissionId?: string | null) {
    const key = submissionDetailKey(workId, revisionId ?? "", submissionId ?? null);
    setSubmissionDetailFor(key);
    setSubmissionDetail(null);
    setSubmissionDetailError(null);
    if (!revisionId) {
      setSubmissionDetailError("缺少精确 revision_id，不能读取投稿详情。");
      return;
    }
    setSubmissionDetailLoading(true);
    try {
      const qs = new URLSearchParams({ revision_id: revisionId });
      if (submissionId) qs.set("submission_id", submissionId);
      const res = await apiFetch(`/api/admin/submissions/${encodeURIComponent(workId)}?${qs.toString()}`);
      const json = (await res.json()) as AdminSubmissionDetail & { ok?: boolean; reason?: string };
      if (res.ok && json.ok === true) {
        setSubmissionDetail(json);
      } else {
        const zh: Record<string, string> = {
          not_found: "对象不可见或不存在（可能未提交或已不在队列中）。",
          binding_mismatch: "稿件引用与冻结快照不匹配，请刷新队列后重新选择精确修订。",
          ambiguous_submission_refs: "该作品存在多个投稿候选，请从列表带精确 revision_id / submission_id 进入。",
          invalid_work_id: "作品标识无效。",
          invalid_revision_id: "修订标识无效。",
          invalid_submission_id: "投稿快照标识无效。",
          submission_detail_unavailable: "投稿详情服务暂不可用，请稍后重试。",
        };
        setSubmissionDetailError(zh[json.reason ?? ""] ?? `投稿详情读取失败（${json.reason ?? "unknown"}）`);
      }
    } catch {
      setSubmissionDetailError("投稿详情读取失败：网络或服务端错误");
    } finally {
      setSubmissionDetailLoading(false);
    }
  }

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

  async function decide(
    workId: string,
    revisionId: string,
    decision: "approved" | "changes_requested" | "rejected",
    note?: string
  ) {
    setFeedback(null);
    const res = await apiFetch("/api/governance/gates/decisions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        work_id: workId,
        revision_id: revisionId,
        decision,
        ...(note && note.trim() ? { note: note.trim() } : {}),
      }),
    });
    const json = (await res.json()) as { ok?: boolean; reason?: string; decision_id?: string };
    if (res.ok && json.ok) {
      setFeedback({
        ok: true,
        text: `${decision === "approved" ? "已签核通过，可交给运营发布" : decision === "changes_requested" ? "已退回修改，理由已持久化" : "已签核拒绝"}${json.decision_id ? `（裁决 ${json.decision_id}）` : ""}。`,
      });
      setDecisionReason("");
    } else {
      const reasonText: Record<string, string> = {
        reviewer_forbidden: "无独立审核权限",
        operator_conflict_self_review: "不能签核自己创作的作品（不代签、不自审）",
        changes_requested_requires_formal_submission: "非冻结投稿修订不支持退回修改（不得降级为拒绝）",
        submission_required: "该修订缺少冻结投稿快照，不能裁决",
      };
      setFeedback({ ok: false, text: reasonText[json.reason ?? ""] ?? `签核失败（${json.reason ?? "unknown"}）` });
    }
    await refreshPending();
    if (isOperator) await refreshDecided();
  }

  async function runCompare() {
    setCompareError(null);
    setCompareResult(null);
    if (!compareWorkId.trim() || !compareBase.trim() || !compareTarget.trim()) {
      setCompareError("请填写同一 Work 与两个精确 Revision。");
      return;
    }
    setCompareLoading(true);
    try {
      const qs = new URLSearchParams({
        work_id: compareWorkId.trim(),
        base_revision_id: compareBase.trim(),
        target_revision_id: compareTarget.trim(),
      });
      const res = await apiFetch(`/api/admin/works/compare?${qs.toString()}`);
      const json = await res.json();
      if (!res.ok || json.ok !== true) {
        setCompareError(`比较失败（${String(json.reason ?? "unknown")}）；不生成差异视图。`);
        return;
      }
      setCompareResult(json);
    } catch {
      setCompareError("比较请求失败；不生成差异视图。");
    } finally {
      setCompareLoading(false);
    }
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

  async function loadUserDetail(userId: string) {
    setUserDetailLoading(true);
    setUserDetailError(null);
    setUserDetailFor(userId);
    setUserDetail(null);
    try {
      const res = await apiFetch(`/api/admin/users/${userId}/detail`);
      const json = (await res.json()) as { ok?: boolean; detail?: AdminUserDetail; reason?: string };
      if (res.ok && json.ok && json.detail) {
        setUserDetail(json.detail);
      } else {
        setUserDetail(null);
        setUserDetailError("用户聚合详情暂不可用；未改动任何账户、权限或会话。");
      }
    } catch {
      setUserDetail(null);
      setUserDetailError("用户聚合详情暂不可用；未改动任何账户、权限或会话。");
    } finally {
      setUserDetailLoading(false);
    }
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
          理由随决定写入 publication.editorial_decisions.notes，并可在「已裁决」列表回读同一 decision_id；页面输入不充当已持久化记录。
        </p>
        <div className="admin__decision-actions">
          <button className="admin__send" onClick={() => void decide(w.work_id, w.revision_id, "approved", decisionReason)}>
            确认签核通过
          </button>
          <button className="admin__send" onClick={() => void decide(w.work_id, w.revision_id, "changes_requested", decisionReason)}>
            退回修改
          </button>
          <button className="admin__send" onClick={() => void decide(w.work_id, w.revision_id, "rejected", decisionReason)}>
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
      {/* §3.2 末段：历史事件/迁移、责任身份、允许动作与禁止动作必须与对象身份同屏可读。 */}
      <div className="admin__migration">
        <h3>迁移历史、责任与动作边界</h3>
        <dl className="admin__task-grid">
          <div>
            <dt>责任身份</dt>
            <dd>独立审核者 / Reviewer（本任务 primary_queue · independent）；Owner、Operator 与 Agent 都不得代签。</dd>
          </div>
          <div>
            <dt>历史事件</dt>
            <dd>
              {w.created_at} Studio 提交并进入队列；此后没有状态迁移记录——统一 GovernanceTask 迁移事件账本未接入（H-13），
              不以当前状态反推一条虚构的迁移史。
            </dd>
          </div>
          <div>
            <dt>允许动作</dt>
            <dd>按上方决策面板执行「确认签核通过」或「退回并拒绝」，由服务端按会话身份核验 Reviewer 权限。</dd>
          </div>
          <div>
            <dt>禁止动作</dt>
            <dd>代签 G0—G5 资格、把决定理由写成已持久化、由运营或 Agent 直接放行、跳过 Gate 或权利核验。</dd>
          </div>
        </dl>
        <p className="admin__asset-meta">
          动作回执与跨域事件在「治理记录」的治理动作账本与统一索引中回查；本页不复制第二份真源。
        </p>
      </div>
    </div>
  );

  // API §15.1：从列表按精确 Work / Revision / SubmissionSnapshot 进入只读详情；
  // 已裁决对象不再显示为可批准，缺失/错配以明确 reason 拒绝（不回退 latest、不 200/null）。
  const submissionDetailBlock = (workId: string, revisionId: string, submissionId?: string | null) => {
    const key = submissionDetailKey(workId, revisionId, submissionId ?? null);
    if (submissionDetailFor !== key) return null;
    return (
      <div className="admin__task-detail">
        <div className="admin__task-head">
          <strong>冻结投稿详情（只读）</strong>
          <span className="admin__badge">{submissionDetail?.source_type === "legacy_submission" ? "历史投稿" : "Studio 投稿快照"}</span>
        </div>
        {submissionDetailLoading ? (
          <p className="admin__asset-meta">正在读取精确冻结对象…</p>
        ) : submissionDetailError ? (
          <p className="admin__asset-meta" role="alert">{submissionDetailError}</p>
        ) : submissionDetail ? (
          <>
            <dl className="admin__task-grid">
              <div>
                <dt>精确对象</dt>
                <dd>work {submissionDetail.work_id} · 修订 {submissionDetail.revision_id}（第 {submissionDetail.revision_no} 版）</dd>
              </div>
              <div>
                <dt>来源与投稿绑定</dt>
                <dd>
                  {submissionDetail.submission
                    ? `Studio 冻结投稿快照 ${submissionDetail.submission.snapshot_id} · 提交于 ${submissionDetail.submission.created_at}`
                    : "历史投稿（无可验证的正式投稿快照，不伪造）"}
                </dd>
              </div>
              <div>
                <dt>冻结哈希与产物修订</dt>
                <dd>
                  {submissionDetail.submission
                    ? `content_hash ${submissionDetail.submission.content_hash ?? "未记录"} · artifact_revision ${submissionDetail.submission.artifact_revision ?? "未记录"} · 知识门审计 ${submissionDetail.submission.knowledge_gate_audit_id ?? "未记录"}`
                    : "历史项未记录正式快照字段"}
                </dd>
              </div>
              <div>
                <dt>编辑裁决现状</dt>
                <dd>
                  {submissionDetail.decision
                    ? `${submissionDetail.decision.decision} · ${submissionDetail.decision.decision_id ?? "历史裁决"} · ${submissionDetail.decision.created_at ?? ""}${submissionDetail.decision.notes ? ` · 理由：${submissionDetail.decision.notes}` : ""}`
                    : "尚无编辑裁决；等待独立 Reviewer 决定"}
                </dd>
              </div>
              <div>
                <dt>可执行动作</dt>
                <dd>
                  {submissionDetail.approvable
                    ? submissionDetail.actions.join(" / ")
                    : "已退回/已裁决，不再显示为可批准"}
                </dd>
              </div>
            </dl>
            <p className="admin__asset-meta">{submissionDetail.note}</p>
          </>
        ) : null}
      </div>
    );
  };

  return (
    <div className="admin">
      <div className="admin__body">
        {/* §2.1：全局父壳由 PDW-00 全局导航／页尾／唯一 MoHen 承担，Admin 只提供工作面容器。 */}
        <header className="admin__head">
          <div className="admin__head-main">
            <div className="admin__kicker">MOHEN · GOVERNANCE WORKSPACE</div>
            <h1>治理工作面</h1>
            <p className="admin__lead">
              从治理责任、证据依据和下一步行动理解平台状态。八工作区是职责分区，四类队列是跨工作区任务入口。
            </p>
            <p className="admin__migration-note">
              信息架构已按八工作区重组（体验合同§6）；原「运行概览/资格审核/作品审核/发布管理/知识资产/权限与撤权/用户管理/数据统计/系统设置」入口已全部映射至对应工作区，功能未删除。
            </p>
          </div>
          <div className="admin__tags">
            {/* §2.1 第3条：状态标签必须来自真实读取状态，不得固定显示「生产正常」。 */}
            <span className={`admin__tag${overviewStatus === "failed" ? " is-risk" : overviewStatus === "ok" ? " is-ok" : " is-warn"}`}>
              {overviewStatus === "failed"
                ? "数据读取：失败（ERROR）"
                : overviewStatus === "ok"
                  ? `数据读取：已接通${queueReadAt ? ` · ${queueReadAt.slice(0, 16)}` : ""}`
                  : overviewStatus === "loading" ? "数据读取：读取中（LOADING）" : "数据读取：尚未读取（IDLE）"}
            </span>
            <span className="admin__tag">采集与探活分层：配置≠健康≠执行成功</span>
            {/* E-08：来源健康入口归入 Admin 自身工具区，不再以固定浮层覆盖全局 Header。 */}
            <a className="admin__tool-link" href="/admin/sources">
              来源健康
            </a>
            <span className="admin__auth">
              {user ? (
                <>
                  <span className="admin__auth-role">
                    {/* PDW-00 §10.18.2：member 是已登录的普通成员，不是访客；"未登录"才是访客分支。 */}
                    {roles.map((r) => ({ member: "成员", creator: "创作者", operator: "运营", reviewer: "审核" }[r] || r)).join(" · ")}
                  </span>
                  <span className="admin__auth-email">{user.email}</span>
                  <button className="admin__auth-btn" onClick={() => void logout()}>
                    退出登录
                  </button>
                </>
              ) : (
                <span className="admin__auth-role">未登录</span>
              )}
            </span>
          </div>
        </header>

        {/* §2.1 第4条：标题区下方为顶部横向八工作区导航，01—08 顺序固定，窄屏横向滚动。 */}
        <nav className="admin__nav" aria-label="治理工作区">
          {ADMIN_WORKSPACES.map((item, i) => (
            <button
              key={item.key}
              className={`admin__nav-item${active === i ? " is-active" : ""}`}
              aria-current={active === i ? "page" : undefined}
              onClick={() => {
                setActive(i);
                setFeedback(null);
                if (i === 4 && isOperator) void refreshUsers();
              }}
            >
              <span className="admin__nav-no">{String(i + 1).padStart(2, "0")}</span>
              <span className="admin__nav-label">{item.label}</span>
              {item.kind === "hold" && <span className="admin__nav-hold">HOLD</span>}
            </button>
          ))}
        </nav>

        <main className="admin__content">
          <div className="admin__sect">
            <h2 className="admin__sect-title">{ADMIN_WORKSPACES[active].label}</h2>
            <span className={`admin__tag${ADMIN_WORKSPACES[active].kind === "hold" ? " is-risk" : ADMIN_WORKSPACES[active].kind === "partial" ? " is-warn" : " is-ok"}`}>
              {ADMIN_WORKSPACES[active].kind === "hold"
                ? `未接入 HOLD${ADMIN_WORKSPACES[active].holdId ? ` · ${ADMIN_WORKSPACES[active].holdId}` : ""}`
                : ADMIN_WORKSPACES[active].kind === "partial"
                  ? `部分接通${ADMIN_WORKSPACES[active].holdId ? ` · ${ADMIN_WORKSPACES[active].holdId}` : ""}`
                  : "已接通"}
            </span>
          </div>

          {/* §3.2—§3.8：当前工作区的模块阅读顺序与每一步的真实状态。
              顺序是施工合同；未接入的步骤如实标注，不以通用面板堆叠替代。 */}
          {WORKSPACE_ZONES[ADMIN_WORKSPACES[active].key] && (
            <div className="admin__zone">
              <div className="admin__zone-head">
                <h3>{WORKSPACE_ZONES[ADMIN_WORKSPACES[active].key].title}</h3>
              </div>
              <ol className="admin__zone-steps">
                {WORKSPACE_ZONES[ADMIN_WORKSPACES[active].key].steps.map((step, i) => (
                  <li className="admin__zone-step" key={step.label}>
                    <span className="admin__zone-no">{String(i + 1).padStart(2, "0")}</span>
                    <span className="admin__zone-label">{step.label}</span>
                    <span className={`admin__state admin__state--${step.state.replace("_", "-")}`}>
                      {ZONE_STATE_LABELS[step.state]}
                    </span>
                    <span className="admin__zone-note">{step.note}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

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
              {/* §3.1 第1级：Owner 现在必须处理的事项，先于任何存量统计。 */}
              <div className="admin__panel">
                <h2>Owner 现在需要处理的事项</h2>
                {overviewStatus === "failed" ? (
                  <div className="admin__empty">责任投影读取失败（ERROR）；不以静态卡片冒充，也不显示为 0 件。</div>
                ) : !overview ? (
                  <div className="admin__empty">读取中…</div>
                ) : (() => {
                  const ownerQueue = (overview.queues ?? []).find((q) => q.key === "owner");
                  if (!ownerQueue) {
                    return <div className="admin__empty">Owner 队列投影尚未接入（NOT_CONNECTED），无法判定是否有待决事项。</div>;
                  }
                  if (ownerQueue.total === 0) {
                    return <div className="admin__empty">Owner 队列真实为空：源表当前没有需要 Owner 决定的行，不以示例任务填充。</div>;
                  }
                  return (
                    <>
                      <p className="admin__asset-meta">
                        共 {ownerQueue.total} 件需要 Owner 作产品/治理责任决定；承诺时限 2 个工作日，超时只提醒、不代决。
                        最近进展 {ownerQueue.lastAt ? ownerQueue.lastAt.slice(0, 16) : "无记录"}。
                      </p>
                      <div className="admin__assets">
                        {ownerQueue.tasks.slice(0, 4).map((t) => (
                          <div className="admin__asset" key={t.task_id}>
                            <div className="admin__asset-head">
                              <span className="admin__asset-title">{t.task_id} · {t.title}</span>
                              {t.overdue ? <span className="admin__pill is-bad">超承诺时限</span> : null}
                            </div>
                            <div className="admin__asset-meta">
                              {t.title.includes(t.object_label) ? "" : `${t.object_label} · `}
                              <span className="admin__mono">{t.object_id.slice(0, 8)}</span> · 状态 {t.status}
                            </div>
                            <p className="admin__hint">谁在等：{t.who}；卡在哪：{t.wait}</p>
                            <button className="admin__send" type="button" onClick={() => { setActive(1); setFeedback(null); }}>
                              进入待治理工作
                            </button>
                          </div>
                        ))}
                      </div>
                    </>
                  );
                })()}
              </div>


              {overview && (
                <>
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
                </>
              )}

              {/* B3 §11.6.2 第2条：四类主队列是主体首屏的一部分，不只藏在侧边栏目录里。
                  本面板只依赖队列配置与责任投影；未登录或读取失败时如实显示「计数未知」，
                  因此不随 overview 一起消失，也不以 0 冒充未接入。 */}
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

              {overview && (
                <>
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
              {/* §3.1 第5级：Agent 自动处理摘要，真实 Runtime 事件未接入时如实说明。 */}
              <div className="admin__panel">
                <h2>Agent 工作摘要</h2>
                {!overview ? (
                  <div className="admin__empty">{OVERVIEW_FALLBACK[overviewStatus]}</div>
                ) : (() => {
                  const agentQueue = (overview.queues ?? []).find((q) => q.key === "agent");
                  if (!agentQueue) {
                    return <div className="admin__empty">Agent 队列投影尚未接入（NOT_CONNECTED）。</div>;
                  }
                  return (
                    <>
                      <dl className="admin__queue-meta">
                        <div><dt>执行中／待处置</dt><dd>{agentQueue.total} 件</dd></div>
                        <div><dt>最近进展</dt><dd>{agentQueue.lastAt ? agentQueue.lastAt.slice(0, 16) : "无记录"}</dd></div>
                        <div><dt>真实 Runtime 事件</dt><dd>未接入（NOT_CONNECTED）：本平台尚无 task-bound ledger，等待确认／外部回执／完成／失败无法按 Agent 事件分层计数，因此本区不显示这些分类数字。</dd></div>
                      </dl>
                      <p className="admin__asset-meta">
                        只读责任投影：来自运行中的生产运行与有效期内的 Agent 委托；派发与回执已接通，转派与真实执行仍属 H-13／HOLD。
                      </p>
                    </>
                  );
                })()}
              </div>

              {/* §3.1 第6级：平台配置／真实探活／任务执行必须分开陈述，不互相代替。 */}
              <div className="admin__panel">
                <h2>平台配置与运行摘要</h2>
                <dl className="admin__queue-meta">
                  <div><dt>配置就绪</dt><dd>CONFIGURATION ONLY：配置项齐备不等于任何服务正在运行。</dd></div>
                  <div><dt>服务真实探活</dt><dd>只在「平台运行」工作面做数据库一次真实往返；本页不重复探活，也不据此推断健康。</dd></div>
                  <div><dt>任务执行与回执</dt><dd>真实运行状态按生产表格计数，见「平台运行」；本页不显示预估数字。</dd></div>
                </dl>
                <button className="admin__send" type="button" onClick={() => { setActive(7); setFeedback(null); }}>
                  打开平台运行
                </button>
              </div>

              {/* §3.1 第7级：数据覆盖、更新时间、未接入能力与次级存量统计。 */}
              <div className="admin__panel">
                <h2>数据覆盖与读取状态</h2>
                <dl className="admin__queue-meta">
                  <div><dt>读取时间</dt><dd className="admin__mono">{overview ? overview.readAt.slice(0, 19) : OVERVIEW_FALLBACK[overviewStatus]}</dd></div>
                  <div><dt>数据来源</dt><dd>库内真实行与真实审计；「可观看／当前有效」只认内容绑定的资格，不按日历。</dd></div>
                  <div><dt>未接入能力</dt><dd>跨域统一 AuditEvent 索引、完整 ImpactAssessment、CheckRun/QualityReport 统一读模型、OwnerReleaseConfirmation 独立记录均未接入（HOLD），不在本页以空列表表示「没有」。</dd></div>
                </dl>
              </div>


              {/* 存量统计已降级为次级信息，位于责任事项、风险与四队列之后。 */}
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
                </>
              )}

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
                    <div className="admin__table-wrap">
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
                    </div>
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
              {/* §3.2 第2条：四类固定队列入口。四条队列始终在同一页顺序展开，入口只负责定位当前队列，
                  不隐藏其余队列、不复制任务、也不呈现第五种队列。 */}
              <div className="admin__tabs" role="group" aria-label="四类主队列入口">
                {GOVERNANCE_QUEUES.map((q) => {
                  const p = queueProjection(q.key);
                  return (
                    <button
                      key={q.key}
                      type="button"
                      aria-controls={`admin-queue-${q.key}`}
                      className={`admin__tab${queueTab === q.key ? " is-active" : ""}`}
                      onClick={() => {
                        setQueueTab(q.key);
                        setFeedback(null);
                        const target = typeof document === "undefined" ? null : document.getElementById(`admin-queue-${q.key}`);
                        if (!target) return;
                        const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
                        target.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
                      }}
                    >
                      {q.label}
                      <span className="admin__tab-count">
                        {p ? `${p.total} 件` : "计数未知"}
                      </span>
                      {q.holdId ? <span className="admin__tab-hold">{q.holdId}</span> : null}
                    </button>
                  );
                })}
              </div>
              <p className="admin__asset-meta">
                四类主队列按固定顺序全部展开，入口只用于定位当前处理中的队列；每条任务只有一个 primary_queue，切换不复制任务。
                协作者只是责任分派，不是第五类队列。
              </p>

              {GOVERNANCE_QUEUES.map((q) => (
                <div
                  className={`admin__panel${queueTab === q.key ? " is-focus" : ""}`}
                  key={q.key}
                  id={`admin-queue-${q.key}`}
                >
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
                                  <button className="admin__send" onClick={() => void openSubmissionDetail(w.work_id, w.revision_id)}>
                                    读取冻结快照详情
                                  </button>
                                  <button className="admin__send" onClick={() => void decide(w.work_id, w.revision_id, "approved")}>
                                    签核通过
                                  </button>
                                  <button className="admin__send" onClick={() => void decide(w.work_id, w.revision_id, "changes_requested")}>
                                    退回修改
                                  </button>
                                  <button className="admin__send" onClick={() => void decide(w.work_id, w.revision_id, "rejected")}>
                                    拒绝
                                  </button>
                                </span>
                              </div>
                              <div className="admin__asset-meta">版本 {w.revision_no} · 提交于 {w.created_at}</div>
                              {selectedTaskId === w.work_id && taskDetail(w)}
                              {submissionDetailBlock(w.work_id, w.revision_id)}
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

              <div className="admin__panel">
                <h2>统一治理任务投影</h2>
                {overviewStatus === "failed" ? (
                  <div className="admin__empty">治理任务投影读取失败，未以静态卡片冒充。</div>
                ) : !overview ? (
                  <div className="admin__empty">读取中…</div>
                ) : (
                  <>
                    <div className="admin__table-wrap">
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
                    </div>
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
                <div className="admin__table-wrap">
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
                </div>
                <p className="admin__hint">{overview?.reReview?.note}</p>
              </div>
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
                      ) : submittedError ? (
                        <div className="admin__empty" role="alert">{submittedError}</div>
                      ) : submitted.length === 0 ? (
                        <div className="admin__empty">
                          暂无投稿作品。
                          <br />
                          作品在创作 Studio 里“提交审核”后，会进入这里等待处理。
                        </div>
                      ) : (
                        <div className="admin__assets">
                          {submitted.map((w) => (
                            <div className="admin__asset" key={`${w.work_id}:${w.revision_id}:${w.submission_id ?? ""}`}>
                              <div className="admin__asset-head">
                                <span className="admin__asset-title">{w.title}</span>
                                <span style={{ display: "flex", gap: 6 }}>
                                  <span className="admin__badge">
                                    {w.source_type === "studio_snapshot" ? "Studio 冻结投稿快照" : "历史投稿（无正式快照）"}
                                  </span>
                                  <span className="admin__badge">待独立审核者签核</span>
                                  <button
                                    className="admin__send"
                                    onClick={() => void openSubmissionDetail(w.work_id, w.revision_id, w.submission_id ?? null)}
                                  >
                                    查看冻结投稿详情
                                  </button>
                                </span>
                              </div>
                              <div className="admin__asset-meta">
                                精确修订 {w.revision_id} · 版本 {w.revision_no} · 提交于 {w.created_at}
                                {w.source_type === "studio_snapshot"
                                  ? ` · 投稿快照 ${w.submission_id ?? "未记录"}`
                                  : " · 无正式投稿快照（历史项，不伪造）"}
                              </div>
                              <p className="admin__asset-text">独立审核者在“待治理工作”签核通过后，可到「已通过」子页发布。</p>
                              {submissionDetailBlock(w.work_id, w.revision_id, w.submission_id ?? null)}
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

              {/* §3.3：作品治理按「身份→内容与版本→投稿快照→引用知识资产→Finding/质检→发布前置→责任决定→治理时间线」展开。
                  已有真实投稿/裁决/发布能力保留为操作面板，本组补齐屏幕级的对象结构与诚实缺口。 */}
              <div className="admin__layers">
                <AdminLayer
                  order={1}
                  title="作品身份（Work／Creator／项目／精确 WorkRevision／状态）"
                  state="partial"
                  note="Work 与精确 Revision 直接来自真实投稿行与裁决行；Creator 与项目归属未在本页读取路径中暴露，缺项写「未记录」，不推测补齐。"
                >
                  {!isOperator ? (
                    <div className="admin__empty">需要运营权限才能读取作品身份。</div>
                  ) : decided.length === 0 && submitted.length === 0 ? (
                    <div className="admin__empty">当前没有待审或已裁决的作品修订行（真实为空）。</div>
                  ) : (
                    <div className="admin__table-wrap">
                      <table className="admin__table">
                        <thead>
                          <tr><th>Work</th><th>精确 Revision</th><th>标题</th><th>修订号</th><th>当前状态</th><th>Creator／项目</th><th>已持久化裁决／理由</th></tr>
                        </thead>
                        <tbody>
                          {decided.map((d) => (
                            <tr key={`decided-${d.revision_id}`}>
                              <td className="admin__mono">{d.work_id.slice(0, 8)}</td>
                              <td className="admin__mono">{d.revision_id.slice(0, 8)}</td>
                              <td>{d.title || "未命名作品"}</td>
                              <td>{d.revision_no}</td>
                              <td>
                                {d.published
                                  ? "已发布（PublishedPointer 指向该修订）"
                                  : d.decision === "APPROVED"
                                    ? "已签核 · 待 Operator 发布"
                                    : d.decision === "CHANGES_REQUESTED"
                                      ? "待修改"
                                      : "已拒绝"}
                              </td>
                              <td>未记录</td>
                              <td>
                                {d.decision_id ? (
                                  <>
                                    <span className="admin__mono">{d.decision_id.slice(0, 8)}</span>
                                    {" · "}{d.decision}
                                    {d.operator_id ? ` · ${d.operator_id}` : ""}
                                    {d.notes ? ` · 理由：${d.notes}` : " · 理由：未填写"}
                                    {d.submission_snapshot_id ? ` · 快照 ${d.submission_snapshot_id.slice(0, 8)}` : ""}
                                    {d.submission_snapshot_hash ? ` · 冻结哈希 ${d.submission_snapshot_hash.slice(0, 12)}` : ""}
                                    {d.knowledge_gate_audit_id ? ` · G5 ${d.knowledge_gate_audit_id.slice(0, 8)}` : ""}
                                    {d.rights_gaps.length ? ` · 权利缺口 ${d.rights_gaps.length} 项` : " · 权利缺口 0 项"}
                                  </>
                                ) : "无真源裁决记录（不填零）"}
                              </td>
                            </tr>
                          ))}
                          {submitted
                            .filter((s) => !decided.some((d) => d.revision_id === s.revision_id))
                            .map((s) => (
                              <tr key={`submitted-${s.revision_id}`}>
                                <td className="admin__mono">{s.work_id.slice(0, 8)}</td>
                                <td className="admin__mono">{s.revision_id.slice(0, 8)}</td>
                                <td>{s.title || "未命名作品"}</td>
                                <td>{s.revision_no}</td>
                                <td>待独立审核者签核</td>
                                <td>未记录</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </AdminLayer>

                <AdminLayer
                  order={2}
                  title="内容与版本（章节预览、版本比较）"
                  state={isOperator ? "live" : "partial"}
                  note="章节/Beat 与双修订差异只读直读 Publication 正文真源（正式 studio.work_revisions／历史 publication.work_revisions，每条整行单源）；跨 Work、非法标识或缺修订一律失败关闭，不把当前修订冒充基准版本，也不拼接页面封套。"
                >
                  {!isOperator ? (
                    <div className="admin__empty">需要运营权限才能读取作品内容。</div>
                  ) : submitted.length === 0 && decided.length === 0 ? (
                    <div className="admin__empty">没有可预览的修订行。</div>
                  ) : (
                    <>
                      <ul className="admin__layer-list">
                        {[...decided, ...submitted.filter((s) => !decided.some((d) => d.revision_id === s.revision_id))].map((w) => (
                          <li key={`content-${w.revision_id}`}>
                            {w.title || "未命名作品"} · 精确修订 <span className="admin__mono">{w.revision_id.slice(0, 8)}</span> · Beat {parseBeats(w.content).length} 段
                          </li>
                        ))}
                      </ul>
                      <div className="admin__decision-actions" style={{ flexWrap: "wrap", marginTop: 12 }}>
                        <input className="admin__login-input" aria-label="Work UUID" placeholder="Work UUID" value={compareWorkId} onChange={(e) => setCompareWorkId(e.target.value)} />
                        <input className="admin__login-input" aria-label="基准 Revision UUID" placeholder="基准 Revision UUID" value={compareBase} onChange={(e) => setCompareBase(e.target.value)} />
                        <input className="admin__login-input" aria-label="目标 Revision UUID" placeholder="目标 Revision UUID" value={compareTarget} onChange={(e) => setCompareTarget(e.target.value)} />
                        <button className="admin__send" disabled={compareLoading} onClick={() => void runCompare()}>
                          {compareLoading ? "比较中…" : "比较两个精确修订"}
                        </button>
                      </div>
                      {compareError ? <p className="admin__asset-meta">{compareError}</p> : null}
                      {compareResult?.diff ? (
                        <div className="admin__table-wrap">
                          <table className="admin__table">
                            <thead>
                              <tr><th>比较项</th><th>基准（{compareResult.base?.revision_no}）</th><th>目标（{compareResult.target?.revision_no}）</th><th>差异</th></tr>
                            </thead>
                            <tbody>
                              <tr><td>修订身份</td><td className="admin__mono">{compareResult.base?.revision_id}</td><td className="admin__mono">{compareResult.target?.revision_id}</td><td>{compareResult.diff.content_hash_changed ? "内容哈希已变" : "内容哈希一致"}</td></tr>
                              <tr><td>标题</td><td>{compareResult.base?.title || "未命名"}</td><td>{compareResult.target?.title || "未命名"}</td><td>{compareResult.diff.title_changed ? "已变更" : "一致"}</td></tr>
                              <tr><td>Beat 结构</td><td>{compareResult.base?.beat_count} 段</td><td>{compareResult.target?.beat_count} 段</td><td>新增 [{compareResult.diff.beats.added.join(",")}] · 删除 [{compareResult.diff.beats.removed.join(",")}] · 改写 [{compareResult.diff.beats.changed.join(",")}] · 未变 {compareResult.diff.beats.unchanged_count} 段</td></tr>
                              <tr><td>来源证据引用</td><td>{compareResult.base?.beat_count ?? 0} 段 Beat 的 provenanceRefs</td><td>{compareResult.target?.beat_count ?? 0} 段 Beat 的 provenanceRefs</td><td>{compareResult.diff.provenance_refs.identical ? "一致" : `仅基准 ${compareResult.diff.provenance_refs.base_only.length} 项 / 仅目标 ${compareResult.diff.provenance_refs.target_only.length} 项`}</td></tr>
                              <tr><td>媒体引用</td><td>以正文 media 真源为准</td><td>以正文 media 真源为准</td><td>{compareResult.diff.media.identical ? "一致" : `仅基准 ${compareResult.diff.media.base_only.length} 项 / 仅目标 ${compareResult.diff.media.target_only.length} 项`}</td></tr>
                              <tr><td>权利与资格引用</td><td>{String(compareResult.base?.rights_acknowledged ?? "未声明")} · {compareResult.base?.qualification ?? "未记录"}</td><td>{String(compareResult.target?.rights_acknowledged ?? "未声明")} · {compareResult.target?.qualification ?? "未记录"}</td><td>{compareResult.diff.rights_acknowledged.changed || compareResult.diff.qualification_changed ? "已变更" : "一致"}</td></tr>
                              <tr><td>导演方案绑定</td><td className="admin__mono">{compareResult.base?.depends_on_director_plan ?? "未绑定"}</td><td className="admin__mono">{compareResult.target?.depends_on_director_plan ?? "未绑定"}</td><td>{compareResult.diff.director_plan_changed ? "已变更" : "一致"}</td></tr>
                            </tbody>
                          </table>
                          <p className="admin__asset-meta">真源：基准 {compareResult.base?.source_table} · 目标 {compareResult.target?.source_table}（逐条整行读取，未拼接两表字段或页面封套，未新建比较结果表）。</p>
                        </div>
                      ) : null}
                    </>
                  )}
                </AdminLayer>

                <AdminLayer
                  order={3}
                  title="投稿快照（snapshot ID／冻结时间／内容哈希／当时 Gate 与权利状态）"
                  state={isOperator ? "partial" : "not_connected"}
                  note="已裁决行直读 studio.submission_snapshots 的快照身份、冻结时间、内容哈希与产物修订；当时 Gate/权利快照全文未在本页展开，不以当前资格回填历史快照，也不以「已提交」代替快照身份。"
                >
                  {isOperator && decided.length > 0 ? (
                    <div className="admin__table-wrap">
                      <table className="admin__table">
                        <thead><tr><th>精确 Revision</th><th>快照 ID</th><th>冻结时间</th><th>冻结内容哈希</th><th>当时产物修订</th></tr></thead>
                        <tbody>
                          {decided.map((d) => (
                            <tr key={`snapshot-${d.revision_id}`}>
                              <td className="admin__mono">{d.revision_id.slice(0, 8)}</td>
                              <td className="admin__mono">{d.submission_snapshot_id ?? "无快照记录"}</td>
                              <td>{d.created_at}</td>
                              <td className="admin__mono">{d.submission_snapshot_hash ?? "未记录"}</td>
                              <td className="admin__mono">{d.submission_artifact_revision ?? "未记录"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : null}
                </AdminLayer>

                <AdminLayer
                  order={4}
                  title="引用知识资产（精确 AssetRevision／来源／权利与用途）"
                  state="not_connected"
                  note="作品→AssetRevision 引用读取未接入（H-01 资产侧）。本页不显示「无引用」，因为读不到与确实没有是两种事实。"
                />

                <AdminLayer
                  order={5}
                  title="Finding 与质检（机器 Finding 与人工处置分开）"
                  state="not_connected"
                  note="Finding 聚合属 H-13；机器 Finding 与人工处置不得合并，本页不显示综合评分或不可追溯的通过率。"
                />

                <AdminLayer
                  order={6}
                  title="发布前置条件（逐项，不合并为一项）"
                  state="partial"
                  note="逐项陈述，任何一项未完成都不构成可发布；Reviewer、Owner 责任确认、专业 Gate、权利与 Operator 发布不得混为一项。"
                >
                  <div className="admin__table-wrap">
                    <table className="admin__table">
                      <thead>
                        <tr><th>前置条件</th><th>当前状态</th><th>依据／卡点</th></tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>精确修订已由独立主体签核</td>
                          <td><span className="admin__state admin__state--live">已接通</span></td>
                          <td>以「已通过」子页的 APPROVED 裁决行为准；按 revision_id 精确绑定。</td>
                        </tr>
                        <tr>
                          <td>知识资格（G4／G5）</td>
                          <td><span className="admin__state admin__state--partial">部分接通</span></td>
                          <td>已发布条目显示当前资格与卡点；资格签发仍在独立签发服务，管理台不代签。</td>
                        </tr>
                        <tr>
                          <td>媒体权利</td>
                          <td><span className="admin__state admin__state--partial">部分接通</span></td>
                          <td>已裁决行回读逐动作 rights_gaps；未知权利既不算允许也不算拒绝，发布资格按当前权利实时重验。</td>
                        </tr>
                        <tr>
                          <td>Owner 责任确认</td>
                          <td><span className="admin__state admin__state--not-connected">未证实</span></td>
                          <td>OwnerReleaseConfirmation 独立记录未证实；Owner 自创作品须走独立责任确认路径，本页不生成虚假 ReviewerDecision。</td>
                        </tr>
                        <tr>
                          <td>Operator 发布动作</td>
                          <td><span className="admin__state admin__state--live">已接通</span></td>
                          <td>真实发布/下架接口；发布成功不等于端到端八维闭环验证通过。</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </AdminLayer>

                <AdminLayer
                  order={7}
                  title="责任决定分离（Reviewer／Owner 责任确认／Operator 发布）"
                  state="partial"
                  note="三类责任主体各自的动作与禁区如下；因 Owner 与 Operator 责任确认独立记录尚未全部证实，整体按部分接通呈现。"
                >
                  <ul className="admin__layer-list">
                    <li><strong>Reviewer</strong>：独立签核「知识引用＋媒体权利」；不得代 Operator 发布，也不得代替专业 Gate 签发资格。</li>
                    <li><strong>Owner</strong>：作产品/治理责任决定；Owner 自创作品须有独立责任确认路径，不得由 Reviewer 代签成虚假独立审核。</li>
                    <li><strong>Operator</strong>：前置齐备后执行发布/下架；不得代签资格，也不得以发布动作补齐缺失前置。</li>
                  </ul>
                </AdminLayer>

                <AdminLayer
                  order={8}
                  title="治理时间线（真实决定、Receipt、发布与撤回记录）"
                  state="partial"
                  note="本页只回放真实提交、裁决与发布时间；跨域统一索引在「治理记录」，缺失的记录不伪装成完整时间线。"
                >
                  {!isOperator ? (
                    <div className="admin__empty">需要运营权限才能读取治理时间线。</div>
                  ) : decided.length === 0 && published.length === 0 ? (
                    <div className="admin__empty">当前没有裁决或发布记录（真实为空）。</div>
                  ) : (
                    <ul className="admin__layer-list">
                      {decided.slice(0, 8).map((d) => (
                        <li key={`tl-decided-${d.revision_id}`}>
                          <span className="admin__mono">{d.decision_at}</span> · {d.title || "未命名作品"} 精确修订{" "}
                          <span className="admin__mono">{d.revision_id.slice(0, 8)}</span> · 裁决 {d.decision}
                        </li>
                      ))}
                      {published.slice(0, 8).map((p) => (
                        <li key={`tl-published-${p.revision_id}`}>
                          <span className="admin__mono">{p.published_at ?? "未记录时间"}</span> · {p.title || "未命名作品"} 发布指针指向修订{" "}
                          <span className="admin__mono">{String(p.revision_id).slice(0, 8)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <button className="admin__send" type="button" onClick={() => { setActive(6); setFeedback(null); }}>
                    打开治理记录回查原始真源
                  </button>
                </AdminLayer>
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

          {/* 4 知识资产治理：按 §3.4「身份→内容/原件→来源→证据→主张与解释→认识状态→权利矩阵→依赖→版本→影响→人工审核」展开。 */}
          {active === 3 && (
            <>
              <div className="admin__panel">
                <h2>知识资产 {legacyChip(["知识资产"])}</h2>
                <p className="admin__hint">私有研究资产与正式G5发布分面分别展示，不能互相替代；运营权限不自动赋予跨用户资料读取权。</p>
              </div>
              <div className="admin__layers">
                <AdminLayer
                  order={1}
                  title="资产身份与 AssetRevision（公共图片资产／Studio 私有研究资产／合格公开投影）"
                  state="live"
                  note="三类对象分别读取、始终可区分；下方 Inspector 直读真实资产与修订，不复制资产真源。"
                >
                  {isOperator ? (
                    <>
                      <KnowledgeChainAssets />
                      <KnowledgeAssetInspector />
                    </>
                  ) : (
                    <div className="admin__empty">需要运营权限才能读取资产身份与修订。</div>
                  )}
                </AdminLayer>

                <AdminLayer
                  order={2}
                  title="内容与原件"
                  state="partial"
                  note="原件登记与字节可得性按真实读取给出；读不到时标「不可读」，不以空内容表示原件不存在。"
                />

                <AdminLayer
                  order={3}
                  title="来源链 / 证据链"
                  state="partial"
                  note="来源与证据对象可回查各自真源；关系词表尚未实施，不把原型词汇当数据约束。"
                >
                  <a className="admin__tool-link" href="/admin/sources">
                    打开来源健康
                  </a>
                </AdminLayer>

                <AdminLayer
                  order={4}
                  title="主张与解释 / 认识状态（UNKNOWN、冲突、推断、证据不足）"
                  state="partial"
                  note="认识状态按真实 epistemic 呈现，不用绿色／红色二元状态替代；完整 Claim 与解释图未接入。"
                />

                <AdminLayer
                  order={5}
                  title="权利矩阵（按动作／purpose／范围）"
                  state="not_connected"
                  note="权利矩阵服务未接入。未知权利不得显示为允许，也不得以「已发布」反推权利齐备。"
                />

                <AdminLayer
                  order={6}
                  title="依赖与回链"
                  state="partial"
                  note="UseEvent 片段可见，但不构成完整影响闭包；本页不声称已算齐受影响对象。"
                />

                <AdminLayer
                  order={7}
                  title="版本历史（AssetRevision）"
                  state="partial"
                  note="修订身份可区分；逐修订正文对比与历史回放尚未在本页接通。"
                />

                <AdminLayer
                  order={8}
                  title="影响分析（ImpactAssessment）"
                  state="not_connected"
                  note="影响评估无领域服务（A-05/H-01）。未接入即显示未接入，不以空列表表示「没有影响」。"
                />

                <AdminLayer
                  order={9}
                  title="人工审核／存档决定（AssetReviewDecision／Archive）"
                  state="not_connected"
                  note="资产审核决定与存档两个决定对象仍无领域服务；只显示真实缺口，不伪装人工审核已完成。"
                />

                <AdminLayer
                  order={10}
                  title="合格公开知识投影（只读）"
                  state={summary.available ? "live" : "empty"}
                  note={summary.available ? "只读投影：只认内容绑定的合格资格，不按日历。" : "已成功读取且知识库当前没有已发布的合格资产。"}
                >
                  {summary.available && (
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
                  )}
                </AdminLayer>
              </div>
            </>
          )}

          {/* 5 用户与权限治理：按 §3.5「Principal→Account/Session→User Level→Membership→Grant→Invite/Request」分层。 */}
          {active === 4 && (
            <>
              <AdminLayer
                order={1}
                title="Principal（自然人／系统主体身份）"
                state="partial"
                note="账号列表是 Account，不是 Principal，二者不得互相冒充；选中账号的「查看详情」只读展示 identity 真源里的经验证 Principal 映射，缺少映射就显示未关联、不按邮箱推断，本页仍未接入独立 Principal 列表。"
              />

              <AdminLayer
                order={2}
                title="Account 与 Session（账户、角色、当前会话状态）"
                state="live"
                note="真实注册行（真实／测试／机器／探针照实列出）与启停操作；账户启停不等于项目 Membership 或 GovernanceGrant。"
              >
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
                                    onClick={() => void loadUserDetail(u.user_id)}
                                    disabled={userDetailLoading}
                                  >
                                    {userDetailFor === u.user_id && userDetail ? "已选详情" : "查看详情"}
                                  </button>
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
                {userDetailFor && (
                  <div className="admin__asset" aria-label="用户聚合详情" style={{ marginTop: 10 }}>
                    <div className="admin__asset-head">
                      <span className="admin__asset-title">用户聚合详情（只读）</span>
                      <span className="admin__asset-meta">候选账号 {userDetailFor}</span>
                    </div>
                    {userDetailLoading ? (
                      <div className="admin__asset-meta">读取中…</div>
                    ) : userDetailError ? (
                      <div className="admin__asset-meta">{userDetailError}</div>
                    ) : userDetail ? (
                      <>
                        <div className="admin__asset-meta">
                          账户 {userDetail.user.email || "（无邮箱）"} · 状态 {userDetail.user.status === "active" ? "正常" : userDetail.user.status}
                          {" · "}角色 {userDetail.user.roles.length ? userDetail.user.roles.join(" / ") : "无"}
                          {" · "}注册于 {userDetail.user.created_at ?? "（未记录）"}
                        </div>
                        <div className="admin__asset-meta">
                          Principal 映射：{userDetail.identity.state === "VERIFIED_LINK" ? "已关联（经验证）" : userDetail.identity.state === "NOT_LINKED" ? "未关联" : userDetail.identity.state === "UNVERIFIED_LINK_ONLY" ? "未关联（仅有未验证映射）" : "不可读"}
                          {userDetail.identity.principals.length > 0
                            ? ` · ${userDetail.identity.principals.length} 条映射（${userDetail.identity.principals.map((p) => `${p.link_status}${p.verified_at ? ` · 验证于 ${p.verified_at}` : ""}`).join("；")}）`
                            : " · 不按邮箱推断"}
                          {` · ${userDetail.identity.note}`}
                        </div>
                        <div className="admin__asset-meta">
                          账户与会话：会话下限 {userDetail.session.session_not_before ?? "不可读"}
                          {" · "}撤销记录 {userDetail.session.revocation_count == null ? "不可读" : `${userDetail.session.revocation_count} 条`}
                          {" · "}最近撤销 {userDetail.session.latest_revoked_at ?? "无"}
                          {userDetail.session.note ? ` · ${userDetail.session.note}` : ""}
                        </div>
                        <div className="admin__asset-meta">
                          项目成员：{userDetail.memberships.state === "LIVE" ? `${userDetail.memberships.rows.length} 条` : "不可读"}
                          {userDetail.memberships.rows.length > 0
                            ? `（${userDetail.memberships.rows.map((m) => `${m.role_code}@${m.project_id} · ${m.status}${m.valid_until ? ` · 至 ${m.valid_until}` : ""}`).join("；")}）`
                            : userDetail.memberships.note ? ` · ${userDetail.memberships.note}` : " · 无记录"}
                        </div>
                        <div className="admin__asset-meta">
                          治理授权：{userDetail.grants.state === "LIVE" ? `${userDetail.grants.rows.length} 条` : "不可读"}
                          {userDetail.grants.rows.length > 0
                            ? `（${userDetail.grants.rows.map((g) => `${g.action_code} · ${g.status}${g.valid_until ? ` · 至 ${g.valid_until}` : ""}`).join("；")}）`
                            : userDetail.grants.note ? ` · ${userDetail.grants.note}` : " · 无记录"}
                        </div>
                        <div className="admin__asset-meta">
                          权限申请：{userDetail.requests.state === "LIVE" ? `${userDetail.requests.rows.length} 条` : "不可读"}
                          {userDetail.requests.rows.length > 0
                            ? `（${userDetail.requests.rows.map((r) => `${r.action_code} · ${r.status}`).join("；")}）`
                            : userDetail.requests.note ? ` · ${userDetail.requests.note}` : " · 无记录"}
                          {" ｜ "}邀请：{userDetail.invites.state === "LIVE" ? `${userDetail.invites.rows.length} 条` : "不可读"}
                          {userDetail.invites.rows.length > 0
                            ? `（${userDetail.invites.rows.map((i) => `${i.action_code} · ${i.status}${i.matched_by === "invite_email" ? " · 按邀请邮箱匹配" : ""}`).join("；")}）`
                            : ""}
                        </div>
                        <div className="admin__asset-meta">
                          审计事件：{userDetail.events.state === "LIVE" ? `${userDetail.events.rows.length} 条` : "不可读"}
                          {userDetail.events.rows.length > 0
                            ? `（${userDetail.events.rows.slice(0, 5).map((e) => `${e.event_type}${e.occurred_at ? ` · ${e.occurred_at}` : ""}`).join("；")}）`
                            : userDetail.events.note ? ` · ${userDetail.events.note}` : " · 无记录"}
                        </div>
                        <div className="admin__asset-meta">
                          ProductLevel：{userDetail.productLevel.state === "NOT_CONNECTED" ? "未接入" : "未接入"}
                          {` · ${userDetail.productLevel.note}`}
                        </div>
                        <div className="admin__asset-meta">
                          撤销入口（仅指向既有授权动作，本页不新增写服务）：{userDetail.actionRoutes.map((a) => `${a.label} → ${a.route}${a.action ? `（${a.action}）` : ""}`).join("；")}
                        </div>
                        <div className="admin__asset-meta">{userDetail.note} · 读取于 {userDetail.readAt}</div>
                      </>
                    ) : null}
                  </div>
                )}
              </div>
              </AdminLayer>

              <AdminLayer
                order={3}
                title="User Level（用户等级与能力范围）"
                state="partial"
                note="等级与能力范围只按账户已有字段读取；本页没有等级提升／变更入口，也不把等级当作项目权限。"
              />

              <div className="admin__panel">
                <h2>权限与撤权 {legacyChip(["权限与撤权"])}</h2>
                <p className="admin__hint">
                  账户角色与项目权限是两件不同的事：下方「权限治理」管的是 Project Membership / GovernanceGrant /
                  Invite，授予项目权限不修改账户角色、不改 Session；账户启停与角色仍走上层「用户管理」。
                  知识资格撤权走独立审核链，避免 Operator 代签。
                </p>
              </div>

              <div className="admin__layers">
                <AdminLayer
                  order={4}
                  title="Project Membership（项目成员关系与项目角色）"
                  state="partial"
                  note="落点：下方「权限治理」的「成员资格（Project Membership）」面板。独立成员关系模型已建、生产迁移已应用，界面按部分接通呈现，不以账户角色代替。"
                />
                <AdminLayer
                  order={5}
                  title="Governance Grant（业务域／对象／动作／purpose／scope／期限）"
                  state="partial"
                  note="落点：下方「授权（GovernanceGrant）」面板。授权、到期处置与撤销走 definer 函数并写追加式审计；未知权利不得显示为允许。"
                />
                <AdminLayer
                  order={6}
                  title="Invite／Access Request（邀请、申请、兑换、撤销及其事件）"
                  state="partial"
                  note="落点：下方「待处理请求」「邀请（Invite）」「已决定的请求」与「权限审计（追加式）」面板。"
                />
              </div>

              <AccessGovernance enabled={isOperator || isReviewer} />
            </>
          )}

          {/* 6 质控与治理规则：按 §3.6「检查范围→CheckRun→QualityReport→Finding→规则/RuleVersion→人工处置与复核」展开。 */}
          {active === 5 && (
            <>
              <div className="admin__layers">
                <AdminLayer
                  order={1}
                  title="检查范围"
                  state="partial"
                  note="落点：下方「质控现状」与「机审范围（approved machine checks）」。每次检查必须绑定精确对象／Revision、规则版本与覆盖范围；覆盖率算不出时标不可算。"
                />
                <AdminLayer
                  order={2}
                  title="CheckRun（执行身份、开始／结束时间、真实来源）"
                  state="partial"
                  note="落点：下方「机器检查记录（只读）」。记录只授机器执行身份写入，运营不能自证通过。"
                />
                <AdminLayer
                  order={3}
                  title="QualityReport（真实条数，不制造综合分）"
                  state="partial"
                  note="落点：下方「读质量检查（既有真源，只读）」与「质控现状」的按检查项计数；不生成综合质量分数。"
                />
                <AdminLayer
                  order={4}
                  title="Finding（位置、严重性、证据、机器解释）"
                  state="not_connected"
                  note="Finding 尚无独立读模型（H-13）：机器解释与人工处置不得合并，故本页不以统计数字替代 Finding 证据。"
                />
                <AdminLayer
                  order={5}
                  title="规则与 RuleVersion（版本、适用范围、生效状态、变更历史）"
                  state="partial"
                  note="落点：下方「质量规则」「升级规则」。Owner 可签发／退休规则；具体检查项口径待 Owner 签认。"
                />
                <AdminLayer
                  order={6}
                  title="人工处置与复核（责任主体、理由、回执）"
                  state="not_connected"
                  note="人工追加处置的持久化回执链路未接入（H-13）；没有回执不显示成功，也不以备注代替决定。"
                />
              </div>
              <QualityGovernance enabled={isOperator || isReviewer} />
            </>
          )}

          {/* 7 治理记录：按 §3.7「筛选条件→跨域事件时间线→事件详情→原始真源回查」展开。 */}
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
              <div className="admin__layers">
                <AdminLayer
                  order={1}
                  title="筛选条件"
                  state="live"
                  note="落点：下方「签核与治理记录」的门／来源／消费方／当前有效筛选。筛选只改变显示哪几条，不改变任何记录本身。"
                />
                <AdminLayer
                  order={2}
                  title="跨域事件时间线"
                  state="partial"
                  note="落点：下方「跨域统一审计索引」与「治理动作账本」。索引是只读导航投影，统一 AuditEvent 真源未建，某域读不到时显式标注。"
                />
                <AdminLayer
                  order={3}
                  title="事件详情（Actor／授权依据／对象与精确 Revision／前后状态／原因／回执）"
                  state="partial"
                  note="可回查字段按真实记录给出，缺项写「未记录」，不以可编辑备注充当审计记录。"
                />
                <AdminLayer
                  order={4}
                  title="原始真源回查"
                  state="live"
                  note="真源（六门签发 control.gate_audits）先于跨域索引呈现：索引不得替代或覆盖原始决定。"
                />
              </div>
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

          {/* 8 平台运行：按 §3.8「配置就绪→服务真实探活→任务执行与回执」三层分离；产品互动统计不得混入运行健康。 */}
          {active === 7 && (
            <>
              <div className="admin__layers">
                <AdminLayer
                  order={1}
                  title="配置就绪（CONFIGURATION ONLY）"
                  state="live"
                  note="落点：下方「① 配置检查」。配置项齐备只说明部署里有这些键，不代表任何服务正在运行。"
                />
                <AdminLayer
                  order={2}
                  title="服务真实探活（Runtime／Service Health）"
                  state="partial"
                  note="落点：下方「② 实时健康」。只有数据库一次真实往返；其余服务没有探活来源，一律标未接入而不是健康。"
                />
                <AdminLayer
                  order={3}
                  title="任务执行与回执（ProductionRun／Runner／Receipt）"
                  state="partial"
                  note="落点：下方「③ 未接入」「任务执行（真实 control.production_runs）」与「迁移账本」。任务失败不等于服务不健康，未知回执不等于失败或成功。"
                />
              </div>
              <div className="admin__panel">
                <h2>系统设置与运行状态 {legacyChip(["系统设置"])}</h2>
                <ExecutionReadiness enabled={isOperator} />
              </div>
              <div className="admin__panel">
                <h2>D00 执行授权 {legacyChip(["执行授权"])}</h2>
                <D00AuthorizationQueue enabled={isOperator || isReviewer} />
              </div>
              <div className="admin__panel">
                <h2>数据统计 {legacyChip(["数据统计"])}</h2>
                <p className="admin__asset-meta">
                  产品互动统计（观看／收藏／评论），不是平台运行健康，也不是治理 KPI；三项均按真实计数，读不到时标不可读而不显示 0。
                </p>
                <EngagementStats enabled={isOperator} />
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
