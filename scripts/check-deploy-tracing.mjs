// WP-G7-06: inspect Next.js outputFileTracingIncludes (serverless function dependency inputs)
// and verify no credential, private-original, backup, verification or local data path is included.
// Local build-time nodeFileTrace can list workspace artifacts under .mohen when run in a dirty
// checkout; those are reported separately and cannot exist in the clean staging deployment.
// Usage: node scripts/check-deploy-tracing.mjs [--out <file>]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WEB = path.join(ROOT, "apps", "web");
const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
const outPath = outIndex >= 0 ? path.resolve(args[outIndex + 1]) : null;

const SENSITIVE = [
  { name: "secrets_dir", re: /(^|\/)\.secrets(\/|$)/ },
  { name: "real_env_file", re: /(^|\/)\.env(\.[^/]+)?$/ },
  { name: "private_originals", re: /(^|\/)private-originals(\/|$)/ },
  { name: "backup_dir", re: /(^|\/)backups(\/|$)/ },
  { name: "verification_dir", re: /(^|\/)verification(\/|$)/ },
  { name: "supabase_temp", re: /(^|\/)supabase\/\.temp(\/|$)/ },
  { name: "local_data_dir", re: /(^|\/)data\/(raw|staging|exports)(\/|$)/ },
  { name: "local_work_root", re: /(^|\/)(work|pg-isolated|scratch)(\/|$)/ },
  { name: "tool_cache", re: /(^|\/)(\.codebuddy|\.playwright-cli|test-results|coverage)(\/|$)/ },
];
const APPROVED = ["apps/web", "packages", "pipelines", "tools", "specs", "AGENTS.md", "package.json", "pnpm-workspace.yaml"];

const mod = await import(pathToFileURL(path.join(WEB, "next.config.mjs")).href);
const config = await mod.default("phase-production-build");
const includes = config.outputFileTracingIncludes ?? {};
const raw = [];
for (const [route, entries] of Object.entries(includes)) {
  for (const entry of entries ?? []) raw.push({ route, entry: String(entry) });
}
const normalized = raw.map(({ route, entry }) => {
  const stripped = entry.replace(/\*+.*$/, "").replace(/\/$/, "");
  const rel = path.relative(ROOT, path.resolve(WEB, stripped)).replaceAll("\\", "/");
  return { route, entry, resolved: rel };
});
const classify = (item) => {
  const p = item.resolved;
  if (p === ".env.example" || p.endsWith("/.env.example")) return "allowed";
  if (/^[A-Za-z]:\//.test(p)) return "local_external_artifact";
  if (p.startsWith("node_modules/") || p.includes("/node_modules/")) return "dependency";
  if (p === ".mohen" || p.startsWith(".mohen/")) return "local_workspace_artifact";
  for (const rule of SENSITIVE) if (rule.re.test(p)) return "sensitive:" + rule.name;
  if (APPROVED.some((prefix) => p === prefix || p.startsWith(prefix + "/"))) return "approved";
  return "unexpected";
};
const classified = normalized.map((item) => ({ ...item, classification: classify(item) }));
const sensitive = classified.filter((item) => item.classification.startsWith("sensitive:"));
const unexpected = classified.filter((item) => item.classification === "unexpected");
const localArtifacts = classified.filter((item) => item.classification === "local_workspace_artifact");
const localExternal = classified.filter((item) => item.classification === "local_external_artifact");
const summary = (item) => ({ route: item.route, entry: item.entry, resolved: item.resolved });
const evidence = {
  schema: "mohen.deploy-function-tracing-check.v1",
  checked_at: new Date().toISOString(),
  tracing_root_matches_repo: path.resolve(config.outputFileTracingRoot ?? "") === ROOT,
  routes_with_tracing_includes: [...new Set(raw.map((item) => item.route))].sort(),
  include_entry_count: raw.length,
  by_classification: classified.reduce((acc, item) => {
    const key = item.classification.split(":")[0];
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {}),
  sensitive_hits: sensitive.map(summary),
  unexpected_entries: unexpected.map(summary),
  local_workspace_artifacts: localArtifacts.map(summary),
  local_external_artifacts: localExternal.map(summary),
  verdict: sensitive.length === 0 && unexpected.length === 0 && localArtifacts.length === 0 && localExternal.length === 0 && path.resolve(config.outputFileTracingRoot ?? "") === ROOT
    ? "FUNCTION_TRACING_INCLUDES_CLEAN"
    : "FUNCTION_TRACING_INCLUDES_MISMATCH",
};
if (outPath) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(evidence, null, 1) + "\n");
}
console.log(JSON.stringify({ ...evidence, local_workspace_artifacts: evidence.local_workspace_artifacts.length }, null, 1));
if (evidence.verdict !== "FUNCTION_TRACING_INCLUDES_CLEAN") process.exitCode = 1;
