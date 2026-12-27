// apps/web/lib/admin-user-detail.ts — 管理平台用户聚合详情投影（只读，A18 ADM-019）
//
// 准入：ADMIT_B_LINE_READ_ONLY_USER_DETAIL_PROJECTION_REUSE_IDENTITY_ACCESS_SOURCES;
//       NO_NEW_SCHEMA_OR_WRITES; E2E_NOT_VERIFIED。
// 真源：public.users（账户）、control.web_session_revocations（会话撤销记录）、
//      identity.principals / identity.principal_accounts / identity.project_memberships /
//      identity.governance_grants / identity.access_requests / identity.invites /
//      identity.access_events（H-14 领域，不复制任何一份）。
// 纪律：
// - 只 SELECT；本模块不提供任何写函数，撤销入口只指向既有授权动作路由。
// - Principal 映射只认真实映射行：缺少经验证映射就显示「未关联」，绝不按 email 猜测。
// - ProductLevel 无权威当前值，如实显示 NOT_CONNECTED，不拿账户角色冒充等级。
// - 读不到的段标 UNREADABLE 并说明原因，不显示成「0 条」。
import { queryRows } from "@mohen/data-access";

export interface AdminUserAccount {
  user_id: string;
  email: string;
  username: string;
  roles: string[];
  status: string;
  created_at: string | null;
  session_not_before: number;
}

export interface AdminUserPrincipalLink {
  principal_id: string;
  principal_status: string;
  link_status: string;
  is_primary: boolean;
  verified_at: string | null;
  linked_at: string | null;
  unlinked_at: string | null;
}

export interface AdminUserMembership {
  membership_id: string;
  principal_id: string;
  project_id: string;
  project_title: string | null;
  role_code: string;
  status: string;
  granted_at: string | null;
  valid_until: string | null;
  revoked_at: string | null;
  revocation_reason: string | null;
  row_version: number;
}

export interface AdminUserGrant {
  grant_id: string;
  principal_id: string;
  action_code: string;
  purpose_code: string;
  status: string;
  issued_at: string | null;
  valid_until: string | null;
  revoked_at: string | null;
  revocation_reason: string | null;
  row_version: number;
}

export interface AdminUserRequest {
  request_id: string;
  project_id: string | null;
  action_code: string;
  purpose_code: string;
  status: string;
  requested_until: string | null;
  decided_at: string | null;
  decision_reason: string | null;
  created_at: string | null;
  row_version: number;
}

export interface AdminUserInvite {
  invite_id: string;
  email: string;
  project_id: string | null;
  action_code: string;
  status: string;
  expires_at: string | null;
  accepted_at: string | null;
  matched_by: "accepted_user_id" | "invite_email";
  row_version: number;
}

export interface AdminUserEvent {
  event_id: string;
  event_type: string;
  actor_user_id: string | null;
  actor_role: string | null;
  subject_principal_id: string | null;
  reason: string | null;
  occurred_at: string | null;
  request_ref: string | null;
  grant_ref: string | null;
  membership_ref: string | null;
  invite_ref: string | null;
}

export type AdminUserSectionState = "LIVE" | "READ_FAILED";

export interface AdminUserSection<T> {
  state: AdminUserSectionState;
  rows: T[];
  note: string | null;
}

