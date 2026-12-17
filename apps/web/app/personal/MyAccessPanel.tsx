"use client";

// 个人空间「项目与平台权限」：本人提交权限申请、接受邀请、查看自己的申请与已生效权限。
// 边界（体验合同 §6.3 第 5 条、§6.4）：
// - 申请不等于授权：提交后是 REQUESTED，须运营核验、Owner 决定才落地；界面不得显示成"已开通"。
// - 身份只来自可信会话；本面板不提交主体/账户编号，也不接受他人替你提交。
// - 读不到就如实说读不到，不用空列表冒充"没有权限"。
import { useCallback, useEffect, useState } from "react";
import { explainReason } from "../../lib/admin-reason-text";

type Status = "LOADING" | "READY" | "ERROR";

interface MyRequest {
  request_id: string; project_id: string | null; project_title: string | null;
  action_code: string; purpose_code: string; status: string;
  requested_until: string | null; verified_at: string | null; decided_at: string | null;
  decision_reason: string | null; created_at: string | null;
}
interface MyMembership {
  membership_id: string; project_id: string; project_title: string | null;
  role_code: string; status: string; granted_at: string | null; valid_until: string | null;
}
interface MyGrant {
  grant_id: string; action_code: string; purpose_code: string; status: string;
  issued_at: string | null; valid_until: string | null;
}
interface ProjectOption { project_id: string; project_title: string }

const ACTION_LABELS: Record<string, string> = {
  "project.view": "查看项目",
  "project.research": "项目内研究",
  "project.author": "项目内创作",
  "project.curate": "项目内容治理",
  "platform.operator": "平台运营",
  "platform.reviewer": "独立审核",
};
const ROLE_LABELS: Record<string, string> = {
  viewer: "查看者", researcher: "研究者", author: "创作者", curator: "策展者",
};
const STATUS_LABELS: Record<string, string> = {
  REQUESTED: "待核验/待决定", APPROVED: "已批准", REJECTED: "已拒绝", WITHDRAWN: "已撤回",
  EXPIRED: "已到期", REVOKED: "已撤销", ACTIVE: "有效", PENDING: "待接受",
  ACCEPTED: "已接受", SUSPENDED: "已暂停",
};
const PROJECT_ACTIONS = ["project.view", "project.research", "project.author", "project.curate"];
const PLATFORM_ACTIONS = ["platform.operator", "platform.reviewer"];

const label = (map: Record<string, string>, key: string | null) => (key ? map[key] ?? key : "—");
const day = (v: string | null) => (v ? v.slice(0, 16) : "—");

