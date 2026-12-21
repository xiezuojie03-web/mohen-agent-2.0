import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// STC-06 Batch-10 隔离反例：WP-G6-01 GL-015 授权状态可见 + WP-G6-02 PER-003/017 概览投影。
// 复核 PASS_WITH_LIMITATIONS；本批只补既有只读字段投影，不开放 Approve、不新建 Profile/Preference、
// 不碰生产 Grant/个人数据、不把 REQUESTED 说成 ACTIVE。
const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

describe("STC-06 Batch-10 WP-G6-01 授权状态可见（GL-015）", () => {
  it("Grant 摘要投影范围/同意/期限/撤权/版本/审计，并标注 REQUESTED 不等于 ACTIVE", () => {
    const code = src("apps/web/app/personal/PersonalSpaceWorkbench.tsx");
    expect(code).toContain("scopeMode");
    expect(code).toContain("issuedAt");
    expect(code).toContain("expiresAt");
    expect(code).toContain("revokedAt");
    expect(code).toContain("revocationReason");
    expect(code).toContain("policyVersion");
    expect(code).toContain("grantVersion");
    expect(code).toContain("auditRef");
    expect(code).toContain("这是授权申请，尚未生效；默认 DENY");
    expect(code).toContain("未在摘要中提供");
  });

  it("Approve 仍固定 HOLD，不开放激活", () => {
    const code = src("apps/web/app/api/personal/grants/[grantId]/approve/route.ts");
    expect(code).toContain("GRANT_ACTIVATION_HOLD");
    expect(code).toContain("503");
  });

  it("Principal 只来自可信 Session，拒绝客户端 Owner 覆盖", () => {
    const code = src("apps/web/app/api/personal/grants/route.ts");
    expect(code).toContain("FORBIDDEN_OWNER_KEYS");
    expect(code).toContain("PRINCIPAL_MISMATCH");
    expect(code).toContain("空数组不解释为通配符");
  });
});

describe("STC-06 Batch-10 WP-G6-02 概览/札记投影", () => {
  it("Tags 已渲染，札记超过 5 条可展开查看（复用已加载列表）", () => {
    const code = src("apps/web/app/personal/PersonalSpaceWorkbench.tsx");
    expect(code).toContain('id="personal-live-tags"');
    expect(code).toContain("live.tags.map");
    expect(code).toContain("notesExpanded");
    expect(code).toContain("live.notes.slice(0, 5)");
    expect(code).toContain("查看全部");
  });

  it("不新建 Profile/Preference 表或服务，MOH-005 不冒充持久化偏好", () => {
    const code = src("apps/web/app/personal/PersonalSpaceWorkbench.tsx");
    expect(code).not.toMatch(/create.*personal_profile/i);
    expect(code).not.toMatch(/audio_muted.*=.*true/);
  });
});
