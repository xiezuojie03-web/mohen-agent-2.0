// Demo网络隔离守卫（B3 §12.4.1）：
// 进入DEMO后，禁止发出任何 /api/** 正式业务请求；禁止 Supabase、Storage、LLM、
// Provider、邮件或其他外部调用。守卫拦截 fetch 与 XMLHttpRequest：
//   - 跨源请求（含所有外部Provider）→ 拒绝
//   - 同源 /api/** 请求 → 拒绝
//   - 同源非API请求（RSC导航、静态资源）→ 放行，保证Demo内页面导航可用
// 拦截记录通过 onDemoNetworkViolation 暴露，供自动化测试断言「无Live调用」。
// 退出Demo或卸载守卫后恢复原始实现；守卫不修改任何服务端行为。

let installed = false;
const originalFetch: { impl: typeof fetch | null } = { impl: null };
const originalXhrOpen: { impl: typeof XMLHttpRequest.prototype.open | null } = { impl: null };
const violationListeners = new Set<(url: string, kind: "fetch" | "xhr") => void>();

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

export function onDemoNetworkViolation(listener: (url: string, kind: "fetch" | "xhr") => void): () => void {
  violationListeners.add(listener);
  return () => {
    violationListeners.delete(listener);
  };
}

function notifyViolation(url: string, kind: "fetch" | "xhr"): void {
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
  installed = false;
}

export function isDemoNetworkGuardActive(): boolean {
  return installed;
}
