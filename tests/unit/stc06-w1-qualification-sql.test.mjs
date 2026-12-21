// STC-06 Wave-1 REV-G1G2-02-01：投稿资格 SQL 语法缺陷的真实 PostgreSQL 行为测试。
// 不搜索源码文字：把生产模块导出的 CURRENT_AUDIT_DEP_SQL 经仓库 renderSqlToPg 转换后，
// 在本机隔离库 <真库名>_test 上实际执行，覆盖有效/过期/撤销/版本不符/无资格/重新签发。
// 只在隔离库事务内写临时 fixture，finally 回滚，绝不触碰真库；无 .env.local 时整体跳过。
import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { randomUUID } from "node:crypto";

const root = process.cwd();
const envPath = resolve(root, ".env.local");
const rootUrl = (() => {
  if (!existsSync(envPath)) return null;
  const text = readFileSync(envPath, "utf8").replace(/^\uFEFF/, "");
  const env = {};
  for (const line of text.split("\n")) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return env.DATABASE_URL ?? null;
})();
const testUrl = (() => {
  if (!rootUrl) return null;
  try {
    const u = new URL(rootUrl);
    const db = decodeURIComponent(u.pathname).replace(/^\//, "");
    if (!db || db.endsWith("_test")) return null; // 拒绝真库为源时的自我复制/已在测试库
    u.pathname = `/${db}_test`;
    return u.toString();
  } catch { return null; }
})();

// 从生产模块源码抽取导出的 SQL 模板常量（用真实的 SQL，不在测试里另写一份）。
function extractSqlFromSource() {
  const src = readFileSync(resolve(root, "apps/web/lib/studio-formal-qualification.ts"), "utf8");
  const m = src.match(/export const CURRENT_AUDIT_DEP_SQL = `([\s\S]*?)`;/);
  if (!m) throw new Error("CURRENT_AUDIT_DEP_SQL_NOT_FOUND");
  return m[1];
}

let renderSqlToPg;
let client;
let pool;
const OBJ = randomUUID();
let RUN; // 复用隔离库中已存在的 run_id，避免触发 execution_mode 检查约束
const REV_OK = "a".repeat(64);
const AUDITS = [];

beforeAll(async () => {
  if (!testUrl) return;
  // data-access 只在 DATABASE_URL 未定义时读 .env.local；先注入隔离库 URL 再动态导入。
  process.env.DATABASE_URL = testUrl;
  const da = await import("../../packages/data-access/src/index.mjs");
  renderSqlToPg = da.renderSqlToPg;
  pool = da.getNodePgPool();
  client = await pool.connect();
  await client.query("begin");
  const runRow = await client.query("select run_id from control.production_runs limit 1");
  if (!runRow.rows.length) throw new Error("NO_PRODUCTION_RUN_FOR_FIXTURE");
  RUN = runRow.rows[0].run_id;
  const audit = async (result, currentValid, validUntil, artifactRevision, signedAt) => {
    const id = randomUUID();
    await client.query(
      `insert into control.gate_audits
         (gate_audit_id, run_id, stage, gate_code, object_type, object_id, result,
          current_valid, valid_until, artifact_revision, qualification_digest, decision_origin, signed_at)
       values ($1,$2,'D05','G5','work_revision',$3,$4,$5,$6,$7,$8,'independent_gate',$9)`,
      [id, RUN, OBJ, result, currentValid, validUntil, artifactRevision, "d".repeat(64), signedAt]
    );
    AUDITS.push(id);
  };
  await audit("PASS", true, new Date(Date.now() + 86400000).toISOString(), REV_OK, "2026-01-01T00:00:00Z");
  await audit("PASS", true, new Date(Date.now() - 86400000).toISOString(), REV_OK, "2026-01-02T00:00:00Z");
  await audit("REVOKED", true, null, REV_OK, "2026-01-03T00:00:00Z");
  await audit("PASS", true, null, "b".repeat(64), "2026-01-04T00:00:00Z");
  await audit("PASS", false, null, REV_OK, "2026-01-05T00:00:00Z");
});

afterAll(async () => {
  if (client) {
    try { await client.query("rollback"); } catch { /* noop */ }
    client.release();
  }
  if (pool) await pool.end().catch(() => {});
});

function runQuery(sql, params) {
  const { sql: pgSql, params: pgParams } = renderSqlToPg(sql, params);
  return client.query(pgSql, pgParams);
}

describe.skipIf(!testUrl)("STC-06 Wave-1 REV-G1G2-02-01 投稿资格 SQL 真实执行行为", () => {
  it("SQL 模板经 renderSqlToPg 在 PostgreSQL 解析通过（不再是 42601 语法错误）", async () => {
    const sql = extractSqlFromSource();
    const { sql: pgSql, params: pgParams } = renderSqlToPg(sql, { ot: "work_revision", oid: OBJ, rev: REV_OK });
    await expect(client.query(`explain ${pgSql}`, pgParams)).resolves.toBeTruthy();
  });

  it("仅返回有效、未过期、未撤销、版本匹配且当前有效的审计", async () => {
    const sql = extractSqlFromSource();
    const r = await runQuery(sql, { ot: "work_revision", oid: OBJ, rev: REV_OK });
    expect(r.rows).toHaveLength(1);
    expect(r.rows[0].artifact_revision).toBe(REV_OK);
    expect(r.rows[0].gate_code).toBe("G5");
  });

  it("版本不符/无有效资格时返回空", async () => {
    const sql = extractSqlFromSource();
    expect((await runQuery(sql, { ot: "work_revision", oid: OBJ, rev: "f".repeat(64) })).rows).toHaveLength(0);
    expect((await runQuery(sql, { ot: "work_revision", oid: randomUUID(), rev: REV_OK })).rows).toHaveLength(0);
  });

  it("重新签发：追加更新、未过期、版本匹配的 PASS 后返回最新一条", async () => {
    const sql = extractSqlFromSource();
    const reissued = await client.query(
      `insert into control.gate_audits
         (gate_audit_id, run_id, stage, gate_code, object_type, object_id, result,
          current_valid, valid_until, artifact_revision, qualification_digest, decision_origin, signed_at)
       values ($1,$2,'D05','G5','work_revision',$3,'PASS',true,null,$4,$5,'independent_gate',$6)
       returning gate_audit_id::text as id`,
      [randomUUID(), RUN, OBJ, REV_OK, "e".repeat(64), "2026-06-01T00:00:00Z"]
    );
    AUDITS.push(reissued.rows[0].id);
    const r = await runQuery(sql, { ot: "work_revision", oid: OBJ, rev: REV_OK });
    expect(r.rows).toHaveLength(1);
    expect(r.rows[0].gate_audit_id).toBe(reissued.rows[0].id);
  });

  it("SQL 注释为合法 SQL 注释（--），不含 JS 的 // 行注释", () => {
    const sql = extractSqlFromSource();
    expect(sql).not.toMatch(/^\s*\/\//m);
    expect(sql).toMatch(/--\s*REV-G1G2-02-01/);
  });
});
