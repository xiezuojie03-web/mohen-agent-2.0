import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// STC-06 Batch-15 / WP-G5-02：EXP-032 仅 FE 只读元数据入口适配（EXP-032 ADAPT）；
// H-10 数据库隔离、H-12 Live 持久化、EXP-023 B线、完整状态恢复继续 HOLD。
// 锁定既有 fail-closed/Demo 隔离边界，防误接为 Live PASS。不连接生产、不改数据。

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const source = (rel: string): string => readFileSync(new URL(rel, `file://${repoRoot}/`), "utf8");

describe("STC-06 Batch-15 WP-G5-02 HOLD 留证", () => {
  it("探索内存模型 committed 恒 false，无 Live 提交回执", () => {
    const src = source("apps/web/lib/exploration-model.ts");
    expect(src).toMatch(/committed:\s*false/);
    expect(src).toMatch(/expected_session_version|idempotency_key/);
    expect(src).toMatch(/COMMITTED 回执不得显示成功|Live 持久化未开放/);
  });

  it("Demo 会话仅 sessionStorage，非 Live 账户会话/EXP 真源", () => {
    const src = source("apps/web/app/lib/mohen/demo/demo-session.ts");
    expect(src).toMatch(/sessionStorage/);
    expect(src).toMatch(/mohen:demo-session/);
  });

  it("EXP-032 FE 仅接收 session_id 作为只读元数据入口，不扩大为完整恢复", () => {
    const page = source("apps/web/app/explore/page.tsx");
    expect(page).toMatch(/session_id/);
    expect(page).toMatch(/sessionId/);
    const workbench = source("apps/web/app/explore/ExploreWorkbench.tsx");
    expect(workbench).toMatch(/\/api\/explore\/sessions\/\$\{encodeURIComponent\(sessionId\)\}/);
    expect(workbench).not.toMatch(/owner_user_id/);
  });

  it("Owner 会话 return route 保留 guardRoute ownerOnly 守卫", () => {
    const src = source("apps/web/app/api/explore/sessions/[id]/return/route.ts");
    expect(src).toMatch(/guardRoute\(params,\s*"public\.explore_sessions",\s*true\)/);
  });

  it("无 DiscoveryRecord Live 服务、无 events/checkpoint/trail API（源码契约）", () => {
    const workbench = source("apps/web/app/explore/ExploreWorkbench.tsx");
    expect(workbench).not.toMatch(/\/api\/explore\/sessions\/[^"']*\/(events|checkpoint|trail)/);
    expect(workbench).not.toMatch(/discoveryRecord|discovery_record/i);
  });
});
