// apps/web/lib/personal-access.ts — 用户侧「项目与平台权限」只读快照 + 申请提交
//
// 依据：MOHEN_PRODUCT_EXPERIENCE_CONTRACT §6.3 第 5 条（用户/项目权限请求 → 核验 → Owner 决定 → 落地）
// 与 §7 个人空间账户级工作面。
// 真源：identity.access_requests / project_memberships / governance_grants（RLS 只放本人的行）、
//      studio.projects（项目真源，只取标题不复制正文）。
// 纪律：
// - 身份只来自可信 Session 签发的数据库令牌；客户端不得提交自己的主体/账户编号。
// - 写只经 security definer 函数 identity.create_my_access_request / identity.accept_access_invite，
//   成功与否只认函数返回的稳定文本码。
// - 申请不等于授权：提交后状态是 REQUESTED，须运营核验、Owner 决定后才落地。
import { queryRows } from "@mohen/data-access";
import { acceptAccessInvite, hashToken } from "./admin-access-governance";

const CTX = `with context as materialized (select set_config('mohen.session_token', :'token', true) as t)`;

export interface MyAccessRequest {
  request_id: string;
  project_id: string | null;
  project_title: string | null;
  action_code: string;
  purpose_code: string;
  status: string;
  requested_until: string | null;
  verified_at: string | null;
  decided_at: string | null;
  decision_reason: string | null;
  created_at: string | null;
  row_version: number;
}

export interface MyMembership {
  membership_id: string;
  project_id: string;
  project_title: string | null;
  role_code: string;
  status: string;
  granted_at: string | null;
  valid_until: string | null;
}

export interface MyGrant {
  grant_id: string;
  action_code: string;
  purpose_code: string;
  status: string;
  issued_at: string | null;
  valid_until: string | null;
}

export interface MyProjectOption {
  project_id: string;
  project_title: string;
}

export interface MyAccessSnapshot {
  requests: MyAccessRequest[];
  memberships: MyMembership[];
  grants: MyGrant[];
  projects: MyProjectOption[];
  /** 读不到项目清单时如实说明，不用空数组冒充「没有项目」。 */
  projectsReadable: boolean;
  readAt: string;
}

/** psql 适配器把 SQL NULL 渲染成空串；空串在这里从不表示有效值。 */
function blankToNull<T extends object>(row: T): T {
  return Object.fromEntries(Object.entries(row).map(([k, v]) => [k, v === "" ? null : v])) as T;
}

export async function getMyAccess(token: string): Promise<MyAccessSnapshot> {
  const [requests, memberships, grants] = await Promise.all([
    queryRows(
      `${CTX}
       select r.request_id::text as request_id, r.project_id::text as project_id,
              p.project_title, r.action_code, r.purpose_code, r.status,
              r.requested_until::text as requested_until, r.verified_at::text as verified_at,
              r.decided_at::text as decided_at, r.decision_reason, r.created_at::text as created_at,
              r.row_version::int as row_version
         from identity.access_requests r
         cross join context
         left join studio.projects p on p.project_id = r.project_id
        order by r.created_at desc
        limit 50`,
      { token }
    ) as unknown as Promise<MyAccessRequest[]>,
    queryRows(
      `${CTX}
       select m.membership_id::text as membership_id, m.project_id::text as project_id,
              p.project_title, m.role_code, m.status,
              m.granted_at::text as granted_at, m.valid_until::text as valid_until
         from identity.project_memberships m
         cross join context
         left join studio.projects p on p.project_id = m.project_id
        order by m.granted_at desc
        limit 50`,
      { token }
    ) as unknown as Promise<MyMembership[]>,
    queryRows(
      `${CTX}
       select g.grant_id::text as grant_id, g.action_code, g.purpose_code, g.status,
              g.issued_at::text as issued_at, g.valid_until::text as valid_until
         from identity.governance_grants g
         cross join context
        order by g.issued_at desc
        limit 50`,
      { token }
    ) as unknown as Promise<MyGrant[]>,
  ]);

  // 项目清单用于申请时选择；读不到就如实标记，不当作「没有项目」。
  let projects: MyProjectOption[] = [];
  let projectsReadable = true;
  try {
    const rows = await queryRows(
      `select project_id::text as project_id,
              coalesce(nullif(project_title, ''), '（无标题项目）') as project_title
         from studio.projects
        order by created_at desc
        limit 100`
    );
    projects = rows as unknown as MyProjectOption[];
  } catch {
    projectsReadable = false;
  }

  return {
    requests: requests.map(blankToNull),
    memberships: memberships.map(blankToNull),
    grants: grants.map(blankToNull),
    projects,
    projectsReadable,
    readAt: new Date().toISOString(),
  };
}

export interface MyAccessResult {
  ok: boolean;
  reason: string;
}

function toResult(code: string | null | undefined): MyAccessResult {
  const reason = (code ?? "").trim() || "unavailable";
  return { ok: reason === "ok", reason };
}

/** 提交一条权限申请（不授予任何权限；只进 REQUESTED，等运营核验与 Owner 决定）。 */
export async function requestMyAccess(input: {
  token: string;
  projectId: string | null;
  actionCode: string;
  purposeCode: string;
  until: string | null;
  idempotencyKey: string;
}): Promise<MyAccessResult> {
  const rows = await queryRows(
    `${CTX}
     select identity.create_my_access_request(
              :'project'::uuid, :'action', :'purpose', '{}'::jsonb, :'until'::timestamptz, :'key'
            ) as reason
       from context`,
    {
      token: input.token,
      project: input.projectId,
      action: input.actionCode,
      purpose: input.purposeCode,
      until: input.until,
      key: input.idempotencyKey,
    }
  );
  return toResult(String((rows[0] as { reason?: string })?.reason ?? ""));
}

/** 接受邀请：库里只存哈希，明文令牌只在提交这一刻出现。 */
export async function acceptMyInvite(input: {
  token: string;
  plainToken: string;
  idempotencyKey: string;
}): Promise<MyAccessResult> {
  const result = await acceptAccessInvite(input);
  return { ok: result.ok, reason: result.reason };
}

export { hashToken };
