import { afterEach, beforeEach, describe, it, vi } from "vitest";
import assert from "node:assert/strict";
import {
  DemoMohenAdapter,
  demoCheckpoint,
  demoExecutionReceipt,
  demoResultRefsFor,
  visibleStateForReceipt,
} from "../../../apps/web/app/lib/mohen/demo/DemoMohenAdapter";
import {
  enterDemoSession,
  exitDemoSession,
  readDemoSession,
} from "../../../apps/web/app/lib/mohen/demo/demo-session";
import { DEMO_DISCLAIMER, DEMO_MOHEN_SUGGESTIONS } from "../../../apps/web/app/lib/mohen/demo/demo-fixtures";

// STC-01 §12.2/§13.6.8 DemoMohenAdapter：确定性Mock适配器。
// 固定时序状态机：DRAFT→QUEUED→RUNNING→WAITING_CONFIRMATION→(确认)RUNNING→COMPLETED / (拒绝)CANCELLED。
// 全部产出 simulated；绝不调用Live API/DB/Provider；页面导航后从DemoSession恢复同一任务。
// vitest fake timers 在 node 环境确定性推进（适配器统一走 globalThis.setTimeout）。

const STEP_DELAYS_MS: Record<number, number> = { 1: 250, 2: 600, 3: 900, 4: 500, 5: 700 };

function installStorageMock() {
  const map = new Map<string, string>();
  (globalThis as unknown as { window: unknown }).window = {
    sessionStorage: {
      getItem: (key: string) => (map.has(key) ? map.get(key)! : null),
      setItem: (key: string, value: string) => {
        map.set(key, value);
      },
      removeItem: (key: string) => {
        map.delete(key);
      },
    },
  };
  return map;
}

function clearWindowMock() {
  delete (globalThis as unknown as { window?: unknown }).window;
}

function createStudioTask(adapter: DemoMohenAdapter) {
  adapter.createTask({
    surface: "studio",
    userInput: "把金泽桥志的修订核对清单整理成待办",
    intent: "demo_task",
    purpose: "demo",
    scope: ["demo:project/jinze-water-town-notes"],
  });
}

