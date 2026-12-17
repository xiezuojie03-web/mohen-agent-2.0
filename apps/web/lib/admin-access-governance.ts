// apps/web/lib/admin-access-governance.ts — 用户与项目权限治理（H-14 领域服务）的读写入口
//
// 依据：MOHEN_PRODUCT_EXPERIENCE_CONTRACT §6.3 第5条、§6.4 身份分离；B3 §11.6.4 路径 P5、§11.6.5 角色表。
// 真源：identity.project_memberships / identity.governance_grants / identity.access_requests /
//      identity.invites / identity.access_events（追加式审计）。账户真源仍是 public.users，
//      项目真源仍是 studio.projects，Principal 真源仍是 identity.principals —— 本模块不复制任何一份。
//
// 纪律：
// - 读路径只 SELECT；写路径只经 security definer 函数，函数返回稳定文本码，前端不得自行推断成功。
// - 授权动作只有 Owner 能做：DB 侧要求「会话 token + 服务端注入的 mohen.owner_email + 四角色形态」三者一致，
//   OWNER_EMAIL 未配置时一律 owner_not_configured，不做兜底降级。
// - 账户角色与项目权限是两件事：授予项目权限不修改账户角色，也不改 Session。
import { createHash, randomBytes } from "node:crypto";
import { queryRows } from "@mohen/data-access";

export interface AccessMembershipRow {
  membership_id: string;
  principal_id: string;
  account_user_id: string;
  email: string;
  project_id: string;
  project_title: string;
  role_code: string;
  status: string;
  granted_at: string | null;
  valid_until: string | null;
  revoked_at: string | null;
  revocation_reason: string | null;
  row_version: number;
  expired_unhandled: boolean;
}

export interface AccessGrantRow {
  grant_id: string;
  principal_id: string;
  account_user_id: string;
  email: string;
  action_code: string;
  purpose_code: string;
  scope: unknown;
  status: string;
  issued_at: string | null;
  valid_until: string | null;
  revoked_at: string | null;
  revocation_reason: string | null;
  row_version: number;
  expired_unhandled: boolean;
}

export interface AccessRequestRow {
  request_id: string;
  subject_principal_id: string;
  subject_account_user_id: string;
  subject_email: string;
  requested_by_email: string;
  project_id: string | null;
  project_title: string | null;
  action_code: string;
  purpose_code: string;
  requested_until: string | null;
  status: string;
  verified_at: string | null;
  verified_by_email: string | null;
  decided_at: string | null;
  decided_by_email: string | null;
  decision_reason: string | null;
  decision_ref: string | null;
  row_version: number;
  created_at: string | null;
  updated_at: string | null;
}

export interface AccessInviteRow {
  invite_id: string;
  email: string;
  project_id: string | null;
  project_title: string | null;
  action_code: string;
  status: string;
  invited_by_email: string;
  expires_at: string | null;
  accepted_at: string | null;
  accepted_email: string | null;
  token_hint: string;
  row_version: number;
}

export interface AccessEventRow {
  event_id: string;
  event_type: string;
  actor_email: string | null;
  actor_role: string | null;
  subject_email: string | null;
  reason: string | null;
  occurred_at: string | null;
  request_ref: string | null;
  grant_ref: string | null;
  membership_ref: string | null;
  invite_ref: string | null;
}

export interface AccessGovernanceSnapshot {
  memberships: AccessMembershipRow[];
  grants: AccessGrantRow[];
  requests: AccessRequestRow[];
  invites: AccessInviteRow[];
  events: AccessEventRow[];
  counts: {
    activeMemberships: number;
    activeGrants: number;
    openRequests: number;
    awaitingVerification: number;
    pendingInvites: number;
    expiredUnhandled: number;
  };
  /** OWNER_EMAIL 是否已配置；未配置时授权动作一律不可用，界面须如实说明。 */
  ownerConfigured: boolean;
  readAt: string;
}

export const ACCESS_ACTION_LABELS: Record<string, string> = {
  "project.view": "查看项目",
  "project.research": "项目内研究",
  "project.author": "项目内创作",
  "project.curate": "项目内容治理",
  "platform.operator": "平台运营",
  "platform.reviewer": "独立审核",
};

export const ACCESS_ROLE_LABELS: Record<string, string> = {
  viewer: "查看者",
  researcher: "研究者",
  author: "创作者",
  curator: "策展者",
};

export const ACCESS_STATUS_LABELS: Record<string, string> = {
  REQUESTED: "待核验/待决定",
  APPROVED: "已授权",
  REJECTED: "已拒绝",
  WITHDRAWN: "已撤回",
  EXPIRED: "已到期",
  REVOKED: "已撤销",
  ACTIVE: "有效",
  PENDING: "待接受",
  ACCEPTED: "已接受",
  SUSPENDED: "已暂停",
};

