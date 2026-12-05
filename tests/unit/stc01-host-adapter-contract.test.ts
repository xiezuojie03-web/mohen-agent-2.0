import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  WORKFACE_IDS,
  getWorkfaceAdapter,
  getRegisteredWorkfaceCount,
  listRegisteredWorkfaces,
  notifyWorkfaceContextChange,
  registerWorkfaceAdapter,
  registerWorkfaceAdapterIfAbsent,
  subscribeWorkfaceRegistry,
  unregisterWorkfaceAdapter,
  type WorkfaceAdapter,
  type WorkfaceId,
} from "../../apps/web/app/lib/mohen/adapter-contract";
import { createInitialHostState } from "../../apps/web/app/lib/mohen/host-state";

// STC-01 G-05/C-06：宿主状态载体与六工作面适配器契约 V2。
// V2 从声明式布尔值升级为行为合同（getContext/getAllowedActions/getReturnAnchor/subscribeTaskState）。
// 只验证注册/查询/隔离/通知与诚实初始态；不构造任何事件或回执（P1-02 前 HOLD）。

function makeAdapter(id: WorkfaceId, label: string): WorkfaceAdapter {
  return {
    id,
    label,
    getContext: () => ({
      surface: id,
      label,
      typedObjectRefs: [],
      returnAnchor: { surface: id, path: `/${id === "home" ? "" : id}` },
      updatedAt: new Date().toISOString(),
    }),
    getAllowedActions: () => [],
    getReturnAnchor: () => ({ surface: id, path: `/${id === "home" ? "" : id}` }),
    subscribeTaskState: () => () => {},
  };
}

const studioAdapter = makeAdapter("studio", "创作 Studio");

describe("STC-01 adapter contract V2", () => {
  it("covers the six workfaces", () => {
    assert.deepEqual([...WORKFACE_IDS], ["home", "exp", "studio", "watch", "personal", "admin"]);
  });

  it("registers and returns an isolated snapshot", () => {
    unregisterWorkfaceAdapter("studio");
    registerWorkfaceAdapter(studioAdapter);
    const fetched = getWorkfaceAdapter("studio");
    assert.ok(fetched);
    assert.equal(fetched.label, "创作 Studio");
    fetched.label = "被篡改";
    assert.equal(getWorkfaceAdapter("studio")?.label, "创作 Studio", "registry must not be mutated via snapshot");
    unregisterWorkfaceAdapter("studio");
  });

  it("V2 adapter exposes the behavior contract, not boolean capabilities", () => {
    assert.equal(typeof studioAdapter.getContext, "function");
    assert.equal(typeof studioAdapter.getAllowedActions, "function");
    assert.equal(typeof studioAdapter.getReturnAnchor, "function");
    assert.equal(typeof studioAdapter.subscribeTaskState, "function");
    const context = studioAdapter.getContext();
    assert.ok(context);
    assert.equal(context.surface, "studio");
    // Live 接线前 getAllowedActions 诚实为空列表（不冒充已接线能力）。
    assert.deepEqual(studioAdapter.getAllowedActions(), []);
  });

  it("rejects duplicate registration and keeps the original", () => {
    unregisterWorkfaceAdapter("studio");
    registerWorkfaceAdapter(studioAdapter);
    assert.throws(
      () => registerWorkfaceAdapter({ ...studioAdapter, label: "伪造第二个 Studio" }),
      /^Error: WORKFACE_ALREADY_REGISTERED:studio$/,
    );
    assert.equal(getWorkfaceAdapter("studio")?.label, "创作 Studio");
    unregisterWorkfaceAdapter("studio");
  });

  it("IfAbsent registration is idempotent for the same surface", () => {
    unregisterWorkfaceAdapter("studio");
    registerWorkfaceAdapterIfAbsent(studioAdapter);
    registerWorkfaceAdapterIfAbsent({ ...studioAdapter, label: "第二次声明" });
    assert.equal(getWorkfaceAdapter("studio")?.label, "创作 Studio");
    unregisterWorkfaceAdapter("studio");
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

  it("notifies registry listeners on register/unregister/context change; unsubscribed listeners stop firing", () => {
    unregisterWorkfaceAdapter("studio");
    const events: string[] = [];
    const unsubscribe = subscribeWorkfaceRegistry(() => events.push("tick"));
    registerWorkfaceAdapter(studioAdapter);
    notifyWorkfaceContextChange();
    unregisterWorkfaceAdapter("studio");
    unsubscribe();
    notifyWorkfaceContextChange();
    assert.deepEqual(events, ["tick", "tick", "tick"]);
  });

  it("reports the registered workface count", () => {
    unregisterWorkfaceAdapter("studio");
    unregisterWorkfaceAdapter("watch");
    registerWorkfaceAdapter(studioAdapter);
    registerWorkfaceAdapter(makeAdapter("watch", "观看 WATCH"));
    assert.equal(getRegisteredWorkfaceCount(), 2);
    unregisterWorkfaceAdapter("studio");
    unregisterWorkfaceAdapter("watch");
  });
});

describe("STC-01 host state carriers", () => {
  it("starts NOT_CONNECTED/QUIET with no envelope, receipt or checkpoint", () => {
    const state = createInitialHostState();
    assert.equal(state.mode, "LIVE");
    assert.equal(state.connection, "NOT_CONNECTED");
    assert.equal(state.visibleState, "QUIET");
    assert.equal(state.envelope, null);
    assert.equal(state.receipt, null);
    assert.equal(state.checkpoint, null);
    assert.equal(state.activeSurface, null);
    assert.equal(state.lastError, null);
  });

  it("returns a fresh object per call", () => {
    const a = createInitialHostState();
    const b = createInitialHostState();
    assert.notEqual(a, b);
    assert.equal(a.envelope, null);
    assert.equal(b.receipt, null);
  });
});
