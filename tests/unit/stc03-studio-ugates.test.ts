import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { deriveActiveStage, deriveUGates, STAGE_LABELS, type UGateInputs } from "../../apps/web/lib/studio-ugates";

// STC-03 S-01：Studio 五阶段与 U0—U4 决策关口（纯函数推导）。
// B3 V1.21 §11.5.11.5 纠偏：U1／U3／U4 三个关口互相独立——
// 生成方案不是 U1；创建作品或提交动作不代替 U3；U4 只对已确认的精确修订授权提交。

const initial: UGateInputs = {
  userSentDelegation: false,
  researchHold: false,
  evidenceAccepted: false,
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

  it("U1 is confirmed only by explicitly accepting the evidence boundary", () => {
    // 生成方案（plansExist）不确认 U1：这是 §11.5.11.5 要求纠正的映射错误。
    const pending = deriveUGates(withState({ userSentDelegation: true }));
    assert.equal(pending[1].status, "pending");
    const accepted = deriveUGates(withState({ userSentDelegation: true, evidenceAccepted: true }));
    assert.equal(accepted[1].status, "confirmed");
    assert.equal(accepted[2].status, "pending");
    // 研究暂停时不确认 U1，显示依赖 HOLD。
    const held = deriveUGates(withState({ userSentDelegation: true, researchHold: true }));
    assert.equal(held[1].status, "hold");
    assert.equal(held[2].status, "hold");
  });

  it("U2 confirms on adoption, rejects on returning from comparison, holds on research pause", () => {
    const adopted = deriveUGates(withState({ userSentDelegation: true, evidenceAccepted: true, directionAdopted: true }));
    assert.equal(adopted[2].status, "confirmed");
    const returned = deriveUGates(withState({ userSentDelegation: true, evidenceAccepted: true, directionReturned: true }));
    assert.equal(returned[2].status, "rejected");
    const held = deriveUGates(withState({ userSentDelegation: true, researchHold: true }));
    assert.equal(held[2].status, "hold");
  });

  it("U3 confirms on the saved exact revision and never implies U4", () => {
    const saved = deriveUGates(withState({ userSentDelegation: true, evidenceAccepted: true, directionAdopted: true, versionSaved: true }));
    assert.equal(saved[3].status, "confirmed");
    assert.equal(saved[4].status, "pending");
  });

  it("U4 confirms only when submission is accepted, never from saving alone", () => {
    const submitted = deriveUGates(withState({ userSentDelegation: true, evidenceAccepted: true, directionAdopted: true, versionSaved: true, submitted: true }));
    assert.equal(submitted[3].status, "confirmed");
    assert.equal(submitted[4].status, "confirmed");
    // 只有提交标志、没有版本确认时，U3 不得变成已确认。
    const submittedOnly = deriveUGates(withState({ userSentDelegation: true, submitted: true }));
    assert.equal(submittedOnly[3].status, "pending");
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
    // 接受证据边界后才进入认识；仅生成方案不推进阶段。
    assert.equal(stageOf({ userSentDelegation: true, evidenceAccepted: true }), 2);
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

  it("U1 and U3 hints state that plan generation and submission are not confirmations", () => {
    const gates = deriveUGates(initial);
    assert.match(gates[1].confirmHint, /生成方案/);
    assert.match(gates[3].confirmHint, /创作阶段/);
  });
});
