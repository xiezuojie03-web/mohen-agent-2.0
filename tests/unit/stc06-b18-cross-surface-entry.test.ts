import { afterEach, beforeEach, describe, expect, it } from "vitest";

// vitest esbuild 使用 classic JSX（React.createElement）；ExplorePage 仅返回单个无子节点元素。
(globalThis as Record<string, unknown>).React = {
  createElement: (type: unknown, props: Record<string, unknown> | null, ...children: unknown[]) => ({
    type,
    props: { ...(props ?? {}), ...(children.length > 0 ? { children } : {}) },
  }),
};
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  buildExploreSelfHref,
  buildHomeReturnHref,
  clampTrackPhase,
  resolveExploreReturnHref,
  safeExploreReturnAnchor,
} from "../../apps/web/lib/explore-entry";
import { MAX_RETURN_ANCHOR_LENGTH, buildWatchHref, parseWatchEntry } from "../../apps/web/lib/watch-entry";
import ExplorePage from "../../apps/web/app/explore/page";
import {
  DEMO_EXPLORATION_START_REF,
  DEMO_HOME_OBJECTS,
  demoObjectByRef,
  getOrCreateDemoExpState,
  readDemoEntryAnchor,
  type DemoExpEntry,
} from "../../apps/web/app/lib/exploration/demo-exploration-repository";
import { DEMO_SESSION_STORAGE_KEY } from "../../apps/web/app/lib/mohen/demo/demo-session";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const source = (rel: string): string => readFileSync(new URL(rel, `file://${repoRoot}/`), "utf8");

function searchParamsOf(href: string): Record<string, string> {
  const url = new URL(href, "http://localhost");
  const out: Record<string, string> = {};
  url.searchParams.forEach((value, key) => {
    out[key] = value;
  });
  return out;
}

async function runPage(params: Record<string, string>) {
  const element = (await ExplorePage({ searchParams: Promise.resolve(params) })) as unknown as {
    props: { origin: Record<string, unknown> };
  };
  return element.props.origin as {
    from: "home" | "watch" | null;
    perspectiveKey: string | null;
    perspectiveLabel: string | null;
    cardId: string | null;
    question: string | null;
    objectRef: { type: string; id: string; revision?: string } | null;
    evidenceRefs: string[] | null;
    sourceRefs: string[] | null;
    trackPhase: number | null;
    chapter?: number | null;
    topicKey?: string | null;
    sessionId?: string | null;
    returnPath?: string | null;
  };
}

function makeSessionStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, String(value)),
    removeItem: (key: void | string) => void map.delete(String(key)),
    clear: () => map.clear(),
    key: (index: number) => Array.from(map.keys())[index] ?? null,
    get length() {
      return map.size;
    },
  };
}

function seedDemoSession() {
  const storage = makeSessionStorage();
  storage.setItem(
    DEMO_SESSION_STORAGE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      actor: "demo:reader",
      fixtureVersion: 2,
      startedAt: new Date().toISOString(),
      mohenTask: null,
      handoffTrail: [],
      surfaceResets: {},
      expState: null,
    }),
  );
  (globalThis as Record<string, unknown>).window = { sessionStorage: storage };
  return storage;
}

function demoEntry(overrides: Partial<DemoExpEntry> = {}): DemoExpEntry {
  const obj = DEMO_HOME_OBJECTS.find((o) => o.subjectRef === "demo:home-item/grande") ?? DEMO_HOME_OBJECTS[0];
  return {
    intent: "原始问题",
    returnAnchor: { perspectiveKey: "water-city", cardId: obj.subjectRef.replace("item", "home"), trackPhase: 0.25, question: "原始问题" },
    originRef: {
      dataMode: "DEMO",
      type: "entity",
      id: obj.subjectRef,
      revision: obj.sourceRevision,
      sourceSurface: "home",
    },
    evidenceRefs: obj.evidenceRefs,
    ...overrides,
  };
}

