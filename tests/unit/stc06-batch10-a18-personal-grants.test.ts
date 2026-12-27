import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createPersonalGrantRepository } from "../../packages/data-access/src/personal-grant-repository.mjs";

// STC-06 Batch-10 A18 增量（WP-G6-01 / WP-G6-02）隔离反例：
// GL-015 授权状态可见：只补既有列 issued_by_actor_ref / issued_by_principal_id 只读投影、
// 区分「读取失败」与「成功空列表」、撤回入口复用既有 POST /api/personal/grants/[grantId]/revoke；
// PER-002：ProductLevel 当前服务/分配状态未接入的边界说明。
// 不新增表/列/迁移/API、不开放 Approve/激活、不碰生产 Grant 与个人数据。
const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

const GRANT = "44444444-4444-4444-8444-444444444444";

function fakePool(handler: (sql: string) => { rows: unknown[] }) {
  const calls: string[] = [];
  const client = {
    async query(sql: string) {
      calls.push(sql);
      if (sql === "select control.current_app_user_id()::text as user_id") {
        return { rows: [{ user_id: "11111111-1111-4111-8111-111111111111" }] };
      }
      if (sql === "begin" || sql === "commit" || sql === "rollback") return { rows: [] };
      if (/set_config|set local role/.test(sql)) return { rows: [] };
      return handler(sql);
    },
    release() {},
  };
  return { pool: { connect: async () => client }, calls };
}

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("STC-06 Batch-10 GL-015 签发 Actor 只读投影（既有列，无新增 schema）", () => {
  it("list() 选择并就绪既有列 issued_by_actor_ref / issued_by_principal_id", async () => {
    const { pool, calls } = fakePool((sql) => {
      if (/from personal\.personal_data_grants order by/i.test(sql)) {
        return {
          rows: [{
            grant_id: GRANT, grantee_type: "AGENT", grantee_ref: "agent:demo",
            scope_mode: "EXACT_RESOURCE",
            data_scope: { data_categories: [], source_types: ["work_revision"], resource_refs: ["work:1"], include_user_authored_content: false },
            purpose_code: "research_summary", allowed_actions: ["READ"], status: "REQUESTED",
            consent_basis: "owner-confirmed", issued_by_actor_ref: "principal:11111111-1111-4111-8111-111111111111",
            issued_by_principal_id: "11111111-1111-4111-8111-111111111111",
            issued_at: null, expires_at: null, revoked_at: null, revocation_reason: null,
            policy_version: "policy-1", grant_version: "1", supersedes_grant_id: null, audit_ref: GRANT,
          }],
        };
      }
      return { rows: [] };
    });
    const grants = await createPersonalGrantRepository(pool).list("signed-session");
    expect(grants).toHaveLength(1);
    expect(grants[0].issuedByActorRef).toBe("principal:11111111-1111-4111-8111-111111111111");
    expect(grants[0].issuedByPrincipalId).toBe("11111111-1111-4111-8111-111111111111");
    const select = calls.find((s) => /personal_data_grants order by/i.test(s));
    expect(select).toContain("issued_by_actor_ref");
    expect(select).toContain("issued_by_principal_id");
    // 只读：本次投影不新增写语句、不改状态。
    expect(calls.some((s) => /update\s+personal\.personal_data_grants/i.test(s))).toBe(false);
  });

  it("既有列缺失时投影为 null，不推断默认值", async () => {
    const { pool } = fakePool((sql) => {
      if (/from personal\.personal_data_grants order by/i.test(sql)) {
        return {
          rows: [{
            grant_id: GRANT, grantee_type: "AGENT", grantee_ref: "agent:demo",
            scope_mode: "CATEGORY",
            data_scope: { data_categories: ["notes"], source_types: [], resource_refs: [], include_user_authored_content: false },
            purpose_code: "p", allowed_actions: ["READ"], status: "REVOKED",
            consent_basis: "c", issued_at: null, expires_at: null, revoked_at: null,
            revocation_reason: null, policy_version: "pv", grant_version: "2",
            supersedes_grant_id: null, audit_ref: GRANT,
          }],
        };
      }
      return { rows: [] };
    });
    const grants = await createPersonalGrantRepository(pool).list("signed-session");
    expect(grants[0].issuedByActorRef).toBeNull();
    expect(grants[0].issuedByPrincipalId).toBeNull();
  });
});

describe("STC-06 Batch-10 GL-015 / PER-024 / PER-002 前端约束", () => {
  const wb = src("apps/web/app/personal/PersonalSpaceWorkbench.tsx");

  it("授权区区分读取失败与成功空列表，不把失败写成没有授权", () => {
    expect(wb).toContain('live.failures.includes("grants")');
    expect(wb).toContain("授权摘要读取失败");
    expect(wb).toContain("这既不是「没有授权」，也不能当作空列表；默认仍为 DENY。");
    expect(wb).toContain("已读取成功：当前没有任何授权记录（默认 DENY）。");
  });

  it("展示签发 Actor 既有投影字段", () => {
    expect(wb).toContain("签发 Actor");
    expect(wb).toContain("issuedByActorRef");
    expect(wb).toContain("issuedByPrincipalId");
  });

  it("撤回入口复用既有撤回路由，带 expected_version 且未成功不宣称已撤回", () => {
    expect(wb).toContain("function GrantRevokeControl");
    expect(wb).toContain("/api/personal/grants/${grant.grantId}/revoke");
    expect(wb).toContain("expected_version: grant.grantVersion");
    expect(wb).toContain("撤回已生效：后续消费一律拒绝，终态不可恢复。");
    expect(wb).toContain("撤回未生效（");
    expect(wb).toContain("撤回请求未达服务端：不视为已撤回，请重试并核对状态。");
    expect(wb).toContain("<GrantRevokeControl grant={grant} onChanged={onRetry} />");
  });

  it("ProductLevel 边界如实写未接入，保留既有分层说明", () => {
    expect(wb).toContain("ProductLevel（不在本区推断或展示）");
    expect(wb).toContain("ProductLevel 当前服务/分配状态未接入：不推测等级、不按角色或权限范围映射等级。");
  });

  it("授权审计事件只读查看复用既有 events 路由，失败不当作没有事件", () => {
    expect(wb).toContain("function GrantEventsToggle");
    expect(wb).toContain("/api/personal/grants/${grant.grantId}/events");
    expect(wb).toContain("正在读取该授权的审计事件…");
    expect(wb).toContain("审计事件读取失败（");
    expect(wb).toContain("不当作「没有事件」");
    expect(wb).toContain("已读取成功：该授权当前没有审计事件记录。");
  });

  it("激活仍固定 HOLD（不因本增量开放）", () => {
    const approve = src("apps/web/app/api/personal/grants/[grantId]/approve/route.ts");
    expect(approve).toContain("GRANT_ACTIVATION_HOLD");
  });
});
