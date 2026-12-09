// 生产自管 Schema 备份—还原演练（STC-06 备份/还原证据刷新，2026-12-09）
//
// 做什么：对生产库做**只读** pg_dump（只含自管 Schema），还原到本机临时库，
//   然后逐表比对行数与内容摘要、比对目录对象计数与迁移账本；全部一致才判 PASS。
// 不做什么：不改生产、不写生产、不触碰 RLS/GRANT、不动 Storage 对象字节，
//   临时库用完即删（保留 dump 文件与哈希作为可核回证据）。
//
// 用法：
//   node scripts/backup-restore-drill.mjs [--keep] [--out <json>]
// 证据：默认写 tasks/results/MAB/STC06_BACKUP_RESTORE_DRILL_<yyyymmdd>.json
//
// 说明：数据库 dump 不包含集群级角色；策略定义引用的角色在还原库内以
//   NOLOGIN 空角色占位，只为让 CREATE POLICY 通过，不赋予任何数据访问能力。
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BIN = process.env.MOHEN_PSQL_PATH
  ? path.dirname(process.env.MOHEN_PSQL_PATH)
  : "D:\\MoHen\\tools\\PostgreSQL\\18\\bin";
const PSQL = path.join(BIN, "psql.exe");
const PG_DUMP = path.join(BIN, "pg_dump.exe");
const PG_RESTORE = path.join(BIN, "pg_restore.exe");

// 自管业务 Schema：Supabase 托管 Schema（auth/storage/realtime/vault/extensions）不在此列。
const SCHEMAS = [
  "control", "evidence", "identity", "mab_backup", "meaning", "personal",
  "public", "publication", "read_model", "source", "studio", "world",
];
const LEDGER_SCHEMA = "supabase_migrations";
const SCHEMA_SQL = "array[" + SCHEMAS.map(s => `'${s}'`).join(",") + "]::text[]";

const ARGS = process.argv.slice(2);
const KEEP = ARGS.includes("--keep");
const OUT_ARG = ARGS.indexOf("--out");
const STAMP = new Date().toISOString().replace(/[-:.Z]/g, "").slice(0, 14);
const OUT = OUT_ARG > -1 ? ARGS[OUT_ARG + 1]
  : path.join(ROOT, "tasks", "results", "MAB", `STC06_BACKUP_RESTORE_DRILL_${STAMP.slice(0, 8)}.json`);

function readEnvLocal() {
  const text = fs.readFileSync(path.join(ROOT, ".env.local"), "utf8").replace(/^\uFEFF/, "");
  const out = {};
  for (const line of text.split("\n")) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return out;
}

const envLocal = readEnvLocal();
const localUrl = process.env.MOHEN_DRILL_DATABASE_URL ?? envLocal.DATABASE_URL;
const prodUrl = (process.env.MOHEN_PROD_DB_URL ??
  fs.readFileSync(path.join(ROOT, ".secrets", "supabase-db-url.txt"), "utf8")).trim();
const caPath = process.env.MOHEN_PROD_CA
  ?? path.join(ROOT, ".secrets", "supabase-ca", "prod-ca-2021.crt");
if (!localUrl) throw new Error("LOCAL_DATABASE_URL_REQUIRED");
if (!prodUrl) throw new Error("PROD_DATABASE_URL_REQUIRED");

// 生产连接走 Supabase 会话池（端口 5432），TLS 用 Supabase 根证书做 verify-full。
const prodDumpUrl = /[?&]sslmode=/.test(prodUrl)
  ? prodUrl
  : prodUrl + (prodUrl.includes("?") ? "&" : "?") + "sslmode=verify-full";

function localTarget(target) {
  const u = new URL(localUrl);
  u.pathname = "/" + target;
  return u.href;
}

function spawn(bin, args, env) {
  const r = spawnSync(bin, args, { encoding: "buffer", env: { ...process.env, ...env } });
  if (r.status !== 0) {
    const err = (r.stderr ?? Buffer.alloc(0)).toString("utf8").slice(0, 4000);
    throw new Error(`${path.basename(bin)}_FAILED(${r.status}): ${err}`);
  }
  return (r.stdout ?? Buffer.alloc(0)).toString("utf8");
}

/** 执行 SQL 并返回行（制表符分隔）。仅用于本脚本固定的、无用户输入的查询。
 *  长 SQL 走临时文件（-f），避免 Windows 命令行长度限制。 */
let querySeq = 0;
function rows(url, sql) {
  const prod = url === prodDumpUrl;
  const env = prod ? { PGSSLROOTCERT: caPath } : {};
  const base = [url, "-t", "-A", "-F", "\t", "-v", "ON_ERROR_STOP=1"];
  let args;
  if (sql.length > 3000) {
    const dir = path.join(ROOT, ".mohen", "tmp");
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `drill-query-${++querySeq}.sql`);
    fs.writeFileSync(file, sql);
    args = [...base, "-f", file];
  } else {
    args = [...base, "-c", sql];
  }
  const out = spawn(PSQL, args, env);
  return out.split(/\r?\n/).filter(line => line.length).map(line => line.split("\t").map(cell => cell.replace(/\r$/, "")));
}

