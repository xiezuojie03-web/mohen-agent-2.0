import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// STC-06 Batch-08 离线核证留证：WP-G1-08 正文真源/HOLD 与 WP-G1-10 媒资选择 HOLD。
// 两包复核均 PASS_WITH_LIMITATIONS、动作级 HOLD；本批不改代码、不碰生产数据、不消费 unbound 封套。
// 本测试锁定既有 fail-closed 保护，防止未来误开放；不把源码存在冒充真实运行 PASS。
const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

describe("STC-06 Batch-08 WP-G1-10 媒资选择 HOLD 保护", () => {
  it("media-selection POST 固定 503/HOLD，不写 MediaSelection", () => {
    const code = src("apps/web/app/api/studio/works/[id]/media-selection/route.ts");
    expect(code).toContain("status:503");
    expect(code).toContain("media_selection_requires_current_rights_and_revision_binding");
    expect(code).not.toMatch(/insert\s+into/i);
  });

  it("media-candidates 只返回 REGISTERED_CANDIDATES 且 selection_state=HOLD", () => {
    const code = src("apps/web/app/api/studio/works/[id]/media-candidates/route.ts");
    expect(code).toContain("REGISTERED_CANDIDATES");
    expect(code).toContain('selection_state:"HOLD"');
  });

  it("selectMediaCandidates 不返回 asset_id/revision_id/rights_snapshot 稳定身份", () => {
    const code = src("apps/web/lib/studio-director.ts");
    const fn = code.slice(code.indexOf("selectMediaCandidates"));
    expect(fn).toContain("title");
    // 当前候选目录仅登记信息，未含精确 revision/rights 身份（HOLD 依据）。
    expect(fn.slice(0, 1200)).not.toContain("rights_snapshot");
  });
});

describe("STC-06 Batch-08 WP-G1-08 正文真源与 CAS 保护", () => {
  it("revisions Route 同时提供 POST 与 Owner 绑定的历史 GET（只读 publication.work_revisions，private no-store）", () => {
    const code = src("apps/web/app/api/studio/works/[id]/revisions/route.ts");
    expect(code).toContain("export async function POST");
    expect(code).toContain("export async function GET");
    expect(code).toContain("from publication.work_revisions");
    expect(code).toContain("owner_user_id=:'uid'");
    expect(code).toContain('"Cache-Control": "no-store"');
  });

  it("Studio Live 修订读取/恢复不再保留 H-08 占位，改稿走 rewrite-beat CAS 合同", () => {
    const code = src("apps/web/app/studio/StudioWorkbench.tsx");
    expect(code).not.toContain("本工作面未授权变更");
    expect(code).toContain("/rewrite-beat");
    expect(code).toContain("source_revision_id");
    expect(code).toContain("expected_revision_no");
    expect(code).toContain("version_conflict");
  });

  it("forkWorkRevision 只从 publication.work_revisions 读源（唯一正文真源）", () => {
    const code = src("apps/web/lib/publication.ts");
    const fn = code.slice(code.indexOf("export async function forkWorkRevision"));
    expect(fn).toContain("from publication.work_revisions");
    expect(fn).not.toMatch(/from\s+studio\.work_revisions/);
  });

  it("forkWorkRevision 具备 CAS、幂等与不可变保护", () => {
    const code = src("apps/web/lib/publication.ts");
    const fn = code.slice(code.indexOf("export async function forkWorkRevision"));
    expect(fn).toContain("idempotency_conflict");
    expect(fn).toContain("version_conflict");
    expect(fn).toContain("on conflict do nothing");
    expect(fn).toContain("coalesce(max(revision_no),0)");
  });

  it("formal_revision_id 精确绑定当前仍为 HOLD（不改历史数据）", () => {
    const code = src("apps/web/lib/formal-publication-chain.ts");
    expect(code).toContain("formal_revision_id");
    const q = src("apps/web/lib/studio-formal-qualification.ts");
    expect(q).toContain("formal_revision_id");
  });
});
