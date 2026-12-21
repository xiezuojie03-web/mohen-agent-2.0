import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

// STC-06 Batch-11 离线核证留证：WP-G6-03 兴趣证据、WP-G6-05 旅程生命周期。
// 两包复核 PASS_WITH_LIMITATIONS、服务未接入是工程限制非设计缺口，本包不新增 Schema/API/施工授权。
// 本测试锁定诚实 HOLD 保护，防止把点击/停留/Demo 误接为正式兴趣或旅程。
const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

describe("STC-06 Batch-11 WP-G6-03 兴趣服务未接入 HOLD", () => {
  it("LiveInterestPanel 候选区为未接入 HOLD，不列候选", () => {
    const code = src("apps/web/app/personal/components/LiveRegionPanels.tsx");
    expect(code).toContain("候选未接入");
    expect(code).toContain("候选服务未接入，这里不列出任何候选");
    expect(code).toContain("只有你确认后才成为正式兴趣");
  });

  it("行为合同要求显式用户动作 + 默认 DENY，点击/停留/观看不自动生成兴趣", () => {
    const code = src("apps/web/lib/personal-behavior-contract.ts");
    expect(code).toMatch(/interest-confirm|interestConfirm/);
    expect(code).toContain("DENY");
    const constants = src("apps/web/lib/personal-space.ts");
    expect(constants).toContain("H-14");
    expect(constants).toContain("H-15");
  });

  it("当前仓库无 Live interest API/Repository（服务未接入）", () => {
    const base = resolve(process.cwd(), "apps/web/app/api/personal");
    expect(existsSync(resolve(base, "interests"))).toBe(false);
  });
});

describe("STC-06 Batch-11 WP-G6-05 旅程服务未接入 HOLD", () => {
  it("LiveJourneyPanel 创建/分支/暂停/恢复/归档均标注服务未接入时不可用", () => {
    const code = src("apps/web/app/personal/components/LiveRegionPanels.tsx");
    expect(code).toContain("未接入 HOLD");
    expect(code).toContain("服务未接入时全部不可用");
  });

  it("当前仓库无 Live journey API/Repository（服务未接入）", () => {
    const base = resolve(process.cwd(), "apps/web/app/api/personal");
    expect(existsSync(resolve(base, "journeys"))).toBe(false);
  });

  it("personal-objects-repository 无 Journey aggregate 操作", () => {
    const code = src("packages/data-access/src/personal-objects-repository.mjs");
    expect(code).not.toMatch(/journey/i);
  });
});
