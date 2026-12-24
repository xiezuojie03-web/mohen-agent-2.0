import { describe, expect, it, afterAll } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { randomUUID } from "node:crypto";

// STC-06 Batch-16 / REV-G3-01-01、XWK-017、WAT-021 定点：把生产导出的
// STUDIO_REVISION_WATCHABLE_SQL 经仓库 renderSqlToPg 转换后，在本机 PostgreSQL
// 真实执行正反行为测试。安全边界：
// - 仅连 127.0.0.1/localhost 且库名含 dev/test 的库，绝不触碰远程/生产库；
// - 每个用例在单连接事务内变更数据，finally 必 ROLLBACK（含临时建的 consumption_blocks
//   表与替换的 qualification_allows 函数定义也会随事务回滚还原），结束后核对关键表行数不变。

const root = process.cwd();
const localUrl = (() => {
  const envPath = resolve(root, ".env.local");
  if (!existsSync(envPath)) return null;
  const line = readFileSync(envPath, "utf8").replace(/^﻿/, "").split("\n")
    .map((l) => l.match(/^\s*DATABASE_URL\s*=\s*(.*?)\s*$/)).find(Boolean);
  if (!line) return null;
  const raw = line[1].replace(/^["']|["']$/g, "");
  try {
    const u = new URL(raw);
    const db = decodeURIComponent(u.pathname).replace(/^\//, "");
    if (!["127.0.0.1", "localhost", "::1"].includes(u.hostname)) return null;
    if (!/dev|test/i.test(db)) return null;
    return u.toString();
  } catch { return null; }
})();

let pool = null;
let renderSqlToPg = null;
let fixtureA = null;
let fixtureB = null;
let countsBefore = null;

const STUDIO_SQL_RAW = readFileSync(resolve(root, "apps/web/lib/publication-watch-sql.mjs"), "utf8")
  .match(/export const STUDIO_REVISION_WATCHABLE_SQL = `([\s\S]*?)`;/);
function STUDIO_SQL() {
  if (!STUDIO_SQL_RAW) throw new Error("STUDIO_REVISION_WATCHABLE_SQL_NOT_FOUND");
  return STUDIO_SQL_RAW[1];
}


if (localUrl) {
  const { createRequire } = await import("node:module");
  const require = createRequire(resolve(root, "packages/data-access/package.json"));
  const pg = require("pg");
  pool = new pg.Pool({ connectionString: localUrl, max: 1 });
  renderSqlToPg = (await import("../../packages/data-access/src/index.mjs")).renderSqlToPg;

  const sqlRows = async (sql, params = []) => (await pool.query(sql, params)).rows;
  const candidates = await sqlRows(
    `select p.work_id::text as wid, p.studio_revision_id::text as rid, p.publication_id::text as pid
       from publication.published_pointers p
       join publication.publication_snapshots s on s.publication_id = p.publication_id
      where p.source_schema = 'studio' order by p.published_at`,
  ).catch(async () => sqlRows(
    `select p.work_id::text as wid, p.studio_revision_id::text as rid, p.publication_id::text as pid
       from publication.published_pointers p where p.source_schema = 'studio' order by p.published_at`,
  ));

  const passing = [];
  for (const c of candidates) {
    const { sql, params } = renderSqlToPg(STUDIO_SQL(), { wid: c.wid, rid: c.rid });
    const rows = await pool.query(sql, params);
    if (rows.rows.length === 1) passing.push(c);
  }
  if (passing.length >= 2) [fixtureA, fixtureB] = passing;
  else if (passing.length === 1) fixtureA = passing[0];

  if (fixtureA) {
    const snap = async () => ({
      pointers: (await sqlRows(`select count(*)::int n from publication.published_pointers`))[0].n,
      snapshots: (await sqlRows(`select count(*)::int n from publication.publication_snapshots`))[0].n,
      audits: (await sqlRows(`select count(*)::int n from control.gate_audits`))[0].n,
      withdrawals: (await sqlRows(`select count(*)::int n from publication.withdrawals`))[0].n,
      qc: (await sqlRows(`select count(*)::int n from control.qualification_current`))[0].n,
      sources: (await sqlRows(`select count(*)::int n from source.sources`))[0].n,
    });
    countsBefore = await snap();
  }
}

async function inRollbackTx(fn) {
  const client = await pool.connect();
  try {
    await client.query("begin");
    const run = async (sql, params) => client.query(sql, params);
    const eligible = async (target) => {
      const { sql, params } = renderSqlToPg(STUDIO_SQL(), { wid: target.wid, rid: target.rid });
      return (await client.query(sql, params)).rows.length === 1;
    };
    await fn(run, eligible);
  } finally {
    await client.query("rollback").catch(() => {});
    client.release();
  }
}

async function studioRightsSourceId(run, rid) {
  const r = await run(
    `select s.source_id::text as sid
       from studio.work_revisions w
       cross join lateral jsonb_array_elements_text(coalesce(w.payload->'original_ids', '[]'::jsonb)) oi(val)
       join studio.private_originals o on o.original_id = oi.val::uuid and o.project_id = w.project_id
       join source.raw_items ri on o.storage_bucket || '/' || o.storage_key = ri.storage_ref
        and ri.checksum_sha256 = o.sha256 and ri.byte_size = o.byte_size
       join source.source_versions v on v.source_version_id = ri.source_version_id
       join source.sources s on s.source_id = v.source_id
      where w.revision_id = $1::uuid limit 1`,
    [rid],
  );
  return r.rows[0]?.sid ?? null;
}

afterAll(async () => {
  if (pool) await pool.end().catch(() => {});
});

describe.skipIf(!fixtureA || !fixtureB)("Batch-16 Studio WATCH SQL 真实 PostgreSQL 行为（事务回滚零残留）", () => {
  it("正向：A、B 两个当前合格 Studio 修订均可读", async () => {
    await inRollbackTx(async (_run, eligible) => {
      expect(await eligible(fixtureA)).toBe(true);
      expect(await eligible(fixtureB)).toBe(true);
    });
  });

  it("非独立签发 decision_origin 改为 legacy_untrusted 后拒绝，且其他合格作品不受影响", async () => {
    await inRollbackTx(async (run, eligible) => {
      expect(await eligible(fixtureA)).toBe(true);
      // 本地事务内临时关闭不可变触发器（ROLLBACK 自动恢复，零持久化影响），模拟非独立签发审计。
      await run(`do $d$ declare t record; begin
        for t in select tgname from pg_trigger where tgrelid = 'control.gate_audits'::regclass and not tgisinternal loop
          execute format('alter table control.gate_audits disable trigger %I', t.tgname);
        end loop;
      end $d$`, []);
      await run(
        `update control.gate_audits set decision_origin = 'legacy_untrusted'
          where object_type = 'work_revision' and object_id = $1::uuid and current_valid`,
        [fixtureA.rid],
      );
      expect(await eligible(fixtureA)).toBe(false);
      expect(await eligible(fixtureB)).toBe(true);
    });
  });

  it("qualification_current 投影缺失（current_qualification_is_valid 失败）时拒绝", async () => {
    await inRollbackTx(async (run, eligible) => {
      const audits = await run(
        `select gate_audit_id::text as id from control.gate_audits
          where object_type = 'work_revision' and object_id = $1::uuid and current_valid and result = 'PASS'`,
        [fixtureA.rid],
      );
      for (const a of audits.rows) {
        await run(`delete from control.qualification_current where gate_audit_id = $1::uuid`, [a.id]);
      }
      expect(await eligible(fixtureA)).toBe(false);
      expect(await eligible(fixtureB)).toBe(true);
    });
  });

  it("P08 consumption_blocks 命中当前修订（生产版 qualification_allows 函数体）时拒绝", async () => {
    await inRollbackTx(async (run, eligible) => {
      await run(`create table if not exists control.consumption_blocks (
        block_id uuid primary key default gen_random_uuid(),
        object_type text, object_id uuid, artifact_revision text,
        reason text, requested_by text, created_at timestamptz default now()
      )`);
      await run(`grant select on control.consumption_blocks to public`, []);
      await run(`create or replace function control.qualification_allows(
        p_audit uuid, p_consumer text, p_namespace text, p_code text, p_version text, p_scope jsonb)
        returns boolean language sql stable security definer set search_path to 'pg_catalog' set jit to 'off' as $f$
        select exists(select from control.gate_audits a where a.gate_audit_id=p_audit
         and a.consumer=p_consumer and a.purpose_namespace=p_namespace and a.purpose_code=p_code and a.purpose_version=p_version
         and jsonb_typeof(p_scope)='object' and a.allowed_scope @> p_scope and control.current_qualification_is_valid(p_audit)
         and not exists(select 1 from control.consumption_blocks cb
           where cb.object_type='work_revision' and cb.object_id=a.object_id and cb.artifact_revision=a.artifact_revision))
      $f$`, []);
      expect(await eligible(fixtureA)).toBe(true);
      await run(
        `insert into control.consumption_blocks (object_type, object_id, artifact_revision, reason, requested_by)
         select 'work_revision', object_id, artifact_revision, 'stc06-b16-test', 'stc06-b16'
           from control.gate_audits
          where object_type = 'work_revision' and object_id = $1::uuid and current_valid and result = 'PASS'
          limit 1`,
        [fixtureA.rid],
      );
      expect(await eligible(fixtureA)).toBe(false);
      expect(await eligible(fixtureB)).toBe(true);
    });
  });

  it("快照 scope 受 CHECK 约束恒为 PUBLIC；存在 withdrawal 记录时拒绝", async () => {
    const cc = await pool.query(`select pg_get_constraintdef(oid) d from pg_constraint where conname = 'publication_snapshots_scope_check'`);
    expect(cc.rows[0]?.d).toContain("PUBLIC");
    await inRollbackTx(async (run, eligible) => {
      expect(await eligible(fixtureA)).toBe(true);
      await run(
        `insert into publication.withdrawals (withdrawal_id, work_id, publication_id, withdrawn_by, reason, idempotency_key)
         values ($1::uuid, $2::uuid, $3::uuid, 'stc06-b16-tx-test', 'tx rollback test', $4)`,
        [randomUUID(), fixtureA.wid, fixtureA.pid, `stc06-b16-${randomUUID()}`],
      );
      expect(await eligible(fixtureA)).toBe(false);
      expect(await eligible(fixtureB)).toBe(true);
    });
  });

  it("来源 display 权利改为 unknown（作品未撤回）时只拒受影响作品，恢复后重可读", async () => {
    await inRollbackTx(async (run, eligible) => {
      const sid = await studioRightsSourceId(run, fixtureA.rid);
      expect(sid).toBeTruthy();
      await run(
        `update source.sources set rights_by_action = jsonb_set(coalesce(rights_by_action, '{}'::jsonb), '{display}', '"unknown"'::jsonb, true)
          where source_id = $1::uuid`,
        [sid],
      );
      expect(await eligible(fixtureA)).toBe(false);
      expect(await eligible(fixtureB)).toBe(true);
    });
    // 回滚后源数据未变，A 重新可读
    expect(await runOutside(fixtureA)).toBe(true);
  });

  it("作品正文 artifact_revision 移动（内容变化）后拒绝", async () => {
    await inRollbackTx(async (run, eligible) => {
      expect(await eligible(fixtureA)).toBe(true);
      await run(
        `update publication.work_revisions set title = title || '（移动测试）'
          where revision_id = (select formal_revision_id from studio.work_revisions where revision_id = $1::uuid)`,
        [fixtureA.rid],
      );
      expect(await eligible(fixtureA)).toBe(false);
      expect(await eligible(fixtureB)).toBe(true);
    });
  });

  it("事务回滚后关键表行数零变化（无持久化残留）", async () => {
    const now = {
      pointers: (await pool.query(`select count(*)::int n from publication.published_pointers`)).rows[0].n,
      snapshots: (await pool.query(`select count(*)::int n from publication.publication_snapshots`)).rows[0].n,
      audits: (await pool.query(`select count(*)::int n from control.gate_audits`)).rows[0].n,
      withdrawals: (await pool.query(`select count(*)::int n from publication.withdrawals`)).rows[0].n,
      qc: (await pool.query(`select count(*)::int n from control.qualification_current`)).rows[0].n,
      sources: (await pool.query(`select count(*)::int n from source.sources`)).rows[0].n,
    };
    expect(now).toEqual(countsBefore);
  });
});

async function runOutside(target) {
  const { sql, params } = renderSqlToPg(STUDIO_SQL(), { wid: target.wid, rid: target.rid });
  return (await pool.query(sql, params)).rows.length === 1;
}
