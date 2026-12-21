import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// STC-06 Batch-16 / WP-G3-01 + WP-G3-03 离线核证留证：
// Studio WATCH 资格语义变更需专业判断+真实正反测试（HOLD），媒资 route 已是正确 fail-closed（KEEP）。
// 锁定既有保护防误开放。不连接生产、不改数据、不代签资格、不放宽权利。

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const source = (rel: string): string => readFileSync(new URL(rel, `file://${repoRoot}/`), "utf8");

describe("STC-06 Batch-16 WP-G3-01 Studio/legacy WATCH 资格（REV-G3-01-01/02）", () => {
  it("Studio WATCH SQL 仍仅用 current_valid（已知缺口，动作 HOLD，不伪造修复）", () => {
    const src = source("apps/web/lib/publication-watch-sql.mjs");
    // 复核确认当前生产无 Studio Pointer，且资格 consumer 语义需专业判断；
    // 本测试记录当前事实，防止无验证地把它当作已修复或已可消费。
    expect(src).toContain("STUDIO_REVISION_WATCHABLE_SQL");
    expect(src).toMatch(/ga\.current_valid|current_valid/);
  });

  it("legacy 资格 Reader 保留有效期与 qualification_allows 重验", () => {
    const src = source("packages/data-access/src/work-qualification-reader.mjs");
    expect(src).toContain("rights_valid_until");
    expect(src).toContain("statement_timestamp()");
    expect(src).toContain("qualification_allows");
    expect(src).toContain("decision_origin='independent_gate'");
  });

  it("listWatchEligible 逐件重验，异常按拒绝而非放行", () => {
    const src = source("apps/web/lib/publication.ts");
    expect(src).toMatch(/Unknown current qualification is a refusal, not eligibility/);
    expect(src).toContain("STUDIO_REVISION_WATCHABLE_SQL");
    expect(src).toContain("requireCurrentWorkConsumerQualification");
  });
});

describe("STC-06 Batch-16 WP-G3-03 私有媒资逐请求核验（G303-A—F 留证）", () => {
  it("媒资代理逐请求核 display_right/Original SHA/状态/类型，失败关闭 404", () => {
    const src = source("apps/web/app/api/works/media/[assetId]/route.ts");
    expect(src).toContain("listWatchEligible");
    expect(src).toContain("display_right");
    expect(src).toContain("STORED_VERIFIED");
    expect(src).toContain("asset_sha256 !== row.original_sha256");
    expect(src).toContain("IMAGE_TYPES");
    expect(src).toContain("cache-control\": \"no-store");
    expect(src).toContain("content-security-policy");
  });

  it("九动作词典 watch→display/agent→access_view/evidence_on_demand→quote 且不互推", () => {
    const src = source("packages/data-access/src/rights-actions.mjs");
    expect(src).toMatch(/watch:\s*['"]display['"]/);
    expect(src).toMatch(/agent:\s*['"]access_view['"]/);
    expect(src).toMatch(/evidence_on_demand:\s*['"]quote['"]/);
  });

  it("WatchGallery 未以 rights_status/license 冒充 access_view 来源元数据授权（留证）", () => {
    const src = source("apps/web/app/watch/WatchGallery.tsx");
    // 当前 parseMedia 仅凭 rights_status=cleared/license 过滤，未显式 access_view；
    // 复核列为 G303-A，需服务端 access_view 字段（本批不新增字段），如实留证。
    expect(src).toMatch(/rights_status === "cleared"/);
    expect(src).not.toContain("access_view");
  });
});
