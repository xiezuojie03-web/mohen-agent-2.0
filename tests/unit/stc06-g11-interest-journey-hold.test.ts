import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

// STC-06 Batch-11 离线核证留证（P-03 更新）：WP-G6-03 兴趣证据、WP-G6-05 旅程生命周期。
// 原 Batch-11 记录「服务未接入 HOLD」；P-03 本地施工级合同（B3 §11.7.11）已在隔离库交付
// interests / resume / journeys 真实 API 与 Repository。本文件改为锁定：
//   1) Live 面板已接真实 API 且仍禁止把点击/停留/Demo 当作正式兴趣或自动转正；
//   2) Agent 候选生成关闭（G2 消费链未通过），候选必须经用户确认；
//   3) 残余 HOLD 仍在（Agent 候选生成关闭、EXP/STUDIO 来源适配器未启用）；P-03 六表已应用生产并纳入导出/删除。
const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

describe("STC-06 Batch-11 WP-G6-03 兴趣（P-03 本地交付 + 残余 HOLD）", () => {
  it("LiveInterestPanel 已接真实兴趣 API，候选仍须用户确认且候选生成关闭", () => {
    const code = src("apps/web/app/personal/components/LiveRegionPanels.tsx");
    expect(code).toContain("/api/personal/interests");
    expect(code).toContain("/api/personal/interests/candidates/");
    expect(code).toContain("候选生成关闭 · G2 消费链未通过");
    expect(code).toContain("推测 · 待确认");
    expect(code).toContain("只有你确认后才成为正式兴趣");
    expect(code).not.toContain("候选服务未接入，这里不列出任何候选");
  });

  it("PER-005 兴趣关系已从仅展示补齐为本人主动建立/解除（真实关系路由 + Live 控件）", () => {
    const code = src("apps/web/app/personal/components/LiveRegionPanels.tsx");
    expect(code).toContain("/api/personal/interests/relations");
    expect(code).toContain("建立兴趣关系");
    expect(code).toContain("解除关系");
    expect(code).toContain("至少需要两个生效中的正式兴趣才能建立关系");
    expect(code).toContain("不根据点击自动连线");
    const base = resolve(process.cwd(), "apps/web/app/api/personal/interests/relations");
    expect(existsSync(resolve(base, "route.ts"))).toBe(true);
    expect(existsSync(resolve(base, "[relationId]/route.ts"))).toBe(true);
    const api = src("apps/web/lib/personal-experience-api.ts");
    expect(api).toContain("parseRelationCreate");
    expect(api).toContain("RELATED_TO");
  });

  it("KNO-008 兴趣与主动参与分域：P-03 只写个人兴趣/旅程表，不写 L7 参与或知识/发布真源", () => {
    const repo = src("packages/data-access/src/personal-experience-repository.mjs");
    expect(repo).not.toMatch(/insert\s+into\s+(studio|world|knowledge|publication|public)\./i);
    expect(repo).not.toMatch(/update\s+(studio|world|knowledge|publication|public)\./i);
    expect(repo).toContain("不从点击/曝光/停留推断兴趣");
    const contract = src("apps/web/lib/personal-behavior-contract.ts");
    expect(contract).toContain("点击、曝光、停留与观看不单独立项");
    // L7 既有受控同意边界（consented_feedback）仍须显式同意与可撤回；不得由兴趣/旅程动作代签。
    const studio = src("packages/data-access/src/studio-asset-repository.mjs");
    expect(studio).toContain("payload.consent !== true || payload.withdrawal_allowed !== true");
    expect(studio).toContain("STUDIO_FEEDBACK_CONSENT_REQUIRED");
    expect(studio).toContain("withdrawFeedback");
  });

  it("行为合同要求显式用户动作 + 默认 DENY，点击/停留/观看不自动生成兴趣", () => {
    const code = src("apps/web/lib/personal-behavior-contract.ts");
    expect(code).toMatch(/interest-confirm|interestConfirm/);
    expect(code).toContain("DENY");
    expect(code).toContain("AGENT_CANDIDATE_GENERATION_CLOSED_UNTIL_G2_CONSUMPTION_CHAIN");
    expect(code).toContain("点击、曝光、停留与观看不单独立项");
    const constants = src("apps/web/lib/personal-space.ts");
    expect(constants).toContain("H-14");
    expect(constants).toContain("H-15");
    expect(constants).toContain("P-03·Agent候选生成关闭（G2 链路未通过）");
  });

  it("兴趣 API / Repository / 隔离迁移已在本机仓库（本地施工级）", () => {
    const base = resolve(process.cwd(), "apps/web/app/api/personal");
    expect(existsSync(resolve(base, "interests/route.ts"))).toBe(true);
    expect(existsSync(resolve(base, "interests/[interestId]/route.ts"))).toBe(true);
    expect(existsSync(resolve(base, "interests/candidates/route.ts"))).toBe(true);
    expect(existsSync(resolve(base, "interests/candidates/[candidateId]/decision/route.ts"))).toBe(true);
    expect(existsSync(resolve(process.cwd(), "packages/data-access/src/personal-experience-repository.mjs"))).toBe(true);
    expect(existsSync(resolve(process.cwd(), "supabase/migrations/20261222140000_stc06_personal_experience_p03.sql"))).toBe(true);
  });
});

