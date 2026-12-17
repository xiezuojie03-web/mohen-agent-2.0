import { afterEach, beforeEach, describe, it, vi } from "vitest";
import assert from "node:assert/strict";
import {
  installDemoNetworkGuard,
  isDemoBlockedUrl,
  isDemoNetworkGuardActive,
  onDemoNetworkViolation,
  uninstallDemoNetworkGuard,
} from "../../../apps/web/app/lib/mohen/demo/demo-network-guard";

// STC-01 §12.4.1 Demo网络隔离守卫：进入Demo后禁止任何 /api/** 正式业务请求
// 与跨源（外部Provider）调用；同源非API（RSC导航/静态资源）放行。
// 拦截证据经 onDemoNetworkViolation 暴露，供「零Live调用」断言。
// 环境为 node：以 window/fetch/XMLHttpRequest 桩注入验证拦截行为。

const fetchSpy = vi.fn(async () => new Response("ok", { status: 200 }));
const xhrOpenSpy = vi.fn();
const beaconSpy = vi.fn(() => true);

class FakeXHR {}
// 原型方法（守卫替换/恢复的正是 prototype.open；实例字段会遮蔽原型，故不在实例上声明）。
FakeXHR.prototype.open = xhrOpenSpy;

class FakeWebSocket {}
class FakeEventSource {}

function installWindowMock() {
  (globalThis as unknown as { window: unknown }).window = {
    location: { origin: "http://localhost:3000", host: "localhost:3000" },
    fetch: fetchSpy,
    WebSocket: FakeWebSocket,
    EventSource: FakeEventSource,
    navigator: { sendBeacon: beaconSpy },
  };
  (globalThis as unknown as { XMLHttpRequest: unknown }).XMLHttpRequest = FakeXHR;
}

function clearWindowMock() {
  delete (globalThis as unknown as { window?: unknown }).window;
  delete (globalThis as unknown as { XMLHttpRequest?: unknown }).XMLHttpRequest;
}

const violations: Array<{ url: string; kind: string }> = [];
let unsubscribeViolations: (() => void) | null = null;

