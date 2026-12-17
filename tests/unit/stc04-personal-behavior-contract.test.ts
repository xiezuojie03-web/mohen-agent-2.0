import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  PERSONAL_BEHAVIOR_CONTRACTS,
  PERSONAL_BEHAVIOR_KINDS,
  derivePersonalBehaviorWiring,
} from "../../apps/web/lib/personal-behavior-contract";

// STC-04 W-05：个人行为服务契约模块。
// 验证：只记录用户明确动作、精确源对象@修订、Grant 默认 DENY、
// WATCH 个人关系端点按 STC-05 接线前恒为未接入。

describe("STC-04 personal behavior contract", () => {
  it("defines the five personal behavior kinds", () => {
    assert.deepEqual(PERSONAL_BEHAVIOR_KINDS, ["favorite", "note", "resume", "journey", "interest-confirm"]);
    assert.deepEqual(
      PERSONAL_BEHAVIOR_CONTRACTS.map((c) => c.kind),
      PERSONAL_BEHAVIOR_KINDS,
    );
  });

  it("requires explicit user action for every behavior", () => {
    for (const contract of PERSONAL_BEHAVIOR_CONTRACTS) {
      assert.equal(contract.explicitUserActionRequired, true);
      assert.equal(contract.grantSemantics, "PERSONAL_DATA_GRANT_DEFAULT_DENY");
    }
  });

  it("requires typed ref + exact revision for content-referencing behaviors", () => {
    for (const contract of PERSONAL_BEHAVIOR_CONTRACTS) {
      if (contract.kind === "interest-confirm") {
        assert.equal(contract.typedRefAndExactRevision, false);
      } else {
        assert.equal(contract.typedRefAndExactRevision, true);
      }
    }
  });

  it("keeps the WATCH endpoint NOT_CONNECTED in the static contract", () => {
    for (const contract of PERSONAL_BEHAVIOR_CONTRACTS) {
      assert.equal(contract.watchEndpoint, "NOT_CONNECTED");
    }
  });

  it("derives NOT_CONNECTED while any dependency service is missing", () => {
    const cases: Array<{
      personalServiceConnected: boolean;
      grantServiceConnected: boolean;
      watchEndpointConnected: boolean;
      missing: string[];
    }> = [
      { personalServiceConnected: false, grantServiceConnected: false, watchEndpointConnected: false, missing: ["personalService(H-14/H-15)", "personalDataGrant(H-09/H-10)", "watchEndpoint(STC-05)"] },
      { personalServiceConnected: true, grantServiceConnected: false, watchEndpointConnected: false, missing: ["personalDataGrant(H-09/H-10)", "watchEndpoint(STC-05)"] },
      { personalServiceConnected: true, grantServiceConnected: true, watchEndpointConnected: false, missing: ["watchEndpoint(STC-05)"] },
      { personalServiceConnected: true, grantServiceConnected: false, watchEndpointConnected: true, missing: ["personalDataGrant(H-09/H-10)"] },
      { personalServiceConnected: false, grantServiceConnected: true, watchEndpointConnected: true, missing: ["personalService(H-14/H-15)"] },
    ];
    for (const c of cases) {
      const wiring = derivePersonalBehaviorWiring(c);
      assert.equal(wiring.connected, false);
      assert.equal(wiring.watchEndpoint, "NOT_CONNECTED");
      assert.deepEqual(wiring.missing, c.missing);
    }
  });

  it("derives CONNECTED only when all three services are actually wired", () => {
    const wiring = derivePersonalBehaviorWiring({
      personalServiceConnected: true,
      grantServiceConnected: true,
      watchEndpointConnected: true,
    });
    assert.deepEqual(wiring, { connected: true, watchEndpoint: "CONNECTED", missing: [] });
  });
});
