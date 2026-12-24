import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

// STC-06 Batch-12：WP-G6-07 Studio→Personal 连接边界（仍 HOLD）与 WP-G6-06 导出/删除。
// PER-022/PER-023 已按 Owner PD-02/PD-08 实现（20261222130000），本文件保留旧 HOLD 边界的负向核验，
// 其余行为合同详见 stc06-g12-personal-export-delete.test.ts。
const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

describe("STC-06 Batch-12 WP-G6-07 Studio→Personal / 真源隔离（Batch-12 已接通 Reference/Copy）", () => {
  it("基础迁移仅登记 work_revision；Studio 来源类型由 Batch-12 迁移单独登记（不改写历史迁移）", () => {
    const base = src("supabase/migrations/20261208122000_personal_03_personal_objects.sql");
    expect(base).toContain("values ('work_revision'");
    expect(base).toContain("未登记或未对该用途开放的 source_type 一律拒绝");
    expect(base).not.toContain("'research_collection'");
    expect(base).not.toContain("'reading_note'");
    const batch12 = src("supabase/migrations/20261224120000_stc06_batch12_studio_personal_connection.sql");
    expect(batch12).toContain("values ('studio_research_collection', true, true, true, true, true)");
    expect(batch12).toContain("('studio_reading_note', true, true, true, true, true)");
    expect(batch12).toContain("SOURCE_NOT_VISIBLE");
    expect(batch12).toContain("SOURCE_REVISION_CHANGED");
  });

  it("未登记 TypedRef 默认拒绝，Personal 只写 personal 域", () => {
    const repo = src("packages/data-access/src/personal-objects-repository.mjs");
    expect(repo).toMatch(/personal\./);
    expect(repo).not.toMatch(/insert\s+into\s+(world|knowledge)\./i);
  });

  it("Studio→Personal 连接服务只读 Studio 源，不写 Studio/Knowledge/World/Publication 真源", () => {
    const repo = src("packages/data-access/src/studio-personal-repository.mjs");
    expect(repo).toMatch(/from studio\.asset_heads/);
    expect(repo).toContain("personal.personal_copies");
    expect(repo).toContain("SOURCE_RIGHTS_NOT_ALLOWED");
    expect(repo).toContain("personal.typed_ref_state");
    expect(repo).not.toMatch(/(insert\s+into|update\s+|delete\s+from)\s+(studio|world|knowledge|publication)\./i);
    const api = resolve(process.cwd(), "apps/web/app/api/personal");
    expect(existsSync(resolve(api, "studio-refs", "route.ts"))).toBe(true);
    expect(existsSync(resolve(api, "copies", "route.ts"))).toBe(true);
    expect(existsSync(resolve(api, "copies", "[copyId]", "route.ts"))).toBe(true);
  });
});

describe("STC-06 Batch-12 WP-G6-06 导出/删除（PER-022/PER-023 已实现，保留边界核验）", () => {
  it("导出/删除 API 路径已存在（Private Session 边界见路由与单测）", () => {
    const api = resolve(process.cwd(), "apps/web/app/api/personal");
    expect(existsSync(resolve(api, "exports", "route.ts"))).toBe(true);
    expect(existsSync(resolve(api, "exports", "preview", "route.ts"))).toBe(true);
    expect(existsSync(resolve(api, "exports", "[exportId]", "download", "route.ts"))).toBe(true);
    expect(existsSync(resolve(api, "exports", "[exportId]", "revoke", "route.ts"))).toBe(true);
    expect(existsSync(resolve(api, "deletions", "route.ts"))).toBe(true);
    expect(existsSync(resolve(api, "deletions", "preview", "route.ts"))).toBe(true);
    expect(existsSync(resolve(api, "deletions", "[deletionId]", "retry", "route.ts"))).toBe(true);
  });

  it("Repository 仅单对象软删除与关系行解除，不级联删源对象；用户级删除只经本人作用域受控函数", () => {
    const repo = src("packages/data-access/src/personal-objects-repository.mjs");
    expect(repo).toContain("deleted_at");
    expect(repo).toContain("expected_version");
    expect(repo).not.toMatch(/delete\s+from\s+(world|knowledge|publication)\./i);
    const deletionRepo = src("packages/data-access/src/personal-deletion-repository.mjs");
    expect(deletionRepo).not.toMatch(/delete\s+from\s+(world|knowledge|publication|studio)\./i);
    expect(deletionRepo).toContain("personal.execute_personal_data_deletion");
    const migration = src("supabase/migrations/20261222130000_stc06_personal_data_rights_export_delete.sql");
    expect(migration).toContain("security definer");
    expect(migration).toContain("PERSONAL_HOLD_BLOCKED");
  });

  it("Personal 控制区导出/删除已接通真实服务而非 HOLD", () => {
    const code = src("apps/web/app/personal/PersonalSpaceWorkbench.tsx");
    expect(code).toContain("LiveExportManager");
    expect(code).toContain("LiveDeletionManager");
    expect(code).toContain("PER-022 / PD-02");
    expect(code).toContain("PER-023 / PD-08");
    const space = src("apps/web/lib/personal-space.ts");
    expect(space).toContain("已接通真实服务（PER-022/PER-023");
  });
});
