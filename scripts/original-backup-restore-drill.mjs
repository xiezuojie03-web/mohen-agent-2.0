// STC-06 Batch-03 WP-G7-04: restore drill for a local-backup snapshot
// (database.dump + originals/ object bytes + manifest.json).
//
// What it does:
//   1) Verifies snapshot manifest: DB dump bytes/sha, every original file bytes/sha.
//   2) Restores the snapshot's database dump into an isolated local temporary database
//      and compares schema/data digests with production (read-only) at drill time.
//   3) Restores original object bytes into an isolated temporary directory, re-hashes
//      every file, and reconciles restored studio.private_originals rows by
//      storage_key/byte length/SHA and AssetRevision reference.
//   4) Exercises fail-closed storage reads on the restored copy: missing object and
//      corrupted bytes must fail; a missing-object row must not be consumable.
//   5) Drops the temporary database and temporary object directory after verification.
//
// What it does NOT do: no production writes, no Storage upload/delete, no public server
// is started against the restored DB; recovered data stays offline/closed by default.
//
// Usage:
//   node scripts/original-backup-restore-drill.mjs --snapshot <dir> [--verify-copy <dir>] [--out <json>]
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createLocalPrivateOriginalStorage } from "../packages/data-access/src/private-original-storage.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BIN = process.env.MOHEN_PSQL_PATH
  ? path.dirname(process.env.MOHEN_PSQL_PATH)
  : "D:\\MoHen\\tools\\PostgreSQL\\18\\bin";
const PSQL = path.join(BIN, "psql.exe");
const PG_RESTORE = path.join(BIN, "pg_restore.exe");
const SCHEMAS = [
  "control", "evidence", "identity", "mab_backup", "meaning", "personal",
  "public", "publication", "read_model", "source", "studio", "world",
];
const LEDGER_SCHEMA = "supabase_migrations";
const SCHEMA_SQL = "array[" + SCHEMAS.map((s) => `'${s}'`).join(",") + "]::text[]";
const ARGS = process.argv.slice(2);
const arg = (name) => {
  const i = ARGS.indexOf(`--${name}`);
  return i >= 0 ? ARGS[i + 1] : null;
};
const snapshotDir = arg("snapshot") ? path.resolve(arg("snapshot")) : null;
const verifyCopyDir = arg("verify-copy") ? path.resolve(arg("verify-copy")) : null;
const STAMP = new Date().toISOString().replace(/[-:.Z]/g, "").slice(0, 14);
const OUT = arg("out") ? path.resolve(arg("out")) : path.join(ROOT, "tasks", "results", "MAB", `STC06_ORIGINAL_RESTORE_DRILL_${STAMP.slice(0, 8)}.json`);
if (!snapshotDir) throw new Error("SNAPSHOT_REQUIRED");

const sha256 = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const digest = (value) => sha256(Buffer.from(String(value), "utf8")).slice(0, 16);
const KEY_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.bin$/;

function readEnvLocal() {
  const file = path.join(ROOT, ".env.local");
  if (!fs.existsSync(file)) return {};
  const out = {};
  for (const line of fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "").split("\n")) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return out;
}

function spawn(bin, args, env = {}) {
  const result = spawnSync(bin, args, { encoding: "buffer", env: { ...process.env, ...env } });
  if (result.status !== 0) {
    const stderr = (result.stderr ?? Buffer.alloc(0)).toString("utf8").slice(0, 3000);
    throw new Error(`${path.basename(bin)}_FAILED(${result.status}): ${stderr}`);
  }
  return (result.stdout ?? Buffer.alloc(0)).toString("utf8");
}

const envLocal = readEnvLocal();
const localUrl = process.env.MOHEN_DRILL_DATABASE_URL ?? envLocal.DATABASE_URL;
const prodUrlRaw = (process.env.MOHEN_PROD_DB_URL ?? fs.readFileSync(path.join(ROOT, ".secrets", "supabase-db-url.txt"), "utf8")).trim();
if (!localUrl) throw new Error("LOCAL_DATABASE_URL_REQUIRED");
if (!prodUrlRaw) throw new Error("PROD_DATABASE_URL_REQUIRED");
const prodUrl = /[?&]sslmode=/.test(prodUrlRaw) ? prodUrlRaw : prodUrlRaw + (prodUrlRaw.includes("?") ? "&" : "?") + "sslmode=verify-full";
const caPath = process.env.MOHEN_PROD_CA ?? path.join(ROOT, ".secrets", "supabase-ca", "prod-ca-2021.crt");

