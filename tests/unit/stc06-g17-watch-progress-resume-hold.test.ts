import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// STC-06 Batch-17 / WP-G3-02 + WP-G6-04 离线核证留证：
// WatchSession Schema 不匹配需 G7 专业施工+授权；Personal Resume 服务未接通；
// Studio resume Owner-only 已在 Batch-01 收紧。锁定 HOLD 与已修边界，不连接生产。

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const source = (rel: string): string => readFileSync(new URL(rel, `file://${repoRoot}/`), "utf8");

describe("STC-06 Batch-17 WP-G3-02 WatchSession 进度隔离（G302-A—G 留证）", () => {
  it("API-081 资格预检改经 listWatchEligible（逐请求当前 WATCH 资格/权利/撤权），仍拒绝匿名", () => {
    const src = source("apps/web/app/api/watch/sessions/route.ts");
    expect(src).toContain("listWatchEligible");
    expect(src).not.toMatch(/listPublished\(\)/);
    expect(src).toContain("isWatchEligibleRevision");
    expect(src).toContain("login_required");
    expect(src).toContain("watchSessionErrorResponse");
  });

  it("H-04 watch_sessions 合规迁移已新增：隔离 LEGACY_UNATTRIBUTED 旧行并重建本人+修订+设备作用域表", () => {
    const oldDesign = source("supabase/migrations/202611020900_kad1_watch_revision_isolation.sql");
    expect(oldDesign).toMatch(/DESIGN TARGET|NOT APPLIED/i);
    const src = source("supabase/migrations/20261222150000_stc06_watch_sessions_owner_revision.sql");
    expect(src).toContain("LEGACY_UNATTRIBUTED");
    expect(src).toContain("watch_sessions_legacy_unattributed");
    expect(src).toContain("owner_user_id = control.current_app_user_id()");
    expect(src).toContain("watch_sessions_owner_revision_device_key");
    expect(src).not.toMatch(/grant[^;]*delete[^;]*to\s+mohen_app_runtime/i);
  });

  it("WatchGallery 已接线 /api/watch/sessions 保存与恢复章节进度", () => {
    const src = source("apps/web/app/watch/WatchGallery.tsx");
    expect(src).toContain("/api/watch/sessions");
    expect(src).toContain("buildWatchProgressPayload");
    expect(src).toContain("resolveRestoredChapter");
    expect(src).not.toMatch(/\/api\/personal/);
  });
});

describe("STC-06 Batch-17 WP-G6-04 Personal Resume（REV-G6-04-01—06 留证）", () => {
  it("LiveResumePanel 已接 Personal Resume API（P-03 本地交付），WATCH 来源经校验器启用且不直连 watch_sessions", () => {
    const src = source("apps/web/app/personal/components/LiveRegionPanels.tsx");
    expect(src).toContain("/api/personal/resume");
    expect(src).toContain("来源暂不可恢复");
    expect(src).not.toMatch(/\/api\/watch\/sessions/);
    const registry = source("apps/web/lib/personal-resume-source-registry.ts");
    expect(registry).toContain("createPersonalResumeSourceRegistry");
    expect(registry).toMatch(/WATCH[\s\S]*?enabled:\s*true/);
    expect(registry).not.toMatch(/from\s+public\.watch_sessions/i);
    const verifier = source("apps/web/lib/watch-resume-source.ts");
    expect(verifier).toContain("createWatchResumeVerifier");
    expect(verifier).toContain("createWatchSessionRepository");
    expect(verifier).toContain("listWatchEligible");
    expect(verifier).not.toMatch(/from\s+public\.watch_sessions/i);
    expect(verifier).not.toMatch(/\.query\s*\(/);
  });

  it("Personal 对象 Repository 无 ResumeItem/Resume Registry（留证）", () => {
    const src = source("packages/data-access/src/personal-objects-repository.mjs");
    expect(src).not.toMatch(/ResumeItem|resume_registry/i);
  });

  it("Studio resume Route 已由 Batch-01 收紧为 Owner-only（REV-G6-04-04 已继承修复）", () => {
    const src = source("apps/web/app/api/studio/research-tasks/[id]/resume/route.ts");
    expect(src).toContain('guardRoute(params, "public.research_tasks", true)');
  });

  it("PER-025 分类 7 不新增施工（源码无对应新对象）", () => {
    const src = source("apps/web/app/personal/PersonalSpaceWorkbench.tsx");
    expect(src).toMatch(/NOT_CONNECTED|HOLD|未接入/);
  });
});
