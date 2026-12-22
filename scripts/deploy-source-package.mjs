// WP-G7-06: clean isolated staging source package for Vercel CLI deployments.
// Usage:
//   node scripts/deploy-source-package.mjs prepare --commit <sha> [--staging <dir>] [--manifest <file>]
//   node scripts/deploy-source-package.mjs inspect-dry --manifest <file> --dry-json <file>
//   node scripts/deploy-source-package.mjs verify-deployment --manifest <file> --deployment <id> [--alias <host>] [--out <file>]
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  APPROVED_SOURCE_PATHS,
  buildManifest,
  compareDeploymentFiles,
  findDisallowedSourcePaths,
  findSensitivePaths,
  sha256Hex,
} from "./lib/deploy-source-package.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const command = args[0];
const option = (name, fallback = null) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : fallback;
};
const print = (value) => console.log(JSON.stringify(value, null, 1));

function fail(message, code = 1) {
  console.error(message);
  process.exit(code);
}

function git(gitArgs) {
  const result = spawnSync("git", gitArgs, { cwd: ROOT, encoding: "utf8", maxBuffer: 1024 * 1024 * 128 });
  if (result.status !== 0) fail(`GIT_FAILED(${result.status}): ${String(result.stderr ?? "").slice(0, 800)}`);
  return result.stdout;
}

function walkFiles(dir, rel = "", out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    const key = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) walkFiles(abs, key, out);
    else if (entry.isFile()) out.push({ abs, path: key });
  }
  return out;
}

function prepare() {
  const commit = git(["rev-parse", `${option("commit", "HEAD")}^{commit}`]).trim();
  const stage = path.resolve(option("staging", path.join(ROOT, ".mohen", "deploy", "staging", commit.slice(0, 12))));
  const allowedRoot = path.join(ROOT, ".mohen", "deploy");
  const relative = path.relative(allowedRoot, stage);
  if (relative.startsWith("..") || path.isAbsolute(relative)) fail("STAGING_MUST_BE_UNDER_.MOHEN_DEPLOY");
  fs.rmSync(stage, { recursive: true, force: true });
  fs.mkdirSync(stage, { recursive: true });
  const tarFile = `${stage}.tar`;
  git(["archive", "--format=tar", `--output=${tarFile}`, commit, "--", ...APPROVED_SOURCE_PATHS]);
  const relTar = path.relative(ROOT, tarFile).replaceAll("\\", "/");
  const relStage = path.relative(ROOT, stage).replaceAll("\\", "/");
  const extract = spawnSync("tar", ["-xf", relTar, "-C", relStage], { cwd: ROOT, encoding: "utf8" });
  fs.rmSync(tarFile, { force: true });
  if (extract.status !== 0) fail(`TAR_FAILED(${extract.status}): ${String(extract.stderr ?? "").slice(0, 800)}`);
  const files = walkFiles(stage).map((entry) => {
    const bytes = fs.readFileSync(entry.abs);
    return { path: entry.path, bytes: bytes.length, sha256: sha256Hex(bytes) };
  });
  const manifest = buildManifest({ commit, files });
  const disallowed = findDisallowedSourcePaths(files.map((file) => file.path));
  const sensitive = findSensitivePaths(files.map((file) => file.path));
  const manifestPath = path.resolve(option("manifest", path.join(ROOT, ".mohen", "deploy", `manifest-${commit.slice(0, 12)}.json`)));
  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
  fs.writeFileSync(manifestPath, JSON.stringify({ manifest, checks: { disallowed, sensitive } }, null, 1));
  if (disallowed.length || sensitive.length) {
    print({ stage: path.relative(ROOT, stage).replaceAll("\\", "/"), disallowed, sensitive });
    fail("STAGING_CONTAINS_DISALLOWED_FILES");
  }
  print({
    prepared: true,
    stage: path.relative(ROOT, stage).replaceAll("\\", "/"),
    manifest: path.relative(ROOT, manifestPath).replaceAll("\\", "/"),
    source_commit: commit,
    file_count: manifest.file_count,
    total_bytes: manifest.total_bytes,
    digest: manifest.digest,
    allowlist: APPROVED_SOURCE_PATHS,
    disallowed: 0,
    sensitive: 0,
  });
}

function loadManifest() {
  const manifestPath = path.resolve(option("manifest", ""));
  if (!option("manifest") || !fs.existsSync(manifestPath)) fail("MANIFEST_REQUIRED");
  const parsed = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  return { manifest: parsed.manifest ?? parsed, manifestPath };
}