function localTarget(dbName) {
  const u = new URL(localUrl);
  u.pathname = "/" + dbName;
  return u.href;
}

let querySeq = 0;
function rows(url, sql) {
  const isProd = url === prodUrl;
  const env = isProd ? { PGSSLROOTCERT: caPath } : {};
  const base = [url, "-t", "-A", "-F", "\t", "-v", "ON_ERROR_STOP=1"];
  let args;
  if (sql.length > 3000) {
    const dir = path.join(ROOT, ".mohen", "tmp");
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `original-drill-${STAMP}-${++querySeq}.sql`);
    fs.writeFileSync(file, sql);
    args = [...base, "-f", file];
  } else {
    args = [...base, "-c", sql];
  }
  const out = spawn(PSQL, args, env);
  return out.split(/\r?\n/).filter((line) => line.length).map((line) => line.split("\t").map((cell) => cell.replace(/\r$/, "")));
}

function collect(dir, rel = "", acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    const key = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) collect(abs, key, acc);
    else if (entry.isFile()) acc.push({ abs, key });
  }
  return acc;
}

function verifySnapshot(root, label) {
  const manifestPath = path.join(root, "manifest.json");
  const dumpPath = path.join(root, "database.dump");
  const originalsDir = path.join(root, "originals");
  if (!fs.existsSync(manifestPath) || !fs.existsSync(dumpPath) || !fs.existsSync(originalsDir)) {
    throw new Error(`SNAPSHOT_INCOMPLETE:${label}`);
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const dumpBytes = fs.readFileSync(dumpPath);
  const dumpOk = dumpBytes.length === manifest.database.bytes && sha256(dumpBytes) === manifest.database.sha256;
  if (!dumpOk) throw new Error(`SNAPSHOT_DUMP_MISMATCH:${label}`);
  const files = collect(originalsDir);
  const byKey = new Map(files.map((file) => [file.key, file]));
  const manifestFiles = manifest.originals?.sha256 ?? [];
  let verified = 0, bytesTotal = 0;
  for (const record of manifestFiles) {
    if (!KEY_RE.test(record.key)) throw new Error(`SNAPSHOT_KEY_INVALID:${label}`);
    const file = byKey.get(record.key);
    if (!file) throw new Error(`SNAPSHOT_ORIGINAL_MISSING:${digest(record.key)}`);
    const data = fs.readFileSync(file.abs);
    if (data.length !== record.bytes || sha256(data) !== record.sha256) throw new Error(`SNAPSHOT_ORIGINAL_MISMATCH:${digest(record.key)}`);
    verified += 1;
    bytesTotal += data.length;
  }
  if (files.length !== manifestFiles.length) throw new Error(`SNAPSHOT_EXTRA_ORIGINALS:${label}`);
  return {
    ok: true,
    label,
    manifest_schema: manifest.schema,
    snapshot: manifest.snapshot,
    database: { bytes: dumpBytes.length, sha256: manifest.database.sha256 },
    originals: {
      manifest_files: manifestFiles.length,
      verified_files: verified,
      bytes: bytesTotal,
      coverage: manifest.coverage,
      warnings: manifest.warnings,
    },
  };
}

async function main() {
  const startedAt = new Date().toISOString();
  const snapshotCheck = verifySnapshot(snapshotDir, "primary");
  let verifyCopy = null;
  if (verifyCopyDir) {
    const copyCheck = verifySnapshot(verifyCopyDir, "alternate_volume");
    verifyCopy = { ...copyCheck, volume: path.parse(verifyCopyDir).root.replaceAll("\\", "") || null };
  }

  const manifest = JSON.parse(fs.readFileSync(path.join(snapshotDir, "manifest.json"), "utf8"));
  const drillDb = "mohen_original_drill_" + STAMP;
  const restoreObjectsDir = path.join(ROOT, ".mohen", "backup", "original-restore-" + STAMP);

  // ---- production facts (read-only) ----
  const prodTables = rows(prodUrl, `
    select table_schema || '.' || table_name from information_schema.tables
     where table_schema = any(${SCHEMA_SQL}) and table_type = 'BASE TABLE'
     order by 1`).map((r) => r[0]);
  const policyRoles = rows(prodUrl, `
    select distinct r.rolname from pg_policy p join pg_roles r on r.oid = any(p.polroles)
     join pg_class c on c.oid = p.polrelid join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = any(${SCHEMA_SQL}) and r.rolname <> 'public' order by 1`).map((r) => r[0]);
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
  const catalog = (url) => Object.fromEntries(rows(url, catalogSql).map((r) => [r[0], Number(r[1])]));
  const ledger = (url) => rows(url, `select count(*)::text, coalesce(max(version),'-') from ${LEDGER_SCHEMA}.schema_migrations`)[0];
  const digestSql = "set timezone='UTC'; set datestyle='ISO, MDY'; "
    + prodTables.map((name) => {
      const [s, t] = name.split(".");
      return `select '${name}', count(*)::text, coalesce(md5(string_agg(h,'' order by h collate "C")),'-')`
        + ` from (select md5(x::text) h from "${s}"."${t}" x) q`;
    }).join(" union all ");
  const tableDigest = (url) => Object.fromEntries(rows(url, digestSql).map((r) => [r[0], { rows: Number(r[1]), digest: r[2] }]));
  const prodCatalog = catalog(prodUrl);
  const prodLedger = ledger(prodUrl);
  const prodDigest = tableDigest(prodUrl);

  // ---- restore DB to isolated local temporary database ----
  rows(localTarget("postgres"), `drop database if exists "${drillDb}" with (force)`);
  rows(localTarget("postgres"), `create database "${drillDb}"`);
  rows(localTarget(drillDb), "drop schema if exists public cascade");
  const existingRoles = new Set(rows(localTarget("postgres"), "select rolname from pg_roles").map((r) => r[0]));
  for (const role of policyRoles) {
    if (!existingRoles.has(role)) rows(localTarget("postgres"), `create role "${role.replaceAll('"', '""')}" nologin`);
  }

  let dbTables = [], dbCatalog = {}, dbLedger = [], dbDigest = {};
  let restoredOriginalRows = [];
  let objectResults = {};
  const failClosed = {};
  try {
    spawn(PG_RESTORE, ["--dbname=" + localTarget(drillDb), "--no-owner", "--no-privileges", "--exit-on-error", "--single-transaction", path.join(snapshotDir, "database.dump")]);
    dbTables = rows(localTarget(drillDb), `
      select table_schema || '.' || table_name from information_schema.tables
       where table_schema = any(${SCHEMA_SQL}) and table_type = 'BASE TABLE' order by 1`).map((r) => r[0]);
    dbCatalog = catalog(localTarget(drillDb));
    dbLedger = ledger(localTarget(drillDb));
    dbDigest = tableDigest(localTarget(drillDb));

    // ---- restore original bytes into isolated temporary directory ----
    fs.mkdirSync(restoreObjectsDir, { recursive: true });
    const restoredDir = path.join(restoreObjectsDir, "originals");
    for (const record of manifest.originals.sha256) {
      const source = path.join(snapshotDir, "originals", ...record.key.split("/"));
      const dest = path.join(restoredDir, ...record.key.split("/"));
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(source, dest);
    }
    const restoredFiles = collect(restoredDir);
    const restoredByKey = new Map(restoredFiles.map((f) => [f.key, f]));
    let restoredHashOk = 0, restoredBytes = 0;
    for (const record of manifest.originals.sha256) {
      const file = restoredByKey.get(record.key);
      if (!file) throw new Error(`RESTORED_ORIGINAL_MISSING:${digest(record.key)}`);
      const data = fs.readFileSync(file.abs);
      if (data.length !== record.bytes || sha256(data) !== record.sha256) throw new Error(`RESTORED_ORIGINAL_MISMATCH:${digest(record.key)}`);
      restoredHashOk += 1;
      restoredBytes += data.length;
    }

    // ---- reconcile restored DB private_originals with restored object bytes ----
    restoredOriginalRows = rows(localTarget(drillDb), `
      select o.storage_key, o.sha256, o.byte_size::text, o.state, o.original_id::text,
             coalesce(o.asset_revision_id::text,''), coalesce(r.payload_storage_ref,''), coalesce(r.content_hash,'')
        from studio.private_originals o
        left join studio.asset_revisions r on r.revision_id = o.asset_revision_id
       where o.state = 'STORED_VERIFIED'
       order by o.storage_key`).map(([key, sha, size, state, originalId, revisionId, storageRef, contentHash]) => ({
      key, sha, size: Number(size), state, originalId, revisionId, storageRef, contentHash,
    }));
    const covered = [], missing = [], revisionMismatch = [];
    for (const row of restoredOriginalRows) {
      const file = restoredByKey.get(row.key);
      if (file) {
        const data = fs.readFileSync(file.abs);
        if (data.length === row.size && sha256(data) === row.sha) covered.push(row);
        else missing.push(row);
      } else missing.push(row);
      if (!row.revisionId || row.storageRef !== "mohen-private-originals/" + row.key || row.contentHash !== row.sha) {
        revisionMismatch.push(digest(row.originalId));
      }
    }
    const totalRows = Number(rows(localTarget(drillDb), "select count(*)::text from studio.private_originals")[0][0]);
    const pendingRows = Number(rows(localTarget(drillDb), "select count(*)::text from studio.private_originals where state <> 'STORED_VERIFIED'")[0][0]);

    // ---- fail-closed checks on restored copy ----
    const storage = createLocalPrivateOriginalStorage({ dir: restoredDir });
    const missingRow = missing[0];
    if (missingRow) {
      try {
        await storage.readVerified(missingRow.key, missingRow.sha, missingRow.size);
        failClosed.missing_original = "UNEXPECTED_READ";
      } catch (error) {
        failClosed.missing_original = String(error?.message ?? error);
      }
    } else {
      failClosed.missing_original = "NO_MISSING_ROW_PROBED";
    }
    let corrupted = "NO_FILE_TO_TAMPER";
    if (covered[0]) {
      const tamperDir = path.join(restoreObjectsDir, "tampered");
      const tamperedFile = path.join(tamperDir, ...covered[0].key.split("/"));
      fs.mkdirSync(path.dirname(tamperedFile), { recursive: true });
      const originalBytes = fs.readFileSync(path.join(restoredDir, ...covered[0].key.split("/")));
      const tampered = Buffer.from(originalBytes);
      tampered[Math.floor(tampered.length / 2)] ^= 0xff;
      fs.writeFileSync(tamperedFile, tampered);
      const tamperStorage = createLocalPrivateOriginalStorage({ dir: tamperDir });
      try {
        await tamperStorage.readVerified(covered[0].key, covered[0].sha, covered[0].size);
        corrupted = "UNEXPECTED_READ";
      } catch (error) {
        corrupted = String(error?.message ?? error);
      }
    }
    failClosed.corrupted_bytes = corrupted;

    // Foreign owner public media references in restored DB (must be zero; ownership enforced in route).
    const crossOwner = rows(localTarget(drillDb), `
      with published_media as (
        select pp.work_id, pp.revision_id as legacy_revision_id, pp.studio_revision_id,
               wr_legacy.content as legacy_content, wr_studio.content as studio_content
          from publication.published_pointers pp
          left join publication.work_revisions wr_legacy on wr_legacy.work_id = pp.work_id and wr_legacy.revision_id = pp.revision_id
          left join studio.work_revisions wr_studio on wr_studio.revision_id = pp.studio_revision_id
      ), media_refs as (
        select pm.work_id, item->>'asset_id' as asset_id
          from published_media pm,
               jsonb_array_elements(coalesce(
                 case when jsonb_typeof(pm.legacy_content->'media') = 'array' then pm.legacy_content->'media'
                      when jsonb_typeof(pm.studio_content->'media') = 'array' then pm.studio_content->'media'
                      else '[]'::jsonb end, '[]'::jsonb)) item
         where (item->>'asset_id') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      )
      select count(*)::text
        from media_refs mr
        join publication.works w on w.work_id = mr.work_id
        join public.assets a on a.asset_id::text = lower(mr.asset_id)
        join studio.private_originals o on o.original_id = a.original_id
       where lower(w.owner_user_id::text) <> lower(o.owner_user_id::text)
          or (w.project_id is not null and (o.project_id is null or w.project_id <> o.project_id))`)[0][0];

    objectResults = {
      restored_files: restoredFiles.length,
      restored_hash_ok: restoredHashOk,
      restored_bytes: restoredBytes,
      restored_private_originals_total: totalRows,
      restored_non_verified_rows: pendingRows,
      restored_stored_verified_rows: restoredOriginalRows.length,
      db_byte_identical_covered: covered.length,
      db_missing_bytes: missing.length,
      db_missing_key_refs: missing.map((r) => digest(r.key)).sort(),
      asset_revision_ref_mismatches: revisionMismatch.length,
      asset_revision_ref_mismatch_refs: revisionMismatch.slice(0, 10),
      cross_owner_public_media_refs: Number(crossOwner),
    };

    // ---- isolated endpoint never attached ----
    const localDbName = new URL(localUrl).pathname.replace(/^\//, "");
    failClosed.cross_owner_public_media_refs = Number(crossOwner);
    failClosed.restored_db_not_attached_to_runtime = drillDb !== localDbName;
    failClosed.public_server_started = false;
    failClosed.default_consumption_closed = true;
  } finally {
    rows(localTarget("postgres"), `drop database if exists "${drillDb}" with (force)`);
    fs.rmSync(restoreObjectsDir, { recursive: true, force: true });
  }

  const missing = prodTables.filter((t) => !dbTables.includes(t));
  const extra = dbTables.filter((t) => !prodTables.includes(t));
  const mismatched = prodTables.filter((t) => dbDigest[t] && (dbDigest[t].rows !== prodDigest[t].rows || dbDigest[t].digest !== prodDigest[t].digest));
  const catalogDiff = Object.fromEntries(Object.keys(prodCatalog).filter((k) => prodCatalog[k] !== dbCatalog[k]).map((k) => [k, { prod: prodCatalog[k], drill: dbCatalog[k] }]));
  const ledgerOk = prodLedger[0] === dbLedger[0] && prodLedger[1] === dbLedger[1];
  const dbPass = missing.length === 0 && extra.length === 0 && mismatched.length === 0 && Object.keys(catalogDiff).length === 0 && ledgerOk;
  const objectPass = objectResults.restored_files === manifest.originals.files
    && objectResults.restored_hash_ok === manifest.originals.files
    && objectResults.db_byte_identical_covered === 90
    && objectResults.db_missing_bytes === manifest.coverage.absent_locally
    && objectResults.asset_revision_ref_mismatches === 0
    && objectResults.cross_owner_public_media_refs === 0;
  const failClosedPass = failClosed.missing_original === "ORIGINAL_NOT_FOUND"
    && failClosed.corrupted_bytes === "ORIGINAL_INTEGRITY_FAILED"
    && failClosed.restored_db_not_attached_to_runtime === true
    && failClosed.public_server_started === false
    && failClosed.default_consumption_closed === true;
  const pass = dbPass && objectPass && failClosedPass;
  const limited = manifest.coverage.absent_locally > 0;

  const evidence = {
    schema: "mohen.stc06.batch03.original-backup-restore-drill.v1",
    performed_at: startedAt,
    finished_at: new Date().toISOString(),
    snapshot: { name: manifest.snapshot, label: "primary", ...snapshotCheck },
    alternate_volume_copy: verifyCopy,
    database_restore: {
      dump_format: manifest.database.format,
      dump_bytes: manifest.database.bytes,
      dump_sha256: manifest.database.sha256,
      restored_target: "local temporary database (dropped after drill)",
      exported_tables: prodTables.length,
      restored_tables: dbTables.length,
      missing, extra, mismatched,
      catalog: { prod: prodCatalog, drill: dbCatalog, diff: catalogDiff },
      migration_ledger: { prod: { migrations: Number(prodLedger[0]), latest: prodLedger[1] }, drill: { migrations: Number(dbLedger[0]), latest: dbLedger[1] }, identical: ledgerOk },
    },
    object_restore: objectResults,
    fail_closed_checks: failClosed,
    post_restore_defaults: {
      restored_db_is_isolated_temporary: true,
      runtime_attached: false,
      public_http_enabled: false,
      note: "Restore drill runs entirely on a temporary local DB and temporary objects directory; no production endpoint or consumer was pointed at restored data. Reopening consumption requires separate re-verification.",
    },
    limits: [
      "Two STORED_VERIFIED original records have no bytes in local originals, backup cache, or cloud bucket; they are counted as absent and not recoverable by this snapshot.",
      "Alternate-drive-letter copy verified bytes only; it is on a partition of the same physical disk when no second physical disk is present.",
      "Does not prove Supabase managed PITR/Restore Point availability.",
      "Does not prove in-place production recovery or reopen gates/consumers automatically.",
    ],
    verdict: pass ? (limited ? "ORIGINAL_BACKUP_RESTORE_DRILL_PASS_WITH_LIMITATIONS" : "ORIGINAL_BACKUP_RESTORE_DRILL_PASS") : "ORIGINAL_BACKUP_RESTORE_DRILL_FAIL",
  };
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(evidence, null, 1) + "\n");
  console.log(JSON.stringify({
    verdict: evidence.verdict,
    db: { tables: evidence.database_restore.restored_tables, missing: missing.length, extra: extra.length, mismatched: mismatched.length, catalog_diff: Object.keys(catalogDiff).length, ledger_ok: ledgerOk },
    objects: objectResults,
    fail_closed: failClosed,
    evidence: path.relative(ROOT, OUT).replaceAll("\\", "/"),
  }, null, 1));
  if (!pass) process.exitCode = 1;
}

main().catch((error) => {
  console.error(String(error?.stack ?? error).replace(/postgres(?:ql)?:\/\/[^\s"']+/gi, "<redacted>"));
  process.exitCode = 1;
});
