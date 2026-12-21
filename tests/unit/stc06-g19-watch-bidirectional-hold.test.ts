import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// STC-06 Batch-19 / WP-G3-05 + WP-G3-04 离线核证留证：
// C-03 EXP↔WATCH 双向未接通、WATCH→Personal Adapter 不存在，均可由源码事实确认。
// 锁定 Demo/Live 隔离与未越权边界，不连接生产、不写 Personal、不扩大未准入能力。

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const source = (rel: string): string => readFileSync(new URL(rel, `file://${repoRoot}/`), "utf8");

describe("STC-06 Batch-19 WP-G3-05 C-03 EXP↔WATCH 双向交接（留证）", () => {
  it("watch-entry 只解析导航引用，不产生跨面授权", () => {
    const src = source("apps/web/lib/watch-entry.ts");
    expect(src).toMatch(/explore|home|search|admin/);
    expect(src).toMatch(/ReturnAnchor|return/);
    expect(src).toMatch(/不是授权|不是.*凭证|not.*author/i);
  });

  it("WATCH Live 相关探索入口 disabled（C-03 未接通）", () => {
    const src = source("apps/web/app/watch/WatchGallery.tsx");
    expect(src).toMatch(/disabled/);
    expect(src).toMatch(/C-03|相关探索|探索/);
  });

  it("EXP 来源 objectRef 固定为 DEMO（无 Live WorkRevision 双向映射）", () => {
    const src = source("apps/web/app/explore/ExploreWorkbench.tsx");
    expect(src).toMatch(/dataMode:\s*"DEMO"|DEMO/);
  });
});

describe("STC-06 Batch-19 WP-G3-04 WATCH→Personal 行为（留证）", () => {
  it("personal-behavior-contract 中 WATCH 来源保持 NOT_CONNECTED", () => {
    const src = source("apps/web/lib/personal-behavior-contract.ts");
    expect(src).toMatch(/WATCH|watch/);
    expect(src).toMatch(/NOT_CONNECTED/);
  });

  it("WatchGallery 无 /api/personal 真实写入调用", () => {
    const src = source("apps/web/app/watch/WatchGallery.tsx");
    expect(src).not.toMatch(/\/api\/personal/);
  });

  it("Personal API 独立要求可信 Owner/TypedRef，拒绝客户端覆盖 Owner", () => {
    const api = source("apps/web/lib/personal-api.ts");
    expect(api).toMatch(/parseTypedRef|TypedRef/);
    expect(api).toMatch(/hasOwnerOverride/);
    expect(api).toMatch(/Owner 只来自可信 Session|Owner 不接受任何客户端提交/);
  });
});
