import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  PERSONAL_DOMAINS,
  PERSONAL_REGION_KEYS,
  PERSONAL_REGIONS,
  PERSONAL_SERVICES,
  derivePersonalRegionState,
} from "../../apps/web/lib/personal-space";

// STC-04 P-01—P-03：个人空间五区域/A—H 责任分组/服务状态（结构定义）。
// 验证：合同名称固定、所有区域与服务诚实未接入、Grant 默认 DENY、不伪造兴趣/进度/收藏。

describe("STC-04 personal space structure", () => {
  it("defines the five contract regions in order", () => {
    assert.deepEqual(
      PERSONAL_REGIONS.map((r) => r.label),
      ["探索概览", "兴趣脉络", "继续体验", "我的旅程", "个人资料与控制"],
    );
    assert.deepEqual(PERSONAL_REGION_KEYS, ["overview", "interest", "continue", "journey", "control"]);
  });

  it("defines the A—H personal object responsibilities as logical groups", () => {
    assert.deepEqual(
      PERSONAL_DOMAINS.map((d) => `${d.code}${d.name}`),
      [
        "A身份与控制",
        "B兴趣脉络",
        "C体验与收藏",
        "D恢复与Resume",
        "E个人旅程",
        "F成长与里程碑",
        "G收藏、专题集与札记",
        "HAgent建议、个人数据授权与撤回",
      ],
    );
    assert.equal(PERSONAL_DOMAINS.length, 8);
    // A—H 是逻辑责任分组，不等于八张表。
    assert.ok(PERSONAL_DOMAINS.every((d) => d.code && d.name && d.note));
  });

  it("marks every personal service honestly NOT_CONNECTED with a HOLD id", () => {
    assert.equal(PERSONAL_SERVICES.length, 6);
    for (const service of PERSONAL_SERVICES) {
      assert.match(service.holdId, /H-09|H-10|H-14|H-15/);
      assert.ok(service.note.length > 0);
    }
    const grant = PERSONAL_SERVICES.find((s) => s.key === "grant");
    assert.ok(grant);
    assert.ok(grant.note.includes("默认 DENY"));
    assert.ok(grant.note.includes("可撤回"));
    assert.ok(grant.note.includes("阻止后续读取、推断、外传与缓存复用"));
  });

  it("derives every region as NOT_CONNECTED without inventing data", () => {
    for (const region of PERSONAL_REGION_KEYS) {
      const state = derivePersonalRegionState(region);
      assert.equal(state.status, "NOT_CONNECTED");
      assert.ok(state.holdId.length > 0);
      assert.ok(state.note.length > 0);
    }
  });

  it("keeps the no-implicit-interest guardrail in the interest region", () => {
    const state = derivePersonalRegionState("interest");
    assert.ok(state.note.includes("兴趣必须由你确认"));
    assert.ok(state.note.includes("点击、停留与观看不会被当作兴趣"));
  });

  it("keeps resume re-verification semantics in the continue region", () => {
    const state = derivePersonalRegionState("continue");
    assert.ok(state.note.includes("重新核验"));
  });

  // B3 §11.7.1 第3条：概览只汇总真实接入的数据；G2（收藏/专题集/札记）已接通，不得再写成整体未接入。
  it("describes the overview as partial: real saves/collections/notes, honest HOLD elsewhere", () => {
    const overview = derivePersonalRegionState("overview");
    assert.ok(overview.note.includes("收藏、专题集与札记"));
    assert.ok(overview.note.includes("兴趣脉络、继续体验与我的旅程"));
    assert.ok(overview.note.includes("不展示任何伪造的兴趣、进度或收藏"));
    const favorites = PERSONAL_SERVICES.find((s) => s.key === "favorites");
    assert.ok(favorites);
    assert.match(favorites.holdId, /H-14\/H-15/);
    assert.ok(favorites.note.includes("已接通真实个人服务"));
    assert.ok(!favorites.note.includes("尚未接入"));
  });
});
