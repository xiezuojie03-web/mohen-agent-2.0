// @mohen/data-access — node pg 只读客户端（serverless 消费层通道）
//
// 用途：前端 Agent / 视觉舞台在运行时消费 read_model 时，serverless 环境（如 vercel）
//       没有本地 psql 二进制、也访问不到本地 PG，需要走 node pg 直连 DATABASE_URL
//       （本地开发指向本机 PG，线上指向 Supabase 云端库）。
//
// 边界（与 psql 写路径分离）：
//   - 生产链（pipelines 写库 / DDL / 迁移）仍走 psql 二进制（index.mjs 的 run / runMany），
//     保持离线、确定性、零依赖、可复现；
//   - 本文件只提供【只读查询】通道，供消费层使用，不暴露任何写方法。
//
// 纪律：本文件不落盘密码、不回显密码、不写库；连接串只来自环境变量 DATABASE_URL。

import pg from "pg";
import { rootCertificates } from "node:tls";

let _pool = null;

/** 判断连接串是否指向本机（本机 PG 无需 SSL；远端如 Supabase 需 SSL） */
function isLocalHost(url) {
  return /@(127\.0\.0\.1|localhost)(:\d+)?\//.test(url);
}

/** 按连接串构建池配置（主库与专用身份连接共用同一 SSL/覆盖/池化规则）。 */
function buildPgPool(url, fallbackMax) {
  const local = isLocalHost(url);
  const connection = new URL(url);
  // Allow rotation without manually editing/escaping a connection URI.
  // 轮换覆盖值只作用于未内嵌密码的连接串；自带凭据的专用身份连接
  // （机器评审 mohen_gate_signer_m5_machine、producer、private worker 等）
  // 不得被主库覆盖值顶掉，否则部署内会以主库密码连专用身份导致认证失败。
  const passwordOverride = process.env.MOHEN_DATABASE_PASSWORD;
  if (passwordOverride !== undefined && connection.password === "") {
    if (passwordOverride.length === 0) throw new Error("MOHEN_DATABASE_PASSWORD 不能为空");
    connection.password = encodeURIComponent(passwordOverride);
  }
  // pg connection-string SSL flags can override the Pool ssl object.
  // Keep configured CA/client certificates, but never allow remote no-verify modes.
  let ssl = false;
  let sslnegotiation;
  if (!local) {
    connection.searchParams.set("sslmode", "verify-full");
    // Resolve existing certificate-file options with pg itself before removing
    // URL SSL flags: pg otherwise overwrites the explicit Pool SSL object.
    const parsed = new pg.Client({ connectionString: connection.toString() }).connectionParameters;
    ssl = typeof parsed.ssl === "object" ? parsed.ssl : {};
    ssl.rejectUnauthorized = true;
    const ca = process.env.MOHEN_DATABASE_CA_CERT;
    if (ca) ssl.ca = [...(Array.isArray(ssl.ca) ? ssl.ca : ssl.ca ? [ssl.ca] : rootCertificates), ca];
    sslnegotiation = parsed.sslnegotiation;
    for (const key of ["ssl", "sslmode", "sslcert", "sslkey", "sslrootcert", "uselibpqcompat", "sslnegotiation"]) {
      connection.searchParams.delete(key);
    }
  }
  // 连接预算：Supabase session 模式池化器对整项目只给很少的客户端数，
  // 而 serverless 每个实例各持一个池，池上限 5 会让少数几个热实例吃满预算，
  // 其余请求（含中间件的会话校验）全部拿不到连接并直接失败。
  // 因此远端默认每实例 2 条，并让空闲连接快速归还；本机开发不受此限。
  const maxClients = Number(process.env.MOHEN_PG_POOL_MAX ?? (local ? 5 : fallbackMax));
  return {
    connectionString: connection.toString(),
    max: Number.isFinite(maxClients) && maxClients > 0 ? maxClients : fallbackMax,
    idleTimeoutMillis: local ? 30_000 : 5_000,
    allowExitOnIdle: !local,
    // 池化器会主动关闭空闲连接；keepAlive 让本地 socket 及时感知。
    // 连接上限只有 2 条时排队是常态，超时必须给足（5 秒会把正常排队误判成失败），
    // 但也不能无限等待，避免请求挂死。
    keepAlive: true,
    keepAliveInitialDelayMillis: 2_000,
    connectionTimeoutMillis: Number(process.env.MOHEN_PG_CONNECT_TIMEOUT_MS ?? 15_000),
    // 远端（Supabase 等）强制 SSL；本机 PG 明文即可
    ssl,
    ...(sslnegotiation ? { sslnegotiation } : {}),
  };
}