const sha256 = bytes => crypto.createHash("sha256").update(bytes).digest("hex");

async function main() {
  const startedAt = new Date().toISOString();
  const drillDir = path.join(ROOT, ".mohen", "backup", "drill-" + STAMP);
  fs.mkdirSync(drillDir, { recursive: true });
  const dumpFile = path.join(drillDir, "database.dump");

  // 1. 只读导出（自管 Schema + 迁移账本）
  const schemaArgs = [...SCHEMAS, LEDGER_SCHEMA].flatMap(s => ["--schema=" + s]);
  spawn(PG_DUMP, ["--dbname=" + prodDumpUrl, "--format=custom", "--compress=6",
    "--no-owner", "--no-privileges", "--no-acl", ...schemaArgs, "--file=" + dumpFile],
    { PGSSLROOTCERT: caPath });
  const dumpBytes = fs.readFileSync(dumpFile);

  // 2. 生产侧事实（表清单 / 策略引用角色 / 目录计数 / 迁移账本）
  const prodTables = rows(prodDumpUrl, `
    select table_schema || '.' || table_name from information_schema.tables
     where table_schema = any(${SCHEMA_SQL}) and table_type = 'BASE TABLE'
     order by 1`).map(r => r[0]);
  const policyRoles = rows(prodDumpUrl, `
    select distinct r.rolname from pg_policy p join pg_roles r on r.oid = any(p.polroles)
     join pg_class c on c.oid = p.polrelid join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = any(${SCHEMA_SQL}) and r.rolname <> 'public' order by 1`).map(r => r[0]);

  const catalogSql = `
    select 'tables' k, count(*)::text v from information_schema.tables
      where table_schema = any(${SCHEMA_SQL}) and table_type = 'BASE TABLE'
    union all select 'columns', count(*)::text from information_schema.columns where table_schema = any(${SCHEMA_SQL})
    union all select 'indexes', count(*)::text from pg_indexes where schemaname = any(${SCHEMA_SQL})
    union all select 'constraints', count(*)::text from pg_constraint c
      join pg_namespace n on n.oid = c.connamespace
      where n.nspname = any(${SCHEMA_SQL}) and c.contype in ('p','u','f','c')
    union all select 'triggers', count(*)::text from pg_trigger t
      join pg_class c on c.oid = t.tgrelid join pg_namespace n on n.oid = c.relnamespace
      where not t.tgisinternal and n.nspname = any(${SCHEMA_SQL})
    union all select 'policies', count(*)::text from pg_policy p
      join pg_class c on c.oid = p.polrelid join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = any(${SCHEMA_SQL})
    union all select 'functions', count(*)::text from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace where n.nspname = any(${SCHEMA_SQL})
    union all select 'views', count(*)::text from information_schema.views where table_schema = any(${SCHEMA_SQL})
    order by 1`;
  const catalog = url => Object.fromEntries(rows(url, catalogSql).map(r => [r[0], Number(r[1])]));
  const ledger = url => rows(url,
    `select count(*)::text, coalesce(max(version),'-') from ${LEDGER_SCHEMA}.schema_migrations`)[0];

  // 摘要必须与集群版本/时区/排序规则无关：统一会话时区与 ISO 日期格式，
  // 聚合按 C 排序（字节序），否则生产(UTC/C.UTF-8)与本机(局部时区)会得到不同 md5。
  const digestSql = "set timezone='UTC'; set datestyle='ISO, MDY'; "
    + prodTables.map(name => {
      const [s, t] = name.split(".");
      return `select '${name}', count(*)::text, coalesce(md5(string_agg(h,'' order by h collate "C")),'-')`
        + ` from (select md5(x::text) h from "${s}"."${t}" x) q`;
    }).join(" union all ");
  const digest = url => Object.fromEntries(rows(url, digestSql)
    .map(r => [r[0], { rows: Number(r[1]), digest: r[2] }]));

  const prodCatalog = catalog(prodDumpUrl);
  const prodLedger = ledger(prodDumpUrl);
  const prodDigest = digest(prodDumpUrl);

  // 3. 还原到本机临时库（库名带引号，避免未加引号标识符被转小写）
  const drillDb = "mohen_restore_drill_" + STAMP;
  rows(localTarget("postgres"), `drop database if exists "${drillDb}" with (force)`);
  rows(localTarget("postgres"), `create database "${drillDb}"`);
  // 新库自带 public；dump 里含 CREATE SCHEMA public，先清掉以免重复创建。
  rows(localTarget(drillDb), "drop schema if exists public cascade");
  const existingRoles = new Set(rows(localTarget("postgres"),
    "select rolname from pg_roles").map(r => r[0]));
  for (const role of policyRoles) {
    if (!existingRoles.has(role)) {
      rows(localTarget("postgres"), `create role "${role.replaceAll('"', '""')}" nologin`);
    }
  }
  let drillDigest = {}, drillCatalog = {}, drillLedger = [], drillTables = [];
  try {
    spawn(PG_RESTORE, ["--dbname=" + localTarget(drillDb), "--no-owner", "--no-privileges",
      "--exit-on-error", "--single-transaction", dumpFile], {});
    drillTables = rows(localTarget(drillDb), `
      select table_schema || '.' || table_name from information_schema.tables
       where table_schema = any(${SCHEMA_SQL}) and table_type = 'BASE TABLE' order by 1`).map(r => r[0]);
    drillCatalog = catalog(localTarget(drillDb));
    drillLedger = ledger(localTarget(drillDb));
    drillDigest = digest(localTarget(drillDb));
  } finally {
    if (!KEEP) rows(localTarget("postgres"), `drop database if exists "${drillDb}" with (force)`);
  }

  // 4. 比对
  const missing = prodTables.filter(t => !drillTables.includes(t));
  const extra = drillTables.filter(t => !prodTables.includes(t));
  const mismatched = prodTables.filter(t => drillDigest[t] &&
    (drillDigest[t].rows !== prodDigest[t].rows || drillDigest[t].digest !== prodDigest[t].digest))
    .map(t => ({ table: t, prod: prodDigest[t], drill: drillDigest[t] }));
  const catalogDiff = Object.fromEntries(Object.keys(prodCatalog)
    .filter(k => prodCatalog[k] !== drillCatalog[k]).map(k => [k, { prod: prodCatalog[k], drill: drillCatalog[k] }]));
  const ledgerOk = prodLedger[0] === drillLedger[0] && prodLedger[1] === drillLedger[1];
  const pass = missing.length === 0 && extra.length === 0 && mismatched.length === 0
    && Object.keys(catalogDiff).length === 0 && ledgerOk;

  const evidence = {
    specialty: "MAB-STC06-BACKUP-RESTORE-DRILL-01",
    scope: "生产自管 Schema 全量导出 → 本机临时库还原 → 逐表行数/内容摘要比对",
    performed_at: startedAt,
    finished_at: new Date().toISOString(),
    production: { server_version_family: "PostgreSQL 17.x", schemas: SCHEMAS, ledger_schema: LEDGER_SCHEMA },
    export: {
      format: "pg_dump custom", file: path.relative(ROOT, dumpFile).replaceAll("\\", "/"),
      bytes: dumpBytes.length, sha256: sha256(dumpBytes), tables: prodTables.length,
    },
    restore: {
      target: "本机 PostgreSQL 18 临时库（演练后删除）", database: KEEP ? drillDb : "dropped_after_drill",
      role_stubs: policyRoles,
      note: "dump 不含集群级角色；策略定义引用角色以 NOLOGIN 空角色占位，仅用于还原策略定义，不赋予数据访问。",
    },
    compare: {
      tables_prod: prodTables.length, tables_restored: drillTables.length,
      missing, extra, mismatched,
      catalog: { prod: prodCatalog, drill: drillCatalog, diff: catalogDiff },
      migration_ledger: { prod: { migrations: Number(prodLedger[0]), latest: prodLedger[1] },
        drill: { migrations: Number(drillLedger[0]), latest: drillLedger[1] }, identical: ledgerOk },
    },
    limits: [
      "本演练证明：自管 Schema 结构+数据可从 dump 完整还原且逐表一致。",
      "不证明：Supabase 托管备份/PITR 保留周期（无 Management API 凭据，NOT_VERIFIED）。",
      "不证明：Storage 对象字节（mohen-private-originals）可还原；对象字节不在数据库 dump 内。",
      "不证明：生产库可原地恢复或可用于灾难切换；生产恢复仍须 Owner 授权。",
    ],
    verdict: pass ? "BACKUP_RESTORE_DRILL_PASS" : "BACKUP_RESTORE_DRILL_FAIL",
  };
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(evidence, null, 1) + "\n");
  console.log(JSON.stringify({ verdict: evidence.verdict, tables: prodTables.length,
    mismatched: mismatched.length, missing: missing.length, extra: extra.length,
    catalog_diff: Object.keys(catalogDiff).length, ledger_ok: ledgerOk,
    dump_bytes: dumpBytes.length, dump_sha256: evidence.export.sha256,
    evidence: path.relative(ROOT, OUT).replaceAll("\\", "/") }, null, 1));
  if (!pass) process.exitCode = 1;
}

main().catch(e => { console.error(e?.message ?? e); process.exitCode = 1; });
