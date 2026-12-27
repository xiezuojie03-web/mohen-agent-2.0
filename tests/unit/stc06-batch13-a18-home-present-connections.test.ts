import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  MAX_PRESENT_CONNECTIONS_PER_CARD,
  attachPresentConnections,
  parsePresentConnections,
  type HomePresentConnection,
} from "../../apps/web/lib/home-present-connections";

// STC-06 Batch-13 A18 增量：HOME 发现（WP-G4-01）。
// HOM-009：present_connections 只读投影适配（逐项恒 PENDING_G4_PL_QUALIFICATION，闭合前不呈现）。
// HOM-003/004/016/010：2026-12-24 既有实现继承（fail-closed 逐卡 0、逐专题状态、公开作品独立卡）。

const repoRoot = process.cwd();
const srcOf = (rel: string): string => readFileSync(new URL(rel, `file://${repoRoot}/`), "utf8");

describe("HOM-009 present_connections 只读投影适配", () => {
  it("非数组 / 无效项被跳过，缺 observed_state 与 basis_text 的项不补造", () => {
    assert.deepEqual(parsePresentConnections(null, "p1"), []);
    assert.deepEqual(parsePresentConnections("x", "p1"), []);
    const out = parsePresentConnections(
      [
        null,
        { observed_state: "  ", basis_text: "" },
        {
          type: "today_access",
          observed_state: "桥头仍是早市集散处",
          basis_text: "方志记载与今日观察对照",
          entities: "万安桥 早市",
          open_questions: ["集市是否自明代延续？"],
        },
        {
          observed_state: "成衣铺与旧时装店相邻",
          entities: ["老街", "成衣铺"],
        },
      ],
      "proj-uuid-1",
    );
    assert.equal(out.length, 2);
    assert.equal(out[0].itemRef, "proj-uuid-1#pc#2");
    assert.equal(out[0].type, "today_access");
    assert.equal(out[0].observedState, "桥头仍是早市集散处");
    assert.equal(out[0].basisText, "方志记载与今日观察对照");
    assert.deepEqual(out[0].entities, ["万安桥", "早市"]);
    assert.deepEqual(out[0].openQuestions, ["集市是否自明代延续？"]);
    assert.equal(out[1].itemRef, "proj-uuid-1#pc#3");
    assert.equal(out[1].type, "today_access");
    assert.deepEqual(out[1].entities, ["老街", "成衣铺"]);
    assert.deepEqual(out[1].openQuestions, []);
  });

  it("每一项 qualification 恒为 PENDING_G4_PL_QUALIFICATION（不因父投影可用升格）", () => {
    const out = parsePresentConnections([{ observed_state: "今日观察" }], "");
    assert.equal(out.length, 1);
    assert.equal(out[0].qualification, "PENDING_G4_PL_QUALIFICATION");
    assert.equal(out[0].itemRef, "unknown-projection#pc#0");
  });

  it("attachPresentConnections 只做有界挂载（≤4 条）、保留 pending 且不动 connections/qualification", () => {
    const many: HomePresentConnection[] = Array.from({ length: 6 }, (_, i) => ({
      itemRef: `p#pc#${i}`,
      type: "today_access",
      observedState: `观察 ${i}`,
      basisText: "",
      entities: [],
      openQuestions: [],
      qualification: "PENDING_G4_PL_QUALIFICATION",
    }));
    const card = {
      cardId: "c1",
      title: "万安桥",
      qualification: "G5_QUALIFIED" as const,
      connections: ["demo-conn"],
    };
    const attached = attachPresentConnections(card, many);
    assert.equal(MAX_PRESENT_CONNECTIONS_PER_CARD, 4);
    assert.equal(attached.presentConnections?.length, 4);
    assert.deepEqual(card.connections, ["demo-conn"]);
    assert.equal(card.qualification, "G5_QUALIFIED");
    assert.equal("presentConnections" in card, false);
    for (const item of attached.presentConnections ?? []) {
      assert.equal(item.qualification, "PENDING_G4_PL_QUALIFICATION");
    }
    assert.deepEqual(attachPresentConnections(card, []).presentConnections, []);
  });
});

describe("HOM-009 链路与 HOLD 源码契约", () => {
  it("read-model-bridge 仅从同 run/topic 投影 payload 解析 present_connections，不新增查询或写操作", () => {
    const bridge = srcOf("apps/web/lib/read-model-bridge.ts");
    assert.match(bridge, /parsePresentConnections\(payload\.present_connections, String\(proj\[0\]\?\.pid \?\? ""\)\)/);
    assert.match(bridge, /presentConnections: \[\]/);
    assert.doesNotMatch(bridge, /fetch\(|\/api\//);
    assert.doesNotMatch(bridge, /insert\s+into|update\s+[a-z_.]+\s+set|delete\s+from/i);
    assert.doesNotMatch(bridge, /agent_contexts[^\n]*present_connections/);
  });

  it("HomeDiscoveryStage 只声明待核验，不在 Live 卡片渲染 present_connections 内容，且保留 setLiveCards([])", () => {
    const stage = srcOf("apps/web/app/components/HomeDiscoveryStage.tsx");
    assert.match(stage, /setLiveCards\(\[\]\)/);
    assert.match(stage, /data-present-connections="pending-g4-pl"/);
    assert.match(
      stage,
      /当下联系（present_connections）只完成同主题只读投影适配；逐条 L4 FindingRevision \/ G4-PL 资格与父投影资格未闭合前，不在 Live 卡片中呈现，也不作为历史—当下证据。/,
    );
    assert.doesNotMatch(stage, /presentConnections\.map|card\.presentConnections|attachPresentConnections\(/);
  });

  it("HOM-003 / HOM-016 / HOM-010 既有 fail-closed 与逐专题/公开作品分区保持", () => {
    const perspectives = srcOf("apps/web/lib/home-perspectives.ts");
    assert.match(perspectives, /export function countQualifiedCards\(_summary: ProductionRelationSummary\): number \{\s*return 0;/);
    assert.match(perspectives, /SUMMARY_WITHOUT_QUALIFIED_CARD_INPUT/);
    assert.match(perspectives, /NO_G5_SUMMARY/);
    const feed = srcOf("apps/web/app/actions/home-feed.ts");
    assert.match(feed, /listWatchEligible/);
    assert.match(feed, /projectPublishedWorkCards/);
    assert.match(feed, /publishedWorksStatus/);
    assert.doesNotMatch(feed, /fetch\(|\/api\/works\/published/);
    assert.doesNotMatch(feed, /recommend|geolocation|nearby/i);
  });
});