/** OWNER_EMAIL 归一：未配置返回空串，调用方必须把它当成「没有 Owner」。 */
export function ownerEmailConfigured(): string {
  return (process.env.OWNER_EMAIL || "").trim().toLowerCase();
}

/**
 * 读一次权限治理快照。四张表并行读，避免串行往返；
 * 到期未处置单独计数——「已过日期但还没失效」必须被看见，而不是当作有效继续用。
 */
export async function getAccessGovernance(token: string): Promise<AccessGovernanceSnapshot> {
  // 五张表都开了 RLS（只有运营/审核可读），所以每条读都必须在同一事务里先落会话令牌，
  // 再 cross join 上去——与 /api/watch/sessions 的读法一致；不设令牌时读到 0 行，不静默降级。
  const ctx = `with context as materialized (select set_config('mohen.session_token', :'token', true) as t)`;
  const [memberships, grants, requests, invites, events] = await Promise.all([
    queryRows(
      `${ctx}
       select m.membership_id::text as membership_id, m.principal_id::text as principal_id,
              m.account_user_id::text as account_user_id, u.email,
              m.project_id::text as project_id, coalesce(p.project_title,'（无标题项目）') as project_title,
              m.role_code, m.status, m.granted_at::text as granted_at, m.valid_until::text as valid_until,
              m.revoked_at::text as revoked_at, m.revocation_reason, m.row_version::int as row_version,
              (m.status = 'ACTIVE' and m.valid_until is not null and m.valid_until <= now()) as expired_unhandled
         from identity.project_memberships m
         cross join context
         join public.users u on u.user_id = m.account_user_id
         left join studio.projects p on p.project_id = m.project_id
        order by m.granted_at desc limit 200`,
      { token }
    ) as unknown as Promise<AccessMembershipRow[]>,
    queryRows(
      `${ctx}
       select g.grant_id::text as grant_id, g.principal_id::text as principal_id,
              g.account_user_id::text as account_user_id, u.email,
              g.action_code, g.purpose_code, g.scope, g.status,
              g.issued_at::text as issued_at, g.valid_until::text as valid_until,
              g.revoked_at::text as revoked_at, g.revocation_reason, g.row_version::int as row_version,
              (g.status = 'ACTIVE' and g.valid_until is not null and g.valid_until <= now()) as expired_unhandled
         from identity.governance_grants g
         cross join context
         join public.users u on u.user_id = g.account_user_id
        order by g.issued_at desc limit 200`,
      { token }
    ) as unknown as Promise<AccessGrantRow[]>,
    queryRows(
      `${ctx}
       select r.request_id::text as request_id, r.subject_principal_id::text as subject_principal_id,
              r.subject_account_user_id::text as subject_account_user_id, su.email as subject_email,
              coalesce(ru.email,'') as requested_by_email,
              r.project_id::text as project_id, p.project_title,
              r.action_code, r.purpose_code, r.requested_until::text as requested_until, r.status,
              r.verified_at::text as verified_at, vu.email as verified_by_email,
              r.decided_at::text as decided_at, du.email as decided_by_email,
              r.decision_reason, r.decision_ref::text as decision_ref, r.row_version::int as row_version,
              r.created_at::text as created_at, r.updated_at::text as updated_at
         from identity.access_requests r
         cross join context
         join public.users su on su.user_id = r.subject_account_user_id
         left join identity.principals rpm on rpm.principal_id = r.requested_by_principal_id
         left join identity.principal_accounts rpa on rpa.principal_id = rpm.principal_id and rpa.link_status = 'VERIFIED'
         left join public.users ru on ru.user_id = rpa.account_user_id
         left join public.users vu on vu.user_id = r.verified_by_user_id
         left join public.users du on du.user_id = r.decided_by_user_id
         left join studio.projects p on p.project_id = r.project_id
        order by r.created_at desc limit 200`,
      { token }
    ) as unknown as Promise<AccessRequestRow[]>,
    queryRows(
      `${ctx}
       select i.invite_id::text as invite_id, i.email, i.project_id::text as project_id,
              p.project_title, i.action_code, i.status,
              iu.email as invited_by_email, i.expires_at::text as expires_at,
              i.accepted_at::text as accepted_at, au.email as accepted_email,
              left(i.token_hash, 8) || '…' as token_hint, i.row_version::int as row_version
         from identity.invites i
         cross join context
         join public.users iu on iu.user_id = i.invited_by_user_id
         left join public.users au on au.user_id = i.accepted_user_id
         left join studio.projects p on p.project_id = i.project_id
        order by i.created_at desc limit 200`,
      { token }
    ) as unknown as Promise<AccessInviteRow[]>,
    queryRows(
      `${ctx}
       select e.event_id::text as event_id, e.event_type,
              au.email as actor_email, e.actor_role, su.email as subject_email, e.reason,
              e.occurred_at::text as occurred_at, e.request_ref::text as request_ref,
              e.grant_ref::text as grant_ref, e.membership_ref::text as membership_ref,
              e.invite_ref::text as invite_ref
         from identity.access_events e
         cross join context
         left join public.users au on au.user_id = e.actor_user_id
         left join identity.principals sp on sp.principal_id = e.subject_principal_id
         left join identity.principal_accounts spa on spa.principal_id = sp.principal_id and spa.link_status = 'VERIFIED'
         left join public.users su on su.user_id = spa.account_user_id
        order by e.occurred_at desc limit 60`,
      { token }
    ) as unknown as Promise<AccessEventRow[]>,
  ]);

  const bool = (v: unknown) => v === true || v === "t" || v === "true";
  // psql 适配器把 SQL NULL 渲染成空串（node-pg 给 null）。空串在这里从来不是有效值，
  // 若不归一，「未核验」会被算成已核验（verified_at==null 判定失败），KPI 直接错成 0。
  const blankToNull = <T extends object>(row: T): T =>
    Object.fromEntries(Object.entries(row).map(([k, v]) => [k, v === "" ? null : v])) as T;
  const reqRows = requests.map(blankToNull);
  const counts = {
    activeMemberships: memberships.filter((r) => r.status === "ACTIVE").length,
    activeGrants: grants.filter((r) => r.status === "ACTIVE").length,
    openRequests: reqRows.filter((r) => r.status === "REQUESTED").length,
    awaitingVerification: reqRows.filter((r) => r.status === "REQUESTED" && r.verified_at == null).length,
    pendingInvites: invites.filter((r) => r.status === "PENDING").length,
    expiredUnhandled:
      memberships.filter((r) => bool(r.expired_unhandled)).length + grants.filter((r) => bool(r.expired_unhandled)).length,
  };

  return {
    memberships: memberships.map((r) => ({ ...r, expired_unhandled: bool(r.expired_unhandled) })),
    grants: grants.map((r) => ({ ...r, expired_unhandled: bool(r.expired_unhandled) })),
    requests: reqRows,
    invites: invites.map(blankToNull),
    events: events.map(blankToNull),
    counts,
    ownerConfigured: ownerEmailConfigured() !== "",
    readAt: new Date().toISOString(),
  };
}

