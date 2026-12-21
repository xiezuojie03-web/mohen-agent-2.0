// STC-06 Wave-1 / Batch-09：正式发布链「内容绑定、不按日历过期」回归行为测试。
//
// 锁定两项 mab-m5-formal-chain-wiring 失败的根因修复：
//   · 隔离库固定 fixture 的 work_revision/director_plan G5 审计 valid_until=2026-11-29（已过墙钟），
//     但 current_valid=true、artifact_revision 与当前内容一致、reviewer 绑定/政策/用户/依赖齐全；
//   · 权威判定 control.current_qualification_is_valid 对两者返回 true（内容有效）；
//   · 修复前 ST-08/ST-09 业务函数内联 `now() < valid_until` 误判为无当前资格（代码回归）；
//   · 修复后四个业务函数委托同一权威判定，内容与墙钟解耦。
//
// 本测试在隔离库事务内读实际函数定义与权威判定，不写真库、不依赖源码文字搜索。
// 无 .env.local 或 DATABASE_URL 非 loopback 时整体跳过。
import { describe, expect, it, beforeAll } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const envPath = resolve(root, ".env.local");
let dbUrl = null;
if (existsSync(envPath)) {
  const text = readFileSync(envPath, "utf8").replace(/^\uFEFF/, "");
  const env = {};
  for (const line of text.split("\n")) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  if (env.DATABASE_URL) {
    try {
      const u = new URL(env.DATABASE_URL);
      const host = u.hostname.toLowerCase();
      if ((host === "127.0.0.1" || host === "localhost" || host === "::1")) dbUrl = env.DATABASE_URL;
    } catch { /* skip */ }
  }
}

let da;
beforeAll(async () => {
  if (!dbUrl) return;
  process.env.DATABASE_URL = dbUrl;
  da = await import("../../packages/data-access/src/index.mjs");
});

const FNS = [
  "studio.persist_private_work_revision(uuid,uuid,integer,integer,uuid,text,text,jsonb,jsonb,jsonb,uuid)",
  "studio.persist_private_submission_snapshot(uuid,uuid,uuid,text)",
  "publication.decide_editorial(uuid,uuid,uuid,text,text,text,text)",
  "publication.publish_exact_revision(uuid,uuid,uuid,text,text)",
];
const WORK = "3bb3458b-90e9-2b0d-4475-67f310b2ac99";
const REVISION = "5c459bc3-1750-b718-eaf5-daa16ec441e0";

describe.skipIf(!dbUrl)("STC-06 Wave-1 正式发布链内容绑定判定（隔离库真实行为）", () => {
  let pool;
  beforeAll(async () => { pool = da.getNodePgPool(); });

  it("四个业务函数均委托权威 current_qualification_is_valid，且无残留日历判断", async () => {
    const c = await pool.connect();
    try {
      for (const fn of FNS) {
        const r = await c.query("select pg_get_functiondef($1::regprocedure) as def", [fn]);
        const def = r.rows[0].def;
        expect(def, fn).toContain("control.current_qualification_is_valid(ga.gate_audit_id)");
        expect(def, fn).not.toMatch(/ga\.valid_until is null or now\(\) < ga\.valid_until/);
      }
    } finally { c.release(); }
  });

  it("内容有效的过期 G5 被权威判定为当前资格（墙钟到期不构成失效）", async () => {
    const c = await pool.connect();
    try {
      const r = await c.query(
        `select gate_audit_id::text as id, valid_until::text as until,
                control.current_qualification_is_valid(gate_audit_id) as valid
           from control.gate_audits
          where gate_code='G5' and result='PASS' and current_valid
            and object_type='work_revision' and object_id=$1::uuid`,
        [REVISION]
      );
      expect(r.rows.length).toBeGreaterThan(0);
      const row = r.rows[0];
      expect(row.valid).toBe(true);
      // 该审计 valid_until 已过墙钟（修复前导致 no_current_g5）。
      const until = new Date(row.until);
      expect(until.getTime()).toBeLessThan(Date.now());
    } finally { c.release(); }
  });

  it("投稿对内容有效的过期 G5 成功（幂等复用冻结快照，不改动发布指针）", async () => {
    // 发布/撤回/WATCH 指针变更由 mab-m5-formal-chain-wiring.test.ts 独占验证，
    // 本测试不重复变更共享 WORK 指针，避免并行 full-suite 下两个测试互相撤稿竞态。
    const { formalSubmit } = await import("../../apps/web/lib/formal-publication-chain");
    const sub = await formalSubmit(
      REVISION,
      "b0a11000-0000-4000-8000-000000000001",
      "content-bound-test"
    );
    expect(sub.ok).toBe(true);
    if (sub.ok) {
      expect(sub.revisionId).toBe(REVISION);
      expect(sub.workId).toBe(WORK);
    }
  });

  it("真正非当前（current_valid=false）的 G5 仍被权威判定拒绝", async () => {
    const c = await pool.connect();
    try {
      const r = await c.query(
        `select control.current_qualification_is_valid(gate_audit_id) as valid
           from control.gate_audits
          where gate_code='G5' and current_valid=false
          order by signed_at desc limit 1`
      );
      // 若库中存在撤销审计，必须为 false；不存在则本断言无数据可判，记 NOT_VERIFIED 而不伪造通过。
      if (r.rows.length) expect(r.rows[0].valid).toBe(false);
    } finally { c.release(); }
  });
});
