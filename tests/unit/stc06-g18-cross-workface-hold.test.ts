import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// STC-06 Batch-18 / WP-G4-03 + WP-G5-04 离线核证留证：
// C-01/C-02 Live 源端未接通（Live 卡片为空）、C-07 因 GL-013 局部 HOLD、C-08 Live 入口未实现。
// 锁定交接参数构造与未越权边界，不连接生产、不创建 Project/ResearchTask、不复制目标业务。

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const source = (rel: string): string => readFileSync(new URL(rel, `file://${repoRoot}/`), "utf8");

describe("STC-06 Batch-18 WP-G4-03 HOME 源端适配（REV-G4-03-01—05 留证）", () => {
  it("C-01 exploreHref 传 topic/object/revision/evidence/source，不传权限", () => {
    const src = source("apps/web/app/components/HomeDiscoveryStage.tsx");
    expect(src).toMatch(/function exploreHref/);
    expect(src).toMatch(/params\.set\("topic"/);
    expect(src).toMatch(/params\.set\("revision"/);
    expect(src).toMatch(/params\.set\("evidence"/);
    expect(src).toMatch(/params\.set\("source"/);
    expect(src).not.toMatch(/params\.set\("(token|secret|credential|grant)/i);
  });

  it("C-02 watchHref 用 WorkRef + ReturnAnchor，关系边不授予消费资格", () => {
    const src = source("apps/web/app/components/HomeDiscoveryStage.tsx");
    expect(src).toMatch(/function watchHref/);
    expect(src).toMatch(/linkForHomeSubject/);
    expect(src).toMatch(/buildWatchHref/);
    expect(src).toMatch(/关系边本身不授予消费资格/);
  });

  it("HOME 无 Studio U0 入口（C-07 局部 HOLD，GL-013）", () => {
    const src = source("apps/web/app/components/HomeDiscoveryStage.tsx");
    expect(src).not.toMatch(/from=studio|origin_context/);
  });
});

describe("STC-06 Batch-18 WP-G5-04 EXP 跨工作面交接（REV-G5-04-01—05 留证）", () => {
  it("ExploreOrigin.from 仅 home/watch/null，无 Studio 来源入口（C-08 未接通）", () => {
    const src = source("apps/web/app/explore/ExploreWorkbench.tsx");
    expect(src).toMatch(/from:\s*"home"\s*\|\s*"watch"\s*\|\s*null/);
  });

  it("StudioPage 无 from=exp/origin_context 接收", () => {
    const src = source("apps/web/app/studio/page.tsx");
    expect(src).not.toMatch(/from=exp|origin_context|ContextEnvelope/);
  });

  it("ContextEnvelopeV1 类型仅前端/Demo，不是权限凭据（源码契约）", () => {
    const src = source("apps/web/app/lib/mohen/types.ts");
    expect(src).toMatch(/ContextEnvelopeV1|ReturnAnchorV1/);
    expect(src).toMatch(/不是权限|不是.*凭据|仅.*类型|本地.*Demo/i);
  });

  it("EXP-031 不创建 X-05（复核边界留证）", () => {
    // 源码中无 X-05 新 Mapping 声明；本测试仅确认未引入第二 Mapping 标识。
    const src = source("apps/web/app/explore/ExploreWorkbench.tsx");
    expect(src).not.toMatch(/X-05/);
  });
});
