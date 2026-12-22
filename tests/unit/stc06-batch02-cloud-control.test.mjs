import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createCloudControlPort } from "../../packages/data-access/src/cloud-control.mjs";

// STC-06 Batch-02 / WP-G7-05 / DLG-007：Cloud Control 最小写入边界。
// 真实角色/RLS/函数 ACL 的隔离库与生产证据另见 STC06_BATCH02_* JSON。
const RUN = "11111111-1111-4111-8111-111111111111";
const INTENT = "scope fixture";
const SCOPE = { project_id: "22222222-2222-4222-8222-222222222222", page_number: 1 };
const DIGEST = "a".repeat(64);
const src = (rel) => readFileSync(resolve(process.cwd(), rel), "utf8");

function fakePool(handler) {
  const calls = [];
  let released = 0;
  const pool = {
    calls,
    get released() { return released; },
    async connect() {
      return {
        async query(sql, params) {
          calls.push([sql, params]);
          return handler(sql, params);
        },
        release() { released++; },
      };
    },
  };
  return pool;
}

describe("STC-06 Cloud Control 端口：固定 SQL、专用角色与只读通道", () => {
  it("claim 只在独立事务内 SET LOCAL ROLE mohen_cloud_control 后执行固定 UPDATE，并核对返回 run_id", async () => {
    const pool = fakePool((sql) => {
      if (sql.startsWith("update")) return { rows: [{ run_id: RUN }] };
      return { rows: [] };
    });
    const port = createCloudControlPort({ pool });
    expect(await port.claim({ run_id: RUN, research_intent: INTENT, scope: SCOPE, digest: DIGEST })).toBe(true);
    expect(pool.calls.map(([sql]) => sql)).toEqual([
      "begin",
      "set local role mohen_cloud_control",
      expect.stringContaining("update control.production_runs"),
      "commit",
    ]);
    const [claimSql, params] = pool.calls[2];
    expect(claimSql).toContain("architecture_generation='mohen.six-stage.v1'");
    expect(claimSql).toContain("and status='RUNNING'");
    expect(claimSql).toContain("research_intent=$2");
    expect(claimSql).toContain("scope=$3::jsonb");
    expect(claimSql).toContain("metadata->'cloud_dispatch'->>'input_digest'=$4");
    expect(claimSql).toContain("metadata->'cloud_dispatch'->>'claimed_at' is null");
    expect(claimSql).toContain("returning run_id::text");
    expect(params).toEqual([RUN, INTENT, JSON.stringify(SCOPE), DIGEST]);
    expect(pool.released).toBe(1);
  });

  it("claim 返回 0 行或异 run_id 时不授权（重复认领/错误摘要/跨 run 均 false）", async () => {
    for (const rows of [[], [{ run_id: "33333333-3333-4333-8333-333333333333" }]]) {
      const pool = fakePool((sql) => (sql.startsWith("update") ? { rows } : { rows: [] }));
      const port = createCloudControlPort({ pool });
      expect(await port.claim({ run_id: RUN, research_intent: INTENT, scope: SCOPE, digest: DIGEST })).toBe(false);
    }
  });

  it("hold 只能把 RUNNING 行落为 HOLD，diagnostic 作为可选参数且不拼接 SQL", async () => {
    const pool = fakePool((sql) => (sql.startsWith("update") ? { rows: [{ run_id: RUN }] } : { rows: [] }));
    const port = createCloudControlPort({ pool });
    expect(await port.hold({ run_id: RUN, reason: "CLOUD_EXECUTOR_DEADLINE" })).toBe(true);
    const [sql, params] = pool.calls[2];
    expect(sql).toContain("set status='HOLD',finished_at=now()");
    expect(sql).toContain("where run_id=$1::uuid and status='RUNNING'");
    expect(sql).toContain("'m5_terminal'");
    expect(sql).toContain("'reason_code',$2::text");
    expect(sql).toContain("executor_diagnostic");
    expect(params).toEqual([RUN, "CLOUD_EXECUTOR_DEADLINE", ""]);
    expect(pool.calls.some(([s]) => s.includes("set local role mohen_cloud_control"))).toBe(true);

    const pool2 = fakePool((sql) => (sql.startsWith("update") ? { rows: [] } : { rows: [] }));
    const port2 = createCloudControlPort({ pool: pool2 });
    expect(await port2.hold({ run_id: RUN, reason: "CLOUD_EXECUTOR_SETUP_FAILED", diagnostic: "detail" })).toBe(false);
    expect(pool2.calls[2][1]).toEqual([RUN, "CLOUD_EXECUTOR_SETUP_FAILED", "detail"]);
  });

  it("readTerminal 走 BEGIN TRANSACTION READ ONLY，只返回限定终态字段", async () => {
    const pool = fakePool((sql) => {
      if (sql.startsWith("select")) {
        return { rows: [{ run_id: RUN, status: "HOLD", current_stage: "D00", terminal: { reason_code: "WAITING_GATE" } }] };
      }
      return { rows: [] };
    });
    const port = createCloudControlPort({ pool });
    expect(await port.readTerminal(RUN)).toEqual({
      run_id: RUN, status: "HOLD", stage: "D00", reason_code: "WAITING_GATE",
    });
    expect(pool.calls[0][0]).toBe("begin transaction read only");
    expect(pool.calls[1][0]).toBe("set local role mohen_cloud_control");
    expect(pool.calls[2][0]).toContain("select run_id::text as run_id, status, current_stage, metadata->'m5_terminal' as terminal");
    expect(pool.calls[2][0]).toContain("from control.production_runs where run_id=$1::uuid");
    expect(pool.calls[2][1]).toEqual([RUN]);

    const stringPool = fakePool((sql) => (sql.startsWith("select") ? { rows: [{ run_id: RUN, status: "RUNNING", current_stage: null, terminal: "{\"reason_code\":\"X\"}" }] } : { rows: [] }));
    expect(await createCloudControlPort({ pool: stringPool }).readTerminal(RUN)).toEqual({
      run_id: RUN, status: "RUNNING", stage: "D00", reason_code: "X",
    });
    const emptyPool = fakePool(() => ({ rows: [] }));
    expect(await createCloudControlPort({ pool: emptyPool }).readTerminal(RUN)).toBeNull();
  });

  it("查询异常时回滚并释放连接，原错误上抛", async () => {
    const pool = fakePool((sql) => {
      if (sql.startsWith("update")) throw new Error("permission denied for table production_runs");
      return { rows: [] };
    });
    const port = createCloudControlPort({ pool });
    await expect(port.claim({ run_id: RUN, research_intent: INTENT, scope: SCOPE, digest: DIGEST }))
      .rejects.toThrow(/permission denied/);
    expect(pool.calls.map(([sql]) => sql)).toContain("rollback");
    expect(pool.calls.map(([sql]) => sql)).not.toContain("commit");
    expect(pool.released).toBe(1);
  });

  it("非法入参在连接数据库前即拒绝，不触碰连接池", async () => {
    const pool = fakePool(() => ({ rows: [] }));
    const port = createCloudControlPort({ pool });
    const bad = [
      ["missing run_id", () => port.claim({ research_intent: INTENT, scope: SCOPE, digest: DIGEST } )],
      ["bad uuid", () => port.claim({ run_id: "not-a-uuid", research_intent: INTENT, scope: SCOPE, digest: DIGEST })],
      ["empty intent", () => port.claim({ run_id: RUN, research_intent: "  ", scope: SCOPE, digest: DIGEST })],
      ["long intent", () => port.claim({ run_id: RUN, research_intent: "x".repeat(2001), scope: SCOPE, digest: DIGEST })],
      ["array scope", () => port.claim({ run_id: RUN, research_intent: INTENT, scope: [] , digest: DIGEST })],
      ["bad digest", () => port.claim({ run_id: RUN, research_intent: INTENT, scope: SCOPE, digest: "z".repeat(64) })],
      ["bad reason", () => port.hold({ run_id: RUN, reason: "bad reason!" })],
      ["long diagnostic", () => port.hold({ run_id: RUN, reason: "OK", diagnostic: "x".repeat(2001) })],
      ["bad read uuid", () => port.readTerminal("nope")],
    ];
    for (const [name, fn] of bad) {
      await expect(fn(), name).rejects.toThrow("CLOUD_CONTROL_INPUT_INVALID");
    }
    expect(pool.calls.length).toBe(0);
  });
});

