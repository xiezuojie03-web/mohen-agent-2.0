import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  exploreSessionMetaHttpStatus,
  exploreSessionMetaStatusText,
  parseExploreSessionMeta,
} from "../../apps/web/lib/explore-session-meta";

// STC-06 Batch-15 / WP-G5-02 / EXP-032（REV-G5-02-04）：
// FE 仅接收可选 session_id 并复用既有 Owner-only GET 元数据接口；401/403/404 分示，
// 不新增 API/Schema、不恢复 Focus/Trail/Branch/Checkpoint、不暴露 owner_user_id、不提供会话列表、
// 不以 Demo 数据兜底。本测试为无 IO 单测 + 源码契约，不连接生产。

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const source = (rel: string): string => readFileSync(new URL(rel, `file://${repoRoot}/`), "utf8");

describe("STC-06 Batch-15 EXP-032 只读会话元数据入口", () => {
  it("HTTP 状态分示 401/403/404 与其他不可用", () => {
    expect(exploreSessionMetaHttpStatus(401)).toBe("login_required");
    expect(exploreSessionMetaHttpStatus(403)).toBe("forbidden");
    expect(exploreSessionMetaHttpStatus(404)).toBe("not_found");
    expect(exploreSessionMetaHttpStatus(500)).toBe("unavailable");
    expect(exploreSessionMetaHttpStatus(200)).toBe("unavailable");
    expect(exploreSessionMetaStatusText("login_required")).toContain("401");
    expect(exploreSessionMetaStatusText("forbidden")).toContain("403");
    expect(exploreSessionMetaStatusText("not_found")).toContain("404");
    expect(exploreSessionMetaStatusText("unavailable")).toContain("暂不可用");
  });

  it("白名单解析元数据：仅取公开字段，丢弃 owner_user_id 等额外字段", () => {
    const view = parseExploreSessionMeta({
      ok: true,
      session: {
        session_id: "c2d5c9b5-fb97-45d1-8b05-1ccf2264010c",
        intent: "探索金泽古桥",
        title: null,
        archived: false,
        origin_snapshot: { work_id: "w1", chapter: 2 },
        created_at: "2026-10-28T16:55:43.616Z",
        owner_user_id: "270bcecf-9bfb-4865-9432-a0ac9db8df75",
      },
    });
    expect(view).toEqual({
      sessionId: "c2d5c9b5-fb97-45d1-8b05-1ccf2264010c",
      intent: "探索金泽古桥",
      title: null,
      archived: false,
      createdAt: "2026-10-28T16:55:43.616Z",
      originKeys: ["chapter", "work_id"],
    });
    expect(JSON.stringify(view)).not.toContain("owner_user_id");
    expect(JSON.stringify(view)).not.toContain("270bcecf");
  });

  it("非法/拒绝响应解析为 null，不伪造会话元数据", () => {
    expect(parseExploreSessionMeta(null)).toBeNull();
    expect(parseExploreSessionMeta({ ok: false, reason: "forbidden" })).toBeNull();
    expect(parseExploreSessionMeta({ ok: true, session: { intent: "缺 session_id" } })).toBeNull();
    expect(parseExploreSessionMeta("not-json")).toBeNull();
  });

  it("ExplorePage 接收可选 session_id 并传入三种入口 origin", () => {
    const src = source("apps/web/app/explore/page.tsx");
    expect(src).toMatch(/session_id\?: string/);
    expect(src).toMatch(/pick\(params\.session_id\)/);
    const matches = src.match(/sessionId,/g) ?? [];
    expect(matches.length).toBeGreaterThanOrEqual(3);
  });

  it("Workbench 只在 LIVE 分支按 encodeURIComponent + no-store 读取既有 Owner GET，不新增写/列表/事件入口", () => {
    const src = source("apps/web/app/explore/ExploreWorkbench.tsx");
    expect(src).toMatch(/if \(dataMode !== "LIVE"\) return;/);
    expect(src).toMatch(/\/api\/explore\/sessions\/\$\{encodeURIComponent\(sessionId\)\}/);
    expect(src).toMatch(/cache: "no-store"/);
    const sessionFetches = src.match(/\/api\/explore\/sessions\//g) ?? [];
    expect(sessionFetches).toHaveLength(1);
    expect(src).not.toMatch(/\/api\/explore\/sessions\?/);
    expect(src).not.toMatch(/\/api\/explore\/sessions\/[^`"']*\/(events|checkpoint|trail|branches)/);
    expect(src).not.toMatch(/owner_user_id/);
    expect(src).toMatch(/仅展示已有会话元数据：不恢复焦点、轨迹、分支或检查点/);
    expect(src).toMatch(/演示模式不读取真实探索会话元数据/);
  });
});