describe("STC-01 DemoMohenAdapter deterministic flow", () => {
  beforeEach(() => {
    installStorageMock();
    vi.useFakeTimers();
    enterDemoSession("demo:creator");
  });
  afterEach(() => {
    vi.useRealTimers();
    exitDemoSession();
    clearWindowMock();
  });

  it("advances DRAFT → QUEUED → RUNNING → WAITING_CONFIRMATION on fixed delays", () => {
    const adapter = new DemoMohenAdapter();
    createStudioTask(adapter);
    assert.equal(readDemoSession()?.mohenTask?.state, "DRAFT");

    vi.advanceTimersByTime(STEP_DELAYS_MS[1]);
    assert.equal(readDemoSession()?.mohenTask?.state, "QUEUED");

    vi.advanceTimersByTime(STEP_DELAYS_MS[2]);
    assert.equal(readDemoSession()?.mohenTask?.state, "RUNNING");

    vi.advanceTimersByTime(STEP_DELAYS_MS[3]);
    const task = readDemoSession()?.mohenTask;
    assert.equal(task?.state, "AWAITING_USER_CONFIRMATION");
    assert.ok(task?.proposal, "must carry a proposal at confirmation");
    assert.ok(task?.proposal.requiresConfirmation);
    assert.ok(task?.messages.some((m) => m.kind === "confirmation_request"));
    adapter.dispose();
  });

  it("confirm → RUNNING → COMPLETED with simulated receipts, checkpoint and result refs", () => {
    const adapter = new DemoMohenAdapter();
    createStudioTask(adapter);
    vi.advanceTimersByTime(STEP_DELAYS_MS[1] + STEP_DELAYS_MS[2] + STEP_DELAYS_MS[3]);
    const taskId = readDemoSession()?.mohenTask?.taskId;
    assert.ok(taskId);

    adapter.confirmAction(true);
    vi.advanceTimersByTime(STEP_DELAYS_MS[4]);
    assert.equal(readDemoSession()?.mohenTask?.state, "RUNNING");
    vi.advanceTimersByTime(STEP_DELAYS_MS[5]);
    const task = readDemoSession()?.mohenTask;
    assert.equal(task?.state, "COMPLETED");
    assert.ok(task?.messages.some((m) => m.kind === "receipt"));

    const receipt = demoExecutionReceipt(taskId);
    assert.equal(receipt.kind, "demo_execution");
    assert.equal(receipt.simulated, true, "demo receipts must stay marked simulated");
    const checkpoint = demoCheckpoint(taskId);
    assert.equal(checkpoint.kind, "demo_checkpoint");
    assert.equal(checkpoint.simulated, true);
    const refs = demoResultRefsFor("studio");
    assert.ok(refs.length > 0);
    assert.ok(refs.every((ref) => ref.dataMode === "DEMO"));
    adapter.dispose();
  });

  it("reject → CANCELLED immediately and never continues", () => {
    const adapter = new DemoMohenAdapter();
    createStudioTask(adapter);
    vi.advanceTimersByTime(STEP_DELAYS_MS[1] + STEP_DELAYS_MS[2] + STEP_DELAYS_MS[3]);
    adapter.confirmAction(false);
    const task = readDemoSession()?.mohenTask;
    assert.equal(task?.state, "CANCELLED");
    assert.equal(task?.proposal, null);
    // 再推进任何时间也不得继续执行。
    vi.advanceTimersByTime(60_000);
    assert.equal(readDemoSession()?.mohenTask?.state, "CANCELLED");
    adapter.dispose();
  });

  it("confirmation outside AWAITING_USER_CONFIRMATION is a no-op", () => {
    const adapter = new DemoMohenAdapter();
    createStudioTask(adapter);
    adapter.confirmAction(true);
    assert.equal(readDemoSession()?.mohenTask?.state, "DRAFT");
    adapter.dispose();
  });

  it("a new adapter restores the same task from DemoSession (cross-navigation inheritance)", () => {
    const first = new DemoMohenAdapter();
    createStudioTask(first);
    vi.advanceTimersByTime(STEP_DELAYS_MS[1] + STEP_DELAYS_MS[2] + STEP_DELAYS_MS[3]);
    const taskId = readDemoSession()?.mohenTask?.taskId;
    first.dispose();

    const second = new DemoMohenAdapter();
    const restored = second.restore();
    assert.ok(restored);
    assert.equal(restored.taskId, taskId, "navigation must restore the same demo task");
    assert.equal(restored.state, "AWAITING_USER_CONFIRMATION");
    second.dispose();
  });

  it("reset clears the task and handoff trail", () => {
    const adapter = new DemoMohenAdapter();
    createStudioTask(adapter);
    vi.advanceTimersByTime(STEP_DELAYS_MS[1]);
    adapter.reset();
    const session = readDemoSession();
    assert.equal(session?.mohenTask, null);
    assert.deepEqual(session?.handoffTrail, []);
    adapter.dispose();
  });

  it("all messages and the suggestion fixture are marked simulated, never real provider output", () => {
    const adapter = new DemoMohenAdapter();
    createStudioTask(adapter);
    vi.advanceTimersByTime(STEP_DELAYS_MS[1] + STEP_DELAYS_MS[2] + STEP_DELAYS_MS[3]);
    const task = readDemoSession()?.mohenTask;
    assert.ok(task);
    assert.ok(task.messages.length > 0);
    assert.ok(task.messages.every((m) => m.simulated === true), "every demo message must be marked simulated");
    assert.ok(DEMO_MOHEN_SUGGESTIONS.length > 0);
    assert.ok(DEMO_MOHEN_SUGGESTIONS.every((s) => s.surface === "home" || s.surface === "exp" || s.surface === "studio" || s.surface === "watch" || s.surface === "personal" || s.surface === "admin"));
    assert.match(DEMO_DISCLAIMER, /演示样例/);
    adapter.dispose();
  });

  it("after dispose the adapter stops producing transitions", () => {
    const adapter = new DemoMohenAdapter();
    createStudioTask(adapter);
    adapter.dispose();
    vi.advanceTimersByTime(10_000);
    assert.equal(readDemoSession()?.mohenTask?.state, "DRAFT");
  });

  it("maps TaskReceipt states to MoHen visible states (§11.2 subset)", () => {
    assert.equal(visibleStateForReceipt("DRAFT"), "RUNNING");
    assert.equal(visibleStateForReceipt("QUEUED"), "RUNNING");
    assert.equal(visibleStateForReceipt("RUNNING"), "RUNNING");
    assert.equal(visibleStateForReceipt("AWAITING_USER_CONFIRMATION"), "WAITING_CONFIRMATION");
    assert.equal(visibleStateForReceipt("WAITING_INPUT"), "WAITING_INPUT");
    assert.equal(visibleStateForReceipt("BLOCKED"), "BLOCKED");
    assert.equal(visibleStateForReceipt("COMPLETED"), "RESULT");
    assert.equal(visibleStateForReceipt("PARTIAL"), "RESULT");
    assert.equal(visibleStateForReceipt("CANCELLED"), "ERROR");
    assert.equal(visibleStateForReceipt("FAILED"), "ERROR");
    assert.equal(visibleStateForReceipt("AUTHORIZATION_REVOKED"), "ERROR");
  });
});
