import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  projectPublishedWorkCard,
  projectPublishedWorkCards,
  publishedWorkWatchHref,
  publishedWorkCardId,
} from "../../apps/web/lib/home-card";
import { topicEmptyReason } from "../../apps/web/lib/home-perspectives";
import { parseWatchEntry } from "../../apps/web/lib/watch-entry";
import type { ProductionRelationSummary } from "../../apps/web/lib/read-model-bridge";

// STC-06 Batch-13 隔离核证：HOM-010 独立公开作品最小元数据投影、HOM-016 原因码与分区异常隔离、
// HOM-003/009 fail-closed 边界及 WP-G4-02 A 线边界不越权。不连接生产、不发 HTTP、不读设备位置。

const { mockListWatchEligible, mockReadSummary } = vi.hoisted(() => ({
  mockListWatchEligible: vi.fn(),
  mockReadSummary: vi.fn(),
}));
vi.mock("../../apps/web/lib/publication", () => ({ listWatchEligible: mockListWatchEligible }));
vi.mock("../../apps/web/lib/read-model-bridge", () => ({
  readProductionRelationSummary: mockReadSummary,
}));

import { readHomeDiscoveryFeedAction } from "../../apps/web/app/actions/home-feed";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const source = (rel: string): string => readFileSync(new URL(rel, `file://${repoRoot}/`), "utf8");

const W1 = "b7334ac0-aa67-46f3-ad09-763bfc17ed66";
const R1 = "98030499-0a89-4176-b0a2-091b815543a8";
const W2 = "11111111-2222-3333-4444-555555555555";
const R2 = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";

const workRow = (over: Record<string, unknown> = {}) => ({
  work_id: W1,
  revision_id: R1,
  title: "金泽水道：可证实与仍存疑问",
  description: "基于来源核验的公开作品简介。",
  revision_no: "2",
  published_at: "2026-12-23T13:46:20.000Z",
  source_schema: "studio",
  content: "完整正文SECRET_CONTENT不得进入HOME卡片",
  studio_beats: "内部逐条要点SECRET_BEATS",
  media: [{ storage_key: "private/originals/secret.png" }],
  internal_audit_id: "audit-secret",
  ...over,
});

const summaryWith = (p: Partial<ProductionRelationSummary>): ProductionRelationSummary => ({
  entities: [], relations: [], storyCount: 0, available: false,
  evidence: [], stories: [], timeline: null, conflicts: [], openQuestions: [], visuals: [],
  ...p,
});

beforeEach(() => {
  mockListWatchEligible.mockReset();
  mockReadSummary.mockReset();
  mockListWatchEligible.mockResolvedValue([]);
  mockReadSummary.mockResolvedValue(summaryWith({ available: false }));
});

