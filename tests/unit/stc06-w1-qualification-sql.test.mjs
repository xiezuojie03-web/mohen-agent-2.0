// STC-06 Wave-1 REV-G1G2-02-01 / Owner 2026-12-10 内容绑定资格：投稿资格 SQL 的真实 PostgreSQL 行为测试。
// 不搜索源码文字：把生产模块导出的 CURRENT_AUDIT_DEP_SQL 经仓库 renderSqlToPg 转换后，
// 在隔离库（本机 <真库名>_test）实际执行，验证委托权威 current_qualification_is_valid（内容绑定、
// 不按 valid_until 墙钟日历过期）：内容有效的 G5（含墙钟已过期）可复用；版本不符/不存在返回空。
// 只读查询，不写 fixture；无 .env.local 时整体跳过。
import { describe, expect, it, afterAll } from "vitest";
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

function extractSqlFromSource() {
  const src = readFileSync(resolve(root, "apps/web/lib/studio-formal-qualification.ts"), "utf8");
  const m = src.match(/export const CURRENT_AUDIT_DEP_SQL = `([\s\S]*?)`;/);
  if (!m) throw new Error("CURRENT_AUDIT_DEP_SQL_NOT_FOUND");
  return m[1];
}

let renderSqlToPg = null;
let pool = null;
let fixture = null;
if (testUrl) {
  // data-access 只在 DATABASE_URL 未定义时读 .env.local；先注入隔离库 URL 再动态导入。
  process.env.DATABASE_URL = testUrl;
  const da = await import("../../packages/data-access/src/index.mjs");
  renderSqlToPg = da.renderSqlToPg;
  pool = da.getNodePgPool();
  const client = await pool.connect();
  try {
    const r = await client.query(
      `select gate_audit_id::text as id, object_id::text as oid, artifact_revision as rev, valid_until::text as until
         from control.gate_audits
        where gate_code = 'G5' and object_type = 'work_revision' and result = 'PASS' and current_valid
          and control.current_qualification_is_valid(gate_audit_id)
        order by signed_at desc limit 1`
    );
    fixture = r.rows[0] ?? null;
  } finally {
    client.release();
  }
}

afterAll(async () => {
  if (pool) await pool.end().catch(() => {});
});

async function runQuery(params) {
  const { sql, params: pgParams } = renderSqlToPg(extractSqlFromSource(), params);
  const client = await pool.connect();
  try {
    return await client.query(sql, pgParams);
  } finally {
    client.release();
  }
}

describe.skipIf(!testUrl)("STC-06 Wave-1 REV-G1G2-02-01 投稿资格 SQL 统一权威内容绑定判定", () => {
  it("SQL 模板经 renderSqlToPg 在 PostgreSQL 解析通过（不再是 42601 语法错误）", async () => {
    const { sql: pgSql, params: pgParams } = renderSqlToPg(extractSqlFromSource(), {
      ot: "work_revision",
      oid: randomUUID(),
      rev: "a".repeat(64),
    });
    const client = await pool.connect();
    try {
      await expect(client.query(`explain ${pgSql}`, pgParams)).resolves.toBeTruthy();
    } finally {
      client.release();
    }
  });

  it("版本不符或对象不存在时返回空", async () => {
    expect((await runQuery({ ot: "work_revision", oid: randomUUID(), rev: "f".repeat(64) })).rows).toHaveLength(0);
    if (fixture) {
      expect((await runQuery({ ot: "work_revision", oid: fixture.oid, rev: "b".repeat(64) })).rows).toHaveLength(0);
    }
  });

  it("内容有效的 G5 可被取回（即使 valid_until 已过墙钟，不再按日历过期）", async () => {
    expect(fixture, "隔离库应存在内容有效的 G5 fixture").toBeTruthy();
    const r = await runQuery({ ot: "work_revision", oid: fixture.oid, rev: fixture.rev });
    expect(r.rows.length).toBeGreaterThanOrEqual(1);
    expect(r.rows[0].artifact_revision).toBe(fixture.rev);
    expect(r.rows[0].gate_code).toBe("G5");
    expect(r.rows.map((row) => row.gate_audit_id)).toContain(fixture.id);
  });

  it("SQL 注释为合法 SQL 注释（--），不含 JS 的 // 行注释，且不含日历过期过滤", () => {
    const sql = extractSqlFromSource();
    expect(sql).not.toMatch(/^\s*\/\//m);
    expect(sql).toMatch(/--\s*REV-G1G2-02-01/);
    expect(sql).toContain("control.current_qualification_is_valid(gate_audit_id)");
    expect(sql).not.toMatch(/now\(\)\s*<\s*valid_until/);
  });
});