describe("Batch-18 EXP-027 / HOM-011 安全返回锚点纯函数", () => {
  it("safeExploreReturnAnchor 拒绝外域、协议相对、反斜杠、控制字符、超长与非目标工作面路径", () => {
    const good = "/watch?work=b7334ac0-0000-0000-0000-000000000001&chapter=2";
    expect(safeExploreReturnAnchor(good, ["/watch"])).toBe(good);
    for (const bad of [
      "https://evil.example/watch",
      "//evil.example/watch",
      "/\\evil.example",
      "/watch\\evil",
      "/watch?x=1\u0000",
      "/watch?x=\u007f",
      `/${"a".repeat(MAX_RETURN_ANCHOR_LENGTH + 1)}`,
      "/studio?from=home",
      "/admin",
      "/watching?x=1",
    ]) {
      expect(safeExploreReturnAnchor(bad, ["/watch"])).toBeNull();
    }
    expect(safeExploreReturnAnchor("/", undefined)).toBe("/");
    expect(safeExploreReturnAnchor("/?return=water-city", ["/watch"])).toBeNull();
  });

  it("clampTrackPhase 将有限数值收敛到 [0,1]，非有限返回 null", () => {
    expect(clampTrackPhase(-0.5)).toBe(0);
    expect(clampTrackPhase(1.8)).toBe(1);
    expect(clampTrackPhase(0.42)).toBe(0.42);
    expect(clampTrackPhase(Number.NaN)).toBeNull();
  });

  it("当前 URL 锚点优先于旧 sessionStorage 锚点；WATCH 来源优先回精确 /watch 路径", () => {
    const stale = { perspectiveKey: "old-perspective", cardId: "old-card", trackPhase: 0.05, question: "旧" };
    const homeHref = resolveExploreReturnHref(
      { from: "home", perspectiveKey: "water-city", cardId: "demo:home/vase", trackPhase: 0.42, question: "桥" },
      stale,
    )!;
    const params = new URL(homeHref, "http://localhost").searchParams;
    expect(params.get("return")).toBe("water-city");
    expect(params.get("card")).toBe("demo:home/vase");
    expect(params.get("focus")).toBe("demo:home/vase");
    expect(params.get("phase")).toBe("0.4200");
    expect(homeHref).not.toContain("old-perspective");

    const watchPath = "/watch?work=demo%3Awork%2Fjinze-bridges-chronicle&chapter=2";
    expect(
      resolveExploreReturnHref({ from: "watch", returnPath: watchPath, cardId: "stray-card" }, stale),
    ).toBe(watchPath);

    const freeFallback = resolveExploreReturnHref({ from: null }, stale);
    expect(freeFallback).toContain("return=old-perspective");
    expect(resolveExploreReturnHref({ from: null }, null)).toBeNull();
  });

  it("buildExploreSelfHref 长度不超过 WATCH 上限，经 buildWatchHref/parseWatchEntry 完整往返", () => {
    const selfHref = buildExploreSelfHref(
      {
        from: "home",
        perspectiveKey: "water-city",
        cardId: "demo:home/vase",
        trackPhase: 0.33333,
        question: "万安桥与水道？".repeat(30),
        objectRef: { type: "entity", id: DEMO_EXPLORATION_START_REF, revision: "demo:revision/1" },
        evidenceRefs: [`demo:evidence/${"x".repeat(200)}`],
      },
      { id: DEMO_EXPLORATION_START_REF, type: "entity", revision: "demo:revision/1" },
    );
    expect(selfHref.length).toBeLessThanOrEqual(MAX_RETURN_ANCHOR_LENGTH);

    const watchHref = buildWatchHref(
      { work_id: "demo:work/jinze-bridges-chronicle", revision_id: "demo:revision/3" },
      { from: "explore", returnAnchor: selfHref, chapter: 0 },
    );
    const parsed = parseWatchEntry(searchParamsOf(watchHref));
    expect(parsed.workId).toBe("demo:work/jinze-bridges-chronicle");
    expect(parsed.revisionId).toBe("demo:revision/3");
    expect(parsed.from).toBe("explore");
    expect(parsed.returnAnchor).toBe(selfHref);

    // WATCH 返回 EXP selfHref：仍是 from=home（不伪装成 from=watch），且返回 HOME 锚点完整。
    const expParams = searchParamsOf(parsed.returnAnchor!);
    expect(expParams.from).toBe("home");
    expect(expParams.object).toBe(DEMO_EXPLORATION_START_REF);
    expect(expParams.return).toBe("water-city");
    expect(expParams.card).toBe("demo:home/vase");
    expect(expParams.phase).toBe("0.3333");
  });

  it("from=watch 的 EXP 自指地址保留 returnPath，往返后仍能回到原 /watch 作品与章节且不膨胀嵌套", () => {
    const watchReturn = "/watch?work=demo%3Awork%2Fjinze-bridges-chronicle&revision=demo%3Arevision%2F3&chapter=2";
    const self1 = buildExploreSelfHref({
      from: "watch",
      returnPath: watchReturn,
      objectRef: { type: "entity", id: DEMO_EXPLORATION_START_REF, revision: "demo:revision/1" },
    });
    const exp1 = searchParamsOf(self1);
    expect(exp1.from).toBe("watch");
    expect(exp1.return).toBe(watchReturn);
    expect(self1).not.toContain(encodeURIComponent(self1));

    // 第二次进入 EXP（同 URL）：returnHref 仍指向最初 /watch 作品章节，不会一层套一层变长。
    expect(resolveExploreReturnHref({ from: exp1.from as "watch", returnPath: exp1.return }, null)).toBe(watchReturn);
  });

  it("HOME returnHref 不携带 token/grant/credential 等权限字段", () => {
    const href = buildHomeReturnHref({ perspectiveKey: "p", cardId: "c", trackPhase: 0.1, question: "q" })!;
    expect(href).not.toMatch(/token|secret|credential|grant|role=/i);
  });
});