describe("STC-06 Cloud Control 写通道与 Web 只读查询分离（源码边界）", () => {
  it("production-execute 路由注入 createCloudControlPort 且不再导入 queryRows", () => {
    const route = src("apps/web/app/api/internal/production-execute/route.ts");
    expect(route).toContain("import {createCloudControlPort} from '@mohen/data-access'");
    expect(route).toContain("control:createCloudControlPort()");
    expect(route).not.toContain("queryRows");
    expect(route).not.toMatch(/\bdb\s*:/);
  });

  it("Cloud server/runtime 只依赖 control 端口（claim/hold/readTerminal），不再用 db.queryRows 写 production_runs", () => {
    const server = src("pipelines/data-production/orchestrator/cloud-production-server.mjs");
    const runtime = src("pipelines/data-production/orchestrator/cloud-production-runtime.mjs");
    expect(server).toContain("typeof control.claim!=='function'||typeof control.hold!=='function'||typeof control.readTerminal!=='function'");
    expect(server).toContain("return await control.readTerminal(runId);");
    expect(server).toContain("return await control.hold({run_id:v.run_id,reason,diagnostic:");
    expect(server).toContain("claim:input=>claimCloudProductionRun({control,input,verifyOwnerOriginal:verify})");
    expect(server).not.toMatch(/db\.queryRows|queryRows\s*:/);
    expect(runtime).toContain("if(!control||typeof control.claim!=='function')throw Error('CLOUD_CONTROL_REQUIRED');");
    expect(runtime).toContain("const claimed=await control.claim({run_id:input.run_id,research_intent:input.research_intent,");
    expect(runtime).not.toMatch(/db\.queryRows|queryRows\s*:/);
    const index = src("packages/data-access/src/index.mjs");
    expect(index).toContain("export {createCloudControlPort} from './cloud-control.mjs';");
  });

  it("readiness 仍固定 runtime_verified=false / Gate NOT_VERIFIED，不因配置存在变为通过", () => {
    const readiness = src("pipelines/data-production/orchestrator/cloud-execution-readiness.mjs");
    expect(readiness).toContain("runtime_verified:false,gate_qualification:'NOT_VERIFIED'");
  });
});

