// @mohen/data-access — 唯一 DB 访问层（OWNERSHIP_MAP：pipelines 通过它读写 PG，禁 UI 逻辑）。
//
// 本地优先设计：通过 psql 二进制驱动 PostgreSQL，零运行时 npm 依赖，可在离线环境复现。
// 安全：所有用户值经安全转义后渲染进临时 SQL 文件（UTF-8），以 psql -f 执行，
//       绝不把外部值拼进命令行参数（避免中文/JSON 触发多字节编码错误，也防注入）。
//
// 连接：本机安全环境 .env.local（gitignored）中的 DATABASE_URL；密码仅用于进程内 PGPASSWORD，
//       不回显、不落盘、不提交。临时 SQL 文件不含任何密码。

import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { pgQueryRows, pgQueryValue, pgRun } from "./node-pg-client.mjs";

const execFileP = promisify(execFile);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PROJECT_ROOT = path.resolve(__dirname, "..", "..", ".."); // packages/data-access/src -> 仓库根

// psql 二进制路径：环境变量优先，否则默认本地 PG 18。
export const PSQL_PATH =
  process.env.MOHEN_PSQL_PATH ||
  "D:\\MoHen\\tools\\PostgreSQL\\18\\bin\\psql.exe";

// 加载本机安全环境 .env.local / .env（不回显、不提交）。已存在的 env 不覆盖。
function loadDotEnv() {
  for (const name of [".env.local", ".env"]) {
    const p = path.join(PROJECT_ROOT, name);
    if (!fs.existsSync(p)) continue;
    const text = fs.readFileSync(p, "utf8").replace(/^﻿/, ""); // 容忍 UTF-8 BOM
    for (const line of text.split("\n")) {
      const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (!m) continue;
      const k = m[1];
      const v = m[2].replace(/^["']|["']$/g, "");
      if (process.env[k] === undefined) process.env[k] = v;
    }
  }
}
loadDotEnv();

// 解析 postgresql://user:pass@host:port/db
function parseDatabaseUrl(url) {
  const m = url.match(
    /^postgresql:\/\/([^:]+):([^@]+)@([^:/]+)(?::(\d+))?\/(\S+)$/
  );
  if (!m) throw new Error("无法解析 DATABASE_URL");
  return {
    user: m[1],
    password: m[2],
    host: m[3],
    port: m[4] || "5432",
    db: m[5],
  };
}

let _conn = null;
export function getConnection() {
  if (!_conn) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL 未设置（本机 .env.local）");
    _conn = parseDatabaseUrl(url);
  }
  return _conn;
}

// 将 :'name' 占位替换为安全转义后的 SQL 字符串字面量（自动双写单引号、转义反斜杠）。
// 仅匹配带引号的 :'name'，避免与 ::int / ::jsonb 等类型转换语法冲突。
//
// ★ 必须使用 E'' 前缀（TASK-0008 修复）★
//   本函数把反斜杠转义为 `\\`。该转义**只在转义字符串（E''）中才成立**：
//     - standard_conforming_strings = off  → 普通 '' 也解释反斜杠，转义生效；
//     - standard_conforming_strings = on   → 普通 '' 里反斜杠是**字面量**，
//       于是 `\\` 原样入库 —— 即把 1 个反斜杠写成了 2 个（静默数据失真）。
//   本机实测该参数为 **on**（PostgreSQL 18.6 默认），因此修复前：
//     · 任何含反斜杠的值（Windows 路径 raw_path、JSON 里的 \" 等）都被双写；
//     · 更严重的是含 `"` 的 JSON 文本会被写成 `\\"`，JSON 解析时
//       `\\`=字面反斜杠 + `"`=字符串结束 → jsonb 报 “Token ... is invalid” 而**整条写入失败**。
//   加 E 前缀后，反斜杠转义在两种设置下都成立，行为不再依赖服务端会话参数。
function renderSql(sql, params) {
  if (!params) return sql;
  // 占位符名只允许标识符：否则字面量末尾的冒号引号（如 'user:' || :'actor'）会被
  // 贪婪匹配吞成一个占位符，生成损坏的 SQL 并造成参数个数不符。
  return sql.replace(/:'([A-Za-z_][A-Za-z0-9_]*)'/g, (_m, name) => {
    const v = params[name];
    if (v === null || v === undefined) return "NULL";
    return `E'${String(v).replace(/\\/g, "\\\\").replace(/'/g, "''")}'`;
  });
}

function psqlEnv() {
  const c = getConnection();
  return { ...process.env, PGPASSWORD: c.password, PGCLIENTENCODING: "UTF8" };
}

// 渲染 SQL → 临时文件（UTF-8 无 BOM）→ psql -f 执行。临时文件不含密码，执行后删除。
async function execSql(sql, params, extra) {
  const c = getConnection();
  const rendered = renderSql(sql, params);
  const tmp = path.join(os.tmpdir(), `mohen-${crypto.randomBytes(4).toString("hex")}.sql`);
  fs.writeFileSync(tmp, rendered, { encoding: "utf8" });
  try {
    const args = [
      "-h",
      c.host,
      "-p",
      c.port,
      "-U",
      c.user,
      "-d",
      c.db,
      "-v",
      "ON_ERROR_STOP=1",
    ];
    if (extra) args.push(...extra);
    args.push("-f", tmp);
    return await execFileP(PSQL_PATH, args, {
      env: psqlEnv(),
      maxBuffer: 128 * 1024 * 1024,
    });
  } finally {
    try {
      fs.unlinkSync(tmp);
    } catch {
      /* 忽略清理失败 */
    }
  }
}

// 执行写/DDL（可含 begin/commit）。
// 后端选择与 queryRows 一致：本机存在 psql → psql（生产链，离线确定性）；
// serverless（vercel）无 psql → node pg 直连写（消费层在线写入）。
export async function run(sql, params) {
  const driver = process.env.MOHEN_DB_DRIVER;
  const usePg = driver === "pg" || (driver !== "psql" && !fs.existsSync(PSQL_PATH));
  if (usePg) {
    const { sql: pgSql, params: pgParams } = renderSqlToPg(sql, params);
    await pgRun(pgSql, pgParams);
    return true;
  }
  await execSql(sql, params);
  return true;
}

// 批量执行：把多条语句渲染后拼进同一个临时文件，一次 psql 调用完成。
// 用途：审计/队列等成百上千行写入时避免逐条起进程（逐条会因进程开销超时）。
export async function runMany(items) {
  if (!items.length) return 0;
  const parts = items.map((it) =>
    typeof it === "string" ? it : renderSql(it.sql, it.params)
  );
  await execSql(parts.join(";\n") + ";", null);
  return items.length;
}

// 把 :'name' 占位符转 node pg 的 $n 参数化（读路径切 node pg 时使用）。
// 只匹配带引号的 :'name'，避免与 ::int / ::jsonb 类型转换语法冲突。
// STC-06 Wave-1：导出供隔离库行为测试以真实 renderSqlToPg 转换后执行，锁定 SQL 注释语法。
export function renderSqlToPg(sql, params) {
  const pgParams = [];
  let i = 0;
  // 与 renderSql 同口径：占位符名只允许标识符，避免 'user:' || :'actor' 里的冒号引号
  // 被贪婪匹配成伪占位符（否则占位符数会少于参数数，prepared statement 直接报错）。
  const pgSql = sql.replace(/:'([A-Za-z_][A-Za-z0-9_]*)'/g, (_m, name) => {
    pgParams.push(params && name in params ? params[name] : null);
    i += 1;
    return `$${i}`;
  });
  return { sql: pgSql, params: pgParams };
}

// 执行查询并返回对象数组。
// 后端选择（MOHEN_DB_DRIVER 显式优先，否则自动）：
//   - "psql" 或本机存在 psql 二进制 → psql --csv（生产链 / 本地开发，离线确定性）；
//   - "pg"  或 psql 不存在（serverless 如 vercel）→ node pg（DATABASE_URL 直连，供消费层）。
export async function queryRows(sql, params) {
  const driver = process.env.MOHEN_DB_DRIVER;
  const usePg = driver === "pg" || (driver !== "psql" && !fs.existsSync(PSQL_PATH));
  if (!usePg) {
    const { stdout } = await execSql(sql, params, [
      "--quiet",
      "--csv",
      "-P",
      "footer=off",
      "-P",
      "pager=off",
    ]);
    return parseCsv(stdout);
  }
  const { sql: pgSql, params: pgParams } = renderSqlToPg(sql, params);
  return pgQueryRows(pgSql, pgParams);
}

// 单值查询（首行首列）。
export async function queryValue(sql, params) {
  const rows = await queryRows(sql, params);
  if (!rows.length) return null;
  const first = rows[0];
  const k = Object.keys(first)[0];
  return first[k];
}

// 极简 RFC4180 CSV 解析（含引号转义、内嵌逗号/换行）。
function parseCsv(text) {
  const rows = [];
  let field = "";
  let row = [];
  let inQuotes = false;
  let i = 0;
  const s = text;
  while (i < s.length) {
    const ch = s[i];
    if (inQuotes) {
      if (ch === '"') {
        if (s[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i++;
        continue;
      }
      field += ch;
      i++;
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
      i++;
      continue;
    }
    if (ch === ",") {
      row.push(field);
      field = "";
      i++;
      continue;
    }
    if (ch === "\r") {
      i++;
      continue;
    }
    if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      i++;
      continue;
    }
    field += ch;
    i++;
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  if (rows.length && rows[rows.length - 1].length === 1 && rows[rows.length - 1][0] === "")
    rows.pop();
  if (!rows.length) return [];
  const header = rows[0];
  const out = [];
  for (let r = 1; r < rows.length; r++) {
    const o = {};
    for (let c = 0; c < header.length; c++) o[header[c]] = rows[r][c];
    out.push(o);
  }
  return out;
}

export default {
  getConnection,
  run,
  runMany,
  queryRows,
  queryValue,
  PSQL_PATH,
  PROJECT_ROOT,
};

export { createImportedMaterialRepository } from './imported-material-repository.mjs';
export { createNotificationRepository } from './notification-repository.mjs';
// G1 Principal / Account 映射（B3 V1.15 §11.7.2）。
export {
  createPersonalIdentityRepository,
  PERSONAL_IDENTITY_ERRORS,
} from './personal-identity-repository.mjs';
// G2 PersonalDataGrant 授权对象、状态机与追加式审计（B3 V1.15 §11.7.3）。
export {
  createPersonalGrantRepository,
  PERSONAL_GRANT_REASONS,
} from './personal-grant-repository.mjs';
// G3 个人对象 PersonalSave/Collection/ActionNote/Tag（B3 V1.15 §11.7.4）。
export {
  createPersonalObjectsRepository,
  PERSONAL_OBJECT_REASONS,
} from './personal-objects-repository.mjs';
// G6 Studio→Personal 引用/复制与个人副本（B3 §11.7.14 / XWK-007 / XWK-018）。
export {
  createStudioPersonalRepository,
  STUDIO_SOURCE_KINDS,
} from './studio-personal-repository.mjs';
// MOH-005/PD-03 账号级偏好（B3 §11.7.12）。
export {
  createPersonalPreferencesRepository,
  PERSONAL_PREFERENCE_REASONS,
  ACCOUNT_PREFERENCE_DEFAULTS,
  ACCOUNT_PREFERENCE_MUTABLE_PROMPT_TYPES,
  ACCOUNT_PREFERENCE_MANDATORY_PROMPT_TYPES,
} from './personal-preferences-repository.mjs';
// PER-022/PER-023（PD-02/PD-08）个人数据导出与删除（B3 §11.7.13）。
export {
  createPersonalExportRepository,
  PERSONAL_EXPORT_REASONS,
} from './personal-export-repository.mjs';
export {
  PERSONAL_DATA_RIGHTS_POLICY_VERSION,
  PERSONAL_EXPORT_CATEGORIES,
  PERSONAL_EXPORT_CATEGORY_KEYS,
  PERSONAL_EXPORT_EXCLUSIONS,
  PERSONAL_EXPORT_UNAVAILABLE_CATEGORIES,
  PERSONAL_EXPORT_VALIDITY_DAYS,
  PERSONAL_EXPORT_SCHEMA_VERSION,
  PERSONAL_EXPORT_MAX_PACKAGE_BYTES,
  buildExportPackage,
  normalizeExportCategories,
  canonicalJson,
  sha256Hex,
  digestOf,
  toCsv,
} from './personal-export-package.mjs';
export { buildZip, crc32 } from './personal-export-zip.mjs';
export {
  createPersonalDeletionRepository,
  PERSONAL_DELETION_REASONS,
} from './personal-deletion-repository.mjs';
// P-03 个人体验：兴趣脉络 / 继续体验 Resume / 我的旅程（B3 V1.72 §11.7.11）。
export {
  createPersonalExperienceRepository,
  PERSONAL_EXPERIENCE_REASONS,
  PERSONAL_INTEREST_TOPIC_STATUSES,
  PERSONAL_CANDIDATE_DECISIONS,
  PERSONAL_CANDIDATE_STATUSES,
  PERSONAL_RESUME_SOURCE_SURFACES,
  PERSONAL_RESUME_READY_SURFACES,
  PERSONAL_RESUME_STATUSES,
  PERSONAL_JOURNEY_STATUSES,
  PERSONAL_JOURNEY_COMMANDS,
  PERSONAL_JOURNEY_EDGE_TYPES,
  emptyJourneyState,
  isValidReturnAnchor,
  isValidTypedRef,
  isPlainJsonEnvelope,
  isValidJourneyCheckpoint,
  isValidWatchCheckpoint,
  resolveWatchResumeCheckpoint,
} from './personal-experience-repository.mjs';
export {
  createWatchSessionRepository,
  WATCH_PLAYHEAD_UNITS,
  WATCH_DEFAULT_DEVICE_SCOPE,
  WATCH_DEVICE_SCOPE_RE,
  WATCH_CHAPTER_REF_MAX,
  validWatchPlayhead,
} from './watch-session-repository.mjs';
export { createHistoricalSpaceEvidenceRepository, classifyHistoricalSpaceEvidence, summarizeHistoricalSpaceEvidence } from './historical-space-evidence-repository.mjs';
export { getNodePgPool, getMachineGateSignerPool } from './node-pg-client.mjs';
export { createGateAuthorityRepository } from './gate-authority-repository.mjs';
export { createStudioAssetRepository } from './studio-asset-repository.mjs';
// Shared trusted app transaction: SET LOCAL mohen_app_runtime, verify signed session.
export {createAppTransaction} from './app-transaction.mjs';

export { createPrivateOriginalRepository, createPrivateOriginalWorkflow } from './private-original-repository.mjs';

export { createPrivateOriginalStorage, createLocalPrivateOriginalStorage, MAX_ORIGINAL_BYTES } from './private-original-storage.mjs';
export { createEvidenceBridgeRepository } from './evidence-bridge-repository.mjs';
export { createReadModelRepository, assertQualificationContext } from './read-model-repository.mjs';
export { createPrivateOriginalSourceVerifier } from './private-original-source-binding.mjs';
export { createPrivateTextReadingRepository } from './private-text-reading-repository.mjs';
export { createPrivateScannedPageReadingRepository } from './private-scanned-page-reading-repository.mjs';
export { createPrivateSourceRegistrationRepository } from './private-source-registration-repository.mjs';
export { createPrivateCandidateRepository } from './private-candidate-repository.mjs';
// D00-C1：Y01 来源需求回执与 Y07 获取方法目录/尝试日志的唯一写入口。
export {
  createSourceDiscoveryRepository, assertRightsActions, RESULT_STATES, METHOD_STATES,
} from './source-discovery-repository.mjs';
export { createStudioDelegationRepository } from './studio-delegation-repository.mjs';
export {assessStudioReceiptCandidates} from './studio-candidate-assessment.mjs';

export {createStudioExecutionRepository} from './studio-execution-repository.mjs';
export {createCloudControlPort} from './cloud-control.mjs';
export {createStudioCandidateReceiver} from './studio-receive-candidate.mjs';
export {createWorkQualificationReader,workContentDigest} from './work-qualification-reader.mjs';

// CP2-A：唯一权利动作词典与判定器（QR-04/QR-05）。
export {
  RIGHTS_ACTIONS,RIGHTS_VALUES,RIGHTS_ACTION_ALIASES,G0_REQUIRED_ACTIONS,G0_RETAIN_ACTION,CONSUMER_ACTIONS,
  canonicalRightsAction,canonicalRightsValue,normalizeRightsSnapshot,
  decideRightsAction,decideRightsActions,evaluateG0Rights,assertRightsActionsAllowed,
} from './rights-actions.mjs';
