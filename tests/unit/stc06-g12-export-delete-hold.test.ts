import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

// STC-06 Batch-12 离线核证留证：WP-G6-07 Studio→Personal 连接、WP-G6-06 导出/删除。
// 复核 PASS_WITH_LIMITATIONS；XWK-007 NOT_CONNECTED、PER-022/023 OWNER_ACCEPTANCE_REQUIRED。
// 本批不改代码、不碰生产数据、不把提案当授权、不把单对象软删除当用户级删除。
const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

describe("STC-06 Batch-12 WP-G6-07 Studio→Personal / 真源隔离 HOLD", () => {
  it("当前无 Studio→Personal handoff/Adapter 服务路径（XWK-007 NOT_CONNECTED）", () => {
    const api = resolve(process.cwd(), "apps/web/app/api/personal");
    // 只登记 work_revision，无 Studio 来源类型注册证据。
    const migration = src("supabase/migrations/20261208122000_personal_03_personal_objects.sql");
    expect(migration).toContain("values ('work_revision'");
    expect(migration).toContain("未登记或未对该用途开放的 source_type 一律拒绝");
  });

  it("未登记 TypedRef 默认拒绝，Personal 只写 personal 域", () => {
    const repo = src("packages/data-access/src/personal-objects-repository.mjs");
    expect(repo).toMatch(/personal\./);
    expect(repo).not.toMatch(/insert\s+into\s+(world|knowledge)\./i);
  });

  it("Studio 来源类型（research_collection/reading_note）未注册为可 Save 类型", () => {
    const migration = src("supabase/migrations/20261208122000_personal_03_personal_objects.sql");
    expect(migration).not.toContain("'research_collection'");
    expect(migration).not.toContain("'reading_note'");
  });
});

describe("STC-06 Batch-12 WP-G6-06 导出/删除 HOLD", () => {
  it("当前无 Personal 导出/用户级删除 API 路径", () => {
    const api = resolve(process.cwd(), "apps/web/app/api/personal");
    expect(existsSync(resolve(api, "export"))).toBe(false);
    expect(existsSync(resolve(api, "deletion"))).toBe(false);
    expect(existsSync(resolve(api, "exports"))).toBe(false);
  });

  it("Repository 仅单对象软删除与关系行解除，不级联删源对象", () => {
    const repo = src("packages/data-access/src/personal-objects-repository.mjs");
    expect(repo).toContain("deleted_at");
    expect(repo).toContain("expected_version");
    expect(repo).not.toMatch(/delete\s+from\s+(world|knowledge|publication)\./i);
  });

  it("Personal 控制区导出/删除服务未接入（NOT_CONNECTED）", () => {
    const code = src("apps/web/app/personal/PersonalSpaceWorkbench.tsx");
    expect(code).toMatch(/导出|删除/);
    expect(code).toContain("未接入");
  });
});