describe("HOM-010 独立 PublishedWorkCardViewModel 最小投影", () => {
  it("只映射 7 项公开元数据 + cardId/kind/workRef，绝不携带 content/studio_beats/媒资/审计字段", () => {
    const card = projectPublishedWorkCard(workRow());
    expect(card).not.toBeNull();
    expect(Object.keys(card!).sort()).toEqual(
      ["cardId", "description", "kind", "published_at", "revision_no", "source_schema", "title", "workRef"].sort(),
    );
    const serialized = JSON.stringify(card);
    expect(serialized).not.toContain("SECRET_CONTENT");
    expect(serialized).not.toContain("SECRET_BEATS");
    expect(serialized).not.toContain("private/originals");
    expect(serialized).not.toContain("audit-secret");
    expect("content" in card!).toBe(false);
    expect("studio_beats" in card!).toBe(false);
    expect("objectRef" in card!).toBe(false);
    expect("connections" in card!).toBe(false);
    expect(card).toMatchObject({
      kind: "published_work",
      workRef: { work_id: W1, revision_id: R1 },
      cardId: publishedWorkCardId(W1, R1),
      source_schema: "studio",
    });
  });

  it("缺 work_id/revision_id/title 的不完整项返回 null，不补造身份", () => {
    expect(projectPublishedWorkCard(workRow({ work_id: "" }))).toBeNull();
    expect(projectPublishedWorkCard(workRow({ revision_id: undefined }))).toBeNull();
    expect(projectPublishedWorkCard(workRow({ title: "   " }))).toBeNull();
  });

  it("混合失效只剔除身份不完整项，保留其余合法卡且不改 published_at DESC 原序", () => {
    const newer = workRow({ work_id: W1, revision_id: R1, published_at: "2026-12-23T00:00:00Z" });
    const older = workRow({
      work_id: W2, revision_id: R2, title: "较早的合格作品",
      published_at: "2026-11-10T00:00:00Z", source_schema: "publication",
    });
    const cards = projectPublishedWorkCards([
      newer,
      workRow({ work_id: null }),
      older,
      newer, // 重复身份去重
      null,
    ]);
    expect(cards.map((c) => c.workRef.work_id)).toEqual([W1, W2]);
    expect(cards[0].published_at > cards[1].published_at).toBe(true);
  });

  it("publishedWorkWatchHref 只传 work/revision/from/return，通过 parseWatchEntry 与首页 page.tsx 参数契约回环", () => {
    const card = projectPublishedWorkCard(workRow())!;
    const href = publishedWorkWatchHref(card, "water-city", 0.25);
    const url = new URL(href, "https://mohen.example");
    expect(url.pathname).toBe("/watch");
    const entry = parseWatchEntry(Object.fromEntries(url.searchParams.entries()));
    expect(entry).toEqual({
      workId: W1,
      revisionId: R1,
      from: "home",
      returnAnchor: entry.returnAnchor,
      chapter: null,
    });
    expect(entry.returnAnchor).toBeTruthy();
    const backUrl = new URL(entry.returnAnchor!, "https://mohen.example");
    expect(backUrl.pathname).toBe("/");
    expect(backUrl.searchParams.get("return")).toBe("water-city");
    expect(backUrl.searchParams.get("focus")).toBe(card.cardId);
    expect(backUrl.searchParams.get("phase")).toBe("0.2500");
    expect(backUrl.searchParams.get("content")).toBeNull();

    const pageSrc = source("apps/web/app/page.tsx");
    expect(pageSrc).toContain("params.return");
    expect(pageSrc).toContain("params.focus ?? params.card");
    expect(pageSrc).toContain("params.phase");
  });
});

describe("HOM-010/HOM-016 readHomeDiscoveryFeedAction 分区读取与异常隔离", () => {
  it("复用 listWatchEligible 并向 HOME 返回最小卡集合；公开作品不冒充六专题 G5 卡 READY", async () => {
    mockListWatchEligible.mockResolvedValue([
      workRow({ published_at: "2026-12-23T13:46:20Z" }),
      workRow({ work_id: W2, revision_id: R2, title: "第二件作品", published_at: "2026-11-01T00:00:00Z" }),
    ]);
    const feed = await readHomeDiscoveryFeedAction();
    expect(mockListWatchEligible).toHaveBeenCalledTimes(1);
    expect(feed.publishedWorksStatus).toBe("ready");
    expect(feed.publishedWorks.map((c) => c.workRef.work_id)).toEqual([W1, W2]);
    expect(JSON.stringify(feed.publishedWorks)).not.toContain("SECRET_CONTENT");
    // 六专题无 G5 逐卡输入：整体仍为 EMPTY，不因公开作品存在而误报 READY/SPARSE。
    expect(feed.status).toBe("EMPTY");
    expect(feed.available).toBe(false);
    expect(feed.topics).toHaveLength(6);
    expect(feed.topics.every((t) => t.status === "EMPTY" && t.emptyReason === "NO_G5_SUMMARY")).toBe(true);
  });

  it("公开作品分区读取异常只置本分区 ERROR，不回退 Demo、不清空专题明细", async () => {
    mockListWatchEligible.mockRejectedValue(new Error("db unavailable"));
    const feed = await readHomeDiscoveryFeedAction();
    expect(feed.publishedWorksStatus).toBe("error");
    expect(feed.publishedWorks).toEqual([]);
    expect(feed.topics).toHaveLength(6);
    expect(feed.status).toBe("EMPTY");
    expect(feed.publishedWorksStatus).not.toBe("ready");
  });

  it("单专题读取异常只标该专题 ERROR，公开作品分区与其他专题保留", async () => {
    mockListWatchEligible.mockResolvedValue([workRow()]);
    mockReadSummary.mockImplementation(async (topicKey?: string) => {
      if (topicKey === "home-objects-life") throw new Error("topic read failed");
      return summaryWith({ available: false });
    });
    const feed = await readHomeDiscoveryFeedAction();
    const errored = feed.topics.filter((t) => t.status === "ERROR");
    expect(errored.map((t) => t.topicKey)).toEqual(["home-objects-life"]);
    expect(feed.topics.filter((t) => t.status === "EMPTY")).toHaveLength(5);
    expect(feed.status).toBe("ERROR");
    expect(feed.publishedWorksStatus).toBe("ready");
    expect(feed.publishedWorks).toHaveLength(1);
  });

  it("公开作品为空时诚实 empty，不填充历史非指针作品或 Demo 卡", async () => {
    mockListWatchEligible.mockResolvedValue([]);
    const feed = await readHomeDiscoveryFeedAction();
    expect(feed.publishedWorksStatus).toBe("empty");
    expect(feed.publishedWorks).toEqual([]);
  });
});

