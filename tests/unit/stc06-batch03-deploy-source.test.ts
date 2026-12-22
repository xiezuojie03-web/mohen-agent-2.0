import { describe, expect, it } from "vitest";
import {
  APPROVED_SOURCE_PATHS,
  buildManifest,
  compareDeploymentFiles,
  findDisallowedSourcePaths,
  findSensitivePaths,
  manifestDigest,
  sha256Hex,
} from "../../scripts/lib/deploy-source-package.mjs";

describe("STC-06 Batch-03 WP-G7-06 deploy source manifest", () => {
  it("flags every sensitive and local path class and allows .env.example", () => {
    const hits = findSensitivePaths([
      "src/.secrets/supabase-db-url.txt",
      "src/.env",
      "src/.env.production",
      "src/media/private-originals/a.bin",
      "src/work/private-originals/a.bin",
      "src/tasks/results/MAB/backups/L0.dump",
      "src/verification/out.txt",
      "src/supabase/.temp/cli-latest",
      "src/data/raw/a.json",
      "src/.codebuddy/preview.png",
      "src/apps/web/node_modules/x.js",
      "src/.mohen/tool.mjs",
    ]).map((hit) => hit.rule);
    expect(hits).toEqual(expect.arrayContaining([
      "secrets_dir", "real_env_file", "local_work_root", "private_originals",
      "backup_dir", "verification_dir", "supabase_temp", "local_data_dir",
      "tool_cache", "dependency_or_build_cache", "local_work_dir",
    ]));
    expect(findSensitivePaths(["src/.env.example", "src/apps/web/app/api/route.ts"])).toEqual([]);
  });

  it("keeps only allowlisted roots in the staging manifest", () => {
    expect(APPROVED_SOURCE_PATHS).toContain("apps/web");
    expect(findDisallowedSourcePaths(["apps/web/package.json", "packages/a/src/x.mjs", "AGENTS.md"])).toEqual([]);
    expect(findDisallowedSourcePaths(["tasks/results/x.json", "tests/unit/x.test.ts", "../outside"])).toEqual([
      "tasks/results/x.json", "tests/unit/x.test.ts", "../outside",
    ]);
  });

  it("builds a deterministic manifest digest sorted by path", () => {
    const files = [
      { path: "b.txt", bytes: 1, sha256: sha256Hex("b") },
      { path: "a.txt", bytes: 1, sha256: sha256Hex("a") },
    ];
    const manifest = buildManifest({ commit: "abc123", files, createdAt: "2026-12-23T00:00:00.000Z" });
    expect(manifest.file_count).toBe(2);
    expect(manifest.files.map((f) => f.path)).toEqual(["a.txt", "b.txt"]);
    expect(manifest.digest).toBe(manifestDigest([...files].reverse()));
    expect(manifest.allowlist).toEqual(APPROVED_SOURCE_PATHS);
  });

  it("compares deployment tree with src prefix and reports missing, extra and sensitive paths", () => {
    const manifestFiles = [
      { path: "apps/web/app/page.tsx" },
      { path: "package.json" },
    ];
    const ok = compareDeploymentFiles(manifestFiles, [
      "src/package.json", "src/apps/web/app/page.tsx", "out/index", "out/api/x",
    ]);
    expect(ok).toEqual({
      mapping: "src_prefix", missing: [], extra: [], source_file_count: 2,
      build_output_count: 2, sensitive_hits: [],
    });
    const bad = compareDeploymentFiles(manifestFiles, [
      "src/package.json", "src/tasks/results/MAB/backups/L0.dump", "src/.secrets/token.txt", "out/index",
    ]);
    expect(bad.missing).toEqual(["apps/web/app/page.tsx"]);
    expect(bad.extra).toEqual([".secrets/token.txt", "tasks/results/MAB/backups/L0.dump"]);
    expect(bad.sensitive_hits.length).toBe(2);
  });
});
