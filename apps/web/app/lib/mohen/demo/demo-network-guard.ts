// Demo网络隔离守卫（B3 §12.4.1）：
// 进入DEMO后，禁止发出任何 /api/** 正式业务请求；禁止 Supabase、Storage、LLM、
// Provider、邮件或其他外部调用。守卫拦截 fetch 与 XMLHttpRequest：
//   - 跨源请求（含所有外部Provider）→ 拒绝
//   - 同源 /api/** 请求 → 拒绝
//   - 同源非API请求（RSC导航、静态资源）→ 放行，保证Demo内页面导航可用
// 拦截记录通过 onDemoNetworkViolation 暴露，供自动化测试断言「无Live调用」。
// 退出Demo或卸载守卫后恢复原始实现；守卫不修改任何服务端行为。

/** 可触发外部通信的通道类别（D）：fetch/XHR 之外补强 WebSocket、EventSource、sendBeacon。 */
export type DemoNetworkViolationKind = "fetch" | "xhr" | "websocket" | "eventsource" | "beacon";

let installed = false;
const originalFetch: { impl: typeof fetch | null } = { impl: null };
const originalXhrOpen: { impl: typeof XMLHttpRequest.prototype.open | null } = { impl: null };
const originalWebSocket: { impl: typeof WebSocket | null } = { impl: null };
const originalEventSource: { impl: typeof EventSource | null } = { impl: null };
const originalSendBeacon: { impl: ((url: string | URL, data?: BodyInit | null) => boolean) | null } = { impl: null };
const violationListeners = new Set<(url: string, kind: DemoNetworkViolationKind) => void>();

export function isDemoBlockedUrl(rawUrl: string): boolean {
  if (typeof window === "undefined") return true;
  try {
    const url = new URL(rawUrl, window.location.origin);
    if (url.origin !== window.location.origin) return true;
    return url.pathname.startsWith("/api/");
  } catch {
    return true;
  }
}

/** WebSocket 专用判定：ws/wss 与页面 http/https 的 origin 必然不同（scheme 不同），
 *  故按 host 比较——仅拦截跨主机（外部）WebSocket，放行同主机通道（如 Next dev HMR 或应用自身）。 */
export function isDemoBlockedWebSocketUrl(rawUrl: string): boolean {
  if (typeof window === "undefined") return true;
  try {
    const url = new URL(rawUrl, window.location.origin);
    if (url.protocol === "ws:" || url.protocol === "wss:") {
      return url.host !== window.location.host;
    }
    return isDemoBlockedUrl(rawUrl);
  } catch {
    return true;
  }
}

export function onDemoNetworkViolation(listener: (url: string, kind: DemoNetworkViolationKind) => void): () => void {
  violationListeners.add(listener);
  return () => {
    violationListeners.delete(listener);
  };
}

function notifyViolation(url: string, kind: DemoNetworkViolationKind): void {
  for (const listener of [...violationListeners]) listener(url, kind);
}

export function installDemoNetworkGuard(): void {
  if (installed || typeof window === "undefined") return;

  if (!originalFetch.impl) {
    originalFetch.impl = window.fetch.bind(window);
  }
  const passthrough = originalFetch.impl;
  window.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    const rawUrl =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input && typeof input.url === "string"
            ? input.url
            : "";
    if (rawUrl && isDemoBlockedUrl(rawUrl)) {
      notifyViolation(rawUrl, "fetch");
      return Promise.reject(new Error(`DEMO_NETWORK_GUARD_BLOCKED:${rawUrl}`));
    }
    return passthrough(input as RequestInfo, init);
  }) as typeof fetch;

  if (!originalXhrOpen.impl) {
    originalXhrOpen.impl = XMLHttpRequest.prototype.open;
  }
  const xhrPassthrough = originalXhrOpen.impl;
  XMLHttpRequest.prototype.open = function open(
    this: XMLHttpRequest,
    method: string,
    url: string | URL,
    async?: boolean,
    username?: string | null,
    password?: string | null
  ) {
    const rawUrl = typeof url === "string" ? url : url.href;
    if (rawUrl && isDemoBlockedUrl(rawUrl)) {
      notifyViolation(rawUrl, "xhr");
      throw new Error(`DEMO_NETWORK_GUARD_BLOCKED:${rawUrl}`);
    }
    return xhrPassthrough.call(this, method, url, async ?? true, username, password);
  };

  // WebSocket / EventSource / sendBeacon 补强（D）：拦截这些可触发外部通信的通道。
  // 策略与 fetch/XHR 一致：跨源或同源 /api/** 一律拒绝；拦截不等于「所有网络均被禁止」，
  // 同源非 API 的 RSC 导航/静态资源仍放行以维持 Demo 内导航。
  if (!originalWebSocket.impl && typeof window.WebSocket !== "undefined") {
    originalWebSocket.impl = window.WebSocket;
  }
  if (originalWebSocket.impl) {
    const WebSocketCtor = originalWebSocket.impl;
    window.WebSocket = new Proxy(WebSocketCtor, {
      construct(target, args) {
        const rawUrl = typeof args[0] === "string" ? args[0] : "";
        if (rawUrl && isDemoBlockedWebSocketUrl(rawUrl)) {
          notifyViolation(rawUrl, "websocket");
          throw new Error(`DEMO_NETWORK_GUARD_BLOCKED:${rawUrl}`);
        }
        return Reflect.construct(target, args);
      },
    }) as typeof WebSocket;
  }

  if (!originalEventSource.impl && typeof window.EventSource !== "undefined") {
    originalEventSource.impl = window.EventSource;
  }
  if (originalEventSource.impl) {
    const EventSourceCtor = originalEventSource.impl;
    window.EventSource = new Proxy(EventSourceCtor, {
      construct(target, args) {
        const rawUrl = typeof args[0] === "string" ? args[0] : "";
        if (rawUrl && isDemoBlockedUrl(rawUrl)) {
          notifyViolation(rawUrl, "eventsource");
          throw new Error(`DEMO_NETWORK_GUARD_BLOCKED:${rawUrl}`);
        }
        return Reflect.construct(target, args);
      },
    }) as typeof EventSource;
  }

  if (!originalSendBeacon.impl && typeof window.navigator !== "undefined" && typeof window.navigator.sendBeacon === "function") {
    originalSendBeacon.impl = window.navigator.sendBeacon.bind(window.navigator);
  }
  if (originalSendBeacon.impl) {
    window.navigator.sendBeacon = ((url: string | URL, data?: BodyInit | null) => {
      const rawUrl = typeof url === "string" ? url : url && url.href ? url.href : "";
      if (rawUrl && isDemoBlockedUrl(rawUrl)) {
        notifyViolation(rawUrl, "beacon");
        return false;
      }
      return originalSendBeacon.impl!(url, data);
    }) as typeof navigator.sendBeacon;
  }

  installed = true;
}

export function uninstallDemoNetworkGuard(): void {
  if (!installed || typeof window === "undefined") return;
  if (originalFetch.impl) {
    window.fetch = originalFetch.impl;
  }
  if (originalXhrOpen.impl) {
    XMLHttpRequest.prototype.open = originalXhrOpen.impl;
  }
  if (originalWebSocket.impl) {
    window.WebSocket = originalWebSocket.impl;
  }
  if (originalEventSource.impl) {
    window.EventSource = originalEventSource.impl;
  }
  if (originalSendBeacon.impl) {
    window.navigator.sendBeacon = originalSendBeacon.impl;
  }
  installed = false;
}

export function isDemoNetworkGuardActive(): boolean {
  return installed;
}
