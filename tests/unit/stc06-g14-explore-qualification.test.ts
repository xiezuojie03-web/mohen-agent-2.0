import { describe, expect, it, vi, beforeEach } from "vitest";

// STC-06 Batch-14 隔离反例：WP-G5-01 API-015 注入服务端可信资格上下文（REV-G5-01-01/05-01）。
// 只验证 Route 接线：客户端 q 作检索词、可信上下文来自服务端、未配置则失败关闭。
// 不连接生产、不调用 Provider、不产生费用、不改数据。

const m = vi.hoisted(() => ({
  guardRoute: vi.fn(),
  retrieveMaterials: vi.fn(),
  publicAgentContext: vi.fn(),
}));

vi.mock("../../apps/web/lib/guard", () => ({ guardRoute: m.guardRoute }));
vi.mock("../../apps/web/lib/mohen-agent/retrieve", () => ({ retrieveMaterials: m.retrieveMaterials }));
vi.mock("../../apps/web/lib/mohen-agent/public-context", () => ({ publicAgentContext: m.publicAgentContext }));

import { GET as exploreSearchGet } from "../../apps/web/app/api/explore/search/route";

// Route 只读 req.nextUrl.searchParams.get("q")，用最小对象替代 NextRequest，避免测试侧 next 类型依赖。
const request = (q: string) => ({
  nextUrl: { searchParams: new URLSearchParams({ q }) },
}) as never;

beforeEach(() => {
  for (const fn of [m.guardRoute, m.retrieveMaterials, m.publicAgentContext]) fn.mockReset();
  m.guardRoute.mockResolvedValue(null);
  m.retrieveMaterials.mockResolvedValue({ materials: [], degraded: false, coverage: "COMPLETE" });
  m.publicAgentContext.mockReturnValue({
    consumer: "agent",
    purpose: { namespace: "G5", code: "public_explore", version: "1" },
    scope: { requested_action: "access_view" },
  });
});

describe("STC-06 Batch-14 WP-G5-01 API-015 服务端可信资格上下文", () => {
  it("注入 publicAgentContext 作为 qualification，客户端 q 只作检索词", async () => {
    const res = await exploreSearchGet(request("万安桥 桥市"));
    expect(res.status).toBe(200);
    expect(m.retrieveMaterials).toHaveBeenCalledTimes(1);
    const [terms, limit, opts] = m.retrieveMaterials.mock.calls[0];
    expect(terms).toEqual(["万安桥", "桥市"]);
    expect(limit).toBe(20);
    expect(opts.qualification.consumer).toBe("agent");
    expect(opts.qualification.scope.requested_action).toBe("access_view");
    expect(JSON.stringify(opts.qualification)).not.toContain("万安桥");
    expect(res.headers.get("cache-control")).toContain("no-store");
  });

  it("未配置受信上下文时传 undefined（retrieve 层失败关闭）", async () => {
    m.publicAgentContext.mockReturnValue(undefined);
    await exploreSearchGet(request("桥"));
    const opts = m.retrieveMaterials.mock.calls[0][2];
    expect(opts.qualification).toBeUndefined();
  });

  it("缺 query 参数时在注入前返回 400", async () => {
    const res = await exploreSearchGet(request(""));
    expect(res.status).toBe(400);
    expect(m.publicAgentContext).not.toHaveBeenCalled();
    expect(m.retrieveMaterials).not.toHaveBeenCalled();
  });

  it("guardRoute 拒绝时不调用检索", async () => {
    m.guardRoute.mockResolvedValue(new Response(null, { status: 403 }));
    const res = await exploreSearchGet(request("桥"));
    expect(res.status).toBe(403);
    expect(m.retrieveMaterials).not.toHaveBeenCalled();
  });
});
