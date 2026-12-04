import { describe, it } from "vitest";
import assert from "node:assert/strict";
import {
  derivePerspectiveFeed,
  HOME_PERSPECTIVES,
  perspectiveByKey,
  perspectiveByTopicKey,
  ROAM_ALL_KEY,
  type PerspectiveFeedState,
} from "../../apps/web/lib/home-perspectives";
import type { ProductionRelationSummary } from "../../apps/web/lib/read-model-bridge";

// STC-02 G-02/H-01：六视角定义与 Feed 状态推导（纯函数）。
// 验证：六视角固定、漫游全部不计入、无资格内容诚实空态、绝不填充设计样例。

const emptySummary: ProductionRelationSummary = {
  entities: [],
  relations: [],
  storyCount: 0,
  available: false,
  evidence: [],
  stories: [],
  timeline: null,
  conflicts: [],
  openQuestions: [],
  visuals: [],
};

function summaryWith(partial: Partial<ProductionRelationSummary>): ProductionRelationSummary {
  return { ...emptySummary, available: true, ...partial };
}

describe("stc02 home-perspectives definitions", () => {
  it("G-02 exactly six themed perspectives with distinct keys and topic keys", () => {
    assert.equal(HOME_PERSPECTIVES.length, 6);
    const keys = HOME_PERSPECTIVES.map((p) => p.key);
    const topicKeys = HOME_PERSPECTIVES.map((p) => p.topicKey);
    assert.equal(new Set(keys).size, 6);
    assert.equal(new Set(topicKeys).size, 6);
    assert.equal(ROAM_ALL_KEY, "roam-all");
    // 漫游全部是总览入口，不计入六个专题视角
    assert.ok(!keys.includes(ROAM_ALL_KEY));
  });

  it("G-02 perspectives carry human labels only, no design fixture content", () => {
    assert.deepEqual(
      HOME_PERSPECTIVES.map((p) => p.label),
      ["江河与城市", "器物与生活", "文明与遗迹", "文字与思想", "艺术与人物", "交流与远行"],
    );
    for (const p of HOME_PERSPECTIVES) {
      assert.ok(!/样例|夹具|fixture/i.test(p.description));
    }
    assert.equal(perspectiveByKey("water-city")?.label, "江河与城市");
    assert.equal(perspectiveByKey("not-exist"), null);
  });

  it("C-01 topicKey lookup maps typed refs back to perspectives", () => {
    assert.equal(perspectiveByTopicKey("home-water-city")?.label, "江河与城市");
    assert.equal(perspectiveByTopicKey("home-exchange-journey")?.key, "exchange-journey");
    assert.equal(perspectiveByTopicKey(""), null);
    assert.equal(perspectiveByTopicKey("unknown-topic"), null);
  });
});

describe("stc02 home-perspectives feed derivation", () => {
  it("H-01 unavailable summary is an honest empty state, never fake content", () => {
    const feed = derivePerspectiveFeed(HOME_PERSPECTIVES[0], emptySummary);
    assert.equal(feed.kind, "EMPTY_NO_QUALIFIED_CONTENT");
  });

  it("H-01 available summary with no cards is still an honest empty state", () => {
    const feed = derivePerspectiveFeed(HOME_PERSPECTIVES[0], summaryWith({}));
    assert.equal(feed.kind, "EMPTY_NO_QUALIFIED_CONTENT");
  });

  it("H-01 qualified content maps to typed cards with topic refs", () => {
    const feed = derivePerspectiveFeed(HOME_PERSPECTIVES[1], summaryWith({
      stories: [{ title: "桥的故事", statement: "一条可讲的故事" }],
      visuals: [{
        entities: ["万安桥"],
        displayUrl: "/production-assets/a.jpg",
        excerpt: "今貌",
        sourceTitle: "来源A",
        license: "CC",
        artist: "作者",
        timeIdentity: "今日观察",
        commonsTitle: "commons",
      }],
      entities: ["万安桥", "普济桥"],
    }));
    assert.equal(feed.kind, "CONTENT");
    const cards = (feed as Extract<PerspectiveFeedState, { kind: "CONTENT" }>).cards;
    assert.equal(cards.length, 4);
    for (const card of cards) {
      assert.equal(card.topicRef, "home-objects-life");
      assert.ok(card.cardId.startsWith("objects-life-"));
    }
    assert.equal(cards[0].kind, "story");
    assert.equal(cards[1].kind, "visual");
  });

  it("H-01 no perspective leaks the roam-all overview key as a topic", () => {
    for (const p of HOME_PERSPECTIVES) {
      assert.ok(!p.topicKey.includes(ROAM_ALL_KEY));
    }
  });
});
