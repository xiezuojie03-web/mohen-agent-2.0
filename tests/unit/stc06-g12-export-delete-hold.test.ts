import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

// STC-06 Batch-12：WP-G6-07 Studio→Personal 连接边界（仍 HOLD）与 WP-G6-06 导出/删除。
// PER-022/PER-023 已按 Owner PD-02/PD-08 实现（20261222130000），本文件保留旧 HOLD 边界的负向核验，
// 其余行为合同详见 stc06-g12-personal-export-delete.test.ts。
const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

describe("STC-06 Batch-12 WP-G6-07 Studio→Personal / 真源隔离 HOLD", () => {
  it("当前无 Studio→Personal handoff/Adapter 服务路径（XWK-007 NOT_CONNECTED）", () => {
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
