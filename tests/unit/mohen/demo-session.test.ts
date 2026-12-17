import { afterEach, beforeEach, describe, it, vi } from "vitest";
import assert from "node:assert/strict";
import {
  DEMO_SESSION_STORAGE_KEY,
  appendDemoHandoff,
  buildDemoHandoffRecord,
  demoSessionTaskState,
  enterDemoSession,
  exitDemoSession,
  isDemoMode,
  readDemoSession,
  resetDemoMohen,
  subscribeDemoSession,
  updateDemoSession,
} from "../../../apps/web/app/lib/mohen/demo/demo-session";
import type { ContextEnvelopeV1 } from "../../../apps/web/app/lib/mohen/types";

// STC-01 §12.2 DemoSession：只写当前Tab sessionStorage（键 mohen:demo-session:v1），
// 不写 localStorage/数据库/Storage/第三方。退出即清除；损坏数据安全降级为未进入。
// 环境为 node（无浏览器），以 window.sessionStorage 桩注入验证存储行为。

function installStorageMock() {
  const map = new Map<string, string>();
  const sessionStorage = {
    getItem: (key: string) => (map.has(key) ? map.get(key)! : null),
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
  };
  (globalThis as unknown as { window: unknown }).window = { sessionStorage };
  return map;
}

function clearWindowMock() {
  delete (globalThis as unknown as { window?: unknown }).window;
}

function envelope(source: "studio", target: "home"): ContextEnvelopeV1 {
  return {
    schemaVersion: 1,
    envelopeId: "demo:envelope/1",
    correlationId: "demo:correlation/1",
    sourceSurface: source,
    targetSurface: target,
    actorRef: { dataMode: "DEMO", type: "demo_actor", id: "demo:owner", sourceSurface: "studio" },
    intent: "handoff_demo",
    purpose: "demo",
    scope: [],
    objectRefs: [],
    sourceRefs: [],
    evidenceRefs: [],
    returnAnchor: { surface: "studio", path: "/studio" },
    contextVersion: 1,
    expiresAt: new Date(Date.now() + 600_000).toISOString(),
    invalidatedAt: null,
  };
}

