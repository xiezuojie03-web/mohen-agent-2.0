import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  ADMIN_WORKSPACES,
  DECISION_IDENTITIES,
  GOVERNANCE_PATHS,
  GOVERNANCE_QUEUES,
  LEGACY_ADMIN_ENTRIES,
  QUEUE_STATE_LABELS,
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
    // 质控域已建规则/机审范围/升级规则的可读与 Owner 签发通道（机器检查记录仍只有机器身份可写），
    // 故如实标「部分接通」而不是整块 HOLD；两个工作区仍各自挂 H-13，不宣称 HOLD 已关闭。
    const gated = ADMIN_WORKSPACES.filter((w) => w.holdId);
    assert.deepEqual(gated.map((w) => w.key), ["quality", "records"]);
    for (const w of gated) assert.equal(w.holdId, "H-13");
    assert.equal(ADMIN_WORKSPACES.find((w) => w.key === "quality")?.kind, "partial");
    assert.equal(ADMIN_WORKSPACES.find((w) => w.key === "records")?.kind, "partial");
  });

  // A-02（B3 §11.6.2）：四队列必须各自声明可追溯的真实数据来源、进入条件与动作边界，
  // 且「部分接通」不得写成「已接通」。
  it("every queue declares real source tables, entry condition and action boundary", () => {
    for (const q of GOVERNANCE_QUEUES) {
      assert.ok(q.sourceTables.length > 0, `${q.key} must declare real source tables`);
      for (const t of q.sourceTables) assert.match(t, /^(public|studio|control|publication)\./);
      assert.ok(q.entryCondition.length > 0, `${q.key} must declare entry condition`);
      assert.ok(q.actionBoundary.length > 0, `${q.key} must declare action boundary`);
      assert.ok(["live", "partial", "not_connected"].includes(q.state));
      if (q.state === "not_connected") assert.ok(q.holdId, `${q.key} must carry its HOLD id`);
    }
  });

  it("independent queue is partial (not fully live) and never claims gate closure", () => {
    const independent = GOVERNANCE_QUEUES.find((q) => q.key === "independent");
    assert.ok(independent);
    assert.equal(independent.state, "partial");
    assert.ok(independent.sourceTables.includes("control.gate_candidates"));
    // 六门独立签发在生产已真实运行，说明里不得再挂「尚未接入」；同时写清管理界面不代签。
    assert.ok(!independent.note.includes("尚未接入"), "independent note must not claim the chain is unwired");
    assert.ok(independent.note.includes("不代签"), "independent note must state the admin never signs for the reviewer");
    assert.equal(QUEUE_STATE_LABELS.partial, "部分接通");
    assert.equal(QUEUE_STATE_LABELS.not_connected, "未接入HOLD");
  });

  // 只读投影接通后，未接通的只剩动作；说明文字不得再说「投影服务尚未接入」。
  it("queues with a live read projection never claim the projection is unwired", () => {
    for (const q of GOVERNANCE_QUEUES) {
      assert.ok(
        !q.note.includes("投影服务尚未接入"),
        `${q.key} note still claims the projection service is unwired`
      );
      if (q.holdId) assert.ok(q.note.includes("尚未接入") || q.note.includes("不代签"), `${q.key} must say what is still missing`);
    }
  });
});
