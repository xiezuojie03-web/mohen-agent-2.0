import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  aggregateHomeFeedStatus,
  classifyTopicStatus,
  countQualifiedCards,
  HOME_PERSPECTIVES,
  type HomeTopicFeedState,
} from "../../apps/web/lib/home-perspectives";
import type { ProductionRelationSummary } from "../../apps/web/lib/read-model-bridge";

// STC-06 Batch-13 隔离反例：WP-G4-01 REV-G4-01-01/05 Feed 状态合同按 B3 修正，
// 摘要可读不再误报 READY；WP-G4-02 多视图/层级/推荐/附近全部 HOLD 留证。
// 不连接生产、不读设备位置、不调用推荐服务/Provider、不伪造 Live 卡片。

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const source = (rel: string): string => readFileSync(new URL(rel, `file://${repoRoot}/`), "utf8");

const emptySummary: ProductionRelationSummary = {
  entities: [], relations: [], storyCount: 0, available: false,
  evidence: [], stories: [], timeline: null, conflicts: [], openQuestions: [], visuals: [],
};
const summaryWith = (p: Partial<ProductionRelationSummary>): ProductionRelationSummary =>
  ({ ...emptySummary, available: true, ...p });

const topic = (topicKey: string, status: HomeTopicFeedState["status"]): HomeTopicFeedState =>
  ({ topicKey, status, summaryAvailable: false, qualifiedCardCount: 0 });

describe("STC-06 Batch-13 WP-G4-01 Feed 状态合同（REV-G4-01-01/05）", () => {
  it("摘要 available/storyCount 不得证明完整合格卡（fail-closed 恒 0）", () => {
    expect(countQualifiedCards(emptySummary)).toBe(0);
    expect(countQualifiedCards(summaryWith({
      storyCount: 99, entities: ["x"], stories: [{ title: "t", statement: "s" }],
    }))).toBe(0);
  });

  it("单专题摘要可读仍判 EMPTY，不升格 READY", () => {
    expect(classifyTopicStatus(summaryWith({ storyCount: 5 }))).toBe("EMPTY");
    expect(classifyTopicStatus(emptySummary)).toBe("EMPTY");
  });

  it("六专题聚合按 B3 四态与内部 HOLD 判定", () => {
    const keys = HOME_PERSPECTIVES.map((p) => p.topicKey);
    expect(keys).toHaveLength(6);
    expect(aggregateHomeFeedStatus(keys.map((k) => topic(k, "EMPTY")))).toBe("EMPTY");
    expect(aggregateHomeFeedStatus(keys.map((k) => topic(k, "READY")))).toBe("READY");
    expect(aggregateHomeFeedStatus([
      topic(keys[0], "READY"), ...keys.slice(1).map((k) => topic(k, "EMPTY")),
    ])).toBe("SPARSE");
    expect(aggregateHomeFeedStatus([
      ...keys.slice(0, -1).map((k) => topic(k, "EMPTY")), topic(keys[5], "ERROR"),
    ])).toBe("ERROR");
    expect(aggregateHomeFeedStatus([
      ...keys.slice(0, -1).map((k) => topic(k, "EMPTY")), topic(keys[5], "HOLD"),
    ])).toBe("HOLD");
    expect(aggregateHomeFeedStatus([])).toBe("EMPTY");
  });

  it("REV-G4-01-AGG：READY+ERROR/HOLD 保留合格专题，聚合为 SPARSE 而非清空", () => {
    const keys = HOME_PERSPECTIVES.map((p) => p.topicKey);
    // 一个专题合格，另一专题读取失败：整体部分可用，合格专题不得被 ERROR 吞掉。
    expect(aggregateHomeFeedStatus([topic(keys[0], "READY"), topic(keys[1], "ERROR")])).toBe("SPARSE");
    expect(aggregateHomeFeedStatus([topic(keys[0], "READY"), topic(keys[1], "HOLD")])).toBe("SPARSE");
    // 多合格 + 单一 HOLD/ERROR 仍是部分可用。
    expect(aggregateHomeFeedStatus([
      topic(keys[0], "READY"), topic(keys[1], "READY"), topic(keys[2], "HOLD"), topic(keys[3], "EMPTY"),
    ])).toBe("SPARSE");
    // 无 READY 时 ERROR/HOLD 仍按原合同暴露。
    expect(aggregateHomeFeedStatus([topic(keys[0], "EMPTY"), topic(keys[1], "ERROR")])).toBe("ERROR");
    expect(aggregateHomeFeedStatus([topic(keys[0], "EMPTY"), topic(keys[1], "HOLD")])).toBe("HOLD");
  });

  it("home-feed.ts 不再用 some(available) 推导 READY，逐专题复用六视角 topicKey", () => {
    const src = source("apps/web/app/actions/home-feed.ts");
    expect(src).not.toMatch(/Object\.values\(summaries\)\.some/);
    expect(src).not.toMatch(/some\(\(s\)\s*=>\s*s\.available\)/);
    expect(src).toMatch(/aggregateHomeFeedStatus/);
    expect(src).toMatch(/classifyTopicStatus/);
    expect(src).toMatch(/HOME_PERSPECTIVES/);
    expect(src).toMatch(/topics:/);
  });

  it("roam-all 由六专题聚合，不独立升级为 READY", () => {
    const src = source("apps/web/app/actions/home-feed.ts");
    expect(src).toMatch(/summaries\["roam-all"\]/);
    expect(src).toMatch(/aggregateHomeFeedStatus\(topics\)/);
  });
});

describe("STC-06 Batch-13 WP-G4-02 多视图/层级/推荐/附近 HOLD 留证", () => {
  it("home-feed.ts 无 viewType/位置授权/推荐候选参数", () => {
    const src = source("apps/web/app/actions/home-feed.ts");
    expect(src).not.toMatch(/viewType|geolocation|nearby|recommendation/i);
  });

  it("home-card.ts connections 仍为字符串 ID，不含 Spatial/RelationClaim 身份", () => {
    const src = source("apps/web/lib/home-card.ts");
    expect(src).toMatch(/connections:\s*string\[\]/);
    expect(src).not.toMatch(/SpatialEvidenceClaim|RelationClaim/);
  });

  it("derivePerspectiveFeed 卡片 ID 仍为数组下标（非 Live 稳定身份，HOLD 不误接）", () => {
    const src = source("apps/web/lib/home-perspectives.ts");
    expect(src).toMatch(/\$\{perspective\.key\}-story-\$\{i\}/);
  });

  it("HomeDiscoveryStage 保留 Live 五态、逐态呈现且不伪造 Live 卡片", () => {
    const src = source("apps/web/app/components/HomeDiscoveryStage.tsx");
    expect(src).toMatch(/feed\.status\.toLowerCase\(\)/);
    expect(src).toMatch(/"ready" \| "sparse" \| "empty" \| "hold" \| "error"/);
    expect(src).toMatch(/liveStatus === "hold"/);
    expect(src).toMatch(/liveStatus === "sparse" \|\| liveStatus === "ready"/);
    expect(src).toMatch(/setLiveCards\(\[\]\)/);
  });
});