/** 写动作统一返回：成功码只有 'ok'，其余都是可解释的失败原因。 */
export interface AccessActionResult {
  ok: boolean;
  reason: string;
}

function toResult(reason: string | null | undefined): AccessActionResult {
  const code = (reason ?? "").trim() || "unavailable";
  return { ok: code === "ok", reason: code };
}

/** set_config 放进 materialized CTE，保证同一事务内生效（与既有 /api/admin/users/:id/status 同法）。 */
function contextCte(withOwner: boolean): string {
  return withOwner
    ? `with context as materialized (
         select set_config('mohen.session_token', :'token', true) as t,
                set_config('mohen.owner_email', :'ownerEmail', true) as o)`
    : `with context as materialized (select set_config('mohen.session_token', :'token', true) as t)`;
}

export async function verifyAccessRequest(input: {
  token: string; actor: string; requestId: string; note: string; idempotencyKey: string;
}): Promise<AccessActionResult> {
  const rows = await queryRows(
    `${contextCte(false)}
     select identity.verify_access_request(:'actor'::uuid, :'request'::uuid, :'note', :'key') as reason
       from context`,
    { token: input.token, actor: input.actor, request: input.requestId, note: input.note, key: input.idempotencyKey }
  );
  return toResult(String((rows[0] as { reason?: string })?.reason ?? ""));
}

export async function decideAccessRequest(input: {
  token: string; actor: string; requestId: string; decision: "approve" | "reject";
  reason: string; expectedVersion: number; idempotencyKey: string;
}): Promise<AccessActionResult> {
  const rows = await queryRows(
    `${contextCte(true)}
     select identity.decide_access_request(:'actor'::uuid, :'request'::uuid, :'decision',
            :'reason', :'version'::bigint, :'key') as reason
       from context`,
    {
      token: input.token, ownerEmail: ownerEmailConfigured(), actor: input.actor, request: input.requestId,
      decision: input.decision, reason: input.reason, version: String(input.expectedVersion), key: input.idempotencyKey,
    }
  );
  return toResult(String((rows[0] as { reason?: string })?.reason ?? ""));
}

export async function revokeGovernanceGrant(input: {
  token: string; actor: string; grantId: string; reason: string; expectedVersion: number; idempotencyKey: string;
}): Promise<AccessActionResult> {
  const rows = await queryRows(
    `${contextCte(false)}
     select identity.revoke_governance_grant(:'actor'::uuid, :'grant'::uuid, :'reason',
            :'version'::bigint, :'key') as reason
       from context`,
    {
      token: input.token, actor: input.actor, grant: input.grantId, reason: input.reason,
      version: String(input.expectedVersion), key: input.idempotencyKey,
    }
  );
  return toResult(String((rows[0] as { reason?: string })?.reason ?? ""));
}