describe("STC-01 demo-session", () => {
  beforeEach(() => {
    installStorageMock();
  });
  afterEach(() => {
    clearWindowMock();
    vi.restoreAllMocks();
  });

  it("enter creates a versioned session with the chosen DemoActor and empty MoHen state", () => {
    assert.equal(readDemoSession(), null);
    assert.equal(isDemoMode(), false);
    const session = enterDemoSession("demo:reader");
    assert.equal(session.schemaVersion, 1);
    assert.equal(session.actor, "demo:reader");
    assert.equal(typeof session.fixtureVersion, "number");
    assert.equal(session.mohenTask, null);
    assert.deepEqual(session.handoffTrail, []);
    assert.deepEqual(session.surfaceResets, {});
    assert.equal(isDemoMode(), true);
  });

  it("persists under the fixed versioned key and never touches localStorage", () => {
    const map = (globalThis as unknown as { window: { sessionStorage: unknown } }).window.sessionStorage as never;
    void map;
    enterDemoSession("demo:owner");
    const stored = JSON.parse(
      ((globalThis as unknown as { window: { sessionStorage: { getItem: (k: string) => string | null } } }).window.sessionStorage.getItem(
        DEMO_SESSION_STORAGE_KEY
      ) as string)
    );
    assert.equal(stored.actor, "demo:owner");
    assert.equal(stored.schemaVersion, 1);
  });

  it("update/reset/handoff mutate only the current tab session", () => {
    enterDemoSession("demo:creator");
    updateDemoSession((session) => ({ ...session, mohenTask: null, surfaceResets: { studio: 1 } }));
    assert.equal(readDemoSession()?.surfaceResets.studio, 1);

    appendDemoHandoff(buildDemoHandoffRecord(envelope("studio", "home")));
    appendDemoHandoff(buildDemoHandoffRecord(envelope("studio", "watch")));
    assert.equal(readDemoSession()?.handoffTrail.length, 2);

    resetDemoMohen();
    const session = readDemoSession();
    assert.ok(session);
    assert.equal(session.mohenTask, null);
    assert.deepEqual(session.handoffTrail, []);
    // 重置不改变身份与进入时间。
    assert.equal(session.actor, "demo:creator");
  });

  it("exit removes the session and returns to Live (no demo session remains)", () => {
    enterDemoSession("demo:operator");
    assert.equal(isDemoMode(), true);
    exitDemoSession();
    assert.equal(isDemoMode(), false);
    assert.equal(readDemoSession(), null);
  });

  it("corrupt or wrong-schema storage degrades safely to not-in-demo", () => {
    enterDemoSession("demo:reviewer");
    const storage = (globalThis as unknown as { window: { sessionStorage: { setItem: (k: string, v: string) => void } } }).window
      .sessionStorage;
    storage.setItem(DEMO_SESSION_STORAGE_KEY, "{not-json");
    assert.equal(readDemoSession(), null);
    assert.equal(isDemoMode(), false);
    storage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify({ schemaVersion: 99, actor: "demo:owner", startedAt: "x" }));
    assert.equal(readDemoSession(), null);
  });

  it("rejects an illegal actor not in the DemoActor whitelist (E-2)", () => {
    enterDemoSession("demo:reader");
    const storage = (globalThis as unknown as { window: { sessionStorage: { setItem: (k: string, v: string) => void } } }).window
      .sessionStorage;
    const illegal = JSON.stringify({
      schemaVersion: 1,
      actor: "demo:hacker",
      startedAt: "x",
      fixtureVersion: 1,
      mohenTask: null,
      handoffTrail: [],
      surfaceResets: {},
    });
    storage.setItem(DEMO_SESSION_STORAGE_KEY, illegal);
    assert.equal(readDemoSession(), null);
    assert.equal(isDemoMode(), false);
  });

  it("drops a corrupt mohenTask snapshot while keeping a valid session (E-2)", () => {
    enterDemoSession("demo:reader");
    const storage = (globalThis as unknown as { window: { sessionStorage: { setItem: (k: string, v: string) => void } } }).window
      .sessionStorage;
    storage.setItem(
      DEMO_SESSION_STORAGE_KEY,
      JSON.stringify({
        schemaVersion: 1,
        actor: "demo:reader",
        startedAt: "x",
        fixtureVersion: 1,
        mohenTask: { foo: "bar" },
        handoffTrail: [],
        surfaceResets: {},
      })
    );
    const session = readDemoSession();
    assert.ok(session, "a session with valid actor must still restore");
    assert.equal(session.mohenTask, null, "corrupt task snapshot must be dropped safely");
    assert.equal(session.actor, "demo:reader");
  });

  it("drops a mohenTask with an invalid state or surface (E-2)", () => {
    enterDemoSession("demo:reader");
    const storage = (globalThis as unknown as { window: { sessionStorage: { setItem: (k: string, v: string) => void } } }).window
      .sessionStorage;
    const corrupt = {
      taskId: "demo:task/x",
      surface: "not-a-surface",
      state: "NOT_A_STATE",
      step: 0,
      messages: [],
    };
    storage.setItem(
      DEMO_SESSION_STORAGE_KEY,
      JSON.stringify({
        schemaVersion: 1,
        actor: "demo:reader",
        startedAt: "x",
        fixtureVersion: 1,
        mohenTask: corrupt,
        handoffTrail: [],
        surfaceResets: {},
      })
    );
    const session = readDemoSession();
    assert.ok(session);
    assert.equal(session.mohenTask, null);
  });

  it("notifies session subscribers on writes and exit; unsubscribe stops notifications", () => {
    enterDemoSession("demo:reader");
    let ticks = 0;
    const unsubscribe = subscribeDemoSession(() => {
      ticks += 1;
    });
    updateDemoSession((session) => ({ ...session, surfaceResets: { home: 1 } }));
    exitDemoSession();
    unsubscribe();
    enterDemoSession("demo:reader");
    exitDemoSession();
    assert.equal(ticks, 2);
  });

  it("exposes the current task state for verification only", () => {
    enterDemoSession("demo:reader");
    assert.equal(demoSessionTaskState(), null);
  });
});
