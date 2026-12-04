import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { deriveActiveStage, deriveUGates, STAGE_LABELS, type UGateInputs } from "../../apps/web/lib/studio-ugates";

// STC-03 S-01：Studio 五阶段与 U0—U4 决策关口（纯函数推导）。
// 验证：页面进入不等于确认；每关口的确认/拒绝返回/依赖HOLD 均按真实状态派生；
// U门与D/L/G不混淆（推导只吃用户可见状态，不吃生产资格）。

const initial: UGateInputs = {
  userSentDelegation: false,
  researchHold: false,
  directionRequested: false,
  directionAdopted: false,
  directionReturned: false,
  versionSaved: false,
  submitted: false,
};

function withState(partial: Partial<UGateInputs>): UGateInputs {
  return { ...initial, ...partial };
}

describe("STC-03 studio U gates", () => {
  it("defines the five contract stages in order", () => {
    assert.deepEqual([...STAGE_LABELS], ["委托", "研究", "认识", "创作", "交付"]);
  });

  it("entering the page confirms nothing: all gates pending", () => {
    const gates = deriveUGates(initial);
    assert.deepEqual(gates.map((g) => g.status), ["pending", "pending", "pending", "pending", "pending"]);
    assert.equal(deriveActiveStage({ ...initial, plansExist: false, beatsExist: false }), 0);
  });

  it("U0 is confirmed only by actually sending a delegation", () => {
    const gates = deriveUGates(withState({ userSentDelegation: true }));
    assert.equal(gates[0].status, "confirmed");
    assert.equal(gates[1].status, "pending");
    assert.equal(deriveActiveStage({ ...withState({ userSentDelegation: true }), plansExist: false, beatsExist: false }), 1);
  });

  it("U1 is confirmed by requesting direction, and held when research is paused", () => {
    const requested = deriveUGates(withState({ userSentDelegation: true, directionRequested: true }));
    assert.equal(requested[1].status, "confirmed");
    const held = deriveUGates(withState({ userSentDelegation: true, researchHold: true }));
    assert.equal(held[1].status, "hold");
    assert.equal(held[2].status, "hold");
  });

  it("U2 confirms on adoption, rejects on returning from comparison, holds on research pause", () => {
    const adopted = deriveUGates(withState({ userSentDelegation: true, directionRequested: true, directionAdopted: true }));
    assert.equal(adopted[2].status, "confirmed");
    const returned = deriveUGates(withState({ userSentDelegation: true, directionRequested: true, directionReturned: true }));
    assert.equal(returned[2].status, "rejected");
    const held = deriveUGates(withState({ userSentDelegation: true, researchHold: true }));
    assert.equal(held[2].status, "hold");
  });

  it("U3 confirms when the work version is saved; U4 only when submission is accepted", () => {
    const saved = deriveUGates(withState({ userSentDelegation: true, directionRequested: true, directionAdopted: true, versionSaved: true }));
    assert.equal(saved[3].status, "confirmed");
    assert.equal(saved[4].status, "pending");
    const submitted = deriveUGates(withState({ userSentDelegation: true, directionRequested: true, directionAdopted: true, versionSaved: true, submitted: true }));
    assert.equal(submitted[3].status, "confirmed");
    assert.equal(submitted[4].status, "confirmed");
  });

  it("holds later unconfirmed gates while research is paused, without touching confirmed ones", () => {
    const gates = deriveUGates(withState({ userSentDelegation: true, researchHold: true }));
    assert.equal(gates[0].status, "confirmed");
    assert.deepEqual(gates.slice(1).map((g) => g.status), ["hold", "hold", "hold", "hold"]);
  });

  it("active stage follows the confirmed flow: research → recognition → creation → delivery", () => {
    const stageOf = (partial: Partial<UGateInputs> & { plansExist?: boolean; beatsExist?: boolean }) =>
      deriveActiveStage({ ...initial, ...partial, plansExist: partial.plansExist ?? false, beatsExist: partial.beatsExist ?? false });
    assert.equal(stageOf({}), 0);
    assert.equal(stageOf({ userSentDelegation: true }), 1);
    assert.equal(stageOf({ userSentDelegation: true, plansExist: true }), 2);
    assert.equal(stageOf({ userSentDelegation: true, directionAdopted: true }), 3);
    assert.equal(stageOf({ userSentDelegation: true, directionAdopted: true, beatsExist: true }), 3);
    assert.equal(stageOf({ userSentDelegation: true, directionAdopted: true, versionSaved: true }), 4);
    assert.equal(stageOf({ userSentDelegation: true, submitted: true }), 4);
  });

  it("every gate carries confirm and return hints", () => {
    const gates = deriveUGates(initial);
    for (const gate of gates) {
      assert.ok(gate.confirmHint.length > 0);
      assert.ok(gate.returnHint.length > 0);
      assert.ok(["U0", "U1", "U2", "U3", "U4"].includes(gate.key));
    }
  });
});
