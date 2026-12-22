import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// STC-06 Batch-17 / WP-G3-02 + WP-G6-04 离线核证留证：
// WatchSession Schema 不匹配需 G7 专业施工+授权；Personal Resume 服务未接通；
// Studio resume Owner-only 已在 Batch-01 收紧。锁定 HOLD 与已修边界，不连接生产。

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const source = (rel: string): string => readFileSync(new URL(rel, `file://${repoRoot}/`), "utf8");

describe("STC-06 Batch-17 WP-G3-02 WatchSession 进度隔离（G302-A—G 留证）", () => {
  it("API-081 资格预检仍用 listPublished 非 listWatchEligible（已知缺口，动作 HOLD）", () => {
    const src = source("apps/web/app/api/watch/sessions/route.ts");
    // 复核：生产表缺 owner/revision 列、运行角色未知、真实写读未证明隔离前禁止。
    // 本测试记录该 Route 未擅自改为可用，防止无授权的真实写读。
    expect(src).toContain("listPublished");
    expect(src).not.toContain("listWatchEligible");
    expect(src).toMatch(/login_required/);
  });

  it("目标 WatchRevision 隔离 Migration 标注 DESIGN TARGET / NOT APPLIED", () => {
    const src = source("supabase/migrations/202611020900_kad1_watch_revision_isolation.sql");
    expect(src).toMatch(/DESIGN TARGET|NOT APPLIED|not applied/i);
  });

  it("WatchGallery 未直接调用 /api/watch/sessions（UI 未接线）", () => {
    const src = source("apps/web/app/watch/WatchGallery.tsx");
    expect(src).not.toMatch(/\/api\/watch\/sessions/);
  });
});

describe("STC-06 Batch-17 WP-G6-04 Personal Resume（REV-G6-04-01—06 留证）", () => {
  it("LiveResumePanel 已接 Personal Resume API（P-03 本地交付），WATCH 来源仍未启用且不直连 watch_sessions", () => {
    const src = source("apps/web/app/personal/components/LiveRegionPanels.tsx");
    expect(src).toContain("/api/personal/resume");
    expect(src).toContain("来源暂不可恢复");
    expect(src).not.toMatch(/\/api\/watch\/sessions/);
    const registry = source("apps/web/lib/personal-resume-source-registry.ts");
    expect(registry).toContain("createPersonalResumeSourceRegistry");
    expect(registry).toMatch(/WATCH[\s\S]*?enabled:\s*false/);
    expect(registry).not.toMatch(/from\s+public\.watch_sessions/i);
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
