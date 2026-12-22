// WP-G7-06｜部署源包清单与回读比较（纯函数，无网络、无文件系统依赖，便于单测）。
import crypto from "node:crypto";

/** 允许进入 Vercel 源包的仓库路径（应用源代码、必要构建输入与 Function tracing 输入）。
 *  白名单是唯一上传边界：staging 只从精确提交的 git tree 复制这些路径，其他本地文件不进入 staging。 */
export const APPROVED_SOURCE_PATHS = Object.freeze([
  ".env.example",
  ".vercelignore",
  "AGENTS.md",
  "package.json",
  "pnpm-lock.yaml",
  "pnpm-workspace.yaml",
  "vercel.json",
  "apps/web",
  "packages",
  "pipelines",
  "tools",
  "specs",
]);

/** 禁止出现在部署源包或构建输出中的敏感/本地路径类别（路径以 / 分隔，大小写按原样）。 */
export const SENSITIVE_PATH_RULES = Object.freeze([
  { name: "secrets_dir", re: /(^|\/)\.secrets(\/|$)/ },
  { name: "real_env_file", re: /(^|\/)\.env(\.[^/]+)?$/ },
  { name: "local_work_dir", re: /(^|\/)(\.mohen|pg-isolated|scratch)(\/|$)/ },
  { name: "local_work_root", re: /(^|\/)work(\/|$)/ },
  { name: "private_originals", re: /(^|\/)private-originals(\/|$)/ },
  { name: "backup_dir", re: /(^|\/)backups(\/|$)/ },
  { name: "verification_dir", re: /(^|\/)verification(\/|$)/ },
  { name: "supabase_temp", re: /(^|\/)supabase\/\.temp(\/|$)/ },
  { name: "local_data_dir", re: /(^|\/)data\/(raw|staging|exports)(\/|$)/ },
  { name: "tool_cache", re: /(^|\/)(\.codebuddy|\.playwright-cli|test-results|coverage)(\/|$)/ },
  { name: "dependency_or_build_cache", re: /(^|\/)(node_modules|\.next|\.vercel)(\/|$)/ },
]);

const normalize = (value) => String(value).replaceAll("\\", "/").replace(/^\.\//, "");

/** 返回命中敏感规则的路径（.env.example 与 .env.example 形式的示例文件允许）。 */
export function findSensitivePaths(paths) {
  const hits = [];
  for (const raw of paths) {
    const path = normalize(raw);
    if (path === ".env.example" || path.endsWith("/.env.example")) continue;
    for (const rule of SENSITIVE_PATH_RULES) {
      if (rule.re.test(path)) {
        hits.push({ path, rule: rule.name });
        break;
      }
    }
  }
  return hits;
}

/** 校验 manifest 路径都在批准的上传白名单内。 */
export function findDisallowedSourcePaths(paths) {
  const allowedRoot = (path) =>
    APPROVED_SOURCE_PATHS.some((entry) => path === entry || path.startsWith(entry + "/"));
  return paths.map(normalize).filter((path) => !allowedRoot(path));
}

export const sha256Hex = (input) => crypto.createHash("sha256").update(input).digest("hex");

/** 由 [{path, bytes, sha256}] 生成稳定清单摘要（按路径字节序）。 */
export function manifestDigest(files) {
  const lines = [...files]
    .map((file) => ({ path: normalize(file.path), sha256: file.sha256 }))
    .sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0))
    .map((file) => file.path + "\0" + file.sha256 + "\n")
    .join("");
  return sha256Hex(lines);
}

export function buildManifest({ commit, files, createdAt = new Date().toISOString() }) {
  const normalized = files
    .map((file) => ({
      path: normalize(file.path),
      bytes: Number(file.bytes),
      sha256: String(file.sha256),
    }))
    .sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  return {
    schema: "mohen.deploy-source-manifest.v1",
    source_commit: commit,
    created_at: createdAt,
    allowlist: APPROVED_SOURCE_PATHS,
    file_count: normalized.length,
    total_bytes: normalized.reduce((sum, file) => sum + file.bytes, 0),
    digest: manifestDigest(normalized),
    files: normalized,
  };
}

const isBuildOutput = (path) =>
  path.startsWith("out/") || path.startsWith(".next/") || path.startsWith("functions/") ||
  path.startsWith("build/");

/** 比较 manifest 与 Vercel 部署文件树（完整路径列表）。
 *  Vercel 对 CLI 源包常以 `src/` 前缀呈现仓库根文件；若 manifest 命中该映射则按 `src/` 比较，
 *  否则按根目录比较；树中其余部分视为构建产物（单独计数）。 */
export function compareDeploymentFiles(manifestFiles, deploymentFiles) {
  const paths = deploymentFiles.map(normalize);
  const srcPrefixed = paths.filter((path) => path.startsWith("src/")).map((path) => path.slice(4));
  const manifestPaths = manifestFiles.map((file) => normalize(file.path));
  const useSrcPrefix =
    srcPrefixed.length > 0 && manifestPaths.some((path) => srcPrefixed.includes(path));
  const sourcePaths = useSrcPrefix
    ? srcPrefixed
    : paths.filter((path) => !isBuildOutput(path));
  const buildOutputs = useSrcPrefix
    ? paths.filter((path) => !path.startsWith("src/"))
    : paths.filter((path) => isBuildOutput(path));
  const manifestSet = new Set(manifestPaths);
  const sourceSet = new Set(sourcePaths);
  return {
    mapping: useSrcPrefix ? "src_prefix" : "root",
    missing: manifestPaths.filter((path) => !sourceSet.has(path)).sort(),
    extra: sourcePaths.filter((path) => !manifestSet.has(path)).sort(),
    source_file_count: sourcePaths.length,
    build_output_count: buildOutputs.length,
    sensitive_hits: findSensitivePaths(paths),
  };
}
