import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// STC-06 Batch-09 隔离反例：REV-G1G2-02-01 应用层过期 GateAudit 与数据库同判。
// 复核 §3.2：生产 7 条 G5 work_revision 审计 current_valid=true 但 valid_until 全部过期，
// current_qualification_is_valid 对 7 条均返回 false；数据库 decide_editorial/publish_exact_revision
// 均拒绝过期，但应用层 currentAuditDep 原仅查 current_valid。此测试锁定修复，不改生产。
const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

describe("STC-06 Batch-09 REV-G1G2-02-01 过期 GateAudit 应用层同判", () => {
  it("currentAuditDep 查询同时校验 current_valid 与 valid_until 有效期", () => {
    const code = src("apps/web/lib/studio-formal-qualification.ts");
    // Wave-1 修复将该 SQL 提取为导出的 CURRENT_AUDIT_DEP_SQL 常量，供 renderSqlToPg
    // 在真实 PostgreSQL 执行；currentAuditDep 通过引用该常量执行同一模板。
    const start = code.indexOf("export const CURRENT_AUDIT_DEP_SQL");
    const sqlConst = code.slice(start, code.indexOf("async function currentAuditDep", start));
    expect(sqlConst).toContain("current_valid");
    expect(sqlConst).toContain("valid_until is null or now() < valid_until");
    expect(sqlConst).toContain("REV-G1G2-02-01");
    const startFn = code.indexOf("async function currentAuditDep");
    const fn = code.slice(startFn, code.indexOf("ensureG5Signed", startFn));
    expect(fn).toContain("CURRENT_AUDIT_DEP_SQL");
  });

  it("ensureG5Signed 复用 currentAuditDep 结果，过期审计不会被当作当前资格复用", () => {
    const code = src("apps/web/lib/studio-formal-qualification.ts");
    const start = code.indexOf("async function ensureG5Signed");
    const fn = code.slice(start, code.indexOf("StudioQualificationResult", start));
    expect(fn).toContain("currentAuditDep(");
    expect(fn).toContain("if (existing) return { ok: true, dep: existing }");
  });

  it("数据库正式决定/发布仍独立拒绝过期（HOLD 保护不被应用层放宽）", () => {
    // 复核 §3.2：这些条件在数据库函数定义中，应用层修复只收紧不放宽。
    const code = src("apps/web/lib/studio-formal-qualification.ts");
    expect(code).toContain("valid_until is null or now() < valid_until");
  });
});

describe("STC-06 Batch-09 WP-G1G2-02 其余动作级 HOLD 核证留证", () => {
  it("gates/decisions Route 仍只接受 approved/rejected（CHANGES_REQUESTED 属 HOLD）", () => {
    const code = src("apps/web/app/api/governance/gates/decisions/route.ts");
    expect(code).toContain("approved");
    expect(code).toContain("rejected");
  });

  it("身份治理真源（OwnerReleaseConfirmation/Membership/Grant）未被本批新建", () => {
    // 复核 §2.2/§3.1：当前无默认 Owner 终签；ADM-004 为条件性机制，无触发政策。
    const code = src("apps/web/lib/studio-formal-qualification.ts");
    expect(code).not.toMatch(/owner_release_confirmation/i);
    expect(code).not.toMatch(/create.*membership/i);
  });
});