export interface AdminUserDetail {
  user: AdminUserAccount;
  identity: {
    /** 只看真实映射行：VERIFIED_LINK 有经验证且未解绑的映射；其余如实标未关联/未验证。 */
    state: "VERIFIED_LINK" | "UNVERIFIED_LINK_ONLY" | "NOT_LINKED" | "UNREADABLE";
    principals: AdminUserPrincipalLink[];
    note: string;
  };
  session: {
    state: "LIVE" | "UNREADABLE";
    session_not_before: number | null;
    revocation_count: number | null;
    latest_revocation_expires_at: string | null;
    latest_revoked_at: string | null;
    note: string;
  };
  memberships: AdminUserSection<AdminUserMembership>;
  grants: AdminUserSection<AdminUserGrant>;
  requests: AdminUserSection<AdminUserRequest>;
  invites: AdminUserSection<AdminUserInvite>;
  events: AdminUserSection<AdminUserEvent>;
  productLevel: { state: "NOT_CONNECTED"; note: string };
  /** 撤销入口只指向既有授权动作路由；本模块不新增写服务。 */
  actionRoutes: Array<{ kind: string; label: string; route: string; action: string; note: string }>;
  note: string;
  readAt: string;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const isTrue = (v: unknown): boolean => v === true || v === "t" || v === "true";

/** psql 适配器把 SQL NULL 渲染成空串（node-pg 给 null）：空串在这里从来不是有效值。 */
function blankToNull<T extends object>(row: T): T {
  return Object.fromEntries(Object.entries(row).map(([k, v]) => [k, v === "" ? null : v])) as T;
}

function errorText(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

const CTX = `with context as materialized (select set_config('mohen.session_token', :'token', true) as t)`;

/**
 * 一次只读拉取某账号的聚合详情。账号本身不存在时返回 null（调用方给 404）。
 * token 必须是服务端按会话签发的库内令牌：identity 各表开了 RLS，令牌缺省时这些段读不到。
 */
export async function getUserDetail(token: string, userId: string): Promise<AdminUserDetail | null> {
  if (!UUID_RE.test(userId)) return null;
  const accountRows = (await queryRows(
    `select user_id::text as user_id, email, coalesce(username,'') as username,
            array_to_string(roles, ',') as roles, status, created_at::text as created_at,
            coalesce(session_not_before, 0)::bigint as session_not_before
       from public.users where user_id = :'uid'::uuid`,
    { uid: userId }
  )) as unknown as Array<Omit<AdminUserAccount, "roles"> & { roles: string }>;
  const accountRaw = accountRows[0];
  if (!accountRaw) return null;
  const user: AdminUserAccount = {
    user_id: accountRaw.user_id,
    email: accountRaw.email,
    username: accountRaw.username ?? "",
    roles: String(accountRaw.roles || "").split(",").filter(Boolean),
    status: accountRaw.status,
    created_at: accountRaw.created_at ?? null,
    session_not_before: Number(accountRaw.session_not_before ?? 0),
  };

  const params = { token, uid: userId };
  const section = async <T>(sql: string, label: string): Promise<AdminUserSection<T>> => {
    try {
      const rows = (await queryRows(sql, params)) as unknown as T[];
      return { state: "LIVE", rows: rows.map((r) => blankToNull(r as unknown as object) as T), note: null };
    } catch (e) {
      return { state: "READ_FAILED", rows: [], note: `${label}不可读：${errorText(e)}` };
    }
  };

  const identitiesPromise = queryRows(
    `${CTX}
     select p.principal_id::text as principal_id, p.principal_status, pa.link_status,
            pa.is_primary, pa.verified_at::text as verified_at, pa.linked_at::text as linked_at,
            pa.unlinked_at::text as unlinked_at
       from identity.principal_accounts pa
       cross join context
       join identity.principals p on p.principal_id = pa.principal_id
      where pa.account_user_id = :'uid'::uuid
      order by pa.is_primary desc, pa.linked_at desc`,
    params
  ) as unknown as Promise<AdminUserPrincipalLink[]>;

  const sessionPromise = queryRows(
    `${CTX}
     select count(*)::int as revocation_count,
            max(r.expires_at)::text as latest_expires_at,
            max(r.revoked_at)::text as latest_revoked_at
       from control.web_session_revocations r
       cross join context
      where r.user_id = :'uid'::uuid`,
    params
  ) as unknown as Promise<Array<{ revocation_count: number; latest_expires_at: string | null; latest_revoked_at: string | null }>>;

  const [identities, sessionRow, memberships, grants, requests, invites, events] = await Promise.all([
    identitiesPromise.then(
      (rows) => ({ ok: true as const, rows: rows.map(blankToNull) }),
      (e: unknown) => ({ ok: false as const, error: errorText(e) })
    ),
    sessionPromise.then(
      (rows) => ({ ok: true as const, row: rows[0] ?? null }),
      (e: unknown) => ({ ok: false as const, error: errorText(e) })
    ),
    section<AdminUserMembership>(
      `${CTX}
       select m.membership_id::text as membership_id, m.principal_id::text as principal_id,
              m.project_id::text as project_id, p.project_title, m.role_code, m.status,
              m.granted_at::text as granted_at, m.valid_until::text as valid_until,
              m.revoked_at::text as revoked_at, m.revocation_reason, m.row_version::int as row_version
         from identity.project_memberships m
         cross join context
         left join studio.projects p on p.project_id = m.project_id
        where m.account_user_id = :'uid'::uuid
        order by m.granted_at desc limit 100`,
      "项目成员关系"
    ),
    section<AdminUserGrant>(
      `${CTX}
       select g.grant_id::text as grant_id, g.principal_id::text as principal_id,
              g.action_code, g.purpose_code, g.status,
              g.issued_at::text as issued_at, g.valid_until::text as valid_until,
              g.revoked_at::text as revoked_at, g.revocation_reason, g.row_version::int as row_version
         from identity.governance_grants g
         cross join context
        where g.account_user_id = :'uid'::uuid
        order by g.issued_at desc limit 100`,
      "治理授权"
    ),
    section<AdminUserRequest>(
      `${CTX}
       select r.request_id::text as request_id, r.project_id::text as project_id, r.action_code,
              r.purpose_code, r.status, r.requested_until::text as requested_until,
              r.decided_at::text as decided_at, r.decision_reason,
              r.created_at::text as created_at, r.row_version::int as row_version
         from identity.access_requests r
         cross join context
        where r.subject_account_user_id = :'uid'::uuid
        order by r.created_at desc limit 100`,
      "权限申请"
    ),
    section<AdminUserInvite>(
      `${CTX}
       select i.invite_id::text as invite_id, i.email, i.project_id::text as project_id, i.action_code,
              i.status, i.expires_at::text as expires_at, i.accepted_at::text as accepted_at,
              case when i.accepted_user_id = :'uid'::uuid then 'accepted_user_id' else 'invite_email' end as matched_by,
              i.row_version::int as row_version
         from identity.invites i
         cross join context
        where i.accepted_user_id = :'uid'::uuid
           or lower(i.email) = (select lower(u.email) from public.users u where u.user_id = :'uid'::uuid)
        order by i.created_at desc limit 100`,
      "邀请"
    ),
    section<AdminUserEvent>(
      `${CTX}
       select e.event_id::text as event_id, e.event_type, e.actor_user_id::text as actor_user_id,
              e.actor_role, e.subject_principal_id::text as subject_principal_id, e.reason,
              e.occurred_at::text as occurred_at, e.request_ref::text as request_ref,
              e.grant_ref::text as grant_ref, e.membership_ref::text as membership_ref,
              e.invite_ref::text as invite_ref
         from identity.access_events e
         cross join context
        where e.actor_user_id = :'uid'::uuid
           or e.subject_principal_id in (
             select pa.principal_id from identity.principal_accounts pa
              where pa.account_user_id = :'uid'::uuid
                and pa.link_status = 'VERIFIED' and pa.unlinked_at is null)
        order by e.occurred_at desc limit 50`,
      "权限审计事件"
    ),
  ]);

  let identity: AdminUserDetail["identity"];
  if (!identities.ok) {
    identity = {
      state: "UNREADABLE",
      principals: [],
      note: `Principal 映射不可读：${identities.error}。未按邮箱推断。`,
    };
  } else {
    const principals = identities.rows.map((p) => ({ ...p, is_primary: isTrue(p.is_primary) }));
    const verified = principals.some((p) => p.link_status === "VERIFIED" && p.unlinked_at == null);
    const state: AdminUserDetail["identity"]["state"] =
      principals.length === 0 ? "NOT_LINKED" : verified ? "VERIFIED_LINK" : "UNVERIFIED_LINK_ONLY";
    identity = {
      state,
      principals,
      note:
        state === "VERIFIED_LINK"
          ? "Principal 映射来自 identity.principal_accounts 实测行（已验证且未解绑），不按邮箱推断。"
          : state === "UNVERIFIED_LINK_ONLY"
            ? "该账号存在映射行但无经验证且未解绑的映射：如实显示未关联，未按邮箱推断。"
            : "该账号尚未建立 Principal 映射（未关联）：不按邮箱推断对应主体。",
    };
  }

  let session: AdminUserDetail["session"];
  if (!sessionRow.ok) {
    session = {
      state: "UNREADABLE",
      session_not_before: null,
      revocation_count: null,
      latest_revocation_expires_at: null,
      latest_revoked_at: null,
      note: `会话撤销记录不可读：${sessionRow.error}`,
    };
  } else {
    const r = sessionRow.row;
    const count = Number(r?.revocation_count ?? 0);
    session = {
      state: "LIVE",
      session_not_before: user.session_not_before,
      revocation_count: count,
      latest_revocation_expires_at: r?.latest_expires_at ?? null,
      latest_revoked_at: r?.latest_revoked_at ?? null,
      note:
        "只读会话下限（users.session_not_before）与撤销记录（control.web_session_revocations）；" +
        "没有在线会话上报通道，本项不判定浏览器当前是否在线。",
    };
  }

  return {
    user,
    identity,
    session,
    memberships,
    grants,
    requests,
    invites,
    events,
    productLevel: {
      state: "NOT_CONNECTED",
      note: "没有权威的 ProductLevel 当前值来源：如实显示未接入，不用账户角色或权限范围冒充等级，也不实现等级申请流程。",
    },
    actionRoutes: [
      {
        kind: "grant",
        label: "撤销治理授权",
        route: "/api/admin/access-governance",
        action: "revoke-grant",
        note: "仅指向既有授权动作路由；本页不新增写服务，须提供 grant_id、理由与 expected_version。",
      },
      {
        kind: "membership",
        label: "撤销项目成员资格",
        route: "/api/admin/access-governance",
        action: "revoke-membership",
        note: "仅指向既有授权动作路由；须提供 membership_id、理由与 expected_version。",
      },
      {
        kind: "invite",
        label: "撤销邀请",
        route: "/api/admin/access-governance",
        action: "revoke-invite",
        note: "仅指向既有授权动作路由；须提供 invite_id 与理由。",
      },
      {
        kind: "account",
        label: "启用/停用账户",
        route: "/api/admin/users/:id/status",
        action: "status",
        note: "仅指向既有的账户启停路由；账户启停不等于项目权限变更。",
      },
    ],
    note:
      "用户聚合详情是只读投影：复用 public.users 与 identity 七张真源表，不新建 schema、不写任何行；" +
      "读不到的段如实标 UNREADABLE，未关联的映射不猜测。",
    readAt: new Date().toISOString(),
  };
}