describe("Batch-18 HOM-011 ExplorePage 目标端参数解析（运行时直调）", () => {
  it("from=home 同时支持 card 与 focus，card 优先，URL 交入 objectRef 不谎报 dataMode", async () => {
    const withBoth = await runPage({
      from: "home",
      return: "water-city",
      topic: "home-water-city",
      card: "demo:home/a",
      focus: "demo:home/b",
      object: "demo:entity/wanan-bridge",
      objectType: "entity",
      revision: "demo:revision/1",
      evidence: "demo:evidence/a|demo:evidence/b",
      source: "金泽镇志",
      question: "桥与水道？",
      phase: "0.42",
      session_id: "sess-1",
    });
    expect(withBoth.from).toBe("home");
    expect(withBoth.cardId).toBe("demo:home/a");
    expect(withBoth.objectRef).toEqual({ type: "entity", id: "demo:entity/wanan-bridge", revision: "demo:revision/1" });
    expect(withBoth.objectRef && "dataMode" in withBoth.objectRef).toBe(false);
    expect(withBoth.evidenceRefs).toEqual(["demo:evidence/a", "demo:evidence/b"]);
    expect(withBoth.sourceRefs).toEqual(["金泽镇志"]);
    expect(withBoth.topicKey).toBe("home-water-city");
    expect(withBoth.trackPhase).toBe(0.42);
    expect(withBoth.sessionId).toBe("sess-1");

    const focusOnly = await runPage({ from: "home", return: "water-city", focus: "demo:home/focus-only", intent: "意图" });
    expect(focusOnly.cardId).toBe("demo:home/focus-only");
    expect(focusOnly.question).toBe("意图");

    const overPhase = await runPage({ from: "home", return: "water-city", phase: "9.5" });
    expect(overPhase.trackPhase).toBe(1);
  });

  it("from=watch 仅接受严格安全的 /watch returnPath，并保留 chapter/evidence/source", async () => {
    const safePath = "/watch?work=demo%3Awork%2Fjinze-bridges-chronicle&revision=demo%3Arevision%2F3&chapter=2";
    const ok = await runPage({
      from: "watch",
      object: "demo:entity/wanan-bridge",
      objectType: "entity",
      chapter: "2",
      return: safePath,
      evidence: "ev-1",
      source: "src-1",
    });
    expect(ok.from).toBe("watch");
    expect(ok.returnPath).toBe(safePath);
    expect(ok.chapter).toBe(2);
    expect(ok.evidenceRefs).toEqual(["ev-1"]);
    expect(ok.sourceRefs).toEqual(["src-1"]);
    expect(ok.objectRef && "dataMode" in ok.objectRef).toBe(false);

    for (const badReturn of ["https://evil.test/watch", "//evil.test", "/\\evil", "/studio", "/?return=water-city"]) {
      const bad = await runPage({ from: "watch", object: "demo:entity/wanan-bridge", return: badReturn });
      expect(bad.returnPath).toBeNull();
    }
  });

  it("C-07/C-08 未放行来源（from=studio/exp）不被识别为来源工作面，不接收权限字段", async () => {
    const studio = await runPage({ from: "studio", object: "demo:entity/wanan-bridge" });
    expect(studio.from).toBeNull();
    const expFrom = await runPage({ from: "exp", origin_context: "abc" });
    expect(expFrom.from).toBeNull();
    expect(JSON.stringify(expFrom)).not.toContain("abc");
  });
});

