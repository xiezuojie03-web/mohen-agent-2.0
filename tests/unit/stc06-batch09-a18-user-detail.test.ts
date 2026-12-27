import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const db = vi.hoisted(() => ({ queryRows: vi.fn(), queryValue: vi.fn() }));
const auth = vi.hoisted(() => ({ getSessionUser: vi.fn(), signDatabaseSessionToken: vi.fn() }));

vi.mock("@mohen/data-access", () => db);
vi.mock("../../apps/web/lib/auth", () => ({
  OPERATOR_COOKIE: "mohen_op",
  getSessionUser: auth.getSessionUser,
  signDatabaseSessionToken: auth.signDatabaseSessionToken,
}));

import { getUserDetail } from "../../apps/web/lib/admin-user-detail";
import { GET as detailGet } from "../../apps/web/app/api/admin/users/[id]/detail/route";

const UID = "2029d87a-8222-468e-94a2-dced6d5ed81d";
const PRINCIPAL = "77777777-7777-4777-8777-777777777777";

function accountRow(overrides: Record<string, unknown> = {}) {
  return [{
    user_id: UID, email: "qa@mohen.test", username: "qa", roles: "operator,reviewer",
    status: "active", created_at: "2026-12-01 00:00:00+00", session_not_before: "2",
    ...overrides,
  }];
}

function mockQueries(opts: {
  identities?: unknown[]; session?: unknown[]; memberships?: unknown[]; grants?: unknown[];
  requests?: unknown[]; invites?: unknown[]; events?: unknown[];
} = {}) {
  db.queryRows
    .mockResolvedValueOnce(accountRow())
    .mockResolvedValueOnce(opts.identities ?? [])
    .mockResolvedValueOnce(opts.session ?? [{ revocation_count: 0, latest_expires_at: null, latest_revoked_at: null }])
    .mockResolvedValueOnce(opts.memberships ?? [])
    .mockResolvedValueOnce(opts.grants ?? [])
    .mockResolvedValueOnce(opts.requests ?? [])
    .mockResolvedValueOnce(opts.invites ?? [])
    .mockResolvedValueOnce(opts.events ?? []);
}

const params = (id: string) => ({ params: Promise.resolve({ id }) });

beforeEach(() => {
  vi.resetAllMocks();
  db.queryRows.mockResolvedValue([]);
  auth.getSessionUser.mockResolvedValue({ uid: "operator-1", r: ["operator"], email: "op@mohen.test" });
  auth.signDatabaseSessionToken.mockReturnValue("db-token");
});