describe("STC-06 Batch-11 WP-G6-05 旅程（P-03 本地交付 + 残余 HOLD）", () => {
  it("LiveJourneyPanel 已接真实旅程 API，候选节点不自动成为正式节点", () => {
    const code = src("apps/web/app/personal/components/LiveRegionPanels.tsx");
    expect(code).toContain("/api/personal/journeys");
    expect(code).toContain("/commands");
    expect(code).toContain("候选节点（待你确认，不自动成为正式节点）");
    expect(code).toContain("不记录隐式行为");
    expect(code).not.toContain("服务未接入时全部不可用");
  });

  it("PER-013/014/015/016 旅程阶段、关系边、Checkpoint 引用与分支原线保留可在 Live 页面操作", () => {
    const code = src("apps/web/app/personal/components/LiveRegionPanels.tsx");
    expect(code).toContain("设置阶段");
    expect(code).toContain("新增关系边");
    expect(code).toContain("节点 Checkpoint 引用（可选，仅本旅程精确版本）");
    expect(code).toContain("Checkpoint 引用");
    expect(code).toContain("阶段与 Checkpoint 引用（只保存引用，不复制源业务状态）");
    expect(code).toContain("保留原线，不覆盖");
    expect(code).toContain("ADD_EDGE");
    expect(code).toContain("SET_STAGE");
    expect(code).toContain("CHECKPOINT_INVALID");
  });

  it("旅程 API 与 Repository 已在本机仓库（本地施工级）", () => {
    const base = resolve(process.cwd(), "apps/web/app/api/personal");
    expect(existsSync(resolve(base, "journeys/route.ts"))).toBe(true);
    expect(existsSync(resolve(base, "journeys/[journeyId]/route.ts"))).toBe(true);
    expect(existsSync(resolve(base, "journeys/[journeyId]/commands/route.ts"))).toBe(true);
  });

  it("personal-objects-repository 无 Journey aggregate 操作（P-03 独立 Repository）", () => {
    const code = src("packages/data-access/src/personal-objects-repository.mjs");
    expect(code).not.toMatch(/journey/i);
  });

  it("P-03 六表已应用生产并纳入导出/删除，个人空间不再声称 P-03 生产 DDL 待授权", () => {
    const exportDelete = src("supabase/migrations/20261222170000_stc06_personal_p03_export_delete.sql");
    expect(exportDelete).toContain("personal.resume_items");
    expect(exportDelete).toContain("EXPERIENCE");
    const space = src("apps/web/lib/personal-space.ts");
    expect(space).not.toContain("P-03 生产 DDL/RLS/GRANT 仍待授权");
    expect(space).not.toContain("P-03 生产 DDL 待授权");
    expect(space).toContain("P-03 六表已应用生产并纳入导出/删除");
  });
});