export async function revokeProjectMembership(input: {
  token: string; actor: string; membershipId: string; reason: string; expectedVersion: number; idempotencyKey: string;
}): Promise<AccessActionResult> {
  const rows = await queryRows(
    `${contextCte(false)}
     select identity.revoke_project_membership(:'actor'::uuid, :'membership'::uuid, :'reason',
            :'version'::bigint, :'key') as reason
       from context`,
    {
      token: input.token, actor: input.actor, membership: input.membershipId, reason: input.reason,
      version: String(input.expectedVersion), key: input.idempotencyKey,
    }
  );
  return toResult(String((rows[0] as { reason?: string })?.reason ?? ""));
}

/** 到期失效：只处置已过 valid_until 的 ACTIVE 行；返回处置件数。 */
export async function expireAccessGrants(input: {
  token: string; actor: string; idempotencyKey: string;
}): Promise<{ ok: boolean; reason: string; expired: number }> {
  const rows = await queryRows(
    `${contextCte(false)}
     select identity.expire_governance_access(:'actor'::uuid, :'key') as expired
       from context`,
    { token: input.token, actor: input.actor, key: input.idempotencyKey }
  );
  const raw = (rows[0] as { expired?: unknown })?.expired;
  const expired = Number(raw);
  if (!Number.isFinite(expired)) return { ok: false, reason: "unavailable", expired: 0 };
  // 函数在无运营身份时返回 0；这与「没有到期行」不可区分，故不再推断成功与否，只报真实数字。
  return { ok: true, reason: "ok", expired };
}

export async function createAccessInvite(input: {
  token: string; actor: string; email: string; projectId: string; actionCode: string;
  expiresAt: string; idempotencyKey: string;
}): Promise<AccessActionResult & { token?: string }> {
  // 邀请令牌只在本接口一次性返回，库里只存哈希；界面不得回显完整令牌。
  const tokenValue = newToken();
  const rows = await queryRows(
    `${contextCte(false)}
     select identity.create_access_invite(:'actor'::uuid, :'email', :'project'::uuid, :'action',
            :'tokenHash', :'expires'::timestamptz, :'key') as reason
       from context`,
    {
      token: input.token, actor: input.actor, email: input.email, project: input.projectId,
      action: input.actionCode, tokenHash: tokenValue.hash, expires: input.expiresAt, key: input.idempotencyKey,
    }
  );
  const result = toResult(String((rows[0] as { reason?: string })?.reason ?? ""));
  return result.ok ? { ...result, token: tokenValue.plain } : result;
}

export async function revokeAccessInvite(input: {
  token: string; actor: string; inviteId: string; reason: string; idempotencyKey: string;
}): Promise<AccessActionResult> {
  const rows = await queryRows(
    `${contextCte(false)}
     select identity.revoke_access_invite(:'actor'::uuid, :'invite'::uuid, :'reason', :'key') as reason
       from context`,
    { token: input.token, actor: input.actor, invite: input.inviteId, reason: input.reason, key: input.idempotencyKey }
  );
  return toResult(String((rows[0] as { reason?: string })?.reason ?? ""));
}

export async function acceptAccessInvite(input: {
  token: string; plainToken: string; idempotencyKey: string;
}): Promise<AccessActionResult> {
  const rows = await queryRows(
    `${contextCte(false)}
     select identity.accept_access_invite(:'hash', :'key') as reason from context`,
    { token: input.token, hash: hashToken(input.plainToken), key: input.idempotencyKey }
  );
  return toResult(String((rows[0] as { reason?: string })?.reason ?? ""));
}

export async function createMyAccessRequest(input: {
  token: string; projectId: string | null; actionCode: string; purpose: string;
  until: string | null; idempotencyKey: string;
}): Promise<AccessActionResult> {
  const rows = await queryRows(
    `${contextCte(false)}
     select identity.create_my_access_request(:'project'::uuid, :'action', :'purpose', '{}'::jsonb,
            :'until'::timestamptz, :'key') as reason
       from context`,
    {
      token: input.token, project: input.projectId, action: input.actionCode, purpose: input.purpose,
      until: input.until, key: input.idempotencyKey,
    }
  );
  return toResult(String((rows[0] as { reason?: string })?.reason ?? ""));
}

// 令牌：库里只存 SHA-256 哈希；明文只在签发响应里出现一次。
export function hashToken(plain: string): string {
  return createHash("sha256").update(plain).digest("hex");
}

function newToken(): { plain: string; hash: string } {
  const plain = randomBytes(24).toString("base64url");
  return { plain, hash: hashToken(plain) };
}