describe("STC-06 Batch-09 ADM-019 用户聚合详情投影（只读，复用 identity 真源）", () => {
  it("非法 user_id 不查库直接返回 null", async () => {
    const r = await getUserDetail("db-token", "not-a-uuid");
    expect(r).toBeNull();
    expect(db.queryRows).not.toHaveBeenCalled();
  });

  it("账号不存在返回 null（route 给 404）", async () => {
    db.queryRows.mockResolvedValueOnce([]);
    const r = await getUserDetail("db-token", UID);
    expect(r).toBeNull();
    expect(db.queryRows).toHaveBeenCalledTimes(1);
  });

  it("有经验证且未解绑映射时标 VERIFIED_LINK，并带出各段真实行", async () => {
    mockQueries({
      identities: [{
        principal_id: PRINCIPAL, principal_status: "ACTIVE", link_status: "VERIFIED",
        is_primary: "t", verified_at: "2026-12-02 00:00:00+00", linked_at: "2026-12-02 00:00:00+00", unlinked_at: "",
      }],
      session: [{ revocation_count: 2, latest_expires_at: "2027-01-01 00:00:00+00", latest_revoked_at: "2026-12-20 00:00:00+00" }],
      memberships: [{ membership_id: "m1", principal_id: PRINCIPAL, project_id: "p1", role_code: "author", status: "ACTIVE", row_version: 3 }],
      grants: [{ grant_id: "g1", principal_id: PRINCIPAL, action_code: "project.author", purpose_code: "创作", status: "ACTIVE", row_version: 1 }],
      requests: [{ request_id: "r1", action_code: "project.author", status: "APPROVED", row_version: 2 }],
      invites: [{ invite_id: "i1", email: "qa@mohen.test", action_code: "project.author", status: "ACCEPTED", matched_by: "invite_email", row_version: 1 }],
      events: [{ event_id: "e1", event_type: "GRANT_ISSUED", actor_user_id: UID, occurred_at: "2026-12-03 00:00:00+00" }],
    });
    const r = await getUserDetail("db-token", UID);
    expect(r).not.toBeNull();
    expect(r!.user.roles).toEqual(["operator", "reviewer"]);
    expect(r!.user.session_not_before).toBe(2);
    expect(r!.identity.state).toBe("VERIFIED_LINK");
    expect(r!.identity.principals[0].is_primary).toBe(true);
    expect(r!.identity.principals[0].unlinked_at).toBeNull();
    expect(r!.session.state).toBe("LIVE");
    expect(r!.session.revocation_count).toBe(2);
    expect(r!.memberships.state).toBe("LIVE");
    expect(r!.memberships.rows).toHaveLength(1);
    expect(r!.grants.rows).toHaveLength(1);
    expect(r!.requests.rows).toHaveLength(1);
    expect(r!.invites.rows[0].matched_by).toBe("invite_email");
    expect(r!.events.rows).toHaveLength(1);
  });

  it("没有任何映射行时标 NOT_LINKED，绝不按邮箱推断", async () => {
    mockQueries();
    const r = await getUserDetail("db-token", UID);
    expect(r!.identity.state).toBe("NOT_LINKED");
    expect(r!.identity.principals).toEqual([]);
    expect(r!.identity.note).toContain("不按邮箱推断");
    expect(r!.identity.note).toContain("未关联");
    const sqls = db.queryRows.mock.calls.map((c) => String(c[0]));
    // 映射读取只按 account_user_id 关联，不用邮箱匹配 principal。
    const identitySql = sqls.find((s) => s.includes("identity.principal_accounts pa"));
    expect(identitySql).toBeDefined();
    expect(identitySql).toContain("pa.account_user_id = :'uid'::uuid");
    expect(identitySql).not.toMatch(/lower\(.*email/i);
  });

  it("只有未验证或已解绑映射时标 UNVERIFIED_LINK_ONLY，不冒充已验证", async () => {
    mockQueries({
      identities: [{
        principal_id: PRINCIPAL, principal_status: "ACTIVE", link_status: "PENDING_VERIFICATION",
        is_primary: true, verified_at: null, linked_at: null, unlinked_at: null,
      }],
    });
    const r = await getUserDetail("db-token", UID);
    expect(r!.identity.state).toBe("UNVERIFIED_LINK_ONLY");
    expect(r!.identity.note).toContain("未关联");
  });

  it("已解绑的 VERIFIED 行不算已关联", async () => {
    mockQueries({
      identities: [{
        principal_id: PRINCIPAL, principal_status: "ACTIVE", link_status: "VERIFIED",
        is_primary: true, verified_at: "2026-12-02 00:00:00+00", linked_at: "2026-12-02 00:00:00+00",
        unlinked_at: "2026-12-10 00:00:00+00",
      }],
    });
    const r = await getUserDetail("db-token", UID);
    expect(r!.identity.state).toBe("UNVERIFIED_LINK_ONLY");
  });

  it("某段读失败标 READ_FAILED 并带原因，不显示成 0 条；ProductLevel 恒 NOT_CONNECTED", async () => {
    db.queryRows
      .mockResolvedValueOnce(accountRow())
      .mockRejectedValueOnce(new Error("permission denied for table principal_accounts"))
      .mockResolvedValueOnce([{ revocation_count: 0, latest_expires_at: null, latest_revoked_at: null }])
      .mockResolvedValueOnce([])
      .mockRejectedValueOnce(new Error("permission denied for table governance_grants"))
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([]);
    const r = await getUserDetail("db-token", UID);
    expect(r!.identity.state).toBe("UNREADABLE");
    expect(r!.identity.note).toContain("permission denied");
    expect(r!.identity.note).toContain("未按邮箱推断");
    expect(r!.grants.state).toBe("READ_FAILED");
    expect(r!.grants.rows).toEqual([]);
    expect(r!.grants.note).toContain("不可读");
    expect(r!.memberships.state).toBe("LIVE");
    expect(r!.productLevel.state).toBe("NOT_CONNECTED");
  });

  it("撤销入口只指向既有授权动作路由，不新增写服务", async () => {
    mockQueries();
    const r = await getUserDetail("db-token", UID);
    const actions = r!.actionRoutes.map((a) => `${a.route}#${a.action}`);
    expect(actions).toContain("/api/admin/access-governance#revoke-grant");
    expect(actions).toContain("/api/admin/access-governance#revoke-membership");
    expect(actions).toContain("/api/admin/access-governance#revoke-invite");
    expect(actions).toContain("/api/admin/users/:id/status#status");
    expect(r!.note).toContain("只读");
  });
});

describe("STC-06 Batch-09 ADM-019 GET /api/admin/users/:id/detail 路由", () => {
  const req = () => ({ cookies: { get: () => ({ value: "sess" }) } }) as never;

  it("未登录 403 forbidden 且 no-store", async () => {
    auth.getSessionUser.mockResolvedValue(null);
    const res = await detailGet(req(), params(UID));
    expect(res.status).toBe(403);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ ok: false, reason: "forbidden" });
    expect(db.queryRows).not.toHaveBeenCalled();
  });

  it("无 operator/reviewer 角色 403", async () => {
    auth.getSessionUser.mockResolvedValue({ uid: "u1", r: ["author"], email: "a@mohen.test" });
    const res = await detailGet(req(), params(UID));
    expect(res.status).toBe(403);
    expect(db.queryRows).not.toHaveBeenCalled();
  });

  it("非法 id 400 invalid_user_id", async () => {
    const res = await detailGet(req(), params("bad-id"));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, reason: "invalid_user_id" });
    expect(db.queryRows).not.toHaveBeenCalled();
  });

  it("账号不存在 404 not_found", async () => {
    db.queryRows.mockResolvedValueOnce([]);
    const res = await detailGet(req(), params(UID));
    expect(res.status).toBe(404);
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("成功返回只读详情（200，no-store），读库失败 503", async () => {
    mockQueries();
    const res = await detailGet(req(), params(UID));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const json = (await res.json()) as { ok: boolean; detail: { identity: { state: string }; user: { user_id: string } } };
    expect(json.ok).toBe(true);
    expect(json.detail.user.user_id).toBe(UID);
    expect(json.detail.identity.state).toBe("NOT_LINKED");

    db.queryRows.mockReset();
    db.queryRows.mockRejectedValue(new Error("db down"));
    const res2 = await detailGet(req(), params(UID));
    expect(res2.status).toBe(503);
    expect(await res2.json()).toEqual({ ok: false, reason: "detail_unavailable" });
  });

  it("reviewer 亦可读（与 identity RLS 读策略一致）", async () => {
    auth.getSessionUser.mockResolvedValue({ uid: "r1", r: ["reviewer"], email: "r@mohen.test" });
    mockQueries();
    const res = await detailGet(req(), params(UID));
    expect(res.status).toBe(200);
  });
});

describe("STC-06 Batch-09 ADM-019 管理界面源码约束", () => {
  const src = readFileSync(resolve(process.cwd(), "apps/web/app/admin/AdminWorkbench.tsx"), "utf8");

  it("用户管理面板提供查看详情并调用只读详情路由", () => {
    expect(src).toContain("查看详情");
    expect(src).toContain("用户聚合详情");
    expect(src).toContain("/api/admin/users/${userId}/detail");
    expect(src).toContain("用户聚合详情暂不可用；未改动任何账户、权限或会话。");
  });

  it("详情面板如实展示未关联、ProductLevel 未接入与既有撤销入口", () => {
    expect(src).toContain("不按邮箱推断");
    expect(src).toContain("Principal 映射：");
    expect(src).toContain("账户与会话：会话下限");
    expect(src).toContain("ProductLevel：");
    expect(src).toContain("撤销入口（仅指向既有授权动作，本页不新增写服务）");
    expect(src).toContain("用户聚合详情（只读）");
  });
});
