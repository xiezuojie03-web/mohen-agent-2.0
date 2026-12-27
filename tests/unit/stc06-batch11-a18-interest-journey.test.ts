import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// STC-06 Batch-11 A18 增量（WP-G3-05 前段：PER-004—PER-016 / KNO-008）隔离反例：
// PER-016：归档后的旅程只能经 REOPEN 恢复，普通编辑命令按状态机拒绝；
// PER-006：候选依据引用逐条回读（只读引用标识，不代表来源内容阅读权）。
// 不新增表/列/迁移/API，不解除 Agent 候选生成门（G2 关闭保持）。
const src = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

describe("STC-06 Batch-11 PER-016 归档旅程状态机", () => {
  const repo = src("packages/data-access/src/personal-experience-repository.mjs");

  it("归档后普通编辑命令一律 JOURNEY_INVALID_TRANSITION，且位于状态命令分支之后", () => {
    expect(repo).toContain("if (current.journeyStatus === 'ARCHIVED') throw new Error('JOURNEY_INVALID_TRANSITION');");
    const statusBlock = repo.indexOf("if (STATUS_COMMAND[command])");
    const guard = repo.indexOf("if (current.journeyStatus === 'ARCHIVED') throw new Error('JOURNEY_INVALID_TRANSITION');");
    const addNode = repo.indexOf("case 'ADD_NODE':");
    expect(statusBlock).toBeGreaterThan(-1);
    expect(guard).toBeGreaterThan(statusBlock);
    expect(guard).toBeLessThan(addNode);
  });

  it("REOPEN 只允许从 ARCHIVED 回到 IN_PROGRESS（既有状态表不变）", () => {
    expect(repo).toContain("REOPEN: { from: ['ARCHIVED'], to: 'IN_PROGRESS', event: 'JOURNEY_REOPENED' }");
    expect(repo).toContain("ARCHIVE: { from: ['DRAFT', 'IN_PROGRESS', 'PAUSED'], to: 'ARCHIVED', event: 'JOURNEY_ARCHIVED' }");
  });

  it("旅程命令清单保持既有白名单，未新增命令或表", () => {
    expect(repo).toContain("export const PERSONAL_JOURNEY_STATUSES = Object.freeze(['DRAFT', 'IN_PROGRESS', 'PAUSED', 'ARCHIVED']);");
    const migrations = src("packages/data-access/src/personal-experience-repository.mjs");
    expect(migrations).toContain("personal.journeys");
    expect(migrations).not.toMatch(/create table.*personal_journey_branch/i);
  });
});

describe("STC-06 Batch-11 PER-006 候选依据逐条回读（FE 只读）", () => {
  const panel = src("apps/web/app/personal/components/LiveRegionPanels.tsx");

  it("候选逐条展示依据引用标识，空时如实说不补齐", () => {
    expect(panel).toContain("function evidenceRefText");
    expect(panel).toContain('aria-label="候选依据回读"');
    expect(panel).toContain("依据引用：{evidenceRefText(ref)}");
    expect(panel).toContain("无依据引用：不按行为推断补齐候选依据。");
  });

  it("明确标注依据引用不是来源内容阅读权、候选不是正式兴趣", () => {
    expect(panel).toContain("依据引用只是只读引用标识，不代表获得来源内容阅读权；候选也尚未成为正式兴趣。");
  });

  it("候选生成门保持关闭，界面继续如实标注", () => {
    expect(panel).toContain("候选生成关闭 · G2 消费链未通过");
    expect(panel).toContain("Agent 候选生成在 G2 消费链通过前关闭");
  });
});
