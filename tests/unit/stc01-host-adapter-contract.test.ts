import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  WORKFACE_IDS,
  getWorkfaceAdapter,
  listRegisteredWorkfaces,
  registerWorkfaceAdapter,
  unregisterWorkfaceAdapter,
  type WorkfaceAdapter,
  type WorkfaceId,
} from "../../apps/web/app/lib/mohen/adapter-contract";
import { createInitialHostState } from "../../apps/web/app/lib/mohen/host-state";

// STC-01 G-05/C-06：宿主状态载体与六工作面适配器契约。
// 只验证注册/查询/隔离与诚实初始态；不构造任何事件或回执（P1-02 前 HOLD）。

const studioAdapter: WorkfaceAdapter = {
  id: "studio",
  label: "创作 Studio",
  capabilities: { context: false, taskStatus: false, receipt: false },
};

describe("STC-01 adapter contract", () => {
  it("covers the six workfaces", () => {
    assert.deepEqual([...WORKFACE_IDS], ["home", "exp", "studio", "watch", "personal", "admin"]);
  });

  it("registers and returns an immutable snapshot", () => {
    unregisterWorkfaceAdapter("studio");
    registerWorkfaceAdapter(studioAdapter);
    const fetched = getWorkfaceAdapter("studio");
    assert.ok(fetched);
    assert.equal(fetched.label, "创作 Studio");
    fetched.capabilities.context = true;
    const refetched = getWorkfaceAdapter("studio");
    assert.equal(refetched?.capabilities.context, false, "registry must not be mutated via snapshot");
  });

  it("rejects duplicate registration and keeps the original", () => {
    unregisterWorkfaceAdapter("studio");
    registerWorkfaceAdapter(studioAdapter);
    assert.throws(
      () => registerWorkfaceAdapter({ ...studioAdapter, label: "伪造第二个 Studio" }),
      /^Error: WORKFACE_ALREADY_REGISTERED:studio$/,
    );
    assert.equal(getWorkfaceAdapter("studio")?.label, "创作 Studio");
  });

  it("rejects unknown workface ids at runtime", () => {
    assert.throws(
      () => registerWorkfaceAdapter({ ...studioAdapter, id: "forge" as WorkfaceId }),
      /^Error: WORKFACE_UNKNOWN_ID:forge$/,
    );
  });

  it("unregisters and lists isolated snapshots", () => {
    unregisterWorkfaceAdapter("studio");
    registerWorkfaceAdapter(studioAdapter);
    const list = listRegisteredWorkfaces();
    assert.ok(list.some((a) => a.id === "studio"));
    list.pop();
    assert.ok(listRegisteredWorkfaces().some((a) => a.id === "studio"), "list snapshot must not mutate registry");
    unregisterWorkfaceAdapter("studio");
    assert.equal(getWorkfaceAdapter("studio"), undefined);
  });
});

describe("STC-01 host state carriers", () => {
  it("starts disconnected with no envelope or receipt", () => {
    const state = createInitialHostState();
    assert.equal(state.connection, "DISCONNECTED");
    assert.deepEqual(state.envelope, { taskId: null, taskPhase: null, summary: null });
    assert.deepEqual(state.receipt, { receiptId: null, state: null });
  });

  it("returns a fresh object per call", () => {
    const a = createInitialHostState();
    const b = createInitialHostState();
    assert.notEqual(a, b);
    assert.notEqual(a.envelope, b.envelope);
  });
});