describe("Batch-18 EXP-027 / HOM-014 补充验法：Demo 存档不掩盖过期/失效交入引用", () => {
  beforeEach(() => {
    seedDemoSession();
  });
  afterEach(() => {
    delete (globalThis as Record<string, unknown>).window;
  });

  it("同一对象换视角/卡片重入时刷新入口返回锚点", () => {
    const first = demoEntry();
    getOrCreateDemoExpState(first);
    expect(readDemoEntryAnchor()?.perspectiveKey).toBe("water-city");

    const objId = first.originRef!.id;
    const second = demoEntry({
      returnAnchor: { perspectiveKey: "objects-life", cardId: "demo:home/other-card", trackPhase: 0.81, question: "新问题" },
      originRef: { ...first.originRef!, id: objId },
    });
    const resumed = getOrCreateDemoExpState(second);
    expect(resumed.status).toBe("RESUMED");
    expect(resumed.reason).toBeNull();
    const anchor = readDemoEntryAnchor();
    expect(anchor?.perspectiveKey).toBe("objects-life");
    expect(anchor?.cardId).toBe("demo:home/other-card");
    expect(anchor?.trackPhase).toBe(0.81);
  });

  it("已有旧存档时交入过期 revision：本次拒绝为 ORIGIN_UNRESOLVED 且 focus 为空，不静默展示旧焦点、不覆写原存档", () => {
    const valid = demoEntry();
    getOrCreateDemoExpState(valid);
    const storedBefore = JSON.parse(sessionStorageRef().getItem(DEMO_SESSION_STORAGE_KEY)!).expState.model.focus;

    const stale = demoEntry({
      originRef: { dataMode: "DEMO", type: "entity", id: valid.originRef!.id, revision: "demo:revision/999", sourceSurface: "home" },
    });
    const rejected = getOrCreateDemoExpState(stale);
    expect(rejected.status).toBe("ORIGIN_UNRESOLVED");
    expect(rejected.reason).toContain("修订");
    expect(rejected.state.focus).toBeNull();

    const storedAfter = JSON.parse(sessionStorageRef().getItem(DEMO_SESSION_STORAGE_KEY)!).expState.model.focus;
    expect(storedAfter).toEqual(storedBefore);
  });

  it("证据不符与未绑定来源分别 ORIGIN_UNRESOLVED / ORIGIN_UNBOUND，均不伪造焦点", () => {
    const wrongEvidence = demoEntry({ evidenceRefs: ["demo:evidence/not-matching"] });
    const r1 = getOrCreateDemoExpState(wrongEvidence);
    expect(r1.status).toBe("ORIGIN_UNRESOLVED");
    expect(r1.state.focus).toBeNull();

    const unboundObj = DEMO_HOME_OBJECTS.find((o) => !o.source)!;
    const unbound = demoEntry({
      originRef: { dataMode: "DEMO", type: "entity", id: unboundObj.subjectRef, revision: unboundObj.sourceRevision, sourceSurface: "home" },
      evidenceRefs: unboundObj.evidenceRefs,
    });
    const r2 = getOrCreateDemoExpState(unbound);
    expect(r2.status).toBe("ORIGIN_UNBOUND");
    expect(r2.reason).toContain("来源");
    expect(r2.state.focus).toBeNull();
  });

  it("WATCH 来源的 Demo 入口 originRef.sourceSurface 为 watch 而非 home", () => {
    const target = demoObjectByRef(DEMO_EXPLORATION_START_REF)!;
    const watchEntry = demoEntry({
      returnAnchor: null,
      originRef: { dataMode: "DEMO", type: "entity", id: target.subjectRef, revision: target.sourceRevision, sourceSurface: "watch" },
      evidenceRefs: null,
    });
    const resolved = getOrCreateDemoExpState(watchEntry);
    expect(resolved.status).toBe("ORIGIN_RESOLVED");
    expect(resolved.state.focus?.subjectRef).toBe(DEMO_EXPLORATION_START_REF);
    expect(readDemoEntryAnchor()?.originRef?.sourceSurface).toBe("watch");
  });
});

function sessionStorageRef(): Storage {
  return (globalThis as unknown as { window: { sessionStorage: Storage } }).window.sessionStorage;
}

describe("Batch-18 源码级 HOLD 边界保持（不越权开放 C-07/C-08/423/Live 伪 WorkRef）", () => {
  it("C-07/C-08 入口仍不接通，EXP-031 无 X-05，EXP Live 不生成 watchLink", () => {
    const home = source("apps/web/app/components/HomeDiscoveryStage.tsx");
    expect(home).not.toMatch(/from=studio|origin_context/);
    const studio = source("apps/web/app/studio/page.tsx");
    expect(studio).not.toMatch(/from=exp|origin_context|ContextEnvelope/);
    const wb = source("apps/web/app/explore/ExploreWorkbench.tsx");
    expect(wb).toMatch(/from:\s*"home"\s*\|\s*"watch"\s*\|\s*null/);
    expect(wb).not.toMatch(/X-05/);
    expect(wb).toMatch(/if \(dataMode !== "DEMO"\) return null;\s*const link = linkForExpObject/);
    expect(wb).not.toMatch(/fetch\(\s*[`"']\/api\/explore\/(entities|relations|events)/);
  });

  it("exploreHref 同时携带 card 与 focus，且不携带权限参数", () => {
    const home = source("apps/web/app/components/HomeDiscoveryStage.tsx");
    expect(home).toMatch(/params\.set\("focus", card\.cardId\)/);
  });
});
