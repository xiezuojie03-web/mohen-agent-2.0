import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  ADMIN_WORKSPACES,
  DECISION_IDENTITIES,
  GOVERNANCE_PATHS,
  GOVERNANCE_QUEUES,
  LEGACY_ADMIN_ENTRIES,
} from "../../apps/web/lib/admin-workspaces";

// STC-03 A-01—A-04：Admin 八工作区/四类队列/六条治理路径/决策身份分离（结构定义）。
// 验证：合同名称固定、旧入口全部映射不丢失、未接入能力如实标记 HOLD、身份不合并。

describe("STC-03 admin workspaces", () => {
  it("defines the eight contract workspaces in order", () => {
    assert.deepEqual(
      ADMIN_WORKSPACES.map((w) => w.label),
      ["治理总览", "待治理工作", "作品治理", "知识资产治理", "用户与权限治理", "质控与治理规则", "治理记录", "平台运行"],
    );
  });

  it("every legacy entry maps to exactly one workspace (nothing silently dropped)", () => {
    for (const entry of LEGACY_ADMIN_ENTRIES) {
      const holders = ADMIN_WORKSPACES.filter((w) => w.legacy.includes(entry));
      assert.equal(holders.length, 1, `${entry} must map to exactly one workspace`);
    }
    const mapped = new Set(ADMIN_WORKSPACES.flatMap((w) => w.legacy));
    for (const entry of LEGACY_ADMIN_ENTRIES) assert.ok(mapped.has(entry));
  });

  it("defines the four contract queues with exactly one live queue", () => {
    assert.deepEqual(
      GOVERNANCE_QUEUES.map((q) => q.label),
      ["Agent自动处理队列", "Owner待决策队列", "独立审核/专业Gate等待队列", "异常与风险处理队列"],
    );
    assert.deepEqual(GOVERNANCE_QUEUES.filter((q) => q.live).map((q) => q.key), ["independent"]);
    for (const q of GOVERNANCE_QUEUES.filter((q) => !q.live)) {
      assert.ok(q.holdId, `${q.key} must carry its HOLD id`);
    }
  });

  it("defines the six governance paths with honest statuses", () => {
    assert.equal(GOVERNANCE_PATHS.length, 6);
    assert.deepEqual(GOVERNANCE_PATHS.map((p) => p.no), [1, 2, 3, 4, 5, 6]);
    for (const p of GOVERNANCE_PATHS) {
      assert.ok(["live", "partial", "hold"].includes(p.status));
      assert.ok(p.title.length > 0 && p.note.length > 0);
    }
    assert.ok(GOVERNANCE_PATHS.some((p) => p.status === "live"));
    assert.ok(GOVERNANCE_PATHS.some((p) => p.status === "hold"));
  });

  it("keeps decision identities separate and never merges them", () => {
    const roles = DECISION_IDENTITIES.map((d) => d.role);
    assert.deepEqual(roles, ["Creator", "Reviewer", "Operator", "Owner", "专业Gate", "Agent"]);
    for (const d of DECISION_IDENTITIES) assert.ok(d.note.length > 0);
  });

  it("HOLD workspaces declare their gate and no new truth source", () => {
    const holdWorkspaces = ADMIN_WORKSPACES.filter((w) => w.kind === "hold");
    assert.deepEqual(holdWorkspaces.map((w) => w.key), ["quality", "records"]);
    for (const w of holdWorkspaces) assert.equal(w.holdId, "H-13");
  });
});
