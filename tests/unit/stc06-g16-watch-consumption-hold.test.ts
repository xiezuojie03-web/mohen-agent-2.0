import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// STC-06 Batch-16 / WP-G3-01 + WP-G3-03 消费与代理契约核证：
// Studio WATCH SQL 已对齐发布权威 publish_exact_revision + Owner 2026-12-10 内容绑定资格 +
// P08 consumption_blocks（qualification_allows）+ 逐请求来源 display 权利重验；
// 媒资 route 保持 fail-closed 守卫；WAT-020/011 等 A 线设计准入边界不擅自扩 B 线代码。

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const source = (rel: string): string => readFileSync(new URL(rel, `file://${repoRoot}/`), "utf8");

describe("STC-06 Batch-16 WP-G3-01 Studio/legacy WATCH 资格（REV-G3-01-01/02 定点收口）", () => {
  it("Studio WATCH SQL 重验 independent_gate、qualification_allows、artifact_revision 与 PUBLIC 快照", () => {
    const src = source("apps/web/lib/publication-watch-sql.mjs");
    expect(src).toContain("STUDIO_REVISION_WATCHABLE_SQL");
    expect(src).toContain("ga.current_valid");
    expect(src).toContain("ga.decision_origin = 'independent_gate'");
    expect(src).toContain("control.qualification_allows(");
    expect(src).toContain("ga.artifact_revision = s.artifact_revision");
    expect(src).toContain("control.artifact_revision_for('work_revision', r.revision_id) = s.artifact_revision");
    expect(src).toContain("and s.scope = 'PUBLIC'");
  });

  it("Studio WATCH SQL 逐请求重验来源 display 权利（private_work_rights_summary 仅 display 动作）", () => {
    const src = source("apps/web/lib/publication-watch-sql.mjs");
    expect(src).toContain("studio.private_work_rights_summary(r.revision_id, r.project_id, array['display'])");
    expect(src).toContain("rights_gap.value ->> 'action' = 'display'");
  });

  it("legacy 资格 Reader 保留有效期与 qualification_allows 重验", () => {
    const src = source("packages/data-access/src/work-qualification-reader.mjs");
    expect(src).toContain("rights_valid_until");
    expect(src).toContain("statement_timestamp()");
    expect(src).toContain("qualification_allows");
    expect(src).toContain("decision_origin='independent_gate'");
  });

  it("listWatchEligible 逐件重验，异常按拒绝而非放行；listPublished 显式顶层白名单", () => {
    const src = source("apps/web/lib/publication.ts");
    expect(src).toMatch(/Unknown current qualification is a refusal, not eligibility/);
    expect(src).toContain("STUDIO_REVISION_WATCHABLE_SQL");
    expect(src).toContain("requireCurrentWorkConsumerQualification");
    expect(src).toContain("projectWatchPublicContent(content)");
  });
});

describe("STC-06 Batch-16 WP-G3-03 私有媒资逐请求核验（G303-B/E/F 守卫保持）", () => {
  it("媒资代理逐请求核 display_right/Original SHA/状态/类型，失败关闭 404", () => {
    const src = source("apps/web/app/api/works/media/[assetId]/route.ts");
    expect(src).toContain("listWatchEligible");
    expect(src).toContain("display_right");
    expect(src).toContain("STORED_VERIFIED");
    expect(src).toContain("asset_sha256 !== row.original_sha256");
    expect(src).toContain("IMAGE_TYPES");
    expect(src).toContain('cache-control": "no-store');
    expect(src).toContain("content-security-policy");
  });

  it("九动作词典 watch→display/agent→access_view/evidence_on_demand→quote 且不互推", () => {
    const src = source("packages/data-access/src/rights-actions.mjs");
    expect(src).toMatch(/watch:\s*['"]display['"]/);
    expect(src).toMatch(/agent:\s*['"]access_view['"]/);
    expect(src).toMatch(/evidence_on_demand:\s*['"]quote['"]/);
  });

  it("WAT-020 策略行为 A 线设计准入：不借 G303-A 名义在无 access_view 字段时伪造授权展示", () => {
    const src = source("apps/web/app/watch/WatchGallery.tsx");
    expect(src).toMatch(/rights_status === "cleared"/);
    expect(src).not.toContain("access_view");
    expect(src).toContain("entry.chapter == null");
  });
});
