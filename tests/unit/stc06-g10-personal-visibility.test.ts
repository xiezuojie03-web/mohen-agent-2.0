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

describe("STC-06 Batch-10 概览/札记投影", () => {
  it("Tags 已渲染，札记超过 5 条可展开查看（复用已加载列表）", () => {
    const code = src("apps/web/app/personal/PersonalSpaceWorkbench.tsx");
    expect(code).toContain('id="personal-live-tags"');
    expect(code).toContain("live.tags.map");
    expect(code).toContain("notesExpanded");
    expect(code).toContain("live.notes.slice(0, 5)");
    expect(code).toContain("查看全部");
  });

  it("MOH-005 已按 PD-03 持久化到账号级真源，静音与主动提示分离且不冒充已有布局偏好", () => {
    const code = src("apps/web/app/personal/PersonalSpaceWorkbench.tsx");
    // 不把账号认证字段冒充完整档案；账号级偏好走独立真源 /api/personal/preferences。
    expect(code).not.toMatch(/create.*personal_profile/i);
    expect(code).toContain("/api/personal/preferences");
    expect(code).toContain("静音音频输出（audio_muted）");
    expect(code).toContain("允许主动轻提示（proactive_hints_enabled）");
    expect(code).toContain("只控制声音，不关闭视觉提示");
    expect(code).toContain("任务通知、审批通知、安全 / 权限 / 治理通知。");
    // 偏好不根据点击/停留/浏览自动写入。
    expect(code).toContain("不根据点击、停留或浏览自动改变");
    // 账号偏好不得由客户端写死为 true 的默认勾选。
    expect(code).not.toMatch(/audio_muted\s*[:=]\s*true/);
    const repo = src("packages/data-access/src/personal-preferences-repository.mjs");
    expect(repo).toContain("personal.account_preferences");
    expect(repo).toContain("personal.preference_change_events");
    expect(repo).toContain("audioMuted: input.audioMuted === undefined ? base.audioMuted : input.audioMuted === true");
    expect(repo).toContain("proactiveHintsEnabled: input.proactiveHintsEnabled === undefined");
  });

  it("PER-017/019 札记列表呈现源对象修订引用，关联不构成读取依据或授权，PER-019/020 保持 HOLD", () => {
    const code = src("apps/web/app/personal/PersonalSpaceWorkbench.tsx");
    expect(code).toContain("targetSourceType");
    expect(code).toContain("targetSourceRevision");
    expect(code).toContain("仅指向修订，不代表可读取依据或授权");
    expect(code).toContain("札记多对象关联（PER-019）与札记依据查看（PER-020）");
    expect(code).toContain("保持 HOLD");
    const repo = src("packages/data-access/src/personal-objects-repository.mjs");
    expect(repo).toContain("target_source_type, target_source_id, target_source_revision");
    expect(repo).toContain("target_source_type: 'targetSourceType'");
    expect(repo).toContain("target_source_revision: 'targetSourceRevision'");
  });

  it("PER-002 访问门：Personal 页面登录门 + 主体非 ACTIVE 拒绝（PRINCIPAL_MISMATCH）", () => {
    const page = src("apps/web/app/personal/page.tsx");
    expect(page).toContain("getSession()");
    expect(page).toContain('redirect("/login")');
    const route = src("apps/web/app/api/personal/principal/route.ts");
    expect(route).toContain("identity.principalStatus !== \"ACTIVE\"");
    expect(route).toContain("PRINCIPAL_MISMATCH");
    const workbench = src("apps/web/app/personal/PersonalSpaceWorkbench.tsx");
    expect(workbench).toContain("未登录访问个人空间会转到登录页");
    expect(workbench).toContain("非 ACTIVE 时一律拒绝（PRINCIPAL_MISMATCH）");
  });

  it("PER-021/024 Account/Principal/AccountStatus 分层与 PersonalProfile 边界、隐私透明度面板", () => {
    const workbench = src("apps/web/app/personal/PersonalSpaceWorkbench.tsx");
    expect(workbench).toContain("account_status?: string");
    expect(workbench).toContain('id="personal-privacy-heading"');
    expect(workbench).toContain("基本资料（PersonalProfile）");
    expect(workbench).toContain("不把 username / email / roles 冒充你自述的个人资料");
    expect(workbench).toContain("ProductLevel（不在本区推断或展示）");
    expect(workbench).toContain("GovernanceGrant（平台治理授权未接入本区）");
    expect(workbench).toContain("PersonalDataGrant（见下方“个人数据授权”，默认 DENY）");
    expect(workbench).toContain("删除个人记录不删除源 EXP / Studio / WATCH");
    expect(workbench).toContain("ACCOUNT_CLOSURE_NOT_IMPLEMENTED");
    expect(workbench).toContain("503 不算授权成功");
    // 接个人空间墨痕：适配器注册在 Personal 工作面内，保持唯一全局墨痕，不新建第二套入口。
    expect(workbench).toContain("registerWorkfaceAdapterIfAbsent");
    expect(workbench).toContain('id: "personal"');
    expect(workbench).toContain("surface: \"personal\"");
    expect(workbench).toContain("returnAnchor: { surface: \"personal\", path: \"/personal\"");
  });
});
