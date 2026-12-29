import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// STC-06 Batch-13 定点整改（Owner 2026-12-29 授权本卡内修复）：
// HOM-002 H01-FINAL-07.a：Live 无合格知识卡的空态显式提供「进入演示体验」（复用 /demo 与 DemoSession，不自动切换、不混入 fixture）。
// HOM-002 H01-FINAL-07.b：首请求未落定前呈现独立加载态，不把等待伪装为确认空态（加载与 EMPTY/HOLD/ERROR 分立）。

const repoRoot = process.cwd();
const srcOf = (rel: string): string => readFileSync(new URL(rel, `file://${repoRoot}/`), "utf8");

describe("HOM-002 H01-FINAL-07 空态演示入口与首请求加载态", () => {
  const stage = srcOf("apps/web/app/components/HomeDiscoveryStage.tsx");

  it("07.b：知识轨道等待态与 LIVE 落定守卫存在，初值不再直接呈现空态文案", () => {
    assert.match(stage, /dataMode === "loading" \|\| \(dataMode === "LIVE" && !liveFeedSettled\)/);
    assert.match(stage, /data-track-state=\{isDemo \? "demo" : trackAwaitingFeed \? "loading" : liveStatus\}/);
    assert.match(stage, /trackAwaitingFeed\s*\n?\s*\?\s*"正在读取真实发现内容…"/);
    // 加载态在五态分支之前判定：未落定不等于 EMPTY/HOLD/ERROR
    const idxLoading = stage.indexOf("正在读取真实发现内容");
    const idxError = stage.indexOf("liveStatus === \"error\"");
    assert.ok(idxLoading > 0 && idxError > 0 && idxLoading < idxError);
  });

  it("07.a：Live 空态显式「进入演示体验」链接指向既有 /demo，且只在 LIVE 且已落定时出现", () => {
    assert.match(stage, /dataMode === "LIVE" && !trackAwaitingFeed && \(/);
    assert.match(stage, /href="\/demo"/);
    assert.match(stage, /data-testid="home-demo-entry"/);
    assert.match(stage, /进入演示体验/);
    // 不自动切换 Demo：不调用进入/退出演示会话方法，不写入 DemoSession
    assert.doesNotMatch(stage, /enterDemoSession|exitDemoSession|updateDemoSession|writeDemoSession/);
    // 原有 Live 安全空态保护与 Demo/Live 隔离保持
    assert.match(stage, /setLiveCards\(\[\]\)/);
    assert.match(stage, /const cards = dataMode === "DEMO" \? demoCardsForPerspective\(demoCards, perspectiveKey\) : liveCards;/);
  });

  it("空态演示入口样式只作用于 .mo-discovery__demo-link，320px 允许换行不产生横向溢出", () => {
    const css = srcOf("apps/web/app/five-ui.css");
    assert.match(css, /\.mo-discovery__demo-link\s*\{/);
    assert.match(css, /\.r4-curated \.r4-track-empty:has\(\.mo-discovery__demo-link\)\s*\{\s*flex-wrap: wrap;\s*\}/);
  });
});