describe("STC-01 demo-network-guard", () => {
  beforeEach(() => {
    fetchSpy.mockClear();
    xhrOpenSpy.mockClear();
    beaconSpy.mockClear();
    installWindowMock();
    violations.length = 0;
    unsubscribeViolations = onDemoNetworkViolation((url, kind) => violations.push({ url, kind }));
    installDemoNetworkGuard();
  });
  afterEach(() => {
    uninstallDemoNetworkGuard();
    if (unsubscribeViolations) {
      unsubscribeViolations();
      unsubscribeViolations = null;
    }
    clearWindowMock();
  });

  it("activates and deactivates cleanly", () => {
    assert.equal(isDemoNetworkGuardActive(), true);
    uninstallDemoNetworkGuard();
    assert.equal(isDemoNetworkGuardActive(), false);
  });

  it("blocks same-origin /api/** fetch calls with a guard error and records the violation", async () => {
    const windowRef = (globalThis as unknown as { window: { fetch: typeof fetch } }).window;
    await assert.rejects(
      () => windowRef.fetch("/api/works/published"),
      /DEMO_NETWORK_GUARD_BLOCKED/,
    );
    await assert.rejects(
      () => windowRef.fetch("/api/mohen/tasks", { method: "POST", body: "{}" }),
      /DEMO_NETWORK_GUARD_BLOCKED/,
    );
    assert.equal(violations.length, 2);
    assert.deepEqual(violations.map((v) => v.kind), ["fetch", "fetch"]);
    assert.equal(violations[0].url, "/api/works/published");
    assert.equal(fetchSpy.mock.calls.length, 0, "blocked calls must never reach the real fetch");
  });

  it("blocks cross-origin calls to any external provider (Supabase/LLM/Storage)", async () => {
    const windowRef = (globalThis as unknown as { window: { fetch: typeof fetch } }).window;
    await assert.rejects(
      () => windowRef.fetch("https://supabase.example.co/rest/v1/works"),
      /DEMO_NETWORK_GUARD_BLOCKED/,
    );
    await assert.rejects(
      () => windowRef.fetch("https://api.provider.example/v1/chat"),
      /DEMO_NETWORK_GUARD_BLOCKED/,
    );
    assert.equal(violations.length, 2);
    assert.equal(fetchSpy.mock.calls.length, 0);
  });

  it("allows same-origin non-API requests so demo navigation still works", async () => {
    const windowRef = (globalThis as unknown as { window: { fetch: typeof fetch } }).window;
    await windowRef.fetch("/explore");
    await windowRef.fetch("/_next/static/chunk.js");
    assert.equal(fetchSpy.mock.calls.length, 2, "same-origin non-API requests must pass through");
    assert.equal(violations.length, 0);
  });

  it("blocks XMLHttpRequest.open for /api/** and cross-origin, allows same-origin pages", () => {
    const XHR = (globalThis as unknown as { XMLHttpRequest: typeof FakeXHR }).XMLHttpRequest;
    const xhr = new XHR();
    assert.throws(() => xhr.open("GET", "/api/works/published"), /DEMO_NETWORK_GUARD_BLOCKED/);
    assert.throws(() => xhr.open("GET", "https://supabase.example.co/rest"), /DEMO_NETWORK_GUARD_BLOCKED/);
    xhr.open("GET", "/watch");
    assert.equal(xhrOpenSpy.mock.calls.length, 1, "allowed XHR must pass through to the original open");
    assert.equal(violations.filter((v) => v.kind === "xhr").length, 2);
  });

  it("blocks WebSocket, EventSource and sendBeacon to cross-origin or /api/** (D)", () => {
    const windowRef = (globalThis as unknown as {
      window: { WebSocket: typeof FakeWebSocket; EventSource: typeof FakeEventSource; navigator: { sendBeacon: (u: string | URL, d?: BodyInit | null) => boolean } };
    }).window;

    // WebSocket：跨主机（外部）拦截；同主机（应用自身通道/HMR）放行。
    assert.throws(() => new windowRef.WebSocket("wss://evil.example/socket"), /DEMO_NETWORK_GUARD_BLOCKED/);
    assert.throws(() => new windowRef.WebSocket("ws://other-host.example/socket"), /DEMO_NETWORK_GUARD_BLOCKED/);
    assert.doesNotThrow(() => new windowRef.WebSocket("ws://localhost:3000/_next/webpack-hmr"));

    // EventSource：跨源与同源 /api/** 均拦截。
    assert.throws(() => new windowRef.EventSource("https://api.provider.example/stream"), /DEMO_NETWORK_GUARD_BLOCKED/);
    assert.throws(() => new windowRef.EventSource("/api/events"), /DEMO_NETWORK_GUARD_BLOCKED/);

    // sendBeacon：跨源与同源 /api/** 拦截并返回 false，不真正发送。
    assert.equal(windowRef.navigator.sendBeacon("https://analytics.example/ping", "{}"), false);
    assert.equal(windowRef.navigator.sendBeacon("/api/telemetry", "{}"), false);
    assert.equal(beaconSpy.mock.calls.length, 0, "blocked sendBeacon must never reach the real beacon");

    assert.equal(violations.filter((v) => v.kind === "websocket").length, 2);
    assert.equal(violations.filter((v) => v.kind === "eventsource").length, 2);
    assert.equal(violations.filter((v) => v.kind === "beacon").length, 2);
  });

  it("allows same-origin non-API sendBeacon so demo navigation/telemetry passthrough works", () => {
    const windowRef = (globalThis as unknown as {
      window: { navigator: { sendBeacon: (u: string | URL, d?: BodyInit | null) => boolean } };
    }).window;
    assert.equal(windowRef.navigator.sendBeacon("/explore", "{}"), true);
    assert.equal(beaconSpy.mock.calls.length, 1);
    assert.equal(violations.length, 0);
  });

  it("restores the original fetch and XHR.open after uninstall", async () => {
    uninstallDemoNetworkGuard();
    const restoredWindow = (globalThis as unknown as { window: { fetch: typeof fetch } }).window;
    await restoredWindow.fetch("/api/works/published");
    assert.equal(fetchSpy.mock.calls.length, 1, "after uninstall the real fetch is reachable again");
    assert.equal(FakeXHR.prototype.open, xhrOpenSpy, "XHR.open must be restored");
    assert.equal(isDemoNetworkGuardActive(), false);
  });

  it("classifies blocked URLs by origin and /api/ prefix", () => {
    assert.equal(isDemoBlockedUrl("/api/search"), true);
    assert.equal(isDemoBlockedUrl("https://evil.example/x"), true);
    assert.equal(isDemoBlockedUrl("/explore"), false);
    assert.equal(isDemoBlockedUrl("/_next/data"), false);
    assert.equal(isDemoBlockedUrl("http://["), true, "unparseable URLs must fail closed");
  });
});