export default function MyAccessPanel() {
  const [state, setState] = useState<Status>("LOADING");
  const [error, setError] = useState<string | null>(null);
  const [requests, setRequests] = useState<MyRequest[]>([]);
  const [memberships, setMemberships] = useState<MyMembership[]>([]);
  const [grants, setGrants] = useState<MyGrant[]>([]);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [projectsReadable, setProjectsReadable] = useState(true);

  const [projectId, setProjectId] = useState("");
  const [actionCode, setActionCode] = useState("project.view");
  const [purpose, setPurpose] = useState("");
  const [until, setUntil] = useState("");
  const [inviteToken, setInviteToken] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    setState("LOADING");
    try {
      const res = await fetch("/api/personal/access", { credentials: "same-origin", cache: "no-store" });
      const json = (await res.json()) as {
        ok?: boolean; reason?: string;
        requests?: MyRequest[]; memberships?: MyMembership[]; grants?: MyGrant[];
        projects?: ProjectOption[]; projectsReadable?: boolean;
      };
      if (!res.ok || !json.ok) throw new Error(json.reason ?? "read_failed");
      setRequests(json.requests ?? []);
      setMemberships(json.memberships ?? []);
      setGrants(json.grants ?? []);
      setProjects(json.projects ?? []);
      setProjectsReadable(json.projectsReadable !== false);
      setError(null);
      setState("READY");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setState("ERROR");
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const post = async (id: string, body: Record<string, unknown>) => {
    setBusy(id);
    setMsg(null);
    try {
      const res = await fetch("/api/personal/access", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({ ...body, idempotency_key: crypto.randomUUID() }),
      });
      const json = (await res.json()) as { ok?: boolean; reason?: string };
      setMsg(res.ok && json.ok
        ? {
            ok: true,
            text: body.action === "accept-invite"
              ? "已接受邀请，项目权限已记录到你的账户。"
              : "申请已提交（状态：待核验/待决定）。运营核验、Owner 决定之后才会真正开通，这里不会显示成立即生效。",
          }
        : { ok: false, text: explainReason(json.reason) });
      await load();
    } catch (e) {
      setMsg({ ok: false, text: `请求失败：${e instanceof Error ? e.message : String(e)}` });
    } finally {
      setBusy(null);
    }
  };

  const isProjectAction = PROJECT_ACTIONS.includes(actionCode);
  const pending = requests.filter((r) => r.status === "REQUESTED");
  const decided = requests.filter((r) => r.status !== "REQUESTED");

  return (
    <section className="personal__control-section" aria-labelledby="personal-access-heading">
      <h2 className="personal__panel-title" id="personal-access-heading">
        项目与平台权限
      </h2>
      <p className="personal__panel-desc">
        这里是你自己的权限入口：可以对某个项目申请查看／研究／创作／治理，也可以接受运营发出的邀请。
        <strong>申请只是申请</strong>——提交后须由运营核验、Owner 决定，批准后才会真正生效；
        拒绝或驳回会在这里显示原因。
      </p>

      {state === "LOADING" ? (
        <p className="personal__empty-note">读取中…</p>
      ) : state === "ERROR" ? (
        <p className="personal__empty-note">
          权限信息读取失败（{error}）。这通常意味着身份权限迁移尚未应用到当前环境，此处不会用空列表冒充「没有权限」。
        </p>
      ) : (
        <>
          {msg ? (
            <p className={msg.ok ? "personal__access-ok" : "personal__access-err"}>{msg.text}</p>
          ) : null}

          <h3 className="personal__access-title">我的申请（待处理 {pending.length} 条）</h3>
          {requests.length === 0 ? (
            <p className="personal__empty-note">你还没有提交过申请。</p>
          ) : (
            <ul className="personal__access-list">
              {requests.map((r) => (
                <li key={r.request_id} className="personal__access-item">
                  <div className="personal__access-head">
                    <span>{label(ACTION_LABELS, r.action_code)}</span>
                    <span className={r.status === "REQUESTED" ? "personal__access-pill is-pending" : "personal__access-pill"}>
                      {label(STATUS_LABELS, r.status)}
                    </span>
                  </div>
                  <div className="personal__access-meta">
                    项目 {r.project_title ?? "（平台级）"} · 用途 {r.purpose_code} · 提交 {day(r.created_at)}
                    {r.requested_until ? ` · 申请期限至 ${day(r.requested_until)}` : " · 未设期限"}
                    {r.verified_at ? ` · 已核验 ${day(r.verified_at)}` : ""}
                    {r.decided_at ? ` · 决定 ${day(r.decided_at)}` : ""}
                    {r.decision_reason ? ` · 理由：${r.decision_reason}` : ""}
                  </div>
                </li>
              ))}
            </ul>
          )}

          <h3 className="personal__access-title">已生效的项目权限</h3>
          {memberships.length === 0 ? (
            <p className="personal__empty-note">当前没有项目成员资格。</p>
          ) : (
            <ul className="personal__access-list">
              {memberships.map((m) => (
                <li key={m.membership_id} className="personal__access-item">
                  <div className="personal__access-head">
                    <span>{m.project_title ?? "（未命名项目）"} · {label(ROLE_LABELS, m.role_code)}</span>
                    <span className={m.status === "ACTIVE" ? "personal__access-pill is-ok" : "personal__access-pill"}>
                      {label(STATUS_LABELS, m.status)}
                    </span>
                  </div>
                  <div className="personal__access-meta">
                    授予 {day(m.granted_at)}{m.valid_until ? ` · 有效期至 ${day(m.valid_until)}` : " · 无期限"}
                  </div>
                </li>
              ))}
            </ul>
          )}

          <h3 className="personal__access-title">已生效的平台权限</h3>
          {grants.length === 0 ? (
            <p className="personal__empty-note">当前没有平台级授权。</p>
          ) : (
            <ul className="personal__access-list">
              {grants.map((g) => (
                <li key={g.grant_id} className="personal__access-item">
                  <div className="personal__access-head">
                    <span>{label(ACTION_LABELS, g.action_code)}</span>
                    <span className={g.status === "ACTIVE" ? "personal__access-pill is-ok" : "personal__access-pill"}>
                      {label(STATUS_LABELS, g.status)}
                    </span>
                  </div>
                  <div className="personal__access-meta">
                    用途 {g.purpose_code} · 签发 {day(g.issued_at)}
                    {g.valid_until ? ` · 有效期至 ${day(g.valid_until)}` : " · 无期限"}
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="personal__access-form">
            <h3 className="personal__access-title">申请权限</h3>
            {!projectsReadable ? (
              <p className="personal__access-err">项目清单读不到，暂时无法选择项目；请联系运营获取项目编号后再提交。</p>
            ) : null}
            <label className="personal__access-field">
              <span>动作</span>
              <select value={actionCode} onChange={(e) => setActionCode(e.target.value)}>
                <optgroup label="项目内">
                  {PROJECT_ACTIONS.map((a) => <option key={a} value={a}>{ACTION_LABELS[a]}</option>)}
                </optgroup>
                <optgroup label="平台级">
                  {PLATFORM_ACTIONS.map((a) => <option key={a} value={a}>{ACTION_LABELS[a]}</option>)}
                </optgroup>
              </select>
            </label>
            {isProjectAction ? (
              <label className="personal__access-field">
                <span>项目</span>
                <select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
                  <option value="">请选择项目</option>
                  {projects.map((p) => <option key={p.project_id} value={p.project_id}>{p.project_title}</option>)}
                </select>
              </label>
            ) : null}
            <label className="personal__access-field">
              <span>用途</span>
              <input
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="例如：核对松江府田赋的方志引用"
              />
            </label>
            <label className="personal__access-field">
              <span>期限（可不填）</span>
              <input type="date" value={until} onChange={(e) => setUntil(e.target.value)} />
            </label>
            <button
              className="personal__access-send"
              disabled={busy === "request" || purpose.trim().length < 2 || (isProjectAction && projectId === "")}
              onClick={() => void post("request", {
                action: "request-access",
                action_code: actionCode,
                project_id: isProjectAction ? projectId : null,
                purpose: purpose.trim(),
                requested_until: until === "" ? null : `${until}T23:59:59+08:00`,
              })}
            >
              {busy === "request" ? "提交中…" : "提交申请"}
            </button>
          </div>

          <div className="personal__access-form">
            <h3 className="personal__access-title">接受邀请</h3>
            <p className="personal__panel-desc">
              运营发出邀请时会给你一段一次性令牌（只在创建时显示一次）。粘贴到这里接受；
              库里只存它的哈希，因此令牌丢了只能请运营重新发。
            </p>
            <label className="personal__access-field">
              <span>邀请令牌</span>
              <input
                value={inviteToken}
                onChange={(e) => setInviteToken(e.target.value)}
                placeholder="粘贴邀请令牌"
                autoComplete="off"
              />
            </label>
            <button
              className="personal__access-send"
              disabled={busy === "invite" || inviteToken.trim().length < 16}
              onClick={() => void post("invite", { action: "accept-invite", invite_token: inviteToken.trim() })}
            >
              {busy === "invite" ? "提交中…" : "接受邀请"}
            </button>
          </div>

          {decided.length > 0 ? (
            <p className="personal__empty-note">
              已结束的申请 {decided.length} 条也列在上方，状态与理由照实显示，不会被隐藏。
            </p>
          ) : null}
          <p className="personal__empty-note">读取时间 {day(new Date().toISOString())}。</p>
        </>
      )}
    </section>
  );
}