describe("STC-06 Batch-02 迁移与回滚文件（Cloud Control 写入边界 + Studio 函数 EXECUTE 最小权限）", () => {
  const cloudMigration = src("supabase/migrations/20261223120000_stc06_cloud_control_write_boundary.sql");
  const cloudRollback = src("supabase/rollback/20261223120000_stc06_cloud_control_write_boundary.rollback.sql");
  const fnMigration = src("supabase/migrations/20261223121000_stc06_studio_function_execute_least_privilege.sql");
  const fnRollback = src("supabase/rollback/20261223121000_stc06_studio_function_execute_least_privilege.rollback.sql");

  it("Cloud Control 迁移：专用 NOLOGIN 角色、列级最小权限、RUNNING 状态转换策略与后置断言", () => {
    expect(cloudMigration).toContain("create role mohen_cloud_control nologin nosuperuser nobypassrls nocreatedb nocreaterole noinherit");
    expect(cloudMigration).toContain("alter table control.production_runs enable row level security");
    expect(cloudMigration).toContain("grant usage on schema control to mohen_cloud_control");
    expect(cloudMigration).toContain("grant select (run_id, research_intent, scope, status, current_stage, finished_at, metadata, architecture_generation)");
    expect(cloudMigration).toContain("grant update (status, current_stage, finished_at, metadata)");
    expect(cloudMigration).not.toMatch(/grant\s+(insert|delete|truncate|all)\b[^;]*to\s+mohen_cloud_control/i);
    expect(cloudMigration).toContain("create policy cloud_control_read on control.production_runs");
    expect(cloudMigration).toContain("create policy cloud_control_claim_hold on control.production_runs");
    expect(cloudMigration).toContain("using (status = 'RUNNING')");
    expect(cloudMigration).toContain("with check (status in ('RUNNING', 'HOLD'))");
    expect(cloudMigration).toContain("raise exception 'STC06_CLOUD_CONTROL_UPDATE_COLUMNS_TOO_BROAD'");
    expect(cloudMigration).toContain("has_table_privilege('mohen_gate_signer_m5_machine', 'control.production_runs', 'UPDATE')");
    expect(cloudMigration).not.toMatch(/revoke[^;]*from[^;]*mohen_gate_signer_m5_machine/i);
    expect(cloudRollback).toContain("drop policy if exists cloud_control_claim_hold on control.production_runs");
    expect(cloudRollback).toContain("drop policy if exists cloud_control_read on control.production_runs");
    expect(cloudRollback).toContain("drop role mohen_cloud_control");
  });

  it("函数 EXECUTE 最小权限迁移：撤销 PUBLIC 默认执行，仅保留实际调用角色，回滚可恢复", () => {
    expect(fnMigration).toContain("revoke all on function studio.apply_execution_control(text,jsonb)");
    expect(fnMigration).toContain("grant execute on function studio.apply_execution_control(text,jsonb) to mohen_app_runtime");
    expect(fnMigration).toContain("revoke all on function studio.persist_private_director_plan(uuid,uuid,text,uuid[],uuid[],uuid[],uuid[],jsonb,jsonb,jsonb)");
    expect(fnMigration).not.toMatch(/grant execute on function studio\.persist_private_director_plan/i);
    expect(fnMigration).toContain("revoke all on function studio.persist_private_work_revision(uuid,uuid,integer,integer,uuid,text,text,jsonb,jsonb,jsonb,uuid)");
    expect(fnMigration).toContain("revoke all on function studio.persist_private_submission_snapshot(uuid,uuid,uuid,text)");
    expect(fnMigration).not.toMatch(/grant execute on function studio\.persist_private_work_revision/i);
    expect(fnMigration).not.toMatch(/grant execute on function studio\.persist_private_submission_snapshot/i);
    expect(fnMigration).not.toMatch(/grant execute on function studio\.private_work_rights_summary/i);
    expect(fnMigration).toContain("STC06_STUDIO_FN_PUBLIC_EXECUTE_REMAINS");
    expect(fnMigration).toContain("STC06_STUDIO_FN_WORK_REVISION_STILL_GRANTED_APP_RUNTIME");
    expect(fnMigration).toContain("STC06_STUDIO_FN_SUBMISSION_SNAPSHOT_STILL_GRANTED_APP_RUNTIME");
    expect(fnMigration).not.toMatch(/grant execute[^;]*to\s+(public|anon|authenticated|service_role)/i);
    expect(fnRollback).toContain("grant execute on function studio.apply_execution_control(text,jsonb) to public");
    expect(fnRollback).toContain("grant execute on function studio.persist_private_director_plan(uuid,uuid,text,uuid[],uuid[],uuid[],uuid[],jsonb,jsonb,jsonb) to public");
    expect(fnRollback).toContain("grant execute on function studio.persist_private_work_revision(uuid,uuid,integer,integer,uuid,text,text,jsonb,jsonb,jsonb,uuid) to mohen_app_runtime");
    expect(fnRollback).toContain("grant execute on function studio.persist_private_submission_snapshot(uuid,uuid,uuid,text) to mohen_app_runtime");
  });

  it("运行时成员迁移：仅授予 postgres 对 mohen_cloud_control 的 SET（无 INHERIT/ADMIN），回滚撤销 SET", () => {
    const memMigration = src("supabase/migrations/20261223122000_stc06_cloud_control_runtime_membership.sql");
    const memRollback = src("supabase/rollback/20261223122000_stc06_cloud_control_runtime_membership.rollback.sql");
    expect(memMigration).toContain("grant mohen_cloud_control to postgres with admin false, inherit false, set true");
    expect(memMigration).toContain("STC06_CLOUD_CONTROL_RUNTIME_SET_MEMBERSHIP_MISSING");
    expect(memMigration).toContain("STC06_CLOUD_CONTROL_RUNTIME_INHERIT_PRESENT");
    expect(memMigration).toContain("STC06_CLOUD_CONTROL_RUNTIME_SET_DENIED");
    expect(memMigration).not.toMatch(/grant[^;]*mohen_cloud_control[^;]*inherit\s+true/i);
    expect(memRollback).toContain("revoke set option for mohen_cloud_control from postgres");
  });

  it("Studio 运行时表策略迁移：替换宽泛 ALL true 为 Owner/ACTIVE Project 范围，撤销 execution_authority 宽泛表权限，回滚可恢复", () => {
    const policyMigration = src("supabase/migrations/20261223123000_stc06_studio_runtime_policy_least_privilege.sql");
    const policyRollback = src("supabase/rollback/20261223123000_stc06_studio_runtime_policy_least_privilege.rollback.sql");
    for (const name of ["director_plans_app_runtime_owner", "work_revisions_app_runtime_owner", "submission_snapshots_app_runtime_owner"]) {
      expect(policyMigration).toContain(`create policy ${name}`);
    }
    expect(policyMigration).toContain("drop policy if exists director_plans_app_runtime_rw on studio.director_plans");
    expect(policyMigration).toContain("drop policy if exists work_revisions_app_runtime_rw on studio.work_revisions");
    expect(policyMigration).toContain("drop policy if exists submission_snapshots_app_runtime_rw on studio.submission_snapshots");
    expect(policyMigration).toContain("p.owner_user_id = (select control.current_app_user_id())");
    expect(policyMigration).toContain("p.lifecycle_status = 'ACTIVE'");
    expect(policyMigration).toContain("policyname = 'studio_execution_event_owner'");
    expect(policyMigration).toContain("drop policy if exists studio_execution_authority on studio.execution_controls");
    expect(policyMigration).toContain("drop policy if exists studio_execution_event_authority on studio.execution_control_events");
    expect(policyMigration).toContain("revoke all on table studio.execution_controls from mohen_execution_authority");
    expect(policyMigration).toContain("revoke all on table studio.execution_control_events from mohen_execution_authority");
    expect(policyMigration).toContain("STC06_STUDIO_RUNTIME_POLICY_STILL_WIDE");
    expect(policyMigration).toContain("STC06_STUDIO_RUNTIME_OWNER_POLICY_MISSING");
    expect(policyMigration).toContain("STC06_EXECUTION_AUTHORITY_TABLE_PRIVILEGE_REMAINS");
    const policySqlNoComments = policyMigration.split("\n").filter((line) => !line.trim().startsWith("--")).join("\n");
    expect(policySqlNoComments).not.toMatch(/using\s*\(\s*true\s*\)/i);
    expect(policySqlNoComments).not.toMatch(/with check\s*\(\s*true\s*\)/i);
    expect(policyRollback).toContain("create policy director_plans_app_runtime_rw on studio.director_plans");
    expect(policyRollback).toContain("for all to mohen_app_runtime using (true) with check (true)");
    expect(policyRollback).toContain("grant select, insert, update on table studio.execution_controls to mohen_execution_authority");
    expect(policyRollback).toContain("grant select, insert on table studio.execution_control_events to mohen_execution_authority");
  });

  it("四个迁移版本号唯一且 14 位，文件同时具备迁移与回滚", () => {
    const pairs = [
      ["20261223120000", "cloud_control_write_boundary"],
      ["20261223121000", "studio_function_execute_least_privilege"],
      ["20261223122000", "cloud_control_runtime_membership"],
      ["20261223123000", "studio_runtime_policy_least_privilege"],
    ];
    for (const [v, name] of pairs) {
      expect(v).toMatch(/^\d{14}$/);
      expect(existsSync(resolve(process.cwd(), `supabase/migrations/${v}_stc06_${name}.sql`))).toBe(true);
      expect(existsSync(resolve(process.cwd(), `supabase/rollback/${v}_stc06_${name}.rollback.sql`))).toBe(true);
    }
  });
});
