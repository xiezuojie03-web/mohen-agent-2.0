import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  DEMO_ACTOR_ROLES,
  EXPERIENCE_ACTION_TYPES,
  MOHEN_VISIBLE_STATES,
  TASK_RECEIPT_STATES,
  WORKFACE_IDS,
  WORKFACE_LABELS,
} from "../../../apps/web/app/lib/mohen/types";
import {
  DEMO_FIXTURE_VERSION,
  DEMO_TYPED_REFS,
} from "../../../apps/web/app/lib/mohen/demo/demo-fixtures";

// STC-01 类型合同静态守卫：十二态TaskReceipt、十态可见状态、六工作面、
// 五个DemoActor、受控体验动作集合；Demo TypedRef 一律 DEMO + demo: 命名空间。

describe("STC-01 typed contracts", () => {
  it("keeps the EXPERIENCE §9.3 twelve TaskReceipt states verbatim", () => {
    assert.deepEqual([...TASK_RECEIPT_STATES], [
      "DRAFT",
      "AWAITING_USER_CONFIRMATION",
      "QUEUED",
      "RUNNING",
      "WAITING_INPUT",
      "BLOCKED",
      "PARTIAL",
      "COMPLETED",
      "STOPPED",
      "CANCELLED",
      "FAILED",
      "AUTHORIZATION_REVOKED",
    ]);
    assert.equal(TASK_RECEIPT_STATES.length, 12);
  });

  it("keeps the §11.2 ten visible MoHen states", () => {
    assert.deepEqual([...MOHEN_VISIBLE_STATES], [
      "QUIET",
      "HINT",
      "OPEN",
      "COLLABORATING",
      "WAITING_CONFIRMATION",
      "RUNNING",
      "WAITING_INPUT",
      "BLOCKED",
      "RESULT",
      "ERROR",
    ]);
    assert.equal(MOHEN_VISIBLE_STATES.length, 10);
  });

  it("covers six workfaces with labels for every surface", () => {
    assert.equal(WORKFACE_IDS.length, 6);
    for (const id of WORKFACE_IDS) {
      assert.ok(WORKFACE_LABELS[id], `missing label for ${id}`);
    }
  });

  it("defines five DemoActors that never map to public.users", () => {
    assert.equal(DEMO_ACTOR_ROLES.length, 5);
    assert.ok(DEMO_ACTOR_ROLES.every((role) => role.startsWith("demo:")));
  });

  it("restricts experience actions to the controlled confirmation/task subset", () => {
    assert.deepEqual([...EXPERIENCE_ACTION_TYPES], [
      "confirm",
      "reject",
      "open_result",
      "return_anchor",
      "continue",
      "pause",
      "resume",
      "cancel",
      "retry",
    ]);
  });

  it("keeps every demo TypedRef in DEMO mode under the demo: namespace (single manifest, version 1)", () => {
    assert.equal(DEMO_FIXTURE_VERSION, 1);
    const refs = Object.values(DEMO_TYPED_REFS);
    assert.ok(refs.length > 0);
    for (const ref of refs) {
      assert.equal(ref.dataMode, "DEMO");
      assert.ok(ref.id.startsWith("demo:"), `demo ref must use the demo: namespace, got ${ref.id}`);
      assert.ok(ref.sourceSurface, "demo refs must carry a source surface");
    }
  });
});