describe("HOM-016 EMPTY 原因码与 A 线/HOLD 边界保持", () => {
  it("区分无 G5 摘要与摘要可读但缺逐卡资格字段；摘要可读仍不判 READY", () => {
    expect(topicEmptyReason(summaryWith({ available: false }))).toBe("NO_G5_SUMMARY");
    expect(topicEmptyReason(summaryWith({ available: true, stories: [{ title: "s", statement: "x" }] })))
      .toBe("SUMMARY_WITHOUT_QUALIFIED_CARD_INPUT");
  });

  it("源码边界：不经 /api/works/published 完整响应进 HOME，不加定位/视图类型/推荐参数，Demo 不渲染 Live 公开作品区", () => {
    const feedSrc = source("apps/web/app/actions/home-feed.ts");
    expect(feedSrc).toContain("listWatchEligible(");
    expect(feedSrc).not.toContain("/api/works/published");
    expect(feedSrc).not.toMatch(/\bfetch\s*\(/);
    expect(feedSrc).not.toMatch(/viewType|geolocation|nearby|recommendation/i);

    const stageSrc = source("apps/web/app/components/HomeDiscoveryStage.tsx");
    // G5 知识对象卡 fail-closed 保护保留；公开作品卡用独立 state 与模型。
    expect(stageSrc).toContain("setLiveCards([])");
    expect(stageSrc).toContain("setLivePublishedWorks(");
    expect(stageSrc).toMatch(/\{dataMode === "LIVE" && \(/);
    expect(stageSrc).toContain('data-testid="home-published-work-card"');
    expect(stageSrc).toContain('data-testid="home-published-work-watch-link"');
    // 墨痕适配器焦点解析到精确 Live WorkRef（type=work、id=work_id、revision=revision_id）。
    expect(stageSrc).toContain("publishedWorksRef.current.find(");
    expect(stageSrc).toContain("id: focusedWork.workRef.work_id");
    expect(stageSrc).toContain("revision: focusedWork.workRef.revision_id");
    expect(stageSrc).not.toMatch(/navigator\.geolocation/);
    // C-07 不消费 PublishedWork：公开作品详情只给观看入口，不给 Studio/EXP 知识交接入口。
    const detailBlock = stageSrc.slice(stageSrc.indexOf('data-testid="home-published-work-detail"'));
    expect(detailBlock).not.toContain("/studio");
    expect(detailBlock).not.toContain("/explore");
  });
});