/** 惰性单例 pg Pool（进程级复用，避免 serverless 每次冷启动连库开销） */
export function getNodePgPool() {
  if (_pool) return _pool;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL 未设置（serverless 消费层需显式注入）");
  _pool = new pg.Pool(buildPgPool(url, 2));
  return _pool;
}

let _machinePool = null;

/** 机器签发专用池：连接独立低权限登录 mohen_gate_signer_m5_machine
 *  （MOHEN_GATE_MACHINE_DATABASE_URL），不得复用主 DATABASE_URL 连接池。 */
export function getMachineGateSignerPool() {
  if (_machinePool) return _machinePool;
  const url = process.env.MOHEN_GATE_MACHINE_DATABASE_URL;
  if (!url) throw new Error("MOHEN_GATE_MACHINE_DATABASE_URL 未设置（机器签发需要独立签发登录）");
  _machinePool = new pg.Pool(buildPgPool(url, 1));
  return _machinePool;
}

// 对端（池化器）已断开但本地仍复用的连接、以及拿不到连接的瞬时失败：
// 只读路径重试一次即可恢复；写路径（pgRun）不重试，避免重复写。
const TRANSIENT_PG_ERROR = /ECONNRESET|ECONNREFUSED|ETIMEDOUT|EPIPE|Connection terminated|terminating connection|server closed the connection|timeout exceeded when trying to connect|Client has encountered a connection error/i;
const TRANSIENT_PG_CODE = new Set(["ECONNRESET", "ECONNREFUSED", "ETIMEDOUT", "EPIPE", "08003", "08006", "57P01"]);

function isTransientPgError(error) {
  if (!error) return false;
  if (TRANSIENT_PG_CODE.has(error.code)) return true;
  return TRANSIENT_PG_ERROR.test(String(error.message ?? ""));
}

/** 只读查询，返回对象数组（与 psql queryRows 的返回形状一致：header -> 字段名） */
export async function pgQueryRows(sql, params = []) {
  const pool = getNodePgPool();
  try {
    const { rows } = await pool.query(sql, params);
    return rows;
  } catch (error) {
    if (!isTransientPgError(error)) throw error;
    await new Promise((resolve) => setTimeout(resolve, 150));
    const { rows } = await pool.query(sql, params);
    return rows;
  }
}

/** 只读单值查询（首行首列） */
export async function pgQueryValue(sql, params = []) {
  const rows = await pgQueryRows(sql, params);
  if (!rows.length) return null;
  const first = rows[0];
  const k = Object.keys(first)[0];
  return first[k];
}

/** 写/DDL 执行（serverless 消费层写通道：注册、作品、审核等在线写入）。
 *  与 psql 写路径（index.mjs 的 run）等价；serverless 无 psql 二进制时由 run() 回退到此。
 *  复用同一连接池与 SSL 策略；参数为 $1..$n（由 index.mjs renderSqlToPg 转换而来）。 */
export async function pgRun(sql, params = []) {
  const pool = getNodePgPool();
  await pool.query(sql, params);
}

export default { getNodePgPool, getMachineGateSignerPool, pgQueryRows, pgQueryValue, pgRun };