function inspectDry() {
  const { manifest } = loadManifest();
  const dryPath = path.resolve(option("dry-json", ""));
  if (!option("dry-json") || !fs.existsSync(dryPath)) fail("DRY_JSON_REQUIRED");
  const dry = JSON.parse(fs.readFileSync(dryPath, "utf8"));
  const planned = (dry.files ?? []).map((file) => String(file.path).replaceAll("\\", "/").replace(/^\.\//, ""));
  const manifestPaths = manifest.files.map((file) => file.path);
  const plannedSet = new Set(planned);
  const manifestSet = new Set(manifestPaths);
  const missing = manifestPaths.filter((file) => !plannedSet.has(file));
  const extra = planned.filter((file) => !manifestSet.has(file));
  const sensitive = findSensitivePaths(planned);
  const ok = missing.length === 0 && extra.length === 0 && sensitive.length === 0 && planned.length === (dry.fileCount ?? planned.length);
  print({
    source_commit: manifest.source_commit,
    manifest_files: manifestPaths.length,
    dry_file_count: dry.fileCount ?? planned.length,
    planned_files: planned.length,
    missing_in_plan: missing.slice(0, 20),
    extra_in_plan: extra.slice(0, 20),
    sensitive_in_plan: sensitive.slice(0, 20),
    verdict: ok ? "DRY_INSPECT_MATCH" : "DRY_INSPECT_MISMATCH",
  });
  if (!ok) process.exitCode = 1;
}

async function vercelApi(token, apiPath) {
  const response = await fetch(`https://api.vercel.com${apiPath}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) fail(`VERCEL_API_FAILED_${response.status} ${apiPath}`);
  return response.json();
}

function flattenTree(tree, prefix = "", out = []) {
  for (const node of tree) {
    const next = prefix ? `${prefix}/${node.name}` : String(node.name);
    if (node.type === "directory" || Array.isArray(node.children)) flattenTree(node.children ?? [], next, out);
    else out.push(next.replaceAll("\\", "/"));
  }
  return out;
}

async function verifyDeployment() {
  const { manifest } = loadManifest();
  const token = process.env.VERCEL_TOKEN;
  if (!token) fail("VERCEL_TOKEN_REQUIRED");
  let orgId = process.env.VERCEL_ORG_ID;
  let projectId = process.env.VERCEL_PROJECT_ID;
  if ((!orgId || !projectId) && fs.existsSync(path.join(ROOT, ".vercel", "project.json"))) {
    const project = JSON.parse(fs.readFileSync(path.join(ROOT, ".vercel", "project.json"), "utf8"));
    orgId = orgId ?? project.orgId;
    projectId = projectId ?? project.projectId;
  }
  if (!orgId || !projectId) fail("VERCEL_PROJECT_IDENTITY_REQUIRED");
  const deploymentId = option("deployment");
  if (!deploymentId) fail("DEPLOYMENT_ID_REQUIRED");
  const alias = option("alias", "mohen-agent-2-0.vercel.app");

  const deployment = await vercelApi(token, `/v6/deployments/${encodeURIComponent(deploymentId)}?teamId=${encodeURIComponent(orgId)}`);
  const rawTree = await vercelApi(token, `/v6/deployments/${encodeURIComponent(deploymentId)}/files?teamId=${encodeURIComponent(orgId)}`);
  const tree = flattenTree(Array.isArray(rawTree) ? rawTree : rawTree.files ?? []);
  const compare = compareDeploymentFiles(manifest.files, tree);
  const aliases = await vercelApi(token, `/v4/aliases?projectId=${encodeURIComponent(projectId)}&teamId=${encodeURIComponent(orgId)}&limit=100`);
  const aliasRows = (aliases.aliases ?? []).filter((row) => row.alias === alias);
  const aliasBound = aliasRows.length === 1 && aliasRows[0].deploymentId === deployment.id;
  const checks = {
    ready: deployment.readyState === "READY",
    commit_matches: deployment.meta?.githubCommitSha === manifest.source_commit,
    source_files_exact: compare.missing.length === 0 && compare.extra.length === 0,
    sensitive_zero: compare.sensitive_hits.length === 0,
    alias_bound: aliasBound,
  };
  const verdict = Object.values(checks).every(Boolean) ? "DEPLOY_SOURCE_VERIFIED" : "DEPLOY_SOURCE_MISMATCH";
  const evidence = {
    schema: "mohen.deploy-source-verification.v1",
    verified_at: new Date().toISOString(),
    project_id: projectId,
    deployment_id: deployment.id,
    deployment_url: deployment.url,
    ready_state: deployment.readyState,
    source: deployment.source,
    target: deployment.target,
    deployment_commit_meta: {
      githubCommitSha: deployment.meta?.githubCommitSha ?? null,
      githubCommitRef: deployment.meta?.githubCommitRef ?? null,
    },
    manifest: {
      source_commit: manifest.source_commit,
      file_count: manifest.file_count,
      total_bytes: manifest.total_bytes,
      digest: manifest.digest,
    },
    deployment_tree: {
      total_files: tree.length,
      mapping: compare.mapping,
      source_file_count: compare.source_file_count,
      build_output_count: compare.build_output_count,
      missing: compare.missing.slice(0, 50),
      extra: compare.extra.slice(0, 50),
      missing_count: compare.missing.length,
      extra_count: compare.extra.length,
      sensitive_hits: compare.sensitive_hits,
    },
    aliases: { alias, bound: aliasBound, rows: aliasRows.map((row) => ({ alias: row.alias, deploymentId: row.deploymentId })) },
    checks,
    verdict,
  };
  if (option("out")) {
    const outPath = path.resolve(option("out"));
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(evidence, null, 1) + "\n");
  }
  print(evidence);
  if (verdict !== "DEPLOY_SOURCE_VERIFIED") process.exitCode = 1;
}

async function main() {
  if (command === "prepare") return prepare();
  if (command === "inspect-dry") return inspectDry();
  if (command === "verify-deployment") return verifyDeployment();
  fail("UNKNOWN_COMMAND");
}

main().catch((error) => fail(`FAILED: ${String(error?.message ?? error).slice(0, 800)}`));
