import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// STC-06 Batch-09 REV-G1G2-02-01 → Owner 2026-12-10「资格随内容变化失效，不按日历过期」。
// 应用层 currentAuditDep 与数据库权威 control.current_qualification_is_valid 同判：
// 委托内容绑定判定，不再内联 valid_until/now() 墙钟条件，不复用非当前资格。
const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

describe("STC-06 Batch-09 REV-G1G2-02-01 资格判定统一（内容绑定，不按日历过期）", () => {
  it("currentAuditDep 查询委托 control.current_qualification_is_valid，不再内联日历过期条件", () => {
    const code = src("apps/web/lib/studio-formal-qualification.ts");
    // Wave-1 修复将该 SQL 提取为导出的 CURRENT_AUDIT_DEP_SQL 常量，供 renderSqlToPg
    // 在真实 PostgreSQL 执行；currentAuditDep 通过引用该常量执行同一模板。
    const start = code.indexOf("export const CURRENT_AUDIT_DEP_SQL");
    const sqlConst = code.slice(start, code.indexOf("async function currentAuditDep", start));
    expect(sqlConst).toContain("current_valid");
    expect(sqlConst).toContain("control.current_qualification_is_valid(gate_audit_id)");
    expect(sqlConst).toContain("REV-G1G2-02-01");
    expect(sqlConst).not.toMatch(/now\(\)\s*<\s*valid_until/);
    expect(sqlConst).not.toContain("valid_until is null or now() < valid_until");
    const startFn = code.indexOf("async function currentAuditDep");
    const fn = code.slice(startFn, code.indexOf("ensureG5Signed", startFn));
    expect(fn).toContain("CURRENT_AUDIT_DEP_SQL");
  });

  it("ensureG5Signed 复用 currentAuditDep 结果，非当前资格不会被当作当前资格复用", () => {
    const code = src("apps/web/lib/studio-formal-qualification.ts");
    const start = code.indexOf("async function ensureG5Signed");
    const fn = code.slice(start, code.indexOf("StudioQualificationResult", start));
    expect(fn).toContain("currentAuditDep(");
    expect(fn).toContain("if (existing) return { ok: true, dep: existing }");
  });

  it("数据库正式决定/发布仍由权威 current_qualification_is_valid 判定（应用层不放宽）", () => {
    const code = src("apps/web/lib/studio-formal-qualification.ts");
    expect(code).toContain("control.current_qualification_is_valid(gate_audit_id)");
    expect(code).not.toMatch(/valid_until is null or now\(\) < valid_until/);
  });
});

describe("STC-06 Batch-09 WP-G1G2-02 其余动作级 HOLD 核证留证", () => {
  it("gates/decisions Route 接受 approved/changes_requested/rejected 并回读 decision_id（ADM-006 已接通正式链）", () => {
    const code = src("apps/web/app/api/governance/gates/decisions/route.ts");
    expect(code).toContain('"approved"');
    expect(code).toContain('"changes_requested"');
    expect(code).toContain('"rejected"');
    expect(code).toContain("decision_id");
  });

  it("身份治理真源（OwnerReleaseConfirmation/Membership/Grant）未被本批新建", () => {
    // 复核 §2.2/§3.1：当前无默认 Owner 终签；ADM-004 为条件性机制，无触发政策。
    const code = src("apps/web/lib/studio-formal-qualification.ts");
    expect(code).not.toMatch(/owner_release_confirmation/i);
    expect(code).not.toMatch(/create.*membership/i);
  });
});
